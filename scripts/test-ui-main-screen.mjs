// 介面整理 PR A: the main 3D screen keeps only what a student needs in front; everything else is one step away (更多顯示選項 / 「更多」).
import assert from 'node:assert/strict';
import fs from 'node:fs';
const page = fs.readFileSync('app/page.tsx', 'utf8'), bar = fs.readFileSync('app/selection-toolbar.tsx', 'utf8'), css = fs.readFileSync('app/globals.css', 'utf8'), fox = fs.readFileSync('app/fox-loader.tsx', 'utf8');
const header = page.slice(page.indexOf('<header className="identity">'), page.indexOf('</header>'));
for (const w of ['INTERACTIVE ANATOMY ATLAS', 'edition', 'structures', '可點選構造', 'title-reset']) assert.ok(!header.includes(w), `the header has no 「${w}」`);
assert.ok(header.includes('MJ Anatomy') && !header.includes('info-button'), 'the title stays; the lone info button is gone from the header');
assert.ok(page.includes('className="about-link"') && page.slice(page.indexOf('id="more-options-body"')).includes('about-link'), 'about and sources moved into 更多顯示選項');
assert.ok(page.includes("r.key==='whole'") && !page.includes('picked&&topRegion===r.key?backToWhole()'), 'regions are a single choice (全身 is the first item of REGION_BAR, not a second button): 全身 returns to the whole body, choosing the same region again does not toggle it off');
const rail = page.slice(page.indexOf('<nav className="right-tool-rail'), page.indexOf('</nav>', page.indexOf('<nav className="right-tool-rail')));
assert.ok(rail.includes('rail-more') && rail.indexOf("['view','體位']") >= 0 && rail.indexOf("['dissection','分層解剖']") > rail.indexOf('rail-more-body'), '分層解剖、組織深度、走向動畫 sit under 更多; 體位 stays');
const foxSrc = fs.readFileSync('app/fox-loader.tsx', 'utf8');
assert.match(foxSrc, /getItem\(PREF_KEY\)==='on'/, 'the desk fox is off by default; it shows by default only while loading');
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

assert.ok(!page.includes('region-whole'), 'the region row has only one 全身 (REGION_BAR already starts with it)');
const bar2 = fs.readFileSync('app/mj-region-bar.ts', 'utf8');
assert.equal((bar2.match(/label:'全身'/g) ?? []).length, 1, 'REGION_BAR lists 全身 once');

// step 3: the joint panel sits under 更多 on the desktop; the phone's 新手導覽 button lives with 更多顯示選項, not between the region and system switches
assert.equal((page.match(/mobile-tour-again/g) ?? []).length, 1, 'one tour button');
assert.ok(page.indexOf('mobile-tour-again') > page.indexOf('id="more-options-body"'), '新手導覽 comes after the 更多顯示選項 toggle, not before the system list');
assert.ok(page.includes('className="rail-joint"') && page.includes('joint-shown'), 'the desktop joint panel opens from 更多 (rail-joint)');
const css3 = fs.readFileSync('app/workspace-layout.css', 'utf8');
assert.ok(/min-width:768px\)\{\.right-workspace:not\(\.joint-shown\):not\(\.mobile-motion-open\) \.joint-workspace\{display:none\}/.test(css3), 'desktop hides the joint panel until 更多 opens it; the phone drawer is unchanged');
assert.ok(/mobile-motion-open \.right-tool-rail button\{flex:0 0 auto/.test(css3), 'phone tool buttons are normal-sized, not two big blocks');
