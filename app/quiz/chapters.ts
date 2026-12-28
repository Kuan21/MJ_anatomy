import {QUIZ_CATEGORIES, categoryOf, extendedOnly, inLessons, type QuizCatalogue, type QuizRegionId, type QuizSettings, type QuizStructure} from './catalogue';
import {byPosition, chunkSizes, itemsOf, MAX_SIZE, type Lesson} from './lessons';
import {namingPool} from './level2';
import {coreKey} from './trunk-core';

/** 學習 「按解剖章節」: a region is cut into chapters in the order of the dissection, instead of by the kind of structure. Only the default range of the region is cut (the extended range is not divided into chapters).
 * `names` are the plain names (coreKey: lower case, left and right taken out) of the structures of the chapter, in the order the lesson asks them; every structure of the default range is in exactly one chapter
 * (scripts/test-learn-chapters.mjs checks it against the default range of the region). */
export interface ChapterDef {id: string; en: string; zh: string; names: readonly string[]}

export const ABDOMEN_CHAPTERS: readonly ChapterDef[] = [
  {id: 'anterior-wall', en: 'Anterior abdominal wall', zh: '前腹壁', names: [
    // from the surface to the depth: the vessels of the superficial fascia, the three flat muscles with the nerves between them, the rectus sheath and the rectus with its midline marks, the deep vessels
    'superficial epigastric artery', 'superficial epigastric vein', 'superficial circumflex iliac artery', 'superficial circumflex iliac vein',
    'external oblique', 'internal oblique', 'iliohypogastric nerve', 'ilio-inguinal nerve', 'transversus abdominis',
    'rectus sheath', 'rectus abdominis', 'pyramidalis', 'linea alba', 'semilunar line', 'tendinous intersections',
    'superior epigastric artery', 'superior epigastric vein', 'inferior epigastric artery', 'inferior epigastric vein']},
  {id: 'inguinal', en: 'Inguinal region (male and female)', zh: '腹股溝區（男、女）', names: [
    'inguinal ligament', 'superficial inguinal ring', 'deep inguinal ring', 'transversalis fascia', 'spermatic cord', 'ductus deferens', 'cremaster', 'cremasteric artery', 'cremasteric vein',
    'pampiniform venous plexus', 'testis', 'epididymis', 'tunica vaginalis', 'tunica albuginea of testis', 'round ligament of uterus',
    'genitofemoral nerve', 'femoral branch of genitofemoral nerve', 'genital branch of genitofemoral nerve']},
  {id: 'umbilical-folds', en: 'Umbilical folds', zh: '臍襞', names: [
    'median umbilical fold', 'median umbilical ligament', 'medial umbilical fold', 'medial umbilical ligament', 'lateral umbilical fold']},
  {id: 'omentum', en: 'Omentum', zh: '網膜', names: ['greater omentum']},
  {id: 'gut', en: 'Stomach and intestines', zh: '胃腸', names: [
    'stomach', 'duodenum', 'jejunum', 'ileum', 'ileocecal junction', 'appendix', 'ascending colon', 'transverse colon', 'descending colon', 'taenia libera', 'taenia mesocolica', 'taenia omentalis',
    'haustra of colon', 'omental (epiploic) appendices', 'pancreas', 'pancreatic duct', 'spleen']},
  {id: 'liver', en: 'Liver and porta hepatis', zh: '肝與肝門', names: [
    'liver', 'lobe of liver', 'quadrate lobe of liver', 'caudate lobe of liver', 'falciform ligament', 'round ligament of liver', 'coronary ligament of liver', 'triangular ligament', 'bare area of liver',
    'ligamentum venosum', 'gallbladder', 'hepatic duct', 'common hepatic duct', 'cystic duct', 'bile duct (common bile duct)', "calot's triangle (cystohepatic triangle)",
    'hepatopancreatic ampulla (ampulla of vater)', 'major duodenal papilla', 'minor duodenal papilla']},
  {id: 'celiac', en: 'Celiac trunk', zh: '腹腔幹', names: [
    'celiac artery', 'splenic artery', 'common hepatic artery', 'hepatic artery proper', 'hepatic artery', 'cystic artery', 'gastric artery', 'esophageal branch of gastric artery', 'short gastric arteries',
    'posterior gastric artery', 'gastroduodenal artery', 'gastro-epiploic artery', 'supraduodenal artery', 'dorsal pancreatic artery', 'great pancreatic artery',
    'anterior superior pancreaticoduodenal artery', 'posterior superior pancreaticoduodenal artery']},
  {id: 'mesenteric-arteries', en: 'Mesenteric arteries', zh: '腸繫膜動脈', names: [
    'superior mesenteric artery', 'inferior pancreaticoduodenal artery', 'anterior inferior pancreaticoduodenal artery', 'posterior inferior pancreaticoduodenal artery', 'jejunal arteries', 'ileal artery',
    'ileocolic artery', 'appendicular artery', 'middle colic artery', 'colic artery', 'inferior mesenteric artery', 'sigmoid artery', 'superior rectal artery']},
  {id: 'portal', en: 'Hepatic portal vein', zh: '肝門靜脈', names: ['portal vein', 'hepatic portal vein', 'splenic vein', 'superior mesenteric vein', 'inferior mesenteric vein']},
  {id: 'kidney', en: 'Kidney', zh: '腎', names: [
    'kidney', 'renal columns', 'renal pyramids', 'renal papillae', 'minor calyces', 'major calyces', 'ureter', 'adrenal gland', 'renal artery', 'renal vein', 'inferior suprarenal artery', 'middle suprarenal artery']},
  {id: 'posterior-wall', en: 'Posterior abdominal wall', zh: '後腹壁', names: [
    'psoas major', 'psoas minor', 'iliacus', 'quadratus lumborum', 'lateral femoral cutaneous nerve', 'femoral nerve', 'obturator nerve', 'lumbosacral trunk']},
  {id: 'posterior-vessels', en: 'Vessels and ganglia of the posterior wall', zh: '後腹壁血管與神經節', names: [
    'abdominal aorta', 'inferior vena cava', 'common iliac artery', 'common iliac vein', 'inferior phrenic artery', 'lumbar artery', 'subcostal artery', 'median sacral artery', 'iliolumbar artery',
    'testicular artery', 'testicular vein', 'ovarian artery', 'lumbar part of sympathetic trunk', 'celiac ganglion', 'aorticorenal ganglion', 'superior mesenteric ganglion', 'inferior mesenteric ganglion',
    'lumbar splanchnic nerves', 'superior hypogastric plexus']},
  {id: 'diaphragm', en: 'Diaphragm', zh: '橫膈', names: [
    'diaphragm', 'central tendon of diaphragm', 'crus of diaphragm', 'aortic hiatus', 'medial arcuate ligament', 'lateral arcuate ligament']},
];

