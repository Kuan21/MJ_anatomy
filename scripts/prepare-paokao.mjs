// Structures named in the course-summary checklist (docs/paokao-checklist.json) that neither BodyParts3D nor the Z-Anatomy exports contain, built from the textbook
// course on landmarks measured on the atlas meshes (scripts/paokao-structures/*.mjs). They are packaged like the serous shells, join the atlas as schematic parts that
// carry the concept of their own name, and get their bilingual data card from app/mj-paokao.json. Rebuilt only when an input changed.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createStream, simplify, weldByPosition} from './lib/stream-writer.mjs';
import {islands} from './lib/bone-regions.mjs';
import {merge} from './lib/paokao-util.mjs';
import {buildAll} from './lib/paokao-build.mjs';
import {quizModule} from './quiz-modules.mjs';
import {expand, attachment, originLevel, bridge, TOLERANCE} from './lib/topology.mjs';
import {isGroinPair} from './lib/groin-weld.mjs';
import {ARTERIES, VEINS} from './topology-spec.mjs';
import {planFreeEnds, applyFreeEnds} from './lib/paokao-vessel-tips.mjs';
import {atlas as rawAtlas, geom as rawGeom} from './audit-vessel-ends.mjs';

const root = new URL('../', import.meta.url), file = f => fileURLToPath(new URL(f, root));
const out = new URL('public/models/stream/', root), dir = new URL('public/models/paokao/', root), manifest = new URL('paokao-stream.json.gz', dir);
const inputs = ['scripts/prepare-paokao.mjs', 'scripts/data/zanatomy-head-neck.json.gz', 'scripts/paokao-structures/eca-branches.mjs', 'scripts/lib/eca-reference.mjs', 'app/biomechanics-v2/carotid-bifurcation.ts', 'public/models/neck-vessels.json.gz', 'public/models/facial/facial-stream.json.gz', 'scripts/lib/bone-regions.mjs', 'scripts/lib/surface-marks.mjs', 'scripts/lib/rln-groove.mjs', 'scripts/lib/nerve-corrections.mjs', 'scripts/lib/topology.mjs', 'scripts/lib/tube-tips.mjs', 'scripts/lib/paokao-vessel-tips.mjs', 'scripts/lib/vessel-tip-shape.mjs', 'scripts/audit-vessel-ends.mjs', 'scripts/topology-spec.mjs', 'app/biomechanics-v2/tissue-bindings.json', 'app/biomechanics-v2/body-bindings.json', 'app/mj-part-regions.ts', 'scripts/lib/paokao-build.mjs', 'scripts/lib/tendon-cut.mjs', 'scripts/lib/tendon-build.mjs', 'scripts/lib/tendon-set.mjs', 'scripts/tendon/upper-limb-cuts.mjs', 'scripts/tendon/lower-limb-cuts.mjs', 'scripts/data/zanatomy-upper-limb.json.gz', 'scripts/data/zanatomy-lower-limb.json.gz', 'scripts/paokao-structures/zanatomy-upper-limb.mjs', 'app/biomechanics-v2/tissue-bindings.json', 'scripts/lib/paokao-util.mjs', 'scripts/lib/paokao-world.mjs', 'scripts/lib/nerve-schematics.mjs', 'work/leg-artery-paths.json', 'public/models/atlas.json', 'public/models/nerve-stream.json',
  'public/models/supplement/supplement-stream.json.gz', 'public/models/serous/serous-stream.json.gz', 'public/models/eye/eye-atlas.json', ...fs.readdirSync(file('scripts/paokao-structures')).map(f => 'scripts/paokao-structures/' + f)];
const hash = createHash('sha256').update(inputs.map(f => fs.readFileSync(file(f))).join('')).digest('hex'), stamp = file('work/paokao.stamp');
try { if (fs.readFileSync(stamp, 'utf8') === hash && fs.existsSync(manifest) && fs.existsSync(file('app/mj-paokao.json')) && fs.existsSync(file('app/biomechanics-v2/paokao-bindings.json')) && fs.existsSync(file('app/biomechanics-v2/tendon-bindings.json'))) { console.log('Paokao structures: up to date.'); process.exit(0); } } catch {}

