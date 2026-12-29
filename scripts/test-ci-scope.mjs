// The docs fast lane of the Deploy workflow: only a pull request whose every changed file is a hand-written document (scripts/ci-scope.mjs) skips the full build.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fastLane, isFastDoc, parseNameStatus, regularModes} from './ci-scope.mjs';

const E = (status, ...paths) => ({status, paths});
assert.equal(fastLane([E('M', 'docs/registry/效能與版面.md')]), true);
assert.equal(fastLane([E('A', 'docs/review-log/pr-785.md'), E('A', 'docs/roadmap-updates/pr-785.md'), E('M', 'docs/registry/總管.md')]), true);
assert.equal(fastLane([E('M', 'docs/roadmap-updates/applied/pr-12.md'), E('M', 'docs/qa-report.md'), E('A', 'docs/history/second-exam-sprint-2026-11.md')]), true);
// nothing changed, or anything else mixed in: the full lane
assert.equal(fastLane([]), false, 'an empty list is never fast');
assert.equal(fastLane([E('A', 'docs/review-log/pr-785.md'), E('M', 'app/quiz/lessons.ts')]), false, 'one code file makes it full');
assert.equal(fastLane([E('A', 'docs/review-log/pr-785.md'), E('M', 'package.json')]), false);
assert.equal(fastLane([E('A', 'docs/review-log/pr-785.md'), E('M', '.github/workflows/deploy-preview.yml')]), false, 'a change of the workflow is checked by the full lane');
assert.equal(fastLane([E('M', 'scripts/ci-scope.mjs')]), false, 'a change of the classifier itself is never fast (and the workflow runs the base copy)');
assert.equal(fastLane([E('A', 'docs/review-log/pr-785.md'), E('M', 'scripts/ci-scope.mjs')]), false, 'not even when it hides among documents');
// an existing review log is an input of a check of the full lane (the synonym rows): it may be added in the fast lane, never changed, deleted or renamed there
assert.equal(fastLane([E('M', 'docs/review-log/pr-12.md')]), false, 'editing an existing review log is full');
assert.equal(fastLane([E('D', 'docs/review-log/pr-12.md')]), false, 'deleting one is full');
assert.equal(fastLane([E('R', 'docs/review-log/pr-12.md', 'docs/review-log/pr-13.md')]), false, 'renaming one is full');
assert.equal(fastLane([E('R', 'docs/registry/a.md', 'docs/registry/b.md')]), true, 'a rename between fast documents is fast');
assert.equal(fastLane([E('R', 'docs/registry/a.md', 'app/a.ts')]), false, 'a rename out of the list is full');
// generated documents, folder indexes and other documents are checked by the full lane
for (const f of ['docs/WORK_REGISTRY.md', 'docs/owner-visibility-audit.md', 'docs/review-log/README.md', 'docs/depth-classification.md', 'docs/coverage-report.md', 'docs/learn-chapters-draft.md', 'docs/data.json', 'docs/registry/x.json', 'docs/registry/sub/x.md', 'README.md', 'ROADMAP.md', 'CLAUDE.md', 'public/ATTRIBUTION.md', 'docs/review-log/pr-x.md', 'docs/review-log/../app/x.md'])
  assert.equal(isFastDoc(f), false, `${f} is not a fast document`);
