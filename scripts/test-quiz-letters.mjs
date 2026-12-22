// 逐字練習 (Quiz 看結構寫名稱, the English name typed letter by letter): the name that is practised, lenient matching (case, spaces, hyphens and other marks, accents),
// a wrong letter that keeps the cursor, scoring of a finished name, the clock, the saved settings, the record of an answer and the run kept in 學習記錄.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';

const L = await quizModule('app/quiz/letters.ts'), eng = await quizModule('app/quiz/engine.ts'), S = await quizModule('app/study-records/store.ts');
const mem = () => {const m = new Map(); return {getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k)};};

// ---- the practised name: no bracketed other spelling, no side unless it must be answered
assert.equal(L.practiceName('Right kidney', false), 'Kidney', 'the first letter stays a capital');
assert.equal(L.practiceName('Right least splanchnic nerve', false), 'Least splanchnic nerve');
assert.equal(L.practiceName('greater omentum', false), 'greater omentum', 'a name written in small letters stays so');
assert.equal(L.practiceName('Right kidney', true), 'Right kidney');
assert.equal(L.practiceName('Acromial part of left deltoid', false), 'Acromial part of deltoid');
assert.equal(L.practiceName('Hip bone (coxal bone)', false), 'Hip bone');
assert.equal(L.practiceName('Left', false), 'Left', 'a name that is only a side word is kept');

// ---- typing: only letters and digits are typed; marks fill in by themselves and never count as wrong
const slots = L.slotsOf('Gastro-omental a. (L1)');
assert.equal(L.typeableCount(slots), 'Gastroomentala L1'.replace(/\s/g, '').length);
let pos = L.nextSlot(slots, 0), wrong = 0;
for (const ch of 'gASTRO omental A l1') {
  const step = L.press(slots, pos, ch);
  if (step.result === 'wrong') wrong++;
  pos = step.pos;
}
assert.equal(wrong, 0, 'case, spaces and hyphens are lenient');
assert.equal(pos, slots.length, 'the whole name is typed (the closing bracket fills in by itself)');
const s2 = L.slotsOf('Liver');
assert.deepEqual(L.press(s2, 0, 'x'), {result: 'wrong', pos: 0}, 'a wrong letter keeps the cursor');
assert.deepEqual(L.press(s2, 0, '-'), {result: 'ignored', pos: 0}, 'a hyphen where none is needed is ignored, not wrong');
assert.deepEqual(L.press(s2, 0, ' '), {result: 'ignored', pos: 0});
assert.deepEqual(L.press(s2, 0, 'L'), {result: 'ok', pos: 1});
assert.deepEqual(L.press(s2, 5, 'a'), {result: 'ignored', pos: 5}, 'nothing more after the end');
assert.equal(L.press(L.slotsOf('Ménière'), 1, 'e').result, 'ok', 'an accented letter is the plain letter');
assert.equal(L.press(L.slotsOf('Liver'), 0, '里').result, 'ignored', 'a Chinese character is not a letter of the English name');
assert.equal(L.doneCount(s2, 3), 3);

// ---- scoring of a finished name
assert.equal(L.lettersResult({wrong: 0, hints: 0, revealed: false}), 'correct');
assert.equal(L.lettersResult({wrong: 2, hints: 0, revealed: false}), 'correct', 'typed to the end without 提示 is right, however many wrong letters');
assert.equal(L.lettersResult({wrong: 9, hints: 0, revealed: false}), 'correct');
assert.equal(L.lettersResult({wrong: 3, hints: 2, revealed: false}), 'close');
assert.equal(L.lettersResult({wrong: 0, hints: 1, revealed: false}), 'close');
assert.equal(L.lettersResult({wrong: 0, hints: 0, revealed: true}), 'skipped');
assert.equal(L.clockText(0), '00:00'); assert.equal(L.clockText(75.9), '01:15'); assert.equal(L.clockText(3725), '1:02:05'); assert.equal(L.clockText(-3), '00:00');

