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
// structures that run through chest and abdomen name both; those below the diaphragm or in the vertebral column are named by what they are
const both=[['Descending aorta','arterial',1.02,1.36],['Right greater splanchnic nerve','nervous',1.19,1.27],['Left lesser splanchnic nerve','nervous',1.14,1.2],['Left least splanchnic nerve','nervous',1.12,1.16],['Anterior vagal trunk','nervous',1.2,1.28],['Posterior vagal trunk','nervous',1.2,1.28]];
for(const [n,s,a,b] of both)assert.equal(label(part(n,s,a,b)),'thorax, abdomen',`${n} should read thorax, abdomen, got ${label(part(n,s,a,b))}`);
for(const [n,s,a,b] of [['Aortic hiatus','connective',1.15,1.21],['Left subcostal artery','arterial',1.1,1.14],['Right subcostal vein','venous',1.1,1.14]])assert.equal(label(part(n,s,a,b)),'abdomen',`${n} should read abdomen`);
for(const [n,s,a,b] of [['First lumbar vertebra','skeletal',1.09,1.15],['Intervertebral disk','connective',1.14,1.16],['Ligamentum flavum','connective',1.2,1.32],['Internal vertebral venous plexus','venous',1.09,1.15],['Internal vertebral venous plexus','venous',.98,1.03]])assert.equal(label(part(n,s,a,b)),'back / vertebral column',`${n} should read back / vertebral column`);
for(const [n,s,a,b] of [['Right subcostal muscles','muscular',1.14,1.2],['Intervertebral disk of eighth thoracic vertebra','connective',1.25,1.27]])assert.equal(label(part(n,s,a,b)),'thorax',`${n} stays thorax`);
// a structure centred above the diaphragm dome is not relabelled even if its name looks abdominal
assert.equal(label(part('Hepatic vein',  'venous',1.28,1.30)),'thorax','centred above the diaphragm stays as the height band says');
console.log(`PASS region label: ${abdomen.length} abdominal, ${thorax.length+3} thoracic, ${both.length} chest-and-abdomen and 8 vertebral-column / below-diaphragm structures`);
