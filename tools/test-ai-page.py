from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import functools, threading
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(SimpleHTTPRequestHandler, directory=root))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}/os/workspace/'

def send_chat(page, text):
    page.locator('#ai-chat-input').fill(text)
    page.locator('#ai-chat-form button[type="submit"]').click()

def last_ai(page):
    return page.locator('#ai-chat-log .chat-msg.ai').last

def no_overflow(page):
    assert page.evaluate('document.documentElement.scrollWidth > window.innerWidth') == False

with sync_playwright() as p:
    for engine, device in [(p.chromium, 'Pixel 7'), (p.webkit, 'iPhone 13'), (p.firefox, None)]:
        browser = engine.launch()
        ctx = browser.new_context(**(p.devices[device] if device else {}), accept_downloads=True)
        page = ctx.new_page(); errors = []
        page.on('pageerror', lambda exc: errors.append(str(exc)))
        page.on('dialog', lambda dialog: dialog.accept())

        # Separate whole ⓩTECHNOLOGIES AI page.
        page.goto(base + 'ai/')
        expect(page.get_by_role('heading', name='Ask anything. I\u2019ll think it through with you.')).to_be_visible()
        expect(page.locator('#ai-chat-log')).to_contain_text('separate whole page')
        send_chat(page, 'My name is Sam')
        expect(last_ai(page)).to_contain_text('Sam', timeout=10000)
        send_chat(page, 'What is 15% of 200?')
        expect(last_ai(page)).to_contain_text('= 30', timeout=10000)
        send_chat(page, "What's my name?")
        expect(last_ai(page)).to_contain_text('Sam', timeout=10000)
        # Maths with words, stats, discounts, conversions, dates.
        send_chat(page, 'What is the mean of 4, 8 and 15?')
        expect(last_ai(page)).to_contain_text('= 9', timeout=10000)
        send_chat(page, '20% off \u00a345 \u2014 what do I pay?')
        expect(last_ai(page)).to_contain_text('36', timeout=10000)
        send_chat(page, 'How many miles is 10 kilometres?')
        expect(last_ai(page)).to_contain_text('6.21', timeout=10000)
        send_chat(page, 'How many pounds is 5 kilograms?')
        expect(last_ai(page)).to_contain_text('11.02', timeout=10000)
        send_chat(page, 'What day is 2027-02-03?')
        expect(last_ai(page)).to_contain_text('Wednesday', timeout=10000)
        # Explanations, simple mode, typo tolerance, follow-ups.
        send_chat(page, 'Explain gravity simply')
        expect(last_ai(page)).to_contain_text('pull', timeout=10000)
        send_chat(page, 'Explain photosynthsis')
        expect(last_ai(page)).to_contain_text('sunlight', timeout=10000)
        send_chat(page, 'make it shorter')
        expect(last_ai(page)).to_contain_text('Photosynthesis', timeout=10000)
        # Understanding: compare, quiz, phrasebook, teaching memory.
        send_chat(page, "What's the difference between weather and climate?")
        expect(last_ai(page)).to_contain_text('Weather is what the air is doing', timeout=10000)
        send_chat(page, 'Quiz me on gravity')
        expect(last_ai(page)).to_contain_text('true or false', timeout=10000)
        send_chat(page, 'Hello in French')
        expect(last_ai(page)).to_contain_text('Bonjour', timeout=10000)
        send_chat(page, 'Remember that my test is on Friday')
        expect(last_ai(page)).to_contain_text('remember', timeout=10000)
        expect(page.locator('#memory-list')).to_contain_text('Friday')
        send_chat(page, 'What do you remember?')
        expect(last_ai(page)).to_contain_text('Friday', timeout=10000)
        # Suggestion chip sends a real question.
        page.get_by_role('button', name='What is 20% of 85?').click()
        expect(last_ai(page)).to_contain_text('= 17', timeout=10000)
        # Paste-and-understand tools land in the chat.
        page.locator('#paste-input').fill('Trip on 2027-02-03 at 10:30. Tickets cost \u00a325. Bring a coat because it may rain. Pack snacks for the train journey.')
        page.locator('[data-tool="extract"]').click()
        expect(last_ai(page)).to_contain_text('2027-02-03', timeout=10000)
        page.locator('[data-tool="summarize"]').click()
        expect(last_ai(page)).to_contain_text('Trip', timeout=10000)
        page.locator('[data-tool="safety"]').click()
        expect(last_ai(page)).to_contain_text('red flag', timeout=10000)
        no_overflow(page)

        # Smarter brain v2: capitals, fractions, algebra, date gaps, examples, graded quizzes, memory forget, corrections, elements, conversions, email drafts.
        send_chat(page, 'What is the capital of France?')
        expect(last_ai(page)).to_contain_text('Paris', timeout=10000)
        send_chat(page, 'What is 3/4 + 1/2?')
        expect(last_ai(page)).to_contain_text('5/4', timeout=10000)
        send_chat(page, 'Solve 2x + 3 = 11')
        expect(last_ai(page)).to_contain_text('x = 4', timeout=10000)
        send_chat(page, 'How many days between 2027-01-01 and 2027-02-03?')
        expect(last_ai(page)).to_contain_text('33 days', timeout=10000)
        send_chat(page, 'Explain gravity simply')
        expect(last_ai(page)).to_contain_text('pull', timeout=10000)
        send_chat(page, 'Give me an example')
        expect(last_ai(page)).to_contain_text('Example for gravity', timeout=10000)
        send_chat(page, 'Quiz me on the Moon')
        expect(last_ai(page)).to_contain_text('true or false', timeout=10000)
        send_chat(page, 'False')
        expect(last_ai(page)).to_contain_text('Correct', timeout=10000)
        send_chat(page, 'How many stone is 70 kilograms?')
        expect(last_ai(page)).to_contain_text('11.02', timeout=10000)
        send_chat(page, 'What is the symbol for gold?')
        expect(last_ai(page)).to_contain_text('Au', timeout=10000)
        send_chat(page, 'Correct this sentence: me and him dont have a apple')
        expect(last_ai(page)).to_contain_text("don't have an apple", timeout=10000)
        send_chat(page, 'Write an email to my teacher saying I was ill yesterday and ask for more time for my homework')
        expect(last_ai(page)).to_contain_text('Subject:', timeout=10000)
        expect(last_ai(page)).to_contain_text('homework', timeout=10000)
        send_chat(page, 'Remember that my test is on Friday')
        expect(last_ai(page)).to_contain_text('remember', timeout=10000)
        send_chat(page, 'Forget that my test is on Friday')
        expect(last_ai(page)).to_contain_text('forgotten', timeout=10000)
        send_chat(page, 'What do you remember?')
        expect(last_ai(page)).not_to_contain_text('test is on Friday', timeout=10000)
        # OS-edition chrome: glowing Start taskbar, Start+Store split panel, Task View floating windows.
        expect(page.locator('#ai-start-btn')).to_be_visible()
        page.locator('#ai-start-btn').click()
        expect(page.locator('#ai-start-panel')).to_be_visible()
        expect(page.locator('#ai-start-panel')).to_contain_text('Store')
        page.locator('#ai-start-btn').click()
        expect(page.locator('#ai-start-panel')).to_be_hidden()
        page.locator('#ai-tv-btn').click()
        expect(page.locator('#ai-taskview')).to_be_visible()
        page.locator('[data-tv-jump="win-chat"]').click()
        expect(page.locator('#ai-taskview')).to_be_hidden()
        no_overflow(page)

        # Older companion page still works, links to the separate page, shares upgrades.
        page.goto(base + 'apps/assistant.html')
        expect(page.get_by_role('link', name='Open the separate \u24e9TECHNOLOGIES AI page')).to_be_visible()
        send_chat(page, 'Explain gravty simply')
        expect(last_ai(page)).to_contain_text('pulls', timeout=10000)
        send_chat(page, 'How many miles is 10 kilometres?')
        expect(last_ai(page)).to_contain_text('6.21', timeout=10000)
        send_chat(page, 'Remember that my favourite game is Dot Dash')
        expect(last_ai(page)).to_contain_text('remember', timeout=10000)
        send_chat(page, 'What do you remember?')
        expect(last_ai(page)).to_contain_text('Dot Dash', timeout=10000)
        no_overflow(page)

        # Workspace home tile opens the separate page.
        page.goto(base)
        page.get_by_role('searchbox', name='Find an app or website').fill('\u24e9TECHNOLOGIES AI')
        with page.expect_popup() as popup_info:
            page.get_by_role('link', name='Open \u24e9TECHNOLOGIES AI').click()
        popup = popup_info.value
        popup.wait_for_load_state(timeout=10000)
        assert '/ai/' in popup.url, popup.url
        expect(popup.get_by_role('heading', name='Ask anything. I\u2019ll think it through with you.')).to_be_visible()
        no_overflow(popup)
        assert not errors, errors
        print(engine.name, device or 'Desktop', 'passed separate ⓩTECHNOLOGIES AI page, shared upgrades and workspace link checks')
        browser.close()
server.shutdown()
