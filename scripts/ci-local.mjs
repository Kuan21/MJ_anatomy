// Runs the jobs of .github/workflows/deploy-preview.yml (check, motion, vessels, site) on this machine, one after another and in the same order (the `run:` lines are read from the workflow, so this cannot drift from CI; the shards of `check` become the full `npm run check`, see workflowSteps):
// npm run check, check:motion, check:vessels, check:vessels:accept, build --base /MJ_anatomy/. Run it, and have it pass, before every push (CLAUDE.md).
//   npm run ci:local [-- --from=<number|text>] [-- --with-install] [-- --list]
//   --list           print the numbered steps and exit
//   --from=N|text    start at step N (1-based) or at the first step that contains the text (resume after a fix)
//   --with-install   also run `npm ci` (skipped by default: it deletes node_modules, which a local checkout usually shares)
// A run that starts before the build step first deletes dist/ (CI checks out a clean tree, so the checks there never see an earlier build; a stale dist/ made scans of dist/ report old output as a failure).
// Prints the command and pass/fail; the commands print their own output.
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const flag = n => process.argv.find(a => a.startsWith(`--${n}=`))?.slice(n.length + 3);

/** The commands of the parallel jobs, in the order CI's pieces are laid out: one machine runs them one after another. CI cuts `npm run check` into shards (`--shard=i/n`, every shard with the shared generators) and lets each other job make the
 * generated files first (`--prepare`); on one machine the full `npm run check` already runs every step of every shard once and makes the generated files, so a shard line becomes the full check and a prepare line is dropped.
 * A `run:` line that is neither of these is taken as it is. */
export const PARALLEL_JOBS = ['check', 'motion', 'vessels', 'site'];
export function workflowSteps(file = path.join(root, '.github/workflows/deploy-preview.yml'), jobs = PARALLEL_JOBS) {
  const lines = fs.readFileSync(file, 'utf8').split('\n'), steps = [];
  let job = '';
  for (const line of lines) {
    if (/^ {2}[\w-]+:\s*$/.test(line)) job = line.trim().slice(0, -1);
    if (!jobs.includes(job)) continue;
    const m = line.match(/^\s+- run:\s*(.*)$/);
    if (!m) continue;
    if (/^[|>]/.test(m[1])) throw new Error('ci-local: multi-line `run:` steps are not supported, put the commands in a script');
    let cmd = m[1].trim();
    if (/^npm run check -- --prepare$/.test(cmd)) continue;
    if (/^npm run check -- --shard=.+$/.test(cmd)) cmd = 'npm run check';
    if (!steps.includes(cmd)) steps.push(cmd);
  }
  if (!steps.length) throw new Error(`ci-local: no run steps found for the jobs ${jobs.join(', ')}`);
  return steps;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const all = workflowSteps(), withInstall = process.argv.includes('--with-install');
  const steps = all.filter(s => withInstall || !/^npm ci\b/.test(s)), from = flag('from');
  if (process.argv.includes('--list')) { steps.forEach((s, i) => console.log(`${i + 1}  ${s}`)); process.exit(0); }
  let start = 0;
  if (from) { start = /^\d+$/.test(from) ? +from - 1 : steps.findIndex(s => s.includes(from)); if (start < 0 || start >= steps.length) { console.error(`--from=${from}: no such step`); process.exit(2); } }
  const buildStep = steps.findIndex(s => /\bbuild\b/.test(s) && !/^npm run check/.test(s));
  if (start < (buildStep < 0 ? steps.length : buildStep) && fs.existsSync(path.join(root, 'dist'))) { fs.rmSync(path.join(root, 'dist'), {recursive: true, force: true}); console.log('ci:local: removed the old dist/ (CI starts from a clean checkout)'); }
  const t0 = Date.now();
  for (let i = start; i < steps.length; i++) {
    console.log(`\n[ci:local ${i + 1}/${steps.length}] ${steps[i]}`);
    const r = spawnSync(steps[i], {cwd: root, shell: true, stdio: 'inherit'});
    if (r.status !== 0) { console.error(`\nci:local FAILED at step ${i + 1}/${steps.length}: ${steps[i]}\nResume after the fix with: npm run ci:local -- --from=${i + 1}`); process.exit(r.status ?? 1); }
  }
  console.log(`\nci:local: all ${steps.length - start} step(s) passed in ${Math.round((Date.now() - t0) / 60000)} min. The same steps as CI, in the same order.`);
}
