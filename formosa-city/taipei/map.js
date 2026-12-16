// Easting - 302000, 2774000 - northing. Game units are metres.
const TW={grid:new Map,cache:new Map,roads:[],pins:[],width:[0,7.8,7.4,7.2,6.6,6,5.6,5.4,4.6,3.5,5,40],cell:100};
// Geometry is placed in metres, with local +Z facing the street.
const signs39=[
 ['島嶼便利店','ISLAND MART  •  24H','087567','ffca50'],
 ['信義茶房','XINYI  TEA  HOUSE','993528','fed28b'],
 ['青山藥局','＋  PHARMACY','126682','9ff8e1'],
 ['東門麵館','NOODLE  KITCHEN','b03b20','ffd16a'],
 ['晨光咖啡','MORNING  COFFEE','4c3429','efbf85'],
 ['福城能源','FORMOSA  ENERGY','0c4b78','ffad37'],
 ['P   停車場','24 H   •   PARKING','154677','76d2ff'],
 ['信義路五段','Xinyi Rd. Sec. 5','096551','ffffff']
];
const clock39=gl.getUniformLocation(prog,'cityClock'),sites39=[],junctions39=new Map;
function labels39(){
 const cv=document.createElement('canvas');cv.width=512;cv.height=2048;
 const g=cv.getContext('2d');g.scale(.5,.5);g.textAlign='center';
 signs39.forEach(([name,en,bg,fg],i)=>{
  const y=i*256;g.fillStyle='#'+bg;g.fillRect(0,y,1024,256);
  g.fillStyle='#'+fg;g.fillRect(0,y+8,1024,10);g.fillRect(0,y+234,1024,12);
  g.fillStyle='white';g.font='900 128px sans-serif';g.fillText(name,512,y+147,945);
  g.fillStyle='#'+fg;g.font='bold 48px sans-serif';g.fillText(en,512,y+212,940);
  // Separate padded vertical lightboxes for both sides of the street.
  const x=i*128;
  g.fillStyle='#'+bg;g.fillRect(x,2048,128,2048);
  g.fillStyle='#'+fg;g.fillRect(x+6,2048,116,2048);
  g.fillStyle='#'+bg;g.fillRect(x+10,2048,108,2048);
  g.save();g.translate(x+64,2048);
  const chars=[...name],line=420/chars.length;
  g.font='900 '+Math.min(90,line*.9)+'px sans-serif';g.fillStyle='white';
  chars.forEach((letter,j)=>g.fillText(letter,0,43+(j+.83)*line,95));
  g.fillStyle='#'+fg;g.fillRect(-32,26,64,9);g.fillRect(-32,473,64,9);
  g.restore()
 });
 gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 const flip=gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.uniform1i(gl.getUniformLocation(prog,'shopAtlas'),4);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,flip);gl.activeTexture(gl.TEXTURE0)
}
function sign39(m,x,y,z,w,h,i){
 const t=(i+.01)/16,b=(i+.99)/16;
 m.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],C('ffffff'),[0,0,1],[[.003,b],[.997,b],[.997,t],[.003,t]],-7)
}
function place39(m,x,z,a){
 const c=Math.cos(a),s=Math.sin(a),v=m.a;
 for(let i=0;i<v.length;i+=12){
  const X=v[i],Z=v[i+2],u=v[i+3],w=v[i+5];
  v[i]=x+X*c+Z*s;v[i+2]=z-X*s+Z*c;v[i+3]=u*c+w*s;v[i+5]=-u*s+w*c
 }
}
function site39(x,z,a,type){
 const solids=[],steel=C('384952'),white=C('e6dec9'),glass=C('234853'),gold=C('ffc34b');
 function build(fine){
  const m=new Mesh;
  function box(X,y,Z,w,h,d,c,solid=false){
   m.box(X,y,Z,w,h,d,c);if(fine&&solid)solids.push([X,Z,w/2,d/2])
  }
  box(0,.045,2,19,.08,18,C(type===0?'b8b6a9':'545f64'));
  if(type===0){
   box(0,10,-1,17,20,10,white,true);
   for(let i=0;i<2;i++){
    const X=i?4.23:-4.23;
    box(X,1.9,4.05,8.36,3.55,.13,glass);
    for(let j=-3;j<=3;j++)box(X+j*1.23,1.9,4.15,.055,3.6,.08,steel);
    box(X,4,5.15,8.46,1.26,2.48,C('184a4a'));sign39(m,X,4,6.41,8.36,1.23,i);
    if(fine)for(let j=0;j<6;j++){
     box(X-3.35+j*1.31,2.85,4.21,.82,.13,.08,gold);
     box(X-3.35+j*1.31,.68,4.21,.93,.78,.08,C(i?'a44530':'278175'))
    }
   }
   for(let X of [-8,0,8])box(X,1.87,5.98,.38,3.5,.38,steel,true);
   for(let j=0;j<4;j++){
    const y=6.6+3.55*j;
    for(let X of [-6,-2,2,6]){
     box(X,y,4.07,3,2.4,.14,glass);
     box(X,y,4.16,.075,2.4,.07,white);
     box(X,y-1.25,4.6,3.85,.18,1.42,white);
     if(fine){
      for(let b=0;b<8;b++)box(X-1.68+b*.48,y-.72,5.25,.039,.96,.05,steel);
      box(X,y-.24,5.25,3.8,.06,.06,steel);
      box(X+1.27,y-.8,4.68,.84,.61,.44,C('dadeda'));
      m.tube([X+1.27,y-.8,4.91],[X+1.27,y-.8,4.94],.22,.22,steel,12)
     }
    }
    for(const side of [-1,1])for(let n=0;n<3;n++)box(side*8.52,y,-4+n*3,.1,2,2.2,glass)
   }
   box(0,20,0,17.7,.46,12,steel);
   for(let X of [-5,4])m.tube([X,20,0],[X,22.3,0],1.23,1.21,C('9eacb3'),20)
  }else if(type===1){
   box(0,1.82,-5.8,11,3.5,2.3,glass,true);
   box(0,3.63,-5.8,11.6,.23,2.75,white);
   for(let j=-5;j<=5;j++)box(j,1.82,-4.6,.08,3.5,.09,steel);
   box(0,5.75,0,17,.79,12,C('0c4b78'));box(0,5.34,0,17.1,.13,12.12,gold);
   sign39(m,0,5.76,6.05,4,.79,5);
   for(const X of [-5,0,5]){
    box(X,2.7,0,.5,5.34,.55,white,true);
    box(X,.25,0,1.35,.33,5,white,true);
    for(const Z of [-1.42,1.42]){
     box(X,1.17,Z,.86,1.65,.72,C('1c5881'));box(X,1.46,Z+.38,.69,.48,.06,steel);
     box(X,.86,Z+.38,.83,.28,.05,gold)
    }
   }
  }else{
   for(let i=-3;i<=3;i++)box(i*2.73,.1,-3,.09,.016,5.5,white);
   box(0,.105,-5.75,16.5,.02,.1,white);
   box(7.7,1,6,1.15,1.95,1.05,steel,true);box(7.7,1.44,6.54,.8,.6,.075,C('37b6af'));
   for(let u=-3;u<3;u++)box((u+.5)*2.73,.17,-5.22,1.53,.17,.2,gold);
   box(-8,1.85,7,.21,3.6,.21,steel,true);sign39(m,-8,3.4,7.16,3.4,.98,6)
  }
  place39(m,x,z,a);return fine?{...m.upload(),vertices:m.a}:m.upload()
 }
 sites39.push({x,z,a,solids,near:build(true),far:build(false)})
}
function hit39(x,z,r){
 for(const p of sites39){
  const X=x-p.x,Z=z-p.z;if(Math.abs(X)>16+r||Math.abs(Z)>16+r)continue;
  const c=Math.cos(p.a),s=Math.sin(p.a),u=X*c-Z*s,v=X*s+Z*c;
  if(p.solids.some(([a,b,w,h])=>Math.abs(u-a)<w+r&&Math.abs(v-b)<h+r))return true
 }
 return false
}
function init39(){
 labels39();
 site39(1639.5,1402.42,-1.594,0);
 site39(1535.8,1291.84,-.0164,1);
 site39(1476.88,1290.18,-.0306,2);
 for(const o of TW.roads){
  if(o.path||o.flag===2||o.k<2||o.k>6)continue;
  segments(o,(a,b,c,d)=>{
   const L=Math.hypot(c-a,d-b);if(L<16)return;
   for(const [x,z] of [[a,b],[c,d]]){
    const key=x*65536+z;
    if(ends31.get(key)>=3)junctions39.set(key,0)
   }
  })
 }
}
function phase39(x,z,u,v){
 if(!junctions39.has(x*65536+z))return -1;
 return ((Math.floor(x/60)+Math.floor(z/60)*3+(Math.abs(u)>Math.abs(v)?14:0))%28+28)%28
}
// Reserve a clear curb footprint before generating any render tiles.
const poles49=new Map(),offset49={seconds:0};
function clock49(){return joined?performance.now()/1000+offset49.seconds:elapsed}
function approach49(x,z,u,v){return [x,z,Math.round(u*100),Math.round(v*100)].join('/')}
function plan49(){
 poles49.clear();
 const attempts=[];
 for(const o of TW.roads){
  if(o.path||o.flag===2||o.k<2||o.k>6)continue;
  segments(o,(a,b,c,d)=>{
   const L=Math.hypot(c-a,d-b);if(L<16)return;
   const dx=(c-a)/L,dz=(d-b)/L;
   for(const [x,z,u,v] of [[a,b,-dx,-dz],[c,d,dx,dz]]){
    if(phase39(x,z,u,v)<0)continue;
    const id=approach49(x,z,u,v),r=TW.width[o.k]*.5;
    if(poles49.has(id))continue;
    const q={id,x,z,u,v,r,oldX:x-6*u-v*(r+.43),oldZ:z-6*v+u*(r+.43)};
    attempts.push(q);
    // Stay on the curb side of the tactile strip, before or beyond the crossing.
    for(const back of [5.7,5.2,4.7,6,10.4,11.2,12.2]){
     if(back>L-4||back>10&&L<23)continue;
     const X=x-back*u-v*(r+.36),Z=z-back*v+u*(r+.36);
     if(!clear32(X,Z,.26,null)||nearProp21(X,Z,1.97,false))continue;

     poles49.set(id,{...q,X,Z,back});solid21(X,Z,.135,'fixed');break
    }
   }
  })
 }
 junctions39.clear();
 for(const p of poles49.values())junctions39.set(p.x*65536+p.z,0);
 TW.attempts49=attempts;
}
function park49(x,z,a,k,bike){
 const offset=TW.width[k]*.5+(foot32[k]||0)+(bike?.72:1.46),cs=Math.cos(a),sn=Math.sin(a);
 for(const side of [1,-1]){
  const X=x+cs*offset*side,Z=z+sn*offset*side,r=bike?.54:1.18;
  if((bike?[-.57,0,.57]:[-1.43,0,1.43]).some(t=>{
   const u=X+t*sn,v=Z-t*cs;
   return !clear32(u,v,r,null)||nearProp21(u,v,r,false)||sites39.some(p=>Math.hypot(p.x-u,p.z-v)<14)
  }))continue;
  if(!cars.some(c=>Math.hypot(c.x-X,c.z-Z)<5))return [X,Z]
 }
}

