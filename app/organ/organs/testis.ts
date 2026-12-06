import type {OrganCard, OrganDef, OrganGroupDef, OrganPartDef} from '../organ-types';

/**
 * Testis and epididymis detail mode. Meshes: scripts/organ-atlas/testis.mjs (the testes and epididymides of the atlas, subdivided; the head, body and tail of each epididymis are marked on its
 * surface by height). The scrotum, spermatic cord, pampiniform plexus and the coverings have no model: their cards only.
 * Card text is written for this site from public anatomical descriptions.
 */
const groups: OrganGroupDef[] = [
  {id: 'testis', en: 'Testes', zh: '睪丸', layer: 1, on: true},
  {id: 'epididymis', en: 'Epididymides (whole)', zh: '副睪（整體）', layer: 1, on: true},
  {id: 'vas', en: 'Vasa deferentia (scrotal part)', zh: '輸精管（陰囊段）', layer: 1, on: true},
  {id: 'parts', en: 'Head, body and tail of the epididymis', zh: '副睪的頭、體、尾', layer: 1, on: true},
  {id: 'info', en: 'Coverings, cord and inside of the testis (card only)', zh: '被膜、精索與睪丸內部（只有資訊卡）', layer: -1, on: true},
];

const supply = {
  blood: {en: 'The testicular artery, a long branch of the abdominal aorta just below the renal arteries, runs down in the spermatic cord; the epididymis also receives the artery of the vas deferens. Veins form the pampiniform plexus, which becomes the testicular vein (the right drains to the inferior vena cava, the left to the left renal vein).', zh: '睪丸動脈是腹主動脈在腎動脈下方發出的長分支，在精索內下行；副睪另接受輸精管動脈的供應。靜脈形成蔓狀靜脈叢，再匯成睪丸靜脈（右側注入下腔靜脈，左側注入左腎靜脈）。'},
  nerve: {en: 'Sympathetic fibres from the testicular plexus (around the testicular artery) with sensory fibres that reach the T10 segment; pain from the testis is therefore felt in the lower abdomen. The skin of the scrotum is supplied by the genitofemoral, ilioinguinal and pudendal nerves.', zh: '來自睪丸神經叢（環繞睪丸動脈）的交感纖維，感覺纖維進入第 10 胸節，所以睪丸的疼痛感覺在下腹部；陰囊皮膚由生殖股神經、髂腹股溝神經與陰部神經支配。'},
  lymph: {en: 'Lymph from the testis and epididymis drains up the cord to the para-aortic (lumbar) nodes, not to the inguinal nodes; the scrotal skin drains to the inguinal nodes.', zh: '睪丸與副睪的淋巴沿精索上行，注入主動脈旁（腰）淋巴結，而不是腹股溝淋巴結；陰囊皮膚則注入腹股溝淋巴結。'},
};
const card = (loc: [string, string], rel: [string, string], fn: [string, string], extra: OrganCard = {}): OrganCard => ({loc: {en: loc[0], zh: loc[1]}, rel: {en: rel[0], zh: rel[1]}, fn: {en: fn[0], zh: fn[1]}, ...extra});
const organ = (c: OrganCard): OrganCard => ({blood: supply.blood, nerve: supply.nerve, ...c});
const side = (w: 'Left' | 'Right') => ({zhSide: w === 'Left' ? '左' : '右', side: w === 'Left' ? 'left' as const : 'right' as const});

