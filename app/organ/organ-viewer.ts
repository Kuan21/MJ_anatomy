import * as T from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {PointerTap} from '../pointer-tap';
import {framingDistance} from '../camera-framing';
import {decodeModelResponse} from '../model-download';
import type {OrganDef, OrganPartDef, OrganView, OrganViewState} from './organ-types';

interface ManifestPart {id: string; vertexCount: number; indexCount: number; bounds: [number[], number[]]; positions: number; normals: number; indices: number; triZone?: number; triLine?: number}
interface Manifest {bytes: number; gzip: string; parts: ManifestPart[]}
interface Callbacks {progress: (percent: number) => void; ready: () => void; error: (message: string) => void; pick: (key: string | null) => void}

export const ORGAN_SELECT = {fill: '#5DB89A', emissive: '#1f6b52'};
/** Thin line of an edge term (greater or lesser curvature, notch, lower border): one light lavender for every organ, whether or not it is selected (user 2026-11-22). */
export const ORGAN_EDGE_LINE = {fill: '#b39ddb', emissive: '#2a2140'};
const CUT_COLOR = '#d9928a';
/** Share of the canvas (width and height) the organ may fill in the opening view. */
const ORGAN_FILL = .7;

/** Each cut removes the half that faces the camera that looks into it: sagittal from the body's right, coronal from the front, horizontal from above. */
export const ORGAN_CUT: Record<'sagittal' | 'coronal' | 'horizontal', {flip: boolean; view: OrganView}> = {sagittal: {flip: false, view: 'right'}, coronal: {flip: true, view: 'front'}, horizontal: {flip: true, view: 'top'}};
const AXIS = {sagittal: new T.Vector3(1, 0, 0), coronal: new T.Vector3(0, 0, 1), horizontal: new T.Vector3(0, 1, 0)};

/** The angle at each corner of each triangle (three per triangle). */
export function cornerAngles(position: ArrayLike<number>, index: ArrayLike<number>): Float32Array {
  const out = new Float32Array(index.length);
  for (let t = 0; t < index.length; t += 3) for (let k = 0; k < 3; k++) {
    const o = index[t + k] * 3, a = index[t + (k + 1) % 3] * 3, b = index[t + (k + 2) % 3] * 3;
    const ux = position[a] - position[o], uy = position[a + 1] - position[o + 1], uz = position[a + 2] - position[o + 2], wx = position[b] - position[o], wy = position[b + 1] - position[o + 1], wz = position[b + 2] - position[o + 2];
    const l = Math.hypot(ux, uy, uz) * Math.hypot(wx, wy, wz); out[t + k] = l ? Math.acos(Math.max(-1, Math.min(1, (ux * wx + uy * wy + uz * wz) / l))) : 0;
  }
  return out;
}

/** Share of a surface marking at each vertex of its host: the part of the corner angles round the vertex that belongs to triangles carrying the marking (angles, so
 *  that a fan of thin triangles at the vertex does not outweigh the rest), then averaged with the neighbours `passes` times. The marking is drawn where the share,
 *  interpolated over the triangles, passes a threshold, so its border runs across the triangles instead of following their edges in steps, and a lone unmarked
 *  triangle inside it is covered. The shares of all the labels of a host add up to one at every vertex. */
export function markShare(index: ArrayLike<number>, vertexCount: number, angles: Float32Array, labels: Uint8Array, values: number[], passes: number): Float32Array {
  const hit = new Float32Array(vertexCount), all = new Float32Array(vertexCount);
  for (let t = 0; t < labels.length; t++) { const inside = values.includes(labels[t]); for (let k = 0; k < 3; k++) { const v = index[t * 3 + k], ang = angles[t * 3 + k]; all[v] += ang; if (inside) hit[v] += ang; } }
  let w = hit.map((h, v) => all[v] ? h / all[v] : 0);
  for (let k = 0; k < passes; k++) {
    const sum = new Float32Array(vertexCount), cnt = new Float32Array(vertexCount);
    for (let t = 0; t < labels.length; t++) for (let j = 0; j < 3; j++) { const a = index[t * 3 + j], b = index[t * 3 + (j + 1) % 3]; sum[a] += w[b]; cnt[a]++; sum[b] += w[a]; cnt[b]++; }
    w = w.map((x, v) => cnt[v] ? .5 * x + .5 * sum[v] / cnt[v] : x);
  }
  return w;
}

