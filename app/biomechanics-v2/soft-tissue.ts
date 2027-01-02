import {Box3,Matrix4,Quaternion,Vector3} from 'three';
import type {Atlas,Part,PartTransform} from '../anatomy';
import {createSkeletonRig,type Side} from './skeleton';
import rawBindings from './tissue-bindings.json';
import paokaoBindings from './paokao-bindings.json';
import tendonBindings from './tendon-bindings.json';
import vesselEndBindings from './vessel-end-bindings.json';
import rawNerves from './nerve-bindings.json';
import rawShoulderAttachments from './shoulder-attachments.json';
import rawSerratusAttachments from './serratus-attachments.json';
import rawThoracicCables from './thoracic-cables.json';
import rawScapularBranches from './scapular-branches.json';
import rawClavicleBranches from './clavicle-branches.json';
import rawPectoralFollowers from './pectoral-followers.json';
import {DIGIT_FRAMES,digitBoneIds,withDigitWeights,digitClearanceOf,posedChain,keepOnBone,type DigitClearance} from './digits';
export type DeltoidFollowers=Record<string,{side:string;vertexCount:number;positionHash:number;progress:number[];hostWeights:number[][];nodes:number[];samples:[string,number][];patches:[number,number][][]}>;
let deltoidFollowers:DeltoidFollowers={};
// Loaded with the peripheral nerves, not duplicated in the entry and worker.
export function setDeltoidFollowers(parts:DeltoidFollowers){deltoidFollowers=parts;}

/** Smooth, rest-space surface displacement transfer. Fixed overlapping source
 * patches avoid discontinuities from nearest-face switches or folded normals.
 * The source nerve's shape and proximal axillary collar are preserved. */
export function followDeltoidSurface(name:string,base:Float32Array,out:Float32Array,getHost:(id:string)=>{base:Float32Array;posed:Float32Array}|undefined){
 const fit=deltoidFollowers[name];if(!fit)return;
 const hosts=new Map([...new Set(fit.samples.map(s=>s[0]))].map(id=>[id,getHost(id)]));
 if([...hosts.values()].some(host=>!host))return;
 for(let i=0;i<fit.vertexCount;i++){
  const t=fit.progress[i];if(t===0)continue;
  let dx=0,dy=0,dz=0,weight=0;
  for(const [sample,w] of fit.patches[fit.nodes[i]]){
   const [id,index]=fit.samples[sample];
   const host=hosts.get(id)!;
   dx+=w*(host.posed[index*3]-host.base[index*3]);
   dy+=w*(host.posed[index*3+1]-host.base[index*3+1]);
   dz+=w*(host.posed[index*3+2]-host.base[index*3+2]);weight+=w;
  }
  if(weight<1e-10)continue;
  out[i*3]+=t*(base[i*3]+dx/weight-out[i*3]);
  out[i*3+1]+=t*(base[i*3+1]+dy/weight-out[i*3+1]);
  out[i*3+2]+=t*(base[i*3+2]+dz/weight-out[i*3+2]);
 }
}
const pectoralFollowers=rawPectoralFollowers.parts as Record<string,{side:string;vertexCount:number;positionHash:number;progress:number[];fan:{originFrame:number;insertionFrame:number;tip:number[];minX:number;spanX:number}}>;
const clavicleBranches=rawClavicleBranches.parts as Record<string,{side:string;vertexCount:number;positionHash:number;distance:number[];fromTrunk:number[]}>;
const scapularBranches=rawScapularBranches.parts as Record<string,{side:string;vertexCount:number;positionHash:number;progress:number[]}>;
const shoulderAttachments={...rawShoulderAttachments.parts,...rawSerratusAttachments.parts} as Record<string,{name:string;vertexCount:number;positionHash:number;originFrame:number;insertionFrame?:number;weight:number[]}>;

export type Profile='pectoralPath'|'axillaryCable'|'path'|'trunk'|'humeral'|'sheetMuscle'|'deltoid'|'chest'|'cuff'|'biceps'|'triceps'|'arm'|'coraco'|'forearm'|'hand'|'scapular'|'clavicular'|'shoulderJoint'|'elbowJoint'|'wristJoint';
/** `box`: for a muscle that was cut into muscle and tendon parts (scripts/tendon/*.mjs), the bounds of the WHOLE muscle; every part is skinned with the weights the single mesh had, so the join never opens. */
export interface TissueBinding {name:string;side:Side;profile:Profile;box?:[number[],number[]]}
export const tissueBindings={...rawBindings,...tendonBindings.tissue,...paokaoBindings.tissue,...vesselEndBindings.tissue} as unknown as Record<string,TissueBinding>;
export const nerveBindings=rawNerves as Record<string,{side:Side;profile:'path'}>;

/** One rest-space carrier for connected upper-limb branches. Names determine
 * atlas identity, but must not select incompatible transforms at junctions. */
export function resolveNeurovascularProfile(_name:string,_fallback:Profile='path'):Profile{
 return 'path';
}
/** Muscle deformation classification.
 * Broad pectoralis-major parts are fibre sheets: broad thoracic/clavicular
 * origins stay attached while the narrow humeral insertion follows the arm.
 * Other muscles keep their specialised profiles until separately validated.
 */
export function resolveMuscleProfile(name:string,fallback:Profile):Profile{
 const n=name.toLowerCase();
 // Pectoralis major is a broad thoracic fan with a narrow humeral insertion.
 // The fan uses attachment-driven fibre extension instead of rotating its
 // broad thoracic belly with the arm.
 if(/pectoralis major/.test(n))return 'pectoralPath';
 return fallback;
}
// Common frame palette: trunk, clavicle, scapula, humerus, ulna, radius, hand, then one frame per moving digit bone (thumb metacarpal and phalanges, finger phalanges; see digits.ts).
export const FRAMES=['root','clavicle','scapula','humerus','ulna','radius','hand',...DIGIT_FRAMES] as readonly string[];
export interface ThoraxWrap {centerZ:number;radiusX:number;radiusZ:number}
export interface SoftRig {side:Side;ids:(string|undefined)[];shoulder:Vector3;elbow:Vector3;wrist:Vector3;groups:Record<string,Box3>;radius:Vector3;ulna:Vector3;thorax:ThoraxWrap;handTipY:number;digitalLandmarks:{source:Vector3;target:Vector3}[]}
export interface FibreGuide {centres:Vector3[];indices:Uint8Array;weights:Float32Array;coordinates:Float32Array;axis:Vector3;origin:Vector3;length:number}
export interface FibreGuide {alignSections?:boolean}
export interface SkinBinding {follower?:{parent:SkinBinding;progress:number[];even?:boolean}}
/** Latissimus dorsi: a long sheet from the lower back to the humerus. Blending each vertex with its own image under the humeral rotation swings the
 * lower belly (30 cm from the shoulder) through a wide arc and draws the sheet out to three times its length at the end of flexion with abduction.
 * `reach` is the rest position of the humeral insertion: the humeral share of the belly is half the travel of that point and half the vertex's own image
 * (REACH_SHARE). The travel alone lifts the lower border off the lower ribs; the image alone gives the threefold stretch. */
export interface SkinBinding {reach?:Vector3}
const REACH_TURN=.8,REACH_SHARE=.5;
export interface SkinBinding {/** keep the rest edge lengths after skinning (short muscles across a joint band) */relax?:boolean}
/** Weights for the coarse live preview (the GPU blend shown while a pose is being dragged and on a side that is not being solved), when the binding's own
 * weights are not a fair picture of where the solver puts it (a pectoral follower: see bindTissue). */
export interface SkinBinding {preview?:{indices:Uint8Array;weights:Float32Array;lbs:boolean}}
/** A vessel-end piece whose vessel is moved by a solver: each tube (`vertices`) rides rigidly on the vessel vertex it starts on (`pin`) and turns with the vessel surface around it (`anchors`). See alignEndPiece. */
export interface SkinBinding {attach?:{main:SkinBinding;mainBase:Float32Array;posed:Float32Array;field:Pick<SkinBinding,'indices'|'weights'>;components:{vertices:Uint32Array;anchors:Uint32Array;pin:number;along:Float32Array;far:number}[]}}
interface CableSource {side:string;vertexCount:number;positionHash:number;nodes:number[][];stations:number[];edges:number[][];vertexEdges:number[];fractions:number[]}
interface CableGuide {source:CableSource;centres:Vector3[];rootWeights:number[];parentIndices:Uint8Array;parentWeights:Float32Array;lengths:number[];freeNodes:number[];freeIndex:Int32Array;factor:Float64Array}
const thoracicCables=rawThoracicCables.parts as Record<string,CableSource>;
/** `clear`: vertices that ride on a digit, with the digit and their rest distance from its bone line (see keepOnBone in digits.ts). */
export interface DigitClearanceSet{side:Side;index:Uint32Array;items:DigitClearance[];/** with the triangles of the mesh: the corrections are spread over the neighbouring vertices (two rings), see smoothClearance */mesh?:ClearanceMesh}
/** The vertices around the corrected ones, in CSR form: `vertices[k]` has the neighbours `list[start[k]..start[k+1])` (indices into `vertices`), `of[j]` is the position of set member j in `vertices`. */
interface ClearanceMesh{vertices:Uint32Array;start:Uint32Array;list:Uint32Array;of:Uint32Array}
export interface SkinBinding {clear?:DigitClearanceSet;cable?:CableGuide;wrap?:ThoraxWrap;fibre?:FibreGuide;indices:Uint8Array;weights:Float32Array;belly:Float32Array;radial:Float32Array;longitudinal?:Float32Array;restAxis?:Vector3;sheetOriginFrame?:number;origin:Vector3;insertion:Vector3;originWeights:number[];insertionWeights:number[];restLength:number;profile:Profile;fan?:{originFrame:number;insertionFrame:number;tip:Vector3;minX:number;spanX:number}}
export function makeSoftRig(atlas:Atlas,side:Side):SoftRig|null{
 const rig=createSkeletonRig(atlas,side);if(!rig.valid)return null;
 const node=(id:string)=>rig.nodes.find(n=>n.id===id)!;
 const groups:Record<string,Box3>={};
 for(const p of atlas.parts){const b=tissueBindings[p.id];if(!b||b.name!==p.name||b.side!==side)continue;
  const key=b.profile,bb=b.box??p.bounds;groups[key]??=new Box3();groups[key].union(new Box3(new Vector3().fromArray(bb[0]),new Vector3().fromArray(bb[1])));
 }
 const center=(id:string)=>{const p=atlas.parts.find(p=>p.id===node(id).partIds[0])!;return new Vector3().fromArray(p.bounds[0]).add(new Vector3().fromArray(p.bounds[1])).multiplyScalar(.5);};
 const sourceTips=[[.23294473,.72658675,.07827127],[.2544531,.7137407,.08966618],[.28421846,.70268024,.09161239],[.31737652,.71126334,.08250995],[.32835086,.77373981,.06288589]];
 const fingers=['little finger','ring finger','middle finger','index finger','thumb'],sign=side==='left'?1:-1;
 const digitalLandmarks=fingers.map((finger,i)=>{const p=atlas.parts.find(p=>p.name===`Distal phalanx of ${side} ${finger}`);if(!p)throw new Error(`Missing distal landmark: ${side} ${finger}`);return{source:new Vector3(sign*sourceTips[i][0],sourceTips[i][1],sourceTips[i][2]),target:new Vector3((p.bounds[0][0]+p.bounds[1][0])*.5,p.bounds[0][1]-.001,p.bounds[1][2]-.002)};});
 const ribs=new Box3();for(const p of atlas.parts)if(p.system==='skeletal'&&/ rib$/i.test(p.name))ribs.union(new Box3(new Vector3().fromArray(p.bounds[0]),new Vector3().fromArray(p.bounds[1])));
 const thorax={centerZ:(ribs.min.z+ribs.max.z)/2,radiusX:Math.max(Math.abs(ribs.min.x),Math.abs(ribs.max.x)),radiusZ:(ribs.max.z-ribs.min.z)/2};
 return{side,digitalLandmarks,thorax,// the hand frame is carried by a carpal bone: it moves with the wrist only (the first bone of the 'hand' group is a distal phalanx, which now has a pose of its own)
 ids:[undefined,...['clavicle','scapula','humerus','ulna','radius','carpus'].map(id=>node(id).partIds[0]),...digitBoneIds(side)],shoulder:node('humerus').pivot.clone(),elbow:node('ulna').pivot.clone(),wrist:node('carpus').pivot.clone(),groups,handTipY:Math.min(...atlas.parts.filter(p=>node('hand').partIds.includes(p.id)).map(p=>p.bounds[0][1])),radius:center('radius'),ulna:center('ulna')};
}
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const smooth=(x:number)=>{x=clamp(x);return x*x*(3-2*x);};
const range=(x:number,a:number,b:number)=>smooth((x-a)/Math.max(1e-6,b-a));
function pair(a:number,b:number,t:number){const w=[0,0,0,0,0,0,0];w[a]=1-t;w[b]+=t;return w;}
/** One shared, continuous spatial field for every vessel/nerve segment.
 * No per-segment centre decisions: equal rest points map to equal posed points.
 */
