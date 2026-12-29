// The two brain-name rules of app/scene.tsx (the parts hidden while the skull is drawn, and the old brain parenchyma hidden once the brain model has loaded) match names such as "lobe", "ventricle", "caudate",
// "cortex" and "cerebral". A name alone must never hide a part: this test applies both rules, as written in scene.tsx, to every part of the atlas and checks that
//  - no part outside the cranial cavity is hidden (heart ventricles, papillary muscles, caudate lobe of the liver, thymus, lung lobes, hepatic and portal lobe branches …),
//  - no artery or vein is taken for old brain parenchyma (the cerebral and cerebellar arteries stay on screen once the brain model has loaded),
//  - the old brain parenchyma itself is still replaced (at least 50 nervous parts).
import assert from 'node:assert/strict';
import fs from 'node:fs';
const scene=fs.readFileSync(new URL('../app/scene.tsx',import.meta.url),'utf8');
const grab=name=>{const m=scene.match(new RegExp(`const ${name}=(\\/.*?\\/i);`));assert.ok(m,`${name} not found in scene.tsx`);return eval(m[1]);};
const intracranial=grab('intracranial'),legacy=grab('legacyBrainParenchyma');
const box=scene.match(/const inCranium=cy>([\d.]+)&&Math\.abs\(cx\)<([\d.]+)&&Math\.abs\(cz\)<([\d.]+);/);
assert.ok(box,'the cranial-cavity condition (inCranium) is missing in scene.tsx');
assert.ok(/const replacedBrain=brainLoaded&&inCranium&&\(\(legacyBrainParenchyma\.test\(p\.name\)&&p\.system!=='arterial'&&p\.system!=='venous'\)\|\|intracranialLegacy\);/.test(scene),'replacedBrain must need the cranial cavity and leave the vessels alone');
assert.ok(/if\(cranialVaultVisible&&inCranium&&intracranial\.test\(p\.name\)\)return false;/.test(scene)&&/!cranialVaultVisible\|\|!inCranium\|\|!intracranial\.test\(p\.name\)/.test(scene),'the skull rule must need the cranial cavity');
const [y0,x0,z0]=box.slice(1).map(Number);
const file=new URL('../public/models/atlas.json',import.meta.url);
if(!fs.existsSync(file)){console.log('Brain-name scope: atlas not generated yet, rule shape checked only.');process.exit(0);}
const parts=JSON.parse(fs.readFileSync(file,'utf8')).parts;
let parenchyma=0,vessels=0;const wrong=[];
for(const p of parts){
 const c=[0,1,2].map(k=>(p.bounds[0][k]+p.bounds[1][k])/2),inCranium=c[1]>y0&&Math.abs(c[0])<x0&&Math.abs(c[2])<z0;
 const named=legacy.test(p.name)||intracranial.test(p.name);
 if(named&&!inCranium)continue;   // kept on screen by the cranial-cavity condition
 if(named&&inCranium){
  if(/^(?:heart|lung|liver|thymus|kidney)/i.test(p.name)||/ventricle of heart|papillary|of liver|of thymus|of lung|hepatic|portal/i.test(p.name))wrong.push(p.name);
  if(legacy.test(p.name)&&(p.system==='arterial'||p.system==='venous'))vessels++;else if(p.system==='nervous'&&legacy.test(p.name))parenchyma++;
 }
}
// every part named like the brain but outside the box was hidden before this rule; none of them is a brain part (their middles lie at least 18 cm below the lowest brain part)
const outside=parts.filter(p=>(legacy.test(p.name)||intracranial.test(p.name))&&!(([0,1,2].map(k=>(p.bounds[0][k]+p.bounds[1][k])/2))[1]>y0)).filter(p=>p.system==='nervous'&&/cerebr|cerebell|brain|gyrus|thalam|pons|midbrain/i.test(p.name));
assert.deepEqual(outside.map(p=>p.name),[],'a brain part lies below the cranial box: the box is too small');
assert.deepEqual(wrong,[],'a part of the trunk lies in the cranial box');
assert.ok(parenchyma>=50,`only ${parenchyma} old brain parts are replaced by the brain model`);
console.log(`Brain-name scope OK: ${parenchyma} old brain parts replaced, ${vessels} cerebral vessels kept on screen, parts named like the brain outside the cranial cavity are never hidden.`);