function signal39(batch,o,x,z,u,v,r){
 const phase=phase39(x,z,u,v);if(phase<0)return;
 const site=poles49.get(approach49(x,z,u,v));if(!site)return;
 const {X,Z}=site;
 const m=batch.part('signal',[o.start,x,z,u,v]),pole=C('334850');
 const poleMesh=new Mesh;
 poleMesh.tube([0,.13,0],[0,5.4,0],.106,.079,pole,8);
 poleMesh.box(-1.24,5.25,0,2.56,.1,.1,pole);
 poleMesh.box(-2.1,4.88,0,1.68,.64,.32,C('17212a'));
 for(let j=0;j<3;j++){
  const X=-2.62+.52*j,off=poleMesh.a.length;
  const point=i=>[X+.207*Math.cos(i*Math.PI/6),4.88+.207*Math.sin(i*Math.PI/6),.19];
  for(let h=0;h<12;h++)poleMesh.tri([X,4.88,.19],point(h),point(h+1),C('20282f'),[0,0,1]);
  for(let i=off;i<poleMesh.a.length;i+=12){poleMesh.a[i+9]=phase;poleMesh.a[i+10]=j;poleMesh.a[i+11]=-8}
 }
 place39(poleMesh,X,Z,Math.atan2(-u,-v));for(const t of poleMesh.a)m.a.push(t)
}
// Position in the local road frame, with a positive offset on the right.
function lane46(c,dt){
 const [a,b,x,z]=c.leg,L=Math.hypot(x-a,z-b)||1,u=(x-a)/L,v=(z-b)/L;
 const d=(x-c.x)*u+(z-c.z)*v,w=TW.width[c.road.k]||4;
 const offset=(a-c.x)*v+(c.z-b)*u;
 const lane=Math.max(0,Math.min(w*.5-specs[c.model].w*.5-.3,w*(c.bike?.36:.236)));
 let target=lane;
 const incident=town41.incident;
 const canPass=(!town41.peak||c.pass46)&&w>=7.2&&d>(c.pass46?13:32)&&L-d>6&&!c.bike&&c.model!==2&&!closed45(incident)&&rainAmount<.65;
 let slow=false,unsafe=false;
 for(const o of cars){
  if(c===o||o.upper||o.returnAt>elapsed)continue;
  const dx=o.x-c.x,dz=o.z-c.z,f=dx*u+dz*v,t=offset-dx*v+dz*u;
  if(f< -10||f>44)continue;
  if(f>5&&f<17&&Math.abs(t-lane)<1.8&&o.speed<3&&o.unit41==null&&!o.braking&&o.model!==2)slow=true;
  if(c.pass46&&f>=-6&&f<=5&&Math.abs(t-lane)<1.9)c.pass46=elapsed+1;
  if(Math.abs(t+lane)<2.1&&(f<18||Math.sin(o.a)*u-Math.cos(o.a)*v<0))unsafe=true;
  if(o.unit41!=null&&f<0&&Math.abs(t)<2.4)target=Math.max(lane,w*.5-specs[c.model].w*.5-.15)
 }
 if(!canPass||unsafe||target>lane)c.pass46=0;
 else if(slow&&!c.pass46)c.pass46=elapsed+4.5;
 if(c.pass46>elapsed)target=-lane;
 else c.pass46=0;
 if(c.pass46){
  const oncoming=o=>{const x=o.x-c.x,z=o.z-c.z,f=x*u+z*v;return f>0&&f<42&&Math.abs(offset-x*v+z*u+lane)<2.2};
  if(police.some(oncoming)||[...others.values()].some(o=>!o.upper&&oncoming(o))||npcs.some(oncoming)||(!drive&&oncoming({x:px,z:pz}))){target=lane;c.pass46=0}
 }
 const shift=Math.max(-dt*1.95,Math.min(dt*1.95,target-offset));
 return {d,u,v,shift,offset}
}
function signal46(c,x,z,d,speed){
 if(c.road.k>6||d>30||d<5)return speed;
 const [a,b]=c.leg,L=Math.hypot(x-a,z-b);
 const phase=phase39(x,z,x-a,z-b);
 if(phase<0||L<9)return speed;
 const site=poles49.get(approach49(x,z,(x-a)/L,(z-b)/L));
 if(!site)return speed;
 const t=(clock49()+phase)%28,line=Math.min(L-1,Math.max(10.1,site.back+.85)+halfLength(c));
 if(t<11){
  if(c.red46){c.go46=elapsed+.22+(c.road.start%5)*.1;c.red46=false}
  return c.go46>elapsed?0:speed
 }
 if(d<line-1||t<13&&d-line<c.speed*c.speed/12)return speed;
 c.red46=d<line+.5;
 return Math.min(speed,Math.sqrt(Math.max(0,8*(d-line))),Math.max(0,(d-line)*1.6))
}
function cellKey(i,j){return i*1000+j}
function blockAt(x,z){return TW.grid.get(cellKey(Math.floor(x/100),Math.floor(z/100)))||[]}
function terrain(x,z){return 0}
function segments(o,fn){if(o.k===20)return walls32(o,fn);
 let p=o.start,v=TW.v;
 for(let n=1;n<o.n;n++,p+=2)fn(v[p],v[p+1],v[p+2],v[p+3])
}
function distance2(x,z,a,b,c,d){
 const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));
 return (x-a-u*t)**2+(z-b-v*t)**2
}
function occupied(x,z,r){
 if(hit39(x,z,r))return true;
 if(Math.max(Math.abs(x),Math.abs(z))>6640-r)return true;
 if(TW.models)for(const p of TW.models){
  const [w,h]=bounds32[p.id],f=TW.fits[p.id];
  if(Math.abs(x-p.x)<w*f+r&&Math.abs(z-p.z)<h*f+r)return true
 }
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
 for(let i=Math.floor((x-range)/100);i<=Math.floor((x+range)/100);i++)for(let j=Math.floor((z-range)/100);j<=Math.floor((z+range)/100);j++)
 for(const o of TW.grid.get(cellKey(i,j))||[]){
  if(o.k<2||o.k>(main?5:10)||o.flag===2||o.path)continue;
  segments(o,(a,b,c,d)=>{
   const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1))),X=a+u*t,Z=b+v*t,dist=(X-x)**2+(Z-z)**2;
   if(dist<best&&!occupied(X,Z,1.8)){best=dist;found={x:X,z:Z,a:Math.atan2(u,-v),name:TW.names[o.name]}}
  })
 }
 return found
}
async function loadTaipei(){
 const get=async file=>{const r=await fetch('taipei/'+file);if(!r.ok)throw Error(file);return r};
 const unzip=async file=>new Response((await get(file)).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const [buf,blocks,names,places]=await Promise.all([unzip('streets34.bin'),unzip('blocks34.bin'),...['names.json','places.json'].map(f=>get(f).then(r=>r.json()))]);
 TW.names=names;TW.pins=places;for(const p of places){p[1]/=3;p[2]/=3};const v=TW.v=Float64Array.from(new Int16Array(buf));
 for(let p=0;p<v.length;){
  const k=v[p]&255,flag=(v[p]>>>8)&255,n=v[p+1]&65535,name=v[p+2]&65535,start=p+3;
  let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;p=start;
  for(let h=0;h<n;h++,p+=2){v[p]/=3;v[p+1]/=3;l=Math.min(l,v[p]);r=Math.max(r,v[p]);t=Math.min(t,v[p+1]);b=Math.max(b,v[p+1])}
  if((r-l)*(b-t)>90000000||!n)continue;
  if(k===20&&places.slice(0,5).some(([,x,z])=>x>=l-4&&x<=r+4&&z>=t-4&&z<=b+4))continue;
  const o={k,flag,n,name,start,l,r,t,b};
  if(k<=11)TW.roads.push(o);
  const pad=k===12?100:k===11?35:16;
  for(let i=Math.floor((l-pad)/100);i<=Math.floor((r+pad)/100);i++)for(let j=Math.floor((t-pad)/100);j<=Math.floor((b+pad)/100);j++){
   const key=cellKey(i,j);if(!TW.grid.has(key))TW.grid.set(key,[]);TW.grid.get(key).push(o)
  }
 }
 readBlocks32(blocks);index31();initCity()
}
// Split a convex footprint against a higher priority road's four edges.
// Keep only the pieces outside that road, including across cell boundaries.
function trim36(poly,cut){
 const out=[];
 for(const [a,b,c] of cut){
  const inside=[],outside=[];
  let p=poly.at(-1),d=p[0]*a+p[2]*b+c;
  for(const q of poly){
   const e=q[0]*a+q[2]*b+c;
   if((d<0)!==(e<0)){
    const t=d/(d-e),cross=[p[0]+t*(q[0]-p[0]),p[1],p[2]+t*(q[2]-p[2])];
    inside.push(cross);outside.push(cross)
   }
   (e<0?outside:inside).push(q);p=q;d=e
  }
  if(outside.length>=3)out.push(outside);
  if(inside.length<3)break;
  poly=inside
 }
 return out
}
function junction36(x,z){
 const cuts=[];
 for(const o of blockAt(x+50,z+50)){
  if(o.k>11||o.path)continue;
  const r=TW.width[o.k]/2;
  segments(o,(a,b,c,d)=>{
   const l=Math.min(a,c)-r,h=Math.max(a,c)+r,t=Math.min(b,d)-r,g=Math.max(b,d)+r;
   if(h<x-10||l>x+110||g<z-10||t>z+110)return;
   const len=Math.hypot(c-a,d-b);if(!len)return;
   const u=(c-a)/len,v=(d-b)/len;
   cuts.push({o,l,h,t,g,planes:[[u,v,-a*u-b*v],[-u,-v,c*u+d*v],[-v,u,r+a*v-b*u],[v,-u,r-a*v+b*u]]})
  })
 }
 return (m,o,poly,col,y,id)=>{
  let pieces=[poly];
  const X=poly.map(p=>p[0]),Z=poly.map(p=>p[2]),l=Math.min(...X),h=Math.max(...X),t=Math.min(...Z),g=Math.max(...Z);
  for(const cut of cuts){
   const k=cut.o.k;
   if(cut.o===o||k!==11&&(k>o.k||k===o.k&&cut.o.start>o.start)||cut.h<=l||cut.l>=h||cut.g<=t||cut.t>=g)continue;
   pieces=pieces.flatMap(p=>trim36(p,cut.planes));
   if(!pieces.length)return
  }
  for(const p of pieces)for(let i=2;i<p.length;i++)m.tri(p[0],p[i-1],p[i],col,[0,1,0],null,id)
 }
}
function stripe(m,x,z,X,Z,w,col,y,clip,o){
 let u=X-x,v=Z-z,d=Math.hypot(u,v);if(!d)return;
 let a=-v*w*.5/d,b=u*w*.5/d;
 const pt=(x,z)=>[x,terrain(x,z)+y,z];
 if(clip)return clip(m,o,[pt(x+a,z+b),pt(X+a,Z+b),pt(X-a,Z-b),pt(x-a,z-b)],col,y,-2);
 m.quad(pt(x+a,z+b),pt(X+a,Z+b),pt(X-a,Z-b),pt(x-a,z-b),col,[0,1,0],null,y===.17?-2:0)
}
const stoneTW=['cabeb1','adbec5','9daaa9','dbcdb6','bbc3c4','ac9a90'].map(C);
// Each streaming cell owns separate meshes. Batch only for WebGL submission.
class CityBatch{
 constructor(i,j){this.i=i;this.j=j;this.parts=new Map}
 part(type,key){
  const id=[this.i,this.j,type,key].join('_');
  if(!this.parts.has(id))this.parts.set(id,new Mesh);
  return this.parts.get(id)
 }
 upload(){
  const m=new Mesh,parts=[];
  for(const [id,{a}] of this.parts)if(a.length){
   parts.push({id,first:m.a.length/12,count:a.length/12});
   for(const x of a)m.a.push(x)
  }
  return {...m.upload(),parts,lights67:this.lights67}
 }
 glb(){
  const g={asset:{version:'2.0',copyright:'OpenStreetMap contributors ODbL / FORMOSA CITY'},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],accessors:[],bufferViews:[],buffers:[],materials:[{doubleSided:true,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.85}}]};
  const chunks=[];let size=0;
  for(const [name,{a}] of this.parts){
   if(!a.length)continue;
   const translation=a.slice(0,3),count=a.length/12,buf=new Float32Array(count*9);
   const min=[Infinity,Infinity,Infinity],max=min.map(x=>-x);
   for(let i=0;i<count;i++){
    for(let k=0;k<3;k++){
     const p=i*12+k,q=i*9+k;
     buf[q]=a[p]-translation[k];min[k]=Math.min(min[k],buf[q]);max[k]=Math.max(max[k],buf[q]);
     buf[q+3]=a[p+3];buf[q+6]=Math.min(1,Math.max(0,a[p+6]));
    }
    const n=buf.subarray(i*9+3,i*9+6),len=Math.hypot(...n);
    if(len)for(let k=0;k<3;k++)n[k]/=len;else n.set([0,1,0])
   }
   const material=a[11]===14?1:a[11]===15?2:0;
   if(material&&g.materials.length===1)g.materials.push(
    {name:'Enamel',doubleSided:true,pbrMetallicRoughness:{metallicFactor:.34,roughnessFactor:.32}},
    {name:'Tinted glass',doubleSided:true,pbrMetallicRoughness:{metallicFactor:.72,roughnessFactor:.14}});
   const mesh=g.meshes.length,attributes={};
   for(const [k,attr] of ['POSITION','NORMAL','COLOR_0'].entries()){
    attributes[attr]=g.accessors.length;
    g.accessors.push({bufferView:mesh,byteOffset:k*12,count,componentType:5126,type:'VEC3',...(!k?{min,max}:{})})
   }
   g.bufferViews.push({buffer:0,byteOffset:size,byteLength:buf.byteLength,byteStride:36,target:34962});
   g.meshes.push({name,primitives:[{attributes,material}]});
   g.nodes.push({name,mesh,translation});g.scenes[0].nodes.push(mesh);
   chunks.push(buf);size+=buf.byteLength
  }
  if(g.materials.length>1)g.asset.copyright='FORMOSA CITY';
  g.buffers.push({byteLength:size});
  const json=new TextEncoder().encode(JSON.stringify(g)),pad=(4-json.length%4)%4;
  return new Blob([new Uint32Array([0x46546c67,2,28+json.length+pad+size,json.length+pad,0x4e4f534a]),json,' '.repeat(pad),new Uint32Array([size,0x004e4942]),...chunks],{type:'model/gltf-binary'})
 }
}
function cityCell34(i,j){
 const batch=tileTW(i,j,false,true);
 for(const [n,p] of sites39.entries())if(Math.floor(p.x/100)===i&&Math.floor(p.z/100)===j)batch.part('site',n).a=p.near.vertices.slice();
 for(const p of TW.models)if(Math.floor(p.x/100)===i&&Math.floor(p.z/100)===j){
  const a=batch.part('landmark',p.id).a=p.mesh.a.slice();
  for(let k=0;k<a.length;k+=12){a[k]+=p.x;a[k+1]+=.22;a[k+2]+=p.z}
 }
 return batch
}
$('export34').onclick=()=>{
 const i=Math.floor(px/100),j=Math.floor(pz/100),a=document.createElement('a');
 a.download='taipei_'+i+'_'+j+'.glb';a.href=URL.createObjectURL(cityCell34(i,j).glb());a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
};
function tree47(m,x,z,scale,seed){
 const wood=C('635445'),h=scale;
 m.tube([x,.12,z],[x,3.67*h,z],.18*h,.11*h,wood,7);
 for(let j=0;j<3;j++){
  const a=seed+j*2.094,dx=Math.sin(a)*h,dz=Math.cos(a)*h;
  if(quality)m.tube([x,2.2*h,z],[x+dx,3.65*h,z+dz],.094*h,.04*h,wood,5);
  m.ell(x+dx*.75,(j===1?4.54:3.8)*h,z+dz*.75,1.32*h,1.48*h,1.27*h,C(['2f6851','73954b','48825a'][j]),quality?7:5,quality?5:3)
 }
}
function grove47(batch,o){
 const n=quality?16:7;
 for(let i=0;i<n;i++){
  const x=o.l+(.1+.8*((i*.618+.2)%1))*(o.r-o.l),z=o.t+(.1+.8*((i*.414+.4)%1))*(o.b-o.t);
  let inside=false;
  segments(o,(a,b,c,d)=>{if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside});
  if(inside&&clear32(x,z,1,null,true)&&!nearProp21(x,z,1,false))tree47(batch.part('parkTree',[o.start,i]),x,z,.85+i%4*.095,i)
 }
}
function facade50(x,z,a,width,depth){
 const c=Math.cos(a),s=Math.sin(a);
 for(const u of [-width*.5,0,width*.5]){
  const X=x+c*u+s*depth,Z=z-s*u+c*depth;
  if(!clear32(X,Z,.17,null)||nearProp21(X,Z,.23,false))return false
 }
 return true
}
function front47(batch,o,front,w,i){
 const [x,z,a]=front,cream=C('ddd8c7'),iron=C('38515a');
 const depth=facade50(x,z,a,w,1.18)?1.17:.53;
 const roof=batch.part('canopy',o.start);
 roof.box(0,3.49,depth*.5,w,.12,depth,cream);
 roof.box(0,3.39,depth,w,.13,.08,C(signs39[i][3]));
 for(const k of [-1,1])roof.box(k*w*.32,3.36,depth*.52,.095,.15,depth,iron);
 place39(roof,...front);
 (batch.lights67??=[]).push([x+1.5*Math.sin(a),z+1.5*Math.cos(a),i%2?1:2]);
 if(depth>1&&w>4&&o.flag>6&&i!==2){
  const blade=batch.part('blade67',o.start),u=w*.42;
  blade.box(u,4.83,.64,.14,2.28,.68,iron);
  for(const y of [3.85,5.76])blade.box(u,y,.17,.09,.09,.34,iron);
  for(const side of [-1,1]){
   const X=u+side*.075,A=.64+side*.31,B=.64-side*.31;
   const l=(i+.035)/8,r=(i+.965)/8;
   blade.quad([X,3.75,A],[X,3.75,B],[X,5.91,B],[X,5.91,A],cream,[side,0,0],[[l,.624],[r,.624],[r,.501],[l,.501]],-7)
  }
  place39(blade,...front)
 }
 if(w>=3.6){
  const glass=batch.part('arcadeGlass',o.start),tint=C(['416772','485b70','355858','52636f','415568'][i]);
  for(const side of [-1,1]){
   const width=(w-1.45)*.5,cx=side*(.68+width*.5);
   glass.box(cx,1.29,.075,width,2.32,.09,tint);
   glass.box(cx,1.45,.135,width,.085,.025,C('94b5b6'));
   glass.box(cx,.25,.15,width,.36,.17,iron);
   glass.box(side*.69,1.22,.14,.07,2.44,.18,cream);
   if(quality)glass.box(cx,1.35,.14,.045,2.08,.055,iron);
  }
  glass.box(0,1.18,.08,1.28,2.36,.08,C('243f48'));
  glass.box(.48,1.13,.17,.045,.51,.08,cream);
  glass.box(0,2.41,.25,w,.055,.19,C('ffe8ad'));
  place39(glass,...front)
 }
 if(o.flag>7&&depth>1){
  const b=batch.part('balcony',o.start),span=w*.52;
  for(let y=4.03;y<Math.min(quality?18:11,o.flag-1.3);y+=3.6){
   b.box(-w*.12,y,.49,span,.14,.98,cream);
   b.box(-w*.12,y+.94,.94,span,.065,.062,iron);
   for(let k=-2;k<=2;k++)b.box(-w*.12+span*k*.245,y+.5,.94,.05,.9,.052,iron);
   if(quality)for(const k of [-1,1])b.box(-w*.12+k*span*.49,y+.94,.49,.056,.065,.94,iron)
  }
  place39(b,...front)
 }
}

