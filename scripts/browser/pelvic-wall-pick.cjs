// Pelvis & perineum -> pelvic wall view (2026-11-29): which structures are the two thick tubes, one violet (path highlight) and one green (selected), and does the path reach the other side.
// Production build served by vite preview, software GL. usage: [BASE=/MJ_anatomy/] [VIEWPORT=1500x950] node pelvic-wall-pick.cjs <port> <outDir> [x,y x,y ...]
//   with no points: opens the view and takes a screenshot; with points: clicks each one (a real click on the canvas), reads the name of the selected structure from the info card, screenshots, clears.
const {chromium}=require('playwright');const fs=require('fs');
const [port='5832',out='/tmp/pelvic-pick',...pts]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const BASE=process.env.BASE||'/';const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const [W,H]=(process.env.VIEWPORT||'1500x950').split('x').map(Number);
 const p=await (await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,colorScheme:'light'})).newPage();p.setDefaultTimeout(240000);
 await p.goto(`http://127.0.0.1:${port}${BASE}?mjview=1`);
 await p.waitForFunction(()=>document.querySelector('[data-testid=load-bar]')?.getAttribute('aria-valuenow')==='100',null,{timeout:3600000,polling:2000});await sleep(8000);
 const nav='.region-bar',btn=t=>p.locator(`${nav} button`,{hasText:new RegExp('^'+t+'$')}).first();
 const real=async loc=>{if(W<=900){await loc.evaluate(e=>e.click());return;}const bx=await loc.boundingBox();await p.mouse.click(bx.x+bx.width/2,bx.y+bx.height/2);};   // a narrow screen scrolls the region bar sideways: the button is clicked in the page, not at its place on the screen
 await real(btn('骨盆與會陰'));await sleep(3000);await real(btn(process.env.SUB||'骨盆壁'));await sleep(8000);await p.mouse.move(5,5);
 await p.screenshot({path:`${out}/view.png`});console.log('view');
 const title=()=>p.evaluate(()=>[...document.querySelectorAll('h1,h2,h3,[class*=title]')].map(e=>e.textContent.trim()).filter(t=>/artery|vein|nerve|muscle|ligament|plexus|bone|ilium|sacrum/i.test(t)&&t.length<80).slice(0,4).join(' | '));
 for(const pt of pts){const [x,y]=pt.split(',').map(Number);await p.mouse.click(x,y);await sleep(4000);
  const t=await title();await p.screenshot({path:`${out}/pick-${x}-${y}.png`});console.log('pick',x,y,'->',t);
  await p.keyboard.press('Escape');await sleep(1500);}
 await b.close();console.log('done');
})().catch(e=>{console.log('FAIL',e.message.slice(0,400));process.exit(1);});
