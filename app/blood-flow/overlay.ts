// Draws the flow: one mesh of flat ribbons along the centrelines, one draw call. All movement is in the shader; playing changes one number per frame, so the vessels themselves are
// never touched and the page redraws only while the flow plays (scene.tsx draws on demand).
import * as T from 'three';
import {chainsOf, planFlow, type FlowPlan} from './plan';
import type {FlowNetwork, KindFilter} from './types';
import {FLOW_COLOURS, flowColour} from './colours';
import {createFlowNames, nameSpots, type FlowNameSpot} from './names';
export {FLOW_COLOURS} from './colours';

/** What the page asks the scene to play; undefined = off (nothing is loaded, built or drawn). */
export interface BloodFlowState {
  network: FlowNetwork;
  start?: string;
  kind: KindFilter;
  playing: boolean;
  /** 1 = normal */
  speed: number;
  /** the flow starts again from the source when this number changes */
  restart: number;
  /** names beside the vessels, one per vessel of the network; undefined = no names */
  labels?: {en: string; zh: string}[];
  /** told once when the picture stays below about 15 frames a second while the flow plays */
  onSlow?: () => void;
  /** draw the flow at most 12 times a second (slow devices) */
  eased?: boolean;
}
/** A picture that takes longer than this is slow, and a device is slow when three of four in a row of this many are (one long pause does not count); time between two pictures of an eased flow. */
export const SLOW_FRAME = .066, SLOW_COUNT = 32, EASED_STEP = 1 / 12;

/** metres per second on the screen at speed 1 (much slower than blood, so that the way can be followed) and the distance between two pulses */
export const FLOW_SPEED = .045, PULSE_GAP = .022;

const VERTEX = `
attribute vec3 along; attribute float side; attribute float radius; attribute float arrival; attribute float phase; attribute vec3 tint; attribute float sense;
uniform float halfPixel;
varying float vSide; varying float vWidth; varying float vArrival; varying float vPhase; varying vec3 vTint; varying float vSense;
void main() {
  vSense = sense; vSide = side; vArrival = arrival; vPhase = phase; vTint = tint;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vec3 t = (modelViewMatrix * vec4(along, 0.0)).xyz, eye = normalize(-mv.xyz);
  vec3 across = cross(t, eye); float l = length(across);
  across = l > 1e-5 ? across / l : vec3(1.0, 0.0, 0.0);
  // as wide as the vessel, never thinner than about three pixels
  // (a mixed nerve has two lanes: twice that)
  float w = max(radius * 0.8, halfPixel * -mv.z * (sense == 0.0 ? 3.0 : 1.5));
  vWidth = w;
  mv.xyz += across * side * w;
  // drawn just in front of its own wall, still behind whatever really covers the vessel (the left renal vein on the aorta): only the depth is moved
  vec4 near = projectionMatrix * vec4(mv.xyz + eye * (radius * 1.12 + 0.0006), 1.0);
  gl_Position = projectionMatrix * mv;
  gl_Position.z = near.z / near.w * gl_Position.w;
}`;
const FRAGMENT = `
uniform float run; uniform float gap; uniform vec3 inward;
varying float vSide; varying float vWidth; varying float vArrival; varying float vPhase; varying vec3 vTint; varying float vSense;
void main() {
  // sense 1: along the lines (blood, motor nerves); -1: against them (sensory nerves); 0: two lanes side by side, one each way (mixed nerves)
  bool lanes = vSense == 0.0; float way = lanes ? (vSide > 0.0 ? 1.0 : -1.0) : vSense; vec3 colour = way < 0.0 ? inward : vTint;
  // signals of sensory nerves come from every end at once: nothing to wait for
  if (way > 0.0 && vArrival > run) discard;
  // the head is an arrow: its flanks trail behind its tip, about 50 degrees whatever the width of the vessel (never longer than half a gap)
  float edge = lanes ? abs(abs(vSide) * 2.0 - 1.0) : abs(vSide), x = fract((vPhase * way - run + edge * min(vWidth * (lanes ? 0.6 : 1.2), gap * 0.5)) / gap);
  // vPhase - run grows along the flow, so x = 1 is the tip of one pulse and x = 0 the end of its tail
  float body = smoothstep(1.0, 0.97, x) * pow(x, 2.6) * (1.0 - smoothstep(0.8, 1.0, edge));
  float front = way > 0.0 ? smoothstep(gap * 0.6, 0.0, run - vArrival) * (1.0 - edge) : 0.0;
  float a = clamp(max(body, front) + 0.10 * (1.0 - edge), 0.0, 1.0);
  if (a < 0.02) discard;
  gl_FragColor = vec4(mix(colour, vec3(1.0), smoothstep(0.55, 1.0, max(body, front)) * 0.8), a);
  #include <colorspace_fragment>
}`;

