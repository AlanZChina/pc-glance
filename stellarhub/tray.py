"""StellarHub icon in the system tray (pystray), with its menu. make_icon_image() is also the app icon:
packaging/make_assets.py builds the .ico and the installer artwork from it (stellarhub/ui/img/logo.svg is the
same drawing as an SVG)."""
import math
import random
import threading

from PIL import Image, ImageChops, ImageDraw, ImageFilter

_CORAL = (255, 122, 102)
_ICE = (158, 214, 255)


def _field(w, h, fn, res=96):
    """a smooth RGBA field: fn(u, v) -> (r, g, b, a) evaluated on a small grid, then scaled up"""
    gw, gh = res, max(2, round(res * h / w))
    small = Image.new("RGBA", (gw, gh))
    small.putdata([fn((x + .5) / gw, (y + .5) / gh) for y in range(gh) for x in range(gw)])
    return small.resize((w, h), Image.BICUBIC)


def _mix(a, b, t):
    t = 0.0 if t < 0 else 1.0 if t > 1 else t
    return tuple(round(x + (y - x) * t) for x, y in zip(a, b))


def _layer(s, color, mask):
    im = Image.new("RGBA", (s, s), color + (0,))
    im.putalpha(mask)
    return im


BOLT = ((216, 110), (351, 110), (240, 242), (328, 242), (178, 385), (231, 281), (152, 281), (263, 149), (180, 149))
LETTERS = (((36, 113), (138, 113), (138, 147), (77, 147), (77, 179), (131, 179), (131, 212), (77, 212), (77, 247), (138, 247), (138, 281), (36, 281)),
           ((358, 113), (487, 113), (487, 147), (443, 147), (443, 281), (402, 281), (402, 147), (358, 147)),
           ((508, 113), (610, 113), (610, 147), (549, 147), (549, 179), (603, 179), (603, 212), (549, 212), (549, 247), (610, 247), (610, 281), (508, 281)),
           ((818, 113), (859, 113), (859, 178), (922, 178), (922, 113), (963, 113), (963, 281), (922, 281), (922, 211), (859, 211), (859, 281), (818, 281)))


def wordmark(width, letters=(243, 245, 248, 255)):
    """EZTECH, black or white letters and the yellow bolt (the shapes of the brand's own logo file)."""
    k = 4 * width / 927
    W, H = 4 * width, round(279 * k)
    at = lambda pts: [((x - 36) * k, (y - 108) * k) for x, y in pts]
    im = Image.new("RGBA", (W, H), letters[:3] + (0,))
    d = ImageDraw.Draw(im)
    for p in LETTERS:
        d.polygon(at(p), fill=letters)
    ring = Image.new("L", (W, H), 0)
    r = ImageDraw.Draw(ring)
    box = lambda cx, cy, rx, ry: [*at(((cx - rx, cy - ry), (cx + rx, cy + ry)))[0], *at(((cx - rx, cy - ry), (cx + rx, cy + ry)))[1]]
    r.ellipse(box(713, 195.5, 83, 85.5), fill=255)
    r.ellipse(box(713, 195.5, 42, 49), fill=0)
    r.rectangle([*at(((720, 169), (800, 222)))[0], *at(((720, 169), (800, 222)))[1]], fill=0)
    im.paste(letters, (0, 0), ring)
    d.polygon(at(BOLT), fill=(255, 209, 25, 255))
    return im.convert("RGBa").resize((width, round(279 * width / 927)), Image.LANCZOS).convert("RGBA")


