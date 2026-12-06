import type {OrganCard, OrganDef, OrganGroupDef, OrganPartDef} from '../organ-types';

/**
 * Adrenal gland detail mode (both glands). Meshes: scripts/organ-atlas/adrenal.mjs. The outer surface is the atlas gland; the capsule, the three zones of the cortex and the medulla are schematic
 * nested surfaces inside it (peeled from the outside in); the surfaces of the gland are marked on the outer mesh. Card text is written for this site from public anatomical descriptions.
 */
const groups: OrganGroupDef[] = [
  {id: 'veins', en: 'Suprarenal veins', zh: '腎上腺靜脈', layer: 0, on: false},
  {id: 'arteries', en: 'Arteries of the gland', zh: '腎上腺的動脈', layer: 1, on: false},
  {id: 'context', en: 'Kidney, aorta and inferior vena cava', zh: '腎、主動脈與下腔靜脈', layer: 2, on: true},
  {id: 'wall', en: 'Adrenal gland (whole organ)', zh: '腎上腺（整體）', layer: 3, on: true},
  {id: 'surfaces', en: 'Surfaces of the gland', zh: '腎上腺的面', layer: 3, on: true},
  {id: 'cortex', en: 'Cortex: three zones', zh: '皮質：三個帶', layer: 4, on: false},
  {id: 'medulla', en: 'Medulla', zh: '髓質', layer: 5, on: false},
  {id: 'info', en: 'Capsule, cortex and superior arteries (card only)', zh: '被膜、皮質與上腎上腺動脈（只有資訊卡）', layer: -1, on: true},
];

const glandBlood: OrganCard['blood'] = {en: 'Three arteries on each side: the superior suprarenal arteries (from the inferior phrenic artery, several small branches), the middle suprarenal artery (from the aorta at the level of the superior mesenteric artery) and the inferior suprarenal artery (from the renal artery). One suprarenal vein leaves the gland.',
  zh: '每側有三組動脈：上腎上腺動脈（來自下膈動脈，有數條小分支）、中腎上腺動脈（在上腸繫膜動脈高度由主動脈發出）與下腎上腺動脈（來自腎動脈）；腎上腺靜脈只有一條離開腺體。'};
const glandNerve: OrganCard['nerve'] = {en: 'Preganglionic sympathetic fibres (T10–L1, through the greater and lesser splanchnic nerves and the coeliac plexus) reach the medulla without a relay: the medullary cells are modified postganglionic neurones.',
  zh: '節前交感纖維（第 10 胸髓到第 1 腰髓，經大、小內臟神經與腹腔叢）不經換神經元直接到髓質；髓質細胞相當於特化的節後神經元。'};

const SIDES = [{w: 'Left', zh: '左', side: 'left' as const}, {w: 'Right', zh: '右', side: 'right' as const}];
const side = (s: typeof SIDES[number], en: string, zh: string) => ({en: `${s.w} ${en}`, zh: `${s.zh}${zh}`});
const pair = (build: (s: typeof SIDES[number]) => OrganPartDef): OrganPartDef[] => SIDES.map(build);
const layerCard = (loc: [string, string], rel: [string, string], fn: [string, string]): OrganCard => ({loc: {en: loc[0], zh: loc[1]}, rel: {en: rel[0], zh: rel[1]}, blood: glandBlood, nerve: glandNerve, fn: {en: fn[0], zh: fn[1]}});

