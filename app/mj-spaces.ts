import type {Part} from './anatomy';
import {anatomicalSide,correctedPartName} from './mj-part-regions';

/**
 * Anatomical spaces listed in the 分層解剖 panel. Each space names the structures that bound it and the
 * structures that pass through it, in the wording of its data card (the boundaries and contents lines of the
 * schematic space). `re` matches atlas part names (lower case, either side); `nerve` is the base name of a mesh of
 * the nerve system, which is not part of the atlas parts.
 */
export type SpaceGroup='shoulder'|'arm'|'hand'|'lower'|'head'|'trunk'|'pelvis';
/** `role` is the position of the structure at the space ("上界", "底" …), shown in its label. */
export interface SpaceItem{en:string;zh:string;re?:RegExp;nerve?:string;role?:string}
/**
 * `r` is the radius (metres) of the sphere around the meeting point of the boundaries inside which the boundaries and contents are highlighted (the highlight fades out towards its edge).
 * `look` is the camera direction as [outward, up, front]: outward is towards the side the limb is on, front is +1 from the front and -1 from the back.
 * `missing` lists boundary and content structures the dissection panel names but the model does not have (reported in REVIEW_LOG.md; never replaced by a made-up mesh).
 */
/**
 * The five roles of a structure at a special region (redesigned display, `solid` regions): the structures that bound it, its roof (lifted off by default, dashed outline),
 * its floor (always drawn), what passes through it, and related structures nearby. The text of `role` ("內上界", "第三段" …) is shown after the name.
 */
export type SpaceRole='boundary'|'roof'|'floor'|'content'|'related';
export const SPACE_ROLES:{key:SpaceRole;en:string;zh:string;/** said after the name when the item has no role text of its own */plain:string}[]=[
 {key:'boundary',en:'Boundaries',zh:'邊界',plain:'邊界'},{key:'roof',en:'Roof',zh:'頂',plain:'頂'},{key:'floor',en:'Floor',zh:'底',plain:'底'},
 {key:'content',en:'Contents',zh:'內容物',plain:'內容物'},{key:'related',en:'Related structures',zh:'相關結構',plain:'相關結構'}];
export interface SpaceDef{id:string;en:string;zh:string;group:SpaceGroup;/** lower-case name of the schematic space part, without side; it is never drawn */part:string;r:number;look:[number,number,number];boundaries:SpaceItem[];contents:SpaceItem[];missing?:string[];related?:string[];/** redesigned display: every structure drawn solid, the unrelated ones hidden (optionally faded), roof lifted off by default */solid?:boolean;/** a foramen open at both ends: no roof and no floor */through?:boolean;/** deep region of the head: the bones that do not form its walls are hidden (a skull in front of it would block the view) */openView?:boolean;/** mid-sagittal style opening (the nasal cavity): the camera looks at the side chosen from outside; skin, face muscles and the listed bones of that side are hidden, the septum is faded; when an item of `septum` is picked the septum stays and the lateral wall is faded instead */openSide?:{hideSystems:string[];septum:string[];septumRe:RegExp;wall:RegExp;/** system whose colour the surface marks of the region are drawn in (the superior and middle conchae are marks on the ethmoid: in bone colour they would not show on the bone) */markSystem?:string};/** the structures around are drawn faded as a reference as soon as the region is picked */surround?:boolean;roof?:SpaceItem[];floor?:SpaceItem[];relatedStructures?:SpaceItem[]}

const m=(en:string,zh:string,re:RegExp,role?:string):SpaceItem=>({en,zh,re,role});
const n=(en:string,zh:string,nerve:string,role?:string):SpaceItem=>({en,zh,nerve,role});

const teresMinor=(role:string)=>m('Teres minor','小圓肌',/^(?:left |right )?teres minor$/,role);
const teresMajor=(role:string)=>m('Teres major','大圓肌',/^(?:left |right )?teres major$/,role);
const tricepsLong=(role:string)=>m('Triceps brachii, long head','肱三頭肌長頭',/^long head of \w+ triceps brachii$/,role);
const tricepsLateral=m('Triceps brachii, lateral head','肱三頭肌外側頭',/^lateral head of \w+ triceps brachii$/,'外側界');
const humerus=(role:string)=>m('Humerus','肱骨',/^(?:left |right )?humerus$/,role);
const medianNerve=(role?:string)=>n('Median nerve','正中神經','Median nerve',role);
const radialNerve=(role?:string)=>n('Radial nerve','橈神經','Radial nerve',role);
const femoralArtery=m('Femoral artery','股動脈',/^(?:left |right )femoral artery$/,'內容物');
const femoralVein=m('Femoral vein','股靜脈',/^(?:left |right )femoral vein$/,'內容物');
const sartorius=(role:string)=>m('Sartorius','縫匠肌',/^(?:left |right )?sartorius$/,role);
const adductorLongus=(role:string)=>m('Adductor longus','內收長肌',/^(?:left |right )?adductor longus$/,role);
const adductorMagnus=(role:string)=>m('Adductor magnus','內收大肌',/^(?:left |right )?adductor magnus$/,role);
const scm=(role:string)=>m('Sternocleidomastoid','胸鎖乳突肌',/^(?:left |right )sternocleidomastoid$/,role);
const mandible=(role:string)=>m('Mandible','下頜骨',/^mandible$/,role);
const platysma=(role:string)=>m('Platysma','闊頸肌',/^(?:left |right )platysma$/,role);

