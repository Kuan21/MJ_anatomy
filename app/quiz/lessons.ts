import overrides from '../data/quiz-lessons/overrides.json';
import {QUIZ_CATEGORIES, QUIZ_REGIONS, categoryOf, inLessons, type QuizSide, type QuizCatalogue, type QuizCategory, type QuizRegionId, type QuizSectionDef, type QuizSettings, type QuizStructure} from './catalogue';
import {namingPool} from './level2';
export {seededShuffle} from './seeded';
import {cleanKey, type AnswerLanguage} from './naming';
import {seededRandom} from './seeded';
import {LESSON_GROUPS, groupIndexOf, type LessonGroupDef} from './lesson-groups';
import {LESSON_GROUPS_V1} from './lesson-groups-v1';

/** Level 2 (學習關卡): the question bank of the region is cut into small lessons. The cut is generated from the catalogue, so a new region or category needs data only.
 * One lesson is one category, ordered from the top of the body downwards (proximal to distal in the limbs), about `target` structures each; the human-readable
 * overrides live in app/data/quiz-lessons/overrides.json (how to edit: docs/quiz-lessons.md). */
export interface LessonOverrides {
  target?: number;
  /** `<region>/<category>-<number>` -> lesson name. */
  names?: Record<string, {en: string; zh: string}>;
  /** `<region>/<category>` -> structure names (without left/right) placed first, in that order. */
  pin?: Record<string, string[]>;
}
export interface Lesson {
  /** Stable inside one scope (region, section, side, scope): `<category>-<number>`. */
  key: string;
  category: QuizCategory;
  number: number;
  /** One representative structure per item (the structure on the lesson's side when there is one): the lesson's content, its size and its progress are counted in items. */
  ids: string[];
  /** The items of the lesson: a left–right pair is ONE item (both ids), everything else is an item of its own. A round asks one side of a pair, drawn again every round (see pickSides). */
  items: LessonItem[];
  en: string;
  zh: string;
  /** Only in the chapter map (按章節, app/quiz/chapters.ts): the chapter this lesson belongs to and which part of it this is (a chapter of more than MAX_SIZE structures is cut into parts). */
  chapter?: LessonChapter;
  /** Only in the map by group (app/quiz/lesson-groups.ts): this lesson is a group of what no other group claims (named 「其他…」); it is never joined to another lesson, so no lesson of another name holds it. */
  other?: true;
}
export interface LessonChapter {id: string; index: number; en: string; zh: string; part: number; parts: number}
/** A left–right pair is one item of a lesson: `key` is the name without left and right (and the sex of the pelvic copies), `ids` holds the sides that exist. */
export interface LessonItem {key: string; id: string; ids: string[]}
/** The key two structures share when they are the left and the right one of a pair; a structure that is not sided (or whose side is part of its name) is its own key. */
export const pairKeyOf = (s: Pick<QuizStructure, 'id' | 'name' | 'side' | 'sex'>) => s.side === 'left' || s.side === 'right' ? `${cleanKey(s.name)}|${s.sex ?? ''}` : s.id;
/** Group a pool into items. The representative is the member on `side` when there is one. */
export function itemsOf(pool: QuizStructure[], side: QuizSide | 'both' = 'right'): {item: LessonItem; rep: QuizStructure}[] {
  const groups = new Map<string, QuizStructure[]>();
  for (const s of pool) {const k = `${categoryOf(s)}|${pairKeyOf(s)}`; groups.set(k, [...(groups.get(k) ?? []), s]);}
  return [...groups.values()].map(members => {
    const rep = members.find(m => m.side === side) ?? [...members].sort((a, b) => (a.side === 'right' ? -1 : b.side === 'right' ? 1 : 0))[0];
    return {rep, item: {key: pairKeyOf(rep), id: rep.id, ids: [rep.id, ...members.filter(m => m !== rep).map(m => m.id)]}};
  });
}
/** The structures a round asks: one side of every pair, drawn by the seed (the same seed gives the same sides; a new round or a retest uses another seed). */
export function pickSides(items: LessonItem[], seed: string): string[] {
  return items.map(item => item.ids.length < 2 ? item.id : item.ids[Math.floor(seededRandom(`${seed}|${item.key}`)() * item.ids.length)]);
}
export const DEFAULT_TARGET = 8;
/** A category with fewer structures than MIN_SIZE stays one small lesson; every other lesson holds between MIN_SIZE and MAX_SIZE structures. */
export const MIN_SIZE = 4, MAX_SIZE = 12;

