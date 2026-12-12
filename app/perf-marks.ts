// Loading measurement (?perf=1). Marks are always recorded (a few numbers, no cost); the overlay and the console table only appear with ?perf=1.
// Every mark is milliseconds since navigation start, so numbers from different devices compare directly.
type Mark={name:string;at:number};
const marks:Mark[]=[];
const seen=new Set<string>();
let longTotal=0,longCount=0,longMax=0,overlay:HTMLElement|null=null;
const enabled=()=>{try{return new URLSearchParams(location.search).get('perf')==='1';}catch{return false;}};
const transferred=()=>{let bytes=0,models=0;try{for(const e of performance.getEntriesByType('resource') as PerformanceResourceTiming[]){const b=e.transferSize||0;bytes+=b;if(e.name.includes('/models/'))models+=b;}}catch{/* unsupported */}return{bytes,models};};
const text=()=>{
 const t=transferred(),rows=marks.map(m=>`${(m.at/1000).toFixed(1).padStart(6)} 秒  ${m.name}`);
 return['載入量度（?perf=1）',...rows,`長任務 ${longCount} 次，合計 ${(longTotal/1000).toFixed(1)} 秒，最長 ${Math.round(longMax)} 毫秒`,`已傳輸 ${(t.bytes/1e6).toFixed(1)} MB（模型 ${(t.models/1e6).toFixed(1)} MB）`].join('\n');
};
const render=()=>{
 if(!enabled()||typeof document==='undefined')return;
 if(!overlay){overlay=document.createElement('pre');overlay.setAttribute('data-testid','perf-overlay');overlay.style.cssText='position:fixed;left:8px;bottom:8px;z-index:99999;margin:0;padding:8px 10px;max-width:92vw;max-height:50vh;overflow:auto;font:11px/1.45 ui-monospace,monospace;background:rgba(20,24,28,.86);color:#e8eef2;border-radius:8px;pointer-events:none;white-space:pre-wrap';document.body.appendChild(overlay);}
 overlay.textContent=text();
};
export const perfEnabled=enabled;
/** Record a named loading stage once (later calls with the same name are ignored). */
export function perfMark(name:string){
 if(seen.has(name))return;seen.add(name);
 const at=performance.now();marks.push({name,at});
 try{performance.mark('mj:'+name);}catch{/* ignore */}
 if(enabled()){console.info(`[perf] ${(at/1000).toFixed(2)}s ${name}`);render();}
}
/** Start long-task counting and the overlay refresh; safe to call more than once. */
export function startPerf(){
 if(!enabled()||(window as unknown as {__mjPerfOn?:boolean}).__mjPerfOn)return;
 (window as unknown as {__mjPerfOn?:boolean}).__mjPerfOn=true;
 try{new PerformanceObserver(list=>{for(const e of list.getEntries()){longTotal+=e.duration;longCount++;longMax=Math.max(longMax,e.duration);}}).observe({type:'longtask',buffered:true});}catch{/* longtask unsupported (Safari) */}
 (window as unknown as {__mjPerf?:()=>string}).__mjPerf=text;
 window.setInterval(render,1000);render();
}
