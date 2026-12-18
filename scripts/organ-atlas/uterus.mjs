// Uterus, uterine tubes and ovaries detail package (female). Sources:
//   - the Human Reference Atlas 3D female reference organs (CC BY 4.0, https://humanatlas.io): the uterus (fundus, body, lower uterine segment, cervix, the two cervical os, the cornua, the cervicovaginal junction) from the
//     pinned uterus object, the tubes, ovaries, ligaments, mesenteries and uterine vessels from the female pelvis set already in the repository (scripts/data/hra-female-pelvis*.json.gz, the same united female model);
//     all pieces use the similarity transform that places the female pelvis in the atlas frame (scripts/data/female-pelvis-registration.json), as the main atlas does;
//   - the vagina is schematic (示意): a flattened tube swept from the lower rim of the reference cervicovaginal junction to the vaginal orifice (the reference vagina mesh is not used);
//   - the uterine cavity and the cervical canal are schematic (示意): flattened tubes swept along the line through the middle of the uterine wall, between the two os of the reference model;
//   - the medulla of each ovary is a shell moved inwards from the ovary surface; the follicles are small spheres placed under the surface (示意). The surfaces and borders of the ovary are marked on the ovary mesh (zone channel).
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {readGlb, weld, loopSubdivide, vertexNormals, graphOf} from '../lib/organ-mesh.mjs';
import {sub, add, mul, len, unit, cross, merge, verticesOf} from '../lib/organ-supply.mjs';

export const id = 'uterus';
const SRC = {url: 'https://cdn.humanatlas.io/digital-objects/ref-organ/uterus-female/v1.2/assets/3d-vh-f-uterus.glb', sha: '41014d2b222c2dbbe8d1cc38206b0099ce76d79659a9fdea9f28b8c7d669b864'};
const reg = JSON.parse(fs.readFileSync(new URL('../data/female-pelvis-registration.json', import.meta.url)));
const toAtlas = (x, y, z) => reg.rotation.map((r, k) => reg.scale * (r[0] * x + r[1] * y + r[2] * z) + reg.translation[k]);
const mapPos = P => { const o = new Float32Array(P.length); for (let i = 0; i < P.length; i += 3) o.set(toAtlas(P[i], P[i + 1], P[i + 2]), i); return o; };
const decode = (b, T) => { const bf = Buffer.from(b, 'base64'); return new T(bf.buffer.slice(bf.byteOffset, bf.byteOffset + bf.length)); };
const pieces = f => JSON.parse(gunzipSync(fs.readFileSync(new URL('../data/' + f, import.meta.url)))).pieces;
const mean = P => { const c = [0, 0, 0], n = P.length / 3; for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) c[k] += P[i + k] / n; return c; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const SIDES = [['Left', 'L', 1], ['Right', 'R', -1]];   // atlas +x is the left of the body

/** A closed tube with an elliptical cross-section swept along `centres`: half widths `a[i]` along `lat`, half thickness `b[i]` along the other direction; the two ends are closed with a point. */
function sweep(centres, a, b, lat, sides = 20) {
  const P = [], I = [], n = centres.length;
  for (let i = 0; i < n; i++) {
    const t = unit(sub(centres[Math.min(i + 1, n - 1)], centres[Math.max(i - 1, 0)])), l = unit(sub(lat, mul(t, dot(lat, t)))), nn = cross(t, l);
    for (let s = 0; s < sides; s++) { const th = 2 * Math.PI * s / sides; P.push(...add(centres[i], add(mul(l, a[i] * Math.cos(th)), mul(nn, b[i] * Math.sin(th))))); }
  }
  for (let i = 0; i + 1 < n; i++) for (let s = 0; s < sides; s++) { const p = i * sides + s, q = i * sides + (s + 1) % sides, r = (i + 1) * sides + s, u = (i + 1) * sides + (s + 1) % sides; I.push(p, r, q, q, r, u); }
  const c0 = P.length / 3; P.push(...centres[0]); const c1 = c0 + 1; P.push(...centres[n - 1]);
  for (let s = 0; s < sides; s++) { I.push(c0, s, (s + 1) % sides); const o = (n - 1) * sides; I.push(c1, o + (s + 1) % sides, o + s); }
  return {positions: Float32Array.from(P), indices: Uint32Array.from(I)};
}
/** A small sphere (latitude/longitude) of radius r at c. */
function sphere(c, r, nu = 14, nv = 9) {
  const P = [], I = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i < nu; i++) { const ph = Math.PI * j / nv, th = 2 * Math.PI * i / nu; P.push(c[0] + r * Math.sin(ph) * Math.cos(th), c[1] + r * Math.cos(ph), c[2] + r * Math.sin(ph) * Math.sin(th)); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * nu + i, b = j * nu + (i + 1) % nu, c2 = (j + 1) * nu + i, d = (j + 1) * nu + (i + 1) % nu; if (j > 0) I.push(a, c2, b); if (j < nv - 1) I.push(b, c2, d); }
  return {positions: Float32Array.from(P), indices: Uint32Array.from(I)};
}

