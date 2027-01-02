// Spelling tolerance of the typed English answer (Quiz writing, 拉近猜 and the mock exam; 使用者 2027-01-02: 「錯一個字母可接受，錯兩個或以上算錯」):
// ONE wrong, missing or extra letter is right in a name of 6 letters or more, and the correct spelling is shown; two or more are wrong; shorter names stay strict.
// Never tolerated: a different side, number or code, ordinal, or a word swapped for its opposite; and a slip that is as close to another real name of the site as to the correct one.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';

const {judgeName, TYPO_TOLERANCE, typoLimit, registerSiteNames} = await quizModule('app/quiz/naming.ts');
const {SYNONYMS} = await quizModule('app/quiz/synonyms.ts');
const s = (name, extra = {}) => ({name, system: 'muscular', side: 'midline', ...extra});
const lenient = {language: 'en', needSide: false, typo: true}, strict = {language: 'en', needSide: false};
const ok = (typed, target, pool = [], o = lenient) => judgeName(typed, target, o, [], pool);

assert.deepEqual(TYPO_TOLERANCE, {fromLength: 6, letters: 1}, 'the tolerance lives in one constant: one letter, from 6 letters');
assert.equal(typoLimit('femur'), 0); assert.equal(typoLimit('radius'), 1); assert.equal(typoLimit('pectoralismajor'), 1, 'never two, however long the name');
assert.equal(typoLimit('三角肌三角肌'), 0, 'Chinese is not tolerated this way');

// one letter from 6 letters; two letters never
let r = ok('Radus', s('Radius'));
assert.deepEqual([r.result, r.typo, r.best], ['correct', true, 'Radius'], 'one missing letter in a 6-letter name is right, with the correct spelling');
assert.equal(ok('Radiuz', s('Radius')).result, 'correct', 'one wrong letter'); assert.equal(ok('Raddius', s('Radius')).result, 'correct', 'one extra letter');
assert.notEqual(ok('Femr', s('Femur')).result, 'correct', 'a 5-letter name has no tolerance');
assert.notEqual(ok('Humrs', s('Humerus')).result, 'correct', 'two slips in a 7-letter name');
assert.equal(ok('Pectoralis majr', s('Pectoralis major')).result, 'correct', 'one slip in a long name');
assert.notEqual(ok('Pectoralis mjr', s('Pectoralis major')).result, 'correct', 'two slips are wrong, even in a long name');
assert.equal(ok('Gastrocnemus', s('Gastrocnemius')).result, 'correct'); assert.notEqual(ok('Gastrocnmus', s('Gastrocnemius')).result, 'correct', 'two slips');
assert.equal(ok('Radius', s('Radius')).typo, undefined, 'an exact answer is not a slip');

// never tolerated
const left = s('Left femoral artery', {side: 'left'}), paired = {language: 'en', needSide: true, typo: true};
assert.notEqual(ok('Right femoral artery', left, [], paired).result, 'correct', 'Right for Left');
assert.notEqual(ok('Lft femoral artry', s('Right femoral artery', {side: 'right'}), [], paired).result, 'correct', 'a slip does not hide the wrong side');
assert.notEqual(ok('Right atrium', s('Left atrium')).result, 'correct', 'left / right of a midline structure');
assert.notEqual(ok('Spinal nerve C6', s('Spinal nerve C5')).result, 'correct', 'a different number');
assert.notEqual(ok('Fourth lumbar vertebra', s('Fifth lumbar vertebra')).result, 'correct', 'a different ordinal');
assert.notEqual(ok('Vertebra L4 body', s('Vertebra L3 body')).result, 'correct', 'a different code');
for (const [typed, name] of [['Rhomboid minor', 'Rhomboid major'], ['Teres minor', 'Teres major'], ['Pectoralis minor', 'Pectoralis major'], ['Superior thyroid artery', 'Inferior thyroid artery'], ['Anterior tibial artery', 'Posterior tibial artery'], ['Greater omentum', 'Lesser omentum'], ['Greater splanchnic nerve', 'Lesser splanchnic nerve']]) assert.notEqual(ok(typed, s(name)).result, 'correct', `${typed} for ${name}`);
assert.equal(ok('Superior thyroid artry', s('Superior thyroid artery')).result, 'correct', 'a slip next to the right word is still a slip');

