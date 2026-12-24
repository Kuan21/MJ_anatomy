import {scopeOf} from '../mj-scope';
import {groupOn, isGroupedRegion} from './extended-groups';
import {TENDON_OWNERS} from '../mj-tendon-owners';
import type {BrainLayer} from './brain';
import {headNeckSection, type HeadNeckLayer} from './headneck';
import {ORGAN_IDS, type OrganId} from '../organ/organ-ids';
import {organQuizRegion} from './organs';
import {EAR_CORE, type EarLayer} from './ear';
import {EYE_CORE, type EyeLayer} from './eye';
import {ABDOMEN_CORE, PELVIS_CORE, TRUNK_IMPORTS, TRUNK_IMPORT_WHOLES, TRUNK_IMPORT_PARTS_EXTENDED, coreKey} from './trunk-core';
import {abdomenSection, pelvisSection, type TrunkLayer} from './trunk';
export type QuizSystem = 'skeletal' | 'muscular' | 'tendon' | 'nervous' | 'arterial' | 'venous' | 'cardiac' | 'respiratory' | 'brain' | 'headorgan' | 'ear' | 'eye' | 'trunkorgan' | 'joint' | 'space' | 'viscera';
export type QuizRegionId = 'lower-limb' | 'upper-limb' | 'thorax' | 'back' | 'heart' | 'lung' | 'brain' | 'ear' | 'eye' | 'head-neck' | 'head' | 'neck' | 'abdomen' | 'pelvis' | OrganId;
/** Section ids are region specific ('hip', 'thigh'… for the leg; 'shoulder', 'arm'… for the arm; 'cage', 'wall'… for the thorax). */
export type QuizSection = string;
export type QuizSide = 'right' | 'left' | 'both';
/** Paired structures are left/right; unpaired ones (sternum, vertebrae, aorta, azygos vein…) are 'midline' and appear for either side. */
export type StructureSide = 'left' | 'right' | 'midline';
export type Bounds = [number[], number[]];

