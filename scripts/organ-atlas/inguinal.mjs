// Inguinal canal detail package (right side, male). No external model.
// Context from the atlas (public/models/atlas.json, BodyParts3D, CC BY 4.0): external oblique, hip bone, testis, epididymis, ductus deferens, testicular, inferior epigastric,
// external iliac and femoral vessels; from the BodyParts3D supplement (public/models/supplement/): internal oblique, transversus abdominis, rectus abdominis, inguinal ligament;
// from the nerve package (Z-Anatomy, CC BY-SA 4.0): ilio-inguinal nerve and the genital and femoral branches of the genitofemoral nerve; bony landmarks from the run-test package.
// Built by us (schematic), following the course of the cord in the atlas (the testicular vessels and the ductus deferens):
//   Deep ring          where the cord leaves the transversalis fascia, just lateral to the inferior epigastric vessels, above the middle of the inguinal ligament;
//   Superficial ring   where the cord leaves the external oblique aponeurosis, just above and lateral to the pubic tubercle, with its medial and lateral crura;
//   Inguinal canal     a special space: a translucent body round the cord between the two rings;
//   Transversalis fascia  a sheet behind the transversus abdominis and rectus abdominis, open at the deep ring, where it turns into the internal spermatic fascia;
//   Coverings of the cord and testis  internal spermatic fascia (from the deep ring), cremaster and cremasteric fascia (from the lower border of the internal oblique),
//                      external spermatic fascia (from the superficial ring), tunica vaginalis and tunica albuginea; each layer is opened in front, inner layers less,
//                      so all of them show at once;
//   Contents           pampiniform plexus, cremasteric artery and vein, artery to the ductus deferens (thin tubes);
//   Conjoint tendon, lacunar ligament, pectineal ligament (bands with thickness on their attachments); inguinal triangle and femoral ring / canal (special spaces).
import {weld, clipPlane, smoothPolyline} from '../lib/organ-mesh.mjs';
import {add, sub, mul, lerp, len, unit, cross, verticesOf, nearest, merge, tubeThrough, alongPolyline} from '../lib/organ-supply.mjs';
import {supplementPart} from '../lib/organ-package.mjs';
import {slab, smoothGrid, tubeVar} from '../lib/organ-sheet.mjs';

export const id = 'inguinal';
/** Rounded tips on this package's schematic vessels and nerves (scripts/build-organ-atlas.mjs). */
export const roundEnds = true;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const centroid = pts => mul(pts.reduce((s, p) => add(s, p), [0, 0, 0]), 1 / pts.length);
const resample = (pts, n) => { const out = []; for (let i = 0; i < n; i++) out.push(alongPolyline(pts, i / (n - 1))); return out; };
const W = m => weld(m.positions, m.indices, 1e-6);
const clip = (m, ...planes) => { let r = {positions: m.positions, indices: m.indices}; for (const [n, d] of planes) r = clipPlane(r.positions, r.indices, n, d); return r; };
const BELOW = y => [[0, 1, 0], y], ABOVE = y => [[0, -1, 0], -y], MEDIAL_OF = x => [[-1, 0, 0], -x];

/** A band `width` wide and `t` thick along a path, lying flat against a surface whose outward normal is nrm(p). */
function ribbon(path, width, t, nrm, cols = 3) {
  const G = path.map((p, i) => { const tg = unit(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)])), sd = unit(cross(tg, nrm(p)));
    return Array.from({length: cols}, (_, j) => add(p, mul(sd, width * (j / (cols - 1) - .5)))); });
  return slab(G, t);
}
/** A ring (closed tube) through the loop of points. */
function ringTube(loop, r, sides = 8) {
  const pts = [...loop, loop[0], loop[1]], m = tubeVar(pts, pts.map(() => r), sides);
  return m;
}
/** A sleeve round a path (radius per point), opened along the `front` side by half-angle win(i) (radians), `t` thick. */
function sleeve(path, radii, t, win, front = [0, 0, 1], cols = 24) {
  const G = path.map((p, i) => {
    const tg = unit(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)])), f = unit(sub(front, mul(tg, dot(front, tg)))), s = unit(cross(tg, f)), w = win(i);
    return Array.from({length: cols}, (_, j) => { const th = w + (2 * Math.PI - 2 * w) * j / (cols - 1); return add(p, add(mul(f, Math.cos(th) * radii[i]), mul(s, Math.sin(th) * radii[i]))); });
  });
  return slab(G, t);
}

