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
    E("window.start66=[px,pz];$('map').click()")
    page.locator('#nav66').select_option('1')
    E("guide66()")
    page.wait_for_function("nav66.path.length>1||nav66.failed||!nav66.pending",polling=100,timeout=30000)
    print(E("[nav66.path.length,nav66.failed,nav66.goal,nav66.from]"))
    assert E('nav66.path.length>1&&px===start66[0]&&pz===start66[1]')
    E('minimap();viewAtlas();guide66()')
    E('window.old66=JSON.stringify(nav66.path);const [x66,z66]=nav66.path[Math.floor(nav66.path.length/2)];town41.incident={x:x66,z:z66,phase:"現場處理",work:0,units:[]};guide66()')
    page.wait_for_function('!nav66.pending',polling=100)
    assert E("nav66.path.length>1&&JSON.stringify(nav66.path)!==old66")
    E('town41.incident=null')
    for i in range(12):
        E(f'nav66.goal=[TW.stops[{i}].x,TW.stops[{i}].z,TW.pins[{i}][0]];path66(nav66.goal)')
        page.wait_for_function('!nav66.pending',polling=100)
        print(E("[nav66.goal[2],nav66.path.length]"))
        assert E("nav66.path.length>0")

    E("$('map').click()")
    page.locator('#nav66').select_option('park')
    E('guide66()')
    page.wait_for_function('!nav66.pending',polling=100)
    print(E("[nav66.path.length,bays66().map(b=>b.free)]"))
    assert E("bays66().length===6&&nav66.goal[2]==='信義停車場'")
    assert E("""()=>{const [x,z]=nav66.goal;cars.push({x,z,model:0});nav66.check=0;guide66();cars.pop();return nav66.goal[0]!==x||nav66.goal[1]!==z}""")
    E("[px,pz]=nav66.goal;guide66()")
    assert E("!nav66.goal")
    assert not errors,errors
    print("PASS navigation, parking, arrival")
