// Spaces of the head (schematic, 2026-12 batch): the orbit, the anterior and middle cranial fossae, the temporal fossa, the infratemporal fossa, the pterygopalatine fossa, and the superior, middle and
// inferior nasal meatuses with the semilunar hiatus.
// (They are stored with kind 'sheath': the viewer draws a 'space' never, and a 'sheath' as a translucent body while it is picked, which is what these solids are for.)
// Each space is a translucent, closed, rounded solid that lies against the bony walls that bound it (nothing is moved); it is found from the skull meshes themselves, so it follows the skull:
//   - orbit, infratemporal fossa, pterygopalatine fossa: rays from a point inside the space to the bones around it; the solid is the star-shaped body up to the first bone hit (0.3–0.6 mm clear of it),
//     and where a ray meets no bone (the opening of the orbit, the open side of the infratemporal fossa) the body ends at a plane or distance given for that space (the orbit: the plane of the orbital rim, and not wider than about 21 mm from its axis);
//   - cranial fossae: the inner surface of the skull base is read as a height field (rays down from inside the cranial cavity); a fossa is the part of it that lies between the borders named below,
//     lifted 20-24 mm above the floor (and kept below the vault);
//   - nasal meatuses and semilunar hiatus: a loft of small star-shaped slices (rays in the cross-section plane) along the nasal cavity, from a centre line measured under and beside the conchae; the slice stops at the
//     bone where there is one (lateral wall, conchae, floor) and at 2-3 mm where the channel is open towards the septum;
//   - temporal fossa: the side of the skull (temporal squama, parietal, frontal, greater wing of the sphenoid, zygomatic bone) between the temporal line above and the zygomatic arch below, as a dome that rises
//     from the bone (its inner face 4 mm inside the bone, hidden) to about 18 mm; a layer parallel to the bone would coincide with the temporalis and frontalis surfaces (z-fighting, scripts/check-stability.mjs).
// The outlines are smoothed (Taubin) so the solids are continuous; the positions were measured on the BodyParts3D skull (metres; x is the patient's left, y up, z forward) and checked on the 3D model;
// they are approximate to a few millimetres. scripts/check-schematic-models.mjs and the stability checks run on them like on the other schematic spaces.
import {sub, add, mul, len, merge} from '../lib/paokao-util.mjs';
import {weld, graphOf, dijkstra, vertexNormals, simplify} from '../lib/organ-mesh.mjs';
import {smoothLabels} from '../lib/organ-parts.mjs';
import {patchBody, spaceBody} from '../lib/organ-space.mjs';

const SIDES = [{w: 'Right', zh: '右', l: 'right', sx: -1}, {w: 'Left', zh: '左', l: 'left', sx: 1}];

/** Taubin smoothing (lambda, mu) of a closed mesh: rounds steps and spikes without shrinking the solid. */
export function taubin(m, iters = 6, lambda = .5, mu = -.53) {
  const w = weld(m.positions, m.indices, 1e-6), adj = graphOf(w.positions, w.indices), P = Float32Array.from(w.positions), n = P.length / 3;
  const step = k => { const nx = Float32Array.from(P); for (let v = 0; v < n; v++) { const nb = [...adj[v].keys()]; if (!nb.length) continue; let sx = 0, sy = 0, sz = 0; for (const u of nb) { sx += P[u * 3]; sy += P[u * 3 + 1]; sz += P[u * 3 + 2]; }
      nx[v * 3] += k * (sx / nb.length - P[v * 3]); nx[v * 3 + 1] += k * (sy / nb.length - P[v * 3 + 1]); nx[v * 3 + 2] += k * (sz / nb.length - P[v * 3 + 2]); } P.set(nx); };
  for (let i = 0; i < iters; i++) { step(lambda); step(mu); }
  return {positions: P, indices: w.indices};
}