const parts: OrganPartDef[] = [
  ...pair(s => ({key: `${s.w} adrenal gland`, ...side(s, 'adrenal gland', '腎上腺'), group: 'wall', color: '#e6c34f', side: s.side,
    card: {
      loc: {en: `A small endocrine gland on the upper pole of the kidney, inside the renal fascia, at about T12–L1. ${s.side === 'right' ? 'The right gland is pyramidal (triangular).' : 'The left gland is crescent-shaped (semilunar).'} Each weighs about 4–5 g in an adult.`, zh: `位在腎上極、腎筋膜內，約在第 12 胸椎到第 1 腰椎的小型內分泌腺。${s.side === 'right' ? '右側呈錐形（三角形）。' : '左側呈新月形。'}成人每側約重 4 到 5 公克。`},
      rel: {en: s.side === 'right' ? 'In front and medially: the inferior vena cava; in front: the bare area of the liver; behind: the diaphragm (right crus); below: the upper pole of the right kidney.' : 'In front: the lesser sac and stomach above, the pancreas and splenic vessels below; behind: the left crus of the diaphragm; below and laterally: the upper pole of the left kidney.',
        zh: s.side === 'right' ? '前內側是下腔靜脈，前方是肝的裸區，後方是橫膈（右腳），下方是右腎上極。' : '前方上部隔著網膜囊是胃、下部是胰與脾血管，後方是左橫膈腳，下外側是左腎上極。'},
      blood: glandBlood, nerve: glandNerve,
      fn: {en: 'Makes corticosteroid hormones (aldosterone, cortisol, androgens) in the cortex and adrenaline and noradrenaline in the medulla.', zh: '皮質分泌皮質類固醇（醛固酮、皮質醇與雄性素），髓質分泌腎上腺素與正腎上腺素。'},
      links: [`${s.w} zona glomerulosa`, `${s.w} zona fasciculata`, `${s.w} zona reticularis`, `${s.w} adrenal medulla`, `${s.w} suprarenal vein`]},
  })),
  ...pair(s => ({key: `${s.w} anterior surface of adrenal gland`, ...side(s, 'anterior surface of adrenal gland', '腎上腺前面'), group: 'surfaces', color: '#86b6e0', side: s.side, mark: {host: `${s.w} adrenal gland`, channel: 'zone' as const, values: [1]},
    card: {
      loc: {en: 'The front surface of the gland, divided by a ridge from which the suprarenal vein emerges (the hilum of the gland).', zh: '腺體的前面，有一條嵴把它分開，腎上腺靜脈由嵴上離開（腺門）。'},
      rel: {en: s.side === 'right' ? 'Partly covered by the inferior vena cava medially and the bare area of the liver laterally; the peritoneum covers only a small upper part.' : 'Upper part: the lesser sac and the stomach; lower part: the pancreas and the splenic artery, with peritoneum over most of it.', zh: s.side === 'right' ? '內側被下腔靜脈蓋住，外側貼肝的裸區，腹膜只覆蓋上方一小部分。' : '上部貼網膜囊與胃，下部貼胰與脾動脈，大部分有腹膜覆蓋。'},
      blood: glandBlood, nerve: glandNerve, fn: {en: 'Where the suprarenal vein leaves the gland.', zh: '腎上腺靜脈由此離開腺體。'}, links: [`${s.w} adrenal gland`, `${s.w} suprarenal vein`]},
  })),
  ...pair(s => ({key: `${s.w} posterior surface of adrenal gland`, ...side(s, 'posterior surface of adrenal gland', '腎上腺後面'), group: 'surfaces', color: '#e6b8a6', side: s.side, mark: {host: `${s.w} adrenal gland`, channel: 'zone' as const, values: [2]},
    card: {
      loc: {en: 'The back surface of the gland, smooth and slightly concave.', zh: '腺體的後面，平滑、略凹。'},
      rel: {en: 'It rests on the crus of the diaphragm (medially) and the diaphragm (laterally), with the upper pole of the kidney below.', zh: '貼著橫膈腳（內側）與橫膈（外側），下方是腎上極。'},
      blood: glandBlood, nerve: glandNerve, fn: {en: 'Faces the diaphragm; the gland is held in the perirenal fat in front of it.', zh: '朝向橫膈，腺體被包在其前方的腎周脂肪中。'}, links: [`${s.w} adrenal gland`]},
  })),
  ...pair(s => ({key: `${s.w} renal surface of adrenal gland`, ...side(s, 'renal surface of adrenal gland', '腎上腺腎面'), group: 'surfaces', color: '#9ccf9a', side: s.side, mark: {host: `${s.w} adrenal gland`, channel: 'zone' as const, values: [3]},
    card: {
      loc: {en: 'The base of the gland, which faces down and laterally and rests on the upper pole of the kidney, often along the medial border of the kidney.', zh: '腺體的底面，朝向下外側，貼在腎上極，常沿著腎內側緣。'},
      rel: {en: 'The two organs lie in the same fascial compartment but are separated by perirenal fat, so the gland keeps its place if the kidney drops (a ptotic kidney) and moves with it only in the loose surrounding fat.', zh: '兩個器官同在腎筋膜內，但以腎周脂肪隔開；腎下垂時腎上腺不會跟著下移。'},
      blood: glandBlood, nerve: glandNerve, fn: {en: 'Contact surface with the kidney; the inferior suprarenal artery reaches the gland from the renal artery here.', zh: '與腎接觸的面；下腎上腺動脈由腎動脈在此到達腺體。'}, links: [`${s.w} adrenal gland`, `${s.w} inferior suprarenal artery`]},
  })),
  ...pair(s => ({key: `${s.w} zona glomerulosa`, ...side(s, 'zona glomerulosa', '腎上腺球狀帶'), group: 'cortex', color: '#e8903a', opacity: .55, side: s.side, schematic: true,
    card: layerCard(['The thin outermost zone of the cortex, just under the capsule (about 15 % of the cortex). Cells lie in rounded clusters. Schematic layer: its thickness is drawn as a fraction of the local thickness of the gland.', '皮質最外層、緊貼被膜的薄帶（約占皮質 15%），細胞排成圓團狀。示意層：厚度依腺體各處的厚度比例畫出。'],
      ['Under the capsule and outside the zona fasciculata.', '位在被膜之下、束狀帶之外。'], ['Makes mineralocorticoids, chiefly aldosterone, under the control of angiotensin II and potassium (not of ACTH): aldosterone keeps sodium and water in the body and lets potassium go.', '分泌礦物性皮質素，主要是醛固酮，受血管收縮素 II 與鉀離子調控（不受促腎上腺皮質素控制）；醛固酮使身體保留鈉與水、排出鉀。']),
  })),
  ...pair(s => ({key: `${s.w} zona fasciculata`, ...side(s, 'zona fasciculata', '腎上腺束狀帶'), group: 'cortex', color: '#f7e04a', opacity: .55, side: s.side, schematic: true,
    card: layerCard(['The thick middle zone of the cortex (about three quarters of it). Its cells lie in long straight columns between sinusoids and look foamy because they are full of lipid. Schematic layer.', '皮質中間最厚的一帶（約占四分之三），細胞排成長直柱，柱間是竇狀微血管，富含脂質所以呈泡沫狀。示意層。'],
      ['Between the zona glomerulosa outside and the zona reticularis inside.', '位在外側的球狀帶與內側的網狀帶之間。'], ['Makes glucocorticoids, chiefly cortisol, under the control of ACTH from the pituitary: cortisol raises blood sugar, damps inflammation and helps in stress.', '分泌糖皮質素，主要是皮質醇，受腦下垂體促腎上腺皮質素控制；皮質醇提高血糖、抑制發炎並協助應付壓力。']),
  })),
  ...pair(s => ({key: `${s.w} zona reticularis`, ...side(s, 'zona reticularis', '腎上腺網狀帶'), group: 'cortex', color: '#b5543a', opacity: .6, side: s.side, schematic: true,
    card: layerCard(['The innermost zone of the cortex, next to the medulla (about a tenth of the cortex). Its cells form a network of cords. Schematic layer.', '皮質最內層、緊貼髓質（約占皮質十分之一），細胞排成網狀的索。示意層。'],
      ['Between the zona fasciculata and the medulla.', '位在束狀帶與髓質之間。'], ['Makes weak androgens (such as dehydroepiandrosterone) and some glucocorticoids, again under the control of ACTH.', '分泌弱雄性素（如脫氫表雄固酮）與部分糖皮質素，同樣受促腎上腺皮質素控制。']),
  })),
  ...pair(s => ({key: `${s.w} adrenal medulla`, ...side(s, 'adrenal medulla', '腎上腺髓質'), group: 'medulla', color: '#6e2d3a', side: s.side, schematic: true,
    card: layerCard(['The central core of the gland (about a fifth of it), made of chromaffin cells that stain brown with chromium salts, with large veins running through it. It develops from neural crest, not from the same tissue as the cortex. Schematic core.', '腺體中央的核心（約占五分之一），由嗜鉻細胞組成，以鉻鹽染色呈褐色，其中有粗大的靜脈穿過；起源於神經嵴，與皮質來源不同。示意核心。'],
      ['Surrounded by the cortex on all sides; the blood that has passed through the cortex runs on through the medulla to the suprarenal vein.', '四周被皮質包住；流過皮質的血液再經髓質流向腎上腺靜脈。'], ['Releases adrenaline (about 80 %) and noradrenaline into the blood when the sympathetic nerves fire: the fight-or-flight response. A tumour of these cells is a phaeochromocytoma.', '交感神經興奮時把腎上腺素（約 80%）與正腎上腺素釋入血液，即戰或逃反應；這些細胞長腫瘤稱為嗜鉻細胞瘤。']),
  })),
  ...pair(s => ({key: `${s.w} middle suprarenal artery`, ...side(s, 'middle suprarenal artery', '中腎上腺動脈'), group: 'arteries', color: '#c0392b', side: s.side, quizSystem: 'arterial' as const,
    card: {course: {en: s.side === 'right' ? 'Arises from the side of the aorta at about the level of the superior mesenteric artery, runs laterally behind the inferior vena cava (on the right) and enters the gland.' : 'Arises from the side of the aorta at about the level of the superior mesenteric artery and runs laterally to the gland.', zh: s.side === 'right' ? '約在上腸繫膜動脈高度由主動脈側壁發出，向外經下腔靜脈後方（右側）進入腺體。' : '約在上腸繫膜動脈高度由主動脈側壁發出，向外走向腺體。'},
      rel: {en: 'It runs on the diaphragm (the crus) and is small, often only 1–2 mm wide.', zh: '走在橫膈（橫膈腳）表面，管徑很小，常只有 1 到 2 公釐。'}, blood: {en: 'A branch of the abdominal aorta.', zh: '腹主動脈的分支。'}, nerve: glandNerve, fn: {en: 'Supplies the gland together with the superior and inferior suprarenal arteries; the three form a rich network under the capsule.', zh: '與上、下腎上腺動脈一起供應腺體，三者在被膜下形成豐富的網。'}, links: [`${s.w} adrenal gland`]},
  })),
  ...pair(s => ({key: `${s.w} inferior suprarenal artery`, ...side(s, 'inferior suprarenal artery', '下腎上腺動脈'), group: 'arteries', color: '#d65a4a', side: s.side, quizSystem: 'arterial' as const,
    card: {course: {en: 'Arises from the renal artery near the hilum of the kidney and runs upwards and medially to the lower part of the gland.', zh: '在腎門附近由腎動脈發出，向上向內到腺體下部。'},
      rel: {en: 'It lies behind the renal vein and in front of the crus of the diaphragm.', zh: '位於腎靜脈後方、橫膈腳前方。'}, blood: {en: 'A branch of the renal artery.', zh: '腎動脈的分支。'}, nerve: glandNerve, fn: {en: 'Supplies the lower part of the gland and sends twigs to the renal pelvis and upper ureter.', zh: '供應腺體下部，並發小支到腎盂與輸尿管上段。'}, links: [`${s.w} adrenal gland`]},
  })),
  ...pair(s => ({key: `${s.w} inferior phrenic artery`, ...side(s, 'inferior phrenic artery', '下膈動脈'), group: 'arteries', color: '#a93226', side: s.side, quizSystem: 'arterial' as const,
    card: {course: {en: 'Arises from the aorta just above the coeliac trunk (or from the trunk itself) and runs up on the crus of the diaphragm; on the way it gives the superior suprarenal arteries, six to eight small branches to the upper part of the gland.', zh: '在腹腔動脈幹上方由主動脈發出（或來自腹腔動脈幹本身），沿橫膈腳上行；途中發出上腎上腺動脈，共六到八條小分支，到腺體上部。'},
      rel: {en: 'It lies on the diaphragm behind the peritoneum; the inferior phrenic vein follows it.', zh: '位在橫膈上、腹膜後，下膈靜脈與它伴行。'}, blood: {en: 'A branch of the abdominal aorta or of the coeliac trunk.', zh: '腹主動脈或腹腔動脈幹的分支。'}, nerve: {en: 'Sympathetic fibres follow the artery.', zh: '交感纖維隨動脈走行。'}, fn: {en: 'Supplies the diaphragm and, through the superior suprarenal arteries, the gland.', zh: '供應橫膈，並經上腎上腺動脈供應腺體。'}, links: [`${s.w} adrenal gland`]},
  })),
  ...pair(s => ({key: `${s.w} suprarenal vein`, ...side(s, 'suprarenal vein', '腎上腺靜脈'), group: 'veins', color: '#2e6fb0', side: s.side, quizSystem: 'venous' as const,
    card: {course: {en: s.side === 'right' ? 'A single short vein (about 1 cm) leaving the front of the gland and entering the inferior vena cava directly on its posterior wall.' : 'A longer vein that leaves the front of the gland, runs down in front of the left crus and is joined by the left inferior phrenic vein before it enters the left renal vein.', zh: s.side === 'right' ? '單一條短靜脈（約 1 公分），由腺體前面離開，直接注入下腔靜脈後壁。' : '較長的靜脈，由腺體前面離開，在左橫膈腳前方下行，與左下膈靜脈會合後注入左腎靜脈。'},
      rel: {en: 'It leaves from the hilum of the gland on the anterior surface; the right vein is short and difficult to clamp in surgery.', zh: '由腺體前面的腺門離開；右側靜脈短，手術時不易夾住。'}, blood: {en: 'Drains the cortex and the medulla, so the hormones reach the circulation through it.', zh: '引流皮質與髓質，荷爾蒙由它進入循環。'}, nerve: glandNerve, fn: {en: s.side === 'right' ? 'Carries the blood to the inferior vena cava.' : 'Carries the blood to the left renal vein.', zh: s.side === 'right' ? '把血液送入下腔靜脈。' : '把血液送入左腎靜脈。'}, links: [`${s.w} adrenal gland`]},
  })),
  ...pair(s => ({key: `${s.w} kidney`, ...side(s, 'kidney', '腎'), group: 'context', color: '#c98f86', opacity: .35, side: s.side, quiz: false,
    card: {loc: {en: 'The kidney lies below and behind the gland; its upper pole carries the gland like a cap.', zh: '腎在腺體的下後方，腎上極像帽子般戴著腺體。'}, rel: {en: 'Both lie in the perirenal fat inside the renal fascia.', zh: '兩者都在腎筋膜內的腎周脂肪中。'}, fn: {en: 'Shown only for orientation.', zh: '只作定位參考顯示。'}, links: [`${s.w} adrenal gland`]},
  })),
  {key: 'Abdominal aorta', en: 'Abdominal aorta', zh: '腹主動脈', group: 'context', color: '#b03a2e', opacity: .5, side: 'midline', quiz: false,
    card: {loc: {en: 'The aorta gives off the middle suprarenal arteries and the inferior phrenic arteries.', zh: '主動脈發出中腎上腺動脈與下膈動脈。'}, rel: {en: 'It lies in front of the vertebral bodies, between the two glands.', zh: '位在椎體前方，兩側腎上腺之間。'}, fn: {en: 'Shown only for orientation.', zh: '只作定位參考顯示。'}},
  },
  {key: 'Inferior vena cava', en: 'Inferior vena cava', zh: '下腔靜脈', group: 'context', color: '#2e6fb0', opacity: .5, side: 'midline', quiz: false,
    card: {loc: {en: 'The right suprarenal vein enters its posterior wall directly.', zh: '右腎上腺靜脈直接注入其後壁。'}, rel: {en: 'It lies in front of the right gland.', zh: '位在右腎上腺前方。'}, fn: {en: 'Shown only for orientation.', zh: '只作定位參考顯示。'}},
  },
  {key: 'Adrenal capsule', en: 'Adrenal capsule', zh: '腎上腺被膜', group: 'info', color: '#e7d6c9', cardOnly: true, side: 'midline',
    card: {loc: {en: 'A thin fibrous capsule round each gland, with the gland held in the perirenal fat and the renal fascia outside it.', zh: '每側腺體外有一層薄的纖維被膜，其外是腎周脂肪與腎筋膜。'}, rel: {en: 'Slender fibrous bands run from the capsule into the gland and carry the blood vessels.', zh: '有細的纖維束由被膜伸入腺體，攜帶血管。'}, fn: {en: 'Holds the gland and its shape; the arteries first form a network under the capsule before they enter the cortex.', zh: '維持腺體形狀；動脈先在被膜下形成網，再進入皮質。'}, links: ['Left adrenal gland', 'Right adrenal gland']},
  },
  {key: 'Adrenal cortex', en: 'Adrenal cortex', zh: '腎上腺皮質', group: 'info', color: '#f5c242', cardOnly: true, side: 'midline',
    card: {loc: {en: 'The outer part of the gland (about four fifths): from outside in the zona glomerulosa, zona fasciculata and zona reticularis, with a mnemonic of salt (aldosterone), sugar (cortisol) and sex (androgens).', zh: '腺體外層（約占五分之四）：由外向內是球狀帶、束狀帶與網狀帶，記憶口訣為鹽（醛固酮）、糖（皮質醇）、性（雄性素）。'}, rel: {en: 'It surrounds the medulla and develops from mesoderm.', zh: '包圍髓質，由中胚層發育而來。'}, fn: {en: 'Makes all the steroid hormones of the gland; lack of cortical hormones causes Addison disease, an excess of cortisol Cushing syndrome.', zh: '分泌腺體所有的類固醇荷爾蒙；皮質荷爾蒙不足造成愛迪生氏症，皮質醇過多造成庫欣氏症候群。'}, links: ['Left zona glomerulosa', 'Left zona fasciculata', 'Left zona reticularis', 'Right zona glomerulosa', 'Right zona fasciculata', 'Right zona reticularis']},
  },
  {key: 'Superior suprarenal arteries', en: 'Superior suprarenal arteries', zh: '上腎上腺動脈', group: 'info', color: '#a93226', cardOnly: true, side: 'midline',
    card: {course: {en: 'Six to eight small branches of the inferior phrenic artery on each side that reach the upper part of the gland (shown together as the inferior phrenic artery).', zh: '每側下膈動脈發出六到八條小分支，到腺體上部（模型中以下膈動脈一併顯示）。'}, rel: {en: 'They lie on the crus of the diaphragm.', zh: '走在橫膈腳表面。'}, blood: {en: 'Branches of the inferior phrenic artery.', zh: '下膈動脈的分支。'}, fn: {en: 'Supply the upper part of the gland.', zh: '供應腺體上部。'}, links: ['Left inferior phrenic artery', 'Right inferior phrenic artery']},
  },
];

