import * as T from 'three';

/**
 * The needle of the mock exam (a thin red shaft with a round head, its tip on the structure that is asked).
 * One pure planner shared by the viewer and by scripts/check-needle.mjs, so what the exam does is what the check measures.
 *
 * Rules (every station, every angle):
 *  a. the tip lies on the target surface and the line from the camera to the tip is not blocked by another structure (what blocks is faded: the upper layer is turned back, as in a dissection);
 *  b. the shaft does not pass through another structure;
 *  c. the tip is not at a fork or a meeting of structures: it is at least MIN_SEPARATION from every other structure of the same kind, and in the middle part of a long target;
 *  d. head and shaft keep one size on the screen (pixels), whatever the angle or the zoom, and are never transparent.
 */
export const NEEDLE = {
  /** shaft length and width, head radius, in screen pixels at the height of the canvas below (the sizes scale with the canvas, so a phone and a desktop look alike) */
  shaftPx: 70, widthPx: 3, headPx: 8, refHeightPx: 760,
  /** the tip keeps this distance (metres) from every other structure of the same kind; a small structure (a few millimetres) keeps a fifth of its own size, but never less than minSeparationFloor */
  minSeparation: .004, minSeparationFloor: .0015,
  /** a long target: the tip lies in this middle part of its length (0 … 1) */
  middle: [.2, .8] as const,
  elongated: 1.8,
};

export interface NeedlePlan {
  ok: boolean;
  tip: T.Vector3;
  /** shaft direction in camera space (x right, y up, z towards the camera); the viewer turns it with the camera, so the shaft keeps its place on the screen */
  dirCamera: T.Vector3;
  /** ids of the structures that stood between the camera and the tip: drawn faint (turned back) while the question is shown */
  fade: string[];
  reasons: string[];
  metrics: {blocked: number; separation: number; middle: number | null; shaftHits: number; candidates: number};
}

export interface NeedleInput {
  camera: T.PerspectiveCamera;
  /** canvas height in pixels (the screen sizes are relative to it) */
  heightPx: number;
  target: T.Mesh[];
  /** everything else that is drawn solid enough to hide something (opacity ≥ .8) */
  occluders: T.Mesh[];
  /** the other structures of the target's own kind (arteries for an artery …): the tip stays away from them */
  sameKind: T.Mesh[];
  raycaster?: T.Raycaster;
  /** points taken from each target mesh */
  samples?: number;
}

const idOf = (m: T.Object3D) => m.userData.structureId as string;

/** Screen pixels → metres at the distance of a point from the camera. */
export function pixelsToMetres(camera: T.PerspectiveCamera, distance: number, px: number, heightPx: number) {
  return distance * 2 * Math.tan(T.MathUtils.degToRad(camera.fov) / 2) * (px / Math.max(1, heightPx));
}
/** A small canvas (a phone) draws a slightly smaller needle, a large one a slightly larger one; within one canvas the size never changes. */
export const needleK = (heightPx: number) => Math.min(1.25, Math.max(.75, heightPx / NEEDLE.refHeightPx));
export const needleScale = (camera: T.PerspectiveCamera, distance: number, heightPx: number) => {
  const k = needleK(heightPx);
  return {
    shaft: pixelsToMetres(camera, distance, NEEDLE.shaftPx * k, heightPx),
    radius: pixelsToMetres(camera, distance, NEEDLE.widthPx * k / 2, heightPx),
    head: pixelsToMetres(camera, distance, NEEDLE.headPx * k, heightPx),
  };
};

