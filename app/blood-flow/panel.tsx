import {useEffect,useMemo,useRef,useState} from 'react';
import {ChevronDown,ChevronUp,Pause,Play,RotateCcw,X} from 'lucide-react';
import type {Part,SceneState,SystemId} from '../anatomy';
import {structureProfile} from '../mj-structure-info';
import {matchesSex} from '../mj-sex';
import type {FlowIndex,FlowNetwork,KindFilter} from './types';
import type {BloodFlowState} from './overlay';

/** Settings of the blood-flow animation. Off by default: until one of the three buttons is pressed only the short list of regions has been read. */
export interface BloodFlowUi {region:string;start?:string;kind:KindFilter;playing:boolean;speed:number;restart:number;/** organs of the region drawn see-through around the vessels (off: not drawn) */organs:boolean;/** names beside the vessels */names:boolean;/** the page was too slow and went over to the arteries by itself */eased:boolean}

/** Chinese name shown in the lists of the panel (module level: a stable function). */
const zhOfPart=(p:Part)=>structureProfile(p.name,p.system,p).chinese??p.name;
const cleanBase=(url:string)=>`${import.meta.env.BASE_URL}${url.replace(/^\//,'')}`;
const SPEEDS=[.25,.5,1,1.5,2,3];
/** Systems of the organs a region draws see-through; the spleen is the only lymphatic organ that counts. */
const ORGAN_SYSTEMS:SystemId[]=['digestive','urinary','endocrine','lymphatic'];
export const isFlowOrgan=(p:Part)=>ORGAN_SYSTEMS.includes(p.system)&&(p.system!=='lymphatic'||/spleen/i.test(p.name));
export const flowVisible=(kind:KindFilter,organs:boolean):SystemId[]=>['skeletal',...(kind==='vein'?[]:['arterial' as const]),...(kind==='artery'?[]:['venous' as const]),...(organs?ORGAN_SYSTEMS:[])];

export interface BloodFlow {ui:BloodFlowUi|null;/** the region on screen has checked data */available:boolean;network:FlowNetwork|null;failed:boolean;/** goes into the scene state */scene:BloodFlowState|undefined;/** on in this region with this filter */turnOn:(kind:KindFilter)=>void;turnOff:()=>void;/** off without putting the earlier view back (the page sets its own) */stop:()=>void;change:(next:Partial<BloodFlowUi>)=>void}
type Before=Pick<SceneState,'visible'|'focusParts'|'fadedParts'|'flowVessels'|'flowOrgans'>;

/**
 * Reads the region list once the body is there, the network of a region when it is first played, and keeps what the page showed before so that switching off puts it back.
 * `region` is the region on screen (undefined: none that can play), `organs` the organs that belong to it, `settled` is true once every package has arrived.
 */
