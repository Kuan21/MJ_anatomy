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
// wiring: the workflow classifies pull requests only, and every heavy step is skipped in the fast lane
const wf = fs.readFileSync('.github/workflows/deploy-preview.yml', 'utf8');
assert.match(wf, /name: Classify the change/, 'a classify step');
assert.match(wf, /github\.event_name == 'pull_request'/, 'only pull requests can be fast');
assert.match(wf, /node scripts\/ci-scope\.mjs/);
for (const heavy of ['npm run check\n', 'npm run check:motion', 'npm run check:vessels\n', 'npm run build -- --base /MJ_anatomy/'])
  assert.ok(wf.split('\n').some((l, i, a) => l.includes(heavy.trim()) && (a[i - 1] ?? '').includes("steps.scope.outputs.fast != 'true'")), `${heavy.trim()} is skipped in the fast lane`);
console.log('CI scope passed: fast lane only for hand-written documents, the workflow skips the heavy steps there.');
