function generate(kind,high){
 const s=kind==='bus'?{w:2.48,l:10.6,h:3.18,r:.49,ax:3.15}:kind==='suv'?{w:1.98,l:4.85,h:1.89,r:.43,ax:1.48}:{w:1.96,l:4.55,h:1.23,r:.36,ax:1.38};
 const wedge=kind==='wedge',bus=kind==='bus',sport=kind==='sport'||wedge, {w,l,h,r,ax}=s, pi=Math.PI, N=high?1:.42;
 const mats=[['Paint',[.65,.055,.075,1],.72,.23],['Glass',[.12,.23,.29,.32],.05,.12],['Rubber',[.032,.035,.038,1],.04,.84],['Alloy',[.57,.60,.64,1],.85,.22],['Trim',[.035,.045,.055,1],.28,.47],['Headlamp',[.87,.94,1,1],.2,.16],['Tail lamp',[.65,.018,.025,1],.25,.2],['Upholstery',[.12,.14,.16,1],0,.86],['Bus stripe',[.03,.42,.37,1],.5,.32],['Amber',[1,.45,.035,1],.1,.3]];
 const g={asset:{version:'2.0',generator:'FORMOSA CITY V0.6 parametric vehicle studio'},extensionsUsed:['KHR_materials_clearcoat'],scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],materials:mats.map(([name,baseColorFactor,metallicFactor,roughnessFactor],i)=>({name,pbrMetallicRoughness:{baseColorFactor,metallicFactor,roughnessFactor},doubleSided:true,...(i===0?{extensions:{KHR_materials_clearcoat:{clearcoatFactor:1,clearcoatRoughnessFactor:.15}}}:{}),...(i===1?{alphaMode:'BLEND'}:{}),...([5,6,9].includes(i)?{emissiveFactor:baseColorFactor.slice(0,3).map(x=>x*.22)}:{})})),buffers:[],bufferViews:[],accessors:[]};
 let bytes=[],size=0,triangles=0;
 function append(a,target,type,count,min,max){let raw=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);while(size%4){bytes.push(new Uint8Array(1));size++}let bv=g.bufferViews.push({buffer:0,byteOffset:size,byteLength:raw.length,target})-1;bytes.push(raw);size+=raw.length;return g.accessors.push({bufferView:bv,componentType:type,count,type:target===34963?'SCALAR':'VEC3',...(min?{min,max}:{})})-1}
 const sub=(a,b)=>a.map((x,i)=>x-b[i]), cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], norm=a=>{let q=Math.hypot(...a);return q>1e-10?a.map(x=>x/q):[0,1,0]};
 function part(name,mat,origin,fn,nu,nv,flip=false){nu=Math.max(3,Math.round(nu*N));nv=Math.max(3,Math.round(nv*N));let P=[],Q=[],ix=[],mn=[Infinity,Infinity,Infinity],mx=[-Infinity,-Infinity,-Infinity];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){let u=i/nu,v=j/nv,p=fn(u,v),a=sub(fn(Math.min(1,u+.0001),v),fn(Math.max(0,u-.0001),v)),b=sub(fn(u,Math.min(1,v+.0001)),fn(u,Math.max(0,v-.0001))),n=norm(cross(a,b)).map(x=>flip?-x:x);P.push(...p);Q.push(...n);p.forEach((x,k)=>{mn[k]=Math.min(mn[k],x);mx[k]=Math.max(mx[k],x)})}for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){let a=i*(nv+1)+j,b=a+nv+1,c=b+1,d=a+1;ix.push(...(flip?[a,c,b,a,d,c]:[a,b,c,a,c,d]))}if(!P.every(Number.isFinite)||!Q.every(Number.isFinite)||P.length/3>65535)throw Error(name);let primitive={attributes:{POSITION:append(new Float32Array(P),34962,5126,P.length/3,mn,mx),NORMAL:append(new Float32Array(Q),34962,5126,Q.length/3)},indices:append(new Uint16Array(ix),34963,5123,ix.length),material:mat};let mesh=g.meshes.push({name,primitives:[primitive]})-1;g.scenes[0].nodes.push(g.nodes.push({name,mesh,translation:origin})-1);triangles+=ix.length/3}
 function ell(name,mat,o,rx,ry,rz){part(name,mat,o,(u,v)=>{let a=2*pi*u,b=pi*(.0001+.9998*v);return [rx*Math.sin(b)*Math.cos(a),ry*Math.cos(b),rz*Math.sin(b)*Math.sin(a)]},24,14,true)}
 function tor(name,mat,o,R,rad,width){part(name,mat,o,(u,v)=>{let a=2*pi*u,b=2*pi*v,q=R+rad*Math.cos(b);return [width*Math.sin(b),q*Math.cos(a),q*Math.sin(a)]},48,16)}
 function tube(name,mat,o,a,b,r1,r2){let k=norm(sub(b,a)),q=norm(cross(k,Math.abs(k[1])>.9?[1,0,0]:[0,1,0])),v=cross(k,q);part(name,mat,o,(t,u)=>{let ang=2*pi*u,rr=r1+(r2-r1)*t;return a.map((x,i)=>x+(b[i]-x)*t+rr*(q[i]*Math.cos(ang)+v[i]*Math.sin(ang)))},3,18,true)}
 function interp(rows,t,k){let i=0;while(i<rows.length-2&&t>rows[i+1][0])i++;let a=rows[i],b=rows[i+1],f=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]))); // cubic Hermite with local tangents for genuinely continuous surfaces
 let m0=i===0?0:(b[k]-rows[i-1][k])/(b[0]-rows[i-1][0]),m1=i+2===rows.length?0:(rows[i+2][k]-a[k])/(rows[i+2][0]-a[0]),d=b[0]-a[0];return (2*f*f*f-3*f*f+1)*a[k]+(f*f*f-2*f*f+f)*d*m0+(-2*f*f*f+3*f*f)*b[k]+(f*f*f-f*f)*d*m1}
 const rows=wedge?[[0,.395,.485],[.046,.484,.555],[.15,.491,.671],[.28,.485,.823],[.43,.446,.778],[.58,.480,.759],[.73,.523,.875],[.89,.514,.873],[1,.462,.728]]:bus?[[0,.43,1.24],[.035,.49,1.28],[.12,.5,1.30],[.88,.5,1.30],[.965,.49,1.28],[1,.43,1.24]]:sport?[[0,.34,.57],[.045,.45,.68],[.15,.485,.77],[.29,.49,.82],[.46,.465,.78],[.64,.48,.79],[.79,.50,.86],[.92,.47,.82],[1,.36,.67]]:[[0,.36,.79],[.06,.46,.94],[.20,.49,1.10],[.34,.49,1.13],[.56,.48,1.12],[.78,.50,1.14],[.94,.46,1.08],[1,.36,.96]];
 const belt=t=>interp(rows,t,2),width=t=>w*interp(rows,t,1);
 const doors=bus?[[.055,.15],[.52,.62]]:sport?[[.30,.65]]:[[.30,.51],[.515,.72]];
 const cabin=wedge?[[.28,.818,.414],[.457,1.185,.355],[.607,1.148,.361],[.68,.980,.438],[.82,.873,.455]]:bus?[[.012,1.38,.43],[.045,h-.13,.46],[.11,h-.06,.47],[.89,h-.06,.47],[.96,h-.13,.46],[.988,1.38,.43]]:sport?[[.28,.82,.43],[.40,h-.045,.35],[.57,h-.035,.36],[.68,1.08,.40],[.79,.87,.46]]:[[.26,1.13,.46],[.35,h-.075,.42],[.72,h-.045,.43],[.86,h-.10,.44],[.96,1.08,.45]];
 const ca=cabin[0][0],cb=cabin[1][0],cc=cabin[cabin.length-2][0],cd=cabin[cabin.length-1][0];
 function sideP(t,q,side){let z=(t-.5)*l,lo=bus?.29:r*.62,hi=belt(t);for(let a of [-ax,ax]){let d=z-a,rr=r+.055;if(Math.abs(d)<rr)lo=Math.max(lo,r+Math.sqrt(rr*rr-d*d))}lo=Math.min(lo,hi-.035);let x=width(t)*(wedge?.848+.152*Math.sin(pi*q*.73):.86+.14*Math.sin(pi*q*.86));return [side*x,lo+(hi-lo)*q,z]}
 function top(t,q){let a=(q*2-1);return [a*sideP(t,1,1)[0],belt(t)+(.07*(1-a*a)),(t-.5)*l]}
 function roof(t,q){let a=q*2-1,y=interp(cabin,t,1),ww=interp(cabin,t,2)*w;return [a*ww,y-(bus?.10:.08)*a*a,(t-.5)*l]}
 function local(fn,p){return (u,v)=>sub(fn(u,v),p)}
 // Fitted, swept lamp cavity: a wide inboard projector and a narrower outer tip.
 function sportLamp(side){
  const label='sport_front_lamp_'+(side<0?'L':'R')+'_', o=[0,0,0];
  const face=[[0,.359,.482,.597,-2.436],[.21,.442,.483,.630,-2.425],[.52,.564,.505,.654,-2.401],[.80,.677,.549,.671,-2.349],[1,.762,.622,.664,-2.278]];
  const xy=(t,v,depth=0)=>{
   const x=interp(face,t,1), bot=interp(face,t,2), top=interp(face,t,3), z=interp(face,t,4);
   return [side*x,bot+(top-bot)*v,z+depth+.016*Math.pow(2*v-1,2)];
  };
  const zone=(name,mat,a,b,low,high,depth,steps)=>part(label+name,mat,o,
    (u,v)=>xy(a+(b-a)*u,low+(high-low)*v,depth),steps,5,side>0);
  zone('housing',4,0,1,0,1,.010,38);
  for(const v of [0,1])part(label+'return_'+v,4,o,
    (u,d)=>xy(u,v,.010+.104*d),30,3,side>0);
  for(const u of [0,1])part(label+'end_'+u,4,o,
    (v,d)=>xy(u,v,.010+.104*d),8,3,side<0);
  zone('upper_trim',3,.045,.976,.889,.979,-.001,36);
  zone('lower_trim',4,.002,.985,.025,.155,-.004,36);
  zone('daylight_strip',5,.061,.963,.73,.855,-.009,36);
  zone('amber',9,.77,.951,.27,.42,-.024,12);
  for(let j=0;j<2;j++){
   const c=xy(.299+j*.23,.468,-.022);
   const rim=.040-j*.004;
   // Rings and domed lenses are independent closed meshes, not decals.
   part(label+'projector_rim_'+j,3,c,(u,v)=>{
     const a=u*2*pi,b=v*2*pi,r=rim+.006*Math.cos(b);
     return [r*Math.cos(a),r*Math.sin(a),.006*Math.sin(b)];
   },28,7,true);
   part(label+'projector_lens_'+j,5,c,(u,v)=>{
     const a=u*2*pi,t=.0001+.9999*v,r=(rim-.006)*t;
     return [r*Math.cos(a),r*Math.sin(a),-.015*Math.sqrt(Math.max(0,1-t*t))];
   },28,7,false);
  }
  if(high)for(let j=0;j<5;j++)zone('divider_'+j,3,.64+j*.020,.648+j*.020,.19,.56,-.001,4);
 }

 function wedgeLamp(side){
  const key='wedge_lamp_'+side, o=[0,0,0];
  // A low, swept lens with a distinct angled running-light signature.
  const rows=[[0,.342,.486,.589,-2.373],[.37,.518,.483,.617,-2.343],[.73,.686,.559,.681,-2.201],[1,.805,.628,.696,-2.031]];
  const pt=(u,v,d=0)=>{
   return [side*interp(rows,u,1),interp(rows,u,2)*(1-v)+interp(rows,u,3)*v,interp(rows,u,4)+d];
  };
  part(key+'_case',4,o,(u,v)=>pt(u,v,.007),42,12,side>0);
  for(const v of [0,1])part(key+'_side_'+v,4,o,(u,d)=>pt(u,v,.007+.077*d),30,4,side>0);
  part(key+'_upper',5,o,(u,v)=>pt(.035+.938*u,.78+.16*v,-.006),42,4,side>0);
  part(key+'_blade',5,o,(u,v)=>pt(.36+.57*u,.24+.42*u+v*.095,-.009),32,4,side>0);
  part(key+'_turn',9,o,(u,v)=>pt(.78+.18*u,.24+.14*v,-.012),16,4,side>0);
 }
 if(wedge){
  for(const side of [-1,1]){
   const tag='wedge_duct_'+side,o=[0,0,0];
   const f=(u,v,d=0)=>[side*(.903+.110*u-.029*v+d),.449+(.125+.07*u)*v-.018*u,.365+.640*u+.142*v];
   part(tag+'_recess',4,o,(u,v)=>f(u,v,.018),32,10,side<0);
   for(let j=0;j<3;j++)part(tag+'_strake_'+j,3,o,(u,v)=>f(.18+.62*u,.20+j*.23+v*.034,.027),24,4,side<0);
   part(tag+'_sill',4,o,(u,v)=>f(u,.024+.095*v,.041),28,6,side<0);
   for(let k=0;k<2;k++)tube('wedge_rear_diffuser_'+side+'_'+k,4,o,[side*(.33+k*.21),.292,1.56],[side*(.39+k*.21),.22,2.31],.031,.042);
  }
  for(const side of [-1,1]){
   const o=[0,0,0],f=(u,v)=>[side*(.22+.438*u),.294+(.098-.023*u)*v+.021*u,-2.390+.086*u];
   part('wedge_brake_duct_'+side,4,o,f,26,8,side>0);
   part('wedge_duct_trim_'+side,3,o,(u,v)=>{let p=f(u,.865+.104*v);p[2]-=.012;return p},24,4,side>0);
  }
 }
 for(let side of [-1,1]){let ranges=bus&&side<0?[]:doors,cuts=[0,...ranges.flat(),1];for(let i=0;i<cuts.length-1;i++){let a=cuts[i],b=cuts[i+1],door=i%2===1,p=door?sideP(a,0,side):[0,0,0],prefix=door?`door_${side<0?'L':'R'}${(i+1)/2}`:`fender_${side}_${i}`;let gap=door?.0015:0;part(prefix+'_skin',0,p,local((u,v)=>sideP(a+gap+(b-a-2*gap)*u,v,side),p),Math.max(16,(b-a)*160),24,side>0);
 if(door){let t=b-.035,at=sideP(t,.79,side);ell(prefix+'_handle',3,sub([at[0]+side*.014,at[1],at[2]],p).map((x,i)=>x+p[i]),.023,.025,bus?.11:.075)}
 if(bus){let p2=p;part(door?prefix+'_stripe':prefix+'_stripe',8,p2,local((u,v)=>{let x=sideP(a+gap+(b-a-2*gap)*u,.3+v*.19,side);x[0]+=side*.003;return x},p2),Math.max(10,(b-a)*110),5,side>0)}
 }
 // Side glazing and thin pillars: door glass shares hinge with its metal skin.
 let winCuts=[ca,...ranges.flat().filter(t=>t>ca&&t<cd),cd];if(bus&&side<0)winCuts=[ca,.14,.24,.34,.44,.54,.64,.74,.84,cd];for(let i=0;i<winCuts.length-1;i++){let a=winCuts[i],b=winCuts[i+1],di=ranges.findIndex(d=>Math.abs(d[0]-a)<.0001&&Math.abs(d[1]-b)<.0001),p=di>=0?sideP(a,0,side):[0,0,0],name=di>=0?`door_${side<0?'L':'R'}${di+1}_glass`:`side_window_${side}_${i}`;let fn=(t,q)=>{let aa=sideP(t,1,side),bb=roof(t,side>0?1:0);return [aa[0]+(bb[0]-aa[0])*q+side*.012*Math.sin(pi*q),aa[1]+(bb[1]-aa[1])*q,aa[2]]};let gap=Math.min(.004,(b-a)*.16);part(name,1,p,local((u,v)=>fn(a+gap+(b-a-2*gap)*u,.035+.93*v),p),Math.max(12,(b-a)*120),16,side>0);for(let t of [a,b])part('pillar_'+side+'_'+i+'_'+t,4,p,local((u,v)=>fn(Math.min(cd,Math.max(ca,t+(u-.5)*gap*2)),v),p),4,12,side>0)}
 for(let end of [-1,1]){let t=end<0?.016:.984;let pos=[side*width(t)*.68,belt(t)-.065,end*l*.494];if(wedge&&end<0)wedgeLamp(side);else if(sport&&end<0)sportLamp(side);else{ell(end<0?'headlamp':'taillamp',end<0?5:6,pos,w*.165,bus?.115:.045,.065);ell('indicator',9,[pos[0]+side*w*.12,pos[1]-.06,pos[2]],.045,.035,.025)}}
 ell('mirror',4,[side*w*.53,bus?2.05:belt(.31)+.10,(bus?-.42:-.22)*l],bus?.13:.105,bus?.21:.057,.13);
 for(let a of [-ax,ax])part('wheel_arch_trim',4,[side*w*.475,r,a],(u,v)=>{let ang=pi*u,rr=r+.05+.024*v;return [side*.012*Math.sin(pi*v),rr*Math.sin(ang),rr*Math.cos(ang)]},40,5,side>0);
 }
 // Separate bonnet and deck, smooth transverse crown, front/rear fascias.
 part(bus?'front_service_panel':'hood',0,[0,0,0],(u,v)=>top(ca*u,v),48,32);
 part('rear_deck',0,[0,0,0],(u,v)=>top(cd+(1-cd)*u,v),28,32);
 for(let t of [0,1])part(t?'rear_bumper':'front_bumper',0,[0,0,0],(u,v)=>{let a=sideP(t,v,1),k=2*u-1;return [a[0]*k,a[1],a[2]+(t?1:-1)*.09*(1-k*k)*Math.sin(pi*v)]},36,24,t===0);
 for(let [a,b,mat,name] of [[ca,cb,1,'windshield'],[cb,cc,0,'roof'],[cc,cd,1,'rear_glass']])part(name,mat,[0,0,0],(u,v)=>roof(a+(b-a)*u,v),Math.max(22,(b-a)*100),36);
 // Underfloor, dashboard, seats, steering, grille. Rounded molded parts, no cuboid body.
 ell('undertray',4,[0,bus?.32:r*.74,0],w*.40,.075,l*.46);
 ell('dashboard',7,[0,bus?1.16:belt(.28)-.07,-l*.205],w*.42,bus?.17:.09,.20);
 const seatZ=bus?[-2.7,-1.7,-.7,.5,1.5,2.5,3.5]:sport?[.08]:[.12,1.12],base=bus?.43:r+.02;
 for(let z of seatZ)for(let side of [-1,1]){let x=side*w*(bus?.29:.23);ell('seat_cushion',7,[x,base+.21,z],.23,.085,.24);ell('seat_back',7,[x,base+.45,z+.16],.225,.25,.09);ell('headrest',7,[x,base+.71,z+.17],.115,.105,.065)}
 let st=[-w*.23,bus?1.35:belt(.29)-.04,-l*.16];part('steering_wheel',4,st,(u,v)=>{let a=2*pi*u,b=2*pi*v,rr=.15+.022*Math.cos(b);return [rr*Math.cos(a),rr*Math.sin(a),.022*Math.sin(b)]},40,12);ell('steering_hub',4,st,.055,.055,.027);
 for(let j=0;j<(wedge?0:bus?7:5);j++)ell('grille_slats',4,[0,(bus?.67:.38)+j*.026,-l*.5-.045],w*(bus?.30:.29),.009,.025);
 if(bus){ell('roof_AC',3,[0,h-.015,.7],w*.33,.13,1.45);ell('route_display',4,[0,h-.36,-l*.477],w*.34,.12,.065);for(let z of [-3,-1,1,3])tube('grab_pole',3,[0,0,0],[w*.17,.44,z],[w*.17,h-.2,z],.018,.018)}
 // Wheel mesh parts with common axle pivots.
 for(let side of [-1,1])for(let end of [-1,1]){let tag=`wheel_${end<0?'F':'R'}${side<0?'L':'R'}`,o=[side*w*.46,r,end*ax],wid=bus?.15:sport?.115:.12;
 tor(tag+'_tire',2,o,r*.79,r*.21,wid);tor(tag+'_rim_outer',3,o,r*.62,r*.045,wid*.92);
 part(tag+'_rim_hub',3,o,(u,v)=>{let a=2*pi*u,rr=r*.18*v;return [side*(wid*.91+.012*(1-v)),rr*Math.cos(a),rr*Math.sin(a)]},32,5,side<0);
 for(let j=0;j<(bus?8:5);j++){let a=j*2*pi/(bus?8:5);part(tag+'_rim_spoke_'+j,3,o,(u,v)=>{let rr=r*(.15+.44*u),ang=a+(v-.5)*(.19-.07*u);return [side*(wid*.89-.023*Math.sin(pi*u)),rr*Math.cos(ang),rr*Math.sin(ang)]},8,5,side>0)}
 }
 g.buffers=[{byteLength:size}];
 let json=JSON.stringify(g);let jb=Uint8Array.from(json,c=>c.charCodeAt(0));let jp=(jb.length+3)&~3,bp=(size+3)&~3,out=new Uint8Array(12+8+jp+8+bp),dv=new DataView(out.buffer);dv.setUint32(0,0x46546c67,true);dv.setUint32(4,2,true);dv.setUint32(8,out.length,true);dv.setUint32(12,jp,true);dv.setUint32(16,0x4e4f534a,true);out.fill(32,20,20+jp);out.set(jb,20);let at=20+jp;dv.setUint32(at,bp,true);dv.setUint32(at+4,0x004e4942,true);at+=8;for(let x of bytes){out.set(x,at);at+=x.length}if(dv.getUint32(8,true)!==out.length)throw Error('invalid GLB length');return {out,triangles,nodes:g.nodes.length};
}
module.exports=generate;