/** Which faces of a host to draw its markings on: the outer side of a closed surface (front faces when it is wound outwards, back faces when inwards); both sides of
 *  an open sheet. Drawing only the outer side keeps a marking on the far side of a see-through organ, or on an inner wall, from showing through it as a dark patch. */
export function outerSide(position: ArrayLike<number>, index: ArrayLike<number>): T.Side {
  const n = position.length / 3, edges = new Set<number>(); let vol = 0;
  for (let t = 0; t < index.length; t += 3) {
    const a = index[t], b = index[t + 1], c = index[t + 2]; edges.add(a * n + b); edges.add(b * n + c); edges.add(c * n + a);
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = [a, b, c].flatMap(v => [position[v * 3], position[v * 3 + 1], position[v * 3 + 2]]);
    vol += (ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx)) / 6;
  }
  for (let t = 0; t < index.length; t += 3) for (let k = 0; k < 3; k++) if (!edges.has(index[t + (k + 1) % 3] * n + index[t + k])) return T.DoubleSide;
  return vol >= 0 ? T.FrontSide : T.BackSide;
}

/** Isolated viewer of one organ detail mode (any organ package built by scripts/build-organ-atlas.mjs). It never touches the atlas scene. */
export function createOrganViewer(host: HTMLDivElement, def: OrganDef, callbacks: Callbacks) {
  const tap = new PointerTap(), abort = new AbortController();
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(32, 1, .002, 20);
  const renderer = new T.WebGLRenderer({antialias: true, alpha: false, stencil: !!def.partCuts, powerPreference: 'low-power', preserveDrawingBuffer: false});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setClearColor('#cbd2d6'); renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1; renderer.localClippingEnabled = true;
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-label', `3D ${def.zh}詳細模型。拖曳旋轉，滾輪或雙指縮放，點選構造查看名稱。`); canvas.setAttribute('role', 'group'); canvas.style.touchAction = 'none';
  host.appendChild(canvas);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = .15; controls.minDistance = .02; controls.maxDistance = 2; controls.enablePan = true;
  scene.add(new T.HemisphereLight('#ffffff', '#7b8e9c', 2.1));
  const key = new T.DirectionalLight('#fff6e6', 2.5); key.position.set(-1.5, 3, 4); scene.add(key);
  const fill = new T.DirectionalLight('#a8c8e3', 1.3); fill.position.set(3, 1, -3); scene.add(fill);
  const raycaster = new T.Raycaster(), plane = new T.Plane(new T.Vector3(1, 0, 0), 0);
  // the one place where the section plane is given to a material (every cut surface of this viewer goes through it)
  const setClip = (mat: T.Material, on: boolean) => { mat.clippingPlanes = on ? [plane] : []; };
  type Item = {def: OrganPartDef; mesh: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>; cap?: T.Mesh; stencil?: {back: T.Mesh; front: T.Mesh; quad: T.Mesh<T.PlaneGeometry, T.MeshStandardMaterial>}; box: T.Box3; host?: Item; faint?: boolean};
  const items = new Map<string, Item>(), hostLabels = new Map<string, {zone?: Uint8Array; line?: Uint8Array}>(), markFor = new Map<string, string>();
  const core = new T.Box3(), opening = new T.Box3();
  const groups = new Map(def.groups.map(g => [g.id, g]));
  let state: OrganViewState | undefined, disposed = false, dirty = true, frame = 0, command = -1, loaded = false, userMoved = false;

  const isHidden = (it: Item) => {
    if (!state) return false;
    const d = it.def, g = groups.get(d.group);
    if (g && g.layer >= 0 && g.layer < state.peel) return true;
    return state.hiddenGroups.includes(d.group) || state.hiddenParts.includes(d.key) || (!!it.host && state.hiddenParts.includes(it.host.def.key));
  };
  const apply = () => {
    if (!state) return;
    const sel = new Set(state.selectedIds), forced = new Set<string>(), keepOwn = new Set<string>();
    for (const k of state.selectedIds) { const q = def.parts.find(x => x.key === k); for (const m of q?.members ?? []) { sel.add(m); forced.add(m); if (q?.memberColors) keepOwn.add(m); } }
    const iso = state.isolate, ghosts = new Set(state.ghost), glassGroups = def.glassGroups ?? ['wall'];
    const clip = state.section.axis !== 'none';
    if (clip) {
      const axis = state.section.axis as 'sagittal' | 'coronal' | 'horizontal', a = AXIS[axis], lo = core.min.getComponent(a.x ? 0 : a.y ? 1 : 2), hi = core.max.getComponent(a.x ? 0 : a.y ? 1 : 2);
      const at = lo + (hi - lo) * state.section.offset, sign = state.section.flip ? -1 : 1;
      plane.normal.copy(a).multiplyScalar(sign); plane.constant = -sign * at;
    }
    for (const it of items.values()) {
      const d = it.def, ghost = ghosts.has(d.group) && !d.mark, selected = sel.has(d.key), hidden = isHidden(it) && !ghost && !forced.has(d.key) && !(selected && groups.get(d.group)?.showSelected), glass = state.glass && glassGroups.includes(d.group) && !d.mark;
      let visible = !hidden;
      if (visible && it.def.mark?.channel === 'zone') visible = state.zones || selected;
      // a position term (curvature, notch, surface) is only a name for part of the outline: its thin line is drawn only while it is selected
      if (visible && d.term) visible = selected;
      // isolate: only the chosen structures; a chosen marking keeps its host as a faint shell
      let opacity = d.opacity ?? 1;
      if (ghost) opacity = selected ? .4 : .16; else if (glass) opacity = Math.min(opacity, selected ? .5 : .3);
      it.faint = ghost || glass;
      if (iso?.length && visible) {
        const chosen = iso.includes(d.key), hostOfChosen = iso.some(k => items.get(k)?.host === it);
        if (!chosen) { if (hostOfChosen) opacity = .22; else visible = false; }
      }
      it.mesh.visible = visible;
      const m = it.mesh.material;
      setClip(m, clip); const edge = !!d.term && d.mark?.channel === 'line', look = edge ? ORGAN_EDGE_LINE : selected && !keepOwn.has(d.key) ? ORGAN_SELECT : null;
      m.color.set(look ? look.fill : d.color); m.emissive.set(look ? look.emissive : '#000000');
      m.opacity = opacity; m.transparent = opacity < 1; m.depthWrite = opacity >= .6;
      if (it.cap) { it.cap.visible = visible && clip && opacity >= 1 && !d.mark; setClip(it.cap.material as T.Material, clip); }
      if (it.stencil) {
        const on = visible && clip && opacity >= 1 && !d.mark, st = it.stencil;
        st.back.visible = st.front.visible = st.quad.visible = on;
        setClip(st.back.material as T.Material, clip); setClip(st.front.material as T.Material, clip);
        if (on) {
          const centre = it.box.getCenter(new T.Vector3()); plane.projectPoint(centre, st.quad.position);
          st.quad.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), plane.normal);
          const size = it.box.getSize(new T.Vector3()).length() * 1.2; st.quad.scale.set(size, size, 1);
        }
      }
    }
    dirty = true;
  };

  const frameModel = (view: OrganView, focus?: string[]) => {
    const dir = new T.Vector3(0, .05, 1);
    if (view === 'back') dir.set(0, .05, -1); if (view === 'left') dir.set(1, .05, 0); if (view === 'right') dir.set(-1, .05, 0);
    if (view === 'top') dir.set(0, 1, .12); if (view === 'bottom') dir.set(0, -1, .12);
    if (view === 'fit') dir.copy(camera.position).sub(controls.target).normalize();
    dir.normalize();
    const area = new T.Box3(), framed = focus?.length ? focus : state?.isolate?.length ? state.isolate : [];
    for (const k of framed) { const it = items.get(k); if (it) area.union(it.box); }
    if (area.isEmpty()) area.copy(opening);
    const centre = area.getCenter(new T.Vector3()), target = new T.Box3(area.min.clone().addScalar(-.004), area.max.clone().addScalar(.004));
    controls.target.copy(centre);
    // the whole organ fills about two thirds of the canvas, so the neighbouring structures shown with it stay in view; a focused structure is framed closer
    const fill = focus?.length || state?.isolate?.length ? .86 : ORGAN_FILL;
    camera.position.copy(centre).addScaledVector(dir, framingDistance(target, dir, camera.fov, camera.aspect, fill, fill));
    controls.update(); dirty = true;
  };

  (async () => {
    try {
      const base = import.meta.env.BASE_URL, manifest = await (await fetch(base + def.manifest, {signal: abort.signal})).json() as Manifest;
      callbacks.progress(5);
      const bin = await decodeModelResponse(await fetch(base + manifest.gzip, {signal: abort.signal}), manifest.bytes, true, () => callbacks.progress(40));
      if (disposed) return;
      const byId = new Map(manifest.parts.map(p => [p.id, p]));
      const geoms = new Map<string, T.BufferGeometry>();
      for (const p of manifest.parts) {
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.BufferAttribute(new Float32Array(bin, p.positions, p.vertexCount * 3), 3));
        g.setAttribute('normal', new T.BufferAttribute(new Int16Array(bin, p.normals, p.vertexCount * 3), 3, true));
        g.setIndex(new T.BufferAttribute(new Uint32Array(bin, p.indices, p.indexCount), 1));
        g.computeBoundingBox(); geoms.set(p.id, g);
        if (p.triZone !== undefined || p.triLine !== undefined) hostLabels.set(p.id, {zone: p.triZone !== undefined ? new Uint8Array(bin, p.triZone, p.indexCount / 3) : undefined, line: p.triLine !== undefined ? new Uint8Array(bin, p.triLine, p.indexCount / 3) : undefined});
      }
      // a marking lies on its host's own triangles and is drawn over them with a small depth offset (it grows with the slope, so it also holds where the surface is
      // seen at a grazing angle); only the outer side of a closed host carries the marking, so the offset cannot pull a marking on the far side or on an inner wall
      // in front of the near surface; a position term is drawn over the other markings of the same triangles (a surface of the liver over its lobes)
      const makeMat = (d: OrganPartDef, side: T.Side = T.DoubleSide) => new T.MeshStandardMaterial({color: d.color, roughness: .55, metalness: 0, side, polygonOffset: !!d.mark, polygonOffsetFactor: d.mark ? (d.term ? -2 : -1) : 0, polygonOffsetUnits: d.mark ? (d.term ? -4 : -2) : 0});
      // the marking's share per vertex reaches the fragment shader, which draws the marking only where the share passes a threshold: the border then runs across the
      // triangles instead of along their stepped edges. Zones (whose labels zigzag along their borders) are smoothed more; strips (cut by a plane or a distance in
      // the builders) hardly at all, since smoothing on an uneven mesh would make their straight borders wavy. The shares of all the labels of a host add up to one at
      // every vertex, so two neighbouring zones cut just under one half meet without a gap
      const markMat = (d: OrganPartDef, side: T.Side, peak: number) => { const m = makeMat(d, side), cut = Math.min(d.mark!.channel === 'zone' ? .46 : .45, peak * .6).toFixed(3);
        m.onBeforeCompile = sh => {
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float markShare;\nvarying float vMarkShare;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMarkShare = markShare;');
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vMarkShare;').replace('#include <alphatest_fragment>', `if (vMarkShare < ${cut}) discard;\n#include <alphatest_fragment>`);
        };
        m.customProgramCacheKey = () => `mark-${cut}`; return m; };
      const hostSide = new Map<string, T.Side>(), hostAngles = new Map<string, Float32Array>();
      for (const d of def.parts) {
        if (d.cardOnly) continue;
        if (d.mark) continue;
        const g = geoms.get(d.key); if (!g || !byId.has(d.key)) throw new Error(`organ package lacks ${d.key}`);
        const mesh = new T.Mesh(g, makeMat(d)); mesh.userData.key = d.key; scene.add(mesh);
        if (def.partCuts) {
          // each part has its own cut surface in its own colour: the inside of the part is found with the stencil buffer (back faces count up, front faces count down behind the cut plane) and a plane
          // drawn where the count is not zero closes the cut. The parts of one organ do not overlap, so the cut shows each layer (cortex, columns, pyramids, sinus, calyces, vessels) in its own colour; if two
          // overlap, the one in the deeper layer is drawn over the other.
          const layer = groups.get(d.group)?.layer ?? 0, order = 10 + (8 - layer) * 3;
          const stencilMat = (side: T.Side, op: T.StencilOp) => new T.MeshBasicMaterial({side, depthWrite: false, depthTest: false, colorWrite: false, stencilWrite: true, stencilFunc: T.AlwaysStencilFunc, stencilFail: op, stencilZFail: op, stencilZPass: op});
          const back = new T.Mesh(g, stencilMat(T.BackSide, T.IncrementWrapStencilOp)), front = new T.Mesh(g, stencilMat(T.FrontSide, T.DecrementWrapStencilOp));
          const quadMat = new T.MeshStandardMaterial({color: new T.Color(d.color).lerp(new T.Color('#ffffff'), .06), roughness: .8, side: T.DoubleSide, depthFunc: T.LessEqualDepth, stencilWrite: true, stencilRef: 0, stencilFunc: T.NotEqualStencilFunc, stencilFail: T.ReplaceStencilOp, stencilZFail: T.ReplaceStencilOp, stencilZPass: T.ReplaceStencilOp});
          const quad = new T.Mesh(new T.PlaneGeometry(1, 1), quadMat);
          for (const o of [back, front]) { o.visible = false; o.renderOrder = order; o.frustumCulled = false; scene.add(o); }
          quad.visible = false; quad.renderOrder = order + 1; quad.frustumCulled = false; scene.add(quad);
          items.set(d.key, {def: d, mesh, stencil: {back, front, quad}, box: g.boundingBox!.clone()});
        } else {
          const cap = new T.Mesh(g, new T.MeshStandardMaterial({color: CUT_COLOR, roughness: .8, side: T.BackSide})); cap.visible = false; scene.add(cap);
          items.set(d.key, {def: d, mesh, cap, box: g.boundingBox!.clone()});
        }
        if (def.coreGroups.includes(d.group)) core.union(g.boundingBox!);
      }
      for (const d of def.parts) {
        if (!d.mark) continue;
        const host = items.get(d.mark.host); if (!host) throw new Error(`mark host ${d.mark.host} missing`);
        const lab = hostLabels.get(d.mark.host)?.[d.mark.channel]; if (!lab) throw new Error(`no ${d.mark.channel} labels on ${d.mark.host}`);
        const src = host.mesh.geometry.getIndex()!.array as Uint32Array, idx: number[] = [], box = new T.Box3(), pos = host.mesh.geometry.getAttribute('position');
        if (!hostAngles.has(d.mark.host)) hostAngles.set(d.mark.host, cornerAngles(pos.array, src));
        const share = markShare(src, pos.count, hostAngles.get(d.mark.host)!, lab, d.mark.values, d.mark.channel === 'zone' ? 6 : 1), peak = share.reduce((a, x) => Math.max(a, x), 0);
        if (!hostSide.has(d.mark.host)) hostSide.set(d.mark.host, outerSide(pos.array, src));
        for (let t = 0; t < lab.length; t++) if (share[src[t * 3]] > peak * .15 || share[src[t * 3 + 1]] > peak * .15 || share[src[t * 3 + 2]] > peak * .15) for (let k = 0; k < 3; k++) { const v = src[t * 3 + k]; idx.push(v); box.expandByPoint(new T.Vector3().fromBufferAttribute(pos, v)); }
        if (!idx.length) throw new Error(`mark ${d.key} has no triangles`);
        const g = new T.BufferGeometry(); g.setAttribute('position', pos); g.setAttribute('normal', host.mesh.geometry.getAttribute('normal')); g.setAttribute('markShare', new T.BufferAttribute(share, 1)); g.setIndex(idx);
        const mesh = new T.Mesh(g, markMat(d, hostSide.get(d.mark.host)!, peak)); mesh.userData.key = d.key; mesh.renderOrder = d.term ? 2 : 1; scene.add(mesh);
        items.set(d.key, {def: d, mesh, box, host});
        // a click on the surface picks the part (a lobe), not a position term that shares its triangles
        for (const v of d.mark.values) { const k = `${d.mark.host}|${d.mark.channel}|${v}`; if (!d.term || !markFor.has(k)) markFor.set(k, d.key); }
      }
      if (core.isEmpty()) for (const it of items.values()) core.union(it.box);
      opening.copy(core); for (const k of def.frameParts ?? []) { const it = items.get(k); if (!it) throw new Error(`frame part ${k} missing`); opening.union(it.box); }
      loaded = true; frameModel('front'); apply(); callbacks.ready();
    } catch (e) { if (!disposed) callbacks.error(`${def.zh}模型未能載入，請重新載入。`); }
  })();

  const update = (next: OrganViewState) => {
    state = next;
    if (command !== next.command.id) { command = next.command.id; if (loaded) frameModel(next.command.view, next.command.focus); }
    if (loaded) apply();
  };

  const pickAt = (clientX: number, clientY: number): string | null => {
    const rect = canvas.getBoundingClientRect();
    camera.updateMatrixWorld(); scene.updateMatrixWorld(true);
    raycaster.setFromCamera(new T.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, 1 - ((clientY - rect.top) / rect.height) * 2), camera);
    const clip = state?.section.axis !== 'none';
    const targets = [...items.values()].filter(it => it.mesh.visible && !it.host).map(it => it.mesh);
    // a cut hides the half that is clipped: ignore hits on it
    // a see-through shell (glass wall or faint context) never blocks what lies behind it: the first solid structure on the ray wins, and the shell is chosen only when nothing solid is there
    const hits = raycaster.intersectObjects(targets, false).filter(h => !clip || plane.distanceToPoint(h.point) >= 0);
    const hit = hits.find(h => !items.get(h.object.userData.key as string)?.faint) ?? hits.find(h => !(state?.ghost ?? []).includes(items.get(h.object.userData.key as string)?.def.group ?? ''));
    if (!hit) return null;
    const hostKey = hit.object.userData.key as string, lab = hostLabels.get(hostKey);
    if (lab && hit.faceIndex != null) {
      const visibleKey = (channel: 'zone' | 'line', v: number) => { const k = markFor.get(`${hostKey}|${channel}|${v}`); return k && items.get(k)?.mesh.visible ? k : null; };
      const l = lab.line?.[hit.faceIndex] ?? 0, z = lab.zone?.[hit.faceIndex] ?? 0;
      const byLine = l ? visibleKey('line', l) : null; if (byLine) return byLine;
      // zones are clickable even while their colours are off, unless the zone marking itself is peeled or hidden
      const zoneKey = z ? markFor.get(`${hostKey}|zone|${z}`) : null;
      if (zoneKey && state && !isHidden(items.get(zoneKey)!)) return zoneKey;
    }
    return hostKey;
  };
  const down = (e: PointerEvent) => { if (e.button === 0) tap.down(e.pointerId, e.clientX, e.clientY, e.pointerType === 'touch' ? 10 : 5); };
  const move = (e: PointerEvent) => tap.move(e.pointerId, e.clientX, e.clientY);
  const up = (e: PointerEvent) => { if (tap.up(e.pointerId, e.clientX, e.clientY)) callbacks.pick(pickAt(e.clientX, e.clientY)); };
  const cancel = (e: PointerEvent) => tap.cancel(e.pointerId);
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', cancel);
  const lost = (e: Event) => { e.preventDefault(); callbacks.error('3D 顯示已中斷，請重新載入頁面。'); };
  canvas.addEventListener('webglcontextlost', lost);
  controls.addEventListener('change', () => { dirty = true; }); controls.addEventListener('start', () => { userMoved = true; });
  const resize = () => {
    const rect = host.getBoundingClientRect();
    renderer.setSize(Math.max(1, rect.width), Math.max(1, rect.height)); camera.aspect = Math.max(1, rect.width) / Math.max(1, rect.height); camera.updateProjectionMatrix();
    if (loaded && !userMoved) frameModel('fit'); dirty = true;
  };
  const observer = new ResizeObserver(resize); observer.observe(host); resize();
  const render = () => { if (disposed) return; frame = requestAnimationFrame(render); controls.update(); if (dirty) { renderer.render(scene, camera); dirty = false; } };
  render();
  return {
    update, get canvas() { return canvas; },
    dispose() {
      disposed = true; abort.abort(); cancelAnimationFrame(frame); observer.disconnect(); controls.dispose();
      canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', cancel); canvas.removeEventListener('webglcontextlost', lost);
      const geometries = new Set<T.BufferGeometry>();
      for (const it of items.values()) { geometries.add(it.mesh.geometry); it.mesh.material.dispose(); (it.cap?.material as T.Material | undefined)?.dispose(); if (it.stencil) { (it.stencil.back.material as T.Material).dispose(); (it.stencil.front.material as T.Material).dispose(); it.stencil.quad.material.dispose(); it.stencil.quad.geometry.dispose(); } }
      for (const g of geometries) g.dispose();
      renderer.dispose(); canvas.remove();
    },
  };
}
