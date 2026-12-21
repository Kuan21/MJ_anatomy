// Cache for one slow, deterministic generation step (scripts/step-cache/<name>.json): the step runs only when one of its declared inputs changed.
//   node scripts/step-cache.mjs <name> -- <command ...>        run the step through the cache
//   node scripts/step-cache.mjs <name> --key                   print the cache key (the hash of the declared inputs)
//   env MJ_STEP_CACHE=off  run the command as it is, with no cache and no trace
//       MJ_STEP_ROOT       repository root (tests only)
//       MJ_STEP_CACHE_DIR  where the entries live (default .step-cache; CI keeps this folder with actions/cache)
//
// Safety rules (nothing is relaxed: every later check still runs on the restored files):
//  * key = hash of version, node major, platform and the content of EVERY file under the declared inputs; any input changed → the step runs as before;
//  * a restored entry is used only when the hash of each cached output equals the hash recorded when it was made (before copying and after copying); otherwise the entry is dropped and the step runs;
//  * when the step does run, it runs under scripts/lib/read-tracer.cjs: a file it reads that is not under a declared input (and is not one of its own outputs) FAILS the step and is listed,
//    so the declared inputs can never be incomplete without somebody being told; an entry is saved only after that check passed;
//  * the entry holds exactly what the step produced (the same files a normal run leaves), nothing else, so nothing private can get in.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const root = process.env.MJ_STEP_ROOT ? path.resolve(process.env.MJ_STEP_ROOT) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rel = p => path.relative(root, p).split(path.sep).join('/');
const sha = buf => createHash('sha256').update(buf).digest('hex');
const SKIP = new Set(['node_modules', '.git']);

export const cacheDir = () => path.resolve(root, process.env.MJ_STEP_CACHE_DIR || '.step-cache');
export const loadConfig = name => JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'step-cache', `${name}.json`), 'utf8'));

