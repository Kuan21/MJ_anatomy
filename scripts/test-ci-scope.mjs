// The docs fast lane of the Deploy workflow: only a pull request whose every changed file is a hand-written document (scripts/ci-scope.mjs) skips the full build.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fastLane, isFastDoc, parseNameStatus} from './ci-scope.mjs';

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
assert.equal(run(z('A', 'docs/review-log/pr-1.md', 'M', 'docs/registry/效能與版面.md')), 'fast=true');
assert.equal(run(z('A', 'docs/review-log/pr-1.md', 'M', 'app/a.ts')), 'fast=false');
assert.equal(run(z('M', 'docs/review-log/pr-1.md')), 'fast=false');
assert.equal(run(''), 'fast=false');
// wiring: the workflow classifies pull requests only, and every heavy step is skipped in the fast lane
const wf = fs.readFileSync('.github/workflows/deploy-preview.yml', 'utf8');
assert.match(wf, /name: Classify the change/, 'a classify step');
assert.match(wf, /github\.event_name == 'pull_request'/, 'only pull requests can be fast');
assert.match(wf, /git show HEAD\^1:scripts\/ci-scope\.mjs > "\$RUNNER_TEMP\/ci-scope\.mjs"/, 'the classifier is the copy of the BASE, not of the pull request');
assert.match(wf, /node "\$RUNNER_TEMP\/ci-scope\.mjs"/, 'and that copy is the one that runs');
assert.ok(!/node scripts\/ci-scope\.mjs/.test(wf), 'the workflow never runs the classifier the pull request brings');
assert.match(wf, /git -c core\.quotepath=off diff --name-status -z HEAD\^1 HEAD/, 'names and statuses, NUL separated, never quoted');
assert.match(wf, /\[ "\$fast" = "true" \] \|\| fast=false/, 'anything but a clear true is the full lane');
for (const heavy of ['npm run check\n', 'npm run check:motion', 'npm run check:vessels\n', 'npm run build -- --base /MJ_anatomy/'])
  assert.ok(wf.split('\n').some((l, i, a) => l.includes(heavy.trim()) && ((a[i - 1] ?? '').includes("steps.scope.outputs.fast != 'true'") || (a[i + 1] ?? '').includes("steps.scope.outputs.fast != 'true'"))), `${heavy.trim()} is skipped in the fast lane`);
console.log('CI scope passed: fast lane only for hand-written documents, the workflow skips the heavy steps there.');
