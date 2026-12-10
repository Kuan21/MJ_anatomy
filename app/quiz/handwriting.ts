/** Handwriting answers for the typed-name Quiz (level 3) and the mock exam. Pure rules and storage only; the drawing board is in handwriting.tsx.
 * A handwritten answer is not read by the computer: the student looks at the correct answer and grades themself (全對 / 部分對 / 錯), and that grade feeds the same
 * results and mistake list as a typed answer. Nothing leaves the device: the pictures stay in this browser's IndexedDB. */

export type WritingMode = 'typing' | 'handwriting';
export type HandGrade = 'correct' | 'partial' | 'wrong' | 'unknown';
const MODE_KEY = 'mj-quiz-writing-mode';
type Store = Pick<Storage, 'getItem' | 'setItem'>;
const local = (): Store | null => {try {return typeof localStorage === 'undefined' ? null : localStorage;} catch {return null;}};

/** Computers start with typing, touch devices (iPad, phone) with handwriting; the last choice is remembered and used for the next question and the next visit. */
export function defaultWritingMode(coarsePointer: boolean): WritingMode {return coarsePointer ? 'handwriting' : 'typing';}
export function readWritingMode(coarsePointer: boolean, store: Store | null = local()): WritingMode {
  try {const v = store?.getItem(MODE_KEY); if (v === 'typing' || v === 'handwriting') return v;} catch {/* storage unavailable */}
  return defaultWritingMode(coarsePointer);
}
export function writeWritingMode(mode: WritingMode, store: Store | null = local()) {
  try {store?.setItem(MODE_KEY, mode);} catch {/* the choice then lasts until reload */}
}
export const prefersHandwriting = () => {try {return typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;} catch {return false;}};

/** How a self-grade is recorded: the same result words as a typed answer ('close' is the partly-right band and goes to the mistakes like a typed close answer). */
export function resultOfGrade(grade: HandGrade): 'correct' | 'close' | 'wrong' | 'skipped' {
  return grade === 'correct' ? 'correct' : grade === 'partial' ? 'close' : grade === 'unknown' ? 'skipped' : 'wrong';
}
/** 全對 1, 部分對 0.5, 錯 and 「不知道」 0. */
export const gradeScore = (grade: HandGrade | undefined) => grade === 'correct' ? 1 : grade === 'partial' ? 0.5 : 0;
/** Score of a run: a correct answer is 1, a partly-right handwritten one 0.5. */
export function scoreOf(answers: {correct: boolean; hand?: HandGrade}[]): number {
  return answers.reduce((n, a) => n + (a.correct ? 1 : a.hand === 'partial' ? 0.5 : 0), 0);
}
/** 7 stays 7, 7.5 stays 7.5. */
export const formatScore = (n: number) => Number.isInteger(n) ? String(n) : n.toFixed(1);

/** Lines on the board: one per field the question asks for. Chinese and English name by default (language 'any'), one of them when the question fixes the language, plus the side. */
export function boardLines(language: 'any' | 'zh' | 'en', needSide: boolean): string[] {
  const lines = language === 'zh' ? ['中文名'] : language === 'en' ? ['英文名'] : ['中文名', '英文名'];
  return needSide ? [...lines, '左右側'] : lines;
}
export function boardHint(language: 'any' | 'zh' | 'en', needSide: boolean): {zh: string; en: string} {
  const zh = language === 'zh' ? '中文名' : language === 'en' ? '英文名' : '中文名＋英文名', en = language === 'zh' ? 'Chinese name' : language === 'en' ? 'English name' : 'Chinese + English name';
  return {zh: `寫：${zh}${needSide ? '＋左右側' : ''}`, en: `Write: ${en}${needSide ? ' + side' : ''}`};
}

/** The keys to delete so that at most `max` pictures stay: the oldest ones (by saved time). */
export function oldestToDelete(items: {key: string; at: number}[], max: number): string[] {
  if (items.length <= max) return [];
  return [...items].sort((a, b) => a.at - b.at).slice(0, items.length - max).map(i => i.key);
}
export const MAX_INK = 500, MAX_INK_BYTES = 40 * 1024;

// ---- IndexedDB (best effort: a browser without it simply keeps nothing) ----
const DB = 'mj-quiz-handwriting', STORE = 'ink';
interface InkRecord {key: string; scope: string; id: string; at: number; blob: Blob}
const open = (): Promise<IDBDatabase | null> => new Promise(resolve => {
  try {
    if (typeof indexedDB === 'undefined') return resolve(null);
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => {const s = req.result.createObjectStore(STORE, {keyPath: 'key'}); s.createIndex('at', 'at'); s.createIndex('target', ['scope', 'id']);};
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
    req.onblocked = () => resolve(null);
  } catch {resolve(null);}
});
const done = (tx: IDBTransaction) => new Promise<boolean>(resolve => {tx.oncomplete = () => resolve(true); tx.onerror = () => resolve(false); tx.onabort = () => resolve(false);});
/** Saves one picture (PNG, at most 40 KB) and deletes the oldest ones beyond 500. Returns the key, or null when it could not be stored. */
export async function saveInk(scope: string, id: string, blob: Blob): Promise<string | null> {
  const db = await open(); if (!db) return null;
  try {
    const key = `${scope}|${id}|${Date.now()}`;
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put({key, scope, id, at: Date.now(), blob} satisfies InkRecord);
    if (!await done(tx)) return null;
    const all = await new Promise<{key: string; at: number}[]>(resolve => {
      const out: {key: string; at: number}[] = [], cur = db.transaction(STORE, 'readonly').objectStore(STORE).openCursor();
      cur.onsuccess = () => {const c = cur.result; if (c) {out.push({key: c.value.key, at: c.value.at}); c.continue();} else resolve(out);};
      cur.onerror = () => resolve(out);
    });
    const drop = oldestToDelete(all, MAX_INK);
    if (drop.length) {const tx2 = db.transaction(STORE, 'readwrite'); for (const k of drop) tx2.objectStore(STORE).delete(k); await done(tx2);}
    return key;
  } catch {return null;} finally {db.close();}
}
/** The latest earlier picture of this structure in this scope (for the side-by-side with the new one), or null. */
export async function latestInk(scope: string, id: string): Promise<Blob | null> {
  const db = await open(); if (!db) return null;
  try {
    return await new Promise<Blob | null>(resolve => {
      const range = IDBKeyRange.only([scope, id]), req = db.transaction(STORE, 'readonly').objectStore(STORE).index('target').openCursor(range, 'prev');
      let best: InkRecord | null = null;
      req.onsuccess = () => {const c = req.result; if (c) {const r = c.value as InkRecord; if (!best || r.at > best.at) best = r; c.continue();} else resolve(best?.blob ?? null);};
      req.onerror = () => resolve(null);
    });
  } catch {return null;} finally {db.close();}
}
export async function inkBlob(key: string): Promise<Blob | null> {
  const db = await open(); if (!db) return null;
  try {
    return await new Promise<Blob | null>(resolve => {const req = db.transaction(STORE, 'readonly').objectStore(STORE).get(key); req.onsuccess = () => resolve((req.result as InkRecord | undefined)?.blob ?? null); req.onerror = () => resolve(null);});
  } catch {return null;} finally {db.close();}
}
