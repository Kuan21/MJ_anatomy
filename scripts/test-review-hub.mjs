// 我要溫: the review list is the union of the mistake lists the Quiz, the lessons and the mock exam keep; reading it never changes them, a group's round is exactly the structures of that group,
// and a structure answered correctly leaves only its own list entry (no answer record is lost).
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';
const R = await quizModule('app/quiz/review-hub.ts'), M = await quizModule('app/quiz/mistakes.ts');
const fake = () => { const m = new Map(); return {getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => void m.set(k, String(v)), removeItem: k => void m.delete(k), key: i => [...m.keys()][i] ?? null, get length() { return m.size; }, _m: m}; };
const store = fake();
M.saveMistakes('abdomen:L1', ['a', 'b'], store); M.saveMistakes('abdomen:L2', ['b', 'c'], store); M.saveMistakes('abdomen:L3', ['d'], store); M.saveMistakes('pelvis:L3', ['x'], store);
store.setItem('mj-quiz-mistakes-migrated:L2-to-L3', 'done'); store.setItem('mj-learn-extended', '1'); store.setItem('mj-quiz-mistakes:abdomen:bad', '["z"]');
const before = JSON.stringify([...store._m]);
const scan = R.scanReview(store);
assert.deepEqual(Object.keys(scan).sort(), ['abdomen', 'pelvis']);
assert.deepEqual([...scan.abdomen].sort(), ['a', 'b', 'c', 'd'], 'the union of levels 1, 2 and 3 without duplicates');
assert.equal(R.reviewTotal(scan), 5);
assert.equal(JSON.stringify([...store._m]), before, 'reading the review list changes nothing that is stored');
// a corrupt list is skipped, the others still count
store.setItem('mj-quiz-mistakes:pelvis:L1', '{broken'); assert.deepEqual(R.scanReview(store).pelvis, ['x']);
assert.deepEqual(R.scanReview(null), {}, 'no storage: an empty list, no error');
// solving one structure removes only that one from the lists that held it
M.addMistakes('abdomen:L1', [], ['b'], store); M.addMistakes('abdomen:L2', [], ['b'], store);
assert.deepEqual([...R.scanReview(store).abdomen].sort(), ['a', 'c', 'd']);
// a right answer in a review round removes the structure from every level of its region and nothing else
M.saveMistakes('abdomen:L1', ['a', 'c'], store); M.saveMistakes('abdomen:L2', ['a'], store); M.saveMistakes('abdomen:L3', ['a', 'd'], store); M.saveMistakes('pelvis:L1', ['a'], store);
R.solveEverywhere('abdomen', ['a'], store);
assert.deepEqual([...R.scanReview(store).abdomen].sort(), ['c', 'd'], 'solved structure gone from levels 1, 2 and 3');
assert.deepEqual(M.loadMistakes('pelvis:L1', store), ['a'], 'another region keeps its own entry');
// groups
const s = (id, sections) => ({id, name: id, sections});
const structures = [s('a', ['gut']), s('c', ['vessels']), s('d', ['gut', 'bones']), s('e', ['nerves']), s('q', ['unknown'])];
const sections = [{id: 'all', label: '全部', english: 'All'}, {id: 'gut', label: '消化道', english: 'Gut'}, {id: 'vessels', label: '血管', english: 'Vessels'}, {id: 'nerves', label: '神經', english: 'Nerves'}];
const groups = R.groupReview(structures, sections, ['a', 'c', 'd', 'q', 'missing']);
assert.deepEqual(groups.map(g => [g.id, g.structures.map(x => x.id)]), [['gut', ['a', 'd']], ['vessels', ['c']], ['other', ['q']]], 'ordered as the region lists its sections; unknown ids dropped');
assert.deepEqual(R.reviewRound(structures, sections, ['a', 'c', 'd'], 'gut').map(x => x.id), ['a', 'd']);
assert.deepEqual(R.reviewRound(structures, sections, ['a', 'c', 'd'], 'all').map(x => x.id).sort(), ['a', 'c', 'd']);
assert.deepEqual(R.reviewRound(structures, sections, ['a'], 'nerves'), []);
// RH-01: the old 頭頸 lists (before 頭 and 頸 were split) stay on the page: found under both, and solving clears the old list too
const old = fake(); M.saveMistakes('head-neck:L1', ['h1', 'n1'], old); M.saveMistakes('head:L3', ['h2'], old);
const oldScan = R.scanReview(old);
assert.equal(oldScan['head-neck'], undefined, 'no hidden region on the page');
assert.deepEqual([...oldScan.head].sort(), ['h1', 'h2', 'n1']); assert.deepEqual([...oldScan.neck].sort(), ['h1', 'n1']);
R.solveEverywhere('head', ['h1'], old);
assert.deepEqual(M.loadMistakes('head-neck:L1', old), ['n1'], 'solved in 頭: gone from the old list as well');
// RH-02: a pair is listed without its side
 assert.equal(R.plainName('右胸鎖乳突肌'), '胸鎖乳突肌'); assert.equal(R.plainName('Right ventricle of heart'), 'Ventricle of heart'); assert.equal(R.plainName('Left sternocleidomastoid'), 'Sternocleidomastoid'); assert.equal(R.plainName('lateral rectus'), 'lateral rectus'); assert.equal(R.plainName('Deep part of right masseter'), 'Deep part of masseter'); assert.equal(R.plainName('Inferior branch of left oculomotor nerve'), 'Inferior branch of oculomotor nerve');
// groups of a region with a table (頭, 頸): the lessons of the 按類型 map
const lesson = (key, zh, ids) => ({key, zh, en: key, items: ids.map(id => ({key: id, id, ids: [id]})), ids});
const byLesson = R.groupReview(structures, sections, ['a', 'c', 'q'], [lesson('nerve-1', '腦神經', ['c']), lesson('bone-1', '顱骨', ['a'])]);
assert.deepEqual(byLesson.map(g => [g.id, g.label, g.structures.map(x => x.id)]), [['nerve-1', '腦神經', ['c']], ['bone-1', '顱骨', ['a']], ['other', '其他', ['q']]]);
assert.deepEqual(R.reviewRound(structures, sections, ['a', 'c'], 'bone-1', [lesson('bone-1', '顱骨', ['a'])]).map(x => x.id), ['a']);
// a structure that is only drawn in a part (viewOnly) is not listed there
assert.deepEqual(R.groupReview([{id: 'v', name: 'v', sections: ['gut'], viewOnly: true}, s('a', ['gut'])], sections, ['v', 'a']).flatMap(g => g.structures.map(x => x.id)), ['a']);
// the address of 「只溫這組」
assert.equal(R.reviewStartHash('abdomen', 'gut'), '#/learn/abdomen?review=gut'); assert.equal(R.reviewGroupOf('#/learn/abdomen?review=gut'), 'gut'); assert.equal(R.reviewGroupOf('#/learn/abdomen'), null);
assert.equal(R.REVIEW_HASH, '#/review');
console.log('review hub passed: union of every level, read-only, group rounds, solved structures leave only their own entry');
