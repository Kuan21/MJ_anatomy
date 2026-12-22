// Mock exam: every station keeps the direction it was asked from, and the result page can show the station again from it (重看出題角度).
// Source-level checks of the wiring (viewer report, station record, result page); the 3D drawing itself is checked in the browser. Prints pass/fail only.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const read = f => fs.readFileSync(f, 'utf8');
const viewer = read('app/quiz/viewer.ts'), parts = read('app/quiz/parts.tsx'), exam = read('app/quiz/exam.tsx');
assert.match(viewer, /'random' \| 'direction'/, 'view direction exists');
assert.match(viewer, /direction\?: \(key: string, direction: \[number, number, number\]\) => void/, 'direction callback');
assert.match(viewer, /if \(view === 'direction' && state\.command\.direction\) direction\.set\(\.\.\.state\.command\.direction\)\.normalize\(\)/, 'look from the given direction');
assert.match(viewer, /if \(view === 'random' \|\| view === 'direction'\) callbacks\.direction\?\.\(state\.key, \[direction\.x, direction\.y, direction\.z\]\)/, 'the direction is reported');
assert.match(viewer, /\{applyAppearance\(\); if \(state\.command\.view !== 'direction'\) frameModel\([^;]*\); (?:applyAppearance\(\); )?if \(state\.pin\) placePinFor\(state\.command\.view\);\}/, 'a station shown again keeps its direction and still gets its needle');
assert.match(parts, /onDirection/, 'the scene passes the direction on');
assert.match(exam, /angle\?: \[number, number, number\]/, 'station.angle');
assert.match(exam, /angle: angle\.current\?\.key === questionKey \? angle\.current\.direction : undefined/, 'the angle belongs to the station that was asked');
assert.match(exam, /onDirection=\{\(key, direction\) => \{angle\.current = \{key, direction\};\}\}/, 'the run records the direction');
assert.match(exam, /view: 'random'\}\)\)\}>換角度</, 'the 換角度 button stays');
assert.match(exam, /重看出題角度/, 'review button');
assert.match(exam, /command: \{id: 1, view: 'direction', direction: st\.angle\}/, 'the review looks from the recorded direction');
assert.match(exam, /open === i && !!st\.angle && !!catalogue/, 'one station at a time');
console.log('Quiz exam angle passed: direction reported, kept per station, shown again on the result page.');
