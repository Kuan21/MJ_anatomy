// The lumbosacral plexus and the autonomic nerves of the pelvis (使用者 2026-11-28: 甲): schematic continuous tubes from the intervertebral and anterior sacral
// foramina to the nerves the atlas already has (femoral, obturator, lateral femoral cutaneous, genitofemoral, iliohypogastric, sciatic, pudendal, posterior femoral
// cutaneous and superior gluteal nerves of the nerve stream start at the spinal ganglia or in front of the sacrum, but the rami that join them, the lumbosacral trunk,
// the lumbar and sacral parts of the sympathetic trunk and the hypogastric plexuses are missing). Every tube starts and ends on the surface of a real structure.
import {sub, add, mul, unit, len, lerp} from '../lib/paokao-util.mjs';
import {projection, pointsOf, extremeOf, surfaceSamples, dot} from '../lib/bone-regions.mjs';
import {chainTubes} from '../lib/tube-chain.mjs';

const SIDES = [{w: 'Right', zh: '右', sx: -1, s: 'r'}, {w: 'Left', zh: '左', sx: 1, s: 'l'}];
const LUMBAR = ['First', 'Second', 'Third', 'Fourth', 'Fifth'].map(n => `${n} lumbar vertebra`);

export default function lumbosacralPlexus(U) {
  const out = [], P = (x, y, z) => [x, y, z];
  const near = (name, p) => U.surf(name, p);
  // the point of a mesh nearest to p among those `keep` accepts (all of them when none is accepted)
  const nearestOn = (name, p, keep = () => true) => { const all = pointsOf(U.mesh(name)), ok = all.filter(keep), list = ok.length ? ok : all; return list.reduce((a, q) => len(sub(q, p)) < len(sub(a, p)) ? q : a); };
  const top = (name, dir) => extremeOf(pointsOf(U.mesh(name)), unit(dir));
  const vb = n => U.mesh(n);
  // the canal (vertebral foramen) of each lumbar vertebra seen from above, and the level of each intervertebral foramen (below the pedicle of vertebra n)
  const canal = LUMBAR.map(v => { const Pj = projection([vb(v)], [0, 1, 0], [0, 0, -1], .0005), h = Pj.holes[0]; return h ? Pj.holeCenter(h, 0) : [0, 0, -.035]; });
  const sacrum = 'Sacrum @male', sTop = vb(sacrum).hi[1];
  // superior hypogastric plexus (built below), used by the hypogastric nerves too: a flat network on the front of L5, between its two top corners (where the left and
  // right aortic plexus strands end, scripts/paokao-structures/abdomen-nerves.mjs) and its two lower corners (where it divides into the right and left hypogastric nerves).
  // Each point lies on the front of the body (the first hit of a ray from in front, so the strands keep their side of the midline) and stands off the bone by its radius
  // plus 2 mm, which the bone clearance at the end leaves alone, so the strands keep meeting where they are placed.
  const shpGeom = (() => {
    const y0 = vb(LUMBAR[4]).lo[1];   // heights are from the bottom of L5 (its body; the mesh's top is the articular processes)
    const on = (x, dy, r) => { const o = P(x, y0 + dy, .2), hit = U.rayHit(LUMBAR[4], o, [0, 0, -1]); return hit ? add(hit.point, mul(unit(hit.normal), r + .002)) : U.onSurface(LUMBAR[4], P(x, y0 + dy, .02), r + .002); };
    // the upper three points stand further off (1.8, 1.2 and 0.5 mm more): the anterior longitudinal ligament of the joint model covers the front of L5 there, and with 2 mm
    // the upper right strand (where the bone slopes, so the standoff along its normal is less in front) and the end of the aortic plexus strand lay behind it in the viewer
    const side = sx => [on(sx * .0052, .021, .0031), on(sx * .0050, .0165, .0025), on(sx * .0044, .012, .0018), on(sx * .0042, .0078, .0013), on(sx * .0046, .004, .0013)];
    return {side, on, lower: sx => side(sx)[4], aboveLower: sx => side(sx)[3]};
  })();
  // the level of the spinal ganglia of the atlas (L1–L3, in their intervertebral foramina), continued down at the same spacing for L4 and L5
  const gang = pointsOf(U.mesh('Spinal ganglion.l')).filter(p => p[1] < 1.15 && p[1] > 1.05), levels = [];
  for (const p of gang.sort((a, b) => b[1] - a[1])) { const l = levels.find(l => Math.abs(l.y - p[1]) < .012); if (l) { l.n++; l.y += (p[1] - l.y) / l.n; } else levels.push({y: p[1], n: 1}); }
  const gy = levels.filter(l => l.n > 10).map(l => l.y).sort((a, b) => b - a).slice(0, 3), step = gy.length > 1 ? (gy[0] - gy[gy.length - 1]) / (gy.length - 1) : .033;
  const discY = i => i < gy.length ? gy[i] : gy[gy.length - 1] - step * (i - gy.length + 1);
  // exit of spinal nerve Ln from its intervertebral foramen: lateral to the canal, at the back of the vertebral body (the spinal ganglia of the atlas lie here for L1–L3)
  const exitOf = (i, sx) => { const c = canal[i]; return P(sx * (.016 + Math.max(0, i - 2) * .004), discY(i), c[2] + .011); };   // the lower bodies are wider: the L4 and L5 foramina lie further out
  // anterior sacral foramina S1–S4 of the male sacrum: the pits of its pelvic surface (as in pelvis-regions.mjs), grouped and sorted from above
  const sacralForamina = sx => {
    const Pj = projection([vb(sacrum)], [0, -.25, 1], [0, 1, 0], .0005), W = Pj.W, H = Pj.H, R = 12, cells = [];
    for (let y = R; y < H - R; y++) for (let x = R; x < W - R; x++) {
      const k = y * W + x, d0 = Pj.depthAt(x, y)[0]; let pit = Pj.lab[k] > 0;
      if (!pit && isFinite(d0)) { let s = 0, c = 0; for (let a = 0; a < 16; a++) { const d = Pj.depthAt(x + Math.round(R * Math.cos(a * Math.PI / 8)), y + Math.round(R * Math.sin(a * Math.PI / 8)))[0]; if (isFinite(d)) { s += d; c++; } } pit = c >= 12 && d0 - s / c > .003; }
      if (pit) cells.push([x, y]);
    }
    // the points of the front surface of the sacrum that lie in a pit, on this side, lateral to the bodies
    const pit = new Set(cells.map(([x, y]) => y * W + x));
    // (the groove between the sacral base and the last disc, and the hollows of the base beside it, also read as pits: points within 1 cm of that disc or 2 cm of the top are left out)
    const baseY = Math.max(...pointsOf(vb(sacrum)).map(p => p[1]));
    const P3 = surfaceSamples(vb(sacrum), .0012).filter(p => { if (p[0] * sx < .008 || p[0] * sx > .04 || p[1] > baseY - .02 || U.dist('Intervertebral disk of fifth lumbar vertebra', p) < .010) return false; const [x, y] = Pj.toCell(p), X = Math.round(x), Y = Math.round(y); if (!pit.has(Y * W + X)) return false; return -dot(p, Pj.f) - Pj.depthAt(X, Y)[0] < .004; });
    // cluster by height (foramina are about 2 cm apart)
    P3.sort((a, b) => b[1] - a[1]); const groups = [];
    for (const p of P3) { const g = groups.find(g => Math.abs(g.c[1] - p[1]) < .008 && Math.abs(g.c[0] - p[0]) < .012); if (g) { g.pts.push(p); g.c = mul(g.pts.reduce(add, [0, 0, 0]), 1 / g.pts.length); } else groups.push({pts: [p], c: p}); }
    return groups.filter(g => g.pts.length > 8).sort((a, b) => b.c[1] - a.c[1]).slice(0, 4).map(g => near(sacrum, g.c));
  };
  const nerveCard = (origin, course, supply) => ({origin, course, supply});
  const tubeSpec = (name, zh, tubes, card, extra = {}) => out.push({name, zh, system: 'nervous', kind: 'nerve', tubes, card, refs: [], ...extra});
  // a gentle curve from a to b bulging towards `toward` (mm-scale control points)
  const curve = (a, b, bulge = [0, 0, 0], n = 4) => Array.from({length: n + 1}, (_, i) => { const t = i / n, m = Math.sin(Math.PI * t); return add(lerp(a, b, t), mul(bulge, m)); });

  for (const S of SIDES) {
    const sx = S.sx, nv = n => `${n}.${S.s}`;
    const L = [0, 1, 2, 3, 4].map(i => exitOf(i, sx));   // L1–L5 exits
    const forward = P(sx * .010, -.004, .012);           // the anterior rami run forwards, outwards and down into psoas
    const ramusEnd = i => add(L[i], P(sx * .012, -.010, .014));
    // ---------- lumbar plexus: anterior rami L1–L4 and the roots that join them to the nerves of the atlas
    const fem = nv('Femoral nerve'), obt = nv('Obturator nerve'), lfcn = nv('Lateral femoral cutaneous nerve'), gf = nv('Genitofemoral nerve'), ih = nv('Iliohypogastric nerve'), iin = nv('Ilio-inguinal nerve');
    // each root runs on down and out from the ramus to meet its nerve below it (the nerves descend through psoas), never back up
    const join = (i, nerve, keepY) => { const e = ramusEnd(i), aim = add(e, P(sx * .012, -.022, .006)), nTop = top(nerve, [-sx * .3, 1, -.2]), q = Math.abs(nTop[1] - e[1]) < .03 && len(sub(nTop, e)) < .045 ? nTop : nearestOn(nerve, aim, p => p[1] < e[1] - .006 && p[1] > keepY && len(sub(p, nTop)) < .035); return curve(e, near(nerve, q), P(sx * .002, 0, .002)); };
    const lumbarTubes = [0, 1, 2, 3].map(i => ({pts: curve(L[i], ramusEnd(i), mul(forward, .2)), r: [.0018, .0017], samples: 16}));
    const yFem = vb(LUMBAR[3]).lo[1] - .02;
    for (const [i, nerve, r] of [[0, ih, .0012], [0, iin, .0011], [0, gf, .0011], [1, gf, .0011], [1, lfcn, .0012], [2, lfcn, .0012], [2, fem, .0016], [3, fem, .0016], [2, obt, .0014], [3, obt, .0014]]) lumbarTubes.push({pts: join(i, nerve, yFem), r: [r, r * .9], samples: 18});
    tubeSpec(`${S.w} lumbar plexus`, `${S.zh}腰神經叢`, lumbarTubes, nerveCard(['Anterior rami of L1–L4 (with a branch from T12), inside psoas major', '第一至第四腰神經前支（另有 T12 分支），位於腰大肌內'],
      ['The rami leave the intervertebral foramina and join within psoas major: L1 gives the iliohypogastric and ilioinguinal nerves, L1–L2 the genitofemoral nerve, L2–L3 the lateral femoral cutaneous nerve, and L2–L4 the femoral (posterior divisions) and obturator (anterior divisions) nerves; part of L4 joins L5 as the lumbosacral trunk (schematic model: the rami and the joining roots are drawn; the nerves are those of the atlas)', '各前支出椎間孔後在腰大肌內匯合：L1 發出髂腹下神經與髂腹股溝神經，L1–L2 生殖股神經，L2–L3 外股皮神經，L2–L4 股神經（後股）與閉孔神經（前股）；L4 一部分與 L5 合成腰薦神經幹（示意模型：畫出前支與連接的神經根；各神經為圖譜原有）'],
      ['Supplies the lower abdominal wall, the front and medial thigh and the skin of the groin and genitalia; lesions of the roots give the patterns of L2–L4 radiculopathy', '支配下腹壁、大腿前側與內側，以及腹股溝與外生殖器皮膚；神經根病變造成 L2–L4 神經根症候']));
    // ---------- branches named in the exam lists that the atlas lacks: subcostal (T12), accessory obturator (L3–L4) (the iliohypogastric and ilio-inguinal nerves are the atlas's, joined to L1 above)
    {
      const rib = `${S.w} twelfth rib`, ta = `${S.w} transversus abdominis`, rp = U.mesh(rib);
      // T12 begins at the spinal ganglion of the atlas one level above L1 (in the T12/L1 intervertebral foramen; the thoracic ganglia lie further back than the lumbar
      // foramina, so a point placed from the L1 canal floated 2 cm in front of it: #615 NV-09); the nerve leaves it outwards and a little forwards
      const gT12 = pointsOf(U.mesh(`Spinal ganglion.${S.s}`)).filter(p => Math.abs(p[1] - (gy[0] + step)) < .012 && p[0] * sx > 0), cT12 = mul(gT12.reduce(add, [0, 0, 0]), 1 / gT12.length);
      const t12 = add(cT12, P(sx * .0035, 0, .001)), t12out = add(cT12, P(sx * .013, -.004, .007));   // (3.5 mm out from the centre of the ganglion: its medial half lies against the vertebra)
      // the lower border of the 12th rib: in slices along its length (by distance from the midline), the lowest point, just below it
      const rpts = pointsOf(rp), xs = rpts.map(p => Math.abs(p[0])), x0 = Math.min(...xs), x1 = Math.max(...xs);
      const ribPts = [.15, .4, .65, .9].map(t => { const xc = x0 + (x1 - x0) * t, sl = rpts.filter(p => Math.abs(Math.abs(p[0]) - xc) < .006); return add(extremeOf(sl, [0, -1, 0]), P(0, -.006, 0)); });
      const wall = [[.13, 1.075, .0], [.13, 1.07, .03], [.115, 1.06, .06], [.08, 1.035, .085]].map(([x, y, z]) => U.onSurface(ta, P(sx * x, y, z), -.002));
      const sub12 = [t12, t12out, ...ribPts, ...wall];
      tubeSpec(`${S.w} subcostal nerve`, `${S.zh}肋下神經`, [{pts: sub12, r: [.0012, .0010], samples: 44, pin0: true}], nerveCard(['Anterior ramus of T12', '第十二胸神經前支'], ['Runs along the lower border of the 12th rib, in front of quadratus lumborum, then between transversus abdominis and internal oblique forwards in the abdominal wall (schematic model)', '沿第十二肋下緣、腰方肌前方走行，再於腹橫肌與腹內斜肌之間向前（示意模型）'], ['Supplies the lowest part of the anterior abdominal wall muscles and the skin over the anterior gluteal region and above the inguinal ligament', '支配前腹壁最下部的肌肉，以及臀前區與腹股溝韌帶上方的皮膚']));
      const pecten = U.onSurface(`${S.w} hip bone @male`, P(sx * .045, .905, .015), .004), pec = `${S.w} pectineus`;
      // down the medial border of psoas and behind the external iliac vessels to the pecten
      const aon = [ramusEnd(2), add(lerp(ramusEnd(2), ramusEnd(3), .5), P(sx * .006, 0, .004)), U.onSurface(`${S.w} psoas major`, P(sx * .026, .975, -.02), .002), P(sx * .042, .935, -.028), pecten, U.onSurface(pec, add(pecten, P(-sx * .004, -.02, .008)), .0015)];
      tubeSpec(`${S.w} accessory obturator nerve`, `${S.zh}副閉孔神經`, [{pts: aon, r: [.0011, .0009], samples: 36}], nerveCard(['Anterior rami of L3–L4 (present in about one person in ten)', '第三、四腰神經前支（約十人中一人有）'], ['Descends along the medial border of psoas and passes over the superior pubic ramus, behind pectineus, instead of through the obturator canal (schematic model)', '沿腰大肌內側緣下行，越過上恥骨枝至恥骨肌後方，而非經閉孔管（示意模型）'], ['Supplies pectineus and the hip joint; joins the obturator nerve', '支配恥骨肌與髖關節；與閉孔神經相連']));
    }
    // ---------- lumbosacral trunk: part of L4 and all of L5, down over the ala of the sacrum to join the sacral plexus
    const sciTop = top(nv('Sciatic nerve'), [-.3, 1, .2]);
    const ala = near(sacrum, P(sx * .030, sTop - .018, -.022));
    const lst = [L[3], add(L[3], P(sx * .014, -.012, .010)), add(lerp(L[4], ala, .45), P(sx * .006, 0, .004)), add(ala, P(0, 0, .004)), near(nv('Sciatic nerve'), sciTop)];
    tubeSpec(`${S.w} lumbosacral trunk`, `${S.zh}腰薦神經幹`, [{pts: lst, r: [.0022, .0024], samples: 30}, {pts: curve(L[4], lst[2], mul(forward, .3)), r: [.0021, .0021], samples: 14}],
      nerveCard(['Part of the anterior ramus of L4 joined by the anterior ramus of L5', 'L4 前支的一部分與 L5 前支合成'], ['Descends over the ala of the sacrum, medial to psoas and the obturator nerve, into the pelvis to join S1 in the sacral plexus (schematic model)', '越過薦骨翼、在腰大肌與閉孔神經內側下行入骨盆，與 S1 合入薦神經叢（示意模型）'],
        ['Carries the L4–L5 fibres of the sciatic, superior and inferior gluteal nerves; compressed by a fetal head or a pelvic mass (foot drop)', '攜帶坐骨神經、臀上與下臀神經的 L4–L5 纖維；胎頭或盆腔腫塊壓迫時可致垂足']));
    // ---------- sacral plexus: S1–S4 anterior rami from the anterior sacral foramina to the sciatic, pudendal and posterior femoral cutaneous nerves, with the trunk
    const F = sacralForamina(sx), sci = nv('Sciatic nerve'), pud = nv('Pudendal nerve'), pfcn = nv('Posterior femoral cutaneous nerve'), sg = nv('Superior gluteal nerve');
    const out2 = (p, dx = .012) => add(p, P(sx * dx, -.006, .010));
    // each stub starts at the mouth of its foramen (3 mm in front of the pit floor) and leaves forwards before it turns out, so it does not cut the bone beside the foramen
    const sacralTubes = F.map((f, k) => ({pts: curve(add(f, mul(unit(P(0, -.25, 1)), .003)), out2(f), P(0, 0, .004)), r: [.0021 - k * .0003, .0019 - k * .0003], samples: 12}));
    const pairs = [[0, sci], [1, sci], [2, sci], [1, pfcn], [2, pfcn], [1, pud], [2, pud], [3, pud]];
    // each ramus runs out and down over piriformis to its nerve, below the foramen
    for (const [k, nerve] of pairs) { if (!F[k]) continue; const a = out2(F[k]), aim = add(a, P(sx * .016, -.016, .004)), q = near(nerve, nearestOn(nerve, aim, p => p[1] < a[1] - .004 && p[1] > a[1] - .05)); sacralTubes.push({pts: curve(a, q, P(0, 0, .003)), r: [.0015, .0014], samples: 14}); }
    // the superior gluteal nerve (L4–S1) leaves the plexus above piriformis: join its medial end to the lumbosacral trunk and S1
    // The atlas nerve begins inside the sacrum (its first 2 cm lie in the bone beside the sacroiliac joint) and leaves the bone at the greater sciatic notch, about 28 mm along
    // from its medial end: the branch joins it there, at the centre of the nerve, so the bone clearance below does not push the end off it (#615 NV-08: the end used to be
    // pushed 13 mm off on the left, and on the right the extreme was taken towards -x, the far end of the nerve on the side of the hip)
    // (the vertices are sparse along the nerve: take the one nearest 28 mm from the medial end and the centre of the wall around it)
    const sgPts = pointsOf(U.mesh(sg)), sgMed = extremeOf(sgPts, [-sx, 0, 0]), sgAt = sgPts.reduce((a, p) => Math.abs(len(sub(p, sgMed)) - .028) < Math.abs(len(sub(a, sgMed)) - .028) ? p : a);
    const sgRing = sgPts.filter(p => len(sub(p, sgAt)) < .003), sgEnd = mul(sgRing.reduce(add, [0, 0, 0]), 1 / sgRing.length);
    // (the S1 root joins the trunk's branch halfway, in front of the sacroiliac joint, and leaves with it through the greater sciatic notch above piriformis)
    // (the path bows 5 mm down as well as 3 mm back: straight across, its middle ran through the roof of the greater sciatic notch and the bone clearance pushed one
    // point out through the far face, a 139° hairpin on the left and 127° on the right, #615 NV-08 follow-up)
    const sgPath = curve(lst[3], sgEnd, P(0, -.005, -.003));
    sacralTubes.push({pts: sgPath, r: [.0013, .0012], samples: 16});
    if (F[0]) sacralTubes.push({pts: curve(out2(F[0]), sgPath[2], P(0, .002, .002)), r: [.0013, .0012], samples: 14});
    tubeSpec(`${S.w} sacral plexus`, `${S.zh}薦神經叢`, sacralTubes, nerveCard(['Lumbosacral trunk (L4–L5) and the anterior rami of S1–S4, on the front of piriformis', '腰薦神經幹（L4–L5）與第一至第四薦神經前支，位於梨狀肌前面'],
      ['The rami leave the anterior sacral foramina and converge towards the greater sciatic foramen: L4–S3 form the sciatic nerve, L4–S1 the superior gluteal nerve, L5–S2 the inferior gluteal nerve, S1–S3 the posterior femoral cutaneous nerve and S2–S4 the pudendal nerve (schematic model: the rami and roots are drawn; the nerves are those of the atlas)', '各前支出前薦孔，向坐骨大孔匯聚：L4–S3 成坐骨神經，L4–S1 上臀神經，L5–S2 下臀神經，S1–S3 股後皮神經，S2–S4 陰部神經（示意模型：畫出前支與神經根；各神經為圖譜原有）'],
      ['Supplies the buttock, the back of the thigh, the leg and foot and the perineum; the pelvic splanchnic nerves (S2–S4) leave it for the pelvic viscera', '支配臀部、大腿後側、小腿與足部及會陰；骨盆內臟神經（S2–S4）由此發出至盆腔臟器']));
    // ---------- sympathetic trunk: lumbar part on the front and side of the lumbar bodies, sacral part medial to the anterior sacral foramina, to the ganglion impar
    const trunkEnd = top(nv('Sympathetic trunk'), [0, -1, 0]);
    const lumb = [trunkEnd];
    // down to the front of the last disc (L5/S1), clear of the promontory corner, where the sacral part begins
    const d5 = 'Intervertebral disk of fifth lumbar vertebra', promo0 = (vb(d5).lo[1] + vb(d5).hi[1]) / 2;
    // in front of the bodies and discs: at each height, the most forward point of the column near the line of the trunk, plus 7 mm (the front envelope, so the trunk
    // does not dip into the waist of a body or the gap between a body and its disc)
    const column = [...LUMBAR, ...['first', 'second', 'third', 'fourth', 'fifth'].map(n => `Intervertebral disk of ${n} lumbar vertebra`)].flatMap(n => pointsOf(vb(n)));
    const yTop = vb(LUMBAR[0]).hi[1] - .01, yBot = promo0 + .012;
    const front = (x, y) => { const n2 = column.filter(p => Math.abs(p[1] - y) < .008 && Math.abs(p[0] - sx * x) < .005); return n2.length ? P(sx * x, y, Math.max(...n2.map(p => p[2])) + .007) : null; };
    for (let k = 0; k <= 6; k++) { const q = front(.020, yTop + (yBot - yTop) * k / 6); if (q) lumb.push(q); }
    if (lumb.length > 1) lumb.splice(1, 0, lerp(lumb[0], lumb[1], .5));   // a gentle turn from the thoracic part (on the sides of the bodies) to the front
    const promo = front(.020, promo0) ?? U.onSurface(d5, P(sx * .02, promo0, .02), .007);
    lumb.push(promo);
    // on the pelvic surface: the first hit of a ray from in front (a fixed depth would land on the top of the sacrum under the last disc)
    // (heights from the bottom of the last disc: the top of the sacrum is its articular processes, behind the disc)
    const dLow = vb('Intervertebral disk of fifth lumbar vertebra').lo[1];
    const sac = [dLow - .01, dLow - .035, dLow - .062, dLow - .085].map((y, k) => { const o = P(sx * (.012 - k * .002), y, .2), h = U.rayHit(sacrum, o, [0, 0, -1]); return h ? add(h.point, mul(unit(h.normal), .0035)) : U.onSurface(sacrum, o, .0035); });
    const cocc = extremeOf(pointsOf(vb(sacrum)), unit([0, -.6, 1]), p => p[1] < vb(sacrum).lo[1] + .03);
    tubeSpec(`${S.w} lumbar part of sympathetic trunk`, `${S.zh}交感神經幹腰段`, [{pts: lumb, r: [.0016, .0016], samples: 40}], nerveCard(['Continuation of the thoracic sympathetic trunk behind the medial arcuate ligament', '胸段交感神經幹經內側弓狀韌帶後方延續而來'],
      ['Runs down the front and side of the lumbar vertebral bodies along the medial border of psoas, with four lumbar ganglia (schematic model)', '沿腰椎體前外側、腰大肌內側緣下行，有四個腰神經節（示意模型）'], ['Gives the lumbar splanchnic nerves to the aortic and superior hypogastric plexuses; lumbar sympathectomy for vascular disease of the leg', '發出腰內臟神經至主動脈叢與上腹下神經叢；下肢血管病可作腰交感神經切除']));
    tubeSpec(`${S.w} sacral sympathetic trunk`, `${S.zh}薦交感神經幹`, [{pts: [promo, ...sac, near(sacrum, cocc)], r: [.0014, .0011], samples: 36}], nerveCard(['Continuation of the lumbar sympathetic trunk over the sacral promontory', '腰段交感神經幹越過薦骨岬延續而來'],
      ['Descends on the pelvic surface of the sacrum medial to the anterior sacral foramina, with four sacral ganglia, and joins its fellow in front of the coccyx at the ganglion impar (schematic model)', '在薦骨盆面、前薦孔內側下行，有四個薦神經節，於尾骨前方與對側會合於奇神經節（示意模型）'], ['Gray rami to the sacral and coccygeal nerves (sympathetic supply of the lower limb); sacral splanchnic nerves to the inferior hypogastric plexus', '灰交通支至薦與尾神經（下肢的交感支配）；薦內臟神經至下腹下神經叢']));
    // ---------- hypogastric nerve and inferior hypogastric (pelvic) plexus, pelvic splanchnic nerves
    const re = 'Rectum', R = U.mesh(re), rc = mul(add(R.lo, R.hi), .5);
    const ihpC = U.onSurface(re, P(sx * .03, rc[1] - .005, rc[2]), .004);
    // starts inside the lower corner of its side of the superior hypogastric plexus (the plexus strand runs on into it), so the two tubes join without a seam
    const shpC = shpGeom.lower(sx);
    const hyp = [lerp(shpGeom.aboveLower(sx), shpC, .4), shpC, add(shpC, P(sx * .0025, -.006, -.002)), U.onSurface(sacrum, P(sx * .016, sTop - .03, -.02), .006), lerp(U.onSurface(sacrum, P(sx * .018, sTop - .055, -.03), .008), ihpC, .5), ihpC];
    tubeSpec(`${S.w} hypogastric nerve`, `${S.zh}下腹神經`, [{pts: hyp, r: [.00115, .00115], samples: 30, flare: [{r: .0013, len: .006}, null]}], nerveCard(['From the superior hypogastric plexus in front of L5', '由 L5 前方的上腹下神經叢發出'], ['Descends into the pelvis in front of the sacrum, medial to the internal iliac vessels, to the inferior hypogastric plexus beside the rectum (schematic model)', '在薦骨前方、髂內血管內側下行入骨盆，至直腸旁的下腹下神經叢（示意模型）'], ['Sympathetic fibres to the pelvic viscera: ejaculation, the internal urethral sphincter, vasoconstriction', '至盆腔臟器的交感纖維：射精、尿道內括約肌、血管收縮']), {cap: 1e9});   // cap: not simplified (a coarse copy turns the rounded start and the join with the plexus into steps)
    const ihpPts = [-1, 0, 1].map(k => U.onSurface(re, P(sx * .028, rc[1] - .005 + k * .012, rc[2] + k * .006), .004));
    const plexTubes = [{pts: ihpPts, r: [.0016, .0016], samples: 20}, {pts: [ihpPts[0], add(ihpPts[1], P(sx * .004, 0, .008)), ihpPts[2]], r: [.0011, .0011], samples: 16}];
    tubeSpec(`${S.w} inferior hypogastric plexus`, `${S.zh}下腹下神經叢`, plexTubes, nerveCard(['Hypogastric nerve (sympathetic), pelvic splanchnic nerves S2–S4 (parasympathetic) and sacral splanchnic nerves', '下腹神經（交感）、骨盆內臟神經 S2–S4（副交感）與薦內臟神經'],
      ['A flat network on the side of the rectum and (in the female) the cervix and vaginal fornix, also called the pelvic plexus (骨盆神經叢) (schematic model)', '位於直腸側方（女性另在子宮頸與陰道穹窿旁）的扁平神經網，又稱骨盆神經叢（示意模型）'], ['Supplies the rectum, bladder, prostate or uterus and vagina and the erectile tissue; injured in pelvic surgery (urinary and sexual dysfunction)', '支配直腸、膀胱、前列腺或子宮與陰道及勃起組織；盆腔手術損傷可致排尿與性功能障礙']));
    const psn = F.slice(1, 4).map(f => ({pts: curve(out2(f, .008), ihpPts[1], P(0, -.004, .006)), r: [.0009, .0009], samples: 18}));
    if (psn.length) tubeSpec(`${S.w} pelvic splanchnic nerves`, `${S.zh}骨盆內臟神經`, psn, nerveCard(['Anterior rami of S2–S4 (preganglionic parasympathetic)', '第二至第四薦神經前支（節前副交感）'], ['Run forwards from the sacral rami to the inferior hypogastric plexus (schematic model)', '由薦神經前支向前至下腹下神經叢（示意模型）'], ['Parasympathetic supply of the pelvic viscera and the descending and sigmoid colon: micturition, defaecation, erection', '盆腔臟器與降結腸、乙狀結腸的副交感支配：排尿、排便、勃起']));
  }
  // ---------- superior hypogastric plexus, in front of L5 and the promontory, below the aortic bifurcation
  // A flat network (schematic): a right and a left strand from the top corners (the aortic plexus strands end there; abdomen-nerves.mjs and lumbar-splanchnic.mjs read the
  // corners as the first point of tubes 0 and 1) down and slightly inwards to the lower corners, where the hypogastric nerves begin; two oblique cross strands make
  // the net. Every end of a strand lies inside a wider strand or nerve; the top corners are also rounded (`round`), since the aortic plexus above is not shown in
  // every view (the pelvic-organ sub-region).
  {
    const R = shpGeom.side(-1), L = shpGeom.side(1), on = shpGeom.on;
    // the two cross strands run obliquely from the upper part of one side strand to the lower part of the other and cross in front of the middle of L5 (an X, which reads
    // as a network rather than the rungs of a ladder)
    const cross = sx => { const a = sx < 0 ? R : L, b = sx < 0 ? L : R; return [a[1], on(sx * .0012, .0105, .001), on(-sx * .0012, .0093, .001), b[3]]; };
    tubeSpec('Superior hypogastric plexus', '上腹下神經叢', [
      // a side strand is one tube with the aortic plexus strand above it and the hypogastric nerve below it (chainTubes: one common path, cut into the three
      // structures at shared rings, so there is no gap, step or overlap at either joint); it begins as thick as the aortic plexus strand (0.8 mm) and widens to
      // 1.3 mm over 4 mm, and the hypogastric nerve below begins at the same 1.3 mm and narrows to its own 1.15 mm over 6 mm (above the L5/S1 disc, which a 1.3 mm
      // nerve would touch)
      ...[R, L].map(pts => ({pts, r: [.0013, .0013], samples: 60, flare: [{r: .0008, len: .004}, null]})),
      ...[-1, 1].map(sx => ({pts: cross(sx), r: [.001, .001], samples: 16, sides: 16, round: [true, true]}))],   // rounded ends and 16 sides: no flat cap or jagged seam where a strand runs into another at a shallow angle
      nerveCard(['Continuation of the aortic plexus below the aortic bifurcation, with the lumbar splanchnic nerves', '腹主動脈分叉以下主動脈叢的延續，並接受腰內臟神經'], ['Lies in front of L5 and the sacral promontory between the common iliac arteries and divides into the right and left hypogastric nerves (schematic model)', '位於 L5 與薦骨岬前方、兩側總髂動脈之間，分為左右下腹神經（示意模型）'], ['Presacral neurectomy for pelvic pain; injured in aortic and rectal surgery (retrograde ejaculation)', '盆腔痛可作薦前神經切除；主動脈與直腸手術損傷可致逆行射精']), {parent: LUMBAR[4], cap: 1e9});   // cap: not simplified (a coarse copy collapses the rounded and narrowed ends into points and steps)
  }
  clearTubes(U, out);
  // each hypogastric nerve continues its side strand of the superior hypogastric plexus: it starts on the strand's (moved) last point, leaves it in the strand's own
  // direction, and goes on along its own path from its first point 1.5 mm or more past that end (moving it off the bones can leave a loop back up behind the strand
  // near its start, which showed as a ring); the two are then one tube cut at a shared ring (chainTubes; abdomen-nerves.mjs adds the aortic plexus strand above)
  const shpOut = out.find(s => s.name === 'Superior hypogastric plexus');
  for (const [k, w] of [[0, 'Right'], [1, 'Left']]) {
    const S = shpOut.tubes[k], strand = S.pts, nerve = out.find(s => s.name === `${w} hypogastric nerve`).tubes[0], end = strand[strand.length - 1];
    const u = unit(sub(end, strand[strand.length - 2]));
    const rest = nerve.pts.filter((p, n) => n > 0 && dot(sub(p, end), u) > .0015);
    // a smooth curve (cubic Hermite) from the strand's end, in the strand's direction, to the second of those points, in the direction the path has there; after
    // it the nerve is straight between its points, as it was built before (one ring a point), so its course past the joint stays as it was
    const P1 = rest[1], L1 = len(sub(P1, end)), m0 = mul(u, L1), m1 = mul(unit(sub(rest[2], rest[0])), L1), steps = Math.max(4, Math.ceil(L1 / .0004));
    const head = Array.from({length: steps}, (_, i) => { const t = i / steps, t2 = t * t, t3 = t2 * t;
      return add(add(mul(end, 2 * t3 - 3 * t2 + 1), mul(m0, t3 - 2 * t2 + t)), add(mul(P1, -2 * t3 + 3 * t2), mul(m1, t3 - t2))); });
    nerve.pts = [...head, ...rest.slice(1)]; nerve.linear = true;
    chainTubes([S, nerve]);
  }
  return out;
}

