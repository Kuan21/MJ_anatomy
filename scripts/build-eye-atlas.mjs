// Builds the eye detail atlas package: one left orbit assembled from two CC BY 4.0 sources.
//   orbit   extraocular muscles, eyelid plates, lacrimal apparatus, nerves, ophthalmic artery, visual pathway and orbital bones,
//           from the packaged BodyParts3D atlas (public/models/atlas.json); unchanged except where they meet the globe (see "fit" below);
//   globe   the 23 layered structures of the Human Reference Atlas left eye (Visible Human male), simplified and registered onto
//           the BodyParts3D eyeball: same optical axis, same axial length, optic disc on the nasal side.
// Output: public/models/eye/eye-atlas.json and eye-atlas.bin.gz (Float32 positions, Int16 normals, Uint32 indices per part).
// The globe source is not kept in the repository (27 MB). Pass its path, or let the script download the pinned release:
//   node scripts/build-eye-atlas.mjs [path/to/3d-vh-m-eye-l.glb]
import fs from 'node:fs';
import crypto from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {MeshoptSimplifier} from 'meshoptimizer';
await MeshoptSimplifier.ready;

const GLOBE_URL='https://cdn.humanatlas.io/digital-objects/ref-organ/eye-male-left/v1.3/assets/3d-vh-m-eye-l.glb';
const GLOBE_SHA256='a918173575ed1b6dbf3d90344a144940b7f055590f40e119de0ad43abee50c64';
const models=new URL('../public/models/',import.meta.url),out=new URL('eye/',models);
const atlas=JSON.parse(fs.readFileSync(new URL('atlas.json',models)));

const ORBIT_IDS=[
 // extraocular muscles and their fascia
 'FJ1323','FJ1295','FJ1308','FJ1304','FJ1322','FJ1294','FJ1306','FJ1329','FJ1291','FJ1284','FJ1292',
 // eyelids and lacrimal apparatus
 'FJ1324','FJ1328','FJ1299','FJ1301','FJ1298','FJ1309','FJ1302',
 // orbital nerves
 'FJ1321','FJ1293','FJ1330','FJ1312','FJ1290','FJ1325','FJ1326','FJ1300','FJ1310','FJ1311','FJ1288','FJ1318','FJ1319','FJ1296','FJ1283','FJ1315',
 // ophthalmic artery
 'FJ1695M',
 // visual pathway
 'FJ1313','FJ1771','FJ1773','FJ1766','FJ1735','FJ1779',
 // bony orbit
 'FJ3200','FJ3287','FJ3269','FJ3265','FJ3199','FJ3394','FJ3273',
];
// Pieces of one structure that the source splits: packaged as a single selectable part under the first id.
const MERGE={FJ1771:['FJ1818']};// optic chiasm, left and right halves
// BodyParts3D eyeball: only used to place the detailed globe.
const BODY_SCLERA='FJ1317',BODY_CORNEA='FJ1289';

const chunks=new Map();
const chunk=i=>{if(!chunks.has(i))chunks.set(i,fs.readFileSync(new URL(atlas.chunks[i].url.split('/').pop(),models)));return chunks.get(i);};
const bodyPart=id=>{const p=atlas.parts.find(x=>x.id===id);if(!p)throw new Error('Missing atlas part '+id);return p;};
const segments=[],parts=[];let offset=0;
const push=array=>{const at=offset,b=Buffer.from(array.buffer,array.byteOffset,array.byteLength);segments.push(b);offset+=b.length;const pad=(4-offset%4)%4;if(pad){segments.push(Buffer.alloc(pad));offset+=pad;}return at;};
const boundsOf=pos=>{const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(let i=0;i<pos.length;i++){const a=i%3;if(pos[i]<lo[a])lo[a]=pos[i];if(pos[i]>hi[a])hi[a]=pos[i];}return [lo,hi];};
const add=(id,positions,normals,indices)=>parts.push({id,vertexCount:positions.length/3,indexCount:indices.length,bounds:boundsOf(positions),positions:push(positions),normals:push(normals),indices:push(indices)});

const read=id=>{
 const p=bodyPart(id),b=chunk(p.chunk);
 return {positions:new Float32Array(b.buffer.slice(b.byteOffset+p.positions,b.byteOffset+p.positions+p.vertexCount*12)),
  normals:new Int16Array(b.buffer.slice(b.byteOffset+p.normals,b.byteOffset+p.normals+p.vertexCount*6)),
  indices:new Uint32Array(b.buffer.slice(b.byteOffset+p.indices,b.byteOffset+p.indices+p.indexCount*4))};
};
const orbit=[];
for(const id of ORBIT_IDS){
 const pieces=[id,...(MERGE[id]??[])].map(read);
 if(pieces.length===1){orbit.push({id,...pieces[0]});continue;}
 const count=pieces.reduce((n,p)=>n+p.positions.length,0),positions=new Float32Array(count),normals=new Int16Array(count),indices=new Uint32Array(pieces.reduce((n,p)=>n+p.indices.length,0));
 let v=0,i=0;
 for(const p of pieces){positions.set(p.positions,v);normals.set(p.normals,v);for(const x of p.indices)indices[i++]=x+v/3;v+=p.positions.length;}
 orbit.push({id,positions,normals,indices});
}