export function pathWeights(rig:SoftRig,x:number,y:number,z:number):number[]{
 const e=range(rig.elbow.y-y,-.055,.065),w=range(rig.wrist.y-y,-.035,.035);
 const lateral=range(Math.abs(x),.035,Math.max(.07,Math.abs(rig.shoulder.x)-.035));
 const arm=range(rig.shoulder.y-y,-.015,.105);
 const dR=Math.hypot(x-rig.radius.x,z-rig.radius.z),dU=Math.hypot(x-rig.ulna.x,z-rig.ulna.z);
 const radial=dU/(dR+dU+1e-9); // continuous, identical across adjacent segments
 // Posteromedial shoulder branches belong to the scapular carrier, not the
 // elevated humerus. Use one spatial partition for every nerve/vessel object
 // so coincident branch junctions cannot separate because of their names.
 const posterior=range(rig.shoulder.z-z,0,.075);
 const medial=1-range(Math.abs(x),Math.abs(rig.shoulder.x)-.025,Math.abs(rig.shoulder.x)+.025);
 const proximal=range(y,rig.elbow.y+.025,rig.elbow.y+.125);
 const humeralRaw=lateral*arm*(1-e),scapular=humeralRaw*posterior*medial*proximal;
 // Vessels and nerves of the lateral chest wall (mammary and pectoral branches …) lie beside the arm but belong to the trunk: above the elbow the humeral share fades
 // with the distance from the humerus axis, so they stay with the ribs instead of being dragged along with the raised arm.
 const sx=rig.shoulder.x,sy=rig.shoulder.y,sz=rig.shoulder.z,ax=rig.elbow.x-sx,ay=rig.elbow.y-sy,az=rig.elbow.z-sz;
 const t=Math.min(1,Math.max(0,((x-sx)*ax+(y-sy)*ay+(z-sz)*az)/(ax*ax+ay*ay+az*az+1e-9)));
 const axisDistance=Math.hypot(x-(sx+ax*t),y-(sy+ay*t),z-(sz+az*t));
 const humeral=Math.max(scapular,humeralRaw*(y>=rig.elbow.y?1-range(axisDistance,.06,.12):1));
 return[1-lateral+(humeralRaw-humeral),lateral*(1-arm)*(1-e),scapular,humeral-scapular,lateral*e*(1-w)*(1-radial),lateral*e*(1-w)*radial,lateral*e*w];
}
/** Continuous thorax-to-humerus field for axillary nerves/vessels.
 * It depends only on world position, so equal rest points on adjacent source
 * meshes remain coincident after deformation.
 */
export function axillaryCableWeights(rig:SoftRig,x:number,y:number,z:number):number[]{
 // Use the same proximal-to-distal field as the subclavian/axillary/brachial
 // parent vessels. The old height envelope assigned MORE humeral rotation
 // to the proximal bundle than the distal bundle, folding it back on itself.
 return pathWeights(rig,x,y,z);
}
/** Register the separate legacy nerve atlas to this atlas BEFORE skinning.
 * Five source digit landmarks are measured from decoded digital nerve branches.
 * A shared 3-D displacement field preserves branch joins; the wrist stays fixed.
 * This is rest-pose registration, not clipping or removal of posed nerve tips.
 */
export function registerNerveRest(rig:SoftRig,positions:Float32Array):void{
 // Digit endpoints measured in the decoded legacy GLB; target landmarks
 // follow each atlas distal phalanx, with a 1 mm distal soft-tissue allowance.
 // A shared smooth 3-D displacement field preserves cross-mesh branch joins.
 for(let i=0;i<positions.length;i+=3){
  const x=positions[i],y=positions[i+1],z=positions[i+2],t=range(.84-y,0,.06);if(t===0)continue;
  let total=0,dx=0,dy=0,dz=0;
  for(const {source:a,target:b} of rig.digitalLandmarks){const d=(x-a.x)**2+(y-a.y)**2+(z-a.z)**2,w=1/Math.max(1e-14,d*d);total+=w;dx+=w*(b.x-a.x);dy+=w*(b.y-a.y);dz+=w*(b.z-a.z);}
  positions[i]+=t*dx/total;positions[i+1]+=t*dy/total;positions[i+2]+=t*dz/total;
 }
}
/** Frame weights of a point: the arm weighting (trunk … hand), with the hand's share handed on to the digit frames where the point lies in a finger. */
export function weightsAt(rig:SoftRig,profile:Profile,p:Vector3,box:Box3,name=''):number[]{
 return withDigitWeights(rig.side,armWeightsAt(rig,profile,p,box,name),p.x,p.y,p.z,FRAMES.length,name);
}
function armWeightsAt(rig:SoftRig,profile:Profile,p:Vector3,box:Box3,name=''):number[]{
 const c=box.getCenter(new Vector3()),size=box.getSize(new Vector3());
 const down=clamp((box.max.y-p.y)/Math.max(.01,size.y));
 const lateral=clamp((Math.abs(p.x)-Math.min(Math.abs(box.min.x),Math.abs(box.max.x)))/Math.max(.01,size.x));
 if(profile==='trunk')return pair(0,0,1);
 if(profile==='humeral')return pair(3,3,1);
 if(profile==='sheetMuscle')return pair(0,3,range(lateral,.10,.90));
 if(profile==='axillaryCable')return axillaryCableWeights(rig,p.x,p.y,p.z);
 if(profile==='pectoralPath'){
  const minAbs=Math.min(Math.abs(box.min.x),Math.abs(box.max.x)),maxAbs=Math.max(Math.abs(box.min.x),Math.abs(box.max.x));
  const t=(Math.abs(p.x)-minAbs)/Math.max(1e-6,maxAbs-minAbs);
  // Spread insertion displacement over the full fibre length. The clavicular
  // origin rides with the clavicle; other origins stay on the thorax.
  return pair(/clavicular part/i.test(name)?1:0,3,clamp(t));
 }

 if(profile==='shoulderJoint'){
  const n=name.toLowerCase();
  if(/coraco-?acromial/.test(n))return pair(2,2,1);
  // Both transverse scapular ligaments bridge the suprascapular notch / spinoglenoid notch: one bone, the scapula. (Under the generic rule below they were half scapula, half humerus and stretched 12 times at 150 degrees.)
  if(/transverse scapular|suprascapular/.test(n))return pair(2,2,1);
  // First rib and costal cartilage below, clavicle above, 2 cm from the sternoclavicular joint: nothing of it belongs to the scapula or the humerus. A blend
  // of thorax and clavicle draws this short band out to three to five times its length at the end of the range (stability check: shoulder abduction 120 and flexion 150), so it stays on the first rib as one piece.
  if(/costoclavicular|clavipectoral/.test(n))return pair(0,0,1);
  // The conoid and trapezoid ligaments are the two parts of the coracoclavicular ligament (clavicle to coracoid): they are named by part, so the name rule has to list them too; without it they fell to the generic glenohumeral blend below (scapula to humerus) and were drawn out to five times their length at shoulder abduction 180 degrees.
  if(/acromio-?clavicular|coraco-?clavicular|\bconoid ligament\b|\btrapezoid ligament\b/.test(n))return pair(1,2,range(lateral,.10,.90));
  return pair(2,3,range(lateral,.18,.92));
 }
 if(profile==='elbowJoint'){
  const n=name.toLowerCase(),dR=Math.hypot(p.x-rig.radius.x,p.z-rig.radius.z),dU=Math.hypot(p.x-rig.ulna.x,p.z-rig.ulna.z);
  const distal=/annular|radial/.test(n)?5:/ulnar/.test(n)?4:(dR<dU?5:4);
  return pair(3,distal,range(down,.08,.92));
 }
 if(profile==='wristJoint'){
  const n=name.toLowerCase();
  if(/intercarpal|carpometacarp|metacarpophalangeal|interphalangeal|palmar aponeurosis/.test(n))return pair(6,6,1);
  const dR=Math.hypot(p.x-rig.radius.x,p.z-rig.radius.z),dU=Math.hypot(p.x-rig.ulna.x,p.z-rig.ulna.z),prox=dR<dU?5:4;
  return pair(prox,6,range(down,.08,.92));
 }
 if(profile==='path')return pathWeights(rig,p.x,p.y,p.z);
 if(profile==='forearm'){
  const n=name.toLowerCase();
  // Bone-to-bone forearm muscles must not inherit wrist movement.
  if(/pronator quadratus/.test(n)){
   const axis=rig.radius.clone().sub(rig.ulna);axis.y=0;axis.normalize();
   const corners=[new Vector3(box.min.x,0,box.min.z),new Vector3(box.min.x,0,box.max.z),new Vector3(box.max.x,0,box.min.z),new Vector3(box.max.x,0,box.max.z)].map(v=>v.dot(axis));
   return pair(4,5,range(p.dot(axis),Math.min(...corners),Math.max(...corners)));
  }
  if(/brachioradialis/.test(n))return pair(3,5,range(down,0,.85));
  if(/anconeus/.test(n))return pair(3,4,down);
  if(/pronator teres/.test(n))return pair(/ulnar head/.test(n)?4:3,5,down);
  if(/supinator/.test(n)){
   const origin=pair(3,4,range(rig.elbow.y-p.y,-.01,.03)).map(w=>w*(1-down));origin[5]+=down;return origin;
  }
  // Deep origins remain on their forearm carrier. Only distal tendons
  // crossing the wrist acquire the hand transform.
  const ulnar=/carpi ulnaris|digitorum profundus|extensor pollicis longus|extensor indicis/.test(n),frame=ulnar?4:5;
  const deep=/digitorum profundus|pollicis|extensor indicis|ulnar head/.test(n);
  const elbow=deep?1:range(rig.elbow.y-p.y,-.055,.065),wrist=range(rig.wrist.y-p.y,-.035,.035);
  const result=pair(3,frame,elbow);
  if(!deep){
   const dR=Math.hypot(p.x-rig.radius.x,p.z-rig.radius.z),dU=Math.hypot(p.x-rig.ulna.x,p.z-rig.ulna.z),radial=dU/(dR+dU+1e-9);
   result[4]=elbow*(1-radial);result[5]=elbow*radial;
  }
  for(let i=0;i<7;i++)result[i]*=1-wrist;result[6]+=wrist;return result;
 }
 if(profile==='hand')return pair(6,6,1);
 if(profile==='clavicular')return pair(0,1,smooth(lateral));
 if(profile==='scapular'){
  // Pectoralis minor runs from inferior rib origins to the superior
  // coracoid attachment. Its narrow X extent is not its fibre direction.
  if(/pectoralis minor/i.test(name))return pair(0,2,range(1-down,.05,.95));
  // Serratus wraps from anterior/lateral ribs to the POSTERIOR medial
  // scapular border. A lateral-X envelope reverses these attachments.
  if(/serratus anterior/i.test(name))return pair(0,2,range(box.max.z-p.z,size.z*.25,size.z*.90));
  // Distribute extension over the full medial-to-lateral span, but keep the
  // spinal origin and the scapular/clavicular insertion collars (outer 8 %)
  // exactly on their bones so the sheet cannot peel away from them.
  // The descending (upper) trapezius inserts on the lateral third of the CLAVICLE, not the blade: it must ride with the clavicle as
  // it elevates and retracts, otherwise the bone pokes out above the muscle at full elevation.
  if(/descending part of .*trapezius/i.test(name))return pair(0,1,range(lateral,.08,.92));
  return pair(0,2,range(lateral,.08,.92));
 }
 // Latissimus dorsi runs from the lower spine and iliac crest up and out to the humerus. Its change is spread over the whole run along that line (a blend over the last 26 % of |x| had to absorb the whole humeral travel and stretched it 6 to 30 times at 150 degrees of flexion).
 if(profile==='chest'&&/latissimus/i.test(name)){
  const ax=Math.min(Math.abs(box.min.x),Math.abs(box.max.x)),bx=Math.max(Math.abs(box.min.x),Math.abs(box.max.x)),dx=bx-ax,dy=box.max.y-box.min.y,len2=Math.max(1e-6,dx*dx+dy*dy);
  return pair(0,3,range(clamp(((Math.abs(p.x)-ax)*dx+(p.y-box.min.y)*dy)/len2),.08,.97));
 }
 if(profile==='chest')return pair(name.toLowerCase().includes('clavicular')?1:0,3,range(lateral,.72,.98));
 if(profile==='cuff')return pair(2,3,range(lateral,.30,.95));
 if(profile==='coraco')return pair(2,3,range(down,.1,.85));
 if(profile==='deltoid'){
  const distal=range(down,.08,.90),anterior=range(p.z,-.025,.015);
  const w=pair(2,3,distal);w[1]=(1-distal)*anterior;w[2]*=1-anterior;return w;
 }
 const proximal=profile==='biceps'||(profile==='triceps'&&name.toLowerCase().includes('long head'))?2:3;
 const distal=profile==='biceps'?5:4;
 // Keep the triceps belly on the humerus; elbow excursion transitions in
 // the distal 35 mm collar (a source-space approximation, not tendon segmentation).
 const a=range(down,0,.22),b=profile==='triceps'?range(box.min.y+.035-p.y,0,.035):range(down,.62,1);
 const weights=pair(proximal,3,a);for(let i=0;i<7;i++)weights[i]*=1-b;weights[distal]+=b;
 void c;return weights;
}

