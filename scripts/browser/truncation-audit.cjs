// Lists the text the pages cut off with an ellipsis (使用者 2027-01-02: 英文名稱被截斷，要可換行完整顯示).
// usage: node scripts/browser/truncation-audit.cjs [baseUrl] [routes, comma separated]
const {chromium, devices} = require('playwright');
const base = process.argv[2] || 'https://kuan21.github.io/MJ_anatomy/';
const routes = (process.argv[3] || '#/quiz,#/exam,#/learn,#/zoom,#/review').split(',');
(async () => {
  const browser = await chromium.launch();
  let total = 0;
  for (const [label, options] of Object.entries({desktop: {viewport: {width: 1280, height: 800}}, ipad: {viewport: {width: 820, height: 1180}, hasTouch: true}, phone: devices['iPhone 13']})) {
    for (const route of routes) {
      const context = await browser.newContext(options), page = await context.newPage();
      await page.route('**/models/**', r => r.fulfill({status: 404, body: ''}));
      await page.goto(base + route, {waitUntil: 'domcontentloaded'}); await page.waitForTimeout(4000);
      const cut = await page.evaluate(() => [...document.querySelectorAll('body *')].filter(el => {const cs = getComputedStyle(el); return el.children.length === 0 && el.textContent.trim() && cs.display !== 'none' && el.scrollWidth > el.clientWidth + 1 && (cs.textOverflow === 'ellipsis' || cs.overflow === 'hidden');}).map(el => el.textContent.trim().slice(0, 40)));
      if (cut.length) console.log(`${label} ${route}: ${cut.length} cut off → ${[...new Set(cut)].slice(0, 10).join(' | ')}`);
      total += cut.length;
      await context.close();
    }
  }
  console.log(`cut-off texts: ${total}`);
  await browser.close();
})();
