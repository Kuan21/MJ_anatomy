import type {OrganCard, OrganDef, OrganGroupDef, OrganPartDef} from '../organ-types';

/**
 * Inguinal canal detail mode (right side, male). Meshes come from scripts/organ-atlas/inguinal.mjs: the muscles, inguinal ligament, hip bone, testis, epididymis, ductus deferens,
 * vessels and nerves are atlas and supplement meshes; the rings, the canal, the transversalis fascia, the conjoint tendon, the lacunar, pectineal and iliopectineal ligaments,
 * the coverings of the cord and testis, the small vessels of the cord, the inguinal triangle and the femoral ring and canal are schematic. Card text is written for this site
 * from public anatomical descriptions.
 */
const groups: OrganGroupDef[] = [
  {id: 'eo', en: 'External oblique and superficial ring', zh: '腹外斜肌與淺環', layer: 1, on: true},
  {id: 'coverings', en: 'Coverings of the cord and testis', zh: '精索與睪丸的被膜', layer: 2, on: true},
  {id: 'muscles', en: 'Internal oblique, transversus and rectus', zh: '腹內斜肌、腹橫肌與腹直肌', layer: 3, on: true},
  {id: 'canal', en: 'Inguinal canal and deep ring', zh: '腹股溝管與深環', layer: 4, on: true},
  {id: 'cord', en: 'Spermatic cord (whole)', zh: '精索（整體）', layer: 4, on: false},
  {id: 'contents', en: 'Contents of the cord, testis', zh: '精索內容物與睪丸', layer: 5, on: true},
  {id: 'posterior', en: 'Posterior wall and inguinal triangle', zh: '後壁與腹股溝三角', layer: 6, on: true},
  {id: 'ligaments', en: 'Ligaments and femoral ring', zh: '韌帶與股環', layer: 7, on: true},
  {id: 'vessels', en: 'Vessels and nerves nearby', zh: '附近的血管與神經', layer: 8, on: true},
  {id: 'bone', en: 'Hip bone (context)', zh: '髖骨（定位用）', layer: 9, on: true},
  {id: 'cardonly', en: 'Other terms (card only)', zh: '其他名詞（只有資訊卡）', layer: -1, on: true},
];

const MUSCLE = '#b9574a', APO = '#e6dcc4', LIG = '#cfc6ae', TF = '#e3cf9c', SPACE = '#5ec4d8', RING = '#3d5fb8', CRUS = '#8a7fd0', ART = '#c4413a', VEIN = '#3f66b0', NERVE = '#e0b830',
  DUCT = '#4f9a5a', TESTIS = '#e8b4b0', BONE = '#ddd5c4', ESF = '#cdbfe0', CF = '#e2a894', CREM = '#c0584a', ISF = '#a8cf8a', TV = '#f0e0a8';
const b = (en: string, zh: string) => ({en, zh});
type Extra = Partial<OrganPartDef>;
const part = (key: string, en: string, zh: string, group: string, color: string, card: OrganCard, extra: Extra = {}): OrganPartDef => ({key, en, zh, group, color, card, quizSystem: 'viscera', ...extra});
const art = (key: string, en: string, zh: string, group: string, card: OrganCard, extra: Extra = {}) => part(key, en, zh, group, ART, card, {quizSystem: 'arterial', ...extra});
const vein = (key: string, en: string, zh: string, group: string, card: OrganCard, extra: Extra = {}) => part(key, en, zh, group, VEIN, card, {quizSystem: 'venous', ...extra});
const nerve = (key: string, en: string, zh: string, group: string, card: OrganCard, extra: Extra = {}) => part(key, en, zh, group, NERVE, card, {quizSystem: 'nervous', ...extra});
const note = (key: string, en: string, zh: string, card: OrganCard) => part(key, en, zh, 'cardonly', APO, card, {cardOnly: true});
const zone = (host: string, v: number) => ({host, channel: 'zone' as const, values: [v]});

