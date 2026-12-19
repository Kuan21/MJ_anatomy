import {Crosshair,EyeOff,Eye,Ghost,Layers,Redo2,Scissors,Target,Undo2,X} from 'lucide-react';
import type {ReactNode} from 'react';
import type {ToolId} from './selection-tools';
import {TOOL_KEYS} from './selection-tools';

export interface SelectionToolbarProps{
 /** number of selected structures */count:number;isolated:boolean;/** the picked structures are drawn see-through */faded:boolean;/** the surroundings are drawn see-through */context:boolean;
 /** a region with dissection layers is open and a deeper layer exists */canCut:boolean;canUndo:boolean;canRedo:boolean;undoCount:number;redoCount:number;
 /** anything hidden, faded or isolated */anyChange:boolean;onTool:(id:ToolId)=>void;
}

interface Item{id:ToolId;en:string;zh:string;key?:string;icon:ReactNode;on?:boolean;disabled?:boolean}

/** One toolbar for what the picked structures can do: hide, fade, isolate, show with surroundings, aim the camera, dissect deeper, undo / redo. Keys are shown on every button. */
export function SelectionToolbar(p:SelectionToolbarProps){
 const sel=p.count>0;
 const items:Item[]=[
  {id:'hide',en:'Hide',zh:'隱藏',key:TOOL_KEYS.hide,icon:<EyeOff size={15}/>,disabled:!sel},
  {id:'fade',en:'Fade',zh:'淡化',key:TOOL_KEYS.fade,icon:<Ghost size={15}/>,on:p.faded,disabled:!sel},
  {id:'isolate',en:'Isolate',zh:'單獨顯示',key:TOOL_KEYS.isolate,icon:<Target size={15}/>,on:p.isolated,disabled:!sel},
  {id:'context',en:'Context',zh:'連周圍顯示',key:TOOL_KEYS.context,icon:<Layers size={15}/>,on:p.context,disabled:!sel},
  {id:'focus',en:'Aim',zh:'對準',key:TOOL_KEYS.focus,icon:<Crosshair size={15}/>,disabled:!sel},
  {id:'cut',en:'Dissect',zh:'切開',key:TOOL_KEYS.cut,icon:<Scissors size={15}/>,disabled:!p.canCut},
 ];
 const tip=(i:Item)=>`${i.en}｜${i.zh}${i.key?`（${i.key}）`:''}`;
 return <div className="sel-toolbar glass" role="toolbar" aria-label="Selection tools｜選取工具列" data-count={p.count}>
  <span className="sel-count" aria-live="polite">{sel?<>已選 <b>{p.count.toLocaleString()}</b> 件</>:'未選取'}</span>
  <div className="sel-group" role="group" aria-label="Display｜顯示">
   {items.map(i=><button type="button" key={i.id} className={`sel-btn${i.on?' on':''}`} aria-pressed={i.on===undefined?undefined:i.on} disabled={i.disabled} title={tip(i)} data-tool={i.id} onClick={()=>p.onTool(i.id)}>{i.icon}<span className="sel-label">{i.zh}</span><kbd>{i.key}</kbd></button>)}
  </div>
  <div className="sel-group sel-history" role="group" aria-label="History｜步驟">
   <button type="button" className="sel-btn" disabled={!p.canUndo} title="Undo｜復原（Ctrl+Z）" data-tool="undo" onClick={()=>p.onTool('undo')}><Undo2 size={15}/><span className="sel-label">復原{p.undoCount>0&&<small>{p.undoCount}</small>}</span></button>
   <button type="button" className="sel-btn" disabled={!p.canRedo} title="Redo｜重做（Ctrl+Y）" data-tool="redo" onClick={()=>p.onTool('redo')}><Redo2 size={15}/><span className="sel-label">重做{p.redoCount>0&&<small>{p.redoCount}</small>}</span></button>
   <button type="button" className="sel-btn" disabled={!p.anyChange} title={`Show all｜全部顯示（${TOOL_KEYS.showAll}）`} data-tool="showAll" onClick={()=>p.onTool('showAll')}><Eye size={15}/><span className="sel-label">全部顯示</span><kbd>{TOOL_KEYS.showAll}</kbd></button>
   <button type="button" className="sel-btn" disabled={!sel} title={`Clear selection｜取消選取（${TOOL_KEYS.clear}）`} data-tool="clear" onClick={()=>p.onTool('clear')}><X size={15}/><span className="sel-label">取消選取</span><kbd>Esc</kbd></button>
  </div>
 </div>;
}
