// iPad held upright: the right-hand tool bar is a short band along the top of the picture, yet it begins at 60 % of the width; it used to cut the free part down to a strip beside the left panel,
// so a region (head and neck, pelvis) was framed as a small model in the middle of a 160 px band. freeAreaBesideRails keeps the width and starts below the bar when the bar would leave less than half of the canvas.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';

const F = await quizModule('app/camera-framing.ts');
const base = (w, h, left) => ({left, right: w - 20, top: 160, bottom: h - 64});
// iPad upright (820 x 1180): left panel to 296, tool bar from x = 454 down to y = 180 -> the free part keeps the width and starts under the bar
let a = F.freeAreaBesideRails(base(820, 1180, 296), 820, 1180, [{left: 454, bottom: 180}]);
assert.deepEqual([a.left, a.right, a.top, a.bottom], [296, 800, 192, 1116], 'upright iPad: full width below the tool bar');
assert.ok(a.right - a.left >= 820 * .5, 'at least half of the width is free');
// desktop (1440 x 900): the bar leaves 734 px (more than half), so it keeps limiting the width exactly as before
a = F.freeAreaBesideRails(base(1440, 900, 330), 1440, 900, [{left: 1064, bottom: 180}]);
assert.deepEqual([a.left, a.right, a.top, a.bottom], [330, 1064, 160, 836], 'desktop: unchanged');
// a tall side panel (not a top band) always limits the width, even when little is left
a = F.freeAreaBesideRails(base(1180, 820, 296), 1180, 820, [{left: 700, bottom: 700}]);
assert.deepEqual([a.right, a.top], [700, 160], 'a tall panel on the right still limits the width');
// a phone is never changed (its layout has no such bar)
a = F.freeAreaBesideRails(base(390, 844, 20), 390, 844, [{left: 150, bottom: 120}]);
assert.deepEqual([a.right, a.top], [150, 160], 'phone: unchanged');
// no bar: nothing changes
a = F.freeAreaBesideRails(base(820, 1180, 296), 820, 1180, []);
assert.deepEqual([a.left, a.right, a.top, a.bottom], [296, 800, 160, 1116], 'no bar: unchanged');
// the camera uses it: the region focus asks freeAreaBesideRails for the right edge and the top
const scene = fs.readFileSync('app/scene.tsx', 'utf8');
assert.match(scene, /freeAreaBesideRails\(\{left,right,top,bottom\},w,h,rail&&rail\.width>0\?\[\{left:rail\.left-rect\.left-16,bottom:rail\.bottom-rect\.top\}\]:\[\]\)/, 'the region focus measures the tool bar');
console.log('iPad upright framing passed: the tool bar band no longer shrinks the free part; desktop and phone unchanged.');