/** A declared input is a file, a folder (trailing slash: every file under it) or a name pattern with `*` in the file name (`public/models/stream/nerves-*`: files with hashed names). */
const patternOf = i => {const slash = i.lastIndexOf('/'), dir = i.slice(0, slash + 1), re = new RegExp('^' + i.slice(slash + 1).split('*').map(s => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$'); return {dir, re};};
export function matchesInput(p, inputs) {
  return inputs.some(i => {
    if (i.endsWith('/')) return p.startsWith(i) || p === i.slice(0, -1);
    if (i.includes('*')) {const {dir, re} = patternOf(i); return p.startsWith(dir) && !p.slice(dir.length).includes('/') && re.test(p.slice(dir.length));}
    return p === i;
  });
}
/** Every file under a declared input, sorted. A declared file that is missing is an error (a pattern that matches nothing too). */
export function expandInputs(inputs) {
  const out = new Set();
  const walk = p => {
    const st = fs.statSync(p);
    if (st.isDirectory()) {for (const e of fs.readdirSync(p).sort()) if (!SKIP.has(e)) walk(path.join(p, e));}
    else out.add(rel(p));
  };
  for (const i of inputs) {
    if (i.includes('*')) {
      const {dir, re} = patternOf(i), full = path.join(root, dir), names = fs.existsSync(full) ? fs.readdirSync(full).filter(n => re.test(n)).sort() : [];
      if (!names.length) throw new Error(`declared input pattern matches nothing: ${i}`);
      for (const n of names) out.add(dir + n);
      continue;
    }
    const p = path.join(root, i);
    if (!fs.existsSync(p)) throw new Error(`declared input missing: ${i}`);
    walk(p);
  }
  return [...out].sort();
}
export function keyOf(config) {
  const h = createHash('sha256');
  h.update(JSON.stringify({version: config.version, node: process.versions.node.split('.')[0], platform: process.platform, arch: os.arch()}));
  for (const f of expandInputs(config.inputs)) h.update(`\n${f}\0${sha(fs.readFileSync(path.join(root, f)))}`);
  return h.digest('hex').slice(0, 40);
}

/** size + mtime of every file under the watched folders: the step's outputs are what differs afterwards. */
function snapshot(roots) {
  const map = new Map();
  const walk = p => {
    let st; try {st = fs.lstatSync(p);} catch {return;}
    if (st.isDirectory()) {for (const e of fs.readdirSync(p)) if (!SKIP.has(e)) walk(path.join(p, e));}
    else if (st.isFile()) map.set(rel(p), `${st.size}:${Math.round(st.mtimeMs)}`);
  };
  for (const r of roots) walk(path.join(root, r));
  return map;
}

const entryDir = (name, key) => path.join(cacheDir(), name, key);
function verifyEntry(dir) {
  try {
    const m = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
    for (const o of m.outputs) {
      const f = path.join(dir, 'files', o.path);
      if (!fs.existsSync(f) || sha(fs.readFileSync(f)) !== o.sha) return null;
    }
    return m;
  } catch {return null;}
}
function restore(dir, manifest) {
  for (const o of manifest.outputs) {
    const dest = path.join(root, o.path);
    fs.mkdirSync(path.dirname(dest), {recursive: true});
    fs.copyFileSync(path.join(dir, 'files', o.path), dest);
    if (sha(fs.readFileSync(dest)) !== o.sha) return false;
  }
  for (const d of manifest.deleted ?? []) fs.rmSync(path.join(root, d), {force: true});
  return true;
}

function prune(name, keep) {
  const base = path.join(cacheDir(), name); if (!fs.existsSync(base)) return;
  const entries = fs.readdirSync(base).map(e => ({e, t: fs.statSync(path.join(base, e)).mtimeMs})).sort((a, b) => b.t - a.t);
  for (const {e} of entries.slice(keep)) fs.rmSync(path.join(base, e), {recursive: true, force: true});
}
/** One line per entry, in a file whose content decides the CI cache key (the folder is saved again only when it changed). */
function writeIndex() {
  const dir = cacheDir(); if (!fs.existsSync(dir)) return;
  const lines = [];
  for (const n of fs.readdirSync(dir).sort()) {const b = path.join(dir, n); if (fs.statSync(b).isDirectory()) for (const k of fs.readdirSync(b).sort()) lines.push(`${n}/${k}`);}
  fs.writeFileSync(path.join(dir, 'INDEX'), lines.join('\n') + '\n');
}

function main(argv) {
  const name = argv[0], dash = argv.indexOf('--');
  if (!name || name.startsWith('-')) {console.error('usage: node scripts/step-cache.mjs <name> [--key] -- <command ...>'); return 2;}
  const config = loadConfig(name);
  if (argv.includes('--key')) {console.log(keyOf(config)); return 0;}
  const command = dash >= 0 ? argv.slice(dash + 1) : [];
  if (!command.length) {console.error('no command'); return 2;}
  const run = (extraEnv = {}) => spawnSync(command[0], command.slice(1), {cwd: root, stdio: 'inherit', env: {...process.env, ...extraEnv}});
  if (process.env.MJ_STEP_CACHE === 'off') return run().status ?? 1;

  const key = keyOf(config), dir = entryDir(name, key);
  if (fs.existsSync(dir)) {
    const manifest = verifyEntry(dir);
    if (manifest && restore(dir, manifest)) {console.log(`step cache: ${name} restored from ${key} (${manifest.outputs.length} files, all hashes verified)`); fs.utimesSync(dir, new Date(), new Date()); return 0;}
    console.log(`step cache: ${name} entry ${key} failed verification; running the step`);
    fs.rmSync(dir, {recursive: true, force: true});
  }
  console.log(`step cache: ${name} has no entry for ${key}; running the step (traced)`);
  // a leftover of the step's own shortcut (a stamp that says "up to date") must not turn a real run into an empty one
  for (const f of config.cleanBefore ?? []) fs.rmSync(path.join(root, f), {force: true});
  const before = snapshot(config.outputRoots), traceFile = path.join(os.tmpdir(), `mj-trace-${process.pid}.log`);
  fs.rmSync(traceFile, {force: true});
  const tracer = path.join(path.dirname(fileURLToPath(import.meta.url)), 'lib', 'read-tracer.cjs');
  const result = run({MJ_TRACE_ROOT: root, MJ_TRACE_FILE: traceFile, NODE_OPTIONS: `${process.env.NODE_OPTIONS ?? ''} --require ${tracer}`.trim()});
  if (result.status !== 0) return result.status ?? 1;

  const after = snapshot(config.outputRoots), ignore = new Set(config.ignoreOutputs ?? []);
  const outputs = [...after].filter(([p, v]) => before.get(p) !== v && !ignore.has(p)).map(([p]) => p).sort();
  const deleted = [...before.keys()].filter(p => !after.has(p) && !ignore.has(p)).sort();
  // completeness of the declared inputs: everything the step read is a declared input, one of its own outputs, or a path the config allows
  const declared = expandInputs(config.inputs), declaredSet = new Set(declared), written = new Set(outputs), allow = (config.allowReads ?? []);
  const ok = p => declaredSet.has(p) || written.has(p) || matchesInput(p, config.inputs) || matchesInput(p, allow);
  const reads = fs.existsSync(traceFile) ? fs.readFileSync(traceFile, 'utf8').split('\n').filter(Boolean).map(l => l.split(' ')) : [];
  const undeclared = [...new Set(reads.filter(([k, p]) => (k === 'read' || k === 'dir') && fs.existsSync(path.join(root, p)) && !ok(p)).map(([, p]) => p))].sort();
  const roots = config.outputRoots.map(r => r.endsWith('/') ? r : r + '/'), allowWrite = config.allowWrites ?? [];
  const stray = [...new Set(reads.filter(([k, p]) => k === 'write' && !roots.some(r => p.startsWith(r) || `${p}/` === r) && !allowWrite.some(a => p.startsWith(a))).map(([, p]) => p))].sort();
  fs.rmSync(traceFile, {force: true});
  if (stray.length) {
    console.error(`step cache: ${name} wrote ${stray.length} path(s) outside its output folders (${config.outputRoots.join(', ')}); they would be missing after a restore:`);
    for (const p of stray.slice(0, 60)) console.error('  ' + p);
    return 1;
  }
  if (undeclared.length) {
    console.error(`step cache: ${name} read ${undeclared.length} file(s) that are not declared inputs (scripts/step-cache/${name}.json). Add them, otherwise a change in them would not rebuild the step:`);
    for (const p of undeclared.slice(0, 60)) console.error('  ' + p);
    return 1;
  }
  fs.mkdirSync(path.join(dir, 'files'), {recursive: true});
  const manifest = {name, key, version: config.version, outputs: outputs.map(p => ({path: p, sha: sha(fs.readFileSync(path.join(root, p))), size: fs.statSync(path.join(root, p)).size})), deleted};
  for (const o of manifest.outputs) {const dest = path.join(dir, 'files', o.path); fs.mkdirSync(path.dirname(dest), {recursive: true}); fs.copyFileSync(path.join(root, o.path), dest);}
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(manifest));
  prune(name, config.keep ?? 2); writeIndex();
  console.log(`step cache: ${name} saved ${key} (${manifest.outputs.length} files, ${(manifest.outputs.reduce((n, o) => n + o.size, 0) / 1048576).toFixed(0)} MB)`);
  return 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exit(main(process.argv.slice(2)));
