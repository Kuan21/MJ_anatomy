const {chromium}=require('playwright');
const base=process.argv[2]||'https://kuan21.github.io/MJ_anatomy/';
const routes=(process.argv[3]||'#/learn,#/quiz,#/exam,#/zoom,#/review,#/records,').split(',');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const all=new Map();
 for(const spec of routes){const [r,state]=spec.split('@');
  const ctx=await b.newContext({viewport:{width:1280,height:800}});const p=await ctx.newPage();
  const dataBase=process.argv[4]; // optional: read the model and data files of a built site from here (the home page needs them for the system list)
  await p.route('**/models/**',async route=>{if(!dataBase)return route.fulfill({status:404,body:''});const u=new URL(route.request().url());const resp=await fetch(dataBase+'models/'+u.pathname.split('/models/')[1]);route.fulfill({status:resp.status,headers:{'content-type':resp.headers.get('content-type')||'application/octet-stream','content-encoding':resp.headers.get('content-encoding')||''},body:Buffer.from(await resp.arrayBuffer())});}).catch(()=>{});
  await p.goto(base+r,{waitUntil:'domcontentloaded'});await p.waitForTimeout(r===''?9000:5000);
  // states of the main screen (route@state): 'select' = a structure picked from the search (inspector card, selection toolbar), 'organs' = the Organs row opened in the left panel
  if(state==='select'){await p.locator('button[aria-label="搜尋構造"]').first().click();await p.waitForTimeout(800);await p.locator('input[placeholder*=femur]').first().fill('Femur');await p.waitForTimeout(1500);await p.locator('.search-result-name').first().click();await p.waitForTimeout(3000);}
  if(state==='organs'){await p.locator('.organ-parent button').first().click().catch(()=>{});await p.waitForTimeout(1200);}
  const res=await p.evaluate(()=>{
   const parse=c=>{const m=c.match(/rgba?\(([^)]+)\)/);if(!m)return null;const v=m[1].split(/[ ,\/]+/).map(Number);return {r:v[0],g:v[1],b:v[2],a:v[3]===undefined?1:v[3]};};
   const lum=({r,g,b})=>{const f=x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
   const over=(top,bot)=>({r:top.r*top.a+bot.r*(1-top.a),g:top.g*top.a+bot.g*(1-top.a),b:top.b*top.a+bot.b*(1-top.a),a:1});
   const bgOf=el=>{const stack=[];for(let e=el;e;e=e.parentElement){const cs=getComputedStyle(e);const c=parse(cs.backgroundColor);if(c&&c.a>0)stack.push(c);if(c&&c.a>=.99)break;}let acc={r:255,g:255,b:255,a:1};for(let i=stack.length-1;i>=0;i--)acc=over(stack[i],acc);return acc;};
   const out=[];const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
   let n;while(n=walker.nextNode()){const t=n.textContent.trim();if(!t)continue;const el=n.parentElement;if(!el)continue;const cs=getComputedStyle(el);if(cs.visibility==='hidden'||cs.display==='none'||parseFloat(cs.opacity)===0)continue;const rect=el.getBoundingClientRect();if(rect.width<2||rect.height<2)continue;
    let fg=parse(cs.color);let op=1;for(let e=el;e;e=e.parentElement){op*=parseFloat(getComputedStyle(e).opacity)||1;}
    const bg=bgOf(el);if(!fg)continue;const f=over({...fg,a:fg.a*op},bg);const L1=lum(f),L2=lum(bg);const ratio=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);
    const size=parseFloat(cs.fontSize),weight=parseInt(cs.fontWeight);const large=size>=24||(size>=18.66&&weight>=700);
    if(ratio<(large?3:4.5))out.push({ratio:+ratio.toFixed(2),size,fg:`rgb(${f.r|0},${f.g|0},${f.b|0})`,bg:`rgb(${bg.r|0},${bg.g|0},${bg.b|0})`,cls:(el.className&&el.className.toString?el.className.toString():'')+'|'+el.tagName,text:t.slice(0,24)});}
   return out;});
  for(const x of res){const k=[x.fg,x.bg,x.size,x.cls].join('|');const o=all.get(k)||{...x,n:0,routes:new Set()};o.n++;o.routes.add((r||'home')+(state?'@'+state:''));all.set(k,o);}
  await ctx.close();
 }
 await b.close();
 const list=[...all.values()].sort((a,b)=>a.ratio-b.ratio);
 console.log('failing combos',list.length);
 for(const x of list.slice(0,45))console.log(x.ratio,x.size+'px',x.fg,'on',x.bg,'·',x.cls.slice(0,50),'·',x.text,'·',x.n,[...x.routes].join(','));
})();
