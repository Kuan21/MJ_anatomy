// Level 3 (看結構寫名稱) question pool: which structures qualify per region, and which are left out and why.
// `node scripts/report-quiz-level2.mjs` writes docs/quiz-level2-pool.md; `--check` fails when the file is stale or a synonym row of app/quiz/synonyms.ts is not listed for review.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';
const {exclusionOf, nameCounts, neighbours} = await quizModule('app/quiz/level2.ts'), {SYNONYMS} = await quizModule('app/quiz/synonyms.ts');
const regions = [['lower', '下肢'], ['upper', '上肢'], ['thorax', '胸腔'], ['back', '背部'], ['heart', '心臟'], ['lung', '肺'], ['brain', '腦'], ['ear', '耳'], ['eye', '眼'], ['head-neck', '頭頸'], ['abdomen', '腹部'], ['pelvis', '骨盆與會陰']];
const reasons = {'no-chinese-name': '缺中文名', 'name-not-unique': '名稱與同範圍其他構造重複'};
const lines = ['# Quiz 第三級（看結構寫名稱）題庫範圍', '', '此檔由 `node scripts/report-quiz-level2.mjs` 產生，請勿手改。第一級、第二級（學習關卡）與第三級共用同一個題庫（`node scripts/check-quiz-banks.mjs` 逐一比對）。第三級要出題需要：有模型、有中文名、名稱在同一部位內不與其他構造重複（打出名稱只有一個正確答案）。資料卡欄位尚有空白的構造照樣出題，答題後空白欄位顯示「尚無資料」（清單見 `docs/quiz-card-gaps.md`）。無法出題的構造列於下，並會讓檢查失敗。', ''];
let total = 0, kept = 0;
for (const [id, label] of regions) {
  const catalogue = JSON.parse(fs.readFileSync(`public/models/quiz-${id}.json`, 'utf8')), counts = nameCounts(catalogue);
  const out = catalogue.structures.filter(s => !s.viewOnly).map(s => ({s, why: exclusionOf(s, counts)})), left = out.filter(x => x.why), inPool = out.length - left.length;
  const sample = catalogue.structures.find(s => !exclusionOf(s, counts));
  if (sample) assert.ok(neighbours(catalogue, sample).every(n => n.id !== sample.id), `${id}: a neighbour is the target itself`);
  assert.ok(inPool > 0, `${id}: empty level 3 pool`);
  total += out.length; kept += inPool;
  lines.push(`## ${label}（${id}）：${inPool} / ${out.length} 可出題`, '');
  if (!left.length) {lines.push('沒有排除的構造。', ''); continue;}
  for (const why of Object.keys(reasons)) {
    const group = left.filter(x => x.why === why).map(x => `${x.s.name}${x.s.chinese ? `（${x.s.chinese}）` : ''}${x.s.side === 'midline' ? '' : ` [${x.s.side}]`}`).sort();
    if (!group.length) continue;
    lines.push(`### ${reasons[why]}（${group.length}）`, '', ...group.map(g => `- ${g}`), '');
  }
}
lines.splice(3, 0, `合計：${kept} / ${total} 個構造可出題。`, '');
const text = lines.join('\n') + '\n';
if (process.argv.includes('--check')) {
  // every synonym row must be listed for the owner to check: in REVIEW_LOG.md (frozen since 2026-11-14, rows added before then) or in the review record of the PR
  // that added it (docs/review-log/pr-<number>.md), in the same table form `| name |`
  const logs = ['REVIEW_LOG.md', ...fs.readdirSync('docs/review-log').filter(f => /^pr-\d+\.md$/.test(f)).map(f => `docs/review-log/${f}`)], log = logs.map(f => fs.readFileSync(f, 'utf8')).join('\n');
  for (const key of Object.keys(SYNONYMS)) assert.ok(log.includes(`| ${key} |`), `synonym row "${key}" is listed neither in REVIEW_LOG.md nor in docs/review-log/pr-*.md`);
  assert.equal(fs.existsSync('docs/quiz-level2-pool.md') && fs.readFileSync('docs/quiz-level2-pool.md', 'utf8'), text, 'docs/quiz-level2-pool.md is stale: run node scripts/report-quiz-level2.mjs');
  console.log(`Quiz level 3 pool passed: ${kept} / ${total} structures qualify, exclusion list is current.`);
} else {fs.writeFileSync('docs/quiz-level2-pool.md', text); console.log(`wrote docs/quiz-level2-pool.md: ${kept} / ${total}`);}
