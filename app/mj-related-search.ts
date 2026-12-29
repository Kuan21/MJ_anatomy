import data from './mj-related-search.json';
import type {SearchEntry} from './mj-search';

/**
 * Related search: a few names people look for that the site does not model as a structure of their own. Searching one of them shows the
 * closest structures the site does have, with a one-line explanation. This is only a search aid: it is not an alias, it is never shown on a
 * structure card, and the Quiz and the synonym tables do not read it.
 */
export interface RelatedEntry{en:string;zh:string;more?:string[];targets:{id:string;name:string}[];reasonZh:string;reasonEn:string}
/** A structure the site has no model of yet (docs/headneck-missing-models.md): searching its name says so instead of listing structures that only share a word with it. */
export interface UnmodeledEntry{en:string;zh:string;more?:string[]}
export const RELATED_ENTRIES=(data as {entries:RelatedEntry[]}).entries;
export const UNMODELED_ENTRIES=(data as {unmodeled:UnmodeledEntry[]}).unmodeled;
export const UNMODELED_NOTE_ZH='站上還沒有這個結構的模型';
export const UNMODELED_NOTE_EN='This structure is not modeled on the site yet';
export const RELATED_NOTE_ZH='站上沒有這個結構本身，以下是最接近的結構';
export const RELATED_NOTE_EN='This structure is not modeled on the site; the closest structure is shown below';

/** Case, spaces, hyphens and anything in brackets do not matter: "Prevertebral (preaortic) ganglia" is the name "Prevertebral ganglia". */
const fold=(s:string)=>s.toLowerCase().replace(/[(（][^)）]*[)）]/g,'').replace(/[\s\-–]+/g,'');
type Side='left'|'right';
/** A query that starts with Left / Right / 左 / 右 names one side of a structure; the name without the side is what the data lists. */
function splitSide(query:string):{side?:Side;name:string}{
 const q=query.trim(),m=/^(left|right)\s+(.+)$/i.exec(q)??/^([左右])\s*(.+)$/.exec(q);
 return m?{side:/^(left|左)$/i.test(m[1])?'left':'right',name:m[2]}:{name:q};
}
const sideOf=(e:SearchEntry):Side|undefined=>{
 const en=e.english.trim().toLowerCase(),zh=(e.chinese??'').trim();
 return /^left\b/.test(en)||zh.startsWith('左')?'left':/^right\b/.test(en)||zh.startsWith('右')?'right':undefined;
};
const find=<T extends {en:string;zh:string;more?:string[]}>(list:T[],name:string)=>{
 const q=fold(name);
 return q?list.find(e=>[e.en,e.zh,...(e.more??[])].some(t=>fold(t)===q)):undefined;
};
/** The related entry a query names exactly (case, spaces, hyphens and bracketed words do not matter), or undefined. A leading side word is dropped when the whole query is not a name itself. */
export function relatedFor(query:string):RelatedEntry|undefined{
 return find(RELATED_ENTRIES,query)??find(RELATED_ENTRIES,splitSide(query).name);
}
/** The structure without a model that a query names exactly (same matching as a related entry), or undefined. */
export function unmodeledFor(query:string):UnmodeledEntry|undefined{
 return find(UNMODELED_ENTRIES,query)??find(UNMODELED_ENTRIES,splitSide(query).name);
}
/** The closest structures of a related query, taken from the search index in the order the data lists them. */
export function relatedResults(index:SearchEntry[],query:string):{related:RelatedEntry;entries:SearchEntry[]}|undefined{
 const related=relatedFor(query);
 if(!related)return undefined;
 const byId=new Map(index.map(e=>[e.concept.id,e]));
 // "Right gonadal vein" lists only the right-hand structures (those with no side stay); a name that is itself listed in full is not split
 const side=find(RELATED_ENTRIES,query)?undefined:splitSide(query).side;
 const entries=related.targets.map(t=>byId.get(t.id)).filter((e):e is SearchEntry=>!!e&&(!side||!sideOf(e)||sideOf(e)===side));
 return entries.length?{related,entries}:undefined;
}

/** Shown only beside the results of a related search, on structures the brain model files under the cerebellum. */
export const CEREBELLAR_TAG_ZH='小腦結構';
export const CEREBELLAR_TAG_EN='Cerebellar structure';
export const isCerebellar=(e:SearchEntry)=>e.group==='cerebellum';
/**
 * The rows of a related search: the closest structures first, then the ordinary matches, and the cerebellar matches last (the name
 * is shared with a cerebellar structure, e.g. the uvula of the vermis, but it is not what the person meant, so it stays reachable below).
 */
export function relatedRows(related:SearchEntry[],items:SearchEntry[],limit:number):SearchEntry[]{
 const ids=new Set(related.map(e=>e.concept.id)),rest=items.filter(e=>!ids.has(e.concept.id));
 return [...related,...rest.filter(e=>!isCerebellar(e)),...rest.filter(isCerebellar)].slice(0,limit);
}
