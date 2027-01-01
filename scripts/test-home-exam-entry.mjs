// ZD-07: the home page has a direct 「模擬考試」 entrance next to 學習 and Quiz; it opens the exam page in one click.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const page = fs.readFileSync('app/page.tsx', 'utf8');
const catalogue = fs.readFileSync('app/quiz/catalogue.ts', 'utf8');
const hash = /export const EXAM_HASH = '([^']+)'/.exec(catalogue)?.[1];
assert.ok(hash, 'EXAM_HASH exists');
assert.ok(page.includes(`<a href="${hash}"><span className="en">Mock exam</span><small className="zh">模擬考試</small></a>`), 'the 3D home links straight to the exam page (inside 工具)');
const nav = /<nav className="stage-goto"[^>]*>(.*?)<\/nav>/s.exec(page)?.[1] ?? '';
assert.ok(nav.indexOf('#/learn') < nav.indexOf('#/review') && nav.indexOf('#/review') < nav.indexOf(hash), 'order: 學習, 複習, 模擬考試');
console.log('home mock-exam entrance passed: one step from the 3D home (工具)');
