// The vagina of the main atlas in female mode: the same flattened, open-ended tube as in the uterus detail mode (scripts/lib/vagina-tube.mjs), and the structures that are placed from it.
// Checks, on the atlas as the app builds it (atlas +y up, +z the front of the body, metres): the mesh is the tube of the detail mode, the lower end is an open rim at the vestibule, the female urethra
// runs in front of it without cutting into it, and the clitoral complex keeps its size. Prints pass / fail only.
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {loadFullAtlas} from './lib/full-atlas.mjs';
import {CLITORIS_SCALE} from './lib/clitoris-place.mjs';
import {VESTIBULE} from './lib/vagina-tube.mjs';

const {atlas, geometry} = loadFullAtlas();
const female = (name, id = /^HRAF-/) => { const p = atlas.parts.find(q => q.name === name && q.sex === 'female' && id.test(q.id)); assert.ok(p, 'missing female part ' + name); return p; };
const verts = p => { const a = geometry(p).positions, o = []; for (let i = 0; i < a.length; i += 3) o.push([a[i], a[i + 1], a[i + 2]]); return o; };
const mm = v => v * 1000, ext = (S, k) => Math.max(...S.map(p => p[k])) - Math.min(...S.map(p => p[k]));
const V = verts(female('Vagina')), yBot = Math.min(...V.map(p => p[1])), yTop = Math.max(...V.map(p => p[1]));

