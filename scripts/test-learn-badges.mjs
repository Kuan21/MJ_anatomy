// 學習「地區徽章」: bronze at a third of the lessons passed, silver at two thirds, gold when all are passed; the map shows it and says how many lessons to the next; the entrance reads the counts the map left.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';

const B = await quizModule('app/quiz/badges.ts');
const tier = (p, t) => B.badgeOf(p, t).tier;
assert.deepEqual(['bronze', 'silver', 'gold'].map(x => B.BADGES.find(b => b.tier === x).zh), ['銅徽章', '銀徽章', '金徽章'], 'the names say what they are');
// 12 lessons: 4 bronze, 8 silver, 12 gold
assert.equal(tier(0, 12), 'none'); assert.equal(tier(3, 12), 'none'); assert.equal(tier(4, 12), 'bronze'); assert.equal(tier(7, 12), 'bronze'); assert.equal(tier(8, 12), 'silver'); assert.equal(tier(11, 12), 'silver'); assert.equal(tier(12, 12), 'gold');
// a small region (8 lessons): 3, 6, 8 (a third and two thirds round up)
assert.deepEqual([0, 2, 3, 5, 6, 7, 8].map(p => tier(p, 8)), ['none', 'none', 'bronze', 'bronze', 'silver', 'silver', 'gold']);
assert.equal(tier(1, 1), 'gold', 'one lesson: passing it is every lesson'); assert.equal(tier(0, 0), 'none', 'no lessons: no badge');
assert.equal(tier(20, 12), 'gold', 'more than the total is capped'); assert.equal(tier(-3, 12), 'none');
// what is next and how far
assert.deepEqual(B.badgeOf(0, 12).next, {tier: 'bronze', zh: '銅徽章', more: 4});
assert.deepEqual(B.badgeOf(4, 12).next, {tier: 'silver', zh: '銀徽章', more: 4});
assert.deepEqual(B.badgeOf(11, 12).next, {tier: 'gold', zh: '金徽章', more: 1});
assert.equal(B.badgeOf(12, 12).next, undefined, 'nothing after gold');
// the entrance has no lessons: it reads what the map saved; damaged or missing data shows nothing
const mem = new Map(), store = {getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v)};
assert.equal(B.loadBadgeSummary('head', store), null);
B.saveBadgeSummary('head', 9, 12, store); assert.equal(B.loadBadgeSummary('head', store).tier, 'silver'); assert.equal(B.loadBadgeSummary('neck', store), null, 'per region');
mem.set('mj-learn-badge:pelvis', '{"passed":1}'); assert.equal(B.loadBadgeSummary('pelvis', store), null);
mem.set('mj-learn-badge:abdomen', 'not json'); assert.equal(B.loadBadgeSummary('abdomen', store), null);
assert.equal(B.loadBadgeSummary('head', {getItem() {throw new Error('blocked');}}), null);
assert.doesNotThrow(() => B.saveBadgeSummary('head', 1, 2, {setItem() {throw new Error('full');}}));
// the pages
const learn = fs.readFileSync('app/quiz/learn.tsx', 'utf8'), hub = fs.readFileSync('app/quiz/learn-hub.tsx', 'utf8');
assert.match(learn, /badgeOf\(passedCount, lessons\.length\)/, 'the map computes the badge of what it shows');
assert.match(learn, /saveBadgeSummary\(regionId, passedCount, lessons\.length\)/, 'and leaves the counts for the entrance');
assert.match(learn, /再過關 \$\{badge\.next\.more\} 關得\$\{badge\.next\.zh\}/, 'says how many lessons to the next badge');
assert.match(hub, /loadBadgeSummary\(r\.id\)/, 'the entrance reads them');
console.log('Learn badges passed: bronze, silver, gold by the share of lessons passed, next badge, saved counts, page wiring.');
