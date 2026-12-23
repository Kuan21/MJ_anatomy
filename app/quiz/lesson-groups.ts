import type {QuizCategory, QuizRegionId} from './catalogue';

/** 學習「按類型」的小組：每個類型（骨、肌肉、神經…）先分成解剖小組，每一關只屬一個小組（名稱一律用網站現有的中文名稱）。
 * 這份「區域 → 類型 → 小組」資料是分關的唯一依據：小組依下面的 `test`（結構的簡名，小寫、去掉左右）判斷，第一個符合的小組決定；每個類型的最後一組接住其餘結構，所以每個結構恰好屬於一組。
 * 太小的小組（少於 MIN_SIZE）與相鄰小組合併，名稱寫「A＋B」；太大的小組切成「名稱・1/2、2/2」（見 lessons.ts 的 buildGroupedLessons）。 */
export interface LessonGroupDef {id: string; zh: string; en: string; test: RegExp}
export type CategoryGroups = Partial<Record<QuizCategory, readonly LessonGroupDef[]>>;
const g = (id: string, zh: string, en: string, test: RegExp): LessonGroupDef => ({id, zh, en, test});
const REST = /./;

/** 頭、頸共用一份分組（頭與頸各一張地圖，每張只出自己範圍內的結構）。次序：由淺到深、由外到內。 */
export const headNeckGroups = (part: 'head' | 'neck'): CategoryGroups => ({
  muscle: [
    g('face', '顏面表情肌', 'Muscles of facial expression', part === 'head' ? /^(frontalis|occipitalis|procerus|corrugator|buccinator|levator labii|levator anguli oris|zygomaticus|risorius|depressor (anguli|labii|septi)|mentalis|nasalis|temporoparietalis|auricular|transverse part of nasalis|alar part of nasalis|platysma)|orbicularis/ : /^(frontalis|occipitalis|procerus|corrugator|buccinator|levator labii|levator anguli oris|zygomaticus|risorius|depressor (anguli|labii|septi)|mentalis|nasalis|temporoparietalis|auricular)|orbicularis/),
    g('mastication', '咀嚼肌', 'Muscles of mastication', /^(temporalis|(superficial|deep) part of masseter|masseter|medial pterygoid|(upper|lower) head of lateral pterygoid|lateral pterygoid)/),
    g('eye', '眼外肌', 'Extraocular muscles', /^((superior|inferior|medial|lateral) rectus|(superior|inferior) oblique|levator palpebrae superioris)$/),
    g('tongue', '舌肌與軟顎肌', 'Muscles of the tongue and soft palate', /^(genioglossus|hyoglossus|styloglossus|palatoglossus|uvular muscle|levator veli palatini|tensor veli palatini|intrinsic|lingual)/),
    g('pharynx', '咽肌與喉肌', 'Muscles of the pharynx and larynx', /(pharyngeal constrictor|stylopharyngeus|salpingopharyngeus|palatopharyngeus|arytenoid|cricothyroid|thyro-arytenoid|vocalis|aryepiglottic)/),
    g('anterior-neck', '頸前肌', 'Anterior neck muscles', /^(platysma|digastric|(anterior|posterior) belly of digastric|mylohyoid|geniohyoid|stylohyoid|omohyoid|(superior|inferior) belly of omohyoid|sternohyoid|sternothyroid|thyrohyoid|sternocleidomastoid|(clavicular|sternal) head of sternocleidomastoid)$/),
    g('deep-neck', '頸外側與頸深層肌', 'Lateral and deep neck muscles', REST),
  ],
  nerve: [
    g('cranial', '腦神經', 'Cranial nerves', /\((i|ii|iii|iv|v|vi|vii|viii|ix|x|xi|xii)\)$/),
    g('orbit-nerves', '眼眶的神經', 'Nerves of the orbit', /(ciliary|oculomotor|ophthalmic|frontal|supra-orbital|supratrochlear|infratrochlear|lacrimal|nasociliary|ethmoidal)/),
    g('trigeminal', '上、下頜神經的分支', 'Branches of the maxillary and mandibular nerves', /(maxillary|alveolar|mental|buccal|lingual nerve|mylohyoid|auriculotemporal|zygomatic|palatine|nasopalatine|pterygopalatine|pharyngeal nerve|meningeal)/),
    g('neck-nerves', '頸部的神經', 'Nerves of the neck', REST),
  ],
  artery: [
    g('neck-arteries', '頸部動脈與頸外動脈分支', 'Neck arteries and branches of the external carotid', /(common carotid|external carotid|superior thyroid|inferior thyroid|ascending pharyngeal|ascending cervical|deep cervical|occipital|posterior auricular|suprahyoid)/),
    g('face-arteries', '顏面與頭部動脈', 'Arteries of the face and head', /(facial|lingual|labial|angular|lateral nasal|tonsillar|palatine|maxillary|superficial temporal|submental)/),
    g('internal', '頸內動脈、眼動脈與椎動脈', 'Internal carotid, ophthalmic and vertebral arteries', REST),
  ],
  vein: [g('veins', '靜脈', 'Veins', REST)],
  bone: [
    g('skull', '顱骨', 'Skull', /(concha|zygomatic|fissure|meatus|acoustic|orbital|fossa|clivus|sella|cribriform|palatine bone|process of temporal|aperture)/),
    g('mandible', '下頜骨', 'Mandible', /(mandible|mandibular|coronoid|condylar)/),
    g('hyoid-spine', '舌骨與頸部的骨', 'Hyoid bone and the bones of the neck', REST),
  ],
  ligament: [g('ligaments', '韌帶與筋膜', 'Ligaments and fasciae', REST)],
  joint: [g('joints', '關節', 'Joints', REST)],
  space: [g('foramina', '孔與管', 'Foramina and canals', REST)],
  organ: [
    g('salivary', '唾液腺', 'Salivary glands', /(parotid|sublingual|submandibular)/),
    g('nose', '鼻與鼻竇', 'Nose and paranasal sinuses', /(nasal|sinus|concha|meatus)/),
    g('eye-organs', '眼眶的結構', 'Structures of the orbit', /(lacrimal|tendinous ring|orbit)/),
    g('larynx', '喉、氣管與咽後間隙', 'Larynx, trachea and retropharyngeal space', REST),
  ],
  tendon: [g('tendons', '肌腱', 'Tendons', REST)],
});

/** The regions whose map by kind is cut into groups; the others keep the cut by position (every region will get its own table, the head and neck first). */
export const LESSON_GROUPS: Partial<Record<QuizRegionId, CategoryGroups>> = {head: headNeckGroups('head'), neck: headNeckGroups('neck')};
export const hasLessonGroups = (region: QuizRegionId | string | undefined) => !!LESSON_GROUPS[region as QuizRegionId];