export function useBloodFlow(parts:Part[]|undefined,state:SceneState,setState:(f:(s:SceneState)=>SceneState)=>void,{region,organs,settled}:{region:string|undefined;organs:string[];settled:boolean}):BloodFlow{
 const [regions,setRegions]=useState<FlowIndex['regions']>([]);
 const [ui,setUi]=useState<BloodFlowUi|null>(null);
 const [loaded,setLoaded]=useState<{region:string;network:FlowNetwork|null}|null>(null);
 const before=useRef<Before|null>(null),shown=useRef<string[]|undefined>(undefined),ready=!!parts,latest=useRef(state);latest.current=state;
 useEffect(()=>{if(!ready)return;const stop=new AbortController();fetch(cleanBase('models/blood-flow/index.json'),{signal:stop.signal}).then(r=>r.ok?r.json() as Promise<FlowIndex>:null).then(i=>{if(i?.regions?.length)setRegions(i.regions);}).catch(()=>{});return()=>stop.abort();},[ready]);
 const playing=ui?.region;
 useEffect(()=>{
  if(!playing)return;const entry=regions.find(r=>r.id===playing);if(!entry)return;const stop=new AbortController();setLoaded(null);
  fetch(cleanBase(entry.url),{signal:stop.signal}).then(r=>{if(!r.ok)throw new Error(String(r.status));return r.json() as Promise<FlowNetwork>;}).then(network=>setLoaded({region:playing,network})).catch(()=>{if(!stop.signal.aborted)setLoaded({region:playing,network:null});});
  return()=>stop.abort();
 },[playing,regions]);
 const network=loaded&&loaded.region===playing?loaded.network:null;
 const kind=ui?.kind,withOrgans=ui?.organs;
 // the vessels of this region, the bones of the view and the organs (see-through): a vessel outside the region would look as if its blood stood still
 useEffect(()=>{
  if(!network||!parts||!before.current||!kind)return;const from=before.current.focusParts,near=from?new Set(from):null,vessels=network.vessels.flatMap(v=>v.parts),bones=parts.filter(p=>p.system==='skeletal'&&(!near||near.has(p.id))).map(p=>p.id);
  const ids=[...bones,...vessels,...(withOrgans?organs:[])],faded=[...(before.current.fadedParts??[]),...(withOrgans?organs:[])];
  shown.current=ids;setState(s=>({...s,focusParts:ids,flowVessels:vessels,flowOrgans:withOrgans?organs:undefined,fadedParts:faded.length?faded:undefined,visible:flowVisible(kind,!!withOrgans)}));
 },[network,parts,organs,kind,withOrgans]);
 const clear=()=>{before.current=null;shown.current=undefined;setUi(null);setLoaded(null);};
 const turnOff=()=>{if(!ui)return;const snap=before.current,mine=shown.current;clear();if(snap)setState(s=>mine===undefined||s.focusParts===mine?{...s,...snap}:{...s,flowVessels:undefined,flowOrgans:undefined});};
 const turnOn=(next:KindFilter)=>{
  if(ui){change({kind:next});return;}
  if(!region||!regions.some(r=>r.id===region))return;const s=latest.current;before.current={visible:s.visible,focusParts:s.focusParts,fadedParts:s.fadedParts,flowVessels:undefined,flowOrgans:undefined};
  setState(v=>({...v,explode:0,isolate:false,selected:[]}));setUi({region,kind:next,playing:true,speed:1,restart:0,organs:true,names:true,eased:false});
 };
 // another region or another depth of this one was picked: that view stays and the flow ends
 useEffect(()=>{if(ui&&(ui.region!==region||(shown.current!==undefined&&state.focusParts!==shown.current&&before.current))){clear();setState(s=>s.flowVessels?{...s,flowVessels:undefined,flowOrgans:undefined}:s);}},[region,state.focusParts]);
 const change=(next:Partial<BloodFlowUi>)=>setUi(u=>{
  if(!u)return u;const to={...u,...next};
  if(next.kind&&next.kind!==u.kind){to.restart=u.restart+1;const v=network?.vessels.find(x=>x.name===u.start);if(v&&next.kind!=='both'&&v.kind!==next.kind)to.start=undefined;}
  return to;
 });
 const labels=useMemo(()=>{if(!network||!parts)return undefined;const byId=new Map(parts.map(p=>[p.id,p]));return network.vessels.map(v=>{const p=v.parts.map(id=>byId.get(id)).find(Boolean);return {en:v.name,zh:p?zhOfPart(p):''};});},[network,parts]);
 // once per run and only when everything has arrived: a slow device is shown the arteries alone (fewer vessels to draw); the reader can take the veins back
 const slow=useRef(()=>{});slow.current=()=>setUi(u=>u&&!u.eased?{...u,eased:true,...(u.kind==='both'&&!u.start?{kind:'artery' as const,restart:u.restart+1}:{})}:u);
 const onSlow=useRef(()=>slow.current()).current;
 const scene=useMemo<BloodFlowState|undefined>(()=>ui&&network?{network,start:ui.start,kind:ui.kind,playing:ui.playing,speed:ui.speed,restart:ui.restart,labels:ui.names?labels:undefined,onSlow:settled&&!ui.eased?onSlow:undefined,eased:ui.eased}:undefined,[ui,network,labels,settled]);
 return {ui,available:!!region&&regions.some(r=>r.id===region),network,failed:!!loaded&&loaded.region===playing&&!loaded.network,scene,turnOn,turnOff,stop:clear,change};
}

