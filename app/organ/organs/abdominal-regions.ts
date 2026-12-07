import type {OrganCard, OrganDef, OrganGroupDef, OrganPartDef} from '../organ-types';

/**
 * Abdominal regions mode. Meshes come from scripts/organ-atlas/abdominal-regions.mjs: the skin of the front of the trunk (atlas) carries the nine regions as surface zones
 * and the planes, lines, umbilicus and McBurney's point as surface lines; the organs (from the organ detail packages) and the skeleton (atlas) lie behind for orientation.
 * Card text is written for this site from public anatomical descriptions.
 */
const groups: OrganGroupDef[] = [
  {id: 'regions', en: 'The nine regions', zh: '九個分區', layer: 1, on: true},
  {id: 'planes', en: 'Planes and lines', zh: '平面與線', layer: 1, on: true},
  {id: 'points', en: 'Umbilicus and McBurney\'s point', zh: '臍與麥氏點', layer: 1, on: true},
  {id: 'organs', en: 'Organs (context)', zh: '器官（定位用）', layer: 2, on: true},
  {id: 'bone', en: 'Skeleton (context)', zh: '骨骼（定位用）', layer: 3, on: true},
  {id: 'cardonly', en: 'Other terms (card only)', zh: '其他名詞（只有資訊卡）', layer: -1, on: true},
];

const SKIN = '#e9d3c4', LINE = '#33302c';
const REGION = ['#f2a7a0', '#9fcdf0', '#f2a7a0', '#a4e0a0', '#f0dc84', '#a4e0a0', '#d0a6ef', '#86dcdc', '#d0a6ef'];
const b = (en: string, zh: string) => ({en, zh});
type Extra = Partial<OrganPartDef>;
const part = (key: string, en: string, zh: string, group: string, color: string, card: OrganCard, extra: Extra = {}): OrganPartDef => ({key, en, zh, group, color, card, quizSystem: 'viscera', ...extra});
const zone = (v: number) => ({host: 'Skin', channel: 'zone' as const, values: [v]});
const line = (v: number) => ({host: 'Skin', channel: 'line' as const, values: [v]});
// the region colours are see-through, so the organs show through them when the skin is made see-through
const region = (n: number, key: string, en: string, zh: string, card: OrganCard) => part(key, en, zh, 'regions', REGION[n - 1], card, {mark: zone(n), opacity: .55});
const plane = (n: number, key: string, en: string, zh: string, card: OrganCard) => part(key, en, zh, 'planes', LINE, card, {mark: line(n), term: true});
const ctx = (key: string, en: string, zh: string, color: string, card: OrganCard) => part(key, en, zh, 'organs', color, card, {opacity: .85, quiz: false});
const note = (key: string, en: string, zh: string, card: OrganCard) => part(key, en, zh, 'cardonly', LINE, card, {cardOnly: true});

const NINE = b('The front of the abdomen is divided into nine regions by two vertical midclavicular lines and two horizontal planes (subcostal above, transtubercular below), between the costal margins and the inguinal ligaments.',
  '腹前壁以兩條垂直的鎖骨中線與兩個水平面（上為肋下平面、下為結節間平面）分成九區，上界為肋緣，下界為腹股溝韌帶。');