export const QUIZ_SYSTEMS: {id: QuizSystem; label: string; english: string; color: string}[] = [
  {id: 'skeletal', label: '骨骼', english: 'Bones', color: '#d6c4a4'},
  {id: 'muscular', label: '肌肉', english: 'Muscles', color: '#bb7067'},
  {id: 'tendon', label: '肌腱', english: 'Tendons', color: '#d9d9d0'},
  {id: 'nervous', label: '神經', english: 'Nerves', color: '#e4ba4b'},
  {id: 'arterial', label: '動脈', english: 'Arteries', color: '#bf5363'},
  {id: 'venous', label: '靜脈', english: 'Veins', color: '#6399bc'},
  // Heart quiz only: chambers, papillary muscles and valve leaflets.
  {id: 'cardiac', label: '心臟構造', english: 'Heart structures', color: '#d98a85'},
  // Lung quiz only: the surface marks of the lungs, the lobes and the main bronchi.
  {id: 'respiratory', label: '肺表面與氣道', english: 'Lung surface and airway', color: '#c98a8f'},
  // Brain quiz only: the structures of the brain package that are not vessels or cranial nerve roots (cortex, nuclei, ventricles, white matter, brainstem, cerebellum); see app/quiz/brain.ts.
  {id: 'brain', label: '腦構造', english: 'Brain structures', color: '#cdaaa6'},
  // Organ quizzes of the viscera detail modes (stomach, …): the organ's own meshes and surface markings; see app/quiz/organs.ts.
  {id: 'viscera', label: '內臟器官構造', english: 'Visceral organ structures', color: '#d9a08f'},
  // Head-and-neck quiz only: the organs of the head and neck that are not bones, muscles, nerves or vessels (eyeball and lacrimal apparatus, tongue, teeth, glands, larynx cartilages, nasal cartilages) and the ligaments and membranes of the larynx, pharynx and orbit.
  {id: 'headorgan', label: '頭頸器官構造', english: 'Head and neck organ structures', color: '#d9a49a'},
  // Ear quiz only: the structures of the ear detail model that are not bones or nerves (auricle, tympanic membrane, bony and membranous labyrinth); see app/mj-ear-atlas.ts.
  {id: 'ear', label: '耳構造', english: 'Ear structures', color: '#d9b4a4'},
  // Eye quiz only: the structures of the eye detail model that are not bones, muscles, nerves or the ophthalmic artery (eyelids, lacrimal apparatus, the coats and contents of the globe); see app/mj-eye-atlas.ts.
  {id: 'eye', label: '眼構造', english: 'Eye structures', color: '#c9a7b4'},
  // Abdomen and pelvis quizzes: the organs, peritoneal folds, ligaments, fasciae and cavities of the trunk that the main site draws (digestive tract, gallbladder, pancreas, spleen, kidney, ureter, adrenal, bladder, genital organs); see app/quiz/trunk.ts.
  {id: 'trunkorgan', label: '腹盆器官構造', english: 'Abdominal and pelvic structures', color: '#c98f8a'},
  // Joint soft tissue (capsules, labra, menisci, articular discs, joint ligaments); the pool is built by app/quiz/joints.ts.
  {id: 'joint', label: '關節構造', english: 'Joint structures', color: '#8fb4be'},
  // A special space or opening of a limb (quadrangular space, femoral triangle…): it has no mesh of its own; a question shows the structures that bound it and pass through it (QuizStructure.members).
  {id: 'space', label: '特殊空間與孔', english: 'Spaces and openings', color: '#8fa7a0'},
];
export interface QuizSectionDef {id: string; label: string; english: string; range: [number, number]}
export interface QuizRegionDef {
  id: QuizRegionId;
  /** The group of the chooser of every mode: 'organ' regions are listed under Organs, 'region' (or omitted) ones under Body regions. */
  group?: 'region' | 'organ';
  /** Not listed in the choosers (the question bank behind the views below). */
  hidden?: boolean;
  /** A view of another region's question bank: the same file, only the structures of one part asked (頭 and 頸 of the head-and-neck bank, app/quiz/headneck-part.ts). */
  view?: {of: QuizRegionId; part: 'head' | 'neck'};
  label: string;
  english: string;
  /** Header tag, catalogue file and route. */
  tag: string;
  file: string;
  hash: string;
  atlasHash: string;
  /** Short lines for the setup page. */
  headline: [string, string];
  description: [string, string];
  scope: string;
  /** View the model opens in; the back quiz starts from behind. */
  defaultView?: 'front' | 'back' | 'medial' | 'side';
  /** Side selected when the setup page opens (the back is symmetric, so both sides). */
  defaultSide?: QuizSide;
  /** Systems offered on the setup page; omitted = the five body-system chips (not the heart or lung structures). */
  systems?: QuizSystem[];
  /** Framing of the section box: half-width in x (per side) and the z range in metres. */
  frame: {x: number; z: [number, number]; footZ?: number; organ?: boolean; /** closest the camera frames the box (metres); the body-sized default is 0.28 */ minDistance?: number; /** a fixed box the question view frames (min and max corner, metres), instead of the side/range box; the target is always inside it */ box?: [number[], number[]]};
  sections: QuizSectionDef[];
}
const LOWER_SECTIONS: QuizSectionDef[] = [
  {id: 'all', label: '全部下肢', english: 'Lower limb', range: [0, 1.13]},
  {id: 'hip', label: '臀部・髖', english: 'Gluteal & hip', range: [.75, 1.13]},
  {id: 'thigh', label: '大腿', english: 'Thigh', range: [.43, .96]},
  {id: 'knee', label: '膝', english: 'Knee', range: [.34, .58]},
  {id: 'leg', label: '小腿', english: 'Leg', range: [.08, .54]},
  {id: 'foot', label: '踝・足', english: 'Ankle & foot', range: [0, .23]},
];
const UPPER_SECTIONS: QuizSectionDef[] = [
  {id: 'all', label: '全部上肢', english: 'Upper limb', range: [.66, 1.47]},
  {id: 'shoulder', label: '肩帶・肩', english: 'Shoulder girdle', range: [1.2, 1.47]},
  {id: 'arm', label: '上臂', english: 'Arm', range: [1.04, 1.42]},
  {id: 'elbow', label: '肘', english: 'Elbow', range: [.98, 1.2]},
  {id: 'forearm', label: '前臂', english: 'Forearm', range: [.84, 1.16]},
  {id: 'hand', label: '腕・手', english: 'Wrist & hand', range: [.66, .93]},
];
const THORAX_SECTIONS: QuizSectionDef[] = [
  {id: 'all', label: '全部胸腔', english: 'Thorax', range: [1.04, 1.5]},
  {id: 'cage', label: '胸廓骨架', english: 'Bony thorax', range: [1.04, 1.5]},
  {id: 'wall', label: '胸壁・呼吸肌', english: 'Chest wall & breathing muscles', range: [1.04, 1.5]},
  {id: 'vessels', label: '縱膈・大血管', english: 'Mediastinum & great vessels', range: [1.04, 1.5]},
  {id: 'intercostal', label: '肋間與胸壁血管神經', english: 'Intercostal & chest-wall vessels and nerves', range: [1.04, 1.5]},
];
const BACK_SECTIONS: QuizSectionDef[] = [
  {id: 'all', label: '全部背部', english: 'Back', range: [.78, 1.68]},
  {id: 'superficial', label: '淺層背肌', english: 'Superficial back muscles', range: [.85, 1.62]},
  {id: 'intermediate', label: '中層背肌', english: 'Intermediate back muscles', range: [.95, 1.5]},
  {id: 'deep', label: '深層固有背肌', english: 'Deep (intrinsic) back muscles', range: [.78, 1.68]},
  {id: 'suboccipital', label: '枕下區', english: 'Suboccipital region', range: [1.5, 1.68]},
  {id: 'neurovascular', label: '背部神經與血管', english: 'Nerves and vessels of the back', range: [.78, 1.68]},
];
/** Question scope: any combination of these nine categories, crossed freely with region (section) and side. */
export type QuizCategory = 'bone' | 'muscle' | 'tendon' | 'nerve' | 'artery' | 'vein' | 'ligament' | 'joint' | 'space' | 'organ';
export const QUIZ_CATEGORIES: {id: QuizCategory; label: string; english: string; color: string; note: string}[] = [
  {id: 'bone', label: '骨', english: 'Bones', color: '#d6c4a4', note: '含骨性標記'},
  {id: 'muscle', label: '肌肉', english: 'Muscles', color: '#bb7067', note: ''},
  {id: 'tendon', label: '肌腱', english: 'Tendons', color: '#d9d9d0', note: ''},
  {id: 'nerve', label: '神經', english: 'Nerves', color: '#e4ba4b', note: ''},
  {id: 'artery', label: '動脈', english: 'Arteries', color: '#bf5363', note: ''},
  {id: 'vein', label: '靜脈', english: 'Veins', color: '#6399bc', note: ''},
  {id: 'ligament', label: '韌帶與筋膜', english: 'Ligaments and fasciae', color: '#c9b98a', note: ''},
  {id: 'joint', label: '關節', english: 'Joints', color: '#8fb4be', note: '關節囊、關節盤、半月板、盂唇與關節韌帶'},
  {id: 'space', label: '特殊空間與孔', english: 'Spaces and openings', color: '#8fa7a0', note: '四肢的特殊空間：腋窩、四邊孔、肘窩、股三角、膕窩、跗管等'},
  {id: 'organ', label: '器官結構', english: 'Organ structures', color: '#d98a85', note: '心臟內部、肺的壓跡與肺門、腦的皮質與核團、頭頸的眼、舌、牙、喉軟骨等'},
];
const SPACE_NAME = /quadrangular space|quadrilateral space|triangular space|triangular interval|anatomical snuffbox|snuff ?box|tarsal tunnel|carpal tunnel|cubital fossa|popliteal fossa|femoral triangle|adductor canal|(?<![a-z])axilla\b|foramen|hiatus|canal\b/i;
const LIGAMENT_NAME = /ligament|fascia|retinaculum|aponeurosis|membrane|septum|raphe|capsule/i;
const TRUNK_LIGAMENT_NAME = /ligament|fascia|aponeurosis|membrane|septum|raphe|sheath|mesentery|mesocolon|mesoappendix|mesovarium|mesosalpinx|omentum|linea alba|fold|peritoneum|tendon/i;
const TRUNK_SPACE_NAME = /hiatus|canal\b|ring\b|pouch|fossa|recess|space|cavity|triangle|opening|foramen/i;
const SYSTEM_CATEGORY: Record<QuizSystem, QuizCategory> = {skeletal: 'bone', muscular: 'muscle', tendon: 'tendon', nervous: 'nerve', arterial: 'artery', venous: 'vein', cardiac: 'organ', respiratory: 'organ', brain: 'organ', headorgan: 'organ', viscera: 'organ', ear: 'organ', eye: 'organ', trunkorgan: 'organ', joint: 'joint', space: 'space'};
/** One category per structure: spaces and ligaments are recognised by name; every other structure follows its body system. */
export function categoryOf(structure: {name: string; system: QuizSystem}): QuizCategory {
  // Joint soft tissue is 'joint' only; the name rules below never reach it, and they never produce 'joint'.
  // the ligaments of the larynx and pharynx are ligaments, even where the model files them under the joints
  if (structure.system === 'joint' && /(cricopharyngeal|cricothyroid|cricotracheal|thyrohyoid|hyoepiglottic|hyo-epiglottic) ligament/i.test(structure.name)) return 'ligament';
  if (structure.system === 'joint') return 'joint';
  if (structure.system === 'space') return 'space';
  if (structure.system === 'muscular' || structure.system === 'skeletal') {
    if (SPACE_NAME.test(structure.name) && !/^(?:left |right )?(?:intervertebral|neural) /i.test(structure.name)) return 'space';
    if (LIGAMENT_NAME.test(structure.name) && !/tensor fasciae|membranous/i.test(structure.name)) return 'ligament';
  }
  if (structure.system === 'respiratory' && /ligament/i.test(structure.name)) return 'ligament';
  // the choroid plexus is a tissue of the ventricles, not a nerve: it is an organ structure (taught with the ventricles)
  if (structure.system === 'nervous' && /choroid plexus/i.test(structure.name)) return 'organ';
  // head and neck: the ligaments, membranes, raphes and aponeurosis among the organ structures (stylohyoid ligament, thyrohyoid membrane, pharyngeal raphe, epicranial aponeurosis…); the check and suspensory ligaments of the eye too
  if (structure.system === 'headorgan' && LIGAMENT_NAME.test(structure.name)) return 'ligament';
  // eye model: the check ligaments, the suspensory ligament of the lens and the common tendinous ring
  // the openings of the orbit (optic canal, orbital fissures, foramina) are marked on the bone surface
  if (structure.system === 'eye' && /foramen|canal\b|fissure|notch/i.test(structure.name) && !/sinus/i.test(structure.name)) return 'space';
  if (structure.system === 'eye' && (LIGAMENT_NAME.test(structure.name) || /tendinous ring/i.test(structure.name))) return 'ligament';
  // abdomen and pelvis: the peritoneal folds, ligaments, fasciae and sheaths among the organ structures; the hiatuses, canals, rings and pouches
  if (structure.system === 'trunkorgan') {
    if (TRUNK_SPACE_NAME.test(structure.name)) return 'space';
    if (TRUNK_LIGAMENT_NAME.test(structure.name)) return 'ligament';
  }
  return SYSTEM_CATEGORY[structure.system];
}
export const QUIZ_REGIONS = {
  'lower-limb': {
    id: 'lower-limb', label: '下肢', english: 'Lower limb', tag: '下肢篇', file: 'quiz-lower.json', hash: '#/quiz/lower-limb', atlasHash: '#/atlas/lower',
    headline: ['看名稱，', '點出位置。'], description: ['由臀部到足部，在 3D 模型上練習辨認。', '每答一題，立即顯示正確位置與資料卡。'],
    scope: '採用現有圖譜的固定解剖姿勢。題目只涵蓋已有模型的構造；神經、動脈與靜脈可以獨立練習。',
    frame: {x: .19, z: [-.13, .09], footZ: .19}, sections: LOWER_SECTIONS,
    // tendons are asked in the upper and lower limb; the thorax and back get them in later batches
    systems: ['skeletal', 'muscular', 'tendon', 'nervous', 'arterial', 'venous'],
  },
  'upper-limb': {
    id: 'upper-limb', label: '上肢', english: 'Upper limb', tag: '上肢篇', file: 'quiz-upper.json', hash: '#/quiz/upper-limb', atlasHash: '#/atlas/upper',
    headline: ['看名稱，', '點出位置。'], description: ['由肩帶到手指，在 3D 模型上練習辨認。', '每答一題，立即顯示正確位置與資料卡。'],
    scope: '採用現有圖譜的固定解剖姿勢。題目涵蓋肩帶、上臂、肘、前臂與手；神經、動脈與靜脈可以獨立練習。',
    frame: {x: .37, z: [-.13, .13]}, sections: UPPER_SECTIONS,
  },
  thorax: {
    id: 'thorax', label: '胸腔', english: 'Thorax', tag: '胸腔篇', file: 'quiz-thorax.json', hash: '#/quiz/thorax', atlasHash: '#/atlas/whole',
    headline: ['看名稱，', '點出位置。'], description: ['由胸廓骨架到縱膈大血管，在 3D 模型上練習辨認。', '每答一題，立即顯示正確位置與資料卡。'],
    scope: '採用現有圖譜的固定解剖姿勢。題目只涵蓋胸腔內外已有模型的主要構造（不含器官內部分支）；神經、動脈與靜脈可以獨立練習。',
    frame: {x: .24, z: [-.13, .15]}, sections: THORAX_SECTIONS,
    systems: ['skeletal', 'muscular', 'nervous', 'arterial', 'venous'],
  },
} as Record<QuizRegionId, QuizRegionDef>;
QUIZ_REGIONS.back = {
  id: 'back', label: '背部', english: 'Back', tag: '背部篇', file: 'quiz-back.json', hash: '#/quiz/back', atlasHash: '#/atlas/whole',
  headline: ['看名稱，', '點出位置。'], description: ['由淺層到深層背肌，連同枕下區的神經與血管，在 3D 模型上練習辨認。', '每答一題，立即顯示正確位置與資料卡。'],
  scope: '採用現有圖譜的固定解剖姿勢，預設由後方觀看。題目涵蓋斜方肌、闊背肌、提肩胛肌、大小菱形肌、後上下鋸肌、夾肌、豎脊肌群、橫棘肌群、枕下肌群，以及模型中已有的相關神經與血管；枕下神經、枕大神經、第三枕神經、枕小神經、耳大神經與枕下靜脈叢因公開模型沒有，為沿教科書走行建立的示意管狀模型（資料卡標示「示意模型」）；胸椎以下的背支神經未收錄，不會出題。',
  defaultView: 'back', defaultSide: 'both',
  frame: {x: .26, z: [-.17, .12]}, sections: BACK_SECTIONS,
  systems: ['skeletal', 'muscular', 'nervous', 'arterial', 'venous'],
};
const HEART_SECTIONS: QuizSectionDef[] = [
  {id: 'all', label: '全部心臟', english: 'Heart', range: [1.2, 1.42]},
  {id: 'chambers', label: '心腔', english: 'Chambers', range: [1.2, 1.42]},
  {id: 'papillary', label: '乳突肌', english: 'Papillary muscles', range: [1.2, 1.42]},
  {id: 'valves', label: '瓣膜與腱索', english: 'Valves and chordae tendineae', range: [1.2, 1.42]},
  {id: 'coronary', label: '冠狀動脈', english: 'Coronary arteries', range: [1.2, 1.42]},
  {id: 'veins', label: '心臟靜脈', english: 'Cardiac veins', range: [1.2, 1.42]},
  {id: 'vessels', label: '相連大血管', english: 'Great vessels', range: [1.2, 1.42]},
  {id: 'interior', label: '腔內構造（示意構造）', english: 'Internal structures (schematic)', range: [1.2, 1.42]},
  {id: 'pericardium', label: '心包膜', english: 'Pericardium', range: [1.2, 1.42]},
];
QUIZ_REGIONS.heart = {
  id: 'heart', group: 'organ', label: '心臟', english: 'Heart', tag: '心臟篇', file: 'quiz-heart.json', hash: '#/quiz/heart', atlasHash: '#/organ/heart',
  headline: ['看名稱，', '點出位置。'], description: ['由心腔、瓣膜、乳突肌到冠狀動脈，在 3D 心臟模型上練習辨認。', '每答一題，立即顯示正確位置與說明。'],
  scope: '採用心臟詳細模型。房室瓣（二尖瓣、三尖瓣）的瓣葉、乳突肌與腱索是依房室環與來源模型位置生成的示意模型，腱索可單獨作答；乳突肌與瓣膜位於心腔內，題目開始時心腔已先移開，可用「移開遮擋」再調整。腔內構造（界嵴、梳狀肌、卵圓窩、節制索、室上嵴、肉柱等）與兩個心包竇是依解剖知識補建的示意模型，資料卡標示「示意構造」。傳導系統不在範圍內，不會出題。',
  defaultView: 'front', defaultSide: 'both', systems: ['cardiac', 'arterial', 'venous'],
  frame: {x: .075, z: [-.06, .09]}, sections: HEART_SECTIONS,
};
const LUNG_SECTIONS: QuizSectionDef[] = [
  {id: 'all', label: '全部肺表面與肺門', english: 'Lung surface and hilum', range: [1.15, 1.45]},
  {id: 'impressions', label: '壓跡與溝', english: 'Impressions, grooves and contact areas', range: [1.15, 1.45]},
  {id: 'features', label: '尖、緣、面、裂、切跡與舌葉', english: 'Apex, borders, surfaces, fissures, notch and lingula', range: [1.15, 1.45]},
  {id: 'hilum', label: '肺門', english: 'Hilum', range: [1.15, 1.45]},
];
QUIZ_REGIONS.lung = {
  id: 'lung', group: 'organ', label: '肺', english: 'Lungs', tag: '肺篇', file: 'quiz-lung.json', hash: '#/quiz/lung', atlasHash: '#/atlas/whole',
  headline: ['看名稱，', '點出位置。'], description: ['由肺的壓跡、溝、緣、裂到肺門，在 3D 肺模型上練習辨認。', '每答一題，立即顯示正確位置與資料卡。'],
  scope: '題目只涵蓋模型中真正有的肺表面面片（由肺葉表面依相鄰構造切出，邊界為近似）與肺門構造（主支氣管、肺動脈、肺靜脈、支氣管動脈）。右上葉支氣管、中間支氣管、肺門淋巴結與肺門處的胸膜返折模型沒有，不出題；肺內的支氣管樹與肺血管不在範圍內。',
  defaultView: 'medial', defaultSide: 'right', systems: ['respiratory', 'arterial', 'venous'],
  frame: {x: .13, z: [-.1, .11]}, sections: LUNG_SECTIONS,
};
const BRAIN_RANGE: [number, number] = [1.485, 1.702];
const BRAIN_SECTIONS: QuizSectionDef[] = [
  {id: 'all', label: '全部腦', english: 'Brain', range: BRAIN_RANGE},
  {id: 'frontal', label: '額葉', english: 'Frontal lobe', range: BRAIN_RANGE},
  {id: 'parietal', label: '頂葉', english: 'Parietal lobe', range: BRAIN_RANGE},
  {id: 'temporal', label: '顳葉', english: 'Temporal lobe', range: BRAIN_RANGE},
  {id: 'occipital', label: '枕葉', english: 'Occipital lobe', range: BRAIN_RANGE},
  {id: 'limbic', label: '邊緣葉、腦島與葉間溝', english: 'Limbic lobe, insula and interlobar sulci', range: BRAIN_RANGE},
  {id: 'basal', label: '基底核與深部灰質', english: 'Basal nuclei and deep grey matter', range: BRAIN_RANGE},
  {id: 'diencephalon', label: '間腦（視丘與下視丘）', english: 'Diencephalon', range: BRAIN_RANGE},
  {id: 'ventricles', label: '腦室與脈絡叢', english: 'Ventricles and choroid plexus', range: BRAIN_RANGE},
  {id: 'white', label: '白質纖維束與連合', english: 'White-matter tracts and commissures', range: BRAIN_RANGE},
  {id: 'brainstem', label: '腦幹', english: 'Brainstem', range: BRAIN_RANGE},
  {id: 'cerebellum', label: '小腦', english: 'Cerebellum', range: BRAIN_RANGE},
  {id: 'cranial', label: '腦神經根', english: 'Cranial nerve roots', range: BRAIN_RANGE},
  {id: 'vessels', label: '腦血管', english: 'Cerebral arteries and veins', range: BRAIN_RANGE},
];
QUIZ_REGIONS.brain = {
  id: 'brain', group: 'organ', label: '腦', english: 'Brain', tag: '腦篇', file: 'quiz-brain.json', hash: '#/quiz/brain', atlasHash: '#/organ/brain',
  headline: ['看名稱，', '點出位置。'], description: ['由大腦皮質、深部核團、腦室、白質纖維束、腦幹與小腦，到腦神經根與腦血管，在 3D 腦模型上練習辨認。', '每答一題，立即顯示正確位置與資料卡。'],
  scope: '採用腦部詳細模型。題目只涵蓋模型中真正有的網格：腦膜、顱外的腦神經分支與主站畫面上的示意形狀不出題。題目是深部構造（基底核、視丘、腦室、白質纖維束、腦幹核團、海馬）時，大腦皮質、小腦與包覆的大塊構造會改為淡色半透明，穿過該構造的纖維束也一併淡化，目標可以直接看見並點選；腦葉的內側面請改選單側，再用「內側面」視角觀看。',
  defaultView: 'side', defaultSide: 'right', systems: ['brain', 'nervous', 'arterial', 'venous'],
  frame: {x: .08, z: [-.11, .1]}, sections: BRAIN_SECTIONS,
};
const EAR_RANGE: [number, number] = [1.555, 1.62];
const EAR_SECTIONS: QuizSectionDef[] = [
  {id: 'all', label: '全部耳', english: 'Ear', range: EAR_RANGE},
  {id: 'outer', label: '外耳', english: 'Outer ear', range: EAR_RANGE},
  {id: 'middle', label: '中耳', english: 'Middle ear', range: EAR_RANGE},
  {id: 'bony', label: '骨性迷路', english: 'Bony labyrinth', range: EAR_RANGE},
  {id: 'membranous', label: '膜性迷路', english: 'Membranous labyrinth', range: EAR_RANGE},
  {id: 'nerves', label: '耳內神經', english: 'Nerves of the ear', range: EAR_RANGE},
];
QUIZ_REGIONS.ear = {
  id: 'ear', group: 'organ', label: '耳', english: 'Ear', tag: '耳篇', file: 'quiz-ear.json', hash: '#/quiz/ear', atlasHash: '#/organ/ear',
  headline: ['看名稱，', '點出位置。'], description: ['由耳廓、鼓膜與三塊聽小骨，到骨性迷路、膜性迷路與耳內的神經，在 3D 耳模型上練習辨認。', '每答一題，立即顯示正確位置與資料卡。'],
  scope: '採用耳部詳細模型（右耳）。題目只涵蓋模型中真正有的網格：外耳道與耳咽管是示意管道、卵圓窗與圓窗是標在骨面上的色塊，都不出題；鼓室腔、鼓膜張肌、鐙骨肌、耳蝸管、內淋巴囊、前庭神經、前庭耳蝸神經與各神經節沒有網格，也不出題。題目是內層構造時，位於它外側的構造會變成淡淡的玻璃。',
  defaultView: 'side', defaultSide: 'right', systems: ['skeletal', 'nervous', 'ear'],
  frame: {x: .09, z: [-.04, .015], minDistance: .01, box: [[-.047, 1.569, -.021], [-.014, 1.598, .002]]}, sections: EAR_SECTIONS,
};
const EYE_RANGE: [number, number] = [1.54, 1.71];
const EYE_SECTIONS: QuizSectionDef[] = [
  {id: 'all', label: '全部眼', english: 'Eye', range: EYE_RANGE},
  {id: 'orbit', label: '眼眶骨', english: 'Bony orbit', range: EYE_RANGE},
  {id: 'adnexa', label: '眼瞼與淚器', english: 'Eyelids and lacrimal apparatus', range: EYE_RANGE},
  {id: 'muscles', label: '眼外肌', english: 'Extraocular muscles', range: EYE_RANGE},
  {id: 'nerves', label: '眼眶神經與血管', english: 'Orbital nerves and vessels', range: EYE_RANGE},
  {id: 'visual', label: '視神經與視覺路徑', english: 'Optic nerve and visual pathway', range: EYE_RANGE},
  {id: 'wall', label: '眼球壁', english: 'Wall of the eyeball', range: EYE_RANGE},
  {id: 'retina', label: '視網膜', english: 'Retina', range: EYE_RANGE},
  {id: 'lens', label: '水晶體與眼內液', english: 'Lens and ocular media', range: EYE_RANGE},
];
QUIZ_REGIONS.eye = {
  id: 'eye', group: 'organ', label: '眼', english: 'Eye', tag: '眼篇', file: 'quiz-eye.json', hash: '#/quiz/eye', atlasHash: '#/organ/eye',
  headline: ['看名稱，', '點出位置。'], description: ['由眼眶骨、眼瞼與淚器、眼外肌與眼眶神經，到眼球各層、水晶體與視覺路徑，在 3D 眼模型上練習辨認。', '每答一題，立即顯示正確位置與資料卡。'],
  scope: '採用眼部詳細模型（左側眼眶）。眼眶的孔、管與裂是標在骨面上的位置，題目以骨面上的一小片色塊表示。題目是較深層的構造時，位於它外側的構造會變成淡淡的玻璃；房水與玻璃體本身透明，除了自己是題目之外一律淡化。',
  defaultView: 'side', defaultSide: 'left', systems: ['skeletal', 'muscular', 'nervous', 'arterial', 'eye', 'brain'],
  frame: {x: .06, z: [-.03, .085], minDistance: .012, box: [[.002, 1.562, 0], [.056, 1.632, .082]]}, sections: EYE_SECTIONS,
};
const HN_RANGE: [number, number] = [1.4, 1.72];
const HEAD_NECK_SECTIONS: QuizSectionDef[] = [
  {id: 'all', label: '全部頭頸', english: 'Head and neck', range: HN_RANGE},
  {id: 'skull', label: '顱骨與下頜', english: 'Skull and mandible', range: [1.49, 1.72]},
  {id: 'cervical', label: '頸椎與舌骨', english: 'Cervical vertebrae and hyoid bone', range: [1.4, 1.58]},
  {id: 'face', label: '面部與咀嚼肌', english: 'Facial and masticatory muscles', range: [1.49, 1.7]},
  {id: 'neck', label: '頸部肌肉', english: 'Neck muscles', range: [1.4, 1.58]},
  {id: 'orbit', label: '眼與眼眶', english: 'Eye and orbit', range: [1.56, 1.64]},
  {id: 'oral', label: '口、鼻、咽與喉', english: 'Mouth, nose, pharynx and larynx', range: [1.44, 1.6]},
  {id: 'nerves', label: '腦神經與頸神經', english: 'Cranial and cervical nerves', range: HN_RANGE},
  {id: 'vessels', label: '頭頸血管', english: 'Vessels of the head and neck', range: HN_RANGE},
];
QUIZ_REGIONS['head-neck'] = {
  id: 'head-neck', label: '頭頸', english: 'Head and neck', tag: '頭頸篇', file: 'quiz-head-neck.json', hash: '#/quiz/head-neck', atlasHash: '#/atlas/whole',
  headline: ['看名稱，', '點出位置。'], description: ['由顱骨、面部與頸部肌肉、腦神經，到頭頸血管與眼、口、喉的構造，在 3D 模型上練習辨認。', '每答一題，立即顯示正確位置與資料卡。'],
  scope: '採用現有圖譜的固定解剖姿勢，預設由前方觀看。題目只涵蓋主站已有的頭頸構造；腦的構造另有獨立的「腦」Quiz，這裡不重複。模型沒有的構造（例如顏面動脈、腮腺、甲狀腺）不會出題。眼球內部的構造（水晶體、虹膜、玻璃體等）題目開始時，外層的鞏膜與角膜會變成淡色半透明。',
  defaultView: 'front', defaultSide: 'right', systems: ['skeletal', 'muscular', 'nervous', 'arterial', 'venous', 'headorgan', 'joint', 'space'],
  frame: {x: .11, z: [-.12, .1]}, sections: HEAD_NECK_SECTIONS,
};
// 頭 and 頸: two ranges over the head-and-neck bank (the setup, learning and exam pages list these two; 'head-neck' stays as the bank, hidden from the choosers).
QUIZ_REGIONS['head-neck'].hidden = true;
const HEAD_SECTION_IDS = ['all', 'skull', 'face', 'orbit', 'oral', 'nerves', 'vessels'], NECK_SECTION_IDS = ['all', 'cervical', 'neck', 'oral', 'nerves', 'vessels'];
QUIZ_REGIONS.head = {
  ...QUIZ_REGIONS['head-neck'], id: 'head', hidden: false, view: {of: 'head-neck', part: 'head'}, label: '頭', english: 'Head', tag: '頭篇', hash: '#/quiz/head',
  description: ['由顱骨、面部肌肉、眼與眼眶，到口、鼻與頭部的腦神經與血管，在 3D 模型上練習辨認。', '每答一題，立即顯示正確位置與資料卡。'],
  sections: HEAD_NECK_SECTIONS.filter(x => HEAD_SECTION_IDS.includes(x.id)).map(x => x.id === 'all' ? {...x, label: '全部頭', english: 'Head'} : x.id === 'oral' ? {...x, label: '口與鼻', english: 'Mouth and nose'} : x.id === 'nerves' ? {...x, label: '腦神經', english: 'Cranial nerves'} : x.id === 'vessels' ? {...x, label: '頭部血管', english: 'Vessels of the head'} : x),
};
QUIZ_REGIONS.neck = {
  ...QUIZ_REGIONS['head-neck'], id: 'neck', hidden: false, view: {of: 'head-neck', part: 'neck'}, label: '頸', english: 'Neck', tag: '頸篇', hash: '#/quiz/neck',
  description: ['由頸椎與舌骨、頸部肌肉、咽與喉，到頸神經與頸部血管，在 3D 模型上練習辨認。', '每答一題，立即顯示正確位置與資料卡。'],
  sections: HEAD_NECK_SECTIONS.filter(x => NECK_SECTION_IDS.includes(x.id)).map(x => x.id === 'all' ? {...x, label: '全部頸', english: 'Neck'} : x.id === 'oral' ? {...x, label: '咽與喉', english: 'Pharynx and larynx'} : x.id === 'nerves' ? {...x, label: '頸部神經', english: 'Nerves of the neck'} : x.id === 'vessels' ? {...x, label: '頸部血管', english: 'Vessels of the neck'} : x),
};
const ABD_RANGE: [number, number] = [.86, 1.31];
const ABDOMEN_SECTIONS: QuizSectionDef[] = [
  {id: 'all', label: '全部腹部', english: 'Abdomen', range: ABD_RANGE},
  {id: 'wall', label: '腹壁與腹股溝', english: 'Abdominal wall and inguinal region', range: ABD_RANGE},
  {id: 'gut', label: '胃腸與腹膜', english: 'Stomach, intestines and peritoneum', range: ABD_RANGE},
  {id: 'hpbs', label: '肝、膽、胰、脾', english: 'Liver, biliary tract, pancreas and spleen', range: ABD_RANGE},
  {id: 'retro', label: '後腹壁、腎與腎上腺', english: 'Posterior abdominal wall, kidneys and adrenal glands', range: ABD_RANGE},
  {id: 'vessels', label: '腹部血管', english: 'Vessels of the abdomen', range: ABD_RANGE},
  {id: 'nerves', label: '腹部神經與神經叢', english: 'Nerves, ganglia and plexuses of the abdomen', range: ABD_RANGE},
  {id: 'bones', label: '腰椎、肋骨與骨盆骨', english: 'Lumbar vertebrae, ribs and hip bones', range: ABD_RANGE},
];
QUIZ_REGIONS.abdomen = {
  id: 'abdomen', group: 'region', label: '腹部', english: 'Abdomen', tag: '腹部篇', file: 'quiz-abdomen.json', hash: '#/quiz/abdomen', atlasHash: '#/atlas/whole',
  headline: ['看名稱，', '點出位置。'], description: ['由腹壁、胃腸與腹膜、肝膽胰脾，到腎與後腹壁、腹部血管與神經，在 3D 模型上練習辨認。', '每答一題，立即顯示正確位置與資料卡。'],
  scope: '採用現有圖譜的固定解剖姿勢，預設由前方觀看。題目只涵蓋主站腹部已有模型的構造；肝實質、膽道樹、胰實質與腎內血管等器官內部構造，由各器官的詳細模式 Quiz 出題，這裡不重複。模型沒有的構造（例如大網膜、小網膜、肝整體、食道腹段、腹股溝管）不會出題。題目是較深層的內臟（胰、十二指腸、腎、腎上腺、輸尿管）時，位於它前方的內臟會變成淡淡的玻璃。',
  defaultView: 'front', defaultSide: 'both', systems: ['skeletal', 'muscular', 'nervous', 'arterial', 'venous', 'trunkorgan'],
  frame: {x: .2, z: [-.12, .14]}, sections: ABDOMEN_SECTIONS,
};
const PEL_RANGE: [number, number] = [.72, 1.06];
const PELVIS_SECTIONS: QuizSectionDef[] = [
  {id: 'all', label: '全部骨盆與會陰', english: 'Pelvis and perineum', range: PEL_RANGE},
  {id: 'bones', label: '骨盆骨與韌帶', english: 'Pelvic bones and ligaments', range: PEL_RANGE},
  {id: 'floor', label: '盆壁與盆底肌', english: 'Pelvic wall and pelvic floor muscles', range: PEL_RANGE},
  {id: 'vessels', label: '盆腔血管', english: 'Vessels of the pelvis', range: PEL_RANGE},
  {id: 'nerves', label: '盆腔神經', english: 'Nerves of the pelvis', range: PEL_RANGE},
  {id: 'male', label: '男性生殖', english: 'Male genital organs', range: PEL_RANGE},
  {id: 'female', label: '女性生殖', english: 'Female genital organs', range: PEL_RANGE},
  {id: 'urinary', label: '泌尿、直腸與腹膜', english: 'Bladder, urethra, rectum and peritoneum', range: PEL_RANGE},
];
QUIZ_REGIONS.pelvis = {
  id: 'pelvis', group: 'region', label: '骨盆與會陰', english: 'Pelvis and perineum', tag: '骨盆與會陰篇', file: 'quiz-pelvis.json', hash: '#/quiz/pelvis', atlasHash: '#/atlas/whole',
  headline: ['看名稱，', '點出位置。'], description: ['由骨盆骨與韌帶、盆底肌、盆腔血管與神經，到男女生殖器官、泌尿與直腸，在 3D 模型上練習辨認。', '每答一題，立即顯示正確位置與資料卡。'],
  scope: '採用現有圖譜的固定解剖姿勢，預設由前方觀看。題目只涵蓋主站骨盆與會陰已有模型的構造，模型沒有的構造（例如會陰膜、會陰體、陰囊、大小陰唇）不會出題。男性與女性的構造各自畫在對應性別的骨盆上：題目是男性構造（前列腺、精囊、睪丸、陰莖等）時畫男性骨盆，是女性構造（子宮、卵巢、陰道、陰蒂等）時畫女性骨盆，不會同時出現另一性別的構造；兩性共有的構造（髖骨、盆底肌、血管等）用男性骨盆。題目是較深層的內臟時，位於它前方的內臟變成淡淡的玻璃。',
  defaultView: 'front', defaultSide: 'both', systems: ['skeletal', 'muscular', 'nervous', 'arterial', 'venous', 'joint', 'trunkorgan'],
  frame: {x: .2, z: [-.1, .13]}, sections: PELVIS_SECTIONS,
};
for (const id of ORGAN_IDS) QUIZ_REGIONS[id] = organQuizRegion(id);
export const QUIZ_REGION_IDS = Object.keys(QUIZ_REGIONS) as QuizRegionId[];
/** Every region that exists in QUIZ_REGIONS right now (read at call time, so a region added to the data is picked up without any list to edit). */
export const regionIds = () => Object.keys(QUIZ_REGIONS) as QuizRegionId[];
const REGION_ORDER = ['head', 'neck', 'head-neck', 'thorax', 'abdomen', 'pelvis', 'back', 'upper-limb', 'lower-limb', 'brain', 'eye', 'ear', 'heart', 'lung', 'stomach', 'kidney', 'adrenal', 'uterus', 'abdominal-lymph', 'bladder', 'prostate', 'testis'];
/** Regions in the order of the choosers: the known ones first (head and neck, trunk, limbs, organs), any new region after them. */
export const orderedRegions = (): QuizRegionDef[] => regionIds().filter(id => !QUIZ_REGIONS[id].hidden).sort((a, b) => {const ia = REGION_ORDER.indexOf(a), ib = REGION_ORDER.indexOf(b); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);}).map(id => QUIZ_REGIONS[id]);
/** The two groups of the region choosers (setup, mock exam, learn): body regions and organs. A region added to the data lands in its group by itself; unknown ids come after the listed ones. */
export const regionGroups = (): {id: 'region' | 'organ'; label: string; english: string; regions: QuizRegionDef[]}[] => {
  const all = orderedRegions();
  return [{id: 'region' as const, label: '區域', english: 'Regions', regions: all.filter(r => r.group !== 'organ')}, {id: 'organ' as const, label: '器官', english: 'Organs', regions: all.filter(r => r.group === 'organ')}].filter(g => g.regions.length);
};
export const isQuizHub = (hash: string) => hash === '#/quiz' || hash === '#/quiz/';
export const regionOfHash = (hash: string): QuizRegionId | undefined => regionIds().find(id => QUIZ_REGIONS[id].hash === hash);
export const QUIZ_SECTIONS = LOWER_SECTIONS;
export const regionSections = (region: QuizRegionId | undefined) => QUIZ_REGIONS[region ?? 'lower-limb'].sections;

