import {defaultStore, loadResults, type Store} from './lesson-progress';
import type {Lesson} from './lessons';

/** 學習（關卡地圖）: pass rule, unlock chain and saved progress. Pure rules with an injectable storage, so that they can be tested.
 * The learn progress is stored per region under `mj-learn:<region>`; the older star results of the guided-lessons level (`mj-quiz-lessons:<region>`) are read as well, so
 * nothing a learner already cleared is lost (two stars there meant 80% or more, which is the pass rule here). */
export const PASS_RATE = 0.8;
export type LessonStep = 'know' | 'practice' | 'test';
export interface LessonProgress {
  /** Set when the lesson was opened; a lesson that was started and not passed is shown as in progress. */
  started?: string;
  passed: boolean;
  /** Best result of the pass test, in percent. */
  best: number;
  tries: number;
  at: string;
}
export type ProgressMap = Record<string, LessonProgress>;
const KEY = (region: string) => `mj-learn:${region}`;
const SETTINGS = 'mj-learn-settings';

export const passes = (correct: number, total: number) => total > 0 && correct / total >= PASS_RATE;
export const percentOf = (correct: number, total: number) => total > 0 ? Math.round(correct / total * 100) : 0;

function read<T>(key: string, fallback: T, store: Store | null): T {
  try {const raw = store?.getItem(key); return raw ? (JSON.parse(raw) as T) : fallback;} catch {return fallback;}
}
export function loadProgress(region: string, store: Store | null = defaultStore()): ProgressMap {
  const out: ProgressMap = {};
  // lessons cleared with two or three stars in the old level 2 count as passed
  const legacy = loadResults(region, store);
  for (const [key, r] of Object.entries(legacy)) if (r && typeof r === 'object' && (r.stars ?? 0) >= 2) out[key] = {passed: true, best: Math.max(80, Math.round(r.accuracy ?? 80)), tries: 1, at: String(r.at ?? '')};
  const value = read<unknown>(KEY(region), {}, store);
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    for (const [key, p] of Object.entries(value as Record<string, LessonProgress>)) {
      if (!p || typeof p !== 'object') continue;
      const old = out[key];
      out[key] = {started: typeof p.started === 'string' ? p.started : undefined, passed: !!p.passed || !!old?.passed, best: Math.max(Number(p.best) || 0, old?.best ?? 0), tries: Number(p.tries) || 0, at: String(p.at ?? '')};
    }
  }
  return out;
}
export function saveProgress(region: string, progress: ProgressMap, store: Store | null = defaultStore()) {
  try {store?.setItem(KEY(region), JSON.stringify(progress));} catch {/* storage unavailable or full: progress lives only for this session */}
}
/** Opening a lesson marks it as in progress. */
export function markStarted(progress: ProgressMap, key: string, day: string): ProgressMap {
  const old = progress[key];
  return {...progress, [key]: {passed: old?.passed ?? false, best: old?.best ?? 0, tries: old?.tries ?? 0, at: old?.at ?? '', started: old?.started ?? day}};
}
/** The result of a pass test: the best score and the pass flag are kept (a worse later attempt never takes a pass away). */
export function recordTest(progress: ProgressMap, key: string, correct: number, total: number, day: string): ProgressMap {
  const old = progress[key], pct = percentOf(correct, total);
  return {...progress, [key]: {started: old?.started ?? day, passed: (old?.passed ?? false) || passes(correct, total), best: Math.max(old?.best ?? 0, pct), tries: (old?.tries ?? 0) + 1, at: day}};
}

export type LessonState = 'passed' | 'current' | 'locked';
/** Within one category the lessons form a chain: the first is open, every other one opens when the one before it is passed. `unlockAll` opens everything. */
export function stateOf(lessons: Pick<Lesson, 'key'>[], index: number, keyOf: (l: Pick<Lesson, 'key'>) => string, progress: ProgressMap, unlockAll = false): LessonState {
  if (progress[keyOf(lessons[index])]?.passed) return 'passed';
  if (unlockAll || index === 0 || progress[keyOf(lessons[index - 1])]?.passed) return 'current';
  return 'locked';
}
/** Lessons of every category in order, with the state of each; the structure of the map. */
export function mapOf(lessons: Lesson[], keyOf: (l: Pick<Lesson, 'key'>) => string, progress: ProgressMap, unlockAll = false) {
  const groups = new Map<string, Lesson[]>();
  // the map by chapter groups by chapter (the lessons of one chapter form a chain); the map by kind groups by category
  for (const l of lessons) {const group = l.chapter?.id ?? l.category; groups.set(group, [...(groups.get(group) ?? []), l]);}
  return [...groups.entries()].map(([category, items]) => ({category, items: items.map((lesson, i) => ({lesson, state: stateOf(items, i, keyOf, progress, unlockAll)}))}));
}
/** 「繼續上次的關卡」: the lesson that was opened last on this map (by kind or by chapter, each remembers its own) is where the learner goes on. A lesson that was passed since leads to the next open lesson of the map, one that is
 * locked or no longer on the map to nothing (the button is not shown). `map` is what mapOf returns. */
