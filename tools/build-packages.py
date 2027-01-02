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
    for p in tree(desk, exclude_suffixes=(".zip",)):
        entries.append((p.relative_to(ROOT/"os").as_posix(), p.read_bytes(), p.stat().st_mtime))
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


ONLINE = "https://samltf2026-svg.github.io/-zTECHNOLOGIES-/"
APP_PAGES = {
    "browser": ("Browser", "os/workspace/apps/browser.html", "os/workspace/apps/browser.js"),
    "gallery": ("Gallery", "os/workspace/apps/gallery.html", "os/workspace/apps/gallery.js"),
    "files": ("Files", "os/workspace/apps/files.html", "os/workspace/apps/files.js"),
    "planner": ("Planner", "os/workspace/apps/planner.html", "os/workspace/apps/planner.js"),
    "budget": ("Budget", "os/workspace/apps/budget.html", "os/workspace/apps/budget.js"),
    "media": ("Media", "os/workspace/apps/media.html", "os/workspace/apps/media.js"),
    "assistant": ("ⓩTECHNOLOGIES AI Assistant", "os/workspace/apps/assistant.html", "os/workspace/apps/assistant.js"),
    "settings": ("Settings", "os/workspace/apps/settings.html", "os/workspace/apps/settings.js"),
    "email": ("Email", "os/workspace/apps/email.html", None),
    "publish": ("Publish", "os/workspace/apps/publish.html", "os/workspace/apps/publish.js"),
    "builder": ("ⓩAI Builder", "os/workspace/apps/builder.html", "os/workspace/apps/builder.js"),
    "games": ("Games", "os/workspace/apps/games.html", "os/workspace/apps/games.js"),
    "code": ("ⓩcode Studio", "os/code/index.html", None),
    "creators": ("ⓩsoftware and ⓩOS Creator", "os/creators/index.html", None),
}

def _rewrite_app_links(html):
    import re
    html = html.replace('href="../ai/"', 'href="ai/index.html"')
    html = html.replace('href="../../code/"', f'href="{ONLINE}os/code/"')
    html = html.replace('href="../../../company/os/"', f'href="{ONLINE}company/os/"')
    html = html.replace('href="../"', f'href="{ONLINE}os/workspace/"')
    html = re.sub(r'href="(?!(?:https?:|#|icons/|tools\.css|ai\.css|studio\.css))([^"]+?\.html)([^"]*)"',
                  lambda m: f'href="{ONLINE}os/workspace/apps/{m.group(1)}{m.group(2)}"', html)
    return html

def _rewrite_ai_links(html):
    import re
    html = html.replace('../apps/icons/', '../icons/')
    html = html.replace('../apps/tools.css', '../tools.css')
    html = html.replace('../apps/common.js', '../common.js')
    html = html.replace('href="../../code/"', f'href="{ONLINE}os/code/"')
    html = html.replace('href="../"', f'href="{ONLINE}os/workspace/"')
    html = re.sub(r'href="(?!(?:https?:|#))../apps/([^"]+?\.html)([^"]*)"',
                  lambda m: f'href="{ONLINE}os/workspace/apps/{m.group(1)}{m.group(2)}"', html)
    return html

def build_app_zips():
    import re
    outdir = DL / "apps"
    outdir.mkdir(parents=True, exist_ok=True)
    apps_root = ROOT / "os/workspace/apps"
    for slug, (title, html_rel, js_rel) in APP_PAGES.items():
        html_path = ROOT / html_rel
        html = html_path.read_text()
        if slug == "code":
            html = html.replace('href="../../company/"', f'href="{ONLINE}company/"')
            html = html.replace('href="../desktop/desktop.html"', f'href="{ONLINE}os/desktop/desktop.html"')
        elif slug == "creators":
            pass
        else:
            html = _rewrite_app_links(html)
        entries = [("index.html", html.encode(), html_path.stat().st_mtime)]
        if js_rel:
            jp = ROOT / js_rel
            entries.append((jp.name, jp.read_bytes(), jp.stat().st_mtime))
        if slug == "code":
            for name in ("studio.css", "studio.js"):
                fp = ROOT / "os/code" / name
                entries.append((name, fp.read_bytes(), fp.stat().st_mtime))
        elif slug == "creators":
            fp = ROOT / "os/creators/logo.png"
            entries.append(("logo.png", fp.read_bytes(), fp.stat().st_mtime))
        else:
            for name in ("common.js", "tools.css"):
                fp = apps_root / name
                entries.append((name, fp.read_bytes(), fp.stat().st_mtime))
            for fp in sorted((apps_root / "icons").glob("*.svg")):
                entries.append((f"icons/{fp.name}", fp.read_bytes(), fp.stat().st_mtime))
            if slug == "assistant":
                ai_root = ROOT / "os/workspace/ai"
                for fp in sorted(ai_root.iterdir()):
                    if fp.name == "index.html":
                        entries.append(("ai/index.html", _rewrite_ai_links(fp.read_text()).encode(), fp.stat().st_mtime))
                    else:
                        entries.append((f"ai/{fp.name}", fp.read_bytes(), fp.stat().st_mtime))
        readme = (f"{title} — downloadable ⓩTECHNOLOGIES app (OS 0.8, built 2 January 2027).\n\n"
                  "Unzip this file on your device, then open index.html in a browser — that launches this app.\n"
                  "It runs in your browser on this device; nothing is uploaded. Links to other ⓩTECHNOLOGIES apps open the online OS, because those apps are in the full OS package, not in this single-app ZIP.\n"
                  "For every app together, install the whole ⓩTECHNOLOGIES OS instead: add the web workspace to your home screen (PWA), use the Android APK on Android, or download the Universal ZIP from the OS downloads page. Opening the installed app launches straight into the ⓩTECHNOLOGIES OS workspace.\n"
                  "This is a web app file, not a replacement for your device's operating system. Free — no account or payment needed.\n")
        entries.append(text_entry("README.txt", readme))
        write_zip(outdir / f"ztech-{slug}-app.zip", entries)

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
    put("android/ztechnologies-os-0.8-android.apk", REL08/"ztechnologies-os-0.8-android.apk")
    put("android/ztechnologies-os-0.8-android.aab", REL08/"ztechnologies-os-0.8-android.aab")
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
    build_app_zips()
    build_universal()
    build_source()
    build_collection()
    print("all packages rebuilt")
