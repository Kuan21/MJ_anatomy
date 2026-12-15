import type {OrganCard, OrganDef, OrganGroupDef, OrganPartDef} from '../organ-types';

/**
 * Abdominal wall layers mode. Meshes come from scripts/organ-atlas/abdominal-wall.mjs: skin, muscles and bones from the atlas and its supplement; the superficial fascia (with Camper's
 * fascia marked on it), Scarpa's fascia, the deep fascia, the fascia lata, Colles' fascia and the psoas minor are schematic solids built in the space between the skin and the muscles.
 * The tendinous intersections are zones on the front of each rectus abdominis and the semilunar line is a line on each external oblique.
 * Card text is written for this site from public anatomical descriptions.
 */
const groups: OrganGroupDef[] = [
  {id: 'skin', en: 'Skin', zh: '皮膚', layer: 1, on: true},
  {id: 'superficial', en: 'Superficial fascia', zh: '淺筋膜', layer: 2, on: true},
  {id: 'deep', en: 'Deep fascia and fascia lata', zh: '深筋膜與闊筋膜', layer: 3, on: true},
  {id: 'muscles', en: 'Muscles of the front wall', zh: '腹前壁的肌肉', layer: 4, on: true},
  {id: 'posterior', en: 'Muscles of the posterior wall', zh: '腹後壁的肌肉', layer: 5, on: true},
  {id: 'thigh', en: 'Thigh and buttock (context)', zh: '大腿與臀部（定位用）', layer: 5, on: true},
  {id: 'bone', en: 'Skeleton (context)', zh: '骨骼（定位用）', layer: 6, on: true},
];

const SKIN = '#e9d3c4', SUP = '#f2d98a', CAMPER = '#f0b860', SCARPA = '#8fb0e0', COLLES = '#4fb0a8', DEEP = '#c3cbe2', LATA = '#aeb6d4', MUSCLE = '#b9574a', APO = '#e6dcc4',
  MARK = '#2c3f8f', BAND = '#f2e6b0', POST = '#a85a50', MINOR = '#d9443a', BONE = '#ddd5c4', THIGH = '#b88078';
const b = (en: string, zh: string) => ({en, zh});
type Extra = Partial<OrganPartDef>;
const part = (key: string, en: string, zh: string, group: string, color: string, card: OrganCard, extra: Extra = {}): OrganPartDef => ({key, en, zh, group, color, card, quizSystem: 'viscera', ...extra});
const SIDES = [['Right', '右', 'right'], ['Left', '左', 'left']] as const;
const paired = (f: (side: 'Right' | 'Left', zh: '右' | '左', q: 'right' | 'left') => OrganPartDef) => SIDES.flatMap(([s, z, q]) => [f(s, z, q)]);

