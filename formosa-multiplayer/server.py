"""Small in-memory room relay for FORMOSA CITY. One worker per service."""
import asyncio, json, os, re, secrets, time
from aiohttp import web, WSMsgType

rooms = {}
origin = os.getenv('GAME_ORIGIN', 'https://formosa-city.onrender.com')
async def health(request):
    return web.Response(text='FORMOSA CITY relay 1')

def valid(v):
    return (type(v) is list and len(v) in (8,9,10) and (len(v)!=10 or (type(v[9]) is int and 0<=v[9]<=2)) and
            (len(v)==8 or (type(v[8]) is int and -1<=v[8]<=6)) and
            all(type(x) in (int,float) and -1e6<x<1e6 for x in v) and
            -135<=v[0]<=258 and abs(v[1])<=135 and 0<=v[2]<=5 and
            type(v[4]) is int and -1<=v[4]<5 and abs(v[5])<=50 and abs(v[6])<=1 and v[7] in (0,1))

async def connect(request):
    if request.headers.get('Origin')!=origin:
        raise web.HTTPForbidden()
    ws=web.WebSocketResponse(heartbeat=20,max_msg_size=512,compress=False)
    await ws.prepare(request)
    try:
        key=await ws.receive_str(timeout=10)
    except (asyncio.TimeoutError,TypeError,RuntimeError):
        await ws.close()
        return ws
    if not re.fullmatch('[a-f0-9]{24}',key) or (key not in rooms and len(rooms)>=32):
        await ws.close(code=1008)
        return ws
    peers=rooms.setdefault(key,{})
    if len(peers)>=4:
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
    peers[uid]=[ws,None,'旅人'+uid[:4],[]]
    last_chat=-10
    try:
        await ws.send_json({'id':uid})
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
            if type(state) is list and len(state)==15:
                if not valid(state[:10]): break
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
            elif not valid(state): break
            peers[uid][1]=state
            snapshot={k:v[1] for k,v in peers.items() if k!=uid and v[1] is not None}
            if len(state)<15:
                snapshot={k:v[:10] for k,v in snapshot.items()}
            else:
                # Only members of the same open apartment receive interior positions.
                for k,v in snapshot.items():
                    if len(v)==15 and v[9]==2 and (not state[14] or state[14]!=v[14]):
                        snapshot[k]=v[:11]+[0,0,0,k if v[14]==k else '']
            packet={'players':snapshot}
            if len(state)>=10:
                packet['names']={k:v[2] for k,v in peers.items()}
                packet['lines']=peers[uid][3]
                peers[uid][3]=[]
            await ws.send_json(packet)
    finally:
        peers.pop(uid,None)
        if not peers: rooms.pop(key,None)
    return ws

app=web.Application()
app.add_routes([web.get('/',health),web.get('/play',connect)])
if __name__=='__main__':
    web.run_app(app,host=os.getenv('HOST','0.0.0.0'),port=int(os.getenv('PORT','10000')),access_log=None)
