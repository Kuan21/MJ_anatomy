// usage: node mode-nav-phone.cjs <port> <outDir>: every study page at 390, 360 and iPad portrait: the page never scrolls sideways and the current tab is on screen.
const {chromium,devices}=require('playwright');const fs=require('fs');const [port,out]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const sizes={phone390:{viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true},phone360:{viewport:{width:360,height:740},deviceScaleFactor:2,hasTouch:true,isMobile:true},ipad:{viewport:{width:820,height:1180},deviceScaleFactor:2,hasTouch:true}};
const pages={learn:'#/learn',quiz:'#/quiz',exam:'#/exam',review:'#/review',records:'#/records',zoom:'#/zoom'};
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});let bad=0;
for(const [sn,opt] of Object.entries(sizes)){const ctx=await b.newContext(opt);const p=await ctx.newPage();await p.route('**/models/**',r=>r.abort());
 for(const [pn,hash] of Object.entries(pages)){await p.goto(`http://127.0.0.1:${port}/${hash}`,{waitUntil:'domcontentloaded'});await p.waitForSelector('.mode-nav',{timeout:30000});await p.waitForTimeout(900);
  const r=await p.evaluate(()=>{const d=document.documentElement,nav=document.querySelector('.mode-nav'),cur=nav.querySelector('[aria-current=page]'),vw=innerWidth,cr=cur?cur.getBoundingClientRect():null,nr=nav.getBoundingClientRect();return {doc:d.scrollWidth,body:document.body.scrollWidth,vw,navScroll:nav.scrollWidth,navClient:nav.clientWidth,cur:cur?cur.textContent:null,curLeft:cr&&Math.round(cr.left),curRight:cr&&Math.round(cr.right),navLeft:Math.round(nr.left),navRight:Math.round(nr.right)};});
  const okDoc=r.doc<=r.vw&&r.body<=r.vw,okCur=r.cur&&r.curLeft>=r.navLeft-1&&r.curRight<=r.navRight+1;if(!okDoc||!okCur)bad++;
  console.log(`${okDoc&&okCur?'PASS':'FAIL'} ${sn} ${pn}`,JSON.stringify(r));await p.screenshot({path:`${out}/${sn}-${pn}.png`,clip:{x:0,y:0,width:opt.viewport.width,height:110}});}
 await ctx.close();}
await b.close();process.exit(bad?1:0);})();
