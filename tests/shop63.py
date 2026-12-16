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
    def click(label):
        page.locator('#talk42 button').filter(has_text=label).first.tap(timeout=4000)
    E("cash=8000;openLife()")
    page.locator('#go42').tap()
    click('雲隅咖啡')
    assert E('room42===3')
    E('for(let i=0;i<24;i++)walkFlat(0,1,.04);render(.016);act()')
    click('接一張')
    drink=page.locator('#talk42 h2').inner_text()
    click('抹茶' if '抹茶' in drink else '濃縮咖啡')
    click('鮮奶' if '拿鐵' in drink else '熱水')
    assert E('cash===8080')
    E('act()')
    click('購置店面');click('確認購買')
    click('升級咖啡機');click('補貨')
    assert E('cash===1880&&cafe63.stock===8')
    click('返回')
    E('for(let i=0;i<32;i++)walkFlat(1,0,.04);for(let i=0;i<30;i++)walkFlat(0,1,.04);render(.016)')
    assert E("zone63()==='窗景'&&gl.getError()===0")
    E("act()");click('回到入口')
    E("exitFlat();contract=tasks.courier;drive=contract.vehicle;drive.speed=0;stepNo=1;[px,pz]=contract.points[1];serviceStop(1.7);drive=null;cafe63.stock=0;loadProfile()")
    assert E('cafe63.stock===7&&cafe63.till===240&&cafe63.sold===1')
    E("room42=3;enterHome();roomZ=0;act()")
    click('提領')
    assert E('cafe63.till===0&&cash===2770')
    assert not errors,errors
    print('PASS cafe, counter, order, upgrade, inventory, window, reload, earnings')