const epi = (w: 'Left' | 'Right') => {
  const {zhSide, side: sd} = side(w);
  const w2 = w.toLowerCase();
  return [
    {key: `${w} epididymis`, en: `${w} epididymis`, zh: `${zhSide}副睪`, group: 'epididymis', color: '#d9a79b', side: sd,
      card: organ(card(['A comma-shaped, tightly coiled tube about 6 cm long (if uncoiled about 6 m) that lies along the back and upper edge of the testis.', '外形像逗號的緊密盤曲管，長約 6 公分（拉直約 6 公尺），沿睪丸的後緣與上緣排列。'],
        ['It is attached to the testis by the efferent ductules at the head, and the tail is turned upwards to become the vas deferens. A small pocket of the tunica vaginalis, the sinus of the epididymis, lies between its body and the testis.', '頭部經輸出小管與睪丸相連，尾部向上折返續為輸精管；體部與睪丸之間有鞘膜形成的小囊，稱副睪竇。'],
        ['Stores sperm while they mature and become able to move: they spend about two weeks passing through it.', '精子在這裡貯存並成熟、獲得運動能力，通過它約需兩週。'], {links: [`${w} head of epididymis`, `${w} body of epididymis`, `${w} tail of epididymis`, `${w} testis`, 'Efferent ductules']}))},
    {key: `${w} head of epididymis`, en: `${w} head of epididymis`, zh: `${zhSide}副睪頭`, group: 'parts', color: '#f0c24f', side: sd, mark: {host: `${w} epididymis`, channel: 'zone' as const, values: [1]},
      card: organ(card(['The upper, widest end of the epididymis, lying on the upper pole of the testis.', '副睪上方最寬的一端，坐落在睪丸上極上。'],
        ['The 12–20 efferent ductules from the rete testis pierce the tunica albuginea and join it; the appendix of the epididymis may hang from it.', '來自睪丸網的十二至二十條輸出小管穿過白膜，與它相連；副睪附件有時垂在它上面。'],
        ['Receives sperm from the testis and starts to absorb the fluid that carries them.', '接收睪丸送來的精子，並開始吸收運載精子的液體。'], {links: [`${w} epididymis`, `${w} body of epididymis`, 'Efferent ductules']}))},
    {key: `${w} body of epididymis`, en: `${w} body of epididymis`, zh: `${zhSide}副睪體`, group: 'parts', color: '#86b6e0', side: sd, mark: {host: `${w} epididymis`, channel: 'zone' as const, values: [2]},
      card: organ(card(['The long middle part, running down the back edge of the testis, medial to the line of the sinus.', '中間較長的部分，沿睪丸後緣下行，位在副睪竇連線的內側。'],
        ['It is fully coiled and can be felt as a ridge behind the testis through the scrotal skin. Its outer face is covered by the tunica vaginalis.', '管子完全盤曲，隔著陰囊皮膚可在睪丸後方摸到一條隆起；外面被鞘膜覆蓋。'],
        ['The main place where sperm mature; its lining absorbs fluid and adds secretions.', '精子成熟的主要場所；管壁吸收液體並加入分泌物。'], {links: [`${w} epididymis`, `${w} head of epididymis`, `${w} tail of epididymis`]}))},
    {key: `${w} tail of epididymis`, en: `${w} tail of epididymis`, zh: `${zhSide}副睪尾`, group: 'parts', color: '#9ccf9a', side: sd, mark: {host: `${w} epididymis`, channel: 'zone' as const, values: [3]},
      card: organ(card(['The lower, narrow end at the lower pole of the testis, where the tube turns upwards and becomes the vas deferens.', '位在睪丸下極的下方窄端，管子在此向上折返，續為輸精管。'],
        ['It is attached to the testis and to the scrotum by the ligament of the epididymis and the scrotal ligament (the remnant of the gubernaculum).', '以副睪韌帶與陰囊韌帶（引帶的殘餘）固定在睪丸與陰囊上。'],
        ['Stores mature sperm until ejaculation; the strong muscle of the vas that follows carries them on.', '貯存成熟精子直到射精；接續的輸精管以強大的肌層把精子送走。'], {links: [`${w} epididymis`, `${w} body of epididymis`, 'Spermatic cord']}))},
    {key: `${w} testis`, en: `${w} testis`, zh: `${zhSide}睪丸`, group: 'testis', color: '#e3b7a8', side: sd,
      card: organ(card(['An egg-shaped gland about 4.5 cm long, 3 cm from front to back and 2.5 cm wide, hanging in the scrotum (the left usually hangs a little lower than the right).', '蛋形腺體，約長 4.5 公分、前後 3 公分、寬 2.5 公分，懸在陰囊內（左側通常比右側略低）。'],
        ['The epididymis lies on its back and upper edge. It is wrapped by the tunica albuginea and, in front and at the sides, by the tunica vaginalis, a closed serous sac that lets it move. The spermatic cord runs up from its upper pole.', '副睪貼在它的後緣與上緣；外面包著白膜，前方與兩側另有鞘膜（一個閉合的漿膜囊，讓睪丸可以活動）；精索由上極向上走。'],
        ['Makes sperm in the seminiferous tubules and makes the male sex hormone (testosterone) in the interstitial cells. The scrotum keeps it about 2–3 °C below body temperature, which sperm production needs.', '在曲細精管產生精子，並由間質細胞製造男性荷爾蒙（睪固酮）；陰囊使它比體溫低約 2–3 °C，這是精子生成所需。'], {links: [`${w} epididymis`, 'Tunica albuginea', 'Seminiferous tubules', 'Tunica vaginalis', 'Spermatic cord']}))},
  ] as OrganPartDef[];
};

