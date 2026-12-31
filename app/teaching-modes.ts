import type {SceneState,SystemId} from './anatomy';

/** Teaching modes (unified learning mode, step 2): one button switches the whole head-neck view to one system, every group drawn in its own colour.
 * The groups below are anatomical content written in our own words (grouping, flow); the colours of the legend and of the 3D view come from the same table. */

export type TeachingModeId='overview'|'arteries'|'veins'|'nerves'|'bones'|'muscles';

export interface TeachingPart{id:string;name:string;system:string;kind?:string}

export interface TeachingGroupDef{
 key:string;en:string;zh:string;/** flow or branching relation, one short line */flow:string;color:string;
 /** parts of this system and name pattern; the first group that matches wins, so order matters */system:string;match:RegExp;
 /** landmark kinds only: drawn by selecting them (the scene draws marks of the selection), not by tinting */marks?:boolean;
 /** parts of a second system that belong to the group too (the laryngeal cartilages are filed under connective tissue, not bone) */also?:{system:string;match:RegExp};
}

export interface TeachingModeDef{id:TeachingModeId;en:string;zh:string;/** systems switched on besides the groups' own */context?:SystemId[];groups:TeachingGroupDef[]}

const G=(key:string,en:string,zh:string,flow:string,color:string,system:string,match:RegExp,marks?:boolean,also?:TeachingGroupDef['also']):TeachingGroupDef=>({key,en,zh,flow,color,system,match,marks,also});