function samplePoints(meshes: T.Mesh[], perMesh: number, centroids = false): {p: T.Vector3; mesh: T.Mesh}[] {
  const out: {p: T.Vector3; mesh: T.Mesh}[] = [];
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  for (const m of meshes) {
    const pos = m.geometry.getAttribute('position'); if (!pos) continue;
    const index = m.geometry.index;
    if (centroids && index) {
      // the middle of a triangle: a line of sight through it always hits that triangle (a vertex can slip between two)
      const tris = index.count / 3, step = Math.max(1, Math.floor(tris / perMesh));
      for (let i = 0; i < tris; i += step) {
        a.fromBufferAttribute(pos, index.getX(i * 3)); b.fromBufferAttribute(pos, index.getX(i * 3 + 1)); c.fromBufferAttribute(pos, index.getX(i * 3 + 2));
        out.push({p: a.clone().add(b).add(c).divideScalar(3).applyMatrix4(m.matrixWorld), mesh: m});
      }
      continue;
    }
    const step = Math.max(1, Math.floor(pos.count / perMesh));
    for (let i = 0; i < pos.count; i += step) out.push({p: new T.Vector3().fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld), mesh: m});
  }
  return out;
}

/** Principal axis of a point cloud (power iteration on the covariance): its direction, the range along it and the ratio of the long to the short extent. */
/** The separation a target needs: 4 mm, less for a small structure (a fifth of its largest extent, at least 1.5 mm). */
export const separationFor = (maxExtent: number) => Math.min(NEEDLE.minSeparation, Math.max(NEEDLE.minSeparationFloor, maxExtent / 5));

/** Is this other structure of the same kind a neighbour the needle must stay clear of? The host a mark lies on, and a structure that holds the target inside it (its box contains the target's, and is clearly bigger), are not: the target is part of them or in them. */
export function isNeighbour(targetBox: T.Box3, targetHost: string | undefined, other: {id: string; box: T.Box3}): boolean {
  if (targetHost && other.id === targetHost) return false;
  const big = other.box.getSize(new T.Vector3()), small = targetBox.getSize(new T.Vector3());
  const holds = other.box.clone().expandByScalar(.0005).containsBox(targetBox) && big.x * big.y * big.z > 1.5 * small.x * small.y * small.z;
  return !holds;
}

export function axisOf(points: T.Vector3[]) {
  const c = points.reduce((a, p) => a.add(p), new T.Vector3()).divideScalar(Math.max(1, points.length));
  let v = new T.Vector3(1, .3, .2).normalize();
  for (let k = 0; k < 12; k++) {
    const n = new T.Vector3();
    for (const p of points) {const d = p.clone().sub(c); n.addScaledVector(d, d.dot(v));}
    if (n.lengthSq() < 1e-18) break;
    v = n.normalize();
  }
  let lo = Infinity, hi = -Infinity, side = 0;
  for (const p of points) {const d = p.clone().sub(c), t = d.dot(v); lo = Math.min(lo, t); hi = Math.max(hi, t); side = Math.max(side, d.addScaledVector(v, -t).length());}
  return {centre: c, axis: v, lo, hi, ratio: side > 1e-9 ? (hi - lo) / (2 * side) : Infinity};
}

/** Of several shaft directions (fixed screen angles, leaning towards the camera) the first that crosses nothing; else the one with the fewest crossings. */
const SHAFT_ANGLES: [number, number][] = [[50, .55], [130, .55], [20, .55], [160, .55], [50, .8], [130, .8], [90, .7], [-50, .55], [-130, .55], [90, .8]];
/** The shaft leans towards the camera, so it is drawn longer to keep the same length on the screen: length / sqrt(1 - lean²). */
export const shaftLength = (flat: number, dirCamera: T.Vector3) => flat / Math.sqrt(Math.max(.05, 1 - dirCamera.z * dirCamera.z));
export function shaftDirection(tip: T.Vector3, camera: T.PerspectiveCamera, length: number, blockers: T.Mesh[], raycaster: T.Raycaster): {dir: T.Vector3; hits: number} {
  const right = new T.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), up = new T.Vector3().setFromMatrixColumn(camera.matrixWorld, 1), back = new T.Vector3().setFromMatrixColumn(camera.matrixWorld, 2);
  let best: {dir: T.Vector3; hits: number} | undefined;
  for (const [deg, lean] of SHAFT_ANGLES) {
    const a = T.MathUtils.degToRad(deg), s = Math.sqrt(Math.max(0, 1 - lean * lean));
    const cam = new T.Vector3(Math.cos(a) * s, Math.sin(a) * s, lean);
    const world = right.clone().multiplyScalar(cam.x).addScaledVector(up, cam.y).addScaledVector(back, cam.z).normalize();
    const long = shaftLength(length, cam);
    raycaster.set(tip.clone().addScaledVector(world, long * .02), world); raycaster.far = long * 1.12;
    const hits = blockers.length ? raycaster.intersectObjects(blockers, false).length : 0;
    raycaster.far = Infinity;
    if (!best || hits < best.hits) best = {dir: cam, hits};
    if (!hits) break;
  }
  return best!;
}

