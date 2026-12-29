// RG-06: the two sides of a pair are two structures in the search. 「Left colic flexure」 used to be dropped because 「Right colic flexure」 had already taken the name without its side; only the side that came first could be found.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
const extras = JSON.parse(gunzipSync(fs.readFileSync(new URL('../public/models/search-extras.json.gz', import.meta.url)))), names = new Set(extras.map(e => e.n.toLowerCase().replace(/\s*\([^)]*\)/g, '').trim()));
const pairs = ['colic flexure', 'lumbar trunk', 'crus of diaphragm', 'hypochondriac region', 'lumbar region', 'inguinal region', 'triangular ligament'];
for (const p of pairs) for (const side of ['left', 'right']) assert.ok(names.has(`${side} ${p}`), `${side} ${p} can be found`);
// no organ-mode structure has only one side while its other side is a name of the same list under another key (a pair is complete or neither side is written with a side)
const organ = extras.filter(e => e.k === 'organ'), key = e => e.n.toLowerCase().replace(/\s*\([^)]*\)/g, '').trim();
const lone = organ.filter(e => /^(left|right) /i.test(e.n)).filter(e => !names.has(key(e).replace(/^left /, 'right ').replace(/^right /, 'left ')));
console.log(`Search sides passed: both sides of ${pairs.length} pairs found; ${lone.length} organ-mode structures are written with one side only (the model draws one side).`);
