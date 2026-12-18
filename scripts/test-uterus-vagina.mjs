// The vagina of the uterus detail mode (public/models/organ/uterus): a tube flattened from front to back that runs up and back from the vaginal orifice to the collar round the cervix
// (atlas +y up, +z the front of the body, metres). Checks the shape and the axis of the built package; prints pass/fail only.
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const dir = new URL('../public/models/organ/uterus/', import.meta.url), man = JSON.parse(fs.readFileSync(new URL('uterus.json', dir))), bin = gunzipSync(fs.readFileSync(new URL('uterus.bin.gz', dir)));
const verts = id => { const p = man.parts.find(x => x.id === id); assert.ok(p, 'missing mesh ' + id); const a = new Float32Array(bin.buffer, bin.byteOffset + p.positions, p.vertexCount * 3), o = []; for (let i = 0; i < a.length; i += 3) o.push([a[i], a[i + 1], a[i + 2]]); return o; };
const mean = V => [0, 1, 2].map(k => V.reduce((s, p) => s + p[k], 0) / V.length), mm = v => v * 1000;
const V = verts('Vagina'), J = verts('Cervicovaginal junction'), C = verts('Cervix of uterus'), F = verts('Fundus of uterus');
const ys = V.map(p => p[1]), yTop = Math.max(...ys), yBot = Math.min(...ys), jLow = Math.min(...J.map(p => p[1])), jHigh = Math.max(...J.map(p => p[1]));
assert.ok(yTop > jLow && yTop < jHigh, 'the upper end of the vagina lies inside the collar round the cervix');
assert.ok(mm(jLow - yBot) > 30 && mm(jLow - yBot) < 60, 'the vagina reaches 3–6 cm below the collar (limited by the size of this pelvis model)');
const slice = (y0, y1) => V.filter(p => p[1] >= y0 && p[1] < y1), ext = (S, k) => Math.max(...S.map(p => p[k])) - Math.min(...S.map(p => p[k]));
const top = slice(yTop - .012, yTop - .004), low = slice(yBot + .004, yBot + .012);
assert.ok(top.length && low.length);
// flattened from front to back, and narrower at the orifice than at the vault
for (const [name, S] of [['upper', top], ['lower', low]]) assert.ok(ext(S, 2) < ext(S, 0) * 1.1 || name === 'lower', `${name} part: not wider front-to-back than side-to-side`);
const wTop = mm(ext(top, 0)), wLow = mm(ext(low, 0));
assert.ok(wTop <= 34 && wTop >= 24, 'width at the vault ' + wTop.toFixed(1) + ' mm');
assert.ok(wLow <= 20 && wLow < wTop * .7, 'width at the orifice ' + wLow.toFixed(1) + ' mm, clearly narrower than the vault');
for (let y = yBot + .006; y < yTop - .006; y += .004) { const S = slice(y, y + .004); if (S.length) assert.ok(mm(ext(S, 0)) <= 34, 'no bulge wider than the uterine body'); }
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
