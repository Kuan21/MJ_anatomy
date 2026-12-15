import type {OrganCard, OrganDef, OrganGroupDef, OrganPartDef} from '../organ-types';

/** Kidney detail mode (both kidneys). Meshes: scripts/organ-atlas/kidney.mjs. The calyces and the pelvis are schematic tubes; the pelvi-ureteric junction is a thin band on the pelvis.
 *  The perirenal fat, the renal fascia and the pararenal fat are schematic layers round the kidney (off at the start; preset Coverings). */
const groups: OrganGroupDef[] = [
  {id: 'coverings', en: 'Renal fascia and fat layers', zh: '腎筋膜與脂肪層', layer: 7, on: false},
  {id: 'wall', en: 'Kidney (whole organ)', zh: '腎（整體）', layer: 6, on: true},
  {id: 'cortex', en: 'Renal cortex and columns', zh: '腎皮質與腎柱', layer: 5, on: true},
  {id: 'medulla', en: 'Renal medulla: pyramids and papillae', zh: '腎髓質：錐體與乳頭', layer: 4, on: true},
  {id: 'collecting', en: 'Calyces and renal pelvis', zh: '腎盞與腎盂', layer: 3, on: true},
  {id: 'sinus', en: 'Renal sinus', zh: '腎竇', layer: 2, on: false},
  {id: 'trunks', en: 'Aorta and inferior vena cava', zh: '腹主動脈與下腔靜脈', layer: 0, on: false},
  {id: 'veins', en: 'Renal veins', zh: '腎靜脈', layer: 0, on: false},
  {id: 'arteries', en: 'Renal arteries', zh: '腎動脈', layer: 1, on: false},
  {id: 'context', en: 'Ureter and suprarenal gland', zh: '輸尿管與腎上腺', layer: 1, on: true},
  {id: 'info', en: 'Capsule, hilum and medulla (card only)', zh: '被膜、腎門與髓質（只有資訊卡）', layer: -1, on: true},
];

const kidneyBlood = {en: 'The renal artery (a branch of the abdominal aorta) divides at the hilum into anterior and posterior divisions and five segmental arteries. The renal vein leaves in front of the artery and drains to the inferior vena cava.',
  zh: '腎動脈（腹主動脈的分支）在腎門分成前、後兩支，再分出五條節段動脈；腎靜脈從腎門的前方離開，注入下腔靜脈。'};
const kidneyNerve = {en: 'Sympathetic fibres from T10–L1 through the renal plexus (around the renal artery); the vagus supplies a small parasympathetic part. Pain from the kidney and the upper ureter is felt in the loin and the flank.',
  zh: '交感纖維來自第 10 胸髓到第 1 腰髓，經腎動脈周圍的腎神經叢；迷走神經提供少量副交感。腎與上段輸尿管的疼痛感覺在腰部與側腹。'};
const noBlood = (en: string, zh: string): OrganCard['blood'] => ({en, zh});

const SIDES = [{w: 'Left', zh: '左', side: 'left' as const}, {w: 'Right', zh: '右', side: 'right' as const}];
const side = (s: typeof SIDES[number], en: string, zh: string) => ({en: `${s.w} ${en}`, zh: `${s.zh}${zh}`});
const pair = (build: (s: typeof SIDES[number]) => OrganPartDef): OrganPartDef[] => SIDES.map(build);
const where = (s: typeof SIDES[number]) => s.side === 'left' ? {en: 'The left kidney lies a little higher than the right, from about T12 to L3, behind the stomach, spleen and pancreatic tail.', zh: '左腎約在第 12 胸椎到第 3 腰椎，比右腎略高，前方有胃、脾與胰尾。'}
  : {en: 'The right kidney lies a little lower than the left, from about L1 to L3, behind the liver, the second part of the duodenum and the right colic flexure.', zh: '右腎約在第 1 到第 3 腰椎，比左腎略低，前方有肝、十二指腸降部與結腸右曲。'};

