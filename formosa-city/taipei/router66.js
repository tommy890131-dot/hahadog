// Streets are sampled at 1/3 game metre. Build an undirected graph off the render thread.
let nodes,height,head,to,next,count;
function build(edges,stride=4){
 const ids=new Map();
 nodes=new Float32Array(edges.length);height=new Float32Array(edges.length>>1);
 head=new Int32Array(edges.length/2).fill(-1);
 to=new Int32Array(head.length);next=new Int32Array(head.length);
 function id(x,z,h){
  const k=((x+32768)*65536+(z+32768))*128+h;
  if(!ids.has(k)){
   const i=ids.size;ids.set(k,i);nodes[2*i]=x/3;nodes[2*i+1]=z/3;height[i]=h/10
  }
  return ids.get(k)
 }
 let edge=0;
 function link(a,b){next[edge]=head[a];head[a]=edge;to[edge++]=b}
 for(let i=0;i<edges.length;i+=stride){
  const a=id(edges[i],edges[i+1],stride===6?edges[i+2]:0),b=stride===6?id(edges[i+3],edges[i+4],edges[i+5]):id(edges[i+2],edges[i+3],0);
  link(a,b);link(b,a)
 }
 count=ids.size
}
function route([x,z,fromHeight=0],[u,v,goalHeight=0],incident){
 const costs=new Float64Array(count).fill(Infinity),prev=new Int32Array(count).fill(-1);
 const heap=[];
 function push(i,g){
  costs[i]=g;
  const node={i,g,f:g+Math.hypot(nodes[2*i]-u,nodes[2*i+1]-v)};
  let k=heap.length;
  while(k>0){
   const parent=(k-1)>>1;
   if(heap[parent].f<=node.f)break;
   heap[k]=heap[parent];k=parent
  }
  heap[k]=node
 }
 function pop(){
  const first=heap[0],last=heap.pop();
  if(heap.length){
   let k=0;
   while(2*k+1<heap.length){
    let h=2*k+1;
    if(h+1<heap.length&&heap[h+1].f<heap[h].f)h++;
    if(last.f<=heap[h].f)break;
    heap[k]=heap[h];k=h
   }
   heap[k]=last
  }
  return first
 }
 let best=Infinity,end=-1;
 for(let i=0;i<count;i++){
  const a=nodes[2*i]-x,b=nodes[2*i+1]-z;
  if(a*a+b*b<10000&&Math.abs(height[i]-fromHeight)<.9)push(i,Math.hypot(a,b)*3)
 }
 while(heap.length){
  const {i,g,f}=pop();
  if(f>=best)break;
  if(g!==costs[i])continue;
  const a=nodes[2*i],b=nodes[2*i+1],d=Math.hypot(a-u,b-v);
  if(d<100&&Math.abs(height[i]-goalHeight)<.9&&g+3*d<best){best=g+3*d;end=i}
  for(let e=head[i];e!==-1;e=next[e]){
   const j=to[e],dx=nodes[2*j]-a,dz=nodes[2*j+1]-b;
   let score=g+Math.hypot(dx,dz);
   if(incident){
    const X=incident[0]-a,Z=incident[1]-b;
    const t=Math.max(0,Math.min(1,(X*dx+Z*dz)/(dx*dx+dz*dz||1)));
    if((X-dx*t)**2+(Z-dz*t)**2<144)score+=350
   }
   if(score<costs[j]){prev[j]=i;push(j,score)}
  }
 }
 const path=[];
 for(let i=end;i!==-1;i=prev[i])path.push([nodes[2*i],nodes[2*i+1]]);
 return path.reverse()
}
onmessage=({data})=>{
 if(data.edges){build(data.edges,data.stride===6?6:4);return}
 postMessage({id:data.id,path:route(data.from,data.goal,data.incident)})
}
