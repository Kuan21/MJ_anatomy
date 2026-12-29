// Production-build screenshots of the lower-limb veins: bones + veins, then bones + veins + muscles, at rest and with the hip and knee sliders of the page at their limits.
// usage: node leg-vein-shots.cjs <port> <outDir> <tag> [device=desktop|ipad] [side=right]   (needs `vite preview` of a production build; loading takes about 2 minutes in software GL)
// ipad uses Playwright's 'iPad Pro 11' (portrait) and takes a shorter set; desktop is 1500x950 at deviceScaleFactor 2.
const {chromium,devices}=require('playwright');const fs=require('fs');
const [port='5731',out='/tmp/legvshots',tag='after',device='desktop',side='right']=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const sx=side==='right'?-1:1,ipad=device==='ipad';
const V=(name,target,dir,d)=>({name,target,dir,d});
const VIEWS={
 front:V('front',[sx*.08,.42,0],[0,0,1],1.5),medial:V('medial',[sx*.08,.47,0],[-sx,0,0],1.65),back:V('back',[sx*.08,.42,0],[0,0,-1],1.5),
 groin:V('groin',[sx*.075,.83,.04],[0,0,1],.55),groinOblique:V('groin-oblique',[sx*.075,.8,.04],[-sx*.6,.1,1],.45),
 kneeBack:V('knee-back',[sx*.075,.41,-.03],[0,0,-1],.45),kneeMedial:V('knee-medial',[sx*.07,.41,-.01],[-sx,0,0],.5),
 foot:V('foot-dorsum',[sx*.09,.03,.06],[0,.8,.6],.4),footMedial:V('foot-medial',[sx*.085,.035,.06],[-sx,.35,.25],.2),ankleMedial:V('ankle-medial',[sx*.07,.07,0],[-sx,.05,0],.35),
 lateral:V('lateral',[sx*.08,.5,.1],[sx,0,0],1.4),
 // the superficial epigastric vein where it joins the great saphenous vein below the inguinal ligament: front and from medially, close
 sevFront:V('sev-front',[sx*.04,.88,.04],[0,.1,1],.2),sevMedial:V('sev-medial',[sx*.04,.88,.04],[-sx*.7,.15,.7],.2),
 // motion mode: the posed limb sits where the page puts it (hip near y 0.99, knee near y 0.41 when the thigh hangs)
 poseHipLat:V('lateral',[sx*.08,1.0,.42],[sx,0,0],1.9),poseGroinMed:V('groin-medial',[sx*.08,.98,.08],[-sx,.15,.25],.6),
 poseKneeMed:V('knee-medial',[sx*.075,.53,-.08],[-sx,0,0],.6),poseKneeBack:V('knee-back',[sx*.075,.53,-.08],[0,.3,-1],.6),
 poseHipKneeLat:V('lateral',[sx*.08,.8,.15],[sx,0,0],1.6),poseExtLat:V('lateral',[sx*.08,.55,0],[sx,0,0],1.9)};
