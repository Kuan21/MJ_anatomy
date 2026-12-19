/**
 * 逐字練習 (letter by letter) for the Quiz 「看結構寫名稱」: the English name of the violet structure is typed one letter at a time. Pure rules and the saved settings, so that they
 * can be tested; the screen is in letters-ui.tsx and the sounds in letters-sound.ts.
 * Only letters and digits are typed: spaces, hyphens, brackets and other marks are filled in by themselves, so a learner who types a space or a hyphen (or leaves it out) is never wrong.
 * Upper and lower case are the same, and a letter with an accent is the same as the plain letter.
 */

export interface LetterSlot {char: string; typeable: boolean}

const SIDE_WORDS = /\b(left|right)\b/gi;
/** The name that is practised: the English name without a part in brackets (the other spelling), and without left/right unless the side must be answered. */
export function practiceName(name: string, needSide: boolean): string {
  let t = name.replace(/\s*\([^)]*\)/g, ' ');
  if (!needSide) t = t.replace(SIDE_WORDS, ' ');
  t = t.replace(/\s+/g, ' ').replace(/\s+([,.])/g, '$1').replace(/^[\s,.-]+|[\s,-]+$/g, '').trim();
  if (!t) return name.trim();
  // "Right internal oblique" is practised as "Internal oblique", not "internal oblique"
  return /^[A-Z]/.test(name.trim()) && /^[a-z]/.test(t) ? t[0].toUpperCase() + t.slice(1) : t;
}

/** One letter, the way it is compared: lower case, accents taken off (é = e). */
export function keyOf(char: string): string {
  return char.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}
const TYPEABLE = /^[a-z0-9]$/;
export const isTypeable = (char: string) => TYPEABLE.test(keyOf(char));

export function slotsOf(name: string): LetterSlot[] {
  return [...name].map(char => ({char, typeable: isTypeable(char)}));
}
/** The next slot to type at or after `from` (the marks in between are filled in by themselves); the length of the name when nothing is left. */
export function nextSlot(slots: LetterSlot[], from: number): number {
  let i = Math.max(0, from);
  while (i < slots.length && !slots[i].typeable) i++;
  return i;
}
export const typeableCount = (slots: LetterSlot[]) => slots.filter(s => s.typeable).length;
/** How many letters are done when the cursor is at `pos`. */
export const doneCount = (slots: LetterSlot[], pos: number) => slots.slice(0, pos).filter(s => s.typeable).length;

export type KeyResult = 'ok' | 'wrong' | 'ignored';
/** One key: a right letter moves the cursor to the next letter, a wrong one leaves it where it is; a space, hyphen or other mark is ignored (never wrong). */
export function press(slots: LetterSlot[], pos: number, char: string): {result: KeyResult; pos: number} {
  const at = nextSlot(slots, pos);
  if (at >= slots.length) return {result: 'ignored', pos: at};
  if (!isTypeable(char)) return {result: 'ignored', pos: at};
  if (keyOf(char) === keyOf(slots[at].char)) return {result: 'ok', pos: nextSlot(slots, at + 1)};
  return {result: 'wrong', pos: at};
}

/** How a finished name is scored: right with no wrong letter and no hint; typed to the end with wrong letters or hints is close (it goes to the mistakes); 顯示答案 is skipped. */
export function lettersResult(run: {wrong: number; hints: number; revealed: boolean}): 'correct' | 'close' | 'skipped' {
  return run.revealed ? 'skipped' : run.wrong === 0 && run.hints === 0 ? 'correct' : 'close';
}

/** mm:ss (h:mm:ss past an hour). */
export function clockText(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  const two = (n: number) => String(n).padStart(2, '0');
  return h ? `${h}:${two(m)}:${two(r)}` : `${two(m)}:${two(r)}`;
}

// ---- saved settings -----------------------------------------------------------------------------------------------------------------------------------------------
export type HintMode = 'text' | 'blanks';
export interface LetterSettings {
  /** 作答方式: 逐字練習 instead of the usual typed or handwritten answer. */
  on: boolean;
  sound: boolean;
  /** 0 … 1; low by default. */
  volume: number;
  /** 顯示提示字 (the name in light grey) or 只顯示字數底線 (one underline per letter). */
  hint: HintMode;
}
export const DEFAULT_LETTER_SETTINGS: LetterSettings = {on: false, sound: true, volume: .3, hint: 'text'};
const KEY = 'mj-quiz-letters';
type Store = Pick<Storage, 'getItem' | 'setItem'>;
const local = (): Store | null => {try {return typeof localStorage === 'undefined' ? null : localStorage;} catch {return null;}};
/** Anything unreadable falls back to the defaults (never an exception). */
export function readLetterSettings(store: Store | null = local()): LetterSettings {
  try {
    const raw = store?.getItem(KEY); if (!raw) return {...DEFAULT_LETTER_SETTINGS};
    const v = JSON.parse(raw) as Partial<LetterSettings>;
    const volume = typeof v.volume === 'number' && Number.isFinite(v.volume) ? Math.min(1, Math.max(0, v.volume)) : DEFAULT_LETTER_SETTINGS.volume;
    return {on: v.on === true, sound: v.sound !== false, volume, hint: v.hint === 'blanks' ? 'blanks' : 'text'};
  } catch {return {...DEFAULT_LETTER_SETTINGS};}
}
export function writeLetterSettings(settings: LetterSettings, store: Store | null = local()) {
  try {store?.setItem(KEY, JSON.stringify(settings));} catch {/* the choice then lasts until reload */}
}
