// Two extrinsic muscles of the tongue that neither BodyParts3D nor the Z-Anatomy exports contain, built as schematic muscles, and the styloid process marked on the temporal bone:
//   styloid process   the slender spike on the underside of the temporal bone; in this atlas it is the lowest part of the bone, about 16 mm long, its tip where the stylohyoid
//                     ligament starts. Marked on the bone surface (kind 'landmark', lifted 0.4 mm), from its base to its tip, so it can be searched, picked and quizzed.
//   styloglossus      from the front of the styloid process near its tip, forward, down and medially to the side of the tongue, where it runs forward along the side
//                     of the tongue above hyoglossus.
//   palatoglossus     from the underside of the soft palate, down and outward in front of the palatine tonsil (it raises the palatoglossal arch), to the side of the root of the tongue.
// Each muscle is a closed flattened tube with its own width and thickness along a smooth path (a fusiform belly, perineal-muscles.mjs), its path measured on the atlas meshes
// (the styloid tip, the side of the tongue, the back edge of the hard palate, the front of the palatine tonsil), and it is moved out of the structures it lies against.
// Positions were checked against public sources (Gray's Anatomy 1918, OpenStax) for position only; the final check is the user's.
import {sub, add, mul, unit, len, lerp} from '../lib/paokao-util.mjs';
import {belly, clearOf} from './perineal-muscles.mjs';

const MM = .001;
const SIDES = [{w: 'Right', zh: '右', sx: -1}, {w: 'Left', zh: '左', sx: 1}];
/** Box (m, right side; x is mirrored for the left) that holds the styloid process and nothing else of the temporal bone below its base. */
export const STYLOID = {x: [.030, .050], z: [-.025, 0], length: .0155, r: .0026};
/** Palatoglossus: how far (m) in front of the palatine tonsil the arch runs, and the height of its upper end (the oral surface of the soft palate). */
export const ARCH = {ahead: .0020, topY: 1.5505, topX: .0065};

const CARD = {
  styloid: {
    origin: ['On the temporal bone', '顳骨'],
    course: ['Slender pointed process that projects downward, forward and medially from the underside of the temporal bone, in front of the stylomastoid foramen; it is usually about 2.5 cm long', '由顳骨下面、莖乳突孔前方向下、向前並向內伸出的細長尖突，一般長約 2.5 公分'],
    supply: ['Gives attachment to styloglossus, stylohyoid and stylopharyngeus and to the stylohyoid and stylomandibular ligaments', '是莖突舌肌、莖突舌骨肌、莖突咽肌及莖突舌骨韌帶、莖突下頜韌帶的附著處'],
  },
  styloglossus: {
    origin: ['Front of the styloid process near its tip, and the stylomandibular ligament', '莖突近尖端的前面，以及莖突下頜韌帶'],
    insertion: ['Side of the tongue: one part runs forward along the side towards the tip, the other spreads into the underside and mixes with hyoglossus', '舌的側面：一部分沿舌側向前到舌尖，另一部分散入舌下面並與舌骨舌肌交織'],
    nerve: ['Hypoglossal nerve', '舌下神經'],
    action: ['Pulls the tongue up and back, as when the food is pushed back for swallowing', '把舌向上、向後拉，例如吞嚥時把食物推向後方'],
  },
  palatoglossus: {
    origin: ['Oral surface of the palatine aponeurosis of the soft palate', '軟顎的顎腱膜口腔面'],
    insertion: ['Side and back of the tongue, mixing with the transverse fibres and with styloglossus', '舌的側面與後部，與舌橫肌及莖突舌肌交織'],
    nerve: ['Vagus nerve through the pharyngeal plexus', '迷走神經，經咽神經叢'],
    action: ['Raises the back of the tongue and brings the two palatoglossal arches together, closing the opening between the mouth and the oropharynx', '上提舌後部並使兩側顎舌弓靠攏，關閉口腔與口咽之間的通道'],
  },
};

