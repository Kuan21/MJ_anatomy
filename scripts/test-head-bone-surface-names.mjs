// Names of the bone-surface marks of the skull (scripts/paokao-structures/head-bone-surface.mjs): English and Chinese only (no Latin terms, no mesh suffixes, no simplified characters), sides written
// Left/Right and 左/右 and always as a pair, no repeated names, and every name of the source present in the built list (app/mj-paokao.json) with the same Chinese name.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const src = fs.readFileSync(new URL('./paokao-structures/head-bone-surface.mjs', import.meta.url), 'utf8');
const built = Object.values(JSON.parse(fs.readFileSync(new URL('../app/mj-paokao.json', import.meta.url), 'utf8')));
const pairs = [];
for (const m of src.matchAll(/\bmark\(\s*'([^']+)',\s*'([^']+)'/g)) pairs.push([m[1], m[2]]);
for (const m of src.matchAll(/\bmark\(\.\.\.sided\(\s*S,\s*'([^']+)',\s*'([^']+)'\)/g)) pairs.push([`Left ${m[1]}`, `左${m[2]}`], [`Right ${m[1]}`, `右${m[2]}`]);
assert.ok(pairs.length >= 90, `expected at least 90 marks in head-bone-surface.mjs, found ${pairs.length}`);
const problems = [], seen = new Set();
const SIMPLIFIED = /[颅颞颈颌颊骼关脑动经颚齿龈异围对称]/;   // characters that exist only in simplified form
const LATIN = /\b(?:os|ossis|ossa|processus|sutura|corpus|facies|incisura|margo)\b/i;   // Latin words that are not English (crista galli is the English name of the crest and stays)
for (const [en, zh] of pairs) {
  if (seen.has(en)) problems.push(`repeated name: ${en}`); seen.add(en);
  if (!/^[A-Za-z][A-Za-z '’-]*$/.test(en)) problems.push(`English name has other characters: ${en}`);
  if (/\d/.test(en) || /\.[lrj]$/i.test(en)) problems.push(`mesh suffix in name: ${en}`);
  if (/[A-Za-z0-9]/.test(zh)) problems.push(`Chinese name has Latin letters or digits: ${en} / ${zh}`);
  if (SIMPLIFIED.test(zh)) problems.push(`simplified character in: ${zh}`);
  if (LATIN.test(en)) problems.push(`Latin term in: ${en}`);
  const sided = /^(Left|Right) /.test(en);
  if (sided && !/^[左右]/.test(zh)) problems.push(`side word mismatch: ${en} / ${zh}`);
  if (!sided && /^[左右]/.test(zh)) problems.push(`side word mismatch: ${en} / ${zh}`);
  if (/\b(left|right)\b/i.test(en) && !sided) problems.push(`side must be the first word, written Left or Right: ${en}`);
  const b = built.filter(x => x.name === en);
  if (!b.length) problems.push(`not in the built list (run npm run regen): ${en}`);
  else if (!b.every(x => x.zh === zh)) problems.push(`Chinese name differs in the built list: ${en} (${b[0].zh} vs ${zh})`);
}
for (const [en] of pairs) {
  const m = /^(Left|Right) (.+)$/.exec(en);
  if (m && !seen.has(`${m[1] === 'Left' ? 'Right' : 'Left'} ${m[2]}`)) problems.push(`no partner on the other side: ${en}`);
}
if (problems.length) { console.log(problems.slice(0, 20).join('\n')); console.log(`Head bone-surface names FAILED: ${problems.length} problem(s) in ${pairs.length} marks`); process.exit(1); }
console.log(`Head bone-surface names passed: ${pairs.length} marks, English and Chinese only, sides paired, none repeated, all in the built list.`);
