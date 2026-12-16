"""Small in-memory room relay for FORMOSA CITY. One worker per service."""
import asyncio, json, os, re, secrets, time
from aiohttp import web, WSMsgType

import random, math
airports={}
# (type, first east coordinate, stand spacing, minimum, maximum)
zones37=[(4,1000,36,1,2),(1,1070,21,1,3),(2,1150,36,3,6),(0,1360,22,2,4),(3,1460,23,2,3)]
def field37():
    slots=[]
    for kind,x,gap,low,high in zones37:
        for i in random.sample(range(high),random.randint(low,high)):
            u=x+i*gap+random.uniform(-1,1)
            slots.append([kind,round(u,2),round(187+(u-2440/3)*91/2598,2),0,''])
    return {'fleet':slots,'home':[p[:] for p in slots],'due':{},'rev':1}

def release37(field,uid,state,reset=False):
    for i,p in enumerate(field['fleet']):
        if p[4]!=uid: continue
        if not reset and state and state[2]<.001 and state[8]==6:
            p[1:4]=[state[0],state[1],state[3]]
            p[4]=''
        else:
            p[4]='-'
        field['due'][i]=time.monotonic()+90
        field['rev']+=1

def refill37(field,peers):
    now=time.monotonic()
    for i,at in list(field['due'].items()):
        if now<at: continue
        home=field['home'][i];p=field['fleet'][i]
        if any(v[1] and (math.dist(v[1][:2],home[1:3])<320 or math.dist(v[1][:2],p[1:3])<120 or (900<v[1][0]<1600 and 20<v[1][1]<320)) for v in peers.values()): continue
        if any(j!=i and not q[4] and math.dist(home[1:3],q[1:3])<19 for j,q in enumerate(field['fleet'])):continue
        field['fleet'][i]=home[:]
        del field['due'][i]
        field['rev']+=1

rooms = {}
convoys = {}
taipei_route = [(4870,4339),(4871,3950),(4473,3523),(266,2724)]
route = [(116,4),(213,4),(385,4),(510,4)]

CAPACITY=(2,4,10,4,2,1,2,4,2)

def plane49(state):
    return state and state[4]==-1 and state[8]==6 and state[9]==0

def world49(v):
    if type(v) is not list or len(v) not in (14,16):return False
    limits=(2,4,5,2,100,100,100,100,1,1,4,1,14000,14000,7,4)
    if any(type(n) is not int or not 0<=n<=limit for n,limit in zip(v,limits)):return False
    return True

def witness54(peers, uid, event, now):
    p=peers[uid]
    s=p[1]
    if not (s and p[4] and p[12]) or p[9] or p[4][2] or s[9] or s[4]!=-1 or plane49(s):return
    if type(event) is not list or len(event)!=4 or now-p[16]<.12:return
    key,x,z,duration=event
    if type(key) is not str or not re.fullmatch(r'(?:[0-9]{1,8}:|market)-?1',key):return
    if any(type(v) is not int or abs(v)>66500 for v in (x,z)) or type(duration) is not int or duration not in (55,145):return
    pos=(x/10,z/10)
    if math.dist(s[:2],pos)>40:return
    p[16]=now
    for k,q in peers.items():
        if k==uid or not q[1] or not q[4] or q[4][2] or q[1][9]==2 or plane49(q[1]):continue
        if math.dist(q[1][:2],pos)>65:continue
        q[17].append((now,event))
        del q[17][:-8]

def garage52():
    a=-.0306
    return [[1476.88+u*math.cos(a)-3*math.sin(a),1290.18-u*math.sin(a)-3*math.cos(a),
             math.pi-a,0,False,'',0] for u in (-6.825,-1.365,4.095)]

def expire_claims(lot):
    # A zero deadline represents a confirmed driver, not a pending request.
    now=time.monotonic()
    for car in lot:
        if car[6] and car[6]<=now:
            car[5:]=['',0]