// ---- detailed globe
let glb;
if(process.argv[2])glb=fs.readFileSync(process.argv[2]);
else{const response=await fetch(GLOBE_URL);if(!response.ok)throw new Error('Globe download failed: '+response.status);glb=Buffer.from(await response.arrayBuffer());}
const sha=crypto.createHash('sha256').update(glb).digest('hex');
if(sha!==GLOBE_SHA256)throw new Error('Globe source differs from the pinned release (sha256 '+sha+')');
const jsonLength=glb.readUInt32LE(12),gltf=JSON.parse(glb.subarray(20,20+jsonLength).toString()),binary=glb.subarray(20+jsonLength+8);
if(gltf.extensionsRequired?.length)throw new Error('Unsupported glTF extensions: '+gltf.extensionsRequired);
const COMPONENT={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array};
const accessor=i=>{
 const a=gltf.accessors[i],view=gltf.bufferViews[a.bufferView],size={SCALAR:1,VEC3:3}[a.type],Type=COMPONENT[a.componentType];
 const stride=view.byteStride??size*Type.BYTES_PER_ELEMENT,start=(view.byteOffset??0)+(a.byteOffset??0),result=new Type(a.count*size);
 const data=new DataView(binary.buffer,binary.byteOffset+start,stride*(a.count-1)+size*Type.BYTES_PER_ELEMENT);
 const read={5121:(o)=>data.getUint8(o),5123:(o)=>data.getUint16(o,true),5125:(o)=>data.getUint32(o,true),5126:(o)=>data.getFloat32(o,true)}[a.componentType];
 for(let i=0;i<a.count;i++)for(let c=0;c<size;c++)result[i*size+c]=read(i*stride+c*Type.BYTES_PER_ELEMENT);
 return result;
};
const globe=[];
for(const node of gltf.nodes){
 if(node.mesh===undefined)continue;
 if(node.matrix||node.translation||node.rotation||node.scale)throw new Error('Unexpected node transform on '+node.name);
 const primitives=gltf.meshes[node.mesh].primitives;if(primitives.length!==1)throw new Error('Unexpected primitives on '+node.name);
 globe.push({name:node.name,positions:accessor(primitives[0].attributes.POSITION),indices:Uint32Array.from(accessor(primitives[0].indices))});
}
const boxCenter=([lo,hi])=>lo.map((v,i)=>(v+hi[i])/2);
const source=name=>{const g=globe.find(x=>x.name===name);if(!g)throw new Error('Globe source has no '+name);return boundsOf(g.positions);};
const sSclera=source('VH_M_sclera_L'),sCornea=source('VH_M_cornea_L'),sDisc=source('VH_M_optic_disc_L');
const bSclera=bodyPart(BODY_SCLERA).bounds,bCornea=bodyPart(BODY_CORNEA).bounds;
// Both models face +Z with +Y up, so registration is a uniform scale, an optional left-right mirror and a translation.
const sAxis=boxCenter(sCornea).map((v,i)=>v-boxCenter(sSclera)[i]),bAxis=boxCenter(bCornea).map((v,i)=>v-boxCenter(bSclera)[i]);
for(const axis of [sAxis,bAxis])if(axis[2]/Math.hypot(...axis)<.99)throw new Error('An eyeball does not face +Z; registration needs a rotation');
const sLength=sCornea[1][2]-sSclera[0][2],bLength=bCornea[1][2]-bSclera[0][2],scale=bLength/sLength;
const sCenter=[boxCenter(sSclera)[0],boxCenter(sSclera)[1],(sCornea[1][2]+sSclera[0][2])/2];
const bCenter=[boxCenter(bSclera)[0],boxCenter(bSclera)[1],(bCornea[1][2]+bSclera[0][2])/2];
// The optic disc lies on the nasal side: toward the midline (x = 0) in the body atlas.
const discSide=Math.sign(boxCenter(sDisc)[0]-sCenter[0]),nasal=-Math.sign(bCenter[0]),mirror=discSide===nasal?1:-1;
const vertexNormals=(positions,indices)=>{
 // Area-weighted vertex normals.
 const sum=new Float64Array(positions.length);
 for(let i=0;i<indices.length;i+=3){
  const [a,b,c]=[indices[i]*3,indices[i+1]*3,indices[i+2]*3];
  const ux=positions[b]-positions[a],uy=positions[b+1]-positions[a+1],uz=positions[b+2]-positions[a+2],vx=positions[c]-positions[a],vy=positions[c+1]-positions[a+1],vz=positions[c+2]-positions[a+2];
  const n=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx];
  for(const v of [a,b,c])for(let k=0;k<3;k++)sum[v+k]+=n[k];
 }
 const normals=new Int16Array(positions.length);
 for(let i=0;i<sum.length;i+=3){const length=Math.hypot(sum[i],sum[i+1],sum[i+2])||1;for(let k=0;k<3;k++)normals[i+k]=Math.round(sum[i+k]/length*32767);}
 return normals;
};
const registered=new Map(),globeParts=[];
let globeTriangles=0,sourceTriangles=0;
for(const g of globe){
 // Weld coincident vertices, then simplify. Thin shells keep more of their triangles.
 const map=new Map(),remap=new Uint32Array(g.positions.length/3),welded=[];
 for(let i=0;i<remap.length;i++){const k=`${g.positions[i*3]},${g.positions[i*3+1]},${g.positions[i*3+2]}`;let n=map.get(k);if(n===undefined){n=welded.length/3;map.set(k,n);welded.push(g.positions[i*3],g.positions[i*3+1],g.positions[i*3+2]);}remap[i]=n;}
 const pos=new Float32Array(welded),indices=Uint32Array.from(g.indices,i=>remap[i]);
 const target=Math.max(600,Math.floor(Math.min(indices.length*.3,36000)/3)*3);
 const [simplified]=MeshoptSimplifier.simplify(indices,pos,3,Math.min(indices.length,target),.004);
 const [compact,count]=MeshoptSimplifier.compactMesh(simplified);
 const positions=new Float32Array(count*3);
 for(let old=0;old<compact.length;old++){const n=compact[old];if(n===0xffffffff)continue;
  positions[n*3]=(pos[old*3]-sCenter[0])*scale*mirror+bCenter[0];positions[n*3+1]=(pos[old*3+1]-sCenter[1])*scale+bCenter[1];positions[n*3+2]=(pos[old*3+2]-sCenter[2])*scale+bCenter[2];}
 if(mirror<0)for(let i=0;i<simplified.length;i+=3){const t=simplified[i+1];simplified[i+1]=simplified[i+2];simplified[i+2]=t;}
 const normals=vertexNormals(positions,simplified);
 registered.set(g.name,positions);
 globeParts.push({id:g.name,positions,normals,indices:simplified});globeTriangles+=simplified.length/3;sourceTriangles+=g.indices.length/3;
}

const round=v=>+v.toFixed(6);