/** One weight-smoothing pass over the mesh. Each free vertex's frame weights are blended with the mean of its surface
 * neighbours (duplicated normal-seam vertices count as one), then renormalised to the best four. A vertex whose
 * dominant bone weight is already >= .995 is an attachment collar and stays exactly on its bone. */
export function smoothSkinWeights(positions:ArrayLike<number>,triangles:ArrayLike<number>,indices:Uint8Array,weights:Float32Array,frames=FRAMES.length,amount=.5,passes=1){
 const count=weights.length/4,node=new Uint32Array(count),keys=new Map<string,number>();
 for(let i=0;i<count;i++){const key=`${positions[i*3]},${positions[i*3+1]},${positions[i*3+2]}`,first=keys.get(key);if(first===undefined){keys.set(key,i);node[i]=i;}else node[i]=first;}
 const neighbours:Set<number>[]=Array.from({length:count},()=>new Set<number>()),reach=new Map<number,number>();
 // Neighbours count by the inverse of their distance: exported meshes mix 1 mm and 30 mm edges, and a plain mean let one far neighbour drag a vertex's weights away from the vertex 1 mm beside it (an abrupt weight step that stretched the sheet 10-30 times at the joint limit).
 const share=(a:number,b:number)=>1/(.002+Math.hypot(positions[a*3]-positions[b*3],positions[a*3+1]-positions[b*3+1],positions[a*3+2]-positions[b*3+2]));
 for(let t=0;t<triangles.length;t+=3)for(let k=0;k<3;k++){const a=node[triangles[t+k]],b=node[triangles[t+(k+1)%3]];if(a!==b){neighbours[a].add(b);neighbours[b].add(a);}}
 for(let i=0;i<count;i++)if(node[i]===i){let s=0;for(const u of neighbours[i])s+=share(i,u);reach.set(i,s);}
 let dense=new Float32Array(count*frames);
 for(let i=0;i<count;i++)for(let k=0;k<4;k++)dense[i*frames+indices[i*4+k]]+=weights[i*4+k];
 const pinned=new Uint8Array(count);
 for(let i=0;i<count;i++){let max=0;for(let f=0;f<frames;f++)max=Math.max(max,dense[i*frames+f]);pinned[i]=max>=.995?1:0;}
 for(let pass=0;pass<passes;pass++){
  const next=dense.slice();
  for(let i=0;i<count;i++){
   const v=node[i],around=neighbours[v];if(pinned[v]||!around.size)continue;
   let total=0;
   for(let f=0;f<frames;f++){let mean=0;for(const u of around)mean+=dense[u*frames+f]*share(v,u);next[i*frames+f]=(1-amount)*dense[v*frames+f]+amount*mean/reach.get(v)!;total+=next[i*frames+f];}
   for(let f=0;f<frames;f++)next[i*frames+f]/=total;
  }
  dense=next;
 }
 for(let i=0;i<count;i++){
  const entries:{w:number;j:number}[]=[];for(let f=0;f<frames;f++)if(dense[i*frames+f]>1e-5)entries.push({w:dense[i*frames+f],j:f});
  entries.sort((a,b)=>b.w-a.w);const top=entries.slice(0,4),sum=top.reduce((s,e)=>s+e.w,0);
  for(let k=0;k<4;k++){indices[i*4+k]=top[k]?.j??0;weights[i*4+k]=top[k]?top[k].w/sum:0;}
 }
}
/** Weight smoothing for thin tubes (nerves): the same idea as smoothSkinWeights, written for hundreds of meshes at load time. Only the frames the mesh
 * uses are carried, neighbours count equally (the rings of a tube are evenly spaced) and a mesh that hangs on one frame is left alone. */
export function smoothTubeWeights(positions:ArrayLike<number>,triangles:ArrayLike<number>,indices:Uint8Array,weights:Float32Array,passes:number){
 const count=weights.length/4,slot=new Int8Array(256).fill(-1),used:number[]=[];
 for(let i=0;i<count*4;i++)if(weights[i]>0&&slot[indices[i]]<0){slot[indices[i]]=used.length;used.push(indices[i]);}
 const frames=used.length;if(frames<2)return;
 const node=new Uint32Array(count),keys=new Map<string,number>();
 for(let i=0;i<count;i++){const key=`${positions[i*3]},${positions[i*3+1]},${positions[i*3+2]}`,first=keys.get(key);if(first===undefined){keys.set(key,i);node[i]=i;}else node[i]=first;}
 const pairs=new Set<number>();
 for(let t=0;t<triangles.length;t+=3)for(let k=0;k<3;k++){const a=node[triangles[t+k]],b=node[triangles[t+(k+1)%3]];if(a!==b){pairs.add(a*count+b);pairs.add(b*count+a);}}
 const start=new Uint32Array(count+1);for(const p of pairs)start[Math.floor(p/count)+1]++;
 for(let i=0;i<count;i++)start[i+1]+=start[i];
 const fill=start.slice(0,count),list=new Uint32Array(pairs.size);for(const p of pairs){const a=Math.floor(p/count);list[fill[a]++]=p-a*count;}
 let dense=new Float32Array(count*frames),next=new Float32Array(count*frames);
 for(let i=0;i<count;i++)for(let k=0;k<4;k++)if(weights[i*4+k]>0)dense[i*frames+slot[indices[i*4+k]]]+=weights[i*4+k];
 const pinned=new Uint8Array(count);
 for(let i=0;i<count;i++){let max=0;for(let f=0;f<frames;f++)max=Math.max(max,dense[i*frames+f]);pinned[i]=max>=.995?1:0;}
 for(let pass=0;pass<passes;pass++){
  for(let i=0;i<count;i++){
   const v=node[i],from=start[v],to=start[v+1],n=to-from;
   if(pinned[v]||!n){for(let f=0;f<frames;f++)next[i*frames+f]=dense[v*frames+f];continue;}
   let total=0;
   for(let f=0;f<frames;f++){let mean=0;for(let e=from;e<to;e++)mean+=dense[list[e]*frames+f];const w=.5*dense[v*frames+f]+.5*mean/n;next[i*frames+f]=w;total+=w;}
   for(let f=0;f<frames;f++)next[i*frames+f]/=total;
  }
  const swap=dense;dense=next;next=swap;
 }
 const order=new Uint8Array(frames);
 for(let i=0;i<count;i++){
  if(pinned[node[i]])continue;
  for(let f=0;f<frames;f++)order[f]=f;
  const row=dense.subarray(i*frames,i*frames+frames);order.sort((a,b)=>row[b]-row[a]);
  let sum=0;for(let k=0;k<4&&k<frames;k++)sum+=row[order[k]];
  for(let k=0;k<4;k++){const on=k<frames&&row[order[k]]>1e-5;indices[i*4+k]=on?used[order[k]]:0;weights[i*4+k]=on?row[order[k]]/sum:0;}
 }
}
/** Short muscles that lie right across a joint band: the step of the band falls on a few coarse triangles, which are stretched to three times their
 * length at the end of the range. They are solved on the CPU with the rest-length guard of the surface constraints (see shoulder-worker). */
const RELAXED_MUSCLES=/supinator|coracobrachialis/i;
const EVEN_NERVES=/^Superior lateral brachial cutaneous nerve/i;
const SMOOTHED_PROFILES:Profile[]=['chest','scapular','clavicular','coraco'];

/** Store sparse weights once. All deltoid heads use the SAME envelope.
 * Broad sheet muscles use their actual medial/lateral mesh edges as attachment
 * bands. This preserves the fan shape while preventing free cloth-like folds.
 */
/** Centreline point of every vertex of a tube mesh: the surface is relaxed towards the average of its neighbours until each ring has shrunk onto the axis
 * (vertices at the same place are welded first, so caps and seams move with their ring), then put back at its own place along the tube. Weights read at these points are the same all round a ring, so a
 * thin tube cannot be sheared across its width where the weight field changes quickly; along its length it still stretches like the vessel it continues. */
