"""PC Glance (modified version of StellarHub, GPL-3.0): the readings the home page adds to the usual sample, so one page
shows everything the PC tells. All of it is read-only and works without administrator rights:

- which processors are big (performance) and which are small (efficient) cores, and the clock of each kind;
- every disk: letters, model, kind, temperature, room, and what it reads and writes;
- the speed of the network cable or Wi-Fi link.

Nothing here wakes a sleeping disk: Windows answers these questions from what it already knows (queries opened with no
access to the data). Network drives are never asked: a PC that is off would hold the answer for seconds."""
import ctypes
import re
import socket
import struct
import time
from ctypes import wintypes as W

import psutil

GB = 1024 ** 3
_k = ctypes.WinDLL("kernel32", use_last_error=True)
_k.CreateFileW.restype = ctypes.c_void_p
_k.CreateFileW.argtypes = [W.LPCWSTR, W.DWORD, W.DWORD, ctypes.c_void_p, W.DWORD, W.DWORD, ctypes.c_void_p]
_k.DeviceIoControl.argtypes = [ctypes.c_void_p, W.DWORD, ctypes.c_void_p, W.DWORD, ctypes.c_void_p, W.DWORD, ctypes.c_void_p, ctypes.c_void_p]
_k.CloseHandle.argtypes = [ctypes.c_void_p]
_k.GetDriveTypeW.argtypes = [W.LPCWSTR]
_BAD = ctypes.c_void_p(-1).value
QUERY, NUMBER = 0x2D1400, 0x2D1080          # IOCTL_STORAGE_QUERY_PROPERTY, IOCTL_STORAGE_GET_DEVICE_NUMBER
_CORE = re.compile(r"^(\d+),(\d+)$")
_WIFI = re.compile(r"wi-?fi|wlan|wireless|无线", re.I)


# ---------------------------------------------------------------- processor
def core_kinds():
    """[1, 1, 0, ...]: for each logical processor 1 for a big core and 0 for a small one; [] when all are the same."""
    try:
        n = W.DWORD(0)
        _k.GetLogicalProcessorInformationEx(0, None, ctypes.byref(n))
        b = ctypes.create_string_buffer(n.value)
        if not n.value or not _k.GetLogicalProcessorInformationEx(0, b, ctypes.byref(n)):
            return []
        off, kind = 0, {}
        while off < n.value:
            _rel, size = struct.unpack_from("<II", b, off)
            cls, groups = b.raw[off + 9], struct.unpack_from("<H", b, off + 30)[0]
            for g in range(groups):
                mask, group = struct.unpack_from("<QH", b, off + 32 + g * 16)
                for i in range(64):
                    if mask >> i & 1:
                        kind[group * 64 + i] = cls
            off += size
        top = max(kind.values())
        return [] if min(kind.values()) == top else [int(kind[i] == top) for i in sorted(kind)]
    except Exception:  # noqa: BLE001  an answer nobody expected: the page shows one row of cores
        return []


def clocks(perf, base, kinds):
    """(GHz of the big cores, GHz of the small ones) from the counters' arrays: the base clock x the performance now."""
    b = {i: v for i, v in base}
    out = {0: [], 1: []}
    for inst, p in perf:
        m = _CORE.match(inst or "")
        i = int(m.group(1)) * 64 + int(m.group(2)) if m else -1
        if 0 <= i < len(kinds) and b.get(inst):
            out[kinds[i]].append(b[inst] * p / 1e5)
    mean = lambda x: round(sum(x) / len(x), 2) if x else None  # noqa: E731
    return mean(out[1]), mean(out[0])


# ---------------------------------------------------------------- disks
def _open(path):
    h = _k.CreateFileW(path, 0, 3, None, 3, 0, None)  # no access to the data: only questions about the device
    return None if h in (None, _BAD) else h


def _ask(h, code, inp=b"", size=1024):
    out, got = ctypes.create_string_buffer(size), W.DWORD()
    return out.raw[:got.value] if _k.DeviceIoControl(h, code, inp or None, len(inp), out, size, ctypes.byref(got), None) else None


def _text(raw, off):
    return raw[off:raw.index(b"\0", off)].decode("ascii", "replace").strip() if 0 < off < len(raw) else ""


