#!/usr/bin/env python3
"""Rebuild the 0.8 download packages from the current repo files.

Run from the repo root:  python3 tools/build-packages.py

Rebuilds, from the working tree (Android APK/AAB come from
tools/build-android.sh, already copied into os/releases/0.8/):
  os/releases/0.8/downloads/ztechnologies-os-0.8-web-app.zip   workspace/PWA at root
  os/releases/0.8/downloads/ztechnologies-os-0.8-desktop.zip   desktop package
  os/releases/0.8/downloads/ztechnologies-os-0.8-source.zip    source tree
  os/releases/0.8/downloads/ztechnologies-os-0.8-single-file.html
  os/releases/0.8/TECHNOLOGIES-OS-0.8.zip (Universal; refreshes entries, keeps earlier-editions/)
  os/ztechnologies-os-desktop-edition.zip (legacy desktop-edition download)
  os/collection/<name>.zip (refreshes its desktop entries)
"""
from pathlib import Path
import zipfile, io

ROOT = Path(__file__).resolve().parents[1]
REL08 = ROOT / "os/releases/0.8"
DL = REL08 / "downloads"
UNI_NAME = "ⓩTECHNOLOGIES-OS-0.8.zip"
APK_NAME = "ⓩTECHNOLOGIES-OS-0.8-android.apk"
AAB_NAME = "ⓩTECHNOLOGIES-OS-0.8-android.aab"

def tree(base, exclude_suffixes=()):
    """Sorted repo-relative file paths under base (Path), as (arc_from_root, full)."""
    out = []
    for p in sorted(base.rglob("*")):
        if p.is_file() and "__pycache__" not in p.parts and not p.name.endswith(exclude_suffixes):
            out.append(p)
    return out

def zipinfo(name, mtime):
    import time
    ti = time.localtime(mtime)[:6]
    zi = zipfile.ZipInfo(name, date_time=ti)
    zi.compress_type = zipfile.ZIP_DEFLATED
    zi.external_attr = 0o644 << 16
    return zi

def write_zip(path, entries):
    """entries: list of (arcname, bytes, mtime)"""
    path.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(path, "w", compression=zipfile.ZIP_DEFLATED) as z:
        for arc, data, mtime in entries:
            z.writestr(zipinfo(arc, mtime), data)
    print("wrote", path.relative_to(ROOT), f"({path.stat().st_size} bytes)")

def file_entries(paths, arc_fn):
    return [(arc_fn(p), p.read_bytes(), p.stat().st_mtime) for p in paths]

def text_entry(arc, text):
    return (arc, text.encode(), 1767225600)  # 2026-01-01-ish fixed stamp for generated texts

DESKTOP_README = """<name>TECHNOLOGIES OS Desktop edition package (0.8) - built 2 January 2027.

Unzip this package, then open desktop/desktop.html in a browser. Serving the
unzipped folder over HTTPS or localhost gives full in-browser storage behaviour;
opening the file directly also works (notes, pins and theme are kept per browser).

Inside: the PC-style desktop edition with its real Store (real logos, real
screenshots and View listing details, PC Store, free alternatives, OS downloads
with working download buttons, and your published apps), the workspace OS
(apps, Store, separate <name>TECHNOLOGIES AI page), <name>code Studio and the
creators - so every in-OS page and Store picture opens from this folder.

The big release files (Universal ZIP, Android APK/AAB) are not inside this
desktop package: when opened from the unzipped folder, the desktop's download
buttons open the downloads on the <name>TECHNOLOGIES website instead. Pick the
Universal ZIP there for everything in one download.

This is a browser desktop preview, not a replacement operating system, and
pinning apps does not install software on your device. Free to use - no account
or payment needed. Real <name>TECHNOLOGIES email and online sign-in are not
included yet; the email page is a preview with sample mail.
""".replace("<name>", "ⓩ")

LEGACY_DESKTOP_README = """<name>TECHNOLOGIES OS - Desktop Edition (browser preview, 0.8 package)

Extract this ZIP into one folder, then open desktop/desktop.html in a modern
browser. For GitHub Pages, put the desktop folder, workspace folder, code
folder and creators folder together under os/ and open /os/desktop/desktop.html.

Start opens the launcher, and the taskbar switches between Desktop, Web and
Store. The Store shows real listings with real logos and screenshots - tap
View listing for what each app or game is about, its features and its pictures.
The OS downloads listing has the real Universal ZIP / APK / AAB buttons.
Notes, checklist, pins and theme use local storage in the current browser;
there is no account, tracking, sync or native app marketplace, and this does
not replace your operating system.

The included ztechnologies-os-0.5-web-app.zip is the older 0.5 installable
web app package (a separate edition; its own README covers installation and
HTTPS deployment). A desktop release does not modify that separately built
installable web app.
""".replace("<name>", "ⓩ")

