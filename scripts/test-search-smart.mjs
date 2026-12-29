// 「更聰明的搜尋」(app/mj-search-smart.ts): when the ordinary search finds nothing, the words of the query are tried in any order, then a typing slip is mended; the ordinary results are never changed.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';

const S = await quizModule('app/mj-search-smart.ts'), M = await quizModule('app/mj-search.ts');
const names = ['Internal carotid artery', 'External carotid artery', 'Common carotid artery', 'Latissimus dorsi', 'Sternocleidomastoid', 'Superior mesenteric artery', 'Median nerve', 'Radial nerve', 'Trapezius', 'Thoracoacromial artery', 'Deltoid', 'Biceps brachii', 'Ligamentum flavum'];
const index = M.buildSearchIndex(names.map((n, i) => ({concept: {id: `c${i}`, name: n, elements: []}, english: n})));
const find = q => S.smartSearch(index, q);
const english = r => r.entries.map(e => e.english);

// the words in any order
assert.deepEqual(english(find('carotid internal')), ['Internal carotid artery']);
assert.deepEqual(english(find('artery superior')), ['Superior mesenteric artery']);
assert.deepEqual(english(find('dorsi latissimus')), ['Latissimus dorsi']);
assert.equal(find('carotid internal').corrected, undefined, 'a reordering mends nothing');
assert.equal(find('artery carotid').entries.length, 3, 'all the carotid arteries, shortest names first');
// a typing slip: one letter off (two for long words), a swap of two letters counts once
assert.deepEqual(english(find('latisimus dorsi')), ['Latissimus dorsi']); assert.equal(find('latisimus dorsi').corrected, 'latissimus dorsi');
assert.deepEqual(english(find('trapezuis')), ['Trapezius'], 'a swap of two letters');
assert.deepEqual(english(find('sternocleidomastiod')), ['Sternocleidomastoid'], 'a long word, a swap at the end');
assert.deepEqual(english(find('mediann nerve')), ['Median nerve']);
assert.deepEqual(english(find('carotd internal')), ['Internal carotid artery'], 'a slip and a different order together');
assert.deepEqual(english(find('deltoyd')), ['Deltoid']);
// what it does not do: invent matches
assert.deepEqual(find('xyzzy').entries, [], 'nothing near: nothing');
assert.deepEqual(find('qwertyuiop').entries, []);
assert.deepEqual(find('del').entries, [], 'a short word is never mended (and the ordinary search finds it as it is)');
assert.deepEqual(find('   ').entries, []);
assert.deepEqual(find('正中神經').entries, [], 'Chinese is searched as typed');
assert.deepEqual(find('latissimus').entries, [], 'a correct word: nothing to mend (the ordinary search finds it)');
assert.deepEqual(find('carot').entries, [], 'a word still being typed is left alone');
// the ordinary search is unchanged: a query it answers is answered by it, the smart search is only the fallback in the panel
assert.deepEqual(M.querySearchIndex(index, 'carotid').map(e => e.english).sort(), ['Common carotid artery', 'External carotid artery', 'Internal carotid artery']);
assert.deepEqual(M.querySearchIndex(index, 'latisimus dorsi'), [], 'the ordinary search still finds nothing for a slip');
// the same order and one result per structure as the ordinary search: the brain, organ and heart models of a structure come after the main model and are dropped as its duplicates
{
  const ent = (n, kind) => ({concept: {id: `${kind ?? 'main'}:${n}`, name: n, elements: []}, english: n, ...(kind ? {kind} : {})});
  const dup = M.buildSearchIndex([ent('Vagus nerve (x)', 'brain'), ent('Vagus nerve (x)'), ent('Vagus nerve (x)', 'organ'), ent('Internal carotid artery', 'brain'), ent('Internal carotid artery'), ent('Internal carotid artery', 'heart'), ent('Ulnar vein'), ent('Ulnar nerve'), ent('Ulnar artery')]);
  const kinds = r => r.entries.map(e => `${e.kind ?? 'main'}:${e.english}`);
  assert.deepEqual(kinds(S.smartSearch(dup, 'nerve vagus')), ['main:Vagus nerve (x)'], 'one result per structure, the main model');
  assert.deepEqual(kinds(S.smartSearch(dup, 'vagas nerve')), ['main:Vagus nerve (x)'], 'a mended word too'); assert.equal(S.smartSearch(dup, 'vagas nerve').corrected, 'vagus nerve');
  assert.deepEqual(kinds(S.smartSearch(dup, 'carotid internal')), ['main:Internal carotid artery']);
  assert.deepEqual(kinds(S.smartSearch(dup, 'carotid internal')), M.querySearchIndex(dup, 'internal carotid artery').map(e => `${e.kind ?? 'main'}:${e.english}`), 'the same list and order as the ordinary search of the full name');
  assert.deepEqual(S.smartSearch(dup, 'ulnr').entries.map(e => e.english), M.querySearchIndex(dup, 'ulnar').map(e => e.english), 'a mended word lists what the ordinary search of the right word lists, in its order');
}
// the Chinese names people type for the internal and external carotid arteries (the site writes 內頸動脈、外頸動脈)
assert.equal(M.chineseMatches('內頸動脈', '頸內動脈'), true); assert.equal(M.chineseMatches('左內頸動脈', '頸內動脈'), true); assert.equal(M.chineseMatches('外頸動脈', '頸外動脈'), true); assert.equal(M.chineseMatches('內頸動脈', '內頸動脈'), true);
assert.equal(M.chineseMatches('內頸動脈', '頸外動脈'), false, 'internal is not external');
// distance
assert.equal(S.editDistance('abcd', 'abcd'), 0); assert.equal(S.editDistance('abcd', 'abdc'), 1); assert.equal(S.editDistance('abcd', 'abxd'), 1); assert.equal(S.editDistance('abcd', 'abcde'), 1); assert.ok(S.editDistance('abcd', 'wxyz') > 2);
// a result limit, and the speed with a big index (typing never waits)
assert.ok(S.smartSearch(index, 'artery carotid', 2).entries.length <= 2);
const big = M.buildSearchIndex(Array.from({length: 4000}, (_, i) => ({concept: {id: `b${i}`, name: `Part${i % 700} branch of ${['alpha', 'beta', 'gamma', 'delta'][i % 4]}${i % 50} artery`, elements: []}, english: `Part${i % 700} branch of ${['alpha', 'beta', 'gamma', 'delta'][i % 4]}${i % 50} artery`})));
S.smartSearch(big, 'warm up');
const t = performance.now(); S.smartSearch(big, 'gamnma12 brnach'); assert.ok(performance.now() - t < 150, `a slip in a big index: ${Math.round(performance.now() - t)} ms`);

// the panel: the fallback runs only when nothing was found, the ordinary rows come first, the note says what happened
const panel = fs.readFileSync('app/search-panel.tsx', 'utf8');
// (and not for a name the site has no model of: the panel says so instead, see test-search-headneck-required)
assert.match(panel, /!items\.length&&!related&&!missing\?smartSearch\(index,deferred,SEARCH_LIMIT\)/, 'only when the ordinary search found nothing');
assert.match(panel, /你是不是要找「\$\{smart\.corrected\}」/, 'it says what it understood');
console.log('Smart search passed: any order of words, typing slips mended, no inventions, ordinary search unchanged, fast on a big index, panel wiring.');
