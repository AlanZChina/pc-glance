# Building PC Glance

The download is made from the official StellarHub 4.3.0 Windows build: the Python modules PC Glance changed are compiled from this repository and put into it, together with the interface, the icon and the installer scripts. Everything else in the package is the original's, byte for byte.

You need:

- Windows, Python 3.13 (the version the original's build uses; 3.13.18 was used for 1.2.0).
- [StellarHub 4.3.0](https://github.com/estebanarosemena/StellarHub/releases/tag/v4.3.0) installed. Its folder has `StellarHub.exe`, `StellarHub.pkg`, `StellarHub.exe.config` and `_internal`.

```
py -3.13 packaging/pc-glance/build.py "%LOCALAPPDATA%\Programs\StellarHub" dist
```

The result is `dist/PC-Glance-<version>` and its zip. The MSI is made from its `app` folder with [WiX](https://wixtoolset.org/) 5:

```
wix build packaging/pc-glance/Setup.wxs -arch x64 -bindpath packaging/pc-glance -d Src=<full path of the app folder> -o PC-Glance.msi
```

To run it from source instead, without a build: `pip install -r requirements.txt`, then `python run.py`.
To make a full PyInstaller build, see the original's `packaging/build.ps1` and `packaging/StellarHub.spec`. They are unchanged and make a program named StellarHub.

The drawings and the pixel font are made by code: `tools/pc-glance/make_art.py` and `tools/pc-glance/make_pixel_font.py`.

The tests in `tests/` are StellarHub's own. They have not been adapted to PC Glance yet, so some of them expect the original's names and folders.