const parts: OrganPartDef[] = [
  ...pair(s => ({key: `${s.w} kidney`, ...side(s, 'kidney', '腎'), group: 'wall', color: '#c98f86', side: s.side,
    card: {
      loc: {en: `A bean-shaped organ of the retroperitoneum, about 11 cm long, on either side of the vertebral column against the posterior abdominal wall. ${where(s).en}`, zh: `位於腹膜後的豆形器官，長約 11 公分，在脊柱兩側貼著後腹壁。${where(s).zh}`},
      rel: {en: 'It lies in a fat-filled space inside the renal fascia: the suprarenal gland sits on its upper pole, and behind it are the diaphragm, psoas major, quadratus lumborum and transversus abdominis. The hilum faces forward and medially.', zh: '腎位在腎筋膜內的脂肪囊中，上極戴著腎上腺，後方是橫膈、腰大肌、腰方肌與腹橫肌；腎門朝向前內側。'},
      blood: kidneyBlood, nerve: kidneyNerve,
      fn: {en: 'Filters the blood, makes urine, controls water, electrolyte and acid–base balance, releases renin and erythropoietin and activates vitamin D.', zh: '過濾血液並製造尿液，調節水分、電解質與酸鹼平衡，並分泌腎素與紅血球生成素、活化維生素 D。'},
      links: [`${s.w} renal cortex`, `${s.w} renal pyramids`, `${s.w} renal pelvis`, `${s.w} ureter`]},
  })),
  ...pair(s => ({key: `${s.w} renal cortex`, ...side(s, 'renal cortex', '腎皮質'), group: 'cortex', color: '#d9a07c', side: s.side,
    card: {
      loc: {en: 'The outer zone of the kidney, a layer about 1 cm thick under the capsule that also reaches inwards between the pyramids as the renal columns.', zh: '腎的外層，在被膜之下約 1 公分厚，並向內伸入錐體之間形成腎柱。'},
      rel: {en: 'Outside: the fibrous capsule and perirenal fat. Inside: the bases of the pyramids (medullary rays pass from them into the cortex).', zh: '外側是纖維被膜與腎圍脂肪層；內側接錐體底部（髓放線由錐體底伸入皮質）。'},
      blood: {en: 'Interlobar arteries run in the columns, arcuate arteries arch over the bases of the pyramids, and interlobular arteries rise into the cortex to feed the glomeruli.', zh: '葉間動脈走在腎柱中，弓狀動脈橫過錐體底，小葉間動脈再向皮質上行，供應腎絲球。'},
      nerve: kidneyNerve,
      fn: {en: 'Contains the renal corpuscles (glomerulus and Bowman capsule) and the convoluted tubules, where blood is filtered and most of the filtrate is reabsorbed.', zh: '含有腎小體（腎絲球與鮑氏囊）與曲小管，血液在此過濾，大部分濾液在此再吸收。'},
      links: [`${s.w} renal columns`, `${s.w} renal pyramids`, `${s.w} kidney`]},
  })),
  ...pair(s => ({key: `${s.w} renal columns`, ...side(s, 'renal columns', '腎柱'), group: 'cortex', color: '#c78a63', side: s.side,
    card: {
      loc: {en: 'The cortex that dips down between neighbouring pyramids towards the renal sinus. Each column lies between two pyramids.', zh: '皮質向下伸入相鄰錐體之間、通往腎竇的部分，每一條腎柱位於兩個錐體之間。'},
      rel: {en: 'A pyramid and its overlying cortex form a renal lobe; the columns mark the borders between lobes. Their inner ends lie next to the minor calyces.', zh: '一個錐體加上它外面的皮質構成一個腎葉，腎柱就是腎葉之間的界線；內端靠近腎小盞。'},
      blood: {en: 'The interlobar arteries and veins pass through the columns on their way between the segmental vessels and the arcuate vessels.', zh: '葉間動脈與靜脈經由腎柱，往來於節段血管與弓狀血管之間。'},
      nerve: kidneyNerve,
      fn: {en: 'Carry the blood supply to the cortex and give the pyramids their support; they hold filtering tissue like the rest of the cortex.', zh: '帶來皮質的血液供應，並支撐錐體；組織與其餘皮質相同，含有過濾的構造。'},
      links: [`${s.w} renal cortex`, `${s.w} renal pyramids`]},
  })),
  ...pair(s => ({key: `${s.w} renal pyramids`, ...side(s, 'renal pyramids', '腎錐體'), group: 'medulla', color: '#a65e56', side: s.side,
    card: {
      loc: {en: 'About eight to ten cone-shaped masses of renal medulla (nine to ten in this model), with the broad base towards the cortex and the tip, the papilla, pointing into the renal sinus.', zh: '約八到十個圓錐形的腎髓質（本模型為九到十個），寬的底部朝向皮質，尖端是腎乳頭，伸向腎竇。'},
      rel: {en: 'Each pyramid is cut off from its neighbours by a renal column; the papilla of each pyramid is cupped by a minor calyx.', zh: '每個錐體與鄰近的錐體以腎柱隔開；每個錐體的乳頭被一個腎小盞包住。'},
      blood: {en: 'Straight arterioles (vasa recta) from the arcuate arteries run down into the pyramid and the veins return the same way.', zh: '弓狀動脈發出的直小動脈（直血管）向下進入錐體，靜脈沿同一路徑返回。'},
      nerve: kidneyNerve,
      fn: {en: 'Straight tubules (loops of Henle and collecting ducts) concentrate the urine; the collecting ducts empty at the papilla.', zh: '直走的小管（亨利氏環與集尿管）在此濃縮尿液，集尿管在乳頭開口。'},
      links: [`${s.w} renal papillae`, `${s.w} renal columns`, `${s.w} minor calyces`]},
  })),
  ...pair(s => ({key: `${s.w} renal papillae`, ...side(s, 'renal papillae', '腎乳頭'), group: 'medulla', color: '#e0c2a0', side: s.side,
    card: {
      loc: {en: 'The rounded tip of each renal pyramid, projecting into a minor calyx. Its surface, the area cribrosa, is pierced by the openings of the collecting ducts.', zh: '每個腎錐體的圓形尖端，伸入一個腎小盞；表面的篩狀區有集尿管的開口。'},
      rel: {en: 'Cupped by a minor calyx; two or three neighbouring papillae can share one calyx in some kidneys.', zh: '被腎小盞包住；有些腎臟兩、三個相鄰的乳頭共用一個小盞。'},
      blood: {en: 'Small branches of the vasa recta and the papillary capillary network.', zh: '直血管的小分支與乳頭的微血管網。'},
      nerve: kidneyNerve,
      fn: {en: 'Releases the finished urine from the collecting ducts into the minor calyx.', zh: '把集尿管中成形的尿液排入腎小盞。'},
      links: [`${s.w} renal pyramids`, `${s.w} minor calyces`]},
  })),
  ...pair(s => ({key: `${s.w} minor calyces`, ...side(s, 'minor calyces', '腎小盞'), group: 'collecting', color: '#f0cf7a', side: s.side, schematic: true,
    card: {
      course: {en: 'Cup-shaped tubes, one over each papilla (or over a few), that collect the urine and lead into a major calyx. They lie in the renal sinus, in front of and behind the branches of the renal vessels.', zh: '呈杯狀的短管，每個乳頭（或相鄰的幾個乳頭）上各有一個，收集尿液並通入腎大盞；位在腎竇內、腎血管分支的前後。'},
      rel: {en: 'Peristaltic waves begin here: the walls contain smooth muscle, which pushes urine on to the major calyx. A fornix surrounds the papilla.', zh: '蠕動波由這裡開始：壁內有平滑肌，把尿液推向腎大盞；乳頭周圍有穹窿部。'},
      blood: noBlood('Branches of the renal artery (segmental and interlobar branches) and the corresponding veins.', '腎動脈（節段支與葉間支）的分支，及對應的靜脈。'),
      nerve: kidneyNerve,
      fn: {en: 'Collect the urine from the papillae. Kidney stones can lodge at the narrow neck of a calyx.', zh: '收集乳頭排出的尿液；腎結石可卡在腎盞較窄的頸部。'},
      links: [`${s.w} renal papillae`, `${s.w} major calyces`]},
  })),
  ...pair(s => ({key: `${s.w} major calyces`, ...side(s, 'major calyces', '腎大盞'), group: 'collecting', color: '#e8b04a', side: s.side, schematic: true,
    card: {
      course: {en: 'Two or three wide tubes (an upper, a middle and a lower one) formed by the union of several minor calyces; they run through the renal sinus and join to make the renal pelvis.', zh: '由數個腎小盞合成的兩、三條較寬的管（上、中、下各一），走過腎竇，匯合成腎盂。'},
      rel: {en: 'They lie behind the renal vein and artery in the sinus and are surrounded by sinus fat; the upper and lower ones are longer and narrower than the middle one.', zh: '在腎竇內位於腎靜脈與腎動脈後方，周圍有竇內脂肪；上、下大盞比中間的長而窄。'},
      blood: noBlood('Branches of the renal artery and the renal vein.', '腎動脈與腎靜脈的分支。'),
      nerve: kidneyNerve,
      fn: {en: 'Carry urine from the minor calyces to the renal pelvis.', zh: '把尿液由腎小盞送到腎盂。'},
      links: [`${s.w} minor calyces`, `${s.w} renal pelvis`]},
  })),
  ...pair(s => ({key: `${s.w} renal pelvis`, ...side(s, 'renal pelvis', '腎盂'), group: 'collecting', color: '#d99a2e', side: s.side, schematic: true,
    card: {
      course: {en: 'The funnel-shaped expansion of the upper end of the ureter, formed by the major calyces. It leaves the kidney through the hilum, behind the renal vein and artery, and narrows into the ureter at the pelvi-ureteric junction. It may lie partly inside the sinus and partly outside the kidney.', zh: '輸尿管上端的漏斗狀擴大處，由腎大盞匯合而成；經腎門離開腎，位在腎靜脈與腎動脈的後方，在腎盂輸尿管連接部縮窄成輸尿管；可部分在腎竇內、部分在腎外。'},
      rel: {en: 'Behind it: psoas major. In front: the renal vessels and, on the right, the second part of the duodenum.', zh: '後方是腰大肌；前方是腎血管，右側還有十二指腸降部。'},
      blood: noBlood('Renal artery (the pelvic branches and the ureteric branch) and the matching veins.', '腎動脈（盂支與輸尿管支）及相應的靜脈。'),
      nerve: kidneyNerve,
      fn: {en: 'Collects urine from the major calyces and passes it to the ureter by peristalsis. Pelvic enlargement (hydronephrosis) usually follows a block at the junction.', zh: '收集腎大盞的尿液並以蠕動送入輸尿管；連接部阻塞時，腎盂會脹大（水腎）。'},
      links: [`${s.w} major calyces`, `${s.w} pelvi-ureteric junction`, `${s.w} ureter`]},
  })),
  ...pair(s => ({key: `${s.w} pelvi-ureteric junction`, ...side(s, 'pelvi-ureteric junction', '腎盂輸尿管連接部'), group: 'collecting', color: '#ff7043', side: s.side, schematic: true, term: true,
    mark: {host: `${s.w} renal pelvis`, channel: 'line' as const, values: [1]},
    card: {
      loc: {en: 'The place where the funnel of the renal pelvis narrows into the ureter, at the level of the lower pole of the hilum (about L2).', zh: '腎盂的漏斗縮窄成輸尿管之處，約在腎門下緣的高度（第 2 腰椎）。'},
      rel: {en: 'It lies in front of the psoas major and the transverse process of L2–L3, with the gonadal vessels crossing in front of the ureter just below.', zh: '位在腰大肌與第 2、3 腰椎橫突之前；其下不遠，生殖腺血管從輸尿管前方越過。'},
      blood: noBlood('The lower branches of the renal artery and the veins that accompany them.', '腎動脈的下方分支與伴行的靜脈。'),
      nerve: kidneyNerve,
      fn: {en: 'The first of the three narrow places of the ureter (the others are where it crosses the pelvic brim and where it enters the bladder). Stones and congenital narrowing at this level cause hydronephrosis.', zh: '輸尿管三個狹窄處的第一個（另兩處在越過骨盆緣處與進入膀胱處）；這裡的結石或先天狹窄會造成水腎。'},
      links: [`${s.w} renal pelvis`, `${s.w} ureter`]},
  })),
  ...pair(s => ({key: `${s.w} renal sinus`, ...side(s, 'renal sinus', '腎竇'), group: 'sinus', color: '#e7d29f', opacity: .35, side: s.side,
    card: {
      loc: {en: 'The fat-filled cavity inside the kidney that opens at the hilum on the medial side.', zh: '腎內充滿脂肪的腔隙，在內側的腎門處開口。'},
      contents: {en: 'The renal pelvis and calyces, the branches of the renal artery and vein, lymphatics, nerves and fat. From front to back at the hilum: renal vein, renal artery, renal pelvis.', zh: '腎盂與腎盞、腎動脈與腎靜脈的分支、淋巴管、神經與脂肪；在腎門由前向後依序是腎靜脈、腎動脈、腎盂。'},
      rel: {en: 'Walls of the sinus are the renal columns and the sides of the pyramids; the papillae project into it.', zh: '腎竇的壁是腎柱與錐體的側面，乳頭伸入其中。'},
      blood: kidneyBlood, nerve: kidneyNerve,
      fn: {en: 'Protects and cushions the collecting system and gives the vessels room to branch.', zh: '保護並緩衝集尿系統，也讓血管有空間分支。'},
      links: [`${s.w} renal pelvis`, `${s.w} kidney`]},
  })),
  ...pair(s => ({key: `${s.w} ureter`, ...side(s, 'ureter', '輸尿管'), group: 'context', color: '#e8c77a', side: s.side, quiz: false,
    card: {
      course: {en: 'A muscular tube about 25 cm long that runs down on the psoas major behind the peritoneum, crosses the pelvic brim in front of the iliac vessels and enters the bladder obliquely.', zh: '約 25 公分長的肌性管，沿腰大肌表面在腹膜後下行，越過骨盆緣時走在髂血管前方，再斜行進入膀胱。'},
      blood: noBlood('Renal, gonadal and common iliac arteries above; vesical arteries below.', '上段來自腎動脈、生殖腺動脈與總髂動脈；下段來自膀胱動脈。'),
      nerve: kidneyNerve, fn: {en: 'Carries urine from the renal pelvis to the bladder by peristalsis.', zh: '以蠕動把尿液由腎盂送到膀胱。'}, links: [`${s.w} renal pelvis`]},
  })),
  ...pair(s => ({key: `${s.w} suprarenal gland`, ...side(s, 'suprarenal gland', '腎上腺'), group: 'context', color: '#e6c34f', side: s.side, quiz: false,
    card: {
      loc: {en: 'A small gland capping the upper pole of the kidney inside the renal fascia; the right one is pyramidal, the left crescent-shaped.', zh: '戴在腎上極的小腺體，位在腎筋膜內；右側呈錐形，左側呈新月形。'},
      blood: noBlood('Superior, middle and inferior suprarenal arteries; a single suprarenal vein.', '腎上腺上、中、下動脈；一條腎上腺靜脈。'),
      nerve: {en: 'Preganglionic sympathetic fibres reach the medulla directly.', zh: '節前交感纖維直接到髓質。'}, fn: {en: 'Cortex: corticosteroids and aldosterone. Medulla: adrenaline and noradrenaline.', zh: '皮質分泌皮質類固醇與醛固酮；髓質分泌腎上腺素與正腎上腺素。'}, links: [`${s.w} kidney`]},
  })),
  ...pair(s => ({key: `${s.w} perirenal fat`, ...side(s, 'perirenal fat', '腎圍脂肪層'), group: 'coverings', color: '#f2d98a', opacity: .4, side: s.side, schematic: true,
    card: {
      loc: {en: 'The fat that lies directly round the kidney, inside the renal fascia and outside the fibrous capsule. It is thickest along the borders and round the poles, and through the hilum it is continuous with the fat of the renal sinus.', zh: '緊貼在腎周圍的脂肪，位在腎筋膜之內、纖維被膜之外；沿腎的邊緣與上、下極最厚，並經腎門與腎竇內的脂肪相連。'},
      rel: {en: 'It also surrounds the suprarenal gland, with a thin fibrous septum between gland and kidney. The renal vessels and the upper ureter run through it at the hilum. Outside it lie the renal fascia and then the pararenal fat.', zh: '也包住腎上腺，腺體與腎之間有一層薄的纖維隔；腎血管與上段輸尿管在腎門附近穿行其中。外面依序是腎筋膜與腎旁脂肪層。'},
      fn: {en: 'Cushions the kidney and helps to hold it in place; when it is scanty, for example after rapid weight loss, the kidney may sink (nephroptosis). Blood, urine or pus that escapes round the kidney is held in this space at first.', zh: '緩衝並協助固定腎臟；脂肪很少時（例如快速消瘦後），腎可能下垂。腎周圍的出血、尿液外滲或膿液，起初會局限在這個空間內。'},
      note: {en: 'Schematic: drawn as a translucent layer 5–10 mm thick round the kidney and the suprarenal gland, thinner where neighbouring organs press close.', zh: '示意：畫成包住腎與腎上腺、厚約 5 到 10 毫米的半透明層；鄰近器官貼近處較薄。'},
      links: [`${s.w} kidney`, `${s.w} renal fascia`, `${s.w} pararenal fat`, `${s.w} suprarenal gland`]},
  })),
  ...pair(s => ({key: `${s.w} renal fascia`, ...side(s, 'renal fascia', '腎筋膜'), group: 'coverings', color: '#b9bfd6', opacity: .7, side: s.side, schematic: true,
    card: {
      loc: {en: 'A membranous sheath, made of condensed extraperitoneal connective tissue, round the perirenal fat, the kidney and the suprarenal gland. It has an anterior and a posterior layer.', zh: '包住腎圍脂肪層、腎與腎上腺的膜性鞘，由腹膜外結締組織增厚而成，分為前、後兩層。'},
      rel: {en: 'The two layers join above the suprarenal gland and along the lateral border of the kidney (laterally the joined layers continue as the lateroconal fascia). Medially the anterior layer passes in front of the renal vessels towards the aorta and the inferior vena cava, and the posterior layer blends with the fascia on psoas major. Below the kidney the layers stay loosely apart round the ureter, so the sheath is open downwards.', zh: '兩層在腎上腺上方與腎的外側緣相連（相連後向外側延續為側錐筋膜）；內側，前層經腎血管前方伸向主動脈與下腔靜脈，後層與腰大肌表面的筋膜相融合；在腎下方，兩層沿輸尿管鬆散分開，所以筋膜鞘向下開放。'},
      fn: {en: 'Keeps the kidney and its fat together as one unit. The suprarenal gland lies in its own compartment, so it stays in place when a kidney sinks. Because the sheath is open below, fluid round the kidney can track downwards along the ureter.', zh: '把腎與周圍脂肪包成一個單位；腎上腺位於自己的隔間，腎下垂時腺體仍留在原位。因為筋膜鞘向下開放，腎周圍的液體可沿輸尿管向下延伸。'},
      note: {en: 'Schematic: the anterior and posterior layers are drawn as one thin sheet on the perirenal fat, with an opening inferomedially where the renal vessels and the ureter pass; the parts that run on towards the great vessels and onto psoas major are not drawn.', zh: '示意：前、後兩層畫成貼在腎圍脂肪層外的一片薄膜，內下方留出腎血管與輸尿管通過的開口；伸向大血管與腰大肌的部分沒有畫出。'},
      links: [`${s.w} perirenal fat`, `${s.w} pararenal fat`, `${s.w} kidney`, `${s.w} suprarenal gland`]},
  })),
  ...pair(s => ({key: `${s.w} pararenal fat`, ...side(s, 'pararenal fat', '腎旁脂肪層'), group: 'coverings', color: '#e8b45c', opacity: .55, side: s.side, schematic: true,
    card: {
      loc: {en: 'Fat outside the renal fascia, mainly behind and lateral to the kidney: it lies between the posterior layer of the renal fascia and the fascia covering quadratus lumborum and psoas major (the posterior pararenal space).', zh: '腎筋膜外面的脂肪，主要在腎的後方與外側，介於腎筋膜後層與覆蓋腰方肌、腰大肌的筋膜之間（後腎旁間隙）。'},
      rel: {en: 'Laterally it is continuous with the extraperitoneal fat of the flank. The space in front of the renal fascia (the anterior pararenal space) holds the pancreas, most of the duodenum and the ascending and descending colon rather than a pad of fat.', zh: '向外側與側腹的腹膜外脂肪相連；腎筋膜前方的空間（前腎旁間隙）內有胰、大部分十二指腸與升、降結腸，而不是脂肪墊。'},
      fn: {en: 'Forms the outer cushion on which the kidney rests against the posterior abdominal wall; in an approach from behind it is the layer met just before the renal fascia.', zh: '是腎靠在後腹壁上的外層緩衝；由背側進入時，會先經過這層脂肪才到腎筋膜。'},
      note: {en: 'Schematic: drawn behind and lateral to the renal fascia, at most about 9 mm thick, thinning out towards the front, the poles and the midline.', zh: '示意：畫在腎筋膜的後方與外側，最厚約 9 毫米，向前方、上下極與中線逐漸變薄。'},
      links: [`${s.w} renal fascia`, `${s.w} perirenal fat`, `${s.w} kidney`]},
  })),
  {key: 'Renal capsule', en: 'Renal capsule', zh: '腎被膜', group: 'info', color: '#e7d6c9', cardOnly: true, side: 'midline',
    card: {
      loc: {en: 'A thin, tough, smooth layer of fibrous tissue that closely wraps the kidney and continues into the hilum to line the sinus.', zh: '緊貼腎表面、薄而堅韌光滑的纖維層，在腎門處延續到腎竇內壁。'},
      rel: {en: 'Outside it: the perirenal fat, then the renal fascia and the pararenal fat. It strips easily from a healthy kidney.', zh: '外面依序是腎圍脂肪層、腎筋膜與腎旁脂肪層；健康的腎，被膜容易剝離。'},
      fn: {en: 'Keeps the shape of the kidney and limits swelling.', zh: '維持腎的形狀並限制腫脹。'}, links: ['Left kidney', 'Right kidney']},
  },
  {key: 'Renal medulla', en: 'Renal medulla', zh: '腎髓質', group: 'info', color: '#a65e56', cardOnly: true, side: 'midline',
    members: ['Left renal pyramids', 'Right renal pyramids', 'Left renal papillae', 'Right renal papillae'],
    card: {
      loc: {en: 'The inner zone of the kidney, made of the renal pyramids; the cortex surrounds it and dips between the pyramids as the columns.', zh: '腎的內層，由腎錐體組成；皮質包圍它，並在錐體之間下伸成腎柱。'},
      rel: {en: 'Outside it lies the cortex; each pyramid ends in a papilla that is cupped by a minor calyx.', zh: '外側是皮質；每個錐體的尖端是乳頭，被一個腎小盞包住。'},
      blood: {en: 'Straight arterioles (vasa recta) from the arcuate arteries.', zh: '來自弓狀動脈的直小動脈（直血管）。'},
      fn: {en: 'Concentrates the urine with the loops of Henle and the collecting ducts, using the salt gradient that builds up towards the papillae.', zh: '以亨利氏環與集尿管，借著向乳頭遞增的鹽分梯度濃縮尿液。'},
      links: ['Left renal pyramids', 'Right renal pyramids', 'Left renal papillae', 'Right renal papillae']},
  },
  {key: 'Right renal hilum', en: 'Right renal hilum', zh: '右腎門', group: 'info', color: '#e7d29f', cardOnly: true, side: 'right',
    members: ['Right renal sinus', 'Right renal pelvis'],
    card: {
      loc: {en: 'The vertical slit on the medial border of the kidney, at about L1–L2 (the transpyloric plane passes close by), through which the vessels, the pelvis, nerves and lymphatics enter and leave the sinus.', zh: '腎內側緣的垂直裂口，約在第 1、2 腰椎（幽門平面附近），血管、腎盂、神經與淋巴管由此進出腎竇。'},
      contents: {en: 'From front to back: renal vein, renal artery (and its branches), renal pelvis.', zh: '由前向後依序為腎靜脈、腎動脈（及其分支）、腎盂。'},
      rel: {en: 'It faces forwards and medially and lies in front of the psoas major; on the left the splenic vein and the pancreas pass in front of it.', zh: '腎門朝向前內側，位於腰大肌之前；左側有脾靜脈與胰從前方經過。'},
      nerve: kidneyNerve,
      links: ['Right renal sinus', 'Right renal vein', 'Right renal artery', 'Right renal pelvis']},
  },
  {key: 'Left renal hilum', en: 'Left renal hilum', zh: '左腎門', group: 'info', color: '#e7d29f', cardOnly: true, side: 'left',
    members: ['Left renal sinus', 'Left renal pelvis'],
    card: {
      loc: {en: 'The vertical slit on the medial border of the kidney, at about L1–L2 (the transpyloric plane passes close by), through which the vessels, the pelvis, nerves and lymphatics enter and leave the sinus.', zh: '腎內側緣的垂直裂口，約在第 1、2 腰椎（幽門平面附近），血管、腎盂、神經與淋巴管由此進出腎竇。'},
      contents: {en: 'From front to back: renal vein, renal artery (and its branches), renal pelvis.', zh: '由前向後依序為腎靜脈、腎動脈（及其分支）、腎盂。'},
      rel: {en: 'It faces forwards and medially and lies in front of the psoas major; on the left the splenic vein and the pancreas pass in front of it.', zh: '腎門朝向前內側，位於腰大肌之前；左側有脾靜脈與胰從前方經過。'},
      nerve: kidneyNerve,
      links: ['Left renal sinus', 'Left renal vein', 'Left renal artery', 'Left renal pelvis']},
  },
];

