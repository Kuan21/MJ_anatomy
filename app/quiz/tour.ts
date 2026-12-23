/** 學習「按章節」 anatomy tour: at the start of a chapter the camera visits the structures of the chapter one after the other, layer by layer from the surface to the depth (the order of the chapter's list is the
 * order of the dissection); each structure is lit and named for a few seconds, and the tour can be paused, stepped back and forth, or skipped. Then the lesson goes on with 認識, 練習 and 過關測驗.
 * The pure parts live here so that they can be tested without a browser. */
export const TOUR_STEP_MS = 2800;
/** Only the first part of a chapter opens with the tour (the later parts of a long chapter go straight to 認識). */
export const hasTour = (lesson: {chapter?: {part: number}} | undefined) => lesson?.chapter?.part === 1;
/** The structures the tour does not draw (layer by layer): the ones after `pos` in the queue, and the other side of every pair in the queue, before and after `pos`: the tour shows only the side it
 * visits (使用者 2026-12-24), so the other side is never drawn faintly; what was seen stays. A side the queue itself visits is drawn once it is reached. */
export const tourHidden = (queue: readonly string[], pos: number, sidesOf: (id: string) => readonly string[]): string[] => {
  const seen = queue.slice(0, pos + 1);
  return [...new Set(queue.flatMap(id => sidesOf(id)))].filter(id => !seen.includes(id));
};
/** The structures of the later parts of the chapter (a long chapter is cut into parts; the tour of part 1 shows part 1 only, so the rest stays out of the picture, with the other side of each pair). */
export function laterParts(lesson: {chapter?: {id: string; part: number}} | undefined, lessons: readonly {chapter?: {id: string; part: number}; items: readonly {ids: readonly string[]}[]}[], sidesOf: (id: string) => readonly string[]): string[] {
  const chapter = lesson?.chapter;
  if (!chapter) return [];
  return [...new Set(lessons.filter(l => l.chapter?.id === chapter.id && l.chapter.part > chapter.part).flatMap(l => l.items.flatMap(i => i.ids)).flatMap(id => sidesOf(id)))];
}
/** One step of the tour: forwards or backwards; past the last structure the tour is done, before the first one it stays on the first. */
export function tourMove(pos: number, length: number, direction: 1 | -1): {pos: number; done: boolean} {
  const next = pos + direction;
  if (next >= length) return {pos: length - 1, done: true};
  return {pos: Math.max(0, next), done: false};
}
/** Remembered on this device: whether a chapter opens with the tour (on by default). */
const KEY = 'mj-learn-tour';
export function loadTourOn(store: Pick<Storage, 'getItem'> | null = defaultStore()): boolean {
  try {return store?.getItem(KEY) !== 'off';} catch {return true;}
}
export function saveTourOn(on: boolean, store: Pick<Storage, 'setItem' | 'removeItem'> | null = defaultStore()) {
  try {if (on) store?.removeItem(KEY); else store?.setItem(KEY, 'off');} catch {/* not remembered */}
}
function defaultStore(): Storage | null {try {return typeof localStorage === 'undefined' ? null : localStorage;} catch {return null;}}
