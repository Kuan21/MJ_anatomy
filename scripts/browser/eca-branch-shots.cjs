// External carotid artery branches (batches A and B): screenshots of a production build served by vite preview (software GL, light theme). No annotations are drawn.
// usage: node scripts/browser/eca-branch-shots.cjs <port> <outDir> <tag> <desktop|ipad>
// Systems shown: skeletal, arteries and nerves; muscles, connective tissue and veins are switched off so the arteries can be seen against the bones.
const {chromium}=require('playwright');const fs=require('fs');
const [port='5800',out='/tmp/eca-shots',tag='after',vp='desktop']=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const SIZE=vp==='ipad'?{width:820,height:1180}:{width:1500,height:950};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const L=[0.045,1.56,0.0],R=[-0.045,1.56,0.0];
const VIEWS=[
 ['left-side',L,[1,0,0],0.26],['left-close',[0.045,1.566,0.0],[1,0.05,0.25],0.11],['front',[0,1.56,0.02],[0,0,1],0.3],
 ['back',[0,1.56,-0.03],[0,0,-1],0.3],['top',[0,1.58,0],[0,1,0.12],0.3],['right-side',R,[-1,0,0],0.26],['left-below',[0.035,1.55,0.01],[0.55,-0.75,0.35],0.13],['face-front',[0.02,1.548,0.06],[0.25,0,1],0.13],['left-temple',[0.055,1.6,-0.005],[1,0.1,0.15],0.14]];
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
 for(const name of [/Muscles/,/Connective/,/Veins/]){await p.locator('.system-row',{hasText:name}).first().locator('button.system-name').click();await sleep(2500);}
 console.log('systems',await p.locator('.system-row.enabled').allTextContents().then(a=>a.map(t=>t.replace(/\s+/g,' ').slice(0,24)).join(' | ')));
 if(narrow){const c=p.locator('.close-systems').first();if(await c.isVisible().catch(()=>false))await c.click();await sleep(1500);}
 const shot=async n=>{await sleep(3500);await p.screenshot({path:`${out}/${tag}-${vp}-${n}.png`,timeout:240000});console.log('shot',n);};
 for(const [n,t,d,r] of VIEWS){await p.evaluate(([t,d,r])=>window.__mjView.look(t,d,r),[t,d,r]);await shot(n);}
 await b.close();console.log('done');
})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1);});
