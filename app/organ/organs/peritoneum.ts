import type {OrganCard, OrganDef, OrganGroupDef, OrganPartDef} from '../organ-types';

/**
 * Peritoneum detail mode. Meshes come from scripts/organ-atlas/peritoneum.mjs: the organs and vessels are copied from the stomach, liver and intestine packages and from the atlas
 * as context; the mesentery and transverse mesocolon are atlas meshes; the greater and lesser omentum, the free edge of the lesser omentum, the sigmoid mesocolon, the umbilical
 * ligaments and folds, the omental foramen and the rectovesical pouch are schematic. Card text is written for this site from public anatomical descriptions.
 */
const groups: OrganGroupDef[] = [
  {id: 'organs', en: 'Organs (context)', zh: '器官（定位用）', layer: 7, on: true},
  {id: 'omenta', en: 'Omenta and their ligaments', zh: '網膜與網膜韌帶', layer: 6, on: true},
  {id: 'mesenteries', en: 'Mesenteries', zh: '腸繫膜', layer: 5, on: true},
  {id: 'wall', en: 'Umbilical folds and ligaments', zh: '臍襞與臍韌帶', layer: 4, on: true},
  {id: 'spaces', en: 'Recesses and omental foramen', zh: '陷凹與網膜孔', layer: 3, on: true},
  {id: 'bodies', en: 'Peritoneal cavity and its parts (shown when selected)', zh: '腹膜腔與各部（選取時顯示）', layer: 3, on: false, showSelected: true},
  {id: 'vessels', en: 'Vessels and ducts (context)', zh: '血管與膽管（定位用）', layer: 1, on: false},
  {id: 'cardonly', en: 'Other peritoneal terms (card only)', zh: '其他腹膜名詞（只有資訊卡）', layer: -1, on: true},
];

const PERI = '#e8d9a8', FOLD = '#d6a85c', LIG = '#c9c4b0', SPACE = '#5ec4d8', ART = '#c4413a', VEIN = '#3f66b0', PORTAL = '#5b4fb0', DUCT = '#4f9a5a';
const b = (en: string, zh: string) => ({en, zh});
type Extra = Partial<OrganPartDef>;
const part = (key: string, en: string, zh: string, group: string, color: string, card: OrganCard, extra: Extra = {}): OrganPartDef => ({key, en, zh, group, color, card, quizSystem: 'viscera', ...extra});
const ctx = (key: string, en: string, zh: string, color: string, card: OrganCard, extra: Extra = {}) => part(key, en, zh, 'organs', color, card, {opacity: .3, quiz: false, ...extra});
const vessel = (key: string, en: string, zh: string, color: string, card: OrganCard) => part(key, en, zh, 'vessels', color, card, {opacity: .5, quiz: false});
const note = (key: string, en: string, zh: string, card: OrganCard) => part(key, en, zh, 'cardonly', PERI, card, {cardOnly: true});
const zone = (host: string, v: number) => ({host, channel: 'zone' as const, values: [v]});
const line = (host: string, ...v: number[]) => ({host, channel: 'line' as const, values: v});

