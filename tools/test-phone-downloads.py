#!/usr/bin/env python3
"""Phone downloads + calm-design regression test.

Covers the two fixes from the "kinda AI looking / phone won't download it"
round:
1. Service workers must never intercept file downloads (.zip/.apk/.aab) or
   Range requests -- cloning a big file into Cache Storage stalls mobile
   downloads. The desktop SW also only caches its own shell assets now.
2. Plain direct file links (percent-encoded, no reliance on the download
   attribute or JS) plus per-device help (iOS Files, Android Chrome
   Downloads / install-unknown-apps, in-app-browser warning) on the install
   page, workspace home, Store and desktop edition.
3. The OS-edition CSS no longer uses the AI-looking glow treatment
   (radial/linear gradient wallpaper, backdrop blur); the small brand glow
   on the \\u24e9 glyph itself is kept.

Run: uv run --no-project --with playwright python tools/test-phone-downloads.py
"""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import functools, threading
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]

# --- Static checks ---------------------------------------------------------
for sw in ['os/workspace/sw.js', 'os/install/sw.js', 'os/desktop/sw.js']:
    s = (root / sw).read_text(encoding='utf-8')
    assert "headers.has('range')" in s, sw
    assert r"/\.(zip|apk|aab)$/i" in s, sw
assert 'assets.includes(url.href)' in (root / 'os/desktop/sw.js').read_text(encoding='utf-8')

for css in ['os/workspace/style.css', 'os/workspace/apps/tools.css', 'os/workspace/ai/ai.css', 'os/desktop/desktop.html']:
    s = (root / css).read_text(encoding='utf-8')
    assert 'radial-gradient' not in s, css
    assert 'linear-gradient' not in s, css
    assert 'backdrop-filter' not in s, css

install_html = (root / 'os/install/index.html').read_text(encoding='utf-8')
for needle in ['%E2%93%A9TECHNOLOGIES-OS-0.8.zip', 'ztechnologies-os-0.8-android.apk',  # ASCII-named identical APK copy (build 14): phone-safe filename
               'Save to Files', 'Install unknown apps', 'Downloading on a phone']:
    assert needle in install_html, needle
assert 'Phone download help' in (root / 'os/workspace/index.html').read_text(encoding='utf-8')
assert 'Downloads not starting on your phone?' in (root / 'os/workspace/apps/store.html').read_text(encoding='utf-8')
desktop_html = (root / 'os/desktop/desktop.html').read_text(encoding='utf-8')
assert 'Direct Universal ZIP file' in desktop_html and 'Direct Android APK file' in desktop_html

server = ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(SimpleHTTPRequestHandler, directory=root))
threading.Thread(target=server.serve_forever, daemon=True).start()
site = f'http://127.0.0.1:{server.server_port}/'

with sync_playwright() as p:
    for engine, device in [(p.chromium, 'Pixel 7'), (p.webkit, 'iPhone 13'), (p.firefox, None)]:
        browser = engine.launch()
        ctx = browser.new_context(**(p.devices[device] if device else {}), accept_downloads=True)
        page = ctx.new_page(); errors = []
        page.on('pageerror', lambda exc: errors.append(str(exc)))

        # Install page: help is visible; the primary button really downloads.
        page.goto(site + 'os/install/')
        expect(page.get_by_role('heading', name='Downloading on a phone')).to_be_visible()
        with page.expect_download() as dl:
            page.get_by_role('link', name='Install Workspace — download Universal ZIP').click()
        assert dl.value.suggested_filename == 'ztechnologies-os-0.8-universal.zip', dl.value.suggested_filename

        # Plain direct APK link (no download attribute) really downloads too.
        apk_link = page.get_by_role('link', name='Android APK file (0.8, build 14)')
        assert apk_link.get_attribute('download') is None
        assert 'ztechnologies-os-0.8-android.apk' in (apk_link.get_attribute('href') or '')
        with page.expect_download() as dl:
            apk_link.click()
        assert dl.value.suggested_filename.endswith('.apk'), dl.value.suggested_filename

        # Workspace home: help details hold a working direct ZIP link.
        page.goto(site + 'os/workspace/')
        expect(page.locator('.dl-help summary')).to_contain_text('Phone download help')
        page.locator('.dl-help summary').click()
        with page.expect_download() as dl:
            page.get_by_role('link', name='Universal ZIP file').click()
        # No download attribute on the direct link, so the browser uses the file's own name.
        assert dl.value.suggested_filename.endswith('TECHNOLOGIES-OS-0.8.zip'), dl.value.suggested_filename

        # Desktop edition featured downloads + direct links fire real downloads.
        page.goto(site + 'os/desktop/desktop.html#store')
        page.wait_for_selector('text=Direct Android APK file', timeout=15000)
        with page.expect_download() as dl:
            page.get_by_role('link', name='Direct Android APK file').click()
        assert dl.value.suggested_filename.endswith('.apk'), dl.value.suggested_filename

        assert not errors, (device, errors[:3])
        browser.close()
        print('PASS', engine.name, device or 'desktop')

print('ALL-DONE')