// ---- fit the orbit onto the registered globe
// The body muscles and optic nerve were modelled around the simpler body eyeball. Three corrections, all near the globe only:
//   1. vertices that dip below the scleral surface are lifted back onto it;
//   2. the tendons of the four rectus muscles are drawn back so that they end at their distances behind the corneal margin
//      (medial 5.5 mm, inferior 6.5 mm, lateral 6.9 mm, superior 7.7 mm);
//   3. the front end of the optic nerve is bent, over its last 14 mm, to meet the optic disc.
const MM=.001,center=bCenter;
const surface=[registered.get('VH_M_sclera_L'),registered.get('VH_M_cornea_L')];
// Radius of the outer surface of the globe by direction (2 degree bins, empty bins take the nearest filled one).
const BINS=[90,180],radius=new Float32Array(BINS[0]*BINS[1]);
const bin2=(x,y,z)=>{const r=Math.hypot(x,y,z)||1,lat=Math.min(BINS[0]-1,Math.floor(Math.acos(Math.max(-1,Math.min(1,z/r)))/Math.PI*BINS[0])),lon=Math.min(BINS[1]-1,Math.floor((Math.atan2(y,x)+Math.PI)/(2*Math.PI)*BINS[1]));return lat*BINS[1]+lon;};
for(const pos of surface)for(let i=0;i<pos.length;i+=3){const x=pos[i]-center[0],y=pos[i+1]-center[1],z=pos[i+2]-center[2],b=bin2(x,y,z),r=Math.hypot(x,y,z);if(r>radius[b])radius[b]=r;}
for(let pass=0;pass<12&&radius.some(r=>!r);pass++){const next=radius.slice();for(let lat=0;lat<BINS[0];lat++)for(let lon=0;lon<BINS[1];lon++){const b=lat*BINS[1]+lon;if(radius[b])continue;let sum=0,n=0;for(const [dl,dn] of [[-1,0],[1,0],[0,-1],[0,1]]){const l=lat+dl;if(l<0||l>=BINS[0])continue;const r=radius[l*BINS[1]+(lon+dn+BINS[1])%BINS[1]];if(r){sum+=r;n++;}}if(n)next[b]=sum/n;}radius.set(next);}
const surfaceRadius=(x,y,z)=>radius[bin2(x,y,z)];
const limbus=registered.get('VH_M_corneo_scleral_junction_L');let limbusAngle=0;
for(let i=0;i<limbus.length;i+=3)limbusAngle+=Math.atan2(Math.hypot(limbus[i]-center[0],limbus[i+1]-center[1]),limbus[i+2]-center[2]);limbusAngle/=limbus.length/3;
const RECTUS={FJ1308:5.5,FJ1295:6.5,FJ1304:6.9,FJ1323:7.7};// medial, inferior, lateral, superior: distance behind the corneal margin, mm
const ON_GLOBE=['FJ1323','FJ1295','FJ1308','FJ1304','FJ1322','FJ1294','FJ1306'],CLEARANCE=.3*MM,TENDON=4*MM,SPREAD=4*MM;
const fitted={};
for(const part of orbit){
 const pos=part.positions;let changed=0;
 if(RECTUS[part.id]){
  // Arc distance behind the corneal margin of every vertex that lies on the globe.
  const arc=new Float32Array(pos.length/3).fill(Infinity);let first=Infinity;
  for(let i=0;i<pos.length;i+=3){const x=pos[i]-center[0],y=pos[i+1]-center[1],z=pos[i+2]-center[2],r=Math.hypot(x,y,z),rs=surfaceRadius(x,y,z);if(r-rs>TENDON)continue;const s=(Math.atan2(Math.hypot(x,y),z)-limbusAngle)*rs;arc[i/3]=s;if(s<first)first=s;}
  const target=RECTUS[part.id]*MM;
  if(first<target){
   const end=target+SPREAD;
   for(let i=0;i<pos.length;i+=3){const s=arc[i/3];if(s>=end)continue;
    const moved=target+(s-first)/(end-first)*SPREAD,x=pos[i]-center[0],y=pos[i+1]-center[1],z=pos[i+2]-center[2],r=Math.hypot(x,y,z),rho=Math.hypot(x,y)||1e-9;
    // the arc is measured with the local radius, so settle the angle in a few steps
    let theta=Math.atan2(rho,z)+(moved-s)/surfaceRadius(x,y,z);
    for(let k=0;k<4;k++)theta=limbusAngle+moved/surfaceRadius(x/rho*Math.sin(theta),y/rho*Math.sin(theta),Math.cos(theta));
    const nx=x/rho*Math.sin(theta),ny=y/rho*Math.sin(theta),nz=Math.cos(theta);
    // keep the height above the surface it had
    const height=r-surfaceRadius(x,y,z),rr=surfaceRadius(nx,ny,nz)+height;
    pos[i]=center[0]+nx*rr;pos[i+1]=center[1]+ny*rr;pos[i+2]=center[2]+nz*rr;changed++;}
  }
  fitted[part.id]={insertionMm:RECTUS[part.id],was:+(first/MM).toFixed(1)};
 }
 if(ON_GLOBE.includes(part.id)){
  // Lift by direction, not by vertex: every vertex in a 4 degree patch rises by what its lowest vertex needs, so a thin tendon keeps its thickness.
  const LB=[45,90],need=new Float32Array(LB[0]*LB[1]);
  const lb=(x,y,z)=>{const r=Math.hypot(x,y,z)||1;return [Math.min(LB[0]-1,Math.floor(Math.acos(Math.max(-1,Math.min(1,z/r)))/Math.PI*LB[0])),Math.min(LB[1]-1,Math.floor((Math.atan2(y,x)+Math.PI)/(2*Math.PI)*LB[1]))];};
  for(let i=0;i<pos.length;i+=3){const x=pos[i]-center[0],y=pos[i+1]-center[1],z=pos[i+2]-center[2],gap=surfaceRadius(x,y,z)+CLEARANCE-Math.hypot(x,y,z);if(gap<=0)continue;const [la,lo]=lb(x,y,z);if(gap>need[la*LB[1]+lo])need[la*LB[1]+lo]=gap;}
  // Spread each patch's rise over its neighbours, then read it smoothly between patch centres so the surface gets no steps.
  const wide=new Float32Array(need.length);
  for(let la=0;la<LB[0];la++)for(let lo=0;lo<LB[1];lo++){let m=0;for(let a=-1;a<=1;a++)for(let o=-1;o<=1;o++){const l=la+a;if(l<0||l>=LB[0])continue;m=Math.max(m,need[l*LB[1]+(lo+o+LB[1])%LB[1]]);}wide[la*LB[1]+lo]=m;}
  const riseAt=(x,y,z)=>{const r=Math.hypot(x,y,z)||1,fa=Math.acos(Math.max(-1,Math.min(1,z/r)))/Math.PI*LB[0]-.5,fo=(Math.atan2(y,x)+Math.PI)/(2*Math.PI)*LB[1]-.5,a0=Math.floor(fa),o0=Math.floor(fo),ta=fa-a0,to=fo-o0;
   const at=(a,o)=>wide[Math.max(0,Math.min(LB[0]-1,a))*LB[1]+(o+LB[1])%LB[1]];
   return (at(a0,o0)*(1-to)+at(a0,o0+1)*to)*(1-ta)+(at(a0+1,o0)*(1-to)+at(a0+1,o0+1)*to)*ta;};
  let lifted=0;
  for(let i=0;i<pos.length;i+=3){
   const x=pos[i]-center[0],y=pos[i+1]-center[1],z=pos[i+2]-center[2],r=Math.hypot(x,y,z);if(r<1e-9||r-surfaceRadius(x,y,z)>TENDON)continue;
   const rise=riseAt(x,y,z);
   if(rise<1e-6)continue;const k=(r+rise)/r;pos[i]=center[0]+x*k;pos[i+1]=center[1]+y*k;pos[i+2]=center[2]+z*k;lifted++;
  }
  if(lifted){changed+=lifted;(fitted[part.id]??={}).lifted=lifted;}
 }
 if(part.id==='FJ1313'){
  const disc=boxCenter(boundsOf(registered.get('VH_M_optic_disc_L')));
  const order=[...Array(pos.length/3).keys()].sort((a,b)=>pos[b*3+2]-pos[a*3+2]).slice(0,15),head=[0,1,2].map(k=>order.reduce((n,v)=>n+pos[v*3+k],0)/order.length);
  const shift=disc.map((v,k)=>v-head[k]),REACH=14*MM;
  for(let i=0;i<pos.length;i+=3){const d=Math.hypot(pos[i]-head[0],pos[i+1]-head[1],pos[i+2]-head[2]);if(d>=REACH)continue;const t=1-d/REACH,w=t*t*(3-2*t);for(let k=0;k<3;k++)pos[i+k]+=shift[k]*w;changed++;}
  fitted[part.id]={headShiftMm:+(Math.hypot(...shift)/MM).toFixed(1)};
 }
 if(changed)part.normals=vertexNormals(pos,part.indices);
}

