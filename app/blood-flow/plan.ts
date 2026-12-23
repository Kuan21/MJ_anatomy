// What plays: from the network of a region and the vessel picked, which stretches flow and when the blood gets there. Pure functions (tested by scripts/test-blood-flow.mjs).
import type {FlowNetwork, KindFilter} from './types';

export interface FlowPlan {
  /** 1 for every edge of the network that flows */
  on: Uint8Array;
  /** metres the blood has run when it gets to a point (Infinity: never) */
  arrival: Float32Array;
  /** position of a point in the pattern of pulses, in metres, growing along the flow; equal on both sides of every joint, so pulses run through it */
  phase: Float32Array;
  /** arrival of the last point */
  length: number;
  /** vessels (indices) that flow */
  vessels: number[];
}
export interface PlanRequest {/** vessel name; without it the whole region flows from its own sources */start?: string; kind?: KindFilter}

/** Extra distance the blood takes to pass through an organ (metres of the time line; nothing is drawn there). */
export const THROUGH_DELAY = .02;

interface Links {out: number[][]; into: number[][]; length: Float32Array}
const cache = new WeakMap<FlowNetwork, Links>();
export function linksOf(net: FlowNetwork): Links {
  let l = cache.get(net); if (l) return l;
  const n = net.owner.length, out: number[][] = Array.from({length: n}, () => []), into: number[][] = Array.from({length: n}, () => []), length = new Float32Array(net.edges.length / 2), p = net.nodes;
  for (let e = 0; e < length.length; e++) {
    const a = net.edges[e * 2], b = net.edges[e * 2 + 1];
    out[a].push(e); into[b].push(e);
    length[e] = Math.hypot(p[a * 4] - p[b * 4], p[a * 4 + 1] - p[b * 4 + 1], p[a * 4 + 2] - p[b * 4 + 2]) / 1e4;
  }
  l = {out, into, length}; cache.set(net, l); return l;
}

