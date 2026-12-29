// `npm run check` in CI runs in shards (scripts/run-checks.mjs --shard=i/n): the shards together run every step, the shared steps (the generators) run in every shard, the others in exactly one, in the original order, and
// the split never depends on anything but the list and the weights. Nothing is skipped: a step the weights do not know still goes to a shard.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {isShared, loadWeights, readSteps, shardOf, stepsOfShard, DEFAULT_WEIGHT} from './run-checks.mjs';

const steps = readSteps('check'), weights = loadWeights();
assert.ok(steps.length > 200, 'the real list');
for (const n of [1, 2, 3, 4]) {
  const runs = Array.from({length: n}, (_, k) => stepsOfShard(steps, k, n, weights));
  const shared = steps.map((c, i) => i).filter(i => isShared(steps[i]));
  assert.ok(shared.length >= 10, 'the generators are shared');
  for (const r of runs) {
    assert.deepEqual(r.filter(i => isShared(steps[i])), shared, `n=${n}: every shard runs every shared step`);
    assert.deepEqual([...r], [...r].sort((a, b) => a - b), 'original order');
  }
  const others = steps.map((c, i) => i).filter(i => !isShared(steps[i]));
  for (const i of others) assert.equal(runs.filter(r => r.includes(i)).length, 1, `n=${n}: step ${i + 1} (${steps[i]}) is in exactly one shard`);
  assert.deepEqual(stepsOfShard(steps, 0, n, weights), runs[0], 'deterministic');
}
// balance: with the real weights no shard of 3 is more than 8 % heavier than the lightest
const {load} = shardOf(steps, 3, weights), max = Math.max(...load), min = Math.min(...load);
assert.ok((max - min) / max < .08, `balanced shards (${load.join(', ')})`);
// unknown steps (a new check file) count as the default weight and still run
const withNew = [...steps, 'node scripts/test-brand-new.mjs'];
assert.equal([0, 1, 2].filter(k => stepsOfShard(withNew, k, 3, weights).includes(withNew.length - 1)).length, 1, 'a new step runs in exactly one shard');
assert.equal(DEFAULT_WEIGHT > 0, true);
// what counts as shared: generators and the card-gap list, not their --check forms
assert.equal(isShared('node scripts/prepare-quiz.mjs'), true);
assert.equal(isShared('node scripts/step-cache.mjs paokao -- node scripts/prepare-paokao.mjs'), true);
assert.equal(isShared('node scripts/prepare-naming.mjs --check'), false);
assert.equal(isShared('node scripts/list-organ-owners.mjs --check'), true, 'it writes .sites-runtime/mj-part-regions.mjs that check:motion reads (test-joint-anatomy)');
assert.equal(isShared('node scripts/test-scene-loading.mjs'), false);
assert.equal(isShared('node scripts/test-step-cache.mjs'), false, 'a test OF the step cache is a check, not the generator');
assert.equal(isShared('node scripts/test-prepare-quiz.mjs'), false);
// the generated files other jobs need: the first shared step is the first generator of the list
assert.match(steps[0], /prepare-/);
// the weights file is plain data: command -> seconds
assert.ok(Object.values(weights).every(v => Number.isFinite(v) && v >= 0), 'weights are numbers');
assert.ok(fs.existsSync(new URL('./checks/check-weights.json', import.meta.url)));
console.log('Check shards passed: every step in exactly one shard, the generators in all, balanced.');
