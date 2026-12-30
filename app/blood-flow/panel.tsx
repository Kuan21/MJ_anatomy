import {useEffect,useMemo,useRef,useState} from 'react';
import {ChevronDown,ChevronUp,Pause,Play,RotateCcw,X} from 'lucide-react';
import type {Part,SceneState,SystemId} from '../anatomy';
import {structureProfile} from '../mj-structure-info';
import {matchesSex} from '../mj-sex';
import type {FlowIndex,FlowNetwork,KindFilter} from './types';
import type {BloodFlowState} from './overlay';
import {beforeOf,leaveFlow,sameView,type Before} from './leave';
import {FLOW_COLOURS} from './colours';

/** Settings of the blood-flow animation. Off by default: until one of the three buttons is pressed only the short list of regions has been read. */
export interface BloodFlowUi {region:string;start?:string;kind:KindFilter;playing:boolean;speed:number;restart:number;/** organs of the region drawn see-through around the vessels (off: not drawn) */organs:boolean;/** names beside the vessels */names:boolean;/** the page was too slow and went over to the arteries by itself */eased:boolean;/** 血流與神經走向: vessels and nerves alone, the signals of the nerves drawn as well */nerves:boolean}
export type FlowPick=KindFilter|'nerves';
export const pickOf=(ui:BloodFlowUi):FlowPick=>ui.nerves?'nerves':ui.kind;
const NERVE_URL='models/nerve-flow/nerves.json';

/** Chinese name shown in the lists of the panel (module level: a stable function). */
const zhOfPart=(p:Part)=>structureProfile(p.name,p.system,p).chinese??p.name;
export const cleanBase=(url:string)=>`${import.meta.env.BASE_URL}${url.replace(/^\//,'')}`;
const SPEEDS=[.25,.5,1,1.5,2,3];
/** Systems of the organs a region draws see-through; the spleen is the only lymphatic organ that counts, and of the heart the walls (its cavities are solid casts that would hide the coronary vessels). */
const ORGAN_SYSTEMS:SystemId[]=['digestive','urinary','endocrine','lymphatic','cardiac','respiratory'];
export const isFlowOrgan=(p:Part)=>ORGAN_SYSTEMS.includes(p.system)&&(p.system!=='lymphatic'||/spleen/i.test(p.name))&&(p.system!=='cardiac'||/^wall of /i.test(p.name));
export const flowVisible=(kind:KindFilter,organs:boolean):SystemId[]=>['skeletal',...(kind==='vein'?[]:['arterial' as const]),...(kind==='artery'?[]:['venous' as const]),...(organs?ORGAN_SYSTEMS:[])];

/** what one of the four choices changes: the nerve view starts without organs, so that only vessels and nerves are left (the switch brings them back) */
const settingsOf=(pick:FlowPick):Partial<BloodFlowUi>=>pick==='nerves'?{nerves:true,kind:'both',start:undefined,organs:false}:{nerves:false,kind:pick,organs:true};
export interface BloodFlow {ui:BloodFlowUi|null;/** the region on screen has checked data */available:boolean;network:FlowNetwork|null;failed:boolean;/** goes into the scene state */scene:BloodFlowState|undefined;nerveScene:BloodFlowState|undefined;/** on in this region with this choice */turnOn:(kind:FlowPick)=>void;turnOff:()=>void;/** off without putting the earlier view back (the page sets its own) */stop:()=>void;/** a state without what the flow put into it: for a view that remembers the state to come back to */without:(s:SceneState)=>SceneState;/** the choices offered (default: all four) */kinds?:FlowPick[];/** what the see-through switch is about, when it is not the organs of a region */coverLabel?:{zh:string;en:string};/** why nothing is drawn right now, instead of the note on joints */pausedNote?:string;change:(next:Partial<BloodFlowUi>)=>void}

/**
 * Reads the region list once the body is there, the network of a region when it is first played, and keeps what the page showed before so that switching off puts it back.
 * `region` is the region on screen (undefined: none that can play), `organs` the organs that belong to it, `settled` is true once every package has arrived.
 */
