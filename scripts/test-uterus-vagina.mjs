// The vagina of the uterus detail mode (public/models/organ/uterus): a tube flattened from front to back that runs up and back from the vaginal orifice to the collar round the cervix
// (atlas +y up, +z the front of the body, metres). Checks the shape, the open lower end, the join with the collar and the axis of the built package; prints pass/fail only.
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const dir = new URL('../public/models/organ/uterus/', import.meta.url), man = JSON.parse(fs.readFileSync(new URL('uterus.json', dir))), bin = gunzipSync(fs.readFileSync(new URL('uterus.bin.gz', dir)));
const verts = id => { const p = man.parts.find(x => x.id === id); assert.ok(p, 'missing mesh ' + id); const a = new Float32Array(bin.buffer, bin.byteOffset + p.positions, p.vertexCount * 3), o = []; for (let i = 0; i < a.length; i += 3) o.push([a[i], a[i + 1], a[i + 2]]); return o; };
const mean = V => [0, 1, 2].map(k => V.reduce((s, p) => s + p[k], 0) / V.length), mm = v => v * 1000;
const V = verts('Vagina'), J = verts('Cervicovaginal junction'), C = verts('Cervix of uterus'), F = verts('Fundus of uterus');
const ys = V.map(p => p[1]), yTop = Math.max(...ys), yBot = Math.min(...ys), jLow = Math.min(...J.map(p => p[1])), jHigh = Math.max(...J.map(p => p[1]));
assert.ok(yTop > jLow && yTop < jHigh, 'the upper end of the vagina lies inside the collar round the cervix');
assert.ok(mm(jLow - yBot) > 25 && mm(jLow - yBot) < 62, 'the vagina reaches 2.5–6 cm below the collar (it stops at the vestibule plane of this pelvis model, so it is short)');
const slice = (y0, y1) => V.filter(p => p[1] >= y0 && p[1] < y1), ext = (S, k) => Math.max(...S.map(p => p[k])) - Math.min(...S.map(p => p[k]));
const top = slice(yTop - .014, yTop - .006), low = slice(yBot + .004, yBot + .012);
assert.ok(top.length && low.length);
// flattened from front to back, about as wide all the way down (a little wider at the vault), not a cone: the lower end is open and as thick as the rest of the tube
const wTop = mm(ext(top, 0)), wLow = mm(ext(low, 0)), apTop = mm(ext(top, 2) ), apLow = mm(ext(low, 2));
assert.ok(wTop >= 26 && wTop <= 34, 'width at the vault ' + wTop.toFixed(1) + ' mm');
assert.ok(wLow >= wTop * .42 && wLow <= wTop, 'width at the orifice ' + wLow.toFixed(1) + ' mm: the introitus between the bulbs of the vestibule is narrower than the vault (' + wTop.toFixed(1) + ' mm) but not a point');
assert.ok(mm(ext(low, 0)) >= 13, 'the orifice is at least 13 mm wide');
for (const [n, S] of [['vault', top], ['orifice', low]]) assert.ok(mm(ext(S, 2)) < mm(ext(S, 0)) * .8 + 6, n + ': flattened from front to back');
for (let y = yBot + .006; y < yTop - .006; y += .004) { const S = slice(y, y + .004); if (S.length) assert.ok(mm(ext(S, 0)) <= 34, 'no bulge wider than the uterine body'); }
// a hollow tube with an open lower end: the lowest vertices form a ring that encloses a gap (outer and inner surface), not a single point
const rimV = V.filter(p => p[1] < yBot + .005), rimW = mm(ext(rimV, 0)); assert.ok(rimV.length >= 20 && rimW >= 16, 'the lower end is an open rim, not a point (' + rimV.length + ' vertices, ' + rimW.toFixed(1) + ' mm wide)');
// the upper end runs on from the collar without a step: same width as the collar at the same height
const jSlice = J.filter(p => p[1] >= yTop - .0015 && p[1] < yTop + .0015), vSlice = V.filter(p => p[1] >= yTop - .0015 && p[1] < yTop + .0015);
assert.ok(jSlice.length && vSlice.length, 'collar and vagina overlap in height');
assert.ok(Math.abs(mm(ext(jSlice, 0)) - mm(ext(vSlice, 0))) < 3, 'the vagina starts as wide as the collar (' + mm(ext(vSlice, 0)).toFixed(1) + ' vs ' + mm(ext(jSlice, 0)).toFixed(1) + ' mm)');
// the axis: from the orifice up and back; about a right angle to the axis of the (anteverted) uterus
const axis = (() => { const a = mean(top), b = mean(low), d = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], l = Math.hypot(...d); return d.map(x => x / l); })();
const fromVertical = Math.acos(axis[1]) * 180 / Math.PI;
assert.ok(axis[2] < 0, 'the vault lies behind the orifice (the vagina runs up and back)');
assert.ok(fromVertical > 20 && fromVertical < 50, 'axis is ' + fromVertical.toFixed(0) + ' degrees from vertical');
const uAxis = (() => { const a = mean(F), b = mean(C), d = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], l = Math.hypot(...d); return d.map(x => x / l); })();
const angle = Math.acos(axis[0] * uAxis[0] + axis[1] * uAxis[1] + axis[2] * uAxis[2]) * 180 / Math.PI;
assert.ok(angle > 80 && angle < 110, 'angle between uterus and vagina ' + angle.toFixed(0) + ' degrees');
// the midline: symmetric about the sagittal plane
const cx = mean(V)[0], mid = mean(J)[0]; assert.ok(Math.abs(cx - mid) < .004, 'on the midline');
console.log(`Uterus vagina OK: axis ${fromVertical.toFixed(0)}° from vertical, ${angle.toFixed(0)}° to the uterus axis, width ${wTop.toFixed(0)} → ${wLow.toFixed(0)} mm.`);
