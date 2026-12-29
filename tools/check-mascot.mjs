import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const b = readFileSync(process.argv[2] ?? 'public/models/mascot.glb');
const end = 20+b.readUInt32LE(12);
const g = JSON.parse(b.subarray(20,end));
const primitives = g.meshes.flatMap(m=>m.primitives);
const triangles = primitives.reduce((n,p)=>n+g.accessors[p.indices].count/3,0);
const names = 'Idle Walk Run Jump Land Inspect Slide Wave Point PushAway'.split(' ');
console.log({bytes:b.length,triangles,materials:g.materials.length,images:g.images?.length, joints:g.skins?.[0].joints.length, clips:g.animations?.map(a=>a.name)});
assert.equal(b.length,b.readUInt32LE(8));
assert.ok(triangles>=20000 && triangles<=35000);
assert.ok(g.images?.length && g.images.every(i=>i.bufferView!=null),'missing maps');
assert.ok(primitives.every(p=>p.attributes.WEIGHTS_0!=null));
assert.deepEqual(g.animations.map(a=>a.name).sort(),names.sort());
for(const a of g.animations){
  const active = new Set();
  for(const c of a.channels){
    const acc=g.accessors[a.samplers[c.sampler].output];
    const view=g.bufferViews[acc.bufferView];
    const dims=acc.type==='VEC4'?4:3;
    assert.equal(acc.componentType,5126);
    const data=new Float32Array(b.buffer,b.byteOffset+end+8+(view.byteOffset||0)+(acc.byteOffset||0),dims*acc.count);
    assert.ok(data.every(Number.isFinite));
    const delta=(v,i)=>Math.abs(v-data[i%dims]);
    if(data.some((v,i)=>delta(v,i)>0.00001))active.add(g.nodes[c.target.node].name);
    if(['Idle','Run','Walk'].includes(a.name))assert.ok(data.slice(-dims).every((v,i)=>delta(v,i)<0.0001),`seam in ${a.name}`);
  }
  assert.ok(active.size>=2,`static ${a.name}`);
  for(const side of ['.L','.R']){
    if(a.name==='Idle'){
      assert.ok(active.has('Blink'+side)&&active.has('Gaze'+side),`missing blink or gaze ${side}`);
      assert.ok(!active.has('Jaw')&&!active.has('Corner'+side),'resting mouth must stay neutral');
    }
    if(a.name==='Inspect')assert.ok(active.has('Brow'+side),`missing brow ${side}`);
    if(a.name==='Wave')assert.ok(active.has('Corner'+side),`missing mouth corner ${side}`);
  }
  if(a.name==='PushAway')assert.ok(active.has('Jaw')&&active.has('Hand.L')&&active.has('Hand.R'));
}
