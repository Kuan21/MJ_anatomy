import type {OrganCard, OrganDef, OrganGroupDef, OrganPartDef} from '../organ-types';

/**
 * Diaphragm mode. Meshes come from scripts/organ-atlas/diaphragm.mjs: the diaphragm of the atlas carries its parts (central tendon, sternal, costal and lumbar parts, the two crura)
 * as surface zones and the margins of the oesophageal and vena caval hiatuses as surface lines; the arcuate ligaments and the phrenico-oesophageal ligament are schematic bands and a
 * schematic cuff; the oesophagus, stomach, aorta, inferior vena cava, psoas major muscles and skeleton (atlas) are context. Card text is written for this site from public anatomical
 * descriptions.
 */
const groups: OrganGroupDef[] = [
  {id: 'parts', en: 'Parts of the diaphragm', zh: '橫膈各部', layer: 1, on: true},
  {id: 'openings', en: 'Openings', zh: '裂孔', layer: 1, on: true},
  {id: 'ligaments', en: 'Ligaments', zh: '韌帶', layer: 1, on: true},
  {id: 'organs', en: 'Oesophagus, stomach and great vessels (context)', zh: '食道、胃與大血管（定位用）', layer: 2, on: true},
  {id: 'wall', en: 'Psoas major and skeleton (context)', zh: '腰大肌與骨骼（定位用）', layer: 3, on: true},
  {id: 'cardonly', en: 'Other terms (card only)', zh: '其他名詞（只有資訊卡）', layer: -1, on: true},
];

const MUSCLE = '#b8695c';
const b = (en: string, zh: string) => ({en, zh});
type Extra = Partial<OrganPartDef>;
const part = (key: string, en: string, zh: string, group: string, color: string, card: OrganCard, extra: Extra = {}): OrganPartDef => ({key, en, zh, group, color, card, quizSystem: 'viscera', ...extra});
const zone = (v: number[]) => ({host: 'Diaphragm', channel: 'zone' as const, values: v});
const line = (v: number) => ({host: 'Diaphragm', channel: 'line' as const, values: [v]});
const ctx = (key: string, en: string, zh: string, group: string, color: string, card: OrganCard, extra: Extra = {}) => part(key, en, zh, group, color, card, {opacity: .8, quiz: false, ...extra});

const NERVE = b('Motor supply is the phrenic nerve (C3–C5) of each side, to its own half; the margins of the costal part also receive sensory fibres from the lower six intercostal nerves.',
  '運動神經是兩側的膈神經（第三至第五頸神經），各支配同側一半；肋骨部周邊另有下六對肋間神經的感覺纖維。');
const BLOOD = b('Superior and inferior phrenic arteries, the musculophrenic and pericardiacophrenic arteries, and the lower intercostal arteries.',
  '上、下膈動脈，肌膈動脈與心包膜膈動脈，以及下位肋間動脈。');

