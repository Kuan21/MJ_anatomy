import type {OrganId} from '../organ/organ-ids';
import type {QuizRegionDef, QuizSectionDef} from './catalogue';

/**
 * Quiz → Organs → one entry per organ detail mode (app/organ/organs/<organ>.ts): the pool is the organ's own structures (meshes and surface markings), built by scripts/prepare-quiz.mjs
 * from public/models/organ/<organ>/. Sections follow the groups of the detail mode. Layers, cards and mock-exam use are shared with the other regions.
 */
const WIDE: [number, number] = [0, 2];
const section = (id: string, label: string, english: string): QuizSectionDef => ({id, label, english, range: WIDE});
interface OrganQuiz {label: string; english: string; tag: string; blurb: string; scope: string; frame: QuizRegionDef['frame']; sections: QuizSectionDef[]; /** quiz systems of the organ (default: the structures, arteries, veins and nerves of the supply groups) */ systems?: QuizRegionDef['systems']}
export const ORGAN_QUIZ: Record<OrganId, OrganQuiz> = {
  esophagus: {
    label: '食道', english: 'Esophagus', tag: '食道篇', blurb: '食道的三個狹窄（頸部、胸部支氣管主動脈、橫膈）、環咽肌（上食道括約肌）、下食道括約肌與食道胃交界（Z 線）',
    scope: '採用食道詳細模型（解剖姿勢）。三個狹窄、下食道括約肌與食道胃交界是標示在同一個食道模型表面上的環帶，環咽肌是標示在下咽縮肌最下方的區域；位置依圖譜中各結構的接觸處決定，帶的長度為示意。喉、呼吸道、主動脈、心臟、橫膈、胃與椎骨只作定位，不出題。',
    systems: ['viscera'], frame: {x: .08, z: [-.1, .1], organ: true},
    sections: [section('all', '全部', 'All'), section('narrowings', '狹窄', 'Constrictions'), section('sphincters', '括約肌與交界', 'Sphincters and junction')],
  },
  stomach: {
    label: '胃', english: 'Stomach', tag: '胃篇', blurb: '胃的分區（賁門、胃底、胃體、幽門竇、幽門管）、大小彎、胃角切跡、幽門括約肌、相連的食道與十二指腸，以及胃的動脈、靜脈（含門靜脈屬支）與神經',
    scope: '採用胃詳細模型（解剖姿勢，由前方觀看）。胃的分區與彎、切跡、括約肌都是標示在同一個胃模型表面上的位置，邊界為示意；短胃動脈與靜脈、後胃動脈與靜脈、前迷走神經幹、胃前支、腹腔叢是依一般描述畫成的示意管。問血管與神經時，胃壁與相鄰器官會變成半透明；肌層、皺襞、胃管與淋巴結沒有模型，不出題。',
    frame: {x: .13, z: [-.04, .11], organ: true},
    sections: [section('all', '全部胃', 'Stomach'), section('zones', '胃的分區', 'Regions of the stomach'), section('lines', '彎、切跡與括約肌', 'Curvatures, notches and sphincter'), section('arteries', '動脈', 'Arteries'), section('veins', '靜脈（含門靜脈屬支）', 'Veins and portal tributaries'), section('nerves', '神經', 'Nerves'), section('context', '相連的消化管', 'Neighbouring parts of the gut tube')],
  },
  kidney: {
    label: '腎', english: 'Kidney', tag: '腎篇', blurb: '腎的皮質、腎柱、錐體、乳頭、腎小盞、腎大盞、腎盂、腎竇、腎盂輸尿管連接部、腎圍脂肪層、腎筋膜與腎旁脂肪層，以及腎動脈與腎靜脈',
    scope: '採用腎詳細模型（左右兩側，解剖姿勢，由前方觀看）。腎表面、皮質、腎柱、錐體、乳頭與腎竇由參考圖譜的腎模型對位到圖譜腎後修改而成；腎小盞、腎大盞與腎盂是依一般描述畫成的連續示意管；腎盂輸尿管連接部是腎盂管上的細帶；腎圍脂肪層、腎筋膜與腎旁脂肪層是依一般描述畫在腎外圍的示意層。被膜、腎門與髓質只有資訊卡，輸尿管與腎上腺只作相鄰構造顯示。',
    systems: ['viscera', 'arterial', 'venous'], frame: {x: .13, z: [-.06, .08], organ: true},
    sections: [section('all', '全部腎', 'Kidney'), section('wall', '腎（整體）', 'Kidney (whole organ)'), section('cortex', '皮質與腎柱', 'Cortex and columns'), section('medulla', '錐體與乳頭', 'Pyramids and papillae'), section('collecting', '腎盞與腎盂', 'Calyces and renal pelvis'), section('sinus', '腎竇', 'Renal sinus'), section('arteries', '腎動脈', 'Renal arteries'), section('veins', '腎靜脈', 'Renal veins'), section('coverings', '腎筋膜與脂肪層', 'Renal fascia and fat layers')],
  },
  'duodenum-pancreas-spleen': {
    label: '十二指腸、胰、脾', english: 'Duodenum, pancreas and spleen', tag: '十二指腸胰脾篇',
    blurb: '十二指腸四部與乳突、胰的頭頸體尾與鉤突、胰管與膽管、脾的各面與脾門，以及它們的動脈、靜脈（含門靜脈屬支）與神經',
    scope: '採用十二指腸、胰與脾的詳細模型（解剖姿勢，由前方觀看）。各部分與各面都是標示在同一個器官模型表面上的位置，邊界為示意；肝胰壺腹、副胰管、上十二指腸動脈、十二指腸懸韌帶與腹腔叢、上腸繫膜叢是依一般描述畫成的示意管或示意帶。',
    frame: {x: .13, z: [-.04, .11]},
    sections: [section('all', '全部', 'All'), section('zones', '各部分與各面', 'Parts and surfaces'), section('marks', '乳突、彎曲與脾門', 'Papillae, flexure and hilum'), section('ducts', '膽管與胰管', 'Bile and pancreatic ducts'), section('arteries', '動脈', 'Arteries'), section('veins', '靜脈（含門靜脈屬支）', 'Veins and portal tributaries'), section('nerves', '神經', 'Nerves'), section('muscles', '相關肌肉與韌帶', 'Related muscles and ligaments')],
  },
  adrenal: {
    label: '腎上腺', english: 'Adrenal gland', tag: '腎上腺篇', blurb: '腎上腺的前面、後面與腎面，皮質的球狀帶、束狀帶、網狀帶與髓質，以及腎上腺的動脈與靜脈',
    scope: '採用腎上腺詳細模型（左右兩側，解剖姿勢，由前方觀看）。腎上腺外表面與三個面是圖譜的腎上腺模型；皮質三個帶與髓質是畫在腺體內部的示意層，厚度依腺體各處厚度的比例畫出；血管取自圖譜。被膜、皮質與上腎上腺動脈只有資訊卡。',
    systems: ['viscera', 'arterial', 'venous'], frame: {x: .13, z: [-.06, .08], organ: true},
    sections: [section('all', '全部腎上腺', 'Adrenal gland'), section('surfaces', '前面、後面與腎面', 'Surfaces'), section('cortex', '皮質的三個帶', 'Zones of the cortex'), section('medulla', '髓質', 'Medulla'), section('arteries', '動脈', 'Arteries'), section('veins', '靜脈', 'Veins')],
  },
  'liver-gallbladder': {
    label: '肝、膽囊與膽道', english: 'Liver, gallbladder and biliary tract', tag: '肝膽篇',
    blurb: '肝的四葉、肝門、裸區與韌帶、膽囊各部、肝內外膽管，以及肝的動脈、門靜脈、肝靜脈與神經',
    scope: '採用肝、膽囊與膽道的詳細模型（解剖姿勢，由前方觀看）。肝葉、膽囊各部、肝門、裸區與韌帶附著處都是標示在同一個器官模型表面上的位置，邊界為示意；肝圓韌帶、靜脈韌帶、膽囊動脈、膽囊靜脈與肝叢是依一般描述畫成的示意索或示意管。',
    frame: {x: .15, z: [-.06, .12]},
    sections: [section('all', '全部', 'All'), section('zones', '肝葉與膽囊各部', 'Lobes and parts'), section('segments', '肝段（表面著色）', 'Couinaud segments'), section('spaces', '三角與隱窩', 'Triangle and recesses'), section('marks', '肝門、裸區與腹膜附著', 'Porta hepatis, bare area and peritoneal attachments'), section('ligaments', '肝的韌帶', 'Ligaments of the liver'), section('ducts', '膽管', 'Bile ducts'), section('arteries', '動脈', 'Arteries'), section('veins', '靜脈', 'Veins'), section('nerves', '神經', 'Nerves')],
  },
  bladder: {
    label: '膀胱', english: 'Urinary bladder', tag: '膀胱篇', blurb: '膀胱的尖、體、底、頸，膀胱三角、輸尿管間嵴、左右輸尿管口、輸尿管膀胱連接部與頸部平滑肌',
    scope: '採用膀胱詳細模型（男性膀胱，解剖姿勢，由前方觀看）。膀胱壁、三角區、輸尿管口與頸部肌由參考圖譜的膀胱模型對位到圖譜膀胱後修改而成；尖、體、底、頸是標示在同一個膀胱表面上的位置，邊界為示意；輸尿管膀胱連接部標在輸尿管進入膀胱前的最後一段。壁層、黏膜、正中臍韌帶、膀胱垂與尿道內口只有資訊卡。',
    systems: ['viscera'], frame: {x: .1, z: [-.06, .06], organ: true},
    sections: [section('all', '全部膀胱', 'Urinary bladder'), section('zones', '尖、體、底、頸', 'Apex, body, fundus and neck'), section('interior', '內部：三角區與輸尿管口', 'Inside: trigone and orifices')],
  },
  intestines: {
    label: '小腸與大腸', english: 'Small and large intestine', tag: '腸篇',
    blurb: '空腸、迴腸、迴盲部與闌尾，結腸各段、結腸彎、結腸帶、結腸袋與腸脂垂，直腸、肛管與肛門，腸繫膜，以及腸的動脈、靜脈與神經',
    scope: '採用小腸與大腸的詳細模型（解剖姿勢，由前方觀看）。結腸各段、結腸袋、結腸彎、迴盲瓣、直腸、肛管與肛門都是標示在模型表面上的位置，邊界為示意；腸脂垂、空腸動脈、迴腸動脈、下腸繫膜神經節與各神經叢是依一般描述畫成的示意模型。',
    frame: {x: .17, z: [-.1, .12]},
    sections: [section('all', '全部', 'All'), section('organs', '小腸、大腸與闌尾', 'Bowel and appendix'), section('zones', '結腸與直腸各部', 'Parts of the colon and rectum'), section('marks', '結腸袋、結腸彎、迴盲瓣與肛門', 'Haustra, flexures, valve and anus'), section('wall', '結腸帶與腸脂垂', 'Taeniae and omental appendices'), section('peritoneum', '腸繫膜', 'Mesenteries'), section('muscles', '相關肌肉', 'Related muscles'), section('arteries', '動脈', 'Arteries'), section('veins', '靜脈', 'Veins'), section('nerves', '神經', 'Nerves')],
  },
  uterus: {
    label: '子宮、輸卵管與卵巢', english: 'Uterus, uterine tubes and ovaries', tag: '子宮輸卵管卵巢篇', blurb: '子宮的底、體、峽、頸與子宮腔、頸管、內外口，輸卵管四部與間質部，卵巢的各面各緣與髓質、濾泡，陰道與前、後陰道穹窿，韌帶與子宮血管',
    scope: '採用子宮、輸卵管與卵巢詳細模型（女性，解剖姿勢，由前方觀看）。子宮、輸卵管、卵巢、陰道與韌帶取自參考圖譜的女性骨盆模型；子宮腔、頸管、卵巢髓質與濾泡為示意；卵巢的上下端、前後緣與內外側面，以及前、後陰道穹窿，是標示在模型表面上的位置，邊界為示意。肌層、內膜、外膜、皮質、黃體、白體、卵巢血管與陷凹只有資訊卡。',
    systems: ['viscera', 'arterial', 'venous'], frame: {x: .13, z: [-.1, .06], organ: true},
    sections: [section('all', '全部', 'All'), section('uterus', '子宮', 'Uterus'), section('tubes', '輸卵管', 'Uterine tubes'), section('ovaries', '卵巢的各部分與各面', 'Ovaries: parts and surfaces'), section('vagina', '陰道與穹窿', 'Vagina and fornices'), section('interior', '內部：子宮腔、髓質與濾泡', 'Inside: cavity, medulla and follicles'), section('ligaments', '韌帶與腹膜褶', 'Ligaments and peritoneal folds'), section('vessels', '子宮動脈與靜脈', 'Uterine arteries and veins')],
  },
  peritoneum: {
    label: '腹膜', english: 'Peritoneum', tag: '腹膜篇',
    blurb: '大網膜、小網膜（肝胃韌帶、肝十二指腸韌帶）、小腸繫膜與其根部、橫結腸繫膜、乙狀結腸繫膜、臍襞與臍韌帶，以及網膜孔與直腸膀胱陷凹',
    scope: '採用腹膜的詳細模型（解剖姿勢，由前方觀看）。器官淡化作為定位；大網膜、小網膜、乙狀結腸繫膜、臍韌帶與臍襞是依一般描述生成的示意模型；網膜孔與直腸膀胱陷凹以半透明立體表示位置。',
    systems: ['viscera'], frame: {x: .17, z: [-.1, .12]},
    sections: [section('all', '全部', 'All'), section('omenta', '網膜與網膜韌帶', 'Omenta'), section('mesenteries', '腸繫膜', 'Mesenteries'), section('wall', '臍襞與臍韌帶', 'Umbilical folds and ligaments'), section('spaces', '陷凹與網膜孔', 'Recesses and omental foramen'), section('bodies', '腹膜腔與各部', 'Peritoneal cavity and its parts')],
  },
  inguinal: {
    label: '腹股溝管', english: 'Inguinal canal', tag: '腹股溝篇',
    blurb: '腹股溝管的前後壁、頂與底，深環與淺環（內腳、外腳），精索與三層被膜、睪丸鞘膜與白膜，精索內容物，聯合肌腱、腔隙韌帶與恥骨梳韌帶，腹股溝三角與股環、股管',
    scope: '採用腹股溝管的詳細模型（右側、男性，解剖姿勢，由前方觀看）。肌肉、腹股溝韌帶、睪丸、輸精管與血管神經取自圖譜；兩個環、腹橫筋膜、聯合肌腱、腔隙與恥骨梳韌帶、精索被膜與細小血管是依一般描述生成的示意模型；腹股溝管、腹股溝三角與股管以半透明立體表示位置。',
    frame: {x: .1, z: [-.04, .1]},
    sections: [section('all', '全部', 'All'), section('eo', '腹外斜肌與淺環', 'External oblique and superficial ring'), section('coverings', '精索與睪丸的被膜', 'Coverings'), section('muscles', '腹內斜肌、腹橫肌與腹直肌', 'Deeper muscles'), section('canal', '腹股溝管與深環', 'Canal and deep ring'), section('cord', '精索', 'Spermatic cord'), section('contents', '精索內容物與睪丸', 'Contents of the cord'), section('posterior', '後壁與腹股溝三角', 'Posterior wall'), section('ligaments', '韌帶與股環', 'Ligaments and femoral ring'), section('vessels', '附近的血管與神經', 'Vessels and nerves')],
  },
  'abdominal-regions': {
    label: '腹部分區', english: 'Abdominal regions', tag: '分區篇',
    blurb: '腹部九分區、幽門平面、肋下平面、臍平面、結節間平面、棘間平面、鎖骨中線與正中矢狀面，以及臍與麥氏點',
    scope: '採用腹部分區的模型（解剖姿勢，由前方觀看）。九個分區是皮膚表面的著色區域，平面與線是表面上的細線，臍與麥氏點是表面上的小區域；高度依一般體表定義由骨性標誌計算，位置為示意。',
    systems: ['viscera'], frame: {x: .2, z: [-.05, .14]},
    sections: [section('all', '全部', 'All'), section('regions', '九個分區', 'The nine regions'), section('planes', '平面與線', 'Planes and lines'), section('points', '臍與麥氏點', "Umbilicus and McBurney's point")],
  },
  'abdominal-wall': {
    label: '腹前壁層次', english: 'Abdominal wall layers', tag: '腹壁層次篇',
    blurb: '腹前壁由淺到深的各層：淺筋膜（坎伯氏筋膜與斯卡帕氏筋膜）、深筋膜、闊筋膜與淺會陰筋膜，腹前壁的肌肉、腱劃與半月線，以及腹後壁的腰大肌、腰小肌、腰方肌與髂肌',
    scope: '採用腹前壁層次模型（男性，解剖姿勢，由前方觀看）。皮膚、肌肉與骨骼取自圖譜；淺筋膜、斯卡帕氏筋膜、深筋膜、闊筋膜、淺會陰筋膜與腰小肌是依一般描述、在皮膚與肌肉之間生成的示意模型；坎伯氏筋膜、腱劃與半月線是標示在淺筋膜、腹直肌與腹外斜肌表面上的區域與線。皮膚、骨骼與大腿肌肉只作定位，不出題。',
    systems: ['viscera'], frame: {x: .2, z: [-.12, .14]},
    sections: [section('all', '全部', 'All'), section('superficial', '淺筋膜', 'Superficial fascia'), section('deep', '深筋膜與闊筋膜', 'Deep fascia and fascia lata'), section('muscles', '腹前壁的肌肉', 'Muscles of the front wall'), section('posterior', '腹後壁的肌肉', 'Muscles of the posterior wall')],
  },
  'abdominal-lymph': {
    label: '腹部淋巴', english: 'Abdominal lymphatics', tag: '腹部淋巴篇', blurb: '乳糜池、腸幹、左右腰幹與胸管下段',
    scope: '採用腹部淋巴詳細模型（解剖姿勢，由前方觀看）。乳糜池、胸管起始段、腸幹與左右腰幹都是示意圓管，依一般解剖描述畫在主動脈、下腔靜脈與腰椎之間。各群淋巴結沒有模型，只能在學習時查看資訊卡，不出點選題；主動脈、下腔靜脈與椎骨只作定位參考，不出題。',
    systems: ['viscera'], frame: {x: .1, z: [-.06, .08], organ: true},
    sections: [section('all', '全部腹部淋巴', 'Abdominal lymphatics'), section('trunks', '淋巴幹、乳糜池與胸管', 'Lymph trunks, cisterna chyli and thoracic duct')],
  },
  diaphragm: {
    label: '橫膈', english: 'Diaphragm', tag: '橫膈篇', blurb: '橫膈中央肌腱、胸骨部、肋骨部、腰部與左右橫膈腳，食道裂孔與腔靜脈裂孔，正中、內側、外側弓狀韌帶與橫膈食道韌帶',
    scope: '採用橫膈詳細模型（解剖姿勢）。橫膈各部是標示在同一個橫膈模型表面上的區域，邊界為示意；兩個裂孔以表面環帶標示邊緣；弓狀韌帶與橫膈食道韌帶是依一般描述畫成的示意帶與示意薄套。主動脈裂孔只有資訊卡；食道、胃、大血管、腰大肌與骨骼只作定位，不出題。',
    systems: ['viscera'], frame: {x: .13, z: [-.08, .11], organ: true},
    sections: [section('all', '全部', 'All'), section('parts', '橫膈各部', 'Parts of the diaphragm'), section('openings', '裂孔', 'Openings'), section('ligaments', '韌帶', 'Ligaments')],
  },
  prostate: {
    label: '前列腺與精囊', english: 'Prostate and seminal vesicles', tag: '前列腺篇', blurb: '前列腺的各帶、底與尖，前列腺管、射精管、前列腺小囊與精阜，精囊與輸精管骨盆段',
    scope: '採用前列腺與精囊詳細模型（男性，解剖姿勢，由前方觀看）。前列腺與各帶、管道、精囊與輸精管骨盆段由參考圖譜的男性前列腺模型對位到圖譜的前列腺與精囊後修改而成；各帶是標示在同一個前列腺表面上的位置，邊界為示意。被膜、靜脈叢、前列腺尿道、輸精管壺腹、前列腺的葉與尿道球腺只有資訊卡。',
    systems: ['viscera'], frame: {x: .1, z: [-.08, .02], organ: true},
    sections: [section('all', '全部', 'All'), section('zones', '前列腺的各帶', 'Zones of the prostate'), section('ends', '前列腺底與尖', 'Base and apex'), section('vesicles', '精囊', 'Seminal vesicles'), section('vasa', '輸精管骨盆段', 'Vasa deferentia (pelvic part)'), section('ducts', '內部：管道與精阜', 'Inside: ducts and colliculus')],
  },
  testis: {
    label: '睪丸與副睪', english: 'Testis and epididymis', tag: '睪丸篇', blurb: '左右睪丸、副睪，以及副睪的頭、體、尾',
    scope: '採用睪丸與副睪詳細模型（男性，解剖姿勢，由前方觀看）。睪丸取自圖譜並細分成平滑表面；副睪與輸精管起始段是在本專案依睪丸形狀建立的示意管狀模型，頭、體、尾標示在副睪上，邊界為示意。睪丸白膜、曲細精管、輸出小管、鞘膜、精索、蔓狀靜脈叢、提睪肌、陰囊與睪丸附件只有資訊卡。',
    systems: ['viscera'], frame: {x: .1, z: [.02, .09], organ: true},
    sections: [section('all', '全部', 'All'), section('testis', '左右睪丸', 'Testes'), section('vas', '輸精管陰囊段', 'Vasa deferentia (scrotal part)'), section('parts', '副睪的頭、體、尾', 'Head, body and tail of the epididymis')],
  },
};
export const organQuizRegion = (id: OrganId): QuizRegionDef => {
  const o = ORGAN_QUIZ[id];
  return {id, group: 'organ', label: o.label, english: o.english, tag: o.tag, file: `quiz-${id}.json`, hash: `#/quiz/${id}`, atlasHash: `#/organ/${id}`,
    headline: ['看名稱，', '點出位置。'], description: [`在 3D ${o.label}模型上練習辨認：${o.blurb}。`, '每答一題，立即顯示正確位置與資料卡。'],
    scope: o.scope, defaultView: 'front', defaultSide: 'both', systems: o.systems ?? ['viscera', 'arterial', 'venous', 'nervous'], frame: o.frame, sections: o.sections};
};

/** While a vessel or nerve of an organ is the question, the organ's own structures (wall markings, neighbouring organs) are drawn as faint glass so the target is in view. */
export const coversOrganTarget = (target: {system: string} | undefined, other: {system: string}): boolean => !!target && target.system !== 'viscera' && other.system === 'viscera';
