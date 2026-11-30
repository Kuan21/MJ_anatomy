import type {Part} from './anatomy';
import {matchesSex} from './mj-sex';

/**
 * A mark coloured on a bone or organ surface (kind 'landmark' or 'region') can be made of several parts with one name and concept: one patch per bone it spans
 * (the pelvic brim on the sacrum and both hip bones, the costal margin on the 7th cartilage and the ends of ribs 8 to 10), and a male and a female set for the
 * pelvic bones. Picking any of them selects all the parts of that mark shown in the current sex mode, the picked one first. Null for any other part.
 */
export function markUnit(id:string,parts:ReadonlyMap<string,Part>,sex:'male'|'female'|undefined):string[]|null{
 const p=parts.get(id);
 if(!p||(p.kind!=='landmark'&&p.kind!=='region'))return null;
 // the picked part first when it is shown in this mode (a search result may name the male patch while the female set is shown)
 const ids=matchesSex(p,sex)?[id]:[];
 for(const q of parts.values())if(q.id!==id&&q.conceptId===p.conceptId&&(q.kind==='landmark'||q.kind==='region')&&matchesSex(q,sex))ids.push(q.id);
 return ids.length?ids:[id];
}
