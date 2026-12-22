// Builds the flow network of a region: the skeletons of its vessels, joined where the meshes really touch, every edge pointed the way the blood runs.
// A joint named in the data is measured on the meshes; one that is wider than TOUCH stays open and is listed in `gaps`. Nothing here moves or closes a mesh.
import {skeletonOf, shellsOf, shortest, pointGrid} from './skeleton.mjs';
import {closestOnTri} from '../lib/heart-geom.mjs';

/** Two meshes are joined when their surfaces come this close (metres), the limit the vessel checks use as well. */
export const TOUCH = .001;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const CELL = .0025;
function triGrid(sk) { if (!sk.grid) { sk.grid = pointGrid(sk.tris.map(t => [0, 1, 2].map(i => (sk.pts[t[0]][i] + sk.pts[t[1]][i] + sk.pts[t[2]][i]) / 3)), CELL); sk.lo = [0, 1, 2].map(i => Math.min(...boxOf(sk.pts, i))); sk.hi = [0, 1, 2].map(i => Math.max(...boxOf(sk.pts, i))); } return sk.grid; }
function boxOf(pts, i) { let lo = Infinity, hi = -Infinity; for (const p of pts) { if (p[i] < lo) lo = p[i]; if (p[i] > hi) hi = p[i]; } return [lo, hi]; }
/** Where two skeletonised meshes come close: the smallest wall-to-wall distance found (metres; Infinity beyond about 2 mm) and the points within TOUCH of the other wall. */
export function contact(a, b) {
  let gap = Infinity; const at = [];
  for (const [x, y] of [[a, b], [b, a]]) {
    const g = triGrid(y);
    for (const p of x.pts) {
      if (p.some((v, i) => v < y.lo[i] - CELL || v > y.hi[i] + CELL)) continue;
      let best = Infinity; for (const k of g.near(p)) { const [u, v, w] = y.tris[k], q = closestOnTri(p, y.pts[u], y.pts[v], y.pts[w]); best = Math.min(best, dist(p, q)); }
      if (best < gap) gap = best; if (best <= TOUCH) at.push(p);
    }
  }
  return {gap, at};
}
/** Distance between two meshes that do not touch (point to point, metres): only for the report. */
export function roughGap(a, b) { let m = Infinity; const thin = s => s.pts.filter((_, i) => i % Math.max(1, Math.floor(s.pts.length / 1500)) === 0), A = thin(a), B = thin(b); for (const p of A) for (const q of B) { const d = dist(p, q); if (d < m) m = d; } return m; }

const nearest = (nodes, p, ids) => { let best = -1, d = Infinity; for (const i of ids) { const x = dist(nodes[i].p, p); if (x < d) { d = x; best = i; } } return {i: best, d}; };

/**
 * `data`: FlowRegionData. `meshesOf(name)`: [{id, positions, indices}] of a structure as the viewer draws it.
 * Returns {network, report}: the network (app/blood-flow/types.ts FlowNetwork) and what a person should look at.
 */