def reserve52(lot,p,uid,i):
    expire_claims(lot)
    if type(i) is not int or not 0<=i<len(lot) or not p[1] or not p[4]:return False
    x,z,_,_,upper,owner,_=lot[i]
    s=p[1]
    if (owner or p[9] or s[4]!=-1 or s[9] or plane49(s) or p[4][2]!=upper or
        any(c[5]==uid for c in lot) or (x-s[0])**2+(z-s[1])**2>42.25):return False
    lot[i][5:]=[uid,time.monotonic()+2]
    return True

def update52(lot,p,uid,slot):
    expire_claims(lot)
    s=p[1]
    for i,c in enumerate(lot):
        if c[5]!=uid:continue
        if slot==i and s[4]==i%2 and s[9]==0 and not p[9] and p[8]!=p[6][1] and max(abs(s[0]),abs(s[1]))<6640:
            c[:]=[s[0],s[1],s[3],p[4][1],p[4][2],uid,0]
        elif time.monotonic()>=c[6]:
            c[5:]=['',0]

def source52(peers,uid,aboard):
    driver=aboard.get(uid,uid)
    p=peers[driver]
    now=time.monotonic()
    def active(q):
        return (q[1] and q[1][4]>=0 and not q[1][9] and q[13] and now-q[13][0]<.8)
    if not active(p):return None
    if not p[15]:return driver
    # Greedy clusters keep every follower within one hop of a stable source.
    leaders=[]
    for k,q in peers.items():
        if not q[15] or not active(q):continue
        for lead in leaders:
            s=peers[lead][1]
            if (s[0]-q[1][0])**2+(s[1]-q[1][1])**2<=65**2 and peers[lead][4][2]==q[4][2]:
                if k==driver:return lead
                break
        else:
            if k==driver:return k
            leaders.append(k)
    return driver

def scene51(rows):
    if type(rows) is not list or len(rows)>48:return False
    limits=(65535,3,68000,68000,315,8,9,127,100,150)
    for row in rows:
        if type(row) is not list or len(row)!=len(limits):return False
        if any(type(v) is not int or abs(v)>m or (i not in (2,3,4,9) and v<0)
               for i,(v,m) in enumerate(zip(row,limits))):return False
        if row[1]==2 and row[5]>2:return False
    return True

def capacity(p):
    if not p or not p[1] or not p[4] or not p[6] or p[1][9]!=0 or p[8]==p[6][1]: return 0
    if plane49(p[1]):
        if not p[12]:return 0
        return (6,2,10,4,10)[max(0,min(4,round(p[1][6]*4)))]
    return CAPACITY[p[4][0] or p[1][4]] if p[1][4]>=0 else 0

def seats(peers):
    taken={}
    for uid,p in peers.items():
        if not p[9]: continue
        driver,trip=p[9]
        owner=peers.get(driver)
        if not capacity(owner) or plane49(p[1]) or list(taken.values()).count(driver)>=capacity(owner)-1 or trip!=owner[6][1] or not p[1] or p[1][4]!=-1 or p[1][9]!=0:
            p[9]=None
        else:
            taken[uid]=driver
    return taken

def join_seat(peers,uid,target,trip):
    p=peers[uid]
    if target is None:
        if p[9] and p[9][0] in peers and plane49(peers[p[9][0]][1]) and peers[p[9][0]][1][2]>.0001:return '請等飛機降落'
        if p[9] and p[9][0] in peers and abs(peers[p[9][0]][1][5])>1:return '請等駕駛停車'
        p[9]=None
        return
    driver=peers.get(target) if type(target) is str else None
    if not capacity(driver) or not p[1] or not p[6] or p[9] or p[1][4]!=-1 or p[1][9]!=0 or p[1][8]==6 or driver[6][1]!=trip:
        return '車輛已離開'
    a,b=p[1],driver[1]
    if driver[6][0]:return '車門已上鎖'
    if plane49(b) and (b[2]>.0001 or not p[12]):return "請等飛機降落"
    if abs(b[5])>1 or p[4][2]!=driver[4][2] or (a[0]-b[0])**2+(a[1]-b[1])**2>49:return '靠近停穩的車輛再搭乘'
    if 1+driver[10]+list(seats(peers).values()).count(target)>=capacity(driver):return '車輛已滿座'
    p[9]=(target,trip)

