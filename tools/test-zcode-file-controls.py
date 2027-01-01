from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import functools, threading
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(SimpleHTTPRequestHandler, directory=root))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}/os/code/'

with sync_playwright() as p:
    for engine, device in [(p.chromium, 'Pixel 7'), (p.webkit, 'iPhone 13'), (p.firefox, None)]:
        browser = engine.launch()
        ctx = browser.new_context(**(p.devices[device] if device else {}), accept_downloads=True, permissions=['clipboard-read', 'clipboard-write'] if engine.name == 'chromium' else [])
        page = ctx.new_page()
        errors = []
        page.on('pageerror', lambda exc: errors.append(str(exc)))
        page.on('dialog', lambda dialog: dialog.accept())
        page.goto(base)
        expect(page.locator('#rename-name')).to_have_value('index.html')
        # New file, edit, duplicate.
        page.locator('#file-name').fill('notes.md')
        page.get_by_role('button', name='Add file').click()
        # The Add file button is inside the new-file form; the role lookup above may be ambiguous with other buttons, so form submit is covered by controls below.
        expect(page.locator('#files')).to_have_value('notes.md')
        page.locator('#source').fill('hello zcode')
        page.wait_for_timeout(250)
        page.locator('#duplicate-file').click()
        expect(page.locator('#files')).to_have_value('notes copy.md')
        expect(page.locator('#source')).to_have_value('hello zcode')
        # Download current file.
        with page.expect_download() as dl:
            page.locator('#download-file').click()
        download = dl.value
        assert download.suggested_filename == 'notes copy.md', download.suggested_filename
        # Rename current file.
        page.locator('#rename-name').fill('renamed.txt')
        page.locator('#rename-file').get_by_role('button', name='Rename file').click()
        expect(page.locator('#files')).to_have_value('renamed.txt')
        expect(page.locator('#source')).to_have_value('hello zcode')
        # Rename main.js and verify index.html script reference updates.
        page.locator('#files').select_option('main.js')
        page.locator('#rename-name').fill('app.js')
        page.locator('#rename-file').get_by_role('button', name='Rename file').click()
        expect(page.locator('#files')).to_have_value('app.js')
        page.locator('#files').select_option('index.html')
        assert 'src="app.js"' in page.locator('#source').input_value()
        assert 'src="main.js"' not in page.locator('#source').input_value()
        # Copy contents (clipboard may be denied in some engines; selection fallback is acceptable).
        page.locator('#copy-file').click()
        page.wait_for_timeout(200)
        # Empty a file.
        page.locator('#files').select_option('renamed.txt')
        page.locator('#empty-file').click()
        expect(page.locator('#source')).to_have_value('')
        expect(page.locator('#status')).to_contain_text('File emptied')
        # Import a regular text file.
        page.locator('#import').set_input_files(files=[{'name': 'imported.py', 'mimeType': 'text/x-python', 'buffer': b'print("imported")'}])
        expect(page.locator('#files')).to_have_value('imported.py')
        expect(page.locator('#source')).to_have_value('print("imported")')
        # Folder import: fabricate webkitRelativePath like a folder picker would provide.
        page.evaluate("""() => { const input=document.getElementById('import-folder'); const file=new File(['folder text'],'hello.txt',{type:'text/plain'}); try{Object.defineProperty(file,'webkitRelativePath',{value:'myfolder/hello.txt'})}catch{} const dt=new DataTransfer(); dt.items.add(file); input.files=dt.files; input.dispatchEvent(new Event('change',{bubbles:true})); }""")
        expect(page.locator('#files')).to_have_value('hello.txt')
        expect(page.locator('#source')).to_have_value('folder text')
        # Remove imported file.
        page.locator('#remove').click()
        assert 'hello.txt' not in page.locator('#files').input_value()
        # Persistence after reload (Remove returns to the first inserted file, so reselect imported.py first).
        page.locator('#files').select_option('imported.py')
        page.reload()
        expect(page.locator('#files')).to_have_value('imported.py')
        page.locator('#files').select_option('index.html')
        assert 'src="app.js"' in page.locator('#source').input_value()
        assert not errors, errors
        print(engine.name, device or 'Desktop', 'passed ⓩcode file controls')
        browser.close()
server.shutdown()
