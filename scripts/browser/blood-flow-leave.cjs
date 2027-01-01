// Leaving the blood flow by choosing another region: the same clicks once without and then with the flow; the switches of the panel and the picture must be the same.
// usage: node blood-flow-leave.cjs <port/base> <outDir> <desktop|ipad|phone>   (production build + `vite preview`)
const {chromium}=require('playwright');const fs=require('fs');const [port,out,mode]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const SIZE={desktop:{width:1440,height:900},ipad:{width:1180,height:820},phone:{width:390,height:844}}[mode],phone=mode==='phone';
let failed=0;const ok=(name,pass,info='')=>{if(!pass)failed++;console.log((pass?'PASS ':'FAIL ')+name+(info?'  '+info:''));};
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),ctx=await b.newContext({viewport:SIZE,deviceScaleFactor:phone?2:1,hasTouch:mode!=='desktop',isMobile:phone}),p=await ctx.newPage();p.setDefaultTimeout(240000);
 let touring=true;p.on('pageerror',e=>{if(!touring){console.log('page error on the way to the quiz (also without the flow):',e.message);return;}failed++;if(failed<5)console.log('PAGEERR',e.stack);});
 await p.goto(`http://127.0.0.1:${port.replace(/\/$/,'')}/?mjview=1`);await p.waitForFunction(()=>window.__mjView);await p.waitForFunction(()=>document.querySelector('.foxl-rail.foxl-done'),null,{timeout:600000});await p.waitForTimeout(3000);
 const panel=async()=>{if(phone&&!await p.locator('.layers-panel').isVisible()){await p.locator('.mobile-system-trigger').click();await p.waitForTimeout(600);}};
 const more=async()=>{const m=p.locator('.more-toggle');if(await m.count()&&await m.getAttribute('aria-expanded')!=='true'){await m.click();await p.waitForTimeout(400);}};
 const close=async()=>{if(phone&&await p.locator('.layers-panel').isVisible()){await p.locator('.mobile-system-trigger').click();await p.waitForTimeout(600);}};
 const go=async r=>{await panel();await p.locator('.region-tabs-panel button',{hasText:r}).first().click();await p.waitForTimeout(3500);};
 // the switches, with the ones folded away, and which flow choice is pressed
 const switches=async()=>{await panel();await more();return p.evaluate(()=>[...document.querySelectorAll('.layers-panel [role=switch]')].map(e=>`${e.getAttribute('aria-label')||e.closest('.system-row')?.textContent}:${e.getAttribute('aria-checked')}`).join('\n')+'\nflow pressed:'+document.querySelectorAll('.flow-bar button[aria-pressed=true]').length);};
 const pixels=async(x,y)=>p.evaluate(async([x,y])=>{const px=async s=>{const i=new Image();i.src='data:image/png;base64,'+s;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);return g.getImageData(0,0,c.width,c.height).data;},a=await px(x),b=await px(y);let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>30)n++;return n;},[x,y]);
 const tour=async(name,choice)=>{
  const seen={};await go('全身');await go('頭頸');
  if(choice!==undefined){await more();await p.locator('.flow-bar button').nth(choice).click();await p.waitForFunction(()=>window.__mjView.flow()?.on);await p.waitForTimeout(8000);await p.screenshot({path:`${out}/${mode}-${name}-playing.png`});}
  for(const r of ['腹部','上肢','全身']){await go(r);await close();await p.waitForTimeout(2500);await p.screenshot({path:`${out}/${mode}-${name}-${r}.png`});/* the model beside the panel: which part of the panel is unfolded is no matter */const pic=await p.screenshot(phone?{}:{clip:{x:330,y:0,width:SIZE.width-330,height:SIZE.height}});seen[r]={pic:pic.toString('base64'),flow:!!(await p.evaluate(()=>window.__mjView.flow()?.on)),sw:await switches()};await close();}
  return seen;
 };
 const plain=await tour('plain');
 for(const [name,choice] of [['overview',0],['nerves',3]]){
  const t=await tour(name,choice);
  for(const r of Object.keys(plain)){const same=t[r].sw===plain[r].sw;ok(`${name} → ${r}: flow ended, switches as without the flow`,!t[r].flow&&same,same?'':`\n${t[r].sw}\n--- without:\n${plain[r].sw}`);const n=await pixels(t[r].pic,plain[r].pic);ok(`${name} → ${r}: same picture`,n<200,`${n} pixels differ`);}
 }
 // the quiz and back while it plays: either it still plays with its button pressed, or it has ended and the switches are as before
 await go('頭頸');const before=await switches();await p.locator('.flow-bar button').nth(0).click();await p.waitForFunction(()=>window.__mjView.flow()?.on);await p.waitForTimeout(3000);
 touring=false;await p.evaluate(()=>{location.hash='#/quiz';});await p.waitForTimeout(4000);await p.goBack();await p.waitForFunction(()=>window.__mjView&&document.querySelector('.foxl-rail.foxl-done,.layers-panel,.mobile-system-trigger'),null,{timeout:600000});await p.waitForTimeout(5000);
 const on=await p.evaluate(()=>!!window.__mjView.flow?.()?.on);console.log('after the quiz, flow on:',on);
 if(on){if(phone)await p.locator('.flow-icon').last().click();else await p.locator('.flow-bar button[aria-pressed=true]').click();await p.waitForTimeout(2500);const after=await switches();ok('quiz and back, then off: switches as before',after===before,after===before?'':after+'\n---\n'+before);}
 else{const after=await switches();ok('quiz and back: no switch left off by the flow',!/(Muscles|muscular|Veins)[^\n]*:false/i.test(after),after);}
 await b.close();console.log(failed?`${failed} failed`:'all passed');process.exit(failed?1:0);
})().catch(e=>{console.log('ERR',e.message);process.exit(1);});
