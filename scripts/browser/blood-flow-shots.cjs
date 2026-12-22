// Screenshots and GIF frames of the blood-flow animation. Production build + `vite preview`; software GL is slow, so the flow is paused and moved on by hand (?mjview=1) for even GIF frames.
// usage: node blood-flow-shots.cjs <port> <outDir> <desktop|ipad|gif|off> <x,y,z> <dx,dy,dz> <distance> [dataDir]
//   dataDir: serve index.json and region files from this folder instead of the build (to try data that is not shipped). `off`: no data → no switch may be shown.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const [port,out,mode,at,dir,dist,dataDir]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const SIZE={desktop:{width:1440,height:900},ipad:{width:1180,height:820},gif:{width:960,height:680},off:{width:1440,height:900}}[mode],num=s=>s.split(',').map(Number),FRAMES=+(process.env.FRAMES||60);
let failed=0;const ok=(name,pass,info='')=>{if(!pass)failed++;console.log((pass?'PASS ':'FAIL ')+name+(info?'  '+info:''));};
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await b.newContext({viewport:SIZE,deviceScaleFactor:mode==='gif'?1:2,hasTouch:mode==='ipad'}),p=await ctx.newPage();p.setDefaultTimeout(240000);
 const asked=[];p.on('request',r=>{if(/overlay-|blood-flow/.test(r.url()))asked.push(r.url().split('/').pop());});p.on('pageerror',e=>{failed++;console.log('PAGEERR',e.message);});p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text().slice(0,300));});
 if(dataDir)await p.route(/models\/blood-flow\//,r=>{const f=path.join(dataDir,path.basename(new URL(r.request().url()).pathname));return fs.existsSync(f)?r.fulfill({path:f,contentType:'application/json'}):r.fulfill({status:404});});
 if(process.env.SKIP)await p.route(new RegExp(process.env.SKIP),r=>r.abort());   // leave out packages that are not needed (a quick look only)
 const t0=Date.now();await p.goto(`http://127.0.0.1:${port}/?mjview=1`);await p.waitForFunction(()=>window.__mjView);
 await p.waitForFunction(()=>!document.querySelector('.loading-panel,.load-progress,[role=progressbar]'),null,{timeout:+(process.env.LOAD_MAX||60000)}).catch(()=>console.log('progress still shown'));await p.waitForTimeout(+(process.env.LOAD_WAIT||25000));console.log('loaded s',(Date.now()-t0)/1000);
 const look=()=>p.evaluate(([a,d,l])=>window.__mjView.look(a,d,l),[num(at),num(dir),+dist]),stats=()=>p.evaluate(()=>window.__mjView.flow()),shot=async n=>{await p.waitForTimeout(1500);await p.screenshot({path:`${out}/${n}.png`});};
 await look();await shot(`${mode}-before`);
 const sw=p.locator('.flow-switch input');
 if(mode==='off'){ok('no data: no switch',await sw.count()===0);ok('no data: no overlay code asked for',!asked.some(u=>/overlay/.test(u)),asked.join(' '));await b.close();process.exit(failed?1:0);}
 ok('switch is there and off',await sw.count()===1&&!(await sw.isChecked()));ok('off: only the region list was read',asked.join()==='index.json',asked.join(' '));
 await sw.click();await p.waitForFunction(()=>window.__mjView.flow()?.on);await look();const s=await stats();ok('on: flow drawn',s.triangles>0,`${s.triangles} triangles, ${s.vessels.length} vessels, ${s.length.toFixed(3)} m`);
 await p.waitForTimeout(1500);ok('it moves by itself',(await stats()).run>s.run);
 await p.locator('.flow-play').click();await p.waitForTimeout(500);const stop=(await stats()).run;await p.waitForTimeout(1200);ok('pause holds it',(await stats()).run===stop);
 const seek=async m=>{await p.evaluate(m=>window.__mjView.flowSeek(m),m);};
 if(mode==='gif'){const total=s.length+.03;for(let i=0;i<FRAMES;i++){await seek(total*(i+1)/FRAMES);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await p.screenshot({path:`${out}/f${String(i).padStart(3,'0')}.png`});}}
 else{
  await seek(s.length*.35);await shot(`${mode}-1-start`);await seek(s.length+.05);await shot(`${mode}-2-all`);
  await p.locator('.flow-kinds button').nth(1).click();await p.waitForTimeout(2500);await look();await seek(s.length+.05);const a=await stats();await shot(`${mode}-3-arteries`);
  await p.locator('.flow-kinds button').nth(2).click();await p.waitForTimeout(2500);await look();await seek(s.length+.05);const v=await stats();await shot(`${mode}-4-veins`);ok('arteries only / veins only',!a.vessels.some(n=>/vein|cava/i.test(n))&&!v.vessels.some(n=>/arter|aorta/i.test(n)),`${a.vessels.length} + ${v.vessels.length}`);
  await p.locator('.flow-kinds button').nth(0).click();await p.waitForTimeout(1500);const from=process.env.START;if(from){await p.locator('.flow-pick select').last().selectOption(from);await p.waitForTimeout(2000);await p.locator('.flow-play').click();const one=await stats();await look();await seek(one.length+.05);await shot(`${mode}-5-one`);ok('one vessel',one.vessels.includes(from)&&one.vessels.length<s.vessels.length,one.vessels.join(', '));}
  await sw.click();await p.waitForTimeout(2500);ok('off again: nothing left in the scene',!(await stats()).on);await look();await shot(`${mode}-6-off`);
 }
 await b.close();console.log(failed?`${failed} failed`:'all passed');process.exit(failed?1:0);
})().catch(e=>{console.log('ERR',e.message);process.exit(1);});