function tileTW(i,j,coarse=false,raw=false){
 const clip=junction36(i*100,j*100),batch=new CityBatch(i,j),m=batch.part("ground",0),x=i*100,z=j*100,pt=(u,v)=>[u,terrain(u,v),v],line=C('e8e2c7');
 for(let a=x;a<x+100;a+=50)for(let b=z;b<z+100;b+=50){
  const h=terrain(a,b);m.quad(pt(a,b),pt(a,b+50),pt(a+50,b+50),pt(a+50,b),C(h>130?'527e62':h>60?'73916a':'a3af93'))
 }
 for(const o of TW.grid.get(cellKey(i,j))||[]){
  const k=o.k,f=o.flag;
  if(k<=12){
   let segment31=-1;const w=k===12?f/3:TW.width[k],color=C(k===12?'45859a':k===11?'384350':'555d65');
   segments(o,(a,b,c,d)=>{
    segment31++;if(Math.max(a,c)<x-110||Math.min(a,c)>x+310||Math.max(b,d)<z-110||Math.min(b,d)>z+310)return;
    const n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/(10)));
    for(let h=0;h<n;h++){
     let u=a+(c-a)*h/n,v=b+(d-b)*h/n,U=u+(c-a)/n,V=v+(d-b)/n;
     if(Math.floor((u+U)/200)!==i||Math.floor((v+V)/200)!==j)continue;
     const m=batch.part(o.path?"deck":k===12?"river":k===11?"runway":"road",o.start);if(o.path){bridge31(batch,m,o,o.path[segment31],u,v,U,V,h,n);continue}
     if(k<=10){
      street32(batch,m,o,a,b,c,d,u,v,U,V,h,n,w,clip,coarse);
      if(h===0)cap32(m,a,b,w*.5,color,.17,-2,clip,o);
      if(h===n-1&&segment31===o.n-2)cap32(m,c,d,w*.5,color,.17,-2,clip,o)
     }
     if(k===12){stripe(m,u,v,U,V,w,color,.08);continue}

     if(k===11)stripe(m,u,v,U,V,w+.85,C('999c97'),.12);
     stripe(m,u,v,U,V,w,color,.17,k<=10?clip:null,o);
     if(!coarse&&k>=2&&k<=5&&n>=2&&h%2===0){
      const len=Math.hypot(U-u,V-v),s=(w*.5+foot32[k]-.32)/len,A=u+(V-v)*s,B=v-(U-u)*s;
      if(clear32(A,B,.38,null)&&!nearProp21(A,B,1,false)&&!blockAt(A,B).some(other=>{if(other===o||other.k>11)return false;let hit=false;segments(other,(a,b,c,d)=>{if(distance2(A,B,a,b,c,d)<(TW.width[other.k]*.5+1)**2)hit=true});return hit})){
       const m=batch.part("tree",[o.start,segment31,h]);tree47(m,A,B,.92,A+B)
      }
     }
     if(k===11)stripe(m,u,v,u+(U-u)*.62,v+(V-v)*.62,k===11?1.35:.16,k===11?line:C('f4c465'),.21)
    }
   })
  }else{
   const X=(o.l+o.r)/2,Z=(o.t+o.b)/2;
   if(Math.floor(X/100)!==i||Math.floor(Z/100)!==j)continue;
   const m=batch.part(k===20?"building":k===21?"park":"water",o.start);if(k===20){building32(m,o);
    if(!coarse&&o.flag>=5&&o.flag<90){
     let best=0,front;
     walls32(o,(x,z,u,v)=>{
      const L=Math.hypot(u-x,v-z);if(L<4)return;
      const midX=(x+u)/2,midZ=(z+v)/2,side=((midX-X)*(v-z)-(midZ-Z)*(u-x))>0?1:-1;
      const a=Math.atan2(side*(v-z),side*(x-u));
      if(!clear32(midX+.62*Math.sin(a),midZ+.62*Math.cos(a),.22,null))return;
      if(L>=14){
       const count=Math.min(6,Math.floor(L/7));
       for(let j=0;j<count;j++){
        const f=(j+.5)/count;
        if(Math.abs(f-.5)*L<6.3)continue;
        const X1=x+(u-x)*f,Z1=z+(v-z)*f;
        if(!facade50(X1,Z1,a,4.94,.34))continue;
        const board=batch.part('storeSign',[o.start,x,z,j]),id=(Math.floor(o.start/2)+j+1)%5;
        board.box(0,2.86,.12,4.94,1.04,.24,C(signs39[id][2]));
        sign39(board,0,2.86,.26,4.86,.99,id);
        place39(board,X1,Z1,a)
       }
      }
      if(L>best&&facade50(midX,midZ,a,Math.min(7,L-.5),.62)){best=L;front=[midX,midZ,a]}
     });
     if(front){
      const m=batch.part('shop',o.start),w=Math.min(7,best-.5),i=Math.floor(o.start/2)%5;
      front47(batch,o,front,w,i);
      m.box(0,3.31,.27,w,.26,.57,C(signs39[i][2]));
      sign39(m,0,2.89,.555,Math.min(4.1,w),.78,i);
      for(let y=4.1;y<Math.min(17,o.flag-.6);y+=3.6){
       m.box(w*.32,y,.24,.86,.56,.45,C('c6cdc7'));
       m.tube([w*.32,y,.47],[w*.32,y,.49],.218,.218,C('495963'),8)
      }
      place39(m,...front)
     }
    }
    continue}
   if(k===21&&!coarse)grove47(batch,o);
   segments(o,(a,b,c,d)=>{const p=(u,v)=>[u,terrain(u,v)+.06,v];m.tri(p(X,Z),p(a,b),p(c,d),C(k===21?'719958':'428296'),[0,1,0])})
  }
 }
 return raw?batch:batch.upload()
}
function drawTW(range,focus){
 if(!TW.models)return;
 const main=!!focus,compact=!quality&&navigator.maxTouchPoints>0;
 if(main)outskirts();
 const I=Math.floor(px/100),J=Math.floor(pz/100);
 const vx=main?focus[0]-camera[0]:0,vz=main?focus[2]-camera[2]:0;
 const a=Math.atan2(vx,-vz),sn=Math.sin(a),cs=Math.cos(a);
 const fov=Math.atan(Math.tan(Math.PI/5.5)*canvas.width/canvas.height);
 const Cx=main?Math.cos(fov):0,Sx=main?Math.sin(fov):0;
 const radius=range===205?132:range===245?195:range;
 const flying=drive===jet&&jet.h>45;
 for(let i=I-3;i<=I+3;i++)for(let j=J-3;j<=J+3;j++){
  const x=i*100+50,z=j*100+50,d=Math.hypot(x-px,z-pz);
  if(d>Math.min(compact?231:275,radius)+71)continue;
  if(main&&started&&!flying){
   const dx=x-camera[0],dz=z-camera[2],forward=dx*sn-dz*cs;
   if(forward< -90||Math.abs(dx*cs+dz*sn)*Cx-forward*Sx>95)continue
  }
  const key=cellKey(i,j),near=d<(quality?155:compact?103:128)&&(!flying||jet.h<135);
  let cell=TW.cache.get(key);
  if(!cell||near&&cell.coarse||!cell.coarse&&(cell.detail47!==quality||d>(quality?212:compact?142:185))){
   if(cell)gl.deleteBuffer(cell.buf);
   cell=tileTW(i,j,!near);
   Object.assign(cell,{i,j,coarse:!near,detail47:quality});TW.cache.set(key,cell)
  }
  draw(cell)
 }
 if(main)for(const [key,cell] of TW.cache){
  if(Math.abs(cell.i-I)>3||Math.abs(cell.j-J)>3){gl.deleteBuffer(cell.buf);TW.cache.delete(key)}
 }
 for(const site of sites39){const d=Math.hypot(site.x-px,site.z-pz);if(d<Math.min(300,range+35))draw(d<(quality?112:75)?site.near:site.far)}
 for(const p of TW.models)if(Math.hypot(p.x-px,p.z-pz)<(main?850:range+150))draw(p.gpu,matrix(p.x,.22,p.z))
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
 for(let i=0;i<m.a.length;i+=12){m.a[i+1]/=3;m.a[i]*=TW.fits[id];m.a[i+2]*=TW.fits[id]}
 return {id,x,z,mesh:m,gpu:m.upload()}
}
const nav66={goal:null,path:[],worker:null,id:0,key:'',pending:false,at:-10};
function bays66(ignore=null){
 const p=sites39[2],vehicles=[...cars,...others.values(),...police];
 return Array.from({length:6},(_,i)=>{
  const u=(i-2.5)*2.73,x=p.x+u*Math.cos(p.a)-3*Math.sin(p.a),z=p.z-u*Math.sin(p.a)-3*Math.cos(p.a);
  return {x,z,free:!vehicles.some(o=>o!==ignore&&o.model>=0&&!o.upper&&!(o.returnAt>elapsed)&&Math.hypot(o.x-x,o.z-z)<2.55)}
 })
}
function setup66(){
 const n=nav66;
 if(n.worker||n.failed)return;
 try{
  const w=n.worker=new Worker('taipei/router66.js');
  w.onerror=()=>{n.pending=false;n.failed=true;w.terminate();n.worker=null};
  w.onmessage=({data})=>{
   if(data.id!==n.id)return;
   n.pending=false;n.path=data.path;n.at=elapsed
  };
  const edges=new Int16Array(TW.roads.reduce((l,o)=>l+4*(o.n-1),0));
  let i=0;
  for(const o of TW.roads)if(o.k>=1&&o.k<=10)
   segments(o,(x,z,u,v)=>{edges[i++]=Math.round(x*3);edges[i++]=Math.round(z*3);edges[i++]=Math.round(u*3);edges[i++]=Math.round(v*3)});
  w.postMessage({edges:edges.subarray(0,i)},[edges.buffer])
 }catch{n.failed=true;n.worker=null}
}
function path66(goal){
 const n=nav66,[x,z]=goal,e=town41.incident,incident=closed45(e)?[e.x,e.z]:null;
 if(drive===jet)return [];
 const key=[Math.round(x/6),Math.round(z/6),incident].join('/');
 if(key!==n.key){n.key=key;n.path=[];n.pending=false;n.at=-10;n.id++}
 if(!n.pending&&elapsed-n.at>1&&(!n.from||n.at<0||Math.hypot(px-n.from[0],pz-n.from[1])>24)){
  setup66();
  if(n.worker){
   n.from=[px,pz];n.pending=true;
   n.worker.postMessage({id:++n.id,from:n.from,goal:[x,z],incident})
  }
 }
 const path=n.path;
 let closest=0,d=Infinity;
 for(let i=0;i<Math.min(22,path.length);i++){
  const dist=Math.hypot(px-path[i][0],pz-path[i][1]);
  if(dist<d){closest=i;d=dist}
 }
 if(closest)path.splice(0,closest);
 return path
}
function map66(m,scale,big){
 if(!big&&Math.hypot(px-sites39[2].x,pz-sites39[2].z)<145){
  const lot=sites39[2];m.save();m.translate(lot.x,lot.z);m.rotate(-lot.a);
  bays66().forEach((b,i)=>{m.fillStyle=b.free?'#57ffd2':'#fc705f';m.fillRect((i-2.5)*2.73-1,-5.4,2,4.8)});
  m.restore()
 }
 if(!contract&&!onRun()&&!rally61()&&!nav66.goal)return;
 const goal=objectivePoint(),[x,z]=goal,points=path66(goal);
 m.save();m.lineWidth=2.8/scale;m.lineJoin='round';m.strokeStyle='#ffcc59';
 function connector(a,b,c,d){
  m.setLineDash([4/scale,4/scale]);m.beginPath();m.moveTo(a,b);m.lineTo(c,d);m.stroke();m.setLineDash([])
 }
 if(points.length){
  connector(px,pz,...points[0]);m.beginPath();m.moveTo(...points[0]);
  for(const point of points)m.lineTo(...point);
  m.stroke();connector(...points[points.length-1],x,z)
 }else connector(px,pz,x,z);
 m.fillStyle='#ffcc59';m.beginPath();m.arc(x,z,4/scale,0,7);m.fill();m.restore()
}
function guide66(){
 const n=nav66;
 if(!n.goal||contract||onRun()||rally61()||insideFlat||rider31)return;
 if(n.goal[2]==='信義停車場'&&elapsed>=(n.check||0)){
  n.check=elapsed+.5;
  const bays=bays66(drive);
  if(!bays.some(b=>b.free&&b.x===n.goal[0]&&b.z===n.goal[1])){
   const b=bays.find(b=>b.free);
   if(!b){n.goal=null;updateTask();return toast('停車場已滿 · 導航結束')}
   n.goal=[b.x,b.z,'信義停車場'];n.key='';toast('車格已占用 · 已改選空位')
  }
 }
 const [x,z,name]=n.goal,d=Math.hypot(x-px,z-pz);
 if(d<(name==='信義停車場'?1.5:8)&&!upper&&drive!==jet&&(name!=='信義停車場'||!drive||Math.abs(drive.speed)<.6)){n.goal=null;toast('抵達 · '+name);updateTask();return}
 if(stars||drive?.damage>=80)return;
 const path=path66(n.goal);
 let total=0,a=px,b=pz;
 for(const [u,v] of path){total+=Math.hypot(u-a,v-b);a=u;b=v}
 total+=Math.hypot(x-a,z-b);
 const [u,v]=path.find(([a,b])=>Math.hypot(a-px,b-pz)>10)||n.goal;
 const angle=Math.atan2(u-px,pz-v)-heading;
 const arrow=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(angle*4/Math.PI)+8)%8];
 $('objective').textContent=arrow+' '+name+' · '+Math.ceil(total)+' m'+(path.length>1?'':n.pending?' 計算中':' 直線')
}
function choose66(){
 const el=$('nav66');el.replaceChildren(new Option('道路導航 · 選擇目的地',''),new Option('取消導航','off'));
 TW.pins.forEach(([name],i)=>el.add(new Option(name,i)));
 const free=bays66().filter(b=>b.free);
 el.add(new Option('信義停車場 · '+free.length+'/6 空位','park'));
 el.value='';el.disabled=!!(insideFlat||rider31||contract||onRun()||rally61());
 el.onchange=()=>{
  const id=el.value;if(!id)return;
  if(id==='off'){nav66.goal=null;updateTask()}
  else if(id==='park'){
   const bay=bays66().find(b=>b.free);
   if(!bay){el.value='';return toast('停車場已滿')}
   nav66.goal=[bay.x,bay.z,'信義停車場']
  }else{
   const p=TW.stops[+id];if(!p)return;
   nav66.goal=[p.x,p.z,TW.pins[+id][0]]
  }
  nav66.key='';$('atlas18').close();toast(nav66.goal?'導航至 '+nav66.goal[2]:'導航已取消')
 }
}