const arteryCard = (course: [string, string], rel: [string, string], fn: [string, string]): OrganCard => ({course: {en: course[0], zh: course[1]}, rel: {en: rel[0], zh: rel[1]}, blood: {en: 'A branch of the abdominal aorta (the renal artery arises at about L1–L2, below the superior mesenteric artery); each kidney receives about a fifth of the cardiac output.', zh: '腹主動脈的分支（腎動脈約在第 1、2 腰椎處，於上腸繫膜動脈起點下方發出）；兩腎合計接受約五分之一的心輸出量。'}, nerve: kidneyNerve, fn: {en: fn[0], zh: fn[1]}});
const hilumOrder: [string, string] = ['At the hilum the order from front to back is renal vein, renal artery, renal pelvis.', '在腎門由前向後依序是腎靜脈、腎動脈、腎盂。'];
const vessels: OrganPartDef[] = [
  ...pair(s => ({key: `${s.w} renal artery`, ...side(s, 'renal artery', '腎動脈'), group: 'arteries', color: '#c0392b', side: s.side, quizSystem: 'arterial' as const,
    card: arteryCard(['Leaves the aorta at the side, runs outwards behind the renal vein and divides at the hilum into an anterior and a posterior division. ' + (s.side === 'right' ? 'The right artery is longer: it passes behind the inferior vena cava.' : 'The left artery is shorter and passes behind the left renal vein.'), '由主動脈側壁發出，在腎靜脈後方向外走，到腎門分成前支與後支。' + (s.side === 'right' ? '右腎動脈較長，從下腔靜脈後方通過。' : '左腎動脈較短，從左腎靜脈後方通過。')],
      hilumOrder, ['Brings blood to the kidney; the first branches (inferior suprarenal and ureteric) are given off before and at the hilum.', '把血液送到腎；下腎上腺動脈與輸尿管支在腎門前後發出。']),
  })),
  ...pair(s => ({key: `${s.w} anterior division of renal artery`, ...side(s, 'anterior division of renal artery', '腎動脈前支'), group: 'arteries', color: '#d65a4a', side: s.side, quizSystem: 'arterial' as const,
    card: arteryCard(['The larger of the two divisions; it passes in front of the renal pelvis and gives the superior, anterior superior, anterior inferior and inferior segmental arteries.', '兩支中較粗的一支，經腎盂前方，發出上段、上前段、下前段與下段動脈。'],
      ['It lies between the renal vein (in front) and the renal pelvis (behind).', '位於腎靜脈（前）與腎盂（後）之間。'], ['Supplies most of the kidney: the anterior part and both poles.', '供應腎的大部分：前部與上下兩極。']),
  })),
  ...pair(s => ({key: `${s.w} posterior division of renal artery`, ...side(s, 'posterior division of renal artery', '腎動脈後支'), group: 'arteries', color: '#a93226', side: s.side, quizSystem: 'arterial' as const,
    card: arteryCard(['The smaller division; it runs behind the renal pelvis and becomes the posterior segmental artery.', '較細的一支，經腎盂後方，延續為後段動脈。'],
      ['It lies behind the renal pelvis.', '位於腎盂後方。'], ['Supplies the middle part of the posterior surface.', '供應腎後面中段。']),
  })),
  ...pair(s => ({key: `${s.w} superior segmental artery`, ...side(s, 'superior segmental artery', '上節段動脈'), group: 'arteries', color: '#e0705f', side: s.side, quizSystem: 'arterial' as const,
    card: arteryCard(['A segmental branch of the anterior division that goes to the upper pole; segmental arteries are end arteries, with no anastomoses between segments.', '腎動脈前支的節段分支，走向上極；節段動脈是終動脈，各節段之間沒有吻合。'],
      ['It enters the sinus above the renal pelvis and the major calyx of the upper pole.', '在腎盂與上大盞上方進入腎竇。'], ['Supplies the upper (superior) segment of the kidney.', '供應腎的上節段。']),
  })),
  ...pair(s => ({key: `${s.w} inferior segmental artery`, ...side(s, 'inferior segmental artery', '下節段動脈'), group: 'arteries', color: '#e0705f', side: s.side, quizSystem: 'arterial' as const,
    card: arteryCard(['A segmental branch of the anterior division that goes to the lower pole; it is an end artery.', '腎動脈前支的節段分支，走向下極，是終動脈。'],
      ['It enters the sinus below the renal pelvis; it can give the ureteric branch.', '在腎盂下方進入腎竇，可發出輸尿管支。'], ['Supplies the lower (inferior) segment of the kidney.', '供應腎的下節段。']),
  })),
  ...pair(s => ({key: `${s.w} posterior segmental artery`, ...side(s, 'posterior segmental artery', '後節段動脈'), group: 'arteries', color: '#b8483a', side: s.side, quizSystem: 'arterial' as const,
    card: arteryCard(['The continuation of the posterior division; it runs behind the renal pelvis and supplies the posterior segment. It is an end artery.', '腎動脈後支的延續，經腎盂後方，供應後節段，是終動脈。'],
      ['A relatively avascular plane lies between the territories of the anterior and posterior divisions, a little behind the lateral border; surgeons use it for incisions into the kidney.', '前支與後支供應區之間在外側緣稍後方有相對少血管的面，腎切開時常沿此面進入。'], ['Supplies the posterior segment of the kidney.', '供應腎的後節段。']),
  })),
  ...pair(s => ({key: `${s.w} ureteric branch of renal artery`, ...side(s, 'ureteric branch of renal artery', '腎動脈輸尿管支'), group: 'arteries', color: '#cf6a58', side: s.side, quizSystem: 'arterial' as const,
    card: arteryCard(['A small branch from the renal artery (or a segmental artery) that runs down along the upper ureter and anastomoses with the gonadal and common iliac branches.', '從腎動脈（或節段動脈）發出的小分支，沿輸尿管上段下行，與生殖腺動脈及總髂動脈的分支吻合。'],
      ['It reaches the ureter in the fat behind the renal pelvis.', '在腎盂後方的脂肪中到達輸尿管。'], ['Supplies the renal pelvis and the upper ureter.', '供應腎盂與輸尿管上段。']),
  })),
  ...pair(s => ({key: `${s.w} renal vein`, ...side(s, 'renal vein', '腎靜脈'), group: 'veins', color: '#2e6fb0', side: s.side, quizSystem: 'venous' as const,
    card: {
      course: {en: 'Leaves the hilum in front of the renal artery and runs medially to the inferior vena cava. ' + (s.side === 'left' ? 'The left vein is longer (about 7.5 cm): it passes in front of the aorta just below the superior mesenteric artery and receives the left suprarenal, inferior phrenic and gonadal veins.' : 'The right vein is short (about 2.5 cm) and has no tributaries of this kind; the right gonadal vein enters the inferior vena cava directly.'),
        zh: '由腎門在腎動脈前方離開，向內走入下腔靜脈。' + (s.side === 'left' ? '左腎靜脈較長（約 7.5 公分），在上腸繫膜動脈起點稍下方越過主動脈前方，並接受左腎上腺靜脈、下膈靜脈與生殖腺靜脈。' : '右腎靜脈很短（約 2.5 公分），沒有這類屬支，右生殖腺靜脈直接注入下腔靜脈。')},
      rel: {en: hilumOrder[0], zh: hilumOrder[1]},
      blood: {en: 'Drains the kidney through the interlobar, arcuate and interlobular veins, which have the same names as the arteries.', zh: '腎的血液經葉間靜脈、弓狀靜脈與小葉間靜脈回流，名稱與動脈相對應。'},
      nerve: kidneyNerve,
      fn: {en: 'Returns the filtered blood to the inferior vena cava. A raised pressure here causes varicocele on the left side, because the left testicular vein enters it at a right angle.', zh: '把過濾後的血液送回下腔靜脈；這裡壓力升高時，左側生殖腺靜脈以直角注入，因此左側容易出現精索靜脈曲張。'},
      links: [`${s.w} renal artery`, `${s.w} kidney`]},
  })),
];

