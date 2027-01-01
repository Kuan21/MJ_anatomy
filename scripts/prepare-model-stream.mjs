// Repackaging of the atlas into small content-addressed packages. Every tissue, vertex, normal and triangle is kept, except that limb vessels get one
// smoothing step (scripts/lib/mesh-smooth.mjs): the source simplification left them as 5- or 6-sided prisms.
// Small content-addressed packages produce an earlier useful frame and allow
// persistent caching without serving stale anatomy after a deployment.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {smoothTube,packedNormals} from './lib/mesh-smooth.mjs';
import {resweepTube} from './lib/vessel-resweep.mjs';
import {buildLegArteryTubes} from './lib/leg-artery-tubes.mjs';
import {buildLegVeinTubes} from './vessel-tubes/leg-vein-tubes.mjs';
import {buildSuperiorEpigastricVeins} from './vessel-tubes/epigastric-vein-tubes.mjs';
import {addEpigastricRoot} from './vessel-tubes/epigastric-root.mjs';
import {buildUpperSingleTubes} from './vessel-tubes/upper-single-tubes.mjs';
import {TriGrid} from './lib/stability-geom.mjs';
import {LARYNX_REPAIR,repairSheet,repairPasses} from './lib/larynx-repair.mjs';
import {quizModule} from './quiz-modules.mjs';
import {planCuts} from './lib/tendon-set.mjs';
import {planTips} from './lib/vessel-tip-plan.mjs';
import {shapeVesselTips,refreshNormals,boundsOf} from './lib/vessel-tip-shape.mjs';
import {tipKey} from './lib/vessel-tip-plan.mjs';
import {groinPlans,cutBeyondPlane} from './lib/groin-weld.mjs';
import {COINCIDENT_PAIRS,offsetCoincident} from './lib/coincident-offset.mjs';
import {LINK_FRAGMENTS,linkFragments} from './lib/fragment-links.mjs';
const {anatomicalRegion}=await quizModule('app/mj-part-regions.ts');
const {encodeOctNormals,quantisePositions}=await quizModule('app/stream-geometry.ts');
let exactParts=0;
/** Limb vessels of a few thousand triangles or fewer: the arm and leg trees, not the aorta or the venae cavae. */
// Some motion data files are fitted to the exact source mesh (vertex count and position hash): a vessel named there must keep its source geometry.
const hashBound=new Set();
for(const f of fs.readdirSync(new URL('../app/biomechanics-v2/',import.meta.url)).filter(f=>f.endsWith('.json'))){
 const data=JSON.parse(fs.readFileSync(new URL('../app/biomechanics-v2/'+f,import.meta.url)));
 for(const [key,entry] of Object.entries(data.parts??{}))if(entry&&typeof entry==='object'&&'positionHash' in entry){hashBound.add(key);if(entry.name)hashBound.add(entry.name);}
}
// Trunk vessels that run in the abdominal and chest wall (epigastric, circumflex iliac, musculophrenic, intercostal, lumbar, thoracoepigastric) are smoothed like the limb vessels: the source left them as 5- and 6-sided prisms, and
// they are the vessels in front of the camera when the abdominal wall is looked at. The aorta and the venae cavae stay as they are (the triangle limit).
const WALL_VESSELS=/epigastric|circumflex iliac|musculophrenic|intercostal|lumbar (?:artery|vein)|thoracoepigastric|subcostal/i;
// The internal iliac vessels and their pelvic tributaries (2026-12-05, user: the internal iliac vein and its tributaries read as blocks): the source left them as 5- and 6-sided prisms too.
const PELVIC_VESSELS=/^(?:Left|Right) (?:internal iliac|inferior gluteal|superior gluteal|internal pudendal|obturator|lateral sacral|iliolumbar) (?:vein|artery)$|^Median sacral vein$/;
// The sigmoid vessels (2026-12-29, bugfix round RG-01): in the pelvic organ view they read as angular rings of 5-sided prisms; they are smoothed like the pelvic vessels.
const SIGMOID_VESSELS=/^Sigmoid (?:artery|vein)$/;
const SMOOTH_MAX_TRIANGLES=3000,smoothed=part=>(part.system==='arterial'||part.system==='venous')&&part.indexCount/3<=SMOOTH_MAX_TRIANGLES&&(['upper-limb','lower-limb'].includes(anatomicalRegion(part))||WALL_VESSELS.test(part.name)||PELVIC_VESSELS.test(part.name)||SIGMOID_VESSELS.test(part.name))&&!hashBound.has(part.id)&&!hashBound.has(part.name);
// The gluteal veins of the pelvis are crumpled in the source (the superior ones are stacks of misaligned bars, the inferior ones carry a few huge flat triangles): smoothing only rounds the mess, so they are swept again along their own centre line.
// lower-limb arteries rebuilt as continuous tubes along their centreline (scripts/lib/leg-artery-tubes.mjs): the part keeps its id and name, only its surface is replaced
const legTubes=buildLegArteryTubes();let legTubeParts=0;
// lower-limb veins rebuilt the same way, each along the centreline of its own atlas mesh (scripts/vessel-tubes/leg-vein-tubes.mjs); kept apart from legTubes: work/leg-artery-paths.json (an input of the paokao step) lists only the leg arteries
const legVeinTubes=buildLegVeinTubes();
// the superior epigastric veins: the atlas holds copies of the superficial epigastric veins under this name; they become tubes along the superior epigastric arteries (scripts/vessel-tubes/epigastric-vein-tubes.mjs)
const upperTrunkTubes=buildUpperSingleTubes();   // upper-limb arteries (ids in scripts/vessel-tubes/upper-artery-ids.json) and the palmar arches: one continuous tube each (see scripts/vessel-tubes/upper-single-tubes.mjs)
const epiVeinTubes=buildSuperiorEpigastricVeins();   // kept apart from legTubes: work/leg-artery-paths.json (an input of the paokao step) lists only the leg tubes
const RESWEEP_VESSELS=/^(?:Left|Right) (?:(?:superior|inferior) gluteal|internal pudendal) vein$|^(?:Left|Right) superficial epigastric artery$/;let resweptParts=0;const resweepEnds={},resweepTapers={};
const unshaped=[],roundedTips=[];let repairedLarynx=0,smoothedParts=0,triangles=0,shapedTapers=0,shapedFlares=0;const skippedParts=[];
const dir=new URL('../public/models/',import.meta.url),out=new URL('stream/',dir);
fs.mkdirSync(out,{recursive:true});
const atlas=JSON.parse(fs.readFileSync(new URL('atlas.json',dir)));
const originals=atlas.chunks.map(c=>fs.readFileSync(new URL('../'+c.url.replace(/^\//,''),dir)));
// Tendons cut off their muscle (scripts/tendon/*.mjs): the muscle part keeps its id and name but ends at the musculotendinous junction; the tendon part is added by prepare-paokao.
// The muscle part keeps its original bounds (the motion binding fits the whole muscle, see app/biomechanics-v2/tendon-bindings.json).
const {finals:bellies}=planCuts(atlas.parts,part=>{const b=originals[part.chunk];return{positions:new Float32Array(b.buffer.slice(b.byteOffset+part.positions,b.byteOffset+part.positions+part.vertexCount*12)),indices:new Uint32Array(b.buffer.slice(b.byteOffset+part.indices,b.byteOffset+part.indices+part.indexCount*4))};});
let cutMuscles=0,reshapedMuscles=0;
// Small vessels end in a rounded, gradually narrowing tip and widen where a small branch leaves a larger vessel (scripts/lib/vessel-tip-shape.mjs): vertex positions of the vessel's own mesh only.
const tipPlan=process.env.MJ_NO_TIP_SHAPE?{tapers:[],flares:[],buried:[],keep:new Set()}:await planTips(),tapersBy=new Map(),flaresBy=new Map();
for(const t of tipPlan.tapers)(tapersBy.get(t.id)??tapersBy.set(t.id,[]).get(t.id)).push(t);
for(const t of tipPlan.flares)(flaresBy.get(t.id)??flaresBy.set(t.id,[]).get(t.id)).push(t);
// The external iliac vessels run on past the top of the femoral vessels (scripts/lib/groin-weld.mjs): the part beyond the femoral top is cut off here, scripts/prepare-vessel-ends.mjs joins the cut end to the femoral vessel.
const rawGeometry=id=>{const part=atlas.parts.find(q=>q.id===id),b=originals[part.chunk];return{positions:new Float32Array(b.buffer.slice(b.byteOffset+part.positions,b.byteOffset+part.positions+part.vertexCount*12)),indices:new Uint32Array(b.buffer.slice(b.byteOffset+part.indices,b.byteOffset+part.indices+part.indexCount*4))};};
const groinBy=new Map((process.env.MJ_NO_GROIN?[]:groinPlans(atlas.parts.filter(q=>q.system==='arterial'||q.system==='venous').map(q=>({id:q.id,name:q.name})),rawGeometry)).filter(q=>q.status==='ok').map(q=>[q.iId,q]));
// A superior gluteal vein is anchored at the point where it meets the internal iliac vein of its side (the source mesh is a loop of stacked bars whose far arm leads nowhere): the middle of the closest pair of vertices, when they are within 4 mm.
// The pelvic bones: a swept vessel never goes into them (the source mesh of the inferior gluteal and sacral region does, by up to 3 mm, and the stability check counts that): a vertex of the new tube that lies inside a bone is moved just outside its face.
const resweepBones=new TriGrid(.008);for(const q of atlas.parts.filter(x=>x.system==='skeletal'&&/^(?:(?:Left|Right) hip bone|Sacrum|Coccyx)$/.test(x.name))){const g=rawGeometry(q.id);resweepBones.add(q.id,g.positions,g.indices);}
const resweepArmBones=new TriGrid(.008);for(const q of atlas.parts.filter(x=>x.system==='skeletal'&&anatomicalRegion(x)==='upper-limb')){const g=rawGeometry(q.id);resweepArmBones.add(q.id,g.positions,g.indices);}   // the bones of the arm and hand: the upper-limb arteries rebuilt as tubes never go into them
const pushOutOfBone=(pos,grid=resweepBones)=>{let moved=0;for(let i=0;i<pos.length;i+=3){const h=grid.nearest(pos[i],pos[i+1],pos[i+2],.006);if(!h)continue;if((pos[i]-h.qx)*h.nx+(pos[i+1]-h.qy)*h.ny+(pos[i+2]-h.qz)*h.nz>=0)continue;pos[i]=h.qx+h.nx*.0003;pos[i+1]=h.qy+h.ny*.0003;pos[i+2]=h.qz+h.nz*.0003;moved++;}return moved;};
const resweepAnchors=new Map();
for(const part of atlas.parts.filter(q=>/^(?:Left|Right) superior gluteal vein$/.test(q.name))){
 const f=rawGeometry(part.id).positions,side=part.name.split(' ')[0];let best=Infinity,anchor=null;
 for(const q of atlas.parts.filter(x=>x.name===`${side} internal iliac vein`)){const m=rawGeometry(q.id).positions;for(let i=0;i<f.length;i+=3)for(let k=0;k<m.length;k+=3){const d=Math.hypot(f[i]-m[k],f[i+1]-m[k+1],f[i+2]-m[k+2]);if(d<best){best=d;anchor=[(f[i]+m[k])/2,(f[i+1]+m[k+1])/2,(f[i+2]+m[k+2])/2];}}}
 if(best<=.004)resweepAnchors.set(part.id,anchor);
}
let groinCut=0;
const chunks=[];let slices=[],bytes=0;
const append=data=>{const padding=(4-bytes%4)%4;if(padding){slices.push(Buffer.alloc(padding));bytes+=padding;}const start=bytes;slices.push(data);bytes+=data.length;return start;};
const flush=()=>{
 if(!bytes)return;
 const data=Buffer.concat(slices),hash=createHash('sha256').update(data).digest('hex').slice(0,20),name=`body-${hash}.bin`,gzip=gzipSync(data,{level:9});
 fs.writeFileSync(new URL(name,out),data);fs.writeFileSync(new URL(name+'.gz',out),gzip);
 chunks.push({url:'/models/stream/'+name,gzip:'/models/stream/'+name+'.gz',bytes:data.length,gzipBytes:gzip.length});slices=[];bytes=0;
};
// surfaces drawn twice by two source meshes (coincident faces, scripts/lib/coincident-offset.mjs): the vertices on them move a fifth of a millimetre inward, pair by pair in the listed order (against the other mesh as it is by then)
// and vessels that are several loose pieces get a thin tube through each missing stretch (scripts/lib/fragment-links.mjs), before the surfaces are compared
const srcLoc=new Map(atlas.parts.filter(q=>LINK_FRAGMENTS.has(q.id)||COINCIDENT_PAIRS.some(([a,o])=>o===q.id||a===q.id)).map(q=>[q.id,{chunk:q.chunk,positions:q.positions,indices:q.indices,normals:q.normals,vertexCount:q.vertexCount,indexCount:q.indexCount,name:q.name}]));
const meshNow=new Map(),rawMesh=id=>{const op=srcLoc.get(id),os=originals[op.chunk];return{positions:new Float32Array(os.buffer.slice(os.byteOffset+op.positions,os.byteOffset+op.positions+op.vertexCount*12)),indices:new Uint32Array(os.buffer.slice(os.byteOffset+op.indices,os.byteOffset+op.indices+op.indexCount*4)),normals:new Int16Array(os.buffer.slice(os.byteOffset+op.normals,os.byteOffset+op.normals+op.vertexCount*6))};},sourceMesh=id=>meshNow.get(id)??rawMesh(id);
for(const id of LINK_FRAGMENTS){
 if(!srcLoc.has(id)||hashBound.has(id)||hashBound.has(srcLoc.get(id).name)){console.log(`Fragment links: ${id} left as it is`);continue;}
 const m=rawMesh(id),l=linkFragments(m.positions,m.indices);if(!l)continue;if(l.skipped){console.log(`Fragment links: ${id} left as it is (gaps ${l.skipped.join(', ')} mm: a straight tube over more than 30 mm would cross tissue)`);continue;}
 const positions=new Float32Array(m.positions.length+l.positions.length),indices=new Uint32Array(m.indices.length+l.indices.length),normals=new Int16Array(m.normals.length+l.positions.length);
 positions.set(m.positions);positions.set(l.positions,m.positions.length);indices.set(m.indices);const base=m.positions.length/3;for(let i=0;i<l.indices.length;i++)indices[m.indices.length+i]=l.indices[i]+base;
 normals.set(m.normals);normals.set(packedNormals(l.positions,l.indices),m.normals.length);
 meshNow.set(id,{positions,indices,normals});console.log(`Fragment links: ${id} ${l.links} tube(s), ${l.indices.length/3} triangles`);
}
for(const [mine,other] of COINCIDENT_PAIRS){
 if(!srcLoc.has(mine)||!srcLoc.has(other)||hashBound.has(mine)||hashBound.has(srcLoc.get(mine).name)){console.log(`Coincident faces: ${mine} left as it is`);continue;}
 const a=sourceMesh(mine),b=sourceMesh(other),r=offsetCoincident(a.positions,a.indices,b.positions,b.indices);meshNow.set(mine,{...a,positions:r.positions,offset:true});console.log(`Coincident faces: ${mine} ${r.moved} vertices moved inward against ${other}`);
}
for(const part of atlas.parts){
 const source=originals[part.chunk];let positions=source.subarray(part.positions,part.positions+part.vertexCount*12),normals=source.subarray(part.normals,part.normals+part.vertexCount*6),indices=source.subarray(part.indices,part.indices+part.indexCount*4);
 const belly=bellies.get(part.id);
 if(groinBy.has(part.id)&&!belly){
  const plan=groinBy.get(part.id),f32=new Float32Array(positions.buffer.slice(positions.byteOffset,positions.byteOffset+positions.length)),u32=new Uint32Array(indices.buffer.slice(indices.byteOffset,indices.byteOffset+indices.length)),n16=new Int16Array(normals.buffer.slice(normals.byteOffset,normals.byteOffset+normals.length));
  const c=cutBeyondPlane(f32,u32,n16,plan.plane.n,plan.plane.d,3,plan.plane.clip);
  positions=Buffer.from(c.positions.buffer);normals=Buffer.from(c.normals.buffer);indices=Buffer.from(c.indices.buffer);part.vertexCount=c.positions.length/3;part.indexCount=c.indices.length;part.bounds=boundsOf(c.positions);part.groinCut=true;if(plan.plane.clip)part.groinPlane=[...plan.plane.n,plan.plane.d];groinCut++;
 }
 if(belly){positions=Buffer.from(belly.positions.buffer,belly.positions.byteOffset,belly.positions.byteLength);normals=Buffer.from(belly.normals.buffer,belly.normals.byteOffset,belly.normals.byteLength);indices=Buffer.from(belly.indices.buffer,belly.indices.byteOffset,belly.indices.byteLength);part.vertexCount=belly.positions.length/3;part.indexCount=belly.indices.length;if(belly.bounds){part.bounds=belly.bounds;part.reshaped=true;reshapedMuscles++;}else{part.tendonCut=true;cutMuscles++;}}
 else if(LARYNX_REPAIR.has(part.id)&&!hashBound.has(part.id)&&!hashBound.has(part.name)){
  // thin laryngeal sheets: loose shreds dropped, crumpled surface smoothed (scripts/lib/larynx-repair.mjs)
  const f32=new Float32Array(positions.buffer.slice(positions.byteOffset,positions.byteOffset+positions.length)),u32=new Uint32Array(indices.buffer.slice(indices.byteOffset,indices.byteOffset+indices.length));
  const r=repairSheet(f32,u32,{passes:repairPasses(part.id)});
  positions=Buffer.from(r.positions.buffer);normals=Buffer.from(r.normals.buffer);indices=Buffer.from(r.indices.buffer);part.vertexCount=r.positions.length/3;part.indexCount=r.indices.length;part.repaired=true;repairedLarynx++;
 }
 else if(legTubes.has(part.id)||legVeinTubes.has(part.id)||epiVeinTubes.has(part.id)||(upperTrunkTubes.has(part.id)&&!hashBound.has(part.id)&&!hashBound.has(part.name))){
  const t=legTubes.get(part.id)??legVeinTubes.get(part.id)??epiVeinTubes.get(part.id)??upperTrunkTubes.get(part.id);   // the arm tubes are lifted off the bones along their centre line (scripts/vessel-tubes/upper-single-tubes.mjs), so they stay round
  positions=Buffer.from(t.positions.buffer);normals=Buffer.from(packedNormals(t.positions,t.indices).buffer);indices=Buffer.from(t.indices.buffer);part.vertexCount=t.positions.length/3;part.indexCount=t.indices.length;part.bounds=boundsOf(t.positions);part.smoothed=true;part.resweep=true;part.legTube=true;delete part.groinCut;delete part.groinPlane;smoothedParts++;legTubeParts++;resweepEnds[part.id]={ends:t.ends??(t.paths??[t.path]).flatMap(q=>[q[0],q[q.length-1]]),path:t.path,leg:t.leg!==false,tol:.0045};
 }
 else if(smoothed(part)&&RESWEEP_VESSELS.test(part.name)&&(()=>{
  const f32=new Float32Array(positions.buffer.slice(positions.byteOffset,positions.byteOffset+positions.length)),u32=new Uint32Array(indices.buffer.slice(indices.byteOffset,indices.byteOffset+indices.length));
  // the free tips the plan found at the ends of this vessel (a small end thins out into the tissue) are made in the new tube: the plan was made on the source mesh, whose ends lie a millimetre or two from the ends of the tube
  const anchor=resweepAnchors.get(part.id)??null;
  const pre=resweepTube(f32,u32,{sides:/epigastric/.test(part.name)?12:10,capScale:/inferior/i.test(part.name)?10:1.5,radiusPercentile:/inferior/i.test(part.name)?.75:.15,anchor});if(!pre)return false;
  const ends=[pre.path[0],pre.path.at(-1)],taper={};for(const t of tapersBy.get(part.id)??[]){const d=ends.map(e=>Math.hypot(t.center[0]-e[0],t.center[1]-e[1],t.center[2]-e[2])),k=d[0]<d[1]?0:1;if(d[k]<.006)taper[k===0?'start':'end']=Math.max(taper[k===0?'start':'end']??0,Math.min(.008,Math.max(.003,t.length)));}
  const r=Object.keys(taper).length?resweepTube(f32,u32,{sides:/epigastric/.test(part.name)?12:10,capScale:/inferior/i.test(part.name)?10:1.5,radiusPercentile:/inferior/i.test(part.name)?.75:.15,taper,anchor}):pre;resweepTapers[part.id]=taper;
  if(/superficial epigastric artery$/.test(part.name)){const fem=[...legTubes.values()].find(x=>x.name===part.name.replace(/superficial epigastric artery$/,'femoral artery'));const rooted=fem&&addEpigastricRoot(r,fem.path,fem.positions);if(rooted){r.positions=rooted.positions;r.indices=rooted.indices;r.path=rooted.path}}
  pushOutOfBone(r.positions);positions=Buffer.from(r.positions.buffer);normals=Buffer.from(packedNormals(r.positions,r.indices).buffer);indices=Buffer.from(r.indices.buffer);part.vertexCount=r.positions.length/3;part.indexCount=r.indices.length;part.bounds=boundsOf(r.positions);part.smoothed=true;part.resweep=true;smoothedParts++;resweptParts++;resweepEnds[part.id]={ends:[r.path[0],r.path.at(-1)],path:r.path};return true;
 })()){/* swept again */}
 else if(smoothed(part)){
  const f32=new Float32Array(positions.buffer.slice(positions.byteOffset,positions.byteOffset+positions.length)),u32=new Uint32Array(indices.buffer.slice(indices.byteOffset,indices.byteOffset+indices.length));
  const m=smoothTube(f32,u32);
  // a vessel whose surface the step would move by more than 1.5 mm (odd or non-manifold source) stays as it is
  let drift=0;for(let k=0;k<3;k++){let lo=Infinity,hi=-Infinity;for(let v=k;v<m.positions.length;v+=3){lo=Math.min(lo,m.positions[v]);hi=Math.max(hi,m.positions[v]);}drift=Math.max(drift,Math.abs(lo-part.bounds[0][k]),Math.abs(hi-part.bounds[1][k]));}
  if(drift<.0015){positions=Buffer.from(m.positions.buffer);normals=Buffer.from(m.normals.buffer);indices=Buffer.from(m.indices.buffer);part.vertexCount=m.positions.length/3;part.indexCount=m.indices.length;part.smoothed=true;smoothedParts++;}
  else skippedParts.push(part.name);
 }
 // an external iliac vessel cut at the top of the femoral vessel (groinCut) has a mesh of its own (other vertices than the source): its ends keep the old cone, as before the abdomen and pelvis ends were rounded
 if(part.groinCut)for(const t of [...(tapersBy.get(part.id)??[]),...(flaresBy.get(part.id)??[])])unshaped.push(tipKey(t.row));
 else if(!part.resweep&&(tapersBy.has(part.id)||flaresBy.has(part.id))&&(part.system==='arterial'||part.system==='venous')&&!hashBound.has(part.id)&&!hashBound.has(part.name)){
  const f32=new Float32Array(positions.buffer.slice(positions.byteOffset,positions.byteOffset+positions.length)),u32=new Uint32Array(indices.buffer.slice(indices.byteOffset,indices.byteOffset+indices.length));
  const moved=shapeVesselTips(f32,tapersBy.get(part.id),flaresBy.get(part.id),u32);
  if(!moved.size)for(const t of tapersBy.get(part.id)??[])unshaped.push(tipKey(t.row));
  if(moved.size){
   const n16=new Int16Array(normals.buffer.slice(normals.byteOffset,normals.byteOffset+normals.length));refreshNormals(f32,u32,moved,n16);
   positions=Buffer.from(f32.buffer);normals=Buffer.from(n16.buffer);part.bounds=boundsOf(f32);part.tipsShaped=true;shapedTapers+=moved.applied.tapers;for(const t of moved.applied.done)roundedTips.push([t.id,t.row.at]);for(const t of moved.applied.missed)unshaped.push(tipKey(t.row));shapedFlares+=moved.applied.flares;
  }
 }
 if(meshNow.has(part.id)){const r=meshNow.get(part.id);positions=Buffer.from(r.positions.buffer);indices=Buffer.from(r.indices.buffer);normals=Buffer.from(r.normals.buffer);part.vertexCount=r.positions.length/3;part.indexCount=r.indices.length;part.bounds=boundsOf(r.positions);if(r.offset)part.coincidentOffset=true;if(r.indices.length>srcLoc.get(part.id).indexCount)part.fragmentLinks=true;}
 triangles+=part.indexCount/3;
 // Bug Audit P2-01, compact encoding (decoded by app/stream-geometry.ts and scripts/lib/stream-geometry.mjs):
 // indices as Uint16 (every part has at most 65 535 vertices), normals as octahedral Int16 pairs, positions quantised to Uint16 on the part's box
 // (6 µm at most). A part whose motion data is fitted to the exact source positions (positionHash) keeps Float32 positions.
 if(part.vertexCount<=65535){const u32=new Uint32Array(indices.buffer.slice(indices.byteOffset,indices.byteOffset+indices.length));indices=Buffer.from(Uint16Array.from(u32).buffer);part.u16=true;}else delete part.u16;
 {const n16=new Int16Array(normals.buffer.slice(normals.byteOffset,normals.byteOffset+normals.length));normals=Buffer.from(encodeOctNormals(n16,part.vertexCount).buffer);part.n2=true;}
 if(!hashBound.has(part.id)&&!hashBound.has(part.name)){const f32=new Float32Array(positions.buffer.slice(positions.byteOffset,positions.byteOffset+positions.length));const {q,pq}=quantisePositions(f32,part.vertexCount);positions=Buffer.from(q.buffer);part.pq=pq;}else{delete part.pq;exactParts++;}
 if(bytes&&bytes+positions.length+normals.length+indices.length>750000)flush();
 part.chunk=chunks.length;part.positions=append(positions);part.normals=append(normals);part.indices=append(indices);
}
flush();atlas.chunks=chunks;atlas.triangles=triangles;atlas.smoothedVessels=smoothedParts;atlas.shapedVesselTips={tapers:shapedTapers,flares:shapedFlares,plannedTapers:tipPlan.tapers.length,plannedFlares:tipPlan.flares.length,notEnds:tipPlan.buried.length,unshaped};
const manifest=Buffer.from(JSON.stringify(atlas));
fs.writeFileSync(new URL('atlas-stream.json',dir),manifest);fs.writeFileSync(new URL('atlas-stream.json.gz',dir),gzipSync(manifest,{level:9}));
if(skippedParts.length)console.log(`Left unsmoothed (surface would move more than 1.5 mm): ${skippedParts.join(', ')}`);
console.log(`${cutMuscles} muscle parts end at their musculotendinous junction (tendon parts are added by prepare-paokao); ${reshapedMuscles} muscle parts have a repaired shape (scripts/lib/muscle-reshape.mjs).`);
console.log(`${repairedLarynx} laryngeal sheets repaired (scripts/lib/larynx-repair.mjs).`);
console.log(`${exactParts} parts keep exact Float32 positions (motion data fitted to the source mesh).`);
{ // ends that are rounded in their own mesh, and candidates that are no end at all: the adjacent-segment analysis (scripts/lib/vessel-segments.mjs) leaves them out like the tapered cones it used to skip
 const grouped={};for(const [id,at] of [...roundedTips,...tipPlan.buried.map(b=>[b.id,b.row.at])])(grouped[id]??=[]).push(at.map(v=>+v.toFixed(5)));
 fs.mkdirSync(new URL('../work/',import.meta.url),{recursive:true});fs.writeFileSync(new URL('../work/resweep-ends.json',import.meta.url),JSON.stringify(resweepEnds));fs.writeFileSync(new URL('../work/leg-artery-paths.json',import.meta.url),JSON.stringify(Object.fromEntries([...legTubes.values()].filter(t=>t.vesselId==='femoral-artery').map(t=>[`${t.vesselId}|${t.side}`,t.path.map(q=>q.map(x=>Math.round(x*1e6)/1e6))]))));fs.writeFileSync(new URL('../work/vessel-tip-plan.json',import.meta.url),JSON.stringify(grouped));
}
console.log(`Groin: ${groinCut} external iliac vessels cut at the top of the femoral vessel (${[...groinBy.values()].map(q=>q.iName+' '+q.removedTriangles+' triangles').join(', ')}).`);
console.log(`Vessel tips shaped in their own meshes: ${shapedTapers}/${tipPlan.tapers.length} tapers, ${shapedFlares}/${tipPlan.flares.length} junction flares (applied/planned); ${tipPlan.buried.length} candidate ends are not ends (the vessel carries on past them: no cone, no taper); ${unshaped.length} taper(s) found no wall to narrow and keep the old end.`);
console.log(`Prepared ${chunks.length} immutable packages; ${atlas.parts.length} tissues (${smoothedParts} limb vessels smoothed, ${triangles} triangles), ${(chunks.reduce((sum,c)=>sum+c.gzipBytes,0)/1e6).toFixed(1)} MB compressed.`);