export interface FlowOverlay {
  /** Follows the request; `shown` tells which meshes are on screen, `still` is true while the body is in its resting pose. Returns true when the picture has to be drawn again. */
  update(state: BloodFlowState | undefined, dt: number, shown: (id: string) => boolean, still: boolean, changed: boolean): boolean;
  /** For the screenshot scripts: the flow after `metres` of way. */
  seek(metres: number): void;
  stats(): {on: boolean; run: number; length: number; triangles: number; vessels: string[]; names: number};
  /** Moves the names after the picture was drawn; `selected` are the picked parts. */
  names(camera: T.PerspectiveCamera, selected: string[]): void;
  resize(height: number, fov: number): void;
  dispose(): void;
}

/** Ribbon geometry of a plan. Exported for the tests. */
export function ribbons(net: FlowNetwork, plan: FlowPlan) {
  const chains = chainsOf(net, plan), count = chains.reduce((s, c) => s + c.points.length, 0), N = net.nodes;
  const position = new Float32Array(count * 6), along = new Float32Array(count * 6), side = new Float32Array(count * 2), radius = new Float32Array(count * 2), arrival = new Float32Array(count * 2), phase = new Float32Array(count * 2), tint = new Float32Array(count * 6), sense = new Float32Array(count * 2), ranges: {vessel: number; from: number; to: number}[] = [], index: number[] = [];
  let v = 0;
  for (const {vessel, points} of chains) {
    const from = index.length, info = net.vessels[vessel], c = new T.Color(flowColour(info)), way = info.sense === 'in' ? -1 : info.sense === 'both' ? 0 : 1;
    points.forEach((p, i) => {
      const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)], t = [0, 1, 2].map(k => N[b * 4 + k] - N[a * 4 + k]), l = Math.hypot(...t) || 1;
      // a joint runs from the axis of the trunk to the branch: it keeps the width of the narrower of the two
      const r = Math.min(N[p * 4 + 3], N[(i ? a : b) * 4 + 3] * 1.3) / 1e4;
      for (const s of [-1, 1]) {
        for (let k = 0; k < 3; k++) { position[v * 3 + k] = N[p * 4 + k] / 1e4; along[v * 3 + k] = t[k] / l; }
        side[v] = s; radius[v] = r; arrival[v] = plan.arrival[p]; phase[v] = plan.phase[p]; tint.set([c.r, c.g, c.b], v * 3); sense[v] = way; v++;
      }
      if (i) index.push(v - 4, v - 3, v - 2, v - 2, v - 3, v - 1);
    });
    ranges.push({vessel, from, to: index.length});
  }
  return {position, along, side, radius, arrival, phase, tint, sense, index: Uint32Array.from(index), ranges};
}