// a slip that is as close to another real name of the SITE (any region, any wording) as to the correct name is wrong, also when only one region is chosen
registerSiteNames([]);
const target = s('Tensor veli palatini');
assert.equal(ok('Tensor veli palatin', target).result, 'correct', 'alone it is a slip');
registerSiteNames(['Tensor veli palatinii', 'Right pectoralis major']);
assert.equal(ok('Tensor veli palatinis', target).result, 'wrong', 'one letter from the target and from another name of the site');
assert.equal(ok('Tensor veli palatin', target).result, 'correct', 'the other name is two letters away: the target is the closer one');
assert.equal(ok('Tensor veli palatini', target).result, 'correct', 'the exact name is always right');
registerSiteNames(['Lateral plantar nerves']);
assert.equal(ok('Lateral plantar nerves', s('Lateral plantar nerve')).result, 'wrong', 'typed exactly the name of another structure');
assert.equal(ok('Lateral plantar nerves', s('Lateral plantar nerve'), [s('Lateral plantar nerves')]).result, 'wrong', 'also when the other is in the open bank');
// names of paired structures are listed with a side word (Right mental foramen): an answer that is the same as such a name without its side, or nearer to it than to the target, is wrong for a midline target
for (const [target, typed, sided] of [['Omental foramen', 'Mental foramen', ['Right mental foramen', 'Left mental foramen']], ['Mesenteric window', 'Esenteric window', ['Right esenteric window']], ['Hilar vessel', 'Ilar vessel', ['Left ilar vessel']]]) {
  registerSiteNames([]);
  assert.equal(ok(typed, s(target)).result, 'correct', `${typed}: alone it is a slip of ${target}`);
  registerSiteNames(sided);
  assert.equal(ok(typed, s(target)).result, 'wrong', `${typed} is the name of another structure (${sided[0]}) without its side: not credited to ${target}`);
}
registerSiteNames([]);
// the synonym tables count as names of the site too
const alias = Object.values(SYNONYMS).flatMap(row => row.en ?? []).find(n => n.replace(/[^a-z]/gi, '').length >= 8 && /^[a-z ]+$/i.test(n));
assert.ok(alias, 'a synonym of the tables to test with');
registerSiteNames([]);
assert.equal(ok(alias, s(alias + 's')).result, 'wrong', `"${alias}" is a name of the site: one letter from a structure called "${alias}s" is not credited to it`);
registerSiteNames([]);
assert.equal(ok('Radus', s('Radius'), [], strict).result, 'close', 'without the option nothing changes (close stays close)');

// Chinese: a slip is not credited as correct
assert.notEqual(judgeName('肱二頭肌肌', {name: 'Biceps brachii', chinese: '肱二頭肌'}, {language: 'zh', needSide: false, typo: true}).result, 'correct');

// where it is used: Quiz writing and 拉近猜 have the switch (on unless turned off), the mock exam uses the rule without a switch and shows the correct spelling
const src = f => fs.readFileSync(f, 'utf8'), pref = src('app/quiz/typo-pref.tsx'), quiz = src('app/quiz/page.tsx'), zoom = src('app/quiz/zoom-guess-page.tsx'), exam = src('app/quiz/exam.tsx');
assert.match(pref, /getItem\(KEY\) !== 'off'/, 'on unless the person turned it off');
assert.match(pref, /拼字容錯：\{on \? '開' : '關'\}/, 'the switch is named 拼字容錯：開／關');
for (const [n, text] of [['quiz', quiz], ['zoom', zoom]]) assert.ok(text.includes('<TypoToggle/>') && /typo\b/.test(text), `${n}: the switch is under the answer box and feeds judgeName`);
assert.ok(/needSide: paired, typo: true\}/.test(exam) && !/TypoToggle|useTypoTolerance/.test(exam), 'the mock exam always uses the rule, without a switch');
assert.ok(exam.includes('正確拼法：{st.spelling}') && exam.includes('spelling?: string'), 'the exam review shows 你的答案 and 正確拼法 of a slip');
assert.ok(zoom.includes('setSlip(verdict.result === \'correct\' && verdict.typo') && zoom.includes('正確拼法</span><b>{slip.spelling}') && zoom.includes('你的答案</span><b>{slip.mine}'), 'zoom guess: the result area (after a correct answer the screen moves there) shows 你的答案 and 正確拼法 of a slip');
assert.ok(quiz.includes('judgeName(typed, target, {language, needSide, typo}, related, [...structures.values()])'), 'the open bank is also compared');
console.log('Typo tolerance passed: one letter from 6 letters, two never; sides, numbers, ordinals, opposites and names of other structures never; the mock exam uses the same rule.');
