// Bony surface marks of the skull and neck bones (2026-12 batch): the cranial sutures, the craniometric points, the sella region and other features that the exam list names and that were
// only cards until now. Like head-bone-landmarks.mjs, every mark is a thin patch lifted 0.4 mm off the bone it belongs to (coloured on the bone, no floating models), so it can be searched,
// picked and quizzed, and rides the skull with the head rig. Returned separately (headBoneSurface) and built after every other structure, so earlier ids stay as they are.
//
// How the positions were found (BodyParts3D skull, millimetres; x is the patient's left, y up, z forward):
//   - sutures: the band of each bone that lies within about a millimetre of the neighbouring bone (the mesh shows the suture as the line where two bones meet);
//   - points (bregma, lambda, pterion, asterion ...): the meeting place of those suture bands, or the extreme point of the bone, found from the mesh;
//   - the rest from the textbook relation to those measured places; each is approximate to a few millimetres and checked on the 3D model.
// scripts/check-schematic-models.mjs checks that each patch lies on its bone.
import {sub, add, mul, len, cross} from '../lib/paokao-util.mjs';

const SIDES = [{w: 'Right', zh: '右', sx: -1}, {w: 'Left', zh: '左', sx: 1}];
const MM = .001, P = (x, y, z) => [x * MM, y * MM, z * MM], m = v => v * 1000;

