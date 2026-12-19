/**
 * 學習記錄（本機版）: the history of Quiz runs and mock exams, the export / import of everything the study pages keep in this browser, and the request that the browser keeps
 * its storage. Pure rules with an injectable storage, so that they can be tested: every read and write is wrapped, nothing here throws, and the pages still work when there
 * is no storage at all. Nothing but numbers, region names and dates is kept (no notes, no personal data), and nothing leaves the device unless the learner exports a file.
 */
export type RecordStore = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> & Partial<Pick<Storage, 'key' | 'length'>>;
export function defaultStore(): RecordStore | null {
  try { return typeof localStorage === 'undefined' ? null : localStorage; } catch { return null; }
}

// ---- history of Quiz runs and mock exams ----
export type HistoryKind = 'quiz' | 'exam';
export interface HistoryEntry {
  id: string;
  kind: HistoryKind;
  /** ISO time the run ended. */
  at: string;
  /** Regions asked, as shown to the learner (e.g. 「頭、頸」). */
  scope: string;
  /** Number of questions asked. */
  count: number;
  /** Points scored (a half point is possible in the mock exam). */
  score: number;
  /** Seconds the run took; null when unknown. */
  seconds: number | null;
  /** A Quiz run of 逐字練習 (看結構寫名稱, the English name typed letter by letter); absent for any other run. */
  mode?: 'letters';
  /** 逐字練習: wrong letters typed in the whole run. */
  wrong?: number;
}
export const HISTORY_KEY = 'mj-study-history';
/** The records page shows the latest 20; a few more are kept so that clearing is never needed just to make room. */
export const HISTORY_SHOWN = 20;
export const HISTORY_KEPT = 100;
const MAX_TEXT = 200;

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const text = (v: unknown, max = MAX_TEXT) => typeof v === 'string' && v.length <= max ? v : null;
const num = (v: unknown, min: number, max: number) => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max ? v : null;
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

