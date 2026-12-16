import type {OrganCard, OrganDef, OrganGroupDef, OrganPartDef} from '../organ-types';

/**
 * Urinary bladder detail mode. Meshes: scripts/organ-atlas/bladder.mjs (the wall, the trigone, the ureteric orifices and the neck muscle from the reference bladder registered onto the atlas
 * bladder; the ureters, urethra, prostate and seminal vesicles from the atlas). The parts of the wall are marked on the wall mesh; the interureteric ridge is a thin line on the trigone.
 * The model is the male bladder; the cards give the female relations too. Card text is written for this site from public anatomical descriptions.
 */
const groups: OrganGroupDef[] = [
  {id: 'context', en: 'Ureters, urethra, prostate and seminal vesicles', zh: '輸尿管、尿道、前列腺與精囊', layer: 0, on: true},
  {id: 'wall', en: 'Urinary bladder (whole organ)', zh: '膀胱（整體）', layer: 1, on: true},
  {id: 'zones', en: 'Parts of the bladder', zh: '膀胱的各部分', layer: 1, on: true},
  {id: 'interior', en: 'Inside: trigone, orifices and neck muscle', zh: '內部：三角區、輸尿管口與頸部肌', layer: 2, on: true},
  {id: 'info', en: 'Wall layers, ligament and supply (card only)', zh: '壁層、韌帶與供應（只有資訊卡）', layer: -1, on: true},
];

const supply = {
  blood: {en: 'Superior vesical arteries (from the patent part of the umbilical artery) to the upper part, inferior vesical arteries (from the internal iliac artery; vaginal arteries in the female) to the base and neck. The veins form the vesical venous plexus, which drains to the internal iliac veins.', zh: '上膀胱動脈（來自臍動脈未閉鎖的部分）供應上部，下膀胱動脈（來自內髂動脈；女性另有陰道動脈）供應底與頸；靜脈形成膀胱靜脈叢，回流到內髂靜脈。'},
  nerve: {en: 'Parasympathetic: pelvic splanchnic nerves (S2–S4) make the detrusor contract and empty the bladder. Sympathetic: from T11–L2 through the inferior hypogastric plexus, which relaxes the wall and closes the neck. Pain from the upper surface follows the sympathetic route, from the base and neck the pelvic splanchnic route; the pudendal nerve supplies the external urethral sphincter.', zh: '副交感：骨盆內臟神經（第 2 到第 4 薦髓）使逼尿肌收縮、排空膀胱；交感：第 11 胸髓到第 2 腰髓經下腹下神經叢，使壁放鬆、頸部閉合；上面的痛覺走交感路徑，底與頸的痛覺走骨盆內臟神經；陰部神經支配尿道外括約肌。'},
};
const card = (loc: [string, string], rel: [string, string], fn: [string, string], extra: OrganCard = {}): OrganCard => ({loc: {en: loc[0], zh: loc[1]}, rel: {en: rel[0], zh: rel[1]}, blood: supply.blood, nerve: supply.nerve, fn: {en: fn[0], zh: fn[1]}, ...extra});

