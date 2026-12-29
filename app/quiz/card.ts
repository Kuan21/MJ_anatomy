import {structureProfile, paokaoCardByName, type BilingualFact} from '../mj-structure-info';
import type {SystemId} from '../anatomy';
import {CARD_EXTRAS, type CardExtra} from './card-data';
import type {QuizStructure, QuizSystem} from './catalogue';
import {SPACES, type SpaceItem} from '../mj-spaces';

export interface CardField {label: string; zh?: string; en?: string}
export interface StructureCard {
  english: string;
  chinese?: string;
  system: QuizSystem;
  fields: CardField[];
  /** Labels of fields this structure has no data for; they stay blank rather than guessed. */
  missing: string[];
}

/** Fields each kind of structure shows, in order. Existing repository data fills them; anything not documented stays empty. */
const FIELDS: Record<QuizSystem, string[]> = {
  muscular: ['起點', '止點', '作用', '神經支配', '血液供應'],
  tendon: ['起點', '走向與通道', '止點', '功能'],
  nervous: ['來源', '走向', '主要分支', '支配範圍'],
  arterial: ['來源', '走向', '主要分支', '供應範圍'],
  venous: ['來源', '走向', '主要分支', '引流範圍'],
  skeletal: ['主要標誌', '相關關節', '附著肌肉'],
  cardiac: ['說明'],
  // lung quiz: surface marks and airway; a mark's three fields come from its course-summary card (scripts/paokao-structures/lungs.mjs)
  respiratory: ['位置', '構造／毗鄰關係', '血液供應／神經'],
  // brain quiz: every field of the structure's brain information card (their labels depend on the kind of structure); see structureCard
  brain: [],
  // organ detail modes: every field of the structure's own card (location, relations, blood supply, nerve supply, function); see structureCard
  viscera: [],
  // ear quiz: the fields of the structure's own ear card (app/mj-ear-atlas.ts, packed into the catalogue)
  ear: [],
  // eye quiz: the one description of the structure's eye card (app/mj-eye-atlas.ts, packed into the catalogue)
  eye: [],
  // head-and-neck organ structures and the parts of the stomach and duodenum (eyeball, tongue, teeth, larynx cartilages…): the repository has no card text for them yet, so the card says 「尚無資料」 until a checked description is added to card-data.ts
  headorgan: ['說明'],
  // abdomen and pelvis organs, folds, ligaments and fasciae: the fields of the structure's own checked entry (card-data.ts) or of its main-site profile, in the order written; 「尚無資料」 when there is none
  trunkorgan: ['說明'],
  // joint soft tissue: the repository documents none of these yet, so the card shows 「尚無資料」 until hand-checked entries are added to card-data.ts
  joint: ['所屬關節', '附著與連結', '功能'],
  // limb spaces: location from the data card of the space, boundaries and contents from the special-region list of the layer panel (app/mj-spaces.ts)
  space: ['位置', '邊界', '內容物'],
};
/** Existing profile facts (by their Chinese label) that answer a card field. */
const FROM_PROFILE: Record<QuizSystem, Record<string, string[]>> = {
  muscular: {起點: ['起點'], 止點: ['止點'], 作用: ['作用'], 神經支配: ['神經支配'], 血液供應: ['血液供應']},
  tendon: {起點: ['起點'], 走向與通道: ['走向與通道'], 止點: ['止點'], 功能: ['功能']},
  nervous: {來源: ['神經根／來源'], 走向: ['走行／關係'], 支配範圍: ['主要功能']},
  arterial: {},
  venous: {},
  skeletal: {主要標誌: ['重要骨標誌']},
  cardiac: {},
  respiratory: {位置: ['位置'], '構造／毗鄰關係': ['構造／毗鄰關係'], '血液供應／神經': ['血液供應／神經']},
  brain: {},
  viscera: {},
  ear: {},
  eye: {},
  headorgan: {},
  trunkorgan: {},
  joint: {},
  space: {},
};

const clean = (name: string) => name.toLowerCase().replace(/\b(left|right)\b/g, '').replace(/\s+/g, ' ').trim();
const present = (fact?: BilingualFact) => fact && (fact.valueZh || fact.valueEn) ? {zh: fact.valueZh, en: fact.valueEn} : undefined;

/** A lung surface mark's card fields: its location, structure/relations and blood supply/nerves are the origin, course and supply lines of its course-summary card. */
function lungMark(name: string, label: string) {
  const card = paokaoCardByName(name);
  const line = card ? {位置: card.origin, '構造／毗鄰關係': card.course, '血液供應／神經': card.supply}[label] : undefined;
  return line ? {zh: line[1], en: line[0]} : undefined;
}