const parts: OrganPartDef[] = [
  // ---- external oblique and the superficial ring
  part('External oblique', 'External oblique', '腹外斜肌', 'eo', MUSCLE, {
    loc: b('The outermost of the three flat muscles of the side of the abdomen; its fibres run downwards and medially. Its fleshy part lies laterally and its aponeurosis medially and below.', '腹側壁三層扁肌中最外層，肌纖維向內下方走。肌腹在外側，腱膜在內側與下方。'),
    course: b('Origin: outer surfaces of the lower eight ribs. Insertion: front half of the iliac crest, and through its aponeurosis the linea alba, pubic crest and pubic tubercle.', '起點：下八對肋骨的外面。止點：髂脊前半，並經腱膜止於白線、恥骨嵴與恥骨結節。'),
    nerve: b('Lower intercostal nerves (T7–T11) and the subcostal nerve (T12).', '下位肋間神經（T7–T11）與肋下神經（T12）。'),
    fn: b('Compresses the abdomen; bends the trunk forwards and turns it to the opposite side.', '壓縮腹腔；使軀幹前屈並轉向對側。'),
  }, {opacity: .85}),
  part('External oblique aponeurosis', 'External oblique aponeurosis', '腹外斜肌腱膜', 'eo', APO, {
    loc: b('The broad tendinous sheet of the external oblique, medial to the fleshy part and below the line from the anterior superior iliac spine towards the umbilicus (coloured on the muscle surface).', '腹外斜肌的寬闊腱膜，位於肌腹內側、由髂前上棘向臍的連線以下（在肌肉表面以顏色標示）。'),
    rel: b('It forms the front wall of the whole inguinal canal; its lower free edge, folded back on itself, is the inguinal ligament; it is pierced by the superficial inguinal ring, and its fibres pass on round the cord as the external spermatic fascia.', '構成整條腹股溝管的前壁；下緣向後捲起就是腹股溝韌帶；淺腹股溝環是它上面的開口，纖維沿精索延續為外精筋膜。'),
    note: b('In front of the rectus abdominis it joins the front layer of the rectus sheath.', '在腹直肌前方參與構成腹直肌鞘前層。'),
  }, {mark: zone('External oblique', 2)}),
  part('Superficial inguinal ring', 'Superficial inguinal ring', '淺腹股溝環', 'eo', RING, {
    loc: b('The outer opening of the inguinal canal: a triangular slit in the external oblique aponeurosis just above and lateral to the pubic tubercle. Drawn here as the rim of the opening.', '腹股溝管的外口：腹外斜肌腱膜上的三角形裂口，位於恥骨結節的上外側。這裡畫出開口的邊緣。'),
    rel: b('Margins: the medial crus, the lateral crus, intercrural fibres across the apex (above and lateral), and the pubic crest as its base.', '邊界：內腳、外腳，尖端（上外側）有腳間纖維，底部是恥骨嵴。'),
    contents: b('The spermatic cord (in the female the round ligament of the uterus) and the ilio-inguinal nerve.', '精索（女性為子宮圓韌帶）與髂腹股溝神經。'),
    note: b('The tip of a finger pushed up through the scrotal skin can reach it; a cough impulse here is felt in an inguinal hernia.', '可用手指由陰囊皮膚向上推入觸及；腹股溝疝時咳嗽可在此感到衝擊。'),
  }, {schematic: true}),
  part('Medial crus of superficial inguinal ring', 'Medial crus of superficial inguinal ring', '淺腹股溝環內腳', 'eo', CRUS, {
    loc: b('The upper, medial margin of the superficial ring: a band of the external oblique aponeurosis.', '淺腹股溝環的上內側邊緣，是腹外斜肌腱膜的一條纖維束。'),
    course: b('From the apex of the ring down and medially to the pubic crest, in front of the pubic symphysis.', '由環的尖端向內下方走，附著於恥骨嵴，位在恥骨聯合前方。'),
    rel: b('The spermatic cord passes just lateral to it as it leaves the ring; the conjoint tendon lies behind it.', '精索穿出環時就在它外側經過；聯合肌腱位在它後方。'),
  }, {schematic: true}),
  part('Lateral crus of superficial inguinal ring', 'Lateral crus of superficial inguinal ring', '淺腹股溝環外腳', 'eo', CRUS, {
    loc: b('The lower, lateral margin of the superficial ring: the stronger band of the aponeurosis, continuous with the inguinal ligament.', '淺腹股溝環的下外側邊緣，是較強的一條腱膜纖維束，與腹股溝韌帶相連。'),
    course: b('From the apex of the ring down to the pubic tubercle.', '由環的尖端向下附著於恥骨結節。'),
    rel: b('The spermatic cord rests on it as it leaves the ring.', '精索穿出環時躺在它上面。'),
  }, {schematic: true}),

  // ---- coverings of the cord and testis (outer to inner)
  part('External spermatic fascia', 'External spermatic fascia', '外精筋膜', 'coverings', ESF, {
    loc: b('The outermost covering of the spermatic cord and testis, from the margins of the superficial ring down into the scrotum. Opened in front here to show the layers inside.', '精索與睪丸最外層的被膜，由淺腹股溝環邊緣向下延伸到陰囊。這裡在前方剖開以顯示內層。'),
    course: b('Derived from the external oblique aponeurosis.', '來自腹外斜肌腱膜。'),
    rel: b('The outermost of the three coverings; outside it lie the dartos and the skin of the scrotum.', '是三層被膜中最外層；外面是肉膜與陰囊皮膚。'),
  }, {schematic: true, opacity: .8}),
  part('Cremasteric fascia', 'Cremasteric fascia', '提睪肌筋膜', 'coverings', CF, {
    loc: b('The middle covering of the cord and testis, holding the loops of the cremaster muscle; it begins inside the inguinal canal.', '精索與睪丸的中層被膜，內含提睪肌的肌袢；在腹股溝管內開始。'),
    course: b('Derived from the internal oblique (and transversus abdominis) as the cord passes below their lower borders.', '精索經過腹內斜肌（與腹橫肌）下緣時，由它們延續而來。'),
    rel: b('Between the external spermatic fascia outside and the internal spermatic fascia inside; the cremasteric artery and the genital branch of the genitofemoral nerve run in it.', '位在外精筋膜（外）與內精筋膜（內）之間；提睪肌動脈與生殖股神經生殖支走在這一層。'),
  }, {schematic: true, opacity: .75}),
  part('Cremaster', 'Cremaster', '提睪肌', 'coverings', CREM, {
    loc: b('Loops of thin skeletal muscle in the cremasteric fascia round the spermatic cord and testis (drawn as separate loops).', '提睪肌筋膜內環繞精索與睪丸的細薄骨骼肌肌袢（這裡畫成一圈圈的肌袢）。'),
    course: b('From the lower border of the internal oblique (and the middle of the inguinal ligament) down round the cord; the loops return to the pubic tubercle and pubic crest.', '由腹內斜肌下緣（及腹股溝韌帶中段）沿精索向下，肌袢折返附著於恥骨結節與恥骨嵴。'),
    nerve: b('The genital branch of the genitofemoral nerve (L1–L2).', '生殖股神經的生殖支（L1–L2）。'),
    blood: b('The cremasteric artery, a branch of the inferior epigastric artery.', '提睪肌動脈，下腹壁動脈的分支。'),
    fn: b('Draws the testis up towards the superficial ring (in cold, and in the cremasteric reflex when the skin of the upper medial thigh is stroked); helps keep the testis at the right temperature.', '把睪丸往淺腹股溝環方向提起（遇冷時，以及輕劃大腿上內側皮膚引起的提睪反射）；協助維持睪丸溫度。'),
  }, {schematic: true}),
  part('Internal spermatic fascia', 'Internal spermatic fascia', '內精筋膜', 'coverings', ISF, {
    loc: b('The innermost covering of the spermatic cord, from the margin of the deep inguinal ring down round the cord and testis.', '精索最內層的被膜，由深腹股溝環邊緣向下包住精索與睪丸。'),
    course: b('Derived from the transversalis fascia, which is carried out round the cord at the deep ring.', '來自腹橫筋膜，在深腹股溝環處被精索帶出而包住精索。'),
    rel: b('It wraps the ductus deferens, the testicular artery, the pampiniform plexus and the other contents of the cord directly.', '直接包住輸精管、睪丸動脈、蔓狀靜脈叢與精索其他內容物。'),
  }, {schematic: true, opacity: .8}),
  part('Tunica vaginalis', 'Tunica vaginalis', '睪丸鞘膜', 'coverings', TV, {
    loc: b('A closed serous sac covering the front and sides of the testis and epididymis, inside the internal spermatic fascia. Opened in front here.', '覆蓋睪丸與副睪前面及兩側的封閉漿膜囊，位在內精筋膜內。這裡在前方剖開。'),
    course: b('The lower part of the processus vaginalis, cut off from the peritoneum; it has a parietal layer and a visceral layer on the testis, with a thin film of fluid between.', '是鞘狀突下段與腹膜分離後留下的部分；分壁層與貼在睪丸上的臟層，兩層之間有少量液體。'),
    note: b('Excess fluid in the sac is a hydrocele.', '囊內液體過多稱為鞘膜積液。'),
  }, {schematic: true, opacity: .6}),
  part('Tunica albuginea of testis', 'Tunica albuginea of testis', '睪丸白膜', 'coverings', '#f3eee4', {
    loc: b('The tough white fibrous capsule of the testis, directly under the visceral layer of the tunica vaginalis.', '睪丸堅韌的白色纖維被膜，緊貼在睪丸鞘膜臟層之下。'),
    course: b('At the back of the testis it thickens into the mediastinum testis, from which septa divide the testis into lobules.', '在睪丸後面增厚為睪丸縱隔，由此發出小隔把睪丸分成小葉。'),
    note: b('Because it does not stretch, swelling inside the testis (for example in inflammation) is painful.', '因為不易伸展，睪丸內腫脹（例如發炎）時會很痛。'),
  }, {schematic: true, opacity: .45}),

  // ---- muscles
  part('Internal oblique', 'Internal oblique', '腹內斜肌', 'muscles', MUSCLE, {
    loc: b('The middle flat muscle of the side of the abdomen, deep to the external oblique; its lower fibres run almost horizontally.', '腹側壁的中層扁肌，在腹外斜肌深面；下部肌纖維幾乎水平。'),
    course: b('Origin: thoracolumbar fascia, front two thirds of the iliac crest and the lateral part of the inguinal ligament. Insertion: lower three or four ribs, the linea alba through its aponeurosis, and with the transversus the pubic crest and pectineal line (conjoint tendon).', '起點：胸腰筋膜、髂脊前三分之二與腹股溝韌帶外側部。止點：下三至四對肋骨、經腱膜止於白線，並與腹橫肌共同止於恥骨嵴與恥骨線（聯合肌腱）。'),
    nerve: b('Lower intercostal nerves (T7–T11), subcostal nerve, and the iliohypogastric and ilio-inguinal nerves (L1).', '下位肋間神經（T7–T11）、肋下神經，以及髂腹下神經與髂腹股溝神經（L1）。'),
    rel: b('In the canal its fibres from the inguinal ligament lie in front of the deep ring (front wall, laterally); its lower fibres arch over the cord (roof) and give the cremaster.', '在腹股溝管，起自腹股溝韌帶的纖維位在深環前方（前壁外側部）；下部纖維越過精索上方成弓形（頂），並延續為提睪肌。'),
    fn: b('Compresses the abdomen; bends and turns the trunk to the same side.', '壓縮腹腔；使軀幹屈曲並轉向同側。'),
  }, {opacity: .8}),
  part('Transversus abdominis', 'Transversus abdominis', '腹橫肌', 'muscles', MUSCLE, {
    loc: b('The deepest flat muscle of the abdominal wall, its fibres running mainly horizontally.', '腹壁最深層的扁肌，肌纖維大致水平。'),
    course: b('Origin: inner surfaces of the lower six costal cartilages, thoracolumbar fascia, front of the iliac crest and the lateral part of the inguinal ligament. Insertion: linea alba, and with the internal oblique the pubic crest and pectineal line.', '起點：下六對肋軟骨內面、胸腰筋膜、髂脊前部與腹股溝韌帶外側部。止點：白線，並與腹內斜肌共同止於恥骨嵴與恥骨線。'),
    nerve: b('Lower intercostal nerves (T7–T11), subcostal nerve, iliohypogastric and ilio-inguinal nerves (L1).', '下位肋間神經（T7–T11）、肋下神經、髂腹下神經與髂腹股溝神經（L1）。'),
    rel: b('Its lowest fibres arch over the cord with the internal oblique and form part of the roof of the canal.', '最下部纖維與腹內斜肌一起越過精索上方，構成腹股溝管頂的一部分。'),
    fn: b('Compresses the abdomen and tightens the wall like a belt.', '壓縮腹腔，像腰帶一樣收緊腹壁。'),
  }, {opacity: .8}),
  part('Rectus abdominis', 'Rectus abdominis', '腹直肌', 'muscles', MUSCLE, {
    loc: b('The long strap muscle beside the midline of the front of the abdomen, inside the rectus sheath; only its lower part is shown.', '腹前壁中線兩旁的長帶狀肌，包在腹直肌鞘內；這裡只顯示下段。'),
    course: b('Origin: pubic crest and pubic symphysis. Insertion: xiphoid process and the fifth to seventh costal cartilages.', '起點：恥骨嵴與恥骨聯合。止點：劍突與第五至第七肋軟骨。'),
    nerve: b('Lower intercostal nerves (T7–T11) and the subcostal nerve (T12).', '下位肋間神經（T7–T11）與肋下神經（T12）。'),
    rel: b('Its lateral border is the medial side of the inguinal triangle.', '外側緣是腹股溝三角的內側界。'),
    fn: b('Bends the trunk forwards and compresses the abdomen.', '使軀幹前屈並壓縮腹腔。'),
  }, {opacity: .7}),

  // ---- the canal
  part('Inguinal canal', 'Inguinal canal', '腹股溝管', 'canal', SPACE, {
    loc: b('An oblique passage about 4 cm long through the lower abdominal wall, just above the medial half of the inguinal ligament, from the deep ring down, forwards and medially to the superficial ring. A special space: drawn as a translucent body round the cord.', '穿過下腹壁的斜行通道，長約 4 公分，位於腹股溝韌帶內側半的上方，由深環向內、向前、向下走到淺環。屬於特殊空間：這裡畫成包住精索的半透明立體。'),
    rel: b('Front wall: external oblique aponeurosis (with the internal oblique laterally). Back wall: transversalis fascia (with the conjoint tendon medially). Roof: arching fibres of the internal oblique and transversus abdominis. Floor: inguinal ligament (with the lacunar ligament medially).', '前壁：腹外斜肌腱膜（外側有腹內斜肌加強）。後壁：腹橫筋膜（內側有聯合肌腱加強）。頂：腹內斜肌與腹橫肌的弓狀纖維。底：腹股溝韌帶（內側有腔隙韌帶）。'),
    contents: b('Male: the spermatic cord. Female: the round ligament of the uterus. Both: the ilio-inguinal nerve (and the genital branch of the genitofemoral nerve).', '男性：精索。女性：子宮圓韌帶。兩性都有：髂腹股溝神經（以及生殖股神經的生殖支）。'),
    note: b('Because the two rings do not lie one behind the other and the walls tighten when the muscles contract, the canal is normally closed against raised abdominal pressure. An indirect inguinal hernia follows the canal from the deep ring.', '兩個環前後錯開，加上肌肉收縮時管壁會收緊，所以腹壓升高時通道平常是關閉的。間接腹股溝疝沿著管由深環進入。'),
  }, {schematic: true, opacity: .5}),
  part('Deep inguinal ring', 'Deep inguinal ring', '深腹股溝環', 'canal', RING, {
    loc: b('The inner opening of the inguinal canal: an oval opening in the transversalis fascia about 1–1.5 cm above the midpoint of the inguinal ligament, just lateral to the inferior epigastric vessels. Drawn as the rim of the opening.', '腹股溝管的內口：腹橫筋膜上的卵圓形開口，位於腹股溝韌帶中點上方約 1 至 1.5 公分，緊靠下腹壁血管外側。這裡畫出開口的邊緣。'),
    rel: b('Its margin is carried out round the cord as the internal spermatic fascia. The ductus deferens hooks round the lateral side of the inferior epigastric artery here.', '邊緣隨精索延續為內精筋膜。輸精管在此繞過下腹壁動脈的外側。'),
    note: b('A hernia entering here, lateral to the inferior epigastric vessels, is an indirect inguinal hernia.', '由此、在下腹壁血管外側進入的疝為間接腹股溝疝。'),
  }, {schematic: true}),
  part('Spermatic cord', 'Spermatic cord', '精索', 'cord', '#d9cfe8', {
    loc: b('The bundle of structures going to and from the testis, from the deep inguinal ring through the canal and superficial ring down to the back of the testis. Shown as a faint outline (switch on its group).', '進出睪丸的結構集合成的索狀物，由深腹股溝環經腹股溝管與淺環向下到睪丸後面。這裡畫成淡色外形（需打開該分組）。'),
    contents: b('The ductus deferens; three arteries (testicular, artery to the ductus deferens, cremasteric); veins (pampiniform plexus, cremasteric vein, vein of the ductus); nerves (genital branch of the genitofemoral nerve, autonomic fibres); lymph vessels; the remnant of the processus vaginalis.', '輸精管；三條動脈（睪丸動脈、輸精管動脈、提睪肌動脈）；靜脈（蔓狀靜脈叢、提睪肌靜脈、輸精管靜脈）；神經（生殖股神經生殖支、自主神經纖維）；淋巴管；鞘狀突遺跡。'),
    rel: b('Coverings from outside in: external spermatic fascia, cremasteric fascia with the cremaster, internal spermatic fascia. The ilio-inguinal nerve runs on the cord, outside these coverings.', '被膜由外而內：外精筋膜、提睪肌筋膜與提睪肌、內精筋膜。髂腹股溝神經走在精索表面、被膜之外。'),
  }, {schematic: true, opacity: .25}),

  // ---- contents of the cord, testis
  part('Ductus deferens', 'Ductus deferens', '輸精管', 'contents', DUCT, {
    loc: b('A thick-walled muscular tube carrying sperm from the epididymis; in the cord it lies at the back and feels like firm string.', '由副睪輸送精子的厚壁肌性管道；在精索內位於後部，摸起來像硬繩。'),
    course: b('From the tail of the epididymis up in the spermatic cord, through the canal; at the deep ring it hooks round the lateral side of the inferior epigastric artery, crosses the external iliac vessels into the pelvis, passes over the ureter and joins the duct of the seminal vesicle to form the ejaculatory duct.', '由副睪尾沿精索上行，穿過腹股溝管；在深環繞過下腹壁動脈外側，越過外髂血管進入骨盆，跨過輸尿管上方，與精囊管會合成射精管。'),
    blood: b('The artery to the ductus deferens.', '輸精管動脈。'),
  }),
  art('Testicular artery', 'Testicular artery', '睪丸動脈', 'contents', {
    loc: b('A long thin artery from the abdominal aorta to the testis.', '由腹主動脈到睪丸的細長動脈。'),
    course: b('Arises from the aorta just below the renal arteries (about L2), runs down behind the peritoneum on the psoas, crosses the ureter, enters the deep ring and descends in the cord to the back of the testis.', '在腎動脈稍下方（約 L2）由主動脈發出，在腹膜後沿腰大肌下行，越過輸尿管，進入深環，再沿精索下行到睪丸後面。'),
    rel: b('In the cord it is surrounded by the pampiniform plexus.', '在精索內被蔓狀靜脈叢包圍。'),
  }),
  vein('Pampiniform venous plexus', 'Pampiniform venous plexus', '蔓狀靜脈叢', 'contents', {
    loc: b('A network of eight to twelve veins wound round the testicular artery in the spermatic cord (drawn as four spiralling tubes).', '精索內纏繞睪丸動脈的八至十二條靜脈網（這裡畫成四條螺旋細管）。'),
    course: b('From the testis and epididymis up the cord; the veins join into fewer channels in the canal and form the testicular vein near the deep ring.', '由睪丸與副睪沿精索上行；在腹股溝管內合併為較少的幾條，約在深環附近形成睪丸靜脈。'),
    fn: b('Cools the arterial blood going to the testis by exchange of heat with the returning venous blood.', '與回流的靜脈血交換熱量，降低流向睪丸的動脈血溫度。'),
    note: b('Dilated, tortuous veins of the plexus form a varicocele, more often on the left.', '靜脈叢擴張扭曲形成精索靜脈曲張，左側較常見。'),
  }, {schematic: true}),
  vein('Testicular vein', 'Testicular vein', '睪丸靜脈', 'contents', {
    loc: b('The vein formed from the pampiniform plexus, running up beside the testicular artery.', '由蔓狀靜脈叢匯成，伴隨睪丸動脈上行。'),
    course: b('Through the deep ring and up behind the peritoneum; the right vein drains into the inferior vena cava, the left into the left renal vein.', '經深環在腹膜後上行；右側注入下腔靜脈，左側注入左腎靜脈。'),
    note: b('Because the left vein enters the left renal vein at a right angle, a varicocele is more common on the left.', '左側靜脈以直角注入左腎靜脈，所以精索靜脈曲張較常發生在左側。'),
  }),
  art('Artery to ductus deferens', 'Artery to ductus deferens', '輸精管動脈', 'contents', {
    loc: b('A slender artery running on the ductus deferens to the epididymis (drawn as a thin tube).', '沿輸精管走到副睪的細小動脈（這裡畫成細管）。'),
    course: b('Usually a branch of the superior vesical artery (sometimes the inferior vesical); it accompanies the ductus and joins the testicular artery near the testis.', '通常由膀胱上動脈發出（有時由膀胱下動脈）；伴隨輸精管，在睪丸附近與睪丸動脈吻合。'),
    rel: b('It runs inside the internal spermatic fascia with the ductus; it can keep the testis alive if the testicular artery is tied.', '與輸精管同在內精筋膜內；睪丸動脈被結紮時仍可維持睪丸的血液供應。'),
  }, {schematic: true}),
  art('Cremasteric artery', 'Cremasteric artery', '提睪肌動脈', 'contents', {
    loc: b('A small branch of the inferior epigastric artery to the coverings of the cord (drawn as a thin tube).', '下腹壁動脈到精索被膜的小分支（這裡畫成細管）。'),
    course: b('Enters the cord at the deep ring and runs in the cremasteric layer; supplies the cremaster and the coverings of the cord and joins the testicular artery.', '在深環進入精索，走在提睪肌層；供應提睪肌與精索被膜，並與睪丸動脈吻合。'),
    rel: b('It lies in the cremasteric layer, outside the internal spermatic fascia, unlike the testicular artery and the artery to the ductus deferens.', '位在提睪肌層、內精筋膜之外，與睪丸動脈及輸精管動脈不同層。'),
  }, {schematic: true}),
  vein('Cremasteric vein', 'Cremasteric vein', '提睪肌靜脈', 'contents', {
    loc: b('The small vein running with the cremasteric artery (drawn as a thin tube).', '伴隨提睪肌動脈的小靜脈（這裡畫成細管）。'),
    course: b('From the coverings of the cord to the inferior epigastric vein.', '由精索被膜注入下腹壁靜脈。'),
    rel: b('It lies in the cremasteric layer with the artery, outside the pampiniform plexus.', '與動脈同在提睪肌層，位於蔓狀靜脈叢之外。'),
  }, {schematic: true}),
  nerve('Genital branch of genitofemoral nerve', 'Genital branch of genitofemoral nerve', '生殖支', 'contents', {
    loc: b('The branch of the genitofemoral nerve (L1–L2) that enters the deep ring and runs in the spermatic cord.', '生殖股神經（L1–L2）進入深環、走在精索內的分支。'),
    fn: b('Motor to the cremaster; sensory to the skin of the front of the scrotum (labium majus in the female). It is the efferent limb of the cremasteric reflex.', '支配提睪肌（運動）；分布於陰囊前部皮膚（女性為大陰唇）的感覺。是提睪反射的傳出路徑。'),
    course: b('Leaves the genitofemoral nerve on the psoas, passes through the deep ring and runs down in the cremasteric layer of the cord to the scrotum.', '在腰大肌上由生殖股神經分出，穿過深環，在精索的提睪肌層內下行到陰囊。'),
  }),
  nerve('Ilio-inguinal nerve', 'Ilio-inguinal nerve', '髂腹股溝神經', 'contents', {
    loc: b('A branch of the lumbar plexus (L1) that runs through the lower part of the canal; only its lower course is shown.', '腰神經叢（L1）的分支，走在腹股溝管下部；這裡只顯示下段。'),
    course: b('Pierces the internal oblique and enters the canal from the side (not through the deep ring), lies on the cord and leaves through the superficial ring.', '穿過腹內斜肌後由側面進入腹股溝管（不經深環），躺在精索上，由淺環穿出。'),
    fn: b('Skin of the upper medial thigh, root of the penis and front of the scrotum (mons pubis and labium majus in the female); motor to the lowest fibres of the internal oblique and transversus.', '分布於大腿上內側、陰莖根部與陰囊前部皮膚（女性為陰阜與大陰唇）；並支配腹內斜肌與腹橫肌最下部的纖維。'),
    note: b('It can be injured in hernia operations.', '疝修補手術時可能受傷。'),
  }),
  part('Testis', 'Testis', '睪丸', 'contents', TESTIS, {
    loc: b('The male gonad, an oval organ hanging in the scrotum at the lower end of the spermatic cord.', '男性生殖腺，卵圓形，懸在陰囊內、精索下端。'),
    blood: b('Testicular artery; veins to the pampiniform plexus.', '睪丸動脈；靜脈匯入蔓狀靜脈叢。'),
    nerve: b('Testicular plexus (autonomic, about T10), so testicular pain can be felt round the umbilicus.', '睪丸神經叢（自主神經，約 T10），所以睪丸痛可能感覺在臍周。'),
    fn: b('Produces sperm and testosterone.', '製造精子與睪固酮。'),
    note: b('Its lymph drains to the lumbar (para-aortic) nodes, not to the inguinal nodes, because it descended from the posterior abdominal wall.', '淋巴引流到腰（主動脈旁）淋巴結，而不是腹股溝淋巴結，因為睪丸是由後腹壁下降而來。'),
  }),
  part('Epididymis', 'Epididymis', '副睪', 'contents', '#d79a90', {
    loc: b('A comma-shaped organ along the back of the testis, with a head above, a body and a tail below.', '沿睪丸後緣的逗號形器官，分為上方的頭、體與下方的尾。'),
    course: b('Receives the efferent ductules of the testis at its head; its tail continues as the ductus deferens.', '頭部接收睪丸輸出小管；尾部延續為輸精管。'),
    fn: b('Stores sperm while they mature.', '儲存精子並使其成熟。'),
  }),

  // ---- posterior wall
  part('Transversalis fascia', 'Transversalis fascia', '腹橫筋膜', 'posterior', TF, {
    loc: b('The thin layer of fascia lining the inner surface of the transversus abdominis and rectus abdominis, between them and the extraperitoneal fat and peritoneum; only the part round the inguinal canal is shown.', '襯在腹橫肌與腹直肌內面的薄層筋膜，位在肌肉與腹膜外脂肪、腹膜之間；這裡只顯示腹股溝管附近的部分。'),
    rel: b('It forms the back wall of the inguinal canal; the deep ring is the opening in it, and its margin continues round the cord as the internal spermatic fascia. Below, it is attached along the inguinal ligament and continues into the femoral sheath.', '構成腹股溝管後壁；深環是它上面的開口，邊緣沿精索延續為內精筋膜。下方附著於腹股溝韌帶，並延續為股鞘。'),
    note: b('Weakness of the fascia in the inguinal triangle lets a direct inguinal hernia bulge forwards.', '腹股溝三角處的腹橫筋膜薄弱時，直接腹股溝疝會向前突出。'),
  }, {schematic: true, opacity: .4}),
  part('Conjoint tendon', 'Conjoint tendon', '聯合肌腱', 'posterior', '#b9a670', {
    loc: b('The combined lower aponeurotic fibres of the internal oblique and transversus abdominis, behind the superficial ring.', '腹內斜肌與腹橫肌下部腱膜纖維合成的肌腱，位於淺環後方。'),
    course: b('From the arching lower fibres of the two muscles down to the pubic crest and the medial part of the pectineal line.', '由兩塊肌肉的弓狀下部纖維向下，附著於恥骨嵴與恥骨線內側部。'),
    rel: b('It strengthens the medial part of the back wall of the inguinal canal, just where the cord leaves the canal.', '加強腹股溝管後壁的內側部，正好在精索離開管處。'),
    note: b('A weak conjoint tendon makes a direct inguinal hernia more likely.', '聯合肌腱薄弱時較容易發生直接腹股溝疝。'),
  }, {schematic: true}),
  part('Inguinal triangle', "Inguinal triangle (Hesselbach's triangle)", '腹股溝三角', 'posterior', '#30c0a0', {
    loc: b('A triangular area of the lower anterior abdominal wall seen from inside (behind). A special space: drawn as a thin translucent body behind the transversalis fascia.', '由腹腔內面（後方）看到的下腹前壁三角形區域。屬於特殊空間：這裡畫成腹橫筋膜後方的薄層半透明立體。'),
    rel: b('Lateral side: the inferior epigastric vessels. Medial side: the lateral border of rectus abdominis. Base: the inguinal ligament. Its floor is the transversalis fascia, reinforced medially by the conjoint tendon.', '外側界：下腹壁血管。內側界：腹直肌外側緣。底：腹股溝韌帶。底面是腹橫筋膜，內側有聯合肌腱加強。'),
    note: b('A direct inguinal hernia pushes forward through this area, medial to the inferior epigastric vessels.', '直接腹股溝疝由此區、在下腹壁血管內側向前突出。'),
  }, {schematic: true, opacity: .5}),

  // ---- ligaments and femoral ring
  part('Inguinal ligament', 'Inguinal ligament', '腹股溝韌帶', 'ligaments', LIG, {
    loc: b('The thick lower border of the external oblique aponeurosis, folded back on itself, stretching from the anterior superior iliac spine to the pubic tubercle.', '腹外斜肌腱膜增厚、向後捲起的下緣，由髂前上棘延伸到恥骨結節。'),
    rel: b('Its upper grooved surface is the floor of the inguinal canal. Muscles, the femoral nerve and the femoral vessels pass beneath it into the thigh.', '上面呈溝狀，是腹股溝管的底。肌肉、股神經與股血管在它下方進入大腿。'),
    course: b('Its medial end turns back to the pectineal line as the lacunar ligament, which continues along the line as the pectineal ligament.', '內側端向後附著於恥骨線，形成腔隙韌帶，再沿恥骨線延續為恥骨梳韌帶。'),
  }),
  part('Lacunar ligament', 'Lacunar ligament', '腔隙韌帶', 'ligaments', '#a88a64', {
    loc: b('A small triangular band at the medial end of the inguinal ligament, turning backwards to the pectineal line of the pubis.', '腹股溝韌帶內側端的小三角形纖維帶，向後附著於恥骨的恥骨線。'),
    rel: b('Its curved lateral free edge is the medial boundary of the femoral ring.', '外側彎曲的游離緣是股環的內側界。'),
    note: b('Its sharp edge can strangle a femoral hernia.', '它銳利的邊緣可能勒住股疝。'),
  }, {schematic: true}),
  part('Pectineal ligament', "Pectineal (Cooper's) ligament", '恥骨梳韌帶', 'ligaments', '#a89a6a', {
    loc: b('A strong fibrous band along the pectineal line (pecten) of the superior pubic ramus, continuing laterally from the lacunar ligament.', '沿恥骨上支恥骨線（恥骨梳）的強韌纖維帶，由腔隙韌帶向外延續。'),
    rel: b('It is the posterior boundary of the femoral ring.', '是股環的後界。'),
    note: b('It is firm enough to hold sutures in hernia repairs.', '夠強韌，疝修補時可用來縫合固定。'),
  }, {schematic: true}),
  part('Iliopectineal ligament', 'Iliopectineal ligament', '髂恥韌帶', 'ligaments', '#bcae86', {
    loc: b('A band (iliopectineal arch) from the back of the inguinal ligament down to the iliopubic eminence.', '由腹股溝韌帶後面向下到髂恥隆起的纖維帶（髂恥弓）。'),
    rel: b('It divides the space under the inguinal ligament into a lateral muscular part (iliopsoas, femoral nerve) and a medial vascular part (femoral artery and vein, femoral canal).', '把腹股溝韌帶下方的空間分成外側的肌腔隙（髂腰肌、股神經）與內側的血管腔隙（股動脈、股靜脈、股管）。'),
    course: b('It is a thickening of the fascia over the iliopsoas, joining the inguinal ligament to the iliopubic eminence of the hip bone.', '是髂腰肌筋膜的增厚部分，把腹股溝韌帶連到髖骨的髂恥隆起。'),
  }, {schematic: true}),
  part('Femoral ring', 'Femoral ring', '股環', 'ligaments', '#207f90', {
    loc: b('The upper opening of the femoral canal, just below the inguinal ligament and medial to the femoral vein. Drawn as the rim of the opening.', '股管的上口，位在腹股溝韌帶正下方、股靜脈內側。這裡畫出開口的邊緣。'),
    rel: b('Front: inguinal ligament. Back: pectineal ligament. Medial: lacunar ligament. Lateral: femoral vein. It is closed by a plug of extraperitoneal tissue (femoral septum).', '前界：腹股溝韌帶。後界：恥骨梳韌帶。內側界：腔隙韌帶。外側界：股靜脈。由腹膜外組織（股環隔）封閉。'),
    note: b('A femoral hernia enters here, below and lateral to the pubic tubercle; it is more common in women.', '股疝由此進入，位置在恥骨結節的外下方；女性較常見。'),
  }, {schematic: true}),
  part('Femoral canal', 'Femoral canal', '股管', 'ligaments', SPACE, {
    loc: b('The short medial compartment of the femoral sheath, about 1–2 cm long, from the femoral ring down to the saphenous opening. A special space: drawn as a translucent body.', '股鞘內側的短小腔室，長約 1 至 2 公分，由股環向下到隱靜脈裂孔。屬於特殊空間：這裡畫成半透明立體。'),
    contents: b('Fat, lymph vessels and often a deep inguinal lymph node.', '脂肪、淋巴管，常有一個腹股溝深淋巴結。'),
    fn: b('Leaves room for the femoral vein to widen and lets lymph pass from the lower limb to the external iliac nodes.', '讓股靜脈有擴張的空間，並讓下肢淋巴流向外髂淋巴結。'),
  }, {schematic: true, opacity: .5}),

  // ---- vessels and nerves nearby
  art('Inferior epigastric artery', 'Inferior epigastric artery', '下腹壁動脈', 'vessels', {
    loc: b('A branch of the external iliac artery just above the inguinal ligament; it runs up and medially on the back of the anterior abdominal wall into the rectus sheath.', '在腹股溝韌帶稍上方由外髂動脈發出，沿腹前壁後面向內上方走，進入腹直肌鞘。'),
    rel: b('It passes medial to the deep inguinal ring and forms the lateral side of the inguinal triangle; it separates indirect (lateral) from direct (medial) inguinal hernias.', '走在深腹股溝環內側，是腹股溝三角的外側界；以它區分間接（外側）與直接（內側）腹股溝疝。'),
    course: b('Gives the cremasteric artery and a pubic branch; joins the superior epigastric artery inside the rectus sheath.', '發出提睪肌動脈與恥骨支；在腹直肌鞘內與腹壁上動脈吻合。'),
  }),
  vein('Inferior epigastric vein', 'Inferior epigastric vein', '下腹壁靜脈', 'vessels', {
    loc: b('Runs with the inferior epigastric artery and drains into the external iliac vein.', '伴隨下腹壁動脈，注入外髂靜脈。'),
    course: b('Receives the cremasteric vein.', '收集提睪肌靜脈。'),
    rel: b('Usually two veins accompany the artery up the back of the abdominal wall, medial to the deep ring.', '通常有兩條靜脈伴隨動脈沿腹壁後面上行，位在深環內側。'),
  }),
  art('External iliac artery', 'External iliac artery', '外髂動脈', 'vessels', {
    loc: b('The artery to the lower limb, along the pelvic brim on the psoas.', '供應下肢的動脈，沿骨盆緣走在腰大肌上。'),
    course: b('From the common iliac artery in front of the sacroiliac joint; it becomes the femoral artery as it passes under the inguinal ligament.', '在薦髂關節前方由總髂動脈分出；經過腹股溝韌帶下方後改稱股動脈。'),
    rel: b('Branches near the ligament: inferior epigastric and deep circumflex iliac arteries.', '在韌帶附近發出下腹壁動脈與深旋髂動脈。'),
  }, {opacity: .8}),
  vein('External iliac vein', 'External iliac vein', '外髂靜脈', 'vessels', {
    loc: b('The continuation of the femoral vein above the inguinal ligament, medial to the external iliac artery.', '股靜脈在腹股溝韌帶以上的延續，位在外髂動脈內側。'),
    course: b('Joins the internal iliac vein to form the common iliac vein; receives the inferior epigastric vein.', '與內髂靜脈會合成髂總靜脈；收集下腹壁靜脈。'),
    rel: b('It lies medial to the artery and, near the inguinal ligament, a little behind it.', '位在動脈內側，接近腹股溝韌帶處稍偏後方。'),
  }, {opacity: .8}),
  art('Femoral artery', 'Femoral artery', '股動脈', 'vessels', {
    loc: b('The main artery of the thigh, beginning under the inguinal ligament at the midinguinal point (midway between the anterior superior iliac spine and the pubic symphysis); only its upper part is shown.', '大腿的主要動脈，在腹股溝中點（髂前上棘與恥骨聯合之間的中點）由腹股溝韌帶下方開始；這裡只顯示上段。'),
    rel: b('In the femoral sheath with the femoral vein medial to it and the femoral canal further medial; the femoral nerve lies lateral, outside the sheath.', '與股靜脈同在股鞘內，股靜脈在其內側，股管更內側；股神經在外側、股鞘外。'),
    note: b('Its pulse is felt just below the midinguinal point.', '可在腹股溝中點稍下方摸到脈搏。'),
  }, {opacity: .8}),
  vein('Femoral vein', 'Femoral vein', '股靜脈', 'vessels', {
    loc: b('The main vein of the thigh, medial to the femoral artery under the inguinal ligament; only its upper part is shown.', '大腿的主要靜脈，在腹股溝韌帶下方位於股動脈內側；這裡只顯示上段。'),
    rel: b('It is the lateral boundary of the femoral ring; the great saphenous vein joins it just below the ligament.', '是股環的外側界；大隱靜脈在韌帶稍下方注入。'),
    course: b('It is the continuation of the popliteal vein and becomes the external iliac vein as it passes under the inguinal ligament.', '是膕靜脈的延續，經過腹股溝韌帶下方後改稱外髂靜脈。'),
  }, {opacity: .8}),
  nerve('Femoral branch of genitofemoral nerve', 'Femoral branch of genitofemoral nerve', '股支', 'vessels', {
    loc: b('The branch of the genitofemoral nerve that passes under the inguinal ligament with the femoral artery.', '生殖股神經與股動脈一起經過腹股溝韌帶下方的分支。'),
    fn: b('Skin over the femoral triangle; it carries the sensory side of the cremasteric reflex together with the ilio-inguinal nerve.', '分布於股三角表面皮膚；與髂腹股溝神經共同作為提睪反射的傳入路徑。'),
    course: b('Runs down on the external iliac artery, passes under the inguinal ligament inside the femoral sheath lateral to the artery, and pierces the sheath to reach the skin.', '沿外髂動脈下行，在股鞘內、動脈外側經過腹股溝韌帶下方，再穿出股鞘到皮膚。'),
  }),

  // ---- bone
  part('Hip bone', 'Hip bone', '髖骨', 'bone', BONE, {
    loc: b('Only the pubic part and the front of the ilium are shown, for the attachments of the ligaments.', '只顯示恥骨部分與髂骨前部，用來表示各韌帶的附著處。'),
    rel: b('Landmarks used here: anterior superior iliac spine and pubic tubercle (ends of the inguinal ligament), pubic crest (medial crus, conjoint tendon), pectineal line (lacunar and pectineal ligaments), iliopubic eminence (iliopectineal ligament).', '這裡用到的標誌：髂前上棘與恥骨結節（腹股溝韌帶兩端）、恥骨嵴（內腳、聯合肌腱）、恥骨線（腔隙韌帶與恥骨梳韌帶）、髂恥隆起（髂恥韌帶）。'),
    note: b('Shown faded for orientation; it is not asked in the quiz here.', '淡化顯示作為定位，這裡不出題。'),
  }, {opacity: .4, quiz: false}),

  // ---- card only
  note('Aponeurosis of internal oblique', 'Aponeurosis of internal oblique', '腹內斜肌腱膜', {
    loc: b('The tendinous sheet in which the internal oblique ends medially (the model of the muscle stops at the lateral border of the rectus sheath).', '腹內斜肌在內側延續成的腱膜（模型中肌肉只到腹直肌鞘外緣）。'),
    course: b('Above the arcuate line it splits round the rectus abdominis; below it, it passes in front of the muscle. Its lowest fibres join those of the transversus as the conjoint tendon.', '在弓狀線以上分兩層包住腹直肌；弓狀線以下全部走在腹直肌前方。最下部纖維與腹橫肌腱膜合成聯合肌腱。'),
    rel: b('It forms part of the rectus sheath and, through the conjoint tendon, part of the back wall of the inguinal canal medially.', '參與構成腹直肌鞘，並經聯合肌腱構成腹股溝管後壁的內側部。'),
  }),
  note('Aponeurosis of transversus abdominis', 'Aponeurosis of transversus abdominis', '腹橫肌腱膜', {
    loc: b('The tendinous sheet in which the transversus abdominis ends medially.', '腹橫肌在內側延續成的腱膜。'),
    course: b('Above the arcuate line it lies behind the rectus abdominis; below it, it passes in front. Its lowest fibres form the conjoint tendon with the internal oblique.', '在弓狀線以上位於腹直肌後方；弓狀線以下轉到前方。最下部纖維與腹內斜肌合成聯合肌腱。'),
    rel: b('It forms part of the rectus sheath; lateral to the conjoint tendon its lower edge arches over the deep ring.', '參與構成腹直肌鞘；在聯合肌腱外側，下緣越過深環上方成弓形。'),
  }),
  part('Anterior wall of rectus sheath', 'Anterior wall of rectus sheath', '腹直肌鞘前壁', 'muscles', '#e8dcc0', {
    loc: b('The front layer of the fibrous sheath that encloses the rectus abdominis, present along the whole length of the muscle (the sheath is not modelled here).', '包住腹直肌的纖維鞘的前層，沿腹直肌全長都有（這裡沒有腹直肌鞘模型）。'),
    course: b('Above the arcuate line it is made of the external oblique aponeurosis and the front lamina of the split internal oblique aponeurosis. Below the arcuate line the aponeuroses of all three flat muscles pass in front of the rectus and form it.', '弓狀線以上，由腹外斜肌腱膜加上腹內斜肌腱膜分出的前層組成。弓狀線以下，三層扁肌的腱膜全部轉到腹直肌前方，共同構成前壁。'),
    rel: b('The tendinous intersections of the rectus abdominis are firmly fused to it, but not to the posterior wall. Medially its fibres interlace across the midline in the linea alba; the anterior cutaneous branches of the lower thoracic nerves pierce it to reach the skin.', '腹直肌的腱劃與前壁緊密相連，與後壁則不相連。內側纖維在中線交織成白線；下位胸神經的前皮支穿過前壁到達皮膚。'),
    note: b('Because the intersections are tied to the front wall, the muscle cannot slide freely inside the sheath, while the space behind the rectus stays continuous from top to bottom.', '因為腱劃連在前壁上，腹直肌在鞘內不能自由上下滑動；腹直肌後方的空間則上下相通。'),
  }, {members: ['External oblique aponeurosis', 'Internal oblique', 'Rectus abdominis'], cardOnly: true, quiz: false}),
  part('Posterior wall of rectus sheath', 'Posterior wall of rectus sheath', '腹直肌鞘後壁', 'muscles', '#e8dcc0', {
    loc: b('The back layer of the rectus sheath, present only behind the upper part of the rectus abdominis (the sheath is not modelled here).', '腹直肌鞘的後層，只在腹直肌上段的後方才有（這裡沒有腹直肌鞘模型）。'),
    course: b('Made of the back lamina of the internal oblique aponeurosis and the transversus abdominis aponeurosis. It ends below at a curved free edge, the arcuate line, about a third of the way from the umbilicus to the pubic symphysis; below this there is no aponeurotic back wall, only the transversalis fascia, on which the rectus lies directly. Above the costal margin it is also missing, and the rectus rests on the costal cartilages.', '由腹內斜肌腱膜分出的後層與腹橫肌腱膜組成。下端是一條向下凸的游離緣，即弓狀線，約在臍到恥骨聯合距離的上三分之一處；弓狀線以下沒有腱膜構成的後壁，只剩腹橫筋膜，腹直肌直接貼在上面。肋緣以上也沒有後壁，腹直肌直接貼在肋軟骨上。'),
    rel: b('Behind it lie the transversalis fascia, extraperitoneal fat and the parietal peritoneum. The inferior epigastric vessels enter the sheath by passing up in front of the arcuate line.', '後方依序是腹橫筋膜、腹膜外脂肪與壁腹膜。下腹壁血管在弓狀線前方向上進入腹直肌鞘。'),
    contents: b('Between it and the rectus run the superior and inferior epigastric vessels, which meet inside the sheath, and the ends of the lower six thoracic ventral rami (T7–T12), which enter the sheath at its lateral border.', '後壁與腹直肌之間有腹壁上、下血管（兩者在鞘內吻合），以及下六對胸神經前支（T7–T12）的末段，它們由鞘的外側緣進入。'),
  }, {members: ['Transversus abdominis', 'Internal oblique', 'Rectus abdominis', 'Transversalis fascia'], cardOnly: true, quiz: false}),
  note('Dartos fascia', 'Dartos fascia', '肉膜', {
    loc: b('The layer of smooth muscle in the superficial fascia of the scrotum, directly under the skin (the scrotum is not modelled here).', '陰囊淺筋膜內、皮膚正下方的平滑肌層（這裡沒有陰囊模型）。'),
    course: b('Continuous with the membranous layer of the superficial fascia of the abdomen and perineum; it forms the septum between the two halves of the scrotum.', '與腹部及會陰淺筋膜的膜層相連；形成分隔左右陰囊的陰囊中隔。'),
    fn: b('Wrinkles the scrotal skin and helps regulate the temperature of the testes.', '使陰囊皮膚起皺，協助調節睪丸溫度。'),
  }),
  note('Round ligament of uterus', 'Round ligament of uterus', '子宮圓韌帶', {
    loc: b('In the female, the content of the inguinal canal in place of the spermatic cord (the model is male).', '女性腹股溝管內取代精索的結構（本模型為男性）。'),
    course: b('From the angle of the uterus just below the uterine tube, forwards in the broad ligament, through the deep ring and the canal, ending in the labium majus.', '由子宮角（輸卵管稍下方）向前走在子宮闊韌帶內，經深環與腹股溝管，止於大陰唇。'),
    note: b('With the ligament of the ovary it is a remnant of the gubernaculum; it helps hold the uterus tilted forwards.', '與卵巢韌帶同為引帶的遺跡；協助維持子宮前傾。'),
  }),
  note('Processus vaginalis', 'Processus vaginalis', '鞘狀突', {
    loc: b('In the fetus, a finger-like pouch of peritoneum pushed through the abdominal wall ahead of the descending testis, forming the inguinal canal.', '胎兒期在睪丸下降之前，腹膜經腹壁向外突出的指狀囊，形成腹股溝管的通道。'),
    course: b('Its upper part normally closes before or soon after birth; the lower part remains as the tunica vaginalis.', '上段正常在出生前或出生後不久閉合；下段留下成為睪丸鞘膜。'),
    note: b('If it stays open, an indirect inguinal hernia or a communicating hydrocele can form.', '若未閉合，可形成間接腹股溝疝或交通性鞘膜積液。'),
  }),
  note('Gubernaculum', 'Gubernaculum', '引帶', {
    loc: b('In the fetus, a band of mesenchyme from the lower pole of the gonad to the labioscrotal swelling.', '胎兒期由生殖腺下端連到陰唇陰囊隆起的間質纖維帶。'),
    fn: b('Guides the descent of the testis through the inguinal canal into the scrotum.', '引導睪丸經腹股溝管下降到陰囊。'),
    note: b('Remnants: the scrotal ligament in the male; the ligament of the ovary and the round ligament of the uterus in the female.', '遺跡：男性為陰囊韌帶；女性為卵巢韌帶與子宮圓韌帶。'),
  }),
];

