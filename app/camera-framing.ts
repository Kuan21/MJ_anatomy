import {Box3,Vector3} from 'three';

/** Perspective fit in camera axes, including depth. World-X/Y fitting clips
 * an extended arm when viewed obliquely or in a narrow tablet workspace. */
export function framingDistance(box:Box3,direction:Vector3,fov:number,aspect:number,widthFraction:number,heightFraction:number,minimum=.28){
 const forward=direction.clone().normalize(),right=new Vector3().crossVectors(new Vector3(0,1,0),forward).normalize(),up=new Vector3().crossVectors(forward,right).normalize();
 const center=box.getCenter(new Vector3()),tanV=Math.tan(fov*Math.PI/360)*heightFraction,tanH=Math.tan(fov*Math.PI/360)*aspect*widthFraction;
 let distance=minimum;
 for(let i=0;i<8;i++){
  const p=new Vector3(i&1?box.max.x:box.min.x,i&2?box.max.y:box.min.y,i&4?box.max.z:box.min.z).sub(center),depth=p.dot(forward);
  distance=Math.max(distance,depth+Math.abs(p.dot(right))/Math.max(.01,tanH),depth+Math.abs(p.dot(up))/Math.max(.01,tanV));
 }
 return distance*1.12;
}

/** The camera for framing `box` inside the free part of the canvas (`free`, in canvas pixels: what is left between the side panels, the region bar and the info card):
 * the distance along `dir` that keeps every corner of the box inside that part, and the view offset that centres the box in it. Pure maths, tested in scripts/test-select-no-camera.mjs. */
export function focusFrame(box:Box3,dir:Vector3,fov:number,aspect:number,w:number,h:number,free:{left:number;right:number;top:number;bottom:number},scale=1){
 const availableWidth=Math.max(100,free.right-free.left),availableHeight=Math.max(100,free.bottom-free.top);
 const offset:[number,number]=[w/2-(free.left+free.right)/2,h/2-(free.top+free.bottom)/2];
 return {distance:framingDistance(box,dir,fov,aspect,availableWidth/w,availableHeight/h)*scale,offset};
}

/** The free part of the canvas for framing a region or a structure, from the edges the page already measured and the tool bars on the right (`rails`: each one's left edge and bottom edge in canvas pixels).
 * A bar normally ends the free part on its left side. A bar that only lies along the top of the picture (a tablet held upright: the tool bar is a short band at the top, yet it began at 60 % of the width)
 * would leave a narrow strip, so the free part then stays as wide as it was and starts below the bar instead. The bar keeps limiting the width while the rest is at least half of the canvas, so wide screens frame as before. */
export function freeAreaBesideRails(free:{left:number;right:number;top:number;bottom:number},w:number,h:number,rails:{left:number;bottom:number}[]){
 const out={...free};
 for(const r of rails){
  const limited=Math.min(out.right,r.left),topBand=r.bottom<h*.35;
  if(w>=768&&topBand&&limited-out.left<w*.5)out.top=Math.max(out.top,r.bottom+12);
  else out.right=limited;
 }
 return out;
}

/** The box of a region view (a region button of the atlas, many parts): the parts the view is about, plus the parts that are drawn around them, so nothing of what is on the screen is cut at the edge.
 * The hip bones belong to the picture of the pelvic organs, the ribs to the picture of the chest, though neither is among the parts of the region. A drawn part counts when its middle lies in the box of the region
 * grown by `grow` of its size on every side, and when it is not much taller than the region (the long bones of the legs and the arms run on far beyond a region; they are cut by the edge on purpose). */
export function regionFrameBox(focus:Box3,drawn:Box3[],grow=.3,tall=1.8){
 const size=focus.getSize(new Vector3()),around=focus.clone().expandByVector(size.clone().multiplyScalar(grow)),out=focus.clone(),mid=new Vector3(),extent=new Vector3();
 for(const b of drawn){
  if(b.isEmpty()||!around.containsPoint(b.getCenter(mid)))continue;
  if(b.getSize(extent).y>size.y*tall)continue;
  out.union(b);
 }
 return out;
}

/** The left panel as a box on the picture, or undefined when it should not count: on a phone it is a drawer. It is open only while a region or system is being chosen and shuts as soon as the choice is made,
 * so the picture must be framed for the screen without it (framing with the open drawer put the structure in the right-hand 30 % of the screen, small, and it was never reframed when the drawer closed). */
export const leftPanelRect=(selector:string,width:number):DOMRect|undefined=>{
 if(width<768)return undefined;
 return document.querySelector(selector)?.getBoundingClientRect();
};