// ---- infraorbital nerve: the source has no model of it, so it is built here as a tube along the course given by the bones (schematic).
//   It enters the orbit through the inferior orbital fissure, runs forward on the floor of the orbit (infraorbital groove), sinks into
//   the maxilla (infraorbital canal) and comes out on the face at the infraorbital foramen, about 1 cm below the infraorbital margin
//   on the vertical line of the supraorbital notch, where it spreads into inferior palpebral, nasal and superior labial branches.
const INFRAORBITAL='infraorbital-nerve';
let infraorbitalExit,infraorbitalCourse,tubeMesh,toWorld;// the tube builder and the globe-frame mapping are reused by the ophthalmic veins below
{
 const bone=id=>orbit.find(p=>p.id===id),tris=[];
 for(const id of ['FJ3269','FJ3287']){const b=bone(id),pos=b.positions,ix=b.indices,v=i=>[pos[i*3],pos[i*3+1],pos[i*3+2]];for(let i=0;i<ix.length;i+=3)tris.push([v(ix[i]),v(ix[i+1]),v(ix[i+2])]);}
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 // distance along the ray to the first triangle of the maxilla or zygomatic bone, or null
 const hit=(o,d)=>{let best=null;for(const [p,q,r] of tris){const e1=sub(q,p),e2=sub(r,p),h=cross(d,e2),det=dot(e1,h);if(Math.abs(det)<1e-15)continue;const t0=sub(o,p),u=dot(t0,h)/det;if(u<0||u>1)continue;const w=cross(t0,e1),v=dot(d,w)/det;if(v<0||u+v>1)continue;const t=dot(e2,w)/det;if(t>0&&(best===null||t<best))best=t;}return best;};
 const C=center,nasalX=-Math.sign(C[0])||-1,at=(x,y,z)=>[C[0]+nasalX*x*MM,C[1]+y*MM,C[2]+z*MM];// x: mm toward the nose, y: up, z: forward, from the centre of the globe
 const floorY=(x,z)=>{const o=at(x,-4,z),t=hit(o,[0,-1,0]);if(t===null)throw new Error('Infraorbital nerve: no orbital floor under the course');return (o[1]-t-C[1])/MM;};
 const frontZ=(x,y)=>{const o=at(x,y,60),t=hit(o,[0,0,-1]);if(t===null)throw new Error('Infraorbital nerve: no front of the maxilla on the course');return (o[2]-t-C[2])/MM;};
 // the supraorbital notch gives the vertical line; the infraorbital margin is the highest point of the front of the maxilla on it
 const supra=orbit.find(p=>p.id==='FJ1325').positions;let sx=0,n=0,zMax=-Infinity;for(let i=2;i<supra.length;i+=3)zMax=Math.max(zMax,supra[i]);
 for(let i=0;i<supra.length;i+=3)if(supra[i+2]>zMax-6*MM){sx+=supra[i];n++;}
 const lineX=(sx/n-C[0])/MM*nasalX;
 let marginY=null;for(let y=-8;y>-30;y-=.5){const o=at(lineX,y,60),t=hit(o,[0,0,-1]);if(t!==null&&(o[2]-t-C[2])/MM>4){marginY=y;break;}}
 if(marginY===null)throw new Error('Infraorbital nerve: infraorbital margin not found');
 const exitY=marginY-10,exitZ=frontZ(lineX,exitY),exit=[lineX,exitY,exitZ+.6];
 // start: the inferior orbital fissure behind the floor; then the groove on the floor, the canal under it, and the foramen
 const groove=[[-18,2.4],[-13,1.4],[-8,.8]].map(([z,dx])=>[lineX+dx,floorY(lineX+dx,z)+.7,z]);
 const last=groove[groove.length-1],canal=[.3,.62].map(t=>[last[0]+(exit[0]-last[0])*t,last[1]+(exit[1]-last[1])*t*t-1.2*Math.sin(Math.PI*t),last[2]+(exit[2]-last[2])*t]);
 infraorbitalExit=at(...exit);
 const tube=(points,r0,r1)=>{
  // Catmull-Rom through the points, about 1 mm apart, then rings of 8 vertices on parallel-transported frames
  const P=[points[0],...points,points[points.length-1]],path=[];
  for(let i=1;i<P.length-2;i++){const len=Math.hypot(...sub(P[i+1],P[i])),steps=Math.max(2,Math.round(len));for(let s=0;s<steps;s++){const t=s/steps,t2=t*t,t3=t2*t;path.push([0,1,2].map(k=>.5*(2*P[i][k]+(-P[i-1][k]+P[i+1][k])*t+(2*P[i-1][k]-5*P[i][k]+4*P[i+1][k]-P[i+2][k])*t2+(-P[i-1][k]+3*P[i][k]-3*P[i+1][k]+P[i+2][k])*t3)));}}
  path.push(points[points.length-1]);
  const SIDES=8,pos=[],idx=[],unit=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l);};
  let normal=null;
  path.forEach((p,i)=>{
   const tangent=unit(sub(path[Math.min(i+1,path.length-1)],path[Math.max(i-1,0)]));
   if(!normal){normal=unit(cross(tangent,Math.abs(tangent[1])<.9?[0,1,0]:[1,0,0]));}
   else{const d=dot(normal,tangent);normal=unit(normal.map((v,k)=>v-tangent[k]*d));}
   const binormal=cross(tangent,normal),r=r0+(r1-r0)*i/(path.length-1);
   for(let k=0;k<SIDES;k++){const a=k/SIDES*Math.PI*2,c=Math.cos(a)*r,sn=Math.sin(a)*r;pos.push(p[0]+normal[0]*c+binormal[0]*sn,p[1]+normal[1]*c+binormal[1]*sn,p[2]+normal[2]*c+binormal[2]*sn);}
   if(i)for(let k=0;k<SIDES;k++){const a=(i-1)*SIDES+k,b=(i-1)*SIDES+(k+1)%SIDES,c2=i*SIDES+k,d2=i*SIDES+(k+1)%SIDES;idx.push(a,b,c2,b,d2,c2);}
  });
  // closed ends
  for(const [ring,p,flip] of [[0,path[0],true],[(path.length-1)*SIDES,path[path.length-1],false]]){const centre=pos.length/3;pos.push(...p);for(let k=0;k<SIDES;k++){const a=ring+k,b=ring+(k+1)%SIDES;idx.push(...(flip?[centre,b,a]:[centre,a,b]));}}
  return {pos,idx};
 };
 tubeMesh=tube;toWorld=at;
 // the fissure end: behind, below and a little to the nasal side of the back of the groove, in the gap between the sphenoid and the maxilla
 const first=groove[0],start=[first[0]+3.5,first[1]-4.5,first[2]-8.5];
 infraorbitalCourse=[start,...groove,...canal,exit];
 const pieces=[tube([start,...groove,...canal,exit],1.15,1.05)];
 // branches on the face, 1 mm in front of the bone: inferior palpebral (up), external and internal nasal (toward the nose), superior labial (down)
 const onFace=(x,y)=>[x,y,frontZ(x,y)+1];
 for(const [targets,r] of [[[[lineX-.5,exitY+4],[lineX-1.5,exitY+8.5]],.55],[[[lineX+1.5,exitY+3.5],[lineX+3,exitY+8]],.5],[[[lineX+4,exitY+1],[lineX+8.5,exitY+2.5]],.55],[[[lineX+4,exitY-2],[lineX+8,exitY-5]],.5],[[[lineX+.5,exitY-5],[lineX+1.5,exitY-10.5]],.6],[[[lineX-2,exitY-4.5],[lineX-3.5,exitY-10]],.55]])
  pieces.push(tube([exit,...targets.map(t=>onFace(...t))],r+.2,r*.7));
 const count=pieces.reduce((m,q)=>m+q.pos.length,0),positions=new Float32Array(count),indices=new Uint32Array(pieces.reduce((m,q)=>m+q.idx.length,0));
 let v=0,i=0;for(const q of pieces){for(let k=0;k<q.pos.length;k+=3){const w=at(q.pos[k],q.pos[k+1],q.pos[k+2]);positions.set(w,v+k);}for(const x of q.idx)indices[i++]=x+v/3;v+=q.pos.length;}
 orbit.push({id:INFRAORBITAL,positions,normals:vertexNormals(positions,indices),indices});
 fitted[INFRAORBITAL]={built:'tube along the orbital floor and through the maxilla',marginToForamenMm:10,lineOfSupraorbitalNotchMm:+lineX.toFixed(1)};
}
// the ophthalmic artery is written after the tubes: its terminal part (`ophthalmic-artery-end` below) is joined to it
for(const part of [...orbit,...globeParts])if(part.id!=='FJ1695M')add(part.id,part.positions,part.normals,part.indices);