// ---- 考試縮寫: whole words only (plurals stay), any case; after the side word is dropped
assert.equal(L.examName('Ophthalmic artery'), 'Ophthalmic a.');
assert.equal(L.examName('Superior branch of oculomotor nerve'), 'Sup. br. of oculomotor n.');
assert.equal(L.examName('Anterior Posterior Medial Lateral Left Right Superior Inferior'), 'Ant. Post. Med. Lat. L. R. Sup. Inf.');
assert.equal(L.examName('Vein MUSCLE ligament Branch'), 'v. m. lig. br.', 'upper and lower case are the same');
assert.equal(L.examName('Lumbar splanchnic nerves'), 'Lumbar splanchnic nerves', 'a plural is not shortened');
assert.equal(L.examName('Arteries of the lateralis'), 'Arteries of the lateralis', 'part of a longer word is not shortened');
assert.equal(L.examName('Arterial circle and nervous system'), 'Arterial circle and nervous system');
assert.equal(L.lettersName('Right lateral rectus', false, true), 'Lat. rectus', 'the side is dropped first');
assert.equal(L.lettersName('Right lateral rectus', true, true), 'R. Lat. rectus');
assert.equal(L.lettersName('Right lateral rectus', true, false), 'Right lateral rectus', 'off: the full name as before');
assert.equal(L.lettersName('Inferior ophthalmic vein (V)', false, true), 'Inf. ophthalmic v.');
// the full stop: typed (a computer) or skipped by itself (a touch screen, by default)
const typeIn = (slots, keys) => {let p = L.nextSlot(slots, 0), w = 0; for (const ch of keys) {const step = L.press(slots, p, ch); if (step.result === 'wrong') w++; p = step.pos;} return {pos: p, wrong: w, done: p >= slots.length};};
const typedDots = L.slotsOf('Sup. rectus', true), skippedDots = L.slotsOf('Sup. rectus', false);
assert.equal(L.typeableCount(typedDots), 'Sup.rectus'.length); assert.equal(L.typeableCount(skippedDots), 'Suprectus'.length);
assert.deepEqual(typeIn(typedDots, 'Sup. rectus'), {pos: typedDots.length, wrong: 0, done: true});
assert.deepEqual(typeIn(typedDots, 'Sup.rectus'), {pos: typedDots.length, wrong: 0, done: true}, 'the space after the dot is free');
assert.deepEqual(typeIn(typedDots, 'Sup r'), {pos: 3, wrong: 1, done: false}, 'a dot left out: the next letter is wrong and the cursor stays at the dot');
assert.equal(typeIn(typedDots, 'Sup r.ectus').done, false, 'the dot left out must still be typed');
assert.deepEqual(typeIn(skippedDots, 'Sup rectus'), {pos: skippedDots.length, wrong: 0, done: true}, 'skipped: no dot needed');
assert.deepEqual(typeIn(skippedDots, 'Sup. rectus'), {pos: skippedDots.length, wrong: 0, done: true}, 'skipped: a dot written anyway is not wrong');
assert.deepEqual(typeIn(typedDots, 'S.u.p.. r.e.c.t.u.s.'), {pos: typedDots.length, wrong: 0, done: true}, 'dots too many (handwriting) are never wrong');
assert.deepEqual(typeIn(skippedDots, 'SUP. RECTUS'), {pos: skippedDots.length, wrong: 0, done: true}, 'a whole word written by hand at once is judged letter by letter');
assert.equal(L.dotsSkipped({}, true), true); assert.equal(L.dotsSkipped({}, false), false, 'by default skipped on a touch screen only');
assert.equal(L.dotsSkipped({dotSkip: false}, true), false); assert.equal(L.dotsSkipped({dotSkip: true}, false), true);

// ---- settings: off by default, sound on and quiet, hint text shown, 考試縮寫 on; unreadable values fall back
const st = mem();
assert.deepEqual(L.readLetterSettings(st), {on: false, sound: true, volume: .3, hint: 'text', abbr: true});
L.writeLetterSettings({on: true, sound: false, volume: .8, hint: 'blanks', abbr: false, dotSkip: true}, st);
assert.deepEqual(L.readLetterSettings(st), {on: true, sound: false, volume: .8, hint: 'blanks', abbr: false, dotSkip: true});
st.setItem('mj-quiz-letters', JSON.stringify({on: 'yes', volume: 9, hint: 'x', abbr: 'no', dotSkip: 'x'}));
assert.deepEqual(L.readLetterSettings(st), {on: false, sound: true, volume: 1, hint: 'text', abbr: true});
st.setItem('mj-quiz-letters', '{broken'); assert.equal(L.readLetterSettings(st).on, false);
assert.equal(L.readLetterSettings(null).on, false); L.writeLetterSettings(L.DEFAULT_LETTER_SETTINGS, null);   // no storage: no error

