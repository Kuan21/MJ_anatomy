// scripts/step-cache.mjs: a cached step runs once per set of inputs; a changed input, a tampered entry, an undeclared read or a stray write never gives a stale or incomplete result.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), tool = path.join(here, 'step-cache.mjs');
const base = fs.mkdtempSync(path.join(os.tmpdir(), 'mj-step-cache-'));
const write = (p, v) => {fs.mkdirSync(path.dirname(path.join(base, p)), {recursive: true}); fs.writeFileSync(path.join(base, p), v);};
write('scripts/step-cache/demo.json', JSON.stringify({version: 1, inputs: ['in/', 'gen.cjs'], outputRoots: ['out'], allowReads: ['extra/ok.txt', 'count.txt'], allowWrites: ['count.txt'], keep: 2}));
write('in/a.txt', 'alpha'); write('in/b.txt', 'beta'); write('extra/ok.txt', 'allowed'); write('extra/undeclared.txt', 'x'); write('out/old.txt', 'stale');
// the step: counts its runs, writes outputs, can read an undeclared file or write outside `out` when asked
write('gen.cjs', `const fs=require('fs');const n=fs.existsSync('count.txt')?+fs.readFileSync('count.txt','utf8'):0;fs.writeFileSync('count.txt',String(n+1));
const mode=process.env.MODE||'';let s=fs.readFileSync('in/a.txt','utf8')+fs.readFileSync('in/b.txt','utf8')+fs.readFileSync('extra/ok.txt','utf8');
if(mode==='undeclared')s+=fs.readFileSync('extra/undeclared.txt','utf8');
fs.mkdirSync('out',{recursive:true});fs.writeFileSync('out/result.txt',s);fs.rmSync('out/old.txt',{force:true});if(mode==='stray')fs.writeFileSync('stray.txt','y');`);
const env = {...process.env, MJ_STEP_ROOT: base, MJ_STEP_CACHE_DIR: path.join(base, '.step-cache')};
const run = (extra = {}) => spawnSync('node', [tool, 'demo', '--', 'node', 'gen.cjs'], {cwd: base, env: {...env, ...extra}, encoding: 'utf8'});
const count = () => +fs.readFileSync(path.join(base, 'count.txt'), 'utf8');
const result = () => fs.readFileSync(path.join(base, 'out/result.txt'), 'utf8');

let r = run(); assert.equal(r.status, 0, r.stdout + r.stderr); assert.equal(count(), 1); assert.equal(result(), 'alphabetaallowed');
assert.ok(!fs.existsSync(path.join(base, 'out/old.txt')), 'the step removed a stale file');
assert.match(r.stdout, /saved/);
// hit: the command does not run, the outputs come back (including the deletion)
fs.rmSync(path.join(base, 'out'), {recursive: true}); write('out/old.txt', 'stale');
r = run(); assert.equal(r.status, 0); assert.equal(count(), 1, 'a hit does not run the step'); assert.equal(result(), 'alphabetaallowed'); assert.match(r.stdout, /restored/);
assert.ok(!fs.existsSync(path.join(base, 'out/old.txt')), 'a restore removes the file the step removed');
// the key follows the inputs: a changed input runs the step again
write('in/a.txt', 'ALPHA'); r = run(); assert.equal(count(), 2); assert.equal(result(), 'ALPHAbetaallowed');
// an allowed read outside the inputs is not an input: changing it does not rebuild (it is declared as allowed, not as input)
// a tampered cache entry is dropped and the step runs
const entries = fs.readdirSync(path.join(base, '.step-cache/demo')); assert.equal(entries.length, 2, 'two entries kept');
const newest = entries.map(e => ({e, t: fs.statSync(path.join(base, '.step-cache/demo', e)).mtimeMs})).sort((a, b) => b.t - a.t)[0].e;
fs.writeFileSync(path.join(base, '.step-cache/demo', newest, 'files/out/result.txt'), 'tampered');
r = run(); assert.equal(count(), 3, 'a tampered entry is not used'); assert.match(r.stdout, /failed verification/); assert.equal(result(), 'ALPHAbetaallowed');
// an undeclared read fails the step and nothing is saved
write('in/a.txt', 'one'); r = run({MODE: 'undeclared'}); assert.notEqual(r.status, 0); assert.match(r.stderr, /extra\/undeclared\.txt/);
const keyNow = spawnSync('node', [tool, 'demo', '--key'], {cwd: base, env, encoding: 'utf8'}).stdout.trim();
assert.ok(!fs.existsSync(path.join(base, '.step-cache/demo', keyNow)), 'a failed step is never saved');
// a write outside the output folders fails too
r = run({MODE: 'stray'}); assert.notEqual(r.status, 0); assert.match(r.stderr, /stray\.txt/);
// off: runs as it is, no cache
const before = count(); r = run({MJ_STEP_CACHE: 'off'}); assert.equal(count(), before + 1);
// the index lists the entries (CI keys its cache save on it)
r = run(); assert.equal(r.status, 0); const index = fs.readFileSync(path.join(base, '.step-cache/INDEX'), 'utf8').trim().split('\n'); assert.ok(index.length >= 1 && index.every(l => l.startsWith('demo/')));
// name patterns (`*` in the file name): files with hashed names are inputs without listing them one by one
write('scripts/step-cache/globdemo.json', JSON.stringify({version: 1, inputs: ['hash/part-*.bin', 'hash/x.y']}));
write('hash/part-1a2b.bin', 'one'); write('hash/part-9z.bin', 'two'); write('hash/other.bin', 'not an input'); write('hash/x.y', 'dot');
const keyOfGlob = () => spawnSync('node', [tool, 'globdemo', '--key'], {cwd: base, env, encoding: 'utf8'});
const k1 = keyOfGlob().stdout.trim(); assert.match(k1, /^[0-9a-f]{40}$/);
write('hash/other.bin', 'changed but not an input'); assert.equal(keyOfGlob().stdout.trim(), k1, 'a file that does not match the pattern is not an input');
write('hash/part-9z.bin', 'TWO'); assert.notEqual(keyOfGlob().stdout.trim(), k1, 'a file that matches the pattern is');
write('hash/part-new.bin', 'three'); const k2 = keyOfGlob().stdout.trim(); fs.rmSync(path.join(base, 'hash/part-new.bin')); assert.notEqual(k2, keyOfGlob().stdout.trim(), 'a new matching file is an input');
write('scripts/step-cache/emptyglob.json', JSON.stringify({version: 1, inputs: ['nothing/zzz-*.bin']}));
assert.notEqual(spawnSync('node', [tool, 'emptyglob', '--key'], {cwd: base, env, encoding: 'utf8'}).status, 0, 'a pattern that matches nothing is an error');
fs.rmSync(base, {recursive: true, force: true});

// the real step is wired in everywhere it is run as a step, and the cache folder never reaches git
const read = f => fs.readFileSync(path.join(here, '..', f), 'utf8');
for (const f of ['scripts/checks/check.txt', 'scripts/checks/regen.txt']) assert.ok(read(f).includes('node scripts/step-cache.mjs paokao -- node scripts/prepare-paokao.mjs'), `${f} runs prepare-paokao through the cache`);
assert.ok(read('.gitignore').includes('/.step-cache/'));
const cfg = JSON.parse(read('scripts/step-cache/paokao.json'));
for (const must of ['scripts/prepare-paokao.mjs', 'scripts/lib/', 'scripts/paokao-structures/']) assert.ok(cfg.inputs.includes(must), `paokao input ${must}`);
console.log('step cache: hit, changed input, tampered entry, undeclared read, stray write and off mode OK');
