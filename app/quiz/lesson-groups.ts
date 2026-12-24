import type {QuizCategory, QuizRegionId} from './catalogue';

/** 學習「按類型」的小組：每個類型（骨、肌肉、神經…）先分成解剖小組，每一關只屬一個小組（名稱一律用網站現有的中文名稱）。
 * 這份「區域 → 類型 → 小組」資料是分關的唯一依據：結構依簡名（小寫、去掉左右）比對各組的 `test`，第一個符合的小組決定；沒有任何小組符合的結構進標了 `rest` 的那一組
 * （名稱寫成「其他…」，沒有結構時不顯示），所以每個結構恰好屬於一組，而且不會把不相干的結構收進名稱不符的關卡。
 * 太小的小組（少於 MIN_SIZE）與相鄰小組合併，名稱寫「A＋B」；太大的小組切成「名稱・1/2、2/2」（見 lessons.ts 的 groupedLessons）。 */
export interface LessonGroupDef {id: string; zh: string; en: string; test: RegExp; /** the group that takes what no other group claims */ rest?: true; /** a group of few structures that fit no neighbour: it keeps its own lesson (never joined to another group), however small */ alone?: true}
export type CategoryGroups = Partial<Record<QuizCategory, readonly LessonGroupDef[]>>;
const g = (id: string, zh: string, en: string, test: RegExp): LessonGroupDef => ({id, zh, en, test});
const alone = (id: string, zh: string, en: string, test: RegExp): LessonGroupDef => ({id, zh, en, test, alone: true});
const rest = (id: string, zh: string, en: string, test: RegExp = /(?!)/): LessonGroupDef => ({id, zh, en, test, rest: true});

