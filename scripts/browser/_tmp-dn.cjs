const {chromium} = require('playwright'); const fs=require('fs');
const [port='8803', out='/tmp/claude-0/shots/dn'] = process.argv.slice(2); fs.mkdirSync(out,{recursive:true});
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const ctx = await b.newContext({viewport:{width:1440,height:900}}); const p = await ctx.newPage(); p.setDefaultTimeout(240000);
  await p.goto(`http://127.0.0.1:${port}/MJ_anatomy/?mjview=1`); await p.waitForSelector('.region-bar');
  await p.waitForFunction(() => document.querySelector('[data-testid=load-bar]')?.getAttribute('aria-valuenow')==='100' || !document.querySelector('[data-testid=load-bar]'), null, {timeout:3600000, polling:2000});
  await sleep(8000);
  const openPanel = async () => { const panel = p.locator('.system-list').first(); if (!(await panel.isVisible().catch(()=>false))) { const btn = p.locator('button[aria-label="開啟系統面板"]'); if (await btn.count()) { await btn.click(); await sleep(1500); } } };
  const closePanel = async () => { const c = p.locator('.close-systems').first(); if (await c.isVisible().catch(()=>false)) { await c.click(); await sleep(1200); } };
  const SYS = new RegExp(process.env.SYS);
  await openPanel();
  for (const row of await p.locator('.system-row').all()) { const sw = row.locator('[data-slot=switch]').first(); if (!(await sw.count())) continue; const text = await row.innerText(), want = SYS.test(text), on = (await sw.getAttribute('aria-checked'))==='true'; if (want !== on) { await sw.click(); await sleep(500); } }
  { const organs = p.locator('.organ-expand'); if ((await organs.getAttribute('aria-expanded')) !== 'true') await organs.click(); await sleep(600);
    const arrow = p.locator('button.row-arrow[aria-label*="eproductive"]').first(); if ((await arrow.getAttribute('aria-expanded')) !== 'true') await arrow.click(); await sleep(600);
    await p.locator('.organ-sub[aria-label="生殖系統性別"] button', {hasText: /^女$/}).click(); await sleep(3000); }
  await closePanel();
  const look = async (t, d, r) => { await p.evaluate(([t,d,r]) => window.__mjView.look(t,d,r), [t,d,r]); await sleep(2500); };
  const shot = async n => { await sleep(2500); await p.screenshot({path: `${out}/${n}.png`}); console.log('shot', n); };
  const search = async name => {
    if (!await p.locator('.search-panel input').count()) await p.locator('.top-actions button', {hasText: /Find a structure/}).first().click();
    await p.waitForSelector('.search-panel input'); await p.fill('.search-panel input', name); await p.waitForSelector('.anatomy-search-results [role=option]'); await sleep(1200);
    await p.locator('.anatomy-search-results [role=option]').first().click(); await sleep(2500);
    console.log('picked', name, '->', (await p.locator('.detail-sheet .structure-title').first().innerText().catch(()=>'')).replace(/\s+/g,' '));
  };
  if (process.env.REGION) { await p.locator('.region-bar button', {hasText: process.env.REGION}).first().click(); await sleep(4000); }
  for (const [name, list] of JSON.parse(process.env.VIEWS)) {
    await search(name);
    for (const [key, c, d, r, iso] of list) {
      const btn = p.locator('.detail-sheet .detail-actions button', {hasText: /Isolate|Unisolate/}).first();
      const isoOn = /Unisolate/.test(await btn.innerText().catch(()=>''));
      if (!!iso !== isoOn) { await btn.click(); await sleep(1500); }
      await look(c, d, r); await shot(key);
    }
    const btn = p.locator('.detail-sheet .detail-actions button', {hasText: /Unisolate/}).first(); if (await btn.count()) { await btn.click(); await sleep(800); }
    const clr = p.locator('.detail-sheet button', {hasText: /Clear/}).first(); if (await clr.isVisible().catch(()=>false)) { await clr.click(); await sleep(800); }
  }
  await b.close(); console.log('done');
})().catch(e => { console.log('FAIL', e.message.slice(0, 300)); process.exit(1); });
