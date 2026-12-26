"""With the main window minimized, an open widget must keep the graphics card's watts and temperature coming, also when
the list of values in Settings was never changed (so it is not in settings.json) or has no graphics value in it."""
import types
import unittest
from unittest import mock

from stellarhub.api import engine_api


def asked(visible, minimized, widget, panel, saved):
    got = {}
    me = types.SimpleNamespace(
        _visible=visible, _minimized=minimized, _window=None, _panel=None, _widget=widget, _panel_shown=panel,
        _told_shown=None, _js=lambda *_a: None, settings_get=lambda: saved,
        _sampler=types.SimpleNamespace(set_active=lambda active, gpu=True: got.update(active=bool(active), gpu=bool(gpu))))
    cls = next(c for c in vars(engine_api).values() if isinstance(c, type) and "_tele_refresh_now" in vars(c))
    with mock.patch.object(engine_api.winmgr, "wv_visible", lambda *_a, **_k: None):
        cls._tele_refresh_now(me)
    return got["active"], got["gpu"]


class WidgetGpu(unittest.TestCase):
    def test_minimized_with_the_widget_open(self):
        for saved in ({}, {"widgetStats": None}, {"widgetStats": ["cpu", "ram"]}, {"widgetStats": ["gpuPower"]}):
            self.assertEqual(asked(True, True, object(), False, saved), (True, True), saved)

    def test_nothing_on_screen(self):
        self.assertEqual(asked(True, True, None, False, {}), (False, False))
        self.assertEqual(asked(False, False, None, False, {}), (False, False))

    def test_window_or_panel(self):
        self.assertEqual(asked(True, False, None, False, {}), (True, True))
        self.assertEqual(asked(False, False, None, True, {}), (True, True))


if __name__ == "__main__":
    unittest.main()
