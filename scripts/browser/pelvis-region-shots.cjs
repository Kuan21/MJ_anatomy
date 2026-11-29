// Screenshots of the regions coloured on the bony pelvis and the abdominal-wall landmarks (scripts/paokao-structures/pelvis-regions.mjs) in a production build served by
// vite preview (software GL), only the skeleton shown. Tag "before": the same camera with nothing picked (the marks do not exist yet); any other tag picks each mark from the search.
// usage: [BASE=/MJ_anatomy/] [ONLY=key,key] node scripts/browser/pelvis-region-shots.cjs <port> <outDir> <tag> <desktop|ipad|phone>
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
      const want = /Skeleton|骨骼/.test(await row.innerText()), on = (await sw.getAttribute('aria-checked')) === 'true';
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
  const FRONT = [0, 0.25, 1], TOP = [0, 1, 0.35], INSIDE_L = [-1, 0.45, 0.25], LAT_L = [1, -0.1, 0.35], BELOW = [0, -1, 0.35], BACK = [0, 0.15, -1], C = [0, 0.93, -0.03];
  const TARGETS = [
    ['brim', 'Pelvic brim', C, TOP, 0.75], ['brim-above', 'Pelvic brim', [0, 0.95, -0.03], [0, 1, 0.25], 0.6], ['greater-pelvis', 'Greater pelvis', C, FRONT, 0.8], ['lesser-pelvis', 'Lesser pelvis', C, TOP, 0.75],
    ['obturator-foramen', 'Left obturator foramen', [0.06, 0.88, 0.01], [0.6, -0.3, 1], 0.35], ['acetabulum', 'Left acetabulum', [0.08, 0.9, -0.02], LAT_L, 0.45],
    ['pubic-arch', 'Pubic arch', [0, 0.86, 0.01], BELOW, 0.55], ['sacro-iliac-joint', 'Left sacro-iliac joint', [0.04, 0.96, -0.07], INSIDE_L, 0.5],
    ['greater-sciatic-notch', 'Left greater sciatic notch', [0.06, 0.93, -0.08], [0.8, 0.15, -1], 0.35], ['anterior-sacral-foramina', 'Anterior sacral foramina', [0, 0.94, -0.06], FRONT, 0.45],
    ['superior-pubic-ramus', 'Left superior pubic ramus', [0.04, 0.89, 0.02], [0.5, 0.3, 1], 0.45], ['ASIS', 'Left anterior superior iliac spine', [0.11, 0.97, 0.02], [0.5, 0.2, 1], 0.5],
  ];
  const ABDOMEN = [['costal-margin', 'Left costal margin', [0.05, 1.21, 0.1], [0.2, -0.2, 1], 0.6], ['costal-margin-right', 'Right costal margin', [-0.05, 1.21, 0.1], [-0.2, -0.2, 1], 0.6], ['jugular-notch', 'Jugular notch', [0, 1.39, 0.06], [0, 0.4, 1], 0.35]];
  const only = (process.env.ONLY || '').split(',').filter(Boolean), want = k => !only.length || only.includes(k);
  const run = async (list, sexTag) => { for (const [key, name, c, d, r] of list) { if (!want(key)) continue; try {
    if (tag !== 'before') await search(name); else { await p.mouse.move(5, 5); }
    await look(c, d, r);
    // on a phone the card covers the lower half of the screen: let the viewer frame the picked mark (Focus)
    if (vp === 'phone' && tag !== 'before') { const f = p.locator('.detail-sheet button', {hasText: /Focus/}).first(); if (await f.isVisible().catch(() => false)) { await f.click(); await sleep(4000); } }
    await shot(`${sexTag}-${key}`);
    if (tag !== 'before') { const clr = p.locator('.detail-sheet button', {hasText: /Clear/}).first(); if (await clr.isVisible().catch(() => false)) { await clr.click(); await sleep(800); } }
  } catch (e) { console.log('target failed', key, e.message.slice(0, 200)); if (p.isClosed()) return; } } };
  await onlySkeleton();
  await run(TARGETS, 'male'); await run(ABDOMEN, 'both');
  if (TARGETS.some(t => want(t[0]))) { await pickSex('female'); await onlySkeleton(); await run(TARGETS, 'female'); }
  // Hip flexion at its limit (120°, left leg): the marks on the pelvis stay with it (the fixed base), a mark on a leg bone (tibial tuberosity) goes with its bone.
  if (tag !== 'before' && want('hip')) try {
    await pickSex('male'); await onlySkeleton();
    const ws = p.locator('.joint-workspace'); if ((await ws.getAttribute('open')) === null) await ws.locator('summary span').first().click();
    await p.locator('.motion-enable-toggle input').check({timeout: 20000}); await sleep(1500);
    await p.locator('.motion-region-picker button', {hasText: /^下肢$/}).first().click(); await sleep(2500);
    const left = p.locator('.mj-motion-sides button', {hasText: /Left/}).first(); if (await left.count()) { await left.click(); await sleep(2500); }
    const hip = async v => { await p.evaluate(v => { const el = [...document.querySelectorAll('input[aria-label$=" angle"]')].find(e => /髖屈曲/.test(e.getAttribute('aria-label'))); if (!el) throw new Error('no hip slider'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(el, String(v)); el.dispatchEvent(new Event('input', {bubbles: true})); el.dispatchEvent(new Event('change', {bubbles: true})); }, v); await sleep(8000); };
    await hip(120);
    const SIDE = [1, 0.1, 0.25];
    await search('Left acetabulum'); await look([0.08, 0.9, 0], SIDE, 0.9); await shot('hip120-left-acetabulum');
    // the flexed leg has left its rest position: let the viewer frame the picked bone (Focus) instead of a fixed camera
    await search('Left tibial tuberosity'); { const f = p.locator('.detail-sheet button', {hasText: /Focus/}).first(); if (await f.isVisible().catch(() => false)) { await f.click(); await sleep(4000); } } await shot('hip120-left-tibial-tuberosity');
  } catch (e) { console.log('target failed hip', e.message.slice(0, 200)); }
  console.log('page errors:', errors.length); errors.slice(0, 5).forEach(e => console.log(' ', e));
  await b.close(); console.log('done');
})().catch(e => { console.log('FAIL', e.message.slice(0, 400)); process.exit(1); });
