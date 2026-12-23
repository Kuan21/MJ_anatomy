// Cloudflare Pages (free plan): at most 25 MiB per file and 20,000 files per site. Prints numbers only (count, largest file in bytes, limit status), never a file name list.
// Usage: node scripts/cloudflare-limits.mjs [folder] (default dist-cf). Exits 1 when a limit is exceeded; the upload step then does not run and nothing is deleted.
import fs from 'node:fs';
import path from 'node:path';

const root = new URL('../', import.meta.url).pathname;
const dir = path.resolve(root, process.argv[2] ?? 'dist-cf');
const MAX_FILE = 25 * 1024 * 1024, MAX_FILES = 20000;
let count = 0, largest = 0, over = 0, bytes = 0;
(function walk(d) {
  for (const e of fs.readdirSync(d, {withFileTypes: true})) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else {const size = fs.statSync(p).size; count++; bytes += size; largest = Math.max(largest, size); if (size > MAX_FILE) over++;}
  }
})(dir);
const mb = n => (n / 1048576).toFixed(1);
console.log(`Cloudflare limits: ${count} files (limit ${MAX_FILES}), largest ${mb(largest)} MiB (limit ${mb(MAX_FILE)} MiB), total ${mb(bytes)} MiB, ${over} file(s) over the size limit.`);
if (count > MAX_FILES || over > 0) {console.error('Cloudflare limits FAILED: a limit is exceeded; nothing is uploaded and nothing is removed.'); process.exit(1);}
