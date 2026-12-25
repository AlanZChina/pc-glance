"""Builds the PC Glance download.

    py -3.13 build.py <folder of an installed StellarHub 4.3.0> <output folder>

PC Glance is StellarHub 4.3.0 with some Python modules and the interface changed, so the build starts from the original's
own Windows build and puts the changed modules (compiled here, from ../../stellarhub) and the interface into it. Every
module whose code differs from the original's is replaced; the rest stay byte for byte. The original's full build
(PyInstaller, packaging/StellarHub.spec and build.ps1) is in this repository too, unchanged."""
import marshal
import os
import shutil
import subprocess
import sys
import zlib

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(os.path.dirname(HERE))
sys.path[:0] = [HERE, SRC]
from pkgtool import load, pyz, pyz_add, pyz_replace, save  # noqa: E402

NEW = ("stellarhub.engine.glance",)      # modules the original does not have
base, out = map(os.path.abspath, sys.argv[1:3])
ver = next(x.split('"')[1] for x in open(os.path.join(SRC, "stellarhub", "__init__.py"), encoding="utf-8") if x.startswith("EDITION"))
name = f"PC-Glance-{ver}"
top = os.path.join(out, name)
app = os.path.join(top, "app")
if os.path.exists(top):
    shutil.rmtree(top)
shutil.copytree(os.path.join(base, "_internal"), os.path.join(app, "_internal"), ignore=lambda d, f: ["ui"] if os.path.basename(d) == "stellarhub" else [])
shutil.copyfile(os.path.join(base, "StellarHub.exe.config"), os.path.join(app, "PC-Glance.exe.config"))
shutil.copyfile(os.path.join(SRC, "LICENSE"), os.path.join(app, "LICENSE.txt"))
shutil.copyfile(os.path.join(SRC, "LICENSE"), os.path.join(top, "LICENSE.txt"))
subprocess.run([sys.executable, os.path.join(HERE, "set_icon.py"), os.path.join(base, "StellarHub.exe"),
                os.path.join(app, "PC-Glance.exe"), os.path.join(HERE, "PC-Glance.ico")], check=True)


def source(mod):
    p = os.path.join(SRC, *mod.split("."))
    return next((f for f in (p + ".py", os.path.join(p, "__init__.py")) if os.path.isfile(f)), None)


pkg = load(os.path.join(base, "StellarHub.pkg"))
entry = next(x for x in pkg["es"] if x[2] == b"z")
z = entry[4]
changed = []
for mod, (typ, pos, ln) in dict(pyz(z)[1]).items():
    f = source(mod) if mod.split(".")[0] == "stellarhub" and ln else None
    if not f:
        continue
    old = marshal.loads(zlib.decompress(entry[4][pos:pos + ln]))
    code = compile(open(f, encoding="utf-8").read(), old.co_filename, "exec", dont_inherit=True)
    if code != old:
        z = pyz_replace(z, mod, code)
        changed.append(mod)
for mod in NEW:
    z = pyz_add(z, mod, compile(open(source(mod), encoding="utf-8").read(), mod.replace(".", "\\") + ".py", "exec", dont_inherit=True))
entry[4], entry[3] = z, len(z)
save(pkg, os.path.join(app, "PC-Glance.pkg"))
print(len(changed), "modules changed:", " ".join(changed))
print(len(NEW), "added:", " ".join(NEW))

ui = os.path.join(app, "_internal", "stellarhub", "ui")
shutil.copytree(os.path.join(SRC, "stellarhub", "ui"), ui, ignore=shutil.ignore_patterns("_bundle"))
from stellarhub.i18n import build_bundles  # noqa: E402
print("translations:", build_bundles(os.path.join(ui, "i18n")))
for f in ("Install.cmd", "install.ps1", "uninstall.ps1", "README.txt"):
    shutil.copyfile(os.path.join(HERE, f), os.path.join(top, f))
shutil.make_archive(os.path.join(out, name + "-windows-x64"), "zip", out, name)
print("done:", top)
