// Pudendal nerve and its terminal branches, female and male: the same angles before and after, one page load per sex and build, desktop and iPad sizes in the same page.
// Nerves and arteries are on (muscles, connective tissue and veins off), the structure of the view is selected (the search) so it stands out from the other nerves.
// usage: node scripts/browser/pudendal-nerve-shots.cjs <baseUrl> <outDir> <tag> [sex 女|男|both]
//   <baseUrl> is a production build served by vite preview (http://127.0.0.1:5800/MJ_anatomy/, software GL, light theme) or the live site (https://kuan21.github.io/MJ_anatomy/)
const {chromium} = require('playwright'), fs = require('fs');
const [baseUrl = 'http://127.0.0.1:5800/', out = '/tmp/pudendal-nerve', tag = 'after', sexArg = 'both'] = process.argv.slice(2); fs.mkdirSync(out, {recursive: true});
const sleep = ms => new Promise(r => setTimeout(r, ms));
const SIZES = [['desk', 1500, 950], ['pad', 820, 1180]];
// [name, target, direction from the target to the camera, distance, structure to select]
const END = [0.026, 0.850, -0.062], PELVIS = [0.014, 0.852, -0.030];
const VIEWS = {
  女: [
    ['front', PELVIS, [0, 0.12, 1], 0.24, 'Left posterior labial nerve'], ['below', PELVIS, [0, -1, 0.18], 0.24, 'Left posterior labial nerve'],
    ['side', PELVIS, [1, 0.05, 0], 0.26, 'Left dorsal nerve of clitoris'], ['close', END, [0.55, -0.2, 0.8], 0.10, 'Left posterior labial nerve']],
  男: [
    ['front', PELVIS, [0, 0.12, 1], 0.26, 'Left dorsal nerve of penis'], ['below', PELVIS, [0, -1, 0.18], 0.26, 'Left dorsal nerve of penis'],
    ['side', [0.012, 0.85, 0.02], [1, 0.05, 0], 0.34, 'Left dorsal nerve of penis'], ['close', END, [0.55, -0.2, 0.8], 0.10, 'Left dorsal nerve of penis'],
    ['dorsum', [0.008, 0.858, 0.05], [0.35, 0.9, 0.25], 0.17, 'Left dorsal nerve of penis']],
};
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  for (const sex of (sexArg === 'both' ? ['女', '男'] : [sexArg])) {
    const ctx = await b.newContext({viewport: {width: SIZES[0][1], height: SIZES[0][2]}, deviceScaleFactor: 1, colorScheme: 'light'}), p = await ctx.newPage(); p.setDefaultTimeout(240000);
    const errors = []; p.on('pageerror', e => errors.push('pageerror: ' + e.message.slice(0, 200)));
    await p.goto(`${baseUrl}${baseUrl.includes('?') ? '&' : '?'}mjview=1`);
    await p.waitForFunction(() => document.querySelector('[data-testid=load-bar]')?.getAttribute('aria-valuenow') === '100', null, {timeout: 3600000, polling: 2000});
    await sleep(8000);
    const organs = p.locator('.organ-expand'); if ((await organs.getAttribute('aria-expanded')) !== 'true') await organs.click(); await sleep(800);
    const arrow = p.locator('button.row-arrow[aria-label*="eproductive"]').first(); if ((await arrow.getAttribute('aria-expanded')) !== 'true') await arrow.click(); await sleep(800);
    await p.locator('.organ-sub[aria-label="生殖系統性別"] button', {hasText: new RegExp('^' + sex + '$')}).click(); await sleep(3000);
    // the page opens with every system off: switch on the bones, the arteries, the nerves and the reproductive organs of the chosen sex
    for (const name of [/Skeleton/, /Reproductive/, /Arteries/, /Nervous/]) { const bt = p.locator('.system-row', {hasText: name}).first().locator('button.system-name'); try { await bt.click({timeout: 15000}); } catch { await bt.evaluate(e => e.click()); } await sleep(2500); }
    console.log(sex, 'systems', await p.locator('.system-row.enabled').allTextContents().then(a => a.map(t => t.replace(/\s+/g, ' ').slice(0, 24)).join(' | ')));
    const pick = async name => { await p.getByRole('button', {name: '搜尋構造'}).click(); await sleep(800); await p.locator('.search-panel input[role=combobox]').first().fill(name); await sleep(1200); await p.locator('[data-slot=combobox-item]').first().click(); await sleep(3000); };
    for (const [sizeName, w, h] of SIZES) {
      await p.setViewportSize({width: w, height: h}); await sleep(4000);
      for (const [name, target, dir, dist, sel] of VIEWS[sex]) {
        try {
          await pick(tag === 'before' ? sel.replace('dorsal nerve of penis', 'dorsal artery of penis') : sel);
          // the toolbar of the selection: "連周圍顯示" shows the structure with its neighbours only (the other vessels and nerves of the body are hidden), "全部顯示" brings everything back for the next view
          await p.locator('button', {hasText: '連周圍顯示'}).first().click({timeout: 20000}); await sleep(3000);
          await p.evaluate(([t, d, r]) => window.__mjView.look(t, d, r), [target, dir, dist]); await sleep(3500);
          await p.screenshot({path: `${out}/${tag}-${sex === '女' ? 'f' : 'm'}-${sizeName}-${name}.png`, timeout: 240000}); console.log('shot', sex, sizeName, name); await p.locator('button', {hasText: '全部顯示'}).first().click(); await sleep(2500);
        } catch (e) { console.log('VIEW FAIL', sex, sizeName, name, e.message.slice(0, 200)); }
      }
    }
    fs.writeFileSync(`${out}/${tag}-${sex === '女' ? 'f' : 'm'}-errors.json`, JSON.stringify(errors)); console.log('errors', errors.length);
    await ctx.close();
  }
  await b.close(); console.log('done');
})().catch(e => { console.log('FAIL', e.message.slice(0, 500)); process.exit(1); });