/** 頭、頸共用一份分組（頭與頸各一張地圖，每張只出自己範圍內的結構）。次序：由淺到深、由外到內。 */
export const headNeckGroups = (part: 'head' | 'neck'): CategoryGroups => ({
  muscle: [
    g('face', '顏面表情肌', 'Muscles of facial expression', part === 'head'
      ? /^(frontalis|occipitalis|procerus|corrugator|buccinator|levator labii|levator anguli oris|zygomaticus|risorius|depressor (anguli|labii|septi)|mentalis|nasalis|temporoparietalis|auricular|transverse part of nasalis|alar part of nasalis|platysma)|orbicularis/
      : /^(frontalis|occipitalis|procerus|corrugator|buccinator|levator labii|levator anguli oris|zygomaticus|risorius|depressor (anguli|labii|septi)|mentalis|nasalis|temporoparietalis|auricular)|orbicularis/),
    g('mastication', '咀嚼肌', 'Muscles of mastication', /^(temporalis|(superficial|deep) part of masseter|masseter|medial pterygoid|(upper|lower) head of lateral pterygoid|lateral pterygoid)/),
    g('eye', '眼外肌', 'Extraocular muscles', /^((superior|inferior|medial|lateral) rectus|(superior|inferior) oblique|levator palpebrae superioris)$/),
    g('tongue', '舌肌與軟顎肌', 'Muscles of the tongue and soft palate', /^(genioglossus|hyoglossus|styloglossus|palatoglossus|uvular muscle|levator veli palatini|tensor veli palatini|intrinsic|lingual)/),
    g('pharynx', '咽肌與喉肌', 'Muscles of the pharynx and larynx', /(pharyngeal constrictor|stylopharyngeus|salpingopharyngeus|palatopharyngeus|arytenoid|cricothyroid|thyro-arytenoid|vocalis|aryepiglottic)/),
    g('anterior-neck', '頸前肌', 'Anterior neck muscles', /^(platysma|digastric|(anterior|posterior) belly of digastric|mylohyoid|geniohyoid|stylohyoid|omohyoid|(superior|inferior) belly of omohyoid|sternohyoid|sternothyroid|thyrohyoid|sternocleidomastoid|(clavicular|sternal) head of sternocleidomastoid)$/),
    g('deep-neck', '頸外側與頸深層肌', 'Lateral and deep neck muscles', /scalen|longus|rectus capitis|intertransvers/),
    g('nuchal-muscles', '頸後深層肌', 'Deep muscles of the back of the neck', /(longissimus|semispinalis|splenius|spinalis|rotator|interspinales|obliquus capitis|levator scapulae|suboccipital)/),
    rest('other-muscles', '其他肌肉', 'Other muscles'),
  ],
  nerve: [
    g('cranial', '腦神經', 'Cranial nerves', /(\((i|ii|iii|iv|v|vi|vii|viii|ix|x|xi|xii)\)$|cochlear nerve|vestibular nerve)/),
    g('orbit-nerves', '眼眶的神經', 'Nerves of the orbit', /(ciliary|oculomotor|ophthalmic|frontal nerve|supra-orbital|supratrochlear|infratrochlear|lacrimal nerve|nasociliary|ethmoidal nerve)/),
    g('trigeminal', '三叉神經的分支', 'Branches of the trigeminal nerve', /(maxillary nerve|mandibular nerve|(sensory|motor) root of trigeminal|alveolar|mental nerve|buccal nerve|lingual nerve|mylohyoid|auriculotemporal|zygomatic|palatine nerve|nasopalatine|pterygopalatine nerve|pharyngeal nerve|meningeal|deep temporal|masseteric|nerve to (the )?(lateral|medial) pterygoid)/),
    g('facial-ganglia', '顏面神經的分支與副交感神經節', 'Branches of the facial nerve and parasympathetic ganglia', /(geniculate|petrosal|pterygoid canal|pterygopalatine ganglion|otic ganglion|submandibular ganglion|chorda tympani)/),
    g('spinal-nerves', '脊神經與頸神經叢', 'Spinal nerves and the cervical plexus', /(spinal nerve|dorsal ramus|suboccipital|greater occipital|third occipital|phrenic|ansa|transverse cervical|supraclavicular)/),
    alone('brachial', '臂神經叢', 'Brachial plexus', /(brachial plexus|(superior|middle|inferior) trunk)/),
    g('neck-nerves', '頸部的神經', 'Nerves of the neck', /(laryngeal|occipital|great auricular|cervical|sympathetic|accessory)/),
    rest('other-nerves', '其他神經', 'Other nerves'),
  ],
  artery: [
    g('neck-arteries', '頸部動脈與頸外動脈分支', 'Neck arteries and branches of the external carotid', /(common carotid|external carotid|superficial cervical|transverse cervical|(superior|inferior) thyroid|ascending pharyngeal|ascending cervical|deep cervical|occipital|posterior auricular|suprahyoid|laryngeal|cricothyroid)/),
    g('face-arteries', '顏面與頭部動脈', 'Arteries of the face and head', /(facial|lingual|labial|angular|lateral nasal|tonsillar|palatine|maxillary|superficial temporal|temporal artery|parietal|submental)/),
    g('internal', '頸內動脈、眼動脈與椎動脈', 'Internal carotid, ophthalmic and vertebral arteries', /(internal carotid|ophthalmic|vertebral|anterior spinal|basilar)/),
    rest('other-arteries', '其他動脈', 'Other arteries'),
  ],
  vein: [
    g('veins', '靜脈', 'Veins', /(vein|sinus|plexus)/),
    rest('other-veins', '其他靜脈', 'Other veins'),
  ],
  bone: [
    g('mandible', '下頜骨', 'Mandible', /(\bmandible\b|mandibular (?!fossa)|coronoid|condylar|mental (protuberance|tubercle)|sublingual fossa|fossa for (the )?sublingual gland|submandibular fossa|fossa for (the )?submandibular gland|mylohyoid (line|groove)|digastric fossa|genial|alveolar|\bramus\b)/),
    g('skull', '顱骨', 'Skull', /(concha|zygomatic|fissure|meatus|acoustic|orbital|palate|choana|aperture|clivus|sella|fossa|cribriform|styloid|temporal|sphenoid|ethmoid|occipital|frontal|parietal|maxilla|nasal bone|lacrimal bone|vomer|mastoid|pterygoid|hypophysial|jugular foramen|skull|cranial|nasion|bregma|lambda|suture|pterion|inion|glabella|nuchal line|palatine bone|crista galli|vertex|articular tubercle)/),
    g('cervical-spine', '頸椎與椎間盤', 'Cervical vertebrae and intervertebral discs', /(\batlas\b|\baxis\b|\bdens\b|vertebra|intervertebral|\bcervical\b)/),
    g('hyoid-spine', '舌骨與頸部的骨', 'Hyoid bone and the bones of the neck', /(\bhyoid\b|manubrium|carotid tubercle|jugular notch)/),
    g('thyroid-marks', '甲狀軟骨的標誌', 'Landmarks of the thyroid cartilage', /(thyroid|cricoid|arytenoid|cartilage)/),
    rest('other-bones', '其他骨', 'Other bones'),
  ],
  ligament: [
    g('eye-ligaments', '眼的韌帶', 'Ligaments of the eye', /(check ligament|suspensory ligament of lens|tarsal plate)/),
    g('throat-ligaments', '喉與咽的韌帶', 'Ligaments of the larynx and pharynx', /(cricopharyngeal|cricothyroid|cricotracheal|thyrohyoid|hyoepiglottic|hyo-epiglottic|vocal|vestibular|stylohyoid) ligament|ligament of (the )?(larynx|pharynx)/),
    g('ligaments', '韌帶與筋膜', 'Ligaments and fasciae', /(ligament|membrane|aponeurosis|fascia|retinaculum|raphe|septum)/),
    rest('other-ligaments', '其他韌帶與筋膜', 'Other ligaments and fasciae'),
  ],
  joint: [
    alone('larynx-joints', '喉的關節與關節韌帶', 'Joints and joint ligaments of the larynx', /(cricoarytenoid|cricothyroid|cricopharyngeal|cricotracheal|thyrohyoid|hyoepiglottic|hyo-epiglottic)/),
    g('joints', '關節', 'Joints', /(joint|capsule|disc|ligament)/),
    rest('other-joints', '其他關節', 'Other joints'),
  ],
  space: [
    g('foramina', '孔與管', 'Foramina and canals', /(foramen|canal|fissure|aperture)/),
    g('suboccipital', '枕下三角', 'Suboccipital triangle', /suboccipital/),
    g('neck-triangles', '頸部三角', 'Triangles of the neck', /triangle/),
    rest('other-spaces', '其他特殊空間與孔', 'Other spaces and openings'),
  ],
  organ: [
    g('salivary', '唾液腺', 'Salivary glands', /(parotid|sublingual|submandibular)/),
    g('oral', '口腔', 'Oral cavity', /(tooth|teeth|gingiva|tongue|\blip\b|frenulum|uvula|foramen cecum|palatoglossal arch|palatopharyngeal arch|isthmus of (the )?fauces)/),
    g('nose', '鼻與鼻竇', 'Nose and paranasal sinuses', /(nasal|external nose|\bnose\b|alar cartilage|septal|sinus|concha|meatus|hiatus|choana)/),
    g('tonsils', '扁桃體', 'Tonsils', /tonsil/),
    g('larynx', '喉與氣管', 'Larynx and trachea', /(cartilage|trachea|epiglott|vocal fold|vestibular fold|conus elasticus|larynx|laryngeal|cricothyroid|thyrohyoid|cricopharyngeal|ligament)/),
    g('pharyngeal-space', '咽與咽後間隙', 'Pharynx and retropharyngeal space', /(retropharyngeal|pharyn|raphe)/),
    alone('nuchal-structures', '頸後的結構', 'Structures of the back of the neck', /(nuchal|trapezius)/),
    g('cranial-fossae', '顱窩', 'Cranial fossae', /cranial fossa/),
    g('fossae', '顳下窩與翼顎窩', 'Infratemporal and pterygopalatine fossae', /(infratemporal fossa|pterygopalatine fossa)/),
    alone('ventricles', '腦室與脈絡叢', 'Ventricles and choroid plexus', /(choroid plexus|ventricle)/),
    g('orbit', '眼眶與眼球', 'Orbit and eyeball', /(lacrimal|tendinous ring|orbit|eyeball|chamber|cornea|sclera|choroid|iris|\blens\b|retina|vitreous|ciliary|ciliaris|tarsal|trochlea)/),
    rest('other-organs', '其他器官結構', 'Other organ structures'),
  ],
  tendon: [
    g('tendons', '肌腱', 'Tendons', /tendon/),
    rest('other-tendons', '其他肌腱', 'Other tendons'),
  ],
});

/** The regions whose map by kind is cut into groups; the others keep the cut by position (every region will get its own table, the head and neck first). */
export const LESSON_GROUPS: Partial<Record<QuizRegionId, CategoryGroups>> = {head: headNeckGroups('head'), neck: headNeckGroups('neck')};
export const hasLessonGroups = (region: QuizRegionId | string | undefined) => !!LESSON_GROUPS[region as QuizRegionId];
/** The group of a structure (by its plain name) in a list of groups: the first group whose test matches, else the `rest` group, else the last one. Returns the index. */
export function groupIndexOf(defs: readonly LessonGroupDef[], plainName: string): number {
  let at = defs.findIndex(d => !d.rest && d.test.test(plainName));
  if (at < 0) at = defs.findIndex(d => d.rest);
  return at < 0 ? defs.length - 1 : at;
}
