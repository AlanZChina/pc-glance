"""The .dmg window (dmgbuild): the app on the left, Applications on the right, and the picture that says what to do.
    dmgbuild -s packaging/macos/dmg/settings.py -D app="…/PC Glance.app" "PC Glance" out.dmg"""
import os.path

HERE = defines["here"]  # noqa: F821  (dmgbuild gives it)
app = defines["app"]    # noqa: F821
files = [app]
symlinks = {"Applications": "/Applications"}
format = "UDZO"
background = os.path.join(HERE, "background.png")   # with background@2x.png beside it: sharp on Retina
window_rect = ((200, 160), (660, 508))              # 28 for the title bar
default_view = "icon-view"
show_status_bar = show_tab_view = show_toolbar = show_pathbar = show_sidebar = False
icon_size = 112
text_size = 14
icon_locations = {os.path.basename(app): (170, 208), "Applications": (490, 208)}
