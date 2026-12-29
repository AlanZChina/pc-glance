"""The always-on-top widget window."""
import ctypes
import json
import threading

from .. import config, platform, startup, winmgr
from ..i18n import tr

EDGES = ("w", "e", "n", "nw", "ne", "s", "sw", "se")


def _screens():
    """pywebview's screens with a size ([] when it cannot say): macOS / Linux place and check the widget with them."""
    try:
        import webview
        return [s for s in webview.screens if s.width > 0 and s.height > 0]
    except Exception:
        return []


class WidgetApi:
    # macOS / Linux (4.0.0): the smallest and largest size the page allows (widget_limits, logical px), applied by
    # widget_resize and the page's own resize drag (widget_drag_size): there is no system resize loop to give them to
    _widget_lim = None

    def widget_toggle(self, width=400, height=190):
        """Opens or closes the widget. Returns True if it ends up open."""
        import webview
        if self._widget is not None:
            self.widget_close()
            return False
        w, h = max(160, min(1100, int(width or 400))), max(32, min(600, int(height or 190)))
        x = y = None
        saved = self._widget_saved_pos(w)
        if saved:
            x, y = saved
        elif platform.POSIX:
            # the top-right corner of the first screen, where the system lets a program place its windows (not under
            # Wayland: the compositor places it, and nothing is asked)
            scr = _screens() if self._widget_can_place() else []
            if scr:
                x, y = scr[0].x + scr[0].width - w - 28, scr[0].y + 72
        else:
            try:
                wa = winmgr.work_area()  # (primary)
                dpi = winmgr.sys_scale()
                x, y = int(wa.right / dpi) - w - 28, int(wa.top / dpi) + 72
            except Exception:
                try:
                    scr = webview.screens[0]
                    x, y = scr.width - w - 28, 72
                except Exception:
                    pass
        self._widget = webview.create_window(
            tr("StellarHub widget"), url=startup.window_url("widget.html"), js_api=self,
            width=w, height=h, x=x, y=y, frameless=True, easy_drag=True, on_top=True, min_size=(120, 30),
            resizable=False, background_color=config.bg(winmgr.is_light(), winmgr.theme()), focus=False, transparent=True,
        )
        wref = self._widget
        self._widget.events.closed += lambda: self._widget_gone(wref)
        self._widget.events.shown += lambda: (self._widget_no_frame(wref), self._widget_keep_on_top(wref), self._widget_track(wref))
        self.settings_set({"widgetWasOpen": True})
        self._tele_refresh()
        self._tray and self._tray.refresh()
        self._js("SH.emit('widget', {on: true})")
        return True

    _top_prev = None
    _top_gpu = None
    _top_seen = []
    _top_lock = threading.Lock()

    def widget_top(self, kind="cpu", known=()):
        """The ten programs that use the most of kind: cpu, gpu, ram or vram (widget hover), or the ten of each with their
        icons (all: Home; known: the ones whose icon it already has). One system call lists every process (a few ms); the processor share comes from the CPU time
        used since the last call, as Task Manager does."""
        kinds = ("cpu", "gpu", "ram", "vram")
        every = kind == "all"
        if not every and kind not in kinds:
            return None
        if platform.POSIX:
            return self._top_posix(kinds if every else (kind,), 20 if every else 10)
        card = every or kind in ("gpu", "vram")
        import os
        import re
        import struct
        import time
        import psutil
        from ..engine import monitor

        def snap():
            nt, size = ctypes.windll.ntdll, 2 << 20
            while True:
                buf, need = ctypes.create_string_buffer(size), ctypes.c_ulong()
                st = nt.NtQuerySystemInformation(5, buf, size, ctypes.byref(need)) & 0xFFFFFFFF
                if st != 0xC0000004:
                    break
                size = need.value + (1 << 20)
            t, out, off, base = time.monotonic(), {}, 0, ctypes.addressof(buf)
            if st:
                return t, out
            while True:
                nxt, _, priv = struct.unpack_from("<IIq", buf, off)
                born, user, kern, ln, _m, ptr = struct.unpack_from("<qqqHH4xQ", buf, off + 32)
                pid = struct.unpack_from("<Q", buf, off + 80)[0]
                if pid:
                    name = buf.raw[ptr - base:ptr - base + ln].decode("utf-16-le", "replace") if ptr and base <= ptr < base + size else "System"
                    out[(pid, born)] = (name, (user + kern) / 1e7, priv / 1048576)
                if not nxt:
                    return t, out
                off += nxt

        def listed():
            # a list that could not be read is read again: an empty one would pass for "no program is using it"
            for _ in range(4):
                s = snap()
                if s[1]:
                    return s
                time.sleep(0.1)
            return None

        def counters():
            # not Dedicated Usage: it counts shared pictures again in every program
            return monitor._PdhArray({"gpu": monitor.PDH_PATHS["gpu"], "vram": r"\GPU Process Memory(*)\Local Usage"})
        with self._top_lock:
            prev, fresh, unread = self._top_prev, False, False
            if prev is None or time.monotonic() - prev[0] > 10:
                prev, fresh = listed(), True
                if prev is None:
                    return {"list": [], "unread": True}
            if card and self._top_gpu is None:
                self._top_gpu, fresh = counters(), True
            if fresh or time.monotonic() - prev[0] < 0.4:
                time.sleep(0.6)
            now = listed()
            if now is None:
                return {"list": [], "unread": True}
            self._top_prev = now
            dt, n, groups, by_pid = max(0.2, now[0] - prev[0]), psutil.cpu_count() or 1, {}, {}
            for (pid, born), (name, used, ram) in now[1].items():
                g = groups.setdefault(name.lower(), {"key": name.lower(), "n": os.path.splitext(name)[0], "exe": name, "k": 0, "cpu": 0.0, "gpu": 0.0, "ram": 0.0, "vram": 0.0, "pid": pid})
                g["k"] += 1
                g["ram"] += ram
                old = prev[1].get((pid, born))
                # a process started since the last call: all the time it used counts
                g["cpu"] += max(0.0, used - (old[1] if old else 0.0)) / dt / n * 100
                by_pid[pid] = g
            engines = self._top_gpu.array("gpu") if card and self._top_gpu.collect() else []
            if card and not engines:
                # the counters did not open, or died (after sleep, a new driver): opened anew, else they stay silent for good
                self._top_gpu.close()
                self._top_gpu = counters()
                time.sleep(0.6)
                engines = self._top_gpu.array("gpu") if self._top_gpu.collect() else []
                if not engines:
                    self._top_gpu.close()
                    self._top_gpu, unread = None, True
            if engines:
                use = {}
                for inst, v in engines:
                    m = re.match(r"pid_(\d+)_", inst)
                    if m:
                        use[int(m.group(1))] = max(use.get(int(m.group(1)), 0.0), v)
                # the counter jumps to 100 % now and then: the middle one of the last three readings
                self._top_seen = [x for x in self._top_seen if now[0] - x[0] < 10][-2:] + [(now[0], use)]
                last = [x[1] for x in self._top_seen]
                for pid in set().union(*last):
                    r = sorted(x.get(pid, 0.0) for x in last)
                    v = r[len(r) // 2 if len(r) != 2 else 0]
                    if not v and len(r) == 2 and last[1].get(pid, 0.0) < 95:  # it has only just begun
                        v = last[1].get(pid, 0.0)
                    if pid in by_pid:
                        by_pid[pid]["gpu"] = min(100.0, by_pid[pid]["gpu"] + v)
                for inst, v in self._top_gpu.array("vram"):
                    m = re.match(r"pid_(\d+)_", inst)
                    if m and int(m.group(1)) in by_pid:
                        by_pid[int(m.group(1))]["vram"] += v / 1048576
            top, seen = [], set()
            for k in kinds if every else (kind,):
                for g in [g for g in sorted(groups.values(), key=lambda g: -g[k]) if g[k] >= 0.05][:20 if every else 10]:
                    if g["key"] not in seen:
                        seen.add(g["key"])
                        top.append(g)
        until = time.monotonic() + 0.4  # the icons that take longer come with the next calls
        for g in top:
            try:
                exe = psutil.Process(g["pid"]).exe()
                g["n"] = (monitor._file_desc(exe) or "").split("\0")[0].strip() or g["n"]
                if every and g["key"] not in known and time.monotonic() < until:
                    from ..engine.removal import icons
                    g["ic"] = icons.big_icon(exe)
            except Exception:
                pass
            for k in kinds:
                g[k] = round(g[k], 1)
        out = {"list": top, "sum": round(sum(g["cpu"] for g in groups.values()), 1)}
        if unread:
            out["unread"] = True
        return out

    def _top_posix(self, kinds, most):
        """widget_top on macOS / Linux: psutil, one line per app. macOS does not tell an ordinary user what each program
        takes of the graphics card, so those lists stay empty; other users' processes are not readable and left out."""
        import os
        import time
        import psutil

        def snap():
            out = {}
            for p in psutil.process_iter(["name", "exe", "cpu_times", "memory_info", "create_time"]):
                i = p.info
                if i["cpu_times"] and i["memory_info"]:
                    out[(p.pid, i["create_time"])] = (i["name"] or "?", i["exe"] or "", i["cpu_times"].user + i["cpu_times"].system, i["memory_info"].rss / 1048576)
            return time.monotonic(), out
        with self._top_lock:
            prev = self._top_prev
            if prev is None or time.monotonic() - prev[0] > 10:
                prev = snap()
            if time.monotonic() - prev[0] < 0.4:
                time.sleep(0.6)
            now = self._top_prev = snap()
        dt, n, groups = max(0.2, now[0] - prev[0]), psutil.cpu_count() or 1, {}
        for key, (name, exe, used, ram) in now[1].items():
            app = next((x[:-4] for x in exe.split("/") if x.endswith(".app")), "")   # the outer app: its helpers count for it
            label = app or os.path.basename(exe) or name
            g = groups.setdefault(label.lower(), {"key": label.lower(), "n": label, "exe": os.path.basename(exe) or name, "k": 0, "cpu": 0.0, "gpu": 0.0, "ram": 0.0, "vram": 0.0, "pid": key[0]})
            old = prev[1].get(key)
            g["k"] += 1
            g["ram"] += ram
            g["cpu"] += max(0.0, used - (old[2] if old else 0.0)) / dt / n * 100
        top, seen = [], set()
        for k in kinds:
            for g in [g for g in sorted(groups.values(), key=lambda g: -g[k]) if g[k] >= 0.05][:most]:
                if g["key"] not in seen:
                    seen.add(g["key"])
                    top.append({x: round(v, 1) if isinstance(v, float) else v for x, v in g.items()})
        return {"list": top, "sum": round(sum(g["cpu"] for g in groups.values()), 1)}

    @staticmethod
    def _widget_no_frame(w):
        """The widget draws its own shape: no rounded corners or border from Windows, and a see-through ground."""
        if platform.POSIX:   # pywebview's own transparent window is enough there
            hover = getattr(platform.get("window"), "widget_hover", None)   # macOS: the page hears about the pointer
            if hover:
                hover(w)
            return
        try:
            hwnd = w.native.Handle.ToInt32()
            for attr, val in ((33, 1), (34, 0xFFFFFFFE), (38, 1)):  # 38, 1: no system backdrop (Windows 11 may lay its dark one under the see-through ground)
                v = ctypes.c_uint(val)
                ctypes.windll.dwmapi.DwmSetWindowAttribute(hwnd, attr, ctypes.byref(v), 4)
            from System import Action
            from System.Drawing import Color
            form = w.native

            class Blur(ctypes.Structure):
                _fields_ = [("flags", ctypes.c_uint32), ("on", ctypes.c_int), ("rgn", ctypes.c_void_p), ("tr", ctypes.c_int)]

            def clear():
                """Black form + an empty DWM blur region = real per-pixel transparency (pywebview's own leaves a grey ground)."""
                form.BackColor = Color.Black
                gdi = ctypes.windll.gdi32
                gdi.CreateRectRgn.restype = ctypes.c_void_p
                rgn = gdi.CreateRectRgn(0, 0, -1, -1)
                b = Blur(3, 1, rgn, 0)
                ctypes.windll.dwmapi.DwmEnableBlurBehindWindow(ctypes.c_void_p(hwnd), ctypes.byref(b))
                gdi.DeleteObject(ctypes.c_void_p(rgn))
                wv = getattr(form, "webview", None)
                if wv is not None:
                    wv.DefaultBackgroundColor = Color.Transparent
                form.Refresh()
            form.BeginInvoke(Action(clear))
        except Exception as e:
            print("widget frame:", e)

    def _widget_keep_on_top(self, w):
        """The taskbar is also "always on top" and, when touched, it jumps in front of everything.
        - Tool window: shows on every virtual desktop and does not appear in Alt+Tab.
        - A thread puts it back on top every so often (without activating or moving it) while the widget exists.
        macOS / Linux: pywebview's own on_top (create_window) is all there is."""
        if platform.POSIX:
            return
        try:
            hwnd = w.native.Handle.ToInt32()
        except Exception:
            return
        try:
            winmgr.tool_window_style(hwnd)
        except Exception as e:
            print("widget style:", e)
        # (_quit_started, not _quitting: Windows signing out sets that one, and a sign-out called off left the widget
        # no longer kept on top for the rest of the session)
        winmgr.keep_topmost(hwnd, lambda: self._widget is w and not self._quit_started)

    def _widget_saved_pos(self, w):
        """Where the widget was left: (x, y) in logical px for create_window, or None when there is nothing saved or
        that spot is no longer on any screen (monitor unplugged). The right edge is what is kept: the widget
        resizes with its top-right corner fixed."""
        pos = self.settings_get().get("widgetPos")
        try:
            right, top = float(pos["r"]), float(pos["y"])
        except Exception:
            return None
        if platform.POSIX:
            return self._widget_saved_pos_posix(right, top, w)
        k = winmgr.sys_scale()
        x, y = int(right - w), int(top)
        if not winmgr.on_screen(int((x + w / 2) * k), int((y + 12) * k)) or not winmgr.on_screen(int((x + w - 24) * k), int((y + 12) * k)):
            return None
        return x, y

    @staticmethod
    def _widget_can_place():
        """False where a program can neither place its windows nor learn where they are (Linux under Wayland): there
        the widget's position is not asked for, not saved, and nothing tries to move it. True everywhere else."""
        if not platform.POSIX:
            return True
        try:
            under_wayland = getattr(platform.get("window"), "wayland", None)
            return not (under_wayland and under_wayland())
        except Exception:
            return True

    @staticmethod
    def _widget_saved_pos_posix(right, top, w):
        """_widget_saved_pos on macOS / Linux: (x, y) in logical px when that spot is on the screens pywebview knows
        (inside all of them together; any spot when it knows none), None under Wayland or when it is off screen."""
        if not WidgetApi._widget_can_place():
            return None
        x, y = int(right - w), int(top)
        scr = _screens()
        if scr:
            left, up = min(s.x for s in scr), min(s.y for s in scr)
            rt, down = max(s.x + s.width for s in scr), max(s.y + s.height for s in scr)
            if not (left <= x + w / 2 < rt and up <= y + 12 < down and left <= x + w - 24 < rt):
                return None
        return x, y

    def _widget_track(self, w):
        """Saves the position (debounced) every time the widget is moved or resized; also the size is in
        widgetSize_<mode>, saved by widget_drag_resize (macOS / Linux: widget_drag_size)."""
        if platform.POSIX:
            if self._widget_can_place():
                def changed(*_):
                    t = self._widget_pos_timer
                    if t is not None:
                        t.cancel()
                    t = self._widget_pos_timer = threading.Timer(0.6, lambda: self._widget_save_pos(w))
                    t.daemon = True
                    t.start()
                try:
                    w.events.moved += changed
                    w.events.resized += changed
                except Exception:
                    pass
            return
        try:
            from System import Action, EventHandler
            form = w.native

            def changed(sender, args):
                t = self._widget_pos_timer
                if t is not None:
                    t.cancel()
                t = self._widget_pos_timer = threading.Timer(0.6, lambda: self._widget_save_pos(w))
                t.daemon = True
                t.start()
            form.BeginInvoke(Action(lambda: (form.add_LocationChanged(EventHandler(changed)), form.add_SizeChanged(EventHandler(changed)))))
        except Exception as e:
            print("widget track:", e)

    def _widget_save_pos(self, w):
        if self._widget is not w:
            return
        if platform.POSIX:
            if not self._widget_can_place():
                return          # Wayland: where it is is the compositor's to know
            try:
                x, y, width = w.x, w.y, w.width
                if x is None or y is None or not width or x <= -10000:
                    return
                self.settings_set({"widgetPos": {"r": round(x + width, 1), "y": round(y, 1)}})
            except Exception:
                pass
            return
        try:
            form = w.native
            loc, size = form.Location, form.Size
            if loc.X <= -30000:
                return
            k = winmgr.sys_scale()
            self.settings_set({"widgetPos": {"r": round((loc.X + size.Width) / k, 1), "y": round(loc.Y / k, 1)}})
        except Exception as e:
            print("widget pos:", e)

    def _widget_gone(self, w=None):
        if w is not None and self._widget is not w:
            return  # it was an earlier widget that has already been replaced
        self._widget = None
        if w is not None:
            self._sender_drop(w)
        self._tray and self._tray.refresh()
        self._js("SH.emit('widget', {on: false})")

    def widget_close(self):
        """It closes a moment after replying: if the call comes from the widget itself, destroying it
        while pywebview is still returning the result to it can leave it hanging."""
        w = self._widget
        if w is not None:
            self._widget_save_pos(w)
        self._widget = None
        if w is not None:
            def kill():
                self._sender_drop(w)
                try:
                    w.destroy()
                except Exception:
                    pass
            threading.Timer(0.08, kill).start()
        self.settings_set({"widgetWasOpen": False}) if not self._quitting else None
        self._tele_refresh()
        self._tray and self._tray.refresh()
        self._js("SH.emit('widget', {on: false})")
        return True

    def widget_mode(self, mode):
        """The widget's own small/large button: saves it and tells the main window."""
        mode = "mini" if mode == "mini" else "full"
        self.settings_set({"widgetMode": mode})
        self._js(f"SH.state.settings.widgetMode='{mode}'; SH.emit('widget-mode','{mode}')")
        return mode

    def widget_is_open(self):
        return self._widget is not None

    def widget_update(self, conf):
        """Widget settings changed in the main window: applied instantly."""
        if self._widget is not None:
            self._js(f"window.SH && SH.widgetApply && SH.widgetApply({json.dumps(conf)})", self._widget)
        return True

    def widget_skin(self, skin):
        """A skin picked on the widget itself: saved, and the main window told, so both know the same one."""
        self.settings_set({"widgetSkin": str(skin)})
        self._js(f"window.SH && SH.state && (SH.state.settings.widgetSkin = {json.dumps(str(skin))})")
        return True

    def widget_room(self, width, height):
        """Which way the widget can grow by width x height (CSS px) to show the skin list beside it: x R or L (the right
        first), y D or U, and h, the tallest it can be there."""
        if platform.POSIX:
            try:
                g, w, h = self._widget, int(width), int(height)
                x, y = g.x, g.y
                s = next((s for s in _screens() if s.x <= x + g.width / 2 < s.x + s.width and s.y <= y + g.height / 2 < s.y + s.height), None) or _screens()[0]
                right, bottom = s.x + s.width, s.y + s.height
                down = y + g.height + h <= bottom or bottom - y >= y + g.height - s.y
                return {"x": "R" if x + g.width + w <= right or x - w < s.x else "L", "y": "D" if down else "U",
                        "h": int(bottom - y if down else y + g.height - s.y)}
            except Exception as e:  # noqa: BLE001
                print("widget_room:", e)
                return {"x": "R", "y": "D"}
        try:
            class Info(ctypes.Structure):
                _fields_ = [("size", ctypes.c_ulong), ("all", ctypes.c_long * 4), ("work", ctypes.c_long * 4), ("flags", ctypes.c_ulong)]
            hwnd, r, m = ctypes.c_void_p(self._widget.native.Handle.ToInt32()), (ctypes.c_long * 4)(), Info()
            m.size, u = ctypes.sizeof(Info), ctypes.windll.user32
            u.MonitorFromWindow.restype = ctypes.c_void_p
            u.GetWindowRect(hwnd, ctypes.byref(r))
            u.GetMonitorInfoW(ctypes.c_void_p(u.MonitorFromWindow(hwnd, 2)), ctypes.byref(m))
            k = winmgr.sys_scale()
            w, h, a = int(width) * k, int(height) * k, m.work
            down = r[3] + h <= a[3] or a[3] - r[1] >= r[3] - a[1]
            return {"x": "R" if r[2] + w <= a[2] or r[0] - w < a[0] else "L", "y": "D" if down else "U",
                    "h": int((a[3] - r[1] if down else r[3] - a[1]) / k)}
        except Exception as e:
            print("widget_room:", e)
            return {"x": "R", "y": "D"}

    def widget_resize(self, width, height, corner="NE"):
        """Resizes it keeping one corner fixed: the top-right one unless told otherwise (the widget usually lives on the
        right). corner: N or S, then E or W."""
        if self._widget is not None:
            try:
                from webview.window import FixPoint
                before = self._widget_place()
                fix = (FixPoint.SOUTH if "S" in str(corner) else FixPoint.NORTH) | (FixPoint.WEST if "W" in str(corner) else FixPoint.EAST)
                if platform.POSIX:
                    width, height = self._widget_clamp(width, height)
                    if not self._widget_can_place():
                        fix = FixPoint.NORTH | FixPoint.WEST    # Wayland: the window cannot be moved; no try
                self._widget.resize(int(width), int(height), fix_point=fix)
                self._widget_inside(before)
            except Exception as e:
                print("widget_resize:", e)
        return True

    def _widget_place(self):
        """Windows: (window rect, its monitor, that monitor's work area), each (left, top, right, bottom) in device px."""
        if platform.POSIX or self._widget is None:
            return None

        class Info(ctypes.Structure):
            _fields_ = [("size", ctypes.c_ulong), ("all", ctypes.c_long * 4), ("work", ctypes.c_long * 4), ("flags", ctypes.c_ulong)]
        hwnd, r, m = ctypes.c_void_p(self._widget.native.Handle.ToInt32()), (ctypes.c_long * 4)(), Info()
        m.size, u = ctypes.sizeof(Info), ctypes.windll.user32
        u.MonitorFromWindow.restype = ctypes.c_void_p
        u.GetWindowRect(hwnd, ctypes.byref(r))
        u.GetMonitorInfoW(ctypes.c_void_p(u.MonitorFromWindow(hwnd, 2)), ctypes.byref(m))
        return tuple(r), tuple(m.all), tuple(m.work)

    def _widget_inside(self, before):
        """After a change of size the whole widget stays on the screen it was on: above the taskbar, unless it already
        lay over it."""
        if not before:
            return
        (l, t, r, b), whole, work = before
        a = work if l >= work[0] and t >= work[1] and r <= work[2] and b <= work[3] else whole
        l, t, r, b = self._widget_place()[0]
        x = max(a[0], min(l, a[2] - (r - l)))
        y = max(a[1], min(t, a[3] - (b - t)))
        if (x, y) != (l, t):
            ctypes.windll.user32.SetWindowPos(ctypes.c_void_p(self._widget.native.Handle.ToInt32()), None, x, y, 0, 0, 0x0001 | 0x0004 | 0x0010)

    def _widget_clamp(self, width, height):
        """(width, height) as ints within widget_limits (macOS / Linux); as they are while no limits came yet."""
        width, height = int(width), int(height)
        lim = self._widget_lim
        if lim:
            if lim[2] >= lim[0]:
                width = max(lim[0], min(lim[2], width))
            if lim[3] >= lim[1]:
                height = max(lim[1], min(lim[3], height))
        return width, height

    def widget_drag_size(self, edge, width, height, end=False):
        """macOS / Linux: the page's own resize drag on the widget's edges (there is no system resize loop to hand it
        to, as on Windows). The widget takes width x height (CSS px: logical px), within widget_limits, with the edge
        opposite the dragged one fixed (Wayland: where the compositor keeps it; a program cannot move its window
        there). With end=True the size is saved for the current size mode, as Windows' loop does. Windows: False."""
        w = self._widget
        if not platform.POSIX or w is None or edge not in EDGES:
            return False
        try:
            from webview.window import FixPoint
            W, H = self._widget_clamp(width, height)
            if self._widget_can_place():
                fix = (FixPoint.EAST if "w" in edge else FixPoint.WEST) | (FixPoint.SOUTH if "n" in edge else FixPoint.NORTH)
            else:
                fix = FixPoint.NORTH | FixPoint.WEST
            w.resize(W, H, fix_point=fix)
        except Exception:
            return False
        if end:
            mode = self.settings_get().get("widgetMode") or "full"
            self.settings_set({f"widgetSize_{mode}": [W, H]})
        return True

    def widget_limits(self, min_w, min_h, max_w, max_h, scale=None):
        """Smallest and largest size the user can drag the widget to (device pixels), computed by the widget
        from what it shows. Windows enforces them during the resize loop. macOS / Linux: kept in logical px (device
        px / `scale`, the page's devicePixelRatio) for widget_resize and widget_drag_size, which apply them."""
        w = self._widget
        if w is None:
            return False
        if platform.POSIX:
            try:
                k = float(scale or 1) or 1.0
                self._widget_lim = tuple(int(round(float(v) / k)) for v in (min_w, min_h, max_w, max_h))
                return True
            except (TypeError, ValueError):
                return False
        try:
            from System import Action
            from System.Drawing import Size
            form = w.native

            def apply():
                form.MinimumSize = Size(int(min_w), int(min_h))
                form.MaximumSize = Size(int(max_w), int(max_h))
            form.BeginInvoke(Action(apply))
            return True
        except Exception as e:
            print("widget_limits:", e)
            return False

    def widget_drag_resize(self, edge):
        """The user drags an edge of the widget: Windows' own resize loop (smooth, like any window).
        When it ends, the new size is saved for that widget size mode so it is kept next time."""
        w = self._widget
        hit = {"w": 10, "e": 11, "n": 12, "nw": 13, "ne": 14, "s": 15, "sw": 16, "se": 17}.get(edge)
        if w is None or not hit or platform.POSIX:   # macOS / Linux: the page drags itself (widget_drag_size)
            return False
        try:
            from System import Action
            form = w.native
            u = ctypes.windll.user32

            def go():
                if not (u.GetAsyncKeyState(0x01) & 0x8000):
                    return  # the button was already released: do not start a loop stuck to the cursor
                u.ReleaseCapture()
                u.SendMessageW(form.Handle.ToInt32(), 0x00A1, hit, 0)  # WM_NCLBUTTONDOWN: blocks until released
                mode = self.settings_get().get("widgetMode") or "full"
                self.settings_set({f"widgetSize_{mode}": [w.width, w.height]})
                self._js("window.SH && SH.widgetResized && SH.widgetResized()", w)
            form.BeginInvoke(Action(go))
            return True
        except Exception as e:
            print("widget_drag_resize:", e)
            return False

