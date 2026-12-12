// Vessel ends in the abdomen and the pelvis (and the neck root): screenshots of a production build served by vite preview (software GL, light theme), muscles and connective tissue switched off.
// usage: [BASE=/] [VIEWPORT=1500x950] [HIDE=Veins,Nervous,Skeleton   systems switched off as well] node scripts/browser/vessel-region-shots.cjs <port> <outDir> <tag> [keys]   keys = comma list of view names (default: all)
const {chromium}=require('playwright');const fs=require('fs');
const [port='5800',out='/tmp/vessel-region',tag='after',only='']=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const BASE=process.env.BASE||'/';
const want=only?new Set(only.split(',')):null;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const VIEWS=[
 // abdomen: aorta, coeliac trunk, mesenteric and renal branches, inferior vena cava
 ['abd-front-wide',[0,1.10,0.02],[0,0,1],0.45],['abd-front',[0,1.05,0.02],[0,0,1],0.26],['abd-left',[0,1.05,0.0],[1,0,0],0.32],['abd-back',[0,1.08,0.0],[0,0,-1],0.40],
 // pelvis: internal iliac branches, gluteal, pudendal, obturator, rectal and vesical vessels
 // testicular vessels (to the groin) and the hepatic and portal veins (liver), front
 ['testis-front-wide',[0,0.95,0.02],[0,0,1],0.45],['testis-front',[0,0.95,0.02],[0,0,1],0.28],['liver-front-wide',[-0.02,1.18,0.02],[0,0,1],0.42],['liver-front',[-0.02,1.18,0.02],[0,0,1],0.26],['liver-top',[-0.02,1.18,0.02],[0,1,0],0.34],
 // close-ups of the ends that used to be joined to an unrelated vessel: inferior mesenteric vein / left testicular vein, right testicular vein in the groin, middle and right hepatic veins / portal vein
 ['vs04-mesenteric',[0.0253,1.0742,0.0168],[0,0,1],0.07],['vs04-groin',[-0.0326,0.7752,0.0342],[0,0,1],0.07],['vs05-middle-hepatic',[-0.0176,1.2278,0.047],[0,0,1],0.08],['vs05-right-hepatic',[-0.0678,1.1995,-0.0186],[0,0,1],0.08],
 // a limb gap that was hidden by a wrong connector: the pectoral branch of the left thoraco-acromial artery stops 19 mm short of its trunk
 ['limb-gap-thoraco-acromial',[0.105,1.395,0.025],[0,0,1],0.10],
 // the lumbar veins (four separate tubes per side, from the body wall to the ascending lumbar vein)
 ['lumbar-back',[0,1.07,-0.03],[0,0,-1],0.22],['lumbar-front',[0,1.07,-0.01],[0,0,1],0.22],
 // the lumbar veins entering the ascending lumbar vein / inferior vena cava (use HIDE=Skeleton,Arteries,Nervous to see the veins alone)
 ['lumbar-veins-front',[0,1.075,0.0],[0,0,1],0.17],['lumbar-veins-back',[0,1.075,-0.02],[0,0,-1],0.19],['lumbar-veins-left',[0.03,1.075,-0.02],[1,0,0],0.19],
 // PR 479: the inferior gluteal and internal pudendal vessels and the internal iliac trunk (left and right, from the side), the left ascending lumbar vein above the right common iliac artery, the posterior division of the left renal artery (from behind)
 ['vs09-left',[0.03,0.90,-0.07],[1,0,0],0.13],['vs09-right',[-0.04,0.90,-0.06],[-1,0,0],0.13],['asc-lumbar',[-0.015,1.0,0.0],[0,0,1],0.14],['renal-post',[0.042,1.118,-0.014],[0,0,-1],0.09],
 // PR 479 (2026-11-28): the four connections the check report found: right testicular artery at the aorta (left renal vein in front), right superior gluteal artery / vein (from the right), left inferior gluteal artery / superior gluteal vein (from the left), tributary of the right hepatic vein
 ['vs10-testicular',[0.004,1.104,0.027],[0.35,0,1],0.12,'Right testicular artery'],['vs11-right-gluteal',[-0.033,0.935,-0.063],[-1,0,-0.3],0.14,'Right superior gluteal artery'],['vs12-left-gluteal',[0.029,0.941,-0.067],[1,0,-0.3],0.14,'Left inferior gluteal artery'],['vs13-hepatic',[-0.015,1.239,0.019],[0,0,1],0.13,'Posterior inferior segmental tributary of right hepatic vein'],
 // VS-14 (2026-11-28): the left external iliac vein at the groin, next to the left superficial epigastric vein
 ['vs14-groin',[0.040,0.888,0.048],[0.4,0,1],0.12,'Left external iliac vein'],
 // the external iliac to femoral joints at the inguinal ligament (2026-11-29): the iliac vessel is selected; wide = 0.15 m, close = 0.07 m, the same angle for before and after
 ['gj-L-artery-wide',[0.052,0.900,0.025],[0.3,0,1],0.15,'Left external iliac artery'],['gj-L-artery-close',[0.052,0.905,0.020],[0.3,0,1],0.07,'Left external iliac artery'],['gj-R-artery-wide',[-0.050,0.900,0.025],[-0.3,0,1],0.15,'Right external iliac artery'],['gj-R-artery-close',[-0.050,0.906,0.016],[-0.3,0,1],0.07,'Right external iliac artery'],
 ['gj-R-art-perf',[-0.050,0.903,0.020],[-0.3,0,1],0.07,'Set of perforating arteries'],['gj-R-art-epi',[-0.050,0.903,0.020],[-0.3,0,1],0.07,'Right inferior epigastric artery'],
 ['gj-L-vein-wide',[0.040,0.890,0.040],[0.3,0,1],0.15,'Left external iliac vein'],['gj-L-vein-close',[0.038,0.887,0.040],[0.3,0,1],0.07,'Left external iliac vein'],['gj-R-vein-wide',[-0.040,0.890,0.040],[-0.3,0,1],0.15,'Right external iliac vein'],['gj-R-vein-close',[-0.038,0.885,0.036],[-0.3,0,1],0.07,'Right external iliac vein'],
 // the pelvic wall and the perineum (2026-11-29): internal iliac trunk and tributaries, internal pudendal vessels; wall = from the front-left / front-right above, perineum = from below
 ['pw-L',[0.025,0.935,-0.06],[0.7,0.2,0.7],0.16],['pw-R',[-0.025,0.935,-0.06],[-0.7,0.2,0.7],0.16],['pw-L-side',[0.025,0.93,-0.06],[1,0.1,0],0.16],['pw-R-side',[-0.025,0.93,-0.06],[-1,0.1,0],0.16],
 // PR 558: the internal pudendal veins, the whole vessel at 0.16 m (front, from the left, from the right, from behind, from above); the vessel is selected (HIDE=Skeleton,Arteries,Nervous leaves the veins alone)
 ['ip-front-L',[0.01,0.895,-0.045],[0,0,1],0.16,'Left internal pudendal vein'],['ip-front-R',[-0.01,0.895,-0.045],[0,0,1],0.16,'Right internal pudendal vein'],['ip-left',[0.01,0.895,-0.045],[1,0,0],0.16,'Left internal pudendal vein'],['ip-right',[-0.01,0.895,-0.045],[-1,0,0],0.16,'Right internal pudendal vein'],['ip-back',[0,0.895,-0.045],[0,0,-1],0.16,'Left internal pudendal vein'],['ip-above',[0,0.895,-0.045],[0,1,0.15],0.16,'Right internal pudendal vein'],
 ['peri-below',[0,0.86,-0.02],[0,-1,0.3],0.20],['peri-L',[0.03,0.87,-0.04],[0.8,-0.5,0.3],0.16],['peri-R',[-0.03,0.87,-0.04],[-0.8,-0.5,0.3],0.16],['pud-top-L',[0.03,0.945,-0.05],[0.8,0.3,0.5],0.09],['pud-top-R',[-0.03,0.945,-0.05],[-0.8,0.3,0.5],0.09],
 // PR 5xx (2026-12-08): the external iliac to femoral weld at the groin, arteries and veins, from four sides (nothing selected)
 ['gq-R-front',[-0.050,0.903,0.020],[-0.3,0,1],0.06],['gq-R-medial',[-0.050,0.903,0.020],[1,0.1,0.3],0.06],['gq-R-top',[-0.050,0.903,0.020],[-0.2,1,0.4],0.06],['gq-R-lateral',[-0.050,0.903,0.020],[-1,0.1,0.3],0.06],
 ['gq-L-front',[0.052,0.900,0.025],[0.3,0,1],0.06],['gq-L-medial',[0.052,0.900,0.025],[-1,0.1,0.3],0.06],['gq-L-top',[0.052,0.900,0.025],[0.2,1,0.4],0.06],['gq-L-lateral',[0.052,0.900,0.025],[1,0.1,0.3],0.06],
 // PR 579 (2026-12-08): the paraumbilical veins, the structure is selected (SELECT='Left paraumbilical veins'): the whole course from the front, from the left, oblique, the umbilicus and the liver end
 ['pu-front',[0,1.12,0.07],[0,0,1],0.36],['pu-left',[0,1.12,0.075],[1,0,0],0.36],['pu-oblique',[0,1.12,0.07],[0.6,0.15,0.8],0.36],['pu-navel',[0,1.035,0.09],[0,0,1],0.12],['pu-navel-side',[0,1.04,0.085],[1,0.1,0.3],0.12],['pu-liver',[0,1.20,0.065],[0.5,0.3,1],0.14],['pu-liver-left',[0,1.20,0.065],[1,0,0],0.16],
 ['pel-front-wide',[0,0.90,0.0],[0,0,1],0.50],['pel-front',[0.03,0.88,0.0],[0,0,1],0.28],['pel-left',[0,0.88,0.0],[1,0,0],0.32],['pel-top',[0,0.92,0.0],[0,1,0],0.36]];
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await b.newContext({viewport:(([w,h])=>({width:+w,height:+h}))((process.env.VIEWPORT||'1500x950').split(',')[0].split('x')),deviceScaleFactor:1,colorScheme:'light'});const p=await ctx.newPage();p.setDefaultTimeout(240000);
 const errors=[];p.on('pageerror',e=>errors.push('pageerror: '+e.message.slice(0,200)));
 await p.goto(`${process.env.ORIGIN||"http://127.0.0.1:"+port}${BASE}?mjview=1`);
 await p.waitForFunction(()=>document.querySelector('[data-testid=load-bar]')?.getAttribute('aria-valuenow')==='100',null,{timeout:3600000,polling:2000});
 await sleep(8000);
 if(!process.env.NOSYSTEMS)for(const name of [/Muscles/,/Connective/,...(process.env.HIDE?process.env.HIDE.split(',').map(x=>new RegExp(x)):[])]){{const b=p.locator('.system-row',{hasText:name}).first().locator('button.system-name');try{await b.click({timeout:15000});}catch{await b.evaluate(e=>e.click());}}await sleep(2500);}   // at iPad width the view tabs cover the first row: click the button itself then
 console.log('systems',await p.locator('.system-row.enabled').allTextContents().then(a=>a.map(t=>t.replace(/\s+/g,' ').slice(0,24)).join(' | ')));
 if(process.env.SELECT){ // select a structure through the search (the vessel and its end piece are selected together, the rest is faded)
  await p.getByRole('button',{name:'搜尋構造'}).click();await sleep(800);
  await p.locator('.search-panel input[role=combobox]').first().fill(process.env.SELECT);await sleep(1200);
  await p.locator('[data-slot=combobox-item]').first().click();await sleep(3500);
  console.log('selected',process.env.SELECT);
 }
 const SIZES=(process.env.VIEWPORT||'1500x950').split(',').map(x=>x.split('x').map(Number));
 for(const [sw,sh] of SIZES){ if(SIZES.length>1){await p.setViewportSize({width:sw,height:sh});await sleep(4000);}
 for(const [n,t,d,r,sel] of VIEWS){
  if(want&&!want.has(n))continue;
  if(sel){await p.getByRole('button',{name:'搜尋構造'}).click();await sleep(800);
   await p.locator('.search-panel input[role=combobox]').first().fill(sel);await sleep(1200);
   await p.locator('[data-slot=combobox-item]').first().click();await sleep(3500);console.log('selected',sel);}
  await p.evaluate(([t,d,r])=>window.__mjView.look(t,d,r),[t,d,r]);await sleep(3000);
  await p.screenshot({path:`${out}/${tag}-${SIZES.length>1?(sw>sh?'desk':'pad')+'-':''}${n}.png`,timeout:240000});console.log('shot',sw+'x'+sh,n);
 }
 }
 fs.writeFileSync(`${out}/${tag}-errors.json`,JSON.stringify(errors));console.log('errors',errors.length);
 await b.close();console.log('done');
})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1);});