const trunks: OrganPartDef[] = [
  {key: 'Abdominal aorta', en: 'Abdominal aorta', zh: '腹主動脈', group: 'trunks', color: '#b03a2e', opacity: .3, side: 'midline', quiz: false,
    card: {loc: {en: 'The aorta in front of the vertebral column at about L1–L2, the vessel from which each renal artery leaves at a right angle just below the superior mesenteric artery; shown faintly, only for orientation.', zh: '在第 1、2 腰椎高度位於脊柱前方的主動脈；左右腎動脈在上腸繫膜動脈起點稍下方，各自由它的側壁成直角發出；以淡色顯示，只作定位。'},
      rel: {en: 'The left renal vein crosses in front of it, just below the origin of the superior mesenteric artery, and the right renal artery passes behind the inferior vena cava to reach the right kidney.', zh: '左腎靜脈從它的前方越過（在上腸繫膜動脈起點稍下方），右腎動脈從下腔靜脈後方通過，到達右腎。'},
      fn: {en: 'Trunk of the renal arteries.', zh: '腎動脈的主幹。'}, links: ['Left renal artery', 'Right renal artery']},
  },
  {key: 'Inferior vena cava', en: 'Inferior vena cava', zh: '下腔靜脈', group: 'trunks', color: '#2e6fb0', opacity: .3, side: 'midline', quiz: false,
    card: {loc: {en: 'The great vein on the right of the aorta, which receives the renal veins at about L1–L2; shown faintly, only for orientation.', zh: '位於主動脈右側的大靜脈，約在第 1、2 腰椎高度接受腎靜脈；以淡色顯示，只作定位。'},
      rel: {en: 'The right renal artery passes behind it; the left renal vein, which is longer, crosses in front of the aorta before it enters.', zh: '右腎動脈從它後方通過；較長的左腎靜脈越過主動脈前方後才注入它。'},
      fn: {en: 'Trunk of the renal veins.', zh: '腎靜脈的主幹。'}, links: ['Left renal vein', 'Right renal vein']},
  },
];
const ALL_PARTS: OrganPartDef[] = [...parts.filter(p => p.group !== 'context' && p.group !== 'info'), ...vessels, ...trunks, ...parts.filter(p => p.group === 'context' || p.group === 'info')];

