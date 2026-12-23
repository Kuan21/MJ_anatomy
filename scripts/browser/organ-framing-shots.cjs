// usage: node organ-framing-shots.cjs <port> <outDir> <tag> <organ,organ,...>   (BASE_PATH=/MJ_anatomy/)
const {chromium} = require('playwright');
const fs = require('fs');
const [port='4180', out='/tmp/organ-fr', tag='before', list='stomach,adrenal,inguinal,eye'] = process.argv.slice(2);
fs.mkdirSync(out, {recursive: true});
const sizes = {desktop: {width: 1500, height: 950}, ipad: {width: 1180, height: 820}};
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  for (const organ of list.split(',')) for (const [sz, viewport] of Object.entries(sizes)) {
    const p = await b.newPage({viewport});
    try {
      await p.goto(`http://127.0.0.1:${port}${process.env.BASE_PATH || '/'}#/organ/${organ}`);
      await p.waitForSelector(organ === 'eye' ? '.eye-views, .organ-views, canvas' : '.organ-views', {timeout: 120000});
      await p.waitForFunction(() => !document.querySelector('.organ-progress, .eye-progress'), null, {timeout: 600000});
      await p.waitForTimeout(2500);
      await p.screenshot({path: `${out}/${sz}-${organ}-${tag}.png`});
      console.log('shot', sz, organ);
    } catch (e) { console.log('FAIL', sz, organ, String(e).slice(0, 120)); }
    await p.close();
  }
  await b.close();
})();
