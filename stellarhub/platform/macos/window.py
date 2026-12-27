"""macOS: how pywebview is driven (base.window): Cocoa with WKWebView. Phase 1 keeps the system's own title bar (the
traffic lights): no custom frame, no off-screen placement for a start screen (there is none). window.native is the
NSWindow. Owner: WP-A."""
GUI = "cocoa"

# what the Windows window gets and this system does not: StellarHub's own frame, its drag code, the start screen's
# off-screen placement
_DROP = ("easy_drag", "shadow")


def create_kwargs(base):
    kw = {k: v for k, v in dict(base).items() if k not in _DROP}
    kw["frameless"] = False
    for k in ("x", "y"):
        if kw.get(k) is not None and kw[k] <= -10000:
            kw[k] = None
    if not kw.get("hidden"):
        kw.setdefault("maximized", True)   # as on Windows, where the main window opens maximized
    return kw


def _no_name_lookup():
    """Python's web server asks the network for this Mac's full name when it starts (HTTPServer.server_bind ->
    socket.getfqdn). macOS then asks to allow "devices on local networks", twice, and the window waits about 40 s for the
    answer. The interface's server is on 127.0.0.1 only: its name is known."""
    import socket
    real = socket.getfqdn
    if not getattr(real, "_pcg", False):
        def getfqdn(name=""):
            return "localhost" if str(name) in ("", "127.0.0.1", "localhost", "::1") else real(name)
        getfqdn._pcg = True
        socket.getfqdn = getfqdn


_API = []        # the running app's api, once its window is there
_HOVERED = set()  # window numbers of the widget while the pointer is on it


def _quit(force=False):
    """The app's own quit; should its windows not close in time, the process ends anyway: Quit always quits."""
    import time
    if not _API[0].quit(force):
        return            # work is running and the person chose to stay
    time.sleep(3 if force else 6)
    from ...app import _leave
    _leave()


def _app_events():
    """Quit from the Dock, the menu bar or Cmd+Q asks the app delegate. pywebview asks each window whether it may close,
    and ours answers "hide to the menu bar instead": Quit then did nothing. It runs the app's own quit now. A click on the
    Dock icon brings a closed window back."""
    import threading
    import objc
    from webview.platforms.cocoa import BrowserView

    def applicationShouldTerminate_(self, app):
        if not _API:
            return 1
        force = False
        try:   # logging out, restarting or shutting down says why; then nothing is asked and the system waits for us
            from AppKit import NSAppleEventManager
            ev = NSAppleEventManager.sharedAppleEventManager().currentAppleEvent()
            force = ev is not None and ev.attributeDescriptorForKeyword_(0x7768793F) is not None   # 'why?'
        except Exception:  # noqa: BLE001
            pass
        threading.Thread(target=_quit, args=(force,), daemon=True, name="quit").start()
        return 2 if force else 0

    def applicationShouldHandleReopen_hasVisibleWindows_(self, app, visible):
        if _API:
            threading.Thread(target=_API[0].show_main, daemon=True, name="reopen").start()
        return True

    def isKeyWindow(self):
        return self.windowNumber() in _HOVERED or objc.super(BrowserView.WindowHost, self).isKeyWindow()

    def acceptsFirstMouse_(self, event):
        return True

    def add(cls, fn, name, *signatures):   # each on its own; PyObjC takes only the signature the system declares
        err = None
        for sig in signatures:
            try:
                objc.classAddMethods(cls, [objc.selector(fn, selector=name, signature=sig)])
                return
            except Exception as e:  # noqa: BLE001
                err = e
        print("app events:", name, err, flush=True)
    add(BrowserView.AppDelegate, applicationShouldTerminate_, b"applicationShouldTerminate:", b"Q@:@", b"I@:@")
    add(BrowserView.AppDelegate, applicationShouldHandleReopen_hasVisibleWindows_, b"applicationShouldHandleReopen:hasVisibleWindows:", b"Z@:@Z", b"B@:@B", b"c@:@c")
    add(BrowserView.WindowHost, isKeyWindow, b"isKeyWindow", b"Z@:", b"B@:", b"c@:")
    add(BrowserView.WebKitHost, acceptsFirstMouse_, b"acceptsFirstMouse:", b"Z@:@", b"B@:@", b"c@:@")


def _hover_class():
    import objc
    from Foundation import NSObject
    try:
        return objc.lookUpClass("PCGlanceHover")
    except objc.nosuchclass_error:
        pass

    class PCGlanceHover(NSObject):
        def mouseEntered_(self, event):
            self.on(True, event)

        def mouseMoved_(self, event):
            self.view.mouseMoved_(event)

        def mouseExited_(self, event):
            self.view.mouseExited_(event)
            self.on(False, event)

        @objc.python_method
        def on(self, over, event):
            from AppKit import NSNotificationCenter
            win = self.view.window()
            if win is None:
                return
            (_HOVERED.add if over else _HOVERED.discard)(win.windowNumber())
            NSNotificationCenter.defaultCenter().postNotificationName_object_("NSWindowDidBecomeKeyNotification" if over else "NSWindowDidResignKeyNotification", win)
            if over:
                self.view.mouseMoved_(event)
    return PCGlanceHover


def widget_hover(window):
    """The widget never takes the keyboard, and WebKit only tells the page about the pointer in the window that has it:
    nothing on the widget answered to the mouse. While the pointer is on it, the page is told it is the active one."""
    from PyObjCTools import AppHelper

    def add():
        try:
            from AppKit import NSTrackingArea
            from webview.platforms.cocoa import BrowserView
            view = BrowserView.instances[window.uid].webview
            owner = _hover_class().alloc().init()
            owner.view = view
            # entered and left, moved, whatever window is active, the whole visible part
            area = NSTrackingArea.alloc().initWithRect_options_owner_userInfo_(view.bounds(), 0x01 | 0x02 | 0x80 | 0x200, owner, None)
            view.addTrackingArea_(area)
            window._pcg_hover = (owner, area)
        except Exception as e:  # noqa: BLE001
            print("widget hover:", e, flush=True)
    AppHelper.callAfter(add)


def start_kwargs():
    from ... import config
    _no_name_lookup()
    try:
        _app_events()
    except Exception as e:  # noqa: BLE001
        print("app events:", e, flush=True)
    return {"gui": GUI, "private_mode": False, "storage_path": config.WEB_DIR}


def after_shown(window, api):
    _API[:] = [api]
    return None


def zoom(window, factor):
    return False   # the interface zooms with CSS itself


def is_minimized(window):
    try:
        return bool(window.native.isMiniaturized())
    except Exception:  # noqa: BLE001  (no NSWindow yet)
        return None


def keep_on_top(window, on):
    """pywebview's own on_top (the NSWindow's floating level, set on the main thread)."""
    try:
        window.on_top = bool(on)
        return True
    except Exception:  # noqa: BLE001
        return False