export function planNeedle(input: NeedleInput): NeedlePlan {
  const {camera, heightPx, target, occluders, sameKind} = input, raycaster = input.raycaster ?? new T.Raycaster();
  camera.updateMatrixWorld(true);
  const eye = new T.Vector3().setFromMatrixPosition(camera.matrixWorld);
  const samples = samplePoints(target, input.samples ?? 160, true);
  const empty = (reason: string): NeedlePlan => ({ok: false, tip: new T.Vector3(), dirCamera: new T.Vector3(.5, .6, .62).normalize(), fade: [], reasons: [reason], metrics: {blocked: 0, separation: Infinity, middle: null, shaftHits: 0, candidates: 0}});
  if (!samples.length) return empty('no-target-geometry');
  const ax = axisOf(samples.map(s => s.p)), span = ax.hi - ax.lo, long = ax.ratio >= NEEDLE.elongated && span > 0;
  const box = new T.Box3(); for (const s of samples) box.expandByPoint(s.p);
  const size = box.getSize(new T.Vector3()), minSep = separationFor(Math.max(size.x, size.y, size.z));
  // other structures of the same kind: every vertex of the ones that are near enough to matter (a thinned cloud would miss the closest vertex)
  const CUT = .03, boxes = sameKind.map(m => new T.Box3().setFromObject(m)), world = new Map<number, Float32Array>();
  const vertsOf = (i: number) => {
    let w = world.get(i);
    if (!w) {const m = sameKind[i], pos = m.geometry.getAttribute('position'), v = new T.Vector3(); w = new Float32Array(pos.count * 3); for (let k = 0; k < pos.count; k++) {v.fromBufferAttribute(pos, k).applyMatrix4(m.matrixWorld); w[k * 3] = v.x; w[k * 3 + 1] = v.y; w[k * 3 + 2] = v.z;} world.set(i, w);}
    return w;
  };
  const others = sameKind.length > 0;
  const sepOf = (p: T.Vector3) => {
    let d = Infinity;
    for (let i = 0; i < sameKind.length; i++) {
      if (boxes[i].distanceToPoint(p) > Math.min(CUT, Math.sqrt(d))) continue;
      const w = vertsOf(i);
      for (let k = 0; k < w.length; k += 3) {const dx = w[k] - p.x, dy = w[k + 1] - p.y, dz = w[k + 2] - p.z, e = dx * dx + dy * dy + dz * dz; if (e < d) d = e;}
    }
    return Number.isFinite(d) ? Math.sqrt(d) : Infinity;
  };
  const midOf = (p: T.Vector3) => long ? (p.clone().sub(ax.centre).dot(ax.axis) - ax.lo) / span : null;
  const blockedBy = (p: T.Vector3) => {
    const to = p.clone().sub(eye), len = to.length(); if (len < 1e-6) return {fade: [] as string[], self: false};
    raycaster.set(eye, to.normalize()); raycaster.far = len - .0008;
    const ids = occluders.length ? raycaster.intersectObjects(occluders, false).map(h => idOf(h.object)) : [];
    // the far side of the target itself is not a place for the needle
    raycaster.far = len - .0015; const self = target.length ? raycaster.intersectObjects(target, false).length > 0 : false;
    raycaster.far = Infinity; return {fade: [...new Set(ids)], self};
  };
  const rows = samples.map(({p}) => {const b = blockedBy(p), sep = others ? sepOf(p) : Infinity, mid = midOf(p); return {p, fade: b.fade, self: b.self, sep, mid};});
  const inMiddle = (r: {mid: number | null}) => r.mid === null || (r.mid >= NEEDLE.middle[0] && r.mid <= NEEDLE.middle[1]);
  // preference: nothing in the way first, then clear of other structures, then the middle of a long target; ties go to the point nearest to the middle of what is seen
  const seenCentre = (rows.filter(r => !r.fade.length).length ? rows.filter(r => !r.fade.length) : rows).reduce((a, r) => a.add(r.p), new T.Vector3()).divideScalar(Math.max(1, rows.length));
  const tiers: ((r: typeof rows[number]) => boolean)[] = [
    r => !r.self && !r.fade.length && r.sep >= minSep && inMiddle(r),
    r => !r.self && r.fade.length <= 1 && r.sep >= minSep && inMiddle(r),
    r => !r.self && r.sep >= minSep && inMiddle(r),
    r => !r.self && !r.fade.length && r.sep >= minSep,
    r => !r.self && r.sep >= minSep,
    r => !r.self,
    () => true,
  ];
  let pool: typeof rows = [];
  for (const tier of tiers) {pool = rows.filter(tier); if (pool.length) break;}
  const pick = pool.reduce((a, r) => {
    const score = (x: typeof rows[number]) => Math.min(x.sep, .02) * 40 - x.fade.length * 2 - x.p.distanceTo(seenCentre) * 6 - (x.mid === null ? 0 : Math.abs(x.mid - .5));
    return score(r) > score(a) ? r : a;
  }, pool[0]);
  const dist = eye.distanceTo(pick.p), sizes = needleScale(camera, dist, heightPx);
  // the faded structures are not solid any more: the shaft may then cross only what stays drawn
  const solid = occluders.filter(m => !pick.fade.includes(idOf(m)));
  const shaft = shaftDirection(pick.p, camera, sizes.shaft, solid, raycaster);
  const reasons: string[] = [];
  const stillBlocked = 0; // the structures in the way are faded, so the line to the tip is clear by construction
  if (pick.sep < minSep) reasons.push('near-same-kind');
  if (!inMiddle(pick)) reasons.push('not-middle');
  if (shaft.hits) reasons.push('shaft-crosses');
  if (pick.fade.length > 2) reasons.push('deep-target');
  if (pick.self) reasons.push('tip-behind-target');
  return {ok: reasons.length === 0 && stillBlocked === 0, tip: pick.p.clone(), dirCamera: shaft.dir, fade: pick.fade, reasons, metrics: {blocked: pick.fade.length, separation: pick.sep, middle: pick.mid, shaftHits: shaft.hits, candidates: pool.length}};
}

