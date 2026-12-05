// Screenshots of the lumbosacral plexus and the pelvic autonomic nerves (scripts/paokao-structures/lumbosacral-plexus.mjs) in a production build served by vite preview
// (software GL), the skeleton and the nervous system shown. Tag "before": the same camera with nothing picked on the build without them; any other tag picks each from the search.
// usage: [BASE=/MJ_anatomy/] [ONLY=key,key] node scripts/browser/plexus-shots.cjs <port> <outDir> <tag> <desktop|ipad|phone>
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
  const onlySkeleton = async () => {
    await openPanel();
    for (const row of await p.locator('.system-row').all()) {
      const sw = row.locator('[data-slot=switch]').first(); if (!(await sw.count())) continue;
      const want = /Skeleton|骨骼|Nervous|神經/.test(await row.innerText()), on = (await sw.getAttribute('aria-checked')) === 'true';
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
  // camera directions: front, back, left side, from below and in front (lithotomy: the perineum faces the viewer), from inside the pelvis on the left
  const ABOVE = [0.15, 0.75, 0.65], FRONT = [0, 0.15, 1], BACK = [0, 0.15, -1], SIDE_L = [1, 0.05, 0.1], LITHO = [0, -0.75, 0.65], INSIDE_L = [-1, 0.35, 0.45], OBL = [0.6, 0.15, 1];
  const TARGETS = [
    ['lumbar-plexus-front', 'Left lumbar plexus', [0.03, 1.05, -0.02], FRONT, 0.55], ['lumbar-plexus-side', 'Left lumbar plexus', [0.03, 1.05, -0.03], SIDE_L, 0.55],
    ['lumbosacral-trunk', 'Left lumbosacral trunk', [0.03, 0.98, -0.04], OBL, 0.45], ['sacral-plexus-front', 'Left sacral plexus', [0.03, 0.94, -0.06], ABOVE, 0.35],
    ['sacral-plexus-back', 'Left sacral plexus', [0.05, 0.93, -0.08], BACK, 0.5], ['superior-gluteal-nerve', 'Left superior gluteal nerve', [0.06, 0.94, -0.09], [0.45, 0.2, -1], 0.32],
    ['sympathetic-lumbar', 'Left lumbar part of sympathetic trunk', [0.02, 1.04, 0], FRONT, 0.6], ['sympathetic-sacral', 'Left sacral sympathetic trunk', [0.01, 0.93, -0.05], FRONT, 0.45],
    ['superior-hypogastric', 'Superior hypogastric plexus', [0, 0.99, 0.01], FRONT, 0.4], ['inferior-hypogastric', 'Left inferior hypogastric plexus', [0.02, 0.91, -0.04], ABOVE, 0.32], ['lithotomy', 'Left inferior hypogastric plexus', [0.01, 0.88, -0.03], LITHO, 0.4],
    ['pelvic-splanchnic', 'Left pelvic splanchnic nerves', [0.02, 0.92, -0.05], ABOVE, 0.32], ['subcostal', 'Left subcostal nerve', [0.08, 1.08, -0.02], SIDE_L, 0.6],
    ['accessory-obturator', 'Left accessory obturator nerve', [0.04, 0.96, 0], FRONT, 0.5], ['ilio-inguinal', 'Left ilio-inguinal nerve', [0.06, 1.0, 0], FRONT, 0.6],
  ];
  const FOCUS = new Set(['inferior-hypogastric', 'pelvic-splanchnic']);
  const only = (process.env.ONLY || '').split(',').filter(Boolean), want = k => !only.length || only.includes(k);
  await onlySkeleton();
  for (const [key, name, c, d, r] of TARGETS) { if (!want(key)) continue; try {
    if (tag !== 'before') await search(name); else await p.mouse.move(5, 5);
    await look(c, d, r);
    // small networks deep in the pelvis (and every target on a phone, where the card covers half the screen): let the viewer frame the picked structure (Focus)
    if ((vp === 'phone' || FOCUS.has(key)) && tag !== 'before') { const f = p.locator('.detail-sheet button', {hasText: /Focus/}).first(); if (await f.isVisible().catch(() => false)) { await f.click(); await sleep(4000); } }
    await shot(key);
    if (tag !== 'before') { const clr = p.locator('.detail-sheet button', {hasText: /Clear/}).first(); if (await clr.isVisible().catch(() => false)) { await clr.click(); await sleep(800); } }
  } catch (e) { console.log('target failed', key, e.message.slice(0, 200)); if (p.isClosed()) break; } }
  console.log('page errors:', errors.length); errors.slice(0, 5).forEach(e => console.log(' ', e));
  await b.close(); console.log('done');
})().catch(e => { console.log('FAIL', e.message.slice(0, 400)); process.exit(1); });