const parts: OrganPartDef[] = [
  // ---- omenta
  part('Greater omentum', 'Greater omentum', '大網膜', 'omenta', PERI, {
    loc: b('A large apron of peritoneum that hangs from the greater curvature of the stomach and the first part of the duodenum in front of the transverse colon and the coils of small intestine.', '由胃大彎與十二指腸第一部垂下的大片腹膜，像圍裙一樣蓋在橫結腸與小腸前方。'),
    course: b('It is a fold of four layers: the two layers that leave the stomach run down, turn back up and reach the transverse colon, where they blend with the transverse mesocolon. Its left part continues to the spleen (gastrosplenic ligament) and to the colon (gastrocolic ligament).', '由四層腹膜構成：離開胃的兩層向下走，再折返向上到橫結腸，與橫結腸繫膜相連。左側部分延續為胃脾韌帶，連到結腸的部分稱為胃結腸韌帶。'),
    contents: b('The right and left gastro-omental vessels near the stomach, fat and lymph nodes.', '靠近胃的一段有左、右胃網膜動靜脈，另有脂肪與淋巴結。'),
    fn: b('Stores fat and moves towards inflamed organs, where it sticks and helps wall off infection.', '儲存脂肪；會移向發炎的器官並與之黏連，協助把感染局限。'),
  }, {schematic: true, opacity: .55}),
  part('Lesser omentum', 'Lesser omentum', '小網膜', 'omenta', PERI, {
    loc: b('A double layer of peritoneum between the lesser curvature of the stomach and the first part of the duodenum below and the liver above.', '位在胃小彎與十二指腸第一部（下方）和肝（上方）之間的雙層腹膜。'),
    course: b('On the liver it attaches along the fissure for the ligamentum venosum and round the porta hepatis. It has two parts: the hepatogastric ligament on the left and the hepatoduodenal ligament on the right, which ends in a free edge.', '在肝上附著於靜脈韌帶裂與肝門周圍。分兩部分：左側的肝胃韌帶與右側的肝十二指腸韌帶，後者的右緣是游離緣。'),
    rel: b('Behind it lies the lesser sac (omental bursa); the omental foramen opens behind its free edge.', '後方是網膜囊；網膜孔開口在它游離緣的後方。'),
    contents: b('Near the lesser curvature, the left and right gastric vessels; in the free edge, the portal vein, hepatic artery proper and bile duct.', '靠近胃小彎有左、右胃動靜脈；游離緣內有肝門靜脈、肝固有動脈與總膽管。'),
  }, {schematic: true, opacity: .6}),
  part('Hepatogastric ligament', 'Hepatogastric ligament', '肝胃韌帶', 'omenta', '#d9c27a', {
    loc: b('The left, thinner part of the lesser omentum, from the lesser curvature of the stomach to the fissure for the ligamentum venosum of the liver.', '小網膜左側較薄的部分，由胃小彎連到肝的靜脈韌帶裂。'),
    contents: b('The left and right gastric arteries and veins along the lesser curvature, and branches of the vagal trunks.', '沿胃小彎有左、右胃動靜脈，以及迷走神經幹的分支。'),
    rel: b('The lesser sac lies behind it, so the stomach can be reached through it in surgery of the lesser sac.', '後方是網膜囊，手術時可經由它進入網膜囊。'),
  }, {mark: zone('Lesser omentum', 1), schematic: true}),
  part('Hepatoduodenal ligament', 'Hepatoduodenal ligament', '肝十二指腸韌帶', 'omenta', '#c9a85a', {
    loc: b('The right, thicker part of the lesser omentum, from the first part of the duodenum up to the porta hepatis; its right border is free.', '小網膜右側較厚的部分，由十二指腸第一部向上到肝門；右緣游離。'),
    contents: b('In its free edge: the bile duct in front and to the right, the hepatic artery proper in front and to the left, and the portal vein behind them, with nerves and lymph vessels.', '游離緣內：總膽管在右前方、肝固有動脈在左前方、肝門靜脈在兩者後方，另有神經與淋巴管。'),
    rel: b('The omental foramen lies just behind its free edge; squeezing the free edge between finger and thumb compresses the hepatic artery and portal vein (used to control bleeding from the liver).', '網膜孔就在游離緣後方；以手指捏住游離緣可壓迫肝動脈與肝門靜脈，用於控制肝出血。'),
  }, {mark: zone('Lesser omentum', 2), schematic: true}),
  part('Free edge of lesser omentum', 'Free edge of lesser omentum', '小網膜游離緣', 'omenta', '#b08a48', {
    loc: b('The rounded right border of the hepatoduodenal ligament, drawn here as a sleeve round the structures it holds, from the duodenum to the porta hepatis.', '肝十二指腸韌帶圓鈍的右緣，這裡畫成包住其內容物的套管，由十二指腸到肝門。'),
    contents: b('The portal triad: portal vein, hepatic artery proper and bile duct (switch on the vessels group to see them inside).', '肝門三聯：肝門靜脈、肝固有動脈與總膽管（打開血管分組可看到內部）。'),
    rel: b('It forms the front wall of the omental foramen.', '構成網膜孔的前壁。'),
  }, {schematic: true, opacity: .35, quiz: false}),

  // ---- mesenteries
  part('Splenocolic ligament', 'Splenocolic ligament', '脾結腸韌帶', 'omenta', LIG, {
    loc: b('A short fold of peritoneum from the lower pole of the spleen to the left colic (splenic) flexure, where the two lie almost in contact.', '由脾下極連到左大腸彎（脾彎）的一段短腹膜皺襞，兩者在此幾乎相貼。'),
    rel: b('It is continuous with the left end of the greater omentum and with the phrenicocolic ligament, which supports the lower pole of the spleen from below.', '與大網膜左端及橫膈結腸韌帶相連；橫膈結腸韌帶由下方托住脾下極。'),
    note: b('Traction on the colon during an operation on the left colic flexure can tear the capsule of the spleen through this ligament.', '手術牽拉左大腸彎時，可能經由這條韌帶撕裂脾被膜。'),
  }, {schematic: true}),
  part('Mesentery', 'Mesentery', '小腸繫膜', 'mesenteries', PERI, {
    loc: b('The fan-shaped double fold of peritoneum that suspends the jejunum and ileum from the posterior abdominal wall.', '把空腸與迴腸懸掛在後腹壁上、呈扇形的雙層腹膜皺襞。'),
    contents: b('The jejunal and ileal vessels with their arcades and vasa recta, lymph nodes, nerves and fat.', '空腸與迴腸的血管（含動脈弓與直小動脈）、淋巴結、神經與脂肪。'),
    rel: b('Its root is only about 15 cm long, while the border on the intestine is about 6 m.', '根部只有約 15 公分長，連小腸的一緣卻長約 6 公尺。'),
  }, {opacity: .45}),
  part('Root of mesentery', 'Root of mesentery', '腸繫膜根部', 'mesenteries', '#b39ddb', {
    loc: b('The attachment of the mesentery to the posterior abdominal wall, running obliquely from the duodenojejunal flexure (left of L2) to the right sacroiliac joint. Marked here along the back border of the mesentery.', '小腸繫膜附著在後腹壁的部分，由十二指腸空腸彎曲（第二腰椎左側）斜向右下到右薦髂關節。這裡沿繫膜後緣標示。'),
    rel: b('It crosses the inferior part of the duodenum, the aorta, inferior vena cava, right ureter and right psoas major.', '越過十二指腸下部、主動脈、下腔靜脈、右輸尿管與右腰大肌。'),
    contents: b('The superior mesenteric vessels enter the mesentery here.', '上腸繫膜動靜脈由此進入小腸繫膜。'),
  }, {mark: line('Mesentery', 1), schematic: true, term: true}),
  part('Transverse mesocolon', 'Transverse mesocolon', '橫結腸繫膜', 'mesenteries', PERI, {
    loc: b('The fold of peritoneum that suspends the transverse colon from the front of the pancreas.', '把橫結腸懸掛在胰臟前方的腹膜皺襞。'),
    contents: b('The middle colic vessels, lymph nodes and nerves.', '中結腸動靜脈、淋巴結與神經。'),
    rel: b('It divides the peritoneal cavity into the supracolic and infracolic compartments; the greater omentum is fused to its front.', '把腹膜腔分成結腸上區與結腸下區；大網膜與它的前面相連。'),
  }, {opacity: .45}),
  part('Sigmoid mesocolon', 'Sigmoid mesocolon', '乙狀結腸繫膜', 'mesenteries', PERI, {
    loc: b('The fold of peritoneum that attaches the sigmoid colon to the pelvic wall; its root is shaped like an inverted V.', '把乙狀結腸連到骨盆壁的腹膜皺襞；根部呈倒 V 字形。'),
    course: b('The apex of the root lies over the division of the left common iliac artery; one limb runs down and to the left along the external iliac vessels, the other down to the midline in front of the third sacral vertebra.', '根部頂點位在左總髂動脈分叉處上方；一腳沿外髂血管向左下，另一腳向下到第三薦椎前方的中線。'),
    contents: b('The sigmoid and superior rectal vessels; the left ureter runs behind the apex of the root.', '乙狀結腸血管與上直腸血管；左輸尿管在根部頂點後方經過。'),
    note: b('Its length lets the sigmoid colon move freely, which also allows it to twist (sigmoid volvulus).', '繫膜長，使乙狀結腸活動度大，也因此可能扭轉（乙狀結腸扭結）。'),
  }, {schematic: true, opacity: .6}),

  // ---- umbilical folds and ligaments
  part('Median umbilical ligament', 'Median umbilical ligament', '正中臍韌帶', 'wall', LIG, {
    loc: b('A fibrous cord in the midline from the apex of the bladder up to the umbilicus, behind the anterior abdominal wall.', '在腹前壁後方的中線上，由膀胱頂連到臍的纖維索。'),
    course: b('It is the remnant of the urachus, the canal that joined the bladder to the allantois in the fetus.', '是臍尿管的遺跡；胎兒時期臍尿管連接膀胱與尿囊。'),
    rel: b('The median umbilical fold is the peritoneum raised over it.', '覆蓋其上的腹膜隆起即正中臍襞。'),
  }, {schematic: true}),
  part('Medial umbilical ligament', 'Medial umbilical ligament', '內側臍韌帶', 'wall', LIG, {
    loc: b('A cord on each side, from the internal iliac artery along the side of the bladder and up the back of the anterior abdominal wall to the umbilicus.', '左右各一，由內髂動脈沿膀胱側面，再沿腹前壁後面上行到臍的纖維索。'),
    course: b('It is the obliterated distal part of the umbilical artery; the part near its origin stays open and gives the superior vesical arteries.', '是臍動脈遠段閉鎖後的遺跡；靠近起點的一段仍通暢，發出上膀胱動脈。'),
    rel: b('The medial umbilical fold is the peritoneum raised over it.', '覆蓋其上的腹膜隆起即內側臍襞。'),
  }, {schematic: true}),
  part('Median umbilical fold', 'Median umbilical fold', '正中臍襞', 'wall', FOLD, {
    loc: b('A ridge of peritoneum on the back of the anterior abdominal wall in the midline, from the apex of the bladder to the umbilicus.', '腹前壁後面中線上的腹膜隆起，由膀胱頂到臍。'),
    contents: b('The median umbilical ligament (remnant of the urachus).', '正中臍韌帶（臍尿管遺跡）。'),
    rel: b('With the medial and lateral folds it divides the lower anterior wall into the supravesical and the medial and lateral inguinal fossae.', '與內側、外側臍襞把下腹前壁後面分成膀胱上窩、腹股溝內側窩與外側窩。'),
  }, {schematic: true, opacity: .55}),
  part('Medial umbilical fold', 'Medial umbilical fold', '內側臍襞', 'wall', FOLD, {
    loc: b('A ridge of peritoneum on each side of the median fold, running up and medially to the umbilicus.', '正中臍襞兩側的腹膜隆起，向內上走到臍。'),
    contents: b('The medial umbilical ligament (obliterated umbilical artery).', '內側臍韌帶（閉鎖的臍動脈）。'),
    rel: b('Between it and the lateral fold lies the medial inguinal fossa (the site of a direct inguinal hernia).', '與外側臍襞之間是腹股溝內側窩（直接腹股溝疝的位置）。'),
  }, {schematic: true, opacity: .55}),
  part('Lateral umbilical fold', 'Lateral umbilical fold', '外側臍襞', 'wall', FOLD, {
    loc: b('A ridge of peritoneum on each side, from near the deep inguinal ring up to the arcuate line.', '左右各一的腹膜隆起，由深腹股溝環附近上行到弓狀線。'),
    contents: b('The inferior epigastric artery and veins.', '下腹壁動脈與靜脈。'),
    rel: b('Lateral to it lies the lateral inguinal fossa with the deep inguinal ring (the way of an indirect inguinal hernia).', '外側是腹股溝外側窩，內有深腹股溝環（間接腹股溝疝的路徑）。'),
  }, {schematic: true, opacity: .55}),
  part('Parietal peritoneum (anterior wall)', 'Parietal peritoneum of anterior abdominal wall', '腹前壁的壁層腹膜', 'wall', '#efe8d8', {
    loc: b('The peritoneum lining the back of the anterior abdominal wall below the umbilicus, drawn as a faint sheet from which the folds rise.', '襯在臍以下腹前壁後面的腹膜，這裡畫成淡色薄片，臍襞由此隆起。'),
    rel: b('Between it and the muscles lie the transversalis fascia and extraperitoneal fat, in which the umbilical ligaments and inferior epigastric vessels run.', '它與腹壁肌肉之間有腹橫筋膜與腹膜外脂肪，臍韌帶與下腹壁血管走在其中。'),
    nerve: b('Parietal peritoneum is supplied by the nerves of the overlying wall, so its pain is sharp and well localised.', '壁層腹膜由所覆蓋腹壁的神經支配，疼痛尖銳且定位清楚。'),
  }, {schematic: true, opacity: .2, quiz: false}),

  // ---- recesses and foramen
  part('Omental foramen', 'Omental foramen', '網膜孔', 'spaces', SPACE, {
    loc: b('The opening between the greater sac and the lesser sac (omental bursa), behind the free edge of the lesser omentum. A special space: drawn as a translucent body in the opening.', '大腹膜腔與網膜囊之間的開口，位於小網膜游離緣後方。屬於特殊空間：這裡在開口處畫成半透明立體。'),
    rel: b('Front: the free edge of the hepatoduodenal ligament (portal vein, hepatic artery proper, bile duct). Back: the inferior vena cava. Above: the caudate process of the liver. Below: the first part of the duodenum.', '前壁：肝十二指腸韌帶游離緣（肝門靜脈、肝固有動脈、總膽管）；後壁：下腔靜脈；上壁：肝尾狀突；下壁：十二指腸第一部。'),
    fn: b('The only natural way into the lesser sac; a finger passed into it lies behind the portal triad.', '進入網膜囊唯一的天然通道；手指伸入時位於肝門三聯後方。'),
  }, {schematic: true, opacity: .5}),
  part('Paraduodenal fossa', 'Paraduodenal fossa', '十二指腸旁窩', 'spaces', SPACE, {
    loc: b('A small pocket of the peritoneal cavity just left of the duodenojejunal flexure, on the posterior abdominal wall over the left psoas major; present in only some people. A special space: drawn as a translucent body.',
      '位在十二指腸空腸彎曲左側、後腹壁左腰大肌前方的腹膜腔小凹陷，只有部分人有。屬於特殊空間：這裡畫成半透明立體。'),
    rel: b('Its front wall is the paraduodenal fold, whose free right edge holds the inferior mesenteric vein (and often the ascending branch of the left colic artery); it opens to the right, towards the flexure.',
      '前壁是十二指腸旁襞，皺襞右側的游離緣內有下腸繫膜靜脈（常伴有左結腸動脈升支）；開口朝右，向著十二指腸空腸彎曲。'),
    note: b('A loop of small intestine can slip into it and be trapped (left paraduodenal hernia); the inferior mesenteric vein in its edge must be kept in mind when the neck is opened.',
      '小腸可能滑入其中而被卡住（左十二指腸旁疝氣）；手術擴大開口時要注意游離緣內的下腸繫膜靜脈。'),
  }, {schematic: true, opacity: .5}),
  part('Paraduodenal fold', 'Paraduodenal fold', '十二指腸旁襞', 'spaces', FOLD, {
    loc: b('A crescent fold of peritoneum just left of the duodenojejunal flexure, raised by the inferior mesenteric vein.', '十二指腸空腸彎曲左側的半月形腹膜皺襞，由下腸繫膜靜脈撐起。'),
    course: b('Its free right edge runs up over the inferior mesenteric vein; from there it arches to the left in front of the paraduodenal fossa and blends with the parietal peritoneum of the posterior wall.',
      '右側游離緣沿下腸繫膜靜脈向上；由此向左彎過十二指腸旁窩前方，與後腹壁的壁層腹膜相連。'),
    contents: b('The inferior mesenteric vein, often with the ascending branch of the left colic artery.', '下腸繫膜靜脈，常伴有左結腸動脈升支。'),
  }, {schematic: true}),
  part('Rectovesical pouch', 'Rectovesical pouch', '直腸膀胱陷凹', 'spaces', SPACE, {
    loc: b('In the male, the recess of the peritoneal cavity between the back of the bladder and the front of the rectum. A special space: drawn as a translucent body filling the recess.', '男性腹膜腔在膀胱後面與直腸前面之間的陷凹。屬於特殊空間：這裡畫成填滿陷凹的半透明立體。'),
    rel: b('Its floor lies at about the level of the upper ends of the seminal vesicles, about 7–8 cm above the anus.', '底部約在精囊上端的高度，距肛門約 7 至 8 公分。'),
    note: b('It is the lowest part of the peritoneal cavity in the upright male, so fluid, pus or blood collects here; it can be felt through the front wall of the rectum.', '是男性直立時腹膜腔的最低處，液體、膿或血會積聚於此；可經直腸前壁觸診。'),
  }, {schematic: true, opacity: .5}),
  part('Rectouterine pouch', 'Rectouterine pouch', '子宮直腸陷凹', 'cardonly', SPACE, {
    loc: b('In the female, the deep recess of the peritoneal cavity between the uterus and the rectum. Its 3D marking is in the female pelvis of the main atlas.', '女性腹膜腔在子宮與直腸之間的深陷凹。立體標示在主圖譜的女性骨盆。'),
    rel: b('Its floor lies over the posterior fornix of the vagina.', '底部位在陰道後穹窿上方。'),
    note: b('The lowest part of the female peritoneal cavity: fluid collects here and can be reached through the posterior fornix.', '女性腹膜腔的最低處，積液聚集於此，可經陰道後穹窿穿刺。'),
  }, {cardOnly: true}),
  part('Vesicouterine pouch', 'Vesicouterine pouch', '膀胱子宮陷凹', 'cardonly', SPACE, {
    loc: b('In the female, the shallow recess of the peritoneal cavity between the bladder and the uterus. Its 3D marking is in the female pelvis of the main atlas.', '女性腹膜腔在膀胱與子宮之間的淺陷凹。立體標示在主圖譜的女性骨盆。'),
    rel: b('It is shallow because the uterus normally leans forward over the bladder.', '因子宮通常前傾覆於膀胱上，所以較淺。'),
    note: b('Its depth changes with the filling of the bladder.', '深度隨膀胱充盈程度改變。'),
  }, {cardOnly: true}),

  // ---- terms with no separate model (card only)
  part('Peritoneum', 'Peritoneum', '腹膜', 'cardonly', '#e8d9a8', {
    loc: b('The serous membrane of the abdomen and pelvis: one continuous sheet that lines the walls and covers many of the organs.', '腹部與骨盆的漿膜：一整片連續的膜，襯在腹壁內面並包覆許多器官。'),
    rel: b('Its two parts are the parietal peritoneum on the walls and the visceral peritoneum on the organs; the potential space between them is the peritoneal cavity.', '分為貼在腹壁的壁層腹膜與包覆器官的臟層腹膜，兩者之間的潛在空間就是腹膜腔。'),
    fn: b('Lets the organs glide on one another and on the walls; its folds carry vessels and nerves to the organs.', '讓器官彼此之間及與腹壁之間能滑動；它形成的皺襞帶著血管與神經到器官。'),
  }, {members: ['Greater omentum', 'Lesser omentum', 'Mesentery', 'Transverse mesocolon', 'Sigmoid mesocolon', 'Parietal peritoneum (anterior wall)'], cardOnly: true, quiz: false}),
  part('Visceral peritoneum', 'Visceral peritoneum', '臟層腹膜', 'cardonly', '#e8d9a8', {
    loc: b('The layer of peritoneum that covers the surfaces of the organs, such as the stomach, intestine and liver.', '包覆胃、腸、肝等器官表面的一層腹膜。'),
    rel: b('It is continuous with the parietal peritoneum through the mesenteries, omenta and ligaments.', '經由腸繫膜、網膜與各韌帶，與壁層腹膜相連續。'),
    nerve: b('Its nerves are visceral (autonomic) nerves of the organ it covers, so pain from it is dull and poorly localised.', '神經來自所包覆器官的內臟（自主）神經，所以痛覺鈍、定位不清。'),
  }, {members: ['Liver', 'Stomach', 'Spleen', 'Colon', 'Jejunum', 'Ileum'], cardOnly: true, quiz: false}),
  part('Paracolic gutters', 'Paracolic gutters', '結腸旁溝', 'bodies', '#2aa8c8', {
    loc: b('Grooves of the peritoneal cavity lateral to the ascending and descending colon.', '升結腸與降結腸外側的腹膜腔溝槽。'),
    rel: b('The right gutter leads up to the hepatorenal recess; the left is closed above by the phrenicocolic ligament.', '右側溝向上通到肝腎隱窩；左側溝上方被膈結腸韌帶封住。'),
    note: b('Fluid and infection can spread along them.', '液體與感染可沿溝擴散。'),
  }, {opacity: .45, schematic: true}),
  part('Peritoneal cavity', 'Peritoneal cavity', '腹膜腔', 'bodies', '#5ec4d8', {
    loc: b('The potential space between the parietal and visceral peritoneum; it contains only a thin film of fluid, not organs.', '壁層與臟層腹膜之間的潛在空間，內含少量液體，器官並不在腔內。'),
    rel: b('It is divided into the greater sac and the lesser sac (omental bursa), which communicate through the omental foramen.', '分為大囊與小囊（網膜囊），兩者經網膜孔相通。'),
    note: b('In the male it is closed; in the female it opens to the exterior through the uterine tubes, uterus and vagina.', '男性為封閉腔；女性經輸卵管、子宮與陰道與外界相通。'),
  }, {opacity: 0.3, schematic: true}),
  part('Greater sac', 'Greater sac', '大囊', 'cardonly', '#5ec4d8', {
    loc: b('The main part of the peritoneal cavity, extending from the diaphragm down into the pelvis.', '腹膜腔的主要部分，由橫膈向下延伸到骨盆。'),
    rel: b('The transverse colon and its mesocolon divide it into supracolic and infracolic compartments.', '橫結腸與橫結腸繫膜把它分為結腸上區與結腸下區。'),
    note: b('It communicates with the lesser sac only through the omental foramen.', '只經網膜孔與小囊相通。'),
  }, {members: ['Peritoneal cavity'], cardOnly: true, quiz: false}),
  part('Lesser sac (omental bursa)', 'Lesser sac (omental bursa)', '小囊（網膜囊）', 'bodies', '#2aa8c8', {
    loc: b('The part of the peritoneal cavity behind the stomach and lesser omentum.', '位在胃與小網膜後方的腹膜腔部分。'),
    rel: b('In front: the lesser omentum and the stomach. Behind: the pancreas, left kidney and left suprarenal gland, covered by parietal peritoneum. Its only opening is the omental foramen on the right.', '前方是小網膜與胃；後方是胰臟、左腎與左腎上腺（覆有壁層腹膜）。唯一開口是右側的網膜孔。'),
    note: b('Lets the stomach move freely; fluid from an inflamed pancreas or a perforated back wall of the stomach can collect here.', '讓胃可以自由活動；胰臟發炎或胃後壁穿孔時，液體可積聚在此。'),
  }, {members: ['Stomach', 'Pancreas', 'Lesser omentum'], opacity: 0.5, schematic: true}),
  part('Retroperitoneal space', 'Retroperitoneal space', '腹膜後腔', 'bodies', '#6aa8e0', {
    loc: b('The space behind the parietal peritoneum of the posterior abdominal wall, in front of the muscles of the back wall.', '位在後腹壁壁層腹膜後方、後腹壁肌肉前方的空間。'),
    contents: b('The kidneys, suprarenal glands, ureters, abdominal aorta, inferior vena cava, most of the duodenum, the pancreas, and the ascending and descending colon.', '腎、腎上腺、輸尿管、腹主動脈、下腔靜脈、十二指腸大部分、胰臟，以及升結腸與降結腸。'),
    note: b('Organs here are covered by peritoneum only on their front surface.', '這裡的器官只有前面覆有腹膜。'),
  }, {members: ['Left kidney', 'Right kidney', 'Pancreas', 'Duodenum', 'Abdominal aorta', 'Inferior vena cava'], opacity: 0.3, schematic: true}),
  part('Preperitoneal space', 'Preperitoneal (properitoneal) space', '腹膜前腔', 'bodies', '#7ec8a0', {
    loc: b('The layer of extraperitoneal fat between the transversalis fascia and the parietal peritoneum of the anterior abdominal wall.', '腹前壁的腹橫筋膜與壁層腹膜之間，一層腹膜外脂肪所在的空間。'),
    contents: b('The inferior epigastric vessels and the median and medial umbilical ligaments run in it.', '下腹壁動靜脈以及正中、內側臍韌帶走在其中。'),
    note: b('Behind the pubis it continues into the retropubic space in front of the bladder.', '在恥骨後方延續為膀胱前方的恥骨後間隙。'),
  }, {opacity: .4, schematic: true}),
  note('Extraperitoneal fascia', 'Extraperitoneal fascia', '腹膜外筋膜', {
    loc: b('The layer of loose connective tissue and fat between the parietal peritoneum and the fascia lining the abdominal and pelvic walls.', '壁層腹膜與腹壁、骨盆壁內面筋膜之間的一層疏鬆結締組織與脂肪。'),
    rel: b('It is thick round the kidneys and in the pelvis, and thin under the diaphragm.', '在腎周圍與骨盆內較厚，在橫膈下方較薄。'),
    contents: b('Vessels and nerves that run on the walls before entering the peritoneal folds, such as the inferior epigastric vessels.', '在進入腹膜皺襞之前沿腹壁走的血管與神經，例如下腹壁動靜脈。'),
  }),
  note('Mesothelium of peritoneum', 'Mesothelium of peritoneum', '腹膜間皮', {
    loc: b('The single layer of flat cells that forms the free surface of both the parietal and visceral peritoneum.', '構成壁層與臟層腹膜游離面的單層扁平細胞。'),
    rel: b('It rests on a thin layer of connective tissue that carries the blood vessels, lymphatics and nerves of the peritoneum.', '下方是一層薄結締組織，內含腹膜的血管、淋巴管與神經。'),
    fn: b('Secretes the peritoneal fluid and keeps the surface smooth and slippery.', '分泌腹膜液，使表面保持光滑。'),
  }),
  note('Peritoneal fluid', 'Peritoneal fluid', '腹膜液', {
    loc: b('A small amount of watery fluid (normally under about 50 mL) in the peritoneal cavity.', '腹膜腔內少量的水樣液體（正常約少於 50 毫升）。'),
    contents: b('Water, electrolytes, some proteins and a few white blood cells.', '水分、電解質、少量蛋白質與少數白血球。'),
    fn: b('Lubricates the peritoneal surfaces; it is absorbed mainly under the diaphragm into the lymphatics. An abnormal increase is called ascites.', '潤滑腹膜表面；主要在橫膈下方被吸收入淋巴管。異常增加稱為腹水。'),
  }),
  note('Dorsal mesentery', 'Dorsal mesentery (dorsal mesogastrium)', '背側腸繫膜', {
    loc: b('In the embryo, the double layer of peritoneum that attaches the whole gut tube to the posterior abdominal wall.', '胚胎時期把整條消化管連到後腹壁的雙層腹膜。'),
    course: b('Its part by the stomach (the dorsal mesogastrium) grows into the greater omentum and the gastrosplenic and splenorenal ligaments; the spleen develops in it.', '靠胃的部分（背側胃繫膜）發育為大網膜，以及胃脾韌帶與脾腎韌帶；脾臟在其中發育。'),
    rel: b('Along the intestine it becomes the mesentery, transverse mesocolon and sigmoid mesocolon; elsewhere it fuses with the back wall.', '沿腸道的部分成為小腸繫膜、橫結腸繫膜與乙狀結腸繫膜；其他部分與後腹壁融合。'),
  }),
  note('Ventral mesentery', 'Ventral mesentery (ventral mesogastrium)', '腹側腸繫膜', {
    loc: b('In the embryo, the double layer of peritoneum between the stomach and first part of the duodenum and the anterior abdominal wall.', '胚胎時期在胃、十二指腸第一部與腹前壁之間的雙層腹膜。'),
    course: b('The liver grows into it and divides it in two: the part between the liver and the stomach becomes the lesser omentum, the part between the liver and the anterior wall becomes the falciform ligament.', '肝在其中生長並把它一分為二：肝與胃之間的部分成為小網膜，肝與腹前壁之間的部分成為鐮狀韌帶。'),
    rel: b('Its free lower edge holds the umbilical vein, which becomes the round ligament of the liver.', '下方游離緣內有臍靜脈，日後成為肝圓韌帶。'),
  }),
  note('Phrenicosplenic ligament', 'Phrenicosplenic ligament', '橫膈脾韌帶', {
    loc: b('A small fold of peritoneum from the diaphragm to the upper part of the spleen.', '由橫膈連到脾上部的一小片腹膜皺襞。'),
    rel: b('It lies above the splenorenal ligament and helps hold the spleen in the left upper abdomen.', '位在脾腎韌帶上方，協助把脾臟固定在左上腹。'),
    note: b('It is a part of the dorsal mesogastrium, like the gastrosplenic and splenorenal ligaments.', '與胃脾韌帶、脾腎韌帶一樣，源自背側胃繫膜。'),
  }),

  // ---- context organs
  ctx('Left kidney', 'Left kidney', '左腎', '#a35a4a', {
    loc: b('Behind the peritoneum on the left side of the upper posterior abdominal wall, about T12 to L3; shown here only to place the retroperitoneal space.', '位在後上腹壁左側的腹膜後方，約第十二胸椎到第三腰椎；這裡只用來標出腹膜後腔的位置。'),
    rel: b('The pancreas, the splenic flexure and the descending colon lie in front of it.', '胰臟、結腸脾曲與降結腸在它的前方。'),
    note: b('Only its front surface is covered by peritoneum.', '只有前面覆有腹膜。'),
  }, {opacity: .45}),
  ctx('Right kidney', 'Right kidney', '右腎', '#a35a4a', {
    loc: b('Behind the peritoneum on the right side of the upper posterior abdominal wall, a little lower than the left kidney; shown here only to place the retroperitoneal space.', '位在後上腹壁右側的腹膜後方，位置比左腎稍低；這裡只用來標出腹膜後腔的位置。'),
    rel: b('The right lobe of the liver, the duodenum and the right colic flexure lie in front of it; the hepatorenal recess lies between it and the liver.', '肝右葉、十二指腸與結腸右曲在它的前方；它與肝之間是肝腎隱窩。'),
    note: b('Only its front surface is covered by peritoneum.', '只有前面覆有腹膜。'),
  }, {opacity: .45}),
  ctx('Liver', 'Liver', '肝臟', '#9c4f3c', {
    loc: b('In the right upper abdomen under the diaphragm; shown faint so the lesser omentum and omental foramen beneath it can be seen.', '位在右上腹、橫膈下方；這裡淡化顯示，以便看到下方的小網膜與網膜孔。'),
    rel: b('The lesser omentum attaches to its visceral surface along the fissure for the ligamentum venosum and round the porta hepatis.', '小網膜附著在它臟面的靜脈韌帶裂與肝門周圍。'),
    note: b('Its own detail mode shows its lobes, surfaces and ligaments.', '肝的詳細模式可看到肝葉、各面與韌帶。'),
  }),
  ctx('Stomach', 'Stomach', '胃', '#e0a0a0', {
    loc: b('In the left upper abdomen; the lesser omentum leaves its lesser curvature and the greater omentum its greater curvature.', '位在左上腹；小網膜由胃小彎、大網膜由胃大彎發出。'),
    rel: b('Behind it lies the lesser sac, which separates it from the pancreas.', '後方是網膜囊，把胃與胰隔開。'),
    note: b('Its own detail mode shows its parts and curvatures.', '胃的詳細模式可看到各部與大小彎。'),
  }),
  ctx('Duodenum', 'Duodenum', '十二指腸', '#e8b090', {
    loc: b('The C-shaped first part of the small intestine round the head of the pancreas; only its first part has the omenta attached.', '環繞胰頭的 C 形小腸起始段；只有第一部有網膜附著。'),
    rel: b('Its first part forms the lower border of the omental foramen.', '第一部構成網膜孔的下壁。'),
    note: b('Its parts are shown in the duodenum, pancreas and spleen detail mode.', '各部見十二指腸、胰、脾詳細模式。'),
  }),
  ctx('Spleen', 'Spleen', '脾', '#8a4a8a', {
    loc: b('In the left upper abdomen behind the stomach; the left end of the greater omentum (gastrosplenic ligament) reaches its hilum.', '位在左上腹胃的後方；大網膜左端（胃脾韌帶）連到脾門。'),
    rel: b('The splenorenal ligament joins it to the posterior wall in front of the left kidney.', '脾腎韌帶把它連到左腎前方的後腹壁。'),
    note: b('Shown faint for orientation.', '淡化顯示，作為定位。'),
  }),
  ctx('Pancreas', 'Pancreas', '胰臟', '#e0c080', {
    loc: b('Behind the stomach across the posterior abdominal wall; the transverse mesocolon is attached along its front.', '在胃後方橫過後腹壁；橫結腸繫膜沿其前面附著。'),
    rel: b('The lesser sac lies in front of it.', '前方是網膜囊。'),
    note: b('Shown faint for orientation.', '淡化顯示，作為定位。'),
  }),
  ctx('Colon', 'Colon', '結腸', '#c8a878', {
    loc: b('The large intestine framing the small intestine; the transverse and sigmoid parts hang on their own mesocolons.', '圍繞小腸的大腸；橫結腸與乙狀結腸各由自己的繫膜懸掛。'),
    rel: b('The greater omentum hangs in front of the transverse colon and joins it.', '大網膜垂在橫結腸前方並與它相連。'),
    note: b('Its parts are shown in the small and large intestine detail mode.', '各段見小腸與大腸詳細模式。'),
  }),
  ctx('Jejunum', 'Jejunum', '空腸', '#e0b2a0', {
    loc: b('The upper part of the small intestine, mostly in the left upper part of the infracolic compartment.', '小腸的上段，大多位在結腸下區的左上部。'),
    rel: b('Suspended by the mesentery and covered in front by the greater omentum.', '由小腸繫膜懸吊，前方被大網膜覆蓋。'),
    note: b('Shown faint for orientation.', '淡化顯示，作為定位。'),
  }),
  ctx('Ileum', 'Ileum', '迴腸', '#d8a894', {
    loc: b('The lower part of the small intestine, mostly in the right lower abdomen and pelvis.', '小腸的下段，大多位在右下腹與骨盆。'),
    rel: b('Suspended by the mesentery and covered in front by the greater omentum.', '由小腸繫膜懸吊，前方被大網膜覆蓋。'),
    note: b('Shown faint for orientation.', '淡化顯示，作為定位。'),
  }),
  ctx('Rectum', 'Rectum', '直腸', '#c89878', {
    loc: b('In the pelvis in front of the sacrum; peritoneum covers only its upper parts.', '位在骨盆內薦骨前方；腹膜只覆蓋它的上段。'),
    rel: b('In the male the rectovesical pouch lies in front of it.', '男性的直腸膀胱陷凹位在它前方。'),
    note: b('Shown faint for orientation.', '淡化顯示，作為定位。'),
  }),
  ctx('Urinary bladder', 'Urinary bladder', '膀胱', '#d8c060', {
    loc: b('In the front of the pelvis behind the pubic symphysis (shown empty); peritoneum covers only its upper surface.', '位在骨盆前部、恥骨聯合後方（這裡為未充盈狀態）；腹膜只覆蓋它的上面。'),
    rel: b('The median umbilical ligament leaves its apex; the rectovesical pouch lies behind it in the male.', '正中臍韌帶由膀胱頂發出；男性的直腸膀胱陷凹在它後方。'),
    note: b('Shown faint for orientation.', '淡化顯示，作為定位。'),
  }),
  ctx('Seminal vesicles', 'Seminal vesicles', '精囊', '#b080c0', {
    loc: b('A pair of coiled glands on the back of the bladder, above the prostate.', '位於膀胱後面、前列腺上方的一對盤曲腺體。'),
    rel: b('Their upper ends mark the level of the floor of the rectovesical pouch.', '上端約為直腸膀胱陷凹底部的高度。'),
    note: b('Shown faint for orientation.', '淡化顯示，作為定位。'),
  }),
  ctx('Prostate', 'Prostate', '前列腺', '#9060a0', {
    loc: b('Below the bladder around the first part of the urethra.', '位在膀胱下方，包住尿道起始段。'),
    rel: b('It lies below the peritoneum, in front of the rectum.', '位在腹膜下方、直腸前方。'),
    note: b('Shown faint for orientation.', '淡化顯示，作為定位。'),
  }),
  ctx('Linea alba', 'Linea alba', '白線', '#f0f0f0', {
    loc: b('The tendinous band in the midline of the anterior abdominal wall from the xiphoid process to the pubic symphysis.', '腹前壁中線上，由劍突到恥骨聯合的腱性帶。'),
    rel: b('The umbilicus lies on it; the median umbilical fold runs up behind its lower part.', '臍位在白線上；正中臍襞沿它下段的後方上行。'),
    note: b('Shown as a landmark for the anterior wall.', '作為腹前壁的定位標誌。'),
  }, {opacity: .5}),

  // ---- context vessels and ducts
  vessel('Inferior vena cava', 'Inferior vena cava', '下腔靜脈', VEIN, {
    loc: b('The large vein on the right of the aorta on the posterior abdominal wall, running up behind the liver.', '後腹壁上、主動脈右側的大靜脈，向上走到肝後方。'),
    rel: b('It forms the back wall of the omental foramen.', '構成網膜孔的後壁。'),
    note: b('Only the stretch near the liver is shown.', '這裡只顯示靠近肝的一段。'),
  }),
  vessel('Hepatic portal vein', 'Hepatic portal vein', '肝門靜脈', PORTAL, {
    loc: b('Formed behind the neck of the pancreas; it runs up in the free edge of the lesser omentum to the porta hepatis.', '在胰頸後方形成，沿小網膜游離緣上行到肝門。'),
    rel: b('In the free edge it lies behind the bile duct and hepatic artery proper.', '在游離緣內位於總膽管與肝固有動脈的後方。'),
    note: b('Shown for the contents of the hepatoduodenal ligament.', '用來顯示肝十二指腸韌帶的內容物。'),
  }),
  vessel('Bile duct', 'Bile duct', '總膽管', DUCT, {
    loc: b('Runs down in the free edge of the lesser omentum, then behind the duodenum and through the pancreas to the duodenal papilla.', '沿小網膜游離緣下行，再經十二指腸後方、穿過胰臟到十二指腸乳頭。'),
    rel: b('In the free edge it lies in front and to the right.', '在游離緣內位於右前方。'),
    note: b('Shown for the contents of the hepatoduodenal ligament.', '用來顯示肝十二指腸韌帶的內容物。'),
  }),
  vessel('Hepatic artery proper', 'Hepatic artery proper', '肝固有動脈', ART, {
    loc: b('Continuation of the common hepatic artery after the gastroduodenal branch; it runs up to the porta hepatis.', '總肝動脈發出胃十二指腸動脈後的延續，向上到肝門。'),
    rel: b('In the free edge of the lesser omentum it lies in front and to the left.', '在小網膜游離緣內位於左前方。'),
    note: b('Shown for the contents of the hepatoduodenal ligament.', '用來顯示肝十二指腸韌帶的內容物。'),
  }),
  vessel('Abdominal aorta', 'Abdominal aorta', '腹主動脈', ART, {
    loc: b('The main artery on the front of the lumbar vertebrae; only a short stretch is shown.', '位在腰椎前方的主動脈；這裡只顯示一段。'),
    rel: b('The root of the mesentery crosses in front of it.', '腸繫膜根部越過它的前方。'),
    note: b('Shown as a landmark on the posterior wall.', '作為後腹壁的定位標誌。'),
  }),
  vessel('Inferior mesenteric vein', 'Inferior mesenteric vein', '下腸繫膜靜脈', VEIN, {
    loc: b('Runs up on the posterior abdominal wall left of the duodenojejunal flexure and ends behind the pancreas, usually in the splenic vein.', '沿後腹壁在十二指腸空腸彎曲左側上行，在胰臟後方終止，通常注入脾靜脈。'),
    rel: b('It raises the paraduodenal fold and lies in the free edge of the paraduodenal fossa.', '撐起十二指腸旁襞，位在十二指腸旁窩開口的游離緣。'),
    note: b('Only the stretch near the flexure is shown.', '這裡只顯示靠近十二指腸空腸彎曲的一段。'),
  }),
  vessel('Inferior epigastric arteries', 'Inferior epigastric artery', '下腹壁動脈', ART, {
    loc: b('A branch of the external iliac artery on each side that runs up on the back of the anterior abdominal wall into the rectus sheath.', '左右各一，由外髂動脈發出，沿腹前壁後面上行進入腹直肌鞘。'),
    rel: b('It raises the lateral umbilical fold and runs medial to the deep inguinal ring.', '撐起外側臍襞，走在深腹股溝環內側。'),
    note: b('Shown for the contents of the lateral umbilical fold.', '用來顯示外側臍襞的內容物。'),
  }),
  vessel('Inferior epigastric veins', 'Inferior epigastric vein', '下腹壁靜脈', VEIN, {
    loc: b('Veins that run with the inferior epigastric artery to the external iliac vein.', '伴隨下腹壁動脈，注入外髂靜脈。'),
    rel: b('They lie in the lateral umbilical fold with the artery.', '與動脈一同位在外側臍襞內。'),
    note: b('Shown for the contents of the lateral umbilical fold.', '用來顯示外側臍襞的內容物。'),
  }),
];

