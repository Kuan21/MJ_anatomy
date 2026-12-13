import type {Bi, OrganCard, OrganDef, OrganGroupDef, OrganPartDef} from '../organ-types';

/**
 * Abdominal lymphatics detail mode. Meshes: scripts/organ-atlas/abdominal-lymph.mjs. The cisterna chyli, the intestinal trunk and the two lumbar trunks are schematic tubes laid in the free
 * space between the aorta, the inferior vena cava, the crura and the lumbar vertebrae; the thoracic duct is the existing schematic duct, cut at the lower thorax. The node groups have
 * cards only. Card text is written for this site from public anatomical descriptions.
 */
const b = (en: string, zh: string): Bi => ({en, zh});

const groups: OrganGroupDef[] = [
  {id: 'arteries', en: 'Aorta and its branches', zh: '主動脈及其分支', layer: 0, on: true},
  {id: 'veins', en: 'Inferior vena cava and left renal vein', zh: '下腔靜脈與左腎靜脈', layer: 0, on: true},
  {id: 'trunks', en: 'Lymph trunks, cisterna chyli and thoracic duct', zh: '淋巴幹、乳糜池與胸管', layer: 1, on: true},
  {id: 'bone', en: 'Lower thoracic and lumbar vertebrae', zh: '下胸椎與腰椎', layer: 2, on: true},
  {id: 'nodes', en: 'Lymph nodes (card only)', zh: '淋巴結（只有資訊卡）', layer: -1, on: true},
];

const part = (key: string, en: string, zh: string, group: string, color: string, card: OrganCard, extra: Partial<OrganPartDef> = {}): OrganPartDef =>
  ({key, en, zh, group, color, card, side: 'midline', ...extra});
const node = (key: string, zh: string, card: OrganCard): OrganPartDef => part(key, key, zh, 'nodes', '#9fb8a0', card, {cardOnly: true, quizSystem: 'viscera'});
const ORIENT = b('Shown only for orientation: the lymph trunks and nodes are named by the vessels and bones they lie on.', '只作定位參考顯示：淋巴幹與淋巴結都以它們所貼的血管與骨骼命名。');
const context = (key: string, zh: string, group: string, color: string, loc: Bi, rel: Bi, extra: Partial<OrganPartDef> = {}): OrganPartDef =>
  part(key, key, zh, group, color, {loc, rel, fn: ORIENT}, {opacity: .45, quiz: false, ...extra});

const TRUNK_NOTE = b('Schematic tube: the real trunks are thin, often doubled or plexiform, and vary in level from person to person.', '示意圓管：實際的淋巴幹很細，常成雙或呈叢狀，位置高低因人而異。');

