// Lumbar splanchnic nerves (required list RS-A-0193; 使用者 2026-12-15): schematic tubes, the same way as the sacral splanchnic nerves. On each side one branch at each of
// L1–L4 leaves the lumbar part of the sympathetic trunk (scripts/paokao-structures/lumbosacral-plexus.mjs) at the level of the middle of that vertebral body, where its
// lumbar ganglion lies, and runs forwards and medially to the plexuses on the aorta (scripts/paokao-structures/abdomen-nerves.mjs):
//   L1, L2  to the side strand of the aortic plexus of their side, a little below their own level;
//   L3      to the aortic plexus at the level of its lower link across the aorta, where the inferior mesenteric plexus leaves it with the inferior mesenteric artery;
//   L4      to the superior hypogastric plexus below the aortic bifurcation, passing behind the common iliac vessels (on the left it joins the plexus 6 mm above
//           its top corner, where the left common iliac vein lies).
// Both ends of every branch lie on schematic nerves that are already on the site. Every branch is kept clear of the great vessels beside it as well as of the bones (clearTubes).
// On the right the L2 and L3 branches pass behind the inferior vena cava (user 2026-12-18): each crosses at the height below its ganglion where the gap between the moved back wall of the
// vena cava and the vertebral bodies is widest, through the middle of that gap. The right L1 branch still passes in front of the vena cava: at its level the right renal vein joins the
// back of the vena cava in this atlas, so the back wall there is not moved.
// Appended last in scripts/lib/paokao-build.mjs so no earlier structure changes its id.
import {sub, add, mul, unit, len, lerp} from '../lib/paokao-util.mjs';
import {dot} from '../lib/bone-regions.mjs';
import {clearTubes} from './lumbosacral-plexus.mjs';
import {meshOf, closest} from '../lib/heart-geom.mjs';
import {quizModule} from '../quiz-modules.mjs';
// the back wall of the inferior vena cava is moved forward off the L2–L3 vertebral bodies at load time (app/biomechanics-v2/ivc-shift.ts, the code the viewer runs): the right L2 and L3
// branches are routed against the moved wall, through the gap it leaves in front of the vertebral bodies
const {shiftIvcPart} = await quizModule('app/biomechanics-v2/ivc-shift.ts');
const IVC = 'Inferior vena cava';

const SIDES = [{w: 'Right', zh: '右', sx: -1}, {w: 'Left', zh: '左', sx: 1}];
const LUMBAR = ['First', 'Second', 'Third', 'Fourth'].map(n => `${n} lumbar vertebra`);
const R = [.0008, .0007];

const CARD = {
  origin: ['The lumbar ganglia of the sympathetic trunk (usually two to four branches, from L1 to L4)', '交感神經幹的腰神經節（通常二至四支，L1 至 L4）'],
  course: ['Run forwards and medially from the lumbar part of the trunk, in front of the sides of the vertebral bodies (on the right behind the inferior vena cava), to the plexuses on the abdominal aorta: the upper ones to the aortic plexus, a middle one where the inferior mesenteric plexus leaves it, the lowest to the superior hypogastric plexus (schematic model: one branch drawn at each of L1–L4)',
    '由交感神經幹腰段向前內側走，經椎體側前方（右側在下腔靜脈後方），到腹主動脈上的神經叢：上方幾支到主動脈叢，中間一支到下腸繫膜叢由主動脈叢分出處，最下一支到上腹下神經叢（示意模型：在 L1–L4 各畫一支）'],
  supply: ['Preganglionic sympathetic fibres to the aortic, inferior mesenteric and superior hypogastric plexuses, for the hindgut and the pelvic organs: narrowing of their vessels, slowing of the gut, closing of the internal urethral sphincter and ejaculation',
    '把交感節前纖維送到主動脈叢、下腸繫膜叢與上腹下神經叢，分布到後腸與骨盆器官：使血管收縮、腸蠕動減慢、尿道內括約肌收縮與射精'],
};

const curve = (a, b, bulge, n = 4) => Array.from({length: n + 1}, (_, i) => { const t = i / n, m = Math.sin(Math.PI * t); return add(lerp(a, b, t), mul(bulge, m)); });
const mean = ps => mul(ps.reduce(add, [0, 0, 0]), 1 / ps.length);

