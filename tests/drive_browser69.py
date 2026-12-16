"""Local integration test: hold reverse from forward motion in real game physics."""
import os
import sys
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8143/taipei.html'
with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH', '/usr/bin/chromium'),
        args=['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
    page = b.new_page(viewport={'width': 1024, 'height': 720})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script('window.requestAnimationFrame=cb=>window.pendingFrame=cb')
    page.goto(url, wait_until='domcontentloaded')
    page.wait_for_function("window.pendingFrame && !$('start').disabled", timeout=95000)
    page.locator('#start').click()
    result = page.evaluate("""() => {
      board(cars[0]); drive.speed=3;
      const speeds=[];
      for(let i=0;i<45;i++){
        advanceCar(drive,-1,0,.02);
        speeds.push([+drive.speed.toFixed(4),drive.braking]);
      }
      return {speeds, reset: (reset(),!drive)};
    }""")
    speeds = result['speeds']
    zeros = [i for i, (s, _) in enumerate(speeds) if s == 0]
    negative = next(i for i, (s, _) in enumerate(speeds) if s < 0)
    assert 0 < speeds[0][0] < 3 and speeds[0][1], speeds
    assert zeros and negative - zeros[0] >= 10, speeds
    assert all(brake for speed, brake in speeds[zeros[0]:negative] if speed == 0), speeds
    assert result['reset'] and not errors, errors
    print(f'PASS: player brakes, stops for {(negative-zeros[0])*.02:.2f}s, then reverses; reset clears drive')
    b.close()
