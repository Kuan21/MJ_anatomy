// 學習「按章節」解剖導覽: the pure parts (which structures are hidden, how a step moves, the remembered switch), the scene keeping the whole chapter, the flight from the previous structure, and the wiring on the lesson page.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';

const R = await quizModule('app/quiz/tour.ts'), Q = await quizModule('app/quiz/catalogue.ts');
const read = f => fs.readFileSync(f, 'utf8');

// only the first part of a chapter opens with the tour
assert.equal(R.hasTour({chapter: {part: 1}}), true); assert.equal(R.hasTour({chapter: {part: 2}}), false); assert.equal(R.hasTour({}), false, 'a lesson by kind has no tour'); assert.equal(R.hasTour(undefined), false);
// layer by layer: what is after the current structure is hidden, the other side of a pair with it; what was seen stays
const sidesOf = id => id === 'a' ? ['a', 'a2'] : id === 'c' ? ['c', 'c2'] : [id];
assert.deepEqual(R.tourHidden(['a', 'b', 'c', 'd'], 0, sidesOf), ['b', 'c', 'c2', 'd'], 'the first structure: everything after it is hidden');
assert.deepEqual(R.tourHidden(['a', 'b', 'c', 'd'], 2, sidesOf), ['d'], 'what was seen stays');
assert.deepEqual(R.tourHidden(['a', 'b', 'c', 'd'], 3, sidesOf), [], 'the last one: nothing is hidden');
assert.ok(!R.tourHidden(['a', 'b'], 0, id => id === 'a' ? ['a', 'b'] : [id]).includes('a'), 'the current structure is never hidden');
// the steps
assert.deepEqual(R.tourMove(0, 4, 1), {pos: 1, done: false}); assert.deepEqual(R.tourMove(3, 4, 1), {pos: 3, done: true}, 'past the last one the tour is done');
assert.deepEqual(R.tourMove(0, 4, -1), {pos: 0, done: false}, 'before the first one it stays'); assert.deepEqual(R.tourMove(2, 4, -1), {pos: 1, done: false});
assert.ok(R.TOUR_STEP_MS >= 2000 && R.TOUR_STEP_MS <= 3000, 'about 2–3 seconds for each structure');
// the switch is remembered and on by default
const store = () => {const m = new Map(); return {getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k)};};
const st = store(); assert.equal(R.loadTourOn(st), true); R.saveTourOn(false, st); assert.equal(R.loadTourOn(st), false); R.saveTourOn(true, st); assert.equal(R.loadTourOn(st), true);
assert.equal(R.loadTourOn({getItem() {throw new Error('blocked');}}), true, 'blocked storage: on');

// the scene keeps the whole chapter (`keep`) next to the nearest ones
const box = (x, id) => ({id, name: id, system: 'arterial', side: 'midline', sections: ['x'], meshIds: [id], bounds: [[x, 0, 0], [x + .01, .01, .01]]});
const scene = [box(0, 't'), ...Array.from({length: 20}, (_, i) => box(.1 * (i + 1), `s${i}`))];
const plain = Q.focusStructures(scene, scene[0], {count: 3}).map(s => s.id), kept = Q.focusStructures(scene, scene[0], {count: 3, keep: ['s18', 's19']}).map(s => s.id);
assert.ok(!plain.includes('s19') && kept.includes('s18') && kept.includes('s19') && kept.includes('t'), 'the chapter structures stay however far they are');
assert.equal(kept.length, plain.length + 2, 'only the chapter structures are added');

// the camera flies from where it was (the tour) or from the whole region (看結構寫名稱)
const viewer = read('app/quiz/viewer.ts'), learn = read('app/quiz/learn.tsx');
assert.match(viewer, /fly\?: boolean \| 'previous'/); assert.match(viewer, /state\.fly === 'previous' \? before :/, 'the tour flies from the previous pose');
assert.match(viewer, /const before = \{position: camera\.position\.clone\(\), target: controls\.target\.clone\(\)\};/, 'the pose is taken before the camera moves');

// the lesson page
assert.match(learn, /\.\.\.\(tourOn && hasTour\(lesson\) \? \{tour: \{playing: true\}\} : \{\}\)/, 'a chapter opens with the tour (first part, setting on)');
assert.match(learn, /if \(run\.tour\) return tourBy\(1\);/, 'Enter and 下一個 move the tour on');
assert.match(learn, /window\.setTimeout\(\(\) => tourRef\.current\(1\), TOUR_STEP_MS\)/, 'the tour moves on by itself');
assert.match(learn, /!run\?\.tour\?\.playing \|\| !shown/, 'a structure is shown before its seconds count');
assert.match(learn, /tourHidden\(run\.queue, run\.pos, sidesOf\)/, 'not yet reached structures are hidden');
assert.match(learn, /keep: run\.lesson!\.items\.flatMap\(i => i\.ids\)/, 'the whole chapter is in the scene');
assert.match(learn, /fly: touring \? 'previous' : undefined/, 'the camera moves from one structure to the next');
for (const a of ['prev', 'toggle', 'next', 'skip']) assert.match(learn, new RegExp(`data-tour="${a}"`), `control ${a}`);
assert.match(learn, /zh: '解剖導覽'/, 'the tour is the first of four steps');
assert.match(learn, /endTour = \(\) => \{if \(run\?\.tour\) go\(run, \{tour: undefined, pos: 0\}, run\.queue\[0\]\);\}/, 'skipping or finishing goes on with 認識 from the first structure');
assert.match(learn, /每章開頭先看解剖導覽/, 'the switch on the map');
// practice and the pass test never carry the tour, and the lesson by kind never has one
assert.equal((learn.match(/tour: \{playing: true\}/g) ?? []).length, 1, 'the tour is only started from the start of a lesson');
console.log('Learn tour passed: hidden/stepping rules, scene keeps the chapter, flight from the previous pose, page wiring.');

