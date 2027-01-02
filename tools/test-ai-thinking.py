from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import functools, threading, io, zipfile
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(SimpleHTTPRequestHandler, directory=root))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}/os/workspace/'
code_base = f'http://127.0.0.1:{server.server_port}/os/code/'
H = chr(60)

def send_chat(page, form_id, input_id, text):
    page.locator('#' + input_id).fill(text)
    page.locator('#' + form_id + ' button[type="submit"]').click()

def last_ai(page, log_id):
    return page.locator('#' + log_id + ' .chat-msg.ai').last

def no_overflow(page):
    assert page.evaluate('document.documentElement.scrollWidth > window.innerWidth') == False

with sync_playwright() as p:
    for engine, device in [(p.chromium, 'Pixel 7'), (p.webkit, 'iPhone 13'), (p.firefox, None)]:
        browser = engine.launch()
        ctx = browser.new_context(**(p.devices[device] if device else {}), accept_downloads=True)
        page = ctx.new_page(); errors = []
        page.on('pageerror', lambda exc: errors.append(str(exc)))
        page.on('dialog', lambda dialog: dialog.accept())

        # ⓩTECHNOLOGIES AI companion: real chat that thinks back.
        page.goto(base + 'apps/assistant.html')
        expect(page.get_by_role('heading', name='ⓩTECHNOLOGIES AI', exact=True)).to_be_visible()
        expect(page.locator('#ai-chat-log')).to_contain_text('Type a message')
        send_chat(page, 'ai-chat-form', 'ai-chat-input', 'My name is Sam')
        expect(last_ai(page, 'ai-chat-log')).to_contain_text('Sam', timeout=10000)
        send_chat(page, 'ai-chat-form', 'ai-chat-input', 'What is 15% of 200?')
        expect(last_ai(page, 'ai-chat-log')).to_contain_text('= 30', timeout=10000)
        send_chat(page, 'ai-chat-form', 'ai-chat-input', "What's my name?")
        expect(last_ai(page, 'ai-chat-log')).to_contain_text('Sam', timeout=10000)
        send_chat(page, 'ai-chat-form', 'ai-chat-input', 'Explain photosynthesis simply')
        expect(last_ai(page, 'ai-chat-log')).to_contain_text('Photosynthesis', timeout=10000)
        send_chat(page, 'ai-chat-form', 'ai-chat-input', 'Make a plan for revising for my science test on Friday')
        expect(last_ai(page, 'ai-chat-log')).to_contain_text('- [ ]', timeout=10000)
        send_chat(page, 'ai-chat-form', 'ai-chat-input', 'Draft a message saying thanks for the homework help')
        expect(last_ai(page, 'ai-chat-log')).to_contain_text('Hi,', timeout=10000)
        send_chat(page, 'ai-chat-form', 'ai-chat-input', 'Is this safe? URGENT your bank account will be locked, confirm your password at https://example.com/login')
        expect(last_ai(page, 'ai-chat-log')).to_contain_text('password', timeout=10000)
        send_chat(page, 'ai-chat-form', 'ai-chat-input', 'Explain quantum tunnelling in banana farming')
        expect(last_ai(page, 'ai-chat-log')).to_contain_text('quantum tunnelling', timeout=10000)
        send_chat(page, 'ai-chat-form', 'ai-chat-input', 'Add a task to buy milk')
        expect(last_ai(page, 'ai-chat-log')).to_contain_text('buy milk', timeout=10000)
        saved_tasks = page.evaluate("JSON.parse(localStorage.getItem('ztech-workspace:tasks') || '[]')")
        assert any('buy milk' in t.get('text', '').lower() for t in saved_tasks), saved_tasks
        # Dropdown tools still work alongside chat.
        page.locator('#ai-input').fill('Trip on 2027-02-03 at 10:30. Tickets cost £25.')
        page.locator('#ai-task').select_option('extract')
        page.get_by_role('button', name='Run ⓩTECHNOLOGIES AI').click()
        assert '2027-02-03' in page.locator('#ai-output').input_value()
        assert '£25' in page.locator('#ai-output').input_value()
        no_overflow(page)

        # ⓩAI builder: chat builds tailored previews and accepts follow-up edits.
        page.goto(base + 'apps/builder.html')
        send_chat(page, 'builder-chat-form', 'builder-chat-input', 'Make a habit tracker app called Daily Wins')
        expect(last_ai(page, 'builder-chat-log')).to_contain_text('Daily Wins', timeout=10000)
        expect(last_ai(page, 'builder-chat-log')).to_contain_text('habit', timeout=10000)
        preview = page.frame_locator('#app-preview')
        expect(preview.get_by_role('heading', name='Daily Wins')).to_be_visible(timeout=10000)
        expect(preview.locator('#z-list')).to_contain_text('Drink water')
        send_chat(page, 'builder-chat-form', 'builder-chat-input', 'Make it green')
        expect(last_ai(page, 'builder-chat-log')).to_contain_text('green', timeout=10000)
        page.wait_for_function("document.querySelector('#app-preview').srcdoc.includes('#15803d')", timeout=10000)
        send_chat(page, 'builder-chat-form', 'builder-chat-input', 'Rename it to My Steps')
        expect(last_ai(page, 'builder-chat-log')).to_contain_text('My Steps', timeout=10000)
        expect(preview.get_by_role('heading', name='My Steps')).to_be_visible(timeout=10000)
        send_chat(page, 'builder-chat-form', 'builder-chat-input', 'Add a timer')
        expect(last_ai(page, 'builder-chat-log')).to_contain_text('timer', timeout=10000)
        expect(preview.locator('button', has_text='Start timer').first).to_be_visible(timeout=10000)
        # Form path still builds tailored kinds.
        page.locator('#idea-input').fill('a quiz about space')
        page.locator('#build-idea-button').click()
        expect(preview.get_by_role('heading', name='Quiz about space')).to_be_visible(timeout=10000)
        expect(preview.locator('body')).to_contain_text('Q1', timeout=10000)
        page.locator('#idea-input').fill('an online shop for shoes')
        page.locator('#build-idea-button').click()
        expect(preview.locator('button', has_text='Add to cart').first).to_be_visible(timeout=10000)
        no_overflow(page)

        # ⓩcode: insert files, insert at cursor, undo, find/replace, open ZIP.
        page.goto(code_base)
        page.locator('#insert-files').set_input_files(files=[{'name': 'hello-insert.txt', 'mimeType': 'text/plain', 'buffer': b'Inserted hello text\n'}])
        expect(page.locator('#source')).to_have_value('Inserted hello text\n', timeout=10000)
        page.locator('#snippet-js').click()
        assert 'Hello from ⓩcode' in page.locator('#source').input_value()
        page.locator('#undo-edit').click()
        assert 'querySelector' not in page.locator('#source').input_value()
        page.locator('#source').fill('colour of the sky\nanother colour here\n')
        page.locator('#find-text').fill('colour')
        page.locator('#replace-text').fill('color')
        page.locator('#replace-all').click()
        expect(page.locator('#find-status')).to_contain_text('Replaced 2')
        assert 'color of the sky' in page.locator('#source').input_value()
        assert 'colour' not in page.locator('#source').input_value()
        page.locator('#undo-edit').click()
        assert 'colour of the sky' in page.locator('#source').input_value()
        page.locator('#find-text').fill('sky')
        page.locator('#find-next').click()
        expect(page.locator('#find-status')).to_contain_text('line 1')
        page.locator('#insert-source').select_option('index.html')
        page.evaluate("() => { const s = document.getElementById('source'); s.focus(); s.setSelectionRange(0, 0); }")
        page.locator('#insert-file').click()
        expect(page.locator('#status')).to_contain_text('Inserted index.html', timeout=10000)
        page.locator('#insert-into-code').set_input_files(files=[{'name': 'snippet-marker.txt', 'mimeType': 'text/plain', 'buffer': b'UPLOADED-SNIPPET-MARKER'}])
        expect(page.locator('#status')).to_contain_text('Inserted snippet-marker.txt', timeout=10000)
        assert 'UPLOADED-SNIPPET-MARKER' in page.locator('#source').input_value()
        zip_buffer = io.BytesIO()
        with zipfile.ZipFile(zip_buffer, 'w') as archive:
            archive.writestr(zipfile.ZipInfo('index.html'), H + 'h1>Zip Project' + H + '/h1>\n', compress_type=zipfile.ZIP_DEFLATED)
            archive.writestr(zipfile.ZipInfo('notes.md'), 'zip note content\n', compress_type=zipfile.ZIP_STORED)
            archive.writestr(zipfile.ZipInfo('main.js'), "console.log('from zip');\n", compress_type=zipfile.ZIP_DEFLATED)
        page.locator('#import-zip').set_input_files(files=[{'name': 'my-project.zip', 'mimeType': 'application/zip', 'buffer': zip_buffer.getvalue()}])
        expect(page.locator('#name')).to_have_value('my project', timeout=15000)
        page.locator('#files').select_option('notes.md')
        expect(page.locator('#source')).to_have_value('zip note content\n', timeout=10000)
        no_overflow(page)
        assert not errors, errors
        print(engine.name, device or 'Desktop', 'passed AI thinking chat, builder chat edits, and ⓩcode insert/find/ZIP checks')
        browser.close()
server.shutdown()