const parts: OrganPartDef[] = [
  part('Skin', 'Skin', '皮膚', 'skin', SKIN, {
    loc: b('The skin of the trunk and upper thighs, shown for orientation. Hide it (or peel the first layer) to see the layers under it.', '軀幹與大腿上部的皮膚，作為定位。隱藏皮膚（或剝去第一層）即可看到下面的各層。'),
    rel: b('Directly under it lies the superficial fascia; the umbilicus marks the level where the superficial fascia divides into its fatty and membranous layers.', '皮膚正下方是淺筋膜；臍的高度是淺筋膜分成脂肪層與膜性層的分界。'),
    nerve: b('The anterior and lateral cutaneous branches of the lower thoracic nerves (T7–T11), the subcostal nerve (T12) and the iliohypogastric and ilioinguinal nerves (L1) in a band-like pattern; the skin at the umbilicus is supplied by T10.', '下位胸神經（T7–T11）的前皮支與外側皮支、肋下神經（T12），以及髂腹下神經與髂腹股溝神經（L1），呈帶狀分布；臍部皮膚由 T10 支配。'),
  }, {opacity: .95, quiz: false}),

  // ---- superficial fascia
  part('Superficial fascia of abdomen', 'Superficial fascia of abdomen', '淺筋膜', 'superficial', SUP, {
    loc: b('The layer of fat and loose connective tissue between the skin and the deep fascia over the whole front and sides of the abdomen. Above the umbilicus it is a single fatty layer; below the umbilicus it has a fatty outer part (Camper\'s fascia, the deeper-coloured lower part here) and a membranous inner part (Scarpa\'s fascia).', '位於皮膚與深筋膜之間、遍布整個腹前壁與側壁的脂肪與疏鬆結締組織。臍以上只有單一脂肪層；臍以下分成外側的脂肪層（坎伯氏筋膜，這裡顏色較深的下段）與內側的膜性層（斯卡帕氏筋膜）。'),
    course: b('It is continuous with the superficial fascia of the chest, back and thigh. Its layers pass on into the penis and scrotum and into the perineum.', '與胸部、背部與大腿的淺筋膜相連；各層向下延續到陰莖、陰囊與會陰。'),
    contents: b('The superficial epigastric, superficial circumflex iliac and superficial external pudendal vessels, the cutaneous branches of the lower thoracic nerves (T7–T11), the subcostal nerve and the iliohypogastric and ilio-inguinal nerves, and superficial lymph vessels.', '腹壁淺血管、旋髂淺血管與陰部外淺血管，下位胸神經（T7–T11）、肋下神經與髂腹下神經、髂腹股溝神經的皮支，以及淺層淋巴管。'),
    note: b('Its thickness depends almost entirely on the amount of fat. In this model the space between the skin and the muscles is narrow, so the layers are drawn thin.', '厚度幾乎完全取決於脂肪量。本模型皮膚與肌肉之間的空間很窄，所以各層畫得較薄。'),
    links: ["Camper's fascia", "Scarpa's fascia"],
  }, {schematic: true, opacity: .9}),
  part("Camper's fascia", "Camper's fascia", '淺層脂肪層（坎伯氏筋膜）', 'superficial', CAMPER, {
    loc: b('The fatty outer layer of the superficial fascia below the umbilicus, directly under the skin (marked on the superficial fascia).', '臍以下淺筋膜外側的脂肪層，緊貼在皮膚下方（標示在淺筋膜上）。'),
    course: b('Above, it is continuous with the single fatty layer of the upper abdomen; below, it continues over the inguinal ligament into the superficial fascia of the thigh. In the penis and scrotum it loses its fat and, together with the membranous layer, becomes the thin dartos layer.', '向上與上腹部的單一脂肪層相連；向下越過腹股溝韌帶延續為大腿的淺筋膜。在陰莖與陰囊失去脂肪，和膜性層一起成為薄的肉膜層。'),
    contents: b('The superficial epigastric and superficial circumflex iliac vessels run in it.', '腹壁淺血管與旋髂淺血管走在其中。'),
    note: b('Most of the fat of the lower abdominal wall is in this layer.', '下腹壁的脂肪大多在這一層。'),
    links: ['Superficial fascia of abdomen', "Scarpa's fascia"],
  }, {schematic: true, mark: {host: 'Superficial fascia of abdomen', channel: 'zone', values: [2]}}),
  part("Scarpa's fascia", "Scarpa's fascia", '深層膜性層（斯卡帕氏筋膜）', 'superficial', SCARPA, {
    loc: b('The membranous inner layer of the superficial fascia below the umbilicus, between the fatty layer and the deep fascia over the external oblique.', '臍以下淺筋膜內側的膜性層，位於脂肪層與覆蓋腹外斜肌的深筋膜之間。'),
    course: b('In the midline it is attached to the linea alba and the pubic symphysis. Below, it crosses the inguinal ligament and fuses with the fascia lata a finger\'s breadth below the ligament. Medially it is not attached to the pubis: it passes on over the penis and scrotum (as their superficial membranous layer) into the perineum, where it becomes Colles\' fascia. The parts over the penis and scrotum are not modelled.', '在中線附著於白線與恥骨聯合。向下越過腹股溝韌帶，在韌帶下方約一指寬處與闊筋膜癒合。內側不附著於恥骨，而是越過陰莖與陰囊（成為它們的淺層膜）進入會陰，延續為淺會陰筋膜。陰莖與陰囊部分沒有模型。'),
    rel: b('Between it and the deep fascia is a thin layer of fat; the space deep to it is closed below by its fusion with the fascia lata and behind by its attachment in the perineum.', '它與深筋膜之間有一薄層脂肪；它深面的空間，下方因與闊筋膜癒合而封閉，後方因附著於會陰而封閉。'),
    note: b('Because of these attachments, urine escaping from a ruptured spongy urethra spreads into the scrotum, penis and up the front of the abdominal wall deep to this layer, but not into the thigh. It holds stitches well when an incision is closed.', '由於這些附著，海綿體部尿道破裂時尿液會在此層深面擴散到陰囊、陰莖並沿腹前壁上行，但不會進入大腿。縫合切口時此層可承受縫線。'),
    links: ["Camper's fascia", "Colles' fascia", 'Right fascia lata'],
  }, {schematic: true}),
  part("Colles' fascia", "Colles' fascia", '淺會陰筋膜（科利斯氏筋膜）', 'superficial', COLLES, {
    loc: b('The membranous layer of the superficial fascia of the urogenital triangle of the perineum, drawn as a sheet between the two ischiopubic rami. The penis, scrotum and the muscles of the superficial perineal pouch are not modelled in this mode.', '會陰泌尿生殖三角淺筋膜的膜性層，這裡畫成兩側坐骨恥骨支之間的一片膜。本模式沒有陰莖、陰囊與會陰淺隙的肌肉模型。'),
    course: b('Attached on each side to the ischiopubic ramus and behind to the posterior border of the perineal membrane (along the line between the ischial tuberosities). In front it is continuous with the dartos of the scrotum, the superficial fascia of the penis and Scarpa\'s fascia of the abdominal wall.', '兩側附著於坐骨恥骨支，後方附著於會陰膜的後緣（約在兩側坐骨粗隆的連線上）。前方與陰囊肉膜、陰莖淺筋膜及腹壁的斯卡帕氏筋膜相連。'),
    rel: b('It is the floor (superficial boundary) of the superficial perineal pouch; the perineal membrane is the roof. The pouch holds the root of the penis (or clitoris), the bulbospongiosus, ischiocavernosus and superficial transverse perineal muscles.', '構成會陰淺隙的下界（淺面）；會陰膜是上界。會陰淺隙內有陰莖（或陰蒂）的根部、球海綿體肌、坐骨海綿體肌與會陰淺橫肌。'),
    note: b('Its attachments explain why urine from a ruptured bulbar urethra fills the superficial perineal pouch and scrotum but does not pass back into the anal triangle or down into the thighs.', '它的附著方式說明了尿道球部破裂時，尿液會充滿會陰淺隙與陰囊，卻不會向後進入肛門三角，也不會下到大腿。'),
    links: ["Scarpa's fascia"],
  }, {schematic: true}),

  // ---- deep fascia and fascia lata
  part('Deep fascia of abdomen', 'Deep fascia of abdomen', '深筋膜', 'deep', DEEP, {
    loc: b('The thin investing layer of the front and sides of the abdominal wall, lying directly on the external oblique and its aponeurosis.', '腹前壁與側壁上薄的包覆層，直接貼在腹外斜肌與其腱膜上。'),
    course: b('Continuous above and behind with the deep fascia of the chest and back; attached below to the inguinal ligament and the iliac crest. At the superficial inguinal ring it is carried down on the spermatic cord.', '向上、向後與胸部及背部的深筋膜相連；下方附著於腹股溝韌帶與髂脊。在淺腹股溝環處隨精索向下延伸。'),
    note: b('Over the abdomen it is so thin that it can hardly be separated from the surface of the muscle; it lets the wall stretch, unlike the strong fascia lata of the thigh.', '在腹部它非常薄，很難與肌肉表面分開；它使腹壁可以伸展，與大腿堅韌的闊筋膜不同。'),
    links: ['Right external oblique', "Scarpa's fascia"],
  }, {schematic: true, opacity: .92}),
  ...paired((s, z, side) => part(`${s} fascia lata`, `${s} fascia lata`, `${z}闊筋膜`, 'deep', LATA, {
    loc: b('The deep fascia of the thigh: a strong sleeve enclosing the muscles of the thigh and hip, shown here from its upper attachments down to the middle of the thigh.', '大腿的深筋膜：包住大腿與髖部肌肉的堅韌套筒，這裡只顯示由上方附著處到大腿中段。'),
    course: b('Above, it is attached in front to the inguinal ligament, medially to the body of the pubis, the ischiopubic ramus and the ischial tuberosity, behind (as the gluteal fascia over the gluteus maximus) to the sacrotuberous ligament, sacrum and coccyx, and laterally to the iliac crest. Below, it reaches the bones round the knee.', '上方附著：前方於腹股溝韌帶；內側於恥骨體、坐骨恥骨支與坐骨粗隆；後方（以覆蓋臀大肌的臀筋膜）於薦粗隆韌帶、薦骨與尾骨；外側於髂脊。下方延伸到膝周圍的骨骼。'),
    rel: b('On the lateral side it is thickened into the iliotibial tract, which receives the tensor fasciae latae and part of the gluteus maximus. Just below and lateral to the pubic tubercle it has an opening, the saphenous opening, through which the great saphenous vein joins the femoral vein. Scarpa\'s fascia fuses with it a finger\'s breadth below the inguinal ligament.', '外側增厚成髂脛束，接受闊筋膜張肌與部分臀大肌的止點。在恥骨粗隆的下外側有一開口，即隱靜脈裂孔，大隱靜脈由此注入股靜脈。斯卡帕氏筋膜在腹股溝韌帶下方一指寬處與它癒合。'),
    fn: b('Holds the thigh muscles together, so that their contraction helps return venous blood; the iliotibial tract steadies the hip and knee when standing.', '把大腿肌肉束緊，使肌肉收縮時有助於靜脈血回流；髂脛束在站立時穩定髖與膝。'),
    links: ["Scarpa's fascia"],
  }, {schematic: true, side, opacity: .9})),

  // ---- muscles of the front wall, with the tendinous intersections and the semilunar lines
  ...paired((s, z, side) => part(`${s} external oblique`, `${s} external oblique`, `${z}腹外斜肌`, 'muscles', MUSCLE, {
    loc: b('The outermost of the three flat muscles of the abdominal wall; its fibres run downwards and forwards. Its aponeurosis covers the front of the rectus abdominis.', '腹壁三層扁肌中最外層，肌纖維向前下方走；其腱膜覆蓋在腹直肌前面。'),
    course: b('Origin: outer surfaces of the lower eight ribs. Insertion: front half of the iliac crest, and through its aponeurosis the linea alba, pubic crest and pubic tubercle; its lower edge is the inguinal ligament.', '起點：下八對肋骨的外面。止點：髂脊前半，並經腱膜止於白線、恥骨嵴與恥骨粗隆；腱膜下緣即腹股溝韌帶。'),
    nerve: b('Lower intercostal nerves (T7–T11) and the subcostal nerve (T12).', '下位肋間神經（T7–T11）與肋下神經（T12）。'),
    fn: b('Compresses the abdomen; bends the trunk forwards and turns it to the opposite side.', '壓縮腹腔；使軀幹前屈並轉向對側。'),
  }, {side, opacity: .95})),
  ...paired((s, z, side) => part(`${s} semilunar line`, `${s} semilunar line`, `${z}半月線`, 'muscles', MARK, {
    loc: b('The curved line along the lateral border of the rectus abdominis, where the aponeurosis of the internal oblique splits to enclose the muscle (drawn on the surface of the external oblique, whose aponeurosis lies in front of it).', '沿腹直肌外側緣的一條弧線，是腹內斜肌腱膜分成兩層包住腹直肌之處（畫在腹外斜肌表面上，因為腹外斜肌腱膜就在它前方）。'),
    course: b('From the costal margin at the tip of the ninth costal cartilage down to the pubic tubercle, convex laterally.', '由第九肋軟骨尖端的肋緣處向下到恥骨粗隆，向外側凸出。'),
    note: b('In lean, muscular people it shows as a shallow curved groove. The right line crosses the costal margin over the fundus of the gallbladder. A Spigelian hernia passes through the aponeurosis along this line, usually near the arcuate line.', '在瘦而肌肉發達的人可見一條淺的弧形溝。右側半月線與肋緣交會處約是膽囊底的體表位置。半月線疝（斯皮格氏疝）沿此線穿過腱膜，通常在弓狀線附近。'),
    links: [`${s} rectus abdominis`, `${s} external oblique`],
  }, {side, mark: {host: `${s} external oblique`, channel: 'line', values: [1]}})),
  ...paired((s, z, side) => part(`${s} rectus abdominis`, `${s} rectus abdominis`, `${z}腹直肌`, 'muscles', '#c46a5a', {
    loc: b('A long strap muscle on each side of the midline, enclosed in the rectus sheath, from the lower ribs to the pubis.', '中線兩側的長帶狀肌，包在腹直肌鞘內，由下位肋骨延伸到恥骨。'),
    course: b('Origin: pubic crest and pubic symphysis. Insertion: fifth to seventh costal cartilages and the xiphoid process.', '起點：恥骨嵴與恥骨聯合。止點：第五至第七肋軟骨與劍突。'),
    nerve: b('Lower six thoracic ventral rami (T7–T12), entering at its lateral border.', '下六對胸神經前支（T7–T12），由外側緣進入。'),
    fn: b('Bends the trunk forwards and compresses the abdomen; steadies the pelvis when walking.', '使軀幹前屈並壓縮腹腔；行走時穩定骨盆。'),
    links: [`${s} tendinous intersections`, `${s} semilunar line`, 'Linea alba'],
  }, {side})),
  ...paired((s, z, side) => part(`${s} tendinous intersections`, `${s} tendinous intersections`, `${z}腱劃`, 'muscles', BAND, {
    loc: b('Transverse fibrous bands across the front of the rectus abdominis, usually three: at the level of the tip of the xiphoid process, at the umbilicus, and midway between (marked on the muscle). A fourth one sometimes lies below the umbilicus.', '橫過腹直肌前面的纖維帶，通常有三條：約在劍突尖端高度、臍的高度，以及兩者中間（標示在肌肉上）。有時臍下方還有第四條。'),
    course: b('Each runs across the muscle in a zigzag line and usually does not go through its whole thickness. They are firmly attached to the front layer of the rectus sheath but not to the back layer.', '每條都以鋸齒狀橫過肌肉，通常不貫穿整個肌肉厚度。它們與腹直肌鞘前層緊密相連，與後層則不相連。'),
    note: b('They divide the muscle into segments, which gives the "six-pack" outline in a lean, muscular person, and they reflect the segmental origin of the muscle. Because they tie the muscle to the front of the sheath, bleeding in front of the muscle stays within one segment.', '把腹直肌分成數節，在瘦而肌肉發達的人形成俗稱的「六塊肌」外形，也反映了腹直肌由體節發育而來。因為腱劃把肌肉固定在鞘的前層，肌肉前方的出血會局限在一節之內。'),
    links: [`${s} rectus abdominis`],
  }, {side, mark: {host: `${s} rectus abdominis`, channel: 'zone', values: [1, 2, 3]}})),
  ...paired((s, z, side) => part(`${s} internal oblique`, `${s} internal oblique`, `${z}腹內斜肌`, 'muscles', '#a9554a', {
    loc: b('The middle of the three flat muscles, under the external oblique; its fibres fan upwards and forwards.', '三層扁肌的中層，位於腹外斜肌深面；肌纖維向前上方呈扇形散開。'),
    course: b('Origin: thoracolumbar fascia, front two thirds of the iliac crest and the lateral part of the inguinal ligament. Insertion: lower three or four ribs, the linea alba (through its aponeurosis, which splits round the rectus abdominis above the arcuate line) and, with the transversus, the pubic crest and pecten pubis.', '起點：胸腰筋膜、髂脊前三分之二與腹股溝韌帶外側部。止點：下三或四對肋骨、白線（經其腱膜，在弓狀線以上分兩層包住腹直肌），並與腹橫肌一起止於恥骨嵴與恥骨梳。'),
    nerve: b('Lower thoracic ventral rami (T7–T12) and the first lumbar nerve (iliohypogastric and ilio-inguinal nerves).', '下位胸神經前支（T7–T12）與第一腰神經（髂腹下神經、髂腹股溝神經）。'),
    fn: b('Compresses the abdomen; bends the trunk and turns it to the same side.', '壓縮腹腔；使軀幹屈曲並轉向同側。'),
  }, {side})),
  ...paired((s, z, side) => part(`${s} transversus abdominis`, `${s} transversus abdominis`, `${z}腹橫肌`, 'muscles', '#9a4e46', {
    loc: b('The innermost of the three flat muscles; its fibres run horizontally round the abdomen.', '三層扁肌的最內層；肌纖維水平環繞腹部。'),
    course: b('Origin: inner surfaces of the lower six costal cartilages, thoracolumbar fascia, iliac crest and the lateral part of the inguinal ligament. Insertion: linea alba through its aponeurosis, pubic crest and pecten pubis.', '起點：下六對肋軟骨內面、胸腰筋膜、髂脊與腹股溝韌帶外側部。止點：經腱膜止於白線、恥骨嵴與恥骨梳。'),
    nerve: b('Lower thoracic ventral rami (T7–T12) and the first lumbar nerve.', '下位胸神經前支（T7–T12）與第一腰神經。'),
    fn: b('Compresses the abdomen, for example in forced breathing out, coughing and straining.', '壓縮腹腔，例如用力呼氣、咳嗽與用力解便時。'),
  }, {side})),
  ...paired((s, z, side) => part(`${s} pyramidalis`, `${s} pyramidalis`, `${z}錐狀肌`, 'muscles', '#b8604e', {
    loc: b('A small triangular muscle in front of the lower end of the rectus abdominis, inside the rectus sheath; it is absent in some people.', '位於腹直肌下端前方、在腹直肌鞘內的小三角形肌肉；有些人沒有。'),
    course: b('Origin: front of the pubis and the pubic symphysis. Insertion: the linea alba, about halfway to the umbilicus.', '起點：恥骨前面與恥骨聯合。止點：白線，約在到臍距離的一半處。'),
    nerve: b('Subcostal nerve (T12).', '肋下神經（T12）。'),
    fn: b('Tenses the linea alba in the lower midline.', '拉緊下腹正中的白線。'),
  }, {side})),
  part('Linea alba', 'Linea alba', '白線', 'muscles', APO, {
    loc: b('The fibrous band in the midline of the front abdominal wall, between the two recti, from the xiphoid process to the pubic symphysis.', '腹前壁中線上、兩側腹直肌之間的纖維帶，由劍突延伸到恥骨聯合。'),
    course: b('Formed where the aponeuroses of the three flat muscles of the two sides interlace. It is wider above the umbilicus and narrow below it; the umbilical ring lies in it.', '由兩側三層扁肌的腱膜交織而成。臍以上較寬，臍以下很窄；臍環就在白線上。'),
    note: b('Being nearly free of vessels, it is used for midline incisions.', '幾乎沒有血管，常作為正中切口的位置。'),
  }),

  // ---- posterior wall
  ...paired((s, z, side) => part(`${s} psoas major`, `${s} psoas major`, `${z}腰大肌`, 'posterior', POST, {
    loc: b('A long, thick muscle beside the lumbar vertebrae, passing down along the pelvic brim and under the inguinal ligament to the thigh.', '腰椎兩旁長而粗的肌肉，沿骨盆緣向下、經腹股溝韌帶深面到大腿。'),
    course: b('Origin: bodies, discs and transverse processes of T12–L5. Insertion: lesser trochanter of the femur (with the iliacus).', '起點：T12–L5 的椎體、椎間盤與橫突。止點：股骨小轉子（與髂肌一起）。'),
    nerve: b('Ventral rami of L1–L3.', 'L1–L3 腹側支。'),
    fn: b('Flexes the hip; with the iliacus it is the main flexor of the thigh.', '屈髖；與髂肌合為大腿的主要屈肌。'),
    links: [`${s} psoas minor`],
  }, {side, opacity: .9})),
  ...paired((s, z, side) => part(`${s} psoas minor`, `${s} psoas minor`, `${z}腰小肌`, 'posterior', MINOR, {
    loc: b('A small muscle lying on the front of the psoas major: a short fleshy belly above and a long, flat tendon below. It is present in only about half of people.', '貼在腰大肌前面的小肌肉：上方是短的肌腹，下方是長而扁的肌腱。只有約一半的人有這條肌肉。'),
    course: b('Origin: the sides of the bodies of T12 and L1 and the disc between them. Insertion: by its long tendon to the iliopubic eminence and the pecten pubis, and into the iliac fascia.', '起點：T12 與 L1 椎體側面及兩者之間的椎間盤。止點：以長肌腱止於髂恥隆起與恥骨梳，並附著於髂筋膜。'),
    nerve: b('Ventral ramus of L1.', 'L1 腹側支。'),
    fn: b('A weak flexor of the lumbar spine; it tightens the iliac fascia.', '輕微屈曲腰椎；拉緊髂筋膜。'),
    note: b('Drawn here as a schematic belly and tendon on the front of the psoas major of the model.', '這裡依一般描述，在模型腰大肌的前面畫成示意的肌腹與肌腱。'),
    links: [`${s} psoas major`],
  }, {side, schematic: true})),
  ...paired((s, z, side) => part(`${s} quadratus lumborum`, `${s} quadratus lumborum`, `${z}腰方肌`, 'posterior', '#9b6a5e', {
    loc: b('A flat, four-sided muscle of the posterior abdominal wall, lateral to the psoas major, between the twelfth rib and the iliac crest.', '腹後壁扁平的四邊形肌肉，位於腰大肌外側、第十二肋骨與髂脊之間。'),
    course: b('Origin: iliac crest and iliolumbar ligament. Insertion: twelfth rib and the transverse processes of L1–L4.', '起點：髂脊與髂腰韌帶。止點：第十二肋骨與 L1–L4 橫突。'),
    nerve: b('Ventral rami of T12 and L1–L4.', 'T12 與 L1–L4 腹側支。'),
    fn: b('Bends the trunk to its own side; fixes the twelfth rib in breathing.', '使軀幹向同側側屈；呼吸時固定第十二肋骨。'),
  }, {side})),
  ...paired((s, z, side) => part(`${s} iliacus`, `${s} iliacus`, `${z}髂肌`, 'posterior', '#a0645a', {
    loc: b('A fan-shaped muscle filling the iliac fossa, joining the psoas major below.', '填滿髂窩的扇形肌肉，向下與腰大肌會合。'),
    course: b('Origin: iliac fossa. Insertion: lesser trochanter of the femur with the psoas major tendon.', '起點：髂窩。止點：與腰大肌腱一起止於股骨小轉子。'),
    nerve: b('Femoral nerve (L2–L4).', '股神經（L2–L4）。'),
    fn: b('Flexes the hip together with the psoas major.', '與腰大肌一起屈髖。'),
  }, {side})),

  // ---- context
  ...paired((s, z, side) => part(`${s} thigh and gluteal muscles`, `${s} thigh and gluteal muscles`, `${z}大腿與臀部肌肉`, 'thigh', THIGH, {
    loc: b('The muscles of the upper thigh and buttock (sartorius, tensor fasciae latae, quadriceps, adductors, gracilis, pectineus and the gluteal muscles, with the iliotibial tract), shown under the fascia lata for orientation.', '大腿上部與臀部的肌肉（縫匠肌、闊筋膜張肌、股四頭肌、內收肌群、股薄肌、恥骨肌與臀肌，以及髂脛束），顯示在闊筋膜深面作為定位。'),
    rel: b('The fascia lata wraps all of them like a stocking; it is thickened on the lateral side as the iliotibial tract, into which the tensor fasciae latae and part of the gluteus maximus insert.', '闊筋膜像長襪一樣包住這些肌肉；外側增厚為髂脛束，闊筋膜張肌與部分臀大肌止於其上。'),
    nerve: b('Front of the thigh: femoral nerve; adductors: obturator nerve; buttock: superior and inferior gluteal nerves.', '大腿前群：股神經；內收肌群：閉孔神經；臀部：上臀神經與下臀神經。'),
  }, {side, opacity: .85, quiz: false})),
  part('Skeleton', 'Skeleton', '骨骼', 'bone', BONE, {
    loc: b('The lower ribs, xiphoid process, lumbar vertebrae, sacrum, hip bones and femurs, shown for orientation.', '下位肋骨、劍突、腰椎、薦骨、髖骨與股骨，作為定位。'),
    rel: b('The bony frame of the abdominal wall: the costal margin and xiphoid process above, the iliac crests, anterior superior iliac spines, pubic tubercles and pubic symphysis below, and the lumbar vertebrae behind.', '腹壁的骨性框架：上為肋緣與劍突；下為髂脊、髂前上棘、恥骨粗隆與恥骨聯合；後為腰椎。'),
    note: b('The inguinal ligament runs from the anterior superior iliac spine to the pubic tubercle; the membranous layer of the superficial fascia is attached to the fascia lata just below it.', '腹股溝韌帶由髂前上棘延伸到恥骨粗隆；淺筋膜的膜性層在其稍下方附著於闊筋膜。'),
  }, {quiz: false}),
];

