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
  const report = {vessels: V.length, joined: 0, gaps: [], disagree: [], turns: [], moved: [], unsure: [], missing: [], unreached: [], copies: [], thin: [], flank: []};
  const skeletons = new Map(), load = name => { if (!skeletons.has(name)) skeletons.set(name, meshesOf(name).flatMap(m => shellsOf(skeletonOf(m)).map(s => ({id: m.id, ...(m.alias ? {alias: m.alias} : {}), ...s}))).filter(s => s.nodes.length)); return skeletons.get(name); };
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
  const seen = new Set();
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
      if (!parts[U].length || !parts[D].length) { report.gaps.push({from: u, to: d, mm: null}); continue; }
      if (touch) report.disagree.push(`${u} > ${d}: listed as open, the meshes touch`); else if (said) report.disagree.push(`${u} > ${d}: listed as joined, the meshes are apart`);
      if (gap === Infinity) for (const a of parts[U]) for (const b of parts[D]) gap = Math.min(gap, roughGap(a, b));
      report.gaps.push({from: u, to: d, mm: Number.isFinite(gap) ? Math.round(gap * 10000) / 10 : null});
     
    }
  });
  // A vessel, or a loose piece of one, without a closed joint runs in its own lumen: its flow starts (spreading) or stops (gathering) at the end that lies nearest to where it belongs: the
  // neighbour named in the data, or a piece of the same vessel that has its place already. Between the two goes a link that only keeps the time (`open`); the gap itself is never drawn.
  /** the vessels one and two steps upstream, in the region */
  const ancestors = vi => { const up = V[vi].upstream.filter(n => index.has(n)).map(n => index.get(n)); return [...new Set([...up, ...up.flatMap(u => V[u].upstream.filter(n => index.has(n)).map(n => index.get(n)))])]; };
  const border = V.map(() => false), links = [], CRUMB = .005;
  const lengthOf = g => g.flatMap(idsOf).reduce((s, i) => s + adj[i].reduce((t, [, w]) => t + w, 0) / 2, 0), rooted = (vi, g) => g.some(s => roots[vi].some(r => partOf[r] === s));
  V.forEach((v, vi) => {
    const next = spreads(v) ? v.upstream : v.downstream, inside = next.filter(n => index.has(n) && parts[index.get(n)].length), outside = next.filter(n => !index.has(n));
    const loose = groups[vi].filter(g => !rooted(vi, g)), home = groups[vi].filter(g => rooted(vi, g)).flat().flatMap(idsOf), near = inside.flatMap(n => parts[index.get(n)].flatMap(idsOf));
    // a loose piece that lies right beside the vessel one step higher belongs there
    if (spreads(v) && inside.length) { const high = ancestors(vi).filter(n => !inside.includes(V[n].name)).flatMap(n => parts[n].flatMap(idsOf)), ends = loose.flatMap(g => g.flatMap(leavesOf)); near.push(...high.filter(t => ends.some(e => dist(nodes[t].p, nodes[e].p) - nodes[t].r < .006))); }
    // the neighbour of a vessel that leaves the region is only looked at; without a mesh of it, its partner of the other side is, mirrored
    const beyond = inside.length ? [] : outside.flatMap(n => { const own = load(n); if (own.length) return own.flatMap(s => s.pts); const other = n.replace(/\b(Left|Right|left|right)\b/, w => ({Left: 'Right', Right: 'Left', left: 'right', right: 'left'})[w]); return other === n ? [] : load(other).flatMap(s => s.pts.map(([x, y, z]) => [-x, y, z])); }).concat(/* `beside`: a structure that runs where the vessel leaves for one the model does not have; looked at only to tell the ends apart */ inside.length ? [] : (v.beside ?? []).flatMap(n => load(n).flatMap(s => s.pts))).filter((_, k) => k % 3 === 0);
    while (loose.length) {
      let best = null;
      for (const g of loose) {
        const ends = g.flatMap(leavesOf);
        for (const e of ends.length ? ends : g.flatMap(idsOf)) {
          for (const list of [near, home]) for (const t of list) { const d = dist(nodes[t].p, nodes[e].p) - nodes[t].r; if (!best || d < best.d) best = {d, e, g, t}; }
          for (const p of beyond) { const d = dist(p, nodes[e].p); if (!best || d < best.d) best = {d, e, g}; }
        }
      }
      if (!best) { report.missing.push(`${v.name}: no neighbour to tell its ends apart`); break; }
      loose.splice(loose.indexOf(best.g), 1); const more = home.length > 0; if (more && lengthOf(best.g) < CRUMB) continue;
      if (more) { const ends = best.g.flatMap(leavesOf), pick = list => ends.reduce((m, e) => { for (const t of list) { const d = dist(nodes[t].p, nodes[e].p); if (!m || d < m.d) m = {d, e}; } return m; }, null), a = pick(near), b = pick(home), q = i => nodes[i].p.map(x => Math.round(x * 1000)).join(',');
        // the neighbour decides which end it is (a lumbar vein beside another one still empties at its inner end); the two answers are listed when they differ
        if (a) { best.e = a.e; let d = Infinity; for (const t of [...near, ...home]) { const x = dist(nodes[t].p, nodes[a.e].p) - nodes[t].r; if (x < d) { d = x; best.t = t; best.d = x; } } }
        if (a && b && a.e !== b.e) report.unsure.push(`${v.name} ${Math.round(lengthOf(best.g) * 1000)} mm long: by the neighbour ${q(a.e)} (${Math.round(a.d * 1000)}), by its own piece ${q(b.e)} (${Math.round(b.d * 1000)}), used ${q(best.e)}`); }
      roots[vi].push(best.e); home.push(...best.g.flatMap(idsOf));
      if (best.t === undefined) border[vi] = true; else { links.push(spreads(v) ? [best.t, best.e] : [best.e, best.t]); }
      // a vessel between two neighbours that touches neither (anterior communicating artery) is entered, or left, at both its ends
      if (!more && inside.length > 1) { const ends = best.g.flatMap(leavesOf), used = new Set([best.e]); for (const n of inside) { let m = null; for (const t of parts[index.get(n)].flatMap(idsOf)) for (const e of ends) { const d = dist(nodes[t].p, nodes[e].p); if (!m || d < m.d) m = {d, e, t}; } if (m && !used.has(m.e)) { used.add(m.e); roots[vi].push(m.e); links.push(spreads(v) ? [m.t, m.e] : [m.e, m.t]); } } }
      if (more) { const others = groups[vi].filter(g => g !== best.g).flat(), mm = Math.round(Math.min(...best.g.flatMap(a => others.map(b => Math.min(contact(a, b).gap, roughGap(a, b))))) * 10000) / 10, was = report.gaps.find(x => x.from === v.name && x.to === v.name); if (was) was.mm = Math.min(was.mm, mm); else report.gaps.push({from: v.name, to: v.name, mm}); }
    }
  });
  // A mesh that takes a stretch of its trunk along (segmental branches in the liver) touches the trunk with several ends: the joint is the end nearest to where the trunk itself begins (for a vein:
  // empties), otherwise the shared stretch would run against the trunk. Trunks first, so that their own direction is settled. An arcade fed by two vessels keeps its joints.
  const depth = new Map(), depthOf = vi => { if (!depth.has(vi)) { depth.set(vi, 0); const up = (spreads(V[vi]) ? V[vi].upstream : V[vi].downstream).filter(n => index.has(n)); depth.set(vi, up.length ? 1 + Math.max(...up.map(n => depthOf(index.get(n)))) : 0); } return depth.get(vi); };
  for (const vi of V.map((_, i) => i).sort((a, b) => depthOf(a) - depthOf(b))) {
    const v = V[vi], next = (spreads(v) ? v.upstream : v.downstream).filter(n => index.has(n)); if (next.length !== 1) continue;
    const trunk = index.get(next[0]), on = parts[trunk].flatMap(idsOf); if (!roots[trunk].length) continue;
    const {d} = shortest(adj, roots[trunk].map(r => [r, 0]));
    // the vessel above the trunk counts as well: a segmental artery that starts at the hilum itself is not fed from its far end
    const higher = spreads(v) ? ancestors(vi).filter(n => n !== trunk) : [], above = higher.flatMap(n => parts[n].flatMap(idsOf));
    for (const c of cross) {
      const [mine, its] = spreads(v) ? [1, 0] : [0, 1]; if (owner[c[mine]] !== vi || owner[c[its]] !== trunk) continue;
      let best = null; const group = groups[vi].find(g => g.includes(partOf[c[mine]]));
      for (const e of group.flatMap(leavesOf)) { const m = nearest(nodes, nodes[e].p, on); if (m.d <= nodes[m.i].r + TOUCH && (!best || d[m.i] < best.d)) best = {d: d[m.i], e, to: m.i}; if (above.length) { const h = nearest(nodes, nodes[e].p, above); if (h.d <= nodes[h.i].r + TOUCH && (!best || best.d >= 0)) best = {d: -1, e, to: h.i}; } }
      if (!best || best.e === c[mine] || (best.d >= 0 && d[c[its]] - best.d < .01) || dist(nodes[best.e].p, nodes[c[mine]].p) < .01) continue;
      report.moved.push(`${v.name}: ${Math.round(dist(nodes[best.e].p, nodes[c[mine]].p) * 1000)} mm`);
      roots[vi] = roots[vi].map(r => r === c[mine] ? best.e : r); c[mine] = best.e; c[its] = best.to;
    }
  }
  // flow that starts (or ends) at places far apart in one vessel: right for an arcade, worth a look anywhere else
  V.forEach((v, vi) => { const far = Math.max(0, ...roots[vi].flatMap(a => roots[vi].map(b => dist(nodes[a].p, nodes[b].p)))); if (far > .01 && groups[vi].some(g => g.flatMap(idsOf).filter(i => roots[vi].includes(i)).length > 1)) report.turns.push(`${v.name} ${Math.round(far * 1000)} mm`); });
  // directions: away from the root where the blood spreads out, towards it where it gathers. With two roots (an arcade) the two flows meet half way.
  const edges = [];
  V.forEach((v, vi) => {
    if (!roots[vi].length) return;
    const {d} = shortest(adj, roots[vi].map(r => [r, 0])), lost = parts[vi].flatMap(idsOf).filter(i => d[i] === Infinity).length;
    if (lost) report.unreached.push({name: v.name, points: lost, of: parts[vi].reduce((s, p) => s + p.nodes.length, 0)});
    for (const s of parts[vi]) for (const i of idsOf(s)) for (const [j] of adj[i]) if (d[i] < d[j] || (d[i] === d[j] && i < j && d[i] < Infinity)) edges.push(...(spreads(v) ? [i, j] : [j, i]));
  });
  for (const c of cross) edges.push(...c);
  for (const l of links) edges.push(...l);
  const network = {version: 1, region: data.region, label: data.label,
    vessels: V.map((v, i) => ({name: v.name, kind: v.kind, parts: [...new Set([...parts[i].flatMap(p => [p.id, ...(p.also ?? [])]), ...load(v.name).flatMap(s => s.alias ?? []), ...(v.copies ?? []).flatMap(n => meshesOf(n).map(m => m.id))])], ...(border[i] ? {border: true} : {}), ...(v.kind === 'vein' && v.distributes ? {portal: true} : {}), ...(v.variation ? {variation: v.variation} : {}), ...(v.zh ? {zh: v.zh} : {}), ...(v.through ? {through: {organ: v.through.organ, to: v.through.to.map(n => index.get(n)).filter(n => n !== undefined)}} : {})})),
    nodes: nodes.flatMap(x => [...x.p, x.r].map(n => Math.round(n * 1e4))), owner, edges, open: links.length, gaps: report.gaps};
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
  for (const data of regions) if (data.model !== 'brain') /* a model of its own: its notes stand in its own panel */ for (const v of data.vessels) if (v.variation) for (const n of [v.name, ...(v.copies ?? [])]) out[n] = v.variation;
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => (a < b ? -1 : 1)));
}