export function useBloodFlow(parts:Part[]|undefined,state:SceneState,setState:(f:(s:SceneState)=>SceneState)=>void,{region,organs,nerves:regionNerves,settled}:{region:string|undefined;organs:string[];/** nerves of the region: parts of the body model, and which meshes of the nerve layer */nerves?:{ids:string[];filter:(name:string)=>boolean};settled:boolean}):BloodFlow{
 const [regions,setRegions]=useState<FlowIndex['regions']>([]);
 const [ui,setUi]=useState<BloodFlowUi|null>(null);
 const [loaded,setLoaded]=useState<{region:string;network:FlowNetwork|null}|null>(null);
 const before=useRef<Before|null>(null),/* the last state in which the flow was still in place, with the switches the reader turned meanwhile */seen=useRef<SceneState>(state),shown=useRef<string[]|undefined>(undefined),ready=!!parts,latest=useRef(state);latest.current=state;
 useEffect(()=>{if(!ready)return;const stop=new AbortController();fetch(cleanBase('models/blood-flow/index.json'),{signal:stop.signal}).then(r=>r.ok?r.json() as Promise<FlowIndex>:null).then(i=>{if(i?.regions?.length)setRegions(i.regions);}).catch(()=>{});return()=>stop.abort();},[ready]);
 const playing=ui?.region;
 useEffect(()=>{
  if(!playing)return;const entry=regions.find(r=>r.id===playing);if(!entry)return;const stop=new AbortController();setLoaded(null);
  fetch(cleanBase(entry.url),{signal:stop.signal}).then(r=>{if(!r.ok)throw new Error(String(r.status));return r.json() as Promise<FlowNetwork>;}).then(network=>setLoaded({region:playing,network})).catch(()=>{if(!stop.signal.aborted)setLoaded({region:playing,network:null});});
  return()=>stop.abort();
 },[playing,regions]);
 const network=loaded&&loaded.region===playing?loaded.network:null;
 const kind=ui?.kind,withOrgans=ui?.organs,withNerves=!!ui?.nerves;
 const [nerveNet,setNerveNet]=useState<FlowNetwork|null>(null),[nerveFailed,setNerveFailed]=useState(false);
 useEffect(()=>{if(!withNerves||nerveNet)return;const stop=new AbortController();setNerveFailed(false);fetch(cleanBase(NERVE_URL),{signal:stop.signal}).then(r=>{if(!r.ok)throw new Error(String(r.status));return r.json() as Promise<FlowNetwork>;}).then(setNerveNet).catch(()=>{if(!stop.signal.aborted)setNerveFailed(true);});return()=>stop.abort();},[withNerves,nerveNet]);
 // the vessels of this region, the bones of the view and the organs (see-through): a vessel outside the region would look as if its blood stood still
 useEffect(()=>{
  // another region is on screen already: the flow ends below, and must not draw the old vessels once more
  if(!network||!parts||!before.current||!kind||network.region!==region)return;const from=before.current.focusParts,near=from?new Set(from):null,vessels=network.vessels.flatMap(v=>v.parts),bones=parts.filter(p=>p.system==='skeletal'&&(!near||near.has(p.id))).map(p=>p.id);
  // the skull would hide the vessels inside it, so the bones of the head are always see-through; with the nerves on, the bones of every region step back too; the nerves are those of the region that have a direction
  const known=withNerves&&nerveNet?new Set(nerveNet.vessels.flatMap(v=>v.parts)):null,nerves=known?(regionNerves?.ids??[]).filter(id=>known.has(id)):[];
  const ids=[...bones,...vessels,...nerves,...(withOrgans?organs:[])],faded=[...(before.current.fadedParts??[]),...(withNerves||network.region==='head'?bones:[]),...(withOrgans?organs:[])];
  shown.current=ids;const nerveFilter=withNerves?regionNerves?.filter:before.current.nerveFilter;setState(s=>({...s,nerveFilter,focusParts:ids,flowVessels:vessels,flowOrgans:withOrgans?organs:undefined,fadedParts:faded.length?faded:undefined,visible:[...flowVisible(kind,!!withOrgans),...(withNerves?['nervous' as const]:[])]}));
 },[network,parts,region,organs,regionNerves,kind,withOrgans,withNerves,nerveNet]);
 const clear=()=>{before.current=null;shown.current=undefined;setUi(null);setLoaded(null);};
 const turnOff=()=>{if(!ui)return;const snap=before.current,last=seen.current;clear();if(snap)setState(s=>leaveFlow(s,last,snap));};
 const turnOn=(next:FlowPick)=>{
  if(ui){change(settingsOf(next));return;}
  if(!region||!regions.some(r=>r.id===region))return;seen.current=latest.current;before.current=beforeOf(latest.current);
  setState(v=>({...v,explode:0,isolate:false,selected:[]}));setUi({region,kind:'both',playing:true,speed:1,restart:0,organs:true,names:true,eased:false,nerves:false,...settingsOf(next)});
 };
 // another region, another depth of this one or another mode was picked: the flow ends. What that view set itself stays, everything else goes back to what it was before the flow
 useEffect(()=>{
  const snap=before.current;if(!ui||!snap)return;const last=seen.current;
  if(ui.region!==region||!sameView(state,shown.current??snap.focusParts,last)){clear();setState(s=>leaveFlow(s,last,snap));return;}
  seen.current=state;
 },[region,state,ui]);
 const without=(s:SceneState)=>ui&&before.current?{...s,...before.current}:s;
 const change=(next:Partial<BloodFlowUi>)=>setUi(u=>{
  if(!u)return u;const to={...u,...next};
  if((next.kind&&next.kind!==u.kind)||(next.nerves!==undefined&&next.nerves!==u.nerves)){to.restart=u.restart+1;const v=network?.vessels.find(x=>x.name===u.start);if(v&&next.kind!=='both'&&v.kind!==next.kind)to.start=undefined;}
  return to;
 });
 const labels=useMemo(()=>{if(!network||!parts)return undefined;const byId=new Map(parts.map(p=>[p.id,p]));return network.vessels.map(v=>{const p=v.parts.map(id=>byId.get(id)).find(Boolean);return {en:v.name,zh:v.zh??(p?zhOfPart(p):'')};});},[network,parts]);
 // once per run and only when everything has arrived: a slow device is shown the arteries alone (fewer vessels to draw); the reader can take the veins back
 const slow=useRef(()=>{});slow.current=()=>setUi(u=>u&&!u.eased?{...u,eased:true,...(u.kind==='both'&&!u.start?{kind:'artery' as const,restart:u.restart+1}:{})}:u);
 const onSlow=useRef(()=>slow.current()).current;
 const scene=useMemo<BloodFlowState|undefined>(()=>ui&&network?{network,start:ui.start,kind:ui.kind,playing:ui.playing,speed:ui.speed,restart:ui.restart,labels:ui.names&&!ui.nerves?labels:undefined,onSlow:settled&&!ui.eased?onSlow:undefined,eased:ui.eased}:undefined,[ui,network,labels,settled]);
 const nerveLabels=useMemo(()=>nerveNet?.vessels.map(v=>({en:v.name,zh:v.zh??''})),[nerveNet]);
 const nerveScene=useMemo<BloodFlowState|undefined>(()=>ui?.nerves&&nerveNet&&network?{network:nerveNet,kind:'both',playing:ui.playing,speed:ui.speed,restart:ui.restart,labels:ui.names?nerveLabels:undefined,eased:ui.eased}:undefined,[ui,nerveNet,network,nerveLabels]);
 return {ui,available:!!region&&regions.some(r=>r.id===region),network,failed:(!!loaded&&loaded.region===playing&&!loaded.network)||(withNerves&&nerveFailed),scene,nerveScene,turnOn,turnOff,stop:clear,without,change};
}