const ARTERIES:TeachingGroupDef[]=[
 G('carotid-int','Common and internal carotid','頸總與頸內動脈','頸總動脈 → 頸內動脈 → 眼動脈、大腦前與中動脈','#c0392b','arterial',/common carotid|internal carotid|ophthalmic|anterior cerebral|middle cerebral|anterior communicating|posterior communicating|anterior choroidal|callosomarginal|pericallosal|frontobasal|central branch of (right|left) middle|artery of (right |left )?(central|precentral|postcentral)|anterior parietal|angular gyrus|insular|sphenoid part|lateral occipital artery|anterior temporal|polar temporal|posterior parietal|prefrontal|thalamoperforating|choroidal/i),
 G('carotid-ext','External carotid and branches','頸外動脈與分支','頸外動脈 → 甲狀腺上、舌、顏面、枕、耳後、咽升 → 上頜動脈、顳淺動脈','#e67e22','arterial',/external carotid|superior thyroid|lingual|facial artery|occipital artery|posterior auricular|ascending pharyngeal|maxillary|superficial temporal|temporal branch of superficial|cricothyroid|tonsillar|sublingual|submental|labial|infraorbital artery|meningeal|lateral nasal|angular artery|ascending palatine|superior laryngeal|suprahyoid/i),
 G('vertebrobasilar','Vertebral and basilar','椎動脈與基底動脈','鎖骨下動脈 → 椎動脈 → 基底動脈 → 大腦後動脈、小腦與腦橋分支','#8e44ad','arterial',/vertebral|basilar|cerebellar|pontine|posterior cerebral|spinal artery|posterior inferior|thalamogeniculate|medial occipital|splenial|calcarine|parieto-occipital|posterior temporal|hypothalamic/i),
 G('subclavian','Subclavian and thyrocervical','鎖骨下動脈與甲狀頸幹','頭臂動脈或主動脈弓 → 鎖骨下動脈 → 甲狀頸幹、肋頸幹、胸廓內動脈','#2874a6','arterial',/subclavian|thyrocervical|inferior thyroid|suprascapular|transverse cervical|costocervical|internal thoracic|ascending cervical|deep cervical|superior intercostal|supreme intercostal|superficial cervical|brachiocephalic|aortic arch/i),
 G('arteries-other','Other arteries','其他動脈','—','#7f8c8d','arterial',/.*/),
];
const VEINS:TeachingGroupDef[]=[
 G('sinuses','Dural sinuses and cerebral veins','顱內靜脈竇與腦靜脈','腦靜脈 → 硬腦膜靜脈竇 → 乙狀竇 → 頸內靜脈','#1f618d','venous',/sinus|cerebral vein|cerebellar vein|basal vein|great cerebral|internal cerebral|thalamostriate/i),
 G('internal-jugular','Internal jugular and brachiocephalic','頸內靜脈與頭臂靜脈','頸內靜脈 + 鎖骨下靜脈 → 頭臂靜脈 → 上腔靜脈','#2e86c1','venous',/internal jugular|subclavian|brachiocephalic|superior intercostal/i),
 G('facial-veins','Facial and superficial veins','顏面與淺層靜脈','顏面靜脈、下頜後靜脈 → 頸內或頸外靜脈','#48c9b0','venous',/facial|retromandibular|temporal|maxillary|auricular|lingual|external jugular|anterior jugular|occipital|angular|supraorbital|supratrochlear|labial|ophthalmic|pterygoid/i),
 G('vertebral-veins','Vertebral veins','椎靜脈與椎靜脈叢','椎內與椎外靜脈叢 → 椎靜脈 → 頭臂靜脈','#7d3c98','venous',/vertebral|plexus/i),
 G('veins-other','Other veins','其他靜脈','—','#7f8c8d','venous',/.*/),
];
const NERVES:TeachingGroupDef[]=[
 G('brain','Brain','腦','大腦、間腦、腦幹與小腦','#f1c40f','nervous',/gyrus|lobe|cerebell|cerebral hemisphere|thalamus|hypothalamus|midbrain|pons|medulla|hippocampus|amygdala|insula|lobule|caudate|putamen|globus|capsule|callosum|fornix|colliculus|geniculate|commissure|habenula|stria|septum|chiasm|tract|tuber|mammillary|peduncle|fossa|lamina|aqueduct|canal of spinal|brachium/i),
 G('cranial','Cranial nerves','腦神經','腦幹與眼、耳、顏面各感覺及運動核 → 腦神經 → 頭頸各器官','#d35400','nervous',/optic|oculomotor|trochlear|trigeminal|ophthalmic|maxillary nerve|mandibular nerve|abducens|facial nerve|vestibulocochlear|glossopharyngeal|vagus|accessory nerve|hypoglossal|nasociliary|frontal nerve|lacrimal nerve|supra-orbital|supratrochlear|infratrochlear|ethmoidal|ciliary|temporal nerve|auriculotemporal|zygomatic|pterygoid|pharyngeal nerve|spinal root|ganglion|laryngeal nerve|masseteric|petrosal|pterygopalatine|palatine nerve|nasopalatine/i),
 G('cervical','Cervical plexus and spinal nerves','頸神經叢與脊神經','頸脊神經前支 → 頸神經叢 → 頸部皮膚與頸肌、膈神經','#27ae60','nervous',/cervical|phrenic|plexus|spinal nerve|supraclavicular|transverse cervical|great auricular|lesser occipital/i),
 G('nerves-other','Other nerves','其他神經','—','#7f8c8d','nervous',/.*/),
];
const BONES:TeachingGroupDef[]=[
 G('neurocranium','Neurocranium','腦顱','額骨、頂骨、顳骨、枕骨、蝶骨、篩骨共同圍成顱腔','#d4ac0d','skeletal',/frontal bone|parietal bone|temporal bone|occipital bone|sphenoid|ethmoid/i),
 G('viscerocranium','Facial skeleton and mandible','顏面骨與下頜骨','上頜骨、顴骨、鼻骨、淚骨、顎骨、犁骨、下頜骨','#ca6f1e','skeletal',/maxilla|zygomatic|nasal bone|lacrimal bone|palatine bone|vomer|mandible/i),
 G('hyoid-larynx','Hyoid and laryngeal cartilage','舌骨與喉軟骨','舌骨 ↔ 甲狀軟骨 ↔ 環狀軟骨 ↔ 杓狀軟骨','#8e44ad','skeletal',/hyoid|thyroid cartilage|cricoid|arytenoid|corniculate|cuneiform|alar cartilage/i,false,{system:'connective',match:/^(thyroid|cricoid) cartilage$/i}),
 G('cervical-spine','Cervical spine and upper thorax','頸椎與上胸','寰椎 → 樞椎 → 第三至第七頸椎 → 第一胸椎；鎖骨與第一肋','#2e86c1','skeletal',/atlas|axis|vertebra|intervertebral|clavicle|first rib/i),
 G('teeth','Teeth','牙齒','上、下牙弓各十六顆，由中門齒向後排列','#bdc3c7','skeletal',/tooth|gingiva/i),
 G('foramina','Foramina, canals and fissures','孔、管與裂','顱底與顏面的孔、管、裂：以選取色標示於骨面','#c0392b','skeletal',/foramen|canal|fissure|meatus|notch/i,true),
 G('bones-other','Other bones','其他骨骼','—','#7f8c8d','skeletal',/.*/),
];
const MUSCLES:TeachingGroupDef[]=[
 G('extraocular','Extraocular muscles','眼外肌','眶尖總腱環 → 上、下、內、外直肌與上、下斜肌；上瞼提肌','#c0392b','muscular',/rectus$|oblique$|levator palpebrae|superior rectus|inferior rectus|medial rectus|lateral rectus|superior oblique|inferior oblique/i),
 G('mastication','Muscles of mastication','咀嚼肌','顳肌、咬肌、翼內肌、翼外肌 → 下頜骨（三叉神經下頜支）','#e67e22','muscular',/masseter|temporalis|pterygoid(?! canal)/i),
 G('expression','Facial expression','表情肌','顏面神經支配，起於顱骨或筋膜，止於皮膚','#e91e63','muscular',/orbicularis|zygomaticus|risorius|buccinator|mentalis|depressor|levator labii|levator anguli|nasalis|procerus|corrugator|frontalis|occipitalis|auricularis|temporoparietal|incisivus|epicranial/i),
 G('hyoid-muscles','Suprahyoid and infrahyoid','舌骨上、下肌群','舌骨上肌群上提舌骨與下頜；舌骨下肌群下拉舌骨與喉','#f1c40f','muscular',/digastric|mylohyoid|geniohyoid|stylohyoid|sternohyoid|omohyoid|sternothyroid|thyrohyoid/i),
 G('neck-lateral','Lateral and prevertebral neck','頸側與椎前肌','胸鎖乳突肌、斜角肌、闊頸肌；頸長肌與頭長肌','#2874a6','muscular',/sternocleidomastoid|scalen|platysma|longus colli|longus capitis|rectus capitis|obliquus|trapezius|levator scapulae|subclavius|rhomboid/i),
 G('tongue-palate','Tongue, palate, pharynx and larynx','舌、軟顎、咽與喉肌','舌肌 → 軟顎肌 → 咽縮肌 → 喉內肌','#8e44ad','muscular',/glossus|uvular|veli palatini|palatoglossus|palatopharyngeus|salpingopharyngeus|stylopharyngeus|constrictor|crico-arytenoid|cricothyroid|arytenoid|thyro-arytenoid|vocalis|aryepiglotticus|tensor veli|tongue/i),
 G('neck-deep','Deep posterior neck','頸後深層肌','夾肌、半棘肌、棘肌、橫突間肌與枕下肌群','#27ae60','muscular',/splenius|semispinalis|spinalis|longissimus|iliocostalis|rotator|interspinal|intertransvers|multifidus/i),
 G('muscles-other','Other muscles','其他肌肉','—','#7f8c8d','muscular',/.*/),
];
const OVERVIEW:TeachingGroupDef[]=[
 G('ov-bones','Skeleton','骨骼','顱骨、下頜骨、舌骨、頸椎','#d4ac0d','skeletal',/.*/),
 G('ov-muscles','Muscles','肌肉','表情、咀嚼、舌骨上下與頸部肌肉','#c0392b','muscular',/.*/),
 G('ov-arteries','Arteries','動脈','頸總 → 頸內／頸外；鎖骨下 → 椎動脈','#e74c3c','arterial',/.*/),
 G('ov-veins','Veins','靜脈','顱內靜脈竇 → 頸內靜脈 → 頭臂靜脈','#2874a6','venous',/.*/),
 G('ov-nerves','Nerves','神經','腦、腦神經、頸神經叢','#f39c12','nervous',/.*/),
];

