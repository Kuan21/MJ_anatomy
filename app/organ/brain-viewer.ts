import * as T from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {fourthVentricleGeometry} from './brain-reshape';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/examples/jsm/loaders/DRACOLoader.js';
import {mergeGeometries, mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {PointerTap} from '../pointer-tap';
import {framingDistance} from '../camera-framing';
import {BRAIN_GROUPS, describeBrainNode} from './brain-catalogue';
import {createFlowOverlay, type BloodFlowState, type FlowOverlay} from '../blood-flow/overlay';
import {flowId} from './brain-flow';
import type {CsfSource} from './csf-scene';
import {LABEL, classFields, partField, voxelize, type VoxelGrid, type VoxelInput} from './brain-voxels';
import {SCHEMATIC} from './brain-schematic';
import {FORNIX_BODY, midlineKind, mirrorX, splitFornixBody} from './brain-midline';
import {keepNear, loopSubdivide, nearMask} from './brain-smooth';
import {SECTION_AXES, type BrainPart, type BrainView, type BrainViewState} from './brain-types';

interface Callbacks {
  progress: (percent: number) => void;
  /** true while the smooth cut surface is being computed for the first cut (a few seconds on a slow device) */
  busy?: (busy: boolean) => void;
  ready: (parts: BrainPart[]) => void;
  error: (message: string) => void;
  pick: (id: string | null) => void;
}
/** Schematic (示意) structures are drawn in their own ochre so they are never mistaken for the real meshes. */
const SCHEMATIC_COLOR = '#d2b25f';
export const BRAIN_SELECT = {fill: '#5DB89A', edge: '#3E8E74'};
const GROUP_COLOR: Record<string, string> = {
  meninges: '#d9c9a3', frontal: '#cdb0a8', parietal: '#c9b4ad', temporal: '#c5aaa3', occipital: '#c1a7a6', limbic: '#c9a9ad', insula: '#c8a8a0', interlobar: '#c6aaa4', 'cortex-other': '#cbb2ab',
  cerebellum: '#c39b8f', brainstem: '#d6b79d', white: '#efe6d3', basal: '#b79d9d', diencephalon: '#c9a3ae', ventricles: '#7fb2d6', cranial: '#f2c200', arteries: '#c4414f', veins: '#4f7fbf',
};
/** Groups drawn as translucent shells so what lies inside them can be seen. */
const TRANSLUCENT: Record<string, number> = {meninges: .32, ventricles: .55};
/** Vessels shown together with the cranial nerve roots are drawn translucent, so a root running behind an artery or vein stays visible. */
const VESSEL_OVER_NERVES = .4;
const BODY_GROUPS = /^(frontal|parietal|temporal|occipital|limbic|insula|cortex-other|cerebellum)$/, CORTEX_GROUPS = /^(frontal|parietal|temporal|occipital|limbic|insula|cortex-other)$/;
/** Branches of the cranial nerves that belong to the face, jaw and dura, not to the brain: they are switched off when the viewer opens (the roots stay). */
const PERIPHERAL_NERVE = /^(?:buccal|mental|inferior alveolar|lingual) nerve$|^(?:anterior|posterior) division of mandibular nerve$|^meningeal branch of maxillary nerve$/i;
/** Smoothed with one Loop subdivision step: the cortex, the cerebellum and the brainstem. */
const SMOOTHED = /^(frontal|parietal|temporal|occipital|limbic|insula|cortex-other|cerebellum|brainstem)$/;
/** Cranial nerves are drawn from the brain out to this distance (cube of cells, about 1.2 cm, a little over 2 cm at a corner): the stretch before the nerve leaves the skull. */
const NERVE_REACH = .012;
/** While a deep structure is selected (white matter, basal nuclei, diencephalon, ventricles) the cortex and the meninges in front of it are drawn nearly transparent. */
const COVERING = /^(frontal|parietal|temporal|occipital|limbic|insula|interlobar|cortex-other|meninges)$/, COVER_OPACITY = .12, DEEP_GROUPS = /^(white|basal|diencephalon|ventricles)$/;
/** A selected deep structure is drawn even when its group is switched off (see `forced` in visibleIn); the info card uses this so it does not say "not in view" for a structure that is on screen. */
export const drawnWhenSelected = (group: string): boolean => DEEP_GROUPS.test(group);
/** Glass cortex: the cerebral cortex as a smooth translucent shell. Plain alpha blending (back faces, then front faces; no depth writes, no dot pattern), so the deep structures inside stay in view. */
const GLASS_GROUPS = /^(frontal|parietal|temporal|occipital|limbic|insula|interlobar|cortex-other)$/, GLASS_OPACITY = .14, GLASS_NERVE_OPACITY = .4, GLASS_WHITE_OPACITY = .22;
/** In glass mode the deep groups get stronger, distinct colours so they read through the shell. */
const GLASS_DEEP_COLOR: Record<string, string> = {basal: '#d9a23c', diencephalon: '#a77bd0', white: '#f4efe2', ventricles: '#4f9fe0', brainstem: '#dcb892', cerebellum: '#c8a094'};
const DRACO_PATH = `${import.meta.env.BASE_URL}draco/`;

/** Isolated viewer for the brain detail mode: sections with solid cut surfaces, layers, picking. It never touches the atlas scene. */
export function createBrainViewer(host: HTMLDivElement, callbacks: Callbacks) {
  const tap = new PointerTap();
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(32, 1, .002, 20);
  const renderer = new T.WebGLRenderer({antialias: true, alpha: false, stencil: true, powerPreference: 'low-power'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setClearColor('#cbd2d6');
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.localClippingEnabled = true;
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-label', '3D 腦部詳細模型。拖曳旋轉，滾輪或雙指縮放，點選構造查看名稱。');
  canvas.setAttribute('role', 'group');
  canvas.style.touchAction = 'none';
  host.appendChild(canvas);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = .15; controls.minDistance = .03; controls.maxDistance = 2; controls.enablePan = true;
  scene.add(new T.HemisphereLight('#ffffff', '#7b8e9c', 2.2));
  const key = new T.DirectionalLight('#fff6e6', 2.6); key.position.set(-1.5, 3, 4); scene.add(key);
  const fill = new T.DirectionalLight('#a8c8e3', 1.4); fill.position.set(3, 1, -3); scene.add(fill);

  const plane = new T.Plane(new T.Vector3(0, 0, 1), 0);
  const parts = new Map<string, BrainPart>(), meshes = new Map<string, T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>>();
  const capQuad = new T.PlaneGeometry(.4, .4);
  const core = new T.Box3(), whole = new T.Box3();
  const raycaster = new T.Raycaster();
  let state: BrainViewState | undefined, disposed = false, dirty = true, frame = 0, command = -1, loaded = false;

  const planeActive = () => !!state && state.section.axis !== 'none';
  const placePlane = () => {
    const s = state?.section;
    if (!s || s.axis === 'none') return false;
    const axis = SECTION_AXES[s.axis].index, lo = core.min.getComponent(axis), hi = core.max.getComponent(axis), at = lo + (hi - lo) * s.offset;
    const normal = new T.Vector3(); normal.setComponent(axis, s.flip ? -1 : 1);
    plane.set(normal, -normal.dot(new T.Vector3().setComponent(axis, at)));
    return true;
  };
  const keeps = (point: T.Vector3) => !planeActive() || plane.distanceToPoint(point) >= 0;

  // ---- solid cut surface: one quad on the cutting plane that looks up the voxel grid (see brain-voxels.ts)
  let grid: VoxelGrid | undefined, capMesh: T.Mesh | undefined, maskData: Uint8Array | undefined, building = false, fieldKey = '';
  let selectedData: Uint8Array | undefined, shownData: Uint8Array | undefined, classTextures: T.Data3DTexture[] = [], selectedTexture: T.Data3DTexture | undefined, shownTexture: T.Data3DTexture | undefined;
  const PALETTE: Record<number, string> = {
    [LABEL.cortexGrey]: '#a99390', [LABEL.cortexWhite]: '#f1eadc', [LABEL.cerebellumGrey]: '#b49187', [LABEL.cerebellumWhite]: '#efe3d2', [LABEL.brainstem]: '#d4c0ac',
    [LABEL.basal]: '#9d8685', [LABEL.diencephalon]: '#b59ba3', [LABEL.tract]: '#faf6ee', [LABEL.csf]: '#5f8fb4',
  };
  // Cut surfaces use the same smoothed geometry as the visible tissue.
  const nerveGeometry = new Map<string, {full: T.BufferGeometry; near: T.BufferGeometry}>();
  const buildCap = () => {
    if (grid || building) return;
    building = true;
    const inputs: VoxelInput[] = [];
    for (const [id, mesh] of meshes) {
      const part = parts.get(id)!, index = Number(id.slice(1));
      inputs.push({index, group: part.group, hemisphere: mesh.geometry.boundingBox!.getCenter(new T.Vector3()).x >= 0 ? 1 : -1, positions: mesh.geometry.getAttribute('position').array, indices: mesh.geometry.getIndex()?.array ?? null});
    }
    grid = voxelize(inputs);
    const volume = (data: Uint8Array, format: T.PixelFormat) => {
      const t = new T.Data3DTexture(data as unknown as Uint8Array<ArrayBuffer>, grid!.nx, grid!.ny, grid!.nz);
      t.format = format; t.type = T.UnsignedByteType; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.ClampToEdgeWrapping; t.unpackAlignment = 1; t.needsUpdate = true;
      return t;
    };
    const [c0, c1, c2] = classFields(grid);
    classTextures = [volume(c0, T.RGBAFormat), volume(c1, T.RGBAFormat), volume(c2, T.RedFormat)];
    selectedData = new Uint8Array(grid.nx * grid.ny * grid.nz); shownData = new Uint8Array(grid.nx * grid.ny * grid.nz).fill(255);
    selectedTexture = volume(selectedData, T.RedFormat); shownTexture = volume(shownData, T.RedFormat);
    maskData = new Uint8Array(new ArrayBuffer((parts.size + 1) * 4));
    const palette = Array.from({length: 10}, (_, i) => new T.Vector3(...(PALETTE[i] ? new T.Color(PALETTE[i]).toArray() : [0, 0, 0])));
    const selectedColor = new T.Color(BRAIN_SELECT.fill);
    const material = new T.ShaderMaterial({
      side: T.DoubleSide, transparent: true, depthWrite: true,
      uniforms: {uC0: {value: classTextures[0]}, uC1: {value: classTextures[1]}, uC2: {value: classTextures[2]}, uSel: {value: selectedTexture}, uShown: {value: shownTexture}, uOrigin: {value: new T.Vector3(...grid.origin)}, uInvSize: {value: new T.Vector3(1 / (grid.nx * grid.size), 1 / (grid.ny * grid.size), 1 / (grid.nz * grid.size))}, uPalette: {value: palette}, uSelected: {value: new T.Vector3(...selectedColor.toArray())}},
      vertexShader: 'varying vec3 vWorld; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      // Every field is sampled trilinearly, so outlines are smooth iso-contours: tissue where the summed class fields pass 0.5 (edge anti-aliased by the screen-space
      // gradient), the class with the largest share wins, and shares are sharpened (^6) so the grey/white boundary is a thin blend rather than a gradient.
      fragmentShader: `precision highp float; precision highp sampler3D;
        uniform sampler3D uC0; uniform sampler3D uC1; uniform sampler3D uC2; uniform sampler3D uSel; uniform sampler3D uShown; uniform vec3 uOrigin; uniform vec3 uInvSize; uniform vec3 uPalette[10]; uniform vec3 uSelected; varying vec3 vWorld;
        void main(){
          vec3 uvw = (vWorld - uOrigin) * uInvSize;
          if (any(lessThan(uvw, vec3(0.0))) || any(greaterThan(uvw, vec3(1.0)))) discard;
          vec4 a = texture(uC0, uvw), b = texture(uC1, uvw); float c = texture(uC2, uvw).r;
          float w[9]; w[0]=a.x; w[1]=a.y; w[2]=a.z; w[3]=a.w; w[4]=b.x; w[5]=b.y; w[6]=b.z; w[7]=b.w; w[8]=c;
          float tissue = 0.0; for (int k = 0; k < 9; k++) tissue += w[k];
          float shown = texture(uShown, uvw).r;
          float edge = max(fwidth(tissue), 0.02), edgeShown = max(fwidth(shown), 0.02);
          float alpha = smoothstep(0.5 - edge, 0.5 + edge, tissue) * smoothstep(0.5 - edgeShown, 0.5 + edgeShown, shown);
          if (alpha < 0.01) discard;
          float sum = 0.0, top = 0.0; vec3 col = vec3(0.0);
          for (int k = 0; k < 9; k++) { float p = pow(w[k] / max(tissue, 1e-4), 6.0); sum += p; top = max(top, p); col += p * uPalette[k + 1]; }
          col /= max(sum, 1e-6);
          col *= mix(0.84, 1.0, smoothstep(0.45, 0.9, top / max(sum, 1e-6)));
          float sel = texture(uSel, uvw).r, es = max(fwidth(sel), 0.02);
          col = mix(col, uSelected, smoothstep(0.5 - es, 0.5 + es, sel));
          gl_FragColor = vec4(col, alpha);
          gl_FragColor = linearToOutputTexel(gl_FragColor);
        }`,
    });
    capMesh = new T.Mesh(capQuad, material); capMesh.frustumCulled = false; capMesh.renderOrder = 5; capMesh.visible = false; scene.add(capMesh);
    building = false;
  };
  let scheduled = false;
  /** The first cut computes the volume fields; paint the busy notice first, then do the work. */
  const ensureCap = () => {
    if (grid || building || scheduled) return;
    scheduled = true; callbacks.busy?.(true);
    requestAnimationFrame(() => requestAnimationFrame(() => {scheduled = false; if (disposed) return; buildCap(); callbacks.busy?.(false); apply();}));
  };
  const fadedCover = new Set<string>();
  const INTERNAL = new Set(['white', 'basal', 'diencephalon', 'ventricles']);

  const visibleIn = (p: BrainPart) => {
    if (!state) return false;
    if (state.isolate) return state.isolate.includes(p.id);
    // a selected deep structure is shown even while its layer is switched off, so the selection can be seen (the cortex turns to glass for it); clearing the selection puts the layer back
    const forced = state.selectedIds.includes(p.id) && DEEP_GROUPS.test(p.group) && !state.hiddenParts.includes(p.id);
    if ((state.hiddenGroups.includes(p.group) && !forced) || state.hiddenParts.includes(p.id)) return false;
    return p.layer < 0 || p.layer >= state.peel;
  };
  const apply = () => {
    if (!state) return;
    const cutting = placePlane(), selected = new Set(state.selectedIds);
    if (cutting) ensureCap();
    // a selected deep structure that is switched on: whatever covers it fades, so the selection can be seen and clicked
    const fadeCover = [...selected].some(id => {const p = parts.get(id); return !!p && DEEP_GROUPS.test(p.group) && visibleIn(p);});
    // the cortex is a glass shell when the user asks for it or while a deep structure is selected
    const glass = !!state.glass || fadeCover;
    fadedCover.clear();
    for (const [id, mesh] of meshes) {
      const part = parts.get(id)!, on = selected.has(id);
      const nerve = nerveGeometry.get(id);
      if (nerve) mesh.geometry = state.fullNerves ? nerve.full : nerve.near;
      mesh.visible = visibleIn(part);
      const m = mesh.material, translucent = (part.group === 'arteries' || part.group === 'veins') && !state.hiddenGroups.includes('cranial') ? VESSEL_OVER_NERVES : glass && !on && GLASS_GROUPS.test(part.group) ? GLASS_OPACITY : glass && !on && part.group === 'cranial' ? GLASS_NERVE_OPACITY : glass && !on && part.group === 'white' ? GLASS_WHITE_OPACITY : fadeCover && !on && COVERING.test(part.group) ? COVER_OPACITY : TRANSLUCENT[part.group];
      if (glass && !on && GLASS_GROUPS.test(part.group) || fadeCover && !on && COVERING.test(part.group)) fadedCover.add(id);
      m.color.set(on ? BRAIN_SELECT.fill : part.schematic ? SCHEMATIC_COLOR : (glass ? GLASS_DEEP_COLOR[part.group] : undefined) ?? GROUP_COLOR[part.group] ?? '#cfae9a');
      m.emissive.set(on ? BRAIN_SELECT.fill : '#000000'); m.emissiveIntensity = on ? (glass ? .5 : .12) : 0;
      m.transparent = translucent !== undefined && !on; m.opacity = translucent !== undefined && !on ? translucent : 1; m.depthWrite = !m.transparent;
      m.roughness = glass && GLASS_GROUPS.test(part.group) ? .3 : .6;
      m.polygonOffset = on; m.polygonOffsetFactor = -3; m.polygonOffsetUnits = -3;
      const nextPlanes = cutting ? [plane] : []; if ((m.clippingPlanes?.length ?? 0) !== nextPlanes.length) m.needsUpdate = true; m.clippingPlanes = nextPlanes;
      if (maskData) {
        // the cut shows every tissue class; structures of the deep groups appear on it even while their surfaces are switched off
        const i = (Number(id.slice(1)) + 1) * 4, shown = state.isolate ? state.isolate.includes(id) : !state.hiddenParts.includes(id) && (INTERNAL.has(part.group) || visibleIn(part));
        maskData[i] = on ? 255 : 0; maskData[i + 1] = shown ? 255 : 0;
      }
    }
    if (grid && maskData && selectedTexture && shownTexture && selectedData && shownData) {
      // smooth per-part flags for the cut surface, rebuilt only when the selection or the visibility actually changed
      const key = [...meshes.keys()].map(id => (maskData![(Number(id.slice(1)) + 1) * 4] ? 's' : '') + (maskData![(Number(id.slice(1)) + 1) * 4 + 1] ? 'v' : '-')).join('');
      if (key !== fieldKey) {
        fieldKey = key;
        const sel = partField(grid, p => maskData![p * 4] > 0, 0), shown = partField(grid, p => maskData![p * 4 + 1] > 0, 1);
        selectedData.set(sel); shownData.set(shown); selectedTexture.needsUpdate = true; shownTexture.needsUpdate = true;
      }
    }
    if (capMesh) {
      capMesh.visible = cutting;
      if (cutting) {capMesh.position.copy(core.getCenter(new T.Vector3())).addScaledVector(plane.normal, -plane.normal.dot(core.getCenter(new T.Vector3())) - plane.constant); capMesh.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), plane.normal);}
    }
    dirty = true;
  };

  const frameModel = (view: BrainView, focus?: string[]) => {
    const direction = new T.Vector3(0, .05, 1);
    if (view === 'back') direction.set(0, .05, -1);
    if (view === 'left') direction.set(1, .05, 0);
    if (view === 'right') direction.set(-1, .05, 0);
    if (view === 'top') direction.set(0, 1, .12);
    if (view === 'bottom') direction.set(0, -1, .12);
    if (view === 'fit') direction.copy(camera.position).sub(controls.target).normalize();
    direction.normalize();
    const area = new T.Box3();
    const framed = focus?.length ? focus : state?.isolate?.length ? state.isolate : [];
    for (const id of framed) {const mesh = meshes.get(id); if (mesh) area.union(mesh.geometry.boundingBox!);}
    if (area.isEmpty()) area.copy(core);
    const centre = area.getCenter(new T.Vector3()), target = new T.Box3(area.min.clone().addScalar(-.008), area.max.clone().addScalar(.008));
    controls.target.copy(centre);
    camera.position.copy(centre).addScaledVector(direction, framingDistance(target, direction, camera.fov, camera.aspect, .88, .88));
    controls.update(); dirty = true;
  };

  const draco = new DRACOLoader(); draco.setDecoderPath(DRACO_PATH);
  const loader = new GLTFLoader(); loader.setDRACOLoader(draco);
  loader.load(`${import.meta.env.BASE_URL}models/brain.glb`, gltf => {
    if (disposed) return;
    gltf.scene.updateMatrixWorld(true);
    const list: BrainPart[] = [];
    // A node with several materials loads as a group of meshes: its pieces are merged into one geometry so a structure stays one selectable thing.
    // Midline structures stored as two halves (or one half) are collected here and added once, with no side (app/organ/brain-midline.ts).
    const midline = new Map<string, {raw: {name: string; cat: string; region: string; label: string; side: string}; pieces: T.BufferGeometry[]}>();
    const addPart = (raw: {name: string; cat: string; region: string; label: string; side: string}, pieces: T.BufferGeometry[]) => {
      const part = describeBrainNode(raw, list.length);
      if (!part) return;
      const merged = mergeGeometries(pieces, false)!;
      let geometry = /^fourth ventricle$/i.test(part.en) ? fourthVentricleGeometry(mergeVertices(merged, 1e-6)) : mergeVertices(merged, 1e-6);
      const coarse = geometry;
      if (SMOOTHED.test(part.group) && geometry.getIndex()) geometry = loopSubdivide(geometry);
      geometry.computeVertexNormals();
      geometry.computeBoundingBox(); geometry.computeBoundingSphere();
      const mesh = new T.Mesh(geometry, new T.MeshStandardMaterial({color: GROUP_COLOR[part.group] ?? '#cfae9a', roughness: .6, metalness: 0, side: T.DoubleSide}));
      mesh.userData.partId = part.id; mesh.userData.coarse = coarse; list.push(part); parts.set(part.id, part); meshes.set(part.id, mesh); scene.add(mesh);
      whole.union(geometry.boundingBox!);
      if (/^(frontal|parietal|temporal|occipital|limbic|insula|cortex-other|cerebellum|brainstem)$/.test(part.group)) core.union(geometry.boundingBox!);
    };
    const take = (node: T.Object3D) => {
      const x = node.userData ?? {};
      if (!x.bx_cat) return false;
      let pieces: T.BufferGeometry[] = [];
      node.traverse(o => {
        if (!(o instanceof T.Mesh)) return;
        const flat = o.geometry.getIndex() ? o.geometry.toNonIndexed() : o.geometry.clone(), ng = new T.BufferGeometry();
        ng.setAttribute('position', flat.getAttribute('position'));
        ng.applyMatrix4(o.matrixWorld); pieces.push(ng);
      });
      if (!pieces.length) return true;
      const raw = {name: node.name, cat: String(x.bx_cat), region: String(x.bx_region ?? ''), label: String(x.bx_label ?? ''), side: String(x.bx_side ?? '')};
      const kind = midlineKind(raw.label), hold = (label: string, from: T.BufferGeometry[]) => {
        const entry = midline.get(label) ?? midline.set(label, {raw: {...raw, name: label, label, side: 'median'}, pieces: []}).get(label)!;
        entry.pieces.push(...from);
      };
      if (kind === 'join') {hold(raw.label, pieces); return true;}
      if (kind === 'mirror') {hold(raw.label, [...pieces, ...mirrorX(pieces)]); return true;}
      if (kind === 'fornix') {const cut = splitFornixBody(pieces); hold(FORNIX_BODY, cut.body); pieces = cut.rest;}
      if (pieces.length) addPart(raw, pieces);
      return true;
    };
    const walk = (node: T.Object3D) => {if (!take(node)) for (const child of [...node.children]) walk(child);};
    walk(gltf.scene);
    for (const {raw, pieces} of midline.values()) addPart(raw, pieces);
    // Optional view crop near the brain; this distance mask is not an anatomical root boundary.
    // Keep full source geometry so complete paths can always be restored.
    {
      const clouds: number[][] = [];
      for (const [id, mesh] of meshes) {
        if (!SMOOTHED.test(parts.get(id)!.group)) continue;
        const a = (mesh.userData.coarse as T.BufferGeometry).getAttribute('position'), c: number[] = [];
        for (let i = 0; i < a.count; i++) c.push(a.getX(i), a.getY(i), a.getZ(i));
        clouds.push(c);
      }
      const mask = clouds.length ? nearMask(clouds, .003, NERVE_REACH) : null;
      if (mask) for (const [id, mesh] of meshes) {
        const part = parts.get(id)!;
        if (part.group !== 'cranial') continue;
        if (PERIPHERAL_NERVE.test(part.en)) {part.peripheral = true; continue;}
        const kept = mesh.geometry.getIndex() ? keepNear(mesh.geometry, mask) : null;
        if (!kept) {part.peripheral = true; continue;}
        kept.computeVertexNormals(); kept.computeBoundingBox(); kept.computeBoundingSphere();
        nerveGeometry.set(id, {full: mesh.geometry, near: kept}); mesh.geometry = kept;
      }
      whole.makeEmpty(); for (const mesh of meshes.values()) whole.union(mesh.geometry.boundingBox!);
    }
    // schematic structures the notes name but the model lacks
    const SIDE_ZH = {left: '左', right: '右', mid: ''} as const;
    for (const spec of SCHEMATIC) {
      const geometry = spec.build(), group = BRAIN_GROUPS.find(g => g.id === spec.group)!;
      const part: BrainPart = {id: `b${list.length}`, en: spec.en, zh: SIDE_ZH[spec.side] + spec.zh, side: spec.side, cat: 'schematic', region: '', group: spec.group, layer: group.layer, schematic: true};
      const mesh = new T.Mesh(geometry, new T.MeshStandardMaterial({color: SCHEMATIC_COLOR, roughness: .6, metalness: 0, side: T.DoubleSide}));
      mesh.userData.partId = part.id; list.push(part); parts.set(part.id, part); meshes.set(part.id, mesh); scene.add(mesh);
      whole.union(geometry.boundingBox!);
    }
    draco.dispose();
    if (core.isEmpty()) core.copy(whole);
    loaded = true; frameModel('front'); apply(); callbacks.ready(list);
  }, e => {if (e.total) callbacks.progress(Math.min(100, Math.round(e.loaded / e.total * 100)));}, () => callbacks.error('腦部模型未能載入，請重新載入。'));

  /** What the CSF animation needs from the loaded model: the ventricular system, the superior sagittal sinus and a point cloud of the brain surface. */
  const exportForCsf = (): CsfSource | null => {
    if (!loaded) return null;
    const pick = (test: (p: BrainPart) => boolean) => [...meshes].filter(([id]) => test(parts.get(id)!)).map(([, m]) => m.geometry);
    const cloud: number[] = [], stem: number[] = [];
    for (const [id, m] of meshes) {
      const g = parts.get(id)!.group;
      if (!BODY_GROUPS.test(g) && g !== 'brainstem') continue;
      const a = m.geometry.getAttribute('position'), out = g === 'brainstem' ? stem : cloud;
      for (let i = 0; i < a.count; i += 9) out.push(a.getX(i), a.getY(i), a.getZ(i));
    }
    const box = (test: (p: BrainPart) => boolean) => {const b = new T.Box3(); for (const g of pick(test)) b.union(g.boundingBox!); return b;};
    return {
      lateral: pick(p => /^lateral ventricle$/i.test(p.en)), choroid: pick(p => /^choroid plexus$/i.test(p.en)), third: pick(p => /^third ventricle$/i.test(p.en)),
      aqueduct: pick(p => /^aqueduct of midbrain$/i.test(p.en)), fourth: pick(p => /^fourth ventricle$/i.test(p.en)), sinus: pick(p => /^superior sagittal sinus$/i.test(p.en)),
      cloud: new Float32Array(cloud), stem: new Float32Array(stem), brainstem: box(p => p.group === 'brainstem'), cerebellum: box(p => p.group === 'cerebellum'), cerebrum: box(p => CORTEX_GROUPS.test(p.group)),
    };
  };

  // ---- blood-flow animation (app/blood-flow): nothing is built or redrawn while it is off
  let flow: FlowOverlay | null = null, flowState: BloodFlowState | undefined, flowTime = 0, flowSeen: BrainViewState | undefined;
  const flowParts = new Map<string, string>();
  const moveFlow = () => {
    const now = performance.now(), dt = Math.min(.1, (now - flowTime) / 1000); flowTime = now;
    if (!loaded || (!flow && !flowState)) return;
    if (!flow) {flow = createFlowOverlay(scene, host); for (const p of parts.values()) flowParts.set(flowId(p), p.id);}
    flow.resize(renderer.domElement.clientHeight, camera.fov);
    // the ribbons are not cut by the section plane, so no flow is drawn while the brain is cut open
    if (flow.update(flowState, dt, id => !!meshes.get(flowParts.get(id) ?? '')?.visible, !planeActive(), flowSeen !== state)) dirty = true;
    flowSeen = state;
  };
  const setFlow = (next: BloodFlowState | undefined) => {flowState = next; dirty = true;};

  const update = (next: BrainViewState) => {
    state = next;
    if (command !== next.command.id) {command = next.command.id; if (loaded) frameModel(next.command.view, next.command.focus);}
    if (loaded) apply();
  };

  const pickAt = (clientX: number, clientY: number) => {
    const rect = canvas.getBoundingClientRect();
    camera.updateMatrixWorld(); scene.updateMatrixWorld(true);
    raycaster.setFromCamera(new T.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, 1 - ((clientY - rect.top) / rect.height) * 2), camera);
    const visible = [...meshes.values()].filter(m => m.visible);
    let hitId: string | null = null, hitDistance = Infinity;
    const hits = raycaster.intersectObjects(visible, false).filter(h => keeps(h.point));
    // the faded cover is clicked only when nothing behind it is under the pointer
    const first = hits.find(h => !fadedCover.has(h.object.userData.partId as string)) ?? hits[0];
    if (first) {hitId = first.object.userData.partId as string; hitDistance = first.distance;}
    if (planeActive() && grid) {
      const point = raycaster.ray.intersectPlane(plane, new T.Vector3());
      if (point && raycaster.ray.origin.distanceTo(point) <= hitDistance + 1e-4) {
        const x = Math.floor((point.x - grid.origin[0]) / grid.size), y = Math.floor((point.y - grid.origin[1]) / grid.size), z = Math.floor((point.z - grid.origin[2]) / grid.size);
        if (x >= 0 && y >= 0 && z >= 0 && x < grid.nx && y < grid.ny && z < grid.nz) {
          const i = x + grid.nx * (y + grid.ny * z), owner = grid.part[i];
          if (grid.label[i] && owner && maskData && maskData[owner * 4 + 1]) return `b${owner - 1}`;
        }
      }
    }
    return hitId;
  };
  const down = (e: PointerEvent) => {if (e.button === 0) tap.down(e.pointerId, e.clientX, e.clientY, e.pointerType === 'touch' ? 10 : 5);};
  const move = (e: PointerEvent) => tap.move(e.pointerId, e.clientX, e.clientY);
  const up = (e: PointerEvent) => {if (tap.up(e.pointerId, e.clientX, e.clientY)) callbacks.pick(pickAt(e.clientX, e.clientY));};
  const cancel = (e: PointerEvent) => tap.cancel(e.pointerId);
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', cancel);
  const lost = (e: Event) => {e.preventDefault(); callbacks.error('3D 顯示已中斷，請重新載入頁面。');};
  canvas.addEventListener('webglcontextlost', lost);
  controls.addEventListener('change', () => {dirty = true;});
  let userMoved = false; controls.addEventListener('start', () => {userMoved = true;});
  const resize = () => {
    const rect = host.getBoundingClientRect();
    renderer.setSize(Math.max(1, rect.width), Math.max(1, rect.height));
    camera.aspect = Math.max(1, rect.width) / Math.max(1, rect.height); camera.updateProjectionMatrix();
    // a resize keeps the view the user set; only an untouched view is framed again
    if (loaded && !userMoved) frameModel('fit'); dirty = true;
  };
  const observer = new ResizeObserver(resize); observer.observe(host); resize();
  // frame hooks: the hearing animation of the ear detail mode draws its pulses and moves the camera from here (it borrows the loaded scene instead of loading a second brain)
  const frameHooks = new Set<() => void>();
  const render = () => {if (disposed) return; frame = requestAnimationFrame(render); controls.update(); for (const hook of frameHooks) hook(); moveFlow(); if (dirty) {renderer.render(scene, camera); dirty = false; flow?.names(camera, (state?.selectedIds ?? []).flatMap(id => {const p = parts.get(id); return p ? [flowId(p)] : [];}));}};
  render();
  return {
    update, exportForCsf, setFlow,
    /** For the screenshot scripts. */
    flowStats: () => flow?.stats(), flowSeek: (metres: number) => {flow?.seek(metres); dirty = true;},
    /** What the hearing animation needs from the loaded model (null until it is loaded): the scene, camera and orbit controls, the meshes by part id, a way to ask for a redraw and a per-frame hook. */
    hearing: () => loaded ? {scene, camera, controls, meshes, parts, invalidate: () => {dirty = true;}, onFrame: (hook: () => void) => {frameHooks.add(hook); return () => {frameHooks.delete(hook);};}} : null,
    /** Screenshots and tests: the canvas as it is drawn now. */
    get canvas() {return canvas;},
    dispose() {
      disposed = true; flow?.dispose(); cancelAnimationFrame(frame); observer.disconnect(); controls.dispose(); draco.dispose();
      canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', cancel); canvas.removeEventListener('webglcontextlost', lost);
      const geometries = new Set<T.BufferGeometry>();
      for (const mesh of meshes.values()) {geometries.add(mesh.geometry); if (mesh.userData.coarse) geometries.add(mesh.userData.coarse); mesh.material.dispose();}
      for (const nerve of nerveGeometry.values()) {geometries.add(nerve.full); geometries.add(nerve.near);}
      for (const geometry of geometries) geometry.dispose();
      nerveGeometry.clear();
      capMesh?.material instanceof T.Material && capMesh.material.dispose();
      capQuad.dispose(); renderer.dispose(); canvas.remove();
    },
  };
}
