import {useEffect,useRef,useState} from 'react';
import './fox-loader.css';

// Fox loading animation (first open of the page only). Timings, frame order and sizes follow docs/prototypes/fox-loader.html.
// The fox walks along the head of the loading rail, walks off the screen at 100 %, and then sits at a desk in the bottom-right corner:
// hover or tap turns its head, a tap also makes it sweep its tail, and it sweeps by itself every 60 to 120 seconds.
const CELL=156.1,PREF_KEY='mj.fox.corner',PREF_EVENT='mj-fox-pref';
const HOLD=[150,120,105,105,120,150];
const SHEET_URL={right:`url(${import.meta.env.BASE_URL}assets/fox/turn-right.webp)`,left:`url(${import.meta.env.BASE_URL}assets/fox/turn-left.webp)`};
let foxFinished=false;   // the walk is played once per page load; coming back to this screen from the Quiz shows the desk straight away

// the desk corner is off unless the person turns it on in 更多顯示選項 → 關於與來源: the fox shows by default only while loading
export const readFoxCorner=()=>{try{return localStorage.getItem(PREF_KEY)==='on';}catch{return false;}};
export const writeFoxCorner=(on:boolean)=>{
 try{if(on)localStorage.setItem(PREF_KEY,'on');else localStorage.removeItem(PREF_KEY);}catch{/* storage unavailable: the choice lasts until reload */}
 window.dispatchEvent(new CustomEvent(PREF_EVENT,{detail:on}));
};

/** The "顯示小狐狸" switch (shown in the about sheet). */
export function FoxCornerSwitch(){
 const [on,setOn]=useState(readFoxCorner);
 useEffect(()=>{const f=(e:Event)=>setOn(!!(e as CustomEvent<boolean>).detail);window.addEventListener(PREF_EVENT,f);return()=>window.removeEventListener(PREF_EVENT,f);},[]);
 return <label className="fox-switch" style={{display:'flex',alignItems:'center',gap:8,margin:'12px 0',fontSize:13}}><input type="checkbox" checked={on} onChange={e=>writeFoxCorner(e.target.checked)}/>顯示小狐狸（右下角書桌畫面）</label>;
}