export const TEACHING_MODES:TeachingModeDef[]=[
 {id:'overview',en:'Overview',zh:'總覽',groups:OVERVIEW},
 {id:'arteries',en:'Arteries',zh:'動脈',context:['skeletal'],groups:ARTERIES},
 {id:'veins',en:'Veins',zh:'靜脈',context:['skeletal'],groups:VEINS},
 {id:'nerves',en:'Nerves',zh:'神經',context:['skeletal'],groups:NERVES},
 {id:'bones',en:'Bones and openings',zh:'骨骼與孔道',groups:BONES},
 {id:'muscles',en:'Muscles',zh:'肌肉',context:['skeletal'],groups:MUSCLES},
];

export const modeById=(id:TeachingModeId)=>TEACHING_MODES.find(m=>m.id===id)!;

export interface ResolvedGroup extends TeachingGroupDef{ids:string[];left:string[];right:string[];mid:string[]}

/** Does a group take this part (its own system and pattern, or the second system it also covers)? */
const takes=(g:TeachingGroupDef,p:TeachingPart)=>(g.system===p.system&&g.match.test(p.name))||(!!g.also&&g.also.system===p.system&&g.also.match.test(p.name));

/**
 * Distribute the head parts over the groups of a mode (first matching group wins). `sideOf` tells the side of a part.
 * `hostOf` names the bone or cartilage a landmark lies on: a mark is a patch on that structure, so it is listed only when the mode draws its host too;
 * otherwise it would hang in the air (the jugular notch of the sternum, the suprascapular notch of the scapula: their bones lie below the head view).
 */