export interface QuizStructure {
  id: string;
  name: string;
  chinese?: string;
  system: QuizSystem;
  side: StructureSide;
  sections: Exclude<QuizSection, 'all'>[];
  meshIds: string[];
  bounds: Bounds;
  source: 'Organ detail' | 'Model package' | 'Female organs' | 'Serous membranes' | 'BodyParts3D' | 'Special regions' | 'Nervous supplement' | 'Lung surface areas' | 'Brain Project' | 'Ear atlas' | 'Eye atlas' | 'Z-Anatomy' | `Z-Anatomy / ${string}`;
  /** Short bilingual description (heart quiz), shown on the answer card. */
  description?: {zh: string; en: string};
  /** Brain quiz: what lies in front of the structure (app/quiz/brain.ts), which decides what is drawn as glass while it is the question. */
  layer?: BrainLayer | HeadNeckLayer | EarLayer | EyeLayer | TrunkLayer;
  /** Brain quiz: the fields of the structure's information card (from public/models/brain/neuro-cards.json); a structure without a card shows 「尚無資料」. */
  cardFields?: {label: string; zh: string; en?: string}[];
  /** A limb space (system 'space') has no mesh of its own: it is drawn as the structures that bound it, form its floor or roof and pass through it (all of the same catalogue). */
  space?: QuizSpace;
  /** Structures (ids of this catalogue) that are parts of this one and are drawn with it as the target: a tap on any of them is right. A whole the model draws only as separate meshes (levator ani) has no mesh of its own; a structure with a marked
   * region of its own (the bulb of the penis on the corpus spongiosum) keeps its mesh. */
  parts?: string[];
  /** Abdomen and pelvis quizzes: copied in from an organ detail catalogue (scripts/lib/trunk-quiz-imports.mjs, app/quiz/trunk-core.ts), not from the region's own pool. */
  imported?: true;
  /** Pelvis quiz: the sex whose pelvis the structure belongs to (absent = both). A question is drawn on the pelvis of the target's sex (male when the target belongs to both); structures of the other sex are not drawn. */
  sex?: 'male' | 'female';
  /** Pelvis quiz: the female copy of a structure the male atlas holds under the same name (hip bone, sacrum, bladder…): drawn in a female scene, never asked. */
  contextOnly?: true;
  /** Head-and-neck bank: asked only with 「延伸範圍」 (a structure outside the default range, see app/quiz/headneck-default.json). */
  extension?: true;
  /** A view region (頭 / 頸): a structure of the other part, drawn as context and never asked. */
  viewOnly?: true;
  /** A surface mark (groove, notch, tubercle, foramen, a coloured area of a bone or an organ): the id of the structure of this catalogue it lies on. The mark is drawn and picked only with it. */
  host?: string;
  /** Abdomen and pelvis quizzes: the body system of the main site the structure's information card is read from (digestive, urinary, endocrine…); the quiz system is 'trunkorgan' for all of them. */
  cardSystem?: string;
  /** Other wordings of the structure's name that are right answers too (the names of the required-structure list when they differ from the model's, the model's own other spelling). */
  aliases?: {en?: string[]; zh?: string[]};
  /** Head-and-neck nerves and vessels: the name is exact, the main site's word search must not add other spellings (it matches maxillary nerve to axillary nerve). */
  exactNames?: true;
  /** Where the structure is asked (set from app/organ/brain-overrides.ts); none = every level, the guided lessons and the mock exam. */
  availability?: QuizAvailability;
}
export interface QuizAvailability {levels: (1 | 3)[]; lessons: boolean; exam: boolean}
/** Level 1 (find the structure) and level 3 (type the name) share one bank except for the structures whose availability leaves a level out (scripts/check-quiz-banks.mjs allows exactly that difference). */
export const askedAtLevel = (s: {availability?: QuizAvailability}, level: 1 | 3) => !s.availability || s.availability.levels.includes(level);
/** The guided lessons (level 2) leave a structure out when its availability says lessons: false. */
export const inLessons = (s: {availability?: QuizAvailability}) => s.availability?.lessons !== false;
/** The future mock exam pool leaves a structure out when its availability says exam: false. */
export const inMockExam = (s: {availability?: QuizAvailability}) => s.availability?.exam !== false;
/** The ids drawn as the target of a question: the structure itself, the structures that bound or cross a space, and the parts of a whole. */
export const targetMeshOwners = (target: QuizStructure): string[] => [target.id, ...(target.space?.members.map(m => m.id) ?? []), ...(target.parts ?? [])];
/** Whether a tap on `pickedId` answers the question: the target, a member of a space question or a part of the target. */
export const isRightPick = (target: QuizStructure, pickedId: string): boolean => pickedId === target.id || !!target.space?.members.some(m => m.id === pickedId) || !!target.parts?.includes(pickedId);
export type SpaceRole = 'boundary' | 'roof' | 'floor' | 'content';
export interface QuizSpace {
  /** Id of the region in app/mj-spaces.ts (SPACES). */
  id: string;
  members: {id: string; role: SpaceRole; item: string}[];
  /** English names of the items of the space (app/mj-spaces.ts) that this question does not draw because the quiz has no structure for them. */
  notDrawn: string[];
}
export interface QuizMesh {
  id: string;
  structureId: string;
  positions: number;
  normals: number;
  indices: number;
  vertexCount: number;
  indexCount: number;
}
export interface QuizPackage {
  url: string;
  gzip: string;
  bytes: number;
  gzipBytes: number;
  system: QuizSystem;
  side: StructureSide;
  meshes: QuizMesh[];
}
export interface QuizCatalogue {
  version: 1;
  region?: QuizRegionId;
  structures: QuizStructure[];
  packages: QuizPackage[];
}
export interface QuizSettings {
  section: QuizSection;
  /** Several sections at once (the Quiz setup screen); when set it replaces `section` as the pool filter (the scene keeps showing `section`). */
  sections?: QuizSection[];
  systems: QuizSystem[];
  /** Scope categories (multi-select, any combination). When set it decides the pool; `systems` is the older body-system filter. */
  categories?: QuizCategory[];
  side: QuizSide;
  /** 'all' (the default, every question) or 'summary' (only structures in the summary scope, see app/mj-scope.ts). Levels 1 and 2 both read it through questionPool. */
  scope?: 'all' | 'summary';
  /** 「延伸範圍」: also ask the structures of a region that are outside its default range (see extendedOnly); off by default. */
  extended?: boolean;
  /** 頭、頸的「延伸範圍」分組（app/quiz/extended-groups.ts）：打開的組別，其延伸結構也出題；沒有（預設）＝只出預設範圍。 */
  extendedGroups?: string[];
  count: number;
}