export async function build({writer, download}) {
  const g = readGlb(await download(SRC.url, SRC.sha)), glb = re => { const m = g.find(x => re.test(x.name)); if (!m) throw new Error('Missing ' + re); return {positions: mapPos(m.positions), indices: m.indices}; };
  const pel = pieces('hra-female-pelvis.json.gz'), vis = pieces('hra-female-pelvis-viscera.json.gz');
  const pelvis = (name, src = pel) => { const p = src.find(x => x.name === name); if (!p) throw new Error('Missing ' + name); return {positions: mapPos(decode(p.positions, Float32Array)), indices: decode(p.indices, Uint32Array)}; };
  const add1 = (key, m, extra = {}) => { const w = weld(m.positions, m.indices, 1e-6); return writer.addMesh(key, w.positions, w.indices, extra); };
  const stats = {};

  // ---- the uterus (outer surface in four named parts), the cervical os, the cervicovaginal junction ----
  const U = {fundus: glb(/^VH_F_fundus_of_uterus$/), body: glb(/^VH_F_body_of_uterus$/), isthmus: glb(/^VH_F_lower_uterine_segment$/), cervix: glb(/^VH_F_cervix$/)};
  add1('Fundus of uterus', U.fundus); add1('Body of uterus', U.body); add1('Isthmus of uterus', U.isthmus); add1('Cervix of uterus', U.cervix);
  add1('Internal os of uterus', glb(/^VH_F_internal_cervical_os$/)); add1('External os of uterus', glb(/^VH_F_external_cervical_os$/));
  // the cervicovaginal junction is the collar of vaginal wall round the cervix; its surface is split by the side of the cervix it lies on, to mark the vaginal fornices (the recess round the cervix):
  // zone 1 = anterior fornix (front of the collar), 2 = posterior fornix (back of the collar; it reaches higher up the cervix, the deepest part), 0 = the sides (the lateral fornices stay part of the junction)
  {
    const jn = glb(/^VH_F_cervicovaginal_junction$/), w = weld(jn.positions, jn.indices, 1e-6), Cv = verticesOf({positions: U.cervix.positions, indices: U.cervix.indices}), zone = new Uint8Array(w.indices.length / 3), cnt = [0, 0, 0];
    for (let t = 0; t < zone.length; t++) {
      const m = [0, 1, 2].map(k => (w.positions[w.indices[t * 3] * 3 + k] + w.positions[w.indices[t * 3 + 1] * 3 + k] + w.positions[w.indices[t * 3 + 2] * 3 + k]) / 3);
      const near = Cv.filter(p => Math.abs(p[1] - m[1]) < .004); if (!near.length) { cnt[0]++; continue; }   // above or below the cervix: the sides
      const cx = near.reduce((a, p) => a + p[0], 0) / near.length, cz = near.reduce((a, p) => a + p[2], 0) / near.length, dx = m[0] - cx, dz = m[2] - cz, r = Math.hypot(dx, dz) || 1, front = dz / r;   // atlas +z is the front of the body
      zone[t] = front > .5 ? 1 : front < -.5 ? 2 : 0; cnt[zone[t]]++;
    }
    const host = writer.addMesh('Cervicovaginal junction', w.positions, w.indices, {}); host.triZone = writer.addBytes(zone);
    stats.fornixTriangles = {sides: cnt[0], anterior: cnt[1], posterior: cnt[2]};
  }
  // the vagina (schematic, PP-07): a muscular tube flattened from front to back that runs up and back from the vestibule to the collar round the cervix. It is swept along a gently curved line in the midsagittal plane:
  // it starts just inside the cervicovaginal junction (taken from the lower rim of the reference collar), leaves it nearly straight down, then bends forward to the vaginal orifice behind the bulbs of the vestibule.
  // The reference vagina mesh is vertical and ends well behind the vestibule, which makes the lower part of the organ look like an upright pear; the angle between this axis and the axis of the uterus comes to about 95 degrees (an anteverted uterus).
  {
    const jn = glb(/^VH_F_cervicovaginal_junction$/), Jv = verticesOf({positions: jn.positions, indices: jn.indices}), yLow = Math.min(...Jv.map(p => p[1])), rim = Jv.filter(p => p[1] < yLow + .004), rc = mean(rim.flatMap(p => p));
    const P0 = [rc[0], yLow + .004, rc[2]], P3 = [0, .838, -.006], dirEnd = unit([0, -.83, .55]);   // atlas +y is up, +z the front of the body
    const P1 = add(P0, mul(unit([0, -.96, .28]), .014)), P2 = sub(P3, mul(dirEnd, .014));
    const bez = f => { const u = 1 - f, w = [u * u * u, 3 * u * u * f, 3 * u * f * f, f * f * f]; return [0, 1, 2].map(k => w[0] * P0[k] + w[1] * P1[k] + w[2] * P2[k] + w[3] * P3[k]); };
    const N = 26, vc = [], va = [], vb = [], smooth = f => f * f * (3 - 2 * f);
    for (let k = 0; k < N; k++) { const f = k / (N - 1); vc.push(bez(f)); va.push(.0155 - .008 * smooth(Math.min(1, f * 1.5))); vb.push(.0085 - .0052 * smooth(Math.min(1, f * 1.15))); }   // half width 15.5 -> 7.5 mm, half thickness 8.5 -> 3.3 mm
    for (const [d, k] of [[.0015, .8], [.003, .55], [.0042, .25]]) { vc.push(add(P3, mul(dirEnd, d))); va.push(va[N - 1] * k); vb.push(vb[N - 1] * k); }   // the lower end is rounded off at the vaginal orifice
    add1('Vagina', sweep(vc, va, vb, [1, 0, 0], 24), {});
    const axisV = unit(sub(P0, P3)), axisUt = unit(sub(mean(U.fundus.positions), mean(U.cervix.positions)));
    stats.vaginaLengthMm = +(len(sub(P0, P3)) * 1000).toFixed(1); stats.vaginaAxisFromVerticalDeg = +(Math.acos(axisV[1]) * 180 / Math.PI).toFixed(1); stats.angleUterusVaginaDeg = +(Math.acos(dot(axisUt, axisV)) * 180 / Math.PI).toFixed(1);
  }
  const cornua = glb(/^VH_F_cornua$/), mid = mean(merge([U.fundus, U.body, U.isthmus, U.cervix].map(m => ({positions: m.positions, indices: m.indices}))).positions)[0];
  // the cornua mesh holds both intramural parts: split by the side of the middle of the uterus
  for (const [name, , sg] of SIDES) {
    const tri = []; for (let t = 0; t < cornua.indices.length; t += 3) { const x = [0, 1, 2].reduce((s, k) => s + cornua.positions[cornua.indices[t + k] * 3], 0) / 3; if ((x - mid) * sg > 0) tri.push(cornua.indices[t], cornua.indices[t + 1], cornua.indices[t + 2]); }
    add1(`${name} intramural part of uterine tube`, {positions: cornua.positions, indices: Uint32Array.from(tri)});
  }

  // ---- the uterine cavity and the cervical canal (schematic): flattened tubes through the middle of the wall ----
  const io = mean(glb(/^VH_F_internal_cervical_os$/).positions), eo = mean(glb(/^VH_F_external_cervical_os$/).positions);
  const outer = merge([U.fundus, U.body, U.isthmus, U.cervix].map(m => ({positions: m.positions, indices: m.indices}))), V = verticesOf(outer);
  const axisU = unit(sub(mean(U.fundus.positions), io)), lat = [1, 0, 0];
  const along = p => dot(sub(p, io), axisU);
  const top = Math.max(...V.map(along)), WALL_TOP = .011;   // the wall is about 11 mm thick at the fundus
  // slice centres of the outer surface along the axis (the cavity follows the middle of the wall); half width and half thickness of the outer surface in each slice
  const slice = (s0, s1, count) => { const out = []; for (let k = 0; k < count; k++) { const s = s0 + (s1 - s0) * k / (count - 1), near = V.filter(p => Math.abs(along(p) - s) < .0025); if (!near.length) { out.push({c: add(io, mul(axisU, s)), hw: .004, ht: .004}); continue; }
      const c = mean(near.flatMap(p => p)), xs = near.map(p => dot(sub(p, c), lat)), zs = near.map(p => dot(sub(p, c), cross(axisU, lat)));
      out.push({c, hw: (Math.max(...xs) - Math.min(...xs)) / 2, ht: (Math.max(...zs) - Math.min(...zs)) / 2}); } return out; };
  const cavLen = top - WALL_TOP, cav = slice(cavLen, .0006, 22);   // from just under the fundus down to just above the internal os
  const cavC = cav.map(s => s.c), cavA = [], cavB = [];
  cav.forEach((s, k) => { const f = k / (cav.length - 1), cap = Math.min(1, Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, 1 - f / .12), 2)))), wTarget = .013 * (1 - f) + .0025 * f;
    cavA.push(Math.max(.0008, Math.min(wTarget, .5 * s.hw) * Math.max(.18, cap))); cavB.push(Math.max(.0007, Math.min(.0021, .25 * s.ht) * Math.max(.3, cap))); });
  add1('Uterine cavity', sweep(cavC, cavA, cavB, lat), {});
  const can = slice(-.0035, -len(sub(eo, io)) * .98, 14), canC = [cavC[cavC.length - 1], ...can.map(s => s.c)];
  canC[0] = io; const canA = canC.map((_, k) => { const f = k / (canC.length - 1); return .0016 + .0011 * Math.sin(Math.PI * f); }), canB = canC.map((_, k) => { const f = k / (canC.length - 1); return .001 + .0007 * Math.sin(Math.PI * f); });
  canC[canC.length - 1] = eo;
  add1('Cervical canal', sweep(canC, canA, canB, lat, 16), {});
  stats.cavityLengthMm = +(cavLen * 1000).toFixed(1); stats.canalLengthMm = +(len(sub(eo, io)) * 1000).toFixed(1);

  // ---- the tubes (four parts each side), the ovaries, their ligaments ----
  for (const [name, c] of SIDES) {
    add1(`${name} infundibulum of uterine tube`, pelvis(`VH_F_uterine_tube_infundibulum_${c}`)); add1(`${name} fimbriae of uterine tube`, pelvis(`VH_F_fibria_of_uterine_tube_${c}`));
    add1(`${name} ampulla of uterine tube`, pelvis(`VH_F_ampulla_of_uterine_tube_${c}`)); add1(`${name} isthmus of uterine tube`, pelvis(`VH_F_isthmus_of_fallopian_tube_${c}`));
    add1(`${name} ovarian ligament`, pelvis(`VH_F_ovarian_ligament_${c}`)); add1(`${name} suspensory ligament of ovary`, pelvis(`VH_F_suspensory_ligament_of_ovary_${c}`));
    add1(`${name} mesovarium`, pelvis(`VH_F_mesovarium_${c}`)); add1(`${name} mesosalpinx`, pelvis(`VH_F_mesosalpinx_${c}`, vis));
    add1(`${name} round ligament of uterus`, pelvis(`VH_F_${name.toLowerCase()}_round_ligament_of_uterus`)); add1(`${name} uterosacral ligament`, pelvis(`VH_F_${name.toLowerCase()}_uterosacral_ligament`));
    add1(`${name} cardinal ligament of uterus`, pelvis(`VH_F_${name.toLowerCase()}_cardinal_ligament_of_uterus`));
    add1(`${name} uterine artery`, pelvis(`VH_F_${name.toLowerCase()}_uterine_artery`)); add1(`${name} uterine vein`, pelvis(`VH_F_${name.toLowerCase()}_uterine_vein`));
  }
  add1('Broad ligament of uterus', pelvis('VH_F_broad_ligament'));

  // ---- the ovaries: surface smoothed once, surfaces and borders marked, a medulla shell and follicles inside (schematic) ----
  for (const [name, c, sg] of SIDES) {
    const raw = pelvis(`VH_F_${name.toLowerCase()}_ovary`), w = weld(raw.positions, raw.indices, 1e-6), s = loopSubdivide(w.positions, w.indices, 2), n = s.positions.length / 3, nrm = vertexNormals(s.positions, s.indices), Vs = verticesOf(s), ctr = mean(s.positions);
    // long axis by power iteration; the end nearer to the uterus is the uterine pole (the ovarian ligament is fixed there), the other is the tubal pole
    const cov = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (const p of Vs) { const d = sub(p, ctr); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) cov[i][j] += d[i] * d[j]; }
    let ax = [0, 1, 0]; for (let k = 0; k < 40; k++) ax = unit([0, 1, 2].map(i => cov[i][0] * ax[0] + cov[i][1] * ax[1] + cov[i][2] * ax[2]));
    const lig = mean(pelvis(`VH_F_ovarian_ligament_${c}`).positions), mes = mean(pelvis(`VH_F_mesovarium_${c}`).positions);
    if (dot(sub(lig, ctr), ax) < 0) ax = mul(ax, -1);   // +ax points to the uterine pole
    const projs = Vs.map(p => dot(sub(p, ctr), ax)), lo = Math.min(...projs), hi = Math.max(...projs), towardMes = unit(sub(mes, ctr)), towardUterus = unit([(mid - ctr[0]), 0, 0]);
    const zone = new Uint8Array(s.indices.length / 3), cnt = [0, 0, 0, 0, 0, 0, 0];
    for (let t = 0; t < zone.length; t++) { const a = s.indices[t * 3], b = s.indices[t * 3 + 1], c2 = s.indices[t * 3 + 2], m = [0, 1, 2].map(k => (Vs[a][k] + Vs[b][k] + Vs[c2][k]) / 3), f = (dot(sub(m, ctr), ax) - lo) / (hi - lo);
      const nn = unit([0, 1, 2].map(k => nrm[a * 3 + k] + nrm[b * 3 + k] + nrm[c2 * 3 + k])), dm = dot(nn, towardMes), du = dot(nn, towardUterus);
      zone[t] = f < .2 ? 1 : f > .8 ? 2 : dm > .55 ? 3 : dm < -.55 ? 4 : du > 0 ? 5 : 6; cnt[zone[t]]++; }
    const host = writer.addMesh(`${name} ovary`, s.positions, s.indices, {}); host.triZone = writer.addBytes(zone);
    // medulla: the surface moved 2.3 mm inwards (lightly smoothed)
    const adj = graphOf(s.positions, s.indices), pos = Float32Array.from(s.positions, (x, i) => x - nrm[i] * .0023);
    for (let pass = 0; pass < 3; pass++) { const nx = Float32Array.from(pos); for (let v = 0; v < n; v++) { let k = 0; const sum = [0, 0, 0]; for (const [u] of adj[v]) { for (let j = 0; j < 3; j++) sum[j] += pos[u * 3 + j]; k++; } if (k) for (let j = 0; j < 3; j++) nx[v * 3 + j] = .5 * pos[v * 3 + j] + .5 * sum[j] / k; } pos.set(nx); }
    writer.addMesh(`${name} ovarian medulla`, pos, s.indices, {});
    // follicles: the largest (Graafian) bulges from the lateral surface; two smaller ones lie deeper. Each is placed at a surface vertex, moved inwards along its normal.
    const pick = (test, score) => { let best = -1, bs = -1e9; for (let v = 0; v < n; v++) { if (!test(v)) continue; const sc = score(v); if (sc > bs) { bs = sc; best = v; } } return best; };
    const outwardX = v => (nrm[v * 3] * (mid - ctr[0] > 0 ? -1 : 1));   // lateral = away from the uterus
    const g1 = pick(v => Math.abs(dot(sub(Vs[v], ctr), ax)) < (hi - lo) * .18, v => outwardX(v)), g2 = pick(v => dot(sub(Vs[v], ctr), ax) > (hi - lo) * .22, v => -nrm[v * 3 + 2] * .5 + outwardX(v) * .5), g3 = pick(v => dot(sub(Vs[v], ctr), ax) < -(hi - lo) * .22, v => outwardX(v));
    const place = (v, r, depth) => sphere(sub(Vs[v], mul([nrm[v * 3], nrm[v * 3 + 1], nrm[v * 3 + 2]], depth)), r);
    add1(`${name} mature follicle`, place(g1, .0032, .0017)); add1(`${name} growing follicle A`, place(g2, .0013, .0017)); add1(`${name} growing follicle B`, place(g3, .0012, .0016));
    stats[name] = {zoneTriangles: cnt.slice(1), lengthMm: +((hi - lo) * 1000).toFixed(1)};
  }
  return {stats};
}
