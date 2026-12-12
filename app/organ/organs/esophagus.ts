import type {OrganCard, OrganDef, OrganGroupDef, OrganPartDef} from '../organ-types';

/**
 * Oesophagus mode. Meshes come from scripts/organ-atlas/esophagus.mjs: the oesophagus of the atlas (smoothed) carries its three constrictions as surface zones and the lower
 * oesophageal sphincter and the oesophagogastric junction as surface lines; the inferior pharyngeal constrictor (atlas) carries the cricopharyngeus as a surface zone; the
 * cartilages of the larynx, trachea, main bronchi, aorta, left atrium, diaphragm, stomach and vertebrae (atlas) are context. Card text is written for this site from public
 * anatomical descriptions.
 */
const groups: OrganGroupDef[] = [
  {id: 'oesophagus', en: 'Oesophagus', zh: '食道', layer: 1, on: true},
  {id: 'narrowings', en: 'Constrictions', zh: '狹窄', layer: 1, on: true},
  {id: 'sphincters', en: 'Sphincters and junction', zh: '括約肌與交界', layer: 1, on: true},
  {id: 'neck', en: 'Larynx and pharynx (context)', zh: '喉與咽（定位用）', layer: 2, on: true},
  {id: 'chest', en: 'Airway, aorta and heart (context)', zh: '呼吸道、主動脈與心臟（定位用）', layer: 2, on: true},
  {id: 'abdomen', en: 'Diaphragm and stomach (context)', zh: '橫膈與胃（定位用）', layer: 2, on: true},
  {id: 'spine', en: 'Vertebrae (context)', zh: '椎骨（定位用）', layer: 3, on: true},
];

const b = (en: string, zh: string) => ({en, zh});
type Extra = Partial<OrganPartDef>;
const part = (key: string, en: string, zh: string, group: string, color: string, card: OrganCard, extra: Extra = {}): OrganPartDef => ({key, en, zh, group, color, card, quizSystem: 'viscera', ...extra});
const zone = (v: number) => ({host: 'Esophagus', channel: 'zone' as const, values: [v]});
const line = (v: number) => ({host: 'Esophagus', channel: 'line' as const, values: [v]});
const ctx = (key: string, en: string, zh: string, group: string, color: string, card: OrganCard, extra: Extra = {}) => part(key, en, zh, group, color, card, {opacity: .8, quiz: false, ...extra});
const CONTEXT = b('Shown for orientation; not asked in the quiz here.', '作為定位，這裡不出題。');

