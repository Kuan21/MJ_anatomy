// Mesh defect scan for the whole-body vessel smoothness list (docs/vessel-smoothness-list.md). Reads every mesh the viewer draws (scripts/lib/stability-world.mjs)
// and reports, by structure name and count only, the shapes that read as "a stray dot" or "a triangle" on screen:
//   1 tiny   a loose piece of a mesh: a connected part that is not the main body and has under 24 triangles or under 2 % of the main body's area
//            (a structure whose whole mesh has under 12 triangles counts too)
//   2 sides  vessels whose tube cross-section has fewer than 16 sides (estimate from scripts/lib/vessel-smoothness.mjs)
//   3 ends   vessel ends that are not a rounded cap: an open rim (flat cut) or a fan / cone tip (one vertex closing a ring, under 150 degrees of corner angles)
//   4 spikes lone triangles (a loose piece of at most 4 triangles) and sharp points that stand out of the surface (a vertex whose corner angles add up to under
//            60 degrees and that sits more than 1.5 times its ring's radius away from the ring), on structures of any system
// Bone landmarks (patches painted on a bone) and hair-like meshes (eyebrows) are made of many pieces on purpose and are left out of 1 and 4a.
// Not a check: nothing fails. Writes docs/mesh-defect-scan.md (names and counts only).
//   node scripts/scan-mesh-defects.mjs [--print]
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {loadStabilityParts} from './lib/stability-world.mjs';
import {smoothness} from './lib/vessel-smoothness.mjs';

const out = fileURLToPath(new URL('../docs/mesh-defect-scan.md', import.meta.url));
const VESSEL = new Set(['arterial', 'venous']);
const GROUP = {arterial: '血管', venous: '血管', skeletal: '骨', muscular: '肌肉', tendon: '肌腱', connective: '韌帶與筋膜', nervous: '神經'};
const group = s => GROUP[s] ?? '器官與其他';
const MULTI = p => p.kind === 'landmark' || /eyebrow|hair|eyelash/i.test(p.name);
/** Rough body region from the middle of the bounding box (metres, model space: +x left, y up). */
function where(P) {
  let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], P[i + k]); hi[k] = Math.max(hi[k], P[i + k]); }
  const x = (lo[0] + hi[0]) / 2, y = (lo[1] + hi[1]) / 2, side = x > .02 ? '左' : x < -.02 ? '右' : '';
  if (y > 1.45) return side + '頭頸';
  if (Math.abs(x) > .19 && y > .8) return side + '上肢';
  if (y < .82 && Math.abs(x) > .03) return side + '下肢';
  return side + (y > 1.15 ? '胸腔' : y > .95 ? '腹部' : '骨盆與會陰');
}

