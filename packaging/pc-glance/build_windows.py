"""Builds PC Glance for Windows from this repository's source, and nothing else: PC-Glance.exe and PC-Glance.msi.

    python packaging/pc-glance/build_windows.py            (from anywhere; the results go to dist/windows)

.github/workflows/windows.yml runs it on GitHub's own Windows. By hand it needs Windows, Python 3.13, the packages in
requirements-windows.txt and WiX 5 (dotnet tool install --global wix --version 5.0.2).
The version comes from EDITION in stellarhub/__init__.py and goes into the exe, the MSI and the file names."""
import hashlib
import json
import os
import shutil
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
WORK = os.path.join(ROOT, "build", "pc-glance")
ASSETS = os.path.join(WORK, "assets")
OUT = os.path.join(ROOT, "dist", "windows")
sys.path[:0] = [ROOT, os.path.join(ROOT, "packaging")]

from stellarhub import EDITION, VERSION  # noqa: E402


def version_card():
    """Properties > Details of the exe. The original author's copyright stays on it."""
    v = tuple(([int(x) for x in EDITION.split(".")] + [0] * 4)[:4])
    card = {"CompanyName": "EZTECH", "FileDescription": "PC Glance", "FileVersion": EDITION, "InternalName": "PC-Glance",
            "LegalCopyright": f"Based on StellarHub {VERSION}, Copyright (C) Esteban Arosemena. Changes by EZTECH. "
                              "Licensed under the GNU GPL v3.",
            "OriginalFilename": "PC-Glance.exe", "ProductName": "PC Glance", "ProductVersion": EDITION}
    rows = ", ".join(f"StringStruct({k!r}, {x!r})" for k, x in card.items())
    return (f"VSVersionInfo(ffi=FixedFileInfo(filevers={v}, prodvers={v}, mask=0x3f, flags=0x0, OS=0x40004, fileType=0x1, "
            f"subtype=0x0, date=(0, 0)), kids=[StringFileInfo([StringTable('040904B0', [{rows}])]), "
            "VarFileInfo([VarStruct('Translation', [1033, 1200])])])\n")


def assets():
    import make_assets
    os.makedirs(ASSETS, exist_ok=True)
    make_assets.OUT = ASSETS
    make_assets.project_stats()
    with open(os.path.join(ASSETS, "version_info.txt"), "w", encoding="utf-8") as fh:
        fh.write(version_card())
    with open(os.path.join(ROOT, "packaging", "StellarHub.manifest"), encoding="utf-8") as fh:
        text = fh.read()
    text = text.replace('name="StellarHub.App"', 'name="PCGlance.App"').replace("<description>StellarHub<", "<description>PC Glance<")
    with open(os.path.join(ASSETS, "PC-Glance.manifest"), "w", encoding="utf-8") as fh:
        fh.write(text)


def run(*cmd):
    print(">", " ".join(cmd), flush=True)
    subprocess.run(cmd, check=True, cwd=ROOT)


def main():
    for d in (WORK, OUT):
        if os.path.exists(d):
            shutil.rmtree(d)
    assets()
    run(sys.executable, "-m", "PyInstaller", os.path.join(HERE, "PC-Glance.spec"), "--noconfirm", "--clean", "--log-level", "WARN",
        "--distpath", os.path.join(WORK, "dist"), "--workpath", os.path.join(WORK, "work"))
    app = os.path.join(WORK, "dist", "PC-Glance")
    # next to the exe: lets .NET load pythonnet from a copy extracted by Explorer (see the file)
    shutil.copyfile(os.path.join(ROOT, "packaging", "StellarHub.exe.config"), os.path.join(app, "PC-Glance.exe.config"))
    shutil.copyfile(os.path.join(ROOT, "LICENSE"), os.path.join(app, "LICENSE.txt"))
    os.makedirs(OUT)
    msi = os.path.join(OUT, "PC-Glance.msi")
    wix = shutil.which("wix") or os.path.expanduser(r"~\.dotnet\tools\wix.exe")
    run(wix, "build", os.path.join(HERE, "Setup.wxs"), "-arch", "x64", "-bindpath", HERE, "-d", f"Version={EDITION}",
        "-d", f"Src={app}", "-pdbtype", "none", "-o", msi)
    with open(msi, "rb") as fh:
        digest = hashlib.sha256(fh.read()).hexdigest()
    with open(msi + ".sha256", "w", encoding="ascii") as fh:
        fh.write(f"{digest}  PC-Glance.msi\n")
    with open(os.path.join(OUT, "build.json"), "w", encoding="utf-8") as fh:
        json.dump({"version": EDITION, "based_on": VERSION, "commit": os.environ.get("GITHUB_SHA"), "sha256": digest}, fh, indent=1)
    print("done:", msi, digest)


if __name__ == "__main__":
    main()
