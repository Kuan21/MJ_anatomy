// 資訊卡的「伴行結構」(app/quiz/companions.ts): the groups of structures that run together are well formed, and a card lists only the other members that the region's model has.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';

const C = await quizModule('app/quiz/companions.ts'), T = await quizModule('app/quiz/trunk-core.ts');
const ids = new Set();
for (const g of C.COMPANION_GROUPS) {
  assert.ok(!ids.has(g.id), `${g.id}: group ids are unique`); ids.add(g.id);
  assert.ok(g.where && /[㐀-鿿]/.test(g.where), `${g.id}: says in plain Chinese where they run together`);
  assert.ok(g.names.length >= 2, `${g.id}: a group has at least two structures`);
  assert.equal(new Set(g.names).size, g.names.length, `${g.id}: no name twice`);
  for (const n of g.names) assert.equal(n, T.coreKey(n), `${g.id}: "${n}" is a plain name (lower case, no left or right)`);
  assert.ok(!/共筆|筆記|跑考|課堂/.test(g.where), 'no words of the notes');
}
assert.ok(C.COMPANION_GROUPS.length >= 30, 'the common sheaths, canals and bundles');

const make = (name, chinese) => ({id: name, name, chinese, system: 'nervous', side: 'midline', sections: ['all'], meshIds: [name], bounds: [[0, 0, 0], [1, 1, 1]], source: 'x'});
const catalogue = {structures: [make('Left ulnar nerve', '左尺神經'), make('Right ulnar nerve', '右尺神經'), make('Left ulnar artery', '左尺動脈'), make('Right ulnar artery', '右尺動脈'), make('Left ulnar vein', '左尺靜脈'), make('Superior ulnar collateral artery', '上尺側副動脈'), make('Median nerve', '正中神經')]};
const rows = C.companionsOf(catalogue, catalogue.structures[0]);
assert.deepEqual(rows.map(r => r.id).sort(), ['elbow-ulnar', 'forearm-ulnar'], 'every group the structure is in');
const forearm = rows.find(r => r.id === 'forearm-ulnar');
assert.deepEqual(forearm.items.map(i => i.english), ['Ulnar artery', 'Ulnar vein'], 'the others of the group, side words taken out, once each');
assert.deepEqual(forearm.items.map(i => i.chinese), ['尺動脈', '尺靜脈'], 'the Chinese name without 左／右');
assert.ok(forearm.items.every(i => i.english !== 'Ulnar nerve'), 'never the structure itself');
assert.deepEqual(rows.find(r => r.id === 'elbow-ulnar').items.map(i => i.english), ['Superior ulnar collateral artery']);
// a member the model does not have is not shown; a structure in no group has no row; a group with nothing left has no row
assert.deepEqual(C.companionsOf(catalogue, {name: 'Median nerve'}), [], 'the brachial artery and vein are not in this catalogue: nothing to show');
assert.deepEqual(C.companionsOf(catalogue, {name: 'Right ulnar artery'}).map(r => r.id), ['forearm-ulnar'], 'the artery sees the nerve and vein of the forearm; the collateral artery belongs to the nerve at the elbow');
assert.deepEqual(C.companionsOf(catalogue, {name: 'Biceps brachii'}), []);
assert.deepEqual(C.companionsOf({structures: []}, {name: 'Ulnar nerve'}), []);

