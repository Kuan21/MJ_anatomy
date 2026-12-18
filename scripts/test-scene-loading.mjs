// CPU integration of the actual scene loader. GPU drawing and browser DOM are
// stubbed; real Three.js geometry, package decoding and registration run.
// This is not an iPad/WebGL visual test.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {Worker as NodeWorker} from 'node:worker_threads';
import ts from 'typescript';
import * as THREE from 'three';
import {positionsOf} from './lib/stream-geometry.mjs';
import {quizModule} from './quiz-modules.mjs';
const {shiftSubclavianPart}=await quizModule('app/biomechanics-v2/subclavian-shift.ts');
const {shiftHilumPart}=await quizModule('app/biomechanics-v2/renal-hilum-shift.ts');
const {shiftIvcPart}=await quizModule('app/biomechanics-v2/ivc-shift.ts');
const root=fileURLToPath(new URL('../',import.meta.url)),stream=process.argv.includes('--stream'),withWorker=process.argv.includes('--worker');
let pendingWorker=0,peakWorker=0,workerReplies=0,workerResults=[],workerCreated=0;
if(withWorker){
 const {build}=await import('vite');const out=path.join(root,'.sites-runtime/test-worker');
 await build({configFile:false,root,logLevel:'error',build:{outDir:out,emptyOutDir:true,minify:false,target:'es2022',lib:{entry:path.join(root,'app/biomechanics-v2/shoulder-worker.ts'),formats:['es'],fileName:'solver'}}});
 fs.writeFileSync(path.join(out,'bootstrap.mjs'),`import {parentPort} from 'node:worker_threads';globalThis.self={postMessage:(data,options)=>parentPort.postMessage(data,options?.transfer)};await import('./solver.js');parentPort.on('message',data=>self.onmessage({data}));`);
 globalThis.Worker=class{
  constructor(){workerCreated++;this.worker=new NodeWorker(pathToFileURL(path.join(out,'bootstrap.mjs')));this.worker.on('message',data=>{pendingWorker--;workerReplies++;workerResults=data.results??[];assert.ok(!data.error,data.error);this.onmessage?.({data});});this.worker.on('error',e=>assert.fail(e));}
  postMessage(data,transfer){pendingWorker++;peakWorker=Math.max(peakWorker,pendingWorker);this.worker.postMessage(data,transfer);}
  terminate(){this.worker.terminate();}
 };
}
let scene,effects=[],cleanups=[],refs=[],refCursor=0,statuses=[],progress=[],retryAvailable=false,nextFrame;
const element=()=>({style:{},clientWidth:1024,clientHeight:768,appendChild(){},setAttribute(){},addEventListener(){},removeEventListener(){},remove(){},getBoundingClientRect(){return{left:0,top:0,width:1024,height:768};}});
const host=element();
class Renderer{domElement=element();setPixelRatio(n){assert.equal(n,1);}setClearColor(){}setSize(){}render(s){scene=s;}dispose(){}}
class PMREM{fromScene(){return{texture:new THREE.Texture(),dispose(){}};}dispose(){}}
class Controls{target=new THREE.Vector3();mouseButtons={};touches={};addEventListener(){}update(){}dispose(){}}
class Room extends THREE.Scene{dispose(){}}
class Draco{setDecoderPath(){}setWorkerLimit(){}dispose(){}}
class Gltf{setDRACOLoader(){}async parseAsync(){return{scene:new THREE.Group()};}}
const requests=[],failedPath='/models/body-14.bin',failOnce=process.argv.includes('--fail');
const nerveFail=process.argv.includes('--nerve-fail');
const nerveCatalogue=JSON.parse(fs.readFileSync(path.join(root,'public/models/nerve-stream.json'),'utf8'));
const failedNervePath=nerveCatalogue.chunks[0].url;
globalThis.window=globalThis;globalThis.document={createElement:element,createElementNS:(_ns,tag)=>element(tag),querySelector(){return null;}};
Object.defineProperty(globalThis,'navigator',{value:{userAgent:'masked WKWebView',platform:'unknown',maxTouchPoints:5},configurable:true});
globalThis.matchMedia=()=>({matches:true});globalThis.devicePixelRatio=2;globalThis.innerWidth=1024;
globalThis.ResizeObserver=class{constructor(fn){this.fn=fn;}observe(){this.fn();}disconnect(){}};
globalThis.requestAnimationFrame=fn=>{nextFrame=fn;return 1;};globalThis.cancelAnimationFrame=()=>{};
globalThis.fetch=async url=>{
 requests.push(String(url));
 if(failOnce&&!retryAvailable&&String(url).replace(/\.gz$/,'')===failedPath)return new Response('offline',{status:503});
 if(nerveFail&&!retryAvailable&&String(url)===failedNervePath)return new Response('offline',{status:503});
 const file=path.join(root,'public',String(url));
 return fs.existsSync(file)?new Response(fs.readFileSync(file)):new Response('missing',{status:404});
};
const external={
 three:{...THREE,WebGLRenderer:Renderer,PMREMGenerator:PMREM},
 react:{useRef(value){const i=refCursor++;return refs[i]??(refs[i]={current:i===1?host:value});},useEffect(fn){effects.push(fn);}},
 'react/jsx-runtime':{jsx(){return null;}},
 'three/examples/jsm/controls/OrbitControls.js':{OrbitControls:Controls},
 'three/examples/jsm/environments/RoomEnvironment.js':{RoomEnvironment:Room},
 'three/examples/jsm/loaders/GLTFLoader.js':{GLTFLoader:Gltf},
 'three/examples/jsm/loaders/DRACOLoader.js':{DRACOLoader:Draco}
};
const cache=new Map();
const synthetic=(key,exports)=>new vm.SyntheticModule(Object.keys(exports),function(){for(const [name,value] of Object.entries(exports))this.setExport(name,value);},{identifier:key});
async function getModule(key){
 if(cache.has(key))return cache.get(key);
 let mod;
 if(external[key])mod=synthetic(key,external[key]);
 else if(!key.startsWith('/'))mod=synthetic(key,await import(key));
 else if(key.endsWith('.json'))mod=synthetic(key,{default:JSON.parse(fs.readFileSync(key,'utf8'))});
 else{
  const source=fs.readFileSync(key,'utf8');
  const code=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,jsx:ts.JsxEmit.ReactJSX}}).outputText;
  mod=new vm.SourceTextModule(code,{identifier:key,initializeImportMeta(meta){meta.env={BASE_URL:'/'};meta.url=pathToFileURL(key).href;},async importModuleDynamically(spec,ref){const target=await linker(spec,ref);if(target.status==='unlinked')await target.link(linker);if(target.status!=='evaluated')await target.evaluate();return target;}});
 }
 cache.set(key,mod);return mod;
}
const main=await getModule(path.join(root,'app/scene.tsx'));
const linker=async(spec,ref)=>{
 let key=spec;
 if(spec.startsWith('.')){key=path.resolve(path.dirname(ref.identifier),spec);if(!fs.existsSync(key))key=['.ts','.tsx','.json'].map(ext=>key+ext).find(fs.existsSync);}
 return getModule(key);
};await main.link(linker);await main.evaluate();
const motionModule=await getModule(path.join(root,'app/mj-motion.ts'));if(motionModule.status==='unlinked')await motionModule.link(linker);if(motionModule.status!=='evaluated')await motionModule.evaluate();const motion=motionModule.namespace;
const rawAtlas=JSON.parse(fs.readFileSync(path.join(root,`public/models/${stream?'atlas-stream':'atlas'}.json`),'utf8'));
const classifier=await getModule(path.join(root,'app/mj-system-classifier.ts'));if(classifier.status==='unlinked')await classifier.link(linker);if(classifier.status!=='evaluated')await classifier.evaluate();
let atlas=stream?classifier.namespace.normalizeAtlasSystems(rawAtlas):rawAtlas;
// --full: the atlas the viewer really builds (body + facial + supplement + female + serous + vessel ends + schematic structures), so every counted structure must load and draw.
if(process.argv.includes('--full')){
 const facialAtlas=await getModule(path.join(root,'app/mj-facial-atlas.ts'));if(facialAtlas.status==='unlinked')await facialAtlas.link(linker);if(facialAtlas.status!=='evaluated')await facialAtlas.evaluate();
 const read=f=>JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(root,'public/models',f))));
 atlas=facialAtlas.namespace.mergeAtlasStreams(atlas,['facial/facial-stream','supplement/supplement-stream','female/female-stream','serous/serous-stream','vessel-ends/vessel-ends-stream','paokao/paokao-stream'].map(f=>read(f+'.json.gz')));
}
let resolveDone;let done=new Promise(resolve=>{resolveDone=resolve;});
const state={tissueMotion:true,explode:0,visible:['skeletal','muscular','arterial','venous','nervous','connective'],selected:[],hiddenParts:[],depthFilter:'all',isolate:false,view:'three-quarter',rotate:false,reset:0};
const props={atlas,state,onSelect(){},onProgress(n){progress.push(n);},onLoadStatus(s){statuses.push(s);if(!s.busy&&(s.loaded===s.total||s.failed.length))resolveDone(s);},onError(e){assert.fail(e);}};
main.namespace.default(props);for(const fn of effects)cleanups.push(fn());effects=[];
const timeout=setTimeout(()=>{const s=statuses.at(-1);console.error('Scene loader timed out',s?`loaded ${s.loaded}/${s.total}, failed ${s.failed.length}, busy ${s.busy}, supplementary ${s.supplementaryPending}`:'(no status yet)');process.exit(1);},withWorker?45000:process.argv.includes('--full')?60000:20000);
const first=await done;
assert.ok(first.interactive);assert.equal(first.total,atlas.parts.length);
if(failOnce){
 assert.ok(first.failed.length);assert.ok(first.loaded<first.total);assert.ok(!progress.includes(100),'never report complete for missing vessels');
 const counts=new Map(requests.map(url=>[url,requests.filter(x=>x===url).length]));
 retryAvailable=true;done=new Promise(resolve=>{resolveDone=resolve;});refCursor=0;
 main.namespace.default({...props,retryNonce:1});effects[1]();effects=[];
 const resumed=await done;assert.equal(resumed.loaded,atlas.parts.length);assert.equal(resumed.failed.length,0);
 for(const [url,count] of counts)if(!url.includes('body-14'))assert.equal(requests.filter(x=>x===url).length,count,'retry duplicated successful package');
}
if(nerveFail){
 assert.equal(first.failed.length,1);assert.match(first.failed[0],/周邊神經/);
 const installed=[];scene.traverse(o=>{if(o.userData.mjNerve)installed.push(o);});
 assert.ok(installed.length>100,'One failed package must not remove the other nerves');
 const counts=new Map(requests.map(url=>[url,requests.filter(x=>x===url).length]));
 retryAvailable=true;done=new Promise(resolve=>{resolveDone=resolve;});refCursor=0;
 main.namespace.default({...props,retryNonce:1});effects[1]();effects=[];await done;
 for(const [url,count] of counts)if(url!==failedNervePath)assert.equal(requests.filter(x=>x===url).length,count,'Nerve retry fetched an already successful package');
 for(const mesh of installed)assert.ok(mesh.parent,'Retry removed a successfully installed nerve');
}
const final=statuses.at(-1);assert.equal(final.loaded,atlas.parts.length);assert.equal(final.failed.length,0);assert.equal(progress.at(-1),100);
assert.equal(workerCreated,0,'static atlas must not start the motion worker');
const nerveNames=[];scene.traverse(o=>{if(o.userData.mjNerve)nerveNames.push(o.userData.mjExactName);});
const exactBindings=JSON.parse(fs.readFileSync(path.join(root,'app/biomechanics-v2/nerve-bindings.json'),'utf8'));
for(const name of Object.keys(exactBindings))assert.equal(nerveNames.filter(n=>n===name).length,1,'Missing or duplicated nerve in actual scene: '+name);
assert.ok(!requests.some(url=>url.endsWith('/nervous.glb')),'Nerve rendering must not depend on browser GLB/Draco decode');
for(const system of state.visible){const expected=atlas.parts.filter(p=>p.system===system).length;assert.equal(final.systems[system]??0,expected,`${system} complete`);}
const rendered=new Set();scene.traverse(o=>{const a=o.geometry?.getAttribute('partIndex');if(a)for(const value of a.array)rendered.add(value);});
assert.equal(rendered.size,atlas.parts.length,'all catalogue parts have assembled scene geometry');
assert.equal(new Set(requests.filter(x=>/body-[\da-f]+\.bin\.gz$/.test(x))).size,atlas.chunks.filter(c=>/body-[\da-f]+\.bin/.test(c.url)).length);
if(process.argv.includes('--full'))for(const c of atlas.chunks.filter(c=>/\/(?:facial|supplement|female|serous|vessel-ends|paokao)-/.test(c.url)))assert.ok(requests.includes(c.gzip??c.url),'package requested: '+c.url);
// Exercise the newly lazy motion bindings in the actual scene, including
// merging updates back into the rendered muscle/vessel/nerve geometry.
const humerus=atlas.parts.find(p=>/right humerus/i.test(p.name));assert.ok(humerus);
refCursor=0;
main.namespace.default({...props,state:{...state,partTransforms:{[humerus.id]:{translation:[0,0,0],quaternion:[0,0,0,1]}}}});
const frameTimes=[];
const runFrame=()=>{const start=performance.now();nextFrame();frameTimes.push(performance.now()-start);};
// A dragged pose is previewed on the GPU; the full solve starts only once input has been quiet for 150 ms.
const settle=async()=>{const start=performance.now();runFrame();while(performance.now()-start<(withWorker?320:0)||pendingWorker){await new Promise(resolve=>setTimeout(resolve,2));runFrame();}runFrame();};
await settle();
const drawnParts=()=>{const ids=new Set();scene.traverse(o=>{const g=o.geometry,p=g?.getAttribute('partIndex');if(!o.visible||!p)return;for(let i=0;i<g.drawRange.count;i++)ids.add(p.getX(g.index.getX(i)));});return ids;};
let motionValues;scene.traverse(o=>{if(motionValues||!o.geometry?.getAttribute('partIndex'))return;const shader={uniforms:{},vertexShader:'',fragmentShader:''};o.material.onBeforeCompile(shader);motionValues=shader.uniforms.motionState.value.image.data;});
const humerusIndex=atlas.parts.indexOf(humerus),deltoidIndex=atlas.parts.findIndex(p=>/acromial part of right deltoid/i.test(p.name));assert.ok(deltoidIndex>=0);
const gpuFlags=()=>{let n=0;for(let i=0;i<atlas.parts.length;i++)if(motionValues[i*4+3]>.5)n++;return n;};
const humerusMotion=()=>[...motionValues.slice(humerusIndex*4,humerusIndex*4+3)];
for(const angle of [15,30,60,90]){
 const transforms=motion.buildUpperLimbMotion(atlas,'right',{...motion.NEUTRAL_POSE,shoulderAbduction:angle}).transforms;
 const previous=humerusMotion(),flagsBefore=gpuFlags();
 refCursor=0;main.namespace.default({...props,state:{...state,partTransforms:transforms}});runFrame();
 if(withWorker){
  // Live drag preview: the bones and every bound tissue follow the new pose at once, and nothing is solved yet.
  assert.notDeepEqual(humerusMotion(),previous,'bones follow the dragged pose immediately');
  assert.equal(motionValues[deltoidIndex*4+3],1,'a refined muscle shows the GPU preview while dragging');
  assert.ok(gpuFlags()>flagsBefore||angle>15,'preview skins more parts than the settled pose');
  assert.equal(pendingWorker,0,'no full solve while the pose is still being dragged');
 }
 const previewFlags=gpuFlags();
 await settle();
 if(withWorker){
  assert.equal(motionValues[deltoidIndex*4+3],0,'the solved shape replaces the preview');
  assert.ok(gpuFlags()>0&&gpuFlags()<previewFlags,'only exactly-skinned (linear) parts stay on the GPU after the solve');
 }
 if(withWorker){
  const expected=new Map(workerResults.map(r=>[atlas.parts.findIndex(p=>p.id===r.id),r.positions]));
  scene.traverse(o=>{const p=o.geometry?.getAttribute('partIndex'),positions=o.geometry?.getAttribute('position');if(!p)return;for(let i=0;i<p.count;){const id=p.getX(i),part=atlas.parts[id],posed=expected.get(id);if(posed&&state.visible.includes(part.system))assert.ok(posed.every((v,j)=>positions.array[i*3+j]===v),`GPU tissue buffer commits exact worker pose: ${part.name} (${part.system})`);i+=part.vertexCount;}});
 }
 scene.traverse(o=>{const normal=o.geometry?.getAttribute('normal'),part=o.geometry?.getAttribute('partIndex');if(!normal||!part)return;for(let i=0;i<normal.count;i++)assert.ok(Math.abs(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))-1)<.001,`valid packed surface normal at ${angle} degrees`);});
}
if(withWorker){
 // A pose that changes while a full solve is in flight: the stale result must never replace the live preview.
 const poseA=motion.buildUpperLimbMotion(atlas,'right',{...motion.NEUTRAL_POSE,shoulderAbduction:40}).transforms,poseB=motion.buildUpperLimbMotion(atlas,'right',{...motion.NEUTRAL_POSE,shoulderAbduction:80}).transforms;
 refCursor=0;main.namespace.default({...props,state:{...state,partTransforms:poseA}});
 const waitStart=performance.now();while(!pendingWorker&&performance.now()-waitStart<3000){await new Promise(resolve=>setTimeout(resolve,2));runFrame();}
 assert.equal(pendingWorker,1,'the full solve for pose A is in flight');
 refCursor=0;main.namespace.default({...props,state:{...state,partTransforms:poseB}});runFrame();
 const live=humerusMotion(),repliesBefore=workerReplies;
 while(workerReplies===repliesBefore){await new Promise(resolve=>setTimeout(resolve,2));runFrame();}
 runFrame();
 assert.deepEqual(humerusMotion(),live,'the stale solve for pose A does not move the bones');
 assert.equal(motionValues[deltoidIndex*4+3],1,'still previewing pose B after the stale solve returned');
 assert.equal(pendingWorker,1,'the solve for pose B starts as soon as input is quiet');
 await settle();
 assert.equal(motionValues[deltoidIndex*4+3],0,'pose B is finally solved');
}
// Hidden systems must not cost GPU triangles. A region selection should draw
// only the requested structures, and restoring visibility must restore them.
const muscle=atlas.parts.find(p=>/acromial part of right deltoid/i.test(p.name));assert.ok(muscle);
refCursor=0;main.namespace.default({...props,state:{...state,focusParts:[muscle.id],visible:['muscular']}});await settle();
assert.deepEqual([...drawnParts()],[atlas.parts.indexOf(muscle)]);
refCursor=0;main.namespace.default(props);await settle();
const visible=drawnParts();for(const system of state.visible)assert.ok([...visible].some(i=>atlas.parts[i].system===system),`${system} restored after isolation`);
if(withWorker){assert.ok(workerReplies>=5,'actual worker solved shoulder poses');assert.equal(peakWorker,1,'only one outstanding shoulder solve');}
scene.traverse(o=>{const a=o.geometry?.getAttribute('position');if(a)for(const value of a.array)assert.ok(Number.isFinite(value),'finite geometry after lazy motion');});
// Regression for the reported trunk poses, including unnamed thoracic nerves.
const body=(await getModule(path.join(root,'app/biomechanics-v2/body-motion.ts'))).namespace;
const spine=body.makeBodyRig(atlas,'spine');let spineNerves=0;
scene.traverse(o=>{if(o.userData.mjNerve){assert.ok(o.userData.spineSkin,'Missing trunk binding: '+o.name);spineNerves++;}});
for(const pose of [{flexion:50,rotation:0,sideBend:0,knee:0,ankle:0},{flexion:50,rotation:29,sideBend:20,knee:0,ankle:0}]){
 const built=body.buildBodyMotion(spine,pose);refCursor=0;
 const previous=motionValues.slice();
 main.namespace.default({...props,state:{...state,bodyMotion:{region:'spine',pose},partTransforms:built.transforms}});runFrame();
 if(withWorker)assert.deepEqual(motionValues,previous,'trunk bones wait for tissue worker');
 await settle();
 if(withWorker){assert.ok(workerResults.length>30,'trunk solved off render thread');assertWorkerBuffers();}
 scene.traverse(o=>{if(!o.userData.mjNerve)return;const base=o.userData.basePositions,out=o.geometry.getAttribute('position').array;
  assert.ok(out.every(Number.isFinite),o.name);
  for(let i=0;i<base.length;i+=3)if(base[i+1]>spine.levels.at(-1)+.02){
   const expected=new THREE.Vector3(...base.subarray(i,i+3)).applyMatrix4(built.matrices.at(-1));
   assert.ok(expected.distanceTo(new THREE.Vector3(...out.subarray(i,i+3)))<2e-6,'Head/neck nerve left behind: '+o.name);
  }
 });
}
function assertWorkerBuffers(){
 const expected=new Map(workerResults.map(r=>[atlas.parts.findIndex(p=>p.id===r.id),r.positions]));
 scene.traverse(o=>{const p=o.geometry?.getAttribute('partIndex'),positions=o.geometry?.getAttribute('position');if(!p)return;for(let i=0;i<p.count;){const id=p.getX(i),part=atlas.parts[id],posed=expected.get(id);if(posed&&state.visible.includes(part.system))assert.ok(posed.every((v,j)=>positions.array[i*3+j]===v),'body GPU buffer commits worker pose: '+part.name);i+=part.vertexCount;}});
}
if(withWorker){
 for(const region of ['head','leftLeg','rightLeg','spine']){
  const pose={flexion:25,rotation:15,sideBend:10,knee:65,ankle:15},built=body.buildBodyMotion(body.makeBodyRig(atlas,region),pose),previous=motionValues.slice();
  refCursor=0;main.namespace.default({...props,state:{...state,bodyMotion:{region,pose},partTransforms:built.transforms}});runFrame();assert.deepEqual(motionValues,previous,'region switch waits for tissue worker');await settle();
  assert.ok(workerResults.length>30,region+' body solver results');assertWorkerBuffers();
 }
 const pose={flexion:10,rotation:-15,sideBend:-10,knee:0,ankle:0},built=body.buildBodyMotion(spine,pose);
 refCursor=0;main.namespace.default({...props,state:{...state,bodyMotion:{region:'spine',pose},partTransforms:built.transforms}});runFrame();assert.equal(pendingWorker,1);
 // Reset before the pending result returns; stale work must never reapply.
}
refCursor=0;main.namespace.default(props);await settle();
scene.traverse(o=>{if(o.userData.mjNerve)assert.deepEqual(o.geometry.getAttribute('position').array,o.userData.basePositions,'nerve reset '+o.name);});
const sourceBuffers=atlas.chunks.map(c=>fs.readFileSync(path.join(root,'public',c.url)));
scene.traverse(o=>{const p=o.geometry?.getAttribute('partIndex'),positions=o.geometry?.getAttribute('position');if(!p)return;for(let i=0;i<p.count;){const part=atlas.parts[p.getX(i)],buffer=sourceBuffers[part.chunk],base=positionsOf(buffer,part);shiftSubclavianPart(part.id,base);shiftHilumPart(part.id,base);shiftIvcPart(part.id,base);assert.ok(base.every((v,j)=>positions.array[i*3+j]===v),'exact reset after mixed motion: '+part.name);i+=part.vertexCount;}});
console.log(spineNerves,'loaded nerves: trunk bindings, reported poses and exact reset PASS');
// --full: the reproductive organs of both sexes in the actual scene. Switching 男／女 changes nothing but the sex field (the same switches stay on), and the scene must redraw:
// every required structure of the chosen sex is drawn, none of the other sex. (Before the fix the scene ignored a change of sex while Reproductive was already on.)
if(process.argv.includes('--full')){
 const required=JSON.parse(fs.readFileSync(path.join(root,'scripts/data/reproductive-required.json'),'utf8'));
 const idx=list=>atlas.parts.map((p,i)=>list.includes(`${p.system}|${p.name}`)?i:-1).filter(i=>i>=0);
 const maleIdx=idx(required.male),femaleIdx=idx(required.female);
 assert.ok(maleIdx.length>=required.male.length&&femaleIdx.length>=required.female.length,'every required reproductive structure is in the catalogue');
 const switches=['reproductive','serous','arterial','venous','connective'];
 const show=sex=>{refCursor=0;main.namespace.default({...props,state:{...state,visible:switches,hiddenSerous:[],sex}});};
 const drawnNow=async()=>{await settle();return drawnParts();};
 show('male');let drawn=await drawnNow();
 for(const i of maleIdx)assert.ok(drawn.has(i),'male mode draws '+atlas.parts[i].name);
 for(const i of femaleIdx)assert.ok(!drawn.has(i),'male mode hides '+atlas.parts[i].name);
 show('female');drawn=await drawnNow();
 for(const i of femaleIdx)assert.ok(drawn.has(i),'female mode draws '+atlas.parts[i].name);
 for(const i of maleIdx)assert.ok(!drawn.has(i),'female mode hides '+atlas.parts[i].name);
 show('male');drawn=await drawnNow();
 for(const i of maleIdx)assert.ok(drawn.has(i),'back to male mode: '+atlas.parts[i].name);
 for(const i of femaleIdx)assert.ok(!drawn.has(i),'back to male mode hides '+atlas.parts[i].name);
 console.log(`PASS scene sex switch: ${maleIdx.length} male / ${femaleIdx.length} female structures drawn and hidden on a sex-only change`);
}
cleanups[0]();clearTimeout(timeout);
console.log(`PASS actual scene: ${rendered.size} geometries, all 6 systems, valid normals through 90°, GPU indices match focus${failOnce?', missing vessels resumed':''}${withWorker?', real shoulder worker and atomic poses':''}. GPU drawing was stubbed. Maximum CPU frame ${Math.max(...frameTimes).toFixed(0)} ms.`);
