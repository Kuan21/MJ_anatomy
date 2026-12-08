// Head and neck, third batch (paranasal sinuses, pharynx, nasal mucosa, conchae, tonsils, vocal and vestibular folds, laryngeal ventricle): screenshots of a production build
// served by vite preview (software GL, light theme). No annotations are drawn. usage: NAMES="Frontal sinus|..." node scripts/browser/headneck-batch3-shots.cjs <port> <outDir> <tag> <desktop|ipad>
// 1) Respiratory system only: front, left, the larynx from above and the pharynx from behind.
// 2) Each structure in NAMES selected and isolated (Isolate), framed with Focus, then seen from the front, left and above.
// A tag 'before' (a build without these structures) takes only the respiratory-only views.
const {chromium}=require('playwright');const fs=require('fs');
const [port='5800',out='/tmp/hn-ph',tag='after',vp='desktop']=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const SIZE=vp==='ipad'?{width:820,height:1180}:{width:1500,height:950};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const HEAD=[0,1.6,0.04];
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await b.newContext({viewport:SIZE,deviceScaleFactor:vp==='ipad'?2:1,colorScheme:'light',hasTouch:vp==='ipad'});const p=await ctx.newPage();p.setDefaultTimeout(240000);
 p.on('pageerror',e=>console.log('PAGEERR',e.message.slice(0,200)));
 await p.goto(`http://127.0.0.1:${port}/MJ_anatomy/?mjview=1`);
 {const t0=Date.now();await p.waitForFunction(()=>document.querySelector('[data-testid=load-bar]')?.getAttribute('aria-valuenow')==='100',null,{timeout:3600000,polling:2000});console.log('loaded',Math.round((Date.now()-t0)/1000)+'s');}
 await sleep(8000);
 const shot=async n=>{await sleep(3500);await p.screenshot({path:`${out}/${tag}-${vp}-${n}.png`,timeout:240000});console.log('shot',n);};
 const look=async(t,d,r)=>{await p.evaluate(([t,d,r])=>window.__mjView.look(t,d,r),[t,d,r]);};
 const search=async name=>{ if(!await p.locator('.search-panel input').count()){await p.locator('button[aria-label="搜尋構造"]').first().click();} await p.waitForSelector('.search-panel input');await p.fill('.search-panel input',name);await sleep(1800);
  const opts=p.locator('.anatomy-search-results [role=option]');if(!await opts.count())return false;await opts.first().click();await sleep(1800);return true;};
 const closeSearch=async()=>{const c=p.locator('button[aria-label="關閉搜尋"]').first();if(await c.isVisible().catch(()=>false))await c.click();await sleep(1200);};
 const clear=async()=>{const c=p.locator('.detail-sheet button[title="Clear selection"]').first();if(await c.isVisible().catch(()=>false))await c.click();else await p.mouse.click(5,300);await sleep(1500);};
 // respiratory only (the organ row's name button shows only that system)
 const resp=p.locator('button.system-name[title^="只顯示呼吸"]').first();
 if(await resp.count()){await resp.click();await sleep(4000);console.log('respiratory only');}else console.log('no respiratory row button');
 await look(HEAD,[0,0,1],.32);await shot('ctx-front');
 await look(HEAD,[1,0.05,0.1],.32);await shot('ctx-left');
 await look([-0.0006,1.486,0.006],[0,1,0.12],.09);await shot('ctx-larynx-top');
 await look([0,1.56,0.03],[0.0001,0.15,-1],.22);await shot('ctx-back');
 if(tag==='before'){await b.close();console.log('done');return;}
 for(const name of (process.env.NAMES||'').split('|')){
  const slug=name.toLowerCase().replace(/ /g,'-');
  if(!await search(name)){console.log('no result',name);continue;}await closeSearch();
  const title=await p.locator('.detail-sheet .structure-title').first().innerText().catch(()=>'?');console.log('selected',title.replace(/\n/g,' / '));
  await p.locator('.detail-sheet button[title="Isolate structure"]').first().click();await sleep(2500);
  await p.locator('.detail-sheet button[title="Focus / 放大"]').first().click();await sleep(1000);
  await p.waitForFunction(()=>!window.__mjView.focusing(),null,{timeout:60000,polling:500});
  const cam=await p.evaluate(()=>window.__mjView.camera());const t=cam.slice(3),dist=Math.hypot(cam[0]-t[0],cam[1]-t[1],cam[2]-t[2]);
  await look(t,[0,0,1],dist);await shot(`${slug}-front`);
  await look(t,[1,0.05,0],dist);await shot(`${slug}-left`);
  await look(t,[0,1,0.05],dist);await shot(`${slug}-top`);
  await p.locator('.detail-sheet button[title="Show surrounding anatomy"]').first().click().catch(()=>{});await sleep(1500);
  await clear();
 }
 await b.close();console.log('done');
})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1);});
