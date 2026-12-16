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
    assert evaluate("""()=>{
      const car=cars[0],initial=cash;
      for(let i=0;i<2;i++){
        startWork('air60');
        if(contract!==tasks.air60||contract.points.length!==4||drive!==car)return 'start';
        if(i)contract.deadline=elapsed-1;
        for(const [x,z] of contract.points){
          px=car.x=x;pz=car.z=z;car.speed=0;serviceStop(1.61)
        }
        if(contract||cash!==initial+(i?3800:2200))return 'pay';
        drive=null
      }
      return true
    }""") is True
    print('airport pay / overtime passed')
    assert evaluate("""()=>{
      const old=cash;
      progress60.jobs=5;openLife();$('career60').open=true;
      $('claim60').click();$('claim60').click();
      $('life').close();
      if(cash!==old+500)return false;
      life43.food=24;ledger56.snacks=2;homeOwned=true;
      enterHome();render(.016);rest42();
      const cook=[...$('talk42').querySelectorAll('button')].find(b=>b.textContent.includes('料理'));
      cook.click();exitFlat();
      return life43.food===100&&ledger56.snacks===0&&progress60.meals===1&&gl.getError()===0
    }""")
    assert evaluate("""()=>{
      progress60.claimed=progress60.meals=0;loadProfile();
      if(progress60.claimed!==1||progress60.meals!==1)return false;
      for(let i=0;i<360;i++)adapt60(44);
      if(scale60.factor!==.7)return false;
      for(let i=0;i<1200;i++)adapt60(16);
      return scale60.factor===1
    }""")
    assert not errors, errors
    print('career, kitchen, resolution passed')
