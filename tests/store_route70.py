"""Continuous Xinyi curb approach, brake, exit, walk and check in (keyboard/touch)."""
import os
import sys
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8150/taipei.html'
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH', '/usr/bin/chromium'),
        args=['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
    for touch in (False, True):
        page = browser.new_page(viewport={'width': 390 if touch else 1024, 'height': 844 if touch else 720},
                                has_touch=touch, is_mobile=touch)
        errors = []
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.add_init_script('window.requestAnimationFrame=cb=>window.pendingFrame=cb')
        page.goto(URL, wait_until='domcontentloaded')
        page.wait_for_function("window.pendingFrame && !$('start').disabled", timeout=95000)
        page.locator('#start').click()
        initial_cash = page.evaluate("""() => {
            const p=sites39[0], c=Math.cos(p.a),s=Math.sin(p.a),u=-13,v=14.7;
            window.localAt70=(x=px,z=pz)=>[(x-p.x)*c-(z-p.z)*s,(x-p.x)*s+(z-p.z)*c];
            window.tick70=(n=1)=>{while(n--)update(.02)};
            board(Object.assign(cars[0],{x:p.x+u*c+v*s,z:p.z-u*s+v*c,a:Math.PI/2-p.a}));
            return cash;
        }""")
        def press(selector):
            control = page.locator(selector)
            (control.tap if touch else control.click)()
        def hold(selector, direction=None):
            r = page.locator(selector).bounding_box()
            assert r, selector
            x, y = r['x']+r['width']/2, r['y']+r['height']/2
            if direction:
                x += direction*r['width']*.32
            cdp.send('Input.dispatchTouchEvent', {'type':'touchStart', 'touchPoints':[{'x':x,'y':y}]})
        def release():
            cdp.send('Input.dispatchTouchEvent', {'type':'touchEnd', 'touchPoints':[]})
        if touch:
            cdp = page.context.new_cdp_session(page)
            hold('#run')
        else:
            page.keyboard.down('w')
        approach = page.evaluate("""() => {
            for(let i=0;i<280&&localAt70()[0]<-7.6;i++)tick70();
            return [...localAt70(),drive.speed,mission,keys.KeyW,drive.damage,drive.grip40];
        }""")
        assert -7.6 <= approach[0] <= -7.35 and approach[2] > 1 and approach[3] == 0, approach
        if touch:
            release()
            hold('#jump')
        else:
            page.keyboard.up('w')
            page.keyboard.down('Space')
        stopped = page.evaluate("""() => {
            for(let i=0;i<200&&Math.abs(drive.speed)>.08;i++)tick70();
            return [...localAt70(),drive.speed];
        }""")
        if touch:
            release()
            press('#action')
        else:
            page.keyboard.up('Space')
            page.keyboard.press('e')
        assert -6.3 < stopped[0] < -2.4 and abs(stopped[2]) <= .08, stopped
        assert page.evaluate('!drive')
        page.evaluate("tick70(50)")
        exited = page.evaluate('localAt70()')
        assert exited[1] > 7.3 and not page.evaluate('canCheckIn69()'), exited
        if touch:
            hold('#stick', -1)
        else:
            page.keyboard.down('a')
        door = page.evaluate("""() => {
            for(let i=0;i<200&&!canCheckIn69();i++)tick70();
            return [...localAt70(),canCheckIn69()];
        }""")
        if touch:
            release()
            press('#action')
        else:
            page.keyboard.up('a')
            page.keyboard.press('e')
        assert door[2], [exited, stopped, door]
        checkin = page.get_by_role('button', name='島嶼便利店報到 · 領取 NT$500')
        (checkin.tap if touch else checkin.click)()
        assert page.evaluate('[mission,cash,read62(profileKey).mission]') == [1, initial_cash+500, 1]
        if touch:
            press('.mission')
        else:
            page.keyboard.press('j')
        assert not page.locator('#intro69').is_visible()
        press('#dismiss')
        if touch:
            press('#action')
        else:
            page.keyboard.press('e')
        shop = page.get_by_role('button', name='1F　島嶼便利店', exact=True)
        (shop.tap if touch else shop.click)()
        assert page.evaluate('insideFlat && room42===0')
        assert not errors, errors
        print('PASS', 'touch' if touch else 'keyboard', 'continuous drive–brake–exit–walk–check-in', stopped, door)
        page.close()
    browser.close()