// Only individually identified lower-limb nerves. Small source branches with
// inconsistent regional geometry are deliberately not turned into quiz answers.
export const LOWER_NERVES: Record<string, {zh: string; sections: Exclude<QuizSection, 'all'>[]}> = {
  'femoral nerve': {zh: '股神經', sections: ['hip', 'thigh']},
  'obturator nerve': {zh: '閉孔神經', sections: ['hip', 'thigh']},
  'sciatic nerve': {zh: '坐骨神經', sections: ['hip', 'thigh']},
  'tibial nerve': {zh: '脛神經', sections: ['knee', 'leg']},
  'common fibular nerve': {zh: '腓總神經', sections: ['knee', 'leg']},
  'superficial fibular nerve': {zh: '腓淺神經', sections: ['leg']},
  'deep fibular nerve': {zh: '腓深神經', sections: ['leg', 'foot']},
  'saphenous nerve': {zh: '隱神經', sections: ['thigh', 'knee', 'leg']},
  'sural nerve': {zh: '腓腸神經', sections: ['leg', 'foot']},
  'medial sural cutaneous nerve': {zh: '腓腸內側皮神經', sections: ['knee', 'leg']},
  'medial plantar nerve': {zh: '足底內側神經', sections: ['foot']},
  'lateral plantar nerve': {zh: '足底外側神經', sections: ['foot']},
  'superior gluteal nerve': {zh: '上臀神經', sections: ['hip']},
  'lateral femoral cutaneous nerve': {zh: '外股皮神經', sections: ['hip', 'thigh']},
  'posterior femoral cutaneous nerve': {zh: '股後皮神經', sections: ['hip', 'thigh']},
  'nerve to quadratus femoris muscle': {zh: '股方肌神經', sections: ['hip']},
};

