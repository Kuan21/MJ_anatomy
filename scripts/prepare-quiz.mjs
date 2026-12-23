// Repack the existing source anatomy, losslessly, into small per-region quiz packages
// (lower limb, upper limb, thorax). No procedural anatomy, geometry deformation, or runtime Draco.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {gzipSync, gunzipSync} from 'node:zlib';
import {BufferGeometry, BufferAttribute} from 'three';
import {planCuts, atlasParts} from './lib/tendon-set.mjs';
import {quizModule} from './quiz-modules.mjs';
import {loadJointRows} from './lib/joint-quiz-source.mjs';
import {loadBrainRows} from './lib/brain-quiz-source.mjs';
import {trunkCandidates, requiredAliases} from './lib/trunk-quiz-source.mjs';

const root = new URL('../', import.meta.url);
const models = new URL('public/models/', root);
const output = new URL('stream/', models);
fs.mkdirSync(output, {recursive: true});
const {normalizeAtlasSystems} = await quizModule('app/mj-system-classifier.ts');
const {anatomicalRegion, anatomicalSide, correctedPartName} = await quizModule('app/mj-part-regions.ts');
const {toothName} = await quizModule('app/mj-display-terminology.ts');
const {structureProfile, paokaoZh} = await quizModule('app/mj-structure-info.ts');
const {namingOverride, applyZhFixes} = await quizModule('app/mj-naming.ts');
const {SPACES} = await quizModule('app/mj-spaces.ts');
const {SPACE_REGION, resolveSpace, spaceExclusion} = await quizModule('app/quiz/spaces.ts');
const spaceRanges = JSON.parse(fs.readFileSync(new URL('app/space-ranges.json', root), 'utf8'));
const {jointRegion, jointExclusion, jointKey, jointKindOf, JOINT_EXCLUSION_REASONS} = await quizModule('app/quiz/joints.ts');
const {normalize} = await quizModule('app/quiz/naming.ts');
const {brainSectionOf, brainLayerOf, brainSystemOf, BRAIN_EXCLUSION_REASONS, renameSideOk, brainNameClashes, BRAIN_NAME_CLASHES} = await quizModule('app/quiz/brain.ts');
const {inDefaultRange} = await quizModule('app/quiz/headneck-part.ts');
const {headNeckSystem, HN_EXTRA_MUSCLE, HN_EXCLUSION_REASONS, HEADNECK_NERVES, HEADNECK_NERVE_OTHER, HN_ZH, headNeckLayerOf, headNeckNameClashes} = await quizModule('app/quiz/headneck.ts');
const {trunkNameClashes, TRUNK_EXCLUSION_REASONS, ABDOMEN_NERVES, PELVIS_NERVES, TRUNK_WHOLES, TRUNK_SURFACE_PARTS} = await quizModule('app/quiz/trunk.ts');
const {SCHEMATIC} = await quizModule('app/organ/brain-schematic.ts');
const {EAR_PARTS} = await quizModule('app/mj-ear-atlas.ts');
const {earLayerOf} = await quizModule('app/quiz/ear.ts');
const {EYE_PARTS, EYE_LAYERS} = await quizModule('app/mj-eye-atlas.ts');
const {EYE_OPENINGS} = await quizModule('app/mj-eye-openings.ts');
const {eyeLayerOf} = await quizModule('app/quiz/eye.ts');
const {brainOverrideOf} = await quizModule('app/organ/brain-overrides.ts');
const {ORGAN_IDS} = await quizModule('app/organ/organ-ids.ts');
const {QUIZ_SYSTEMS, QUIZ_REGIONS, LOWER_NERVES, UPPER_NERVES, THORAX_NERVES, THORAX_INCLUDE, BACK_NERVES, BACK_INCLUDE, classifySections} = await quizModule('app/quiz/catalogue.ts');
const atlas = normalizeAtlasSystems(JSON.parse(fs.readFileSync(new URL('atlas.json', models))));
// BodyParts3D 3.0 structures the 4.0 export left out (latissimus dorsi, multifidus, spinalis cervicis…) are quiz answers too: their packages are read like the atlas chunks.
const supplement = JSON.parse(gunzipSync(fs.readFileSync(new URL('supplement/supplement-stream.json.gz', models))));
// muscles that end at their musculotendinous junction (scripts/tendon/*.mjs) use the cut muscle part, as the viewer does
const {finals: bellies} = (() => { const a = atlasParts(); return planCuts(a.parts, a.read); })();
const supplementBase = atlas.chunks.length;
atlas.chunks.push(...supplement.chunks);
for (const p of supplement.parts) atlas.parts.push({...p, chunk: p.chunk + supplementBase});
// The facial and masticatory muscles are a package of their own on the main site (BodyParts3D 3.0); the head-and-neck quiz reads them like the supplement.
const facial = JSON.parse(gunzipSync(fs.readFileSync(new URL('facial/facial-stream.json.gz', models))));
const facialBase = atlas.chunks.length;
atlas.chunks.push(...facial.chunks);
for (const p of facial.parts) atlas.parts.push({...p, chunk: p.chunk + facialBase});
const nerveStream = JSON.parse(fs.readFileSync(new URL('nerve-stream.json', models)));
const sourceBuffers = new Map();
const lc = s => s[0].toLowerCase() + s.slice(1);
const cleanName = name => name.toLowerCase().replace(/\b(left|right)\b/g, '').replace(/\s+/g, ' ').trim();
const PAIRED_THORAX = /\brib\b|intercostal|serratus posterior|levatores costarum|rotator|iliocostalis|longissimus|spinalis|semispinalis|interspinalis|transversus thoracis|subcostal|internal thoracic|musculophrenic|bronchial|pulmonary (?:artery|vein)|superior pulmonary|inferior pulmonary|costocervical|thyrocervical|costal cartilage/i;
const NERVES = {'lower-limb': LOWER_NERVES, 'upper-limb': UPPER_NERVES, thorax: THORAX_NERVES, back: BACK_NERVES, 'head-neck': HEADNECK_NERVES, abdomen: ABDOMEN_NERVES, pelvis: PELVIS_NERVES};

// Lung quiz: the lobes (context only, never asked), the main bronchi, the pulmonary arteries and veins and the bronchial artery come from the atlas; the lung surface areas
// and the pulmonary ligaments come from the course-summary package. Nothing is added that the model does not have.
const LUNG_ATLAS = /^(?:upper|middle|lower) lobe of (?:right |left )?lung$|^(?:left main bronchus|right main bronchus proper)$|^(?:left|right) pulmonary artery$|^(?:left|right) (?:superior|inferior) pulmonary vein$|^bronchial artery$/i;
const lungSide = (name, bounds) => /^bronchial artery$/i.test(name) ? 'midline' : (bounds[0][0] + bounds[1][0]) / 2 > 0 ? 'left' : 'right';

/** Which atlas meshes belong to a region's quiz, and on which side (null = leave out). */
function include(region, part) {
  if (region === 'lung') {
    const y = (part.bounds[0][1] + part.bounds[1][1]) / 2;
    return LUNG_ATLAS.test(part.name) && y > 1.17 && y < 1.45 ? lungSide(part.name, part.bounds) : null;
  }
  if (region === 'lower-limb') {
    const hip = /\bhip bone\b|\b(?:common|external|internal) iliac (?:artery|vein)\b|glute|obturator|tensor fasciae|iliopsoas/i.test(part.name);
    if (anatomicalRegion(part) !== 'lower-limb' && !hip) return null;
  } else if (region === 'upper-limb') {
    if (anatomicalRegion(part) !== 'upper-limb') return null;
  } else if (region === 'back') {
    const name = cleanName(correctedPartName(part));
    if (!BACK_INCLUDE[part.system]?.test(name)) return null;
    // Source files also hold side-less duplicates of paired structures; only use the explicitly left/right ones (vertebrae, sacrum and skull are unpaired).
    if (part.system !== 'skeletal' && !/\b(left|right)\b/i.test(part.name)) return null;
  } else {
    const y = (part.bounds[0][1] + part.bounds[1][1]) / 2;
    if (y < 1.04 || y > 1.5 || !THORAX_INCLUDE[part.system]?.test(cleanName(correctedPartName(part)))) return null;
  }
  let side = anatomicalSide(part);
  if (side === 'midline') {
    const x = (part.bounds[0][0] + part.bounds[1][0]) / 2;
    if (region === 'thorax' || region === 'back') side = Math.abs(x) < .012 || (region === 'back' && part.system === 'skeletal' && !/scapula/.test(part.name.toLowerCase())) ? 'midline' : x > 0 ? 'left' : 'right';
    else if (Math.abs(x) < .005) return null;
    else side = x > 0 ? 'left' : 'right';
  }
  // Unpaired thoracic structures (aorta, venae cavae, pulmonary trunk, sternum, vertebrae, diaphragm…) are midline, whatever side they sit on.
  if (region === 'thorax' && !/\b(left|right)\b/i.test(part.name) && !PAIRED_THORAX.test(cleanName(correctedPartName(part)))) return 'midline';
  return side;
}

