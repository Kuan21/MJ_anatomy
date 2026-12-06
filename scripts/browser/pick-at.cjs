// Which structure is at a pixel of a camera view (2026-12-05): production build served by vite preview, software GL, muscles and connective tissue (and HIDE systems) switched off.
// usage: LOOK="tx,ty,tz;dx,dy,dz;r" [BASE=/MJ_anatomy/] [VIEWPORT=1500x950] [HIDE=Skeleton,Nervous] node pick-at.cjs <port> <outDir> x,y [x,y ...]   prints the name on the information card for each click, screenshots each
const {chromium}=require('playwright');const fs=require('fs');
const [port='5832',out='/tmp/pick-at',...pts]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const BASE=process.env.BASE||'/';const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const [T,D,R]=(process.env.LOOK||'0,0.9,0;0,0,1;0.3').split(';');const t=T.split(',').map(Number),d=D.split(',').map(Number),r=+R;
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const [W,H]=(process.env.VIEWPORT||'1500x950').split('x').map(Number);
 const p=await (await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,colorScheme:'light'})).newPage();p.setDefaultTimeout(240000);
 await p.goto(`http://127.0.0.1:${port}${BASE}?mjview=1`);
 await p.waitForFunction(()=>document.querySelector('[data-testid=load-bar]')?.getAttribute('aria-valuenow')==='100',null,{timeout:3600000,polling:2000});await sleep(8000);
 for(const name of [/Muscles/,/Connective/,...(process.env.HIDE||'Skeleton,Nervous').split(',').map(x=>new RegExp(x))]){const bt=p.locator('.system-row',{hasText:name}).first().locator('button.system-name');try{await bt.click({timeout:8000});await sleep(500);}catch{}}
 await p.evaluate(([t,d,r])=>window.__mjView.look(t,d,r),[t,d,r]);await sleep(4000);await p.mouse.move(5,5);
 await p.screenshot({path:`${out}/view.png`});
 const title=()=>p.evaluate(()=>[...document.querySelectorAll('h1,h2,h3,[class*=title]')].map(e=>e.textContent.trim()).filter(x=>/artery|vein|nerve|muscle|ligament|plexus|bone|ilium|sacrum|piece|fragment/i.test(x)&&x.length<80).slice(0,3).join(' | '));
 for(const pt of pts){const [x,y]=pt.split(',').map(Number);await p.mouse.click(x,y);await sleep(3500);console.log('pick',x,y,'->',await title());await p.screenshot({path:`${out}/pick-${x}-${y}.png`});await p.keyboard.press('Escape');await sleep(1200);}
 await b.close();console.log('done');
})().catch(e=>{console.log('FAIL',e.message.slice(0,400));process.exit(1);});
