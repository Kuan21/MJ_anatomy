import fs from 'node:fs'; import zlib from 'node:zlib';
const d=JSON.parse(zlib.gunzipSync(fs.readFileSync('public/models/facial/facial-stream.json.gz')));
const get=n=>{const p=d.parts.find(q=>q.name===n),c=d.chunks[p.chunk],buf=fs.readFileSync('public'+c.url);const P=new Float32Array(buf.buffer.slice(buf.byteOffset+p.positions,buf.byteOffset+p.positions+p.vertexCount*12));const V=[];for(let i=0;i<P.length;i+=3)V.push([P[i],P[i+1],P[i+2]]);return V;};
const f=v=>v.map(x=>(x*1000).toFixed(1)).join(',');
for (const n of ['Left zygomaticus minor','Left zygomaticus major','Left levator labii superioris','Right zygomaticus minor','Right zygomaticus major']) {
 const V=get(n); const c=[0,1,2].map(k=>V.reduce((s,p)=>s+p[k],0)/V.length);
 const C=[[0,0,0],[0,0,0],[0,0,0]]; for(const p of V){const q=p.map((x,k)=>x-c[k]);for(let i=0;i<3;i++)for(let j=0;j<3;j++)C[i][j]+=q[i]*q[j];}
 let v=[1,0,0]; for(let it=0;it<60;it++){const nv=[0,1,2].map(i=>C[i][0]*v[0]+C[i][1]*v[1]+C[i][2]*v[2]);const l=Math.hypot(...nv);v=nv.map(x=>x/l);}
 const t=V.map(p=>p.reduce((s,x,k)=>s+(x-c[k])*v[k],0)); const lo=Math.min(...t), hi=Math.max(...t);
 const endAvg=(sel)=>{const S=V.filter((_,i)=>sel(t[i]));return [0,1,2].map(k=>S.reduce((s,p)=>s+p[k],0)/S.length);};
 const a=endAvg(x=>x<lo+.004), b=endAvg(x=>x>hi-.004);
 console.log(n,'len',((hi-lo)*1000).toFixed(1),'end A',f(a),'end B',f(b),'axis',v.map(x=>x.toFixed(2)).join(','));
}
