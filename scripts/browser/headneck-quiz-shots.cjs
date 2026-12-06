// Screenshots of the head-and-neck Quiz (頭 and 頸, arteries only): the setup page with its count, then a level 1 question whose answer is a structure of the course-summary
// package and its answer card. usage: node headneck-quiz-shots.cjs <port> <outDir> <tag> <desktop|ipad> [before]   (production build served under /MJ_anatomy/, software GL)
const {chromium, devices} = require('playwright');
const fs = require('fs');
const [port = '5701', out = '/tmp/hnquiz', tag = 'after', dev = 'desktop', before] = process.argv.slice(2);
fs.mkdirSync(out, {recursive: true});
const base = `http://localhost:${port}/MJ_anatomy/`;
(async () => {
  const cat = await (await fetch(base + 'models/quiz-head-neck.json')).json();
  const added = new Set(cat.structures.filter(s => s.source === 'Model package').map(s => s.name.toLowerCase()));
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  const ctx = await b.newContext(dev === 'ipad' ? {...devices['iPad Pro 11'], deviceScaleFactor: 1} : {viewport: {width: 1400, height: 900}});
  const p = await ctx.newPage(); p.setDefaultTimeout(240000); p.on('pageerror', e => console.log('PAGEERR', e.message));
  for (const [part, label, want] of [['head', 'Head', /maxillary|temporal|facial|occipital|auricular/], ['neck', 'Neck', /superior thyroid|lingual|ascending pharyngeal|facial artery$/]]) {
    let target = '';
    for (let attempt = 0; attempt < 8; attempt++) {
      await p.goto(base + '#/quiz'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3000);   // no remembered setup from the other part
      await p.getByText(label, {exact: true}).first().click();
      await p.locator('button', {hasText: '全部取消'}).first().click();
      await p.locator('button', {hasText: 'Arteries'}).first().click();
      await p.waitForTimeout(800);
      if (attempt === 0) {
        const count = await p.locator('text=/此範圍共/').first().innerText().catch(() => '');
        console.log(tag, dev, label, 'arteries:', count.replace(/\n/g, ' '));
        await p.locator('text=/此範圍共/').first().scrollIntoViewIfNeeded();
        await p.screenshot({path: `${out}/${tag}-${dev}-${part}-1-setup.png`});
      }
      await p.locator('button', {hasText: '開始測驗'}).click();
      await p.waitForSelector('h1.quiz-target');
      target = (await p.locator('h1.quiz-target').innerText()).replace(/\n/g, ' / ');
      const en = target.split(' / ')[0].trim().toLowerCase();
      console.log(' target:', target, added.has(en) || added.has(('right ' + en)) || added.has('left ' + en) ? '(added)' : '');
      if (before || (want.test(en) && [...added].some(n => n.replace(/^(left|right) /, '') === en.replace(/^(left|right) /, '')))) break;
    }
    await p.waitForTimeout(50000);
    await p.screenshot({path: `${out}/${tag}-${dev}-${part}-2-question.png`});
    await p.locator('button', {hasText: /顯示答案|我不知道/}).first().click();
    await p.waitForTimeout(15000);
    await p.screenshot({path: `${out}/${tag}-${dev}-${part}-3-answer.png`});
  }
  await b.close();
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });
