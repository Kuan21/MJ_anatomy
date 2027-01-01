// ZD-08: on a phone the top bar and the body-part buttons keep their words (English above, Chinese below) instead of icon-only buttons.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const css = fs.readFileSync('app/stage/stage.css', 'utf8');
const phone = /@media\(max-width:767px\)\{([\s\S]*?)\n\}/.exec(css)?.[1] ?? '';
assert.ok(phone, 'the phone block exists');
assert.ok(!/\.stage-dock button \.zh\{display:none/.test(phone) && !/\.stage-modes[^}]*\.zh\{display:none/.test(phone), 'the Chinese words of the modes and body parts stay on a phone');
const src = fs.readFileSync('app/stage/stage-chrome.tsx', 'utf8');
for (const w of ['>探索<', '>測驗<', '>動作<', '>工具<', '>搜尋構造<']) assert.ok(src.includes(w), `${w} is a real label`);
console.log('phone toolbar labels passed: 探索, 測驗, 動作, 工具 keep their words on a phone');
