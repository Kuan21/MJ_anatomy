import {Search,Wrench} from 'lucide-react';
import {REGION_BAR,regionDef,type RegionKey,type Side} from '../mj-region-bar';
import {HOME_HASH} from '../home/route';
import './stage.css';
import {WHATIF_ACTIONS,type WhatIfAction} from './whatif-actions';

/** The chrome of the full-screen 3D home: mode bar and search on top, body-part buttons at the bottom, tools folded into one button. Everything that used to sit around the model is reached from here. */
export type StageMode='explore'|'quiz'|'whatif';
interface Props{
 mode:StageMode;
 /** Quiz opens the body-part chooser of the existing Quiz; What if opens the joint movement tools */
 quizHref:string;
 onWhatIf:()=>void;
 onExplore:()=>void;
 searchOpen:boolean;
 onSearch:()=>void;
 toolsOpen:boolean;
 onTools:()=>void;
 topRegion:string;
 /** a region other than 全身 is chosen: its depth and side choices show in the dock */
 picked:boolean;
 regionSub?:string;
 side:'both'|Side;
 onRegion:(key:RegionKey)=>void;
 onSub:(key:RegionKey,id:string)=>void;
 onSide:(side:'both'|Side)=>void;
 /** What if: the picked action (or none yet), picking one, and the old joint tools */
 actionId?:string;
 onAction:(a:WhatIfAction)=>void;
 onJointTools:()=>void;
}
const SIDES:['both'|Side,string,string][]=[['both','Both','雙側'],['left','Left','左側'],['right','Right','右側']];
export function StageChrome(p:Props){
 const def=regionDef(p.topRegion as RegionKey);
 return <>
  <header className="stage-top">
   <a className="stage-logo" href={HOME_HASH} aria-label="回到首頁 Home" title="回到首頁 Home"><strong>MJ Anatomy</strong></a>
   <div className="stage-modes" role="group" aria-label="模式 Mode">
    <button type="button" aria-pressed={p.mode==='explore'} onClick={p.onExplore}><span className="en">Explore</span><small className="zh">探索</small></button>
    <a role="button" className="stage-mode-link" href={p.quizHref} aria-pressed={p.mode==='quiz'}><span className="en">Quiz</span><small className="zh">測驗</small></a>
    <button type="button" aria-pressed={p.mode==='whatif'} onClick={p.onWhatIf}><span className="en">What if</span><small className="zh">動作</small></button>
   </div>
   <button type="button" className="stage-search" aria-pressed={p.searchOpen} onClick={p.onSearch} aria-label="搜尋構造 Find a structure"><Search size={18} aria-hidden/><span className="en">Search</span><small className="zh">搜尋構造</small><kbd>/</kbd></button>
   <button type="button" className="stage-tools-btn" aria-pressed={p.toolsOpen} aria-expanded={p.toolsOpen} onClick={p.onTools}><Wrench size={18} aria-hidden/><span className="en">Tools</span><small className="zh">工具</small></button>
  </header>
  {p.mode==='whatif'&&(()=>{const a=WHATIF_ACTIONS.find(x=>x.id===p.actionId);return <section className="stage-card" aria-live="polite" aria-label="動作說明">
   {a?<>
    <h1>{a.zh}</h1><p className="stage-card-sub">{a.en}</p>
    <p>{a.text}</p>
    <dl><dt>肌肉 Muscles</dt><dd>{a.muscles}</dd><dt>神經 Nerves</dt><dd>{a.nerves}</dd></dl>
    {a.animation&&<a className="stage-card-btn" href={a.animation.href}>{a.animation.zh}<small>{a.animation.en}</small></a>}
   </>:<><h1>動作 What if</h1><p>選一個日常動作，鏡頭會移到那個部位，說明哪些肌肉在工作、由哪些神經支配。</p></>}
   <button type="button" className="stage-card-btn quiet" onClick={p.onJointTools}>自己拖動關節<small>Move the joints</small></button>
  </section>;})()}
  <nav className="stage-dock" aria-label={p.mode==='whatif'?'日常動作 Everyday actions':'身體部位 Body parts'}>
   {p.mode==='whatif'?<div className="stage-dock-main" role="group" aria-label="選一個日常動作">
    {WHATIF_ACTIONS.map(a=><button type="button" key={a.id} aria-pressed={p.actionId===a.id} onClick={()=>p.onAction(a)}><span className="en">{a.en}</span><small className="zh">{a.zh}</small></button>)}
   </div>:<>
   {p.picked&&(def.subs||def.paired)&&<div className="stage-dock-sub">
    {def.subs?.map(s=><button type="button" key={s.id} aria-pressed={p.regionSub===s.id} onClick={()=>p.onSub(def.key,s.id)}>{s.label}</button>)}
    {def.paired&&SIDES.map(([id,en,zh])=><button type="button" key={id} className="stage-side" aria-pressed={p.side===id} onClick={()=>p.onSide(id)}><span className="en">{en}</span><small className="zh">{zh}</small></button>)}
   </div>}
   <div className="stage-dock-main" role="group" aria-label="選一個部位；選「全身」回到全部">
    {REGION_BAR.map(r=><button type="button" key={r.key} aria-pressed={p.topRegion===r.key} onClick={()=>p.onRegion(r.key)}><span className="en">{r.en}</span><small className="zh">{r.label}</small></button>)}
   </div></>}
  </nav>
 </>;
}