const centre = (s: QuizStructure, axis: number) => (s.bounds[0][axis] + s.bounds[1][axis]) / 2;
/** From the top of the body downwards (y is height), then by name and id so that the order never depends on the file order. */
export function byPosition(a: QuizStructure, b: QuizStructure): number {
  return Math.round(centre(b, 1) * 1000) - Math.round(centre(a, 1) * 1000) || cleanKey(a.name).localeCompare(cleanKey(b.name), 'en') || a.name.localeCompare(b.name, 'en') || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
}
/** n structures into k nearly equal lessons (sizes differ by at most one, larger first). */
export function chunkSizes(n: number, target: number): number[] {
  if (n <= 0) return [];
  const k = Math.max(1, Math.round(n / Math.max(1, target))), base = Math.floor(n / k), extra = n % k;
  return Array.from({length: k}, (_, i) => base + (i < extra ? 1 : 0));
}
/** The scope a set of lessons belongs to: lessons are cut over every category of the chosen section, side and scope, so the category filter never renumbers them. */
export const scopeKeyOf = (settings: Pick<QuizSettings, 'section' | 'side' | 'scope' | 'extended'> & {extendedGroups?: readonly string[]}) => `${settings.side}|${settings.section}|${settings.scope ?? 'all'}${settings.extended ? '|ext' : ''}${settings.extendedGroups?.length ? `|g:${[...settings.extendedGroups].sort().join('+')}` : ''}`;

/** The region section a structure belongs to: of its own sections, the narrowest one whose height range contains the structure's centre. */
function sectionOf(defs: QuizSectionDef[], s: QuizStructure): QuizSectionDef | null {
  const own = defs.filter(d => d.id !== 'all' && s.sections.includes(d.id));
  if (!own.length) return null;
  const y = centre(s, 1), inside = own.filter(d => y >= d.range[0] && y <= d.range[1]);
  return [...(inside.length ? inside : own)].sort((a, b) => (a.range[1] - a.range[0]) - (b.range[1] - b.range[0]) || (a.id < b.id ? -1 : 1))[0];
}
/**
 * What a lesson is about, as the section most of its structures lie in ("Thigh"), or the two main sections in the order of the region ("Thigh + Leg", 「大腿＋小腿」; 「等」 when more are in it).
 * It never says "first – last": that wording named the same content 「A～B」 in one lesson and 「B～A」 in the next and did not tell what the lesson teaches.
 */
function rangeLabel(catalogue: QuizCatalogue, members: QuizStructure[]): {en: string; zh: string} | null {
  const defs = QUIZ_REGIONS[(catalogue.region ?? 'lower-limb') as QuizRegionId]?.sections ?? [];
  const counts = new Map<string, {def: QuizSectionDef; count: number}>();
  for (const m of members) {const def = sectionOf(defs, m); if (def) {const c = counts.get(def.id); if (c) c.count++; else counts.set(def.id, {def, count: 1});}}
  const ranked = [...counts.values()].sort((a, b) => b.count - a.count || defs.indexOf(a.def) - defs.indexOf(b.def));
  if (!ranked.length) return null;
  const total = ranked.reduce((n, c) => n + c.count, 0), top = ranked[0];
  if (ranked.length === 1 || top.count / total >= .6) return {en: top.def.english, zh: top.def.label};
  // the two main sections in the order of the region, joined like the other joined lessons (「A＋B」); 「等」 when more sections are in it
  const main = ranked.slice(0, 2).map(c => c.def).sort((a, b) => defs.indexOf(a) - defs.indexOf(b)), more = ranked.length > 2;
  return {en: `${main.map(d => d.english).join(' + ')}${more ? ' and more' : ''}`, zh: `${main.map(d => d.label).join('＋')}${more ? '等' : ''}`};
}