// ---- the record of an answer (once only) and its result
let session = {queue: ['a', 'b', 'c'], answers: []};
session = eng.recordLetters(session, 0, 'Liver', {wrong: 0, hints: 0}, 'correct');
session = eng.recordLetters(session, 0, 'Liver', {wrong: 5, hints: 0}, 'correct');
assert.equal(session.answers.length, 1, 'cannot be recorded twice');
session = eng.recordLetters(session, 1, 'Spleen', {wrong: 2, hints: 1}, 'close');
session = eng.recordLetters(session, 2, 'Pancreas', {wrong: 0, hints: 0}, 'skipped');
assert.deepEqual(session.answers.map(a => [a.correct, a.result, a.letters.wrong, a.letters.hints, a.typed]), [[true, 'correct', 0, 0, 'Liver'], [false, 'close', 2, 1, 'Spleen'], [false, 'skipped', 0, 0, undefined]]);
assert.deepEqual(eng.retryMistakes(session).queue, ['b', 'c'], 'a name with 提示 or 顯示答案 goes back to the mistakes');

// ---- 學習記錄: mode and wrong letters are kept with the run (and only for a Quiz run)
const ls = mem();
S.addHistory({kind: 'quiz', scope: '腹部', count: 10, score: 7, seconds: 95, mode: 'letters', wrong: 4}, ls, new Date('2026-12-19T10:00:00Z'));
S.addHistory({kind: 'quiz', scope: '頭', count: 5, score: 5, seconds: 40}, ls, new Date('2026-12-19T11:00:00Z'));
S.addHistory({kind: 'exam', scope: '頸', count: 5, score: 3, seconds: 400, mode: 'letters', wrong: 2}, ls, new Date('2026-12-19T12:00:00Z'));
const [exam, plain, letters] = S.loadHistory(ls);
assert.equal(letters.mode, 'letters'); assert.equal(letters.wrong, 4); assert.equal(letters.scope, '腹部'); assert.equal(letters.count, 10); assert.equal(letters.seconds, 95);
assert.equal(plain.mode, undefined); assert.equal(plain.wrong, undefined);
assert.equal(exam.mode, undefined, 'a mock exam is never a 逐字練習 run'); assert.equal(exam.wrong, undefined);
assert.equal(S.cleanEntry({...letters, wrong: -1}).wrong, undefined, 'a broken count is dropped, the run is kept');

// ---- wiring: the Quiz offers the mode, the run page keeps it, and the records page shows it
const page = fs.readFileSync('app/quiz/page.tsx', 'utf8'), setupPage = fs.readFileSync('app/quiz/setup-page.tsx', 'utf8'), run = fs.readFileSync('app/quiz/run.tsx', 'utf8'), records = fs.readFileSync('app/study-records/page.tsx', 'utf8');
assert.ok(page.includes('<LettersPractice') && page.includes('recordLetters') && page.includes('setTimeout(() => advance.current(), 600)'), 'the question screen types the name letter by letter and goes on by itself');
assert.ok(setupPage.includes('逐字練習') && setupPage.includes('useLetterSettings'), 'the setup screen offers 逐字練習');
assert.ok(run.includes("mode: 'letters'"), 'the run page records the mode');
assert.ok(records.includes("e.mode === 'letters'"), 'the records page shows the mode');
const ui = fs.readFileSync('app/quiz/letters-ui.tsx', 'utf8') + fs.readFileSync('app/quiz/letters-sound.ts', 'utf8');
assert.ok(!/<audio|\.mp3|\.wav|\.ogg/.test(ui), 'sounds are made with Web Audio, no sound files');
assert.ok(ui.includes('navigator.vibrate'), 'vibration where the device has it');
console.log('Quiz 逐字練習: name, lenient typing, scoring, settings, records and wiring OK.');
