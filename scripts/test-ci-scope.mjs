// The docs fast lane of the Deploy workflow: only a pull request whose every changed file is a hand-written document (scripts/ci-scope.mjs) skips the full build.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fastLane, isFastDoc} from './ci-scope.mjs';

assert.equal(fastLane(['docs/registry/效能與版面.md']), true);
assert.equal(fastLane(['docs/review-log/pr-785.md', 'docs/roadmap-updates/pr-785.md', 'docs/registry/總管.md']), true);
assert.equal(fastLane(['docs/roadmap-updates/applied/pr-12.md', 'docs/qa-report.md', 'docs/history/second-exam-sprint-2026-11.md', 'docs/WORK_REGISTRY.md']), true);
// nothing changed, or anything else mixed in: the full lane
assert.equal(fastLane([]), false, 'an empty list is never fast');
assert.equal(fastLane(['docs/review-log/pr-785.md', 'app/quiz/lessons.ts']), false, 'one code file makes it full');
assert.equal(fastLane(['docs/review-log/pr-785.md', 'package.json']), false);
assert.equal(fastLane(['docs/review-log/pr-785.md', '.github/workflows/deploy-preview.yml']), false, 'a change of the workflow is checked by the full lane');
// generated documents, folder indexes and other documents are checked by the full lane
for (const f of ['docs/owner-visibility-audit.md', 'docs/review-log/README.md', 'docs/depth-classification.md', 'docs/coverage-report.md', 'docs/learn-chapters-draft.md', 'docs/data.json', 'docs/registry/x.json', 'docs/registry/sub/x.md', 'README.md', 'ROADMAP.md', 'CLAUDE.md', 'public/ATTRIBUTION.md', 'docs/review-log/pr-x.md', 'docs/review-log/../app/x.md'])
  assert.equal(isFastDoc(f), false, `${f} is not a fast document`);
// the command line reads the names from stdin
const run = input => spawnSync('node', ['scripts/ci-scope.mjs'], {input, encoding: 'utf8'}).stdout.trim();
assert.equal(run('docs/review-log/pr-1.md\n'), 'fast=true');
assert.equal(run('docs/review-log/pr-1.md\napp/a.ts\n'), 'fast=false');
assert.equal(run(''), 'fast=false');
// wiring: the workflow has a scope job, the parallel jobs only run when it is not the fast lane, and `build` (the required check) gates on all of them
const wf = fs.readFileSync('.github/workflows/deploy-preview.yml', 'utf8');
const job = name => {const m = new RegExp(`\\n  ${name}:\\n([\\s\\S]*?)(?=\\n  [a-z]+:\\n|$)`).exec(wf); assert.ok(m, `job ${name}`); return m[1];};
assert.match(job('scope'), /github\.event_name == 'pull_request'/, 'only pull requests can be fast');
assert.match(job('scope'), /node scripts\/ci-scope\.mjs/);
for (const name of ['check', 'motion', 'vessels']) {
  assert.match(job(name), /needs: scope/, `${name} waits for the scope`);
  assert.match(job(name), /if: needs\.scope\.outputs\.fast != 'true'/, `${name} is skipped in the fast lane`);
}
const build = job('build');
assert.match(build, /needs: \[scope, check, motion, vessels\]/, '`build` waits for every job');
assert.match(build, /if: \$\{\{ !cancelled\(\) \}\}/, '`build` still runs when a job failed, so that it can fail itself (a skipped required check would count as passed)');
for (const r of ['needs.scope.result', 'needs.check.result', 'needs.motion.result', 'needs.vessels.result']) assert.ok(build.includes(r), `the gate reads ${r}`);
assert.match(build, /!= "success"[\s\S]*exit 1/, 'the gate fails on anything but success');
for (const heavy of ['npm run build -- --base /MJ_anatomy/', 'actions/upload-pages-artifact', 'Build the Cloudflare version', 'Upload to Cloudflare Pages'])
  assert.ok(build.split('\n').some((l, i, a) => l.includes(heavy) && /needs\.scope\.outputs\.fast != 'true'/.test(a.slice(Math.max(0, i - 1), i + 2).join('\n'))), `${heavy} is skipped in the fast lane`);
for (const cmd of ['npm run check -- --shard=${{ matrix.shard }}/3', 'npm run check -- --prepare', 'npm run check:motion', 'npm run check:vessels:accept']) assert.ok(wf.includes(cmd), cmd);
assert.match(wf, /deploy:[\s\S]*needs: build/, 'the deploy still waits for `build`');
assert.match(wf, /concurrency:\n  group: pages-\$\{\{ github\.ref \}\}\n  cancel-in-progress: true/, 'the concurrency is unchanged');
console.log('CI scope passed: fast lane only for hand-written documents, the parallel jobs and the gate are wired.');