export default function headBoneSurface(U, {only} = {}) {   // `only` (a RegExp on the structure name) is for the development scripts: it builds just those marks
  const out = [];
  /** One structure: a patch (or several, one per bone) with its bilingual card; the first part carries the structure, the others are siblings (same name, same card, own bone). */
  const mark = (name, zh, parts, [bonePhrase, boneZh], [descEn, descZh], [relEn, relZh]) => {
    if (only && !only.test(name)) return;
    if (typeof parts === 'function') parts = parts();
    const live = parts.filter(p => p.geometry.indices.length);
    if (!live.length) throw new Error(`head-bone surface ${name}: empty patch`);
    live.forEach((p, i) => {
      const geometry = largest(p.geometry);
      out.push({name, zh, system: 'skeletal', kind: 'landmark', parent: p.bone, ...(p.hosts ? {hosts: p.hosts} : {}), geometry: [geometry], cap: capFor(name, geometry), ...(i ? {sibling: true} : {}),
        card: {origin: [bonePhrase, boneZh], course: [descEn, descZh], supply: [relEn, relZh]}, refs: []});
    });
  };
  /** Triangle budget of a patch after the build's simplification (the border is kept): small marks need few triangles, long thin ones (sutures, margins, lines, crests) more. */
  const capFor = (name, g) => {
    if (/suture|margin|crest|line/i.test(name)) return 1200;
    if (/cranial fossa/i.test(name)) return 8000;   // a whole region of the skull base, one smooth sheet with a long outline
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < g.positions.length; i += 3) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], g.positions[i + k]); hi[k] = Math.max(hi[k], g.positions[i + k]); }
    const diag = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) * 1000;   // millimetres
    return /alveolar/i.test(name) ? 400 : diag < 20 ? 200 : diag < 45 ? 350 : diag < 90 ? 600 : 900;
  };
  const sided = (S, en, zh) => [`${S.w} ${en}`, `${S.zh}${zh}`];
  /** Disc of surface around a point (the point is moved onto the bone first when it is not on it). */
  const disc = (b, c, r) => U.surfacePatch(b, U.onSurface(b, c, 0), r, .0004);
  /** Surface within r of a polyline (a canal axis, a ridge, a line). */
  const along = (b, pts, r, off = .0004) => U.patchWhere(b, U.nearPolyline(pts, r), off, U.nearPolyline(pts, r + .004), Math.max(.0007, r / 5));
  /** Surface where a predicate on the centre of the triangle (millimetres) holds, with a refined outline. */
  const where = (b, keep, near, {off = .0004, face, edge = .0009} = {}) => U.patchWhere(b, tr => keep(tr.mid.map(m)) && (!face || face(tr.n)), off, p => near(p.map(m)), edge);
  /** Disc of surface on one bone around a point given in millimetres. */
  const dot = (b, x, y, z, r, off = .0004) => U.surfacePatch(b, U.onSurface(b, P(x, y, z), 0), r * MM, off);
  const surf = (b, p) => U.onSurface(b, p, 0);
  /** Keep only the largest connected piece of a patch (a stray sliver of the outline would count as a detached fragment). */
  const largest = g => {
    const n = g.positions.length / 3, par = Int32Array.from({length: n}, (_, i) => i), find = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; };
    for (let t = 0; t < g.indices.length; t += 3) { par[find(g.indices[t])] = find(g.indices[t + 1]); par[find(g.indices[t + 1])] = find(g.indices[t + 2]); }
    const cnt = new Map(); for (let t = 0; t < g.indices.length; t += 3) { const r = find(g.indices[t]); cnt.set(r, (cnt.get(r) ?? 0) + 1); }
    let best = -1, bc = -1; for (const [r, c] of cnt) if (c > bc) { bc = c; best = r; }
    const map = new Map(), pos = [], idx = [];
    for (let t = 0; t < g.indices.length; t += 3) if (find(g.indices[t]) === best) for (let k = 0; k < 3; k++) { const v = g.indices[t + k]; if (!map.has(v)) { map.set(v, pos.length / 3); pos.push(g.positions[v * 3], g.positions[v * 3 + 1], g.positions[v * 3 + 2]); } idx.push(map.get(v)); }
    return {positions: Float32Array.from(pos), indices: Uint32Array.from(idx)};
  };
  /** Fast distance to the surface of some bones: the triangles are sampled every ~0.8 mm into a grid, so a nearness test is a lookup (the exact closest-point search is too slow for the refined outlines). */
  const fieldCache = new Map();
  const field = bones => {
    const key = bones.join('|'); if (fieldCache.has(key)) return fieldCache.get(key);
    const cell = .002, grid = new Map(), keyOf = (i, j, k) => i * 73856093 ^ j * 19349663 ^ k * 83492791;
    const put = p => { const i = Math.floor(p[0] / cell), j = Math.floor(p[1] / cell), k = Math.floor(p[2] / cell), h = keyOf(i, j, k); (grid.get(h) ?? grid.set(h, []).get(h)).push(p); };
    for (const b of bones) {
      const mm = U.mesh(b), pos = mm.positions, idx = mm.indices;
      for (let t = 0; t < idx.length; t += 3) {
        const A = [0, 1, 2].map(k => pos[idx[t] * 3 + k]), B = [0, 1, 2].map(k => pos[idx[t + 1] * 3 + k]), C = [0, 1, 2].map(k => pos[idx[t + 2] * 3 + k]);
        const e = Math.max(len(sub(B, A)), len(sub(C, B)), len(sub(A, C))), n = Math.max(1, Math.ceil(e / .0008));
        for (let a = 0; a <= n; a++) for (let c = 0; c <= n - a; c++) { const u = a / n, v = c / n, w2 = 1 - u - v; put([A[0] * w2 + B[0] * u + C[0] * v, A[1] * w2 + B[1] * u + C[1] * v, A[2] * w2 + B[2] * u + C[2] * v]); }
      }
    }
    const dist = (p, max) => {
      const r = Math.ceil(max / cell), i0 = Math.floor(p[0] / cell), j0 = Math.floor(p[1] / cell), k0 = Math.floor(p[2] / cell); let best = Infinity;
      for (let i = i0 - r; i <= i0 + r; i++) for (let j = j0 - r; j <= j0 + r; j++) for (let k = k0 - r; k <= k0 + r; k++) { const l = grid.get(keyOf(i, j, k)); if (l) for (const q of l) { const d = len(sub(q, p)); if (d < best) best = d; } }
      return best;
    };
    fieldCache.set(key, dist); return dist;
  };
  /** Band of bone `a` that lies within d (mm) of any of the bones `others` (a suture seen from one side), optionally cut by a predicate on the point (mm). */
  const contact = (a, others, d, keep = () => true) => {
    const dist = field(others);
    return U.patchWhere(a, tr => dist(tr.mid, d * MM) < d * MM && keep(tr.mid.map(m)), .0004, p => dist(p, (d + 3) * MM) < (d + 3) * MM, .0010);
  };

  const FR = 'Frontal bone', OCC = 'Occipital bone', PL = 'Left parietal bone', PR = 'Right parietal bone';

  const firstBatch = () => {
    // ================= Sutures (bands on both bones that meet there)
    mark('Coronal suture', '冠狀縫', [{bone: FR, geometry: contact(FR, [PL, PR], 1.3)}, {bone: PL, geometry: contact(PL, [FR], 1.3)}, {bone: PR, geometry: contact(PR, [FR], 1.3)}], ['Between the frontal bone and the two parietal bones', '額骨與兩側頂骨之間'],
      ['The joint that crosses the top of the skull from side to side, between the back edge of the frontal bone and the front edges of the two parietal bones', '由顱頂一側橫越到另一側的骨縫，位於額骨後緣與兩側頂骨前緣之間'],
      ['Meets the sagittal suture at the bregma; in the infant the gap at this meeting place is the anterior fontanelle', '與矢狀縫在前囟點相會；嬰兒此處的空隙為前囟門']);
    mark('Sagittal suture', '矢狀縫', [{bone: PL, geometry: contact(PL, [PR], 1.3)}, {bone: PR, geometry: contact(PR, [PL], 1.3)}], ['Between the two parietal bones', '兩側頂骨之間'],
      ['The joint along the midline of the roof of the skull, between the inner edges of the two parietal bones, running from the bregma back to the lambda', '沿顱頂正中線走行的骨縫，位於兩側頂骨內緣之間，由前囟點向後到人字點'],
      ['The superior sagittal sinus lies under it inside the skull; it divides the skull roof into a right and a left half', '顱內上矢狀竇在其下方；把顱頂分成左右兩半']);
    mark('Lambdoid suture', '人字縫', [{bone: OCC, geometry: contact(OCC, [PL, PR], 1.3)}, {bone: PL, geometry: contact(PL, [OCC], 1.3)}, {bone: PR, geometry: contact(PR, [OCC], 1.3)}], ['Between the occipital bone and the two parietal bones', '枕骨與兩側頂骨之間'],
      ['The joint at the back of the skull, shaped like an inverted V, between the upper edge of the occipital bone and the back edges of the two parietal bones', '位於顱骨後方、呈倒 V 形的骨縫，介於枕骨上緣與兩側頂骨後緣之間'],
      ['Meets the sagittal suture at the lambda; at its lower ends it continues into the occipitomastoid suture on each side', '與矢狀縫在人字點相會；兩側下端分別延續為枕乳縫']);
    for (const S of SIDES) {
      const PB = S.sx > 0 ? PL : PR, TB = `${S.w} temporal bone`;
      mark(...sided(S, 'squamous suture', '鱗狀縫'), [{bone: TB, geometry: contact(TB, [PB], 1.3)}, {bone: PB, geometry: contact(PB, [TB], 1.3)}], ['Between the temporal bone and the parietal bone', '顳骨與頂骨之間'],
        ['The arched joint along the lower edge of the parietal bone, where it overlaps the thin squamous part of the temporal bone', '沿頂骨下緣呈弧形的骨縫，頂骨在此與顳骨鱗部薄板互相重疊'],
        ['Continues forward to the sphenosquamous suture and backward into the parietomastoid suture; the middle meningeal vessels lie on its inner side', '向前延續為蝶鱗縫，向後延續為頂乳縫；中腦膜血管位於其內側']);
    }

    // ================= Craniometric points (each a small disc on the bone at the point)
  
    mark('Bregma', '前囟點', [{bone: FR, geometry: dot(FR, 0, 1704, 11, 3.5)}], ['At the meeting of the coronal and sagittal sutures', '冠狀縫與矢狀縫相會處'],
      ['The point on the top of the skull where the sagittal suture meets the coronal suture; in the infant it lies in the middle of the anterior fontanelle', '顱頂上矢狀縫與冠狀縫相會的點；嬰兒時位於前囟門中央'],
      ['A fixed reference point for measuring the skull; it lies about 12 cm behind the glabella over the top of the head', '測量顱骨用的固定參考點；約在眉間後方、越過頭頂約 12 公分處']);
    mark('Lambda', '人字點', [{bone: OCC, geometry: dot(OCC, -3, 1662, -109, 3.5)}], ['At the meeting of the sagittal and lambdoid sutures', '矢狀縫與人字縫相會處'],
      ['The point at the back of the skull where the sagittal suture meets the two limbs of the lambdoid suture', '顱骨後方矢狀縫與人字縫兩支相會的點'],
      ['In the infant the posterior fontanelle lies here; it is the back end of the sagittal suture', '嬰兒時後囟門位於此處；是矢狀縫的後端']);
    mark('Vertex', '顱頂點', [{bone: PL, geometry: dot(PL, 0, 1714.5, -25, 3.5)}], ['On the sagittal suture between the two parietal bones', '兩側頂骨之間的矢狀縫上'],
      ['The highest point of the skull when the head is held in the anatomical position', '頭部擺在解剖姿勢時顱骨最高的一點'],
      ['It lies on the sagittal suture, a little behind the middle of its length', '位於矢狀縫上，略在其全長中點之後']);
    mark('Nasion', '鼻根點', [{bone: FR, geometry: dot(FR, 0, 1611, 71, 3.5)}], ['Where the frontal bone meets the nasal bones', '額骨與鼻骨相接處'],
      ['The midline point where the frontonasal suture crosses the internasal suture, at the root of the nose', '鼻根處額鼻縫與鼻間縫在正中線交會的點'],
      ['A reference point on the face; the point from which the length of the skull base and the height of the face are measured', '面部的參考點；測量顱底長度與面高的起點']);
    mark('Glabella', '眉間', [{bone: FR, geometry: dot(FR, 0, 1625, 78, 5)}], ['On the frontal bone', '額骨'],
      ['The smooth, slightly raised area of the frontal bone in the midline between the two eyebrow ridges, just above the nasion', '額骨正中線上、兩側眉弓之間略為隆起的平滑區域，在鼻根點正上方'],
      ['The most forward point of the forehead in the midline; the origin of the procerus is just below it', '前額正中線上最向前突出的點；其下方為降眉間肌的起點']);
    mark('Inion', '枕外隆凸點', [{bone: OCC, geometry: dot(OCC, 0, 1594, -110.6, 2.8)}], ['On the occipital bone, at the tip of the external occipital protuberance', '枕骨，枕外隆凸頂端'],
      ['The most prominent point of the external occipital protuberance, which can be felt at the back of the head in the midline', '枕外隆凸最突出的一點，在後腦正中線上可摸到'],
      ['The superior nuchal lines and the nuchal ligament are attached close to it; it marks the level of the confluence of the sinuses inside', '上項線與項韌帶附著於其附近；其內側約對應竇匯的位置']);
    // ================= Sphenoid bone: the sella region (the saddle in the middle of the floor of the skull) and the clinoid processes
    // Heights measured on the mesh at x = 0: the dorsum rises to y 1608 at z -4; the floor of the fossa lies at 1600-1602 between z 2 and 8; the front rim (the tubercle) rises to about 1609 at z 12.
    const SPH = 'Sphenoid bone';
    mark('Sella turcica', '蝶鞍', [{bone: SPH, geometry: where(SPH, ([x, y, z]) => (x / 9.5) ** 2 + ((z - 4) / 11) ** 2 < 1 && y >= 1597, ([x, y, z]) => (x / 12) ** 2 + ((z - 4) / 14) ** 2 < 1 && y >= 1593)}], ['On the upper surface of the body of the sphenoid bone', '蝶骨體上面'],
      ['The saddle-shaped hollow in the middle of the body of the sphenoid bone: the tubercle in front, the hypophysial fossa in the middle and the dorsum behind', '蝶骨體上面中央的馬鞍形凹陷：前方為鞍結節、中央為垂體窩、後方為鞍背'],
      ['It holds the pituitary gland; the sphenoid sinus lies below it and the cavernous sinus and the internal carotid artery beside it', '容納腦下垂體；其下方為蝶竇，兩側為海綿竇與頸內動脈']);
    mark('Hypophysial fossa', '垂體窩', [{bone: SPH, geometry: where(SPH, ([x, y, z]) => (x / 7.5) ** 2 + ((z - 5) / 5.6) ** 2 < 1 && y >= 1597, ([x, y, z]) => (x / 10) ** 2 + ((z - 5) / 8) ** 2 < 1 && y >= 1593, {off: .0007})}], ['In the middle of the sella turcica', '蝶鞍中央'],
      ['The deepest part of the sella turcica, the hollow between the tubercle in front and the dorsum behind', '蝶鞍最深的部分，位於前方鞍結節與後方鞍背之間的凹陷'],
      ['Holds the pituitary gland, which is wrapped in dura mater and joined to the hypothalamus by the pituitary stalk', '容納腦下垂體；垂體外包硬腦膜，並以垂體柄連到下視丘']);
    mark('Dorsum sellae', '鞍背', [{bone: SPH, geometry: where(SPH, ([x, y, z]) => (x / 9) ** 2 + ((z + 3.5) / 3.4) ** 2 < 1 && y >= 1597, ([x, y, z]) => (x / 11) ** 2 + ((z + 3.5) / 5.5) ** 2 < 1 && y >= 1593, {off: .0007})}], ['At the back of the sella turcica', '蝶鞍後方'],
      ['The square plate of bone that rises behind the hypophysial fossa and forms the back wall of the sella turcica; its upper corners are the posterior clinoid processes', '在垂體窩後方升起的方形骨板，構成蝶鞍後壁；上方兩個角即後床突'],
      ['The tentorium cerebelli attaches to the posterior clinoid processes; the clivus slopes down from the back of the dorsum', '小腦幕附著於後床突；斜坡由鞍背後面向下延伸']);
    mark('Tuberculum sellae', '鞍結節', [{bone: SPH, geometry: where(SPH, ([x, y, z]) => (x / 6.5) ** 2 + ((z - 12.5) / 2.3) ** 2 < 1 && y >= 1603, ([x, y, z]) => (x / 8.5) ** 2 + ((z - 12.5) / 4.5) ** 2 < 1 && y >= 1600, {off: .0007})}], ['At the front of the sella turcica', '蝶鞍前方'],
      ['The low rounded ridge in the midline at the front edge of the hypophysial fossa, between the two optic canals', '垂體窩前緣正中線上低矮的圓形隆起，位於兩側視神經管之間'],
      ['The chiasmatic sulcus lies in front of it; the optic chiasm lies above the diaphragma sellae behind and above it, so a pituitary tumour growing upward can press on the chiasm', '視叉溝位於其前方；視交叉位於其後上方的鞍膈上方，因此向上生長的腦下垂體腫瘤可壓迫視交叉']);
    for (const S of SIDES) {
      const sx = S.sx;
      mark(...sided(S, 'posterior clinoid process', '後床突'), [{bone: SPH, geometry: dot(SPH, sx * 7, 1603, -3.5, 3.2, .0010)}], ['At the upper corner of the dorsum sellae', '鞍背上方的角'],
        ['The small knob at each upper corner of the dorsum sellae, behind the hypophysial fossa', '鞍背上方兩角各有的小圓突，位於垂體窩後方'],
        ['The free edge of the tentorium cerebelli attaches to it; it lies close to the oculomotor nerve and the internal carotid artery', '小腦幕游離緣附著於其上；與動眼神經及頸內動脈相鄰']);
      mark(...sided(S, 'anterior clinoid process', '前床突'), [{bone: SPH, geometry: dot(SPH, sx * 13.5, 1611, 12, 3.8, .0007)}], ['At the inner end of the lesser wing of the sphenoid bone', '蝶骨小翼內側端'],
        ['The pointed, backward-projecting inner end of the lesser wing, beside the sella turcica and above the cavernous sinus', '蝶骨小翼向後突出的尖端，位於蝶鞍旁、海綿竇上方'],
        ['The tentorium cerebelli and the dura of the cavernous sinus attach to it; the internal carotid artery passes just below and medial to it, and the optic canal lies in front', '小腦幕與海綿竇硬腦膜附著於其上；頸內動脈由其下內側通過，視神經管在其前方']);
    }
    mark('Clivus', '斜坡', [{bone: OCC, geometry: where(OCC, ([x, y, z]) => Math.abs(x) <= 10 && z >= -25 && z <= -8.5, ([x, y, z]) => Math.abs(x) <= 24 && z >= -45 && z <= 0)}, {bone: SPH, geometry: where(SPH, ([x, y, z]) => Math.abs(x) <= 9 && z >= -10.5 && z <= -6.5 && y >= 1588, ([x, y, z]) => Math.abs(x) <= 12 && z >= -13 && z <= -4 && y >= 1584)}], ['On the body of the sphenoid bone and the basilar part of the occipital bone', '蝶骨體與枕骨基底部'],
      ['The smooth slope in the middle of the floor of the posterior cranial fossa, running down and back from the dorsum sellae to the foramen magnum', '後顱窩底正中的平滑斜面，由鞍背向後下延伸到枕骨大孔'],
      ['The pons and the upper medulla oblongata, with the basilar artery in front of them, lie on it; the abducens nerve climbs over its upper part', '腦橋與延腦上部及其前方的基底動脈位於其上；外旋（外展）神經沿其上部爬升']);

    // ================= Pterygoid process, hamulus and styloid process
    for (const S of SIDES) {
      const sx = S.sx, TB = `${S.w} temporal bone`;
      mark(...sided(S, 'pterygoid process', '翼突'), [{bone: SPH, geometry: where(SPH, ([x, y, z]) => sx * x >= 10 && sx * x <= 38 && y < 1580, ([x, y, z]) => sx * x >= 8 && sx * x <= 40 && y < 1583, {off: .0002})}], ['Hanging down from the junction of the body and the greater wing of the sphenoid bone', '由蝶骨體與大翼相接處向下垂的骨突'],
        ['The downward projection of the sphenoid bone, made of a medial and a lateral plate that join in front and are separated behind by the pterygoid fossa', '蝶骨向下的突起，由內側板與外側板組成，兩板在前方相連、後方以翼窩分開'],
        ['Origin of both pterygoid muscles and of part of the superior pharyngeal constrictor; the pterygopalatine fossa lies in front of its root', '兩條翼肌與上咽縮肌的一部分由此起始；翼顎窩在其根部前方']);
      mark(...sided(S, 'pterygoid hamulus', '翼鉤'), [{bone: SPH, geometry: dot(SPH, sx * 13, 1557.5, 21.5, 4.5, .0007)}], ['At the lower end of the medial plate of the pterygoid process', '翼突內側板下端'],
        ['The small hook that curves outward from the lower end of the medial plate', '由內側板下端向外彎的小鉤'],
        ['The tendon of the tensor veli palatini turns around it; the pterygomandibular raphe and the superior pharyngeal constrictor attach near it', '顎帆張肌的肌腱繞過其上；翼下頜縫與上咽縮肌附著於其附近']);
      const tip = [sx * 39.4, 1553.6, -12];
      mark(...sided(S, 'styloid process of temporal bone', '顳骨莖突'), [{bone: TB, geometry: along(TB, [P(sx * 40, 1566, -11), P(...tip)], .0045)}], ['On the underside of the temporal bone', '顳骨下面'],
        ['The thin, pointed spike of bone that hangs down and forward from the underside of the temporal bone, in front of the stylomastoid foramen', '由顳骨下面向前下垂的細長尖形骨突，位於莖乳突孔前方'],
        ['The styloglossus, stylohyoid and stylopharyngeus arise from it; the stylohyoid and stylomandibular ligaments attach to its tip', '莖突舌肌、莖突舌骨肌與莖突咽肌起於其上；莖突舌骨韌帶與莖突下頜韌帶附著於其尖端']);
    }


  };
  if (!only) firstBatch();   // with `only` set (development scripts) the first batch is skipped

  // ================= Second batch (2026-12): the remaining points, the occipital protuberances and condyles, the axis, the cervical transverse foramina, the incisive foramen,
  // the inferior orbital fissure and the ethmoidal foramina. The orbital openings use the vertex sets of the eye detail atlas (public/models/eye/eye-atlas.json, left side), copied here in millimetres.
  const inion = P(0, 1594, -110.6);
  const OPEN = {
  'inferior-orbital-fissure': {
    'Sphenoid bone': [[12.2,1568.8,25.2],[12,1569,21.3],[12.2,1572.2,22.5],[13.9,1567.7,25.3],[14.8,1564.8,24.5],[13.6,1569.8,25.8],[14.2,1580.6,22.9],[12.2,1572.2,22.5],[13.9,1567.7,25.3],[14.9,1568.1,26.2],[17,1568.3,27.8],[16.2,1564,24.5],[15.5,1565.3,25.3],[14.8,1564.8,24.5],[14.2,1580.6,22.9],[16.3,1577.1,23.9],[14.5,1582,22.6],[15.2,1568.2,21.2],[15.1,1570.8,20.1],[15.7,1571.6,20.2],[17.4,1571.9,20],[17,1583.9,21.9],[20.5,1565.9,28.3],[19,1562.5,25.9],[19,1578.8,24.7],[17,1568.3,27.8],[18.9,1564.3,22.4],[20.4,1583.6,24.6],[20.8,1566.9,27.9],[22.6,1562.7,25.7],[22.4,1569.6,22.3],[20.4,1570.8,26],[20.1,1573.8,24.9],[19.6,1575.7,25.2],[20.1,1577.9,24.4],[19.6,1578.5,24.9],[20.8,1580.6,25.1],[21.2,1580.6,24.7],[21.1,1582.1,25],[22.5,1582.9,23.9],[21.7,1582.1,24.7],[24,1585.1,25.1],[23.6,1585.6,25.5],[25.3,1589,26],[24,1585.1,25.1],[23.1,1588.8,24.9],[23.8,1591.2,25.4],[25.3,1586.7,25.8],[27.7,1588.6,26.7],[26.7,1589.9,26.9],[23.9,1584.8,23.6],[26.2,1586.7,24.6],[25.3,1586.7,25.8],[27.3,1587.7,25.9],[27.7,1588.6,26.7],[27.3,1587.7,25.9]],
    'Left maxilla': [[15.3,1578.7,30],[15.4,1570.2,27.7],[17.9,1566.5,26.9],[18.6,1582.1,30],[18.6,1562.4,27.8],[20.7,1584.9,30.8],[19.6,1566.3,26.9],[18.8,1567.6,26.8],[19.9,1569.7,27.4],[21,1585.6,31.6],[21.2,1582,30.7],[21.3,1584.6,30.8],[24.9,1564.3,28.7],[21.9,1585,31.7]],
  },
  'anterior-ethmoidal-foramen': {
    'Frontal bone': [[6,1604.2,44.1],[8.1,1603,39],[7.8,1603.9,45.5],[9,1604.5,42.2],[6.6,1602.4,40.5],[8.9,1603.5,40.1],[11,1609.1,44.6],[10.1,1605.8,42]],
    'Ethmoid': [[8.9,1602.3,43.3],[8.8,1601.7,42.6],[9.9,1602.2,40.8],[10.9,1602.9,40.4],[9.7,1602.3,41.8],[9.5,1602.6,44.5],[10.9,1603.1,42],[11.3,1602.8,41.6]],
  },
  'posterior-ethmoidal-foramen': {
    'Frontal bone': [[8.7,1602.4,36.6],[7.8,1602.8,34.8],[9,1602.9,33.9],[8.5,1602.7,32.7],[7.5,1607.6,30.5],[9.3,1603.8,30.4],[7.5,1607.6,30.5],[9,1606.7,30.5],[9.3,1603,37.2],[10.5,1605.4,34],[9,1602.6,34.9],[9,1602.6,34.9],[9,1602.9,33.9],[9.9,1604.1,30.6],[9.5,1608.4,30.9],[9.9,1606.1,30.3],[9,1604.6,30.7],[9.9,1604.1,30.6],[9.3,1603.8,30.4],[9.9,1604.1,30.6],[9.9,1604.1,30.6]],
    'Ethmoid': [[8.3,1601.8,34.8],[8.3,1602.1,35],[8.3,1602.1,35],[8.1,1602.1,35.9],[8.3,1602,36.5],[8,1602.2,33.5],[8.3,1602.2,32.7],[9.6,1602.9,34.2],[9.8,1602.3,33.1],[8.1,1602.6,34],[8.4,1602.3,34.8],[8.4,1602.5,34.7],[8.8,1603,34.4],[8.4,1602.3,34.8],[8.3,1602.1,35],[9.8,1603.2,36.7],[8.8,1602.1,36.6],[9.8,1603.4,36],[9.9,1603.1,37],[10.1,1602.7,37.6],[10.7,1602.4,32.6],[10.1,1603.3,35.8],[10.6,1602.7,34.6],[11,1602.7,35.7],[10.8,1602.8,37.1],[10.1,1602.7,37.6],[10.8,1602.8,37.1],[11.1,1602.4,33.1]],
  },
};

  /** Predicate on a point (metres): within r (metres) of any of the points (millimetres). */
  const nearPts = (pts, r) => {
    const cell = Math.max(r, .002), key = (i, j, k) => i * 73856093 ^ j * 19349663 ^ k * 83492791, grid = new Map();
    for (const q of pts) { const p = [q[0] * MM, q[1] * MM, q[2] * MM], h = key(Math.floor(p[0] / cell), Math.floor(p[1] / cell), Math.floor(p[2] / cell)); (grid.get(h) ?? grid.set(h, []).get(h)).push(p); }
    return p => { const i0 = Math.floor(p[0] / cell), j0 = Math.floor(p[1] / cell), k0 = Math.floor(p[2] / cell); for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) for (let k = k0 - 1; k <= k0 + 1; k++) { const l = grid.get(key(i, j, k)); if (l) for (const q of l) if (len(sub(q, p)) <= r) return true; } return false; };
  };
  /** Surface of a bone within r mm of a set of points (mm). */
  const byPoints = (bone, pts, r) => { const near = nearPts(pts, r * MM), wide = nearPts(pts, (r + 3) * MM); return U.patchWhere(bone, tr => near(tr.mid), .0004, p => wide(p), .0007); };
  const mirror = pts => pts.map(([x, y, z]) => [-x, y, z]);
  const eye = (id, bone, S) => OPEN[id][bone] ? (S.sx > 0 ? OPEN[id][bone] : mirror(OPEN[id][bone])) : null;
  for (const S of SIDES) {
    const PB = S.sx > 0 ? PL : PR, sx = S.sx;
    const pt = sx > 0 ? [52.7, 1627.4, 26.4] : [-56.6, 1628.4, 24.8], as = sx > 0 ? [59.2, 1597.5, -65] : [-60.5, 1597.6, -65.1];
    mark(...sided(S, 'pterion', '翼點'), () => [{bone: PB, geometry: dot(PB, ...pt, 4.5)}], ['Where the frontal, parietal, sphenoid and temporal bones meet', '額骨、頂骨、蝶骨與顳骨相會處'],
      ['The H-shaped meeting place of four bones on the side of the skull, about 3 to 4 cm above the middle of the zygomatic arch and behind the frontozygomatic suture', '顱骨側面四塊骨相會的 H 形處，約在顴弓中點上方 3 至 4 公分、額顴縫後方'],
      ['The bone is thin here and the anterior branch of the middle meningeal artery runs on its inner side, so a blow can tear it', '此處骨質薄，中腦膜動脈前支在其內側走行，外傷可使其撕裂']);
    mark(...sided(S, 'asterion', '星點'), () => [{bone: PB, geometry: dot(PB, ...as, 3.5)}], ['Where the lambdoid, occipitomastoid and parietomastoid sutures meet', '人字縫、枕乳縫與頂乳縫相會處'],
      ['The point behind the ear where the parietal, occipital and temporal bones meet, at the lower end of the lambdoid suture', '耳後頂骨、枕骨與顳骨相會的點，位於人字縫下端'],
      ['It lies over the junction of the transverse and sigmoid sinuses inside the skull', '其內側對應橫竇與乙狀竇的接合處']);
  }

  // ================= Occipital bone: external and internal protuberances, condyles
  mark('External occipital protuberance', '枕外隆凸', () => [{bone: OCC, geometry: where(OCC, p => len(sub(p, inion.map(m))) < 9 && len(sub(p, inion.map(m))) > 3, p => len(sub(p, inion.map(m))) < 13)}], ['On the outer surface of the occipital bone, in the midline', '枕骨外面正中線上'],
    ['The bony bump in the middle of the outer surface of the occipital bone, a little above the foramen magnum; its tip is the inion', '枕骨外面正中央的骨性隆起，位於枕骨大孔後上方；其頂端為枕外隆凸點'],
    ['The nuchal ligament and the upper fibres of the trapezius attach here; the superior nuchal lines run out from it to each side', '項韌帶與斜方肌上部纖維附著於此；上項線由此向兩側延伸']);
  mark('Internal occipital protuberance', '枕內粗隆', () => [{bone: OCC, geometry: dot(OCC, 0, 1594, -99.3, 5)}], ['On the inner surface of the occipital bone, in the midline', '枕骨內面正中線上'],
    ['The bump in the middle of the cross-shaped ridge on the inner surface of the occipital bone, directly opposite the external protuberance', '枕骨內面十字形隆起正中央的突起，正對著外面的枕外隆凸'],
    ['The confluence of the sinuses lies against it; the falx cerebri and the tentorium cerebelli attach to the ridges that meet here', '竇匯緊貼其旁；大腦鐮與小腦幕附著於在此會合的骨嵴']);
  for (const S of SIDES) {
    const sx = S.sx;
    mark(...sided(S, 'occipital condyle', '枕髁'), () => [{bone: OCC, geometry: where(OCC, ([x, y, z]) => sx * x > 9 && ((Math.abs(x) - 16) / 6.5) ** 2 + ((z + 30) / 14) ** 2 < 1 && y < 1563, ([x, y, z]) => sx * x > 6 && ((Math.abs(x) - 16) / 10) ** 2 + ((z + 30) / 18) ** 2 < 1 && y < 1568)}], ['On the underside of the occipital bone, beside the foramen magnum', '枕骨下面，枕骨大孔兩側'],
      ['The smooth oval bump on each side of the front half of the foramen magnum, which fits into the upper surface of the atlas', '位於枕骨大孔前半兩側的光滑橢圓形隆起，與寰椎上關節面相接'],
      ['Forms the atlanto-occipital joint, which allows the nodding movement of the head; the hypoglossal canal passes through the bone above it', '構成寰枕關節，使頭部能做點頭動作；舌下神經管穿過其上方的骨質']);
  }


  // dens of the axis
  mark('Dens', '齒突', () => [{bone: 'Axis', geometry: where('Axis', ([x, y, z]) => (x / 5.5) ** 2 + ((z + 26) / 7) ** 2 < 1 && y >= 1546, ([x, y, z]) => (x / 8) ** 2 + ((z + 26) / 10) ** 2 < 1 && y >= 1543)}], ['On the second cervical vertebra (the axis)', '第二頸椎（樞椎）'],
    ['The tooth-like peg that rises from the upper surface of the body of the axis; it forms the pivot around which the atlas and the head turn', '由樞椎椎體上面向上升起的齒狀骨突；寰椎與頭部以它為軸旋轉'],
    ['The anterior arch of the atlas lies in front of it and the transverse ligament of the atlas holds it against that arch; the alar ligaments run from its sides to the occipital condyles', '寰椎前弓在其前方，寰椎橫韌帶把它固定在前弓上；翼狀韌帶由其兩側連到枕髁']);
  // transverse foramina of the atlas and of C3 to C7 (the holes in the transverse processes, found as the enclosed gaps of the meshes; the axis foramen runs obliquely and is not enclosed in the same view)
  const TF = {Atlas: [[27.3, -28.4, 4.2], [-28.8, -28.6, 4.2]], 'Third cervical vertebra': [[18.2, -24.9, 2.6], [-19.6, -24.8, 2.6]], 'Fourth cervical vertebra': [[15.8, -21.5, 2.9], [-17.1, -21.6, 2.9]],
    'Fifth cervical vertebra': [[16.7, -19.9, 3.1], [-18.0, -19.9, 3.1]], 'Sixth cervical vertebra': [[18.9, -19.9, 3.7], [-20.2, -19.8, 3.7]], 'Seventh cervical vertebra': [[18.7, -25.8, 2.9], [-19.9, -26.0, 2.9]]};
  // The ring is limited to the height of the wall of the hole: an upright column of that width would also take thin strips of the process above and
  // below the hole (they hung from the ring as loose stripes). The wall is the surface within 0.6 mm of the hole whose normal faces its axis;
  // its height range (the middle 90 %, and at most 4 mm either side of its middle, so a stray triangle does not stretch it) bounds the ring, with 1.2 mm of rim above and below.
  const foramenWall = (bone, cx, cz, r) => {
    const mm = U.mesh(bone), pos = mm.positions, idx = mm.indices, ys = [];
    for (let t = 0; t < idx.length; t += 3) {
      const A = [0, 1, 2].map(q => pos[idx[t] * 3 + q] * 1000), B = [0, 1, 2].map(q => pos[idx[t + 1] * 3 + q] * 1000), C = [0, 1, 2].map(q => pos[idx[t + 2] * 3 + q] * 1000);
      const mx = (A[0] + B[0] + C[0]) / 3, my = (A[1] + B[1] + C[1]) / 3, mz = (A[2] + B[2] + C[2]) / 3, d = Math.hypot(mx - cx, mz - cz);
      if (d > r + .6 || d < 1e-6) continue;
      const n = cross(sub(B, A), sub(C, A)), nl = Math.hypot(...n) || 1;
      if ((n[0] * (cx - mx) + n[2] * (cz - mz)) / (nl * d) > .5) ys.push(my);
    }
    if (ys.length < 6) throw new Error(`transverse foramen of ${bone}: no wall found`);
    ys.sort((a, b) => a - b);
    const mid = ys[Math.floor(ys.length / 2)];   // a cervical transverse process is a few millimetres thick: the wall is kept within 4 mm of its middle height
    return [Math.max(ys[Math.floor(ys.length * .05)], mid - 4), Math.min(ys[Math.ceil(ys.length * .95) - 1], mid + 4)];
  };
  for (const S of SIDES) {
    const k = S.sx > 0 ? 0 : 1;
    mark(...sided(S, 'transverse foramen', '橫突孔'), () => Object.entries(TF).map(([bone, hs]) => { const [cx, cz, r] = hs[k], [y0, y1] = foramenWall(bone, cx, cz, r); return {bone, geometry: where(bone, ([x, y, z]) => Math.hypot(x - cx, z - cz) < r + 1.6 && y > y0 - 1.2 && y < y1 + 1.2, ([x, y, z]) => Math.hypot(x - cx, z - cz) < r + 4.5 && y > y0 - 3 && y < y1 + 3)}; }), ['In the transverse processes of the cervical vertebrae', '頸椎橫突'],
      ['The round hole in each transverse process of a cervical vertebra, found in C1 to C6 (and usually small in C7); the holes of successive vertebrae line up to form a canal on each side of the neck', '每個頸椎橫突上的圓孔，C1 至 C6 皆有（C7 通常較小）；各椎的孔上下對齊，在頸部兩側形成管道'],
      ['The vertebral artery and veins pass up through the foramina of C6 to C1; the artery bypasses the foramen of C7 and enters at C6', '椎動脈與椎靜脈由 C6 向上穿過各橫突孔直到 C1；椎動脈通常不經 C7 的橫突孔，而是在 C6 進入']);
  }
  // incisive foramen: the opening behind the central incisors in the midline of the hard palate
  mark('Incisive foramen', '門齒孔', () => [{bone: 'Left maxilla', geometry: dot('Left maxilla', 1, 1550, 64, 2.8)}], ['In the hard palate, behind the central incisor teeth', '硬顎，中門齒後方'],
    ['The opening in the midline of the front of the hard palate, just behind the upper central incisors, at the lower end of the incisive canals', '位於硬顎前方正中線、上中門齒正後方的開口，是兩側門齒管的下端'],
    ['The nasopalatine nerves pass through it to the front of the palate, accompanied by the end of the greater palatine artery', '鼻顎神經由此到達顎前部，並有大顎動脈終末分支伴行']);
  // orbital openings
  for (const S of SIDES) {
    const iof = [['Sphenoid bone', 'Sphenoid bone'], ['Left maxilla', S.sx > 0 ? 'Left maxilla' : 'Right maxilla']];
    mark(...sided(S, 'inferior orbital fissure', '下眶裂'), () => iof.map(([src, bone]) => eye('inferior-orbital-fissure', src, S) && {bone, geometry: byPoints(bone, eye('inferior-orbital-fissure', src, S), 2.0)}).filter(Boolean), ['Between the greater wing of the sphenoid bone and the maxilla', '蝶骨大翼與上頜骨之間'],
      ['The long gap in the floor of the orbit, behind and below the eyeball, between the greater wing of the sphenoid bone above and behind and the maxilla in front and below', '眼球後下方眶底的長形裂隙，後上方為蝶骨大翼，前下方為上頜骨'],
      ['It joins the orbit to the pterygopalatine fossa and the infratemporal fossa; the infraorbital nerve and vessels and the zygomatic nerve pass through it', '連通眼眶與翼顎窩、顳下窩；眶下神經、血管與顴神經由此通過']);
    mark(...sided(S, 'anterior ethmoidal foramen', '前篩孔'), () => [['Frontal bone', 'Frontal bone'], ['Ethmoid', 'Ethmoid']].map(([src, bone]) => ({bone, geometry: byPoints(bone, eye('anterior-ethmoidal-foramen', src, S), 2.0)})), ['In the medial wall of the orbit, at the frontoethmoidal suture', '眼眶內側壁，額篩縫上'],
      ['A small opening in the inner wall of the orbit along the suture between the frontal bone and the ethmoid bone, in front of the posterior ethmoidal foramen', '眼眶內側壁、額骨與篩骨相接縫上的小孔，位於後篩孔前方'],
      ['Transmits the anterior ethmoidal nerve and vessels (branches of the nasociliary nerve and the ophthalmic artery) into the anterior cranial fossa and then the nasal cavity', '通過前篩神經與血管（鼻睫神經與眼動脈的分支），先進入前顱窩，再入鼻腔']);
    mark(...sided(S, 'posterior ethmoidal foramen', '後篩孔'), () => [['Frontal bone', 'Frontal bone'], ['Ethmoid', 'Ethmoid']].map(([src, bone]) => ({bone, geometry: byPoints(bone, eye('posterior-ethmoidal-foramen', src, S), 2.0)})), ['In the medial wall of the orbit, at the frontoethmoidal suture', '眼眶內側壁，額篩縫上'],
      ['A small opening in the inner wall of the orbit along the frontoethmoidal suture, behind the anterior ethmoidal foramen and a short distance in front of the optic canal', '眼眶內側壁額篩縫上的小孔，位於前篩孔後方、視神經管前方不遠處'],
      ['Transmits the posterior ethmoidal nerve and vessels to the posterior ethmoidal cells', '通過後篩神經與血管，分布到後篩竇']);
  }


  // ================= Third batch (2026-12): hyoid bone, mandible parts, nasal and ethmoid marks, temporal lines and fossa, temporal bone parts, hard palate, thyroid cartilage marks, fontanelles
  // Container marks (a bone part that holds smaller marks: body of mandible, petrous part ...) lie 0.2 mm off the bone, the marks inside them 0.4 mm, so each stays pickable.
  const HY = 'Hyoid bone', MAND = 'Mandible', ETH = 'Ethmoid';
  const knob = (sx, x, z) => Math.hypot(sx * x - 11.4, z - 22.3) < 3.4;   // the small knob of the lesser horn at the end of the body of the hyoid bone
  mark('Body of hyoid bone', '舌骨體', () => [{bone: HY, geometry: where(HY, ([x]) => Math.abs(x) <= 10.2, ([x]) => Math.abs(x) <= 13)}], ['The middle part of the hyoid bone', '舌骨中間部分'],
    ['The flat, curved plate at the front of the hyoid bone, a finger-breadth above the thyroid cartilage; the greater horns run backward from its ends', '舌骨前方扁平而彎曲的骨板，位於甲狀軟骨上方約一指寬處；大角由其兩端向後延伸'],
    ['Mylohyoid, geniohyoid, hyoglossus, sternohyoid, omohyoid, thyrohyoid and stylohyoid (and the digastric loop) attach to it or near it', '下頜舌骨肌、頦舌骨肌、舌骨舌肌、胸骨舌骨肌、肩胛舌骨肌、甲狀舌骨肌與莖突舌骨肌（以及二腹肌的肌腱環）附著於其上或其附近']);
  for (const S of SIDES) {
    const sx = S.sx;
    mark(...sided(S, 'greater horn of hyoid bone', '舌骨大角'), () => [{bone: HY, geometry: where(HY, ([x, y, z]) => sx * x > 10.2 && !knob(sx, x, z), ([x]) => sx * x > 8)}], ['On the hyoid bone', '舌骨'],
      ['The long, slender horn that runs backward and a little upward from each end of the body of the hyoid bone, ending in a small knob', '由舌骨體兩端向後、略向上延伸的細長骨角，末端膨大成小結'],
      ['The thyrohyoid membrane attaches to its upper border and the middle pharyngeal constrictor to its lower part; the hypoglossal nerve and the lingual artery pass above it', '甲狀舌骨膜附著於其上緣，中咽縮肌起於其下部；舌下神經與舌動脈由其上方經過']);
    mark(...sided(S, 'lesser horn of hyoid bone', '舌骨小角'), () => [{bone: HY, geometry: where(HY, ([x, y, z]) => sx * x > 10.2 && knob(sx, x, z), ([x, y, z]) => sx * x > 8 && Math.hypot(sx * x - 11.4, z - 22.3) < 6.5)}], ['On the hyoid bone, where the body meets the greater horn', '舌骨，體與大角相接處'],
      ['The small conical knob that points upward and backward from the junction of the body and the greater horn', '由舌骨體與大角相接處向上、向後突出的小錐形結節'],
      ['The stylohyoid ligament attaches to its tip, and the middle pharyngeal constrictor arises from it', '莖突舌骨韌帶附著於其尖端，中咽縮肌也起於此']);
  }
  for (const S of SIDES) {
    const sx = S.sx, side = x => sx * x > 18;
    mark(...sided(S, 'head of mandible', '下頜頭'), () => [{bone: MAND, geometry: where(MAND, ([x, y, z]) => side(x) && y >= 1577 && z <= 10, ([x, y, z]) => side(x) && y >= 1573 && z <= 14, {off: .0007})}], ['On the condylar process of the mandible', '下頜骨髁突'],
      ['The smooth, rounded upper end of the condylar process, which fits into the mandibular fossa of the temporal bone', '下頜髁突上端光滑的圓形隆起，嵌入顳骨的下頜窩'],
      ['Forms the lower compartment of the temporomandibular joint, with the articular disc above it', '構成顳顎關節的下關節腔，上方有關節盤']);
    mark(...sided(S, 'neck of mandible', '下頜頸'), () => [{bone: MAND, geometry: where(MAND, ([x, y, z]) => side(x) && y >= 1567 && y < 1577 && z <= 16, ([x, y, z]) => side(x) && y >= 1563 && y < 1581 && z <= 20, {off: .0007})}], ['On the condylar process of the mandible', '下頜骨髁突'],
      ['The narrowed part of the condylar process just below the head', '髁突在下頜頭正下方變細的部分'],
      ['The lateral pterygoid inserts into a small pit (the pterygoid fovea) on its front surface', '外翼肌止於其前面的小凹（翼肌凹）']);
    mark(...sided(S, 'lingula of mandible', '下頜小舌'), () => [{bone: MAND, geometry: dot(MAND, sx * 37.5, 1549, 14, 2.6, .0007)}], ['On the inner surface of the ramus of the mandible', '下頜骨支內面'],
      ['The thin, tongue-shaped flap of bone at the front edge of the mandibular foramen', '下頜孔前緣的薄舌狀骨片'],
      ['The sphenomandibular ligament attaches to it', '蝶下頜韌帶附著於其上']);
  }
  mark('Mental protuberance', '下頜隆突', () => [{bone: MAND, geometry: where(MAND, ([x, y, z]) => y <= 1514 && Math.abs(x) <= 12 - (y - 1500) * .62 && z >= 62, ([x, y, z]) => y <= 1517 && Math.abs(x) <= 14 - (y - 1500) * .62 && z >= 58)}], ['On the front of the body of the mandible, in the midline', '下頜體前方正中線'],
    ['The triangular bump at the lower midline of the front of the mandible, which forms the point of the chin', '下頜體前方下緣正中的三角形隆起，構成下巴尖端'],
    ['The mental tubercles at its lower corners give origin to the depressor labii inferioris and the depressor anguli oris; the mentalis arises just above it', '兩下角的頦結節為降下唇肌與降口角肌的起點；頦肌起於其上方']);
  mark('Body of mandible', '下頜體', () => [{bone: MAND, geometry: where(MAND, ([x, y, z]) => z >= 19 && y <= 1552, ([x, y, z]) => z >= 15 && y <= 1556, {off: .0002, edge: .0018})}], ['The horizontal, horseshoe-shaped part of the mandible', '下頜骨水平的馬蹄形部分'],
    ['The curved front part of the mandible that carries the lower teeth; its two halves join at the symphysis in the midline, and at each back end it turns upward into the ramus at the angle', '承載下排牙齒的弧形前部；左右兩半在正中以頦聯合相接，後端在下頜角處轉向上方連成下頜骨支'],
    ['The mental foramen opens on its outer surface; the mylohyoid and digastric attach to its inner and lower surfaces', '頦孔開口於其外面；下頜舌骨肌與二腹肌附著於其內面與下緣']);

  // piriform aperture: the pear-shaped front opening of the nasal cavity, marked as the rim of the maxillae and the nasal bones
  const pir = ([x, y, z]) => z >= 58 && Math.hypot(x / (y > 1568 ? Math.max(3.5, 13 - (y - 1568) * .72) : 13), (y - 1568) / 11.5);
  mark('Piriform aperture', '梨狀孔徑', () => ['Left maxilla', 'Right maxilla', 'Left nasal bone', 'Right nasal bone'].map(bone => ({bone, geometry: where(bone, c => { const e = pir(c); return e && e > .8 && e < 1.18; }, c => { const e = pir(c); return e && e > .6 && e < 1.4; })})), ['The edge of the maxillae and the nasal bones that surrounds the front opening of the skull', '圍繞顱骨前方鼻腔開口的上頜骨與鼻骨邊緣'],
    ['The pear-shaped opening in the front of the skull, narrow above and wide below, bounded above by the nasal bones and at the sides and below by the maxillae', '顱骨前方的梨形開口，上窄下寬，上緣為鼻骨，兩側與下緣為上頜骨'],
    ['It leads into the nasal cavity; the anterior nasal spine projects forward from the middle of its lower margin', '通向鼻腔；前鼻棘由其下緣正中向前突出']);
  // choanae: the back openings of the nasal cavity, ringed on the bones around them
  for (const S of SIDES) {
    const sx = S.sx, ch = ([x, y, z]) => z >= 18 && z <= 42 && Math.hypot((sx * x - 5.5) / 4.8, (y - 1567.5) / 6.5);
    mark(...sided(S, 'choana', '後鼻孔'), () => ['Vomer', 'Sphenoid bone', `${S.w} palatine bone`].map(bone => ({bone, geometry: where(bone, c => { const e = ch(c); return e && e > .8 && e < 1.5; }, c => { const e = ch(c); return e && e > .6 && e < 1.8; })})), ['Between the vomer, the medial pterygoid plate, the palatine bone and the body of the sphenoid bone', '位於犁骨、翼突內側板、顎骨與蝶骨體之間'],
      ['The oval opening at the back of each half of the nasal cavity, through which the nose opens into the nasopharynx', '每側鼻腔後方的橢圓形開口，使鼻腔通向鼻咽'],
      ['The vomer separates the two choanae in the midline; the soft palate hangs below them', '犁骨在正中把兩個後鼻孔隔開；軟顎垂在其下方']);
  }
  // crista galli and cribriform plate (heights measured on the ethmoid mesh: the crest rises to y 1610 at z 52; the plate lies at about y 1600-1604)
  mark('Crista galli', '雞冠', () => [{bone: ETH, geometry: where(ETH, ([x, y, z]) => Math.abs(x) <= 2.6 && z >= 44 && z <= 61 && y >= 1604, ([x, y, z]) => Math.abs(x) <= 4 && z >= 42 && z <= 63 && y >= 1602)}], ['On the upper surface of the ethmoid bone, in the midline', '篩骨上面正中線'],
    ['The thick, triangular crest that rises in the midline of the cribriform plate, shaped like a cock’s comb', '由篩板正中線向上升起的厚三角形骨嵴，形似雞冠'],
    ['The falx cerebri is attached to its upper end', '大腦鐮附著於其上端']);
  mark('Cribriform plate', '篩板', [1, -1].map(sx => ({bone: ETH, geometry: where(ETH, ([x, y, z]) => sx * x > 2.6 && sx * x <= 10.5 && z >= 26 && z <= 60 && y >= 1597 && y <= 1606, ([x, y, z]) => sx * x > 1.8 && sx * x <= 12 && z >= 24 && z <= 62 && y >= 1595 && y <= 1608)}))   /* one piece on each side of the crista galli (a patch keeps only its largest connected piece) */, ['On the ethmoid bone, in the floor of the anterior cranial fossa', '篩骨，前顱窩底'],
    ['The thin, sieve-like horizontal plate of the ethmoid bone on each side of the crista galli, forming the roof of the nasal cavity; it is pierced by many small holes', '篩骨位於雞冠兩側的薄而如篩的水平骨板，構成鼻腔頂；上有許多小孔'],
    ['The olfactory nerve fibres pass through its holes from the nasal mucosa to the olfactory bulb', '嗅神經纖維由鼻黏膜穿過其小孔，到達嗅球']);


  // ================= Temporal lines, temporal fossa and the parts of the temporal bone
  // The lines follow polylines given as [z, y] millimetres on the side of the skull (read off the mesh, approximate); the outer surface of the bones there is told from the inner one by the
  // largest x of any skull bone in the same column (the bone is about 6 mm thick, so the outer half of it is kept).
  const SKULL = ['Frontal bone', 'Left parietal bone', 'Right parietal bone', 'Occipital bone', 'Sphenoid bone', 'Left temporal bone', 'Right temporal bone', 'Left zygomatic bone', 'Right zygomatic bone'];
  const outerX = sx => {
    const grid = new Map(), key = (y, z) => Math.round(y / 2) * 1000 + Math.round(z / 2);
    for (const b of SKULL) for (const v of U.V(b)) { if (sx * v[0] < 0) continue; const k = key(v[1] * 1000, v[2] * 1000), a = sx * v[0] * 1000; if (!(grid.get(k) >= a)) grid.set(k, a); }
    return (x, y, z) => { let best = -1; for (const dy of [-2, 0, 2]) for (const dz of [-2, 0, 2]) best = Math.max(best, grid.get(key(y + dy, z + dz)) ?? -1); return sx * x >= best - 3.6; };
  };
  const SUP = [[48, 1628], [40, 1638], [26, 1646], [8, 1651], [-10, 1650], [-26, 1642], [-38, 1628], [-46, 1610], [-50, 1596]];
  const INF = SUP.map(([z, y]) => [z - 3, y - 12]);
  /** Predicate on a point (mm): within r mm of the polyline [z, y] when seen from the side. */
  const nearYZ = (line, r) => ([, y, z]) => { for (let i = 0; i < line.length - 1; i++) { const [z0, y0] = line[i], [z1, y1] = line[i + 1], dz = z1 - z0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((z - z0) * dz + (y - y0) * dy) / (dz * dz + dy * dy || 1))); if (Math.hypot(z - (z0 + dz * t), y - (y0 + dy * t)) <= r) return true; } return false; };
  const sideLine = (S, line, r) => {
    const sx = S.sx, out2 = outerX(sx), near = nearYZ(line, r), wide = nearYZ(line, r + 3);
    return [PB(S), 'Frontal bone', `${S.w} temporal bone`, 'Sphenoid bone', `${S.w} zygomatic bone`].map(bone => ({bone, geometry: where(bone, c => sx * c[0] > 20 && out2(...c) && near(c), c => sx * c[0] > 20 && out2(...c) && wide(c))}));
  };
  const PB = S => S.sx > 0 ? PL : PR;
  for (const S of SIDES) {
    mark(...sided(S, 'superior temporal line', '上顳線'), () => sideLine(S, SUP, 1.6), ['On the frontal and parietal bones', '額骨與頂骨'],
      ['The curved ridge that arches from the zygomatic process of the frontal bone backward over the parietal bone, marking the upper edge of the temporal fossa', '由額骨顴突向後弓過頂骨的弧形骨嵴，是顳窩的上界'],
      ['The temporal fascia is attached to it', '顳筋膜附著於其上']);
    mark(...sided(S, 'inferior temporal line', '下顳線'), () => sideLine(S, INF, 1.6), ['On the frontal and parietal bones, below the superior temporal line', '額骨與頂骨，位於上顳線下方'],
      ['The curved ridge a little below the superior temporal line, which runs parallel to it and marks the upper limit of the origin of the temporalis', '位於上顳線下方、與其平行的弧形骨嵴，是顳肌起點的上緣'],
      ['The temporalis muscle arises from the bone below it', '顳肌起於其下方的骨面']);
  }


  // temporal fossa: the shallow area on the side of the skull between the superior temporal line above and the zygomatic arch below (outer surface of the five bones that form it)
  const FOSSA = [...SUP, [-50, 1596], [-30, 1590], [0, 1588], [30, 1590], [48, 1597]];
  const inPoly = (poly, z, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [zi, yi] = poly[i], [zj, yj] = poly[j]; if ((yi > y) !== (yj > y) && z < (zj - zi) * (y - yi) / (yj - yi) + zi) c = !c; } return c; };
  for (const S of SIDES) {
    const sx = S.sx, out2 = outerX(sx), TB = `${S.w} temporal bone`;
    mark(...sided(S, 'temporal fossa', '顳窩'), () => [PB(S), 'Frontal bone', TB, 'Sphenoid bone', `${S.w} zygomatic bone`].map(bone => ({bone, geometry: where(bone, ([x, y, z]) => sx * x > 20 && out2(x, y, z) && inPoly(FOSSA, z, y), ([x, y, z]) => sx * x > 20 && out2(x, y, z) && (inPoly(FOSSA, z, y) || nearYZ(FOSSA.concat([FOSSA[0]]), 3)([x, y, z])), {off: .0002, edge: .0016})})), ['On the side of the skull, formed by the frontal, parietal, temporal, sphenoid and zygomatic bones', '顱骨側面，由額骨、頂骨、顳骨、蝶骨與顴骨構成'],
      ['The shallow, fan-shaped hollow on the side of the skull, bounded above by the superior temporal line and below by the zygomatic arch, and continuing below the arch into the infratemporal fossa', '顱骨側面淺而呈扇形的凹陷，上界為上顳線，下界為顴弓，並在顴弓下方延續為顳下窩'],
      ['It is filled by the temporalis muscle, which arises from its floor; the middle temporal vessels and the auriculotemporal nerve run in or near it', '內有顳肌，肌肉起於其底部；顳中血管與耳顳神經在其內或其附近走行']);
    mark(...sided(S, 'mastoid part of temporal bone', '顳骨乳突部'), () => [{bone: TB, geometry: where(TB, ([x, y, z]) => sx * x > 30 && z <= -22 && Math.hypot(sx * x - 44.5, y - 1564, z + 36) < 25, ([x, y, z]) => sx * x > 28 && z <= -19 && Math.hypot(sx * x - 44.5, y - 1564, z + 36) < 28, {off: .0002, edge: .0012})}], ['The back and lower part of the temporal bone', '顳骨的後下部'],
      ['The part of the temporal bone behind the ear canal that carries the mastoid process; it is filled with air cells that open into the middle ear', '外耳道後方、帶有乳突的顳骨部分，內含與中耳相通的氣房'],
      ['The sternocleidomastoid, splenius capitis and longissimus capitis attach to the mastoid process, and the posterior belly of the digastric arises from the groove on its inner side', '胸鎖乳突肌、頭夾肌與頭最長肌附著於乳突；二腹肌後腹起於其內側的溝']);
    mark(...sided(S, 'petrous part of temporal bone', '顳骨岩部'), () => [{bone: TB, geometry: where(TB, ([x, y, z]) => sx * x < 40 && z >= -42 && z <= 6 && y <= 1597, ([x, y, z]) => sx * x < 43 && z >= -45 && z <= 9 && y <= 1600, {off: .0002, edge: .0014})}], ['The wedge-shaped inner part of the temporal bone in the base of the skull', '顱底內側呈楔形的顳骨部分'],
      ['The hard, pyramid-shaped part of the temporal bone that points forward and inward between the sphenoid and occipital bones; it houses the middle and inner ear', '位於蝶骨與枕骨之間、向前內側指的堅硬錐形顳骨部分；內有中耳與內耳'],
      ['The carotid canal and the internal acoustic meatus open on it; the trigeminal ganglion lies on its tip, and the sigmoid and petrosal sinuses run along its borders', '頸動脈管與內聽道開口於其上；三叉神經節位於其尖端，乙狀竇與岩竇沿其邊緣走行']);
  }
  // hard palate: the lower surface of the palatine processes of the maxillae and the horizontal plates of the palatine bones
  mark('Hard palate', '硬顎', () => ['Left maxilla', 'Right maxilla', 'Left palatine bone', 'Right palatine bone'].map(bone => ({bone, geometry: where(bone, ([x, y, z]) => Math.abs(x) <= 19 && z >= 26 && z <= 66 && y <= 1556.5, ([x, y, z]) => Math.abs(x) <= 22 && z >= 23 && z <= 69 && y <= 1560, {off: .0002, edge: .0014})})), ['The bony roof of the mouth, formed by the maxillae and the palatine bones', '口腔的骨性頂，由上頜骨與顎骨構成'],
    ['The horizontal plate of bone that separates the mouth from the nasal cavity; its front two thirds are the palatine processes of the maxillae and its back third the horizontal plates of the palatine bones', '分隔口腔與鼻腔的水平骨板；前三分之二為上頜骨顎突，後三分之一為顎骨水平板'],
    ['The incisive foramen opens in front and the greater and lesser palatine foramina behind; the soft palate is attached to its back edge', '前方有門齒孔，後方有顎大孔與顎小孔；軟顎附著於其後緣']);
  // marks of the thyroid cartilage and the fontanelles
  mark('Thyroid notch', '甲狀切跡', () => [{bone: 'Thyroid cartilage', geometry: dot('Thyroid cartilage', 0, 1488.5, 21, 3.6)}], ['On the upper border of the thyroid cartilage, in the midline', '甲狀軟骨上緣正中'],
    ['The V-shaped notch in the middle of the upper border of the thyroid cartilage, between the two laminae', '甲狀軟骨上緣正中、兩側板之間的 V 形切跡'],
    ['The thyrohyoid membrane stretches from the hyoid bone to this border; the notch can be felt just below the hyoid bone', '甲狀舌骨膜由舌骨連到此緣；切跡在舌骨下方可摸到']);
  mark('Thyroid prominence', '甲狀突起', () => [{bone: 'Thyroid cartilage', geometry: where('Thyroid cartilage', ([x, y, z]) => Math.abs(x) <= 4.2 && y <= 1487 && y >= 1473 && z >= 17, ([x, y, z]) => Math.abs(x) <= 6 && y <= 1489 && y >= 1471 && z >= 14)}], ['On the front of the thyroid cartilage, where the two laminae meet', '甲狀軟骨前方，兩側板相接處'],
    ['The forward-pointing ridge where the two laminae of the thyroid cartilage meet at an angle; it is called the Adam’s apple and is larger in men', '甲狀軟骨兩側板在前方成角相接形成的向前隆起，俗稱喉結，男性較明顯'],
    ['It lies in the midline of the neck in front of the vocal folds; the vocal folds attach to the inner side of the angle', '位於頸部正中線、聲帶襞前方；聲帶襞附著於其內側']);
  mark('Anterior fontanelle', '前囟門', () => [{bone: FR, geometry: where(FR, ([x, y, z]) => Math.abs(x) / 11 + Math.abs(z - 11) / 16 < 1 && z >= 11 && y >= 1690, ([x, y, z]) => Math.abs(x) / 13 + Math.abs(z - 11) / 18 < 1 && y >= 1685, {edge: .0011})}, ...[PL, PR].map(bone => ({bone, geometry: where(bone, ([x, y, z]) => Math.abs(x) / 11 + Math.abs(z - 11) / 16 < 1 && z < 11 && y >= 1690, ([x, y, z]) => Math.abs(x) / 13 + Math.abs(z - 11) / 18 < 1 && y >= 1685, {edge: .0011})}))], ['Where the frontal bone and the two parietal bones meet at the bregma', '額骨與兩側頂骨在前囟點相會處'],
    ['The diamond-shaped soft area at the front of the top of the infant skull, where the coronal and sagittal sutures meet; it closes by about 18 to 24 months of age', '嬰兒顱頂前方、冠狀縫與矢狀縫相會處的菱形軟區；約在 18 至 24 個月大時閉合'],
    ['It can be felt as a soft, slightly pulsating spot; a sunken fontanelle suggests dehydration and a bulging one raised pressure inside the skull', '摸起來是柔軟且略有搏動的區域；凹陷提示脫水，隆起則提示顱內壓上升']);
  mark('Posterior fontanelle', '後囟門', () => [{bone: OCC, geometry: where(OCC, ([x, y, z]) => Math.abs(x + 3) / 8 + Math.abs(z + 108) / 10 < 1 && y >= 1655, ([x, y, z]) => Math.abs(x + 3) / 10 + Math.abs(z + 108) / 12 < 1 && y >= 1650, {edge: .0011})}, ...[PL, PR].map(bone => ({bone, geometry: where(bone, ([x, y, z]) => Math.abs(x + 3) / 8 + Math.abs(z + 108) / 10 < 1 && y >= 1655, ([x, y, z]) => Math.abs(x + 3) / 10 + Math.abs(z + 108) / 12 < 1 && y >= 1650, {edge: .0011})}))], ['Where the occipital bone and the two parietal bones meet at the lambda', '枕骨與兩側頂骨在人字點相會處'],
    ['The small triangular soft area at the back of the top of the infant skull, where the sagittal suture meets the lambdoid suture; it closes within the first two to three months of life', '嬰兒顱頂後方、矢狀縫與人字縫相會處的小三角形軟區；多在出生後兩至三個月內閉合'],
    ['It is much smaller than the anterior fontanelle and is not easily felt after the first few weeks', '遠小於前囟門，出生數週後不易摸到']);


  // ================= Fourth batch (2026-12): more sutures, spines, eminences, the orbital margin, the external occipital crest and others (all measured on the mesh, approximate)
  const SPH_B = 'Sphenoid bone', NL = 'Left nasal bone', NR = 'Right nasal bone', ML = 'Left maxilla', MR = 'Right maxilla', PLT = 'Left palatine bone', PRT = 'Right palatine bone';
  mark('Frontonasal suture', '額鼻縫', () => [{bone: FR, geometry: contact(FR, [NL, NR], 1.3, ([x, y, z]) => z > 55)}, {bone: NL, geometry: contact(NL, [FR], 1.3)}, {bone: NR, geometry: contact(NR, [FR], 1.3)}], ['Between the frontal bone and the two nasal bones', '額骨與兩側鼻骨之間'],
    ['The joint across the root of the nose, between the lower edge of the frontal bone and the upper edges of the two nasal bones; its midpoint is the nasion', '橫過鼻根的骨縫，介於額骨下緣與兩側鼻骨上緣之間；其中點為鼻根點'],
    ['It meets the internasal suture and the frontomaxillary sutures at the nasion', '在鼻根點與鼻間縫及額上頜縫相會']);
  mark('Internasal suture', '鼻間縫', () => [{bone: NL, geometry: contact(NL, [NR], 1.3)}, {bone: NR, geometry: contact(NR, [NL], 1.3)}], ['Between the two nasal bones', '兩側鼻骨之間'],
    ['The vertical joint in the midline between the inner edges of the two nasal bones', '位於正中線、兩側鼻骨內緣之間的垂直骨縫'],
    ['It runs down from the nasion along the bridge of the nose', '由鼻根點沿鼻樑向下走行']);
  mark('Intermaxillary suture', '頜間縫', () => [{bone: ML, geometry: contact(ML, [MR], 1.3)}, {bone: MR, geometry: contact(MR, [ML], 1.3)}], ['Between the two maxillae', '兩側上頜骨之間'],
    ['The midline joint between the two maxillae, running from the lower edge of the piriform aperture down between the central incisor teeth and back along the middle of the hard palate', '兩側上頜骨在正中線相接的骨縫，由梨狀孔徑下緣向下經上中門齒之間，再沿硬顎正中向後'],
    ['The anterior nasal spine lies on it; the incisive foramen opens on it', '前鼻棘位於其上；門齒孔開口於其上']);
  for (const S of SIDES) {
    const MB = S.sx > 0 ? ML : MR, PB2 = S.sx > 0 ? PLT : PRT;
    mark(...sided(S, 'palatomaxillary suture', '顎上頜縫'), () => [{bone: MB, geometry: contact(MB, [PB2], 1.3, ([x, y, z]) => y < 1575)}, {bone: PB2, geometry: contact(PB2, [MB], 1.3, ([x, y, z]) => y < 1575)}], ['Between the maxilla and the palatine bone', '上頜骨與顎骨之間'],
      ['The transverse joint across the hard palate, between the palatine process of the maxilla in front and the horizontal plate of the palatine bone behind', '橫過硬顎的骨縫，前方為上頜骨顎突，後方為顎骨水平板'],
      ['It lies in front of the greater palatine foramen', '位於顎大孔前方']);
    mark(...sided(S, 'spine of sphenoid bone', '蝶骨棘'), () => [{bone: SPH_B, geometry: dot(SPH_B, S.sx * 30.2, 1581, -8, 3.4)}], ['At the back of the greater wing of the sphenoid bone', '蝶骨大翼後方'],
      ['The small pointed spur at the back and lower edge of the greater wing, just behind the foramen spinosum', '蝶骨大翼後下緣、棘孔後方的小尖突'],
      ['The sphenomandibular ligament and the tensor veli palatini attach near it; the chorda tympani and the auriculotemporal nerve pass close to it', '蝶下頜韌帶與顎帆張肌附著於其附近；鼓索神經與耳顳神經由其旁經過']);
    mark(...sided(S, 'superciliary arch', '眉弓'), () => [{bone: FR, geometry: dot(FR, S.sx * 19, 1634, 76, 7.5, .0004)}], ['On the frontal bone, above the medial part of the orbit', '額骨，眼眶內側上方'],
      ['The curved ridge above the medial end of each orbital margin, that gives the eyebrow its bony support; usually more marked in men', '位於眼眶內側上緣上方的弧形隆起，為眉毛提供骨性支撐；男性通常較明顯'],
      ['The corrugator supercilii arises from it and the orbicularis oculi attaches near it', '皺眉肌起於其上，眼輪匝肌附著於其附近']);
    mark(...sided(S, 'frontal eminence', '額隆突'), () => [{bone: FR, geometry: dot(FR, S.sx * 18, 1658, 72, 9)}], ['On the frontal bone, above the superciliary arch', '額骨，眉弓上方'],
      ['The rounded bulge on each side of the forehead, about 3 cm above the eyebrow; it is the point of greatest growth of the frontal bone in the child', '前額兩側、約在眉上 3 公分的圓形隆起；是兒童時期額骨生長最明顯的部位'],
      ['It is most obvious in the infant and the child', '以嬰兒與兒童最明顯']);
    mark(...sided(S, 'parietal eminence', '頂骨隆突'), () => [{bone: PB(S), geometry: dot(PB(S), S.sx * 75.5, 1638.5, -37, 9)}], ['On the outer surface of the parietal bone', '頂骨外面'],
      ['The rounded bulge in the middle of the outer surface of the parietal bone, where the bone grows most in the infant; the widest part of the skull is near it', '頂骨外面中央的圓形隆起，是嬰兒時期頂骨生長最明顯處；顱骨最寬處就在其附近'],
      ['The superior and inferior temporal lines curve below it', '上、下顳線在其下方彎過']);
  }
  mark('Anterior nasal spine', '前鼻棘', () => [{bone: ML, geometry: dot(ML, 0, 1556.7, 79, 3.2)}], ['At the lower margin of the piriform aperture, in the midline', '梨狀孔徑下緣正中'],
    ['The sharp bony point that projects forward in the midline at the lower edge of the piriform aperture, formed by the two maxillae', '梨狀孔徑下緣正中向前突出的尖形骨點，由兩側上頜骨構成'],
    ['The nasal septum and the depressor septi nasi attach to it', '鼻中隔與降鼻中隔肌附著於其上']);
  mark('Posterior nasal spine', '後鼻棘', () => [{bone: PLT, geometry: dot(PLT, 0, 1556, 27.7, 3.2)}], ['At the back of the hard palate, in the midline', '硬顎後緣正中'],
    ['The sharp point that projects backward in the midline at the back of the hard palate, formed by the two palatine bones', '硬顎後緣正中向後突出的尖點，由兩側顎骨構成'],
    ['The musculus uvulae arises from it and the soft palate is attached to the edge beside it', '懸壅垂肌起於其上；軟顎附著於其旁的邊緣']);
  mark('External occipital crest', '枕外嵴', () => [{bone: OCC, geometry: along(OCC, [[0, 1594, -110.6], [0, 1586, -106], [0, 1578, -98], [0, 1570, -86], [0, 1565, -76]].map(([x, y, z]) => surf(OCC, P(x, y, z))), .0022)}], ['On the outer surface of the occipital bone, in the midline', '枕骨外面正中線'],
    ['The ridge that runs down in the midline from the external occipital protuberance to the foramen magnum', '由枕外隆凸沿正中線向下延伸到枕骨大孔的骨嵴'],
    ['The nuchal ligament attaches along it', '項韌帶附著於其上']);
  // orbital margins: an oval centred at x 30, y 1601 (millimetres, seen from the front), at the front of the orbit
  for (const S of SIDES) {
    const sx = S.sx, ob = ([x, y, z]) => z >= 36 && Math.hypot((sx * x - 30) / 19.5, (y - 1601) / 20.5), bonesUp = [FR], bonesLow = [S.sx > 0 ? ML : MR, `${S.w} zygomatic bone`];
    const ring = (bones, sel, off = .0004) => bones.map(bone => ({bone, geometry: where(bone, c => { const e = ob(c); return e && e > .86 && e < 1.14 && sel(c[1]); }, c => { const e = ob(c); return e && e > .7 && e < 1.3 && sel(c[1]); }, {off})}));
    mark(...sided(S, 'supraorbital margin', '眶上緣'), () => ring(bonesUp, y => y >= 1601), ['The upper edge of the orbit, on the frontal bone', '眼眶上緣，位於額骨'],
      ['The sharp upper rim of the orbit, which carries the supraorbital foramen or notch at about the junction of its inner and middle thirds', '眼眶銳利的上緣，在內側與中間三分之一交界附近有眶上孔或眶上切跡'],
      ['The eyebrow lies along it; the supraorbital nerve and vessels cross it to the forehead', '眉毛位於其上；眶上神經與血管越過它到前額']);
    mark(...sided(S, 'infraorbital margin', '眶下緣'), () => ring(bonesLow, y => y < 1601), ['The lower edge of the orbit, formed by the maxilla and the zygomatic bone', '眼眶下緣，由上頜骨與顴骨構成'],
      ['The lower rim of the orbit; the infraorbital foramen lies about a centimetre below it, in line with the supraorbital notch', '眼眶的下緣；眶下孔位於其下方約 1 公分，與眶上切跡約在同一垂直線上'],
      ['The levator labii superioris arises just below it', '上唇提肌起於其下方']);
    mark(...sided(S, 'orbital margin', '眶緣'), () => ring([...bonesUp, ...bonesLow], () => true, .0002), ['The edge of the entrance of the orbit, formed by the frontal bone, the maxilla and the zygomatic bone', '眼眶入口的邊緣，由額骨、上頜骨與顴骨構成'],
      ['The four-sided rim that surrounds the front opening of the orbit and protects the eyeball', '圍繞眼眶前方開口、保護眼球的四邊形骨緣'],
      ['The orbital septum attaches to it', '眶隔附著於其上']);
  }


  // ================= Fifth batch (2026-12): the mental tubercles, the jugum and the chiasmatic sulcus of the sphenoid, the frontal process of the maxilla and the squamous part of the temporal bone
  for (const S of SIDES) {
    const sx = S.sx, TB = `${S.w} temporal bone`, MB = sx > 0 ? ML : MR;
    mark(...sided(S, 'mental tubercle', '頦結節'), () => [{bone: MAND, geometry: dot(MAND, sx * 9, 1501, 66, 3, .0007)}], ['At the lower border of the mandible, on each side of the midline', '下頜骨下緣，正中線兩側'],
      ['The small rounded bump at each lower corner of the mental protuberance', '位於下頜隆突兩下角的小圓形結節'],
      ['The depressor labii inferioris and the depressor anguli oris arise near it', '降下唇肌與降口角肌起於其附近']);
    mark(...sided(S, 'frontal process of maxilla', '上頜骨額突'), () => [{bone: MB, geometry: where(MB, ([x, y, z]) => sx * x >= 8 && sx * x <= 22 && y >= 1578 && z >= 52, ([x, y, z]) => sx * x >= 6 && sx * x <= 24 && y >= 1575 && z >= 48, {off: .0002})}], ['The upward projection of the maxilla beside the nasal bone', '上頜骨在鼻骨旁向上的突起'],
      ['The thick plate that rises from the upper part of the maxilla between the nasal bone and the lacrimal bone, forming part of the side of the bridge of the nose and the inner wall of the orbit', '由上頜骨上部在鼻骨與淚骨之間向上升起的厚板，構成鼻樑側面與眼眶內側壁的一部分'],
      ['The medial palpebral ligament and part of the orbicularis oculi attach to it; the lacrimal sac lies in the groove behind its front border', '內眥韌帶與眼輪匝肌的一部分附著於其上；淚囊位於其前緣後方的溝內']);
    mark(...sided(S, 'squamous part of temporal bone', '顳骨鱗部'), () => [{bone: TB, geometry: where(TB, ([x, y, z]) => sx * x > 30 && y >= 1593 && z >= -30 && z <= 30, ([x, y, z]) => sx * x > 28 && y >= 1590 && z >= -33 && z <= 33, {off: .0002, edge: .0014})}], ['The thin, upper and side part of the temporal bone', '顳骨上方與側方的薄板'],
      ['The thin, fan-shaped plate that forms the lower part of the side wall of the skull above the ear canal; its zygomatic process runs forward as part of the zygomatic arch', '構成外耳道上方顱骨側壁下部的薄扇形骨板；其顴突向前延伸，構成顴弓的一部分'],
      ['The temporalis arises from its outer surface, and the middle meningeal vessels groove its inner surface', '顳肌起於其外面，中腦膜血管在其內面留下壓溝']);
  }
  mark('Jugum sphenoidale', '蝶骨軛', () => [{bone: SPH_B, geometry: where(SPH_B, ([x, y, z]) => Math.abs(x) <= 8 && z >= 16.5 && z <= 28 && y >= 1608, ([x, y, z]) => Math.abs(x) <= 10 && z >= 14.5 && z <= 30 && y >= 1605)}], ['On the upper surface of the body of the sphenoid bone, in front of the chiasmatic groove', '蝶骨體上面、視叉溝前方'],
    ['The flat, slightly raised plate of bone between the two lesser wings, in front of the chiasmatic sulcus', '位於兩側小翼之間、視叉溝前方的扁平且略隆起的骨板'],
    ['The frontal lobes of the brain lie on it, with the olfactory tracts nearby; it joins the cribriform plate of the ethmoid bone in front', '大腦額葉位於其上，嗅徑在其附近；前方與篩骨篩板相接']);
  mark('Chiasmatic sulcus', '視叉溝', () => [{bone: SPH_B, geometry: where(SPH_B, ([x, y, z]) => Math.abs(x) <= 7.5 && z >= 14.5 && z <= 17.8 && y >= 1604, ([x, y, z]) => Math.abs(x) <= 9.5 && z >= 12.5 && z <= 19.5 && y >= 1601)}], ['On the upper surface of the body of the sphenoid bone, in front of the tuberculum sellae', '蝶骨體上面、鞍結節前方'],
    ['The shallow groove that runs across the upper surface of the body of the sphenoid bone between the two optic canals', '橫過蝶骨體上面、介於兩側視神經管之間的淺溝'],
    ['The optic chiasm lies above it (not in it)', '視交叉位於其上方（並不在溝內）']);


  // sternal angle: the ridge where the manubrium meets the body of the sternum (bands of the two bones that lie within 1.8 mm of each other)
  mark('Sternal angle', '胸骨角', () => [{bone: 'Manubrium', geometry: contact('Manubrium', ['Body of sternum'], 1.8)}, {bone: 'Body of sternum', geometry: contact('Body of sternum', ['Manubrium'], 1.8)}], ['At the joint between the manubrium and the body of the sternum', '胸骨柄與胸骨體相接處'],
    ['The slight transverse ridge on the front of the sternum where the manubrium joins the body at the manubriosternal joint; it can be felt as a bump about 5 cm below the jugular notch', '胸骨柄與胸骨體在胸骨柄胸骨體聯合處相接形成的橫向小隆起，在頸靜脈切跡下方約 5 公分可摸到'],
    ['The second costal cartilages join the sternum at its sides; it lies at the level of the T4–T5 intervertebral disc, where the aortic arch begins and ends and the trachea divides', '第二肋軟骨在其兩側與胸骨相接；高度約平 T4–T5 椎間盤，是主動脈弓起止與氣管分叉的水平']);

  // ================= Sixth batch (2026-12): tubercles of the atlas and the occipital bone, plates of the ethmoid and vomer, the tuberosity of the maxilla, the mandibular notch, the alveolar processes,
  // the nuchal lines and the lines of the mandible (positions measured on the mesh, approximate). Lines run on the surface under a polyline given in millimetres: each point is moved onto the bone from a probe point.
  const onBone = (bone, pts) => pts.map(([x, y, z]) => surf(bone, P(x, y, z)));
  mark('Anterior tubercle of atlas', '寰椎前結節', () => [{bone: 'Atlas', geometry: dot('Atlas', 0, 1546, -12.4, 3.6)}], ['On the front of the anterior arch of the atlas, in the midline', '寰椎前弓前面正中'],
    ['The small bump in the middle of the front of the anterior arch of the atlas', '寰椎前弓前面正中的小隆起'],
    ['The longus colli attaches to it, and the anterior atlanto-occipital membrane to the arch above it', '頸長肌附著於其上；前寰枕膜附著於其上方的前弓']);
  mark('Posterior tubercle of atlas', '寰椎後結節', () => [{bone: 'Atlas', geometry: dot('Atlas', 0, 1545.9, -59.4, 3.6)}], ['On the back of the posterior arch of the atlas, in the midline', '寰椎後弓後面正中'],
    ['The small bump in the middle of the back of the posterior arch of the atlas, which replaces the spinous process', '寰椎後弓後面正中的小隆起，取代棘突的位置'],
    ['The rectus capitis posterior minor and the nuchal ligament attach to it', '頭後小直肌與項韌帶附著於其上']);
  mark('Pharyngeal tubercle', '咽結節', () => [{bone: OCC, geometry: dot(OCC, 3, 1564.8, -17.8, 3.2)}], ['On the underside of the basilar part of the occipital bone, in the midline', '枕骨基底部下面正中'],
    ['The small bump in the midline of the underside of the basilar part, in front of the foramen magnum', '枕骨基底部下面正中、枕骨大孔前方的小隆起'],
    ['The pharyngeal raphe, and with it the superior pharyngeal constrictor, is attached to it', '咽縫（連同上咽縮肌）附著於其上']);
  mark('Perpendicular plate of ethmoid bone', '篩骨垂直板', () => [{bone: ETH, geometry: where(ETH, ([x, y, z]) => Math.abs(x) <= 2.6 && y <= 1600 && z >= 30 && z <= 53, ([x, y, z]) => Math.abs(x) <= 4 && y <= 1603 && z >= 28 && z <= 55)}], ['Hanging down from the cribriform plate of the ethmoid bone, in the midline', '由篩骨篩板正中向下垂的骨板'],
    ['The thin vertical plate that hangs down in the midline from the cribriform plate and forms the upper part of the bony nasal septum', '由篩板正中向下垂的薄垂直骨板，構成骨性鼻中隔的上部'],
    ['It joins the vomer below and behind, and the septal cartilage in front', '下方與後方連犁骨，前方連鼻中隔軟骨']);
  for (const S of SIDES) {
    const sx = S.sx, MB = sx > 0 ? ML : MR;
    mark(...sided(S, 'ala of vomer', '犁骨翼'), () => [{bone: 'Vomer', geometry: where('Vomer', ([x, y, z]) => sx * x >= -.5 && y >= 1586, ([x, y, z]) => sx * x >= -2 && y >= 1583)}], ['At the upper edge of the vomer', '犁骨上緣'],
      ['The thin wing of bone that spreads out to each side from the upper edge of the vomer and fits against the underside of the body of the sphenoid bone', '由犁骨上緣向兩側展開、貼在蝶骨體下面的薄翼狀骨片'],
      ['The sphenoidal rostrum fits between the two alae', '蝶骨嘴嵌在兩側犁骨翼之間']);
    mark(...sided(S, 'tuberosity of maxilla', '上頜結節'), () => [{bone: MB, geometry: dot(MB, sx > 0 ? 21.7 : -22.3, sx > 0 ? 1559.2 : 1567.9, sx > 0 ? 28.5 : 29.4, 5)}], ['At the back of the maxilla, behind the last molar', '上頜骨後方、最後一顆臼齒後面'],
      ['The rounded back end of the alveolar process of the maxilla behind the last molar tooth; it faces the infratemporal fossa and meets the pyramidal process of the palatine bone', '上頜骨齒槽突在最後一顆臼齒後面的圓形末端；朝向顳下窩，與顎骨錐突相接'],
      ['The medial pterygoid muscle (a few fibres) arises from it; the posterior superior alveolar nerves and vessels enter small holes on it', '內翼肌（少數纖維）起於其上；後上牙槽神經與血管由其上的小孔進入']);
    // mandibular notch: the curved lower edge between the coronoid and condylar processes
    const nb = ([x, y, z]) => sx * x > 30 && z >= 10 && z <= 30 && y >= 1563 + .03 * (z - 20) ** 2 - 4.5;
    mark(...sided(S, 'mandibular notch', '下頜切跡'), () => [{bone: MAND, geometry: where(MAND, c => nb(c) && c[1] <= 1563 + .03 * (c[2] - 20) ** 2 + 2, c => sx * c[0] > 28 && c[2] >= 8 && c[2] <= 32 && c[1] >= 1563 + .03 * (c[2] - 20) ** 2 - 7.5 && c[1] <= 1563 + .03 * (c[2] - 20) ** 2 + 5)}], ['On the upper border of the ramus of the mandible', '下頜骨支上緣'],
      ['The curved dip in the upper border of the ramus, between the coronoid process in front and the condylar process behind', '下頜骨支上緣的弧形凹陷，位於前方冠狀突與後方髁突之間'],
      ['The masseteric nerve and vessels pass through it from the infratemporal fossa to the masseter', '咬肌神經與血管由顳下窩經此到達咬肌']);
  }
  // alveolar processes: the part of the jaw that holds the teeth, taken as the bone within 5 mm of the tooth models
  const toothPts = re => { const pts = []; for (const n of TOOTH_NAMES.filter(x => re.test(x))) for (const v of U.V(n)) pts.push([v[0] / MM, v[1] / MM, v[2] / MM]); return pts; };
  const TOOTH_NAMES = [];
  for (const side of ['Left', 'Right']) for (const jaw of ['upper', 'lower']) for (const tn of ['central secondary incisor', 'lateral secondary incisor', 'secondary canine', 'first secondary premolar', 'second secondary premolar', 'first secondary molar', 'second secondary molar']) { const nm = `${side} ${jaw} ${tn} tooth`; if (U.has(nm)) TOOTH_NAMES.push(nm); }
  for (const S of SIDES) {
    const MB = S.sx > 0 ? ML : MR;
    mark(...sided(S, 'alveolar process of maxilla', '上頜骨齒槽突'), () => [{bone: MB, geometry: byPoints(MB, toothPts(new RegExp(`^${S.w} upper`)).filter((_, i) => i % 4 === 0), 4.5)}], ['The lower border of the maxilla, around the roots of the upper teeth', '上頜骨下緣、上排牙根周圍'],
      ['The curved ridge of the maxilla that carries the sockets (alveoli) of the upper teeth', '上頜骨承載上排牙齒牙槽的弧形骨嵴'],
      ['The two alveolar processes meet in the midline; the bone is resorbed after the loss of the teeth', '兩側齒槽突在正中相接；牙齒脫落後此處骨質會吸收']);
  }
  mark('Alveolar process of mandible', '下頜骨齒槽突', () => [{bone: MAND, geometry: byPoints(MAND, toothPts(/ lower /).filter((_, i) => i % 4 === 0), 4.5)}], ['The upper border of the body of the mandible, around the roots of the lower teeth', '下頜體上緣、下排牙根周圍'],
    ['The curved ridge on the upper border of the body of the mandible that carries the sockets (alveoli) of the lower teeth', '下頜體上緣承載下排牙齒牙槽的弧形骨嵴'],
    ['It is thin on the outer side and thicker on the inner side in the molar region; the bone is resorbed after the loss of the teeth', '臼齒區外側較薄、內側較厚；牙齒脫落後骨質會吸收']);
  // nuchal lines of the occipital bone (from behind: x, y in millimetres, the surface taken from a probe behind the skull)
  const NUC = (sx, pts) => pts.map(([x, y]) => surf(OCC, P(sx * x, y, -160)));
  for (const S of SIDES) {
    const sx = S.sx;
    mark(...sided(S, 'superior nuchal line', '上項線'), () => [{bone: OCC, geometry: along(OCC, NUC(sx, [[0, 1594], [12, 1594], [26, 1592], [40, 1587], [52, 1580], [58, 1573]]), .0022)}], ['On the outer surface of the occipital bone', '枕骨外面'],
      ['The curved ridge that runs outward on each side from the external occipital protuberance towards the mastoid process', '由枕外隆凸向兩側朝乳突方向延伸的弧形骨嵴'],
      ['The trapezius and the sternocleidomastoid attach to its inner part and the splenius capitis to its outer part, and the epicranial aponeurosis (galea) is attached above it', '斜方肌與胸鎖乳突肌附著於其內側，頭夾肌附著於其外側；帽狀腱膜附著於其上方']);
    mark(...sided(S, 'inferior nuchal line', '下項線'), () => [{bone: OCC, geometry: along(OCC, NUC(sx, [[3, 1576], [12, 1575], [26, 1573], [40, 1569]]), .0022)}], ['On the outer surface of the occipital bone, below the superior nuchal line', '枕骨外面，位於上項線下方'],
      ['The curved ridge on each side of the external occipital crest, running outward below the superior nuchal line', '位於枕外嵴兩側、在上項線下方向外延伸的弧形骨嵴'],
      ['The rectus capitis posterior major and minor and the obliquus capitis superior attach between the inferior nuchal line and the foramen magnum', '頭後大直肌、頭後小直肌與頭上斜肌附著於下項線與枕骨大孔之間']);
  }

  // ================= Posterior cranial fossa (2026-12): the floor of the back of the cranial cavity coloured on the bones that form it, in place of a solid lifted off the floor.
  // The fossa lies below the tentorium cerebelli, so its upper edge is the line the tentorium is attached to: the groove for the transverse sinus on the occipital bone behind, the superior border
  // (ridge) of the petrous part of each temporal bone at the side, and the dorsum sellae in front. Measured on the mesh (millimetres):
  //   - transverse groove: the line of the seventh batch, from the internal occipital protuberance (0, 1594, -100) out to where the sigmoid groove begins (±53, 1588, -68);
  //   - petrous ridge: the edge where the floor drops steeply behind the anterior surface of the petrous part, sampled across the petrous axis every 4 mm, from (±60, 1596, -56) to the apex (±17, 1591, -9);
  //   - dorsum sellae: its top in the midline (0, 1608, -2).
  // The colour is a smooth sheet laid on the floor, as for the groove of the superior sagittal sinus (a cut along the bone triangles was ragged at the petrous ridges, where the bone is folded):
  // from a point above the foramen magnum (0, 1605, -42), for each direction round the vertical (720 of them) a fan of rays runs from the edge of the foramen magnum out to the upper edge above;
  // each ray is cast onto the occipital bone, the two temporal bones and the sphenoid, the pits where a ray runs into a canal or a foramen are filled at the level of their rim (below),
  // the sheet is never below the bone around it, and it is lifted 0.4 mm toward the cavity. Its outer edge is the upper edge itself
  // and its inner edge the rim of the foramen magnum, both smoothed round the circle, so the outline is even; the larger openings are cut out of it (below). One piece, on the four bones together.
  if (!only || only.test('Posterior cranial fossa')) {
    const RIM = [[0, 1594, -100], [4, 1594, -100], [20, 1595, -97], [36, 1593, -88], [48, 1590, -76], [53, 1588, -68], [60, 1596, -56], [61, 1603, -51], [62, 1606, -45], [62, 1605, -40],
      [59, 1604, -37], [54, 1602, -36], [51, 1602, -34], [48, 1601, -31], [44, 1601, -28], [41, 1600, -26], [39, 1599, -22], [33, 1597, -21], [30, 1596, -19], [27, 1595, -16], [24, 1594, -13], [21, 1593, -11],
      [17, 1591, -9], [10, 1600, -4], [0, 1608, -2]];
    const TRL = 'Left temporal bone', TRR = 'Right temporal bone', FOSSA = [OCC, TRR, TRL, SPH_B];
    const SRC = [0, 1605, -42], O = P(...SRC);
    // the closed upper edge in plan, right side mirrored, and the point of it in each direction round the source (the edge is met once in every direction)
    const LOOP = [...RIM, ...RIM.slice(1, -1).reverse().map(([x, y, z]) => [-x, y, z])];
    const edgeAt = phi => { const dx = Math.sin(phi), dz = Math.cos(phi); let best = null;
      for (let i = 0; i < LOOP.length; i++) { const [x0, y0, z0] = LOOP[i], [x1, y1, z1] = LOOP[(i + 1) % LOOP.length], ex = x1 - x0, ez = z1 - z0, den = dx * ez - dz * ex; if (Math.abs(den) < 1e-9) continue;
        const ax = x0 - SRC[0], az = z0 - SRC[2], t = (ax * ez - az * ex) / den, u = (ax * dz - az * dx) / den; if (t > 0 && u >= -1e-6 && u <= 1 + 1e-6 && (!best || t < best.t)) best = {t, p: [x0 + ex * u, y0 + (y1 - y0) * u, z0 + ez * u]}; }
      return best.p; };
    const hit = d => { let best = null; for (const b of FOSSA) { const h = U.rayHit(b, O, d); if (h) { const r = len(sub(h.point, O)); if (!best || r < best) best = r; } } return best; };
    const DOWN = [0, -1, 0], slerp = (a, b, t) => { const c = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])), w = Math.acos(c), s = Math.sin(w);
      if (s < 1e-6) return a; const k0 = Math.sin((1 - t) * w) / s, k1 = Math.sin(t * w) / s; return [a[0] * k0 + b[0] * k1, a[1] * k0 + b[1] * k1, a[2] * k0 + b[2] * k1]; };
    const NA = 720, NT = 64, circ = (arr, r, f) => arr.map((_, i) => f(Array.from({length: 2 * r + 1}, (_, k) => arr[(i + k - r + arr.length) % arr.length])));
    const outer = Array.from({length: NA}, (_, i) => { const e = sub(P(...edgeAt(2 * Math.PI * i / NA)), O); return mul(e, 1 / len(e)); });
    // the rim of the foramen magnum: the first ray of each fan, going outward from straight down, that meets the bone; widened a little and smoothed round the circle so the inner edge stays on the bone
    const firstHit = outer.map(d => { for (let t = 0; t <= 1; t += .004) if (hit(slerp(DOWN, d, t))) return t; return 1; });
    const tIn = circ(circ(firstHit, 6, w => Math.max(...w)), 12, w => w.reduce((s, v) => s + v, 0) / w.length).map(t => Math.min(.9, t + .012));
    const T1 = .995, dirAt = (i, j) => slerp(DOWN, outer[i], tIn[i] + (T1 - tIn[i]) * j / (NT - 1));
    const raw = Array.from({length: NA}, (_, i) => Array.from({length: NT}, (_, j) => hit(dirAt(i, j))));
    // A ray that runs into a canal or a foramen ends deeper than the rays round it, or misses the bone: the depths are cleared of such pits by repeated passes, each replacing a depth more than
    // 1.2 mm below the mean of its eight neighbours (or a missing one) by that mean, until nothing changes. A steep wall changes evenly from ray to ray and stays as it is; an opening is filled
    // from its rim inward at the level of the rim, so the sheet never hangs down into it (the opening is cut out of the sheet below). Last, the sheet is kept no deeper than the shallowest
    // ray round each point, so a bump of the bone between two rays stays under it.
    let depth = raw.map(row => row.slice());
    for (let pass = 0; pass < 200; pass++) { let changed = 0;
      depth = depth.map((row, i) => row.map((d, j) => { let s = 0, n = 0; for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { if (!di && !dj) continue; const q = depth[(i + di + NA) % NA][j + dj]; if (q != null) { s += q; n++; } }
        if (!n) return d; const mean = s / n; if (d == null || d > mean + .0012) { changed++; return mean; } return d; }));
      if (!changed) break; }
    depth = depth.map((row, i) => row.map((d, j) => { let lo = d; for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { const q = raw[(i + di + NA) % NA][j + dj]; if (q != null && q < lo) lo = q; } return lo; }));
    // Round the foramen magnum, beside the clivus, a ray can also run down the wall of the opening below the floor (the hypoglossal canal, the condyles), which the passes above keep as a
    // steep wall: the sheet would hang down it in narrow strips. There each depth is held to at most 1.5 mm below the opening of the depths (the smallest depth round each point, then the
    // largest of those, over a window wider than such a strip), so the sheet stays at the level of the rim. Only below 1602 mm and within 36 mm of the foramen magnum (faded out over 3 mm and 4 mm), which takes in the steep wall
    // between the foramen magnum and each jugular foramen (above the jugular tubercle), where the sheet otherwise breaks into teeth:
    // the grooves higher up and the jugular foramina farther out are left as they are.
    { const PIT = .0015, WI = 10, WJ = 4, LOW = 1.602, NEAR = .036, c01 = v => Math.max(0, Math.min(1, v));
      const win = (g, f) => { const a = g.map((row, i) => row.map((_, j) => { let v = g[i][j]; for (let di = -WI; di <= WI; di++) v = f(v, g[(i + di + NA) % NA][j]); return v; }));
        return a.map(row => row.map((_, j) => { let v = row[j]; for (let dj = -WJ; dj <= WJ; dj++) if (row[j + dj] != null) v = f(v, row[j + dj]); return v; })); };
      const opened = win(win(depth, Math.min), Math.max);
      depth = depth.map((row, i) => row.map((d, j) => { const q = add(O, mul(dirAt(i, j), d)), w = c01((LOW + .003 - q[1]) / .003) * c01((NEAR + .004 - Math.hypot(q[0] - O[0], q[2] - O[2])) / .004);
        return d - w * Math.max(0, d - opened[i][j] - PIT); })); }
    // the grid closes on itself round the circle (the last fan is followed by the first), so there is no seam
    const rows = Array.from({length: NA}, (_, i) => Array.from({length: NT}, (_, j) => add(O, mul(dirAt(i, j), depth[i][j] - .0004))));
    // over the larger openings (jugular foramen, internal acoustic meatus) the bridged sheet is more than 2 mm off the bone: it is cut away there along the 2 mm level, so each opening shows as a hole
    // with an even rim; the level is interpolated inside each triangle of the grid
    const offBone = q => Math.min(...FOSSA.map(b => len(sub(U.onSurface(b, q, 0), q)))), gap = rows.map(row => row.map(offBone));
    // At each jugular foramen the sheet also runs down into the opening along its steep front wall (the back of the petrous bone) in narrow strips: within 7 mm of the middle of the
    // opening (faded out by 10 mm) the sheet is cut along the level of the rim of the opening (1574 mm), so the opening keeps an even rim and nothing hangs down into it
    const JUG = [[-35, -27], [35, -27]].map(([x, z]) => [x * MM, z * MM]), JY = 1574 * MM, JR1 = 7 * MM, JR2 = 10 * MM;
    const jug = q => { const w = Math.max(...JUG.map(([x, z]) => Math.max(0, Math.min(1, (JR2 - Math.hypot(q[0] - x, q[2] - z)) / (JR2 - JR1))))); return q[1] - JY + (1 - w) * .05; };
    const keep = rows.map((row, i) => row.map((q, j) => Math.min(.002 - gap[i][j], jug(q)))), level = q => Math.min(.002 - offBone(q), jug(q));
    const sheetCut = (rows, keep, level, t) => {   // rows closed round the circle; keep: the level at the grid points; level(p): the same at any point, for the cut along an edge (found by halving)
      const R = rows.length, C = rows[0].length, nrm = (i, j) => { const a = rows[(i + 1) % R][j], b = rows[(i + R - 1) % R][j], c = rows[i][Math.min(C - 1, j + 1)], d = rows[i][Math.max(0, j - 1)];
        const u = sub(a, b), v = sub(c, d), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; return mul(n, 1 / (len(n) || 1)); };
      const positions = [], indices = [], vert = new Map(), id = (key, p, n) => { if (vert.has(key)) return vert.get(key); const k = positions.length / 6;
        positions.push(...add(p, mul(n, t / 2)), ...sub(p, mul(n, t / 2))); vert.set(key, k); return k; };
      const V = (i0, j) => { const i = i0 % R; return {key: `${i},${j}`, p: rows[i][j], n: nrm(i, j), f: keep[i][j]}; };
      const cutPt = (a, b) => { let lo = 0, hi = 1; for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; if (level(add(mul(a.p, 1 - m), mul(b.p, m))) >= 0 === a.f >= 0) lo = m; else hi = m; }
        const s = a.f >= 0 ? lo : hi, n = add(mul(a.n, 1 - s), mul(b.n, s)); return {key: a.key < b.key ? `${a.key}|${b.key}` : `${b.key}|${a.key}`, p: add(mul(a.p, 1 - s), mul(b.p, s)), n: mul(n, 1 / (len(n) || 1)), f: 0}; };
      const tri = ps => { const poly = []; for (let k = 0; k < 3; k++) { const a = ps[k], b = ps[(k + 1) % 3]; if (a.f >= 0) poly.push(a); if ((a.f >= 0) !== (b.f >= 0)) poly.push(cutPt(a, b)); }
        for (let k = 1; k + 1 < poly.length; k++) { const [x, y, z] = [poly[0], poly[k], poly[k + 1]].map(q => id(q.key, q.p, q.n)); indices.push(2 * x, 2 * y, 2 * z, 2 * x + 1, 2 * z + 1, 2 * y + 1); } };
      for (let i = 0; i < R; i++) for (let j = 0; j < C - 1; j++) { const a = V(i, j), b = V(i + 1, j), c = V(i, j + 1), d = V(i + 1, j + 1); tri([a, b, c]); tri([c, b, d]); }
      return {positions: Float32Array.from(positions), indices: Uint32Array.from(indices)};
    };
    // the card is the checked entry of app/quiz/card-data.ts (its location sentence, word for word, is the description here; app/mj-structure-info.ts adds its other fields): only the bones are written here
    mark('Posterior cranial fossa', '後顱窩', () => [{bone: OCC, hosts: FOSSA, geometry: sheetCut(rows, keep, level, .0002)}],
      ['Occipital bone, the petrous and mastoid parts of both temporal bones and the dorsum sellae of the sphenoid', '枕骨、兩側顳骨岩部與乳突部、蝶骨鞍背'],
      ['The most posterior and deepest of the three cranial fossae, lying below the tentorium cerebelli and housing the hindbrain', '三個顱窩中最後方、最深的一個，位於小腦幕下方，容納後腦'], ['', '']);
  }


  // ================= Seventh batch (2026-12): fossae and grooves that a neighbouring model shows (the part of the bone that lies against the gland, muscle or vessel), the grooves of the
  // dural venous sinuses on the inner surface of the skull, the parts of the palatine and zygomatic bones and the lines and pits of the mandible (positions measured on the mesh, approximate).
  /** Surface of `bone` within d mm of the model `soft` (the bed of a gland, a muscle or a vessel on the bone), optionally cut by a predicate on the point (mm). */
  const bed = (bone, soft, d, keep = () => true) => contact(bone, [soft], d, keep);
  const SKULL_C = [0, 1.630, -.030];   // a point inside the cranial cavity: the inner surface of the vault faces it
  /** Inner surface of a skull bone within r (mm) of a polyline of probe points given in millimetres (each is moved onto the inner surface by a ray from inside the skull). */
  const innerAlong = (bone, pts, r, keep = () => true, rayOnly = false, lineBones = [bone]) => {   // lineBones: the bones whose inner surface places the line (the line can run on a neighbour)
    const line = pts.map(([x, y, z]) => { const o = SKULL_C, d = sub(P(x, y, z), o); const q = P(x, y, z), h = lineBones.map(b => U.rayHit(b, o, mul(d, 1 / len(d)))?.point).filter(Boolean).sort((a, b) => len(sub(a, o)) - len(sub(b, o)))[0]; if (h && (rayOnly || len(sub(h, q)) < .008)) return h; if (rayOnly) return null; const c = U.onSurface(lineBones[0], q, 0); return len(sub(c, q)) < .008 ? c : null; }).filter(Boolean);
    // (a probe is moved onto the inner surface by a ray from inside the skull, or, where that ray meets the bone elsewhere, to the closest point of the bone within 8 mm; probes that meet neither are on the next bone and are left out)
    if (line.length < 2) throw new Error(`head-bone surface: the line does not meet the inner surface of ${bone}`);
    const near = U.nearPolyline(line, r * MM);
    return U.patchWhere(bone, tr => near(tr.mid) && tr.n[0] * (SKULL_C[0] - tr.mid[0]) + tr.n[1] * (SKULL_C[1] - tr.mid[1]) + tr.n[2] * (SKULL_C[2] - tr.mid[2]) > 0 && keep(tr.mid.map(m)), .0004, U.nearPolyline(line, (r + 4) * MM), .0010);
  };
  const inside = (bone, pts, r) => () => [{bone, geometry: innerAlong(bone, pts, r)}];
  {
    // superior sagittal sinus: along the midline of the inside of the vault, from the top of the frontal crest back to the internal occipital protuberance
    const ssLine = (z0, z1, n = 12) => Array.from({length: n + 1}, (_, i) => { const a = (z0 + (z1 - z0) * i / n) * Math.PI / 180; return [0, 1630 + 100 * Math.sin(a), -30 + 100 * Math.cos(a)]; });
    // The groove is a smooth strip laid on the inner surface of the vault (the sagittal suture is interlocked, so a cut along the bone triangles would be jagged): each point of a grid
    // (angle along the midline arc × distance from the midline) is cast from inside the skull onto the nearest vault bone, the depths are averaged over the neighbours, and the strip
    // is lifted 0.5 mm toward the cavity. Its half-width grows from about 1 mm at the frontal crest to about 5.5 mm at the internal occipital protuberance (narrow in front, wide behind).
    // It is cut into one piece per bone (frontal, the two parietals together, occipital), each checked against the bones it lies on.
    const SSA0 = 18, SSA1 = 199, VAULT = [FR, PL, PR, OCC], ssDir = (a, x) => { const r = a * Math.PI / 180; const d = [x, Math.sin(r), Math.cos(r)]; return mul(d, 1 / len(d)); };
    const ssHit = (a, x) => { let best = null; for (const b of VAULT) { const h = U.rayHit(b, SKULL_C, ssDir(a, x)); if (h) { const r = len(sub(h.point, SKULL_C)); if (!best || r < best.r) best = {r, b}; } } return best; };
    const NA = 361, NX = 9, A = i => SSA0 + (SSA1 - SSA0) * i / (NA - 1), half = a => { const h = (1 + 4.5 * ((a - SSA0) / (SSA1 - SSA0)) ** 1.2) * MM, e = (SSA1 - a) * 1.7 * MM; return e < h ? h * Math.sqrt(Math.max(0, 1 - ((h - e) / h) ** 2)) : h; };   // the back end is rounded off (a half disc) at the internal occipital protuberance
    const ssGrid = Array.from({length: NA}, (_, i) => Array.from({length: NX}, (_, j) => { const a = A(i), x = half(a) * (2 * j / (NX - 1) - 1) / .1; return {a, x, hit: ssHit(a, x)}; }));
    const depth = ssGrid.map((row, i) => row.map((c, j) => { let s = 0, n = 0; for (let di = -6; di <= 6; di++) for (let dj = -1; dj <= 1; dj++) { const q = ssGrid[i + di]?.[j + dj]; if (q?.hit) { s += q.hit.r; n++; } } return n ? s / n : null; }));
    const owner = i => ssGrid[i][(NX - 1) / 2].hit?.b, group = b => b === PL || b === PR ? 'P' : b;
    const ssPiece = g => { const rows = []; for (let i = 0; i < NA; i++) { const o = owner(i), on = k => k >= 0 && k < NA && group(owner(k)) === g; if (!(on(i) || on(i - 1) || on(i + 1))) continue;
      rows.push(ssGrid[i].map((c, j) => add(SKULL_C, mul(ssDir(c.a, c.x), depth[i][j] - .0005)))); } return rows.length > 1 ? U.sheet(rows, .0003) : {positions: new Float32Array(0), indices: new Uint32Array(0)}; };
    mark('Groove for superior sagittal sinus', '上矢狀竇溝', () => [
      {bone: FR, geometry: ssPiece(FR)}, {bone: PL, hosts: [PL, PR], geometry: ssPiece('P')}, {bone: OCC, geometry: ssPiece(OCC)}],
      ['On the inner surface of the roof of the skull, in the midline', '顱頂內面正中線上'],
      ['The shallow midline groove on the inside of the skull roof, running from the frontal crest over the frontal and parietal bones to the internal occipital protuberance; it widens as it runs backward', '顱頂內面正中的淺溝，由額嵴經額骨與兩側頂骨，向後到枕內粗隆，愈往後愈寬'],
      ['It lodges the superior sagittal sinus; the falx cerebri is attached to its edges', '容納上矢狀竇；大腦鐮附著於其兩緣']);
    mark('Frontal crest', '額嵴', () => [{bone: FR, geometry: innerAlong(FR, [[0, 1613, 40], [0, 1622, 45], [0, 1632, 48], [0, 1641, 47]].map(([x, y, z]) => [x, y, z + 40]), 2.2, undefined, true)}],
      ['On the inner surface of the frontal bone, in the midline', '額骨內面正中線上'],
      ['The low midline ridge on the inside of the frontal bone, running up from the foramen cecum; above it divides into the two edges of the groove for the superior sagittal sinus', '額骨內面正中的低骨嵴，由盲孔向上延伸；向上分開成為上矢狀竇溝的兩緣'],
      ['The front end of the falx cerebri is attached to it', '大腦鐮前端附著於其上']);
  }
  /** Height (mm) of the mylohyoid line at a front-back position z (mm): the lowest point of the mandible's contact with the mylohyoid within 3 mm of z. */
  const lineYCache = new Map();
  const lineY = (S, z) => {
    if (!lineYCache.has(S.w)) { const dist = field([`${S.w} mylohyoid`]), M = U.mesh(MAND).positions, pts = []; for (let i = 0; i < M.length; i += 3) if (S.sx * M[i] > 0 && dist([M[i], M[i + 1], M[i + 2]], .002) < .0015) pts.push([M[i + 1] * 1000, M[i + 2] * 1000]); lineYCache.set(S.w, pts); }
    const near = lineYCache.get(S.w).filter(([, pz]) => Math.abs(pz - z) < 3);
    if (near.length) return Math.min(...near.map(([y]) => y));
    const all = lineYCache.get(S.w); return all.reduce((b, p) => Math.abs(p[1] - z) < Math.abs(b[1] - z) ? p : b)[0];   // beyond the ends of the line: the height of its nearest end
  };
  for (const S of SIDES) {
    const sx = S.sx, TB = `${S.w} temporal bone`, PB = sx > 0 ? PL : PR, MB = sx > 0 ? ML : MR, ZB = `${S.w} zygomatic bone`, PAL = sx > 0 ? PLT : PRT, side = ([x]) => sx * x > 0;
    // dural venous sinuses on the inner surface of the back of the skull
    mark(...sided(S, 'groove for transverse sinus', '橫竇溝'), () => [{bone: OCC, geometry: innerAlong(OCC, [[4, 1594, -100], [20, 1595, -97], [36, 1593, -88], [48, 1590, -76], [53, 1588, -68]].map(([x, y, z]) => [sx * x, y, z]), 4)}],
      ['On the inner surface of the occipital bone, running out to the side from the internal occipital protuberance', '枕骨內面，由枕內粗隆向外側走行'],
      ['The broad horizontal groove that runs outward on each side from the internal occipital protuberance along the inside of the occipital bone towards the base of the petrous part', '由枕內粗隆向兩側沿枕骨內面朝岩部基部水平走行的寬溝'],
      ['It lodges the transverse sinus; the tentorium cerebelli is attached to its edges, and the groove marks the boundary between the cerebrum above and the cerebellum below', '容納橫竇；小腦幕附著於其兩緣，此溝是上方大腦與下方小腦的分界']);
    mark(...sided(S, 'groove for sigmoid sinus', '乙狀竇溝'), () => { const line = [[52, 1590, -75], [53, 1589, -70], [53, 1584, -62], [52, 1580, -57], [47, 1576, -49], [40, 1570, -42], [32, 1565, -36], [25, 1562, -30]].map(([x, y, z]) => [sx * x, y, z]); return [{bone: TB, geometry: innerAlong(TB, line, 4)}, {bone: OCC, geometry: innerAlong(OCC, line, 4, c => side(c) && c[2] < -56)}, {bone: OCC, geometry: innerAlong(OCC, line, 4, c => side(c) && c[2] >= -56)}]; },   // the occipital bone carries the upper bend and the lower end of the groove (two pieces)
      ['On the inner surface of the mastoid part of the temporal bone', '顳骨乳突部內面'],
      ['The deep S-shaped groove that curves downward and forward on the inside of the mastoid part, from the end of the transverse groove to the jugular foramen', '在乳突部內面向下、向前彎曲的深 S 形溝，由橫竇溝末端到頸靜脈孔'],
      ['It lodges the sigmoid sinus, which ends in the internal jugular vein at the jugular foramen; only a thin plate of bone separates it from the mastoid air cells', '容納乙狀竇，乙狀竇在頸靜脈孔延續為頸內靜脈；與乳突氣室之間只隔一層薄骨板']);
    // beds of soft structures
    mark(...sided(S, 'fossa for lacrimal gland', '淚腺窩'), () => [{bone: FR, geometry: bed(FR, `${S.w} lacrimal gland`, 7, c => side(c) && c[1] < 1625)}],
      ['On the underside of the frontal bone, at the upper outer corner of the orbit', '額骨下面，眼眶外上角'],
      ['The shallow hollow in the roof of the orbit just behind the zygomatic process of the frontal bone', '眼眶頂部、額骨顴突後方的淺凹'],
      ['It lodges the orbital part of the lacrimal gland', '容納淚腺眶部']);
    mark(...sided(S, 'fossa for lacrimal sac', '淚囊窩'), () => [{bone: `${S.w} lacrimal bone`, geometry: bed(`${S.w} lacrimal bone`, `${S.w} lacrimal sac`, 2.5)}, {bone: MB, geometry: bed(MB, `${S.w} lacrimal sac`, 2.5)}],
      ['On the inner wall of the orbit, between the lacrimal bone and the frontal process of the maxilla', '眼眶內側壁，淚骨與上頜骨額突之間'],
      ['The vertical groove at the front of the inner wall of the orbit, bounded by the anterior and posterior lacrimal crests; below it leads into the nasolacrimal canal', '眼眶內側壁前部的縱行凹溝，前、後以淚前嵴與淚後嵴為界；向下通入鼻淚管'],
      ['It lodges the lacrimal sac; the lacrimal part of the orbicularis oculi arises from its back edge', '容納淚囊；眼輪匝肌淚部起於其後緣']);
    mark(...sided(S, 'trochlear fovea', '滑車小凹'), () => [{bone: FR, geometry: bed(FR, `Trochlea of ${S.w.toLowerCase()} superior oblique`, 4.5)}],
      ['On the underside of the frontal bone, at the upper inner corner of the orbit', '額骨下面，眼眶內上角'],
      ['The small pit in the roof of the orbit a few millimetres behind its upper inner edge', '眼眶頂部、內上緣後方數毫米的小凹'],
      ['The fibrocartilaginous pulley (trochlea) of the superior oblique muscle is attached here', '上斜肌的纖維軟骨滑車附著於此']);
    mark(...sided(S, 'submandibular fossa', '下頜下腺窩'), () => [{bone: MAND, geometry: bed(MAND, `${S.w} submandibular gland`, 3.5, c => side(c) && field([`${S.w} mylohyoid`])(P(...c), .004) > .0025 && c[1] < lineY(S, c[2]))}],   // below the mylohyoid line
      ['On the inner surface of the body of the mandible, below the mylohyoid line', '下頜體內面、下頜舌骨肌線下方'],
      ['The shallow hollow on the inside of the body of the mandible, below the back part of the mylohyoid line', '下頜體內面、下頜舌骨肌線後段下方的淺凹'],
      ['It holds the superficial part of the submandibular gland', '容納下頜下腺淺部']);
    mark(...sided(S, 'sublingual fossa', '舌下腺窩'), () => [{bone: MAND, geometry: bed(MAND, `${S.w} sublingual gland`, 2.5, c => side(c) && field([`${S.w} mylohyoid`])(P(...c), .004) > .0025 && c[1] > lineY(S, c[2]))}],   // above it
      ['On the inner surface of the body of the mandible, above the front part of the mylohyoid line', '下頜體內面、下頜舌骨肌線前段上方'],
      ['The shallow hollow on the inside of the front of the body of the mandible, above the mylohyoid line and beside the mental spines', '下頜體前部內面、下頜舌骨肌線上方、頦棘旁的淺凹'],
      ['It holds the sublingual gland', '容納舌下腺']);
    mark(...sided(S, 'mylohyoid line', '下頜舌骨肌線'), () => [{bone: MAND, geometry: bed(MAND, `${S.w} mylohyoid`, 1.5, side)}],
      ['On the inner surface of the body of the mandible', '下頜體內面'],
      ['The ridge that runs obliquely down and forward on the inside of the body of the mandible, from below the last molar to near the midline', '在下頜體內面由最後一顆臼齒下方斜向前下延伸到接近正中線的骨嵴'],
      ['The mylohyoid muscle arises from it; it separates the sublingual fossa above from the submandibular fossa below', '下頜舌骨肌起於此；把上方的舌下腺窩與下方的下頜下腺窩分開']);
    mark(...sided(S, 'mastoid notch', '乳突切跡'), () => [{bone: TB, geometry: bed(TB, `${S.w} digastric`, 2)}],
      ['On the underside of the temporal bone, on the inner side of the mastoid process', '顳骨下面、乳突內側'],
      ['The deep groove on the inner side of the mastoid process', '乳突內側的深溝'],
      ['The posterior belly of the digastric arises from it; the groove for the occipital artery lies just medial to it', '二腹肌後腹起於此；枕動脈溝在其內側']);
    mark(...sided(S, 'groove for vertebral artery', '椎動脈溝'), () => [{bone: 'Atlas', geometry: bed('Atlas', `${S.w} vertebral artery`, 3, c => side(c) && sx * c[0] < 30 && c[2] < -28)}],
      ['On the upper surface of the posterior arch of the atlas, behind the lateral mass', '寰椎後弓上面、側塊後方'],
      ['The groove that crosses the upper surface of the posterior arch of the atlas just behind the lateral mass', '橫過寰椎後弓上面、緊接側塊後方的溝'],
      ['The vertebral artery and the first cervical (suboccipital) nerve lie in it before the artery passes through the posterior atlanto-occipital membrane', '椎動脈與第一頸神經（枕下神經）位於其中，椎動脈隨後穿過後寰枕膜']);
    mark(...sided(S, 'carotid groove', '頸動脈溝'), () => [{bone: SPH_B, geometry: bed(SPH_B, `${S.w} internal carotid artery`, 2, c => side(c) && c[1] >= 1590)}],
      ['On the side of the body of the sphenoid bone', '蝶骨體側面'],
      ['The broad curved groove on the side of the body of the sphenoid bone, above the root of the greater wing', '蝶骨體側面、大翼根部上方的寬弧形溝'],
      ['The internal carotid artery runs along it inside the cavernous sinus', '頸內動脈在海綿竇內沿此溝走行']);
    // lines and pits of the mandible and the maxilla (outer surface: points found by a ray from the side or from the front)
    const fromSide = (bone, pts) => pts.map(([y, z]) => { const h = U.rayHit(bone, P(sx * 100, y, z), [-sx, 0, 0]); if (!h) throw new Error(`head-bone surface: no surface of ${bone} at ${y},${z}`); return h.point; });
    mark(...sided(S, 'oblique line of mandible', '下頜斜線'), () => [{bone: MAND, geometry: along(MAND, fromSide(MAND, [[1556, 28], [1546, 29], [1538, 32], [1530, 38], [1521, 46], [1512, 54]]), .0022)}],
      ['On the outer surface of the body of the mandible', '下頜體外面'],
      ['The faint ridge that runs down and forward on the outer surface of the mandible, continuing the front border of the ramus to below the mental foramen', '在下頜骨外面向前下走行的淡淡骨嵴，接續下頜支前緣，延伸到頦孔下方'],
      ['The buccinator arises from its upper part along the molars, and the depressor labii inferioris and depressor anguli oris near its front end', '頰肌起於其上段（臼齒旁）；降下唇肌與降口角肌起於其前端附近']);
    mark(...sided(S, 'pterygoid fovea', '翼肌凹'), () => [{bone: MAND, geometry: dot(MAND, sx * 45.5, 1572, 6, 3.2, .0007)}],
      ['On the front of the neck of the mandible, just below the head', '下頜頸前面、下頜頭下方'],
      ['The small pit on the front and inner side of the neck of the mandible', '下頜頸前內側的小凹'],
      ['The lateral pterygoid muscle (its lower head and part of the upper head) is inserted here', '外翼肌（下頭與部分上頭）止於此']);
    mark(...sided(S, 'canine eminence', '犬齒隆起'), () => [{bone: MB, geometry: along(MB, [[sx * 17, 1549, 76], [sx * 16.5, 1561, 71]].map(p => surf(MB, P(...p))), .0035)}],
      ['On the front of the maxilla, over the root of the canine tooth', '上頜骨前面、犬齒牙根上方'],
      ['The vertical ridge on the front of the maxilla raised by the long root of the canine tooth', '上頜骨前面被犬齒長牙根頂起的縱行隆起'],
      ['It separates the incisive fossa in front from the canine fossa behind', '把前方的門齒窩與後方的犬齒窩分開']);
    // parts of the palatine bone and the palatine process of the maxilla (from the slices of the mesh: the horizontal plate below, the perpendicular plate above it, the pyramidal process low and lateral at the back, the orbital process at the top in front)
    // each part is cut out of the bone by a smooth level set (the smallest of the signed distances, in metres, to the planes that bound it), so its edges are even instead of following whole triangles
    const pal = planes => U.fieldPatch(PAL, p => Math.min(sx * p[0] + .002, ...planes(p.map(m)).map(d => d * MM)), {off: .0003, maxEdge: .0008, margin: .003, smooth: 1});
    mark(...sided(S, 'horizontal plate of palatine bone', '顎骨水平板'), () => [{bone: PAL, geometry: pal(([x, y, z]) => [1558 - y, 15 - sx * x, z - 27])}],
      ['The lower, horizontal part of the palatine bone', '顎骨下方的水平部分'],
      ['The flat plate that forms the back part of the hard palate, behind the palatine process of the maxilla; the two plates meet in the midline and end behind in the posterior nasal spine', '構成硬顎後部的扁平骨板，位於上頜骨顎突後方；兩側水平板在正中相接，後端形成後鼻棘'],
      ['The soft palate (palatine aponeurosis) is attached to its back edge; the greater palatine foramen lies at its outer corner', '軟顎（顎腱膜）附著於其後緣；顎大孔位於其外側角']);
    mark(...sided(S, 'perpendicular plate of palatine bone', '顎骨垂直板'), () => [{bone: PAL, geometry: pal(([x, y, z]) => [y - 1559, 1582 - y, z - 16, 42 - z])}],   // between the sphenoidal process behind and the maxillary process in front
      ['The upright part of the palatine bone, in the side wall of the nasal cavity', '顎骨直立的部分，位於鼻腔外側壁'],
      ['The thin vertical plate that rises from the outer edge of the horizontal plate and forms the back part of the side wall of the nasal cavity', '由水平板外緣向上升起的薄垂直骨板，構成鼻腔外側壁後部'],
      ['Its inner surface carries ridges for the inferior and middle nasal conchae; the greater palatine canal runs down between it and the maxilla', '其內面有附著下鼻甲與中鼻甲的骨嵴；顎大管在它與上頜骨之間下行']);
    mark(...sided(S, 'pyramidal process of palatine bone', '顎骨錐突'), () => [{bone: PAL, geometry: pal(([x, y, z]) => [1557 - y, sx * x - 17])}],
      ['At the back and outer corner of the palatine bone, where the horizontal and perpendicular plates meet', '顎骨後外側角，水平板與垂直板相接處'],
      ['The small pyramid-shaped projection that runs backward and outward and fits into the notch between the two plates of the pterygoid process', '向後外突出、嵌入翼突內外板之間切跡的小錐形突起'],
      ['Part of the medial pterygoid muscle arises from it; the lesser palatine foramina open on it', '部分內翼肌起於其上；顎小孔開口於其上']);
    mark(...sided(S, 'orbital process of palatine bone', '顎骨眼眶突'), () => [{bone: PAL, geometry: pal(([x, y, z]) => [y - 1583, z - 17])}],
      ['At the top of the perpendicular plate of the palatine bone, in front', '顎骨垂直板上端前方'],
      ['The small process at the top of the palatine bone that reaches the back of the floor of the orbit', '顎骨上端的小突起，到達眼眶底部後方'],
      ['It forms a small part of the floor of the orbit; with the sphenoidal process behind it, it borders the sphenopalatine notch (foramen)', '構成眼眶底部的一小部分；與後方的蝶突共同圍成蝶顎切跡（孔）']);
    mark(...sided(S, 'palatine process of maxilla', '上頜骨顎突'), () => [{bone: MB, geometry: where(MB, ([x, y, z]) => y <= 1558 && sx * x <= 14 && z >= 40 && z <= 68, ([x, y, z]) => y <= 1561 && sx * x <= 17 && z >= 37 && z <= 71, {off: .0003})}],
      ['The horizontal shelf of the maxilla', '上頜骨的水平骨板'],
      ['The thick horizontal shelf that runs inward from the inner side of the maxilla and forms the front three quarters of the hard palate and of the floor of the nasal cavity', '由上頜骨內側向內延伸的厚水平骨板，構成硬顎與鼻腔底部的前四分之三'],
      ['The two processes meet in the midline; the incisive canal opens between them in front, and the horizontal plate of the palatine bone joins it behind', '兩側顎突在正中相接；前方兩側之間有門齒管開口，後方與顎骨水平板相接']);
    // processes of the zygomatic bone and the processes of the neighbouring bones that meet it
    mark(...sided(S, 'frontal process of zygomatic bone', '顴骨額突'), () => [{bone: ZB, geometry: where(ZB, ([x, y, z]) => y >= 1594, ([x, y, z]) => y >= 1590, {off: .0003})}],
      ['The upper part of the zygomatic bone', '顴骨上部'],
      ['The thick process that rises from the zygomatic bone to meet the zygomatic process of the frontal bone, forming the outer edge of the orbit', '由顴骨向上升起、與額骨顴突相接的厚突起，構成眼眶外側緣'],
      ['The temporal fascia is attached to its back edge; the zygomatico-orbital foramen lies on its orbital surface', '顳筋膜附著於其後緣；顴眶孔位於其眶面']);
    mark(...sided(S, 'temporal process of zygomatic bone', '顴骨顳突'), () => [{bone: ZB, geometry: where(ZB, ([x, y, z]) => z <= 33, ([x, y, z]) => z <= 36, {off: .0003})}],
      ['The back part of the zygomatic bone', '顴骨後部'],
      ['The process that runs backward from the zygomatic bone to meet the zygomatic process of the temporal bone, forming the front half of the zygomatic arch', '由顴骨向後延伸、與顳骨顴突相接的突起，構成顴弓前半'],
      ['The masseter arises from its lower border', '咬肌起於其下緣']);
    mark(...sided(S, 'maxillary process of zygomatic bone', '顴骨上頜突'), () => [{bone: ZB, geometry: contact(ZB, [MB], 3, ([x, y]) => y < 1590)}],
      ['The lower inner part of the zygomatic bone', '顴骨下內側部'],
      ['The rough part of the zygomatic bone that joins the zygomatic process of the maxilla', '顴骨與上頜骨顴突相接的粗糙部分'],
      ['It forms part of the lower edge of the orbit; the zygomaticus minor arises near it', '構成眼眶下緣的一部分；顴小肌起於其附近']);
    mark(...sided(S, 'zygomatic process of frontal bone', '額骨顴突'), () => [{bone: FR, geometry: contact(FR, [ZB], 6, ([x]) => sx * x >= 33)}],
      ['At the outer end of the supraorbital margin of the frontal bone', '額骨眶上緣外側端'],
      ['The strong process at the outer end of the supraorbital margin that runs down to meet the frontal process of the zygomatic bone', '位於眶上緣外側端、向下與顴骨額突相接的粗壯突起'],
      ['The temporal line starts from it; the lacrimal gland lies in the fossa just behind it inside the orbit', '顳線由此起始；淚腺位於其後方眶內的淚腺窩']);
    mark(...sided(S, 'zygomatic process of maxilla', '上頜骨顴突'), () => [{bone: MB, geometry: contact(MB, [ZB], 6, ([x]) => sx * x >= 30)}],
      ['On the outer side of the maxilla', '上頜骨外側'],
      ['The rough projection on the outer side of the maxilla that joins the zygomatic bone', '上頜骨外側與顴骨相接的粗糙突起'],
      ['It separates the front surface of the maxilla from its back (infratemporal) surface; a ridge runs down from it to the first molar', '分開上頜骨前面與後面（顳下面）；由此向下有一骨嵴延伸到第一臼齒']);
  }


  return out;
}
