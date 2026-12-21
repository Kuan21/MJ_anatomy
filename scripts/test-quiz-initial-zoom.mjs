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
// zoom on the answer: the 認識 step, and 看結構寫名稱 (only while 「鏡頭自動對準題目」 is on, see test-quiz-auto-zoom); practice and pass test open on an AREA around the answer (see test-quiz-auto-zoom), Quiz level 1 and the exam never
assert.match(learn, /zoom: know \? 'target' : autoZoom \? 'area' : undefined/, 'the 認識 step zooms on the target, practice and pass test on an area around it');
assert.match(page, /zoom: naming && autoZoom \? 'target' : undefined/, 'naming zooms only with the setting on');
assert.equal((page.match(/zoom:/g) ?? []).length, 1, 'the Quiz has one place that zooms');
assert.ok(!/zoom:/.test(exam), 'the mock exam never opens on the answer');
console.log('Quiz initial zoom passed: 認識 and 看結構寫名稱 open on the target, the other steps and modes on the region.');