const KINDS:{id:FlowPick;zh:string;en:string}[]=[{id:'both',zh:'總覽',en:'Overview'},{id:'artery',zh:'動脈',en:'Arteries'},{id:'vein',zh:'靜脈',en:'Veins'},{id:'nerves',zh:'血管＋神經',en:'With nerves'}];
const kindsOf=(flow:BloodFlow)=>flow.kinds?KINDS.filter(k=>flow.kinds!.includes(k.id)):KINDS;

/** The blood-flow choices of a region (same place and form as the teaching modes of the head). Pressing the one that is on ends the flow. */
export function BloodFlowPanel({flow,onPick}:{flow:BloodFlow;onPick?:()=>void}){
 const {ui}=flow;if(!flow.available)return null;
 return <div className="flow-bar" role="group" aria-label="Blood flow and nerves｜血流與神經走向">
  <div className="teach-title"><span>Blood flow</span><b>血流</b></div>
  <div className="flow-kinds">{kindsOf(flow).map(k=>{const on=!!ui&&pickOf(ui)===k.id;return <button type="button" key={k.id} className={on?'on':''} aria-pressed={on} onClick={()=>{if(on)flow.turnOff();else{flow.turnOn(k.id);onPick?.();}}}><span>{k.zh}</span><small lang="en">{k.en}</small></button>;})}</div>
 </div>;
}