// ---- openings of the orbit, marked on the bone surface (no extra geometry): for each opening, the vertices of the bones around it.
//   optic canal               where the optic nerve is enclosed by the sphenoid;
//   superior orbital fissure  where the nerves that use it pass through the sphenoid (oculomotor branches, trochlear, frontal, lacrimal, nasociliary);
//   inferior orbital fissure  the gap between the sphenoid and the maxilla behind and below the globe.
const partOf=id=>orbit.find(p=>p.id===id),pointsOf=id=>{const pos=partOf(id).positions,list=[];for(let i=0;i<pos.length;i+=3)list.push([pos[i],pos[i+1],pos[i+2]]);return list;};
const SPHENOID='FJ3394',MAXILLA='FJ3269',sphenoid=pointsOf(SPHENOID),maxilla=pointsOf(MAXILLA),gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
// A point is "enclosed" when bone lies within 5 mm on opposite sides of it: the unit directions to the nearby bone vertices nearly cancel.
const enclosed=q=>{const mean=[0,0,0];let n=0;for(const p of sphenoid){const d=gap(p,q);if(d>=5*MM||d===0)continue;n++;for(let k=0;k<3;k++)mean[k]+=(p[k]-q[k])/d;}return n>=5&&Math.hypot(...mean)/n<.55;};
const through=ids=>ids.flatMap(id=>pointsOf(id).filter(enclosed));
const around=(bone,points,radius)=>{const picked=[];bone.forEach((p,i)=>{if(points.some(q=>gap(p,q)<radius))picked.push(i);});return picked;};
const canalPoints=through(['FJ1313']),fissurePoints=through(['FJ1321','FJ1293','FJ1330','FJ1290','FJ1300','FJ1310']);
const canal=around(sphenoid,canalPoints,4.5*MM),canalSet=new Set(canal);
// A vertex between the two openings goes to the one whose contents are nearer.
const nearest=(p,points)=>Math.min(...points.map(q=>gap(p,q)));
const fissure=around(sphenoid,fissurePoints,3.5*MM).filter(i=>!canalSet.has(i)||nearest(sphenoid[i],fissurePoints)<nearest(sphenoid[i],canalPoints));
const fissureSet=new Set(fissure),canalOnly=canal.filter(i=>!fissureSet.has(i));
const lowerSphenoid=[],lowerMaxilla=new Set();
sphenoid.forEach((p,i)=>{
 if(gap(p,center)>45*MM||p[2]>center[2])return;
 let best=Infinity,at=-1;maxilla.forEach((q,j)=>{const d=gap(p,q);if(d<best){best=d;at=j;}});
 if(best>1.5*MM&&best<9*MM){lowerSphenoid.push(i);lowerMaxilla.add(at);}
});
const centerOf=(bone,indices)=>[0,1,2].map(k=>round(indices.reduce((n,i)=>n+bone[i][k],0)/(indices.length||1)));
const openings=[
 {id:'optic-canal',center:centerOf(sphenoid,canalOnly),bones:{[SPHENOID]:canalOnly}},
 {id:'superior-orbital-fissure',center:centerOf(sphenoid,fissure),bones:{[SPHENOID]:fissure}},
 {id:'inferior-orbital-fissure',center:centerOf(sphenoid,lowerSphenoid),bones:{[SPHENOID]:lowerSphenoid,[MAXILLA]:[...lowerMaxilla].sort((a,b)=>a-b)}},
];
// Foramina located by the nerve that uses them (the model has no nerve through the infraorbital foramen, so it is not marked):
//   supraorbital foramen (notch)       where the supraorbital nerve leaves the orbit under the supraorbital margin of the frontal bone;
//   anterior / posterior ethmoidal foramen   where the nerve of the same name reaches the medial wall, between the frontal and ethmoid bones.
const FRONTAL='FJ3200',ETHMOID='FJ3199',frontal=pointsOf(FRONTAL),ethmoid=pointsOf(ETHMOID);
const marked=(id,points,radius)=>{
 const bones={};
 for(const [bone,list] of [[FRONTAL,frontal],[ETHMOID,ethmoid]]){const picked=around(list,points,radius);if(picked.length)bones[bone]=picked;}
 const all=Object.entries(bones).flatMap(([bone,list])=>list.map(i=>(bone===FRONTAL?frontal:ethmoid)[i]));
 return {id,center:[0,1,2].map(k=>round(all.reduce((n,q)=>n+q[k],0)/(all.length||1))),bones};
};
// the supraorbital nerve runs forward under the orbital roof and turns up over the margin: its exit is the lowest part of its most anterior 6 mm
const supra=pointsOf('FJ1325'),front=Math.max(...supra.map(q=>q[2])),leaving=supra.filter(q=>q[2]>front-6*MM),low=Math.min(...leaving.map(q=>q[1]));
openings.push(marked('supraorbital-foramen',leaving.filter(q=>q[1]<low+3*MM),4*MM));
// the ethmoidal nerves run medially from the nasociliary nerve: the foramen is at their medial end
const medialEnd=id=>{const list=pointsOf(id),side=Math.sign(center[0])||1,edge=side>0?Math.min(...list.map(q=>q[0])):Math.max(...list.map(q=>q[0]));return list.filter(q=>Math.abs(q[0]-edge)<2*MM);};
// the infraorbital foramen: the maxilla around the point where the built nerve comes out
{const picked=around(maxilla,[infraorbitalExit],5*MM);openings.push({id:'infraorbital-foramen',center:infraorbitalExit.map(round),bones:{[MAXILLA]:picked}});}
openings.push(marked('anterior-ethmoidal-foramen',medialEnd('FJ1283'),4.5*MM),marked('posterior-ethmoidal-foramen',medialEnd('FJ1315'),4.5*MM));
for(const o of openings)if(!Object.keys(o.bones).length||Object.values(o.bones).reduce((n,list)=>n+list.length,0)<8)throw new Error(`Opening ${o.id} was not found on the bone`);

