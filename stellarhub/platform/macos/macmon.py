"""macOS (PC Glance): the readings Apple gives no public way to ask for, through macmon (https://github.com/vladkens/macmon,
MIT, shipped unchanged inside the app): processor and graphics temperature and power, clocks and fans. No password.

One `macmon pipe` runs while somebody reads and prints a line of JSON each second; it is stopped 20 s after the last
read() and when the app closes. Whatever a Mac does not report stays out (a MacBook Air has no fans, a virtual machine has
no temperatures): a 0 W or 0 MHz that means "no reading" is never passed on."""
import atexit
import json
import os
import subprocess
import sys
import threading
import time

IDLE, STALE, RETRY = 20.0, 8.0, 60.0
# macmon aborts (and macOS files a crash report) when nobody reads its output any more, and PC Glance ends with
# os._exit, which runs no exit routine. So a small shell holds it: its standard input is a pipe from us that closes
# when we end, in whatever way, and then it stops macmon first. It lets go of the output, so macmon's own end is seen.
GUARD = '"$0" pipe -i 1000 < /dev/null & p=$!; exec 1>&-; read x; kill $p 2>/dev/null; wait $p 2>/dev/null'
_lock = threading.Lock()
_proc = None
_last = (0.0, {})
_asked = _failed = 0.0


def path():
    """MACMON (a run from source, the test on GitHub's Mac), or the program inside the app; None when there is none."""
    for p in (os.environ.get("MACMON", ""), os.path.join(getattr(sys, "_MEIPASS", ""), "macmon") if getattr(sys, "frozen", False) else ""):
        if p and os.path.isfile(p):
            return p
    return None


def _pos(v, digits=1, k=1.0):
    return round(v * k, digits) if isinstance(v, (int, float)) and not isinstance(v, bool) and v > 0 else None


def parse(d):
    """One line of `macmon pipe` -> the sample's keys (engine/telemetry.py), only the ones there is a reading for."""
    if not isinstance(d, dict):
        return {}
    t = d.get("temp") or {}
    out = {"cpuTemp": _pos(t.get("cpu_temp_avg")), "gpuTemp": _pos(t.get("gpu_temp_avg")),
           "gpuClock": _pos(d.get("gpu_freq_mhz"), 2, 1e-3)}
    tiers = [x for x in d.get("cpu_tiers") or [] if isinstance(x, dict) and x.get("cores")]
    clocks = [_pos(x.get("freq_mhz"), 2, 1e-3) for x in tiers]
    if any(clocks):         # a virtual machine reads 0 MHz and 0 W everywhere: then neither is a reading
        out.update(cpuPower=round(d["cpu_power"], 1) if isinstance(d.get("cpu_power"), (int, float)) else None,
                   gpuPower=round(d["gpu_power"], 1) if isinstance(d.get("gpu_power"), (int, float)) else None,
                   cpuFreq=clocks[-1], clockBig=clocks[-1])
        if len(tiers) == 2:
            out["clockSmall"] = clocks[0]
    if out["cpuTemp"]:
        out["cpuTempSrc"] = "macmon"
    fans = [f for f in d.get("fans") or [] if isinstance(f, dict) and isinstance(f.get("rpm"), (int, float))]
    if fans:                # 0 rpm is a reading here: these fans stop when the Mac is cool
        out["board"] = {"fans": [[f"Fan {i + 1}" if len(fans) > 1 else "Fan", round(f["rpm"])] for i, f in enumerate(fans)], "temps": []}
    return {k: v for k, v in out.items() if v is not None}


def _pump(p):
    global _last, _failed, _proc
    try:
        for line in p.stdout:
            try:
                v = parse(json.loads(line))
            except ValueError:
                continue
            with _lock:
                _last = (time.monotonic(), v)
                idle = time.monotonic() - _asked > IDLE
            if idle:
                break
    except (OSError, ValueError):
        pass
    _end(p)
    with _lock:
        if _proc is p:
            _proc = None
            if time.monotonic() - _asked <= IDLE:   # it ended by itself
                _failed = time.monotonic()


def _end(p):
    try:
        p.stdin.close()     # the guard stops macmon
        p.wait(2)
    except (OSError, subprocess.SubprocessError):
        try:
            p.kill()
        except OSError:
            pass


def stop():
    p = _proc
    if p is not None:
        _end(p)


def read():
    """The last readings ({} while there are none); starts macmon when it is not running."""
    global _proc, _asked, _failed
    now = time.monotonic()
    with _lock:
        _asked = now
        if _proc is None and (not _failed or now - _failed > RETRY):
            exe = path()
            try:
                if not exe:
                    raise OSError("macmon is not there")
                _proc = subprocess.Popen(["/bin/sh", "-c", GUARD, exe], stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                         stderr=subprocess.DEVNULL, text=True, encoding="utf-8", errors="replace")
                threading.Thread(target=_pump, args=(_proc,), daemon=True, name="macmon").start()
            except OSError as e:
                _failed = now
                print("macmon:", e, flush=True)
        at, v = _last
    return dict(v) if at and now - at < STALE else {}


atexit.register(stop)
