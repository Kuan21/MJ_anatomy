// ⑤ Nerves of the abdomen that the exam list (RS-A) names and the site lacked (使用者 via 總管 2026-12-09 and 12-12): the ganglion impar, the aortic (intermesenteric)
// plexus, the renal plexuses and the white rami communicantes T10–L2 as schematic tubes and an ovoid, and the thoraco-abdominal nerves as marks on the atlas's own
// intercostal nerves (the 7th to 11th of the atlas already run on round the abdominal wall to the edge of rectus abdominis; a second tube along them would only hide
// them, so the abdominal-wall part of each is coloured instead). Every tube starts and ends on a structure that is already on the site.
//   - ganglion impar: where the two sacral sympathetic trunks of scripts/paokao-structures/lumbosacral-plexus.mjs end, in front of the lower sacrum and coccyx
//     (使用者 12-12: not a bony landmark; a schematic ganglion joining the ends of the two trunks)
//   - aortic plexus: from just below the superior mesenteric ganglia (scripts/paokao-structures/thorax-nerves.mjs; the front strands begin at their lowest
//     points, the junction given by the abdominal-viscera work for NV-04) down the front and sides of the abdominal aorta to the superior hypogastric plexus below the bifurcation
//   - renal plexus: strands round the renal artery from the aorticorenal ganglion past the renal ganglion to the hilum
//   - white rami communicantes: short rami from the anterior rami of T10–L2 to the sympathetic trunk (T10–T12: to the trunk ganglia of the atlas; L1–L2: to the lumbar part
//     of the trunk of lumbosacral-plexus.mjs)
import {sub, add, mul, unit, len, lerp} from '../lib/paokao-util.mjs';
import {pointsOf, dot} from '../lib/bone-regions.mjs';
import {surfaceMarks} from '../lib/surface-marks.mjs';
import {clearTubes} from './lumbosacral-plexus.mjs';
import {chainTubes, ownPts} from '../lib/tube-chain.mjs';

const SIDES = [{w: 'Right', zh: '右', sx: -1, s: 'r'}, {w: 'Left', zh: '左', sx: 1, s: 'l'}];
const NOTE = ['schematic model', '示意模型'];
// the lowest points of the superior mesenteric ganglia (m), given by the abdominal-viscera work (NV-04) as the junction of the aortic plexus with them
const SMG_LOW = {Right: [-.0037, 1.1287, .0268], Left: [.0093, 1.1287, .0268]};

/** Connected pieces of a mesh (vertices joined by triangles or by sharing a position), each {pts, lo, hi}, from the highest down. */
export function pieces(m) {
  const P = m.positions, I = m.indices, n = P.length / 3, par = Int32Array.from({length: n}, (_, i) => i);
  const f = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; };
  for (let t = 0; t < I.length; t += 3) { const a = f(I[t]); par[f(I[t + 1])] = a; par[f(I[t + 2])] = a; }
  const key = new Map();
  for (let i = 0; i < n; i++) { const k = `${Math.round(P[3 * i] * 1e5)},${Math.round(P[3 * i + 1] * 1e5)},${Math.round(P[3 * i + 2] * 1e5)}`; if (key.has(k)) par[f(i)] = f(key.get(k)); else key.set(k, i); }
  const G = new Map();
  for (let i = 0; i < n; i++) { const r = f(i); if (!G.has(r)) G.set(r, []); G.get(r).push([P[3 * i], P[3 * i + 1], P[3 * i + 2]]); }
  return [...G.values()].filter(v => v.length > 20).map(pts => ({pts, lo: [0, 1, 2].map(a => Math.min(...pts.map(p => p[a]))), hi: [0, 1, 2].map(a => Math.max(...pts.map(p => p[a])))})).sort((a, b) => b.hi[1] - a.hi[1]);
}
const mean = pts => mul(pts.reduce(add, [0, 0, 0]), 1 / pts.length);