/** Head and neck (one table each: the two maps are cut from the one head-and-neck bank; the names that both parts ask are in both tables, a name the part does not ask is simply not met), and the pelvis and perineum. Order of the dissection, from the surface
 * to the depth (the owner agreed the order on 2026-12-23); the names of the chapters are the names the site already shows. */
export const HEAD_CHAPTERS: readonly ChapterDef[] = [
  {id: 'facial-muscles', en: 'Muscles of facial expression', zh: '顏面表情肌', names: [
    'frontalis', 'occipitalis', 'aponeurosis of epicranius', 'procerus', 'corrugator supercilii', 'orbital part of orbicularis oculi', 'palpebral part of orbicularis oculi', 'orbicularis oris', 'buccinator', 'levator labii superioris', 'levator anguli oris', 'zygomaticus major', 'zygomaticus minor', 'risorius', 'depressor anguli oris', 'depressor labii inferioris', 'mentalis', 'platysma']},
  {id: 'face-arteries', en: 'Arteries of the face and head', zh: '顏面與頭部動脈', names: [
    'facial artery', 'ascending palatine artery', 'angular artery', 'superior labial artery', 'inferior labial artery', 'lateral nasal artery', 'tonsillar branch of facial artery', 'submental artery', 'facial vein', 'angular vein', 'common facial vein', 'superficial temporal artery', 'superficial temporal vein', 'occipital artery', 'posterior auricular artery', 'posterior auricular vein', 'parotid gland', 'parotid duct', 'retromandibular vein', 'anterior branch of retromandibular vein', 'posterior branch of retromandibular vein', 'internal carotid artery', 'internal jugular vein', 'external jugular vein', 'vertebral artery', 'anterior spinal artery', 'suprahyoid artery']},
  {id: 'mastication', en: 'Muscles of mastication', zh: '咀嚼肌', names: [
    'temporalis', 'superficial part of masseter', 'deep part of masseter', 'medial pterygoid', 'upper head of lateral pterygoid', 'lower head of lateral pterygoid', 'infratemporal fossa', 'maxillary artery', 'maxillary vein', 'deep temporal nerve', 'masseteric nerve', 'nerve to lateral pterygoid', 'nerve to medial pterygoid', 'pterygopalatine fossa']},
  {id: 'tmj', en: 'Temporomandibular joint', zh: '顳顎關節', names: [
    'articular capsule of temporomandibular joint', 'articular disc of temporomandibular joint', 'lateral temporomandibular ligament', 'condylar process of mandible', 'coronoid process of mandible', 'mandible', 'mandibular foramen', 'mental foramen', 'zygomatic bone']},
  {id: 'trigeminal', en: 'Trigeminal nerve', zh: '三叉神經', names: [
    'trigeminal nerve (v)', 'ophthalmic nerve', 'frontal nerve', 'supra-orbital nerve', 'supratrochlear nerve', 'infratrochlear nerve', 'lacrimal nerve', 'nasociliary nerve', 'anterior ethmoidal nerve', 'posterior ethmoidal nerve', 'long ciliary nerve', 'maxillary nerve', 'meningeal branch of maxillary nerve', 'zygomatic nerve', 'zygomaticofacial nerve', 'zygomaticotemporal nerve', 'pterygopalatine nerve', 'greater palatine nerve', 'lesser palatine nerve', 'nasopalatine nerve', 'pharyngeal nerve', 'inferior alveolar nerve', 'mental nerve', 'buccal nerve', 'auriculotemporal nerve', 'lingual nerve', 'nerve to mylohyoid muscle', 'pterygopalatine ganglion', 'nerve of pterygoid canal']},
  {id: 'cranial-nerves', en: 'Cranial nerves', zh: '腦神經', names: [
    'olfactory nerve (i)', 'optic nerve (ii)', 'oculomotor nerve (iii)', 'superior branch of oculomotor nerve', 'inferior branch of oculomotor nerve', 'trochlear nerve (iv)', 'abducens nerve (vi)', 'facial nerve (vii)', 'geniculate ganglion', 'greater petrosal nerve', 'deep petrosal nerve', 'lesser petrosal nerve', 'vestibulocochlear nerve (viii)', 'glossopharyngeal nerve (ix)', 'vagus nerve (x)', 'accessory nerve (xi)', 'hypoglossal nerve (xii)', 'spinal root of accessory nerve', 'sympathetic trunk']},
  {id: 'oral-pharynx', en: 'Oral cavity and pharynx', zh: '口腔與咽', names: [
    'hard palate', 'uvular muscle', 'levator veli palatini', 'tensor veli palatini', 'palatoglossus', 'genioglossus', 'hyoglossus', 'styloglossus', 'lingual tonsil', 'palatine tonsil', 'sublingual gland', 'submandibular gland', 'submandibular duct', 'lingual artery', 'deep lingual artery', 'dorsal lingual artery', 'sublingual artery', 'digastric', 'anterior belly of digastric', 'posterior belly of digastric', 'mylohyoid', 'geniohyoid', 'stylohyoid', 'body of hyoid bone', 'greater horn of hyoid bone', 'lesser horn of hyoid bone', 'superior pharyngeal constrictor', 'middle pharyngeal constrictor', 'inferior pharyngeal constrictor', 'palatopharyngeus', 'salpingopharyngeus', 'stylopharyngeus', 'pharyngeal tonsil', 'tubal tonsil']},
  {id: 'nose', en: 'Nose and paranasal sinuses', zh: '鼻與鼻竇', names: [
    'inferior nasal concha', 'middle nasal concha', 'superior nasal concha', 'inferior nasal meatus', 'middle nasal meatus', 'superior nasal meatus', 'choana', 'septal nasal cartilage', 'nasal mucosa', 'semilunar hiatus', 'frontal sinus', 'maxillary sinus', 'anterior ethmoidal sinus', 'middle ethmoidal sinus', 'posterior ethmoidal sinus', 'sphenoid sinus']},
  {id: 'orbit', en: 'Orbit', zh: '眼眶', names: [
    'orbit', 'levator palpebrae superioris', 'superior rectus', 'inferior rectus', 'medial rectus', 'lateral rectus', 'superior oblique', 'inferior oblique', 'common tendinous ring', 'lacrimal gland', 'ciliary ganglion', 'short ciliary nerve', 'ophthalmic artery']},
  {id: 'skull', en: 'Skull', zh: '顱骨', names: [
    'anterior cranial fossa', 'middle cranial fossa', 'clivus', 'sella turcica', 'hypophysial fossa', 'foramen magnum', 'foramen ovale', 'foramen rotundum', 'foramen spinosum', 'foramen lacerum', 'jugular foramen', 'carotid canal', 'hypoglossal canal', 'internal acoustic meatus', 'external acoustic meatus', 'stylomastoid foramen', 'petrotympanic fissure', 'styloid process of temporal bone', 'cribriform plate', 'optic canal', 'superior orbital fissure', 'inferior orbital fissure', 'supraorbital foramen', 'infraorbital foramen', 'anterior ethmoidal foramen', 'posterior ethmoidal foramen', 'sphenopalatine foramen', 'greater palatine foramen', 'lesser palatine foramen', 'incisive foramen', 'pterygoid canal', 'piriform aperture', 'dens']},
];

