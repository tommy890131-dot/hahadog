"""First objective cannot be claimed by driving past the store or claimed twice."""
import os
import sys
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8147/taipei.html'
with sync_playwright() as w:
    browser = w.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH', '/usr/bin/chromium'),
        args=['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
    page = browser.new_page(viewport={'width': 1024, 'height': 720})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script('window.requestAnimationFrame=cb=>window.pendingFrame=cb')
    page.goto(url, wait_until='domcontentloaded')
    page.wait_for_function("window.pendingFrame && !$('start').disabled", timeout=95000)
    page.locator('#start').click()
    start = page.evaluate('cash')
    page.evaluate("Object.assign(cars[0],{x:target.x,z:target.z});board(cars[0]);update(.02)")
    assert page.evaluate("[mission,cash]") == [0, start]
    page.keyboard.press('j')
    assert page.locator('#life').is_visible() and not page.locator('#intro69').is_visible()
    page.locator('#dismiss').click()
    page.evaluate("drive=null;setMode();px=target.x;pz=target.z;update(.02)")
    assert page.evaluate("[mission,cash]") == [0, start]
    page.keyboard.press('j')
    page.locator('#intro69').click()
    assert page.evaluate("[mission,cash,read62(profileKey).mission,read62(profileKey).cash]") == [1, start+500, 1, start+500]
    page.keyboard.press('j')
    assert not page.locator('#intro69').is_visible()
    page.evaluate("$('intro69').click()")
    assert page.evaluate("[mission,cash]") == [1, start+500]
    assert not errors, errors
    print('PASS: driving past pays nothing; on-foot check-in pays once and persists')
    browser.close()