// what the tour has shown stays clearly visible (never fainter than TOUR_SEEN_OPACITY), and the tour looks from the front when it can
{
  const viewer = fs.readFileSync('app/quiz/viewer.ts', 'utf8');
  assert.match(viewer, /state\.fly === 'previous' && !isTarget && state\.focus\?\.keep\?\.includes\(structure\.id\)\) material\.opacity = Math\.max\(material\.opacity, TOUR_SEEN_OPACITY\)/, 'seen structures keep a floor of opacity');
  assert.match(viewer, /fraction\(dir\) \+ \(state\?\.fly === 'previous' \? \.3 \* Math\.max\(0, dir\.z\) : 0\)/, 'the tour prefers the front');
  const chapters = fs.readFileSync('app/quiz/chapters.ts', 'utf8'), wall = chapters.slice(chapters.indexOf("id: 'anterior-wall'"), chapters.indexOf("id: 'inguinal'"));
  const at = n => wall.indexOf(`'${n}'`);
  const order = ['external oblique', 'internal oblique', 'transversus abdominis', 'rectus sheath', 'rectus abdominis', 'linea alba'].map(at);
  assert.ok(order.every((x, i) => x > 0 && (i === 0 || x > order[i - 1])), 'anterior wall: surface to depth (flat muscles, sheath, rectus, linea alba)');
}

// the scene of a step also holds the structures the tour keeps when they are of another system than the step's structure
{
  const viewer = fs.readFileSync('app/quiz/viewer.ts', 'utf8');
  assert.match(viewer, /catalogue\.structures\.filter\(s => kept\.has\(s\.id\) && !inScene\.has\(s\.id\)\)/, 'kept structures of other systems join the scene');
}

// TG-04: during the tour of part 1 the later parts of the chapter are out of the picture too (they are not in the queue, so they used to be drawn as faint context)
{
  const T = await quizModule('app/quiz/tour.ts');
  const lessons = [
    {chapter: {id: 'a', part: 1}, items: [{ids: ['x1']}, {ids: ['x2']}]},
    {chapter: {id: 'a', part: 2}, items: [{ids: ['y1', 'y1r']}]},
    {chapter: {id: 'b', part: 2}, items: [{ids: ['z1']}]},
  ];
  assert.deepEqual(T.laterParts(lessons[0], lessons, id => id === 'y1' ? ['y1', 'y1r'] : [id]).sort(), ['y1', 'y1r'], 'only the later parts of the same chapter');
  assert.deepEqual(T.laterParts(undefined, lessons, id => [id]), [], 'no chapter, nothing');
  assert.match(fs.readFileSync('app/quiz/learn.tsx', 'utf8'), /laterParts\(run\.lesson, chapterLessons, sidesOf\)/, 'the page hides them during the tour');
}

// TG-04: in 認識 (naming) the list of hidden structures was never read, so what the tour had not reached yet was drawn all the same once it was in the scene; the tour reads it now
{
  const viewer = fs.readFileSync('app/quiz/viewer.ts', 'utf8');
  assert.match(viewer, /&& !\(state\.fly === 'previous' && !isTarget && hidden\.has\(structure\.id\)\) :/, 'the tour hides the structures it has not reached');
}

// 使用者 2026-12-24: the tour shows the side it picked only; the other side of what has been shown is hidden too (the whole tour, not only one step)
{
  const T = await quizModule('app/quiz/tour.ts');
  const sides = id => ({r1: ['r1', 'l1'], l1: ['r1', 'l1'], r2: ['r2', 'l2'], l2: ['r2', 'l2']})[id] ?? [id];
  assert.deepEqual(T.tourOtherSides(['r1', 'm', 'r2'], 0, sides), ['l1'], 'step 1: the other side of the first structure');
  assert.deepEqual(T.tourOtherSides(['r1', 'm', 'r2'], 2, sides).sort(), ['l1', 'l2'], 'later: the other side of every structure shown so far');
  assert.deepEqual(T.tourOtherSides(['m'], 0, sides), [], 'a midline structure has none');
  assert.match(fs.readFileSync('app/quiz/learn.tsx', 'utf8'), /tourOtherSides\(run\.queue, run\.pos, sidesOf\)/, 'the page hides them during the tour');
}