const parts: OrganPartDef[] = [
  // ---- lymph trunks, cisterna chyli and thoracic duct
  part('Cisterna chyli', 'Cisterna chyli', '乳糜池', 'trunks', '#d9c46a', {
    loc: b('A thin-walled, elongated lymph sac about 5–7 cm long at the start of the thoracic duct, lying in front of the bodies of L1 and L2, on the right of the aorta and behind the right crus of the diaphragm.', '胸管起始處一個壁薄、長形的淋巴囊，長約 5 到 7 公分，位在第一、第二腰椎體前方，主動脈右側、右橫膈腳後方。'),
    course: b('The right and left lumbar trunks and the intestinal trunk open into it from below; above, it narrows into the thoracic duct, which passes up through the aortic hiatus.', '左右腰幹與腸幹由下方注入；向上變窄續為胸管，經主動脈裂孔上行。'),
    contents: b('Lymph from everything below the diaphragm; after a fatty meal the intestinal lymph (chyle) makes it milky white.', '橫膈以下所有部位的淋巴；進食油脂後，腸的淋巴（乳糜）使它呈乳白色。'),
    note: b('Schematic sac. In this model the space in front of L1 is filled by the renal arteries, so the sac is drawn in front of L2, flattened behind the right edge of the aorta. In many people there is no distinct sac, only a plexus of widened lymph vessels.', '示意淋巴囊。本模型第一腰椎前方被腎動脈占滿，所以淋巴囊畫在第二腰椎前方、主動脈右緣後面，呈扁平狀。不少人沒有明顯的囊，只有一團擴張的淋巴管叢。'),
    links: ['Thoracic duct', 'Intestinal trunk', 'Right lumbar trunk', 'Left lumbar trunk'],
  }, {schematic: true}),
  part('Thoracic duct', 'Thoracic duct', '胸管', 'trunks', '#b9cf7e', {
    loc: b('The largest lymph vessel of the body, about 40 cm long, from the cisterna chyli in the abdomen to the root of the neck. Only its start is drawn here, from the cisterna to just above the aortic hiatus.', '全身最大的淋巴管，長約 40 公分，由腹部的乳糜池到頸根。這裡只畫出起始段，由乳糜池到主動脈裂孔稍上方。'),
    course: b('It leaves the cisterna chyli, passes through the aortic hiatus at T12, climbs in the posterior mediastinum between the aorta and the azygos vein, crosses to the left at about T5 and ends at the junction of the left internal jugular and left subclavian veins.', '由乳糜池發出，在第十二胸椎高度經主動脈裂孔，於後縱膈內走在主動脈與奇靜脈之間上行，約在第五胸椎高度轉向左側，最後注入左內頸靜脈與左鎖骨下靜脈的交會處。'),
    contents: b('Lymph from the whole body except the right side of the head and neck, the right upper limb and the right side of the thorax, which drain by the right lymphatic duct.', '收集全身的淋巴，只有頭頸右半、右上肢與胸部右半除外，這些部位經右淋巴管回流。'),
    note: b('Schematic tube; at the level of the renal arteries it is drawn in the groove between the inferior vena cava and the aorta because the model has no space behind the arteries. Injury in chest surgery lets chyle leak into the pleural cavity (chylothorax).', '示意圓管；本模型腎動脈後方沒有空間，所以在腎動脈高度畫在下腔靜脈與主動脈之間的溝內。胸腔手術時受損，乳糜會流入胸膜腔（乳糜胸）。'),
    links: ['Cisterna chyli'],
  }, {schematic: true}),
  part('Intestinal trunk', 'Intestinal trunk', '腸幹', 'trunks', '#a9c86f', {
    loc: b('A short lymph trunk in front of the aorta near the origin of the superior mesenteric artery, running down and back to the cisterna chyli.', '一條短的淋巴幹，在上腸繫膜動脈起點附近的主動脈前方，向下向後到乳糜池。'),
    course: b('It is formed by the efferent vessels of the pre-aortic nodes (coeliac, superior mesenteric and inferior mesenteric) and opens into the cisterna chyli, sometimes into the left lumbar trunk.', '由主動脈前淋巴結（腹腔、上腸繫膜與下腸繫膜淋巴結）的輸出管匯成，注入乳糜池，有時注入左腰幹。'),
    contents: b('Lymph of the gut and its glands (stomach to upper anal canal, liver, pancreas, spleen), including the fat absorbed by the small intestine (chyle).', '腸道與其腺體（由胃到肛管上段，以及肝、胰、脾）的淋巴，包括小腸吸收的脂肪（乳糜）。'),
    note: TRUNK_NOTE,
    links: ['Cisterna chyli', 'Pre-aortic nodes', 'Celiac nodes', 'Superior mesenteric nodes', 'Inferior mesenteric nodes'],
  }, {schematic: true}),
  part('Right lumbar trunk', 'Right lumbar trunk', '右腰幹', 'trunks', '#c3d98a', {
    loc: b('A lymph trunk running up on the right side of the lumbar vertebral bodies, behind the inferior vena cava, to the lower end of the cisterna chyli.', '沿腰椎體右側上行的淋巴幹，在下腔靜脈後方，到乳糜池下端。'),
    course: b('It is formed by the efferent vessels of the right lateral aortic (lumbar) nodes and joins the cisterna chyli at about L2.', '由右側主動脈淋巴結（腰淋巴結）的輸出管匯成，約在第二腰椎高度注入乳糜池。'),
    contents: b('Lymph of the right lower limb, the right half of the pelvis and perineum, the right kidney, adrenal gland and gonad, and the deep part of the right abdominal wall.', '右下肢、骨盆與會陰右半、右腎、右腎上腺、右側生殖腺與右腹壁深層的淋巴。'),
    note: TRUNK_NOTE,
    links: ['Cisterna chyli', 'Lateral aortic nodes', 'Left lumbar trunk'],
  }, {schematic: true, side: 'right'}),
  part('Left lumbar trunk', 'Left lumbar trunk', '左腰幹', 'trunks', '#c3d98a', {
    loc: b('A lymph trunk running up on the left side of the lumbar vertebral bodies and crossing behind the aorta to reach the cisterna chyli.', '沿腰椎體左側上行的淋巴幹，由主動脈後方越過中線到乳糜池。'),
    course: b('It is formed by the efferent vessels of the left lateral aortic (lumbar) nodes and joins the cisterna chyli at about L2.', '由左側主動脈淋巴結（腰淋巴結）的輸出管匯成，約在第二腰椎高度注入乳糜池。'),
    contents: b('Lymph of the left lower limb, the left half of the pelvis and perineum, the left kidney, adrenal gland and gonad, and the deep part of the left abdominal wall.', '左下肢、骨盆與會陰左半、左腎、左腎上腺、左側生殖腺與左腹壁深層的淋巴。'),
    note: TRUNK_NOTE,
    links: ['Cisterna chyli', 'Lateral aortic nodes', 'Right lumbar trunk'],
  }, {schematic: true, side: 'left'}),

  // ---- node groups (card only)
  node('Pre-aortic nodes', '主動脈前淋巴結', {
    loc: b('Nodes on the front of the abdominal aorta, gathered round the origins of its three unpaired gut arteries: the coeliac, superior mesenteric and inferior mesenteric groups.', '位在腹主動脈前面的淋巴結，聚集在三條不成對腸道動脈的起點周圍，分為腹腔、上腸繫膜與下腸繫膜三群。'),
    course: b('They receive the nodes that lie along the branches of those arteries; their efferent vessels form the intestinal trunk.', '接收沿這些動脈分支分布的淋巴結；輸出管匯成腸幹。'),
    fn: b('The last filter for lymph of the gut from the abdominal oesophagus to the upper anal canal, and of the liver, gallbladder, pancreas and spleen.', '是腹段食道到肛管上段的腸道，以及肝、膽囊、胰、脾淋巴的最後一站。'),
    links: ['Celiac nodes', 'Superior mesenteric nodes', 'Inferior mesenteric nodes', 'Intestinal trunk'],
  }),
  node('Celiac nodes', '腹腔淋巴結', {
    loc: b('Pre-aortic nodes around the coeliac trunk, just below the aortic hiatus at about T12.', '圍繞腹腔動脈幹的主動脈前淋巴結，約在第十二胸椎、主動脈裂孔下方。'),
    course: b('They receive the gastric, hepatic and pancreaticosplenic nodes and send lymph on to the intestinal trunk.', '接收胃、肝與胰脾淋巴結的淋巴，再送到腸幹。'),
    fn: b('Drain the foregut organs: lower oesophagus, stomach, upper duodenum, liver, gallbladder, pancreas (in part) and spleen.', '引流前腸器官：食道下段、胃、十二指腸上段、肝、膽囊、胰（部分）與脾。'),
    links: ['Pre-aortic nodes', 'Intestinal trunk', 'Celiac trunk'],
  }),
  node('Superior mesenteric nodes', '上腸繫膜淋巴結', {
    loc: b('Pre-aortic nodes at the root of the superior mesenteric artery, behind the neck of the pancreas, at about L1.', '位在上腸繫膜動脈根部的主動脈前淋巴結，在胰頸後方，約第一腰椎高度。'),
    course: b('They receive the mesenteric, ileocolic and colic nodes along the branches of the artery and drain to the intestinal trunk, partly through the coeliac nodes.', '接收沿動脈分支的腸繫膜、迴結腸與結腸淋巴結，注入腸幹，部分先經腹腔淋巴結。'),
    fn: b('Drain the midgut: lower duodenum, jejunum, ileum, caecum, appendix, ascending colon and about two thirds of the transverse colon.', '引流中腸：十二指腸下段、空腸、迴腸、盲腸、闌尾、升結腸與約三分之二的橫結腸。'),
    links: ['Pre-aortic nodes', 'Intestinal trunk', 'Superior mesenteric artery'],
  }),
  node('Inferior mesenteric nodes', '下腸繫膜淋巴結', {
    loc: b('Pre-aortic nodes round the origin of the inferior mesenteric artery, at about L3.', '圍繞下腸繫膜動脈起點的主動脈前淋巴結，約第三腰椎高度。'),
    course: b('They receive the left colic, sigmoid and superior rectal nodes and drain upwards to the superior mesenteric nodes or straight into the intestinal trunk.', '接收左結腸、乙狀結腸與上直腸淋巴結，向上注入上腸繫膜淋巴結，或直接注入腸幹。'),
    fn: b('Drain the hindgut: the last third of the transverse colon, the descending and sigmoid colon, the rectum and the anal canal above the pectinate line.', '引流後腸：橫結腸最後三分之一、降結腸、乙狀結腸、直腸與齒狀線以上的肛管。'),
    links: ['Pre-aortic nodes', 'Intestinal trunk', 'Inferior mesenteric artery'],
  }),
  node('Lateral aortic nodes', '左右側主動脈淋巴結', {
    loc: b('Two chains of nodes, one on each side of the abdominal aorta from the diaphragm to the bifurcation, lying on the crura and the psoas; on the right many sit beside and behind the inferior vena cava.', '兩串淋巴結，左右各一，沿腹主動脈兩側由橫膈到分叉處，貼在橫膈腳與腰大肌上；右側不少位在下腔靜脈旁與後方。'),
    course: b('They receive the common iliac nodes and vessels from the paired organs; their efferent vessels form the right and left lumbar trunks.', '接收總髂淋巴結與成對器官的淋巴管；輸出管匯成左右腰幹。'),
    fn: b('Drain the kidneys, adrenal glands, ureters, posterior abdominal wall and the gonads: the testis and ovary drain here, at about L1–L2, not to the inguinal nodes, because they descended from the posterior wall.', '引流腎、腎上腺、輸尿管、後腹壁與生殖腺：睪丸與卵巢因為由後腹壁下降而來，淋巴回到約第一、第二腰椎高度的這群淋巴結，而不是腹股溝淋巴結。'),
    links: ['Right lumbar trunk', 'Left lumbar trunk', 'Common iliac nodes', 'Para-aortic nodes', 'Lumbar nodes'],
  }),
  node('Lateral lumbar nodes', '側腰淋巴結', {
    loc: b('Nodes at the sides of the lumbar vertebral bodies, on the psoas next to the aorta (left) and the inferior vena cava (right); they belong to the lateral aortic chains.', '位在腰椎體兩側、腰大肌上的淋巴結，左側貼主動脈、右側貼下腔靜脈；屬於側主動脈淋巴結串。'),
    course: b('Lymph from the common iliac nodes and the posterior abdominal wall reaches them; their efferent vessels join the lumbar trunk of the same side.', '總髂淋巴結與後腹壁的淋巴到這裡；輸出管加入同側的腰幹。'),
    fn: b('A relay for lymph from the lower limb, the pelvis and the posterior abdominal wall on its way to the cisterna chyli.', '下肢、骨盆與後腹壁的淋巴送往乳糜池途中的中繼站。'),
    links: ['Lateral aortic nodes', 'Right lumbar trunk', 'Left lumbar trunk'],
  }),
  node('Lumbar nodes', '腰淋巴結', {
    loc: b('The collective name for the many nodes along the abdominal aorta and inferior vena cava in the lumbar region: the right and left lateral aortic, pre-aortic and retro-aortic groups.', '腰部沿腹主動脈與下腔靜脈分布的大量淋巴結的總稱，包括左右側主動脈、主動脈前與主動脈後各群。'),
    course: b('The lateral groups feed the lumbar trunks and the pre-aortic group feeds the intestinal trunk; all end in the cisterna chyli.', '兩側群注入腰幹，主動脈前群注入腸幹，最後都到乳糜池。'),
    fn: b('Together they gather all the lymph of the body below the diaphragm before it enters the cisterna chyli.', '合起來收集橫膈以下全身的淋巴，再送入乳糜池。'),
    links: ['Lateral aortic nodes', 'Pre-aortic nodes', 'Cisterna chyli'],
  }),
  node('Para-aortic nodes', '主動脈旁淋巴結', {
    loc: b('A clinical name for the nodes beside the abdominal aorta and inferior vena cava, from the renal vessels down to the aortic bifurcation; anatomically they are mostly the lateral aortic nodes.', '臨床上對腹主動脈與下腔靜脈旁淋巴結的稱呼，由腎血管高度向下到主動脈分叉；在解剖上大多相當於側主動脈淋巴結。'),
    course: b('They receive the common iliac nodes and the gonadal and renal lymph vessels and send lymph to the lumbar trunks.', '接收總髂淋巴結以及生殖腺與腎的淋巴管，再送往腰幹。'),
    fn: b('Important in cancer staging: testicular, ovarian, uterine and renal cancers spread here, and these nodes are sampled or removed in surgery.', '在癌症分期中很重要：睪丸、卵巢、子宮與腎的癌症會轉移到這裡，手術時會取樣或清除。'),
    links: ['Lateral aortic nodes', 'Common iliac nodes'],
  }),
  node('Common iliac nodes', '總髂淋巴結', {
    loc: b('Nodes along the common iliac artery and vein on each side, with a few below the aortic bifurcation in front of the sacral promontory.', '沿兩側總髂動脈與靜脈分布的淋巴結，另有幾個在主動脈分叉下方、薦骨岬前面。'),
    course: b('They receive the external and internal iliac nodes and drain to the lateral aortic nodes.', '接收外髂與內髂淋巴結，注入側主動脈淋巴結。'),
    fn: b('The meeting point of the lymph from the lower limb and the pelvis before it goes up beside the aorta.', '下肢與骨盆的淋巴在此會合，再沿主動脈旁上行。'),
    links: ['External iliac nodes', 'Internal iliac nodes', 'Lateral aortic nodes', 'Left common iliac artery', 'Right common iliac artery'],
  }),
  node('External iliac nodes', '外髂淋巴結', {
    loc: b('A chain of nodes along the external iliac vessels at the pelvic brim, including small nodes beside the inferior epigastric and deep circumflex iliac vessels.', '沿骨盆緣外髂血管排列的一串淋巴結，包括下腹壁與旋髂深血管旁的小淋巴結。'),
    course: b('They receive the superficial and deep inguinal nodes and send lymph to the common iliac nodes.', '接收淺、深腹股溝淋巴結，送往總髂淋巴結。'),
    fn: b('Drain the lower limb (through the inguinal nodes), the deep lower abdominal wall and part of the bladder, prostate, uterine cervix and upper vagina.', '引流下肢（經腹股溝淋巴結）、下腹壁深層，以及部分的膀胱、前列腺、子宮頸與陰道上段。'),
    links: ['Superficial inguinal nodes', 'Common iliac nodes', 'Left external iliac artery', 'Right external iliac artery'],
  }),
  node('Internal iliac nodes', '內髂淋巴結', {
    loc: b('Nodes along the internal iliac vessels and their branches on the side wall of the pelvis, with the sacral nodes in front of the sacrum.', '沿骨盆側壁內髂血管及其分支分布的淋巴結，連同薦骨前面的薦淋巴結。'),
    course: b('They receive the lymph of the pelvic organs and send it to the common iliac nodes.', '接收骨盆器官的淋巴，送往總髂淋巴結。'),
    fn: b('Drain the pelvic organs (lower rectum, bladder, prostate, cervix and upper vagina), the deep perineum, the gluteal region and the back of the thigh.', '引流骨盆器官（直腸下段、膀胱、前列腺、子宮頸與陰道上段）、會陰深部、臀部與大腿後側。'),
    links: ['Common iliac nodes', 'Left internal iliac artery', 'Right internal iliac artery'],
  }),
  node('Superficial inguinal nodes', '淺腹股溝淋巴結', {
    loc: b('About ten nodes in the superficial fascia of the upper thigh: a horizontal group just below the inguinal ligament and a vertical group along the end of the great saphenous vein.', '大腿上部淺筋膜內約十個淋巴結：一群橫排在腹股溝韌帶下方，一群沿大隱靜脈末段縱向排列。'),
    course: b('Their efferent vessels pass through the saphenous opening to the deep inguinal nodes and on to the external iliac nodes.', '輸出管穿過隱靜脈裂孔到深腹股溝淋巴結，再到外髂淋巴結。'),
    fn: b('Drain the skin and superficial tissue of the lower limb, the abdominal wall below the umbilicus, the buttock, the perineum, the external genitalia (but not the testis) and the anal canal below the pectinate line.', '引流下肢的皮膚與淺層組織、臍以下的腹壁、臀部、會陰、外生殖器（不包括睪丸）與齒狀線以下的肛管。'),
    note: b('They are the nodes that can be felt in the groin; an enlarged node here points to a source in this drainage area.', '是在鼠蹊部摸得到的淋巴結；這裡腫大時，要在它的引流範圍找病灶。'),
    links: ['External iliac nodes'],
  }),
  node('Axillary nodes', '腋淋巴結', {
    loc: b('About 20–30 nodes in the fat of the axilla, in five groups: pectoral (anterior) along the lateral thoracic vessels, lateral along the axillary vein, subscapular (posterior), central in the middle of the axilla and apical at its top, below the clavicle.', '腋窩脂肪內約二十到三十個淋巴結，分成五群：沿外胸血管的胸肌群（前群）、沿腋靜脈的外側群、肩胛下群（後群）、腋窩中央的中央群，以及鎖骨下方腋窩頂端的尖群。'),
    course: b('Lymph passes from the pectoral, lateral and subscapular groups to the central and then the apical nodes; the apical nodes form the subclavian trunk, which ends at the junction of the internal jugular and subclavian veins (or in the thoracic duct on the left).', '淋巴由胸肌群、外側群與肩胛下群流到中央群，再到尖群；尖群的輸出管匯成鎖骨下幹，注入內頸靜脈與鎖骨下靜脈的交會處（左側也可注入胸管）。'),
    fn: b('Drain the upper limb, most of the breast and the skin and superficial tissue of the trunk wall above the umbilicus, front and back; the superficial lymph of the abdominal wall above the umbilicus reaches the pectoral group.', '引流上肢、乳房的大部分，以及臍以上前後軀幹壁的皮膚與淺層組織；臍以上腹壁的淺層淋巴到達胸肌群。'),
    note: b('The umbilicus is roughly the watershed of the superficial lymph of the abdominal wall: above it to the axillary nodes, below it to the superficial inguinal nodes. Axillary nodes are examined in breast cancer staging.', '臍部大致是腹壁淺層淋巴的分水嶺：臍以上流到腋淋巴結，臍以下流到淺腹股溝淋巴結。乳癌分期時要檢查腋淋巴結。'),
    links: ['Superficial inguinal nodes', 'Parasternal nodes'],
  }),
  node('Parasternal nodes', '胸骨旁淋巴結', {
    loc: b('A chain of small nodes along the internal thoracic artery and veins, at the front ends of the upper intercostal spaces, just beside the sternum and behind the costal cartilages.', '沿胸廓內動靜脈排列的一串小淋巴結，位在上位肋間隙前端、胸骨兩旁、肋軟骨後方。'),
    course: b('Their efferent vessels join the bronchomediastinal trunk of each side, or open directly into the great veins at the root of the neck.', '輸出管匯入各側的支氣管縱膈幹，或直接注入頸根部的大靜脈。'),
    fn: b('Drain the medial part of the breast, the front of the chest wall and the deep tissue of the anterior abdominal wall above the umbilicus (following the superior epigastric vessels up behind rectus abdominis), as well as part of the upper surface of the liver through the diaphragm.', '引流乳房內側部、前胸壁，以及臍以上前腹壁的深層組織（沿上腹壁血管在腹直肌後方向上），並經橫膈引流肝上面的一部分。'),
    note: b('Because the deep lymph of the upper abdominal wall runs with the superior epigastric vessels, disease of the upper abdominal wall or the medial breast can spread to these nodes inside the chest.', '上腹壁深層淋巴沿上腹壁血管上行，所以上腹壁或乳房內側的病變可以擴散到胸腔內的這群淋巴結。'),
    links: ['Axillary nodes'],
  }),

  // ---- context: vessels and vertebrae
  context('Abdominal aorta', '腹主動脈', 'arteries', '#b03a2e', b('The aorta enters the abdomen through the aortic hiatus at T12 and divides at L4 into the two common iliac arteries.', '主動脈在第十二胸椎經主動脈裂孔進入腹部，在第四腰椎分為左右總髂動脈。'),
    b('The cisterna chyli lies behind and to the right of it, the left lumbar trunk crosses behind it, and the aortic nodes surround it.', '乳糜池在它的右後方，左腰幹由它後方越過，主動脈各群淋巴結環繞在它周圍。')),
  context('Celiac trunk', '腹腔動脈幹', 'arteries', '#c0392b', b('The first unpaired branch of the abdominal aorta, at T12.', '腹主動脈第一條不成對分支，在第十二胸椎高度。'),
    b('The coeliac nodes lie around it.', '腹腔淋巴結圍繞在它周圍。')),
  context('Superior mesenteric artery', '上腸繫膜動脈', 'arteries', '#c0392b', b('The artery of the midgut, leaving the aorta at L1.', '中腸的動脈，在第一腰椎高度由主動脈發出。'),
    b('The superior mesenteric nodes lie at its root and the intestinal trunk starts close by.', '上腸繫膜淋巴結在它的根部，腸幹在附近起始。')),
  context('Inferior mesenteric artery', '下腸繫膜動脈', 'arteries', '#c0392b', b('The artery of the hindgut, leaving the aorta at L3.', '後腸的動脈，在第三腰椎高度由主動脈發出。'),
    b('The inferior mesenteric nodes lie round its origin.', '下腸繫膜淋巴結圍繞在它的起點。')),
  ...(['Left', 'Right'] as const).flatMap(s => {
    const zh = s === 'Left' ? '左' : '右', side = s === 'Left' ? 'left' as const : 'right' as const;
    return [
      context(`${s} common iliac artery`, `${zh}總髂動脈`, 'arteries', '#c0392b', b('From the aortic bifurcation at L4 to its division in front of the sacroiliac joint.', '由第四腰椎的主動脈分叉到薦髂關節前方再分支。'),
        b('The common iliac nodes lie along it.', '總髂淋巴結沿它排列。'), {side}),
      context(`${s} external iliac artery`, `${zh}外髂動脈`, 'arteries', '#c0392b', b('Runs along the pelvic brim to the inguinal ligament, where it becomes the femoral artery.', '沿骨盆緣走到腹股溝韌帶，之後改稱股動脈。'),
        b('The external iliac nodes lie along it.', '外髂淋巴結沿它排列。'), {side}),
      context(`${s} internal iliac artery`, `${zh}內髂動脈`, 'arteries', '#c0392b', b('Descends into the pelvis and branches to the pelvic organs, the perineum and the buttock.', '下降進入骨盆，分支到骨盆器官、會陰與臀部。'),
        b('The internal iliac nodes lie along it and its branches.', '內髂淋巴結沿它及其分支排列。'), {side}),
    ];
  }),
  context('Inferior vena cava', '下腔靜脈', 'veins', '#2e6fb0', b('Formed at L5 by the two common iliac veins; it runs up on the right of the aorta to the diaphragm.', '在第五腰椎由左右總髂靜脈匯成，於主動脈右側上行到橫膈。'),
    b('The right lumbar trunk runs behind it, and right lateral aortic nodes lie beside and behind it.', '右腰幹走在它後方，右側主動脈淋巴結位在它的旁邊與後方。')),
  context('Left renal vein', '左腎靜脈', 'veins', '#2e6fb0', b('Crosses in front of the aorta, just below the superior mesenteric artery, to reach the inferior vena cava.', '在上腸繫膜動脈下方越過主動脈前面，注入下腔靜脈。'),
    b('A landmark for the upper end of the para-aortic node dissection; the cisterna chyli lies above and behind it.', '是主動脈旁淋巴結清除上界的標誌；乳糜池在它的上後方。')),
  ...([['Twelfth thoracic vertebra', '第十二胸椎', 'The last thoracic vertebra; the aortic hiatus and the start of the thoracic duct are in front of it.', '最後一個胸椎；主動脈裂孔與胸管起始處在它前方。'],
    ['First lumbar vertebra', '第一腰椎', 'The cisterna chyli usually lies in front of the first and second lumbar vertebrae.', '乳糜池通常位在第一、第二腰椎前方。'],
    ['Second lumbar vertebra', '第二腰椎', 'The lumbar trunks usually reach the cisterna chyli at this level.', '腰幹通常在這個高度注入乳糜池。'],
    ['Third lumbar vertebra', '第三腰椎', 'The inferior mesenteric artery and its nodes lie in front of this level.', '下腸繫膜動脈及其淋巴結位在這個高度的前方。'],
    ['Fourth lumbar vertebra', '第四腰椎', 'The aorta divides into the common iliac arteries in front of it.', '主動脈在它前方分為左右總髂動脈。'],
    ['Fifth lumbar vertebra', '第五腰椎', 'The inferior vena cava begins in front of it; the common iliac nodes lie nearby.', '下腔靜脈在它前方起始；總髂淋巴結在附近。']] as const)
    .map(([en, zh, loc, locZh]) => context(en, zh, 'bone', '#e8dcc0', b(loc, locZh), b('The lumbar trunks and the lateral aortic nodes lie on the sides of the vertebral bodies.', '腰幹與側主動脈淋巴結位在椎體兩側。'), {opacity: .6})),
];