/** Shortest distances along the edges that are on, with (`down`) or against the flow. */
function distances(net: FlowNetwork, on: Uint8Array, from: Iterable<readonly [number, number]>, down: boolean): Float32Array {
  const {out, into, length} = linksOf(net), d = new Float32Array(net.owner.length).fill(Infinity), heap: [number, number][] = [];
  const push = (x: number, v: number) => { heap.push([x, v]); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop()!; if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  for (const [v, at] of from) if (at < d[v]) { d[v] = at; push(d[v], v); }
  while (heap.length) {
    const [x, v] = pop(); if (x > d[v]) continue;
    for (const e of down ? out[v] : into[v]) if (on[e]) { const u = net.edges[e * 2 + (down ? 1 : 0)], y = Math.fround(x + length[e]); if (y < d[u]) { d[u] = y; push(y, u); } }
  }
  return d;
}

export function planFlow(net: FlowNetwork, {start, kind = 'both'}: PlanRequest = {}): FlowPlan {
  const {out, into, length} = linksOf(net), count = length.length, nodes = net.owner.length, V = net.vessels, own = net.owner;
  const allowed = V.map(v => kind === 'both' || v.kind === kind), gathers = (v: number) => V[v].kind === 'vein' && !V[v].portal;
  const edgeOk = new Uint8Array(count); for (let e = 0; e < count; e++) edgeOk[e] = allowed[own[net.edges[e * 2]]] && allowed[own[net.edges[e * 2 + 1]]] ? 1 : 0;
  const nodesOf: number[][] = V.map(() => []); own.forEach((v, i) => { if (out[i].length || into[i].length) nodesOf[v].push(i); });
  /** where the blood enters a vessel: points nothing of the same vessel runs into */
  const entries = (v: number) => nodesOf[v].filter(i => !into[i].some(e => own[net.edges[e * 2]] === v));
  const sources: number[] = [], on = new Uint8Array(count), s = start === undefined ? -1 : V.findIndex(v => v.name === start);
  if (start === undefined) {
    // whole region: arteries from the edge of the region (or, for the portal system, from the ends of its tributaries); veins from every free end; across an open joint the time runs on, the gap is not drawn
    V.forEach((v, i) => { if (allowed[i] && (v.border || gathers(i))) for (const p of entries(i)) if (!into[p].some(e => edgeOk[e])) sources.push(p); });
  } else if (s >= 0 && allowed[s]) {
    // one vessel: from the vessel(s) just upstream of it, only along the way that leads to it
    const first = new Set<number>();
    for (const i of nodesOf[s]) for (const e of into[i]) { const u = own[net.edges[e * 2]]; if (u !== s && edgeOk[e]) first.add(e); }
    const lead = new Set<number>(), st = [...first].map(e => net.edges[e * 2]); for (const e of first) on[e] = 1;
    while (st.length) { const i = st.pop()!; if (lead.has(i)) continue; lead.add(i); const same = into[i].filter(e => edgeOk[e] && own[net.edges[e * 2]] === own[i]); if (!same.length) sources.push(i); for (const e of same) { on[e] = 1; st.push(net.edges[e * 2]); } }
    for (const i of entries(s)) if (!into[i].some(e => edgeOk[e])) sources.push(i);
    // the lead-in must not wander down the other branches of the upstream vessel: only `on` edges of it, then everything below the picked vessel
    const below = [...nodesOf[s]], seen = new Set(below);
    while (below.length) { const i = below.pop()!; for (const e of out[i]) if (edgeOk[e]) { on[e] = 1; const u = net.edges[e * 2 + 1]; if (!seen.has(u)) { seen.add(u); below.push(u); } } const t = V[own[i]].through; if (t && !out[i].length) for (const v of t.to) if (allowed[v]) for (const u of nodesOf[v]) if (!seen.has(u)) { seen.add(u); below.push(u); } }
  }
  if (start === undefined) {
    const reach = distances(net, edgeOk, sources.map(p => [p, 0] as const), true);
    // a gathering vessel flows only if its blood gets to the edge of the region: one that leads nowhere stays still
    const ends: [number, number][] = []; V.forEach((v, i) => { if (!gathers(i) || v.border) for (const p of nodesOf[i]) if (!gathers(i) || !out[p].length) ends.push([p, 0]); });
    const home = distances(net, edgeOk, ends, false);
    for (let e = 0; e < count; e++) { const a = net.edges[e * 2], b = net.edges[e * 2 + 1]; if (edgeOk[e] && reach[a] < Infinity && home[b] < Infinity) on[e] = 1; }
  }
  // arrival; an organ in between passes the blood on once it has got to the ends of the vessels that feed it
  let from: [number, number][] = sources.map(p => [p, 0]);
  const fed = new Map<number, number[]>(); V.forEach((v, i) => { if (v.through && allowed[i]) for (const t of v.through.to) (fed.get(t) ?? fed.set(t, []).get(t)!).push(i); });
  let arrival = distances(net, on, from, true);
  if (fed.size) {
    const late = new Map<number, number>();
    for (const [t, feeders] of fed) { let at = -Infinity; for (const f of feeders) for (const p of nodesOf[f]) if (!out[p].some(e => on[e]) && arrival[p] < Infinity) at = Math.max(at, arrival[p]); if (at > -Infinity) late.set(t, at + THROUGH_DELAY); }
    from = from.filter(([p]) => !late.has(own[p])); for (const [t, at] of late) for (const p of entries(t)) if (out[p].some(e => on[e]) && !into[p].some(e => on[e])) from.push([p, at]);
    arrival = distances(net, on, from, true);
  }
  for (let e = 0; e < count; e++) if (on[e] && arrival[net.edges[e * 2]] === Infinity) on[e] = 0;
  // pulses: counted from the sources where the blood spreads out, back from the outlet where it gathers, so that they fit together at every fork and every confluence
  const phase = new Float32Array(nodes), ends: [number, number][] = [];
  for (let i = 0; i < nodes; i++) if (gathers(own[i]) && into[i].some(e => on[e]) && !out[i].some(e => on[e])) ends.push([i, 0]);
  const back = distances(net, on, ends, false);
  let last = 0; const live = new Set<number>();
  for (let i = 0; i < nodes; i++) { phase[i] = gathers(own[i]) && back[i] < Infinity ? -back[i] : arrival[i] < Infinity ? arrival[i] : 0; if (arrival[i] < Infinity && (out[i].some(e => on[e]) || into[i].some(e => on[e]))) { last = Math.max(last, arrival[i]); live.add(own[i]); } }
  return {on, arrival, phase, length: last, vessels: [...live].sort((a, b) => a - b)};
}

/** Lines of points to draw (never the open joints): the longest runs of flowing edges between forks, ends and changes of vessel. */
export function chainsOf(net: FlowNetwork, plan: FlowPlan): {vessel: number; points: number[]}[] {
  const {out, into} = linksOf(net), drawn = plan.on.length - net.open, used = new Uint8Array(plan.on.length), chains: {vessel: number; points: number[]}[] = [];
  const outOn = (i: number) => out[i].filter(e => plan.on[e] && e < drawn), inOn = (i: number) => into[i].filter(e => plan.on[e] && e < drawn);
  /** the vessel a joint belongs to is the one that is not passed through: a branch leaving, a tributary coming in */
  const vesselOf = (e: number) => { const a = net.owner[net.edges[e * 2]], b = net.owner[net.edges[e * 2 + 1]]; return a === b ? a : net.vessels[a].kind === 'vein' && !net.vessels[a].portal ? a : b; };
  const walk = (e: number) => {
    const vessel = vesselOf(e), points = [net.edges[e * 2]];
    for (let x: number | undefined = e; x !== undefined && !used[x];) { used[x] = 1; const b: number = net.edges[x * 2 + 1]; points.push(b); const next: number[] = outOn(b); x = next.length === 1 && inOn(b).length === 1 && vesselOf(next[0]) === vessel ? next[0] : undefined; }
    chains.push({vessel, points});
  };
  for (let e = 0; e < drawn; e++) if (plan.on[e] && !used[e]) { const a = net.edges[e * 2], before = inOn(a); if (before.length !== 1 || outOn(a).length !== 1 || vesselOf(before[0]) !== vesselOf(e)) walk(e); }
  for (let e = 0; e < drawn; e++) if (plan.on[e] && !used[e]) walk(e);
  return chains;
}