export function build({atlasPart, nervePart, paokaoPart, writer}) {
  const meshes = new Map(), A = sid => W(atlasPart(sid)), V = m => verticesOf(m);

  // ---- context
  const eo = clip(A('FJ1452'), BELOW(1.06)), io = clip(W(supplementPart('Right internal oblique')), BELOW(1.06)), ta = clip(W(supplementPart('Right transversus abdominis')), BELOW(1.06));
  const ra = clip(W(supplementPart('Right rectus abdominis')), BELOW(1.06)), lig = W(supplementPart('Right inguinal ligament'));
  meshes.set('Internal oblique', io); meshes.set('Transversus abdominis', ta); meshes.set('Rectus abdominis', ra); meshes.set('Inguinal ligament', lig);
  meshes.set('Hip bone', clip(A('FJ3152'), BELOW(.975), MEDIAL_OF(-.095)));
  const testis = A('FJ3142'), epid = A('FJ3141'), dd = A('FJ3140');
  meshes.set('Testis', testis); meshes.set('Epididymis', epid); meshes.set('Ductus deferens', dd);
  meshes.set('Testicular artery', clip(A('FJ3617'), BELOW(.99))); meshes.set('Testicular vein', clip(A('FJ3618'), BELOW(.99)));
  meshes.set('Inferior epigastric artery', clip(A('FJ3604'), BELOW(1.06))); meshes.set('Inferior epigastric vein', clip(A('FJ3605'), BELOW(1.06)));
  meshes.set('External iliac artery', A('FJ3567')); meshes.set('External iliac vein', A('FJ3568'));
  meshes.set('Femoral artery', clip(A('FJ2143'), ABOVE(.83))); meshes.set('Femoral vein', clip(A('FJ2144'), ABOVE(.83)));
  meshes.set('Ilio-inguinal nerve', clip(W(nervePart('Ilio-inguinal nerve.r.001')), BELOW(1.0)));
  meshes.set('Genital branch of genitofemoral nerve', W(nervePart('Genital branch of genitofemoral nerve.r.001')));
  meshes.set('Femoral branch of genitofemoral nerve', W(nervePart('Femoral branch of genitofemoral nerve.r.001')));

  const pv = name => verticesOf(paokaoPart(name));
  const tubercle = centroid(pv('Right pubic tubercle')), crest = pv('Right pubic crest'), pect = pv('Right pectineal line'), eminence = centroid(pv('Right iliopubic eminence'));
  const EO = V(eo), IO = V(io), TA = V(ta), RA = V(ra), LIG = V(lig);
  const near = (pts, x, y, r, pick, init) => { let z = init; for (const p of pts) if (Math.abs(p[0] - x) < r && Math.abs(p[1] - y) < r) z = pick(z, p[2]); return z; };
  /** Front of the external oblique at (x, y) (searching wider when the mesh is sparse). */
  const zEO = (x, y) => { for (let r = .003; r < .02; r *= 1.5) { const z = near(EO, x, y, r, Math.max, -Infinity); if (z > -Infinity) return z; } return .045; };
  /** Back of the deepest muscle layer (transversus abdominis or rectus abdominis) at (x, y); null where neither lies. */
  const zBack = (x, y, r = .004) => { const z = near(TA.concat(RA), x, y, r, Math.min, Infinity); return z < Infinity ? z : null; };
  /** Lowest point of the inguinal ligament at x (its free lower border), and the back of the ligament there. */
  const ligAt = x => { for (let r = .003; r < .02; r *= 1.5) { const s = LIG.filter(p => Math.abs(p[0] - x) < r); if (s.length) return {y: Math.min(...s.map(p => p[1])), z: Math.min(...s.map(p => p[2])), top: Math.max(...s.map(p => p[1]))}; } return null; };

  // ---- the cord: centre line from the testicular vessels and the ductus deferens, binned by height (from the deep ring down to the top of the testis)
  const cordSrc = [...V(meshes.get('Testicular artery')), ...V(meshes.get('Testicular vein'))];
  const tV = V(testis), tTop = Math.max(...tV.map(p => p[1])), tBot = Math.min(...tV.map(p => p[1])), tC = centroid(tV);
  const bins = []; for (let y = .935; y >= tTop + .002; y -= .003) { const s = cordSrc.filter(p => Math.abs(p[1] - y) < .0025 && p[2] > -.03); if (s.length > 3) bins.push(centroid(s)); }
  const cordLine = smoothPolyline(bins, 2, 3);
  // the deep ring: where the cord meets the plane of the transversalis fascia; the superficial ring: where it leaves the external oblique
  const zTFat = (x, y) => { for (let r = .004; r < .03; r *= 1.4) { const z = zBack(x, y, r); if (z !== null) return z - .0015; } return .035; };
  if (process.env.DBG) for (const p of cordLine) console.error('cord', p.map(v => v.toFixed(3)).join(','), 'zTF', zTFat(p[0], p[1]).toFixed(3), 'zEO', zEO(p[0], p[1]).toFixed(3));
  // the deep ring lies just lateral to the origin of the inferior epigastric artery, above the middle of the inguinal ligament; the cord is moved onto it there
  const ieaV = V(meshes.get('Inferior epigastric artery')), ieaLow = ieaV.reduce((b, p) => p[1] < b[1] ? p : b), ieaX = y => { const s = ieaV.filter(p => Math.abs(p[1] - y) < .003); return s.length ? centroid(s)[0] : ieaLow[0]; };
  const iD = cordLine.reduce((b, p, i) => Math.abs(p[1] - (ieaLow[1] + .004)) < Math.abs(cordLine[b][1] - (ieaLow[1] + .004)) ? i : b, 0);
  { const c = cordLine[iD], want = [Math.min(c[0], ieaX(c[1]) - .0075), c[1], (c[2] + zTFat(c[0], c[1])) / 2], d = sub(want, c);
    for (let i = 0; i < cordLine.length; i++) { const w = i <= iD ? 1 : Math.max(0, 1 - (i - iD) / 4); cordLine[i] = add(cordLine[i], mul(d, w * w * (3 - 2 * w))); } }
  const D = cordLine[iD];
  // the superficial ring: where the cord reaches the lower edge of the external oblique aponeurosis, just above and lateral to the pubic tubercle
  const eoEdge = x => { const s = EO.filter(p => Math.abs(p[0] - x) < .002 && p[2] > .02); return s.length ? Math.min(...s.map(p => p[1])) : .88; };
  const iS = cordLine.reduce((b, p, i) => i > iD && Math.abs(p[1] - eoEdge(p[0]) - .001) < Math.abs(cordLine[b][1] - eoEdge(cordLine[b][0]) - .001) ? i : b, iD + 1);
  { const dz = zEO(cordLine[iS][0], cordLine[iS][1]) - .0015 - cordLine[iS][2]; if (dz > 0) for (let i = iS - 4; i <= iS + 4; i++) if (cordLine[i]) { const w = 1 - Math.abs(i - iS) / 5; cordLine[i] = add(cordLine[i], [0, 0, dz * w * w * (3 - 2 * w)]); } }
  const S = cordLine[iS];
  const canalPath = resample(cordLine.slice(iD, iS + 1), 24);
  // below the superficial ring the coverings run on round the testis: the path goes through the centre of the testis to below its lower pole
  const below = cordLine.slice(iS), cordDown = [...below, lerp(below[below.length - 1], tC, .5), tC, [tC[0], tBot - .002, tC[2]]];
  const full = resample([...cordLine.slice(iD, iS), ...cordDown], 64), nFull = full.length;
  const yOf = i => full[i][1], bagR = Math.max(...tV.map(p => Math.hypot(p[0] - tC[0], p[2] - tC[2]))) + .002;
  /** Radius of a covering at point i of the full path: the cord radius `r`, swelling round the testis to bagR + extra and closing below it. */
  const radiusAt = (i, r, extra) => { const y = yOf(i), y0 = tTop + .006; if (y >= y0) return r; const u = Math.min(1, (y0 - y) / (y0 - tC[1])), bag = (bagR + extra) * Math.sin(Math.PI / 2 * Math.min(1, (y - full[nFull - 1][1]) / (tC[1] - full[nFull - 1][1]))) ** .6;
    return y > tC[1] ? r + (bagR + extra - r) * Math.sin(Math.PI / 2 * u) : Math.max(.0006, bag); };
  const iOfY = yv => full.reduce((b, p, i) => Math.abs(p[1] - yv) < Math.abs(full[b][1] - yv) ? i : b, 0);
  const iSf = iOfY(S[1]), ioLow = Math.min(...IO.filter(p => p[0] > D[0] - .02 && p[0] < D[0] + .02).map(p => p[1])), iCr = Math.min(iSf - 2, iOfY((D[1] + S[1]) / 2));   // the cremaster joins the cord about the middle of the canal, below the arching fibres of the internal oblique

  // ---- coverings (outer layers start lower and are opened wider)
  const winOf = (deg, from) => i => i < from + 2 ? Math.PI * deg / 180 * (i - from) / 2 + .001 : Math.PI * deg / 180;
  const layer = (from, r, extra, deg, t) => { const path = full.slice(from), radii = path.map((_, k) => radiusAt(from + k, r, extra)); return sleeve(path, radii, t, k => winOf(deg, 0)(k)); };
  meshes.set('Internal spermatic fascia', layer(0, .0050, .0015, 30, .0006));
  meshes.set('Cremasteric fascia', layer(iCr, .0067, .0032, 48, .0005));
  meshes.set('External spermatic fascia', layer(iSf, .0076, .0042, 66, .0006));
  meshes.set('Tunica vaginalis', (() => { const from = iOfY(tTop + .004), path = full.slice(from), radii = path.map((_, k) => Math.max(.0006, radiusAt(from + k, .002, 0) * (k === 0 ? .2 : 1))); return sleeve(path, radii, .0005, () => Math.PI * 40 / 180); })());
  // the cremaster: loops of muscle in the cremasteric layer (bands round the cord, open in front like the fascia)
  { const loops = []; for (let i = iCr + 1; i < iOfY(tC[1]); i += 3) { const seg = full.slice(i, i + 2), radii = seg.map((_, k) => radiusAt(i + k, .0061, .0024)); loops.push(sleeve(seg, radii, .0009, () => Math.PI * 48 / 180)); }
    meshes.set('Cremaster', merge(loops)); }
  // tunica albuginea: the testis wrapped by a thin shell just outside it
  { const tn = W(testis), nrm = new Float32Array(tn.positions.length), P = tn.positions, I = tn.indices;
    for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, n = cross(sub([P[b], P[b + 1], P[b + 2]], [P[a], P[a + 1], P[a + 2]]), sub([P[c], P[c + 1], P[c + 2]], [P[a], P[a + 1], P[a + 2]]));
      for (const v of [a, b, c]) for (let k = 0; k < 3; k++) nrm[v + k] += n[k]; }
    const out = new Float32Array(P.length); for (let v = 0; v < P.length; v += 3) { const n = unit([nrm[v], nrm[v + 1], nrm[v + 2]]), q = [P[v], P[v + 1], P[v + 2]], c = sub(q, tC), o = dot(n, c) < 0 ? mul(n, -1) : n; for (let k = 0; k < 3; k++) out[v + k] = q[k] + o[k] * .0005; }
    meshes.set('Tunica albuginea of testis', {positions: out, indices: I}); }

  // ---- contents (thin tubes)
  const cordAll = resample(cordLine.slice(iD), 40);
  const helix = (path, r, turns, phase, rad) => tubeThrough(smoothPolyline(path.map((p, i) => { const tg = unit(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)])), f = unit(sub([0, 0, 1], mul(tg, tg[2]))), s = cross(tg, f), a = phase + 2 * Math.PI * turns * i / (path.length - 1);
    return add(p, add(mul(f, Math.cos(a) * r), mul(s, Math.sin(a) * r))); }), 1, 1), rad, rad, 3, 6);
  meshes.set('Pampiniform venous plexus', merge([0, 1, 2, 3].map(k => helix(cordAll, .0024, 7, k * Math.PI / 2, .00065))));
  const offsetAlong = (path, r, ang) => path.map((p, i) => { const tg = unit(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)])), f = unit(sub([0, 0, 1], mul(tg, tg[2]))), s = cross(tg, f); return add(p, add(mul(f, Math.cos(ang) * r), mul(s, Math.sin(ang) * r))); });
  const iea = V(meshes.get('Inferior epigastric artery')), ieaOrigin = iea.reduce((b, p) => p[1] < b[1] ? p : b), iev = V(meshes.get('Inferior epigastric vein')), ievOrigin = iev.reduce((b, p) => p[1] < b[1] ? p : b);
  const cremPath = (origin, ang) => { const along = offsetAlong(cordAll, .0063, ang).filter((p, i) => i > 2 && p[1] > tC[1]); return smoothPolyline([origin, lerp(origin, along[0], .5), ...along], 1, 2); };
  meshes.set('Cremasteric artery', tubeThrough(cremPath(add(ieaOrigin, [0, .003, 0]), 2.6), .00055, .00045, 3, 6));
  meshes.set('Cremasteric vein', tubeThrough(cremPath(add(ievOrigin, [0, .003, 0]), 2.9), .0006, .0005, 3, 6));
  { const ddV = V(dd), ddLine = []; for (let y = D[1] - .004; y >= tTop - .004; y -= .004) { const s = ddV.filter(p => Math.abs(p[1] - y) < .003 && p[2] > .015); if (s.length) ddLine.push(centroid(s)); }
    const pelvic = add(D, [.014, .006, -.022]), path = smoothPolyline([pelvic, lerp(pelvic, D, .6), ...offsetAlong(ddLine, .0013, 1.6)], 1, 2);
    meshes.set('Artery to ductus deferens', tubeThrough(path, .0005, .0004, 3, 6)); }

  // ---- the canal (special space) and its rings
  { const radii = canalPath.map((_, i) => .0085 * Math.min(1, Math.sin(Math.PI * Math.min(1, (i + .6) / 3)) ** .5, Math.sin(Math.PI * Math.min(1, (canalPath.length - i - .4) / 3)) ** .5));
    meshes.set('Inguinal canal', tubeVar(canalPath, radii.map(r => Math.max(r, .004)), 20)); }
  // superficial ring: an oval slit in the external oblique aponeurosis round the cord, its long axis from the apex (above and lateral) to the base on the pubic crest
  const tgS = unit(sub(canalPath[canalPath.length - 1], canalPath[canalPath.length - 3])), axis = unit([tgS[0], tgS[1], 0]), side = [-axis[1], axis[0], 0];
  const ringLoop = Array.from({length: 28}, (_, k) => { const a = 2 * Math.PI * k / 28, p = add(S, add(mul(axis, Math.cos(a) * .0085), mul(side, Math.sin(a) * .0062))); return [p[0], p[1], S[2] + .0006]; });
  meshes.set('Superficial inguinal ring', ringTube(ringLoop, .0009));
  // the crura are the two margins of the ring: from the apex (above and lateral) down each side and on to their attachments (lateral crus: pubic tubercle; medial crus: pubic crest)
  const NL = ringLoop.length, apexK = NL / 2, half = sgn => Array.from({length: NL / 2 + 1}, (_, k) => ringLoop[(apexK + sgn * k + NL) % NL]);
  const lowerSide = [half(1), half(-1)].sort((a, b) => a[Math.floor(NL / 4)][0] - b[Math.floor(NL / 4)][0]);   // [lateral half, medial half] by the x of their middle points
  const onEO = p => [p[0], p[1], zEO(p[0], p[1]) + .0008], eoN = () => [0, 0, 1], out = (p, k) => add(p, mul(unit([p[0] - S[0], p[1] - S[1], 0]), k));
  const crestPt = crest.reduce((b, p) => p[0] > b[0] ? p : b), crestTop = [crestPt[0] - .002, crestPt[1] + .002, crestPt[2] + .004];
  const crus = (side, end) => { const pts = side.slice(2).map(p => out(p, .0028)), last = pts[pts.length - 1]; return ribbon(resample(smoothPolyline([...pts, onEO(lerp(last, end, .5)), end], 1, 2), 24), .0030, .0012, eoN); };
  meshes.set('Lateral crus of superficial inguinal ring', crus(lowerSide[0], add(tubercle, [0, .002, .003])));
  meshes.set('Medial crus of superficial inguinal ring', crus(lowerSide[1], crestTop));

  // transversalis fascia: a sheet just behind the deepest muscle layer, from the inguinal ligament up to y .965, open at the deep ring (polar grid round the ring)
  const yTop = .965, xL = -.1, xR = -.008;
  const yLow = x => { const l = ligAt(x); return l ? l.top - .004 : .9; };
  const inside = p => p[0] >= xL && p[0] <= xR && p[1] <= yTop && p[1] >= yLow(p[0]);
  const zTF = (x, y) => { const l = ligAt(x), z = zTFat(x, y); return l && y < l.top + .006 ? Math.min(z, l.z + .002) : z; };
  const r0 = .0062, NA = 48, NR = 22, TF = [];
  for (let a = 0; a <= NA; a++) {
    const th = 2 * Math.PI * a / NA, dir = [Math.cos(th), Math.sin(th)]; let rMax = r0 + .001; while (rMax < .2 && inside([D[0] + dir[0] * (rMax + .001), D[1] + dir[1] * (rMax + .001)])) rMax += .001;
    const row = []; for (let j = 0; j < NR; j++) { const r = r0 + (rMax - r0) * (j / (NR - 1)) ** 1.4, x = D[0] + dir[0] * r, y = D[1] + dir[1] * r; row.push([x, y, zTF(x, y)]); }
    TF.push(row);
  }
  smoothGrid(TF, 8, (i, j) => j === 0);
  for (const row of TF) { const p = row[0], k = Math.hypot(p[0] - D[0], p[1] - D[1]); row[0] = [D[0] + (p[0] - D[0]) * r0 / k, D[1] + (p[1] - D[1]) * r0 / k, zTF(D[0], D[1]) + .001]; }
  meshes.set('Transversalis fascia', slab(TF, .0008));
  meshes.set('Deep inguinal ring', ringTube(TF.slice(0, NA).map(r => [r[0][0], r[0][1], Math.max(r[0][2], r[1][2], r[2][2]) + .0004]), .0014));

  // conjoint tendon: a curved band behind the superficial ring, from the arching lower fibres of the internal oblique and transversus down to the pubic crest and the medial pectineal line
  { const pl = pect.slice().sort((a, b) => b[0] - a[0]), onPect = x => { const s = pl.filter(p => Math.abs(p[0] - x) < .004); return s.length ? centroid(s) : nearest(pl, [x, .89, .03]); };
    const xs = [-.006, -.011, -.016, -.021, -.026, -.031, -.036, -.041], CT = [];
    for (const x of xs) { const bot = x > -.012 ? add(crestTop, [x - crestTop[0], -.001, -.003]) : add(onPect(x), [0, .0025, .0015]), u = (-x - .006) / .035;
      const topY = Math.max(bot[1] + .005, .899 + .013 * u - .012 * Math.max(0, u - .8) / .2), col = [];
      for (let k = 0; k < 9; k++) { const v = k / 8, y = topY + (bot[1] - topY) * v, z = (zTF(x, y) + .0022) * (1 - v * v) + (bot[2]) * v * v; col.push([x, y, z]); } CT.push(col); }
    meshes.set('Conjoint tendon', slab(smoothGrid(CT, 3, (i, j) => j === 8), .0016)); }

  // lacunar ligament: a small triangle from the medial end of the inguinal ligament back to the pectineal line; its curved lateral edge bounds the femoral ring
  const lq = (() => { const s = LIG.filter(p => Math.abs(p[0] + .024) < .003); return [-.024, Math.min(...s.map(p => p[1])) + .002, centroid(s)[2]]; })();
  const pq = (() => { const s = pect.filter(p => Math.abs(p[0] + .024) < .004); return add(s.length ? centroid(s) : nearest(pect, [-.024, .89, .025]), [0, .002, .001]); })();
  const lacApex = add(tubercle, [-.002, -.001, 0]);
  { const G = []; for (let i = 0; i < 8; i++) { const s = .1 + .9 * i / 7, a = lerp(lacApex, lq, s), b = lerp(lacApex, pq, s), row = []; for (let j = 0; j < 6; j++) { const v = j / 5; row.push(add(lerp(a, b, v), [0, -.0015 * Math.sin(Math.PI * v) * s, 0])); } G.push(row); }
    meshes.set('Lacunar ligament', slab(G, .0014)); }
  // pectineal ligament: a band along the pectineal line, from the lacunar ligament laterally to the iliopubic eminence
  { const pl = pect.slice().sort((a, b) => b[0] - a[0]), line = []; for (let x = -.016; x >= eminence[0] + .004; x -= .004) { const s = pl.filter(p => Math.abs(p[0] - x) < .003); if (s.length) line.push(centroid(s)); }
    const path = smoothPolyline(line, 1, 2).map(p => add(p, [0, .0012, .0006]));
    meshes.set('Pectineal ligament', ribbon(resample(path, 20), .0035, .0013, () => unit([0, .8, .6]))); }

  // iliopectineal ligament (arch): from the back of the inguinal ligament down to the iliopubic eminence, between the muscular and vascular compartments under the ligament
  { const la = (() => { const s = LIG.filter(p => Math.abs(p[0] - eminence[0] + .004) < .003); return [eminence[0] - .004, Math.min(...s.map(p => p[1])) + .001, Math.min(...s.map(p => p[2])) - .001]; })();
    const path = resample(smoothPolyline([la, lerp(la, eminence, .5), add(eminence, [0, .002, .002])], 1, 2), 12);
    meshes.set('Iliopectineal ligament', ribbon(path, .004, .0013, () => [1, 0, 0])); }

  // the spermatic cord as a whole: a faint envelope from the deep ring to the top of the testis (its own group, off at the start, so the opened coverings show)
  { const path = full.filter(p => p[1] > tTop + .004); meshes.set('Spermatic cord', tubeVar(path, path.map(() => .0088), 20)); }

  // femoral ring and canal (special spaces): medial to the femoral vein, behind the inguinal ligament, in front of the pectineal ligament, lateral to the lacunar ligament
  { const fv = V(meshes.get('Femoral vein')).concat(V(meshes.get('External iliac vein'))).filter(p => p[1] < lq[1] + .006 && p[1] > lq[1] - .012), vMed = Math.max(...fv.map(p => p[0]));
    const fx = (vMed + lq[0]) / 2 - .0005, rr = Math.max(.0025, Math.min(.0042, (lq[0] - vMed) / 2 - .0004)), fy = (ligAt(fx)?.y ?? lq[1]) - .001, fz = ((ligAt(fx)?.z ?? .038) + pq[2]) / 2;
    const top = [fx, fy, fz], dir = unit([-.05, -1, .25]), path = [0, 1, 2, 3, 4, 5, 6].map(k => add(top, mul(dir, .0022 * k)));
    meshes.set('Femoral canal', tubeVar(path, path.map((_, k) => rr * (1 - .45 * k / 6)), 16));
    meshes.set('Femoral ring', ringTube(Array.from({length: 20}, (_, k) => { const a = 2 * Math.PI * k / 20; return add(top, [Math.cos(a) * rr, 0, Math.sin(a) * rr]); }), .0007)); }

  // inguinal triangle (special space, seen from behind): bounded by the inferior epigastric vessels laterally, the lateral border of rectus abdominis medially and the
  // inguinal ligament below; drawn as a thin translucent body just behind the transversalis fascia
  { const raBorder = y => { const s = RA.filter(p => Math.abs(p[1] - y) < .003); return s.length ? Math.min(...s.map(p => p[0])) : null; };
    const ieaAt = y => { const s = iea.filter(p => Math.abs(p[1] - y) < .003); return s.length ? centroid(s)[0] : null; };
    let yApex = ieaOrigin[1] + .006; for (let y = ieaOrigin[1] + .006; y < 1.0; y += .002) { const a = ieaAt(y), b = raBorder(y); if (a !== null && b !== null && b <= a + .002) { yApex = y; break; } }
    const base0 = [ieaAt(ieaOrigin[1] + .004) ?? ieaOrigin[0], ligAt(ieaOrigin[0])?.top ?? ieaOrigin[1]], base1 = [lq[0] + .002, ligAt(lq[0] + .002)?.top ?? lq[1] + .006], apx = [ieaAt(yApex) ?? -.045, yApex];
    const G = []; for (let i = 0; i < 12; i++) { const u = i / 11, row = []; for (let j = 0; j < 12; j++) { const v = j / 11, bx = base0[0] + (base1[0] - base0[0]) * v, by = base0[1] + (base1[1] - base0[1]) * v, x = bx + (apx[0] - bx) * u, y = by + (apx[1] - by) * u + .002; row.push([x, y, zTF(x, y) - .0022]); } G.push(row); }
    meshes.set('Inguinal triangle', slab(G, (i) => .0022 * (1 - .7 * i / 11))); }

  // the external oblique: muscle (zone 1) and aponeurosis (zone 2: medial to the line down from the middle of the costal margin and below the line from the anterior superior iliac spine to the umbilicus)
  const eoW = W(eo), asis = centroid(pv('Right anterior superior iliac spine')), zones = new Uint8Array(eoW.indices.length / 3);
  for (let t = 0; t < zones.length; t++) { const c = mul([0, 1, 2].map(k => eoW.indices[t * 3 + k]).reduce((s, v) => add(s, [eoW.positions[v * 3], eoW.positions[v * 3 + 1], eoW.positions[v * 3 + 2]]), [0, 0, 0]), 1 / 3);
    zones[t] = c[0] > -.072 || c[1] < asis[1] + (c[0] - asis[0]) * .45 ? 2 : 1; }

  for (const [key, m] of meshes) writer.addMesh(key, m.positions, m.indices);
  { const p = writer.addMesh('External oblique', eoW.positions, eoW.indices); p.triZone = writer.addBytes(zones); }
  const f3 = p => p.map(x => +x.toFixed(4));
  return {stats: {cord: cordLine.length, deepRing: f3(D), superficialRing: f3(S), canalLength: +(len(sub(D, S)) * 100).toFixed(1), iD, iS, iCr, iSf}};
}
