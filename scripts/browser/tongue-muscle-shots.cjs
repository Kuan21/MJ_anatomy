// Styloid process, styloglossus and palatoglossus (right side): the same views before and after, then each new structure picked.
// usage: node scripts/browser/tongue-muscle-shots.cjs <siteUrl> <outDir> <desktop|ipad> <before|after>
//   siteUrl: the page to open, e.g. http://127.0.0.1:5800/MJ_anatomy/ (a production build served by vite preview) or the deployed site for the "before" shots.
// Right stylohyoid is picked first in both runs (it switches on the muscles and exists before and after), so the two runs use the same settings.
const {chromium}=require('playwright');const fs=require('fs');
const [site,out='/tmp/hn-tongue',vp='desktop',tag='after']=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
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
 // views: right side from the side, from below and behind (the styloid process and the muscles under the skull base), close on the styloid process
 const V=[['lateral',[-0.030,1.545,0.012],[-1,0.1,0.2],.30],['below',[-0.028,1.545,0.010],[-0.65,-0.55,-0.5],.24],['styloid',[-0.041,1.561,-0.012],[-0.6,-0.55,-0.6],.12]];
 // structures lateral to the new ones are hidden first (the same list before and after); a name the search does not find is skipped
 const HIDE=['Mandible','Right masseter','Right medial pterygoid','Right lateral pterygoid','Right temporalis','Right parotid gland','Right sternocleidomastoid','Right platysma','Right digastric'];
 const hide=async name=>{try{await pick(name);const h=p.locator('button[title="Hide structure｜隱藏此構造"]').first();if(await h.isVisible({timeout:5000}).catch(()=>false)){await h.click();await sleep(2500);console.log('hid',name);}else console.log('no hide button',name);}catch(e){console.log('skip',name,e.message.slice(0,80));}};
 const all=async t=>{for(const [n,tg,d,r] of V){await look(tg,d,r*K);await shot(`${t}-${n}`);}};
 // vessels and nerves off (they run in front of the muscles under the skull base), the same in both runs
 for(const sys of ['arteries','veins','nervous system']){const sw=p.locator(`[aria-label="Show ${sys}"]`).first();if(await sw.getAttribute('aria-checked').catch(()=>null)==='true'||await sw.getAttribute('data-state').catch(()=>null)==='checked'){await sw.click();await sleep(1500);console.log('off',sys);}}
 for(const n of HIDE)await hide(n);
 await pick('Right stylohyoid');await all('stylohyoid');
 if(tag==='after')for(const [n,q] of [['styloglossus','Right styloglossus'],['palatoglossus','Right palatoglossus'],['styloid','Right styloid process']]){await pick(q);await all(n);
  // the structure alone (Isolate), from the side and close
  const iso=p.locator('button',{hasText:'Isolate'}).first();if(await iso.isVisible().catch(()=>false)){await iso.click();await sleep(3000);for(const [vn,tg,d,r] of [V[0],V[2]]){await look(tg,d,r*K);await shot(`${n}-isolated-${vn}`);}await iso.click();await sleep(3000);}}
 await b.close();console.log('done');
})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1);});
