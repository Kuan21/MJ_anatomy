// Screenshots and GIF frames of the blood-flow animation. Production build + `vite preview`; software GL is slow, so the flow is paused and moved on by hand (?mjview=1) for even GIF frames.
// usage: node blood-flow-shots.cjs <port> <outDir> <desktop|ipad|ipadp|phone|gif|off> <x,y,z> <dx,dy,dz> <distance> [dataDir]
//   REGION: label of the region button (腹腔). The flow stands in the panel of a region; on a phone the controls are a sheet at the bottom.
//   dataDir: serve index.json and region files from this folder instead of the build (to try data that is not shipped). `off`: no data → no switch may be shown.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const [port,out,mode,at,dir,dist,dataDir]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const SIZE={desktop:{width:1440,height:900},ipad:{width:1180,height:820},ipadp:{width:820,height:1180},phone:{width:390,height:844},gif:{width:960,height:680},off:{width:1440,height:900}}[mode],num=s=>s.split(',').map(Number),FRAMES=+(process.env.FRAMES||60);
let failed=0;const ok=(name,pass,info='')=>{if(!pass)failed++;console.log((pass?'PASS ':'FAIL ')+name+(info?'  '+info:''));};
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await b.newContext({viewport:SIZE,deviceScaleFactor:mode==='gif'?1:2,hasTouch:/ipad|phone/.test(mode),isMobile:mode==='phone'}),p=await ctx.newPage();p.setDefaultTimeout(240000);
 const asked=[];p.on('request',r=>{if(/overlay-|blood-flow/.test(r.url())&&!/\.css$/.test(r.url()))asked.push(r.url().split('/').pop());});p.on('pageerror',e=>{failed++;console.log('PAGEERR',e.message);});p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text().slice(0,300));});
 if(dataDir)await p.route(/models\/blood-flow\//,r=>{const f=path.join(dataDir,path.basename(new URL(r.request().url()).pathname));return fs.existsSync(f)?r.fulfill({path:f,contentType:'application/json'}):r.fulfill({status:404});});
 if(process.env.SKIP)await p.route(new RegExp(process.env.SKIP),r=>r.abort());   // leave out packages that are not needed (a quick look only)
 const t0=Date.now();await p.goto(`http://127.0.0.1:${port.replace(/\/$/,'')}/?mjview=1`);await p.waitForFunction(()=>window.__mjView);
 await p.waitForFunction(()=>document.querySelector('.foxl-rail.foxl-done'),null,{timeout:+(process.env.LOAD_MAX||420000)});await p.waitForTimeout(3000);/* every package is in: a picture of a half loaded body lacks vessels */console.log('loaded s',(Date.now()-t0)/1000);
 const phone=mode==='phone',region=process.env.REGION||'腹腔',nav=[];p.on('framenavigated',f=>{if(f===p.mainFrame())nav.push(f.url());});
 const look=()=>p.evaluate(([a,d,l])=>window.__mjView.look(a,d,l),[num(at),num(dir),+dist]),stats=()=>p.evaluate(()=>window.__mjView.flow()),shot=async n=>{await p.waitForTimeout(1500);await p.screenshot({path:`${out}/${n}.png`});};
 const panel=async()=>{if(phone&&!await p.locator('.layers-panel').isVisible()){await p.locator('.mobile-system-trigger').click();await p.waitForTimeout(600);}},bar=p.locator('.flow-bar'),pick=async k=>{await panel();await bar.locator('button').nth(k).click();await p.waitForTimeout(phone?800:300);};
 await panel();ok('whole body: no blood-flow choice',await bar.count()===0);
 await p.locator('.region-tabs-panel button',{hasText:region}).first().click();await p.waitForTimeout(2500);await panel();
 if(mode==='off'){ok('no data: no choice',await bar.count()===0);ok('no data: no overlay code asked for',!asked.some(u=>/overlay/.test(u)),asked.join(' '));await b.close();process.exit(failed?1:0);}
 ok('region: four choices, none pressed',await bar.locator('button').count()===4&&await bar.locator('button[aria-pressed=true]').count()===0);ok('off: only the region list was read',asked.join()==='index.json',asked.join(' '));await shot(`${mode}-before`);
 const kind=async k=>{if(phone){if(!await p.locator('.flow-sheet-body').count())await p.locator('.flow-icon').first().click();await p.locator('.flow-sheet .flow-kinds button').nth(k).click();}else{const q=bar.locator('button').nth(k);/* pressing the one that is on ends the flow */if(await q.getAttribute('aria-pressed')!=='true')await q.click();}};
 await pick(0);await p.waitForFunction(()=>window.__mjView.flow()?.on);await shot(`${mode}-0-as-opened`);await look();const s=await stats();ok('on: flow drawn',s.triangles>0,`${s.triangles} triangles, ${s.vessels.length} vessels, ${s.length.toFixed(3)} m`);
 await p.waitForTimeout(1500);ok('it moves by itself',(await stats()).run>s.run);
 // software drawing is slow: the page may go over to the arteries by itself; the note says so and the overview can be taken back
 await p.waitForTimeout(45000);const eased=(await stats()).vessels.length<s.vessels.length;console.log('eased by itself:',eased);if(eased){await kind(0);await p.waitForTimeout(1500);ok('the overview can be taken back',(await stats()).vessels.length===s.vessels.length);}
 if(phone&&await p.locator('.flow-sheet-body').count())await p.locator('.flow-icon').first().click();
 await p.locator('.flow-play').click();await p.waitForTimeout(500);const stop=(await stats()).run;await p.waitForTimeout(1200);ok('pause holds it',(await stats()).run===stop);
 const seek=async m=>{await p.evaluate(m=>window.__mjView.flowSeek(m),m);};
 if(mode==='gif'){const total=s.length+.03;for(let i=0;i<FRAMES;i++){await seek(total*(i+1)/FRAMES);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await p.screenshot({path:`${out}/f${String(i).padStart(3,'0')}.png`});}}
 else{
  await seek(s.length*.35);await shot(`${mode}-1-start`);await seek(s.length+.05);await shot(`${mode}-2-all`);
  if(phone)await p.locator('.flow-icon').first().click();await p.waitForTimeout(500);if(phone)await shot('phone-2b-sheet');
  const small=await p.evaluate(()=>[...document.querySelectorAll('.flow-bar button,.flow-panel button,.flow-panel select,.flow-panel summary,.flow-panel input[type=range],.flow-panel label')].filter(e=>e.offsetParent).map(e=>[e.className||e.tagName,(e.textContent||'').slice(0,10),Math.round(e.getBoundingClientRect().width),Math.round(e.getBoundingClientRect().height)]).filter(x=>x[2]<44||x[3]<44));ok('everything to touch is at least 44 px',!small.length,JSON.stringify(small));
  if(!phone)ok('no scroll area inside the panel',await p.evaluate(()=>[...document.querySelectorAll('.layers-panel *')].filter(e=>/auto|scroll/.test(getComputedStyle(e).overflowY)&&e.scrollHeight>e.clientHeight+1).map(e=>e.className).join('|')===''));
  if(!phone){ok('the panel scrolls to its end',await p.evaluate(()=>{const e=document.querySelector('.layers-panel'),o=getComputedStyle(e).overflowY;e.scrollTop=1e5;const r=[...e.children].pop().getBoundingClientRect(),end=r.bottom<=e.getBoundingClientRect().bottom+2;return (o==='auto'||o==='scroll')&&end;}));await shot(`${mode}-2d-panel-end`);await p.evaluate(()=>{document.querySelector('.layers-panel').scrollTop=0;});}
  ok('no sideways scroll',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  const sw=p.locator('.flow-switch');await sw.nth(0).click();await p.waitForTimeout(2500);if(phone)await p.locator('.flow-icon').first().click();await shot(`${mode}-2c-no-organs`);if(phone)await p.locator('.flow-icon').first().click();await sw.nth(0).click();await p.waitForTimeout(2000);
  await kind(1);await p.waitForTimeout(2500);await look();await seek(s.length+.05);const a=await stats();await shot(`${mode}-3-arteries`);
  await kind(2);await p.waitForTimeout(2500);await look();await seek(s.length+.05);const v=await stats();await shot(`${mode}-4-veins`);ok('arteries only / veins only',a.vessels.length>0&&v.vessels.length>0&&!a.vessels.some(n=>/vein|cava/i.test(n))&&!v.vessels.some(n=>/arter|aorta/i.test(n)),`${a.vessels.length} + ${v.vessels.length}`);
  await kind(0);await p.waitForTimeout(1500);const from=process.env.START;if(from){await p.locator('.flow-pick select').last().selectOption(from);await p.waitForTimeout(2000);await p.locator('.flow-play').click();const one=await stats();await look();await seek(one.length+.05);if(phone)await p.locator('.flow-icon').first().click();await shot(`${mode}-5-one`);ok('one vessel',one.vessels.includes(from)&&one.vessels.length<s.vessels.length,one.vessels.join(', '));ok('it is named',(await stats()).names>0);}
  if(phone)await p.locator('.flow-icon').last().click();else await bar.locator('button[aria-pressed=true]').click();await p.waitForTimeout(2500);ok('off again: nothing left in the scene',!(await stats()).on&&await p.locator('.flow-name').count()===0);await look();await shot(`${mode}-6-off`);ok('the page was not loaded again',nav.length===0,nav.join(' '));
 }
 await b.close();console.log(failed?`${failed} failed`:'all passed');process.exit(failed?1:0);
})().catch(e=>{console.log('ERR',e.message);process.exit(1);});
