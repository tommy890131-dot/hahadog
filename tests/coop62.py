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

 check(p,"document.querySelector('#contacts62 button')")
 E("document.querySelector('#contacts62 button').click()")
 assert E('friends62.length===1')
 E('disconnectRoom()')
 E("document.querySelector('#contacts62 button').click()")
 check(p,'joined&&others.size===1')
 for x in [E,F]:
  x("board(cars[0]);window.base62=cash")
 for run in range(2):
  E("$('joinTeam').click()");check(p,'inTeam()')
  F("$('joinTeam').click()");check(p,"!$('goTeam').disabled")
  E("$('goTeam').click()")
  for i in range(4):
   for page in [p,q]:check(page,f"onRun()&&team.stage>={i}")
   for x in [E,F]:x('if(team.stage==='+str(i)+'){[px,pz]=team.point;drive.x=px;drive.z=pz}')
  for page in [p,q]:check(page,'cash-base62==='+str([2400,5000][run]))
 print(E("$('depot62').textContent"))
 assert E("progress60.relay===2")
 E("disconnectRoom();storeProfile();cash+=1;storeProfile();localStorage.setItem(profileKey,'{');loadProfile()")
 assert E("cash===base62+5000&&!!$('recovery62').textContent")
 F("disconnectRoom()")
 print('PASS saved room, rejoin, two runs, dividend, backup')
