import * as T from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {seededRandom} from './seeded';
import {fetchModelBuffer, loadMissingChunks} from '../model-download';
import {PointerTap} from '../pointer-tap';
import {framingDistance} from '../camera-framing';
import {AREA_SCREEN, answerOffCentre, areaBounds, areaMembers} from './area-frame';
import {coversBrainTarget, type BrainLayer} from './brain';
import {coversEarTarget} from './ear';
import {coversEyeTarget} from './eye';
import {coversOrganTarget} from './organs';
import {ORGAN_IDS} from '../organ/organ-ids';
import {coversHeadNeckTarget} from './headneck';
import {coversTrunkTarget} from './trunk';
import {SPACES} from '../mj-spaces';
import {SPACE_OPENING_MARGIN, openingView} from './spaces';
import {isNeighbour, needleHolds, needleScale, planNeedle, shaftLength, type NeedleInput, type NeedlePlan} from './needle';
import {QUIZ_REGIONS, QUIZ_SYSTEMS, REFERENCE_TARGET_SYSTEMS, focusStructures, isReferenceOrgan, targetMeshOwners, ownerMuscleNames, regionSections, sceneStructures, withMarkHosts, type QuizCatalogue, type SceneFocus, type QuizSection, type QuizSide, type QuizStructure} from './catalogue';

export type QuizView = 'front' | 'back' | 'side' | 'medial' | 'top' | 'bottom' | 'fit' | 'answer' | 'space' | 'random' | 'direction' | 'know' | 'area';
export interface QuizViewState {
  key: string;
  target: QuizStructure;
  section: QuizSection;
  side: QuizSide;
  answered: boolean;
  pickedId: string | null;
  hidden: string[];
  context: boolean;
  peeling: boolean;
  /** `direction` (view 'direction'): look at the target from this direction (from the target towards the camera); the mock exam review uses the direction a station was asked from. */
  command: {id: number; view: QuizView; direction?: [number, number, number]};
  /** Levels 2 and 3 (學習關卡, 看結構寫名稱): the target is painted violet with a glowing outline, nothing can be picked, and the camera chooses a random view where the target can be seen. */
  mode?: 'find' | 'name';
  /** Level 2: how clear the surrounding structures are (0 faint … 1 solid). */
  clarity?: number;
  /** Level 2: show only the target. */
  only?: boolean;
  /** Level 2: the neighbouring structures the learner clicked in the answer card (several at once, each in its own light blue). */
  highlightIds?: string[];
  /** Level 2 (學習關卡): the opening view is deterministic (the same seed always gives the same direction); `apart` makes it a clearly different direction from the one the seed gives without it (round 3). */
  lesson?: {seed: string; apart: boolean};
  /** 學習「認識」: the camera opens zoomed on the target itself (from a direction where most of it is seen) and whatever stands in front of it is drawn as faint glass. Every other step and mode opens on the region or section, never on the answer. */
  zoom?: 'target' | 'area';
  /** 拉近猜: with zoom 'target', the camera distance is this factor of the distance that frames the target (below 1 is closer, above 1 is wider; the same direction at every stage). Not set: the framing is as it was. */
  zoomScale?: number;
  /** With `zoom`: the opening view starts on the whole region and flies to the target in about 0.6 s (看結構寫名稱; 學習「認識」 opens on the target at once). */
  fly?: boolean | 'previous';
  /** Mock exam: the target is not painted; a thin needle is stuck into a point of its surface that can be seen from the opening view (mode 'name'). */
  pin?: boolean;
  /** Show the model as soon as the target and the bones around it are in (`shown`), and bring in the rest in the background: `ready` (the question can be answered) then follows
   * when everything the question needs is loaded (find mode) or at once (name mode, where nothing can be picked). Without it the question waits for all packages (mock exam). */
  progressive?: boolean;
  /** Mode 'name' only: draw the target, the bones, the structures nearest to the target (`focus.count`), not every faint structure of the region (nothing is picked, so no candidate is missing). */
  focus?: SceneFocus;
  /** The question after this one: its packages are fetched in the background once this one is complete (never ahead of the current question). `focus` is the reduced scene it will be drawn with;
   * `warm` names the scene of the step after it (the questions where structures are picked need every candidate), whose packages follow at low priority so that step finds them in memory. */
  next?: {catalogue: QuizCatalogue; target: QuizStructure; focus?: SceneFocus; warm?: QuizStructure};
}
interface Callbacks {
  ready: (key: string, value: boolean) => void;
  /** The target and its surroundings are drawn: the loading cover can go (the rest may still be coming in). */
  shown?: (key: string, value: boolean) => void;
  progress: (loaded: number, total: number) => void;
  error: (message: string) => void;
  pick: (id: string) => void;
  miss: () => void;
  keyboard: (message: string) => void;
  /** The direction the camera now looks from (from the model towards the camera), after a random opening view or a 換角度: the mock exam keeps it with the station. */
  direction?: (key: string, direction: [number, number, number]) => void;
  /** The mock exam needle of the station: placed by the rules (ok) or not (reasons: near-same-kind, not-middle, shaft-crosses, deep-target). */
  needle?: (key: string, ok: boolean, reasons: string[]) => void;
}
type AnatomyMesh = T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
/** Correct / wrong feedback colours: deep, opaque and outlined so they read on the light stage and on red muscle alike. */
export const FEEDBACK = {
  correct: {fill: '#5DB89A', edge: '#3E8E74'},
  wrong: {fill: '#D6304A', edge: '#A8243A'},
  /** Level 2 target: violet body with a lighter violet glow around it (no body-system colour is violet; see scripts/test-target-highlight-colour.mjs). */
  target: {fill: '#9B30FF', edge: '#C9A4FF'},
};
/** Neighbouring structures: a pale sky blue laid over the model's own colour and shading, thin blue outline. Several at once take lighter or deeper shades of the same blue, never darker than the violet target is bright. */
export const NEIGHBOUR_SHADES = [
  {fill: '#9CC9F0', edge: '#4F94D2'},
  {fill: '#B7DAF6', edge: '#6BA8DC'},
  {fill: '#84BDEB', edge: '#3F86C8'},
  {fill: '#CBE5F9', edge: '#82B6E2'},
];
/** How strongly a neighbour's pale blue replaces the model's colour (the rest stays, so shading and fibre texture show through). */
const NEIGHBOUR_TINT = .6;
export const neighbourShade = (highlightIds: string[] | undefined, id: string) => {
  const i = highlightIds?.indexOf(id) ?? -1;
  return i < 0 ? undefined : NEIGHBOUR_SHADES[i % NEIGHBOUR_SHADES.length];
};
const outlineMaterial = (color: string) => new T.ShaderMaterial({
  uniforms: {color: {value: new T.Color(color)}, width: {value: .0004}}, side: T.BackSide, depthTest: false, depthWrite: false, transparent: true,
  vertexShader: 'uniform float width; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normalize(normal) * width, 1.0); }',
  fragmentShader: 'uniform vec3 color; void main(){ gl_FragColor = vec4(color, 1.0); }',
});

/**
 * A space is a place, not a whole structure: its boundary muscles run on far beyond it. The members of a space question are always drawn whole, in the highlight colour, but the colour is
 * strongest at the space (the range sphere of the layer panel, app/space-ranges.json) and softens towards the far ends of each member, as the layer panel's highlight does.
 * It is a position-based colour mix in the member's own material; no geometry is added or removed.
 */
