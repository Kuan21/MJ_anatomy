import {Matrix4,Quaternion,Vector3} from 'three';
import type {Atlas,Part,PartTransform} from '../anatomy';
import type {SkinBinding,Palette} from './soft-tissue';
import rawBindings from './body-bindings.json';
import paokaoBindings from './paokao-bindings.json';
import vesselEndBindings from './vessel-end-bindings.json';
export type BodyRegion='head'|'spine'|'leftLeg'|'rightLeg';
export interface BodyPose {flexion:number;rotation:number;sideBend:number;knee:number;ankle:number}
export const BODY_NEUTRAL:BodyPose={flexion:0,rotation:0,sideBend:0,knee:0,ankle:0};
export const BODY_LIMITS={head:{flexion:[-35,40],rotation:[-60,60],sideBend:[-30,30],knee:[0,0],ankle:[0,0]},spine:{flexion:[-25,50],rotation:[-30,30],sideBend:[-20,20],knee:[0,0],ankle:[0,0]},leg:{flexion:[-20,120],rotation:[-20,20],sideBend:[0,35],knee:[0,130],ankle:[-30,20]}} as const;
/** `box`: a tendon cut from a leg muscle takes the collar anchors of the WHOLE muscle (the box is the bounds of the muscle part), so that muscle and tendon blend with identical weights and the join never opens.
 * `ends`/`a`/`b`: a ligament or retinaculum between two bones is anchored by its attachment points: the frames (1 thigh, 2 shank, 3 foot, 4 patella) that move the bone at `a` and the bone at `b`; the weight changes smoothly along the line a→b. */
