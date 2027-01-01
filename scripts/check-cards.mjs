// Data-card consistency: a structure's card must be of its own kind. Catches a card borrowed from another structure whose name it merely contains
// (the left circumflex scapular artery showing the scapula's bone card). Fails the build on any mismatch.
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';
const {normalizeAtlasSystems} = await quizModule('app/mj-system-classifier.ts');
const {structureProfile, cardExtraFor} = await quizModule('app/mj-structure-info.ts');
const {correctedPartName} = await quizModule('app/mj-part-regions.ts');
const atlas = normalizeAtlasSystems(JSON.parse(fs.readFileSync(new URL('../public/models/atlas.json', import.meta.url), 'utf8')));
const FAMILY = {Muscle: ['muscular', 'cardiac'], Nerve: ['nervous'], Bone: ['skeletal'], Vein: ['venous']};
const bad = [];
const VARIATION = JSON.parse(fs.readFileSync(new URL('../app/mj-vessel-variation.json', import.meta.url), 'utf8'));
for (const p of atlas.parts) {
  const name = correctedPartName(p), card = structureProfile(name, p.system, {...p, name}), family = card.category.match(/^[A-Za-z]+/)?.[0], n = name.toLowerCase();
  const kind = /\b(artery|arteries)\b/.test(n) ? 'arterial' : /\bvein\b/.test(n) ? 'venous' : /\bnerve\b/.test(n) ? 'nervous' : /\bmuscle\b/.test(n) ? 'muscular' : null;
  if ((FAMILY[family] && !FAMILY[family].includes(p.system)) || (kind && kind !== p.system)) bad.push(`${p.id} ${name} [${p.system}] shows "${card.category}"`);
}
// Field names follow the kind of structure (muscle: origin / insertion / innervation / action; vessel: origin / course / [main branches] / territory; nerve: roots / course / supply;
// space: boundaries / location / contents) and no card shows an empty field.
{
  const zlib = await import('node:zlib'), stream = JSON.parse(zlib.gunzipSync(fs.readFileSync(new URL('../public/models/paokao/paokao-stream.json.gz', import.meta.url)))), cards = JSON.parse(fs.readFileSync(new URL('../app/mj-paokao.json', import.meta.url), 'utf8'));
  const LABELS = {muscle: ['起點', '止點', '神經支配', '作用'], tendon: ['起點', '走向與通道', '止點', '功能'], artery: ['來源', '走向', '主要分支', '供應範圍'], vein: ['來源', '走向', '主要分支', '引流範圍'], nerve: ['神經根', '走向', '支配範圍'], space: ['邊界', '位置', '內容物'], organ: ['位置', '構造／毗鄰關係', '血液供應／神經'], gland: ['位置', '構造／毗鄰關係', '血液供應／神經'], landmark: ['所在骨骼', '描述', '附著構造', '相關構造']};
  for (const part of stream.parts) {
    const card = cards[part.id]; if (!card || !LABELS[card.kind]) continue;
    const profile = structureProfile(card.name, part.system, part), got = profile.facts.map(f => f.labelZh);
    // a field of the structure's own quiz card text (app/quiz/card-data.ts, the text the main card and the quiz share) is its own, not borrowed: the lumbar plexus card
    // there lists 來源 and 主要分支 (a surface mark never takes that text: app/mj-structure-info.ts isSurfaceMark)
    const own = cardExtraFor(card.name) ?? {};
    // 變異 belongs only on a vessel with a note of its own in app/mj-vessel-variation.json (written by scripts/build-blood-flow.mjs), and must show exactly that note
    const varies = VARIATION[part.name], shown = profile.facts.find(f => f.labelZh === '變異')?.valueZh, noted = l => l === '變異' && !!varies && shown === varies.zh;
    const extra = got.filter(l => !LABELS[card.kind].includes(l) && l !== '模型末端' && !(l in own) && !noted(l)), empty = profile.facts.filter(f => !f.valueEn || !f.valueZh).map(f => f.labelZh);
    if (extra.length || empty.length) bad.push(`${part.id} ${card.name} (${card.kind}) has fields ${got.join('／')}${empty.length ? '; empty: ' + empty.join('／') : ''}`);
    if (card.kind === 'landmark' && !(got.includes('所在骨骼') && got.includes('描述'))) bad.push(`${part.id} ${card.name} must show its bone and a description`);
    // a muscle shows all four fields; the 血液供應 field of its own quiz card text may be added (user 2026-12-09), the way `own` fields are accepted above
    if (card.kind === 'muscle' && (!LABELS.muscle.every(l => got.includes(l)) || got.some(l => !LABELS.muscle.includes(l) && !(l === '血液供應' && l in own)))) bad.push(`${part.id} ${card.name} must show origin, insertion, innervation and action`);
  }
}
// No card of any structure of the runtime atlas shows a field without content (in either language): the build of every card drops them.
{
  const zlib = await import('node:zlib'), stream = JSON.parse(zlib.gunzipSync(fs.readFileSync(new URL('../public/models/paokao/paokao-stream.json.gz', import.meta.url))));
  for (const p of [...atlas.parts, ...stream.parts]) {
    const name = correctedPartName(p), card = structureProfile(name, p.system, {...p, name}), empty = card.facts.filter(f => !(f.valueEn || '').trim() && !(f.valueZh || '').trim());
    if (empty.length) bad.push(`${p.id} ${name} shows empty field(s): ${empty.map(f => f.labelZh).join('／')}`);
  }
}
if (bad.length) { console.error(`${bad.length} data cards do not match their structure:\n - ${bad.slice(0, 20).join('\n - ')}`); process.exit(1); }
console.log(`Data cards OK: ${atlas.parts.length} structures show a card of their own kind.`);