README_PWA = """<name>TECHNOLOGIES OS Workspace 0.8 - web-app (PWA) package, built 2 January 2027.
The current web workspace: HTML, CSS, JavaScript, manifest.webmanifest, service worker and icons.
Serve this folder over HTTPS or localhost to get full offline and browser install behaviour: open the served page, then use your browser's Install app / Add to Home Screen option when offered.
iPhone: Safari Share > Add to Home Screen (enable Open as Web App if shown); there is no native iPhone installer.
Just opening index.html from the folder also works for trying it, but install/offline features need HTTPS or localhost.
This is a web workspace, not a replacement operating system.
""".replace("<name>", "ⓩ")

def desktop_package_entries():
    entries = []
    desk = ROOT / "os/desktop"
    entries.append(("desktop/desktop.html", (desk/"desktop.html").read_bytes(), (desk/"desktop.html").stat().st_mtime))
    for p in sorted((desk/"store-media").glob("*.jpg")):
        entries.append((f"desktop/store-media/{p.name}", p.read_bytes(), p.stat().st_mtime))
    for base in ["os/workspace", "os/code", "os/creators"]:
        for p in tree(ROOT/base):
            entries.append((p.relative_to(ROOT/"os").as_posix(), p.read_bytes(), p.stat().st_mtime))
    return entries

def build_webapp():
    entries = [text_entry("README-PWA.txt", README_PWA)]
    for p in tree(ROOT/"os/workspace"):
        entries.append((p.relative_to(ROOT/"os/workspace").as_posix(), p.read_bytes(), p.stat().st_mtime))
    write_zip(DL/"ztechnologies-os-0.8-web-app.zip", entries)

def build_desktop_zip():
    entries = [text_entry("README.txt", DESKTOP_README)] + desktop_package_entries()
    write_zip(DL/"ztechnologies-os-0.8-desktop.zip", entries)

def build_legacy_desktop():
    entries = [text_entry("README.txt", LEGACY_DESKTOP_README)] + desktop_package_entries()
    old_pkg = ROOT/"os/desktop/ztechnologies-os-0.5-web-app.zip"
    entries.append(("ztechnologies-os-0.5-web-app.zip", old_pkg.read_bytes(), old_pkg.stat().st_mtime))
    write_zip(ROOT/"os/ztechnologies-os-desktop-edition.zip", entries)

def build_single_file():
    ws = ROOT/"os/workspace"
    html = (ws/"index.html").read_text()
    css = (ws/"style.css").read_text()
    js = (ws/"app.js").read_text()
    assert '<link rel="stylesheet" href="style.css">' in html
    assert '<script src="app.js" defer></script>' in html
    html = html.replace('<link rel="stylesheet" href="style.css">', "<style>"+css+"</style>")
    html = html.replace('<script src="app.js" defer></script>', "<script>"+js+"</script>")
    html = html.replace('<link rel="manifest" href="manifest.webmanifest">', '<!-- single-file edition: manifest/service worker are in the web ZIP -->')
    header = "<!-- <name>TECHNOLOGIES OS Workspace 0.8 single-file start page, built 2 January 2027. This one file is the workspace start page with CSS and JavaScript inlined. The app pages (Gallery, Files, Store, <name>code, separate <name>TECHNOLOGIES AI page) are in the Universal ZIP / web-app ZIP - open web/index.html from the unzipped folder for the full workspace. -->\n".replace("<name>", "ⓩ")
    out = DL/"ztechnologies-os-0.8-single-file.html"
    out.write_text(header+html)
    print("wrote", out.relative_to(ROOT), f"({out.stat().st_size} bytes)")