/** The bone clearance of the tubes above, also used by scripts/paokao-structures/abdomen-nerves.mjs (`more`: further bones to keep clear of, checked first). */
export function clearTubes(U, out, more = []) {
  // Keep every tube out of the bones it runs beside (the stability check counts a nerve wall 2 mm or more inside a bone): sample each tube's path as the tube builder does, move
  // any point that is inside (or within its radius plus 1 mm of) a vertebra, disc, the sacrum (both versions) or the 12th rib out along the surface normal, smooth, and repeat;
  // the moved path becomes the tube's control points (one per sample).
  const obstacles = [...more, 'Twelfth thoracic vertebra', ...LUMBAR, ...['first', 'second', 'third', 'fourth', 'fifth'].map(n => `Intervertebral disk of ${n} lumbar vertebra`), 'Sacrum @male', 'Sacrum @female', 'Right twelfth rib', 'Left twelfth rib', 'Right hip bone', 'Left hip bone', 'Right hip bone @female', 'Left hip bone @female'].map(n => {
    const pts = pointsOf(U.mesh(n)), lo = [0, 1, 2].map(a => Math.min(...pts.map(p => p[a])) - .02), hi = [0, 1, 2].map(a => Math.max(...pts.map(p => p[a])) + .02);
    return {n, lo, hi};
  });
  const clear = (p, r) => {
    // every bone face within 12 mm counts on its own nearest face (as in the stability check, a point is inside when it lies behind that face; the disc meshes' normals are
    // not reliable further away); the pushes add up, so a tube in the groove between two bones (a disc and the sacrum) moves out of both at once
    for (let it = 0; it < 12; it++) {
      let move = [0, 0, 0], any = false;
      for (const o of obstacles) {
        if (p.some((v, a) => v < o.lo[a] || v > o.hi[a])) continue;
        const c = U.surf(o.n, p);
        if (len(sub(p, c)) > .012) continue;
        const nrm = unit(sub(U.onSurface(o.n, p, 1), c)), h = dot(sub(p, c), nrm);
        if (h < r + .0012) { move = add(move, mul(nrm, r + .0016 - h)); any = true; }
      }
      if (!any) break;
      p = add(p, move);
    }
    return p;
  };
  const sample = (P, samples) => {
    const n = P.length, at = i => P[Math.max(0, Math.min(n - 1, i))], path = [];
    for (let s = 0; s < n - 1; s++) for (let k = 0; k < samples / (n - 1); k++) {
      const t = k / (samples / (n - 1)), p0 = at(s - 1), p1 = at(s), p2 = at(s + 1), p3 = at(s + 2);
      path.push([0, 1, 2].map(a => .5 * ((2 * p1[a]) + (-p0[a] + p2[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * t ** 3)));
    }
    path.push(P[n - 1]);
    return path;
  };
  for (const spec of out) for (const t of spec.tubes) {
    let path = sample(t.pts, t.samples ?? 24);
    const rad = i => t.r[0] + ((t.r[1] ?? t.r[0]) - t.r[0]) * i / (path.length - 1);
    for (let pass = 0; pass < 3; pass++) {
      path = path.map((p, i) => i === 0 && t.pin0 ? p : clear(p, rad(i)));   // pin0: the tube starts inside a ganglion of the atlas, which stays where it is
      if (pass < 2) path = path.map((p, i) => i === 0 || i === path.length - 1 ? p : lerp(p, lerp(path[i - 1], path[i + 1], .5), .5));
    }
    // then the wall itself, as the stability check sees it: a wall vertex behind a bone face (within 8 mm) moves its ring out by that much plus 1.5 mm
    const sides = t.sides ?? 12;
    for (let pass = 0; pass < 14; pass++) {
      const g = U.tube(path, t.r[0], t.r[1] ?? t.r[0], path.length - 1, sides), P = g.positions, shift = path.map(() => null);
      for (let v = 0; v < P.length / 3; v++) {
        const q = [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]], i = Math.floor(v / sides);
        if (i >= path.length) break;
        // every bone within 8 mm whose face the vertex lies behind (not only the nearest): a ring in the notch between a vertebra and its disc then leaves both in one move
        for (const o of obstacles) {
          if (q.some((x, a) => x < o.lo[a] || x > o.hi[a])) continue;
          const c = U.surf(o.n, q), d = len(sub(q, c));
          if (d < .0012 || d > .008) continue;
          const nrm = unit(sub(U.onSurface(o.n, q, 1), c));
          if (dot(sub(q, c), nrm) >= 0) continue;
          // the largest move per bone, added over the bones
          const m = mul(nrm, d + .0015), per = (shift[i] ??= new Map()), had = per.get(o.n);
          if (!had || len(m) > len(had)) per.set(o.n, m);
        }
      }
      if (!shift.some(Boolean)) break;
      path = path.map((p, i) => shift[i] && !(i === 0 && t.pin0) ? [...shift[i].values()].reduce(add, p) : p);
    }
    t.pts = path; t.samples = path.length - 1;
  }
}
