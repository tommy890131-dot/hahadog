from playwright.sync_api import sync_playwright
import sys
url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8124/taipei.html'
with sync_playwright() as w:
 def tap(p,i):
  pos=p.evaluate("""i=>{let r=document.querySelector(i.includes(':')?i:'#'+i).getBoundingClientRect();if(!r.width)throw Error(i+' hidden');return [r.x+r.width/2,r.y+r.height/2]}""",i)
  p.touchscreen.tap(*pos)
 def client(link):
  b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
  p=b.new_page(viewport={'width':780,'height':430},has_touch=True,ignore_https_errors=True)
  p.on('pageerror',lambda e:print('ERROR',e))
  p.on('console',lambda e:print(e.text[:180]) if e.type in ('error','warning') else None)
  p.add_init_script('window.requestAnimationFrame=f=>window.tick=f')
  p.goto(link)
  p.wait_for_function("window.tick && !document.getElementById('start').disabled",polling=100,timeout=80000)
  print(p.evaluate("document.querySelector('.brand').innerText"))
  tap(p,'start')
  return p
 def check(p,expr):
  try:p.wait_for_function(expr,polling=150,timeout=30000)
  except:
   print(p.evaluate("[$('stateRoom').textContent,joined,others.size,socket?.readyState]"));raise
 p=client(url);E=p.evaluate
 import base64
 E('for(let i=0;i<6;i++)update(.04);elevation35=.23;weatherTime=11')
 for mode,label in [(1,'day'),(3,'night'),(4,'rain')]:
  E(f'climateMode={mode};face=0;probe=null')
  data,err,signs=E("""()=>{
   weather();for(let j=0;j<5;j++)captureCity();weather();{camera=[px-5*Math.sin(yaw),py+ground(px,pz)+1.8,pz+5*Math.cos(yaw)];render(.04)}
   return [canvas.toDataURL('image/jpeg',.93),gl.getError(),[...TW.cache.values()].flatMap(o=>o.parts).filter(o=>o.id.includes('_blade67_')).length]
  }""")
  print(label,err,signs)
  assert err==0 and signs>0
  open('/tmp/'+label+(sys.argv[2] if len(sys.argv)>2 else '67')+'.jpg','wb').write(base64.b64decode(data.split(',')[1]))