const parts: OrganPartDef[] = [
  part('Esophagus', 'Esophagus', '食道', 'oesophagus', '#d9a066', {
    loc: b('A muscular tube about 25 cm long from the lower end of the pharynx, at the lower border of the cricoid cartilage (level of C6), to the cardiac opening of the stomach (level of T11). It has a short cervical part, a long thoracic part in the superior and posterior mediastinum, and an abdominal part of 1–2.5 cm.',
      '長約 25 公分的肌性管道，由咽的下端（環狀軟骨下緣，約第六頸椎高度）到胃的賁門口（約第十一胸椎高度）。分成短的頸部、位在上縱膈與後縱膈的長胸部，以及長 1 至 2.5 公分的腹部。'),
    rel: b('In the neck and upper chest it lies behind the trachea and in front of the vertebral column. Lower down the arch of the aorta touches its left side, the left main bronchus crosses in front of it and the left atrium lies in front of it; the descending aorta, at first on its left, passes behind it. It enters the abdomen through the oesophageal hiatus at about T10.',
      '在頸部與胸部上段位於氣管後方、脊柱前方。往下主動脈弓貼在它左側，左主支氣管由前方跨過，左心房位在它前方；胸主動脈起初在它左側，再轉到它後方。約在第十胸椎高度穿過食道裂孔進入腹腔。'),
    blood: b('Cervical part: inferior thyroid arteries. Thoracic part: oesophageal branches of the thoracic aorta and the bronchial arteries. Abdominal part: oesophageal branches of the left gastric artery and the left inferior phrenic artery. The veins of the lower end drain both to the left gastric vein (portal) and to the azygos system.',
      '頸部：甲狀腺下動脈。胸部：胸主動脈的食道支與支氣管動脈。腹部：左胃動脈與左下膈動脈的食道支。下端的靜脈同時注入左胃靜脈（門靜脈系）與奇靜脈系統。'),
    nerve: b('The striated muscle of the upper part is supplied by the recurrent laryngeal nerves; the smooth muscle below by the vagus nerves through the oesophageal plexus, with sympathetic fibres from the sympathetic trunks.',
      '上段的骨骼肌由喉返神經支配；以下的平滑肌由迷走神經經食道神經叢支配，另有來自交感神經幹的交感纖維。'),
    fn: b('Carries swallowed food and fluid to the stomach by waves of peristalsis. The wall is skeletal muscle in the upper third, mixed in the middle third and smooth muscle in the lower third.',
      '以蠕動波把吞下的食物與液體送到胃。管壁上三分之一是骨骼肌，中三分之一是混合，下三分之一是平滑肌。'),
    note: b('Turn on the zone colouring to see the constrictions; the colours are on the surface of one model. Distances often quoted from the upper incisor teeth: about 15, 22.5, 27.5 and 40 cm to the start, the aortic arch, the left main bronchus and the hiatus.',
      '打開分區著色可看到各狹窄；顏色標示在同一個模型表面上。常用的「距上門齒」距離：起始處約 15 公分、主動脈弓約 22.5 公分、左主支氣管約 27.5 公分、裂孔約 40 公分。'),
  }),
  part('Cervical constriction of esophagus', 'Cervical constriction of esophagus', '食道頸部狹窄', 'narrowings', '#d9534f', {
    loc: b('The first narrowing, at the very beginning of the oesophagus behind the cricoid cartilage, at the level of C6 (about 15 cm from the incisor teeth). Marked here on the first 15 mm of the tube.',
      '第一個狹窄，位在食道起始處、環狀軟骨後方，約第六頸椎高度（距上門齒約 15 公分）。這裡標示在食道最上端約 15 公釐。'),
    rel: b('It is made by the cricopharyngeus, which encircles it from the cricoid cartilage; the trachea lies in front and the vertebral column behind.', '由環狀軟骨兩側起始、環繞它的環咽肌造成；前方是氣管，後方是脊柱。'),
    fn: b('The narrowest point of the whole oesophagus, closed between swallows.', '是整條食道最窄的地方，不吞嚥時保持關閉。'),
    note: b('Swallowed foreign bodies most often stop here, and an endoscope has to be passed through it with care.', '吞入的異物最常卡在這裡；內視鏡也要小心通過此處。'),
  }, {mark: zone(1)}),
  part('Thoracic (broncho-aortic) constriction of esophagus', 'Thoracic (broncho-aortic) constriction of esophagus', '食道胸部狹窄（支氣管主動脈狹窄）', 'narrowings', '#4f7fd9', {
    loc: b('The narrowing in the chest where the arch of the aorta presses on the left side of the oesophagus (about T4, 22.5 cm from the incisors) and, just below, the left main bronchus crosses in front of it (about T5, 27.5 cm). Marked as one band over both contacts.',
      '胸部的狹窄：主動脈弓壓在食道左側處（約第四胸椎，距上門齒約 22.5 公分），以及稍下方左主支氣管由前方跨過處（約第五胸椎，約 27.5 公分）。這裡以一條帶標示兩處接觸。'),
    rel: b('Arch of the aorta on the left, left main bronchus in front, the tracheal bifurcation close by.', '左側是主動脈弓，前方是左主支氣管，氣管分叉就在附近。'),
    fn: b('Not a sphincter: the narrowing is made by the structures pressing on the oesophagus from outside.', '不是括約肌：狹窄是由外面壓迫食道的結構造成。'),
    note: b('Tablets that stick here can injure the lining; a widened aorta or an enlarged left atrium can press on the oesophagus and cause difficulty in swallowing.', '藥片卡在這裡可能傷害黏膜；擴大的主動脈或左心房也可能壓迫食道，造成吞嚥困難。'),
  }, {mark: zone(2)}),
  part('Diaphragmatic (esophagogastric) constriction of esophagus', 'Diaphragmatic (esophagogastric) constriction of esophagus', '食道橫膈狹窄', 'narrowings', '#3fa35a', {
    loc: b('The narrowing where the oesophagus passes through the oesophageal hiatus of the diaphragm, at about T10 (about 40 cm from the incisors). Marked on 10 mm above and below the middle of the hiatus.',
      '食道穿過橫膈食道裂孔處的狹窄，約第十胸椎高度（距上門齒約 40 公分）。這裡標示在裂孔中點上下各 10 公釐。'),
    rel: b('The fibres of the right crus of the diaphragm loop round it; the anterior and posterior vagal trunks pass through with it.', '橫膈右膈腳的肌纖維環繞它；前、後迷走神經幹與它一起穿過裂孔。'),
    fn: b('The crus squeezes the oesophagus when the diaphragm contracts, adding to the lower oesophageal sphincter.', '橫膈收縮時膈腳擠壓食道，加強下食道括約肌的作用。'),
    note: b('A widened hiatus lets the top of the stomach slide up into the chest (hiatus hernia).', '裂孔變寬時胃的上部可滑入胸腔（食道裂孔疝氣）。'),
  }, {mark: zone(3)}),
  part('Lower esophageal sphincter', 'Lower esophageal sphincter', '下食道括約肌', 'sphincters', '#8e44ad', {
    loc: b('The last 3–4 cm of the oesophagus above the stomach, straddling the hiatus. It cannot be seen as a separate muscle: it is a zone of thicker circular smooth muscle that is kept closed at rest. Marked here on the last 30 mm.',
      '食道接胃之前的最後 3 至 4 公分，跨過裂孔上下。外觀上看不到獨立的肌肉，而是環形平滑肌較厚、平時保持收縮的一段。這裡標示在最後 30 公釐。'),
    rel: b('Helped by the right crus of the diaphragm round the hiatus, the acute angle between the oesophagus and the fundus (cardiac notch), the phrenico-oesophageal ligament and the pressure in the abdomen on the abdominal part.',
      '周圍的協助因素：裂孔處的右膈腳、食道與胃底之間的銳角（賁門切跡）、橫膈食道韌帶，以及腹內壓對食道腹部的壓迫。'),
    nerve: b('Vagal fibres relax it when a swallow arrives; sympathetic fibres increase its tone.', '迷走神經纖維在吞嚥時使它放鬆；交感纖維使張力增加。'),
    fn: b('Keeps acid stomach contents from flowing back into the oesophagus and opens to let each swallow through.', '防止酸性的胃內容物逆流入食道，吞嚥時打開讓食團通過。'),
    note: b('Weak closure leads to reflux; failure to relax (achalasia) holds food back in a widened oesophagus.', '關閉不良造成胃食道逆流；無法放鬆（食道弛緩不能症）則使食物滯留在擴大的食道內。'),
  }, {mark: line(1)}),
  part('Esophagogastric junction (Z-line)', 'Esophagogastric junction (Z-line)', '食道胃交界', 'sphincters', '#222222', {
    loc: b('Where the oesophagus opens into the cardia of the stomach, at about T11, left of the midline. Inside, the pale lining of the oesophagus meets the redder lining of the stomach along a zigzag line, the Z-line, at about this level. Marked here as a ring on the outside where the oesophagus meets the stomach.',
      '食道開口於胃賁門處，約第十一胸椎高度、中線左側。在內面，食道較淡的黏膜與胃較紅的黏膜大約在這個高度以鋸齒狀的線相接，稱為 Z 線。這裡以食道外表面接胃處的環帶標示。'),
    rel: b('Below the diaphragm, behind the left lobe of the liver; the fundus of the stomach rises to its left.', '位在橫膈下方、肝左葉後方；胃底在它左側向上隆起。'),
    fn: b('The change from stratified squamous epithelium, which resists wear, to the columnar, secreting epithelium of the stomach.', '由耐磨的複層鱗狀上皮轉為胃的分泌性柱狀上皮。'),
    note: b('With long-standing reflux the columnar lining can spread up the oesophagus and the Z-line moves upwards (Barrett oesophagus).', '長期逆流時柱狀上皮可沿食道向上延伸，Z 線往上移（巴瑞特氏食道）。'),
  }, {mark: line(2)}),
  part('Inferior pharyngeal constrictor', 'Inferior pharyngeal constrictor', '下咽縮肌', 'neck', '#b8695c', {
    loc: b('The lowest and thickest of the three pharyngeal constrictors, at the back of the lower pharynx. Its upper part arises from the thyroid cartilage, its lowest part from the side of the cricoid cartilage.',
      '三條咽縮肌中最下、最厚的一條，位在咽下部後方。上部由甲狀軟骨起始，最下部由環狀軟骨側面起始。'),
    rel: b('The upper fibres slope up to meet those of the other side at the midline raphe; the lowest fibres (the cricopharyngeus) run horizontally round the back and continue into the oesophagus.', '上部纖維斜向上，在正中縫與對側會合；最下部纖維（環咽肌）水平環繞後方，向下延續為食道。'),
    nerve: b('Pharyngeal plexus (vagus nerve); the lowest part also receives branches of the recurrent and external laryngeal nerves.', '咽神經叢（迷走神經）；最下部另有喉返神經與喉上神經外支的分支。'),
    fn: b('Squeezes the swallowed food down into the oesophagus.', '把吞下的食物向下擠入食道。'),
  }, {opacity: .9}),
  part('Cricopharyngeus (upper esophageal sphincter)', 'Cricopharyngeus (upper esophageal sphincter)', '環咽肌（上食道括約肌）', 'sphincters', '#e6b800', {
    loc: b('The lowest band of the inferior pharyngeal constrictor, about 1 cm wide, at the junction of the pharynx and the oesophagus (level of C6). Marked here on the lowest 10 mm of that muscle.',
      '下咽縮肌最下方、寬約 1 公分的一束，位於咽與食道交界處（約第六頸椎高度）。這裡標示在該肌最下方約 10 公釐。'),
    rel: b('It arises from both sides of the arch of the cricoid cartilage and passes round the back without a raphe. Above it, between it and the sloping thyropharyngeal fibres, is a weak area at the back (Killian dehiscence).',
      '由環狀軟骨弓兩側起始，繞過後方，中間沒有縫。它上方與斜行的甲咽部纖維之間，後壁有一個薄弱區。'),
    blood: b('Inferior thyroid artery.', '甲狀腺下動脈。'),
    nerve: b('Pharyngeal plexus and branches of the recurrent laryngeal nerve.', '咽神經叢與喉返神經的分支。'),
    fn: b('Contracts all the time between swallows, closing the top of the oesophagus so that air is not swallowed while breathing and food does not come back up; it relaxes for a moment during each swallow.',
      '不吞嚥時持續收縮，關閉食道上口，呼吸時不會把空氣吞入，食物也不會逆流；每次吞嚥時短暫放鬆。'),
    note: b('A pouch of the lining can push out through the weak area above it (pharyngeal pouch, Zenker diverticulum).', '黏膜可由它上方的薄弱區向外突出，形成咽食道憩室。'),
  }, {mark: {host: 'Inferior pharyngeal constrictor', channel: 'zone', values: [2]}}),

  ctx('Cricoid cartilage', 'Cricoid cartilage', '環狀軟骨', 'neck', '#4aa86a', {loc: b('The ring-shaped cartilage at the base of the larynx; its lower border lies at about C6.', '喉底部的環形軟骨，下緣約在第六頸椎高度。'),
    rel: b('The oesophagus begins behind its lower border; the cricopharyngeus arises from the sides of its arch.', '食道由它下緣後方開始；環咽肌由它的弓兩側起始。'), note: CONTEXT}, {opacity: 1}),
  ctx('Thyroid cartilage', 'Thyroid cartilage', '甲狀軟骨', 'neck', '#9fcfae', {loc: b('The largest cartilage of the larynx, above the cricoid cartilage.', '喉最大的軟骨，位在環狀軟骨上方。'),
    rel: b('The upper part of the inferior pharyngeal constrictor arises from its side.', '下咽縮肌上部由它側面起始。'), note: CONTEXT}, {opacity: .7}),
  ctx('Trachea', 'Trachea', '氣管', 'chest', '#88bbdd', {loc: b('The windpipe, from the cricoid cartilage to its bifurcation at about T4–T5.', '由環狀軟骨下方到約第四、五胸椎處分叉的呼吸道。'),
    rel: b('It lies directly in front of the oesophagus in the neck and upper chest.', '在頸部與胸部上段緊貼在食道前方。'), note: CONTEXT}),
  ctx('Main bronchi', 'Main bronchi', '主支氣管', 'chest', '#88bbdd', {loc: b('The right and left main bronchi from the bifurcation of the trachea to the roots of the lungs.', '由氣管分叉到肺根的左、右主支氣管。'),
    rel: b('The left main bronchus crosses in front of the oesophagus and makes part of its thoracic constriction.', '左主支氣管由食道前方跨過，形成食道胸部狹窄的一部分。'), note: CONTEXT}),
  ctx('Aorta', 'Aorta', '主動脈', 'chest', '#b03a2e', {loc: b('The ascending aorta, the arch of the aorta, the thoracic aorta and the top of the abdominal aorta.', '升主動脈、主動脈弓、胸主動脈與腹主動脈的上端。'),
    rel: b('The arch touches the left side of the oesophagus (thoracic constriction); the thoracic aorta runs down on its left and then behind it.', '主動脈弓貼在食道左側（胸部狹窄）；胸主動脈先在食道左側、再轉到它後方下行。'), note: CONTEXT}),
  ctx('Left atrium', 'Left atrium', '左心房', 'chest', '#a05050', {loc: b('The upper back chamber of the heart.', '心臟後上方的心腔。'),
    rel: b('It lies directly in front of the middle of the thoracic oesophagus, separated only by the pericardium.', '緊貼在胸部食道中段前方，中間只隔著心包膜。'), note: CONTEXT}, {opacity: .45}),
  ctx('Diaphragm', 'Diaphragm', '橫膈', 'abdomen', '#c8c8c8', {loc: b('The muscle between the thorax and the abdomen.', '分隔胸腔與腹腔的肌肉。'),
    rel: b('The oesophagus passes through its oesophageal hiatus at about T10.', '食道約在第十胸椎高度穿過它的食道裂孔。'), note: CONTEXT}, {opacity: .35}),
  ctx('Stomach', 'Stomach', '胃', 'abdomen', '#d5a090', {loc: b('In the left upper abdomen below the left dome of the diaphragm.', '位在左上腹、左側橫膈圓頂下方。'),
    rel: b('The oesophagus opens into its cardia, to the right of the fundus.', '食道開口於它的賁門，在胃底右側。'), note: CONTEXT}, {opacity: .55}),
  ctx('Vertebrae', 'Vertebrae', '椎骨', 'spine', '#ddd5c4', {loc: b('The fifth cervical to the first lumbar vertebrae.', '第五頸椎到第一腰椎。'),
    rel: b('Levels: the oesophagus starts at C6, passes the hiatus at T10 and joins the stomach at about T11.', '高度：食道起於第六頸椎，第十胸椎穿過裂孔，約第十一胸椎接胃。'), note: CONTEXT}, {opacity: .5}),
];

