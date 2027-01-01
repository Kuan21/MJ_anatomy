// Contrast of the small grey text (使用者 2027-01-02: 灰底上的淺灰小字要加深、放大，對比至少 4.5:1).
// The static part of the check: the muted text colour of the pages must reach 4.5:1 on every surface it is drawn on, and the pale greys that were found too light
// (measured with scripts/browser/contrast-audit.cjs on the built site) must not come back as a text colour. The audit script measures the real pages (every text node, its colour and the surface behind it).
import fs from 'node:fs';
import assert from 'node:assert/strict';

const lum = hex => {const h = hex.replace('#', ''), c = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2];};
export const contrast = (a, b) => {const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);};
// the surfaces the muted text sits on: the page (grey), the header and cards (white), the pill navigation, the light panels
const SURFACES = {'page grey': '#cbd2d6', white: '#ffffff', 'mode tabs': '#eef1f3', 'pale panel': '#f4f6f7'};
const quiz = fs.readFileSync('app/quiz/quiz.css', 'utf8'), globals = fs.readFileSync('app/globals.css', 'utf8');
const muted = /--quiz-muted:(#[0-9a-f]{6})/i.exec(quiz)?.[1];
assert.ok(muted, '--quiz-muted is defined');
for (const [name, bg] of Object.entries(SURFACES)) assert.ok(contrast(muted, bg) >= 4.5, `--quiz-muted ${muted} on ${name} ${bg}: ${contrast(muted, bg).toFixed(2)}:1 (needs 4.5:1)`);
// pale greys that measured below 4.5:1 on the grey page; none may be used as a text colour again
const PALE = ['#68727d', '#66727f', '#91a19a', '#73808c', '#74818d', '#67737f'];
const files = ['app/quiz/quiz.css', 'app/globals.css', 'app/workspace-layout.css', 'app/quiz/learn-map.css'].filter(f => fs.existsSync(f));
for (const f of files) {
  const text = fs.readFileSync(f, 'utf8');
  for (const pale of PALE) assert.ok(!new RegExp(`(?<![-a-z])color:${pale}\\b`, 'i').test(text), `${f}: text colour ${pale} is below 4.5:1 on the page grey; use --quiz-muted (${muted})`);
}
assert.ok(/panel-foot-actions button,\.left-workspace \.workspace-credit button\{color:#4f5a66!important\}/.test(globals), 'the small buttons of the left panel foot use the darker text');
assert.ok(/panel-foot-actions button,\.left-workspace \.workspace-credit button\{font-size:11px!important\}/.test(globals), '…and are at least 11 px');
console.log(`Contrast passed: --quiz-muted ${muted} reaches 4.5:1 on ${Object.keys(SURFACES).join(', ')}; the known pale greys are not used as text colours.`);
