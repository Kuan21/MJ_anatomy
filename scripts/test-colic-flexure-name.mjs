// The two colic flexures are named alike: 右結腸彎曲 and 左結腸彎曲. The required list writes 「左大腸彎」: that stays a search word and an accepted answer in the Quiz (left or right in front), and 「脾曲」「Splenic flexure」 are accepted for the left one, 「肝曲」「Hepatic flexure」 for the right one.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {quizModule} from './quiz-modules.mjs';
const walk = d => fs.readdirSync(d, {withFileTypes: true}).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const bad = walk('app').filter(f => /\.(ts|tsx)$/.test(f) && fs.readFileSync(f, 'utf8').includes('左大腸彎') && !f.endsWith('synonyms.ts'));
assert.deepEqual(bad, [], 'the site writes 左結腸彎曲, not 左大腸彎 (the Quiz synonym table is the one place that lists it as an accepted answer)');
const intestines = fs.readFileSync('app/organ/organs/intestines.ts', 'utf8');
assert.ok(intestines.includes("'右結腸彎曲'") && intestines.includes("'左結腸彎曲'"), 'both flexures are in the intestines mode');
const row = JSON.parse(fs.readFileSync('app/mj-required-names-trunk.json', 'utf8')).rows.find(r => r.id === 'AB07-colic-flexure-alias');
assert.ok(row && row.display === 'alias' && row.entries[0].zhAliases.includes('大腸彎') && row.entries[0].zhAliases.length === 1, '大腸彎 stays a search word and an accepted name');
// the Quiz: judgeName on the structures as the organ mode gives them (the side is part of the name, side = midline) and on side-split ones
const {judgeName} = await quizModule('app/quiz/naming.ts');
const any = {language: 'any', needSide: false}, strict = {language: 'any', needSide: true};
const make = (name, chinese, side) => ({name, chinese, side});
const bank = path => { try { return JSON.parse(fs.readFileSync(path, 'utf8')).structures ?? []; } catch { return []; } };
const real = fs.readdirSync('public/models').filter(f => /^quiz-.*\.json$/.test(f)).flatMap(f => bank(`public/models/${f}`)).filter(s => /colic flexure/i.test(s.name));
const lefts = [make('Left colic flexure', '左結腸彎曲', 'midline'), make('Left colic flexure', '左結腸彎曲', 'left'), ...real.filter(s => /^left/i.test(s.name))];
const rights = [make('Right colic flexure', '右結腸彎曲', 'midline'), make('Right colic flexure', '右結腸彎曲', 'right'), ...real.filter(s => /^right/i.test(s.name))];
for (const s of lefts) for (const t of ['左結腸彎曲', '左大腸彎', '大腸彎', 'Left colic flexure', '脾曲', 'Splenic flexure']) for (const o of [any, strict]) assert.equal(judgeName(t, s, o).result, 'correct', `${s.name} (${s.side}) accepts ${t} (${o.needSide})`);
for (const s of rights) for (const t of ['右結腸彎曲', '右大腸彎', '大腸彎', 'Right colic flexure', '肝曲', 'Hepatic flexure']) for (const o of [any, strict]) assert.equal(judgeName(t, s, o).result, 'correct', `${s.name} (${s.side}) accepts ${t} (${o.needSide})`);
for (const s of lefts) for (const t of ['肝曲', 'Hepatic flexure']) assert.notEqual(judgeName(t, s, any).result, 'correct', `${s.name}: ${t} is the other flexure`);
for (const s of rights) for (const t of ['脾曲', 'Splenic flexure']) assert.notEqual(judgeName(t, s, any).result, 'correct', `${s.name}: ${t} is the other flexure`);
console.log(`Colic flexure name passed: both sides 結腸彎曲, 大腸彎 accepted in the Quiz and the search, ${real.length} structures of the real banks checked.`);
