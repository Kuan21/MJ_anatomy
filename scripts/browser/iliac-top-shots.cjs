// Top of the internal iliac artery at the common iliac artery (item 12): the same angles before and after, one page load per build, desktop and iPad sizes in the same page. Muscles, connective tissue, veins and nerves are switched off,
// the artery is selected (the search) and the root path to the aorta lights up; with ORIGIN set (the deployed site) no local server is used.
// usage: [BASE=/] node scripts/browser/pudendal-artery-shots.cjs <port> <outDir> <tag>      (production build served by vite preview, software GL, light theme)
const {chromium} = require('playwright'), fs = require('fs');
const [port = '5800', out = '/tmp/pudendal-artery', tag = 'after'] = process.argv.slice(2); fs.mkdirSync(out, {recursive: true});
const BASE = process.env.BASE || '/', ORIGIN = process.env.ORIGIN || '', sleep = ms => new Promise(r => setTimeout(r, ms));
const SIZES = [['desk', 1500, 950], ['pad', 820, 1180]];
// [name, side, target, direction from the target to the camera, distance]: the top of the internal iliac artery under the common iliac artery, front and side, close
const VIEWS = [
  ['front-L', 'L', [0.033, 0.985, -0.003], [0, 0, 1], 0.10], ['side-L', 'L', [0.033, 0.985, -0.003], [1, 0.1, 0.3], 0.10],
  ['front-R', 'R', [-0.031, 0.986, 0.010], [0, 0, 1], 0.10], ['side-R', 'R', [-0.031, 0.986, 0.010], [-1, 0.1, 0.3], 0.10]];
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  const ctx = await b.newContext({viewport: {width: SIZES[0][1], height: SIZES[0][2]}, deviceScaleFactor: 1, colorScheme: 'light'}), p = await ctx.newPage(); p.setDefaultTimeout(240000);
  const errors = []; p.on('pageerror', e => errors.push('pageerror: ' + e.message.slice(0, 200)));
  await p.goto(`${ORIGIN || 'http://127.0.0.1:' + port}${BASE}?mjview=1`);
  await p.waitForFunction(() => document.querySelector('[data-testid=load-bar]')?.getAttribute('aria-valuenow') === '100', null, {timeout: 3600000, polling: 2000});
  await sleep(8000);
  for (const name of [/Skeleton/, /Muscles/, /Connective/, /Veins/, /Nervous/]) { const bt = p.locator('.system-row', {hasText: name}).first().locator('button.system-name'); try { await bt.click({timeout: 15000}); } catch { await bt.evaluate(e => e.click()); } await sleep(2500); }
  console.log('systems', await p.locator('.system-row.enabled').allTextContents().then(a => a.map(t => t.replace(/\s+/g, ' ').slice(0, 24)).join(' | ')));
  const pick = async name => { await p.getByRole('button', {name: '搜尋構造'}).click(); await sleep(800); await p.locator('.search-panel input[role=combobox]').first().fill(name); await sleep(1200); await p.locator('[data-slot=combobox-item]').first().click(); await sleep(3000); };
  for (const [sizeName, w, h] of SIZES) {
    await p.setViewportSize({width: w, height: h}); await sleep(4000);
    for (const [name, side, tgt, dir, dist] of VIEWS) {
      try {
        await pick(`${side === 'L' ? 'Left' : 'Right'} internal iliac artery`);
        await p.evaluate(([t, d, r]) => window.__mjView.look(t, d, r), [tgt, dir, dist]); await sleep(3500);
        await p.screenshot({path: `${out}/${tag}-${sizeName}-${name}.png`, timeout: 240000}); console.log('shot', sizeName, name);
      } catch (e) { console.log('VIEW FAIL', sizeName, name, e.message.slice(0, 200)); }
    }
  }
  fs.writeFileSync(`${out}/${tag}-errors.json`, JSON.stringify(errors)); console.log('errors', errors.length);
  await b.close(); console.log('done');
})().catch(e => { console.log('FAIL', e.message.slice(0, 500)); process.exit(1); });