/** The lessons of one category of a region with a table of groups: the structures go to the first group whose test matches their plain name (the last group takes the rest); a group with fewer than MIN_SIZE structures joins
 * the next one (named 「A＋B」; the last one joins the one before); a group of more than MAX_SIZE structures is cut into nearly equal parts (「名稱・1/2」). Every structure is in exactly one lesson; the order is the table's. */
export function groupedLessons(category: QuizCategory, defs: readonly LessonGroupDef[] | undefined, reps: QuizStructure[], repOf: Map<string, {item: LessonItem; rep: QuizStructure}>, legacy = false): Lesson[] {
  if (!defs?.length || !reps.length) return [];
  const slots = defs.map(def => ({ids: [def.id], zh: [def.zh], en: [def.en], members: [] as QuizStructure[], other: !legacy && (!!def.rest || !!def.alone)}));
  for (const s of reps) {
    slots[groupIndexOf(defs, cleanKey(s.name))].members.push(s);
  }
  let rows = slots.filter(r => r.members.length);
  // small groups join the next one, the last small one joins the one before
  for (let i = 0; i < rows.length;) {
    const row = rows[i];
    if (row.members.length >= MIN_SIZE || rows.length === 1 || row.other) {i++; continue;}
    // a small group joins its neighbour, but never the group of 「其他…」 (that one keeps its own name and its own lesson); `legacy` is the first cut (#792): the next group, else the one before, and then it stops
    const next = rows[i + 1], before = rows[i - 1], first = legacy ? i + 1 < rows.length : !!next && !next.other;
    const into = legacy ? (first ? next : before) : first ? next : before && !before.other ? before : undefined;
    if (!into) {i++; continue;}
    if (first) {into.ids.unshift(...row.ids); into.zh.unshift(...row.zh); into.en.unshift(...row.en); into.members.unshift(...row.members);}
    else {into.ids.push(...row.ids); into.zh.push(...row.zh); into.en.push(...row.en); into.members.push(...row.members);}
    rows = rows.filter(r => r !== row);
    if (legacy && !first) break;
  }
  const lessons: Lesson[] = []; let number = 0;
  for (const row of rows) {
    const members = [...row.members].sort(byPosition), id = row.ids.join('+'), zh = row.zh.join('＋'), en = row.en.join(' + ');
    let from = 0;
    const sizes = members.length > MAX_SIZE ? chunkSizes(members.length, DEFAULT_TARGET) : [members.length];
    sizes.forEach((size, i) => {
      const part = members.slice(from, from + size); from += size; number++;
      const tag = sizes.length > 1 ? `${i + 1}/${sizes.length}` : '';
      lessons.push({key: `${category}-${id}${tag ? `-${i + 1}` : ''}`, category, number, ids: part.map(s => s.id), items: part.map(s => repOf.get(s.id)!.item), en: tag ? `${en} ${tag}` : en, zh: tag ? `${zh}・${tag}` : zh, ...(row.other ? {other: true as const} : {})});
    });
  }
  return lessons;
}

/** Across the kinds: lessons of fewer than MIN_SIZE structures next to each other (a kind with one ligament, the three joints, the single vein) are joined into one lesson, named 「A＋B」, as long as it holds at most MAX_SIZE. */
export function joinSmallLessons(lessons: Lesson[], legacy = false): Lesson[] {
  const out: Lesson[] = [];
  for (const l of lessons) {
    const last = out[out.length - 1];
    if (last && (legacy || (!last.other && !l.other)) && last.items.length < MIN_SIZE && l.items.length < MIN_SIZE && last.items.length + l.items.length <= MAX_SIZE)
      out[out.length - 1] = {...last, key: `${last.key}+${l.key}`, ids: [...last.ids, ...l.ids], items: [...last.items, ...l.items], zh: `${last.zh}＋${l.zh}`, en: `${last.en} + ${l.en}`};
    else out.push(l);
  }
  return out.map((l, i) => ({...l, number: i + 1}));
}