export const NECK_CHAPTERS: readonly ChapterDef[] = [
  {id: 'triangles', en: 'Triangles of the neck', zh: '頸部三角', names: [
    'platysma', 'sternocleidomastoid', 'clavicular head of sternocleidomastoid', 'sternal head of sternocleidomastoid', 'external jugular vein', 'anterior jugular vein', 'posterior triangle of the neck', 'carotid triangle', 'submandibular triangle', 'great auricular nerve', 'lesser occipital nerve', 'spinal root of accessory nerve']},
  {id: 'hyoid-muscles', en: 'Hyoid bone and anterior neck muscles', zh: '舌骨與頸前肌', names: [
    'hyoid bone', 'body of hyoid bone', 'greater horn of hyoid bone', 'lesser horn of hyoid bone', 'digastric', 'anterior belly of digastric', 'posterior belly of digastric', 'mylohyoid', 'geniohyoid', 'stylohyoid', 'stylohyoid ligament', 'omohyoid', 'superior belly of omohyoid', 'inferior belly of omohyoid', 'sternohyoid', 'sternothyroid', 'thyrohyoid', 'suprahyoid artery', 'genioglossus', 'hyoglossus', 'styloglossus', 'palatoglossus', 'submandibular gland', 'submandibular duct']},
  {id: 'neck-vessels', en: 'Vessels of the neck', zh: '頸部血管', names: [
    'common carotid artery', 'internal carotid artery', 'external carotid artery', 'superior thyroid artery', 'ascending pharyngeal artery', 'internal jugular vein', 'vertebral artery', 'anterior spinal artery', 'inferior thyroid artery', 'ascending cervical artery', 'deep cervical artery', 'sympathetic trunk', 'superior cervical ganglion', 'middle cervical ganglion', 'inferior cervical ganglion', 'facial artery', 'ascending palatine artery', 'tonsillar branch of facial artery', 'submental artery', 'occipital artery', 'posterior auricular artery', 'lingual artery', 'deep lingual artery', 'sublingual artery']},
  {id: 'larynx', en: 'Larynx and trachea', zh: '喉與氣管', names: [
    'thyroid cartilage', 'thyroid notch', 'thyroid prominence', 'superior horn of thyroid cartilage', 'oblique line of thyroid cartilage', 'cricoid cartilage', 'arytenoid cartilage', 'corniculate cartilage', 'cuneiform cartilage', 'epiglottis', 'thyrohyoid membrane', 'conus elasticus', 'vocal fold', 'vestibular fold', 'vocal ligament', 'vocalis', 'thyro-arytenoid', 'posterior crico-arytenoid', 'lateral crico-arytenoid', 'transverse arytenoid', 'oblique arytenoid', 'straight part of cricothyroid', 'oblique part of cricothyroid', 'cricothyroid artery', 'superior laryngeal artery', 'superior laryngeal nerve', 'external branch of superior laryngeal nerve', 'internal branch of superior laryngeal nerve', 'inferior laryngeal nerve', 'recurrent laryngeal nerve', 'trachea']},
  {id: 'pharynx', en: 'Pharynx and retropharyngeal space', zh: '咽與咽後間隙', names: [
    'superior pharyngeal constrictor', 'middle pharyngeal constrictor', 'inferior pharyngeal constrictor', 'stylopharyngeus', 'salpingopharyngeus', 'palatopharyngeus', 'pharyngeal tonsil', 'tubal tonsil', 'retropharyngeal space', 'palatine tonsil', 'lingual tonsil', 'levator veli palatini', 'tensor veli palatini']},
  {id: 'deep-neck', en: 'Lateral and deep neck muscles', zh: '頸外側與頸深層肌', names: [
    'scalenus anterior', 'scalenus medius', 'scalenus posterior', 'longus capitis', 'rectus capitis anterior', 'rectus capitis lateralis', 'superior oblique part of longus colli', 'vertical intermediate part of longus colli', 'inferior oblique part of longus colli', 'prevertebral fascia', 'superior trunk of brachial plexus', 'middle trunk of brachial plexus', 'inferior trunk of brachial plexus', 'axis', 'dens', 'dens of axis', 'manubrium']},
];

