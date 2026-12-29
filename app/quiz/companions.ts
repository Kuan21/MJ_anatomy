import type {QuizCatalogue, QuizStructure} from './catalogue';
import {coreKey} from './trunk-core';

/** 「伴行結構」: the structures that run together, in one sheath, canal or bundle, or side by side along the same stretch (the artery with its veins and the nerve of the same name or region). An answer card lists the others of its group that this
 * region's model has, so the learner sees what goes with what. Only well-established companions are listed (plain anatomy: the common sheaths, canals and neurovascular bundles); a name that the model of the region does not have is simply not shown.
 * `where` says in plain words where they run together. Names are plain names (lower case, left and right taken out). */
export interface CompanionGroup {id: string; where: string; names: readonly string[]; /** the question banks (regions) in which the group is not shown (the brain bank draws the intracranial part of the internal carotid artery and the vagus nerve, which are not in the carotid sheath) */ notIn?: readonly string[]}
export const COMPANION_GROUPS: readonly CompanionGroup[] = [
  // head and neck
  {id: 'carotid-sheath', where: '同在頸動脈鞘內：總頸動脈與頸內動脈在內側，內頸靜脈在外側，迷走神經在兩者後方之間', names: ['common carotid artery', 'internal carotid artery', 'internal jugular vein', 'vagus nerve (x)'], notIn: ['brain']},
  {id: 'supra-orbital', where: '同由眶上切跡或孔通過', names: ['supra-orbital artery', 'supra-orbital vein', 'supra-orbital nerve']},
  {id: 'supratrochlear', where: '同在眶內上方出眶，到前額（動脈與神經；滑車上靜脈走前額表面，不在其中）', names: ['supratrochlear artery', 'supratrochlear nerve']},
  {id: 'infra-orbital', where: '同由眶下溝、眶下管與眶下孔通過', names: ['infra-orbital artery', 'infra-orbital nerve']},
  {id: 'greater-palatine', where: '同在大顎管內下行到硬顎', names: ['greater palatine artery', 'greater palatine nerve']},
  {id: 'superficial-temporal', where: '同走在耳前，向上到頭皮', names: ['superficial temporal artery', 'superficial temporal vein', 'auriculotemporal nerve']},
  {id: 'optic-canal', where: '同由視神經管進入眼眶', names: ['ophthalmic artery', 'optic nerve (ii)']},
  {id: 'superior-laryngeal', where: '同穿過甲狀舌骨膜進入喉', names: ['superior laryngeal artery', 'internal branch of superior laryngeal nerve']},
  // upper limb
  {id: 'axillary-sheath', where: '同在腋鞘內：腋鞘由頸部深筋膜向下延伸，包住腋動脈與臂神經叢的外側束、內側束與後束；腋靜脈在鞘的內側，通常不在鞘內', names: ['axillary artery', 'lateral cord of brachial plexus', 'medial cord of brachial plexus', 'posterior cord of brachial plexus']},
  {id: 'brachial-bundle', where: '同在上臂內側的肱二頭肌內側溝', names: ['brachial artery', 'medial brachial vein', 'lateral brachial vein', 'median nerve']},
  {id: 'radial-groove', where: '同在橈神經溝內繞過肱骨', names: ['deep brachial artery', 'radial nerve']},
  {id: 'quadrangular-space', where: '同穿過四邊孔', names: ['posterior circumflex humeral artery', 'axillary nerve']},
  {id: 'forearm-radial', where: '同在前臂橈側', names: ['radial artery', 'radial vein', 'superficial branch of radial nerve']},
  {id: 'forearm-ulnar', where: '同在前臂尺側', names: ['ulnar artery', 'ulnar vein', 'ulnar nerve']},
  {id: 'elbow-ulnar', where: '同在上臂內側下段與肘後內側', names: ['superior ulnar collateral artery', 'ulnar nerve']},
  {id: 'anterior-interosseous', where: '同沿前臂骨間膜前面下行', names: ['anterior interosseous artery', 'anterior interosseous nerve of forearm']},
  {id: 'posterior-interosseous', where: '同在前臂後側深層', names: ['posterior interosseous artery', 'posterior interosseous nerve of forearm']},
  {id: 'thoracodorsal', where: '同沿闊背肌內面下行', names: ['thoracodorsal artery', 'thoracodorsal nerve']},
  // thorax and abdomen
  {id: 'intercostal', where: '同在肋間隙，肋骨下緣的肋溝內（由上而下：靜脈、動脈、神經）', names: ['posterior intercostal veins', 'posterior intercostal arteries', 'intercostal nerves']},
  {id: 'subcostal', where: '同沿第十二肋下緣', names: ['subcostal artery', 'subcostal vein', 'subcostal nerve']},
  {id: 'spermatic-cord', where: '同在精索內', names: ['testicular artery', 'cremasteric artery', 'pampiniform venous plexus', 'genital branch of genitofemoral nerve', 'ductus deferens']},
  {id: 'portal-triad', where: '同在肝十二指腸韌帶內（由前向後：膽管在右前、肝動脈在左前、門靜脈在後方）', names: ['bile duct (common bile duct)', 'hepatic artery proper', 'portal vein']},
  {id: 'renal-hilum', where: '同在腎門：由前向後依序是腎靜脈、腎動脈、腎盂（腎盂向下接輸尿管）', names: ['renal vein', 'renal artery', 'ureter']},
  // pelvis and perineum
  {id: 'pudendal-canal', where: '同在陰部管內', names: ['internal pudendal artery', 'internal pudendal vein', 'pudendal nerve']},
  {id: 'obturator-canal', where: '同由閉孔管穿過', names: ['obturator vein', 'obturator nerve']},
  {id: 'superior-gluteal', where: '同由梨狀肌上孔出骨盆', names: ['superior gluteal artery', 'superior gluteal vein', 'superior gluteal nerve']},
  {id: 'inferior-gluteal', where: '同由梨狀肌下孔出骨盆', names: ['inferior gluteal artery', 'inferior gluteal vein', 'inferior gluteal nerve', 'sciatic nerve']},
  {id: 'dorsal-penis', where: '同沿陰莖背面', names: ['dorsal artery of penis', 'deep dorsal vein of penis', 'dorsal nerve of penis']},
  // lower limb
  {id: 'femoral-triangle', where: '同在股三角內（由外而內：神經、動脈、靜脈）', names: ['femoral nerve', 'femoral artery', 'femoral vein']},
  {id: 'popliteal', where: '同在膕窩（由淺到深：脛神經、膕靜脈、膕動脈）', names: ['tibial nerve', 'popliteal vein', 'popliteal artery']},
  {id: 'posterior-tibial', where: '同在小腿後側，經內踝後方', names: ['posterior tibial artery', 'posterior tibial vein', 'tibial nerve']},
  {id: 'anterior-tibial', where: '同在小腿前側，沿骨間膜前面', names: ['anterior tibial artery', 'anterior tibial vein', 'deep fibular nerve']},
];

