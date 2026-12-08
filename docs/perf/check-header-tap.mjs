// Header tap check: at each width, the centre of every top action button must hit that button (not the title), and the title text must not touch the first button.
// Usage (from the repo root, with `vite preview` running): node docs/perf/check-header-tap.mjs http://127.0.0.1:4173/MJ_anatomy/ [shotPrefix]
import {createRequire} from 'node:module';
const require=createRequire(process.cwd()+'/');const {chromium}=require('playwright');
const [,,url,shot]=process.argv;
const widths=[[320,640],[340,700],[360,740],[375,812],[390,844],[412,915],[430,932],[768,1024],[1024,768],[1280,800]];
const b=await chromium.launch();let bad=0;
for(const [w,h] of widths){
 const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:w<700?2:1,isMobile:w<700,hasTouch:w<1100});const p=await ctx.newPage();
 await p.goto(url);await p.waitForSelector('.title-reset');await p.waitForTimeout(1500);
 const r=await p.evaluate(()=>{const bs=[...document.querySelectorAll('.top-actions button,button[aria-label^="開啟學習"],button[aria-label^="開啟 Quiz"],[aria-label^="開啟學習"],[aria-label^="開啟 Quiz"]')];const out=[];
  for(const e of bs){const q=e.getBoundingClientRect();if(!q.width)continue;const hit=document.elementFromPoint(q.x+q.width/2,q.y+q.height/2);out.push({label:(e.getAttribute('aria-label')||'').slice(0,12),ok:!!hit&&(hit===e||e.contains(hit)),x:Math.round(q.x)});}
  const t=document.querySelector('.title-reset')?.getBoundingClientRect();const first=Math.min(...out.map(o=>o.x));
  return{buttons:out,titleRight:t?Math.round(t.right):null,firstLeft:first};});
 const fails=r.buttons.filter(o=>!o.ok).map(o=>o.label);const touching=r.titleRight!==null&&r.titleRight>r.firstLeft-4;
 if(fails.length||touching)bad++;
 console.log(`${w}x${h}: buttons ${r.buttons.length}, blocked [${fails.join(', ')}], title right ${r.titleRight}, first button left ${r.firstLeft}${touching?'  TITLE TOUCHES BUTTON':''}`);
 if(shot&&[360,390,1024,1280].includes(w))await p.screenshot({path:`${shot}-${w}.png`,clip:{x:0,y:0,width:w,height:Math.min(h,190)}});
 await ctx.close();}
await b.close();console.log(bad?`FAIL: ${bad} width(s)`:'PASS');process.exit(bad?1:0);
