import json,re,collections,sys
f=sys.argv[1]
d=json.load(open(f)); r=d['r1']
print(f, 'firstCanvas %.1fs firstPart %.1fs'%(r['firstCanvas']/1000,r['firstPart']/1000),'done',r['done'])
tl=r['timeline']; print('progress:',[(round(a/1000,1),b) for a,b,_ in tl[::max(1,len(tl)//14)]],'last',tl[-1][:2])
cat=collections.defaultdict(lambda:[0,0,1e9,0])
for q in d['reqs']:
    m=re.search(r'stream/([a-z\-]+?)-?[0-9a-f]{20}',q['url']); k=m.group(1) if m else None
    if not k:
        mm=re.search(r'models/([\w\-.]+)',q['url']); k='*'+mm.group(1) if mm else None
    if not k or q['url'].startswith('assets'): continue
    c=cat[k]; c[0]+=1; c[1]+=q.get('bytes') or 0; c[2]=min(c[2],q['start']); c[3]=max(c[3],q.get('end') or 0)
for k,v in sorted(cat.items(),key=lambda x:x[1][2]): print(f"  {k:30} n={v[0]:3} MB={v[1]/1e6:6.2f} first={v[2]/1000:6.1f}s last={v[3]/1000:6.1f}s")
print('long tasks total %.1fs count %d'%(r['longTotal']/1000,r['longCount']))
