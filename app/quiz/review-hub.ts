/** 我要溫: every structure the learner got wrong, answered with a hint or marked 需重溫, from learning (the pass tests), the Quiz and the mock exam, gathered in one place and cut by region and group.
 * Nothing is stored here: the source is the mistake lists the three modes already keep (app/quiz/mistakes.ts, one list for each region and level), so no answer record can get lost by this page. */
import type {QuizSectionDef, QuizStructure} from './catalogue';
import {addMistakes, scopeOf} from './mistakes';

export const REVIEW_HASH = '#/review';
const PREFIX = 'mj-quiz-mistakes:';
type Store = Pick<Storage, 'getItem'> & Partial<Pick<Storage, 'key' | 'length'>>;
const local = (): Store | null => { try { return typeof localStorage === 'undefined' ? null : localStorage; } catch { return null; } };

/** The structures to review, by region: the union of the mistake lists of every level (find, lessons, typed name and the mock exam). Reads only. */
export function scanReview(store: Store | null = local()): Record<string, string[]> {
  const out: Record<string, Set<string>> = {};
  if (!store || typeof store.length !== 'number' || !store.key) return {};
  for (let i = 0; i < store.length; i++) {
    const key = store.key(i), m = key ? /^mj-quiz-mistakes:(.+):L[123]$/.exec(key) : null;
    if (!key || !m) continue;
    try {
      const list = JSON.parse(store.getItem(key) ?? '[]');
      if (Array.isArray(list)) for (const id of list) if (typeof id === 'string') (out[m[1]] ??= new Set()).add(id);
    } catch { /* an unreadable list is left as it is */ }
  }
  return Object.fromEntries(Object.entries(out).map(([region, ids]) => [region, [...ids]]));
}
export const reviewTotal = (byRegion: Record<string, string[]>) => Object.values(byRegion).reduce((n, ids) => n + ids.length, 0);

export interface ReviewGroup {id: string; label: string; english: string; structures: QuizStructure[]}
/** The groups of one region's review list. For now a group is the section of the region (the first section a structure belongs to); structures of no listed section go to 其他. */
export function groupReview(structures: QuizStructure[], sections: QuizSectionDef[], ids: Iterable<string>): ReviewGroup[] {
  const want = new Set(ids), byId = new Map(structures.map(s => [s.id, s])), groups = new Map<string, ReviewGroup>();
  const real = sections.filter(s => s.id !== 'all');
  for (const id of want) {
    const s = byId.get(id); if (!s) continue;
    const section = real.find(x => s.sections.includes(x.id as QuizStructure['sections'][number])), gid = section?.id ?? 'other';
    if (!groups.has(gid)) groups.set(gid, {id: gid, label: section?.label ?? '其他', english: section?.english ?? 'Other', structures: []});
    groups.get(gid)!.structures.push(s);
  }
  const order = new Map(real.map((s, i) => [s.id, i]));
  return [...groups.values()].sort((a, b) => (order.get(a.id) ?? 999) - (order.get(b.id) ?? 999));
}
/** The structures of a review round for one group ('all' = the whole list of the region). */
export function reviewRound(structures: QuizStructure[], sections: QuizSectionDef[], ids: Iterable<string>, group: string): QuizStructure[] {
  const groups = groupReview(structures, sections, ids);
  return group === 'all' ? groups.flatMap(g => g.structures) : groups.find(g => g.id === group)?.structures ?? [];
}
/** The address of 「只溫這組」: the lesson page of the region, started as a review of that group. */
export const reviewStartHash = (region: string, group: string) => `#/learn/${region}?review=${encodeURIComponent(group)}`;
export const reviewGroupOf = (hash: string): string | null => {const m = /[?&]review=([^&]+)/.exec(hash); return m ? decodeURIComponent(m[1]) : null;};

/** A structure answered right in a review round leaves the review list of every level of its region (find, lessons, typed name); nothing else in any list changes. */
export function solveEverywhere(region: string, ids: string[], store?: Parameters<typeof addMistakes>[3]) {
  for (const level of [1, 2, 3] as const) addMistakes(scopeOf(region, level), [], ids, store);
}
