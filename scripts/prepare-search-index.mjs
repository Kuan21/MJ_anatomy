// Names of every structure the viewer can draw that is NOT an atlas concept — external nerves, joint ligaments and capsules, brain
// structures and neck vessels — so "Find a structure" can find them too. They used to be reachable only by clicking the right mesh.
import fs from 'node:fs';
import {gzipSync, gunzipSync} from 'node:zlib';
import {quizModule} from './quiz-modules.mjs';
const models = new URL('../public/models/', import.meta.url), read = f => fs.readFileSync(new URL(f, models));
const glb = f => {const b = read(f); return JSON.parse(b.toString('utf8', 20, 20 + b.readUInt32LE(12)));};
const side = s => /\.l(?:\.|$)/i.test(s) ? 'Left ' : /\.r(?:\.|$)/i.test(s) ? 'Right ' : '';
const clean = s => s.replace(/\*/g, '').replace(/\.[lr](?:\.\d+)?$/i, '').replace(/\.00\d$/, '').replace(/^\((.*)\)$/, '$1').trim();
const lc = s => s[0].toLowerCase() + s.slice(1);
/** "Left " + lower-case name, or the name as written when it has no side: a sideless structure keeps its capital (Pubic symphysis, not pubic symphysis). */
const sided = n => { const w = side(n); return w ? w + lc(clean(n)) : clean(n); };
/** A name that already opens with a side word ("left common carotid artery") is written Left/Right like every other side-first name. */
const capSide = s => s.replace(/^(left|right) /, (m, w) => w[0].toUpperCase() + w.slice(1) + ' ');
const entries = [];
const nerves = JSON.parse(read('nerve-stream.json'));
for (const c of nerves.chunks) for (const m of c.meshes) {
  entries.push({n: sided(m.name), s: /vein|venous/i.test(m.name) ? 'venous' : 'nervous', k: 'nerve', raw: m.name});
}
// joints: only the tissues the scene draws (same rule as the viewer: app/biomechanics-v2/joint-filter.ts), named as the scene names their meshes (za_name), so a drawn tissue found by search can be highlighted and framed
const {includeJoint} = await quizModule('app/biomechanics-v2/joint-filter.ts');
for (const n of glb('joints.glb').nodes) if (n.name && includeJoint(String(n.extras?.za_name ?? n.name).replaceAll('_', ' '))) entries.push({n: sided(n.name), s: 'connective', k: 'joint', raw: String(n.extras?.za_name ?? n.name).replaceAll('_', ' ')});
// names that the shared override table gives differently from the model (app/organ/brain-overrides.ts) are searched under the new name
const {brainOverrideOf} = await quizModule('app/organ/brain-overrides.ts');
const {midlineKind, FORNIX_BODY} = await quizModule('app/organ/brain-midline.ts');
for (const n of glb('brain.glb').nodes) if (n.extras?.bx_label) {
  const label = n.extras.bx_label.replace(/\*/g, '').replace(/\s+/g, ' ').trim(), sideId = n.extras.bx_side === 'left' ? 'left' : n.extras.bx_side === 'right' ? 'right' : 'mid';
  // g: the model's own category, kept only for the cerebellum (the model files the base of the cerebral peduncle there too; the brain catalogue moves it to the brainstem, so it is not tagged)
  // single midline structures stored as two halves are searched without a side; the body of the fornix is one more structure (app/organ/brain-midline.ts)
  const single = midlineKind(label) === 'join' || midlineKind(label) === 'mirror', sidePrefix = single ? '' : n.extras.bx_side === 'left' ? 'Left ' : n.extras.bx_side === 'right' ? 'Right ' : '';
  if (midlineKind(label) === 'fornix') entries.push({n: lc(FORNIX_BODY), s: 'nervous', k: 'brain'});
  entries.push({n: sidePrefix + lc(brainOverrideOf(label, sideId)?.en ?? label), s: 'nervous', k: 'brain', ...(n.extras.bx_cat === 'cerebellum' && label !== 'Base of peduncle' ? {g: 'cerebellum'} : {})});
}
// neck vessels: named as the scene names their meshes so a search result can be highlighted and framed
for (const v of JSON.parse(gunzipSync(read('neck-vessels.json.gz'))).vessels) entries.push({n: capSide(side(v.name) + lc(clean(v.name))), s: v.system, k: 'vessel', raw: v.name});
// heart detail mode: its structures that the main atlas has no concept for (crista terminalis, fossa ovalis, moderator band, the coronary branches …) open #/organ/heart on that structure.
// Read from the committed source list (scripts/heart-parts.json) and the atlas catalogue, which exist whenever this script runs; the generated stream packages may not yet.
{
  const norm = s => s.toLowerCase().replace(/\s*\([^)]*\)/g, '').replace(/\b(left|right)\b/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
  const known = new Set(JSON.parse(gunzipSync(read('atlas-stream.json.gz'))).concepts.map(c => norm(c.name)));
  for (const f of ['facial/facial-stream.json.gz', 'supplement/supplement-stream.json.gz', 'female/female-stream.json.gz', 'serous/serous-stream.json.gz', 'vessel-ends/vessel-ends-stream.json.gz', 'paokao/paokao-stream.json.gz']) if (fs.existsSync(new URL(f, models))) for (const part of JSON.parse(gunzipSync(read(f))).parts) known.add(norm(part.name));
  const heart = JSON.parse(fs.readFileSync(new URL('../scripts/heart-parts.json', import.meta.url), 'utf8'));
  const systemOf = p => p.group === 'coronary' ? 'arterial' : p.group === 'veins' || /vein|sinus/i.test(p.name) ? 'venous' : p.group === 'vessels' ? 'arterial' : 'cardiac';
  // the pericardial layers are drawn by the serous-membrane package of the main atlas (whether or not it is built yet), so they never come from here
  for (const p of [...heart.parts, ...(heart.bodyparts3d ?? []), ...(heart.mj ?? [])]) if (!/pericardium$/i.test(norm(p.name)) && !known.has(norm(p.name)) && !known.has(norm(p.name) + 's') && !known.has(norm(p.name).replace(/s$/, ''))) entries.push({n: p.name, s: systemOf(p), k: 'heart', z: p.zh});
}
// organ detail modes (stomach, liver, kidney … , the eye and the ear): structures that only these modes draw are found by search too and send the user to the mode (k 'organ', o = the mode). A name the main atlas or an earlier entry
// already has is not added a second time.
{
  const norm = s => s.toLowerCase().replace(/\s*\([^)]*\)/g, '').replace(/\b(left|right)\b/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
  const known = new Set(JSON.parse(gunzipSync(read('atlas-stream.json.gz'))).concepts.map(c => norm(c.name)));
  for (const f of ['facial/facial-stream.json.gz', 'supplement/supplement-stream.json.gz', 'female/female-stream.json.gz', 'serous/serous-stream.json.gz', 'paokao/paokao-stream.json.gz']) {
    try { for (const p of JSON.parse(gunzipSync(read(f))).parts ?? []) known.add(norm(p.name)); } catch { /* package not built yet */ }
  }
  for (const e of entries) known.add(norm(e.n));
  const add = (en, zh, o, group) => { const k = norm(en); if (!k || known.has(k)) return; known.add(k); entries.push({n: en, z: zh, s: 'connective', k: 'organ', o}); };
  const {ORGAN_IDS} = await quizModule('app/organ/organ-ids.ts');
  for (const id of ORGAN_IDS) {
    const def = Object.values(await quizModule(`app/organ/organs/${id}.ts`)).find(d => d?.id === id);
    for (const d of def?.parts ?? []) if (d.en) add(d.en, d.zh, id);
  }
  const {EYE_PARTS} = await quizModule('app/mj-eye-atlas.ts'), {EAR_PARTS} = await quizModule('app/mj-ear-atlas.ts');
  for (const p of Object.values(EYE_PARTS)) add(p.name, p.zh, 'eye');
  for (const p of EAR_PARTS) if (!p.mark) add(p.en, p.zh, 'ear');
}
const unique = [...new Map(entries.map(e => [e.k + ':' + (e.raw ?? e.n), e])).values()];
fs.writeFileSync(new URL('search-extras.json.gz', models), gzipSync(Buffer.from(JSON.stringify(unique)), {level: 9}));
console.log(`Search index extras: ${unique.length} structures outside the atlas concepts (nerves ${unique.filter(e => e.k === 'nerve').length}, joints ${unique.filter(e => e.k === 'joint').length}, brain ${unique.filter(e => e.k === 'brain').length}, neck vessels ${unique.filter(e => e.k === 'vessel').length}, heart ${unique.filter(e => e.k === 'heart').length}, organ detail modes ${unique.filter(e => e.k === 'organ').length}).`);