export const SPACES:SpaceDef[]=[
 {id:'quadrangular',en:'Quadrangular space',zh:'四邊孔',group:'shoulder',part:'quadrangular space',r:.04,look:[0,.12,-1],solid:true,through:true,
  related:['triangular','triangular-interval'],
  boundaries:[teresMinor('上界'),teresMajor('下界'),tricepsLong('內側界'),m('Surgical neck of humerus','肱骨外科頸',/surgical neck of/,'外側界')],
  contents:[n('Axillary nerve','腋神經','Axillary nerve'),m('Posterior circumflex humeral artery','旋肱後動脈',/posterior circumflex humeral artery/),m('Posterior circumflex humeral vein','旋肱後靜脈',/posterior circumflex humeral vein/)],
  relatedStructures:[m('Subscapularis','肩胛下肌',/^(?:left |right )?subscapularis$/,'相關結構（前方）')]},
 {id:'triangular',en:'Triangular space',zh:'三邊孔',group:'shoulder',part:'triangular space',r:.03,look:[0,.12,-1],solid:true,through:true,
  related:['quadrangular','triangular-interval'],
  boundaries:[teresMinor('上界'),teresMajor('下界'),tricepsLong('外側界')],
  contents:[m('Circumflex scapular artery','旋肩胛動脈',/circumflex scapular artery/),m('Circumflex scapular vein','旋肩胛靜脈',/circumflex scapular vein/)],
  relatedStructures:[m('Subscapular artery','肩胛下動脈',/^(?:left |right )?subscapular artery$/,'相關結構（旋肩胛動脈的來源）')],
  missing:['Lateral border of scapula 肩胛骨外側緣（模型沒有此骨性標記）']},
 {id:'triangular-interval',en:'Triangular interval',zh:'三邊裂',group:'shoulder',part:'triangular interval',r:.035,look:[0,.12,-1],solid:true,
  related:['quadrangular','triangular'],
  boundaries:[teresMajor('上界'),tricepsLong('內側界'),tricepsLateral],
  floor:[humerus('底（橈神經溝）')],
  contents:[radialNerve(),m('Deep brachial artery','肱深動脈',/deep brachial artery/)]},
 {id:'clavipectoral',en:'Clavipectoral triangle',zh:'三角肌胸大肌三角',group:'shoulder',part:'clavipectoral triangle',r:.04,look:[0,.2,1],solid:true,
  boundaries:[m('Clavicle','鎖骨',/^(?:left |right )?clavicle$/,'上界'),m('Deltoid','三角肌',/part of \w+ deltoid$/,'外側界'),m('Pectoralis major, clavicular part','胸大肌鎖骨部',/^clavicular part of \w+ pectoralis major$/,'內側界')],
  floor:[m('Pectoralis minor','胸小肌',/^(?:left |right )?pectoralis minor$/,'底（深面）')],
  contents:[m('Cephalic vein','頭靜脈',/^(?:left |right )cephalic vein$/),m('Thoraco-acromial artery, deltoid branch','胸肩峰動脈（三角肌支）',/deltoid branch of (?:left |right )?thoraco-acromial artery/)],
  relatedStructures:[m('Axillary vein','腋靜脈',/axillary vein$/,'相關結構（頭靜脈注入處）')],
  missing:['Clavipectoral fascia 鎖胸筋膜（底；模型沒有）','Skin and superficial fascia 皮膚與淺筋膜（頂；不繪製）']},
 {id:'axillary-fossa',en:'Axillary fossa',zh:'腋窩',group:'shoulder',part:'axillary fossa',r:.075,look:[.35,-.55,.8],solid:true,
  boundaries:[m('Pectoralis major','胸大肌',/part of \w+ pectoralis major$/,'前壁（腋前襞）'),m('Pectoralis minor','胸小肌',/^(?:left |right )?pectoralis minor$/,'前壁'),m('Subscapularis','肩胛下肌',/^(?:left |right )?subscapularis$/,'後壁'),teresMajor('後壁'),m('Latissimus dorsi','背闊肌',/latissimus dorsi/,'後壁（腋後襞）'),m('Serratus anterior','前鋸肌',/serratus anterior/,'內側壁'),humerus('外側壁（結節間溝附近）')],
  roof:[m('Clavicle','鎖骨',/^(?:left |right )?clavicle$/,'頂（頸腋管入口前界）'),m('First rib','第一肋',/^(?:left |right )?first rib$/,'頂（頸腋管入口內側界）')],
  contents:[m('Axillary artery','腋動脈',/axillary artery$/),m('Axillary vein','腋靜脈',/axillary vein$/),m('Lateral and medial cords of brachial plexus','臂神經叢外側束與內側束',/(?:lateral|medial) cord of brachial plexus/),n('Posterior cord of brachial plexus','臂神經叢後側束','Posterior cord of brachial plexus')],
  relatedStructures:[m('Axillary sheath','腋鞘',/axillary sheath/,'相關結構（選取時才畫出）')],
  missing:['Axillary lymph nodes 腋淋巴結（內容物；模型沒有）','Superior border of scapula 肩胛骨上緣（頂，頸腋管入口後界；模型沒有此骨性標記）','Skin and axillary fascia 皮膚與腋筋膜（底；不繪製）']},
 {id:'cubital',en:'Cubital fossa',zh:'肘窩',group:'arm',part:'cubital fossa',r:.05,look:[0,.25,1],solid:true,
  boundaries:[m('Pronator teres','旋前圓肌',/pronator teres/,'內側界'),m('Brachioradialis','肱橈肌',/^(?:left |right )?brachioradialis$/,'外側界'),m('Medial epicondyle of humerus','肱骨內上髁',/medial epicondyle of humerus/,'上界（兩上髁連線）')],
  roof:[m('Median cubital vein','肘正中靜脈',/median cubital vein/,'頂（淺靜脈）')],
  floor:[m('Brachialis','肱肌',/^(?:left |right )?brachialis$/,'底'),m('Supinator','旋後肌',/^(?:left |right )?supinator$/,'底')],
  contents:[m('Biceps brachii (distal tendon)','肱二頭肌（遠端肌腱）',/distal tendon of biceps brachii$/),m('Brachial artery','肱動脈',/^(?:left |right )brachial artery$/),medianNerve()],
  relatedStructures:[radialNerve('相關結構')],
  missing:['Bicipital aponeurosis 肱二頭肌腱膜（頂；模型沒有）','Lateral epicondyle of humerus 肱骨外上髁（上界；模型沒有此骨性標記）']},
 {id:'snuffbox',en:'Anatomical snuffbox',zh:'解剖鼻煙盒',group:'hand',part:'anatomical snuffbox',r:.03,look:[.8,.1,-.6],solid:true,
  boundaries:[m('Extensor pollicis longus','拇長伸肌',/extensor pollicis longus/,'尺側界'),m('Abductor pollicis longus','拇長展肌',/abductor pollicis longus/,'橈側界'),m('Extensor pollicis brevis','拇短伸肌',/extensor pollicis brevis/,'橈側界'),m('Radius (styloid process)','橈骨（莖突）',/^(?:left |right )?radius$/,'近側界')],
  floor:[m('Scaphoid','舟狀骨',/^(?:left |right )scaphoid$/,'底'),m('Trapezium','大多角骨',/^(?:left |right )trapezium$/,'底')],
  contents:[m('Radial artery','橈動脈',/^(?:left |right )radial artery$/)],
  relatedStructures:[n('Superficial branch of radial nerve','橈神經淺支','Superficial branch of radial nerve','相關結構'),m('Cephalic vein','頭靜脈',/^(?:left |right )cephalic vein$/,'相關結構')],
  missing:['Skin 皮膚（頂；不繪製）']},
 {id:'carpal-tunnel',en:'Carpal tunnel',zh:'腕隧道',group:'hand',part:'carpal tunnel',r:.035,look:[0,.2,1],
  boundaries:[m('Flexor retinaculum (wrist)','屈肌支持帶（腕）',/flexor retinaculum of \w+ wrist/,'頂'),m('Carpal bones','腕骨',/^(?:left |right )(?:scaphoid|lunate|triquetrum|pisiform|trapezium|trapezoid|capitate|hamate)$/,'底（腕骨溝）')],
  contents:[medianNerve(),m('Flexor digitorum superficialis','屈指淺肌',/flexor digitorum superficialis/),m('Flexor digitorum profundus','屈指深肌',/flexor digitorum profundus/),m('Flexor pollicis longus','屈拇長肌',/flexor pollicis longus/)]},
 {id:'tarsal-tunnel',en:'Tarsal tunnel',zh:'跗管',group:'lower',part:'tarsal tunnel',r:.04,look:[-1,.1,.2],solid:true,
  boundaries:[m('Tibia (medial malleolus)','脛骨（內踝）',/^(?:left |right )tibia$/,'前上界')],
  roof:[m('Flexor retinaculum (ankle)','屈肌支持帶（踝）',/flexor retinaculum of (?:left |right )?ankle/,'頂')],
  floor:[m('Talus','距骨',/^(?:left |right )talus$/,'底（外側）'),m('Calcaneus','跟骨',/^(?:left |right )calcaneus$/,'底（下界，載距突）')],
  contents:[m('Tibialis posterior','脛後肌',/^(?:left |right )tibialis posterior$/,'內容物（由前到後第 1）'),m('Flexor digitorum longus','屈趾長肌',/^(?:left |right )flexor digitorum longus$/,'內容物（第 2）'),m('Posterior tibial artery','脛後動脈',/^(?:left |right )posterior tibial artery$/,'內容物（第 3）'),m('Posterior tibial vein','脛後靜脈',/^(?:left |right )posterior tibial vein$/,'內容物（第 4）'),n('Tibial nerve','脛神經','Tibial nerve','內容物（第 5）'),m('Flexor hallucis longus','屈拇長肌',/^(?:left |right )flexor hallucis longus$/,'內容物（第 6）')],
  relatedStructures:[n('Medial plantar nerve','足底內側神經','Medial plantar nerve','相關結構（脛神經的終支）'),n('Lateral plantar nerve','足底外側神經','Lateral plantar nerve','相關結構（脛神經的終支）')]},
 {id:'lesser-sciatic-foramen',en:'Lesser sciatic foramen',zh:'坐骨小孔',group:'pelvis',part:'lesser sciatic foramen',r:.04,look:[0,.1,-1],solid:true,
  boundaries:[m('Spine of ischium','坐骨棘',/spine of ischium/,'上界'),m('Ischial tuberosity','坐骨粗隆',/ischial tuberosity/,'下界')],
  floor:[m('Hip bone (ischium)','髖骨（坐骨體後面）',/^(?:left |right )?hip bone$/,'底')],
  contents:[m('Obturator internus','閉孔內肌',/^(?:left |right )?obturator internus$/,'內容物（肌腱經此出骨盆）'),n('Pudendal nerve','陰部神經','Pudendal nerve'),m('Internal pudendal artery','內陰動脈',/internal pudendal artery/),m('Internal pudendal vein','內陰靜脈',/internal pudendal vein/),m('Nerve to obturator internus','閉孔內肌神經',/nerve to obturator internus/)],
  relatedStructures:[m('Piriformis','梨狀肌',/^(?:left |right )?piriformis$/,'相關結構（經坐骨大孔）'),n('Sciatic nerve','坐骨神經','Sciatic nerve','相關結構（經坐骨大孔）')],
  missing:['Sacrospinous ligament 薦棘韌帶（前上界；模型沒有獨立網格）','Sacrotuberous ligament 薦粗隆韌帶（後界；模型沒有獨立網格）']},
 {id:'femoral-triangle',en:'Femoral triangle',zh:'股三角',group:'lower',part:'femoral triangle',r:.08,look:[.15,.55,1],solid:true,
  related:['adductor-canal','adductor-hiatus','popliteal-fossa'],
  boundaries:[m('Inguinal ligament','腹股溝韌帶',/^(?:left |right )?inguinal ligament$/,'上界'),sartorius('外側界（內側緣）'),adductorLongus('內側界（內側緣）')],
  floor:[m('Iliacus','髂肌',/^(?:left |right )?iliacus$/,'底（外）'),m('Psoas major','腰大肌',/^(?:left |right )?psoas major$/,'底（外）'),m('Pectineus','恥骨肌',/^(?:left |right )?pectineus$/,'底（內）')],
  contents:[n('Femoral nerve','股神經','Femoral nerve','內容物（最外）'),m('Femoral artery','股動脈',/^(?:left |right )femoral artery$/,'內容物'),m('Femoral vein','股靜脈',/^(?:left |right )femoral vein$/,'內容物'),m('Femoral sheath','股鞘',/^(?:left |right )?femoral sheath$/,'內容物（包住動脈、靜脈與股管；選取時才畫出）')],
  relatedStructures:[m('Great saphenous vein','大隱靜脈',/^(?:left |right )great saphenous vein$/,'相關結構（注入股靜脈）')],
  missing:['Fascia lata 闊筋膜（頂，含篩筋膜；模型沒有）','Femoral canal and inguinal lymph nodes 股管與腹股溝淺淋巴結（模型沒有）']},
 {id:'adductor-canal',en:'Adductor canal',zh:'內收肌管',group:'lower',part:'adductor canal',r:.075,look:[-1,.05,.45],solid:true,
  related:['femoral-triangle','adductor-hiatus','popliteal-fossa'],
  boundaries:[m('Vastus medialis','股內側肌',/^(?:left |right )?vastus medialis$/,'外側界')],
  roof:[sartorius('頂（前內側）')],
  floor:[adductorLongus('底（後）'),adductorMagnus('底（後）')],
  contents:[femoralArtery,femoralVein,n('Saphenous nerve','隱神經','Saphenous nerve'),m('Nerve to vastus medialis','股內側肌神經',/^(?:left |right )nerve to vastus medialis$/)],
  missing:['Vastoadductor membrane 股內收肌管板（頂；模型沒有）']},
 {id:'adductor-hiatus',en:'Adductor hiatus',zh:'內收肌裂孔',group:'lower',part:'adductor hiatus',r:.03,look:[-1,.05,.3],
  related:['adductor-canal','popliteal-fossa'],
  boundaries:[adductorMagnus('邊緣（肌腱部的裂孔）'),m('Femur','股骨',/^(?:left |right )?femur$/,'外側')],
  contents:[femoralArtery,femoralVein,m('Popliteal artery','膕動脈',/^(?:left |right )popliteal artery$/),m('Popliteal vein','膕靜脈',/^(?:left |right )popliteal vein$/)]},
 {id:'popliteal-fossa',en:'Popliteal fossa',zh:'膕窩',group:'lower',part:'popliteal fossa',r:.07,look:[0,.15,-1],solid:true,
  related:['adductor-hiatus','adductor-canal','femoral-triangle'],
  boundaries:[m('Biceps femoris','股二頭肌',/biceps femoris/,'上外側界'),m('Semimembranosus','半膜肌',/^(?:left |right )?semimembranosus$/,'上內側界'),m('Semitendinosus','半腱肌',/^(?:left |right )?semitendinosus$/,'上內側界'),m('Gastrocnemius, lateral head','腓腸肌外側頭',/^lateral head of \w+ gastrocnemius$/,'下外側界'),m('Plantaris','蹠肌',/^(?:left |right )?plantaris$/,'下外側界'),m('Gastrocnemius, medial head','腓腸肌內側頭',/^medial head of \w+ gastrocnemius$/,'下內側界')],
  roof:[m('Small saphenous vein','小隱靜脈',/^(?:left |right )small saphenous vein$/,'頂（穿頂注入膕靜脈）')],
  floor:[m('Femur','股骨',/^(?:left |right )?femur$/,'底（膕面）'),m('Popliteus','膕肌',/^(?:left |right )?popliteus$/,'底')],
  contents:[n('Tibial nerve','脛神經','Tibial nerve','內容物（最淺）'),n('Common fibular nerve','腓總神經','Common fibular nerve','內容物（沿股二頭肌內側緣向外下）'),m('Popliteal vein','膕靜脈',/^(?:left |right )popliteal vein$/),m('Popliteal artery','膕動脈',/^(?:left |right )popliteal artery$/,'內容物（最深，貼近股骨與關節囊）')],
  relatedStructures:[n('Medial sural cutaneous nerve','腓腸內側皮神經','Medial sural cutaneous nerve','相關結構（脛神經的皮支）')],
  missing:['Popliteal fascia 膕筋膜（頂；模型沒有）','Oblique popliteal ligament and posterior knee capsule 膕斜韌帶與膝關節後囊（底；模型沒有）','Popliteal surface of femur 股骨膕面（模型沒有此骨性標記，以股骨代替）','Popliteal lymph nodes 膕淋巴結（模型沒有）']},
 {id:'suboccipital',en:'Suboccipital triangle',zh:'枕下三角',group:'head',part:'suboccipital triangle',r:.03,look:[0,.2,-1],solid:true,
  boundaries:[m('Rectus capitis posterior major','頭後大直肌',/rectus capitis posterior major/,'內上界'),m('Obliquus capitis superior','頭上斜肌',/obliquus capitis superior/,'外上界'),m('Obliquus capitis inferior','頭下斜肌',/obliquus capitis inferior/,'下界')],
  roof:[m('Semispinalis capitis','頭半棘肌',/^(?:left |right )?semispinalis capitis$/,'頂')],
  floor:[m('Posterior arch of atlas','寰椎後弓',/posterior arch of atlas/,'底')],
  contents:[m('Vertebral artery','椎動脈',/^(?:left |right )vertebral artery$/,'內容物（第三段）'),n('Suboccipital nerve','枕下神經','Suboccipital nerve','內容物（C1 後支）'),n('Suboccipital venous plexus','枕下靜脈叢','Suboccipital venous plexus')],
  relatedStructures:[n('Greater occipital nerve','枕大神經','Greater occipital nerve','相關結構（C2 後支）')],
  missing:['Posterior atlanto-occipital membrane 寰枕後膜（底；模型沒有）']},
 {id:'ischioanal-fossa',en:'Ischioanal fossa',zh:'坐骨肛門窩',group:'pelvis',part:'ischioanal fossa',r:.07,look:[.25,-1,-.25],solid:true,
  boundaries:[m('External anal sphincter','肛門外括約肌',/^external anal sphincter$/,'內側界'),
   m('Obturator internus','閉孔內肌',/^(?:left |right )?obturator internus$/,'外側界（表面覆有閉孔筋膜）'),
   m('Ischial tuberosity','坐骨粗隆',/ischial tuberosity/,'外側界（下部）'),
   m('Hip bone (ischium)','髖骨（坐骨）',/^(?:left |right )?hip bone$/,'外側界（骨壁）'),
   m('Gluteus maximus','臀大肌',/^(?:left |right )?gluteus maximus$/,'後界（下緣）'),
   m('Superficial transverse perineal muscle','會陰淺橫肌',/superficial transverse perineal muscle/,'前界'),
   m('Perineal membrane','會陰膜',/^perineal membrane$/,'前界（前隱窩上方）')],
  roof:[m('Levator ani (puborectalis, pubococcygeus, iliococcygeus)','提肛肌（恥骨直腸肌、恥尾肌、髂尾肌）',/^(?:left |right )?(?:puborectalis|pubococcygeus|iliococcygeus)$/,'頂與內上壁（尖端）')],
  contents:[n('Pudendal nerve','陰部神經','Pudendal nerve','內容物（行於外側壁的陰部管內）'),m('Internal pudendal artery','內陰部動脈',/internal pudendal artery/,'內容物（行於陰部管內）'),m('Internal pudendal vein','內陰部靜脈',/internal pudendal vein/,'內容物（行於陰部管內）')],
  missing:['Ischioanal fat 坐骨肛門窩脂肪（充填窩內的脂肪組織；模型沒有）','Inferior rectal vessels and nerve 直腸下血管與神經（橫過窩到肛管；模型沒有獨立網格）','Obturator fascia and pudendal canal 閉孔筋膜與陰部管（外側壁的筋膜；模型沒有獨立網格）','Sacrotuberous ligament 薦粗隆韌帶（後界；模型沒有獨立網格）']},
 {id:'aortic-hiatus',en:'Aortic hiatus',zh:'主動脈裂孔',group:'trunk',part:'aortic hiatus',r:.04,look:[0,.2,1],
  boundaries:[m('Diaphragm','橫膈',/^diaphragm$/)],
  contents:[m('Aorta','主動脈',/^(?:descending thoracic aorta|abdominal aorta|descending aorta)$/),m('Thoracic duct','胸管',/^thoracic duct$/),m('Azygos vein','奇靜脈',/^azygos vein$/)]},
 // the recess between the two folds of each side of the larynx: picking it lights the vestibular fold above and the vocal fold below, the gap between them is the ventricle (user 2026-12-08)
 {id:'laryngeal-ventricle',en:'Laryngeal ventricle',zh:'喉室',group:'head',part:'laryngeal ventricle',r:.015,look:[0,.8,.6],
  boundaries:[m('Vestibular fold','前庭襞',/^(?:left |right )vestibular fold$/,'上界'),m('Vocal fold','聲帶襞',/^(?:left |right )vocal fold$/,'下界')],
  contents:[]},
 // the triangles of the neck (user 2026-12-12, head and neck regions, grade 甲): the boundaries are the real muscles and bone, nothing is drawn for the triangle itself
 {id:'anterior-triangle-neck',en:'Anterior triangle of the neck',zh:'頸前三角',group:'head',part:'anterior triangle of the neck',r:.075,look:[.55,.05,1],solid:true,
  related:['carotid-triangle','submandibular-triangle','posterior-triangle-neck'],
  boundaries:[scm('後界（前緣）'),mandible('上界（下緣）')],
  roof:[platysma('頂')],
  contents:[m('Common carotid artery','頸總動脈',/^(?:left |right )common carotid artery$/),m('Internal carotid artery','頸內動脈',/^(?:left |right )internal carotid artery$/),
   m('Internal jugular vein','頸內靜脈',/^(?:left |right )internal jugular vein$/),n('Vagus nerve','迷走神經','Vagus nerve (X)'),n('Hypoglossal nerve','舌下神經','Hypoglossal nerve (XII)'),
   m('Ansa cervicalis','頸袢',/^(?:left |right )ansa cervicalis$/),m('Submandibular gland','下頜下腺',/^(?:left |right )submandibular gland$/,'內容物（下頜下三角內）')],
  relatedStructures:[m('Sternohyoid','胸骨舌骨肌',/^(?:left |right )sternohyoid$/,'相關結構（肌三角）'),m('Sternothyroid','胸骨甲狀肌',/^(?:left |right )sternothyroid$/,'相關結構（肌三角）'),
   m('Thyroid gland','甲狀腺',/^thyroid gland$/,'相關結構（肌三角深面）'),m('Hyoid bone','舌骨',/^hyoid bone$/,'相關結構（分隔舌骨上與舌骨下部分）')],
  missing:['Midline of the neck 頸部正中線（前界；沒有模型，以兩側三角相接處表示）','Investing layer of deep cervical fascia 頸深筋膜淺層（頂；模型沒有）','External carotid artery 頸外動脈（模型在頸部血管層，未能在此高亮；其分支另列於頸動脈三角）']},
 {id:'posterior-triangle-neck',en:'Posterior triangle of the neck',zh:'頸後三角',group:'head',part:'posterior triangle of the neck',r:.07,look:[.8,.1,.55],solid:true,
  related:['anterior-triangle-neck'],
  boundaries:[scm('前界（後緣）'),m('Trapezius (descending part)','斜方肌（下降部）',/^descending part of (?:left|right) trapezius$/,'後界（前緣）'),m('Clavicle','鎖骨',/^(?:left |right )clavicle$/,'下界（中三分之一）')],
  roof:[platysma('頂（下部）')],
  floor:[m('Splenius capitis','頭夾肌',/^(?:left |right )splenius capitis$/,'底'),m('Levator scapulae','提肩胛肌',/^(?:left |right )levator scapulae$/,'底'),
   m('Scalenus posterior','後斜角肌',/^(?:left |right )scalenus posterior$/,'底'),m('Scalenus medius','中斜角肌',/^(?:left |right )scalenus medius$/,'底'),m('Scalenus anterior','前斜角肌',/^(?:left |right )scalenus anterior$/,'底（下內角）')],
  contents:[n('Accessory nerve','副神經','Accessory nerve (XI)','內容物（斜越三角到斜方肌）'),n('Lesser occipital nerve','枕小神經','Lesser occipital nerve','內容物（頸叢皮支）'),n('Great auricular nerve','耳大神經','Great auricular nerve','內容物（頸叢皮支）'),
   m('External jugular vein','頸外靜脈',/^(?:left |right )external jugular vein$/,'內容物（穿頂注入鎖骨下靜脈）'),m('Subclavian artery','鎖骨下動脈',/^(?:left |right )subclavian artery$/,'內容物（第三段）'),
   n('Roots and trunks of brachial plexus','臂神經叢根與幹','Roots of brachial plexus'),n('Superior trunk of brachial plexus','臂神經叢上幹','Superior trunk of brachial plexus'),
   n('Middle trunk of brachial plexus','臂神經叢中幹','Middle trunk of brachial plexus'),n('Inferior trunk of brachial plexus','臂神經叢下幹','Inferior trunk of brachial plexus'),
   m('Transverse cervical artery','頸橫動脈',/^(?:left |right )transverse cervical artery$/),m('Suprascapular artery','肩胛上動脈',/^(?:left |right )suprascapular artery$/),
   m('Omohyoid (inferior belly)','肩胛舌骨肌下腹',/^(?:left |right )inferior belly of omohyoid$/,'內容物（把三角分為枕三角與鎖骨下三角）')],
  missing:['Investing layer of deep cervical fascia 頸深筋膜淺層（頂；模型沒有）','Supraclavicular and transverse cervical nerves 鎖骨上神經與頸橫神經（頸叢皮支；模型沒有）','Prevertebral fascia 椎前筋膜（底的表面；另見椎前筋膜結構）']},
 {id:'carotid-triangle',en:'Carotid triangle',zh:'頸動脈三角',group:'head',part:'carotid triangle',r:.032,look:[.85,.05,.55],solid:true,
  related:['anterior-triangle-neck','submandibular-triangle'],
  boundaries:[scm('後界（前緣）'),m('Digastric (posterior belly)','二腹肌後腹',/^(?:left |right )posterior belly of digastric$/,'上界'),m('Omohyoid (superior belly)','肩胛舌骨肌上腹',/^(?:left |right )superior belly of omohyoid$/,'下界')],
  roof:[platysma('頂')],
  floor:[m('Thyrohyoid','甲狀舌骨肌',/^(?:left |right )thyrohyoid$/,'底'),m('Hyoglossus','舌骨舌肌',/^(?:left |right )hyoglossus$/,'底'),
   m('Middle pharyngeal constrictor','中咽縮肌',/^(?:left |right )middle pharyngeal constrictor$/,'底'),m('Inferior pharyngeal constrictor','下咽縮肌',/^(?:left |right )inferior pharyngeal constrictor$/,'底')],
  contents:[m('Common carotid artery','頸總動脈',/^(?:left |right )common carotid artery$/,'內容物（約在甲狀軟骨上緣分叉）'),m('Internal carotid artery','頸內動脈',/^(?:left |right )internal carotid artery$/),
   m('Superior thyroid artery','甲狀腺上動脈',/^(?:left |right )superior thyroid artery$/,'內容物（頸外動脈分支）'),m('Lingual artery','舌動脈',/^(?:left |right )lingual artery$/,'內容物（頸外動脈分支）'),
   m('Facial artery','面動脈',/^(?:left |right )facial artery$/,'內容物（頸外動脈分支）'),m('Internal jugular vein','頸內靜脈',/^(?:left |right )internal jugular vein$/),
   n('Vagus nerve','迷走神經','Vagus nerve (X)'),n('Hypoglossal nerve','舌下神經','Hypoglossal nerve (XII)','內容物（橫越頸內、外動脈前方）'),m('Ansa cervicalis (superior root)','頸袢上根',/^(?:left |right )superior root of ansa cervicalis$/)],
  missing:['External carotid artery 頸外動脈（模型在頸部血管層，未能在此高亮）','Carotid sinus and carotid body 頸動脈竇與頸動脈體（模型沒有）','Deep cervical lymph nodes 頸深淋巴結（模型沒有）']},
 {id:'submandibular-triangle',en:'Submandibular triangle',zh:'下頜下三角',group:'head',part:'submandibular triangle',r:.032,look:[.55,-.45,.7],solid:true,
  related:['anterior-triangle-neck','carotid-triangle'],
  boundaries:[m('Digastric (anterior belly)','二腹肌前腹',/^(?:left |right )anterior belly of digastric$/,'前界'),m('Digastric (posterior belly)','二腹肌後腹',/^(?:left |right )posterior belly of digastric$/,'後界'),
   m('Stylohyoid','莖突舌骨肌',/^(?:left |right )stylohyoid$/,'後界（伴隨二腹肌後腹）'),mandible('上界（下緣）')],
  roof:[platysma('頂')],
  floor:[m('Mylohyoid','下頜舌骨肌',/^(?:left |right )mylohyoid$/,'底'),m('Hyoglossus','舌骨舌肌',/^(?:left |right )hyoglossus$/,'底（後部）')],
  contents:[m('Submandibular gland','下頜下腺',/^(?:left |right )submandibular gland$/),m('Facial artery','面動脈',/^(?:left |right )facial artery$/,'內容物（經腺體深面再繞過下頜骨下緣）'),
   n('Hypoglossal nerve','舌下神經','Hypoglossal nerve (XII)','內容物（在舌骨舌肌表面）'),n('Nerve to mylohyoid','下頜舌骨肌神經','Nerve to mylohyoid muscle')],
  relatedStructures:[n('Lingual nerve','舌神經','Lingual nerve','相關結構（在下頜舌骨肌深面、腺體上方）')],
  missing:['Facial vein 面靜脈（模型沒有）','Submandibular lymph nodes 下頜下淋巴結（模型沒有）']},
 // 12/19 (user): the soft palate, the fauces, the nasal cavity and the laryngeal inlet are not drawn as made-up solids; each is shown by the real structures that bound it, the others faded
 {id:'soft-palate',en:'Soft palate',zh:'軟顎',group:'head',part:'soft palate',r:.03,look:[0,.25,-.9],solid:true,openView:true,
  related:['fauces'],
  boundaries:[m('Palatine bone (hard palate)','顎骨（硬顎）',/^(?:left |right )palatine bone$/,'前界（接硬顎）'),m('Levator veli palatini','提顎帆肌',/^(?:left |right )levator veli palatini$/,'內含的肌肉'),
   m('Tensor veli palatini','張顎帆肌',/^(?:left |right )tensor veli palatini$/,'內含的肌肉'),m('Palatoglossus','顎舌肌',/^(?:left |right )palatoglossus$/,'內含的肌肉（前柱）'),
   m('Palatopharyngeus','顎咽肌',/^(?:left |right )palatopharyngeus$/,'內含的肌肉（後柱）'),m('Uvular muscle','懸雍垂肌',/^uvular muscle$/,'後緣中央（懸雍垂）')],
  contents:[m('Palatine tonsil','顎扁桃',/^(?:left |right )palatine tonsil$/,'兩側凹處')],
  floor:[m('Tongue','舌',/^tongue$/,'下方（口腔底）')]},
 {id:'fauces',en:'Fauces',zh:'咽門',group:'head',part:'fauces',r:.03,look:[0,.05,1],solid:true,openView:true,
  related:['soft-palate'],
  boundaries:[m('Palatoglossus','顎舌肌',/^(?:left |right )palatoglossus$/,'前柱（顎舌弓）'),m('Palatopharyngeus','顎咽肌',/^(?:left |right )palatopharyngeus$/,'後柱（顎咽弓）'),
   m('Uvular muscle','懸雍垂肌',/^uvular muscle$/,'上界（懸雍垂）')],
  floor:[m('Tongue','舌',/^tongue$/,'下界（舌根）')],
  contents:[m('Palatine tonsil','顎扁桃',/^(?:left |right )palatine tonsil$/,'兩側凹處內')],
  relatedStructures:[m('Lingual tonsil','舌扁桃',/^lingual tonsil$/,'相關結構（舌根）')]},
 {id:'nasal-cavity',en:'Nasal cavity',zh:'鼻腔',group:'head',part:'nasal cavity',r:.04,look:[1,.04,.06],solid:true,through:true,surround:true,
  openSide:{hideSystems:['integumentary','muscular'],septum:['Ethmoid','Vomer','Septal nasal cartilage'],septumRe:/^(?:ethmoid|vomer|septal nasal cartilage)$/,wall:/^(?:left |right )?(?:nasal bone|maxilla|palatine bone|lacrimal bone|(?:inferior|middle|superior) nasal concha)$/,markSystem:'respiratory'},
  boundaries:[m('Ethmoid','篩骨',/^ethmoid$/,'內側界（垂直板）、上界（篩板）'),m('Vomer','犁骨',/^vomer$/,'內側界（後下）'),m('Septal nasal cartilage','鼻中隔軟骨',/^septal nasal cartilage$/,'內側界（前）'),
   m('Nasal bone','鼻骨',/^(?:left |right )nasal bone$/,'上界（前）'),m('Maxilla','上頜骨',/^(?:left |right )maxilla$/,'外側界、底'),m('Palatine bone','顎骨',/^(?:left |right )palatine bone$/,'底（後）、外側界（後）'),
   m('Superior nasal concha','上鼻甲',/^(?:left |right )superior nasal concha$/,'外側壁（上）'),m('Middle nasal concha','中鼻甲',/^(?:left |right )middle nasal concha$/,'外側壁（中）'),
   m('Inferior nasal concha','下鼻甲',/^(?:left |right )inferior nasal concha$/,'外側壁'),
   m('Sphenoid bone','蝶骨',/^sphenoid bone$/,'頂後部（蝶骨體）'),m('Lacrimal bone','淚骨',/^(?:left |right )lacrimal bone$/,'外側壁（前部）')],
  contents:[m('Nasal mucosa','鼻黏膜',/^nasal mucosa$/,'內襯')]},
 {id:'oral-vestibule',en:'Oral vestibule',zh:'口腔前庭',group:'head',part:'oral vestibule',r:.04,look:[0,.1,1],solid:true,
  boundaries:[m('Lip','唇',/^lip$/,'前界（唇內面）'),m('Orbicularis oris','口輪匝肌',/^orbicularis oris$/,'前界（唇內的肌肉）'),m('Buccinator','頰肌',/^(?:left |right )buccinator$/,'外側界（頰）')],
  roof:[m('Gingiva of upper jaw','上頜牙齦',/^gingiva of upper jaw$/,'上方、內側（上牙齦）')],
  floor:[m('Gingiva of lower jaw','下頜牙齦',/^gingiva of lower jaw$/,'下方、內側（下牙齦）')],
  contents:[n('Buccal nerve','頰神經','Buccal nerve','內容物（分布於頰黏膜）')]},
 {id:'piriform-recess',en:'Piriform recess',zh:'梨狀隱窩',group:'head',part:'piriform recess',r:.02,look:[0,.7,-.7],solid:true,openView:true,
  boundaries:[m('Thyroid cartilage','甲狀軟骨',/^thyroid cartilage$/,'外側界'),m('Thyrohyoid membrane','甲狀舌骨膜',/^(?:left |right )thyrohyoid membrane$/,'外側界（上部）'),m('Aryepiglotticus','杓會厭肌',/^(?:left |right )aryepiglotticus$/,'內側界（杓會厭襞）'),
   m('Inferior pharyngeal constrictor','咽下縮肌',/^(?:left |right )inferior pharyngeal constrictor$/,'後外側界')],
  roof:[m('Hyoid bone','舌骨',/^hyoid bone$/,'上界（舌骨高度）')],
  floor:[m('Cricoid cartilage','環狀軟骨',/^cricoid cartilage$/,'下界（環狀軟骨下緣，移行食道）')],
  contents:[m('Internal branch of superior laryngeal nerve','上喉神經內支',/^(?:left |right )internal branch of superior laryngeal nerve$/,'內容物（緊貼黏膜下）')]},
 {id:'laryngeal-inlet',en:'Laryngeal inlet',zh:'喉口',group:'head',part:'laryngeal inlet',r:.02,look:[0,.7,-.7],solid:true,through:true,openView:true,
  boundaries:[m('Epiglottis','會厭',/^epiglottis$/,'前界'),m('Aryepiglotticus','杓會厭肌',/^(?:left |right )aryepiglotticus$/,'兩側界（杓會厭襞）'),
   m('Arytenoid cartilage','杓狀軟骨',/^(?:left |right )arytenoid cartilage$/,'後界'),m('Corniculate cartilage','小角軟骨',/^(?:left |right )corniculate cartilage$/,'後界（杓間切跡旁）'),
   m('Cuneiform cartilage','楔狀軟骨',/^(?:left |right )cuneiform cartilage$/,'兩側界（襞內）')],
  contents:[m('Internal branch of superior laryngeal nerve','上喉神經內支',/^(?:left |right )internal branch of superior laryngeal nerve$/,'內容物（供應喉口黏膜感覺）')]}
];

