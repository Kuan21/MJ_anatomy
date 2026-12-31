// Teaching modes (app/teaching-modes.ts): every mode splits the head-neck structures of its system into coloured groups; legend and 3D share one colour table.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import {quizModule} from './quiz-modules.mjs';
const M = await quizModule('app/teaching-modes.ts');
const R = await quizModule('app/mj-part-regions.ts');
const read = f => JSON.parse(f.endsWith('.gz') ? zlib.gunzipSync(fs.readFileSync(f)) : fs.readFileSync(f, 'utf8'));
const parts = read('public/models/atlas-stream.json').parts.slice();
for (const f of ['paokao/paokao-stream.json.gz', 'supplement/supplement-stream.json.gz', 'facial/facial-stream.json.gz']) parts.push(...read(`public/models/${f}`).parts);
const head = new Set(R.topRegionParts(parts, 'head'));
const headParts = parts.filter(p => head.has(p.id));
assert.ok(headParts.length > 500, 'the head view has parts');
const sideOf = p => R.anatomicalSide(p);

// ids: one group each
for (const mode of M.TEACHING_MODES) {
  const groups = M.resolveGroups(mode, headParts, sideOf);
  assert.ok(groups.length >= 2, `${mode.id} has groups`);
  const seen = new Set();
  for (const g of groups) for (const id of g.ids) { assert.ok(!seen.has(id), `${mode.id}: ${id} is in two groups`); seen.add(id); }
  const colors = groups.map(g => g.color);
  if (mode.id !== 'overview') assert.equal(new Set(colors.filter((c, i) => !groups[i].key.endsWith('-other'))).size, groups.filter(g => !g.key.endsWith('-other')).length, `${mode.id}: one colour per group`);
  for (const g of groups) assert.ok(g.left.length + g.right.length + g.mid.length === g.ids.length);
  // every head part of the mode's own systems is in some group (the "other" group catches the rest)
  const sys = new Set(mode.groups.map(g => g.system));
  const lost = headParts.filter(p => sys.has(p.system) && !((p.kind === 'landmark' || p.kind === 'region') ? mode.groups.some(g => g.marks && g.system === p.system) === false : false) && !seen.has(p.id) && !(p.kind === 'landmark' || p.kind === 'region'));
  assert.equal(lost.length, 0, `${mode.id}: parts without a group: ${lost.slice(0, 5).map(p => p.name)}`);
  console.log(mode.id.padEnd(9), groups.map(g => `${g.zh}${g.ids.length}`).join('　'));
}

