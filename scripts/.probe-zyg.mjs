import {loadWorld} from './lib/paokao-world.mjs';
import {makeUtil} from './lib/paokao-util.mjs';
const w = loadWorld({paokao:false}), U = makeUtil(w); const f=v=>v.map(x=>(x*1000).toFixed(1)).join(',');
for (const n of ['Left zygomaticus minor','Left zygomaticus major','Right zygomaticus minor','Right zygomaticus major','Left levator labii superioris','Left zygomatic bone']) {
 if(!U.has(n)){console.log('no',n);continue;} const V=U.V(n); const c=[0,1,2].map(k=>V.reduce((s,p)=>s+p[k],0)/V.length);
 // principal axis
 const C=[[0,0,0],[0,0,0],[0,0,0]]; for(const p of V){const d=p.map((x,k)=>x-c[k]);for(let i=0;i<3;i++)for(let j=0;j<3;j++)C[i][j]+=d[i]*d[j];}
 let v=[1,0,0]; for(let it=0;it<50;it++){const nv=[0,1,2].map(i=>C[i][0]*v[0]+C[i][1]*v[1]+C[i][2]*v[2]);const l=Math.hypot(...nv);v=nv.map(x=>x/l);}
 const t=V.map(p=>p.reduce((s,x,k)=>s+(x-c[k])*v[k],0)); const lo=Math.min(...t), hi=Math.max(...t);
 const e1=c.map((x,k)=>x+v[k]*lo), e2=c.map((x,k)=>x+v[k]*hi);
 console.log(n,'verts',V.length,'centre',f(c),'len',((hi-lo)*1000).toFixed(1),'ends',f(e1),'|',f(e2));
}
