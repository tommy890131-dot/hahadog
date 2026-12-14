"""Usage: python build.py taiwan.osm.pbf N25E121.hgt.gz N24E121.hgt.gz"""
import gzip,numpy as np,sys,osmium,struct,pyproj,math,json
from collections import Counter
P=pyproj.Transformer.from_crs(4326,3826,always_xy=True)
def xy(lon,lat):
 x,y=P.transform(lon,lat)
 return round(x-302000),round(2774000-y)
marks=[('台北101',121.56447,25.03398),('台北車站',121.51705,25.04776),('中正紀念堂',121.52189,25.03461),('台北大巨蛋',121.55969,25.04218),('圓山大飯店',121.52635,25.07864),('松山機場',121.552,25.069),('板橋車站',121.46381,25.01383),('淡水老街',121.441,25.17),('西門町',121.507,25.043),('新店碧潭',121.537,24.957),('七星山',121.553,25.17),('市政府',121.564,25.0375)]
print([(a,xy(b,c)) for a,b,c in marks])
json.dump([[a,*xy(b,c)] for a,b,c in marks],open('places.json','w'),ensure_ascii=False)
def dem(p):return np.frombuffer(gzip.open(p).read(),'>i2').reshape(3601,3601)
d=np.vstack([dem(sys.argv[2]),dem(sys.argv[3])[1:]])
x,y=np.meshgrid(np.arange(-20000,20001,50),np.arange(-20000,20001,50))
a,b=P.transform(x+302000,2774000-y,direction='INVERSE')
h=d[np.rint((26-b)*3600).astype(int),np.rint((a-121)*3600).astype(int)].astype(float)
h[h<0]=0
for _ in range(2):
 f=np.pad(h,1,'edge')
 g=(4*h+f[2:,1:-1]+f[:-2,1:-1]+f[1:-1,2:]+f[1:-1,:-2])/8
 h=np.where(h<90,g,h*.6+g*.4)
print('height',h.min(),h.max())
if sys.argv[1]=='-':quit()
out=gzip.open('taipei.bin','wb',compresslevel=5)
out.write(np.rint(h*4).astype('<i2').tobytes())
kinds='motorway trunk primary secondary tertiary residential unclassified living_street service road'.split()
counts=Counter();names={'':0}
batch=[];coords=[]
def flush():
 if not batch:return
 l=np.array(coords)
 a,b=P.transform(l[:,0],l[:,1]);v=np.rint(np.stack([a-302000,2774000-b],1)).astype('<i2')
 for k,meta,name,start,end in batch:
  path=v[start:end]
  if np.abs(path[0]).max()>20000:continue
  path=path[np.r_[True,(path[1:]!=path[:-1]).any(axis=1)]]
  if len(path)<2 or len(path)>65535:continue
  if k==20:
   if len(path)<4:continue
   if not meta:meta=10+(abs(int(path[0,0])*3+int(path[0,1]))%5)*3
  counts[k]+=1
  out.write(struct.pack('<BBHH',k,meta,len(path),names.setdefault(name,len(names)))+path.tobytes())
 batch.clear();coords.clear()
fp=osmium.FileProcessor(sys.argv[1]).with_locations().with_filter(osmium.filter.EntityFilter(osmium.osm.WAY)).with_filter(osmium.filter.KeyFilter('highway','building','waterway','aeroway','leisure','natural'))
for w in fp:
 if len(w.nodes)<2 or not w.nodes[0].location.valid():continue
 n=w.nodes[0]
 if not(121.30<n.lon<121.73 and 24.88<n.lat<25.27):continue
 t=w.tags;road=t.get('highway','').replace('_link','');meta=0;name=''
 if road in kinds:
  k=kinds.index(road)+1;name=t.get('name','')
  meta=int(bool(t.get('bridge') and t.get('bridge')!='no'))+2*int(t.get('tunnel')=='yes')
 elif t.get('aeroway')=='runway':
  k=11;print('runway',xy(n.lon,n.lat),xy(w.nodes[-1].lon,w.nodes[-1].lat))
 elif t.get('waterway') in ('river','canal'):
  k=12;meta=190 if t.get('name') in ['淡水河','大漢溪','基隆河','新店溪'] else 15
 elif w.is_closed() and t.get('building'):
  k=20
  try:meta=min(255,max(0,round(float(t.get('height') or 3.4*float(t.get('building:levels','0'))))))
  except:pass
 elif w.is_closed() and t.get('leisure')=='park':k=21
 elif w.is_closed() and t.get('natural')=='water':k=22
 else:continue
 i=len(coords);coords.extend((n.lon,n.lat) for n in w.nodes if n.location.valid())
 if i<len(coords):batch.append((k,meta,name,i,len(coords)))
 if len(coords)>60000:flush()
flush();out.close();print(counts,len(names))
json.dump(list(names),open('names.json','w'),ensure_ascii=False)
