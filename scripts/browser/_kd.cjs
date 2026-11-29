// Screenshots of the kidney detail mode: groups shown one by one, overview, selection, section. Takes a production build served by `vite preview`; take /tmp/claude-0/heavy.lock and /tmp/claude-0/browser.lock yourself first.
// usage: node organ-kidney-shots.cjs <port> <outDir> <label> [desktop|mobile]   (BASE_PATH=/MJ_anatomy/ when the build used --base)
const {chromium} = require('playwright'); const fs = require('fs');
const [port = '4173', out = '/tmp/organ-kidney', label = 'run', size = 'desktop'] = process.argv.slice(2);
fs.mkdirSync(out, {recursive: true});
const viewport = size === 'mobile' ? {width: 390, height: 844} : {width: 1500, height: 950};
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  const p = await b.newPage({viewport, deviceScaleFactor: 1}); p.setDefaultTimeout(240000); p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.goto(`http://127.0.0.1:${port}${process.env.BASE_PATH || '/'}#/organ/kidney`); await p.waitForSelector('.organ-views');
  await p.waitForFunction(() => !document.querySelector('.organ-progress'), null, {timeout: 240000}); await p.waitForTimeout(5000);
  const shot = async step => { await p.mouse.move(1, 1); await p.waitForTimeout(2500); await p.screenshot({path: `${out}/${label}-${size}-${step}.png`}); console.log('shot', step); };
  const click = async loc => { await loc.scrollIntoViewIfNeeded(); await loc.click(); };
  const view = async name => { await click(p.locator('.organ-views button', {hasText: name}).first()); await p.waitForTimeout(1500); };
  const preset = async zh => { await click(p.locator('.organ-segmented[aria-label="顯示分組"] button', {hasText: zh})); await p.waitForTimeout(1500); };
  await shot('1-organ');
  await preset('內部'); await shot('2-inside');
  await preset('集尿系統'); await shot('3-collecting');
  await preset('全部'); await shot('4-overview-front');
  await view('後'); await shot('5-overview-back'); await view('前');
  await p.locator('.organ-search input').fill('Left renal pelvis'); await p.waitForTimeout(1000);
  await click(p.locator('.organ-results .organ-part-row button').first()); await p.waitForTimeout(2000); await shot('6-selected-pelvis');
  await click(p.locator('.organ-actions button', {hasText: /Clear/})); await p.locator('.organ-search input').fill('');
  await p.locator('.organ-search input').fill('Left pelvi-ureteric junction'); await p.waitForTimeout(1000);
  await click(p.locator('.organ-results .organ-part-row button').first()); await p.waitForTimeout(2000); await shot('7-selected-upj');
  await click(p.locator('.organ-actions button', {hasText: /Clear/})); await p.locator('.organ-search input').fill('');
  await click(p.locator('.organ-panel .organ-segmented button', {hasText: '冠狀面'})); await p.waitForTimeout(3000); await shot('8-section');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