const parts: OrganPartDef[] = [
  part('Diaphragm', 'Diaphragm', '橫膈', 'parts', MUSCLE, {
    loc: b('A thin dome of muscle and tendon between the thoracic and abdominal cavities. The right dome lies higher than the left, over the liver; the central part is lower, under the heart.',
      '分隔胸腔與腹腔的薄層肌肉與肌腱，呈圓頂狀。右側圓頂比左側高，位在肝上方；中央部分較低，在心臟下方。'),
    rel: b('Its muscle fibres arise all round the lower opening of the thorax (xiphoid process, lower six costal cartilages and ribs, arcuate ligaments and upper lumbar vertebrae) and converge on the central tendon.',
      '肌纖維由胸廓下口四周（劍突、下六對肋軟骨與肋骨、弓狀韌帶與上位腰椎）起始，向中央肌腱集中。'),
    blood: BLOOD, nerve: NERVE,
    fn: b('The chief muscle of breathing in: when it contracts the domes move down and flatten, so the thorax gets taller and air is drawn into the lungs; it also helps raise the pressure in the abdomen.',
      '主要的吸氣肌：收縮時圓頂下降變平，胸腔垂直徑增加，空氣被吸入肺；也協助增加腹內壓。'),
    note: b('Turn on the zone colouring to see its parts; the colours are on the surface of one model.', '打開分區著色可看到各部；顏色標示在同一個模型表面上。'),
  }, {opacity: .95}),
  part('Central tendon of diaphragm', 'Central tendon of diaphragm', '橫膈中央肌腱', 'parts', '#eeeadc', {
    loc: b('A thin, strong sheet of tendon in the middle of the dome, a little nearer the front, shaped like a three-leafed clover: one leaflet forwards and one to each side and backwards.',
      '位在圓頂中央、稍偏前方的薄而堅韌的腱膜，形狀像三葉草：一葉向前，另兩葉分別向左右後方。'),
    rel: b('It has no bony attachment: all the muscle fibres insert into it. Above it is fused with the fibrous pericardium under the heart; the vena caval hiatus pierces it.',
      '它不附著於骨骼，所有肌纖維都止於它。上面與心臟下方的纖維性心包相連；腔靜脈裂孔穿過它。'),
    fn: b('Gives the muscle fibres a firm insertion, so that their contraction pulls it down.', '提供肌纖維堅固的止點，肌纖維收縮時把它向下拉。'),
  }, {mark: zone([1])}),
  part('Sternal part of diaphragm', 'Sternal part of diaphragm', '橫膈胸骨部', 'parts', '#f0a860', {
    loc: b('Two small slips of muscle from the back of the xiphoid process, running backwards to the front leaflet of the central tendon.', '由劍突後面起始的兩小束肌肉，向後止於中央肌腱前葉。'),
    rel: b('Between it and the costal part on each side is a small gap (sternocostal triangle) through which the superior epigastric vessels pass down into the abdominal wall.',
      '它與兩側肋骨部之間各有一個小空隙（胸肋三角），上腹壁血管由此下行進入腹壁。'),
    blood: BLOOD, nerve: NERVE,
    note: b('A hernia can pass through the sternocostal triangle into the thorax (anterior diaphragmatic hernia).', '腹腔內容物可經胸肋三角突入胸腔（前方橫膈疝）。'),
  }, {mark: zone([2])}),
  part('Costal part of diaphragm', 'Costal part of diaphragm', '橫膈肋骨部', 'parts', '#cf6f6a', {
    loc: b('The broad front and sides of the diaphragm, arising from the inner surfaces of the lower six costal cartilages and the adjoining ends of the ribs, forming the right and left domes.',
      '橫膈前面與兩側的寬大部分，由下六對肋軟骨與相鄰肋骨末端的內面起始，形成左右兩個圓頂。'),
    rel: b('Its slips interlock with those of the transversus abdominis. Between it and the lumbar part behind is a weak gap (vertebrocostal triangle) above the twelfth rib.',
      '起始的肌束與腹橫肌的肌束互相交錯。它與後方腰部之間、第十二肋上方有一個薄弱的空隙（腰肋三角）。'),
    blood: BLOOD, nerve: NERVE,
    note: b('A congenital diaphragmatic hernia usually passes through the vertebrocostal triangle, more often on the left.', '先天性橫膈疝多經腰肋三角發生，左側較常見。'),
  }, {mark: zone([3])}),
  part('Lumbar part of diaphragm', 'Lumbar part of diaphragm', '橫膈腰部', 'parts', '#5aa0d8', {
    loc: b('The back of the diaphragm: the right and left crura on the front of the upper lumbar vertebrae and the fibres that arise from the medial and lateral arcuate ligaments.',
      '橫膈的後部：位在上位腰椎前面的左右橫膈腳，以及由內側與外側弓狀韌帶起始的肌纖維。'),
    rel: b('Behind it lie the psoas major and quadratus lumborum, the kidneys and the adrenal glands are in front of its lower part.', '後方有腰大肌與腰方肌；它下部的前方有腎與腎上腺。'),
    blood: BLOOD, nerve: NERVE,
    note: b('Selecting it shows the crura and the fibres from the arcuate ligaments together.', '選取時會同時顯示兩側橫膈腳與弓狀韌帶起始的肌纖維。'),
  }, {mark: zone([4, 5, 6]), quiz: false}),
  part('Right crus of diaphragm', 'Right crus of diaphragm', '橫膈右腳', 'parts', '#3f7fc0', {
    loc: b('The longer and thicker leg of the diaphragm, from the front of the bodies of the first three lumbar vertebrae and their discs, rising on the right of the aorta.',
      '橫膈較長、較粗的一腳，由第一至第三腰椎椎體及其椎間盤的前面起始，在主動脈右側上升。'),
    rel: b('Its fibres split around the oesophagus and form both margins of the oesophageal hiatus. Its medial edge joins the left crus in front of the aorta by the median arcuate ligament.',
      '它的肌纖維分開包繞食道，形成食道裂孔的兩側邊緣。內側緣經正中弓狀韌帶在主動脈前方與左腳相連。'),
    blood: BLOOD, nerve: NERVE,
    fn: b('The loop of fibres round the oesophagus squeezes it during breathing in, helping to stop stomach contents flowing back up.', '包繞食道的肌纖維在吸氣時夾緊食道，有助於防止胃內容物逆流。'),
  }, {mark: zone([4]), side: 'right'}),
  part('Left crus of diaphragm', 'Left crus of diaphragm', '橫膈左腳', 'parts', '#4fa86a', {
    loc: b('The shorter leg of the diaphragm, from the front of the bodies of the first two lumbar vertebrae, on the left of the aorta.', '橫膈較短的一腳，由第一、第二腰椎椎體的前面起始，位在主動脈左側。'),
    rel: b('Its medial edge joins the right crus in front of the aorta by the median arcuate ligament; the aortic hiatus lies between the two crura.', '內側緣經正中弓狀韌帶在主動脈前方與右腳相連；主動脈裂孔位在兩腳之間。'),
    blood: BLOOD, nerve: NERVE,
  }, {mark: zone([5]), side: 'left'}),
  part('Lumbar fibres from the arcuate ligaments', 'Lumbar part of diaphragm (from the arcuate ligaments)', '橫膈腰部（弓狀韌帶起始部分）', 'parts', '#9a6fc8', {
    loc: b('The fibres of the lumbar part on each side of the crura that arise from the medial and lateral arcuate ligaments and rise to the central tendon.', '橫膈腳兩側、由內側與外側弓狀韌帶起始並上行到中央肌腱的腰部肌纖維。'),
    rel: b('Below them the psoas major and quadratus lumborum pass down behind the arcuate ligaments; laterally the vertebrocostal triangle separates them from the costal part.',
      '下方的腰大肌與腰方肌經弓狀韌帶後方下行；外側以腰肋三角與肋骨部分開。'),
    blood: BLOOD, nerve: NERVE,
  }, {mark: zone([6])}),

  // ---- openings
  part('Esophageal hiatus', 'Esophageal hiatus', '食道裂孔', 'openings', '#1d3f8a', {
    loc: b('An oval opening in the muscular part of the diaphragm at the level of the tenth thoracic vertebra, a little to the left of the midline, in front of the aorta.',
      '橫膈肌肉部的橢圓形開口，約在第十胸椎高度、正中線稍偏左，位在主動脈前方。'),
    rel: b('Its margins are formed by fibres of the right crus. The phrenico-oesophageal ligament attaches the oesophagus to its edge.', '邊緣由橫膈右腳的肌纖維形成；橫膈食道韌帶把食道固定在它的邊緣。'),
    contents: b('The oesophagus, the anterior and posterior vagal trunks, the oesophageal branches of the left gastric vessels and lymph vessels.', '食道、前與後迷走神經幹、左胃動靜脈的食道支，以及淋巴管。'),
    note: b('Part of the stomach can slide or roll up through a widened hiatus into the thorax (hiatal hernia).', '裂孔變寬時，胃的一部分可經此滑入或捲入胸腔（裂孔疝）。'),
  }, {mark: line(1)}),
  part('Vena caval hiatus', 'Vena caval hiatus', '腔靜脈裂孔', 'openings', '#1d3f8a', {
    loc: b('The highest of the three large openings, in the central tendon at the level of the eighth thoracic vertebra, to the right of the midline, between the right and front leaflets.',
      '三個大裂孔中最高者，位在中央肌腱內，約第八胸椎高度、正中線右側，介於右葉與前葉之間。'),
    contents: b('The inferior vena cava and branches of the right phrenic nerve.', '下腔靜脈與右膈神經的分支。'),
    fn: b('Its edge is fused with the wall of the vein, so each contraction of the diaphragm widens the vein and helps blood return to the heart.', '邊緣與靜脈壁相連，所以橫膈每次收縮都會把靜脈拉寬，幫助血液回流到心臟。'),
  }, {mark: line(2)}),

  // ---- ligaments
  part('Median arcuate ligament', 'Median arcuate ligament', '正中弓狀韌帶', 'ligaments', '#e8e2c8', {
    loc: b('A fibrous arch joining the medial edges of the right and left crura in front of the aorta, at about the twelfth thoracic vertebra.', '連接左右橫膈腳內側緣的纖維弓，約在第十二胸椎高度、位在主動脈前方。'),
    rel: b('The aortic hiatus lies behind it; the coeliac trunk arises from the aorta just below it.', '主動脈裂孔在它後方；腹腔動脈幹在它正下方由主動脈發出。'),
    note: b('A ligament that lies unusually low can press on the coeliac trunk (median arcuate ligament syndrome). Here it is a schematic band along the lower edge of the arch.', '位置異常偏低時可壓迫腹腔動脈幹（正中弓狀韌帶症候群）。這裡是沿著拱形下緣畫成的示意帶。'),
  }, {schematic: true}),
  part('Medial arcuate ligament', 'Medial arcuate ligament', '內側弓狀韌帶', 'ligaments', '#e8e2c8', {
    loc: b('A thickening of the fascia over the upper end of the psoas major on each side, from the side of the body of the first (or second) lumbar vertebra to the front of the tip of its transverse process.',
      '兩側腰大肌上端筋膜的增厚部分，由第一（或第二）腰椎椎體側面到該椎骨橫突尖端的前面。'),
    rel: b('The psoas major and the sympathetic trunk pass down behind it; fibres of the lumbar part of the diaphragm arise from it.', '腰大肌與交感神經幹在它後方下行；橫膈腰部的肌纖維由它起始。'),
    note: b('Shown on both sides as one structure; a schematic band.', '左右兩側合為一個結構顯示；為示意帶。'),
  }, {schematic: true}),
  part('Lateral arcuate ligament', 'Lateral arcuate ligament', '外側弓狀韌帶', 'ligaments', '#e8e2c8', {
    loc: b('A thickening of the fascia over the quadratus lumborum on each side, from the tip of the transverse process of the first lumbar vertebra to the lower border of the twelfth rib.',
      '兩側腰方肌表面筋膜的增厚部分，由第一腰椎橫突尖端到第十二肋下緣。'),
    rel: b('The quadratus lumborum and the subcostal nerve and vessels pass down behind it; fibres of the lumbar part of the diaphragm arise from it.', '腰方肌與肋下神經、肋下血管在它後方下行；橫膈腰部的肌纖維由它起始。'),
    note: b('Shown on both sides as one structure; a schematic band. The quadratus lumborum has no model here.', '左右兩側合為一個結構顯示；為示意帶。這裡沒有腰方肌的模型。'),
  }, {schematic: true}),
  part('Phrenico-esophageal ligament', 'Phrenico-esophageal ligament', '橫膈食道韌帶', 'ligaments', '#d8c890', {
    loc: b('A layer of connective tissue that joins the oesophagus to the margin of the oesophageal hiatus, continuous with the fascia on the lower surface of the diaphragm.', '把食道連接到食道裂孔邊緣的結締組織層，與橫膈下面的筋膜相連。'),
    rel: b('Its upper leaf attaches to the oesophagus a few centimetres above the junction with the stomach, its lower leaf to the cardia.', '上層附著在食道胃交界上方數公分處的食道，下層附著在賁門。'),
    fn: b('Holds the lower end of the oesophagus in the hiatus while still letting it move with breathing and swallowing.', '把食道下端固定在裂孔內，同時容許它隨呼吸與吞嚥移動。'),
    note: b('It stretches and thins with age, which allows a sliding hiatal hernia. Here it is a schematic thin cuff below the hiatus.', '隨年齡增長會被拉長變薄，使滑脫型裂孔疝容易發生。這裡是裂孔下方的示意薄套。'),
  }, {schematic: true}),

  // ---- card only
  part('Aortic hiatus', 'Aortic hiatus', '主動脈裂孔', 'cardonly', '#1d3f8a', {
    loc: b('The lowest of the three large openings, at the level of the twelfth thoracic vertebra, behind the median arcuate ligament and between the crura; strictly it lies behind the diaphragm rather than through it.',
      '三個大裂孔中最低者，約第十二胸椎高度，位在正中弓狀韌帶後方、兩腳之間；嚴格來說它位在橫膈後方，而不是穿過橫膈。'),
    contents: b('The aorta, the thoracic duct and sometimes the azygos and hemiazygos veins.', '主動脈、胸管，有時還有奇靜脈與半奇靜脈。'),
    fn: b('Because it is bounded by bone and ligament, contraction of the diaphragm does not narrow the aorta.', '因為邊界是骨骼與韌帶，橫膈收縮不會使主動脈變窄。'),
  }, {cardOnly: true}),

  // ---- context
  ctx('Esophagus', 'Esophagus', '食道', 'organs', '#d9a066', {loc: b('Its lower end passes through the oesophageal hiatus and joins the stomach just below the diaphragm.', '下端穿過食道裂孔，在橫膈下方不遠處接胃。'),
    rel: b('The anterior and posterior vagal trunks run on it through the hiatus; the aorta lies behind and to the left of it above the diaphragm.', '前、後迷走神經幹貼著它穿過裂孔；在橫膈上方，主動脈位在它的左後方。'),
    note: b('Shown for orientation; not asked in the quiz here.', '作為定位，這裡不出題。')}),
  ctx('Stomach', 'Stomach', '胃', 'organs', '#d5a090', {loc: b('Under the left dome of the diaphragm.', '位在橫膈左側圓頂下方。'),
    rel: b('Its cardia continues from the oesophagus just below the oesophageal hiatus; its fundus fills the left dome.', '賁門在食道裂孔下方不遠處接續食道；胃底填在左側圓頂下。'),
    note: b('Shown see-through for orientation; not asked in the quiz here.', '半透明顯示作為定位，這裡不出題。')}, {opacity: .5}),
  ctx('Aorta', 'Aorta', '主動脈', 'organs', '#b03a2e', {loc: b('Passes from the thorax into the abdomen behind the median arcuate ligament, through the aortic hiatus.', '經正中弓狀韌帶後方的主動脈裂孔，由胸腔進入腹腔。'),
    rel: b('The crura lie on each side of it; the coeliac trunk arises from its front just below the median arcuate ligament.', '兩側有橫膈腳；腹腔動脈幹在正中弓狀韌帶正下方由它的前面發出。'),
    note: b('Shown for orientation; not asked in the quiz here.', '作為定位，這裡不出題。')}),
  ctx('Inferior vena cava', 'Inferior vena cava', '下腔靜脈', 'organs', '#2e6fb0', {loc: b('Rises on the right of the aorta and passes through the vena caval hiatus into the right atrium.', '在主動脈右側上升，穿過腔靜脈裂孔進入右心房。'),
    rel: b('It lies in front of the right crus; the hepatic veins join it just below the diaphragm.', '位在橫膈右腳前方；肝靜脈在橫膈下方不遠處匯入。'),
    note: b('Shown for orientation; not asked in the quiz here.', '作為定位，這裡不出題。')}),
  ctx('Psoas major', 'Psoas major', '腰大肌', 'wall', '#b06060', {loc: b('Arises from the sides of the lower thoracic and lumbar vertebrae and passes down behind the medial arcuate ligament.', '由下位胸椎與腰椎側面起始，經內側弓狀韌帶後方下行。'),
    rel: b('The medial arcuate ligament is a thickening of the fascia on its upper end.', '內側弓狀韌帶是它上端筋膜的增厚部分。'),
    note: b('Shown see-through for orientation; not asked in the quiz here.', '半透明顯示作為定位，這裡不出題。')}, {opacity: .55}),
  ctx('Skeleton', 'Skeleton', '骨骼', 'wall', '#ddd5c4', {loc: b('The eighth thoracic to third lumbar vertebrae, the seventh to twelfth ribs, the seventh costal cartilages, the body of the sternum and the xiphoid process.', '第八胸椎到第三腰椎、第七至第十二肋、第七肋軟骨、胸骨體與劍突。'),
    rel: b('The diaphragm arises from the xiphoid process, the lower ribs and costal cartilages and the upper lumbar vertebrae.', '橫膈由劍突、下位肋骨與肋軟骨及上位腰椎起始。'),
    note: b('Shown for orientation; not asked in the quiz here.', '作為定位，這裡不出題。')}, {opacity: .7}),
];

