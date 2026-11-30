// Builds app/quiz/headneck-part.json: for each name of the head part (第六部分) and the neck part (第七部分) of docs/summary-checklist.md, whether the structure belongs to the head (h), the neck (n) or both (b).
// Names only. Run it again when the checklist changes: node scripts/build-headneck-parts.mjs
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const text = fs.readFileSync(root + 'docs/summary-checklist.md', 'utf8');
const section = (title) => {
  const start = text.indexOf(`## ${title}`); if (start < 0) throw Error(`no section ${title}`);
  const next = text.indexOf('\n## ', start + 4); return text.slice(start, next < 0 ? undefined : next);
};
const rows = (block) => block.split('\n').filter(l => /^\| \d+ \|/.test(l)).map(l => {const c = l.split('|').map(x => x.trim()); return {en: c[2], note: c[10] ?? ''};});
const norm = (s) => s.toLowerCase().replace(/\b(left|right)\b/g, '').replace(/\s+/g, ' ').trim();
const head = rows(section('頭部')), neck = rows(section('頸部'));
const out = {};
for (const r of head) out[norm(r.en)] = r.note.includes('頭、頸兩部分都列') ? 'b' : 'h';
for (const r of neck) { const k = norm(r.en); out[k] = out[k] === 'h' || out[k] === 'b' || r.note.includes('頭、頸兩部分都列') ? 'b' : 'n'; }
const sorted = Object.fromEntries(Object.entries(out).sort(([a], [b]) => a < b ? -1 : 1));
fs.writeFileSync(root + 'app/quiz/headneck-part.json', JSON.stringify(sorted) + '\n');
const c = {h: 0, n: 0, b: 0}; for (const v of Object.values(sorted)) c[v]++;
console.log(`headneck-part.json: ${Object.keys(sorted).length} names (head ${c.h}, neck ${c.n}, both ${c.b})`);
