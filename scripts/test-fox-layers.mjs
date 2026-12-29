// FL-05: the walking fox of the loading animation is part of the picture, not of the controls: it must stay under every button and panel (the phone's Systems and Tools buttons sit where it walks),
// and the notice of a failed load must not sit on the two phone buttons.
import fs from 'node:fs';
import assert from 'node:assert/strict';

const fox = fs.readFileSync('app/fox-loader.css', 'utf8'), globals = fs.readFileSync('app/globals.css', 'utf8'), layout = fs.readFileSync('app/workspace-layout.css', 'utf8');
const walker = /\.foxl-walker\{[^}]*z-index:(\d+)/.exec(fox)?.[1];
assert.ok(walker, 'the walker has a z-index');
const buttonZ = [/\.mobile-system-trigger\{[^}]*z-index:(\d+)/.exec(globals)?.[1], /\.mobile-motion-trigger\{[^}]*z-index:(\d+)/.exec(layout)?.[1], /\.left-workspace\{[^}]*z-index:(\d+)/.exec(globals + layout)?.[1]].filter(Boolean).map(Number);
assert.ok(buttonZ.length >= 2, `the layers of the controls are found (${buttonZ})`);
assert.ok(Number(walker) < Math.min(...buttonZ), `the walker (z ${walker}) is under every control (z ${buttonZ.join(', ')})`);
// nothing of the controls may be put under the walker again by a lower number
const loadFail = /@media\(max-width:767px\)\{\.load-fail\{bottom:calc\((\d+)px/.exec(globals)?.[1];
assert.ok(loadFail, 'the notice of a failed load has its own place on a phone');
assert.ok(Number(loadFail) >= 124, `above the buttons (top at 100 px) and the filter chip (up to 116 px): ${loadFail}`);
const tablet = /@media\(min-width:768px\) and \(max-width:1100px\)\{\.load-fail\{left:(\d+)px/.exec(globals)?.[1];
assert.ok(tablet && Number(tablet) >= 296, `on a tablet the notice sits right of the left panel (it ends at 278 px): ${tablet}`);
assert.match(globals, /@media\(min-width:768px\)\{\.workspace-credit\{position:relative;z-index:8\}\}/, 'the credit link of the tablet and the desktop is above the walker');
console.log('Fox layers passed: the walker is under the controls, the load notice is above the phone buttons.');
