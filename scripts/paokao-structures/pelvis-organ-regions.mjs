// Parts and features of the pelvic organs named in the exam list (docs/required-structures/pelvis-perineum-genital-list.md), coloured on the surface of the organ:
// every mark is a thin patch cut from the organ mesh (kind 'region'), never a free-standing model. Features that lie inside an organ (the ureteric orifices, the
// seminal colliculus, the anal columns) are coloured on the outer surface over the place where they lie, and their card says so.
// The bladder, ureters and urethra exist twice (BodyParts3D in male mode, Human Reference Atlas in female mode): the male patch is the structure, the female patch its
// sibling. Male and female organs carry the sex they are shown in.
import {pointsOf, extremeOf, visibility, polylineDistance, smoothLine, islands, projection, sub, add, mul, unit, len, dot} from '../lib/bone-regions.mjs';
import {merge} from '../lib/paokao-util.mjs';

// lift off the organ per family (marks of one family do not overlap; different families sit 0.2 mm apart)
// Terms for an edge, a junction, a surface (面), a fold or a curve are drawn as a thin line about 1.5 mm wide along the organ surface (a surface as its outline);
// terms for an area colour that area (使用者 2026-11-21, via 總管).
const W = .00075, THIN = {maxEdge: .0005};
const LIFT = {area: .0005, part: .0007, band: .0009, line: .0011, point: .0013, small: .0015};

