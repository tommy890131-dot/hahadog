"""Desktop key, touch, render and exit regression for the cockpit."""
import os
import sys
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8138/taipei.html"
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH", "/usr/bin/chromium"),
        args=["--no-sandbox", "--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
    page = browser.new_page(viewport={"width": 1024, "height": 720}, has_touch=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script("window.requestAnimationFrame = cb => window.pendingFrame = cb")
    page.goto(url, wait_until="domcontentloaded", timeout=60000)
    page.wait_for_function("window.pendingFrame && !$('start').disabled", timeout=100000)
    page.locator("#start").click()
    view = page.locator("#view")
    assert not view.is_visible()
    for i, kind in enumerate(("sport", "bus", "suv")):
        idx = page.evaluate("(kind) => cars.findIndex(c=>specs[c.model].kind===kind)", kind)
        assert idx >= 0, kind
        page.evaluate("i=>board(cars[i])", idx)
        assert view.is_visible() and view.get_attribute("aria-pressed") == "false"
        page.keyboard.press("c")
        assert view.get_attribute("aria-pressed") == "true"
        frame = page.evaluate("""() => {
            render(.016);
            const [x,y,z]=camera;
            return [Math.hypot(x-drive.x,z-drive.z),y,gl.getError()];
        }""")
        assert frame[0] < 4.7 and frame[2] == 0, (kind, frame)
        if len(sys.argv)>2:
            page.locator("#game").screenshot(path=f"{sys.argv[2]}-{kind}.png",timeout=15000)
        assert page.evaluate("look35(38,10); peek > 0 && cabPitch < 0")
        page.keyboard.press("c")
        assert view.get_attribute("aria-pressed") == "false"
    for w,h in ((320,568),(390,844),(568,320),(780,430)):
        page.set_viewport_size({"width":w,"height":h})
        point = view.bounding_box()
        assert point and page.evaluate("""() => {
            const a=$('view').getBoundingClientRect();
            return document.elementFromPoint(a.x+a.width/2,a.y+a.height/2)===$('view');
        }"""), (w,h,point)
        view.tap()
        assert view.get_attribute("aria-pressed") == "true", (w,h)
        view.tap()
        assert view.get_attribute("aria-pressed") == "false"
    view.tap()
    page.evaluate("reset()")
    assert not view.is_visible() and page.evaluate("cockpit === false")
    page.evaluate("board(bike)")
    assert not view.is_visible()
    page.keyboard.press("c")
    assert page.evaluate("cockpit === false")
    assert not errors, errors
    print("PASS: sport/SUV/bus WebGL frames; C; 4 touch viewports; reset; scooter disabled")
    browser.close()
