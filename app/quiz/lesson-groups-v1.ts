import type {CategoryGroups, LessonGroupDef} from './lesson-groups';

/** The cut of the head and neck by group as it was when it first shipped (#792). Kept only so that progress saved for it is carried over by item name to the current cut (migrateGroupsV2Once): lessons are rebuilt from this table with the old rules (lessons.ts, `legacy`). Never edit. */
const g = (id: string, zh: string, en: string, test: RegExp): LessonGroupDef => ({id, zh, en, test});
const rest = (id: string, zh: string, en: string, test: RegExp = /(?!)/): LessonGroupDef => ({id, zh, en, test, rest: true});

export const headNeckGroupsV1 = (part: 'head' | 'neck'): CategoryGroups => ({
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
    rest('other-muscles', '其他肌肉', 'Other muscles'),
  ],
  nerve: [
    g('cranial', '腦神經', 'Cranial nerves', /\((i|ii|iii|iv|v|vi|vii|viii|ix|x|xi|xii)\)$/),
    g('orbit-nerves', '眼眶的神經', 'Nerves of the orbit', /(ciliary|oculomotor|ophthalmic|frontal nerve|supra-orbital|supratrochlear|infratrochlear|lacrimal nerve|nasociliary|ethmoidal nerve)/),
    g('trigeminal', '三叉神經的分支', 'Branches of the trigeminal nerve', /(maxillary nerve|alveolar|mental nerve|buccal nerve|lingual nerve|mylohyoid|auriculotemporal|zygomatic|palatine nerve|nasopalatine|pterygopalatine nerve|pharyngeal nerve|meningeal|deep temporal|masseteric|nerve to (the )?(lateral|medial) pterygoid)/),
    g('facial-ganglia', '顏面神經的分支與副交感神經節', 'Branches of the facial nerve and parasympathetic ganglia', /(geniculate|petrosal|pterygoid canal|pterygopalatine ganglion|otic ganglion|submandibular ganglion|chorda tympani)/),
    g('neck-nerves', '頸部的神經', 'Nerves of the neck', /(laryngeal|occipital|great auricular|cervical|sympathetic|accessory|phrenic|ansa|transverse cervical|supraclavicular)/),
    rest('other-nerves', '其他神經', 'Other nerves'),
  ],
  artery: [
    g('neck-arteries', '頸部動脈與頸外動脈分支', 'Neck arteries and branches of the external carotid', /(common carotid|external carotid|(superior|inferior) thyroid|ascending pharyngeal|ascending cervical|deep cervical|occipital|posterior auricular|suprahyoid|laryngeal|cricothyroid)/),
    g('face-arteries', '顏面與頭部動脈', 'Arteries of the face and head', /(facial|lingual|labial|angular|lateral nasal|tonsillar|palatine|maxillary|superficial temporal|submental)/),
    g('internal', '頸內動脈、眼動脈與椎動脈', 'Internal carotid, ophthalmic and vertebral arteries', /(internal carotid|ophthalmic|vertebral|anterior spinal|basilar)/),
    rest('other-arteries', '其他動脈', 'Other arteries'),
  ],
  vein: [
    g('veins', '靜脈', 'Veins', /(vein|sinus|plexus)/),
    rest('other-veins', '其他靜脈', 'Other veins'),
  ],
  bone: [
    g('skull', '顱骨', 'Skull', /(concha|zygomatic|fissure|meatus|acoustic|orbital|palate|choana|aperture|clivus|sella|fossa|cribriform|styloid|temporal|sphenoid|ethmoid|occipital|frontal|parietal|maxilla|nasal bone|lacrimal bone|vomer|mastoid|pterygoid|hypophysial|jugular|skull|cranial|nasion|bregma|lambda|suture|pterion|inion|glabella|nuchal)/),
    g('mandible', '下頜骨', 'Mandible', /(mandible|mandibular|coronoid|condylar)/),
    g('hyoid-spine', '舌骨與頸部的骨', 'Hyoid bone and the bones of the neck', /(hyoid|axis|dens|atlas|vertebra|manubrium|cervical)/),
    g('thyroid-marks', '甲狀軟骨的標誌', 'Landmarks of the thyroid cartilage', /(thyroid|cricoid|arytenoid|cartilage)/),
    rest('other-bones', '其他骨', 'Other bones'),
  ],
  ligament: [
    g('ligaments', '韌帶與筋膜', 'Ligaments and fasciae', /(ligament|membrane|aponeurosis|fascia|retinaculum|raphe|septum)/),
    rest('other-ligaments', '其他韌帶與筋膜', 'Other ligaments and fasciae'),
  ],
  joint: [
    g('joints', '關節', 'Joints', /(joint|capsule|disc|ligament)/),
    rest('other-joints', '其他關節', 'Other joints'),
  ],
  space: [
    g('foramina', '孔與管', 'Foramina and canals', /(foramen|canal|fissure|aperture)/),
    g('neck-triangles', '頸部三角', 'Triangles of the neck', /triangle/),
    rest('other-spaces', '其他特殊空間與孔', 'Other spaces and openings'),
  ],
  organ: [
    g('salivary', '唾液腺', 'Salivary glands', /(parotid|sublingual|submandibular)/),
    g('nose', '鼻與鼻竇', 'Nose and paranasal sinuses', /(nasal|sinus|concha|meatus|hiatus|choana)/),
    g('tonsils', '扁桃體', 'Tonsils', /tonsil/),
    g('cranial-fossae', '顱窩', 'Cranial fossae', /cranial fossa/),
    g('fossae', '顳下窩與翼顎窩', 'Infratemporal and pterygopalatine fossae', /(infratemporal fossa|pterygopalatine fossa)/),
    g('orbit', '眼眶的結構', 'Structures of the orbit', /(lacrimal|tendinous ring|orbit)/),
    g('larynx', '喉與氣管', 'Larynx and trachea', /(cartilage|trachea|epiglottis|vocal fold|vestibular fold|conus elasticus|larynx|laryngeal)/),
    g('pharyngeal-space', '咽後間隙', 'Retropharyngeal space', /(retropharyngeal|pharyn)/),
    rest('other-organs', '其他器官結構', 'Other organ structures'),
  ],
  tendon: [
    g('tendons', '肌腱', 'Tendons', /tendon/),
    rest('other-tendons', '其他肌腱', 'Other tendons'),
  ],
});


export const LESSON_GROUPS_V1: Partial<Record<'head' | 'neck', CategoryGroups>> = {head: headNeckGroupsV1('head'), neck: headNeckGroupsV1('neck')};
