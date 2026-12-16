"""Check the original GT asset in the actual garage, store a local test purchase,
and verify cockpit, steering, and asset groups that make hinged parts independent."""
import os,sys
from pathlib import Path
from base64 import b64decode
from playwright.sync_api import sync_playwright
url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8156/taipei.html'
with sync_playwright() as w:
 browser=w.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),
    args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 page=browser.new_page(viewport={'width':1024,'height':720},has_touch=True)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_init_script("window.requestAnimationFrame=cb=>window.pendingFrame=cb")
 page.goto(url,wait_until='domcontentloaded')
 page.wait_for_function("window.pendingFrame && !$('start').disabled",timeout=95000)
 page.locator('#start').click()
 result=page.evaluate("""() => ['wedge-lod0','wedge-lod1'].map(k=>{
  const a=vehicleAssets[k];return [a.triangles,[...new Set(a.groups.map(p=>p.key))]]
 })""")
 for tris,parts in result:
  assert tris>10000 and {'door_L1','door_R1','hood40','boot40','steering','wheel_FL','wheel_FR','wheel_RL','wheel_RR'}.issubset(parts),(tris,parts)
 assert result[0][0]>result[1][0]
 page.keyboard.press('g')
 before=page.locator('#preview').evaluate("(c)=>c.toDataURL()")
 page.get_by_role('button',name='超跑',exact=True).click()
 assert '楔影 GT' in page.locator('#modelName').inner_text()
 assert page.locator('#preview').evaluate("(c)=>c.toDataURL()")!=before
 page.evaluate("""() => {
   cash=6000;
   const c=cars[0]; const p=sites39[0],a=Math.PI/2-p.a;
   Object.assign(c,{x:p.x-9*Math.cos(p.a)+14.7*Math.sin(p.a),z:p.z+9*Math.sin(p.a)+14.7*Math.cos(p.a),a});
   garageUI();
 }""")
 page.locator('#equip').click()
 assert page.evaluate("[current,cars[0].model,read62(profileKey).current]")==[6,6,6]
 page.evaluate("board(cars[0])")
 page.keyboard.press('c')
 assert page.locator('#view').get_attribute('aria-pressed')=='true'
 page.locator('#view').tap()
 page.keyboard.down('w')
 page.keyboard.down('d')
 steer=page.evaluate("""() => {
   for(let i=0;i<30;i++)update(.02);
   const normal=render(.02);
   return [drive.steer,drive.speed,gl.getError()];
 }""")
 page.keyboard.up('d')
 page.keyboard.up('w')
 assert steer[0]>.05 and steer[1]>1 and steer[2]==0,steer
 for name,model in [('original',0),('wedge',6)]:
  for angle in ['front','side']:
   png,glerr=page.evaluate("""([model,angle])=>{
    const c={...cars[0],x:0,z:0,a:0,paint:4,model,steer:0,slip:0,roll:0,pitch:0,lean:0};
    px=pz=0;climateMode=1;weatherTime=11;weather();
    const eye=angle==='front'?[2.5,1.64,-4.8]:[5.65,1.29,-.66];
    gl.uniformMatrix4fv(uVP,false,matmul(perspective(canvas.width/canvas.height),look(eye,[0,.64,0])));
    gl.uniform3fv(uEye,eye);gl.clearColor(.34,.39,.45,1);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    drawVehicle(c,matrix(0,0,0));gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
    drawVehicle(c,matrix(0,0,0),true);gl.depthMask(true);gl.disable(gl.BLEND);
    return [canvas.toDataURL('image/png'),gl.getError()];
   }""",[model,angle])
   assert glerr==0,glerr
   if os.getenv('WEDGE_RENDER_DIR'):
    Path(os.environ['WEDGE_RENDER_DIR'],f'{name}-{angle}.png').write_bytes(b64decode(png.split(',')[1]))
 assert not errors,errors
 print('PASS: garage preview and purchase, existing ID 6, saved selection; both LODs and hinges; cockpit, steering, WebGL')
 browser.close()
