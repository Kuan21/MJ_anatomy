// Abdomen and pelvis-and-perineum quizzes: the default range (what 學習, Quiz and the mock exam ask without 「延伸範圍」) and the extended range, decided by the owner 2026-12-21/22 (app/quiz/trunk-core.ts).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';
const cat = await quizModule('app/quiz/catalogue.ts'), core = await quizModule('app/quiz/trunk-core.ts');
const load = id => { const c = JSON.parse(fs.readFileSync(`public/models/quiz-${id}.json`, 'utf8')); c.region = id; return c; };
const settings = extended => ({section: 'all', side: 'both', systems: [], categories: cat.QUIZ_CATEGORIES.map(c => c.id), scope: 'all', extended, count: 9999});
const keys = pool => new Set(pool.map(s => core.coreKey(s.name)));
let checks = 0;
for (const id of ['abdomen', 'pelvis']) {
  const c = load(id), byDefault = cat.questionPool(c, settings(false)), all = cat.questionPool(c, settings(true)), summary = cat.questionPool(c, {...settings(false), scope: 'summary'});
  assert.ok(byDefault.length > 0 && byDefault.length < all.length, `${id}: the default range is a part of the whole`);
  assert.deepEqual(summary.map(s => s.id), byDefault.map(s => s.id), `${id}: 「只考摘要」 is the default range`);
  assert.equal(cat.extendedCount(c), c.structures.filter(s => !s.contextOnly && cat.extendedOnly(s, id)).length);
  for (const s of byDefault) assert.ok(!cat.extendedOnly(s, id), `${id}: ${s.name}`);
  // nothing imported is asked twice, every part of a whole exists, ids are unique
  assert.equal(new Set(c.structures.map(s => s.id)).size, c.structures.length, `${id}: ids unique`);
  const ids = new Set(c.structures.map(s => s.id));
  for (const s of c.structures) for (const p of s.parts ?? []) assert.ok(ids.has(p), `${id}: ${s.name} part ${p}`);
  const meshes = new Set(c.packages.flatMap(p => p.meshes.map(m => m.id)));
  for (const s of c.structures) for (const m of s.meshIds) assert.ok(meshes.has(m), `${id}: ${s.name} mesh ${m}`);
  checks += 5;
  console.log(`${id}: default ${keys(byDefault).size} names, with the extended range ${keys(all).size}`);
}
const abd = load('abdomen'), pel = load('pelvis');
const A = keys(cat.questionPool(abd, settings(false))), AX = keys(cat.questionPool(abd, settings(true))), P = keys(cat.questionPool(pel, settings(false))), PX = keys(cat.questionPool(pel, settings(true)));
// asked by default: the organs the owner keeps whole, the liver and its lobes, bare area and round ligament, the vessels and ligaments the summary names
for (const n of ['stomach', 'duodenum', 'jejunum', 'ileum', 'appendix', 'ascending colon', 'descending colon', 'gallbladder', 'pancreas', 'pancreatic duct', 'spleen', 'kidney', 'adrenal gland', 'taenia libera', 'abdominal aorta', 'common iliac artery',
  'aortic hiatus', 'rectus sheath', 'liver', 'lobe of liver', 'bare area of liver', 'round ligament of liver', 'falciform ligament', 'spermatic cord', 'testis', 'bile duct (common bile duct)', 'central tendon of diaphragm', 'greater omentum', 'psoas minor'])
  { assert.ok(A.has(n), `abdomen default: ${n}`); checks++; }
// moved out of the default range
for (const n of ['first lumbar vertebra', 'tenth rib', 'hip bone', 'sacrum', 'greater splanchnic nerve', 'renal ganglion', 'renal plexus', 'mesentery of small intestine', 'transverse mesocolon', 'pelvic splanchnic nerves', 'sacral splanchnic nerves', 'sacral sympathetic trunk'])
  { assert.ok(AX.has(n) && !A.has(n), `abdomen extended: ${n}`); checks++; }
for (const n of ['prostate', 'urinary bladder', 'rectum', 'uterus', 'uterine tube', 'pelvic splanchnic nerves', 'sacral splanchnic nerves', 'sacral sympathetic trunk', 'sciatic nerve', 'middle rectal artery', 'inferior rectal artery', 'anal canal', 'ejaculatory ducts', 'anterior vaginal fornix', 'posterior vaginal fornix', 'obturator canal', 'levator ani'])
  { assert.ok(P.has(n), `pelvis default: ${n}`); checks++; }
for (const n of ['body of uterus', 'fundus of uterus', 'cervix of uterus', 'peripheral zone of prostate', 'central zone of prostate', 'transition zone of prostate', 'ampulla of uterine tube', 'iliac crest', 'pubic tubercle', 'cardinal ligament of uterus', 'uterosacral ligament', 'puborectalis', 'hip bone'])
  { assert.ok(PX.has(n) && !P.has(n), `pelvis extended: ${n}`); checks++; }
// the wholes are drawn as their parts, and the uterine tube is one whole for each side
const uterus = pel.structures.find(s => s.name === 'Uterus'); assert.ok(uterus && uterus.parts.length === 4, 'the uterus is drawn as fundus, body, isthmus and cervix');
assert.deepEqual(pel.structures.filter(s => /^(Left|Right) uterine tube$/.test(s.name)).map(s => s.side).sort(), ['left', 'right']);
assert.equal(abd.structures.find(s => s.name === 'Liver').parts.length, 4);
checks += 3;
// the extended switch is offered for the two regions
for (const id of ['abdomen', 'pelvis']) assert.ok(cat.EXTENDED_NOTE[id]);
console.log(`trunk default range passed: ${checks} checks (abdomen ${A.size}/${AX.size} names, pelvis ${P.size}/${PX.size})`);
