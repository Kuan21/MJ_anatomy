// The Cloudflare version (intro page at /, the app at /app/, uploaded with wrangler): the layout script, the limits script, the optional folder of the two content checks, the intro page and the workflow wiring.
// The GitHub Pages build must not change: the workflow's existing steps are checked as they were, and the new steps come after the Pages artifact.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

const root = new URL('../', import.meta.url).pathname, read = f => fs.readFileSync(path.join(root, f), 'utf8');
const run = (script, ...args) => spawnSync('node', [path.join(root, 'scripts', script), ...args], {cwd: root, encoding: 'utf8'});
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mj-cf-'));
const inRepo = path.join(root, 'dist-cf-test');
try {
  // layout: intro page, favicon, redirect; the app folder stays
  const site = path.join(tmp, 'dist-cf');
  fs.mkdirSync(path.join(site, 'app'), {recursive: true}); fs.writeFileSync(path.join(site, 'app', 'index.html'), '<!doctype html><title>app</title>');
  let r = run('cloudflare-layout.mjs', site);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(fs.readFileSync(path.join(site, 'index.html'), 'utf8'), read('cloudflare/index.html'), 'the intro page is the front page');
  assert.equal(fs.readFileSync(path.join(site, 'favicon.svg'), 'utf8'), read('public/favicon.svg'), 'the favicon of the intro page');
  assert.equal(fs.readFileSync(path.join(site, '_redirects'), 'utf8'), '/app /app/ 301\n', '/app goes to /app/');
  assert.ok(fs.existsSync(path.join(site, 'app', 'index.html')), 'the app stays under /app/');
  // layout refuses the Pages folder and a missing app
  assert.notEqual(run('cloudflare-layout.mjs', path.join(tmp, 'dist')).status, 0, 'no app, no layout');
  fs.mkdirSync(path.join(tmp, 'x', 'dist', 'app'), {recursive: true}); fs.writeFileSync(path.join(tmp, 'x', 'dist', 'app', 'index.html'), '');
  assert.notEqual(run('cloudflare-layout.mjs', path.join(tmp, 'x', 'dist')).status, 0, 'a folder called dist is never touched');

  // limits: numbers only; a file over 25 MiB fails
  r = run('cloudflare-limits.mjs', site);
  assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /Cloudflare limits: 4 files \(limit 20000\), largest [\d.]+ MiB \(limit 25\.0 MiB\), total [\d.]+ MiB, 0 file\(s\) over/, 'counts and sizes only');
  assert.ok(!/index\.html|favicon|_redirects/.test(r.stdout), 'no file names');
  const big = path.join(site, 'app', 'big.bin'); fs.closeSync(fs.openSync(big, 'w')); fs.truncateSync(big, 26 * 1024 * 1024);
  r = run('cloudflare-limits.mjs', site); assert.equal(r.status, 1, 'a file over 25 MiB stops the upload'); assert.match(r.stderr, /nothing is uploaded and nothing is removed/);

  // the two content checks: `dist` unless a folder is given; a folder with note wording fails
  for (const f of ['scripts/check-no-notes.mjs', 'scripts/check-deploy-content.mjs']) assert.match(read(f), /const SERVED = process\.argv\[2\] \?\? 'dist';/, `${f}: default folder is dist`);
  fs.mkdirSync(inRepo, {recursive: true}); fs.writeFileSync(path.join(inRepo, 'index.html'), '<p>見 0218 p.11 的共筆</p>');
  assert.notEqual(run('check-no-notes.mjs', 'dist-cf-test').status, 0, 'note wording in the Cloudflare folder fails');
  fs.writeFileSync(path.join(inRepo, 'index.html'), '<p>MJ Anatomy</p>');
  assert.equal(run('check-no-notes.mjs', 'dist-cf-test').status, 0, 'a clean folder passes');
  assert.equal(run('check-deploy-content.mjs', 'dist-cf-test').status, 0, 'a clean folder passes the deploy content check');
  // the real intro page passes both content checks as served
  fs.copyFileSync(path.join(root, 'cloudflare', 'index.html'), path.join(inRepo, 'index.html'));
  assert.equal(run('check-no-notes.mjs', 'dist-cf-test').status, 0, 'the intro page passes the notes check');
  assert.equal(run('check-deploy-content.mjs', 'dist-cf-test').status, 0, 'the intro page passes the deploy content check');
} finally {fs.rmSync(tmp, {recursive: true, force: true}); fs.rmSync(inRepo, {recursive: true, force: true});}

