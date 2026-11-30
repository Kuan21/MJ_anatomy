// Zygomaticus minor (user 2026-11-29): screenshots of a production build served by vite preview (software GL, light theme). No annotations are drawn.
// usage: node scripts/browser/zygomaticus-shots.cjs <port> <outDir> <tag> <desktop|ipad>
// Systems shown: skeletal and muscles; arteries, veins, nerves and connective tissue are switched off so the facial muscles can be seen on the bones.
const {chromium}=require('playwright');const fs=require('fs');
const [port='5800',out='/tmp/zyg-shots',tag='after',vp='desktop']=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const SIZE=vp==='ipad'?{width:820,height:1180}:{width:1500,height:950};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const T=[0.03,1.57,0.06];
const VIEWS=[['front',[0,1.565,0.06],[0,0,1],0.17,'Left'],['left-side',[0.04,1.565,0.04],[1,0,0.35],0.15,'Left'],['left-close',[0.035,1.567,0.06],[0.55,0.1,1],0.11,'Left'],['right-close',[-0.035,1.567,0.06],[-0.55,0.1,1],0.11,'Right']];
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await b.newContext({viewport:SIZE,deviceScaleFactor:vp==='ipad'?2:1,colorScheme:'light',hasTouch:vp==='ipad'});const p=await ctx.newPage();p.setDefaultTimeout(240000);
 p.on('pageerror',e=>console.log('PAGEERR',e.message.slice(0,200)));
 await p.goto(`http://127.0.0.1:${port}/MJ_anatomy/?mjview=1`);
 {const t0=Date.now();await p.waitForFunction(()=>document.querySelector('[data-testid=load-bar]')?.getAttribute('aria-valuenow')==='100',null,{timeout:3600000,polling:2000});console.log('loaded',Math.round((Date.now()-t0)/1000)+'s');}
 await sleep(8000);
 const panel=p.locator('.system-list').first();
 const narrow=!(await panel.isVisible().catch(()=>false));
 if(narrow){await p.locator('button[aria-label="開啟系統面板"]').click();await sleep(1500);}
 for(const name of [/Arteries/,/Nervous/,/Connective/,/Veins/]){await p.locator('.system-row',{hasText:name}).first().locator('button.system-name').click();await sleep(2500);}
 console.log('systems',await p.locator('.system-row.enabled').allTextContents().then(a=>a.map(t=>t.replace(/\s+/g,' ').slice(0,24)).join(' | ')));
 if(narrow){const c=p.locator('.close-systems').first();if(await c.isVisible().catch(()=>false))await c.click();await sleep(1500);}
 const shot=async n=>{await sleep(3500);await p.screenshot({path:`${out}/${tag}-${vp}-${n}.png`,timeout:240000});console.log('shot',n);};
 // the zygomaticus minor of the side in view is selected (highlighted) through the search panel; selecting never moves the camera
 let picked='';
 const pick=async side=>{if(picked===side)return;await p.locator('button[aria-label="搜尋構造"]').first().click();await sleep(1500);const box=p.locator('input[placeholder^="Heart"]').first();await box.fill(`${side} zygomaticus minor`);await sleep(2500);await p.locator('.search-result-name',{hasText:new RegExp(`^${side} zygomaticus minor`,'i')}).first().click();await sleep(2500);const close=p.locator('button[aria-label="關閉搜尋"]').first();if(await close.isVisible().catch(()=>false))await close.click();await sleep(1500);picked=side;};
 for(const [n,t,d,r,side] of VIEWS){await pick(side);await p.evaluate(([t,d,r])=>window.__mjView.look(t,d,r),[t,d,r]);await shot(n);}
 await b.close();console.log('done');
})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1);});