def make_icon_image(size=64, tile=True):
    """The icon: four level bars on a dark tile, in the four colours the widgets use (blue the processor, violet the
    graphics card, green the memory, orange the video memory). tile=False: only the bars. Small sizes get wider bars
    on whole pixels and a lighter edge, so they stay clear on a dark taskbar."""
    small = size <= 40
    k = 8 if size <= 128 else 4
    s = size * k
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    if tile:
        i = 0 if small else round(.031 * s)
        box, r = (i, i, s - i - 1, s - i - 1), round((.2 if small else .22) * s)
        m = Image.new("L", (s, s), 0)
        ImageDraw.Draw(m).rounded_rectangle(box, radius=r, fill=255)
        w = k if small else max(2, round(.008 * s))  # the edge: lighter at the top
        img.paste(_field(s, s, lambda u, v: _mix((108, 120, 142), (52, 60, 76), v) + (255,), 32), (0, 0), m)
        m = Image.new("L", (s, s), 0)
        ImageDraw.Draw(m).rounded_rectangle((i + w, i + w, s - i - w - 1, s - i - w - 1), radius=r - w, fill=255)
        img.paste(_field(s, s, lambda u, v: _mix((35, 42, 56), (11, 14, 21), v) + (255,), 32), (0, 0), m)
    if small:  # whole pixels: four bars, three gaps
        bw = max(2, round(size * .15))
        gap = max(1, round(size * .055))
        x0, y0, y1 = (size - 4 * bw - 3 * gap) // 2, round(size * .19), size - round(size * .19)
        bars = [((x0 + n * (bw + gap)) * k, bw * k) for n in range(4)]
        y0, y1 = y0 * k, y1 * k
    else:
        bars = [(round((104 + 80 * n) / 512 * s), round(s / 8)) for n in range(4)]
        y0, y1 = round(116 / 512 * s), round(396 / 512 * s)
    colors = (((109, 184, 255), (22, 115, 255)), ((207, 155, 255), (139, 61, 240)),
              ((111, 229, 154), (31, 169, 87)), ((255, 207, 107), (255, 138, 18)))
    for (x, w), level, (top, low) in zip(bars, (.86, .58, .38, .70), colors):
        track = Image.new("L", (s, s), 0)
        ImageDraw.Draw(track).rounded_rectangle((x, y0, x + w - 1, y1 - 1), radius=w // 2, fill=34)
        img.alpha_composite(_layer(s, (255, 255, 255), track))
        t = y1 - round((y1 - y0) * level)
        m = Image.new("L", (w, y1 - t), 0)
        ImageDraw.Draw(m).rounded_rectangle((0, 0, w - 1, y1 - t - 1), radius=w // 2, fill=255)
        img.paste(_field(w, y1 - t, lambda u, v: _mix(top, low, v) + (255,), 4), (x, t), m)
    return img.convert("RGBa").resize((size, size), Image.LANCZOS if not small else Image.BOX).convert("RGBA")


def _original_icon(size=64, tile=True):
    """The StellarHub icon: a lit coral planet inside an ice-blue ring that passes behind and in front of it,
    with a small moon, on a deep-space navy tile. Small sizes (taskbar, tray) use a simplified, pixel-aligned
    drawing; from 48 px up it gets the shading, the ring's shadow and a few stars.
    tile=False draws only the planet, ring and moon (the installer artwork puts them on its own sky)."""
    tier = 0 if size <= 20 else 1 if size <= 40 else 2
    k = 16 if size <= 40 else 8 if size <= 128 else max(2, min(4, 2400 // size))  # drawn large, then scaled down
    s = size * k
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))

    # --- the tile
    inset = (0, .03, .04)[tier] * s
    radius = (.22, .22, .225)[tier] * s
    box = (inset, inset, s - inset - 1, s - inset - 1)
    clip = Image.new("L", (s, s), 0)
    ImageDraw.Draw(clip).rounded_rectangle(box, radius=radius, fill=255)
    if tile:
        top, bottom = (27, 42, 78), (7, 11, 22)
        warm = (58, 30, 44)

        def bg(u, v):
            c = _mix(top, bottom, v ** .85)
            # a warm glow behind the planet, a cool one near the moon
            d = math.hypot(u - .48, v - .6) / .5
            c = _mix(c, warm, (1 - d) * .55 if d < 1 else 0)
            d2 = math.hypot(u - .82, v - .12) / .45
            c = _mix(c, (30, 52, 84), (1 - d2) * .5 if d2 < 1 else 0)
            return c + (255,)
        space = _field(s, s, bg, res=48)
        if tier == 2:  # a few faint stars
            rnd = random.Random(11)
            sd = ImageDraw.Draw(space)
            for _ in range(18):
                x, y = rnd.uniform(.1, .9) * s, rnd.uniform(.08, .92) * s
                if math.hypot(x / s - .5, y / s - .53) < .3:
                    continue
                r = s * rnd.choice((.0045, .0045, .006, .008))
                sd.ellipse((x - r, y - r, x + r, y + r),
                           fill=_mix((40, 60, 100), (230, 242, 255), rnd.uniform(.4, 1)) + (255,))
        img.paste(space, (0, 0), clip)
        # rim light along the top edge
        rim = Image.new("L", (s, s), 0)
        ImageDraw.Draw(rim).rounded_rectangle(box, radius=radius, outline=255,
                                              width=max(1, round(s * (.012, .01, .007)[tier])))
        fade = Image.linear_gradient("L").resize((s, s)).point(
            lambda v: int((70, 90, 120)[tier] * max(0, 1 - v / 160) ** 1.5))
        img.alpha_composite(_layer(s, (200, 228, 255), ImageChops.multiply(rim, fade)))

    # --- geometry (fractions of the canvas)
    cx, cy = .5 * s, (.53, .53, .53)[tier] * s
    pr = (.25, .225, .2)[tier] * s
    rx, ry = (.42, .41, .385)[tier] * s, (.15, .145, .135)[tier] * s
    rw = (.1, .08, .064)[tier] * s
    tilt = 16 if tier == 0 else 20
    if tier == 0:  # pixel-align the planet: integer diameter, centered on the grid
        px = size / 16
        cx, cy = 8 * px * k, 8 * px * k
        pr = 4 * px * k

    # ring: the half above the center passes behind the planet, the other half in front
    ring = Image.new("L", (s, s), 0)
    ImageDraw.Draw(ring).ellipse((cx - rx, cy - ry, cx + rx, cy + ry), outline=255, width=round(rw))
    upper = Image.new("L", (s, s), 0)
    ImageDraw.Draw(upper).rectangle((0, 0, s, cy), fill=255)
    ring = ring.rotate(tilt, resample=Image.BICUBIC, center=(cx, cy))
    upper = upper.rotate(tilt, resample=Image.NEAREST, center=(cx, cy))
    big = size >= 200  # the start screen: no hard seam where the two halves meet, softer shadows
    if big:
        upper = upper.filter(ImageFilter.GaussianBlur(s * .035))

    def hint(m):
        """small sizes: snap each shape's edge pixels toward fully on or off, so lines stay crisp"""
        if tier == 2:
            return m
        lo, hi = (45, 175) if tier == 0 else (35, 220)
        return m.resize((size, size), Image.BOX).point(
            lambda v: 0 if v < lo else 255 if v > hi else int((v - lo) * 255 / (hi - lo))).resize((s, s), Image.NEAREST)
    ring = hint(ring)
    back = ImageChops.multiply(ring, upper)
    front = ImageChops.subtract(ring, back)
    if tier:  # the same ring a little wider on both sides: cuts a sliver of space into the planet (see below)
        g = s * .011
        wide = Image.new("L", (s, s), 0)
        ImageDraw.Draw(wide).ellipse((cx - rx - g, cy - ry - g, cx + rx + g, cy + ry + g), outline=255,
                                     width=round(rw + 2 * g))
        wide = wide.rotate(tilt, resample=Image.BICUBIC, center=(cx, cy))
        wide = ImageChops.subtract(hint(wide), upper)

    def ring_color(dim):
        def f(u, v):
            c = _mix((226, 244, 255), _ICE, u * 1.3) if not dim else _mix((150, 200, 240), (104, 158, 214), u)
            return c + (255,)
        return _field(s, s, f, res=24)
    b = ring_color(True) if tier else _layer(s, (120, 176, 230), back)
    b.putalpha(back)
    img.alpha_composite(b)

    # planet: lit from the upper left, darker toward the lower right, a soft terminator
    disc = Image.new("L", (s, s), 0)
    ImageDraw.Draw(disc).ellipse((cx - pr, cy - pr, cx + pr, cy + pr), fill=255)
    disc = hint(disc)
    lx, ly = (cx - pr * .45) / s, (cy - pr * .5) / s
    pn = pr / s

    def sphere(u, v):
        d = math.hypot(u - lx, v - ly) / (pn * 1.9)
        if tier == 0:
            return _mix((255, 150, 128), (232, 98, 82), d) + (255,)
        c = _mix((255, 186, 166), _CORAL, d * 1.5)
        c = _mix(c, (178, 56, 62), (d - .55) * 2.1)
        return c + (255,)
    pl = _field(s, s, sphere, res=64)
    pl.putalpha(disc)
    img.alpha_composite(pl)
    if tier == 2:
        # the ring's shadow falls on the planet just above where it passes in front
        sh = front.transform((s, s), Image.AFFINE, (1, 0, 0, 0, 1, s * .028)).filter(ImageFilter.GaussianBlur(s * (.022 if big else .008)))
        sh = ImageChops.multiply(sh, disc).point(lambda v: int(v * (.36 if big else .5)))
        img.alpha_composite(_layer(s, (90, 16, 34), sh))
        # a thin atmospheric rim on the lit edge
        edge = Image.new("L", (s, s), 0)
        ImageDraw.Draw(edge).ellipse((cx - pr, cy - pr, cx + pr, cy + pr), outline=255, width=round(s * .008))
        lit = _field(s, s, lambda u, v: (0, 0, 0, max(0, min(255, int(255 * (1 - (u + v - .55) * 2.2))))),
                     res=32).getchannel("A")
        img.alpha_composite(_layer(s, (255, 214, 200), ImageChops.multiply(edge, lit).point(lambda v: int(v * .7))))

    # a sliver of navy between the planet and the front of the ring, so the ring clearly passes in front
    if tier:
        gap = ImageChops.multiply(ImageChops.subtract(wide, front), disc).point(lambda v: int(v * (.45 if big else .85)))
        if big:
            gap = gap.filter(ImageFilter.GaussianBlur(s * .004))
        img.alpha_composite(_layer(s, (24, 20, 40), gap))
    f = ring_color(False) if tier else _layer(s, (196, 234, 255), front)
    f.putalpha(front)
    img.alpha_composite(f)

    # the moon, with a faint glow at large sizes (at tray size there is no room for it next to the ring)
    if tier:
        mx, my, mr = (0, .785, .775)[tier] * s, (0, .185, .2)[tier] * s, (0, .065, .048)[tier] * s
        if tier == 2 and not big:  # (large: the start screen draws it on its own, wider canvas)
            glow = Image.new("L", (s, s), 0)
            ImageDraw.Draw(glow).ellipse((mx - mr * 2.6, my - mr * 2.6, mx + mr * 2.6, my + mr * 2.6), fill=70)
            img.alpha_composite(_layer(s, _ICE, glow.filter(ImageFilter.GaussianBlur(mr * 1.2))))
        moon = Image.new("L", (s, s), 0)
        ImageDraw.Draw(moon).ellipse((mx - mr, my - mr, mx + mr, my + mr), fill=255)
        img.alpha_composite(_layer(s, (226, 242, 255), hint(moon)))

    if tile:
        img.putalpha(ImageChops.multiply(img.getchannel("A"), clip))
    return img.resize((size, size), Image.LANCZOS if k <= 8 else Image.BOX)


ICON_SIZES = (16, 20, 24, 32, 40, 48, 64, 96, 128, 256)


def save_ico(path, sizes=ICON_SIZES):
    """An .ico with every size drawn on its own (the small ones are hand-tuned), not scaled down from one image."""
    from PIL import IcoImagePlugin  # noqa: F401  (registers ICO: otherwise save() first imports all 40 of Pillow's formats)
    sizes = sorted(sizes)
    frames = [make_icon_image(s) for s in sizes]
    frames[-1].save(path, format="ICO", sizes=[(s, s) for s in sizes], append_images=frames[:-1],
                    bitmap_format="png")


def _crisp_icon_class(base):
    """pystray loads its icon at the large icon size (32 px at 100 %) and Windows shrinks it for the tray, which blurs
    the small drawing. This loads the hand-tuned frame for the tray's own size instead; any failure falls back."""
    class CrispIcon(base):
        def _assert_icon_handle(self):
            if self._icon_handle:
                return
            try:
                import ctypes
                import os
                import tempfile
                u32 = ctypes.WinDLL("user32")  # own instance: pystray sets its own prototypes on the shared one
                load = u32.LoadImageW
                load.restype = ctypes.c_void_p
                load.argtypes = (ctypes.c_void_p, ctypes.c_wchar_p, ctypes.c_uint, ctypes.c_int, ctypes.c_int,
                                 ctypes.c_uint)
                px = u32.GetSystemMetrics(49) or 16  # SM_CXSMICON: the tray's icon size at this scaling
                fd, path = tempfile.mkstemp(suffix=".ico")
                os.close(fd)
                try:
                    save_ico(path, {px})  # only the frame Windows asks for: each size is drawn (~35 ms each)
                    h = load(None, path, 1, px, px, 0x10)  # IMAGE_ICON, LR_LOADFROMFILE
                finally:
                    os.remove(path)
                if h:
                    self._icon_handle = h
                    return
            except Exception:
                pass
            super()._assert_icon_handle()

        def _on_notify(self, wparam, lparam):
            """A click on the notification balloon (NIN_BALLOONUSERCLICK) runs what the last notify() asked for (open
            the window on the module that finished); everything else is pystray's own handling."""
            if lparam == 0x405:
                run = getattr(self, "_sh_click", None)
                if run is not None:
                    threading.Thread(target=run, daemon=True, name="tray-notify-click").start()
                return
            if lparam == 0x200:  # WM_MOUSEMOVE over the icon
                hover = getattr(self, "_sh_hover", None)
                if hover is not None:
                    hover()
                return
            if lparam == 0x205:  # WM_RBUTTONUP: the menu comes instead of the panel
                away = getattr(self, "_sh_menu", None)
                if away is not None:
                    away()
            super()._on_notify(wparam, lparam)
    return CrispIcon


_ICON = None


def icon_image():
    """make_icon_image() at tray size, drawn once (the start prefetches it)."""
    global _ICON
    if _ICON is None:
        _ICON = make_icon_image()
    return _ICON


def basic_menu(api):
    """The menu of the tray / menu-bar icon on macOS and Linux (platform/<os>/tray.py), where the icon has no panel
    (caps trayPanel) and Windows-only modules are hidden: [(text, action, checked)] with None for a separator. text is
    the English sentence (tr() at the time the menu is built), action a callable without arguments (run on a thread of
    its own), checked None or a callable that says whether the item shows a check mark."""
    from .platform import caps

    def go(mod, tab=None):
        def run():
            api.show_main()
            t = f", {{tab: '{tab}'}}" if tab else ""
            api._js(f"SH.go('{mod}'{t})")
        return run
    items = [("Open StellarHub", api.show_main, None)]
    if caps.has("widget"):
        items.append(("Always-on-top widget", api.widget_toggle, lambda: api._widget is not None))
    items.append(None)
    for text, mod, tab in (("Recommended software", "tools", None), ("Analyze the disk", "storage", "map")):
        if caps.has(mod):
            items.append((text, go(mod, tab), None))
    items += [None, ("Settings", lambda: (api.show_main(), api._js("SH.go('settings')")), None), None,
              ("Quit StellarHub", api.quit, None)]
    return items


def icon_png(size=64):
    """The tray icon as PNG bytes (the menu bar and Qt take an image file's bytes)."""
    import io
    buf = io.BytesIO()
    (icon_image() if size == 64 else make_icon_image(size)).save(buf, format="PNG")
    return buf.getvalue()


class Tray:
    """Windows: the notification-area icon (pystray), with StellarHub's panel on a left click and the native menu on a
    right click. platform/windows/tray.py hands it out; macOS and Linux have their own (platform/<os>/tray.py)."""

    def __init__(self, api):
        self.api = api
        self.icon = None

    def start(self):
        import pystray
        from pystray import Menu, MenuItem as Item

        a = self.api
        from .i18n import tr

        def L(text):
            return lambda item: tr(text)

        def go(mod, tab=None):
            def run(icon, item):
                a.show_main()
                t = f", {{tab: '{tab}'}}" if tab else ""
                a._js(f"SH.go('{mod}'{t})")
            return run

        # texts are functions: pystray asks for them each time the menu opens, so they follow the language
        menu = Menu(
            # left click: the main window at once; the right click shows this native menu; the mouse resting on the icon
            # brings up the small panel with the live numbers (api/tray_panel.py)
            Item(L("Open StellarHub"), lambda i, it: a.tray_click(), default=True),
            Item(L("Always-on-top widget"), lambda i, it: a.widget_toggle(), checked=lambda it: a._widget is not None),
            # 3.0.0 Profiles: checked while on; a click on the checked one goes back to Normal
            Item(L("Gaming profile"), lambda i, it: self.profile("gaming"), checked=lambda it: self.profile_on() == "gaming"),
            Item(L("Quiet profile"), lambda i, it: self.profile("quiet"), checked=lambda it: self.profile_on() == "quiet"),
            Menu.SEPARATOR,
            Item(L("Recommended software"), go("tools")),
            Item(L("Optimize everything"), go("optimizer", "overview")),
            Item(L("Check for updates"), go("updater", "overview")),
            Item(L("Analyze the disk"), go("storage", "map")),
            Menu.SEPARATOR,
            # 3.4.0: while a shutdown or restart is scheduled or counting down, it can be cancelled from here too
            Item(L("Cancel the scheduled shutdown or restart"), lambda i, it: self.power_cancel(), visible=lambda it: self.power_pending()),
            Item(L("Turn on administrator mode"), lambda i, it: self.to_admin(), visible=lambda it: not a.info()["admin"]),
            Item(L("Settings"), lambda i, it: (a.show_main(), a._js("SH.go('settings')"))),
            Menu.SEPARATOR,
            # its own thread: quit() may ask "still running, quit anyway?" in a message box, and a box opened inside
            # the menu's handler on the tray thread took no clicks, and froze this menu until it was answered
            Item(L("Quit StellarHub"), lambda i, it: threading.Thread(target=a.quit, name="tray-quit").start()),
        )
        self.icon = _crisp_icon_class(pystray.Icon)("StellarHub", icon_image(), "", menu)  # (no tooltip: it covered the panel)
        self.icon._sh_hover, self.icon._sh_menu = a.tray_hover, a.panel_hide
        threading.Thread(target=self.icon.run, daemon=True, name="tray").start()
        return True

    @staticmethod
    def profile_on():
        try:
            from .engine import profiles
            return profiles.active()
        except Exception:
            return "normal"

    def profile(self, name):
        """The menu's "Gaming profile" / "Quiet profile": on, or back to Normal when it already is. Its own thread (closing
        apps takes a few seconds); when apps would close, the main window asks first (profiles.request)."""
        from .engine import profiles
        target = "normal" if profiles.active() == name else name
        threading.Thread(target=profiles.request, args=(target,), daemon=True, name="tray-profile").start()

    @staticmethod
    def power_pending():
        try:
            from .engine import powerctl
            return powerctl.pending()
        except Exception:
            return False

    def power_cancel(self):
        from .engine import powerctl
        from .i18n import tr
        powerctl.cancel("plan")
        powerctl.cancel("count")
        self.notify(tr("The scheduled shutdown or restart was cancelled."))

    def to_admin(self):
        """The menu's "Turn on administrator mode". While something the user started still runs here, nothing is asked
        (relaunch_admin answers "busy") and the menu said nothing at all: now a notification says why."""
        r = self.api.relaunch_admin()
        if r == "busy":
            from .i18n import tr
            self.notify(tr("Something you started is still running. Open as administrator when it finishes."))
        elif r == "isolated":
            from .i18n import tr
            self.notify(tr("A test copy of StellarHub doesn't open as administrator."))

    def notify(self, text, title="PC Glance", on_click=None):
        """on_click: what a click on this notification does (it replaces the previous one's; None: nothing)."""
        try:
            if self.icon is not None:
                self.icon._sh_click = on_click
                self.icon.notify(text, title)
        except Exception:
            pass

    def rebuild(self):
        """After a language change: the item texts are re-read when the menu is redrawn."""
        self.refresh()

    def refresh(self):
        try:
            self.icon and self.icon.update_menu()
        except Exception:
            pass

    def stop(self):
        try:
            self.icon and self.icon.stop()
        except Exception:
            pass