// 1. the same tube as the detail mode: the package of the uterus detail mode holds the mesh that scripts/lib/vagina-tube.mjs builds from the same collar
{
  const dir = new URL('../public/models/organ/uterus/', import.meta.url), man = JSON.parse(fs.readFileSync(new URL('uterus.json', dir))), bin = gunzipSync(fs.readFileSync(new URL('uterus.bin.gz', dir))), p = man.parts.find(x => x.id === 'Vagina');
  const a = new Float32Array(bin.buffer, bin.byteOffset + p.positions, p.vertexCount * 3); assert.equal(V.length, p.vertexCount, 'the vagina has the vertices of the detail mode tube');
  let worst = 0; for (let i = 0; i < V.length; i++) for (let k = 0; k < 3; k++) worst = Math.max(worst, Math.abs(V[i][k] - a[i * 3 + k])); assert.ok(worst < 1e-5, 'main atlas and detail mode share the vagina mesh (largest difference ' + mm(worst).toFixed(4) + ' mm)');
}
// 2. shape: flattened front to back, open lower end cut by the plane of the vestibule, upper end inside the collar of the cervix
{
  const slice = (y0, y1) => V.filter(p => p[1] >= y0 && p[1] < y1), top = slice(yTop - .014, yTop - .006), low = slice(yBot + .004, yBot + .012), rim = V.filter(p => p[1] < yBot + .0008);
  assert.ok(mm(ext(low, 0)) >= 13 && mm(ext(low, 0)) <= 19 && mm(ext(low, 0)) <= mm(ext(top, 0)), 'the introitus between the bulbs is a narrow opening: ' + mm(ext(low, 0)).toFixed(1) + ' mm, vault ' + mm(ext(top, 0)).toFixed(1) + ' mm');
  assert.ok(mm(ext(low, 2)) < mm(ext(low, 0)) * .8 + 6, 'flattened from front to back');
  assert.ok(rim.length >= 28 && mm(ext(rim, 0)) >= 16, 'the lower end is an open rim, not a point (' + rim.length + ' vertices)');
  // the rim lies in one plane, the plane of the vestibule (the underside of the vestibular bulbs), not on a slanted pipe end
  assert.ok(mm(Math.max(...rim.map(p => p[1])) - yBot) < .5, 'the rim lies in one plane');
  assert.ok(Math.abs(mm(yBot) - mm(VESTIBULE.y)) < .1, 'the orifice lies on the vestibule plane (' + mm(yBot).toFixed(1) + ' mm)');
  const jun = verts(female('Cervicovaginal junction')), jLow = Math.min(...jun.map(p => p[1])); assert.ok(yTop > jLow, 'the upper end lies inside the collar round the cervix');
}
// 2b. nothing of the vagina hangs below the structures round the introitus, and it passes between the bulbs of the vestibule and the crura of the clitoris without sinking into them
{
  const bulbs = [/^Left bulb of vestibule$/, /^Right bulb of vestibule$/].map(n => verts(atlas.parts.find(q => n.test(q.name) && q.sex === 'female' && /^PK/.test(q.id)) ?? assert.fail('missing bulb')));
  const crura = [/^Left crus of clitoris$/, /^Right crus of clitoris$/].map(n => verts(atlas.parts.find(q => n.test(q.name) && q.sex === 'female' && /^PK/.test(q.id)) ?? assert.fail('missing crus')));
  const glans = verts(female('Glans of clitoris', /^PK/)), body = verts(female('Body of clitoris', /^PK/));
  const lowest = Math.min(...[...bulbs, ...crura, glans, body].flat().map(p => p[1]));
  assert.ok(yBot > lowest - .0005, 'the vagina does not hang below the clitoral complex: vagina ' + mm(yBot).toFixed(1) + ' mm, complex ' + mm(lowest).toFixed(1) + ' mm');
  // the outer surface of the tube is the first 2 * 28 * 33 triangles of the mesh (see scripts/lib/vagina-tube.mjs); a vertex is inside when a ray along +x crosses it an odd number of times
  const g = geometry(female('Vagina')), nTri = 2 * 28 * 33, crossings = (q) => { let n = 0; for (let t = 0; t < nTri; t++) {
    const ia = g.indices[t * 3] * 3, ib = g.indices[t * 3 + 1] * 3, ic = g.indices[t * 3 + 2] * 3;
    const e1 = [g.positions[ib] - g.positions[ia], g.positions[ib + 1] - g.positions[ia + 1], g.positions[ib + 2] - g.positions[ia + 2]], e2 = [g.positions[ic] - g.positions[ia], g.positions[ic + 1] - g.positions[ia + 1], g.positions[ic + 2] - g.positions[ia + 2]];
    // ray direction (1, 0, 0): p = d x e2, det = e1 . p
    const p = [0, -e2[2], e2[1]], det = e1[0] * p[0] + e1[1] * p[1] + e1[2] * p[2]; if (Math.abs(det) < 1e-12) continue;
    const s = [q[0] - g.positions[ia], q[1] - g.positions[ia + 1], q[2] - g.positions[ia + 2]], u = (s[0] * p[0] + s[1] * p[1] + s[2] * p[2]) / det; if (u < 0 || u > 1) continue;
    const r = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]], v = r[0] / det; if (v < 0 || u + v > 1) continue;
    const tt = (e2[0] * r[0] + e2[1] * r[1] + e2[2] * r[2]) / det; if (tt > 0) n++; } return n; };
  let sunk = 0; for (const [name, S] of [['bulbs', bulbs.flat()], ['crura', crura.flat()], ['glans', glans], ['body', body]]) {
    const near = S.filter(q => q[1] < yBot + .03 && Math.abs(q[0]) < .03 && q[2] < .0); let n = 0; for (const q of near) if (crossings(q) % 2 === 1) n++;
    assert.ok(n <= near.length * .01, n + ' of ' + near.length + ' vertices of the ' + name + ' lie inside the tube'); sunk += n; }
}
// 3. the female urethra runs down and forward in front of the vagina, close to it but not cutting into it
{
  const U = verts(female('Female urethra')), near = (q, A) => { let d = 9; for (const p of A) d = Math.min(d, Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2])); return d; };
  const lowU = U.filter(p => p[1] > yBot && p[1] < yBot + .02);
  assert.ok(lowU.length > 10, 'the urethra reaches down to the level of the orifice');
  let inside = 0, worst = 9; for (const q of U) { const d = near(q, V); worst = Math.min(worst, d); if (d < .0005) inside++; }
  assert.ok(inside === 0, inside + ' urethra vertices lie within 0.5 mm of the vagina wall (the bladder neck rests on it) (closest ' + mm(worst).toFixed(2) + ' mm)');
  let far = 0; for (const q of lowU) if (near(q, V) > .015) far++; assert.ok(far === 0, far + ' urethra vertices near the orifice lie more than 15 mm from the vagina');
  const zU = U.reduce((a, p) => a + p[2], 0) / U.length, zV = V.filter(p => p[1] < yBot + .02).reduce((a, p, _, l) => a + p[2] / l.length, 0);
  assert.ok(Math.max(...lowU.map(p => p[2])) > Math.max(...V.filter(p => p[1] < yBot + .02).map(p => p[2])) - .001, 'the lower urethra lies in front of the vagina (' + mm(zU).toFixed(1) + ' vs ' + mm(zV).toFixed(1) + ' mm)');
}
// 4. the clitoral complex keeps its real size when the vagina changes shape (the fit uses a fixed scale), 
{
  assert.ok(Math.abs(CLITORIS_SCALE - .8962) < .001, 'the fixed placement of the clitoral complex');
  const glans = verts(female('Glans of clitoris', /^PK/)); assert.ok(mm(ext(glans, 1)) > 11.4 && mm(ext(glans, 1)) < 12.0, 'the glans keeps its size (' + mm(ext(glans, 1)).toFixed(2) + ' mm tall, 11.7 expected)');
  // (whether the bulbs and crura sink into the tube is measured for every pair of structures by scripts/check-stability.mjs)
}
console.log(`Female vagina OK: ${V.length} vertices, tube ${mm(yTop - yBot).toFixed(0)} mm tall, orifice at ${mm(yBot).toFixed(1)} mm, shared with the detail mode.`);