export type PartSide='left'|'right';
export interface SpaceItemHit{item:SpaceItem;ids:string[];nerves:string[]}
export interface SpaceHit{space:SpaceDef;spaceIds:string[];boundaries:SpaceItemHit[];contents:SpaceItemHit[];/** the five roles (redesigned regions) */roles:Record<SpaceRole,SpaceItemHit[]>;/** every atlas part to highlight: the space itself, its boundaries and its contents */highlight:string[];nerves:string[]}

const nameOf=(p:Part)=>correctedPartName(p).toLowerCase();

/** Parts of one side (and the midline) that stand for the space, its boundary structures and its contents. */
export function resolveSpace(parts:Part[],space:SpaceDef,side:PartSide):SpaceHit{
 const ok=(p:Part)=>{const s=anatomicalSide(p);return s===side||s==='midline';};
 const spaceRe=new RegExp(`^(?:left |right )?${space.part}$`);
 const spaceIds=parts.filter(p=>ok(p)&&spaceRe.test(nameOf(p))&&p.system!=='muscular').map(p=>p.id);
 const hit=(item:SpaceItem):SpaceItemHit=>({item,ids:item.re?parts.filter(p=>ok(p)&&item.re!.test(nameOf(p))).map(p=>p.id):[],nerves:item.nerve?[`${item.nerve}.${side==='left'?'l':'r'}.001`]:[]});
 const boundaries=space.boundaries.map(hit),contents=space.contents.map(hit),roof=(space.roof??[]).map(hit),floor=(space.floor??[]).map(hit),related=(space.relatedStructures??[]).map(hit);
 const all=[...boundaries,...contents,...roof,...floor,...related];
 return{space,spaceIds,boundaries,contents,roles:{boundary:boundaries,roof,floor,content:contents,related},highlight:[...new Set([...spaceIds,...all.flatMap(h=>h.ids)])],nerves:[...new Set(all.flatMap(h=>h.nerves))]};
}

/** Which spaces each part of the body shows; the whole-body list shows them all. */
export const spacesForGroups=(groups:SpaceGroup[]|null)=>SPACES.filter(s=>!groups||groups.includes(s.group));

/** The items of a region in each of the five roles. */
export const spaceRoleItems=(def:SpaceDef):Record<SpaceRole,SpaceItem[]>=>({boundary:def.boundaries,roof:def.roof??[],floor:def.floor??[],content:def.contents,related:def.relatedStructures??[]});
/** Text after the name of an item: its own role text, else the plain name of its group ("頭後大直肌 — 內上界", "椎動脈 — 內容物（第三段）"). */
export const spaceRoleText=(item:SpaceItem,role:SpaceRole)=>item.role??SPACE_ROLES.find(r=>r.key===role)!.plain;
