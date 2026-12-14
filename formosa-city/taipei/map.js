// Easting - 302000, 2774000 - northing. Game units are metres.
const TW={grid:new Map,cache:new Map,roads:[],pins:[],width:[0,11,11,10,9,8,6,6,5,4,6,60],cell:200};
function cellKey(i,j){return i*1000+j}
function blockAt(x,z){return TW.grid.get(cellKey(Math.floor(x/200),Math.floor(z/200)))||[]}
function terrain(x,z){
 if(!TW.dem)return 0;
 let a=Math.min(799.999,Math.max(0,400+x/50)),b=Math.min(799.999,Math.max(0,400+z/50)),i=Math.floor(a),j=Math.floor(b),p=j*801+i,d=TW.dem;
 a-=i;b-=j;
 return (d[p]*(1-Math.max(a,b))+d[p+802]*Math.min(a,b)+(a>b?d[p+1]*(a-b):d[p+801]*(b-a)))*.25
}
function segments(o,fn){
 let p=o.start,v=TW.v;
 for(let n=1;n<o.n;n++,p+=2)fn(v[p],v[p+1],v[p+2],v[p+3])
}
function distance2(x,z,a,b,c,d){
 const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));
 return (x-a-u*t)**2+(z-b-v*t)**2
}
function occupied(x,z,r){
 if(Math.max(Math.abs(x),Math.abs(z))>19940-r)return true;
 for(const o of blockAt(x,z)){
  if(o.k!==20||x<o.l-r||x>o.r+r||z<o.t-r||z>o.b+r)continue;
  let inside=false,touch=false;
  segments(o,(a,b,c,d)=>{if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside;if(distance2(x,z,a,b,c,d)<r*r)touch=true});
  if(inside||touch)return true
 }
 return false
}
function closestRoad(x,z,range=500,main=false){
 let found=null,best=range**2;
 for(let i=Math.floor((x-range)/200);i<=Math.floor((x+range)/200);i++)for(let j=Math.floor((z-range)/200);j<=Math.floor((z+range)/200);j++)
 for(const o of TW.grid.get(cellKey(i,j))||[]){
  if(o.k<2||o.k>(main?5:10)||o.flag===2)continue;
  segments(o,(a,b,c,d)=>{
   const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1))),X=a+u*t,Z=b+v*t,dist=(X-x)**2+(Z-z)**2;
   if(dist<best&&!occupied(X,Z,1.8)){best=dist;found={x:X,z:Z,a:Math.atan2(u,-v),name:TW.names[o.name]}}
  })
 }
 return found
}
async function loadTaipei(){
 const get=async file=>{const r=await fetch('taipei/'+file);if(!r.ok)throw Error(file);return r};
 const [buf,names,places]=await Promise.all([get('taipei.bin').then(r=>new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),...['names.json','places.json'].map(f=>get(f).then(r=>r.json()))]);
 TW.names=names;TW.pins=places;TW.dem=new Int16Array(buf,0,801*801);const v=TW.v=new Int16Array(buf);
 for(let p=801*801;p<v.length;){
  const k=v[p]&255,flag=v[p]>>>8,n=v[p+1]&65535,name=v[p+2]&65535,start=p+3;
  let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;p=start;
  for(let h=0;h<n;h++,p+=2){l=Math.min(l,v[p]);r=Math.max(r,v[p]);t=Math.min(t,v[p+1]);b=Math.max(b,v[p+1])}
  if((r-l)*(b-t)>90000000||!n)continue;
  if(k===20&&places.slice(0,5).some(([,x,z])=>x>=l-4&&x<=r+4&&z>=t-4&&z<=b+4))continue;
  const o={k,flag,n,name,start,l,r,t,b};
  if(k<=11)TW.roads.push(o);
  const pad=k===12?100:k===11?35:8;
  for(let i=Math.floor((l-pad)/200);i<=Math.floor((r+pad)/200);i++)for(let j=Math.floor((t-pad)/200);j<=Math.floor((b+pad)/200);j++){
   const key=cellKey(i,j);if(!TW.grid.has(key))TW.grid.set(key,[]);TW.grid.get(key).push(o)
  }
 }
 initCity()
}
function stripe(m,x,z,X,Z,w,col,y){
 let u=X-x,v=Z-z,d=Math.hypot(u,v);if(!d)return;
 let a=-v*w*.5/d,b=u*w*.5/d;
 const pt=(x,z)=>[x,terrain(x,z)+y,z];
 m.quad(pt(x+a,z+b),pt(X+a,Z+b),pt(X-a,Z-b),pt(x-a,z-b),col,[0,1,0])
}
const stoneTW=['cabeb1','adbec5','9daaa9','dbcdb6','bbc3c4','ac9a90'].map(C);
function tileTW(i,j){
 const m=new Mesh(),x=i*200,z=j*200,pt=(u,v)=>[u,terrain(u,v),v],line=C('e8e2c7');
 for(let a=x;a<x+200;a+=50)for(let b=z;b<z+200;b+=50){
  const h=terrain(a,b);m.quad(pt(a,b),pt(a,b+50),pt(a+50,b+50),pt(a+50,b),C(h>130?'527e62':h>60?'73916a':'a3af93'))
 }
 for(const o of TW.grid.get(cellKey(i,j))||[]){
  const k=o.k,f=o.flag;
  if(k<=12){
   const w=k===12?f:TW.width[k],color=C(k===12?'45859a':k===11?'384350':k<=4?'515861':'697077');
   segments(o,(a,b,c,d)=>{
    if(Math.max(a,c)<x-110||Math.min(a,c)>x+310||Math.max(b,d)<z-110||Math.min(b,d)>z+310)return;
    const n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/10));
    for(let h=0;h<n;h++){
     let u=a+(c-a)*h/n,v=b+(d-b)*h/n,U=u+(c-a)/n,V=v+(d-b)/n;
     if(Math.floor((u+U)/400)!==i||Math.floor((v+V)/400)!==j)continue;
     if(k===12){stripe(m,u,v,U,V,w,color,.08);continue}
     stripe(m,u,v,U,V,w+.85,C('999c97'),.12);
     stripe(m,u,v,U,V,w,color,.17);
     if(k<=5&&n>2&&h%2===0){
      const len=Math.hypot(U-u,V-v),s=(w*.5+1.8)/len,A=u+(V-v)*s,B=v-(U-u)*s;
      if(!occupied(A,B,.4)&&!blockAt(A,B).some(other=>{if(other===o||other.k>11)return false;let hit=false;segments(other,(a,b,c,d)=>{if(distance2(A,B,a,b,c,d)<(TW.width[other.k]*.5+1)**2)hit=true});return hit})){
       let H=terrain(A,B);m.box(A,H+1.65,B,.3,3.3,.3,C('795e47'));m.ell(A,H+4,B,1.8,2.12,1.65,C((Math.floor(A)&1)?'508357':'386c59'),6,4)
      }
     }
     if(k<=5||k===11)stripe(m,u,v,u+(U-u)*.62,v+(V-v)*.62,k===11?1.35:.16,k===11?line:C('f4c465'),.21)
    }
   })
  }else{
   const X=(o.l+o.r)/2,Z=(o.t+o.b)/2;
   if(Math.floor(X/200)!==i||Math.floor(Z/200)!==j)continue;
   const base=terrain(X,Z),roof=base+f,col=stoneTW[Math.abs(o.l+o.b)%6];
   segments(o,(a,b,c,d)=>{
    if(k!==20){const p=(u,v)=>[u,terrain(u,v)+.06,v];m.tri(p(X,Z),p(a,b),p(c,d),C(k===21?'719958':'428296'),[0,1,0]);return}
    const A=[a,roof,b],B=[c,roof,d];
    m.quad([a,terrain(a,b)-1,b],[c,terrain(c,d)-1,d],B,A,col);
    m.tri(A,B,[X,roof,Z],C('889798'),[0,1,0]);
    if(Math.hypot(c-a,d-b)>4&&f>=6){
     const plane=(t,y)=>[a+(c-a)*t,y,b+(d-b)*t];
     for(let y=base+2.5;y<roof-1.6;y+=Math.max(3.6,f/13)){
      let P=plane(.1,y),Q=plane(.9,y),R=plane(.9,y+1.55),S=plane(.1,y+1.55);
      const len=Math.hypot(c-a,d-b),side=((a-X)*(d-b)-(b-Z)*(c-a)>0?1:-1)*.09/len;
      for(let p of [P,Q,R,S]){p[0]+=(d-b)*side;p[2]-=(c-a)*side}
      m.quad(P,Q,R,S,C('416273'))
     }
    }
   })
  }
 }
 return m.upload()
}
function drawTW(range){
 if(!TW.v)return;if(range>300)outskirts();
 const I=Math.floor(px/200),J=Math.floor(pz/200);
 for(let i=I-2;i<=I+2;i++)for(let j=J-2;j<=J+2;j++){
  if(Math.hypot(i*200+100-px,j*200+100-pz)>range+143)continue;
  const k=cellKey(i,j);
  if(!TW.cache.has(k))TW.cache.set(k,tileTW(i,j));
  draw(TW.cache.get(k))
 }
 for(const [k,g] of TW.cache)if(Math.abs(k-I*1000-J)>3004||Math.abs((k-I*1000-J)%1000)>3&&Math.abs((k-I*1000-J)%1000)<997){gl.deleteBuffer(g.buf);TW.cache.delete(k)}
 for(const p of TW.models)if(Math.hypot(p.x-px,p.z-pz)<850)draw(p.gpu,matrix(p.x,terrain(p.x,p.z)+.22,p.z))
}
function landmark(id,x,z){
 const m=new Mesh(),glass=C('297b7f'),jade=C('4fa39b'),pearl=C('eee8d8'),brass=C('dcad51'),navy=C('244878'),red=C('ad3731'),steel=C('536870');
 function taper(y,h,r,s,col,ratio=1){
  for(let i=0;i<4;i++){
   function pt(j,R,Y){return [[R,Y,R*ratio],[R,Y,-R*ratio],[-R,Y,-R*ratio],[-R,Y,R*ratio]][j%4]}
   m.quad(pt(i,r,y),pt(i+1,r,y),pt(i+1,s,y+h),pt(i,s,y+h),col)
  }m.box(0,y+h,0,s*2,.4,s*2*ratio,col)
 }
 if(id===0){
  taper(0,94,39,27,glass);
  for(let i=0;i<8;i++){
   const y=94+i*37.5;taper(y,37.5,25,32,glass);
   for(let h=1;h<=8;h++){let w=50+h*1.76;m.box(0,y+h*4.5,0,w,.68,w,jade)}
   m.box(0,y+37,0,66,1.6,66,steel);
   for(const a of [-1,1])for(const b of [-1,1])m.tube([25*a,y,b*25],[33*a,y+39,b*33],1,1.5,jade,6)
  }
  taper(394,45,15,19,jade);m.tube([0,439,0],[0,508,0],6,.6,steel,12);
  for(let a of [-1,1]){m.ell(0,114,30*a,7,7,2,brass);m.ell(30*a,114,0,2,7,7,brass)}
 }else if(id===1){
  m.box(0,15,0,204,30,112,C('c7aa91'));
  for(let j of [-1,1])for(let i=-95;i<100;i+=10){m.box(i,14,56*j,7,21,1,steel);m.box(i,25,56*j,8,.6,2,brass)}
  taper(30,8,110,88,C('b24e32'),.56);taper(38,8,89,59,C('c05a39'),.53)
 }else if(id===2){
  for(let i=0;i<12;i++)m.box(0,i+.5,0,82-i*2,1,82-i*2,pearl);
  m.box(0,28,0,56,32,56,pearl);
  for(let s of [-1,1]){m.box(0,23,s*28,13,22,1,steel);m.ell(0,34,s*28,6.5,6.5,1,steel)}
  for(let i=0;i<2;i++)m.tube([0,43+i*7,0],[0,53+i*8,0],42-i*10,24-i*20,navy,8);
  m.tube([0,60,0],[0,70,0],3,.25,brass)
 }else if(id===3){
  m.ell(0,19,0,119,28,99,steel,44,16);m.ell(0,30,0,125,38,104,C('ced6db'),56,20);
  for(let i=0;i<36;i++){let t=i*Math.PI/18;m.tube([112*Math.sin(t),0,92*Math.cos(t)],[121*Math.sin(t),25,100*Math.cos(t)],1,1,pearl,6)}
 }else{
  m.box(0,32,0,136,64,57,red);
  for(let i=0;i<11;i++)m.box(0,5+i*5.5,0,138,3.5,58,steel);
  for(let i=-66;i<=66;i+=6)for(let j of [-1,1])m.tube([i,0,30*j],[i,66,30*j],1.5,1.5,red,8);
  taper(64,2,81,80,brass,.5);taper(66,15,80,47,C('ce5528'),.5)
 }
 return {x,z,gpu:m.upload()}
}
function cityMap(m,big){
 const scale=big?.017:.7;
 m.save();m.fillStyle='#142f3c';m.fillRect(0,0,m.canvas.width,m.canvas.height);
 m.translate(big?570:90,big?346:90);m.scale(scale,scale);if(!big)m.translate(-px,-pz);
 if(big){
  if(!TW.atlas){
   const a=TW.atlas=document.createElement('canvas');a.width=a.height=1000;const c=a.getContext('2d');
   c.translate(500,500);c.scale(.025,.025);
   for(let i=-20000;i<20000;i+=160)for(let j=-20000;j<20000;j+=160){let h=terrain(i,j);c.fillStyle=h>600?'#3e7369':h>140?'#30594e':h>50?'#244638':'#283947';c.fillRect(i,j,160,160)}
   c.strokeStyle='#759298';c.lineWidth=24;c.beginPath();
   for(const o of TW.roads)if(o.k<=5)segments(o,(x,z,u,v)=>{c.moveTo(x,z);c.lineTo(u,v)});c.stroke()
  }
  m.drawImage(TW.atlas,-20000,-20000,40000,40000)
 }else{
  const list=new Set;
  for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const o of blockAt(px+i*200,pz+j*200))list.add(o);
  for(const o of list)if(o.k<=12){m.strokeStyle=o.k===12?'#247392':o.k<5?'#d3c7a3':'#82969a';m.lineWidth=TW.width[o.k]||o.flag;m.beginPath();segments(o,(x,z,u,v)=>{m.moveTo(x,z);m.lineTo(u,v)});m.stroke()}
  for(const c of cars){m.fillStyle=c.own?'#ffb546':'#dce9f0';m.fillRect(c.x-2,c.z-2,4,4)}
 }
 if(contract){const [x,z]=contract.points[stepNo];m.strokeStyle='#ffc357';m.lineWidth=2/scale;m.beginPath();m.moveTo(px,pz);m.lineTo(x,z);m.stroke()}
 m.translate(px,pz);m.rotate(heading);m.scale(1/scale,1/scale);m.fillStyle='#46ffdd';m.beginPath();m.moveTo(0,-12);m.lineTo(8,9);m.lineTo(0,6);m.lineTo(-8,9);m.fill();m.restore();
 if(big){
  m.textAlign='left';m.fillStyle='#ecfaf5';m.font='bold 30px sans-serif';m.fillText('大台北  /  1:1',24,49);
  m.font='18px sans-serif';m.fillText('點選目的地移動',24,83);
  TW.pins.forEach(([name,x,z],i)=>{
   const u=i<6?16:934,v=128+i%6*78;
   m.fillStyle='#254b57';m.fillRect(u,v,205,60);m.fillStyle='#ffcf76';m.font='bold 22px sans-serif';m.fillText((i+1)+'   '+name,u+11,v+38);
   m.beginPath();m.arc(570+x*scale,346+z*scale,5,0,7);m.fill()
  });m.fillStyle='#ddd';m.font='17px sans-serif';m.fillText('© OpenStreetMap contributors · ODbL    /    AWS Terrain Tiles · SRTM',265,683)
 }
}
function driveTo(id,enter=false){
 const p=TW.stops[id];if(!p)return;
 for(const other of cars.slice(1))if(!other.traffic&&Math.hypot(other.x-p.x,other.z-p.z)<7){
  other.x=p.x+Math.sin(p.a)*13;other.z=p.z-Math.cos(p.a)*13
 }
 stopInput();entry23=null;upper=false;py=vy=0;
 let c=cars[0];Object.assign(c,p,{speed:0,roll:0,steer:0,lean:0,pitch:0,slip:0,returnAt:0,upper:false,motion:null});
 if(enter)board(c);else{drive=null;px=p.x-3.6*Math.sin(p.a);pz=p.z+3.6*Math.cos(p.a);yaw=heading=p.a;setMode()}
 camera=[px-7*Math.sin(yaw),ground(px,pz)+4,pz+7*Math.cos(yaw)];TW.area=TW.pins[id][0];TW.until=0;toast(TW.area+' · '+(p.name||'周邊道路'))
}
function initCity(){
 TW.models=TW.pins.slice(0,5).map(([,x,z],i)=>landmark(i,x,z));
 TW.stops=TW.pins.map(([,x,z])=>closestRoad(x,z,320,true)||closestRoad(x,z,2400));
 const stop=i=>{const p=TW.stops[i];return [p.x,p.z,TW.pins[i][0]]};
 tasks.courier.points=[stop(3),stop(11)];tasks.cabJob.points=[stop(8),stop(1)];tasks.busJob.points=[stop(2),stop(1),stop(4)];
 target.x=TW.stops[11].x;target.z=TW.stops[11].z;
 cars.length=5;riders.length=npcs.length=0;
 for(const [i,j] of [[1,6],[2,3],[3,8],[4,2]])Object.assign(cars[i],TW.stops[j]);
 const templates=['utility','roadSign','bin'].map(k=>posts21.find(o=>o.kind===k&&o.mesh)).filter(Boolean);
 posts21.length=0;sectors21.clear();
 for(const [i,p] of TW.models.entries()){const [w,d]=[[65,65],[204,104],[56,56],[175,147],[135,57]][i];fixed21(p.x,p.z,w,d)}
 for(let j=0;j<TW.stops.length;j++){
  const p=TW.stops[j];if(!p)continue;
  templates.forEach((o,i)=>{
   let d=(i-1)*13,x=p.x+Math.cos(p.a)*6+Math.sin(p.a)*d,z=p.z+Math.sin(p.a)*6-Math.cos(p.a)*d;
   const prop=solid21(x,z,o.r,o.kind);prop.mesh=o.mesh;prop.y=ground(x,z);posts21.push(prop)
  })
 }
 for(const [el,i] of [['west',6],['sea19',7],['east',1]]){
  $(el).textContent='前往'+TW.pins[i][0];$(el).onclick=()=>{if(!stars&&!contract){$('life').close();driveTo(i,true)}}
 }
 $('overview').onclick=e=>{
  if(stars||contract||insideFlat||drive&&drive!==cars[0]||flip23)return;
  const b=e.target.getBoundingClientRect(),x=(e.clientX-b.left)*1160/b.width,y=(e.clientY-b.top)*700/b.height;
  if((x<225||x>925)&&y>=128&&y<596){$('atlas18').close();driveTo(Math.floor((y-128)/78)+(x>925?6:0),!!drive)}
 };
 driveTo(0);
}
function trafficTW(dt){
 if(elapsed>=(TW.until||0)){
  TW.until=elapsed+1;const p=closestRoad(px,pz,60);
  TW.area=p?.name||TW.pins.reduce((a,b)=>Math.hypot(px-b[1],pz-b[2])<Math.hypot(px-a[1],pz-a[2])?b:a)[0]+'周邊';
  for(let i=cars.length-1;i>=5;i--)if(cars[i].traffic&&Math.hypot(cars[i].x-px,cars[i].z-pz)>220)cars.splice(i,1);
  if(drive===jet&&jet.h>15)return;
  for(let i=npcs.length-1;i>=0;i--)if(Math.hypot(npcs[i].x-px,npcs[i].z-pz)>180)npcs.splice(i,1);
  let count=cars.filter(c=>c.traffic).length;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const o of blockAt(px+i*200,pz+j*200)){
   if(o.k>6||count>=14)continue;
   segments(o,(x,z,u,v)=>{
    const d=Math.hypot(u-x,v-z),a=Math.atan2(u-x,z-v),X=(x+u)/2,Z=(z+v)/2,dist=Math.hypot(px-X,pz-Z);
    if(d<35||dist<32||dist>145||count>=14||cars.some(c=>c.road===o)||occupied(X,Z,1))return;
    cars.push({x:X,z:Z,a,speed:5,roll:0,traffic:true,road:o,model:count%2,paint:count%6,leg:[x,z,u,v]});count++;
    if(npcs.length<16){
     const l=TW.width[o.k]/2+1,b=Math.cos(a)*l,g=Math.sin(a)*l;
     npcs.push({x:X+b,z:Z+g,model:count%3,angle:-a,a,dir:1,leg:[x+b,z+g,u+b,v+g]})
    }
   })
  }
 }
 for(const c of [...cars,...npcs]){
  if(!c.leg||c.motion||c.road&&!c.traffic)continue;
  const [x,z,u,v]=c.leg,d=Math.hypot(c.x-u,c.z-v);
  if(d<1.8){c.leg=[u,v,x,z];c.a+=Math.PI;c.angle=-c.a}
  const s=c.road?5:1.2;c.x+=Math.sin(c.a)*s*dt;c.z-=Math.cos(c.a)*s*dt;if(c.road){c.roll-=dt*s/.34;c.speed=s}
 }
}
function runway(x){return 354+(x-2440)*91/2598}
function flyTW(c,t,s,dt){
 const down=brake||keys.Space||t<-.15,air=c.h>0;
 if(c.auto){
  let dx=(c.final?4050:2600)-c.x,dz=runway(c.x+dx)-c.z,d=Math.hypot(dx,dz);
  c.a=Math.atan2(dx,-dz);c.speed=Math.min(49,d*.9);
  const h=c.final?Math.min(150,d*.11):Math.max(150,terrain(c.x,c.z)+150);
  c.h+=Math.max(-24*dt,Math.min(30*dt,h-c.h));c.bank=0;c.nose=c.final?-.09:0;
  if(d<2){if(c.final){Object.assign(c,{h:0,auto:false,speed:0,nose:0,a:east});toast('已抵達松山機場')}else if(c.h<152)c.final=true}
 }else{
  c.speed=Math.max(air?24:0,Math.min(49,c.speed+dt*(down?-13:t>.1?10:air?0:-2)));
  c.a+=s*(air?.72:Math.min(1,c.speed*.2))*dt;c.bank+=((air?s*.52:0)-c.bank)*dt*4;
  const strip=Math.abs(c.z-runway(c.x))<26&&c.x>2450&&c.x<5030;
  let rate=down?-18:t>.1&&c.speed>=25?24:0;
  if(air&&!strip&&c.h<90)rate=22;
  c.h=Math.max(0,Math.min(450,c.h+rate*dt));c.nose+=((c.h?rate*.011:0)-c.nose)*dt*4
 }
 let x=c.x+Math.sin(c.a)*dt*c.speed,z=c.z-Math.cos(c.a)*dt*c.speed;
 if(Math.max(Math.abs(x),Math.abs(z))>19920)c.a+=Math.PI;
 else if(!c.h&&(Math.abs(z-runway(x))>27||x<2445||x>5035))c.speed=0;
 else{c.x=x;c.z=z}
 py=c.h;upper=false
}
function outskirts(){
 const i=Math.round(px/200),j=Math.round(pz/200);
 if(TW.far?.i===i&&TW.far?.j===j){draw(TW.far.g);return}
 const m=new Mesh();
 for(let x=i*200-1100;x<i*200+1100;x+=50)for(let z=j*200-1100;z<j*200+1100;z+=50){
  if(Math.abs(x+25-i*200)<200&&Math.abs(z+25-j*200)<200)continue;
  let p=(x,z)=>[x,terrain(x,z)-.5,z];m.quad(p(x,z),p(x,z+50),p(x+50,z+50),p(x+50,z),C(terrain(x,z)>80?'597660':'a0afa4'))
 }
 TW.far={i,j,g:m.upload(TW.far?.g)};draw(TW.far.g)
}