// scene patch: switching a group off, one side off, marks go to the selection
const arteries = M.modeById('arteries'), ag = M.resolveGroups(arteries, headParts, sideOf), ctx = M.teachingContext(arteries, ag, headParts);
const all = M.teachingScene({mode: 'arteries', off: [], left: true, right: true}, ag, ctx);
assert.ok(all.visible.includes('arterial') && all.visible.includes('skeletal'));
assert.ok(all.fadedParts.length > 0 && all.fadedParts.every(id => !all.lungTint.some(t => t.ids.includes(id))), 'the skull is faded context, not coloured');
const ext = ag.find(g => g.key === 'carotid-ext');
const noExt = M.teachingScene({mode: 'arteries', off: ['carotid-ext'], left: true, right: true}, ag, ctx);
assert.ok(ext.ids.every(id => !noExt.focusParts.includes(id)), 'a group switched off leaves the scene');
const leftOnly = M.teachingScene({mode: 'arteries', off: [], left: true, right: false}, ag, ctx);
assert.ok(ext.right.every(id => !leftOnly.focusParts.includes(id)) && ext.left.every(id => leftOnly.focusParts.includes(id)), 'the right side can be switched off');
const bg = M.resolveGroups(M.modeById('bones'), headParts, sideOf), bctx = M.teachingContext(M.modeById('bones'), bg, headParts);
const bs = M.teachingScene({mode: 'bones', off: [], left: true, right: true}, bg, bctx);
const fo = bg.find(g => g.key === 'foramina');
assert.ok(fo && fo.ids.length > 20 && fo.ids.every(id => bs.selected.includes(id)), 'foramina are marked through the selection');
assert.ok(fo.ids.every(id => !bs.lungTint.some(t => t.ids.includes(id))));
// RG-02: the bones mode draws the laryngeal cartilages its 舌骨與喉軟骨 group names (the site files them under connective tissue), and a landmark
// patch is marked only when the bone or cartilage it lies on is drawn too (otherwise it hangs in the air: thyroid notch, jugular notch, suprascapular notch)
{
  const {normalizeAtlasSystems} = await quizModule('app/mj-system-classifier.ts');
  const np = normalizeAtlasSystems(read('public/models/atlas-stream.json')).parts.slice();
  for (const f of ['paokao/paokao-stream.json.gz', 'supplement/supplement-stream.json.gz', 'facial/facial-stream.json.gz']) np.push(...read(`public/models/${f}`).parts);
  const nhead = new Set(R.topRegionParts(np, 'head')), nparts = np.filter(p => nhead.has(p.id));
  const cards = JSON.parse(fs.readFileSync('app/mj-paokao.json', 'utf8')), hostOf = p => cards[p.id]?.parent;
  const groups = M.resolveGroups(M.modeById('bones'), nparts, sideOf, hostOf), byId = new Map(nparts.map(p => [p.id, p]));
  const larynx = groups.find(g => g.key === 'hyoid-larynx'), names = new Set(larynx.ids.map(id => byId.get(id).name));
  for (const n of ['Hyoid bone', 'Thyroid cartilage', 'Cricoid cartilage']) assert.ok(names.has(n), `舌骨與喉軟骨 draws ${n}`);
  assert.ok(nparts.some(p => p.name === 'Thyroid cartilage' && p.system === 'connective'), 'the thyroid cartilage is filed under connective tissue');
  const drawn = new Set(groups.filter(g => !g.marks).flatMap(g => g.ids.map(id => byId.get(id).name)));
  const marked = groups.filter(g => g.marks).flatMap(g => g.ids.map(id => byId.get(id)));
  assert.ok(marked.length > 60, `marks listed: ${marked.length}`);
  for (const p of marked) assert.ok(hostOf(p) === undefined || drawn.has(hostOf(p)), `${p.name} lies on ${hostOf(p)}, which the mode draws`);
  assert.ok(marked.some(p => p.name === 'Thyroid notch'), 'the thyroid notch is marked, on its cartilage');
  for (const n of ['Jugular notch', 'Right suprascapular notch', 'Left suprascapular notch']) assert.ok(!marked.some(p => p.name === n), `${n}: its bone is below the head view, so it is not marked`);
  const scene = M.teachingScene({mode: 'bones', off: [], left: true, right: true}, groups, M.teachingContext(M.modeById('bones'), groups, nparts));
  assert.ok(scene.visible.includes('connective') && scene.visible.includes('skeletal'), 'the cartilages system is switched on');
  assert.ok(scene.focusParts.every(id => byId.get(id).system !== 'connective' || /^(thyroid|cricoid) cartilage$/i.test(byId.get(id).name)), 'no other connective tissue is drawn');
  assert.equal(scene.noJointExtras, true, 'the ligaments and capsules of the joint models stay off in the bones mode');
  const ov = M.modeById('overview'), og = M.resolveGroups(ov, nparts, sideOf, hostOf);
  assert.equal(M.teachingScene({mode: 'overview', off: [], left: true, right: true}, og, M.teachingContext(ov, og, nparts)).noJointExtras, false, 'the overview keeps the joint models');
}
// texts: no source words, one line of flow
const banned = /筆記|共筆|跑考|課堂|講義|Netter|Moore|Gray/;
for (const mode of M.TEACHING_MODES) { assert.ok(!banned.test(mode.zh + mode.en)); for (const g of mode.groups) { assert.ok(!banned.test(g.zh + g.en + g.flow), g.key); assert.ok(g.flow.length < 60, `${g.key} flow is one short line`); } }
console.log('teaching modes: grouping, colours, side / group switches and marks OK');
