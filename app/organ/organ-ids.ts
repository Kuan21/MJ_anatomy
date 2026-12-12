/** Organ detail modes built from scripts/build-organ-atlas.mjs packages (kept apart from the definitions so the router does not load them). */
export const ORGAN_TITLES = {esophagus: '食道', stomach: '胃', 'duodenum-pancreas-spleen': '十二指腸、胰、脾', kidney: '腎', 'liver-gallbladder': '肝、膽囊與膽道', intestines: '小腸與大腸', adrenal: '腎上腺', uterus: '子宮、輸卵管與卵巢', peritoneum: '腹膜', inguinal: '腹股溝管', 'abdominal-regions': '腹部分區', 'abdominal-wall': '腹前壁層次', 'abdominal-lymph': '腹部淋巴', diaphragm: '橫膈', bladder: '膀胱', prostate: '前列腺與精囊', testis: '睪丸與副睪'} as const;
export type OrganId = keyof typeof ORGAN_TITLES;
export const ORGAN_IDS = Object.keys(ORGAN_TITLES) as OrganId[];
export const isOrganId = (s: string): s is OrganId => s in ORGAN_TITLES;