// ---- ophthalmic veins: not in the sources, so built here as tubes (schematic), through the gaps between the modelled muscles and nerves.
//   superior ophthalmic vein: begins at the superomedial angle of the orbit near the trochlea, runs back under the roof, crosses above the optic nerve
//     and below the superior rectus from the medial to the lateral side, and leaves above the lateral rectus through the superior orbital fissure
//     (outside the common tendinous ring) toward the cavernous sinus;
//   inferior ophthalmic vein: begins on the front of the orbital floor, runs back on the floor beside the inferior rectus (in this model the muscle lies
//     against the medial wall, so the vein takes its lateral side) and leaves through the inferior orbital fissure, lateral to the infraorbital nerve,
//     toward the pterygoid venous plexus. Its usual second branch to the cavernous sinus is described on its card, not modelled.
// Points are mm in the globe frame (x toward the nose, y up, z forward), placed through the gaps found between the modelled structures; each tube keeps
// at least 0.2 mm from the muscles, nerves, globe and bones around it, checked below on the exact surfaces.
const VEINS={
 'superior-ophthalmic-vein':{radius:[.6,.6],paths:[[[13,18,9],[12.5,17.4,7.7],[11.9,16.9,6.3],[11.4,16.3,5],[10.9,15.8,3.7],[10.4,15.2,2.4],[9.8,14.6,1],[9.3,14.1,-0.3],[8.8,13.5,-1.6],[8.2,12.9,-2.9],[7.7,12.4,-4.3],[7.2,11.8,-5.6],[6.7,11.3,-6.9],[6.1,10.8,-8.3],[5.5,10.5,-9.7],[4.9,10.1,-11],[4.4,9.7,-12.4],[3.8,9.4,-13.8],[3.5,9.5,-15.3],[3.2,9.8,-16.8],[3.1,10.3,-18.2],[3.1,10.9,-19.6],[3.5,11.6,-20.9],[3.9,12.2,-22.3],[4.6,12.8,-23.5],[4.8,13.3,-25],[4.6,13.3,-26.5],[4.3,12.8,-27.9],[4.1,12.3,-29.4],[3.8,11.9,-30.8],[3.6,11.4,-32.2],[3.3,10.9,-33.7],[3.1,10.4,-35.1],[2.8,10,-36.6],[2.6,9.5,-38]]]},
 'inferior-ophthalmic-vein':{radius:[.6,.6],paths:[[[5.5,-15.8,3.5],[4.8,-15.7,2.5],[4.2,-15.6,1.5],[3.5,-15.5,0.5],[2.9,-15.4,-0.5],[2.3,-15.2,-1.5],[1.8,-15.2,-2.6],[1.6,-15.2,-3.8],[1.5,-15,-5],[1.4,-14.8,-6.1],[1.3,-14.6,-7.3],[1.3,-14.3,-8.5],[1.2,-14.2,-9.7],[1.2,-14.2,-10.9],[1.2,-14.1,-12.1],[1.2,-14.1,-13.3],[1.2,-14.1,-14.5],[1.3,-14.1,-15.7],[1.4,-14.3,-16.9],[1.8,-14.7,-17.9],[2.2,-15.1,-19],[2.7,-15.6,-19.9],[3.3,-16.1,-20.9],[3.8,-16.6,-21.8],[4.3,-17.1,-22.8],[4.9,-17.6,-23.8],[5.4,-18,-24.7],[5.9,-18.5,-25.7],[6.5,-19,-26.6],[7,-19.5,-27.6]]]},
};
{
 const neighbours=['FJ1323','FJ1295','FJ1308','FJ1304','FJ1322','FJ1294','FJ1306','FJ1313','FJ1695M','FJ1290','FJ1300','FJ1310','FJ1321','FJ1293','FJ1330','FJ1288','FJ1311','FJ1319','FJ1318','FJ1326','FJ1325','FJ1296','FJ1283','FJ1315',INFRAORBITAL,'FJ3200','FJ3269','FJ3394','FJ3199','FJ3287','FJ3265','FJ3273'];
 const sclera=registered.get('VH_M_sclera_L');
 // nearest distance from a point to a triangle mesh (exact point-triangle distance)
 const closest=(q,pos,ix)=>{let best=Infinity;for(let t=0;t<ix.length;t+=3){const a=ix[t]*3,b=ix[t+1]*3,c=ix[t+2]*3;
   const A=[pos[a],pos[a+1],pos[a+2]],B=[pos[b],pos[b+1],pos[b+2]],Cc=[pos[c],pos[c+1],pos[c+2]];
   if(Math.min(Math.abs(A[0]-q[0]),Math.abs(B[0]-q[0]),Math.abs(Cc[0]-q[0]))>Math.min(best,.02))continue;
   const d=pointTriangle(q,A,B,Cc);if(d<best)best=d;}return best;};
 const sub3=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 function pointTriangle(p,a,b,c){
  // Ericson, closest point on triangle
  const ab=sub3(b,a),ac=sub3(c,a),ap=sub3(p,a),d1=dot3(ab,ap),d2=dot3(ac,ap);if(d1<=0&&d2<=0)return Math.hypot(...ap);
  const bp=sub3(p,b),d3=dot3(ab,bp),d4=dot3(ac,bp);if(d3>=0&&d4<=d3)return Math.hypot(...bp);
  const vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0){const v=d1/(d1-d3);return Math.hypot(...sub3(p,a.map((x,k)=>x+ab[k]*v)));}
  const cp=sub3(p,c),d5=dot3(ab,cp),d6=dot3(ac,cp);if(d6>=0&&d5<=d6)return Math.hypot(...cp);
  const vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0){const w=d2/(d2-d6);return Math.hypot(...sub3(p,a.map((x,k)=>x+ac[k]*w)));}
  const va=d3*d6-d5*d4;if(va<=0&&d4-d3>=0&&d5-d6>=0){const w=(d4-d3)/((d4-d3)+(d5-d6));return Math.hypot(...sub3(p,b.map((x,k)=>x+(c[k]-b[k])*w)));}
  const den=1/(va+vb+vc),v=vb*den,w=vc*den;return Math.hypot(...sub3(p,a.map((x,k)=>x+ab[k]*v+ac[k]*w)));
 }
 // the trunk of the oculomotor nerve and the abducens nerve, built the same way (see the comment above VEINS for the frame):
 //   oculomotor nerve: from the point at the superior orbital fissure where its superior and inferior branches meet, back through the fissure
 //     inside the common tendinous ring and on into the lateral wall of the cavernous sinus, above the trochlear nerve.
 //   abducens nerve: from the cavernous sinus forward through the fissure inside the ring, below the oculomotor trunk, then along the ocular
 //     (medial) surface of the lateral rectus, which it enters at the junction of the back and middle thirds.
 // `touch` lists what a tube may lie against (the branches it joins, the muscle it runs on and enters): for those only the centre line must stay
 // outside; everything else keeps the 0.2 mm clearance.
 const NERVES={
  'oculomotor-nerve':{radius:[.75,.75],touch:['FJ1321','FJ1293','FJ1295','FJ1304'],paths:[[[12.8,8.7,-33],[12.8,8.8,-34.5],[12.8,8.9,-36.1],[12.9,9.1,-37.6],[13,9.3,-39.1],[13.1,9.5,-40.7],[13.2,9.6,-42.2],[13.3,9.8,-43.7],[13.4,10,-45.2],[13.4,10.1,-46.8],[13.4,10.2,-48.3],[13.4,10.2,-49.8],[13.4,10.3,-51.4],[13.4,10.4,-52.9],[13.4,10.4,-54.5],[13.4,10.5,-56]]]},
  'abducens-nerve':{radius:[.45,.45],touch:['FJ1304'],paths:[[[13.8,4.6,-50],[13.6,5,-48.6],[13.3,5.4,-47.2],[13.1,5.8,-45.7],[12.8,6.2,-44.3],[12.6,6.6,-42.9],[12.3,7,-41.5],[12.1,7.4,-40.1],[11.8,7.8,-38.7],[11.5,8.2,-37.2],[11.3,8.6,-35.8],[11,9,-34.4],[10.8,9.4,-33],[10.5,9.8,-31.6],[10.2,10.2,-30.2],[9.5,10.3,-28.9],[8.6,10.3,-27.7],[7.8,10.3,-26.4],[6.8,10.3,-25.4],[5.8,10.2,-24.3],[4.7,10.1,-23.2],[3.7,10,-22.1],[2.7,9.9,-21]]]},
 };
 // ---- arteries of the orbit (使用者 2026-12-22): seven branches of the ophthalmic artery and the infraorbital artery, schematic tubes built the same way.
 //   Courses (Gray's Anatomy 1918; OpenStax): the ophthalmic artery enters below and lateral to the optic nerve, crosses above it to the medial side
 //   and runs forward under the roof to the upper medial corner, where its terminal supratrochlear branch leaves the orbit.
 //   central retinal artery   first branch, near the optic canal; runs forward below the optic nerve and enters it about 1 cm behind the eyeball,
 //                            then runs in the centre of the nerve to the optic disc (that part lies inside the nerve);
 //   lacrimal artery          near the optic canal; runs forward along the upper border of the lateral rectus with the lacrimal nerve to the lacrimal gland;
 //   posterior ciliary arteries  beside the optic nerve; several twigs that run forward around the nerve and pierce the sclera around its entry;
 //   supraorbital artery      where the ophthalmic artery crosses the optic nerve; goes up on the medial side of the superior rectus and runs forward
 //                            with the supraorbital nerve under the roof to the supraorbital notch;
 //   posterior / anterior ethmoidal artery  from the medial part of the course; medially, between the superior oblique and the medial rectus, to the
 //                            ethmoidal foramen of the same name with the nerve of the same name;
 //   terminal part            the front part of the ophthalmic artery lies against the medial roof in this atlas, on its far side; its terminal part is
 //                            a tube (使用者 2026-12-24) from where the atlas artery still lies in the orbit, forward under the roof along the medial wall,
 //                            between the superior oblique and the medial rectus, to the upper medial corner, where it divides into its two terminal
 //                            branches. It is joined to the ophthalmic artery (one part).
 //   supratrochlear artery    terminal branch; leaves the orbit at its upper medial corner over the medial part of the supraorbital margin, above the
 //                            trochlea, with the supratrochlear nerve and climbs on the front of the frontal bone; it does not cross the frontal sinus
 //                            (使用者 2026-12-23).
 //   dorsal nasal artery      terminal branch; leaves the orbit below the trochlea and above the medial palpebral ligament with the infratrochlear
 //                            nerve and runs down on the side of the root of the nose (the nasal bone is not part of this model).
 //   infraorbital artery      not a branch of the ophthalmic artery: it comes from the third part of the maxillary artery in the pterygopalatine fossa;
 //                            here it begins at the inferior orbital fissure and runs with the infraorbital nerve, on its lateral side, through the
 //                            groove and canal to the infraorbital foramen (the part from the maxillary artery is in the main view).
 //   `touch`: the parent artery, the nerve it runs with and the structure it ends in (gland, globe, bone at the foramen) may be touched.
 const OA='FJ1695M',SC='VH_M_sclera_L';
 const ARTERIES={
  'central-retinal-artery':{radius:[.3,.3],touch:[OA,'FJ3394','FJ1313',SC],paths:[[[16.7,13.6,-37.6],[16.5,12.3,-36.1],[16.1,11.1,-34.6],[15.5,10.1,-33],[14.7,9.2,-31.5],[13.6,8.5,-30],[12.7,8.1,-28.4],[11.4,7,-27.1],[10.2,6.3,-25.5],[9.1,5.8,-23.7],[8.1,5.4,-22.1],[7,5.1,-20.7],[5.9,4.6,-19.1],[4.8,3.9,-17.5],[3.7,3.3,-15.9],[2.8,2.8,-14.5],[1.9,2.3,-13],[1,1.8,-11.4]]]},
  'lacrimal-artery':{radius:[.45,.45],touch:['superior-ophthalmic-vein','FJ1290','FJ1330',OA,'FJ3394','FJ1313','FJ1300','FJ1304','FJ1299'],paths:[[[16.8,14.6,-35.2],[15.3,14.1,-34.4],[13.7,13.6,-33.6],[11.9,12.8,-32.5],[10.1,12.5,-31.5],[8.7,12,-29.9],[7.3,11.9,-28.1],[6,12.2,-26.1],[5.2,12.5,-24.1],[4.4,12.7,-22.4],[3.3,13,-20.7],[2.1,13.2,-19.1],[0.6,13.3,-17.6],[-0.7,13.5,-16],[-2.3,13.6,-14.8],[-4,13.7,-13.7],[-5.5,13.6,-12.5],[-7,13.5,-11.1],[-8.5,13.6,-9.4],[-9.6,13.9,-7.7],[-10.3,14,-5.7],[-10.6,14,-4.5]]]},
  'posterior-ciliary-artery':{radius:[.3,.3],touch:['central-retinal-artery',OA,'FJ3394','FJ1310','FJ1311','FJ1313',SC,'FJ1318','FJ1319','FJ1288'],paths:[[[17,15.6,-33.2],[16,13.6,-32.4],[14.9,12.4,-30.8],[13.7,11.8,-29.2],[12.8,11.2,-27.5],[11.7,10.5,-26],[10.6,9.8,-24.6],[9.6,9.1,-23.2],[8.5,8.4,-21.7],[7.5,7.7,-20.2],[6.5,7,-18.6],[5.7,6.3,-17.1],[4.9,5.7,-15.5],[4.3,5.1,-13.8],[3.9,4.8,-12.8]],[[8,8,-21],[6.7,8.3,-19.8],[5.4,8.4,-18.6],[3.8,7.9,-17.3],[2.2,7.2,-16],[0.7,6.2,-15],[-0.8,5.2,-14],[-2.6,4,-12.9]],[[8,8,-21],[7.3,6.2,-20.2],[6.7,4.4,-19.4],[6.1,2.6,-18.5],[5.8,1.1,-17.1],[5.6,-0.3,-15.5],[5.2,-1.5,-13.7],[5,-2,-12.8]],[[5.4,8.6,-18.6],[4.3,7,-18.3],[3.1,5.4,-18],[2,3.8,-17.7],[0.8,2.3,-17.1],[-0.3,0.8,-16.2],[-1.3,-0.6,-15.1],[-2.2,-1.8,-13.7],[-2.6,-2.4,-13]]]},
  'supraorbital-artery':{radius:[.45,.45],touch:[OA,'FJ3394','FJ1325','FJ1290','FJ3200'],paths:[[[17.3,17.6,-29],[16.1,18.5,-27.3],[15,19.3,-25.6],[13.9,19.8,-24],[12.8,20.2,-22.4],[11.7,20.4,-20.8],[10.6,20.5,-19.2],[9.6,20.7,-17.6],[8.8,21,-15.9],[8,21.4,-14.2],[7.2,21.9,-12.4],[6.5,22.6,-10.5],[5.8,23.2,-8.6],[5.2,23.9,-6.8],[4.6,24.6,-4.9],[4.2,25,-2.9],[3.9,25.5,-0.9],[3.7,25.8,1],[3.7,25.9,2.9],[3.6,26,4.7],[3.6,26,6.7],[3.7,25.8,8.8],[3.7,25.6,10.9],[3.8,25.5,13],[4,25.9,15.1],[4.2,26.5,17.1],[4.3,27.7,18.5],[4.4,29,19.7],[4.4,30.5,20.6],[4.4,32.3,21],[4.3,34.2,21.5],[4.3,36,21.9]]]},
  'posterior-ethmoidal-artery':{radius:[.35,.35],touch:[OA,'FJ1315','FJ3199','FJ3200'],paths:[[[17.2,16.9,-18.6],[18.3,14.9,-18.4],[19.2,13.2,-18.1],[20.2,11.8,-17.8],[22,11,-17.4]]]},
  'anterior-ethmoidal-artery':{radius:[.4,.4],touch:[OA,'FJ1283','FJ3199','FJ3200'],paths:[[[17.6,19,-12],[18.4,17.1,-11.7],[19.1,15.4,-11.4],[19.6,13.6,-11.1],[20.5,11.9,-10.8],[22.2,10.8,-10.4]]]},
  'ophthalmic-artery-end':{joinTo:OA,radius:[.6,.6],touch:[OA,'FJ3394','FJ3200','posterior-ethmoidal-artery','anterior-ethmoidal-artery'],paths:[[[17,16.3,-22.4],[17.2,16.2,-20.2],[17.5,16.1,-18.1],[17.7,16,-16],[17.8,16,-14],[18,16,-12],[17.9,16.1,-10],[17.9,16.1,-8],[17.8,16.2,-6],[17.5,16.2,-4],[17.3,16.2,-2],[17.4,16.1,0],[17.1,16.2,1.8],[17,16.2,3.7],[17,16.1,5.7],[16.9,16.4,7.6]]]},
  'supratrochlear-artery':{radius:[.45,.45],touch:['ophthalmic-artery-end','FJ1326','FJ3200'],paths:[[[16.9,16.4,7.6],[15.9,17.4,9],[14.9,17.8,10.4],[14.5,18.2,12.1],[14.4,18.4,14],[14.4,18.5,16.1],[14.5,19,18.1],[14.7,20,19.7],[15,21.5,21.2],[15.5,23.4,22.4],[15.8,25.2,23.3],[16.2,27,23.9],[16.5,29,24.6],[16.8,31,25.1],[17.1,33,25.4],[17.3,35,25.6]]]},
  'dorsal-nasal-artery':{radius:[.4,.4],touch:['ophthalmic-artery-end','supratrochlear-artery','FJ1310','FJ1296','FJ3200','FJ3269'],paths:[[[16.9,16.4,7.6],[17.6,15.4,9.6],[18.3,14.7,11.6],[18.8,14.3,13.4],[19.2,13.6,14.6],[20.8,11.2,15.4],[21.8,9.6,16.4],[22.3,8.2,18.1],[22.6,6.4,19.9],[22.9,4.3,21.4],[23.3,2.2,22.3],[23.7,0.1,22.9],[23.9,-1.6,23.3],[24,-2.5,23.4]]]},
  'infraorbital-artery':{radius:[.5,.5],touch:[INFRAORBITAL,'FJ3269','FJ3394','FJ3287','FJ3273'],paths:[infraorbitalCourse.map(([x,y,z])=>[x+1.1,y-.3,z])]},
 };
 const builtTubes={};
 // development only (EYE_FIT=1): push the points of the artery paths out of the structures they may not touch, then print them to be pasted above
 const unitV=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l);},cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const fitPath=(points,r,touch,others,fixedPts)=>{
  const meshes=[...neighbours,'VH_M_sclera_L',...Object.keys(others)].filter(n=>!touch.includes(n)).map(n=>others[n]??(n==='VH_M_sclera_L'?{positions:sclera,indices:globeParts.find(g=>g.id===n).indices}:orbit.find(p=>p.id===n)));
  // resample at about 1 mm
  let P=[];for(let i=0;i+1<points.length;i++){const a=points[i],b=points[i+1],n=Math.max(1,Math.round(Math.hypot(...sub3(b,a))));for(let k=0;k<n;k++)P.push(a.map((v,j)=>v+(b[j]-v)*k/n));}P.push(points[points.length-1]);
  const keep=P.map(p=>fixedPts.some(f=>Math.hypot(...sub3(p,f))<.01));keep[0]=keep[P.length-1]=true;keep[1]=true;
  const need=r+(+process.env.EYE_NEED||.24),dist=q=>{let m=Infinity;const w=toWorld(...q);for(const g of meshes){const d=closest(w,g.positions,g.indices)/MM;if(d<m)m=d;}return m;};
  // first a search on the disc across the path at each point (radius up to 1.8 mm): the place with the most room, a little favouring the original
  for(let pass=0;pass<2;pass++){P=P.map((p,i)=>{if(keep[i])return p;const t=unitV(sub3(P[Math.min(i+1,P.length-1)],P[Math.max(i-1,0)])),u=unitV(cross3(t,Math.abs(t[1])<.9?[0,1,0]:[1,0,0])),v=cross3(t,u);
    let best=p,score=Math.min(dist(p)-need,0);if(score>=0)return p;
    for(let rr=.3;rr<=1.81;rr+=.3)for(let a=0;a<12;a++){const c=Math.cos(a/12*2*Math.PI)*rr,d2=Math.sin(a/12*2*Math.PI)*rr,q=p.map((x,k)=>x+u[k]*c+v[k]*d2),sc=Math.min(dist(q)-need,0)-.02*rr;if(sc>score){score=sc;best=q;}}
    return best;});
   P=P.map((p,i)=>keep[i]||i===0||i===P.length-1?p:p.map((v,k)=>.6*v+.2*(P[i-1][k]+P[i+1][k])));}
  for(let it=0;it<150;it++){let moved=0;
   P=P.map((p,i)=>{if(keep[i])return p;const d=dist(p);if(d>=need)return p;const h=.15,g=[0,1,2].map(k=>{const a=[...p],b=[...p];a[k]+=h;b[k]-=h;return (dist(a)-dist(b))/(2*h);}),l=Math.hypot(...g)||1;moved++;return p.map((v,k)=>v+g[k]/l*Math.min(.5,need-d+.1));});
   if(it%3===2)P=P.map((p,i)=>keep[i]||i===0||i===P.length-1?p:p.map((v,k)=>.6*v+.2*(P[i-1][k]+P[i+1][k])));
   if(!moved)break;}
  return P.filter((p,i)=>i%2===0||i===P.length-1).map(p=>p.map(v=>+v.toFixed(1)));
 };
 if(process.env.EYE_FIT){const done={},mk=(paths,r)=>{const pc=paths.map(q=>tubeMesh(q,r,r)),pos=[],ix=[];for(const q of pc){const b=pos.length/3;for(let k=0;k<q.pos.length;k+=3)pos.push(...toWorld(q.pos[k],q.pos[k+1],q.pos[k+2]));for(const x of q.idx)ix.push(x+b);}return {positions:new Float32Array(pos),indices:new Uint32Array(ix)};};for(const [id,v] of [...Object.entries(VEINS),...Object.entries(NERVES)])done[id]=mk(v.paths,v.radius[1]);for(const [id,a] of Object.entries(ARTERIES)){if(process.env.EYE_FIT!=='1'&&!process.env.EYE_FIT.split(',').includes(id))continue;const fixedPts=a.fixed??[];a.paths=a.paths.map(pts=>fitPath(pts,a.radius[1],a.touch,done,fixedPts));console.log('FIT',id,JSON.stringify(a.paths));{const pc=a.paths.map(q=>tubeMesh(q,a.radius[1],a.radius[0])),pos=[],ix=[];for(const q of pc){const b=pos.length/3;for(let k=0;k<q.pos.length;k+=3)pos.push(...toWorld(q.pos[k],q.pos[k+1],q.pos[k+2]));for(const x of q.idx)ix.push(x+b);}done[id]={positions:new Float32Array(pos),indices:new Uint32Array(ix)};}}}
 for(const [id,{radius:[r0,r1],paths,touch=[]}] of [...Object.entries(VEINS),...Object.entries(NERVES),...Object.entries(ARTERIES)]){
  const pieces=paths.map(points=>tubeMesh(points,r1,r0)),clear={},inside={},where={};
  // clearance along each centre line, sampled every 0.5 mm: distance to the surface of each neighbour minus the tube radius
  for(const points of paths){
   for(let i=0;i+1<points.length;i++){const [a,b]=[points[i],points[i+1]],len=Math.hypot(...sub3(b,a)),steps=Math.max(1,Math.ceil(len/.5));
    for(let s=0;s<=steps;s++){const t=s/steps,q=toWorld(...a.map((v,k)=>v+(b[k]-v)*t)),r=r1*MM;
     for(const n of [...neighbours,'VH_M_sclera_L',...Object.keys(builtTubes)]){const part=builtTubes[n]??(n==='VH_M_sclera_L'?{positions:sclera,indices:globeParts.find(g=>g.id===n).indices}:orbit.find(p=>p.id===n));const d=(closest(q,part.positions,part.indices)-r)/MM;
      if(touch.includes(n)){if(!(n in inside)||d<inside[n])inside[n]=d;continue;}if(!(n in clear)||d<clear[n]){clear[n]=d;if(process.env.EYE_DEV)where[n]=a.map((v,k)=>+(v+(b[k]-v)*t).toFixed(1));}}}}
  }
  const worst=Object.entries(clear).sort((a,b)=>a[1]-b[1]).slice(0,4);
  if(process.env.EYE_DEV){for(const [n,d] of Object.entries(clear))if(d<.2)console.log('DEV',id,'meets',n,d.toFixed(2),JSON.stringify(where[n]));for(const [n,d] of Object.entries(inside))if(d<-r1)console.log('DEV',id,'inside',n,d.toFixed(2));}
  else if(worst[0][1]<.2)throw new Error(`${id}: tube meets ${worst[0][0]} (clearance ${worst[0][1].toFixed(2)} mm)`);
  if(!process.env.EYE_DEV)for(const [n,d] of Object.entries(inside))if(d<-r1)throw new Error(`${id}: centre line runs inside ${n} (${d.toFixed(2)} mm)`);
  const count=pieces.reduce((m,q)=>m+q.pos.length,0),positions=new Float32Array(count),indices=new Uint32Array(pieces.reduce((m,q)=>m+q.idx.length,0));
  let v=0,i=0;for(const q of pieces){for(let k=0;k<q.pos.length;k+=3)positions.set(toWorld(q.pos[k],q.pos[k+1],q.pos[k+2]),v+k);for(const x of q.idx)indices[i++]=x+v/3;v+=q.pos.length;}
  if(!ARTERIES[id]?.joinTo)add(id,positions,vertexNormals(positions,indices),indices);builtTubes[id]={positions,indices};
  fitted[id]={built:'tube through the gaps of the orbit (schematic)',nearestMm:Object.fromEntries(worst.map(([n,d])=>[n,+d.toFixed(2)])),...(id in ARTERIES?{course:paths.map(q=>q.map(p=>toWorld(...p).map(round)))}:{})};
 }