const SETS=ipad?{
 veins:['front','medial','groin'],muscles:['front','groin'],
 poses:[['hip-flexion-limit',{'髖屈曲':'max'},['poseHipLat']],['knee-flexion-limit',{'膝屈曲':'max'},['poseKneeMed']]]}:{
 veins:['front','medial','back','groin','groinOblique','kneeBack','foot','ankleMedial'],muscles:['front','medial','back','groin'],
 poses:[['hip-flexion-limit',{'髖屈曲':'max'},['poseHipLat','poseGroinMed']],['knee-flexion-limit',{'膝屈曲':'max'},['poseKneeMed','poseKneeBack']],['hip-and-knee-limit',{'髖屈曲':'max','膝屈曲':'max'},['poseHipKneeLat']],['hip-extension-limit',{'髖屈曲':'min'},['poseExtLat']]]};
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await b.newContext(ipad?{...devices['iPad Pro 11']}:{viewport:{width:1500,height:950},deviceScaleFactor:2});
 const p=await ctx.newPage();p.setDefaultTimeout(300000);p.on('pageerror',e=>console.log('PAGEERR',e.message));
 await p.goto(`http://127.0.0.1:${port}/?mjview=1`);await p.waitForSelector('.system-list',{timeout:300000});await p.waitForTimeout(20000);
 // wait until every package has streamed in (the load bar disappears or reports 100)
 await p.waitForFunction(()=>{const b=document.querySelector('[data-testid=load-bar]');return !b||+(b.getAttribute('aria-valuenow')||100)>=100;},null,{timeout:900000}).catch(()=>console.log('load bar still present'));
 await p.waitForTimeout(+(process.env.LOAD_WAIT||20000));
 const row=t=>p.locator('.system-row',{hasText:t}).first();
 await p.getByRole('button',{name:'下肢',exact:true}).first().click({timeout:20000});await p.waitForTimeout(3000);
 await row('Skeleton').locator('.system-solo').click();await p.waitForTimeout(1500);
 await row('Veins').locator('[role=switch]').click();await p.waitForTimeout(4000);
 if(process.env.PROBE){console.log('camera',JSON.stringify(await p.evaluate(()=>window.__mjView.camera())));await p.screenshot({path:`${out}/probe-${device}.png`});await b.close();return;}
 const shoot=async(set,names)=>{for(const n of names){const v=VIEWS[n];
   await p.evaluate(([t,d,r])=>window.__mjView.look(t,d,r),[v.target,v.dir,v.d]);await p.waitForTimeout(5000);
   const name=`${tag}-${device}-${side}-${set}-${v.name}.png`;await p.screenshot({path:`${out}/${name}`});console.log('shot',name);}};
 // ONLY=view,view: just these views, veins alone and with the muscles (a close-up asked for in review)
 if(process.env.ONLY){const only=process.env.ONLY.split(',');await shoot('veins',only);await row('Muscles').locator('[role=switch]').click();await p.waitForTimeout(6000);await shoot('muscles',only);await b.close();return;}
 if(!process.env.POSES_ONLY){await shoot('veins',SETS.veins);
 await row('Muscles').locator('[role=switch]').click();await p.waitForTimeout(6000);
 await shoot('muscles',SETS.muscles);
 await row('Muscles').locator('[role=switch]').click();await p.waitForTimeout(3000);}
 // motion: open the joint workspace, enable motion and pick the side, then drive the sliders the way a user would
 const det=p.locator('details.joint-workspace');if(!(await det.evaluate(d=>d.open)))await det.locator('summary').first().click();await p.waitForTimeout(1000);
 await p.locator('.motion-enable-toggle input').check({timeout:20000});await p.waitForTimeout(1500);
 await p.getByRole('button',{name:side==='right'?/Right/:/Left/}).first().click({timeout:20000});await p.waitForTimeout(2500);
 const setAngle=async(label,v)=>p.evaluate(([l,v])=>{const i=[...document.querySelectorAll('input[type=range]')].find(x=>(x.getAttribute('aria-label')||'').includes(l));if(!i)throw new Error('no slider '+l);
   const val=v==='max'?i.max:v==='min'?i.min:String(v);const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(i,val);i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));return val;},[label,v]);
 for(const [pose,angles,names] of SETS.poses){
  await p.getByRole('button',{name:'復位'}).first().click().catch(()=>{});await p.waitForTimeout(1500);
  const got={};for(const [l,v] of Object.entries(angles))got[l]=await setAngle(l,v);console.log('pose',pose,JSON.stringify(got));
  await p.waitForTimeout(6000);
  if(process.env.PROBE_POSE){console.log('cam',JSON.stringify(await p.evaluate(()=>window.__mjView.camera())));
   for(const [k,[tg,dr,d]] of Object.entries(JSON.parse(process.env.LOOKS||'{}'))){await p.evaluate(([t,d,r])=>window.__mjView.look(t,d,r),[tg,dr,d]);await p.waitForTimeout(4000);await p.screenshot({path:`${out}/probe-${pose}-${k}.png`,scale:'css'});}
   continue;}
  await shoot(pose,names);
 }
 await b.close();
})().catch(e=>{console.log('FAIL',e.message.slice(0,400));process.exit(1);});