/** Consistent outward winding of a closed mesh (the patches and lofts above mix windings): orientation is propagated over shared edges, then the whole mesh is flipped when its volume is negative. */
export function orient(m) {
  const w = weld(m.positions, m.indices, 1e-7), I = Array.from(w.indices), nt = I.length / 3, P = w.positions, edge = new Map();
  for (let t = 0; t < nt; t++) for (let k = 0; k < 3; k++) { const a = I[t * 3 + k], b = I[t * 3 + (k + 1) % 3], key = a < b ? a * 4294967296 + b : b * 4294967296 + a; (edge.get(key) ?? edge.set(key, []).get(key)).push(t); }
  const seen = new Uint8Array(nt), out = [];
  for (let s0 = 0; s0 < nt; s0++) { if (seen[s0]) continue; seen[s0] = 1; const comp = [s0], stack = [s0];
    while (stack.length) { const t = stack.pop(); for (let k = 0; k < 3; k++) { const a = I[t * 3 + k], b = I[t * 3 + (k + 1) % 3], key = a < b ? a * 4294967296 + b : b * 4294967296 + a;
        for (const u of edge.get(key)) { if (u === t || seen[u]) continue; seen[u] = 1;
          // a consistently wound neighbour traverses the shared edge in the opposite direction (b -> a)
          let fwd = false; for (let j = 0; j < 3; j++) if (I[u * 3 + j] === a && I[u * 3 + (j + 1) % 3] === b) fwd = true;
          if (fwd) { const x = I[u * 3 + 1]; I[u * 3 + 1] = I[u * 3 + 2]; I[u * 3 + 2] = x; }
          comp.push(u); stack.push(u); } } }
    let vol = 0; for (const t of comp) { const a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3; vol += P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) - P[a + 1] * (P[b] * P[c + 2] - P[b + 2] * P[c]) + P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c]); }
    for (const t of comp) { if (vol < 0) { const x = I[t * 3 + 1]; I[t * 3 + 1] = I[t * 3 + 2]; I[t * 3 + 2] = x; } out.push(I[t * 3], I[t * 3 + 1], I[t * 3 + 2]); } }
  return {positions: w.positions, indices: Uint32Array.from(out)};
}

/** Star-shaped body round a centre point: first bone hit along each ray (minus `inset`), or `cap(dir)` metres when none is hit within `rmax`. */
export function cavity(U, bones, c, {rmax = .05, inset = .0006, cap = () => .01, nu = 26, nv = 52, smooth = 2} = {}) {
  const D = [], R = [], rows = []; let k = 0;
  for (let i = 0; i <= nu; i++) { const th = Math.PI * i / nu, cnt = i === 0 || i === nu ? 1 : nv; rows.push([k, cnt]); k += cnt; for (let j = 0; j < cnt; j++) { const ph = 2 * Math.PI * j / nv; D.push([Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)]); } }
  for (const d of D) { let best = Infinity; for (const b of bones) { const h = U.rayHit(b, c, d); if (h) { const t = len(sub(h.point, c)); if (t < best) best = t; } }
    R.push(Number.isFinite(best) && best <= rmax ? Math.max(.001, best - inset) : Math.min(rmax, cap(d))); }
  const at = (i, j) => { const [o, cnt] = rows[i]; return o + (cnt === 1 ? 0 : ((j % cnt) + cnt) % cnt); };
  for (let p = 0; p < smooth; p++) { const nx = R.slice(); for (let i = 1; i < nu; i++) for (let j = 0; j < nv; j++) { const a = at(i, j); nx[a] = (R[a] * 2 + R[at(i - 1, j)] + R[at(i + 1, j)] + R[at(i, j - 1)] + R[at(i, j + 1)]) / 6; } R.splice(0, R.length, ...nx); }
  const pos = D.map((d, n) => add(c, mul(d, R[n]))), idx = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = at(i, j), b = at(i, j + 1), a2 = at(i + 1, j), b2 = at(i + 1, j + 1); if (i === 0) idx.push(a, a2, b2); else if (i === nu - 1) idx.push(a, a2, b); else idx.push(a, a2, b, b, a2, b2); }
  return {positions: Float32Array.from(pos.flat()), indices: Uint32Array.from(idx)};
}