// the ophthalmic artery with its terminal part (a schematic tube from where the atlas artery still lies in the orbit, forward under the roof to the upper
// medial corner, where it divides into the supratrochlear and dorsal nasal arteries; 使用者 2026-12-24): one part, so it is selected as one structure
{const oa=orbit.find(p=>p.id==='FJ1695M'),end=builtTubes['ophthalmic-artery-end'],n=oa.positions.length/3,positions=new Float32Array([...oa.positions,...end.positions]),indices=new Uint32Array([...oa.indices,...Array.from(end.indices,x=>x+n)]);
 add('FJ1695M',positions,new Float32Array([...oa.normals,...vertexNormals(end.positions,end.indices)]),indices);}
}

const bin=Buffer.concat(segments),gz=gzipSync(bin,{level:9});
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(new URL('eye-atlas.bin.gz',out),gz);
fs.writeFileSync(new URL('eye-atlas.json',out),JSON.stringify({
 side:'left',bytes:bin.length,gzip:'models/eye/eye-atlas.bin.gz',gzipBytes:gz.length,
 // Globe frame in package coordinates: centre, anterior direction of the optical axis and axial length.
 globe:{center:bCenter.map(round),axis:[0,0,1],length:round(bLength)},
 fitted,
 openings,
 sources:{orbit:'BodyParts3D 4.0',globe:{name:'Human Reference Atlas, 3D Reference Object Library, eye-male-left v1.3',url:GLOBE_URL,sha256:GLOBE_SHA256,sourceTriangles,triangles:globeTriangles,scale:round(scale),mirrored:mirror<0}},
 parts,
}));
console.log(`eye-atlas: ${parts.length} parts (${ORBIT_IDS.length} orbit, ${globe.length} globe), globe ${sourceTriangles} -> ${globeTriangles} triangles, scale ${scale.toFixed(4)}, mirrored ${mirror<0}, ${(bin.length/1e6).toFixed(2)} MB (${(gz.length/1e6).toFixed(2)} MB gzip)`);
