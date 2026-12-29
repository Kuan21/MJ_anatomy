// Left and right dorsal nerve of the penis (male only), a schematic continuous tube built on the meshes that are already there (every point is measured, none is typed in).
// The atlas pudendal nerve is cut where the nerve divides (scripts/lib/nerve-trim.mjs); this nerve is its terminal branch to the penis. It leaves the cut end, runs forward along the
// side wall of the pelvic floor to the point where the dorsal artery of the penis of its side begins, then follows that artery over the pubic arch and along the back (dorsum) of the
// penis on its outer (lateral) side, and ends on the upper face of the glans. Every point of the path comes from the artery of the atlas or from a surface of the atlas; the path is
// kept clear of the hip bone and of the corpus cavernosum in the same way as the dorsal nerve of the clitoris.
import {sub, add, mul, unit, len, lerp, smoothPts} from '../lib/paokao-util.mjs';
import {tubeTips} from '../lib/tube-tips.mjs';
import {trimFor} from '../lib/nerve-trim.mjs';

const SIDES = [{w: 'Right', s: 'r', sx: -1, zh: '右'}, {w: 'Left', s: 'l', sx: 1, zh: '左'}];
const KEEP = .0009;                       // centre line stays at least this far outside the hip bones (about the radius of the tube)
export const R_START = .0011, R_END = .0006, LATERAL = .0032;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const CARD = {
  origin: ['Terminal branch of the pudendal nerve (S2–S4), given off at the front end of the pudendal canal', '陰部神經（S2–S4）的終末支，在陰部管前端分出'],
  course: ['Runs forward beside the internal pudendal artery, passes over the pubic arch with the dorsal artery of the penis and runs along the back (dorsum) of the penis on the outer side of that artery and the deep dorsal vein, to end in the glans', '與內陰動脈並行向前，隨陰莖背動脈越過恥骨弓，沿陰莖背側走在該動脈與背深靜脈的外側，終止於龜頭'],
  supply: ['Sensation of the skin of the penis and of the glans (the main sensory nerve of the penis)', '陰莖皮膚與龜頭的感覺（陰莖主要的感覺神經）'],
};

/** The artery of one side as an ordered polyline: from its proximal tip (smallest z) to its distal tip (largest z), along the mesh (shortest path over the welded surface). */
function arteryPath(w, name) {
  const parts = w.find(name).map(e => e.load()).sort((a, b) => b.positions.length - a.positions.length);
  if (!parts.length) throw new Error(`dorsal nerve of penis: no ${name}`);
  const g = parts[0], r = tubeTips({pos: g.positions, idx: g.indices}, .006), tips = r.tips.map(i => ({i, p: r.pts[i]}));
  const prox = tips.reduce((a, t) => t.p[2] < a.p[2] ? t : a), far = tips.reduce((a, t) => t.p[2] > a.p[2] ? t : a), n = r.pts.length;
  const D = new Float64Array(n).fill(Infinity), prev = new Int32Array(n).fill(-1), done = new Uint8Array(n); D[prox.i] = 0;
  for (;;) {
    let u = -1, b = Infinity; for (let i = 0; i < n; i++) if (!done[i] && D[i] < b) { b = D[i]; u = i; }
    if (u < 0 || u === far.i) break; done[u] = 1;
    for (const [v, wt] of r.adj[u]) if (D[u] + wt < D[v]) { D[v] = D[u] + wt; prev[v] = u; }
  }
  const out = []; for (let v = far.i; v >= 0; v = prev[v]) out.push(r.pts[v]);
  return out.reverse();
}

/** The meshes of structures built earlier in the same run (the crus and the bulb of the penis) are not in the world yet: they are put in it for the clearance tests and taken out again at the end. */
function withPrior(w, U, prior, names, run) {
  const added = [];
  for (const name of names) {
    if (w.has(name)) continue;
    const s = prior.find(q => q.name === name && (!q.sex || q.sex === 'male')); if (!s) throw new Error(`dorsal nerve of penis: no ${name} among the structures built before it`);
    const pieces = [...(s.geometry ?? []), ...(s.tubes ?? []).map(t => U.tube(t.pts, t.r[0], t.r[1] ?? t.r[0], t.samples ?? 24, t.sides ?? 12))];
    const positions = [], indices = []; for (const g of pieces) { const base = positions.length / 3; for (const v of g.positions) positions.push(v); for (const i of g.indices) indices.push(i + base); }
    w.addExtra(name, 'reproductive', {positions: Float32Array.from(positions), indices: Uint32Array.from(indices)}); added.push(name);
  }
  try { return run(); } finally { for (const name of added) { const k = w.entries.findIndex(e => e.id === 'extra:' + name); if (k >= 0) w.entries.splice(k, 1); } }
}

