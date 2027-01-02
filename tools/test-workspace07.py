# SUPERSEDED historical test — kept for reference only.
# It asserts the old workspace-home card counts (14/20) and inline apps from
# that era; the current build has a 32-card workspace. Use
# tools/test-workspace09.py (current successor, plus test-ai-page.py,
# test-ai-thinking.py, test-store-downloads.py and
# test-zcode-file-controls.py) for verification. Do not run this file
# against the current build expecting a pass.
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import functools, threading
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(SimpleHTTPRequestHandler,directory=root))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/os/workspace/'
with sync_playwright() as p:
 for engine,device in [(p.chromium,'Pixel 7'),(p.webkit,'iPhone 13'),(p.firefox,None)]:
  browser=engine.launch(); ctx=browser.new_context(**(p.devices[device] if device else {})); page=ctx.new_page(); errors=[];page.on('pageerror',lambda exc:errors.append(str(exc)));page.goto(base)
  expect(page.locator('.card')).to_have_count(20)
  page.get_by_label('Find an app or website').fill('desktop');expect(page.locator('.card')).to_have_count(1);page.get_by_label('Find an app or website').fill('')
  for anchor in page.locator('.card a').all():
   url=anchor.get_attribute('href'); assert ctx.request.get(url).ok,url
  page.get_by_role('button',name='Pin Notes').click();page.get_by_role('button',name='Pinned',exact=True).click();expect(page.locator('.card')).to_have_count(1);page.get_by_role('button',name='Open Notes').click();page.get_by_label('Scratchpad').fill('Offline note');page.get_by_role('button',name='All apps').click();page.get_by_role('button',name='All',exact=True).click();page.get_by_role('button',name='Open Task list').click();page.get_by_label('New task').fill('Review ⓩOS');page.get_by_role('button',name='Add task').click();page.get_by_role('checkbox',name='Review ⓩOS').check();page.get_by_role('button',name='All apps').click();page.get_by_role('button',name='Open Calculator').click();page.get_by_label('Expression').fill('-2^2 + 2^3^2 / 4');page.get_by_role('button',name='Calculate').click();expect(page.locator('#calcOut')).to_have_text('124');page.get_by_label('Expression').fill('1 / 0');page.get_by_role('button',name='Calculate').click();expect(page.locator('#calcOut')).to_have_text('No finite result');page.get_by_label('Expression').fill('<script>');page.get_by_role('button',name='Calculate').click();expect(page.locator('#calcOut')).to_have_text('Enter a number or expression');page.get_by_role('button',name='All apps').click();page.get_by_role('button',name='Open Unit converter').click();page.get_by_label('Value',exact=True).fill('1');page.get_by_label('To',exact=True).select_option(label='Feet');page.get_by_role('button',name='Convert',exact=True).click();expect(page.locator('#toolBody output')).to_contain_text('3.280839895');page.get_by_role('button',name='All apps').click();page.get_by_role('button',name='Open Text counter').click();page.get_by_label('Text to count').fill('hello world\nthird');expect(page.locator('#toolBody output')).to_have_text('3 words · 17 characters · 2 lines');page.get_by_role('button',name='All apps').click();page.get_by_role('button',name='Open Flashcards').click();page.get_by_label('Question').fill('One?');page.get_by_label('Answer').fill('Two!');page.get_by_role('button',name='Add card').click();page.get_by_text('One?',exact=True).click();expect(page.get_by_text('Two!',exact=True)).to_be_visible();page.get_by_role('button',name='All apps').click();page.get_by_role('button',name='Open World clocks').click();expect(page.get_by_text('Tokyo —',exact=False)).to_be_visible();page.get_by_role('button',name='All apps').click();page.get_by_role('button',name='Open Focus timer').click();page.get_by_role('button',name='Start timer').click();expect(page.locator('#toolBody output')).to_contain_text('remaining');page.get_by_role('button',name='All apps').click();page.get_by_role('button',name='Open Sketch pad').click();expect(page.get_by_label('Drawing canvas')).to_be_visible();page.get_by_role('button',name='Clear drawing').click();page.get_by_role('button',name='All apps').click();page.get_by_role('button',name='Light mode').click();assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
  page.wait_for_function('!!navigator.serviceWorker.controller'); ctx.set_offline(True);page.reload();expect(page.get_by_role('button',name='Dark mode')).to_be_visible();page.get_by_role('button',name='Open Notes').click();expect(page.get_by_label('Scratchpad')).to_have_value('Offline note');page.get_by_role('button',name='All apps').click();page.get_by_role('button',name='Open Task list').click();expect(page.get_by_role('checkbox',name='Review ⓩOS')).to_be_checked();assert not errors,errors
  print(engine.name,device or 'Desktop','passed links, filters, pins, notes, tasks, calculations, theme and offline reload')
  browser.close()
server.shutdown()