const KINDS:{id:KindFilter;zh:string;en:string}[]=[{id:'both',zh:'總覽',en:'Overview'},{id:'artery',zh:'動脈',en:'Arteries'},{id:'vein',zh:'靜脈',en:'Veins'}];

/** The blood-flow choices of a region (same place and form as the teaching modes of the head). Pressing the one that is on ends the flow. */
export function BloodFlowBar({flow,onPick}:{flow:BloodFlow;onPick?:()=>void}){
 const {ui}=flow;if(!flow.available)return null;
 return <div className="flow-bar" role="group" aria-label="Blood flow｜血流">
  <div className="teach-title"><span>Blood flow</span><b>血流</b></div>
  <div className="flow-kinds">{KINDS.map(k=>{const on=ui?.kind===k.id;return <button type="button" key={k.id} className={on?'on':''} aria-pressed={on} onClick={()=>{if(on)flow.turnOff();else{flow.turnOn(k.id);onPick?.();}}}><span>{k.zh}</span><small lang="en">{k.en}</small></button>;})}</div>
 </div>;
}

/** The controls while it plays: part of the left panel on a wide screen, a sheet at the bottom that folds down to one row on a phone. */
export function BloodFlowControls({flow,parts,selected,sex,moving,sheet=false}:{flow:BloodFlow;parts:Part[];selected:string[];sex:SceneState['sex'];/** a joint is moved or the parts are spread out */moving:boolean;sheet?:boolean}){
 const {ui,network,change}=flow;
 const [open,setOpen]=useState(false);
 const byId=useMemo(()=>new Map(parts.map(p=>[p.id,p])),[parts]);
 const rows=useMemo(()=>network?network.vessels.map((v,i)=>{const p=v.parts.map(id=>byId.get(id)).find(Boolean);return {i,v,zh:p?zhOfPart(p):v.name};}).filter(r=>r.v.parts.length):[],[network,byId]);
 if(!ui)return null;
 const zhOf=(name:string)=>rows.find(r=>r.v.name===name)?.zh??name;
 const picked=rows.find(r=>selected.some(id=>r.v.parts.includes(id))&&(ui.kind==='both'||r.v.kind===ui.kind)),start=ui.start?rows.find(r=>r.v.name===ui.start):undefined;
 const play=<button type="button" className="flow-play" onClick={()=>change({playing:!ui.playing})} aria-label={ui.playing?'暫停':'播放'}>{ui.playing?<Pause size={16}/>:<Play size={16}/>}<span>{ui.playing?'暫停':'播放'}</span></button>;
 const status=!network&&<p className="flow-note" role="status">{flow.failed?'血流資料載入失敗，請結束後再試一次。':'載入中…'}</p>;
 const body=<>
  {!sheet&&status}
  <div className="flow-controls">{!sheet&&play}<button type="button" onClick={()=>change({restart:ui.restart+1,playing:true})} aria-label="由源頭重新開始"><RotateCcw size={15}/><span>重新開始</span></button></div>
  {sheet&&<div className="flow-kinds" role="group" aria-label="顯示動脈或靜脈">{KINDS.map(k=><button type="button" key={k.id} aria-pressed={ui.kind===k.id} className={ui.kind===k.id?'on':''} onClick={()=>change({kind:k.id})}><span>{k.zh}</span><small lang="en">{k.en}</small></button>)}</div>}
  <label className="flow-speed"><span>速度</span><input type="range" min={0} max={SPEEDS.length-1} step={1} value={Math.max(0,SPEEDS.indexOf(ui.speed))} onChange={e=>change({speed:SPEEDS[Number(e.target.value)]})} aria-valuetext={`${ui.speed} 倍`}/><output>{ui.speed}×</output></label>
  <label className="flow-switch"><span><b>器官半透明</b><small lang="en">See-through organs</small></span><input type="checkbox" role="switch" checked={ui.organs} onChange={e=>change({organs:e.target.checked})} aria-label="器官半透明顯示"/></label>
  <label className="flow-switch"><span><b>血管名稱</b><small lang="en">Vessel names</small></span><input type="checkbox" role="switch" checked={ui.names} onChange={e=>change({names:e.target.checked})} aria-label="在 3D 畫面顯示血管名稱"/></label>
  <label className="flow-pick"><span>由哪裡開始</span><select value={ui.start??''} onChange={e=>change({start:e.target.value||undefined,restart:ui.restart+1,playing:true})}><option value="">整個區域</option>{(['artery','vein'] as const).filter(k=>ui.kind==='both'||ui.kind===k).map(k=><optgroup key={k} label={k==='artery'?'動脈 Arteries':'靜脈 Veins'}>{rows.filter(r=>r.v.kind===k).map(r=><option key={r.i} value={r.v.name}>{r.zh}　{r.v.name}</option>)}</optgroup>)}</select></label>
  {picked&&picked.v.name!==ui.start&&<button type="button" className="flow-from" onClick={()=>change({start:picked.v.name,restart:ui.restart+1,playing:true})}><span>由所選血管開始：{picked.zh}</span><small lang="en">{picked.v.name}</small></button>}
  {start&&!start.v.parts.some(id=>{const p=byId.get(id);return !!p&&matchesSex(p,sex);})&&<p className="flow-note" role="status">這條血管只屬於男性或女性：請先在 Organs → 生殖系統選「男」或「女」，才會顯示。</p>}
  {start?.v.variation&&<p className="flow-note">起點有變異：{start.v.variation.zh}</p>}
  {ui.eased&&<p className="flow-note" role="status">裝置較慢，已自動減少重畫次數，並由總覽改為只看動脈；要看靜脈可再選「總覽」或「靜脈」。</p>}
  {moving&&<p className="flow-note" role="status">關節活動或分解顯示時暫停顯示血流，回到原位後恢復。</p>}
  <ul className="flow-legend"><li><i style={{background:'#ff8a5c'}}/>動脈：離開心臟</li><li><i style={{background:'#6fc3ff'}}/>靜脈：流回心臟</li>{network?.vessels.some(v=>v.portal)&&<li><i style={{background:'#c9a2ff'}}/>門靜脈：流入肝</li>}</ul>
  {!!network?.gaps.length&&<details className="flow-gaps"><summary>模型尚未相連（{network.gaps.length} 處）：只在各自管段內流動，縫隙不畫</summary><ul>{network.gaps.map((g,i)=><li key={i}>{g.from===g.to?`${zhOf(g.from)}（本身分成數段）`:`${zhOf(g.from)} → ${zhOf(g.to)}`}</li>)}</ul></details>}
  <p className="flow-note">示意動畫：只表示方向與先後，不代表實際流速。</p>
 </>;
 if(!sheet)return <section className="flow-panel" aria-label="Blood flow controls｜血流控制">{body}</section>;
 return <section className={`flow-panel flow-sheet glass${open?' open':''}`} aria-label="Blood flow controls｜血流控制">
  <div className="flow-sheet-head">{play}<span className="flow-sheet-title"><b>血流｜{KINDS.find(k=>k.id===ui.kind)!.zh}</b><small lang="en">Blood flow · {KINDS.find(k=>k.id===ui.kind)!.en}</small></span>
   <button type="button" className="flow-icon" aria-expanded={open} aria-label={open?'收起血流控制':'展開血流控制'} onClick={()=>setOpen(o=>!o)}>{open?<ChevronDown size={20}/>:<ChevronUp size={20}/>}</button>
   <button type="button" className="flow-icon" aria-label="結束血流" onClick={flow.turnOff}><X size={18}/></button></div>
  {status}{open&&<div className="flow-sheet-body">{body}</div>}
 </section>;
}