export interface BodyBinding {name:string;rig:BodyRegion;frame:number|null;box?:[number[],number[]];ends?:[number,number];a?:number[];b?:number[]}
// Cervical vessels must blend into the skull, not rotate as entire rigid tubes.
export const bodyBindings=Object.fromEntries(Object.entries({...rawBindings,...paokaoBindings.body,...vesselEndBindings.body} as typeof rawBindings).map(([id,b])=>[id,b.rig==='head'&&/artery|vein|venous/i.test(b.name)?{...b,frame:null}:b])) as Record<string,BodyBinding>;
/** Facial muscles and the scalp structures that the 4.0 export lacks (epicranial aponeurosis, temporoparietalis, depressor septi nasi) ride on the skull. */
export const skullAttached=(p:{id:string;name:string})=>p.id.startsWith('BP3-FMA')||(p.id.startsWith('BP3S-')&&/epicranius|temporoparietalis|depressor septi nasi/i.test(p.name));
/** Nerve meshes that carry no explicit binding follow the limb they lie in: below the hip and near the midline a leg (by side), further out an arm. */
export const HIP_LEVEL=.93,ARM_X=.2;
/** The vessels of the pelvis and perineum by name (scripts/lib/vessel-tip-plan.mjs has the same list: change both together). */
/** The superficial circumflex iliac vein leaves the great saphenous vein at the saphenous opening (which follows the thigh) and runs up to the iliac crest: it is not a pelvic vessel, so it does not get the 70 mm lift (its groin end then follows the saphenous vein). */
export const SAPHENOUS_TRIBUTARIES=/\bsuperficial circumflex iliac vein\b/i;
/** The external iliac artery runs on to the groin and becomes the femoral artery there, and the external pudendal arteries leave the femoral artery in the femoral triangle: they take the same hip blend as the femoral artery (no lift), so the joint of the rebuilt tubes and the branch roots move as one. */
export const GROIN_TRUNK=/\b(external iliac artery|external pudendal arter)/i;
export const PELVIC_VESSELS=/iliac|gluteal|pudendal|obturator|sacral|vesical|rectal|uterine|vaginal|ovarian|testicular|prostat|penile|clitoral|perineal|iliolumbar|labial|scrotal|bulb|crural/i,PELVIC_VESSEL_LIFT=.07;
export function inferredLimb(center:{x:number;y:number}):'leftLeg'|'rightLeg'|'arm'|undefined{
 if(center.y<HIP_LEVEL&&Math.abs(center.x)<ARM_X)return center.x>=0?'leftLeg':'rightLeg';
 if(center.y<1.45&&Math.abs(center.x)>=ARM_X)return'arm';
}
export interface BodyRig {skullIds?:string[];region:BodyRegion;pivots:Vector3[];levels:number[];focusIds:string[];framePartIds?:string[][];blendPartIds?:{id:string;y:number}[];hyoid?:Vector3;larynx?:Vector3}
const center=(p:Atlas['parts'][number])=>new Vector3().fromArray(p.bounds[0]).add(new Vector3().fromArray(p.bounds[1])).multiplyScalar(.5);
export function makeBodyRig(atlas:Atlas,region:BodyRegion):BodyRig{
 const part=(name:string)=>{const p=atlas.parts.find(p=>p.name===name);if(!p)throw new Error(`Missing joint landmark: ${name}`);return p;};
 const focusIds=atlas.parts.filter(p=>(bodyBindings[p.id]?.rig===region&&bodyBindings[p.id].name===p.name&&(region!=='head'||p.bounds[0][1]>1.27))||(region==='head'&&skullAttached(p))).map(p=>p.id);
 const skullIds=atlas.parts.filter(skullAttached).map(p=>p.id);
 if(region==='head'){
  const names=['Seventh cervical vertebra','Sixth cervical vertebra','Fifth cervical vertebra','Fourth cervical vertebra','Third cervical vertebra','Axis','Atlas'];
  const cs=names.map(n=>center(part(n)));
  const pivots=[new Vector3(),...cs.map((c,i)=>i?c.clone().add(cs[i-1]).multiplyScalar(.5):c.clone().setY(part(names[0]).bounds[0][1])),cs[6].clone().setY(part('Atlas').bounds[1][1])];
  return{region,pivots,levels:[pivots[1].y,...cs.map(c=>c.y),pivots[8].y],focusIds,skullIds,hyoid:center(part('Hyoid bone')),larynx:center(part('Thyroid cartilage'))};
 }
 if(region==='spine'){
  const vertebrae=atlas.parts.filter(p=>p.system==='skeletal'&&/(lumbar vertebra|thoracic vertebra)/i.test(p.name)).sort((a,b)=>center(a).y-center(b).y);
  if(vertebrae.length<8)throw new Error('Spine rig could not find the thoracic and lumbar vertebrae.');
  const centers=vertebrae.map(center),levels=centers.map(v=>v.y),pivots=[new Vector3(),...centers.map(v=>v.clone())];
  const minY=levels[0]-.16,maxY=levels[levels.length-1]+.13;
  const focusIds=atlas.parts.filter(p=>{const c=center(p);return c.y>=minY&&c.y<=maxY&&Math.abs(c.x)<.48;}).map(p=>p.id);
  const framePartIds=Array.from({length:vertebrae.length},()=>[] as string[]);
  vertebrae.forEach((p,i)=>framePartIds[i].push(p.id));
  // marks on the ribs, costal cartilages and sternum (costal margin, jugular notch: paokao bindings.trunkBlend) blend with the bone under them
  const trunkBlend=new Set(Object.keys((paokaoBindings as {trunkBlend?:Record<string,unknown>}).trunkBlend??{}));
  const blendPartIds=atlas.parts.filter(p=>(p.system==='skeletal'&&/(rib|sternum|manubrium|xiphoid)/i.test(p.name))||/intervertebral/i.test(p.name)||trunkBlend.has(p.id)).map(p=>({id:p.id,y:center(p).y})).filter(x=>x.y>=minY&&x.y<=maxY);
  // Everything anatomically suspended from the upper thorax must inherit the
  // final thoracic frame during trunk motion. Otherwise the ribs bend while
  // the shoulder girdle, arms and head remain behind in world space.
  const upperChain=/clavicle|scapula|humerus|ulna|radius|carpal|capitate|hamate|lunate|pisiform|scaphoid|trapezium|trapezoid|triquetr|sesamoid bone of (?:left|right) hand|metacarpal|phalanx of .*?(?:finger|thumb)|cervical vertebra|cricoid|atlas$|axis$|occipital|parietal|frontal bone|temporal bone|sphenoid|ethmoid|mandible|maxilla|zygomatic|nasal bone|lacrimal bone|palatine bone|vomer|inferior nasal concha|hyoid/i;
  const topFrame=framePartIds[framePartIds.length-1];
  const assigned=new Set(framePartIds.flat()),topY=levels[levels.length-1];
  // bone landmarks of the shoulder girdle and arm ride their bone rigidly (paokao bindings.rigid), so they ride the upper thorax with it, whatever their name
  const rigidLandmarks=new Set(Object.keys((paokaoBindings as {rigid?:Record<string,unknown>}).rigid??{}));
  for(const p of atlas.parts){
   if(p.system!=='skeletal'||assigned.has(p.id))continue;
   const b=bodyBindings[p.id],pc=center(p);
   const cranioCervicalSpatial=pc.y>topY+.035&&Math.abs(pc.x)<.38;
   if(upperChain.test(p.name)||rigidLandmarks.has(p.id)||(b?.rig==='head'&&b.frame!==null)||cranioCervicalSpatial)topFrame.push(p.id);
  }
  return{region,pivots,levels,focusIds:[...new Set([...focusIds,...framePartIds.flat(),...blendPartIds.map(x=>x.id)])],framePartIds,blendPartIds};
 }
 const side=region==='leftLeg'?'Left':'Right',sign=region==='leftLeg'?1:-1,femur=part(`${side} femur`),tibia=part(`${side} tibia`),talus=part(`${side} talus`);
 const hip=center(femur).set(sign*(Math.min(Math.abs(femur.bounds[0][0]),Math.abs(femur.bounds[1][0]))+.022),femur.bounds[1][1]-.023,center(femur).z);
 const knee=center(tibia).setY((tibia.bounds[1][1]+femur.bounds[0][1])*.5),ankle=center(talus).setY(talus.bounds[1][1]);
 for(const p of atlas.parts)if(p.name===`${side} hip bone`||p.name==='Sacrum')focusIds.push(p.id);
 return{region,pivots:[new Vector3(),hip,knee,ankle,knee.clone()],levels:[hip.y,knee.y,ankle.y],focusIds};
}
const rotation=(x:number,y:number,z:number)=>new Quaternion().setFromAxisAngle(new Vector3(0,1,0),y*Math.PI/180).multiply(new Quaternion().setFromAxisAngle(new Vector3(0,0,1),z*Math.PI/180)).multiply(new Quaternion().setFromAxisAngle(new Vector3(1,0,0),x*Math.PI/180));
const about=(p:Vector3,q:Quaternion)=>new Matrix4().makeTranslation(p.x,p.y,p.z).multiply(new Matrix4().makeRotationFromQuaternion(q)).multiply(new Matrix4().makeTranslation(-p.x,-p.y,-p.z));
const rigid=(m:Matrix4):PartTransform=>{const p=new Vector3(),q=new Quaternion(),s=new Vector3();m.decompose(p,q,s);return{translation:p.toArray() as [number,number,number],quaternion:q.toArray() as [number,number,number,number]};};
export function buildBodyMotion(rig:BodyRig,input:BodyPose){
 const limits=BODY_LIMITS[rig.region==='head'?'head':rig.region==='spine'?'spine':'leg'],pose={...BODY_NEUTRAL};
 for(const key of Object.keys(pose) as (keyof BodyPose)[])pose[key]=Math.max(limits[key][0],Math.min(limits[key][1],Number.isFinite(input[key])?input[key]:0));
 const matrices=[new Matrix4()];
 if(rig.region==='head'){
  const flex=[.07,.1,.12,.12,.12,.12,.1,.25],yaw=[.04,.05,.06,.06,.07,.12,.5,.1];
  for(let i=1;i<=8;i++)matrices.push(matrices[i-1].clone().multiply(about(rig.pivots[i],rotation(pose.flexion*flex[i-1],pose.rotation*yaw[i-1],-pose.sideBend*flex[i-1]))));
 }else if(rig.region==='spine'){
  const n=rig.pivots.length-1;
  const flexWeights=Array.from({length:n},(_,i)=>1.35-.7*(i/Math.max(1,n-1)));
  const rotWeights=Array.from({length:n},(_,i)=>.55+.9*(i/Math.max(1,n-1)));
  const flexSum=flexWeights.reduce((a,b)=>a+b,0),rotSum=rotWeights.reduce((a,b)=>a+b,0);
  for(let i=1;i<=n;i++){
   const localFlex=pose.flexion*flexWeights[i-1]/flexSum;
   const localRot=pose.rotation*rotWeights[i-1]/rotSum;
   const localSide=pose.sideBend*flexWeights[i-1]/flexSum;
   matrices.push(matrices[i-1].clone().multiply(about(rig.pivots[i],rotation(localFlex,localRot,-localSide))));
  }
 }else{
  const sign=rig.region==='leftLeg'?1:-1;
  matrices.push(about(rig.pivots[1],rotation(-pose.flexion,-sign*pose.rotation,sign*pose.sideBend)));
  matrices.push(matrices[1].clone().multiply(about(rig.pivots[2],rotation(pose.knee,0,0))));
  matrices.push(matrices[2].clone().multiply(about(rig.pivots[3],rotation(-pose.ankle,0,0))));
  matrices.push(matrices[1].clone().multiply(about(rig.pivots[2],rotation(pose.knee*.5,0,0))));
 }
 const palette=new Float64Array(matrices.length*8),transforms:Record<string,PartTransform>={};
 matrices.forEach((m,i)=>{const t=rigid(m),q=new Quaternion(...t.quaternion),v=t.translation,d=new Quaternion(...v,0).multiply(q);palette.set([...q.toArray(),...d.toArray().map(x=>x*.5)],i*8);});
 if(rig.region==='spine'){
  rig.framePartIds?.forEach((ids,i)=>ids.forEach(id=>transforms[id]=rigid(matrices[i+1])));
  const atHeight=(y:number):PartTransform=>{
   const levels=rig.levels;
   if(y<=levels[0])return rigid(matrices[1]);
   if(y>=levels[levels.length-1])return rigid(matrices[matrices.length-1]);
   let i=0;while(i<levels.length-1&&y>levels[i+1])i++;
   const raw=(y-levels[i])/Math.max(.001,levels[i+1]-levels[i]),t=raw*raw*(3-2*raw);
   const a=rigid(matrices[i+1]),b=rigid(matrices[i+2]);
   const qa=new Quaternion(...a.quaternion),qb=new Quaternion(...b.quaternion);qa.slerp(qb,t);
   const va=new Vector3(...a.translation).lerp(new Vector3(...b.translation),t);
   return{translation:va.toArray() as [number,number,number],quaternion:qa.toArray() as [number,number,number,number]};
  };
  rig.blendPartIds?.forEach(x=>transforms[x.id]=atHeight(x.y));
 }else{
  for(const id of rig.focusIds){const b=bodyBindings[id];if(b?.rig===rig.region&&b.frame!==null)transforms[id]=rigid(matrices[b.frame]);else if(rig.region==='head'&&rig.skullIds?.includes(id))transforms[id]=rigid(matrices[8]);}
 }
 return{pose,matrices,palette,transforms};
}
const smooth=(x:number)=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
/** Lower and upper border (y) of the oropharynx model (scripts/paokao-structures/headneck-pharynx.mjs). */
const OROPHARYNX_SPAN=[1.514,1.558] as const;
export function bodyWeights(rig:BodyRig,y:number):number[]{
 const w=Array(rig.pivots.length).fill(0);
 if(rig.region==='spine'){
  const levels=rig.levels;
  if(y<=levels[0]-.05){w[0]=1;return w;}
  if(y<=levels[0]){const t=smooth((y-(levels[0]-.05))/.05);w[0]=1-t;w[1]=t;return w;}
  for(let i=0;i<levels.length-1;i++)if(y<levels[i+1]){
   const t=smooth((y-levels[i])/Math.max(.001,levels[i+1]-levels[i]));w[i+1]=1-t;w[i+2]=t;return w;
  }
  w[w.length-1]=1;return w;
 }
 if(rig.region==='head'){
  const levels=rig.levels;if(y<=levels[0]){w[0]=1;return w;}
  for(let i=1;i<levels.length;i++)if(y<levels[i]){const t=smooth((y-levels[i-1])/(levels[i]-levels[i-1]));w[i-1]=1-t;w[i]=t;return w;}
  w[8]=1;return w;
 }
 const [h,k,a]=rig.levels,hip=smooth((h+.075-y)/.15),knee=smooth((k+.055-y)/.11),ankle=smooth((a+.035-y)/.07);
 w[0]=1-hip;w[1]=hip*(1-knee);w[2]=hip*knee*(1-ankle);w[3]=hip*knee*ankle;return w;
}
export function cranialNerveRigid(name:string):boolean{return /facial nerve|trigeminal|supraorbital|supratrochlear|infraorbital|mental nerve|buccal nerve|zygomatic|infratrochlear|nasociliary|ethmoidal|ciliary|lacrimal|ophthalmic|maxillary nerve|mandibular nerve/i.test(name);}
/** Shared neck soft-tissue field. The anterior neck starts above the thoracic
 * inlet, not at C7: otherwise most of the trachea/strap muscles remain frozen.
 * The jaw is lower than the skull base, so anterior tissues reach head motion
 * lower down. Equal nerve/vessel rest points always receive equal weights.
 * This is an educational attachment envelope, not a physiological solver. */
