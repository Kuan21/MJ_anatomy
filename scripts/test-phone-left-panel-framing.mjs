// On a phone the left panel is a drawer, open only while a region is being chosen and shut right after: it must never count as part of the picture. It used to (right edge ~312 px, open or not),
// so switching to a region (e.g. the upper limb) framed the structure in the right-hand 30 % of the screen, small, and nothing reframed it when the drawer closed. Desktop keeps using the panel's box.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';

const F = await quizModule('app/camera-framing.ts');
const box = {left: 24, right: 294, top: 175, bottom: 800, width: 270, height: 625};
const node = open => ({getBoundingClientRect: () => box, closest: sel => sel === '.left-workspace' ? {classList: {contains: c => c === 'mobile-open' && open}} : null});
const withDoc = (open, fn) => {globalThis.document = {querySelector: () => node(open)}; try {return fn();} finally {delete globalThis.document;}};
assert.equal(withDoc(false, () => F.leftPanelRect('.left-workspace', 390)), undefined, 'phone, drawer closed: not part of the picture');
assert.equal(withDoc(true, () => F.leftPanelRect('.left-workspace', 390)), undefined, 'phone, drawer open (the moment a region is picked): still not part of the picture');
assert.equal(withDoc(true, () => F.leftPanelRect('.left-workspace', 767)), undefined, 'just under the desktop width');
assert.equal(withDoc(false, () => F.leftPanelRect('.left-workspace', 768)), box, 'desktop width: its box');
assert.equal(withDoc(false, () => F.leftPanelRect('.left-workspace', 1280)), box, 'desktop: always its box');
globalThis.document = {querySelector: () => null};
assert.equal(F.leftPanelRect('.left-workspace', 390), undefined, 'no panel');
delete globalThis.document;

// every place that frames the picture asks through the helper (none reads the drawer's box directly)
const scene = fs.readFileSync('app/scene.tsx', 'utf8');
assert.ok(!/document\.querySelector\('\.left-workspace( \.layers-panel)?'\)\?\.getBoundingClientRect\(\)/.test(scene), 'scene.tsx reads the left panel only through leftPanelRect');
assert.ok((scene.match(/leftPanelRect\(/g) ?? []).length >= 4, 'the four framing sites use leftPanelRect');
console.log('Phone left-panel framing passed: a closed drawer is not part of the picture; desktop unchanged.');