best60={}
depots62={}
sum62={}

def delivery62(key,members):
    runs=depots62.get(key,0)+1
    depots62[key]=runs
    dividend=min(3,runs//2)*200
    for k in members:
        sum62[k]=sum62.get(k,0)+dividend
    return dividend


route61=[(1623,1446),(1624,1317),(1491,1174),(62,915)]

def assembled61(team,peers):
    x,z=route61[0]
    return [k for k in team['members'] if k in peers and (s:=peers[k][1])
            and len(s)>=10 and s[9]!=2 and not peers[k][4][2]
            and abs(s[2])<.15 and (s[0]-x)**2+(s[1]-z)**2<=225]

def team_action(key,uid,action,peers=None):
    if action!='join' and key not in convoys: return
    team=convoys.setdefault(key,{'members':{},'stage':0,'ready':False})
    members=team['members']
    if action=='join' and not team['ready']:
        members.setdefault(uid,False)
    captain=next(iter(members),None)
    if action=='rally' and uid==captain and key.startswith('tp7:') and not team['ready']:
        team['rally']=not team.get('rally')
    if action=='start' and uid in members and len(members)>=2 and not team['ready']:
        if team.get('rally') and (uid!=captain or len(assembled61(team,peers or {}))!=len(members)):
            return
        team['rally']=False
        team['started']=time.monotonic()
        team['ready']=True
    if action=='leave':
        members.pop(uid,None)
        if len(members)<2:
            team.update(ready=False,stage=0)
            for k in members: members[k]=False
        if not members: convoys.pop(key,None)

def track(key,uid,state,peers):
    checkpoints=route61 if key.startswith(("tp3:","tp7:")) else taipei_route if key.startswith("tp:") else route
    team=convoys.get(key)
    if not team: return None
    members=team['members']
    if team['ready'] and uid in members:
        x,z=checkpoints[team['stage']]
        host=seats(peers).get(uid) if key.startswith('tp7:') else None
        riding=host in members and peers[host][1][4]>=0
        if state[9]!=2 and (state[4]>=0 or state[9]==1 or riding) and (state[0]-x)**2+(state[1]-z)**2<100:
            members[uid]=True
        if all(members.values()):
            team['stage']+=1
            for k in members: members[k]=False
            if team['stage']==len(checkpoints):
                duration=max(1,round((time.monotonic()-team['started'])*1000))
                best60[key]=min(duration,best60.get(key,duration))
                bonus=600 if key.startswith('tp7:') and time.monotonic()-team['started']<=180 else 0
                if key.startswith('tp7:'):
                    delivery62(key,members)
                for k in members:
                    peers[k][5]+=1
                    peers[k][14]+=bonus
                del convoys[key]
                return None
    return dict(members=members,captain=next(iter(members),None),
                assembled=assembled61(team,peers) if team.get('rally') else None,stage=team['stage'],ready=team['ready'],point=checkpoints[team['stage']],
                seconds=max(0,math.ceil(180-time.monotonic()+team['started'])) if team['ready'] else 180)

origin = os.getenv('GAME_ORIGIN', 'https://formosa-city.onrender.com')
async def health(request):
    return web.Response(text='FORMOSA CITY relay 1')

def valid(v,taipei=False):
    return (type(v) is list and len(v) in (8,9,10) and (len(v)!=10 or (type(v[9]) is int and 0<=v[9]<=2)) and
            (len(v)==8 or (type(v[8]) is int and -1<=v[8]<=6)) and
            all(type(x) in (int,float) and -1e6<x<1e6 for x in v) and
            (max(abs(v[0]),abs(v[1]))<=20000 if taipei else -2840<=v[0]<=605 and abs(v[1])<=620) and 0<=v[2]<=5 and
            type(v[4]) is int and -1<=v[4]<5 and abs(v[5])<=50 and abs(v[6])<=1 and v[7] in (0,1))

async def connect(request):
    if request.headers.get('Origin')!=origin:
        raise web.HTTPForbidden()
    ws=web.WebSocketResponse(heartbeat=20,max_msg_size=4096,compress=False)
    await ws.prepare(request)
    try:
        key=await ws.receive_str(timeout=10)
    except (asyncio.TimeoutError,TypeError,RuntimeError):
        await ws.close()
        return ws
    if not re.fullmatch('(?:tp[37]?:)?[a-f0-9]{24}',key) or (key not in rooms and len(rooms)>=32):
        await ws.close(code=1008)
        return ws
    peers=rooms.setdefault(key,{})
    taipei=key.startswith(('tp:', 'tp3:', 'tp7:'))
    if len(peers)>=(10 if taipei else 4):
        # Some intermediaries strip the custom WebSocket close code.
        await ws.send_json({'error':'full'})
        try:
            await ws.receive(timeout=2)
        except asyncio.TimeoutError:
            pass
        await ws.close(code=4004)
        return ws
    uid=secrets.token_hex(6)
    # Each connection drains its own bounded inbox on the next state tick.
    peers[uid]=[ws,None,'旅人'+uid[:4],[],None,0,None,[],None,None,0,[0,0],None,None,0,False,-10,[]]
    field=None
    if key.startswith('tp7:'):
        if key not in airports:airports[key]=field37()
        field=airports[key]
        lot=field.setdefault('lot52',garage52())
    revision=0
    last_chat=-10
    try:
        await ws.send_json({'id':uid,'v49':bool(field),'v51':bool(field),'v52':bool(field),'v54':bool(field),'v65':bool(field)})
        start=time.monotonic()
        count=0
        async for msg in ws:
            if msg.type!=WSMsgType.TEXT or msg.data=='leave': break
            if time.monotonic()-start>=1:
                count=0
                start=time.monotonic()
            count+=1
            if count>24: break
            try: state=json.loads(msg.data)
            except (ValueError,RecursionError): break
            if type(state) is dict:
                if field and 'witness54' in state:
                    witness54(peers,uid,state['witness54'],time.monotonic())
                    continue
                if field and 'claim52' in state:
                    i=state['claim52']
                    ok=peers[uid][15] and reserve52(lot,peers[uid],uid,i)
                    await ws.send_json({'grant52':i if ok else -1})
                    continue
                if field and 'plane' in state:
                    i=state['plane']
                    prior=peers[uid][1]
                    if i in ('leave','reset'):
                        release37(field,uid,prior,i=='reset')
                    elif type(i) is int and 0<=i<len(field['fleet']):
                        plane=field['fleet'][i]
                        ok=bool(not peers[uid][9] and prior and prior[4]==-1 and prior[8]!=6 and not plane[4] and
                            math.dist(prior[:2],plane[1:3])<19 and not any(q[4]==uid for q in field['fleet']))
                        if ok:
                            plane[4]=uid
                            field['due'].pop(i,None)
                            field['rev']+=1
                        await ws.send_json({'grant':i if ok else -1,'fleet':field['fleet']})
                    continue
                if taipei and 'seat' in state:
                    err=join_seat(peers,uid,state['seat'],state.get('trip'))
                    if err and len(peers[uid][7])<4: peers[uid][7].append({'notice':err})
                    continue
                if 'take' in state:
                    if peers[uid][9]: continue
                    thief=peers[uid]
                    other=state['take']
                    owner=peers.get(other) if isinstance(other,str) else None
                    a=thief[1]
                    b=owner and owner[1]
                    reason='車輛已離開'
                    if (a and b and not thief[9] and not plane49(a) and thief[6] and owner[6] and a[4]==-1 and a[9]==0
                            and thief[4][2:]==owner[4][2:] and b[4]>=0 and b[9]==0 and owner[6][1]==state.get('trip')
                            and owner[8]!=owner[6][1] and (a[0]-b[0])**2+(a[1]-b[1])**2<=36):
                        if owner[6][0]: reason='車門已上鎖'
                        elif abs(b[5])>12: reason='車速過快'
                        elif not any('got' in e for e in thief[7]):
                            slot=next((i for i,c in enumerate(lot) if c[5]==other),-1) if field else -1
                            if slot>=0:
                                if not thief[15]:continue
                                lot[slot][5:]=[uid,time.monotonic()+2]
                            owner[8]=owner[6][1]
                            owner[7].append({'lost':owner[8],'name':thief[2]})
                            thief[7].append({'got':[b[0],b[1],b[3],owner[4][0] or b[4],b[8],owner[4][1]],"slot52":slot})
                            continue
                    if len(thief[7])<4: thief[7].append({'notice':reason})
                    continue
                if state.get('convoy') in ('join','leave','start','rally') and peers[uid][4] is not None:
                    team_action(key,uid,state['convoy'],peers)
                    continue
                name=state.get('name')
                if type(name) is str and re.fullmatch(r'[\w\- ]{1,12}',name) and name.strip():
                    peers[uid][2]=name.strip()
                line=state.get('say')
                now=time.monotonic()
                if (type(line) is str and line.strip() and len(line)<=80
                        and line.isprintable() and now-last_chat>=0.8):
                    last_chat=now
                    for peer in peers.values():
                        peer[3].append([peers[uid][2],line.strip()])
                        del peer[3][:-20]
                continue
            slot=-1
            if field and type(state) is list and len(state)==26:
                slot=state.pop()
                if type(slot) is not int or not -1<=slot<=2:break
                peers[uid][15]=True
            if field and type(state) is list and len(state)==25:
                rows=state.pop()
                if not scene51(rows):break
                peers[uid][13]=(time.monotonic(),rows)
            upper=False
            riders=0
            if field and type(state) is list and len(state)==24:
                if not world49(state[-1]): break
                peers[uid][12]=state.pop()
            if taipei and type(state) is list and len(state)==23:
                riders,pitch,bank=state[20:]
                if type(riders) is not int or not 0<=riders<=9 or not all(type(v) in (int,float) and abs(v)<=4 for v in [pitch,bank]):break
                peers[uid][11]=[pitch,bank]
                state=state[:20]
            if type(state) is list and len(state)==20:
                upper=state[-1]
                if type(upper) is not bool: break
                state=state[:-1]
            if type(state) is list and len(state)==19:
                locked,trip=state[17:]
                if type(locked) is not bool or type(trip) is not int or not 0<=trip<2**31: break
                peers[uid][6]=[locked,trip]
                state=state[:17]
            elif peers[uid][6] is not None: break
            if type(state) is list and len(state)==17:
                model,damage=state[15:]
                if type(model) is not int or model not in (0,6,7,8) or type(damage) is not int or not 0<=damage<=100: break
                peers[uid][4]=[model,damage,upper]
                state=state[:15]
            if type(state) is list and len(state)==15:
                if not valid(state[:10],taipei): break
                style,x,z,angle,host=state[10:]
                if not (type(style) is int and 0<=style<12 and
                        all(type(i) in (int,float) and abs(i)<=1e6 for i in (x,z,angle))
                        and abs(x)<=5 and abs(z)<=4 and type(host) is str): break
                if state[9]!=2:
                    state[14]=''
                elif host and host!=uid:
                    owner=peers.get(host)
                    if not owner or not owner[1] or len(owner[1])!=15 or owner[1][14]!=host:
                        state[14]=''
            elif not valid(state,taipei): break
            if peers[uid][6] and peers[uid][8]==peers[uid][6][1] and state[4]>=0:
                state[4]=-1
                peers[uid][4]=[0,0,upper]
            peers[uid][1]=state
            if taipei:
                aboard=seats(peers)
                p=peers[uid]
                p[10]=max(0,min(riders,capacity(p)-1-list(aboard.values()).count(uid)))
                if uid in aboard:
                    driver=peers[aboard[uid]]
                    state[:4]=driver[1][:4]
                    p[4][2]=driver[4][2]
            snapshot={k:v[1] for k,v in peers.items() if k!=uid and v[1] is not None}
            if len(state)<15:
                snapshot={k:v[:10] for k,v in snapshot.items()}
            else:
                # Only members of the same open apartment receive interior positions.
                for k,v in snapshot.items():
                    if len(v)==15 and v[9]==2 and (not state[14] or state[14]!=v[14]):
                        snapshot[k]=v[:11]+[0,0,0,k if v[14]==k else '']
            packet={'players':snapshot}
            if field and peers[uid][12]:
                if peers[uid][15]:
                    update52(lot,peers[uid],uid,slot)
                    packet['lot52']=[c[:6] for c in lot]
                source=source52(peers,uid,aboard) if peers[uid][15] else aboard.get(uid)
                if source and peers[uid][15]:
                    rows=[] if source==uid else list(peers[source][13][1])
                    # Include responders from other nearby drivers, even for the source.
                    for j,(k,q) in enumerate(peers.items(),1):
                        if k in (uid,source) or not q[15] or not q[13] or not q[1] or q[1][4]<0:continue
                        if time.monotonic()-q[13][0]>=.8 or q[4][2]!=peers[uid][4][2] or math.dist(q[1][:2],state[:2])>65:continue
                        for row in q[13][1]:
                            if row[1] in (1,3) and len(rows)<64:
                                rows.append([j*65536+row[0],*row[1:]])
                    if rows or source!=uid:
                        packet.update(scene51=rows,source52=source)
                elif source and source!=uid:
                    snap=peers[source][13]
                    if snap and time.monotonic()-snap[0]<.8:packet['scene51']=snap[1]
                if peers[uid][17]:
                    now=time.monotonic()
                    packet['witness54']=[[*row,round((now-at)*100)] for at,row in peers[uid][17] if now-at<1.5]
                    peers[uid][17].clear()
                packet['clock49']=round(time.monotonic()%28000,3)
                packet['world49']={k:v[12] for k,v in peers.items() if k!=uid and v[12] and v[1] and v[1][9]!=2}
            if field:
                refill37(field,peers)
                if revision!=field['rev']:
                    revision=field['rev']
                    packet['fleet']=field['fleet']

            if taipei:
                packet.update(seated=aboard,occupants={k:v[10] for k,v in peers.items()},attitude={k:v[11] for k,v in peers.items()})
            if peers[uid][6]:
                packet['locks']={k:v[6] for k,v in peers.items() if v[6]}
                packet['events']=peers[uid][7]
                peers[uid][7]=[]
            if peers[uid][4] is not None:
                packet['variants']={k:v[4] for k,v in peers.items() if v[4] is not None}
                packet['convoy']=track(key,uid,state,peers)
                if key in best60: packet['best60']=best60[key]
                if key.startswith('tp7:'):
                    packet['runs62']=depots62.get(key,0)
                    packet['dividend62']=sum62.pop(uid,0)
                packet['awards']=peers[uid][5]
                packet['bonus51']=peers[uid][14]
                peers[uid][14]=0
                peers[uid][5]=0
            if len(state)>=10:
                packet['names']={k:v[2] for k,v in peers.items()}
                packet['lines']=peers[uid][3]
                peers[uid][3]=[]
            await ws.send_json(packet)
    finally:
        team_action(key,uid,'leave')
        if field:
            for c in lot:
                if c[5]==uid:c[5:]=['',0]
            release37(field,uid,peers[uid][1],True)
            if len(peers)==1:airports.pop(key,None)
        sum62.pop(uid,None)
        peers.pop(uid,None)
        if not peers:
            rooms.pop(key,None)
            best60.pop(key,None)
            depots62.pop(key,None)
    return ws

app=web.Application()
app.add_routes([web.get('/',health),web.get('/play',connect)])
if __name__=='__main__':
    web.run_app(app,host=os.getenv('HOST','0.0.0.0'),port=int(os.getenv('PORT','10000')),access_log=None)
