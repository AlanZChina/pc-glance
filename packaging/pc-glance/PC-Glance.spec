# PyInstaller recipe for PC-Glance.exe. Run it through build_windows.py, which prepares the assets first.
#
# It follows packaging/StellarHub.spec (the original's recipe, where every choice is explained). What differs: the
# name, the icon, the version card (build_windows.py writes it) and the paths, one folder deeper.
import os
import sys

from PyInstaller.utils.hooks import collect_submodules

ROOT = os.path.dirname(os.path.dirname(SPECPATH))  # noqa: F821  (SPECPATH is provided by PyInstaller)
ASSETS = os.path.join(ROOT, "build", "pc-glance", "assets")

# the page reads each language in one request: make the merged dictionaries before the UI folder is collected
sys.path.insert(0, ROOT)
from stellarhub import i18n as _i18n  # noqa: E402
_i18n.build_bundles(os.path.join(ROOT, "stellarhub", "ui", "i18n"))
# only the bundles ship (_ships below): a language without one would open in English, so the build stops instead
_missing = [f"{c}{x}" for c in _i18n.CODES[1:] for x in (".json", ".py.json")
            if not os.path.isfile(os.path.join(ROOT, "stellarhub", "ui", "i18n", "_bundle", c + x))]
if _missing:
    raise SystemExit("translation bundles missing (stellarhub/i18n.py build_bundles): " + ", ".join(_missing))

a = Analysis(  # noqa: F821
    [os.path.join(ROOT, "run.py")],
    pathex=[ROOT],
    datas=[
        (os.path.join(ROOT, "stellarhub", "ui"), os.path.join("stellarhub", "ui")),
        (os.path.join(ASSETS, "project_stats.json"), "stellarhub"),
        # LibreHardwareMonitorLib 0.9.6 (MPL-2.0) and the four .NET Framework helpers it needs (MIT), loaded only when
        # PawnIO is installed and StellarHub runs as administrator (engine/lhm.py); their licenses and NOTICE.txt with
        # them. 1.5 MB. Data files, not binaries: nothing of Python's links to them, .NET loads them from this folder.
        (os.path.join(ROOT, "stellarhub", "vendor", "lhm"), os.path.join("stellarhub", "vendor", "lhm")),
    ],
    # engine modules are loaded by name when the UI first asks for them, and so are the platform interfaces (4.0.0:
    # stellarhub.platform.get("paths") imports stellarhub.platform.windows.paths)
    hiddenimports=collect_submodules("stellarhub.engine") + collect_submodules("stellarhub.platform.windows")
    + ["pystray._win32"],
    excludes=["tkinter", "_tkinter", "test", "idlelib", "lib2to3", "pydoc_data", "ensurepip", "venv",
              "turtledemo", "PIL.ImageTk", "PIL.ImageQt", "webview.platforms.qt", "webview.platforms.gtk",
              "webview.platforms.cocoa", "webview.platforms.android", "webview.platforms.cef",
              # nothing at runtime imports these (setuptools/distutils only get in through cffi's build helpers);
              # less to ship, less for Defender to scan on the first run
              "setuptools", "pkg_resources", "pydoc", "doctest", "unittest",
              "xmlrpc", "ftplib", "curses", "_pyrepl", "asyncio", "pdb",
              # Pillow's AVIF codec (7.9 MB): the app icons come as PNG/ICO/WebP, never AVIF (WebP is kept)
              "PIL._avif", "PIL.AvifImagePlugin",
              # bz2 / lzma: shutil (imported at every start) loaded both .pyd before main; no file StellarHub opens
              # is compressed that way (its zips are deflate)
              "bz2", "_bz2", "lzma", "_lzma"],
    noarchive=False,
)


def _ships(dest):
    """False for what the frozen app never opens: the UCRT forwarders a CI Python brings along (Windows 10 and 11 use
    the system's Universal CRT even when a copy sits next to the program; 43 files), and the translations area by
    area (the page and the engine read ui/i18n/_bundle/<lang>.json, one file per language; i18n.set_language)."""
    d = dest.replace("\\", "/").lower()
    name = d.rsplit("/", 1)[-1]
    if "/" not in d and (name.startswith("api-ms-win-") or name == "ucrtbase.dll"):
        return False
    if d.startswith("stellarhub/ui/i18n/") and not d.startswith("stellarhub/ui/i18n/_bundle/"):
        return False
    return True


a.binaries = [e for e in a.binaries if _ships(e[0])]
a.datas = [e for e in a.datas if _ships(e[0])]
pyz = PYZ(a.pure)  # noqa: F821

exe = EXE(  # noqa: F821
    pyz,
    a.scripts,
    [],
    exclude_binaries=True,
    name="PC-Glance",
    icon=os.path.join(SPECPATH, "PC-Glance.ico"),
    version=os.path.join(ASSETS, "version_info.txt"),  # CompanyName, FileDescription, ProductName...
    manifest=os.path.join(ASSETS, "PC-Glance.manifest"),  # packaging/StellarHub.manifest with this name
    console=False,
    disable_windowed_traceback=True,  # a failing worker process must not pop up a raw Python error dialog
    upx=False,
    uac_admin=False,  # starts as a normal user; administrator mode is the user's choice inside the app
    append_pkg=False,  # the code in PC-Glance.pkg beside the exe: see the notes at the top
)
coll = COLLECT(  # noqa: F821
    exe,
    a.binaries,
    a.datas,
    upx=False,
    name="PC-Glance",
)