export default function penileDorsalNerve(U, w, prior) {
  return withPrior(w, U, prior, ['Left crus of penis', 'Right crus of penis', 'Bulb of penis'], () => build(U, w));
}

function build(U, w) {
  const out = [];
  for (const S of SIDES) {
    const trim = trimFor(`Pudendal nerve.${S.s}.001`);
    if (!trim) throw new Error(`dorsal nerve of penis: no trim for the pudendal nerve ${S.w}`);
    const art = arteryPath(w, `${S.w} dorsal artery of penis`);
    // the nerve starts inside the cut end of the pudendal nerve (0.8 mm back from the cut face), so the two touch
    const start = sub(trim.c, mul(trim.n, .0008));
    // the artery's own points, 3.2 mm to its outer side, then the glans: the point of its surface nearest the end of the artery, lifted by the radius
    const lat = [S.sx * LATERAL, -.0004, 0], along = art.map(p => add(p, lat)), last = along[along.length - 1];
    const gEnd = U.onSurface('Glans penis', add(last, [0, 0, .004]), R_END * .6);
    const keys = [start, ...along, gEnd];
    // kept clear of the hip bone (by the radius of the tube) and of the erectile tissue and the glans (by the radius at that point plus 0.2 mm): a point nearer than that is moved out along the
    // direction away from the nearest face, a few passes with the path smoothed between them; the first point (inside the cut end of the pudendal nerve) stays put
    const hard = [`${S.w} hip bone @male`], soft = ['Corpus cavernosum of penis', 'Corpus spongiosum of penis', 'Glans penis', `${S.w} crus of penis`, 'Bulb of penis', `${S.w} dorsal artery of penis`, 'Deep dorsal vein of penis', `${S.w} superficial dorsal vein of penis`];
    const signed = (b, q) => { const c = U.onSurface(b, q, 0), o = U.onSurface(b, q, .004), n = unit(sub(o, c)), d = U.dist(b, q), side = (q[0] - c[0]) * n[0] + (q[1] - c[1]) * n[1] + (q[2] - c[2]) * n[2]; return {d: side < 0 ? -d : d, n}; };
    const pts0 = smoothPts(keys.filter((p, i) => i === 0 || dist(p, keys[i - 1]) > .002), 56), N = pts0.length;
    const radius = i => R_START + (R_END - R_START) * i / (N - 1);
    // the worst shortfall at point i: {gap (how far the point must move out), n (the direction out)}
    const worst = i => { let best = null; for (const [list, keep] of [[hard, KEEP], [soft, radius(i) + .0002]]) for (const b of list) { const x = signed(b, pts0[i]), gap = keep - x.d; if (gap > 0 && (!best || gap > best.gap)) best = {gap, n: x.n}; } return best; };
    for (let pass = 0; pass < 30; pass++) {
      for (let i = 1; i < N; i++) { const x = worst(i); if (x) pts0[i] = add(pts0[i], mul(x.n, x.gap + .0002)); }
      for (let i = 1; i < N - 1; i++) pts0[i] = mul(add(add(pts0[i - 1], mul(pts0[i], 2)), pts0[i + 1]), .25);
    }
    for (let again = 0; again < 12; again++) for (let i = 1; i < N; i++) { const x = worst(i); if (x && x.gap > .0002) pts0[i] = add(pts0[i], mul(x.n, x.gap + .0002)); }
    out.push({name: `${S.w} dorsal nerve of penis`, zh: `${S.zh}陰莖背神經`, system: 'nervous', kind: 'nerve', parent: `Pudendal nerve.${S.s}`, sex: 'male',
      tubes: [{pts: pts0, r: [R_START, R_END], samples: 110}], card: CARD, refs: []});
  }
  return out;
}
