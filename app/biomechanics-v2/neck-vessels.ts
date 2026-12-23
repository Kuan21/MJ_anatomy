import * as T from 'three';
import {smoothCarotids,junctionPairs,stitchNormals} from './carotid-bifurcation';
import {alignJugulars} from './jugular-align';
import type {Atlas,SceneState,SystemId,Part} from '../anatomy';
import {makeBodyRig,buildBodyMotion,bindBodyTissue} from './body-motion';
import {deformTissue,type SkinBinding} from './soft-tissue';
export interface NeckVesselData {/** set once the carotid bifurcations are rebuilt, so a second add() of the same data does not move them again */joined?:boolean;vessels:{name:string;parentId:string;system:SystemId;positions:number[];indices:number[]}[]}
const NO_PALETTE=new Float64Array(0);
const NO_NAMES:ReadonlySet<string>=new Set();
const samePalette=(a:Float64Array,b:Float64Array)=>{if(a.length!==b.length)return false;for(let i=0;i<a.length;i++)if(a[i]!==b[i])return false;return true;};
export function createNeckVessels(atlas:Atlas,scene:T.Scene){
 const head=makeBodyRig(atlas,'head'),spine=makeBodyRig(atlas,'spine');
 const rows:{mesh:T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;parent:Part;system:SystemId;base:Float32Array;head:SkinBinding;spine:SkinBinding;/** what produced the current positions, so an unchanged pose is not re-deformed and re-lit */posed?:{region:string;palette:Float64Array}}[]=[];
 const replaced=new Set<string>();
 const stitches:{a:T.BufferGeometry;b:T.BufferGeometry;pairs:[number,number][]}[]=[];
 const stitch=()=>{for(const t of stitches){const na=t.a.getAttribute('normal') as T.BufferAttribute,nb=t.b.getAttribute('normal') as T.BufferAttribute;stitchNormals(na,nb,t.pairs);na.needsUpdate=true;nb.needsUpdate=true;}};
 function add(data:NeckVesselData){
  if(!data.joined){smoothCarotids(data.vessels);alignJugulars(data.vessels);data.joined=true;}
  for(const v of data.vessels){
   const parent=atlas.parts.find(p=>p.id===v.parentId);if(!parent)throw new Error('Missing cervical vessel identity '+v.parentId);
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v.positions,3));g.setIndex(v.indices);g.computeVertexNormals();
   const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color:v.system==='venous'?0x4485aa:0xbc4447,roughness:.53,side:T.DoubleSide}));mesh.name=v.name;mesh.visible=false;scene.add(mesh);
   const base=new Float32Array(v.positions);
   // Every branch samples exactly the same cervical field; no per-object
   // bounding-box or rigid-head rule can pull a bifurcation apart.
   rows.push({mesh,parent,system:v.system,base,head:bindBodyTissue(head,base),spine:bindBodyTissue(spine,base,true)});replaced.add(parent.id);
  }
  for(const [c,i,e] of [['Left common carotid artery','Internal carotid artery.l','External carotid artery.l'],['Right common carotid artery','Internal carotid artery.r','External carotid artery.r']]){
   const rc=rows.find(r=>r.mesh.name===c);if(!rc)continue;
   for(const n of [i,e]){const rb=rows.find(r=>r.mesh.name===n);if(!rb)continue;const pairs=junctionPairs(rc.base,rb.base);if(pairs.length)stitches.push({a:rc.mesh.geometry,b:rb.mesh.geometry,pairs});}
  }
  stitch();
 }
 const SELECT_COLOR=0x5DB89A,PATH_COLOR=0x9473D1;   // the viewer's selection and path colours (app/scene.tsx)
 /** `selectedName`: the vessel found by search (its mesh name): highlighted and the only row left under Isolate.
  *  `pathNames`: mesh names on the upstream path of the selection (app/vessel-path.ts): drawn in the path colour, as the atlas vessels and nerves are. */
 function update(s:SceneState,explode:number,selectedName:string|null=null,pathNames:ReadonlySet<string>=NO_NAMES){
  const moving=s.bodyMotion?.region==='head'?buildBodyMotion(head,s.bodyMotion.pose):s.bodyMotion?.region==='spine'?buildBodyMotion(spine,s.bodyMotion.pose):null;
  const focus=s.focusParts?new Set(s.focusParts):null,hidden=new Set(s.hiddenParts??[]),selected=new Set(s.selected);
  for(const r of rows){
   const picked=!!selectedName&&r.mesh.name===selectedName,hiddenByName=(s.hiddenNerves??[]).includes(r.mesh.name);
   r.mesh.visible=!hiddenByName&&explode<.01&&s.visible.includes(r.system)&&(picked||(!hidden.has(r.parent.id)&&s.visible.includes(r.system)&&(!focus||focus.has(r.parent.id))&&(!s.isolate||selected.has(r.parent.id))));
   {const m=r.mesh.material,base=r.system==='venous'?0x4485aa:0xbc4447,onPath=!picked&&pathNames.has(r.mesh.name),color=picked?SELECT_COLOR:onPath?PATH_COLOR:base,emissive=picked?SELECT_COLOR:onPath?PATH_COLOR:0,intensity=picked?.35:onPath?.3:0;
    if(m.color.getHex()!==color||m.emissive.getHex()!==emissive||m.emissiveIntensity!==intensity){m.color.setHex(color);m.emissive.setHex(emissive);m.emissiveIntensity=intensity;}}
   // Deformation is a pure function of (region, palette); update() runs for every viewer state change. A row still at its
   // source shape already has the source normals computed in add().
   const region=moving?s.bodyMotion!.region:'',palette=moving?moving.palette:NO_PALETTE,previous=r.posed;
   if(previous?(previous.region===region&&samePalette(previous.palette,palette)):!moving)continue;
   const attr=r.mesh.geometry.getAttribute('position') as T.BufferAttribute;
   if(moving)deformTissue(s.bodyMotion?.region==='head'?r.head:r.spine,r.base,moving.palette,attr.array as Float32Array);else (attr.array as Float32Array).set(r.base);
   attr.needsUpdate=true;r.mesh.geometry.computeVertexNormals();r.mesh.geometry.computeBoundingSphere();
   r.posed={region,palette:moving?Float64Array.from(palette):NO_PALETTE};
  }
  stitch();
 }
 function dispose(){for(const r of rows){scene.remove(r.mesh);r.mesh.geometry.dispose();r.mesh.material.dispose();}}
 return{add,update,dispose,replaced,rows};
}
