// Quiz setup: 「快速開始 10 題」 on top, everything else under 「進階設定」 (使用者 2027-01-02).
import fs from 'node:fs';
import assert from 'node:assert/strict';

const page = fs.readFileSync('app/quiz/setup-page.tsx', 'utf8');
assert.ok(page.includes('快速開始 10 題') && page.includes('data-action="quick-start"'), 'the quick start button');
assert.ok(page.indexOf('quiz-quick-start') < page.indexOf('<details className="quiz-advanced"'), 'it comes first');
assert.ok(page.includes('進階設定') && page.includes('<details className="quiz-advanced"'), 'the rest sits under 進階設定');
const details = page.slice(page.indexOf('<details className="quiz-advanced"'), page.indexOf('</details>'));
for (const part of ['作答方式', '內容類型', '題數', 'RegionPicker', '開始測驗']) assert.ok(details.includes(part), `${part} is under 進階設定`);
assert.ok(!page.slice(0, page.indexOf('<details className="quiz-advanced"')).includes('開始測驗'), 'no second start button outside');
assert.match(page, /count: 10/, 'the quick start asks 10 questions');
assert.ok(/regions: Object\.keys\(s\.regions\)\.length \? s\.regions : \{\[regions\[0\]\.id\]: \['all'\]\}/.test(page), 'the remembered range, the first region when none');
assert.ok(page.includes('setAdvanced(true)'), 'when nothing can be asked the settings open instead of doing nothing');
console.log('Quiz quick start passed: 快速開始 10 題 first, all other settings under 進階設定.');
