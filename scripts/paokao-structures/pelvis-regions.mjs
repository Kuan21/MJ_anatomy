// Regions and landmarks of the bony pelvis named in the exam lists (docs/required-structures/pelvis-perineum-genital-list.md, abdomen.json), coloured on the bone surface:
// every mark is a thin patch cut from the bone mesh itself (lifted a fraction of a millimetre), never a free-standing model. A region that spans several bones (the pelvic brim
// on the sacrum and both hip bones) is one structure made of a patch on each bone.
// The hip bones and the sacrum exist twice (BodyParts3D, shown in male mode; Human Reference Atlas, shown in female mode) and differ by up to 2 cm, so every mark is cut
// from each set on its own: the male patch is the structure (sex 'male'), the female patch its sibling (sex 'female'), as for the hip landmarks of landmarks.mjs.
// Every point is measured on the meshes: the acetabulum is a sphere fitted to the socket, the obturator foramen and the sacral foramina are the holes and pits of the bone
// seen along a direction, the pelvic inlet is the plane through the sacral promontory and the tops of the pubic symphysis, and the brim is the innermost ridge of the bones
// around that plane.
import {projection, fitSphere, pointsOf, extremeOf, visibility, polylineDistance, smoothLine, surfaceSamples, frame, posteriorBorder, islands, sub, add, mul, unit, len, dot, cross} from '../lib/bone-regions.mjs';
import {merge} from '../lib/paokao-util.mjs';

const SIDES = [{w: 'Right', zh: '右', sx: -1}, {w: 'Left', zh: '左', sx: 1}];
// Lift of each family of marks off the bone. Marks of one family do not overlap; marks of different families may, so each family sits 0.2 mm above the one below
// (coincident faces closer than 0.15 mm would draw as noise when two marks are shown together).
// Terms for an edge, a junction or a line (the pelvic brim, the arcuate line, a margin, a joint line) are drawn as a thin line about 1.5 mm wide along the surface;
// terms for an area (a fossa, the body of a bone, a wall) colour that area (使用者 2026-11-21, via 總管).
const W = .00075, THIN = {maxEdge: .0005};
const LIFT = {area: .0005, wall: .0007, part: .0009, rim: .0011, band: .0013, line: .0015, point: .0017};

const extras = new WeakMap();