export function createFlowOverlay(scene: T.Object3D, host?: HTMLElement): FlowOverlay {
  let mesh: T.Mesh<T.BufferGeometry, T.ShaderMaterial> | null = null, plan: FlowPlan | null = null, all: ReturnType<typeof ribbons> | null = null, net: FlowNetwork | null = null;
  let key = '', shownKey = '', restart = NaN, run = 0, wasVisible = false, owed = 0, last = 0, spent = 0, counted = 0, spots: FlowNameSpot[] = [], asked: BloodFlowState | undefined, onScreen: boolean[] = [];
  const names = host ? createFlowNames(host) : null;
  const uniforms = {run: {value: 0}, gap: {value: PULSE_GAP}, halfPixel: {value: .001}, inward: {value: new T.Color(FLOW_COLOURS.sensory)}};
  const drop = () => { if (mesh) { scene.remove(mesh); mesh.geometry.dispose(); mesh.material.dispose(); } mesh = null; plan = null; all = null; net = null; key = shownKey = ''; spots = []; onScreen = []; owed = last = spent = counted = 0; names?.clear(); };
  const build = (s: BloodFlowState) => {
    drop(); net = s.network; plan = planFlow(net, {start: s.start, kind: s.kind}); all = ribbons(net, plan); if (names) spots = nameSpots(net, chainsOf(net, plan));
    const g = new T.BufferGeometry();
    for (const [name, array, size] of [['position', all.position, 3], ['along', all.along, 3], ['side', all.side, 1], ['radius', all.radius, 1], ['arrival', all.arrival, 1], ['phase', all.phase, 1], ['tint', all.tint, 3], ['sense', all.sense, 1]] as const) g.setAttribute(name, new T.BufferAttribute(array, size));
    mesh = new T.Mesh(g, new T.ShaderMaterial({uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false}));
    mesh.name = s.network.region === 'nerves' ? 'Nerve signals' : 'Blood flow'; mesh.frustumCulled = false; mesh.renderOrder = 20; mesh.raycast = () => {}; scene.add(mesh);
  };
  /** only vessels that are on screen carry flow (hidden with Hide, a system switch, a region …) */
  const filter = (shown: (id: string) => boolean) => {
    if (!mesh || !all || !net) return false;
    const on = net.vessels.map(v => v.parts.some(shown)), k = on.map(x => x ? 1 : 0).join('');
    if (k === shownKey) return false; shownKey = k; onScreen = on;
    const keep = all.ranges.filter(r => on[r.vessel]), index = new Uint32Array(keep.reduce((s, r) => s + r.to - r.from, 0)); let o = 0;
    for (const r of keep) { index.set(all.index.subarray(r.from, r.to), o); o += r.to - r.from; }
    mesh.geometry.setIndex(new T.BufferAttribute(index, 1)); return true;
  };
  return {
    update(s, dt, shown, still, changed) {
      asked = s;
      if (!s) { if (!mesh) return false; drop(); restart = NaN; wasVisible = false; return true; }
      let draw = false; const want = s.network.region + '|' + (s.start ?? '') + '|' + s.kind;
      if (want !== key || s.network !== net) { build(s); key = want; run = 0; draw = true; changed = true; }
      if (s.restart !== restart) { restart = s.restart; run = 0; draw = true; }
      if (changed && filter(shown)) draw = true;
      // the centrelines belong to the resting pose: while a joint is moved or the parts are spread out, no flow is drawn beside the vessels
      if (mesh!.visible !== still) mesh!.visible = still;
      if (still !== wasVisible) { wasVisible = still; draw = true; }
      if (s.playing && still && mesh!.geometry.index!.count) {
        run += dt * s.speed * FLOW_SPEED; owed += dt;
        if (!s.eased || owed >= EASED_STEP) { owed = 0; draw = true; }
        // the time between pictures while it plays
        const now = performance.now(), took = (now - last) / 1000; last = now;
        if (!s.onSlow) spent = counted = 0; else { if (took > SLOW_FRAME) spent++; if (++counted === SLOW_COUNT) { if (spent > counted * .75) s.onSlow(); spent = counted = 0; } }
        // once everything flows, whole pulse gaps are taken off so the number stays small and the picture does not jump
        const full = plan!.length + PULSE_GAP; if (run > full + PULSE_GAP * 64) run -= PULSE_GAP * 64;
      }
      uniforms.run.value = run; return draw;
    },
    seek(m) { run = m; uniforms.run.value = m; },
    stats: () => ({on: !!mesh?.visible, run, length: plan?.length ?? 0, triangles: (mesh?.geometry.index?.count ?? 0) / 3, vessels: plan && net ? plan.vessels.map(i => net!.vessels[i].name) : [], names: names?.count() ?? 0}),
    names(camera, selected) { if (!names) return; if (!asked || !net || !plan || !mesh?.visible) { names.clear(); return; } const picked = new Set(selected), v = net.vessels, start = asked.start; names.update(net, plan, spots, asked.labels, camera, i => v[i].name === start || v[i].parts.some(id => picked.has(id)), i => onScreen[i]); },
    resize(height, fov) { uniforms.halfPixel.value = Math.tan(fov * Math.PI / 360) / Math.max(1, height); },
    dispose() { drop(); names?.dispose(); },
  };
}
