// Laryngeal ventricle picked (special space): the vestibular fold above and the vocal fold below are lit, the rest is faded; the gap between them is the ventricle.
// Production build served by vite preview (software GL, light theme), no annotations. usage: node scripts/browser/laryngeal-ventricle-shots.cjs <port> <outDir> <desktop|ipad>
// Views: from above (looking down the larynx) and from the midline towards the right side (sagittal direction; the site has no sagittal section tool).
const {chromium}=require('playwright');const fs=require('fs');
const [port='5800',out='/tmp/hn-lv',vp='desktop']=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const SIZE=vp==='ipad'?{width:820,height:1180}:{width:1500,height:950};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await b.newContext({viewport:SIZE,deviceScaleFactor:vp==='ipad'?2:1,colorScheme:'light',hasTouch:vp==='ipad'});const p=await ctx.newPage();p.setDefaultTimeout(240000);
 p.on('pageerror',e=>console.log('PAGEERR',e.message.slice(0,200)));
 await p.goto(`http://127.0.0.1:${port}/MJ_anatomy/?mjview=1`);
 await p.waitForFunction(()=>document.querySelector('[data-testid=load-bar]')?.getAttribute('aria-valuenow')==='100',null,{timeout:3600000,polling:2000});
 await sleep(8000);
 const shot=async n=>{await sleep(3500);await p.screenshot({path:`${out}/${vp}-${n}.png`,timeout:240000});console.log('shot',n);};
 const look=async(t,d,r)=>{await p.evaluate(([t,d,r])=>window.__mjView.look(t,d,r),[t,d,r]);};
 if(!await p.locator('.search-panel input').count())await p.locator('button[aria-label="搜尋構造"]').first().click();
 await p.waitForSelector('.search-panel input');await p.fill('.search-panel input','Right laryngeal ventricle');await sleep(1800);
 await p.locator('.anatomy-search-results [role=option]').first().click();await sleep(6000);
 const c=p.locator('button[aria-label="關閉搜尋"]').first();if(await c.isVisible().catch(()=>false))await c.click();await sleep(3000);
 await p.waitForFunction(()=>!window.__mjView.focusing(),null,{timeout:60000,polling:500});
 const T=[-0.004,1.4845,0.008];
 await look(T,[0,1,0.12],.06);await shot('ventricle-top');
 await look(T,[1,0.02,0],.05);await shot('ventricle-medial');   // from the midline side towards the right folds (they lie at negative x); the site has no sagittal section tool
 await b.close();console.log('done');
})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1);});