interface SpaceFade {centre: T.Vector3; inner: number; outer: number; far: T.Color}
const FADE_OFF = 1e9;
function setSpaceFade(material: T.MeshStandardMaterial, fade: SpaceFade | null) {
  let uniforms = material.userData.spaceFade as {uSC: {value: T.Vector3}; uIn: {value: number}; uOut: {value: number}; uFar: {value: T.Color}} | undefined;
  if (!uniforms) {
    if (!fade) return;
    uniforms = {uSC: {value: new T.Vector3()}, uIn: {value: FADE_OFF}, uOut: {value: FADE_OFF * 2}, uFar: {value: new T.Color()}};
    material.userData.spaceFade = uniforms;
    const u = uniforms;
    material.onBeforeCompile = shader => {
      Object.assign(shader.uniforms, u);
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFadeWP;').replace('#include <project_vertex>', '#include <project_vertex>\nvFadeWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFadeWP; uniform vec3 uSC; uniform float uIn; uniform float uOut; uniform vec3 uFar; float fadeK;')
        .replace('#include <color_fragment>', '#include <color_fragment>\nfadeK = 1.0 - smoothstep(uIn, uOut, distance(vFadeWP, uSC)); diffuseColor.rgb = mix(uFar, diffuseColor.rgb, fadeK);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= fadeK;');
    };
    material.customProgramCacheKey = () => 'quiz-space-fade';
    material.needsUpdate = true;
  }
  uniforms.uIn.value = fade ? fade.inner : FADE_OFF; uniforms.uOut.value = fade ? fade.outer : FADE_OFF * 2;
  if (fade) {uniforms.uSC.value.copy(fade.centre); uniforms.uFar.value.copy(fade.far);}
}

