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
    session=page.context.new_cdp_session(page)
    rect=page.locator('#jump').bounding_box()
    x,y=rect['x']+rect['width']/2,rect['y']+rect['height']/2
    for dy,pose in [(-32,'sit'),(32,'crouch'),(32,'')]:
        for event,points in [('touchStart',[dict(x=x,y=y)]),('touchMove',[dict(x=x,y=y+dy)]),('touchEnd',[])]:
            session.send('Input.dispatchTouchEvent',{'type':event,'touchPoints':points})
        page.wait_for_timeout(120)
        print(E('motion64.pose'))
        assert E('motion64.pose')==pose
    page.locator('#jump').tap()
    assert E('vy>0')
    print('touch passed')
    result=E("""()=>{
     upper=false;reset64();py=vy=onFoot21=0;
     for(const p of posts21)if(p.kind==='barrier'){
      px=p.x;pz=p.z+p.r+.45;yaw=0;
      if(walkBlocked21(px,pz))continue;
      jump();if(!motion64.vault){py=vy=0;continue}
      for(let i=0;i<24;i++)update(.04);
      return [p.kind,pz-p.z,py,gl.getError()]
     }
    }""")
    print(result)
    assert result and result[1]<-1 and result[2:]==[0,0]
    assert not errors,errors