export function tubeCentres(positions:ArrayLike<number>,triangles:ArrayLike<number>,rounds=24):Float32Array{
 const count=positions.length/3,weld=new Int32Array(count),seen=new Map<string,number>();
 for(let i=0;i<count;i++){const k=`${Math.round(positions[i*3]*1e5)},${Math.round(positions[i*3+1]*1e5)},${Math.round(positions[i*3+2]*1e5)}`;let w=seen.get(k);if(w===undefined){w=seen.size;seen.set(k,w);}weld[i]=w;}
 const n=seen.size,links:Set<number>[]=Array.from({length:n},()=>new Set<number>());
 for(let t=0;t<triangles.length;t+=3)for(let k=0;k<3;k++){const a=weld[triangles[t+k]],b=weld[triangles[t+(k+1)%3]];if(a!==b){links[a].add(b);links[b].add(a);}}
 let now=new Float64Array(n*3),next=new Float64Array(n*3);
 for(let i=0;i<count;i++)for(let k=0;k<3;k++)now[weld[i]*3+k]=positions[i*3+k];
 for(let round=0;round<rounds;round++){
  for(let v=0;v<n;v++){const l=links[v];if(!l.size){for(let k=0;k<3;k++)next[v*3+k]=now[v*3+k];continue;}let x=0,y=0,z=0;for(const u of l){x+=now[u*3];y+=now[u*3+1];z+=now[u*3+2];}next[v*3]=(now[v*3]+x/l.size)/2;next[v*3+1]=(now[v*3+1]+y/l.size)/2;next[v*3+2]=(now[v*3+2]+z/l.size)/2;}
  [now,next]=[next,now];
 }
 // Relaxing also pulls the surface along the tube (its ends creep towards the middle). Put every point back at its own place along the axis: the axis is the
 // direction to the furthest relaxed neighbour (neighbours on the same ring have collapsed onto one point, those on the next ring lie along the tube).
 const out=new Float32Array(count*3),axis=new Float64Array(n*3),flat=new Uint8Array(n);
 for(let v=0;v<n;v++){let best=0;for(const u of links[v]){const x=now[u*3]-now[v*3],y=now[u*3+1]-now[v*3+1],z=now[u*3+2]-now[v*3+2],d=x*x+y*y+z*z;if(d>best){best=d;axis[v*3]=x;axis[v*3+1]=y;axis[v*3+2]=z;}}const l=Math.sqrt(best);if(l>2e-4)for(let k=0;k<3;k++)axis[v*3+k]/=l;else flat[v]=1;}
 const placed=new Float64Array(n*3),sum=new Float64Array(n*3),seenCount=new Uint32Array(n);
 for(let i=0;i<count;i++){   // vertices welded together share one centre: the mean of theirs
  const w=weld[i],v=w*3,along=flat[w]?0:(positions[i*3]-now[v])*axis[v]+(positions[i*3+1]-now[v+1])*axis[v+1]+(positions[i*3+2]-now[v+2])*axis[v+2];
  for(let k=0;k<3;k++)sum[v+k]+=now[v+k]+axis[v+k]*along;seenCount[w]++;
 }
 for(let v=0;v<n;v++)for(let k=0;k<3;k++)placed[v*3+k]=sum[v*3+k]/seenCount[v];
 // a cap centre has only its own ring around it (no axis): it takes the centre of that ring
 for(let v=0;v<n;v++)if(flat[v]&&links[v].size){let x=0,y=0,z=0,m=0;for(const u of links[v])if(!flat[u]){x+=placed[u*3];y+=placed[u*3+1];z+=placed[u*3+2];m++;}if(m){placed[v*3]=x/m;placed[v*3+1]=y/m;placed[v*3+2]=z/m;}}
 for(let i=0;i<count;i++)for(let k=0;k<3;k++)out[i*3+k]=placed[weld[i]*3+k];
 return out;
}
/** `sourcePositions`: the positions the stored tables were made from, when `positions` were moved after loading (subclavian-shift.ts); only the scapular-branch hash check reads it. */
export function bindTissue(rig:SoftRig,profile:Profile,positions:ArrayLike<number>,part?:Part,sourceName='',triangles?:ArrayLike<number>,sourcePositions?:ArrayLike<number>):SkinBinding{
 const count=positions.length/3,indices=new Uint8Array(count*4),weights=new Float32Array(count*4),belly=new Float32Array(count),radial=new Float32Array(count*3),longitudinal=new Float32Array(count);
 const own=new Box3();for(let i=0;i<count;i++)own.expandByPoint(new Vector3(positions[i*3],positions[i*3+1],positions[i*3+2]));
 // A part cut from a muscle is bound with the box of the whole muscle (see TissueBinding.box).
 const whole=part?tissueBindings[part.id]?.box:undefined,boxed=!!whole;
 if(whole){own.min.fromArray(whole[0]);own.max.fromArray(whole[1]);}
 // A vessel-end piece shares its vessel's name but not its source mesh: keep it out of the lookups keyed by exact source name (cables, scapular branches, ...).
 const name=part?(part.id?.endsWith('-END')?part.name+' (end)':part.name):sourceName,effectiveProfile=resolveMuscleProfile(name,profile);
 // Each triceps head has its own attachment extent. A union puts shorter
 // heads' origins inside the long head's moving belly coordinates.
 const shared=['deltoid','biceps'].includes(effectiveProfile)?rig.groups[effectiveProfile]:null;
 const box=shared??own;
 let origin:Vector3,insertion:Vector3,minAbs=0,maxAbs=1,spanAbs=1;

 if(effectiveProfile==='sheetMuscle'){
  minAbs=Math.min(Math.abs(own.min.x),Math.abs(own.max.x));maxAbs=Math.max(Math.abs(own.min.x),Math.abs(own.max.x));spanAbs=Math.max(1e-6,maxAbs-minAbs);
  const originSum=new Vector3(),insertionSum=new Vector3();let originCount=0,insertionCount=0;
  for(let i=0;i<count;i++){
   const p=new Vector3(positions[i*3],positions[i*3+1],positions[i*3+2]),t=clamp((Math.abs(p.x)-minAbs)/spanAbs);
   if(t<=.12){originSum.add(p);originCount++;}
   if(t>=.88){insertionSum.add(p);insertionCount++;}
  }
  const center=own.getCenter(new Vector3());
  origin=originCount?originSum.multiplyScalar(1/originCount):center.clone();
  insertion=insertionCount?insertionSum.multiplyScalar(1/insertionCount):center.clone();
 }else{
  origin=box.getCenter(new Vector3()).setY(box.max.y);
  insertion=box.getCenter(new Vector3()).setY(box.min.y);
 }

 const restVector=insertion.clone().sub(origin),restLength=Math.max(restVector.length(),1e-6),restAxis=restVector.clone().normalize();
 // A vessel-end piece is a set of thin tubes: its weights are read on the centreline of each tube (see tubeCentres and alignEndPiece).
 const centres=triangles&&part?.id?.endsWith('-END')?tubeCentres(positions,triangles):undefined;
 for(let i=0;i<count;i++){
  const p=new Vector3(positions[i*3],positions[i*3+1],positions[i*3+2]);
  const raw=weightsAt(rig,effectiveProfile,centres?new Vector3(centres[i*3],centres[i*3+1],centres[i*3+2]):p,box,name),entries=raw.map((w,j)=>({w,j})).filter(x=>x.w>0).sort((a,b)=>b.w-a.w).slice(0,4),total=entries.reduce((s,x)=>s+x.w,0);
  for(let k=0;k<entries.length;k++){indices[i*4+k]=entries[k].j;weights[i*4+k]=entries[k].w/total;}
  const t=effectiveProfile==='sheetMuscle'?clamp((Math.abs(p.x)-minAbs)/spanAbs):clamp(p.clone().sub(origin).dot(restAxis)/restLength);
  longitudinal[i]=t;
  const r=p.clone().sub(origin.clone().addScaledVector(restVector,t));radial.set(r.toArray(),i*3);
  belly[i]=['biceps','triceps','arm'].includes(effectiveProfile)?Math.sin(Math.PI*t)**2:0;
 }
 // Shoulder attachment patches are fitted against the source bone surfaces.
 // Surface-geodesic influence replaces the old world-axis weight envelope.
 const fitted=part?shoulderAttachments[part.id]:undefined;
 if(fitted&&part?.vertexCount===count){
  let hash=2166136261;for(let i=0;i<positions.length;i++)hash=Math.imul(hash^Math.round(positions[i]*1e7),16777619);
  if(fitted.name!==name||fitted.vertexCount!==count||fitted.positionHash!==(hash>>>0))throw new Error(`Shoulder attachment mesh mismatch: ${name}`);
  indices.fill(0);weights.fill(0);
  const insertionFrame=fitted.insertionFrame??3;
  fitted.weight.forEach((w,i)=>{indices[i*4]=w>.5?insertionFrame:fitted.originFrame;indices[i*4+1]=w>.5?fitted.originFrame:insertionFrame;weights[i*4]=Math.max(w,1-w);weights[i*4+1]=Math.min(w,1-w);});
 }
 // One weight-smoothing pass for broad shoulder sheets (collars at the bones stay fixed).
 if(triangles&&!fitted&&SMOOTHED_PROFILES.includes(effectiveProfile))smoothSkinWeights(positions,triangles,indices,weights);
 // A short skin nerve that lies across the edge of the path field: a few of its millimetre rings took the whole lengthening (three to five times their
 // length at the end of shoulder abduction and flexion). Its weights are spread along the whole tube, so the nerve lengthens evenly.
 if(triangles&&!part&&effectiveProfile==='path'&&EVEN_NERVES.test(name))smoothTubeWeights(positions,triangles,indices,weights,1000);
 let fan:SkinBinding['fan'];
 if(effectiveProfile==='pectoralPath'){
  const minX=Math.min(Math.abs(own.min.x),Math.abs(own.max.x)),maxX=Math.max(Math.abs(own.min.x),Math.abs(own.max.x));
  const tip=new Vector3();let n=0;
  for(let i=0;i<count;i++)if(Math.abs(positions[i*3])>=maxX-.002){tip.add(new Vector3(positions[i*3],positions[i*3+1],positions[i*3+2]));n++;}
  tip.multiplyScalar(1/Math.max(1,n));
  fan={originFrame:/clavicular part/i.test(name)?1:0,insertionFrame:3,tip,minX,spanX:Math.max(.001,maxX-minX)};
 }
 const useForearmFibres=effectiveProfile==='forearm'&&!/pronator quadratus|supinator|anconeus/i.test(name);
 const fibre=(part?.system==='muscular'||boxed)&&(['biceps','triceps','arm'].includes(effectiveProfile)||useForearmFibres)?bindFibreGuide(rig,effectiveProfile,positions,box,name):undefined;
 const sheetOriginFrame=effectiveProfile==='sheetMuscle'&&/clavicular part/i.test(name)?1:effectiveProfile==='sheetMuscle'?0:undefined;
 const wrap=fitted&&/serratus anterior/i.test(name)?rig.thorax:undefined;
 const branch=effectiveProfile==='path'?scapularBranches[name]:undefined;
 if(branch){
  const hashed=sourcePositions??positions;let hash=2166136261;for(let i=0;i<hashed.length;i++)hash=Math.imul(hash^Math.round(hashed[i]*1e7),16777619);
  if(branch.side!==rig.side||branch.vertexCount!==count||branch.progress.length!==count||branch.positionHash!==(hash>>>0))throw new Error('Scapular branch/source mismatch');
  for(let i=0;i<count;i++){
   // Preserve the proximal shared field exactly. Progress follows source
   // topology, so adjacent branches cannot select unrelated centreline edges.
   const t=range(branch.progress[i],.10,.70),raw=pathWeights(rig,positions[i*3],positions[i*3+1],positions[i*3+2]).map(w=>w*(1-t));raw[2]+=t;
   const entries=raw.map((w,j)=>({w,j})).sort((a,b)=>b.w-a.w).slice(0,4),sum=entries.reduce((s,e)=>s+e.w,0);
   for(let k=0;k<4;k++){indices[i*4+k]=entries[k].j;weights[i*4+k]=entries[k].w/sum;}
  }
 }
 // The clavicular branch of the thoraco-acromial artery lies along the clavicle: the vertices that touch the bone (4 mm or less) take the clavicle's own frame, fading back to the
 // field of the position over the next 6 mm (the field gives them a share of the humerus, which carried them 4 cm away from the bone at the end of shoulder flexion and abduction).
 // The ends that join the trunk of the artery (1.5 mm or less from it) keep the field the trunk is carried by, and the clavicle's frame comes in over the next 28.5 mm (a quicker change stretched the branch's edges more than three times).
 const alongBone=effectiveProfile==='path'?clavicleBranches[name]:undefined;
 if(alongBone){
  const hashed=sourcePositions??positions;let hash=2166136261;for(let i=0;i<hashed.length;i++)hash=Math.imul(hash^Math.round(hashed[i]*1e7),16777619);
  if(alongBone.side!==rig.side||alongBone.vertexCount!==count||alongBone.distance.length!==count||alongBone.fromTrunk.length!==count||alongBone.positionHash!==(hash>>>0))throw new Error('Clavicle branch/source mismatch');
  for(let i=0;i<count;i++){
   const t=(1-range(alongBone.distance[i],.004,.010))*range(alongBone.fromTrunk[i],.0015,.03);if(t<=0)continue;
   const raw=new Array(FRAMES.length).fill(0);for(let k=0;k<4;k++)raw[indices[i*4+k]]+=weights[i*4+k]*(1-t);raw[1]+=t;
   const entries=raw.map((w,j)=>({w,j})).filter(x=>x.w>0).sort((a,b)=>b.w-a.w).slice(0,4),sum=entries.reduce((a,e)=>a+e.w,0);
   for(let k=0;k<4;k++){indices[i*4+k]=entries[k]?.j??0;weights[i*4+k]=entries[k]?entries[k].w/sum:0;}
  }
 }
 const deltoidFollower=effectiveProfile==='path'?deltoidFollowers[name]:undefined;
 if(deltoidFollower){
  let hash=2166136261;for(let i=0;i<positions.length;i++)hash=Math.imul(hash^Math.round(positions[i]*1e7),16777619);
  if(deltoidFollower.side!==rig.side||deltoidFollower.vertexCount!==count||deltoidFollower.positionHash!==(hash>>>0))throw new Error('Deltoid nerve/source mismatch');
  for(let i=0;i<count;i++){
   const t=deltoidFollower.progress[i];if(t===0)continue;
   const raw=pathWeights(rig,positions[i*3],positions[i*3+1],positions[i*3+2]).map((w,j)=>w*(1-t)+t*deltoidFollower.hostWeights[i][j]);
   const entries=raw.map((w,j)=>({w,j})).sort((a,b)=>b.w-a.w).slice(0,4),sum=entries.reduce((s,e)=>s+e.w,0);
   for(let k=0;k<4;k++){indices[i*4+k]=entries[k].j;weights[i*4+k]=entries[k].w/sum;}
  }
 }
 const cable=effectiveProfile==='path'&&thoracicCables[name]?bindCable(rig,thoracicCables[name],positions,indices,weights):undefined; let follower:SkinBinding['follower'];
 const source=effectiveProfile==='path'?pectoralFollowers[name]:undefined;
 if(source){
  let hash=2166136261;for(let i=0;i<positions.length;i++)hash=Math.imul(hash^Math.round(positions[i]*1e7),16777619);
  if(source.side!==rig.side||source.vertexCount!==count||source.positionHash!==(hash>>>0))throw new Error('Pectoral follower/source mismatch');
  const parent=bindTissue(rig,'pectoralPath',positions);
  parent.fan={...source.fan,tip:new Vector3().fromArray(source.fan.tip)};
  // a nerve (bound without an atlas part) crosses from its own field to the pectoral sheet at an even rate: the eased crossing of the arteries drew its
  // millimetre rings out to three times their length in the middle of the crossing. The two ends of the crossing (progress .10 and .70) are the same for both.
  follower={parent,progress:source.progress,even:!part};
 }
 const clear=digitClearanceSet(rig.side,positions,indices,weights,count,triangles);
 // A pectoral follower has no fair weights-only picture (it slides with the pectoral sheet, which itself is solved; its own field weights tear it, and
 // carried by one arm bone it swings out of the body with the raised arm): in the live preview it stays on the chest wall (thorax frame, slot 0 of the
 // palette) until the solver has placed it.
 let preview:SkinBinding['preview'];
 if(follower){const pi=new Uint8Array(count*4),pw=new Float32Array(count*4);for(let i=0;i<count;i++)pw[i*4]=1;preview={indices:pi,weights:pw,lbs:false};}
 let reach:Vector3|undefined;
 if(effectiveProfile==='chest'&&/latissimus/i.test(name)){
  reach=new Vector3();let n=0;
  for(let i=0;i<count;i++){let h=0;for(let k=0;k<4;k++)if(indices[i*4+k]===3)h+=weights[i*4+k];if(h>=.97){reach.x+=positions[i*3];reach.y+=positions[i*3+1];reach.z+=positions[i*3+2];n++;}}
  if(n)reach.divideScalar(n);else reach=undefined;
 }
 return{clear,reach,follower,preview,relax:!!(part?.system==='muscular'&&RELAXED_MUSCLES.test(part.name))||undefined,cable,wrap,fibre,indices,weights,belly,radial,longitudinal,restAxis,sheetOriginFrame,fan,origin,insertion,originWeights:weightsAt(rig,effectiveProfile,origin,box,name),insertionWeights:weightsAt(rig,effectiveProfile,insertion,box,name),restLength,profile:effectiveProfile};
}

