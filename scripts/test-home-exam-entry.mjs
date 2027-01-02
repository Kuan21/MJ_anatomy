// ZD-07: the home page has a direct 「模擬考試」 entrance next to 學習 and Quiz; it opens the exam page in one click.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const page = fs.readFileSync('app/page.tsx', 'utf8');
const catalogue = fs.readFileSync('app/quiz/catalogue.ts', 'utf8');
const hash = /export const EXAM_HASH = '([^']+)'/.exec(catalogue)?.[1];
assert.ok(hash, 'EXAM_HASH exists');
assert.match(page, new RegExp(`<a className="top-link quiz-link exam-link" href="${hash.replace('/', '\\/')}"[^>]*><ClipboardCheck[^>]*/>(?:<span>模擬考試</span>|<NavLabel \\{\\.\\.\\.NAV_LABELS\\.exam\\}/>)</a>`), 'home toolbar links straight to the exam page');
const nav = /<nav className="top-actions"[^>]*>(.*?)<\/nav>/s.exec(page)?.[1] ?? '';
assert.ok(nav.indexOf('開啟學習') < nav.indexOf('開啟 Quiz') && nav.indexOf('開啟 Quiz') < nav.indexOf('開啟模擬考試'), 'order: 學習, Quiz, 模擬考試');
console.log('home mock-exam entrance passed: one click from the home page');