const LAST = (region: string, mode: string) => `mj-learn-last:${region}:${mode}`;
export function loadLast(region: string, mode: string, store: Pick<Storage, 'getItem'> | null = defaultStoreOf()): string | null {
  try {const v = store?.getItem(LAST(region, mode)); return v && typeof v === 'string' ? v : null;} catch {return null;}
}
export function saveLast(region: string, mode: string, key: string, store: Pick<Storage, 'setItem'> | null = defaultStoreOf()) {
  try {store?.setItem(LAST(region, mode), key);} catch {/* not remembered */}
}
/** 「繼續上次」 on the 學習 entrance: the last lesson opened anywhere (region, map kind, key and its name), so the entrance can lead back to it without loading any region. */
export interface LearnVisit {region: string; mode: string; key: string; zh: string; en: string; at: number}
const VISIT = 'mj-learn-visit';
export function saveVisit(visit: LearnVisit, store: Pick<Storage, 'setItem'> | null = defaultStoreOf()) {
  try {store?.setItem(VISIT, JSON.stringify(visit));} catch {/* not remembered */}
}
export function loadVisit(store: Pick<Storage, 'getItem'> | null = defaultStoreOf()): LearnVisit | null {
  try {
    const v = JSON.parse(store?.getItem(VISIT) ?? 'null') as Partial<LearnVisit> | null;
    return v && typeof v.region === 'string' && typeof v.key === 'string' && typeof v.zh === 'string' ? {region: v.region, mode: String(v.mode ?? ''), key: v.key, zh: v.zh, en: String(v.en ?? ''), at: Number(v.at) || 0} : null;
  } catch {return null;}
}
export function continueLesson<L extends {key: string}>(map: {items: {lesson: L; state: LessonState}[]}[], last: string | null): {lesson: L; state: LessonState} | undefined {
  if (!last) return undefined;
  const flat = map.flatMap(g => g.items), at = flat.findIndex(i => i.lesson.key === last);
  if (at < 0) return undefined;
  if (flat[at].state === 'current') return flat[at];
  if (flat[at].state === 'locked') return undefined;
  return flat.slice(at + 1).find(i => i.state === 'current');
}
/** The structures of a lesson that the learner got wrong in the Quiz, the pass test or the mock exam and has not answered correctly since. */
export const needReview = (ids: string[], flagged: Set<string>) => ids.filter(id => flagged.has(id));

/** The learning map counts a left–right pair as ONE item. Progress that was saved when the two sides were two items is carried over by name: a lesson of the new cut is passed when at least
 * PASS_RATE of its items (names without left and right) were in lessons that were passed before; the best score and the number of tries are the highest of the old lessons it takes items from,
 * and it is "started" when any of them was. Progress of other scopes is not touched. Pure: `legacy` and `current` are the lessons of the old and the new cut of the same scope. */
export function migrateProgress(progress: ProgressMap, keyOf: (l: {key: string}) => string, legacy: {key: string; itemKeys: string[]}[], current: {key: string; itemKeys: string[]}[]): ProgressMap {
  const out: ProgressMap = {...progress}, old = legacy.map(l => ({l, p: progress[keyOf(l)]}));
  for (const cur of current) {
    const keys = new Set(cur.itemKeys), touching = old.filter(o => o.p && o.l.itemKeys.some(k => keys.has(k)));
    if (!touching.length) {delete out[keyOf(cur)]; continue;}
    const passedKeys = new Set(touching.filter(o => o.p!.passed).flatMap(o => o.l.itemKeys)), covered = cur.itemKeys.filter(k => passedKeys.has(k)).length;
    const started = touching.map(o => o.p!.started).filter((s): s is string => !!s).sort()[0], at = touching.map(o => o.p!.at).filter(Boolean).sort().at(-1) ?? '';
    out[keyOf(cur)] = {passed: cur.itemKeys.length > 0 && covered / cur.itemKeys.length >= PASS_RATE, best: Math.max(...touching.map(o => o.p!.best || 0)), tries: Math.max(...touching.map(o => o.p!.tries || 0)), at, ...(started ? {started} : {})};
  }
  return out;
}
const PAIR_MARK = (region: string) => `mj-learn-pairs:${region}`;
/** Runs the migration once per region (a mark is saved), and saves the result. */
export function migrateOnce(region: string, progress: ProgressMap, run: () => ProgressMap, store: Store | null = defaultStore()): ProgressMap {
  try {
    if (!store || store.getItem(PAIR_MARK(region))) return progress;
    const next = Object.keys(progress).length ? run() : progress;
    if (next !== progress) saveProgress(region, next, store);
    store.setItem(PAIR_MARK(region), '1');
    return next;
  } catch {return progress;}
}

