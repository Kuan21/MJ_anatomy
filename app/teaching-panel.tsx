import {X} from 'lucide-react';
import type {ResolvedGroup,TeachingModeId,TeachingUi} from './teaching-modes';
import {TEACHING_MODES,modeById} from './teaching-modes';

/** Row of mode buttons (one click switches the whole head-neck view). */
export function TeachingBar({active,onPick}:{active:TeachingModeId|null;onPick:(id:TeachingModeId|null)=>void}){
 return <div className="teach-bar" role="group" aria-label="Teaching mode｜教學模式">
  <div className="teach-title"><span>Teaching mode</span><b>教學模式</b></div>
  <div className="teach-modes">
   {TEACHING_MODES.map(m=><button type="button" key={m.id} className={`teach-mode${active===m.id?' on':''}`} aria-pressed={active===m.id} title={`${m.en}｜${m.zh}`} onClick={()=>onPick(active===m.id?null:m.id)}><span>{m.zh}</span><small>{m.en}</small></button>)}
  </div>
 </div>;
}

/** Colour legend of the active mode: one row per group (colour chip, name, flow), per-group switch, left / right switch. */
export function TeachingLegend({ui,groups,onChange,onExit}:{ui:TeachingUi;groups:ResolvedGroup[];onChange:(next:TeachingUi)=>void;onExit:()=>void}){
 const mode=modeById(ui.mode);
 const toggle=(key:string)=>onChange({...ui,off:ui.off.includes(key)?ui.off.filter(k=>k!==key):[...ui.off,key]});
 return <div className="teach-legend" aria-label={`${mode.zh}圖例`}>
  <div className="teach-legend-head"><span><b>{mode.zh}</b><small>{mode.en}</small></span><button type="button" className="teach-exit" onClick={onExit} aria-label="Leave teaching mode｜結束教學模式"><X size={14}/></button></div>
  <div className="teach-sides" role="group" aria-label="Side｜左右">
   <button type="button" aria-pressed={ui.left} className={ui.left?'on':''} onClick={()=>onChange({...ui,left:!ui.left})}>左<small>Left</small></button>
   <button type="button" aria-pressed={ui.right} className={ui.right?'on':''} onClick={()=>onChange({...ui,right:!ui.right})}>右<small>Right</small></button>
  </div>
  <ul className="teach-groups">
   {groups.map(g=>{const on=!ui.off.includes(g.key);return <li key={g.key} className={on?'':'off'}>
    <label><input type="checkbox" checked={on} onChange={()=>toggle(g.key)}/><i className="teach-chip" style={{background:g.color}} aria-hidden="true"/><span className="teach-name"><b>{g.zh}</b><small>{g.en}</small></span><em>{g.ids.length}</em></label>
    {g.flow!=='—'&&<p className="teach-flow">{g.flow}</p>}
   </li>;})}
  </ul>
 </div>;
}