/** Weld by position (0.01 mm) and build triangle lists, edges and per-vertex corner angles. */
function analyse({positions: P, indices: I}) {
  const nv = P.length / 3, key = new Map(), rep = new Uint32Array(nv);
  for (let i = 0; i < nv; i++) { const k = `${Math.round(P[i * 3] * 1e5)},${Math.round(P[i * 3 + 1] * 1e5)},${Math.round(P[i * 3 + 2] * 1e5)}`; let r = key.get(k); if (r === undefined) { r = i; key.set(k, r); } rep[i] = r; }
  const nt = I.length / 3, tri = new Uint32Array(I.length);
  for (let i = 0; i < I.length; i++) tri[i] = rep[I[i]];
  const v = i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(...a);
  const area = new Float64Array(nt), angle = new Map(), edges = new Map(), nbr = new Map(), vtris = new Map();
  const addN = (a, b) => { (nbr.get(a) ?? nbr.set(a, new Set()).get(a)).add(b); };
  for (let t = 0; t < nt; t++) {
    const ids = [tri[t * 3], tri[t * 3 + 1], tri[t * 3 + 2]];
    if (ids[0] === ids[1] || ids[1] === ids[2] || ids[0] === ids[2]) continue;
    const p = ids.map(v);
    area[t] = len(cross(sub(p[1], p[0]), sub(p[2], p[0]))) / 2;
    for (let k = 0; k < 3; k++) {
      const a = ids[k], b = ids[(k + 1) % 3], c = ids[(k + 2) % 3];
      const u = sub(p[(k + 1) % 3], p[k]), w = sub(p[(k + 2) % 3], p[k]), lu = len(u), lw = len(w);
      if (lu > 0 && lw > 0) angle.set(a, (angle.get(a) ?? 0) + Math.acos(Math.max(-1, Math.min(1, dot(u, w) / (lu * lw)))) * 180 / Math.PI);
      const e = a < b ? `${a}_${b}` : `${b}_${a}`; edges.set(e, (edges.get(e) ?? 0) + 1);
      addN(a, b); addN(a, c);
      (vtris.get(a) ?? vtris.set(a, []).get(a)).push(t);
    }
  }
  // connected pieces over shared welded vertices
  const parent = new Map(), find = x => { while (parent.get(x) !== x) { parent.set(x, parent.get(parent.get(x))); x = parent.get(x); } return x; };
  for (const a of nbr.keys()) parent.set(a, a);
  for (const [a, s] of nbr) for (const b of s) { const ra = find(a), rb = find(b); if (ra !== rb) parent.set(ra, rb); }
  const pieces = new Map();
  for (let t = 0; t < nt; t++) { if (!area[t]) continue; const r = find(tri[t * 3]); const pc = pieces.get(r) ?? pieces.set(r, {tris: 0, area: 0}).get(r); pc.tris++; pc.area += area[t]; }
  // open rims: boundary edges chained into loops
  const bnext = new Map();
  for (const [e, n] of edges) if (n === 1) { const [a, b] = e.split('_').map(Number); (bnext.get(a) ?? bnext.set(a, []).get(a)).push(b); (bnext.get(b) ?? bnext.set(b, []).get(b)).push(a); }
  const seen = new Set(), rims = [];
  for (const s of bnext.keys()) { if (seen.has(s)) continue; let n = 0; const q = [s]; seen.add(s); while (q.length) { const x = q.pop(); n++; for (const y of bnext.get(x)) if (!seen.has(y)) { seen.add(y); q.push(y); } } rims.push(n); }
  // cone tips and spikes: interior vertices only (not on an open rim)
  let cones = 0, spikes = 0;
  for (const [a, sum] of angle) {
    if (bnext.has(a)) continue;
    const ns = [...nbr.get(a)], pa = v(a);
    if (sum < 150 && ns.length >= 5) cones++;
    if (sum < 60) {
      const c = ns.reduce((m, b) => { const q = v(b); return [m[0] + q[0] / ns.length, m[1] + q[1] / ns.length, m[2] + q[2] / ns.length]; }, [0, 0, 0]);
      const mean = ns.reduce((m, b) => m + len(sub(v(b), c)), 0) / ns.length;
      if (len(sub(pa, c)) > 1.5 * mean) spikes++;
    }
  }
  return {nt, pieces: [...pieces.values()].sort((a, b) => b.area - a.area), rims, cones, spikes};
}

const {parts} = loadStabilityParts();
const base = n => n.replace(/\s*\((?:FJ|HRAF)[^)]*\)/g, '').trim();
const rows = {tiny: [], lone: [], spikes: [], sides: [], flat: [], cones: []};
let scanned = 0, skipped = 0;
for (const p of parts) {
  const g = p.load();
  if (!g?.indices?.length) continue;
  scanned++;
  const a = analyse(g), name = base(p.name), grp = group(p.system), at = where(g.positions);
  const main = a.pieces[0], loose = a.pieces.slice(1).filter(pc => pc.tris < 24 || pc.area < .02 * (main?.area ?? 0));
  const lone = loose.filter(pc => pc.tris <= 4).length;
  if (MULTI(p)) { skipped++; } else {
    if (loose.length - lone > 0 || (a.nt < 12 && a.nt > 0)) rows.tiny.push({name, grp, at, n: Math.max(1, loose.length - lone)});
    if (lone) rows.lone.push({name, grp, at, n: lone});
  }
  if (a.spikes) rows.spikes.push({name, grp, at, n: a.spikes});
  if (VESSEL.has(p.system)) {
    const s = smoothness(g);
    if (s.sides && s.sides < 16) rows.sides.push({name, grp, at, n: Math.round(s.sides), min: true});
    if (a.rims.length) rows.flat.push({name, grp, at, n: a.rims.length});
    if (a.cones) rows.cones.push({name, grp, at, n: a.cones});
  }
}

