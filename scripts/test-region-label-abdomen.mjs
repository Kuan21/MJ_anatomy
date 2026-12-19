// The 區域 field of the structure card: upper-abdominal structures (inferior vena cava, liver, stomach, spleen, kidneys, coeliac branches) are labelled abdomen although their centres lie above the
// 1.12 m height band that anatomicalSubregion reads as thorax; thoracic structures (heart, lungs, ribs, thoracic aorta, azygos vein) stay thorax. Prints only pass / fail and counts.
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';
const R=await quizModule('app/mj-part-regions.ts');
const part=(name,system,y0,y1)=>({id:'T',name,system,conceptId:'x',chunk:0,positions:0,normals:0,indices:0,vertexCount:1,indexCount:3,bounds:[[-.02,y0,-.04],[.02,y1,-.02]]});
const label=p=>R.anatomicalRegionLabel(p).en;
const abdomen=[['Inferior vena cava','venous',1.17,1.27],['Hepatic portal vein','venous',1.14,1.19],['Stomach','digestive',1.12,1.24],['Spleen','lymphatic',1.12,1.2],['Celiac trunk','arterial',1.14,1.18],['Right renal artery','arterial',1.11,1.13],['Abdominal aorta','arterial',1.03,1.21],['Right middle hepatic vein','venous',1.18,1.24]];
const thorax=[['Azygos vein','venous',1.15,1.37],['Pulmonary trunk','arterial',1.33,1.37],['Descending thoracic aorta','arterial',1.21,1.38],['Right superior epigastric artery','arterial',1.14,1.2],['Ascending aorta','arterial',1.31,1.36]];
for(const [n,s,a,b] of abdomen)assert.equal(label(part(n,s,a,b)),'abdomen',`${n} should read abdomen, got ${label(part(n,s,a,b))}`);
for(const [n,s,a,b] of thorax)assert.equal(label(part(n,s,a,b)),'thorax',`${n} should read thorax, got ${label(part(n,s,a,b))}`);
// a structure centred above the diaphragm dome is not relabelled even if its name looks abdominal
assert.equal(label(part('Hepatic vein',  'venous',1.28,1.30)),'thorax','centred above the diaphragm stays as the height band says');
console.log(`PASS region label: ${abdomen.length} abdominal and ${thorax.length+1} thoracic structures`);
