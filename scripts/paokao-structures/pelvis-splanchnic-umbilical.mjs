// Pelvic structures of the exam list the atlas lacks (missing-3d-triage RS-P-0001 and RS-P-0005, and the superior vesical artery), schematic models built from structures that are already there:
// - sacral splanchnic nerves: short sympathetic branches from the sacral ganglia of the sacral sympathetic trunk (S2–S4 levels) forwards and outwards to the inferior
//   hypogastric plexus beside the rectum; both ends lie on the schematic nerves of scripts/paokao-structures/lumbosacral-plexus.mjs;
// - patent part of the umbilical artery: the first, still open stretch of the umbilical artery, from the anterior trunk of the internal iliac artery forwards along the
//   side wall of the pelvis to the side of the bladder, where the superior vesical arteries leave it; beyond, it continues as the medial umbilical ligament (the obliterated
//   part, drawn in the organ models, which begins at this end); with the superior vesical artery from its last stretch to the upper part of the bladder.
// Appended last in scripts/lib/paokao-build.mjs so no earlier structure changes its id.
import {sub, add, mul, unit, len, lerp} from '../lib/paokao-util.mjs';
import {dot} from '../lib/bone-regions.mjs';
import {centrelinesOf} from '../lib/leg-centreline.mjs';
import {clearTubes} from './lumbosacral-plexus.mjs';

const SIDES = [{w: 'Right', zh: '右', sx: -1}, {w: 'Left', zh: '左', sx: 1}];

const CARD = {
  vesical: {
    origin: ['The patent part of the umbilical artery, beside the bladder (often two or three small branches)', '臍動脈開放部，在膀胱側面發出（常有二至三條小支）'],
    course: ['Runs down and inwards over the upper part of the bladder under the peritoneum (schematic model: one branch drawn on each side)', '在腹膜下向下內走到膀胱上部（示意模型：每側畫出一支）'],
    supply: ['The upper part of the bladder and the lowest part of the ureter; in the male it may give the artery to the ductus deferens', '膀胱上部與輸尿管最下段；男性可發出輸精管動脈'],
  },
  nerve: {
    origin: ['The sacral ganglia of the sympathetic trunk, on the pelvic surface of the sacrum', '薦骨盆面上交感神經幹的薦神經節'],
    course: ['Short branches that run forwards and outwards from the sacral part of the sympathetic trunk to the inferior hypogastric plexus beside the rectum (schematic model: three branches drawn at the S2–S4 levels)', '由交感神經幹薦段發出的短支，向前、向外至直腸旁的下腹下神經叢（示意模型：在 S2–S4 高度畫出三支）'],
    supply: ['Sympathetic fibres to the pelvic viscera through the inferior hypogastric plexus, mainly to their blood vessels; not to be confused with the pelvic splanchnic nerves (S2–S4 anterior rami, parasympathetic)', '經下腹下神經叢把交感纖維送到盆腔臟器，主要分布於其血管；勿與骨盆內臟神經（S2–S4 前支，副交感）混淆'],
  },
  artery: {
    origin: ['The anterior trunk of the internal iliac artery', '內髂動脈前幹'],
    course: ['Runs forwards on the side wall of the pelvis, above the obturator nerve and vessels, to the side of the bladder; there it gives the superior vesical arteries and continues as the medial umbilical ligament, the closed remnant of the fetal umbilical artery (schematic model)', '沿骨盆側壁向前，位於閉孔神經與閉孔血管上方，至膀胱側面；在此發出上膀胱動脈，之後延續為臍內側韌帶，即胎兒臍動脈閉鎖後的遺跡（示意模型）'],
    supply: ['Through the superior vesical arteries: the upper part of the bladder, and in the male often the artery to the ductus deferens; in the fetus the whole vessel carries blood to the placenta', '經上膀胱動脈供應膀胱上部，男性常另發出輸精管動脈；胎兒時整條血管把血液送往胎盤'],
  },
};

// a gentle curve from a to b bulging towards `bulge`
const curve = (a, b, bulge = [0, 0, 0], n = 4) => Array.from({length: n + 1}, (_, i) => { const t = i / n, m = Math.sin(Math.PI * t); return add(lerp(a, b, t), mul(bulge, m)); });