export function cleanEntry(raw: unknown): HistoryEntry | null {
  if (!isObject(raw)) return null;
  const id = text(raw.id, 60), at = text(raw.at, 40), scope = text(raw.scope, 120), count = num(raw.count, 0, 10000), score = num(raw.score, 0, 10000);
  const kind = raw.kind === 'quiz' || raw.kind === 'exam' ? raw.kind : null;
  const seconds = raw.seconds === null ? null : num(raw.seconds, 0, 7 * 86400);
  if (!id || !at || !ISO.test(at) || Number.isNaN(Date.parse(at)) || scope === null || count === null || score === null || !kind || (raw.seconds !== null && seconds === null)) return null;
  const wrong = raw.wrong === undefined ? undefined : num(raw.wrong, 0, 1000000);
  const letters = raw.mode === 'letters' && kind === 'quiz';
  return {id, kind, at, scope, count: Math.round(count), score: Math.round(score * 2) / 2, seconds: seconds === null ? null : Math.round(seconds), ...(letters ? {mode: 'letters' as const} : {}), ...(letters && wrong !== undefined && wrong !== null ? {wrong: Math.round(wrong)} : {})};
}
/** Newest first; entries that are not valid are dropped, so a damaged value never breaks the list. */
export function cleanHistory(raw: unknown): HistoryEntry[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>(), out: HistoryEntry[] = [];
  for (const item of raw.slice(0, 5000)) {
    const e = cleanEntry(item);
    if (e && !seen.has(e.id)) {seen.add(e.id); out.push(e);}
  }
  return out.sort((a, b) => Date.parse(b.at) - Date.parse(a.at) || (a.id < b.id ? -1 : 1)).slice(0, HISTORY_KEPT);
}
function readJson(key: string, store: RecordStore | null): unknown {
  try { const raw = store?.getItem(key); return raw ? JSON.parse(raw) : undefined; } catch { return undefined; }
}
function writeJson(key: string, value: unknown, store: RecordStore | null): boolean {
  try { if (!store) return false; store.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}
export const loadHistory = (store: RecordStore | null = defaultStore()): HistoryEntry[] => cleanHistory(readJson(HISTORY_KEY, store));
export const saveHistory = (list: HistoryEntry[], store: RecordStore | null = defaultStore()) => writeJson(HISTORY_KEY, list.slice(0, HISTORY_KEPT), store);
export function clearHistory(store: RecordStore | null = defaultStore()) { try { store?.removeItem(HISTORY_KEY); } catch { /* nothing to clear */ } }
let counter = 0;
const newId = (now: Date) => `${now.getTime().toString(36)}-${(counter++).toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
/** Adds a finished run (newest first, oldest dropped past HISTORY_KEPT) and returns the new list. Anything that is not a valid run is ignored. */
export function addHistory(run: {kind: HistoryKind; scope: string; count: number; score: number; seconds: number | null; mode?: 'letters'; wrong?: number}, store: RecordStore | null = defaultStore(), now: Date = new Date()): HistoryEntry[] {
  const entry = cleanEntry({id: newId(now), kind: run.kind, at: now.toISOString(), scope: run.scope.slice(0, 120), count: run.count, score: run.score, seconds: run.seconds === null ? null : Math.max(0, run.seconds), mode: run.mode, wrong: run.wrong});
  const old = loadHistory(store);
  if (!entry) return old;
  const next = cleanHistory([entry, ...old]);
  saveHistory(next, store);
  return next;
}

// ---- what the study pages keep (read-only here; the pages own these keys) ----
/** Stars and results of the guided lessons, the learn map, the spaced-review schedule and the mistake lists: one key per region (or region and level). */
const FAMILIES = {
  learn: /^mj-learn:([\w.-]{1,40})$/,
  lessons: /^mj-quiz-lessons:([\w.-]{1,40})$/,
  review: /^mj-quiz-review:([\w.-]{1,40})$/,
  mistakes: /^mj-quiz-mistakes:([\w.:-]{1,60})$/,
} as const;
type Family = keyof typeof FAMILIES;
const FAMILY_PREFIX: Record<Family, string> = {learn: 'mj-learn:', lessons: 'mj-quiz-lessons:', review: 'mj-quiz-review:', mistakes: 'mj-quiz-mistakes:'};
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const MAX_KEYS = 400;

interface LearnEntry {started?: string; passed: boolean; best: number; tries: number; at: string}
interface LessonEntry {stars: 0 | 1 | 2 | 3; accuracy: number; wpm: number | null; at: string}
interface ReviewItem {stage: number; due: string}
export interface RecordBundle {
  learn: Record<string, Record<string, LearnEntry>>;
  lessons: Record<string, Record<string, LessonEntry>>;
  review: Record<string, Record<string, ReviewItem>>;
  mistakes: Record<string, string[]>;
  history: HistoryEntry[];
}
const emptyBundle = (): RecordBundle => ({learn: {}, lessons: {}, review: {}, mistakes: {}, history: []});

function cleanLearn(raw: unknown): Record<string, LearnEntry> {
  const out: Record<string, LearnEntry> = {};
  if (!isObject(raw)) return out;
  for (const [key, p] of Object.entries(raw).slice(0, MAX_KEYS)) {
    if (!isObject(p) || key.length > MAX_TEXT) continue;
    const best = num(Number(p.best), 0, 100), tries = num(Number(p.tries), 0, 100000);
    out[key] = {...(text(p.started, 40) ? {started: p.started as string} : {}), passed: p.passed === true, best: best ?? 0, tries: Math.round(tries ?? 0), at: text(p.at, 40) ?? ''};
  }
  return out;
}
function cleanLessons(raw: unknown): Record<string, LessonEntry> {
  const out: Record<string, LessonEntry> = {};
  if (!isObject(raw)) return out;
  for (const [key, r] of Object.entries(raw).slice(0, MAX_KEYS)) {
    if (!isObject(r) || key.length > MAX_TEXT) continue;
    const stars = num(r.stars, 0, 3);
    if (stars === null) continue;
    out[key] = {stars: Math.round(stars) as 0 | 1 | 2 | 3, accuracy: num(r.accuracy, 0, 100) ?? 0, wpm: r.wpm === null || r.wpm === undefined ? null : num(r.wpm, 0, 1000), at: text(r.at, 40) ?? ''};
  }
  return out;
}
function cleanReview(raw: unknown): Record<string, ReviewItem> {
  const out: Record<string, ReviewItem> = {};
  if (!isObject(raw)) return out;
  for (const [id, e] of Object.entries(raw).slice(0, 20000)) {
    if (!isObject(e) || id.length > MAX_TEXT || typeof e.due !== 'string' || !DAY.test(e.due)) continue;
    const stage = num(e.stage, 0, 4);
    if (stage !== null && Number.isInteger(stage)) out[id] = {stage, due: e.due};
  }
  return out;
}
function cleanMistakes(raw: unknown): string[] {
  return Array.isArray(raw) ? [...new Set(raw.slice(0, 20000).filter((x): x is string => typeof x === 'string' && x.length > 0 && x.length <= MAX_TEXT))] : [];
}
const CLEANERS = {learn: cleanLearn, lessons: cleanLessons, review: cleanReview} as const;

function keysOf(store: RecordStore): string[] {
  const out: string[] = [];
  if (typeof store.length !== 'number' || !store.key) return out;
  for (let i = 0; i < store.length; i++) { const k = store.key(i); if (k) out.push(k); }
  return out;
}
/** Everything the study pages keep in this browser, cleaned. */
export function collectRecords(store: RecordStore | null = defaultStore()): RecordBundle {
  const bundle = emptyBundle();
  if (!store) return bundle;
  try {
    for (const key of keysOf(store)) for (const family of Object.keys(FAMILIES) as Family[]) {
      const m = FAMILIES[family].exec(key);
      if (!m) continue;
      const value = readJson(key, store);
      if (family === 'mistakes') {const list = cleanMistakes(value); if (list.length) bundle.mistakes[m[1]] = list;}
      else {const cleaned = CLEANERS[family](value); if (Object.keys(cleaned).length) (bundle[family] as Record<string, unknown>)[m[1]] = cleaned;}
    }
  } catch { /* storage that cannot be listed: export what was read */ }
  bundle.history = loadHistory(store);
  return bundle;
}

// ---- export / import ----
export const EXPORT_APP = 'mj-anatomy-records';
export const EXPORT_VERSION = 1;
/** An import file larger than this is refused before it is read as JSON. */
export const MAX_IMPORT_BYTES = 2 * 1024 * 1024;
export interface ExportFile {app: typeof EXPORT_APP; version: number; exportedAt: string; data: RecordBundle}
export const exportRecords = (store: RecordStore | null = defaultStore(), now: Date = new Date()): ExportFile => ({app: EXPORT_APP, version: EXPORT_VERSION, exportedAt: now.toISOString(), data: collectRecords(store)});
export const exportFileName = (now: Date = new Date()) => `mj-anatomy-records-${now.toISOString().slice(0, 10)}.json`;

/** Reads an import file. Anything wrong (size, JSON, app name, version, shape) refuses the whole file; the sections are cleaned entry by entry, so a bad entry is dropped, not trusted. */
export function parseImport(rawText: string): {ok: true; bundle: RecordBundle; dropped: number} | {ok: false; reason: string} {
  if (typeof rawText !== 'string' || rawText.length > MAX_IMPORT_BYTES) return {ok: false, reason: '檔案太大，不是由本網站匯出的記錄。'};
  let json: unknown;
  try { json = JSON.parse(rawText); } catch { return {ok: false, reason: '檔案不是有效的記錄檔（無法讀取內容）。'}; }
  if (!isObject(json) || json.app !== EXPORT_APP) return {ok: false, reason: '這不是由本網站匯出的記錄檔。'};
  if (typeof json.version !== 'number' || json.version > EXPORT_VERSION || json.version < 1) return {ok: false, reason: '記錄檔的版本不支援，請用較新的網站版本匯入。'};
  const data = json.data;
  if (!isObject(data)) return {ok: false, reason: '記錄檔缺少內容。'};
  const bundle = emptyBundle();
  let dropped = 0;
  for (const family of ['learn', 'lessons', 'review'] as const) {
    const part = data[family];
    if (part === undefined) continue;
    if (!isObject(part)) return {ok: false, reason: '記錄檔的內容格式不正確。'};
    for (const [region, value] of Object.entries(part).slice(0, MAX_KEYS)) {
      if (!FAMILIES[family].test(FAMILY_PREFIX[family] + region)) {dropped++; continue;}
      const cleaned = CLEANERS[family](value), size = isObject(value) ? Object.keys(value).length : 0;
      dropped += Math.max(0, Math.min(size, MAX_KEYS) - Object.keys(cleaned).length);
      if (Object.keys(cleaned).length) (bundle[family] as Record<string, unknown>)[region] = cleaned;
    }
  }
  if (data.mistakes !== undefined) {
    if (!isObject(data.mistakes)) return {ok: false, reason: '記錄檔的內容格式不正確。'};
    for (const [scope, list] of Object.entries(data.mistakes).slice(0, MAX_KEYS)) {
      if (!FAMILIES.mistakes.test(FAMILY_PREFIX.mistakes + scope)) {dropped++; continue;}
      const cleaned = cleanMistakes(list);
      if (cleaned.length) bundle.mistakes[scope] = cleaned;
    }
  }
  if (data.history !== undefined) {
    if (!Array.isArray(data.history)) return {ok: false, reason: '記錄檔的內容格式不正確。'};
    bundle.history = cleanHistory(data.history);
    dropped += Math.max(0, Math.min(data.history.length, 5000) - bundle.history.length);
  }
  return {ok: true, bundle, dropped};
}

const later = (a: string, b: string) => a >= b ? a : b;
/** Learn map: a pass is never taken away, the best score and the number of tries only go up, the later day wins, the earlier start day is kept. */
export function mergeLearn(mine: Record<string, LearnEntry>, theirs: Record<string, LearnEntry>): Record<string, LearnEntry> {
  const out: Record<string, LearnEntry> = {...mine};
  for (const [key, t] of Object.entries(theirs)) {
    const m = out[key];
    if (!m) {out[key] = t; continue;}
    const started = m.started && t.started ? (m.started <= t.started ? m.started : t.started) : m.started ?? t.started;
    out[key] = {...(started ? {started} : {}), passed: m.passed || t.passed, best: Math.max(m.best, t.best), tries: Math.max(m.tries, t.tries), at: later(m.at, t.at)};
  }
  return out;
}
/** Stars never go down; speed and accuracy come from the later attempt. */
export function mergeLessons(mine: Record<string, LessonEntry>, theirs: Record<string, LessonEntry>): Record<string, LessonEntry> {
  const out: Record<string, LessonEntry> = {...mine};
  for (const [key, t] of Object.entries(theirs)) {
    const m = out[key];
    if (!m) {out[key] = t; continue;}
    const newer = t.at > m.at ? t : m;
    out[key] = {stars: Math.max(m.stars, t.stars) as 0 | 1 | 2 | 3, accuracy: newer.accuracy, wpm: newer.wpm, at: later(m.at, t.at)};
  }
  return out;
}
/** Spaced review: the entry with the later due day is the more recent one; on a tie the higher stage. */
export function mergeReview(mine: Record<string, ReviewItem>, theirs: Record<string, ReviewItem>): Record<string, ReviewItem> {
  const out: Record<string, ReviewItem> = {...mine};
  for (const [id, t] of Object.entries(theirs)) {
    const m = out[id];
    if (!m || t.due > m.due || (t.due === m.due && t.stage > m.stage)) out[id] = t;
  }
  return out;
}
export const mergeMistakes = (mine: string[], theirs: string[]) => [...new Set([...mine, ...theirs])].sort();
/** The same run (same id) is kept once; newest first. */
export const mergeHistory = (mine: HistoryEntry[], theirs: HistoryEntry[]) => cleanHistory([...mine, ...theirs]);

export interface ImportSummary {ok: boolean; reason?: string; learn: number; lessons: number; review: number; mistakes: number; history: number; dropped: number}
/** Merges a parsed file into this browser. Everything is worked out before anything is written; if a write fails, the keys written so far hold only merged (never smaller) data. */
export function importRecords(rawText: string, store: RecordStore | null = defaultStore()): ImportSummary {
  const none = {learn: 0, lessons: 0, review: 0, mistakes: 0, history: 0, dropped: 0};
  const parsed = parseImport(rawText);
  if (!parsed.ok) return {ok: false, reason: parsed.reason, ...none};
  if (!store) return {ok: false, reason: '這個瀏覽器無法儲存記錄（可能是私密瀏覽）。', ...none};
  const mine = collectRecords(store), theirs = parsed.bundle, writes: [string, unknown][] = [];
  const summary = {...none, dropped: parsed.dropped};
  for (const [region, entries] of Object.entries(theirs.learn)) {writes.push([FAMILY_PREFIX.learn + region, mergeLearn(mine.learn[region] ?? {}, entries)]); summary.learn += Object.keys(entries).length;}
  for (const [region, entries] of Object.entries(theirs.lessons)) {writes.push([FAMILY_PREFIX.lessons + region, mergeLessons(mine.lessons[region] ?? {}, entries)]); summary.lessons += Object.keys(entries).length;}
  for (const [region, entries] of Object.entries(theirs.review)) {writes.push([FAMILY_PREFIX.review + region, mergeReview(mine.review[region] ?? {}, entries)]); summary.review += Object.keys(entries).length;}
  for (const [scope, list] of Object.entries(theirs.mistakes)) {writes.push([FAMILY_PREFIX.mistakes + scope, mergeMistakes(mine.mistakes[scope] ?? [], list)]); summary.mistakes += list.length;}
  if (theirs.history.length) {
    const merged = mergeHistory(mine.history, theirs.history);
    writes.push([HISTORY_KEY, merged]);
    summary.history = merged.length - mine.history.length;
  }
  for (const [key, value] of writes) if (!writeJson(key, value, store)) return {ok: false, reason: '寫入時發生問題（儲存空間可能已滿），已匯入的部分沒有損壞現有記錄。', ...none};
  return {ok: true, ...summary};
}

// ---- keep the storage ----
export type PersistState = 'persisted' | 'not-persisted' | 'unsupported';
/** Asks the browser not to clear this site's storage when space is short (it may decline; iPad Safari decides by use, so adding the site to the Home Screen helps). */
export async function requestPersistence(storage: Pick<StorageManager, 'persist' | 'persisted'> | undefined = typeof navigator === 'undefined' ? undefined : navigator.storage): Promise<PersistState> {
  try {
    if (!storage || typeof storage.persist !== 'function') return 'unsupported';
    if (typeof storage.persisted === 'function' && await storage.persisted()) return 'persisted';
    return (await storage.persist()) ? 'persisted' : 'not-persisted';
  } catch { return 'unsupported'; }
}
