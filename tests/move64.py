"""Run with python tests/city_browser.py URL after installing Playwright and Chromium."""
import shutil
import sys
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8134/taipei.html'
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path=shutil.which('chromium'),
        args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(ignore_https_errors=True,has_touch=True,viewport={'width':780,'height':430})
    errors=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.add_init_script('window.requestAnimationFrame=cb=>window.pendingFrame=cb')
    page.goto(url)
    page.wait_for_function("window.pendingFrame&&!document.getElementById('start').disabled",
                           polling=120,timeout=90000)
    page.locator('#start').tap()
    evaluate=page.evaluate
    print(evaluate("document.querySelector('.brand').innerText"))
    evaluate("for(let i=0;i<8;i++)update(.04);statusBar()")
    E=evaluate
    page.keyboard.press('z')
    assert E("motion64.pose==='crouch'")
    E("for(let i=0;i<10;i++)update(.04);render(.04)")
    page.keyboard.press('x')
    assert E("motion64.pose==='sit'")
    E("for(let i=0;i<10;i++)update(.04);render(.04);keys.KeyW=true;update(.04);keys.KeyW=false")
    assert E("!motion64.pose")
    print('poses pass')
    print(E("""()=>{
      for(const list of TW.grid.values())for(const o of list)if(o.k===12){
       let pt;segments(o,(a,b,c,d)=>{if(!pt&&water64((a+c)/2,(b+d)/2))pt=[(a+c)/2,(b+d)/2]});
       if(pt){[px,pz]=pt;update(.04);render(.04);return [pt,motion64.swim,gl.getError()]}
      }
    }"""))
    assert E('motion64.swim')
    assert E("upper=true;!water64(px,pz)")
    vault=E("""()=>{
     upper=false;reset64();py=vy=onFoot21=0;
     for(const p of posts21)if(p.kind==='barrier'||p.kind==='bin'){
      px=p.x;pz=p.z+p.r+.45;yaw=0;
      if(walkBlocked21(px,pz)||!try64())continue;
      for(let i=0;i<28;i++){update(.04);if(i===9)render(.04)}
      return [p.kind,pz-p.z,py,gl.getError()]
     }
    }""")
    print(vault)
    assert vault and vault[1]<0 and vault[2:]==[0,0]
    assert E("!motion64.vault&&py===0&&gl.getError()===0")
    assert not errors,errors
    print('PASS')
