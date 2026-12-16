"""Legacy damage and damage earned during play clear on revisit; progression stays."""
import os,sys
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8159/taipei.html'
with sync_playwright() as w:
    game=w.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),
        args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    for touch in ((os.environ['TOUCH']=='1',) if 'TOUCH' in os.environ else (False,True)):
        ctx=game.new_context(viewport={'width':390 if touch else 1024,'height':844 if touch else 720},
                             has_touch=touch,is_mobile=touch)
        ctx.add_init_script("window.requestAnimationFrame=cb=>window.pendingFrame=cb")
        ctx.add_init_script("""(() => {
           if(!localStorage.getItem('formosa.garage.1'))localStorage.setItem('formosa.garage.1',JSON.stringify({
             cash:6340,mission:1,current:6,meters:123,homeOwned:true,
             fleet:[{paint:2,kit:1,damage:65,dent:[1,0]},null,null,null,null,null,
                    {paint:4,kit:3,damage:96,dent:[0,-1]}]
           }));
        })()""")
        errors=[]
        def open_game(page,reload=False):
            if not reload:
                page.on('pageerror',lambda err:errors.append(str(err)))
            if reload:
                page.reload(wait_until='domcontentloaded')
            else:
                page.goto(URL,wait_until='domcontentloaded')
            page.wait_for_function("window.pendingFrame && !$('start').disabled",polling=100,timeout=35000)
            btn=page.locator('#start');(btn.tap if touch else btn.click)()
        def check_clean(page):
            assert page.evaluate("[cars[0].damage,cars[0].dent,fleet[0].damage,fleet[0].dent,fleet[6].damage,fleet[6].dent]")==[0,None,0,None,0,None]
            assert page.evaluate("[cash,mission,current,meters,homeOwned,fleet[0].paint,fleet[0].kit,fleet[6].paint,fleet[6].kit]")==[6340,1,6,123,True,2,1,4,3]
            assert page.evaluate("Math.hypot(cars[0].x-TW.stops[0].x,cars[0].z-TW.stops[0].z)<.1")
        page=ctx.new_page();open_game(page);check_clean(page)
        page.evaluate("damage44(cars[0],38,[0,-1]);document.dispatchEvent(new Event('visibilitychange'));")
        assert page.evaluate("cars[0].damage>0&&read62(profileKey).fleet[6].damage>0")
        open_game(page,reload=True);check_clean(page)
        page.evaluate("damage44(cars[0],37,[1,0])")
        assert page.evaluate("cars[0].damage>0")
        page.close()
        page=ctx.new_page();open_game(page);check_clean(page)
        assert not errors,errors
        print('PASS:', 'emulated touch' if touch else 'desktop', 'legacy and same-session damage clear only on reopening; progression intact',flush=True)
        ctx.close()
    game.close()
