// The two colic flexures are named alike: 右結腸彎曲 and 左結腸彎曲 (the required list's 「左大腸彎」 stays a search word and an accepted answer).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const walk = d => fs.readdirSync(d, {withFileTypes: true}).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const bad = walk('app').filter(f => /\.(ts|tsx)$/.test(f) && fs.readFileSync(f, 'utf8').includes('左大腸彎'));
assert.deepEqual(bad, [], 'the site writes 左結腸彎曲, not 左大腸彎');
const intestines = fs.readFileSync('app/organ/organs/intestines.ts', 'utf8');
assert.ok(intestines.includes("'右結腸彎曲'") && intestines.includes("'左結腸彎曲'"), 'both flexures are in the intestines mode');
const row = JSON.parse(fs.readFileSync('app/mj-required-names-trunk.json', 'utf8')).rows.find(r => r.id === 'AB07-colic-flexure-alias');
assert.ok(row && row.display === 'alias' && row.entries[0].zh === '結腸彎曲' && row.entries[0].zhAliases.includes('大腸彎'), '大腸彎 stays an alias (search and typed answers)');
console.log('Colic flexure name passed: both sides 結腸彎曲, 大腸彎 kept as an alias.');
