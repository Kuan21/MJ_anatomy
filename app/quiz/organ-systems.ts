import type {QuizRegionDef} from './catalogue';

/**
 * The organ regions of the 學習 entrance, grouped by body system (使用者 2027-01-02: 22 張器官卡片按系統分組). Every organ region belongs to exactly one group; a region added to
 * the data that is not listed here lands in the last group 「其他器官」 by itself (test-learn-organ-groups).
 */
export interface OrganSystem {id: string; zh: string; en: string; icon: 'nervous' | 'circulation' | 'digestive' | 'urinary' | 'reproductive' | 'wall' | 'other'; regions: string[]}
export const ORGAN_SYSTEMS: OrganSystem[] = [
  {id: 'nervous', zh: '神經與感覺', en: 'Nervous system and senses', icon: 'nervous', regions: ['brain', 'eye', 'ear']},
  {id: 'circulation', zh: '循環、淋巴與呼吸', en: 'Circulation, lymph and breathing', icon: 'circulation', regions: ['heart', 'lung', 'diaphragm', 'abdominal-lymph']},
  {id: 'digestive', zh: '消化', en: 'Digestive system', icon: 'digestive', regions: ['esophagus', 'stomach', 'duodenum-pancreas-spleen', 'liver-gallbladder', 'intestines']},
  {id: 'urinary', zh: '泌尿與內分泌', en: 'Urinary system and endocrine', icon: 'urinary', regions: ['kidney', 'adrenal', 'bladder']},
  {id: 'reproductive', zh: '生殖', en: 'Reproductive system', icon: 'reproductive', regions: ['uterus', 'prostate', 'testis']},
  {id: 'wall', zh: '腹壁與腹膜', en: 'Abdominal wall and peritoneum', icon: 'wall', regions: ['abdominal-wall', 'inguinal', 'peritoneum', 'abdominal-regions']},
];
/** The organ regions in groups (the listed order inside a group); regions nobody listed come last in 「其他器官」. Empty groups are left out. */
export function organGroups<R extends Pick<QuizRegionDef, 'id'>>(regions: R[]): {system: OrganSystem; regions: R[]}[] {
  const byId = new Map(regions.map(r => [r.id as string, r])), listed = new Set(ORGAN_SYSTEMS.flatMap(s => s.regions));
  const groups = ORGAN_SYSTEMS.map(system => ({system, regions: system.regions.map(id => byId.get(id)).filter((r): r is R => !!r)}));
  const rest = regions.filter(r => !listed.has(r.id));
  if (rest.length) groups.push({system: {id: 'other', zh: '其他器官', en: 'Other organs', icon: 'other', regions: rest.map(r => r.id)}, regions: rest});
  return groups.filter(g => g.regions.length);
}