const GROUP_MARK = (region: string, scope: string) => `mj-learn-groups:${region}:${scope}`;
/** The map by kind of a region was recut into anatomical groups (app/quiz/lesson-groups.ts). Progress saved for the old cut (by position) is carried over by item name once per scope (a mark is saved): a lesson of the new cut is passed
 * when at least PASS_RATE of its items were in passed lessons of the old cut. A new lesson that already has progress (from the older migration of left–right pairs) keeps it. Pure apart from the store. */
export function migrateGroupsOnce(region: string, scope: string, progress: ProgressMap, run: () => ProgressMap, newKeys: string[], store: Store | null = defaultStore()): ProgressMap {
  try {
    if (!store || store.getItem(GROUP_MARK(region, scope))) return progress;
    let next = progress;
    if (Object.keys(progress).length) {
      next = run();
      for (const k of newKeys) if (progress[k]) next[k] = progress[k];
      saveProgress(region, next, store);
    }
    store.setItem(GROUP_MARK(region, scope), '1');
    return next;
  } catch {return progress;}
}

const GROUP_MARK2 = (region: string, scope: string) => `mj-learn-groups2:${region}:${scope}`;
/** The groups were recut once more (the second cut, after the first shipped): a device that already carried its progress over to the FIRST cut (its mark is set) carries it over again, by item name, from the first cut's lessons (`run` rebuilds them from
 * lesson-groups-v1.ts) to the current ones, so a lesson passed in the first cut stays passed; a lesson of the current cut whose key did not change but whose items did is judged by its items too. A device that never used the groups is not touched here
 * (migrateGroupsOnce carries its position-cut progress). Runs once per scope (a mark is saved). Pure apart from the store. */
export function migrateGroupsV2Once(region: string, scope: string, progress: ProgressMap, run: () => ProgressMap, store: Store | null = defaultStore()): ProgressMap {
  try {
    if (!store || store.getItem(GROUP_MARK2(region, scope))) return progress;
    let next = progress;
    if (store.getItem(GROUP_MARK(region, scope)) && Object.keys(progress).length) {next = run(); saveProgress(region, next, store);}
    store.setItem(GROUP_MARK2(region, scope), '1');
    return next;
  } catch {return progress;}
}

export function loadUnlockAll(store: Store | null = defaultStore()): boolean {
  return !!read<{unlockAll?: boolean}>(SETTINGS, {}, store).unlockAll;
}
export function saveUnlockAll(on: boolean, store: Store | null = defaultStore()) {
  try {store?.setItem(SETTINGS, JSON.stringify({unlockAll: on}));} catch {/* not remembered */}
}

/** Which map a region shows: by kind of structure (the default) or by dissection chapter; remembered on this device. */
const MAP_MODE = (region: string) => `mj-learn-map-mode:${region}`;
export function loadMapMode(region: string, store: Pick<Storage, 'getItem'> | null = defaultStoreOf()): 'type' | 'chapter' {
  try {return store?.getItem(MAP_MODE(region)) === 'chapter' ? 'chapter' : 'type';} catch {return 'type';}
}
export function saveMapMode(region: string, mode: 'type' | 'chapter', store: Pick<Storage, 'setItem' | 'removeItem'> | null = defaultStoreOf()) {
  try {if (mode === 'chapter') store?.setItem(MAP_MODE(region), 'chapter'); else store?.removeItem(MAP_MODE(region));} catch {/* not remembered */}
}
function defaultStoreOf(): Storage | null {try {return typeof localStorage === 'undefined' ? null : localStorage;} catch {return null;}}
