/** 模擬考試「計時挑戰」: three ready-made rounds with a short clock (快速 10 站 × 15 秒、標準 20 站 × 20 秒、極限 30 站 × 10 秒); one press fills in the number of stations and the seconds. The best score of each round is kept on this device and shown next to the button and on the result,
 * so the learner can try to beat it. The score is the one of the exam (a handwritten half-right answer is half a point). The best is per round and per device, not per region (the regions differ in difficulty: it is a number to beat, not a ranking). */
export interface Challenge {id: 'quick' | 'standard' | 'extreme'; zh: string; en: string; count: number; seconds: number}
export const CHALLENGES: readonly Challenge[] = [
  {id: 'quick', zh: '快速挑戰', en: 'Quick', count: 10, seconds: 15},
  {id: 'standard', zh: '標準挑戰', en: 'Standard', count: 20, seconds: 20},
  {id: 'extreme', zh: '極限挑戰', en: 'Extreme', count: 30, seconds: 10},
];
/** The round that these settings are exactly (the result is only a challenge result when the exam was set up as one). */
export const challengeOf = (count: number, seconds: number): Challenge | undefined => CHALLENGES.find(c => c.count === count && c.seconds === seconds);
export interface BestScore {score: number; total: number; at: string}
type Store = Pick<Storage, 'getItem' | 'setItem'>;
const KEY = (id: string) => `mj-exam-best:${id}`;
const defaultStore = (): Store | null => {try {return typeof localStorage === 'undefined' ? null : localStorage;} catch {return null;}};
export function loadBest(id: Challenge['id'], store: Pick<Storage, 'getItem'> | null = defaultStore()): BestScore | null {
  try {
    const raw = store?.getItem(KEY(id)); if (!raw) return null;
    const v = JSON.parse(raw) as Partial<BestScore>;
    return Number.isFinite(v.score) && Number.isFinite(v.total) && Number(v.total) > 0 && Number(v.score) >= 0 && Number(v.score) <= Number(v.total) ? {score: Number(v.score), total: Number(v.total), at: String(v.at ?? '')} : null;
  } catch {return null;}
}
/** Is a result better than the best (a higher score; a first result is always a record, but only when something was answered right: 0 is not worth a record)? */
export const beats = (score: number, best: BestScore | null) => score > 0 && (!best || score > best.score);
/** Keeps the result when it is a record; returns the best that stands afterwards and whether this result is the new record. A record is only a record when it was really kept: when the storage is blocked or full, `unsaved` says so (and `record` stays false), so the page never shows 「新紀錄！」 for a result that is gone the next visit. */
export function recordBest(id: Challenge['id'], score: number, total: number, day: string, store: Store | null = defaultStore()): {best: BestScore | null; record: boolean; unsaved: boolean} {
  const old = loadBest(id, store);
  if (!beats(score, old) || total <= 0) return {best: old, record: false, unsaved: false};
  const best = {score, total, at: day};
  try {
    if (!store) throw new Error('no storage');
    store.setItem(KEY(id), JSON.stringify(best));
  } catch {return {best: old, record: false, unsaved: true};}
  return {best, record: true, unsaved: false};
}