/** Sections overlap for long structures; no mesh is cut to fit a display box. */
export function lowerSections(name: string, bounds: Bounds): Exclude<QuizSection, 'all'>[] {
  const n = name.toLowerCase().replace(/\b(left|right)\b/g, '').replace(/\s+/g, ' ').trim();
  if (LOWER_NERVES[n]) return LOWER_NERVES[n].sections;
  if (/\bfemur\b/.test(n)) return ['hip', 'thigh', 'knee'];
  if (/^(tibia|fibula)$/.test(n)) return ['knee', 'leg', 'foot'];
  if (/great saphenous/.test(n)) return ['thigh', 'knee', 'leg'];
  if (/small saphenous/.test(n)) return ['knee', 'leg'];
  if (/glute|hip bone|iliac|obturator|piriformis|gemellus|quadratus femoris|psoas|tensor fasciae/.test(n)) return ['hip'];
  if (/genicular|poplite|patella/.test(n)) return ['knee'];
  if (/gastrocnemius|plantaris/.test(n)) return ['knee', 'leg'];
  if (/hallucis longus|digitorum longus/.test(n)) return ['leg', 'foot'];
  if (/tibial|tibialis|fibular|peroneal|soleus/.test(n)) return ['leg'];
  if (/foot|toe|metatars|plantar|tarsal|pedis|halluc|calcane|talus|cuboid|cuneiform|flexor accessorius/.test(n)) return ['foot'];
  if (/femor|adductor|gracilis|sartorius|vastus|semitend|semimembr|pectineus|perforating/.test(n)) return ['thigh'];
  const y = (bounds[0][1] + bounds[1][1]) / 2;
  return [y < .23 ? 'foot' : y < .53 ? 'leg' : y < .84 ? 'thigh' : 'hip'];
}