export const INGUINAL: OrganDef = {
  id: 'inguinal', zh: '腹股溝管', en: 'Inguinal canal', manifest: 'models/organ/inguinal/inguinal.json',
  groups, parts, coreGroups: ['canal', 'ligaments'],
  // the first view follows the whole path: deep ring, canal and ligaments (the core, which also spans the superficial ring), then the cord down to the testis
  frameParts: ['Spermatic cord', 'Testis'], zonesDefault: true, glassGroups: ['eo', 'muscles'],
  presets: [
    {id: 'all', en: 'All', zh: '全部', show: ['eo', 'coverings', 'muscles', 'canal', 'contents', 'posterior', 'ligaments', 'vessels', 'bone', 'cardonly'], zones: true},
    {id: 'canal', en: 'Canal and walls', zh: '管與管壁', show: ['canal', 'contents', 'posterior', 'ligaments', 'bone'], ghost: ['eo', 'muscles'], zones: false},
    {id: 'cord', en: 'Cord and coverings', zh: '精索與被膜', show: ['coverings', 'contents', 'canal'], ghost: ['bone'], zones: false},
    {id: 'back', en: 'From behind', zh: '由後方看', show: ['posterior', 'ligaments', 'vessels', 'contents', 'canal'], ghost: ['bone'], zones: false},
  ],
  peelNote: '由淺而深：腹外斜肌與淺環 → 精索與睪丸的被膜 → 腹內斜肌、腹橫肌與腹直肌 → 腹股溝管與深環 → 精索內容物 → 後壁 → 韌帶與股環 → 血管 → 髖骨。',
  scope: [
    '模型為右側、男性。腹外斜肌、髖骨、睪丸、副睪、輸精管與附近血管取自圖譜；腹內斜肌、腹橫肌、腹直肌與腹股溝韌帶取自同一來源的補充模型；神經取自神經模型。',
    '深環與淺環（含內腳、外腳）、腹橫筋膜、聯合肌腱、腔隙韌帶、恥骨梳韌帶、髂恥韌帶、精索各層被膜與睪丸鞘膜、蔓狀靜脈叢、提睪肌動靜脈與輸精管動脈，是依一般解剖描述、沿圖譜中睪丸血管的走向生成的示意模型，有厚度但形狀為示意；各層被膜在前方剖開，內層剖開較少，方便同時看到。',
    '腹股溝管、腹股溝三角與股管是特殊空間，以半透明立體表示位置，邊界由周圍結構決定。腹外斜肌腱膜是標示在肌肉表面上的區域。陰囊、肉膜、腹直肌鞘前壁與後壁，以及女性的子宮圓韌帶沒有模型，只有資訊卡。',
  ],
};