export default function headneckTongueMuscles(U, built) {
  const out = [], X = (S, v) => [S.sx * Math.abs(v[0]), v[1], v[2]];
  const pts = name => { const P = U.mesh(name).positions, o = []; for (let i = 0; i < P.length; i += 3) o.push([P[i], P[i + 1], P[i + 2]]); return o; };
  const geomOf = name => { const s = built.find(x => x.name === name); if (!s?.geometry?.length) throw new Error(`headneck-tongue-muscles: ${name} is not built yet`); return s.geometry[0]; };
  const cover = name => { const m = U.mesh(name); return {positions: m.positions, indices: m.indices}; };
  for (const S of SIDES) {
    const tb = `${S.w} temporal bone`, inSide = x => S.sx * x > STYLOID.x[0] && S.sx * x < STYLOID.x[1];
    // ---- styloid process: tip = lowest vertex of the temporal bone in the box; base = centre of the bone STYLOID.length above it
    const near = pts(tb).filter(p => inSide(p[0]) && p[2] > STYLOID.z[0] && p[2] < STYLOID.z[1]);
    const tip = near.reduce((a, p) => p[1] < a[1] ? p : a);
    const ring = near.filter(p => Math.abs(p[1] - (tip[1] + STYLOID.length)) < .001 && len(sub([p[0], 0, p[2]], [tip[0], 0, tip[2]])) < .008);
    const base = ring.length ? mul(ring.reduce((a, p) => add(a, p), [0, 0, 0]), 1 / ring.length) : add(tip, [0, STYLOID.length, 0]);
    const axis = [base, lerp(base, tip, .5), tip].map(p => U.onSurface(tb, p, 0));
    const onRod = U.nearPolyline(axis, STYLOID.r), patch = U.patchWhere(tb, tr => onRod(tr) && tr.mid[1] < base[1] - .0010, .0004, U.nearPolyline(axis, STYLOID.r + .004), .0008);
    if (!patch.indices.length) throw new Error(`headneck-tongue-muscles: empty styloid patch on ${tb}`);
    out.push({name: `${S.w} styloid process`, zh: `${S.zh}莖突`, system: 'skeletal', kind: 'landmark', parent: tb, geometry: [patch],
      card: {origin: CARD.styloid.origin, course: CARD.styloid.course, supply: CARD.styloid.supply}, refs: []});

    // ---- styloglossus: from the front of the styloid near the tip to the side of the tongue above hyoglossus, then forward along it
    const tongue = pts('Tongue').filter(p => S.sx * p[0] > 0);
    const side = z => { const s = tongue.filter(p => Math.abs(p[2] - z) < .0025); const lat = s.reduce((a, p) => S.sx * p[0] > S.sx * a[0] ? p : a); const top = Math.max(...s.map(p => p[1])); return {x: lat[0], top}; };
    const onSide = (z, below) => { const s = side(z); return [s.x + S.sx * .0012, s.top - below, z]; };
    const origin = add(lerp(tip, base, .2), [0, 0, .0025]);   // the front surface of the process, a fifth of the way up from the tip
    // along the lateral border of the tongue: it meets the side near the root and then runs forward, nearly level (no dip before it turns forward)
    const t20 = onSide(.020, .004), t30 = onSide(.030, .009), t40 = onSide(.040, .009), t48 = onSide(.048, .009);
    const mid = lerp(origin, t20, .5); mid[0] = lerp(origin, t20, .5)[0] + S.sx * .002;
    const sg = belly([origin, mid, t20, t30, t40, t48], [.0010, .0026, .0030, .0028, .0022, .0008], [.0008, .0017, .0018, .0016, .0012, .0005], {ref: [S.sx * .6, 1, 0]});
    clearOf(sg, ['Tongue', `${S.w} hyoglossus`, `${S.w} stylohyoid`, `${S.w} stylopharyngeus`, `${S.w} superior pharyngeal constrictor`, tb].filter(n => U.has(n)).map(cover));
    out.push({name: `${S.w} styloglossus`, zh: `${S.zh}莖突舌肌`, system: 'muscular', kind: 'muscle', geometry: [sg], card: CARD.styloglossus, refs: []});

    // ---- palatoglossus: in front of the palatine tonsil, from the soft palate down to the side of the root of the tongue
    const ton = geomOf(`${S.w} palatine tonsil`).positions; let front = -1, tc = [0, 0, 0], n = 0, inner = 1;
    for (let i = 0; i < ton.length; i += 3) { front = Math.max(front, ton[i + 2]); inner = Math.min(inner, S.sx * ton[i]); tc = add(tc, [ton[i], ton[i + 1], ton[i + 2]]); n++; }
    tc = mul(tc, 1 / n); tc[0] = S.sx * inner;   // the arch stands at the inner (medial) face of the tonsil, the fold projecting into the oropharynx
    const zA = front + ARCH.ahead;
    const low = onSide(zA + .004, .007);
    const top = [S.sx * ARCH.topX, ARCH.topY, zA];
    const pg = belly([top, [S.sx * (ARCH.topX + .004), ARCH.topY - .002, zA], [tc[0], tc[1] + .002, zA + .0005], [lerp(tc, low, .5)[0], lerp(tc, low, .5)[1], zA + .002], low],
      [.0008, .0020, .0024, .0020, .0008], [.0006, .0012, .0013, .0011, .0005], {ref: [0, 0, 1]});
    clearOf(pg, ['Tongue', `${S.w} palatine tonsil`].map(nm => nm === 'Tongue' ? cover(nm) : geomOf(nm)));
    out.push({name: `${S.w} palatoglossus`, zh: `${S.zh}顎舌肌`, system: 'muscular', kind: 'muscle', geometry: [pg], card: CARD.palatoglossus, refs: []});
  }
  return out;
}
