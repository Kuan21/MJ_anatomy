// Default range of the abdomen and the pelvis-and-perineum quizzes (學習, Quiz and the mock exam), decided by the owner 2026-12-21/22: the structures named in the course summary are asked by default,
// every other structure of the region stays in the 3D model, the card and the search, and is asked only when 「延伸範圍」 is switched on. Names are the plain names of the region catalogues
// (lower case, with left and right taken out, see coreKey). The structures that the organ detail modes draw and the region catalogue did not hold are copied in by scripts/lib/trunk-quiz-imports.mjs
// (TRUNK_IMPORTS) and are part of the default range; wholes that the model draws only in parts (the liver, the uterus, the uterine tube) are built from them (TRUNK_IMPORT_WHOLES).

/** The name of a structure with left and right taken out: one key for a pair. */
export const coreKey = (name: string) => name.toLowerCase().replace(/\b(left|right)\b/g, ' ').replace(/\s+/g, ' ').trim();

/** Default range of the abdomen catalogue (names already in it). */
export const ABDOMEN_CORE: readonly string[] = [
  // anterior wall, inguinal region
  'rectus abdominis', 'transversus abdominis', 'pyramidalis', 'external oblique', 'internal oblique', 'linea alba', 'rectus sheath', 'inguinal ligament', 'superior epigastric artery', 'superior epigastric vein',
  'inferior epigastric artery', 'inferior epigastric vein', 'superficial epigastric artery', 'superficial epigastric vein', 'superficial circumflex iliac artery', 'superficial circumflex iliac vein',
  'iliohypogastric nerve', 'ilio-inguinal nerve', 'genitofemoral nerve', 'femoral branch of genitofemoral nerve', 'genital branch of genitofemoral nerve', 'lateral femoral cutaneous nerve', 'femoral nerve', 'obturator nerve',
  // organs the owner keeps whole
  'stomach', 'duodenum', 'jejunum', 'ileum', 'appendix', 'ascending colon', 'transverse colon', 'descending colon', 'gallbladder', 'pancreas', 'pancreatic duct', 'spleen', 'kidney', 'adrenal gland', 'ureter',
  'taenia libera', 'taenia mesocolica', 'taenia omentalis', 'ileocecal junction', 'diaphragm', 'aortic hiatus',
  // vessels of the celiac trunk, the mesenteric arteries and the aorta
  'abdominal aorta', 'common iliac artery', 'common iliac vein', 'inferior vena cava', 'celiac artery', 'splenic artery', 'common hepatic artery', 'hepatic artery proper', 'hepatic artery', 'gastric artery',
  'esophageal branch of gastric artery', 'gastroduodenal artery', 'gastro-epiploic artery', 'dorsal pancreatic artery', 'great pancreatic artery', 'superior mesenteric artery', 'inferior pancreaticoduodenal artery',
  'anterior inferior pancreaticoduodenal artery', 'posterior inferior pancreaticoduodenal artery', 'anterior superior pancreaticoduodenal artery', 'posterior superior pancreaticoduodenal artery', 'ileal artery',
  'ileocolic artery', 'appendicular artery', 'middle colic artery', 'colic artery', 'inferior mesenteric artery', 'sigmoid artery', 'portal vein', 'hepatic portal vein', 'splenic vein', 'superior mesenteric vein',
  'inferior mesenteric vein', 'hepatic duct', 'common hepatic duct', 'cystic duct',
  // branches of the aorta, posterior wall
  'renal artery', 'renal vein', 'inferior suprarenal artery', 'middle suprarenal artery', 'inferior phrenic artery', 'lumbar artery', 'subcostal artery', 'median sacral artery', 'iliolumbar artery', 'ovarian artery',
  'testicular artery', 'testicular vein', 'psoas major', 'iliacus', 'quadratus lumborum',
  // nerves
  'lumbar part of sympathetic trunk', 'celiac ganglion', 'aorticorenal ganglion', 'superior mesenteric ganglion', 'lumbar splanchnic nerves',
];

/** Default range of the pelvis-and-perineum catalogue (names already in it). The prostate stays whole in it. */
export const PELVIS_CORE: readonly string[] = [
  'obturator internus', 'piriformis', 'coccygeus', 'levator ani', 'tendinous arch of levator ani', 'obturator canal', 'sacrospinous ligament', 'sacrotuberous ligament',
  'rectum', 'external anal sphincter', 'ureter', 'urinary bladder', 'urethra', 'prostatic urethra', 'membranous urethra', 'spongy urethra', 'seminal vesicle', 'prostate', 'deferent duct', 'testis', 'epididymis',
  'vagina', 'ovary', 'ovarian ligament', 'round ligament of uterus', 'suspensory ligament of ovary', 'broad ligament of uterus',
  'glans penis', 'bulb of penis', 'crus of penis', 'corpus cavernosum of penis', 'corpus spongiosum of penis', 'glans of clitoris', 'bulb of vestibule', 'greater vestibular gland', 'opening of greater vestibular gland',
  'opening of paraurethral duct', 'external urethral orifice', 'ischiocavernosus', 'bulbospongiosus', 'superficial transverse perineal muscle', 'deep transverse perineal muscle',
  'internal iliac artery', 'superior vesical artery', 'inferior vesical artery', 'uterine artery', 'internal pudendal artery', 'dorsal artery of penis', 'iliolumbar artery', 'ovarian artery',
  'deep dorsal vein of penis', 'superficial dorsal vein of penis',
  'sacral plexus', 'lumbosacral trunk', 'hypogastric nerve', 'inferior hypogastric plexus', 'superior hypogastric plexus', 'obturator nerve', 'pudendal nerve', 'nerve to obturator internus',
];

