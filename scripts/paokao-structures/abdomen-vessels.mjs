// Vessels of the abdomen and pelvis that the atlas lacks (schematic): each is one continuous tube along a smooth centre line. It starts on the axis (or the wall) of its
// real parent vessel, follows the standard course between the neighbouring structures (points placed in the gap between them, measured on the atlas meshes) and ends on
// the organ it supplies or drains. Course per the public sources listed in public/ATTRIBUTION.md; please check the positions by eye.
//   oesophageal branches   left gastric artery (at the cardia) and left inferior phrenic artery (at the hiatus) → the abdominal oesophagus
//   oesophageal vein       abdominal oesophagus → down on the front of the cardia → the left gastric vein (portal side of the porto-systemic anastomosis)
//   median sacral artery   back of the aorta just above its bifurcation → down the front of L5 and the sacrum (midline)
//   iliolumbar artery      posterior trunk of the internal iliac artery → up and laterally behind psoas → iliac fossa (iliac branch) and psoas (lumbar branch)
//   inferior vesical       anterior trunk of the internal iliac artery → base of the bladder, seminal vesicle and prostate (male)
//   lumbar azygos vein     back of the inferior vena cava at L2 → up on the right front of L1 and T12 → the lower end of the azygos vein
//   superficial circumflex iliac vein   lateral groin, below and parallel to the inguinal ligament (with the artery of the same name) → the top of the great saphenous vein
//   deep circumflex iliac vein          inner side of the iliac crest → anterior superior iliac spine → behind the inguinal ligament → lower end of the external iliac vein
import {sub, add, mul, unit, len, lerp, dot} from '../lib/paokao-util.mjs';
import {closest} from '../lib/heart-geom.mjs';
import {quizModule} from '../quiz-modules.mjs';
const {shiftAt: ivcShiftAt} = await quizModule('app/biomechanics-v2/ivc-shift.ts');

const SIDES = [{w: 'Right', l: 'right', sx: -1, zh: '右'}, {w: 'Left', l: 'left', sx: 1, zh: '左'}];

