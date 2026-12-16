"""Run with python tests/city_browser.py URL after installing Playwright and Chromium."""
import shutil
import sys
from playwright.sync_api import sync_playwright

sizes = [(320, 568), (360, 640), (390, 844), (568, 320), (780, 430), (1280, 720)]
url = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8134/taipei.html'
overlap = """()=>{
 const controls = [...document.querySelectorAll('button,#stick,#map')].filter(
   el=>el.offsetWidth && el.offsetHeight && getComputedStyle(el).visibility!=='hidden');
 return controls.flatMap((el,i)=>{
   const a=el.getBoundingClientRect();
   return controls.slice(i+1).flatMap(other=>{
     const b=other.getBoundingClientRect();
     const x=Math.min(a.right,b.right)-Math.max(a.left,b.left);
     const y=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
     return x>6&&y>6?[[el.id,other.id]]:[]
   })
 })
}"""

with sync_playwright() as w:
    browser=w.chromium.launch(executable_path=shutil.which('chromium'),
        args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(has_touch=True,viewport={'width':780,'height':430})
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
    # Pick a real signal, including the start delay when the light changes.
    speeds=evaluate("""()=>{
        const {x,z,u,v,back}=[...poles49.values()][0];
        const car={road:{k:2,start:4},model:1,leg:[x-35*u,z-35*v,x,z],speed:0};
        const phase=phase39(x,z,u,v),d=Math.max(10.1,back+.85)+halfLength(car);
        return [2,17,2,3].map((t,i)=>{
            elapsed=28+28*i+t-phase;
            return signal46(car,x,z,d,8)
        })
    }""")
    assert speeds==[8,0,0,8],speeds
    lamps=evaluate("""() => {
      for(const {x,z,u,v,back} of [...poles49.values()].slice(0,20)){
        const d=Math.max(10.1,back+.85)+halfLength({model:1});
        const phase=phase39(x,z,u,v);
        const c={x:x-d*u,z:z-d*v,a:Math.atan2(u,-v),speed:0,roll:0,model:1,
          road:{k:2,start:4},leg:[x-35*u,z-35*v,x,z]};
        elapsed=56+17-phase;
        for(let f=0;f<8;f++)cityCar33(c,.02);
        const held=[c.speed,c.braking];
        elapsed=84+2-phase;cityCar33(c,.02);
        const firstGreen=[c.speed,c.braking];
        elapsed+=1;cityCar33(c,.02);
        if(c.speed>0)return {held,firstGreen,released:[c.speed,c.braking]};
      }
    }""")
    assert lamps and abs(lamps['held'][0])<1e-6 and lamps['held'][1] is True,lamps
    assert lamps['firstGreen']==[0,True],lamps
    assert lamps['released'][0]>0 and lamps['released'][1] is False,lamps
    evaluate("stars=2;crimeHUD();combat53.tick()")
    page.keyboard.press('2')
    for mode in ('walking','flight'):
        if mode=='flight':
            evaluate("reset();enter37(fleet37.findIndex(x=>x[0]===3));combat53.tick()")
        for width,height in sizes:
            page.set_viewport_size({'width':width,'height':height})
            evaluate('resize();statusBar()')
            pairs=evaluate(overlap)
            assert not pairs,(mode,width,height,pairs)
    evaluate("jet.pitch35=.42;airKeys.I=true;window.dispatchEvent(new Event('blur'))")
    assert not evaluate('airKeys.I')
    evaluate("$('roomPanel').showModal()")
    page.keyboard.press('h')
    assert evaluate('jet.pitch35')==.42
    evaluate("$('roomPanel').close();reset();board(cars[0]);drive.guests=1;reset()")
    assert evaluate('load31(cars[0])')==0
    evaluate("cash=999999950;payday(250);cash=0;loadProfile()")
    assert evaluate('cash')==1000000450
    assert not errors,errors
    print('PASS: signals, controls, input reset, occupants, save round trip')
    browser.close()