export default function pelvisSplanchnicUmbilical(U, specs) {
  const out = [], byName = n => { const s = specs.find(x => x.name === n); if (!s) throw new Error(`pelvis-splanchnic-umbilical: ${n} not built`); return s; };
  const dLow = U.mesh('Intervertebral disk of fifth lumbar vertebra').lo[1];
  for (const S of SIDES) {
    const sx = S.sx;
    // ---------- sacral splanchnic nerves: from the trunk at the S2, S3 and S4 levels (the heights of the sacral ganglia in lumbosacral-plexus.mjs) to the plexus
    const trunk = byName(`${S.w} sacral sympathetic trunk`).tubes[0].pts, ihp = byName(`${S.w} inferior hypogastric plexus`).tubes[0].pts;
    const tubes = [dLow - .035, dLow - .062, dLow - .085].map((y, k) => {
      const a = trunk.reduce((b, p) => Math.abs(p[1] - y) < Math.abs(b[1] - y) ? p : b);
      // the upper branch ends at the top of the plexus, the lower two a third and two thirds of the way down it (the plexus lies on the side of the rectum, below the trunk's S2 level)
      const top = ihp[0][1] > ihp[ihp.length - 1][1] ? ihp : [...ihp].reverse(), b = top[Math.round((top.length - 1) * k / 3)];
      return {pts: curve(a, b, [0, -.002, .006]), r: [.0008, .0007], samples: 16};
    });
    out.push({name: `${S.w} sacral splanchnic nerves`, zh: `${S.zh}薦內臟神經`, system: 'nervous', kind: 'nerve', tubes, card: CARD.nerve, refs: []});
  }
  clearTubes(U, out);
  // then off the rectum: the branches pass beside it to the plexus on its side, so any sample point within the tube radius plus 1.5 mm of its wall moves out along the wall's normal
  // (the last point stays on the plexus)
  for (const s of out) for (const t of s.tubes) t.pts = t.pts.map((p, i) => {
    if (i === t.pts.length - 1) return p;
    for (let it = 0; it < 6; it++) {
      const c = U.surf('Rectum', p), nrm = unit(sub(U.onSurface('Rectum', p, 1), c)), h = dot(sub(p, c), nrm);
      if (h >= .0008 + .0015) break;
      p = add(p, mul(nrm, .0008 + .0018 - h));
    }
    return p;
  });
  // smooth out the steps the push leaves (ends fixed), then off the bones once more (low on the sacrum the rectum lies close in front of the bone: the bone wins)
  for (const s of out) for (const t of s.tubes) for (let k = 0; k < 6; k++) t.pts = t.pts.map((p, i, a) => i === 0 || i === a.length - 1 ? p : lerp(p, lerp(a[i - 1], a[i + 1], .5), .6));
  clearTubes(U, out);
  for (const S of SIDES) {
    const sx = S.sx, parent = `${S.w} internal iliac artery`;
    // ---------- patent part of the umbilical artery: from the internal iliac artery forwards to the side of the bladder
    // the point of the parent's centre line nearest the start of the medial umbilical ligament of the organ models; the branch leaves from its wall towards the front
    const lines = U.find(parent).flatMap(e => centrelinesOf(e.load()));
    const want = [sx * .03, .94, -.03];
    let best = null;
    for (const l of lines) for (const r of l) if (!best || len(sub(r.c, want)) < len(sub(best.c, want))) best = r;
    if (!best) throw new Error(`pelvis-splanchnic-umbilical: no centre line for ${parent}`);
    const origin = add(best.c, mul(unit([0, -.3, 1]), (best.r ?? .003) * .55));
    // forwards and down on the side wall to the side of the bladder
    // it ends 5 mm from the upper outer side of the bladder, where the superior vesical arteries arise
    const end = U.onSurface('Urinary bladder', [sx * .032, .908, -.004], .005);
    const pts = [origin, add(origin, [sx * .002, -.008, .010]), [sx * .036, .918, -.016], end];
    out.push({name: `${S.w} patent part of umbilical artery`, zh: `${S.zh}臍動脈開放部`, system: 'arterial', kind: 'artery', parent, tubes: [{pts, r: [.0016, .0013], samples: 30}], card: CARD.artery, refs: []});
    // ---------- superior vesical artery: from the last stretch of the patent part (its wall, on the side of the bladder) down and inwards onto the upper part of the bladder,
    // ending on its surface
    const on = lerp(pts[2], end, .7), to = U.onSurface('Urinary bladder', [sx * .016, .912, -.002], .0012);
    const o = add(on, mul(unit(sub(to, on)), .0014 * .55));
    out.push({name: `${S.w} superior vesical artery`, zh: `${S.zh}上膀胱動脈`, system: 'arterial', kind: 'artery', parent: `${S.w} patent part of umbilical artery`,
      tubes: [{pts: [o, add(lerp(o, to, .5), [0, .003, 0]), to], r: [.0009, .0007], samples: 20}], card: CARD.vesical, refs: []});
  }
  return out;
}