// The names of the atlas concepts, ready to search: the page builds its first search index from this small file (and search-extras) the moment it opens, without waiting for the atlas, the facial/supplement/... packages and the profile of every
// concept to be processed on a busy main thread (on a slow screen that wait was minutes). The page replaces it with the index built from the whole atlas when that is ready; both give the same results (scripts/test-search-index.mjs).
{
  const {structureProfile} = await quizModule('app/mj-structure-info.ts'), {normalizeAtlasSystems} = await quizModule('app/mj-system-classifier.ts'), {mergeAtlasStreams} = await quizModule('app/mj-facial-atlas.ts');
  const rd = f => JSON.parse(gunzipSync(read(f))), streams = [];
  for (const f of ['facial/facial-stream.json.gz', 'supplement/supplement-stream.json.gz', 'female/female-stream.json.gz', 'serous/serous-stream.json.gz', 'vessel-ends/vessel-ends-stream.json.gz', 'paokao/paokao-stream.json.gz']) {
    try { streams.push(rd(f)); } catch { /* package not built yet: the run after all packages (npm run build) writes the complete file */ }
  }
  const atlas = mergeAtlasStreams(normalizeAtlasSystems(rd('atlas-stream.json.gz')), streams), parts = new Map(atlas.parts.map(p => [p.id, p]));
  const names = atlas.concepts.map(c => {
    const p = c.elements.map(id => parts.get(id)).find(Boolean), profile = p ? structureProfile(c.name, p.system, p) : undefined;
    return {i: c.id, n: c.name, p: c.elements, e: profile?.english ?? c.name, z: profile?.chinese};
  });
  fs.writeFileSync(new URL('search-names.json.gz', models), gzipSync(Buffer.from(JSON.stringify(names)), {level: 9}));
  console.log(`Search names: ${names.length} atlas concepts for the first search index.`);
}