export default function FoxLoader({progress,trouble}:{progress:number;trouble:boolean}){
 const rail=useRef<HTMLDivElement>(null),fill=useRef<HTMLDivElement>(null),pct=useRef<HTMLDivElement>(null),walker=useRef<HTMLDivElement>(null);
 const corner=useRef<HTMLDivElement>(null),desk=useRef<HTMLDivElement>(null),sweep=useRef<HTMLDivElement>(null),hit=useRef<HTMLButtonElement>(null);
 const ctl=useRef<{setProgress:(p:number)=>void;setTrouble:(t:boolean)=>void}|null>(null);
 const [showCorner,setShowCorner]=useState(readFoxCorner);
 const cornerOn=useRef(showCorner);cornerOn.current=showCorner;
 const [walking,setWalking]=useState(!foxFinished);
 const [deskShown,setDeskShown]=useState(foxFinished);
 useEffect(()=>{const f=(e:Event)=>setShowCorner(!!(e as CustomEvent<boolean>).detail);window.addEventListener(PREF_EVENT,f);return()=>window.removeEventListener(PREF_EVENT,f);},[]);

 useEffect(()=>{
  const railEl=rail.current,fillEl=fill.current,pctEl=pct.current,fox=walker.current,cornerEl=corner.current,deskEl=desk.current,sweepEl=sweep.current,hitEl=hit.current;
  if(!cornerEl||!deskEl||!sweepEl||!hitEl)return;
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone=()=>window.matchMedia('(max-width: 600px)').matches;
  let progressNow=0,done=foxFinished,finishing=false,awake=false,sweeping=false,wagAfter=false,disposed=false;
  let seq:number|undefined,altTimer:number|undefined,dozeTimer:number|undefined,wagTimer:number|undefined,sweepSeq:number|undefined,sitTimer:number|undefined,wagAfterTimer:number|undefined;
  const clear=(t:number|undefined)=>{if(t!==undefined)window.clearTimeout(t);};
  const deskFrame=(i:number)=>{deskEl.style.backgroundPositionX=(-i*CELL)+'px';};
  const sweepFrame=(i:number)=>{sweepEl.style.backgroundPositionX=(-i*CELL)+'px';};
  let sheet:'left'|'right'|null=null;
  const useSheet=(side:'left'|'right')=>{if(sheet!==side){sheet=side;deskEl.style.backgroundImage=SHEET_URL[side];}};
  // head turn: frames 0-1 back view, 2 starting to turn, 3 profile, 4-7 looking at the viewer
  const play=(frames:number[],step:number,then?:()=>void)=>{
   clear(seq);let k=0;
   const next=()=>{if(disposed)return;deskFrame(frames[k]);k++;if(k<frames.length)seq=window.setTimeout(next,step);else if(then)then();};
   next();
  };
  // tail sweep: 7 full-scene drawings (0 tail on the right ... 6 on the left)
  const swing=(toLeft:boolean,then:()=>void)=>{
   const q=toLeft?[0,1,2,3,4,5,6]:[6,5,4,3,2,1,0];let i=0;
   const step=()=>{if(disposed)return;sweepFrame(q[i]);if(i>=6){sweepSeq=window.setTimeout(then,0);return;}sweepSeq=window.setTimeout(step,HOLD[toLeft?i:5-i]);i++;};
   step();
  };
  const wag=()=>{
   if(!done||reduce||sweeping||awake||phone()||!cornerOn.current)return;
   sweeping=true;sweepFrame(0);sweepEl.classList.add('foxl-on');
   swing(true,()=>{sweepSeq=window.setTimeout(()=>swing(false,()=>{sweepEl.classList.remove('foxl-on');sweeping=false;}),2000+Math.random()*1500);});
  };
  const stopSweep=()=>{clear(sweepSeq);sweeping=false;sweepEl.classList.remove('foxl-on');sweepFrame(0);};
  const scheduleWag=()=>{clear(wagTimer);wagTimer=window.setTimeout(()=>{if(done&&!awake)wag();scheduleWag();},60000+Math.random()*60000);};
  const idle=()=>{useSheet('right');deskFrame(0);scheduleWag();};
  const sideOf=(x:number)=>{const r=cornerEl.getBoundingClientRect();return x<r.left+r.width/2?'left':'right';};
  const wake=(side:'left'|'right')=>{
   if(!done||awake||!cornerOn.current)return;
   awake=true;clear(dozeTimer);clear(wagAfterTimer);stopSweep();
   useSheet(side);deskFrame(0);
   play(reduce?[6]:[2,3,4,5,6],110,()=>{
    if(reduce)return;
    let f=0;const tick=()=>{if(disposed||!awake)return;deskFrame(f?7:6);f=1-f;altTimer=window.setTimeout(tick,900);};
    altTimer=window.setTimeout(tick,900);
   });
  };
  const doze=()=>{
   if(!awake)return;
   awake=false;clear(altTimer);clear(dozeTimer);
   play(reduce?[0]:[5,4,3,2,0],110,()=>{idle();if(wagAfter){wagAfter=false;wagAfterTimer=window.setTimeout(wag,200);}});
  };
  const onEnter=(e:PointerEvent)=>{if(e.pointerType==='mouse'){clear(dozeTimer);wake(sideOf(e.clientX));}};
  const onLeave=(e:PointerEvent)=>{if(e.pointerType==='mouse'){clear(dozeTimer);dozeTimer=window.setTimeout(doze,900);}};
  const onClick=(e:MouseEvent)=>{
   if(awake){wagAfter=true;doze();}
   else{wagAfter=true;wake(e.detail===0?'right':sideOf(e.clientX));clear(dozeTimer);dozeTimer=window.setTimeout(doze,3000);}
  };
  hitEl.addEventListener('pointerenter',onEnter);hitEl.addEventListener('pointerleave',onLeave);hitEl.addEventListener('click',onClick);

  const showDesk=()=>{
   if(disposed)return;
   fox?.classList.add('foxl-gone');
   cornerEl.classList.add('foxl-show');idle();
   setWalking(false);setDeskShown(true);
  };
  const finish=()=>{
   if(finishing)return;
   finishing=true;done=true;foxFinished=true;
   document.body.classList.remove('foxl-loading');
   if(!railEl||!fox){showDesk();return;}
   if(pctEl)pctEl.textContent='載入完成';
   if(fillEl)fillEl.style.width='100%';
   railEl.classList.add('foxl-done');
   const cur=parseFloat(fox.style.left)||0,target=window.innerWidth+50,dist=Math.max(0,target-cur);   // same pace as walking: about 110 px/s
   fox.style.setProperty('--foxl-run-t',(dist/110)+'s');
   requestAnimationFrame(()=>{fox.classList.add('foxl-running');fox.style.left=target+'px';});
   sitTimer=window.setTimeout(showDesk,(reduce||dist<2)?250:dist/110*1000+150);
  };
  if(foxFinished){cornerEl.classList.add('foxl-show');idle();}
  else document.body.classList.add('foxl-loading');
  // While loading, the fox's centre stays inside [half a fox + 8 px, left edge of the percentage text - 8 px - half a fox]: it keeps walking on the spot at the limit,
  // so the whole fox and the percentage stay visible and never overlap. The rail itself still fills to the real progress.
  const placeFox=()=>{
   if(!fox)return;
   const half=fox.offsetWidth/2||32.25,W=window.innerWidth,pctLeft=pctEl?pctEl.getBoundingClientRect().left:W-16-38;
   const lo=half+8,hi=Math.max(lo,pctLeft-8-half);
   fox.style.left=Math.min(hi,Math.max(lo,progressNow/100*W))+'px';
  };
  const onResize=()=>{if(!done)placeFox();};
  window.addEventListener('resize',onResize);

  ctl.current={
   setProgress(p){
    if(done)return;
    progressNow=Math.max(progressNow,Math.max(0,Math.min(100,p)));   // never walks backwards when the loader restarts
    if(fillEl)fillEl.style.width=progressNow+'%';
    if(pctEl)pctEl.textContent=progressNow>=99?'載入中':`載入中 ${Math.round(progressNow)}%`;
    if(progressNow>=100){finish();return;}
    placeFox();
   },
   setTrouble(t){
    // a failed package keeps the loader below 100 %: bring the plain bar and its retry message back and let the fox stand still
    if(done)return;
    document.body.classList.toggle('foxl-loading',!t);
    fox?.classList.toggle('foxl-paused',t);
   },
  };
  return()=>{
   disposed=true;ctl.current=null;
   [seq,altTimer,dozeTimer,wagTimer,sweepSeq,sitTimer,wagAfterTimer].forEach(clear);
   hitEl.removeEventListener('pointerenter',onEnter);hitEl.removeEventListener('pointerleave',onLeave);hitEl.removeEventListener('click',onClick);
   window.removeEventListener('resize',onResize);
   document.body.classList.remove('foxl-loading');
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
 },[]);
 // The right tool column is a tall transparent block that would catch the pointer over the fox; while the desk is shown its empty parts let the pointer through.
 useEffect(()=>{const on=deskShown&&showCorner;document.body.classList.toggle('foxl-corner-on',on);return()=>document.body.classList.remove('foxl-corner-on');},[deskShown,showCorner]);
 useEffect(()=>{ctl.current?.setProgress(progress);},[progress]);
 useEffect(()=>{ctl.current?.setTrouble(trouble);},[trouble]);
 return <>
  {walking&&<>
   <div className="foxl-rail" ref={rail} aria-hidden="true"><div className="foxl-track"><div className="foxl-fill" ref={fill}/></div><div className="foxl-pct" ref={pct}>載入中</div></div>
   <div className="foxl-walker" ref={walker} aria-hidden="true"/>
  </>}
  <div className="foxl-corner" ref={corner} style={showCorner?undefined:{display:'none'}}>
   <div className="foxl-desk" ref={desk} aria-hidden="true"/>
   <div className="foxl-sweep" ref={sweep} aria-hidden="true"/>
   <button type="button" className="foxl-hit" ref={hit} aria-label="坐在書桌前的小狐狸，點一下會轉頭並掃尾"/>
   <button type="button" className="foxl-close" aria-label="隱藏小狐狸" title="隱藏小狐狸" onClick={()=>writeFoxCorner(false)}>×</button>
  </div>
 </>;
}
