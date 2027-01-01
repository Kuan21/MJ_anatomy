import {ORGAN_IDS, type OrganId} from './organ/organ-ids';

/** One card of the detail-mode entry page: an organ detail mode (a #/organ/<id> page), another detail screen (a link) or the lung view of the atlas (an action). */
export type DetailCard = {id: string; zh: string; en: string; note: string} & ({organ: OrganId | 'brain' | 'heart' | 'eye' | 'ear'} | {href: string} | {action: 'lung'});
export type DetailGroup = {id: string; zh: string; en: string; cards: DetailCard[]};

/** The detail modes grouped by body part. A new detail mode is added to the group it belongs to (the test `test-detail-hub` fails when an organ page has no card). */
export const DETAIL_GROUPS: DetailGroup[] = [
  {id: 'head-neck', zh: '頭頸', en: 'Head and neck', cards: [
    {id: 'brain', organ: 'brain', zh: '腦', en: 'Brain', note: '腦各部、CSF 流向、Willis 環血流、十二對腦神經動畫'},
    {id: 'eye', organ: 'eye', zh: '眼', en: 'Eye', note: '眼球、眼眶與眼外肌'},
    {id: 'ear', organ: 'ear', zh: '耳', en: 'Ear', note: '外耳、中耳與內耳'},
    {id: 'swallow', href: '#/animation/swallow', zh: '吞嚥', en: 'Swallowing', note: '吞嚥的動作順序'},
  ]},
  {id: 'thorax', zh: '胸腔', en: 'Thorax', cards: [
    {id: 'heart', organ: 'heart', zh: '心', en: 'Heart', note: '心腔、瓣膜與冠狀血管'},
    {id: 'lung', action: 'lung', zh: '肺', en: 'Lung', note: '肺葉、支氣管與肺血管'},
    {id: 'esophagus', organ: 'esophagus', zh: '食道', en: 'Esophagus', note: '三個狹窄、括約肌與食道胃交界'},
    {id: 'diaphragm', organ: 'diaphragm', zh: '橫膈', en: 'Diaphragm', note: '中央肌腱、橫膈腳與三個裂孔'},
  ]},
  {id: 'abdomen', zh: '腹部', en: 'Abdomen', cards: [
    {id: 'stomach', organ: 'stomach', zh: '胃', en: 'Stomach', note: '胃的分部與血液供應'},
    {id: 'duodenum-pancreas-spleen', organ: 'duodenum-pancreas-spleen', zh: '十二指腸・胰・脾', en: 'Duodenum, pancreas and spleen', note: '十二指腸、胰與脾的各部'},
    {id: 'liver-gallbladder', organ: 'liver-gallbladder', zh: '肝・膽囊與膽道', en: 'Liver, gallbladder and biliary tract', note: '肝、膽囊與膽道'},
    {id: 'intestines', organ: 'intestines', zh: '小腸與大腸', en: 'Small and large intestine', note: '小腸與大腸各段'},
    {id: 'kidney', organ: 'kidney', zh: '腎', en: 'Kidney', note: '腎與腎門構造'},
    {id: 'adrenal', organ: 'adrenal', zh: '腎上腺', en: 'Adrenal gland', note: '腎上腺與血液供應'},
    {id: 'peritoneum', organ: 'peritoneum', zh: '腹膜', en: 'Peritoneum', note: '腹膜、網膜與繫膜'},
    {id: 'inguinal', organ: 'inguinal', zh: '腹股溝管', en: 'Inguinal canal', note: '腹股溝管與其內容物'},
    {id: 'abdominal-regions', organ: 'abdominal-regions', zh: '腹部分區', en: 'Abdominal regions', note: '九分區與四分區'},
    {id: 'abdominal-wall', organ: 'abdominal-wall', zh: '腹前壁層次', en: 'Anterior abdominal wall layers', note: '由皮膚逐層到肌肉'},
    {id: 'abdominal-lymph', organ: 'abdominal-lymph', zh: '腹部淋巴', en: 'Abdominal lymphatics', note: '腹部淋巴結與引流'},
  ]},
  {id: 'pelvis', zh: '骨盆與會陰', en: 'Pelvis and perineum', cards: [
    {id: 'bladder', organ: 'bladder', zh: '膀胱', en: 'Bladder', note: '膀胱與相鄰構造'},
    {id: 'prostate', organ: 'prostate', zh: '前列腺與精囊', en: 'Prostate and seminal vesicles', note: '前列腺與精囊'},
    {id: 'testis', organ: 'testis', zh: '睪丸與副睪', en: 'Testis and epididymis', note: '睪丸、副睪與精索'},
    {id: 'uterus', organ: 'uterus', zh: '子宮・輸卵管與卵巢', en: 'Uterus, uterine tubes and ovary', note: '子宮、輸卵管與卵巢'},
  ]},
];

export const detailHref = (card: DetailCard) => 'organ' in card ? `#/organ/${card.organ}` : 'href' in card ? card.href : '';
/** Organ ids that have a detail page but no card yet (empty when every detail mode is on the entry page). */
export const organsWithoutCard = (): string[] => {
  const used = new Set(DETAIL_GROUPS.flatMap(g => g.cards.flatMap(c => 'organ' in c ? [c.organ as string] : [])));
  return [...ORGAN_IDS, 'brain', 'heart', 'eye', 'ear'].filter(id => !used.has(id));
};