const parts: OrganPartDef[] = [
  ...epi('Left'), ...epi('Right'),
  ...(['Left', 'Right'] as const).map(w => ({key: `${w} vas deferens`, en: `${w} vas deferens (scrotal part)`, zh: `${w === 'Left' ? '左' : '右'}輸精管（陰囊段）`, group: 'vas', color: '#f2d388', side: w === 'Left' ? 'left' as const : 'right' as const, schematic: true,
    card: {loc: {en: 'The beginning of the vas deferens: it leaves the tail of the epididymis, runs up along the inner side of the epididymis and the back of the testis, and goes on into the spermatic cord. The model shows only a short length above the testis.', zh: '輸精管的起始段：從副睪尾發出，沿副睪內側與睪丸後方上行，再進入精索；模型只顯示睪丸上方的一小段。'},
      course: {en: 'In the cord it lies behind the other contents and can be felt as a firm, cord-like tube between the finger and thumb. It then passes through the inguinal canal into the pelvis (see the prostate detail mode for its pelvic part).', zh: '在精索內位在其他內容物後方，用手指可摸到堅實的索狀管；之後經腹股溝管進入骨盆（骨盆段見前列腺詳細模式）。'},
      fn: {en: 'Carries sperm from the epididymis towards the ejaculatory duct by strong peristaltic waves of its thick muscle wall.', zh: '以厚肌層強而有力的蠕動波，把精子由副睪送向射精管。'}, blood: {en: 'The artery of the vas deferens, a branch of the inferior vesical or umbilical artery, which anastomoses with the testicular artery.', zh: '輸精管動脈，為下膀胱動脈或臍動脈的分支，與睪丸動脈吻合。'}, nerve: supply.nerve, links: [`${w} epididymis`, `${w} tail of epididymis`, 'Spermatic cord']},
  } as OrganPartDef)),
  {key: 'Tunica albuginea', en: 'Tunica albuginea', zh: '睪丸白膜', group: 'info', color: '#e7d6c9', cardOnly: true, side: 'midline',
    card: organ(card(['The tough, white fibrous capsule of the testis, thickened on the back edge into the mediastinum testis.', '睪丸堅韌的白色纖維被膜，在後緣增厚成睪丸縱隔。'], ['Fibrous septa run inwards from it and divide the gland into about 250 lobules; it is covered by the visceral layer of the tunica vaginalis.', '纖維性小隔向內伸入，把腺體分成約 250 個小葉；外面覆有鞘膜臟層。'], ['Gives the testis its firm shape; because it does not stretch, swelling inside it (as in torsion or infection) is very painful.', '使睪丸保持堅實的形狀；它不能伸展，所以內部腫脹（如扭轉或感染）非常疼痛。'], {links: ['Left testis', 'Mediastinum testis']}))},
  {key: 'Seminiferous tubules', en: 'Seminiferous tubules', zh: '曲細精管', group: 'info', color: '#c98f86', cardOnly: true, side: 'midline',
    card: organ(card(['Two or three tightly coiled tubules in each of the lobules, about 70 cm long each; together they fill most of the testis.', '每個小葉內有二、三條緊密盤曲的小管，各長約 70 公分，合起來佔滿睪丸的大部分。'], ['They join the straight tubules at the mediastinum, which lead to the rete testis. Between the tubules lie the interstitial (Leydig) cells.', '它們在縱隔匯入直細精管，再通到睪丸網；小管之間有間質細胞（萊氏細胞）。'], ['Sperm are made here from the germ cells, supported by the Sertoli cells, which also form the blood–testis barrier.', '精子在這裡由生殖細胞生成，由支持細胞（賽托利細胞）扶持，並形成血睪障壁。'], {links: ['Mediastinum testis', 'Left testis']}))},
  {key: 'Mediastinum testis', en: 'Mediastinum testis and rete testis', zh: '睪丸縱隔與睪丸網', group: 'info', color: '#e7d6c9', cardOnly: true, side: 'midline',
    card: organ(card(['A thickening of the tunica albuginea along the back edge of the testis; the rete testis, a network of channels, lies inside it.', '睪丸白膜在後緣增厚形成縱隔，睪丸網（管道構成的網）位在其中。'], ['The straight tubules open into the rete testis, and 12–20 efferent ductules leave the rete and pass into the head of the epididymis.', '直細精管開口於睪丸網，十二至二十條輸出小管由網發出，進入副睪頭。'], ['Collects the sperm from all the lobules and passes them on towards the epididymis.', '收集各小葉送來的精子，並向副睪傳送。'], {links: ['Tunica albuginea', 'Efferent ductules']}))},
  {key: 'Efferent ductules', en: 'Efferent ductules', zh: '輸出小管', group: 'info', color: '#d9a79b', cardOnly: true, side: 'midline',
    card: organ(card(['Twelve to twenty small tubes that connect the rete testis with the head of the epididymis.', '十二至二十條小管，連接睪丸網與副睪頭。'], ['They coil into cone-shaped lobules that make up most of the head of the epididymis and then join the duct of the epididymis.', '它們盤成錐形小葉，組成副睪頭的大部分，然後匯入副睪管。'], ['Carry sperm out of the testis; their ciliated lining helps to move the sperm and to absorb fluid.', '把精子送出睪丸；內襯的纖毛協助推動精子並吸收液體。'], {links: ['Mediastinum testis', 'Left head of epididymis']}))},
  {key: 'Tunica vaginalis', en: 'Tunica vaginalis', zh: '睪丸鞘膜', group: 'info', color: '#e7d6c9', cardOnly: true, side: 'midline',
    card: organ(card(['A closed serous sac that covers the front and sides of the testis and the epididymis, with a visceral layer on them and a parietal layer on the scrotal wall.', '閉合的漿膜囊，覆蓋睪丸與副睪的前方和兩側，臟層貼在它們上面，壁層貼在陰囊壁上。'], ['It is the remnant of the processus vaginalis, the pouch of peritoneum that drew the testis down into the scrotum; the sinus of the epididymis is a pocket of it between the epididymis and the testis.', '它是鞘突（把睪丸帶入陰囊的腹膜囊袋）的殘餘；副睪竇是它位在副睪與睪丸之間的小囊。'], ['Lets the testis move freely in the scrotum; a collection of fluid in it is a hydrocele.', '讓睪丸能在陰囊內自由活動；囊內積液稱為鞘膜積水。'], {links: ['Left testis', 'Spermatic cord']}))},
  {key: 'Spermatic cord', en: 'Spermatic cord', zh: '精索', group: 'info', color: '#c4a08a', cardOnly: true, side: 'midline',
    card: organ({loc: {en: 'A cord about 12–15 cm long that runs from the deep inguinal ring, through the inguinal canal and out of the superficial ring, to the back of the testis.', zh: '長約 12–15 公分的索狀構造，從腹股溝深環穿過腹股溝管，經淺環出來，到達睪丸後方。'},
      contents: {en: 'The vas deferens, the testicular artery, the artery of the vas, the cremasteric artery, the pampiniform plexus, the genital branch of the genitofemoral nerve, sympathetic fibres, lymph vessels and the remains of the processus vaginalis.', zh: '輸精管、睪丸動脈、輸精管動脈、提睪肌動脈、蔓狀靜脈叢、生殖股神經生殖支、交感纖維、淋巴管與鞘突的殘餘。'},
      fn: {en: 'Carries the sperm tube and the supply of the testis. It is covered by the internal spermatic fascia, the cremaster muscle with its fascia and the external spermatic fascia, which are layers of the abdominal wall carried down with the testis.', zh: '承載輸精管與睪丸的血管神經；外面依序有精索內筋膜、提睪肌與其筋膜、精索外筋膜，是隨睪丸下降而帶下來的腹壁各層。'}, links: ['Pampiniform plexus', 'Cremaster muscle', 'Left testis']}),
  },
  {key: 'Pampiniform plexus', en: 'Pampiniform plexus', zh: '蔓狀靜脈叢', group: 'info', color: '#5b7fb8', cardOnly: true, side: 'midline', quizSystem: 'venous',
    card: card(['A network of 10–12 veins in the spermatic cord, which wraps round the testicular artery above the testis.', '精索內由十到十二條靜脈組成的網，在睪丸上方纏繞睪丸動脈。'], ['It drains the testis and the epididymis and joins into the testicular vein in the inguinal canal. Dilated veins here are a varicocele, much commoner on the left because the left testicular vein enters the left renal vein at a right angle.', '引流睪丸與副睪，在腹股溝管內匯成睪丸靜脈；這裡的靜脈擴張稱為精索靜脈曲張，左側遠較右側常見，因為左睪丸靜脈以直角注入左腎靜脈。'], ['Carries heat away from the arterial blood on its way to the testis, which helps to keep the testis cooler than the body.', '把流向睪丸的動脈血的熱量帶走，幫助睪丸保持比身體低的溫度。'], {blood: supply.blood, links: ['Spermatic cord']})},
  {key: 'Cremaster muscle', en: 'Cremaster muscle', zh: '提睪肌', group: 'info', color: '#a65e56', cardOnly: true, side: 'midline',
    card: card(['Thin loops of muscle, an extension of the internal oblique, that cover the spermatic cord and the testis.', '覆蓋精索與睪丸的薄肌束環，是腹內斜肌的延伸。'], ['It is supplied by the genital branch of the genitofemoral nerve, which is the efferent limb of the cremasteric reflex: stroking the inner thigh makes the testis rise.', '由生殖股神經生殖支支配，這是提睪反射的傳出路徑：輕刮大腿內側，睪丸就會上提。'], ['Pulls the testis towards the body in the cold and in fear, and lets it hang lower when warm.', '遇冷或害怕時把睪丸拉近身體，溫暖時讓它垂得較低。'], {links: ['Spermatic cord']})},
  {key: 'Scrotum', en: 'Scrotum', zh: '陰囊', group: 'info', color: '#e0b090', cardOnly: true, side: 'midline',
    card: organ(card(['A pouch of skin below the root of the penis, divided by a median raphe into two compartments, one for each testis.', '陰莖根下方的皮囊，由正中縫分成兩個隔室，各容納一個睪丸。'], ['Under the thin, hairy skin lies the dartos muscle, a layer of smooth muscle with no fat, and then the coverings of the cord. The septum of the scrotum continues from the raphe between the testes.', '薄而有毛的皮膚下是肉膜（沒有脂肪的平滑肌層），再往下是精索的各層被膜；陰囊中隔從正中縫延伸到兩個睪丸之間。'], ['Keeps the testes outside the body at a lower temperature: the dartos wrinkles the skin when cold and relaxes it when warm.', '讓睪丸保持在體外較低溫度：冷時肉膜使皮膚皺縮，暖時鬆弛。'], {links: ['Left testis', 'Right testis', 'Cremaster muscle']}))},
  {key: 'Appendix of testis', en: 'Appendix of testis', zh: '睪丸附件', group: 'info', color: '#7e57c2', cardOnly: true, side: 'midline',
    card: card(['A small stalked body on the upper pole of the testis, a remnant of the upper end of the paramesonephric duct.', '睪丸上極的小柄狀小體，是副中腎管上端的殘餘。'], ['It lies under the visceral layer of the tunica vaginalis, close to the head of the epididymis, which carries its own small appendix.', '位在鞘膜臟層下方，靠近副睪頭，副睪頭另有自己的小附件。'], ['Has no function; if it twists, it causes sudden pain in a boy, which can look like torsion of the testis.', '沒有功能；扭轉時會使男童突然疼痛，看起來像睪丸扭轉。'], {links: ['Left testis', 'Left head of epididymis']})},
];

