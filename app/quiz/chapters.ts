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

/** The regions that have a chapter table (the others show only the map by kind). */
export const CHAPTERS: Partial<Record<QuizRegionId, readonly ChapterDef[]>> = {abdomen: ABDOMEN_CHAPTERS};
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
