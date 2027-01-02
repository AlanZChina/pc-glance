# Building PC Glance

Everything is built from this repository's source: the program with PyInstaller, then the MSI with [WiX](https://wixtoolset.org/) 5.

GitHub does it on its own Windows for every change to `main` and for every version tag: [the workflow](../../.github/workflows/windows.yml). It also installs the MSI, opens the program and uninstalls it. The MSI is in the *PC-Glance-windows* artifact of each run.

By hand, on Windows with Python 3.13 and the .NET SDK:

```
pip install -r packaging/pc-glance/requirements-windows.txt pyinstaller==6.22.3
dotnet tool install --global wix --version 5.0.2
python packaging/pc-glance/build_windows.py
```

The result is `dist/windows/PC-Glance.msi`. GitHub compiles PyInstaller's bootloader from source as well; by hand that needs Visual Studio's C++ tools and `PYINSTALLER_COMPILE_BOOTLOADER=1`.

To run it from source instead, without a build: `pip install -r requirements.txt`, then `python run.py`.
The original's own build, `packaging/build.ps1` and `packaging/StellarHub.spec`, is unchanged and makes a program named StellarHub.

The drawings and the pixel font are made by code: `tools/pc-glance/make_art.py` and `tools/pc-glance/make_pixel_font.py`.

The tests in `tests/` are StellarHub's own. They have not been adapted to PC Glance yet, so some of them expect the original's names and folders.

## How 1.3.0 and earlier were made

The download is made from the official StellarHub 4.3.0 Windows build: the Python modules PC Glance changed are compiled from this repository and put into it, together with the interface, the icon and the installer scripts. Everything else in the package is the original's, byte for byte.

You need:

- Windows, Python 3.13 (the version the original's build uses; 3.13.18 was used for 1.2.0).
- [StellarHub 4.3.0](https://github.com/estebanarosemena/StellarHub/releases/tag/v4.3.0) installed. Its folder has `StellarHub.exe`, `StellarHub.pkg`, `StellarHub.exe.config` and `_internal`.

```
py -3.13 packaging/pc-glance/build.py "%LOCALAPPDATA%\Programs\StellarHub" dist
```

The result is `dist/PC-Glance-<version>` and its zip. The MSI is made from its `app` folder with [WiX](https://wixtoolset.org/) 5:

```
wix build packaging/pc-glance/Setup.wxs -arch x64 -bindpath packaging/pc-glance -d Version=<version> -d Src=<full path of the app folder> -o PC-Glance.msi
```