/** Is the current needle still right for this camera? (tip seen, shaft free). Used while the camera is dragged: the needle is only planned again when it is not. */
export function needleHolds(plan: NeedlePlan, input: NeedleInput): boolean {
  const camera = input.camera, raycaster = input.raycaster ?? new T.Raycaster();
  camera.updateMatrixWorld(true);
  const eye = new T.Vector3().setFromMatrixPosition(camera.matrixWorld), to = plan.tip.clone().sub(eye), len = to.length();
  const solid = input.occluders.filter(m => !plan.fade.includes(idOf(m)));
  raycaster.set(eye, to.clone().normalize()); raycaster.far = len - .0008;
  const blocked = solid.length ? raycaster.intersectObjects(solid, false).length : 0; raycaster.far = Infinity;
  if (blocked) return false;
  const sizes = needleScale(camera, len, input.heightPx);
  const right = new T.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), up = new T.Vector3().setFromMatrixColumn(camera.matrixWorld, 1), back = new T.Vector3().setFromMatrixColumn(camera.matrixWorld, 2);
  const world = right.multiplyScalar(plan.dirCamera.x).addScaledVector(up, plan.dirCamera.y).addScaledVector(back, plan.dirCamera.z).normalize();
  const long = shaftLength(sizes.shaft, plan.dirCamera);
  raycaster.set(plan.tip.clone().addScaledVector(world, long * .02), world); raycaster.far = (long + sizes.head) * 1.1;
  const hits = solid.length ? raycaster.intersectObjects(solid, false).length : 0; raycaster.far = Infinity;
  return hits === 0;
}
