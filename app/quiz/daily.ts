import {seededShuffle} from './seeded';
import {addDays} from './lesson-progress';

/** 學習「每日 10 題」: every day each region has its own 10 questions, the same ones all day (the seed is the day), asked like a pass test (no hints). What it asks, in this order, until there are 10:
 * 1. the structures that are due for the spaced review today; 2. the ones that still need another look (answered wrong and not right since); 3. structures of lessons that were passed (to keep them); 4. any other structure of the map.
 * A left–right pair is one structure (the callers pass the id of one item, not of its two sides); a structure is asked once. */
export const DAILY_COUNT = 10;
export interface DailyPools {due: readonly string[]; weak: readonly string[]; passed: readonly string[]; other: readonly string[]}
export function pickDaily(seed: string, pools: DailyPools, count = DAILY_COUNT): string[] {
  const out: string[] = [], seen = new Set<string>();
  const take = (ids: readonly string[]) => {for (const id of ids) {if (out.length >= count) return; if (!seen.has(id)) {seen.add(id); out.push(id);}}};
  take(seededShuffle(pools.due, `${seed}:due`)); take(seededShuffle(pools.weak, `${seed}:weak`)); take(seededShuffle(pools.passed, `${seed}:passed`)); take(seededShuffle(pools.other, `${seed}:other`));
  return out;
}

/** What was done last on this device for this region: the day, the score, and how many days in a row (the day before counts, a gap starts again at 1). */
export interface DailyRecord {day: string; correct: number; total: number; streak: number}
type Store = Pick<Storage, 'getItem' | 'setItem'>;
const KEY = (region: string) => `mj-learn-daily:${region}`;
const defaultStore = (): Store | null => {try {return typeof localStorage === 'undefined' ? null : localStorage;} catch {return null;}};
export function loadDaily(region: string, store: Pick<Storage, 'getItem'> | null = defaultStore()): DailyRecord | null {
  try {
    const raw = store?.getItem(KEY(region)); if (!raw) return null;
    const v = JSON.parse(raw) as Partial<DailyRecord>;
    return typeof v.day === 'string' && Number.isFinite(v.correct) && Number.isFinite(v.total) && Number.isFinite(v.streak) ? {day: v.day, correct: Number(v.correct), total: Number(v.total), streak: Math.max(1, Math.round(Number(v.streak)))} : null;
  } catch {return null;}
}
/** The record after a finished round today: the same day again keeps the streak, the day after the last one adds 1, anything else starts at 1. */
export function nextDaily(prev: DailyRecord | null, today: string, correct: number, total: number): DailyRecord {
  const streak = prev && prev.day === today ? prev.streak : prev && addDays(prev.day, 1) === today ? prev.streak + 1 : 1;
  return {day: today, correct, total, streak};
}
export function saveDaily(region: string, record: DailyRecord, store: Pick<Storage, 'setItem'> | null = defaultStore()) {
  try {store?.setItem(KEY(region), JSON.stringify(record));} catch {/* not remembered */}
}
/** What the card says: not done today / done today (the streak counts only while it is alive: today or yesterday). */
export function dailyStatus(record: DailyRecord | null, today: string): {doneToday: boolean; streak: number} {
  if (!record) return {doneToday: false, streak: 0};
  if (record.day === today) return {doneToday: true, streak: record.streak};
  return {doneToday: false, streak: addDays(record.day, 1) === today ? record.streak : 0};
}