/** The controls while it plays: part of the left panel on a wide screen, a sheet at the bottom that folds down to one row on a phone. */
export function BloodFlowControls({flow,parts,selected,sex,moving,sheet=false}:{flow:BloodFlow;parts:Part[];selected:string[];sex:SceneState['sex'];/** a joint is moved or the parts are spread out */moving:boolean;sheet?:boolean}){
 const {ui,network,change}=flow;
 const [open,setOpen]=useState(false),cover=flow.coverLabel??{zh:'器官半透明',en:'See-through organs'};
 const byId=useMemo(()=>new Map(parts.map(p=>[p.id,p])),[parts]);
 const rows=useMemo(()=>network?network.vessels.map((v,i)=>{const p=v.parts.map(id=>byId.get(id)).find(Boolean);return {i,v,zh:v.zh??(p?zhOfPart(p):v.name)};}).filter(r=>r.v.parts.length):[],[network,byId]);
 if(!ui)return null;
 const zhOf=(name:string)=>rows.find(r=>r.v.name===name)?.zh??name;
 const picked=rows.find(r=>selected.some(id=>r.v.parts.includes(id))&&(ui.kind==='both'||r.v.kind===ui.kind)),start=ui.start?rows.find(r=>r.v.name===ui.start):undefined;
 const play=<button type="button" className="flow-play" onClick={()=>change({playing:!ui.playing})} aria-label={ui.playing?'暫停':'播放'}>{ui.playing?<Pause size={16}/>:<Play size={16}/>}<span>{ui.playing?'暫停':'播放'}</span></button>;
 const status=!network&&<p className="flow-note" role="status">{flow.failed?'血流資料載入失敗，請結束後再試一次。':'載入中…'}</p>;
 const body=<>
  {!sheet&&status}
  <div className="flow-controls">{!sheet&&play}<button type="button" onClick={()=>change({restart:ui.restart+1,playing:true})} aria-label="由源頭重新開始"><RotateCcw size={15}/><span>重新開始</span></button></div>
  {sheet&&<div className="flow-kinds" role="group" aria-label="顯示動脈或靜脈">{kindsOf(flow).map(k=><button type="button" key={k.id} aria-pressed={pickOf(ui)===k.id} className={pickOf(ui)===k.id?'on':''} onClick={()=>change(settingsOf(k.id))}><span>{k.zh}</span><small lang="en">{k.en}</small></button>)}</div>}
  <label className="flow-speed"><span>速度</span><input type="range" min={0} max={SPEEDS.length-1} step={1} value={Math.max(0,SPEEDS.indexOf(ui.speed))} onChange={e=>change({speed:SPEEDS[Number(e.target.value)]})} aria-valuetext={`${ui.speed} 倍`}/><output>{ui.speed}×</output></label>
  <label className="flow-switch"><span><b>{cover.zh}</b><small lang="en">{cover.en}</small></span><input type="checkbox" role="switch" checked={ui.organs} onChange={e=>change({organs:e.target.checked})} aria-label={cover.zh}/></label>
  <label className="flow-switch"><span><b>{ui.nerves?'神經名稱':'血管名稱'}</b><small lang="en">{ui.nerves?'Nerve names':'Vessel names'}</small></span><input type="checkbox" role="switch" checked={ui.names} onChange={e=>change({names:e.target.checked})} aria-label={`在 3D 畫面顯示${ui.nerves?'神經':'血管'}名稱`}/></label>
  <label className="flow-pick"><span>由哪裡開始</span><select value={ui.start??''} onChange={e=>change({start:e.target.value||undefined,restart:ui.restart+1,playing:true})}><option value="">整個區域</option>{(['artery','vein'] as const).filter(k=>ui.kind==='both'||ui.kind===k).map(k=><optgroup key={k} label={k==='artery'?'動脈 Arteries':'靜脈 Veins'}>{rows.filter(r=>r.v.kind===k).map(r=><option key={r.i} value={r.v.name}>{r.zh}　{r.v.name}</option>)}</optgroup>)}</select></label>
  {picked&&picked.v.name!==ui.start&&<button type="button" className="flow-from" onClick={()=>change({start:picked.v.name,restart:ui.restart+1,playing:true})}><span>由所選血管開始：{picked.zh}</span><small lang="en">{picked.v.name}</small></button>}
  {start&&start.v.parts.some(id=>byId.has(id))&&!start.v.parts.some(id=>{const p=byId.get(id);return !!p&&matchesSex(p,sex);})&&<p className="flow-note" role="status">這條血管只屬於男性或女性：請先在 Organs → 生殖系統選「男」或「女」，才會顯示。</p>}
  {start?.v.variation&&<p className="flow-note">起點有變異：{start.v.variation.zh}</p>}
  {ui.eased&&<p className="flow-note" role="status">裝置較慢，已自動減少重畫次數，並由總覽改為只看動脈；要看靜脈可再選「總覽」或「靜脈」。</p>}
  {moving&&<p className="flow-note" role="status">{flow.pausedNote??'關節活動或分解顯示時暫停顯示血流，回到原位後恢復。'}</p>}
  <ul className="flow-legend"><li><i style={{background:'#ff8a5c'}}/>動脈：離開心臟</li><li><i style={{background:'#6fc3ff'}}/>靜脈：流回心臟</li>{network?.vessels.some(v=>v.portal)&&<li><i style={{background:'#c9a2ff'}}/>門靜脈：流入肝</li>}
   {ui.nerves&&<><li><i style={{background:FLOW_COLOURS.motor}}/>運動神經：中樞 → 周邊</li><li><i style={{background:FLOW_COLOURS.visceral}}/>內臟運動（自主）：中樞 → 周邊</li><li><i style={{background:FLOW_COLOURS.sensory}}/>感覺神經：周邊 → 中樞</li><li><i style={{background:`linear-gradient(${FLOW_COLOURS.motor} 50%,${FLOW_COLOURS.sensory} 50%)`}}/>混合神經：兩色並排，各走一向</li></>}</ul>
  {!!network?.gaps.length&&<details className="flow-gaps"><summary>模型尚未相連（{network.gaps.length} 處）：只在各自管段內流動，縫隙不畫</summary><ul>{network.gaps.map((g,i)=><li key={i}>{g.from===g.to?`${zhOf(g.from)}（本身分成數段）`:`${zhOf(g.from)} → ${zhOf(g.to)}`}</li>)}</ul></details>}
  <p className="flow-note">示意動畫：只表示方向與先後，不代表實際{ui.nerves?'流速或傳導速度':'流速'}。</p>
 </>;
 if(!sheet)return <section className="flow-panel" aria-label="Blood flow controls｜血流控制">{body}</section>;
 return <section className={`flow-panel flow-sheet glass${open?' open':''}`} aria-label="Blood flow controls｜血流控制">
  <div className="flow-sheet-head">{play}<span className="flow-sheet-title"><b>血流｜{KINDS.find(k=>k.id===pickOf(ui))!.zh}</b><small lang="en">Blood flow · {KINDS.find(k=>k.id===pickOf(ui))!.en}</small></span>
   <button type="button" className="flow-icon" aria-expanded={open} aria-label={open?'收起血流控制':'展開血流控制'} onClick={()=>setOpen(o=>!o)}>{open?<ChevronDown size={20}/>:<ChevronUp size={20}/>}</button>
   <button type="button" className="flow-icon" aria-label="結束血流" onClick={flow.turnOff}><X size={18}/></button></div>
  {status}{open&&<div className="flow-sheet-body">{body}</div>}
 </section>;
}
