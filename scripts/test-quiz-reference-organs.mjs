// Abdomen / pelvis quizzes: a vessel or nerve question also draws the nearby organs as faint reference (never asked, never picked; sex of the pelvis question decides which).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';
const C = await quizModule('app/quiz/catalogue.ts');
const load = region => JSON.parse(fs.readFileSync(`public/models/quiz-${region}.json`, 'utf8'));
const names = (scene, system) => scene.filter(s => s.system === system).map(s => s.name);
const first = (cat, pred) => cat.structures.find(pred);

const abdomen = load('abdomen'), pelvis = load('pelvis');
abdomen.region = 'abdomen'; pelvis.region = 'pelvis';
const WANT_ABD = ['Stomach', 'Duodenum', 'Jejunum', 'Ileum', 'Appendix', 'Ascending colon', 'Transverse colon', 'Descending colon', 'Gallbladder', 'Pancreas', 'Spleen', 'Left kidney', 'Right kidney', 'Left adrenal gland', 'Right adrenal gland'];
for (const sys of ['arterial', 'venous', 'nervous']) {
  const t = first(abdomen, s => s.system === sys);
  const scene = C.sceneStructures(abdomen, t, 'all', 'both');
  const got = new Set(names(scene, 'trunkorgan'));
  for (const n of WANT_ABD) assert.ok(got.has(n), `abdomen ${sys} question draws ${n}`);
  assert.ok(![...got].some(n => /linea alba|rectus sheath|mesentery|hiatus|inguinal|taenia|pancreatic duct|hepatic duct/i.test(n)), 'only organs, not folds, ligaments, ducts or the wall');
  assert.ok(scene.filter(s => s.system === 'trunkorgan').every(s => C.isReferenceOrgan('abdomen', t, s)), 'every organ drawn is a reference organ');
  const focus = C.focusStructures(scene, t, {count: 8}, s => C.isReferenceOrgan('abdomen', t, s));
  for (const n of WANT_ABD) assert.ok(focus.some(s => s.name === n), `a reduced scene keeps ${n}`);
}
// an organ or a muscle question is not changed by the rule
const muscle = first(abdomen, s => s.system === 'muscular');
assert.ok(!C.sceneStructures(abdomen, muscle, 'all', 'both').some(s => s.system === 'trunkorgan'), 'a muscle question draws no organs');
assert.ok(!C.isReferenceOrgan('abdomen', muscle, first(abdomen, s => s.name === 'Stomach')));

// pelvis: the question's sex decides
const maleVessel = first(pelvis, s => s.system === 'arterial' && s.sex !== 'female'), femaleVessel = first(pelvis, s => s.system === 'arterial' && s.sex === 'female') ?? {...maleVessel, sex: 'female'};
const male = C.sceneStructures(pelvis, {...maleVessel, sex: undefined}, 'all', 'both'), maleNames = new Set(names(male, 'trunkorgan'));
for (const n of ['Urinary bladder', 'Rectum', 'Prostate', 'Left seminal vesicle', 'Right deferent duct', 'Left ureter']) assert.ok(maleNames.has(n), `male pelvis draws ${n}`);
assert.ok(![...maleNames].some(n => /uter|vagina|ovary/i.test(n)), 'no female organ in the male pelvis');
const female = C.sceneStructures(pelvis, {...femaleVessel, sex: 'female'}, 'all', 'both'), femaleNames = new Set(names(female, 'trunkorgan'));
for (const n of ['Urinary bladder', 'Rectum', 'Vagina', 'Body of uterus', 'Cervix of uterus', 'Left ovary', 'Right ovary', 'Left ampulla of uterine tube']) assert.ok(femaleNames.has(n), `female pelvis draws ${n}`);
assert.ok(![...femaleNames].some(n => /prostate|seminal|deferent|penis/i.test(n)), 'no male organ in the female pelvis');
// reference organs are never the answer: another system than the target's, so the picker ignores them
const {judgePick} = await quizModule('app/quiz/find-round.ts');
const bladder = first(pelvis, s => s.name === 'Urinary bladder');
assert.deepEqual(judgePick(maleVessel, bladder), {ignore: true});
// viewer: faint (about 30 %), fainter still in front of the target, not pickable
const v = fs.readFileSync('app/quiz/viewer.ts', 'utf8');
assert.match(v, /REF_ORGAN = \.3, REF_ORGAN_FRONT = \.11/);
assert.ok(v.includes('refCover.has(structure.id) ? REF_ORGAN_FRONT : REF_ORGAN'));
assert.ok(v.includes('isReferenceOrgan(catalogue.region, target, s) ||'), 'the reduced scenes (認識 and the exam) keep the reference organs');
console.log('reference organs: abdomen and pelvis vessel and nerve questions OK');