type SectionList = Exclude<QuizSection, 'all'>[];
const cleanName = (name: string) => name.toLowerCase().replace(/\b(left|right)\b/g, '').replace(/\s+/g, ' ').trim();
/** Sections whose y range a structure overlaps (long structures belong to several, no mesh is cut). */
function overlapSections(region: QuizRegionId, bounds: Bounds): SectionList {
  const [y0, y1] = [bounds[0][1], bounds[1][1]], span = Math.max(y1 - y0, 1e-3);
  const hit = regionSections(region).filter(s => s.id !== 'all' && Math.min(y1, s.range[1]) - Math.max(y0, s.range[0]) >= Math.min(.45 * span, .04));
  if (hit.length) return hit.map(s => s.id);
  const mid = (y0 + y1) / 2;
  return [regionSections(region).filter(s => s.id !== 'all').reduce((best, s) => Math.abs((s.range[0] + s.range[1]) / 2 - mid) < Math.abs((best.range[0] + best.range[1]) / 2 - mid) ? s : best).id];
}

/** Joint soft tissue (and a limb space) sits at one place: the narrowest section whose range holds the centre of the tissue (hip, knee, ankle & foot; shoulder, elbow, wrist & hand), not every section it touches. */
function jointSections(region: QuizRegionId, bounds: Bounds): SectionList {
  const mid = (bounds[0][1] + bounds[1][1]) / 2, sections = regionSections(region).filter(s => s.id !== 'all');
  const holding = sections.filter(s => mid >= s.range[0] && mid <= s.range[1]).sort((x, y) => (x.range[1] - x.range[0]) - (y.range[1] - y.range[0]));
  if (holding.length) return [holding[0].id];
  return [sections.reduce((best, s) => Math.abs((s.range[0] + s.range[1]) / 2 - mid) < Math.abs((best.range[0] + best.range[1]) / 2 - mid) ? s : best).id];
}

// Individually identified upper-limb nerves (brachial plexus and its named branches).
export const UPPER_NERVES: Record<string, {zh: string; sections: SectionList}> = {
  'roots of brachial plexus': {zh: '臂神經叢神經根', sections: ['shoulder']},
  'superior trunk of brachial plexus': {zh: '臂神經叢上幹', sections: ['shoulder']},
  'middle trunk of brachial plexus': {zh: '臂神經叢中幹', sections: ['shoulder']},
  'inferior trunk of brachial plexus': {zh: '臂神經叢下幹', sections: ['shoulder']},
  'posterior cord of brachial plexus': {zh: '臂神經叢後束', sections: ['shoulder']},
  'dorsal scapular nerve': {zh: '肩胛背神經', sections: ['shoulder']},
  'long thoracic nerve': {zh: '胸長神經', sections: ['shoulder']},
  'suprascapular nerve': {zh: '肩胛上神經', sections: ['shoulder']},
  'subclavian nerve': {zh: '鎖骨下肌神經', sections: ['shoulder']},
  'lateral pectoral nerve': {zh: '外胸神經', sections: ['shoulder']},
  'thoracodorsal nerve': {zh: '胸背神經', sections: ['shoulder']},
  'axillary nerve': {zh: '腋神經', sections: ['shoulder', 'arm']},
  'muscular branches of axillary nerve': {zh: '腋神經肌支', sections: ['shoulder']},
  'superior lateral brachial cutaneous nerve': {zh: '上外側臂皮神經', sections: ['shoulder', 'arm']},
  'musculocutaneous nerve': {zh: '肌皮神經', sections: ['shoulder', 'arm']},
  'lateral antebrachial cutaneous nerve': {zh: '外側前臂皮神經', sections: ['elbow', 'forearm']},
  'radial nerve': {zh: '橈神經', sections: ['arm', 'elbow']},
  'muscular branches of radial nerve': {zh: '橈神經肌支', sections: ['arm']},
  'inferior lateral brachial cutaneous nerve': {zh: '下外側臂皮神經', sections: ['arm']},
  'posterior antebrachial cutaneous nerve': {zh: '後前臂皮神經', sections: ['arm', 'forearm']},
  'deep branch of radial nerve': {zh: '橈神經深支', sections: ['elbow', 'forearm']},
  'posterior interosseous nerve of forearm': {zh: '後骨間神經', sections: ['forearm']},
  'superficial branch of radial nerve': {zh: '橈神經淺支', sections: ['forearm', 'hand']},
  'dorsal digital branches of radial nerve': {zh: '橈神經背側指支', sections: ['hand']},
  'median nerve': {zh: '正中神經', sections: ['arm', 'elbow', 'forearm', 'hand']},
  'anterior interosseous nerve of forearm': {zh: '前骨間神經', sections: ['forearm']},
  'palmar branch of median nerve': {zh: '正中神經掌支', sections: ['forearm', 'hand']},
  'muscular branches of median nerve': {zh: '正中神經肌支', sections: ['forearm', 'hand']},
  'common palmar digital branches of median nerve': {zh: '正中神經掌側總指支', sections: ['hand']},
  'proper palmar digital branches of median nerve': {zh: '正中神經掌側固有指支', sections: ['hand']},
  '(communicating branch of median nerve with ulnar nerve)': {zh: '正中神經與尺神經交通支', sections: ['hand']},
  'ulnar nerve': {zh: '尺神經', sections: ['arm', 'elbow', 'forearm']},
  'dorsal branch of ulnar nerve': {zh: '尺神經背支', sections: ['forearm', 'hand']},
  'palmar branch of ulnar nerve': {zh: '尺神經掌支', sections: ['forearm', 'hand']},
  'superficial branch of ulnar nerve': {zh: '尺神經淺支', sections: ['hand']},
  'deep branch of ulnar nerve': {zh: '尺神經深支', sections: ['hand']},
  'muscular branches of ulnar nerve': {zh: '尺神經肌支', sections: ['forearm']},
  'common palmar digital branches of ulnar nerve': {zh: '尺神經掌側總指支', sections: ['hand']},
  'proper palmar digital branches of ulnar nerve': {zh: '尺神經掌側固有指支', sections: ['hand']},
  'dorsal digital branches of ulnar nerve': {zh: '尺神經背側指支', sections: ['hand']},
  'medial brachial cutaneous nerve': {zh: '內側臂皮神經', sections: ['arm']},
  'medial antebrachial cutaneous nerve': {zh: '內側前臂皮神經', sections: ['arm', 'forearm']},
  'anterior branch of medial antebrachial cutaneous nerve': {zh: '內側前臂皮神經前支', sections: ['forearm']},
  'posterior branch of medial antebrachial cutaneous nerve': {zh: '內側前臂皮神經後支', sections: ['forearm']},
};

/** Upper-limb sections: bones and muscles by named attachment, everything else by the height it spans. */
export function upperSections(name: string, bounds: Bounds): SectionList {
  const n = cleanName(name);
  if (UPPER_NERVES[n]) return UPPER_NERVES[n].sections;
  if (/^(clavicle|scapula)$/.test(n)) return ['shoulder'];
  if (/^humerus$/.test(n)) return ['shoulder', 'arm', 'elbow'];
  if (/^(radius|ulna)$/.test(n)) return ['elbow', 'forearm', 'hand'];
  if (/phalan|metacarp|scaphoid|lunate|triquetr|pisiform|trapezium|trapezoid|capitate|hamate/.test(n)) return ['hand'];
  if (/deltoid|teres major|teres minor|supraspinatus|infraspinatus|subscapularis/.test(n)) return /deltoid|teres major/.test(n) ? ['shoulder', 'arm'] : ['shoulder'];
  if (/pectoralis|trapezius|rhomboid|levator scapulae|serratus anterior|subclavius|latissimus/.test(n)) return ['shoulder'];
  if (/biceps brachii|brachialis|coracobrachialis|triceps brachii/.test(n)) return ['arm'];
  if (/anconeus|brachioradialis|pronator teres|supinator/.test(n)) return ['elbow', 'forearm'];
  if (/abductor pollicis longus|extensor pollicis brevis/.test(n)) return ['forearm', 'hand'];
  if (/lumbrical|interossei|flexor pollicis brevis|abductor pollicis brevis|opponens|adductor pollicis|digiti minimi of hand|palmaris brevis/.test(n)) return ['hand'];
  if (/carpi|digitorum|digiti minimi|pollicis longus|indicis|pronator quadratus|palmaris longus/.test(n)) return ['forearm'];
  return overlapSections('upper-limb', bounds);
}

