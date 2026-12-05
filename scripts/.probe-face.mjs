import {loadWorld} from './lib/paokao-world.mjs';
import {makeUtil} from './lib/paokao-util.mjs';
const w = loadWorld({paokao:false}), U = makeUtil(w); const f=v=>v.map(x=>(x*1000).toFixed(1)).join(',');
// frontal skin profile at several x: z of skin surface for y range (find lips / nose / eyes)
for (const x of [0, 8, 15, 22, 28]) { const row=[]; for (let y=1500;y<=1600;y+=5){ const h=U.rayHit('Skin',[x/1000,y/1000,.4],[0,0,-1]); row.push(y+':'+(h?(h.point[2]*1000).toFixed(0):'-')); } console.log('x',x,row.join(' ')); }
// teeth: find tooth meshes bounds
for (const n of w.entries.map(e=>e.name).filter(n=>/molar tooth|canine tooth|central .*incisor/i.test(n)&&/^Left/.test(n))) { const V=U.V(n); const lo=[0,1,2].map(k=>Math.min(...V.map(p=>p[k]))), hi=[0,1,2].map(k=>Math.max(...V.map(p=>p[k]))); console.log(n,f(lo),f(hi)); }
// external ear: front edge near tragus (left side x>0)
const E=U.V('External ear').filter(p=>p[0]>0); for (const y of [1570,1580,1590]) { const s=E.filter(p=>Math.abs(p[1]*1000-y)<3); if(s.length) console.log('ear y',y,'max z',(Math.max(...s.map(p=>p[2]))*1000).toFixed(1),'x at that', (s.reduce((a,p)=>p[2]>a[2]?p:a)[0]*1000).toFixed(1)); }
for (const n of ['Left zygomatic arch','Left mandibular fossa','Left condylar process of mandible','Left masseter','Left orbicularis oris','Orbicularis oris','Left nasal bone']) if (U.has(n)) { const V=U.V(n); const lo=[0,1,2].map(k=>Math.min(...V.map(p=>p[k]))), hi=[0,1,2].map(k=>Math.max(...V.map(p=>p[k]))); console.log(n,f(lo),f(hi)); }
console.log(w.entries.map(e=>e.name).filter(n=>/masseter|orbicularis oris|buccinator|zygomaticus|risorius/i.test(n)).join(' | '));
