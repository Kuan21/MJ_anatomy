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
// every heavy step carries its own skip condition: the steps of the build job are cut at each step start ("      - ..."), and a heavy step is found by a whole line that equals its command (never a substring, never across steps)
const HEAVY = [
  {label: 'restore the step cache', is: l => l === 'name: Restore step cache'},
  {label: 'npm run check', is: l => l === 'run: npm run check'},
  {label: 'npm run check:motion', is: l => l === 'run: npm run check:motion'},
  {label: 'npm run check:vessels', is: l => l === 'run: npm run check:vessels'},
  {label: 'npm run check:vessels:accept', is: l => l === 'run: npm run check:vessels:accept'},
  {label: 'npm run build', is: l => l === 'run: npm run build -- --base /MJ_anatomy/'},
  {label: 'save the step cache', is: l => l === 'name: Save step cache'},
  {label: 'configure pages', is: l => l === 'uses: actions/configure-pages@v5'},
  {label: 'upload the pages artifact', is: l => l === 'uses: actions/upload-pages-artifact@v4'},
  {label: 'build the Cloudflare version', is: l => l === 'name: Build the Cloudflare version'},
  {label: 'upload to Cloudflare', is: l => l === 'name: Upload to Cloudflare Pages'},
];
const SKIP = /^if: .*steps\.scope\.outputs\.fast != 'true'/;
/** The steps of the build job as blocks of lines (each line without its indent and without the leading "- "). */
function stepsOf(text) {
  const lines = text.split('\n'), from = lines.findIndex(l => l === '  build:'), to = lines.findIndex((l, k) => k > from && /^  \S/.test(l));
  const blocks = [];
  for (const raw of lines.slice(from, to < 0 ? undefined : to)) {
    if (/^      - /.test(raw)) blocks.push([raw.replace(/^      - /, '').trim()]);
    else if (blocks.length && /^        \S/.test(raw)) blocks.at(-1).push(raw.trim());   // a key of the step itself (not of a nested map)
  }
  return blocks;
}
/** The heavy steps that are missing, or that have no skip condition in their own block. */
const unskipped = text => HEAVY.filter(h => { const hits = stepsOf(text).filter(b => b.some(h.is)); return hits.length !== 1 || !hits[0].some(l => SKIP.test(l)); }).map(h => h.label);
assert.deepEqual(unskipped(wf), [], 'every heavy step is skipped in the fast lane');
// the other way round: take the skip condition away from one heavy step at a time, and the test must fail every time
for (const h of HEAVY) {
  const lines = wf.split('\n'), blocks = []; let inBuild = false, cur = null;
  lines.forEach((raw, k) => {
    if (raw === '  build:') inBuild = true; else if (/^  \S/.test(raw) && inBuild) inBuild = false;
    if (inBuild && /^      - /.test(raw)) {cur = {start: k, from: k}; blocks.push(cur);} 
    if (inBuild && cur) cur.to = k;
  });
  const target = blocks.find(b => lines.slice(b.start, b.to + 1).some(l => h.is(l.replace(/^      - /, '').trim())));
  assert.ok(target, `${h.label}: found in the workflow`);
  const mutated = lines.map((l, k) => k >= target.start && k <= target.to && /if: .*steps\.scope\.outputs\.fast != 'true'/.test(l) ? l.replace(/steps\.scope\.outputs\.fast != 'true'/, 'true') : l).join('\n');
  assert.notEqual(mutated, wf, `${h.label}: has a skip condition to take away`);
  assert.deepEqual(unskipped(mutated), [h.label], `${h.label}: without its skip condition the test fails, and only for this step`);
}
console.log('CI scope passed: fast lane only for hand-written documents, the workflow skips the heavy steps there.');