/** The surface of some bones that passes `keepFn(point, normal)`, thickened outwards (along the surface normal) by `thick` metres, with a soft edge. */
export function surfaceBody(U, bones, keepFn, thick, round = .006, lift = -.0004, wave = 0) {
  const parts = [];
  for (const b of bones) {
    const m0 = U.mesh(b), W = weld(m0.positions, m0.indices, 1e-6), m = simplify(W.positions, W.indices, .5, .004), adj = graphOf(m.positions, m.indices), N = vertexNormals(m.positions, m.indices), n = m.positions.length / 3;
    const keep = new Uint8Array(n), th = new Float32Array(n), dirs = [];
    for (let v = 0; v < n; v++) { const p = [m.positions[v * 3], m.positions[v * 3 + 1], m.positions[v * 3 + 2]], nr = [N[v * 3], N[v * 3 + 1], N[v * 3 + 2]]; dirs.push(nr); if (keepFn(p, nr)) { keep[v] = 1; th[v] = thick + wave * Math.sin(p[1] * 260 + p[2] * 190) * Math.cos(p[2] * 230 - p[1] * 120); } }
    smoothLabels(adj, keep, 4);
    if (keep.some(Boolean)) parts.push(patchBody(m, adj, keep, th, dirs, dijkstra, {round, lift}));
  }
  return merge(parts);
}

/** Loft of 2-D star slices (rays in the x-y plane) along z: a channel along the nasal cavity. `centre(z)` is [x, y]; `cap` is the radius where a ray meets no bone. */
export function loft(U, bones, zs, centre, {cap = .003, rmax = .008, inset = .0003, M = 24} = {}) {
  const pos = [], rings = [], idx = [];
  for (const z of zs) { const [cx, cy] = centre(z), ring = [];
    for (let j = 0; j < M; j++) { const th = 2 * Math.PI * j / M, d = [Math.cos(th), Math.sin(th), 0]; let best = Infinity; for (const b of bones) { const h = U.rayHit(b, [cx, cy, z], d); if (h) { const t = len(sub(h.point, [cx, cy, z])); if (t < best) best = t; } }
      ring.push(Number.isFinite(best) && best <= rmax ? Math.max(.0008, best - inset) : cap); }
    rings.push({cx, cy, z, ring}); }
  for (let p = 0; p < 2; p++) { const old = rings.map(r => r.ring.slice()); rings.forEach((r, k) => { r.ring = r.ring.map((v, j) => (old[k][j] * 2 + old[k][(j + 1) % M] + old[k][(j + M - 1) % M] + (old[k - 1]?.[j] ?? old[k][j]) + (old[k + 1]?.[j] ?? old[k][j])) / 6); }); }
  rings.forEach((r, k) => { const s = k === 0 || k === rings.length - 1 ? .35 : 1; r.ring.forEach((v, j) => { const th = 2 * Math.PI * j / M; pos.push(r.cx + Math.cos(th) * v * s, r.cy + Math.sin(th) * v * s, r.z); }); });
  for (let k = 0; k + 1 < rings.length; k++) for (let j = 0; j < M; j++) { const a = k * M + j, b = k * M + (j + 1) % M, c = (k + 1) * M + j, d = (k + 1) * M + (j + 1) % M; idx.push(a, c, b, b, c, d); }
  for (const [k, flip] of [[0, true], [rings.length - 1, false]]) { const ci = pos.length / 3; pos.push(rings[k].cx, rings[k].cy, rings[k].z); for (let j = 0; j < M; j++) { const a = k * M + j, b = k * M + (j + 1) % M; if (flip) idx.push(ci, b, a); else idx.push(ci, a, b); } }
  return {positions: Float32Array.from(pos), indices: Uint32Array.from(idx)};
}
const zrange = (a, b, n) => Array.from({length: n}, (_, i) => a + (b - a) * i / (n - 1));

const card = (origin, course, supply) => ({origin, course, supply});