const parts: OrganPartDef[] = [
  part('Skin', 'Skin of the front of the trunk', '軀幹前面皮膚', 'regions', SKIN, {
    loc: b('The skin of the front and sides of the trunk from the chest to the groins, used as the surface on which the regions and lines are marked.', '由胸部到腹股溝的軀幹前面與側面皮膚，作為標示各區與各線的表面。'),
    rel: NINE,
    note: b('Switch the skin to see-through (glass) to look at the organs under each region.', '把皮膚切換成半透明，可看到各區下方的器官。'),
  }, {opacity: .9, quiz: false}),

  // ---- the nine regions
  region(1, 'Right hypochondriac region', 'Right hypochondriac region', '右季肋區', {
    loc: b('Upper right region: lateral to the right midclavicular line, above the subcostal plane, under the right costal margin.', '右上區：右鎖骨中線外側、肋下平面以上，位在右肋緣下方。'),
    contents: b('Right lobe of the liver, the gallbladder, the upper part of the right kidney and the right colic (hepatic) flexure.', '肝右葉、膽囊、右腎上部與結腸右曲（肝曲）。'),
    note: b('Pain of the gallbladder and liver is felt here (and may spread to the right shoulder).', '膽囊與肝的疼痛常在此處感到（並可能放射到右肩）。'),
  }),
  region(2, 'Epigastric region', 'Epigastric region', '上腹部（心窩區）', {
    loc: b('Upper middle region: between the two midclavicular lines, above the subcostal plane, below the xiphoid process and costal margins.', '上中區：兩條鎖骨中線之間、肋下平面以上，位在劍突與肋緣下方。'),
    contents: b('Left lobe of the liver, the stomach (body and pyloric part), the first part of the duodenum, the pancreas, the abdominal aorta with the coeliac trunk, and the adrenal glands behind.', '肝左葉、胃（胃體與幽門部）、十二指腸第一部、胰、腹主動脈與腹腔動脈幹，後方有腎上腺。'),
    note: b('Pain from foregut organs (stomach, duodenum, liver, gallbladder, pancreas) is first felt here.', '前腸器官（胃、十二指腸、肝、膽囊、胰）的疼痛最初在此處感到。'),
  }),
  region(3, 'Left hypochondriac region', 'Left hypochondriac region', '左季肋區', {
    loc: b('Upper left region: lateral to the left midclavicular line, above the subcostal plane, under the left costal margin.', '左上區：左鎖骨中線外側、肋下平面以上，位在左肋緣下方。'),
    contents: b('The spleen, the fundus of the stomach, the tail of the pancreas, the left colic (splenic) flexure and the upper part of the left kidney.', '脾、胃底、胰尾、結腸左曲（脾曲）與左腎上部。'),
    note: b('A normal spleen lies under the ribs and cannot be felt; an enlarged spleen grows down and forwards from here.', '正常的脾藏在肋骨下摸不到；脾腫大時由此向前下方伸出。'),
  }),
  region(4, 'Right lumbar region', 'Right lumbar region (flank)', '右腰區', {
    loc: b('Middle right region: lateral to the right midclavicular line, between the subcostal and transtubercular planes.', '右中區：右鎖骨中線外側，位在肋下平面與結節間平面之間。'),
    contents: b('The ascending colon, the lower part of the right kidney and coils of small intestine.', '升結腸、右腎下部與部分小腸。'),
    note: b('Also called the right flank.', '又稱右側腹。'),
  }),
  region(5, 'Umbilical region', 'Umbilical region', '臍區', {
    loc: b('The central region round the umbilicus: between the midclavicular lines and between the subcostal and transtubercular planes.', '圍繞臍的中央區：兩條鎖骨中線之間、肋下平面與結節間平面之間。'),
    contents: b('The transverse colon, coils of jejunum and ileum, the third and fourth parts of the duodenum, the root of the mesentery, and behind them the aorta and inferior vena cava.', '橫結腸、空腸與迴腸、十二指腸第三與第四部、腸繫膜根部，後方有主動脈與下腔靜脈。'),
    note: b('Pain from midgut organs (small intestine, appendix, ascending and transverse colon) is first felt here; early appendicitis starts as pain round the umbilicus.', '中腸器官（小腸、闌尾、升結腸與橫結腸）的疼痛最初在此處感到；闌尾炎早期是臍周痛。'),
  }),
  region(6, 'Left lumbar region', 'Left lumbar region (flank)', '左腰區', {
    loc: b('Middle left region: lateral to the left midclavicular line, between the subcostal and transtubercular planes.', '左中區：左鎖骨中線外側，位在肋下平面與結節間平面之間。'),
    contents: b('The descending colon, the lower part of the left kidney and coils of jejunum.', '降結腸、左腎下部與空腸。'),
    note: b('Also called the left flank.', '又稱左側腹。'),
  }),
  region(7, 'Right inguinal region', 'Right inguinal region (groin)', '右腹股溝區', {
    loc: b('Lower right region (right iliac fossa): lateral to the right midclavicular line, below the transtubercular plane, above the right inguinal ligament.', '右下區（右髂窩）：右鎖骨中線外側、結節間平面以下，位在右腹股溝韌帶上方。'),
    contents: b('The caecum, the appendix and the end of the ileum.', '盲腸、闌尾與迴腸末端。'),
    note: b('McBurney\'s point lies in this region; pain of appendicitis moves here once the peritoneum over the appendix is inflamed.', '麥氏點位在此區；闌尾表面的腹膜發炎後，闌尾炎的疼痛會轉移到這裡。'),
  }),
  region(8, 'Hypogastric region', 'Hypogastric (pubic) region', '下腹部（恥骨上區）', {
    loc: b('Lower middle region: between the midclavicular lines, below the transtubercular plane, above the pubic symphysis.', '下中區：兩條鎖骨中線之間、結節間平面以下，位在恥骨聯合上方。'),
    contents: b('Coils of ileum, the sigmoid colon, and the urinary bladder when full (and the uterus when enlarged).', '迴腸、乙狀結腸，以及充盈時的膀胱（與增大時的子宮）。'),
    note: b('Pain from hindgut organs (distal transverse colon to upper anal canal) is first felt here.', '後腸器官（橫結腸遠段到肛管上段）的疼痛最初在此處感到。'),
  }),
  region(9, 'Left inguinal region', 'Left inguinal region (groin)', '左腹股溝區', {
    loc: b('Lower left region (left iliac fossa): lateral to the left midclavicular line, below the transtubercular plane, above the left inguinal ligament.', '左下區（左髂窩）：左鎖骨中線外側、結節間平面以下，位在左腹股溝韌帶上方。'),
    contents: b('The sigmoid colon and the lower end of the descending colon.', '乙狀結腸與降結腸下端。'),
    note: b('Pain of diverticulitis of the sigmoid colon is usually felt here.', '乙狀結腸憩室炎的疼痛通常在此處感到。'),
  }),

  // ---- planes and lines (thin lines on the skin, shown when selected)
  plane(1, 'Transpyloric plane', "Transpyloric plane (Addison's plane)", '幽門平面', {
    loc: b('A horizontal plane halfway between the jugular notch and the upper border of the pubic symphysis, at about the level of the first lumbar vertebra.', '位在頸靜脈切跡與恥骨聯合上緣中點的水平面，約在第一腰椎高度。'),
    rel: b('It passes near the pylorus, the fundus of the gallbladder (where the right midclavicular line meets the costal margin), the neck of the pancreas, the origin of the superior mesenteric artery, the hila of the kidneys, the duodenojejunal flexure and the lower end of the spinal cord.', '經過幽門、膽囊底（右鎖骨中線與肋緣相交處）、胰頸、上腸繫膜動脈起點、腎門、十二指腸空腸曲與脊髓下端附近。'),
    note: b('The position of the pylorus varies with posture and with how full the stomach is.', '幽門的位置會隨姿勢與胃的充盈程度改變。'),
  }),
  plane(2, 'Subcostal plane', 'Subcostal plane', '肋下平面', {
    loc: b('A horizontal plane through the lowest points of the costal margin (the tenth costal cartilages), at about the level of the third lumbar vertebra.', '通過肋緣最低點（第十肋軟骨）的水平面，約在第三腰椎高度。'),
    rel: b('It is the upper horizontal line of the nine regions; the inferior mesenteric artery arises near this level.', '是九分區的上水平線；下腸繫膜動脈約在此高度發出。'),
    note: b('This model has no eighth to tenth costal cartilages, so the plane is drawn at the body of the third lumbar vertebra.', '本模型沒有第八至第十肋軟骨，所以這個平面畫在第三腰椎椎體的高度。'),
  }),
  plane(3, 'Transumbilical plane', 'Transumbilical plane', '臍平面', {
    loc: b('A horizontal plane through the umbilicus, usually at the disc between the third and fourth lumbar vertebrae.', '通過臍的水平面，通常在第三與第四腰椎之間的椎間盤高度。'),
    rel: b('With the median plane it divides the abdomen into four quadrants (right and left upper, right and left lower).', '與正中矢狀面把腹部分成四個象限（右上、左上、右下、左下）。'),
    note: b('The aorta divides into the common iliac arteries a little below it (fourth lumbar vertebra).', '主動脈在其稍下方（第四腰椎）分成左右總髂動脈。'),
  }),
  plane(4, 'Transtubercular plane', 'Transtubercular plane', '結節間平面', {
    loc: b('A horizontal plane through the tubercles of the iliac crests, at about the level of the fifth lumbar vertebra.', '通過兩側髂脊結節的水平面，約在第五腰椎高度。'),
    rel: b('It is the lower horizontal line of the nine regions.', '是九分區的下水平線。'),
    note: b('The inferior vena cava begins near this level.', '下腔靜脈約在此高度開始。'),
  }),
  plane(5, 'Interspinous plane', 'Interspinous plane', '棘間平面', {
    loc: b('A horizontal plane through the two anterior superior iliac spines.', '通過兩側髂前上棘的水平面。'),
    rel: b('It lies at about the level of the sacral promontory or a little below it.', '約在薦骨岬或稍下方的高度。'),
    note: b('Some descriptions use it instead of the transtubercular plane as the lower line of the nine regions.', '有些描述用它代替結節間平面作為九分區的下水平線。'),
  }),
  plane(6, 'Midclavicular line', 'Midclavicular line', '鎖骨中線', {
    loc: b('A vertical line on each side from the middle of the clavicle down to the midinguinal point (halfway between the anterior superior iliac spine and the pubic symphysis).', '左右各一的垂直線，由鎖骨中點向下到腹股溝中點（髂前上棘與恥骨聯合之間的中點）。'),
    rel: b('The two lines are the vertical lines of the nine regions.', '兩條線是九分區的垂直線。'),
    note: b('Where the right line meets the costal margin (tip of the ninth costal cartilage) is the surface marking of the fundus of the gallbladder.', '右鎖骨中線與肋緣相交處（第九肋軟骨尖端）是膽囊底的體表位置。'),
  }),
  plane(7, 'Median plane', 'Median (mid-sagittal) plane', '正中矢狀面', {
    loc: b('The vertical plane through the middle of the body from front to back; on the skin it is the midline.', '由前到後通過身體正中的垂直面；在皮膚上就是正中線。'),
    rel: b('With the transumbilical plane it divides the abdomen into four quadrants.', '與臍平面把腹部分成四個象限。'),
    note: b('The linea alba lies under the midline of the abdomen.', '腹部正中線下方是白線。'),
  }),

  // ---- points
  part('Umbilicus', 'Umbilicus', '臍', 'points', '#5a3a30', {
    loc: b('The scar of the umbilical cord in the midline of the abdominal wall, here at the dimple of the skin.', '臍帶留下的疤痕，位於腹壁正中線上；這裡標在皮膚的凹陷處。'),
    rel: b('Its level varies; it usually lies at the disc between the third and fourth lumbar vertebrae. Its skin is supplied by the tenth thoracic nerve (T10 dermatome).', '高度因人而異，通常在第三與第四腰椎之間的椎間盤高度。皮膚由第十胸神經支配（T10 皮節）。'),
    note: b('Veins round it join the portal system (paraumbilical veins) with the veins of the abdominal wall; in portal hypertension they dilate round the umbilicus.', '周圍的靜脈（臍旁靜脈）連接門靜脈系統與腹壁靜脈；門脈高壓時臍周靜脈會擴張。'),
  }, {mark: line(8)}),
  part("McBurney's point", "McBurney's point", '麥氏點', 'points', '#d02020', {
    loc: b('A point one third of the way along the line from the right anterior superior iliac spine to the umbilicus.', '由右髂前上棘到臍的連線上，距髂前上棘三分之一處。'),
    rel: b('It is the usual surface marking of the base of the appendix (where the taeniae coli of the caecum meet).', '是闌尾根部（盲腸結腸帶會合處）常用的體表位置。'),
    note: b('Tenderness is greatest here in appendicitis; the position of the tip of the appendix itself varies.', '闌尾炎時此處壓痛最明顯；闌尾尖端的位置則因人而異。'),
  }, {mark: line(9)}),
  note('Midinguinal point', 'Midinguinal point', '腹股溝中點', {
    loc: b('The point halfway between the anterior superior iliac spine and the pubic symphysis.', '髂前上棘與恥骨聯合之間的中點。'),
    rel: b('The femoral artery passes under the inguinal ligament here, where its pulse is felt; the midclavicular line ends here.', '股動脈在此經過腹股溝韌帶下方，可摸到脈搏；鎖骨中線的下端在此。'),
    note: b('Not the same as the midpoint of the inguinal ligament (halfway between the anterior superior iliac spine and the pubic tubercle), above which lies the deep inguinal ring.', '與腹股溝韌帶中點（髂前上棘與恥骨粗隆之間的中點）不同；深腹股溝環位在後者上方。'),
  }),

  // ---- context
  ctx('Liver', 'Liver', '肝', '#a5574a', {loc: b('Mostly in the right hypochondriac and epigastric regions, under the ribs.', '大部分位在右季肋區與上腹部，藏在肋骨下方。'), rel: b('Its lower border follows the right costal margin.', '下緣沿右肋緣走。'), note: b('Shown faded; its lower border is felt below the right costal margin only when the liver is enlarged.', '淡化顯示作為定位；肝腫大時，才可在右肋緣下摸到肝下緣。')}),
  ctx('Gallbladder', 'Gallbladder', '膽囊', '#4f9a5a', {loc: b('Under the liver; its fundus reaches the tip of the ninth costal cartilage at the right midclavicular line.', '位在肝下面；膽囊底到達右鎖骨中線與第九肋軟骨尖端處。'), rel: b('Right hypochondriac region, near the transpyloric plane.', '在右季肋區，靠近幽門平面。'), note: b('Shown faded; tenderness under the right costal margin on breathing in is a sign of an inflamed gallbladder.', '淡化顯示作為定位；吸氣時右肋緣下壓痛是膽囊發炎的徵象。')}),
  ctx('Stomach', 'Stomach', '胃', '#d5a090', {loc: b('Epigastric and left hypochondriac regions.', '位在上腹部與左季肋區。'), rel: b('The pylorus lies near the transpyloric plane, to the right of the midline.', '幽門位在幽門平面附近、正中線右側。'), note: b('Shown faded; its size and position change a great deal with filling and posture.', '淡化顯示作為定位；胃的大小與位置隨充盈程度與姿勢有很大變化。')}),
  ctx('Spleen', 'Spleen', '脾', '#8a3a6a', {loc: b('Left hypochondriac region, behind, along the ninth to eleventh ribs.', '位在左季肋區後部，沿第九至第十一肋。'), rel: b('Not felt below the costal margin unless enlarged.', '除非腫大，否則在肋緣下摸不到。'), note: b('Shown faded; its long axis follows the tenth rib.', '淡化顯示作為定位；脾的長軸沿第十肋。')}),
  ctx('Pancreas', 'Pancreas', '胰', '#e0c070', {loc: b('Across the posterior wall at about the transpyloric plane.', '約在幽門平面高度橫過後腹壁。'), rel: b('Head in the curve of the duodenum, tail at the spleen.', '胰頭在十二指腸彎內，胰尾到脾。'), note: b('Shown faded; it lies deep, so pancreatic pain is often felt in the epigastric region and the back.', '淡化顯示作為定位；胰位置很深，所以胰臟疼痛常在上腹部並延伸到背部。')}),
  ctx('Duodenum', 'Duodenum', '十二指腸', '#d8a868', {loc: b('C-shaped round the head of the pancreas, in the epigastric and umbilical regions.', '呈 C 形繞著胰頭，位在上腹部與臍區。'), rel: b('Its first part lies near the transpyloric plane.', '第一部靠近幽門平面。'), note: b('Shown faded; most of it is retroperitoneal and fixed on the posterior wall.', '淡化顯示作為定位；大部分為腹膜後器官，固定在後腹壁。')}),
  ctx('Colon', 'Colon', '結腸', '#c8a874', {loc: b('Frames the abdomen: ascending colon in the right lumbar region, transverse colon in the umbilical region, descending colon in the left lumbar region, sigmoid colon in the left inguinal and hypogastric regions.', '環繞腹腔：升結腸在右腰區、橫結腸在臍區、降結腸在左腰區、乙狀結腸在左腹股溝區與下腹部。'), rel: b('The caecum lies in the right inguinal region.', '盲腸在右腹股溝區。'), note: b('Shown faded; the ascending and descending parts are fixed in the flanks, the transverse and sigmoid parts hang on mesenteries.', '淡化顯示作為定位；升結腸與降結腸固定在兩側腹，橫結腸與乙狀結腸由繫膜懸掛。')}),
  ctx('Jejunum', 'Jejunum', '空腸', '#e4b4a4', {loc: b('Mostly in the upper left part of the infracolic space (umbilical and left lumbar regions).', '大多位在橫結腸下方空間的左上部（臍區與左腰區）。'), rel: b('Continues into the ileum.', '延續為迴腸。'), note: b('Shown faded; it hangs on the mesentery and moves freely.', '淡化顯示作為定位；由腸繫膜懸掛，可自由移動。')}),
  ctx('Ileum', 'Ileum', '迴腸', '#e8c6a8', {loc: b('Mostly in the lower right part of the infracolic space and the pelvis (umbilical, hypogastric and right inguinal regions).', '大多位在橫結腸下方空間的右下部與骨盆（臍區、下腹部與右腹股溝區）。'), rel: b('Ends at the caecum in the right inguinal region.', '在右腹股溝區接盲腸。'), note: b('Shown faded; it hangs on the mesentery and moves freely.', '淡化顯示作為定位；由腸繫膜懸掛，可自由移動。')}),
  ctx('Appendix', 'Appendix', '闌尾', '#e04848', {loc: b('Right inguinal region; its base lies under McBurney\'s point.', '位在右腹股溝區；根部在麥氏點下方。'), rel: b('Its tip may point in different directions (behind the caecum, into the pelvis and so on).', '尖端可指向不同方向（盲腸後、骨盆內等）。'), note: b("Shown faded; compare its base with McBurney's point on the skin.", '淡化顯示作為定位；可對照它的根部與皮膚上的麥氏點。')}),
  ctx('Rectum', 'Rectum', '直腸', '#c8987a', {loc: b('In the pelvis, below the regions of the abdomen.', '位在骨盆內，腹部各區的下方。'), rel: b('Continues from the sigmoid colon at about the third sacral vertebra.', '約在第三薦椎高度接續乙狀結腸。'), note: b('Shown faded; it lies below the level of the nine regions.', '淡化顯示作為定位；位在九分區範圍以下。')}),
  ctx('Kidneys', 'Kidneys', '腎', '#8a4a40', {loc: b('On the posterior wall on each side of the vertebral column, mostly in the hypochondriac and lumbar regions seen from the front.', '位在脊柱兩側的後腹壁，由前方看大多在季肋區與腰區。'), rel: b('Their hila lie near the transpyloric plane; the right kidney is a little lower than the left.', '腎門靠近幽門平面；右腎比左腎稍低。'), note: b('Shown faded; they move down a little with each breath in.', '淡化顯示作為定位；每次吸氣時會稍微下移。')}),
  ctx('Urinary bladder', 'Urinary bladder', '膀胱', '#e2d868', {loc: b('In the pelvis behind the pubic symphysis.', '位在骨盆內、恥骨聯合後方。'), rel: b('When full it rises into the hypogastric region.', '充盈時升入下腹部。'), note: b('Shown faded; when empty it lies wholly within the pelvis.', '淡化顯示作為定位；排空時完全位在骨盆內。')}),
  part('Skeleton', 'Skeleton', '骨骼', 'bone', '#ddd5c4', {
    loc: b('Clavicles, sternum, lower ribs and costal cartilages, lumbar vertebrae and hip bones.', '鎖骨、胸骨、下位肋骨與肋軟骨、腰椎與髖骨。'),
    rel: b('The landmarks that fix the planes: jugular notch, pubic symphysis, costal margins, tubercles of the iliac crests and anterior superior iliac spines.', '決定各平面的骨性標誌：頸靜脈切跡、恥骨聯合、肋緣、髂脊結節與髂前上棘。'),
    note: b('Shown faded for orientation; not asked in the quiz here.', '淡化顯示作為定位，這裡不出題。'),
  }, {opacity: .6, quiz: false}),
];