function cityMap(m,big){
 const scale=big?.051:.7;
 m.save();m.fillStyle='#142f3c';m.fillRect(0,0,m.canvas.width,m.canvas.height);
 m.translate(big?570:90,big?346:90);m.scale(scale,scale);if(!big)m.translate(-px,-pz);
 if(big){
  if(!TW.atlas){
   const a=TW.atlas=document.createElement('canvas');a.width=a.height=1000;const c=a.getContext('2d');
   c.translate(500,500);c.scale(.075,.075);
   c.fillStyle='#283947';c.fillRect(-20000/3,-20000/3,40000/3,40000/3)
   c.strokeStyle='#759298';c.lineWidth=8;c.beginPath();
   for(const o of TW.roads)if(o.k<=5)segments(o,(x,z,u,v)=>{c.moveTo(x,z);c.lineTo(u,v)});c.stroke()
  }
  m.drawImage(TW.atlas,-20000/3,-20000/3,40000/3,40000/3)
 }else{
  const list=new Set;
  for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)for(const o of blockAt(px+i*100,pz+j*100))list.add(o);
  for(const o of list)if(o.k<=12){m.strokeStyle=o.k===12?'#247392':o.k<5?'#d3c7a3':'#82969a';m.lineWidth=TW.width[o.k]||o.flag;m.beginPath();segments(o,(x,z,u,v)=>{m.moveTo(x,z);m.lineTo(u,v)});m.stroke()}
  if(town41.incident){
   const e=town41.incident;m.strokeStyle='#ffaf49';m.lineWidth=2;m.beginPath();m.arc(e.x,e.z,8+2*Math.sin(elapsed*4),0,Math.PI*2);m.stroke()
  }
  for(const c of scene51()?.cars||cars){if(c.returnAt>elapsed)continue;if(c.unit41!=null){m.fillStyle=['#53bbff','#6ef7ce','#ff5052','#ffb433'][c.unit41];m.fillRect(c.x-4,c.z-4,8,8);continue}m.fillStyle=c.own?'#ffb546':'#dce9f0';m.fillRect(c.x-2,c.z-2,4,4)}
 }
 if(joined)roomMap49(m,scale);
 map66(m,scale,big);
 m.translate(px,pz);m.rotate(heading);m.scale(1/scale,1/scale);m.fillStyle='#46ffdd';m.beginPath();m.moveTo(0,-12);m.lineTo(8,9);m.lineTo(0,6);m.lineTo(-8,9);m.fill();m.restore();
 if(big){
  m.textAlign='left';m.fillStyle='#ecfaf5';m.font='bold 30px sans-serif';m.fillText('大台北  /  1:3',24,49);
  m.font='18px sans-serif';m.fillText('點選目的地移動',24,83);
  TW.pins.forEach(([name,x,z],i)=>{
   const u=i<6?16:934,v=128+i%6*78;
   m.fillStyle='#254b57';m.fillRect(u,v,205,60);m.fillStyle='#ffcf76';m.font='bold 22px sans-serif';m.fillText((i+1)+'   '+name,u+11,v+38);
   m.beginPath();m.arc(570+x*scale,346+z*scale,5,0,7);m.fill()
  });m.fillStyle='#ddd';m.font='17px sans-serif';m.fillText('© OpenStreetMap contributors · ODbL    /    AWS Terrain Tiles · SRTM',265,683)
 }
}
function driveTo(id,enter=false){if(rider31)return;
 const p=TW.stops[id];if(!p)return;
 for(const other of cars.slice(1))if(!other.traffic&&other.slot52==null&&other.unit41==null&&Math.hypot(other.x-p.x,other.z-p.z)<7){
  other.x=p.x+Math.sin(p.a)*13;other.z=p.z-Math.cos(p.a)*13
 }
 stopInput();entry23=null;upper=false;py=vy=0;
 let c=cars[0];Object.assign(c,p,{speed:0,roll:0,steer:0,lean:0,pitch:0,slip:0,returnAt:0,upper:false,motion:null});
 if(enter)board(c);else{drive=null;px=p.x-3.6*Math.sin(p.a);pz=p.z+3.6*Math.cos(p.a);yaw=heading=p.a;setMode()}
 camera=[px-7*Math.sin(yaw),ground(px,pz)+4,pz+7*Math.cos(yaw)];TW.area=TW.pins[id][0];TW.until=0;toast(TW.area+' · '+(p.name||'周邊道路'))
}
function initCity(){
 init39();
 if(!airportGPU37.length)build37();
 TW.models=TW.pins.slice(0,5).map(([,x,z],i)=>landmark(i,x,z));
 TW.stops=TW.pins.map(([,x,z])=>closestRoad(x,z,320,true)||closestRoad(x,z,2400));
 const stop=i=>{const p=TW.stops[i];return [p.x,p.z,TW.pins[i][0]]};
 tasks.air60.points=[stop(5),stop(3),stop(0),stop(11)];
 tasks.parcel56.points=[stop(11),stop(3),stop(5)];tasks.express56.points=[stop(0),stop(11)];
 tasks.courier.points=[stop(3),stop(11)];tasks.cabJob.points=[stop(8),stop(1)];tasks.busJob.points=[stop(2),stop(1),stop(4)];
 target.x=TW.stops[11].x;target.z=TW.stops[11].z;
 cars.length=5;riders.length=npcs.length=0;
 const lot=sites39[2];
 for(const [i,u] of [-6.825,-1.365,4.095].entries()){
  cars.push({x:lot.x+u*Math.cos(lot.a)-3*Math.sin(lot.a),z:lot.z-u*Math.sin(lot.a)-3*Math.cos(lot.a),a:Math.PI-lot.a,model:i%2,paint:[3,1,4][i],speed:0,roll:0,slot52:i,park31:lot})
 }
 for(const [i,j] of [[1,6],[2,3],[3,8],[4,2]])Object.assign(cars[i],TW.stops[j]);
 const templates=['utility','roadSign','bin'].map(k=>posts21.find(o=>o.kind===k&&o.mesh)).filter(Boolean);
 templates.push(...decor45());town41.props45=templates;posts21.length=0;sectors21.clear();plan49();
 for(let j=0;j<TW.stops.length;j++){
  const p=TW.stops[j];if(!p)continue;
  templates.forEach((o,i)=>{
   let d=(i-1)*13,x=p.x+Math.cos(p.a)*6+Math.sin(p.a)*d,z=p.z+Math.sin(p.a)*6-Math.cos(p.a)*d;
   if(nearProp21(x,z,1.4,false)||!clear32(x,z,o.r+.26,null))return;const prop=solid21(x,z,o.r,o.kind);prop.mesh=o.mesh;prop.y=ground(x,z);posts21.push(prop)
  })
 }
 for(const [el,i] of [['west',6],['sea19',7],['east',1]]){
  $(el).textContent='前往'+TW.pins[i][0];$(el).onclick=()=>{if(!stars&&!contract&&!inTeam()){$('life').close();driveTo(i,true)}}
 }
 const pick=$('places33');
 const tour39=['信義街區 · 島嶼便利店','信義街區 · 福城加油站','信義街區 · 停車場'];
 tour39.forEach((name,i)=>pick.add(new Option(name,String(100+i))));
 TW.pins.forEach(([name],i)=>pick.add(new Option(name,String(i))));
 function travel33(id){
  if(stars||contract||inTeam()||insideFlat||rider31||drive&&drive!==cars[0]||flip23)return;
  if(id>=100){
   const p=sites39[id-100];if(!p)return;
   if(drive){$('atlas18').close();return toast('請先下車再步行前往街區')}
   const c=Math.cos(p.a),s=Math.sin(p.a);
   for(const offset of [0,-3,3,-6,6]){
    const x=p.x+11*s+offset*c,z=p.z+11*c-offset*s;
    if(occupied(x,z,.4)||cars.some(o=>Math.hypot(o.x-x,o.z-z)<3))continue;
    $('atlas18').close();stopInput();entry23=null;upper=false;py=vy=0;
    px=x;pz=z;yaw=heading=-p.a;elevation35=.12;setMode();TW.until=0;toast(tour39[id-100]);return
   }
   $('atlas18').close();return toast('入口暫時受阻')
  }
  if(id===5&&!drive)return $('airport').click();
  $('atlas18').close();driveTo(id,!!drive)
 }
 pick.onchange=()=>{if(pick.value!=='')travel33(Number(pick.value));pick.value=''};
 $('overview').onclick=e=>{
  if(stars||contract||inTeam()||insideFlat||drive&&drive!==cars[0]||flip23)return;
  const b=e.target.getBoundingClientRect(),x=(e.clientX-b.left)*1160/b.width,y=(e.clientY-b.top)*700/b.height;
  if((x<225||x>925)&&y>=128&&y<596)travel33(Math.floor((y-128)/78)+(x>925?6:0));
 };
 driveTo(0);
}
// Continue along actual adjacent road segments, preferring a straight approach.
function nextLeg33(c){
 const [fromX,fromZ,x,z]=c.leg;
 let next=null,best=-.25;
 for(const road of blockAt(x,z)){
  if(road.k>7||road.path||road.flag===2)continue;
  segments(road,(a,b,u,v)=>{
   if(u===x&&v===z){u=a;v=b}
   else if(a!==x||b!==z)return;
   if(u===fromX&&v===fromZ)return;
   const d=Math.hypot(u-x,v-z);
   if(!d)return;
   const scene=town41.incident;
   const avoid=closed45(scene)&&distance2(scene.x,scene.z,x,z,u,v)<36&&Math.hypot(u-scene.x,v-scene.z)<Math.hypot(x-scene.x,z-scene.z);
   const score=(avoid?-2:0)+((u-x)*Math.sin(c.a)-(v-z)*Math.cos(c.a))/d+(road===c.road?.14:0);
   if(score<=best)return;
   best=score;next={road,leg:[x,z,u,v]}
  })
 }
 if(!next){c.stopped33=!closed45(town41.incident);c.speed=0;c.braking=true;return false}
 c.leg=next.leg;c.road=next.road;
 return true
}
// Stream only nearby households. The same street and side always use the same daily route.
const town41={tick:0,incident:null,rides:[],serial:0,peak:false,limit:14};
// 56 days and 200 rain cycles per 28000-second relay clock period.
const shared50=()=>joined&&v49&&!climateMode;
const worldTime50=()=>shared50()?clock49():weatherTime;
const hour41=()=>climateMode?[0,10,17.8,22,23,13][climateMode]:(9.5+worldTime50()*(shared50()?.048:.05))%24;
const distance41=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function schedule41(n,h){
 const t=(h+24-n.shift)%24;
 if(t<6.5||t>=21)return ['回家',0];
 if(t<8.5)return ['通勤',n.commute?1:n.last];
 if(t<10&&n.model===1)return ['買早餐',n.market];
 if(t<12)return ['上班',n.last];
 if(t<13.5)return ['午餐',n.market];
 if(t>=15&&t<15.5&&n.model===2)return ['下午茶',n.market];
 if(t<17.5)return ['工作',n.last];
 if(t<19.5)return ['採買',n.market];
 return ['返家',0]
}
function edges41(x,z){
 const result=[];
 for(const o of blockAt(x,z)){
  if(o.path||o.k<2||o.k>7||o.flag===2||x<o.l||x>o.r||z<o.t||z>o.b)continue;
  segments(o,(a,b,c,d)=>{
   if(x===c&&z===d){c=a;d=b}
   else if(x!==a||z!==b)return;
   const l=Math.hypot(c-x,d-z);
   if(l>.4)result.push({x:c,z:d,o,l,u:(c-x)/l,v:(d-z)/l})
  })
 }
 return result
}
function viable41(a,b,r){
 const steps=Math.ceil(distance41(a,b)/1.2);
 for(let j=1;j<=steps;j++){
  const x=a.x+(b.x-a.x)*j/steps,z=a.z+(b.z-a.z)*j/steps;
  if(occupied(x,z,r)||nearProp21(x,z,r,false))return false
 }
 return true
}
function resident41(o,x,z,u,v,side,seed){
 const length=Math.hypot(u-x,v-z),a=(u-x)/length,b=(v-z)/length;
 const w=(TW.width[o.k]*.5+foot32[o.k]*.54)*side;
 const at=t=>({x:x+a*t-b*w,z:z+b*t+a*w});
 const route=[at(3),at(length*.48),at(length-3)];
 if(occupied(route[0].x,route[0].z,.26)||!viable41(route[0],route[2],.25))return;
 let X=u,Z=v,A=a,B=b,dist=length;
 // Continue around the block; wait before crossing a side street.
 for(let j=0;j<4&&dist<85;j++){
  const choices=edges41(X,Z).filter(q=>q.l>=9&&q.l<65&&q.u*A+q.v*B>-.15);
  choices.sort((p,q)=>(q.u-p.u)*A+(q.v-p.v)*B);
  const next=choices.find(q=>{
   const offset=side*(TW.width[q.o.k]*.5+foot32[q.o.k]*.54);
   q.entry={x:X+q.u*3-q.v*offset,z:Z+q.v*3+q.u*offset};
   q.exit={x:q.x-q.u*3-q.v*offset,z:q.z-q.v*3+q.u*offset};
   return viable41(route.at(-1),q.entry,.25)&&viable41(q.entry,q.exit,.25)
  });
  if(!next)break;
  next.entry.cross=[X,Z,A,B];route.push(next.entry,next.exit);
  X=next.x;Z=next.z;A=next.u;B=next.v;dist+=next.l
 }
 const last=route.length-1,market=route.reduce((m,q,i)=>i>0&&i<last&&distance41(q,sites39[0])<distance41(route[m],sites39[0])?i:m,1);
 const n={house:o.start+':'+side,route,last,market,shift:((seed%11)-5)*.16,commute:seed%3===0,model:seed%3,pace:1.13+seed%7*.064,dir:1,a:Math.atan2(a,-b),angle:-Math.atan2(a,-b),role:['店員','上班族','技師'][seed%3]};
 n.index=seed%route.length;Object.assign(n,{x:route[n.index].x,z:route[n.index].z});
 return n
}
function stream41(){
 const hour=hour41(),peak=hour>=7&&hour<9||hour>=17&&hour<19.5,night=hour<6||hour>=22;
 town41.peak=peak;town41.limit=peak?20:night?7:14;
 const target=peak?22:night?6:16;
 for(let i=npcs.length-1;i>=0;i--){
  const n=npcs[i],d=distance41(n,{x:px,z:pz});
  if(!n.motion&&(d>185||npcs.length>target&&d>55))npcs.splice(i,1)
 }
 for(let i=cars.length-1,total=cars.filter(c=>c.traffic).length;i>=5&&total>town41.limit;i--){
  const c=cars[i];if(c.traffic&&c!==drive&&distance41(c,{x:px,z:pz})>95&&!c.motion){cars.splice(i,1);total--}
 }
 if(npcs.length>=target)return;
 const seen=new Set([...npcs,...town41.rides.map(q=>q.n)].map(n=>n.house)),pool=[],roads=new Set;
 // Two short, unobstructed routes from the arcade to the shops in Xinyi.
 const store=sites39[0];
 if(Math.hypot(px-store.x,pz-store.z)<112)for(const side of [-1,1]){
  const house='market'+side;
  if(seen.has(house)||npcs.length>=target)continue;
  const route=[[side*7,8.4],[side*4.5,8.4],[side*4.5,5.1],[side*1.6,5.1]].map(([u,v])=>({
    x:store.x+u*Math.cos(store.a)+v*Math.sin(store.a),z:store.z-u*Math.sin(store.a)+v*Math.cos(store.a)
  }));
  npcs.push({...route[0],house,route,index:0,market:2,last:3,shift:side*.33,pace:1.21,role:side===1?'茶房店員':'超商店員',model:side+1,dir:side,a:0,angle:0})
 }
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const o of blockAt(px+i*100,pz+j*100)){
  if(roads.has(o)||o.path||o.k<2||o.k>7||o.flag===2)continue;roads.add(o);
  segments(o,(x,z,u,v)=>{
   const l=Math.hypot(x-u,z-v),d=Math.hypot((x+u)/2-px,(z+v)/2-pz);
   if(l>14&&l<85&&d<132)pool.push({o,x,z,u,v,d})
  })
 }
 pool.sort((p,q)=>p.d-q.d);
 for(const {o,x,z,u,v} of pool){
  if(npcs.length>=target)break;
  const seed=o.start%997,side=seed%2?1:-1,key=o.start+':'+side;
  if(seen.has(key))continue;
  const n=resident41(o,x,z,u,v,side,seed);
  if(n&&Math.hypot(n.x-px,n.z-pz)>5&&!npcs.some(p=>distance41(p,n)<1.7)){
   npcs.push(n);seen.add(key)
  }
 }
}
function walk41(n,dt){
 if(n.down53>elapsed){n.waiting=true;n.stumble=Math.min(.8,(n.down53-elapsed)*3);return}
 if(n.down53){n.down53=0;n.stumble=0}
 if(n.motion||!n.route)return;
 const [act,goal]=schedule41(n,hour41());
 if(!n.crossing&&!n.fear&&!(n.call41>elapsed)&&n.social60>elapsed&&!town41.incident&&!nearby54(n)&&
    !(alarm48&&alarm48.until>elapsed)&&!(drive&&distance41(n,drive)<9)){
  n.waiting=true;n.activity='街坊聊天';return
 }
 n.activity=act;n.phone55=false;
 if(n.call41>elapsed){n.activity='通報事故';n.waiting=true;return}
 const incident=town41.incident;
 const alarm=alarm48&&alarm48.until>elapsed&&distance41(n,alarm48)<12?alarm48:nearby54(n);
 const danger=alarm||(incident&&distance41(n,incident)<15&&incident.phase!=='返隊'?incident:drive&&drive!==jet&&Math.abs(drive.speed)>5&&distance41(n,drive)<6?drive:null);
 if(!danger&&!drive&&!n.fear&&!n.crossing&&!n.motion){
  const d=Math.hypot(n.x-px,n.z-pz);
  if(d<3.3&&!(n.greet48>elapsed)){n.look48=elapsed+1.55;n.greet48=elapsed+21}
  if(n.look48>elapsed&&d<5){
   n.angle=Math.atan2(n.x-px,n.z-pz);n.waiting=true;n.activity='揮手招呼';return
  }
 }
 if(danger)n.look48=0;
 if(danger){
  if(!n.fear&&!n.crossing)n.next=null;n.fear=2.4;n.fleeTo=distance41(n.route[0],danger)>distance41(n.route[n.last],danger)?0:n.last
 }
 n.fear=Math.max(0,(n.fear||0)-dt);
 const dest=n.fear?n.fleeTo:goal;
 if(n.fear)n.activity=alarm?'受驚避讓':'避讓';
 if(n.index===dest&&distance41(n,n.route[n.index])<.28){
  n.phone55=!n.fear&&dest!==0&&(elapsed+n.shift*10+20)%18<3;
  n.waiting=true;n.activity=n.phone55?'查看手機':n.fear?'避讓':act==='通勤'&&n.commute?'候車':dest===0?'在家':act;return
 }
 if(!danger&&!n.fear&&!n.crossing&&!town41.incident&&!(n.chatAfter60>elapsed)&&!n.route[n.index].cross){
  n.chatAfter60=elapsed+2;
  const other=npcs.find(o=>o!==n&&o.route&&!o.down53&&!o.motion&&!o.fear&&!o.crossing&&
    !(o.call41>elapsed)&&!(o.chatAfter60>elapsed)&&distance41(n,o)<1.65&&distance41(n,o)>.55);
  if(other){
   n.angle=Math.atan2(n.x-other.x,n.z-other.z);other.angle=n.angle+Math.PI;
   for(const person of [n,other]){
    person.social60=elapsed+2.6;person.chatAfter60=elapsed+35;person.waiting=true;person.activity='街坊聊天'
   }
   return
  }
 }
 if(n.next==null)n.next=n.index===dest?dest:n.index+Math.sign(dest-n.index);
 const p=n.route[n.next],d=distance41(p,n);
 if(d<.14){n.index=n.next;n.next=null;n.crossing=false;return}
 const cross=n.route[Math.max(n.index,n.next)].cross;
 if(cross&&!n.crossing){
  const phase=phase39(...cross);
  if(phase>=0&&(clock49()+phase)%28>=9||cars.some(c=>Math.abs(c.speed)>1&&distance41(c,n)<7)){
   n.activity='等候過街';n.waiting=true;return
  }
  n.crossing=true
 }
 const a=Math.atan2(p.x-n.x,n.z-p.z),step=Math.min(d,dt*(n.fear?3.7:n.pace*(1+.16*rainAmount+(act==="通勤"?.1:0))));
 const x=n.x+Math.sin(a)*step,z=n.z-Math.cos(a)*step;
 if(occupied(x,z,.22)||nearProp21(x,z,.22,false)||cars.some(c=>!c.upper&&Math.hypot(c.x-x,c.z-z)<1.46)){
  n.waiting=true;n.activity='讓車';return
 }
 n.x=x;n.z=z;n.waiting=false;n.a=a;n.angle=-a
}
function bus41(c,dt){
 if((c.model!==2&&!c.taxi46)||!c.traffic)return false;
 if(c.stopUntil>elapsed){c.speed=0;c.braking=true;c.door=1;c.doorUntil=elapsed+.25;return true}
 if(c.stopUntil){c.stopUntil=0;c.nextStop=elapsed+18}
 if(c.nextStop>elapsed||town41.incident||c.motion)return false;
 const n=npcs.find(n=>!n.motion&&!n.fear&&(n.activity==='候車'||c.taxi46&&n.activity==='採買')&&distance41(n,c)<8);
 if(!n||c.guests>=(c.taxi46?1:9))return false;
 c.stopUntil=elapsed+3;c.speed=0;c.braking=true;
 npcs.splice(npcs.indexOf(n),1);c.guests=(c.guests||0)+1;
 town41.rides.push({n,c,until:elapsed+(c.taxi46?18:12)});return true
}
function rides41(){
 for(let i=town41.rides.length-1;i>=0;i--){
  const {n,c,until}=town41.rides[i];
  if(elapsed<until&&c.traffic&&cars.includes(c))continue;
  town41.rides.splice(i,1);c.guests=Math.max(0,(c.guests||0)-1);
  if(!c.traffic||!c.leg||!cars.includes(c)||npcs.some(p=>p.house===n.house))continue;
  const [a,b,u,v]=c.leg,l=Math.hypot(u-a,v-b);
  if(l<10||!foot32[c.road.k]){if(elapsed<until+20){town41.rides.push({n,c,until});c.guests++}continue}
  const w=TW.width[c.road.k]*.5+foot32[c.road.k]*.54;
  const along=((c.x-a)*(u-a)+(c.z-b)*(v-b))/l;
  let stop=null;
  for(const off of [0,1.6,-1.6,3,-3]){
   const t=Math.max(1,Math.min(l-1,along+off))/l;
   const x=a+(u-a)*t-(v-b)*w/l,z=b+(v-b)*t+(u-a)*w/l;
   if(!occupied(x,z,.25)&&!nearProp21(x,z,.25,false)){stop={x,z};break}
  }
  if(!stop){
   if(elapsed<until+20){town41.rides.push({n,c,until});c.guests++}continue
  }
  const {x,z}=stop;
  c.stopUntil=elapsed+2;c.speed=0;
  const next=resident41(c.road,a,b,u,v,1,c.road.start%997);
  if(next){
   Object.assign(next,{commute:false,role:n.role,model:n.model,x,z,index:1,next:1,house:n.house,shift:n.shift});
   npcs.push(next)
  }else{
   n.commute=false;n.waiting=false;npcs.push(n)
  }
 }
}
// Trace the nearest accessible road backwards to an approach outside the crash site.
function route41(e){
 let best=null,min=45;
 for(const o of blockAt(e.x,e.z)){
  if(o.k<2||o.k>7||o.path||o.flag===2)continue;
  segments(o,(a,b,x,z)=>{
   const d=Math.sqrt(distance2(e.x,e.z,a,b,x,z));
   if(d>=min)return;
   const l=Math.hypot(x-a,z-b);if(l<1)return;
   const t=Math.max(0,Math.min(1,((e.x-a)*(x-a)+(e.z-b)*(z-b))/(l*l)));
   min=d;best=[{x:a+t*(x-a),z:b+t*(z-b)},{x:a,z:b},{x,z}]
  })
 }
 if(!best)return [];
 const [start,...ends]=best,queue=ends.map(p=>({path:[start,p],length:distance41(start,p)})),seen=new Set;
 let result=[];
 for(let i=0;i<queue.length&&i<100;i++){
  const {path,length}=queue[i],p=path.at(-1),key=p.x*65536+p.z;
  if(seen.has(key))continue;seen.add(key);
  if(length>22&&distance41(start,p)>18){
   const line=[start];
   for(let j=1;j<path.length;j++){
    const a=path[j-1],b=path[j],d=distance41(a,b);
    for(let k=1;k<=Math.ceil(d);k++){
     const t=k/Math.ceil(d),v={x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t};
     if(occupied(v.x,v.z,1.04)||nearProp21(v.x,v.z,.9,false))break;
     line.push(v);if(line.length>=86)break
    }
    if(line.length>=86||distance41(line.at(-1),b)>1)break
   }
   if(line.length>result.length)result=line;
   if(result.length>=71)break
  }
  for(const q of edges41(p.x,p.z))if(!seen.has(q.x*65536+q.z))queue.push({path:path.concat(q),length:length+q.l})
 }
 return result
}
const chips45=[],parts45=[],closed45=e=>e&&e.phase!=='返隊'&&e.work<10;
function scatter45(c,s){
 if(c.upper||s<16||elapsed<(c.scatter45||0))return;
 c.scatter45=elapsed+.6;
 for(let i=0;i<Math.min(16,s/2)&&chips45.length<80;i++){
  const t=Math.random()*6.283,k=1+Math.random()*4;
  chips45.push({x:c.x,z:c.z,y:.85,v:1+Math.random()*2,u:k*Math.sin(t),w:k*Math.cos(t),a:t,age:0,id:i%3})
 }
}
function clearPost45(o){
 for(const q of o.contacts){
  const list=sectors21.get(sector21(q.x,q.z)),i=list?.indexOf(q);
  if(i>=0)list.splice(i,1)
 }
 physics23.removeRigidBody(o.body);debris23.delete(o);
 o.contacts=[];o.body=null;o.tilt=0;o.rate=0
}
// Reuse the same meshes for nearby street furniture and retire distant colliders.
function stream45(){
 const types=town41.props45;if(!types?.length)return;
 for(let i=posts21.length-1;i>=0;i--){
  const p=posts21[i];
  if(!p.stream45||p.body||Math.hypot(p.x-px,p.z-pz)<185)continue;
  const list=sectors21.get(sector21(p.x,p.z)),j=list.indexOf(p);
  if(j>=0)list.splice(j,1);
  shaking21.delete(p);posts21.splice(i,1)
 }
 if(drive===jet&&jet.h>15||upper)return;
 const roads=new Set();
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)for(const o of blockAt(px+100*i,pz+100*j))if(o.k>=2&&o.k<=6&&!o.path&&o.flag!==2)roads.add(o);
 for(const road of roads){
  if(posts21.length>=152)break;
  segments(road,(a,b,u,v)=>{
   const dx=u-a,dz=v-b,d=Math.hypot(dx,dz);
   if(d<18)return;
   const n=Math.ceil(d/40);
   for(let k=0;k<n&&posts21.length<152;k++){
    const t=(k+.5)/n,seed=Math.abs(Math.floor(a*3+b+road.start+k*7)),side=seed%2?1:-1;
    const item=types[seed%types.length],w=side*(TW.width[road.k]*.5+item.r+.48);
    const x=a+t*dx-dz*w/d,z=b+t*dz+dx*w/d;
    if(Math.hypot(x-px,z-pz)>135||nearProp21(x,z,7,false)||!clear32(x,z,item.r+.12,null)||sites39.some(p=>Math.hypot(p.x-x,p.z-z)<15))continue;
    const q=solid21(x,z,item.r,item.kind);q.mesh=item.mesh;q.stream45=true;q.y=ground(x,z);posts21.push(q)
   }
  })
 }
}
function step45(dt){
 for(let i=chips45.length-1;i>=0;i--){
  const q=chips45[i];q.age+=dt;
  if(q.age>40||Math.hypot(px-q.x,pz-q.z)>180){chips45.splice(i,1);continue}
  if(q.age>2)continue;
  q.v-=dt*9.81;q.y+=dt*q.v;q.x+=dt*q.u;q.z+=dt*q.w;q.a+=dt*q.v*3;
  if(q.y<.216){q.y=.216;q.v*=-.31;q.w*=.63;q.u*=.63}
 }
 for(const o of debris23)if(elapsed-o.since>55||Math.hypot(px-o.x,pz-o.z)>220)clearPost45(o)
}
function drawScene45(){
 if(!parts45.length){
  for(const color of ['6b787b','a5d8dd','31383a']){
   const m=new Mesh;m.box(0,0,0,.13,.035,.21,C(color));parts45.push(m.upload())
  }
  const m=new Mesh;
  m.box(0,.04,0,.46,.07,.46,C('323537'));
  m.tube([0,.08,0],[0,.65,0],.18,.035,C('ff661b'),10);
  m.tube([0,.32,0],[0,.43,0],.126,.097,C('fff6ce'),10);
  parts45.push(m.upload())
 }
 for(const q of chips45)draw(parts45[q.id],matrix(q.x,q.y,q.z,q.a));
 const e=town41.incident;
 if(closed45(e)&&elapsed-e.at>5)for(const p of e.path.slice(1,8).filter((_,i)=>i%3===0)){
  for(const d of [-1,1])draw(parts45[3],matrix(p.x+d*1.4*Math.cos(e.units[0]?.a||0),.18,p.z+d*1.4*Math.sin(e.units[0]?.a||0)))
 }
}
function eligible45(c,e){
 return c.traffic&&c!==drive&&!c.own&&!c.guests&&!c.upper&&!c.motion&&c.model!==2&&c.damage>=80&&distance41(c,e)<22&&!town41.rides.some(r=>r.c===c)
}
function clean45(e){
 for(const o of debris23)if(distance41(o,e)<26)clearPost45(o);
 for(let i=chips45.length-1;i>=0;i--)if(distance41(chips45[i],e)<26)chips45.splice(i,1);
 const truck=e.units.find(c=>c.unit41===3);
 if(truck&&!truck.load45){
  const i=cars.findIndex((c,j)=>j>=5&&eligible45(c,e));
  if(i>=5){truck.load45=cars.splice(i,1)[0];toast('拖吊車已移走事故車')}
 }
}
function decor45(){
 const m=new Mesh(),iron=C('445462'),amber=C('ffac27');
 m.tube([0,0,0],[0,5.45,0],.155,.075,iron,10);
 m.tube([0,5.35,0],[.85,5.65,0],.07,.055,iron,8);
 m.box(.95,5.65,0,.74,.14,.34,iron);m.box(.95,5.56,0,.62,.06,.27,C('fff1b8'));
 const b=new Mesh;
 for(const x of [-.57,.57])b.box(x,.44,0,.09,.88,.12,iron);
 b.box(0,.73,0,1.58,.28,.14,iron);
 for(let j=-2;j<=2;j++)b.box(j*.3,.73,0,.15,.19,.16,amber);
 return [{kind:'lamp',mesh:m.upload(),r:.19},{kind:'barrier',mesh:b.upload(),r:.79}]
}

