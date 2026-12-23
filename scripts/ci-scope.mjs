// Decides whether a pull request may take the fast lane of the Deploy workflow (.github/workflows/deploy-preview.yml): only when EVERY changed file is a hand-written document of the lists below.
// Reads the changed file names (one per line) from stdin and prints `fast=true` or `fast=false` (the line a workflow step appends to $GITHUB_OUTPUT). An empty list is never fast. Generated documents
// (the audits, reports and lists that `npm run regen` writes, README.md of a folder) are NOT on the list, because their `--check` only runs in the full lane; a push to main never reads this.
import fs from 'node:fs';

/** The documents a pull request can change without any generated file or check depending on them: the work registry and its sessions, the per-PR review logs and progress updates, the QA report, the history. */
export const FAST_DOCS = [
  /^docs\/registry\/[^/]+\.md$/,
  /^docs\/WORK_REGISTRY\.md$/,
  /^docs\/review-log\/pr-\d+\.md$/,
  /^docs\/roadmap-updates\/(applied\/)?pr-\d+\.md$/,
  /^docs\/qa-report\.md$/,
  /^docs\/history\/[^/]+\.md$/,
];
export const isFastDoc = file => FAST_DOCS.some(re => re.test(file));
export const fastLane = files => files.length > 0 && files.every(isFastDoc);

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/^.*\//, ''))) {
  const files = fs.readFileSync(0, 'utf8').split('\n').map(l => l.trim()).filter(Boolean);
  console.log(`fast=${fastLane(files)}`);
}