export const ADRENAL: OrganDef = {
  id: 'adrenal', zh: '腎上腺', en: 'Adrenal gland', manifest: 'models/organ/adrenal/adrenal.json', groups, parts, coreGroups: ['wall', 'surfaces', 'cortex', 'medulla'], zonesDefault: true, glassGroups: ['wall'],
  presets: [
    {id: 'organ', en: 'Organ', zh: '器官', show: ['wall', 'surfaces', 'context', 'info'], zones: true},
    {id: 'layers', en: 'Layers', zh: '分層', show: ['wall', 'cortex', 'medulla'], glass: true, zones: false},
    {id: 'vessels', en: 'Vessels', zh: '血管', show: ['arteries', 'veins', 'context'], ghost: ['wall']},
    {id: 'overview', en: 'Overview', zh: '全部', show: ['wall', 'surfaces', 'cortex', 'medulla', 'arteries', 'veins', 'context', 'info'], glass: true, zones: true},
  ],
  peelNote: '由外而內：腎上腺靜脈 → 腎上腺的動脈 → 腎、主動脈與下腔靜脈 → 腎上腺外表面（被膜與各面） → 皮質三個帶 → 髓質。',
  scope: ['腎上腺的外表面（前面、後面、腎面標示在同一個模型上）是圖譜的腎上腺模型；被膜、皮質的三個帶與髓質是畫在腺體內部的示意層，各層的厚度依該處腺體的厚度比例畫出，不是實際組織切片。',
    '中、下腎上腺動脈、腎上腺靜脈與下膈動脈是圖譜既有的模型（上腎上腺動脈只有資訊卡，由下膈動脈的分支組成），腎、腹主動脈與下腔靜脈只作定位參考顯示。模型來源與授權見圖譜首頁的 Source & credits。'],
};