export const TESTIS: OrganDef = {
  id: 'testis', zh: '睪丸與副睪', en: 'Testis and epididymis', manifest: 'models/organ/testis/testis.json', groups, parts, coreGroups: ['testis', 'epididymis', 'parts', 'vas'], zonesDefault: true, glassGroups: ['testis'],
  presets: [
    {id: 'organ', en: 'Organ', zh: '器官', show: ['testis', 'epididymis', 'parts', 'vas', 'info'], zones: true},
    {id: 'epididymis', en: 'Epididymis', zh: '副睪', show: ['epididymis', 'parts', 'vas'], ghost: ['testis'], zones: true},
    {id: 'overview', en: 'Overview', zh: '全部', show: ['testis', 'epididymis', 'parts', 'vas', 'info'], glass: true, zones: true},
  ],
  peelNote: '睪丸、副睪（頭、體、尾著色）與輸精管起始段；其餘只有資訊卡。',
  scope: ['左右睪丸取自圖譜並細分成平滑表面（已修改）；圖譜的副睪只是睪丸上極的一小塊，所以副睪與輸精管起始段改為在本專案依睪丸形狀建立的連續管狀示意模型（示意）：頭在上極、體沿後外緣下行、尾在下極，輸精管從尾沿內側上行；頭、體、尾標示在這條管上，邊界為示意。',
    '睪丸白膜、曲細精管、睪丸縱隔與睪丸網、輸出小管、睪丸鞘膜、精索、蔓狀靜脈叢、提睪肌、陰囊與睪丸附件只有資訊卡，沒有模型；睪丸內部構造與精索內容物不在這個模式內。模型來源與授權見圖譜首頁的 Source & credits。'],
};