export default function pelvisOrganRegions(U) {
  const out = [], specs = new Map();
  const meshes = new Map(), M = n => meshes.get(n) ?? meshes.set(n, U.mesh(n)).get(n);
  const vis = n => M(n).tris.length < 20000 ? visibility(n, M(n)) : () => true;
  const patch = (organs, field, off, opts = {}) => { const per = organs.map(o => { const v = vis(o); return {bone: o, geometry: U.fieldPatch(o, (p, n) => { const f = field(p, n, o); return n && f > 0 && !v(p) ? -.001 : f; }, {off, margin: .004, maxEdge: .0012, smooth: 2, ...opts})}; }).filter(x => x.geometry.indices.length);
    const g = per.length ? merge(per.map(x => x.geometry)) : {positions: new Float32Array(0), indices: new Uint32Array(0)}; g.pieces = per; g.errAbs = off <= LIFT.part ? .0007 : .0004; return g; };
  /** The outline of a face of a rounded organ: a thin line where the direction from the organ's centre `c` (radius about `r`) crosses `min` towards `dir` (within `keep`).
   *  The direction from the centre stands in for the surface normal, which jumps from facet to facet on a coarse mesh. */
  const outline = (c, r, dir, min, keep = () => .01) => p => Math.min(W - Math.abs(dot(unit(sub(p, c)), unit(dir)) - min) * r, keep(p));
  const ball = (c, r) => p => r - len(sub(p, c));
  const near = (pts, r) => p => r - polylineDistance(pts, p);
  const facing = (dir, min) => (p, n) => n ? (dot(n, unit(dir)) - min) * .01 : .01;
  const all = (...fs) => (p, n, o) => Math.min(...fs.map(f => f(p, n, o)));
  const any = (...fs) => (p, n, o) => Math.max(...fs.map(f => f(p, n, o)));
  const not = f => (p, n, o) => n ? -f(p, n, o) : .01;   // the reach test (no normal) must stay optimistic
  const card = (organ, zhOrgan, where, role) => ({origin: [organ, zhOrgan], course: where, supply: role});
  // One part per separate piece (per organ the mark spans and per island), selected together in the viewer (app/mj-mark-unit.ts); specks dropped.
  // The male patch (or the only one) is the structure; further pieces and the female set are its siblings.
  const owner = o => o.replace(/ @(male|female)$/, '');
  const emit = (sex, {name, zh, system, parent, geometry, card: c}) => {
    const list = (geometry.pieces ?? [{bone: parent, geometry}]).flatMap(({bone, geometry: g}) => islands(g).map(x => ({parent: owner(bone), geometry: x})));
    if (!list.length) throw new Error(`organ region ${name} (${sex ?? 'both'}): empty patch`);
    const base = {kind: 'region', system, errorAbs: geometry.errAbs ?? .0004, refs: []};
    if (sex !== 'female' || !specs.has(name)) { const s = {name, zh, ...base, parent: list[0].parent, ...(sex ? {sex} : {}), geometry: [list[0].geometry], card: c, siblings: list.slice(1).map(x => ({geometry: [x.geometry], ...(sex ? {sex} : {}), parent: x.parent}))}; specs.set(name, s); out.push(s); }
    else specs.get(name).siblings.push(...list.map(x => ({geometry: [x.geometry], sex: 'female', parent: x.parent})));
  };
  const box = n => { const m = M(n); return {lo: m.lo, hi: m.hi, c: mul(add(m.lo, m.hi), .5), size: Math.max(...m.hi.map((v, k) => v - m.lo[k]))}; };

  // ---------- urinary bladder, ureters, urethra (male and female sets)
  for (const sex of ['male', 'female']) {
    const bl = `Urinary bladder @${sex}`, ur = sex === 'male' ? 'Urethra' : 'Female urethra', B = box(bl), bp = pointsOf(M(bl)), s = B.size;
    const urTop = extremeOf(pointsOf(M(ur)), [0, 1, 0]), N = bp.reduce((a, p) => len(sub(p, urTop)) < len(sub(a, urTop)) ? p : a);
    const A = extremeOf(bp, unit([0, .5, 1]));
    // the ureteric orifices lie at the upper lateral corners of the trigone, on the base of the bladder; the ureterovesical junction is where the ureter meets the bladder
    const uv = side => { const u = `${side} ureter @${sex}`, sx = side === 'Left' ? 1 : -1, low = extremeOf(pointsOf(M(u)), [0, -1, 0]);
      // the two meshes may not quite touch: the junction is drawn where they come nearest (gap = their distance there)
      return {u, low, gap: Math.min(.008, U.distTo(bl)(low)), at: extremeOf(bp, unit([sx * .55, -.25, -1]), p => p[1] < B.c[1] + .15 * s)}; };
    const UL = uv('Left'), UR = uv('Right');
    const sys = 'urinary', parent = 'Urinary bladder', bc = (where, role) => card('Urinary bladder', '膀胱', where, role);
    const apex = ball(A, .3 * s), neck = ball(N, .22 * s), fundus = all(facing([0, -.3, -1], .3), p => B.c[1] + .1 * s - p[1]);
    emit(sex, {name: 'Apex of bladder', zh: '膀胱尖', system: sys, parent, geometry: patch([bl], apex, LIFT.part), card: bc(['The anterior, superior end of the bladder, pointing towards the top of the pubic symphysis', '膀胱前上端，指向恥骨聯合上緣'], ['The median umbilical ligament (urachus) runs from it to the umbilicus', '臍正中韌帶（臍尿管遺跡）由此延至臍'])});
    emit(sex, {name: 'Body of bladder', zh: '膀胱體', system: sys, parent, geometry: patch([bl], all(not(apex), not(fundus), not(neck)), LIFT.area), card: bc(['The main part of the bladder between the apex in front and the fundus behind', '膀胱位於前方膀胱尖與後方膀胱底之間的主要部分'], ['Its wall is the detrusor muscle; it expands upwards as the bladder fills', '壁為逼尿肌；充盈時向上擴張'])});
    emit(sex, {name: 'Fundus of bladder', zh: '膀胱底', system: sys, parent, geometry: patch([bl], fundus, LIFT.part), card: bc(['The posterior, lower part of the bladder (its base), facing backwards and downwards', '膀胱後下部（底），朝向後下方'], [sex === 'male' ? 'Related to the rectum, seminal vesicles and ampullae of the ductus deferens behind' : 'Related to the anterior wall of the vagina and the cervix behind', sex === 'male' ? '後方鄰直腸、精囊與輸精管壺腹' : '後方鄰陰道前壁與子宮頸'])});
    emit(sex, {name: 'Neck of bladder', zh: '膀胱頸', system: sys, parent, geometry: patch([bl], neck, LIFT.part), card: bc(['The lowest part of the bladder, where the fundus and the inferolateral surfaces meet and the urethra begins', '膀胱最低處，膀胱底與下外側面交會、尿道起始處'], [sex === 'male' ? 'Rests on the prostate; the internal urethral sphincter surrounds it in the male' : 'Rests on the pelvic floor (pubovesical ligaments)', sex === 'male' ? '坐於前列腺上；男性有尿道內括約肌環繞' : '坐於骨盆底上（恥骨膀胱韌帶）'])});
    emit(sex, {name: 'Superior surface of bladder', zh: '膀胱上表面', system: sys, parent, geometry: patch([bl], outline(B.c, s / 2, [0, 1, 0], .45, p => p[1] - B.c[1] + .002), LIFT.band, THIN), card: bc(['The upper surface of the bladder, covered by peritoneum', '膀胱上面，被腹膜覆蓋'], [sex === 'male' ? 'Coils of ileum and the sigmoid colon lie on it' : 'The body of the uterus rests on it (vesico-uterine pouch between them)', sex === 'male' ? '迴腸袢與乙狀結腸位於其上' : '子宮體靠於其上（兩者間為膀胱子宮陷凹）'])});
    emit(sex, {name: 'Anterior surface of bladder', zh: '膀胱前表面', system: sys, parent, geometry: patch([bl], outline(B.c, s / 2, [0, -.2, 1], .45, p => len(sub(p, A)) - .18 * s), LIFT.band, THIN), card: bc(['The front of the bladder behind the pubic symphysis', '膀胱在恥骨聯合後方的前面'], ['Separated from the pubis by the retropubic space (of Retzius)', '與恥骨間隔著恥骨後間隙（Retzius 間隙）'])});
    emit(sex, {name: 'Inferior surface of bladder', zh: '膀胱下表面', system: sys, parent, geometry: patch([bl], outline(B.c, s / 2, [0, -1, 0], .3, p => len(sub(p, N)) - .12 * s), LIFT.band, THIN), card: bc(['The inferolateral surfaces of the bladder, facing down and outwards onto the pelvic floor', '膀胱下外側面，朝下外方貼骨盆底'], ['Related to levator ani and obturator internus', '鄰提肛肌與閉孔內肌'])});
    emit(sex, {name: 'Posterior surface (base) of bladder', zh: '膀胱後表面', system: sys, parent, geometry: patch([bl], outline(B.c, s / 2, [0, -.2, -1], .4), LIFT.band, THIN), card: bc(['The posterior surface of the bladder (its base), facing backwards', '膀胱後面（膀胱底），朝向後方'], [sex === 'male' ? 'Faces the rectum, with the seminal vesicles and ampullae of the ductus deferens between them' : 'Faces the cervix and the anterior wall of the vagina', sex === 'male' ? '朝向直腸，其間有精囊與輸精管壺腹' : '朝向子宮頸與陰道前壁'])});
    emit(sex, {name: 'Internal urethral orifice', zh: '內尿道口', system: sys, parent, geometry: patch([bl], ball(N, .1 * s), LIFT.small), card: bc(['The opening of the bladder into the urethra at the neck of the bladder, at the lower corner of the trigone (inside the bladder; coloured on the outer surface over it)', '膀胱頸處膀胱通向尿道的開口，位於膀胱三角下角（在膀胱內面；此處於其外表面對應位置著色）'], ['Surrounded by the internal urethral sphincter in the male', '男性有尿道內括約肌環繞'])});
    for (const [S, U2, zhS] of [['Left', UL, '左'], ['Right', UR, '右']]) {
      emit(sex, {name: `${S} ureteric orifice`, zh: `${zhS}輸尿管開口`, system: sys, parent, geometry: patch([bl], ball(U2.at, .07 * s), LIFT.small), card: bc(['The slit-like opening of the ureter into the bladder at the upper lateral corner of the trigone (inside the bladder; coloured on the outer surface over it)', '輸尿管通入膀胱的裂隙狀開口，位於膀胱三角外上角（在膀胱內面；此處於外表面對應位置著色）'], ['The two orifices and the internal urethral orifice are the corners of the trigone; the interureteric crest joins the two', '兩側輸尿管開口與內尿道口構成膀胱三角三個角；輸尿管間嵴連接兩開口'])});
      emit(sex, {name: `${S} ureterovesical junction`, zh: `${zhS}輸尿管膀胱交界`, system: sys, parent, hosts: ['Urinary bladder', `${S} ureter`], geometry: patch([bl, U2.u], (p, n, o) => Math.min(.012 - len(sub(p, U2.low)), .0012 + U2.gap - U.distTo(o === bl ? U2.u : bl)(p)), LIFT.point, THIN), card: bc(['Where the ureter pierces the bladder wall obliquely, at the posterolateral angle of the bladder', '輸尿管斜穿膀胱壁處，位於膀胱後外側角'], ['The oblique course through the wall acts as a valve against reflux; the narrowest point of the ureter, where stones lodge', '斜行穿壁形成防逆流的瓣膜作用；輸尿管最窄處，結石易卡於此'])});
    }
    const crest = smoothLine([0, .125, .25, .375, .5, .625, .75, .875, 1].map(t => U.onSurface(bl, add(UL.at, mul(sub(UR.at, UL.at), t)), 0)), 1, 1).map(p => U.onSurface(bl, p, 0));
    emit(sex, {name: 'Interureteric crest', zh: '輸尿管間嵴', system: sys, parent, geometry: patch([bl], near(crest, W), LIFT.line, THIN), card: bc(['The ridge joining the two ureteric orifices across the base of the trigone (also called the interureteric fold, 輸尿管間褶; inside the bladder, coloured on the outer surface over it)', '連接兩側輸尿管開口、橫過膀胱三角底的皺嵴（又稱輸尿管間褶；在膀胱內面，此處於外表面對應位置著色）'], ['Formed by the muscle of the ureters continuing into the bladder; a cystoscopic landmark for finding the orifices', '由輸尿管肌層延入膀胱形成；膀胱鏡下尋找輸尿管開口的標誌'])});
    if (sex === 'male') emit(sex, {name: 'Uvula of bladder', zh: '膀胱懸雍垂', system: sys, parent, geometry: patch([bl], ball(U.onSurface(bl, add(N, [0, .004, -.005]), 0), .06 * s), LIFT.small), card: bc(['A small rounded elevation just behind the internal urethral orifice, raised by the median lobe of the prostate (inside the bladder; coloured on the outer surface over it)', '內尿道口正後方的小圓形隆起，由前列腺中葉頂起（在膀胱內面；此處於外表面對應位置著色）'], ['Enlarges with benign prostatic hyperplasia of the median lobe and can obstruct the orifice', '前列腺中葉良性增生時增大，可阻塞內尿道口'])});
    // urethra: proximal and distal halves along its length; the external orifice
    const upts = pointsOf(M(ur)), low = extremeOf(upts, [0, -1, 0]), tip = sex === 'male' ? extremeOf(upts, unit([0, -.2, 1])) : low;
    const axis = sex === 'male' ? [urTop, low, tip] : [urTop, low];
    let L = 0; const segL = axis.slice(1).map((q, i) => { const l = len(sub(q, axis[i])); L += l; return l; });
    const tAlong = p => { let best = Infinity, tb = 0, acc = 0; for (let i = 0; i < segL.length; i++) { const a = axis[i], ab = sub(axis[i + 1], a), u = Math.max(0, Math.min(1, dot(sub(p, a), ab) / dot(ab, ab))), d = len(sub(p, add(a, mul(ab, u)))); if (d < best) { best = d; tb = (acc + u * segL[i]) / L; } acc += segL[i]; } return tb; };
    const uc = (where, role) => card(sex === 'male' ? 'Urethra' : 'Female urethra', '尿道', where, role);
    emit(sex, {name: 'Proximal urethra', zh: '近端尿道', system: sys, parent: sex === 'male' ? 'Urethra' : 'Female urethra', geometry: patch([ur], p => (.5 - tAlong(p)) * .02, LIFT.part), card: uc(['The half of the urethra nearer the bladder', '尿道靠近膀胱的一半'], [sex === 'male' ? 'In the male: the intramural, prostatic and intermediate (membranous) parts' : 'In the female: surrounded by the internal and then the external urethral sphincter', sex === 'male' ? '男性包括壁內部、前列腺部與中間部（膜部）' : '女性依次由尿道內、外括約肌環繞'])});
    emit(sex, {name: 'Distal urethra', zh: '遠端尿道', system: sys, parent: sex === 'male' ? 'Urethra' : 'Female urethra', geometry: patch([ur], p => (tAlong(p) - .5) * .02, LIFT.part), card: uc(['The half of the urethra nearer its external opening', '尿道靠近外口的一半'], [sex === 'male' ? 'In the male: the spongy urethra in the corpus spongiosum' : 'In the female: lies in front of the vagina, embedded in its anterior wall', sex === 'male' ? '男性為尿道海綿體內的海綿體部' : '女性位於陰道前方，嵌於陰道前壁'])});
    if (sex === 'male') {
      const glans = 'Glans penis', gp = pointsOf(M(glans)), meatus = extremeOf(gp, unit([0, -.25, 1]));
      emit(sex, {name: 'External urethral orifice', zh: '尿道外口', system: sys, parent: glans, geometry: patch([glans], ball(meatus, .004), LIFT.small), card: card('Glans penis', '龜頭', ['The slit-like opening of the urethra at the tip of the glans penis', '尿道於龜頭尖端的裂隙狀開口'], ['The narrowest part of the male urethra', '男性尿道最窄處'])});
    } else emit(sex, {name: 'External urethral orifice', zh: '尿道外口', system: sys, parent: ur, geometry: patch([ur], ball(low, .004), LIFT.small), card: uc(['The opening of the urethra into the vestibule, in front of the vaginal orifice and behind the clitoris', '尿道開口於陰道前庭，在陰道口前方、陰蒂後方'], ['The paraurethral (Skene) glands open beside it', '尿道旁腺（Skene 腺）開口於其兩側'])});
    if (sex === 'male') {
      // parts of the male urethra along its course: through the bladder wall, the prostate, the pelvic floor, then the corpus spongiosum to the glans
      const P = box('Prostate'), inProstate = p => p[1] > P.lo[1] - .0005 && p[1] < P.hi[1] + .0005 && Math.abs(p[2] - P.c[2]) < (P.hi[2] - P.lo[2]) / 2 + .002;
      const sp = 'Corpus spongiosum of penis', inSpong = p => U.distTo(sp)(p) < .0015;
      const ts = upts.map(p => tAlong(p)), tPro = Math.max(...upts.filter(inProstate).map(tAlong)), tSp = Math.min(...upts.filter(inSpong).map(tAlong)), tGl = 1 - .012 / L;
      const part = (name, zh, t0, t1, where, role, lift = LIFT.band) => emit(sex, {name, zh, system: sys, parent: 'Urethra', geometry: patch([ur], p => { const t = tAlong(p); return Math.min(t - t0, t1 - t) * .05; }, lift), card: uc(where, role)});
      part('Intramural (preprostatic) part of urethra', '尿道壁內部（間質部）', 0, Math.max(.02, Math.min(...upts.filter(inProstate).map(tAlong))), ['The first few millimetres of the male urethra, in the wall of the bladder neck', '男性尿道最初數毫米，位於膀胱頸壁內'], ['Surrounded by the internal urethral sphincter, which closes during ejaculation', '由尿道內括約肌環繞，射精時收縮關閉']);
      part('Prostatic urethra', '前列腺部尿道', Math.min(...upts.filter(inProstate).map(tAlong)), tPro, ['The part of the urethra running down through the prostate (hidden inside the prostate; hide it to see the mark)', '尿道向下穿過前列腺的部分（位於前列腺內；隱藏前列腺可見）'], ['The widest and most dilatable part; the ejaculatory ducts and prostatic ducts open into it', '最寬、最易擴張的部分；射精管與前列腺管開口於此']);
      part('Intermediate (membranous) part of urethra', '尿道中間部（膜部）', tPro, tSp, ['The short part between the prostate and the bulb of the penis, passing through the external urethral sphincter in the deep perineal pouch', '前列腺與尿道球之間的短段，在會陰深陷凹穿過尿道外括約肌'], ['The least dilatable part; at risk when a catheter is passed or the pelvis is fractured', '最不易擴張；插導尿管或骨盆骨折時易受傷']);
      part('Spongy urethra', '海綿體部尿道', tSp, 1, ['The longest part of the male urethra, in the corpus spongiosum from the bulb to the glans', '男性尿道最長段，在尿道海綿體內由尿道球至龜頭'], ['The bulbo-urethral glands open into its first part', '尿道球腺開口於其起始部']);
      part('Bulbar urethra', '尿道球部', tSp, tSp + (1 - tSp) * .25, ['The first, widened part of the spongy urethra, in the bulb of the penis', '海綿體部尿道起始的擴大段，位於尿道球內'], ['A common site of injury in a fall astride (straddle injury)', '騎跨傷常傷及此處'], LIFT.line);
      part('Navicular fossa', '舟狀窩', tGl, 1, ['The widened last part of the spongy urethra inside the glans penis', '海綿體部尿道在龜頭內的末端擴大處'], ['Just inside the external urethral orifice', '位於尿道外口內側'], LIFT.line);
      // features of the posterior wall of the prostatic urethra
      const mid = upts.filter(p => { const t = tAlong(p); return Math.abs(t - (tPro + Math.min(...upts.filter(inProstate).map(tAlong))) / 2) < .03; });
      const coll = extremeOf(mid.length ? mid : upts, [0, 0, -1]);
      const tP0 = Math.min(...upts.filter(inProstate).map(tAlong));
      emit(sex, {name: 'Urethral crest', zh: '尿道脊', system: sys, parent: 'Urethra', geometry: patch([ur], (p, n) => Math.min((tAlong(p) - tP0) * .05, (tPro - tAlong(p)) * .05, .0008 - Math.abs(p[0]), facing([0, 0, -1], .2)(p, n)), LIFT.point, THIN),
        card: uc(['A longitudinal ridge in the midline of the posterior wall of the prostatic urethra (inside; coloured on the outer surface of the urethra over it)', '前列腺部尿道後壁正中的縱嵴（在內面；此處於尿道外表面對應位置著色）'], ['The prostatic sinuses on either side receive the prostatic ducts', '兩側的前列腺竇接受前列腺管開口'])});
      emit(sex, {name: 'Seminal colliculus', zh: '精阜', system: sys, parent: 'Urethra', geometry: patch([ur], ball(coll, .003), LIFT.small),
        card: uc(['A rounded swelling on the middle of the urethral crest (verumontanum; coloured on the outer surface of the urethra over it)', '尿道脊中部的圓形隆起（精阜；此處於尿道外表面對應位置著色）'], ['The prostatic utricle opens on its summit and the ejaculatory ducts on either side of it', '前列腺小囊開口於其頂，射精管開口於其兩側'])});
      emit(sex, {name: 'Prostatic utricle', zh: '前列腺小囊', system: sys, parent: 'Urethra', geometry: patch([ur], ball(coll, .0015), LIFT.small + .0002),
        card: uc(['A small blind pouch opening on the summit of the seminal colliculus (coloured on the outer surface of the urethra over it)', '開口於精阜頂端的小盲囊（此處於尿道外表面對應位置著色）'], ['The remnant of the paramesonephric duct, homologous with the uterus and vagina', '副中腎管的遺跡，與子宮、陰道同源'])});
      // prostate zones (McNeal), coloured on the outer surface of the prostate
      const pr = 'Prostate', h = P.hi[1] - P.lo[1], pc = (where, role) => card('Prostate', '前列腺', where, role);
      emit(sex, {name: 'Peripheral zone of prostate', zh: '前列腺外圍區', system: 'reproductive', parent: pr, geometry: patch([pr], all(p => P.c[2] + .002 - p[2], p => P.c[1] + .15 * h - p[1]), LIFT.part),
        card: pc(['The posterior and lower part of the prostate, wrapped around the central zone (about 70 % of the gland)', '前列腺後部與下部，包繞中央區（約佔腺體 70%）'], ['Felt on rectal examination; where most prostate cancers arise', '直腸指診可摸到；大多數前列腺癌發生於此'])});
      emit(sex, {name: 'Central zone of prostate', zh: '前列腺中央區', system: 'reproductive', parent: pr, geometry: patch([pr], all(p => P.c[2] + .002 - p[2], p => p[1] - P.c[1] - .15 * h), LIFT.part),
        card: pc(['The upper posterior part of the prostate at its base, around the ejaculatory ducts (about 25 % of the gland)', '前列腺底部的上後部，圍繞射精管（約佔腺體 25%）'], ['The ejaculatory ducts run through it to the seminal colliculus', '射精管穿過此區至精阜'])});
      emit(sex, {name: 'Transition zone of prostate', zh: '前列腺過渡區', system: 'reproductive', parent: pr, geometry: patch([pr], all(p => p[2] - P.c[2] - .002, p => p[1] - P.c[1] + .1 * h, p => .008 - U.distTo(ur)(p) + .004), LIFT.part),
        card: pc(['Two small lobes around the upper prostatic urethra, in front of the central zone (about 5 % of the gland; coloured on the surface over them)', '圍繞前列腺部尿道上段的兩個小葉，位於中央區前方（約佔 5%；此處於其表面對應位置著色）'], ['Where benign prostatic hyperplasia arises, narrowing the urethra', '良性前列腺增生的發生處，會壓窄尿道'])});
      // epididymis, ductus deferens, testis
      for (const [S, zhS] of [['Left', '左'], ['Right', '右']]) {
        const ep = `${S} epididymis`, E = box(ep), eh = E.hi[1] - E.lo[1], ec = (where, role) => card('Epididymis', '副睪', where, role);
        const band = (a, b) => p => Math.min(p[1] - (E.lo[1] + a * eh), (E.lo[1] + b * eh) - p[1]);
        emit(sex, {name: `${S} head of epididymis`, zh: `${zhS}副睪頭`, system: 'reproductive', parent: ep, geometry: patch([ep], band(.66, 1.01), LIFT.part), card: ec(['The enlarged upper end of the epididymis, on the upper pole of the testis', '副睪膨大的上端，位於睪丸上極'], ['Receives the efferent ductules of the testis', '接受睪丸輸出小管'])});
        emit(sex, {name: `${S} body of epididymis`, zh: `${zhS}副睪體`, system: 'reproductive', parent: ep, geometry: patch([ep], band(.33, .66), LIFT.part), card: ec(['The middle part of the epididymis along the posterolateral border of the testis', '副睪沿睪丸後外側緣的中段'], ['The sinus of the epididymis lies between it and the testis', '副睪竇位於其與睪丸之間'])});
        emit(sex, {name: `${S} tail of epididymis`, zh: `${zhS}副睪尾`, system: 'reproductive', parent: ep, geometry: patch([ep], band(-.01, .33), LIFT.part), card: ec(['The lower end of the epididymis at the lower pole of the testis, continuous with the ductus deferens', '副睪下端，位於睪丸下極，延續為輸精管'], ['Stores mature sperm', '儲存成熟精子'])});
        const dd = `${S} deferent duct`, sv = box(`${S} seminal vesicle`);
        emit(sex, {name: `${S} ampulla of ductus deferens`, zh: `${zhS}輸精管壺腹`, system: 'reproductive', parent: dd, geometry: patch([dd], p => Math.min(sv.hi[1] + .004 - p[1], -.012 - p[2], .026 - Math.abs(p[0])), LIFT.part),
          card: card('Ductus deferens', '輸精管', ['The dilated end of the ductus deferens behind the bladder, medial to the seminal vesicle', '輸精管在膀胱後方、精囊內側的膨大末段'], ['Joins the duct of the seminal vesicle to form the ejaculatory duct', '與精囊管匯合成射精管'])});
        const ts2 = `${S} testis`;
        emit(sex, {name: `${S} visceral layer of tunica vaginalis`, zh: `${zhS}鞘膜臟層`, system: 'reproductive', parent: ts2, geometry: patch([ts2], p => U.distTo(ep)(p) - .003, LIFT.area),
          card: card('Testis', '睪丸', ['The inner layer of the tunica vaginalis, closely covering the testis and epididymis except along the posterior border where the vessels enter (coloured on the testis)', '睪丸鞘膜的內層，緊貼睪丸與副睪，後緣血管出入處除外（著色於睪丸表面）'], ['Separated from the parietal layer by a thin film of fluid; a hydrocele is fluid collected between them', '與壁層間有薄層液體；鞘膜積液即液體積聚於兩層之間'])});
      }
    }
  }

  // ---------- female internal genital organs (Human Reference Atlas)
  {
    const sex = 'female', cx = 'Cervix of uterus', lus = 'Lower uterine segment', cvj = 'Cervicovaginal junction', cpts = pointsOf(M(cx));
    const lc = mul(pointsOf(M(lus)).reduce(add, [0, 0, 0]), 1 / pointsOf(M(lus)).length);
    const IO = cpts.reduce((a, p) => len(sub(p, lc)) < len(sub(a, lc)) ? p : a), EO = cpts.reduce((a, p) => len(sub(p, lc)) > len(sub(a, lc)) ? p : a), ax = unit(sub(EO, IO));
    const along = p => dot(sub(p, IO), ax) / len(sub(EO, IO));
    // angle around the cervical axis, 0 = anterior (towards +z), ±180 = posterior
    const e1 = unit(sub([0, 0, 1], mul(ax, ax[2]))), e2 = [ax[1] * e1[2] - ax[2] * e1[1], ax[2] * e1[0] - ax[0] * e1[2], ax[0] * e1[1] - ax[1] * e1[0]];
    const ang = p => { const q = sub(p, IO); return Math.atan2(dot(q, e2), dot(q, e1)) * 180 / Math.PI; };
    const cc = (where, role) => card('Cervix of uterus', '子宮頸', where, role), fc = (where, role) => card('Cervicovaginal junction (vaginal fornix)', '子宮頸陰道交界（陰道穹窿）', where, role);
    emit(sex, {name: 'Internal os', zh: '子宮頸內口', system: 'reproductive', parent: cx, geometry: patch([cx], ball(IO, .004), LIFT.point), card: cc(['The upper opening of the cervical canal into the cavity of the uterus, at the junction of the cervix with the isthmus (inside; coloured on the surface over it)', '子宮頸管通入子宮腔的上口，位於子宮頸與子宮峽交界（在內部；此處於表面對應位置著色）'], ['Its competence keeps a pregnancy in the uterus (cervical insufficiency when it opens early)', '其閉合功能維持妊娠（過早擴張即子宮頸閉鎖不全）'])});
    emit(sex, {name: 'External os', zh: '子宮頸外口', system: 'reproductive', parent: cx, geometry: patch([cx], ball(EO, .0035), LIFT.point), card: cc(['The lower opening of the cervical canal into the vagina, on the tip of the vaginal part of the cervix', '子宮頸管通入陰道的下口，位於子宮頸陰道部尖端'], ['Round in women who have not given birth, a transverse slit after vaginal birth; the transformation zone around it is where cervical smears are taken', '未產婦呈圓形，經陰道分娩後呈橫裂；周圍的轉化區為子宮頸抹片取樣處'])});
    emit(sex, {name: 'Cervical canal', zh: '子宮頸管', system: 'reproductive', parent: cx, geometry: patch([cx], (p, n) => Math.min((along(p) + .02) * .03, (1.02 - along(p)) * .03, (12 - Math.abs(ang(p))) * .0003, facing([0, 0, 1], -.2)(p, n)), LIFT.line), card: cc(['The spindle-shaped canal running through the cervix from the internal os to the external os (inside; coloured as a strip on the anterior surface along its course)', '貫穿子宮頸、由內口至外口的梭形管道（在內部；此處沿其走向於前表面著色成條帶）'], ['Lined by mucus-secreting folds (plicae palmatae); the mucus plug blocks it in pregnancy', '內襯分泌黏液的皺襞（棕櫚襞）；妊娠時由黏液栓封閉'])});
    const sector = (c, w) => p => (w - Math.abs(((ang(p) - c + 540) % 360) - 180)) * .0003;
    emit(sex, {name: 'Vaginal fornix', zh: '陰道穹窿', system: 'reproductive', parent: cvj, geometry: patch([cvj], () => .01, LIFT.area), card: fc(['The recess of the vagina around the vaginal part of the cervix, divided into anterior, posterior and two lateral parts', '陰道環繞子宮頸陰道部的隱窩，分為前、後與兩側部分'], ['The cervix and the pelvic organs around it can be felt through it on examination', '檢查時可經此觸及子宮頸及周圍盆腔器官'])});
    emit(sex, {name: 'Anterior fornix', zh: '前穹窿', system: 'reproductive', parent: cvj, geometry: patch([cvj], sector(0, 50), LIFT.part), card: fc(['The shallow part of the vaginal fornix in front of the cervix', '陰道穹窿在子宮頸前方的淺部'], ['Related to the bladder in front', '前方鄰膀胱'])});
    emit(sex, {name: 'Posterior fornix', zh: '後穹窿', system: 'reproductive', parent: cvj, geometry: patch([cvj], sector(180, 55), LIFT.part), card: fc(['The deepest part of the vaginal fornix, behind the cervix', '陰道穹窿最深的部分，位於子宮頸後方'], ['Separated from the recto-uterine pouch only by the vaginal wall and peritoneum: fluid or blood in the pouch can be drained through it (culdocentesis)', '與子宮直腸陷凹只隔陰道壁與腹膜：陷凹積液或積血可由此穿刺引流（後穹窿穿刺）'])});
    emit(sex, {name: 'Lateral fornix', zh: '側穹窿', system: 'reproductive', parent: cvj, geometry: patch([cvj], p => Math.max(sector(90, 35)(p), sector(-90, 35)(p)), LIFT.part), card: fc(['The two side parts of the vaginal fornix, beside the cervix', '陰道穹窿在子宮頸兩側的部分'], ['The ureter and the uterine artery cross about 1.5 to 2 cm lateral to them', '輸尿管與子宮動脈在其外側約 1.5–2 公分交叉'])});
    const bl = 'Broad ligament of uterus', ovl = Math.min(M('Left ovarian ligament').lo[1], M('Right ovarian ligament').lo[1]);
    emit(sex, {name: 'Mesometrium', zh: '子宮繫膜', system: 'reproductive', parent: bl, geometry: patch([bl], p => Math.min(ovl + .002 - p[1], .045 - Math.abs(p[0])), LIFT.part), card: card('Broad ligament of uterus', '子宮闊韌帶', ['The largest, lower part of the broad ligament, below the mesosalpinx and mesovarium, attached to the side of the uterus', '子宮闊韌帶最大的下部，位於輸卵管繫膜與卵巢繫膜下方，附於子宮側緣'], ['Contains the uterine vessels, the ureter near its base and the cardinal ligament below', '內含子宮血管，其底部附近有輸尿管，下方為主韌帶'])});
    for (const [S, zhS] of [['Left', '左'], ['Right', '右']]) {
      const ist = `${S} isthmus of uterine tube`, ic = mul(pointsOf(M(ist)).reduce(add, [0, 0, 0]), 1 / pointsOf(M(ist)).length), corn = 'Uterine cornua', cp = pointsOf(M(corn)).filter(p => p[0] * (S === 'Left' ? 1 : -1) > 0);
      const j = cp.reduce((a, p) => len(sub(p, ic)) < len(sub(a, ic)) ? p : a);
      emit(sex, {name: `${S} uterine part of uterine tube`, zh: `${zhS}輸卵管子宮部（間質部）`, system: 'reproductive', parent: corn, geometry: patch([corn], ball(j, .005), LIFT.point), card: card('Uterine cornu', '子宮角', ['The short intramural part of the uterine tube running through the wall of the uterus at the cornu (inside the wall; coloured on the surface over it)', '輸卵管穿過子宮角子宮壁的短段（在壁內；此處於表面對應位置著色）'], ['Opens into the cavity of the uterus at the uterine ostium; the narrowest part of the tube', '於子宮口開口入子宮腔；輸卵管最窄處'])});
    }
  }

  // ---------- rectum and anal canal (one set for both sexes)
  {
    const re = 'Rectum', R = box(re), eas = 'External anal sphincter', E = box(eas), top = E.hi[1], bot = R.lo[1], Lc = top - bot, rc = (where, role) => card('Rectum', '直腸', where, role);
    const band = (y0, y1) => p => Math.min(p[1] - y0, y1 - p[1]);
    const pect = bot + .5 * Lc, hilton = bot + .25 * Lc;
    const side = sx => p => (p[0] - R.c[0]) * sx - .002;
    const canal = (name, zh, f, lift, where, role) => emit(null, {name, zh, system: 'digestive', parent: re, geometry: patch([re], f, lift, THIN), card: card('Anal canal (lowest part of the rectum mesh)', '肛管（直腸模型最下段）', where, role)});
    canal('Anorectal line', '肛門直腸線', band(top - W, top + W), LIFT.line, ['The junction of the rectum and the anal canal at the upper end of the anal columns, where puborectalis slings the bowel (inside; coloured on the outer surface at its level)', '直腸與肛管交界，位於肛柱上端、恥骨直腸肌環繞處（在內面；此處於外表面同一高度著色）'], ['The anorectal ring felt on rectal examination lies here', '直腸指診可摸到的肛門直腸環位於此']);
    canal('Anal columns', '肛柱', band(pect + .001, top - .001), LIFT.part, ['Six to ten vertical mucosal folds in the upper half of the anal canal (inside; coloured on the outer surface over them)', '肛管上半部 6–10 條縱行黏膜皺襞（在內面；此處於外表面對應位置著色）'], ['Contain the terminal branches of the superior rectal artery and vein', '內含直腸上動、靜脈的終支']);
    canal('Anal valves', '肛瓣', band(pect - W, pect + W), LIFT.small, ['Small crescentic folds joining the lower ends of the anal columns, at the pectinate line (inside; coloured on the outer surface at their level)', '連接肛柱下端的小半月形皺襞，位於齒狀線（在內面；此處於外表面同一高度著色）'], ['Anal glands open into the sinuses above them; infection here starts anal abscesses and fistulae', '肛腺開口於其上方的肛竇；此處感染引起肛周膿瘍與肛瘻']);
    canal('Anal sinuses', '肛竇', band(pect + .0005, pect + .0028), LIFT.point, ['Small pockets above the anal valves, between the lower ends of the anal columns (inside; coloured on the outer surface at their level)', '肛瓣上方、肛柱下端之間的小凹袋（在內面；此處於外表面同一高度著色）'], ['Receive the ducts of the anal glands and secrete mucus during defaecation', '接受肛腺導管開口，排便時分泌黏液']);
    canal('Pectinate line', '齒狀線', band(pect - W, pect + W), LIFT.small + .0002, ['The wavy line formed by the anal valves about the middle of the anal canal (dentate line; inside, coloured on the outer surface at its level)', '肛管中部由肛瓣形成的波浪狀線（又稱梳狀線；在內面，此處於外表面同一高度著色）'], ['Divides the canal by origin: above it visceral nerves, superior rectal vessels and internal iliac nodes; below it the pudendal nerve, inferior rectal vessels and superficial inguinal nodes; internal haemorrhoids arise above, external below', '依胚胎來源劃分肛管：上方為內臟神經、直腸上血管、髂內淋巴結；下方為陰部神經、直腸下血管、腹股溝淺淋巴結；內痔在其上、外痔在其下']);
    canal('Anal pecten', '肛梳', band(hilton + .0008, pect - .0008), LIFT.part, ['The smooth band of the anal canal between the pectinate line and the anocutaneous line (inside; coloured on the outer surface over it)', '肛管在齒狀線與肛門皮膚線之間的光滑環帶（在內面；此處於外表面對應位置著色）'], ['Covered by stratified squamous epithelium without hair or glands; very sensitive (somatic nerves)', '覆蓋無毛無腺的複層鱗狀上皮；感覺敏銳（軀體神經）']);
    canal('Anocutaneous line', '肛門皮膚線', band(hilton - W, hilton + W), LIFT.line, ['The lower border of the anal pecten, where the anal canal meets the skin of the anus (white line of Hilton; inside, coloured on the outer surface at its level)', '肛梳下緣，肛管與肛門皮膚交界（Hilton 白線；在內面，此處於外表面同一高度著色）'], ['Marks the interval between the internal and external anal sphincters', '標示肛門內、外括約肌之間的間隙']);
    emit(null, {name: 'Perineal (anorectal) flexure', zh: '肛管直腸曲', system: 'digestive', parent: re, geometry: patch([re], all(band(top, top + .012), p => W - Math.abs(p[0] - R.c[0]), facing([0, 0, -1], .2)), LIFT.band, THIN), card: rc(['The bend of about 80° where the rectum turns down and back into the anal canal, held forward by the puborectalis sling', '直腸向下後轉入肛管約 80° 的彎曲，由恥骨直腸肌懸帶向前牽拉'], ['The angle relaxes during defaecation and helps keep continence at rest', '排便時角度變直；靜止時協助控制排便'])});
    emit(null, {name: 'Rectal ampulla', zh: '直腸壺腹', system: 'digestive', parent: re, geometry: patch([re], band(top + .012, top + .045), LIFT.part), card: rc(['The dilated lower part of the rectum, resting on the pelvic floor above the anorectal flexure', '直腸下部膨大處，位於肛管直腸曲上方、坐於骨盆底'], ['Holds faeces until defaecation; its stretching gives the urge to defaecate', '排便前儲存糞便；其擴張產生便意'])});
    emit(null, {name: 'Sacral flexure of rectum', zh: '直腸薦曲', system: 'digestive', parent: re, geometry: patch([re], all(band(top + .035, R.hi[1] + .001), p => W - Math.abs(p[0] - R.c[0]), facing([0, .2, -1], .2)), LIFT.band, THIN), card: rc(['The curve of the rectum following the concavity of the sacrum and coccyx, convex backwards', '直腸順著薦骨與尾骨前凹形成的彎曲，向後凸'], ['Makes the rectum turn forward and down towards the anorectal flexure', '使直腸轉向前下至肛管直腸曲'])});
    const fold = (yc, sx) => all(band(yc - W, yc + W), side(sx));
    const yI = top + .02, yM = top + .04, yS = top + .062;
    const fc2 = (where, role) => rc(where, role);
    emit(null, {name: 'Inferior transverse rectal fold', zh: '下橫褶（直腸）', system: 'digestive', parent: re, geometry: patch([re], fold(yI, 1), LIFT.line, THIN), card: fc2(['The lowest of the three transverse folds of the rectum, on the left wall (inside; coloured on the outer surface over it)', '直腸三條橫褶中最低者，位於左壁（在內面；此處於外表面對應位置著色）'], ['The folds support the weight of faeces in the ampulla', '橫褶承托壺腹內糞便的重量'])});
    emit(null, {name: 'Middle transverse rectal fold', zh: '中橫褶（直腸）', system: 'digestive', parent: re, geometry: patch([re], fold(yM, -1), LIFT.line, THIN), card: fc2(['The largest and most constant fold, on the right wall about 7 cm above the anus, at the level of the peritoneal reflection (Kohlrausch fold; inside, coloured on the outer surface over it)', '最大且最恆定的橫褶，位於右壁、距肛門約 7 公分，平腹膜反折（Kohlrausch 褶；在內面，此處於外表面對應位置著色）'], ['A landmark in sigmoidoscopy and rectal surgery', '乙狀結腸鏡與直腸手術的標誌'])});
    emit(null, {name: 'Superior transverse rectal fold', zh: '上橫褶（直腸）', system: 'digestive', parent: re, geometry: patch([re], fold(yS, 1), LIFT.line, THIN), card: fc2(['The highest of the three transverse folds, on the left wall near the rectosigmoid junction (inside; coloured on the outer surface over it)', '三條橫褶中最高者，位於左壁、近直腸乙狀結腸交界（在內面；此處於外表面對應位置著色）'], ['Together with the other two they form the rectal valves (of Houston)', '與另兩條合稱直腸瓣（Houston 瓣）'])});
    emit(null, {name: 'Rectal valves', zh: '直腸橫褶', system: 'digestive', parent: re, geometry: patch([re], any(fold(yI, 1), fold(yM, -1), fold(yS, 1)), LIFT.band, THIN), card: fc2(['The three transverse folds of the rectum (of Houston): superior and inferior on the left wall, middle on the right (inside; coloured on the outer surface over them)', '直腸三條橫褶（Houston 瓣）：上、下兩條在左壁，中間一條在右壁（在內面；此處於外表面對應位置著色）'], ['They make the rectum zigzag and support its contents', '使直腸內腔呈曲折，承托腸內容物'])});
    emit(null, {name: 'Mesorectum', zh: '直腸繫膜', system: 'digestive', parent: re, geometry: patch([re], all(band(top + .01, R.hi[1] + .001), facing([0, 0, -1], -.1)), LIFT.area), card: rc(['The fatty sleeve around the back and sides of the rectum, inside the mesorectal fascia (coloured on the rectal surface it covers)', '包繞直腸後方與兩側的脂肪鞘，位於直腸繫膜筋膜內（著色於其覆蓋的直腸表面）'], ['Holds the superior rectal vessels and the pararectal lymph nodes; removed whole in total mesorectal excision for rectal cancer', '內含直腸上血管與直腸旁淋巴結；直腸癌全直腸繫膜切除時整塊切除'])});
    // external anal sphincter: three parts from below upwards
    // the sphincter is a tilted ring: its layers follow the ring's axis (the direction of least spread of its vertices, pointing up), not the world height
    const ep = pointsOf(M(eas)), em = mul(ep.reduce(add, [0, 0, 0]), 1 / ep.length), cov = [0, 1, 2].map(i => [0, 1, 2].map(j => ep.reduce((t, q) => t + (q[i] - em[i]) * (q[j] - em[j]), 0) / ep.length));
    const tr = cov[0][0] + cov[1][1] + cov[2][2]; let ea = [0, 1, 0]; for (let it = 0; it < 60; it++) ea = unit([0, 1, 2].map(i => tr * ea[i] - (cov[i][0] * ea[0] + cov[i][1] * ea[1] + cov[i][2] * ea[2])));
    if (ea[1] < 0) ea = mul(ea, -1);
    const et = p => dot(sub(p, em), ea), tLo = Math.min(...ep.map(et)), tHi = Math.max(...ep.map(et)), eh = tHi - tLo;
    const ec = (where, role) => card('External anal sphincter', '肛門外括約肌', where, role), eb = (a, b) => p => Math.min(et(p) - (tLo + a * eh), (tLo + b * eh) - et(p));
    emit(null, {name: 'Subcutaneous part of external anal sphincter', zh: '肛門外括約肌皮下部', system: 'muscular', parent: eas, geometry: patch([eas], eb(-.01, .33), LIFT.part), card: ec(['The lowest ring of the external anal sphincter, around the lower end of the anal canal under the skin', '肛門外括約肌最下的環，在皮下環繞肛管下端'], ['No bony attachment; lies below the internal sphincter', '無骨性附著；位於肛門內括約肌下方'])});
    emit(null, {name: 'Superficial part of external anal sphincter', zh: '肛門外括約肌淺部', system: 'muscular', parent: eas, geometry: patch([eas], eb(.33, .66), LIFT.part), card: ec(['The middle part of the external anal sphincter, running from the perineal body in front to the anococcygeal body behind', '肛門外括約肌中間部，由前方會陰體延至後方肛尾體'], ['The only part attached to bone (via the anococcygeal ligament to the coccyx)', '唯一附著於骨的部分（經肛尾韌帶至尾骨）'])});
    emit(null, {name: 'Deep part of external anal sphincter', zh: '肛門外括約肌深部', system: 'muscular', parent: eas, geometry: patch([eas], eb(.66, 1.01), LIFT.part), card: ec(['The upper ring of the external anal sphincter, blending with puborectalis', '肛門外括約肌最上的環，與恥骨直腸肌融合'], ['Forms part of the anorectal ring', '構成肛門直腸環的一部分'])});
  }

  // ---------- venous plexuses, coloured on the organs (or bones) they surround
  {
    const vc = (organ, zhOrgan, where, role) => card(organ, zhOrgan, where, role);
    for (const sex of ['male', 'female']) {
      const bl = `Urinary bladder @${sex}`, B = box(bl);
      emit(sex, {name: 'Vesical venous plexus', zh: '膀胱靜脈叢', system: 'venous', parent: 'Urinary bladder', geometry: patch([bl], p => B.c[1] - p[1], LIFT.area),
        card: vc('Urinary bladder', '膀胱', ['The network of veins around the lower part and neck of the bladder (coloured on the bladder surface it surrounds)', '環繞膀胱下部與膀胱頸的靜脈網（著色於其包繞的膀胱表面）'], [sex === 'male' ? 'Continuous with the prostatic venous plexus; drains to the internal iliac veins' : 'Continuous with the vaginal venous plexus; drains to the internal iliac veins', sex === 'male' ? '與前列腺靜脈叢相連；回流至內髂靜脈' : '與陰道靜脈叢相連；回流至內髂靜脈'])});
      // sacral venous plexus on the pelvic surface of the sacrum, between the anterior sacral foramina
      const sa = `Sacrum @${sex}`, S = box(sa), SP = projection([M(sa)], [0, -.3, 1], [0, 1, 0], .0005), seen = p => { const [x, y] = SP.toCell(p); return -dot(p, SP.f) - SP.depthAt(x, y)[0] < .003; };
      emit(sex, {name: 'Sacral venous plexus', zh: '薦靜脈叢', system: 'venous', parent: 'Sacrum', geometry: patch([sa], (p, n) => Math.min(.022 - Math.abs(p[0]), p[1] - (S.lo[1] + .2 * (S.hi[1] - S.lo[1])), S.hi[1] - .03 - p[1], seen(p) ? .01 : -.01, facing([0, -.3, 1], .3)(p, n)), LIFT.area),
        card: vc('Sacrum', '薦骨', ['The network of veins on the pelvic surface of the sacrum, around the median and lateral sacral veins (coloured on the bone)', '薦骨盆面上、圍繞薦正中與外側薦靜脈的靜脈網（著色於骨面）'], ['Joins the internal vertebral venous plexus through the sacral foramina; can bleed heavily in rectal surgery', '經薦孔與椎內靜脈叢相通；直腸手術時可大量出血'])});
    }
    // rectal venous plexuses (one set): around the anal canal and lower rectum
    const re = 'Rectum', R = box(re), eas = 'External anal sphincter', E = box(eas), top = E.hi[1], bot = R.lo[1], pect = bot + .5 * (top - bot);
    emit(null, {name: 'Rectal venous plexus', zh: '直腸靜脈叢', system: 'venous', parent: re, geometry: patch([re], p => top + .03 - p[1], LIFT.area),
      card: vc('Rectum', '直腸', ['The veins around the lower rectum and anal canal, in an internal (submucous) and an external part (coloured on the rectal surface)', '直腸下段與肛管周圍的靜脈，分內（黏膜下）、外兩部（著色於直腸表面）'], ['Drains above to the superior rectal vein (portal system) and below to the middle and inferior rectal veins (systemic): a portosystemic anastomosis', '上經上直腸靜脈入門靜脈系統，下經直腸中、下靜脈入體循環：門體靜脈吻合處'])});
    emit(null, {name: 'Internal rectal venous plexus', zh: '內直腸靜脈叢', system: 'venous', parent: re, geometry: patch([re], p => Math.min(p[1] - pect, top + .004 - p[1]), LIFT.band),
      card: vc('Anal canal (lowest part of the rectum mesh)', '肛管（直腸模型最下段）', ['The submucous veins of the anal columns above the pectinate line (inside the wall; coloured on the outer surface over them)', '齒狀線以上、肛柱黏膜下的靜脈（在壁內；此處於外表面對應位置著色）'], ['Their dilatation forms internal haemorrhoids', '其曲張形成內痔'])});
    emit(null, {name: 'External rectal venous plexus', zh: '外直腸靜脈叢', system: 'venous', parent: eas, geometry: patch([eas], p => pect - p[1] + .002, LIFT.area),
      card: vc('External anal sphincter', '肛門外括約肌', ['The veins outside the muscle wall of the lower anal canal, below the pectinate line (coloured on the external anal sphincter around them)', '齒狀線以下、肛管肌層外的靜脈（著色於其周圍的肛門外括約肌）'], ['Their dilatation or thrombosis forms external haemorrhoids', '其曲張或栓塞形成外痔'])});
    // female: uterine, vaginal, ovarian
    const side = (n, f) => { const b = box(n); return p => Math.abs(p[0] - b.c[0]) - f * (b.hi[0] - b.lo[0]) / 2; };
    emit('female', {name: 'Uterine venous plexus', zh: '子宮靜脈叢', system: 'venous', parent: 'Body of uterus', geometry: patch(['Body of uterus', 'Cervix of uterus'], (p, n, o) => side(o, .55)(p), LIFT.area),
      card: vc('Uterus', '子宮', ['The veins along the sides of the uterus, between the layers of the broad ligament (coloured on the sides of the uterus)', '沿子宮兩側、在闊韌帶兩層之間的靜脈（著色於子宮側面）'], ['Drains through the uterine veins to the internal iliac veins; continuous with the vaginal and ovarian plexuses', '經子宮靜脈回流至內髂靜脈；與陰道及卵巢靜脈叢相連'])});
    emit('female', {name: 'Vaginal venous plexus', zh: '陰道靜脈叢', system: 'venous', parent: 'Vagina', geometry: patch(['Vagina'], side('Vagina', .5), LIFT.area),
      card: vc('Vagina', '陰道', ['The veins along the sides of the vagina (coloured on its lateral walls)', '沿陰道兩側的靜脈（著色於其側壁）'], ['Drains to the internal iliac veins; continuous with the uterine and vesical plexuses', '回流至內髂靜脈；與子宮及膀胱靜脈叢相連'])});
    emit('female', {name: 'Ovarian venous plexus', zh: '卵巢靜脈叢', system: 'venous', parent: 'Left suspensory ligament of ovary', geometry: patch(['Left suspensory ligament of ovary', 'Right suspensory ligament of ovary'], () => .01, LIFT.area),
      card: vc('Suspensory ligaments of the ovaries', '卵巢懸韌帶', ['The pampiniform-like plexus of veins leaving the hilum of each ovary in the suspensory ligament (coloured on the ligament that carries it)', '由卵巢門發出、在卵巢懸韌帶內的蔓狀靜脈叢（著色於承載它的韌帶）'], ['Forms the ovarian vein: the right drains to the inferior vena cava, the left to the left renal vein', '匯成卵巢靜脈：右側入下腔靜脈，左側入左腎靜脈'])});
    // internal vertebral venous plexus: on the walls of the vertebral canal of the lumbar vertebrae (the vertebral foramen seen from above)
    const vert = ['First', 'Second', 'Third', 'Fourth', 'Fifth'].map(n => `${n} lumbar vertebra`);
    const canal = new Map(vert.map(v => { const P = projection([M(v)], [0, 1, 0], [0, 0, -1], .0005); return [v, {P, h: P.holes[0]}]; }));
    emit(null, {name: 'Internal vertebral venous plexus', zh: '椎內靜脈叢', system: 'venous', parent: vert[0], geometry: patch(vert, (p, n, o) => { const c = canal.get(o); return c.h ? .0025 - c.P.holeDistance(c.h, p, .005) : -.01; }, LIFT.area),
      card: vc('Lumbar vertebrae (vertebral canal)', '腰椎（椎管）', ['The valveless veins in the epidural space lining the vertebral canal (coloured on the walls of the canal of the lumbar vertebrae)', '襯於椎管硬膜外腔的無瓣靜脈（著色於腰椎椎管壁）'], ['Connects the pelvic veins with the veins of the skull: a route for the spread of prostate and other pelvic cancers to the spine', '連通盆腔靜脈與顱內靜脈：前列腺等盆腔癌轉移至脊柱的途徑'])});
  }
  return out;
}