export default function pelvisRegions(U) {
  const out = [];
  const meshes = new Map(), M = n => meshes.get(n) ?? meshes.set(n, U.mesh(n)).get(n);
  const vis = n => visibility(n, M(n));
  /** A patch on each named bone where `field(p, n)` > 0 (metres; smooth border), on the visible surface only. The result keeps the patch of each bone (`pieces`). */
  const patch = (bones, field, off, opts = {}) => {
    const per = bones.map(b => { const v = vis(b); return {bone: b, geometry: U.fieldPatch(b, (p, n) => { const f = field(p, n, b); return n && f > 0 && !v(p) ? -.001 : f; }, {off, margin: .006, maxEdge: .0016, smooth: 2, ...opts})}; }).filter(x => x.geometry.indices.length);
    const g = per.length ? merge(per.map(x => x.geometry)) : {positions: new Float32Array(0), indices: new Uint32Array(0)};
    g.pieces = per; g.errAbs = off <= LIFT.part ? .0007 : .0004; return g;
  };
  const near = (pts, r) => p => r - polylineDistance(pts, p);
  const ball = (c, r) => p => r - len(sub(p, c));
  const card = (bone, zhBone, where, role) => ({origin: [`On the ${bone}`, zhBone], course: where, supply: role});
  const all = (...fs) => (p, n, b) => Math.min(...fs.map(f => f(p, n, b)));
  const facing = (dirAt, min) => (p, n) => n ? (dot(n, dirAt(p)) - min) * .01 : .01;   // 1 unit of cosine = 1 cm, so it does not swamp the distance terms
  const specs = new Map();   // name -> spec (male patch first, female sibling after)
  // A mark is one part per separate piece (one per bone it spans, and per island on a bone, e.g. the left and right ala of the sacrum): the fragments check sees
  // single pieces, and the viewer selects every piece of a mark together (app/mj-mark-unit.ts). Specks (under 30 triangles or 3 % of the patch on that bone) are dropped.
  const boneParent = b => b.replace(/ @(male|female)$/, '');
  const split = (geometry, parent) => (geometry.pieces ?? [{bone: parent, geometry}]).flatMap(({bone, geometry: g}) => islands(g).map(x => ({parent: boneParent(bone), geometry: x})));
  const extra = [];   // the bony landmarks added later (pelvisBoneLandmarks below)
  const emitTo = target => (sex, {name, zh, parent, geometry, card, mainPiece}) => {
    const list = split(geometry, parent);
    if (!list.length) throw new Error(`pelvis region ${name} (${sex}): empty patch`);
    if (sex === 'male') { const s = {name, zh, system: 'skeletal', kind: 'landmark', parent: list[0].parent, sex: 'male', geometry: [list[0].geometry], errorAbs: geometry.errAbs ?? .0004, card, refs: [], ...(mainPiece ? {mainPiece: true} : {}),
      siblings: list.slice(1).map(x => ({geometry: [x.geometry], sex: 'male', parent: x.parent}))}; specs.set(name, s); target.push(s); }
    else { const s = specs.get(name); if (!s) throw new Error(`pelvis region ${name}: female patch without a male one`); s.siblings.push(...list.map(x => ({geometry: [x.geometry], sex: 'female', parent: x.parent}))); }
  };
  const emit = emitTo(out), emitX = emitTo(extra);



  for (const sex of ['male', 'female']) {
    const sexed = n => `${n} @${sex}`, sacrum = sexed('Sacrum'), coccyx = sex === 'female' ? 'Coccyx' : sacrum;
    const hipName = S => sexed(`${S.w} hip bone`);
    // ---------- measurements on each hip bone
    const K = {};
    for (const S of SIDES) {
      const hb = hipName(S), H = M(hb), pts = pointsOf(H), sx = S.sx;
      // acetabulum: sphere fitted to the socket, started from the femoral head (the female bones sit up to 2 cm away from it)
      const fem = pointsOf(U.mesh(`${S.w} femur`)), ftop = Math.max(...fem.map(p => p[1]));
      const fx = extremeOf(fem, unit([-sx, 1, 0]), p => p[1] > ftop - .03), head = fitSphere(fem.filter(p => len(sub(p, fx)) < .03));
      const lat = unit([sx, -.25, .35]), PL = projection([H], lat, [0, 1, 0], .0005), seen = p => { const [x, y] = PL.toCell(p); return -dot(p, PL.f) < PL.depthAt(x, y)[0] + .0015; };
      let c = head.c, r = head.r;
      for (let it = 0; it < 5; it++) {
        const q = [];
        for (const t of H.tris) { const d = len(sub(t.mid, c)); if (seen(t.mid) && dot(t.n, unit(sub(c, t.mid))) > .5 && (it < 2 ? d < .035 : Math.abs(d - r) < .005)) q.push(t.mid); }
        ({c, r} = fitSphere(q));
      }
      // obturator foramen: the largest hole of the bone seen along the direction that shows it widest
      let best = null;
      for (const a of [.2, .4, .6, .8, 1]) for (const b of [-.8, -.6, -.4, -.2]) for (const z of [.6, 1]) { const dir = unit([sx * a, b, z]), P = projection([H], dir, [0, 1, 0], .001), h = P.holes[0]; if (h && (!best || h.area > best.area)) best = {area: h.area, dir}; }
      const PO = projection([H], best.dir, [0, 1, 0], .0005), hole = PO.holes[0];
      const rimTris = H.tris.filter(t => PO.holeDistance(hole, t.mid, .006) < .003), O = mul(rimTris.reduce((s, t) => add(s, t.mid), [0, 0, 0]), 1 / rimTris.length);
      // pubic symphysis face: the medial-most surface of the pubis
      const front = pts.filter(p => p[1] < c[1] && p[2] > c[2]), xm = Math.min(...front.map(p => Math.abs(p[0])));
      const face = front.filter(p => Math.abs(p[0]) < xm + .003), SC = mul(face.reduce(add, [0, 0, 0]), 1 / face.length);
      const ST = extremeOf(face, [0, 1, 0]), SB = extremeOf(face, [0, -1, 0]);
      const PT = U.extreme(hb, [-sx * .55, .35, 1], {y: [.84, .92]}), IT = U.extreme(hb, [0, -1, -.35], {y: [.82, .90]});
      const PB = posteriorBorder(H, IT), ISP = PB.spine;   // ischial spine, sciatic notches: the posterior border seen from the side
      const ASIS = extremeOf(pts, unit([sx * .15, .25, 1]), p => p[1] > c[1] + .05);
      K[S.w] = {hb, H, pts, c, r, O, nO: best.dir, PO, hole, SC, ST, SB, PT, IT, ISP, PB, ASIS, top: H.hi[1]};
    }
    // ---------- sacrum, inlet plane, brim
    const Sa = M(sacrum), sPts = pointsOf(Sa), sTop = Sa.hi[1];
    const PR = extremeOf(sPts, unit([0, .35, 1]), p => Math.abs(p[0]) < .01 && p[1] > sTop - .03);
    // half-width of the sacrum on each side at a height (for the margins of the greater sciatic foramen)
    const sacrumWidth = (y, sx) => { let m = 0; for (const q of sPts) if (Math.abs(q[1] - y) < .003 && q[0] * sx > 0) m = Math.max(m, Math.abs(q[0])); return m; };
    const L = K.Left, R = K.Right, stMid = mul(add(L.ST, R.ST), .5);
    // the inlet plane holds the line from the promontory to the top of the symphysis and the transverse axis through the two pubic tubercles
    const LR = unit(sub(L.c, R.c)); let nIn = unit(cross(LR, sub(stMid, PR))); if (nIn[1] < 0) nIn = mul(nIn, -1);
    const inlet = {p: PR, n: nIn, d: q => dot(sub(q, PR), nIn)}, IC = mul(add(PR, stMid), .5);
    if (process.env.PELVIS_DEBUG) console.log(sex, "PR", PR.map(v => v.toFixed(3)), "ST", stMid.map(v => v.toFixed(3)), "PT", L.PT.map(v => v.toFixed(3)), "n", nIn.map(v => v.toFixed(2)), "sTop", sTop.toFixed(3));
    const [e1, e2] = frame(inlet.n, sub(stMid, PR));   // e1 forwards, e2 sideways in the inlet plane
    const polar = p => { const q = sub(p, IC), a = dot(q, e1), b = dot(q, e2); return {th: Math.atan2(b, a), rho: Math.hypot(a, b), d: dot(q, inlet.n)}; };
    const brimBones = [L.hb, R.hb, sacrum];
    // The brim is the inner ridge where the flaring walls of the greater pelvis turn into the steep walls of the lesser pelvis. Around the pelvic axis, at each angle, the
    // inner wall keeps about the same distance from the axis below the brim and moves away from it above: the brim is the highest level (along the inlet normal, within
    // 2.4 cm below and 1.2 cm above the inlet plane) where the wall is still within 4 mm of its innermost distance.
    const BINS = 120, LEVELS = 37, cells = Array.from({length: BINS}, () => new Array(LEVELS).fill(null));
    for (const b of brimBones) for (const p of surfaceSamples(M(b), .0012)) {
      const {th, rho, d} = polar(p); if (d < -.024 || d > .012 || rho < .02) continue;
      const k = Math.floor((th + Math.PI) / (2 * Math.PI) * BINS) % BINS, l = Math.round((d + .024) / .001);
      if (!cells[k][l] || rho < cells[k][l].rho) cells[k][l] = {p, rho, d, bone: b};
    }
    // On the sacrum the wall below the brim curves back under the ala, so the rule above lands on the pelvic surface 2 cm below the ridge (hidden under the ala when
    // seen from above). There the brim is the ridge itself (the promontory and the anterior margin of the ala): per angle, the sacral point highest along the inlet
    // normal while still innermost (largest d - rho / 2: the top of the ala lies farther out, the pelvic surface lower down).
    const ridge = new Array(BINS).fill(null);
    for (const p of surfaceSamples(M(sacrum), .0012)) {
      const {th, rho, d} = polar(p); if (d < -.03 || d > .03 || rho < .02) continue;
      const k = Math.floor((th + Math.PI) / (2 * Math.PI) * BINS) % BINS, sc = d - rho / 2;
      if (!ridge[k] || sc > ridge[k].sc) ridge[k] = {p, rho, d, bone: sacrum, sc};
    }
    const brimPick = cells.map((col, k) => {
      const have = col.filter(Boolean); if (!have.length) return null;
      const min = Math.min(...have.map(c => c.rho));
      for (let l = LEVELS - 1; l >= 0; l--) if (col[l] && col[l].rho <= min + .004) return col[l].bone === sacrum && ridge[k] ? ridge[k] : col[l];
      return null;
    });
    // smooth the ring (radius and height as functions of the angle), then put it back on the nearest bone
    const ringIdx = brimPick.map((v, i) => v ? i : -1).filter(i => i >= 0);
    let ring = ringIdx.map(i => brimPick[i].p);
    ring = smoothLine([...ring, ...ring.slice(0, 3)], 1, 2).slice(0, ring.length);
    ring = ring.map(p => { let bestP = null, bd = Infinity, bone = null; for (const b of brimBones) { const q = U.onSurface(b, p, 0), d = len(sub(q, p)); if (d < bd) { bd = d; bestP = q; bone = b; } } return {p: bestP, bone}; });
    const closed = [...ring.map(v => v.p), ring[0].p];
    // height of the brim above the inlet plane at each angle around the pelvic axis: a point is above the brim (greater pelvis) or below it (lesser pelvis)
    const ringPolar = ring.map(v => polar(v.p)).sort((a, b) => a.th - b.th);
    const brimD = th => { const n = ringPolar.length; let i = ringPolar.findIndex(q => q.th > th); if (i < 0) i = 0; const a = ringPolar[(i - 1 + n) % n], b = ringPolar[i]; let span = b.th - a.th, t = th - a.th; if (span <= 0) span += 2 * Math.PI; if (t < 0) t += 2 * Math.PI; return a.d + (b.d - a.d) * Math.min(1, t / span); };
    const above = p => { const q = polar(p); return q.d - brimD(q.th); };
    // and the height of the brim around a vertical axis: the lesser pelvis also lies below it (the top of S1 behind the promontory is not)
    const hAng = p => Math.atan2(p[0], p[2] - IC[2]);
    const ringH = ring.map(v => ({th: hAng(v.p), d: v.p[1]})).sort((a, b) => a.th - b.th);
    const brimY = th => { const n = ringH.length; let i = ringH.findIndex(q => q.th > th); if (i < 0) i = 0; const a = ringH[(i - 1 + n) % n], b = ringH[i]; let span = b.th - a.th, t = th - a.th; if (span <= 0) span += 2 * Math.PI; if (t < 0) t += 2 * Math.PI; return a.d + (b.d - a.d) * Math.min(1, t / span); };
    const sBody = Math.max(.016, Math.abs(PR[0]) + .016);   // half-width of the body of S1
    const inwardH = p => unit([-p[0], 0, IC[2] - p[2]]);   // horizontally towards the midline axis of the pelvis
    // The inner walls of the pelvis: around a vertical axis through the middle of the pelvis, at each angle and height, the bone surface nearest the axis. A point lies on
    // the inner wall when it is within 4 mm of that surface; the outer faces of the bones and the top of S1 behind the promontory are farther out.
    const wallBones = sex === 'female' ? [...brimBones, coccyx] : brimBones, TB = 180, YS = .001, y0 = Math.min(...wallBones.map(b => M(b).lo[1])) - .01;
    const cyl = p => { const x = p[0], z = p[2] - IC[2]; return {th: Math.floor((Math.atan2(x, z) + Math.PI) / (2 * Math.PI) * TB) % TB, rho: Math.hypot(x, z), yb: Math.floor((p[1] - y0) / YS)}; };
    const innermost = new Map();
    for (const b of wallBones) for (const p of surfaceSamples(M(b), .0012)) { const c = cyl(p), key = c.th * 10000 + c.yb; if (!(innermost.get(key) <= c.rho)) innermost.set(key, c.rho); }
    // the tolerance grows where the surface slopes (its distance from the axis changes fast with height inside one cell)
    const innerWall = (p, n) => { const c = cyl(p); let m = Infinity; for (const dt of [-1, 0, 1]) { const v = innermost.get(((c.th + dt + TB) % TB) * 10000 + c.yb); if (v < m) m = v; } if (m === Infinity) return -.01;
      const tol = n ? .004 + YS * Math.min(6, Math.abs(n[1]) / Math.max(.15, Math.hypot(n[0], n[2]))) : .015; return tol - (c.rho - m); };
    // the arcuate line runs on the ilium from the sacro-iliac joint to the iliopubic eminence, the pecten pubis on to the pubic tubercle
    const brimOn = (S) => { const k = K[S.w]; return ring.filter(v => v.bone === k.hb).map(v => v.p); };
    for (const S of SIDES) {
      const k = K[S.w], line = brimOn(S).sort((a, b) => polar(a).th * S.sx - polar(b).th * S.sx);   // ordered from the front (symphysis) backwards
      const ord = line.slice().sort((a, b) => Math.abs(polar(a).th) - Math.abs(polar(b).th));
      k.brim = ord;
      const ie = ord.reduce((a, p) => len(sub(p, k.c)) < len(sub(a, k.c)) ? p : a);
      const iPT = ord.reduce((bi, p, i) => len(sub(p, k.PT)) < len(sub(ord[bi], k.PT)) ? i : bi, 0), iIE = ord.indexOf(ie);
      k.SIz = Math.max(...ord.filter(p => U.distTo(sacrum)(p) < .01).map(p => p[2]), -1); if (k.SIz < -.5) k.SIz = ord.reduce((a, p) => p[2] < a ? p[2] : a, 1);
      k.IE = ie; k.pecten = ord.slice(Math.min(iPT, iIE), Math.max(iPT, iIE) + 1); k.arcuate = ord.slice(iIE);
    }

    // ---------- marks
    const hipCard = (S, where, role, part = 'hip bone', zhPart = '髖骨') => card(part, zhPart, where, role);
    // per side
    for (const S of SIDES) {
      const k = K[S.w], hb = k.hb, parent = `${S.w} hip bone`, sx = S.sx, nm = n => `${S.w} ${n}`, zz = z => `${S.zh}${z}`;
      // polar frame around the obturator foramen, in the plane of the foramen: 0 towards the symphysis, positive upwards
      const [o1, o2raw] = frame(k.nO, sub(k.SC, k.O)), o2 = dot(o2raw, [0, 1, 0]) > 0 ? o2raw : mul(o2raw, -1);
      const ang = p => { const q = sub(p, k.O); return Math.atan2(dot(q, o2), dot(q, o1)) * 180 / Math.PI; };
      const aAc = ang(k.c), aIT = ang(k.IT), aMid = (0 + aIT) / 2;   // aIT is negative (below); the ischiopubic junction lies midway along the lower margin
      const sector = (lo, hi) => p => { const a = ang(p); return Math.min(a - lo, hi - a) * .0004; };   // 1° = 0.4 mm
      // the arc from angle `from` to `to` going upwards through ±180° (behind the foramen)
      const arc = (from, to) => p => { const span = (to - from + 360) % 360, a = (ang(p) - from + 360) % 360; return (a <= span ? Math.min(a, span - a) : -Math.min(a - span, 360 - a)) * .0004; };
      const notAcetabulum = p => len(sub(p, k.c)) - (k.r + .004);
      const pubicBody = ball(k.SC, .022), outsideBody = p => -pubicBody(p);
      const radial = rmax => p => rmax - len(sub(p, k.O));
      // pubis
      emit(sex, {name: nm('body of pubis'), zh: zz('恥骨體'), parent, geometry: patch([hb], all(pubicBody, radial(.06)), LIFT.part),
        card: hipCard(S, ['The medial, flattened part of the pubis that meets its fellow at the pubic symphysis; the pubic crest and tubercle lie on its upper border', '恥骨內側扁平的部分，於恥骨聯合與對側相接；上緣有恥骨脊與恥骨粗隆'], ['Origin of adductor longus, gracilis and adductor brevis; forms the anterior wall of the lesser pelvis', '內收長肌、股薄肌、內收短肌的起點；構成小骨盆前壁'], 'pubis', '恥骨')});
      emit(sex, {name: nm('superior pubic ramus'), zh: zz('上恥骨枝'), parent, geometry: patch([hb], all(sector(8, aAc - 12), outsideBody, notAcetabulum, radial(.045)), LIFT.part),
        card: hipCard(S, ['The upper branch of the pubis, running from the body of the pubis laterally to the acetabulum above the obturator foramen; its sharp upper edge is the pecten pubis', '恥骨的上支，由恥骨體向外到髖臼，位於閉孔上方；上緣銳利即恥骨梳'], ['Origin of pectineus; the obturator groove on its underside carries the obturator vessels and nerve', '恥骨肌起點；下面的閉孔溝有閉孔血管與神經通過'], 'pubis', '恥骨')});
      const infPubic = all(sector(aMid, -8), outsideBody, radial(.05)), ischRamus = all(sector(aIT + 10, aMid), radial(.05));
      emit(sex, {name: nm('inferior pubic ramus'), zh: zz('下恥骨枝'), parent, geometry: patch([hb], infPubic, LIFT.part),
        card: hipCard(S, ['The lower branch of the pubis, running down and back from the body of the pubis to join the ramus of the ischium below the obturator foramen', '恥骨的下支，由恥骨體向後下與坐骨枝相接，位於閉孔下方'], ['With the ramus of the ischium forms the ischiopubic ramus and the side of the pubic arch; attachment of the perineal membrane and crura of the penis or clitoris', '與坐骨枝合成坐骨恥骨支、恥骨弓的側緣；會陰膜與陰莖腳／陰蒂腳附著'], 'pubis', '恥骨')});
      emit(sex, {name: nm('ramus of ischium'), zh: zz('坐骨枝'), parent, geometry: patch([hb], ischRamus, LIFT.part),
        card: hipCard(S, ['The thin bar of the ischium running forwards from the ischial tuberosity to join the inferior pubic ramus', '坐骨由坐骨粗隆向前延伸、與下恥骨枝相接的細骨條'], ['Part of the ischiopubic ramus; origin of adductor magnus and attachment of the perineal membrane', '坐骨恥骨支的一部分；內收大肌起點與會陰膜附著'], 'ischium', '坐骨')});
      emit(sex, {name: nm('ischiopubic ramus'), zh: zz('坐骨恥骨支'), parent, geometry: patch([hb], (p, n, b) => Math.max(infPubic(p, n, b), ischRamus(p, n, b)), LIFT.band),
        card: hipCard(S, ['The bar of bone below the obturator foramen formed by the inferior pubic ramus and the ramus of the ischium', '閉孔下方由下恥骨枝與坐骨枝合成的骨條'], ['Forms the side of the pubic arch and of the urogenital triangle; attachment of the perineal membrane, ischiocavernosus and the crura', '構成恥骨弓與泌尿生殖三角的側緣；會陰膜、坐骨海綿體肌與海綿體腳附著'])});
      emit(sex, {name: nm('body of ischium'), zh: zz('坐骨體'), parent, geometry: patch([hb], all(arc(aAc + 15, aIT + 10), notAcetabulum, p => k.c[1] + .028 - p[1], radial(.062)), LIFT.part),
        card: hipCard(S, ['The thick part of the ischium behind and below the acetabulum, forming its posterior part and carrying the ischial spine', '坐骨在髖臼後下方的厚實部分，構成髖臼後部並帶有坐骨棘'], ['Origin of the gemelli and part of obturator internus; borders the greater and lesser sciatic notches', '孖肌與部分閉孔內肌的起點；界定坐骨大、小切跡'], 'ischium', '坐骨')});
      // foramen, canal, acetabulum
      const rim = p => .003 - k.PO.holeDistance(k.hole, p, .006);
      // the margin of the foramen as a line: the edge of the hole on the face of the bone seen along the foramen
      // the margin all round: seen along the foramen, per 4° around the centre of the hole, the bone point nearest that centre (the inner edge of the rim, front or
      // back face alike), smoothed into a closed line (the edge seen on the front face alone gave only the lower half: the upper margin, under the obturator groove,
      // faces away from that view)
      const hc = [k.hole.cx, k.hole.cy], rimBins = new Array(90).fill(null);
      for (const p of surfaceSamples(M(hb), .001)) {
        if (k.PO.holeDistance(k.hole, p, .008) > .004) continue;
        const [x, y] = k.PO.toCell(p), dx = x - hc[0], dy = y - hc[1], r2 = dx * dx + dy * dy, bin = Math.floor((Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI) * 90) % 90;
        if (!rimBins[bin] || r2 < rimBins[bin].r2) rimBins[bin] = {p, r2};
      }
      const rimLine = rimBins.filter(Boolean).map(v => v.p);
      const rimSmooth = smoothLine([...rimLine.slice(-3), ...rimLine, ...rimLine.slice(0, 3)], 1, 2).slice(3, 3 + rimLine.length).map(p => U.onSurface(hb, p, 0));
      // a 2.2 mm tube round that line takes the edge of the hole on both faces too, so the margin is seen from in front and from behind (on the inner wall alone it
      // was hidden in the views of the hip bone)
      k.rim = rimSmooth; k.ang = ang;
      const margin = near([...rimSmooth, rimSmooth[0]], .0022);
      emit(sex, {name: nm('obturator foramen'), zh: zz('閉孔'), parent, geometry: patch([hb], margin, LIFT.rim, THIN),
        card: hipCard(S, ['The large opening of the hip bone between the pubis and the ischium, below the acetabulum; the coloured band is its bony margin', '髖骨上恥骨與坐骨之間、髖臼下方的大孔；著色帶為其骨緣'], ['Closed by the obturator membrane except at the obturator canal; obturator internus and externus arise around it', '除閉孔管外由閉孔膜封閉；閉孔內、外肌起於其周圍'])});
      emit(sex, {name: nm('obturator canal'), zh: zz('閉孔管'), parent, geometry: patch([hb], all(margin, sector(55, 125), ball(add(k.O, mul(o2, .015)), .03)), LIFT.band, THIN),
        card: hipCard(S, ['The gap at the top of the obturator foramen, under the obturator groove of the superior pubic ramus, left open by the obturator membrane', '閉孔頂部、上恥骨枝閉孔溝下方、閉孔膜未封閉的通道'], ['Transmits the obturator artery, vein and nerve from the pelvis to the thigh', '閉孔動脈、靜脈與神經由此從骨盆進入大腿'])});
      emit(sex, {name: nm('acetabulum'), zh: zz('髖臼'), parent, geometry: patch([hb], all(p => .004 - Math.abs(len(sub(p, k.c)) - k.r), facing(p => unit(sub(k.c, p)), .35), ball(k.c, k.r + .012)), LIFT.wall),
        card: hipCard(S, ['The cup-shaped socket on the lateral side of the hip bone, formed by the ilium, ischium and pubis', '髖骨外側的杯狀窩，由髂骨、坐骨與恥骨共同構成'], ['Articulates with the head of the femur at the hip joint; the acetabular notch below is bridged by the transverse acetabular ligament', '與股骨頭構成髖關節；下方的髖臼切跡由髖臼橫韌帶跨越'])});
      // lines on the brim
      emit(sex, {name: nm('arcuate line'), zh: zz('弓狀線'), parent, geometry: patch([hb], near(k.arcuate, W), LIFT.line, THIN),
        card: hipCard(S, ['The rounded ridge on the inner surface of the ilium from the sacro-iliac joint to the iliopubic eminence, between the iliac fossa above and the lesser pelvis below', '髂骨內面由薦髂關節到髂恥隆凸的圓鈍骨嵴，分隔上方的髂窩與下方的小骨盆'], ['Part of the pelvic brim (linea terminalis)', '骨盆邊緣（界線）的一部分'], 'ilium', '髂骨')});
      emit(sex, {name: nm('pectineal line'), zh: zz('恥骨線'), parent, geometry: patch([hb], near(k.pecten, W), LIFT.line, THIN),
        card: hipCard(S, ['The sharp upper edge of the superior pubic ramus from the iliopubic eminence to the pubic tubercle; also called the pecten pubis (恥骨梳線)', '上恥骨枝由髂恥隆凸到恥骨粗隆的銳利上緣；又稱恥骨梳線（pecten pubis）'], ['Part of the pelvic brim; attachment of the pectineal (Cooper) ligament, the lacunar ligament and pectineus', '骨盆邊緣的一部分；恥骨梳韌帶（Cooper 韌帶）、腔隙韌帶與恥骨肌附著'], 'pubis', '恥骨')});
      const crest = [k.PT, ...[.25, .5, .75].map(t => { const q = add(k.PT, mul(sub(k.ST, k.PT), t)); return U.extreme(hb, [0, 1, .2], {x: [Math.min(q[0], q[0]) - .002, q[0] + .002].sort((a, b) => a - b)}); }), k.ST];
      emit(sex, {name: nm('pubic crest'), zh: zz('恥骨脊'), parent, geometry: patch([hb], near(crest, W), LIFT.line, THIN),
        card: hipCard(S, ['The thickened upper border of the body of the pubis, from the pubic tubercle to the symphysis', '恥骨體增厚的上緣，由恥骨粗隆到恥骨聯合'], ['Origin of rectus abdominis and pyramidalis; the conjoint tendon inserts nearby', '腹直肌與錐狀肌的起點；聯合腱附著於附近'], 'pubis', '恥骨')});
      emit(sex, {name: nm('iliopubic eminence'), zh: zz('髂恥隆凸'), parent, geometry: patch([hb], ball(k.IE, .006), LIFT.point),
        card: hipCard(S, ['A low swelling on the pelvic brim above the acetabulum, where the ilium and the pubis meet', '骨盆邊緣上、髖臼上方的低平隆起，為髂骨與恥骨癒合處'], ['Marks the junction of the arcuate line and the pecten pubis; psoas major and the femoral vessels pass in front of it', '弓狀線與恥骨梳的交界；腰大肌與股血管經其前方'])});
      emit(sex, {name: nm('anterior superior iliac spine'), zh: zz('前上髂棘'), parent, geometry: patch([hb], ball(k.ASIS, .007), LIFT.point),
        card: hipCard(S, ['The anterior end of the iliac crest, easily felt at the front of the hip', '髂脊的前端，於髖前方易摸到'], ['Attachment of the inguinal ligament and sartorius; a landmark for McBurney point and for measuring leg length', '腹股溝韌帶與縫匠肌附著；McBurney 點與量度下肢長度的標誌'], 'ilium', '髂骨')});
      const tub = extremeOf(k.pts, unit([sx, .35, .1]), p => p[1] > k.top - .025 && p[2] > k.ASIS[2] - .075 && p[2] < k.ASIS[2] - .03);
      emit(sex, {name: nm('tubercle of iliac crest'), zh: zz('髂脊結節'), parent, geometry: patch([hb], ball(tub, .007), LIFT.point),
        card: hipCard(S, ['A prominence on the outer lip of the iliac crest about 5 cm behind the anterior superior iliac spine', '髂脊外唇上、前上髂棘後方約 5 公分的隆起'], ['The highest point of the crest seen from the front; the transtubercular plane through both tubercles lies at L5', '前面觀髂脊的最高點；通過兩側結節的結節間平面約在 L5'], 'ilium', '髂骨')});
      // sciatic notches: concave stretches of the posterior border, seen from the side
      const zAt = k.PB.zAt, yS = k.ISP[1], piis = k.PB.piis[1];
      const border = (y0, y1, w) => near(k.PB.line(y0, y1), w);
      k.gsn = [yS, piis]; k.lsn = [k.IT[1] + .01, yS];
      emit(sex, {name: nm('greater sciatic notch'), zh: zz('大坐骨切跡'), parent, geometry: patch([hb], border(yS + .002, piis, W), LIFT.rim, THIN),
        card: hipCard(S, ['The deep notch of the posterior border of the hip bone between the posterior inferior iliac spine and the ischial spine', '髖骨後緣在髂後下棘與坐骨棘之間的深切跡'], ['Made into the greater sciatic foramen by the sacrospinous and sacrotuberous ligaments', '由薦棘韌帶與薦粗隆韌帶圍成坐骨大孔'])});
      emit(sex, {name: nm('greater sciatic foramen'), zh: zz('坐骨大孔'), parent, hosts: [parent, 'Sacrum'], geometry: patch([hb, sacrum], (p, n, b) => b === sacrum ? Math.min(p[1] - yS, piis - p[1], p[0] * sx, .0009 - (sacrumWidth(p[1], sx) - Math.abs(p[0]))) : border(yS - .004, piis, W)(p), LIFT.band, THIN),
        card: hipCard(S, ['The opening bounded by the greater sciatic notch, the sacrospinous ligament and the sacrotuberous ligament (the ligaments are not modelled; the coloured bands are the bony margins on the hip bone and the sacrum)', '由大坐骨切跡、薦棘韌帶與薦粗隆韌帶圍成的孔（韌帶未建模；著色為髖骨與薦骨上的骨緣）'], ['Piriformis passes through it, with the superior and inferior gluteal vessels and nerves, the sciatic nerve, the pudendal nerve and internal pudendal vessels', '梨狀肌通過，並有臀上、臀下血管神經、坐骨神經、陰部神經與陰部內血管'])});
      emit(sex, {name: nm('lesser sciatic notch'), zh: zz('小坐骨切跡'), parent, geometry: patch([hb], border(k.IT[1] + .008, yS - .002, W), LIFT.rim, THIN),
        card: hipCard(S, ['The smaller notch of the posterior border of the ischium between the ischial spine and the ischial tuberosity', '坐骨後緣在坐骨棘與坐骨粗隆之間的較小切跡'], ['Made into the lesser sciatic foramen by the sacrospinous and sacrotuberous ligaments; the tendon of obturator internus turns over it', '由薦棘韌帶與薦粗隆韌帶圍成坐骨小孔；閉孔內肌腱在此轉折'], 'ischium', '坐骨')});
      emit(sex, {name: nm('lesser sciatic foramen'), zh: zz('坐骨小孔'), parent, geometry: patch([hb], border(k.IT[1] + .004, yS + .004, W), LIFT.band, THIN),
        card: hipCard(S, ['The opening bounded by the lesser sciatic notch, the sacrospinous and the sacrotuberous ligaments (the ligaments are not modelled; the coloured band is the bony margin)', '由小坐骨切跡、薦棘韌帶與薦粗隆韌帶圍成的孔（韌帶未建模；著色為骨緣）'], ['Transmits the tendon of obturator internus, its nerve, and the pudendal nerve and internal pudendal vessels on their way into the perineum', '閉孔內肌腱及其神經，以及進入會陰的陰部神經與陰部內血管通過'], 'ischium', '坐骨')});
      // walls of the greater and lesser pelvis on this hip bone
      // the iliac fossa: the inner surface of the iliac wing above the brim, facing medially and upwards, below the crest, in front of the auricular surface (kept off the sacrum)
      k.iliacFossa = all(p => above(p) - .002, facing(() => unit([-sx, .7, .15]), 0), p => k.top - .010 - p[1], p => U.distTo(sacrum)(p) - .008, p => p[2] - (k.SIz + .004), p => p[1] - k.IE[1]);
    }

    // ---------- marks across bones
    const both = [L.hb, R.hb];
    emit(sex, {name: 'Pubic symphysis', zh: '恥骨聯合', parent: 'Left hip bone', hosts: ['Left hip bone', 'Right hip bone'],
      geometry: patch(both, (p, n, b) => { const k = b === L.hb ? L : R; return Math.min(.0012 - (Math.abs(p[0]) - Math.abs(k.SC[0])), .024 - len(sub(p, k.SC))); }, LIFT.wall, THIN),
      card: card('pubic bones', '兩側恥骨', ['The joint between the symphyseal surfaces of the two pubic bodies in the midline, joined by a fibrocartilaginous disc (the disc is not modelled; the coloured surfaces are the joint faces)', '兩側恥骨體聯合面在中線相接的關節，以纖維軟骨盤相連（軟骨盤未建模；著色為關節面）'], ['A secondary cartilaginous joint; its upper border is part of the pelvic brim and its lower border the apex of the pubic arch', '次級軟骨關節；上緣屬骨盆邊緣，下緣為恥骨弓頂'])});
    // pubic arch and outlet: inferior border of the ischiopubic rami, from the symphysis to the tuberosity
    for (const k of [L, R]) {
      const pts = [];
      for (let i = 0; i <= 16; i++) { const t = i / 16, q = add(k.SB, mul(sub(k.IT, k.SB), t)), e = unit(sub(k.IT, k.SB)), away = unit(sub(sub(q, k.O), mul(e, dot(sub(q, k.O), e))));
        pts.push(extremeOf(k.pts.concat(k.H.tris.map(x => x.mid)), away, p => Math.abs(dot(sub(p, q), e)) < .004)); }
      k.lower = smoothLine(pts, 1, 1).map(p => U.onSurface(k.hb, p, 0));
    }
    const arch = (p, n, b) => { const k = b === L.hb ? L : R; const n0 = Math.ceil(k.lower.length * .75); return W - polylineDistance(k.lower.slice(0, n0), p); };
    emit(sex, {name: 'Pubic arch', zh: '恥骨弓', parent: 'Left hip bone', hosts: ['Left hip bone', 'Right hip bone'], geometry: patch(both, arch, LIFT.line, THIN),
      card: card('pubic bones', '兩側恥骨', ['The arch formed by the ischiopubic rami of both sides meeting at the lower border of the pubic symphysis', '兩側坐骨恥骨支在恥骨聯合下緣會合形成的弓'], ['Its angle (the subpubic angle) is wider in the female pelvis; the urogenital triangle lies beneath it', '其角度（恥骨下角）女性較寬；泌尿生殖三角位於其下'])});
    emit(sex, {name: 'Subpubic angle', zh: '恥骨下角', parent: 'Left hip bone', hosts: ['Left hip bone', 'Right hip bone'],
      geometry: patch(both, (p, n, b) => { const k = b === L.hb ? L : R; return Math.min(.004 - polylineDistance(k.lower.slice(0, 6), p), .03 - len(sub(p, k.SB))); }, LIFT.point),
      card: card('pubic bones', '兩側恥骨', ['The angle between the two inferior pubic rami below the pubic symphysis, at the apex of the pubic arch', '恥骨聯合下方、兩側下恥骨枝之間的角，即恥骨弓頂'], ['About 50 to 60° in the male and 80 to 85° or more in the female pelvis: a classic sex difference', '男性約 50–60°，女性約 80–85° 或更大：典型的性別差異'])});
    const tip = sex === 'female' ? extremeOf(pointsOf(M(coccyx)), unit([0, -1, .4])) : extremeOf(sPts, unit([0, -1, .4]));
    emit(sex, {name: 'Pelvic outlet', zh: '骨盆出口', parent: 'Left hip bone', hosts: ['Left hip bone', 'Right hip bone', sex === 'female' ? 'Coccyx' : 'Sacrum'],
      geometry: patch([...both, coccyx], (p, n, b) => b === coccyx && !both.includes(b) ? .006 - len(sub(p, tip)) : (() => { const k = b === L.hb ? L : R; return Math.max(W - polylineDistance(k.lower, p), .005 - len(sub(p, k.IT))); })(), LIFT.rim, THIN),
      card: card('pelvis', '骨盆', ['The lower opening of the lesser pelvis, diamond-shaped: the pubic arch in front, the ischial tuberosities at the sides and the tip of the coccyx behind, with the sacrotuberous ligaments (not modelled) between them', '小骨盆的下口，呈菱形：前為恥骨弓，兩側為坐骨粗隆，後為尾骨尖，其間為薦粗隆韌帶（未建模）'], ['Closed by the pelvic floor and the perineum; its diameters matter in childbirth', '由骨盆底與會陰封閉；其徑線與分娩相關'])});
    // brim and inlet: the ring on all three bones
    const ringField = r => p => r - polylineDistance(closed, p);
    // on the sacrum the brim is the sharp anterior edge of the ala and the promontory: a 1.5 mm line on the edge is hardly seen from above, so there the line also
    // takes the upward-facing side of the edge, up to 2 mm from it
    const brimLine = (p, n, b) => { const d = polylineDistance(closed, p); return Math.max(W - d, b === sacrum && n && dot(n, inlet.n) > .3 ? .002 - d : -1); };
    const hostsAll = ['Sacrum', 'Left hip bone', 'Right hip bone'];
    emit(sex, {name: 'Pelvic brim', zh: '骨盆邊緣', parent: 'Sacrum', hosts: hostsAll, geometry: patch(brimBones, brimLine, LIFT.line, THIN),
      card: card('sacrum and hip bones', '薦骨與兩側髖骨', ['The ring of bone dividing the greater from the lesser pelvis (linea terminalis): sacral promontory, anterior margin of the alae of the sacrum, arcuate lines, pecten pubis, pubic crests and the upper border of the symphysis', '分隔大、小骨盆的骨環（界線）：薦骨岬、薦骨翼前緣、弓狀線、恥骨梳、恥骨脊與恥骨聯合上緣'], ['Bounds the pelvic inlet', '圍成骨盆入口'])});
    emit(sex, {name: 'Pelvic inlet', zh: '骨盆入口', parent: 'Sacrum', hosts: hostsAll, geometry: patch(brimBones, all(ringField(.0022), p => .0005 - above(p)), LIFT.band, THIN),
      card: card('sacrum and hip bones', '薦骨與兩側髖骨', ['The upper opening of the lesser pelvis, bounded all round by the pelvic brim (coloured here as the bony margin that encircles it)', '小骨盆的上口，四周由骨盆邊緣圍成（此處以環繞的骨緣著色）'], ['Its shape (heart-shaped in the male, oval and wider in the female) and diameters matter in childbirth; the head of the fetus engages here', '形狀（男性心形，女性橢圓較寬）與徑線和分娩相關；胎頭於此入盆'])});
    // greater and lesser pelvis
    const greater = (p, n, b) => b === sacrum ? Math.min(above(p) - .001, n ? (dot(n, [0, 1, 0]) - .3) * .01 : .01, Math.abs(p[0]) - sBody, p[2] - (PR[2] - .045)) : Math.min((b === L.hb ? L : R).iliacFossa(p, n, b), .01);
    emit(sex, {name: 'Greater pelvis', zh: '大骨盆（假骨盆）', parent: 'Sacrum', hosts: hostsAll, geometry: patch(brimBones, greater, LIFT.area),
      card: card('sacrum and hip bones', '薦骨與兩側髖骨', ['The part of the pelvis above the pelvic brim, between the iliac fossae (also called the false pelvis); it belongs to the abdominal cavity', '骨盆邊緣以上、兩側髂窩之間的部分（又稱假骨盆）；屬腹腔的一部分'], ['Holds the lower abdominal viscera (ileum, sigmoid colon); iliacus lines its walls', '容納下腹部臟器（迴腸、乙狀結腸）；髂肌襯於其壁'])});
    const lesser = (p, n, b) => Math.min(-above(p) - .001, brimY(hAng(p)) + .002 - p[1], innerWall(p, n), n ? (dot(n, inwardH(p)) - .1) * .01 : .01, b === sacrum && n ? (dot(n, unit([0, -.3, 1])) - .1) * .01 : .01);
    emit(sex, {name: 'Lesser pelvis', zh: '小骨盆（真骨盆）', parent: 'Sacrum', hosts: sex === 'female' ? [...hostsAll, 'Coccyx'] : hostsAll, geometry: patch(sex === 'female' ? [...brimBones, coccyx] : brimBones, lesser, LIFT.area),
      card: card('sacrum, coccyx and hip bones', '薦骨、尾骨與兩側髖骨', ['The part of the pelvis below the pelvic brim, between the inlet and the outlet (also called the true pelvis); the coloured surfaces are its bony walls', '骨盆邊緣以下、入口與出口之間的部分（又稱真骨盆）；著色為其骨性壁'], ['Contains the pelvic viscera (bladder, rectum, internal genital organs); its shape matters in childbirth', '容納盆腔臟器（膀胱、直腸、內生殖器）；其形狀與分娩相關'])});
    // walls of the lesser pelvis
    const anteroinferior = (p, n, b) => { const k = b === L.hb ? L : R; return Math.min(lesser(p, n, b), .03 - len(sub(p, k.SC)) + .006, .01); };
    emit(sex, {name: 'Anteroinferior pelvic wall', zh: '骨盆前下壁', parent: 'Left hip bone', hosts: ['Left hip bone', 'Right hip bone'], geometry: patch(both, anteroinferior, LIFT.wall),
      card: card('pubic bones', '兩側恥骨', ['The front of the lesser pelvis: the bodies and rami of the pubic bones and the pubic symphysis (inner surfaces)', '小骨盆的前壁：兩側恥骨體、恥骨枝與恥骨聯合（內面）'], ['The bladder rests against it; it bears much of the weight of the bladder', '膀胱靠於其上，承托膀胱的重量'])});
    const lateralWall = (p, n, b) => { const k = b === L.hb ? L : R; return Math.min(lesser(p, n, b), len(sub(p, k.SC)) - .036, p[2] - (k.ISP[2] - .004), .01); };
    emit(sex, {name: 'Lateral pelvic wall', zh: '骨盆外側壁', parent: 'Left hip bone', hosts: ['Left hip bone', 'Right hip bone'], geometry: patch(both, lateralWall, LIFT.wall),
      card: card('hip bones', '兩側髖骨', ['The side of the lesser pelvis: the inner surface of the hip bone below the brim around the obturator foramen (the obturator membrane and obturator internus that cover it are not coloured)', '小骨盆的側壁：骨盆邊緣以下、閉孔周圍的髖骨內面（覆蓋其上的閉孔膜與閉孔內肌未著色）'], ['The obturator nerve and vessels run along it to the obturator canal; the ureter and internal iliac vessels lie against it', '閉孔神經與血管沿其走向閉孔管；輸尿管與髂內血管貼於其上'])});
    const posterolateral = (p, n, b) => b === sacrum || b === coccyx ? lesser(p, n, b) : (() => { const k = b === L.hb ? L : R; return Math.min(lesser(p, n, b), (k.ISP[2] + .004) - p[2], .01); })();
    emit(sex, {name: 'Posterolateral pelvic wall', zh: '骨盆後外側壁（頂）', parent: 'Sacrum', hosts: sex === 'female' ? [...hostsAll, 'Coccyx'] : hostsAll, geometry: patch(sex === 'female' ? [...brimBones, coccyx] : brimBones, posterolateral, LIFT.wall),
      card: card('sacrum, coccyx and hip bones', '薦骨、尾骨與兩側髖骨', ['The back of the lesser pelvis and its roof: the pelvic surface of the sacrum and coccyx and the adjoining ilium at the sacro-iliac joint (piriformis and coccygeus that cover it are not coloured)', '小骨盆的後壁與頂：薦骨與尾骨的盆面及薦髂關節旁的髂骨（覆蓋其上的梨狀肌與尾骨肌未著色）'], ['The sacral plexus lies on piriformis against this wall', '薦神經叢位於此壁前方的梨狀肌上'])});
    // iliac fossa per side (abdomen list); sacral marks
    for (const S of SIDES) {
      const k = K[S.w];
      emit(sex, {name: `${S.w} iliac fossa`, zh: `${S.zh}髂窩`, parent: `${S.w} hip bone`, geometry: patch([k.hb], k.iliacFossa, LIFT.wall),
        card: card('ilium', '髂骨', ['The large smooth concavity of the inner surface of the ilium above the arcuate line', '髂骨內面、弓狀線以上的大而光滑的凹面'], ['Origin of iliacus; forms the side wall of the greater pelvis', '髂肌起點；構成大骨盆側壁'])});
      // sacro-iliac joint: the faces of the sacrum and the ilium that meet
      const sideSac = p => p[0] * S.sx > 0;
      emit(sex, {name: `${S.w} sacro-iliac joint`, zh: `${S.zh}薦髂關節`, parent: 'Sacrum', hosts: ['Sacrum', `${S.w} hip bone`],
        geometry: patch([sacrum, k.hb], (p, n, b) => { if (b === sacrum && !sideSac(p)) return -.01; const other = b === sacrum ? k.hb : sacrum; return .0015 - U.distTo(other)(p); }, LIFT.wall, THIN),
        card: card('sacrum and ilium', '薦骨與髂骨', ['The joint between the auricular surfaces of the sacrum and the ilium; the coloured faces are where the two bones meet', '薦骨與髂骨耳狀面之間的關節；著色為兩骨相接的關節面'], ['A synovial joint in front and a strong syndesmosis behind (interosseous sacro-iliac ligament); transfers the weight of the trunk to the hip bones', '前部為滑膜關節、後部為強韌的韌帶聯合（骨間薦髂韌帶）；將軀幹重量傳至髖骨'])});
    }
    // sacrum
    const sCard = (where, role) => card('sacrum', '薦骨', where, role);
    emit(sex, {name: 'Sacral promontory', zh: '薦骨岬', parent: 'Sacrum', geometry: patch([sacrum], ball(PR, .007), LIFT.point),
      card: sCard(['The projecting anterior edge of the body of the first sacral vertebra', '第一薦椎椎體突出的前上緣'], ['The posterior point of the pelvic inlet; the obstetric conjugate is measured from it to the symphysis', '骨盆入口的後點；產科結合徑由此量至恥骨聯合'])});
    emit(sex, {name: 'Ala of sacrum', zh: '薦骨翼', parent: 'Sacrum', geometry: patch([sacrum], (p, n) => Math.min(Math.abs(p[0]) - sBody, p[1] - (PR[1] - .02), p[2] - (PR[2] - .045), n ? (dot(n, [0, 1, .3]) / 1.04 - .45) * .01 : .01), LIFT.wall),
      card: sCard(['The wing-like upper surface of the lateral part of the sacrum on each side of the body of S1', '第一薦椎椎體兩側、薦骨外側部翼狀的上面'], ['Psoas major, the lumbosacral trunk and the obturator nerve cross it; its anterior margin is part of the pelvic brim', '腰大肌、腰薦幹與閉孔神經越過其上；前緣屬骨盆邊緣'])});
    // sacral foramina: pits of the front and the back surface of the sacrum (a hole seen through, or a cell more than 3 mm deeper than the surface around it)
    const pits = (dir) => {
      const P = projection([Sa], dir, [0, 1, 0], .0005), W = P.W, Hh = P.H, depth = new Float32Array(W * Hh);
      for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) depth[y * W + x] = P.depthAt(x, y)[0];
      const isHole = new Uint8Array(W * Hh); for (let i = 0; i < W * Hh; i++) isHole[i] = P.lab[i] > 0 ? 1 : 0;
      const R = 12, pit = new Uint8Array(W * Hh);
      for (let y = R; y < Hh - R; y++) for (let x = R; x < W - R; x++) {
        const k0 = y * W + x; if (isHole[k0]) { pit[k0] = 1; continue; } const d0 = depth[k0]; if (!isFinite(d0)) continue;
        let s = 0, c = 0; for (let a = 0; a < 16; a++) { const X = x + Math.round(R * Math.cos(a * Math.PI / 8)), Y = y + Math.round(R * Math.sin(a * Math.PI / 8)), d = depth[Y * W + X]; if (isFinite(d)) { s += d; c++; } }
        if (c >= 12 && d0 - s / c > .003) pit[k0] = 1;
      }
      return {P, pit};
    };
    const foramina = dir => {
      const {P, pit} = pits(dir);
      // seen: the point is on the surface that faces this side (within 4 mm of the first surface met along the view), not on the far side of the bone
      return {P, pit, seen: p => { const [x, y] = P.toCell(p); if (x < 0 || y < 0 || x >= P.W || y >= P.H) return false; return -dot(p, P.f) - P.depthAt(x, y)[0] < .004; }, has: p => { const [x, y] = P.toCell(p); const R = Math.ceil(.002 / P.res); for (let Y = Math.max(0, Math.floor(y) - R); Y <= Math.min(P.H - 1, Math.floor(y) + R); Y++) for (let X = Math.max(0, Math.floor(x) - R); X <= Math.min(P.W - 1, Math.floor(x) + R); X++) if (pit[Y * P.W + X]) return true; return false; }};
    };
    const tipY = sex === 'female' ? Sa.lo[1] : Sa.lo[1] + .035;   // the male sacrum mesh carries the coccyx below
    const front = foramina([0, -.25, 1]), back = foramina([0, .2, -1]);
    const lateralCols = (p, lo, hi) => Math.min(Math.abs(p[0]) - lo, hi - Math.abs(p[0]));
    emit(sex, {name: 'Anterior sacral foramina', zh: '前薦孔', parent: 'Sacrum', geometry: patch([sacrum], (p, n) => Math.min(front.has(p) && front.seen(p) ? .002 : -.002, lateralCols(p, .008, .042), p[1] - tipY - .004, PR[1] - .012 - p[1], n ? (dot(n, [0, -.25, 1]) + .2) * .01 : .01), LIFT.rim),
      card: sCard(['Four pairs of openings on the pelvic surface of the sacrum, lateral to the fused vertebral bodies', '薦骨盆面、癒合椎體外側的四對孔'], ['Transmit the anterior rami of the first four sacral spinal nerves (to the sacral plexus) and the lateral sacral vessels', '第一至第四薦神經前支（至薦神經叢）與薦外側血管通過'])});
    emit(sex, {name: 'Posterior sacral foramina', zh: '後薦孔', parent: 'Sacrum', geometry: patch([sacrum], (p, n) => Math.min(back.has(p) && back.seen(p) ? .002 : -.002, lateralCols(p, .010, .036), p[1] - tipY - .004, sTop - .015 - p[1], n ? (dot(n, [0, .2, -1]) + .2) * .01 : .01), LIFT.rim),
      card: sCard(['Four pairs of openings on the dorsal surface of the sacrum, between the intermediate and lateral sacral crests', '薦骨背面、中間薦嵴與外側薦嵴之間的四對孔'], ['Transmit the posterior rami of the sacral spinal nerves', '薦神經後支通過'])});
    // sacral hiatus and horns: the open lower end of the sacral canal at the back
    const hiat = (p, n) => Math.min(back.has(p) && back.seen(p) ? .002 : -.002, .008 - Math.abs(p[0]), p[1] - tipY + .002, tipY + .032 - p[1]);
    const hp = sPts.filter(p => Math.abs(p[0]) < .006 && p[1] > tipY && p[1] < tipY + .03), hb0 = hp.length ? extremeOf(hp, [0, -1, 0]) : [0, tipY, Sa.lo[2]];
    emit(sex, {name: 'Sacral hiatus', zh: '薦骨裂孔', parent: 'Sacrum', geometry: patch([sacrum], (p, n) => Math.max(hiat(p, n), Math.min(.007 - len(sub(p, add(hb0, [0, .01, 0]))), back.seen(p) ? .01 : -.01)), LIFT.rim),
      card: sCard(['The opening at the lower end of the sacral canal on the back of the sacrum, where the laminae of S5 (and often S4) fail to meet', '薦骨背面、薦管下端的開口，因 S5（常連 S4）椎板未癒合而成'], ['Entry for caudal epidural anaesthesia; the sacral horns on either side guide the needle', '尾端硬膜外麻醉的入口；兩側薦骨角為進針標誌'])});
    const horns = [-1, 1].map(s => extremeOf(sPts, unit([0, -.3, -1]), p => p[0] * s > .004 && p[0] * s < .016 && p[1] > tipY - .002 && p[1] < tipY + .02));
    emit(sex, {name: 'Sacral horns', zh: '薦骨角', parent: 'Sacrum', geometry: patch([sacrum], p => Math.max(...horns.filter(Boolean).map(h => .0045 - len(sub(p, h)))), LIFT.point),
      card: sCard(['The two small projections at the lower end of the back of the sacrum on either side of the sacral hiatus (sacral cornua), the remains of the inferior articular processes of S5', '薦骨背面下端、薦骨裂孔兩側的兩個小突起（薦骨角），為 S5 下關節突的遺跡'], ['Articulate with the coccygeal horns; palpable guides to the sacral hiatus', '與尾骨角相接；可摸到，用以定位薦骨裂孔'])});
    emit(sex, {name: 'Tip of coccyx', zh: '尾骨尖端', parent: sex === 'female' ? 'Coccyx' : 'Sacrum', geometry: patch([coccyx], ball(tip, .005), LIFT.point),
      card: card(sex === 'female' ? 'coccyx' : 'coccyx (part of the sacrum mesh in this model)', '尾骨', ['The lowest point of the coccyx', '尾骨的最下端'], ['The posterior point of the pelvic outlet; attachment of the anococcygeal body and external anal sphincter', '骨盆出口的後點；肛尾體與肛門外括約肌附著'])});
    // ---------- bony landmarks of the exam list (RS-P; 使用者 2026-12-12 via 總管: coloured on the bone surface, no free-standing models). They go to their own list
    // (`extra`, exported as pelvisBoneLandmarks and built after every other structure, so earlier ids stay).
    {
      const dirF = d => () => unit(d), sCard = (where, role) => card('sacrum', '薦骨', where, role);
      const at = (list, f) => { let s = [0, 0, 0], c = 0; for (const p of list) if (f(p)) { s = add(s, p); c++; } return c ? mul(s, 1 / c) : null; };
      // a line drawn on the surface that faces `out`, through the points where rays along -out from the given points (moved 15 cm outwards) first meet the bone
      const onFace = (bone, pts, outDir) => pts.map(q => U.rayHit(bone, add(q, mul(unit(outDir), .15)), mul(outDir, -1))?.point).filter(Boolean);
      const lerpN = (a, b, n, bulge = [0, 0, 0]) => Array.from({length: n + 1}, (_, i) => { const t = i / n; return add(add(a, mul(sub(b, a), t)), mul(bulge, Math.sin(Math.PI * t))); });
      const toSac = U.distTo(sacrum), aurS = {};
      // the atlas hip bone and sacrum touch only in places (the gap across the sacro-iliac joint is 0 to 19 mm): the auricular surfaces are the facing parts within
      // 7 mm of the other bone, the tuberosities the rough parts behind and above them, 9 to 18 mm away (distances are measured only up to 20 mm)
      const AUR = .007, TUB = [.009, .018];
      for (const S of SIDES) {
        const k = K[S.w], hb = k.hb, sx = S.sx, parent = `${S.w} hip bone`, nm = n => `${S.w} ${n}`, zz = z => `${S.zh}${z}`, toHip = U.distTo(hb);
        const hc = (where, role) => card('hip bone', '髖骨', where, role), outer = facing(dirF([sx, 0, 0]), -.3);
        // the auricular surfaces: the faces of the ilium and the sacrum that meet (within 3 mm of each other), as the sacro-iliac joint mark but as two landmarks
        const aurC = at(k.pts, p => toSac(p) < AUR);
        aurS[S.w] = at(sPts, p => p[0] * sx > 0 && toHip(p) < AUR);
        emitX(sex, {name: nm('auricular surface of ilium'), zh: zz('髂骨耳狀面'), parent, geometry: patch([hb], all(p => AUR - toSac(p), facing(dirF([-sx, 0, 0]), 0)), LIFT.part),
          card: hc(['The ear-shaped articular surface on the medial side of the ilium, behind the iliac fossa (coloured where it faces the sacrum within 7 mm in this model)', '髂骨內側面、髂窩後方的耳狀關節面（著色為本模型中與薦骨相距 7 公釐以內的相對面）'], ['Articulates with the auricular surface of the sacrum at the sacro-iliac joint', '與薦骨耳狀面構成薦髂關節'])});
        // the tuberosity stops 5 mm lateral of the centre of the auricular surface: further out, on the female bone, a lobe on the posterior border joined it by a thin neck that
        // the mark's simplification cut off as a separate piece 8 mm away (fragments check); `mainPiece` keeps only the main patch after that simplification (the lobe is dropped)
        emitX(sex, {name: nm('iliac tuberosity'), zh: zz('髂粗隆'), parent, mainPiece: true, geometry: patch([hb], all(p => toSac(p) - TUB[0], p => TUB[1] - toSac(p), p => aurC[2] + .004 - p[2], p => p[1] - aurC[1] + .006, p => Math.abs(aurC[0]) + .005 - Math.abs(p[0]), facing(dirF([-sx, .2, -.5]), .1)), LIFT.part),
          card: hc(['The rough area on the medial side of the ilium above and behind the auricular surface', '髂骨內側面、耳狀面後上方的粗糙區'], ['Attachment of the interosseous and posterior sacro-iliac ligaments, the strongest bond between the hip bone and the sacrum', '骨間薦髂韌帶與薦髂後韌帶附著，是髖骨與薦骨間最強的連結'])});
        // spines of the anterior and posterior borders of the ilium
        const aiis = extremeOf(k.pts, unit([0, -.1, 1]), p => p[0] * sx > 0 && p[1] > k.c[1] + k.r + .004 && p[1] < k.ASIS[1] - .02 && Math.abs(p[0]) > Math.abs(k.SC[0]) + .04);
        emitX(sex, {name: nm('anterior inferior iliac spine'), zh: zz('髂前下棘'), parent, geometry: patch([hb], ball(aiis, .006), LIFT.point),
          card: hc(['A blunt projection on the anterior border of the ilium, below the anterior superior iliac spine and just above the acetabulum', '髂骨前緣、前上髂棘下方、髖臼正上方的鈍突'], ['Origin of the straight head of rectus femoris; the iliofemoral ligament attaches below it', '股直肌直頭起點；其下方有髂股韌帶附著'])});
        const psis = extremeOf(k.pts, unit([sx * .1, .15, -1]), p => p[0] * sx > 0 && p[1] > aurC[1] - .01);
        emitX(sex, {name: nm('posterior superior iliac spine'), zh: zz('髂後上棘'), parent, geometry: patch([hb], ball(psis, .007), LIFT.point),
          card: hc(['The posterior end of the iliac crest, at the level of S2 (the dimple of the lower back)', '髂脊的後端，約平第二薦椎（下背部的小凹）'], ['Attachment of the posterior sacro-iliac ligaments and the sacrotuberous ligament; a landmark for the sacro-iliac joint and for bone-marrow biopsy', '薦髂後韌帶與薦粗隆韌帶附著；為薦髂關節與骨髓穿刺的定位標誌'])});
        emitX(sex, {name: nm('posterior inferior iliac spine'), zh: zz('髂後下棘'), parent, geometry: patch([hb], ball(k.PB.piis, .006), LIFT.point),
          card: hc(['A small projection on the posterior border of the ilium below the posterior superior iliac spine, at the upper end of the greater sciatic notch', '髂骨後緣、髂後上棘下方、坐骨大切跡上端的小突'], ['Marks the lower end of the auricular surface; the sacrotuberous ligament attaches nearby', '標示耳狀面下端；薦粗隆韌帶附著於其附近'])});
        // gluteal lines on the outer surface of the ilium (not ridges of this mesh: drawn between measured points, 使用者 2026-11-21 lines rule)
        const crestAt = z => extremeOf(k.pts, [0, 1, 0], p => p[0] * sx > 0 && Math.abs(p[2] - z) < .004);
        const deep = k.PB.deep, side = q => [q[0] + sx * .03, q[1], q[2]];
        const glut = (a, b, bulge) => smoothLine(onFace(hb, lerpN(a, b, 14, bulge).map(side), [sx, 0, 0]), 1, 2).map(p => U.onSurface(hb, p, 0));
        const lineP = glut(add(crestAt(psis[2] + .045), [0, -.006, 0]), add(k.PB.piis, [0, .006, .012]), [0, 0, 0]);
        const lineA = glut(add(crestAt(k.ASIS[2] - .04), [0, -.008, 0]), add(deep, [0, .02, .012]), [0, .012, -.01]);
        const lineI = glut([0, (k.ASIS[1] + aiis[1]) / 2, aiis[2] - .008], [0, k.c[1] + k.r + .01, deep[2] + .02], [0, .006, 0]);
        for (const [key, zh, line, where, role] of [
          ['posterior gluteal line', '臀後線', lineP, ['The shortest of the three gluteal lines, running down from the iliac crest about 5 cm in front of the posterior superior iliac spine towards the greater sciatic notch', '三條臀線中最短的一條，由髂後上棘前方約 5 公分的髂脊向下走向坐骨大切跡'], ['Gluteus maximus arises behind it', '臀大肌起於其後方']],
          ['anterior gluteal line', '臀前線', lineA, ['A curved line on the outer surface of the ilium, from the iliac crest about 4 cm behind the anterior superior iliac spine arching back and down to the greater sciatic notch', '髂骨外面的弧線，由前上髂棘後方約 4 公分的髂脊向後下彎到坐骨大切跡'], ['Gluteus medius arises between it and the posterior gluteal line', '臀中肌起於它與臀後線之間']],
          ['inferior gluteal line', '臀下線', lineI, ['The lowest gluteal line, from just above the anterior inferior iliac spine running back above the acetabulum towards the greater sciatic notch', '最下方的臀線，由髂前下棘稍上方向後、經髖臼上方走向坐骨大切跡'], ['Gluteus minimus arises between it and the anterior gluteal line', '臀小肌起於它與臀前線之間']],
        ]) emitX(sex, {name: nm(key), zh: zz(zh), parent, geometry: patch([hb], all(near(line, .001), outer), LIFT.line, THIN), card: hc(where, role)});
        // pubis: the symphyseal face, the obturator groove and crest
        const xm = Math.abs(k.SC[0]) - .0015;
        emitX(sex, {name: nm('symphyseal surface of pubis'), zh: zz('恥骨聯合面'), parent, geometry: patch([hb], all(ball(k.SC, .028), facing(dirF([-sx, 0, 0]), .5), p => .003 - (Math.abs(p[0]) - xm)), LIFT.part),
          card: hc(['The oval medial face of the body of the pubis', '恥骨體內側的橢圓形面'], ['Joined to its fellow by the fibrocartilaginous interpubic disc at the pubic symphysis', '以纖維軟骨性的恥骨間盤與對側相連，構成恥骨聯合'])});
        const sectorK = (lo, hi) => p => { const a = k.ang(p); return Math.min(a - lo, hi - a) * .0004; };
        emitX(sex, {name: nm('obturator groove'), zh: zz('閉孔溝'), parent, geometry: patch([hb], all(near(k.rim, .005), sectorK(60, 120), facing(dirF([0, -1, 0]), .15)), LIFT.line),
          card: hc(['The groove on the under side of the superior pubic ramus at the top of the obturator foramen', '上恥骨枝下面、閉孔頂部的溝'], ['With the free edge of the obturator membrane it forms the obturator canal for the obturator nerve and vessels', '與閉孔膜的游離緣圍成閉孔管，供閉孔神經與血管通過'])});
        // acetabulum: the socket is the sphere fitted to it (centre k.c, radius k.r); the fossa lies deeper than the sphere, the lunate surface on it
        const toC = p => len(sub(p, k.c)), inSocket = facing(p => unit(sub(k.c, p)), .35);
        const notch = extremeOf(k.H.tris.filter(t => Math.abs(toC(t.mid) - k.r) < .006 && dot(t.n, unit(sub(k.c, t.mid))) > .2).map(t => t.mid), [0, -1, 0]);
        // the floor of the socket: the axis from the centre of the sphere to the middle of the socket surface; the fossa is the part of the floor within 28° of
        // that axis tilted towards the notch, joined to the notch by a band 7 mm wide; the lunate surface is the rest of the socket
        const sock = k.H.tris.filter(t => Math.abs(toC(t.mid) - k.r) < .004 && dot(t.n, unit(sub(k.c, t.mid))) > .35);
        const axis = unit(sock.reduce((s, t) => add(s, sub(t.mid, k.c)), [0, 0, 0])), fd = unit(add(axis, mul(unit(sub(notch, k.c)), .6))), floorP = add(k.c, mul(fd, k.r));
        const fossa = p => Math.max((Math.cos(28 * Math.PI / 180) - dot(unit(sub(p, k.c)), fd)) * -.05, .007 - polylineDistance([floorP, notch], p));
        const sockF = all(p => k.r + .012 - toC(p), p => toC(p) - k.r + .004, inSocket);
        emitX(sex, {name: nm('acetabular fossa'), zh: zz('髖臼窩'), parent, geometry: patch([hb], all(fossa, sockF), LIFT.part),
          card: hc(['The rough, non-articular floor of the acetabulum, in the middle and lower part of the socket and open below into the acetabular notch', '髖臼底部粗糙、無關節面的部分，位於髖臼中下部，向下通到髖臼切跡'], ['Holds the fat pad and the ligament of the head of the femur', '容納脂肪墊與股骨頭韌帶'])});
        emitX(sex, {name: nm('lunate surface of acetabulum'), zh: zz('髖臼月狀面'), parent, geometry: patch([hb], all(p => -fossa(p), sockF, p => len(sub(p, notch)) - .01), LIFT.part),
          card: hc(['The horseshoe-shaped articular surface of the acetabulum around the fossa, open below at the acetabular notch', '髖臼圍繞髖臼窩的馬蹄形關節面，下方在髖臼切跡處開口'], ['Covered with hyaline cartilage; bears the head of the femur', '覆有透明軟骨，承托股骨頭'])});
        // the margin: the lip just outside the cup (within 6 mm of the socket surface but not on it), not across the notch
        const cupPts = sock.map(t => t.mid), nearCup = p => { let m = Infinity; for (const q of cupPts) { const d = len(sub(p, q)); if (d < m) m = d; } return m; };
        emitX(sex, {name: nm('acetabular margin'), zh: zz('髖臼緣'), parent, geometry: patch([hb], (p, n) => { if (Math.abs(toC(p) - k.r) < .004 && n && dot(n, unit(sub(k.c, p))) > .35) return -.001;
          return Math.min(.006 - nearCup(p), k.r + .015 - toC(p), len(sub(p, notch)) - .012); }, LIFT.rim),
          card: hc(['The raised rim of the acetabulum, interrupted below by the acetabular notch', '髖臼隆起的邊緣，下方由髖臼切跡中斷'], ['Attachment of the acetabular labrum, which deepens the socket', '髖臼唇附著，加深髖臼'])});
        emitX(sex, {name: nm('acetabular notch'), zh: zz('髖臼切跡'), parent, geometry: patch([hb], all(ball(notch, .009), p => .006 - Math.abs(toC(p) - k.r - .002)), LIFT.point),
          card: hc(['The gap in the lower margin of the acetabulum, continuous with the acetabular fossa', '髖臼下緣的缺口，與髖臼窩相連'], ['Bridged by the transverse acetabular ligament; the acetabular branch of the obturator artery passes under it to the head of the femur', '由髖臼橫韌帶跨越；閉孔動脈髖臼支由其下方進入至股骨頭'])});
        const seg = k.rim.filter(p => { const a = k.ang(p); return a > 15 && a < 110; }).sort((p, q) => k.ang(p) - k.ang(q));
        const crest = smoothLine([k.PT, ...onFace(hb, seg.map(p => add(p, [0, .004, 0])), [0, -.2, 1])], 1, 2).map(p => U.onSurface(hb, p, 0));
        emitX(sex, {name: nm('obturator crest'), zh: zz('閉孔嵴'), parent, geometry: patch([hb], all(near(crest, .001), facing(dirF([0, -.2, 1]), -.2)), LIFT.line, THIN),
          card: hc(['A ridge from the pubic tubercle back to the acetabular notch, the lower border of the front of the superior pubic ramus just above the obturator foramen', '由恥骨粗隆向後到髖臼切跡的骨嵴，為上恥骨枝前面的下緣、位於閉孔上方'], ['Attachment of the pubofemoral ligament', '恥股韌帶附著'])});
      }
      // sacrum: auricular surfaces and tuberosities, base and apex, crests on the back, ridges on the front, the canal
      const sideOf = p => p[0] > 0 ? 'Left' : 'Right', hipOf = p => K[sideOf(p)].hb;
      // kept within 3 cm in front of and behind the centre of each auricular surface: further back the facing parts run onto the tuberosity (the female mark was 65 mm
      // deep, over the size limit of a mark on its bone)
      emitX(sex, {name: 'Auricular surface of sacrum', zh: '薦骨耳狀面', parent: 'Sacrum', geometry: patch([sacrum], all(p => AUR - U.distTo(hipOf(p))(p), p => .03 - Math.abs(p[2] - aurS[sideOf(p)][2]), (p, n) => n ? (dot(n, [Math.sign(p[0]), 0, 0])) * .01 : .01), LIFT.part),
        card: sCard(['The ear-shaped articular surface on each side of the sacrum (coloured where it faces the ilium within 7 mm in this model)', '薦骨兩側的耳狀關節面（著色為本模型中與髂骨相距 7 公釐以內的相對面）'], ['Articulates with the auricular surface of the ilium at the sacro-iliac joint', '與髂骨耳狀面構成薦髂關節'])});
      emitX(sex, {name: 'Sacral tuberosity', zh: '薦骨粗隆', parent: 'Sacrum', geometry: patch([sacrum], all(p => U.distTo(hipOf(p))(p) - TUB[0], p => TUB[1] - U.distTo(hipOf(p))(p), p => aurS[sideOf(p)][2] + .004 - p[2], (p, n) => n ? (dot(n, unit([Math.sign(p[0]), 0, -1])) - .1) * .01 : .01), LIFT.part),
        card: sCard(['The rough area on each side of the back of the sacrum behind the auricular surface', '薦骨背面兩側、耳狀面後方的粗糙區'], ['Attachment of the interosseous and posterior sacro-iliac ligaments, facing the iliac tuberosity', '骨間薦髂韌帶與薦髂後韌帶附著，與髂粗隆相對'])});
      emitX(sex, {name: 'Base of sacrum', zh: '薦骨底', parent: 'Sacrum', geometry: patch([sacrum], all(p => sBody - Math.abs(p[0]), p => p[1] - (PR[1] - .012), p => p[2] - (PR[2] - .035), facing(dirF([0, 1, .3]), .6)), LIFT.area),
        card: sCard(['The upper surface of the first sacral vertebra, facing up and forwards; its anterior edge is the sacral promontory (coloured on the body of S1: the alae on each side have their own mark)', '第一薦椎的上面，朝向前上方；前緣即薦骨岬（著色於第一薦椎椎體上面；兩側的薦骨翼另有標示）'], ['Joined to the fifth lumbar vertebra by the lumbosacral intervertebral disc', '以腰薦椎間盤與第五腰椎相接'])});
      const supArt = [-1, 1].map(s => extremeOf(sPts, unit([0, 1, -.2]), p => p[0] * s > .012 && p[0] * s < .035 && p[2] < PR[2] - .035));
      emitX(sex, {name: 'Superior articular process of sacrum', zh: '薦骨上關節突', parent: 'Sacrum', geometry: patch([sacrum], p => Math.max(...supArt.map(q => .008 - len(sub(p, q)))), LIFT.point),
        card: sCard(['The two processes rising from the back of the base of the sacrum, behind the alae', '由薦骨底後部、薦骨翼後方向上伸出的兩個突起'], ['Articulate with the inferior articular processes of the fifth lumbar vertebra (lumbosacral facet joints)', '與第五腰椎下關節突構成腰薦小面關節'])});
      const apex = sex === 'female' ? extremeOf(sPts, [0, -1, 0]) : U.onSurface(sacrum, at(sPts, p => Math.abs(p[0]) < .01 && Math.abs(p[1] - tipY) < .002), 0);
      emitX(sex, {name: 'Apex of sacrum', zh: '薦骨尖', parent: 'Sacrum', geometry: patch([sacrum], ball(apex, .006), LIFT.point),
        card: sCard(['The narrow lower end of the sacrum (in male mode the coccyx is part of the same mesh: the mark sits at the junction)', '薦骨窄小的下端（男性模式中尾骨與薦骨為同一網格，標示位於兩者交界）'], ['Articulates with the coccyx at the sacrococcygeal joint', '於薦尾關節與尾骨相接'])});
      // crests on the back: the median crest on the midline, the intermediate crests just medial to the posterior foramina, the lateral crests just lateral to them
      const pf = sPts.filter(p => back.has(p) && back.seen(p) && lateralCols(p, .010, .036) > 0 && p[1] > tipY + .004 && p[1] < sTop - .015).map(p => Math.abs(p[0])).sort((a, b) => a - b);
      const xin = pf[Math.floor(pf.length * .1)], xout = pf[Math.floor(pf.length * .9)], ys = Array.from({length: 16}, (_, i) => tipY + .025 + (sTop - .03 - tipY - .025) * i / 15);
      const backLine = x => smoothLine(onFace(sacrum, ys.map(y => [x, y, Sa.lo[2]]), [0, .2, -1]), 1, 2).map(p => U.onSurface(sacrum, p, 0)), backF = facing(dirF([0, .2, -1]), .2);
      const crests = [['Median sacral crest', '薦正中嵴', [backLine(0)], ['The ridge on the midline of the back of the sacrum, the fused spinous processes of the upper sacral vertebrae', '薦骨背面正中的骨嵴，為上位薦椎棘突的癒合'], ['Attachment of the thoracolumbar fascia and erector spinae', '胸腰筋膜與豎脊肌附著']],
        ['Intermediate sacral crest', '薦中間嵴', [backLine(xin - .003), backLine(-(xin - .003))], ['The row of tubercles on each side of the back of the sacrum just medial to the posterior sacral foramina, the fused articular processes', '薦骨背面兩側、後薦孔內側的一列結節，為關節突的癒合'], ['Its lower end forms the sacral cornua; attachment of the multifidus', '其下端形成薦角；多裂肌附著']],
        ['Lateral sacral crest', '薦外側嵴', [backLine(xout + .004), backLine(-(xout + .004))], ['The row of tubercles on each side of the back of the sacrum lateral to the posterior sacral foramina, the fused transverse processes', '薦骨背面兩側、後薦孔外側的一列結節，為橫突的癒合'], ['Attachment of the posterior sacro-iliac and sacrotuberous ligaments', '薦髂後韌帶與薦粗隆韌帶附著']]];
      for (const [name, zh, lines, where, role] of crests) emitX(sex, {name, zh, parent: 'Sacrum', geometry: patch([sacrum], all(p => Math.max(...lines.map(l => near(l, .001)(p))), backF), LIFT.line, THIN), card: sCard(where, role)});
      // transverse ridges on the pelvic surface: one across the fused bodies at the level of each pair of anterior foramina
      // the anterior foramina: the pits of the front, per 1.5 mm of height; the levels are the peaks of that profile at least 8 mm apart (four pairs)
      const ff = sPts.filter(p => front.has(p) && front.seen(p) && lateralCols(p, .008, .042) > 0 && p[1] > tipY + .004 && p[1] < PR[1] - .012);
      const BIN = .0015, y0 = Math.min(...ff.map(p => p[1])), prof = [];
      for (const p of ff) { const b = Math.floor((p[1] - y0) / BIN); prof[b] = (prof[b] ?? 0) + 1; }
      const sm = Array.from({length: prof.length}, (_, i) => [-2, -1, 0, 1, 2].reduce((t, d) => t + (prof[i + d] ?? 0), 0)), top = Math.max(...sm);
      const peaks = sm.map((v, i) => ({v, y: y0 + (i + .5) * BIN})).filter((q, i) => q.v >= top * .08 && q.v >= (sm[i - 1] ?? 0) && q.v >= (sm[i + 1] ?? 0)).sort((a, b) => b.v - a.v);
      const levels = []; for (const q of peaks) if (levels.length < 4 && levels.every(y => Math.abs(y - q.y) >= .008)) levels.push(q.y);
      const nF = unit([0, -.25, 1]), ridges = levels.map(y => { const xi = Math.min(...ff.filter(p => Math.abs(p[1] - y) < .002).map(p => Math.abs(p[0])));
        return smoothLine(onFace(sacrum, Array.from({length: 9}, (_, i) => [-xi + 2 * xi * i / 8, y, PR[2]]), nF), 1, 2).map(p => U.onSurface(sacrum, p, 0)); });
      emitX(sex, {name: 'Transverse ridges of sacrum', zh: '薦骨橫線', parent: 'Sacrum', geometry: patch([sacrum], all(p => Math.max(...ridges.map(l => near(l, .001)(p))), facing(dirF(nF), .2)), LIFT.line, THIN),
        card: sCard(['Four transverse ridges across the pelvic surface of the sacrum, ending at the anterior sacral foramina (drawn at the level of each pair of foramina)', '薦骨盆面上的四條橫嵴，兩端止於前薦孔（畫在每對前薦孔的高度）'], ['Mark the fusion of the bodies of the five sacral vertebrae', '標示五個薦椎椎體的癒合處'])});
      // the sacral canal inside the bone cannot be seen: its upper opening behind the body of S1 is coloured (its lower opening is the sacral hiatus)
      const topView = foramina([0, 1, -.4]);
      emitX(sex, {name: 'Sacral canal', zh: '薦管', parent: 'Sacrum', geometry: patch([sacrum], (p, n) => Math.min(topView.has(p) && topView.seen(p) ? .002 : -.002, .012 - Math.abs(p[0]), p[1] - (sTop - .035), PR[2] - .02 - p[2], p[2] - (PR[2] - .05)), LIFT.rim),
        card: sCard(['The continuation of the vertebral canal through the sacrum (inside the bone; the coloured part is its upper opening behind the body of S1, the lower opening is the sacral hiatus)', '椎管在薦骨內的延續（位於骨內；著色為其在第一薦椎椎體後方的上口，下口即薦骨裂孔）'], ['Contains the cauda equina, the filum terminale and the lower end of the dural sac; the sacral nerves leave it through the sacral foramina', '容納馬尾、終絲與硬膜囊下端；薦神經由薦孔離開'])});
    }
  }
  // ---------- landmarks of the abdominal wall on the thoracic cage (one set of bones for both sexes)
  // `bridges`: thin schematic lines that join the patches of one mark across a gap where the atlas has no bone (the costal cartilages of ribs 8 to 10; 使用者
  // 2026-11-29: 加示意細線補空隙); each is its own part flagged `bridge`, with both ends on the bone (scripts/check-schematic-models.mjs checks the ends)
  const thor = (name, zh, parent, hosts, geometry, card, bridges = []) => { const list = split(geometry, parent); if (!list.length) throw new Error(`abdominal landmark ${name}: empty patch`);
    out.push({name, zh, system: 'skeletal', kind: 'landmark', parent: list[0].parent, geometry: [list[0].geometry], errorAbs: geometry.errAbs ?? .0004, card, refs: [],
      siblings: [...list.slice(1).map(x => ({geometry: [x.geometry], parent: x.parent})), ...bridges.map(b => ({geometry: [b.geometry], parent: b.parent, hosts: b.hosts, bridge: true}))]}); };
  for (const S of SIDES) {
    const sx = S.sx, cart = `${S.w} seventh costal cartilage`, ribs = ['eighth', 'ninth', 'tenth'].map(n => `${S.w} ${n} rib`), cp = pointsOf(M(cart));
    // the inferior border of the 7th costal cartilage, from the xiphisternal joint down and out to the 7th rib, then the free anterior ends of ribs 8 to 10
    const med = extremeOf(cp, unit([-sx, .6, .3])), latE = extremeOf(cp, unit([sx, -.7, 0])), e = unit(sub(latE, med)), down = unit(sub([0, -1, 0], mul(e, -e[1])));
    // the lower border along the whole cartilage: in thin slices across its length (every 2.5 mm), the lowest point (perpendicular to the cartilage)
    // (`lean` tilts the choice towards the front, so the line keeps to the front-lower edge instead of jumping between the front and back corners of a slice)
    const lowerBorder = (pts, a, b, step = .0025, lean = [0, 0, 0]) => { const ax = unit(sub(b, a)), dn = unit(add(sub([0, -1, 0], mul(ax, -ax[1])), lean)), n = Math.max(2, Math.round(len(sub(b, a)) / step)), out = [];
      for (let i = 0; i <= n; i++) { const q = add(a, mul(sub(b, a), i / n)), sl = pts.filter(p => Math.abs(dot(sub(p, q), ax)) < step * .8); if (sl.length) out.push(extremeOf(sl, dn)); } return out; };
    const line = smoothLine(lowerBorder(cp, med, latE, .0025, [0, 0, .5]), 3, 3).map(p => U.onSurface(cart, p, 0));
    // Ribs 8 to 10 end free at the side in this atlas (their costal cartilages are not modelled), stacked under the lateral end of the 7th cartilage: the margin goes
    // from the 7th cartilage down across their ends. On each rib the lower border of its last 1.5 cm is coloured; thin schematic lines join the 7th cartilage to the
    // end of rib 8, rib 8 to rib 9 and rib 9 to rib 10 where the cartilages would be (使用者 2026-11-29: 加示意細線補空隙).
    const ribLines = ribs.map(r => { const rp = pointsOf(M(r)), tip = extremeOf(rp, unit([-sx * .6, -.2, 1])), endPts = rp.filter(p => len(sub(p, tip)) < .016);
      const back = extremeOf(endPts, unit(sub(mul(endPts.reduce(add, [0, 0, 0]), 1 / endPts.length), tip)));
      return smoothLine(lowerBorder(endPts, tip, back, .0025, [0, 0, .5]), 2, 2).map(p => U.onSurface(r, p, 0)); });
    const ends = [line[line.length - 1], ...ribLines.map(l => l[0])], hostOf = [cart, ...ribs];
    const bridges = ends.slice(0, -1).map((a, i) => { const b = ends[i + 1], m = add(mul(add(a, b), .5), mul(unit([sx, -.2, .5]), .003)); return {geometry: U.tube([a, m, b], .0006, .0006, 16, 8), parent: hostOf[i], hosts: [hostOf[i], hostOf[i + 1]]}; });
    thor(`${S.w} costal margin`, `${S.zh}肋弓`, cart, [cart, ...ribs], (() => { const parts = [patch([cart], near(line, W), LIFT.line, THIN), ...ribs.map((r, i) => patch([r], near(ribLines[i], W), LIFT.line, THIN))]; const g = merge(parts); g.pieces = parts.flatMap(x => x.pieces); return g; })(),
      card('7th costal cartilage and the anterior ends of ribs 8 to 10', '第 7 肋軟骨與第 8–10 肋前端', ['The lower border of the thoracic cage in front, formed by the costal cartilages of ribs 7 to 10 rising to the xiphisternal joint (this model has no costal cartilages for ribs 8 to 10: the lower border of the 7th cartilage and of the anterior ends of ribs 8 to 10 are coloured, joined across the gaps by thin schematic lines)', '胸廓前下緣，由第 7–10 肋的肋軟骨向上連到劍胸結合構成（本模型沒有第 8–10 肋軟骨：著色第 7 肋軟骨下緣與第 8–10 肋前端下緣，其間以示意細線相連）'],
        ['Attachment of the diaphragm, transversus abdominis and the rectus sheath; the two margins meet at the infrasternal angle; the gallbladder fundus lies where the right margin crosses the linea semilunaris', '膈、腹橫肌與腹直肌鞘附著；兩側肋弓相交成胸骨下角；右肋弓與半月線交點為膽囊底體表位置']), bridges);
  }
  {
    const man = 'Manubrium', mp = pointsOf(M(man)), notch = extremeOf(mp, [0, 1, .15], p => Math.abs(p[0]) < .004);
    thor('Jugular notch', '頸靜脈切跡', man, null, patch([man], ball(notch, .0075), LIFT.point),
      card('manubrium of the sternum', '胸骨柄', ['The notch in the upper border of the manubrium between the medial ends of the clavicles (suprasternal notch)', '胸骨柄上緣、兩側鎖骨內側端之間的切跡（胸骨上切跡）'], ['Lies at the level of T2; the trachea can be felt just above it; a reference point of the anterior trunk', '約平 T2；其上方可摸到氣管；前胸壁的參考點']));
  }
  extras.set(U, extra);
  return out;
}

/** The bony landmarks of the exam list added on 2026-12-12 (built with the marks above, returned separately so they can go after every other structure). */
export function pelvisBoneLandmarks(U) {
  if (!extras.has(U)) pelvisRegions(U);
  return extras.get(U);
}
