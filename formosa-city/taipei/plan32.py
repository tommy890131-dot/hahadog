"""Run next to taipei.bin with shapely >= 2.1, GEOS >= 3.12 and numpy."""
import shapely as g,struct,json,gzip,numpy as np,math,collections,os
W=[0,11,11,10,9,8,6,6,5,4,6,60]
S=[0,0,2.1,2.1,2,1.8,1.6,1.5,1.3,0,1.35,0]
places=json.load(open('places.json'))[:5]
sizes=[(40,40),(111,63),(43,43),(126,105),(82,42)]
def region(i,sc=1):
 _,x,z=places[i];w,h=sizes[i];return g.box(x-w*sc,z-h*sc,x+w*sc,z+h*sc)
data=gzip.open('taipei.bin').read()
p=801*801*2
R=[];K=[];F=[];B=[];H=[];rec=[];ways=bytearray(data[:p])
while p<len(data):
 begin=p;k,m,n,j=struct.unpack_from('<BBHH',data,p);p+=6
 a=list(struct.iter_unpack('<hh',data[p:p+4*n]));p+=4*n
 if k==20:
  if len(a)>3:B.append(g.Polygon(a));H.append(m)
 elif k<=11:
  R.append(g.LineString(a));K.append(k);F.append(m);rec.append((begin,p))
 else:ways.extend(data[begin:p])
print(len(R),len(B))
R=np.array(R);K=np.array(K);F=np.array(F)
w=np.take(W,K)/2;side=np.take(S,K)
for i in range(5):
 ids=np.where(g.intersects(g.buffer(region(i),7),R))[0]
 print(places[i][0],collections.Counter(zip(K[ids].tolist(),F[ids].tolist())))
 print(sorted([(round(g.distance(region(i,.1),R[q]),1),int(K[q]),int(F[q])) for q in ids if K[q]!=9])[:6])
# Fit only the horizontal dimensions of the five bespoke meshes to local parcels.
scales=[];zones=[]
for i in range(5):
 ids=np.where((K!=9)&g.intersects(g.buffer(region(i),20),R))[0]
 scale=next(s/100 for s in range(100,10,-1) if np.all(g.distance(region(i,s/100),R[ids])>w[ids]+side[ids]+.6))
 scales.append(scale);zones.append(region(i,scale))
print('scales',scales)
reserve=g.union_all(g.buffer(zones,4,join_style='mitre'))
conf=set(np.where((K==9)&g.intersects(R,reserve))[0])
print('internal driveways',len(conf))
network=[];classes=[]
for i,(a,b) in enumerate(rec):
 if i not in conf:
  ways.extend(data[a:b]);network.append(R[i]);classes.append(K[i]);continue
 for part in g.get_parts(g.difference(R[i],reserve)):
  if not isinstance(part,g.LineString) or part.length<4:continue
  pts=np.rint(g.get_coordinates(part)).astype('<i2')
  pts=pts[np.r_[True,(np.diff(pts,axis=0)!=0).any(axis=1)]]
  if len(pts)<2:continue
  ways.extend(data[a:a+2]+struct.pack('<H',len(pts))+data[a+4:a+6]+pts.tobytes())
  network.append(g.LineString(pts));classes.append(9)
R=np.array(network);w=np.take(W,classes)/2;side=np.take(S,classes)
for z in zones:assert np.all(g.distance(z,R)>w+side)
with gzip.open('streets32.bin','wb',compresslevel=5) as out:out.write(ways)
with gzip.open("streets33.bin","wb",compresslevel=6) as out:out.write(ways[801*801*2:])
B=g.buffer(np.array(B),0)
tree=g.STRtree(R)
def conflicts(plots):
 a,b=tree.query(plots,predicate='dwithin',distance=31)
 dist=g.distance(plots[a],R[b])
 bad=dist<w[b]+side[b]+.24
 print('road overlaps',len(np.unique(a[dist<w[b]])),'with sidewalks',len(np.unique(a[bad])), 'pairs',bad.sum(),flush=True)
 return a[bad],b[bad]
a,b=conflicts(B)
# Extra radius covers arc chord error, simplification and 5 cm coordinate quantization.
mask=g.buffer(R,(w+side+.56)/math.cos(math.pi/16),quad_segs=4)
def carve(a,b,mask):
 order=a.argsort(kind='stable');a=a[order];b=b[order]
 while len(a):
  first=np.r_[True,a[1:]!=a[:-1]]
  B[a[first]]=g.difference(B[a[first]],mask[b[first]])
  a=a[~first];b=b[~first]
carve(a,b,mask)
pads=g.buffer(zones,1.4)
a,b=g.STRtree(pads).query(B,predicate='intersects');carve(a,b,pads)
print('carved')
# Split around internal courtyards. No roof triangle or collision rings span the opening.
def simple(p):
 if p.geom_type!='Polygon':
  if hasattr(p,'geoms'):
   for part in p.geoms:yield from simple(part)
  return
 if p.area<9:return
 if p.interiors:
  x=g.Polygon(p.interiors[0]).representative_point().x
  for z in (g.box(-50000,-50000,x,50000),g.box(x,-50000,50000,50000)):
   yield from simple(g.intersection(p,z))
 else:yield p
B=g.set_precision(g.simplify(B,.11),.05)
plots=[];heights=[]
for i,p in enumerate(B):
 for q in simple(p):
  plots.append(q);heights.append(H[i])
plots=g.orient_polygons(np.array(plots),exterior_cw=True)
a,b=conflicts(plots)
if len(a):
 keep=np.ones(len(plots),dtype=bool);keep[a]=False
 plots=plots[keep];heights=np.array(heights)[keep];a,b=conflicts(plots)
assert not len(a)
assert not g.intersects(plots,g.union_all(zones)).any()
print('writing',len(plots))
with gzip.open('blocks32.bin','wb',compresslevel=4) as out:
 out.write(struct.pack('<I5f',len(plots),*scales))
 for pos in range(0,len(plots),5000):
  group=plots[pos:pos+5000]
  coords,ids=g.get_coordinates(group,return_index=True)
  coords=np.rint(coords*20).astype('i4')
  cuts=np.r_[0,np.where(ids[1:]!=ids[:-1])[0]+1,len(ids)]
  tris=g.constrained_delaunay_triangles(group)
  edges,ix=g.get_coordinates(tris,return_index=True)
  edges=np.rint(edges*20).astype('i4').reshape(-1,4,2)[:,:3]
  tc=np.r_[0,np.cumsum(g.get_num_geometries(tris))]
  for i in range(len(group)):
   pts=coords[cuts[i]:cuts[i+1]-1]
   x,z=pts[0]//20
   delta=pts-[20*x,20*z];assert np.abs(delta).max()<32768
   lookup={(a,b):j for j,(a,b) in enumerate(pts.tolist())}
   idx=[lookup[tuple(pt)] for tri in edges[tc[i]:tc[i+1]].tolist() for pt in tri]
   out.write(struct.pack('<hhHHH',x,z,heights[pos+i],len(pts),len(idx))+delta.astype('<i2').tobytes()+np.array(idx,dtype='<u2').tobytes())
print('done')
