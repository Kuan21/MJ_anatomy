// Vocal and vestibular folds: from above (the two vocal folds as a V), a sagittal section at the midline and a coronal section through the middle of the folds.
// Production build served by vite preview (software GL, light theme), no annotations. usage: node scripts/browser/larynx-fold-shots.cjs <port> <outDir> <desktop|ipad> [base]
// Sections use __mjView.near: the camera stands outside the larynx and its near plane is put exactly on the cutting plane, so everything in front of the plane is not drawn.
// The right laryngeal ventricle is picked first, which switches on the respiratory organs (the folds start hidden).
const {chromium}=require('playwright');const fs=require('fs');
const [port='5800',out='/tmp/hn-folds',vp='desktop',base='/MJ_anatomy/']=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const SIZE=vp==='ipad'?{width:820,height:1180}:{width:1500,height:950};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const K=vp==='ipad'?1.7:1;   // the iPad view is narrow: stand further back (the cutting plane stays where it is)
const X0=-0.00065,Y=1.4845,ZM=0.0085;   // midline of the larynx, height between the folds, middle of the folds front to back (front = +z)
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await b.newContext({viewport:SIZE,deviceScaleFactor:vp==='ipad'?2:1,colorScheme:'light',hasTouch:vp==='ipad'});const p=await ctx.newPage();p.setDefaultTimeout(240000);
 p.on('pageerror',e=>console.log('PAGEERR',e.message.slice(0,200)));
 await p.goto(`http://127.0.0.1:${port}${base}?mjview=1`);
 await p.waitForFunction(()=>document.querySelector('[data-testid=load-bar]')?.getAttribute('aria-valuenow')==='100',null,{timeout:3600000,polling:2000});
 await sleep(8000);
 const shot=async n=>{await sleep(3500);await p.screenshot({path:`${out}/${vp}-${n}.png`,timeout:240000});console.log('shot',n);};
 const hasNear=await p.evaluate(()=>typeof window.__mjView.near==='function');
 const view=async(t,d,r,near)=>{await p.evaluate(([t,d,r,near,hasNear])=>{if(hasNear)window.__mjView.near(near);window.__mjView.look(t,d,r);},[t,d,r,near,hasNear]);};
 if(!await p.locator('.search-panel input').count())await p.locator('button[aria-label="搜尋構造"]').first().click();
 await p.waitForSelector('.search-panel input');await p.fill('.search-panel input','Right laryngeal ventricle');await sleep(1800);
 await p.locator('.anatomy-search-results [role=option]').first().click();await sleep(6000);
 const c=p.locator('button[aria-label="關閉搜尋"]').first();if(await c.isVisible().catch(()=>false))await c.click();await sleep(3000);
 await p.waitForFunction(()=>!window.__mjView.focusing(),null,{timeout:60000,polling:500});
 const set=async tag=>{
  // from above, cut 5 mm above the folds: the camera stands a little behind, so the top of the picture is the front: the two vocal folds meet at the top
  await view([X0,Y,ZM],[0,1,-0.12],.05*K,.05*K-.0055);await shot(`${tag}-top`);
  // sagittal section at the midline, looking at the right side from the left
  await view([X0,Y,ZM],[1,0,0],.05*K,.05*K);await shot(`${tag}-sagittal`);
  // coronal section through the middle of the folds, looking forward from behind: each fold in section, the ventricle between them
  await view([X0,Y,ZM],[0,0,-1],.045*K,.045*K);await shot(`${tag}-coronal`);
 };
 console.log('near hook',hasNear);
 await set('pick');
 await b.close();console.log('done');
})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1);});