export interface TrunkImport {to: 'abdomen' | 'pelvis'; /** short name of the catalogue the structures come from (quiz-<from>.json) */ from: string; /** names of the structures there, lower case, left and right taken out */ names: string[]}
export const TRUNK_IMPORTS: TrunkImport[] = [
  // abdomen
  {to: 'abdomen', from: 'inguinal', names: ['deep inguinal ring', 'superficial inguinal ring', 'transversalis fascia', 'ductus deferens', 'cremasteric artery', 'cremasteric vein', 'spermatic cord', 'cremaster', 'pampiniform venous plexus',
    'epididymis', 'testis', 'tunica vaginalis', 'tunica albuginea of testis']},
  {to: 'abdomen', from: 'abdominal-wall', names: ['tendinous intersections', 'semilunar line', 'psoas minor']},
  {to: 'abdomen', from: 'peritoneum', names: ['lateral umbilical fold', 'medial umbilical fold', 'medial umbilical ligament', 'median umbilical fold', 'median umbilical ligament', 'greater omentum']},
  {to: 'abdomen', from: 'liver-gallbladder', names: ['falciform ligament', 'round ligament of liver', 'coronary ligament of liver', 'triangular ligament', 'bare area of liver', 'ligamentum venosum', 'lobe of liver',
    'quadrate lobe of liver', 'caudate lobe of liver', 'bile duct (common bile duct)', "calot's triangle (cystohepatic triangle)", 'cystic artery']},
  {to: 'abdomen', from: 'duodenum-pancreas-spleen', names: ['supraduodenal artery', 'major duodenal papilla', 'minor duodenal papilla', 'hepatopancreatic ampulla (ampulla of vater)']},
  {to: 'abdomen', from: 'stomach', names: ['short gastric arteries', 'posterior gastric artery']},
  {to: 'abdomen', from: 'intestines', names: ['jejunal arteries', 'haustra of colon', 'omental (epiploic) appendices', 'superior rectal artery', 'inferior mesenteric ganglion']},
  {to: 'abdomen', from: 'diaphragm', names: ['central tendon of diaphragm', 'crus of diaphragm', 'medial arcuate ligament', 'lateral arcuate ligament']},
  {to: 'abdomen', from: 'kidney', names: ['renal columns', 'renal pyramids', 'renal papillae', 'minor calyces', 'major calyces']},
  {to: 'abdomen', from: 'pelvis', names: ['lumbosacral trunk', 'superior hypogastric plexus', 'round ligament of uterus']},
  // pelvis and perineum
  {to: 'pelvis', from: 'abdomen', names: ['pelvic splanchnic nerves', 'sacral splanchnic nerves', 'sacral sympathetic trunk']},
  {to: 'pelvis', from: 'lower', names: ['sciatic nerve']},
  {to: 'pelvis', from: 'intestines', names: ['middle rectal artery', 'inferior rectal artery', 'anal canal']},
  {to: 'pelvis', from: 'prostate', names: ['ejaculatory ducts']},
  {to: 'pelvis', from: 'uterus', names: ['anterior vaginal fornix', 'posterior vaginal fornix', 'fundus of uterus', 'body of uterus', 'isthmus of uterus', 'cervix of uterus', 'isthmus of uterine tube',
    'ampulla of uterine tube', 'infundibulum of uterine tube', 'fimbriae of uterine tube']},
];

export interface TrunkImportWhole {to: 'abdomen' | 'pelvis'; name: string; chinese: string; /** one whole for each side (a paired organ) */ perSide?: boolean; /** the sex of the pelvis it is drawn on */ sex?: 'male' | 'female'; /** keys (coreKey) of the structures it is drawn as; a tap on any of them is right */ parts: string[]}
/** Wholes the model draws only in parts: one question each, drawn as its parts (QuizStructure.parts, as the levator ani). The uterus and the uterine tube are asked whole; their parts are extended. */
export const TRUNK_IMPORT_WHOLES: TrunkImportWhole[] = [
  {to: 'abdomen', name: 'Liver', chinese: '肝', parts: ['lobe of liver', 'quadrate lobe of liver', 'caudate lobe of liver']},
  {to: 'pelvis', name: 'Uterus', chinese: '子宮', sex: 'female', parts: ['fundus of uterus', 'body of uterus', 'isthmus of uterus', 'cervix of uterus']},
  {to: 'pelvis', name: 'Uterine tube', chinese: '輸卵管', perSide: true, sex: 'female', parts: ['isthmus of uterine tube', 'ampulla of uterine tube', 'infundibulum of uterine tube', 'fimbriae of uterine tube']},
];
/** Imported parts that are extended: the parts of the uterus and of the uterine tube (the whole is asked by default). */
export const TRUNK_IMPORT_PARTS_EXTENDED: readonly string[] = ['fundus of uterus', 'body of uterus', 'isthmus of uterus', 'cervix of uterus', 'isthmus of uterine tube', 'ampulla of uterine tube',
  'infundibulum of uterine tube', 'fimbriae of uterine tube'];
