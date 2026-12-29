// 介面整理 PR B: one name per thing, and no technical words in the visible text (the student reads what the button says).
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = f => fs.readFileSync(f, 'utf8');
const page = read('app/page.tsx'), nav = read('app/quiz/mode-nav.tsx'), review = read('app/quiz/review-page.tsx'), records = read('app/study-records/page.tsx'), exam = read('app/quiz/exam.tsx');
// the main page hint names the toolbar button that really exists
assert.match(page, /不在目前視野，按「對準」查看/); assert.ok(!page.includes('按「Focus 放大」'), 'the main page has no button called Focus 放大');
assert.match(read('app/selection-toolbar.tsx'), /zh:'對準'/);
// 我要溫 / 學習記錄: one name each
assert.match(nav, />我要溫</); assert.match(nav, />學習記錄</); assert.ok(!/>記錄</.test(nav), 'the records tab is 學習記錄');
assert.match(review, /quiz-header-tag">我要溫</); assert.ok(!review.includes('只溫不會的') && !review.includes('REVIEW'), 'one name: 我要溫');
assert.match(records, /quiz-header-tag">學習記錄</); assert.ok(!records.includes('YOUR RECORDS'));
// the mock exam says what it does, not 最高難度
assert.ok(!exam.includes('最高難度') && !nav.includes('最高難度'), 'no 最高難度'); assert.match(exam, /quiz-header-tag">倒數計時</);
// the motion area picker uses the spine's own name
assert.match(page, /aria-label="動作區域"[\s\S]*?>脊柱<\/Button>/, 'the motion area is 脊柱');
// the head-neck quiz text no longer names structures that now have models
const catalogue = read('app/quiz/catalogue.ts'); assert.ok(!catalogue.includes('顏面動脈、腮腺、甲狀腺') && !catalogue.includes('主站'), 'no stale list, no 「主站」');
// technical words are gone from the visible strings
const visible = ['app/quiz/learn-hub.tsx', 'app/quiz/page.tsx', 'app/quiz/setup-page.tsx', 'app/organ/brain.tsx', 'app/pronunciation/PronounceButton.tsx', 'app/mj-ear-atlas.ts'].map(read).join('\n');
for (const w of ['> LEARN<', 'FIND THE STRUCTURE', 'YOUR PRACTICE', 'name → structure', 'structure → name', 'Glass cortex', '體素', '等值面', '發音待校對']) assert.ok(!visible.includes(w), `no 「${w}」`);
const ear = read('app/mj-ear-atlas.ts'); assert.ok(!/source: '[^']*(BodyParts3D|OpenEar|IE-Map)/.test(ear), 'the ear scope points to Source & credits instead of naming sources');
// counts a student does not need
assert.ok(!page.includes('Selected pieces') && !read('app/search-panel.tsx').includes('elements.length} 件'), 'no piece counts');
// one load-failure message
assert.match(page, /部分模型沒有載入/); for (const w of ['組織包', '補充資料包', '皮膚權重載入失敗', '解剖資料檔', '解剖目錄']) assert.ok(!['app/page.tsx', 'app/model-download.ts'].some(f => read(f).includes(w)) , `no 「${w}」 on screen`);
console.log('UI wording passed: names, tags, counts and the load-failure line.');