const unitNames41=['交通警察','救護車','消防車','拖吊車'];
function report41(x,z,injury,fire){
 if(upper||drive===jet||insideFlat||!TW.models)return;
 const old=town41.incident;
 if(old){
  if(Math.hypot(x-old.x,z-old.z)<30&&old.phase!=='返隊'){old.medical||=injury;old.fire||=fire}
  return
 }
 const e={x,z,medical:injury,fire,at:elapsed,phase:'通報中',units:[],work:0,crew:[],path:[]};
 e.path=route41(e);town41.incident=e;
 const witness=npcs.find(n=>!n.motion&&distance41(n,e)>7&&distance41(n,e)<30);
 if(witness){witness.call41=elapsed+2.8;e.caller=witness.role}
 toast(fire?'事故通報 · 車輛冒煙':injury?'事故通報 · 需要救護':'事故通報 · 交通疏導')
}
function clear41(){
 const e=town41.incident;
 if(e)for(const c of e.units){
  moving21.delete(c);const i=cars.indexOf(c);if(i>=0)cars.splice(i,1)
 }
 town41.incident=null
}
function response41(dt){
 const e=town41.incident;if(!e)return;
 const age=elapsed-e.at,path=e.path;
 if(age>75||Math.hypot(e.x-px,e.z-pz)>270){clear41();return}
 if(age<3)return;
 const roles=[...(e.medical?[1]:[]),...(e.fire?[2]:[]),...(e.fire||cars.some(c=>eligible45(c,e))?[3]:[]),0];
 if(e.phase!=='返隊'&&age<23){
  for(const role of roles){
   const rank=roles.indexOf(role);
   if(e.units.some(c=>c.unit41===role)||age<4+rank*3||path.length<21+rank*9)continue;
   let j=path.length-1;
   while(j>18+rank*9&&cars.some(c=>distance41(c,path[j])<7))j--;
   if(j<=18+rank*9)continue;
   const p=path[j],q=path[j-1],a=Math.atan2(q.x-p.x,p.z-q.z);
   const c={unit41:role,model:role?8:1,paint:role===2?0:2,x:p.x,z:p.z,a,speed:0,roll:0,step41:j,stop41:9+9*e.units.length};
   cars.push(c);e.units.push(c);toast(unitNames41[role]+' 已出勤')
  }
 }
 let ready=0;
 for(const c of e.units){
  if(c.motion)continue;
  const back=e.phase==='返隊',goal=back?path.length-1:c.stop41;
  if(c.step41===goal){c.speed=0;ready++;continue}
  const j=c.step41+(back?1:-1),q=path[j];if(!q)continue;
  const d=distance41(q,c),a=Math.atan2(q.x-c.x,c.z-q.z);
  const front=o=>{let u=o.x-c.x,v=o.z-c.z,b=u*Math.sin(a)-v*Math.cos(a);return b>0&&b<6.3&&Math.abs(u*Math.cos(a)+v*Math.sin(a))<1.8};
  const blocked=cars.some(o=>o!==c&&!o.upper&&front(o))||(!drive&&front({x:px,z:pz}));
  c.delay41=blocked?(c.delay41||0)+dt:0;
  if(blocked&&!back&&c.delay41>3){c.stop41=c.step41;c.speed=0;ready++;continue}
  if(back&&c.delay41>4){c.speed=0;ready++;continue}
  c.speed=blocked?0:Math.min(11,c.speed+dt*4.2,2+Math.abs(goal-j)*.6);
  const step=Math.min(d,c.speed*dt);
  if(d>.001)c.a+=Math.atan2(Math.sin(a-c.a),Math.cos(a-c.a))*Math.min(1,dt*7);
  c.x+=step*Math.sin(a);c.z-=step*Math.cos(a);c.roll-=step/.43;
  if(step>=d-.001)c.step41=j
 }
 if(e.phase==='返隊'){if(ready===e.units.length||age>62)clear41();return}
 if(!e.units.length){if(age>23)clear41();return}
 if(ready<e.units.length||age<10){e.phase='趕往現場';return}
 e.phase='現場處理';e.work+=dt;
 if(e.work>7)e.fire=false;
 if(e.work>=9&&!e.cleaned45){clean45(e);e.cleaned45=true}
 if(e.work>12){e.phase='返隊';toast('現場處理完成 · 恢復通行')}
}
const dispatchModels41=[],crew41=[];
function crewModel41(role,frame){
 if(!crew41[role])crew41[role]=[];
 if(!crew41[role][frame]){
  const m=human(frame*Math.PI/4,frame===8?0:1,C(['203856','eaeff1','cf491f','ee9c2a'][role]));
  m.box(0,1.18,0,.49,.06,.301,C(role===1?'dc3032':'dfdf64'));
  if(role===2)m.ell(0,1.77,-.01,.207,.11,.209,C('f2c24a'),12,6);
  crew41[role][frame]=m.upload()
 }
 return crew41[role][frame]
}
function draw41(){drawScene45();
 const shared=scene51();
 const e=shared?{...town41.incident,units:shared.cars.filter(c=>c.unit41!=null)}:town41.incident;if(!e)return;
 for(const c of e.units){
  const role=c.unit41;
  if(!dispatchModels41[role]){
   const m=new Mesh,col=C(['143865','cb3330','d62e20','ffb323'][role]),white=C('e6e9e9');
   for(const s of [-1,1]){
    if(role===3){
     m.box(s*.95,1.43,1.2,.13,.15,3.4,col);
     m.tube([s*.82,1.2,.48],[s*.82,2.99,2.84],.11,.11,col,8);
     m.box(s*.82,2.24,2.83,.055,1.43,.055,frame)
    }else if(!role)m.box(s*.982,.84,.02,.047,.34,3.28,col);
    else{
     m.box(s*1.12,1.79,1.66,.055,1.7,2.79,role===1?white:col);
     m.box(s*1.16,1.15,1.66,.036,.23,2.82,role===1?col:white);
     if(role===1){
      m.box(s*1.17,1.93,1.63,.04,.24,1,col);m.box(s*1.17,1.93,1.63,.04,.95,.24,col)
     }else{
      m.box(s*1.165,1.93,1.63,.05,1,2.13,C('95a0a5'));
      for(let i=0;i<6;i++)m.box(s*1.2,1.55+.15*i,1.63,.04,.03,2.12,C('435057'));
      m.box(s*.4,2.92,.93,.08,.12,4.3,white)
     }
    }
   }
   if(role===2)for(let i=0;i<12;i++)m.box(0,2.92,-1+i*.34,.79,.06,.08,white);
   dispatchModels41[role]=m.upload()
  }
  const M=pose(c);draw(dispatchModels41[role],M);
  if(c.load45){
   const tow=matmul(M,matmul(matrix(0,.47,5.65),rotX(.12)));
   drawVehicle(c.load45,tow)
  }
  for(let j=0;j<2;j++)draw(lamps15[(Math.floor(elapsed*5)+j)%2],matmul(M,matrix(j?.36:-.36,role?2.89:1.94,role?.84:0)));
  if(e.phase==='現場處理'&&c.stop41!=null){
   const elapsedWork=Math.min(e.work,12-e.work);
   const step=Math.max(c.stop41-Math.floor(elapsedWork*c.stop41/4.5),role+2);
   const p=e.path[Math.min(step,e.path.length-1)],q=e.path[Math.max(0,step-1)];
   const a=Math.atan2(q.x-p.x,p.z-q.z),side=role===1?-1:1;
   const x=p.x+side*1.77*Math.cos(a),z=p.z+side*1.77*Math.sin(a);
   if(!occupied(x,z,.28))draw(crewModel41(role,step<=role+2?8:Math.floor(elapsed*9)%8),matrix(x,ground(x,z),z,-a+(e.work>6?Math.PI:0)))

  }
 }
 if(e.fire){
  if(!town41.smoke){let m=new Mesh;m.ell(0,0,0,.46,.41,.45,C('61686c'),9,6);town41.smoke=m.upload()}
  for(let i=0;i<7;i++){let t=(elapsed*.54+i/7)%1;draw(town41.smoke,matrix(e.x+t*t*2,1.2+t*4,e.z+.25*Math.sin(t*8)))}
 }
}
function info41(){
 const h=hour41(),fmt=n=>String(Math.floor(n)).padStart(2,'0'),e=town41.incident;
 const time=fmt(h)+':'+fmt(h*60%60);
 const near=npcs.filter(n=>Math.hypot(n.x-px,n.z-pz)<45).sort((a,b)=>Math.hypot(a.x-px,a.z-pz)-Math.hypot(b.x-px,b.z-pz))[0];
 const status=e?(e.phase==='通報中'&&e.caller?e.caller+'通報中':e.phase)+' · '+(e.units.map(u=>unitNames41[u.unit41]).join('、')||'事故通報'):town41.peak?'尖峰時段':h<6||h>=22?'夜間':'一般時段';
 const area=scene51();
 if(area&&area.host!==selfID){
  $('town41').textContent=time+'　共享街區｜行人 '+area.people.length+' 人　車流 '+area.cars.filter(c=>c.traffic).length+' 輛　救援 '+area.cars.filter(c=>c.unit41!=null).length+' 輛';
  return
 }
 $('town41').textContent=time+'　'+status+'｜附近 '+npcs.length+' 人、'+cars.filter(c=>c.traffic).length+' 輛車（機車 '+cars.filter(c=>c.traffic&&c.bike).length+'、計程車 '+cars.filter(c=>c.traffic&&c.taxi46).length+'）'+(near?'｜'+near.role+' · '+(near.activity||'步行'):'')
}
function cityCar33(c,dt){
 if(c.damage>=80&&!c.guests&&c.model!==2){c.speed=0;c.braking=true;return}
 if(c.stopped33||bus41(c,dt))return;
 let [, ,x,z]=c.leg,frame46=lane46(c,dt),d=frame46.d;
 if(d<.45){
  if(!nextLeg33(c))return;
  x=c.leg[2];z=c.leg[3];frame46=lane46(c,dt);d=frame46.d
 }
 if(d<.001)return;
 const dx=frame46.u,dz=frame46.v,a=Math.atan2(dx,-dz)+frame46.shift*6,diff=Math.atan2(Math.sin(a-c.a),Math.cos(a-c.a));
 const turn=Math.max(-dt*2.6,Math.min(dt*2.6,diff));
 let speed=Math.min(c.road.k<=4?8:5.6,3.4+d*.47)/(1+Math.abs(diff)*2.6);
 speed=signal46(c,x,z,d,speed*(1-rainAmount*.21)*(c.pass46?1.3:1));
 const incident=town41.incident;
 if(incident&&incident.phase!=='返隊'&&distance41(c,incident)<32)speed=Math.min(speed,3);
 if(closed45(incident))follow(incident,2.5);
 if(town41.peak)speed*=.86;
 function follow(o,r){
  if(o===c||o.upper||o.returnAt>elapsed)return;
  const u=o.x-c.x,v=o.z-c.z;
  const ahead=u*dx+v*dz,side=Math.abs(u*dz-v*dx);
  const gap=halfLength(c)+(o.model>=0&&specs[o.model]?halfLength(o):.42)+1.18+Math.abs(c.speed)*(.26+.38*rainAmount+(town41.peak?.14:0));
  if(ahead>0&&ahead<24&&side<(o.bike||c.bike?1.52:r))speed=Math.min(speed,Math.max(0,(ahead-gap)*1.14))
 }
 for(const o of cars)follow(o,1.97);
 for(const o of police)follow(o,1.97);
 for(const o of others.values())if(!o.y)follow(o,o.model>=0?1.97:1.35);
 for(const n of npcs){
  follow(n,1.35);
  if(n.crossing&&!n.waiting&&!n.motion&&Math.hypot(n.x-c.x,n.z-c.z)<20){
   const t=Math.min(1.6,Math.hypot(n.x-c.x,n.z-c.z)/Math.max(2,c.speed));
   const advance=(n.pace||1.4)*t;
   follow({x:n.x+Math.sin(n.a||0)*advance,z:n.z-Math.cos(n.a||0)*advance},1.95)
  }
 }
 if(closed45(incident))for(const unit of incident.units||[]){
  if(Math.hypot(c.x-unit.x,c.z-unit.z)<26)follow(unit,2.8)
 }
 if(!drive&&!upper&&!insideFlat)follow({x:px,z:pz},1.35);
 c.braking=speed<c.speed-.4;
 c.speed+=Math.max(-11*dt,Math.min(2.25*dt,speed-c.speed));
 const step=Math.min(d,dt*c.speed);
 const lateral=frame46.shift*Math.min(1,c.speed*.65);
 let u=c.x+dx*step-dz*lateral,v=c.z+dz*step+dx*lateral;
 if(lateral&&(nearProp21(u,v,1,false)||occupied(u,v,1.05)||cars.some(o=>o!==c&&!o.upper&&Math.hypot(o.x-u,o.z-v)<2.24))){
  u=c.x+dx*step;v=c.z+dz*step;c.pass46=0
 }
 if(nearProp21(u,v,1,false)){c.speed=0;c.braking=true;return}
 if(occupied(u,v,1.08)){c.braking=c.stopped33=true;c.speed=0;return}
 c.x=u;c.z=v;c.a+=turn;c.roll-=step/specs[c.model].r
}