export default function abdomenNerves(U, specs) {
  const out = [], P = (x, y, z) => [x, y, z];
  const spec = n => { const s = specs.find(s => s.name === n); if (!s) throw new Error(`abdomen-nerves: ${n} is not built yet`); return s; };
  const centreOf = n => { const g = spec(n).geometry[0], p = g.positions, v = []; for (let i = 0; i < p.length; i += 3) v.push([p[i], p[i + 1], p[i + 2]]); return mean(v); };
  const nerveCard = (origin, course, supply) => ({origin, course, supply});
  const tubeSpec = (name, zh, tubes, card) => out.push({name, zh, system: 'nervous', kind: 'nerve', tubes, card, refs: []});
  const curve = (a, b, bulge = [0, 0, 0], n = 4) => Array.from({length: n + 1}, (_, i) => { const t = i / n; return add(lerp(a, b, t), mul(bulge, Math.sin(Math.PI * t))); });
  const along = (pts, d) => { let s = 0; for (let i = 1; i < pts.length; i++) { const l = len(sub(pts[i], pts[i - 1])); if (s + l >= d) return lerp(pts[i - 1], pts[i], (d - s) / l); s += l; } return pts[pts.length - 1]; };
  const nearestOf = (pts, p) => pts.reduce((a, q) => len(sub(q, p)) < len(sub(a, p)) ? q : a);

  // ---------- ganglion impar: the two sacral trunks end at the same point in front of the lower end of the sacrum
  {
    const ends = SIDES.map(S => { const t = spec(`${S.w} sacral sympathetic trunk`).tubes[0].pts; return t[t.length - 1]; }), c = mean(ends);
    const fwd = unit(sub(c, U.surf('Sacrum @male', c)));
    out.push({name: 'Ganglion impar', zh: '奇神經節', system: 'nervous', kind: 'ganglion', geometry: [U.ellipsoid(add(c, mul(fwd, .0004)), .0030, .0020, .0018)],
      card: nerveCard(['Union of the lower ends of the right and left sympathetic trunks (also called the ganglion of Walther)', '左右交感神經幹下端的會合處（又稱 Walther 神經節）'],
        [`The single, unpaired ganglion in front of the sacrococcygeal junction and coccyx, where the two trunks meet (${NOTE[0]}: an ovoid at the meeting point of the two trunks)`, `位於薦尾關節與尾骨前方的單一不成對神經節，為兩側交感神經幹會合處（${NOTE[1]}：在兩條神經幹的會合點放一個卵圓體）`],
        ['Sympathetic fibres to the pelvic viscera and the perineum; the target of a ganglion impar block for perineal and coccygeal pain', '分布至盆腔臟器與會陰的交感纖維；會陰與尾骨痛可施行奇神經節阻斷']), refs: []});
  }

  // ---------- aortic plexus on the abdominal aorta
  {
    // (the aorta of the atlas has few vertices, in long rings: its surface at a height is found by rays in that horizontal plane towards a centre, which is the mean of the
    // hits of eight rays, twice, starting from the mean of the vertices within 8 mm of that height)
    const A = 'Abdominal aorta', hit = (c, a) => { const d = P(Math.sin(a), 0, Math.cos(a)), h = U.rayHit(A, add(c, mul(d, .05)), mul(d, -1)); return h ? h.point : U.onSurface(A, add(c, mul(d, .009))); };
    const rings = new Map(), ring = y => {
      if (rings.has(y)) return rings.get(y);
      const slab = U.V(A).filter(v => Math.abs(v[1] - y) < .008); let c = slab.length ? mean(slab) : U.axisAt(A, y); c = P(c[0], y, c[2]);
      for (let it = 0; it < 2; it++) c = mean(Array.from({length: 8}, (_, k) => hit(c, k * Math.PI / 4)));
      rings.set(y, c); return c;
    };
    // the superior mesenteric ganglia hang down to about y 1.129; the plexus begins 6 mm lower and runs to 3 mm above the lowest point of the aorta (its bifurcation)
    const smg = ['Right', 'Left'].map(w => centreOf(`${w} superior mesenteric ganglion`)), yTop = Math.min(...smg.map(p => p[1])) - .0095, yBot = U.mesh(A).lo[1] + .006;
    const on = (y, sx, deg, lift = .0016) => { const c = ring(y), a = sx * deg * Math.PI / 180, p = hit(c, a); return add(p, mul(P(Math.sin(a), 0, Math.cos(a)), lift)); };
    const N = 8, ys = Array.from({length: N + 1}, (_, i) => yTop + (yBot - yTop) * i / N);
    // the top corners of the superior hypogastric plexus: the first points of its right (tube 0) and left (tube 1) strands (scripts/paokao-structures/lumbosacral-plexus.mjs)
    const shpT = spec('Superior hypogastric plexus').tubes, shpEnd = sx => ownPts(shpT[sx < 0 ? 0 : 1])[0];
    // the front strand ends on the first point of the side strand of the superior hypogastric plexus, arriving in the side strand's own direction (its last control
    // point 1.5 mm before that, on the strand's line); after the tubes are moved off the bones, the front strand, the side strand and the hypogastric nerve become
    // one tube cut at shared rings (chainTubes, at the end of this function), so they meet without a gap and without overlapping
    const shpPre = sx => { const S = ownPts(shpT[sx < 0 ? 0 : 1]); return sub(S[0], mul(unit(sub(S[3], S[0])), .0015)); };
    const tubes = [];
    for (const sx of [-1, 1]) {
      // two strands a side: one on the front of the aorta beside the midline (35° from the front) and one on its side (75°); below the aorta they run on to the
      // superior hypogastric plexus
      const front = ys.map(y => on(y, sx, 35)), side = ys.map(y => on(y, sx, 75));
      // the front strand begins at the lowest point of the superior mesenteric ganglion of its side (the junction point the abdominal-viscera work keeps for
      // the plexus, NV-04, in world mm), and runs down onto the front of the aorta
      const smgLow = SMG_LOW[sx < 0 ? 'Right' : 'Left'];
      const join = lerp(front[N], shpEnd(sx), .5);   // a point of the front strand below the aorta: the side strand ends on it, so it has no free end
      tubes.push({pts: [smgLow, lerp(smgLow, front[0], .5), ...front, join, shpPre(sx), shpEnd(sx)], r: [.0009, .0008], samples: 46, toPlexus: sx});
      tubes.push({pts: [...side, lerp(side[N], join, .6), join], r: [.0008, .0007], samples: 36});
      // oblique links between the side and the front strand of each side
      for (const i of [1, 3, 5, 7]) tubes.push({pts: [side[i], on((ys[i] + ys[i + 1]) / 2, sx, 55, .0019), front[i + 1]], r: [.0006, .0006], samples: 8});
    }
    // links across the front of the aorta (one at the level of the inferior mesenteric artery, where the inferior mesenteric plexus leaves the aortic plexus)
    for (const i of [2, 5]) tubes.push({pts: [-35, -18, 0, 18, 35].map(d => on(ys[i] - Math.abs(d) * .00006, Math.sign(d) || 1, Math.abs(d), .0019)), r: [.0006, .0006], samples: 12});
    tubeSpec('Aortic plexus', '主動脈叢', tubes, nerveCard(['Celiac and superior mesenteric plexuses above, with the lumbar splanchnic nerves (also called the intermesenteric plexus)', '上接腹腔叢與上腸繫膜神經叢，並接受腰內臟神經（又稱腸繫膜間神經叢）'],
      [`A network of strands on the front and sides of the abdominal aorta between the origins of the superior and inferior mesenteric arteries, continuing below the bifurcation as the superior hypogastric plexus (${NOTE[0]}: the front strand of each side begins at the lowest point of the superior mesenteric ganglion)`, `腹主動脈前面與兩側、在上腸繫膜動脈與下腸繫膜動脈起點之間的神經網，在分叉以下延續為上腹下神經叢（${NOTE[1]}：兩側前方的神經束由上腸繫膜神經節最低點開始）`],
      ['Gives the inferior mesenteric, testicular or ovarian and ureteric plexuses; sympathetic supply of the hindgut and pelvis', '發出下腸繫膜神經叢、睪丸或卵巢神經叢與輸尿管神經叢；後腸與骨盆的交感支配']));
  }

  // ---------- renal plexus: three strands round the renal artery, from the aorticorenal ganglion to the hilum
  for (const S of SIDES) {
    const sx = S.sx, art = U.V(`${S.w} renal artery`), divs = [`Anterior division of ${S.w.toLowerCase()} renal artery`, `Posterior division of ${S.w.toLowerCase()} renal artery`];
    // the centre line of the artery: its vertices in slices across x, from the aorta outwards
    // the centre line of the artery: a straight line between the centres of its vertices in the medial and the lateral fifth (the mesh is sparse, so the centres of
    // thinner slices zigzag), with the mean radius of the vessel
    const xs = art.map(p => p[0] * sx), x0 = Math.min(...xs), x1 = Math.max(...xs), part = (a, b) => art.filter(p => p[0] * sx >= x0 + (x1 - x0) * a && p[0] * sx <= x0 + (x1 - x0) * b);
    const c0 = mean(part(0, .2)), c1 = mean(part(.8, 1)), axisOf = p => lerp(c0, c1, Math.max(0, Math.min(1, dot(sub(p, c0), sub(c1, c0)) / dot(sub(c1, c0), sub(c1, c0)))));
    const rad = art.reduce((s, p) => s + len(sub(p, axisOf(p))), 0) / art.length;
    const line = Array.from({length: 7}, (_, k) => ({c: lerp(c0, c1, k / 6), r: rad}));
    // on to the start of the two divisions at the hilum
    const hil = divs.map(d => extremeIn(U.V(d), -sx));
    const ar = centreOf(`${S.w} aorticorenal ganglion`), rg = centreOf(`${S.w} renal ganglion`);
    const u = unit(sub(line[line.length - 1].c, line[0].c)), e1 = unit(sub(P(0, 1, 0), mul(u, dot(P(0, 1, 0), u)))), e2 = [u[1] * e1[2] - u[2] * e1[1], u[2] * e1[0] - u[0] * e1[2], u[0] * e1[1] - u[1] * e1[0]];
    const tubes = [0, 1, 2].map(j => {
      const pts = line.slice(1).map(({c, r}, k) => { const a = j * 2 * Math.PI / 3 + k * .25; return add(c, add(mul(e1, Math.cos(a) * (r + .0013)), mul(e2, Math.sin(a) * (r + .0013)))); });
      return {pts: [ar, ...pts, lerp(pts[pts.length - 1], hil[j % 2], .5), hil[j % 2]], r: [.0007, .0006], samples: 24};
    });
    tubes.push({pts: [line[Math.floor(line.length / 2)].c, rg].map((p, i) => i ? p : add(p, mul(e1, line[Math.floor(line.length / 2)].r + .0013))), r: [.0006, .0006], samples: 6});
    tubeSpec(`${S.w} renal plexus`, `${S.zh}腎神經叢`, tubes, nerveCard(['Celiac plexus, aorticorenal ganglion and aortic plexus, with the least splanchnic nerve', '腹腔叢、主動脈腎神經節與主動脈叢，並接受最小內臟神經'],
      [`Runs with the renal artery to the hilum of the kidney, carrying the renal ganglia on its course (${NOTE[0]}: three strands round the artery from the aorticorenal ganglion, past the renal ganglion, to the divisions of the artery at the hilum; the hilum end is the start of the divisions of the artery)`, `伴隨腎動脈到達腎門，途中有腎神經節（${NOTE[1]}：三條纖維束從主動脈腎神經節繞腎動脈經腎神經節到腎門處動脈分支）`],
      ['Vasomotor fibres to the renal vessels and fibres to the kidney and the upper ureter; renal denervation targets these nerves', '腎血管的血管運動纖維，以及分布到腎臟與輸尿管上段的纖維；腎去神經術即針對這些神經']));
  }

  // ---------- white rami communicantes T10–L2 (preganglionic sympathetic fibres from the anterior rami of T1–L2 into the trunk; the abdominal list names those of T10–L2)
  for (const S of SIDES) {
    const sx = S.sx, beads = pieces(U.mesh(`Ganglia of sympathetic trunk.${S.s}`)).map(p => mean(p.pts));
    const ic = pieces(U.mesh(`Intercostal nerves.${S.s}`));
    // the medial end of an intercostal nerve (at its intervertebral foramen) and a point on it 4 mm out
    const root = pc => { const end = pc.pts.reduce((a, p) => Math.hypot(p[0], p[2] + .03) < Math.hypot(a[0], a[2] + .03) ? p : a); const near = pc.pts.filter(p => len(sub(p, end)) > .003 && len(sub(p, end)) < .005); return near.length ? mean(near) : end; };
    const rami = [];
    for (const pc of ic.slice(-2)) { const r = root(pc); rami.push([r, nearestOf(beads, r)]); }   // T10, T11
    // T12: to the lowest bead of the atlas trunk (the subcostal nerve of lumbosacral-plexus.mjs begins level with the 11th intercostal nerve of the atlas, whose ramus
    // takes the bead there), from the point of the first 25 mm of the nerve nearest to it
    const sub12 = spec(`${S.w} subcostal nerve`).tubes[0].pts, b12 = beads.reduce((a, b) => b[1] < a[1] ? b : a);
    rami.push([nearestOf(Array.from({length: 26}, (_, k) => along(sub12, k * .001)), b12), b12]);
    const lumb = spec(`${S.w} lumbar part of sympathetic trunk`).tubes[0].pts, lp = spec(`${S.w} lumbar plexus`).tubes;
    for (const i of [0, 1]) { const r = along(lp[i].pts, .004); rami.push([r, nearestOf(lumb.filter(p => p[1] < r[1] + .004), add(r, P(0, -.006, .01)))]); }   // L1, L2: forwards and a little down to the trunk
    const tubes = rami.map(([a, b]) => ({pts: curve(a, b, P(0, -.0015, 0), 3), r: [.0006, .0006], samples: 8}));
    tubeSpec(`${S.w} white rami communicantes`, `${S.zh}白交通支`, tubes, nerveCard(['Anterior rami of the thoracic and upper two lumbar spinal nerves (T1–L2)', '第一胸至第二腰脊神經前支（T1–L2）'],
      [`Short myelinated rami from each anterior ramus just outside its intervertebral foramen to the sympathetic trunk; the five drawn are those of T10–L2 (${NOTE[0]})`, `由各前支在椎間孔外側發出、進入交感神經幹的短有髓鞘交通支；模型畫出 T10–L2 五條（${NOTE[1]}）`],
      ['Carry preganglionic sympathetic fibres from the lateral horn into the trunk (white: myelinated); grey rami return postganglionic fibres to every spinal nerve', '把脊髓側角的交感節前纖維送入交感神經幹（有髓鞘故呈白色）；灰交通支則把節後纖維送回每一條脊神經']));
  }

  // the tubes keep clear of the vertebrae and ribs beside them, as the lumbosacral plexus does
  // the aortic plexus is not simplified: a coarse copy collapses the thin lower ends of its strands, which run into the superior hypogastric plexus, into points
  out.find(s => s.name === 'Aortic plexus').cap = 1e9;
  clearTubes(U, out.filter(s => s.tubes), ['Tenth thoracic vertebra', 'Eleventh thoracic vertebra', 'Right eleventh rib', 'Left eleventh rib']);
  // each front strand, its side strand of the superior hypogastric plexus and the hypogastric nerve below: one tube cut at shared rings
  for (const t of out.find(s => s.name === 'Aortic plexus').tubes) if (t.toPlexus) {
    const sx = t.toPlexus; delete t.toPlexus;
    const S = spec('Superior hypogastric plexus').tubes[sx < 0 ? 0 : 1], H = spec(`${sx < 0 ? 'Right' : 'Left'} hypogastric nerve`).tubes[0];
    // moving off the bones resamples the strand, which can drop the point that sets its direction into the side strand: the last 4 mm are laid again on the side
    // strand's line
    const own = ownPts(t), sp = ownPts(S), s0 = sp[0], u = unit(sub(sp[3], s0)); let e = own.length - 1;
    while (e > 0 && len(sub(own[e], s0)) < .004) e--;
    t.pts = [...own.slice(0, e + 1), sub(s0, mul(u, .0015)), s0]; delete t.span; t.linear = true;   // it was built with one ring a point: straight between them keeps its course
    H.linear = true;
    chainTubes([t, S, H]);
  }

  // the thoraco-abdominal nerves (thoracoAbdominal below) are not added yet: one structure coloured on five separate intercostal nerves is five lines, which the centreline
  // check does not accept as one structure; how to present them waits for a decision (使用者／總管)
  return out;
}

