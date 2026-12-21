// 學習「認識」: the camera opens zoomed on the target itself and what stands in front of it is faint glass; every other step and mode opens on the region or section. Source-level checks of the wiring; the drawing is checked in the browser.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const read = f => fs.readFileSync(f, 'utf8');
const viewer = read('app/quiz/viewer.ts'), learn = read('app/quiz/learn.tsx'), page = read('app/quiz/page.tsx'), exam = read('app/quiz/exam.tsx');
assert.match(viewer, /zoom\?: 'target'/, 'view state has zoom');
assert.match(viewer, /view === 'know'\) direction = chooseDirection\(box, seededRandom\(state\.lesson\?\.seed \?\? state\.target\.id\), undefined, true\)/, 'the opening direction is the best-seen one, the same every time');
assert.match(viewer, /const zoomed = state\.zoom === 'target' && \(view === 'random' \|\| view === 'know'\)/, 'zoom frames the target itself');
assert.match(viewer, /if \(zoomed\) computeAutoGlass\(\)/, 'what hides the target is found after framing');
assert.match(viewer, /\(isCover\(structure\) \|\| autoGlass\.has\(structure\.id\) \|\| needleFade\.has\(structure\.id\)\) && !isNeighbour/, 'the hiding structures (and what stands in front of the needle) are glass');
assert.match(viewer, /frameModel\(state\.zoom === 'target' \? 'know' : 'random'\)/, 'the opening view of a question');
assert.match(viewer, /autoGlass\.clear\(\); clearPin\(\)/, 'the glass is cleared with the question');
// only the 認識 step zooms on the answer: practice, pass test, Quiz and exam never pass zoom
assert.match(learn, /zoom: know \? 'target' : undefined/, 'the 認識 step zooms on the target');
assert.ok(!/zoom:/.test(page) && !/zoom:/.test(exam), 'Quiz and the mock exam never open on the answer');
console.log('Quiz initial zoom passed: 認識 opens on the target, the other steps and modes on the region.');