export function buildNetwork(data, meshesOf) {
  const nodes = [], adj = [], owner = [], partOf = [], V = data.vessels, index = new Map(V.map((v, i) => [v.name, i]));
  const report = {vessels: V.length, joined: 0, gaps: [], disagree: [], turns: [], missing: [], unreached: [], copies: [], thin: [], flank: []};
  const skeletons = new Map(), load = name => { if (!skeletons.has(name)) skeletons.set(name, meshesOf(name).flatMap(m => shellsOf(skeletonOf(m)).map(s => ({id: m.id, ...s}))).filter(s => s.nodes.length)); return skeletons.get(name); };
  const add = (a, b) => { const w = dist(nodes[a].p, nodes[b].p); adj[a].push([b, w]); adj[b].push([a, w]); };
  const parts = V.map((v, vi) => {
    const list = load(v.name).slice().sort((a, b) => b.nodes.length - a.nodes.length), kept = [];
    if (!list.length) report.missing.push(v.name);
    for (const s of list) {
      // the same vessel drawn twice (two copies of one mesh lie on each other): one centreline is enough
      const twin = kept.find(k => s.nodes.every(x => k.nodes.some(y => dist(x.p, y.p) < Math.max(.001, y.r * .5))));
      if (twin) { report.copies.push(`${v.name} ${s.id}`); twin.also = [...(twin.also ?? []), s.id]; continue; }
      s.base = nodes.length; s.nodes.forEach((x, i) => { nodes.push(x); adj.push(s.adj[i].map(([j, w]) => [j + s.base, w])); owner.push(vi); partOf.push(s); }); kept.push(s);
      if (s.cover < .95 && !report.thin.includes(`${v.name} ${s.id}`)) report.thin.push(`${v.name} ${s.id}`);
    }
    return kept;
  });
  const idsOf = s => Array.from({length: s.nodes.length}, (_, i) => s.base + i), leavesOf = s => idsOf(s).filter(i => partOf[i].adj[i - s.base].length <= 1);
  /** the best place where part a and part b touch with an end of one of them: {branch node, trunk node} */
  const meet = (a, b) => {
    const c = contact(a, b); if (!c.at.length) return {gap: c.gap};
    let best = null;
    for (const [x, y] of [[a, b], [b, a]]) for (const l of leavesOf(x)) {
      let d = Infinity, p = null; for (const q of c.at) { const k = dist(q, nodes[l].p); if (k < d) { d = k; p = q; } }
      let over = d - nodes[l].r;
      // an end that lies inside the other vessel (many branches start inside the wall of the aorta) is a joint as well, however far in it starts
      const m = nearest(nodes, nodes[l].p, idsOf(y)); if (m.d < nodes[m.i].r && nodes[m.i].r > nodes[l].r) { over = Math.min(over, m.d - nodes[m.i].r); p = nodes[l].p; }
      if (!best || over < best.over) best = {over, l, p, y, r: nodes[l].r};
    }
    // the walls touch, but not at an end: the vessels only cross each other there
    if (!best || best.over > Math.max(.004, best.r)) {
      const m = c.at.reduce((q, p) => q.map((x, i) => x + p[i] / c.at.length), [0, 0, 0]);
      return {gap: c.gap, crossing: true, side: [nearest(nodes, m, idsOf(a)).i, nearest(nodes, m, idsOf(b)).i]};
    }
    const close = c.at.filter(q => dist(q, best.p) < best.r * 2 + .001), near = close.length ? close : [best.p], mid = [0, 1, 2].map(i => near.reduce((s, q) => s + q[i], 0) / near.length);
    return {gap: c.gap, from: best.l, to: nearest(nodes, mid, idsOf(best.y)).i, over: best.over};
  };
  // the pieces of one vessel join where they touch, at an end or on the side (the short pieces that close the end of a vessel, `<id>-END`, lie around it)
  for (const list of parts) for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const m = meet(list[i], list[j]); if (m.from !== undefined) add(m.from, m.to); else if (m.side) add(...m.side); }
  /** pieces that hang together, per vessel */
  const groups = parts.map(list => { const left = new Set(list), out = []; for (const s of list) { if (!left.has(s)) continue; left.delete(s); const g = [s]; for (const x of g) for (const i of idsOf(x)) for (const [j] of adj[i]) if (left.has(partOf[j])) { left.delete(partOf[j]); g.push(partOf[j]); } out.push(g); } return out; });
  const cross = [], roots = V.map(() => []), spreads = v => v.kind === 'artery' || !!v.distributes;   // cross: joints between vessels, [node of the upstream vessel, node of the downstream one]
  const seen = new Set(), gapOf = V.map(() => false);
  V.forEach((v, vi) => {
    for (const [u, d] of [...v.upstream.map(n => [n, v.name]), ...v.downstream.map(n => [v.name, n])]) {
      if (!index.has(u) || !index.has(d) || seen.has(u + '>' + d)) continue; seen.add(u + '>' + d);
      const U = index.get(u), D = index.get(d), said = /* only the joints the list names are open: a vessel cut off from its trunk still feeds its own branches */ ![...(V[U].gap ?? []), ...(V[D].gap ?? [])].some(g => g.with === u || g.with === d);
      // a structure of several separate pieces (the lumbar arteries …) joins the trunk with each of them: one joint for every group of pieces of the branch or tributary
      const many = spreads(V[D]) ? D : U, one = many === D ? U : D; let gap = Infinity, touch = false;
      // a small vein that empties into a portal branch (paraumbilical veins) goes along with the portal blood; it does not turn it round
      const aside = V[D].kind === 'vein' && V[D].distributes && !V[U].distributes && V[D].upstream.some(n => index.has(n) && V[index.get(n)].distributes);
      const join = (uNode, dNode) => { cross.push([uNode, dNode]); touch = true; if (spreads(V[D]) && !aside) roots[D].push(dNode); if (!spreads(V[U])) roots[U].push(uNode); };
      for (const group of groups[many]) {
        let best = null, flank = null;
        // the vessels themselves first; a short piece that closes a vessel end (`<id>-END`) makes the joint only when they do not touch
        const closer = p => p.id.endsWith('-END');
        for (const ends of [false, true]) if (!best && !flank) for (const a of group) for (const b of parts[one]) if ((closer(a) || closer(b)) === ends) { const m = meet(a, b); gap = Math.min(gap, m.gap); if (m.from !== undefined && (!best || m.over < best.over)) best = m; if (m.side && !flank) flank = m.side; }
        if (!best && !flank) continue;
        if (!said) { touch = true; continue; }
        const [x, y] = best ? [best.from, best.to] : flank; join(...(owner[x] === U ? [x, y] : [y, x]));
        if (!best) report.flank.push(`${u} > ${d}`);
      }
      if (touch && said) { report.joined++; continue; }
      if (!parts[U].length || !parts[D].length) { report.gaps.push({from: u, to: d, mm: null}); if (spreads(V[D])) gapOf[D] = d; if (!spreads(V[U])) gapOf[U] = u; continue; }
      if (touch) report.disagree.push(`${u} > ${d}: listed as open, the meshes touch`); else if (said) report.disagree.push(`${u} > ${d}: listed as joined, the meshes are apart`);
      if (gap === Infinity) for (const a of parts[U]) for (const b of parts[D]) gap = Math.min(gap, roughGap(a, b));
      report.gaps.push({from: u, to: d, mm: Number.isFinite(gap) ? Math.round(gap * 10000) / 10 : null});
      if (spreads(V[D])) gapOf[D] = d; if (!spreads(V[U])) gapOf[U] = u;
    }
  });
  // the end of a vessel where its flow starts (spreading) or stops (gathering): its joint, or the end that looks at the neighbour outside the region or beyond an open joint
  const border = V.map(() => false);
  V.forEach((v, vi) => {
    if (roots[vi].length || !parts[vi].length) return;
    const next = spreads(v) ? v.upstream : v.downstream, outside = next.filter(n => !index.has(n)); /* a way out of the region that the list calls open is no way out */ border[vi] = !gapOf[vi] && !(outside.length && outside.every(n => (v.gap ?? []).some(g => g.with === n)));
    const ends = parts[vi].flatMap(leavesOf), all = ends.length ? ends : parts[vi].flatMap(idsOf); let best = null;
    for (const n of outside.length ? outside : next) for (const s of load(n)) for (const e of all) { let d = Infinity; for (let k = 0; k < s.pts.length; k += 3) d = Math.min(d, dist(s.pts[k], nodes[e].p)); if (!best || d < best.d) best = {d, e}; }
    if (best) roots[vi].push(best.e); else { report.missing.push(`${v.name}: no neighbour to tell its ends apart`); border[vi] = false; }
  });
  // flow that starts (or ends) at places far apart in one vessel: right for an arcade, worth a look anywhere else
  V.forEach((v, vi) => { const far = Math.max(0, ...roots[vi].flatMap(a => roots[vi].map(b => dist(nodes[a].p, nodes[b].p)))); if (far > .01 && groups[vi].some(g => g.flatMap(idsOf).filter(i => roots[vi].includes(i)).length > 1)) report.turns.push(`${v.name} ${Math.round(far * 1000)} mm`); });
  // directions: away from the root where the blood spreads out, towards it where it gathers. With two roots (an arcade) the two flows meet half way.
  const edges = [];
  V.forEach((v, vi) => {
    if (!roots[vi].length) return;
    const {d} = shortest(adj, roots[vi].map(r => [r, 0])), lost = parts[vi].flatMap(idsOf).filter(i => d[i] === Infinity).length;
    // a vessel that is itself in pieces: the ones the flow cannot get to are listed as an open place too (crumbs under 5 mm are left out)
    const cut = groups[vi].filter(g => { const ids = g.flatMap(idsOf); return ids.every(i => d[i] === Infinity) && ids.reduce((s, i) => s + adj[i].reduce((t, [, w]) => t + w, 0) / 2, 0) > .005; }), whole = groups[vi].filter(g => g.flatMap(idsOf).some(i => d[i] < Infinity)).flat();
    if (cut.length && whole.length) report.gaps.push({from: v.name, to: v.name, mm: Math.round(Math.min(...cut.flatMap(g => g.flatMap(a => whole.map(b => Math.min(contact(a, b).gap, roughGap(a, b)))))) * 10000) / 10});
    if (lost) report.unreached.push({name: v.name, points: lost, of: parts[vi].reduce((s, p) => s + p.nodes.length, 0)});
    for (const s of parts[vi]) for (const i of idsOf(s)) for (const [j] of adj[i]) if (d[i] < d[j] || (d[i] === d[j] && i < j && d[i] < Infinity)) edges.push(...(spreads(v) ? [i, j] : [j, i]));
  });
  for (const c of cross) edges.push(...c);
  const network = {version: 1, region: data.region, label: data.label,
    vessels: V.map((v, i) => ({name: v.name, kind: v.kind, parts: [...new Set([...parts[i].flatMap(p => [p.id, ...(p.also ?? [])]), ...(v.copies ?? []).flatMap(n => meshesOf(n).map(m => m.id))])], ...(border[i] ? {border: true} : {}), ...(v.kind === 'vein' && v.distributes ? {portal: true} : {}), ...(v.variation ? {variation: v.variation} : {}), ...(v.through ? {through: {organ: v.through.organ, to: v.through.to.map(n => index.get(n)).filter(n => n !== undefined)}} : {})})),
    nodes: nodes.flatMap(x => [...x.p, x.r].map(n => Math.round(n * 1e4))), owner, edges, gaps: report.gaps};
  return {network, report};
}