export const PELVIS_CHAPTERS: readonly ChapterDef[] = [
  {id: 'perineum', en: 'Perineum', zh: '會陰', names: [
    'glans of clitoris', 'bulb of vestibule', 'greater vestibular gland', 'opening of greater vestibular gland', 'ischiocavernosus', 'bulbospongiosus', 'superficial transverse perineal muscle', 'deep transverse perineal muscle', 'internal pudendal artery']},
  {id: 'male-genital', en: 'Male genital organs', zh: '男性生殖器', names: [
    'prostate', 'seminal vesicle', 'deferent duct', 'ejaculatory ducts', 'testis', 'epididymis', 'glans penis', 'bulb of penis', 'crus of penis', 'corpus cavernosum of penis', 'corpus spongiosum of penis', 'dorsal artery of penis', 'deep dorsal vein of penis', 'superficial dorsal vein of penis']},
  {id: 'female-genital', en: 'Female genital organs', zh: '女性生殖器', names: [
    'vagina', 'anterior vaginal fornix', 'posterior vaginal fornix', 'uterus', 'uterine tube', 'ovary', 'ovarian ligament', 'round ligament of uterus', 'suspensory ligament of ovary', 'broad ligament of uterus', 'uterine artery', 'ovarian artery', 'iliolumbar artery']},
  {id: 'urinary', en: 'Urinary tract', zh: '泌尿道', names: [
    'ureter', 'urinary bladder', 'urethra', 'prostatic urethra', 'membranous urethra', 'spongy urethra', 'external urethral orifice', 'opening of paraurethral duct', 'superior vesical artery', 'inferior vesical artery']},
  {id: 'rectum-anal', en: 'Rectum and anal canal', zh: '直腸與肛管', names: [
    'rectum', 'anal canal', 'external anal sphincter', 'middle rectal artery', 'inferior rectal artery']},
  {id: 'pelvic-wall-floor', en: 'Pelvic wall and floor', zh: '骨盆壁與骨盆底肌', names: [
    'obturator internus', 'piriformis', 'coccygeus', 'levator ani', 'tendinous arch of levator ani', 'obturator canal', 'sacrospinous ligament', 'sacrotuberous ligament']},
  {id: 'pelvic-vessels', en: 'Pelvic vessels', zh: '骨盆血管', names: [
    'internal iliac artery']},
  {id: 'pelvic-nerves', en: 'Pelvic nerves', zh: '骨盆神經', names: [
    'sacral plexus', 'lumbosacral trunk', 'sciatic nerve', 'hypogastric nerve', 'inferior hypogastric plexus', 'superior hypogastric plexus', 'obturator nerve', 'pudendal nerve', 'nerve to obturator internus', 'pelvic splanchnic nerves', 'sacral splanchnic nerves', 'sacral sympathetic trunk']},
];

