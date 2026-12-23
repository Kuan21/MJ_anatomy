import {useEffect,useMemo,useRef,useState} from 'react';
import {Pause,Play,RotateCcw} from 'lucide-react';
import type {Part,SceneState,SystemId} from '../anatomy';
import {structureProfile} from '../mj-structure-info';
import {matchesSex} from '../mj-sex';
import type {FlowIndex,FlowNetwork,KindFilter} from './types';
import type {BloodFlowState} from './overlay';

/** Settings of the blood-flow animation. Off by default: until the switch is turned on only the short list of regions has been read. */
export interface BloodFlowUi {region:string;start?:string;kind:KindFilter;playing:boolean;speed:number;restart:number}

/** Chinese name shown in the lists of the panel (module level: a stable function). */
const zhOfPart=(p:Part)=>structureProfile(p.name,p.system,p).chinese??p.name;
const cleanBase=(url:string)=>`${import.meta.env.BASE_URL}${url.replace(/^\//,'')}`;
const SPEEDS=[.25,.5,1,1.5,2,3];
const VISIBLE:Record<KindFilter,SystemId[]>={both:['skeletal','arterial','venous'],artery:['skeletal','arterial'],vein:['skeletal','venous']};

export interface BloodFlow {ui:BloodFlowUi|null;regions:FlowIndex['regions'];network:FlowNetwork|null;failed:boolean;/** goes into the scene state */scene:BloodFlowState|undefined;turn:(on:boolean)=>void;/** off without putting the earlier view back (the page sets its own) */stop:()=>void;change:(next:Partial<BloodFlowUi>)=>void}

/** Reads the region list once the body is there, a region's network when it is first played, and keeps what the page showed before so that switching off puts it back. */
export function useBloodFlow(parts:Part[]|undefined,state:SceneState,setState:(f:(s:SceneState)=>SceneState)=>void):BloodFlow{
 const [regions,setRegions]=useState<FlowIndex['regions']>([]);
 const [ui,setUi]=useState<BloodFlowUi|null>(null);
 const [loaded,setLoaded]=useState<{region:string;network:FlowNetwork|null}|null>(null);
 const before=useRef<Pick<SceneState,'visible'|'focusParts'|'flowVessels'>|null>(null),shown=useRef<string[]|undefined>(undefined),ready=!!parts,latest=useRef(state);latest.current=state;
 useEffect(()=>{if(!ready)return;const stop=new AbortController();fetch(cleanBase('models/blood-flow/index.json'),{signal:stop.signal}).then(r=>r.ok?r.json() as Promise<FlowIndex>:null).then(i=>{if(i?.regions?.length)setRegions(i.regions);}).catch(()=>{});return()=>stop.abort();},[ready]);
 const region=ui?.region;
 useEffect(()=>{
  if(!region)return;const entry=regions.find(r=>r.id===region);if(!entry)return;const stop=new AbortController();setLoaded(null);
  fetch(cleanBase(entry.url),{signal:stop.signal}).then(r=>{if(!r.ok)throw new Error(String(r.status));return r.json() as Promise<FlowNetwork>;}).then(network=>setLoaded({region,network})).catch(()=>{if(!stop.signal.aborted)setLoaded({region,network:null});});
  return()=>stop.abort();
 },[region,regions]);
 const network=loaded&&loaded.region===region?loaded.network:null;
 // only the vessels of this region and the bones of the view: a vessel outside the region would look as if its blood stood still
 useEffect(()=>{
  if(!network||!parts||!before.current)return;const from=before.current.focusParts,near=from?new Set(from):null,vessels=network.vessels.flatMap(v=>v.parts),ids=[...parts.filter(p=>p.system==='skeletal'&&(!near||near.has(p.id))).map(p=>p.id),...vessels];
  shown.current=ids;setState(s=>({...s,focusParts:ids,flowVessels:vessels}));
 },[network,parts]);
 const turn=(on:boolean)=>{
  if(on&&!ui&&regions.length){before.current={visible:latest.current.visible,focusParts:latest.current.focusParts,flowVessels:undefined};setState(s=>({...s,visible:VISIBLE.both,explode:0,isolate:false}));setUi({region:regions[0].id,kind:'both',playing:true,speed:1,restart:0});}
  if(!on&&ui){const snap=before.current;before.current=null;setUi(null);setLoaded(null);if(snap)setState(s=>/* another region was picked meanwhile: that view stays */s.focusParts===shown.current?{...s,...snap}:{...s,flowVessels:undefined});}
 };
 const stop=()=>{before.current=null;setUi(null);setLoaded(null);};
 const change=(next:Partial<BloodFlowUi>)=>{if(!ui)return;if(next.kind&&next.kind!==ui.kind)setState(s=>({...s,visible:VISIBLE[next.kind!]}));setUi({...ui,...next});};
 const scene=useMemo<BloodFlowState|undefined>(()=>ui&&network?{network,start:ui.start,kind:ui.kind,playing:ui.playing,speed:ui.speed,restart:ui.restart}:undefined,[ui,network]);
 return {ui,regions,network,failed:!!loaded&&loaded.region===region&&!loaded.network,scene,turn,stop,change};
}

const KINDS:{id:KindFilter;zh:string;en:string}[]=[{id:'both',zh:'全部',en:'All'},{id:'artery',zh:'只看動脈',en:'Arteries'},{id:'vein',zh:'只看靜脈',en:'Veins'}];

