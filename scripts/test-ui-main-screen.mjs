// 介面整理 PR A: the main 3D screen keeps only what a student needs in front; everything else is one step away (更多顯示選項 / 「更多」).
import assert from 'node:assert/strict';
import fs from 'node:fs';
const page = fs.readFileSync('app/page.tsx', 'utf8'), bar = fs.readFileSync('app/selection-toolbar.tsx', 'utf8'), css = fs.readFileSync('app/globals.css', 'utf8'), fox = fs.readFileSync('app/fox-loader.tsx', 'utf8');
const header = page.slice(page.indexOf('<header className="identity">'), page.indexOf('</header>'));
for (const w of ['INTERACTIVE ANATOMY ATLAS', 'edition', 'structures', '可點選構造', 'title-reset']) assert.ok(!header.includes(w), `the header has no 「${w}」`);
assert.ok(header.includes('MJ Anatomy') && header.includes('info-button'), 'title and the info button stay');
const top = page.slice(page.indexOf('<nav className="top-actions"'), page.indexOf('</nav>', page.indexOf('<nav className="top-actions"')));
assert.equal((top.match(/className="top-link/g) ?? []).length, 4, 'four entrances: 學習, 我要溫, Quiz, 模擬考試');
assert.ok(top.includes('搜尋構造'), 'and the search');
// left panel: six main switches in front, no counts; the rest under 更多顯示選項
assert.match(page, /MAIN_SYSTEMS:string\[\]=\['skeletal','muscular','arterial','venous','nervous'\]/, 'the main systems: 骨骼、肌肉、動脈、靜脈、神經 (+ 器官)');
assert.ok(!page.includes('<span className="system-count">{counts') && !page.includes('{organPieceCount}'), 'no counts on the system rows');
assert.ok(!page.includes('可見 {visibleCount') , 'no 「可見 N 件」');
const more = page.slice(page.indexOf('className="more-options"'));
for (const w of ['更多顯示選項', 'BloodFlowPanel', 'TeachingBar', 'system-list-more', 'hidden-structures', 'detail-link', 'hover-toggle']) assert.ok(more.includes(w), `under 更多顯示選項: ${w}`);
// one 「已隱藏 N 件」 in the whole page: the bottom chip (the panel text and the 「顯示已隱藏」 button are gone)
assert.equal((page.match(/已隱藏 \$\{hiddenCount\} 件　全部顯示/g) ?? []).length, 1, 'one chip says 已隱藏 N 件　全部顯示');
assert.ok(!page.includes('隱藏 {(state.hiddenParts'), 'no second count of hidden structures');
// selection toolbar: hide, fade, isolate, show all, aim in front; the rest behind 「更多」; keys never on a touch screen
const front = bar.slice(bar.indexOf('const items:Item[]'), bar.indexOf('const extra:Item[]'));
for (const id of ['hide', 'fade', 'isolate', 'focus']) assert.ok(front.includes(`id:'${id}'`), `in front: ${id}`);
const extra = bar.slice(bar.indexOf('const extra:Item[]'), bar.indexOf('const btn='));
for (const id of ['context', 'cut']) assert.ok(extra.includes(`id:'${id}'`), `behind 更多: ${id}`);
assert.ok(bar.includes("data-tool=\"showAll\"") && bar.indexOf('data-tool="showAll"') < bar.indexOf('sel-more-toggle'), '全部顯示 is in front');
for (const id of ['undo', 'redo', 'clear']) assert.ok(bar.indexOf(`data-tool="${id}"`) > bar.indexOf('id="sel-more"'), `behind 更多: ${id}`);
assert.match(css, /\.sel-toolbar kbd\{display:none\}/, 'the key letters are hidden by default');
assert.match(css, /@media\(hover:hover\) and \(pointer:fine\)\{\.sel-toolbar \.sel-btn:hover kbd/, 'a mouse resting on a button shows its letter; a touch screen never does');
assert.match(page, /\[organsOpen,setOrgansOpen\]=useState\(false\)/, '「器官」 starts folded');
// the load text says what is loading, and never sits at 99 %
assert.match(fox, /progressNow>=99\?'載入中':`載入中 \$\{Math\.round\(progressNow\)\}%`/);
console.log('UI main screen passed: header, four entrances, main systems, 更多顯示選項, one hidden chip, toolbar, load text.');