/** The regions whose by-type lessons are cut by the region's own sections (ZD-01/02/03): a lesson holds one section only, named 「類別・區域」 (with 1/2 when a section needs more than one lesson), and the lessons of a kind
 * follow the order of the sections (the limbs from the root to the end of the limb). Two small neighbouring sections of one kind are joined as 「A＋B」 (no more than MAX_SIZE together); a structure with no section goes to 「其他」 at the end. */
export const SECTIONED_REGIONS: readonly QuizRegionId[] = ['lower-limb', 'upper-limb', 'thorax', 'back', 'abdomen', 'pelvis'];
export const hasSectionLessons = (region: QuizRegionId | string | undefined) => SECTIONED_REGIONS.includes(region as QuizRegionId);
interface LessonPart {id: string; zh: string; en: string}
/** Where the region's own sections do not describe the kind: the bones and joints of the back are named by the part of the spine (the muscle layers are for the muscles), and the vessels of the abdomen by the vessel they come from (the single
 * section 「腹部血管」 would only give numbered lessons). `section` limits the cut to one section; without it the cut replaces the sections. A structure that fits no part goes to the last row 「其他」. */
interface Refinement {section?: string; parts: LessonPart[]; of: (name: string) => LessonPart | null}
const SPINE: LessonPart[] = [{id: 'cervical', zh: '枕骨與頸椎', en: 'Occipital bone and cervical spine'}, {id: 'thoracic', zh: '胸椎', en: 'Thoracic spine'}, {id: 'lumbar', zh: '腰椎', en: 'Lumbar spine'}, {id: 'sacrum', zh: '薦骨與尾骨', en: 'Sacrum and coccyx'}];
const SPINE_LIGAMENTS: LessonPart = {id: 'ligaments', zh: '脊柱韌帶', en: 'Spinal ligaments'}, SCAPULA: LessonPart = {id: 'scapula', zh: '肩胛骨', en: 'Scapula'};
const spinePart = (name: string): LessonPart | null => {
  const n = name.toLowerCase();
  if (/longitudinal ligament|ligament(?:um|a) flav|interspinous|supraspinous|nuchal|ligament(?:um|a) nuch/.test(n)) return SPINE_LIGAMENTS;
  if (/\bscapula/.test(n)) return SCAPULA;
  if (/\b(sacr|coccy)|sacral|sacrum|coccyx/.test(n)) return SPINE[3];
  if (/cervical|\batlas\b|\baxis\b|atlanto|occipit/.test(n)) return SPINE[0];
  if (/thoracic|costovertebral|costotransverse|\brib\b/.test(n)) return SPINE[1];
  if (/lumbar|lumbo/.test(n)) return SPINE[2];
  return null;
};
// The abdominal vessels, by the vessel they come from. The arrows of the rules: the inferior pancreaticoduodenal arteries belong to the superior mesenteric artery (so they are tested before 「pancreatic」), the hyphen in gastro-epiploic is allowed,
// and the vessels that do not come from the aorta or go to the vena cava (the branches of the femoral, inferior epigastric and internal iliac arteries, the cremasteric vein, the pampiniform plexus) have a lesson of their own.
const ABD_ARTERIES: LessonPart[] = [{id: 'celiac', zh: '腹腔幹與分支', en: 'Celiac trunk and branches'}, {id: 'sma', zh: '上腸繫膜動脈與分支', en: 'Superior mesenteric artery and branches'}, {id: 'imaa', zh: '下腸繫膜動脈與分支', en: 'Inferior mesenteric artery and branches'}, {id: 'renal', zh: '腎、腎上腺與生殖腺的動脈', en: 'Renal, suprarenal and gonadal arteries'}, {id: 'aorta', zh: '腹主動脈與其他分支', en: 'Abdominal aorta and other branches'}, {id: 'wall', zh: '腹壁與髂動脈的分支', en: 'Branches of the abdominal wall and iliac arteries'}];
const abdominalArtery = (name: string): LessonPart | null => {
  const n = name.toLowerCase();
  if (/inferior pancreaticoduodenal|superior mesenteric|jejunal|ileal|ileocolic|middle colic|right colic|cecal|caecal|appendicular/.test(n)) return ABD_ARTERIES[1];
  if (/inferior mesenteric|sigmoid|left colic|superior rectal/.test(n)) return ABD_ARTERIES[2];
  if (/renal|suprarenal|adrenal|testicular|ovarian|gonadal/.test(n)) return ABD_ARTERIES[3];
  if (/circumflex iliac|cremasteric|iliolumbar|epigastric/.test(n)) return ABD_ARTERIES[5];
  if (/celiac|hepatic|splenic|\bgastric|gastroduodenal|gastro-?omental|gastro-?epiploic|epiploic|cystic|supraduodenal|pancreatic|pancreaticoduodenal/.test(n)) return ABD_ARTERIES[0];
  return ABD_ARTERIES[4];
};
const ABD_VEINS: LessonPart[] = [{id: 'portal', zh: '肝門靜脈系統', en: 'Hepatic portal system'}, {id: 'ivc', zh: '下腔靜脈與屬支', en: 'Inferior vena cava and its tributaries'}, {id: 'wall', zh: '腹壁、腹股溝與精索的靜脈', en: 'Veins of the abdominal wall, groin and spermatic cord'}];
const abdominalVein = (name: string): LessonPart | null => {
  const n = name.toLowerCase();
  if (/circumflex iliac|cremasteric|pampiniform|epigastric/.test(n)) return ABD_VEINS[2];
  return /portal|splenic|mesenteric|gastric|gastro|epiploic|cystic|pancreatic|colic|ileal|ileocolic|jejunal|sigmoid|superior rectal|appendicular|cecal|caecal|duoden/.test(n) ? ABD_VEINS[0] : ABD_VEINS[1];
};
function refinementOf(region: string, category: QuizCategory): Refinement | null {
  if (region === 'back' && category === 'bone') return {parts: [...SPINE, SCAPULA], of: spinePart};
  if (region === 'back' && category === 'joint') return {parts: [...SPINE, SPINE_LIGAMENTS], of: spinePart};
  if (region === 'abdomen' && category === 'artery') return {section: 'vessels', parts: ABD_ARTERIES, of: abdominalArtery};
  if (region === 'abdomen' && category === 'vein') return {section: 'vessels', parts: ABD_VEINS, of: abdominalVein};
  return null;
}
export function sectionLessons(catalogue: QuizCatalogue, category: {id: QuizCategory; label: string; english: string}, reps: QuizStructure[], repOf: Map<string, {item: LessonItem; rep: QuizStructure}>): Lesson[] {
  const region = catalogue.region ?? 'lower-limb', defs = (QUIZ_REGIONS[region as QuizRegionId]?.sections ?? []).filter(d => d.id !== 'all'), ref = refinementOf(region, category.id);
  type Row = {ids: string[]; zh: string[]; en: string[]; members: QuizStructure[]};
  const make = (id: string, zh: string, en: string): Row => ({ids: [id], zh: [zh], en: [en], members: []});
  const rows: Row[] = [], byKey = new Map<string, Row>(), rest = make('other', '其他', 'Other');
  const rowOf = (id: string, zh: string, en: string) => {let r = byKey.get(id); if (!r) {r = make(id, zh, en); byKey.set(id, r); rows.push(r);} return r;};
  // the rows in the order of the sections (root to end), or of the parts of the refinement
  if (ref && !ref.section) for (const part of ref.parts) rowOf(part.id, part.zh, part.en);
  else for (const d of defs) if (ref && d.id === ref.section) for (const part of ref.parts) rowOf(`${d.id}/${part.id}`, part.zh, part.en); else rowOf(d.id, d.label, d.english);
  for (const r of reps) {
    const d = sectionOf(defs, r);
    if (ref && !ref.section) {const part = ref.of(r.name); (part && byKey.get(part.id) || rest).members.push(r);}
    else if (d && ref && d.id === ref.section) {const part = ref.of(r.name) ?? ref.parts[ref.parts.length - 1]; (byKey.get(`${d.id}/${part.id}`) ?? rest).members.push(r);}
    else (d ? byKey.get(d.id)! : rest).members.push(r);
  }
  const list = [...rows, rest].filter(r => r.members.length);
  // two small neighbours (fewer than MIN_SIZE each) become one lesson, named 「A＋B」; never more than two names in one lesson
  for (let i = 0; i + 1 < list.length;) {
    const a = list[i], b = list[i + 1];
    // lessons cut by a refinement (the parts of the spine, the abdominal vessels) are never joined: a small part stays its own lesson rather than sharing it with an unrelated one
    if (!ref && a.ids.length === 1 && b.ids.length === 1 && a.members.length < MIN_SIZE && b.members.length < MIN_SIZE && a.members.length + b.members.length <= MAX_SIZE && b.ids[0] !== 'other') {
      a.ids.push(...b.ids); a.zh.push(...b.zh); a.en.push(...b.en); a.members.push(...b.members); list.splice(i + 1, 1);
    } else i++;
  }
  const out: Lesson[] = [];
  for (const row of list) {
    const members = [...row.members].sort(byPosition), id = row.ids.join('+').replace(/\//g, '-'), zh = `${category.label}・${row.zh.join('＋')}`, en = `${category.english} · ${row.en.join(' + ')}`;
    const sizes = members.length > MAX_SIZE ? chunkSizes(members.length, DEFAULT_TARGET) : [members.length];
    let from = 0;
    sizes.forEach((size, i) => {
      const part = members.slice(from, from + size); from += size;
      const tag = sizes.length > 1 ? `${i + 1}/${sizes.length}` : '';
      out.push({key: `${category.id}-s-${id}${tag ? `-${i + 1}` : ''}`, category: category.id, number: 0, ids: part.map(x => x.id), items: part.map(x => repOf.get(x.id)!.item), en: tag ? `${en} ${tag}` : en, zh: tag ? `${zh}・${tag}` : zh});
    });
  }
  return out;
}

/** Every structure that can be asked (the same bank as levels 1 and 3) is in exactly one lesson. `settings.categories` only chooses which lessons are listed. */
export function buildLessons(catalogue: QuizCatalogue, settings: QuizSettings, rules: LessonOverrides = overrides as LessonOverrides, options: {merge?: boolean; /** the learn region: a region with a table of groups (app/quiz/lesson-groups.ts) is cut by group, not by position */ region?: QuizRegionId; /** the cut of the groups as it first shipped (lesson-groups-v1.ts, the first rules): only to carry old progress over (migrateGroupsV2Once) */ legacy?: boolean; /** the region's own sections cut the by-type lessons (SECTIONED_REGIONS) */ sections?: boolean} = {}): Lesson[] {
  const merge = options.merge !== false, legacy = options.legacy === true, groups = options.region ? (legacy ? LESSON_GROUPS_V1[options.region as 'head' | 'neck'] : LESSON_GROUPS[options.region]) : undefined;
  const region = catalogue.region ?? 'lower-limb', target = rules.target ?? DEFAULT_TARGET;
  const all = QUIZ_CATEGORIES.map(c => c.id);
  // the structures whose availability leaves the lessons out (e.g. the decussation of the superior cerebellar peduncles, level 3 only) are in no lesson
  // both sides are in the pool; a left–right pair becomes one item (`merge`), so a lesson counts pairs and never asks the two sides one after the other
  const pool = namingPool(catalogue, {...settings, side: merge ? 'both' : settings.side, categories: all}).filter(inLessons);
  const shown = settings.categories ?? all;
  const lessons: Lesson[] = [];
  for (const category of QUIZ_CATEGORIES) {
    const grouped = itemsOf(pool.filter(s => categoryOf(s) === category.id), settings.side), repOf = new Map(grouped.map(g => [g.rep.id, g]));
    if (options.sections && !groups && merge) {lessons.push(...sectionLessons(catalogue, category, grouped.map(g => g.rep), repOf)); continue;}
    if (groups && merge) {lessons.push(...groupedLessons(category.id, groups[category.id], grouped.map(g => g.rep).sort(byPosition), repOf, legacy)); continue;}
    const members = (merge ? grouped.map(g => g.rep) : pool.filter(s => categoryOf(s) === category.id)).sort(byPosition);
    const pinned = (rules.pin?.[`${region}/${category.id}`] ?? []).map(cleanKey);
    if (pinned.length) members.sort((a, b) => {
      const ia = pinned.indexOf(cleanKey(a.name)), ib = pinned.indexOf(cleanKey(b.name));
      return (ia < 0 ? 1e6 : ia) - (ib < 0 ? 1e6 : ib);
    });
    let from = 0;
    const parts = chunkSizes(members.length, target).map(size => {const part = members.slice(from, from + size); from += size; return part;}), sections = parts.map(part => rangeLabel(catalogue, part));
    // lessons about the same section are told apart by their place in the row ("額葉（2/3）"), never by a bare number only
    const sameZh = new Map<string, number[]>(); sections.forEach((sec, i) => {if (sec) sameZh.set(sec.zh, [...(sameZh.get(sec.zh) ?? []), i]);});
    const tag = (sec: {en: string; zh: string} | null, i: number) => {const group = sec ? sameZh.get(sec.zh)! : []; return sec && group.length > 1 ? {en: `${sec.en} (${group.indexOf(i) + 1}/${group.length})`, zh: `${sec.zh}（${group.indexOf(i) + 1}/${group.length}）`} : sec;};
    parts.forEach((part, i) => {
      const number = i + 1, key = `${category.id}-${number}`, named = rules.names?.[`${region}/${key}`], section = tag(sections[i], i);
      lessons.push({key, category: category.id, number, ids: part.map(s => s.id), items: part.map(s => merge ? repOf.get(s.id)!.item : {key: s.id, id: s.id, ids: [s.id]}),
        en: named?.en ?? `${category.english} ${number}${section ? ` · ${section.en}` : ''}`, zh: named?.zh ?? `${category.label} ${number}${section ? `・${section.zh}` : ''}`});
    });
  }
  if (options.sections && !groups && merge) return lessons.filter(l => shown.includes(l.category)).map((l, i) => ({...l, number: i + 1}));
  return (groups && merge ? joinSmallLessons(lessons.filter(l => shown.includes(l.category)), legacy) : lessons.filter(l => shown.includes(l.category)));
}

/** Card fields that can serve as a location line, best first. A structure without any of them gets no location line (nothing is invented). */
export const LOCATION_FIELDS = ['位置', '起點', '來源', '主要標誌', '走向與通道', '走向'];
export interface Hint {letters: string; chinese?: string; location?: {label: string; text: string}}
const MAX_LOCATION = 46;
/** Round 2 hint: first letters of the English name, the Chinese name, and a location line from the existing card fields. For a Chinese-only answer the Chinese name is cut to its first character. */
export function hintFor(structure: Pick<QuizStructure, 'name' | 'chinese'>, fields: {label: string; zh?: string; en?: string}[], language: AnswerLanguage = 'any'): Hint {
  const letters = structure.name.trim().split(/\s+/).map(w => `${w[0]}…`).join(' ');
  const chinese = structure.chinese ? (language === 'zh' ? `${structure.chinese[0]}…（共 ${structure.chinese.length} 字）` : structure.chinese) : undefined;
  const names = [structure.name, structure.chinese ?? '', cleanKey(structure.name)].filter(Boolean).map(n => n.toLowerCase());
  let location: Hint['location'];
  for (const label of LOCATION_FIELDS) {
    const raw = fields.find(f => f.label === label)?.zh?.trim();
    if (!raw) continue;
    const first = raw.split(/[。；;\n]/)[0].trim();
    const text = first.length > MAX_LOCATION ? `${first.slice(0, MAX_LOCATION)}…` : first;
    // a line that spells out the name would give the answer away
    if (!text || names.some(n => text.toLowerCase().includes(n))) continue;
    location = {label, text}; break;
  }
  return {letters, chinese, location};
}