function trafficTW(dt){
 step45(dt);response41(dt);rides41();
 if(elapsed>=town41.tick){
  town41.tick=elapsed+1;stream45();
  if(drive!==jet||jet.h<15)stream41()
 }
 if(elapsed>=(TW.until||0)){
  TW.until=elapsed+1;const p=closestRoad(px,pz,60);
  TW.area=p?.name||TW.pins.reduce((a,b)=>Math.hypot(px-b[1],pz-b[2])<Math.hypot(px-a[1],pz-a[2])?b:a)[0]+'周邊';
  for(let i=cars.length-1;i>=5;i--)if((cars[i].traffic||cars[i].park31)&&cars[i].park31!==sites39[2]&&cars[i]!==drive&&Math.hypot(cars[i].x-px,cars[i].z-pz)>220)cars.splice(i,1);
  if(drive===jet&&jet.h>15)return;
  for(let i=npcs.length-1;i>=0;i--)if(Math.hypot(npcs[i].x-px,npcs[i].z-pz)>180)npcs.splice(i,1);
  let count=cars.filter(c=>c.traffic).length;
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)for(const o of blockAt(px+i*100,pz+j*100)){
   if(o.path||o.flag===2||o.k>6||count>=town41.limit)continue;
   segments(o,(x,z,u,v)=>{
    const d=Math.hypot(u-x,v-z),a=Math.atan2(u-x,z-v),X=(x+u)/2,Z=(z+v)/2,dist=Math.hypot(px-X,pz-Z);
    if(d<12||dist<32||dist>145||count>=town41.limit||cars.some(c=>c.road===o)||occupied(X,Z,1))return;
    if(d>21&&count%3===1&&!cars.some(c=>c.park31===o)&&cars.filter(c=>c.park31).length<12){
     const park=park49(X+Math.sin(a)*7,Z-Math.cos(a)*7,a,o.k,!!(count%2));
     if(park){const [xx,zz]=park;cars.push({x:xx,z:zz,a,speed:0,roll:0,model:count%2?5:0,bike:!!(count%2),paint:count%7,park31:o})}
    }
    const bus=o.k<=5&&d>23&&(!cars.some(q=>q.traffic&&q.model===2)||count%8===0);
    const moto=!bus&&count%4===1,taxi46=!bus&&count%5===2;
    const model=bus?2:moto?5:taxi46?1:count%2;
    const offset=Math.max(0,Math.min(TW.width[o.k]*.5-specs[model].w*.5-.3,TW.width[o.k]*(moto?.36:.236)));
    const xx=X+Math.cos(a)*offset,zz=Z+Math.sin(a)*offset;
    if(occupied(xx,zz,1)||nearProp21(xx,zz,1,false)||cars.some(q=>Math.hypot(q.x-xx,q.z-zz)<(bus?8:4)))return;
    cars.push({x:xx,z:zz,a,speed:5,roll:0,traffic:true,road:o,model,bike:moto,taxi46:taxi46&&!moto,paint:taxi46?4:count%6,leg:[x,z,u,v]});count++;
   })
  }
 }
 for(const c of cars)if(c.traffic&&c.leg&&!c.motion)cityCar33(c,dt);
 for(const n of npcs)walk41(n,dt)
}
function runway(x){return 118+(x-2440/3)*91/2598}
const seats31=[2,4,10,4,2,1,2,4,2];
let v52=false,claim52=null;
const lotCar52=i=>cars.find(c=>c.slot52===i);
function syncLot52(rows){
 if(!rows)return;
 rows.forEach(([x,z,a,damage,upper,owner],i)=>{
  const c=lotCar52(i);if(!c)return;
  if(c===drive&&owner===selfID)return;
  if(c===drive){drive=null;entry23=null;stopInput();setMode();toast('共享車已交接')}
  c.returnAt=owner&&owner!==selfID?Infinity:0;
  Object.assign(c,{x,z,a,damage,upper,speed:0,park31:sites39[2]})
 })
}
function claimCar52(c){
 if(claim52&&performance.now()<claim52.until)return;
 claim52={c,until:performance.now()+2500};
 socket.send(JSON.stringify({claim52:c.slot52}))
}
function grantCar52(i){
 const c=claim52?.c;claim52=null;
 if(i<0)return toast('共享車已被使用或距離過遠');
 if(!c||c.slot52!==i||drive||insideFlat||rider31||rescue55||Math.hypot(c.x-px,c.z-pz)>6.5)return;
 transition23(c,true,px,pz);board(c);toast('共享車 · 下車後其他玩家可接手')
}
function street52(){
 return !rider31&&drive&&drive!==jet&&view51&&performance.now()-view51.time<900?view51:null
}

