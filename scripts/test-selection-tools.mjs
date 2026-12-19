// Selection toolbar logic (app/selection-tools.ts): hide / fade / isolate / context, undo and redo history, keyboard mapping,
// and the source rules: tools touch only display fields (never the camera), the page wires every tool and the shortcuts.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';
const T = await quizModule('app/selection-tools.ts');
const base = {hiddenParts: [], hiddenNerves: [], fadedParts: [], isolate: false};
const all = ['a', 'b', 'c', 'd'];

// hide / fade / isolate / context
const hid = T.hideTool(base, ['a']);
assert.deepEqual(hid.hiddenParts, ['a']);
assert.deepEqual(T.hideTool(hid, ['a', 'b']).hiddenParts, ['a', 'b'], 'hide adds without duplicates');
const fad = T.fadeTool(base, ['b']);
assert.deepEqual(fad.fadedParts, ['b']);
assert.deepEqual(T.fadeTool(fad, ['b']).fadedParts, [], 'fade twice restores');
assert.equal(T.isolateTool(base).isolate, true);
assert.equal(T.isolateTool(T.isolateTool(base)).isolate, false);
const ctx = T.contextTool(base, ['a'], all);
assert.deepEqual(ctx.fadedParts, ['b', 'c', 'd'], 'context fades everything else');
assert.deepEqual(T.contextTool(ctx, ['a'], all).fadedParts, [], 'context twice restores');
assert.deepEqual(T.contextTool(T.hideTool(base, ['d']), ['a'], all).fadedParts, ['b', 'c'], 'hidden parts are not faded');
assert.deepEqual(T.showAllTool({hiddenParts: ['a'], hiddenNerves: ['n'], fadedParts: ['b'], isolate: true}), base);

// history: record, undo, redo, no-op steps, limit
let h = T.EMPTY_HISTORY, cur = base;
const step = fn => {const next = fn(cur); h = T.record(h, cur, next); cur = next;};
step(f => T.hideTool(f, ['a'])); step(f => T.fadeTool(f, ['b'])); step(f => T.fadeTool(f, ['b'])); step(T.isolateTool);
assert.equal(h.past.length, 4);
step(T.showAllTool);
step(T.showAllTool);
assert.equal(h.past.length, 5, 'a step that changes nothing is not recorded');
let u = T.undoStep(h, cur); assert.ok(u); assert.equal(u.history.past.length, 4); assert.equal(u.history.future.length, 1);
assert.equal(u.fields.isolate, true); h = u.history; cur = u.fields;
let r = T.redoStep(h, cur); assert.ok(r); assert.equal(r.fields.isolate, false); assert.equal(r.history.future.length, 0);
h = r.history; cur = r.fields;
step(f => T.hideTool(f, ['c']));
assert.equal(h.future.length, 0, 'a new step drops the redo list');
assert.equal(T.undoStep(T.EMPTY_HISTORY, base), null);
assert.equal(T.redoStep(T.EMPTY_HISTORY, base), null);
let big = T.EMPTY_HISTORY;
for (let i = 0; i < T.HISTORY_LIMIT + 20; i++) big = T.record(big, {...base, hiddenParts: [String(i)]}, base);
assert.equal(big.past.length, T.HISTORY_LIMIT);

// the tools never carry camera fields
for (const f of [hid, fad, ctx, T.isolateTool(base), T.showAllTool(hid)]) assert.deepEqual(Object.keys(f).sort(), ['fadedParts', 'hiddenNerves', 'hiddenParts', 'isolate']);

// keyboard map
const k = (key, o = {}) => T.toolForKey({key, ...o});
assert.deepEqual(['h', 'f', 'i', 'c', 'z', 'x', 'a', 'Escape', 'H', 'Z'].map(x => k(x)), ['hide', 'focus', 'isolate', 'context', 'fade', 'cut', 'showAll', 'clear', 'hide', 'fade']);
assert.equal(k('z', {ctrlKey: true}), 'undo'); assert.equal(k('z', {metaKey: true}), 'undo');
assert.equal(k('y', {ctrlKey: true}), 'redo'); assert.equal(k('z', {ctrlKey: true, shiftKey: true}), 'redo');
assert.equal(k('h', {ctrlKey: true}), undefined); assert.equal(k('h', {altKey: true}), undefined); assert.equal(k('q'), undefined);
const keys = Object.values(T.TOOL_KEYS); assert.equal(new Set(keys).size, keys.length, 'every shortcut is unique');

// source: page wires the toolbar, Esc clears the selection, the sheet no longer has its own Focus / Isolate / Hide
const page = fs.readFileSync('app/page.tsx', 'utf8');
for (const needle of ['<SelectionToolbar', "runToolRef.current('clear')", 'toolForKey(e)', 'undoStep', 'redoStep']) assert.ok(page.includes(needle), `page.tsx lacks ${needle}`);
assert.ok(!/title="Focus \/ 放大" onClick=\{focusSelected\}><Focus size=\{15\}\/><span>Focus<small>放大<\/small><\/span><\/Button><Button className=\{`primary-action \$\{state\.isolate[^}]*\}`\} title=\{state\.isolate\?'Show surrounding anatomy':'Isolate structure'\} onClick=\{\(\)=>setState\(s=>\(\{\.\.\.s,isolate:!s\.isolate,explode:0\}\)\)\}><span>\{state\.isolate\?'Unisolate':'Isolate'\}<small>\{state\.isolate\?'顯示周圍':'單獨顯示'\}<\/small><\/span><\/Button><Button variant="ghost" className="hide-structure-action" title="Hide structure｜隱藏此構造" onClick=\{hideSelected\}/.test(page), 'the part card keeps no second Focus / Isolate / Hide');
const bar = fs.readFileSync('app/selection-toolbar.tsx', 'utf8');
for (const id of ['hide', 'fade', 'isolate', 'context', 'focus', 'cut', 'undo', 'redo', 'showAll', 'clear']) assert.ok(bar.includes(`'${id}'`), `toolbar lacks ${id}`);
console.log('selection toolbar: tools, history, shortcuts and wiring OK');