/** Order of the members: arteries, then veins, then nerves (and what else runs with them), the same in every group. A group whose members lie in a fixed order says so in `where` (「由…依序」「由外而內」「由前向後」) and lists them in that order. */
/** The key two spellings of one name share: plain name without hyphens ("supra-orbital" and "supraorbital" are one word). */
export const companionKey = (name: string) => coreKey(name).replace(/-/g, '');
const GROUP_KEYS = COMPANION_GROUPS.map(g => ({g, keys: new Set(g.names.map(companionKey))}));
/** The plain name of a structure as shown: side words taken out (the Chinese keeps no 左／右 in front). */
const plainEnglish = (name: string) => {const t = name.replace(/\b(left|right)\b\s*/gi, '').replace(/\s+/g, ' ').trim(); return t.charAt(0).toUpperCase() + t.slice(1);};
export interface CompanionRow {id: string; where: string; items: {english: string; chinese?: string; key: string}[]}
/** The groups the structure is in, each with the other members that this catalogue has (a member the model does not have is left out; a group with nothing left is not listed). */
export function companionsOf(catalogue: Pick<QuizCatalogue, 'structures'> & {region?: string}, structure: Pick<QuizStructure, 'name'>): CompanionRow[] {
  const own = companionKey(structure.name), rows: CompanionRow[] = [];
  const have = new Map<string, QuizStructure>();
  for (const s of catalogue.structures) {const k = companionKey(s.name); if (!have.has(k)) have.set(k, s);}
  for (const {g, keys} of GROUP_KEYS) {
    if (!keys.has(own) || (catalogue.region && g.notIn?.includes(catalogue.region))) continue;
    const items = g.names.map(companionKey).filter(k => k !== own && have.has(k)).map(k => {const s = have.get(k)!; return {key: k, english: plainEnglish(s.name), chinese: s.chinese?.replace(/^[左右]/, '')};});
    if (items.length) rows.push({id: g.id, where: g.where, items});
  }
  return rows;
}