let v51=false,view51=null,next51=0;
const ids51=new WeakMap;
function pack51(){
 if(!v51)return [];
 if(!drive||drive===jet||(!v52&&!friends31(selfID)))return v52?[[],-1]:[];
 const rows=[];
 function add(list,k,count,r){
  const near=o=>Math.hypot(o.x-px,o.z-pz);
  for(const o of list.filter(o=>o!==drive&&!(o.returnAt>elapsed)&&near(o)<r).sort((a,b)=>near(a)-near(b)).slice(0,count)){
   if(!ids51.has(o))ids51.set(o,next51=next51%65535+1);
   const a=o.a??o.angle??(o.dir>0?Math.PI:0);
   const flags=+!!o.traffic+2*!!o.taxi46+4*!!o.upper+8*!!o.braking+16*!!o.tank43+32*!!o.waiting+64*!!o.fear;
   rows.push([ids51.get(o),v52&&o.unit41!=null?3:k,Math.round(o.x*10),Math.round(o.z*10),Math.round(Math.atan2(Math.sin(a),Math.cos(a))*100),
    Math.min(v52?8:7,o.model||0),o.unit41??Math.min(9,Math.max(0,o.paint||0)),flags,Math.min(100,Math.round(o.damage||0)),Math.max(-150,Math.min(150,Math.round(o.speed||0)))])
  }
 }
 add(police,1,8,112);add(cars.filter(c=>c.traffic||c.park31||c.unit41!=null),0,24,112);add(npcs,2,16,65);
 return v52?[rows,drive.slot52??-1]:[rows]
}
function receive51(rows,host){
 if(!rows||!host||(!rider31&&!drive)){view51=null;return}
 const now=performance.now(),old=view51?.host===host?view51.byId:null;
 view51={host,time:now,byId:new Map,cars:[],police:[],people:[]};
 for(const [id,k,X,Z,A,model,paint,f,damage,speed] of rows){
  const x=X/10,z=Z/10,a=A/100,last=old?.get(id);
  const o={x,z,a,angle:a,model,paint,damage,speed,roll:last?.roll||0,traffic:!!(f&1)||k===1,taxi46:!!(f&2),upper:!!(f&4),braking:!!(f&8),tank43:!!(f&16),waiting:!!(f&32),fear:!!(f&64)};
  if(last&&Math.hypot(last.x-x,last.z-z)<10)o.from=[last.x,last.z,last.a,x,z,a];
  if(k===3){o.unit41=paint%4;o.paint=o.unit41===2?0:2}
  view51.byId.set(id,o);
  (k===2?view51.people:k===1?view51.police:view51.cars).push(o)
 }
}
function scene51(dt=0){
 if(!view51||(!rider31&&!street52()))return null;
 const age=performance.now()-view51.time;
 if(age>(rider31?2000:900))return null;
 const t=Math.min(1,age/100);
 for(const o of view51.byId.values()){
  if(o.from){
   const [x,z,a,X,Z,A]=o.from;
   o.x=x+(X-x)*t;o.z=z+(Z-z)*t;o.a=o.angle=a+Math.atan2(Math.sin(A-a),Math.cos(A-a))*t
  }
  o.roll+=dt*o.speed/.36
 }
 const local=view51.host===selfID;
 const own=local?cars:cars.filter(c=>c===drive||c.unit41!=null||(!c.traffic&&!c.park31&&c!==cars[0]));
 return {...view51,cars:[...view51.cars,...own],people:local?npcs:view51.people,police:[...view51.police,...police]}
}
let rider31='',book31={},pending31=0;
function load31(c){return c&&c!==jet?Math.min((c.guests||0)+(contract?.vehicle===c?aboard:0),seats31[c.model]-1):0}
function friends31(id){return id?Object.values(book31).filter(v=>v===id).length:0}
function drawSeats31(c,M){
 const n=c.remote31?c.load31:load31(c)+(c===drive?friends31(selfID):0);
 const bus=c.model===2,sport=seats31[c.model]===2;
 for(let k=(c===drive||c.traffic||c.remote31||police.includes(c))?0:1;k<=Math.min(n||0,seats31[c.model]-1);k++){
  if(!k&&c===drive&&cockpit||!k&&c.cop)continue;
  const p=bus?(k?[(k%2?.73:-.73),.75,-2.55+Math.floor((k-1)/2)*1.36]:[-.65,.76,-4.11]):[k%2?.43:-.43,sport?.28:.62,k<2?-.23:.91];
  if(!k&&c===drive){
   if(entry23?.car===c)continue;
   if(driver48(c,M,p))continue
  }
  draw(ridersInside[k%3],matmul(M,matrix(...p)))
 }
}
function candidate31(){
 if(!joined||drive||insideFlat||rider31||contract||stars||rescue55)return;
 let best,dist=7;
 for(const [id,o] of others){
  const d=Math.hypot(px-o.targetX,pz-o.targetZ);
  if((o.model>=0&&o.model!==5||v49&&plane49(o)&&o.y<=.0001)&&o.upper===upper&&remoteLocks[id]&&d<dist&&Math.abs(o.speed)<=1){dist=d;best=[id,o]}
 }
 return best
}
function follow31(){
 const o=others.get(rider31);if(!o)return;
 px=o.targetX;pz=o.targetZ;heading=o.targetA;upper=o.upper;py=plane49(o)?o.y*100:0;
 if(dragId===null)yaw=heading
}
function off31(){
 if(!rider31)return;
 rider31='';py=vy=0;stopInput();entry23=null;
 for(let i of [2.3,-2.3,4,-4]){
  const x=px+i*Math.cos(heading),z=pz+i*Math.sin(heading);
  if(!walkBlocked21(x,z)){px=x;pz=z;break}
 }
 setMode()
}
function seatMessage31(data){
 book31=data.seated||{};
 if(drive&&drive!==jet&&drive.guests){
  drive.guests=Math.max(0,Math.min(drive.guests,seats31[drive.model]-1-friends31(selfID)))
 }
 if(book31[selfID]){
  if(!rider31){stopInput();entry23=null;toast('已搭乘 · 等車停穩再下車')}
  rider31=book31[selfID];follow31()
 }else off31();
 syncLot52(data.lot52);receive51(data.scene51,data.source52||rider31)
}
function seat31(){
 if(!started||insideFlat||rescue55||performance.now()<pending31)return;
 if(rider31){
  if(plane49(others.get(rider31))&&others.get(rider31).y>.0001)return toast('請等飛機降落');
  if(Math.abs(others.get(rider31)?.speed||0)>1)return toast('請等駕駛停車');
  socket?.send(JSON.stringify({seat:null}));pending31=performance.now()+300;return
 }
 if(!drive){
  const q=candidate31();if(!q)return;
  socket.send(JSON.stringify({seat:q[0],trip:remoteLocks[q[0]][1]}));pending31=performance.now()+400;return
 }
 if(drive===jet||drive===bike||contract?.vehicle===drive||Math.abs(drive.speed)>1)return;
 if(1+load31(drive)+friends31(selfID)>=seats31[drive.model])return toast('已滿座');
 const i=npcs.findIndex(n=>!n.motion&&Math.hypot(px-n.x,pz-n.z)<12);
 if(i>=0)npcs.splice(i,1);
 drive.guests=(drive.guests||0)+1;drive.door=1;drive.doorUntil=elapsed+.55;
 toast(i>=0?'路人已上車':'已接載預約乘客')
}
$('seat31').onclick=seat31;
$('unload31').onclick=()=>{if(drive&&Math.abs(drive.speed)<=1){drive.guests=0;drive.door=1;drive.doorUntil=elapsed+.6;toast('NPC 已下車')}};
function panel31(){
 const s=$('seat31'),u=$('unload31'),f=$('fly31'),q=candidate31();
 f.hidden=drive!==jet;
 $('gear40').hidden=jet.type35===3;$('gear40').textContent=jet.retracted40?'放輪 U':'收輪 U';s.hidden=u.hidden=true;
 if(!started||insideFlat)return;
 if(drive===jet&&joined&&v49)$('objective').textContent='機上 '+(1+friends31(selfID))+'/'+seats49(jet)+' 人 · 停穩後好友按 P 登機';
 if(rider31){
  $('action').querySelector('span').textContent='下車';$('seize').hidden=true;
  $('objective').textContent='共乘中 · '+Math.round(Math.abs(others.get(rider31)?.speed||0)*3.6)+' km/h';return
 }
 if(q){
  const [id,o]=q;s.hidden=false;s.textContent=(plane49(o)?'登機 ':'搭乘 ')+(1+o.load31)+'/'+(plane49(o)?seats49(o):seats31[o.model])+' · P';
 }else if(drive&&drive!==bike&&drive!==jet){
  const cap=seats31[drive.model],total=1+load31(drive)+friends31(selfID);
  $('speed').innerHTML=Math.round(Math.abs(drive.speed)*3.6)+' km/h · '+total+'/'+cap+'人';
  if(Math.abs(drive.speed)<=1&&contract?.vehicle!==drive){
   s.hidden=total>=cap;s.textContent='接 NPC · P';u.hidden=!drive.guests
  }
 }else if(!drive&&nearest()&&near37()<0)$('action').querySelector('span').textContent='空車';
}
const airKeys={};
function level35(){jet.pitch35=jet.nose=jet.turn35=0}
$('level35').onclick=level35;
addEventListener('keydown',e=>{if(e.code==='KeyH'&&drive===jet&&!document.querySelector('dialog[open]'))level35()});
for(const b of $('fly31').querySelectorAll('button')){
 const key=b.dataset.key;
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);if(key==='H')level35();airKeys[key]=true};
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>airKeys[key]=false
}
addEventListener('keydown',e=>{if(e.code==='KeyP'&&!e.repeat&&!document.querySelector('dialog[open]'))seat31()});
function manualFly31(c,t,s,dt){
 const [name,,,,,,min,max,acc]=planes35[c.type35],heli=!min;
 const down=k=>!!(keys['Key'+k]||airKeys[k]);
 const climb=+down('I')-down('K'),rudder=+down('R')-down('Q');
 c.speed=Math.max(0,Math.min(max,c.speed+dt*(brake||keys.Space||t<-.1?-16:t>.1?acc:c.h?0:-2.8)));
 const target=climb*.72||c.pitch35,air=c.h>0;
 const intent=air||c.speed>=min?target:0;
 c.nose+=((heli?-.16*c.speed/max:intent)-c.nose)*(1-Math.exp(-dt*6));
 const turn=clamp1(s+rudder+c.turn35);
 c.turn35*=Math.exp(-dt*3);
 c.bank+=((air?turn*(heli?.38:.94):0)-c.bank)*(1-Math.exp(-dt*5));
 const previous37=c.speed; c.a+=dt*turn*(heli?1.5:air?(c.type35===1?1.48:.87):Math.min(.85,c.speed*.2));
 const stallSpeed=min*.72;
 c.stall40=!heli&&air&&c.speed<stallSpeed;
 const lift=heli?1:Math.min(1,Math.max(0,(c.speed-stallSpeed)/(min-stallSpeed)));
 const rate=heli?18*Math.sin(intent):Math.max(12,c.speed)*Math.sin(c.nose)*(c.nose>0?lift:1);
 c.wind40=(.64+.36*Math.sin(elapsed*.32))*(.86+rainAmount*2.2)*Math.min(1,c.h/14)*Math.cos(c.a-.6);
 if(!heli&&c.retracted40&&c.h+dt*rate<=0){c.retracted40=false;c.speed*=.34;toast('未放起落架 · 機腹觸地減速')}
 c.h=Math.min(495,Math.max(0,c.h+dt*rate));
 if(!c.h){c.nose=c.bank=0;if(c.pitch35<0)c.pitch35=0}
 const step=dt*c.speed*(heli?1:Math.cos(c.nose)),x=c.x+Math.sin(c.a)*step+dt*c.wind40*Math.cos(c.a),z=c.z-Math.cos(c.a)*step+dt*c.wind40*Math.sin(c.a);
 if(Math.max(Math.abs(x),Math.abs(z))>6630)c.a+=Math.PI;
 else if(body37(c.type35,x,z,c.a,(u,v,r)=>blocked37(u,v,r,c.h)||(!c.h&&occupied(u,v,r)))){c.speed=0;c.a-=dt*turn*(heli?1.5:air?(c.type35===1?1.48:.87):Math.min(.85,previous37*.2))}
 else{c.x=x;c.z=z}
 yaw=c.a;py=c.h;upper=false
}
const elevated31=new Map,ends31=new Map;
function index31(){
 const links=new Map;
 for(const o of TW.roads){
  if(o.k>10)continue;
  const v=TW.v;
  for(const p of [o.start,o.start+2*o.n-2]){
   const k=v[p]*65536+v[p+1];ends31.set(k,(ends31.get(k)||0)+1)
  }
  if(!(o.flag&1))continue;
  const path=[];let len=0;
  segments(o,(x,z,u,w)=>{const l=Math.hypot(x-u,z-w);path.push({x,z,u,w,l,t:len,width:TW.width[o.k],o});len+=l});
  if(len<2)continue;
  o.len=len;o.path=path;
  for(const [x,z,k] of [[path[0].x,path[0].z,0],[path.at(-1).u,path.at(-1).w,1]]){
   const key=x*65536+z;if(!links.has(key))links.set(key,[]);links.get(key).push([o,k])
  }
 }
 // A ramp cannot change height by more than 8.5 cm per metre. Propagate
 // this limit across every connected way and share the exact endpoint.
 const heights=new Map,queue=[];
 for(const [key,group] of links){
  const h=group.length>1&&ends31.get(key)===group.length?7:0;
  heights.set(key,h);if(!h)queue.push(key);
  for(const [o,k] of group){o.ends??=[];o.ends[k]=key}
 }
 for(let i=0;i<queue.length;i++){
  const key=queue[i],from=heights.get(key);
  for(const [o,k] of links.get(key)){
   const end=o.ends[1-k],limit=from+.085*o.len;
   if(limit<heights.get(end)){heights.set(end,limit);queue.push(end)}
  }
 }
 for(const [key,group] of links)for(const [o,k] of group){
  o.level??=[0,0];o.level[k]=heights.get(key)
 }
 // Count through roads at T-junctions without turning overhead crossings into ramps.
 for(const o of TW.roads)if(o.k<=10&&!o.path){
  for(let p=o.start+2;p<o.start+2*(o.n-1);p+=2){
   const key=TW.v[p]*65536+TW.v[p+1];
   if(ends31.has(key))ends31.set(key,ends31.get(key)+2)
  }
 }
 for(const o of TW.roads)if(o.path){
  for(const b of o.path){
   const {x,z,u,w}=b;
   for(let i=Math.floor((Math.min(x,u)-12)/50);i<=Math.floor((Math.max(x,u)+12)/50);i++)
   for(let j=Math.floor((Math.min(z,w)-12)/50);j<=Math.floor((Math.max(z,w)+12)/50);j++){
    const k=i*2000+j;if(!elevated31.has(k))elevated31.set(k,[]);elevated31.get(k).push(b)
   }
  }
 }
}
function level31(o,t){return Math.max(0,Math.min(7,o.level[0]+t*.085,o.level[1]+(o.len-t)*.085))}
function deck31(x,z,up=true){
 const list=elevated31.get(Math.floor(x/50)*2000+Math.floor(z/50));if(!list)return 0;
 let best=Infinity,h=0;
 for(const b of list){
  const dx=b.u-b.x,dz=b.w-b.z,f=Math.max(0,Math.min(1,((x-b.x)*dx+(z-b.z)*dz)/(b.l*b.l)));
  const d=Math.hypot(x-b.x-dx*f,z-b.z-dz*f);
  if(d>best||d>b.width*.5+.25)continue;
  const y=level31(b.o,b.t+b.l*f);if(!up&&y>.45)continue;
  best=d;h=y
 }
 return h
}
function bridge31(batch,m,o,b,u,v,U,V,h,n){
 const x=b.t+b.l*h/n,z=b.t+b.l*(h+1)/n,A=level31(o,x),B=level31(o,z),len=Math.hypot(U-u,V-v),dx=(V-v)/len,dz=-(U-u)/len,w=b.width*.5;
 const p=(r,y,end=false)=>[(end?U:u)+dx*r,(end?B:A)+y,(end?V:v)+dz*r];
 const strip=(l,r,y,col)=>m.quad(p(l,y),p(r,y),p(r,y,true),p(l,y,true),col,[0,1,0],null,y===.17?-2:0);
 if(!h&&A===7&&B===7)cap32(m,u,v,w,C('4e5762'),A+.17,-2);
 strip(-w,w,.17,C('4e5762'));m=batch.part("bridge-paint",o.start);strip(-.08,.08,.20,C('e9bb57'));
 for(const s of [-1,1]){
  m=batch.part("bridge-paint",o.start);strip(s*(w-.46),s*(w-.31),.2,C('e8e8df'));
  if(Math.max(A,B)<.35)continue;
  m=batch.part("rail"+s,o.start);const a=s*w;
  m.quad(p(a,-.54),p(a,1),p(a,1,true),p(a,-.54,true),C('a4aaae'));
  strip(a-.15,a+.15,1,C('d7dcde'))
 }
 if(Math.floor(x/34)!==Math.floor(z/34)&&B>2&&clear32(U,V,1.24,o,true)&&!nearProp21(U,V,1.24,false))batch.part("pier",[o.start,b.t,h]).box(U,(B-.5)/2,V,1.6,B-.5,1.6,C('818988'))
}
const foot32=[0,0,1.5,1.5,1.45,1.4,1.25,1.15,1.1,0,1.1,0];
const bounds32=[[40,40],[111,63],[43,43],[126,105],[82,42]];
function readBlocks32(buf){
 const v=TW.blocks=new Int16Array(buf),total=new Uint32Array(buf,0,1)[0];TW.fits=new Float32Array(buf,4,5).map(x=>x/3);
 let pos=12;TW.plotCount=total;
 for(let i=0;i<total;i++){
  const x=v[pos++]/3,z=v[pos++]/3,flag=Math.max(4,v[pos++]/3),n=v[pos++]&65535,nt=v[pos++]&65535,start=pos;
  let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
  for(let h=0;h<n;h++){
   const a=x+v[pos++]/60,d=z+v[pos++]/60;
   l=Math.min(l,a);r=Math.max(r,a);t=Math.min(t,d);b=Math.max(b,d)
  }
  const o={x,z,k:20,start,n,nt,flag,l,r,t,b};pos+=nt;
  for(let u=Math.floor((l-4)/100);u<=Math.floor((r+4)/100);u++)for(let j=Math.floor((t-4)/100);j<=Math.floor((b+4)/100);j++){
   const key=cellKey(u,j);if(!TW.grid.has(key))TW.grid.set(key,[]);TW.grid.get(key).push(o)
  }
 }
 if(pos!==v.length)throw Error('台北街廓資料不完整')
}
function walls32(o,fn){
 const v=TW.blocks;
 for(let i=0;i<o.n;i++){
  const a=o.start+i*2,b=i===o.n-1?o.start:a+2;
  fn(o.x+v[a]/60,o.z+v[a+1]/60,o.x+v[b]/60,o.z+v[b+1]/60)
 }
}
function building32(m,o){
 const f=o.flag,v=TW.blocks,q=o.start+o.n*2,col=stoneTW[Math.round(Math.abs(o.x+o.z*3)*3)%6],top=C('899595');
 const point=i=>[o.x+v[o.start+i*2]/60,f,o.z+v[o.start+i*2+1]/60];
 for(let i=q;i<q+o.nt;i+=3)m.tri(point(v[i]),point(v[i+1]),point(v[i+2]),top,[0,1,0],null,-5);
 walls32(o,(a,b,c,d)=>{
  const L=Math.hypot(c-a,d-b);if(L<.001)return;
  const cols=Math.max(1,Math.round(L/3.05)),stories=Math.max(1,Math.round(f/3.55));
  m.quad([a,0,b],[c,0,d],[c,f,d],[a,f,b],col,[(b-d)/L,0,(c-a)/L],[[0,0],[cols,0],[cols,stories],[0,stories]],-4)
 })
}
function clear32(x,z,r,skip,walk=false){
 if(occupied(x,z,r))return false;
 for(const o of blockAt(x,z)){
  if(o===skip||o.k>11)continue;
  let hit=false;segments(o,(a,b,c,d)=>{if(distance2(x,z,a,b,c,d)<(TW.width[o.k]*.5+r+(walk?(foot32[o.k]||0):0))**2)hit=true});
  if(hit)return false
 }
 return true
}
function cap32(m,x,z,r,col,y,id,clip,o){
 if(clip){
  const ring=Array.from({length:8},(_,i)=>[x+Math.cos(i*Math.PI/4)*r,y,z+Math.sin(i*Math.PI/4)*r]);
  return clip(m,o,ring,col,y,id)
 }
 for(let i=0;i<8;i++){
  const pt=j=>[x+Math.cos(j*Math.PI/4)*r,y,z+Math.sin(j*Math.PI/4)*r];
  m.tri([x,y,z],pt(i),pt(i+1),col,[0,1,0],null,id)
 }
}
function street32(batch,m,o,a,b,c,d,u,v,U,V,h,n,w,clip,coarse){
 const k=o.k,L=Math.hypot(U-u,V-v),dx=(U-u)/L,dz=(V-v)/L,F=foot32[k],r=w*.5;
 const p=(s,t,y)=>[u+dx*t-dz*s,y,v+dz*t+dx*s];
 const paint=C('eee9d9'),edge=C('c4bcae'),pavers=C('bda995');
 function band(l,r,t,T,y,col,id=0){
  if(T<=t)return;
  if(y>.17)return clip(m,o,[p(l,t,y),p(l,T,y),p(r,T,y),p(r,t,y)],col,y,id);
  m.quad(p(l,t,y),p(l,T,y),p(r,T,y),p(r,t,y),col,[0,1,0],null,id)
 }
 const nodeA=ends31.get(a*65536+b)>=3,nodeB=ends31.get(c*65536+d)>=3;
 if(!coarse&&k<=6&&L*n>=16){
  if(h===0&&nodeA)signal39(batch,o,a,b,-dx,-dz,r);
  if(h===n-1&&nodeB)signal39(batch,o,c,d,dx,dz,r)
 }
 if(!coarse&&k<=7&&L>6&&h%3===1){
  const lid=batch.part('drain',[o.start,a,b,h]),t=L*.44;
  const [x,,z]=p(-r*.53,t,0);
  lid.disc(x,.183,z,.36,.36,C('222c31'));lid.disc(x,.188,z,.307,.307,C('495358'));
  const old=m;m=lid;
  for(let i=-2;i<=2;i++)band(-r*.53+i*.09,-r*.53+i*.09+.038,t-.17,t+.17,.193,C('242b30'));
  band(r-.56,r-.05,t-.41,t+.41,.181,C('2f393d'));
  for(let i=-3;i<=3;i++)band(r-.54,r-.07,t+i*.10,t+i*.10+.048,.187,C('687072'));
  m=old
 }
 const back=L*h,forward=L*(n-h-1);
 const lo=nodeA?Math.max(0,9.7-back):0,hi=nodeB?Math.min(L,L+forward-9.7):L;
 if(F&&h===0)cap32(batch.part("corner",o.start),a,b,r+F,pavers,.105,-3);
 if(F&&h===n-1)cap32(batch.part("corner",o.start),c,d,r+F,pavers,.105,-3);
 for(const sign of [-1,1]){
  const R=sign*r;
  if(F){m=batch.part(sign<0?"walk-left":"walk-right",o.start);
   band(R,R+sign*F,0,L,.105,pavers,-3);
   if(coarse)continue;
   band(R,R+sign*.18,0,L,.128,edge);
   if(F>=1.4)band(R+sign*.54,R+sign*.78,0,L,.129,C('d7a849'),-6);
   if(n>=4&&h===2&&sign===1){
    const off=R+F-.28,start=p(off,1,.14),top=p(off,1,6.3),arm=p(R-1,1,6.3);
    if(clear32(start[0],start[2],.32,null)&&!nearProp21(start[0],start[2],1,false)){
     m=batch.part("lamp",[o.start,a,b]);m.tube(start,top,.095,.06,C('405060'),6);m.tube(top,arm,.06,.06,C('405060'),6);m.ell(...arm,.42,.09,.26,C('fff3c9'),6,4)
    }
   }
  }
  if(coarse)continue;
  m=batch.part("markings",o.start);if(k<=6)band(R-sign*.25,R-sign*.13,lo,hi,.201,paint);
  if(k<=3&&w>=10)band(R*.56,R*.56+.13,lo,Math.min(hi,L*.56),.2,paint)
 }
 if(coarse)return;
 if(k<=5)band(-.086,.086,lo,hi,.201,C('f4be46'));
 if(k>1&&k<=6&&n*L>=(nodeA&&nodeB?20:10)){
  for(let end=0;end<2;end++){
   if(end?!nodeB:!nodeA)continue;
   let t=end?L+forward-9.2:6.4-back;
   for(let s=-r+.4;s<r-.6;s+=.87)band(s,s+.46,Math.max(0,t),Math.min(L,t+2.8),.224,paint);
   if(F>=1.5)for(const side of [-1,1])band((r+.21)*side,(r+F-.1)*side,Math.max(0,t+.94),Math.min(L,t+1.82),.145,C('dbac57'),-6);
   const pole=poles49.get(approach49(end?c:a,end?d:b,end?dx:-dx,end?dz:-dz));
   const stop=t+(end?-.65:3.15)+(pole&&pole.back>10?(end?-1:1)*(pole.back-9.5):0);band(end?.15:-r+.2,end?r-.2:-.15,Math.max(0,stop),Math.min(L,stop+.32),.224,paint)
  }
 }
}

function outskirts(){
 const i=Math.round(px/200),j=Math.round(pz/200);
 if(TW.far?.i===i&&TW.far?.j===j){draw(TW.far.g);return}
 const m=new Mesh();
 for(let x=i*200-1100;x<i*200+1100;x+=100)for(let z=j*200-1100;z<j*200+1100;z+=100){

  let p=(x,z)=>[x,terrain(x,z)-.5,z];m.quad(p(x,z),p(x,z+100),p(x+100,z+100),p(x+100,z),C(terrain(x,z)>80?'597660':'a0afa4'))
 }
 TW.far={i,j,g:m.upload(TW.far?.g)};draw(TW.far.g)
}

