// `npm run ci:local` runs the same work as the parallel jobs of the Deploy workflow, one after another on this machine (scripts/ci-local.mjs):
// the shards of `check` become the full `npm run check` (every step of every shard once, the generators included), the prepare lines of the other jobs are dropped (the full check made the generated files), the rest is taken from the workflow.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {PARALLEL_JOBS, workflowSteps} from './ci-local.mjs';
import {isShared, loadWeights, readSteps, stepsOfShard} from './run-checks.mjs';

const steps = workflowSteps();
assert.deepEqual(steps, ['npm run check', 'npm run check:motion', 'npm run check:vessels', 'npm run check:vessels:accept', 'npm run build -- --base /MJ_anatomy/'], 'the work of CI, in the order of the jobs');
// the listing the command prints is the same
const listed = spawnSync('node', ['scripts/ci-local.mjs', '--list'], {encoding: 'utf8'});
assert.equal(listed.status, 0, listed.stderr);
assert.deepEqual(listed.stdout.trim().split('\n').map(l => l.replace(/^\d+\s+/, '')), steps, '--list prints the steps');
// the full check is every step CI runs: the steps of the three shards together are every step of the list, the generators in each shard
const all = readSteps('check'), weights = loadWeights();
const union = new Set([0, 1, 2].flatMap(k => [...stepsOfShard(all, k, 3, weights)]));
assert.equal(union.size, all.length, `the 3 shards together run all ${all.length} steps of \`npm run check\``);
assert.equal(all.filter(isShared).length + all.filter(c => !isShared(c)).length, all.length);
// nothing of the workflow is left out unnoticed: every `- run:` line of the parallel jobs is either a shard line, a prepare line or a listed step; a new run line makes this fail until ci-local knows it
{
  const wf = fs.readFileSync('.github/workflows/deploy-preview.yml', 'utf8').split('\n'); let job = '';
  for (const line of wf) {
    if (/^ {2}[\w-]+:\s*$/.test(line)) job = line.trim().slice(0, -1);
    const m = PARALLEL_JOBS.includes(job) && line.match(/^\s+- run:\s*(.*)$/); if (!m) continue;
    const cmd = m[1].trim();
    assert.ok(/^npm run check -- --(shard=.+|prepare)$/.test(cmd) || steps.includes(cmd), `${job}: ${cmd} is run by ci:local`);
  }
}
// a workflow with another layout: its own jobs and lines are read; a shard line is the full check, a prepare line is dropped, a duplicate is run once; no run line at all is an error
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ci-local-')), file = path.join(tmp, 'wf.yml');
fs.writeFileSync(file, 'jobs:\n  scope:\n    steps:\n      - run: echo scope\n  check:\n    steps:\n      - run: npm run check -- --shard=${{ matrix.shard }}/3\n  motion:\n    steps:\n      - run: npm run check -- --prepare\n      - run: npm run check:motion\n  site:\n    steps:\n      - run: npm run check -- --prepare\n      - run: npm run build -- --base /x/\n      - run: npm run check:motion\n');
assert.deepEqual(workflowSteps(file), ['npm run check', 'npm run check:motion', 'npm run build -- --base /x/']);
fs.writeFileSync(file, 'jobs:\n  scope:\n    steps:\n      - run: echo scope\n');
assert.throws(() => workflowSteps(file), /no run steps found/);
fs.rmSync(tmp, {recursive: true, force: true});
console.log(`ci:local passed: the parallel jobs of CI run in order as ${steps.length} commands (the full check is all ${all.length} steps).`);