export const PERITONEUM: OrganDef = {
  id: 'peritoneum', zh: '腹膜', en: 'Peritoneum', manifest: 'models/organ/peritoneum/peritoneum.json',
  groups, parts, coreGroups: ['omenta', 'mesenteries', 'wall', 'spaces'], zonesDefault: true, glassGroups: ['organs'],
  presets: [
    {id: 'all', en: 'All', zh: '全部', show: ['organs', 'omenta', 'mesenteries', 'wall', 'spaces', 'cardonly'], zones: true},
    {id: 'omenta', en: 'Omenta', zh: '網膜', show: ['omenta', 'spaces'], ghost: ['organs'], zones: true},
    {id: 'mesenteries', en: 'Mesenteries', zh: '繫膜', show: ['mesenteries'], ghost: ['organs']},
    {id: 'wall', en: 'Umbilical folds', zh: '臍襞', show: ['wall', 'spaces'], ghost: ['organs']},
    {id: 'vessels', en: 'With vessels', zh: '含血管', show: ['organs', 'omenta', 'spaces', 'vessels', 'cardonly'], glass: true, zones: true},
  ],
  peelNote: '由外而內：血管與膽管 → 陷凹與網膜孔 → 臍襞與臍韌帶 → 腸繫膜 → 網膜 → 器官。',
  scope: [
    '器官與血管取自胃、肝、腸的詳細模型與圖譜，淡化顯示作為定位；小腸繫膜與橫結腸繫膜是圖譜模型。',
    '大網膜、小網膜（含肝胃韌帶、肝十二指腸韌帶與游離緣）、乙狀結腸繫膜、臍韌帶與臍襞，是依一般解剖描述、貼著周圍器官生成的示意模型，有厚度但形狀為示意。',
    '網膜孔、十二指腸旁窩與直腸膀胱陷凹是特殊空間，以半透明立體表示所在位置，邊界由周圍結構決定；十二指腸旁襞與脾結腸韌帶是示意薄片。模型為男性；女性的子宮直腸陷凹與膀胱子宮陷凹在主圖譜的女性骨盆有立體標示，這裡只有資訊卡。',
  ],
};
