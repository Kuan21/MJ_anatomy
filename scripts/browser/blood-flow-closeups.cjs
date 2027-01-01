// Close-up GIF frames of the blood-flow animation: the real page, playing only the vessels of one view (the region file is served without the others), with their names written on the frames.
// usage: BASE=/MJ_anatomy/ node blood-flow-closeups.cjs <port> <outDir> <views.json> [view id …]     env: FRAMES (120; 0 = one picture), LOAD_MAX (ms to wait for the whole body), SKIP
//   views.json: [{id, vessels: [names], at: [x,y,z], dir: [x,y,z], distance, labels: {name: "中文 English" or {text, at}}, start?: metres, end?: metres, sex?: 'male' or 'female' (its vessels are hidden in the neutral view)}]
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const [port,out,file,...only]=process.argv.slice(2),views=JSON.parse(fs.readFileSync(file)).filter(v=>!only.length||only.includes(v.id)),FRAMES=+(process.env.FRAMES??120),SIZE={width:960,height:680},base=process.env.BASE||'/';
/** the region with only these vessels: same lines, same directions; what is left out is neither drawn nor played */
function part(net,names){const lost=names.filter(n=>!net.vessels.some(v=>v.name===n));if(lost.length)throw new Error('no such vessel: '+lost.join(', '));
 const keep=net.vessels.map(v=>names.includes(v.name)),total=net.edges.length/2,edges=[];let open=0;for(let e=0;e<total;e++){const a=net.edges[e*2],b=net.edges[e*2+1];if(keep[net.owner[a]]&&keep[net.owner[b]]){edges.push(a,b);if(e>=total-net.open)open++;}}
 return {...net,edges,open,vessels:net.vessels.map((v,i)=>keep[i]?v:{...v,parts:[],through:undefined}),gaps:net.gaps.filter(g=>names.includes(g.from)&&names.includes(g.to))};}
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await(await b.newContext({viewport:SIZE,deviceScaleFactor:1})).newPage();p.setDefaultTimeout(240000);p.on('pageerror',e=>console.log('PAGEERR',e.message));
 let now=null;await p.route(/models\/blood-flow\/(?!index)/,async r=>{const whole=await(await r.fetch()).json();await r.fulfill({json:part(whole,now.vessels)});});
 if(process.env.SKIP)await p.route(new RegExp(process.env.SKIP),r=>r.abort());
 await p.goto(`http://127.0.0.1:${port}${base}?mjview=1`);await p.waitForFunction(()=>window.__mjView);await p.waitForFunction(()=>document.querySelector('.foxl-rail.foxl-done'),null,{timeout:+(process.env.LOAD_MAX||420000)});await p.waitForTimeout(3000);/* every package is in: a picture of a half loaded body lacks vessels */
 for(const v of views){
  now=v;const dir=path.join(out,v.id);fs.mkdirSync(dir,{recursive:true});const on=p.locator('.flow-bar button[aria-pressed=true]');if(await on.count()){await on.click();await p.waitForFunction(()=>!window.__mjView.flow()?.on);}
  if(v.sex){const press=q=>p.evaluate(q=>{const e=document.querySelector(q);if(!e)throw new Error('not found: '+q);if(e.getAttribute('aria-expanded')!=='true')e.click();},q);await press('.organ-expand');await p.waitForTimeout(500);await press('[aria-label$="Reproductive"].row-arrow');await p.waitForTimeout(500);await p.evaluate(k=>[...document.querySelectorAll('[aria-label="生殖系統性別"] button')][k].click(),v.sex==='male'?1:2);await p.waitForTimeout(2000);}
  if(!await p.locator('.flow-bar').count()){await p.locator('.region-tabs-panel button',{hasText:process.env.REGION||'腹部'}).first().click();await p.waitForTimeout(2500);}
  {const m=p.locator('.more-toggle');if(await m.count()&&await m.getAttribute('aria-expanded')!=='true'){await m.click();await p.waitForTimeout(300);}}
  await p.locator('.flow-bar button').first().click();await p.waitForFunction(()=>window.__mjView.flow()?.on);await p.locator('.flow-play').click();await p.waitForTimeout(4000);
  const l=Math.hypot(...v.dir),d=v.dir.map(x=>x/l);await p.evaluate(([a,d,l])=>window.__mjView.look(a,d,l),[v.at,d,v.distance]);await p.waitForTimeout(1500);
  const s=await p.evaluate(()=>window.__mjView.flow());console.log(v.id,s.vessels.length,'vessels',s.length.toFixed(3),'m',s.vessels.join(', '));
  // only the picture: the panels are laid over the canvas
  await p.evaluate(()=>{if(document.getElementById('closeup'))return;const c=[...document.querySelectorAll('canvas')].sort((a,b)=>b.width-a.width)[0],t=document.createElement('style');t.id='closeup';t.textContent='body *{visibility:hidden!important}canvas.closeup,.closeup-label,.closeup-label *{visibility:visible!important}';c.classList.add('closeup');document.head.append(t);});
  const labels=Object.entries(v.labels).map(([name,x])=>({name,...(typeof x==='string'?{text:x}:x)}));
  await p.evaluate(({labels,at,d,distance})=>{document.querySelectorAll('.closeup-label').forEach(e=>e.remove());const c=document.querySelector('canvas.closeup').getBoundingClientRect(),f=1/Math.tan(17*Math.PI/180),cam=at.map((x,k)=>x+d[k]*distance);
   const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,x,k)=>s+x*b[k],0),n=a=>{const l=Math.hypot(...a);return a.map(x=>x/l);},right=n(cross([0,1,0],d)),up=cross(d,right);
   for(const l of labels){const q=l.at.map((x,k)=>x-cam[k]),z=-dot(q,d),x=c.left+c.width/2+dot(q,right)/z*f*c.height/2,y=c.top+c.height/2-dot(q,up)/z*f*c.height/2,[ox,oy]=l.off||[40,-20],e=document.createElement('div');e.className='closeup-label';
    const w=Math.hypot(ox,oy),line=document.createElement('i');line.style.cssText=`position:absolute;left:${x}px;top:${y}px;width:${w}px;height:1.5px;background:#23405e;transform-origin:0 50%;transform:rotate(${Math.atan2(oy,ox)}rad)`;
    const t=document.createElement('span');t.innerText=l.text;t.style.cssText=`position:absolute;left:${x+ox}px;top:${y+oy}px;transform:translate(${ox<0?'-100%':'0'},-50%);font:600 14px/1.25 "Noto Sans TC","Noto Sans CJK TC",sans-serif;color:#13263a;background:#ffffffe6;border:1px solid #9fb4c8;border-radius:5px;padding:2px 6px;white-space:pre`;
    e.style.cssText='position:fixed;inset:0;z-index:99999;pointer-events:none';e.append(line,t);document.body.append(e);}},{labels,at:v.at,d,distance:v.distance});
  const from=v.start??0,to=v.end??s.length+.06;
  for(let i=0;i<Math.max(1,FRAMES);i++){await p.evaluate(m=>window.__mjView.flowSeek(m),FRAMES?from+(to-from)*(i+1)/FRAMES:to);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await p.screenshot({path:`${dir}/f${String(i).padStart(3,'0')}.png`});}
  await p.evaluate(()=>{document.getElementById('closeup').remove();document.querySelectorAll('.closeup-label').forEach(e=>e.remove());});
 }
 await b.close();
})().catch(e=>{console.log('ERR',e.message);process.exit(1);});