export const ABDOMINAL_REGIONS: OrganDef = {
  id: 'abdominal-regions', zh: '腹部分區', en: 'Abdominal regions', manifest: 'models/organ/abdominal-regions/abdominal-regions.json',
  groups, parts, coreGroups: ['regions'], zonesDefault: true, glassGroups: ['regions'],
  presets: [
    {id: 'regions', en: 'Regions', zh: '九分區', show: ['regions', 'planes', 'points', 'cardonly'], zones: true},
    {id: 'organs', en: 'With organs', zh: '含器官', show: ['regions', 'planes', 'points', 'organs', 'bone', 'cardonly'], glass: true, zones: true},
    {id: 'landmarks', en: 'Landmarks', zh: '骨性標誌', show: ['regions', 'planes', 'points', 'bone'], glass: true},
  ],
  peelNote: '由外而內：皮膚（分區、平面與點）→ 器官 → 骨骼。',
  scope: [
    '皮膚、骨骼取自圖譜；器官取自各器官詳細模型，淡化顯示作為定位。',
    '九個分區是皮膚表面的著色區域，平面與線是表面上的細線（點選時才顯示），臍與麥氏點是表面上的小區域；高度依一般體表定義由骨性標誌計算，位置為示意。',
    '本模型沒有第八至第十肋軟骨，肋下平面取第三腰椎椎體的高度；臍平面通過模型皮膚的臍凹。腹股溝中點只有資訊卡。',
  ],
};
