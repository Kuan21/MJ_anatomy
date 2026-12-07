// Head-and-neck glands (selection views): the sternal and the clavicular head of sternocleidomastoid and the isthmus of the thyroid gland selected (highlighted) one at a time; screenshots of a production build served by vite preview (software GL, light theme). No annotations are drawn.
// usage: node scripts/browser/headneck-glands-select.cjs <port> <outDir> <tag> <desktop|ipad>
// The digestive and endocrine organs are switched on (off by default) and the two platysma muscles hidden (search, select, Hide), so the neck muscles show.
// Pass 1, muscles on: the neck from the front, from the left and the lower end of sternocleidomastoid. Pass 2, muscles, connective tissue and veins off: thyroid, parathyroid and
// parotid glands against the bones and arteries. Pass 3, arteries off as well: the cervical sympathetic ganglia on the trunk.
const {chromium}=require('playwright');const fs=require('fs');
const [port='5800',out='/tmp/hn-glands',tag='after',vp='desktop']=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const SIZE=vp==='ipad'?{width:820,height:1180}:{width:1500,height:950};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PASS1=[['neck-front',[0,1.46,0.03],[0,0.1,1],0.26],['neck-left',[0.04,1.48,0.0],[1,0.05,0.3],0.26],['scm-low',[0.02,1.42,0.03],[0.35,0.35,1],0.18]];
const PASS2=[['thyroid-front',[0,1.47,0.015],[0,0.05,1],0.13],['thyroid-left',[0.01,1.47,0.0],[1,0.05,0.35],0.13],['thyroid-back-left',[0.012,1.468,-0.005],[0.85,0.15,-0.55],0.1],['parotid-left',[0.045,1.545,0.01],[1,0.05,0.25],0.16],['parotid-right',[-0.045,1.545,0.01],[-1,0.05,0.25],0.16]];
const PASS3=[['ganglia-left',[0.006,1.48,-0.01],[1,0.05,0.45],0.16],['ganglia-right',[-0.006,1.48,-0.01],[-1,0.05,0.45],0.16]];
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await b.newContext({viewport:SIZE,deviceScaleFactor:vp==='ipad'?2:1,colorScheme:'light',hasTouch:vp==='ipad'});const p=await ctx.newPage();p.setDefaultTimeout(240000);
 p.on('pageerror',e=>console.log('PAGEERR',e.message.slice(0,200)));
 await p.goto(`http://127.0.0.1:${port}/MJ_anatomy/?mjview=1`);
 {const t0=Date.now();await p.waitForFunction(()=>document.querySelector('[data-testid=load-bar]')?.getAttribute('aria-valuenow')==='100',null,{timeout:3600000,polling:2000});console.log('loaded',Math.round((Date.now()-t0)/1000)+'s');}
 await sleep(8000);
 const shot=async n=>{await sleep(3500);await p.screenshot({path:`${out}/${tag}-${vp}-${n}.png`,timeout:240000});console.log('shot',n);};
 const openPanel=async()=>{if(!(await p.locator('.system-list').first().isVisible().catch(()=>false))){await p.locator('button[aria-label="開啟系統面板"]').click();await sleep(1500);}};
 const closePanel=async()=>{const c=p.locator('.close-systems').first();if(await c.isVisible().catch(()=>false)){await c.click();await sleep(1500);}};
 const toggle=async rx=>{await p.locator('.system-row',{hasText:rx}).first().locator('button.system-name').evaluate(e=>e.click());await sleep(2500);};
 const systems=async()=>console.log('systems',await p.locator('.system-row.enabled').allTextContents().then(a=>a.map(t=>t.replace(/\s+/g,' ').slice(0,24)).join(' | ')));
 await openPanel();for(const zh of ['內分泌','消化']){await p.locator(`[aria-label="顯示${zh}"]`).first().evaluate(e=>e.click());await sleep(2500);}await systems();await closePanel();
 const search=async name=>{ if(!await p.locator('.search-panel input').count()){await p.locator('button[aria-label="搜尋構造"]').first().click();} await p.waitForSelector('.search-panel input');await p.fill('.search-panel input',name);await sleep(1800);
  const opts=p.locator('.anatomy-search-results [role=option]');if(!await opts.count())return false;await opts.first().click();await sleep(1800);return true;};
 for(const side of ['Left','Right']){const name=`${side} platysma`;try{if(!await search(name)){console.log('no result',name);continue;}const hide=p.locator('.detail-sheet .hide-structure-action').first();if(await hide.count()){await hide.click();await sleep(800);console.log('hid',name);}else console.log('no hide button',name);}catch(e){console.log('hide failed',name,e.message.slice(0,80));}}
 const close=p.locator('button[aria-label="關閉搜尋"]').first();if(await close.isVisible().catch(()=>false))await close.click();
 await p.mouse.click(5,300);await sleep(1500);
 const pick=async name=>{await search(name);const c=p.locator('button[aria-label="關閉搜尋"]').first();if(await c.isVisible().catch(()=>false))await c.click();await sleep(1500);};
 for(const [n,name,t,d,r] of [['sel-sternal-head','Left sternal head of sternocleidomastoid',[0.02,1.42,0.03],[0.35,0.35,1],0.18],['sel-clavicular-head','Left clavicular head of sternocleidomastoid',[0.02,1.42,0.03],[0.35,0.35,1],0.18]]){await pick(name);await p.evaluate(([t,d,r])=>window.__mjView.look(t,d,r),[t,d,r]);await shot(n);}
 await openPanel();for(const rx of [/Muscles/,/Connective/,/Veins/])await toggle(rx);await closePanel();
 for(const [n,name,t,d,r] of [['sel-isthmus','Isthmus of thyroid gland',[0,1.47,0.015],[0,0.05,1],0.13],['sel-left-superior-parathyroid','Left superior parathyroid gland',[0.012,1.468,-0.005],[0.85,0.15,-0.55],0.1],['sel-left-middle-ganglion','Left middle cervical ganglion',[0.006,1.48,-0.01],[1,0.05,0.45],0.16]]){await pick(name);await p.evaluate(([t,d,r])=>window.__mjView.look(t,d,r),[t,d,r]);await shot(n);}
 await b.close();console.log('done');
})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1);});