export default function headSpaces(U) {
  const out = [];
  const space = (name, zh, geometry, c) => out.push({name, zh, system: 'connective', kind: 'sheath', cap: 1e9, geometry: [orient(geometry)], card: c, refs: []});   // cap: no simplification, the solids are already smooth and a coarse copy would no longer lie against the bone
  const bonesOf = (S, names) => names.map(n => n.startsWith('*') ? `${S.w} ${n.slice(1)}` : n);

  // ---- orbit (both sides): the bony pyramid that holds the eyeball. Rays from the middle of the orbit; the opening is closed by the plane of the orbital rim (z = 0.080).
  for (const S of SIDES) {
    const bones = bonesOf(S, ['Frontal bone', 'Sphenoid bone', 'Ethmoid', '*maxilla', '*zygomatic bone', '*lacrimal bone', '*palatine bone', '*nasal bone']);
    const c = [S.sx * .032, 1.605, .045], zRim = .080;
    const g = taubin(cavity(U, bones, c, {rmax: .06, cap: d => d[2] > .05 ? Math.min(.06, (zRim - c[2]) / d[2], .021 / Math.max(.05, Math.hypot(d[0], d[1]))) : .012}), 8);
    space(`${S.w} orbit`, `${S.zh}眼眶`, g, card(
      ['A pyramid-shaped bony cavity on each side of the nasal root, formed by the frontal bone (roof), the maxilla, zygomatic and palatine bones (floor), the zygomatic bone and the greater wing of the sphenoid (lateral wall), and the ethmoid, lacrimal and maxilla (medial wall); the lesser wing of the sphenoid closes the apex', '位在鼻根兩側的錐形骨腔：頂為額骨，底為上頜骨、顴骨與顎骨，外側壁為顴骨與蝶骨大翼，內側壁為篩骨、淚骨與上頜骨，尖端由蝶骨小翼封住'],
      ['Its base opens forwards at the orbital margin and its apex lies at the optic canal; the optic canal, the superior orbital fissure and the inferior orbital fissure connect it with the cranial cavity, the cavernous sinus, the pterygopalatine and infratemporal fossae. Drawn here as a schematic solid that stops at the plane of the orbital margin', '底朝前，開口於眶緣；尖端在視神經管；視神經管、上眶裂與下眶裂把它與顱腔、海綿竇、翼顎窩及顳下窩相通。這裡畫成止於眶緣平面的示意立體'],
      ['It holds the eyeball, the extraocular muscles, the optic nerve, the ophthalmic artery and its branches, the nerves of the eye muscles, the lacrimal gland and orbital fat; fractures of its thin floor and medial wall can trap muscles or let orbital fat sink into the sinuses', '容納眼球、眼外肌、視神經、眼動脈及其分支、支配眼外肌的神經、淚腺與眶脂肪；眶底與內側壁很薄，骨折時可能夾住肌肉或使眶脂肪陷入副鼻竇']));
  }

  // ---- cranial fossae from the height field of the skull base (rays down from the middle of the cranial cavity at y = 1.64)
  {
    const bones = ['Frontal bone', 'Sphenoid bone', 'Ethmoid', 'Right temporal bone', 'Left temporal bone', 'Occipital bone', 'Right parietal bone', 'Left parietal bone'];
    const hit = (o, d) => { let best = null; for (const b of bones) { const h = U.rayHit(b, o, d); if (h) { const t = len(sub(h.point, o)); if (!best || t < best.t) best = {t, p: h.point}; } } return best; };
    const sp = {x0: -.07, y0: -.075, h: .0015, nx: 94, ny: 111}, N = sp.nx * sp.ny, Y0 = 1.64;
    const wallZ = x => { const h = hit([x, Y0, .03], [0, 0, 1]); return h ? h.p[2] : -1; }, wallX = z => { const a = hit([0, Y0, z], [1, 0, 0]), b = hit([0, Y0, z], [-1, 0, 0]); return [b ? b.p[0] : 1, a ? a.p[0] : -1]; };
    const zmax = Array.from({length: sp.nx}, (_, i) => wallZ(sp.x0 + i * sp.h)), xr = Array.from({length: sp.ny}, (_, j) => wallX(sp.y0 + j * sp.h));
    const floor = new Float32Array(N).fill(NaN), vault = new Float32Array(N).fill(NaN);
    for (let j = 0; j < sp.ny; j++) for (let i = 0; i < sp.nx; i++) {
      const x = sp.x0 + i * sp.h, z = sp.y0 + j * sp.h; if (!(z < zmax[i] - .0015 && x > xr[j][0] + .0015 && x < xr[j][1] - .0015)) continue;
      const o = [x, Y0, z], dn = hit(o, [0, -1, 0]), up = hit(o, [0, 1, 0]); if (dn && up && dn.t < .1) { floor[j * sp.nx + i] = dn.p[1]; vault[j * sp.nx + i] = up.p[1]; }
    }
    // borders: the anterior fossa ends at the sphenoid ridge (z = 0.024), the middle fossa between that ridge and the petrous ridge (z = -0.012) and lateral to the sella (|x| > 0.011)
    const cls = (x, z, y) => { if (!(y > 1.55 && y < 1.668)) return 0; if (z > .024) return 1; if (z > -.012 && Math.abs(x) > .011) return x < 0 ? 2 : 3; return 0; };
    const make = (id, up) => { const front = new Float32Array(N).fill(NaN), back = new Float32Array(N).fill(NaN);
      for (let j = 0; j < sp.ny; j++) for (let i = 0; i < sp.nx; i++) { const c = j * sp.nx + i, x = sp.x0 + i * sp.h, z = sp.y0 + j * sp.h; if (cls(x, z, floor[c]) === id) { back[c] = floor[c] + .0006; front[c] = Math.min(floor[c] + up, vault[c] - .002); } }
      const b = spaceBody({...sp, front, back}, {round: .007, passes: 3}), P = Float32Array.from(b.positions);
      for (let k = 0; k < P.length; k += 3) { const a = P[k], bb = P[k + 1], cc = P[k + 2]; P[k + 1] = cc; P[k + 2] = bb; }   // the grid is over (x, z); its "z" is the height
      return taubin({positions: P, indices: b.indices}, 8); };
    space('Anterior cranial fossa', '前顱窩', make(1, .02), card(
      ['The front part of the floor of the cranial cavity: formed by the orbital parts of the frontal bone (over the orbits), the cribriform plate and crista galli of the ethmoid in the middle, and the lesser wings and the front of the body of the sphenoid behind; it ends at the sphenoidal ridge (the posterior border of the lesser wings)', '顱腔底的前部：由額骨眶部（位在眼眶上方）、中央的篩骨篩板與雞冠，以及後方蝶骨小翼與蝶骨體前部組成；後界是蝶骨嵴（小翼後緣）'],
      ['It lies above the orbits and the nasal cavity and holds the frontal lobes of the brain with the olfactory bulbs; the olfactory nerve fibres pass down through the cribriform plate. Drawn here as a schematic solid lifted about 20 mm above the floor', '位在眼眶與鼻腔上方，容納大腦額葉與嗅球；嗅神經纖維經篩板向下通到鼻腔。這裡畫成高出顱底約 20 mm 的示意立體'],
      ['A blow to the front of the head or a fracture of the cribriform plate can tear the dura and the olfactory nerve fibres, causing loss of smell and cerebrospinal fluid leaking from the nose', '頭部前方受到撞擊或篩板骨折，可能撕裂硬腦膜與嗅神經纖維，造成嗅覺喪失與腦脊髓液由鼻腔流出']));
    for (const S of SIDES) {
      space(`${S.w} middle cranial fossa`, `${S.zh}中顱窩`, make(S.sx < 0 ? 2 : 3, .024), card(
        ['The middle part of the floor of the cranial cavity on each side of the sella turcica: the greater wing and body of the sphenoid in front and medially, and the squamous and petrous parts of the temporal bone behind and laterally; it lies between the sphenoidal ridge in front and the petrous ridge behind', '顱腔底中部、位在蝶鞍兩側：前方與內側是蝶骨大翼與蝶骨體，後方與外側是顳骨鱗部與岩部；前界是蝶骨嵴，後界是岩部上緣（岩嵴）'],
        ['It is deeper than the anterior fossa and holds the temporal lobe of the brain; the optic canal, the superior orbital fissure, the foramen rotundum, the foramen ovale and the foramen spinosum open on its floor and walls, and the cavernous sinus lies beside the sella. Drawn here as a schematic solid lifted about 24 mm above the floor', '比前顱窩深，容納大腦顳葉；視神經管、上眶裂、圓孔、卵圓孔與棘孔開口在它的底與壁上，海綿竇位在蝶鞍旁。這裡畫成高出顱底約 24 mm 的示意立體'],
        ['Through its foramina the maxillary and mandibular nerves, the middle meningeal artery and the structures of the cavernous sinus pass; a fracture of its floor can injure the middle meningeal artery and cause an epidural haemorrhage', '上頜神經、下頜神經、中腦膜動脈與海綿竇內的構造經它的孔洞通過；顱底骨折可能傷到中腦膜動脈，造成硬腦膜上出血']));
    }
  }

  for (const S of SIDES) {
    // ---- temporal fossa: the side of the skull between the temporal line above and the zygomatic arch below
    const tb = bonesOf(S, ['*temporal bone', '*parietal bone', 'Frontal bone', 'Sphenoid bone', '*zygomatic bone']);
    // one continuous dome: the outer surface of those bones is read by rays along x from outside (a height field over y and z), the part between the temporal line above and the zygomatic arch below
    // is kept, small holes are closed, and the solid stands 18 mm over the bone with its inner face 4 mm inside it
    const sp = {x0: 1.62, y0: -.036, h: .0018, nx: 48, ny: 60}, N = sp.nx * sp.ny, tfront = new Float32Array(N).fill(NaN), tback = new Float32Array(N).fill(NaN), tt = new Float32Array(N).fill(NaN);
    for (let j = 0; j < sp.ny; j++) for (let i = 0; i < sp.nx; i++) { const y = sp.x0 + i * sp.h, z = sp.y0 + j * sp.h; if (((y - 1.66) / .042) ** 2 + ((z - .014) / .05) ** 2 > 1) continue; let best = null;   // a fan: the temporal line above, the zygomatic arch below, the frontal process of the zygomatic bone in front
      
      for (const b of tb) { const h = U.rayHit(b, [S.sx * .13, y, z], [-S.sx, 0, 0]); if (h && h.point[0] * S.sx > .045 && h.normal[0] * S.sx > .35 && (!best || h.point[0] * S.sx > best)) best = h.point[0] * S.sx; }
      if (best !== null) tt[j * sp.nx + i] = best; }
    for (let i = 0; i < sp.nx; i++) { let last = -1; for (let j = 0; j < sp.ny; j++) if (Number.isFinite(tt[j * sp.nx + i])) { if (last >= 0 && j - last > 1 && j - last <= 5) for (let q = last + 1; q < j; q++) tt[q * sp.nx + i] = (tt[last * sp.nx + i] + tt[j * sp.nx + i]) / 2; last = j; } }
    for (let j = 0; j < sp.ny; j++) { let last = -1; for (let i = 0; i < sp.nx; i++) if (Number.isFinite(tt[j * sp.nx + i])) { if (last >= 0 && i - last > 1 && i - last <= 5) for (let q = last + 1; q < i; q++) tt[j * sp.nx + q] = (tt[j * sp.nx + last] + tt[j * sp.nx + i]) / 2; last = i; } }
    for (let c = 0; c < N; c++) if (Number.isFinite(tt[c])) { tfront[c] = tt[c] + .018; tback[c] = tt[c] - .004; }
    const tb0 = spaceBody({...sp, front: tfront, back: tback}, {round: .02, passes: 4}), TP = Float32Array.from(tb0.positions);
    for (let k = 0; k < TP.length; k += 3) { const a = TP[k], bb = TP[k + 1], t = TP[k + 2]; TP[k] = S.sx * t; TP[k + 1] = a; TP[k + 2] = bb; }
    const tf = {positions: TP, indices: tb0.indices};
    space(`${S.w} temporal fossa`, `${S.zh}顳窩`, taubin(tf, 26), card(
      ['The shallow hollow on the side of the skull: its floor is the frontal, parietal and temporal bones and the greater wing of the sphenoid; it is limited above by the temporal lines and below by the zygomatic arch, and in front by the frontal process of the zygomatic bone', '顱側的淺窩：底為額骨、頂骨、顳骨與蝶骨大翼；上界是顳線，下界是顴弓，前界是顴骨額突'],
      ['It is filled by the temporalis muscle and its fascia; the muscle passes down deep to the zygomatic arch into the infratemporal fossa to reach the coronoid process of the mandible. The deep temporal vessels and nerves and the temporal branches lie in it. Drawn here as a schematic dome up to about 18 mm thick', '被顳肌與顳筋膜填滿；顳肌由顴弓深面向下進入顳下窩，附著在下頜骨喙突。深顳血管、神經與顳淺血管分支位在其中。這裡畫成最厚約 18 mm 的示意圓頂'],
      ['The pterion, where the frontal, parietal, temporal and sphenoid bones meet, is the thinnest part of the floor; a blow here can tear the anterior branch of the middle meningeal artery just under the bone', '額骨、頂骨、顳骨與蝶骨交會的翼點是這個窩底最薄處；此處受擊可能撕裂緊貼骨內面的中腦膜動脈前支']));

    // ---- infratemporal fossa: behind the maxilla, medial to the ramus of the mandible, lateral to the lateral pterygoid plate; open below and in front
    const ib = bonesOf(S, ['*maxilla', 'Sphenoid bone', '*temporal bone', 'Mandible', '*zygomatic bone', '*palatine bone']);
    space(`${S.w} infratemporal fossa`, `${S.zh}顳下窩`, taubin(cavity(U, ib, [S.sx * .050, 1.566, .018], {rmax: .03, cap: () => .012, nu: 22, nv: 44, inset: .0006}), 8), card(
      ['An irregular space below the zygomatic arch: bounded in front by the back of the maxilla, medially by the lateral pterygoid plate, laterally by the ramus of the mandible, above by the greater wing of the sphenoid and the infratemporal surface of the temporal bone; it is open below and behind', '位在顴弓下方的不規則空間：前界是上頜骨後面，內側界是外翼板，外側界是下頜支，上界是蝶骨大翼與顳骨顳下面；下方與後方開放'],
      ['It communicates with the temporal fossa under the zygomatic arch, with the pterygopalatine fossa through the pterygomaxillary fissure and with the orbit through the inferior orbital fissure. Drawn here as a schematic solid that ends about 12 mm from the bones where it is open', '經顴弓深面與顳窩相通，經翼上頜裂與翼顎窩相通，經下眶裂與眼眶相通。這裡畫成開放處離骨約 12 mm 即止的示意立體'],
      ['It holds the lower part of the temporalis, the lateral and medial pterygoid muscles, the maxillary artery and its branches, the pterygoid venous plexus, the mandibular nerve and its branches, the chorda tympani and the otic ganglion; the nerve block for lower teeth is given here', '容納顳肌下部、翼外肌與翼內肌、上頜動脈及其分支、翼靜脈叢、下頜神經及其分支、鼓索與耳神經節；下排牙的神經阻斷麻醉就是打在這裡']));

    // ---- pterygopalatine fossa: the small space behind the maxilla, between the pterygoid process and the palatine bone
    const pb = bonesOf(S, ['*maxilla', 'Sphenoid bone', '*palatine bone']);
    space(`${S.w} pterygopalatine fossa`, `${S.zh}翼顎窩`, taubin(cavity(U, pb, [S.sx * .0285, 1.566, .028], {rmax: .012, cap: () => .006, nu: 16, nv: 32, inset: .0004}), 8), card(
      ['A small pyramid-shaped space below the apex of the orbit: bounded in front by the back of the maxilla, behind by the root of the pterygoid process of the sphenoid, medially by the perpendicular plate of the palatine bone; it is open laterally to the infratemporal fossa through the pterygomaxillary fissure', '位在眼眶尖端下方的小錐形空間：前界是上頜骨後面，後界是蝶骨翼突根部，內側界是顎骨垂直板；外側經翼上頜裂向顳下窩開放'],
      ['Seven openings connect it with the surrounding spaces: the foramen rotundum to the middle cranial fossa, the pterygoid canal to the foramen lacerum, the inferior orbital fissure to the orbit, the sphenopalatine foramen to the nasal cavity, the greater and lesser palatine canals to the palate, and the pterygomaxillary fissure to the infratemporal fossa. Drawn here as a small schematic solid', '有七個開口與周圍空間相通：圓孔通中顱窩、翼管通破裂孔、下眶裂通眼眶、蝶顎孔通鼻腔、大小顎管通口蓋、翼上頜裂通顳下窩。這裡畫成小型示意立體'],
      ['It holds the third part of the maxillary artery, the maxillary nerve with its branches and the pterygopalatine ganglion; it is a crossroads between the cranium, orbit, nose, mouth and infratemporal fossa, so infection and tumours can spread through it', '內有上頜動脈第三段、上頜神經及其分支與翼顎神經節；是顱腔、眼眶、鼻腔、口腔與顳下窩的交會處，感染與腫瘤可由此擴散']));

    // ---- nasal meatuses (channels between a concha and the lateral wall of the nasal cavity) and the semilunar hiatus, as lofts along the cavity; centre lines measured on the conchae
    const nb = bonesOf(S, ['*maxilla', '*palatine bone', '*inferior nasal concha', 'Ethmoid', 'Vomer', 'Sphenoid bone', '*lacrimal bone', '*nasal bone']), X = v => S.sx * v;
    const meatus = (name, zh, zs, cx, cy, o, c) => space(`${S.w} ${name}`, `${S.zh}${zh}`, taubin(loft(U, nb, zs, () => [X(cx), cy], o), 6), c);
    meatus('superior nasal meatus', '上鼻道', zrange(.026, .044, 7), .0085, 1.5975, {cap: .003}, card(
      ['The narrow channel below and lateral to the superior nasal concha, in the back and upper part of the lateral wall of the nasal cavity, between the superior and the middle conchae', '位在上鼻甲下方與外側的狹窄通道，在鼻腔外側壁後上部，介於上鼻甲與中鼻甲之間'],
      ['Drawn here as a short schematic channel (about 18 mm long) lying against the ethmoid; the sphenoethmoidal recess, which receives the opening of the sphenoid sinus, lies above the superior concha', '這裡畫成貼著篩骨的短示意通道（約 18 mm 長）；接收蝶竇開口的蝶篩隱窩位在上鼻甲上方'],
      ['The posterior ethmoidal air cells open into it, so infection of those cells drains here', '後篩竇開口於此，後篩竇的分泌物由此引流']));
    meatus('middle nasal meatus', '中鼻道', zrange(.032, .062, 10), .0128, 1.581, {cap: .003}, card(
      ['The channel below and lateral to the middle nasal concha, above the inferior concha, along the lateral wall of the nasal cavity', '位在中鼻甲下方與外側、下鼻甲上方、沿著鼻腔外側壁走的通道'],
      ['Drawn here as a schematic channel about 30 mm long between the concha and the lateral wall; on its lateral wall are the ethmoidal bulla and the semilunar hiatus, with the uncinate process below it', '這裡畫成介於鼻甲與外側壁之間、約 30 mm 長的示意通道；外側壁上有篩泡與半月裂孔，下方是鉤突'],
      ['The frontal sinus, the maxillary sinus and the anterior and middle ethmoidal air cells open into it, so it is the main drainage route of these sinuses and blockage here causes sinusitis', '額竇、上頜竇與前、中篩竇開口於此，是這些副鼻竇的主要引流通道，這裡阻塞會造成副鼻竇炎']));
    meatus('inferior nasal meatus', '下鼻道', zrange(.034, .064, 10), .0112, 1.5548, {cap: .0025}, card(
      ['The longest and widest channel: it lies below the inferior nasal concha, between the concha and the floor of the nasal cavity, along the lateral wall', '最長也最寬的通道：位在下鼻甲下方，介於下鼻甲與鼻腔底之間，沿外側壁走'],
      ['Drawn here as a schematic channel about 30 mm long; the nasolacrimal duct opens into the front part of it under a small mucosal fold', '這裡畫成約 30 mm 長的示意通道；鼻淚管在它的前部開口，開口上有一個小的黏膜皺襞'],
      ['Tears drain through the nasolacrimal duct into this meatus; the lateral wall is thin where the maxillary sinus can be entered for drainage', '淚液經鼻淚管流入此道；外側壁在上頜竇一側很薄，可由此進入引流上頜竇']));
    space(`${S.w} semilunar hiatus`, `${S.zh}半月裂孔`, taubin(loft(U, nb, zrange(.040, .056, 6), () => [X(.0158), 1.5838], {cap: .002, rmax: .005}), 4), card(
      ['A curved, crescent-shaped cleft on the lateral wall of the middle nasal meatus, between the ethmoidal bulla above and the uncinate process of the ethmoid below', '鼻腔外側壁中鼻道上的彎月形裂隙，上方是篩泡，下方是篩骨鉤突'],
      ['Drawn here as a short schematic channel (about 16 mm long) on the lateral wall of the middle meatus; it leads into a funnel-shaped passage, the ethmoidal infundibulum', '這裡畫成位在中鼻道外側壁上的短示意通道（約 16 mm 長）；通向漏斗狀的篩漏斗'],
      ['The maxillary sinus opens into it (and the frontal sinus through the infundibulum), so it is the key drainage point for these sinuses; its blockage is the usual start of sinusitis', '上頜竇開口於此（額竇則經篩漏斗），是這些副鼻竇引流的關鍵點，這裡阻塞是副鼻竇炎的常見起點']));
  }
  return out;
}