/** ---------- thoraco-abdominal nerves: the part of the 7th–11th intercostal nerves of the atlas in the abdominal wall (between the internal oblique and transversus
 * abdominis, then into the rectus sheath), coloured on the nerve */
export function thoracoAbdominal(U) {
  const LIFT = {line: .0004}, nerveCard = (origin, course, supply) => ({origin, course, supply});
  const {out: marks, patch, emit} = surfaceMarks(U, LIFT, 'region');
  for (const S of SIDES) {
    const nerve = `Intercostal nerves.${S.s}`, low = pieces(U.mesh(nerve)).slice(-5), lowY = Math.max(...low.map(p => p.hi[1])) + .001;
    // (the vertices of those five nerves in 3 mm cells: a point belongs to them when a vertex lies within 4 mm)
    const C = .003, cell = p => p.map(v => Math.floor(v / C)), grid = new Map();
    for (const pc of low) for (const q of pc.pts) { const k = cell(q).join(); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(q); }
    const inLow = p => { const [i, j, k] = cell(p); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) for (const q of grid.get(`${i + a},${j + b},${k + c}`) ?? []) if (len(sub(q, p)) < .004) return true; return false; };
    // in the abdominal wall: more than 10 mm from every rib and costal cartilage (measured along the nerves of the atlas: the 7th leaves the costal margin about 50° from
    // the front, the 11th beyond the tip of the 11th rib on the side of the trunk; nearer the ribs the nerves still lie in their intercostal spaces)
    const ribs = [...['sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'].map(o => `${S.w} ${o} rib`), ...['sixth', 'seventh'].map(o => `${S.w} ${o} costal cartilage`)].filter(n => U.has(n));
    const field = p => p[1] < lowY && p[2] > -.03 && inLow(p) && ribs.every(n => U.dist(n, p) > .010) ? .002 : -.002;
    // (the nerves are about 1 mm thick: the default simplification tolerance of a mark, 0.4 mm, broke the 1.5 mm line round them into pieces up to 20 mm apart;
    // 0.1 mm keeps each nerve's line whole)
    emit(null, {name: `${S.w} thoraco-abdominal nerves`, zh: `${S.zh}胸腹神經`, system: 'nervous', parent: nerve, geometry: Object.assign(patch([nerve], field, LIFT.line, {margin: .002}), {errAbs: .0001}),
      card: nerveCard(['Anterior rami of T7–T11: the continuation of the 7th to 11th intercostal nerves beyond the costal margin', '第七至第十一胸神經前支：第七至第十一肋間神經越過肋緣後的延續'],
        [`Leave the intercostal spaces at the costal margin, run forwards between the internal oblique and transversus abdominis and enter the rectus sheath, ending as anterior cutaneous branches (marked on the intercostal nerves of the atlas: the part in the abdominal wall)`, `在肋緣離開肋間隙，於腹內斜肌與腹橫肌之間向前走行，進入腹直肌鞘，終為前皮支（標示在圖譜肋間神經上：位於腹壁的一段）`],
        ['Motor to the anterolateral abdominal muscles; skin of the abdominal wall in bands (T10 at the umbilicus)', '支配前外側腹壁肌；腹壁皮膚呈帶狀分布（T10 在臍部）'])});
  }
  return marks;
}

/** The vertex furthest towards +x (sx 1) or -x (sx -1); with -S.sx, the medial end of a vessel of that side. */
function extremeIn(v, sx) { return v.reduce((a, p) => p[0] * sx > a[0] * sx ? p : a); }