/** The vertices of a binding that ride on a digit (null when none does). */
function digitClearanceSet(side:Side,positions:ArrayLike<number>,indices:Uint8Array,weights:Float32Array,count:number,triangles?:ArrayLike<number>):DigitClearanceSet|undefined{
 const index:number[]=[],items:DigitClearance[]=[],frameWeights=new Array<number>(FRAMES.length).fill(0),p=new Vector3();
 for(let i=0;i<count;i++){
  let any=false;frameWeights.fill(0);
  for(let k=0;k<4;k++){const f=indices[i*4+k],w=weights[i*4+k];if(w>0){frameWeights[f]+=w;if(f>=7)any=true;}}
  if(!any||weights[i*4]>.999999)continue; // a vertex carried by one frame alone is already rigid with its bone
  const c=digitClearanceOf(side,p.set(positions[i*3],positions[i*3+1],positions[i*3+2]),frameWeights);
  if(c){index.push(i);items.push(c);}
 }
 if(!index.length)return undefined;
 return{side,index:Uint32Array.from(index),items,mesh:triangles?clearanceMesh(index,triangles,count):undefined};
}
/** The corrected vertices and their neighbours up to two rings out, with the edges between them. */
function clearanceMesh(set:number[],triangles:ArrayLike<number>,count:number):ClearanceMesh{
 const neighbours=new Map<number,Set<number>>(),link=(a:number,b:number)=>{if(a===b)return;(neighbours.get(a)??neighbours.set(a,new Set()).get(a)!).add(b);(neighbours.get(b)??neighbours.set(b,new Set()).get(b)!).add(a);};
 // adjacency only where it is needed: grow two rings from the set
 const inRegion=new Uint8Array(count);for(const v of set)inRegion[v]=1;
 for(let ring=0;ring<2;ring++){
  const grow:number[]=[];
  for(let t=0;t<triangles.length;t+=3){const a=triangles[t],b=triangles[t+1],c=triangles[t+2];if(inRegion[a]||inRegion[b]||inRegion[c]){if(!inRegion[a])grow.push(a);if(!inRegion[b])grow.push(b);if(!inRegion[c])grow.push(c);}}
  for(const v of grow)inRegion[v]=1;
 }
 for(let t=0;t<triangles.length;t+=3){const a=triangles[t],b=triangles[t+1],c=triangles[t+2];if(inRegion[a]&&inRegion[b])link(a,b);if(inRegion[b]&&inRegion[c])link(b,c);if(inRegion[c]&&inRegion[a])link(c,a);}
 const vertices:number[]=[],local=new Map<number,number>();for(let v=0;v<count;v++)if(inRegion[v]){local.set(v,vertices.length);vertices.push(v);}
 const start=new Uint32Array(vertices.length+1),list:number[]=[];
 vertices.forEach((v,k)=>{for(const n of neighbours.get(v)??[])list.push(local.get(n)!);start[k+1]=list.length;});
 return{vertices:Uint32Array.from(vertices),start,list:Uint32Array.from(list),of:Uint32Array.from(set.map(v=>local.get(v)!))};
}
const SMOOTH_PASSES=2;
/** Spreads the corrections of keepOnBone over the neighbouring vertices: where every vertex was pushed on its own, the thin ribbons of the long tendons crumpled into slivers at the joints. */
function smoothClearance(mesh:ClearanceMesh,delta:Float32Array){
 const n=mesh.vertices.length,next=new Float32Array(delta.length);
 for(let pass=0;pass<SMOOTH_PASSES;pass++){
  for(let k=0;k<n;k++){
   const from=mesh.start[k],to=mesh.start[k+1];let x=delta[k*3],y=delta[k*3+1],z=delta[k*3+2];
   for(let e=from;e<to;e++){const j=mesh.list[e];x+=delta[j*3];y+=delta[j*3+1];z+=delta[j*3+2];}
   const w=1/(1+to-from);next[k*3]=x*w;next[k*3+1]=y*w;next[k*3+2]=z*w;
  }
  delta.set(next);
 }
}
// Selected thoracic tubes have rib-attached distal courses, not humeral ones.
// Solve a connected centreline and carry the original cross-sections with it.
// Dorsal scapular branches use source-topology skinning above, not the nearest
// centreline embedding below. Thoracodorsal structures retain the shared field.
/** A vessel-end piece (`…-END`) shares its vessel's name but is a separate mesh made of short tubes (connectors, bridges, tapers) that start on the vessel.
 * Its weights come from the same field of world position as the vessel's, read at the centre of each ring of a tube (bindTissue, tubeCentres): read vertex by
 * vertex, the field can change so fast across a tube that neighbouring vertices go to different bones (thorns that fly out of the body when the arm is raised).
 * That carries the piece with its vessel as long as the vessel itself follows the field. Where it does not, the piece takes its motion from the vessel:
 *  - the vessel's own weights where the tube starts are far from the field's (scapular branches bound by source topology …): every ring of the tube takes the
 *    weights of the vessel vertex nearest to its centre;
 *  - the vessel is moved by a solver (pectoral follower, thoracic cable): each tube rides rigidly on the solved vessel vertex it starts
 *    on (`attach`), so it cannot tear away from the vessel.
 * Returns how many vertices were given weights from the vessel. `reach` is the cell size of the search grid. */