/** A static identification viewer. It never imports or applies motion skinning. */
type Pack = QuizCatalogue['packages'][number];
/** Timeline marks of a question (update, shown, complete): read with performance.getEntriesByName('quiz') to see where the time of a question goes. */
const mark = (step: string) => {try {performance.mark(`quiz:${step}`);} catch {/* no performance API */}};
const SHARED_LIMIT = 192 * 1024 * 1024;
const shared = new Map<string, {promise: Promise<ArrayBuffer>; bytes: number}>();
const urlOf = (path: string) => import.meta.env.BASE_URL + path.replace(/^\//, '');
/** Every package is fetched and unzipped once per page: a later question of the same region, another viewer of the page (lesson, then Quiz) and the background prefetch all share the bytes.
 * The download is not tied to one question's signal, so a question that is left does not throw away a transfer the next one needs. */
export function packageBuffer(pack: Pack): Promise<ArrayBuffer> {
  const hit = shared.get(pack.url);
  if (hit) {shared.delete(pack.url); shared.set(pack.url, hit); return hit.promise;}
  const abort = new AbortController();
  const promise = (async () => {
    try {return await fetchModelBuffer(urlOf(pack.gzip), pack.bytes, true, abort.signal);}
    catch {return await fetchModelBuffer(urlOf(pack.url), pack.bytes, false, abort.signal);}
  })();
  shared.set(pack.url, {promise, bytes: pack.bytes});
  promise.catch(() => {if (shared.get(pack.url)?.promise === promise) shared.delete(pack.url);});
  let total = 0; for (const e of shared.values()) total += e.bytes;
  for (const key of [...shared.keys()]) {if (total <= SHARED_LIMIT || shared.size <= 1) break; total -= shared.get(key)!.bytes; shared.delete(key);}
  return promise;
}
export const clearPackageCache = () => shared.clear();
export const hasPackage = (pack: Pack) => shared.has(pack.url);

/** The packages a question needs, in the order they are worth loading: the ones holding the target, then the ones nearest to it (bones first), so the first few already show the target in its surroundings.
 * `essential` is how many of them (the target's own plus the nearest, up to about 2 MB compressed) are enough to show the model. */
export function rankPackages(catalogue: QuizCatalogue, target: QuizStructure, allowed: Set<string>, targetIds: Set<string>, budget = 2 * 1024 * 1024) {
  const byId = new Map(catalogue.structures.map(s => [s.id, s]));
  const centre = target.bounds[0].map((v, i) => (v + target.bounds[1][i]) / 2);
  const rows = catalogue.packages.flatMap((pack, index) => {
    if (!pack.meshes.some(m => allowed.has(m.structureId))) return [];
    let distance = Infinity, holdsTarget = false;
    for (const m of pack.meshes) {
      if (targetIds.has(m.structureId)) holdsTarget = true;
      const b = byId.get(m.structureId)?.bounds; if (!b) continue;
      distance = Math.min(distance, Math.hypot(...b[0].map((v, i) => (v + b[1][i]) / 2 - centre[i])));
    }
    return [{index, holdsTarget, bone: pack.system === 'skeletal', distance, bytes: pack.gzipBytes ?? pack.bytes}];
  });
  rows.sort((a, b) => Number(b.holdsTarget) - Number(a.holdsTarget) || Number(b.bone) - Number(a.bone) || a.distance - b.distance);
  let used = 0, essential = 0;
  for (const row of rows) {if (row.holdsTarget || used + row.bytes <= budget) {used += row.bytes; essential++;} else break;}
  return {order: rows.map(r => r.index), essential: Math.max(essential, Math.min(rows.length, 1))};
}

/** What a structure that lies in front of the target is: drawn as glass while the target is the question (brain, ear, head and neck rules), so it stays in a reduced scene. */
const coversTarget = (region: QuizCatalogue['region'], target: QuizStructure, structure: QuizStructure) => structure.id !== target.id
  && (region === 'brain' ? coversBrainTarget(target as {layer?: BrainLayer}, structure as {layer?: BrainLayer}) : region === 'ear' ? coversEarTarget(target, structure) : region === 'eye' ? coversEyeTarget(target, structure) : (ORGAN_IDS as string[]).includes(region ?? '') ? coversOrganTarget(target, structure) : region === 'head-neck' ? coversHeadNeckTarget(target, structure) : region === 'abdomen' && coversTrunkTarget(target, structure));
/** The structures a question draws: the whole scene of the region, or (mode 'name' with `focus`) the reduced one. */
export function questionScene(catalogue: QuizCatalogue, target: QuizStructure, section: QuizSection, side: QuizSide, focus?: SceneFocus): QuizStructure[] {
  const sec = section === 'all' ? target.sections[0] : section, fromScene = sceneStructures(catalogue, target, sec, side);
  // the anatomy tour keeps what it has shown, also when it is of another system than the structure in turn (the nerves and vessels of the wall are drawn with its muscles)
  const kept = focus?.keep ? new Set(focus.keep) : undefined, inScene = new Set(fromScene.map(s => s.id)), full = kept ? [...fromScene, ...catalogue.structures.filter(s => kept.has(s.id) && !inScene.has(s.id))] : fromScene;
  return withMarkHosts(focus ? focusStructures(full, target, focus, s => coversTarget(catalogue.region, target, s) || isReferenceOrgan(catalogue.region, target, s) || (target.system === 'tendon' && s.system === 'muscular' && ownerMuscleNames(target.name).includes(s.name))) : full, catalogue, target);
}
/** The package indices of one question in loading order (what the viewer loads for it). */
export function questionPackages(catalogue: QuizCatalogue, target: QuizStructure, section: QuizSection, side: QuizSide, focus?: SceneFocus): number[] {
  const ids = new Set(questionScene(catalogue, target, section, side, focus).map(s => s.id));
  const own = new Set(targetMeshOwners(target));
  return rankPackages(catalogue, target, ids, own).order;
}
/** Loads the packages of many questions into the shared memory before they are asked (the mock exam). Stations come in the order of the exam; whatever would pass `limitBytes` of decoded
 * data stays for the background prefetch. Resolves with how many packages were loaded and how many were left out. */
export async function preloadQuestions(items: {catalogue: QuizCatalogue; target: QuizStructure; section: QuizSection; side: QuizSide; focus?: SceneFocus}[], opts: {limitBytes: number; concurrency?: number; signal?: AbortSignal; onProgress?: (done: number, total: number) => void}) {
  const seen = new Set<string>(), todo: Pack[] = [];
  let bytes = 0, left = 0;
  for (const it of items) for (const i of questionPackages(it.catalogue, it.target, it.section, it.side, it.focus)) {
    const pack = it.catalogue.packages[i]; if (seen.has(pack.url)) continue; seen.add(pack.url);
    if (bytes + pack.bytes > opts.limitBytes) {left++; continue;}
    bytes += pack.bytes; todo.push(pack);
  }
  let done = 0, cursor = 0, failed = 0;
  opts.onProgress?.(0, todo.length);
  const worker = async () => {
    while (cursor < todo.length && !opts.signal?.aborted) {
      const pack = todo[cursor++];
      try {await packageBuffer(pack);} catch {failed++;}
      opts.onProgress?.(++done, todo.length);
    }
  };
  await Promise.all(Array.from({length: Math.max(1, Math.min(todo.length, opts.concurrency ?? 6))}, worker));
  return {loaded: todo.length - failed, failed, left, bytes};
}

export function createQuizViewer(host: HTMLDivElement, catalogue: QuizCatalogue, callbacks: Callbacks) {
  const controller = new AbortController(), tap = new PointerTap();
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(34, 1, .002, 30);
  const renderer = new T.WebGLRenderer({antialias: true, alpha: false, powerPreference: 'low-power'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setClearColor('#cbd2d6');
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-label', `3D ${QUIZ_REGIONS[catalogue.region ?? 'lower-limb'].label}測驗模型。拖曳旋轉，滾輪或雙指縮放；方向鍵巡覽構造，Enter 點選。`);
  canvas.setAttribute('role', 'group');
  canvas.tabIndex = 0;
  canvas.style.touchAction = 'none';
  host.appendChild(canvas);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = .15;
  controls.minDistance = QUIZ_REGIONS[catalogue.region ?? 'lower-limb'].frame.minDistance ? .006 : .04;
  controls.maxDistance = 5;
  controls.enablePan = true;
  scene.add(new T.HemisphereLight('#ffffff', '#7b8e9c', 2.2));
  const keyLight = new T.DirectionalLight('#fff6e6', 2.8);
  keyLight.position.set(-2, 4, 4); scene.add(keyLight);
  const backLight = new T.DirectionalLight('#a8d8e3', 1.8);
  backLight.position.set(3, 2, -4); scene.add(backLight);

  const byId = new Map(catalogue.structures.map(s => [s.id, s]));
  const meshes = new Map<string, AnatomyMesh>();
  const loaded = new Set<number>(), inFlight = new Map<number, Promise<void>>();
  const raycaster = new T.Raycaster();
  let state: QuizViewState | undefined, disposed = false, ready = false, dirty = true, frame = 0;
  let allowed = new Set<string>(), keyboardId: string | undefined;
  /** The structures drawn as the target: the structure itself, or for a limb space the structures that bound it and pass through it (it has no mesh of its own). */
  let targetIds = new Set<string>();
  const isSpace = () => !!state?.target.space;
  let command = -1, request = 0, commandAtQuestion = -1;
  let queue = new AbortController(), prefetching = new AbortController();
  /** After the current question is complete its successor's packages are fetched one by one at low priority, so the next question finds them already in memory. */
  const startPrefetch = (current: QuizViewState) => {
    prefetching.abort(); prefetching = new AbortController();
    const upcoming = current.next; if (!upcoming) return;
    const signal = prefetching.signal, cat = upcoming.catalogue;
    const todo = questionPackages(cat, upcoming.target, current.section, current.side, upcoming.focus).filter(i => !hasPackage(cat.packages[i]));
    // the scene of the step after the next question is only worth the idle time of the browser, one package at a time
    const warm = upcoming.warm ? questionPackages(cat, upcoming.warm, current.section, current.side).filter(i => !todo.includes(i) && !hasPackage(cat.packages[i])) : [];
    const idle = () => new Promise<void>(resolve => {
      const ric = (globalThis as {requestIdleCallback?: (fn: () => void, o?: {timeout: number}) => number}).requestIdleCallback;
      if (ric) ric(() => resolve(), {timeout: 600}); else setTimeout(resolve, 60);
    });
    void (async () => {
      for (const i of todo) {if (signal.aborted || disposed) return; try {await packageBuffer(cat.packages[i]);} catch {return;}}
      for (const i of warm) {await idle(); if (signal.aborted || disposed) return; try {await packageBuffer(cat.packages[i]);} catch {return;}}
    })();
  };

  /** Sample points of the target. A space is judged where it is, not along the whole length of its boundary muscles: only vertices within the space box are taken. */
  const spaceBox = () => {const b = state!.target.bounds; return new T.Box3(new T.Vector3().fromArray(b[0]), new T.Vector3().fromArray(b[1]));};
  const samplePoints = (perMesh: number): T.Vector3[] => {
    const points: T.Vector3[] = [], near = isSpace() ? spaceBox() : undefined, v = new T.Vector3();
    for (const m of meshes.values()) {
      if (!targetIds.has(m.userData.structureId) || !m.visible) continue;
      const pos = m.geometry.getAttribute('position');
      if (near) {
        const inside: T.Vector3[] = [];
        for (let i = 0; i < pos.count; i++) {v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); if (near.containsPoint(v)) inside.push(v.clone());}
        const step = Math.max(1, Math.floor(inside.length / perMesh));
        for (let i = 0; i < inside.length; i += step) points.push(inside[i]);
      } else {
        const step = Math.max(1, Math.floor(pos.count / perMesh));
        for (let i = 0; i < pos.count; i += step) points.push(new T.Vector3().fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld));
      }
    }
    return points;
  };
  /** A neighbour that stands between the camera and the violet target turns half transparent so the target stays visible. */
  const targetPoints = () => samplePoints(32);
  let cachedPoints: T.Vector3[] | undefined, cachedFor = '';
  const hidesTarget = (mesh: AnatomyMesh) => {
    if (cachedFor !== state?.target.id) {scene.updateMatrixWorld(true); cachedPoints = targetPoints(); cachedFor = state?.target.id ?? '';}
    if (!cachedPoints?.length) return false;
    const eye = camera.position;
    let hidden = 0;
    for (const p of cachedPoints) {
      const to = p.clone().sub(eye), len = to.length();
      raycaster.set(eye, to.normalize()); raycaster.far = len - .0005;
      if (raycaster.intersectObject(mesh, false).length) hidden++;
    }
    raycaster.far = Infinity;
    return hidden / cachedPoints.length > .12;
  };

  /** Brain quiz: a structure that lies in front of a deep target is drawn as faint glass and cannot be picked, so the target is in view (rules: app/quiz/brain.ts). */
  // Head-and-neck quiz: the outer coats of the eyeball are glass while a part inside the same eye is the question (app/quiz/headneck.ts).
  const isCover = (structure: QuizStructure) => !!state && coversTarget(catalogue.region, state.target, structure);
  const BRAIN_GLASS = .09, TOUR_SEEN_OPACITY = .38;
  /** 學習「認識」 (zoom 'target'): the structures that stand between the camera and the target, found from the opening view; drawn as faint glass like the covers of the other regions. */
  const autoGlass = new Set<string>();
  const computeAutoGlass = () => {
    autoGlass.clear();
    if (!state || state.zoom !== 'target') return;
    scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
    const points = samplePoints(48), eye = camera.position.clone();
    const occluders = [...meshes.values()].filter(m => !targetIds.has(m.userData.structureId));
    for (const p of points) {
      const to = p.clone().sub(eye), len = to.length();
      raycaster.set(eye, to.normalize()); raycaster.far = len - .0005;
      for (const hit of raycaster.intersectObjects(occluders, false)) autoGlass.add(hit.object.userData.structureId);
    }
    raycaster.far = Infinity;
  };
  /** Abdomen and pelvis vessel / nerve questions draw the nearby organs as faint reference (never picked). The ones that stand between the camera and the target, found from the opening view, are fainter still. */
  const refOrgan = (structure: QuizStructure) => !!state && isReferenceOrgan(catalogue.region, state.target, structure);
  const refCover = new Set<string>();
  const REF_ORGAN = .3, REF_ORGAN_FRONT = .11;
  const computeRefCover = () => {
    refCover.clear();
    if (!state || !REFERENCE_TARGET_SYSTEMS.includes(state.target.system)) return;
    const organs = [...meshes.values()].filter(m => refOrgan(byId.get(m.userData.structureId)!));
    if (!organs.length) return;
    scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
    const eye = camera.position.clone();
    for (const p of samplePoints(48)) {
      const to = p.clone().sub(eye), len = to.length();
      raycaster.set(eye, to.normalize()); raycaster.far = len - .0005;
      for (const hit of raycaster.intersectObjects(organs, false)) refCover.add(hit.object.userData.structureId);
    }
    raycaster.far = Infinity;
  };
  /** The exam needle: a thin shaft whose tip touches the surface and a round head; removed and made again for every question. */
  let pin: T.Group | undefined;
  /** The needle of the mock exam (rules in app/quiz/needle.ts): planned from the camera, its tip on a visible, clear part of the target; what stood in front is faded; its size is fixed on the screen. */
  const needleFade = new Set<string>();
  let needlePlan: NeedlePlan | undefined, needleParts: {shaft: T.Mesh; head: T.Mesh} | undefined;
  const needleInput = (): NeedleInput | undefined => {
    if (!state) return;
    scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
    const target: T.Mesh[] = [], occluders: T.Mesh[] = [], kind: T.Mesh[] = [], targetBox = new T.Box3();
    for (const m of meshes.values()) {
      if (!m.visible) continue;
      if (targetIds.has(m.userData.structureId)) {target.push(m); targetBox.expandByObject(m); continue;}
      if ((m.material as T.MeshStandardMaterial).opacity >= .8 && !needleFade.has(m.userData.structureId)) occluders.push(m);
      if (byId.get(m.userData.structureId)?.system === state.target.system) kind.push(m);
    }
    const sameKind = kind.filter(m => isNeighbour(targetBox, state!.target.host, {id: m.userData.structureId, box: new T.Box3().setFromObject(m)}));
    return {camera, heightPx: Math.max(1, host.getBoundingClientRect().height), target, occluders, sameKind, raycaster};
  };
  const clearPin = () => {
    if (pin) {scene.remove(pin); pin.traverse(o => {const m = o as T.Mesh; m.geometry?.dispose(); (m.material as T.Material | undefined)?.dispose();}); pin = undefined; dirty = true;}
    needlePlan = undefined; needleParts = undefined;
    if (needleFade.size) {needleFade.clear(); if (state) applyAppearance();}
  };
  /** Head and shaft keep their size and their place on the screen: scaled with the distance and turned with the camera. */
  const updatePin = () => {
    if (!pin || !needlePlan || !needleParts) return;
    const eye = camera.position, dist = eye.distanceTo(needlePlan.tip), s = needleScale(camera, dist, Math.max(1, host.getBoundingClientRect().height));
    const right = new T.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), up = new T.Vector3().setFromMatrixColumn(camera.matrixWorld, 1), back = new T.Vector3().setFromMatrixColumn(camera.matrixWorld, 2);
    const d = needlePlan.dirCamera, dir = right.multiplyScalar(d.x).addScaledVector(up, d.y).addScaledVector(back, d.z).normalize();
    const {shaft, head} = needleParts;
    const long = shaftLength(s.shaft, d);
    shaft.scale.set(s.radius, long, s.radius); shaft.position.copy(needlePlan.tip).addScaledVector(dir, long / 2); shaft.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir);
    head.scale.setScalar(s.head); head.position.copy(needlePlan.tip).addScaledVector(dir, long);
  };
  const buildPin = () => {
    const material = new T.MeshBasicMaterial({color: '#d6304a'});
    // unit shapes: the shaft is 1 long with its narrow end (-y) at the tip; updatePin scales them to the screen size
    const shaft = new T.Mesh(new T.CylinderGeometry(1, .35, 1, 10), material), head = new T.Mesh(new T.SphereGeometry(1, 16, 12), material), group = new T.Group();
    group.add(shaft, head); group.renderOrder = 20; scene.add(pin = group); needleParts = {shaft, head};
  };
  const placePin = (): NeedlePlan | undefined => {
    if (pin) {scene.remove(pin); pin.traverse(o => {const m = o as T.Mesh; m.geometry?.dispose(); (m.material as T.Material | undefined)?.dispose();}); pin = undefined; needleParts = undefined;}
    needleFade.clear(); applyAppearance();
    const input = needleInput(); if (!input) return;
    const plan = planNeedle(input);
    if (!plan.tip.lengthSq() && !input.target.length) return;
    needlePlan = plan; for (const id of plan.fade) needleFade.add(id);
    applyAppearance(); buildPin(); updatePin(); dirty = true;
    return plan;
  };
  /** The needle of a station that is just shown: when it cannot be placed by the rules, the camera tries other angles (the exam asks from a random angle anyway). */
  const placePinFor = (view: QuizView | undefined) => {
    let plan = placePin(); const key = state?.key;
    for (let attempt = 0; plan && !plan.ok && attempt < 6 && view !== 'direction' && state?.key === key; attempt++) {frameModel('random', true); plan = placePin();}
    if (plan) callbacks.needle?.(state!.key, plan.ok, plan.reasons);
    return plan;
  };

  const applyAppearance = () => {
    if (!state) return;
    const hidden = new Set(state.hidden), naming = state.mode === 'name', clarity = state.clarity ?? .45, pinned = !!state.pin;
    for (const mesh of meshes.values()) {
      const structure = byId.get(mesh.userData.structureId)!;
      const isTarget = targetIds.has(structure.id), space = isSpace();
      const shade = naming && !isTarget ? neighbourShade(state.highlightIds, structure.id) : undefined, isNeighbour = !!shade;
      const isAnswer = !naming && state.answered && isTarget;
      const isWrong = !naming && state.answered && structure.id === state.pickedId && !isAnswer;
      // A space question draws its members and their neighbours alike until the question is answered (a faded neighbour would give the answer away); levels 2 and 3 fade every non-member.
      const isContext = space ? naming && !isTarget : structure.system !== state.target.system;
      // the muscle a tendon was cut from is always drawn with it (faint, like the other context), so the tendon is never a loose fragment
      const isOwner = state.target.system === 'tendon' && structure.system === 'muscular' && ownerMuscleNames(state.target.name).includes(structure.name);
      mesh.visible = allowed.has(structure.id) && (naming ? (!state.only || isTarget || isNeighbour || isOwner) && !(state.fly === 'previous' && !isTarget && hidden.has(structure.id)) : (state.answered || !hidden.has(structure.id) || isOwner)) && (!isContext || state.context || isTarget || isNeighbour || isOwner);
      const base = QUIZ_SYSTEMS.find(s => s.id === structure.system)!.color;
      const material = mesh.material;
      const lit = isAnswer || isWrong || (naming && ((isTarget && !pinned) || isNeighbour));
      const fill = isAnswer ? FEEDBACK.correct.fill : isWrong ? FEEDBACK.wrong.fill : naming && isTarget && !pinned ? FEEDBACK.target.fill : shade ? shade.fill : keyboardId === structure.id ? '#5aa9e6' : base;
      // A neighbour is a pale blue wash over the structure's own colour, so its light, shade and fibre texture stay visible.
      if (shade) material.color.set(base).lerp(new T.Color(shade.fill), NEIGHBOUR_TINT); else material.color.set(fill);
      // The emissive term keeps the light and shade of the surface: the violet is a tint, not a flat fill.
      material.emissive.set(lit ? fill : '#000000');
      material.emissiveIntensity = naming && isTarget ? .16 : isNeighbour ? .06 : isAnswer || isWrong ? .08 : 0;
      const glass = (isCover(structure) || autoGlass.has(structure.id) || needleFade.has(structure.id)) && !isNeighbour;
      const refOpacity = refOrgan(structure) && !isTarget ? (refCover.has(structure.id) ? REF_ORGAN_FRONT : REF_ORGAN) : undefined;
      material.opacity = glass ? BRAIN_GLASS : refOpacity !== undefined && !isNeighbour && !isAnswer && !isWrong ? refOpacity : naming ? (isNeighbour ? (hidesTarget(mesh) ? .5 : 1) : isTarget ? 1 : isContext ? .06 + .34 * clarity : .12 + .6 * clarity)
        : isAnswer && space ? 1 : isAnswer || isWrong ? .85 : isContext ? .2 : state.answered ? .16 : 1;
      // anatomy tour: what the tour has already shown stays clearly visible, even when it covers the structure in turn (so the layers pile up, not vanish)
      if (state.fly === 'previous' && !isTarget && state.focus?.keep?.includes(structure.id)) material.opacity = Math.max(material.opacity, TOUR_SEEN_OPACITY);
      // The highlight of a space member is strongest near the space (see setSpaceFade); the question itself (nothing answered yet in level 1) shows the members like any other structure.
      const fades = space && isTarget && (naming || state.answered);
      if (fades) {
        const b = state.target.bounds, half = (b[1][0] - b[0][0]) / 2;
        setSpaceFade(material, {centre: new T.Vector3((b[0][0] + b[1][0]) / 2, (b[0][1] + b[1][1]) / 2, (b[0][2] + b[1][2]) / 2), inner: half * .4, outer: half, far: new T.Color(fill).lerp(new T.Color('#ffffff'), .38)});
      } else setSpaceFade(material, null);
      // Outline shell around the answer, the wrong pick, the level-2 target and a clicked neighbour (shares the mesh geometry).
      let shell = mesh.userData.outline as T.Mesh<T.BufferGeometry, T.ShaderMaterial> | undefined;
      if (lit) {
        if (!shell) {shell = new T.Mesh(mesh.geometry, outlineMaterial(FEEDBACK.correct.edge)); shell.renderOrder = 3; mesh.add(shell); mesh.userData.outline = shell;}
        shell.material.uniforms.color.value.set(isAnswer ? FEEDBACK.correct.edge : isWrong ? FEEDBACK.wrong.edge : shade ? shade.edge : FEEDBACK.target.edge);
        shell.material.uniforms.width.value = naming && !isNeighbour ? .0009 : .0004;
        // A neighbour's thin blue line is depth tested, so it only edges the structure and never paints over its pale surface.
        shell.material.depthTest = !isNeighbour;
        shell.visible = mesh.visible;
      } else if (shell) shell.visible = false;
      // The feedback meshes join the transparent pass (sorted last by renderOrder) so faint context anatomy never washes their colour out.
      // The members of a space are solid in the answer (the faded neighbours already let them show), so the boundaries and contents keep their depth order instead of blending into one patch.
      const solidSpace = isAnswer && space;
      const transparent = material.opacity < 1 || ((isAnswer && !solidSpace) || isWrong), depthWrite = material.opacity === 1 && (!isAnswer || solidSpace) && !isWrong;
      // Correct/wrong overlays remain visible even behind an outer muscle; the level-2 target keeps its depth, so a view where it is hidden stays hidden.
      const depthTest = naming || solidSpace || (!isAnswer && !isWrong);
      // Only a change of render state needs the material revalidated; doing it for every mesh on every update made each tap re-check hundreds of programs.
      const stateChanged = material.transparent !== transparent || material.depthWrite !== depthWrite || material.depthTest !== depthTest;
      material.transparent = transparent; material.depthWrite = depthWrite; material.depthTest = depthTest;
      mesh.renderOrder = isAnswer || (naming && isTarget) ? 5 : isWrong || isNeighbour ? 4 : isContext || glass ? 0 : 1;
      if (stateChanged) material.needsUpdate = true;
    }
    canvas.style.cursor = naming ? 'grab' : state.peeling ? 'crosshair' : 'grab';
    dirty = true;
  };

  /** Level 2: a random direction from which at least half of the target can be seen. Points on the target are tested with rays from the camera; only solid structures hide it. */
  const chooseDirection = (box: T.Box3, random: () => number = Math.random, avoid?: T.Vector3, bestSeen = false): T.Vector3 => {
    scene.updateMatrixWorld(true);
    const points = samplePoints(48);
    const centre = box.getCenter(new T.Vector3()), size = box.getSize(new T.Vector3()).length() * .75 + .05;
    const occluders = [...meshes.values()].filter(m => m.visible && !targetIds.has(m.userData.structureId) && (m.material as T.MeshStandardMaterial).opacity >= .8);
    scene.updateMatrixWorld(true);
    const directions: T.Vector3[] = [];
    for (const elevation of [0, 25, -20, 50]) for (let k = 0; k < 12; k++) {
      const az = (k / 12) * Math.PI * 2 + random() * .4, el = (elevation + (random() - .5) * 14) * Math.PI / 180;
      directions.push(new T.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)));
    }
    for (let i = directions.length - 1; i > 0; i--) {const j = Math.floor(random() * (i + 1)); [directions[i], directions[j]] = [directions[j], directions[i]];}
    // a direction too close to the one to avoid is not offered (round 3 of a lesson looks from somewhere else)
    if (avoid) for (let i = directions.length - 1; i >= 0; i--) if (directions[i].dot(avoid) > .5) directions.splice(i, 1);
    const fraction = (dir: T.Vector3) => {
      if (!points.length) return 1;
      const eye = centre.clone().addScaledVector(dir, size);
      let seen = 0;
      for (const p of points) {
        const to = p.clone().sub(eye), len = to.length();
        raycaster.set(eye, to.normalize()); raycaster.far = len - .0005;
        if (!occluders.length || !raycaster.intersectObjects(occluders, false).length) seen++;
      }
      raycaster.far = Infinity;
      return seen / points.length;
    };
    let best = directions[0], bestScore = -1;
    for (const dir of directions) {
      // the anatomy tour looks from the front when the structure is as well seen from there (the trunk is learnt from its front: the midline, the lines of the abdominal wall)
      const score = fraction(dir) + (state?.fly === 'previous' ? .3 * Math.max(0, dir.z) : 0);
      if (score >= .5 && !bestSeen) return dir;
      if (score > bestScore) {best = dir; bestScore = score;}
    }
    return best;
  };

  /** Lesson rounds 1 and 2 use the direction of the seed; round 3 uses another seed and refuses directions near the first one, so the same structure is seen from a different side. */
  const lessonDirection = (box: T.Box3, lesson: {seed: string; apart: boolean}): T.Vector3 => {
    const first = chooseDirection(box, seededRandom(lesson.seed));
    return lesson.apart ? chooseDirection(box, seededRandom(`${lesson.seed}#apart`), first) : first;
  };

  /** Organ quiz: the question view frames the organ itself (the union of its own structures), not the body-sized section box, so a single organ fills the stage without a click on 放大至目標. */
  let organBoxCache: T.Box3 | undefined;
  const organBox = (): T.Box3 => {
    if (organBoxCache) return organBoxCache.clone();
    const box = new T.Box3();
    for (const s of catalogue.structures) if (s.system === 'viscera') box.union(new T.Box3(new T.Vector3().fromArray(s.bounds[0]), new T.Vector3().fromArray(s.bounds[1])));
    if (box.isEmpty()) box.set(new T.Vector3(-.13, 0, -.04), new T.Vector3(.13, 2, .11));
    organBoxCache = box;
    return box.clone();
  };

  /** The camera move of 看結構寫名稱 (view state `fly`): from the whole region to the target, FLIGHT_MS long; a drag, a view button or the next question ends it at once. */
  const FLIGHT_MS = 600;
  let flight: {from: {position: T.Vector3; target: T.Vector3}; to: {position: T.Vector3; target: T.Vector3}; began: number} | undefined;
  const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const stepFlight = () => {
    if (!flight) return;
    const k = Math.min(1, (performance.now() - flight.began) / FLIGHT_MS), e = k * k * (3 - 2 * k);
    camera.position.lerpVectors(flight.from.position, flight.to.position, e);
    controls.target.lerpVectors(flight.from.target, flight.to.target, e);
    if (k >= 1) flight = undefined;
    dirty = true;
  };
  /** 'area' framing: pans the view (the direction stays) until the answer lies clearly off the middle of the picture and well inside it; the amount is chosen by chance, a new one for every question and every 換角度. */
  const offCentre = (box: T.Box3) => {
    if (!state) return;
    const random = seededRandom(`${state.lesson?.seed ?? state.target.id}:area:${state.command.id}`), size = box.getSize(new T.Vector3()).length();
    const answer = new T.Vector3(...state.target.bounds[0].map((v, i) => (v + state!.target.bounds[1][i]) / 2) as [number, number, number]);
    const eye = camera.position.clone(), look = controls.target.clone();
    camera.updateMatrixWorld(true);
    const right = new T.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), up = new T.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
    let best = {score: -1, shift: new T.Vector3()};
    for (let attempt = 0; attempt < 24; attempt++) {
      const turn = random() * Math.PI * 2, amount = (.06 + random() * .24) * size;
      const shift = right.clone().multiplyScalar(Math.cos(turn) * amount).addScaledVector(up, Math.sin(turn) * amount);
      camera.position.copy(eye).add(shift); controls.target.copy(look).add(shift); controls.update(); camera.updateMatrixWorld(true);
      const p = answer.clone().project(camera), r = Math.hypot(p.x, p.y);
      if (answerOffCentre(p.x, p.y)) return;
      const score = -Math.abs(r - (AREA_SCREEN.minFromCentre + AREA_SCREEN.maxFromCentre) / 2);
      if (best.score < 0 || score > best.score) best = {score, shift};
    }
    camera.position.copy(eye).add(best.shift); controls.target.copy(look).add(best.shift); controls.update();
  };
  /** The framing a resize of the picture repeats while a question is zoomed (zoom 'target' or 'area'): the layout of a tablet changes between questions (the answer card, the writing pad), and a resize used to frame the whole region again,
   * so only the first question stayed on its target (RG-15). `undefined` (no zoom, or the learner pressed 模型置中) keeps the whole-region framing. */
  let framedAs: QuizView | undefined;
  const frameModel = (view: QuizView, silent = false) => {
    if (!state) return;
    const before = {position: camera.position.clone(), target: controls.target.clone()};
    if (state.zoom) framedAs = view === 'fit' ? undefined : view === 'random' ? (state.zoom === 'area' ? 'area' : 'know') : view === 'direction' ? framedAs : view;
    const region = QUIZ_REGIONS[catalogue.region ?? 'lower-limb'];
    const section = state.section === 'all' ? state.target.sections[0] : state.section;
    const range = (regionSections(catalogue.region).find(s => s.id === section) ?? regionSections(catalogue.region)[0]).range;
    const wide = region.frame.x, minX = state.side === 'left' ? -.01 : -wide, maxX = state.side === 'right' ? .01 : wide;
    const zoomed = state.zoom === 'target' && (view === 'random' || view === 'know');
    // picking questions (zoom 'area'): the view holds the answer and its nearest structures of the same kind, nothing is marked, and the answer sits off the middle of the picture
    const area = state.zoom === 'area' && !state.target.space && (view === 'random' || view === 'area');
    const wholeBox = () => region.frame.box ? new T.Box3(new T.Vector3().fromArray(region.frame.box[0]), new T.Vector3().fromArray(region.frame.box[1]))
      : region.frame.organ ? organBox()
      : new T.Box3(new T.Vector3(minX, range[0], region.frame.z[0]), new T.Vector3(maxX, range[1], section === 'foot' && region.frame.footZ ? region.frame.footZ : region.frame.z[1]));
    const box = area ? (([lo, hi]) => new T.Box3(new T.Vector3().fromArray(lo), new T.Vector3().fromArray(hi)))(areaBounds(state.target, areaMembers(catalogue.structures, state.target)))
      : view === 'answer' || view === 'space' || zoomed
      ? new T.Box3(new T.Vector3().fromArray(state.target.bounds[0]), new T.Vector3().fromArray(state.target.bounds[1])).expandByScalar(view === 'space' ? SPACE_OPENING_MARGIN : .015)
      : wholeBox();
    // A structure spanning two sections must still be entirely in the frame.
    if (view !== 'answer' && view !== 'space') box.union(new T.Box3(new T.Vector3().fromArray(state.target.bounds[0]), new T.Vector3().fromArray(state.target.bounds[1])));
    let direction = camera.position.clone().sub(controls.target).normalize();
    if (view === 'know') direction = chooseDirection(box, seededRandom(state.lesson?.seed ?? state.target.id), undefined, true);
    if (view === 'random' || view === 'area') direction = state.lesson ? lessonDirection(box, state.lesson) : chooseDirection(box);
    if (view === 'direction' && state.command.direction) direction.set(...state.command.direction).normalize();
    if (view === 'front') direction.set(0, .04, 1).normalize();
    if (view === 'back') direction.set(0, .04, -1).normalize();
    // lung quiz: the inner (mediastinal) face of the lung the question is about; a structure on both sides follows the side chosen on the setup page
    if (view === 'medial') direction.set((state.target.side === 'midline' ? state.side === 'left' : state.target.side === 'left') ? -1 : 1, .03, .02).normalize();
    if (view === 'top') direction.set(0, 1, .02).normalize();
    if (view === 'bottom') direction.set(0, -1, .02).normalize();
    // a space opens its answer from the direction the layer panel looks at it from (SpaceDef.look: outward, up, front), mirrored for the left side
    if ((view === 'answer' || view === 'space') && state.target.space) {
      const look = SPACES.find(d => d.id === state!.target.space!.id)?.look;
      if (look) direction.set(look[0] * (state.target.side === 'left' ? 1 : -1), look[1], look[2]).normalize();
    }
    // the ear model is one right ear: its side view looks at it from the outside
    if (view === 'side') direction.set(state.target.side === 'right' || catalogue.region === 'ear' ? -1 : 1, .03, .02).normalize();
    if (direction.lengthSq() < .5) direction.set(0, 0, 1);
    controls.target.copy(box.getCenter(new T.Vector3()));
    camera.position.copy(controls.target).addScaledVector(direction, framingDistance(box, direction, camera.fov, camera.aspect, area ? .66 : .86, area ? .66 : .86, region.frame.minDistance) * (zoomed && state.zoomScale ? state.zoomScale : 1));
    controls.update(); dirty = true;
    if (area) offCentre(box);
    if (zoomed) computeAutoGlass();
    if (view !== 'answer') {computeRefCover(); applyAppearance();}
    // 看結構寫名稱 (state.fly): each question opens on the whole region and flies to the target in a short, smooth move; the glass and the faint organs above were found from the final view
    if (zoomed && state.fly && view === 'know' && !silent && !reducedMotion()) {
      const overview = wholeBox().union(box), centre = overview.getCenter(new T.Vector3());
      // `fly: 'previous'` (the anatomy tour): from where the camera was, so the move goes from one structure to the next; otherwise from the whole region
      flight = {from: state.fly === 'previous' ? before : {position: centre.clone().addScaledVector(direction, framingDistance(overview, direction, camera.fov, camera.aspect, .86, .86, region.frame.minDistance)), target: centre}, to: {position: camera.position.clone(), target: controls.target.clone()}, began: performance.now()};
      camera.position.copy(flight.from.position); controls.target.copy(flight.from.target); controls.update();
    } else flight = undefined;
    if (view === 'random' || view === 'direction') callbacks.direction?.(state.key, [direction.x, direction.y, direction.z]);
  };

  /** Packages arrive one after another: the look of the scene is brought up to date once per short while, not after every package (each update repaints the whole scene). */
  let appearanceTimer: ReturnType<typeof setTimeout> | undefined;
  const scheduleAppearance = () => {if (appearanceTimer === undefined) appearanceTimer = setTimeout(() => {appearanceTimer = undefined; if (!disposed) applyAppearance();}, 120);};
  const loadPackage = (index: number): Promise<void> => {
    if (loaded.has(index)) return Promise.resolve();
    if (inFlight.has(index)) return inFlight.get(index)!;
    const task = (async () => {
      const pack = catalogue.packages[index];
      const buffer = await packageBuffer(pack);
      if (disposed) return;
      for (const part of pack.meshes) {
        const geometry = new T.BufferGeometry();
        geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(buffer, part.positions, part.vertexCount * 3), 3));
        geometry.setAttribute('normal', new T.BufferAttribute(new Int16Array(buffer, part.normals, part.vertexCount * 3), 3, true));
        geometry.setIndex(new T.BufferAttribute(new Uint32Array(buffer, part.indices, part.indexCount), 1));
        geometry.computeBoundingBox(); geometry.computeBoundingSphere();
        const material = new T.MeshStandardMaterial({roughness: .63, metalness: 0, side: T.DoubleSide});
        const mesh = new T.Mesh(geometry, material);
        mesh.userData.structureId = part.structureId;
        mesh.name = part.id; mesh.visible = false;
        meshes.set(part.id, mesh); scene.add(mesh);
      }
      loaded.add(index);
      scheduleAppearance();
    })().finally(() => inFlight.delete(index));
    inFlight.set(index, task);
    return task;
  };

  const update = (next: QuizViewState) => {
    const changedQuestion = state?.key !== next.key;
    state = next;
    allowed = new Set(questionScene(catalogue, next.target, next.section, next.side, next.mode === 'name' ? next.focus : undefined).map(s => s.id));
    targetIds = new Set(targetMeshOwners(next.target));
    if (changedQuestion) {
      autoGlass.clear(); clearPin(); framedAs = undefined; prefetching.abort(); ready = false; keyboardId = undefined; commandAtQuestion = next.command.id;
      callbacks.ready(next.key, false);
      callbacks.error('');
      const ticket = ++request; mark('update');
      queue.abort(); queue = new AbortController(); const signal = queue.signal;
      const {order, essential} = rankPackages(catalogue, next.target, allowed, targetIds);
      const progressive = !!next.progressive && order.length > essential;
      const count = () => callbacks.progress(order.filter(i => loaded.has(i)).length, order.length);
      count();
      const settle = (failed: number[]) => failed.length > 0 && !disposed && ticket === request;
      const load = async (i: number) => {await loadPackage(i); if (!disposed && ticket === request) count();};
      const shownNow = () => {
        if (state?.key !== next.key) return;
        mark('shown');
        callbacks.shown?.(next.key, true);
        // Level 2 opens each question from a random direction, chosen once the structures are in the scene so the target can be tested for visibility.
        if (state.mode === 'name' && state.command.id === commandAtQuestion) {applyAppearance(); if (state.command.view !== 'direction') frameModel(state.zoom === 'target' ? 'know' : 'random'); applyAppearance(); if (state.pin) placePinFor(state.command.view);}
      };
      const complete = () => {mark('complete'); applyAppearance(); ready = true; callbacks.ready(next.key, true); dirty = true; startPrefetch(next);};
      callbacks.shown?.(next.key, false);
      const failedMessage = () => callbacks.error('部分模型未能載入，題目暫停。請重試，載入完整後先作答。');
      if (!progressive) {
        void loadMissingChunks(order, load, signal, () => {}, 6).then(failed => {
          if (disposed || ticket !== request) return;
          if (failed.length) {failedMessage(); return;}
          shownNow(); complete();
        });
      } else {
        void loadMissingChunks(order.slice(0, essential), load, signal, () => {}, 6).then(failed => {
          if (disposed || ticket !== request) return;
          if (failed.length) {failedMessage(); return;}
          applyAppearance(); dirty = true; shownNow();
          // name mode: nothing can be picked, so the question is ready as it is; find mode waits for the rest so every candidate can be tapped
          if (next.mode === 'name') {ready = true; callbacks.ready(next.key, true);}
          return loadMissingChunks(order.slice(essential), load, signal, () => {}, 4).then(rest => {
            if (disposed || ticket !== request) return;
            if (settle(rest)) {failedMessage(); return;}
            applyAppearance(); dirty = true;
            if (next.mode === 'name') startPrefetch(next); else complete();
          });
        });
      }
      const base = openingView(catalogue.region, next.target, QUIZ_REGIONS[catalogue.region ?? 'lower-limb'].defaultView);
      const opening = next.zoom === 'area' && base !== 'space' ? 'area' : base;
      frameModel(opening);
      // The page's first view command is the initial 'front'; it must not replace the opening view of a space question.
      if (opening === 'space') command = next.command.id;
    }
    if (command !== next.command.id) {
      command = next.command.id;
      frameModel(next.command.view);
      // a new angle (換角度 or a view button): the needle must satisfy the rules from there as well
      if (state?.pin && ready && next.command.view !== 'answer') {applyAppearance(); placePinFor(next.command.view);}
    }
    applyAppearance();
  };

  // A space question can be answered by tapping any structure of the scene: the members of the space are right, every other structure is wrong.
  const selectable = () => [...meshes.values()].filter(m => m.visible && (isSpace() || byId.get(m.userData.structureId)!.system === state?.target.system) && !isCover(byId.get(m.userData.structureId)!));
  const pickAt = (clientX: number, clientY: number, touch: boolean) => {
    if (!state || state.answered || !ready || state.mode === 'name') return;
    const rect = canvas.getBoundingClientRect(), candidates = selectable();
    camera.updateMatrixWorld(); scene.updateMatrixWorld(true);
    // Pixel tolerance assists thin nerves on touch screens; every candidate
    // uses the same rays. Never bias a hit towards the correct answer.
    const offsets = [[0, 0], ...[4, 8, ...(touch ? [12] : [])].flatMap(d => [[d, 0], [-d, 0], [0, d], [0, -d]])];
    for (const [dx, dy] of offsets) {
      raycaster.setFromCamera(new T.Vector2(((clientX + dx - rect.left) / rect.width) * 2 - 1, 1 - ((clientY + dy - rect.top) / rect.height) * 2), camera);
      const hits = raycaster.intersectObjects(candidates, false);
      if (hits.length) {
        // Where structures overlap on the ray the smallest one within 1.2 cm of the nearest surface wins, so a leaflet or a papillary muscle can be picked inside the chamber or valve that surrounds it.
        const near = hits.filter(h => h.distance <= hits[0].distance + .012);
        const volume = (id: string) => {const b = byId.get(id)!.bounds; return Math.max((b[1][0] - b[0][0]) * (b[1][1] - b[0][1]) * (b[1][2] - b[0][2]), 1e-12);};
        const best = near.reduce((a, h) => volume(h.object.userData.structureId) < volume(a.object.userData.structureId) ? h : a, near[0]);
        callbacks.pick(best.object.userData.structureId); return;
      }
    }
    callbacks.miss();
  };
  const down = (e: PointerEvent) => {if (e.button !== 0) return; tap.down(e.pointerId, e.clientX, e.clientY, e.pointerType === 'touch' ? 10 : 5);};
  const move = (e: PointerEvent) => tap.move(e.pointerId, e.clientX, e.clientY);
  const up = (e: PointerEvent) => {if (tap.up(e.pointerId, e.clientX, e.clientY)) pickAt(e.clientX, e.clientY, e.pointerType === 'touch');};
  const cancel = (e: PointerEvent) => tap.cancel(e.pointerId);
  const keydown = (e: KeyboardEvent) => {
    if (!state || state.answered || !ready || state.mode === 'name') return;
    const ids = [...new Set(selectable().map(m => m.userData.structureId as string))].sort();
    if (!ids.length) return;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
      e.preventDefault();
      const step = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1;
      const current = keyboardId ? ids.indexOf(keyboardId) : -1;
      keyboardId = ids[(current + step + ids.length) % ids.length];
      callbacks.keyboard(`已選取第 ${ids.indexOf(keyboardId) + 1} 個構造，共 ${ids.length} 個。按 Enter ${state.peeling ? '移開遮擋' : '作答'}。`);
      applyAppearance();
    } else if ((e.key === 'Enter' || e.key === ' ') && keyboardId && ids.includes(keyboardId)) {
      e.preventDefault(); callbacks.pick(keyboardId);
    }
  };
  const lostContext = (e: Event) => {e.preventDefault(); ready = false; if (state) callbacks.ready(state.key, false); callbacks.error('3D 顯示已中斷，請按「重新載入模型」。');};
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', cancel);
  canvas.addEventListener('lostpointercapture', cancel);
  canvas.addEventListener('keydown', keydown);
  canvas.addEventListener('webglcontextlost', lostContext);
  const markDirty = () => {dirty = true;};
  controls.addEventListener('change', markDirty);
  // A neighbour turns half transparent only while it stands in front of the target, so the check follows the camera once a drag ends.
  controls.addEventListener('start', () => {flight = undefined;});
  controls.addEventListener('end', () => {
    if (state?.highlightIds?.length) {applyAppearance(); markDirty();}
    // the needle is planned again only when the new angle has spoiled it (tip behind something, shaft through something)
    if (state?.pin && pin && needlePlan) {const input = needleInput(); if (input && !needleHolds(needlePlan, {...input, occluders: input.occluders})) {placePin(); markDirty();}}
  });
  const resize = () => {
    const rect = host.getBoundingClientRect();
    renderer.setSize(Math.max(1, rect.width), Math.max(1, rect.height));
    camera.aspect = Math.max(1, rect.width) / Math.max(1, rect.height);
    camera.updateProjectionMatrix();
    frameModel(state?.zoom && framedAs ? framedAs : 'fit', true); dirty = true;
  };
  const observer = new ResizeObserver(resize); observer.observe(host); resize();
  const render = () => {
    if (disposed) return;
    frame = requestAnimationFrame(render);
    stepFlight();
    controls.update();
    if (dirty) {updatePin(); renderer.render(scene, camera); dirty = false;}
  };
  render();
  return {
    update,
    /** Where the middle of the target is on the canvas (0 … 1 from the top left), for the short effect when a name is finished in 逐字練習; null when it is behind the camera. */
    targetPoint(): {x: number; y: number} | null {
      if (!state) return null;
      const b = state.target.bounds, p = new T.Vector3((b[0][0] + b[1][0]) / 2, (b[0][1] + b[1][1]) / 2, (b[0][2] + b[1][2]) / 2).project(camera);
      if (!Number.isFinite(p.x) || !Number.isFinite(p.y) || p.z > 1) return null;
      return {x: Math.min(1, Math.max(0, (p.x + 1) / 2)), y: Math.min(1, Math.max(0, (1 - p.y) / 2))};
    },
    dispose() {
      disposed = true; clearTimeout(appearanceTimer); ++request; clearPin(); queue.abort(); prefetching.abort(); controller.abort(); cancelAnimationFrame(frame);
      observer.disconnect(); controls.dispose();
      canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', cancel);
      canvas.removeEventListener('lostpointercapture', cancel);
      canvas.removeEventListener('keydown', keydown); canvas.removeEventListener('webglcontextlost', lostContext);
      for (const mesh of meshes.values()) {mesh.geometry.dispose(); mesh.material.dispose(); (mesh.userData.outline as T.Mesh<T.BufferGeometry, T.ShaderMaterial> | undefined)?.material.dispose();}
      // Release the WebGL context right away: phones allow only a handful, and leaving old quiz canvases around makes the next one lose its context.
      renderer.dispose(); renderer.forceContextLoss?.(); canvas.remove();
    },
  };
}
