// RG-17: what the grading accepts. The short forms of the exam (考試縮寫, decided with #733: a. v. n. m. Ant. Post. Med. Lat. L. R. Sup. Inf. lig. br.), the number of a cranial nerve (CN VII), the usual acronyms
// (SMA, SMV, IMA, IMV, CCA, ECA, ICA, SCM, IVC, SVC) and the two orders of a Chinese name with a position word (上甲狀腺動脈 = 甲狀腺上動脈) are right answers.
// Not changed here: how strict the grading is (a slip of the pen is still 「接近」, only a right answer scores in the mock exam).
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';

const N = await quizModule('app/quiz/naming.ts');
const st = (name, chinese, side, system = 'arterial') => ({name, chinese, side, system});
const judge = (typed, s, needSide = false) => N.judgeName(typed, s, {language: 'any', needSide}).result;
const sup = st('Left superior thyroid artery', '左上甲狀腺動脈', 'left');
const sma = st('Superior mesenteric artery', '上腸繫膜動脈', 'midline');
const cnVII = st('Right facial nerve (VII)', '右顏面神經（第七對腦神經）', 'right', 'nervous');

// short forms of the exam
for (const t of ['Sup. thyroid a.', 'sup thyroid artery'.replace('sup ', 'sup. '), 'Superior thyroid artery', 'Sup. thyroid a', 'SUP. THYROID A.']) assert.equal(judge(t, sup), 'correct', `"${t}"`);
assert.equal(judge('L. sup. thyroid a.', sup, true), 'correct', 'the side letter L. with the side required');
assert.equal(judge('L superior thyroid artery', sup, true), 'correct', 'a lone L');
assert.notEqual(judge('R. sup. thyroid a.', sup, true), 'correct', 'the wrong side letter is not right');
assert.equal(judge('R. sup. thyroid a.', st('Right superior thyroid artery', '右上甲狀腺動脈', 'right'), true), 'correct', 'R. for the right one');
assert.equal(judge('R sup. thyroid a.', st('Right superior thyroid artery', '右上甲狀腺動脈', 'right'), true), 'correct', 'a lone R');
assert.equal(judge('Inf. mesenteric a.', st('Inferior mesenteric artery', '下腸繫膜動脈', 'midline')), 'correct', 'Inf.');
assert.equal(judge('Ant. tibial a.', st('Left anterior tibial artery', '左脛前動脈', 'left')), 'correct', 'Ant.');
assert.equal(judge('Post. tibial a.', st('Left posterior tibial artery', '左脛後動脈', 'left')), 'correct', 'Post.');
assert.equal(judge('Lat. circumflex femoral a.', st('Left lateral circumflex femoral artery', '左旋股外側動脈', 'left')), 'correct', 'Lat.');
assert.equal(judge('Med. circumflex femoral a.', st('Left medial circumflex femoral artery', '左旋股內側動脈', 'left')), 'correct', 'Med.');
// the opposite word is still a different structure, whatever the short form
assert.notEqual(judge('Inf. thyroid a.', sup), 'correct', 'Inf. for a superior structure is wrong');
assert.notEqual(judge('Ant. tibial a.', st('Left posterior tibial artery', '左脛後動脈', 'left')), 'correct', 'Ant. for a posterior structure is wrong');
// a full stop is not needed for the words that are not words on their own... but a lone "sup" is not taken for superior (dotted short forms only)
assert.equal(N.normalize('sup', false), 'sup', 'no dot: no short form');

// CN VII
for (const t of ['CN VII', 'cn 7', 'Facial nerve (VII)', 'facial nerve', 'cranial nerve VII', '顏面神經']) assert.equal(judge(t, cnVII), 'correct', `"${t}"`);
assert.notEqual(judge('CN VI', cnVII), 'correct', 'another cranial nerve is wrong');

// acronyms
for (const [t, s] of [['SMA', sma], ['sma', sma], ['SMV', st('Superior mesenteric vein', '上腸繫膜靜脈', 'midline', 'venous')], ['IMA', st('Inferior mesenteric artery', '下腸繫膜動脈', 'midline')], ['IMV', st('Inferior mesenteric vein', '下腸繫膜靜脈', 'midline', 'venous')], ['SCM', st('Left sternocleidomastoid', '左胸鎖乳突肌', 'left', 'muscular')], ['ECA', st('Left external carotid artery', '左外頸動脈', 'left')], ['IVC', st('Inferior vena cava', '下腔靜脈', 'midline', 'venous')], ['SVC', st('Superior vena cava', '上腔靜脈', 'midline', 'venous')]]) assert.equal(judge(t, s), 'correct', `"${t}"`);
assert.notEqual(judge('SMA', st('Inferior mesenteric artery', '下腸繫膜動脈', 'midline')), 'correct', 'an acronym is only an answer for the structure it names');
assert.notEqual(judge('SMV', sma), 'correct', 'SMV is not SMA');

// Chinese: both orders of a position word
assert.deepEqual(N.zhOrderVariants('上甲狀腺動脈'), ['甲狀腺上動脈']);
assert.deepEqual(N.zhOrderVariants('甲狀腺上動脈'), ['上甲狀腺動脈']);
assert.deepEqual(N.zhOrderVariants('左上甲狀腺動脈'), ['左甲狀腺上動脈'], 'the side stays in front');
assert.deepEqual(N.zhOrderVariants('外頸動脈'), ['頸外動脈']);
assert.deepEqual(N.zhOrderVariants('顏面神經'), [], 'a name without a position word has no second order');
assert.deepEqual(N.zhOrderVariants('右顏面神經（第七對腦神經）'), [], 'a name with brackets is left alone');
for (const t of ['上甲狀腺動脈', '甲狀腺上動脈', '右甲狀腺上動脈', '左甲狀腺上動脈'.replace('左', '左')]) assert.equal(judge(t, sup, false), 'correct', `"${t}"`);
assert.equal(judge('左甲狀腺上動脈', sup, true), 'correct', 'the side given in front');
assert.notEqual(judge('甲狀腺下動脈', sup), 'correct', '下 for 上 is a different artery');
assert.equal(judge('腸繫膜上動脈', sma), 'correct', '腸繫膜上動脈 = 上腸繫膜動脈');

// strictness is not touched: a slip of the pen is close, not right (the mock exam scores a right answer only)
assert.equal(judge('superor thyroid artery', sup), 'close', 'a slip of the pen stays 接近');
assert.equal(judge('mesentric artery', sma), 'wrong', 'a missing word is still wrong');
console.log('Short forms passed: exam abbreviations, CN VII, acronyms and the two orders of a Chinese name; strictness unchanged.');