export const ABDOMINAL_WALL: OrganDef = {
  id: 'abdominal-wall', zh: '腹前壁層次', en: 'Abdominal wall layers', manifest: 'models/organ/abdominal-wall/abdominal-wall.json',
  groups, parts, coreGroups: ['superficial', 'deep'], zonesDefault: true, glassGroups: ['skin', 'superficial', 'deep'], glassLabel: {en: 'See-through layers', zh: '各層半透明'},
  presets: [
    {id: 'all', en: 'All', zh: '全部', show: ['skin', 'superficial', 'deep', 'muscles', 'posterior', 'thigh', 'bone'], zones: true},
    {id: 'superficial', en: 'Superficial fascia', zh: '淺筋膜', show: ['superficial', 'deep', 'bone'], ghost: ['skin'], zones: true},
    {id: 'deep', en: 'Deep fascia', zh: '深筋膜', show: ['deep', 'bone'], ghost: ['skin'], zones: false},
    {id: 'muscles', en: 'Muscles and markings', zh: '肌肉與標示', show: ['muscles', 'bone'], zones: true},
    {id: 'posterior', en: 'Posterior wall', zh: '腹後壁', show: ['posterior', 'bone'], zones: false},
  ],
  peelNote: '由淺而深：皮膚 → 淺筋膜（臍以下分成外側的脂肪層與內側的膜性層，並延續為會陰的淺會陰筋膜）→ 深筋膜與大腿的闊筋膜 → 腹前壁的肌肉（腱劃與半月線標示在肌肉上）→ 腹後壁的肌肉與大腿、臀部肌肉 → 骨骼。',
  scope: [
    '皮膚、腹外斜肌、白線、腰大肌、髂肌、大腿與臀部肌肉與骨骼取自圖譜；腹內斜肌、腹橫肌、腹直肌、錐狀肌與腰方肌取自同一來源的補充模型。',
    '淺筋膜、斯卡帕氏筋膜、深筋膜、闊筋膜、淺會陰筋膜與腰小肌，是依一般解剖描述、在模型皮膚與肌肉之間的空間生成的示意模型，有厚度但形狀為示意。本模型皮膚與肌肉之間的空間很窄，所以各層畫得很薄；有幾處肌肉幾乎貼到皮膚，筋膜在那裡被推到皮膚的厚度之內。',
    '坎伯氏筋膜是標示在淺筋膜臍以下部分的區域；腱劃是標示在腹直肌前面的三條帶；半月線是畫在腹外斜肌表面、沿腹直肌外側緣的一條線。陰莖、陰囊、會陰淺隙的肌肉與腹直肌鞘在本模式沒有模型；闊筋膜只畫到大腿中段。',
  ],
};