/** Names that do not fit together (both sides of a joint must say the same); a region with problems is not built. */
export function dataProblems(data) {
  const by = new Map(), out = [];
  for (const v of data.vessels) { if (by.has(v.name)) out.push(`listed twice: ${v.name}`); by.set(v.name, v); }
  for (const v of data.vessels) {
    if (v.kind !== 'artery' && v.kind !== 'vein') out.push(`${v.name}: kind`);
    if (v.distributes && v.kind !== 'vein') out.push(`${v.name}: only a vein can be marked as distributing`);
    for (const n of v.downstream) if (by.has(n) && !by.get(n).upstream.includes(v.name)) out.push(`${v.name} > ${n}: ${n} does not list it`);
    for (const n of v.upstream) if (by.has(n) && !by.get(n).downstream.includes(v.name)) out.push(`${n} > ${v.name}: ${n} does not list it`);
    for (const n of [...v.upstream, ...v.downstream]) if (by.has(n) && by.get(n).kind !== v.kind) out.push(`${v.name} / ${n}: an artery and a vein are joined`);
    for (const n of v.anastomosis ?? []) if (by.has(n) && !(by.get(n).anastomosis ?? []).includes(v.name)) out.push(`${v.name} = ${n}: ${n} does not list it`);
    for (const n of v.copies ?? []) if (by.has(n)) out.push(`${v.name}: its copy ${n} is listed as well`);
    for (const n of v.through?.to ?? []) if (!by.has(n)) out.push(`${v.name} through: ${n} is not in the region`);
    if (!v.connected && !v.gap?.length) out.push(`${v.name}: open joint without a place`);
  }
  return out;
}

/** Notes on varying origins for the information cards: {structure name: {en, zh}} (app/mj-vessel-variation.json). */
export function variationNotes(regions) {
  const out = {};
  for (const data of regions) for (const v of data.vessels) if (v.variation) for (const n of [v.name, ...(v.copies ?? [])]) out[n] = v.variation;
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => (a < b ? -1 : 1)));
}
