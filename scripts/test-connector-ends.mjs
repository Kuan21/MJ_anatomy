// The far end of a connector or bridge (the end that is not on its own vessel) lies inside the vessel it joins, never inside another vessel that is known not to belong to its tree (checks VS-10 to VS-13, 2026-11-28:
// a connector of the right testicular artery ended in the left renal vein, bridges of the superior gluteal artery in the veins beside the internal iliac artery, a tributary of the right hepatic vein in the middle
// hepatic vein). The vessel-ends step (scripts/prepare-vessel-ends.mjs) checks every end it builds, abdomen and pelvis only (the limbs and the chest are not covered yet), and writes the result to work/connector-ends.json.
// Prints only counts and part ids.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const root = new URL('../', import.meta.url), file = f => fileURLToPath(new URL(f, root)), result = file('work/connector-ends.json');
if (!fs.existsSync(result)) { fs.rmSync(file('work/vessel-ends.stamp'), {force: true}); execFileSync(process.execPath, [file('scripts/prepare-vessel-ends.mjs')], {stdio: 'ignore'}); }
const {checked, wrong} = JSON.parse(fs.readFileSync(result, 'utf8'));
if (!checked) { console.error('FAIL connector ends: the vessel-ends step checked no connector end (the check is broken)'); process.exit(1); }
if (wrong.length) { console.error(`FAIL connector ends: ${wrong.length} of ${checked} connector or bridge ends lie inside a vessel of another tree:\n${wrong.map(w => `${w.id} (${w.name}) ends inside ${w.inside} (${w.insideName}) at ${w.at.join(',')}`).join('\n')}`); process.exit(1); }
console.log(`PASS connector ends: ${checked} connector and bridge ends checked, none inside a vessel of another tree in the abdomen and pelvis.`);