export const DIAPHRAGM: OrganDef = {
  id: 'diaphragm', zh: '橫膈', en: 'Diaphragm', manifest: 'models/organ/diaphragm/diaphragm.json',
  groups, parts, coreGroups: ['parts', 'ligaments'], zonesDefault: true,
  presets: [
    {id: 'parts', en: 'Parts', zh: '各部', show: ['parts', 'openings', 'cardonly'], zones: true},
    {id: 'ligaments', en: 'Ligaments and openings', zh: '韌帶與裂孔', show: ['parts', 'openings', 'ligaments', 'organs', 'wall', 'cardonly']},
  ],
  peelNote: '由內而外：橫膈（各部、裂孔）與韌帶 → 食道、胃與大血管 → 腰大肌與骨骼。',
  scope: [
    '橫膈、食道、胃、主動脈、下腔靜脈、腰大肌與骨骼取自圖譜。',
    '橫膈各部（中央肌腱、胸骨部、肋骨部、腰部與左右橫膈腳）是標示在同一個橫膈模型表面上的區域，依一般解剖描述劃分，邊界為示意；食道裂孔與腔靜脈裂孔是圖譜模型中食道與下腔靜脈穿過之處，以表面環帶標示邊緣。',
    '正中、內側、外側弓狀韌帶是沿橫膈下緣畫成的示意帶（左右合為一個結構）；橫膈食道韌帶是裂孔下方的示意薄套。主動脈裂孔只有資訊卡；腰方肌沒有模型。',
  ],
};
