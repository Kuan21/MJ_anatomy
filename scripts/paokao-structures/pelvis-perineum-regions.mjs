// The pelvic floor, the peritoneum of the pelvis, the perineum, the external genital surface, the lymph nodes and two autonomic and lymphatic landmarks named in
// the exam list (docs/required-structures/pelvis-perineum-genital-list.md), coloured on the surface of the muscle, organ, vessel, skin or bone they lie on or line:
// every mark is a patch cut from that mesh (kind 'region'), never a free-standing model. Spaces (the ischio-anal fossa and its recesses, the perineal pouches, the
// pudendal canal) are coloured on the walls that bound them. Male and female sets follow the atlas: the female pelvic bones, floor muscles and skin are separate meshes.
import {pointsOf, extremeOf, posteriorBorder, smoothLine, sub, add, mul, unit, len, dot} from '../lib/bone-regions.mjs';
import {surfaceMarks, W, THIN} from '../lib/surface-marks.mjs';

const LIFT = {area: .0005, part: .0007, band: .0009, line: .0011, point: .0013};
const SIDES = [{w: 'Left', zh: '左', sx: 1}, {w: 'Right', zh: '右', sx: -1}];

export default function pelvisPerineumRegions(U) {
  const {out, M, patch, ball, near, facing, all, any, card, box, emit} = surfaceMarks(U, LIFT);
  const sexed = (n, sex) => U.find(`${n} @${sex}`).length ? `${n} @${sex}` : n;
  // ---------- landmarks of the pelvic outlet, per sex: lower end of the symphysis, ischial tuberosities and spines, tip of the coccyx
  const K = {};
  for (const sex of ['male', 'female']) {
    const k = K[sex] = {};
    for (const S of SIDES) {
      const hb = sexed(`${S.w} hip bone`, sex), pts = pointsOf(M(hb));
      const IT = U.extreme(hb, [0, -1, -.35], {y: [.82, .90]});
      const front = pts.filter(p => p[2] > IT[2] + .03 && p[1] < IT[1] + .07), xm = Math.min(...front.map(p => Math.abs(p[0])));
      k[S.w] = {hb, IT, ISP: posteriorBorder(M(hb), IT).spine, SB: extremeOf(front.filter(p => Math.abs(p[0]) < xm + .003), [0, -1, 0])};
    }
    k.SB = mul(add(k.Left.SB, k.Right.SB), .5); k.SB[0] = 0;
    k.CT = sex === 'female' ? extremeOf(pointsOf(M('Coccyx')), unit([0, -1, .4])) : extremeOf(pointsOf(M('Sacrum @male')), unit([0, -1, .4]));
  }
  // signed distance (m) inside a convex polygon of the horizontal plane (x, z), positive inside
  const inPoly = poly => p => Math.min(...poly.map((a, i) => { const b = poly[(i + 1) % poly.length], ex = b[0] - a[0], ez = b[2] - a[2], l = Math.hypot(ex, ez); return ((p[0] - a[0]) * ez - (p[2] - a[2]) * ex) / l; }));
  const orient = poly => { const s = poly.reduce((t, a, i) => { const b = poly[(i + 1) % poly.length]; return t + (a[0] * b[2] - b[0] * a[2]); }, 0); return s < 0 ? poly : [...poly].reverse(); };

  // ---------- pelvic floor (levator ani and coccygeus; female copies of the levator ani in female mode)
  for (const sex of ['male', 'female']) {
    const lev = ['iliococcygeus', 'pubococcygeus', 'puborectalis'].flatMap(m => SIDES.map(S => sexed(`${S.w} ${m}`, sex))), cocc = SIDES.map(S => `${S.w} coccygeus`);
    const mc = (where, role) => card('Levator ani and coccygeus', '提肛肌與尾骨肌', where, role);
    emit(sex, {name: 'Pelvic floor', zh: '骨盆底', system: 'muscular', parent: 'Left iliococcygeus', geometry: patch([...lev, ...cocc], facing([0, 1, 0], -.05), LIFT.area),
      card: mc(['The funnel of muscle closing the lesser pelvis below: levator ani (pubococcygeus, puborectalis, iliococcygeus) and coccygeus with their fasciae (pelvic diaphragm; coloured on their upper, pelvic surface)', '封閉小骨盆下口的漏斗狀肌層：提肛肌（恥尾肌、恥骨直腸肌、髂尾肌）與尾骨肌及其筋膜（盆膈；著色於其上面、盆面）'], ['Supports the pelvic viscera and helps keep continence; pierced by the urethra, the vagina and the anal canal', '承托盆腔臟器、協助控制排尿排便；尿道、陰道與肛管穿過'])});
    const ic = SIDES.map(S => sexed(`${S.w} iliococcygeus`, sex)), R = box('Rectum');
    const other = o => o === ic[0] ? ic[1] : ic[0], gap = U.distTo(ic[1])(extremeOf(pointsOf(M(ic[0])), [-1, 0, 0]));
    emit(sex, {name: 'Iliococcygeal raphe', zh: '髂尾中縫', system: 'muscular', parent: 'Left iliococcygeus', geometry: patch(ic, (p, n, o) => Math.min(W + Math.min(.006, gap) - U.distTo(other(o))(p), .008 - Math.abs(p[0]), R.lo[2] + .01 - p[2]), LIFT.line, THIN),
      card: mc(['The midline seam behind the anorectal junction where the iliococcygeus muscles of the two sides meet, running back to the coccyx (anococcygeal raphe)', '肛直腸交界後方、兩側髂尾肌在中線交會成的縫，向後延至尾骨（肛尾縫）'], ['Part of the anococcygeal body that anchors the back of the pelvic floor', '屬肛尾體的一部分，固定骨盆底後部'])});
    // the urogenital hiatus: the free medial borders of pubococcygeus and puborectalis in front of the rectum
    const front = ['pubococcygeus', 'puborectalis'].flatMap(m => SIDES.map(S => sexed(`${S.w} ${m}`, sex)));
    const rimPts = SIDES.map(S => { const ps = front.filter(n => n.startsWith(S.w)).flatMap(n => pointsOf(M(n))).filter(p => p[2] > R.hi[2] - .004), line = [];
      for (let z = Math.min(...ps.map(p => p[2])); z < Math.max(...ps.map(p => p[2])); z += .003) { const sl = ps.filter(p => Math.abs(p[2] - z) < .002); if (sl.length) line.push(sl.reduce((a, p) => Math.abs(p[0]) < Math.abs(a[0]) ? p : a)); }
      return smoothLine(line, 1, 1); });
    emit(sex, {name: 'Urogenital hiatus', zh: '泌尿生殖裂孔', system: 'muscular', parent: 'Left pubococcygeus', geometry: patch(front, p => W + .0005 - Math.min(...rimPts.map(l => l.length > 1 ? near(l, 0)(p) * -1 : 1)), LIFT.line, THIN),
      card: mc(['The gap in front between the medial borders of the two levator ani muscles (the line marks those borders)', '前方兩側提肛肌內側緣之間的裂隙（線標示其邊緣）'], [sex === 'male' ? 'Transmits the urethra (and the prostate sits above it)' : 'Transmits the urethra and the vagina; widens after childbirth (prolapse)', sex === 'male' ? '尿道通過（前列腺位於其上）' : '尿道與陰道通過；分娩後變寬（脫垂）'])});
  }
  {
    const re = 'Rectum', R = box(re);
    emit(null, {name: 'Anal aperture', zh: '肛門口', system: 'digestive', parent: re, geometry: patch([re], p => Math.min(p[1] - R.lo[1] + .0002, R.lo[1] + 2 * W - p[1]), LIFT.line, THIN),
      card: card('Anal canal (lowest part of the rectum mesh)', '肛管（直腸模型最下段）', ['The external opening of the anal canal (anus) in the anal triangle of the perineum; the line marks its rim', '肛管在會陰肛門三角的外口（肛門）；線標示其邊緣'], ['Closed at rest by the internal and external anal sphincters', '靜止時由肛門內、外括約肌關閉'])});
  }

  // ---------- peritoneum of the pelvis, coloured on the organs and walls it covers
  for (const sex of ['male', 'female']) {
    const bl = sexed('Urinary bladder', sex), B = box(bl), hw = (B.hi[0] - B.lo[0]) / 2, bc = (where, role) => card('Urinary bladder', '膀胱', where, role);
    emit(sex, {name: 'Supravesical fossa', zh: '膀胱上窩', system: 'serous', parent: 'Urinary bladder', geometry: patch([bl], all(facing([0, 1, .2], .4), p => p[2] - B.c[2], p => .55 * hw - Math.abs(p[0] - B.c[0])), LIFT.part),
      card: bc(['The peritoneal hollow above the bladder, between the median and medial umbilical folds (coloured on the upper surface of the bladder under it)', '膀胱上方、臍正中襞與臍內側襞之間的腹膜凹陷（著色於其下的膀胱上面）'], ['Its depth changes as the bladder fills; a site of external supravesical hernia', '深度隨膀胱充盈改變；膀胱上疝的位置'])});
    emit(sex, {name: 'Paravesical fossa', zh: '膀胱旁窩', system: 'serous', parent: 'Urinary bladder', geometry: patch([bl], all((p, n) => n ? (Math.abs(n[0]) - .5) * .01 : .01, p => p[1] - B.c[1] + .1 * B.size), LIFT.part),
      card: bc(['The peritoneal hollow on each side of the bladder, between it and the lateral pelvic wall (coloured on the side of the bladder it borders)', '膀胱兩側、介於膀胱與骨盆側壁之間的腹膜凹陷（著色於其鄰接的膀胱側面）'], ['The obliterated umbilical artery and the ductus deferens or round ligament run in its lateral boundary', '閉鎖的臍動脈與輸精管或子宮圓韌帶行於其外側界'])});
    const ur = SIDES.map(S => sexed(`${S.w} ureter`, sex));
    emit(sex, {name: 'Ureteric fold', zh: '輸尿管褶', system: 'serous', parent: 'Left ureter', geometry: patch(ur, p => B.hi[1] + .035 - p[1], LIFT.part),
      card: card('Ureters (pelvic part)', '輸尿管（盆部）', ['The ridge of peritoneum raised by the ureter as it runs down the lateral pelvic wall to the bladder (coloured on the pelvic part of the ureter under it)', '輸尿管沿骨盆側壁下行至膀胱時頂起的腹膜皺褶（著色於其下的輸尿管盆部）'], ['A guide to the ureter at operation; it bounds the pararectal fossa in front', '手術時辨認輸尿管的標誌；為直腸旁窩的前界'])});
  }
  {
    const re = 'Rectum', R = box(re), top = box('External anal sphincter').hi[1], rhw = (R.hi[0] - R.lo[0]) / 2;
    emit(null, {name: 'Pararectal fossa', zh: '直腸旁窩', system: 'serous', parent: re, geometry: patch([re], all((p, n) => n ? (Math.abs(n[0]) - .55) * .01 : .01, p => p[1] - top - .035, p => R.hi[1] - .008 - p[1]), LIFT.part),
      card: card('Rectum', '直腸', ['The peritoneal hollow on each side of the upper rectum, behind the ureteric fold (coloured on the side of the rectum it borders)', '直腸上段兩側、輸尿管褶後方的腹膜凹陷（著色於其鄰接的直腸側面）'], ['Bounded behind by the sacrogenital fold', '後方以薦生殖褶為界'])});
    // male: the rectovesical pouch between the rectum and the bladder
    const bl = 'Urinary bladder @male', B = box(bl);
    emit('male', {name: 'Rectovesical pouch', zh: '直腸膀胱陷凹', system: 'serous', parent: re, geometry: patch([re, bl], (p, n, o) => o === re ? Math.min(facing([0, .3, 1], .3)(p, n), p[1] - top - .04, p[2] - R.c[2]) : Math.min(facing([0, .2, -1], .35)(p, n), p[1] - B.c[1]), LIFT.part),
      card: card('Rectum and urinary bladder', '直腸與膀胱', ['The lowest recess of the male peritoneal cavity, between the rectum behind and the bladder in front (coloured on the facing surfaces of the two organs)', '男性腹膜腔最低的隱窩，介於後方直腸與前方膀胱之間（著色於兩器官相對的表面）'], ['Fluid, blood or pus in the pelvis collects here; felt on rectal examination', '盆腔積液、積血或膿液聚集處；直腸指診可觸及'])});
    // the medial umbilical folds on the inside of the anterior abdominal wall (the posterior surface of rectus abdominis), from the side of the bladder up to the umbilicus
    const fold = SIDES.map(S => { const rect = `${S.w} rectus abdominis`, hit = (x, y) => U.rayHit(rect, [x, y, -.02], [0, 0, 1])?.point;
      return {rect, line: [[S.sx * .045, .905], [S.sx * .038, .95], [S.sx * .028, 1.0], [S.sx * .016, 1.05], [S.sx * .006, 1.085]].map(([x, y]) => hit(x, y)).filter(Boolean)}; });
    emit(null, {name: 'Medial umbilical fold', zh: '內側臍襞', system: 'serous', parent: 'Left rectus abdominis', geometry: patch(fold.map(f => f.rect), (p, n, o) => near(fold.find(f => f.rect === o).line, W)(p), LIFT.line, THIN),
      card: card('Rectus abdominis (inner surface of the anterior abdominal wall)', '腹直肌（前腹壁內面）', ['The fold of peritoneum over the obliterated umbilical artery (medial umbilical ligament), running from the side of the bladder up to the umbilicus on the inside of the anterior abdominal wall', '覆蓋閉鎖臍動脈（臍內側韌帶）的腹膜皺襞，在前腹壁內面由膀胱側方上行至臍'], ['Separates the supravesical fossa (medially) from the medial inguinal fossa (laterally)', '分隔內側的膀胱上窩與外側的腹股溝內側窩'])});
  }

  // ---------- perineum, on the skin between the thighs, and its spaces on their walls
  for (const sex of ['male', 'female']) {
    const k = K[sex], skin = `Skin @${sex}`, IL = k.Left.IT, IR = k.Right.IT, sb = k.SB, ct = k.CT, low = Math.min(IL[1], IR[1]) + .035;
    const diamond = inPoly(orient([sb, IL, ct, IR])), ug = inPoly(orient([sb, IL, IR])), an = inPoly(orient([IL, ct, IR]));
    const down = (p, n) => n ? (-n[1] - .25) * .01 : .01, below = p => Math.min(low - p[1], p[1] - (low - .07));   // the skin between the thighs, not the legs below it
    const pc = (where, role) => card('Skin of the perineum', '會陰皮膚', where, role);
    emit(sex, {name: 'Perineum', zh: '會陰', system: 'integumentary', parent: 'Skin', geometry: patch([skin], all(p => diamond(p), down, below), LIFT.area),
      card: pc(['The diamond-shaped region below the pelvic floor, between the pubic symphysis in front, the ischial tuberosities at the sides and the tip of the coccyx behind (coloured on its skin)', '盆膈以下的菱形區域，前為恥骨聯合，兩側為坐骨粗隆，後為尾骨尖（著色於其皮膚）'], ['A line between the ischial tuberosities divides it into the urogenital triangle in front and the anal triangle behind', '兩坐骨粗隆連線把它分為前方的泌尿生殖三角與後方的肛門三角'])});
    emit(sex, {name: 'Urogenital triangle', zh: '泌尿生殖三角', system: 'integumentary', parent: 'Skin', geometry: patch([skin], all(p => ug(p), down, below), LIFT.part),
      card: pc(['The front half of the perineum, in front of the line between the ischial tuberosities (coloured on its skin)', '會陰的前半部，位於兩坐骨粗隆連線前方（著色於其皮膚）'], [sex === 'male' ? 'Contains the root of the penis and the scrotum; the perineal membrane closes it' : 'Contains the external genitalia (vulva); the perineal membrane closes it', sex === 'male' ? '內有陰莖根與陰囊；由會陰膜封閉' : '內有外生殖器（外陰）；由會陰膜封閉'])});
    emit(sex, {name: 'Anal triangle', zh: '肛門三角', system: 'integumentary', parent: 'Skin', geometry: patch([skin], all(p => an(p), down, below), LIFT.part),
      card: pc(['The back half of the perineum, behind the line between the ischial tuberosities (coloured on its skin)', '會陰的後半部，位於兩坐骨粗隆連線後方（著色於其皮膚）'], ['Contains the anal canal and the ischio-anal fossae', '內有肛管與坐骨肛門窩'])});
    // spaces of the perineum, on their walls: the medial surface of obturator internus below the levator ani (ischio-anal fossa), the inner surface of the ischiopubic ramus
    for (const S of SIDES) {
      const oi = `${S.w} obturator internus`, ki = k[S.w];
      const archY = p => { try { return U.onSurface('Tendinous arch of levator ani', p, 0)[1]; } catch { return ki.IT[1] + .05; } };
      const medial = (p, n) => n ? (n[0] * -S.sx - .3) * .01 : .01, fossa = all(medial, p => archY(p) - p[1] - .002, p => p[1] - ki.IT[1] + .002);
      const fc = (where, role) => card('Obturator internus (lateral wall of the ischio-anal fossa)', '閉孔內肌（坐骨肛門窩外側壁）', where, role);
      emit(sex, {name: `${S.w} ischioanal fossa`, zh: `${S.zh}坐骨肛門窩（坐骨直腸窩）`, system: 'connective', parent: oi, geometry: patch([oi], fossa, LIFT.area),
        card: fc(['The fat-filled wedge-shaped space on each side of the anal canal, between the levator ani above and medially and obturator internus laterally (coloured on its lateral wall)', '肛管兩側充滿脂肪的楔形間隙，上內側為提肛肌，外側為閉孔內肌（著色於其外側壁）'], ['Lets the anal canal and rectum expand; infection here forms an ischio-anal abscess', '容許肛管與直腸擴張；此處感染形成坐骨肛門窩膿瘍'])});
      emit(sex, {name: `${S.w} anterior recess of ischioanal fossa`, zh: `${S.zh}前隱窩（坐骨肛門窩）`, system: 'connective', parent: oi, geometry: patch([oi], all(fossa, p => p[2] - ki.IT[2] - .015), LIFT.part),
        card: fc(['The forward extension of the ischio-anal fossa above the perineal membrane, towards the pubis (coloured on its lateral wall)', '坐骨肛門窩在會陰膜上方向前延伸至恥骨的部分（著色於其外側壁）'], ['Infection can spread forward into it', '感染可向前蔓延至此'])});
      emit(sex, {name: `${S.w} posterior recess of ischioanal fossa`, zh: `${S.zh}後隱窩（坐骨肛門窩）`, system: 'connective', parent: oi, geometry: patch([oi], all(fossa, p => ki.IT[2] - .004 - p[2]), LIFT.part),
        card: fc(['The backward extension of the ischio-anal fossa deep to gluteus maximus, above the sacrotuberous ligament (coloured on its lateral wall)', '坐骨肛門窩在臀大肌深面、薦粗隆韌帶上方向後延伸的部分（著色於其外側壁）'], ['Connects the two fossae behind the anal canal (horseshoe abscess)', '於肛管後方連通兩側坐骨肛門窩（馬蹄形膿瘍）'])});
      const canalLine = [add(ki.ISP, [0, -.008, .006]), add(ki.IT, [0, .028, .015]), add(ki.IT, [0, .022, .04])].map(q => U.onSurface(oi, q, 0));
      emit(sex, {name: `${S.w} pudendal canal`, zh: `${S.zh}陰部管（Alcock 管）`, system: 'connective', parent: oi, geometry: patch([oi], all(near(canalLine, .002), medial), LIFT.band, THIN),
        card: fc(['A canal in the obturator fascia on the lateral wall of the ischio-anal fossa, about 4 cm above the ischial tuberosity (coloured along its course on obturator internus)', '坐骨肛門窩外側壁閉孔筋膜內的管道，約在坐骨粗隆上方 4 公分（沿其走向著色於閉孔內肌）'], ['Carries the pudendal nerve and internal pudendal vessels from the lesser sciatic foramen to the perineum', '陰部神經與陰部內血管由坐骨小孔經此至會陰'])});
      // perineal pouches on the inner surface of the ischiopubic ramus: superficial below the perineal membrane, deep above it
      const hb = ki.hb, seg = [ki.SB, ki.IT], rel = p => polylineToSeg(seg, p);
      const ramus = all(medial, p => .016 - rel(p).d, p => rel(p).t - .05, p => .9 - rel(p).t);
      emit(sex, {name: `${S.w} superficial perineal pouch`, zh: `${S.zh}會陰淺陷凹`, system: 'connective', parent: `${S.w} hip bone`, geometry: patch([hb], all(ramus, p => .007 - rel(p).h), LIFT.area),
        card: card('Ischiopubic ramus (lateral wall of the pouch)', '坐骨恥骨支（間隙外側壁）', ['The space between the perineal membrane and the superficial perineal (Colles) fascia, bounded at the sides by the ischiopubic rami (coloured on the lower part of the ramus it is attached to)', '會陰膜與會陰淺筋膜（Colles 筋膜）之間的間隙，兩側以坐骨恥骨支為界（著色於其附著的骨枝下部）'], [sex === 'male' ? 'Contains the root of the penis, ischiocavernosus, bulbospongiosus and the superficial transverse perineal muscles' : 'Contains the crura of the clitoris, the bulbs of the vestibule, the greater vestibular glands and the superficial perineal muscles', sex === 'male' ? '內有陰莖根、坐骨海綿體肌、球海綿體肌與會陰淺橫肌' : '內有陰蒂腳、前庭球、大前庭腺與會陰淺層肌'])});
      emit(sex, {name: `${S.w} deep perineal pouch`, zh: `${S.zh}會陰深陷凹`, system: 'connective', parent: `${S.w} hip bone`, geometry: patch([hb], all(ramus, p => rel(p).h - .007), LIFT.part),
        card: card('Ischiopubic ramus (lateral wall of the pouch)', '坐骨恥骨支（間隙外側壁）', ['The space above the perineal membrane, below the pelvic floor, bounded at the sides by the ischiopubic rami (coloured on the upper part of the ramus it is attached to)', '會陰膜上方、盆膈下方的間隙，兩側以坐骨恥骨支為界（著色於其附著的骨枝上部）'], ['Contains the external urethral sphincter, the deep transverse perineal muscles and (in the male) the bulbo-urethral glands', '內有尿道外括約肌、會陰深橫肌，男性另有尿道球腺'])});
    }
  }
  // distance of a point from a segment of the ramus: along it (t), across it (d), and its height above the segment in the vertical direction (h)
  function polylineToSeg([a, b], p) { const ab = sub(b, a), t = dot(sub(p, a), ab) / dot(ab, ab), q = add(a, mul(ab, Math.max(0, Math.min(1, t)))); return {t, d: len(sub(p, q)), h: p[1] - q[1]}; }

  // ---------- raphes on the male skin
  {
    const skin = 'Skin @male', tL = box('Left testis'), tR = box('Right testis'), sp = 'Corpus spongiosum of penis', k = K.male;
    const scrotum = p => .03 - Math.min(len(sub(p, tL.c)), len(sub(p, tR.c)));   // the skin over the testes
    const mid = p => W - Math.abs(p[0]), rc = (where, role) => card('Skin', '皮膚', where, role);
    emit('male', {name: 'Scrotal raphe', zh: '陰囊縫', system: 'integumentary', parent: 'Skin', geometry: patch([skin], all(mid, scrotum), LIFT.line, THIN),
      card: rc(['The ridge in the midline of the scrotum, marking the line where the two labioscrotal swellings fused', '陰囊正中的縫嵴，為兩側陰唇陰囊隆起癒合處'], ['Continuous with the penile raphe in front and the perineal raphe behind; the dartos septum lies under it', '向前連陰莖縫、向後連會陰縫；其深面為肉膜中隔'])});
    emit('male', {name: 'Penile raphe', zh: '陰莖縫', system: 'integumentary', parent: 'Skin', geometry: patch([skin], all(mid, p => .006 - U.distTo(sp)(p), p => len(sub(p, tL.c)) - .03, p => len(sub(p, tR.c)) - .03), LIFT.line, THIN),
      card: rc(['The midline ridge on the underside (urethral surface) of the penis', '陰莖下面（尿道面）正中的縫嵴'], ['Marks the fusion of the urethral folds; hypospadias opens along it', '為尿道褶癒合線；尿道下裂開口沿此'])});
    const anus = U.onSurface(skin, [0, box('Rectum').lo[1] - .005, box('Rectum').lo[2] + .01], 0);
    emit('male', {name: 'Perineal raphe', zh: '會陰縫', system: 'integumentary', parent: 'Skin', geometry: patch([skin], all(mid, p => p[2] - anus[2] - .008, p => Math.min(len(sub(p, tL.c)), len(sub(p, tR.c))) - .03, p => k.SB[2] + .01 - p[2], p => Math.min(k.Left.IT[1], k.Right.IT[1]) + .03 - p[1]), LIFT.line, THIN),
      card: rc(['The midline ridge of the perineal skin from the anus forward to the scrotum', '會陰皮膚正中由肛門向前至陰囊的縫嵴'], ['A guide to the midline in perineal surgery and episiotomy', '會陰手術與會陰切開時的中線標誌'])});
  }
  // ---------- female external genital surface (Human Reference Atlas skin, vagina, urethra)
  {
    const skin = 'Skin @female', k = K.female, vag = 'Vagina', V = box(vag), vlow = extremeOf(pointsOf(M(vag)), [0, -1, 0]), ulow = extremeOf(pointsOf(M('Female urethra')), [0, -1, 0]);
    const fc = (where, role) => card('Skin of the vulva', '外陰皮膚', where, role);
    const monsC = U.onSurface(skin, add(k.SB, [0, .03, .045]), 0);
    emit('female', {name: 'Mons pubis', zh: '陰阜', system: 'integumentary', parent: 'Skin', geometry: patch([skin], all(ball(monsC, .028), facing([0, .2, 1], .2)), LIFT.area),
      card: fc(['The rounded fatty eminence in front of the pubic symphysis, covered with pubic hair after puberty', '恥骨聯合前方的圓形脂肪隆起，青春期後有陰毛覆蓋'], ['Continuous below with the labia majora', '向下延續為大陰唇'])});
    const cleftTop = U.onSurface(skin, add(k.SB, [0, -.012, .03]), 0), cleftBot = U.onSurface(skin, [0, vlow[1] - .006, vlow[2] - .012], 0);
    const cleft = smoothLine([0, .25, .5, .75, 1].map(t => U.onSurface(skin, add(cleftTop, mul(sub(cleftBot, cleftTop), t)), 0)), 1, 1);
    emit('female', {name: 'Pudendal cleft', zh: '陰部裂隙', system: 'integumentary', parent: 'Skin', geometry: patch([skin], near(cleft, W), LIFT.line, THIN),
      card: fc(['The midline slit between the labia majora, into which the vestibule opens', '兩側大陰唇之間的中線裂隙，陰道前庭開口於其中'], ['Bounded in front and behind by the anterior and posterior commissures', '前後以陰唇前、後連合為界'])});
    const gf = SIDES.map(S => smoothLine([[S.sx * .042, k.SB[1] + .01, k.SB[2] + .025], [S.sx * .04, k.SB[1] - .015, k.SB[2]], [S.sx * .032, vlow[1] - .005, vlow[2] - .005]].map(q => U.onSurface(skin, q, 0)), 1, 1));
    emit('female', {name: 'Genitofemoral sulcus', zh: '生殖股溝', system: 'integumentary', parent: 'Skin', geometry: patch([skin], p => Math.max(...gf.map(l => near(l, W)(p))), LIFT.line, THIN),
      card: fc(['The groove on each side between the labium majus and the thigh', '兩側大陰唇與大腿之間的皮膚溝'], ['A landmark for the lateral edge of the vulva', '外陰外側緣的標誌'])});
    const vest = U.onSurface(skin, mul(add(vlow, ulow), .5), 0);
    emit('female', {name: 'Vestibule of vagina', zh: '前庭', system: 'reproductive', parent: 'Skin', geometry: patch([skin], all(ball(vest, .013), p => .009 - Math.abs(p[0])), LIFT.part),
      card: fc(['The space between the labia minora into which the urethra and the vagina open (coloured on the surface of the vulva over it)', '小陰唇之間的區域，尿道與陰道開口於此（著色於其對應的外陰表面）'], ['The greater vestibular glands and the bulbs of the vestibule lie beside it', '大前庭腺與前庭球位於其兩側'])});
    emit('female', {name: 'Vaginal orifice', zh: '陰道口', system: 'reproductive', parent: vag, geometry: patch([vag], p => Math.min(p[1] - V.lo[1] + .0002, V.lo[1] + 2 * W - p[1]), LIFT.line, THIN),
      card: card('Vagina', '陰道', ['The opening of the vagina into the vestibule, behind the external urethral orifice (the line marks its rim)', '陰道開口於前庭，位於尿道外口後方（線標示其邊緣）'], ['Partly closed by the hymen or its remnants', '部分由處女膜或其遺跡遮蓋'])});
    const fr = U.onSurface(skin, add(vlow, [0, -.004, -.012]), 0);
    emit('female', {name: 'Frenulum of labia minora', zh: '小陰唇繫帶（陰唇繫帶）', system: 'integumentary', parent: 'Skin', geometry: patch([skin], ball(fr, .004), LIFT.point),
      card: fc(['The small fold joining the back ends of the labia minora behind the vaginal orifice (fourchette)', '小陰唇後端在陰道口後方相連的小皺襞（陰唇繫帶）'], ['Often torn at the first childbirth', '初次分娩時常撕裂'])});
  }

  // ---------- lymph nodes, coloured on the vessels (or bone) they lie along
  {
    const lc = (where, role, on, zhOn) => card(on, zhOn, where, role), both = n => SIDES.map(S => `${S.w} ${n}`);
    const vessels = names => names.filter(n => U.find(n).length);
    emit(null, {name: 'External iliac nodes', zh: '外髂淋巴結', system: 'lymphatic', parent: 'Left external iliac artery', geometry: patch(vessels([...both('external iliac artery'), ...both('external iliac vein')]), () => .01, LIFT.area),
      card: lc(['Nodes along the external iliac artery and vein (coloured on the vessels)', '沿髂外動、靜脈排列的淋巴結（著色於血管表面）'], ['Drain the lower limb (via the inguinal nodes), the lower anterior abdominal wall, the bladder, prostate, cervix and upper vagina', '收集下肢（經腹股溝淋巴結）、下前腹壁、膀胱、前列腺、子宮頸與陰道上部的淋巴'], 'External iliac vessels', '髂外血管')});
    emit(null, {name: 'Internal iliac nodes', zh: '內髂淋巴結', system: 'lymphatic', parent: 'Left internal iliac artery', geometry: patch(vessels([...both('internal iliac artery'), ...both('internal iliac vein')]), () => .01, LIFT.area),
      card: lc(['Nodes along the internal iliac artery and its branches (coloured on the vessels)', '沿內髂動脈及其分支排列的淋巴結（著色於血管表面）'], ['Drain the pelvic viscera, the deep perineum and the gluteal region', '收集盆腔臟器、會陰深部與臀部的淋巴'], 'Internal iliac vessels', '髂內血管')});
    emit(null, {name: 'Common iliac nodes', zh: '總髂淋巴結', system: 'lymphatic', parent: 'Left common iliac artery', geometry: patch(vessels([...both('common iliac artery'), ...both('common iliac vein')]), () => .01, LIFT.area),
      card: lc(['Nodes along the common iliac vessels (coloured on the vessels)', '沿髂總血管排列的淋巴結（著色於血管表面）'], ['Receive the external and internal iliac and sacral nodes; drain to the lumbar nodes', '接受髂外、髂內與薦淋巴結；回流至腰淋巴結'], 'Common iliac vessels', '髂總血管')});
    const gsv = both('great saphenous vein'), fv = both('femoral vein');
    const sup = p => p[1] - .82, deep = p => p[1] - .845;
    emit(null, {name: 'Superficial inguinal nodes', zh: '淺腹股溝淋巴結', system: 'lymphatic', parent: 'Left great saphenous vein', geometry: patch(gsv, sup, LIFT.part),
      card: lc(['Nodes in the superficial fascia below the inguinal ligament, around the end of the great saphenous vein (coloured on the vein)', '腹股溝韌帶下方淺筋膜內、圍繞大隱靜脈末端的淋巴結（著色於該靜脈）'], ['Drain the skin of the lower limb, the lower trunk below the umbilicus, the perineum, the external genitalia and the anal canal below the pectinate line', '收集下肢皮膚、臍以下軀幹、會陰、外生殖器與齒狀線以下肛管的淋巴'], 'Great saphenous vein', '大隱靜脈')});
    emit(null, {name: 'Deep inguinal nodes', zh: '深腹股溝淋巴結', system: 'lymphatic', parent: 'Left femoral vein', geometry: patch(fv, deep, LIFT.part),
      card: lc(['Nodes on the medial side of the upper femoral vein, the highest in the femoral canal (coloured on the vein)', '股靜脈上段內側的淋巴結，最高者在股管內（著色於該靜脈）'], ['Receive the superficial inguinal nodes and the deep lymphatics of the lower limb; drain to the external iliac nodes', '接受淺腹股溝淋巴結與下肢深淋巴管；回流至髂外淋巴結'], 'Femoral vein', '股靜脈')});
    emit(null, {name: 'Inguinal nodes', zh: '腹股溝淋巴結', system: 'lymphatic', parent: 'Left great saphenous vein', geometry: patch([...gsv, ...fv], (p, n, o) => gsv.includes(o) ? sup(p) : deep(p), LIFT.area),
      card: lc(['The superficial and deep inguinal nodes of the groin (coloured on the great saphenous and femoral veins)', '腹股溝區的淺、深淋巴結（著色於大隱靜脈與股靜脈）'], ['The first nodes for the lower limb, perineum and external genitalia', '下肢、會陰與外生殖器的第一站淋巴結'], 'Veins of the groin', '腹股溝區靜脈')});
    const re = 'Rectum', R = box(re), top = box('External anal sphincter').hi[1];
    emit(null, {name: 'Pararectal nodes', zh: '旁直腸淋巴結', system: 'lymphatic', parent: re, geometry: patch([re], all(facing([0, 0, -1], .2), p => p[1] - top - .03, p => top + .07 - p[1]), LIFT.band),
      card: lc(['Nodes in the mesorectum behind the rectum, along the superior rectal vessels (coloured on the back of the rectum)', '直腸後方直腸繫膜內、沿直腸上血管的淋巴結（著色於直腸後面）'], ['Drain the rectum above the pectinate line to the inferior mesenteric nodes', '收集齒狀線以上直腸的淋巴，回流至下腸繫膜淋巴結'], 'Rectum', '直腸')});
    const ima = 'Inferior mesenteric artery', IM = box(ima);
    emit(null, {name: 'Inferior mesenteric nodes', zh: '下腸繫膜淋巴結', system: 'lymphatic', parent: ima, geometry: patch([ima], p => p[1] - IM.hi[1] + .025, LIFT.area),
      card: lc(['Nodes around the origin of the inferior mesenteric artery from the aorta (coloured on the artery)', '圍繞下腸繫膜動脈起始處的淋巴結（著色於該動脈）'], ['Drain the left colon, sigmoid colon and upper rectum; drain on to the lumbar (pre-aortic) nodes', '收集左側結腸、乙狀結腸與直腸上部的淋巴；再回流至腰（主動脈前）淋巴結'], 'Inferior mesenteric artery', '下腸繫膜動脈')});
    emit(null, {name: 'Lumbar nodes', zh: '腰淋巴結', system: 'lymphatic', parent: 'Abdominal aorta', geometry: patch(['Abdominal aorta', 'Inferior vena cava'], p => Math.min(p[1] - 1.03, 1.15 - p[1]), LIFT.area),
      card: lc(['Nodes around the abdominal aorta and the inferior vena cava (lateral aortic and caval nodes; coloured on the vessels)', '圍繞腹主動脈與下腔靜脈的淋巴結（主動脈外側與腔靜脈旁淋巴結；著色於血管表面）'], ['Receive the common iliac nodes and drain the gonads, kidneys and posterior abdominal wall; form the lumbar trunks to the cisterna chyli', '接受髂總淋巴結，收集性腺、腎與腹後壁的淋巴；匯成腰幹注入乳糜池'], 'Abdominal aorta and inferior vena cava', '腹主動脈與下腔靜脈')});
    for (const sex of ['male', 'female']) {
      const sa = `Sacrum @${sex}`, S = box(sa);
      emit(sex, {name: 'Sacral nodes', zh: '薦淋巴結', system: 'lymphatic', parent: 'Sacrum', geometry: patch([sa], (p, n) => Math.min(.008 - Math.abs(p[0]), p[1] - S.c[1], S.hi[1] - .02 - p[1], facing([0, -.2, 1], .4)(p, n)), LIFT.part),
        card: lc(['Nodes in the hollow of the sacrum along the median sacral vessels (coloured on the bone)', '薦骨凹面沿薦正中血管排列的淋巴結（著色於骨面）'], ['Drain the rectum and the posterior pelvic wall to the internal or common iliac nodes', '收集直腸與骨盆後壁的淋巴，回流至髂內或髂總淋巴結'], 'Sacrum', '薦骨')});
      // ganglion impar: in front of the coccyx where the two sympathetic trunks end (the male coccyx is part of the sacrum mesh)
      const host = sex === 'female' ? 'Coccyx' : 'Sacrum @male', hp = pointsOf(M(host)), lo = Math.min(...hp.map(p => p[1])), gi = extremeOf(hp, unit([0, .2, 1]), p => p[1] < lo + (sex === 'female' ? .03 : .035) && p[1] > lo + .008);
      emit(sex, {name: 'Ganglion impar', zh: '奇神經節（尾神經節）', system: 'nervous', parent: sex === 'female' ? 'Coccyx' : 'Sacrum', geometry: patch([host], ball(gi, .004), LIFT.point),
        card: card('Coccyx', '尾骨', ['The single small ganglion in front of the coccyx where the two sympathetic trunks end and join (coloured on the bone in front of which it lies)', '尾骨前方兩側交感神經幹終止並相接處的單一小神經節（著色於其前方所在的骨面）'], ['A target for nerve block in chronic perineal and coccygeal pain', '慢性會陰與尾骨痛時可作神經阻斷'])});
    }
    const l1 = 'First lumbar vertebra', l2 = 'Second lumbar vertebra';
    emit(null, {name: 'Cisterna chyli', zh: '乳糜池', system: 'lymphatic', parent: l1, geometry: patch([l1, l2], (p, n) => Math.min(facing([0, 0, 1], .5)(p, n), -.002 - p[0], p[0] + .02), LIFT.part),
      card: card('First and second lumbar vertebrae (anterior surface)', '第一、二腰椎（前面）', ['A thin-walled sac in front of the bodies of L1 and L2, to the right of the aorta, where the lumbar and intestinal lymph trunks join (coloured on the vertebral bodies behind it)', '位於第一、二腰椎體前方、主動脈右側的薄壁囊，腰幹與腸幹在此匯合（著色於其後方的椎體）'], ['The beginning of the thoracic duct', '胸導管的起始處'])});
  }
  return out;
}