fs.mkdirSync(out, {recursive: true}); fs.mkdirSync(dir, {recursive: true}); fs.mkdirSync(file('work'), {recursive: true});
const {built, late, w, U} = buildAll(), stream = createStream(out, 'paokao'), cards = {};
// Topology: every branch in scripts/topology-spec.mjs must touch its parent. A branch of the atlas that does not gets a thin connector part (same name and concept as the branch,
// so it is selected and hidden with it); a new structure that does not is a bug in its spec and stops the build.
for (const b of built) w.addExtra(b.name, b.system, b.geometry);
const topology = [], created = new Set(built.map(b => b.name));
for (const rel of [...expand(ARTERIES, 'artery'), ...expand(VEINS, 'vein')]) {
  const att = attachment(U, w, rel);
  if (att.missing) { topology.push({...rel, status: 'mesh missing: ' + att.missing}); continue; }
  const level = originLevel(U, w, rel), needs = att.gap > TOLERANCE || (level != null && att.point[1] < level - (rel.rule.originBelow.tolMm ?? 12) / 1000);
  const row = {child: rel.child, parent: rel.parent, gapMm: +(att.gap * 1000).toFixed(1), status: needs ? 'fixed' : 'ok'};
  // the external iliac vessel runs on past the top of the femoral vessel in the atlas; the stream cuts that tail and joins the two with a tapered tube (scripts/lib/groin-weld.mjs), so a connector here would stand beside it
  if (needs && isGroinPair(rel.child, rel.parent)) { row.status = 'groin weld'; topology.push(row); continue; }
  if (needs) {
    if (created.has(rel.child)) throw new Error(`topology: new structure ${rel.child} does not touch ${rel.parent} (${row.gapMm} mm)`);
    const b = bridge(U, w, rel, att); if (!b) continue;
    const entry = w.find(rel.child).find(e => e.concept), geometry = /radialis indicis/i.test(rel.child) ? U.tube(b.pts, b.r0, b.r1, 18, 6) : U.tube(b.pts, b.r0, b.r1, 24, 10);   // the index finger artery runs on the second metacarpal: the rounder tube sank 3.1 mm into it (stability check), so it keeps the light one
    built.push({name: rel.child, connector: true, concept: entry.concept, system: entry.system, kind: 'connector', geometry, parent: rel.parent});
    w.addExtra(rel.child, entry.system, geometry);
    row.originY = level != null ? +level.toFixed(3) : undefined;
  }
  topology.push(row);
}
// The lung surface areas of the name labels come last, after the connectors, so the ids of everything built before stay as they were.
for (const b of late) { w.addExtra(b.name, b.system, b.geometry); built.push(b); }
fs.writeFileSync(file('docs/topology-report.json'), JSON.stringify(topology, null, 1));
// Main branches of every vessel, from the same parent/child relations the model is checked against (shown on the vessel data cards).
{ const kids = {}, parents = {}; for (const r of topology) { (kids[r.parent] ??= []).push(r.child); parents[r.child] = r.parent; } fs.writeFileSync(file('app/mj-vessel-branches.json'), JSON.stringify({branches: kids, parents})); }
// Motion bindings: the new parts must follow the limb they sit on exactly like the atlas parts beside them. Parts in the arm region get a soft arm binding, parts in the leg
// region a leg binding (a landmark on a leg bone copies its bone's frame), and connectors copy the binding of the branch they belong to. Trunk and neck parts need none.
const {anatomicalRegion, anatomicalSide, anatomicalSubregion} = await quizModule('app/mj-part-regions.ts');
const tissueJson = JSON.parse(fs.readFileSync(file('app/biomechanics-v2/tissue-bindings.json'), 'utf8')), bodyJson = JSON.parse(fs.readFileSync(file('app/biomechanics-v2/body-bindings.json'), 'utf8'));
const atlasParts = JSON.parse(fs.readFileSync(file('public/models/atlas.json'), 'utf8')).parts, atlasByName = new Map(atlasParts.map(p => [p.name, p]));
const bindings = {tissue: {}, body: {}, rigid: {}, trunkBlend: {}};
const boundsOf = g => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < g.positions.length; i += 3) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], g.positions[i + k]); hi[k] = Math.max(hi[k], g.positions[i + k]); } return [lo, hi]; };
const ARM_PROFILE = {humerus: 'arm', scapula: 'scapular', clavicle: 'clavicular', radius: 'forearm', ulna: 'forearm'};
function bind(id, s) {
  // A tendon cut from a muscle carries the binding of that muscle part (profile, and the box of the whole muscle).
  if (s.binding) { (s.binding.rig ? bindings.body : bindings.tissue)[id] = {...s.binding}; return; }
  if (s.connector) {
    const host = w.find(s.name).find(e => !/^(extra:|PK)/.test(e.id)); if (!host) return;
    if (tissueJson[host.id]) bindings.tissue[id] = {...tissueJson[host.id]}; if (bodyJson[host.id]) bindings.body[id] = {...bodyJson[host.id]};
    return;
  }
  const part = {id, name: s.name, system: s.system, bounds: boundsOf(s.geometry)}, region = anatomicalRegion(part), side = anatomicalSide(part);
  const host = s.parent && atlasByName.get(s.parent), hostWord = host && /humerus|scapula|clavicle|radius|ulna/.exec(host.name)?.[0];
  const cy = (part.bounds[0][1] + part.bounds[1][1]) / 2;
  // A landmark on a bone of the shoulder girdle or arm follows that bone, whatever band of the body its centre falls in.
  // The superior thoracic artery leaves the axillary artery at the first rib and stretches with it when the arm is raised. The lateral mammary arteries lie on the
  // chest wall and stay with the trunk: bound to the arm they were pulled to three times their length and 3 to 4 cm away from the lateral thoracic artery they leave.
  const axillaryBranch = /superior thoracic artery/i.test(s.name);
  // A bone landmark on a bone of the shoulder girdle or arm moves rigidly with that bone (app/mj-motion.ts gives it the bone's transform). Bound as soft tissue
  // (the 'arm' and 'scapular' profiles of the muscles) the tubercles of the humerus were carried 10 to 26 cm off the bone when the elbow bent.
  if (s.kind === 'landmark' && hostWord && (side === 'left' || side === 'right')) { bindings.rigid[id] = {name: s.name, side, host: host.id, hostName: host.name}; return; }
  // A landmark on the hip bones, sacrum or coccyx stays with the pelvis, the fixed base (no binding): bound by the region of its name (sciatic, obturator → lower limb) it was
  // carried off by the leg in hip flexion while the bone stayed (scripts/check-schematic-models.mjs).
  if (s.kind === 'landmark' && host && /^(?:(?:Left|Right) hip bone|Sacrum|Coccyx)$/.test(host.name)) return;
  // A landmark on a rib, costal cartilage or the sternum (costal margin, jugular notch) bends with the thoracic cage in trunk motion like the bone under it (app/biomechanics-v2/body-motion.ts blends those by height).
  if (s.kind === 'landmark' && host && /\b(rib|costal cartilage|sternum|manubrium|xiphoid)\b/i.test(host.name)) { bindings.trunkBlend[id] = {name: s.name, host: host.id, hostName: host.name}; return; }
  // A landmark on a cervical vertebra rides that vertebra's frame of the head rig, also where its centre lies below the band the region rule below calls head and neck (the transverse foramina of C6 and C7).
  if (s.kind === 'landmark' && host && /^(?:Atlas|Axis|(?:Third|Fourth|Fifth|Sixth|Seventh) cervical vertebra)$/.test(host.name) && bodyJson[host.id]) { bindings.body[id] = {name: s.name, rig: 'head', frame: bodyJson[host.id].frame}; return; }
  // The superficial circumflex iliac veins drain into the great saphenous vein at the saphenous opening, which moves with the thigh; the iliac crest end stays on the pelvis (the soft hip blend, app/biomechanics-v2/body-motion.ts).
  // Left unbound the vein stayed in place while the saphenous vein followed the thigh, 85 mm apart at hip 120 + knee 130.
  if (s.system === 'venous' && /^(?:Left|Right) superficial circumflex iliac vein$/.test(s.name) && (side === 'left' || side === 'right')) { bindings.body[id] = {name: s.name, rig: side === 'left' ? 'leftLeg' : 'rightLeg', frame: null}; return; }
  if ((region === 'upper-limb' || hostWord || axillaryBranch) && (side === 'left' || side === 'right')) {
    bindings.tissue[id] = {name: s.name, side, profile: ARM_PROFILE[hostWord] ?? 'path'};
  } else if (region === 'lower-limb' && (side === 'left' || side === 'right')) {
    const hostBinding = host && bodyJson[host.id];
    bindings.body[id] = {name: s.name, rig: side === 'left' ? 'leftLeg' : 'rightLeg', frame: s.kind === 'landmark' && hostBinding ? hostBinding.frame : null};
  } else if (region === 'head-neck' && s.system === 'skeletal') {
    // A landmark patch on a skull or cervical bone rides that bone's frame of the head rig (rigid, like the bone under it).
    const hostBinding = host && bodyJson[host.id];
    bindings.body[id] = {name: s.name, rig: 'head', frame: hostBinding ? hostBinding.frame : cy < 1.58 ? null : 8};
  } else if (region === 'head-neck') {
    // Neck and head structures (cervical spinal nerves and their dorsal rami, the suboccipital triangle ...) ride the head rig: soft in the neck, rigid with the skull above it.
    bindings.body[id] = {name: s.name, rig: 'head', frame: cy < 1.58 ? null : 8};
  }
}
// Free ends of the schematic vessels of the head and neck, the abdomen and the pelvis (the arm, the chest and the legs keep their flat cuts for now) are rounded in their own mesh. Every end is
// judged against the geometry as built, before any of them changes: a vessel the end touches (atlas vessels, the other schematic vessels, the connectors) makes it a joint, not an end.
const roundedPlans = new Map(), roundedStats = {tapered: 0, kept: 0, tooWide: 0, parts: 0};
{
  const isVessel = x => x.system === 'arterial' || x.system === 'venous', surfaces = [];
  for (const p of rawAtlas.parts) if (isVessel(p)) { const g = rawGeom(p); surfaces.push({tag: p.id, system: p.system, bounds: p.bounds, positions: g.pos, indices: g.idx}); }
  for (const s of built) if (isVessel(s)) surfaces.push({tag: s, system: s.system, bounds: boundsOf(s.geometry), positions: s.geometry.positions, indices: s.geometry.indices});
  const tPlan = Date.now();
  for (const s of built) {
    if (!s.vesselEnds) continue;
    const probe = {id: 'PK', name: s.name, system: s.system, bounds: boundsOf(s.geometry)}, region = anatomicalRegion(probe), sub = anatomicalSubregion(probe);
    if (!(s.roundEnds || region === 'head-neck' || (region === 'trunk' && (sub === 'abdomen' || sub === 'pelvis')))) continue;
    // a structure flagged roundEnds (the new abdominal vessels at chest height or beside a vessel of the other kind) is joined only to vessels of its own kind
    const plan = planFreeEnds({positions: s.geometry.positions, indices: s.geometry.indices, vesselEnds: s.vesselEnds}, surfaces.filter(o => o.tag !== s && (!s.roundEnds || o.system === s.system)));
    roundedPlans.set(s, plan); roundedStats.kept += plan.kept; roundedStats.tooWide += plan.tooWide; roundedStats.parts++;
  }
  console.log(`Schematic vessel ends planned in ${((Date.now() - tPlan) / 1000).toFixed(1)} s.`);
}
let n = 0;
const bellyBindings = {}, firstId = new Map();
for (const s of built) {
  const id = `${s.connector ? 'PKC' : 'PK'}-${++n}`;
  if (s.retired) continue;
  for (const b of s.bellies ?? []) bellyBindings[b.id] = {name: b.name, side: b.side, profile: b.profile, box: b.box};
  // Surface patches come out of a locally refined bone mesh with thousands of coplanar triangles: weld, then collapse the flat interior but keep the outline.
  let {positions, indices} = s.geometry;
  const cap = s.cap ?? (['fascia', 'fascia-dense', 'sheath', 'aponeurosis'].includes(s.kind) ? 2500 : 700);
  // Surface marks (scripts/paokao-structures/pelvis-regions.mjs …) give an absolute tolerance in metres (`errorAbs`): meshopt's error is relative to the mesh size, and a mark must stay
  // within a fraction of a millimetre of its bone; their borders may move by that tolerance too (a locked border keeps the refined outline and most of the triangles).
  if (s.errorAbs && indices.length / 3 > 60) { let lo = Infinity, hi = -Infinity, size = 0; for (let k = 0; k < 3; k++) { lo = Infinity; hi = -Infinity; for (let i = k; i < positions.length; i += 3) { lo = Math.min(lo, positions[i]); hi = Math.max(hi, positions[i]); } size = Math.max(size, hi - lo); }
    const w = weldByPosition(positions, indices); ({positions, indices} = await simplify(w.positions, w.indices, 60, s.errorAbs / Math.max(.005, size), []));
    // simplifying can leave a few triangles cut off from the patch: keep the patch (and any piece of it at least 30 triangles), drop the specks
    // `mainPiece` (one mark whose thin neck the simplification cuts): only the main patch is kept, the cut-off lobe is dropped instead of staying as a separate piece
    ({positions, indices} = merge(s.mainPiece ? islands({positions, indices}).slice(0, 1) : islands({positions, indices})));
  }
  else if (indices.length / 3 > cap) { const w = weldByPosition(positions, indices); ({positions, indices} = await simplify(w.positions, w.indices, cap, s.error ?? .003, ['LockBorder'])); }
  if (roundedPlans.has(s)) { positions = Float32Array.from(positions); roundedStats.tapered += applyFreeEnds(positions, indices, roundedPlans.get(s)); }
  bind(id, s);
  if (!s.sibling) firstId.set(s.name, id);
  stream.add({id, conceptId: s.connector ? s.concept : s.sibling ? firstId.get(s.name) : id, name: s.name, system: s.system, schematic: !s.connector && !s.model, kind: s.kind, ...(s.model ? {model: s.model} : {}), ...(s.sex ? {sex: s.sex} : {})}, positions, indices);
  if (s.connector) continue;
  cards[id] = {lung: s.card?.lung, name: s.name, zh: s.zh, system: s.system, kind: s.kind, model: s.model, origin: s.card?.origin, course: s.card?.course, supply: s.card?.supply, insertion: s.card?.insertion, nerve: s.card?.nerve, action: s.card?.action, extra: s.card?.extra, note: s.note, refs: s.refs, parent: s.parent, ...(s.hosts ? {hosts: s.hosts} : {}), ...(s.hostIds ? {hostIds: s.hostIds} : {}), ...(s.bridge ? {bridge: true} : {})};
}
const info = stream.finish({source: 'Generated for this atlas from standard anatomical descriptions of each structure, placed on landmarks measured on the atlas meshes', license: 'Generated by this project; no third-party geometry', attribution: 'Schematic structures built for this atlas by scripts/prepare-paokao.mjs.'}, manifest);
fs.writeFileSync(file('app/biomechanics-v2/paokao-bindings.json'), JSON.stringify(bindings));
// The muscle parts that were cut keep their id; their binding gains the box of the whole muscle (see scripts/tendon/*.mjs).
fs.writeFileSync(file('app/biomechanics-v2/tendon-bindings.json'), JSON.stringify({tissue: bellyBindings}));
fs.writeFileSync(file('app/mj-paokao.json'), JSON.stringify(cards, null, 0));
fs.writeFileSync(stamp, hash);
console.log(`Schematic vessel ends: ${roundedStats.tapered} free ends rounded in ${roundedStats.parts} vessels, ${roundedStats.kept} ends touch another vessel and stay, ${roundedStats.tooWide} wider than 6 mm keep the flat cut.`);
console.log(`Paokao structures: ${info.parts} schematic structures in ${info.chunks} packages, ${(info.gzipBytes / 1e6).toFixed(2)} MB compressed.`);
