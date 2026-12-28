// 「30 秒新手導覽」: four short cards on the first visit, remembered once seen or skipped, opened again from the foot of the page; it names the buttons the page really has; automated browsers never get it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';

const T = await quizModule('app/welcome-tour-steps.ts');
assert.equal(T.TOUR_STEPS.length, 4, 'four cards');
assert.equal(new Set(T.TOUR_STEPS.map(s => s.id)).size, 4);
assert.ok(T.TOUR_STEPS.every(s => s.title && s.body.length >= 20 && s.body.length <= 120), 'short cards');
// about 30 seconds of reading: Chinese read at about 8 characters a second is 4 cards of at most ~120 characters
const chars = T.TOUR_STEPS.reduce((n, s) => n + s.title.length + s.body.length, 0);
assert.ok(chars / 8 <= T.TOUR_SECONDS, `the whole tour reads in ${T.TOUR_SECONDS} seconds (${chars} characters)`);
assert.ok(!/共筆|筆記|跑考|課堂/.test(JSON.stringify(T.TOUR_STEPS)), 'no words of the notes');
// it names the buttons that the page has, by the names written on them
const page = fs.readFileSync('app/page.tsx', 'utf8'), all = T.TOUR_STEPS.map(s => s.body).join('');
for (const label of ['學習', 'Quiz', '模擬考試', '新手導覽']) {
  assert.ok(all.includes(label), `the tour names 「${label}」`);
  assert.ok(page.includes(label.split('｜')[0]) || page.includes(label), `the page has 「${label}」`);
}
// the two icon-only buttons are described as they look, not by a name the screen does not show
assert.ok(all.includes('右上角的放大鏡圖示') && all.includes('右上角的四格圖示（詳細模式）'), 'the search and detail buttons are named by their icons');
assert.ok(!all.includes('Find a structure'), 'no name that is not on the screen');
assert.ok(page.includes('<LayoutGrid') && page.includes('Search'), 'the page has those icons');
// the card is outside the left panel (hidden on a phone) and a phone has its own button to open it again
const leftPanel = page.slice(page.indexOf('<aside className={`left-workspace'), page.indexOf('</aside>', page.indexOf('<aside className={`left-workspace')));
assert.ok(!leftPanel.includes('<WelcomeTour'), 'the tour card is not inside the left panel');
assert.match(page, /className="mobile-only mobile-tour-again"[^\n]*setWelcome\(true\)/, 'a phone has a button that opens the tour again');
const css = fs.readFileSync('app/globals.css', 'utf8');
assert.match(css, /\.welcome-tour\{position:fixed;right:/, 'the card sits at the bottom right, above the row of active filters');
// seen or not
const mem = new Map(), store = {getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v)};
assert.equal(T.tourSeen(store, false), false, 'first visit: shown');
T.markTourSeen(store); assert.equal(T.tourSeen(store, false), true, 'seen once, not again');
assert.equal(T.tourSeen({getItem() {throw new Error('blocked');}}, false), true, 'storage that cannot be read: not shown (it could not be remembered)');
assert.equal(T.tourSeen(null, false), true);
assert.equal(T.tourSeen({getItem: () => null}, true), true, 'an automated browser never gets it');
assert.doesNotThrow(() => T.markTourSeen({setItem() {throw new Error('full');}}));
// ?tour=1 forces it (for checking, also in an automated browser) and leaves nothing in the storage
assert.equal(T.tourForced('?tour=1', ''), true); assert.equal(T.tourForced('?a=2&tour=1', ''), true); assert.equal(T.tourForced('', '#/?tour=1'), true); assert.equal(T.tourForced('?tour=1&b=2', ''), true);
assert.equal(T.tourForced('', ''), false); assert.equal(T.tourForced('?tour=0', ''), false); assert.equal(T.tourForced('?tour=10', ''), false); assert.equal(T.tourForced('?mytour=1', ''), false, 'only the parameter tour');
// steps
assert.deepEqual(T.nextStep(0), {done: false, index: 1}); assert.deepEqual(T.nextStep(3), {done: true, index: 3}); assert.equal(T.prevStep(0), 0); assert.equal(T.prevStep(2), 1);
// the page: shown on the first visit, a button at the foot opens it again, skipping and finishing remember
const tour = fs.readFileSync('app/welcome-tour.tsx', 'utf8');
assert.match(page, /className="welcome-again" onClick=\{\(\)=>setWelcome\(true\)\}>新手導覽/, 'a button at the foot opens it again');
assert.match(page, /\{welcome&&<WelcomeTour remember=\{!forcedTour\} onClose=\{\(\)=>setWelcome\(false\)\}\/>\}/); assert.match(page, /useState\(\(\)=>tourForced\(\)\|\|!tourSeen\(\)\)/, 'forced by the address, or not seen');
assert.match(tour, /const close = \(\) => \{if \(remember\) markTourSeen\(\); onClose\(\);\}/, 'finishing and skipping remember (unless forced by the address)'); assert.match(tour, /e\.key === 'Escape'/, 'Escape skips');
assert.match(tour, /data-action="skip"[\s\S]*略過/); assert.match(tour, /開始使用/);
console.log('Welcome tour passed: four short cards, remembered, opened again, names the real buttons, never for automated browsers.');
