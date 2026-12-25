// Runs a list of commands from scripts/checks/<name>.txt, then the files of scripts/checks/<name>.d/*.txt in name order. One command per line; blank lines and lines starting with # are skipped.
// Stops at the first failure and says how to resume. Used by `npm run check`, `npm run check:motion` and `npm run regen`.
//   node scripts/run-checks.mjs <check|motion|regen> [--list] [--from=<number|text>] [--only=<text>]
//   --list           print the numbered commands and exit
//   --from=N|text    start at step N (1-based) or at the first command that contains the text (resume after a fix)
//   --only=text      run only the commands that contain the text
//   --shard=i/n      (CI) run only the i-th of n balanced shards of the list: every shared step (the generators, see isShared) plus this shard's part of the others (see shardOf); the shards together run every step
//   --prepare        run only the shared steps (the generated files the other checks read), for a job that runs other commands afterwards
// Output: the command being run and pass/fail; the commands print their own output.
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const flag = n => process.argv.find(a => a.startsWith(`--${n}=`))?.slice(n.length + 3);

export function readSteps(listName, dir = path.join(root, 'scripts', 'checks')) {
  const main = path.join(dir, `${listName}.txt`), extra = path.join(dir, `${listName}.d`);
  if (!fs.existsSync(main)) throw new Error(`missing list ${path.relative(root, main)}`);
  const files = [main, ...(fs.existsSync(extra) ? fs.readdirSync(extra).filter(f => f.endsWith('.txt')).sort().map(f => path.join(extra, f)) : [])];
  return files.flatMap(f => fs.readFileSync(f, 'utf8').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#')));
}

/** The steps that make the generated files every other check reads (and the document list that one check writes): they run in every shard. Everything else is a check that only reads. */
export const isShared = cmd => (!/--check\b/.test(cmd) && /scripts\/prepare-[\w-]+\.mjs|scripts\/step-cache\.mjs|scripts\/list-quiz-card-gaps\.mjs/.test(cmd)) || /scripts\/list-organ-owners\.mjs/.test(cmd);
// list-organ-owners.mjs (also with --check) is shared too: it writes .sites-runtime/mj-part-regions.mjs, which scripts/test-joint-anatomy.mjs of `check:motion` reads without making it itself (the sequential run always had it from the checks before).
/** Seconds a step took in a CI run (scripts/checks/check-weights.json, command → seconds); a step it does not know counts as DEFAULT_WEIGHT. Only used to balance the shards, never to skip anything. */
export const DEFAULT_WEIGHT = 4;
export function loadWeights(dir = path.join(root, 'scripts', 'checks'), listName = 'check') {
  try {return JSON.parse(fs.readFileSync(path.join(dir, `${listName}-weights.json`), 'utf8')) ;} catch {return {};}
}
/** Which of `n` shards (0-based) runs each non-shared step: longest first onto the lightest shard (ties: the lower shard), so the shards finish at nearly the same time and the result never depends on anything but the list and the weights. */
export function shardOf(steps, n, weights = {}) {
  const load = Array(n).fill(0), at = new Map();
  const order = steps.map((cmd, i) => ({cmd, i})).filter(x => !isShared(x.cmd)).sort((a, b) => (weights[b.cmd] ?? DEFAULT_WEIGHT) - (weights[a.cmd] ?? DEFAULT_WEIGHT) || a.i - b.i);
  for (const {cmd, i} of order) {const k = load.indexOf(Math.min(...load)); load[k] += weights[cmd] ?? DEFAULT_WEIGHT; at.set(i, k);}
  return {at, load};
}
/** The indices of the steps one shard runs, in the original order. */
export function stepsOfShard(steps, shard, n, weights = {}) {
  const {at} = shardOf(steps, n, weights);
  return steps.map((cmd, i) => i).filter(i => isShared(steps[i]) || at.get(i) === shard);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const name = process.argv[2];
  if (!name || name.startsWith('--')) { console.error('usage: node scripts/run-checks.mjs <check|motion|regen> [--list] [--from=N|text] [--only=text]'); process.exit(2); }
  const steps = readSteps(name), only = flag('only'), from = flag('from');
  if (process.argv.includes('--list')) { steps.forEach((s, i) => console.log(`${String(i + 1).padStart(3)}  ${s}`)); process.exit(0); }
  let start = 0;
  if (from) { start = /^\d+$/.test(from) ? +from - 1 : steps.findIndex(s => s.includes(from)); if (start < 0 || start >= steps.length) { console.error(`--from=${from}: no such step`); process.exit(2); } }
  const shardArg = flag('shard'), prepare = process.argv.includes('--prepare');
  let wanted;
  if (shardArg) {const [i, n] = shardArg.split('/').map(Number); if (!(n >= 1 && i >= 1 && i <= n)) {console.error(`--shard=${shardArg}: use i/n with 1 <= i <= n`); process.exit(2);} wanted = new Set(stepsOfShard(steps, i - 1, n, loadWeights(undefined, name)));}
  if (prepare) wanted = new Set(steps.map((c, i) => i).filter(i => isShared(steps[i])));
  let done = 0;
  for (let i = start; i < steps.length; i++) {
    if (only && !steps[i].includes(only)) continue;
    if (wanted && !wanted.has(i)) continue;
    console.log(`\n[${name} ${i + 1}/${steps.length}] ${steps[i]}`);
    const r = spawnSync(steps[i], {cwd: root, shell: true, stdio: 'inherit'});
    if (r.status !== 0) { console.error(`\n${name} FAILED at step ${i + 1}/${steps.length}: ${steps[i]}\nResume after the fix with: npm run ${name === 'check' ? 'check' : name === 'motion' ? 'check:motion' : name} -- --from=${i + 1}`); process.exit(r.status ?? 1); }
    done++;
  }
  console.log(`\n${name}${shardArg ? ` shard ${shardArg}` : prepare ? ' (shared steps)' : ''}: ${done} step(s) passed.`);
}