export const KIDNEY: OrganDef = {
  id: 'kidney', zh: '腎', en: 'Kidney', manifest: 'models/organ/kidney/kidney.json', groups, parts: ALL_PARTS, partCuts: true, coreGroups: ['wall', 'cortex', 'medulla', 'collecting', 'sinus'], glassGroups: ['wall', 'cortex'],
  presets: [
    {id: 'organ', en: 'Organ', zh: '器官', show: ['wall', 'cortex', 'medulla', 'collecting', 'context', 'info']},
    {id: 'inside', en: 'Inside', zh: '內部', show: ['medulla', 'collecting', 'sinus'], ghost: ['wall']},
    {id: 'vessels', en: 'Vessels', zh: '血管', show: ['arteries', 'veins', 'trunks'], ghost: ['wall']},
    {id: 'hilum', en: 'Hilum', zh: '腎門', show: ['veins', 'arteries', 'collecting', 'trunks'], ghost: ['wall']},
    {id: 'coverings', en: 'Coverings', zh: '筋膜與脂肪', show: ['coverings', 'wall', 'context', 'arteries', 'veins']},
    {id: 'overview', en: 'Overview', zh: '全部', show: ['wall', 'cortex', 'medulla', 'collecting', 'sinus', 'arteries', 'veins', 'trunks', 'context', 'info'], glass: true},
  ],

  peelNote: '由外而內：腎旁脂肪層 → 腎筋膜 → 腎圍脂肪層 → 腹主動脈與下腔靜脈 → 腎靜脈 → 腎動脈與輸尿管、腎上腺 → 腎竇 → 腎盞與腎盂 → 髓質（錐體與乳頭） → 皮質與腎柱 → 腎表面。',
  scope: ['腎的表面、皮質、腎柱、錐體、乳頭與腎竇由參考圖譜的腎模型重新對位到圖譜腎臟後修改而成（已修改）；對位後外表面與圖譜腎的平均距離約 0.3 毫米，內部構造隨之移動。',
    '腎小盞、腎大盞與腎盂是依一般描述沿著乳頭與輸尿管端點畫成的連續示意管（示意模型）；腎盂輸尿管連接部是腎盂管上的細帶，點選時才顯示。',
    '腎動脈、腎動脈前支與後支、節段動脈、輸尿管支與腎靜脈是圖譜既有的模型，腎門內由前向後依序為腎靜脈、腎動脈、腎盂（與主圖譜相同的位置調整）；葉間動脈以下的血管沒有模型，只在資訊卡說明。',
    '腎圍脂肪層、腎筋膜與腎旁脂肪層是依一般描述沿腎與腎上腺外圍畫成的示意層（示意模型），厚度避開圖譜中相鄰的器官、肌肉與骨骼；預設不顯示，選「筋膜與脂肪」檢視。',
    '被膜、腎門與髓質只有資訊卡。輸尿管與腎上腺取自圖譜，只作相鄰構造顯示。模型來源與授權見圖譜首頁的 Source & credits。'],
};
