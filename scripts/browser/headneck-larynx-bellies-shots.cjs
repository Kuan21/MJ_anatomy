// Head-and-neck marks (larynx and neck muscle bellies): screenshots of a production build served by vite preview (software GL, light theme). No annotations are drawn.
// usage: node scripts/browser/headneck-larynx-bellies-shots.cjs <port> <outDir> <tag> <desktop|ipad> (ONLY=larynx runs pass 2 alone)
// Pass 1, muscles on (the two platysma muscles hidden): each belly of digastric and of omohyoid selected (highlighted) one at a time, the left side seen from the front and left.
// Pass 2, respiratory system on (the marks are of that system): the left thyro-arytenoid, the left vocal ligament and each left mark selected and isolated in turn, seen from the
// midline (the side that faces the cavity of the larynx), same view for all.
// A tag 'before' (a build without these marks) takes the same views without selecting.
const {chromium}=require('playwright');const fs=require('fs');
const [port='5800',out='/tmp/hn-lb',tag='after',vp='desktop']=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const SIZE=vp==='ipad'?{width:820,height:1180}:{width:1500,height:950};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const NECK=[[0.03,1.48,0.01],[0.55,-0.1,1],0.2], SUB=[[0.01,1.52,0.02],[0.6,-0.6,0.8],0.14], LAT=[[0.035,1.54,0.0],[1,0.1,0.25],0.13];
const MEDIAL=[[0.002,1.486,0.007],[-1,0.12,0.15],0.05];
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await b.newContext({viewport:SIZE,deviceScaleFactor:vp==='ipad'?2:1,colorScheme:'light',hasTouch:vp==='ipad'});const p=await ctx.newPage();p.setDefaultTimeout(240000);
 p.on('pageerror',e=>console.log('PAGEERR',e.message.slice(0,200)));
 await p.goto(`http://127.0.0.1:${port}/MJ_anatomy/?mjview=1`);
 {const t0=Date.now();await p.waitForFunction(()=>document.querySelector('[data-testid=load-bar]')?.getAttribute('aria-valuenow')==='100',null,{timeout:3600000,polling:2000});console.log('loaded',Math.round((Date.now()-t0)/1000)+'s');}
 await sleep(8000);
 const shot=async n=>{await sleep(3500);await p.screenshot({path:`${out}/${tag}-${vp}-${n}.png`,timeout:240000});console.log('shot',n);};
 const look=async([t,d,r])=>{await p.evaluate(([t,d,r])=>window.__mjView.look(t,d,r),[t,d,r]);};
 const openPanel=async()=>{if(!(await p.locator('.system-list').first().isVisible().catch(()=>false))){await p.locator('button[aria-label="開啟系統面板"]').click();await sleep(1500);}};
 const closePanel=async()=>{const c=p.locator('.close-systems').first();if(await c.isVisible().catch(()=>false)){await c.click();await sleep(1500);}};
 const enabled=async()=>p.locator('.system-row.enabled').allTextContents().then(a=>a.map(t=>t.replace(/\s+/g,' ').trim()));
 const search=async name=>{ if(!await p.locator('.search-panel input').count()){await p.locator('button[aria-label="搜尋構造"]').first().click();} await p.waitForSelector('.search-panel input');await p.fill('.search-panel input',name);await sleep(1800);
  const opts=p.locator('.anatomy-search-results [role=option]');if(!await opts.count())return false;await opts.first().click();await sleep(1800);return true;};
 const closeSearch=async()=>{const c=p.locator('button[aria-label="關閉搜尋"]').first();if(await c.isVisible().catch(()=>false))await c.click();await sleep(1200);};
 const hide=async name=>{try{if(!await search(name)){console.log('no result',name);return;}const h=p.locator('.detail-sheet .hide-structure-action').first();if(await h.count()){await h.click();await sleep(800);console.log('hid',name);}else console.log('no hide button',name);}catch(e){console.log('hide failed',name,e.message.slice(0,80));}};
 const pick=async name=>{const ok=await search(name);await closeSearch();if(!ok)console.log('no result',name);};
 const clear=async()=>{await p.mouse.click(5,300);await sleep(1500);};
 for(const side of ['Left','Right'])await hide(`${side} platysma`);
 await closeSearch();await clear();
 if(process.env.ONLY!=="larynx"){await look(NECK);await shot('neck-left');
 await look(SUB);await shot('submandibular-left');
 await look(LAT);await shot('lateral-left');
 if(tag!=='before')for(const [n,name,v] of [['sel-anterior-digastric','Left anterior belly of digastric',SUB],['sel-posterior-digastric','Left posterior belly of digastric',LAT],['sel-superior-omohyoid','Left superior belly of omohyoid',NECK],['sel-inferior-omohyoid','Left inferior belly of omohyoid',NECK]]){await pick(name);await look(v);await shot(n);}}
 await clear();
 // pass 2 (see the header)
 await openPanel();await p.locator('[aria-label="顯示呼吸"]').first().evaluate(e=>e.click());await sleep(3000);await closePanel();   // the marks are of the respiratory system (off by default)
 await closeSearch();await clear();
 const iso=async on=>{const btn=p.locator('.detail-sheet button',{hasText:'Isolate'}).first();if(await btn.count()){await btn.click();await sleep(2500);}else console.log('no isolate button',on);};
 for(const [n,name] of [['iso-thyro-arytenoid','Left thyro-arytenoid'],['iso-vocal-ligament','Left vocal ligament'],['iso-vestibular-fold','Left vestibular fold'],['iso-laryngeal-ventricle','Left laryngeal ventricle'],['iso-vocal-fold','Left vocal fold']]){
  if(tag==='before'&&!/thyro|ligament/.test(name))continue;
  await pick(name);await iso(true);await look(MEDIAL);await shot(n);await iso(false);await clear();}
 await b.close();console.log('done');
})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1);});