// the intro page: light, nothing loaded, the final wording, no note wording
const intro = read('cloudflare/index.html');
assert.ok(!/<script/i.test(intro) && !/https?:\/\//i.test(intro) && !/(\.glb|\.bin|\.gz|\/models\/|\/draco\/|\/assets\/)/i.test(intro), 'the intro page loads nothing but its own favicon');
assert.ok(intro.includes('本網站為免費、非商業的個人教育用途；模型為示意，內容請以教科書為準。'), 'the final wording');
assert.ok(intro.includes('在沒有機會反覆觀察大體的時候，希望這個網站能陪你一起學解剖'), 'the opening words');
assert.ok(!/共筆|筆記|課堂|授課|跑考|考古題/.test(intro), 'no note or course wording');
assert.match(intro, /<a class="go" href="\/app\/">下一步：登入<\/a>/, 'the button goes to /app/');
assert.match(intro, /name="viewport"/, 'it fits a phone');

// the workflow: the GitHub Pages part is as it was, the Cloudflare part is after it
const wf = read('.github/workflows/deploy-preview.yml');
assert.match(wf, /- run: npm run build -- --base \/MJ_anatomy\/\n/, 'the GitHub Pages build keeps its base');
assert.match(wf, /- uses: actions\/upload-pages-artifact@v4\n\s+with:\n\s+path: dist\n/, 'the Pages artifact is dist');
assert.match(wf, /uses: actions\/deploy-pages@v4/, 'the Pages deploy job stays');
const at = s => wf.indexOf(s);
assert.ok(at('upload-pages-artifact') < at('Build the Cloudflare version') && at('Build the Cloudflare version') < at('Upload to Cloudflare Pages'), 'Cloudflare steps come after the Pages artifact');
// vite resolves --outDir against its root (web/), so the folder is written as ../dist-cf/app; the layout step then finds dist-cf/app at the repository root
assert.match(wf, /npx vite build --base \/app\/ --outDir \.\.\/dist-cf\/app --emptyOutDir/, 'the Cloudflare build writes to dist-cf/app at the repository root');
for (const line of ['node scripts/cloudflare-layout.mjs dist-cf', 'node scripts/check-no-notes.mjs dist-cf', 'node scripts/check-deploy-content.mjs dist-cf', 'node scripts/cloudflare-limits.mjs dist-cf']) assert.ok(wf.includes(line), line);
const upload = wf.slice(at('- name: Upload to Cloudflare Pages'), at('  deploy:'));
assert.match(upload, /if: github\.ref == 'refs\/heads\/main' && \(github\.event_name == 'push' \|\| github\.event_name == 'workflow_dispatch'\)/, 'only main, never a pull request');
assert.match(upload, /continue-on-error: true/, 'a Cloudflare problem never fails the job');
assert.match(upload, /wrangler@\d+\.\d+\.\d+ pages deploy dist-cf --project-name=mj-anatomy --branch=main/, 'wrangler is pinned');
assert.match(upload, /if \[ -z "\$CLOUDFLARE_API_TOKEN" \] \|\| \[ -z "\$CLOUDFLARE_ACCOUNT_ID" \]; then echo "Cloudflare upload skipped/, 'no secrets: skipped, not failed');
// secrets: only as environment variables of that one step; never printed or traced
assert.equal((wf.match(/secrets\.CLOUDFLARE_/g) ?? []).length, 2, 'each secret is read once');
assert.ok(upload.includes('CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}') && upload.includes('CLOUDFLARE_ACCOUNT_ID: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}'), 'secrets reach the step as environment variables');
assert.ok(!/echo[^\n]*\$\{?CLOUDFLARE_/.test(upload.replace(/if \[ -z[^\n]*\n/, '')) && !/set -x|--verbose|-v\b|printenv|\benv\b[^:]/.test(upload.replace(/env:\n/, '')), 'nothing prints or traces the secrets');
console.log('Cloudflare version passed: layout, limits, optional folder of the content checks, intro page, workflow wiring.');