export function alignEndPiece(end:SkinBinding,endPositions:ArrayLike<number>,main:SkinBinding,mainPositions:ArrayLike<number>,reach=.006,endTriangles?:ArrayLike<number>):number{
 const mainCount=mainPositions.length/3,count=endPositions.length/3;
 if(!mainCount||!count)return 0;
 const cell=reach,grid=new Map<string,number[]>(),key=(x:number,y:number,z:number)=>`${Math.floor(x/cell)},${Math.floor(y/cell)},${Math.floor(z/cell)}`;
 for(let i=0;i<mainCount;i++){const k=key(mainPositions[i*3],mainPositions[i*3+1],mainPositions[i*3+2]);const a=grid.get(k);if(a)a.push(i);else grid.set(k,[i]);}
 /** Nearest vessel vertex to a point and its distance (grid first, the whole vessel when nothing is within a cell). */
 const closest=(x:number,y:number,z:number):[number,number]=>{
  let best=-1,bestD=Infinity;const kx=Math.floor(x/cell),ky=Math.floor(y/cell),kz=Math.floor(z/cell);
  for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(let dz=-1;dz<=1;dz++)for(const j of grid.get(`${kx+dx},${ky+dy},${kz+dz}`)??[]){const d=(x-mainPositions[j*3])**2+(y-mainPositions[j*3+1])**2+(z-mainPositions[j*3+2])**2;if(d<bestD){bestD=d;best=j;}}
  if(best<0||bestD>cell*cell)for(let j=0;j<mainCount;j++){const d=(x-mainPositions[j*3])**2+(y-mainPositions[j*3+1])**2+(z-mainPositions[j*3+2])**2;if(d<bestD){bestD=d;best=j;}}
  return[best,Math.sqrt(bestD)];
 };
 // tubes of the piece = connected components (vertices welded by position, so caps stay with their tube)
 const parent=new Int32Array(count).map((_,i)=>i),find=(i:number):number=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;},welded=new Map<string,number>();
 for(let i=0;i<count;i++){const k=`${Math.round(endPositions[i*3]*1e5)},${Math.round(endPositions[i*3+1]*1e5)},${Math.round(endPositions[i*3+2]*1e5)}`,w=welded.get(k);if(w===undefined)welded.set(k,i);else parent[find(i)]=find(w);}
 if(endTriangles)for(let t=0;t<endTriangles.length;t+=3){const a=find(endTriangles[t]);parent[find(endTriangles[t+1])]=a;parent[find(endTriangles[t+2])]=a;}
 const groups=new Map<number,number[]>();for(let i=0;i<count;i++){const r=find(i),g=groups.get(r);if(g)g.push(i);else groups.set(r,[i]);}
 const neighbours=new Map<number,Set<number>>(),link=(a:number,b:number)=>{let l=neighbours.get(a);if(!l){l=new Set();neighbours.set(a,l);}l.add(b);};
 if(endTriangles)for(let t=0;t<endTriangles.length;t+=3)for(let k=0;k<3;k++){const a=endTriangles[t+k],b=endTriangles[t+(k+1)%3];link(a,b);link(b,a);}
 const centres=endTriangles?tubeCentres(endPositions,endTriangles):endPositions,solved=!!(main.follower||main.cable);
 // nearest vessel vertex to the centre of each ring (one search per ring: its vertices share the centre)
 const ringCache=new Map<string,[number,number]>(),ring=(i:number)=>{const k=`${Math.round(centres[i*3]*2e4)},${Math.round(centres[i*3+1]*2e4)},${Math.round(centres[i*3+2]*2e4)}`;let r=ringCache.get(k);if(!r){r=closest(centres[i*3],centres[i*3+1],centres[i*3+2]);ringCache.set(k,r);}return r;};
 const dense=(b:SkinBinding,i:number,out:Map<number,number>,scale:number)=>{for(let k=0;k<4;k++){const w=b.weights[i*4+k];if(w>0)out.set(b.indices[i*4+k],(out.get(b.indices[i*4+k])??0)+w*scale);}};
 const field={indices:end.indices.slice(),weights:end.weights.slice()} as SkinBinding;
 const components:{vertices:Uint32Array;anchors:Uint32Array;pin:number;along:Float32Array;far:number}[]=[];let given=0;
 for(const vertices of groups.values()){
  let base=vertices[0],baseD=Infinity,pin=0;for(const i of vertices){const [j,d]=ring(i);if(d<baseD){baseD=d;base=i;pin=j;}}
  const own=new Map<number,number>(),vessel=new Map<number,number>();dense(field,base,own,1);dense(main,pin,vessel,1);
  let apart=0;for(const f of new Set([...own.keys(),...vessel.keys()]))apart+=Math.abs((own.get(f)??0)-(vessel.get(f)??0));
  const whole=solved||apart>.25;   // the vessel does not follow the field here: the tube keeps the vessel's weights along its whole length
  if(!whole){
   // The field read on the centreline already carries the tube with its vessel. Three rounds of averaging with the neighbouring rings take the sharpest
   // steps out of it along the tube (a ring that lies exactly where the field turns from the trunk to the arm).
   if(!endTriangles)continue;
   let now=new Map<number,Map<number,number>>();for(const i of vertices){const w=new Map<number,number>();dense(end,i,w,1);now.set(i,w);}
   for(let round=0;round<3;round++){
    const next=new Map<number,Map<number,number>>();
    for(const i of vertices){const w=new Map<number,number>(),around=neighbours.get(i),share=around?.size?.5/around.size:0;for(const [f,x] of now.get(i)!)w.set(f,x*(around?.size?.5:1));if(around)for(const u of around)for(const [f,x] of now.get(u)??[])w.set(f,(w.get(f)??0)+x*share);next.set(i,w);}
    now=next;
   }
   for(const i of vertices){const top=[...now.get(i)!].sort((p,q)=>q[1]-p[1]).slice(0,4),total=top.reduce((sum,x)=>sum+x[1],0)||1;for(let k=0;k<4;k++){end.indices[i*4+k]=top[k]?.[0]??0;end.weights[i*4+k]=top[k]?top[k][1]/total:0;}}
   continue;
  }
  // (A solved vessel's tube keeps the centreline field as its weights: they are only the coarse preview shown while a pose is dragged, where the vessel
  // itself is shown by the same field.) Otherwise every ring takes the weights of the vessel vertex nearest to its centre.
  if(!solved)for(const i of vertices){const j=ring(i)[0];for(let k=0;k<4;k++){end.indices[i*4+k]=main.indices[j*4+k];end.weights[i*4+k]=main.weights[j*4+k];}given++;}
  if(!solved)continue;
  // the vessel surface the tube starts on: the 24 vessel vertices nearest to the tube's base
  const bx=centres[base*3],by=centres[base*3+1],bz=centres[base*3+2],far=(j:number)=>(bx-mainPositions[j*3])**2+(by-mainPositions[j*3+1])**2+(bz-mainPositions[j*3+2])**2;
  const order=Array.from({length:mainCount},(_,j)=>j).sort((p,q)=>far(p)-far(q));
  // how far along the tube each vertex lies (0 at the base, 1 at the far end), read on the centreline so that it is the same all round a ring
  const along=new Float32Array(vertices.length);let length=0,farthest=base;
  for(let k=0;k<vertices.length;k++){const i=vertices[k];along[k]=Math.hypot(centres[i*3]-bx,centres[i*3+1]-by,centres[i*3+2]-bz);if(along[k]>length){length=along[k];farthest=i;}}
  for(let k=0;k<along.length;k++)along[k]=length>1e-6?smooth(along[k]/length):0;
  components.push({vertices:Uint32Array.from(vertices),anchors:Uint32Array.from(order.slice(0,Math.min(24,mainCount))),pin,along,far:farthest});
 }
 if(components.length){
  end.attach={main,mainBase:Float32Array.from(mainPositions),posed:new Float32Array(mainPositions.length),components,field};end.clear=undefined;
  // live preview of the piece: every ring is shown with the preview weights of the vessel vertex nearest to its centre (for a follower: the chest wall)
  const from=main.preview??{indices:main.indices,weights:main.weights,lbs:false},indices=new Uint8Array(count*4),weights=new Float32Array(count*4);
  for(let i=0;i<count;i++){const j=ring(i)[0];for(let k=0;k<4;k++){indices[i*4+k]=from.indices[j*4+k];weights[i*4+k]=from.weights[j*4+k];}}
  end.preview={indices,weights,lbs:from.lbs};
 }
 return given;
}
/** Rotation (unit quaternion w,x,y,z) that best takes the rest points `ids` to their posed places about their centroids (Horn's closed form). A thin vessel
 * gives points that lie almost on one line, which leaves the turn about that line open: `prior` (the rows of a rotation matrix, here the vessel's own blended
 * bone rotation) is added with a tenth of the weight of the points, so it decides what the points cannot. */
function fitRotation(rest:ArrayLike<number>,posed:ArrayLike<number>,ids:ArrayLike<number>,prior:Float64Array):[number,number,number,number]{
 const n=ids.length,c0=[0,0,0],c1=[0,0,0];
 for(let k=0;k<n;k++){const i=ids[k]*3;for(let a=0;a<3;a++){c0[a]+=rest[i+a]/n;c1[a]+=posed[i+a]/n;}}
 const S=new Float64Array(9);let spread=0;
 for(let k=0;k<n;k++){const i=ids[k]*3;for(let a=0;a<3;a++){spread+=(rest[i+a]-c0[a])**2;for(let b=0;b<3;b++)S[a*3+b]+=(rest[i+a]-c0[a])*(posed[i+b]-c1[b]);}}
 const lambda=Math.max(spread,1e-12)*.1/3;for(let a=0;a<3;a++)for(let b=0;b<3;b++)S[a*3+b]+=lambda*prior[a*3+b];
 const [Sxx,Sxy,Sxz,Syx,Syy,Syz,Szx,Szy,Szz]=S;
 const N=[[Sxx+Syy+Szz,Syz-Szy,Szx-Sxz,Sxy-Syx],[Syz-Szy,Sxx-Syy-Szz,Sxy+Syx,Szx+Sxz],[Szx-Sxz,Sxy+Syx,-Sxx+Syy-Szz,Syz+Szy],[Sxy-Syx,Szx+Sxz,Syz+Szy,-Sxx-Syy+Szz]];
 // largest eigenvector of the symmetric 4x4 matrix by shifted power iteration (the shift makes every eigenvalue positive)
 let shift=0;for(const r of N)shift=Math.max(shift,Math.abs(r[0])+Math.abs(r[1])+Math.abs(r[2])+Math.abs(r[3]));
 let q:[number,number,number,number]=[1,0,0,0];
 for(let it=0;it<80;it++){const v=[0,0,0,0];for(let a=0;a<4;a++){v[a]=shift*q[a];for(let b=0;b<4;b++)v[a]+=N[a][b]*q[b];}const l=Math.hypot(v[0],v[1],v[2],v[3])||1;q=[v[0]/l,v[1]/l,v[2]/l,v[3]/l];}
 return q;
}
function deformAttached(binding:SkinBinding,base:Float32Array,palette:Palette,out:Float32Array){
 const a=binding.attach!;deformTissue(a.main,a.mainBase,palette,a.posed);
 const dq=new Float64Array(8),at=new Float64Array(3),moved=new Float64Array(3),prior=new Float64Array(9);
 for(const component of a.components){
  // One rigid motion for the whole tube, so it keeps its shape: it turns as the solved vessel surface around its base turns (where that surface is too
  // thin to say, as the vessel's own blended bone transform there), and the vessel vertex it starts on lands exactly where the solver left it.
  const j=component.pin,px=a.mainBase[j*3],py=a.mainBase[j*3+1],pz=a.mainBase[j*3+2];
  blended(palette,a.main.indices,a.main.weights,j*4,dq);transform(px,py,pz,dq,at,0);
  for(let k=0;k<3;k++){transform(px+(k===0?1:0),py+(k===1?1:0),pz+(k===2?1:0),dq,moved,0);for(let b=0;b<3;b++)prior[k*3+b]=moved[b]-at[b];}
  const [w,x,y,z]=fitRotation(a.mainBase,a.posed,component.anchors,prior);
  for(const i of component.vertices){
   const vx=base[i*3]-px,vy=base[i*3+1]-py,vz=base[i*3+2]-pz;
   // v' = v + 2w(u x v) + 2u x (u x v), u = (x,y,z)
   const tx=2*(y*vz-z*vy),ty=2*(z*vx-x*vz),tz=2*(x*vy-y*vx);
   out[i*3]=vx+w*tx+(y*tz-z*ty)+a.posed[j*3];out[i*3+1]=vy+w*ty+(z*tx-x*tz)+a.posed[j*3+1];out[i*3+2]=vz+w*tz+(x*ty-y*tx)+a.posed[j*3+2];
  }
  // The far end of a connector joins the next vessel, which the field carries. If the rigid tube would leave that place by up to about a centimetre, the tube
  // gives along its length to stay joined (the same amount all round each ring, so it is not sheared); further than that it stays with its own vessel.
  const f=component.far;blended(palette,a.field.indices,a.field.weights,f*4,dq);transform(base[f*3],base[f*3+1],base[f*3+2],dq,moved,0);
  const gap=Math.hypot(moved[0]-out[f*3],moved[1]-out[f*3+1],moved[2]-out[f*3+2]),give=1-range(gap,.006,.012);
  if(give<=0||gap<1e-5)continue;
  for(let k=0;k<component.vertices.length;k++){
   const i=component.vertices[k],t=component.along[k]*give;if(t<=0)continue;
   blended(palette,a.field.indices,a.field.weights,i*4,dq);transform(base[i*3],base[i*3+1],base[i*3+2],dq,moved,0);
   for(let c=0;c<3;c++)out[i*3+c]+=t*(moved[c]-out[i*3+c]);
  }
 }
}
function bindCable(rig:SoftRig,source:CableSource,positions:ArrayLike<number>,indices:Uint8Array,weights:Float32Array):CableGuide{
 let hash=2166136261;for(let i=0;i<positions.length;i++)hash=Math.imul(hash^Math.round(positions[i]*1e7),16777619);
 if(source.side!==rig.side||source.vertexCount*3!==positions.length||source.positionHash!==(hash>>>0))throw new Error('Thoracic cable/source mismatch');
 const centres=source.nodes.map(p=>new Vector3(...p)),root=centres[0],rootWeights=pathWeights(rig,root.x,root.y,root.z),parentIndices=indices.slice(),parentWeights=weights.slice();
 const degree=new Uint16Array(centres.length),lengths=source.edges.map(([a,b])=>{degree[a]++;degree[b]++;return centres[a].distanceTo(centres[b]);});
 const freeNodes=centres.map((_,i)=>i).filter(i=>degree[i]!==1&&source.stations[i]>.12&&source.stations[i]<.88),freeIndex=new Int32Array(centres.length).fill(-1);freeNodes.forEach((i,j)=>freeIndex[i]=j);
 const n=freeNodes.length,factor=new Float64Array(n*n);
 source.edges.forEach(([a,b],e)=>{const i=freeIndex[a],j=freeIndex[b],w=1/Math.max(1e-8,lengths[e]);if(i>=0)factor[i*n+i]+=w;if(j>=0)factor[j*n+j]+=w;if(i>=0&&j>=0){factor[i*n+j]-=w;factor[j*n+i]-=w;}});
 for(let i=0;i<n;i++)for(let j=0;j<=i;j++){let sum=factor[i*n+j];for(let k=0;k<j;k++)sum-=factor[i*n+k]*factor[j*n+k];if(i===j){if(sum<=0)throw new Error('Unanchored cable component');factor[i*n+j]=Math.sqrt(sum);}else factor[i*n+j]=sum/factor[j*n+j];}
 for(let i=0;i<source.vertexCount;i++){
  const [a,b]=source.edges[source.vertexEdges[i]],u=source.fractions[i],t=range(source.stations[a]*(1-u)+source.stations[b]*u,.12,.88),raw=rootWeights.map(w=>w*(1-t));raw[0]+=t;
  const entries=raw.map((w,j)=>({w,j})).sort((a,b)=>b.w-a.w).slice(0,4),sum=entries.reduce((s,e)=>s+e.w,0);
  for(let k=0;k<4;k++){indices[i*4+k]=entries[k].j;weights[i*4+k]=entries[k].w/sum;}
 }
 return{source,centres,rootWeights,parentIndices,parentWeights,lengths,freeNodes,freeIndex,factor};
}

