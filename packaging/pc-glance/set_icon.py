"""Changes an exe's icon and its Details card, nothing else: set_icon.py <original.exe> <new.exe> <icon.ico>"""
import ctypes, shutil, struct, sys
from ctypes import wintypes as W
k = ctypes.WinDLL('kernel32', use_last_error=True)
RT_ICON, RT_GROUP, RT_VERSION = 3, 14, 16
PROC = ctypes.WINFUNCTYPE(W.BOOL, W.HMODULE, ctypes.c_void_p, ctypes.c_void_p, ctypes.c_void_p)
PROCL = ctypes.WINFUNCTYPE(W.BOOL, W.HMODULE, ctypes.c_void_p, ctypes.c_void_p, W.WORD, ctypes.c_void_p)
k.LoadLibraryExW.restype = W.HMODULE; k.LoadLibraryExW.argtypes = [W.LPCWSTR, W.HANDLE, W.DWORD]
k.EnumResourceNamesW.argtypes = [W.HMODULE, ctypes.c_void_p, PROC, ctypes.c_void_p]
k.EnumResourceLanguagesW.argtypes = [W.HMODULE, ctypes.c_void_p, ctypes.c_void_p, PROCL, ctypes.c_void_p]
k.FreeLibrary.argtypes = [W.HMODULE]
k.BeginUpdateResourceW.restype = W.HANDLE; k.BeginUpdateResourceW.argtypes = [W.LPCWSTR, W.BOOL]
k.UpdateResourceW.argtypes = [W.HANDLE, ctypes.c_void_p, ctypes.c_void_p, W.WORD, ctypes.c_void_p, W.DWORD]
k.EndUpdateResourceW.argtypes = [W.HANDLE, W.BOOL]


def names(exe, typ):
    h = k.LoadLibraryExW(exe, None, 2 | 0x20); assert h, ctypes.get_last_error()
    out = []
    def lang(m, t, n, l, p): out.append((n if n < 65536 else ctypes.wstring_at(n), l)); return True
    cl = PROCL(lang)
    def each(m, t, n, p): k.EnumResourceLanguagesW(m, t, n, cl, None); return True
    ce = PROC(each); k.EnumResourceNamesW(h, typ, ce, None); k.FreeLibrary(h)
    return out


src, dst, ico = sys.argv[1:4]
raw = open(ico, 'rb').read(); n = struct.unpack_from('<HHH', raw)[2]
ents = [struct.unpack_from('<BBBBHHII', raw, 6 + 16 * i) for i in range(n)]
icons, groups = names(src, RT_ICON), names(src, RT_GROUP)
print('icons before:', len(icons), groups)
assert groups and all(isinstance(x, int) for x, _ in icons)
shutil.copyfile(src, dst)
h = k.BeginUpdateResourceW(dst, False); assert h, ctypes.get_last_error()
ptr = lambda x: x if isinstance(x, int) else ctypes.cast(ctypes.c_wchar_p(x), ctypes.c_void_p)
gl = groups[0][1]
for x, l in icons: assert k.UpdateResourceW(h, RT_ICON, x, l, None, 0), ctypes.get_last_error()
grp = struct.pack('<HHH', 0, 1, n)
for i, (w, hh, c, r, pl, bpp, size, off) in enumerate(ents):
    data = raw[off:off + size]; buf = ctypes.create_string_buffer(data, len(data))
    assert k.UpdateResourceW(h, RT_ICON, i + 1, gl, buf, len(data)), ctypes.get_last_error()
    grp += struct.pack('<BBBBHHIH', w, hh, c, r, 1, 32, size, i + 1)
buf = ctypes.create_string_buffer(grp, len(grp))
for x, l in groups: assert k.UpdateResourceW(h, RT_GROUP, ptr(x), l, buf, len(grp)), ctypes.get_last_error()


def ver(info, nums=(1, 1, 0, 0)):
    """The card in Properties > Details. The original author's copyright stays on it."""
    pad = lambda b: b + b'\0' * (-len(b) % 4)
    def node(key, val=b'', vlen=0, typ=1, kids=()):
        head = pad(b'\0' * 6 + (key + '\0').encode('utf-16le')) + val
        for c in kids: head = pad(head) + c
        return struct.pack('<HHH', len(head), vlen, typ) + head[6:]
    strs = [node(a, (b + '\0').encode('utf-16le'), len(b) + 1) for a, b in info.items()]
    ms, ls = nums[0] << 16 | nums[1], nums[2] << 16 | nums[3]
    fixed = struct.pack('<13I', 0xFEEF04BD, 0x10000, ms, ls, ms, ls, 0x3F, 0, 0x40004, 1, 0, 0, 0)
    return node('VS_VERSION_INFO', fixed, 52, 0, [node('StringFileInfo', kids=[node('040904B0', kids=strs)]),
                node('VarFileInfo', kids=[node('Translation', struct.pack('<HH', 0x409, 1200), 4, 0)])])


card = ver({'CompanyName': 'EZTECH', 'FileDescription': 'PC Glance', 'FileVersion': '1.2.2', 'InternalName': 'PC-Glance',
            'LegalCopyright': 'Based on StellarHub 4.3.0, Copyright (C) Esteban Arosemena. Changes by EZTECH. Licensed under the GNU GPL v3.',
            'OriginalFilename': 'PC-Glance.exe', 'ProductName': 'PC Glance', 'ProductVersion': '1.2.2'})
buf = ctypes.create_string_buffer(card, len(card))
for x, l in names(src, RT_VERSION): assert k.UpdateResourceW(h, RT_VERSION, x, l, buf, len(card)), ctypes.get_last_error()
assert k.EndUpdateResourceW(h, False), ctypes.get_last_error()


def tail(b):
    """The bytes after the program itself. The bootloader knows its .pkg by them; Windows drops them when resources change, so they are put back."""
    pe = struct.unpack_from('<I', b, 60)[0]; n, opt = struct.unpack_from('<H', b, pe + 6)[0], struct.unpack_from('<H', b, pe + 20)[0]
    return b[max(sum(struct.unpack_from('<II', b, pe + 24 + opt + 40 * i + 16)) for i in range(n)):]


extra = tail(open(src, 'rb').read())
assert extra.rstrip(b'\0').endswith(b'MEI\r\x0b\n\x0b\x0e'), 'bootloader mark not found'
if not tail(open(dst, 'rb').read()).endswith(extra): open(dst, 'ab').write(extra)
print('icons now:', len(names(dst, RT_ICON)))
