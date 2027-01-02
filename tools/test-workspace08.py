from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import functools, threading, io, wave, struct, math, zipfile, json
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(SimpleHTTPRequestHandler, directory=root))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}/os/workspace/'

def wav_bytes():
    out = io.BytesIO()
    with wave.open(out, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(8000)
        frames = b''.join(struct.pack('<h', int(8000 * math.sin(2 * math.pi * 440 * i / 8000))) for i in range(800))
        w.writeframes(frames)
    return out.getvalue()

def local_iso(page):
    return page.evaluate("""() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); }""")

def month_iso(page):
    return page.evaluate("""() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0'); }""")

with sync_playwright() as p:
    for engine, device in [(p.chromium, 'Pixel 7'), (p.webkit, 'iPhone 13'), (p.firefox, None)]:
        browser = engine.launch()
        ctx = browser.new_context(**(p.devices[device] if device else {}), accept_downloads=True)
        page = ctx.new_page(); errors = []
        page.on('pageerror', lambda exc: errors.append(str(exc)))
        page.goto(base)
        assert page.locator('.card').count() == 32, page.locator('.card').count()
        for anchor in page.locator('.card a').all():
            url = anchor.get_attribute('href')
            assert url and ctx.request.get(url).ok, url
        page.get_by_label('Find an app or website').fill('ⓩTECHNOLOGIES Files')
        expect(page.locator('.card')).to_have_count(1)
        page.get_by_label('Find an app or website').fill('Planner')
        expect(page.locator('.card')).to_have_count(1)
        page.get_by_label('Find an app or website').fill('Budget')
        expect(page.locator('.card')).to_have_count(1)
        page.get_by_label('Find an app or website').fill('Media')
        expect(page.locator('.card')).to_have_count(1)
        page.get_by_label('Find an app or website').fill('Settings')
        expect(page.locator('.card')).to_have_count(1)
        page.get_by_label('Find an app or website').fill('ⓩTECHNOLOGIES AI')
        expect(page.locator('.card')).to_have_count(1)
        page.get_by_label('Find an app or website').fill('Publish')
        expect(page.locator('.card')).to_have_count(1)
        page.get_by_label('Find an app or website').fill('ⓩTECHNOLOGIES Store')
        expect(page.locator('.card')).to_have_count(1)
        page.get_by_label('Find an app or website').fill('')
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')

        # Files: create, edit, import, persist, download and remove.
        page.goto(base + 'apps/files.html')
        page.locator('#new-name').fill('idea.txt')
        page.locator('#new-text').fill('hello <b>files</b>')
        page.get_by_role('button', name='Save new file').click()
        expect(page.get_by_role('heading', name='idea.txt')).to_be_visible()
        expect(page.locator('#edit-name')).to_have_value('idea.txt')
        page.locator('#edit-text').fill('updated from test')
        page.get_by_role('button', name='Save changes').click()
        expect(page.locator('#editor-status')).to_contain_text('Saved')
        with page.expect_download() as dl:
            page.get_by_role('button', name='Download file').click()
        download = dl.value
        assert download.suggested_filename == 'idea.txt', download.suggested_filename
        page.locator('#file-input').set_input_files(files=[{'name': 'imported-note.txt', 'mimeType': 'text/plain', 'buffer': b'imported words'}])
        page.get_by_role('button', name='Add files').click()
        expect(page.get_by_role('heading', name='imported-note.txt')).to_be_visible()
        page.locator('#search').fill('updated from test')
        expect(page.get_by_role('heading', name='idea.txt')).to_be_visible()
        page.locator('#search').fill('')
        page.reload()
        expect(page.get_by_role('heading', name='idea.txt')).to_be_visible()
        page.get_by_role('button', name='Remove idea.txt').click()
        page.get_by_role('button', name='Remove copy').click()
        expect(page.get_by_role('heading', name='idea.txt')).to_have_count(0)
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')

        # Planner: add today's event, navigate and remove it.
        page.goto(base + 'apps/planner.html')
        today = local_iso(page)
        page.locator('#event-date').fill(today)
        page.locator('#event-time').fill('09:30')
        page.locator('#event-title').fill('Test planning')
        page.locator('#event-notes').fill('Bring a notebook')
        page.get_by_role('button', name='Add event').click()
        expect(page.get_by_text('Test planning', exact=True).first).to_be_visible()
        page.get_by_role('button', name='Next month').click()
        page.get_by_role('button', name='Previous month').click()
        page.get_by_role('button', name='Today').click()
        page.get_by_role('button', name='Remove', exact=True).first.click()
        page.get_by_role('button', name='Remove event').first.click()
        expect(page.get_by_text('Test planning', exact=True)).to_have_count(0)
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')

        # Budget: add expense and income, verify totals, persist and remove expense.
        page.goto(base + 'apps/budget.html')
        month = month_iso(page)
        page.locator('#entry-month').fill(month)
        page.locator('#entry-type').select_option('expense')
        page.locator('#entry-amount').fill('12.50')
        page.locator('#entry-category').fill('Food')
        page.locator('#entry-note').fill('Test lunch')
        page.get_by_role('button', name='Add entry').click()
        expect(page.locator('#totals')).to_contain_text('12.50')
        page.locator('#entry-month').fill(month)
        page.locator('#entry-type').select_option('income')
        page.locator('#entry-amount').fill('20')
        page.locator('#entry-category').fill('Salary')
        page.get_by_role('button', name='Add entry').click()
        expect(page.locator('#totals')).to_contain_text('7.50')
        page.reload()
        expect(page.get_by_role('heading', name='Food')).to_be_visible()
        page.locator('#entries article', has_text='Food').get_by_role('button', name='Remove entry').click()
        expect(page.locator('#totals')).to_contain_text('20.00')
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')

        # Media: import a tiny WAV, play it, reload from local storage, then remove it.
        page.goto(base + 'apps/media.html')
        page.locator('#media-input').set_input_files(files=[{'name': 'test-tone.wav', 'mimeType': 'audio/wav', 'buffer': wav_bytes()}])
        page.get_by_role('button', name='Add to Media').click()
        expect(page.get_by_role('heading', name='test-tone.wav')).to_be_visible()
        page.get_by_role('button', name='Play', exact=True).click()
        page.wait_for_function("document.querySelector('#player-wrap audio') && document.querySelector('#player-wrap audio').duration > 0", timeout=10000)
        page.reload()
        expect(page.get_by_role('heading', name='test-tone.wav')).to_be_visible()
        page.get_by_role('button', name='Remove test-tone.wav').click()
        page.get_by_role('button', name='Remove copy').click()
        expect(page.get_by_role('heading', name='test-tone.wav')).to_have_count(0)
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')


        # Settings: save customisation, check device/security info, generate a password.
        page.goto(base + 'apps/settings.html')
        page.locator('#device-name').fill('Test Workspace')
        page.locator('#theme-mode').select_option('light')
        page.locator('#text-size').select_option('large')
        page.locator('#high-contrast').check()
        page.locator('#compact').check()
        page.locator('#reduce-motion').check()
        page.get_by_role('button', name='Save preferences').click()
        expect(page.locator('#settings-status')).to_contain_text('Preferences saved')
        assert page.evaluate("document.documentElement.classList.contains('light')")
        assert page.evaluate("document.documentElement.classList.contains('high-contrast')")
        assert page.evaluate("document.documentElement.classList.contains('compact')")
        assert page.evaluate("document.documentElement.classList.contains('text-large')")
        expect(page.locator('#device')).to_contain_text('Platform')
        expect(page.locator('#security')).to_contain_text('Local lists')
        page.locator('#pass-length').fill('20')
        page.get_by_role('button', name='Generate password').click()
        assert len(page.locator('#password-output').input_value()) == 20
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')

        # ⓩAI: extract details, make and save a plan as Tasks.
        page.goto(base + 'apps/assistant.html')
        page.locator('#ai-input').fill('Trip plan: visit the museum on 2027-02-03 at 10:30. Buy tickets for £25. Write a packing list and check the train times.')
        page.locator('#ai-task').select_option('extract')
        page.get_by_role('button', name='Run ⓩTECHNOLOGIES AI').click()
        expect(page.locator('#ai-output')).to_have_value(page.locator('#ai-output').input_value())
        assert '2027-02-03' in page.locator('#ai-output').input_value()
        assert '£25' in page.locator('#ai-output').input_value()
        page.locator('#ai-task').select_option('plan')
        page.get_by_role('button', name='Run ⓩTECHNOLOGIES AI').click()
        assert '- [ ]' in page.locator('#ai-output').input_value()
        page.get_by_role('button', name='Save plan as tasks').click()
        expect(page.locator('#ai-status')).to_contain_text('Saved')
        saved_tasks = page.evaluate("JSON.parse(localStorage.getItem('ztech-workspace:tasks') || '[]')")
        assert any('museum' in t.get('text', '').lower() or 'tickets' in t.get('text', '').lower() for t in saved_tasks), saved_tasks
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')

        # Permission-based device features: off by default in AI settings, changeable there.
        expect(page.get_by_role('heading', name='Device features — permission first')).to_be_visible()
        expect(page.locator('#permission-list')).to_contain_text('Camera')
        for key in ['microphone', 'camera', 'location', 'clipboard', 'notifications']:
            assert not page.locator(f'[data-ai-setting="{key}"]').is_checked(), key
        page.locator('#device-paste').click()
        expect(page.locator('#device-status')).to_contain_text('off in AI settings')
        page.locator('[data-ai-setting="clipboard"]').check()
        expect(page.locator('#device-status')).to_contain_text('AI settings saved')
        page.locator('#device-paste').click()
        expect(page.locator('#device-status')).to_contain_text('Clipboard', timeout=12000)
        page.locator('#device-notify').click()
        expect(page.locator('#device-status')).to_contain_text('off in AI settings')
        page.locator('[data-ai-setting="notifications"]').check()
        page.locator('#device-notify').click()
        expect(page.locator('#device-status')).to_contain_text('Notification', timeout=12000)
        page.locator('[data-ai-setting="microphone"]').check()
        page.locator('#device-mic').click()
        expect(page.locator('#device-status')).to_contain_text('Microphone', timeout=12000)
        page.locator('[data-ai-setting="camera"]').check()
        page.locator('#device-camera').click()
        expect(page.locator('#device-status')).to_contain_text('Camera', timeout=12000)
        page.locator('[data-ai-setting="location"]').check()
        page.locator('#device-location').click()
        expect(page.locator('#device-status')).to_contain_text('Location', timeout=15000)

        # ⓩAI handoffs from Budget, Planner, Files, Media and Gallery.
        page.goto(base + 'apps/budget.html')
        page.locator('#ai-review').click()
        expect(page.locator('#context-label')).to_contain_text('Budget')
        try:
            page.wait_for_function("document.getElementById('ai-input') && document.getElementById('ai-input').value.includes('Salary')", timeout=10000)
        except Exception:
            print('BUDGET AI DEBUG entries=', page.evaluate("localStorage.getItem('ztech-workspace:budgetEntries')"))
            print('BUDGET AI DEBUG context=', page.evaluate("localStorage.getItem('ztech-workspace:aiContext')"))
            print('BUDGET AI DEBUG input=', repr(page.locator('#ai-input').input_value()) if page.locator('#ai-input').count() else 'missing')
            print('BUDGET AI DEBUG url=', page.url)
            raise
        page.goto(base + 'apps/planner.html')
        page.locator('#ai-plan').click()
        expect(page.locator('#context-label')).to_contain_text('Planner')
        page.goto(base + 'apps/media.html')
        page.locator('#ai-library').click()
        expect(page.locator('#context-label')).to_contain_text('Media')
        page.goto(base + 'apps/gallery.html')
        page.locator('#ai-library').click()
        expect(page.locator('#context-label')).to_contain_text('Gallery')
        page.goto(base + 'apps/files.html')
        page.locator('#new-name').fill('ai-note.txt')
        page.locator('#new-text').fill('Important meeting on 2027-03-04 for £40.')
        page.get_by_role('button', name='Save new file').click()
        page.get_by_role('button', name='Open / edit').first.click()
        page.locator('#ai-current').click()
        expect(page.locator('#context-label')).to_contain_text('Files')
        page.wait_for_function("document.getElementById('ai-input') && document.getElementById('ai-input').value.includes('£40')", timeout=10000)
        page.locator('#ai-task').select_option('extract')
        page.get_by_role('button', name='Run ⓩTECHNOLOGIES AI').click()
        assert '2027-03-04' in page.locator('#ai-output').input_value()

        # Publish: bundle a ⓩcode project + ⓩAI text + imported file, preview, copy, persist, unpublish.
        page.evaluate("""() => { localStorage.setItem('ztech.code.studio.v1', JSON.stringify({list:[{name:'Seed Game',kind:'game',file:'index.html',files:{'index.html':'<h1>Seed game</h1><link rel="stylesheet" href="style.css">','style.css':'body{color:#111}'}}],current:0})); }""")
        page.evaluate("""() => { localStorage.setItem('ztech-workspace:aiContext', JSON.stringify({source:'Test',title:'Idea',text:'Publish idea for ⓩAI',intent:'plan',at:Date.now()})); }""")
        page.goto(base + 'apps/publish.html')
        expect(page.get_by_role('heading', name='Publish', exact=True)).to_be_visible()
        expect(page.locator('#code-project')).to_have_value('0')
        page.locator('#include-ai').check()
        expect(page.locator('#ai-text')).to_have_value('Publish idea for ⓩAI')
        page.locator('#import-files').set_input_files(files=[{'name': 'extra.txt', 'mimeType': 'text/plain', 'buffer': b'extra file'}])
        expect(page.locator('#import-status')).to_contain_text('Staged 1 imported file')
        page.locator('#pub-title').fill('My Published Game')
        page.locator('#pub-category').select_option('Game')
        page.locator('#pub-version').fill('1.2')
        page.locator('#pub-desc').fill('A tiny published game.')
        page.get_by_role('button', name='Publish free').click()
        expect(page.locator('#publish-status')).to_contain_text('Published')
        card = page.locator('#published-list article', has_text='My Published Game')
        expect(card.get_by_role('heading', name='My Published Game')).to_be_visible()
        with page.expect_download() as dl:
            card.get_by_role('button', name='Download bundle').click()
        bundle_path = dl.value.path()
        with zipfile.ZipFile(bundle_path) as archive:
            names = archive.namelist()
            assert 'manifest.json' in names and 'index.html' in names and 'style.css' in names and 'ⓩAI-creation.txt' in names and 'extra.txt' in names, names
            manifest = json.loads(archive.read('manifest.json'))
            assert manifest['category'] == 'Game' and 'ⓩcode' in manifest['madeWith'] and 'ⓩAI' in manifest['madeWith'], manifest
        with page.context.expect_page() as popup_info:
            card.get_by_role('button', name='Preview').click()
        preview = popup_info.value
        preview.wait_for_load_state()
        expect(preview.get_by_role('heading', name='Seed game')).to_be_visible()
        preview.close()
        card.get_by_role('button', name='Copy share text').click()
        expect(page.locator('#publish-status')).to_contain_text('Share text', timeout=12000)
        page.reload()
        expect(page.get_by_role('heading', name='My Published Game')).to_be_visible()
        page.locator('#published-list article', has_text='My Published Game').get_by_role('button', name='Unpublish').click()
        page.locator('#published-list article', has_text='My Published Game').get_by_role('button', name='Confirm unpublish').click()
        expect(page.get_by_role('heading', name='My Published Game')).to_have_count(0)

        # Store: official free listings, free alternatives, and this device's published user apps.
        page.goto(base + 'apps/store.html')
        expect(page.get_by_role('heading', name='Store', exact=True)).to_be_visible()
        expect(page.locator('#official-list')).to_contain_text('Official · Free')
        expect(page.get_by_role('heading', name='ⓩTECHNOLOGIES Browser')).to_be_visible()
        expect(page.get_by_role('heading', name='Free code editor')).to_be_visible()
        expect(page.locator('#alternatives-list')).to_contain_text('Free alternative')
        expect(page.get_by_role('heading', name='PC Store')).to_be_visible()
        expect(page.locator('#pc-list')).to_contain_text('Roblox Studio')
        roblox_card = page.locator('#pc-list article', has_text='Roblox Studio')
        expect(roblox_card.get_by_role('heading', name='Roblox Studio')).to_be_visible()
        expect(roblox_card).to_contain_text('Official download')
        roblox_link = roblox_card.get_by_role('link', name='Get Roblox Studio free')
        assert roblox_link.get_attribute('href') == 'https://create.roblox.com/docs/studio/setup'
        assert roblox_link.get_attribute('target') == '_blank'
        assert 'noopener' in (roblox_link.get_attribute('rel') or '')
        expect(page.locator('#user-total')).to_contain_text('No user apps published')
        page.evaluate("""() => { localStorage.setItem('ztech-workspace:published', JSON.stringify([{id:'store-test-1',title:'Store Test App',category:'App',version:'1.0',description:'A free store listing.',sources:['ⓩcode'],createdAt:Date.now(),files:[{name:'index.html',text:'<h1>Store app</h1>'}]}])); }""")
        page.reload()
        store_card = page.locator('#user-list article', has_text='Store Test App')
        expect(store_card.get_by_role('heading', name='Store Test App')).to_be_visible()
        expect(store_card).to_contain_text('Your published app · Free')
        with page.context.expect_page() as popup_info:
            store_card.get_by_role('button', name='Preview').click()
        store_preview = popup_info.value
        store_preview.wait_for_load_state()
        expect(store_preview.get_by_role('heading', name='Store app')).to_be_visible()
        store_preview.close()
        page.locator('#store-search').fill('ⓩTECHNOLOGIES Budget')
        expect(page.get_by_role('heading', name='ⓩTECHNOLOGIES Budget')).to_be_visible()
        expect(page.get_by_role('heading', name='ⓩTECHNOLOGIES Browser')).to_have_count(0)
        page.locator('#store-search').fill('Roblox')
        expect(page.get_by_role('heading', name='Roblox Studio')).to_be_visible()
        expect(page.get_by_role('heading', name='ⓩTECHNOLOGIES Browser')).to_have_count(0)
        page.locator('#store-search').fill('')
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')

        # Offline regression: cached home and app page still open.
        page.goto(base)
        page.wait_for_function('!!navigator.serviceWorker.controller')
        ctx.set_offline(True)
        page.reload()
        expect(page.locator('.card').first).to_be_visible()
        page.goto(base + 'apps/files.html')
        expect(page.get_by_role('heading', name='Files', exact=True)).to_be_visible()
        page.goto(base + 'apps/assistant.html')
        expect(page.get_by_role('heading', name='ⓩTECHNOLOGIES AI', exact=True)).to_be_visible()
        assert not errors, errors
        print(engine.name, device or 'Desktop', 'passed Workspace 0.8 Files, Planner, Budget, Media, Settings, ⓩAI and offline checks')
        browser.close()
server.shutdown()
