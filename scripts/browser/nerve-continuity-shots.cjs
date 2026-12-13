// NV-01: the inferior alveolar, lingual, maxillary and olfactory nerves (and the mental nerve meeting the inferior alveolar nerve), the same views before and after, right side.
// usage: node scripts/browser/nerve-continuity-shots.cjs <siteUrl> <outDir> <desktop|ipad> <before|after>
//   siteUrl: a production build served by vite preview --base /MJ_anatomy/, or the deployed site for the "before" shots.
const {chromium}=require('playwright');const fs=require('fs');
const [site,out='/tmp/hn-nerves',vp='desktop',tag='after']=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const SIZE=vp==='ipad'?{width:820,height:1180}:{width:1500,height:950};
const K=vp==='ipad'?1.6:1;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const proxy=/^https:/.test(site)&&process.env.HTTPS_PROXY?{server:process.env.HTTPS_PROXY}:undefined;
(async()=>{
 const b=await chromium.launch({proxy,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await b.newContext({viewport:SIZE,deviceScaleFactor:vp==='ipad'?2:1,colorScheme:'light',hasTouch:vp==='ipad',ignoreHTTPSErrors:!!proxy});const p=await ctx.newPage();p.setDefaultTimeout(240000);
 p.on('pageerror',e=>console.log('PAGEERR',e.message.slice(0,200)));
 await p.goto(site+'?mjview=1');
 await p.waitForFunction(()=>document.querySelector('[data-testid=load-bar]')?.getAttribute('aria-valuenow')==='100',null,{timeout:3600000,polling:2000});
 await sleep(8000);
 const shot=async n=>{await sleep(3500);await p.screenshot({path:`${out}/${tag}-${vp}-${n}.png`,timeout:240000});console.log('shot',n);};
 const look=async(t,d,r)=>{await p.evaluate(([t,d,r])=>window.__mjView.look(t,d,r),[t,d,r]);};
 const pick=async name=>{
  if(!await p.locator('.search-panel input').count())await p.locator('button[aria-label="搜尋構造"]').first().click();
  await p.waitForSelector('.search-panel input');await p.fill('.search-panel input',name);await sleep(1800);
  const opts=await p.locator('.anatomy-search-results [role=option]').allInnerTexts();console.log('search',name,'->',opts.slice(0,3).map(s=>s.replace(/\s+/g,' ').slice(0,60)).join(' | '));
  // the option whose text starts with the name itself (a fuzzy match such as "axillary" for "maxillary" can come first)
  const opt=p.locator('.anatomy-search-results [role=option]');const texts=await opt.allInnerTexts();const want=name.toLowerCase().replace(/\s+/g,' ');
  let k=texts.findIndex(t=>t.replace(/\s+/g,' ').toLowerCase().startsWith(want));if(k<0){console.log('no exact match',name);k=0;}
  await opt.nth(k).click();await sleep(6000);
  const c=p.locator('button[aria-label="關閉搜尋"]').first();if(await c.isVisible().catch(()=>false))await c.click();await sleep(3000);
  await p.waitForFunction(()=>!window.__mjView.focusing(),null,{timeout:60000,polling:500});
 };
 const setSys=async(sys,on)=>{const sw=p.locator(`[aria-label="Show ${sys}"]`).first();const cur=await sw.getAttribute('aria-checked').catch(()=>null)==='true'||await sw.getAttribute('data-state').catch(()=>null)==='checked';if(cur!==on){await sw.click({timeout:8000}).catch(async()=>{await sw.evaluate(el=>el.click());});await sleep(2500);console.log(on?'on':'off',sys);}};
 const hide=async name=>{try{await pick(name);const h=p.locator('button[title="Hide structure｜隱藏此構造"]').first();if(await h.isVisible({timeout:5000}).catch(()=>false)){await h.click();await sleep(2500);console.log('hid',name);}else console.log('no hide button',name);}catch(e){console.log('skip',name,e.message.slice(0,80));}};
 // nerves on, vessels and muscles off; the mandible and the right side of the skull hidden, the ethmoid kept (the floor under the olfactory bulb); the same list before and after
 await setSys('nervous system',true);for(const s of ['arteries','veins'])await setSys(s,false);
 await setSys('muscles',false);
 for(const n of ['Mandible','Frontal bone','Right parietal bone','Right temporal bone','Sphenoid bone','Right zygomatic bone','Right maxilla','Right palatine bone','Right parotid gland','Right submandibular gland'])await hide(n);
 // each nerve from the right side and from below (the selection makes whatever is in front of it see-through); then alone (Isolate). The mental nerve is shot with the
 // inferior alveolar nerve view, to show the two meeting at the mental foramen.
 // left side: the same nerves seen from the left; the views from below are centred on the midline, so both sides show
 const V={side:[[-0.020,1.545,0.045],[-1,0.05,0.12],.17],sideL:[[0.020,1.545,0.045],[1,0.05,0.12],.17],below:[[0,1.545,0.045],[0,-1,0.25],.19],olfSide:[[-0.008,1.607,0.045],[-1,0.15,0.1],.10],olfSideL:[[0.008,1.607,0.045],[1,0.15,0.1],.10],olfBelow:[[0,1.607,0.045],[0,-1,0.25],.11]};
 const LIST=[['mental','Right mental nerve',['side']],['ian','Right inferior alveolar nerve',['side','below']],['lingual','Right lingual nerve',['side','below']],['maxillary','Right maxillary nerve',['side','below']],['olfactory','Right olfactory nerve',['olfSide','olfBelow']],
  ['mental-left','Left mental nerve',['sideL']],['ian-left','Left inferior alveolar nerve',['sideL']],['lingual-left','Left lingual nerve',['sideL']],['maxillary-left','Left maxillary nerve',['sideL']],['olfactory-left','Left olfactory nerve',['olfSideL']]];
 for(const [n,q,views] of LIST){
  // the jaw and the maxillary nerve with the skeleton off (the pieces of the mandible and the teeth cover them); the olfactory nerve with the skeleton on (the ethmoid under it)
  await setSys('skeleton',n.startsWith('olfactory'));
  try{await pick(q);}catch(e){console.log('nopick',q,e.message.slice(0,80));continue;}
  for(const v of views){await look(V[v][0],V[v][1],V[v][2]*K);await shot(`${n}-${v}`);}
  const iso=p.locator('button',{hasText:'Isolate'}).first();if(await iso.isVisible().catch(()=>false)){await iso.click();await sleep(3000);await look(V[views[0]][0],V[views[0]][1],V[views[0]][2]*K);await shot(`${n}-isolated`);await iso.click().catch(()=>{});await sleep(3000);}else console.log('no isolate',n);}
 await b.close();console.log('done');
})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1);});