// git's own output: NUL separated, names not quoted (a Chinese file name is kept whole)
const z = (...a) => a.join('\0') + '\0';
assert.deepEqual(parseNameStatus(z('A', 'docs/review-log/pr-1.md', 'M', 'docs/registry/效能與版面.md', 'R100', 'docs/registry/a.md', 'docs/registry/b.md')), [E('A', 'docs/review-log/pr-1.md'), E('M', 'docs/registry/效能與版面.md'), E('R', 'docs/registry/a.md', 'docs/registry/b.md')]);
const run = input => spawnSync('node', ['scripts/ci-scope.mjs'], {input, encoding: 'utf8'}).stdout.trim();
// `git diff --raw -z`: `:oldmode newmode oldsha newsha status`, then the path(s); the command line takes only this form, and only regular files (mode 100644) can be documents
const raw = (status, path, {old = '100644', mode = '100644', to} = {}) => `:${status === 'A' ? '000000' : old} ${status === 'D' ? '000000' : mode} ${'a'.repeat(40)} ${'b'.repeat(40)} ${status}${to ? '100' : ''}\0${path}\0${to ? to + '\0' : ''}`;
assert.equal(run(raw('A', 'docs/review-log/pr-1.md') + raw('M', 'docs/registry/效能與版面.md')), 'fast=true');
assert.equal(run(raw('R', 'docs/registry/a.md', {to: 'docs/registry/b.md'})), 'fast=true', 'a rename between fast documents');
assert.equal(run(raw('A', 'docs/review-log/pr-1.md') + raw('M', 'app/a.ts')), 'fast=false');
assert.equal(run(raw('M', 'docs/review-log/pr-1.md')), 'fast=false');
assert.equal(run(''), 'fast=false');
// a symbolic link, a submodule or an executable file with a document's name is not a document
assert.equal(run(raw('A', 'docs/registry/x.md', {mode: '120000'})), 'fast=false', 'a symbolic link');
assert.equal(run(raw('A', 'docs/history/x.md', {mode: '160000'})), 'fast=false', 'a submodule');
assert.equal(run(raw('M', 'docs/registry/x.md', {mode: '100755'})), 'fast=false', 'an executable file');
assert.equal(run(raw('M', 'docs/registry/x.md', {old: '120000'})), 'fast=false', 'a link turned into a file');
assert.equal(run(raw('D', 'docs/registry/x.md', {old: '120000'})), 'fast=false', 'a deleted link');
assert.equal(run(raw('D', 'docs/registry/x.md')), 'fast=true', 'a deleted regular document');
// the older name-status form carries no modes: never fast on the command line
assert.equal(run(z('A', 'docs/review-log/pr-1.md', 'M', 'docs/registry/效能與版面.md')), 'fast=false', 'no modes, no fast lane');
assert.deepEqual(parseNameStatus(raw('A', 'docs/registry/a.md') + raw('R', 'docs/registry/a.md', {to: 'docs/registry/b.md'})).map(e => [e.status, e.paths.length, e.modes.join('>')]), [['A', 1, '000000>100644'], ['R', 2, '100644>100644']]);
assert.equal(regularModes(['100644', '000000']), true); assert.equal(regularModes(['120000', '100644']), false);
// wiring: the workflow has a scope job, the parallel jobs only run when it is not the fast lane, and `build` (the required check) gates on all of them
const wf = fs.readFileSync('.github/workflows/deploy-preview.yml', 'utf8');
const job = name => {const m = new RegExp(`\\n  ${name}:\\n([\\s\\S]*?)(?=\\n  [a-z]+:\\n|$)`).exec(wf); assert.ok(m, `job ${name}`); return m[1];};
assert.match(job('scope'), /github\.event_name == 'pull_request'/, 'only pull requests can be fast');
assert.match(job('scope'), /git show HEAD\^1:scripts\/ci-scope\.mjs > "\$RUNNER_TEMP\/ci-scope\.mjs"/, 'the classifier is the copy of the BASE, not of the pull request');
assert.match(job('scope'), /node "\$RUNNER_TEMP\/ci-scope\.mjs"/, 'and that copy is the one that runs');
assert.ok(!/node scripts\/ci-scope\.mjs/.test(wf), 'the workflow never runs the classifier the pull request brings');
assert.match(job('scope'), /git -c core\.quotepath=off diff --raw -z HEAD\^1 HEAD/, 'modes, statuses and names, NUL separated, never quoted');
assert.match(job('scope'), /\[ "\$fast" = "true" \] \|\| fast=false/, 'anything but a clear true is the full lane');
for (const name of ['check', 'motion', 'vessels']) {
  assert.match(job(name), /needs: scope/, `${name} waits for the scope`);
  assert.match(job(name), /if: needs\.scope\.outputs\.fast != 'true'/, `${name} is skipped in the fast lane`);
}
const build = job('build'), site = job('site');
assert.match(build, /needs: \[scope, check, motion, vessels, site\]/, '`build` waits for every job, the site included');
assert.match(build, /if: \$\{\{ !cancelled\(\) \}\}/, '`build` still runs when a job failed, so that it can fail itself (a skipped required check would count as passed)');
for (const r of ['needs.scope.result', 'needs.check.result', 'needs.motion.result', 'needs.vessels.result', 'needs.site.result']) assert.ok(build.includes(r), `the gate reads ${r}`);
assert.match(build, /!= "success"[\s\S]*exit 1/, 'the gate fails on anything but success');
// the site is built after the checks, only when they all passed and it is not the fast lane; its steps keep their own lines (a step is never held back by a condition of its own)
assert.match(site, /needs: \[scope, check, motion, vessels\]/, 'the site waits for every check job');
assert.match(site, /if: needs\.scope\.outputs\.fast != 'true'/, 'and is skipped in the fast lane');
for (const step of ['- run: npm run build -- --base /MJ_anatomy/', 'actions/upload-pages-artifact@v4', 'Build the Cloudflare version', 'Upload to Cloudflare Pages']) assert.ok(site.includes(step), `${step} is a step of the site job`);
assert.match(build, /permissions:\n      contents: read/, '`build` only reads the repository');
assert.match(build, /actions\/setup-node@v5\n        if: needs\.scope\.outputs\.fast == 'true'/, 'the document checks have their node');
assert.ok(!build.includes('upload-pages-artifact') && !build.includes('wrangler') && !build.includes('npm run build'), '`build` builds nothing itself');
for (const cmd of ['npm run check -- --shard=${{ matrix.shard }}/3', 'npm run check -- --prepare', 'npm run check:motion', 'npm run check:vessels:accept']) assert.ok(wf.includes(cmd), cmd);
assert.match(wf, /deploy:[\s\S]*needs: build/, 'the deploy still waits for `build`');
assert.match(wf, /concurrency:\n  group: pages-\$\{\{ github\.ref \}\}\n  cancel-in-progress: \$\{\{ github\.event_name == 'pull_request' \}\}/, 'a newer pull request run replaces the older one; a run on main is never cancelled by the next merge');
assert.match(job('check'), /Save step cache\n        if: \(success\(\) \|\| failure\(\)\)/, 'the shard saves the step cache also after a failed check, never after a cancel');
console.log('CI scope passed: fast lane only for hand-written documents, the parallel jobs and the gate are wired.');
// a rebuild of the slow generated files (step cache miss) is saved by the check shards, so the other jobs and the build job of the same run do not rebuild it
assert.match(job('check'), /Save step cache[\s\S]*actions\/cache\/save@v4[\s\S]*step-cache-v1-/, 'the check shards save the step cache');
// the other way round: take the skip condition away from one job at a time, and the check on that job must fail (and only on that job)
{
  const jobOf = (text, name) => new RegExp(`\\n  ${name}:\\n([\\s\\S]*?)(?=\\n  [a-z]+:\\n|$)`).exec(text)?.[1] ?? '';
  const skipped = (text, name) => /needs: (\[)?scope/.test(jobOf(text, name)) && /^    if: needs\.scope\.outputs\.fast != 'true'$/m.test(jobOf(text, name));
  const names = ['check', 'motion', 'vessels', 'site'];
  for (const n of names) assert.ok(skipped(wf, n), `${n}: has its skip condition`);
  for (const n of names) {
    const body = jobOf(wf, n), without = body.replace(/^    if: needs\.scope\.outputs\.fast != 'true'\n/m, '');
    assert.notEqual(without, body, `${n}: has a skip condition to take away`);
    const mutated = wf.replace(body, without);
    assert.ok(!skipped(mutated, n), `${n}: without its skip condition the check fails`);
    for (const other of names.filter(x => x !== n)) assert.ok(skipped(mutated, other), `${other}: unaffected`);
  }
}
// the gate itself, run for real: its script is taken from the workflow, the `${{ }}` values are filled in, and bash runs it. In the full lane every job must be `success`: a skipped, failed or cancelled job fails the gate
{
  const gate = /- name: Gate[^\n]*\n\s+run: \|\n([\s\S]*?)(?=\n      - )/.exec(job('build'))?.[1];
  assert.ok(gate, 'the gate script is found');
  const runGate = (fast, results) => spawnSync('bash', ['-c', gate.replace(/\$\{\{ needs\.scope\.outputs\.fast \}\}/g, fast).replace(/\$\{\{ needs\.(\w+)\.result \}\}/g, (_, n) => results[n] ?? 'success')], {encoding: 'utf8'}).status;
  const jobs = ['scope', 'check', 'motion', 'vessels', 'site'];
  assert.equal(runGate('false', {}), 0, 'the full lane with everything green passes');
  for (const j of jobs) for (const bad of ['skipped', 'failure', 'cancelled'])
    assert.notEqual(runGate('false', {[j]: bad}), 0, `the full lane: ${j} ${bad} fails the gate`);
  assert.equal(runGate('true', {check: 'skipped', motion: 'skipped', vessels: 'skipped', site: 'skipped'}), 0, 'the docs fast lane: the skipped jobs are expected');
  for (const bad of ['skipped', 'failure', 'cancelled']) assert.notEqual(runGate('true', {check: 'skipped', motion: 'skipped', vessels: 'skipped', site: 'skipped', scope: bad}), 0, `the fast lane: scope ${bad} fails the gate`);
}


// a job that hangs must not hold the next deploy for the default six hours: every job has its own time limit (the shards, with a cold rebuild of the slow step, are the longest)
for (const [name, minutes] of [['check', 180], ['motion', 180], ['vessels', 180], ['site', 180], ['build', 10]]) assert.match(job(name), new RegExp(`\\n    timeout-minutes: ${minutes}\\n`), `${name} stops after ${minutes} minutes`);