// the card shows them only when it is given the catalogue; the pages give it
const parts = fs.readFileSync('app/quiz/parts.tsx', 'utf8');
assert.match(parts, /companionsOf\(catalogue, structure\)/, 'the card asks for the companions');
assert.match(parts, /<h3>伴行結構<\/h3>/, 'and calls them what they are');
assert.match(fs.readFileSync('app/quiz/learn.tsx', 'utf8'), /<AnswerCard structure=\{target\} lesson catalogue=\{catalogue\}\/>/);
assert.match(fs.readFileSync('app/quiz/page.tsx', 'utf8'), /<AnswerCard structure=\{target\} catalogue=\{catalogue\}\/>/);
// hyphen-insensitive: the site spells both "supra-orbital" and "supraorbital"
const hy = {structures: [make('Supraorbital artery', '眶上動脈'), make('Supra-orbital nerve', '眶上神經')]};
assert.ok(C.companionsOf(hy, {name: 'Supraorbital artery'}).length >= 1, 'two spellings of one name are one name');
// the intracranial carotid and the vagus are not in the carotid sheath: the brain bank does not show it
const sheath = {structures: [make('Common carotid artery', '總頸動脈'), make('Internal carotid artery', '內頸動脈'), make('Internal jugular vein', '內頸靜脈')]};
assert.ok(C.companionsOf({...sheath, region: 'head-neck'}, {name: 'Common carotid artery'}).some(r => r.id === 'carotid-sheath'), 'the neck shows the carotid sheath');
assert.ok(!C.companionsOf({...sheath, region: 'brain'}, {name: 'Internal carotid artery'}).some(r => r.id === 'carotid-sheath'), 'the brain bank does not');
assert.ok(!C.COMPANION_GROUPS.some(g => g.id === 'recurrent-laryngeal'), 'crossing structures are not companions');

// every member must be a real site name: a name of a question bank or of the site's own structure lists (checked when the generated banks exist, as in CI)
const banks = fs.readdirSync('public/models').filter(f => /^quiz-.*\.json$/.test(f));
if (banks.length) {
  const have = new Set(), add = v => { if (typeof v === 'string') have.add(C.companionKey(v)); else if (Array.isArray(v)) v.forEach(add); else if (v && typeof v === 'object') Object.values(v).forEach(add); };
  for (const f of banks) { const d = JSON.parse(fs.readFileSync(`public/models/${f}`, 'utf8')); for (const s of d.structures ?? []) have.add(C.companionKey(s.name)); }
  for (const f of fs.readdirSync('app').filter(f => /^mj-.*\.json$/.test(f))) add(JSON.parse(fs.readFileSync(`app/${f}`, 'utf8')));
  const missing = [];
  for (const g of C.COMPANION_GROUPS) for (const n of g.names) if (!have.has(C.companionKey(n))) missing.push(`${g.id}: ${n}`);
  assert.deepEqual(missing, [], 'members that no question bank or structure list has');
}

// a card with no text (「資料整理中」) lists the companions too, and shows no empty column when there are none
const partsSrc = fs.readFileSync('app/quiz/parts.tsx', 'utf8');
const pending = partsSrc.slice(partsSrc.indexOf('if (lesson && blank)'), partsSrc.indexOf('</section>;', partsSrc.indexOf('if (lesson && blank)')));
assert.match(pending, /<ContentPending\/>[\s\S]*<CompanionList rows=\{companions\}\/>/, 'the pending card also lists the companions');
assert.match(partsSrc, /function CompanionList[\s\S]*?if \(!rows\.length\) return null;/, 'no members, no empty column');
assert.equal((partsSrc.match(/<CompanionList /g) ?? []).length, 2, 'the full card and the pending card both use the one list');

// one order for the members: artery, vein, nerve (the rest last); a group that lists them by position says so in 「where」
const rank = n => /arter(y|ies)/.test(n) ? 0 : /\bveins?\b|venous/.test(n) ? 1 : /nerves?\b|cord of brachial plexus/.test(n) ? 2 : 3;
for (const g of C.COMPANION_GROUPS) {
  const ranks = g.names.map(rank), sorted = [...ranks].sort((a, b) => a - b);
  if (JSON.stringify(ranks) !== JSON.stringify(sorted)) assert.match(g.where, /由上而下|由淺到深|(由[^，；。（）]*|)(依序|而內|向後|向前)/, `${g.id}: a group not listed as artery, vein, nerve says in 「where」 which order it follows`);
}
// the axillary sheath holds the artery and the cords of the plexus, not the vein
const axSheath = C.COMPANION_GROUPS.find(g => g.id === 'axillary-sheath');
assert.ok(axSheath.names.includes('axillary artery') && !axSheath.names.includes('axillary vein') && axSheath.names.some(n => /cord of brachial plexus/.test(n)), 'axillary sheath: artery and cords');

console.log('Companions passed: well-formed groups, only members the model has, never itself, card wiring.');
