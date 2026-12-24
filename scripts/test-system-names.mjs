// ZD-10: one name per thing. Every system and the Organs group has a Chinese name; the home panel and the Quiz call the same layer 「韌帶與筋膜」; a zero count says what to do; the back link names its destination.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const anatomy = fs.readFileSync('app/anatomy.ts', 'utf8');
const rows = [...anatomy.matchAll(/\{id:'([a-z]+)',name:'([^']+)',zh:'([^']*)'/g)];
assert.ok(rows.length >= 15, `systems found: ${rows.length}`);
for (const [, id, name, zh] of rows) assert.ok(zh.trim(), `${id} (${name}) has a Chinese name`);
const catalogue = fs.readFileSync('app/quiz/catalogue.ts', 'utf8');
const quiz = /id: 'ligament', label: '([^']+)', english: '([^']+)'/.exec(catalogue);
const conn = rows.find(r => r[1] === 'connective');
assert.equal(conn[3], quiz[1], 'home panel and Quiz share the Chinese name');
assert.equal(conn[2], quiz[2], 'home panel and Quiz share the English name');
const page = fs.readFileSync('app/page.tsx', 'utf8');
assert.match(page, /<span className="system-en">Organs<\/span><small className="system-zh">器官<\/small>/, 'Organs has its Chinese name');
assert.match(page, /'選性別'/, 'an empty reproductive group tells the user to choose a sex');
assert.match(fs.readFileSync('app/quiz/learn.tsx', 'utf8'), /<span>返回區域選擇<\/span>/, 'back link names its destination like 返回圖譜');
console.log(`system names passed: ${rows.length} systems with Chinese names, Quiz and home panel agree`);