export function resolveGroups<P extends TeachingPart>(mode:TeachingModeDef,parts:P[],sideOf:(p:P)=>'left'|'right'|'midline',hostOf?:(p:P)=>string|undefined):ResolvedGroup[]{
 const out:ResolvedGroup[]=mode.groups.map(g=>({...g,ids:[],left:[],right:[],mid:[]}));
 const isMark=(p:P)=>p.kind==='landmark'||p.kind==='region',drawn=new Set<string>(),marks:[P,ResolvedGroup][]=[];
 const put=(g:ResolvedGroup,p:P)=>{g.ids.push(p.id);const s=sideOf(p);(s==='left'?g.left:s==='right'?g.right:g.mid).push(p.id);};
 for(const p of parts){
  for(const g of out){
   if(!!g.marks!==isMark(p)||!takes(g,p))continue;
   if(isMark(p))marks.push([p,g]);else{put(g,p);drawn.add(p.name);}
   break;
  }
 }
 for(const [p,g] of marks){const host=hostOf?.(p);if(host===undefined||drawn.has(host))put(g,p);}
 return out.filter(g=>g.ids.length>0);
}

export interface TeachingUi{mode:TeachingModeId;/** group keys switched off */off:string[];left:boolean;right:boolean}

/** The scene fields a teaching mode sets. `context` = skull etc. drawn see-through behind the coloured groups. */
export type TeachingScene=Pick<SceneState,'visible'|'focusParts'|'fadedParts'|'lungTint'|'selected'|'noJointExtras'>;

export interface TeachingContext{ids:string[];systems:SystemId[];faded:boolean}

/** Context of a mode: what stays drawn besides its groups (skull behind vessels, nerves and muscles; every other head structure in the overview). */
export function teachingContext(mode:TeachingModeDef,groups:ResolvedGroup[],parts:TeachingPart[]):TeachingContext{
 const own=new Set(groups.flatMap(g=>g.ids)),isMark=(p:TeachingPart)=>p.kind==='landmark'||p.kind==='region';
 if(mode.id==='overview'){const rest=parts.filter(p=>!own.has(p.id)&&!isMark(p));return{ids:rest.map(p=>p.id),systems:[...new Set(rest.map(p=>p.system))] as SystemId[],faded:false};}
 const sys=mode.context??[];const rest=parts.filter(p=>sys.includes(p.system as SystemId)&&!own.has(p.id)&&!isMark(p));
 return{ids:rest.map(p=>p.id),systems:sys,faded:true};
}

export function teachingScene(ui:TeachingUi,groups:ResolvedGroup[],ctx:TeachingContext):TeachingScene{
 const shown=(g:ResolvedGroup)=>!ui.off.includes(g.key);
 const pick=(g:ResolvedGroup)=>[...g.mid,...(ui.left?g.left:[]),...(ui.right?g.right:[])];
 const active=groups.filter(shown);
 const drawn=active.filter(g=>!g.marks),marks=active.filter(g=>g.marks);
 const systems=[...new Set([...drawn.flatMap(g=>g.also?[g.system,g.also.system]:[g.system]),...(ctx.ids.length?ctx.systems:[])])] as SystemId[];
 const colored=drawn.map(g=>({ids:pick(g),color:g.color})).filter(t=>t.ids.length>0);
 const coloredIds=new Set(colored.flatMap(t=>t.ids));
 const ctxIds=ctx.ids.filter(id=>!coloredIds.has(id));
 return{
  visible:systems,
  focusParts:[...coloredIds,...ctxIds,...marks.flatMap(pick)],
  fadedParts:ctx.faded?ctxIds:[],
  lungTint:colored,
  selected:marks.flatMap(pick),
  // connective tissue is on only for the laryngeal cartilages a bone group also takes: the ligaments and capsules of the joint models stay off
  noJointExtras:!drawn.some(g=>g.system==='connective')&&!(ctx.ids.length&&ctx.systems.includes('connective')),
 };
}
