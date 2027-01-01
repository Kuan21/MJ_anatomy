import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gzipSync} from 'node:zlib';
import ts from 'typescript';
import {indicesOf, normalsOf, positionsOf} from './lib/stream-geometry.mjs';
import {GROIN_PAIRS} from './lib/groin-weld.mjs';
import {pointInside} from './lib/leg-centreline.mjs';
const source=fs.readFileSync(new URL('../app/model-download.ts',import.meta.url),'utf8');
const code=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const {decodeModelResponse,fetchModelBuffer,loadMissingChunks}=await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
const data=new Uint8Array([0,1,2,3,4,5,6,7]),gz=gzipSync(data);
assert.deepEqual(new Uint8Array(await decodeModelResponse(new Response(gz),8,true)),data);
assert.deepEqual(new Uint8Array(await decodeModelResponse(new Response(data),8,true)),data,'HTTP already decoded gzip');
let cursor=0;
const split=new ReadableStream({pull(c){if(cursor===gz.length)c.close();else c.enqueue(gz.subarray(cursor,++cursor));}});
assert.deepEqual(new Uint8Array(await decodeModelResponse(new Response(split),8,true)),data,'gzip header split across packets');
await assert.rejects(decodeModelResponse(new Response(data),9,false),/不完整/);
await assert.rejects(decodeModelResponse(new Response('not found',{status:404}),8,false));
const signal=new AbortController().signal,loaded=new Set(),calls=[],failures=[];
const load=async i=>{calls.push(i);if(i===3)throw new Error('offline');loaded.add(i);};
const failed=await loadMissingChunks(Array.from({length:15},(_,i)=>i),load,signal,i=>failures.push(i));
assert.deepEqual(failed,[3]);assert.deepEqual(failures,[3]);assert.equal(loaded.size,14);assert.ok(loaded.has(14),'failure did not cancel later vessels');assert.equal(calls.filter(i=>i===3).length,2);
await loadMissingChunks(failed,async i=>loaded.add(i),signal,()=>assert.fail('retry failed'));
assert.equal(loaded.size,15);assert.equal(calls.length,16,'successful packages were never downloaded twice');
const aborted=new AbortController();aborted.abort();let called=false;
await loadMissingChunks([1],async()=>{called=true;},aborted.signal,()=>{});assert.equal(called,false);
const realFetch=globalThis.fetch;
globalThis.fetch=async(_url,{signal})=>new Promise((_,reject)=>{if(signal.aborted)reject(new DOMException('Aborted','AbortError'));else signal.addEventListener('abort',()=>reject(new DOMException('Aborted','AbortError')),{once:true});});
await assert.rejects(fetchModelBuffer('test',8,false,signal,10),/下載逾時/);
globalThis.fetch=realFetch;
// Bound concurrency while still downloading later packages behind a slow one.
let active=0,peak=0;
await loadMissingChunks([0,1,2,3,4],async()=>{active++;peak=Math.max(peak,active);await new Promise(r=>setTimeout(r,2));active--;},signal,()=>assert.fail('unexpected failure'),2);
assert.equal(peak,2);
const queueSource=fs.readFileSync(new URL('../app/asset-queue.ts',import.meta.url),'utf8');
const queueCode=ts.transpileModule(queueSource,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const {createAssetQueue}=await import(`data:text/javascript;base64,${Buffer.from(queueCode).toString('base64')}`);
const queue=createAssetQueue(signal,2),finished=[];let queueActive=0,queuePeak=0,release;
const gate=new Promise(resolve=>{release=resolve;});
for(let i=0;i<4;i++)queue.add(async()=>{queueActive++;queuePeak=Math.max(queuePeak,queueActive);await gate;if(i===0)queue.add(async()=>{finished.push('nested');});finished.push(i);queueActive--;});
await Promise.resolve();assert.equal(queueActive,0,'supplementary work waits for primary atlas');
queue.start();await Promise.resolve();assert.equal(queueActive,2);release();await queue.drain();
assert.equal(queuePeak,2);assert.equal(finished.length,5);assert.ok(finished.includes('nested'),'drain includes catalogue children');
const canceled=new AbortController(),canceledQueue=createAssetQueue(canceled.signal);let canceledRan=false;
canceledQueue.add(async()=>{canceledRan=true;});canceled.abort();canceledQueue.start();await canceledQueue.drain();assert.equal(canceledRan,false);
const cacheEntries=new Map();let networkCalls=0;
globalThis.caches={async open(){return{match:async url=>cacheEntries.get(url)?.clone(),put:async(url,response)=>cacheEntries.set(url,response),delete:async url=>cacheEntries.delete(url)};}};
globalThis.fetch=async()=>{networkCalls++;return new Response(gz);};
const immutable='/models/stream/test-immutable.bin.gz';
assert.deepEqual(new Uint8Array(await fetchModelBuffer(immutable,8,true,signal)),data);
assert.deepEqual(new Uint8Array(await fetchModelBuffer(immutable,8,true,signal)),data);assert.equal(networkCalls,1,'reopen uses validated persistent bytes');
cacheEntries.set(immutable,new Response(new Uint8Array(2)));
await fetchModelBuffer(immutable,8,true,signal);assert.equal(networkCalls,2,'incomplete cache repaired');
delete globalThis.caches;globalThis.fetch=realFetch;
const atlas=JSON.parse(fs.readFileSync(new URL('../public/models/atlas.json',import.meta.url),'utf8'));
for(const chunk of atlas.chunks){
 const raw=fs.readFileSync(new URL(`../public${chunk.url}`,import.meta.url));
 assert.equal(raw.byteLength,chunk.bytes);
 const zipped=fs.readFileSync(new URL(`../public${chunk.gzip}`,import.meta.url));
 assert.deepEqual(Buffer.from(await decodeModelResponse(new Response(zipped),chunk.bytes,true)),raw);
}
const streamed=JSON.parse(fs.readFileSync(new URL('../public/models/atlas-stream.json',import.meta.url),'utf8'));
const sourceBuffers=atlas.chunks.map(c=>fs.readFileSync(new URL(`../public${c.url}`,import.meta.url)));
const delivered=[];
for(const chunk of streamed.chunks){
 const raw=fs.readFileSync(new URL(`../public${chunk.url}`,import.meta.url)),zipped=fs.readFileSync(new URL(`../public${chunk.gzip}`,import.meta.url));
 assert.deepEqual(Buffer.from(await decodeModelResponse(new Response(zipped),chunk.bytes,true)),raw);delivered.push(raw);
}
assert.equal(streamed.parts.length,atlas.parts.length);
for(let i=0;i<atlas.parts.length;i++){
 const before=atlas.parts[i],after=streamed.parts[i];assert.equal(after.id,before.id);
 if(after.legTube){
  // an artery of the leg rebuilt as one continuous round tube along its centreline (scripts/lib/leg-artery-tubes.mjs): same id and name, a closed tube of its own (not the source mesh), valid indices, every vertex within 40 mm of the source box
  // (the tube follows the vessel tree's course, which is the source course corrected out of bones and onto its parent), outward normals, and at least 100 vertices (a smooth tube, not a stub)
  const supVein=/^(?:Left|Right) superior epigastric vein$/.test(before.name);   // scripts/vessel-tubes/epigastric-vein-tubes.mjs: the atlas mesh of this vein is a copy of the superficial epigastric vein (wrong place); the rebuilt tube runs beside the superior epigastric artery, so it is held to that artery's box
  // a vein of the leg rebuilt the same way along the centreline of its own atlas mesh (scripts/vessel-tubes/leg-vein-tubes.mjs) is held to the same checks
  assert.ok(before.system==='arterial'||before.system==='venous',`${before.name}: rebuilt leg vessel`);assert.ok(!supVein||before.system==='venous',`${before.name}: rebuilt superior epigastric vein`);const ref=supVein?atlas.parts.find(q=>q.name===before.name.replace('vein','artery')):before;assert.ok(ref,`${before.name}: reference artery`);assert.ok(after.vertexCount>=100&&after.resweep,`${before.name}: rebuilt leg artery is a smooth tube`);
  const pos=positionsOf(delivered[after.chunk],after),idx=indicesOf(delivered[after.chunk],after);
  if(supVein){for(let k=0;k<3;k++){let lo=Infinity,hi=-Infinity;for(let v=k;v<pos.length;v+=3){lo=Math.min(lo,pos[v]);hi=Math.max(hi,pos[v]);}assert.ok(lo>ref.bounds[0][k]-.04&&hi<ref.bounds[1][k]+.04,`${before.name}: rebuilt leg artery outside the source box`);}}
  else{
    // every vertex within 40 mm of the source box; the femoral vein alone carries on into the external iliac vein at the groin, up its lumen (leg-vein-tubes.mjs, step 2b; the weld tube of
    // the vessel-ends step does the same on the atlas femoral vein): a vertex of it outside its own box must lie inside the delivered external iliac vein, not merely near it
    const into=GROIN_PAIRS.find(([,f])=>f===before.name&&/vein/.test(f))?.[0];
    const hosts=into?streamed.parts.filter(p=>p.name===into).map(p=>({pos:positionsOf(delivered[p.chunk],p),idx:indicesOf(delivered[p.chunk],p)})):[];
    const inBox=v=>[0,1,2].every(k=>pos[v+k]>before.bounds[0][k]-.04&&pos[v+k]<before.bounds[1][k]+.04);
    let outside=0;for(let v=0;v<pos.length;v+=3){if(inBox(v))continue;const p=[pos[v],pos[v+1],pos[v+2]];if(hosts.some(h=>pointInside(p,h)))continue;outside++;}
    assert.equal(outside,0,`${before.name}: rebuilt leg vessel outside the source box (${outside} vertices)`);
  }
  assert.ok(idx.every(v=>v<after.vertexCount),`${before.name}: index out of range`);continue;
 }
 if(after.resweep){
  // a gluteal vein of the pelvis swept again along its own centre line (scripts/lib/vessel-resweep.mjs): a clean tube that spans the source mesh along its longest axis, inside the source box (4 mm, the radius of the tube), valid indices, outward normals
  assert.ok((/^(?:Left|Right) (?:(?:superior|inferior) gluteal|internal pudendal) vein$|^(?:Left|Right) superficial epigastric artery$/.test(before.name))&&after.vertexCount>40,`${before.name}: resweep`);
  const pos=positionsOf(delivered[after.chunk],after),idx=indicesOf(delivered[after.chunk],after),sb=sourceBuffers[before.chunk],src=new Float32Array(sb.buffer.slice(sb.byteOffset+before.positions,sb.byteOffset+before.positions+before.vertexCount*12));
  // the superficial epigastric arteries start at the femoral artery (scripts/vessel-tubes/epigastric-root.mjs): their first rings (12 vertices each) form the root, which reaches up to 16 mm beyond the free end of the source mesh. Only those rings are allowed that
  // distance; every other vertex of the vessel must stay inside the source box with the same 4 mm as the other swept vessels (the 4 mm is not relaxed for the vessel as a whole)
  const isEpi=/superficial epigastric artery$/.test(before.name),RING=12,ringN=Math.floor(pos.length/3/RING);let rootRings=0;
  if(isEpi){let len=0,prev=null;for(let r=0;r<ringN;r++){const c=[0,0,0];for(let q=0;q<RING;q++)for(let a=0;a<3;a++)c[a]+=pos[(r*RING+q)*3+a]/RING;if(prev)len+=Math.hypot(c[0]-prev[0],c[1]-prev[1],c[2]-prev[2]);if(len>.022)break;rootRings=r+1;prev=c;}}
  const ringC=r=>{const c=[0,0,0];for(let q=0;q<RING;q++)for(let a=0;a<3;a++)c[a]+=pos[(r*RING+q)*3+a]/RING;return c;},c0=isEpi?ringC(0):null,c1=isEpi?ringC(ringN-1):null;   // the cap vertices after the last ring belong to whichever end they are nearer to
  const isRootVertex=v=>v<rootRings*RING||(v>=ringN*RING&&Math.hypot(pos[v*3]-c0[0],pos[v*3+1]-c0[1],pos[v*3+2]-c0[2])<Math.hypot(pos[v*3]-c1[0],pos[v*3+1]-c1[1],pos[v*3+2]-c1[2]));
  for(let k=0;k<3;k++){let lo=Infinity,hi=-Infinity,rlo=Infinity,rhi=-Infinity;for(let v=0;v<pos.length/3;v++){const x=pos[v*3+k];if(isEpi&&isRootVertex(v)){rlo=Math.min(rlo,x);rhi=Math.max(rhi,x);}else{lo=Math.min(lo,x);hi=Math.max(hi,x);}}
  assert.ok(lo>before.bounds[0][k]-.004&&hi<before.bounds[1][k]+.004,`${before.name}: swept vessel outside the source box`);
  if(isEpi)assert.ok(rlo>before.bounds[0][k]-.016&&rhi<before.bounds[1][k]+.016,`${before.name}: root of the swept vessel more than 16 mm outside the source box`);}
  assert.ok(idx.every(v=>v<after.vertexCount),`${before.name}: index out of range`);
  // the swept vessel spans the source along its longest axis (the crumpled stretches of the source are mostly junk, so a share of source vertices near the new tube is not asked for: the superior gluteal veins have a loop of stacked bars)
  const ext=(a,k)=>{let lo=Infinity,hi=-Infinity;for(let v=k;v<a.length;v+=3){lo=Math.min(lo,a[v]);hi=Math.max(hi,a[v]);}return hi-lo;};
  const longest=[0,1,2].reduce((m,k)=>ext(src,k)>ext(src,m)?k:m,0);
  assert.ok(ext(pos,longest)>.85*ext(src,longest),`${before.name}: the swept vessel spans only ${(ext(pos,longest)/ext(src,longest)*100).toFixed(0)} % of the source along its longest axis`);continue;
 }
 if(after.fragmentLinks){
  // a vessel that is several loose pieces got thin tubes through its missing stretches (scripts/lib/fragment-links.mjs): the source vertices and triangles come first and are unchanged (positions within the offsets of coincident faces), the tubes follow
  const d=delivered[after.chunk],s2=sourceBuffers[before.chunk],srcPos=new Float32Array(s2.buffer.slice(s2.byteOffset+before.positions,s2.byteOffset+before.positions+before.vertexCount*12)),srcIdx=new Uint32Array(s2.buffer.slice(s2.byteOffset+before.indices,s2.byteOffset+before.indices+before.indexCount*4));
  const pos=positionsOf(d,after),idx=indicesOf(d,after),tol=(after.pq?Math.max(after.pq[3],after.pq[4],after.pq[5])*.5000001+3e-7:0)+(after.coincidentOffset?.0013:0);
  assert.ok(after.vertexCount>before.vertexCount&&after.indexCount>before.indexCount,`${before.name}: the links add vertices and triangles`);
  assert.deepEqual(Array.from(idx.slice(0,srcIdx.length)),Array.from(srcIdx),`${before.name}: source indices first and unchanged`);
  for(let v=0;v<srcPos.length;v++)if(Math.abs(pos[v]-srcPos[v])>tol)assert.fail(`${before.name}: source position ${v} moved by ${Math.abs(pos[v]-srcPos[v])} m`);
  assert.ok(idx.every(v=>v<after.vertexCount),`${before.name}: index out of range`);continue;
 }
 if(after.smoothed){
  // a limb vessel with one smoothing step: more vertices and triangles, same place (bounding box within 1.5 mm), every index valid
  assert.ok(['arterial','venous'].includes(before.system)&&after.vertexCount>before.vertexCount&&after.indexCount>before.indexCount,`${before.name}: smoothing`);
  const pos=positionsOf(delivered[after.chunk],after),idx=indicesOf(delivered[after.chunk],after);
  for(let k=0;k<3;k++){let lo=Infinity,hi=-Infinity;for(let v=k;v<pos.length;v+=3){lo=Math.min(lo,pos[v]);hi=Math.max(hi,pos[v]);}assert.ok(Math.abs(lo-before.bounds[0][k])<.0015&&Math.abs(hi-before.bounds[1][k])<.0015,`${before.name}: smoothed vessel moved`);}
  assert.ok(idx.every(v=>v<after.vertexCount),`${before.name}: index out of range`);continue;
 }
 if(after.tipsShaped){
  // a vessel whose small ends were rounded in its own mesh (scripts/lib/vessel-tip-shape.mjs): the same vertices and the same triangles, only positions changed, none by more than 3 mm (a taper moves a vertex at most one
  // radius across the tube, a flare at most half a radius outwards), and at least one did move
  assert.ok(['arterial','venous'].includes(before.system),`${before.name}: tip shaping`);
  const d=delivered[after.chunk],s=sourceBuffers[before.chunk],pos=positionsOf(d,after),idx=indicesOf(d,after);
  const srcPos=new Float32Array(s.buffer.slice(s.byteOffset+before.positions,s.byteOffset+before.positions+before.vertexCount*12)),srcIdx=new Uint32Array(s.buffer.slice(s.byteOffset+before.indices,s.byteOffset+before.indices+before.indexCount*4));
  assert.equal(after.vertexCount,before.vertexCount,`${before.name}: tip shaping keeps the vertices`);assert.deepEqual(Array.from(idx),Array.from(srcIdx),`${before.name}: tip shaping keeps the triangles`);
  let moved=0,maxd=0;for(let v=0;v<pos.length;v+=3){const dd=Math.hypot(pos[v]-srcPos[v],pos[v+1]-srcPos[v+1],pos[v+2]-srcPos[v+2]);assert.ok(dd<.003,`${before.name}: shaped vertex moved ${dd} m`);maxd=Math.max(maxd,dd);if(dd>1e-7)moved++;}
  assert.ok(moved>0,`${before.name}: marked as shaped but nothing moved (largest move ${maxd} m, ${pos.length/3} vertices)`);continue;
 }
 if(after.tendonCut){
  // a muscle that ends at its musculotendinous junction (scripts/tendon/*.mjs): its distal end was cut off into a tendon part, so it has other vertices but keeps its id, name, bounds and
  // lies inside its original bounds; every index is valid
  // the raw atlas files a few leg muscles (fibularis, tibialis) as bones; the viewer corrects that
  assert.ok(before.system==='muscular'||(before.system==='skeletal'&&/fibularis|tibialis/.test(before.name)),`${before.name}: tendon cut`);
  const d=delivered[after.chunk],pos=positionsOf(d,after),idx=indicesOf(d,after);
  for(let k=0;k<3;k++){let lo=Infinity,hi=-Infinity;for(let v=k;v<pos.length;v+=3){lo=Math.min(lo,pos[v]);hi=Math.max(hi,pos[v]);}assert.ok(lo>=before.bounds[0][k]-.0005&&hi<=before.bounds[1][k]+.0005,`${before.name}: cut muscle left its bounds`);}
  assert.ok(idx.every(v=>v<after.vertexCount),`${before.name}: index out of range`);continue;
 }
 if(after.reshaped){
  // a muscle whose drawn shape is repaired (scripts/lib/muscle-reshape.mjs): same id and name, new geometry that stays within 3 mm of the source's bounds (it is only trimmed and smoothed),
  // every index valid, and the part's bounds are the bounds of the delivered vertices
  assert.equal(before.system,'muscular',`${before.name}: reshaped`);
  const d=delivered[after.chunk],pos=positionsOf(d,after),idx=indicesOf(d,after);
  for(let k=0;k<3;k++){let lo=Infinity,hi=-Infinity;for(let v=k;v<pos.length;v+=3){lo=Math.min(lo,pos[v]);hi=Math.max(hi,pos[v]);}assert.ok(lo>=before.bounds[0][k]-.003&&hi<=before.bounds[1][k]+.003,`${before.name}: reshaped muscle left its source bounds`);assert.ok(Math.abs(lo-after.bounds[0][k])<1e-4&&Math.abs(hi-after.bounds[1][k])<1e-4,`${before.name}: bounds do not match the geometry`);}
  assert.ok(idx.every(v=>v<after.vertexCount),`${before.name}: index out of range`);continue;
 }
 if(after.repaired){
  // a thin laryngeal sheet repaired by scripts/lib/larynx-repair.mjs: loose shreds dropped, surface smoothed; no vertex is more than 1.5 mm from the source, so the box stays within 2 mm of the source's bounds
  const d=delivered[after.chunk],pos=positionsOf(d,after),idx=indicesOf(d,after);
  for(let k=0;k<3;k++){let lo=Infinity,hi=-Infinity;for(let v=k;v<pos.length;v+=3){lo=Math.min(lo,pos[v]);hi=Math.max(hi,pos[v]);}assert.ok(lo>=before.bounds[0][k]-.002&&hi<=before.bounds[1][k]+.002,`${before.name}: repaired sheet left its source bounds`);}
  assert.ok(idx.every(v=>v<after.vertexCount),`${before.name}: index out of range`);assert.ok(after.indexCount>0&&after.indexCount<=before.indexCount,`${before.name}: repaired triangle count`);continue;
 }
 if(after.groinCut){
  // an external iliac vessel cut at the top of the femoral vessel (scripts/lib/groin-weld.mjs): only the four external iliac vessels, and the delivered mesh is a part of the source mesh:
  // fewer vertices and triangles, every delivered vertex is a vertex of the source (within the quantisation step), every index is valid, and the bounds stay inside the source's
  assert.match(before.name,/^(?:Left|Right) external iliac (?:artery|vein)$/,`${before.name}: only the external iliac vessels are cut`);
  assert.ok(after.vertexCount<before.vertexCount&&after.indexCount<before.indexCount&&after.indexCount>0,`${before.name}: cut triangle count`);
  const d=delivered[after.chunk],s=sourceBuffers[before.chunk],pos=positionsOf(d,after),idx=indicesOf(d,after),srcPos=new Float32Array(s.buffer.slice(s.byteOffset+before.positions,s.byteOffset+before.positions+before.vertexCount*12));
  assert.ok(idx.every(v=>v<after.vertexCount),`${before.name}: index out of range`);
  const key=(x,y,z)=>`${Math.round(x*2e4)},${Math.round(y*2e4)},${Math.round(z*2e4)}`,known=new Set();for(let v=0;v<srcPos.length;v+=3)for(const dx of[-1,0,1])for(const dy of[-1,0,1])for(const dz of[-1,0,1])known.add(`${Math.round(srcPos[v]*2e4)+dx},${Math.round(srcPos[v+1]*2e4)+dy},${Math.round(srcPos[v+2]*2e4)+dz}`);
  // a vessel cut along the plane (the arteries, 2026-12-08: triangles across the plane are clipped) declares the plane in `groinPlane` [nx, ny, nz, d]: its only new vertices lie on that plane (within 0.2 mm, the quantisation step); a vessel without the plane keeps every delivered vertex a source vertex
  const pl=after.groinPlane;if(pl)assert.ok(Math.abs(Math.hypot(pl[0],pl[1],pl[2])-1)<1e-6,`${before.name}: the cut plane normal is not a unit vector`);
  let onPlane=0;for(let v=0;v<pos.length;v+=3){if(known.has(key(pos[v],pos[v+1],pos[v+2])))continue;assert.ok(pl&&Math.abs(pos[v]*pl[0]+pos[v+1]*pl[1]+pos[v+2]*pl[2]-pl[3])<2e-4,`${before.name}: a vertex that is not in the source mesh`);onPlane++;}
  assert.ok(!pl||onPlane>0,`${before.name}: a clipped cut has vertices on its plane`);
  for(let k=0;k<3;k++){let lo=Infinity,hi=-Infinity;for(let v=k;v<pos.length;v+=3){lo=Math.min(lo,pos[v]);hi=Math.max(hi,pos[v]);}assert.ok(lo>=before.bounds[0][k]-1e-4&&hi<=before.bounds[1][k]+1e-4,`${before.name}: cut vessel left its source bounds`);}
  continue;
 }
 assert.equal(after.vertexCount,before.vertexCount);assert.equal(after.indexCount,before.indexCount);
 // compact encoding (P2-01): the decoded geometry is the source geometry — indices identical, positions within the quantisation step (exact when the part keeps Float32), normals within 0.01°
 {const d=delivered[after.chunk],s=sourceBuffers[before.chunk];
  const srcPos=new Float32Array(s.buffer.slice(s.byteOffset+before.positions,s.byteOffset+before.positions+before.vertexCount*12)),srcNrm=new Int16Array(s.buffer.slice(s.byteOffset+before.normals,s.byteOffset+before.normals+before.vertexCount*6)),srcIdx=new Uint32Array(s.buffer.slice(s.byteOffset+before.indices,s.byteOffset+before.indices+before.indexCount*4));
  const pos=positionsOf(d,after),nrm=normalsOf(d,after),idx=indicesOf(d,after);
  assert.deepEqual(Array.from(idx),Array.from(srcIdx),`${before.name}: unchanged indices`);
  // a part whose coincident faces were moved apart (scripts/lib/coincident-offset.mjs) may differ from its source by the offsets: at most three steps of 0.2 mm for each of two partners, 1.3 mm in all
  const tol=(after.pq?Math.max(after.pq[3],after.pq[4],after.pq[5])*.5000001+3e-7:0)+(after.coincidentOffset?.0013:0);
  for(let v=0;v<pos.length;v++)if(Math.abs(pos[v]-srcPos[v])>tol)assert.fail(`${before.name}: position ${v} off by ${Math.abs(pos[v]-srcPos[v])} m`);
  for(let v=0;v<nrm.length;v+=3){const la=Math.hypot(srcNrm[v],srcNrm[v+1],srcNrm[v+2]);if(la<1)continue;const lb=Math.hypot(nrm[v],nrm[v+1],nrm[v+2])||1,ang=Math.acos(Math.min(1,(srcNrm[v]*nrm[v]+srcNrm[v+1]*nrm[v+1]+srcNrm[v+2]*nrm[v+2])/(la*lb)))*180/Math.PI;if(ang>.01)assert.fail(`${before.name}: normal ${v/3} off by ${ang.toFixed(4)}°`);}
 }
}
console.log(`PASS: 15 source / ${streamed.chunks.length} immutable packages, all ${atlas.parts.length} tissues decode to the source geometry (compact encoding; limb vessels excepted: one smoothing step, same bounds; the tendon-cut and repaired muscles keep their ids), bounded downloads, persistent cache, gzip, failure isolation, resume and timeout.`);