def _model(h):
    """{name, kind, ext, bus}: the maker's name for the disk; nvme, ssd, hdd, stick or card; does it hang on a cable;
    and how it is connected, in the words on the box."""
    r = _ask(h, QUERY, struct.pack("<III", 0, 0, 0))
    if not r or len(r) < 36:
        return {"name": "", "kind": "", "ext": False, "bus": ""}
    loose = bool(r[10])                                 # the medium comes out: a stick or a card in its reader
    ven, prod, _rev, _ser, bus = struct.unpack_from("<IIIII", r, 12)
    v, p = _text(r, ven), _text(r, prod)
    name = p if not v or p.lower().startswith(v.lower()) else f"{v} {p}"
    yes = lambda q: (lambda x: x[8] if x and len(x) >= 9 else None)(_ask(h, QUERY, struct.pack("<III", q, 0, 0)))  # noqa: E731
    seek, trim = yes(7), yes(8)                         # does it take time to seek? then it turns. Is it told what was deleted?
    if bus in (12, 13):
        kind = "card"
    elif loose and bus == 7:
        kind = "card" if re.search(r"card|reader|\bsd\b|massstorageclass", name, re.I) else "stick"
    elif bus == 17:
        kind = "nvme"
    elif bus == 7 and not trim and re.search(r"passport|elements|my ?book|expansion|backup|canvio|external hdd|hdd", name, re.I):
        kind = "hdd"
    else:
        kind = "hdd" if seek else "ssd"
    return {"name": " ".join(name.split())[:60], "kind": kind, "ext": bus in (4, 7, 9, 12), "bus": {3: "SATA", 11: "SATA", 7: "USB", 17: "NVMe"}.get(bus, "")}


# ---- the slot an NVMe disk sits in: PCIe generation and lanes, as Windows has them for the disk's controller
class _Guid(ctypes.Structure):
    _fields_ = [("a", W.DWORD), ("b", W.WORD), ("c", W.WORD), ("d", ctypes.c_ubyte * 8)]


class _Key(ctypes.Structure):
    _fields_ = [("fmt", _Guid), ("pid", W.DWORD)]


def _guid(t):
    import uuid
    return _Guid.from_buffer_copy(uuid.UUID(t).bytes_le)


def slots():
    """{disk number: (generation, lanes)} for the disks whose controller sits on PCI Express; {} when Windows won't say."""
    out = {}
    try:
        c, disk = ctypes.WinDLL("cfgmgr32"), _guid("53f56307-b6bf-11d0-94f2-00a0c91efb8b")
        n = W.ULONG()
        if c.CM_Get_Device_Interface_List_SizeW(ctypes.byref(n), ctypes.byref(disk), None, 0) or n.value < 2:
            return out
        buf = ctypes.create_unicode_buffer(n.value)
        if c.CM_Get_Device_Interface_ListW(ctypes.byref(disk), None, buf, n, 0):
            return out
        ident = _Key(_guid("78c34fc8-104a-4aca-9ea4-524d52996e57"), 256)
        link = _guid("3ab22e31-8264-4b4e-9af5-a8d2d8e33e62")      # DEVPKEY_PciDevice_CurrentLinkSpeed 9, ...LinkWidth 10
        for path in filter(None, buf[:].split("\0")):
            h = _open(path)
            if not h:
                continue
            try:
                r = _ask(h, NUMBER, size=64)
            finally:
                _k.CloseHandle(h)
            if not r or len(r) < 12:
                continue
            t, size, name, node, up = W.ULONG(), W.ULONG(1024), ctypes.create_unicode_buffer(512), W.DWORD(), W.DWORD()
            if c.CM_Get_Device_Interface_PropertyW(path, ctypes.byref(ident), ctypes.byref(t), name, ctypes.byref(size), 0) \
                    or c.CM_Locate_DevNodeW(ctypes.byref(node), name, 0) or c.CM_Get_Parent(ctypes.byref(up), node, 0):
                continue
            got = []
            for pid in (9, 10):
                v, size = W.DWORD(), W.ULONG(4)
                if c.CM_Get_DevNode_PropertyW(up, ctypes.byref(_Key(link, pid)), ctypes.byref(t), ctypes.byref(v), ctypes.byref(size), 0) == 0:
                    got.append(v.value)
            if len(got) == 2 and 0 < got[0] < 8 and 0 < got[1] <= 16:
                out[struct.unpack_from("<I", r, 4)[0]] = tuple(got)
    except Exception:  # noqa: BLE001  the page just leaves the slot out
        pass
    return out