const merge = list => { const m = new Map(); for (const r of list) { const k = r.grp + '|' + r.name; const e = m.get(k) ?? m.set(k, {...r, n: r.min ? 99 : 0, parts: 0, ats: new Set()}).get(k); e.n = r.min ? Math.min(e.n, r.n) : e.n + r.n; e.parts++; e.ats.add(r.at); } return [...m.values()].sort((a, b) => a.grp.localeCompare(b.grp) || (a.min ? a.n - b.n : b.n - a.n) || a.name.localeCompare(b.name)); };
const TITLE = {
  tiny: ['1 孤立碎塊', '不屬於主體的小塊（少於 24 個三角面，或面積不到主體的 2 %），或整件不到 12 個三角面'],
  lone: ['4a 單獨浮出的三角面', '最多 4 個三角面的孤立小片'],
  spikes: ['4b 突出的尖點', '角度總和不到 60 度、離周圍一圈頂點超過一圈半徑 1.5 倍的頂點'],
  sides: ['2 截面邊數低於 16 的血管', '括號內為估計的截面邊數（同名多件取最少）；8 邊以下看起來明顯有稜角'],
  flat: ['3a 平切口（末端沒有收口）', '括號內為開口數'],
  cones: ['3b 尖錐或扇形收口', '括號內為尖錐數；半徑 1.8 mm 以下的小血管原本就設計為漸細收尖，請一併判斷'],
};
let md = `# 網格缺陷自動掃描\n\n由 \`node scripts/scan-mesh-defects.mjs\` 產生，只列結構名稱與數量。不是檢查，不會失敗；配合 \`docs/vessel-smoothness-list.md\` 使用。共掃描 ${scanned} 個網格；骨性標誌與眉毛等本來就由多片組成的 ${skipped} 個不列入 1 與 4a。左右同名合併，括號內為數量，×N 為網格數，〔〕內為大略位置。\n\n| 項目 | 血管 | 其他結構 |\n|---|---:|---:|\n`;
const merged = Object.fromEntries(Object.entries(rows).map(([k, v]) => [k, merge(v)]));
for (const k of ['tiny', 'lone', 'spikes', 'sides', 'flat', 'cones']) { const m = merged[k]; md += `| ${TITLE[k][0]} | ${m.filter(r => r.grp === '血管').length} | ${m.filter(r => r.grp !== '血管').length} |\n`; }
const sb = merged.sides; md += `\n血管截面邊數分布（名稱數）：8 邊以下 ${sb.filter(r => r.n <= 8).length}、9–11 邊 ${sb.filter(r => r.n >= 9 && r.n <= 11).length}、12–15 邊 ${sb.filter(r => r.n >= 12).length}。\n`;
for (const k of ['tiny', 'lone', 'spikes', 'sides', 'flat', 'cones']) {
  const m = merged[k];
  md += `\n## ${TITLE[k][0]}（${m.length}）\n\n${TITLE[k][1]}。\n\n`;
  const by = new Map(); for (const r of m) (by.get(r.grp) ?? by.set(r.grp, []).get(r.grp)).push(r);
  for (const [g, list] of by) md += `- **${g}**（${list.length}）：${list.map(r => `${r.name}（${r.n}）${r.parts > 1 ? ` ×${r.parts}` : ''}〔${[...r.ats].sort().join('、')}〕`).join('；')}\n`;
}
fs.writeFileSync(out, md);
if (process.argv.includes('--print')) console.log(md);
console.log(`Mesh defect scan: ${scanned} meshes; ` + Object.entries(merged).map(([k, v]) => `${k} ${v.length}`).join(', ') + '.');
