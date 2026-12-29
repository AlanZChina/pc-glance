"""The tray panel (comes up while the mouse rests on the tray icon; a click opens the main window)."""
import json
import threading
import time

from .. import config, startup, winmgr
from ..platform import caps


class TrayPanelApi:
    # ---------- tray panel (the mouse resting on the tray icon) ----------
    PANEL_W, PANEL_H = 344, 296  # CSS pixels
    _hover_last = 0.0     # the last mouse movement over the icon
    _hover_mute = 0.0     # no panel until then (a click just opened the window)
    _hover_on = False     # shown by the mouse: it goes when the mouse leaves
    _hover_at = None      # where the mouse was over the icon

    def tray_click(self):
        """A click on the icon: the main window, at once."""
        self._hover_mute = time.time() + 1.5
        self.panel_hide()
        return self.show_main()

    def tray_hover(self):
        """The mouse moves over the icon (called by the tray's own thread for every movement: it must stay light)."""
        now, before = time.time(), self._hover_last
        self._hover_last = now
        self._hover_at = winmgr.cursor_pos()
        if now - before < 0.5 or self._panel_shown or now < self._hover_mute or not caps.has("trayPanel"):
            return
        threading.Thread(target=self._hover_open, daemon=True, name="tray-hover").start()

    def _near_icon(self):
        at, (x, y) = self._hover_at, winmgr.cursor_pos()
        r = 30 * winmgr.sys_scale()
        return bool(at) and abs(x - at[0]) <= r and abs(y - at[1]) <= r

    def _hover_open(self):
        time.sleep(0.35)  # passing over it on the way to another icon opens nothing
        if not self._near_icon() or self._panel_shown or time.time() < self._hover_mute:
            return
        self._hover_on = True
        if self._panel is None:
            self._panel_create()
        elif self._panel_ready:
            self._panel_place_and_show()

    def _hover_watch(self, x, y, w, h):
        """Hides the panel once the mouse has been away from it and from the icon for a moment."""
        away, m = None, 14 * winmgr.sys_scale()
        while self._panel_shown and self._hover_on:
            cx, cy = winmgr.cursor_pos()
            if self._near_icon() or (x - m <= cx <= x + w + m and y - m <= cy <= y + h + m):
                away = None
            elif away is None:
                away = time.time()
            elif time.time() - away > 0.45:
                self.panel_hide()
                return
            time.sleep(0.1)

    def tray_panel_toggle(self):
        """Shows the panel above the tray icon, or hides it if it is showing. (Nothing where the icon has no panel:
        caps trayPanel, macOS and Linux in phase 1.)"""
        if not caps.has("trayPanel"):
            return False
        if self._panel_shown:
            return self.panel_hide()
        if time.time() - self._panel_hidden_at < 0.35:
            return False  # the click that just took the focus away from it: leave it closed
        if self._panel is None:
            self._panel_create()
            return True
        if self._panel_ready:
            self._panel_place_and_show()
        return True

    def _panel_create(self):
        import webview
        self._panel = webview.create_window(
            "StellarHub", url=startup.window_url("tray.html"), js_api=self, width=self.PANEL_W, height=self.PANEL_H,
            frameless=True, easy_drag=False, on_top=True, resizable=False, hidden=True, focus=True,
            background_color=config.bg(winmgr.is_light(), winmgr.theme()))
        pw = self._panel

        def loaded():
            if self._panel_ready:
                return
            self._panel_ready = True
            self._panel_setup(pw)
            self._panel_place_and_show()
        pw.events.loaded += loaded
        pw.events.closed += lambda: (setattr(self, "_panel", None), setattr(self, "_panel_ready", False), self._sender_drop(pw))

    def _panel_setup(self, pw):
        """Tool window (no taskbar button, no Alt+Tab), rounded corners, and hide as soon as it loses focus."""
        try:
            from System import Action, EventHandler
            form = pw.native
            winmgr.tool_window_style(form.Handle.ToInt32())
            winmgr.round_corners(pw)

            def on_deactivate(sender, args):
                if self._panel_shown:
                    self._panel_shown = False
                    self._panel_hidden_at = time.time()
                    form.Hide()
                    # off the window thread: it reads the settings and stops the GPU session, none of which it may wait for
                    threading.Thread(target=self._tele_refresh, daemon=True, name="tele-refresh").start()
            form.BeginInvoke(Action(lambda: form.add_Deactivate(EventHandler(on_deactivate))))
        except Exception as e:
            print("tray panel setup:", e)

    def _panel_place_and_show(self):
        """Above the tray (or next to it when the taskbar is on a side), inside the work area of the monitor
        under the cursor, in device pixels at the process (system) scaling."""
        pw = self._panel
        if pw is None:
            return
        try:
            from System import Action
            hover = self._hover_on
            if hover and (not self._near_icon() or time.time() < self._hover_mute):  # it took a moment to load: too late now
                self._hover_on = False
                return
            x, y, w, h = winmgr.cursor_monitor_geometry(self.PANEL_W, self.PANEL_H)
            if hover:
                y = winmgr.above_icon_window(x, y, h)
            form = pw.native
            tray_hwnd = getattr(getattr(self._tray, "icon", None), "_hwnd", None)

            def show():
                if hover:
                    winmgr.show_quietly(form, x, y, w, h)
                else:
                    winmgr.show_topmost(form, x, y, w, h, tray_hwnd)
            self._panel_shown = True
            form.BeginInvoke(Action(show))
            if hover:
                threading.Thread(target=self._hover_watch, args=(x, y, w, h), daemon=True, name="tray-hover-watch").start()
            self._tele_refresh()
            self._js("window.SH && SH.panelShown && SH.panelShown()", pw)
        except Exception as e:
            print("tray panel:", e)

    def panel_hide(self):
        pw = self._panel
        if pw is None or not self._panel_shown:
            return False
        self._panel_shown = self._hover_on = False
        self._panel_hidden_at = time.time()
        self._tele_refresh()
        try:
            from System import Action
            form = pw.native
            form.BeginInvoke(Action(form.Hide))
        except Exception:
            pass
        return True

    def panel_go(self, mod=None, tab=None):
        """From the panel: open the main window (on a module, a tab or the settings)."""
        self.panel_hide()
        self.show_main()
        if mod == "settings":
            self._js("SH.go('settings')")
        elif mod:
            t = f", {{tab: {json.dumps(tab)}}}" if tab else ""
            self._js(f"SH.go({json.dumps(mod)}{t})")
        return True