// Thorax: individually identified unpaired and paired structures. Organ-internal branches (lung segments, coronary
// twigs, hepatic/portal tributaries) are deliberately not turned into answers.
export const THORAX_NERVES: Record<string, {zh: string; sections: SectionList}> = {
  'intercostal nerves': {zh: '肋間神經', sections: ['intercostal']},
  'vagus nerve (x)': {zh: '迷走神經', sections: ['vessels']},
  'sympathetic nerves': {zh: '交感神經', sections: ['vessels']},
};
export const THORAX_INCLUDE: Record<QuizSystem, RegExp> = {
  respiratory: /(?!)/,
  brain: /(?!)/,
  viscera: /(?!)/,
  headorgan: /(?!)/,
  ear: /(?!)/,
  eye: /(?!)/,
  trunkorgan: /(?!)/,
  joint: /(?!)/,   // joint soft tissue comes from app/quiz/joints.ts, not from the atlas
  space: /(?!)/,   // limb spaces are composed from the structures of the catalogue (app/quiz/spaces.ts)
  tendon: /(?!)/,
  skeletal: /^(?:(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth) rib|manubrium|body of sternum|xiphoid process|(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth) thoracic vertebra|costal cartilages?|intervertebral discs?)$/,
  muscular: /intercostal|transversus thoracis|levatores costarum|serratus posterior|^diaphragm$|spinalis thoracis|iliocostalis thoracis|longissimus thoracis|semispinalis thoracis|interspinalis thoracis|thoracic rotator|subcostal/,
  nervous: /^$/,
  cardiac: /^$/,
  arterial: /^(?:arch of aorta|ascending aorta|descending thoracic aorta|descending aorta|brachiocephalic artery|(?:left |right )?(?:common carotid|subclavian) artery|internal thoracic artery|(?:first |second )?posterior intercostal arteries?|superior intercostal artery|subcostal artery|costocervical trunk|thyrocervical trunk|bronchial arter(?:y|ies)|esophageal arter(?:y|ies)|musculophrenic artery|pulmonary trunk|pulmonary artery)$/,
  venous: /^(?:superior vena cava|inferior vena cava|brachiocephalic vein|azygos vein|hemiazygos vein|accessory hemiazygos vein|internal thoracic vein|set of anterior intercostal veins|superior intercostal vein|subcostal vein|musculophrenic vein|superior pulmonary vein|inferior pulmonary vein|(?:left |right )?subclavian vein)$/,
};
/** Thorax sections: skeleton → cage; muscles → wall; named trunk vessels → vessels; chest-wall vessels and nerves → intercostal. */
export function thoraxSections(name: string, bounds: Bounds, system?: QuizSystem): SectionList {
  const n = cleanName(name);
  if (THORAX_NERVES[n]) return THORAX_NERVES[n].sections;
  if (system === 'joint') return ['cage'];
  if (system === 'skeletal' || /\brib\b|sternum|manubrium|xiphoid|thoracic vertebra|costal cartilage|intervertebral/.test(n)) return ['cage'];
  if (system === 'muscular') return ['wall'];
  if (/intercostal|internal thoracic|musculophrenic|subcostal|costocervical|thyrocervical|bronchial|esophageal/.test(n)) return ['intercostal'];
  void bounds;
  return ['vessels'];
}

// Back: individually identified nerves and vessels. Dorsal rami below C3 are not modelled and are not turned into answers.
export const BACK_NERVES: Record<string, {zh: string; sections: SectionList; system?: QuizSystem; schematic?: boolean}> = {
  'accessory nerve (xi)': {zh: '副神經', sections: ['superficial', 'neurovascular']},
  'dorsal scapular nerve': {zh: '肩胛背神經', sections: ['intermediate', 'neurovascular']},
  'thoracodorsal nerve': {zh: '胸背神經', sections: ['superficial', 'neurovascular']},
  // Schematic tube models (neither BodyParts3D nor Z-Anatomy has them); the answer card says 示意模型.
  'suboccipital nerve': {zh: '枕下神經', sections: ['suboccipital', 'neurovascular'], schematic: true},
  'greater occipital nerve': {zh: '枕大神經', sections: ['suboccipital', 'neurovascular'], schematic: true},
  'third occipital nerve': {zh: '第三枕神經', sections: ['deep', 'neurovascular'], schematic: true},
  'lesser occipital nerve': {zh: '枕小神經', sections: ['superficial', 'neurovascular'], schematic: true},
  'great auricular nerve': {zh: '耳大神經', sections: ['superficial', 'neurovascular'], schematic: true},
  'suboccipital venous plexus': {zh: '枕下靜脈叢', sections: ['suboccipital', 'neurovascular'], system: 'venous', schematic: true},
};
export const BACK_INCLUDE: Record<QuizSystem, RegExp> = {
  respiratory: /(?!)/,
  brain: /(?!)/,
  viscera: /(?!)/,
  headorgan: /(?!)/,
  ear: /(?!)/,
  eye: /(?!)/,
  trunkorgan: /(?!)/,
  joint: /(?!)/,
  space: /(?!)/,
  tendon: /(?!)/,
  skeletal: /^(?:(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth) (?:cervical|thoracic|lumbar) vertebra|atlas|axis|sacrum|coccyx|occipital bone|scapula)$/,
  muscular: /^(?:(?:descending|transverse|ascending) part of trapezius|latissimus dorsi|levator scapulae|rhomboid (?:major|minor)|serratus posterior (?:superior|inferior)|splenius (?:capitis|cervicis)|iliocostalis (?:cervicis|thoracis|lumborum)|longissimus (?:capitis|cervicis|thoracis)|spinalis(?: thoracis| cervicis)?|semispinalis (?:capitis|cervicis|thoracis)|multifidus|(?:cervical|thoracic|lumbar) rotator|rectus capitis posterior (?:major|minor)|obliquus capitis (?:superior|inferior))$/,
  nervous: /^$/,
  cardiac: /^$/,
  arterial: /^(?:dorsal scapular artery|transverse cervical artery|superficial cervical artery|deep cervical artery|vertebral artery|costocervical trunk|posterior intercostal arteries|subcostal artery|lumbar artery|thoracodorsal artery)$/,
  venous: /^(?:subcostal vein|lumbar vein|ascending lumbar vein|thoracodorsal vein)$/,
};
/** Back sections: superficial (trapezius, latissimus), intermediate (levator, rhomboids, serratus posterior), deep intrinsic, suboccipital, nerves and vessels. */
export function backSections(name: string, system?: QuizSystem): SectionList {
  const n = cleanName(name);
  if (BACK_NERVES[n]) return BACK_NERVES[n].sections;
  if (/trapezius|latissimus/.test(n)) return ['superficial'];
  if (/levator scapulae|rhomboid|serratus posterior/.test(n)) return ['intermediate'];
  if (/rectus capitis posterior|obliquus capitis/.test(n)) return ['suboccipital'];
  if (/splenius|iliocostalis|longissimus|spinalis|semispinalis|multifidus|rotator/.test(n)) return ['deep'];
  if (n === 'vertebral artery') return ['suboccipital', 'neurovascular'];
  if (system === 'arterial' || system === 'venous' || system === 'nervous') return ['neurovascular'];
  if (/occipital bone|atlas|axis|first cervical|second cervical/.test(n)) return ['deep', 'suboccipital'];
  return ['deep'];
}

/** Lung quiz: the lobes only give context (no section, never asked); everything else belongs to one of the three sections. */
export function lungSections(name: string): Exclude<QuizSection, 'all'>[] {
  const n = name.toLowerCase();
  if (/\blobe of\b.*\blung\b/.test(n)) return [];
  if (/groove|impression|contact area/.test(n) && !/cardiac notch/.test(n)) return ['impressions'];
  if (/hilum|bronchus|pulmonary (artery|vein|ligament)|bronchial artery/.test(n)) return ['hilum'];
  return ['features'];
}

export function classifySections(region: QuizRegionId, name: string, bounds: Bounds, system?: QuizSystem, sex?: 'male' | 'female'): SectionList {
  if (region === 'lung') return lungSections(name);
  if (region === 'head-neck') {const n = cleanName(name), section = headNeckSection(n, system ?? 'skeletal'); return /nasal concha$/.test(n) ? [section, 'oral'] : [section];}   // the conchae are in the skull section and in the mouth and nose
  if (region === 'abdomen') return [abdomenSection(name, system ?? 'skeletal')];
  if (region === 'pelvis') return [pelvisSection(name, system ?? 'skeletal', sex)];
  if ((system === 'joint' || system === 'space') && (region === 'lower-limb' || region === 'upper-limb')) return jointSections(region, bounds);
  if (region === 'back') return backSections(name, system);
  return region === 'upper-limb' ? upperSections(name, bounds) : region === 'thorax' ? thoraxSections(name, bounds, system) : lowerSections(name, bounds);
}

/** The default range of a region, where one is set: the eye and ear models ask only EYE_CORE / EAR_CORE (by source) and the abdomen and pelvis-and-perineum catalogues ask only the names of app/quiz/trunk-core.ts
 * (by region), unless 「延伸範圍」 is on. Every other structure keeps its usual range. */