export const ESOPHAGUS: OrganDef = {
  id: 'esophagus', zh: '食道', en: 'Esophagus', manifest: 'models/organ/esophagus/esophagus.json',
  groups, parts, coreGroups: ['oesophagus', 'narrowings', 'sphincters', 'neck'], zonesDefault: true,
  presets: [
    {id: 'narrowings', en: 'Constrictions', zh: '狹窄', show: ['oesophagus', 'narrowings', 'sphincters', 'neck'], zones: true},
    {id: 'relations', en: 'Relations', zh: '毗鄰結構', show: ['oesophagus', 'narrowings', 'sphincters', 'neck', 'chest', 'abdomen', 'spine'], zones: true},
  ],
  peelNote: '由內而外：食道（狹窄、括約肌與交界）→ 喉與咽、呼吸道、主動脈與心臟、橫膈與胃 → 椎骨。',
  scope: [
    '食道、下咽縮肌、環狀軟骨、甲狀軟骨、氣管、主支氣管、主動脈、左心房、橫膈、胃與椎骨取自圖譜；圖譜的食道模型較粗糙，這裡經過平滑化，並在接胃處截斷。',
    '三個狹窄、下食道括約肌與食道胃交界是標示在同一個食道模型表面上的環帶：位置依圖譜中主動脈弓、左主支氣管、食道裂孔與胃的實際接觸處決定，帶的長度依一般描述，為示意。Z 線在黏膜面，這裡標在相同高度的外表面。',
    '環咽肌是標示在下咽縮肌最下方的區域，邊界為示意。',
  ],
};
