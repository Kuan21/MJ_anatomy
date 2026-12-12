// Bony surface marks of the skull and neck bones (2026-12 batch): the cranial sutures, the craniometric points, the sella region and other features that the exam list names and that were
// only cards until now. Like head-bone-landmarks.mjs, every mark is a thin patch lifted 0.4 mm off the bone it belongs to (coloured on the bone, no floating models), so it can be searched,
// picked and quizzed, and rides the skull with the head rig. Returned separately (headBoneSurface) and built after every other structure, so earlier ids stay as they are.
//
// How the positions were found (BodyParts3D skull, millimetres; x is the patient's left, y up, z forward):
//   - sutures: the band of each bone that lies within about a millimetre of the neighbouring bone (the mesh shows the suture as the line where two bones meet);
//   - points (bregma, lambda, pterion, asterion ...): the meeting place of those suture bands, or the extreme point of the bone, found from the mesh;
//   - the rest from the textbook relation to those measured places; each is approximate to a few millimetres and checked on the 3D model.
// scripts/check-schematic-models.mjs checks that each patch lies on its bone.
import {sub, add, mul, len} from '../lib/paokao-util.mjs';

const SIDES = [{w: 'Right', zh: '右', sx: -1}, {w: 'Left', zh: '左', sx: 1}];
const MM = .001, P = (x, y, z) => [x * MM, y * MM, z * MM], m = v => v * 1000;

export default function headBoneSurface(U) {
  const out = [];
  /** One structure: a patch (or several, one per bone) with its bilingual card; the first part carries the structure, the others are siblings (same name, same card, own bone). */
  const mark = (name, zh, parts, [bonePhrase, boneZh], [descEn, descZh], [relEn, relZh]) => {
    const live = parts.filter(p => p.geometry.indices.length);
    if (!live.length) throw new Error(`head-bone surface ${name}: empty patch`);
    live.forEach((p, i) => {
      const geometry = largest(p.geometry);
      out.push({name, zh, system: 'skeletal', kind: 'landmark', parent: p.bone, geometry: [geometry], cap: geometry.indices.length / 3 > 3000 ? 1500 : undefined, ...(i ? {sibling: true} : {}),
        card: {origin: [bonePhrase, boneZh], course: [descEn, descZh], supply: [relEn, relZh]}, refs: []});
    });
  };
  const sided = (S, en, zh) => [`${S.w} ${en}`, `${S.zh}${zh}`];
  /** Disc of surface around a point (the point is moved onto the bone first when it is not on it). */
  const disc = (b, c, r) => U.surfacePatch(b, U.onSurface(b, c, 0), r, .0004);
  /** Surface within r of a polyline (a canal axis, a ridge, a line). */
  const along = (b, pts, r, off = .0004) => U.patchWhere(b, U.nearPolyline(pts, r), off, U.nearPolyline(pts, r + .004), Math.max(.0007, r / 5));
  /** Surface where a predicate on the centre of the triangle (millimetres) holds, with a refined outline. */
  const where = (b, keep, near, {off = .0004, face} = {}) => U.patchWhere(b, tr => keep(tr.mid.map(m)) && (!face || face(tr.n)), off, p => near(p.map(m)), .0012);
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
  mark('Sella turcica', '蝶鞍', [{bone: SPH, geometry: where(SPH, ([x, y, z]) => Math.abs(x) <= 9 && z >= -6.5 && z <= 14.5 && y >= 1597, ([x, y, z]) => Math.abs(x) <= 11 && z >= -9 && z <= 17 && y >= 1593)}], ['On the upper surface of the body of the sphenoid bone', '蝶骨體上面'],
    ['The saddle-shaped hollow in the middle of the body of the sphenoid bone: the tubercle in front, the hypophysial fossa in the middle and the dorsum behind', '蝶骨體上面中央的馬鞍形凹陷：前方為鞍結節、中央為垂體窩、後方為鞍背'],
    ['It holds the pituitary gland; the sphenoid sinus lies below it and the cavernous sinus and the internal carotid artery beside it', '容納腦下垂體；其下方為蝶竇，兩側為海綿竇與頸內動脈']);
  mark('Hypophysial fossa', '垂體窩', [{bone: SPH, geometry: where(SPH, ([x, y, z]) => Math.abs(x) <= 8 && z >= -.5 && z <= 10.5 && y >= 1597, ([x, y, z]) => Math.abs(x) <= 10 && z >= -3 && z <= 13 && y >= 1593, {off: .0007})}], ['In the middle of the sella turcica', '蝶鞍中央'],
    ['The deepest part of the sella turcica, the hollow between the tubercle in front and the dorsum behind', '蝶鞍最深的部分，位於前方鞍結節與後方鞍背之間的凹陷'],
    ['Holds the pituitary gland, which is wrapped in dura mater and joined to the hypothalamus by the pituitary stalk', '容納腦下垂體；垂體外包硬腦膜，並以垂體柄連到下視丘']);
  mark('Dorsum sellae', '鞍背', [{bone: SPH, geometry: where(SPH, ([x, y, z]) => Math.abs(x) <= 9 && z >= -6.5 && z <= -.5 && y >= 1597, ([x, y, z]) => Math.abs(x) <= 11 && z >= -9 && z <= 2 && y >= 1593, {off: .0007})}], ['At the back of the sella turcica', '蝶鞍後方'],
    ['The square plate of bone that rises behind the hypophysial fossa and forms the back wall of the sella turcica; its upper corners are the posterior clinoid processes', '在垂體窩後方升起的方形骨板，構成蝶鞍後壁；上方兩個角即後床突'],
    ['The tentorium cerebelli attaches to the posterior clinoid processes; the clivus slopes down from the back of the dorsum', '小腦幕附著於後床突；斜坡由鞍背後面向下延伸']);
  mark('Tuberculum sellae', '鞍結節', [{bone: SPH, geometry: where(SPH, ([x, y, z]) => Math.abs(x) <= 6.5 && z >= 10.5 && z <= 14.5 && y >= 1603, ([x, y, z]) => Math.abs(x) <= 8.5 && z >= 8.5 && z <= 16.5 && y >= 1600, {off: .0007})}], ['At the front of the sella turcica', '蝶鞍前方'],
    ['The low rounded ridge in the midline at the front edge of the hypophysial fossa, between the two optic canals', '垂體窩前緣正中線上低矮的圓形隆起，位於兩側視神經管之間'],
    ['The optic chiasm lies just above and behind it, in the chiasmatic groove; a tumour here can press on the chiasm', '視交叉位於其後上方的視叉溝處；此處腫瘤可壓迫視交叉']);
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

  return out;
}
