// ZD-06: one name per action. Every reset control says 「重設全部」; showing hidden structures is the one bottom chip 「已隱藏 N 件　全部顯示」; the card says 「取消選取」 and its hint names the button it points to (「Focus 放大」).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {globSync} from 'node:fs';
const page = fs.readFileSync('app/page.tsx', 'utf8');
const resetNames = (page.match(/重設全部/g) ?? []).length;
assert.ok(resetNames >= 2, `the panel button and the pose tool say 重設全部 (found ${resetNames})`);
for (const old of ['回到初始設定', 'Reset view and layers', '還原隱藏', '<Undo2 size={14}/> 重設', '<span>Clear<small>清除</small></span>']) assert.ok(!page.includes(old), `old wording removed: ${old}`);
assert.ok(!page.includes('顯示已隱藏</Button>'), 'one place only: the chip at the bottom');
assert.match(page, /已隱藏 \$\{hiddenCount\} 件　全部顯示/, 'the chip says what a click does');
assert.match(page, /開啟時預設隱藏乳房構造/, 'the default hidden structures are explained');
assert.match(page, /<span>Deselect<small>取消選取<\/small><\/span>/, 'the card button matches the selection toolbar');
const files = [...globSync('app/**/*.{ts,tsx}')];
const hints = files.filter(f => fs.readFileSync(f, 'utf8').includes('不在目前視野'));
assert.ok(hints.length >= 6, 'out-of-view hints found');
for (const f of hints) {
  const t = fs.readFileSync(f, 'utf8');
  assert.ok(!t.includes('按 Focus 查看'), `${f}: the hint names the button`);
  // the main page has the toolbar button 「對準」; the detail modes have a card button 「Focus｜放大」
  assert.match(t, f.endsWith('app/page.tsx') ? /按「對準」查看/ : /按「Focus 放大」查看/, f);
}
console.log(`reset names passed: ${resetNames} 重設全部, ${hints.length} files with the Focus 放大 hint`);
