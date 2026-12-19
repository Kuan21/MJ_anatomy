import type {SceneState} from './anatomy';

/** The display fields the selection toolbar edits (and undo / redo restores). It never touches the camera or the selection itself. */
export type ToolFields = Pick<SceneState, 'hiddenParts' | 'hiddenNerves' | 'fadedParts' | 'isolate'>;

export type ToolId = 'hide' | 'fade' | 'isolate' | 'context' | 'focus' | 'cut' | 'clear' | 'showAll' | 'undo' | 'redo';

export interface ToolHistory {past: ToolFields[]; future: ToolFields[]}

export const EMPTY_HISTORY: ToolHistory = {past: [], future: []};
export const HISTORY_LIMIT = 60;

/** Shortcut of each tool (letters are matched case-insensitively; undo / redo are Ctrl or Cmd with Z / Y). */
export const TOOL_KEYS: Record<'hide' | 'focus' | 'isolate' | 'context' | 'fade' | 'cut' | 'showAll' | 'clear', string> = {
  hide: 'H', focus: 'F', isolate: 'I', context: 'C', fade: 'Z', cut: 'X', showAll: 'A', clear: 'Esc',
};

export const pickTool = (s: ToolFields): ToolFields => ({hiddenParts: s.hiddenParts ?? [], hiddenNerves: s.hiddenNerves ?? [], fadedParts: s.fadedParts ?? [], isolate: s.isolate});

const sameList = (a: string[] | undefined, b: string[] | undefined) => {
  const x = a ?? [], y = b ?? [];
  return x.length === y.length && x.every((v, i) => v === y[i]);
};
export const sameTool = (a: ToolFields, b: ToolFields) =>
  a.isolate === b.isolate && sameList(a.hiddenParts, b.hiddenParts) && sameList(a.hiddenNerves, b.hiddenNerves) && sameList(a.fadedParts, b.fadedParts);

/** Fields that would be written back by an undo or redo step. */
export const applyTool = <S extends ToolFields>(s: S, f: ToolFields): S => ({...s, hiddenParts: f.hiddenParts, hiddenNerves: f.hiddenNerves, fadedParts: f.fadedParts, isolate: f.isolate});

const union = (a: string[] | undefined, b: string[]) => [...new Set([...(a ?? []), ...b])];
const minus = (a: string[] | undefined, b: string[]) => (a ?? []).filter(id => !b.includes(id));

/** Hide: the picked structures leave the scene (and the selection). */
export const hideTool = (f: ToolFields, ids: string[]): ToolFields => ({...f, hiddenParts: union(f.hiddenParts, ids), isolate: false});

/** Fade: the picked structures are drawn see-through; the same button again restores them. */
export const fadeTool = (f: ToolFields, ids: string[]): ToolFields => {
  const faded = f.fadedParts ?? [];
  const all = ids.length > 0 && ids.every(id => faded.includes(id));
  return {...f, fadedParts: all ? minus(faded, ids) : union(faded, ids), isolate: false};
};

/** Isolate: only the picked structures are drawn; the same button again shows the surroundings. */
export const isolateTool = (f: ToolFields): ToolFields => ({...f, isolate: !f.isolate});

/** Show with surroundings: the picked structures stay solid, every other drawn structure becomes see-through. */
export const contextTool = (f: ToolFields, ids: string[], everyId: string[]): ToolFields => {
  const others = everyId.filter(id => !ids.includes(id) && !(f.hiddenParts ?? []).includes(id));
  const faded = f.fadedParts ?? [];
  const on = others.length > 0 && others.every(id => faded.includes(id));
  return {...f, isolate: false, fadedParts: on ? minus(faded, others) : union(minus(faded, ids), others)};
};

/** A: everything shown again, nothing faded, nothing isolated. */
export const showAllTool = (f: ToolFields): ToolFields => ({...f, hiddenParts: [], hiddenNerves: [], fadedParts: [], isolate: false});

/** Record one step: the state before it goes to the undo list, the redo list is dropped. A step that changes nothing is not recorded. */
export const record = (h: ToolHistory, before: ToolFields, after: ToolFields): ToolHistory =>
  sameTool(before, after) ? h : {past: [...h.past, before].slice(-HISTORY_LIMIT), future: []};

export const undoStep = (h: ToolHistory, now: ToolFields): {history: ToolHistory; fields: ToolFields} | null => {
  const prev = h.past[h.past.length - 1];
  return prev ? {fields: prev, history: {past: h.past.slice(0, -1), future: [now, ...h.future].slice(0, HISTORY_LIMIT)}} : null;
};

export const redoStep = (h: ToolHistory, now: ToolFields): {history: ToolHistory; fields: ToolFields} | null => {
  const next = h.future[0];
  return next ? {fields: next, history: {past: [...h.past, now].slice(-HISTORY_LIMIT), future: h.future.slice(1)}} : null;
};

/** Keyboard shortcut → tool (undefined when the key is not one of ours or a modifier other than undo / redo is held). */
export const toolForKey = (e: {key: string; ctrlKey?: boolean; metaKey?: boolean; altKey?: boolean; shiftKey?: boolean}): ToolId | undefined => {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if ((e.ctrlKey || e.metaKey) && !e.altKey) {
    if (k === 'z') return e.shiftKey ? 'redo' : 'undo';
    if (k === 'y') return 'redo';
    return undefined;
  }
  if (e.ctrlKey || e.metaKey || e.altKey) return undefined;
  switch (k) {
    case 'h': return 'hide';
    case 'f': return 'focus';
    case 'i': return 'isolate';
    case 'c': return 'context';
    case 'z': return 'fade';
    case 'x': return 'cut';
    case 'a': return 'showAll';
    case 'Escape': return 'clear';
    default: return undefined;
  }
};
