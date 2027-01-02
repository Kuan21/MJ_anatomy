// ZD-08: on a phone the three study entrances keep their words (學習, Quiz, 模擬考試) instead of icon-only buttons.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const css = fs.readFileSync('app/workspace-layout.css', 'utf8');
const phone = /\/\* ZD-08[^*]*\*\/\s*@media\(max-width:767px\)\{([\s\S]*?)\n\}/.exec(css)?.[1] ?? '';
assert.ok(phone, 'ZD-08 phone block exists');
assert.match(phone, /a\.top-link\.quiz-link\.quiz-link span\{display:inline\}/, 'the words show on a phone');
assert.match(phone, /a\.top-link\.quiz-link\.quiz-link svg\{display:none\}/, 'icon makes room for the words');
const page = fs.readFileSync('app/page.tsx', 'utf8');
// a label is a plain <span> or the bilingual NavLabel whose Chinese word sits in mode-nav.tsx
const nav = fs.readFileSync('app/quiz/mode-nav.tsx', 'utf8');
for (const [w, key] of [['學習', 'learn'], ['Quiz', 'quiz'], ['模擬考試', 'exam']]) assert.ok(page.includes(`<span>${w}</span>`) || (page.includes(`NAV_LABELS.${key}`) && nav.includes(w)), `${w} is a real label`);
console.log('phone toolbar labels passed: 學習, Quiz, 模擬考試 show words on a phone');