/** The regions that have a chapter table (the others show only the map by kind). */
export const CHAPTERS: Partial<Record<QuizRegionId, readonly ChapterDef[]>> = {abdomen: ABDOMEN_CHAPTERS, head: HEAD_CHAPTERS, neck: NECK_CHAPTERS, pelvis: PELVIS_CHAPTERS};
export const hasChapters = (region: QuizRegionId | string | undefined) => !!CHAPTERS[region as QuizRegionId];

/** The chapter of a structure of the region (by its plain name), or undefined when the structure is in none (it is then not in the chapter map). */
export function chapterOf(chapters: readonly ChapterDef[], name: string): {def: ChapterDef; index: number; order: number} | undefined {
  const key = coreKey(name);
  for (let index = 0; index < chapters.length; index++) {const order = chapters[index].names.indexOf(key); if (order >= 0) return {def: chapters[index], index, order};}
  return undefined;
}

/** The lessons of the chapter map: one lesson per chapter (a chapter of more than MAX_SIZE structures is cut into parts of nearly equal size, in the order of the chapter's list). A left–right pair is one item, as in the map by kind.
 * Only the default range is cut, whatever the 「延伸範圍」 switch says. Lesson keys start with `ch-`, so their progress never meets the progress of the map by kind. */
export function buildChapterLessons(catalogue: QuizCatalogue, settings: QuizSettings, chapters: readonly ChapterDef[] | undefined = CHAPTERS[catalogue.region as QuizRegionId]): Lesson[] {
  if (!chapters) return [];
  const all = QUIZ_CATEGORIES.map(c => c.id);
  const pool = namingPool(catalogue, {...settings, side: 'both', categories: all, extended: false, extendedGroups: undefined}).filter(inLessons).filter(s => !extendedOnly(s, catalogue.region));
  const placed = new Map<string, {s: QuizStructure; index: number; order: number}[]>();
  for (const s of pool) {
    const at = chapterOf(chapters, s.name); if (!at) continue;
    placed.set(at.def.id, [...(placed.get(at.def.id) ?? []), {s, index: at.index, order: at.order}]);
  }
  const lessons: Lesson[] = [];
  chapters.forEach((def, index) => {
    const members = placed.get(def.id); if (!members?.length) return;
    // one entry per item (a pair is one), in the order of the chapter's list, then from the top of the body downwards
    const grouped = itemsOf(members.map(m => m.s), settings.side), orderOf = new Map(members.map(m => [m.s.id, m.order]));
    const sorted = grouped.sort((a, b) => (orderOf.get(a.rep.id)! - orderOf.get(b.rep.id)!) || byPosition(a.rep, b.rep));
    const sizes = sorted.length > MAX_SIZE ? chunkSizes(sorted.length, 8) : [sorted.length];
    let from = 0;
    sizes.forEach((size, p) => {
      const part = sorted.slice(from, from + size); from += size;
      const parts = sizes.length, number = p + 1;
      lessons.push({key: parts > 1 ? `ch-${def.id}-${number}` : `ch-${def.id}`, category: categoryOf(part[0].rep), number: index * 100 + number,
        ids: part.map(g => g.rep.id), items: part.map(g => g.item), en: parts > 1 ? `${def.en} · ${number}/${parts}` : def.en, zh: parts > 1 ? `${def.zh}・${number}/${parts}` : def.zh,
        chapter: {id: def.id, index, en: def.en, zh: def.zh, part: number, parts}});
    });
  });
  return lessons;
}
