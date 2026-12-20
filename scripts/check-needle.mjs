// Mock exam needle: runs the real viewer on exam questions and measures, independently of the planner, the rules of app/quiz/needle.ts
//   a  the tip is on the target and nothing solid stands between the camera and the tip;  b  the shaft crosses nothing solid;  c  the tip is clear of other structures of the same kind (and in the middle of a long target);
//   d  head and shaft have the same size on the screen, opaque;  e  the same after a change of angle.
// usage: node --experimental-vm-modules scripts/check-needle.mjs [--per N] [--region id] [--all] [--list] [--names "A,B"] [--max-rate percent]   (--per: questions per region and kind, default 4; --all: every exam question)
import assert from 'node:assert/strict';
import * as T from 'three';
import {HEIGHT, ctx, loadCatalogue, loadModule, makeViewer} from './lib/quiz-viewer-harness.mjs';
const args = process.argv.slice(2), flag = n => args.includes(n), opt = (n, d) => args.includes(n) ? args[args.indexOf(n) + 1] : d;
const NAMES = opt('--names', '').split(',').filter(Boolean);
const PER = flag('--all') ? Infinity : Number(opt('--per', 4)), ONLY = opt('--region', '');
const {NEEDLE, axisOf, needleK, separationFor, isNeighbour} = await loadModule('app/quiz/needle.ts');
const cat = await loadModule('app/quiz/catalogue.ts'), lvl2 = await loadModule('app/quiz/level2.ts'), setupMod = await loadModule('app/quiz/setup.ts'), diff = await loadModule('app/quiz/exam-difficulty.ts');
const FILES = {'lower-limb': 'lower', 'upper-limb': 'upper', thorax: 'thorax', back: 'back', heart: 'heart', lung: 'lung', brain: 'brain', ear: 'ear', eye: 'eye', 'head-neck': 'head-neck', abdomen: 'abdomen', pelvis: 'pelvis'};
const sceneMeshes = () => ctx.scene.children.filter(o => o.isMesh && o.visible);
const opaque = (m, ids) => m.material.opacity >= .8 && !ids.has(m.userData.structureId);

/** Measure one station as it is drawn now. Returns the list of broken rules. */
function measure(h, target, region) {
  const scene = ctx.scene, camera = ctx.camera, ray = new T.Raycaster(), broken = [];
  scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
  const group = scene.children.find(o => o.isGroup && o.renderOrder === 20);
  if (!group) return ['no-needle'];
  const [shaft, head] = group.children;
  const dir = new T.Vector3(0, 1, 0).applyQuaternion(shaft.quaternion), length = shaft.scale.y, tip = shaft.position.clone().addScaledVector(dir, -length / 2);
  const ids = new Set(target.space ? target.space.members.map(m => m.id) : [target.id]);
  const solid = sceneMeshes().filter(m => opaque(m, ids)), eye = camera.position.clone();
  // a: the target surface is at the tip, and nothing solid in front of it
  const to = tip.clone().sub(eye), len = to.length();
  ray.set(eye, to.clone().normalize()); ray.far = len - .0008;
  if (ray.intersectObjects(solid, false).length) broken.push('tip-hidden');
  ray.far = len + .004;
  const first = ray.intersectObjects(sceneMeshes().filter(m => ids.has(m.userData.structureId)), false)[0];
  if (!first || Math.abs(first.distance - len) > .003) {broken.push('tip-off-target'); if (process.env.NEEDLE_DEBUG) console.log('   off', target.name, first ? (first.distance - len).toFixed(4) : 'miss', len.toFixed(3));}
  // b: the shaft
  ray.set(tip.clone().addScaledVector(dir, length * .02), dir); ray.far = length * 1.1 + head.scale.x;
  if (ray.intersectObjects(solid, false).length) broken.push('shaft-crosses');
  // c: clear of other structures of the same kind, middle of a long target
  let sep = Infinity; const tbox = new T.Box3(); for (const m of sceneMeshes()) if (ids.has(m.userData.structureId)) tbox.expandByObject(m);
  for (const m of sceneMeshes()) {
    if (ids.has(m.userData.structureId) || h.system.get(m.userData.structureId) !== target.system) continue;
    if (!isNeighbour(tbox, target.host, {id: m.userData.structureId, box: new T.Box3().setFromObject(m)})) continue;
    const pos = m.geometry.getAttribute('position'), v = new T.Vector3();
    for (let i = 0; i < pos.count; i += 1) {v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); sep = Math.min(sep, v.distanceTo(tip));}
  }
  const pts = []; for (const m of sceneMeshes().filter(m => ids.has(m.userData.structureId))) {const pos = m.geometry.getAttribute('position'); for (let i = 0; i < pos.count; i += Math.max(1, Math.floor(pos.count / 160))) pts.push(new T.Vector3().fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld));}
  const box = new T.Box3().setFromPoints(pts), ext = box.getSize(new T.Vector3());
  if (sep < separationFor(Math.max(ext.x, ext.y, ext.z)) * .95) broken.push('near-same-kind');
  const ax = axisOf(pts), span = ax.hi - ax.lo;
  if (ax.ratio >= NEEDLE.elongated && span > 0) {const mid = (tip.clone().sub(ax.centre).dot(ax.axis) - ax.lo) / span; if (mid < NEEDLE.middle[0] - .03 || mid > NEEDLE.middle[1] + .03) broken.push('not-middle');}
  // d: the same screen size, opaque
  const px = v => {const p = v.clone().project(camera); return new T.Vector2((p.x + 1) / 2 * 900, (1 - p.y) / 2 * HEIGHT);};
  const end = tip.clone().addScaledVector(dir, length), k = needleK(HEIGHT);
  const shaftPx = px(tip).distanceTo(px(end));
  if (Math.abs(shaftPx - NEEDLE.shaftPx * k) > NEEDLE.shaftPx * k * .2) broken.push('size');
  if (px(tip).x < 0 || px(tip).x > 900 || px(tip).y < 0 || px(tip).y > HEIGHT || px(end).x < 0 || px(end).x > 900 || px(end).y < 0 || px(end).y > HEIGHT) broken.push('off-screen');
  if (shaft.material.opacity !== 1 || shaft.material.transparent || head.material.transparent) broken.push('transparent');
  return broken;
}

