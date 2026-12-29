import {orderHits, type SearchEntry} from './mj-search';

/** 「更聰明的搜尋」: what the ordinary search does when it finds nothing. Two helps, in this order:
 * 1. the words in any order: "carotid internal" finds "internal carotid artery" (every word of the query is in the name, the order does not matter);
 * 2. a typing slip: "latisimus dorsi" finds "latissimus dorsi" (a word of the query that is no word of any name, and no beginning of one, is replaced by the nearest word that names use, one letter off, two for long words).
 * `corrected` is the query as it was understood, so the panel can say 「你是不是要找…」. Pure functions; the vocabulary is made once per index. */
export interface SmartResult {entries: SearchEntry[]; /** the query with its slips mended (only when a word was replaced) */ corrected?: string}

const words = (text: string) => text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
const vocabularies = new WeakMap<SearchEntry[], Map<string, number>>();
/** Every word of 4 or more letters that the names use, with how many structures use it (a common word wins a tie). */
function vocabulary(index: SearchEntry[]): Map<string, number> {
  let vocab = vocabularies.get(index);
  if (vocab) return vocab;
  vocab = new Map();
  for (const entry of index) for (const w of new Set(words(entry.hay))) if (w.length >= 4) vocab.set(w, (vocab.get(w) ?? 0) + 1);
  vocabularies.set(index, vocab);
  return vocab;
}
/** Edit distance with swaps of two neighbouring letters counting once, stopping early once it passes `max`. */
export function editDistance(a: string, b: string, max = 2): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const prev2: number[] = [], prev: number[] = Array.from({length: b.length + 1}, (_, j) => j);
  let row = prev;
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]; let best = i;
    for (let j = 1; j <= b.length; j++) {
      let v = Math.min(row[j] + 1, cur[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, (prev2[j - 2] ?? Infinity) + 1);
      cur[j] = v; if (v < best) best = v;
    }
    if (best > max) return max + 1;
    prev2.length = 0; prev2.push(...row); row = cur;
  }
  return row[b.length];
}
const allowed = (word: string) => word.length >= 8 ? 2 : word.length >= 4 ? 1 : 0;

/** Entries that contain every word (as a piece of a name), in the order of the ordinary search. */
function containing(index: SearchEntry[], terms: string[], limit: number): SearchEntry[] {
  // the same order and the same one-result-per-structure as the ordinary search (orderHits): a word at the start of a name ranks before one in the middle
  const hits: {entry: SearchEntry; rank: number}[] = [];
  for (const entry of index) if (terms.every(t => entry.hay.includes(t))) hits.push({entry, rank: terms.every(t => entry.hay.startsWith(t) || entry.hay.includes(`\n${t}`)) ? 1 : 2});
  return orderHits(hits, limit);
}
/** The nearest word that names use for a word of the query: itself when some name has it (or begins with it), else the word one or two letters off that most structures use; undefined when there is none. */
function mend(vocab: Map<string, number>, word: string): string | undefined {
  if (vocab.has(word)) return word;
  for (const v of vocab.keys()) if (v.startsWith(word)) return word; // a word still being typed
  const max = allowed(word); if (!max) return undefined;
  let best: {w: string; d: number; n: number} | undefined;
  for (const [v, n] of vocab) {
    const d = editDistance(word, v, max); if (d > max) continue;
    if (!best || d < best.d || (d === best.d && n > best.n)) best = {w: v, d, n};
  }
  return best?.w;
}
export function smartSearch(index: SearchEntry[], query: string, limit = 50): SmartResult {
  const terms = words(query).filter(w => w.length >= 2);
  if (!terms.length || /[^\x00-\x7f]/.test(query)) return {entries: []};   // Chinese is searched as typed; the helps are for English names
  // 1. the same words in any order (a query of one word has nothing to reorder)
  if (terms.length > 1) {const hits = containing(index, terms, limit); if (hits.length) return {entries: hits};}
  // 2. a typing slip
  const vocab = vocabulary(index), fixed = terms.map(t => mend(vocab, t));
  if (fixed.some(f => f === undefined)) return {entries: []};
  const mended = fixed as string[];
  if (mended.every((w, i) => w === terms[i])) return {entries: []};
  const hits = containing(index, mended, limit);
  return hits.length ? {entries: hits, corrected: mended.join(' ')} : {entries: []};
}
