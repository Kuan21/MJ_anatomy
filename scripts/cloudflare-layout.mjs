// The Cloudflare build (a second `vite build --base /app/ --outDir ../dist-cf/app`) gets its front page: the static intro page (cloudflare/index.html) at /, the favicon it uses and a redirect from /app to /app/.
// Usage: node scripts/cloudflare-layout.mjs [folder] (default dist-cf). It never touches `dist` (the GitHub Pages build). Prints counts only.
import fs from 'node:fs';
import path from 'node:path';

const root = new URL('../', import.meta.url).pathname;
const out = path.resolve(root, process.argv[2] ?? 'dist-cf');
const fail = message => {console.error(`Cloudflare layout FAILED: ${message}`); process.exit(1);};
if (path.basename(out) === 'dist') fail('the GitHub Pages folder `dist` is never changed by this script');
if (!fs.existsSync(path.join(out, 'app', 'index.html'))) fail(`${path.relative(root, out)}/app/index.html is missing (build the app first)`);
const intro = path.join(root, 'cloudflare', 'index.html'), favicon = path.join(root, 'public', 'favicon.svg');
for (const f of [intro, favicon]) if (!fs.existsSync(f)) fail(`${path.relative(root, f)} is missing`);
fs.copyFileSync(intro, path.join(out, 'index.html'));
fs.copyFileSync(favicon, path.join(out, 'favicon.svg'));
fs.writeFileSync(path.join(out, '_redirects'), '/app /app/ 301\n');
// the intro page must stay light: no script, no 3D file, no model, no stylesheet or font from another place
const html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
if (/<script/i.test(html)) fail('the intro page has a script');
if (/(\.glb|\.bin|\.gz|\/models\/|\/draco\/|\/assets\/)/i.test(html)) fail('the intro page refers to a model or an app asset');
if (/https?:\/\//i.test(html)) fail('the intro page refers to another site');
console.log(`Cloudflare layout: intro page, favicon and redirect written to ${path.relative(root, out)} (app folder kept).`);
