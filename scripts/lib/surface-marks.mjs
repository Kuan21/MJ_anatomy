// Helpers for marks coloured on an organ or bone surface (kind 'region'): patches cut from the mesh where a field is positive, split into one part per piece, with a male
// structure and female siblings. Used by scripts/paokao-structures/pelvis-perineum-regions.mjs (pelvis-organ-regions.mjs carries its own copy of the same helpers).
import {visibility, polylineDistance, islands, sub, add, mul, unit, len, dot} from './bone-regions.mjs';
import {merge} from './paokao-util.mjs';

/** Terms for an edge, a junction, a surface, a fold or a curve are a thin line about 1.5 mm wide; areas are coloured (使用者 2026-11-21, via 總管). */
export const W = .00075, THIN = {maxEdge: .0005};

export function surfaceMarks(U, LIFT, kind = 'region') {
  const out = [], specs = new Map();
  const meshes = new Map(), M = n => meshes.get(n) ?? meshes.set(n, U.mesh(n)).get(n);
  const vis = n => M(n).tris.length < 20000 ? visibility(n, M(n)) : () => true;
  const patch = (organs, field, off, opts = {}) => {
    const per = organs.map(o => { const v = vis(o); return {bone: o, geometry: U.fieldPatch(o, (p, n) => { const f = field(p, n, o); return n && f > 0 && !v(p) ? -.001 : f; }, {off, margin: .004, maxEdge: .0012, smooth: 2, ...opts})}; }).filter(x => x.geometry.indices.length);
    const g = per.length ? merge(per.map(x => x.geometry)) : {positions: new Float32Array(0), indices: new Uint32Array(0)}; g.pieces = per; g.errAbs = off <= LIFT.part ? .0007 : .0004; return g;
  };
  const ball = (c, r) => p => r - len(sub(p, c));
  const near = (pts, r) => p => r - polylineDistance(pts, p);
  const facing = (dir, min) => (p, n) => n ? (dot(n, unit(dir)) - min) * .01 : .01;
  const all = (...fs) => (p, n, o) => Math.min(...fs.map(f => f(p, n, o)));
  const any = (...fs) => (p, n, o) => Math.max(...fs.map(f => f(p, n, o)));
  const card = (organ, zhOrgan, where, role) => ({origin: [organ, zhOrgan], course: where, supply: role});
  const box = n => { const m = M(n); return {lo: m.lo, hi: m.hi, c: mul(add(m.lo, m.hi), .5), size: Math.max(...m.hi.map((v, k) => v - m.lo[k]))}; };
  const owner = o => o.replace(/ @(male|female)$/, '');
  /** One part per separate piece (per mesh the mark spans and per island), selected together in the viewer (app/mj-mark-unit.ts). `sex` null: shown in both modes. */
  const emit = (sex, {name, zh, system, parent, geometry, card: c}) => {
    const list = (geometry.pieces ?? [{bone: parent, geometry}]).flatMap(({bone, geometry: g}) => islands(g).map(x => ({parent: owner(bone), geometry: x})));
    if (!list.length) throw new Error(`surface mark ${name} (${sex ?? 'both'}): empty patch`);
    const base = {kind, system, errorAbs: geometry.errAbs ?? .0004, refs: []};
    if (sex !== 'female' || !specs.has(name)) { const s = {name, zh, ...base, parent: list[0].parent, ...(sex ? {sex} : {}), geometry: [list[0].geometry], card: c, siblings: list.slice(1).map(x => ({geometry: [x.geometry], ...(sex ? {sex} : {}), parent: x.parent}))}; specs.set(name, s); out.push(s); }
    else specs.get(name).siblings.push(...list.map(x => ({geometry: [x.geometry], sex: 'female', parent: x.parent})));
  };
  return {out, M, patch, ball, near, facing, all, any, card, box, emit};
}