// Joint soft tissue (category 關節): the tissues of public/models/joints.glb, registered to the atlas bones exactly as the site draws them (scripts/lib/joint-quiz-source.mjs).
// Region, exclusions and names come from app/quiz/joints.ts; every tissue that is not asked is listed with its reason in .sites-runtime/quiz-joints-report.json (docs/quiz-joints-pool.md).
const atlasKeys = new Set(), paokaoParts = JSON.parse(gunzipSync(fs.readFileSync(new URL('paokao/paokao-stream.json.gz', models)))).parts;
for (const part of atlas.parts) atlasKeys.add(jointKey(correctedPartName(part)));
for (const part of paokaoParts) atlasKeys.add(jointKey(part.name));
const jointCandidates = [];
for (const row of await loadJointRows(atlas)) {
  const meshName = String(row.mesh.name), suffix = /\.([lr])(?:\.\d+)?$/i.exec(meshName)?.[1]?.toLowerCase();
  const base = meshName.replace(/\.[lr](?:\.\d+)?$/i, '').replace(/\.00\d$/, '').replace(/^\((.*)\)$/, '$1').trim();
  const positions = row.mesh.geometry.getAttribute('position'), bounds = (() => {const b = [[Infinity, Infinity, Infinity], [-Infinity, -Infinity, -Infinity]]; for (let i = 0; i < positions.count; i++) for (let k = 0; k < 3; k++) {const v = positions.array[i * 3 + k]; b[0][k] = Math.min(b[0][k], v); b[1][k] = Math.max(b[1][k], v);} return b;})();
  const x = (bounds[0][0] + bounds[1][0]) / 2;
  // A few source meshes carry no .l/.r suffix: the midline ones are unpaired (symphyses, spinal ligaments); one lies off the midline and takes its side from its position.
  const side = suffix ? (suffix === 'l' ? 'left' : 'right') : Math.abs(x) < .012 ? 'midline' : x > 0 ? 'left' : 'right';
  const name = side === 'midline' ? base : `${side === 'left' ? 'Left' : 'Right'} ${lc(base)}`;
  const region = jointRegion(base, row.region), chineseRaw = structureProfile(name, 'connective').chinese, chinese = chineseRaw && !/[a-z]/i.test(chineseRaw) ? chineseRaw : undefined;
  const reason = jointExclusion(base, region, atlasKeys.has(jointKey(base)), chinese);
  jointCandidates.push({id: `joint:${meshName}:${jointCandidates.length}`, mesh: row.mesh, base, name, side, region, chinese, reason, bounds, kind: jointKindOf(base), anchor: row.anchor.name});
}
// Two different tissues of one region with the same Chinese name could not be told apart by a typed answer.
for (const region of ['lower-limb', 'upper-limb', 'thorax', 'back', 'head-neck', 'pelvis']) {
  const seen = new Map();
  for (const c of jointCandidates.filter(c => !c.reason && c.region === region)) {const key = c.chinese + '|' + c.side, other = seen.get(key); if (other && other !== jointKey(c.base)) c.reason = 'name-not-unique'; else seen.set(key, jointKey(c.base));}
}
fs.mkdirSync(new URL('.sites-runtime/', root), {recursive: true});
fs.writeFileSync(new URL('.sites-runtime/quiz-joints-report.json', root), JSON.stringify(jointCandidates.map(({mesh, bounds, id, ...c}) => ({...c, bounds: undefined})).sort((a, b) => a.name.localeCompare(b.name)), null, 1));