function deformCable(binding:SkinBinding,base:Float32Array,palette:Palette,out:Float32Array){
 const c=binding.cable!,s=c.source;
 if(palette.every((v,i)=>i%8===3?Math.abs(v)===1:v===0)){out.set(base);return;}
 const target=c.centres.map((p,i)=>deformPoint(p,c.rootWeights,palette).lerp(p,range(s.stations[i],.12,.88))),points=target.map(p=>p.clone()),n=c.freeNodes.length,rhs=new Float64Array(n*3),f=c.factor;
 // Local/global rod solve: fixed collars, rest-length edge projections, then
 // one coupled Laplacian solve. No vertex clipping or triangle deletion.
 for(let pass=0;pass<24;pass++){
  rhs.fill(0);
  s.edges.forEach(([a,b],e)=>{
   const len=c.lengths[e],w=1/Math.max(1e-8,len),delta=points[b].clone().sub(points[a]);if(delta.lengthSq()<1e-16)delta.copy(c.centres[b]).sub(c.centres[a]);delta.normalize().multiplyScalar(len);
   const i=c.freeIndex[a],j=c.freeIndex[b];
   for(let axis=0;axis<3;axis++){if(i>=0)rhs[i*3+axis]+=w*((j<0?target[b].getComponent(axis):0)-delta.getComponent(axis));if(j>=0)rhs[j*3+axis]+=w*((i<0?target[a].getComponent(axis):0)+delta.getComponent(axis));}
  });
  for(let axis=0;axis<3;axis++){
   for(let i=0;i<n;i++){let value=rhs[i*3+axis];for(let k=0;k<i;k++)value-=f[i*n+k]*rhs[k*3+axis];rhs[i*3+axis]=value/f[i*n+i];}
   for(let i=n-1;i>=0;i--){let value=rhs[i*3+axis];for(let k=i+1;k<n;k++)value-=f[k*n+i]*rhs[k*3+axis];rhs[i*3+axis]=value/f[i*n+i];}
  }
  c.freeNodes.forEach((node,i)=>points[node].set(rhs[i*3],rhs[i*3+1],rhs[i*3+2]));
 }
 const rotations=points.map(()=>new Quaternion(0,0,0,0));
 for(const [a,b] of s.edges){const q=new Quaternion().setFromUnitVectors(c.centres[b].clone().sub(c.centres[a]).normalize(),points[b].clone().sub(points[a]).normalize());for(const i of [a,b]){const sign=rotations[i].dot(q)<0?-1:1;rotations[i].x+=sign*q.x;rotations[i].y+=sign*q.y;rotations[i].z+=sign*q.z;rotations[i].w+=sign*q.w;}}
 const pairs=c.rootWeights.map((w,i)=>({w,i})).sort((a,b)=>b.w-a.w).slice(0,4),total=pairs.reduce((a,b)=>a+b.w,0),dq=new Float64Array(8);blended(palette,pairs.map(p=>p.i),pairs.map(p=>p.w/total),0,dq);
 const rootQ=new Quaternion(...dq.slice(0,4)),identity=new Quaternion(),parent=new Float64Array(3);
 rotations.forEach((q,i)=>{q.normalize();q.copy(rootQ.clone().slerp(q,range(s.stations[i],.12,.32))).slerp(identity,range(s.stations[i],.68,.88));});
 for(let i=0;i<s.vertexCount;i++){
  const j=i*3,[a,b]=s.edges[s.vertexEdges[i]],u=s.fractions[i],progress=s.stations[a]*(1-u)+s.stations[b]*u,rest=c.centres[a].clone().lerp(c.centres[b],u),posed=points[a].clone().lerp(points[b],u),q=rotations[a].clone().slerp(rotations[b],u);
  const p=new Vector3(base[j],base[j+1],base[j+2]).sub(rest).applyQuaternion(q).add(posed),collar=1-range(progress,.025,.12);
  // Match both position and tangent at the thoracic attachment collar; a
  // hard pin at the last free cross-section otherwise creates a small kink.
  p.lerp(new Vector3(base[j],base[j+1],base[j+2]),range(progress,.68,.88));
  if(collar>0){blended(palette,c.parentIndices,c.parentWeights,i*4,dq);transform(base[j],base[j+1],base[j+2],dq,parent,0);p.lerp(new Vector3(...parent),collar);}
  out.set(p.toArray(),j);
  if(binding.weights[i*4]>.999999){const frame=binding.indices[i*4];transform(base[j],base[j+1],base[j+2],palette.subarray(frame*8,frame*8+8),out,j);}
 }
}
export type Palette=Float64Array;
export function makePalette(rig:SoftRig,transforms:Record<string,PartTransform>):Palette{
 const out=new Float64Array(FRAMES.length*8);
 for(let i=0;i<FRAMES.length;i++){
  const t=rig.ids[i]?transforms[rig.ids[i]!]:undefined,q=t?new Quaternion(...t.quaternion).normalize():new Quaternion(),v=t?new Vector3(...t.translation):new Vector3();
  const d=new Quaternion(v.x,v.y,v.z,0).multiply(q);
  out.set([q.x,q.y,q.z,q.w,d.x*.5,d.y*.5,d.z*.5,d.w*.5],i*8);
 }
 return out;
}
/** Normalized dual-quaternion skinning. Hemisphere correction applies to BOTH
 * real and dual parts. No displacement clipping that strands moving insertions.
 */
function blended(palette:Palette,indices:ArrayLike<number>,weights:ArrayLike<number>,offset:number,out:Float64Array){
 out.fill(0);const ref=indices[offset]*8;
 for(let k=0;k<4;k++){
  let w=weights[offset+k];if(!w)continue;const j=indices[offset+k]*8;
  if(palette[ref]*palette[j]+palette[ref+1]*palette[j+1]+palette[ref+2]*palette[j+2]+palette[ref+3]*palette[j+3]<0)w=-w;
  for(let c=0;c<8;c++)out[c]+=w*palette[j+c];
 }
 const len=Math.hypot(out[0],out[1],out[2],out[3]);
 if(len<1e-10)throw new Error('Degenerate skinning weights');
 for(let c=0;c<8;c++)out[c]/=len;
 // Project dual part onto the tangent space for a unit dual quaternion.
 const dot=out[0]*out[4]+out[1]*out[5]+out[2]*out[6]+out[3]*out[7];
 for(let c=0;c<4;c++)out[c+4]-=dot*out[c];
}
function transform(x:number,y:number,z:number,q:Float64Array,out:ArrayLike<number>&{[n:number]:number},i:number,translate=true){
 const [a,b,c,d,e,f,g,h]=q,tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x);
 out[i]=x+d*tx+b*tz-c*ty+(translate?2*(-h*a+d*e-f*c+g*b):0);
 out[i+1]=y+d*ty+c*tx-a*tz+(translate?2*(-h*b+d*f-g*a+e*c):0);
 out[i+2]=z+d*tz+a*ty-b*tx+(translate?2*(-h*c+d*g-e*b+f*a):0);
}
/** True when deformTissue reduces to exactly one normalized dual-quaternion blend
 * per vertex: no follower, cable, wrap, fibre guide, fan, surface guard, shoulder
 * muscle group or belly section change. Such bindings are skinned on the GPU
 * (gpu-skinning.ts) instead of being re-solved and re-uploaded for every pose. */
export function isLinearBinding(b:SkinBinding){
 return !b.clear&&!b.follower&&!b.attach&&!b.relax&&!b.cable&&!b.wrap&&!b.fibre&&!b.fan&&!['chest','pectoralPath','scapular','deltoid','cuff'].includes(b.profile)&&!b.belly.some(x=>x!==0);
}
/** CPU twin of the GPU stage for linear bindings (picking, tests). */
export function linearSkin(b:Pick<SkinBinding,'indices'|'weights'>,base:ArrayLike<number>,palette:Palette,out:Float32Array){
 const q=new Float64Array(8);
 for(let i=0;i<out.length/3;i++){blended(palette,b.indices,b.weights,i*4,q);transform(base[i*3],base[i*3+1],base[i*3+2],q,out,i*3);}
 return out;
}
/** Plain linear-blend skinning with the binding's weights: the preview shape of the `chest`/`pectoralPath` profiles, whose
 * exact deformation also averages per-frame rigid transforms rather than blending dual quaternions. */
