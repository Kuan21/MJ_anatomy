// Screenshots of the neck veins and nerves of scripts/paokao-structures/neck-schematic.mjs in a production build served by vite preview (software GL), the skeleton,
// nervous system, arteries and veins shown (muscles hidden). Tag "before": the same camera with nothing picked on a build without them; any other tag picks each.
// usage: [BASE=/MJ_anatomy/] [ONLY=key,key] node scripts/browser/neck-shots.cjs <port> <outDir> <tag> <desktop|ipad|phone>
const {chromium, devices} = require('playwright'); const fs = require('fs');
const [port = '5820', out = '/tmp/landmark-shots', tag = 'after', vp = 'desktop'] = process.argv.slice(2); fs.mkdirSync(out, {recursive: true});
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  const ctx = vp === 'ipad' ? await b.newContext({...devices['iPad Pro 11 landscape'], deviceScaleFactor: 1}) : vp === 'phone' ? await b.newContext({...devices['iPhone 13'], deviceScaleFactor: 1}) : await b.newContext({viewport: {width: 1440, height: 900}});
  const p = await ctx.newPage(); p.setDefaultTimeout(240000);
  const errors = []; p.on('pageerror', e => errors.push(e.message.slice(0, 200)));
  await p.goto(`http://127.0.0.1:${port}${process.env.BASE || '/'}?mjview=1`); await p.waitForSelector('.region-bar', {timeout: 240000});
  await p.waitForFunction(() => document.querySelector('[data-testid=load-bar]')?.getAttribute('aria-valuenow') === '100' || !document.querySelector('[data-testid=load-bar]'), null, {timeout: 3600000, polling: 2000});
  await sleep(8000);
  const shot = async n => { await sleep(3000); await p.screenshot({path: `${out}/${tag}-${vp}-${n}.png`}); console.log('shot', n); };
  const look = async (t, d, r) => { await p.evaluate(([t, d, r]) => window.__mjView.look(t, d, r), [t, d, r]); await sleep(2500); };
  const title = async () => (await p.locator('.detail-sheet .structure-title').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const openPanel = async () => { const panel = p.locator('.system-list').first(); if (!(await panel.isVisible().catch(() => false))) { const btn = p.locator('button[aria-label="開啟系統面板"]'); if (await btn.count()) { await btn.click(); await sleep(1500); } } };
  const closePanel = async () => { const c = p.locator('.close-systems').first(); if (await c.isVisible().catch(() => false)) { await c.click(); await sleep(1200); } };
  const onlySkeleton = async (vessels = true) => {
    await openPanel();
    for (const row of await p.locator('.system-row').all()) {
      const sw = row.locator('[data-slot=switch]').first(); if (!(await sw.count())) continue;
      const want = (vessels ? /Skeleton|骨骼|Nervous|神經|Arter|動脈|Vein|靜脈/ : /Skeleton|骨骼|Nervous|神經/).test(await row.innerText()), on = (await sw.getAttribute('aria-checked')) === 'true';
      if (want !== on) { await sw.click(); await sleep(600); }
    }
    await closePanel();
  };
  const pickSex = async sex => { await openPanel(); const organs = p.locator('.organ-expand'); if ((await organs.getAttribute('aria-expanded')) !== 'true') await organs.click(); await sleep(600);
    const arrow = p.locator('button.row-arrow[aria-label*="eproductive"]').first(); if ((await arrow.getAttribute('aria-expanded')) !== 'true') await arrow.click(); await sleep(600);
    await p.locator('.organ-sub[aria-label="生殖系統性別"] button', {hasText: new RegExp('^' + (sex === 'male' ? '男' : '女') + '$')}).click(); await sleep(3000); await closePanel(); };
  const search = async name => {
    if (!await p.locator('.search-panel input').count()) await p.locator('.top-actions button', {hasText: /Find a structure/}).first().click();
    await p.waitForSelector('.search-panel input'); await p.fill('.search-panel input', name); await p.waitForSelector('.anatomy-search-results [role=option]'); await sleep(1200);
    await p.locator('.anatomy-search-results [role=option]').first().click(); await sleep(2500);
    console.log('picked', name, '->', await title());
  };
  const SIDE = [1, 0.05, 0.35], FRONT = [0.25, 0, 1], OBL = [0.8, 0, 0.6];
  const TARGETS = [
    ['external-jugular', 'Left external jugular vein', [0.05, 1.48, 0], SIDE, 0.38], ['anterior-jugular', 'Left anterior jugular vein', [0.015, 1.46, 0.03], FRONT, 0.36],
    ['ansa-cervicalis', 'Left ansa cervicalis', [0.03, 1.49, 0.01], OBL, 0.3], ['ansa-close', 'Left ansa cervicalis', [0.03, 1.466, 0.02], [0.35, 0.1, 1], 0.16], ['superior-root', 'Left superior root of ansa cervicalis', [0.03, 1.49, 0.01], OBL, 0.3],
    ['inferior-root', 'Left inferior root of ansa cervicalis', [0.03, 1.49, 0.01], OBL, 0.3], ['superior-laryngeal', 'Left superior laryngeal nerve', [0.025, 1.51, 0], OBL, 0.28],
    ['internal-branch', 'Left internal branch of superior laryngeal nerve', [0.025, 1.5, 0], OBL, 0.28], ['external-branch', 'Left external branch of superior laryngeal nerve', [0.025, 1.49, 0], OBL, 0.28],
  ];
  const FOCUS = new Set();
  const only = (process.env.ONLY || '').split(',').filter(Boolean), want = k => !only.length || only.includes(k);
  // the veins with the vessels shown; the nerves with the skeleton and nervous system only, so the great vessels in front do not hide them
  const VEINS = new Set(['external-jugular', 'anterior-jugular']); let shown = null;
  for (const [key, name, c, d, r] of TARGETS) { if (!want(key)) continue; try {
    if (shown !== VEINS.has(key)) { shown = VEINS.has(key); await onlySkeleton(shown); }
    if (tag !== 'before') await search(name); else await p.mouse.move(5, 5);
    await look(c, d, r);
    // small nerves behind the great vessels (and every target on a phone): let the viewer frame the picked structure (Focus)
    if ((vp === 'phone' || FOCUS.has(key)) && tag !== 'before') { const f = p.locator('.detail-sheet button', {hasText: /Focus/}).first(); if (await f.isVisible().catch(() => false)) { await f.click(); await sleep(4000); } }
    await shot(key);
    if (tag !== 'before') { const clr = p.locator('.detail-sheet button', {hasText: /Clear/}).first(); if (await clr.isVisible().catch(() => false)) { await clr.click(); await sleep(800); } }
  } catch (e) { console.log('target failed', key, e.message.slice(0, 200)); if (p.isClosed()) break; } }
  console.log('page errors:', errors.length); errors.slice(0, 5).forEach(e => console.log(' ', e));
  await b.close(); console.log('done');
})().catch(e => { console.log('FAIL', e.message.slice(0, 400)); process.exit(1); });