/** A limb space: its boundary, roof, floor and contents as the layer panel lists them. An item the question does not draw (the quiz has no structure for it) says so. */
function spaceCard(structure: Pick<QuizStructure, 'name' | 'chinese' | 'system' | 'space'>): StructureCard {
  const def = SPACES.find(d => d.id === structure.space?.id), notDrawn = new Set(structure.space?.notDrawn ?? []);
  const roleText = (i: SpaceItem) => {const r = i.role?.replace(/^內容物（(.*)）$/, '$1').replace(/（(.*)）/, '，$1'); return r && r !== '內容物' ? `（${r}）` : '';};
  const list = (items: SpaceItem[]) => ({zh: items.map(i => `${i.zh}${roleText(i)}${notDrawn.has(i.en) ? '（本題未畫出）' : ''}`).join('、'), en: items.map(i => i.en).join(', ')});
  const fields: CardField[] = [], missing: string[] = [];
  const where = paokaoCardByName(structure.name)?.course;
  const written = CARD_EXTRAS[structure.name.toLowerCase().replace(/^(?:left|right) /, '')]?.位置;   // a hand-checked location (card-data.ts) fills the field when the main card has none
  if (where) fields.push({label: '位置', zh: where[1], en: where[0]}); else if (written) fields.push({label: '位置', zh: written.zh, en: written.en}); else missing.push('位置');
  const walls = def ? [...def.boundaries, ...(def.roof ?? []), ...(def.floor ?? [])] : [];
  if (walls.length) fields.push({label: '邊界', ...list(walls)}); else missing.push('邊界');
  if (def?.contents.length) fields.push({label: '內容物', ...list(def.contents)}); else missing.push('內容物');
  return {english: structure.name, chinese: structure.chinese, system: 'space', fields, missing};
}

export function structureCard(structure: Pick<QuizStructure, 'name' | 'chinese' | 'system' | 'description' | 'space'> & Partial<Pick<QuizStructure, 'source' | 'cardFields' | 'cardSystem' | 'parts'>>): StructureCard {
  const system = structure.system;
  if (system === 'space') return spaceCard(structure);
  // Brain quiz: the fields come from the structure's own brain information card (public/models/brain/neuro-cards.json, packed into the catalogue); with no card the card says so.
  if (structure.source === 'Eye atlas') return {english: structure.name, chinese: structure.chinese, system, fields: (structure.cardFields ?? []).map(f => ({label: f.label, zh: f.zh, en: f.en})), missing: structure.cardFields?.length ? [] : ['說明']};
  if (structure.source === 'Ear atlas') return {english: structure.name, chinese: structure.chinese, system, fields: (structure.cardFields ?? []).map(f => ({label: f.label, zh: f.zh, en: f.en})), missing: structure.cardFields?.length ? [] : ['資料']};
  if (structure.source === 'Brain Project' || structure.source === 'Organ detail') return {english: structure.name, chinese: structure.chinese, system, fields: (structure.cardFields ?? []).map(f => ({label: f.label, zh: f.zh})), missing: structure.cardFields?.length ? [] : ['資料卡']};
  // Head-and-neck structures of the course-summary package: the fields of their own main-site card (scripts/prepare-quiz.mjs); with none, the generic fields below.
  if ((structure.source === 'Model package' || structure.parts?.length) && structure.cardFields?.length) return {english: structure.name, chinese: structure.chinese, system, fields: structure.cardFields.map(f => ({label: f.label, zh: f.zh, en: f.en})), missing: []};
  const profile = structureProfile(structure.name, (system === 'joint' ? 'connective' : system === 'headorgan' ? 'sensory' : system === 'trunkorgan' ? (structure.cardSystem ?? 'digestive') : system) as SystemId);
  // Paired structures are keyed without left/right; names where "left"/"right" belongs to the name itself (left atrium, left pulmonary artery…) are keyed in full.
  const extra: CardExtra | undefined = CARD_EXTRAS[structure.name.toLowerCase()] ?? CARD_EXTRAS[clean(structure.name)];
  const fields: CardField[] = [], missing: string[] = [];
  // A lung surface structure (impression, hilum, lobe part …) shows the fields of its own type, as on the atlas data card; fields without content are not listed.
  const lungCard = system === 'respiratory' ? paokaoCardByName(structure.name) : undefined;
  if (lungCard?.lung) return {english: structure.name, chinese: structure.chinese ?? lungCard.zh, system, fields: (lungCard.extra ?? []).map(f => ({label: f.labelZh, zh: f.zh, en: f.en})), missing: []};
  // Head-and-neck organ structures and ligaments carry their own checked fields (location, composition and relations; attachments and action); when an entry has none of the generic 說明, those fields are shown in the order written.
  // A skeletal entry that documents its position (bones of the head and neck) shows that field first.
  // joint tissue and ligaments whose checked entry uses its own labels (附著、毗鄰、作用…) show those fields in the order written
  const labels = ((system === 'headorgan' || system === 'trunkorgan') && extra && !extra['說明']) || (system === 'joint' && extra && !FIELDS.joint.some(l => extra[l])) ? Object.keys(extra!) : system === 'skeletal' && extra?.['位置'] ? ['位置', ...FIELDS[system]] : FIELDS[system];
  for (const label of labels) {
    const fromExtra = extra?.[label] ?? (system === 'respiratory' ? lungMark(structure.name, label) : undefined);
    const fact = FROM_PROFILE[system][label]?.map(l => profile.facts.find(f => f.labelZh === l)).find(Boolean);
    // Heart structures carry their own checked description (catalogue), shown as the card's 說明.
    const found = fromExtra ? {zh: fromExtra.zh, en: fromExtra.en} : label === '說明' && structure.description ? structure.description : present(fact);
    if (found) fields.push({label, ...found}); else missing.push(label);
  }
  // abdomen and pelvis organs with no checked entry of their own show the facts of their main-site profile (location, composition, relations, supply), without the region line
  if (system === 'trunkorgan' && !fields.length) {
    for (const f of profile.facts) if (f.labelZh !== '區域' && (f.valueZh || f.valueEn)) fields.push({label: f.labelZh, zh: f.valueZh, en: f.valueEn});
    if (fields.length) missing.length = 0;
  }
  return {english: structure.name, chinese: structure.chinese ?? profile.chinese, system, fields, missing};
}
