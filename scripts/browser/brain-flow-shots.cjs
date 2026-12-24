// Screenshots and checks of the blood-flow animation in the brain detail mode. Production build + `vite preview`.
// usage: node brain-flow-shots.cjs <port/base> <outDir> <desktop|ipad|phone>
const {chromium}=require('playwright');const fs=require('fs');
const [port,out,mode]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const SIZE={desktop:{width:1440,height:900},ipad:{width:1180,height:820},phone:{width:390,height:844}}[mode];
let failed=0;const ok=(name,pass,info='')=>{if(!pass)failed++;console.log((pass?'PASS ':'FAIL ')+name+(info?'  '+info:''));};
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await b.newContext({viewport:SIZE,deviceScaleFactor:2,hasTouch:mode!=='desktop',isMobile:mode==='phone'}),p=await ctx.newPage();p.setDefaultTimeout(240000);
 p.on('pageerror',e=>{failed++;console.log('PAGEERR',e.message);});
 await p.goto(`http://127.0.0.1:${port}/?mjview=1#/organ/brain`);const bar=p.locator('.flow-bar button');await bar.first().waitFor();await p.waitForTimeout(4000);
 const stats=()=>p.evaluate(()=>window.__mjBrain.flow()),seek=async m=>{await p.evaluate(m=>window.__mjBrain.flowSeek(m),m);},shot=async n=>{await p.waitForTimeout(2500);await p.screenshot({path:`${out}/brain-${mode}-${n}.png`});};
 ok('three choices, none pressed',await bar.count()===3&&await p.locator('.flow-bar button[aria-pressed=true]').count()===0);ok('off: nothing built',!(await stats()));await shot('0-off');
 await bar.nth(0).click();await p.waitForFunction(()=>window.__mjBrain.flow()?.on);await p.waitForTimeout(1500);const s=await stats();ok('on',s.triangles>0,`${s.vessels.length} vessels ${s.length.toFixed(3)} m`);await p.waitForTimeout(2500);ok('it moves',(await stats()).run>s.run);
 await p.locator('.flow-play').click();await p.waitForTimeout(800);const run=(await stats()).run;await p.waitForTimeout(1000);ok('pause holds it',(await stats()).run===run);
 if(await p.locator('.flow-bar button').nth(0).getAttribute('aria-pressed')!=='true')await bar.nth(0).click();
 if(mode==='phone')await p.evaluate(()=>window.scrollTo(0,0));
 await seek(s.length*.4);await shot('1-start');await seek(s.length+.05);await shot('2-all');const named=await p.locator('.flow-name').evaluateAll(l=>l.filter(e=>e.style.visibility!=='hidden').length);ok('names: many on a wide screen, none on a phone until one is picked',mode==='phone'?named===0:named>3,String(named));
 for(const [k,n] of [[1,'3-arteries'],[2,'4-veins']]){await bar.nth(k).click();await p.waitForTimeout(1500);await seek(s.length+.05);if(mode==='phone')await p.evaluate(()=>document.querySelector('.organ-app').scrollTo(0,0));const v=await stats();ok(n,v.vessels.length>0&&v.triangles>0,`${v.vessels.length}`);await shot(n);}
 const small=await p.evaluate(()=>[...document.querySelectorAll('.flow-bar button,.flow-panel button,.flow-panel select,.flow-panel summary,.flow-panel label')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<43.5).map(e=>e.textContent));ok('everything to touch is at least 44 px',!small.length,small.join('|'));
 ok('no sideways scroll',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 const cut=p.locator('button',{hasText:'矢狀面'}).first();if(await cut.count()){await cut.click();await p.waitForTimeout(12000);ok('cut open: no flow, and it says so',!(await stats()).on&&await p.locator('.flow-note',{hasText:'切開腦部'}).count()===1);await p.locator('button',{hasText:'不切'}).first().click();await p.waitForTimeout(2500);ok('closed again: flow is back',(await stats()).on);}
 await p.locator('.flow-bar button[aria-pressed=true]').click();await p.waitForTimeout(2500);ok('off: nothing left',!(await stats()).on&&await p.locator('.flow-name').count()===0);await shot('5-off-again');
 await b.close();console.log(failed?`${failed} failed`:'all passed');process.exit(failed?1:0);
})().catch(e=>{console.log('ERR',e.message);process.exit(1);});
