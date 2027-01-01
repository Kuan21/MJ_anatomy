// 詳細模式入口頁：every detail mode (organ pages, brain, heart, eye, ear, swallowing, the lung view) has exactly one card in one group, the cards link where they should, and the page no longer carries the organ button grid or the top region tabs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';

const hub = await quizModule('app/detail-hub-data.ts');
const cards = hub.DETAIL_GROUPS.flatMap(g => g.cards);
assert.deepEqual(hub.organsWithoutCard(), [], 'every organ detail page has a card');
assert.equal(new Set(cards.map(c => c.id)).size, cards.length, 'no card twice');
assert.deepEqual(hub.DETAIL_GROUPS.map(g => g.zh), ['頭頸', '胸腔', '腹部', '骨盆與會陰']);
assert.deepEqual(hub.DETAIL_GROUPS[0].cards.map(c => c.zh), ['腦', '眼', '耳', '吞嚥']);
assert.deepEqual(hub.DETAIL_GROUPS[1].cards.map(c => c.zh), ['心', '肺', '食道', '橫膈']);
assert.equal(hub.DETAIL_GROUPS[2].cards.length, 11); assert.equal(hub.DETAIL_GROUPS[3].cards.length, 4);
for (const c of cards) {assert.ok(c.zh && c.en && c.note, c.id); assert.ok(!/[㐀-鿿]/.test(c.en), `${c.id}: the English line is English`);}
assert.equal(hub.detailHref(cards.find(c => c.id === 'kidney')), '#/organ/kidney');
assert.equal(hub.detailHref(cards.find(c => c.id === 'swallow')), '#/animation/swallow');
assert.ok('action' in cards.find(c => c.id === 'lung'), 'the lung is a view of the atlas, not a page');

const page = fs.readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8');
assert.ok(!page.includes('detail-atlas-shortcuts'), 'the organ button grid is gone from the left panel');
assert.ok(!page.includes('top-region-nav'), 'the region tabs are no longer in the top bar');
assert.ok(page.includes('region-tabs-panel') && page.includes('REGION_BAR.map'), 'the region tabs are in the left panel');
const stage = fs.readFileSync(new URL('../app/stage/stage-chrome.tsx', import.meta.url), 'utf8');
const topBar = stage.slice(stage.indexOf('<header className="stage-top">'), stage.indexOf('</header>'));
const order = ['href={HOME_HASH}', 'Explore', 'href={p.quizHref}', 'What if', 'p.onSearch', 'p.onTools'].map(t => topBar.indexOf(t));
assert.ok(order.every(i => i > 0) && order.every((v, i) => !i || v > order[i - 1]), 'top bar: logo (back to the home page), 探索, 測驗, 動作, 搜尋, 工具');
const goto = page.slice(page.indexOf('<nav className="stage-goto"'), page.indexOf('</nav>', page.indexOf('<nav className="stage-goto"')));
assert.ok(['href="#/learn"', 'href="#/review"', 'href="#/exam"'].every(t => goto.includes(t)), '學習, 複習, 模擬考試 stay one step away inside 工具');
assert.ok(!page.includes('className="top-actions"') && !topBar.includes('detail-link') && !topBar.includes('hover-toggle'), '詳細模式 and the hover labels switch are under 更多顯示選項');
const more = page.slice(page.indexOf('className="more-options"'));
assert.ok(more.indexOf('detail-link') > 0 && more.indexOf('hover-toggle') > 0 && more.includes('更多顯示選項'), '詳細模式 and the hover labels switch live in 更多顯示選項');
console.log(`PASS: detail hub: ${cards.length} cards in 4 groups cover every detail mode; region tabs moved to the left panel; top bar in order (首頁, 探索, 測驗, 動作, 搜尋, 工具)`);
