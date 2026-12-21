// Loaded with `node --require`: appends the repository-relative path of every file (and directory) the process, its child processes and its workers read to $MJ_TRACE_FILE.
// scripts/step-cache.mjs uses it to prove that the declared inputs of a cached step are complete (a read outside them fails the step, so a missing input can never give a stale cache).
const fs = require('node:fs'), path = require('node:path');
const file = process.env.MJ_TRACE_FILE, root = process.env.MJ_TRACE_ROOT;
if (file && root) {
  const append = fs.appendFileSync.bind(fs), seen = new Set();
  const note = (kind, p) => {
    try {
      if (typeof p !== 'string' && !(p instanceof URL) && !Buffer.isBuffer(p)) return;
      const abs = path.resolve(p instanceof URL ? p.pathname : p.toString()), rel = path.relative(root, abs);
      if (rel.startsWith('..') || path.isAbsolute(rel)) return;
      const key = kind + ' ' + rel; if (seen.has(key)) return; seen.add(key);
      append(file, key + '\n');
    } catch {/* tracing never breaks the step */}
  };
  const wrap = (obj, name, kind) => {
    const orig = obj[name]; if (typeof orig !== 'function') return;
    obj[name] = function (p, ...rest) {
      if (kind !== 'open' || (typeof rest[0] === 'string' ? rest[0] : 'r').startsWith('r') && !String(rest[0] ?? 'r').includes('+')) note(kind === 'dir' ? 'dir' : 'read', p);
      return orig.call(this, p, ...rest);
    };
  };
  for (const n of ['readFileSync', 'readFile', 'createReadStream', 'existsSync', 'statSync', 'lstatSync', 'accessSync', 'readlinkSync']) wrap(fs, n, 'read');
  for (const n of ['readdirSync', 'readdir', 'opendirSync']) wrap(fs, n, 'dir');
  wrap(fs, 'openSync', 'open');
  // writes: scripts/step-cache.mjs checks that everything the step writes is inside the folders it saves
  const wrapWrite = (obj, name, dest) => {
    const orig = obj[name]; if (typeof orig !== 'function') return;
    obj[name] = function (...args) {note('write', args[dest ?? 0]); return orig.apply(this, args);};
  };
  for (const n of ['writeFileSync', 'writeFile', 'appendFileSync', 'appendFile', 'mkdirSync', 'mkdir', 'rmSync', 'rm', 'unlinkSync', 'unlink', 'createWriteStream', 'rmdirSync']) wrapWrite(fs, n);
  for (const n of ['copyFileSync', 'copyFile', 'renameSync', 'rename']) wrapWrite(fs, n, 1);
  if (fs.promises) for (const n of ['writeFile', 'appendFile', 'mkdir', 'rm', 'unlink']) wrapWrite(fs.promises, n);
  if (fs.promises) {
    for (const n of ['readFile', 'stat', 'access']) wrap(fs.promises, n, 'read');
    for (const n of ['readdir', 'opendir']) wrap(fs.promises, n, 'dir');
  }
}