def _temp(h):
    """The disk's temperature in °C as it reports it to Windows, or None (disks behind a USB box do not say)."""
    r = _ask(h, QUERY, struct.pack("<III", 52, 0, 0), 512)
    if not r or len(r) < 28:
        return None
    n = struct.unpack_from("<H", r, 12)[0]
    v = [struct.unpack_from("<Hh", r, 24 + i * 16)[1] for i in range(min(n, 8)) if 28 + i * 16 <= len(r)]
    return v[0] if v and 0 < v[0] < 120 else None


class Disks:
    """The disks with their letters. The list is made again every 30 s and the temperatures every 10 s, on the slow
    thread; what they read and write comes with each sample (rates)."""

    def __init__(self):
        self.list, self._at, self._tat, self._io, self._pci = [], -1e9, -1e9, None, (None, {})

    def slow(self):
        now = time.monotonic()
        if now - self._at > 30:
            self._at = now
            self.list = self._scan()
            self._tat = -1e9
        if now - self._tat > 10:
            self._tat = now
            for d in self.list:
                h = _open(rf"\\.\PhysicalDrive{d['n']}") if d["bus"] != "USB" else None
                if h:
                    try:
                        d["temp"] = _temp(h)
                    finally:
                        _k.CloseHandle(h)

    def _scan(self):
        out, bits = {}, _k.GetLogicalDrives()
        for i in range(26):
            c = chr(65 + i)
            if not bits >> i & 1 or _k.GetDriveTypeW(c + ":\\") not in (2, 3):
                continue
            h = _open(rf"\\.\{c}:")
            r = None
            if h:
                try:
                    r = _ask(h, NUMBER, size=64)
                finally:
                    _k.CloseHandle(h)
            if not r or len(r) < 12:
                continue
            kind, n = struct.unpack_from("<II", r)
            try:
                u = psutil.disk_usage(c + ":\\")
            except OSError:
                continue
            if kind != 7 or not u.total:      # only disks: no CD drives, no empty card readers
                continue
            out.setdefault(n, []).append({"l": c, "used": round(u.used / GB, 1), "total": round(u.total / GB, 1)})
        if self._pci[0] != sorted(out):   # the slots are asked for once per set of disks
            self._pci = (sorted(out), slots())
        res, pci = [], self._pci[1]
        for n, vols in sorted(out.items(), key=lambda x: x[1][0]["l"]):
            h = _open(rf"\\.\PhysicalDrive{n}")
            m = {"name": "", "kind": "", "ext": False, "bus": ""}
            if h:
                try:
                    m = _model(h)
                finally:
                    _k.CloseHandle(h)
            res.append({"n": n, **m, "pci": pci.get(n) if m["kind"] == "nvme" else None, "vols": vols, "temp": None})
        return res

    def rates(self, per, now):
        """per: psutil's counters by disk. The list for the page, each disk with its MB/s since the last sample."""
        last, self._io = self._io, (now, per)
        out = []
        for d in self.list:
            a, b = (per or {}).get(f"PhysicalDrive{d['n']}"), ((last[1] or {}) if last else {}).get(f"PhysicalDrive{d['n']}")
            dt = max(.05, now - last[0]) if last else 1
            out.append({**d, "read": round(max(0, a.read_bytes - b.read_bytes) / dt / 1e6, 1) if a and b else 0,
                        "write": round(max(0, a.write_bytes - b.write_bytes) / dt / 1e6, 1) if a and b else 0})
        return out


# ---------------------------------------------------------------- network
def link():
    """(Mb/s, by Wi-Fi?) of the adapter the internet goes through, or (None, False). Windows is asked which one it would
    use (a UDP socket that is never sent through), so a second cable or a VPN's adapter does not take its place."""
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("1.1.1.1", 53))
            mine = s.getsockname()[0]
        name = next((n for n, l in psutil.net_if_addrs().items() if any(a.address == mine for a in l)), None)
        speed = psutil.net_if_stats()[name].speed if name else 0
        return (speed, bool(_WIFI.search(name))) if 0 < speed < 400000 else (None, False)
    except Exception:  # noqa: BLE001  no network
        return None, False