const parts: OrganPartDef[] = [
  {key: 'Urinary bladder', en: 'Urinary bladder', zh: '膀胱', group: 'wall', color: '#e3b7a8', side: 'midline',
    card: card(['A hollow muscular organ of the pelvis, behind the pubic symphysis. Empty, it is pyramid-shaped with its apex forwards; as it fills it becomes round and rises above the pubic bone into the lower abdomen (in a child it lies higher, partly in the abdomen). Capacity is about 400–600 mL.', '位於骨盆內、恥骨聯合後方的中空肌性器官。排空時呈錐形、尖端朝前；充盈時變圓並升到恥骨上方進入下腹（兒童的位置較高，部分在腹腔內）；容量約 400 到 600 毫升。'],
      ['Male: the rectum lies behind it (the seminal vesicles and the ends of the vasa deferentia on the base) and the prostate below it. Female: the uterus and the vagina lie behind and the pelvic floor below. In front: the retropubic space with the pubic bones; the peritoneum covers the upper surface only.', '男性：後方是直腸（底上有精囊與輸精管末端），下方是前列腺；女性：後方是子宮與陰道，下方是盆底。前方是恥骨後間隙與恥骨；腹膜只蓋住上面。'],
      ['Stores urine and empties it through the urethra by contraction of the detrusor muscle.', '儲存尿液，並由逼尿肌收縮經尿道排空。'], {links: ['Apex of bladder', 'Body of bladder', 'Fundus of bladder', 'Neck of bladder', 'Trigone of bladder', 'Detrusor muscle']})},
  {key: 'Apex of bladder', en: 'Apex of bladder', zh: '膀胱尖', group: 'zones', color: '#f0c24f', side: 'midline', mark: {host: 'Urinary bladder', channel: 'zone', values: [1]},
    card: card(['The front, upper end of the bladder, pointing towards the upper edge of the pubic symphysis. From it the median umbilical ligament, the remnant of the urachus, runs up the inside of the anterior abdominal wall to the umbilicus.', '膀胱前上端，朝向恥骨聯合上緣；由此發出正中臍韌帶（臍尿管的殘餘），沿前腹壁內面上行到肚臍。'],
      ['Behind the pubic symphysis and the lower rectus abdominis; covered by peritoneum on its upper surface.', '位於恥骨聯合與腹直肌下部後方，上面有腹膜覆蓋。'], ['Marks the highest point of the empty bladder; it is the part pulled up into the abdomen as the bladder fills.', '是排空膀胱的最高點，膀胱充盈時它被拉升進入腹部。'], {links: ['Urinary bladder', 'Median umbilical ligament', 'Body of bladder']})},
  {key: 'Body of bladder', en: 'Body of bladder', zh: '膀胱體', group: 'zones', color: '#e6b8a6', side: 'midline', mark: {host: 'Urinary bladder', channel: 'zone', values: [2]},
    card: card(['The main part of the bladder between the apex and the fundus. It has a superior surface and two inferolateral surfaces.', '膀胱位在尖與底之間的主要部分，有一個上面與兩個下外側面。'],
      ['The superior surface is covered by peritoneum and touches the small bowel (and, in the female, the uterus). The inferolateral surfaces lie against the pubic bones and the levator ani and obturator internus, separated from them by the retropubic space.', '上面被腹膜覆蓋，貼著小腸（女性另貼子宮）；下外側面貼恥骨、提肛肌與閉孔內肌，中間隔著恥骨後間隙。'],
      ['Holds the urine; its wall is the thickest part of the detrusor.', '容納尿液；壁含逼尿肌最厚的部分。'], {links: ['Apex of bladder', 'Fundus of bladder', 'Detrusor muscle']})},
  {key: 'Fundus of bladder', en: 'Fundus (base) of bladder', zh: '膀胱底', group: 'zones', color: '#86b6e0', side: 'midline', mark: {host: 'Urinary bladder', channel: 'zone', values: [3]},
    card: card(['The back, lower surface of the bladder, shaped like a triangle with its inner surface forming the trigone. It faces backwards and downwards.', '膀胱的後下面，呈三角形，內面構成膀胱三角區，朝向後下方。'],
      ['Male: it lies against the rectum, with the seminal vesicles and the ends of the vasa deferentia on it and the rectovesical pouch above. Female: it lies against the front wall of the vagina and the cervix.', '男性：貼著直腸，上面有精囊與輸精管末端，上方是直腸膀胱陷凹；女性：貼著陰道前壁與子宮頸。'],
      ['Does not stretch much as the bladder fills; the trigone on its inner surface stays flat.', '膀胱充盈時它不太伸展，內面的三角區保持平坦。'], {links: ['Trigone of bladder', 'Neck of bladder']})},
  {key: 'Neck of bladder', en: 'Neck of bladder', zh: '膀胱頸', group: 'zones', color: '#9ccf9a', side: 'midline', mark: {host: 'Urinary bladder', channel: 'zone', values: [4]},
    card: card(['The lowest and most fixed part of the bladder, where it continues as the urethra at the internal urethral orifice.', '膀胱最低、最固定的部分，在尿道內口與尿道相接。'],
      ['Male: it rests on the base of the prostate, fixed by the puboprostatic ligaments. Female: it rests on the upper part of the urethra and the pelvic floor, held by the pubovesical ligaments.', '男性：坐在前列腺底上，由恥骨前列腺韌帶固定；女性：坐在尿道上段與盆底上，由恥骨膀胱韌帶固定。'],
      ['Closes the outlet at rest; the smooth muscle round it is thickest in the male.', '平時關閉出口；周圍的平滑肌在男性最厚。'], {links: ['Bladder neck smooth muscle', 'Urethra', 'Trigone of bladder']})},
  {key: 'Trigone of bladder', en: 'Trigone of bladder', zh: '膀胱三角', group: 'interior', color: '#d9a05e', side: 'midline', opacity: .9,
    card: card(['The smooth triangular area on the inside of the base: its two upper corners are the ureteric orifices and its lower corner is the internal urethral orifice. Shown on the inside of the wall: use the glass wall or the inside view to see it.', '膀胱底內面光滑的三角區：上面兩個角是輸尿管口，下面的角是尿道內口。在壁的內側，用「壁透明」或「內部」視圖才看得到。'],
      ['The mucosa is firmly stuck to the muscle underneath and has no folds, unlike the rest of the lining; the interureteric ridge forms the upper edge.', '黏膜緊貼下方肌層而沒有皺褶，與其餘內襯不同；輸尿管間嵴構成它的上緣。'],
      ['Stays fixed and flat while the rest of the bladder stretches. It is very sensitive, and infection tends to persist here; it develops from the lower ends of the mesonephric ducts, not from the same tissue as the rest of the bladder.', '膀胱其餘部分伸展時它仍固定而平坦，感覺很敏銳，感染容易久留；它由中腎管下端發育，來源與膀胱其餘部分不同。'], {links: ['Right ureteric orifice', 'Left ureteric orifice', 'Interureteric ridge', 'Neck of bladder']})},
  {key: 'Interureteric ridge', en: 'Interureteric ridge', zh: '輸尿管間嵴', group: 'interior', color: '#ff7043', side: 'midline', term: true, mark: {host: 'Trigone of bladder', channel: 'line', values: [1]},
    card: card(['A slightly raised bar of the mucosa between the two ureteric orifices: the upper edge of the trigone.', '兩個輸尿管口之間略為隆起的黏膜帶，是膀胱三角的上緣。'],
      ['Made by the muscle of the two ureters as they enter the bladder wall; seen through a cystoscope it guides the search for the orifices.', '由兩條輸尿管穿入膀胱壁時的肌肉形成；膀胱鏡檢查時用它找輸尿管口。'],
      ['Marks the upper border of the trigone.', '標示膀胱三角的上界。'], {links: ['Trigone of bladder', 'Right ureteric orifice', 'Left ureteric orifice']})},
  {key: 'Right ureteric orifice', en: 'Right ureteric orifice', zh: '右輸尿管口', group: 'interior', color: '#f0c24f', side: 'right',
    card: card(['A slit-like opening at the upper right corner of the trigone, about 2.5 cm from its fellow when the bladder is empty (up to about 5 cm when it is full).', '位於膀胱三角右上角的裂隙狀開口；膀胱排空時與對側相距約 2.5 公分，充盈時可達約 5 公分。'],
      ['The ureter runs obliquely through the wall for about 2 cm before it opens, so the wall squeezes it shut when the bladder contracts; this is a one-way valve that prevents urine from flowing back up.', '輸尿管在開口前斜行穿過壁約 2 公分，膀胱收縮時壁把它壓閉，形成單向瓣，防止尿液逆流。'],
      ['Lets urine enter the bladder in spurts with each peristaltic wave of the ureter.', '輸尿管每一次蠕動波就讓尿液噴射般進入膀胱。'], {links: ['Trigone of bladder', 'Right ureter', 'Left ureteric orifice']})},
  {key: 'Left ureteric orifice', en: 'Left ureteric orifice', zh: '左輸尿管口', group: 'interior', color: '#f0c24f', side: 'left',
    card: card(['A slit-like opening at the upper left corner of the trigone, the mirror of the right orifice.', '位於膀胱三角左上角的裂隙狀開口，與右輸尿管口左右對稱。'],
      ['The left ureter also runs obliquely through the wall for about 2 cm, which makes the flap valve against reflux.', '左輸尿管同樣斜行穿壁約 2 公分，形成防止逆流的瓣。'],
      ['Lets urine enter the bladder; reflux through a short intramural course lets infection travel up to the kidney.', '讓尿液進入膀胱；壁內段過短造成逆流時，感染可上行到腎。'], {links: ['Trigone of bladder', 'Left ureter', 'Right ureteric orifice']})},
  ...(['Left', 'Right'] as const).map(w => ({key: `${w} ureterovesical junction`, en: `${w} ureterovesical junction`, zh: `${w === 'Left' ? '左' : '右'}輸尿管膀胱連接部`, group: 'interior', color: '#ff7043', side: w === 'Left' ? 'left' as const : 'right' as const, schematic: true,
    mark: {host: `${w} ureter`, channel: 'zone' as const, values: [1]},
    card: card(['Where the ureter joins the bladder: the last part of the ureter runs obliquely through the bladder wall for about 1.5–2 cm and opens at the ureteric orifice, at a lateral corner of the trigone.', '輸尿管與膀胱相接之處：輸尿管末段斜穿膀胱壁約 1.5 到 2 公分，在膀胱三角外側角的輸尿管口開口。'],
      ['Just before it reaches the bladder the ureter is crossed from above: by the ductus deferens in the male, and by the uterine artery beside the cervix in the female, where the ureter then runs close to the lateral fornix of the vagina.', '輸尿管抵達膀胱前會有構造從上方越過：男性是輸精管，女性是在子宮頸旁的子宮動脈，之後輸尿管經過陰道外側穹窿附近。'],
      ['The oblique path works as a valve: when the bladder fills or contracts, the pressure flattens the part in the wall and stops urine flowing back towards the kidney. It is the narrowest of the three narrow places of the ureter, so stones often lodge here.', '斜行的路徑像一個瓣膜：膀胱充盈或收縮時，壁內的一段被壓扁，阻止尿液逆流回腎；這裡是輸尿管三個狹窄處中最窄的一處，結石常卡在這裡。'],
      {note: {en: 'Schematic: marked on the last 12 mm of the ureter (the part in the wall and the part just outside it); the bladder wall of this model is thin, so the part in the wall is only about 4–6 mm long.', zh: '示意：標在輸尿管最後 12 毫米（穿過膀胱壁的一段與緊接在膀胱外的一段）；本模型的膀胱壁較薄，壁內段只有約 4 到 6 毫米。'},
        links: [`${w} ureteric orifice`, `${w} ureter`, 'Trigone of bladder']})})),
  {key: 'Bladder neck smooth muscle', en: 'Smooth muscle of the bladder neck (internal urethral sphincter)', zh: '膀胱頸平滑肌（尿道內括約肌）', group: 'interior', color: '#a65e56', side: 'midline',
    card: card(['A ring of smooth muscle round the internal urethral orifice, at the neck of the bladder; it is a functional, not a separate, sphincter and is not under voluntary control.', '圍繞尿道內口、位在膀胱頸的平滑肌環；是功能性而非獨立的括約肌，不受意志控制。'],
      ['Continuous with the detrusor above and, in the male, with the smooth muscle of the prostate below. Outside it, further down, lies the external urethral sphincter of skeletal muscle.', '上方與逼尿肌相連，在男性下方與前列腺的平滑肌相連；它的下方才是骨骼肌構成的尿道外括約肌。'],
      ['Keeps the neck closed while the bladder fills; in the male it also closes at ejaculation, so that semen does not pass backwards into the bladder.', '膀胱充盈時保持頸部閉合；男性射精時也會關閉，使精液不致逆流進入膀胱。'], {links: ['Neck of bladder', 'Urethra', 'Detrusor muscle']})},
  ...(['Left', 'Right'] as const).map(w => ({key: `${w} ureter`, en: `${w} ureter`, zh: `${w === 'Left' ? '左' : '右'}輸尿管`, group: 'context', color: '#e8c77a', side: w === 'Left' ? 'left' as const : 'right' as const, quiz: false as const,
    card: card(['The lowest part of the ureter, which crosses the pelvic brim, runs down on the side wall of the pelvis and enters the bladder base obliquely.', '輸尿管最下段：越過骨盆緣、沿骨盆側壁下行，再斜向進入膀胱底。'], ['In the male the vas deferens crosses over it just before the bladder; in the female the uterine artery crosses over it close to the cervix ("water under the bridge").', '男性輸精管在接近膀胱處從它上方越過；女性子宮動脈在靠近子宮頸處從它上方越過（「橋下有水」）。'], ['Carries urine to the bladder.', '把尿液送入膀胱。'], {links: ['Urinary bladder']}),
  } as OrganPartDef)),
  {key: 'Urethra', en: 'Urethra', zh: '尿道', group: 'context', color: '#e0b36a', side: 'midline', quiz: false,
    card: card(['Leaves the bladder at the internal urethral orifice; in the male it passes through the prostate, the perineal membrane and the penis.', '由尿道內口離開膀胱；男性依序穿過前列腺、會陰膜與陰莖。'], ['Shown for orientation only.', '只作定位參考顯示。'], ['Carries urine out of the body.', '把尿液排出體外。'], {links: ['Neck of bladder']})},
  {key: 'Prostate', en: 'Prostate', zh: '前列腺', group: 'context', color: '#c98f86', side: 'midline', quiz: false,
    card: card(['A walnut-sized gland round the first part of the urethra, directly below the neck of the bladder.', '胡桃大小的腺體，包圍尿道起始段，位在膀胱頸正下方。'], ['Shown for orientation only.', '只作定位參考顯示。'], ['Makes part of the semen.', '分泌精液的一部分。'], {links: ['Neck of bladder']})},
  ...(['Left', 'Right'] as const).map(w => ({key: `${w} seminal vesicle`, en: `${w} seminal vesicle`, zh: `${w === 'Left' ? '左' : '右'}精囊`, group: 'context', color: '#d9a79b', side: w === 'Left' ? 'left' as const : 'right' as const, quiz: false as const,
    card: card(['A coiled gland that lies on the base of the bladder, above the prostate.', '盤曲的腺體，位在膀胱底上、前列腺上方。'], ['Shown for orientation only.', '只作定位參考顯示。'], ['Makes most of the fluid of the semen.', '分泌精液的大部分液體。'], {links: ['Fundus of bladder']}),
  } as OrganPartDef)),
  {key: 'Detrusor muscle', en: 'Detrusor muscle', zh: '逼尿肌', group: 'info', color: '#a65e56', cardOnly: true, side: 'midline',
    card: card(['The smooth muscle of the bladder wall, in interlacing bundles with no clear layers (inner longitudinal, middle circular, outer longitudinal).', '膀胱壁的平滑肌，肌束交織、沒有明顯分層（內縱、中環、外縱）。'], ['It is thickest on the body and thinnest where the peritoneum covers it; it carries on into the neck as the muscle round the internal urethral orifice.', '在體部最厚、有腹膜覆蓋處最薄；向下延續為尿道內口周圍的肌。'], ['Contracts under parasympathetic control to empty the bladder.', '受副交感神經控制而收縮，排空膀胱。'], {links: ['Urinary bladder', 'Bladder neck smooth muscle']})},
  {key: 'Bladder mucosa', en: 'Bladder mucosa', zh: '膀胱黏膜', group: 'info', color: '#e7d6c9', cardOnly: true, side: 'midline',
    card: card(['The lining of the bladder, transitional epithelium (urothelium) on a lamina propria; it is thrown into folds (rugae) when the bladder is empty and flattens as it fills.', '膀胱的內襯，為移行上皮（尿路上皮）加固有層；排空時形成皺褶，充盈時展平。'], ['Over the trigone it is smooth and firmly fixed; elsewhere it is loosely attached to the muscle.', '在三角區平滑且牢固附著，其他處與肌層疏鬆相連。'], ['Is waterproof: it keeps urine from being absorbed.', '不透水，防止尿液被吸收。'], {links: ['Trigone of bladder']})},
  {key: 'Median umbilical ligament', en: 'Median umbilical ligament', zh: '正中臍韌帶', group: 'info', color: '#e7d6c9', cardOnly: true, side: 'midline',
    card: card(['A fibrous cord from the apex of the bladder to the umbilicus, the remnant of the urachus (the duct that joins the bladder to the allantois in the fetus).', '由膀胱尖連到肚臍的纖維索，是臍尿管（胎兒時連接膀胱與尿囊的管）的殘餘。'], ['It lies in the median umbilical fold of the peritoneum, between the two medial umbilical ligaments (closed umbilical arteries).', '位在腹膜的正中臍襞內，兩側是內側臍韌帶（閉鎖的臍動脈）。'], ['Has no function in the adult; if the urachus stays open, urine can leak at the umbilicus.', '成人沒有功能；臍尿管未閉合時尿液可從肚臍滲出。'], {links: ['Apex of bladder']})},
  {key: 'Uvula of bladder', en: 'Uvula of bladder', zh: '膀胱垂', group: 'info', color: '#c98f86', cardOnly: true, side: 'midline',
    card: card(['A small elevation of the mucosa behind the internal urethral orifice in the male, made by the middle lobe of the prostate.', '男性尿道內口後方的小隆起，由前列腺中葉頂起而成。'], ['It lies at the lowest corner of the trigone; an enlarged middle lobe raises it and can block the outlet.', '位在膀胱三角的最低角；中葉肥大會把它頂高而阻塞出口。'], ['A landmark seen through a cystoscope.', '膀胱鏡檢查時的標誌。'], {links: ['Trigone of bladder']})},
  {key: 'Internal urethral orifice', en: 'Internal urethral orifice', zh: '尿道內口', group: 'info', color: '#9ccf9a', cardOnly: true, side: 'midline',
    card: card(['The opening of the bladder into the urethra, at the lowest corner of the trigone, at the neck of the bladder.', '膀胱通到尿道的開口，位在膀胱三角最低角、膀胱頸處。'], ['It is the lowest point of the bladder and is surrounded by the smooth muscle of the neck.', '是膀胱的最低點，周圍是頸部的平滑肌。'], ['The outlet of the bladder.', '膀胱的出口。'], {links: ['Neck of bladder', 'Bladder neck smooth muscle']})},
];