export function lbsSkin(b:Pick<SkinBinding,'indices'|'weights'>,base:ArrayLike<number>,palette:Palette,out:Float32Array){
 const t=new Float64Array(3);
 for(let i=0;i<out.length/3;i++){
  let total=0;for(let k=0;k<4;k++)total+=b.weights[i*4+k];
  let x=0,y=0,z=0;
  for(let k=0;k<4;k++){const w=b.weights[i*4+k]/(total||1);if(!w)continue;const f=b.indices[i*4+k];transform(base[i*3],base[i*3+1],base[i*3+2],palette.subarray(f*8,f*8+8),t,0);x+=w*t[0];y+=w*t[1];z+=w*t[2];}
  out[i*3]=x;out[i*3+1]=y;out[i*3+2]=z;
 }
 return out;
}
export function deformPoint(p:Vector3,weights:number[],palette:Palette):Vector3{
 const pairs=weights.map((w,i)=>({w,i})).sort((a,b)=>b.w-a.w).slice(0,4),sum=pairs.reduce((s,p)=>s+p.w,0),q=new Float64Array(8),v=new Float64Array(3);
 blended(palette,pairs.map(p=>p.i),pairs.map(p=>p.w/sum),0,q);transform(p.x,p.y,p.z,q,v,0);return new Vector3(...v);
}
export function deformTissue(binding:SkinBinding,base:Float32Array,palette:Palette,out:Float32Array):number{
 const result=deformTissueCore(binding,base,palette,out);
 const set=binding.clear;
 if(set){
  const lines=new Map<number,Vector3[]>(),moved=new Vector3(),carried=new Vector3(),t=new Float64Array(3),delta=set.mesh?new Float32Array(set.mesh.vertices.length*3):undefined;
  const carry=(frame:number,p:Vector3)=>{transform(p.x,p.y,p.z,palette.subarray(frame*8,frame*8+8),t,0);return carried.set(t[0],t[1],t[2]).clone();};
  for(let k=0;k<set.index.length;k++){
   const i=set.index[k],item=set.items[k];
   let line=lines.get(item.chain);if(!line){line=posedChain(set.side,item.chain,carry);lines.set(item.chain,line);}
   moved.set(out[i*3],out[i*3+1],out[i*3+2]);keepOnBone(set.side,item,line,moved);
   if(delta){const j=set.mesh!.of[k]*3;delta[j]=moved.x-out[i*3];delta[j+1]=moved.y-out[i*3+1];delta[j+2]=moved.z-out[i*3+2];continue;}
   out[i*3]=moved.x;out[i*3+1]=moved.y;out[i*3+2]=moved.z;
  }
  if(delta){
   smoothClearance(set.mesh!,delta);const vertices=set.mesh!.vertices;
   for(let k=0;k<vertices.length;k++){const v=vertices[k];out[v*3]+=delta[k*3];out[v*3+1]+=delta[k*3+1];out[v*3+2]+=delta[k*3+2];}
   // the smoothing gives up part of the push that kept a vertex out of the bone: whatever is still inside is pushed out (floor only, so nothing is pulled back and crumpled again)
   for(let k=0;k<set.index.length;k++){const i=set.index[k];moved.set(out[i*3],out[i*3+1],out[i*3+2]);keepOnBone(set.side,set.items[k],lines.get(set.items[k].chain)!,moved,true);out[i*3]=moved.x;out[i*3+1]=moved.y;out[i*3+2]=moved.z;}
  }
 }
 return result;
}
function deformTissueCore(binding:SkinBinding,base:Float32Array,palette:Palette,out:Float32Array):number{
 if(binding.attach){deformAttached(binding,base,palette,out);return 1;}
 if(binding.follower){
  const {parent,progress,even}=binding.follower;
  deformTissue(parent,base,palette,out);
  const q=new Float64Array(8),v=new Float64Array(3);
  for(let i=0;i<progress.length;i++){
   const t=even?(progress[i]<=.10?0:progress[i]>=.70?1:(progress[i]-.10)/.60):range(progress[i],.10,.70);if(t===1)continue;
   blended(palette,binding.indices,binding.weights,i*4,q);transform(base[i*3],base[i*3+1],base[i*3+2],q,v,0);
   for(let k=0;k<3;k++)out[i*3+k]=v[k]+t*(out[i*3+k]-v[k]);
  }
  return 1;
 }
 if(binding.cable){deformCable(binding,base,palette,out);return 1;}
 if(binding.wrap){
  // Follow the chest circumference, not a quaternion arc about the AC joint.
  // Preserve source radial detail and exact rib/scapular attachment patches.
  // This is a geometric wrap guide, not a collision or force simulation.
  const wrap=binding.wrap,scapula=palette.subarray(16,24),target=new Float64Array(3);
  if(scapula[0]===0&&scapula[1]===0&&scapula[2]===0&&Math.abs(scapula[3])===1&&scapula.subarray(4).every(v=>v===0)){out.set(base);return 1;}
  for(let i=0;i<base.length/3;i++){
   const j=i*3;let t=0;for(let k=0;k<4;k++)if(binding.indices[i*4+k]===2)t+=binding.weights[i*4+k];
   if(t===0){out.set(base.subarray(j,j+3),j);continue;}
   transform(base[j],base[j+1],base[j+2],scapula,target,0);
   if(t===1){out.set(target,j);continue;}
   const x=base[j]/wrap.radiusX,z=(base[j+2]-wrap.centerZ)/wrap.radiusZ;
   const tx=target[0]/wrap.radiusX,tz=(target[2]-wrap.centerZ)/wrap.radiusZ;
   const theta=Math.atan2(z,x),delta=Math.atan2(Math.sin(Math.atan2(tz,tx)-theta),Math.cos(Math.atan2(tz,tx)-theta));
   const radius=Math.hypot(x,z),r=radius+t*(Math.hypot(tx,tz)-radius),angle=theta+t*delta;
   out[j]=wrap.radiusX*r*Math.cos(angle);out[j+1]=base[j+1]+t*(target[1]-base[j+1]);out[j+2]=wrap.centerZ+wrap.radiusZ*r*Math.sin(angle);
  }
  return 1;
 }
 if(binding.fibre){
  deformFibres(binding.fibre,base,palette,out);
  // Preserve the authored attachment collars, including broad scapular and
  // clavicular origins that cannot be represented by a single centre point.
  const q=new Float64Array(8),p=new Float64Array(3);
  for(let i=0;i<base.length/3;i++){
   // A dominant bone weight is NOT an attachment: the old test also pinned
   // most of the muscle belly to the humerus and cancelled its contraction.
   // Only the longitudinal end bands retain the authored attachment motion.
   const t=binding.fibre.coordinates[i];
   // Smoothly restore rigid digital tendons: a binary hand-weight test
   // would create a discontinuity across the last wrist blend section.
   let handWeight=0;if(binding.profile==='forearm')for(let k=0;k<4;k++)if(binding.indices[i*4+k]>=6)handWeight+=binding.weights[i*4+k];
   const collar=Math.max(range(handWeight,.5,1),1-range(Math.min(t,1-t),0,.25));if(!collar)continue;
   blended(palette,binding.indices,binding.weights,i*4,q);
   transform(base[i*3],base[i*3+1],base[i*3+2],q,p,0);
   for(let c=0;c<3;c++)out[i*3+c]+=(p[c]-out[i*3+c])*collar;
  }
  return 1;
 }
 if(binding.fan){
  const f=binding.fan,originQ=palette.subarray(f.originFrame*8,f.originFrame*8+8),insertQ=palette.subarray(f.insertionFrame*8,f.insertionFrame*8+8);
  const originTip=new Float64Array(3),movingTip=new Float64Array(3),originOffset=new Float64Array(3),movingOffset=new Float64Array(3);
  transform(f.tip.x,f.tip.y,f.tip.z,originQ,originTip,0);transform(f.tip.x,f.tip.y,f.tip.z,insertQ,movingTip,0);
  // Translate fibre cross-sections towards the moving insertion. Do not
  // rotate the thoracic fan by the humeral quaternion: that rolls it into a
  // flap. The full fibre length absorbs extension, not just a thin edge band.
  for(let i=0;i<base.length;i+=3){
   const t=clamp((Math.abs(base[i])-f.minX)/f.spanX);
   transform(base[i],base[i+1],base[i+2],originQ,out,i);
   transform(base[i]-f.tip.x,base[i+1]-f.tip.y,base[i+2]-f.tip.z,originQ,originOffset,0,false);
   transform(base[i]-f.tip.x,base[i+1]-f.tip.y,base[i+2]-f.tip.z,insertQ,movingOffset,0,false);
   for(let c=0;c<3;c++)out[i+c]+=t*(movingTip[c]-originTip[c])+t**4*(movingOffset[c]-originOffset[c]);
  }
  return 1;
 }
 const a=deformPoint(binding.origin,binding.originWeights,palette),b=deformPoint(binding.insertion,binding.insertionWeights,palette);
 const posedVector=b.clone().sub(a),posedLength=Math.max(posedVector.length(),1e-6);
 const ratio=posedLength/Math.max(binding.restLength,1e-6);
 const radialScale=Math.max(.94,Math.min(1.08,1/Math.sqrt(Math.max(.60,ratio))));
 const q=new Float64Array(8);

 // Preserve the established chest endpoint blend here. Changing to pure
 // dual-quaternion interpolation increases local expansion at large angles;
 // the surface solver must preserve seams while correcting excess stretch.

 let reach:Float64Array|undefined;
 if(binding.reach){reach=new Float64Array(3);transform(binding.reach.x,binding.reach.y,binding.reach.z,palette.subarray(24,32),reach,0);reach[0]-=binding.reach.x;reach[1]-=binding.reach.y;reach[2]-=binding.reach.z;}
 for(let i=0;i<base.length/3;i++){
  blended(palette,binding.indices,binding.weights,i*4,q);
  const extra=(radialScale-1)*binding.belly[i],j=i*3;
  if(binding.profile==='chest'||binding.profile==='pectoralPath'){
   let x=0,y=0,z=0;const v=new Float64Array(3);
   for(let k=0;k<4;k++){const w=binding.weights[i*4+k];if(!w)continue;
    const f=binding.indices[i*4+k];transform(base[j],base[j+1],base[j+2],palette.subarray(f*8,f*8+8),v,0);
    // the belly is carried by the travel of the humeral insertion; only the part next to the insertion turns with the humerus (see SkinBinding.reach)
    if(reach&&f===3){const s=1-REACH_SHARE*(1-range(w,REACH_TURN,1));v[0]=(base[j]+reach[0])*(1-s)+v[0]*s;v[1]=(base[j+1]+reach[1])*(1-s)+v[1]*s;v[2]=(base[j+2]+reach[2])*(1-s)+v[2]*s;}
    x+=w*v[0];y+=w*v[1];z+=w*v[2];
   }
   out[j]=x;out[j+1]=y;out[j+2]=z;continue;
  }
  transform(base[j]+binding.radial[j]*extra,base[j+1]+binding.radial[j+1]*extra,base[j+2]+binding.radial[j+2]*extra,q,out,j);
 }
 return radialScale;
}

/** Longitudinal guide: cross-sections rotate as units, with reciprocal area
 * change as the guide length changes. This is a geometric muscle approximation,
 * not a force/contact solver. Broad shoulder sheets keep their existing solver. */
function bindFibreGuide(rig:SoftRig,profile:Profile,base:ArrayLike<number>,box:Box3,name:string):FibreGuide{
 const origin=box.getCenter(new Vector3()),end=origin.clone();
 if(profile==='cuff'){
  origin.x=rig.side==='left'?box.min.x:box.max.x;
  end.x=rig.side==='left'?box.max.x:box.min.x;
 }else{origin.y=box.max.y;end.y=box.min.y;}
 const axis=end.clone().sub(origin),length=Math.max(axis.length(),1e-6);axis.normalize();
 const centres=Array.from({length:33},(_,i)=>origin.clone().addScaledVector(axis,length*i/32));
 const indices=new Uint8Array(33*4),weights=new Float32Array(33*4);
 centres.forEach((c,i)=>{
  const entries=weightsAt(rig,profile,c,box,name).map((w,j)=>({w,j})).filter(v=>v.w>0).sort((a,b)=>b.w-a.w).slice(0,4),sum=entries.reduce((s,v)=>s+v.w,0);
  entries.forEach((v,k)=>{indices[i*4+k]=v.j;weights[i*4+k]=v.w/sum;});
 });
 const coordinates=new Float32Array(base.length/3);
 for(let i=0;i<coordinates.length;i++)coordinates[i]=clamp(new Vector3(base[i*3],base[i*3+1],base[i*3+2]).sub(origin).dot(axis)/length);
 return{centres,indices,weights,coordinates,axis,origin,length,alignSections:['biceps','triceps','arm'].includes(profile)};
}
function deformFibres(f:FibreGuide,base:Float32Array,palette:Palette,out:Float32Array){
 const carrier:Vector3[]=[],carrierRotations:Quaternion[]=[],q=new Float64Array(8),v=new Float64Array(3);
 for(let k=0;k<33;k++){
  blended(palette,f.indices,f.weights,k*4,q);
  const c=f.centres[k];transform(c.x,c.y,c.z,q,v,0);
  carrier.push(new Vector3(...v));carrierRotations.push(new Quaternion(q[0],q[1],q[2],q[3]));
 }
 // Skinning provides the route, not the longitudinal material coordinates.
 // Redistribute sections by arc length so extension is shared along the
 // muscle instead of accumulating only where bone weights transition.
 const distances=[0];
 for(let k=1;k<33;k++)distances.push(distances[k-1]+carrier[k].distanceTo(carrier[k-1]));
 const total=distances[32],points:Vector3[]=[],rotations:Quaternion[]=[],scales:number[]=[];
 let segment=0;
 for(let k=0;k<33;k++){
  const distance=total*k/32;
  while(segment<31&&distances[segment+1]<distance)segment++;
  const span=distances[segment+1]-distances[segment];
  const u=span>1e-12?clamp((distance-distances[segment])/span):0;
  points.push(carrier[segment].clone().lerp(carrier[segment+1],u));
  rotations.push(carrierRotations[segment].clone().slerp(carrierRotations[segment+1],u));
 }
 for(let k=0;k<33;k++){
  const lo=Math.max(0,k-1),hi=Math.min(32,k+1),tangent=points[hi].clone().sub(points[lo]);
  // Sections were redistributed by ARC length above. A chord across a bent
  // elbow is shorter than that arc even without compression; using its
  // length spuriously inflates the muscle at the corner.
  const stretch=Math.max(.1,total/f.length);
  // Endpoint collars retain their bone orientation and calibre. Interior
  // sections adjust their area using the local longitudinal stretch.
  const envelope=Math.sin(Math.PI*k/32)**2;
  if(f.alignSections&&tangent.lengthSq()>1e-14){
   // Preserve axial twist from the bone carrier, but swing interior cross
   // sections toward their actual route. Otherwise they stay oblique to
   // the bent centreline and overlap like a folded ribbon.
   const carriedAxis=f.axis.clone().applyQuaternion(rotations[k]);
   const swing=new Quaternion().slerp(new Quaternion().setFromUnitVectors(carriedAxis,tangent.normalize()),envelope);
   rotations[k].premultiply(swing);
  }
  scales.push(1+envelope*(Math.max(.65,Math.min(1.6,1/Math.sqrt(stretch)))-1));
 }
 const offset=new Vector3(),centre=new Vector3(),rotation=new Quaternion();
 for(let i=0;i<f.coordinates.length;i++){
  const t=f.coordinates[i]*32,k=Math.min(31,Math.floor(t)),u=t-k;
  centre.copy(points[k]).lerp(points[k+1],u);rotation.copy(rotations[k]).slerp(rotations[k+1],u);
  offset.set(base[i*3],base[i*3+1],base[i*3+2]).sub(f.origin).addScaledVector(f.axis,-f.length*f.coordinates[i]);
  const axial=offset.dot(f.axis),scale=scales[k]*(1-u)+scales[k+1]*u;
  offset.addScaledVector(f.axis,-axial).multiplyScalar(scale).addScaledVector(f.axis,axial).applyQuaternion(rotation).add(centre);
  out[i*3]=offset.x;out[i*3+1]=offset.y;out[i*3+2]=offset.z;
 }
}