const summary = [], spaceReport = [];
// node scripts/prepare-quiz.mjs --region=abdomen builds one region only (local use while working on it)
const onlyRegion = process.argv.find(a => a.startsWith('--region='))?.slice(9);
for (const region of Object.keys(QUIZ_REGIONS)) {
  if (QUIZ_REGIONS[region].view) continue; // 頭 and 頸 read the head-neck bank
  if (onlyRegion && region !== onlyRegion) continue;
  const def = QUIZ_REGIONS[region], short = def.file.replace(/^quiz-|\.json$/g, '');
  const items = [], structures = new Map(), hnExcluded = [];
  // the ear and the eye are asked from their own detail packages (every other region from the atlas, the nerve stream and the joints)
  const ownModel = region === 'ear' || region === 'eye';
  const groupId = (system, name) => `${system}:${name.toLowerCase().replace(/\s+/g, ' ').trim()}`;
  function add({id, name, chinese, system, side, bounds, source, positions, normals, indices, sections, description, layer, cardFields, availability, cardSystem, aliases, sex, contextOnly}) {
    const exactNames = (region === 'head-neck' && (system === 'nervous' || system === 'arterial' || system === 'venous')) || ownModel;
    const structureId = groupId(system, name) + (contextOnly ? '|female' : '');
    let structure = structures.get(structureId);
    if (!structure) {
      structure = {id: structureId, name, chinese, system, side, sections: sections ?? classifySections(region, name, bounds, system, sex), meshIds: [], bounds: bounds.map(b => [...b]), source, ...(description ? {description} : {}), ...(layer ? {layer} : {}), ...(cardFields ? {cardFields} : {}), ...(availability ? {availability} : {}), ...(cardSystem ? {cardSystem} : {}), ...(aliases ? {aliases} : {}), ...(sex ? {sex} : {}), ...(contextOnly ? {contextOnly: true} : {}), ...(exactNames ? {exactNames: true} : {})};
      structures.set(structureId, structure);
    }
    structure.meshIds.push(id);
    for (let i = 0; i < 3; i++) {
      structure.bounds[0][i] = Math.min(structure.bounds[0][i], bounds[0][i]);
      structure.bounds[1][i] = Math.max(structure.bounds[1][i], bounds[1][i]);
    }
    items.push({id, structureId, system, side, positions, normals, indices});
  }

  // Brain quiz: the structures come from the brain package (public/models/brain.glb, prepared like the brain viewer does). The rules (sections, layers, exclusions) are app/quiz/brain.ts; the report of every
  // exclusion is written to .sites-runtime/quiz-brain-report.json and turned into docs/quiz-brain-pool.md by scripts/report-quiz-brain.mjs.
  if (region === 'brain') {
    const {rows, dropped} = await loadBrainRows();
    const cardData = JSON.parse(fs.readFileSync(new URL('brain/neuro-cards.json', models), 'utf8')), cardById = new Map(cardData.cards.map(c => [c.id, c]));
    // The card of a structure: the card whose title is the structure's name (brackets ignored); otherwise the one card that points at the structure's mesh; several candidates and none the same name = no card (listed in docs/quiz-card-gaps.md).
    const plain = t => t.toLowerCase().replace(/[^a-z0-9]+/g, ''), unbracketed = t => plain(t.replace(/\([^)]*\)/g, ''));
    const cardOf = en => {
      const cards = (cardData.partCards[en] ?? []).map(id => cardById.get(id)).filter(Boolean);
      const same = cards.filter(c => plain(c.en) === plain(en) || unbracketed(c.en) === unbracketed(en));
      const card = same.length === 1 ? same[0] : cards.length === 1 ? cards[0] : null;
      if (!card) return {card: null, why: cards.length ? 'ambiguous' : 'none'};
      return {card, same: same.length === 1};
    };
    const candidates = rows.map(r => {
      const side = r.part.side === 'mid' ? 'midline' : r.part.side, group = r.part.group;
      const {card, same} = cardOf(r.part.en);
      const fields = card ? card.fields.map(f => ({label: f.label, zh: f.items.join(/[㐀-鿿]/.test(f.items[0]) && !/[㐀-鿿]/.test(f.items[f.items.length - 1]) ? '　' : '；')})) : undefined;
      // A card for a wider concept (the card of the thalamus for the pulvinar) says so in its first line.
      const cardFields = fields ? (same ? fields : [{label: '所屬資料卡', zh: `${card.zh}（${card.en}）`}, ...fields]) : undefined;
      // names and availability that differ from the model (app/organ/brain-overrides.ts, shared with the main brain viewer); the side of an overridden mesh is checked against its position
      const chinese = r.part.zh || undefined, name = r.name, bb = r.geometry.boundingBox, cx = (bb.min.x + bb.max.x) / 2, rule = brainOverrideOf(r.part.was ?? r.part.en, r.part.side);
      if (rule && !renameSideOk(rule, cx)) throw Error(`brain override ${rule.label} (${r.part.side}): the mesh centre x ${cx.toFixed(4)} does not match its side`);
      const availability = rule?.quiz ? {levels: rule.quiz.levels, lessons: rule.quiz.lessons, exam: rule.quiz.exam} : undefined, availabilityReason = rule?.quiz ? '只開放第三級；不入學習關卡與模擬跑考（大體標本表面看不到）' : undefined;   // written on the pool report (docs only, never shipped)
      return {r, side, group, name, chinese, cx, availability, availabilityReason, system: brainSystemOf(group), section: brainSectionOf(group), layer: brainLayerOf(group, r.part.en), cardFields, cardId: card?.id, cardSame: !!same, reason: group === 'meninges' ? 'meninges' : !chinese ? 'no-chinese-name' : null};
    });
    // A typed name must have one right answer: structures that share a name once left and right are set aside (a midline and a paired structure, or two different Chinese names the same) are asked by none of them.
    const idOf = c => `${c.system}:${c.name.toLowerCase().replace(/\s+/g, ' ').trim()}`;
    const clash = new Map();
    const note = (key, c) => {const set = clash.get(key) ?? clash.set(key, new Map()).get(key); set.set(idOf(c), c);};
    for (const c of candidates) if (!c.reason) {note('en:' + normalize(c.name, false), c); note('zh:' + normalize(c.chinese, false), c);}
    for (const members of clash.values()) {
      const list = [...members.values()], sides = new Set(list.map(c => c.side));
      // left + right of one name is the normal pair; anything else that shares a name is a clash
      if (list.length > 1 && !(list.length === 2 && sides.has('left') && sides.has('right') && sides.size === 2 && new Set(list.map(c => c.system)).size === 1)) for (const c of list) c.reason ??= 'name-not-unique';
    }
    const asked = candidates.filter(c => !c.reason);
    // Name clashes of the model's own names (docs/quiz-brain-pool.md 「同名檢查」): every one has to be explained in BRAIN_NAME_CLASHES (checked by scripts/test-quiz-brain.mjs).
    const nameClashes = brainNameClashes(candidates.map(c => ({name: (c.side === 'left' ? 'Left ' : c.side === 'right' ? 'Right ' : '') + (c.r.part.was ?? c.r.part.en), chinese: c.chinese, side: c.side, group: c.group, cx: c.cx, quizName: c.name, quizChinese: c.chinese, status: c.reason ?? 'asked'}))).map(k => ({
      key: k.key, kinds: k.kinds, note: BRAIN_NAME_CLASHES[k.key] ?? null,
      members: k.members.map(m => ({modelName: m.name, modelChinese: m.chinese, side: m.side, group: m.group, centreX: +m.cx.toFixed(4), quizName: m.quizName, quizChinese: m.quizChinese, status: m.status})),
    })).sort((a, b) => a.key.localeCompare(b.key));
    for (const c of asked) {
      const {r} = c, position = r.geometry.getAttribute('position'), index = r.geometry.getIndex(), normal = r.geometry.getAttribute('normal');
      const normals = new Int16Array(normal.count * 3);
      normal.array.forEach((v, i) => {normals[i] = Math.round(v * 32767);});
      const bb = r.geometry.boundingBox, bounds = [bb.min.toArray(), bb.max.toArray()];
      add({id: `brain:${r.part.id}`, name: c.name, chinese: c.chinese, system: c.system, side: c.side, bounds, source: 'Brain Project', sections: [c.section], layer: c.layer, cardFields: c.cardFields, availability: c.availability,
        positions: Buffer.from(new Float32Array(position.array).buffer), normals: Buffer.from(normals.buffer), indices: Buffer.from(new Uint32Array(index.array).buffer)});
    }
    const entry = (name, chinese, group, side, why, extra = {}) => ({name, chinese, group, side, reason: why, ...extra});
    fs.mkdirSync(new URL('.sites-runtime/', root), {recursive: true});
    fs.writeFileSync(new URL('.sites-runtime/quiz-brain-report.json', root), JSON.stringify({
      reasons: BRAIN_EXCLUSION_REASONS,
      nameClashes,
      asked: asked.map(c => ({name: c.name, chinese: c.chinese, group: c.group, side: c.side, system: c.system, section: c.section, layer: c.layer, card: c.cardId ?? null, cardSame: c.cardSame, ...(c.availability ? {availability: c.availability, availabilityReason: c.availabilityReason} : {})})).sort((a, b) => a.name.localeCompare(b.name)),
      excluded: [
        ...candidates.filter(c => c.reason).map(c => entry(c.name, c.chinese, c.group, c.side, c.reason)),
        ...dropped.map(d => entry(d.name ?? d.raw.label, d.part?.zh || undefined, d.part?.group ?? d.raw.cat, d.part ? (d.part.side === 'mid' ? 'midline' : d.part.side) : d.raw.side, d.reason)),
        ...SCHEMATIC.map(s => entry(`${s.side === 'mid' ? '' : s.side === 'left' ? 'Left ' : 'Right '}${s.en}`, `${s.side === 'left' ? '左' : s.side === 'right' ? '右' : ''}${s.zh}`, s.group, s.side === 'mid' ? 'midline' : s.side, 'schematic')),
      ].sort((a, b) => a.reason.localeCompare(b.reason) || a.name.localeCompare(b.name)),
    }, null, 1));
  }

  // Organ detail modes (stomach, …): the structures come from public/models/organ/<organ>/ and the definition app/organ/organs/<organ>.ts. A surface marking is the subset of its host mesh's triangles;
  // zone markings leave out the triangles that carry a line marking, so the pieces tile the surface without overlap. A host that has markings is not asked itself (its markings are), and so is a part with quiz: false.
  if (ORGAN_IDS.includes(region)) {
    const odef = Object.values(await quizModule(`app/organ/organs/${region}.ts`)).find(d => d?.id === region), odir = new URL(`organ/${region}/`, models);
    const man = JSON.parse(fs.readFileSync(new URL(`${region}.json`, odir), 'utf8')), obin = gunzipSync(fs.readFileSync(new URL(`${region}.bin.gz`, odir)));
    const slice = (T, off, n) => new T(obin.buffer.slice(obin.byteOffset + off, obin.byteOffset + off + n * T.BYTES_PER_ELEMENT));
    const mesh = new Map(man.parts.map(p => [p.id, {p, pos: slice(Float32Array, p.positions, p.vertexCount * 3), nrm: slice(Int16Array, p.normals, p.vertexCount * 3), idx: slice(Uint32Array, p.indices, p.indexCount),
      zone: p.triZone !== undefined ? new Uint8Array(slice(Uint8Array, p.triZone, p.indexCount / 3)) : null, line: p.triLine !== undefined ? new Uint8Array(slice(Uint8Array, p.triLine, p.indexCount / 3)) : null}]));
    const subset = (m, keep) => {
      const map = new Map(), pos = [], nrm = [], idx = [];
      for (let t = 0; t < m.idx.length / 3; t++) if (keep(t)) for (let k = 0; k < 3; k++) { const v = m.idx[t * 3 + k]; if (!map.has(v)) { map.set(v, map.size); pos.push(m.pos[v * 3], m.pos[v * 3 + 1], m.pos[v * 3 + 2]); nrm.push(m.nrm[v * 3], m.nrm[v * 3 + 1], m.nrm[v * 3 + 2]); } idx.push(map.get(v)); }
      return {pos: Float32Array.from(pos), nrm: Int16Array.from(nrm), idx: Uint32Array.from(idx)};
    };
    const label = {loc: 'Location｜位置', course: 'Course｜走向', contents: 'Contents｜內容', rel: 'Relations｜毗鄰', blood: 'Blood supply｜血液供應', nerve: 'Nerve supply｜神經支配', fn: 'Function｜作用', note: 'Note｜說明'};
    const asked = [];
    for (const d of odef.parts) {
      if (d.cardOnly || d.quiz === false || (!d.mark && odef.parts.some(x => x.mark?.host === d.key))) continue;
      let geo;
      if (d.mark) {
        const h = mesh.get(d.mark.host), lab = h[d.mark.channel === 'zone' ? 'zone' : 'line'];
        geo = subset(h, t => d.mark.values.includes(lab[t]) && (d.mark.channel === 'line' || !h.line || !h.line[t]));
      } else { const m = mesh.get(d.key); geo = subset(m, () => true); }
      if (!geo.idx.length) throw Error(`organ quiz: ${region}/${d.key} has no triangles`);
      const bounds = [[Infinity, Infinity, Infinity], [-Infinity, -Infinity, -Infinity]];
      for (let i = 0; i < geo.pos.length; i++) { bounds[0][i % 3] = Math.min(bounds[0][i % 3], geo.pos[i]); bounds[1][i % 3] = Math.max(bounds[1][i % 3], geo.pos[i]); }
      const cardFields = Object.keys(label).filter(f => d.card?.[f]).map(f => ({label: label[f], zh: d.card[f].zh, en: d.card[f].en}));
      add({id: `${region}:${d.key}`, name: d.en, chinese: d.zh, system: d.quizSystem ?? 'viscera', side: d.side ?? 'midline', bounds, source: 'Organ detail', sections: [d.group], cardFields,
        positions: Buffer.from(geo.pos.buffer), normals: Buffer.from(geo.nrm.buffer), indices: Buffer.from(geo.idx.buffer)});
      asked.push(d.key);
    }
    fs.mkdirSync(new URL('.sites-runtime/', root), {recursive: true});
    fs.writeFileSync(new URL(`.sites-runtime/quiz-${region}-report.json`, root), JSON.stringify({asked, excluded: odef.parts.filter(d => !asked.includes(d.key)).map(d => d.key)}));
  }

  // Heart quiz: the structures come from the heart detail package (Z-Anatomy), not the atlas.
  if (region === 'heart') {
    const heart = JSON.parse(gunzipSync(fs.readFileSync(new URL('heart/heart-detail.json.gz', models))));
    const heartChunks = heart.chunks.map(c => fs.readFileSync(new URL('public' + c.url, root)));
    for (const part of heart.parts) {
      if (/bifurcation/i.test(part.name)) continue;   // too fine for the course summary (e.g. the bifurcation of the pulmonary trunk)
      const raw = heartChunks[part.chunk];
      add({id: part.id, name: part.name, chinese: part.chinese, system: part.system, side: 'midline', bounds: part.bounds, source: part.origin ? `Z-Anatomy / ${part.origin}` : 'Z-Anatomy', sections: [part.group], description: part.description, origin: part.origin,
        positions: raw.subarray(part.positions, part.positions + part.vertexCount * 12), normals: raw.subarray(part.normals, part.normals + part.vertexCount * 6), indices: raw.subarray(part.indices, part.indices + part.indexCount * 4)});
    }
  }
  // Ear quiz: the structures come from the ear detail package (public/models/ear/ear-atlas.*, scripts/build-ear-atlas.mjs), named and carded by app/mj-ear-atlas.ts.
  // Not asked (each with its reason in .sites-runtime/quiz-ear-report.json): the two schematic tubes, the two window patches (bone-surface marks, not structures) and the structures that have no mesh.
  if (region === 'ear') {
    const atlasJson = JSON.parse(fs.readFileSync(new URL('ear/ear-atlas.json', models), 'utf8')), bin = gunzipSync(fs.readFileSync(new URL('ear/ear-atlas.bin.gz', models)));
    const meshOf = new Map(atlasJson.parts.map(p => [p.id, p]));
    const LABELS = {loc: '位置與形態', fn: '功能', supply: '血液與神經供應', note: '補充'};
    const systemOf = p => ['malleus', 'incus', 'stapes'].includes(p.id) ? 'skeletal' : p.group === 'nerves' ? 'nervous' : 'ear';
    const reasonOf = p => !p.model || !meshOf.has(p.id) ? 'no-mesh' : p.schematic ? 'schematic' : p.mark ? 'bone-surface-mark' : null;
    const earReport = {asked: [], excluded: []};
    for (const p of EAR_PARTS) {
      const reason = reasonOf(p);
      if (reason) {earReport.excluded.push({name: p.en, chinese: p.zh, group: p.group, reason}); continue;}
      const mesh = meshOf.get(p.id), fields = Object.entries(LABELS).filter(([key]) => p.card.zh[key]).map(([key, label]) => ({label, zh: p.card.zh[key], en: p.card.en[key]}));
      add({id: `ear:${p.id}`, name: p.en, chinese: p.zh, system: systemOf(p), side: 'midline', bounds: mesh.bounds, source: 'Ear atlas', sections: [p.group], layer: earLayerOf(p.id, p.group), cardFields: fields,
        positions: bin.subarray(mesh.positions, mesh.positions + mesh.vertexCount * 12), normals: bin.subarray(mesh.normals, mesh.normals + mesh.vertexCount * 6), indices: bin.subarray(mesh.indices, mesh.indices + mesh.indexCount * 4)});
      earReport.asked.push({name: p.en, chinese: p.zh, group: p.group, system: systemOf(p)});
    }
    // the cochlea has no mesh of its own in the ear model: one question drawn as its two bony canals, and a tap on either is right (QuizStructure.parts, as the levator ani of the pelvis; owner 2026-12-21)
    const canals = ['scala-vestibuli', 'scala-tympani'].map(key => [...structures.values()].find(x => x.meshIds.includes(`ear:${key}`)));
    if (canals.some(c => !c)) throw Error('ear quiz: a canal of the cochlea is not asked');
    const cochleaId = groupId('ear', 'Cochlea');
    structures.set(cochleaId, {id: cochleaId, name: 'Cochlea', chinese: '耳蝸', system: 'ear', side: 'midline', sections: ['bony'], meshIds: [], parts: canals.map(c => c.id),
      bounds: [0, 1].map(k => [0, 1, 2].map(i => (k ? Math.max : Math.min)(...canals.map(c => c.bounds[k][i])))), source: 'Ear atlas', layer: canals[0].layer, exactNames: true,
      cardFields: [{label: '組成', zh: canals.map(c => c.chinese).join('、'), en: canals.map(c => c.name).join('; ')}]});
    earReport.asked.push({name: 'Cochlea', chinese: '耳蝸', group: 'bony', system: 'ear', parts: canals.map(c => c.name)});
    fs.mkdirSync(new URL('.sites-runtime/', root), {recursive: true});
    fs.writeFileSync(new URL('.sites-runtime/quiz-ear-report.json', root), JSON.stringify({reasons: {'no-mesh': '沒有網格：只有資訊卡（選取時只標示相鄰的真實構造）', schematic: '示意管道：位置與大小為估算，測驗只用真實網格', 'bone-surface-mark': '標在骨面上的色塊，不是獨立的構造'}, ...earReport}, null, 1));
  }
  // Eye quiz: the structures come from the eye detail package (public/models/eye/eye-atlas.*, scripts/build-eye-atlas.mjs), named and carded by app/mj-eye-atlas.ts (one left orbit).
  // Every structure of the model has a mesh and is asked. The openings of the orbit (optic canal, orbital fissures, foramina) are not meshes of their own: the detail mode colours the bone vertices around them,
  // and the quiz asks the same patch of bone surface (the triangles of the bones that have at least two of the marked vertices, lifted 0.15 mm so that they do not flicker against the bone).
  if (region === 'eye') {
    const atlasJson = JSON.parse(fs.readFileSync(new URL('eye/eye-atlas.json', models), 'utf8')), bin = gunzipSync(fs.readFileSync(new URL('eye/eye-atlas.bin.gz', models)));
    const meshOf = new Map(atlasJson.parts.map(p => [p.id, p]));
    const copy = (offset, bytes) => new Uint8Array(bin.subarray(offset, offset + bytes)).buffer;
    const MUSCLE = /^(?:superior|inferior|medial|lateral) (?:rectus|oblique)$|^levator palpebrae/i;
    const sectionOf = layer => layer === 0 ? 'orbit' : layer <= 2 ? 'adnexa' : layer === 3 ? 'muscles' : layer <= 5 ? 'nerves' : layer === 6 ? 'visual' : layer === 10 || layer === 11 ? 'lens' : layer <= 9 || layer === 12 ? 'wall' : 'retina';
    const systemOf = (id, p) => p.layer === 0 ? 'skeletal' : p.layer === 3 ? (MUSCLE.test(p.name) ? 'muscular' : 'eye') : p.layer === 4 ? 'nervous' : p.layer === 5 ? 'arterial' : p.layer === 6 ? (id === 'FJ1313' ? 'nervous' : 'brain') : 'eye';
    const eyeReport = {asked: [], openings: [], excluded: []};
    for (const [id, p] of Object.entries(EYE_PARTS)) {
      const mesh = meshOf.get(id);
      if (!mesh) {eyeReport.excluded.push({name: p.name, chinese: p.zh, layer: EYE_LAYERS[p.layer].name, reason: 'no-mesh'}); continue;}
      const system = systemOf(id, p), section = sectionOf(p.layer);
      add({id: `eye:${id}`, name: p.name, chinese: p.zh, system, side: 'midline', bounds: mesh.bounds, source: 'Eye atlas', sections: [section], layer: eyeLayerOf(p.layer), cardFields: [{label: '說明', zh: p.textZh, en: p.text}],
        positions: bin.subarray(mesh.positions, mesh.positions + mesh.vertexCount * 12), normals: bin.subarray(mesh.normals, mesh.normals + mesh.vertexCount * 6), indices: bin.subarray(mesh.indices, mesh.indices + mesh.indexCount * 4)});
      eyeReport.asked.push({name: p.name, chinese: p.zh, layer: EYE_LAYERS[p.layer].name, system, section});
    }
    const nameOf = id => EYE_PARTS[id] ? {en: EYE_PARTS[id].name, zh: EYE_PARTS[id].zh} : null;
    for (const o of EYE_OPENINGS) {
      const record = atlasJson.openings.find(r => r.id === o.id), position = [], normal = [], index = [], remap = new Map(), min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
      for (const [boneId, marked] of Object.entries(record?.bones ?? {})) {
        const bone = meshOf.get(boneId); if (!bone) continue;
        const set = new Set(marked), pos = new Float32Array(copy(bone.positions, bone.vertexCount * 12)), nor = new Int16Array(copy(bone.normals, bone.vertexCount * 6)), ind = new Uint32Array(copy(bone.indices, bone.indexCount * 4));
        const take = v => {
          const key = boneId + ':' + v;
          if (!remap.has(key)) {
            remap.set(key, position.length / 3);
            const n = [nor[v * 3] / 32767, nor[v * 3 + 1] / 32767, nor[v * 3 + 2] / 32767], len = Math.hypot(...n) || 1;
            for (let k = 0; k < 3; k++) {const x = pos[v * 3 + k] + n[k] / len * .00015; position.push(x); min[k] = Math.min(min[k], x); max[k] = Math.max(max[k], x); normal.push(nor[v * 3 + k]);}
          }
          return remap.get(key);
        };
        for (let i = 0; i < ind.length; i += 3) if ([0, 1, 2].filter(k => set.has(ind[i + k])).length >= 2) index.push(take(ind[i]), take(ind[i + 1]), take(ind[i + 2]));
      }
      const name = o.name.replace(/ \(notch\)$/, '');
      if (!index.length) {eyeReport.excluded.push({name, chinese: o.zh, layer: 'Bony orbit', reason: 'no-mesh'}); continue;}
      const through = o.contents.map(nameOf).filter(Boolean);
      const cardFields = [{label: '說明', zh: o.textZh, en: o.text}, ...(through.length ? [{label: '通過的構造', zh: through.map(t => t.zh).join('、'), en: through.map(t => t.en).join('; ')}] : [])];
      add({id: `eye:opening:${o.id}`, name, chinese: o.zh, system: 'eye', side: 'midline', bounds: [min, max], source: 'Eye atlas', sections: ['orbit'], layer: 'opening', cardFields,
        positions: Buffer.from(new Float32Array(position).buffer), normals: Buffer.from(new Int16Array(normal).buffer), indices: Buffer.from(new Uint32Array(index).buffer)});
      eyeReport.openings.push({name, chinese: o.zh, triangles: index.length / 3, passing: through.map(t => t.en)});
    }
    fs.mkdirSync(new URL('.sites-runtime/', root), {recursive: true});
    fs.writeFileSync(new URL('.sites-runtime/quiz-eye-report.json', root), JSON.stringify({reasons: {'no-mesh': '沒有網格：只有資訊卡'}, ...eyeReport}, null, 1));
  }
  if (region === 'lung') {
    const pk = JSON.parse(gunzipSync(fs.readFileSync(new URL('paokao/paokao-stream.json.gz', models))));
    const pkChunks = pk.chunks.map(c => fs.readFileSync(new URL('public' + c.url, root)));
    for (const part of pk.parts) {
      if (!((part.kind === 'surface' && part.system === 'respiratory') || /pulmonary ligament/i.test(part.name))) continue;
      const side = lungSide(part.name, part.bounds);
      // a side-less name (Groove for aortic arch) gets its side in front, with 左／右 in front of the Chinese name, as every other region does
      const sided = /\b(left|right)\b/i.test(part.name), name = sided ? part.name : `${side === 'left' ? 'Left' : 'Right'} ${lc(part.name)}`;
      const zh = paokaoZh(part.name) ?? undefined, chinese = zh && !sided && !/^[左右]/.test(zh) ? (side === 'left' ? '左' : '右') + zh : zh;
      const raw = pkChunks[part.chunk];
      add({id: part.id, name, chinese, system: 'respiratory', side, bounds: part.bounds, source: 'Lung surface areas',
        positions: raw.subarray(part.positions, part.positions + part.vertexCount * 12), normals: raw.subarray(part.normals, part.normals + part.vertexCount * 6), indices: raw.subarray(part.indices, part.indices + part.indexCount * 4)});
    }
  }
  // Head-and-neck quiz: the structures of the head and neck that the main site already draws, from the atlas (with the facial and supplement packages), the nerve overlay, the neck-vessel package and the joint tissues.
  // The rules (system, section, exclusions) are app/quiz/headneck.ts; every structure that is not asked is in .sites-runtime/quiz-head-neck-report.json (docs/quiz-head-neck-pool.md).
  if (region === 'head-neck') {
    const streamKeys = new Set(Object.keys(HEADNECK_NERVES).map(k => k.replace(/\s*\([ivx]+\)$/, '')));
    const candidates = [];
    for (const part of atlas.parts) {
      const raw = correctedPartName(part);
      if (anatomicalRegion(part) !== 'head-neck' && !HN_EXTRA_MUSCLE.test(raw)) continue;
      const key = cleanName(raw), cx = (part.bounds[0][0] + part.bounds[1][0]) / 2;
      let side = anatomicalSide(part);
      // a few paired structures carry no left/right in the model (short ciliary nerve, the sets of cervical intertransversarii): the side comes from the position of the mesh
      if (side === 'midline' && /^(?:short ciliary nerve|set of (?:anterior|posterior) cervical intertransversarii)$/.test(key)) side = cx > .012 ? 'left' : cx < -.012 ? 'right' : 'midline';
      let name = raw;
      if (side !== 'midline' && !/\b(left|right)\b/i.test(name)) name = `${side === 'left' ? 'Left' : 'Right'} ${lc(name)}`;
      name = name.replace(/^(Left|Right) (.+)$/, (m, sd, b) => toothName(b) ? `${sd} ${toothName(b)}` : m);   // HN-39: teeth in the required-list wording (the source wording is an accepted alias)
      const decision = headNeckSystem(raw, part.system), excluded = reason => hnExcluded.push({name, chinese: undefined, atlasSystem: part.system, side, reason});
      if ('exclusion' in decision) {excluded(decision.exclusion); continue;}
      if (decision.system === 'nervous' && streamKeys.has(key)) {excluded('duplicate-source'); continue;}
      const profile = structureProfile(name, part.system, {...part, name}), zhBase = HN_ZH[key];
      const zhRaw = zhBase ? (side === 'left' ? '左' : side === 'right' ? '右' : '') + zhBase : profile.chinese;
      const chinese = zhRaw && !/[a-z]/i.test(zhRaw) ? zhRaw : undefined;
      candidates.push({part, name, key, side, system: decision.system, chinese, atlasSystem: part.system});
    }
    // a tendon whose pair is missing in the model cannot be told apart by its name
    for (const c of candidates) if (c.system === 'tendon' && !candidates.some(o => o !== c && o.system === 'tendon' && o.side !== c.side && o.key.replace(/^tendon of /, '') === c.key.replace(/^tendon of /, ''))) c.reason = 'incomplete-pair';
    for (const c of candidates) {
      if (!c.chinese && !c.reason) c.reason = 'no-chinese-name';
      if (c.reason) {hnExcluded.push({name: c.name, chinese: c.chinese, atlasSystem: c.atlasSystem, side: c.side, reason: c.reason}); continue;}
      const {part} = c, chunk = atlas.chunks[part.chunk];
      if (!sourceBuffers.has(part.chunk)) sourceBuffers.set(part.chunk, fs.readFileSync(new URL('public' + chunk.url, root)));
      const raw = sourceBuffers.get(part.chunk);
      add({id: part.id, name: c.name, chinese: c.chinese, side: c.side, system: c.system, bounds: part.bounds, source: 'BodyParts3D', layer: headNeckLayerOf(c.key),
        positions: raw.subarray(part.positions, part.positions + part.vertexCount * 12), normals: raw.subarray(part.normals, part.normals + part.vertexCount * 6), indices: raw.subarray(part.indices, part.indices + part.indexCount * 4)});
    }
    // The neck-vessel package replaces the atlas meshes of the common and internal carotid arteries and the internal jugular vein on the main site (and holds the external carotid artery); the quiz uses the same meshes.
    const neckVessels = JSON.parse(fs.readFileSync(new URL('neck-vessels.json', models)));
    for (const v of neckVessels.vessels) {
      const m = /^(.*?)\.([lr])$/.exec(v.name), side = m ? (m[2] === 'l' ? 'left' : 'right') : /^left\b/i.test(v.name) ? 'left' : 'right';
      const name = `${side === 'left' ? 'Left' : 'Right'} ${lc((m ? m[1] : v.name.replace(/^(Left|Right) /i, '')))}`;
      const zh = structureProfile(name, v.system).chinese, chinese = zh && !/[a-z]/i.test(zh) ? zh : undefined;
      if (!chinese) {hnExcluded.push({name, atlasSystem: v.system, side, reason: 'no-chinese-name'}); continue;}
      const geometry = new BufferGeometry();
      geometry.setAttribute('position', new BufferAttribute(new Float32Array(v.positions), 3));
      geometry.setIndex(new BufferAttribute(new Uint32Array(v.indices), 1));
      geometry.computeVertexNormals(); geometry.computeBoundingBox();
      const normals = new Int16Array(v.positions.length);
      geometry.getAttribute('normal').array.forEach((x, i) => {normals[i] = Math.round(x * 32767);});
      add({id: `neckvessel:${v.name}`, name, chinese, system: v.system, side, bounds: [geometry.boundingBox.min.toArray(), geometry.boundingBox.max.toArray()], source: 'Z-Anatomy',
        positions: Buffer.from(new Float32Array(v.positions).buffer), normals: Buffer.from(normals.buffer), indices: Buffer.from(new Uint32Array(v.indices).buffer)});
      geometry.dispose();
    }
    // The course-summary package (paokao) draws structures of the head and neck that the atlas does not have (branches of the external carotid artery, the thyroid and parathyroid
    // glands, the parotid gland, the heads of sternocleidomastoid, the cervical sympathetic ganglia, bone landmarks of the skull …): asked under the same rules as the atlas
    // structures (app/quiz/headneck.ts). Vessel-end connectors are pieces of another vessel, not structures; a name the atlas already asks is not asked twice.
    const pk = JSON.parse(gunzipSync(fs.readFileSync(new URL('paokao/paokao-stream.json.gz', models))));
    const pkChunks = pk.chunks.map(c => fs.readFileSync(new URL('public' + c.url, root))), askedNames = new Set([...structures.values()].map(x => x.name.toLowerCase()));
    // marks of an unpaired structure whose patches lie on both sides of the midline (the hard palate, made of the two maxillae and the two palatine bones): one midline structure, not one per side
    const UNPAIRED_MARKS = /^hard palate$/i;
    for (const part of pk.parts) {
      // lung surface marks belong to the lung quiz; a special space (suboccipital triangle) is asked as the space built from its boundaries below, not as the package's schematic box
      if (part.kind === 'connector' || part.kind === 'tendon' || part.kind === 'surface' || (anatomicalRegion(part) !== 'head-neck' && !HN_EXTRA_MUSCLE.test(part.name))) continue;
      if (SPACES.some(d => d.en.toLowerCase() === cleanName(part.name))) continue;
      const key = cleanName(part.name), cx = (part.bounds[0][0] + part.bounds[1][0]) / 2, sided = /\b(left|right)\b/i.test(part.name);
      const side = /^left\b/i.test(part.name) ? 'left' : /^right\b/i.test(part.name) ? 'right' : UNPAIRED_MARKS.test(part.name) || Math.abs(cx) < .004 ? 'midline' : cx > 0 ? 'left' : 'right';
      const name = sided ? part.name : side === 'midline' ? part.name[0].toUpperCase() + part.name.slice(1) : `${side === 'left' ? 'Left' : 'Right'} ${lc(part.name)}`;
      const zh = paokaoZh(part.name), zhSided = zh && !sided && side !== 'midline' && !/^[左右]/.test(zh) ? (side === 'left' ? '左' : '右') + zh : zh, chinese = zhSided && !/[a-z]/i.test(zhSided) ? zhSided : undefined;
      const decision = headNeckSystem(part.name, part.system), excluded = reason => hnExcluded.push({name, chinese, atlasSystem: part.system, side, reason});
      if ('exclusion' in decision) {excluded(decision.exclusion); continue;}
      if (askedNames.has(name.toLowerCase()) && !UNPAIRED_MARKS.test(part.name)) {excluded('duplicate-source'); continue;}   // the pieces of one unpaired mark are meshes of the one structure
      if (!chinese) {excluded('no-chinese-name'); continue;}
      const raw = pkChunks[part.chunk];
      // the answer card shows the fields of the structure's own main-site card (the package card of that part), not the generic fields of its quiz system
      const cardFields = structureProfile(part.name, part.system, part).facts.filter(f => f.labelZh !== '區域' && (f.valueZh || f.valueEn)).map(f => ({label: f.labelZh, zh: f.valueZh, en: f.valueEn}));
      add({id: part.id, name, chinese, side, system: decision.system, bounds: part.bounds, source: 'Model package', layer: headNeckLayerOf(key), cardFields,
        positions: raw.subarray(part.positions, part.positions + part.vertexCount * 12), normals: raw.subarray(part.normals, part.normals + part.vertexCount * 6), indices: raw.subarray(part.indices, part.indices + part.indexCount * 4)});
      askedNames.add(name.toLowerCase());
    }
  }
  // Abdomen quiz: the structures of the abdomen that the main site already draws (the atlas, the course-summary package and the nerve overlay below). The region is the one the main site's region bar gives a structure
  // (app/mj-region-bar.ts); app/quiz/trunk.ts sets aside what an organ detail mode or another region's quiz asks and names the sections and depth layers (documented in docs/quiz-trunk.md).
  // Every structure that is not asked is in .sites-runtime/quiz-abdomen-report.json with its reason; docs/quiz-trunk-pool.md is made from it by scripts/report-quiz-trunk.mjs.
  const trunkReport = {excluded: []};
  if (region === 'abdomen' || region === 'pelvis') {
    const pk = JSON.parse(gunzipSync(fs.readFileSync(new URL('paokao/paokao-stream.json.gz', models))));
    const pkChunks = pk.chunks.map(c => fs.readFileSync(new URL('public' + c.url, root)));
    // a region marked on another structure (kind 'surface') is not a structure of its own, except the few that app/quiz/trunk.ts names (the bulb of the penis on the corpus spongiosum)
    const packageParts = pk.parts.filter(p => p.kind === 'surface' ? region === 'pelvis' && !!TRUNK_SURFACE_PARTS[p.name.toLowerCase()] : !['connector', 'tendon', ...(region === 'abdomen' ? ['landmark', 'region'] : [])].includes(p.kind));
    // the pelvis also draws the female organs and the pelvic peritoneum (their own packages)
    const female = region === 'pelvis' ? JSON.parse(gunzipSync(fs.readFileSync(new URL('female/female-stream.json.gz', models)))) : {parts: [], chunks: []};
    const serous = region === 'pelvis' ? JSON.parse(gunzipSync(fs.readFileSync(new URL('serous/serous-stream.json.gz', models)))) : {parts: [], chunks: []};
    const femaleChunks = female.chunks.map(c => fs.readFileSync(new URL('public' + c.url, root))), serousChunks = serous.chunks.map(c => fs.readFileSync(new URL('public' + c.url, root)));
    const rows = await trunkCandidates(region, {atlasParts: atlas.parts, packageParts, femaleParts: female.parts, serousParts: serous.parts});
    // a typed name must have one right answer: structures of one system that share a name once left and right are taken out are not asked (the model's own duplicates of one structure are merged by app/quiz/trunk.ts first)
    const probe = new Map();
    for (const c of rows) if (!c.reason && !c.contextOnly) probe.set(`${c.system}|${c.side}|${c.name.toLowerCase()}|${c.sex ?? ''}`, c);
    const clash = trunkNameClashes([...probe.values()]);
    // an unsided mesh with the name of a left/right pair is a copy of the pair: the pair is asked
    for (const [, list] of clash) {
      const sided = list.filter(x => x.side !== 'midline'), plain = x => x.name.toLowerCase().replace(/\b(left|right)\b/g, '').replace(/\s+/g, ' ').trim();
      if (sided.length) for (const x of list) if (x.side === 'midline' && sided.every(o => plain(o) === plain(x))) x.reason ??= 'unsided-copy';
    }
    for (const [, list] of trunkNameClashes([...probe.values()].filter(x => !x.reason))) for (const x of list) x.reason ??= 'name-not-unique';
    for (const c of rows) {
      if (c.reason) {trunkReport.excluded.push({name: c.name, chinese: c.chinese, side: c.side, atlasSystem: c.atlasSystem, reason: c.reason}); continue;}
      const part = c.part;
      let raw, positions, normals, indices;
      if (c.from === 'atlas') {
        const chunk = atlas.chunks[part.chunk];
        if (!sourceBuffers.has(part.chunk)) sourceBuffers.set(part.chunk, fs.readFileSync(new URL('public' + chunk.url, root)));
        raw = sourceBuffers.get(part.chunk);
      } else raw = (c.from === 'female' ? femaleChunks : c.from === 'serous' ? serousChunks : pkChunks)[part.chunk];
      positions = raw.subarray(part.positions, part.positions + part.vertexCount * 12); normals = raw.subarray(part.normals, part.normals + part.vertexCount * 6); indices = raw.subarray(part.indices, part.indices + part.indexCount * 4);
      add({id: part.id, name: c.name, chinese: c.chinese, system: c.system, side: c.side, bounds: part.bounds, source: c.from === 'atlas' ? 'BodyParts3D' : c.from === 'female' ? 'Female organs' : c.from === 'serous' ? 'Serous membranes' : 'Model package', layer: c.layer, sex: c.sex, ...(c.contextOnly ? {contextOnly: true, availability: {levels: [], lessons: false, exam: false}} : {}), cardSystem: c.system === 'trunkorgan' ? c.atlasSystem : undefined, positions, normals, indices,
        // a region marked on another structure shows the fields of its own main-site card
        cardFields: c.from === 'package' && TRUNK_SURFACE_PARTS[c.name.toLowerCase()] ? structureProfile(part.name, part.system, part).facts.filter(f => f.labelZh !== '區域' && (f.valueZh || f.valueEn) && !/^Marked on /.test(f.valueEn ?? '')).map(f => ({label: f.labelZh, zh: f.valueZh, en: f.valueEn})) : undefined});
    }
    // wholes the model draws only as separate meshes (levator ani): one structure per side with no mesh of its own; the question draws its parts and a tap on any of them is right (QuizStructure.parts)
    if (region === 'pelvis') for (const whole of TRUNK_WHOLES) for (const side of ['left', 'right']) {
      const sideWord = side === 'left' ? 'Left' : 'Right', members = whole.parts.map(p => [...structures.values()].find(x => x.system === whole.system && !x.contextOnly && x.side === side && x.name.toLowerCase() === `${side} ${p}`));
      if (members.some(m => !m)) throw Error(`trunk whole ${whole.name}: a part of the ${side} side is not asked`);
      const sex = members[0].sex, name = `${sideWord} ${whole.name}`, id = groupId(whole.system, name);
      const bounds = [0, 1].map(k => [0, 1, 2].map(i => (k ? Math.max : Math.min)(...members.map(m => m.bounds[k][i]))));
      const plain = x => x.replace(/^[左右]/, '');
      structures.set(id, {id, name, chinese: (side === 'left' ? '左' : '右') + whole.chinese, system: whole.system, side, sections: [whole.section], meshIds: [], parts: members.map(m => m.id), bounds, source: members[0].source, ...(sex ? {sex} : {}),
        cardFields: [{label: '組成', zh: members.map(m => plain(m.chinese)).join('、'), en: members.map(m => m.name.replace(/^(Left|Right) /, '')).join('; ')}, ...whole.card]});
    }
    // a region marked on a structure (the bulb of the penis, the membranous urethra) is asked as a structure of its own and counts as a part of its host (per sex where the two sexes have a host of their own)
    for (const [part, {host, hostFemale}] of Object.entries(TRUNK_SURFACE_PARTS)) {
      const bits = [...structures.values()].filter(x => x.name.toLowerCase() === part);
      if (region === 'pelvis' && !bits.length) throw Error(`trunk surface part ${part}: not found`);
      for (const b of bits) {
        const hostName = b.sex === 'female' && hostFemale ? hostFemale : host, hosts = [...structures.values()].filter(x => x.name.toLowerCase() === hostName);
        if (hosts.length !== 1) throw Error(`trunk surface part ${part} (${b.sex ?? 'both'}): host ${hostName}: ${hosts.length} found`);
        hosts[0].parts = [...(hosts[0].parts ?? []), b.id];
      }
    }
  }
  for (const part of region === 'heart' || region === 'brain' || region === 'head-neck' || ownModel || region === 'abdomen' || region === 'pelvis' || ORGAN_IDS.includes(region) ? [] : atlas.parts) {
    if (!QUIZ_SYSTEMS.some(s => s.id === part.system)) continue;
    // tendons are asked per region once a region has enough of them (the limbs now; the other regions follow in later batches)
    if (part.system === 'tendon' && region !== 'upper-limb' && region !== 'lower-limb') continue;
    const side = include(region, part);
    if (!side) continue;
    let name = correctedPartName(part);
    if (side !== 'midline' && !/\b(left|right)\b/i.test(name)) name = `${side === 'left' ? 'Left' : 'Right'} ${lc(name)}`;
    const profile = structureProfile(name, part.system, {...part, name});
    // Keep the primary English source term authoritative; never show a half-translated fallback as a verified Chinese name.
    const chinese = profile.chinese && !/[a-z]/i.test(profile.chinese) ? profile.chinese : undefined;
    const chunk = atlas.chunks[part.chunk];
    if (!sourceBuffers.has(part.chunk)) sourceBuffers.set(part.chunk, fs.readFileSync(new URL('public' + chunk.url, root)));
    const raw = sourceBuffers.get(part.chunk);
    const belly = bellies.get(part.id), buf = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength);
    add({id: part.id, name, chinese, side, system: part.system, bounds: belly?.bounds ?? part.bounds, source: 'BodyParts3D',
      positions: belly ? buf(belly.positions) : raw.subarray(part.positions, part.positions + part.vertexCount * 12),
      normals: belly ? buf(belly.normals) : raw.subarray(part.normals, part.normals + part.vertexCount * 6),
      indices: belly ? buf(belly.indices) : raw.subarray(part.indices, part.indices + part.indexCount * 4)});
  }
  // Tendons cut off their muscles (parts of the course-summary package): asked in the region they lie in, like any other structure.
  if (region !== 'heart' && region !== 'lung' && region !== 'brain' && region !== 'head-neck' && !ownModel && region !== 'abdomen' && region !== 'pelvis' && !ORGAN_IDS.includes(region)) {
    const pk = JSON.parse(gunzipSync(fs.readFileSync(new URL('paokao/paokao-stream.json.gz', models))));
    const pkChunks = pk.chunks.map(c => fs.readFileSync(new URL('public' + c.url, root)));
    for (const part of pk.parts) {
      if (part.system !== 'tendon' || (region !== 'upper-limb' && region !== 'lower-limb')) continue;
      const q = {...part, system: 'tendon'}, side = include(region, q);
      if (!side) continue;
      const zh = paokaoZh(part.name) ?? undefined, raw = pkChunks[part.chunk];
      add({id: part.id, name: part.name, chinese: zh, side, system: 'tendon', bounds: part.bounds, source: 'BodyParts3D',
        positions: raw.subarray(part.positions, part.positions + part.vertexCount * 12), normals: raw.subarray(part.normals, part.normals + part.vertexCount * 6), indices: raw.subarray(part.indices, part.indices + part.indexCount * 4)});
    }
  }

  for (const chunk of region === 'heart' || region === 'lung' || region === 'brain' || ownModel || ORGAN_IDS.includes(region) ? [] : nerveStream.chunks) {
    let raw;
    for (const [ordinal, mesh] of chunk.meshes.entries()) {
      let match = /^(.*?)\.([lr])(?:\.\d+)?$/i.exec(mesh.name);
      // One cranial nerve mesh of the model (the right cochlear nerve) has no .l/.r in its name; its side is the side of its position (x < 0 is the right side of the body).
      if (!match && region === 'head-neck') {
        const bare = /^(.*?)\.\d+$/.exec(mesh.name);
        if (bare && NERVES[region][bare[1].toLowerCase()]) {
          raw ??= gunzipSync(fs.readFileSync(new URL('public' + chunk.url, root)));
          const xs = new Float32Array(raw.buffer.slice(raw.byteOffset + mesh.positions, raw.byteOffset + mesh.positions + mesh.vertexCount * 12)).filter((_, i) => i % 3 === 0);
          const middle = (xs.reduce((a, b) => Math.min(a, b)) + xs.reduce((a, b) => Math.max(a, b))) / 2;
          if (Math.abs(middle) > .012) match = [mesh.name, bare[1], middle > 0 ? 'l' : 'r'];
        }
      }
      const definition = match && NERVES[region][match[1].toLowerCase()];
      if (!definition) continue;
      const side = match[2].toLowerCase() === 'l' ? 'left' : 'right';
      const name = `${side === 'left' ? 'Left' : 'Right'} ${lc(match[1])}`;
      raw ??= gunzipSync(fs.readFileSync(new URL('public' + chunk.url, root)));
      const positions = raw.subarray(mesh.positions, mesh.positions + mesh.vertexCount * 12);
      const indices = raw.subarray(mesh.indices, mesh.indices + mesh.indexCount * 4);
      const geometry = new BufferGeometry();
      geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions.buffer, positions.byteOffset, mesh.vertexCount * 3), 3));
      geometry.setIndex(new BufferAttribute(new Uint32Array(indices.buffer, indices.byteOffset, mesh.indexCount), 1));
      geometry.computeVertexNormals();
      geometry.computeBoundingBox();
      const bounds = [geometry.boundingBox.min.toArray(), geometry.boundingBox.max.toArray()];
      // the vagus nerve runs down to the oesophagus and crosses to the other side of the midline below the neck (the thorax quiz asks it too)
      if (region !== 'thorax' && !(region === 'head-neck' && /^vagus nerve|^sympathetic trunk$|trunk of brachial plexus$/i.test(match[1])) && ((side === 'right' && bounds[1][0] > .035) || (side === 'left' && bounds[0][0] < -.035))) throw Error(`Nerve laterality mismatch: ${mesh.name}`);
      const normals = new Int16Array(mesh.vertexCount * 3);
      geometry.getAttribute('normal').array.forEach((x, i) => {normals[i] = Math.round(x * 32767);});
      add({id: `nerve:${mesh.name}:${ordinal}`, name, chinese: applyZhFixes((side === 'left' ? '左' : '右') + (namingOverride(name) ?? definition.zh)),
        system: definition.system ?? 'nervous', side, bounds, source: definition.schematic ? 'Schematic model' : 'Nervous supplement', positions, normals: Buffer.from(normals.buffer), indices});
      geometry.dispose();
    }
  }

  if (region === 'head-neck') {
    // nerve overlay meshes of the neck that are not asked here (sympathetic structures run along the whole body; the brachial plexus is the upper-limb quiz's)
    const seenOther = new Set();
    for (const chunk of nerveStream.chunks) for (const mesh of chunk.meshes) {
      const match = /^(.*?)\.([lr])(?:\.\d+)?$/i.exec(mesh.name);
      if (!match || !HEADNECK_NERVE_OTHER.test(match[1]) || seenOther.has(match[0])) continue;
      seenOther.add(match[0]);
      const side = match[2].toLowerCase() === 'l' ? 'left' : 'right';
      hnExcluded.push({name: `${side === 'left' ? 'Left' : 'Right'} ${lc(match[1])}`, atlasSystem: 'nervous', side, reason: 'other-region'});
    }
  }

  // Joint soft tissue asked in this region (category 關節).
  for (const c of region === 'heart' || region === 'lung' || region === 'brain' || ownModel || ORGAN_IDS.includes(region) ? [] : jointCandidates) {
    if (c.reason || c.region !== region) continue;
    const geometry = c.mesh.geometry.clone();
    geometry.computeVertexNormals();
    const pos = geometry.getAttribute('position'), index = geometry.index.array, normals = new Int16Array(pos.count * 3);
    geometry.getAttribute('normal').array.forEach((v, i) => {normals[i] = Math.round(v * 32767);});
    const positions = Buffer.from(new Float32Array(pos.array).buffer), indices = Buffer.from(new Uint32Array(index).buffer);
    add({id: c.id, name: c.name, chinese: c.chinese, system: 'joint', side: c.side, bounds: c.bounds, source: 'Z-Anatomy', positions, normals: Buffer.from(normals.buffer), indices});
    geometry.dispose();
  }

  // Head and neck: a typed name must have one right answer. Structures of one system that share a name once left and right are taken out (or one Chinese name on two English names) are not asked.
  if (region === 'head-neck') {
    const clashes = headNeckNameClashes([...structures.values()]), gone = new Set();
    for (const [, list] of clashes) for (const x of list) if (!gone.has(x.id)) {
      gone.add(x.id); hnExcluded.push({name: x.name, chinese: x.chinese, atlasSystem: x.system, side: x.side, reason: 'name-not-unique'});
    }
    for (const id of gone) structures.delete(id);
    for (let i = items.length - 1; i >= 0; i--) if (gone.has(items[i].structureId)) items.splice(i, 1);
  }

  // Limb spaces (category 特殊空間與孔): no mesh of their own; a question draws the structures of this catalogue that the layer panel names as boundary, roof, floor and contents (app/quiz/spaces.ts).
  // Every special region is in .sites-runtime/quiz-spaces-report.json, asked or not, with its reason (docs/quiz-spaces-pool.md).
  if (region === 'lower-limb' || region === 'upper-limb' || region === 'head-neck') {
    const candidates = [...structures.values()].map(({id, name, system, side}) => ({id, name, system, side}));
    const taken = new Set([...structures.values()].map(x => x.name.toLowerCase()));
    for (const def of SPACES) {
      const spaceRegion = SPACE_REGION[def.group];
      if (spaceRegion !== region) continue;
      for (const side of ['left', 'right']) {
        const entry = spaceRanges[def.id]?.[side], found = resolveSpace(def, side, candidates);
        let reason = spaceExclusion(def, spaceRegion, entry?.reach, found);
        const name = `${side === 'left' ? 'Left' : 'Right'} ${def.en.toLowerCase()}`, chinese = (side === 'left' ? '左' : '右') + def.zh;
        if (!reason && taken.has(name.toLowerCase())) reason = 'name-not-unique';
        spaceReport.push({id: def.id, en: def.en, zh: def.zh, side, region, group: def.group, reason, reach: entry?.reach, members: found.members.map(m => ({...m, name: candidates.find(c => c.id === m.id).name})), notDrawn: found.notDrawn});
        if (reason) continue;
        const [cx, cy, cz] = entry.c, r = spaceRanges[def.id].r, h = r * 1.6, bounds = [[cx - h, cy - h, cz - h], [cx + h, cy + h, cz + h]];   // the box the quiz frames: the range sphere of the layer panel, a little wider
        taken.add(name.toLowerCase());
        const id = `space:${def.id}:${side}`;
        structures.set(id, {id, name, chinese, system: 'space', side, sections: classifySections(region, name, bounds, 'space'), meshIds: [], bounds, source: 'Special regions', space: {id: def.id, members: found.members, notDrawn: found.notDrawn}});
      }
    }
  }

  if (region === 'head-neck') {
    // the default range (app/quiz/headneck-default.json): every other structure, the special regions included, is asked only with 「延伸範圍」
    for (const x of structures.values()) if (!x.contextOnly && !inDefaultRange(x.name)) x.extension = true;
    fs.mkdirSync(new URL('.sites-runtime/', root), {recursive: true});
    fs.writeFileSync(new URL('.sites-runtime/quiz-head-neck-report.json', root), JSON.stringify({
      reasons: HN_EXCLUSION_REASONS,
      asked: [...structures.values()].map(x => ({name: x.name, chinese: x.chinese, system: x.system, side: x.side, sections: x.sections, source: x.source, ...(x.layer ? {layer: x.layer} : {}), meshes: x.meshIds.length})).sort((a, b) => a.name.localeCompare(b.name)),
      excluded: [...new Map(hnExcluded.map(e => [`${e.reason}|${e.side}|${e.name}`, e])).values()].sort((a, b) => a.reason.localeCompare(b.reason) || a.name.localeCompare(b.name)),
    }, null, 1));
  }
  if (region === 'abdomen' || region === 'pelvis') {
    const {aliases, coverage} = requiredAliases(region, [...structures.values()].filter(x => !x.contextOnly));
    for (const [id, a] of aliases) structures.get(id).aliases = a;
    fs.mkdirSync(new URL('.sites-runtime/', root), {recursive: true});
    fs.writeFileSync(new URL(`.sites-runtime/quiz-${region}-report.json`, root), JSON.stringify({
      reasons: TRUNK_EXCLUSION_REASONS,
      asked: [...structures.values()].map(x => ({...(x.contextOnly ? {contextOnly: true} : {}), ...(x.sex ? {sex: x.sex} : {}), name: x.name, chinese: x.chinese, system: x.system, side: x.side, sections: x.sections, source: x.source, ...(x.layer ? {layer: x.layer} : {}), ...(x.aliases ? {aliases: x.aliases} : {}), meshes: x.meshIds.length})).sort((a, b) => a.name.localeCompare(b.name)),
      excluded: [...new Map(trunkReport.excluded.map(e => [`${e.reason}|${e.side}|${e.name}`, e])).values()].sort((a, b) => a.reason.localeCompare(b.reason) || a.name.localeCompare(b.name)),
      requiredCoverage: coverage,
    }, null, 1));
  }
  // A surface mark (groove, notch, tubercle, foramen, a coloured area on a bone or an organ) lies on the structure its package card names as `parent`: the catalogue records which structure of this
  // region that is (`host`), so a scene never draws the mark without it (app/quiz/catalogue.ts withMarkHosts). A host the region does not ask (the manubrium of a head-and-neck mark) is
  // added from the atlas as a structure that is drawn but never asked.
  {
    const cards = JSON.parse(fs.readFileSync(new URL('app/mj-paokao.json', root), 'utf8'));
    const cardOf = x => x.meshIds.map(i => cards[i]).find(c => c && (c.kind === 'landmark' || c.kind === 'region') && c.parent);
    const hostOf = (x, name) => {
      const found = [...structures.values()].filter(h => h !== x && h.name.toLowerCase() === name && !cardOf(h));
      const sameSex = found.filter(h => (h.sex ?? 'male') === (x.sex ?? 'male')), pool = sameSex.length ? sameSex : found;
      return pool.find(h => h.side === x.side) ?? pool.find(h => h.side === 'midline') ?? pool[0];
    };
    for (const x of [...structures.values()]) {
      const card = cardOf(x); if (!card) continue;
      const want = card.parent.toLowerCase();
      if (!hostOf(x, want) && region === 'head-neck') {
        const part = atlas.parts.find(q => cleanName(correctedPartName(q)) === cleanName(card.parent));
        if (part) {
          const chunk = atlas.chunks[part.chunk];
          if (!sourceBuffers.has(part.chunk)) sourceBuffers.set(part.chunk, fs.readFileSync(new URL('public' + chunk.url, root)));
          const raw = sourceBuffers.get(part.chunk), zh = structureProfile(card.parent, part.system, {...part, name: card.parent}).chinese;
          add({id: part.id, name: card.parent, chinese: zh && !/[a-z]/i.test(zh) ? zh : undefined, system: 'skeletal', side: 'midline', bounds: part.bounds, source: 'BodyParts3D', availability: {levels: [], lessons: false, exam: false},
            positions: raw.subarray(part.positions, part.positions + part.vertexCount * 12), normals: raw.subarray(part.normals, part.normals + part.vertexCount * 6), indices: raw.subarray(part.indices, part.indices + part.indexCount * 4)});
          structures.get(groupId('skeletal', card.parent)).viewOnly = true;
        }
      }
      const host = hostOf(x, want);
      if (host) x.host = host.id;
      else console.warn(`quiz ${region}: ${x.name} has no host structure (${card.parent})`);
    }
  }
  const packages = [], sides = region === 'thorax' || region === 'back' || region === 'head-neck' || region === 'abdomen' || region === 'pelvis' || region === 'heart' || region === 'lung' || region === 'brain' || ownModel || ORGAN_IDS.includes(region) ? ['left', 'right', 'midline'] : ['left', 'right'];
  for (const {id: system} of QUIZ_SYSTEMS) for (const side of sides) {
    let buffers = [], bytes = 0, meshes = [];
    const append = data => {
      const padding = (4 - bytes % 4) % 4;
      if (padding) {buffers.push(Buffer.alloc(padding)); bytes += padding;}
      const offset = bytes;
      buffers.push(data); bytes += data.length;
      return offset;
    };
    const flush = () => {
      if (!meshes.length) return;
      const buffer = Buffer.concat(buffers), hash = createHash('sha256').update(buffer).digest('hex').slice(0, 20);
      const name = `quiz-${short}-${hash}.bin`, compressed = gzipSync(buffer, {level: 9});
      fs.writeFileSync(new URL(name, output), buffer);
      fs.writeFileSync(new URL(name + '.gz', output), compressed);
      packages.push({system, side, url: '/models/stream/' + name, gzip: '/models/stream/' + name + '.gz', bytes, gzipBytes: compressed.length, meshes});
      buffers = []; bytes = 0; meshes = [];
    };
    for (const item of items.filter(m => m.system === system && m.side === side)) {
      if (bytes > 420000) flush();
      meshes.push({id: item.id, structureId: item.structureId, positions: append(item.positions), normals: append(item.normals), indices: append(item.indices),
        vertexCount: item.positions.length / 12, indexCount: item.indices.length / 4});
    }
    flush();
  }
  const catalogue = {version: 1, region, structures: [...structures.values()], packages};
  fs.writeFileSync(new URL(def.file, models), JSON.stringify(catalogue));
  const missing = catalogue.structures.filter(s => !s.chinese).length;
  summary.push(`${def.english}: ${catalogue.structures.length} named structures, ${items.length} unchanged meshes, ${(packages.reduce((s, p) => s + p.gzipBytes, 0) / 1e6).toFixed(2)} MB${missing ? `, ${missing} without a Chinese name` : ''}`);
}
for (const g of ['shoulder', 'arm', 'hand', 'lower', 'pelvis', 'head', 'trunk']) for (const def of SPACES.filter(d => d.group === g && !SPACE_REGION[g])) for (const side of ['left', 'right']) spaceReport.push({id: def.id, en: def.en, zh: def.zh, side, region: null, group: g, reason: 'not-limb', members: [], notDrawn: []});
fs.writeFileSync(new URL('.sites-runtime/quiz-spaces-report.json', root), JSON.stringify(spaceReport, null, 1));
// the organ detail structures that the abdomen and the pelvis ask by default are copied into their catalogues (app/quiz/trunk-core.ts)
if (!onlyRegion || onlyRegion === 'abdomen' || onlyRegion === 'pelvis') { const {importTrunkStructures} = await import('./lib/trunk-quiz-imports.mjs'); summary.push(...(await importTrunkStructures(models, output)).filter(l => /copied in|whole/.test(l))); }
console.log('Quiz catalogues — ' + summary.join('; ') + '.');