export function neckSoftWeights(rig:BodyRig,y:number,z:number):number[]{
 const anterior=smooth((z+.035)/.065),base=rig.levels[0]-.05;
 const top=rig.levels[8]-.035*anterior;
 const t=Math.max(0,Math.min(1,(y-base)/(top-base)));
 return bodyWeights(rig,rig.levels[0]+t*(rig.levels[8]-rig.levels[0]));
}
/** Frame (0 pelvis, 1 thigh, 2 shank, 3 foot) holding each end of a leg muscle, from where its extent starts and stops
 * relative to the hip, knee and ankle levels. Collars cover the outer 12 % of the muscle's length. */
export function legMuscleAnchors(rig:BodyRig,part:Pick<Part,'bounds'>){
 const [hip,knee,ankle]=rig.levels,top=part.bounds[1][1],bottom=part.bounds[0][1];
 return{origin:top>hip-.1?0:top>knee+.01?1:top>ankle+.01?2:3,insertion:bottom<ankle+.06?3:bottom<knee+.1?2:1,top,bottom};
}
export function legMuscleWeights(rig:BodyRig,part:Pick<Part,'bounds'>,y:number,field:number[],collar=.12):number[]{
 const {origin,insertion,top,bottom}=legMuscleAnchors(rig,part),span=Math.max(.006,top-bottom),t=(top-y)/span;
 const atOrigin=1-smooth(t/collar),atInsertion=smooth((t-(1-collar))/collar),free=Math.max(0,1-atOrigin-atInsertion);
 const out=field.map(v=>v*free);out[origin]+=atOrigin;out[insertion]+=atInsertion;return out;
}
export function bindBodyTissue(rig:BodyRig,positions:ArrayLike<number>,skull=false,part?:Part):SkinBinding{
 const count=positions.length/3,indices=new Uint8Array(count*4),weights=new Float32Array(count*4);
 const rigidThroat=part&&/^(Hyoid bone|.*cartilage)$/.test(part.name)&&!/disk/i.test(part.name);
 const spinal=part&&/longus colli|cervicis|scalen|intervertebral|vertebral artery/i.test(part.name);
 // Head turns do not articulate the laryngeal cartilages relative to one
 // another. Use one rigid carrier for this assembly, including its membranes;
 // sampling a different neck rotation at each vertex sheared thin membranes.
 const laryngeal=part&&/thyroid cartilage|cricoid cartilage|arytenoid cartilage|corniculate cartilage|cuneiform cartilage|thyrohyoid|cricothyroid|cricoarytenoid|thyroarytenoid|vocal ligament|conus elasticus|hyo-epiglottic|thyro-epiglottic|epiglottic cartilage|hyoid bone|intermediate tendon/i.test(part.name);
 const c=rig.region==='head'&&laryngeal?(rig.larynx??rig.hyoid):rigidThroat?center(part):null;
 let strapSpan:[number,number,number]|undefined;
 for(let i=0;i<count;i++){
  const y=c?.y??positions[i*3+1],z=c?.z??positions[i*3+2];
  let w=skull&&rig.region==='head'?[0,0,0,0,0,0,0,0,1]:skull&&rig.region==='spine'?Array.from({length:rig.pivots.length},(_,j)=>j===rig.pivots.length-1?1:0):rig.region==='head'&&!spinal?neckSoftWeights(rig,y,z):bodyWeights(rig,y);
  // The vessels of the pelvis (the gluteal, pudendal, obturator, sacral, iliolumbar … vessels) lie in the pelvis and only run out into the gluteal region: their upper part stays on the pelvis when the hip bends,
  // instead of following the thigh from the hip pivot down (the inferior gluteal vein ended up to 58 mm from the internal iliac vein it drains into at hip flexion 120, check VS-09). The hip blend of these vessels starts 70 mm lower.
  if((rig.region==='leftLeg'||rig.region==='rightLeg')&&part&&(part.system==='arterial'||part.system==='venous')&&PELVIC_VESSELS.test(part.name)&&!SAPHENOUS_TRIBUTARIES.test(part.name)&&!GROIN_TRUNK.test(part.name))w=bodyWeights(rig,y+PELVIC_VESSEL_LIFT);
  if(part?.system==='integumentary'&&part.name==='Skin'&&rig.region==='spine'){
   // Arms hang beside the trunk and ride on the top frame (like their bones); only the torso skin blends by height.
   const x=Math.abs(positions[i*3]);
   if(x>.185&&y>rig.levels[0])w=Array.from({length:rig.pivots.length},(_,j)=>j===rig.pivots.length-1?1:0);
  }
  if(rig.region==='head'&&part&&/platysma/.test(part.name)){
   // Keep the broad clavicular sheet stationary and let its mandibular edge
   // reach the skull transform. Height-only cervical weights leave a flap
   // beside the jaw while rotating the lateral shoulder portion too far.
   const t=smooth((y-(part.bounds[0][1]+.018))/.10),lateral=smooth((.14-Math.abs(positions[i*3]))/.075),follow=t*lateral;
   w=[1-follow,0,0,0,0,0,0,0,follow];
  }
  if(!laryngeal&&rig.region==='head'&&part&&rig.hyoid&&/digastric|mylohyoid|geniohyoid|genioglossus|stylohyoid|sternohyoid|omohyoid|thyrohyoid|submental artery/i.test(part.name)){
   const h=rig.hyoid,carrier=rig.larynx??h,hw=neckSoftWeights(rig,carrier.y,carrier.z);
   // The submental artery runs forwards on mylohyoid to the chin: it follows the muscle (and the mandible at its front end) in head motion.
   const supra=/digastric|mylohyoid|geniohyoid|genioglossus|stylohyoid|submental artery/i.test(part.name);
   if(supra){
    // Both digastric bellies meet the same hyoid frame. The anterior belly
    // reaches the mandibular symphysis anteriorly, not at the highest y.
    const anterior=part.bounds[0][2]>.015;
    const extent=anterior?part.bounds[1][2]-h.z:part.bounds[1][1]-h.y;
    const distance=anterior?z-h.z:y-h.y;
    const follow=smooth(distance/Math.max(.006,extent*.8));
    w=hw.map((v,j)=>v*(1-follow)+(j===8?follow:0));
   }else{
    const follow=smooth((y-part.bounds[0][1])/Math.max(.008,h.y-part.bounds[0][1]));
    w=hw.map((v,j)=>v*follow+(j===0?1-follow:0));
   }
  }
  // The oropharynx and the palatine tonsils in its side walls lie this far forward where the neck field hands over to the skull within about 2 cm, so the lower
  // oropharynx stretched to 2.5 times its length in head extension. Spread that hand-over over the whole height of the oropharynx: its lower border keeps the
  // weights the laryngopharynx has there, its upper border rides the skull like the nasopharynx above it.
  if(rig.region==='head'&&part&&/^(Oropharynx|(Left|Right) palatine tonsil)$/.test(part.name)){
   const [lo,hi]=OROPHARYNX_SPAN,t=Math.max(0,Math.min(1,(y-lo)/(hi-lo))),low=neckSoftWeights(rig,lo,z);
   w=low.map((v,j)=>v*(1-t)+(j===8?t:0));
  }
  // Broad skull-inserting neck muscles keep their thoracic origins fixed.
  if(rig.region==='head'&&part&&/sternocleidomastoid|splenius capitis|semispinalis capitis|longus capitis/.test(part.name)){
   const t=smooth((y-part.bounds[0][1])/(part.bounds[1][1]-part.bounds[0][1]));
   const root=bodyWeights(rig,part.bounds[0][1]),tip=[0,0,0,0,0,0,0,0,1];
   w=root.map((v,j)=>v*(1-t)+tip[j]*t);
  }
  // A leg muscle is anchored at its own two attachments, not only by height: its proximal and distal collars stay on the bone
  // they attach to (pelvis, thigh, shank or foot); the belly between them follows the shared hip/knee/ankle field.
  if((rig.region==='leftLeg'||rig.region==='rightLeg')&&part?.system==='muscular')w=legMuscleWeights(rig,part,y,w);
  // A tendon cut from a leg muscle: the same collars as the muscle, taken from the bounds of the whole muscle.
  const own=part&&bodyBindings[part.id];
  if((rig.region==='leftLeg'||rig.region==='rightLeg')&&part?.system==='tendon'&&own?.box)w=legMuscleWeights(rig,{bounds:own.box},y,w);
  // A ligament or retinaculum between two bones: both ends stay on their bone, the part between follows a smooth blend of the two bone frames along the line a→b.
  if((rig.region==='leftLeg'||rig.region==='rightLeg')&&own?.ends&&own.a&&own.b){
   const ax=own.a,ab=[own.b[0]-ax[0],own.b[1]-ax[1],own.b[2]-ax[2]],len2=ab[0]*ab[0]+ab[1]*ab[1]+ab[2]*ab[2]||1;
   const along=(k:number)=>Math.max(0,Math.min(1,((positions[k*3]-ax[0])*ab[0]+(positions[k*3+1]-ax[1])*ab[1]+(positions[k*3+2]-ax[2])*ab[2])/len2));
   // A short band that lies across the line a→b instead of along it (the patellar retinacula: horizontal bands over the joint line, a→b nearly vertical)
   // is wider across the line than it is long along it, so the blend runs across its width: the knee bend then shears the band to several times its width.
   // Such a band takes one blend for all its vertices (the one at its middle), so it keeps its shape and rides between the two bones.
   if(strapSpan===undefined){
    // extent of the band along a→b and across it (largest distance from the line)
    let lo=Infinity,hi=-Infinity,across=0;const length=Math.sqrt(len2);
    for(let k=0;k<count;k++){const dx=positions[k*3]-ax[0],dy=positions[k*3+1]-ax[1],dz=positions[k*3+2]-ax[2],u=(dx*ab[0]+dy*ab[1]+dz*ab[2])/length;lo=Math.min(lo,u);hi=Math.max(hi,u);across=Math.max(across,Math.sqrt(Math.max(0,dx*dx+dy*dy+dz*dz-u*u)));}
    strapSpan=[lo,hi,across>hi-lo?1:0];
   }
   const t=strapSpan[2]?Math.max(0,Math.min(1,(strapSpan[0]+strapSpan[1])/2/Math.sqrt(len2))):along(i),s=smooth(t);
   w=Array(rig.pivots.length).fill(0);w[own.ends[0]]+=1-s;w[own.ends[1]]+=s;
  }
  // Strongest influence first: the solver and the DQ hemisphere reference both read the dominant frame from slot 0.
  const entries=w.map((w,j)=>({w,j})).filter(e=>e.w>0).sort((a,b)=>b.w-a.w).slice(0,4);entries.forEach((e,k)=>{indices[i*4+k]=e.j;weights[i*4+k]=e.w;});
 }
 return{indices,weights,belly:new Float32Array(count),radial:new Float32Array(count*3),origin:new Vector3(),insertion:new Vector3(0,1,0),originWeights:[1],insertionWeights:[1],restLength:1,profile:'path'};
}

/** Preserve authored thoracic origins while carrying scapular/arm attachments
 * with the same final thoracic frame as their bones. Height alone incorrectly
 * bends a hanging arm; an entirely rigid carrier pulls rib attachments away. */
export function bindSpineCarrier(rig:BodyRig,positions:ArrayLike<number>,upper:SkinBinding):SkinBinding{
 const skin=bindBodyTissue(rig,positions),last=rig.pivots.length-1;
 skin.indices.fill(0);skin.weights.fill(0);
 for(let i=0;i<positions.length/3;i++){
  let root=0;for(let k=0;k<4;k++)if(upper.indices[i*4+k]===0)root+=upper.weights[i*4+k];
  root=Math.max(0,Math.min(1,root));
  const w=bodyWeights(rig,positions[i*3+1]).map(v=>v*root);w[last]+=1-root;
  let slot=0;w.forEach((value,frame)=>{if(value>0){skin.indices[i*4+slot]=frame;skin.weights[i*4+slot++]=value;}});
 }
 return skin;
}
