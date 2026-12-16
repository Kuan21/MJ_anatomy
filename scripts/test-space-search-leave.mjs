// A special region entered from the search (laryngeal ventricle, ischioanal fossa …) must be left when another structure is chosen from the search: its labels, the whole-body fading and the
// system switches that do not apply stay otherwise. The state lives in the atlas page (spaceId); this checks the wiring of the search path in its source.
import assert from 'node:assert/strict';
import fs from 'node:fs';

const page = fs.readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8');
const leave = /const leaveSpace=\(\)=>\{setSpaceId\(null\);setSpaceItem\(null\);setSpaceRoofOn\(false\);setSpaceSurround\(false\);\};/;
assert.match(page, leave, 'leaveSpace clears the region, the picked item, the roof and the surround');
const choose = /const choose=\(c:Concept\)=>\{([^\n]*)\n/.exec(page)?.[1] ?? '';
assert.ok(choose, 'the search result handler exists');
const iLeave = choose.indexOf('leaveSpace()'), iExtra = choose.indexOf('chooseExtra(x)'), iSet = choose.indexOf('setChosen(c)'), iPick = choose.indexOf('pickSpaceRef.current(sp)');
assert.ok(iLeave > 0 && iLeave < iExtra && iLeave < iSet, 'an ordinary result or an extra (nerve, joint, vessel) leaves the region before it is chosen');
assert.ok(/if\(!sp\)leaveSpace\(\)/.test(choose) && iPick > iLeave, 'a result that belongs to a region opens that region instead of leaving');
// the region reset on changing the body region / side stays
assert.ok(/useEffect\(\(\)=>\{setSpaceId\(null\);setSpaceItem\(null\);setSpaceRoofOn\(false\);setSpaceSurround\(false\);\},\[topRegion,region,studySide\]\);/.test(page), 'the region reset on a region or side change is unchanged');
console.log('PASS: choosing another structure from the search leaves the special region (search path wired to leaveSpace)');
