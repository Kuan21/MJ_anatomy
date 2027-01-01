// The nerve list and the list of origins fit together; the decided classes stay as decided.
import assert from 'node:assert/strict';
import {bySide, readClasses, readOrigins, sideOf} from './build-nerve-flow.mjs';
const classes = readClasses(), origins = readOrigins(), by = new Map(origins.flatMap(o => [o.name, ...o.same].map(n => [n.toLowerCase(), o])));
assert.deepEqual([...classes.keys()].filter(k => !by.has(k)), [], 'every nerve of the list has an origin');
assert.deepEqual([...by.keys()].filter(k => !classes.has(k) && !k.endsWith('(no model)')), [], 'every origin belongs to a nerve of the list');
for (const o of origins) for (const f of o.from) assert.ok(f === '@brain' || f === '@cord' || by.has(f.toLowerCase()), `${o.name}: unknown origin ${f}`);
// every nerve leads back to the brain or spinal cord, never round in a circle
const state = new Map(), central = o => { if (state.get(o) === 1) throw new Error(`${o.name} leads back to itself`); if (state.has(o)) return; state.set(o, 1); for (const f of o.from) if (f[0] !== '@') central(by.get(f.toLowerCase())); state.set(o, 2); };
origins.forEach(central);
const is = (n, sense) => assert.equal(classes.get(n.toLowerCase())?.sense, sense, n);
for (const n of ['Sympathetic trunk', 'lumbar part of sympathetic trunk', 'sacral sympathetic trunk', 'superior cervical ganglion', 'sacral splanchnic nerves']) is(n, 'out');
for (const n of ['greater splanchnic nerve', 'lesser splanchnic nerve', 'least splanchnic nerve', 'lumbar splanchnic nerves', 'pelvic splanchnic nerves', 'Vagus nerve (X)']) is(n, 'both');
is('Optic nerve (II)', 'in'); is('Hypoglossal nerve (XII)', 'out');
assert.deepEqual(sideOf('Lingual nerve.l.001'), {side: 'left', base: 'lingual nerve'}); assert.deepEqual(sideOf('Right phrenic nerve'), {side: 'right', base: 'phrenic nerve'});
assert.equal(bySide('Cochlear nerve.001', [.04, 0, 0, .05, 0, 0]), 'Left cochlear nerve'); assert.equal(bySide('Esophageal plexus.001', [-.01, 0, 0, .02, 0, 0]), 'Esophageal plexus.001');
console.log(`Nerve flow OK: ${classes.size} nerves, every one leads back to the brain or spinal cord.`);
