// The two colic flexures are named alike: 右結腸彎曲 and 左結腸彎曲 (the required list's 「左大腸彎」 stays a search word and an accepted answer).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const walk = d => fs.readdirSync(d, {withFileTypes: true}).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const bad = walk('app').filter(f => /\.(ts|tsx)$/.test(f) && fs.readFileSync(f, 'utf8').includes('左大腸彎'));
assert.deepEqual(bad, [], 'the site writes 左結腸彎曲, not 左大腸彎');
const intestines = fs.readFileSync('app/organ/organs/intestines.ts', 'utf8');
assert.ok(intestines.includes("'右結腸彎曲'") && intestines.includes("'左結腸彎曲'"), 'both flexures are in the intestines mode');
assert.match(fs.readFileSync('app/mj-search.ts', 'utf8'), /結腸彎曲:\['大腸彎'\]/, '大腸彎 still finds the structure in the search (the required list writes 左大腸彎)');
console.log('Colic flexure name passed: both sides 結腸彎曲, 大腸彎 kept as a search word.');