def build_universal():
    uni_path = REL08/UNI_NAME
    existing = {}
    order = []
    if uni_path.exists():
        with zipfile.ZipFile(uni_path) as z:
            for info in z.infolist():
                existing[info.filename] = (z.read(info.filename), info.date_time)
                order.append(info.filename)
    refreshed_prefixes = ("web/", "code/", "install/", "android/", "desktop/", "workspace/", "creators/")
    entries = {}
    for name in order:
        if name in ("README.txt", "INSTALL-GUIDE.txt") or name.startswith(refreshed_prefixes):
            continue
        entries[name] = existing[name]
    def put(arc, path):
        entries[arc] = (path.read_bytes(), None, path.stat().st_mtime)
    put("README.txt", REL08/"README.txt")
    put("INSTALL-GUIDE.txt", REL08/"INSTALL-GUIDE.txt")
    for p in tree(ROOT/"os/workspace"):
        put("web/"+p.relative_to(ROOT/"os/workspace").as_posix(), p)
        put("workspace/"+p.relative_to(ROOT/"os/workspace").as_posix(), p)
    for p in tree(ROOT/"os/code"):
        put("code/"+p.relative_to(ROOT/"os/code").as_posix(), p)
    for p in tree(ROOT/"os/creators"):
        put("creators/"+p.relative_to(ROOT/"os/creators").as_posix(), p)
    for p in tree(ROOT/"os/install", exclude_suffixes=(".apk",)):
        put("install/"+p.relative_to(ROOT/"os/install").as_posix(), p)
    put("desktop/desktop.html", ROOT/"os/desktop/desktop.html")
    for p in sorted((ROOT/"os/desktop/store-media").glob("*.jpg")):
        put(f"desktop/store-media/{p.name}", p)
    put(f"android/{APK_NAME}", REL08/APK_NAME)
    put(f"android/{AAB_NAME}", REL08/AAB_NAME)
    # write: kept entries first (original order), then refreshed/new
    out_entries = []
    for name in order:
        if name in entries and len(entries[name]) == 2:
            data, dt = entries[name]
            zi = zipfile.ZipInfo(name, date_time=dt); zi.compress_type = zipfile.ZIP_DEFLATED; zi.external_attr = 0o644 << 16
            out_entries.append((name, data, zi))
    for name in sorted(entries):
        if len(entries[name]) == 3:
            data, _, mtime = entries[name]
            out_entries.append((name, data, zipinfo(name, mtime)))
    tmp = uni_path.with_suffix(".zip.tmp")
    with zipfile.ZipFile(tmp, "w", compression=zipfile.ZIP_DEFLATED) as z:
        for name, data, zi in out_entries:
            z.writestr(zi, data)
    tmp.replace(uni_path)
    print("wrote", uni_path.relative_to(ROOT), f"({uni_path.stat().st_size} bytes, {len(out_entries)} entries)")

def build_source():
    entries = []
    def add(path, arc):
        entries.append((arc, path.read_bytes(), path.stat().st_mtime))
    add(REL08/"README.txt", "os/releases/0.8/README.txt")
    add(REL08/"INSTALL-GUIDE.txt", "INSTALL-GUIDE.txt")
    for p in tree(ROOT/"os/workspace"):
        add(p, p.relative_to(ROOT).as_posix())
    for base in ["os/code", "os/creators"]:
        for p in tree(ROOT/base):
            add(p, p.relative_to(ROOT).as_posix())
    add(ROOT/"os/desktop/desktop.html", "os/desktop/desktop.html")
    add(ROOT/"os/desktop/ztechnologies-os-0.5-web-app.zip", "os/desktop/ztechnologies-os-0.5-web-app.zip")
    for p in sorted((ROOT/"os/desktop/store-media").glob("*.jpg")):
        add(p, f"os/desktop/store-media/{p.name}")
    for p in tree(ROOT/"os/install", exclude_suffixes=(".apk",)):
        add(p, p.relative_to(ROOT).as_posix())
    for rel in ["company/email/index.html", "company/index.html", "company/os/index.html"]:
        add(ROOT/rel, rel)
    for p in tree(ROOT/"tools"):
        if p.suffix in (".py", ".sh") or "os06-android" in p.as_posix():
            add(p, p.relative_to(ROOT).as_posix())
    write_zip(DL/"ztechnologies-os-0.8-source.zip", entries)

def build_collection():
    coll = ROOT/"os/collection/ⓩTECHNOLOGIES.zip"
    entries = {}
    order = []
    with zipfile.ZipFile(coll) as z:
        for info in z.infolist():
            entries[info.filename] = (z.read(info.filename), info.date_time)
            order.append(info.filename)
    desk_html = (ROOT/"os/desktop/desktop.html").read_text()
    import re
    css = "\n".join(re.findall(r"<style>(.*?)</style>", desk_html, re.S))
    entries["source/desktop.html"] = (desk_html.encode(), None)
    entries["source/desktop-inline.css"] = (css.encode(), None)
    entries["ztechnologies-os-desktop-edition.zip"] = ((ROOT/"os/ztechnologies-os-desktop-edition.zip").read_bytes(), None)
    tmp = coll.with_suffix(".zip.tmp")
    with zipfile.ZipFile(tmp, "w", compression=zipfile.ZIP_DEFLATED) as z:
        for name in order:
            data, dt = entries[name]
            if dt is None:
                dt = (2027, 1, 2, 0, 0, 0)
            zi = zipfile.ZipInfo(name, date_time=dt); zi.compress_type = zipfile.ZIP_DEFLATED; zi.external_attr = 0o644 << 16
            z.writestr(zi, data)
    tmp.replace(coll)
    print("wrote", coll.relative_to(ROOT), f"({coll.stat().st_size} bytes)")

if __name__ == "__main__":
    assert (REL08/APK_NAME).exists() and (REL08/AAB_NAME).exists(), "Run tools/build-android.sh first and copy APK/AAB into os/releases/0.8/"
    build_webapp()
    build_desktop_zip()
    build_legacy_desktop()
    build_single_file()
    build_universal()
    build_source()
    build_collection()
    print("all packages rebuilt")
