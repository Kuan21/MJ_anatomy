// Prevertebral and pretracheal fascia (schematic): the same views before and after (the pretracheal fascia also with the infrahyoid muscles in place), then each structure picked and shown alone.
// usage: node scripts/browser/neck-fascia-shots.cjs <siteUrl> <outDir> <desktop|ipad> <before|after>
//   siteUrl: the page to open, e.g. http://127.0.0.1:5800/MJ_anatomy/ (a production build served by vite preview) or the deployed site for the "before" shots.
// Thyroid cartilage is picked first in both runs (it exists before and after), so the two runs use the same settings.
const {chromium}=require('playwright');const fs=require('fs');
const [site,out='/tmp/hn-fascia',vp='desktop',tag='after']=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const SIZE=vp==='ipad'?{width:820,height:1180}:{width:1500,height:950};
const K=vp==='ipad'?1.6:1;   // the iPad view is narrow: stand further back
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
  await p.locator('.anatomy-search-results [role=option]').first().click();await sleep(6000);
  const c=p.locator('button[aria-label="關閉搜尋"]').first();if(await c.isVisible().catch(()=>false))await c.click();await sleep(3000);
  await p.waitForFunction(()=>!window.__mjView.focusing(),null,{timeout:60000,polling:500});
 };
 // views (target, direction, distance, systems): the front of the neck with the superficial muscles hidden; the neck from the right; the neck from the right with the muscles off
 const V=[['front',[0,1.475,0.006],[0.25,0.1,1],.26,{}],['side',[0,1.495,-0.008],[-1,0.1,0.35],.28,{}],['side-deep',[0,1.495,-0.012],[-1,0.1,0.35],.26,{muscles:false}]];
 const setSys=async(sys,on)=>{const sw=p.locator(sys==='digestive'?'[aria-label^="顯示消化"]':`[aria-label="Show ${sys}"]`).first();const cur=await sw.getAttribute('aria-checked').catch(()=>null)==='true'||await sw.getAttribute('data-state').catch(()=>null)==='checked';if(cur!==on){await sw.click();await sleep(2500);console.log(on?'on':'off',sys);}};
 const view=async([vn,tg,d,r,sys],k=1)=>{for(const [n,on] of Object.entries(sys))await setSys(n,on);await look(tg,d,r*K*k);return async()=>{for(const [n,on] of Object.entries(sys))await setSys(n,!on);};};
 // structures that cover the new ones are hidden first (the same list before and after); a name the search does not find is skipped
 const HIDE=['Mandible','Right sternocleidomastoid','Left sternocleidomastoid','Right platysma','Left platysma','Right sternohyoid','Left sternohyoid','Right sternothyroid','Left sternothyroid','Right omohyoid','Left omohyoid','Right clavicle','Left clavicle','Manubrium'];
 const hide=async name=>{try{await pick(name);const h=p.locator('button[title="Hide structure｜隱藏此構造"]').first();if(await h.isVisible({timeout:5000}).catch(()=>false)){await h.click();await sleep(2500);console.log('hid',name);}else console.log('no hide button',name);}catch(e){console.log('skip',name,e.message.slice(0,80));}};
 const all=async t=>{for(const v of V){const undo=await view(v);await shot(`${t}-${v[0]}`);await undo();}};
 // vessels and nerves off (they run over the larynx and the floor of the mouth), the same in both runs
 for(const sys of ['arteries','veins','nervous system']){const sw=p.locator(`[aria-label="Show ${sys}"]`).first();if(await sw.getAttribute('aria-checked').catch(()=>null)==='true'||await sw.getAttribute('data-state').catch(()=>null)==='checked'){await sw.click();await sleep(1500);console.log('off',sys);}}
 // the pretracheal fascia with the infrahyoid muscles still in place (it must lie deep to them): the outer layers are hidden first, the fascia is picked (exists before and after),
 // shot from the front, from the front-right and close up, then the infrahyoid muscles are hidden too
 const INFRA=['Right sternohyoid','Left sternohyoid','Right sternothyroid','Left sternothyroid','Right omohyoid','Left omohyoid'];
 for(const n of HIDE.filter(n=>!INFRA.includes(n)))await hide(n);
 await pick('Pretracheal fascia');
 for(const [n,t,d,r] of [['front',[0,1.452,0.01],[0.1,0.05,1],.13],['oblique',[0,1.452,0.006],[-0.75,0.1,0.65],.13],['close',[0,1.462,0.012],[0.2,0.05,1],.07]]){await look(t,d,r*K);await shot(`pretracheal-muscles-${n}`);}
 for(const n of INFRA)await hide(n);
 await pick('Thyroid cartilage');await all('thyroid');
 // each new structure: the systems of its view are set first (switching a system clears the selection), then it is picked, shot in that view and alone (Isolate);
 // the duct is a digestive structure, so the digestive organs are switched on for it
 if(tag==='after')for(const [n,q,i,extra] of [['pretracheal','Pretracheal fascia',0,{}],['prevertebral-front','Prevertebral fascia',0,{}],['prevertebral','Prevertebral fascia',1,{}]]){
  const v=V[i],sys={...v[4],...extra};for(const [k,on] of Object.entries(sys))await setSys(k,on);
  await pick(q);await look(v[1],v[2],v[3]*K);await shot(`${n}-${v[0]}`);
  const iso=p.locator('button',{hasText:'Isolate'}).first();if(await iso.isVisible().catch(()=>false)){await iso.click();await sleep(3000);await look(v[1],v[2],v[3]*K*.45);await shot(`${n}-isolated-${v[0]}`);await iso.click();await sleep(3000);}else console.log('no isolate',n);
  for(const [k,on] of Object.entries(sys))await setSys(k,!on);}
 await b.close();console.log('done');
})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1);});
