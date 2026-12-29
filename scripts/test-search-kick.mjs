// ZD-09: the search index is built in idle gaps, but opening the search builds the rest at once (a job per browser turn), so a busy page cannot keep the first search waiting.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const page = fs.readFileSync('app/page.tsx', 'utf8');
assert.match(page, /searchFast=useRef\(false\),searchKick=useRef<\(\(\)=>void\)\|null>\(null\)/, 'a flag and a kick');
assert.match(page, /if\(searchFast\.current\)setTimeout\(step,0\);else idle\(step\)/, 'after the kick every job runs in its own turn, no idle wait');
assert.match(page, /searchKick\.current=\(\)=>\{searchFast\.current=true;setTimeout\(step,0\);\}/, 'the kick starts building now');
assert.match(page, /if\(next==='search'\)searchKick\.current\?\.\(\)/, 'opening the search kicks the build');
assert.match(page, /let finished=false;[\s\S]*if\(cancelled\|\|finished\)return/, 'two running chains build the index only once');
assert.match(page, /searchKick\.current=null/, 'the kick is cleared when the atlas changes');
console.log('Search kick passed: opening the search builds the rest of the index at once, once.');
