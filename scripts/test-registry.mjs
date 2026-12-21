// scripts/registry.mjs: `check` accepts the documented layout and reports each kind of mistake; `sync` keeps every session,
// orders them by ORDER and then by name, and never drops a section it does not know.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {parseSession, parseDecided, sessions, load, render, ORDER} from './registry.mjs';

const good = name => `---\nsession: ${name}\n---\n\n## 狀態\n\n執行中｜2026-12-22 08:00｜備註\n\n## 工作\n\n| 工作內容 | 負責工作階段 | 分支／PR | 開始時間 | 狀態 |\n| --- | --- | --- | --- | --- |\n| 某項工作 | ${name} | #1 | 2026-12-22 | 進行中 |\n| 排期的工作 | ${name}（agent） | （未開分支） | — | 排期 |\n\n## 等使用者決定\n\n- 2026-12-22｜${name}｜某件事\n\n## 附表\n\n| 欄 | 欄 |\n| --- | --- |\n| 甲 | 乙 |\n`;
const problems = (text, name = '甲') => parseSession(text, name).problems;

assert.deepEqual(problems(good('甲')), [], 'the documented layout passes');
assert.deepEqual(problems(good('甲').replace(/\n## 附表[\s\S]*$/, '\n')), [], '附表 is optional');
const cases = [
  ['session name', good('甲').replace('session: 甲', 'session: 乙')],
  ['front matter', good('甲').replace(/^---\n.*\n---\n/, '')],
  ['two status lines', good('甲').replace('執行中｜2026-12-22 08:00｜備註', '執行中｜2026-12-22｜a\n執行中｜2026-12-22｜b')],
  ['status without fields', good('甲').replace('執行中｜2026-12-22 08:00｜備註', '2026-12-22 執行中，說明')],
  ['status time', good('甲').replace('2026-12-22 08:00｜', '12/22｜')],
  ['unknown section', good('甲').replace('## 附表', '## 各工作階段一覽')],
  ['missing section', good('甲').replace(/## 等使用者決定\n\n- .*\n\n/, '')],
  ['section order', good('甲').replace(/(## 工作[\s\S]*?)(## 等使用者決定\n\n- .*\n\n)/, '$2$1')],
  ['table header', good('甲').replace('| 開始時間 |', '| 開始 |')],
  ['row cells', good('甲').replace('| #1 | 2026-12-22 | 進行中 |', '| #1 | 2026-12-22 |')],
  ['row owner', good('甲').replace('| 某項工作 | 甲 |', '| 某項工作 | 乙 |')],
  ['row start', good('甲').replace('| #1 | 2026-12-22 |', '| #1 | 明天 |')],
  ['pending without date', good('甲').replace('- 2026-12-22｜甲｜某件事', '- 某件事')],
  ['pending of another session', good('甲').replace('- 2026-12-22｜甲｜某件事', '- 2026-12-22｜乙｜某件事')],
  ['text outside the table', good('甲').replace('| 排期的工作', '說明文字\n| 排期的工作')],
];
for (const [what, text] of cases) assert.ok(problems(text).length > 0, `check catches: ${what}`);

assert.deepEqual(parseDecided('- 2026-11-29／30｜事項\n- 2026-11-28 20:18｜事項\n').problems, []);
assert.equal(parseDecided('- 事項沒有日期\n').problems.length, 1);

// sync: sessions come from the files present (README and _ files excluded), ORDER first and the rest after, nothing dropped.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'registry-'));
try {
  for (const n of ['新工作階段', ORDER[1], ORDER[0]]) fs.writeFileSync(path.join(dir, n + '.md'), good(n));
  fs.writeFileSync(path.join(dir, '樣式.md'), good('樣式').replace('## 附表', '## 舊一節'));
  fs.writeFileSync(path.join(dir, 'README.md'), '# 說明\n');
  fs.writeFileSync(path.join(dir, '_header.md'), '# 標題\n\n說明\n');
  fs.writeFileSync(path.join(dir, '_decided.md'), '- 2026-12-01｜已決定的事\n');
  assert.deepEqual(sessions(dir), [ORDER[0], ORDER[1], '新工作階段', '樣式'].sort((a, b) => (ORDER.includes(a) ? ORDER.indexOf(a) : 99) - (ORDER.includes(b) ? ORDER.indexOf(b) : 99) || a.localeCompare(b, 'zh-Hant')));
  const d = load(dir), text = render(d);
  for (const n of d.names) assert.ok(text.includes(`| ${n} | 執行中 | 2026-12-22 08:00 | 備註 |`), `status row of ${n}`);
  assert.equal((text.match(/\| 某項工作 \|/g) ?? []).length, 4, 'every work row');
  assert.ok(text.includes('## 樣式：舊一節') && text.includes('## 新工作階段：附表'), 'extra and unknown sections are carried over');
  assert.ok(text.indexOf(`| ${ORDER[0]} |`) < text.indexOf(`| ${ORDER[1]} |`) && text.indexOf(`| ${ORDER[1]} |`) < text.indexOf('| 新工作階段 |'), 'ORDER first');
  assert.ok(text.startsWith('<!-- 由 scripts/registry.mjs sync 生成') && text.includes('- 2026-12-01｜已決定的事'));
} finally { fs.rmSync(dir, {recursive: true, force: true}); }

console.log(`registry tests passed: ${cases.length} kinds of mistake caught, sync keeps every session and section.`);
