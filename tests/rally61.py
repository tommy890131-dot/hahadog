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

 E('px=1500');F('px=1500')
 E("$('joinTeam').click()");check(p,'inTeam()')
 F("$('joinTeam').click()");check(p,"!$('goTeam').disabled")
 E("$('rally61').click()");check(q,"rally61()&&$('goTeam').disabled")
 E('[px,pz]=team.point');check(q,'team.assembled.length===1')
 assert F("objectivePoint()[0]===1623")
 F('[px,pz]=team.point');check(p,"!$('goTeam').disabled")
 F('px+=20');check(p,"$('goTeam').disabled")
 E('disconnectRoom()');check(q,"team.captain===selfID && !$('rally61').hidden")
 E(f"joinRoom('{key}')");check(p,'joined&&others.size===1')
 E("$('joinTeam').click()");check(p,"rally61()")
 E('[px,pz]=team.point');F('[px,pz]=team.point');check(q,"!$('goTeam').disabled")
 F("$('goTeam').click()");check(p,'onRun()');check(q,'onRun()')
 print('PASS rally, distance, handover, rejoin and start')
 E('disconnectRoom()');F('disconnectRoom()')