const stats = {total: 0, failures: 0, byRule: {}, byRegion: {}, bad: []};
const regions = Object.keys(FILES).filter(r => !ONLY || r === ONLY);
const seeded = (seed => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)(12345);
for (const region of regions) {
  const catalogue = loadCatalogue(FILES[region]); catalogue.region = region;
  const setup = {...setupMod.defaultSetup(), regions: {[region]: ['all']}, level: 3, side: 'both', scope: 'all', language: 'any', needSide: true};
  const pool = lvl2.namingPool(catalogue, setupMod.settingsFor(setup, region)).filter(diff.examEligible);
  const byKind = new Map(); for (const s of pool) {const k = cat.categoryOf(s); (byKind.get(k) ?? byKind.set(k, []).get(k)).push(s);}
  const picks = NAMES.length ? catalogue.structures.filter(s => NAMES.includes(s.name)) : []; if (!NAMES.length) for (const [, list] of byKind) {const c = [...list]; for (let i = c.length - 1; i > 0; i--) {const j = Math.floor(seeded() * (i + 1)); [c[i], c[j]] = [c[j], c[i]];} picks.push(...c.slice(0, PER));}
  const h = await makeViewer(catalogue); h.system = new Map(catalogue.structures.map(s => [s.id, s.system]));
  let n = 0, bad = 0;
  for (const target of picks) {
    n++; const base = {key: `${region}:${target.id}`, target, section: 'all', side: 'both', answered: false, pickedId: null, hidden: [], context: true, peeling: false, mode: 'name', clarity: .7, only: false, highlightIds: [], pin: true, focus: {count: 25}};
    const rules = new Set();
    try {
      h.viewer.update({...base, command: {id: 0, view: 'front'}}); await h.settle(); h.renderOnce();
      for (const r of measure(h, target, region)) rules.add(r);
      // e: three changes of angle (the 換角度 button twice, the side view)
      for (const [id, view] of [[1, 'random'], [2, 'side'], [3, 'random']]) {h.viewer.update({...base, command: {id, view}}); h.renderOnce(); for (const r of measure(h, target, region)) rules.add(`${r}@${view}`);}
    } catch (e) {rules.add(`error:${String(e.message).slice(0, 40)}`);}
    stats.total++;
    if (rules.size) {stats.failures++; bad++; stats.bad.push(`${region}: ${target.name} → ${[...rules].join(', ')}`); for (const r of rules) stats.byRule[r.replace(/@.*/, '')] = (stats.byRule[r.replace(/@.*/, '')] ?? 0) + 1;}
  }
  stats.byRegion[region] = `${bad}/${n}`;
  console.log(`${region.padEnd(11)} ${String(n).padStart(4)} stations, ${bad} break a rule`);
}
console.log(`\nneedle check: ${stats.total} stations, ${stats.failures} break a rule (${(100 * stats.failures / Math.max(1, stats.total)).toFixed(1)} %)`);
console.log('by rule:', JSON.stringify(stats.byRule));
if (flag('--list')) for (const b of stats.bad) console.log(' ', b);
const limit = Number(opt('--max-rate', '100')); // percent; the CI test sets its own
if (100 * stats.failures / Math.max(1, stats.total) > limit) {console.log(`FAILED: over ${limit} %`); process.exitCode = 1;}
process.exit(process.exitCode ?? 0);
