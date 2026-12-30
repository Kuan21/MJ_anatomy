// Screenshots and checks of the mode with vessels and nerves. Production build + `vite preview`.
// usage: node nerve-flow-shots.cjs <port/base> <outDir> <desktop|ipad|phone>      REGION: label of the region button (腹部)   VIEWS: JSON of two views
const {chromium}=require('playwright');const [port,out,mode]=process.argv.slice(2);require('fs').mkdirSync(out,{recursive:true});
const size={desktop:{width:1440,height:900},ipad:{width:1180,height:820},phone:{width:390,height:844}}[mode],phone=mode==='phone';let failed=0;const ok=(n,pass,info='')=>{if(!pass)failed++;console.log((pass?'PASS ':'FAIL ')+n+'  '+info);};
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await(await b.newContext({viewport:size,deviceScaleFactor:2,hasTouch:mode!=='desktop',isMobile:phone})).newPage();p.setDefaultTimeout(240000);
 const asked=[];p.on('request',r=>{if(/nerve-flow/.test(r.url()))asked.push(r.url());});p.on('pageerror',e=>{failed++;console.log('PAGEERR',e.message);});p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text().slice(0,400));});
 await p.goto(`http://127.0.0.1:${port}/?mjview=1`);await p.waitForFunction(()=>document.querySelector('.foxl-rail.foxl-done'),null,{timeout:420000});await p.waitForTimeout(3000);
 const panel=async()=>{if(phone&&!await p.locator('.layers-panel').isVisible()){await p.locator('.mobile-system-trigger').click();await p.waitForTimeout(600);}const m=p.locator('.more-toggle');if(await m.count()&&await m.getAttribute('aria-expanded')!=='true'){await m.click();await p.waitForTimeout(300);}},bar=p.locator('.flow-bar button'),shot=async n=>{await p.waitForTimeout(1500);await p.screenshot({path:`${out}/${mode}-n-${n}.png`});};
 await panel();await p.locator('.region-tabs-panel button',{hasText:process.env.REGION||'腹部'}).first().click();await p.waitForTimeout(2500);await panel();
 ok('four choices',await bar.count()===4);ok('nothing of the nerves read before',asked.length===0);await bar.nth(3).click();
 await p.waitForFunction(()=>window.__mjView.nerveFlow()?.on&&window.__mjView.flow()?.on);await p.waitForTimeout(4000);if(await p.locator('.flow-play').getAttribute('aria-label')==='暫停')await p.locator('.flow-play').click();
 const s=await p.evaluate(()=>window.__mjView.nerveFlow());ok('nerves drawn',s.triangles>0,`${s.triangles} triangles`);await p.evaluate(()=>window.__mjView.flowSeek(9));await shot('1-opened');ok('names',(await p.evaluate(()=>window.__mjView.nerveFlow().names))>0||phone);
 const near=async(n,at,dir,d)=>{await p.evaluate(([a,v,l])=>window.__mjView.look(a,v,l),[at,dir,d]);await shot(n);};
 const views=process.env.VIEWS?JSON.parse(process.env.VIEWS):[[[0,1.08,-.02],[0,0,1],.42],[[.03,1.12,-.02],[.3,0,1],.2]];/* region, then a close view: [at, direction, distance] */await near('2-region',...views[0]);await near('3-close',...views[1]);await p.evaluate(()=>window.__mjView.flowSeek(9.008));await shot('4-close-later');
 if(phone){await p.locator('.flow-icon').first().click();await shot('5-sheet');}
 const small=await p.evaluate(()=>[...document.querySelectorAll('.flow-bar button,.flow-panel button,.flow-panel select,.flow-panel label')].filter(e=>e.offsetParent).map(e=>[(e.textContent||'').slice(0,10),Math.round(e.getBoundingClientRect().height)]).filter(x=>x[1]<44));ok('at least 44 px',!small.length,JSON.stringify(small));
 if(phone)await p.locator('.flow-sheet .flow-kinds button').nth(1).click();else await bar.nth(1).click();await p.waitForTimeout(2500);ok('arteries again: no nerve signals',!(await p.evaluate(()=>window.__mjView.nerveFlow()))?.on);await shot('6-arteries');
 await b.close();console.log(failed?failed+' failed':'all passed');process.exit(failed?1:0);
})().catch(e=>{console.log('ERR',e.message);process.exit(1);});