export const BLADDER: OrganDef = {
  id: 'bladder', zh: '膀胱', en: 'Urinary bladder', manifest: 'models/organ/bladder/bladder.json', groups, parts, coreGroups: ['wall', 'zones', 'interior'], zonesDefault: true, glassGroups: ['wall'],
  presets: [
    {id: 'organ', en: 'Organ', zh: '器官', show: ['wall', 'zones', 'context', 'info'], zones: true},
    {id: 'inside', en: 'Inside', zh: '內部', show: ['interior'], ghost: ['wall'], zones: false},
    {id: 'overview', en: 'Overview', zh: '全部', show: ['wall', 'zones', 'interior', 'context', 'info'], glass: true, zones: true},
  ],
  peelNote: '由外而內：輸尿管、尿道、前列腺與精囊 → 膀胱外表面（各部分著色） → 內部（三角區、輸尿管口與頸部肌）。',
  scope: ['膀胱的壁（含尖、體、底、頸的著色）、膀胱三角、兩個輸尿管口與頸部平滑肌由參考圖譜的男性膀胱模型重新對位到圖譜膀胱後修改而成（已修改），各部分的邊界是標示在同一個膀胱表面上的位置，為示意；輸尿管間嵴是三角區上的細線，點選時才顯示。',
    '輸尿管膀胱連接部標在兩側輸尿管進入膀胱前的最後 12 毫米（示意標示）。',
    '輸尿管下段、尿道、前列腺與精囊取自圖譜，只作相鄰構造顯示；模型是男性膀胱，女性的毗鄰關係寫在資訊卡裡。壁層、黏膜、正中臍韌帶、膀胱垂、尿道內口只有資訊卡；膀胱的血管與神經沒有模型，說明寫在各部分的資訊卡。模型來源與授權見圖譜首頁的 Source & credits。'],
};