export default function abdomenVessels(U, built = []) {
  const out = [];
  const signed = (name, p) => { const c = closest(U.mesh(name), p), d = len(sub(p, c.point)); return dot(sub(p, c.point), c.normal) < 0 ? -d : d; };
  /** Point on the axis of vessel `name` nearest `seed` that lies clear of every mesh of `avoid` (a branch leaves its parent outside the organ it enters). */
  const startOn = (name, seed, avoid = [], clear = .0015) => {
    const list = [...U.V(name)].sort((a, b) => len(sub(a, seed)) - len(sub(b, seed)));
    for (const v of list.slice(0, 4000)) { const c = U.cen(name, v, .003); if (avoid.every(o => !U.has(o) || signed(o, c) > clear)) return c; }
    throw new Error(`startOn: no free point on ${name} near ${seed}`);
  };
  const wall = (organ, p, off = .0006) => U.onSurface(organ, p, off);
  /** The free point near `p` in the gap between the meshes `names` (outside all of them and of `avoid`). */
  const gap = (names, p, avoid = [], r = .008) => U.locate(names.filter(U.has), p, {r, step: .002, avoid: avoid.filter(U.has)});
  /** Spine meshes a retroperitoneal vessel must stay clear of (vertebrae, discs, sacrum). */
  const SPINE = ['Twelfth thoracic vertebra', 'Intervertebral disk', ...['First', 'Second', 'Third', 'Fourth', 'Fifth'].flatMap(n => [`${n} lumbar vertebra`, `Intervertebral disk of ${n.toLowerCase()} lumbar vertebra`]), 'Sacrum'].filter(n => U.has(n));
  /** Push `p` out of the spine meshes until it lies at least `margin` outside every one of them (so the tube wall does not cut into the bone or disc). */
  /** Signed distance to a spine mesh, trusted only close to it (the sign of a far point is meaningless on these open meshes). */
  const near = (n, p) => { const c = closest(U.mesh(n), p), d = len(sub(p, c.point)); return d > .012 ? d : dot(sub(p, c.point), c.normal) < 0 ? -d : d; };
  /** Horizontal direction from the middle of the vertebral body at the height of `p` towards `p` (the way to step out of the column). */
  const outOfColumn = p => {
    const slab = []; for (const n of SPINE) for (const v of U.V(n)) if (Math.abs(v[1] - p[1]) < .008 && Math.abs(v[0]) < .04) slab.push(v);
    const zf = Math.max(...slab.map(v => v[2])), body = slab.filter(v => v[2] > zf - .03), c = body.reduce((q, v) => [q[0] + v[0] / body.length, 0, q[2] + v[2] / body.length], [0, 0, 0]);
    return unit([p[0] - c[0], 0, p[2] - c[2]]);
  };
  /** `p0` moved straight out of the column (in 0.5 mm steps, at most 12 mm) until it lies at least `margin` outside every vertebra and disc; a fixed `dir` overrides the way out. */
  const clearOfSpine = (p0, margin, dir = null) => {
    const d = dir ?? outOfColumn(p0); let p = p0;
    for (let k = 0; k < 24; k++) { if (SPINE.every(n => near(n, p) >= margin)) return p; p = add(p, mul(d, .0005)); }
    return p0;
  };
  /** Control points with `parts` - 1 extra points between neighbours (to hold the curve between them), every point after the first (and, with `keepLast`, before the last) pushed clear of the spine. */
  const clearPath = (pts, margin, {keepLast = false, skipFirstMid = false, dir = null, parts = 2} = {}) => {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      if (!(skipFirstMid && i === 1)) for (let k = 1; k < parts; k++) out.push(clearOfSpine(lerp(pts[i - 1], pts[i], k / parts), margin, dir));
      out.push(keepLast && i === pts.length - 1 ? pts[i] : clearOfSpine(pts[i], margin, dir));
    }
    return out;
  };
  const A = 'arterial';
  const artery = (name, zh, parent, tubes, card, extra = {}) => out.push({name, zh, system: A, kind: 'artery', parent, tubes, card, refs: [], ...extra});
  const vein = (name, zh, parent, tubes, card, extra = {}) => out.push({name, zh, system: 'venous', kind: 'vein', parent, tubes, card, refs: [], ...extra});

  // ---------------- oesophageal branches of the left gastric and left inferior phrenic arteries (abdominal oesophagus)
  {
    const E = 'Esophagus', em = U.mesh(E);
    /** Centre of the oesophagus at height y (the mean of its outline in the horizontal plane through y). */
    const centre = y => { const P = em.positions, I = em.indices, pts = []; for (let t = 0; t < I.length; t += 3) for (const [i, j] of [[0, 1], [1, 2], [2, 0]]) { const a = I[t + i] * 3, b = I[t + j] * 3; if ((P[a + 1] - y) * (P[b + 1] - y) < 0) { const k = (y - P[a + 1]) / (P[b + 1] - P[a + 1]); pts.push([P[a] + k * (P[b] - P[a]), y, P[a + 2] + k * (P[b + 2] - P[a + 2])]); } } return pts.reduce((c, p) => add(c, mul(p, 1 / pts.length)), [0, 0, 0]); };
    /** Point on the wall of the oesophagus at height y on the side `dir` (horizontal), lifted off it. */
    const side = (y, dir, lift = .0011) => wall(E, add(centre(y), mul(unit(dir), .02)), lift);
    const lga = 'Left gastric artery', o = startOn(lga, U.extreme(lga, [0, 1, 0]), ['Stomach']);
    // the lower oesophagus of the model runs inside the stomach mesh up to about 1.215 m: the branch climbs on the front of the cardia and reaches the oesophagus above it
    artery('Esophageal branch of left gastric artery', '左胃動脈食道支', lga, [{pts: [o, wall('Stomach', add(o, [-.004, .007, -.003]), .0025), wall('Stomach', add(o, [-.007, .012, -.008]), .0025), side(1.222, [.2, 0, 1]), side(1.232, [.2, 0, 1])], r: [.0007, .0004]}],
      {origin: ['Left gastric artery, where it reaches the cardia', '左胃動脈到達賁門處'], course: ['Ascends on the abdominal oesophagus and through the oesophageal hiatus', '沿腹段食道上行，穿過食道裂孔'], supply: ['The abdominal oesophagus; joins the oesophageal branches of the thoracic aorta', '腹段食道；與胸主動脈的食道支吻合']});
    const lipa = 'Left inferior phrenic artery', p0 = startOn(lipa, [.0255, 1.2082, -.0139], [E, 'Stomach']);
    artery('Esophageal branch of left inferior phrenic artery', '左下膈動脈食道支', lipa, [{pts: [p0, lerp(p0, side(1.214, [.7, 0, -1]), .5), side(1.214, [.7, 0, -1]), side(1.224, [.5, 0, -1])], r: [.0006, .0004]}],
      {origin: ['Left inferior phrenic artery, near the oesophageal hiatus', '左下膈動脈，靠近食道裂孔'], course: ['Passes medially to the back and left side of the abdominal oesophagus', '向內側走到腹段食道的後面與左側'], supply: ['The abdominal oesophagus and the cardia', '腹段食道與賁門']});
    // oesophageal vein: from the abdominal oesophagus down on the front of the cardia, a little to the left of the artery, into the upper end of the left gastric vein
    const lgv = 'Left gastric vein', v0 = startOn(lgv, U.extreme(lgv, [0, 1, 0]), ['Stomach']);
    vein('Esophageal vein', '食道靜脈', lgv, [{pts: [v0, wall('Stomach', add(v0, [.001, .007, -.003]), .0025), wall('Stomach', add(v0, [.001, .012, -.008]), .0025), side(1.224, [.5, 0, 1]), side(1.236, [.5, 0, 1])], r: [.0008, .0005], samples: 30}],
      {origin: ['Veins of the wall of the lower oesophagus (a submucosal plexus)', '食道下段管壁的靜脈（黏膜下靜脈叢）'], course: ['Descend on the abdominal oesophagus and the cardia and end in the left gastric vein; above, they connect with the oesophageal tributaries of the azygos system', '沿腹段食道與賁門下行，注入胃左靜脈；向上與奇靜脈系統的食道支相通'], supply: ['The lower oesophagus; a site of porto-systemic anastomosis (oesophageal varices in portal hypertension)', '食道下段；為門靜脈與體靜脈吻合處（門脈高壓時形成食道靜脈曲張）']});
  }

  // ---------------- median sacral artery: from the back of the aorta above its bifurcation, down the midline of L5, the sacrum and the coccyx
  {
    const ao = 'Abdominal aorta', bottom = U.extreme(ao, [0, -1, 0]), o = startOn(ao, add(bottom, [0, .006, -.008]), ['Fifth lumbar vertebra']);
    const front = (bone, y, off = .0013) => wall(bone, U.extreme(bone, [0, 0, 1], {x: [-.008, .008], y: [y - .004, y + .004]}), off);
    const path = [o, front('Fifth lumbar vertebra', 1.01, .0022), front('Fifth lumbar vertebra', .995, .0022), front('Sacrum', .975), front('Sacrum', .955), front('Sacrum', .935), front('Sacrum', .915)];
    artery('Median sacral artery', '正中薦動脈', ao, [{pts: clearPath(path, .0016, {skipFirstMid: true, dir: [0, 0, 1]}), r: [.0010, .0006], samples: 60}],
      {origin: ['Back of the abdominal aorta, just above its bifurcation', '腹主動脈後面，分叉處稍上方'], course: ['Descends in the midline in front of L4–L5, the sacrum and the coccyx', '在正中線沿第四、五腰椎、薦骨與尾骨前面下行'], supply: ['The sacrum and coccyx, the back of the rectum and the lowest lumbar region (small lumbar and lateral sacral branches)', '薦骨與尾骨、直腸後面與最下腰部（細小的腰支與薦外側支）']});
  }

  // ---------------- branches of the internal iliac artery: iliolumbar, inferior vesical (male)
  for (const S of SIDES) {
    const iia = `${S.w} internal iliac artery`, top = U.extreme(iia, [0, 1, 0]);
    // iliolumbar: from the back of the trunk, up and laterally behind psoas to the iliac fossa (iliac branch) and to psoas (lumbar branch)
    {
      const o = startOn(iia, add(top, [0, -.012, -.008]), []), bend = gap([`${S.w} psoas major`, 'Sacrum'], [S.sx * .045, 1.0, -.03], [`${S.w} hip bone`]);
      const iliac = wall(`${S.w} hip bone`, [S.sx * .075, .99, -.02], .002), lumbar = wall(`${S.w} psoas major`, [S.sx * .03, 1.0, -.015], .002);
      artery(`${S.w} iliolumbar artery`, `${S.zh}髂腰動脈`, iia, [{pts: [o, lerp(o, bend, .5), bend, iliac], r: [.0016, .0009]}, {pts: [bend, wall(`${S.w} psoas major`, lerp(bend, lumbar, .5), .003), lumbar], r: [.0011, .0007]}],
        {origin: ['Posterior trunk of the internal iliac artery', '內髂動脈後幹'], course: ['Ascends laterally in front of the sacro-iliac joint and behind the obturator nerve and the external iliac vessels, to the medial border of psoas, and divides into lumbar and iliac branches', '在薦髂關節前方、閉孔神經與髂外血管後方向外上行至腰大肌內側緣，分為腰支與髂支'], supply: ['Psoas major, quadratus lumborum and iliacus, the ilium and the cauda equina (spinal branch)', '腰大肌、腰方肌與髂肌、髂骨及馬尾（脊支）']});
    }
    // inferior vesical (male): to the base of the bladder, the seminal vesicle and the prostate
    {
      const sv = `${S.w} seminal vesicle`, o = startOn(iia, [S.sx * .03, .95, -.035], []), t = wall(sv, [S.sx * .03, .885, -.03], .0008), t2 = wall('Prostate', [S.sx * .015, .865, -.015], .0008);
      artery(`${S.w} inferior vesical artery`, `${S.zh}下膀胱動脈`, iia, [{pts: [o, gap([sv, 'Urinary bladder'], lerp(o, t, .5), ['Rectum']), t, t2], r: [.0010, .0006]}],
        {origin: ['Anterior trunk of the internal iliac artery (male; in the female the vaginal artery takes its place)', '內髂動脈前幹（男性；女性由陰道動脈取代）'], course: ['Runs medially and down to the base of the bladder', '向內下走到膀胱底'], supply: ['The base of the bladder, the lower ureter, the seminal vesicle, the ductus deferens and the prostate', '膀胱底、輸尿管下段、精囊、輸精管與前列腺']}, {sex: 'male'});
    }
  }

  // ---------------- lumbar azygos vein: from the back of the inferior vena cava at L2, up on the right front of L1 and T12, to the lower end of the azygos vein
  {
    const ivc = 'Inferior vena cava', az = 'Azygos vein', azLow = U.extreme(az, [0, -1, 0]);
    // the lower end of the atlas azygos vein is pressed into the T12–L1 disc: the new vein joins it on its axis 9 mm higher, where it is clear of the disc
    const azJoin = U.cen(az, add(azLow, [0, .009, 0]), .004);
    // the back wall of the vena cava is moved forward at load time at this height (app/biomechanics-v2/ivc-shift.ts): the origin moves with it, so the vein stays joined to it
    const o0 = U.onSurface(ivc, add(U.axisAt(ivc, 1.104, [-.02, 1.104, .008]), [.004, 0, -.02]), -.0008), o = add(o0, [0, 0, ivcShiftAt(o0[1] * 1e3, o0[2] * 1e3) / 1e3]);
    // in the gap on the right front of the vertebral bodies: clear of the bones, of the right psoas, of the right crus and of the inferior vena cava
    const free = t => gap(['First lumbar vertebra', 'Twelfth thoracic vertebra'], lerp(o, azLow, t), ['Second lumbar vertebra', 'Right psoas major', 'Diaphragm', 'Inferior vena cava'], .006);
    vein('Lumbar azygos vein', '腰奇靜脈', az, [{pts: clearPath([o, free(.3), free(.62), azJoin], .0018, {keepLast: true, parts: 6}), r: [.0010, .0011], samples: 40}],
      {origin: ['Back of the inferior vena cava (or the right ascending lumbar or right renal vein) at the level of L1–L2', '下腔靜脈後面（或右升腰靜脈、右腎靜脈），約第一至第二腰椎高度'], course: ['Ascends on the right front of the upper lumbar vertebral bodies, behind the right crus of the diaphragm, and continues as the azygos vein', '沿上位腰椎椎體右前方上行，在橫膈右腳後方，向上延續為奇靜脈'], supply: ['Links the inferior vena cava with the azygos vein: a collateral route to the heart when the inferior vena cava is blocked', '連接下腔靜脈與奇靜脈；下腔靜脈阻塞時成為回流心臟的側支通路']});
  }

  // ---------------- circumflex iliac veins
  for (const S of SIDES) {
    // superficial: lateral groin below and parallel to the inguinal ligament, beside the superficial circumflex iliac artery, into the top of the great saphenous vein
    {
      const gsv = `${S.w} great saphenous vein`, a = built.find(b => b.name === `${S.w} superficial circumflex iliac artery`)?.tubes?.[0]?.pts;
      if (!a) throw new Error(`abdomen vessels: ${S.w} superficial circumflex iliac artery not built yet`);
      const top = U.extreme(gsv, [0, 1, 0]), end = U.cen(gsv, add(top, [0, -.003, 0]), .004), off0 = p => add(p, [0, -.005, .0015]);
      // superficial to the external oblique near the anterior superior iliac spine (the vein lies in the superficial fascia)
      const off = p => { const q = off0(p), h = U.rayHit(`${S.w} external oblique`, q, [0, 0, 1])?.point; return h && h[2] - q[2] < .012 ? add(h, [0, 0, .003]) : q; };
      vein(`${S.w} superficial circumflex iliac vein`, `${S.zh}淺旋髂靜脈`, gsv, [{pts: [off(a.at(-1)), off(lerp(a.at(-1), a[1], .5)), off(a[1]), lerp(off(a[1]), end, .6), end], r: [.0005, .0010], samples: 24}],
        {origin: ['Superficial veins of the lateral groin and the region of the anterior superior iliac spine', '腹股溝外側與髂前上棘附近的淺靜脈'], course: ['Runs medially in the superficial fascia below and parallel to the inguinal ligament, beside the artery of the same name, and ends in the great saphenous vein near the saphenous opening', '在淺筋膜內與同名動脈並行，沿腹股溝韌帶下方向內走，在隱靜脈裂孔附近注入大隱靜脈'], supply: ['The skin and subcutaneous tissue of the lateral lower abdominal wall and the iliac region', '下腹壁外側與髂部的皮膚及皮下組織']});
    }
    // deep: from the inner side of the iliac crest forwards to the anterior superior iliac spine, then medially behind the inguinal ligament to the external iliac vein
    {
      const eiv = `${S.w} external iliac vein`, hip = `${S.w} hip bone`, low = U.extreme(eiv, [0, -1, .3]), o = startOn(eiv, add(low, [S.sx * .004, .008, 0]), []);
      // along the inner lip of the crest: from the top of the crest at the given distance behind the spine, a little medially and down, on the inner side of the ilium
      const asis = U.extreme(hip, [S.sx * .35, .25, 1]);
      const crest = dz => { const z = asis[2] - dz, top = U.extreme(hip, [0, 1, 0], {z: [z - .004, z + .004], x: S.sx > 0 ? [.03, .2] : [-.2, -.03]}); return wall(hip, add(top, [-S.sx * .010, -.008, 0]), .004); };
      const nearAsis = wall(hip, add(asis, [-S.sx * .008, -.004, -.004]), .0035);
      vein(`${S.w} deep circumflex iliac vein`, `${S.zh}深旋髂靜脈`, eiv, [{pts: [o, add(lerp(o, nearAsis, .4), [0, .006, -.004]), add(lerp(o, nearAsis, .75), [0, .005, -.006]), nearAsis, crest(.022), crest(.045), crest(.07)], r: [.0013, .0008], samples: 36}],
        {origin: ['Deep veins of the abdominal wall muscles along the iliac crest (usually two veins with the deep circumflex iliac artery, joining into one near the end)', '沿髂脊的腹壁肌肉深靜脈（通常兩條伴行深旋髂動脈，近末端合為一條）'], course: ['Runs forwards along the inner side of the iliac crest to the anterior superior iliac spine, then medially behind the inguinal ligament, crossing in front of the external iliac artery, and ends in the external iliac vein', '沿髂脊內側向前走到髂前上棘，再於腹股溝韌帶後方向內走，越過外髂動脈前面，注入外髂靜脈'], supply: ['The lower lateral abdominal wall muscles, iliacus and the iliac crest', '下外側腹壁肌肉、髂肌與髂脊']});
    }
  }
  // Free ends are rounded for these three as well (scripts/prepare-paokao.mjs reads roundEnds): the oesophageal vein and the lumbar azygos vein lie at chest height, which the end rounding skipped, and the end of the median sacral artery
  // lies beside the median sacral vein, which made the planner take it for a joint. Only a vessel of the same kind counts as a joint for them.
  for (const s of out) if (/^(?:Esophageal vein|Median sacral artery|Lumbar azygos vein)$/.test(s.name)) s.roundEnds = true;
  return out;
}
