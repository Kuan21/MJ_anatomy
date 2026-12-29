// Decode the original, licensed nerve meshes at build time, not in Safari.
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {Matrix4,Quaternion,Vector3} from 'three';
import {fileURLToPath} from 'node:url';
import {buildSchematics} from './lib/nerve-schematics.mjs';
import {correctNerve} from './lib/nerve-corrections.mjs';
import {clearBones} from './lib/nerve-bone-clearance.mjs';
import {splitNerve} from './lib/nerve-split.mjs';
import {trimNerve} from './lib/nerve-trim.mjs';
const root=new URL('../',import.meta.url),out=new URL('public/models/stream/',root);
fs.mkdirSync(out,{recursive:true});fs.mkdirSync(new URL('.sites-runtime/',root),{recursive:true});
fs.copyFileSync(new URL('public/draco/draco_wasm_wrapper.js',root),new URL('.sites-runtime/nerve-draco.cjs',root));
const draco=await createRequire(import.meta.url)(new URL('.sites-runtime/nerve-draco.cjs',root).pathname)({wasmBinary:fs.readFileSync(new URL('public/draco/draco_decoder.wasm',root))});
const bytes=fs.readFileSync(new URL('public/models/nervous.glb',root)),n=bytes.readUInt32LE(12),gltf=JSON.parse(bytes.subarray(20,20+n)),bin=bytes.subarray(28+n);
const blocked=new Set(JSON.parse(fs.readFileSync(new URL('app/biomechanics-v2/blocked-overlay-meshes.json',root))).names);
const bindings={...JSON.parse(fs.readFileSync(new URL('app/biomechanics-v2/nerve-bindings.json',root))),...JSON.parse(fs.readFileSync(new URL('app/biomechanics-v2/body-nerve-bindings.json',root)))};
const parents=new Map(),world=[];gltf.nodes.forEach((node,i)=>(node.children??[]).forEach(c=>parents.set(c,i)));
function matrix(i){if(world[i])return world[i];const node=gltf.nodes[i],m=node.matrix?new Matrix4().fromArray(node.matrix):new Matrix4().compose(new Vector3(...(node.translation??[0,0,0])),new Quaternion(...(node.rotation??[0,0,0,1])),new Vector3(...(node.scale??[1,1,1])));return world[i]=parents.has(i)?matrix(parents.get(i)).clone().multiply(m):m;}
const cleared=[],chunks=[],branches=[];let records=[],buffers=[],size=0,total=0;
function flush(){if(!records.length)return;const raw=Buffer.concat(buffers),hash=createHash('sha256').update(raw).digest('hex').slice(0,20),url=`/models/stream/nerves-${hash}.bin.gz`;fs.writeFileSync(new URL('public'+url,root),gzipSync(raw));chunks.push({url,bytes:raw.length,meshes:records});records=[];buffers=[];size=0;}
for(const [i,node] of gltf.nodes.entries()){
 if(node.mesh===undefined)continue;
 const ancestry=[];for(let p=parents.get(i);p!==undefined;p=parents.get(p))ancestry.push(gltf.nodes[p].name??'');
 const name=node.name??'',fullName=[name,...ancestry].join(' '),spinal=/spinal cord|medulla spinalis/i.test(fullName);
 if(blocked.has(name))continue;
 if(!bindings[name]&&!spinal&&!/nerve|ganglion|ganglia|plexus|ramus|rami|sympathetic trunk/i.test(name))continue;
 if(ancestry.some(s=>/central nervous system/i.test(s))&&!spinal)continue;
 for(const primitive of gltf.meshes[node.mesh].primitives){
  const ext=primitive.extensions.KHR_draco_mesh_compression,view=gltf.bufferViews[ext.bufferView],decoder=new draco.Decoder(),buffer=new draco.DecoderBuffer(),mesh=new draco.Mesh();
  const data=bin.subarray(view.byteOffset??0,(view.byteOffset??0)+view.byteLength);buffer.Init(data,data.length);
  const status=decoder.DecodeBufferToMesh(buffer,mesh);if(!status.ok())throw Error(name+': '+status.error_msg());
  const values=new draco.DracoFloat32Array(),attribute=decoder.GetAttributeByUniqueId(mesh,ext.attributes.POSITION);
  decoder.GetAttributeFloatForAllPoints(mesh,attribute,values);
  let positions=new Float32Array(mesh.num_points()*3);const v=new Vector3();
  for(let k=0;k<mesh.num_points();k++){v.set(values.GetValue(k*3),values.GetValue(k*3+1),values.GetValue(k*3+2)).applyMatrix4(matrix(i));positions.set(v.toArray(),k*3);}
  let indices=new Uint32Array(mesh.num_faces()*3);const face=new draco.DracoInt32Array();
  for(let k=0;k<mesh.num_faces();k++){decoder.GetFaceFromMesh(mesh,k,face);for(let j=0;j<3;j++)indices[k*3+j]=face.GetValue(j);}
  correctNerve(name,positions,indices);
  {const c=clearBones(positions,indices);if(c.inside)cleared.push({name,...c});}
  // the pudendal nerve ends where it divides (scripts/lib/nerve-trim.mjs): its terminal branches are built as their own structures
  {const t=trimNerve(name,positions,indices);if(t){positions=t.positions;indices=t.indices;}}
  // a nerve whose named branches are drawn in its own mesh (the facial nerve) keeps the trunk here; each branch becomes its own mesh at the end of the stream,
  // so the index of every other mesh stays as it was (scripts/lib/nerve-split.mjs)
  let positionsOut=positions,indicesOut=indices;
  {const sp=splitNerve(name,positions,indices);if(sp){const trunk=sp.pieces.find(p=>p.trunk);positionsOut=trunk.positions;indicesOut=trunk.indices;for(const p of sp.pieces)if(!p.trunk)branches.push({...p,ancestry:[name,...ancestry].join(' ')});}}
  if(size+positionsOut.byteLength+indicesOut.byteLength>384*1024)flush();
  records.push({name,ancestry:ancestry.join(' '),positions:size,vertexCount:positionsOut.length/3,indices:size+positionsOut.byteLength,indexCount:indicesOut.length});
  buffers.push(Buffer.from(positionsOut.buffer,positionsOut.byteOffset,positionsOut.byteLength),Buffer.from(indicesOut.buffer,indicesOut.byteOffset,indicesOut.byteLength));size+=positionsOut.byteLength+indicesOut.byteLength;total++;
  for(const object of [face,values,mesh,decoder,buffer])draco.destroy(object);
 }
}
// Schematic tubes for the suboccipital / posterior cervical nerves and veins that neither BodyParts3D nor Z-Anatomy contains.
flush();
for(const t of buildSchematics(fileURLToPath(root))){
 if(size+t.positions.byteLength+t.indices.byteLength>384*1024)flush();
 records.push({name:t.name,ancestry:'Schematic model',positions:size,vertexCount:t.positions.length/3,indices:size+t.positions.byteLength,indexCount:t.indices.length,schematic:true});
 buffers.push(Buffer.from(t.positions.buffer),Buffer.from(t.indices.buffer));size+=t.positions.byteLength+t.indices.byteLength;total++;
}
// the branches split off an atlas mesh, after everything else (see above)
for(const b of branches){
 if(size+b.positions.byteLength+b.indices.byteLength>384*1024)flush();
 records.push({name:b.name,ancestry:b.ancestry,positions:size,vertexCount:b.positions.length/3,indices:size+b.positions.byteLength,indexCount:b.indices.length,splitFrom:b.ancestry.split(' ')[0]});
 buffers.push(Buffer.from(b.positions.buffer),Buffer.from(b.indices.buffer));size+=b.positions.byteLength+b.indices.byteLength;total++;
}
flush();
fs.writeFileSync(new URL('public/models/nerve-stream.json',root),JSON.stringify({source:'nervous.glb',sourceSha256:createHash('sha256').update(bytes).digest('hex'),meshCount:total,chunks}));
if(process.env.NERVE_CLEARANCE_REPORT)for(const c of cleared)console.log(`  clearance ${c.name}: ${c.inside} vertices were inside a bone, largest move ${c.moved.toFixed(1)} mm, still inside ${c.left}`);
console.log(`Nerve clearance: ${cleared.length} nerve meshes moved out of bones (${cleared.reduce((a,c)=>a+c.inside,0)} vertices, ${cleared.reduce((a,c)=>a+c.left,0)} still inside).`);
console.log(`Nerve stream: ${total} original meshes in ${chunks.length} independently retriable packages (${branches.length} branches split off their atlas mesh: ${branches.map(b=>b.name).join(', ')})`);
