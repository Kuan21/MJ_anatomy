// Names beside the vessels that carry flow: English above Chinese, on plain HTML boxes over the picture (never part of the 3D scene, never in the way of a tap).
// The widest vessels come first (then the longest); a name that would cover one already placed is left out. On a phone only the chosen vessel is named.
import * as T from 'three';
import type {FlowPlan} from './plan';
import type {FlowNetwork} from './types';
import {flowColour} from './colours';

export interface FlowNameSpot {vessel: number; at: [number, number, number]; weight: number}

/** Where the name of each vessel of a plan points: the middle of its longest unbroken stretch. Exported for the tests. */
export function nameSpots(net: FlowNetwork, chains: {vessel: number; points: number[]}[]): FlowNameSpot[] {
  const N = net.nodes, best = new Map<number, {length: number; at: number; weight: number}>();
  for (const {vessel, points} of chains) {
    let length = 0; const run = points.map((p, i) => { if (i) length += Math.hypot(...[0, 1, 2].map(k => N[p * 4 + k] - N[points[i - 1] * 4 + k])); return length; });
    if (length <= (best.get(vessel)?.length ?? 0)) continue;
    const at = points[run.findIndex(x => x >= length / 2)]; best.set(vessel, {length, at, weight: Math.sqrt(length) * N[at * 4 + 3] ** 2});
  }
  return [...best].map(([vessel, b]) => ({vessel, at: [0, 1, 2].map(k => N[b.at * 4 + k] / 1e4) as [number, number, number], weight: b.weight})).sort((a, b) => b.weight - a.weight);
}

export interface NameBox {x: number; y: number; w: number; h: number}
const apart = (a: NameBox, b: NameBox) => a.x > b.x + b.w + 4 || b.x > a.x + a.w + 4 || a.y > b.y + b.h + 3 || b.y > a.y + a.h + 3;
/** The boxes that fit, in the order given: inside `free`, clear of `taken` (panels) and of the ones before. Exported for the tests. */
export function placeNames(wanted: NameBox[], free: NameBox, most: number, taken: NameBox[] = []): boolean[] {
  const kept: NameBox[] = [];
  return wanted.map(b => { const ok = kept.length < most && b.x >= free.x && b.y >= free.y && b.x + b.w <= free.x + free.w && b.y + b.h <= free.y + free.h && kept.every(k => apart(k, b)) && taken.every(k => apart(k, b)); if (ok) kept.push(b); return ok; });
}

/** Left edge of a name: to the right of its point. A picked vessel is always named, so there the name changes sides (or moves in) when the right side is too narrow. */
export function nameLeft(px: number, w: number, free: {x: number; w: number}, picked: boolean): number {
  const right = px + 8, end = free.x + free.w - w;
  if (!picked || right <= end || px < free.x || px > free.x + free.w) return right;
  return px - 8 - w >= free.x ? px - 8 - w : Math.max(free.x, end);
}

export function createFlowNames(host: HTMLElement) {
  const layer = document.createElement('div'); layer.className = 'flow-names'; layer.setAttribute('aria-hidden', 'true'); host.appendChild(layer);
  let items: {spot: FlowNameSpot; box: HTMLDivElement; w: number; h: number}[] = [], seen = '', labelsOf: unknown = null, planOf: FlowPlan | null = null;
  const point = new T.Vector3();
  const clear = () => { for (const i of items) i.box.remove(); items = []; seen = ''; labelsOf = null; planOf = null; };
  return {
    clear,
    dispose() { clear(); layer.remove(); },
    /** `chosen`: the vessels picked by the reader (or the one the flow starts from); `shown`: vessels with something on screen */
    update(net: FlowNetwork, plan: FlowPlan, spots: FlowNameSpot[], labels: {en: string; zh: string}[] | undefined, camera: T.PerspectiveCamera, chosen: (vessel: number) => boolean, shown: (vessel: number) => boolean) {
      if (!labels) { if (items.length) clear(); return; }
      if (labels !== labelsOf || plan !== planOf) {
        clear(); labelsOf = labels; planOf = plan;
        items = spots.map(spot => {
          const box = document.createElement('div'), en = document.createElement('b'), zh = document.createElement('span'), v = net.vessels[spot.vessel], l = labels[spot.vessel];
          box.className = 'flow-name'; box.style.setProperty('--flow', flowColour(v)); en.lang = 'en'; en.textContent = l.en; zh.textContent = l.zh; box.appendChild(en); if (l.zh) box.appendChild(zh); box.style.visibility = 'hidden';
          return {spot, box, w: 0, h: 0};
        });
      }
      const w = host.clientWidth, h = host.clientHeight, phone = (host.ownerDocument.defaultView?.innerWidth ?? w) < 768, picked = items.map(i => chosen(i.spot.vessel) && shown(i.spot.vessel));
      const now = [w, h, picked.map(Number).join(''), items.map(i => +shown(i.spot.vessel)).join(''), ...camera.matrixWorld.elements.map(x => x.toFixed(4)), ...camera.projectionMatrix.elements.map(x => x.toFixed(4))].join();
      if (now === seen) return; seen = now;
      const side = phone ? null : host.ownerDocument.querySelector('.layers-panel')?.getBoundingClientRect(), left = side && side.width ? side.right + 6 : 6, free = {x: left, y: phone ? 150 : 130, w: w - left - 8, h: h - (phone ? 300 : 210)};
      const order = items.map((item, i) => ({item, i})).filter(({item, i}) => shown(item.spot.vessel) && (!phone || picked[i])).sort((a, b) => +picked[b.i] - +picked[a.i]).slice(0, 40);
      const boxes = order.map(({item, i}) => {
        if (!item.box.isConnected) { layer.appendChild(item.box); item.w = item.box.offsetWidth; item.h = item.box.offsetHeight; }
        point.set(...item.spot.at).project(camera); if (point.z > 1) return {x: -1e4, y: 0, w: 1, h: 1};
        const px = (point.x + 1) * w / 2; return {x: nameLeft(px, item.w, free, picked[i]), y: (1 - point.y) * h / 2 - item.h / 2, w: item.w, h: item.h};
      });
      const panels = phone ? [] : [...host.ownerDocument.querySelectorAll('.right-tool-rail,.right-workspace>*')].map(e => e.getBoundingClientRect()).filter(r => r.width).map(r => ({x: r.x, y: r.y, w: r.width, h: r.height}));
      const keep = placeNames(boxes, free, phone ? 2 : w < 1200 ? 8 : 12, panels), on = new Set<HTMLElement>();
      order.forEach(({item}, k) => { if (!keep[k]) return; on.add(item.box); item.box.style.transform = `translate(${Math.round(boxes[k].x)}px,${Math.round(boxes[k].y)}px)`; });
      for (const i of items) i.box.style.visibility = on.has(i.box) ? 'visible' : 'hidden';
    },
    count: () => items.filter(i => i.box.style.visibility === 'visible').length,
  };
}
