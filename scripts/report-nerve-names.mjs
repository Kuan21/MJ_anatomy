// Every nerve name the viewer can show (atlas, peripheral nerve layer, schematic package) with the English and Chinese names and the card type the info card and search display for it.
//   node scripts/report-nerve-names.mjs > out.json      (used to compare the display names before and after a change to app/mj-structure-info.ts)
import fs from 'node:fs';
import zlib from 'node:zlib';
import {quizModule} from './quiz-modules.mjs';
const {structureProfile} = await quizModule('app/mj-structure-info.ts');
const read = p => JSON.parse(p.endsWith('.gz') ? zlib.gunzipSync(fs.readFileSync(p)) : fs.readFileSync(p));
const names = new Set();
for (const p of read('public/models/atlas-stream.json.gz').parts) if (p.system === 'nervous') names.add(p.name);
for (const e of read('public/models/search-extras.json.gz')) if (e.k === 'nerve') names.add(e.n);
for (const p of read('public/models/paokao/paokao-stream.json.gz').parts) if (p.system === 'nervous') names.add(p.name);
const out = {};
for (const n of [...names].sort()) { const p = structureProfile(n, 'nervous'); out[n] = [p.english, p.chinese, p.category].join(' | '); }
console.log(JSON.stringify(out, null, 1));