/** Switch and controls in the left panel. Nothing is drawn while no region has checked data. */
export function BloodFlowPanel({flow,parts,selected,sex,moving}:{flow:BloodFlow;parts:Part[];selected:string[];sex:SceneState['sex'];/** a joint is moved or the parts are spread out */moving:boolean}){
 const {ui,regions,network,turn,change}=flow;
 const byId=useMemo(()=>new Map(parts.map(p=>[p.id,p])),[parts]);
 const rows=useMemo(()=>network?network.vessels.map((v,i)=>{const p=v.parts.map(id=>byId.get(id)).find(Boolean);return {i,v,zh:p?zhOfPart(p):v.name};}).filter(r=>r.v.parts.length):[],[network,byId]);
 const zhOf=(name:string)=>rows.find(r=>r.v.name===name)?.zh??name;
 const picked=ui&&rows.find(r=>selected.some(id=>r.v.parts.includes(id))&&(ui.kind==='both'||r.v.kind===ui.kind)),start=ui?.start?rows.find(r=>r.v.name===ui.start):undefined;
 if(!regions.length)return null;
 return <section className={`flow-panel${ui?' on':''}`} aria-label="Blood flow｜血流走向">
  <label className="flow-switch"><span><b>血流走向</b><small lang="en">Blood flow</small></span><input type="checkbox" role="switch" checked={!!ui} onChange={e=>turn(e.target.checked)} aria-label="顯示血流走向"/></label>
  {ui&&<>
   {!network&&<p className="flow-note" role="status">{flow.failed?'血流資料載入失敗，請關閉後再試一次。':'載入中…'}</p>}
   <div className="flow-controls">
    <button type="button" className="flow-play" onClick={()=>change({playing:!ui.playing})} aria-label={ui.playing?'暫停':'播放'}>{ui.playing?<Pause size={16}/>:<Play size={16}/>}<span>{ui.playing?'暫停':'播放'}</span></button>
    <button type="button" onClick={()=>change({restart:ui.restart+1,playing:true})} aria-label="由源頭重新開始"><RotateCcw size={15}/><span>重新開始</span></button>
   </div>
   <label className="flow-speed"><span>速度</span><input type="range" min={0} max={SPEEDS.length-1} step={1} value={Math.max(0,SPEEDS.indexOf(ui.speed))} onChange={e=>change({speed:SPEEDS[Number(e.target.value)]})} aria-valuetext={`${ui.speed} 倍`}/><output>{ui.speed}×</output></label>
   <div className="flow-kinds" role="group" aria-label="顯示動脈或靜脈">{KINDS.map(k=><button type="button" key={k.id} aria-pressed={ui.kind===k.id} className={ui.kind===k.id?'on':''} onClick={()=>change({kind:k.id,start:start&&k.id!=='both'&&start.v.kind!==k.id?undefined:ui.start,restart:ui.restart+1})}>{k.zh}<small lang="en">{k.en}</small></button>)}</div>
   {regions.length>1&&<label className="flow-pick"><span>區域</span><select value={ui.region} onChange={e=>change({region:e.target.value,start:undefined})}>{regions.map(r=><option key={r.id} value={r.id}>{r.label.zh}　{r.label.en}</option>)}</select></label>}
   <label className="flow-pick"><span>由哪裡開始</span><select value={ui.start??''} onChange={e=>change({start:e.target.value||undefined,restart:ui.restart+1,playing:true})}><option value="">整個區域</option>{(['artery','vein'] as const).filter(k=>ui.kind==='both'||ui.kind===k).map(k=><optgroup key={k} label={k==='artery'?'動脈':'靜脈'}>{rows.filter(r=>r.v.kind===k).map(r=><option key={r.i} value={r.v.name}>{r.zh}　{r.v.name}</option>)}</optgroup>)}</select></label>
   {picked&&picked.v.name!==ui.start&&<button type="button" className="flow-from" onClick={()=>change({start:picked.v.name,restart:ui.restart+1,playing:true})}>由所選血管開始：{picked.zh}</button>}
   {start&&!start.v.parts.some(id=>{const p=byId.get(id);return !!p&&matchesSex(p,sex);})&&<p className="flow-note" role="status">這條血管只屬於男性或女性：請先在 Organs → 生殖系統選「男」或「女」，才會顯示。</p>}
   {start?.v.variation&&<p className="flow-note">起點有變異：{start.v.variation.zh}</p>}
   {moving&&<p className="flow-note" role="status">關節活動或分解顯示時暫停顯示血流，回到原位後恢復。</p>}
   <ul className="flow-legend"><li><i style={{background:'#ff8a5c'}}/>動脈：離開心臟</li><li><i style={{background:'#6fc3ff'}}/>靜脈：流回心臟</li>{network?.vessels.some(v=>v.portal)&&<li><i style={{background:'#c9a2ff'}}/>門靜脈：流入肝</li>}</ul>
   {!!network?.gaps.length&&<details className="flow-gaps"><summary>模型尚未相連（{network.gaps.length} 處）：只在各自管段內流動，縫隙不畫</summary><ul>{network.gaps.map((g,i)=><li key={i}>{g.from===g.to?`${zhOf(g.from)}（本身分成數段）`:`${zhOf(g.from)} → ${zhOf(g.to)}`}</li>)}</ul></details>}
   <p className="flow-note">示意動畫：只表示方向與先後，不代表實際流速。</p>
  </>}
 </section>;
}
