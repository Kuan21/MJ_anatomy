// 手機分頁列：只在自己的範圍內橫向捲動、載入時把目前分頁帶到中間；「返回圖譜」在手機只留箭頭（名稱仍在）。整頁不橫向捲動由 scripts/browser/mode-nav-phone.cjs 量測。
import assert from 'node:assert/strict';
import fs from 'node:fs';
const nav = fs.readFileSync('app/quiz/mode-nav.tsx', 'utf8'), css = fs.readFileSync('app/quiz/quiz.css', 'utf8');
assert.ok(/<nav className="mode-nav"[^>]*ref=\{scrollToCurrentTab\}/.test(nav), 'the tab bar brings the current tab into view');
assert.ok(/scrollLeft = Math\.max\(0, tab\.offsetLeft/.test(nav) && !/scrollIntoView/.test(nav), 'it scrolls the bar itself, never the page');
const phone = /@media\(max-width:767px\)\{([\s\S]*?)\n\}/.exec(css.slice(css.indexOf('手機（767 px 以下）：分頁列')))?.[1] ?? '';
assert.ok(phone, 'the phone block exists');
assert.match(phone, /\.mode-nav\{[^}]*overflow-x:auto/, 'the bar scrolls sideways by itself');
assert.match(phone, /\.mode-nav\{[^}]*min-width:0/, 'and may shrink below its content');
assert.match(phone, /\.mode-nav-link\{[^}]*flex:0 0 auto/, 'a tab never shrinks into its neighbour');
assert.match(phone, /\.quiz-back>span\{[^}]*clip:rect/, 'the back link keeps its name for screen readers and shows only the arrow');
assert.ok(!/@media\(min-width/.test(css.slice(css.indexOf('手機（767 px 以下）：分頁列'))), 'desktop and iPad stay as they were');
console.log('Mode nav on a phone passed: the bar scrolls itself, the current tab is centred, the back link is the arrow.');
