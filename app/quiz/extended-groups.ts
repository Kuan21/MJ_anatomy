/** 頭、頸（以及頭頸題庫）的「延伸範圍」分組：延伸的結構（預設範圍以外）依類型與位置分成五組，每個結構只屬一組；各組可以個別打開，預設全關（預設題目不變）。
 * 分組由結構名稱與系統自動判斷，不改結構名稱。判斷規則在下方 RULES，由 scripts/test-extended-groups.mjs 檢查。 */
export type ExtGroupId = 'bone' | 'oral' | 'nasal' | 'spine' | 'other';
export interface ExtGroupDef {id: ExtGroupId; label: string; english: string; note: string}
export const EXT_GROUPS: readonly ExtGroupDef[] = [
  {id: 'bone', label: '骨性結構', english: 'Bony structures', note: '顱骨組成骨、縫與骨點、骨面標誌、下頜骨各部、舌骨大小角'},
  {id: 'oral', label: '口腔', english: 'Oral cavity', note: '牙齒、牙齦、舌、唇、副腮腺、口腔相關韌帶'},
  {id: 'nasal', label: '鼻腔', english: 'Nasal cavity', note: '鼻軟骨（大翼、鼻外側、鼻中隔軟骨）、鼻咽、鼻部肌肉'},
  {id: 'spine', label: '脊柱與頸後', english: 'Spine and back of the neck', note: '頸椎、椎間盤、頸脊神經與後支、枕下神經、枕下肌群與枕下三角、頸後深層肌'},
  {id: 'other', label: '其他', english: 'Other', note: '不屬以上各組的延伸結構（眼球、淚道、喉的韌帶、咽的細部等）'},
];
export const EXT_GROUP_IDS: readonly ExtGroupId[] = EXT_GROUPS.map(g => g.id);
/** The regions whose 「延伸範圍」 is cut into groups (the head and neck banks); every other region keeps the single switch. */
export const GROUPED_REGIONS: readonly string[] = ['head', 'neck', 'head-neck'];
export const isGroupedRegion = (region: string | undefined): boolean => !!region && GROUPED_REGIONS.includes(region);
export const isExtGroup = (x: unknown): x is ExtGroupId => typeof x === 'string' && (EXT_GROUP_IDS as readonly string[]).includes(x);

const plain = (name: string) => name.toLowerCase().replace(/\b(left|right)\b/g, '').replace(/\s+/g, ' ').trim();
/** Ordered: the first rule that matches decides (so the more specific rules come first). */
const RULES: readonly [ExtGroupId, RegExp][] = [
  // spine and the back of the neck
  ['spine', /groove for (the )?vertebral artery|vertebral artery groove|sulcus (for|of) (the )?vertebral artery|cervical vertebra|intervertebral disk|\batlas\b|\baxis\b|spinal nerve|dorsal ramus|suboccipital|greater occipital|third occipital|obliquus capitis|rectus capitis posterior|semispinalis|splenius|spinalis|longissimus|rotator|intertransversari|interspinales|levator scapulae|nuchal origin|trapezius/],
  // oral cavity
  ['oral', /tooth|teeth|gingiva|tongue|\blip\b|accessory parotid|pterygomandibular raphe|sphenomandibular ligament|stylomandibular ligament|\bfrenulum|uvula|palate|\boral\b/],
  // nasal cavity
  ['nasal', /nasal cartilage|alar cartilage|septal (nasal )?cartilage|nasopharynx|nasalis|depressor septi nasi|alaeque nasi|nasal septum|nares|\bnostril/],
];
/** The group of an extended structure: by its name and system; a structure no rule claims is in 「其他」. */
export function extGroupOf(name: string, system?: string): ExtGroupId {
  const n = plain(name);
  for (const [group, re] of RULES) if (re.test(n)) return group;
  // bony structures: every skeletal structure the rules above did not give to the spine, the mouth or the nose (skull bones, sutures and bony points, surface marks, the parts of the mandible, the hyoid horns)
  if (system === 'skeletal') return 'bone';
  return 'other';
}
/** Is the structure's group switched on? */
export const groupOn = (s: {name: string; system?: string}, groups: readonly string[] | undefined): boolean => !!groups?.length && groups.includes(extGroupOf(s.name, s.system));
/** The groups kept in a saved setting: only known ids, once each, in the order of EXT_GROUPS. */
export const cleanGroups = (v: unknown): ExtGroupId[] => Array.isArray(v) ? EXT_GROUP_IDS.filter(id => v.includes(id)) : [];
