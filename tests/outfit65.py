from playwright.sync_api import sync_playwright
import sys
url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8134/taipei.html'
with sync_playwright() as w:
 def tap(p,i):
  pos=p.evaluate("""i=>{let r=document.querySelector(i.includes(':')?i:'#'+i).getBoundingClientRect();if(!r.width)throw Error(i+' hidden');return [r.x+r.width/2,r.y+r.height/2]}""",i)
  p.touchscreen.tap(*pos)
 def client(link):
  b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
  p=b.new_page(viewport={'width':780,'height':430},has_touch=True,ignore_https_errors=True)
  p.on('pageerror',lambda e:print('ERROR',e.stack))
  p.on('console',lambda e:print(e.text[:180]) if e.type in ('error','warning') else None)
  p.add_init_script('window.requestAnimationFrame=f=>window.tick=f')
  p.goto(link)
  p.wait_for_function("window.tick && !document.getElementById('start').disabled",polling=100,timeout=80000)
  print(p.evaluate("document.querySelector('.brand').innerText"))
  tap(p,'start')
  return p
 def check(p,expr):
  print("check",expr)
  try:p.wait_for_function(expr,polling=150,timeout=55000)
  except:
   print(p.evaluate("[$('stateRoom').textContent,joined,others.size,socket?.readyState,py,rider31,stars,team,px,pz]"));raise
 p=client(url);E=p.evaluate
 E('update(.04)')
 q=client(url);F=q.evaluate
 import secrets
 key=secrets.token_hex(12)
 E(f"joinRoom('{key}')");check(p,'joined');F(f"joinRoom('{key}')")
 check(p,'v49&&joined&&others.size===1');check(q,'joined&&others.size===1')
 check(p,'v52');check(q,'v52')

 def click(label):
  p.locator('#talk42 button').filter(has_text=label).first.tap(timeout=5000)
 E("openLife()");p.locator('#go42').tap()
 def counter():
  E('for(let i=0;i<24;i++)walkFlat(0,1,.04);render(.016);act()')
  assert E('gl.getError()===0')
 click('服飾店');counter();click('背心');click('旅行背包');click('返回')
 E('exitFlat();hall42()');click('理髮店');counter();click('高髮髻');click('返回');E('exitFlat()')
 assert E("kit65.worn===7&&cash===1150")
 E("openLife();for(let i=0;i<11;i++)$('buy56').click();$('life').close();kit65.worn=0;ledger56.snacks=0;loadProfile();equip65(2)")
 assert E("capacity65()===10&&ledger56.snacks===10&&cash===550")
 print("gear and restore passed")
 E("px=1623;pz=1446;onFoot21=0;py=0")
 F("px=1625;pz=1446;window.friend65=()=>[...others.values()][0]")
 check(q,'friend65()?.kit65===7')
 for action,n in [('pose64("crouch")',1),('pose64("sit")',2),("motion64.swim=true",3),("motion64.swim=false;motion64.vault={t:.5};py=1",4),("reset64();py=0",0)]:
  E(action);check(q,f'friend65()?.pose65==={n}')
  assert F("()=>{render(.016);return cache65.size>0&&gl.getError()===0}")
 E("equip65(0)")
 check(q,'friend65()?.kit65===6')
 print('PASS remote poses and gear')
 E("disconnectRoom()");F("disconnectRoom()")
