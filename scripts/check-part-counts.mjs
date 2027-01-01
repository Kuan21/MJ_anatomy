// No vessel may lose a piece or a stretch: for every artery and vein name, the number of meshes the site delivers (the source mesh and its `-END` pieces together) and their
// total triangle count may not fall below the registered numbers (docs/vessel-part-counts.json). A change that moves a connector to another vessel, drops a copy or
// excludes a mesh shows up here as a loss (PR 882: the trunk of the right hepatic artery lost its end piece to a copy of another name).
//   node scripts/check-part-counts.mjs          check
//   node scripts/check-part-counts.mjs --write  register the current numbers (only raises or adds; a loss stops and needs a human decision)
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {loadFullAtlas} from './lib/full-atlas.mjs';
const file = fileURLToPath(new URL('../docs/vessel-part-counts.json', import.meta.url)), write = process.argv.includes('--write');
const {atlas} = loadFullAtlas(), now = {};
for (const p of atlas.parts) {
  if (p.system !== 'arterial' && p.system !== 'venous') continue;
  if (p.kind === 'region' || p.kind === 'landmark') continue;
  const e = now[p.name] ??= {parts: 0, triangles: 0}; e.parts++; e.triangles += Math.round(p.indexCount / 3);
}
const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {}, lost = [];
for (const [name, e] of Object.entries(old)) { const n = now[name]; if (!n || n.parts < e.parts || n.triangles < e.triangles * .97) lost.push(`${name}: ${e.parts} parts / ${e.triangles} triangles -> ${n ? `${n.parts} / ${n.triangles}` : 'none'}`); }
if (lost.length) { console.error(`Vessel part counts FAIL: ${lost.length} vessel name(s) lost a piece or more than 3 % of their triangles:\n  ${lost.slice(0, 30).join('\n  ')}`); process.exit(1); }
if (write) {
  const next = {...old}; for (const [name, e] of Object.entries(now)) { const o = old[name]; next[name] = o ? {parts: Math.max(o.parts, e.parts), triangles: Math.max(o.triangles, e.triangles)} : e; }
  fs.writeFileSync(file, JSON.stringify(Object.fromEntries(Object.entries(next).sort(([a], [b]) => a < b ? -1 : 1)), null, 1) + '\n'); console.log(`Vessel part counts registered for ${Object.keys(next).length} vessel names.`);
} else console.log(`Vessel part counts OK: ${Object.keys(old).length} vessel names, none lost a piece or more than 3 % of its triangles.`);
