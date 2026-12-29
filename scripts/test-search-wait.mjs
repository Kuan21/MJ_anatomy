// A structure picked from the search before the model has loaded: the panel closes, so the note that the pick waits for the model sits outside the panel (and goes away when the model is there and the structure is selected).
import assert from 'node:assert/strict';
import fs from 'node:fs';
const page = fs.readFileSync('app/page.tsx', 'utf8'), panel = fs.readFileSync('app/search-panel.tsx', 'utf8'), css = fs.readFileSync('app/globals.css', 'utf8');
assert.ok(!panel.includes('waitingFor'), 'the note is not inside the panel (it closes when a result is picked)');
const note = page.slice(page.indexOf('className="search-wait-note glass"'), page.indexOf('</div>}', page.indexOf('className="search-wait-note glass"')));
assert.ok(page.includes('{waitingFor&&<div className="search-wait-note glass" role="status"') && note.includes('模型還在載入，載入完成後會自動選取「{waitingFor}」'), 'the note says what is waited for');
assert.ok(page.indexOf('search-wait-note') > page.indexOf("panel==='search'&&<SearchPanel"), 'it is drawn beside the panel, not in it');
assert.match(page, /if\(atlas&&pendingPick\.current\)\{const c=pendingPick\.current;pendingPick\.current=null;setWaitingFor\(''\);chooseRef\.current\(c\);\}/, 'when the model is there the structure is selected and the note is cleared');
assert.match(css, /\.search-wait-note\{position:fixed;top:/, 'it sits at the top of the screen');
console.log('Search wait note passed: outside the panel, cleared when the structure is selected.');