export const ABDOMINAL_LYMPH: OrganDef = {
  id: 'abdominal-lymph', zh: '腹部淋巴', en: 'Abdominal lymphatics', manifest: 'models/organ/abdominal-lymph/abdominal-lymph.json', groups, parts, coreGroups: ['trunks'],
  glassGroups: ['arteries', 'veins'], glassLabel: {en: 'See-through vessels', zh: '血管透明'},
  presets: [
    {id: 'trunks', en: 'Lymph trunks', zh: '淋巴幹', show: ['trunks', 'nodes'], ghost: ['arteries', 'veins', 'bone']},
    {id: 'vessels', en: 'With vessels', zh: '加上血管', show: ['trunks', 'nodes', 'arteries', 'veins'], glass: true},
    {id: 'overview', en: 'Overview', zh: '全部', show: ['trunks', 'nodes', 'arteries', 'veins', 'bone'], glass: true},
  ],
  peelNote: '由前而後：主動脈及其分支、下腔靜脈與左腎靜脈 → 淋巴幹、乳糜池與胸管 → 下胸椎與腰椎。淋巴結群只有資訊卡。',
  scope: ['乳糜池、胸管起始段、腸幹與左右腰幹都是示意圓管，依一般解剖描述的走向畫在主動脈、下腔靜脈、橫膈腳與腰椎之間的空隙，並貼合空隙的形狀。本模型第一腰椎前方被腎動脈占滿，所以乳糜池畫在第二腰椎前方，胸管在腎動脈高度走在下腔靜脈與主動脈之間。實際的淋巴幹很細、常成雙或呈叢狀，高低因人而異。',
    '各群淋巴結（主動脈前、腹腔、上腸繫膜、下腸繫膜、側主動脈、側腰、腰、主動脈旁、總髂、外髂、內髂、淺腹股溝，以及引流上腹壁的腋與胸骨旁淋巴結）只有資訊卡，沒有模型。主動脈及其分支、下腔靜脈、左腎靜脈與椎骨是圖譜既有的模型，只作定位參考。模型來源與授權見圖譜首頁的 Source & credits。'],
};
