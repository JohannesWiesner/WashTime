"""Run against the same project subpath as GitHub Pages."""
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
handler = partial(SimpleHTTPRequestHandler, directory=root.parent)
server = ThreadingHTTPServer(('127.0.0.1', 0), handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
(root / 'docs').mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    context = browser.new_context(viewport={'width': 390, 'height': 844},
                                  timezone_id='Europe/Berlin', locale='en-US', color_scheme='light')
    page = context.new_page()
    page.clock.set_fixed_time('2026-12-28T05:50:00Z')
    page.goto(f'http://127.0.0.1:{server.server_port}/{root.name}/')
    page.wait_for_selector('#chips button')
    page.evaluate('navigator.serviceWorker.ready.then(()=>true)')
    assert page.inner_text('#result') == '01:00 h'
    assert '08:20' in page.inner_text('#plan')
    page.screenshot(path=root/'docs/home.png', full_page=True)
    page.click('#edit')
    page.screenshot(path=root/'docs/settings.png')
    page.locator('.hint').first.click()
    assert page.locator('#mode').is_visible()
    page.keyboard.press('Escape')
    page.select_option('#language', 'de')
    page.reload()
    assert page.inner_text('#chips') == 'Baumwolle 40 °C'
    page.click('#plus')
    assert page.inner_text('#result') == '01:30 h'
    page.click('#minus')
    page.click('#auto')
    page.click('#edit')
    page.locator('button.save').click()
    page.select_option('#language', 'en')
    page.emulate_media(color_scheme='dark')
    page.screenshot(path=root/'docs/dark.png', full_page=True)
    context.set_offline(True)
    page.reload()
    assert 'Cotton' in page.inner_text('#chips')
    browser.close()
server.shutdown()