const CORE: Partial<Record<string, ReadonlySet<string>>> = {'Eye atlas': new Set(EYE_CORE), 'Ear atlas': new Set(EAR_CORE)};
const trunkCore = (to: 'abdomen' | 'pelvis', own: readonly string[]) => new Set([...own, ...TRUNK_IMPORTS.filter(i => i.to === to).flatMap(i => i.names).filter(n => !TRUNK_IMPORT_PARTS_EXTENDED.includes(n)), ...TRUNK_IMPORT_WHOLES.filter(w => w.to === to).map(w => coreKey(w.name))]);
const TRUNK_CORE: Partial<Record<string, ReadonlySet<string>>> = {abdomen: trunkCore('abdomen', ABDOMEN_CORE), pelvis: trunkCore('pelvis', PELVIS_CORE)};
/** The default range that applies to a structure (of the catalogue of `region`), and whether the structure is in it. */
const coreOf = (s: Pick<QuizStructure, 'name' | 'source'>, region?: string): {core: ReadonlySet<string>; key: string} | undefined => {
  const trunk = region ? TRUNK_CORE[region] : undefined; if (trunk) return {core: trunk, key: coreKey(s.name)};
  const core = s.source ? CORE[s.source] : undefined; return core ? {core, key: s.name} : undefined;
};
/** A structure asked only with 「延伸範圍」 on. */
export const extendedOnly = (s: Pick<QuizStructure, 'name' | 'source'> & {contextOnly?: boolean; extension?: true}, region?: string) => {if (s.extension) return true; const c = coreOf(s, region); return !!c && !s.contextOnly && !c.core.has(c.key);};
/** In the summary scope: the default range of a region that has one, else the scope of app/mj-scope.ts. */
const inSummary = (s: QuizStructure, region?: string) => {if (s.extension) return false; const c = coreOf(s, region); return c ? c.core.has(c.key) : scopeOf(s.name, [s.id, ...s.meshIds]) === 'summary';};
/** The regions that have a default range, and what 「延伸範圍」 adds there (shown beside the switch; the choosers show the switch only when one of these is chosen). */
export const EXTENDED_NOTE: Partial<Record<QuizRegionId, string>> = {eye: '眼球、眼瞼與淚道、其他眶骨、視覺路徑等', ear: '耳廓、鼓膜、骨迷路與膜迷路、耳蝸神經', abdomen: '腰椎與肋骨、髖骨與薦骨、腸道各支小血管與靜脈、內臟神經等', head: '顱骨的組成骨與骨面標誌、牙齒與舌、鼻軟骨、頸脊神經等', neck: '頸椎個別椎骨、頸深層背肌、喉的韌帶、舌骨各部等', pelvis: '骨盆骨性標誌、各段尿道與前列腺分區、子宮與輸卵管各部、骨盆小靜脈與神經叢、韌帶細項等'};
/** Does any structure of the catalogue need 「延伸範圍」? (the choosers show the switch only then) */
export const extendedCount = (catalogue: QuizCatalogue) => catalogue.structures.filter(s => !s.contextOnly && extendedOnly(s, catalogue.region)).length;
export function questionPool(catalogue: QuizCatalogue, settings: QuizSettings, level: 1 | 3 = 1): QuizStructure[] {
  return catalogue.structures.filter(s => askedAtLevel(s, level) && (settings.extended || !extendedOnly(s, catalogue.region) || (isGroupedRegion(catalogue.region) && groupOn(s, settings.extendedGroups))) && (settings.scope !== 'summary' || inSummary(s, catalogue.region)) && (settings.categories ? settings.categories.includes(categoryOf(s)) : settings.systems.includes(s.system)) && s.sections.length > 0
    && (settings.side === 'both' || s.side === 'midline' || settings.side === s.side)
    && (settings.sections?.length ? settings.sections.includes('all') || s.sections.some(x => settings.sections!.includes(x)) : settings.section === 'all' || s.sections.includes(settings.section)));
}

/** Reference organs (abdomen and pelvis): a vessel or nerve question also draws the organs the vessel supplies or the nerve runs beside, faint like the bones, never asked and never pickable.
 * Only organs that exist as models in the region's pool can appear (the sex of the question decides which pelvic organs). */
const REFERENCE_ORGANS: Partial<Record<NonNullable<QuizCatalogue['region']>, RegExp>> = {
  abdomen: /^(?:stomach|duodenum|jejunum|ileum|appendix|ascending colon|transverse colon|descending colon|sigmoid colon|gallbladder|pancreas|spleen|(?:left |right )?(?:kidney|adrenal gland|ureter))$/i,
  pelvis: /^(?:urinary bladder|rectum|anal canal|vagina|prostate|(?:left |right )?(?:ureter|ovary|seminal vesicle|deferent duct)|(?:body|fundus|cervix) of uterus|(?:left |right )?(?:infundibulum|ampulla|isthmus|fimbriae) of uterine tube)$/i,
};
export const REFERENCE_TARGET_SYSTEMS: readonly string[] = ['arterial', 'venous', 'nervous'];
export const isReferenceOrgan = (region: QuizCatalogue['region'], target: Pick<QuizStructure, 'system'>, s: Pick<QuizStructure, 'system' | 'name'>): boolean =>
  !!region && !!REFERENCE_ORGANS[region] && REFERENCE_TARGET_SYSTEMS.includes(target.system) && s.system === 'trunkorgan' && REFERENCE_ORGANS[region]!.test(s.name);

/** Same-system regional anatomy stays available as distractors and for peeling. */
/** Atlas names of the muscle parts a tendon was cut from (app/mj-tendon-owners.json, derived from the tendon cut specs): a tendon question is always drawn with its muscle. */
export const ownerMuscleNames = (tendonName: string): string[] => TENDON_OWNERS[tendonName] ?? [];
/** A space question: the members of the space and the structures of the neighbourhood (bone, muscle, tendon, nerve, artery, vein within 6 cm of the space), so the learner finds the space among its neighbours. */
export const SPACE_SCENE_MARGIN = .06;
export function sceneStructures(catalogue: QuizCatalogue, target: QuizStructure, section: QuizSection, side: QuizSide) {
  if (target.space) {
    const members = new Set(target.space.members.map(m => m.id)), [lo, hi] = target.bounds;
    return catalogue.structures.filter(s => s.id === target.id || members.has(s.id) || (s.system !== 'space' && s.system !== 'joint' && (s.side === 'midline' || s.side === target.side)
      && [0, 1, 2].every(i => s.bounds[0][i] < hi[i] + SPACE_SCENE_MARGIN && s.bounds[1][i] > lo[i] - SPACE_SCENE_MARGIN)));
  }
  const owners = target.system === 'tendon' ? ownerMuscleNames(target.name) : [], targetSex = target.sex ?? 'male';
  const range = (regionSections(catalogue.region).find(s => s.id === section) ?? regionSections(catalogue.region)[0]).range;
  // The target is always drawn: a mistake from the other side (錯題本 after the side setting changed) must still be answerable; the frame unions its bounds.
  return catalogue.structures.filter(s => s.id === target.id || (s.system === 'muscular' && owners.includes(s.name)) || ((side === 'both' || s.side === 'midline' || s.side === side)
    && (catalogue.region === 'heart' || catalogue.region === 'lung' || catalogue.region === 'ear' || catalogue.region === 'eye' || ((ORGAN_IDS as string[]).includes(catalogue.region ?? '') && (target.system === 'viscera' ? s.system === 'viscera' : s.system === 'viscera' || s.system === target.system)) || (catalogue.region === 'brain' ? s.system === 'brain' || s.system === target.system : s.system === target.system || s.system === 'skeletal'))
    && (section === 'all' || s.sections.includes(section)
      || (s.bounds[0][1] < range[1] && s.bounds[1][1] > range[0]))
    || (isReferenceOrgan(catalogue.region, target, s) && (side === 'both' || s.side === 'midline' || s.side === side))))
    // a structure that level 1 does not ask (availability) is drawn only when it is the question itself
    .filter(s => s.id === target.id || askedAtLevel(s, 1) || s.viewOnly || isReferenceOrgan(catalogue.region, target, s) || (s.contextOnly && s.sex === targetSex))
    // the pelvis quiz draws the pelvis of the target's sex only: no structure of the other sex is in the scene
    .filter(s => !s.sex || s.sex === targetSex);
}

/** A reduced scene for the questions where nothing is picked (學習「認識」步驟、模擬考試): the target, every bone (when the target is not a bone) and the `count` structures nearest to the target.
 * The far faint structures are neither loaded nor drawn, which is most of the triangles of a question. */
/** `keep`: ids that stay in the scene whatever their distance (the structures of a chapter during the anatomy tour of 學習「按章節」, so each one can be shown in turn). */
export interface SceneFocus {count: number; keep?: readonly string[]}
/** 學習「認識」: 8 nearest. 模擬考試: 25 nearest (a real exam has plenty around the structure, so a station must not be easier than that). */
export const FOCUS_COUNT_LEARN = 8, FOCUS_COUNT_EXAM = 25;
/** Gap between the bounding boxes of two structures (0 when they overlap), the centre distance breaks a tie. */
const boxGap = (a: QuizStructure, b: QuizStructure) => Math.hypot(...[0, 1, 2].map(i => Math.max(0, a.bounds[0][i] - b.bounds[1][i], b.bounds[0][i] - a.bounds[1][i])));
const centreGap = (a: QuizStructure, b: QuizStructure) => Math.hypot(...[0, 1, 2].map(i => (a.bounds[0][i] + a.bounds[1][i] - b.bounds[0][i] - b.bounds[1][i]) / 2));
/** `always` keeps structures the question needs whatever their distance (the glass coats over a deep target, the muscle a tendon belongs to). */
export function focusStructures(scene: QuizStructure[], target: QuizStructure, focus: SceneFocus, always: (s: QuizStructure) => boolean = () => false): QuizStructure[] {
  // a space is drawn as its boundary and its neighbourhood already (sceneStructures); leave it whole
  if (target.space) return scene;
  const keep = focus.keep ? new Set(focus.keep) : undefined;
  const fixed = (s: QuizStructure) => s.id === target.id || always(s) || !!keep?.has(s.id) || (s.system === 'skeletal' && target.system !== 'skeletal');
  const near = new Set(scene.filter(s => !fixed(s)).sort((a, b) => boxGap(a, target) - boxGap(b, target) || centreGap(a, target) - centreGap(b, target) || (a.id < b.id ? -1 : 1))
    .slice(0, focus.count).map(s => s.id));
  return scene.filter(s => fixed(s) || near.has(s.id));
}

/**
 * A surface mark lies on a bone (or an organ): drawn without it, it floats in the air. In every scene a mark whose host is not in the scene is left out (not drawn, not pickable),
 * and when the mark is the question itself its host is added, so it is shown (a bone is drawn faint like the rest of the context) with the mark.
 */
export function withMarkHosts(scene: QuizStructure[], catalogue: Pick<QuizCatalogue, 'structures'>, target: QuizStructure): QuizStructure[] {
  const ids = new Set(scene.map(s => s.id));
  let byId: Map<string, QuizStructure> | undefined;
  const missing: QuizStructure[] = [];
  const kept = scene.filter(s => {
    if (!s.host || ids.has(s.host)) return true;
    if (s.id !== target.id) return false;
    byId ??= new Map(catalogue.structures.map(x => [x.id, x]));
    const host = byId.get(s.host);
    if (host) missing.push(host);
    return true;
  });
  return missing.length ? [...kept, ...missing] : kept;
}

/** The three study modes share the region list above (adding a region to QUIZ_REGIONS makes it appear in the learning map, the Quiz chooser and the mock exam). */
export const LEARN_HUB_HASH = '#/learn';
export const EXAM_HASH = '#/exam';
export const learnHashOf = (region: QuizRegionId) => `${LEARN_HUB_HASH}/${region}`;
export const isLearnHub = (hash: string) => hash === LEARN_HUB_HASH || hash === `${LEARN_HUB_HASH}/`;
export const learnRegionOfHash = (hash: string): QuizRegionId | undefined => regionIds().find(id => learnHashOf(id) === hash);
export const isExam = (hash: string) => hash === EXAM_HASH || hash === `${EXAM_HASH}/`;