export default function lumbarSplanchnic(U, specs) {
  const out = [], byName = n => { const s = specs.find(x => x.name === n); if (!s) throw new Error(`lumbar-splanchnic: ${n} not built`); return s; };
  const ap = byName('Aortic plexus').tubes, shp = byName('Superior hypogastric plexus').tubes[0].pts;
  // the great vessels the branches pass beside (those the world has)
  const vessels = ['Abdominal aorta', 'Inferior vena cava', 'Right common iliac artery', 'Left common iliac artery', 'Right common iliac vein', 'Left common iliac vein'].filter(n => U.has(n));
  const ivcMoved = (() => { let pos = [], idx = []; for (const e of U.find(IVC)) { const g = e.load(), q = Float32Array.from(g.positions), base = pos.length / 3; shiftIvcPart(e.id, q); pos = pos.concat(Array.from(q)); for (const i of g.indices) idx.push(i + base); } return meshOf(Float32Array.from(pos), Uint32Array.from(idx)); })();
  // nearest surface point and outward normal; the vena cava is the moved one
  const near = (n, p) => { if (n === IVC) { const c = closest(ivcMoved, p); return {c: c.point, nrm: unit(c.normal)}; } const c = U.surf(n, p); return {c, nrm: unit(sub(U.onSurface(n, p, 1), c))}; };
  const hSigned = (n, p) => { const {c, nrm} = near(n, p); if (len(sub(p, c)) > .015) return Infinity; return dot(sub(p, c), nrm); };
  const BONES = [...LUMBAR, 'Fifth lumbar vertebra', ...['first', 'second', 'third', 'fourth'].map(n => `Intervertebral disk of ${n} lumbar vertebra`)].filter(n => U.has(n));
  // where a front-to-back line at (x, y) crosses a mesh's surface (exact triangle crossings, as the disc meshes' normals are not reliable)
  const crossings = (m, x, y) => {
    const P = m.positions, I = m.indices, zs = [];
    for (let t = 0; t < I.length; t += 3) {
      const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
      if (Math.max(P[a], P[b], P[c]) < x || Math.min(P[a], P[b], P[c]) > x || Math.max(P[a + 1], P[b + 1], P[c + 1]) < y || Math.min(P[a + 1], P[b + 1], P[c + 1]) > y) continue;
      const d = (P[b] - P[a]) * (P[c + 1] - P[a + 1]) - (P[c] - P[a]) * (P[b + 1] - P[a + 1]); if (!d) continue;
      const u = ((x - P[a]) * (P[c + 1] - P[a + 1]) - (P[c] - P[a]) * (y - P[a + 1])) / d, v = ((P[b] - P[a]) * (y - P[a + 1]) - (x - P[a]) * (P[b + 1] - P[a + 1])) / d;
      if (u < 0 || v < 0 || u + v > 1) continue;
      zs.push(P[a + 2] + u * (P[b + 2] - P[a + 2]) + v * (P[c + 2] - P[a + 2]));
    }
    return zs;
  };
  const boneMeshes = BONES.map(n => U.mesh(n));
  // the gap behind the vena cava at (x, y): its back wall (its hindmost crossing) and the front of the bones there (their foremost crossing); null where there is no vena cava
  const gapAt = (x, y) => {
    const iv = crossings(ivcMoved, x, y); if (!iv.length) return null;
    const back = Math.min(...iv), bz = boneMeshes.flatMap(m => crossings(m, x, y)).filter(z => z < back + .002);
    const bone = bz.length ? Math.max(...bz) : back - .02;
    return {back, bone, gap: back - bone};
  };
  const CROSS_X = [-.014, -.012, -.010, -.008, -.006], ROOM = 2 * R[0] + .0016 + .0004 + .0004;
  let crossY = null;
  for (const S of SIDES) {
    const sx = S.sx, trunk = byName(`${S.w} lumbar part of sympathetic trunk`).tubes[0].pts;
    // the four long strands of the aortic plexus, from right to left: right side, right front, left front, left side (the aorta lies left of the midline, so the
    // side is told by their order, not by the sign of x)
    const long = ap.filter(t => t.pts.length > 30).sort((a, b) => mean(a.pts)[0] - mean(b.pts)[0]);
    if (long.length !== 4) throw new Error(`lumbar-splanchnic: expected 4 long strands of the aortic plexus, found ${long.length}`);
    const [side, front] = (sx < 0 ? [long[0], long[1]] : [long[3], long[2]]).map(t => t.pts);
    // the lower link across the front of the aorta (the level of the inferior mesenteric artery): the lower of the two short tubes that reach from one front strand to the other
    const links = ap.filter(t => t.pts.length <= 30 && Math.max(...t.pts.map(p => p[0])) - Math.min(...t.pts.map(p => p[0])) > .012);
    const yIma = links.length ? Math.min(...links.map(t => mean(t.pts)[1])) : front[Math.round(front.length * .6)][1];
    const nearestY = (pts, y) => pts.reduce((b, p) => Math.abs(p[1] - y) < Math.abs(b[1] - y) ? p : b);
    const tubes = LUMBAR.map((v, k) => {
      const m = U.mesh(v), yMid = (m.lo[1] + m.hi[1]) / 2, a = nearestY(trunk, yMid);
      const b = k < 2 ? nearestY(side, yMid - .012) : k === 2 ? nearestY(front, yIma)
        // L4: to the top corner of the superior hypogastric plexus; on the left the common iliac vein lies against that corner, so the branch joins the front strand 6 mm above it
        : sx < 0 ? shp[0] : nearestY(front, Math.max(...shp.map(p => p[1])) + .006);
      // the L4 branch runs down behind the common iliac vessels to the plexus over L5, so it keeps close to the vertebral bodies rather than bulging forward into the vessels
      if (sx < 0 && (k === 1 || k === 2)) {
        // right L2, L3: behind the vena cava. The crossing height is the highest one, from 2 to 34 mm below the ganglion (and below the right L2 branch's), whose narrowest gap
        // across the vena cava's width holds the tube with the clearances kept below (vena cava wall: the tube radius plus 0.4 mm; bones: the tube radius plus 1.2 mm);
        // failing that, the widest one
        let best = null;
        for (let dy = .002; dy <= .034; dy += .001) {
          const y = yMid - dy; if (k === 2 && crossY !== null && y > crossY - .004) continue; const g = CROSS_X.map(x => gapAt(x, y)); if (g.some(v => !v)) continue;
          const score = Math.min(...g.map(v => v.gap));
          if (!best || (best.score < ROOM && score > best.score)) best = {y, score, g};
          if (best.score >= ROOM) break;
        }
        if (!best || best.score < 2 * (R[0] + .0003)) throw new Error(`lumbar-splanchnic: no room behind the inferior vena cava for the right L${k + 1} branch`);
        if (k === 1) crossY = best.y;
        // the tube sits nearer the vena cava than the middle of the gap, the bones asking for more room
        const mids = [0, 2, 4].map(i => [CROSS_X[i], best.y + (1 - i / 2) * .001, best.g[i].bone + (best.g[i].back - best.g[i].bone) * .6]);
        const end = k === 1 ? nearestY(side, best.y - .002) : b;
        const way = [a, ...mids, end], pts = [];
        for (let i = 0; i < way.length - 1; i++) for (let j = 0; j < 3; j++) pts.push(lerp(way[i], way[i + 1], j / 3));
        pts.push(end);
        return {pts, r: R, samples: 24, from: trunk, to: k === 1 ? side : front, behind: true};
      }
      return {pts: curve(a, b, k === 3 ? [0, 0, -.002] : [0, -.002, .006], 8), r: R, samples: 24, from: trunk, to: k < 2 ? side : k === 2 || sx > 0 ? front : shp};
    });
    out.push({name: `${S.w} lumbar splanchnic nerves`, zh: `${S.zh}腰內臟神經`, system: 'nervous', kind: 'nerve', tubes, card: CARD, refs: []});
  }
  // off the great vessels: any sample point within the tube radius plus 1.5 mm of a vessel wall moves out along its normal (both ends stay on the plexus and the trunk),
  // smoothed, then off the bones (clearTubes), then off the vessels once more
  // near each end the clearance asked for tapers to the end's own (the trunk and the plexus strands themselves lie against these vessels), so the push does not
  // leave a sharp bend just beside the end
  const hOf = hSigned;
  const offVessels = () => { for (const s of out) for (const t of s.tubes) {
    const P = t.pts, d = [0]; for (let i = 1; i < P.length; i++) d.push(d[i - 1] + len(sub(P[i], P[i - 1])));
    const h0 = vessels.map(n => hOf(n, P[0])), h1 = vessels.map(n => hOf(n, P[P.length - 1]));
    t.pts = P.map((p, i) => {
      if (i === 0 || i === P.length - 1) return p;
      const need = vessels.map((n, v) => Math.max(0, Math.min(t.behind && n === IVC ? R[0] + .0004 : R[0] + .0015, h0[v] + .5 * d[i], h1[v] + .5 * (d.at(-1) - d[i]))));
      for (let it = 0; it < 6; it++) {
        let move = [0, 0, 0], any = false;
        vessels.forEach((n, v) => {
          const {c, nrm} = near(n, p); if (len(sub(p, c)) > .015) return;
          const h = dot(sub(p, c), nrm);
          if (h < need[v]) { move = add(move, mul(nrm, need[v] + .0003 - h)); any = true; }
        });
        if (!any) break;
        p = add(p, move);
      }
      return p;
    });
  } };
  const smooth = (times, w) => { for (const s of out) for (const t of s.tubes) for (let k = 0; k < times; k++) t.pts = t.pts.map((p, i, a) => i === 0 || i === a.length - 1 ? p : lerp(p, lerp(a[i - 1], a[i + 1], .5), w)); };
  for (let pass = 0; pass < 3; pass++) { offVessels(); smooth(3, .5); }
  clearTubes(U, out);
  // even out the spacing (pushing can bunch points and leave one long last step into the plexus), then settle once more
  const resample = () => { for (const s of out) for (const t of s.tubes) {
    const P = t.pts, d = [0]; for (let i = 1; i < P.length; i++) d.push(d[i - 1] + len(sub(P[i], P[i - 1])));
    t.pts = P.map((_, i) => { const L = d.at(-1) * i / (P.length - 1); let j = 1; while (j < P.length - 1 && d[j] < L) j++; const f = (L - d[j - 1]) / ((d[j] - d[j - 1]) || 1); return lerp(P[j - 1], P[j], Math.min(1, Math.max(0, f))); });
  } };
  // relax: alternate light smoothing with the vessel push until the bends left by the pushes are rounded off, evening the spacing now and then
  for (let pass = 0; pass < 40; pass++) { smooth(1, .5); offVessels(); if (pass % 8 === 7) resample(); }
  clearTubes(U, out);
  for (let pass = 0; pass < 10; pass++) { smooth(1, .5); offVessels(); }
  // the pushes leave the end points where they started, so the path can bend sharply just beside the trunk or the plexus: move each end along its own nerve to the
  // point nearest the next point of the path (so the branch leaves the trunk and meets the plexus squarely), then relax once more
  const nearestOn = (line, p) => { let best = line[0], bd = Infinity;
    for (let i = 1; i < line.length; i++) { const a = line[i - 1], ab = sub(line[i], a), t = Math.max(0, Math.min(1, dot(sub(p, a), ab) / (dot(ab, ab) || 1))), q = add(a, mul(ab, t)), d = len(sub(p, q)); if (d < bd) { bd = d; best = q; } }
    return best; };
  for (let round = 0; round < 3; round++) {
    for (const s of out) for (const t of s.tubes) { const P = t.pts; P[0] = nearestOn(t.from, P[2]); P[P.length - 1] = nearestOn(t.to, P[P.length - 3]); }
    for (let pass = 0; pass < 10; pass++) { smooth(1, .5); offVessels(); }
    resample();
  }
  offVessels();
  for (const s of out) for (const t of s.tubes) { delete t.from; delete t.to; delete t.behind; }
  return out;
}
