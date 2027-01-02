// 「拉近猜」: the rules (stages, points, steps back), the camera option of the viewer, and the page and its route. The look of each stage (is the close-up recognisable, is it hidden by something) is checked on the real 3D scene, not here.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';

const Z = await quizModule('app/quiz/zoom-guess.ts');
// stages: closer first, more points the closer, one point less at each step back, last stage still scores
const st = Z.ZOOM_STAGES;
assert.ok(st.length >= 3 && st.every((s, i) => i === 0 || (s.scale > st[i - 1].scale && s.points < st[i - 1].points)), 'a wider stage is further and worth less');
assert.ok(st.every(s => s.points >= 1 && s.scale > 0 && s.zh), 'every stage scores and has a name');
assert.equal(Z.MAX_ZOOM_POINTS, st[0].points * Z.ZOOM_QUESTIONS);
assert.equal(Z.scaleOf(0), st[0].scale); assert.equal(Z.scaleOf(99), st.at(-1).scale); assert.equal(Z.scaleOf(-4), st[0].scale, 'clamped');
// a right guess ends the question with the points of the stage; a wrong one steps back; wrong at the last stage ends it with 0
let r = Z.startRound(); assert.deepEqual(r, {stage: 0, points: 0, done: false, guesses: 0});
const right0 = Z.guess(r, true); assert.deepEqual([right0.done, right0.points, right0.stage], [true, st[0].points, 0], 'right at the close-up: all points');
let w = Z.guess(r, false); assert.deepEqual([w.done, w.stage, w.points, w.guesses], [false, 1, 0, 1], 'wrong: the camera steps back, the question goes on');
const right1 = Z.guess(w, true); assert.deepEqual([right1.done, right1.points], [true, st[1].points], 'right one step later: one point less');
let x = r; for (let i = 0; i < st.length - 1; i++) x = Z.guess(x, false); assert.equal(x.stage, st.length - 1); assert.equal(x.done, false, 'still a guess at the last stage');
const lost = Z.guess(x, false); assert.deepEqual([lost.done, lost.points, lost.stage], [true, 0, st.length - 1], 'wrong at the last stage: 0 and it is over');
assert.equal(Z.guess(right0, false), right0, 'nothing happens after the end'); assert.equal(Z.guess(right0, true), right0);
// stepping back without guessing
assert.equal(Z.zoomOut(r).stage, 1); assert.equal(Z.zoomOut(r).guesses, 0, 'it is not a guess');
let y = r; for (let i = 0; i < 10; i++) y = Z.zoomOut(y); assert.equal(y.stage, st.length - 1, 'never past the last stage'); assert.equal(Z.canZoomOut(y), false); assert.equal(Z.canZoomOut(r), true);
assert.equal(Z.canZoomOut(right0), false, 'a finished question cannot step back');
assert.deepEqual([Z.giveUp(r).done, Z.giveUp(r).points], [true, 0], 'giving up scores 0');
assert.equal(Z.zoomOut(right0), right0);
// the most a player can have is the close-up right every time, the least is none: a set of ten
assert.equal(Z.ZOOM_QUESTIONS, 10);

// the viewer: the camera distance of a zoomed question is multiplied by `zoomScale`, only with zoom 'target'; without it nothing changes
const viewer = fs.readFileSync('app/quiz/viewer.ts', 'utf8');
assert.match(viewer, /zoomScale\?: number/, 'the option exists');
assert.match(viewer, /region\.frame\.minDistance\) \* \(zoomed && state\.zoomScale \? state\.zoomScale : 1\)/, 'it scales the distance of the framing, and only for the zoomed question');
// the page and the route
const page = fs.readFileSync('app/quiz/zoom-guess-page.tsx', 'utf8');
assert.match(page, /zoom: 'target', zoomScale: scaleOf\(state\.stage\)/, 'each stage sets the camera distance');
assert.match(page, /setCommand\(c => \(\{id: c\.id \+ 1, view: 'know'\}\)\)/, 'a step back frames the same direction again');
assert.match(page, /data-action="zoom-out"/); assert.match(page, /再拉遠/); assert.match(page, /放棄這題/);
const main = fs.readFileSync('web/main.tsx', 'utf8');
assert.match(main, /lazy\(\(\) => import\('\.\.\/app\/quiz\/zoom-guess-page'\)\)/); assert.match(main, /page === '#\/zoom' \? <ZoomGuess\/>/, 'the route');
assert.match(fs.readFileSync('app/quiz/mode-nav.tsx', 'utf8'), /(?:mode-zoom[\s\S]*拉近猜|拉近猜[\s\S]*mode-zoom)/, 'the entrance in the mode bar');// the play screen fills the window like the other play screens, and the stage text stays on one line
const css = fs.readFileSync('app/quiz/quiz.css', 'utf8');
assert.match(css, /\.zoom-guess:has\(> \.quiz-play-layout\)/, 'the zoom play screen is full height like the other play screens');
assert.match(css, /\.zoom-stage\{white-space:nowrap\}/, 'the stage text does not wrap');

console.log('Zoom guess passed: stages and points, steps back, viewer option, page and route.');
