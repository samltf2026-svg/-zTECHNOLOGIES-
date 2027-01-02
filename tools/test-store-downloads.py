from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import functools, threading, zipfile, io
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(SimpleHTTPRequestHandler, directory=root))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}/os/workspace/'
site = f'http://127.0.0.1:{server.server_port}/'

with sync_playwright() as p:
    for engine, device in [(p.chromium, 'Pixel 7'), (p.webkit, 'iPhone 13'), (p.firefox, None)]:
        browser = engine.launch()
        ctx = browser.new_context(**(p.devices[device] if device else {}), accept_downloads=True)
        page = ctx.new_page(); errors = []
        page.on('pageerror', lambda exc: errors.append(str(exc)))

        # --- Store: real logos, real screenshots, detail views ---
        page.goto(base + 'apps/store.html')
        expect(page.get_by_role('heading', name='Store', exact=True)).to_be_visible()
        assert page.locator('#official-list article').count() == 16, page.locator('#official-list article').count()
        assert page.locator('#pc-list article').count() == 4
        assert page.locator('#alternatives-list article').count() == 6
        page.evaluate('''() => { document.querySelectorAll('#official-list .store-shot, #pc-list .store-shot, #official-list .store-icon, #pc-list .store-icon').forEach(el => el.scrollIntoView({block:'center'})); }''')
        page.wait_for_function("""() => [...document.querySelectorAll('#official-list .store-shot, #official-list .store-icon, #pc-list .store-shot, #pc-list .store-icon')].every(el => el.complete && (el.naturalWidth > 0 || el.src.endsWith('.svg')))""", timeout=15000)
        for card in page.locator('#official-list article').all() + page.locator('#pc-list article').all():
            shots = card.locator('img.store-shot')
            assert shots.count() == 1, card.inner_text()[:120]
            assert shots.first.evaluate('el => el.complete && el.naturalWidth > 0'), shots.first.get_attribute('src')
            icons = card.locator('img.store-icon')
            assert icons.count() == 1, card.inner_text()[:120]
            assert icons.first.evaluate("el => el.complete && (el.naturalWidth > 0 || el.src.endsWith('.svg'))"), icons.first.get_attribute('src')
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')

        # Roblox Studio detail: real about text, features, official images + source.
        page.locator('#store-search').fill('Roblox Studio')
        card = page.locator('#pc-list article')
        expect(card).to_have_count(1)
        card.get_by_role('button', name='View listing').click()
        detail = page.locator('#store-detail')
        expect(detail).to_be_visible()
        expect(detail).to_contain_text('hundreds of millions of Roblox users')
        expect(detail).to_contain_text('Easy 3D world building')
        expect(detail).to_contain_text("maker’s real logo and official listing images")
        figs = detail.locator('.store-fig img')
        assert figs.count() == 3, figs.count()
        for i in range(figs.count()):
            assert figs.nth(i).evaluate('el => el.complete && el.naturalWidth > 0'), figs.nth(i).get_attribute('src')
        cta = detail.get_by_role('link', name='Get Roblox Studio free')
        assert cta.get_attribute('href') == 'https://create.roblox.com/docs/studio/setup'
        assert cta.get_attribute('target') == '_blank'
        assert 'noopener' in (cta.get_attribute('rel') or '')
        src = detail.get_by_role('link', name='Official listing: Roblox Creator Hub — Studio setup & docs')
        expect(src).to_be_visible()
        page.locator('#store-detail-close').click()
        expect(detail).to_be_hidden()

        # PC buttons start the maker's official installer/store for this device.
        page.locator('#store-search').fill('')
        pc_hrefs = page.evaluate("""() => [...document.querySelectorAll('#pc-list article')].map(c => [...c.querySelectorAll('a')].map(a => a.href))""").__str__()
        steam_hrefs = page.locator('#pc-list article', has_text='Steam').locator('a').evaluate_all('els => els.map(e => e.href)')
        assert any('SteamSetup.exe' in h or 'store.steampowered.com/about' in h for h in steam_hrefs), steam_hrefs
        vscode_hrefs = page.locator('#pc-list article', has_text='Visual Studio Code').locator('a').evaluate_all('els => els.map(e => e.href)')
        assert any('os=win32-x64-user' in h or 'os=linux-x64' in h or h == 'https://code.visualstudio.com/download' for h in vscode_hrefs), vscode_hrefs
        ms_hrefs = page.locator('#pc-list article', has_text='Microsoft Store').locator('a').evaluate_all('els => els.map(e => e.href)')
        assert any('ms-windows-store:' in h or 'apps.microsoft.com/detail/9WZDNCRFJBMP' in h for h in ms_hrefs), ms_hrefs

        # A ⓩ app (Gallery) really downloads as its own ZIP from the listing.
        page.locator('#store-search').fill('Gallery')
        page.locator('#official-list article', has_text='Import, preview and download photos').get_by_role('button', name='View listing').click()
        gallery_dl = detail.get_by_role('link', name='Download app')
        assert gallery_dl.get_attribute('download') == 'ztech-gallery-app.zip'
        assert 'downloads/apps/ztech-gallery-app.zip' in (gallery_dl.get_attribute('href') or '')
        if device == 'Pixel 7':
            with page.expect_download() as dl:
                gallery_dl.click()
            assert dl.value.suggested_filename == 'ztech-gallery-app.zip', dl.value.suggested_filename
            with zipfile.ZipFile(dl.value.path()) as z:
                assert z.testzip() is None
                assert 'index.html' in z.namelist() and 'gallery.js' in z.namelist()
        page.locator('#store-detail-close').click()
        page.locator('#store-search').fill('')

        # Your published app really downloads as a ZIP from the Store.
        if device == 'Pixel 7':
            page.evaluate("""() => localStorage.setItem('ztech-workspace:published', JSON.stringify([{id:'t1',title:'Seed App',category:'App',version:'1.0',description:'seeded',sources:['Manual files'],createdAt:Date.now(),files:[{name:'index.html',text:'<h1>Seed</h1>'}]}]))""")
            page.reload()
            expect(page.locator('#user-list article', has_text='Seed App')).to_be_visible()
            with page.expect_download() as dl:
                page.locator('#user-list article', has_text='Seed App').get_by_role('button', name='Download app ZIP').click()
            assert dl.value.suggested_filename == 'ztech-seed-app-app.zip', dl.value.suggested_filename
            with zipfile.ZipFile(dl.value.path()) as z:
                assert z.testzip() is None and 'index.html' in z.namelist()
            page.evaluate("() => localStorage.removeItem('ztech-workspace:published')")
            page.reload()

        # A ⓩ game detail with its real OS screenshot.
        page.locator('#store-search').fill('Games')
        page.locator('#official-list article', has_text='Play Dot Dash and make games').get_by_role('button', name='View listing').click()
        expect(detail).to_contain_text('Dot Dash')
        expect(detail).to_contain_text('tap the moving dot')
        assert detail.locator('.store-fig img').count() == 1
        assert detail.locator('.store-fig img').first.evaluate('el => el.complete && el.naturalWidth > 0')
        page.locator('#store-detail-close').click()

        # OS downloads detail: real Universal ZIP download.
        page.locator('#store-search').fill('OS downloads')
        page.locator('#official-list article', has_text='OS versions, packages and install choices').get_by_role('button', name='View listing').click()
        expect(detail).to_contain_text('Universal ZIP')
        zip_link = detail.get_by_role('link', name='Download Universal ZIP (0.8)')
        assert zip_link.get_attribute('download') == 'ⓩTECHNOLOGIES-OS-0.8-universal.zip'
        with page.expect_download() as dl:
            zip_link.click()
        download = dl.value
        assert download.suggested_filename == 'ⓩTECHNOLOGIES-OS-0.8-universal.zip', download.suggested_filename
        saved = download.path()
        assert Path(saved).stat().st_size > 1000000
        with zipfile.ZipFile(saved) as z:
            assert z.testzip() is None
            names = z.namelist()
            assert 'web/apps/store.html' in names and 'web/apps/store.js' in names
            assert any(n.endswith('.apk') for n in names), names[-8:]
            assert any(n.endswith('.aab') for n in names)
            assert 'INSTALL-GUIDE.txt' in names
        page.locator('#store-detail-close').click()
        page.locator('#store-search').fill('')
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')

        # --- Install page chooser: every download really downloads ---
        page.goto(site + 'os/install/#downloads')
        expect(page.get_by_role('heading', name='Download options — every real file')).to_be_visible()
        # The install page's primary Install Workspace button downloads too (does not just open the web app).
        with page.expect_download() as dl:
            page.get_by_role('link', name='Install Workspace — download Universal ZIP').click()
        assert dl.value.suggested_filename == 'ztechnologies-os-0.8-universal.zip', dl.value.suggested_filename
        assert 'os/install/' in page.url
        links = page.locator('#downloads a[download]')
        count = links.count()
        assert count >= 30, count
        hrefs = links.evaluate_all('els => els.map(e => e.href)')
        for href in dict.fromkeys(hrefs):
            resp = ctx.request.get(href)
            assert resp.ok, (href, resp.status)
            assert len(resp.body()) > 0, href
        # A few real clicks must produce files with the right names.
        for name, expected in [('Download style.css', 'style.css'), ('Download app.js', 'app.js'),
                               ('Download single-file HTML (0.8)', 'ztechnologies-os-0.8-single-file.html'),
                               ('Download install guide (txt)', 'INSTALL-GUIDE.txt')]:
            with page.expect_download() as dl:
                page.get_by_role('link', name=name).click()
            assert dl.value.suggested_filename == expected, (name, dl.value.suggested_filename)
            assert Path(dl.value.path()).stat().st_size > 0
        # Source ZIP is a real zip with the current store files.
        resp = ctx.request.get(site + 'os/releases/0.8/downloads/ztechnologies-os-0.8-source.zip')
        assert resp.ok
        with zipfile.ZipFile(io.BytesIO(resp.body())) as z:
            assert z.testzip() is None
            assert 'os/workspace/apps/store.js' in z.namelist()
        # APK is a real signed package, not a text stub.
        apk = ctx.request.get(site + 'os/releases/0.8/ⓩTECHNOLOGIES-OS-0.8-android.apk')
        assert apk.ok and apk.body()[:2] == b'PK'
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')

        # --- Workspace home Install downloads the Universal ZIP (never runs the web app) ---
        page.goto(base)
        install_link = page.get_by_role('link', name='Install this workspace — download Universal ZIP')
        expect(install_link).to_be_visible()
        assert install_link.get_attribute('download') == 'ztechnologies-os-0.8-universal.zip'
        url_before = page.url
        with page.expect_download() as dl:
            install_link.click()
        assert dl.value.suggested_filename == 'ztechnologies-os-0.8-universal.zip', dl.value.suggested_filename
        assert page.url == url_before
        # Add to Home Screen is only the separate secondary prompt button.
        page.evaluate("window.dispatchEvent(new Event('beforeinstallprompt'))")
        add_home = page.get_by_role('button', name='Add to Home Screen / install app')
        expect(add_home).to_be_visible()
        add_home.click()
        assert page.url == url_before
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')

        # Installed web app launches straight into the workspace, offline too.
        if device == 'Pixel 7':
            page.goto(base)
            manifest = page.locator('link[rel="manifest"]').get_attribute('href')
            assert manifest and manifest.endswith('manifest.webmanifest'), manifest
            m = ctx.request.get(base + 'manifest.webmanifest')
            assert m.ok and b'"start_url": "./"' in m.body() and b'"scope": "./"' in m.body()
            try:
                page.wait_for_function("navigator.serviceWorker && navigator.serviceWorker.controller !== null", timeout=10000)
            except Exception:
                page.reload()
                page.wait_for_function("navigator.serviceWorker && navigator.serviceWorker.controller !== null", timeout=10000)
            ctx.set_offline(True)
            try:
                page.reload()
                expect(page.get_by_role('heading', name='Everything in one place')).to_be_visible(timeout=10000)
                page.goto(base + 'apps/store.html')
                expect(page.get_by_role('heading', name='Store', exact=True)).to_be_visible(timeout=10000)
            finally:
                ctx.set_offline(False)
            # Install page points at the workspace PWA and opens the OS.
            page.goto(site + 'os/install/#downloads')
            assert 'workspace/manifest.webmanifest' in (page.locator('link[rel="manifest"]').get_attribute('href') or '')
            expect(page.get_by_role('link', name='Open ⓩTECHNOLOGIES OS')).to_be_visible()

        # --- Desktop edition Store: same real listings/downloads standard ---
        if device == 'Pixel 7':
            page.goto(site + 'os/desktop/desktop.html#store')
            expect(page.get_by_role('heading', name='ⓩTECHNOLOGIES Store')).to_be_visible()
            assert page.locator('#builtin-list article').count() == 7, page.locator('#builtin-list article').count()
            assert page.locator('#official-list article').count() == 16, page.locator('#official-list article').count()
            assert page.locator('#pc-list article').count() == 4
            assert page.locator('#alternatives-list article').count() == 6
            expect(page.locator('#published-total')).to_contain_text('No user apps published')
            page.evaluate("() => { document.querySelectorAll('#builtin-list img, #official-list img, #pc-list img, #alternatives-list img').forEach(el => el.scrollIntoView({block:'center'})); }")
            page.wait_for_function("""() => [...document.querySelectorAll('#builtin-list .store-shot, #builtin-list .store-icon, #official-list .store-shot, #official-list .store-icon, #pc-list .store-shot, #pc-list .store-icon, #alternatives-list .store-shot, #alternatives-list .store-icon')].every(el => el.complete && (el.naturalWidth > 0 || el.src.endsWith('.svg')))""", timeout=15000)
            for card in page.locator('#builtin-list article').all() + page.locator('#official-list article').all() + page.locator('#pc-list article').all() + page.locator('#alternatives-list article').all():
                shots = card.locator('img.store-shot')
                assert shots.count() == 1, card.inner_text()[:120]
                assert shots.first.evaluate('el => el.complete && el.naturalWidth > 0'), shots.first.get_attribute('src')
                icons = card.locator('img.store-icon')
                assert icons.count() == 1, card.inner_text()[:120]
                assert icons.first.evaluate("el => el.complete && (el.naturalWidth > 0 || el.src.endsWith('.svg'))"), icons.first.get_attribute('src')
            assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
            ddetail = page.locator('#store-detail')
            page.locator('#find').fill('Roblox Studio')
            expect(page.locator('#pc-list article')).to_have_count(1)
            page.locator('#pc-list article').get_by_role('button', name='View listing').click()
            expect(ddetail).to_be_visible()
            expect(ddetail).to_contain_text('hundreds of millions of Roblox users')
            expect(ddetail).to_contain_text("maker’s real logo and official listing images")
            assert ddetail.locator('.store-fig img').count() == 3
            for i in range(3):
                assert ddetail.locator('.store-fig img').nth(i).evaluate('el => el.complete && el.naturalWidth > 0')
            cta = ddetail.get_by_role('link', name='Get Roblox Studio free')
            assert cta.get_attribute('href') == 'https://create.roblox.com/docs/studio/setup'
            assert cta.get_attribute('target') == '_blank' and 'noopener' in (cta.get_attribute('rel') or '')
            page.locator('#store-detail-close').click()
            expect(ddetail).to_be_hidden()
            page.locator('#find').fill('Games')
            page.locator('#official-list article', has_text='Play Dot Dash and make games').get_by_role('button', name='View listing').click()
            expect(ddetail).to_contain_text('tap the moving dot')
            assert ddetail.locator('.store-fig img').first.evaluate('el => el.complete && el.naturalWidth > 0')
            page.locator('#store-detail-close').click()
            page.locator('#find').fill('')
            page.locator('#builtin-list article', has_text='Calculator').get_by_role('button', name='View listing').click()
            expect(ddetail).to_contain_text('Cannot divide by zero')
            bfig = ddetail.locator('.store-fig img').first
            assert 'builtin-calc.jpg' in (bfig.get_attribute('src') or ''), bfig.get_attribute('src')
            assert bfig.evaluate('el => el.complete && el.naturalWidth > 0')
            page.locator('#store-detail-close').click()
            page.locator('#find').fill('Calculator')
            page.locator('#builtin-list article', has_text='Calculator').get_by_role('button', name='View listing').click()
            expect(ddetail).to_contain_text('Cannot divide by zero')
            with page.expect_download() as dl:
                ddetail.get_by_role('button', name='Download app').click()
            assert dl.value.suggested_filename == 'ztechnologies-desktop-calc.html', dl.value.suggested_filename
            assert b'Calculator' in Path(dl.value.path()).read_bytes()
            page.locator('#store-detail-close').click()
            page.locator('#find').fill('Gallery')
            page.locator('#official-list article', has_text='Import, preview and download photos').get_by_role('button', name='View listing').click()
            dg_dl = ddetail.get_by_role('link', name='Download app')
            assert dg_dl.get_attribute('download') == 'ztech-gallery-app.zip'
            with page.expect_download() as dl:
                dg_dl.click()
            assert dl.value.suggested_filename == 'ztech-gallery-app.zip', dl.value.suggested_filename
            with zipfile.ZipFile(dl.value.path()) as z:
                assert z.testzip() is None and 'index.html' in z.namelist()
            page.locator('#store-detail-close').click()
            page.locator('#find').fill('')
            page.evaluate("""() => localStorage.setItem('ztech-workspace:published', JSON.stringify([{id:'t2',title:'Desk Seed',category:'App',version:'1.0',description:'seeded',sources:['Manual files'],createdAt:Date.now(),files:[{name:'index.html',text:'<h1>Desk</h1>'}]}]))""")
            page.goto(site + 'os/desktop/desktop.html#store')
            expect(page.locator('#published-list article', has_text='Desk Seed')).to_be_visible()
            with page.expect_download() as dl:
                page.locator('#published-list article', has_text='Desk Seed').get_by_role('button', name='Download app ZIP').click()
            assert dl.value.suggested_filename == 'ztech-desk-seed-app.zip', dl.value.suggested_filename
            with zipfile.ZipFile(dl.value.path()) as z:
                assert z.testzip() is None and 'index.html' in z.namelist()
            page.evaluate("() => localStorage.removeItem('ztech-workspace:published')")
            page.goto(site + 'os/desktop/desktop.html#store')
            expect(page.locator('#published-total')).to_contain_text('No user apps published')
            # Desktop PWA: manifest launches desktop.html, offline relaunch works.
            assert 'manifest.webmanifest' in (page.locator('link[rel="manifest"]').get_attribute('href') or '')
            dm = ctx.request.get(site + 'os/desktop/manifest.webmanifest')
            assert dm.ok and b'./desktop.html' in dm.body()
            try:
                page.wait_for_function("navigator.serviceWorker && navigator.serviceWorker.controller !== null", timeout=10000)
            except Exception:
                page.reload()
                page.wait_for_function("navigator.serviceWorker && navigator.serviceWorker.controller !== null", timeout=10000)
            ctx.set_offline(True)
            try:
                page.reload()
                expect(page.get_by_role('button', name='ⓩ Start')).to_be_visible(timeout=10000)
            finally:
                ctx.set_offline(False)
            page.locator('#builtin-list article', has_text='Calculator').get_by_role('button', name='View listing').click()
            expect(ddetail).to_contain_text('Cannot divide by zero')
            ddetail.get_by_role('button', name='Open', exact=True).click()
            expect(page.locator('.window h1')).to_contain_text('Calculator')
            page.goto(site + 'os/desktop/desktop.html#store')
            page.locator('#builtin-list article', has_text='Timer').get_by_role('button', name='Pin').click()
            expect(page.locator('#builtin-list article', has_text='Timer').get_by_role('button', name='Unpin')).to_be_visible()
            page.goto(site + 'os/desktop/desktop.html#home')
            expect(page.locator('#pinned article', has_text='Timer')).to_be_visible()
            page.goto(site + 'os/desktop/desktop.html#store')
            page.locator('#find').fill('OS downloads')
            page.locator('#official-list article', has_text='OS versions, packages and install choices').get_by_role('button', name='View listing').click()
            expect(ddetail).to_contain_text('Universal ZIP')
            dzip = ddetail.get_by_role('link', name='Download Universal ZIP (0.8)')
            assert dzip.get_attribute('download') == 'ⓩTECHNOLOGIES-OS-0.8-universal.zip'
            with page.expect_download() as dl:
                dzip.click()
            assert dl.value.suggested_filename == 'ⓩTECHNOLOGIES-OS-0.8-universal.zip', dl.value.suggested_filename
            with zipfile.ZipFile(dl.value.path()) as z:
                assert z.testzip() is None
                names = z.namelist()
                assert 'desktop/desktop.html' in names and 'workspace/apps/store.js' in names
                assert any(n.endswith('.apk') for n in names)
            page.locator('#store-detail-close').click()
            page.locator('#find').fill('')
            featured = page.locator('section.card.section', has_text='Real download files for the current OS')
            with page.expect_download() as dl:
                featured.get_by_role('link', name='Download Android APK (0.8)').click()
            assert dl.value.suggested_filename == 'ztechnologies-os-0.8-android.apk', dl.value.suggested_filename
            assert Path(dl.value.path()).read_bytes()[:2] == b'PK'
            resp = ctx.request.get(site + 'os/releases/0.8/downloads/ztechnologies-os-0.8-desktop.zip')
            assert resp.ok
            with zipfile.ZipFile(io.BytesIO(resp.body())) as z:
                assert z.testzip() is None
                names = z.namelist()
                for want in ['desktop/desktop.html', 'desktop/store-media/builtin-notes.jpg', 'workspace/apps/store.js', 'code/index.html', 'creators/index.html']:
                    assert want in names, want
            page.locator('#find').fill('zzzznope')
            expect(page.locator('#filter-status')).to_contain_text('0 results')
            page.locator('#find').fill('')
            assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')

        assert not errors, errors[:3]
        browser.close()
print('store-downloads tests pass')
