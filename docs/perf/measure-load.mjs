import {createRequire} from 'node:module';
const require=createRequire(process.cwd()+'/');
const {chromium}=require('playwright');
import fs from 'node:fs';
const [,,profile='none',viewport='desktop',warm='cold']=process.argv;
const PROFILES={none:null,wifi:{down:50e6/8,up:10e6/8,lat:20},mobile:{down:10e6/8,up:3e6/8,lat:80}};
const VIEWS={desktop:{viewport:{width:1440,height:900},deviceScaleFactor:1},phone:{viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true}};
const cpu=viewport==='phone'?4:1;
const url='http://127.0.0.1:4173/MJ_anatomy/';
const browser=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await browser.newContext(VIEWS[viewport]);
const page=await ctx.newPage();
const cdp=await ctx.newCDPSession(page);
await cdp.send('Network.enable');
const p=PROFILES[profile];
if(p)await cdp.send('Network.emulateNetworkConditions',{offline:false,downloadThroughput:p.down,uploadThroughput:p.up,latency:p.lat});
if(cpu>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpu});
const reqs=new Map();let t0=0;
cdp.on('Network.requestWillBeSent',e=>{if(!/\/models\/|\/assets\//.test(e.request.url))return;reqs.set(e.requestId,{url:e.request.url.replace(/^.*MJ_anatomy\//,''),start:(e.timestamp-t0)*1000});});
cdp.on('Network.responseReceived',e=>{const r=reqs.get(e.requestId);if(r){r.ttfb=(e.timestamp-t0)*1000;r.status=e.response.status;r.fromCache=e.response.fromDiskCache||e.response.fromServiceWorker;}});
cdp.on('Network.loadingFinished',e=>{const r=reqs.get(e.requestId);if(r){r.end=(e.timestamp-t0)*1000;r.bytes=e.encodedDataLength;}});
if(process.env.RAFHZ)await page.addInitScript(hz=>{const raf=window.requestAnimationFrame.bind(window);let last=0;window.requestAnimationFrame=cb=>raf(function f(t){if(t-last<1000/hz){raf(f);return;}last=t;cb(t);});},Number(process.env.RAFHZ));
await page.addInitScript(()=>{window.__long=[];try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.__long.push([Math.round(e.startTime),Math.round(e.duration)]);}).observe({type:'longtask',buffered:true});}catch{}});
const errs=[];page.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,160));});page.on('pageerror',e=>errs.push('pageerror '+String(e).slice(0,160)));
async function run(){return run0(false);}
async function run2(){return run0(true);}
async function run0(reload){
 reqs.clear();
 const timeline=[];const tStart=Date.now();
 const nav=reload?page.reload({waitUntil:'commit'}):page.goto(url,{waitUntil:'commit'});
 await nav;
 const t=await cdp.send('Runtime.evaluate',{expression:'performance.timeOrigin'});
 const perfNow=()=>page.evaluate(()=>performance.now());
 let firstCanvas=null,interactive=null,done=null,last=-1,firstPart=null;
 const limit=Date.now()+Number(process.env.LIMIT||(profile==='mobile'?420000:300000));
 while(Date.now()<limit){
  await new Promise(r=>setTimeout(r,250));
  const s=await page.evaluate(()=>{const b=document.querySelector('[data-testid=load-bar]');const c=document.querySelector('canvas');return{now:performance.now(),v:b?Number(b.getAttribute('aria-valuenow')):null,done:b?b.classList.contains('done'):null,canvas:!!c,busy:b?.textContent?.slice(0,40)};}).catch(()=>null);
  if(!s)continue;
  if(s.canvas&&firstCanvas===null)firstCanvas=s.now;
  if(s.v!==null&&s.v!==last){timeline.push([Math.round(s.now),s.v,s.busy]);last=s.v;}
  if(s.v>0&&firstPart===null)firstPart=s.now;
  if(s.v>=100&&s.done!==null){done=s.now;break;}
 }
 const long=await page.evaluate(()=>window.__long);
 const nav2=await page.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0];return{dcl:n.domContentLoadedEventEnd,load:n.loadEventEnd};});
 return{firstCanvas,firstPart,done,timeline,long,nav2};
}
// reqs timestamps relative: use first requestWillBeSent timestamp as t0
cdp.once('Network.requestWillBeSent',e=>{t0=e.timestamp;});
if(process.env.PROFILE){await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:2000});await cdp.send('Profiler.start');}
const r1=await run();
if(process.env.PROFILE){const {profile:pf}=await cdp.send('Profiler.stop');fs.writeFileSync(`./cpuprofile-${profile}-${viewport}.json`,JSON.stringify(pf));}
let r2=null,reqs1=null;
if(warm==='warm'){reqs1=[...reqs.values()];await new Promise(r=>setTimeout(r,3000));t0=0;cdp.once('Network.requestWillBeSent',e=>{t0=e.timestamp;});await page.evaluate(()=>{window.__long=[];});r2=await run2();}
const out={profile,viewport,cpu,warm2:r2&&{firstCanvas:r2.firstCanvas,firstPart:r2.firstPart,done:r2.done,timeline:r2.timeline,longTotal:r2.long.reduce((a,x)=>a+x[1],0)},reqs1,r1:{...r1,long:r1.long.filter(x=>x[1]>=100).slice(0,60),longTotal:r1.long.reduce((a,x)=>a+x[1],0),longCount:r1.long.length},reqs:[...reqs.values()].sort((a,b)=>a.start-b.start),errs:errs.slice(0,8)};
fs.writeFileSync(`./res-${profile}-${viewport}-${warm}${process.env.RAFHZ?'-raf'+process.env.RAFHZ:''}.json`,JSON.stringify(out,null,1));
console.log(JSON.stringify({profile,viewport,firstCanvas:r1.firstCanvas,firstPart:r1.firstPart,done:r1.done,longTotal:out.r1.longTotal,longCount:out.r1.longCount,nreq:out.reqs.length,errs:out.errs}));
await browser.close();
