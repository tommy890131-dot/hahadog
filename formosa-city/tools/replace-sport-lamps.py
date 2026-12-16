"""Replace only the front lamps in existing FORMOSA CITY production GLBs."""
import copy
import json
import struct
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PREFIX = 'sport_front_lamp_'
def parse(data):
    magic, version, size, n, typ = struct.unpack_from('<4sIIII', data)
    assert (magic, version, size, typ) == (b'glTF', 2, len(data), 0x4E4F534A)
    doc = json.loads(data[20:20+n])
    bin_size, bin_type = struct.unpack_from('<II', data, 20+n)
    assert bin_type == 0x004E4942
    return doc, data[28+n:28+n+bin_size]

def pack(doc, payload):
    j = json.dumps(doc,separators=(',',':')).encode()
    j += b' '*(-len(j)%4)
    return (struct.pack('<4sIIII', b'glTF',2,28+len(j)+len(payload),len(j),0x4E4F534A)
            + j + struct.pack('<II',len(payload),0x004E4942) + payload)

def transplant(original, kit):
    dst, payload = parse(original)
    src, extra = parse(kit)
    assert all(src['materials'][i]['name']==dst['materials'][i]['name'] for i in (3,4,5,9))
    front_names={'headlamp','indicator','lamp_housing','led_running_light'}
    remove = lambda n: n['name'] in front_names and n.get('translation',[0,0,0])[2]<0
    assert len(dst['scenes'])==1 and not any('children' in node for node in dst['nodes'])
    scene = dst['scenes'][0]
    assert scene['nodes']==list(range(len(dst['nodes'])))
    before = dst['nodes']
    remove_count = sum(remove(n) for n in before)
    if remove_count not in (4,8) or any(n['name'].startswith(PREFIX) for n in before):
        raise ValueError('Unexpected original front lamp layout')
    dst['nodes'] = [n for n in before if not remove(n)]
    payload = bytearray(payload)
    def add_accessor(old_i):
        a = copy.deepcopy(src['accessors'][old_i])
        bv = copy.deepcopy(src['bufferViews'][a['bufferView']])
        assert bv['buffer']==0
        start = bv.get('byteOffset',0)
        payload.extend(b'\0'*(-len(payload)%4))
        bv['byteOffset'] = len(payload)
        payload.extend(extra[start:start+bv['byteLength']])
        a['bufferView'] = len(dst['bufferViews'])
        dst['bufferViews'].append(bv)
        dst['accessors'].append(a)
        return len(dst['accessors'])-1
    lamps = [source for source in src['nodes'] if source['name'].startswith(PREFIX)]
    assert len(lamps) >= 18 and len({n['name'] for n in lamps})==len(lamps)
    for source in lamps:
        node = copy.deepcopy(source)
        mesh = copy.deepcopy(src['meshes'][node['mesh']])
        for prim in mesh['primitives']:
            prim['attributes'] = {k:add_accessor(v) for k,v in prim['attributes'].items()}
            prim['indices'] = add_accessor(prim['indices'])
        node['mesh'] = len(dst['meshes'])
        dst['meshes'].append(mesh)
        dst['nodes'].append(node)
    scene['nodes'] = list(range(len(dst['nodes'])))
    payload.extend(b'\0'*(-len(payload)%4))
    dst['buffers'][0]['byteLength'] = len(payload)
    result = pack(dst, payload)
    check, raw = parse(result)
    assert raw.startswith(parse(original)[1])
    assert check['nodes'][:len(before)-remove_count] == [n for n in before if not remove(n)]
    assert len([n for n in check['nodes'] if n['name'].startswith(PREFIX)])==len(lamps)
    return result

if __name__=='__main__':
    updates={}
    for lod in (0,1):
        data = subprocess.check_output(['node','-e',
            "const g=require(process.argv[1]);process.stdout.write(Buffer.from(g('sport',process.argv[2]==='0').out))",
            str(ROOT/'tools/generate-vehicles.cjs'),str(lod)])
        target=ROOT/'assets'/f'sport-lod{lod}.glb'
        updates[target]=transplant(target.read_bytes(),data)
    for target, data in updates.items():
        temp=target.with_suffix('.glb.new')
        temp.write_bytes(data)
        temp.replace(target)
        print(target.name,len(data))
