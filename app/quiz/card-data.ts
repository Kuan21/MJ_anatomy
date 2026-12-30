export type CardExtra = Record<string, {zh: string; en?: string}>;
const e = (zh: string, en: string) => ({zh, en});

/**
 * Hand-checked card entries for structures the repository's profile data does not describe. Keyed by lower-case English name without
 * left/right. Only standard, well-established anatomy is written here; a field we are not sure of is left out and shows up in
 * docs/quiz-card-gaps.md instead of being guessed.
 */
export const CARD_EXTRAS: Record<string, CardExtra> = {
  'superior trunk of brachial plexus': {
    來源: e('第五、六頸神經（C5、C6）前支合成', 'Union of the ventral rami of C5 and C6'),
    走向: e('由前斜角肌與中斜角肌之間穿出，在頸後三角下部向外下方行，約在鎖骨上方分成前股與後股', 'Emerges between scalenus anterior and medius, runs laterally and downward in the lower posterior triangle and divides into anterior and posterior divisions above the clavicle'),
    主要分支: e('肩胛上神經與鎖骨下肌神經', 'Suprascapular nerve and nerve to subclavius'),
    支配範圍: e('肩與上臂外側的肌肉及皮膚（經由後續的外側束與後束及肩胛上神經）', 'Muscles and skin of the shoulder and lateral arm, through the suprascapular nerve and the later lateral and posterior cords'),
  },
  'middle trunk of brachial plexus': {
    來源: e('第七頸神經（C7）前支延續而成', 'Continuation of the ventral ramus of C7'),
    走向: e('由前斜角肌與中斜角肌之間穿出，位於上幹與下幹之間，約在鎖骨上方分成前股與後股', 'Emerges between scalenus anterior and medius, lies between the superior and inferior trunks and divides into anterior and posterior divisions above the clavicle'),
    主要分支: e('沒有獨立的分支，直接分成前股與後股', 'No separate branches; it divides directly into anterior and posterior divisions'),
    支配範圍: e('經由後束與外側束，支配上肢的伸肌群與部分前臂屈肌及相關皮膚', 'Through the posterior and lateral cords, the extensors of the upper limb, some forearm flexors and their skin'),
  },
  'inferior trunk of brachial plexus': {
    來源: e('第八頸神經與第一胸神經（C8、T1）前支合成', 'Union of the ventral rami of C8 and T1'),
    走向: e('由前斜角肌與中斜角肌之間穿出，位於鎖骨下動脈後方並貼近第一肋，向外下方行並分成前股與後股', 'Emerges between scalenus anterior and medius, lies posterior to the subclavian artery on the first rib and divides into anterior and posterior divisions'),
    主要分支: e('沒有獨立的分支，直接分成前股與後股', 'No separate branches; it divides directly into anterior and posterior divisions'),
    支配範圍: e('經由內側束與後束，支配前臂屈肌的一部分、手的內在肌與前臂內側皮膚', 'Through the medial and posterior cords, part of the forearm flexors, the intrinsic muscles of the hand and the skin of the medial forearm'),
  },
  'anterior spinal artery': {
    來源: e('由左右椎動脈顱內段各發出一小支，在延髓腹側合成一條', 'Formed on the front of the medulla by the union of one small branch from each intracranial vertebral artery'),
    走向: e('沿脊髓前正中裂下行，一直延伸到脊髓末端', 'Descends along the anterior median fissure of the spinal cord to its lower end'),
    主要分支: e('溝連合動脈（穿入前正中裂，左右分別供應脊髓），並接受來自根動脈的補充', 'Sulcal (sulcocommissural) arteries entering the anterior median fissure, reinforced by radicular arteries'),
    供應範圍: e('脊髓前方約三分之二，包括前角、前索與側索的前部', 'About the anterior two thirds of the spinal cord, including the anterior horns, anterior columns and the front of the lateral columns'),
  },
  'conus elasticus': {
    說明: e('喉內的彈性纖維膜，上緣游離而增厚形成聲韌帶，前方附於甲狀軟骨，後方附於杓狀軟骨聲帶突，下端附於環狀軟骨上緣；前方增厚的正中部分即環甲正中韌帶', 'Elastic membrane inside the larynx whose free upper edge forms the vocal ligament, attached in front to the thyroid cartilage, behind to the vocal process of the arytenoid and below to the upper border of the cricoid; its thickened front part is the median cricothyroid ligament'),
  },
  'suboccipital nerve': {
    來源: e('第一頸神經（C1）後支', 'Dorsal ramus of C1'),
    走向: e('在枕骨與寰椎後弓之間、椎動脈上方穿出，進入枕下三角（示意模型）', 'Emerges between the occipital bone and the posterior arch of the atlas, above the vertebral artery, into the suboccipital triangle (schematic model)'),
    支配範圍: e('運動支配枕下肌群與頭半棘肌', 'Motor to the suboccipital muscles and semispinalis capitis'),
  },
  'greater occipital nerve': {
    來源: e('第二頸神經（C2）後支內側支', 'Medial branch of the dorsal ramus of C2'),
    走向: e('自頭下斜肌下緣穿出，穿過頭半棘肌與斜方肌後沿頭皮上行（示意模型）', 'Emerges below obliquus capitis inferior, pierces semispinalis capitis and trapezius and ascends the scalp (schematic model)'),
    支配範圍: e('後頭皮至頭頂的感覺', 'Sensation of the posterior scalp up to the vertex'),
  },
  'third occipital nerve': {
    來源: e('第三頸神經（C3）後支內側支', 'Medial branch of the dorsal ramus of C3'),
    走向: e('越過 C2–C3 關節突關節，向內側穿過頭半棘肌與斜方肌近正中線處（示意模型）', 'Crosses the C2–C3 zygapophyseal joint and pierces semispinalis capitis and trapezius near the midline (schematic model)'),
    支配範圍: e('枕下正中皮膚與 C2–C3 關節突關節的感覺', 'Sensation of the suboccipital midline skin and the C2–C3 zygapophyseal joint'),
  },
  'lesser occipital nerve': {
    來源: e('第二、三頸神經（C2–C3）前支，頸神經叢', 'Ventral rami of C2–C3 (cervical plexus)'),
    走向: e('自胸鎖乳突肌後緣的 Erb 點穿出，沿後緣上行至耳後頭皮（示意模型）', 'Emerges at Erb point on the posterior border of sternocleidomastoid and ascends to the scalp behind the ear (schematic model)'),
    支配範圍: e('耳後頭皮與耳廓內側上部的感覺', 'Sensation of the scalp behind the ear and the upper medial auricle'),
    主要分支: e('耳支（到耳廓背面上部）與分布於耳後、枕外側頭皮的皮支', 'An auricular branch to the upper back of the auricle and cutaneous branches to the scalp behind the ear and over the lateral occiput'),
  },
  'great auricular nerve': {
    來源: e('第二、三頸神經（C2–C3）前支，頸神經叢', 'Ventral rami of C2–C3 (cervical plexus)'),
    走向: e('自 Erb 點穿出，斜向上越過胸鎖乳突肌淺面，往下頜角與腮腺方向行（示意模型）', 'Emerges at Erb point and crosses sternocleidomastoid obliquely upward toward the angle of the mandible and the parotid gland (schematic model)'),
    支配範圍: e('腮腺區皮膚、下頜角與耳廓的感覺', 'Sensation of the skin over the parotid, the angle of the mandible and the auricle'),
    主要分支: e('前支（腮腺與臉頰的皮膚）與後支（乳突區與耳廓後面）', 'Anterior branch (skin over the parotid and cheek) and posterior branch (mastoid region and back of the auricle)'),
  },
  'suboccipital venous plexus': {
    來源: e('枕下三角內環繞椎動脈的靜脈網（示意模型）', 'Venous network around the vertebral artery in the suboccipital triangle (schematic model)'),
    引流範圍: e('枕下深層肌與上頸椎區，注入椎靜脈與枕靜脈', 'Deep suboccipital muscles and the upper cervical region, draining into the vertebral and occipital veins'),
  },
  'multifidus': {
    起點: e('薦骨後面、髂後上棘、腰椎乳突、胸椎橫突、第四至第七頸椎關節突', 'Posterior sacrum, posterior superior iliac spine, mammillary processes of lumbar vertebrae, transverse processes of thoracic vertebrae, articular processes of C4–C7'),
    止點: e('向上跨越二至四個椎節，止於上位椎骨的棘突', 'Spinous processes of the vertebrae two to four levels above'),
    作用: e('伸展並穩定脊柱，使脊柱向對側旋轉', 'Extends and stabilizes the vertebral column; rotates it to the opposite side'),
    神經支配: e('相應脊神經後支', 'Dorsal rami of the corresponding spinal nerves'),
  },
  'accessory nerve (xi)': {
    來源: e('第十一對腦神經：延髓根與脊髓根（C1–C5）', 'Cranial nerve XI: cranial root from the medulla and spinal root from C1–C5'),
    走向: e('脊髓根經枕骨大孔入顱，與延髓根會合後由頸靜脈孔出顱；下行至胸鎖乳突肌深面，穿過該肌，橫越頸後三角至斜方肌深面', 'Spinal root enters the skull through the foramen magnum, joins the cranial root and leaves through the jugular foramen; descends deep to sternocleidomastoid, pierces it and crosses the posterior triangle to the deep surface of trapezius'),
    主要分支: e('內支（延髓根，併入迷走神經）、外支（脊髓根）', 'Internal branch (cranial root, joins the vagus nerve) and external branch (spinal root)'),
    支配範圍: e('外支運動支配胸鎖乳突肌與斜方肌', 'External branch supplies sternocleidomastoid and trapezius (motor)'),
  },
  'dorsal scapular nerve': {
    主要分支: e('肌支至大、小菱形肌，並分支至提肩胛肌', 'Muscular branches to rhomboid major and minor, with a branch to levator scapulae'),
  },
  'thoracodorsal nerve': {
    主要分支: e('肌支進入闊背肌', 'Muscular branches entering latissimus dorsi'),
  },
  // Batch 1 of the generic-card write-up: the intracranial arteries drawn as atlas segments. A segment with no named branch of its own says so (終末支／圖譜分段) instead of inventing one.
  'posterior inferior cerebellar artery': {
    來源: e('椎動脈（約在橋延溝下方）', 'Vertebral artery, a little below the pontomedullary groove'),
    走向: e('繞延髓外側向後，經橄欖旁、舌咽神經、迷走神經與副神經的根絲之間，再沿小腦扁桃體下緣轉向後，到小腦下面', 'Winds back around the side of the medulla between the roots of the glossopharyngeal, vagus and accessory nerves, then turns along the lower edge of the cerebellar tonsil to the underside of the cerebellum'),
    主要分支: e('脈絡叢支（到第四腦室）、延髓外側支、扁桃體支、小腦下蚓支', 'Choroidal branch to the fourth ventricle, lateral medullary branches, tonsillar and inferior vermian branches'),
    供應範圍: e('延髓外側部、第四腦室脈絡叢、小腦下面（扁桃體與下蚓部）', 'Lateral medulla, choroid plexus of the fourth ventricle and the underside of the cerebellum (tonsil and inferior vermis)'),
  },
  'basilar artery': {
    來源: e('左右椎動脈在橋延溝處會合', 'Union of the two vertebral arteries at the pontomedullary groove'),
    走向: e('沿橋腦腹側的基底溝向上，到橋腦上緣、腳間池處分成左右後大腦動脈', 'Ascends in the basilar groove on the front of the pons and divides into the two posterior cerebral arteries at its upper border, in the interpeduncular cistern'),
    主要分支: e('前下小腦動脈、迷路動脈（常改由前下小腦動脈發出）、橋動脈、上小腦動脈；終支為左右後大腦動脈', 'Anterior inferior cerebellar, labyrinthine (often arising instead from the anterior inferior cerebellar artery) and pontine arteries and the superior cerebellar artery; ends as the two posterior cerebral arteries'),
    供應範圍: e('橋腦、中腦、小腦，並經後大腦動脈供應枕葉與顳葉內下面', 'Pons, midbrain and cerebellum, and through the posterior cerebral arteries the occipital lobe and the lower medial temporal lobe'),
  },
  'superior cerebellar artery': {
    來源: e('基底動脈末端，在後大腦動脈起點稍下方', 'End of the basilar artery, just below the origin of the posterior cerebral artery'),
    走向: e('繞大腦腳向後，位在動眼神經與滑車神經之下、後大腦動脈之下，到小腦上面', 'Winds back around the cerebral peduncle, below the oculomotor and trochlear nerves and below the posterior cerebral artery, to the upper surface of the cerebellum'),
    主要分支: e('內側支（走向小腦上蚓部）與外側支（走向小腦半球）', 'Medial branch toward the superior vermis and lateral branch to the hemisphere'),
    供應範圍: e('小腦上面、橋腦上部與中腦下部、松果體', 'Upper surface of the cerebellum, upper pons, lower midbrain and the pineal gland'),
  },
  'medial branch of superior cerebellar artery': {
    來源: e('上小腦動脈', 'Superior cerebellar artery'),
    走向: e('向後內走到小腦上蚓部，沿蚓部兩側表面分布', 'Runs backward and medially to the superior vermis and spreads along its surface'),
    主要分支: e('上蚓支', 'Superior vermian branch'),
    供應範圍: e('小腦上蚓部及其鄰近的半球內側部', 'Superior vermis of the cerebellum and the adjoining medial hemisphere'),
  },
  'superior vermian branch of medial branch of superior cerebellar artery': {
    來源: e('上小腦動脈的內側支', 'Medial branch of the superior cerebellar artery'),
    走向: e('沿小腦上蚓部表面向後行', 'Runs backward along the surface of the superior vermis'),
    主要分支: e('圖譜分段，沒有另列具名分支', 'A segment of the atlas; no named branches are listed separately'),
    供應範圍: e('小腦上蚓部', 'Superior vermis of the cerebellum'),
  },
  'precommunicating part of posterior cerebral artery': {
    來源: e('基底動脈的終末分叉', 'Terminal division of the basilar artery'),
    走向: e('從分叉處向外側繞過大腦腳前面，到與後交通動脈會合處為止', 'Passes laterally from the bifurcation in front of the cerebral peduncle to the point where the posterior communicating artery joins'),
    主要分支: e('視丘穿通支等細小穿通動脈', 'Thalamoperforating and other small perforating arteries'),
    供應範圍: e('中腦與視丘內側部', 'Midbrain and the medial thalamus'),
  },
  'posterior communicating artery': {
    來源: e('頸內動脈（視交叉外側、近海綿竇出口處）', 'Internal carotid artery, beside the optic chiasm near its exit from the cavernous sinus'),
    走向: e('向後內走，在視束下方、動眼神經上方通過，與後大腦動脈會合', 'Runs backward and medially below the optic tract and above the oculomotor nerve to join the posterior cerebral artery'),
    主要分支: e('視丘與下視丘的細小穿通支，沒有另列具名分支', 'Small perforating branches to the thalamus and hypothalamus; no named branches'),
    供應範圍: e('連接頸內動脈與後大腦動脈，構成腦底動脈環的後側部分；穿通支供應視丘前部與下視丘', 'Joins the internal carotid and posterior cerebral arteries as the back of the cerebral arterial circle; its perforators supply the anterior thalamus and hypothalamus'),
  },
  'postcommunicating part of posterior cerebral artery': {
    來源: e('後大腦動脈交通前部，在後交通動脈會合處之後', 'Continuation of the precommunicating part beyond the junction with the posterior communicating artery'),
    走向: e('繞大腦腳外側向後，經環池到中腦後方，再沿枕葉與顳葉內下面分支', 'Winds back around the side of the cerebral peduncle through the ambient cistern, then branches over the medial and lower surfaces of the occipital and temporal lobes'),
    主要分支: e('外側後脈絡叢動脈、顳下支，末端為頂枕動脈與距狀動脈', 'Lateral posterior choroidal artery and inferior temporal branches; ends as the parieto-occipital and calcarine arteries'),
    供應範圍: e('中腦、視丘後部、顳葉下面與枕葉（含初級視覺皮質）', 'Midbrain, posterior thalamus, the underside of the temporal lobe and the occipital lobe including the primary visual cortex'),
  },
  'anterior communicating artery': {
    來源: e('左右兩條前大腦動脈之間', 'Between the two anterior cerebral arteries'),
    走向: e('短而橫的小動脈，在大腦縱裂底部、視交叉上方連接左右前大腦動脈', 'A short transverse vessel above the optic chiasm joining the two anterior cerebral arteries at the floor of the longitudinal fissure'),
    主要分支: e('細小穿通支，圖譜沒有另列具名分支', 'Small perforating branches; no named branches are listed'),
    供應範圍: e('構成腦底動脈環的前側，使左右前循環相通；穿通支供應視交叉上方與下視丘前部', 'Closes the front of the cerebral arterial circle, linking the two sides; its perforators supply the area above the optic chiasm and the anterior hypothalamus'),
  },
  'anterior cerebral artery': {
    來源: e('頸內動脈的終末分支之一', 'One of the two terminal branches of the internal carotid artery'),
    走向: e('向前內越過視神經上方，進入大腦縱裂，繞胼胝體膝向後，沿胼胝體上方行', 'Passes forward and medially over the optic nerve into the longitudinal fissure, curves around the genu of the corpus callosum and runs back along its upper surface'),
    主要分支: e('內側紋狀動脈、眶額動脈、額極動脈、胼胝體周動脈、胼緣動脈；與對側以前交通動脈相連', 'Medial striate, orbitofrontal and frontopolar arteries, the pericallosal and callosomarginal arteries; joined to its fellow by the anterior communicating artery'),
    供應範圍: e('大腦半球內側面的額葉與頂葉前部、胼胝體前部、外側面上緣一帶，穿通支供應尾狀核頭與內囊前肢', 'Medial frontal and anterior parietal cortex, the front of the corpus callosum and a strip along the upper lateral edge; perforators supply the head of the caudate nucleus and the anterior limb of the internal capsule'),
  },
  'splenial artery': {
    來源: e('後大腦動脈（與胼胝體周動脈的末段相吻合）', 'Posterior cerebral artery; it anastomoses with the end of the pericallosal artery'),
    走向: e('繞胼胝體壓部向前，貼著壓部的背側與下面', 'Curves around the splenium of the corpus callosum, closely applied to its upper and lower surfaces'),
    主要分支: e('圖譜分段，沒有另列具名分支', 'A segment of the atlas; no named branches are listed separately'),
    供應範圍: e('胼胝體壓部及其鄰近的腦組織', 'Splenium of the corpus callosum and the adjoining brain tissue'),
  },
  'insular part of middle cerebral artery': {
    來源: e('中大腦動脈主幹（蝶骨部）在外側溝入口處分叉後', 'Middle cerebral artery after it divides at the entrance of the lateral sulcus'),
    走向: e('貼著島葉表面，沿外側溝深處向上、向後走，在島蓋邊緣轉向外側', 'Lies on the surface of the insula, runs up and back in the depth of the lateral sulcus and turns outward at the edge of the opercula'),
    主要分支: e('島葉支與上、下終支；圖譜沒有另列各皮質支', 'Insular branches and the superior and inferior terminal divisions; individual cortical branches are not listed separately'),
    供應範圍: e('島葉與鄰近的額、頂、顳葉蓋部皮質', 'Insula and the cortex of the adjoining frontal, parietal and temporal opercula'),
  },
  'trunk of inferior terminal branch of middle cerebral artery': {
    來源: e('中大腦動脈在外側溝入口分叉出的下終支', 'Inferior terminal division of the middle cerebral artery at the entrance of the lateral sulcus'),
    走向: e('離開外側溝，向後下走向顳葉外側面', 'Leaves the lateral sulcus and runs backward and downward onto the lateral surface of the temporal lobe'),
    主要分支: e('顳前、顳中、顳後動脈與角回動脈', 'Anterior, middle and posterior temporal arteries and the artery to the angular gyrus'),
    供應範圍: e('顳葉外側面與頂葉下部的後方', 'Lateral surface of the temporal lobe and the back of the lower parietal lobe'),
  },
  'pericallosal artery': {
    來源: e('前大腦動脈在前交通動脈之後的延續', 'Continuation of the anterior cerebral artery beyond the anterior communicating artery'),
    走向: e('繞胼胝體膝，沿胼胝體上面向後，到壓部附近', 'Curves around the genu of the corpus callosum and runs back along its upper surface toward the splenium'),
    主要分支: e('旁中央動脈（常改由胼緣動脈發出）、楔前葉動脈與胼胝體小支', 'Paracentral (often arising instead from the callosomarginal artery) and precuneal arteries and small callosal branches'),
    供應範圍: e('胼胝體、扣帶回及大腦半球內側面頂葉部分（旁中央小葉與楔前葉）', 'Corpus callosum, cingulate gyrus and the medial parietal cortex (paracentral lobule and precuneus)'),
  },
  'artery of postcentral sulcus': {
    來源: e('中大腦動脈的皮質支', 'Cortical branch of the middle cerebral artery'),
    走向: e('沿中央後溝在大腦半球外側面向上行', 'Ascends in the postcentral sulcus on the lateral surface of the hemisphere'),
    主要分支: e('圖譜分段，沒有另列具名分支', 'A segment of the atlas; no named branches are listed separately'),
    供應範圍: e('中央後溝周圍的中央後回（初級體感覺皮質）', 'Postcentral gyrus around the postcentral sulcus (primary somatosensory cortex)'),
  },
  'branch of middle cerebral artery to angular gyrus': {
    來源: e('中大腦動脈的下終支（也可由上終支發出）', 'Inferior terminal division of the middle cerebral artery (it may also arise from the superior terminal division)'),
    走向: e('沿外側溝後端向後上走，到頂葉下部的角回', 'Runs backward and upward from the back of the lateral sulcus to the angular gyrus of the lower parietal lobe'),
    主要分支: e('圖譜分段，沒有另列具名分支', 'A segment of the atlas; no named branches are listed separately'),
    供應範圍: e('角回及其鄰近的頂葉下小葉', 'Angular gyrus and the adjoining inferior parietal lobule'),
  },
  'precuneal branch of pericallosal artery': {
    來源: e('胼胝體周動脈', 'Pericallosal artery'),
    走向: e('向後上離開胼胝體周動脈，沿大腦半球內側面頂葉上行', 'Leaves the pericallosal artery and ascends backward over the medial parietal surface'),
    主要分支: e('終末支，沒有具名分支', 'Terminal branch; no named branches'),
    供應範圍: e('楔前葉', 'Precuneus'),
  },
  'middle temporal branch of lateral occipital artery': {
    來源: e('外側枕動脈（後大腦動脈的皮質支）', 'Lateral occipital artery, a cortical branch of the posterior cerebral artery'),
    走向: e('向外側走到顳葉下面的中段', 'Runs laterally onto the middle part of the underside of the temporal lobe'),
    主要分支: e('終末支，沒有具名分支', 'Terminal branch; no named branches'),
    供應範圍: e('顳葉下面的中段（顳下回後部）', 'Middle part of the inferior surface of the temporal lobe (back of the inferior temporal gyrus)'),
  },
  'vertebral artery': {
    來源: e('鎖骨下動脈第一段', 'First part of the subclavian artery'),
    走向: e('向上穿過第六至第一頸椎的橫突孔，繞過寰椎後弓上方，經枕骨大孔入顱，於橋延溝處與對側會合成基底動脈', 'Ascends through the transverse foramina of C6–C1, curves over the posterior arch of the atlas, enters the skull through the foramen magnum and joins its fellow to form the basilar artery at the pontomedullary junction'),
    主要分支: e('前脊髓動脈、脊髓後動脈、後下小腦動脈、腦膜支與肌支', 'Anterior and posterior spinal arteries, posterior inferior cerebellar artery, meningeal and muscular branches'),
    供應範圍: e('腦幹、小腦、頸部脊髓；經基底動脈供應腦的後部', 'Brainstem, cerebellum and cervical spinal cord; the posterior brain through the basilar artery'),
  },
  'subcostal artery': {
    來源: e('降主動脈（胸主動脈）最下一對壁支', 'Lowest pair of parietal branches of the descending (thoracic) aorta'),
    走向: e('沿第十二肋骨下緣向外側走行，進入腹壁', 'Runs along the lower border of the twelfth rib into the abdominal wall'),
    供應範圍: e('第十二肋下方的腹壁與背部肌肉', 'Abdominal wall and back muscles below the twelfth rib'),
  },
  'costocervical trunk': {
    來源: e('鎖骨下動脈', 'Subclavian artery'),
    走向: e('向後上方越過胸膜頂，分為最上肋間動脈與深頸動脈', 'Passes backward over the cervical pleura and divides into the supreme intercostal and deep cervical arteries'),
    主要分支: e('最上肋間動脈、深頸動脈', 'Supreme intercostal artery and deep cervical artery'),
    供應範圍: e('第一、第二肋間隙與頸後深層肌', 'First and second intercostal spaces and the deep posterior neck muscles'),
  },
  'deep cervical artery': {
    來源: e('肋頸動脈幹', 'Costocervical trunk'),
    走向: e('向後越過第七頸椎橫突，在頭半棘肌與頸半棘肌之間上行', 'Passes backward over the transverse process of C7 and ascends between semispinalis capitis and semispinalis cervicis'),
    主要分支: e('肌支；與枕動脈降支吻合', 'Muscular branches; anastomoses with the descending branch of the occipital artery'),
    供應範圍: e('頸後深層肌', 'Deep posterior neck muscles'),
  },
  'dorsal scapular artery': {
    來源: e('有變異：起自鎖骨下動脈第三段（有時為第二段），或起自橫頸動脈深支', 'Variable: the third part of the subclavian artery (sometimes the second part), or the deep branch of the transverse cervical artery'),
    走向: e('沿肩胛骨內側緣、菱形肌深面下行', 'Descends along the medial border of the scapula deep to the rhomboids'),
    供應範圍: e('菱形肌、提肩胛肌；與肩胛上動脈、旋肩胛動脈吻合', 'Rhomboids and levator scapulae; anastomoses with the suprascapular and circumflex scapular arteries'),
  },
  'thoracodorsal artery': {
    來源: e('肩胛下動脈', 'Subscapular artery'),
    走向: e('與胸背神經伴行，沿闊背肌前緣下行', 'Descends with the thoracodorsal nerve along the anterior border of latissimus dorsi'),
    主要分支: e('肌支，並分支至前鋸肌', 'Muscular branches, with branches to serratus anterior'),
    供應範圍: e('闊背肌、前鋸肌與鄰近胸壁', 'Latissimus dorsi, serratus anterior and the adjacent chest wall'),
  },
  'superficial cervical artery': {
    來源: e('甲狀頸動脈幹', 'Thyrocervical trunk'),
    走向: e('橫越頸後三角，行至斜方肌深面', 'Crosses the posterior triangle of the neck to the deep surface of trapezius'),
    供應範圍: e('斜方肌', 'Trapezius'),
  },
  'transverse cervical artery': {
    來源: e('甲狀頸動脈幹', 'Thyrocervical trunk'),
    走向: e('橫越頸後三角，經臂神經叢前方行至斜方肌深面', 'Crosses the posterior triangle in front of the brachial plexus to the deep surface of trapezius'),
    主要分支: e('淺支（至斜方肌）與深支（可延續為肩胛背動脈）', 'Superficial branch (to trapezius) and deep branch (which may continue as the dorsal scapular artery)'),
    供應範圍: e('斜方肌、菱形肌與提肩胛肌', 'Trapezius, rhomboids and levator scapulae'),
  },
  'subcostal vein': {
    走向: e('沿第十二肋骨下緣前行，右側注入奇靜脈，左側注入半奇靜脈', 'Runs along the lower border of the twelfth rib; the right drains into the azygos vein and the left into the hemiazygos vein'),
    引流範圍: e('第十二肋下方的腹壁與背部', 'Abdominal wall and back below the twelfth rib'),
  },
  'thoracodorsal vein': {
    來源: e('闊背肌與鄰近胸壁的靜脈', 'Veins of latissimus dorsi and the adjacent chest wall'),
    走向: e('與胸背動脈伴行，注入肩胛下靜脈，再入腋靜脈', 'Accompanies the thoracodorsal artery and drains into the subscapular vein, then the axillary vein'),
    引流範圍: e('闊背肌與前鋸肌', 'Latissimus dorsi and serratus anterior'),
  },
  'ascending lumbar vein': {
    來源: e('腰靜脈、髂腰靜脈與外側薦靜脈之間的縱向連接', 'Longitudinal connection between the lumbar, iliolumbar and lateral sacral veins'),
    走向: e('沿腰椎橫突前方、腰大肌深面上行；右側續為奇靜脈，左側續為半奇靜脈', 'Ascends in front of the lumbar transverse processes deep to psoas major; continues as the azygos vein on the right and the hemiazygos vein on the left'),
    引流範圍: e('腰部脊柱與腹後壁', 'Lumbar spine and posterior abdominal wall'),
  },
  'scapula': {
    相關關節: e('肩鎖關節、盂肱關節（肩關節）', 'Acromioclavicular joint and glenohumeral (shoulder) joint'),
  },
  'occipital bone': {
    主要標誌: e('枕骨大孔、枕髁、枕外隆凸、上項線與下項線', 'Foramen magnum, occipital condyles, external occipital protuberance, superior and inferior nuchal lines'),
    相關關節: e('寰枕關節（枕髁與寰椎）；人字縫（與頂骨）', 'Atlanto-occipital joint (condyles with the atlas); lambdoid suture (with the parietal bones)'),
  },
  'sacrum': {
    主要標誌: e('薦岬、薦前孔與薦後孔、薦正中嵴、薦管、薦角、耳狀面', 'Sacral promontory, anterior and posterior sacral foramina, median sacral crest, sacral canal, sacral cornua, auricular surface'),
    相關關節: e('薦髂關節、腰薦關節（第五腰椎與薦骨）、薦尾關節', 'Sacroiliac joint, lumbosacral joint (L5–S1) and sacrococcygeal joint'),
  },
  'atlas': {
    主要標誌: e('無椎體與棘突；前弓與後弓、側塊、齒突凹、橫突孔', 'No vertebral body or spinous process; anterior and posterior arches, lateral masses, facet for the dens, transverse foramina'),
    相關關節: e('寰枕關節（與枕骨）、寰軸關節（與樞椎）', 'Atlanto-occipital joint (with the occipital bone) and atlanto-axial joints (with the axis)'),
  },
  'axis': {
    主要標誌: e('齒突、大而分叉的棘突、上關節面、橫突孔', 'Dens (odontoid process), large bifid spinous process, superior articular facets, transverse foramina'),
    相關關節: e('寰軸關節（正中與外側）、與第三頸椎之間的椎間盤與關節突關節', 'Median and lateral atlanto-axial joints; intervertebral disc and facet joints with C3'),
    附著肌肉: e('椎體前面有頸長肌；棘突有頭下斜肌、頭後大直肌、頸半棘肌與多裂肌；橫突有提肩胛肌、頸夾肌與橫突間肌', 'Longus colli on the front of the body; obliquus capitis inferior, rectus capitis posterior major, semispinalis cervicis and multifidus on the spine; levator scapulae, splenius cervicis and intertransversarii on the transverse process'),
  },
};


// Head and neck cards, batches B02 and B03: cranial nerves of the orbit, nose and ear, a few more nerves, and the head-and-neck ligaments and fascia.
// Standard anatomy in our own words. Ligaments and fascia carry the two fields 附著 and 作用, which the head-and-neck organ card shows in the order written.
Object.assign(CARD_EXTRAS, {
  'lingual nerve': {
    來源: e('下頜神經（V3）後股的分支，在顳下窩內發出', 'A branch of the posterior division of the mandibular nerve (V3), given off in the infratemporal fossa'),
    走向: e('在外翼肌深面下行，位置在下齒槽神經的前方；沿內翼肌與下頜支之間向前下，途中自後方接上鼓索神經；再貼近下頜第三大臼齒內側的骨面進入口腔底，在舌骨舌肌表面前行，從頜下腺管的下方由外側繞到內側，分支入舌前部', 'Descends deep to lateral pterygoid, in front of the inferior alveolar nerve; runs between medial pterygoid and the mandibular ramus, is joined from behind by the chorda tympani, passes close to the bone medial to the third lower molar into the floor of the mouth, runs forward on hyoglossus and crosses from lateral to medial beneath the submandibular duct before breaking up in the front of the tongue'),
    支配範圍: e('舌前三分之二（界溝以前）的一般感覺（觸、壓、冷熱、痛）、口腔底與舌側牙齦的黏膜感覺；加入的鼓索神經另帶來舌前三分之二的味覺，以及到下頜下神經節的副交感節前纖維，再由節後纖維支配頜下腺與舌下腺；本身沒有運動纖維', 'General sensation (touch, pressure, temperature, pain) of the front two-thirds of the tongue, and of the mucosa of the floor of the mouth and the lingual gingiva; the joined chorda tympani adds taste from the front two-thirds and preganglionic parasympathetic fibres to the submandibular ganglion, whose postganglionic fibres supply the submandibular and sublingual glands; it has no motor fibres of its own'),
    主要分支: e('舌支（分布舌前三分之二）、口底黏膜與舌側牙齦的分支、至舌下神經的交通支，並與鼓索會合', 'Lingual branches to the front two thirds of the tongue, branches to the floor of the mouth and lingual gingiva, a communication to the hypoglossal nerve, and the joining of the chorda tympani'),
  },
  'meningeal branch of maxillary nerve': {
    來源: e('上頜神經（V2）在進入圓孔之前、仍在中顱窩時發出的細小感覺支', 'A small sensory branch of the maxillary nerve (V2), given off in the middle cranial fossa before the nerve enters the foramen rotundum'),
    走向: e('是上頜神經中唯一在圓孔之前就分出的分支，向後外方進入中顱窩的硬腦膜，與中腦膜動脈同行', 'The only branch of the maxillary nerve that leaves it before the foramen rotundum; it turns into the dura mater of the middle cranial fossa and accompanies the middle meningeal artery'),
    支配範圍: e('中顱窩的硬腦膜（以前部為主）的一般感覺；純感覺', 'General sensation of the dura mater of the middle cranial fossa, mainly its front part; purely sensory'),
    主要分支: e('終末支，沒有具名分支；細支分布於中顱窩前部的硬腦膜', 'Terminal nerve with no named branches; fine twigs spread in the dura of the front of the middle cranial fossa'),
  },
  'lacrimal nerve': {
    來源: e('眼神經（V1）三條分支中最外側、最細的一條，在上眶裂附近分出', 'The most lateral and smallest of the three branches of the ophthalmic nerve (V1), arising near the superior orbital fissure'),
    走向: e('經上眶裂、在總腱環之外進入眼眶，沿外直肌上緣向前外行到淚腺；途中接受顴神經（V2）的交通支', 'Enters the orbit via the superior orbital fissure, lying outside the common tendinous ring, and runs forward along the upper border of lateral rectus to the lacrimal gland; on the way it receives a communicating branch from the zygomatic nerve (V2)'),
    支配範圍: e('淚腺、鄰近結膜與上眼瞼外側皮膚的一般感覺；顴神經交通支帶來翼顎神經節的副交感節後纖維，經它到達淚腺，促進淚液分泌', 'General sensation of the lacrimal gland, the adjacent conjunctiva and the skin of the lateral upper eyelid; the communicating branch from the zygomatic nerve carries postganglionic parasympathetic fibres from the pterygopalatine ganglion that stimulate tear secretion'),
    主要分支: e('終末支，沒有具名分支；分布於淚腺與上眼瞼外側皮膚，並轉送來自顴神經的副交感纖維到淚腺', 'Terminal nerve with no named branches; it supplies the lacrimal gland and the skin of the lateral upper eyelid and carries parasympathetic fibres from the zygomatic nerve to the gland'),
  },
  'abducens nerve (vi)': {
    來源: e('第六對腦神經，由腦橋的外旋神經核發出，在腦橋與延腦之間的橋延溝出腦', 'Cranial nerve VI, arising from the abducens nucleus of the pons and leaving the brainstem at the pontomedullary groove'),
    走向: e('向前上方行，斜行爬過顳骨岩部尖端上緣進入海綿竇，在竇腔內緊貼頸內動脈外側前行；再經上眶裂、在總腱環之內入眼眶，從內側面進入外直肌', 'Runs forward and upward, over the apex of the petrous temporal bone into the cavernous sinus, where it lies lateral to the internal carotid artery within the sinus; it then enters the orbit through the superior orbital fissure inside the common tendinous ring and reaches the medial surface of lateral rectus'),
    支配範圍: e('運動支配外直肌，使眼球外展；受損時眼球無法外展，向內偏斜並出現複視', 'Motor to lateral rectus only, which abducts the eyeball; a lesion leaves the eye turned inward and causes double vision'),
  },
  'oculomotor nerve (iii)': {
    來源: e('第三對腦神經，起自中腦的動眼神經核（運動）與動眼神經副核（副交感），由腳間窩出腦', 'Cranial nerve III, arising from the oculomotor nucleus (motor) and the accessory (parasympathetic) nucleus of the midbrain and leaving at the interpeduncular fossa'),
    走向: e('穿過後大腦動脈與上小腦動脈之間向前，進入海綿竇外側壁最上方，經上眶裂、在總腱環之內入眼眶，隨即分成上支與下支', 'Passes between the posterior cerebral and superior cerebellar arteries, enters the uppermost part of the lateral wall of the cavernous sinus, then enters the orbit through the superior orbital fissure inside the common tendinous ring and divides into a superior and an inferior branch'),
    支配範圍: e('運動支配提上眼瞼肌、上直肌、內直肌、下直肌與下斜肌（上斜肌由滑車神經、外直肌由外旋神經支配）；副交感節前纖維經下支到睫狀神經節，控制睫狀肌（調焦）與瞳孔括約肌（縮瞳）', 'Motor to levator palpebrae superioris, superior, medial and inferior recti and inferior oblique (superior oblique is supplied by the trochlear nerve and lateral rectus by the abducens); parasympathetic preganglionic fibres go through the inferior branch to the ciliary ganglion for the ciliary muscle (accommodation) and sphincter pupillae (constriction)'),
  },
  'trochlear nerve (iv)': {
    來源: e('第四對腦神經，起自中腦的滑車神經核，纖維在腦幹內交叉後，自中腦背側（下丘下方）出腦；是唯一從腦幹背面出腦的腦神經', 'Cranial nerve IV, arising from the trochlear nucleus of the midbrain; its fibres cross within the brainstem and leave on the dorsal surface below the inferior colliculus, the only cranial nerve to emerge dorsally'),
    走向: e('繞過大腦腳外側向前，進入海綿竇外側壁（位在動眼神經下方），經上眶裂、在總腱環之外入眼眶，越過提上眼瞼肌上方向內行，到上斜肌；顱內行程在腦神經中最長', 'Winds around the cerebral peduncle, enters the lateral wall of the cavernous sinus below the oculomotor nerve, passes via the superior orbital fissure, lying outside the common tendinous ring, crosses above levator palpebrae superioris and reaches superior oblique; it has the longest intracranial course of the cranial nerves'),
    支配範圍: e('只運動支配上斜肌（使眼球下壓、外展與內旋）', 'Motor to superior oblique only (depression, abduction and intorsion of the eyeball)'),
  },
  'olfactory nerve (i)': {
    來源: e('第一對腦神經，由鼻腔頂部嗅上皮（上鼻甲與相對的鼻中隔上部）內嗅覺感受細胞的中樞突聚成', 'Cranial nerve I, formed by the central processes of the olfactory receptor cells in the olfactory epithelium of the roof of the nasal cavity (superior concha and the opposite upper septum)'),
    走向: e('約二十束細小的嗅絲向上穿過篩骨篩板的小孔進入前顱窩，止於嗅球；訊號再經嗅徑傳到大腦底部的嗅覺相關區', 'About twenty fine filaments pass up through the foramina of the cribriform plate of the ethmoid into the anterior cranial fossa and end in the olfactory bulb; the signal continues by the olfactory tract to olfactory areas at the base of the brain'),
    支配範圍: e('特殊感覺：嗅覺；純感覺。篩板骨折可撕斷嗅絲，造成嗅覺喪失，並可能使腦脊髓液從鼻腔漏出', 'Special sense of smell; purely sensory. A fracture of the cribriform plate can tear the filaments, causing loss of smell and possibly leakage of cerebrospinal fluid from the nose'),
  },
  'anterior ethmoidal nerve': {
    來源: e('鼻睫神經（V1）的終末分支之一，在眼眶內側壁發出', 'One of the terminal branches of the nasociliary nerve (V1), given off at the medial wall of the orbit'),
    走向: e('與前篩動脈同行，經前篩孔離開眼眶進入前顱窩，沿篩板上面前行，再經篩板前方的小縫下降入鼻腔；分出內側與外側鼻支，終末支（外鼻神經）在鼻骨與鼻軟骨交界處穿出到鼻背皮膚', 'Accompanies the anterior ethmoidal artery out of the orbit through the anterior ethmoidal foramen into the anterior cranial fossa, runs forward on the cribriform plate and descends into the nasal cavity through a slit at its front; it gives medial and lateral nasal branches, and its terminal external nasal branch emerges between the nasal bone and the nasal cartilage to the skin of the nasal dorsum'),
    支配範圍: e('前、中篩竇，前顱窩的硬腦膜，鼻腔前上部的黏膜（鼻中隔與外側壁），以及鼻尖與鼻翼的皮膚；純感覺', 'The anterior and middle ethmoidal cells, the dura of the anterior cranial fossa, the mucosa of the anterosuperior nasal cavity (septum and lateral wall) and the skin of the tip and alae of the nose; purely sensory'),
    主要分支: e('內側鼻支與外側鼻支（分布鼻腔前上部黏膜）、鼻外支（出鼻骨下緣後延續為鼻外神經，分布鼻背與鼻尖皮膚）、前顱窩硬腦膜的細支', 'Medial and lateral internal nasal branches to the front of the nasal cavity, the external nasal branch (leaves below the nasal bone as the external nasal nerve to the dorsum and tip of the nose) and fine twigs to the dura of the anterior cranial fossa'),
  },
  'nasociliary nerve': {
    來源: e('眼神經（V1）的三條分支之一，是其中分支最多的一條', 'One of the three branches of the ophthalmic nerve (V1), and the one with the most branches'),
    走向: e('經上眶裂、在總腱環之內入眼眶，從外側向內跨過視神經上方，沿眼眶內側壁前行；依序分出到睫狀神經節的感覺根、長睫神經、後篩神經與前篩神經，終末延續為滑車下神經；短睫神經則由睫狀神經節發出，內含它的感覺纖維', 'Enters the orbit through the superior orbital fissure inside the common tendinous ring, crosses above the optic nerve from lateral to medial and runs along the medial orbital wall; it gives the sensory root of the ciliary ganglion and the long ciliary, posterior ethmoidal and anterior ethmoidal nerves and ends as the infratrochlear nerve; the short ciliary nerves arise from the ciliary ganglion and contain its sensory fibres'),
    支配範圍: e('眼球（角膜、虹膜、睫狀體）、篩竇與蝶竇黏膜、鼻腔前上部黏膜、鼻背與鼻尖皮膚、內眼角附近眼瞼與淚囊的一般感覺；純感覺', 'General sensation of the eyeball (cornea, iris, ciliary body), the mucosa of the ethmoidal and sphenoidal sinuses and the anterosuperior nasal cavity, the skin of the nasal dorsum and tip, and the eyelids and lacrimal sac near the medial angle; purely sensory'),
    主要分支: e('睫狀神經節的感覺根、長睫神經、後篩神經、前篩神經與滑車下神經', 'Sensory root of the ciliary ganglion, long ciliary nerves, posterior ethmoidal, anterior ethmoidal and infratrochlear nerves'),
  },
  'posterior ethmoidal nerve': {
    來源: e('鼻睫神經（V1）在眼眶內側壁發出的細小分支', 'A slender branch of the nasociliary nerve (V1) arising at the medial wall of the orbit'),
    走向: e('與後篩動脈同行，經後篩孔離開眼眶，進入後篩竇與蝶竇', 'Accompanies the posterior ethmoidal artery through the posterior ethmoidal foramen out of the orbit to the posterior ethmoidal and sphenoidal sinuses'),
    支配範圍: e('後篩竇與蝶竇黏膜的一般感覺；純感覺', 'General sensation of the mucosa of the posterior ethmoidal cells and the sphenoidal sinus; purely sensory'),
    主要分支: e('沒有具名分支；終末支分布於蝶竇與後篩竇黏膜（部分人缺如）', 'No named branches; its terminal twigs supply the mucosa of the sphenoidal and posterior ethmoidal sinuses (absent in some people)'),
  },
  'optic nerve (ii)': {
    來源: e('第二對腦神經，由視網膜神經節細胞的軸突在視盤匯集，穿過鞏膜後極離開眼球而成；胚胎來源是腦的延伸', 'Cranial nerve II, formed by the axons of the retinal ganglion cells gathering at the optic disc and leaving the eyeball through the posterior sclera; developmentally an outgrowth of the brain'),
    走向: e('向後內行經眼眶，穿視神經管（與眼動脈同行）進入顱腔，在腦垂體前上方與對側合成視交叉，再成視徑，繞過大腦腳到外側膝狀體；眶內段包有硬膜、蛛網膜與軟膜，蛛網膜下腔與顱內相通；視網膜中央動脈與靜脈在其內走行，睫狀神經節位於它與外直肌之間', 'Runs backward and medially through the orbit, enters the cranial cavity through the optic canal together with the ophthalmic artery, joins its fellow in front of and above the pituitary gland as the optic chiasm and continues as the optic tract around the cerebral peduncle to the lateral geniculate body; in the orbit it is sheathed by dura, arachnoid and pia, the subarachnoid space being continuous with the intracranial one; the central retinal artery and vein run within it, and the ciliary ganglion lies between it and lateral rectus'),
    支配範圍: e('特殊感覺：視覺，純感覺；也是瞳孔對光反射的傳入路徑', 'Special sense of vision, purely sensory; also the afferent pathway of the pupillary light reflex'),
  },
  'frontal nerve': {
    來源: e('眼神經（V1）三條分支中位於中間的一條', 'The middle one of the three branches of the ophthalmic nerve (V1)'),
    走向: e('經上眶裂、在總腱環之外入眼眶，沿提上眼瞼肌上表面與眶頂骨膜之間向前，約在眼眶中部分成眶上神經與滑車上神經', 'Enters the orbit via the superior orbital fissure, lying outside the common tendinous ring, runs forward between the roof periosteum and levator palpebrae superioris and divides about the middle of the orbit into the supra-orbital and supratrochlear nerves'),
    支配範圍: e('經兩條終末支傳導前額、上眼瞼與前頭皮的一般感覺；純感覺', 'Through its two terminal branches, general sensation of the forehead, upper eyelid and anterior scalp; purely sensory'),
    主要分支: e('眶上神經與滑車上神經', 'Supra-orbital nerve and supratrochlear nerve'),
  },
  'supra-orbital nerve': {
    來源: e('額神經（V1）較大、位置較外側的終末支', 'The larger, lateral terminal branch of the frontal nerve (V1)'),
    走向: e('在提上眼瞼肌上方向前，經眶上切跡或眶上孔出眼眶（位置在眶上緣內側三分之一附近），分成淺支與深支，上行到前額與頭皮', 'Runs forward above levator palpebrae superioris and leaves the orbit through the supra-orbital notch or foramen near the medial third of the supra-orbital margin, then divides into superficial and deep branches that ascend to the forehead and scalp'),
    支配範圍: e('上眼瞼的皮膚與結膜、前額皮膚與前頭皮直到頭頂的一般感覺；純感覺', 'General sensation of the skin and conjunctiva of the upper eyelid, the forehead and the scalp as far back as the vertex; purely sensory'),
    主要分支: e('內側支與外側支（也可分為淺支與深支），分別分布前額中部與頭頂前部', 'Medial and lateral branches (or superficial and deep branches) to the forehead and the front of the scalp'),
  },
  'supratrochlear nerve': {
    來源: e('額神經（V1）較小、位置較內側的終末支', 'The smaller, medial terminal branch of the frontal nerve (V1)'),
    走向: e('沿眶頂內側向前，經滑車上方，與滑車上動脈同行，越過眶上緣內側（比眶上神經更靠近正中）上行到前額', 'Runs forward along the medial part of the orbital roof above the trochlea, accompanies the supratrochlear artery over the medial supra-orbital margin (nearer the midline than the supra-orbital nerve) and ascends to the forehead'),
    支配範圍: e('前額近正中處的皮膚、上眼瞼內側的皮膚與結膜的一般感覺；純感覺', 'General sensation of the skin of the forehead near the midline and of the skin and conjunctiva of the medial upper eyelid; purely sensory'),
    主要分支: e('終末支，沒有具名分支；向上分成數條細的皮支，分布於前額內側與上眼瞼內側', 'Terminal nerve with no named branches; it divides into fine cutaneous twigs for the medial forehead and the medial upper eyelid'),
  },
  'superior branch of oculomotor nerve': {
    來源: e('動眼神經（III）在上眶裂內、總腱環之內分出的較細上支', 'The smaller upper division of the oculomotor nerve (III), given off at the superior orbital fissure within the common tendinous ring'),
    走向: e('越過視神經上方向上前行，貼著上直肌下面進入；一小支穿過或繞過上直肌，抵達它上方的提上眼瞼肌', 'Passes above the optic nerve and enters the underside of superior rectus; a small branch passes through or around that muscle to reach levator palpebrae superioris above it'),
    支配範圍: e('運動支配上直肌（上提眼球）與提上眼瞼肌（上提上眼瞼）', 'Motor to superior rectus (elevating the eyeball) and levator palpebrae superioris (raising the upper eyelid)'),
  },
  'inferior branch of oculomotor nerve': {
    來源: e('動眼神經（III）在總腱環之內分出的較粗下支', 'The larger inferior branch of the oculomotor nerve (III), given off within the common tendinous ring'),
    走向: e('在視神經下方，與鼻睫神經、外旋神經一起位於總腱環內，分成三支，分別到內直肌、下直肌與下斜肌；到下斜肌的一支沿下直肌外緣前行，並發出到睫狀神經節的副交感根', 'Lies below the optic nerve with the nasociliary and abducens nerves inside the common tendinous ring and divides into three branches to medial rectus, inferior rectus and inferior oblique; the branch to inferior oblique runs along the lateral border of inferior rectus and gives off the parasympathetic root to the ciliary ganglion'),
    支配範圍: e('運動支配內直肌、下直肌與下斜肌；其副交感節前纖維經睫狀神經節換神經元，再分布到睫狀肌與瞳孔括約肌', 'Motor to medial rectus, inferior rectus and inferior oblique; its parasympathetic preganglionic fibres synapse in the ciliary ganglion and then supply the ciliary muscle and sphincter pupillae'),
  },
  'long ciliary nerve': {
    來源: e('鼻睫神經（V1）在眼眶內發出的細支，通常有兩條', 'A slender branch of the nasociliary nerve (V1) given off in the orbit, usually two in number'),
    走向: e('在鼻睫神經跨過視神經處發出，與短睫神經並行向前，穿過視神經附近的鞏膜後部入眼球，在鞏膜與脈絡膜之間向前到睫狀體與虹膜', 'Arises where the nasociliary nerve crosses the optic nerve, runs forward beside the short ciliary nerves, pierces the sclera near the optic nerve and passes forward between the sclera and the choroid to the ciliary body and iris'),
    支配範圍: e('虹膜、睫狀體與角膜的一般感覺；並帶有頸上神經節來的交感節後纖維，支配瞳孔開大肌', 'General sensation of the iris, ciliary body and cornea; it also carries sympathetic postganglionic fibres from the superior cervical ganglion to dilator pupillae'),
    主要分支: e('終末支，沒有具名分支；穿過鞏膜後沿脈絡膜上腔前行，分布於虹膜、睫狀體與角膜', 'Terminal nerve with no named branches; it pierces the sclera, runs forward in the suprachoroidal space and ends in the iris, ciliary body and cornea'),
  },
  'short ciliary nerve': {
    來源: e('睫狀神經節前緣發出的六至十條細神經', 'Six to ten fine nerves leaving the front of the ciliary ganglion'),
    走向: e('分成上、下兩群環繞視神經，與短後睫動脈伴行，穿過視神經周圍的鞏膜入眼球，在鞏膜與脈絡膜之間向前', 'Pass in an upper and a lower group around the optic nerve with the short posterior ciliary arteries, pierce the sclera around the optic nerve and run forward between the sclera and the choroid'),
    支配範圍: e('副交感節後纖維支配睫狀肌（調焦）與瞳孔括約肌（縮瞳）；也帶來鼻睫神經的感覺纖維（角膜、虹膜、睫狀體）與經過神經節的交感纖維（眼球內血管）', 'Postganglionic parasympathetic fibres to the ciliary muscle (accommodation) and sphincter pupillae (constriction); they also carry sensory fibres from the nasociliary nerve (cornea, iris, ciliary body) and sympathetic fibres passing through the ganglion (intraocular vessels)'),
    主要分支: e('終末支，沒有具名分支；由睫狀神經節發出約 6–10 條，環繞視神經進入眼球，分布於睫狀肌、瞳孔括約肌與脈絡膜', 'Terminal nerves with no named branches; about 6–10 leave the ciliary ganglion, enter the eyeball around the optic nerve and end in the ciliary muscle, sphincter pupillae and choroid'),
  },
  'ciliary ganglion': {
    來源: e('眼眶內的副交感神經節；節前纖維來自中腦的動眼神經副核，隨動眼神經下支（到下斜肌的分支）而來', 'A parasympathetic ganglion of the orbit; its preganglionic fibres come from the accessory nucleus of the oculomotor nerve in the midbrain, by way of the inferior branch of the oculomotor nerve (the branch to inferior oblique)'),
    走向: e('只有針頭般大小，位在眼眶後部、視神經與外直肌之間；有三條根：副交感根（動眼神經，在此換神經元）、感覺根（鼻睫神經）、交感根（來自頸內動脈周圍神經叢），後兩者只是穿過，不換神經元；節後纖維組成短睫神經', 'Pin-head sized, in the posterior orbit between the optic nerve and lateral rectus; it has three roots: a parasympathetic root (oculomotor nerve, where the neurons synapse), a sensory root (nasociliary nerve) and a sympathetic root (from the plexus around the internal carotid artery), the last two passing through without synapsing; its postganglionic fibres form the short ciliary nerves'),
    支配範圍: e('經短睫神經分布到睫狀肌（調焦）與瞳孔括約肌（縮瞳）', 'Through the short ciliary nerves, the ciliary muscle (accommodation) and sphincter pupillae (constriction)'),
    主要分支: e('短睫狀神經（約 6–10 條），帶副交感纖維到睫狀肌與瞳孔括約肌，帶感覺與交感纖維到眼球', 'Short ciliary nerves (about 6–10), carrying parasympathetic fibres to the ciliary muscle and sphincter pupillae and sensory and sympathetic fibres to the eyeball'),
  },
  'infratrochlear nerve': {
    來源: e('鼻睫神經（V1）的終末支，在前篩神經發出之後延續而成', 'The terminal branch of the nasociliary nerve (V1), continuing after the anterior ethmoidal nerve has been given off'),
    走向: e('沿眼眶內側壁、內直肌上緣向前，在上斜肌滑車的下方離開眼眶，到達內眼角', 'Runs forward along the medial orbital wall above the upper border of medial rectus, leaves the orbit below the trochlea of superior oblique and reaches the medial angle of the eye'),
    支配範圍: e('內眼角附近的眼瞼與結膜、淚囊、淚阜，以及鼻根與鼻背上部皮膚的一般感覺；純感覺', 'General sensation of the eyelids and conjunctiva near the medial angle, the lacrimal sac and caruncle, and the skin of the root and upper dorsum of the nose; purely sensory'),
    主要分支: e('終末支；沒有具名分支，分成眼瞼支與鼻側皮支，分布於內眼角、淚囊、淚阜與鼻根', 'Terminal nerve with no named branches; it divides into palpebral and nasal twigs for the medial canthus, lacrimal sac, caruncle and root of the nose'),
  },
  'vestibulocochlear nerve (viii)': {
    來源: e('第八對腦神經，由來自前庭神經節的前庭神經與來自螺旋神經節的耳蝸神經合成', 'Cranial nerve VIII, formed by the vestibular nerve from the vestibular ganglion and the cochlear nerve from the spiral ganglion'),
    走向: e('兩部在內耳道內合成一條，與顏面神經一同穿過顳骨岩部的內耳道，經內耳孔進入後顱窩，在腦橋下緣、顏面神經外側入腦幹（小腦橋腦角）', 'The two parts join in the internal acoustic meatus, and the nerve runs with the facial nerve through the petrous temporal bone, leaves the internal acoustic meatus through its porus into the posterior cranial fossa and reaches the brainstem at the lower border of the pons, lateral to the facial nerve (cerebellopontine angle)'),
    支配範圍: e('特殊感覺：耳蝸部傳導聽覺、前庭部傳導平衡覺；純感覺，沒有運動纖維', 'Special senses: the cochlear part carries hearing and the vestibular part carries balance; purely sensory, with no motor fibres'),
  },
  'cochlear nerve': {
    來源: e('耳蝸蝸軸內螺旋神經節雙極神經元的軸突；周圍突連到柯蒂氏器的毛細胞', 'Axons of the bipolar neurons of the spiral ganglion in the modiolus of the cochlea, whose peripheral processes connect to the hair cells of the spiral organ'),
    走向: e('在蝸軸內聚成束，由內耳道底離開耳蝸，在內耳道內與前庭神經合成前庭耳蝸神經，入腦幹後止於耳蝸神經核', 'The axons gather in the modiolus, leave the cochlea at the fundus of the internal acoustic meatus, join the vestibular nerve there to form the vestibulocochlear nerve and end in the cochlear nuclei of the brainstem'),
    支配範圍: e('特殊感覺：傳導耳蝸管內柯蒂氏器毛細胞產生的聽覺訊號；純感覺', 'Special sense: carries the hearing signals generated by the hair cells of the spiral organ in the cochlear duct; purely sensory'),
  },
  'vestibular nerve': {
    來源: e('內耳道底前庭神經節（斯卡帕神經節）雙極神經元的軸突；周圍突連到壺腹嵴、橢圓囊斑與球囊斑', 'Axons of the bipolar neurons of the vestibular ganglion at the fundus of the internal acoustic meatus, whose peripheral processes connect to the ampullary crests, the macula of the utricle and the macula of the saccule'),
    走向: e('由前庭神經節向內行，在內耳道內與耳蝸神經合成前庭耳蝸神經，入腦幹後止於前庭神經核，部分纖維直接到小腦', 'Runs medially from the ganglion, joins the cochlear nerve in the internal acoustic meatus to form the vestibulocochlear nerve and ends in the vestibular nuclei of the brainstem, some fibres going directly to the cerebellum'),
    支配範圍: e('特殊感覺：傳導平衡覺，包括三個半規管壺腹嵴的頭部旋轉訊息，以及橢圓囊斑與球囊斑的直線加速度與重力方向；純感覺', 'Special sense: carries balance information, namely head rotation from the ampullary crests of the three semicircular ducts and linear acceleration and the direction of gravity from the maculae of the utricle and saccule; purely sensory'),
  },
  'aponeurosis of epicranius': {
    附著: e('寬廣的腱膜，覆蓋顱頂，前連額肌、後連枕肌，是頭皮的第三層；兩側向顳區變薄，續為顳筋膜', 'a broad tendinous sheet over the vault of the skull, joined in front to frontalis and behind to occipitalis, the third layer of the scalp; it thins out laterally and continues into the temporal fascia'),
    作用: e('把額肌與枕肌連成一個整體，額肌收縮時以枕肌為後方定點牽動頭皮，使眉毛上提、額部起皺；其下方的疏鬆結締組織讓頭皮能在顱骨上滑動，也是感染容易擴散的層次', 'links frontalis and occipitalis into one muscle, so that frontalis pulls the scalp forward against the fixed occipitalis, raising the eyebrows and wrinkling the forehead; the loose connective tissue beneath it lets the scalp slide over the skull and is the layer along which infection spreads easily'),
  },
  'thyrohyoid membrane': {
    附著: e('上緣附著於舌骨體與大角的後上緣，下緣附著於甲狀軟骨板的上緣；中央增厚為甲狀舌骨正中韌帶，兩側後緣增厚為甲狀舌骨外側韌帶（內含小麥軟骨）', 'its upper edge is fixed to the posterior upper margin of the body and greater horns of the hyoid, its lower edge to the upper border of the thyroid lamina; it thickens centrally as the median thyrohyoid ligament and at its posterior borders as the lateral thyrohyoid ligaments, which contain the triticeal cartilage'),
    作用: e('把喉懸吊在舌骨下方，吞嚥時讓喉隨舌骨一同上提；上喉神經內支與上喉動脈、靜脈從側面穿過它進入喉', 'suspends the larynx from the hyoid so that the larynx rises with the hyoid in swallowing; the internal branch of the superior laryngeal nerve and the superior laryngeal vessels pierce it on each side to enter the larynx'),
  },
  'suspensory ligament of lens': {
    附著: e('由睫狀體與睫狀突伸出的許多細小帶纖維組成，呈放射狀向內附著在水晶體赤道附近的前後囊', 'made up of many fine zonular fibres running from the ciliary body and ciliary processes radially inward to the anterior and posterior capsule near the equator of the lens'),
    作用: e('把水晶體懸吊在虹膜後方，並把睫狀肌的收縮與放鬆傳給水晶體：看近時睫狀肌收縮，懸韌帶鬆弛，水晶體因自身彈性變厚變圓；看遠時睫狀肌放鬆，懸韌帶拉緊，水晶體被拉扁', 'holds the lens behind the iris and transmits the contraction and relaxation of the ciliary muscle to it: in near vision the ciliary muscle contracts, the ligament slackens and the lens thickens by its own elasticity; in distant vision the muscle relaxes, the ligament tightens and the lens is flattened'),
  },
  'pharyngeal raphe': {
    附著: e('咽後壁正中的纖維縫，上端附著於枕骨基底部的咽結節，向下延伸到食道起始處；上、中、下咽縮肌的纖維從兩側止於此縫', 'a fibrous seam in the midline of the posterior pharyngeal wall, fixed above to the pharyngeal tubercle on the basilar part of the occipital bone and running down toward the start of the oesophagus; the fibres of the superior, middle and inferior constrictors insert into it from each side'),
    作用: e('作為左右咽縮肌共同的止點，使它們合成一條肌肉管，收縮時由上往下依序擠壓，把食團推向食道', 'the common insertion of the constrictors of both sides, joining them into one muscular tube that squeezes from above downward to drive the bolus toward the oesophagus'),
  },
  'pterygomandibular raphe': {
    附著: e('腱性的纖維帶，上端附著於蝶骨翼突內側板的翼鉤，下端附著於下頜骨的下頜舌骨肌線後端、最後一顆大臼齒後方；位於前方的頰肌與後方的上咽縮肌之間，在口腔黏膜下形成一道皺襞', 'a tendinous band fixed above to the pterygoid hamulus of the medial pterygoid plate and below to the posterior end of the mylohyoid line of the mandible behind the last molar; it lies between buccinator in front and the superior pharyngeal constrictor behind and raises a mucosal fold in the mouth'),
    作用: e('供頰肌與上咽縮肌附著的共同帶，把兩塊肌肉在這條線上連成一體，使頰肌壓緊臉頰、上咽縮肌收縮咽壁；也是下齒槽神經阻滯麻醉進針時的位置標誌', 'the common attachment line of buccinator and the superior constrictor, joining the two muscles so that buccinator presses the cheek against the teeth and the constrictor narrows the pharyngeal wall; it is also a landmark for needle placement in an inferior alveolar nerve block'),
  },
  'stylohyoid ligament': {
    附著: e('細長的纖維索，上端附著於顳骨莖突尖端，下端附著於舌骨小角（舌骨體與大角交界處）；是第二咽弓軟骨的遺跡，有時部分鈣化', 'a slender fibrous cord fixed above to the tip of the styloid process of the temporal bone and below to the lesser horn of the hyoid bone; a remnant of the cartilage of the second pharyngeal arch that may be partly calcified'),
    作用: e('把舌骨向上懸吊在顱底，並供中咽縮肌附著；莖突咽肌與舌咽神經在其附近下行，神經從上、中咽縮肌之間進入咽壁', 'suspends the hyoid from the skull base and gives attachment to the middle pharyngeal constrictor; stylopharyngeus and the glossopharyngeal nerve descend close to it, and the nerve enters the pharyngeal wall between the superior and middle constrictors'),
  },
});

// Heart and adjoining great vessels (heart quiz). Standard textbook anatomy; variable branching is described as "常見".
Object.assign(CARD_EXTRAS, {
  'right coronary artery': {
    來源: e('升主動脈的右冠狀竇', 'Right aortic sinus of the ascending aorta'),
    走向: e('沿右房室溝（冠狀溝）向右下行，繞過心臟右緣至後方', 'Runs in the right atrioventricular (coronary) groove, around the right border to the back of the heart'),
    主要分支: e('竇房結支、右緣支、後室間支（後降支）、房室結支（常見）', 'Sinoatrial nodal branch, right marginal branch, posterior interventricular branch and atrioventricular nodal branch (common pattern)'),
    供應範圍: e('右心房、右心室與室間隔後部；多數人亦供應竇房結與房室結', 'Right atrium, right ventricle and the posterior part of the interventricular septum; in most people also the sinoatrial and atrioventricular nodes'),
  },
  'right inferolateral branch of right coronary artery': {
    來源: e('右冠狀動脈', 'Right coronary artery'),
    走向: e('沿心臟下緣向心尖方向走行', 'Runs along the inferior border of the heart towards the apex'),
    供應範圍: e('右心室下緣的心壁', 'The wall of the right ventricle along the inferior border'),
  },
  'left coronary artery': {
    來源: e('升主動脈的左冠狀竇', 'Left aortic sinus of the ascending aorta'),
    走向: e('短幹行於肺動脈幹與左心耳之間，隨即分為兩支', 'A short main stem passing between the pulmonary trunk and the left auricle, then dividing into two branches'),
    主要分支: e('前室間動脈（左前降支）與迴旋支', 'Anterior interventricular artery (left anterior descending) and circumflex artery'),
    供應範圍: e('左心房、左心室與室間隔前部', 'Left atrium, left ventricle and the anterior part of the interventricular septum'),
  },
  'anterior interventricular artery': {
    來源: e('左冠狀動脈', 'Left coronary artery'),
    走向: e('沿前室間溝向心尖下行，常繞過心尖至後室間溝', 'Descends in the anterior interventricular groove towards the apex, often turning round it into the posterior groove'),
    主要分支: e('對角支與室間隔支（中隔支）', 'Diagonal branches and septal branches'),
    供應範圍: e('左心室前壁、室間隔前部與右心室前壁的一部分', 'Anterior wall of the left ventricle, the anterior part of the interventricular septum and part of the anterior wall of the right ventricle'),
  },
  'septal branches of anterior interventricular artery': {
    來源: e('前室間動脈', 'Anterior interventricular artery'),
    走向: e('穿入室間隔', 'Penetrate the interventricular septum'),
    供應範圍: e('室間隔（含部分傳導系統）', 'The interventricular septum, including part of the conducting system'),
  },
  'circumflex artery': {
    來源: e('左冠狀動脈', 'Left coronary artery'),
    走向: e('沿左房室溝（冠狀溝）繞向心臟後方', 'Follows the left atrioventricular (coronary) groove round to the back of the heart'),
    主要分支: e('左緣支（鈍緣支）', 'Left marginal branch'),
    供應範圍: e('左心房與左心室的外側壁及後壁', 'Left atrium and the lateral and posterior walls of the left ventricle'),
  },
  'great cardiac vein': {
    來源: e('心尖附近，前室間溝下端', 'Near the apex, at the lower end of the anterior interventricular groove'),
    走向: e('伴隨前室間動脈上行，再沿左房室溝繞向後方，續為冠狀竇', 'Ascends beside the anterior interventricular artery, then follows the left atrioventricular groove to the back and continues as the coronary sinus'),
    主要分支: e('左緣靜脈、左心室後靜脈等屬支', 'Tributaries include the left marginal vein and the posterior vein of the left ventricle'),
    引流範圍: e('心臟前面與左側，注入冠狀竇', 'Anterior and left parts of the heart; drains into the coronary sinus'),
  },
  'middle cardiac vein': {
    來源: e('心尖附近', 'Near the apex'),
    走向: e('沿後室間溝上行，注入冠狀竇', 'Ascends in the posterior interventricular groove and drains into the coronary sinus'),
    引流範圍: e('左、右心室的後面與室間隔後部', 'Posterior surfaces of both ventricles and the posterior part of the septum'),
  },
  'inferior vein of left ventricle': {
    走向: e('沿左心室下壁走行，注入冠狀竇或心大靜脈', 'Runs along the inferior wall of the left ventricle and drains into the coronary sinus or the great cardiac vein'),
    引流範圍: e('左心室下壁', 'Inferior wall of the left ventricle'),
  },
  'posterior vein of left ventricle': {
    走向: e('沿左心室後壁走行，注入冠狀竇', 'Runs along the posterior wall of the left ventricle and drains into the coronary sinus'),
    引流範圍: e('左心室後壁', 'Posterior wall of the left ventricle'),
  },
  'coronary sinus': {
    來源: e('心大靜脈在左房室溝後部的延續', 'Continuation of the great cardiac vein in the posterior part of the left atrioventricular groove'),
    走向: e('位於後方的左房室溝內，向右開口於右心房', 'Lies in the posterior atrioventricular groove and opens to the right into the right atrium'),
    主要分支: e('心中靜脈、心小靜脈、左心室後靜脈、左緣靜脈', 'Middle and small cardiac veins, posterior vein of the left ventricle, left marginal vein'),
    引流範圍: e('絕大部分心臟的靜脈血', 'Most of the venous blood of the heart'),
  },
  'ascending aorta': {
    來源: e('左心室（經主動脈瓣）', 'Left ventricle, through the aortic valve'),
    走向: e('向上、向前、向右行，於胸骨角水平續為主動脈弓', 'Passes upward, forward and to the right, becoming the aortic arch at the level of the sternal angle'),
    主要分支: e('左、右冠狀動脈', 'Left and right coronary arteries'),
    供應範圍: e('心臟（經冠狀動脈），並將血液送往全身', 'The heart (through the coronary arteries); it also carries blood on to the whole body'),
  },
  'aortic arch': {
    來源: e('升主動脈', 'Ascending aorta'),
    走向: e('向後、向左彎，越過左主支氣管，續為降主動脈', 'Arches backward and to the left over the left main bronchus and continues as the descending aorta'),
    主要分支: e('頭臂動脈幹、左總頸動脈、左鎖骨下動脈', 'Brachiocephalic trunk, left common carotid artery and left subclavian artery'),
    供應範圍: e('頭頸部與上肢', 'Head, neck and upper limbs'),
  },
  'pulmonary trunk': {
    來源: e('右心室（經肺動脈瓣）', 'Right ventricle, through the pulmonary valve'),
    走向: e('向上、向後行，於主動脈弓下方分為左、右肺動脈', 'Ascends and passes backward, dividing below the aortic arch into the left and right pulmonary arteries'),
    主要分支: e('左肺動脈、右肺動脈', 'Left and right pulmonary arteries'),
    供應範圍: e('將缺氧血送往兩肺', 'Carries deoxygenated blood to both lungs'),
  },
  'bifurcation of pulmonary trunk': {
    來源: e('肺動脈幹', 'Pulmonary trunk'),
    走向: e('肺動脈幹在此分為左、右肺動脈', 'The pulmonary trunk divides here into the left and right pulmonary arteries'),
    主要分支: e('左肺動脈、右肺動脈', 'Left and right pulmonary arteries'),
  },
  'left pulmonary artery': {
    來源: e('肺動脈幹分叉處', 'Bifurcation of the pulmonary trunk'),
    走向: e('越過左主支氣管前方進入左肺門', 'Passes in front of the left main bronchus to the hilum of the left lung'),
    供應範圍: e('左肺（缺氧血）', 'Left lung (deoxygenated blood)'),
  },
  'right pulmonary artery': {
    來源: e('肺動脈幹分叉處', 'Bifurcation of the pulmonary trunk'),
    走向: e('經升主動脈與上腔靜脈後方、右主支氣管前方進入右肺門', 'Passes behind the ascending aorta and superior vena cava and in front of the right main bronchus to the hilum of the right lung'),
    供應範圍: e('右肺（缺氧血）', 'Right lung (deoxygenated blood)'),
  },
  'left superior pulmonary vein': {走向: e('由左肺門向內行，注入左心房', 'Passes from the hilum of the left lung to the left atrium'), 引流範圍: e('左肺上葉', 'Upper lobe of the left lung')},
  'left inferior pulmonary vein': {走向: e('由左肺門向內行，注入左心房', 'Passes from the hilum of the left lung to the left atrium'), 引流範圍: e('左肺下葉', 'Lower lobe of the left lung')},
  // Lung quiz: main bronchi and bronchial arteries (standard textbook anatomy; variable origin is written as 常見).
  'main bronchus': {
    位置: e('由氣管分叉處（隆凸）向左下外行，進入左肺門', 'Runs down and to the left from the bifurcation of the trachea (carina) to the hilum of the left lung'),
    '構造／毗鄰關係': e('較右主支氣管長而窄、走向較水平；主動脈弓由上方跨過，前方有左肺動脈，後方有食道與降主動脈；入肺門後分為上葉與下葉支氣管', 'Longer, narrower and more horizontal than the right main bronchus; the aortic arch arches over it, the left pulmonary artery lies in front and the oesophagus and descending aorta behind; it divides into upper and lower lobar bronchi'),
    '血液供應／神經': e('支氣管動脈；肺叢（迷走神經與交感神經）', 'Bronchial arteries; pulmonary plexus (vagus and sympathetic nerves)'),
  },
  'main bronchus proper': {
    位置: e('由氣管分叉處（隆凸）向右下外行，進入右肺門', 'Runs down and to the right from the bifurcation of the trachea (carina) to the hilum of the right lung'),
    '構造／毗鄰關係': e('較左主支氣管短而寬、走向較垂直（異物較易落入右側）；奇靜脈弓由後上方跨過；在進入肺門前先分出右上葉支氣管（動脈上支氣管），其餘部分續為中間支氣管', 'Shorter, wider and more vertical than the left main bronchus (inhaled objects enter the right side more easily); the arch of the azygos vein passes over it from behind; before the hilum it gives off the upper lobe bronchus (eparterial bronchus) and the rest continues as the bronchus intermedius'),
    '血液供應／神經': e('支氣管動脈；肺叢（迷走神經與交感神經）', 'Bronchial arteries; pulmonary plexus (vagus and sympathetic nerves)'),
  },
  'bronchial artery': {
    來源: e('胸主動脈（常見：左側兩條直接發自胸主動脈，右側常與第 3 肋間後動脈共幹）', 'Thoracic aorta (commonly two on the left directly from the aorta; the right usually shares a trunk with the 3rd posterior intercostal artery)'),
    走向: e('沿主支氣管後壁進入肺門，隨支氣管樹向下分支', 'Runs along the back of the main bronchus into the hilum and branches along the bronchial tree'),
    主要分支: e('隨支氣管分支的小動脈（本模型為單一示意構造）', 'Small arteries that follow the bronchi (a single schematic structure in this model)'),
    供應範圍: e('支氣管壁、肺的結締組織支架、肺門淋巴結與臟層胸膜（含氧血，屬肺的營養血管）', 'Bronchial walls, the connective tissue framework of the lung, hilar lymph nodes and visceral pleura (oxygenated blood; the nutrient supply of the lung)'),
  },
  'right superior pulmonary vein': {走向: e('由右肺門向內行，注入左心房', 'Passes from the hilum of the right lung to the left atrium'), 引流範圍: e('右肺上葉與中葉', 'Upper and middle lobes of the right lung')},
  'right inferior pulmonary vein': {走向: e('由右肺門向內行，注入左心房', 'Passes from the hilum of the right lung to the left atrium'), 引流範圍: e('右肺下葉', 'Lower lobe of the right lung')},
});

const ORDINALS: [string, string][] = [['first', '一'], ['second', '二'], ['third', '三'], ['fourth', '四'], ['fifth', '五'], ['sixth', '六'], ['seventh', '七'], ['eighth', '八'], ['ninth', '九'], ['tenth', '十'], ['eleventh', '十一'], ['twelfth', '十二']];
const CERVICAL: CardExtra = {
  主要標誌: e('椎體小而寬、橫突孔、棘突多為分叉（第三至第六頸椎）、上下關節突', 'Small wide body, transverse foramen, spinous process usually bifid (C3–C6), superior and inferior articular processes'),
  相關關節: e('椎間盤（椎體間）、關節突關節（上下相鄰椎骨）', 'Intervertebral discs (between bodies) and facet (zygapophysial) joints with the adjacent vertebrae'),
};
const THORACIC: CardExtra = {
  主要標誌: e('肋凹（椎體與橫突）、細長向下傾斜的棘突、關節突面近冠狀面', 'Costal facets on the body and transverse processes, long downward-sloping spinous process, articular facets close to the coronal plane'),
  相關關節: e('肋椎關節（肋頭關節與肋橫突關節）、椎間盤、關節突關節', 'Costovertebral joints (joint of the rib head and costotransverse joint), intervertebral discs and facet joints'),
};
const LUMBAR: CardExtra = {
  主要標誌: e('椎體大而厚、短而呈方形的水平棘突、乳突與副突、關節突面近矢狀面', 'Large thick body, short square horizontal spinous process, mammillary and accessory processes, articular facets close to the sagittal plane'),
  相關關節: e('椎間盤、關節突關節；第五腰椎與薦骨構成腰薦關節', 'Intervertebral discs and facet joints; L5 forms the lumbosacral joint with the sacrum'),
};
for (const [word, number] of ORDINALS) {
  if (!['seventh'].includes(word) && number.length === 1 && '三四五六'.includes(number)) CARD_EXTRAS[`${word} cervical vertebra`] = CERVICAL;
  CARD_EXTRAS[`${word} thoracic vertebra`] = THORACIC;
  if ('一二三四五'.includes(number) && number.length === 1) CARD_EXTRAS[`${word} lumbar vertebra`] = LUMBAR;
}
CARD_EXTRAS['seventh cervical vertebra'] = {
  主要標誌: e('棘突長且不分叉，體表易於觸及（隆椎）；橫突孔較小', 'Long non-bifid spinous process that is easily palpated (vertebra prominens); small transverse foramen'),
  相關關節: CERVICAL.相關關節,
};
CARD_EXTRAS['eleventh thoracic vertebra'] = {...THORACIC, 主要標誌: e('只有單一肋凹（在椎體上）、無橫突肋凹、棘突短而近水平', 'A single costal facet on the body, no transverse costal facet, short nearly horizontal spinous process')};
CARD_EXTRAS['twelfth thoracic vertebra'] = {...THORACIC, 主要標誌: e('只有單一肋凹（在椎體上）、無橫突肋凹，兼具胸椎與腰椎的特徵', 'A single costal facet on the body, no transverse costal facet, with features of both thoracic and lumbar vertebrae')};
CARD_EXTRAS['arch of aorta'] = CARD_EXTRAS['aortic arch'];

// Lung quiz: the fields the pulmonary arteries and veins were missing (their origin and main branches), so that they can be asked in level 2 as well.
const pa = (side: string) => ({主要分支: e(`${side}肺葉動脈，再隨支氣管分為肺段動脈`, `Lobar arteries of the ${side === '左' ? 'left' : 'right'} lung, then segmental arteries following the bronchi`)});
Object.assign(CARD_EXTRAS['left pulmonary artery'], pa('左'));
Object.assign(CARD_EXTRAS['right pulmonary artery'], pa('右'));
const pv = (side: string, lobes: string, lobesEn: string) => ({來源: e('肺泡周圍毛細血管網匯集而成的肺段靜脈', 'Segmental veins collected from the capillary network around the alveoli'), 主要分支: e(`${side}${lobes}的肺段靜脈`, `Segmental veins of the ${lobesEn}`)});
Object.assign(CARD_EXTRAS['left superior pulmonary vein'], pv('左', '上葉（含舌葉）', 'upper lobe (including the lingula) of the left lung'));
Object.assign(CARD_EXTRAS['left inferior pulmonary vein'], pv('左', '下葉', 'lower lobe of the left lung'));
Object.assign(CARD_EXTRAS['right superior pulmonary vein'], pv('右', '上葉與中葉', 'upper and middle lobes of the right lung'));
Object.assign(CARD_EXTRAS['right inferior pulmonary vein'], pv('右', '下葉', 'lower lobe of the right lung'));

// ===== R01 begin: segmental bronchial trees of both lungs (card batch R01). Standard anatomy only; a field we are not sure of stays out. =====
{
  // [zh name, en name, lobe zh, lobe en, segment zh, segment en, position zh, position en]
  const SEGMENTS: Array<[string, string, string, string, string]> = [
    ['right apical segmental bronchial tree', '右上葉尖段', '尖段（第一段）', '位在右肺上葉最上方，向上伸入肺尖', 'Right upper lobe, apical segment (S1): the uppermost part, reaching into the lung apex'],
    ['right posterior segmental bronchial tree', '右上葉後段', '後段（第二段）', '位在右肺上葉的後外側，貼近第二到第四肋骨後部', 'Right upper lobe, posterior segment (S2): the back and outer part, against the back of ribs two to four'],
    ['right anterior segmental bronchial tree', '右上葉前段', '前段（第三段）', '位在右肺上葉的前部，貼近前胸壁', 'Right upper lobe, anterior segment (S3): the front part, against the anterior chest wall'],
    ['lateral segmental bronchial tree', '右中葉外側段', '外側段（第四段）', '位在右肺中葉外側，貼近腋區胸壁，後下方鄰斜裂', 'Right middle lobe, lateral segment (S4): the outer part, against the axillary chest wall and bordered behind and below by the oblique fissure'],
    ['medial segmental bronchial tree', '右中葉內側段', '內側段（第五段）', '位在右肺中葉內側，貼近縱隔與右心緣', 'Right middle lobe, medial segment (S5): the inner part, against the mediastinum and right heart border'],
    ['right superior segmental bronchial tree', '右下葉上段', '上段（第六段）', '位在右肺下葉最上方，貼近肺後部，在斜裂上部的後方', 'Right lower lobe, superior segment (S6): the uppermost part of the lower lobe, lying at the back behind the upper part of the oblique fissure'],
    ['right medial basal segmental bronchial tree', '右下葉內側底段', '內側底段（第七段）', '位在右肺下葉底部的內側，緊貼縱隔與橫膈', 'Right lower lobe, medial basal segment (S7): the inner part of the base, against the mediastinum and diaphragm'],
    ['right anterior basal segmental bronchial tree', '右下葉前底段', '前底段（第八段）', '位在右肺下葉底部的前側，貼近橫膈與前下方胸壁', 'Right lower lobe, anterior basal segment (S8): the front of the base, against the diaphragm and lower anterior chest wall'],
    ['right lateral basal segmental bronchial tree', '右下葉外側底段', '外側底段（第九段）', '位在右肺下葉底部的外側，貼近側胸壁與橫膈', 'Right lower lobe, lateral basal segment (S9): the outer part of the base, against the lateral chest wall and diaphragm'],
    ['right posterior basal segmental bronchial tree', '右下葉後底段', '後底段（第十段）', '位在右肺下葉底部的後側，是下葉最靠後的一段', 'Right lower lobe, posterior basal segment (S10): the back of the base, the most posterior segment of the lower lobe'],
    ['left apical segmental bronchial tree', '左上葉尖段', '尖段（與後段合稱尖後段，即第一加第二段）', '位在左肺上葉最上方，向上伸入肺尖，常與後段共用一條段支氣管', 'Left upper lobe, apical segment (usually combined with the posterior segment as the apicoposterior segment, with a shared segmental bronchus)'],
    ['left posterior segmental bronchial tree', '左上葉後段', '後段（與尖段合稱尖後段，即第一加第二段）', '位在左肺上葉的後外側，貼近後上胸壁', 'Left upper lobe, posterior segment (combined with the apical segment as the apicoposterior segment): the back and outer part, against the posterior upper chest wall'],
    ['left anterior segmental bronchial tree', '左上葉前段', '前段（第三段）', '位在左肺上葉的前側，貼近前胸壁', 'Left upper lobe, anterior segment (S3): the front part, against the anterior chest wall'],
    ['superior lingular bronchial tree', '左上葉上舌段', '上舌段（第四段）', '位在左肺舌葉（左肺上葉前下方的舌狀部分）上部，緊接在心切跡的下方', 'Left upper lobe, superior lingular segment (S4): the upper part of the lingula (the tongue-shaped lower front part of the left upper lobe), just below the cardiac notch'],
    ['inferior lingular bronchial tree', '左上葉下舌段', '下舌段（第五段）', '位在左肺舌葉下部，貼近心臟左緣，下方靠近橫膈', 'Left upper lobe, inferior lingular segment (S5): the lower part of the lingula, against the left heart border and close to the diaphragm below'],
    ['left superior segmental bronchial tree', '左下葉上段', '上段（第六段）', '位在左肺下葉最上方，沿後側向上', 'Left lower lobe, superior segment (S6): the uppermost part of the lower lobe, at the back'],
    ['left medial basal segmental bronchial tree', '左下葉內側底段', '內側底段（常與前底段合稱前內側底段）', '位在左肺下葉底部的內側，鄰縱隔與心臟，常與前底段合成同一段', 'Left lower lobe, medial basal segment (often joined with the anterior basal segment as the anteromedial basal segment): the inner part of the base, near the mediastinum and heart'],
    ['left anterior basal segmental bronchial tree', '左下葉前底段', '前底段（第八段）', '位在左肺下葉底部的前側，貼近橫膈與前下方胸壁', 'Left lower lobe, anterior basal segment (S8): the front of the base, against the diaphragm and lower anterior chest wall'],
    ['left lateral basal segmental bronchial tree', '左下葉外側底段', '外側底段（第九段）', '位在左肺下葉底部的外側，貼近側胸壁與橫膈', 'Left lower lobe, lateral basal segment (S9): the outer part of the base, against the lateral chest wall and diaphragm'],
    ['left posterior basal segmental bronchial tree', '左下葉後底段', '後底段（第十段）', '位在左肺下葉底部的後側，是左下葉最靠後的一段', 'Left lower lobe, posterior basal segment (S10): the back of the base, the most posterior segment of the left lower lobe'],
  ];
  for (const [key, zhName, segZh, posZh, posEn] of SEGMENTS) {
    CARD_EXTRAS[key] = {
      位置: e(`${zhName}${segZh.replace(/^[^（]*/, '')}的支氣管樹：${posZh}`, posEn),
      組成: e('由該肺段的段支氣管及其逐級分出的細支氣管組成；段支氣管是三級（段）支氣管，管壁有軟骨片與平滑肌，管徑愈小軟骨愈少，到細支氣管就沒有軟骨', 'The segmental bronchus of this bronchopulmonary segment and the bronchioles that branch from it; a segmental bronchus is a tertiary bronchus whose wall has cartilage plates and smooth muscle, the cartilage thinning as the airways narrow until the bronchioles have none'),
      毗鄰: e('段支氣管與同一肺段的肺動脈分支伴行，兩者位在肺段中央，肺靜脈分支走在相鄰肺段之間的結締組織隔，所以每個肺段可以獨立切除', 'The segmental bronchus runs with the segmental branch of the pulmonary artery in the centre of the segment, while tributaries of the pulmonary veins run in the connective-tissue septa between neighbouring segments, so each segment can be resected on its own'),
      血液供應: e('支氣管壁由支氣管動脈（來自胸主動脈或肋間後動脈）供應，氣體交換部分由同一肺段的肺動脈分支供應', 'The airway wall is supplied by bronchial arteries (from the thoracic aorta or posterior intercostal arteries) while the gas-exchanging parts are supplied by the segmental branch of the pulmonary artery'),
      神經支配: e('迷走神經的副交感纖維使支氣管平滑肌收縮、增加黏液分泌，交感纖維（第二至第五胸節）使其舒張；兩者組成肺叢，從肺門進入', 'Parasympathetic fibres from the vagus constrict the bronchial smooth muscle and increase mucus secretion while sympathetic fibres (T2–T5) relax it; both reach the airway through the pulmonary plexus at the hilum'),
    };
  }
}
// ===== R01 end =====

// ===== B04–B05 begin: head-and-neck muscles, ligaments and organ structures (card batches B04 and B05). Standard anatomy only; a field we are not sure of stays out. =====
const PHARYNX_NERVE = {
  神經支配: e('迷走神經的咽支，經咽神經叢', 'Pharyngeal branches of the vagus nerve, through the pharyngeal plexus'),
};
Object.assign(CARD_EXTRAS, {
  'depressor septi nasi': {
    起點: e('上頜骨中切牙上方的牙槽隆起處，位於口輪匝肌深面', 'Alveolar eminence of the maxilla above the central incisor, deep to orbicularis oris'),
    止點: e('鼻中隔可動部分的下緣與鼻翼後部，纖維與鼻肌相連', 'Lower margin of the mobile part of the nasal septum and the back of the nasal ala, blending with fibres of nasalis'),
    作用: e('把鼻中隔與鼻尖向下拉；與鼻肌橫部關係密切，對鼻孔也有影響', 'Pulls the nasal septum and the tip of the nose downward; it is closely related to the transverse part of nasalis and also has an effect on the nostril'),
    神經支配: e('顏面神經的頰支', 'Buccal branches of the facial nerve'),
  },
  'superior pharyngeal constrictor': {
    起點: e('翼突內側板下部與翼突鉤、翼下頜縫、下頜骨內面後端（下頜舌骨線末端）以及舌根的外側緣', 'Lower medial pterygoid plate and pterygoid hamulus, pterygomandibular raphe, the posterior end of the mylohyoid line on the inner surface of the mandible, and the side of the tongue base'),
    止點: e('在後方止於咽縫上部；最上緣以咽顱底筋膜附著於枕骨底部的咽結節', 'Upper part of the pharyngeal raphe at the back; its top edge reaches the pharyngeal tubercle of the occipital bone through the pharyngobasilar fascia'),
    作用: e('收縮咽壁，吞嚥時自上而下依序推動食團，並協助封閉鼻咽', 'Narrows the pharyngeal wall and drives the food bolus downward in sequence during swallowing, helping to seal off the nasopharynx'),
    ...PHARYNX_NERVE,
    血液供應: e('咽升動脈的咽支為主，並有升顎動脈、扁桃腺支與背舌動脈的分支', 'Mainly pharyngeal branches of the ascending pharyngeal artery, with branches of the ascending palatine artery, the tonsillar branch and the dorsal lingual arteries'),
  },
  'middle pharyngeal constrictor': {
    起點: e('舌骨大角與小角，以及莖突舌骨韌帶下部', 'Greater and lesser horns of the hyoid bone and the lower part of the stylohyoid ligament'),
    止點: e('咽縫；肌纖維呈扇形散開，上部覆蓋上咽縮肌下緣，下部被下咽縮肌上緣覆蓋', 'Pharyngeal raphe; the fibres fan out, the upper ones overlapping the lower edge of the superior constrictor and the lower ones lying under the upper edge of the inferior constrictor'),
    作用: e('收縮咽壁中部，把食團往下推向食道', 'Narrows the middle part of the pharyngeal wall and pushes the bolus on toward the oesophagus'),
    ...PHARYNX_NERVE,
    血液供應: e('咽升動脈的咽支為主，並有舌動脈與顏面動脈的小分支', 'Mainly pharyngeal branches of the ascending pharyngeal artery, with small branches of the lingual and facial arteries'),
  },
  'inferior pharyngeal constrictor': {
    起點: e('甲狀軟骨斜線及其後方的區域（甲咽部），以及環狀軟骨外側面（環咽部）', 'Oblique line of the thyroid cartilage and the area behind it (thyropharyngeus), and the side of the cricoid cartilage (cricopharyngeus)'),
    止點: e('咽縫；最下方的環咽部纖維呈環形，向下續接食道', 'Pharyngeal raphe; the lowest, cricopharyngeal fibres run circularly and continue into the oesophagus'),
    作用: e('收縮下部咽壁推送食團；環咽部平時收縮，使食道上口保持關閉，防止食物逆流', 'Narrows the lower pharyngeal wall to push the bolus on; the cricopharyngeal part stays contracted at rest, keeping the upper oesophageal opening shut and preventing reflux'),
    神經支配: e('迷走神經的咽支，經咽神經叢；下部另有喉外神經與喉返神經的分支', 'Pharyngeal branches of the vagus nerve through the pharyngeal plexus; the lower part also receives branches of the external laryngeal and recurrent laryngeal nerves'),
    血液供應: e('甲狀腺上動脈的咽支與甲狀腺下動脈的咽支為主，並有咽升動脈小分支', 'Pharyngeal branches of the superior and inferior thyroid arteries, with small branches of the ascending pharyngeal artery'),
  },
  'palatopharyngeus': {
    起點: e('硬顎後緣與軟顎的顎腱膜，分為前後兩束，中間夾著提顎帆肌', 'Posterior border of the hard palate and the palatine aponeurosis of the soft palate, in two bundles with levator veli palatini between them'),
    止點: e('咽側壁；與莖突咽肌會合後，附著於甲狀軟骨後緣並融入咽壁', 'Side wall of the pharynx; joined by stylopharyngeus, it attaches to the posterior border of the thyroid cartilage and blends into the pharyngeal wall'),
    作用: e('吞嚥時縮短並抬高咽部與喉，並把顎咽弓拉近、縮窄口咽入口；肌肉本身形成顎咽弓，構成扁桃體窩的後界', 'Shortens and raises the pharynx and larynx in swallowing and draws the palatopharyngeal arches together, narrowing the oropharyngeal isthmus; the muscle forms the palatopharyngeal arch, the back wall of the tonsillar fossa'),
    ...PHARYNX_NERVE,
    血液供應: e('咽升動脈、升顎動脈與降顎動脈的分支', 'Branches of the ascending pharyngeal, ascending palatine and descending palatine arteries'),
  },
  'salpingopharyngeus': {
    起點: e('咽鼓管軟骨部的下緣，靠近咽口處', 'Lower edge of the cartilaginous part of the pharyngotympanic tube, near its pharyngeal opening'),
    止點: e('向下與顎咽肌纖維會合，融入咽側壁', 'Runs down to merge with the fibres of palatopharyngeus in the side wall of the pharynx'),
    作用: e('吞嚥時抬高咽側壁與喉；肌肉被包在咽鼓管咽皺襞內', 'Raises the side wall of the pharynx and the larynx in swallowing; the muscle lies inside the salpingopharyngeal fold'),
    ...PHARYNX_NERVE,
    血液供應: e('咽升動脈與升顎動脈的分支', 'Branches of the ascending pharyngeal and ascending palatine arteries'),
  },
  'stylopharyngeus': {
    起點: e('顳骨莖突基部的內側面', 'Medial side of the base of the styloid process of the temporal bone'),
    止點: e('在上、中咽縮肌之間入咽壁，附著於甲狀軟骨的後緣與上緣，纖維並混入咽壁與顎咽肌', 'Enters the pharyngeal wall between the superior and middle constrictors and attaches to the posterior and upper borders of the thyroid cartilage, its fibres also blending with the pharyngeal wall and palatopharyngeus'),
    作用: e('吞嚥時抬高咽部與喉，同時擴大咽腔，便於食團通過', 'Raises the pharynx and larynx in swallowing and widens the pharyngeal cavity so the bolus can pass'),
    神經支配: e('舌咽神經，是咽肌中唯一不由迷走神經支配的肌肉；神經與此肌伴行，一同在上、中咽縮肌之間進入咽壁', 'Glossopharyngeal nerve, the only pharyngeal muscle not supplied by the vagus nerve; the nerve accompanies the muscle and enters the pharyngeal wall with it between the superior and middle constrictors'),
    血液供應: e('咽升動脈的咽支為主', 'Mainly pharyngeal branches of the ascending pharyngeal artery'),
  },
  'thyro-arytenoid': {
    起點: e('甲狀軟骨交角內面的下半部與環甲正中韌帶', 'Lower half of the inner surface of the angle of the thyroid cartilage and the median cricothyroid ligament'),
    止點: e('杓狀軟骨的前外側面（基部與聲帶突附近）', 'Anterolateral surface of the arytenoid cartilage, near its base and vocal process'),
    作用: e('縮短並放鬆聲帶，使音調降低；內側的聲帶肌纖維可微調聲帶的張力', 'Shortens and relaxes the vocal fold, lowering the pitch; its medial vocalis fibres fine-tune the tension of the fold'),
    神經支配: e('喉返神經（下喉神經）', 'Recurrent laryngeal nerve (inferior laryngeal nerve)'),
  },
  'posterior crico-arytenoid': {
    起點: e('環狀軟骨板後面的凹陷', 'Depression on the back of the lamina of the cricoid cartilage'),
    止點: e('杓狀軟骨肌突的後面', 'Back of the muscular process of the arytenoid cartilage'),
    作用: e('使杓狀軟骨向外旋轉，外展聲帶並打開聲門裂；是唯一能外展聲帶的喉內肌', 'Rotates the arytenoid cartilage outward, abducting the vocal fold and opening the rima glottidis; the only intrinsic laryngeal muscle that abducts the vocal folds'),
    神經支配: e('喉返神經（下喉神經）', 'Recurrent laryngeal nerve (inferior laryngeal nerve)'),
  },
  'lateral crico-arytenoid': {
    起點: e('環狀軟骨弓上緣的外側面', 'Upper border of the lateral part of the arch of the cricoid cartilage'),
    止點: e('杓狀軟骨肌突的前面', 'Front of the muscular process of the arytenoid cartilage'),
    作用: e('使杓狀軟骨向內旋轉，內收聲帶並關閉聲門裂的前部', 'Rotates the arytenoid cartilage inward, adducting the vocal fold and closing the front part of the rima glottidis'),
    神經支配: e('喉返神經（下喉神經）', 'Recurrent laryngeal nerve (inferior laryngeal nerve)'),
  },
  'median cricothyroid ligament': {
    附著: e('上緣附於甲狀軟骨下緣的正中，下緣附於環狀軟骨弓前方的上緣；是彈性圓錐前部增厚的正中帶', 'Upper edge on the midline of the lower border of the thyroid cartilage, lower edge on the upper border of the front of the cricoid arch; the thickened median part of the conus elasticus'),
    毗鄰: e('位於頸前部皮下，僅被皮膚與淺筋膜覆蓋；兩側有環甲肌，後方為喉腔；環甲動脈沿其上部橫過', 'Lies just beneath the skin and superficial fascia at the front of the neck, with the cricothyroid muscles at each side and the laryngeal cavity behind; the cricothyroid artery crosses along its upper part'),
    作用: e('連結並穩住甲狀軟骨與環狀軟骨的前部，讓甲狀軟骨能以環甲關節為軸前傾；此處在頸前正中位置表淺，也是緊急建立氣道的切開處', 'Binds the front of the thyroid and cricoid cartilages and lets the thyroid cartilage tilt forward on the cricothyroid joints; it lies superficially in the midline of the neck and is the site for emergency airway access'),
  },
  'lateral thyrohyoid ligament': {
    附著: e('甲狀舌骨膜後緣增厚形成的帶狀韌帶，連接甲狀軟骨上角的尖端與舌骨大角的後端，內部有時含小的麥粒軟骨', 'Thickened posterior edge of the thyrohyoid membrane, joining the tip of the superior horn of the thyroid cartilage to the back end of the greater horn of the hyoid bone; it sometimes contains a small triticeal cartilage'),
    作用: e('把喉懸吊於舌骨上，使吞嚥時喉與舌骨一同升降，又容許兩者之間有少許相對移動', 'Suspends the larynx from the hyoid bone so the two rise and fall together in swallowing, while allowing a little movement between them'),
  },
  'vocal ligament': {
    附著: e('前端附於甲狀軟骨內面交角處的正中，後端附於杓狀軟骨的聲帶突；是彈性圓錐上緣游離而增厚的部分，位於聲褶內', 'Front end on the midline of the inner surface of the thyroid angle, back end on the vocal process of the arytenoid cartilage; the thickened free upper edge of the conus elasticus, lying inside the vocal fold'),
    作用: e('構成聲褶的支撐核心並決定聲門裂的邊緣；聲帶肌與環甲肌調節它的張力以改變音調，其上的黏膜振動而發聲', 'Forms the supporting core of the vocal fold and defines the edge of the rima glottidis; the vocalis and cricothyroid muscles adjust its tension to change pitch, and the mucosa over it vibrates to make sound'),
  },
  'cornea': {
    位置: e('眼球纖維層的前方，約占前六分之一，向前微凸的透明部分，位在虹膜與前房之前', 'Front of the fibrous coat of the eyeball, about its anterior sixth, the transparent bulging part lying in front of the iris and anterior chamber'),
    組成: e('透明、沒有血管的緻密結締組織，膠原纖維排列極規則，表面為複層上皮，神經末梢豐富；養分主要由房水供應，並由角膜緣血管與淚膜補充', 'Transparent, avascular dense connective tissue with very regularly arranged collagen fibres, a stratified epithelium at the surface and abundant nerve endings; nourished mainly by the aqueous humour, with supplementary supply from the limbal vessels and the tear film'),
    毗鄰: e('後方為前房的房水；周緣在角鞏膜交界（角膜緣）處接鞏膜，鞏膜靜脈竇位在附近；前面隔著淚膜與上、下眼瞼和結膜相對', 'Behind it lies the aqueous humour of the anterior chamber; its rim joins the sclera at the corneoscleral junction (limbus), near the scleral venous sinus; its front surface, covered by the tear film, faces the eyelids and conjunctiva'),
  },
  'sclera': {
    位置: e('纖維層的後方，約占五分之六，是眼球最外層的白色部分，前方連接角膜，後方有視神經穿出', 'Posterior five-sixths of the fibrous coat, the white outermost layer of the eyeball, continuous with the cornea in front and pierced by the optic nerve behind'),
    組成: e('緻密的膠原纖維與少量彈性纖維組成的結締組織，堅韌、不透明', 'Dense connective tissue of collagen fibres with some elastic fibres; tough and opaque'),
    毗鄰: e('外面覆有球結膜與眼球筋膜囊，六條眼外肌附著其上；內面貼著脈絡膜；後方篩板處供視神經穿出，並與視神經鞘相連', 'Its outer surface is covered by the bulbar conjunctiva and the fascial sheath of the eyeball and carries the attachments of the six extraocular muscles; its inner surface lies against the choroid; at the back the lamina cribrosa transmits the optic nerve and the sclera continues into the optic nerve sheath'),
  },
  'vitreous body': {
    位置: e('水晶體與視網膜之間，占眼球後方的大部分空間（玻璃體腔）', 'Between the lens and the retina, filling most of the back of the eyeball (the vitreous chamber)'),
    組成: e('透明的膠狀物，絕大部分是水，含透明質酸與細緻的膠原纖維網，沒有血管；外周有玻璃體膜', 'Clear gel that is mostly water, with hyaluronic acid and a fine meshwork of collagen fibres; no blood vessels; bounded by the hyaloid membrane'),
    毗鄰: e('前方為水晶體後面（陷入玻璃體前面的凹窩）與睫狀小帶；周圍貼著視網膜視部與睫狀體；後方鄰近視盤', 'In front lie the back of the lens (set in a hollow of the vitreous) and the zonular fibres; around it are the optic part of the retina and the ciliary body; behind lies the optic disc'),
  },
  'optic part of retina': {
    位置: e('眼球壁的最內層，自視盤向前延伸到鋸齒緣，覆於脈絡膜內面', 'Innermost coat of the eyeball wall, extending from the optic disc forward to the ora serrata and lining the choroid'),
    組成: e('含感光細胞、雙極細胞與神經節細胞等神經元的神經層，以及色素上皮層，組織學上共分十層', 'Neural layer containing photoreceptors, bipolar cells and ganglion cells, together with the pigment epithelium; ten layers in histology'),
    毗鄰: e('外側緊貼脈絡膜，內側面對玻璃體；前緣在鋸齒緣處續為覆蓋睫狀體與虹膜內面的非視部；後部有視盤（盲點），外側有黃斑與中央小凹', 'Its outer side lies against the choroid and its inner side faces the vitreous body; at the ora serrata it continues forward as the non-visual part covering the ciliary body and iris; at the back lie the optic disc (blind spot) and, lateral to it, the macula lutea with the fovea centralis'),
  },
  'tarsal plate of upper eyelid': {
    位置: e('上眼瞼內，位於眼輪匝肌的深面、瞼結膜的淺面，接近瞼緣', 'Inside the upper eyelid, deep to orbicularis oculi and superficial to the palpebral conjunctiva, near the lid margin'),
    組成: e('緻密纖維結締組織構成的新月形板，高約 10 mm，內含 20–30 條瞼板腺（特化的皮脂腺）', 'Crescent-shaped plate of dense fibrous connective tissue, about 10 mm high, containing 20–30 tarsal glands (modified sebaceous glands)'),
    毗鄰: e('上緣接提上眼瞼肌腱膜與上瞼板肌；下緣為游離的瞼緣；前面隔著眼輪匝肌，後面緊貼瞼結膜；兩端借內、外側瞼韌帶連到眶緣', 'Its upper edge receives the levator palpebrae superioris aponeurosis and the superior tarsal muscle and its lower edge is the free lid margin; orbicularis oculi lies in front and the palpebral conjunctiva is adherent behind; its ends are tied to the orbital margin by the medial and lateral palpebral ligaments'),
  },
  'tarsal plate of lower eyelid': {
    位置: e('下眼瞼內，位於眼輪匝肌的深面、瞼結膜的淺面，接近瞼緣', 'Inside the lower eyelid, deep to orbicularis oculi and superficial to the palpebral conjunctiva, near the lid margin'),
    組成: e('緻密纖維結締組織構成的狹長板，高約 5 mm，比上眼瞼瞼板小，內含瞼板腺', 'Narrow plate of dense fibrous connective tissue, about 5 mm high and smaller than the upper one, containing tarsal glands'),
    毗鄰: e('下緣接眶隔與下眼瞼的縮肌筋膜；上緣為游離的瞼緣；前面隔著眼輪匝肌，後面緊貼瞼結膜；兩端借內、外側瞼韌帶連到眶緣', 'Its lower edge receives the orbital septum and the retractor fascia of the lower lid and its upper edge is the free lid margin; orbicularis oculi lies in front and the palpebral conjunctiva is adherent behind; its ends are tied to the orbital margin by the medial and lateral palpebral ligaments'),
  },
  'lacrimal gland': {
    位置: e('眼眶的外上方，位於額骨的淚腺窩內；呈杏仁狀，約 2 cm 大', 'Superolateral part of the orbit, in the lacrimal fossa of the frontal bone; almond-shaped and about 2 cm across'),
    組成: e('漿液性腺體，被提上眼瞼肌腱膜的外側部分隔成較大的眶部與較小的瞼部，以 10–20 條小排泄管開口於上結膜穹窿的外側', 'Serous gland divided by the lateral part of the levator palpebrae superioris aponeurosis into a larger orbital part and a smaller palpebral part; 10–20 small excretory ducts open into the lateral part of the superior conjunctival fornix'),
    毗鄰: e('上方貼額骨；下方與眼球上外側面及外直肌上緣相鄰；內側為提上眼瞼肌腱膜與上直肌；前面鄰眶隔', 'Above it lies the frontal bone; below it lie the upper outer surface of the eyeball and the upper edge of lateral rectus; medially lie the levator palpebrae superioris aponeurosis and superior rectus; in front lies the orbital septum'),
  },
  'lacrimal canaliculus': {
    位置: e('上、下眼瞼的內側緣，各一條，起於瞼緣上的淚點', 'One in each eyelid along its medial margin, starting at the lacrimal punctum on the lid margin'),
    組成: e('內襯複層鱗狀上皮的細管，先垂直向下（上管向上）約 2 mm，再轉成水平向內約 8 mm；兩條常先會合成共同的小管再入淚囊', 'Fine tubes lined by stratified squamous epithelium, running about 2 mm vertically from the punctum and then about 8 mm horizontally toward the nose; the two often join in a common channel before entering the lacrimal sac'),
    毗鄰: e('沿瞼緣內側走行，被眼輪匝肌的淚部纖維包繞；在內眥韌帶附近開口於淚囊的外側壁', 'Runs along the medial lid margin surrounded by the lacrimal part of orbicularis oculi and opens into the lateral wall of the lacrimal sac near the medial palpebral ligament'),
  },
  'lacrimal sac': {
    位置: e('眼眶內側壁前下部的淚囊窩內，由淚骨與上頜骨額突圍成，位於內眥韌帶的後方', 'In the lacrimal fossa at the front of the medial orbital wall, formed by the lacrimal bone and the frontal process of the maxilla, behind the medial palpebral ligament'),
    組成: e('膜性的囊，上端為盲端，下端續接鼻淚管；壁由黏膜與纖維組織構成', 'Membranous sac with a blind upper end continuing below into the nasolacrimal duct; its wall consists of mucosa and fibrous tissue'),
    毗鄰: e('前面有內眥韌帶與眼輪匝肌淚部；外側接受淚小管開口；內側隔著淚骨與前組篩竇及中鼻道前部相鄰', 'The medial palpebral ligament and the lacrimal part of orbicularis oculi lie in front; the canaliculi open into its lateral side; medially the lacrimal bone separates it from the anterior ethmoidal cells and the front of the middle meatus'),
  },
  'nasolacrimal duct': {
    位置: e('自淚囊下端向下，經上頜骨、淚骨與下鼻甲共同形成的骨性鼻淚管，開口於下鼻道前部', 'Runs down from the lower end of the lacrimal sac through the bony nasolacrimal canal formed by the maxilla, lacrimal bone and inferior nasal concha, and opens into the front of the inferior meatus'),
    組成: e('膜性管，約 1.5 cm 長，內襯柱狀上皮；下端開口處有黏膜皺襞（瓣膜）', 'Membranous duct about 1.5 cm long, lined by columnar epithelium, with a mucosal fold (valve) at its lower opening'),
    毗鄰: e('外側為上頜竇的內側壁；內側為鼻腔外側壁，緊鄰下鼻甲的附著處與中鼻道前部', 'Laterally lies the medial wall of the maxillary sinus; medially lies the lateral wall of the nasal cavity, close to the attachment of the inferior concha and the front of the middle meatus'),
  },
  'sublingual gland': {
    位置: e('口腔底，舌下方，位於下頜骨內面的舌下腺窩，在下頜舌骨肌上方、舌下皺襞下方', 'In the floor of the mouth under the tongue, in the sublingual fossa on the inner surface of the mandible, above mylohyoid and below the sublingual fold'),
    組成: e('三大唾液腺中最小的一個，混合腺但以黏液為主，由許多小腺葉組成，以約 10–20 條小導管開口於舌下皺襞，另有一條較大的導管開口於頜下腺管附近', 'The smallest of the three major salivary glands, a mixed gland that is mainly mucous, made of many small lobules; about 10–20 small ducts open along the sublingual fold and one larger duct opens near the submandibular duct'),
    毗鄰: e('外側貼下頜骨內面；內側為頦舌肌，並有舌神經與頜下腺管經過；下方為下頜舌骨肌；後端接頜下腺的深部', 'Laterally it lies against the inner surface of the mandible; medially lie genioglossus, the lingual nerve and the submandibular duct; below it is mylohyoid; its back end meets the deep part of the submandibular gland'),
  },
  'submandibular gland': {
    位置: e('下頜下三角內，位於下頜骨體下緣之下，界於二腹肌前腹、後腹與下頜骨之間', 'In the submandibular triangle below the body of the mandible, bounded by the anterior and posterior bellies of digastric and the mandible'),
    組成: e('混合腺，以漿液為主；較大的淺部在下頜舌骨肌下方，較小的深部繞過該肌後緣到其上方；導管由深部向前走，開口於舌繫帶兩側的舌下阜', 'Mixed gland that is mainly serous; the larger superficial part lies below mylohyoid and the smaller deep part curls round its posterior border above the muscle; the duct runs forward from the deep part and opens on the sublingual papilla beside the frenulum of the tongue'),
    毗鄰: e('淺面被頸闊肌、皮膚與深筋膜覆蓋，顏面靜脈與顏面神經的下頜邊緣支經其淺側；顏面動脈從其深面穿出；深面為下頜舌骨肌與舌骨舌肌，舌神經、舌下神經與其導管在此區交叉', 'Its superficial surface is covered by platysma, skin and deep fascia, with the facial vein and the marginal mandibular branch (facial nerve) passing superficial to it; the facial artery emerges from its deep side; its deep surface lies on mylohyoid and hyoglossus, where the lingual nerve, hypoglossal nerve and the duct cross one another'),
  },
  'thyroid cartilage': {
    位置: e('頸前部，位於舌骨之下、環狀軟骨之上，約在第四至第五頸椎的高度；是喉最大的軟骨', 'Front of the neck below the hyoid bone and above the cricoid cartilage, at about the level of C4–C5; the largest cartilage of the larynx'),
    組成: e('透明軟骨；左右兩片四邊形的軟骨板在前方相接成交角（男性較尖，形成喉結），上緣有甲狀上切跡，後緣向上、下延伸成上角與下角，外面有斜線', 'Hyaline cartilage; two quadrilateral laminae meet in front at an angle (more acute in men, forming the laryngeal prominence), with a superior thyroid notch above and a posterior border drawn out into superior and inferior horns; the outer surface carries the oblique line'),
    毗鄰: e('上方以甲狀舌骨膜連舌骨；下方以環甲正中韌帶與環甲關節（下角）連環狀軟骨；後方為下咽縮肌；外面有舌骨下肌群，甲狀腺側葉貼於其外側下方；內面前方有聲帶附著', 'Above it the thyrohyoid membrane joins it to the hyoid bone; below it the median cricothyroid ligament and the cricothyroid joints (inferior horns) join it to the cricoid cartilage; behind lies the inferior pharyngeal constrictor; infrahyoid muscles cover its outer surface and the lobe of the thyroid gland lies against its lower outer side; the vocal folds attach to the inner surface in front'),
  },
  'cricoid cartilage': {
    位置: e('喉的最下方、甲狀軟骨之下，約在第六頸椎的高度，下方接氣管', 'Lowest cartilage of the larynx, below the thyroid cartilage at about the level of C6, continuous below with the trachea'),
    組成: e('透明軟骨，是喉部唯一完整的環；後方高大的環板，前方狹窄的環弓；板的上緣有杓狀關節面，兩側有甲狀關節面', 'Hyaline cartilage and the only complete ring in the larynx, with a tall lamina behind and a narrow arch in front; the upper border of the lamina bears the arytenoid facets and the sides bear the facets for the thyroid cartilage'),
    毗鄰: e('上方與甲狀軟骨（環甲關節、環甲正中韌帶）及杓狀軟骨（環杓關節）相連；下方以環氣管韌帶接氣管第一環；後方為下咽縮肌的環咽部與食道起始處；前外側有甲狀腺鄰接；喉返神經在其後方入喉', 'Above, it joins the thyroid cartilage (cricothyroid joints and median cricothyroid ligament) and the arytenoid cartilages (cricoarytenoid joints); below, the cricotracheal ligament joins it to the first tracheal ring; behind lie the cricopharyngeal part of the inferior constrictor and the start of the oesophagus; the thyroid gland lies against its anterolateral side; the recurrent laryngeal nerve enters the larynx behind it'),
  },
  'trachea': {
    位置: e('起於環狀軟骨下緣，約在第六頸椎（C6）的高度，向下經頸部入胸腔，到胸骨角的高度（約第四至第五胸椎）分為左、右主支氣管', 'Starts at the lower border of the cricoid cartilage at about the level of the sixth cervical vertebra (C6), runs down through the neck into the thorax and divides into the right and left main bronchi at the level of the sternal angle (about T4–T5)'),
    組成: e('約 16–20 個 C 形透明軟骨環疊成的管道，後方缺口由氣管肌（平滑肌）與纖維彈性膜封閉；內襯偽複層纖毛柱狀上皮', 'A tube held open by about 16–20 C-shaped hyaline cartilage rings, the gap at the back closed by the trachealis muscle (smooth muscle) and a fibroelastic membrane; lined by pseudostratified ciliated columnar epithelium'),
    毗鄰: e('前方有甲狀腺峽（約第二至第四環）、胸骨柄、左頭臂靜脈與主動脈弓；後方為食道，兩者之間的溝內有喉返神經；兩側為甲狀腺側葉與頸總動脈', 'In front lie the isthmus of the thyroid gland (over about rings 2–4), the manubrium, the left brachiocephalic vein and the aortic arch; behind lies the oesophagus with the recurrent laryngeal nerves in the groove between them; at the sides lie the lobes of the thyroid gland and the common carotid arteries'),
  },
  'major alar cartilage': {
    位置: e('外鼻下部的鼻尖與鼻孔周圍，位於鼻骨與外側鼻軟骨之下', 'Around the nasal tip and nostril in the lower part of the external nose, below the nasal bone and lateral nasal cartilage'),
    組成: e('兩片薄的 U 形透明軟骨，各分內側腳與外側腳；內側腳組成鼻小柱的前部，外側腳構成鼻翼的大部分；周圍另有小的副軟骨', 'A thin U-shaped hyaline cartilage on each side, with a medial and a lateral crus; the medial crura form the front of the columella and the lateral crura form most of the nasal ala; small accessory cartilages lie around them'),
    毗鄰: e('上方以纖維組織與外側鼻軟骨相接；兩側內側腳之間夾著鼻中隔軟骨的下緣；外面覆皮膚，內面襯鼻前庭的黏膜', 'Above, fibrous tissue joins it to the lateral nasal cartilage; the lower edge of the septal cartilage lies between the two medial crura; skin covers the outside and the lining of the nasal vestibule covers the inside'),
  },
  'septal nasal cartilage': {
    位置: e('鼻中隔的前部，位於鼻骨下方、外鼻的正中', 'Front part of the nasal septum, below the nasal bones in the midline of the external nose'),
    組成: e('四邊形的透明軟骨板；上緣向兩側延伸，與外側鼻軟骨相連', 'Quadrilateral plate of hyaline cartilage whose upper edge spreads out on each side to join the lateral nasal cartilages'),
    毗鄰: e('後上方接篩骨垂直板，後下方接犁骨，下方接上頜骨的鼻嵴與前鼻棘；前下緣與大翼軟骨內側腳相鄰；上方與鼻骨相接', 'Behind and above it meets the perpendicular plate of the ethmoid, behind and below the vomer, and below the nasal crest of the maxilla and the anterior nasal spine; its front lower edge lies between the medial crura of the major alar cartilages; above it meets the nasal bones'),
  },
  'common tendinous ring': {
    位置: e('眶尖，圍繞視神經管與上眶裂的中段', 'Apex of the orbit, surrounding the optic canal and the middle part of the superior orbital fissure'),
    組成: e('纖維性的環狀腱，由上、下兩股組成，是上、下、內、外四條直肌共同的起點', 'Fibrous tendinous ring made of an upper and a lower band, the common origin of the superior, inferior, medial and lateral rectus muscles'),
    毗鄰: e('環內通過動眼神經的上支與下支、鼻睫神經、外旋神經，以及經視神經管進入、穿過此環的視神經與眼動脈；環外通過滑車神經、額神經、淚神經與眼上靜脈', 'Inside the ring pass the superior and inferior divisions of the oculomotor nerve, the nasociliary nerve, the abducens nerve, and the optic nerve with the ophthalmic artery, which enter through the optic canal and pass through the ring; outside the ring pass the trochlear, frontal and lacrimal nerves and the superior ophthalmic vein'),
  },
  'trochlea of superior oblique': {
    位置: e('眶內側壁的上前方，附於額骨的滑車窩附近，靠近眶上緣內側', 'Upper front part of the medial wall of the orbit, attached near the trochlear fossa of the frontal bone close to the medial part of the supra-orbital margin'),
    組成: e('小的纖維軟骨環，上斜肌的肌腱穿過其中，外面有滑膜鞘使肌腱滑動', 'Small ring of fibrocartilage through which the tendon of superior oblique passes, with a synovial sheath that lets the tendon glide'),
    毗鄰: e('上斜肌肌腱穿過後轉向後外側，經上直肌下方止於眼球上外側；肌腹在其後方，沿眶內側壁走在內直肌上方；附近有滑車上神經與滑車上動脈', 'After passing through it the tendon of superior oblique turns backward and outward beneath superior rectus to reach the upper outer part of the eyeball; the muscle belly lies behind it along the medial orbital wall above medial rectus; the supratrochlear nerve and artery run nearby'),
  },
});
// ===== B04–B05 end =====

// ===== B07–B08 begin: internal jugular vein, head-and-neck bones and temporomandibular joint soft tissue (card batches B07 and B08). Standard anatomy only; a field we are not sure of stays out. =====
Object.assign(CARD_EXTRAS, {
  'internal jugular vein': {
    來源: e('在顱底的頸靜脈孔接續乙狀竇而成，起始處略膨大（上球）', 'Continues from the sigmoid sinus at the jugular foramen of the skull base, with a small dilatation (superior bulb) at its start'),
    走向: e('在頸動脈鞘內下行：上段在頸內動脈後方，往下逐漸移到總頸動脈外側，迷走神經走在兩者之間的後方；大多隱在胸鎖乳突肌深面，到胸鎖關節後方與鎖骨下靜脈會合成頭臂靜脈，會合處稱靜脈角', 'Descends in the carotid sheath: behind the internal carotid artery above, then lateral to the common carotid artery lower down, with the vagus nerve between and behind them; lies mostly deep to sternocleidomastoid and joins the subclavian vein behind the sternoclavicular joint to form the brachiocephalic vein (the venous angle)'),
    主要分支: e('下岩竇、總顏面靜脈、舌靜脈、咽靜脈、上甲狀腺靜脈與中甲狀腺靜脈', 'Inferior petrosal sinus, common facial vein, and the lingual, pharyngeal, superior thyroid and middle thyroid veins'),
    引流範圍: e('腦與腦膜、顏面與口咽、舌、甲狀腺與頸部深層結構的血液', 'Blood from the brain and meninges, the face and oropharynx, the tongue, the thyroid and the deep neck'),
  },
  'mandible': {
    位置: e('顏面下部，是頭部唯一可動的骨；由水平的馬蹄形下頜體與兩側向上的下頜支組成', 'Lower part of the face and the only movable bone of the head; a horizontal horseshoe-shaped body with an upright ramus on each side'),
    主要標誌: e('下頜體與牙槽部、頦隆凸、頦孔、斜線、下頜舌骨肌線；下頜角；下頜支上的下頜孔與小舌、髁突、冠突、下頜切跡', 'Body with the alveolar part, mental protuberance, mental foramen, oblique line and mylohyoid line; angle of the mandible; on the ramus the mandibular foramen with its lingula, condylar process, coronoid process and mandibular notch'),
    相關關節: e('顳顎關節（髁突與顳骨的下頜窩）', 'Temporomandibular joint (condylar process with the mandibular fossa of the temporal bone)'),
    附著肌肉: e('咬肌與翼內肌附於下頜支與下頜角；顳肌附於冠突；翼外肌附於髁突頸；下頜舌骨肌附於下頜舌骨肌線；頦舌肌與頦舌骨肌附於頦棘；二腹肌前腹附於二腹肌窩；另有頰肌、降下唇肌、降口角肌與頦肌', 'Masseter and medial pterygoid on the ramus and angle; temporalis on the coronoid process; lateral pterygoid on the neck of the condyle; mylohyoid on the mylohyoid line; genioglossus and geniohyoid on the mental spines; anterior belly of digastric in the digastric fossa; also buccinator, depressor labii inferioris, depressor anguli oris and mentalis'),
  },
  'hyoid bone': {
    位置: e('頸前部，位於下頜骨與甲狀軟骨之間，約在第三頸椎的高度；呈馬蹄形', 'Front of the neck between the mandible and the thyroid cartilage, at about the level of C3; horseshoe-shaped'),
    主要標誌: e('體、一對大角、一對小角', 'Body, a pair of greater horns and a pair of lesser horns'),
    相關關節: e('不與其他骨形成典型關節，由肌肉與韌帶懸吊（莖突舌骨韌帶、甲狀舌骨膜等）；體與大角之間有小關節', 'Forms no typical joint with another bone and is suspended by muscles and ligaments (stylohyoid ligament, thyrohyoid membrane and others); small joints lie between the body and the greater horns'),
    附著肌肉: e('舌骨上肌群（二腹肌以中間腱的筋膜環繫於舌骨、莖突舌骨肌、下頜舌骨肌、頦舌骨肌）、舌骨下肌群（胸骨舌骨肌、肩胛舌骨肌、甲狀舌骨肌）、舌骨舌肌與中咽縮肌', 'Suprahyoid muscles (the digastric intermediate-tendon sling, stylohyoid, mylohyoid, geniohyoid), infrahyoid muscles (sternohyoid, omohyoid, thyrohyoid), hyoglossus and the middle pharyngeal constrictor'),
  },
  'frontal bone': {
    位置: e('構成前額、眼眶上壁與前顱底的前部', 'Forms the forehead, the roof of the orbit and the front of the anterior cranial base'),
    主要標誌: e('額鱗、眉弓、額結節、眶上緣與眶上切跡（孔）、顴突、鼻部、額竇', 'Frontal squama, superciliary arch, frontal eminence, supraorbital margin with the supraorbital notch (foramen), zygomatic process, nasal part and frontal sinus'),
    相關關節: e('冠狀縫（與頂骨）、與蝶骨、篩骨、鼻骨、淚骨、上頜骨及顴骨相接', 'Coronal suture (with the parietal bones); also meets the sphenoid, ethmoid, nasal, lacrimal, maxilla and zygomatic bones'),
  },
  'zygomatic bone': {
    位置: e('面頰隆起處，構成眼眶的外側壁與下緣的一部分', 'The prominence of the cheek, forming part of the lateral wall and the lower margin of the orbit'),
    主要標誌: e('額突、顳突、上頜突、眶面；顴面孔與顴顳孔', 'Frontal process, temporal process, maxillary process, orbital surface; zygomaticofacial and zygomaticotemporal foramina'),
    相關關節: e('額骨（顴額縫）、上頜骨（顴上頜縫）、蝶骨大翼，並與顳骨顴突相接成顴弓', 'Frontal bone (frontozygomatic suture), maxilla (zygomaticomaxillary suture) and the greater wing of the sphenoid; joins the zygomatic process of the temporal bone to form the zygomatic arch'),
    附著肌肉: e('顴大肌與顴小肌起於顴面；咬肌起於顴弓下緣與內側面；顳筋膜附於顴弓上緣', 'Zygomaticus major and minor arise from its lateral surface; masseter arises from the lower border and inner surface of the zygomatic arch; temporal fascia attaches to the upper border of the arch'),
  },
  'maxilla': {
    位置: e('顏面中部，左右兩塊在中線相接；構成上顎、眼眶下壁、鼻腔外側壁與硬顎前部', 'Middle of the face, the two bones meeting in the midline; forms the upper jaw, the floor of the orbit, the lateral wall of the nasal cavity and the front of the hard palate'),
    主要標誌: e('上頜體（內含上頜竇）、額突、顴突、牙槽突、顎突、眶下孔、前鼻棘、切牙孔', 'Body (containing the maxillary sinus), frontal process, zygomatic process, alveolar process, palatine process, infraorbital foramen, anterior nasal spine and incisive foramen'),
    相關關節: e('對側上頜骨（上頜間縫）、鼻骨、額骨、淚骨、篩骨、顴骨、顎骨、犁骨與下鼻甲', 'The opposite maxilla (intermaxillary suture), nasal, frontal, lacrimal, ethmoid, zygomatic, palatine and vomer bones and the inferior nasal concha'),
  },
  'sphenoid bone': {
    位置: e('位於顱底正中，前接額骨與篩骨，後接枕骨與顳骨，形如展翅的蝴蝶', 'Lies in the middle of the cranial base between the frontal and ethmoid bones in front and the occipital and temporal bones behind, shaped like a butterfly with outspread wings'),
    主要標誌: e('體（蝶竇、蝶鞍與垂體窩）、小翼（視神經管、前床突）、鞍背、大翼（圓孔、卵圓孔、棘孔）、翼突（內側板與外側板）、上眶裂、蝶棘', 'Body (sphenoidal sinus, sella turcica and hypophysial fossa), lesser wing (optic canal, anterior clinoid process), dorsum sellae, greater wing (foramen rotundum, foramen ovale, foramen spinosum), pterygoid process (medial and lateral plates), superior orbital fissure and spine of the sphenoid'),
    相關關節: e('額骨、篩骨、頂骨、顳骨、枕骨（蝶枕軟骨結合）、顴骨、上頜骨、顎骨與犁骨', 'Frontal, ethmoid, parietal, temporal, occipital (spheno-occipital synchondrosis), zygomatic, maxilla, palatine bones and the vomer'),
  },
  'palatine bone': {
    位置: e('位於上頜骨後方、蝶骨翼突之前，構成鼻腔後外側壁與硬顎後部；呈 L 形', 'Behind the maxilla and in front of the pterygoid process of the sphenoid, forming the posterolateral wall of the nasal cavity and the back of the hard palate; L-shaped'),
    主要標誌: e('水平板（硬顎後部）、垂直板、錐突、眶突與蝶突、蝶顎切跡、大顎孔與小顎孔、後鼻棘', 'Horizontal plate (back of the hard palate), perpendicular plate, pyramidal process, orbital and sphenoidal processes, sphenopalatine notch, greater and lesser palatine foramina and posterior nasal spine'),
    相關關節: e('上頜骨、蝶骨（翼突）、對側顎骨、犁骨、篩骨與下鼻甲', 'Maxilla, sphenoid (pterygoid process), the opposite palatine bone, vomer, ethmoid and inferior nasal concha'),
  },
  'nasal bone': {
    位置: e('外鼻上部的骨性鼻樑，左右各一片小而薄的長方形骨，位於兩側上頜骨額突之間、額骨鼻部之下', 'The bony bridge of the upper external nose; a small thin rectangular bone on each side between the frontal processes of the maxillae and below the nasal part of the frontal bone'),
    主要標誌: e('鼻間縫（兩骨之間）、鼻額縫、鼻骨孔；內面有篩溝，容納前篩神經的外鼻支', 'Internasal suture between the two bones, frontonasal suture, nasal foramen; a groove on the inner surface carries the external nasal branch of the anterior ethmoidal nerve'),
    相關關節: e('對側鼻骨、額骨、上頜骨額突，內面與篩骨垂直板相接', 'The opposite nasal bone, the frontal bone and the frontal process of the maxilla; internally it meets the perpendicular plate of the ethmoid'),
  },
  'vomer': {
    位置: e('鼻中隔的後下部，位於正中線上，是薄而呈梯形的骨板', 'The posteroinferior part of the nasal septum, a thin trapezoid plate lying in the midline'),
    主要標誌: e('犁骨翼（上緣兩側）、游離的後緣（分隔左右後鼻孔）、鼻顎溝', 'Ala of the vomer (on each side of its upper border), the free posterior border that separates the two choanae, and the nasopalatine groove'),
    相關關節: e('蝶骨體下面、篩骨垂直板、上頜骨與顎骨的鼻嵴，前方與鼻中隔軟骨相接', 'Underside of the body of the sphenoid, the perpendicular plate of the ethmoid, the nasal crests of the maxillae and palatine bones, and in front the septal cartilage'),
  },
  'inferior nasal concha': {
    位置: e('鼻腔外側壁的下部，是獨立的顏面骨，下方覆蓋下鼻道', 'Lower part of the lateral wall of the nasal cavity; an independent facial bone that roofs the inferior nasal meatus'),
    主要標誌: e('向下捲曲的薄骨板；淚突、篩突、上頜突', 'A thin scroll of bone curling downward; lacrimal, ethmoidal and maxillary processes'),
    相關關節: e('上頜骨、淚骨、顎骨垂直板與篩骨鉤突', 'Maxilla, lacrimal bone, perpendicular plate of the palatine bone and the uncinate process of the ethmoid'),
    附著肌肉: e('沒有明顯的肌肉附著；是獨立的薄骨片，表面覆蓋鼻黏膜，以上緣接上頜骨、淚骨、顎骨與篩骨', 'No notable muscle attachment; a separate thin bone covered by nasal mucosa, joined along its upper border to the maxilla, lacrimal bone, palatine bone and ethmoid'),
  },
  'ethmoid': {
    位置: e('位於兩眼眶之間、鼻腔的上部，額骨之下、蝶骨之前；由篩板、垂直板與兩側篩骨迷路組成', 'Between the two orbits in the upper nasal cavity, below the frontal bone and in front of the sphenoid; made of the cribriform plate, the perpendicular plate and two lateral labyrinths'),
    主要標誌: e('雞冠、篩板與篩孔、垂直板、上鼻甲與中鼻甲、鉤突、篩泡、眶板（紙樣板）', 'Crista galli, cribriform plate with its foramina, perpendicular plate, superior and middle nasal conchae, uncinate process, ethmoidal bulla and orbital plate (lamina papyracea)'),
    相關關節: e('額骨、蝶骨、上頜骨、淚骨、顎骨、下鼻甲、犁骨與鼻骨', 'Frontal, sphenoid, maxilla, lacrimal, palatine, inferior nasal concha, vomer and nasal bones'),
  },
  'lacrimal bone': {
    位置: e('眼眶內側壁的前部，是顏面最小而薄的骨之一，位於上頜骨額突與篩骨眶板之間', 'Front part of the medial wall of the orbit; one of the smallest, thinnest facial bones, between the frontal process of the maxilla and the orbital plate of the ethmoid'),
    主要標誌: e('淚後嵴、淚溝（與上頜骨額突共同圍成淚囊窩）、淚鉤', 'Posterior lacrimal crest, lacrimal groove (forming the fossa for the lacrimal sac together with the frontal process of the maxilla) and lacrimal hamulus'),
    相關關節: e('額骨、篩骨、上頜骨額突與下鼻甲', 'Frontal bone, ethmoid, frontal process of the maxilla and the inferior nasal concha'),
  },
  'temporal bone': {
    位置: e('構成顱的側壁與顱底的一部分，介於蝶骨、頂骨與枕骨之間；內含中耳與內耳', 'Forms part of the side wall and base of the skull between the sphenoid, parietal and occipital bones; contains the middle and inner ear'),
    主要標誌: e('鱗部、鼓部、岩部、乳突部與莖突；顴突、下頜窩與關節結節、外耳道、莖乳孔、頸動脈管、內耳道', 'Squamous, tympanic, petrous and mastoid parts and the styloid process; zygomatic process, mandibular fossa and articular tubercle, external acoustic meatus, stylomastoid foramen, carotid canal and internal acoustic meatus'),
    相關關節: e('顳顎關節（下頜窩與下頜髁突）；鱗縫（與頂骨）、與蝶骨、枕骨相接，顴突與顴骨相接成顴弓', 'Temporomandibular joint (mandibular fossa with the condylar process of the mandible); squamous suture (with the parietal bone), contact with the sphenoid and occipital bones, and the zygomatic process meeting the zygomatic bone to form the zygomatic arch'),
  },
  'parietal bone': {
    位置: e('構成頭頂與顱側壁的上部，左右各一塊，呈四邊形的彎曲骨板', 'Forms the roof and the upper part of the side wall of the skull; a curved quadrilateral plate on each side'),
    主要標誌: e('頂結節、上顳線與下顳線；四個緣（矢狀緣、冠狀緣、人字緣、鱗緣）；內面有中腦膜動脈溝與上矢狀竇溝', 'Parietal eminence, superior and inferior temporal lines; four borders (sagittal, frontal, occipital and squamosal); on the inner surface the groove for the middle meningeal artery and the groove for the superior sagittal sinus'),
    相關關節: e('對側頂骨（矢狀縫）、額骨（冠狀縫）、枕骨（人字縫）、顳骨（鱗縫）與蝶骨大翼', 'The opposite parietal bone (sagittal suture), frontal bone (coronal suture), occipital bone (lambdoid suture), temporal bone (squamous suture) and the greater wing of the sphenoid'),
  },
  'articular disc of temporomandibular joint': {
    所屬關節: e('顳顎關節', 'Temporomandibular joint'),
    附著與連結: e('橢圓形的纖維軟骨板，夾在下頜髁突與顳骨的下頜窩及關節結節之間；周緣與關節囊相連，前方有外翼肌的部分纖維附著，後方接富含血管與神經的雙層區', 'An oval plate of fibrocartilage between the condylar process of the mandible and the mandibular fossa and articular tubercle of the temporal bone; its rim blends with the articular capsule, some fibres of lateral pterygoid attach in front, and behind it continues into a vascular and nerve-rich bilaminar zone'),
    功能: e('把關節腔分成上、下兩腔：上腔做滑動（下頜前突與後縮），下腔做樞紐運動（張口與閉口）；並緩衝壓力、使不吻合的關節面互相適應', 'Divides the joint into upper and lower compartments: gliding in the upper (protrusion and retrusion), hinge movement in the lower (opening and closing); it also cushions pressure and fits together the unmatched joint surfaces'),
  },
  'articular capsule of temporomandibular joint': {
    所屬關節: e('顳顎關節', 'Temporomandibular joint'),
    附著與連結: e('寬鬆的纖維膜，上方附著於下頜窩邊緣與關節結節前緣，下方附著於下頜髁頸；內襯滑膜，外側被外側韌帶加強', 'A loose fibrous membrane attached above to the margin of the mandibular fossa and the front of the articular tubercle and below to the neck of the condylar process; lined by synovial membrane and strengthened laterally by the lateral ligament'),
    功能: e('包圍並封閉關節腔，容許下頜大幅度活動，並與韌帶一起限制過度運動；滑膜分泌滑液潤滑關節', 'Encloses the joint cavity, allows wide movement of the mandible and, together with the ligaments, limits excessive movement; the synovial membrane secretes lubricating fluid'),
  },
  'lateral temporomandibular ligament': {
    所屬關節: e('顳顎關節', 'Temporomandibular joint'),
    附著與連結: e('由關節囊外側纖維增厚而成；起自顴弓下緣與關節結節，向後下斜行，止於下頜頸的後外側', 'A thickening of the lateral fibres of the capsule; arises from the lower border of the zygomatic arch and the articular tubercle, runs obliquely backward and downward and attaches to the back and outer side of the neck of the mandible'),
    功能: e('從外側固定下頜，是關節最主要的韌帶；限制下頜向後與向下過度移位', 'Holds the mandible from the lateral side and is the main ligament of the joint; limits excessive backward and downward displacement of the mandible'),
  },
  'sphenomandibular ligament': {
    所屬關節: e('顳顎關節（位於關節內側的輔助韌帶，與關節囊分開）', 'Temporomandibular joint (an accessory ligament on the medial side, separate from the capsule)'),
    附著與連結: e('起自蝶骨棘，向下呈扇形展開，止於下頜小舌與下頜孔的邊緣；下齒槽神經與血管走在它與下頜支之間', 'Arises from the spine of the sphenoid, fans out downward and attaches to the lingula and the edge of the mandibular foramen; the inferior alveolar nerve and vessels pass between it and the ramus'),
    功能: e('從內側懸吊下頜，張口時作為下頜轉動的支點，並限制下頜過度前移', 'Suspends the mandible from the medial side, acts as the pivot for the mandible in opening and limits excessive forward movement'),
  },
  'stylomandibular ligament': {
    所屬關節: e('顳顎關節（位於關節內側的輔助韌帶，與關節囊分開）', 'Temporomandibular joint (an accessory ligament on the medial side, separate from the capsule)'),
    附著與連結: e('起自顳骨莖突的尖端，向前下止於下頜角與下頜支的後緣；是頸深筋膜的增厚帶，把腮腺與頜下腺隔開', 'Arises from the tip of the styloid process of the temporal bone and runs forward and downward to the angle and posterior border of the ramus; a thickened band of deep cervical fascia that separates the parotid from the submandibular gland'),
    功能: e('從內側固定下頜，張口時放鬆，下頜前突時繃緊，限制其過度前移', 'Holds the mandible from the medial side; it slackens when the mouth opens and tightens on protrusion, limiting excessive forward movement'),
  },
});
// ===== B07–B08 end =====

// ===== B06 begin: head-and-neck organ structures (eye, lip, tongue, laryngeal cartilages) and arteries (card batch B06). Standard anatomy only; a field we are not sure of stays out. =====
Object.assign(CARD_EXTRAS, {
  'choroid': {
    位置: e('眼球壁中層（血管層）的後大部分，夾在鞏膜與視網膜之間，約覆蓋眼球後方六分之五，範圍與鞏膜相當；向前續為睫狀體', 'Posterior large part of the middle (vascular) coat of the eyeball wall, between the sclera and the retina, covering about the posterior five-sixths of the globe, the same extent as the sclera; it continues forward as the ciliary body'),
    組成: e('富含血管與色素細胞的疏鬆結締組織，由外向內有血管層與毛細血管層，最內層為薄的玻璃膜；呈深褐色，可吸收進入眼內的散射光', 'Loose connective tissue rich in vessels and pigment cells, with an outer vascular layer and an inner capillary layer, and a thin glassy membrane innermost; its dark brown colour absorbs stray light inside the eye'),
    毗鄰: e('外面僅隔一層潛在的脈絡膜上腔貼著鞏膜；內面緊貼視網膜的色素上皮，並供給視網膜外層養分；後方有視神經穿出處，前方在鋸齒緣處接睫狀體；睫狀後短動脈與長動脈供血', 'Outside, it lies against the sclera across a potential suprachoroidal space; inside, it is closely applied to the pigment epithelium of the retina and nourishes its outer layers; the optic nerve leaves at its back and the ciliary body begins at the ora serrata in front; it is supplied by the short and long posterior ciliary arteries'),
  },
  'lens': {
    位置: e('眼球前部，虹膜與瞳孔的後方、玻璃體前面的凹窩（髕狀窩）之前', 'Front part of the eyeball, behind the iris and pupil and in front of the hollow (patellar fossa) on the front of the vitreous body'),
    組成: e('透明、沒有血管與神經的雙凸透鏡；外包彈性的晶體囊，前面內側有一層上皮，內部是排列緊密的晶體纖維，核心較硬、周邊較軟', 'Transparent biconvex body without vessels or nerves; an elastic capsule encloses it, with a layer of epithelium under the front surface and tightly packed lens fibres inside, a firmer core and a softer cortex'),
    毗鄰: e('前面對著虹膜與後房，後面貼玻璃體；周緣經睫狀小帶（懸韌帶）連到睫狀突，睫狀肌收縮時小帶放鬆、水晶體變厚而看近處，放鬆時小帶拉緊、水晶體變薄而看遠處；養分來自房水與玻璃體', 'Its front faces the iris and posterior chamber and its back rests on the vitreous body; the zonular fibres (suspensory ligament) join its rim to the ciliary processes, so that contraction of the ciliary muscle slackens them and lets the lens thicken for near vision, while relaxation tightens them and flattens the lens for distance; nutrients come from the aqueous humour and vitreous body'),
  },
  'iris': {
    位置: e('眼球中層前方的圓盤狀薄膜，位於角膜與水晶體之間，中央有圓形的瞳孔', 'Thin disc at the front of the middle coat of the eyeball, between the cornea and the lens, with the round pupil at its centre'),
    組成: e('由含色素細胞與血管的結締組織基質組成，其中有兩種平滑肌：環繞瞳孔的瞳孔括約肌與呈放射狀排列的瞳孔擴張肌；後面覆有色素上皮；色素多寡決定虹膜的顏色', 'A connective tissue stroma with pigment cells and vessels, containing two smooth muscles: the sphincter pupillae ringing the pupil and the radially arranged dilator pupillae; its back is lined by pigmented epithelium, and the amount of pigment gives the iris its colour'),
    毗鄰: e('周緣（虹膜根部）連於睫狀體，並構成前房的後壁；前面為前房的房水，後面為後房並貼著水晶體前面；副交感纖維使瞳孔縮小，交感纖維使瞳孔放大', 'Its outer edge (the root) joins the ciliary body and forms the back wall of the anterior chamber; in front lies the aqueous humour of the anterior chamber, behind lies the posterior chamber and the front of the lens; parasympathetic fibres narrow the pupil and sympathetic fibres widen it'),
  },
  'anterior chamber of eyeball': {
    位置: e('眼球前部，角膜與虹膜（以及瞳孔區的水晶體前面）之間的腔隙', 'Space in the front of the eyeball between the cornea and the iris (and the front of the lens in the pupil area)'),
    組成: e('腔內充滿透明的房水，由睫狀突分泌；房水先在後房，經瞳孔流入前房', 'Filled with clear aqueous humour, secreted by the ciliary processes; it passes first through the posterior chamber and reaches the anterior chamber through the pupil'),
    毗鄰: e('前壁為角膜，後壁為虹膜與瞳孔；周緣的虹膜角膜角（前房角）處有小梁網，房水由此流入鞏膜靜脈竇，再匯入眼靜脈；此流出道受阻時眼壓升高', 'Its front wall is the cornea and its back wall the iris and pupil; at the iridocorneal angle around its edge, aqueous humour drains through the trabecular meshwork into the scleral venous sinus and on to the ocular veins; blockage of this outflow raises the intraocular pressure'),
  },
  'lip': {
    位置: e('口裂周圍的上、下兩片肉質皺襞，構成口腔前壁；上唇與下唇在口角相連', 'Upper and lower fleshy folds around the mouth opening that form the front wall of the oral cavity; they meet at the angles of the mouth'),
    組成: e('由外向內為皮膚、口輪匝肌（及附著其上的其他表情肌）、黏膜下層（含唇腺）與口腔黏膜；紅唇是表皮薄而透明、血管透出的過渡區', 'From outside to inside: skin, orbicularis oris (with other facial muscles inserting into it), submucosa containing labial glands, and oral mucosa; the red vermilion is a transitional zone with thin, translucent epithelium through which the vessels show'),
    毗鄰: e('上唇正中有人中，與鼻中隔下方相連；內面以唇繫帶連到牙齦；上、下唇動脈（來自面動脈）在唇緣附近形成動脈弓；感覺由眶下神經（上唇）與頦神經（下唇）供應，運動由顏面神經控制', 'The upper lip carries the philtrum in the midline and is continuous with the area under the nasal septum; a frenulum on its inner surface ties it to the gum; the superior and inferior labial arteries (from the facial artery) form an arcade near the lip margin; sensation comes from the infra-orbital nerve (upper lip) and the mental nerve (lower lip), and movement is controlled by the facial nerve'),
  },
  'tongue': {
    位置: e('口腔底之上，大部分在口腔內（舌體），後部向下形成口咽前壁（舌根）；以 V 形的界溝分隔前方的舌體與後方的舌根', 'Above the floor of the mouth, mostly within the oral cavity (the body), with its back part (the root) forming the front wall of the oropharynx; a V-shaped terminal sulcus separates the body in front from the root behind'),
    組成: e('以橫紋肌為主的肌性器官，分舌內肌與舌外肌（頦舌肌、舌骨舌肌、莖突舌肌、顎舌肌），表面覆黏膜；背面有絲狀、菌狀、輪廓與葉狀乳頭，其中菌狀、輪廓與葉狀乳頭含味蕾，絲狀乳頭不含味蕾、負責觸覺；中央有舌中隔將兩半分開', 'A muscular organ of mainly striated muscle, made up of intrinsic muscles and extrinsic muscles (genioglossus, hyoglossus, styloglossus, palatoglossus) and covered by mucosa; the dorsum carries filiform, fungiform, vallate and foliate papillae, of which the fungiform, vallate and foliate ones contain taste buds, while the filiform ones have none and serve touch; a median septum divides it into two halves'),
    毗鄰: e('上方為硬顎與軟顎，下方為口腔底的下頜舌骨肌與舌下腺，後方連接舌骨與會厭；運動由舌下神經（顎舌肌除外，屬迷走神經）支配；前三分之二的一般感覺走舌神經、味覺走鼓索，後三分之一由舌咽神經支配；血供主要來自舌動脈', 'Above lie the hard and soft palate, below the mylohyoid and sublingual gland of the floor of the mouth, and behind it connects to the hyoid bone and epiglottis; movement is by the hypoglossal nerve (palatoglossus is supplied by the vagus), general sensation of the front two-thirds travels in the lingual nerve and taste in the chorda tympani, while the back third is supplied by the glossopharyngeal nerve; the blood supply is mainly the lingual artery'),
  },
  'epiglottis': {
    位置: e('喉的入口前方，位於舌根與舌骨後方，下端以甲狀會厭韌帶附於甲狀軟骨內面交角處', 'At the front of the laryngeal inlet, behind the root of the tongue and the hyoid bone, its lower end fixed by the thyro-epiglottic ligament to the inner angle of the thyroid cartilage'),
    組成: e('葉片狀的彈性軟骨，上端寬而游離，下端細而成柄；表面覆黏膜，前面黏膜在舌根形成舌會厭正中皺襞，兩側為舌會厭外側皺襞，兩者之間的凹陷為會厭谷', 'Leaf-shaped plate of elastic cartilage, wide and free above and narrowing to a stalk below; it is covered by mucosa, which on the front surface forms the median and lateral glosso-epiglottic folds on the tongue root, with the valleculae between them'),
    毗鄰: e('前面隔著會厭谷對舌根；後面朝喉前庭；兩側以杓會厭皺襞連到杓狀軟骨，構成喉口邊界；吞嚥時喉上提、舌根後壓，使會厭蓋住喉口，防止食物進入氣道；感覺由喉上神經內支供應', 'In front, the valleculae separate it from the tongue root; behind, it faces the laryngeal vestibule; on each side the aryepiglottic fold runs to the arytenoid cartilage and bounds the laryngeal inlet; in swallowing the larynx rises and the tongue root presses back so that the epiglottis covers the inlet and keeps food out of the airway; its sensation comes from the internal branch of the superior laryngeal nerve'),
  },
  'arytenoid cartilage': {
    位置: e('喉的後部，環狀軟骨板上緣的外側，左右各一', 'Back of the larynx, on the upper border of the lamina of the cricoid cartilage, one on each side'),
    組成: e('成對的小型三角錐形透明軟骨，有尖端、底、前方的聲帶突與外側的肌突；底部與環狀軟骨形成環杓關節，可滑動與旋轉', 'Paired small pyramid-shaped hyaline cartilage with an apex, a base, a vocal process in front and a muscular process on the side; its base forms the cricoarytenoid joint with the cricoid, allowing gliding and rotation'),
    毗鄰: e('尖端上承小角軟骨；聲帶突連聲韌帶，肌突供環杓後肌、環杓側肌附著；外緣與會厭之間有杓會厭皺襞；其滑動與旋轉改變聲門裂的開閉與聲帶張力', 'The corniculate cartilage rests on its apex; the vocal process gives attachment to the vocal ligament and the muscular process to posterior and lateral cricoarytenoid; the aryepiglottic fold runs from it to the epiglottis; its gliding and rotation open and close the rima glottidis and alter the tension of the vocal fold'),
  },
  'corniculate cartilage': {
    位置: e('喉的後上部，各位於一側杓狀軟骨的尖端之上', 'Back and upper part of the larynx, each sitting on the apex of the arytenoid cartilage of its side'),
    組成: e('成對的微小圓錐形彈性軟骨，形成小而尖的小角', 'Paired tiny conical pieces of elastic cartilage, forming a small pointed horn'),
    毗鄰: e('位在杓會厭皺襞後端，皺襞隆起處稱小角結節；左右兩側靠近喉口後緣，其間為杓間切跡', 'Lies in the back end of the aryepiglottic fold, where it raises the corniculate tubercle; the two sides lie near the posterior margin of the laryngeal inlet with the interarytenoid notch between them'),
  },
  'cuneiform cartilage': {
    位置: e('喉的上部，位於杓會厭皺襞內，在小角軟骨的前外側', 'Upper part of the larynx, within the aryepiglottic fold, in front of and lateral to the corniculate cartilage'),
    組成: e('成對的細小棒狀（楔形）彈性軟骨，不與其他軟骨形成關節', 'Paired small rod-like (wedge-shaped) pieces of elastic cartilage that do not form a joint with any other cartilage'),
    毗鄰: e('埋在杓會厭皺襞內，在黏膜下隆起形成楔狀結節；前方鄰近會厭，後方為小角軟骨；它使皺襞保持硬挺，利於維持喉口', 'Embedded in the aryepiglottic fold, raising the cuneiform tubercle under the mucosa; the epiglottis lies in front and the corniculate cartilage behind; it stiffens the fold and helps keep the laryngeal inlet open'),
  },
  'common carotid artery': {
    來源: e('右側起自頭臂動脈幹，左側直接起自主動脈弓', 'On the right from the brachiocephalic trunk, on the left directly from the aortic arch'),
    走向: e('在頸部沿氣管與食道外側上行，與內頸靜脈、迷走神經同包在頸動脈鞘內，走在胸鎖乳突肌深面；約在第三至第四頸椎（C3–C4）高度，接近甲狀軟骨上緣至舌骨之間，分為內、外頸動脈，分叉處略膨大為頸動脈竇', 'Ascends in the neck beside the trachea and oesophagus, enclosed with the internal jugular vein and vagus nerve in the carotid sheath, deep to sternocleidomastoid; at about the level of C3–C4, between the upper border of the thyroid cartilage and the hyoid bone, it divides into the internal and external carotid arteries, with a slight dilatation at the fork, the carotid sinus'),
    主要分支: e('通常不發出分支；末端分為內頸動脈與外頸動脈', 'Usually gives off no branches; it ends by dividing into the internal and external carotid arteries'),
    供應範圍: e('以兩條終末分支供應頭與頸；分叉處的頸動脈竇有壓力感受器，頸動脈體有化學感受器', 'Supplies the head and neck through its two terminal branches; the carotid sinus at the fork holds baroreceptors and the carotid body holds chemoreceptors'),
  },
  'external carotid artery': {
    來源: e('總頸動脈在甲狀軟骨上緣附近分叉的前內側終支', 'The front-medial terminal branch of the common carotid artery, at about the upper border of the thyroid cartilage'),
    走向: e('起初在內頸動脈前內側，繼而轉到其外側上行，經二腹肌後腹與莖突舌骨肌深面，穿入腮腺；在下頜頸後方分為上頜動脈與淺顳動脈兩終支', 'At first in front of and medial to the internal carotid, it then crosses to its lateral side and ascends deep to the posterior belly of digastric and stylohyoid, entering the parotid gland; behind the neck of the mandible it ends as the maxillary and superficial temporal arteries'),
    主要分支: e('由下而上依序有上甲狀腺動脈、升咽動脈、舌動脈、顏面動脈、枕動脈、後耳動脈，終支為上頜動脈與淺顳動脈', 'From below upward: superior thyroid, ascending pharyngeal, lingual, facial, occipital and posterior auricular arteries, ending as the maxillary and superficial temporal arteries'),
    供應範圍: e('頸前部、甲狀腺與喉、舌與口腔、顏面、頭皮、咽與扁桃體、顱底外面與硬腦膜、上下頜骨與牙齒及鼻腔（頭頸除眼、腦以外的大部分）', 'The front of the neck, thyroid gland and larynx, tongue and mouth, face, scalp, pharynx and tonsil, the outside of the skull base and the dura mater, the jaws and teeth and the nasal cavity (most of the head and neck except the eye and brain)'),
  },
  'internal carotid artery': {
    來源: e('總頸動脈在甲狀軟骨上緣附近分叉的後外側終支', 'The back-lateral terminal branch of the common carotid artery, at about the upper border of the thyroid cartilage'),
    走向: e('頸部沒有分支，沿咽側壁上行至顱底，經頸動脈管入顱，穿過海綿竇，在視神經外側穿出硬腦膜，分成前大腦動脈與中大腦動脈', 'Gives no branches in the neck; it climbs beside the pharynx to the base of the skull, enters through the carotid canal, passes through the cavernous sinus, pierces the dura lateral to the optic nerve and divides into the anterior and middle cerebral arteries'),
    主要分支: e('眼動脈、後交通支、前脈絡叢動脈，終支為前大腦動脈與中大腦動脈', 'Ophthalmic, posterior communicating and anterior choroidal arteries, ending as the anterior and middle cerebral arteries'),
    供應範圍: e('眼球與眼眶、大腦前部與大部分大腦半球外側面（並參與組成腦底動脈環）', 'The eye and orbit, the front part of the brain and most of the lateral surface of the cerebral hemisphere (and it contributes to the arterial circle at the base of the brain)'),
  },
  'inferior thyroid artery': {
    來源: e('通常起自鎖骨下動脈的甲狀頸動脈幹；少數可直接由鎖骨下動脈發出', 'Usually from the thyrocervical trunk of the subclavian artery; occasionally directly from the subclavian artery'),
    走向: e('先向上行，在第六頸椎高度彎向內側，經頸動脈鞘後方（總頸動脈深面）抵達甲狀腺下部的後面，與喉返神經關係密切', 'Rises first, then at about the level of C6 bends medially behind the carotid sheath (deep to the common carotid artery) to reach the back of the lower thyroid gland, closely related to the recurrent laryngeal nerve'),
    主要分支: e('升支（供應副甲狀腺）、下支，以及到咽、食道、氣管與喉下部的小分支', 'Ascending branch (to the parathyroid glands), inferior branch, and small branches to the pharynx, oesophagus, trachea and lower larynx'),
    供應範圍: e('甲狀腺下部、副甲狀腺、喉下部、氣管與食道頸段', 'Lower part of the thyroid gland, the parathyroid glands, the lower larynx, and the cervical parts of the trachea and oesophagus'),
  },
  'ophthalmic artery': {
    來源: e('內頸動脈在穿出海綿竇、剛入蛛網膜下腔處發出的第一條主要分支', 'A branch of the internal carotid artery given off just after it leaves the cavernous sinus, where it enters the subarachnoid space'),
    走向: e('與視神經一同經視神經管入眶，起初在視神經外下方，再越過其上方向內側走，沿眶內側壁前行', 'Enters the orbit with the optic nerve through the optic canal, lying first below and lateral to the nerve, then crossing above it toward the medial side and running forward along the medial wall of the orbit'),
    主要分支: e('視網膜中央動脈、睫狀後短與長動脈、淚腺動脈、篩前與篩後動脈、眶上動脈、滑車上動脈、鼻背動脈', 'Central artery of the retina, short and long posterior ciliary arteries, lacrimal artery, anterior and posterior ethmoidal arteries, supra-orbital artery, supratrochlear artery and dorsal nasal artery'),
    供應範圍: e('眼球、眼外肌、淚腺、眼瞼，以及額部皮膚、鼻背與篩竇、鼻腔上部', 'The eyeball, extra-ocular muscles, lacrimal gland and eyelids, plus the skin of the forehead, the nasal dorsum, the ethmoidal sinuses and upper nasal cavity'),
  },
});
// ===== B06 end =====

// ===== N01 begin: ligaments, membranes, cartilages and intervertebral disks that only had the generic card (card batch N01). Standard anatomy only; a field we are not sure of stays out. =====
Object.assign(CARD_EXTRAS, {
  'check ligament of lateral rectus': {
    位置: e('外直肌肌鞘向外側延伸出的一片筋膜帶，位在眼眶外側壁與眼球外側之間', 'A band of fascia extending from the sheath of lateral rectus to the lateral wall of the orbit, beside the outer side of the eyeball'),
    附著: e('一端連外直肌的肌鞘，另一端附著於眶外側壁（顴骨的眶面）', 'One end joins the sheath of lateral rectus and the other attaches to the lateral wall of the orbit (the orbital surface of the zygomatic bone)'),
    作用: e('限制眼球過度外轉，並把外直肌的拉力分散給眼眶筋膜，使眼球轉動時位置穩定', 'Limits over-rotation of the eye outwards and spreads the pull of lateral rectus into the orbital fascia so the globe stays steady as it turns'),
  },
  'check ligament of medial rectus': {
    位置: e('內直肌肌鞘向內側延伸出的一片筋膜帶，位在眼眶內側壁與眼球內側之間', 'A band of fascia extending from the sheath of medial rectus to the medial wall of the orbit, beside the inner side of the eyeball'),
    附著: e('一端連內直肌的肌鞘，另一端附著於眶內側壁（淚骨）', 'One end joins the sheath of medial rectus and the other attaches to the medial wall of the orbit (the lacrimal bone)'),
    作用: e('限制眼球過度內轉，並把內直肌的拉力分散給眼眶筋膜，使眼球轉動時位置穩定', 'Limits over-rotation of the eye inwards and spreads the pull of medial rectus into the orbital fascia so the globe stays steady as it turns'),
  },
  'interosseous membrane of forearm': {
    位置: e('張在橈骨與尺骨骨幹之間的堅韌纖維膜，把前臂分成前方（屈肌）與後方（伸肌）兩個區室', 'A tough fibrous sheet stretched between the shafts of the radius and ulna, dividing the forearm into anterior (flexor) and posterior (extensor) compartments'),
    附著: e('附著於橈骨與尺骨相對的骨間緣；大部分纖維由橈骨斜向下內方走向尺骨', 'Attached to the facing interosseous borders of the radius and ulna; most fibres run obliquely downwards and medially from the radius to the ulna'),
    作用: e('把落在橈骨上的力量（例如手撐地時由腕傳來的衝擊）轉給尺骨，並提供前臂深層肌肉的附著面；上方的缺口與下方的小孔供骨間後動脈與骨間前動脈的分支通過', 'Passes force received by the radius (for example a fall on the hand) to the ulna and gives attachment to deep forearm muscles; a gap above and a small opening below let the posterior and anterior interosseous vessels pass through'),
  },
  'interosseous membrane of leg': {
    位置: e('張在脛骨與腓骨骨幹之間的纖維膜，把小腿前、後兩個區室分開', 'A fibrous sheet between the shafts of the tibia and fibula, separating the anterior and posterior compartments of the leg'),
    附著: e('附著於脛骨與腓骨相對的骨間緣；纖維主要由脛骨斜向下外方走向腓骨', 'Attached to the facing interosseous borders of the tibia and fibula; its fibres mainly run obliquely downwards and laterally from the tibia to the fibula'),
    作用: e('連結兩骨並分擔力量，同時提供脛前肌、伸趾長肌與脛後肌等的附著面；上部的開口讓脛前動脈與靜脈由後側進入前側區室', 'Binds the two bones together, shares load between them and gives origin to tibialis anterior, extensor digitorum longus and tibialis posterior; an opening in its upper part lets the anterior tibial vessels pass from the back to the front compartment'),
  },
  'iliotibial tract': {
    位置: e('沿大腿外側走行的一條粗厚縱行筋膜帶，是闊筋膜在外側增厚的部分', 'A thick longitudinal band of fascia down the outer thigh, formed by thickening of the fascia lata'),
    附著: e('上方起於髂脊外唇，並接受闊筋膜張肌與臀大肌大部分纖維的止點；下方止於脛骨外髁前外側的蓋迪結節（Gerdy 結節）', 'Begins from the outer lip of the iliac crest and receives the insertions of tensor fasciae latae and most of gluteus maximus; ends on the anterolateral tubercle of the lateral tibial condyle (Gerdy tubercle)'),
    作用: e('在站立與行走時把骨盆與膝外側穩定在一起，防止骨盆向對側下垂；膝伸直時位在膝關節軸前方，屈曲超過約三十度後移到軸後方，協助伸與屈的穩定', 'Steadies the pelvis on the outer knee in standing and walking and stops the pelvis dropping to the opposite side; it lies in front of the knee axis when the knee is straight and moves behind it beyond about thirty degrees of flexion'),
    神經支配: e('其上的肌肉由上臀神經（闊筋膜張肌）與下臀神經（臀大肌）支配', 'Its muscles are supplied by the superior gluteal nerve (tensor fasciae latae) and the inferior gluteal nerve (gluteus maximus)'),
  },
  'long plantar ligament': {
    位置: e('足底最長的韌帶，位在足底淺層，從後方的跟骨一直延伸到足前部', 'The longest ligament of the foot, lying superficially in the sole and running from the heel bone to the front of the foot'),
    附著: e('起於跟骨下面（前結節後方的粗隆區），向前分成深淺兩層：深層止於骰骨粗隆，淺層繼續向前，止於第二至第四（有時含第五）蹠骨底', 'Arises from the underside of the calcaneus behind the anterior tubercle and runs forwards in two layers: the deep fibres end on the tuberosity of the cuboid, the superficial fibres continue to the bases of the second to fourth (sometimes fifth) metatarsals'),
    作用: e('支撐足縱弓外側部分，並把骰骨下方的溝變成管道，讓腓骨長肌腱由外踝後方轉向足底', 'Supports the lateral part of the longitudinal arch and converts the groove under the cuboid into a tunnel for the tendon of fibularis longus on its way across the sole'),
  },
  'tendinous arch of levator ani': {
    位置: e('覆蓋閉孔內肌內面的筋膜（閉孔筋膜）增厚形成的弓形腱帶，在骨盆側壁上由前向後橫過', 'A thickened arch of the obturator fascia on the inner surface of obturator internus, running front to back along the pelvic side wall'),
    附著: e('前端附著於恥骨體靠近恥骨聯合處，後端附著於坐骨棘', 'Attached in front to the body of the pubis near the symphysis and behind to the ischial spine'),
    作用: e('提肛肌（恥骨尾骨肌與髂骨尾骨肌）的部分纖維由此起始，使它成為骨盆底肌肉在側壁上的起點線；它的上方是骨盆腔，下方是坐骨肛門窩', 'Provides the origin of part of levator ani (pubococcygeus and iliococcygeus), forming the line of origin on the side wall; the pelvic cavity lies above it and the ischioanal fossa below'),
  },
  'hyo-epiglottic ligament': {
    位置: e('位於舌根與會厭之間的中線處，是會厭前方的黏膜下纖維帶', 'A fibrous band in the midline between the base of the tongue and the epiglottis, beneath the mucosa in front of the epiglottis'),
    附著: e('上方附著於舌骨體上緣，下方連到會厭前面', 'Attached above to the upper border of the body of the hyoid and below to the front of the epiglottis'),
    作用: e('把會厭固定在舌骨上，並隨舌骨升降；兩側的黏膜皺襞圍出會厭谷', 'Anchors the epiglottis to the hyoid so that it moves with it; folds of mucosa on either side enclose the epiglottic valleculae'),
  },
  'thyro-epiglottic ligament': {
    位置: e('位於喉內中線，連接會厭與甲狀軟骨的短而強韌的彈性纖維帶', 'A short, strong elastic band in the midline of the larynx joining the epiglottis to the thyroid cartilage'),
    附著: e('上端連會厭柄（會厭下端的細莖），下端附著於甲狀軟骨兩板交會處的內面，位在甲狀切跡的下方、聲帶附著點的上方', 'Joins the stalk of the epiglottis above to the inner angle of the thyroid cartilage below the thyroid notch and above the attachment of the vocal folds'),
    作用: e('固定會厭的位置，吞嚥時讓會厭向後下傾，蓋住喉口', 'Holds the epiglottis in position so that it tips backwards and downwards over the laryngeal inlet in swallowing'),
  },
  'median thyrohyoid ligament': {
    位置: e('甲狀舌骨膜正中增厚的帶狀部分，位在舌骨與甲狀軟骨上緣之間的頸前中線', 'The thickened central part of the thyrohyoid membrane, in the front midline of the neck between the hyoid and the upper border of the thyroid cartilage'),
    附著: e('上端附著於舌骨體的後上緣，下端附著於甲狀切跡（甲狀軟骨上緣正中的凹口）；附著到舌骨大角的是兩側的外側部分，不屬於正中韌帶', 'Attached above to the back of the upper border of the hyoid body and below to the thyroid notch in the midline of the upper border of the thyroid cartilage; the part reaching the greater horn of the hyoid is the lateral part of the membrane, not this ligament'),
    作用: e('把喉懸吊在舌骨下方，吞嚥時讓喉隨舌骨一同上提；前方隔著一個黏液囊與舌骨相鄰', 'Suspends the larynx from the hyoid so that the larynx rises with it in swallowing; a bursa lies between the ligament and the hyoid in front'),
  },
  'conus elasticus': {
    位置: e('喉內的彈性纖維膜，從環狀軟骨弓向上呈圓錐形收窄，位於聲帶下方的聲門下區', 'The elastic membrane of the larynx that rises from the cricoid arch in a cone, lying below the vocal folds in the subglottic region'),
    附著: e('下緣附著於環狀軟骨弓的上緣；上緣游離，前方附著於甲狀軟骨兩板交會處的內面，後方附著於杓狀軟骨的聲帶突', 'Its lower border is attached to the upper border of the cricoid arch; the free upper border runs from the inner angle of the thyroid cartilage in front to the vocal process of the arytenoid cartilage behind'),
    作用: e('游離的上緣增厚成聲帶韌帶，構成聲帶的支架；前方正中增厚的部分就是環甲正中韌帶', 'Its free upper edge thickens as the vocal ligament, the framework of the vocal fold; the thickened front midline part is the median cricothyroid ligament'),
  },
  'lateral nasal cartilage': {
    位置: e('外鼻中上部兩側的三角形透明軟骨片，位在鼻骨下緣與大翼軟骨之間，構成鼻背下方的側壁', 'A triangular plate of hyaline cartilage on each side of the middle part of the external nose, between the lower border of the nasal bone and the alar cartilage, forming the side wall below the bridge'),
    附著: e('上緣被鼻骨與上頜骨額突的下緣覆蓋；內側與鼻中隔軟骨相連（兩者在上部常融合成一片）；下緣以纖維組織與大翼軟骨相接', 'The upper edge lies under the nasal bone and the frontal process of the maxilla; it joins the septal cartilage medially (the two are often continuous above) and the alar cartilage below by fibrous tissue'),
    作用: e('維持外鼻中段的形狀與鼻腔通道的寬度，吸氣時避免鼻側壁塌陷', 'Keeps the shape of the middle of the external nose and the width of the nasal passage so the side wall does not collapse on inspiration'),
  },
  'intervertebral disk': {
    位置: e('位於相鄰兩個椎體之間，從第二頸椎與第三頸椎之間往下到第五腰椎與薦椎之間，寰椎與枕骨、寰椎與樞椎之間沒有椎間盤', 'Lies between adjacent vertebral bodies from the space between C2 and C3 down to that between L5 and the sacrum; there is no disk between the skull and the atlas or between the atlas and axis'),
    組成: e('外圍是堅韌的纖維環（同心圓排列的膠原纖維層，相鄰層纖維方向交叉），中央是富含水分的髓核；上下面貼著椎體的透明軟骨終板', 'A tough outer annulus fibrosus of concentric collagen layers whose fibres cross in neighbouring layers surrounds a watery central nucleus pulposus; hyaline cartilage end plates cover the upper and lower faces against the vertebral bodies'),
    作用: e('吸收脊柱受到的壓力並讓相鄰椎體間能彎曲、旋轉；白天受壓脫水，夜間復水，所以人早上略高於晚上；後外側纖維環較薄，是髓核突出壓迫脊神經根的常見位置', 'Absorbs compression and lets neighbouring vertebrae bend and rotate; it loses water under daytime load and regains it overnight, so people are slightly taller in the morning; the annulus is thinnest at the back and side, the usual site for a nucleus to bulge and press on a nerve root'),
    神經支配: e('外層纖維環由竇椎神經（脊神經的返回支）與灰交通支的分支支配，髓核與深層沒有神經', 'The outer annulus is supplied by the sinuvertebral nerve (a recurrent branch of the spinal nerve) and branches of the grey rami; the nucleus and deep annulus have no nerve supply'),
  },
});
{
  // intervertebral disks of single vertebrae: the generic disk card plus which part of the spine the disk belongs to
  const REGION: Array<[string, string, string, string]> = [
    ['axis', '樞椎（第二頸椎）', 'the axis (C2)', '頸椎'],
    ['third cervical vertebra', '第三頸椎', 'the third cervical vertebra', '頸椎'],
    ['fourth cervical vertebra', '第四頸椎', 'the fourth cervical vertebra', '頸椎'],
    ['fifth cervical vertebra', '第五頸椎', 'the fifth cervical vertebra', '頸椎'],
    ['sixth cervical vertebra', '第六頸椎', 'the sixth cervical vertebra', '頸椎'],
    ['seventh cervical vertebra', '第七頸椎', 'the seventh cervical vertebra', '頸椎'],
    ['first thoracic vertebra', '第一胸椎', 'the first thoracic vertebra', '胸椎'],
    ['second thoracic vertebra', '第二胸椎', 'the second thoracic vertebra', '胸椎'],
    ['third thoracic vertebra', '第三胸椎', 'the third thoracic vertebra', '胸椎'],
    ['fourth thoracic vertebra', '第四胸椎', 'the fourth thoracic vertebra', '胸椎'],
    ['fifth thoracic vertebra', '第五胸椎', 'the fifth thoracic vertebra', '胸椎'],
    ['sixth thoracic vertebra', '第六胸椎', 'the sixth thoracic vertebra', '胸椎'],
    ['seventh thoracic vertebra', '第七胸椎', 'the seventh thoracic vertebra', '胸椎'],
    ['eighth thoracic vertebra', '第八胸椎', 'the eighth thoracic vertebra', '胸椎'],
    ['ninth thoracic vertebra', '第九胸椎', 'the ninth thoracic vertebra', '胸椎'],
    ['tenth thoracic vertebra', '第十胸椎', 'the tenth thoracic vertebra', '胸椎'],
    ['eleventh thoracic vertebra', '第十一胸椎', 'the eleventh thoracic vertebra', '胸椎'],
    ['first lumbar vertebra', '第一腰椎', 'the first lumbar vertebra', '腰椎'],
    ['second lumbar vertebra', '第二腰椎', 'the second lumbar vertebra', '腰椎'],
    ['third lumbar vertebra', '第三腰椎', 'the third lumbar vertebra', '腰椎'],
    ['fourth lumbar vertebra', '第四腰椎', 'the fourth lumbar vertebra', '腰椎'],
    ['fifth lumbar vertebra', '第五腰椎', 'the fifth lumbar vertebra', '腰椎'],
  ];
  const base = CARD_EXTRAS['intervertebral disk'];
  for (const [key, zh, en, regionZh] of REGION) {
    CARD_EXTRAS[`intervertebral disk of ${key}`] = {
      位置: e(`${regionZh}段的椎間盤，位在${zh}椎體與其下一節椎體之間`, `The intervertebral disk below ${en}, one of the ${regionZh === '頸椎' ? 'cervical' : regionZh === '胸椎' ? 'thoracic' : 'lumbar'} disks, lying between its body and the vertebral body below`),
      ...(regionZh === '頸椎' ? {作用: e('頸椎的椎間盤相對較薄，但活動度大，讓頸部能屈伸、側彎與旋轉；頸椎椎體上緣兩側的鉤突，與上一節椎體下面兩側相接，形成鉤椎關節，椎間盤只延伸到它的內側', 'Cervical disks are thin but allow free flexion, extension, side bending and rotation of the neck; the uncinate processes on the sides of the upper surface of each cervical body meet the sides of the underside of the vertebra above to form the uncovertebral joints, and the disk reaches only as far as their inner side')} :
         regionZh === '胸椎' ? {作用: e('胸椎的椎間盤最薄，且與肋骨相連的胸廓限制了活動，因此胸椎的屈伸與旋轉幅度較小', 'Thoracic disks are the thinnest and the ribs and thoracic cage limit movement, so flexion, extension and rotation are modest')} :
         {作用: e('腰椎的椎間盤最厚，承受最大的體重負荷，使下背部能做較大的屈伸與側彎；是椎間盤突出最常見的部位', 'Lumbar disks are the thickest and carry the largest body-weight load, allowing considerable flexion, extension and side bending in the lower back; this is the commonest site of disk herniation')}),
      組成: base.組成,
    };
  }
}
{
  // costal cartilages 1-7: the true ribs, joined to the sternum
  const COSTAL: Array<[string, string, string, string, string]> = [
    ['first', '第一', 'the first', '與胸骨柄形成軟骨結合（不可動關節），位在鎖骨內側端下方；鎖骨下肌與肋鎖韌帶附著於此', 'joins the manubrium by a synchondrosis (an immovable joint) beneath the medial end of the clavicle; subclavius and the costoclavicular ligament attach to it'],
    ['second', '第二', 'the second', '與胸骨柄和胸骨體交界處（胸骨角）兩側的肋凹形成滑膜關節，胸骨角是臨床上數肋骨的起點', 'forms a synovial joint at the notches on either side of the sternal angle (the manubriosternal junction), the clinical starting point for counting ribs'],
    ['third', '第三', 'the third', '與胸骨體上部的肋凹形成滑膜關節', 'forms a synovial joint at a notch on the upper body of the sternum'],
    ['fourth', '第四', 'the fourth', '與胸骨體的肋凹形成滑膜關節，位在第四肋間隙的高度附近，男性乳頭通常落在第四肋間隙', 'forms a synovial joint at a notch on the body of the sternum; the male nipple usually lies at about this level'],
    ['fifth', '第五', 'the fifth', '與胸骨體下部的肋凹形成滑膜關節', 'forms a synovial joint at a notch on the lower body of the sternum'],
    ['sixth', '第六', 'the sixth', '與胸骨體下部的肋凹形成滑膜關節，並與第七肋軟骨以小的關節面相接', 'forms a synovial joint at a notch on the lower body of the sternum and meets the seventh cartilage by a small articular surface'],
    ['seventh', '第七', 'the seventh', '是真肋中最下面也最長的軟骨，與胸骨體最下部及劍突附近形成滑膜關節，下緣參與構成肋弓', 'the lowest and longest cartilage of the true ribs; it forms a synovial joint with the lowest part of the sternal body near the xiphoid process and its lower border helps form the costal margin'],
  ];
  for (const [key, zh, en, jointZh, jointEn] of COSTAL) {
    CARD_EXTRAS[`${key} costal cartilage`] = {
      位置: e(`${zh}肋骨前端延續的一段透明軟骨，位在肋骨與胸骨之間，${zh}肋是真肋，軟骨直接連到胸骨`, `The bar of hyaline cartilage continuing the front end of ${en} rib between the rib and the sternum; it belongs to a true rib and reaches the sternum directly`),
      附著: e(`外端與肋骨前端相接（肋軟骨關節，不可動）；內端${jointZh}`, `The outer end joins the end of the rib (an immovable costochondral junction); the inner end ${jointEn}`),
      作用: e('使胸廓前部有彈性，吸氣時肋骨上提、軟骨輕微扭轉，讓胸廓前後徑與橫徑增大；老年後常鈣化而變硬', 'Gives the front of the chest wall its spring; as the ribs rise in inspiration the cartilages twist slightly, increasing the front-to-back and transverse diameters of the chest, and they often calcify and stiffen with age'),
    };
  }
}
// ===== N01 end =====


// Head-and-neck cranial and trigeminal-branch nerves (card batch B01). Standard anatomy only; fields we are not sure of stay out.
Object.assign(CARD_EXTRAS, {
  'facial nerve (vii)': {
    來源: e('第七對腦神經，自腦橋與延髓交界處外側出腦，含運動、感覺與副交感纖維', 'Cranial nerve VII, leaving the brainstem at the pontomedullary junction; carries motor, sensory and parasympathetic fibres'),
    走向: e('與前庭耳蝸神經同入內耳道，穿過顳骨內的顏面神經管，由莖乳突孔出顱；進入腮腺後分成顳支、顴支、頰支、下頜緣支與頸支；鼓索神經在顏面神經管內分出，之後與舌神經會合', 'Enters the internal acoustic meatus with the vestibulocochlear nerve, runs through the facial canal of the temporal bone and exits at the stylomastoid foramen; within the parotid gland it divides into temporal, zygomatic, buccal, marginal mandibular and cervical branches; the chorda tympani leaves it in the facial canal and later joins the lingual nerve'),
    支配範圍: e('運動：顏面表情肌（頸支支配闊頸肌）、莖突舌骨肌、二腹肌後腹、鐙骨肌；感覺：舌前三分之二的味覺；副交感：淚腺、頜下腺、舌下腺', 'Motor to the muscles of facial expression (the cervical branch supplies platysma), stylohyoid, posterior belly of digastric and stapedius; taste of the front two-thirds of the tongue; parasympathetic to the lacrimal, submandibular and sublingual glands'),
  },
  'temporal branch of facial nerve': {
    來源: e('顏面神經在腮腺內分出的最上一支（顳顏面幹）', 'The uppermost branch of the facial nerve, given off within the parotid gland (temporofacial division)'),
    走向: e('由腮腺上緣穿出，在皮下越過顴弓向上，走向顳部與額部', 'Leaves the upper border of the parotid gland and crosses the zygomatic arch under the skin towards the temple and forehead'),
    支配範圍: e('額肌、眼輪匝肌上部、皺眉肌與耳前、耳上肌；受損時同側不能抬眉、皺額', 'Frontalis, the upper part of orbicularis oculi, corrugator supercilii and the anterior and superior auricular muscles; when injured the eyebrow on that side cannot be raised'),
  },
  'zygomatic branch of facial nerve': {
    來源: e('顏面神經在腮腺內分出的分支（顳顏面幹）', 'A branch of the facial nerve given off within the parotid gland (temporofacial division)'),
    走向: e('由腮腺前上緣穿出，越過顴骨向前，到眼外眥附近', 'Leaves the anterosuperior border of the parotid gland and runs forward over the zygomatic bone to the lateral angle of the eye'),
    支配範圍: e('眼輪匝肌（尤其下部，閉眼）與顴肌；受損時同側閉眼無力', 'Orbicularis oculi (especially its lower part, closing the eye) and the zygomatic muscles; when injured the eye on that side cannot close firmly'),
  },
  'buccal branch of facial nerve': {
    來源: e('顏面神經在腮腺內分出的分支，通常有數支', 'Branches of the facial nerve given off within the parotid gland, usually several'),
    走向: e('由腮腺前緣穿出，與腮腺管平行、在咬肌表面向前，到頰部、上唇與鼻旁', 'Leave the anterior border of the parotid gland and run forward over masseter, parallel to the parotid duct, to the cheek, upper lip and side of the nose'),
    支配範圍: e('頰肌、口輪匝肌上部、提上唇肌群、顴大小肌與鼻肌；與頰神經（三叉神經，感覺）不同', 'Buccinator, the upper part of orbicularis oris, the elevators of the upper lip, zygomaticus major and minor and nasalis; not the same as the buccal nerve (trigeminal, sensory)'),
  },
  'marginal mandibular branch of facial nerve': {
    來源: e('顏面神經在腮腺內分出的分支（頸顏面幹）', 'A branch of the facial nerve given off within the parotid gland (cervicofacial division)'),
    走向: e('由腮腺下端穿出，沿下頜骨下緣附近向前，在闊頸肌深面越過顏面動脈與顏面靜脈，到下唇與頦部', 'Leaves the lower end of the parotid gland and runs forward near the lower border of the mandible, deep to platysma and across the facial artery and vein, to the lower lip and chin'),
    支配範圍: e('降口角肌、降下唇肌、頦肌與口輪匝肌下部；頜下腺手術時容易受損，受損時同側下唇不能下拉', 'Depressor anguli oris, depressor labii inferioris, mentalis and the lower part of orbicularis oris; at risk in surgery on the submandibular gland, when the lower lip on that side cannot be drawn down'),
  },
  'cervical branch of facial nerve': {
    來源: e('顏面神經在腮腺內分出最下一支（頸顏面幹）', 'The lowest branch of the facial nerve, given off within the parotid gland (cervicofacial division)'),
    走向: e('由腮腺下端穿出，在下頜角後下方向下進入頸部，走在闊頸肌深面', 'Leaves the lower end of the parotid gland and descends behind and below the angle of the mandible into the neck, deep to platysma'),
    支配範圍: e('闊頸肌', 'Platysma'),
  },
  'trigeminal nerve (v)': {
    來源: e('第五對腦神經，自腦橋外側面出腦，有較粗的感覺根與較細的運動根', 'Cranial nerve V, leaving the lateral pons with a large sensory root and a small motor root'),
    走向: e('感覺根連到顳骨岩部尖端的三叉神經節，再分成眼神經、上頜神經與下頜神經三支；運動根繞過神經節下方，只加入下頜神經', 'The sensory root joins the trigeminal ganglion at the apex of the petrous temporal bone and divides into the ophthalmic, maxillary and mandibular nerves; the motor root passes beneath the ganglion and joins only the mandibular nerve'),
    支配範圍: e('臉部與前頭皮膚、口腔與鼻腔黏膜、牙齒與硬腦膜的一般感覺；運動（經下頜神經）支配咀嚼肌（咬肌、顳肌、內翼肌、外翼肌）、下頜舌骨肌、二腹肌前腹、張顎帆肌與鼓膜張肌', 'General sensation of the facial and frontal skin, oral and nasal mucosa, teeth and dura mater; motor (through the mandibular nerve) to the muscles of mastication (masseter, temporalis, medial and lateral pterygoids), mylohyoid, the anterior belly of digastric, tensor veli palatini and tensor tympani'),
  },
  'ophthalmic nerve': {
    來源: e('三叉神經第一支（V1），由三叉神經節前內側發出', 'First division of the trigeminal nerve (V1), arising from the anteromedial part of the trigeminal ganglion'),
    走向: e('向前走在海綿竇外側壁，於上眶裂附近分成淚神經、額神經與鼻睫神經，經上眶裂入眼眶；額神經在眶內向前，延續為眶上神經，穿眶上孔到前額', 'Runs forward in the lateral wall of the cavernous sinus, divides near the superior orbital fissure into the lacrimal, frontal and nasociliary nerves, and enters the orbit through the fissure; the frontal nerve runs forward in the orbit and continues as the supra-orbital nerve through the supra-orbital foramen to the forehead'),
    支配範圍: e('純感覺：前額與頭頂前部皮膚、上眼瞼、鼻背與鼻尖、角膜與眼球、淚腺、鼻腔上部黏膜', 'Purely sensory: skin of the forehead and anterior scalp, upper eyelid, dorsum and tip of the nose, cornea and eyeball, lacrimal gland and the upper nasal mucosa'),
    主要分支: e('淚神經、額神經與鼻睫神經，並有返回小腦幕的小腦幕支', 'Lacrimal, frontal and nasociliary nerves, plus a recurrent meningeal branch to the tentorium cerebelli'),
  },
  'maxillary nerve': {
    來源: e('三叉神經第二支（V2），由三叉神經節中部發出', 'Second division of the trigeminal nerve (V2), arising from the middle of the trigeminal ganglion'),
    走向: e('經海綿竇外側壁，在圓孔前先分出腦膜支，再由圓孔出顱入翼顎窩；在翼顎窩分出顴神經與後上齒槽神經，並與翼顎神經節相連；之後穿下眶裂進入眼眶，延續為眶下神經，途中發出中上（部分人有）與前上齒槽神經，最後由眶下孔到達臉部', 'Passes through the lateral wall of the cavernous sinus, gives a meningeal branch before the foramen rotundum, then leaves the skull by it into the pterygopalatine fossa; there it gives the zygomatic and posterior superior alveolar nerves and is connected to the pterygopalatine ganglion; it then enters the orbit through the inferior orbital fissure as the infra-orbital nerve, which gives middle (present in some people) and anterior superior alveolar branches on its way and reaches the face at the infra-orbital foramen'),
    支配範圍: e('純感覺：下眼瞼、鼻側與上唇間的臉部皮膚、顴部與顳部前方皮膚、上排牙齒與牙齦、上頜竇、鼻腔與硬顎黏膜', 'Purely sensory: facial skin between the lower eyelid and upper lip, skin of the cheek bone and anterior temple, upper teeth and gingiva, maxillary sinus, nasal cavity and palatal mucosa'),
    主要分支: e('腦膜支、顴神經、翼顎神經、後上齒槽神經，並延續為眶下神經（再分出中、前上齒槽神經）', 'Meningeal branch, zygomatic nerve, pterygopalatine nerves and posterior superior alveolar nerve; it continues as the infraorbital nerve (which gives the middle and anterior superior alveolar nerves)'),
  },
  'mental nerve': {
    來源: e('下齒槽神經的終末分支之一', 'A terminal branch of the inferior alveolar nerve'),
    走向: e('下齒槽神經在下頜管內前行，於小臼齒附近分成頦神經與切牙神經；頦神經由頦孔穿出，向上分布於下唇與頦部', 'The inferior alveolar nerve divides in the mandibular canal near the premolars into the mental and incisive nerves; the mental nerve emerges through the mental foramen and spreads to the lower lip and chin'),
    支配範圍: e('純感覺：下唇與頦部的皮膚、下唇黏膜與前牙區唇側牙齦', 'Purely sensory: skin of the lower lip and chin, mucosa of the lower lip and the labial gingiva of the anterior teeth'),
    主要分支: e('頦支（頦部皮膚）、下唇支與牙齦支', 'Mental, labial and gingival branches'),
  },
  'buccal nerve': {
    來源: e('下頜神經前股的感覺分支（三叉神經 V3）', 'Sensory branch of the anterior division of the mandibular nerve (trigeminal V3)'),
    走向: e('自顳下窩由外翼肌兩個頭之間穿出，沿頰肌表面向前下行，分支穿過頰肌到達口腔', 'Emerges in the infratemporal fossa between the two heads of lateral pterygoid, runs forward and downward over buccinator, and sends branches through it into the mouth'),
    支配範圍: e('頰部皮膚與頰內側黏膜、下排後牙頰側牙齦的一般感覺；不支配頰肌，頰肌屬顏面神經運動支配', 'General sensation of the skin of the cheek, the lining of the cheek and the buccal gingiva of the lower posterior teeth; it does not supply buccinator, which receives facial nerve motor fibres'),
    主要分支: e('終末支，沒有具名分支；分布於頰部皮膚與頰黏膜，並有細支到下頜臼齒頰側牙齦', 'Terminal nerve with no named branches; it supplies the skin and mucosa of the cheek and the buccal gingiva of the lower molars'),
  },
  'glossopharyngeal nerve (ix)': {
    來源: e('第九對腦神經，自延髓橄欖後方上部出腦', 'Cranial nerve IX, leaving the medulla behind the upper part of the olive'),
    走向: e('與迷走神經、副神經一同經頸靜脈孔出顱，伴著莖突咽肌下行並繞到其外側，穿過上、中咽縮肌之間進入咽壁，再向前至舌根', 'Leaves the skull through the jugular foramen with the vagus and accessory nerves, descends with stylopharyngeus and winds around its lateral side, passes between the superior and middle pharyngeal constrictors into the pharyngeal wall and continues forward to the root of the tongue'),
    支配範圍: e('運動：莖突咽肌；感覺：舌後三分之一的一般感覺與味覺、咽黏膜、軟顎與扁桃體、中耳、頸動脈竇與頸動脈體；副交感：經耳神經節到腮腺', 'Motor to stylopharyngeus; general sensation and taste from the posterior third of the tongue, pharyngeal mucosa, soft palate and tonsil, middle ear, carotid sinus and carotid body; parasympathetic to the parotid gland via the otic ganglion'),
  },
  'vagus nerve (x)': {
    來源: e('第十對腦神經，自延髓橄欖後方出腦，位於舌咽神經下方', 'Cranial nerve X, leaving the medulla behind the olive, below the glossopharyngeal nerve'),
    走向: e('經頸靜脈孔出顱，出孔後略下方有下神經節；在頸部走於頸動脈鞘內，位於頸內靜脈與頸動脈之間的後方，並在此分出咽支與上喉神經（再分外支與內支）；右迷走神經在頸根部分出右喉返神經，勾繞右鎖骨下動脈後上行回到喉部；左迷走神經則入胸腔，在主動脈弓處分出左喉返神經，勾繞主動脈弓後上行；主幹經肺根後方成為食道叢，隨食道穿過橫膈進入腹腔', 'Leaves the skull via the jugular foramen, with the inferior ganglion just below it; descends in the carotid sheath behind and between the internal jugular vein and the carotid artery, giving the pharyngeal branch and the superior laryngeal nerve (external and internal branches) in the neck; on the right the recurrent laryngeal nerve arises at the root of the neck, hooks under the right subclavian artery and ascends to the larynx, while on the left it arises in the thorax at the aortic arch, hooks under the arch and ascends; the trunk passes behind the lung root to form the oesophageal plexus and accompanies the oesophagus through the diaphragm into the abdomen'),
    支配範圍: e('運動：咽肌（莖突咽肌除外）、喉肌（外支支配環甲肌，喉返神經支配其餘喉內肌）、軟顎肌肉（張顎帆肌除外）；副交感：心、肺及消化道大部分；感覺：咽喉黏膜、內臟及部分外耳道皮膚', 'Motor to the pharyngeal muscles except stylopharyngeus, the laryngeal muscles (the external branch supplies cricothyroid, the recurrent laryngeal nerve the other intrinsic muscles) and the soft palate muscles except tensor veli palatini; parasympathetic to the heart, lungs and most of the gut; sensory from the pharyngeal and laryngeal mucosa, viscera and part of the external acoustic meatus'),
  },
  'hypoglossal nerve (xii)': {
    來源: e('第十二對腦神經，自延髓錐體與橄欖之間的前外側溝出腦', 'Cranial nerve XII, leaving the medulla in the anterolateral sulcus between the pyramid and the olive'),
    走向: e('經舌下神經管出顱，在頸部先走於頸內動脈與頸內靜脈之間，再弓形向前越過頸動脈淺面，經二腹肌後腹深面進入下頜下三角，沿舌骨舌肌外側入舌', 'Leaves the skull through the hypoglossal canal, descends between the internal carotid artery and internal jugular vein, arches forward over the carotid arteries, passes deep to the posterior belly of digastric into the submandibular triangle and enters the tongue lateral to hyoglossus'),
    支配範圍: e('運動支配舌的所有內在肌，以及舌骨舌肌、頦舌肌、莖突舌肌；顎舌肌除外，由迷走神經支配；另攜帶第一頸神經（C1）纖維，分布到頦舌骨肌與甲狀舌骨肌', 'Motor to all intrinsic muscles of the tongue and to hyoglossus, genioglossus and styloglossus; palatoglossus is excluded and is supplied by the vagus nerve; it also carries C1 fibres that leave it to supply geniohyoid and thyrohyoid'),
  },
  'anterior division of mandibular nerve': {
    來源: e('下頜神經（V3）出卵圓孔後，在顳下窩分出的較小前股', 'The smaller anterior division of the mandibular nerve (V3), given off in the infratemporal fossa after it leaves the foramen ovale'),
    走向: e('在外翼肌深面前行，分出咬肌神經、顳深神經、外翼肌神經等運動支，以及感覺性的頰神經', 'Runs forward deep to lateral pterygoid and gives the motor masseteric, deep temporal and lateral pterygoid nerves plus the sensory buccal nerve'),
    支配範圍: e('以運動為主：咬肌、顳肌、外翼肌；經頰神經帶來頰部的感覺', 'Mainly motor to masseter, temporalis and lateral pterygoid; the buccal nerve carries sensation from the cheek'),
  },
  'posterior division of mandibular nerve': {
    來源: e('下頜神經（V3）在顳下窩分出的較大後股', 'The larger posterior division of the mandibular nerve (V3), given off in the infratemporal fossa'),
    走向: e('在外翼肌深面下行，分為耳顳神經、舌神經與下齒槽神經三條主要分支', 'Descends deep to lateral pterygoid and divides into the auriculotemporal, lingual and inferior alveolar nerves'),
    支配範圍: e('以感覺為主：耳前與顳部皮膚、外耳道、顳顎關節、舌前三分之二的一般感覺、下排牙齒、下唇與頦部；耳顳神經另帶舌咽神經的副交感纖維（經耳神經節）到腮腺；經下頜舌骨肌神經支配下頜舌骨肌與二腹肌前腹', 'Mostly sensory to the skin in front of the ear and temple, the external acoustic meatus and the temporomandibular joint, general sensation of the front two-thirds of the tongue, the lower teeth, lower lip and chin; the auriculotemporal nerve also carries glossopharyngeal parasympathetic fibres (via the otic ganglion) to the parotid gland; the nerve to mylohyoid supplies mylohyoid and the anterior belly of digastric'),
  },
  'inferior alveolar nerve': {
    來源: e('下頜神經後股最粗的分支', 'The largest branch of the posterior division of the mandibular nerve'),
    走向: e('在內翼肌與下頜支之間下行，經下頜孔入下頜管，沿下牙根下方前行，於頦孔附近分成頦神經與切牙神經；入孔前先分出下頜舌骨肌神經', 'Descends between medial pterygoid and the mandibular ramus, enters the mandibular canal via the mandibular foramen, runs below the tooth roots and divides near the mental foramen into the mental and incisive nerves; the nerve to mylohyoid leaves it before it enters the foramen'),
    支配範圍: e('下排牙齒與牙周組織的感覺；經頦神經支配下唇與頦部；經下頜舌骨肌神經運動支配下頜舌骨肌與二腹肌前腹', 'Sensation of the lower teeth and periodontium; the mental nerve supplies the lower lip and chin; the nerve to mylohyoid is motor to mylohyoid and the anterior belly of digastric'),
    主要分支: e('下頜舌骨肌神經（入下頜孔前分出）、下排牙齒與牙齦的齒支、頦神經與門齒支（在頦孔附近分出）', 'Nerve to mylohyoid (given off before the mandibular foramen), dental and gingival branches to the lower teeth, the mental nerve and the incisive branch (near the mental foramen)'),
  },
  'nerve to mylohyoid muscle': {
    來源: e('下齒槽神經在進入下頜孔之前分出的運動支', 'A motor branch of the inferior alveolar nerve given off just before it enters the mandibular foramen'),
    走向: e('沿下頜支內面的下頜舌骨肌溝向下前行，再走在下頜舌骨肌的下面', 'Runs down and forward in the mylohyoid groove on the inner surface of the mandible, then along the lower surface of mylohyoid'),
    支配範圍: e('運動支配下頜舌骨肌與二腹肌前腹', 'Motor to mylohyoid and the anterior belly of digastric'),
    主要分支: e('終末支：肌支到下頜舌骨肌與二腹肌前腹，沒有其他具名分支', 'Terminal muscular branches to the mylohyoid and the anterior belly of the digastric, with no other named branches'),
  },
});

// ===== C01 begin: stomach and duodenum parts (card batch C01). Standard anatomy only; a field we are not sure of stays out. =====
Object.assign(CARD_EXTRAS, {
  'stomach': {
    位置: e('腹腔左上部，介於食道與十二指腸之間，大部分在左季肋區與上腹部；入口（賁門）約在第十一胸椎高度，出口（幽門）約在第一腰椎的幽門平面，略偏右', 'Left upper abdomen between the oesophagus and the duodenum, mostly in the left hypochondrium and epigastrium; the inlet (cardia) lies at about T11 and the outlet (pylorus) at about L1 on the transpyloric plane, a little right of the midline'),
    組成: e('J 形的中空肌性囊袋，可依充盈程度改變形狀；分賁門、胃底、胃體與幽門部，另有胃小彎、胃大彎兩緣；壁的肌層有三層（斜、環、縱），黏膜在空胃時形成皺襞', 'J-shaped hollow muscular bag whose shape changes with filling; divided into cardia, fundus, body and pyloric part, with lesser and greater curvatures; the muscle coat has three layers (oblique, circular, longitudinal) and the mucosa forms rugae when empty'),
    毗鄰: e('前面鄰橫膈、前腹壁與肝左葉；後面為網膜囊，其後依序有胰、脾動脈、左腎與左腎上腺、脾，構成胃床；上方連食道，下方續十二指腸；小彎連小網膜，大彎連大網膜', 'In front, the diaphragm and anterior abdominal wall and the left lobe of the liver; behind lies the lesser sac and, beyond it, the pancreas, splenic artery, left kidney and suprarenal gland and the spleen, which form the stomach bed; the oesophagus enters above and the duodenum continues below; the lesser omentum is attached to the lesser curvature and the greater omentum to the greater curvature'),
    血液供應: e('皆源自腹腔幹：小彎有左胃動脈與右胃動脈相吻合；大彎有左、右胃網膜動脈相吻合；胃底由脾動脈的短胃動脈與後胃動脈供應；靜脈最後注入肝門靜脈系統', 'All from the celiac trunk: the left and right gastric arteries anastomose along the lesser curvature; the left and right gastro-omental arteries anastomose along the greater curvature; the fundus receives short gastric and posterior gastric arteries from the splenic artery; the veins drain into the portal system'),
    神經支配: e('副交感來自迷走神經的前幹與後幹，促進蠕動與分泌；交感纖維經腹腔叢隨動脈到胃，抑制蠕動並使幽門收縮；痛覺循交感路徑傳入，常表現為上腹部疼痛', 'Parasympathetic supply from the anterior and posterior vagal trunks, increasing motility and secretion; sympathetic fibres reach the stomach from the celiac plexus along the arteries, inhibiting motility and tightening the pylorus; pain travels with the sympathetic pathway and is felt in the epigastrium'),
  },
  'fundus of stomach': {
    位置: e('胃的最上部，在賁門水平以上向左上方膨出的圓頂，頂端貼著左側橫膈穹窿，約在第五肋間隙的高度', 'Uppermost part of the stomach, the dome bulging up and to the left above the level of the cardia, in contact with the left dome of the diaphragm at about the level of the fifth intercostal space'),
    組成: e('與胃體相連、沒有明確的外在界線；常含吞入的氣體，站立時在腹部 X 光上呈現胃泡；黏膜與胃體相同，富含分泌胃酸與消化酶的胃腺', 'Continuous with the body without a sharp external boundary; usually holds swallowed air, seen as the gastric bubble on an upright abdominal film; its mucosa is the same as the body, rich in glands secreting acid and digestive enzymes'),
    毗鄰: e('上方與後外側隔著橫膈鄰接左肺底與心臟；後方鄰脾（胃脾韌帶相連）；內側為賁門切跡與食道腹段', 'Above and posterolaterally, the diaphragm separates it from the base of the left lung and the heart; behind lies the spleen, joined by the gastrosplenic ligament; medially lie the cardial notch and the abdominal oesophagus'),
    血液供應: e('主要來自脾動脈發出的短胃動脈與後胃動脈，並有左胃動脈上部分支參與', 'Mainly the short gastric and posterior gastric arteries from the splenic artery, with contributions from upper branches of the left gastric artery'),
  },
  'body of stomach': {
    位置: e('胃的主體，上接胃底，向下延伸到胃角切跡的水平，約占胃的大部分容積', 'Main part of the stomach, continuous above with the fundus and extending down to the level of the angular incisure; it holds most of the stomach contents'),
    組成: e('黏膜有縱行的皺襞，胃腺含壁細胞（分泌鹽酸與內在因子）與主細胞（分泌胃蛋白酶原）；肌層分斜、環、縱三層', 'Mucosa with longitudinal rugae; the glands contain parietal cells (hydrochloric acid and intrinsic factor) and chief cells (pepsinogen); the muscle coat has oblique, circular and longitudinal layers'),
    毗鄰: e('右緣為胃小彎，左緣為胃大彎；前面貼肝左葉與前腹壁；後面隔網膜囊鄰胰、左腎與脾動脈', 'Its right border is the lesser curvature and its left border the greater curvature; the front lies against the left lobe of the liver and the anterior abdominal wall; behind, across the lesser sac, lie the pancreas, left kidney and splenic artery'),
    血液供應: e('小彎側為左、右胃動脈；大彎側為左、右胃網膜動脈', 'Left and right gastric arteries on the lesser curvature side; left and right gastro-omental arteries on the greater curvature side'),
  },
  'cardia (cardial orifice)': {
    位置: e('食道腹段進入胃的開口及其周圍的胃壁，位在胃的上內側，約在第十一胸椎高度、正中線左側，對著第七肋軟骨後方', 'Opening where the abdominal oesophagus enters the stomach, with the surrounding rim of gastric wall at the upper medial part of the stomach, at about T11 and left of the midline, behind the seventh costal cartilage'),
    組成: e('沒有單獨的解剖性括約肌；防止胃內容物逆流靠下食道括約肌的功能、橫膈食道裂孔的右膈腳、食道斜行穿過胃壁的瓣狀作用與賁門切跡所成的銳角共同作用', 'No separate anatomical sphincter; reflux is prevented by the lower oesophageal sphincter mechanism, the right crus of the diaphragm around the oesophageal hiatus, the flap-like oblique entry of the oesophagus into the stomach wall and the sharp angle of the cardial notch'),
    毗鄰: e('上方為食道裂孔與橫膈，前方鄰肝左葉，後方為主動脈與左膈腳；周圍有食道叢發出的迷走神經前、後幹到達', 'Above lie the oesophageal hiatus and diaphragm; the left lobe of the liver is in front and the aorta and left crus behind; the anterior and posterior vagal trunks reach it from the oesophageal plexus'),
    血液供應: e('左胃動脈的食道支與胃支；靜脈與食道下段靜脈在此吻合，是門脈與體循環的交通部位之一', 'Oesophageal and gastric branches of the left gastric artery; its veins anastomose with those of the lower oesophagus, one of the portal-systemic connections'),
  },
  'cardial notch': {
    位置: e('食道左緣與胃底之間形成的銳角切跡，位在賁門的左側', 'Sharp notch between the left border of the oesophagus and the fundus, lying just to the left of the cardia'),
    形態: e('食道斜行進入胃，與胃底在此相交成銳角，是胃左緣上的一處凹入；胃內面對應處的黏膜皺襞與抗逆流機制有關', 'The oesophagus enters the stomach obliquely and meets the fundus at an acute angle here, making a concavity in the left border of the stomach; the mucosal fold on the inner surface at this level is related to the anti-reflux mechanism'),
    毗鄰: e('上方為橫膈與食道裂孔，其左側連續為胃大彎的起始處', 'Above it lie the diaphragm and oesophageal hiatus; to its left the greater curvature begins'),
    作用: e('保持食道與胃底之間的夾角，是抗逆流機制的一部分；夾角變鈍（如裂孔疝氣）時容易逆流', 'Keeps the angle between oesophagus and fundus, part of the anti-reflux mechanism; when the angle flattens, as in a hiatal hernia, reflux becomes easier'),
  },
  'pylorus': {
    位置: e('胃的出口部分，位在幽門平面（約第一腰椎）、正中線右側；站立時可降到第三腰椎附近', 'Outlet part of the stomach on the transpyloric plane (about L1) just right of the midline; it may sag to about L3 on standing'),
    組成: e('由幽門竇、幽門管與幽門括約肌組成；管壁肌層明顯增厚，黏膜皺襞在幽門處形成瓣狀突起', 'Made up of the pyloric antrum, the pyloric canal and the pyloric sphincter; its muscle wall is much thickened and the mucosal folds form a valve-like projection at the opening'),
    毗鄰: e('前方與上方鄰肝方形葉、膽囊與前腹壁；後方為胰頭與胃十二指腸動脈；下方連十二指腸上部', 'In front and above lie the quadrate lobe of the liver, the gallbladder and the anterior abdominal wall; behind lie the head of the pancreas and the gastroduodenal artery; below it continues into the superior part of the duodenum'),
    血液供應: e('右胃動脈與右胃網膜動脈（來自胃十二指腸動脈）', 'Right gastric artery and right gastro-omental artery (from the gastroduodenal artery)'),
    神經支配: e('迷走神經與經腹腔叢的交感纖維，與胃其他部分相同', 'Vagus nerve and sympathetic fibres through the celiac plexus, as for the rest of the stomach'),
  },
  'pyloric antrum': {
    位置: e('幽門部的近側段，從胃角切跡向右延伸到幽門管，管腔較寬', 'Proximal part of the pyloric region, running right from the angular incisure to the pyloric canal; its lumen is wide'),
    組成: e('肌層較胃體厚，黏膜含分泌胃泌素的 G 細胞與分泌黏液的細胞，壁細胞很少', 'Muscle coat thicker than in the body; the mucosa contains gastrin-secreting G cells and mucus-secreting cells, with few parietal cells'),
    毗鄰: e('上方與前方貼肝左葉與前腹壁，後方隔網膜囊鄰胰頭與胰體', 'Above and in front it lies against the liver and anterior abdominal wall; behind, across the lesser sac, lie the head and body of the pancreas'),
    血液供應: e('右胃動脈與右胃網膜動脈', 'Right gastric and right gastro-omental arteries'),
    作用: e('研磨並混合食糜、分泌胃泌素；以推進波把食糜分批送入幽門管', 'Grinds and mixes the chyme and secretes gastrin; peristaltic waves push the chyme in portions into the pyloric canal'),
  },
  'pyloric canal': {
    位置: e('幽門部的遠側段，是連接幽門竇與十二指腸上部的狹窄管道，長約兩至三公分，末端為幽門口', 'Distal part of the pyloric region, a narrow channel about 2–3 cm long joining the pyloric antrum to the superior part of the duodenum, ending at the pyloric orifice'),
    組成: e('環肌層厚，末端增厚成幽門括約肌；內面黏膜有縱行皺襞，沿小彎處形成貫通的黏膜通路（胃管）', 'Thick circular muscle that thickens at its end into the pyloric sphincter; the mucosa bears longitudinal folds, forming a channel (gastric canal) along the lesser curvature'),
    毗鄰: e('前方貼肝方形葉與膽囊，後方為胰頭與胃十二指腸動脈，下接十二指腸上部', 'Anteriorly the quadrate lobe of the liver and the gallbladder, posteriorly the pancreatic head and the gastroduodenal artery, and below the superior part of the duodenum'),
    血液供應: e('右胃動脈與右胃網膜動脈', 'Right gastric and right gastro-omental arteries'),
  },
  'pyloric sphincter': {
    位置: e('幽門口處，位於胃與十二指腸上部之間，約在第一腰椎、正中線右側', 'At the pyloric orifice between the stomach and the superior part of the duodenum, at about L1 right of the midline'),
    組成: e('胃壁環肌層局部明顯增厚形成的環形肌；與十二指腸的環肌之間隔著一層纖維組織，縱肌與外層縱行纖維則跨過幽門連到十二指腸', 'Ring of smooth muscle formed by marked local thickening of the circular layer of the gastric wall; a layer of fibrous tissue separates it from the circular muscle of the duodenum, while the longitudinal fibres pass across the pylorus into the duodenum'),
    作用: e('控制食糜進入十二指腸的速度，一次只讓少量通過，並防止十二指腸內容物逆流回胃；迷走神經與交感神經調節其張力，先天性肥厚時會造成幼兒胃出口阻塞', 'Controls the rate at which chyme enters the duodenum, letting a little through at a time, and prevents duodenal contents from flowing back into the stomach; its tone is adjusted by the vagus and sympathetic nerves, and congenital hypertrophy obstructs the stomach outlet in infants'),
  },
  'lesser curvature of stomach': {
    位置: e('胃的右側緣與上緣，凹面向右上，自賁門起弧形向下到幽門', 'Right and upper border of the stomach, concave towards the upper right, curving down from the cardia to the pylorus'),
    形態與附著: e('胃的右上緣，短而凹，最低點為胃角切跡；小網膜（肝胃韌帶）附著於此緣，向上連到肝', 'The short concave right-upper border of the stomach, lowest at the angular incisure; the lesser omentum (hepatogastric ligament) attaches along it and runs up to the liver'),
    毗鄰: e('左、右胃動脈沿此緣相接成弧，並有胃冠狀靜脈與胃周淋巴結；迷走神經的胃支沿此緣分布；胃潰瘍多發生在小彎近胃角處', 'The left and right gastric arteries join in an arcade alongside this border, together with the gastric veins and the gastric lymph nodes; gastric branches of the vagus follow it; gastric ulcers are common on the lesser curvature near the angular incisure'),
    血液供應: e('左胃動脈（來自腹腔幹）與右胃動脈（來自肝固有動脈）', 'Left gastric artery (from the celiac trunk) and right gastric artery (from the proper hepatic artery)'),
  },
  'greater curvature of stomach': {
    位置: e('胃的左側緣與下緣，凸面向左下，自賁門切跡起越過胃底，沿胃體左下方弧行到幽門，長度約為小彎的四倍', 'Left and lower border of the stomach, convex to the lower left, starting at the cardial notch, arching over the fundus and running down the left side of the body to the pylorus; it is roughly four times as long as the lesser curvature'),
    形態與附著: e('胃的左下緣，凸而長；大網膜（含胃結腸韌帶與胃脾韌帶）附著於此緣，胃底處另有胃膈韌帶連到橫膈', 'The long convex left-lower border of the stomach; the greater omentum (including the gastrocolic and gastrosplenic ligaments) attaches along it, with the gastrophrenic ligament at the fundus running to the diaphragm'),
    毗鄰: e('下方經胃結腸韌帶連橫結腸；左上方連胃脾韌帶至脾門；左、右胃網膜動脈沿弧吻合，短胃動脈經胃脾韌帶到達胃底', 'Below, the gastrocolic ligament links it to the transverse colon; at the upper left the gastrosplenic ligament runs to the hilum of the spleen; the left and right gastro-omental arteries anastomose along it, and the short gastric arteries reach the fundus through the gastrosplenic ligament'),
    血液供應: e('左胃網膜動脈（來自脾動脈）、右胃網膜動脈（來自胃十二指腸動脈）與短胃動脈', 'Left gastro-omental artery (from the splenic artery), right gastro-omental artery (from the gastroduodenal artery) and the short gastric arteries'),
  },
  'angular incisure (angular notch)': {
    位置: e('胃小彎下部最低處的明顯彎折，在幽門平面附近', 'Sharp bend at the lowest part of the lesser curvature, near the transpyloric plane'),
    形態: e('胃小彎在此由垂直轉為水平，形成一處明顯的凹入；內視鏡下可在小彎側看到對應的折角', 'The lesser curvature turns here from a vertical to a horizontal course, forming a distinct indentation; the corresponding angle can be seen on the lesser-curvature side at endoscopy'),
    毗鄰: e('為胃體與幽門部的分界；對應胃大彎側沒有明顯切跡；後方鄰胰體', 'Marks the boundary between the body and the pyloric part, with no notch on the opposite side along the greater curvature; the pancreatic body lies behind'),
    作用: e('內視鏡與影像上用來辨認胃體與幽門竇的分界，也是胃潰瘍的好發部位之一', 'A landmark at endoscopy and in imaging for the division of body and antrum, and a common site of gastric ulcer'),
  },
  'gastric rugae': {
    位置: e('胃內面黏膜與黏膜下層形成的皺襞，主要在胃體與胃底，沿小彎處較整齊', 'Folds of mucosa and submucosa on the inner surface of the stomach, mainly in the body and fundus and most regular along the lesser curvature'),
    組成: e('縱行、彼此平行或略呈網狀的暫時性皺襞，由黏膜與黏膜下層共同隆起；胃充盈擴張時變平，排空時明顯', 'Longitudinal, roughly parallel or slightly netlike temporary folds raised by mucosa and submucosa; they flatten as the stomach fills and are prominent when it is empty'),
    作用: e('使胃可大幅擴張而容納食物，並增加黏膜表面積與食物接觸；皺襞變粗或消失可見於胃炎與腫瘤等病變', 'Allow the stomach to expand and hold food and increase the mucosal surface; thickened or effaced folds can occur in gastritis and tumours'),
  },
  'esophagogastric junction (z-line)': {
    位置: e('食道腹段與賁門交接處，約在第十一胸椎高度，位於橫膈食道裂孔稍下方；Z 線是黏膜組織學上的交界，通常與內視鏡所見的胃食道交界相差不到一公分', 'Where the abdominal oesophagus meets the cardia, at about T11 just below the oesophageal hiatus of the diaphragm; the Z-line is the histological mucosal boundary and usually differs by less than 1 cm from the gastro-oesophageal junction seen at endoscopy'),
    組成: e('黏膜在此由食道的複層鱗狀上皮突然轉為胃的單層柱狀上皮，交界呈鋸齒狀的線（Z 線，鱗柱交界）；內視鏡下為粉白與橙紅黏膜的分界', 'The mucosa changes abruptly from the oesophageal stratified squamous epithelium to the gastric simple columnar epithelium along an irregular zigzag line (the Z-line, squamocolumnar junction); at endoscopy it separates pale pink from orange-red mucosa'),
    毗鄰: e('周圍有右膈腳形成的食道裂孔括約作用與下食道括約肌；食道叢的迷走神經前、後幹在此進入腹腔', 'Surrounded by the sling of the right crus at the hiatus and the lower oesophageal sphincter; the anterior and posterior vagal trunks enter the abdomen here'),
    作用: e('Z 線上移或出現柱狀上皮（巴雷特食道）與慢性胃酸逆流有關；滑動型裂孔疝氣時此交界上移到橫膈以上', 'Upward displacement of the Z-line or columnar epithelium above it (Barrett oesophagus) is linked with chronic acid reflux; in a sliding hiatal hernia the junction lies above the diaphragm'),
  },
  'duodenum': {
    位置: e('小腸的起始段，約二十五公分，呈 C 形環繞胰頭，位於第一至第三腰椎之間；起始約二點五公分前後兩面均有腹膜包被（腹膜內位），其餘為後腹膜器官，僅前面覆有腹膜', 'First part of the small intestine, about 25 cm long, C-shaped around the head of the pancreas at the levels of L1–L3; the first 2.5 cm or so is covered by peritoneum on both front and back (intraperitoneal), while the rest is retroperitoneal with peritoneum on its front only'),
    組成: e('分上部、降部、下部（水平部）與升部四段；黏膜有環狀皺襞與絨毛，十二指腸腺（Brunner 腺）分泌鹼性黏液；膽管與胰管在降部開口', 'Four parts: superior, descending, inferior (horizontal) and ascending; the mucosa has circular folds and villi, and duodenal glands (Brunner glands) secrete alkaline mucus; the bile and pancreatic ducts open into the descending part'),
    毗鄰: e('環抱胰頭；右側鄰肝、膽囊與右腎；後方有下腔靜脈、腹主動脈與右腎血管；前方有橫結腸與其繫膜根；上腸繫膜血管跨過下部前方', 'Wraps the head of the pancreas; on the right lie the liver, gallbladder and right kidney; behind lie the inferior vena cava, abdominal aorta and right renal vessels; in front lie the transverse colon and the root of its mesocolon; the superior mesenteric vessels cross in front of the inferior part'),
    血液供應: e('上半（乳突以上）由胃十二指腸動脈的上胰十二指腸動脈供應，下半由上腸繫膜動脈的下胰十二指腸動脈供應，兩者在胰頭後方吻合', 'The upper half (above the papilla) is supplied by the superior pancreaticoduodenal arteries from the gastroduodenal artery and the lower half by the inferior pancreaticoduodenal arteries from the superior mesenteric artery; the two groups anastomose behind the pancreatic head'),
    神經支配: e('迷走神經與來自腹腔叢、上腸繫膜叢的交感纖維', 'Vagus nerve and sympathetic fibres from the celiac and superior mesenteric plexuses'),
  },
  'superior part of duodenum (duodenal cap)': {
    位置: e('自幽門起向右後上方走，約五公分，約在第一腰椎，止於十二指腸上曲', 'Runs from the pylorus backwards, upwards and to the right for about 5 cm at about L1, ending at the superior duodenal flexure'),
    組成: e('起始約二點五公分（十二指腸壺腹、十二指腸球部）前後兩面均有腹膜包被（腹膜內位），黏膜平滑、沒有環狀皺襞，鋇劑造影呈三角形的陰影；其餘部分為後腹膜，僅前面覆有腹膜', 'The first 2.5 cm or so (the duodenal cap or bulb) is covered by peritoneum on both front and back (intraperitoneal) and has a smooth mucosa without circular folds, giving a triangular shadow on a barium film; the rest is retroperitoneal, with peritoneum on its front only'),
    毗鄰: e('前方貼肝方形葉與膽囊；後方為膽總管、胃十二指腸動脈與肝門靜脈；下方為胰頭與頸；上方有網膜孔', 'In front lie the quadrate lobe of the liver and the gallbladder; behind lie the common bile duct, gastroduodenal artery and portal vein; below lie the head and neck of the pancreas; above lies the epiploic foramen'),
    血液供應: e('上十二指腸動脈、胃十二指腸動脈與上胰十二指腸動脈', 'Supraduodenal artery, gastroduodenal artery and superior pancreaticoduodenal arteries'),
    作用: e('接收胃排出的酸性食糜，是十二指腸潰瘍最常見的部位；後壁潰瘍可侵蝕胃十二指腸動脈而大量出血', 'Receives acid chyme from the stomach and is the commonest site of duodenal ulcer; a posterior ulcer can erode the gastroduodenal artery and bleed heavily'),
  },
  'descending part of duodenum': {
    位置: e('自十二指腸上曲向下，沿脊柱右側，約從第一腰椎到第三腰椎，長約八至十公分，止於十二指腸下曲', 'Runs down on the right of the vertebral column from about L1 to L3 for roughly 8–10 cm, ending at the inferior duodenal flexure'),
    組成: e('後腹膜器官；後內側壁有大十二指腸乳突，膽總管與主胰管在此開口，上方約二公分處有小乳突；黏膜有明顯環狀皺襞', 'Retroperitoneal; the major duodenal papilla on the posteromedial wall receives the common bile duct and main pancreatic duct, with the minor papilla about 2 cm above; circular folds are prominent'),
    毗鄰: e('內側緊貼胰頭；外側為肝右葉與結腸右曲；後方為右腎門與右腎血管；前方被橫結腸及其繫膜根橫過', 'Medially the head of the pancreas; laterally the right lobe of the liver and the right colic flexure; behind the right renal hilum and renal vessels; in front it is crossed by the transverse colon and the root of its mesocolon'),
    血液供應: e('上、下胰十二指腸動脈，在乳突附近為前、後兩支吻合成弓', 'Superior and inferior pancreaticoduodenal arteries, forming anterior and posterior arcades near the papilla'),
  },
  'inferior (horizontal) part of duodenum': {
    位置: e('自下曲向左橫行，約六至八公分，約平第三腰椎，由右向左越過脊柱', 'Runs horizontally to the left for about 6–8 cm at about L3, crossing the vertebral column from right to left'),
    組成: e('後腹膜器官，上緣貼胰頭下部與鉤突', 'Retroperitoneal; its upper border lies against the lower head and uncinate process of the pancreas'),
    毗鄰: e('前方有上腸繫膜動脈與靜脈及腸繫膜根越過；後方為右腰大肌、下腔靜脈與腹主動脈，並有右生殖腺血管與右輸尿管經過；上腸繫膜動脈與主動脈夾角過小時可壓迫此段，造成上腸繫膜動脈症候群', 'In front the superior mesenteric artery and vein and the root of the mesentery cross it; behind lie the right psoas, inferior vena cava and aorta, with the right gonadal vessels and right ureter passing by; if the angle between the superior mesenteric artery and the aorta is too narrow, this part can be compressed (superior mesenteric artery syndrome)'),
    血液供應: e('下胰十二指腸動脈，並有第一空腸動脈分支', 'Inferior pancreaticoduodenal artery, with branches of the first jejunal artery'),
  },
  'ascending part of duodenum': {
    位置: e('自下部末端向上，沿主動脈左緣，約二點五公分，上升到第二腰椎，止於十二指腸空腸彎曲', 'Runs up on the left side of the aorta for about 2.5 cm to the level of L2, ending at the duodenojejunal flexure'),
    組成: e('後腹膜器官；上端被十二指腸懸韌帶向上牽拉，是尋找十二指腸空腸彎曲的標誌', 'Retroperitoneal; its upper end is pulled upward by the suspensory ligament, which makes it a landmark for the duodenojejunal flexure'),
    毗鄰: e('右側為腹主動脈與腸繫膜根，後方為左腰大肌與左交感神經幹，上方為胰體下緣', 'On its right lie the abdominal aorta and the root of the mesentery, behind lie the left psoas and sympathetic trunk, and above lies the lower border of the pancreatic body'),
    血液供應: e('下胰十二指腸動脈與空腸動脈第一支', 'Inferior pancreaticoduodenal artery and the first jejunal artery'),
  },
  'duodenojejunal flexure': {
    位置: e('十二指腸升部轉向空腸的腸管轉彎處，約在第二腰椎左側、胰體下緣之下；是腸管轉彎的一段，有自己的管壁，與前後腸段相連', 'The turn of the gut tube where the ascending duodenum passes into the jejunum, at the left of L2 just below the lower border of the pancreatic body; it is a segment of gut with its own wall, continuous with the gut on either side'),
    固定方式: e('由十二指腸懸韌帶固定；腸管在此由後腹膜轉入有腸繫膜的腹膜內位', 'Held in place by the suspensory ligament of the duodenum; the gut passes here from a retroperitoneal position to an intraperitoneal one with a mesentery'),
    毗鄰: e('前方為胃後壁與橫結腸繫膜，左側為左腎與左腎血管，後方為左腰大肌與腹主動脈的左側；下腸繫膜靜脈常在其附近匯入脾靜脈', 'In front the posterior wall of the stomach and the transverse mesocolon, to the left the left kidney and renal vessels, behind the left psoas and the left side of the aorta; the inferior mesenteric vein often passes nearby to join the splenic vein'),
    血液供應: e('空腸第一動脈與下胰十二指腸動脈', 'First jejunal artery and the inferior pancreaticoduodenal artery'),
    作用: e('是十二指腸與空腸的分界，臨床上常以此為上、下消化道出血的分界點', 'The boundary between the duodenum and jejunum, and the usual dividing line between upper and lower gastrointestinal bleeding'),
  },
  'major duodenal papilla': {
    位置: e('十二指腸降部後內側壁的小圓形隆起，約在幽門下方八至十公分，約在第二腰椎高度', 'Small rounded elevation on the posteromedial wall of the descending duodenum, about 8–10 cm below the pylorus at about L2'),
    組成: e('膽總管與主胰管共同通過肝胰壺腹在此開口，上方常有一條縱行黏膜皺襞（縱皺襞）指引', 'The common bile duct and main pancreatic duct open here through the hepatopancreatic ampulla; a longitudinal mucosal fold above it usually points to it'),
    毗鄰: e('內側鄰胰頭，是前腸與中腸的分界處；小乳突位於其上方偏前', 'Medially the head of the pancreas; it marks the boundary between foregut and midgut; the minor papilla lies a little above and in front of it'),
    作用: e('把膽汁與胰液排入十二指腸；乳突或壺腹的結石、腫瘤會阻塞膽汁與胰液，造成黃疸或胰臟炎，也是內視鏡逆行胰膽管攝影的進入口', 'Delivers bile and pancreatic juice into the duodenum; a stone or tumour here blocks both and causes jaundice or pancreatitis; it is the entry point for endoscopic retrograde cholangiopancreatography'),
  },
  'minor duodenal papilla': {
    位置: e('十二指腸降部內側壁，位於大乳突上方約二公分處，稍偏前', 'On the medial wall of the descending duodenum, about 2 cm above the major papilla and slightly in front of it'),
    組成: e('副胰管的開口，較大乳突小而不明顯', 'Opening of the accessory pancreatic duct; smaller and less obvious than the major papilla'),
    作用: e('排出一部分胰液；主胰管阻塞或胰管發育變異（如胰臟分裂）時，成為胰液的備用通路', 'Drains part of the pancreatic juice; it serves as an alternative route when the main pancreatic duct is blocked or in developmental variants such as pancreas divisum'),
  },
  'hepatopancreatic ampulla (ampulla of vater)': {
    位置: e('位於十二指腸降部壁內，是膽總管與主胰管匯合形成的短小共同通道，向十二指腸腔開口於大乳突', 'Short common channel inside the wall of the descending duodenum formed by the union of the common bile duct and main pancreatic duct, opening into the lumen at the major papilla'),
    組成: e('管壁內層為黏膜，周圍有肝胰壺腹括約肌包圍；兩管匯合方式有變異，也可能各自開口', 'Lined by mucosa and surrounded by the sphincter of the ampulla; the manner of union of the two ducts varies and they may open separately'),
    毗鄰: e('在胰頭後內側與十二指腸壁之間，上游為膽總管末段與主胰管末段', 'Between the posteromedial part of the pancreatic head and the duodenal wall; upstream lie the ends of the common bile duct and main pancreatic duct'),
    血液供應: e('上、下胰十二指腸動脈的小分支', 'Small branches of the superior and inferior pancreaticoduodenal arteries'),
    作用: e('把膽汁與胰液送入十二指腸；膽結石卡在壺腹可造成梗阻性黃疸與膽結石性胰臟炎', 'Carries bile and pancreatic juice into the duodenum; a gallstone impacted in the ampulla causes obstructive jaundice and gallstone pancreatitis'),
  },
  'sphincter of ampulla (sphincter of oddi)': {
    位置: e('環繞肝胰壺腹及其上游膽總管與主胰管末段，位在十二指腸降部壁內的大乳突處', 'Surrounds the hepatopancreatic ampulla and the ends of the common bile duct and main pancreatic duct, in the wall of the descending duodenum at the major papilla'),
    組成: e('平滑肌；包括膽總管括約肌、胰管括約肌與壺腹括約肌三部分，與十二指腸的肌層有所區別', 'Smooth muscle; made up of the sphincters of the common bile duct, of the pancreatic duct and of the ampulla itself, distinct from the muscle of the duodenal wall'),
    作用: e('調節膽汁與胰液流入十二指腸，平時收縮使膽囊儲存膽汁，進食後在膽囊收縮素作用下放鬆；也防止十二指腸內容物逆流入膽管與胰管', 'Regulates the flow of bile and pancreatic juice into the duodenum; it is normally contracted, letting the gallbladder store bile, and relaxes after a meal under the action of cholecystokinin; it also stops duodenal contents from flowing back into the ducts'),
  },
  'suspensory ligament of duodenum (ligament of treitz)': {
    附著: e('上端起自右膈腳與包繞腹腔幹起始部及上腸繫膜動脈根部附近的結締組織；下端止於十二指腸空腸彎曲及十二指腸升部', 'Upper end arises from the right crus of the diaphragm and from the connective tissue around the origin of the celiac trunk and near the root of the superior mesenteric artery; lower end attaches to the duodenojejunal flexure and ascending duodenum'),
    毗鄰: e('斜向下走在胰體與脾靜脈的後方；內含平滑肌與纖維結締組織束；下端連到十二指腸空腸彎曲，位於十二指腸升部上端附近', 'Passes obliquely downward behind the pancreatic body and splenic vein; it contains smooth muscle and fibrous bands; its lower end joins the duodenojejunal flexure, near the upper end of the ascending duodenum'),
    作用: e('把十二指腸空腸彎曲向上懸吊固定，使十二指腸與空腸分界在手術與影像上可辨；是辨認十二指腸終點的標誌', 'Suspends and fixes the duodenojejunal flexure upward, making the boundary between duodenum and jejunum identifiable at surgery and on imaging; it is a landmark for the end of the duodenum'),
  },
});
// ===== C01 end =====

// ===== C02 begin: bowel (caecum, appendix), liver, biliary tree and renal hilum (card batch C02). Standard anatomy only; a field we are not sure of stays out. =====
Object.assign(CARD_EXTRAS, {
  'cecum': {
    位置: e('大腸的起始段，位於右髂窩，在迴盲瓣水平以下向下膨出成盲囊，長約六公分，上方連升結腸', 'Beginning of the large intestine, lying in the right iliac fossa as a blind pouch below the level of the ileocecal valve, about 6 cm long and continuous above with the ascending colon'),
    組成: e('寬而短的囊袋，三條結腸帶在其後內側壁匯集到闌尾根部；通常四面被腹膜包被而沒有繫膜，故活動度較大，也可能有一小段腹膜後固定的變異', 'A wide, short pouch; the three taeniae coli converge on the base of the appendix on its posteromedial wall; it is usually covered by peritoneum on all sides without a mesentery and is therefore fairly mobile, although some are partly fixed to the posterior wall'),
    毗鄰: e('前方貼前腹壁（或被大網膜覆蓋），後方為髂肌、腰大肌與外股皮神經，後方常有盲腸後隱窩；內側有迴腸末段進入', 'In front lies the anterior abdominal wall (or the greater omentum); behind lie iliacus, psoas major and the lateral femoral cutaneous nerve, often with a retrocecal recess; the terminal ileum enters medially'),
    血液供應: e('迴結腸動脈的前、後盲腸動脈；靜脈經迴結腸靜脈回流至上腸繫膜靜脈', 'Anterior and posterior caecal arteries from the ileocolic artery; venous blood drains through the ileocolic vein to the superior mesenteric vein'),
    神經支配: e('來自腹腔叢與上腸繫膜叢的交感纖維，以及迷走神經的副交感纖維', 'Sympathetic fibres from the celiac and superior mesenteric plexuses and parasympathetic fibres from the vagus nerve'),
    作用: e('接收迴腸排入的內容物，吸收水分與電解質並開始形成糞便', 'Receives the contents of the ileum, absorbs water and electrolytes and begins to form faeces'),
  },
  'ileocecal valve': {
    位置: e('位於迴腸末段與盲腸交界處，在盲腸內側壁的後內側，約在右髂窩', 'At the junction of the terminal ileum and the caecum, on the posteromedial wall of the caecum in the right iliac fossa'),
    組成: e('迴腸末段突入盲腸腔所形成的上、下兩片唇狀黏膜皺襞，兩唇向兩端延伸成迴盲瓣繫帶；表面覆有迴腸的環肌與黏膜', 'Formed by the terminal ileum projecting into the caecal lumen as an upper and a lower lip of mucosal fold, which continue at the ends as the frenula; covered by ileal circular muscle and mucosa'),
    毗鄰: e('在下方鄰接闌尾開口，在上方連接升結腸起始處', 'The opening of the appendix lies just below it, and the start of the ascending colon lies above'),
    血液供應: e('迴結腸動脈的分支', 'Branches of the ileocolic artery'),
    作用: e('控制迴腸內容物間歇排入盲腸，並在盲腸充盈時被擠壓閉合，防止大腸內容物逆流回小腸', 'Controls the intermittent passage of ileal contents into the caecum and is pressed shut as the caecum fills, preventing backflow from the large intestine into the small intestine'),
  },
  'ileocecal junction': {
    位置: e('小腸與大腸相接的部位，在右髂窩，包括迴腸末段、迴盲瓣、盲腸起始部與闌尾根部', 'Where the small intestine meets the large intestine in the right iliac fossa, including the terminal ileum, ileocecal valve, upper caecum and the base of the appendix'),
    組成: e('迴腸末段由內側進入盲腸與升結腸交界處；腸壁上有迴盲瓣，周圍有迴腸上、下隱窩與盲腸後隱窩等腹膜小凹', 'The terminal ileum enters at the medial side of the junction of caecum and ascending colon; the valve lies in the wall, and peritoneal recesses (superior and inferior ileocecal and retrocecal) surround it'),
    血液供應: e('迴結腸動脈（上腸繫膜動脈的分支），含迴腸支、盲腸前後支與闌尾動脈', 'Ileocolic artery (a branch of the superior mesenteric artery), giving ileal, anterior and posterior caecal branches and the appendicular artery'),
    神經支配: e('腹腔叢、上腸繫膜叢的交感纖維與迷走神經的副交感纖維', 'Sympathetic fibres from the celiac and superior mesenteric plexuses and vagal parasympathetic fibres'),
    作用: e('是小腸排入大腸的通道；克隆氏症與腸結核常侵犯此處，闌尾炎的疼痛與壓痛也常在附近', 'The passage from small to large intestine; Crohn disease and intestinal tuberculosis often involve it, and the pain and tenderness of appendicitis are often found near it'),
  },
  'appendix': {
    位置: e('從盲腸後內側壁的下端伸出的細長盲管，長度平均約八公分；根部位置恆定，體表約在髂前上棘與臍連線的外三分之一處（麥氏點的近似位置），尖端位置變化大，常見於盲腸後方或骨盆內', 'Narrow blind tube arising from the lower posteromedial wall of the caecum, about 8 cm long on average; its base is constant and projects on the surface at about the outer third of the line from the anterior superior iliac spine to the umbilicus (approximately McBurney point), while the tip varies, commonly lying behind the caecum or in the pelvis'),
    組成: e('壁含大量淋巴組織，腔窄；以闌尾繫膜懸吊於迴腸末段的腸繫膜下方，故為腹膜內位器官，三條結腸帶在其根部匯合', 'The wall is rich in lymphoid tissue and the lumen is narrow; it hangs from the mesentery of the terminal ileum by the mesoappendix, so it is intraperitoneal, and the three taeniae coli meet at its base'),
    毗鄰: e('尖端依位置可貼盲腸後壁、髂肌、骨盆緣、膀胱或右側卵巢與輸卵管', 'Depending on its position the tip can lie against the back of the caecum, iliacus, the pelvic brim, the bladder or the right ovary and uterine tube'),
    血液供應: e('闌尾動脈，來自迴結腸動脈，在迴腸末段後方進入闌尾繫膜；它是終末動脈，血流受阻易造成壞死穿孔', 'Appendicular artery from the ileocolic artery, passing behind the terminal ileum into the mesoappendix; it is an end artery, so obstruction readily leads to gangrene and perforation'),
    神經支配: e('腹腔叢與上腸繫膜叢的交感纖維（痛覺傳入約第十胸椎節段，早期痛在臍周）與迷走神經的副交感纖維', 'Sympathetic fibres from the celiac and superior mesenteric plexuses (pain afferents enter at about T10, so early pain is felt around the umbilicus) and vagal parasympathetic fibres'),
    作用: e('富含淋巴組織，屬腸道免疫的一部分；發炎波及壁腹膜時，疼痛會轉移到右下腹', 'Rich in lymphoid tissue and part of gut immunity; when inflammation (appendicitis) reaches the parietal peritoneum the pain shifts to the right lower abdomen'),
  },
  'mesoappendix': {
    附著: e('三角形腹膜皺襞，基部連於迴腸末段腸繫膜後葉，游離緣包著闌尾', 'A triangular peritoneal fold whose base is attached to the posterior layer of the mesentery of the terminal ileum and whose free edge encloses the appendix'),
    毗鄰: e('位於迴腸末段後方，闌尾動脈與靜脈在其游離緣附近行走，並含有淋巴管與神經', 'Lies behind the terminal ileum; the appendicular artery and vein run in or near its free border together with lymphatics and nerves'),
    作用: e('懸吊闌尾並承載其血管與神經；手術切除闌尾時需先結紮闌尾動脈', 'Suspends the appendix and carries its vessels and nerves; at appendicectomy the appendicular artery has to be ligated in it'),
  },
  'liver': {
    位置: e('腹腔右上部最大的實質器官，大部分在右季肋區並延伸到上腹部，上面貼橫膈，被下位肋骨保護；上界約在右第五肋間隙', 'Largest solid organ of the abdomen, lying mainly in the right hypochondrium and extending into the epigastrium under the diaphragm and protected by the lower ribs; its upper limit reaches about the right fifth intercostal space'),
    組成: e('分為右葉、左葉、方形葉與尾葉，並以鐮狀韌帶將前方的左、右葉分開；表面有橫膈面與臟面，臟面有肝門；表面被腹膜覆蓋，只有裸區例外；外有纖維性的格利森囊', 'Divided into right, left, quadrate and caudate lobes, with the falciform ligament separating the right and left lobes in front; it has diaphragmatic and visceral surfaces, the latter with the porta hepatis; it is covered with peritoneum except at the bare area, and has a fibrous capsule (Glisson capsule)'),
    毗鄰: e('上方為橫膈，隔著橫膈鄰右肺、胸膜與心臟；臟面鄰接胃、十二指腸、結腸右曲、右腎與腎上腺及膽囊；後方有下腔靜脈與食道', 'Above lies the diaphragm, and across it the right lung, pleura and heart; the visceral surface touches the stomach, duodenum, right colic flexure, right kidney and suprarenal gland and the gallbladder; behind lie the inferior vena cava and oesophagus'),
    血液供應: e('雙重供血：肝固有動脈（來自腹腔幹，約佔兩成至三成）帶來含氧血，門靜脈（約佔七成至八成）帶來來自腸道的血；靜脈經肝右、中、左靜脈注入下腔靜脈', 'A dual supply: the proper hepatic artery (from the celiac trunk, roughly a quarter) brings oxygenated blood and the portal vein (roughly three quarters) brings blood from the gut; venous blood leaves through the right, middle and left hepatic veins into the inferior vena cava'),
    神經支配: e('主要為腹腔叢（交感）與迷走神經（副交感）的纖維，隨肝動脈與門靜脈進入肝門；包膜的痛覺可由右膈神經傳導', 'Fibres mainly from the celiac plexus (sympathetic) and the vagus nerve (parasympathetic), entering at the porta hepatis along the hepatic artery and portal vein; pain from the capsule can be carried by the right phrenic nerve'),
    作用: e('代謝營養物質、合成血漿蛋白與凝血因子、解毒、製造膽汁、儲存肝醣與維生素，並在胎兒期造血', 'Metabolises nutrients, makes plasma proteins and clotting factors, detoxifies, produces bile, stores glycogen and vitamins and is haemopoietic in the fetus'),
  },
  'right lobe of liver': {
    位置: e('肝最大的一葉，在右季肋區，位於鐮狀韌帶右側，約佔肝的三分之二', 'The largest lobe of the liver, in the right hypochondrium to the right of the falciform ligament, making up about two thirds of the organ'),
    組成: e('臟面以膽囊窩與下腔靜脈溝為界；功能性右半肝為第五至第八段，形態上的右葉不包括方形葉（第四段）與尾葉（第一段）', 'On the visceral surface it is bounded by the gallbladder fossa and the groove for the inferior vena cava; the functional right hemiliver is segments V to VIII, and the morphological right lobe does not include the quadrate lobe (segment IV) or the caudate lobe (segment I)'),
    毗鄰: e('臟面接觸右腎、右腎上腺、結腸右曲與十二指腸；上方貼橫膈', 'Its visceral surface touches the right kidney, right suprarenal gland, right colic flexure and duodenum; above lies the diaphragm'),
    血液供應: e('肝右動脈與門靜脈右支；肝右靜脈引流至下腔靜脈', 'Right hepatic artery and right branch of the portal vein; the right hepatic vein drains to the inferior vena cava'),
    神經支配: e('腹腔叢與迷走神經的纖維', 'Fibres from the celiac plexus and the vagus nerve'),
    作用: e('構成肝大部分的功能組織；右肝切除時沿肝中靜脈所在平面切開', 'Provides most of the functional liver tissue; a right hepatectomy divides the liver along the plane of the middle hepatic vein'),
  },
  'left lobe of liver': {
    位置: e('位於鐮狀韌帶左側，較右葉小而扁，向左延伸到上腹部，前面可達劍突下方', 'Lies to the left of the falciform ligament, smaller and flatter than the right lobe, extending to the left across the epigastrium below the xiphoid process'),
    組成: e('臟面有胃壓跡與食道溝，左三角韌帶將其外側部固定到橫膈；依功能分區，在鐮狀韌帶左側為第二、三段，方形葉為第四段', 'Its visceral surface bears the gastric impression and oesophageal groove, and the left triangular ligament fixes its tip to the diaphragm; functionally, segments II and III lie left of the falciform ligament and the quadrate lobe corresponds to segment IV'),
    毗鄰: e('上方為橫膈與心臟，下方為胃前壁與小網膜；有時延伸到脾旁', 'Above lie the diaphragm and heart, below the front of the stomach and the lesser omentum; it may reach as far as the spleen'),
    血液供應: e('肝左動脈與門靜脈左支；肝左靜脈引流至下腔靜脈', 'Left hepatic artery and left branch of the portal vein; the left hepatic vein drains to the inferior vena cava'),
    神經支配: e('腹腔叢與迷走神經的纖維', 'Fibres from the celiac plexus and the vagus nerve'),
    作用: e('構成肝的左側部分，可獨立做左側肝切除；功能上的左半肝為第二至第四段，解剖上的左葉不含方形葉', 'Forms the left part of the liver and can be resected separately; the functional left hemiliver is segments II to IV, whereas the anatomical left lobe does not include the quadrate lobe'),
  },
  'quadrate lobe of liver': {
    位置: e('位於肝臟面的前方、膽囊與肝圓韌帶之間，前緣是肝下緣', 'On the front of the visceral surface between the gallbladder and the round ligament of the liver, with its front edge on the inferior border'),
    組成: e('形似長方形的小葉，後方以肝門為界；在功能分區屬第四段，右為膽囊窩，左為肝圓韌帶裂', 'A small oblong lobe bounded behind by the porta hepatis; functionally it is segment IV, with the gallbladder fossa on its right and the fissure for the round ligament on its left'),
    毗鄰: e('下方接觸幽門與十二指腸上部', 'Below it lie the pylorus and the first part of the duodenum'),
    血液供應: e('肝左動脈（或其中間支）與門靜脈左支', 'Left hepatic artery (or its middle branch) and the left branch of the portal vein'),
    神經支配: e('腹腔叢與迷走神經的纖維', 'Fibres from the celiac plexus and the vagus nerve'),
    作用: e('膽汁引流入左肝管；是肝臟面上認定肝門前緣的標誌', 'Its bile drains to the left hepatic duct; it marks the front border of the porta hepatis on the visceral surface'),
  },
  'caudate lobe of liver': {
    位置: e('位於肝臟面的後上方，在下腔靜脈與靜脈韌帶裂之間，肝門的後方', 'On the back of the visceral surface between the inferior vena cava and the fissure for the ligamentum venosum, behind the porta hepatis'),
    組成: e('乳突突起向左下方突入小網膜，尾狀突在下腔靜脈與肝門之間連接右葉；在功能分區為第一段，血管與膽管分別來自左右兩側', 'Its papillary process projects to the left and downward into the lesser omentum, and the caudate process links it to the right lobe between the inferior vena cava and the porta hepatis; functionally it is segment I, receiving vessels and bile ducts from both sides'),
    毗鄰: e('前方為肝門，後方鄰下腔靜脈與右膈腳，左側貼小網膜上部（網膜囊上隱窩）', 'In front lies the porta hepatis, behind it the inferior vena cava and the right crus, and on its left it touches the upper lesser omentum (superior recess of the omental bursa)'),
    血液供應: e('肝左、右動脈與門靜脈左、右支雙側供應；肝短靜脈直接注入下腔靜脈', 'Supplied from both sides by the left and right hepatic arteries and portal branches; short hepatic veins drain directly into the inferior vena cava'),
    神經支配: e('腹腔叢與迷走神經的纖維', 'Fibres from the celiac plexus and the vagus nerve'),
    作用: e('獨立的引流（直接進下腔靜脈）使它在布加氏症候群中常代償性肥大', 'Its separate venous drainage straight into the inferior vena cava often makes it enlarge in compensation in Budd-Chiari syndrome'),
  },
  'diaphragmatic surface of liver': {
    位置: e('肝的上面與前面及後面一部分，平滑呈圓頂狀，緊貼橫膈', 'The smooth dome-shaped upper surface of the liver with parts of its front and back, applied to the diaphragm'),
    表面特徵: e('此面大部分有腹膜覆蓋，鐮狀韌帶與冠狀韌帶附著於此面，鐮狀韌帶的附著線把肝分為左右部；後上方的裸區沒有腹膜覆蓋，直接貼橫膈', 'Most of this surface is covered by peritoneum; the falciform and coronary ligaments attach to it, the line of the falciform ligament dividing the liver into right and left parts; the bare area behind and above lacks peritoneum and lies directly against the diaphragm'),
    毗鄰: e('隔著橫膈，右側貼右肺與胸膜，左側貼心臟；前面貼前腹壁與肋弓', 'Across the diaphragm lie the right lung and pleura on the right and the heart on the left; in front lie the anterior abdominal wall and costal margin'),
    作用: e('右膈下間隙的膿瘍會貼附在此面；刺激橫膈時疼痛可牽涉到右肩', 'Subphrenic abscesses collect against it; irritation of the diaphragm can refer pain to the right shoulder'),
  },
  'visceral surface of liver': {
    位置: e('肝的下面與後下面，朝向下方與後方，與腹腔臟器相接', 'The inferior and posteroinferior surface of the liver, facing downward and backward towards the abdominal organs'),
    表面特徵: e('表面有 H 形的溝：右縱溝（膽囊窩與下腔靜脈溝）、左縱溝（肝圓韌帶裂與靜脈韌帶裂）和橫溝（肝門）；劃出右葉、左葉、方形葉與尾葉', 'Marked by an H-shaped set of grooves: the right sagittal groove (gallbladder fossa and groove for the inferior vena cava), the left sagittal groove (fissures for the round ligament and ligamentum venosum) and the transverse groove (porta hepatis); these delimit the right, left, quadrate and caudate lobes'),
    毗鄰: e('留有胃壓跡、十二指腸壓跡、結腸壓跡、腎壓跡與腎上腺壓跡，分別與相應器官相接', 'Bears gastric, duodenal, colic, renal and suprarenal impressions where it touches the respective organs'),
    作用: e('肝門與周圍的器官壓跡是辨認臟面結構的標誌', 'The porta hepatis and the organ impressions are the landmarks for identifying structures on the visceral surface'),
  },
  'porta hepatis': {
    位置: e('肝臟面橫行的深溝，位於方形葉與尾葉之間，是血管、膽管進出肝的門戶', 'Deep transverse fissure on the visceral surface between the quadrate and caudate lobes, the gateway for vessels and ducts entering and leaving the liver'),
    組成: e('通過的內容物自後向前大致為門靜脈（最後）、肝固有動脈（居中偏前）與肝管（最前）；另有淋巴管與肝神經叢；它們被小網膜游離緣的肝十二指腸韌帶包著', 'Contents from back to front are, roughly, the portal vein (posterior), the hepatic artery (intermediate) and the hepatic ducts (anterior), with lymphatics and the hepatic nerve plexus, all enclosed in the hepatoduodenal ligament forming the free edge of the lesser omentum'),
    毗鄰: e('前為方形葉，後為尾葉；下方連接小網膜（肝十二指腸韌帶），其後為網膜孔', 'The quadrate lobe lies in front and the caudate lobe behind; below it continues the lesser omentum (hepatoduodenal ligament), behind which lies the epiploic foramen'),
    血液供應: e('門靜脈與肝固有動脈分成左、右支後在此進入肝實質', 'The portal vein and proper hepatic artery divide into left and right branches here and enter the parenchyma'),
    作用: e('肝十二指腸韌帶游離緣內的血管可被壓住（普林格爾手法）以暫時阻斷肝的血流，用於控制肝外傷出血', 'The vessels in the free edge of the hepatoduodenal ligament can be compressed (Pringle manoeuvre) to stop hepatic inflow temporarily and control bleeding in liver trauma'),
  },
  'bare area of liver': {
    位置: e('位於肝橫膈面的後上方，介於冠狀韌帶上、下兩層之間的三角形區域', 'Triangular area on the back of the diaphragmatic surface enclosed between the upper and lower layers of the coronary ligament'),
    組成: e('沒有腹膜覆蓋，肝表面直接與橫膈接觸，以疏鬆結締組織連在一起；下腔靜脈溝位於其左緣，右腎上腺壓跡在其下方', 'Not covered by peritoneum; the liver surface lies directly against the diaphragm, joined by loose connective tissue; the groove for the inferior vena cava lies at its left edge and the impression for the right suprarenal gland lies below it'),
    毗鄰: e('後方為橫膈與右腎上腺；肝短靜脈與下腔靜脈在此附近', 'Behind it lie the diaphragm and the right suprarenal gland; the short hepatic veins and inferior vena cava are near'),
    作用: e('是肝直接連於橫膈的部位，也是肝與橫膈下間隙間感染可相互蔓延的通道；是肝在體腔內的一處固定', 'The area where the liver is attached directly to the diaphragm, which can allow infection to spread between the liver and the subphrenic regions; it is one of the fixations of the liver'),
  },
  'round ligament of liver': {
    附著: e('是胎兒期臍靜脈閉鎖後的殘餘，自臍向上行於鐮狀韌帶的游離下緣，抵達肝的臟面，嵌入肝圓韌帶裂，並連接門靜脈左支', 'The remnant of the fetal umbilical vein, running from the umbilicus up in the free lower edge of the falciform ligament to the visceral surface of the liver, where it lies in the fissure for the round ligament and joins the left branch of the portal vein'),
    毗鄰: e('位於方形葉與肝左葉之間；旁有臍旁靜脈與肝門靜脈系統相通', 'Lies between the quadrate lobe and the left lobe; small paraumbilical veins beside it connect with the portal system'),
    作用: e('門脈高壓時，臍旁靜脈擴張，形成臍周的「海蛇頭」側枝循環', 'In portal hypertension the paraumbilical veins dilate to give the caput medusae, a collateral pathway around the umbilicus'),
  },
  'coronary ligament of liver': {
    附著: e('由腹膜自橫膈折返到肝後上方形成的上、下兩層，上層接肝橫膈面，下層接肝右葉後下面，兩層之間為肝裸區；兩側各接成左、右三角韌帶', 'Peritoneal folds reflected from the diaphragm to the back of the liver as an upper and a lower layer, the upper meeting the diaphragmatic surface and the lower the posteroinferior surface of the right lobe, enclosing the bare area between; at each side they meet as the left and right triangular ligaments'),
    毗鄰: e('兩層之間夾著肝裸區；下層接近右腎與右腎上腺，中央附近有下腔靜脈', 'The bare area lies between its layers; the lower layer lies near the right kidney and suprarenal gland, with the inferior vena cava near the middle'),
    作用: e('把肝固定在橫膈下；兩層之間是肝與橫膈直接相連而無腹膜的部位', 'Fixes the liver to the underside of the diaphragm; between the layers the liver is directly connected to the diaphragm without peritoneum'),
  },
  'couinaud segments of liver': {
    位置: e('依血管與膽管分布將肝分成八個功能性肝段，各段有各自的門靜脈分支、肝動脈與膽管（門脈三體），靜脈則在段間匯集', 'The liver divided into eight functional segments according to its vessels and ducts, each with its own portal vein branch, hepatic artery and bile duct (portal triad), while the hepatic veins run between segments'),
    組成: e('第一段為尾葉；第二、三段在鐮狀韌帶左側（左外側部），第四段為左內側部（含方形葉）；第五至八段屬右半肝，右前部為第五、八段，右後部為第六、七段；各段以肝右、中、左靜脈與經過門靜脈分支的橫平面為界', 'Segment I is the caudate lobe; segments II and III lie left of the falciform ligament (left lateral part) and segment IV is the left medial part (including the quadrate lobe); segments V to VIII form the right hemiliver, with V and VIII anterior and VI and VII posterior; boundaries are the planes of the right, middle and left hepatic veins and a transverse plane through the portal branches'),
    血液供應: e('各段由對應的門靜脈與肝動脈分支供應；肝右、中、左靜脈走在段間平面上，匯入下腔靜脈', 'Each segment is supplied by its own portal vein and hepatic artery branches; the right, middle and left hepatic veins run between segments into the inferior vena cava'),
    作用: e('是肝手術與影像診斷定位的依據，可依段切除病灶而保留其餘肝組織', 'The basis for locating lesions on imaging and for liver surgery, allowing a segment to be resected while the rest of the liver is preserved'),
  },
  'portal triad': {
    位置: e('在肝十二指腸韌帶內向上走向肝門的三種管道，在肝內亦伴行在每一肝小葉的周邊（門管區）', 'Three channels running together in the hepatoduodenal ligament towards the porta hepatis, and inside the liver accompanying each other at the corner of the lobules (portal tracts)'),
    組成: e('膽總管（或肝管）、肝固有動脈與門靜脈；在韌帶內膽管位於右前方，動脈位於左前方，門靜脈居於兩者後方', 'The bile duct (or hepatic ducts), the proper hepatic artery and the portal vein; in the ligament the duct lies to the right front, the artery to the left front and the portal vein behind both'),
    毗鄰: e('韌帶的游離緣之後是網膜孔，其後有下腔靜脈', 'Behind the free edge of the ligament lies the epiploic foramen and behind that the inferior vena cava'),
    血液供應: e('肝動脈提供含氧血，門靜脈提供來自消化道的血；兩者在肝竇匯合後經中央靜脈出肝', 'The hepatic artery brings oxygenated blood and the portal vein brings blood from the gut; they mix in the sinusoids and leave through the central veins'),
    作用: e('輸送血液與膽汁進出肝；用手指壓住此處可暫時阻斷肝的血流入量', 'Carries blood and bile to and from the liver; compressing it with the fingers can temporarily stop blood flowing into the liver'),
  },
  'gallbladder': {
    位置: e('梨形的囊袋，位於肝臟面右縱溝前部的膽囊窩，其底部常在右側肋弓與腹直肌外緣的交點（第九肋軟骨）露出肝下緣', 'Pear-shaped sac lying in the gallbladder fossa at the front of the right sagittal groove on the visceral surface of the liver, with its fundus often projecting beyond the inferior border at the junction of the right costal margin and the lateral border of rectus abdominis (ninth costal cartilage)'),
    組成: e('分為底、體、頸三部分，頸部續接膽囊管；容積約三十至五十毫升；黏膜在頸部呈螺旋瓣；下面被腹膜覆蓋，上面直接貼肝', 'Divided into fundus, body and neck, with the neck continuing into the cystic duct; capacity about 30 to 50 mL; the mucosa forms a spiral fold in the neck; the lower surface is covered by peritoneum while the upper surface is attached directly to the liver'),
    毗鄰: e('下方與十二指腸上部及結腸右曲相鄰，後內側為十二指腸上部，前方為肝下緣與腹前壁；頸部靠近肝門右端', 'Below it lie the right colic flexure and, posteromedially, the first part of the duodenum; in front are the inferior liver border and the anterior abdominal wall; its neck lies near the right end of the porta hepatis'),
    血液供應: e('膽囊動脈，通常來自肝右動脈，經膽囊三角至膽囊頸；靜脈經膽囊靜脈入門靜脈右支，或直接入肝', 'Cystic artery, usually from the right hepatic artery, reaching the neck through the cystohepatic triangle; veins drain through the cystic vein to the right branch of the portal vein or directly into the liver'),
    神經支配: e('腹腔叢的交感纖維、迷走神經的副交感纖維，以及右膈神經的感覺纖維（膈下腹膜受刺激時，疼痛牽涉右肩）', 'Sympathetic fibres from the celiac plexus, parasympathetic fibres from the vagus nerve and sensory fibres of the right phrenic nerve (irritation of the peritoneum near the diaphragm refers pain to the right shoulder)'),
    作用: e('濃縮並儲存肝分泌的膽汁；進食後在膽囊收縮素作用下收縮，把膽汁經膽囊管與膽總管排入十二指腸', 'Concentrates and stores the bile made by the liver; after a meal it contracts under cholecystokinin and drives bile through the cystic and common bile ducts into the duodenum'),
  },
  'fundus of gallbladder': {
    位置: e('膽囊最前下方的圓鈍端，常超出肝下緣，與右第九肋軟骨處的腹前壁接觸', 'The rounded blind end of the gallbladder, often projecting beyond the inferior border of the liver to touch the anterior abdominal wall at the ninth costal cartilage'),
    組成: e('壁含肌纖維，下面被腹膜完全覆蓋', 'The wall contains muscle fibres and the lower surface is completely covered by peritoneum'),
    毗鄰: e('下方與橫結腸及十二指腸相接', 'Below it lie the transverse colon and duodenum'),
    血液供應: e('膽囊動脈的分支', 'Branches of the cystic artery'),
    作用: e('壁含較多肌纖維；發炎時在體表此點（墨菲點）按壓會引起吸氣中斷', 'The wall contains more muscle fibres; when inflamed, pressure over its surface point (Murphy point) halts inspiration'),
  },
  'body of gallbladder': {
    位置: e('膽囊的主要部分，貼在肝臟面的膽囊窩，介於底與頸之間', 'The main part of the gallbladder, lying in the gallbladder fossa of the liver between fundus and neck'),
    組成: e('上面直接貼肝（以疏鬆結締組織連接），下面被腹膜覆蓋', 'Its upper surface is attached directly to the liver by loose connective tissue and its lower surface is covered by peritoneum'),
    毗鄰: e('後內側為十二指腸上部，下方為橫結腸', 'Posteromedially lie the first part of the duodenum, and below it the transverse colon'),
    血液供應: e('膽囊動脈的淺支與深支', 'The superficial and deep branches of the cystic artery'),
    作用: e('是儲存膽汁的主要部位', 'The main store for bile'),
  },
  'neck of gallbladder': {
    位置: e('膽囊最細的一端，向後上方朝向肝門，並彎曲連到膽囊管', 'The narrow end of the gallbladder, directed backward and upward towards the porta hepatis and curving into the cystic duct'),
    組成: e('黏膜在此與膽囊管形成螺旋瓣；壁上常有一個小膨出（哈特曼囊），是膽結石容易嵌住的地方', 'The mucosa forms a spiral fold continuous with that of the cystic duct; the wall often has a small pouch (Hartmann pouch) where a gallstone tends to lodge'),
    毗鄰: e('鄰近肝門右端與膽囊三角，膽囊動脈常在此處接近膽囊頸', 'Lies near the right end of the porta hepatis and the cystohepatic triangle, where the cystic artery commonly reaches it'),
    血液供應: e('膽囊動脈（通常來自肝右動脈）', 'Cystic artery (usually from the right hepatic artery)'),
    作用: e('膽結石嵌頓在頸部或膽囊管會引起膽絞痛與膽囊炎', 'A gallstone impacted in the neck or cystic duct causes biliary colic and cholecystitis'),
  },
  'cystic duct': {
    位置: e('連接膽囊頸與總肝管的短管，長約三到四公分，向下後方走，在肝十二指腸韌帶內與總肝管匯合成膽總管', 'Short duct, about 3 to 4 cm long, joining the neck of the gallbladder to the common hepatic duct, running down and back in the hepatoduodenal ligament to form the common bile duct'),
    組成: e('黏膜形成螺旋瓣（海斯特瓣），使管腔保持開放並調節膽汁進出；與總肝管的匯合方式變異多', 'The mucosa forms a spiral fold (valve of Heister) that keeps the lumen open and regulates the flow of bile; the way it joins the common hepatic duct varies a good deal'),
    毗鄰: e('膽囊三角的外下側邊界；膽囊動脈通常在其上方經過', 'Forms the inferolateral boundary of the cystohepatic triangle; the cystic artery usually passes above it'),
    血液供應: e('膽囊動脈的分支', 'Branches of the cystic artery'),
    作用: e('膽汁在肝與膽囊之間雙向流動的通道；膽囊切除時必須在確認膽囊三角後才結紮切斷，避免傷及總肝管', 'Allows bile to flow both ways between the liver and the gallbladder; at cholecystectomy it is clipped and divided only after the cystohepatic triangle has been identified, to avoid injuring the common hepatic duct'),
  },
  'right hepatic duct': {
    位置: e('收集右半肝的膽汁，由右前與右後段膽管匯成，在肝門處出肝', 'Collects bile from the right hemiliver, formed by the right anterior and posterior sectoral ducts, and leaves the liver at the porta hepatis'),
    組成: e('短管，走向內下方，與左肝管匯成總肝管', 'A short duct running medially and downward to join the left hepatic duct and form the common hepatic duct'),
    毗鄰: e('位於肝門前方，在肝右動脈與門靜脈右支之前', 'Lies in the front of the porta hepatis, in front of the right hepatic artery and the right branch of the portal vein'),
    血液供應: e('肝右動脈的分支', 'Branches of the right hepatic artery'),
    作用: e('輸送右半肝膽汁', 'Carries bile from the right hemiliver'),
  },
  'left hepatic duct': {
    位置: e('收集左半肝（包括尾葉大部分）的膽汁，在肝門左端出肝', 'Collects bile from the left hemiliver (and most of the caudate lobe) and leaves the liver at the left end of the porta hepatis'),
    組成: e('比右肝管長而細，橫向走在肝門，與右肝管匯成總肝管', 'Longer and narrower than the right duct, running across the porta hepatis to join the right duct and form the common hepatic duct'),
    毗鄰: e('位於肝門前方，在門靜脈左支與肝左動脈之前', 'Lies in the front of the porta hepatis, in front of the left branch of the portal vein and the left hepatic artery'),
    血液供應: e('肝左動脈的分支', 'Branches of the left hepatic artery'),
    作用: e('輸送左半肝膽汁', 'Carries bile from the left hemiliver'),
  },
  'common hepatic duct': {
    位置: e('由左、右肝管在肝門附近匯合而成，向下走在肝十二指腸韌帶內，長約三公分，在膽囊管匯入處續為膽總管', 'Formed by the union of the left and right hepatic ducts near the porta hepatis, running down in the hepatoduodenal ligament for about 3 cm and continuing as the common bile duct where the cystic duct joins'),
    組成: e('管壁為單層柱狀上皮與纖維肌層', 'The wall has a simple columnar lining and a fibromuscular layer'),
    毗鄰: e('位於肝固有動脈的右側與門靜脈的前方', 'Lies to the right of the proper hepatic artery and in front of the portal vein'),
    血液供應: e('肝右動脈與膽囊動脈的分支', 'Branches of the right hepatic and cystic arteries'),
    作用: e('輸送肝的膽汁；阻塞時出現黃疸（肝外膽道阻塞），也是膽囊三角的內側邊界', 'Carries bile from the liver; blockage causes jaundice (extrahepatic obstruction); it also forms the medial boundary of the cystohepatic triangle'),
  },
  "calot's triangle (cystohepatic triangle)": {
    位置: e('位於肝門右側下方、膽囊頸附近的三角形間隙，在肝十二指腸韌帶右緣', 'Triangular space just below the right side of the porta hepatis near the neck of the gallbladder, at the right edge of the hepatoduodenal ligament'),
    邊界: e('多數教科書的定義：內側為總肝管，外下側為膽囊管，上方為肝臟下面；卡洛原始描述的上界為膽囊動脈；外科常用的「肝膽囊三角」以肝右葉下緣為上界，範圍較大', 'In most textbooks the medial side is the common hepatic duct, the inferolateral side the cystic duct and the top the inferior surface of the liver; Calot\'s original description took the cystic artery as the upper boundary; the surgical hepatocystic triangle uses the lower edge of the right lobe as its upper boundary and is larger'),
    內容物: e('膽囊動脈（通常來自肝右動脈）、肝右動脈的一段、膽囊淋巴結（Lund 淋巴結，位於膽囊頸旁）與脂肪結締組織', 'The cystic artery (usually from the right hepatic artery), a part of the right hepatic artery, the cystic lymph node (Lund node, beside the neck of the gallbladder) and fatty connective tissue'),
    臨床意義: e('膽囊切除時要在此區辨清膽囊動脈與膽囊管再結紮，以避免誤傷肝右動脈、總肝管；動脈與膽管的變異很多', 'At cholecystectomy the cystic artery and duct are clearly identified in this area before they are ligated to avoid injury to the right hepatic artery and common hepatic duct; variations of the arteries and ducts are common'),
  },
  'cystic artery': {
    來源: e('通常為肝右動脈的分支，在膽囊三角內發出；有變異，可來自肝左動脈、肝固有動脈、腹腔幹或胃十二指腸動脈', 'Usually a branch of the right hepatic artery arising in the cystohepatic triangle; variants may come from the left hepatic, proper hepatic, celiac or gastroduodenal arteries'),
    走向: e('經膽囊三角走向膽囊頸，分為淺支與深支，分別走在膽囊的游離面與肝側面', 'Runs through the cystohepatic triangle to the neck of the gallbladder and divides into superficial and deep branches along its free and hepatic surfaces'),
    供應範圍: e('膽囊與膽囊管', 'The gallbladder and cystic duct'),
  },
  'cystic vein': {
    走向: e('由膽囊靜脈叢匯成，經膽囊頸與膽囊管向肝門走，匯入門靜脈右支；也有小靜脈直接經膽囊窩進入肝', 'Formed from the venous plexus of the gallbladder, running towards the porta hepatis along the neck and cystic duct to join the right branch of the portal vein; small veins also pass directly through the gallbladder fossa into the liver'),
    引流範圍: e('膽囊與膽囊管', 'The gallbladder and cystic duct'),
  },
  'hilum of kidney': {
    位置: e('腎內側緣中段的縱向裂隙，左腎門約平第一腰椎，右腎門略低，向前內方開口，通向腎竇', 'Vertical cleft on the middle of the medial border of the kidney, the left hilum at about L1 and the right slightly lower, opening forward and medially into the renal sinus'),
    內容物: e('由前向後依次為腎靜脈、腎動脈（及其分支）與腎盂（接輸尿管）；此外有腎神經叢纖維、淋巴管與少量脂肪', 'From front to back the renal vein, the renal artery (and its branches) and the renal pelvis (continuing into the ureter); in addition renal plexus nerves, lymphatics and some fat'),
    毗鄰: e('右側靠近十二指腸降部，左側靠近胰體尾與脾血管；後方為腰大肌，並有腎上腺鄰近上極', 'On the right it lies near the descending duodenum, on the left near the body and tail of the pancreas and the splenic vessels; behind lies psoas major and the suprarenal gland lies near the upper pole'),
    血液供應: e('腎動脈（腹主動脈的分支），在腎門附近分為前、後支再入腎竇；靜脈由腎靜脈出腎，左腎靜脈較長，越過腹主動脈前方', 'Renal artery (a branch of the abdominal aorta), dividing into anterior and posterior branches near the hilum before entering the renal sinus; veins leave by the renal vein, the left being longer and crossing in front of the aorta'),
    神經支配: e('腎神經叢（交感纖維來自腹腔神經節與主動脈腎神經節，副交感為迷走神經）隨腎動脈進入腎門；痛覺傳導約經第十至十二胸神經節段', 'The renal plexus (sympathetic fibres from the celiac and aorticorenal ganglia, with vagal parasympathetic fibres) enters with the renal artery; pain is carried at about the T10 to T12 segments'),
    作用: e('腎的血管、淋巴與神經的進出口；腎外傷或手術時需在此控制腎蒂', 'The entrance and exit for the kidney vessels, lymphatics and nerves; the renal pedicle is controlled here in renal trauma and surgery'),
  },
  'renal pelvis': {
    位置: e('腎竇內漏斗狀的擴大部分，由大腎盞匯合而成，在腎門處移行為輸尿管，位於腎靜脈與腎動脈的後方', 'Funnel-shaped dilated part within the renal sinus, formed by the union of the major calyces and continuing as the ureter at the hilum, lying behind the renal vein and renal artery'),
    組成: e('壁有移行上皮與平滑肌；形狀有變異，可在腎內（腎竇內）或部分在腎外', 'The wall has transitional epithelium and smooth muscle; its form varies and it may lie within the sinus or partly outside the kidney'),
    毗鄰: e('位於腎門的最後方；與腎盞及輸尿管相連', 'The most posterior structure at the hilum, continuous with the calyces and the ureter'),
    血液供應: e('腎動脈的分支（腎盂動脈）與輸尿管上動脈', 'Branches of the renal artery (pelvic arteries) and the superior ureteric arteries'),
    神經支配: e('腎神經叢（含交感與迷走神經副交感纖維），痛覺由約第十至十二胸脊髓節段傳入', 'Renal plexus (sympathetic and vagal parasympathetic fibres), with pain afferents entering the cord at about T10 to T12'),
    作用: e('收集尿液並送入輸尿管；腎盂與輸尿管交界處是結石與狹窄的好發部位', 'Collects urine and passes it into the ureter; the pelviureteric junction is a common site of stones and narrowing'),
  },
});
// ===== C02 end =====

// ===== AB-A1 begin: abdominal aorta and its unpaired branches (card batch AB-A1). Standard anatomy only; a field we are not sure of stays out. =====
Object.assign(CARD_EXTRAS, {
  // Batch 4 of the generic-card write-up: abdominal arteries and veins drawn as atlas segments. A segment with no named branch of its own says so instead of inventing one.
  'descending aorta': {
    來源: e('主動脈弓末端，約在第四胸椎（T4）下緣高度續成', 'Continuation of the aortic arch at about the lower border of T4'),
    走向: e('沿脊柱左前方下行，穿過橫膈的主動脈裂孔（約 T12）進入腹腔，續成腹主動脈；本結構包含胸段與腹段', 'Descends in front of and to the left of the vertebral column, passes through the aortic hiatus of the diaphragm at about T12 and continues as the abdominal aorta; the structure includes both thoracic and abdominal parts'),
    主要分支: e('胸段：肋間後動脈、支氣管動脈、食道動脈、縱隔支、肋下動脈、上膈動脈；腹段：腹腔幹、上腸繫膜動脈、腎動脈、下腸繫膜動脈等', 'Thoracic part: posterior intercostal, bronchial, esophageal, mediastinal, subcostal and superior phrenic arteries; abdominal part: the celiac trunk, superior mesenteric, renal and inferior mesenteric arteries and others'),
    供應範圍: e('胸壁、食道、支氣管、橫膈，以及腹腔內臟與後腹壁；經總髂動脈延伸到骨盆與下肢', 'The chest wall, esophagus, bronchi and diaphragm, the abdominal viscera and posterior abdominal wall, and through the common iliac arteries the pelvis and lower limbs'),
  },
  'celiac artery': {
    來源: e('腹主動脈前壁，約在第十二胸椎（T12）高度、主動脈裂孔下方', 'Front of the abdominal aorta at about T12, just below the aortic hiatus'),
    走向: e('非常短，幾乎水平向前，位於胰體上緣之上，隨即分成三支', 'Very short, running almost horizontally forward above the upper border of the pancreas before dividing into three branches'),
    主要分支: e('左胃動脈、脾動脈、總肝動脈', 'Left gastric, splenic and common hepatic arteries'),
    供應範圍: e('前腸衍生的器官：食道腹段、胃、十二指腸近端、肝、膽囊、胰的大部分與脾', 'Foregut derivatives: the abdominal esophagus, stomach, proximal duodenum, liver, gallbladder, most of the pancreas and the spleen'),
  },
  'trunk of superior mesenteric artery': {
    來源: e('腹主動脈前壁，約在第一腰椎（L1）高度、腹腔幹起點下方', 'Front of the abdominal aorta at about L1, just below the origin of the celiac trunk'),
    走向: e('向下向前越過胰頸後方、十二指腸第三部前方，進入小腸繫膜根，沿根部向右下走', 'Descends behind the neck of the pancreas and in front of the third part of the duodenum into the root of the mesentery, then runs down and to the right along it'),
    主要分支: e('胰十二指腸下動脈、空腸動脈、迴腸動脈、迴結腸動脈、右結腸動脈、中結腸動脈', 'Inferior pancreaticoduodenal, jejunal, ileal, ileocolic, right colic and middle colic arteries'),
    供應範圍: e('中腸衍生的腸段：十二指腸遠端、空腸、迴腸、盲腸、闌尾、升結腸與橫結腸近三分之二', 'Midgut derivatives: distal duodenum, jejunum, ileum, caecum, appendix, ascending colon and the proximal two thirds of the transverse colon'),
  },
  'ileal artery': {
    來源: e('上腸繫膜動脈左側壁發出的多條分支', 'Several branches from the left side of the superior mesenteric artery'),
    走向: e('在小腸繫膜內向迴腸走，彼此連成一層層動脈弓，再由弓發出直動脈到腸壁', 'Run in the mesentery to the ileum, join in successive arcades and give straight vessels to the bowel wall'),
    主要分支: e('動脈弓與直動脈（末端為終動脈）', 'Arterial arcades and the straight arteries (vasa recta), which are end arteries'),
    供應範圍: e('迴腸', 'The ileum'),
  },
  'ileal branch of inferior branch of ileocolic artery': {
    來源: e('迴結腸動脈下支', 'Inferior branch of the ileocolic artery'),
    走向: e('向左上沿迴腸末端的腸繫膜緣走，並與上腸繫膜動脈的迴腸動脈吻合', 'Runs up and to the left along the mesenteric border of the terminal ileum and anastomoses with the ileal arteries of the superior mesenteric artery'),
    主要分支: e('終末支，沒有具名分支', 'Terminal branch; no named branches'),
    供應範圍: e('迴腸末端', 'Terminal ileum'),
  },
  'marginal colic artery': {
    來源: e('由各結腸動脈（迴結腸、右、中、左結腸動脈與乙狀結腸動脈）的上下行支在近腸壁處互相吻合而成', 'Formed by the anastomosis of the ascending and descending branches of the colic arteries near the wall of the colon'),
    走向: e('沿結腸內側緣、靠近腸壁連續走行，由迴盲部一路到乙狀結腸', 'Runs continuously close to the colon wall along its mesenteric border from the ileocaecal junction to the sigmoid colon'),
    主要分支: e('直動脈（到結腸壁），圖譜沒有另列其他具名分支', 'Straight arteries (vasa recta) to the colonic wall; no other named branches are listed'),
    供應範圍: e('連通上、下腸繫膜動脈的供血，並供應結腸壁；是兩者之間重要的側支循環', 'Links the supply of the superior and inferior mesenteric arteries and nourishes the colonic wall'),
  },
  'marginal artery of colon': {
    來源: e('由各結腸動脈的上下行支在近腸壁處互相吻合而成', 'Formed by the anastomosis of the ascending and descending branches of the colic arteries near the colon wall'),
    走向: e('沿結腸內側緣、靠近腸壁連續走行', 'Runs continuously close to the wall of the colon along its mesenteric border'),
    主要分支: e('直動脈（到結腸壁），圖譜沒有另列其他具名分支', 'Straight arteries (vasa recta) to the colonic wall; no other named branches are listed'),
    供應範圍: e('結腸壁，並連通上、下腸繫膜動脈的供血', 'The wall of the colon, and a link between the superior and inferior mesenteric territories'),
  },
  'trunk of renal artery': {
    來源: e('腹主動脈側壁，約在第一至第二腰椎（L1–L2）高度、上腸繫膜動脈起點下方', 'Side of the abdominal aorta at about L1–L2, just below the origin of the superior mesenteric artery'),
    走向: e('橫向外行，經橫膈腳與腰大肌前方走向腎門，在腎門附近分成前支與後支', 'Runs transversely outward in front of the diaphragmatic crus and psoas major to the renal hilum, where it divides into anterior and posterior divisions'),
    主要分支: e('前支與後支（腎門處的分叉）；幹本身另發下腎上腺動脈與輸尿管支', 'The anterior and posterior divisions at the hilum; the trunk itself gives off the inferior suprarenal artery and ureteric branches'),
    供應範圍: e('腎臟、腎盂與輸尿管上段，並供應腎上腺下部', 'The kidney, renal pelvis and upper ureter, and the lower part of the suprarenal gland'),
  },
  'anterior division of renal artery': {
    來源: e('腎動脈在腎門附近的分叉，位置較靠前', 'The anterior of the two divisions of the renal artery near the hilum'),
    走向: e('越過腎盂前方進入腎竇，向腎的前部分布', 'Passes in front of the renal pelvis into the renal sinus and spreads to the front of the kidney'),
    主要分支: e('尖段、上前段、下前段與下段動脈', 'Apical, upper anterior, lower anterior and inferior segmental arteries'),
    供應範圍: e('腎的前部與上、下兩極，共四個前支段（尖段、上前段、下前段與下段）；加上後支的後段，全腎共五個腎段', 'The front of the kidney and its two poles, four anterior-division segments (apical, upper anterior, lower anterior and inferior); with the posterior segment supplied by the posterior division the kidney has five segments'),
  },
  'posterior division of renal artery': {
    來源: e('腎動脈在腎門附近的分叉，位置較靠後', 'The posterior of the two divisions of the renal artery near the hilum'),
    走向: e('越過腎盂後方進入腎竇，走向腎的後部', 'Passes behind the renal pelvis into the renal sinus to the back of the kidney'),
    主要分支: e('後段動脈', 'Posterior segmental artery'),
    供應範圍: e('腎的後部中段（後段）', 'The middle part of the back of the kidney (the posterior segment)'),
  },
  'inferior segmental branch of renal artery': {
    來源: e('腎動脈前支', 'Anterior division of the renal artery'),
    走向: e('進入腎竇，走向腎下極', 'Passes into the renal sinus to the lower pole of the kidney'),
    主要分支: e('終末支，沒有具名分支；屬終動脈，彼此之間沒有吻合', 'Terminal branch with no named branches; it is an end artery with no anastomoses'),
    供應範圍: e('腎的下段（下極）', 'The inferior segment (lower pole) of the kidney'),
  },
  'great pancreatic artery': {
    來源: e('脾動脈，在胰體後方沿胰上緣走時發出', 'Splenic artery, as it runs along the upper border of the body of the pancreas'),
    走向: e('向下進入胰體與胰尾後方，沿胰管附近向左右分支', 'Descends behind the body and tail of the pancreas and divides to the right and left near the pancreatic duct'),
    主要分支: e('與背胰動脈、胰下動脈相吻合，圖譜沒有另列具名分支', 'Anastomoses with the dorsal and inferior pancreatic arteries; no named branches are listed'),
    供應範圍: e('胰體與胰尾', 'Body and tail of the pancreas'),
  },
  'trunk of gastroduodenal artery': {
    來源: e('總肝動脈，在十二指腸第一部上緣後方分出', 'Common hepatic artery, behind the upper border of the first part of the duodenum'),
    走向: e('在十二指腸第一部後方下行，到胰頸前方分成兩條終支', 'Descends behind the first part of the duodenum and divides in front of the neck of the pancreas into its two terminal branches'),
    主要分支: e('右胃網膜動脈、胰十二指腸上前動脈與胰十二指腸上後動脈；另有十二指腸上動脈與幽門上支', 'Right gastro-omental, superior anterior pancreaticoduodenal and superior posterior pancreaticoduodenal arteries; also supraduodenal and pyloric branches'),
    供應範圍: e('胃幽門部、十二指腸第一與第二部、胰頭，及大彎側胃壁', 'The pyloric part of the stomach, the first and second parts of the duodenum, the head of the pancreas and the greater curvature of the stomach'),
  },
  'colic vein': {
    來源: e('結腸壁與結腸系膜的小靜脈', 'Small veins of the colonic wall and mesocolon'),
    走向: e('伴隨同名動脈走在結腸系膜內，右側與中間的注入上腸繫膜靜脈，左側的注入下腸繫膜靜脈', 'Runs in the mesocolon beside the colic arteries; the right and middle veins drain into the superior mesenteric vein, the left into the inferior mesenteric vein'),
    主要分支: e('各結腸段的屬支，圖譜沒有另列具名分支', 'Tributaries from the colonic segments; no named tributaries are listed separately'),
    引流範圍: e('升結腸、橫結腸與降結腸', 'Ascending, transverse and descending colon'),
  },
  'pancreaticoduodenal vein': {
    來源: e('胰頭與十二指腸壁的小靜脈', 'Small veins of the head of the pancreas and the wall of the duodenum'),
    走向: e('與胰十二指腸動脈弓伴行，分前、後上下四條，上方者注入門靜脈或其屬支，下方者注入上腸繫膜靜脈或其屬支', 'Accompanies the pancreaticoduodenal arterial arcades as anterior and posterior, superior and inferior veins; the upper ones drain to the portal vein or its tributaries and the lower to the superior mesenteric vein or its tributaries'),
    主要分支: e('前、後上下各支，圖譜沒有另列分支', 'Anterior and posterior, upper and lower veins; no separate tributaries are listed'),
    引流範圍: e('胰頭與十二指腸', 'Head of the pancreas and the duodenum'),
  },
  'superior phrenic vein': {
    來源: e('橫膈上面後部的小靜脈', 'Small veins of the posterior part of the upper surface of the diaphragm'),
    走向: e('位於橫膈上面後部，與上膈動脈伴行，向後上注入奇靜脈系（右側注入奇靜脈，左側注入半奇靜脈）', 'Lies on the posterior part of the upper surface of the diaphragm beside the superior phrenic artery and drains backward and upward into the azygos system (the azygos vein on the right, the hemi-azygos vein on the left)'),
    主要分支: e('終末支，沒有具名分支', 'Terminal vessels; no named tributaries'),
    引流範圍: e('橫膈上面後部及鄰近的壁胸膜', 'Posterior part of the upper surface of the diaphragm and the nearby parietal pleura'),
  },
  'abdominal aorta': {
    來源: e('主動脈在第十二胸椎（T12）下緣高度經橫膈的主動脈裂孔進入腹腔後續成腹主動脈', 'The continuation of the thoracic aorta after it passes through the aortic hiatus of the diaphragm at the lower border of T12'),
    走向: e('沿腰椎體前方稍偏左下行，右側為下腔靜脈，前方依次有胰、十二指腸第三部與腸繫膜根；約在第四腰椎（L4）高度分為左、右總髂動脈，分叉處另發出細小的正中薦動脈', 'Descends in front of the lumbar vertebral bodies slightly to the left of the midline, with the inferior vena cava on its right and the pancreas, third part of the duodenum and root of the mesentery in front; at about L4 it divides into the left and right common iliac arteries and gives off a slender median sacral artery at the fork'),
    主要分支: e('不成對的內臟分支：腹腔幹（約 T12）、上腸繫膜動脈（約 L1）、下腸繫膜動脈（約 L3）；成對分支：下膈動脈、中腎上腺動脈、腎動脈、生殖腺動脈、腰動脈、肋下動脈；分叉處另有正中薦動脈', 'Unpaired visceral branches: the celiac trunk (about T12), superior mesenteric artery (about L1) and inferior mesenteric artery (about L3); paired branches: inferior phrenic, middle suprarenal, renal, gonadal, lumbar and subcostal arteries; the median sacral artery arises at the bifurcation'),
    供應範圍: e('腹腔內臟、後腹壁、橫膈下面，並藉總髂動脈供應骨盆與下肢', 'The abdominal viscera, posterior abdominal wall and underside of the diaphragm, and through the common iliac arteries the pelvis and lower limbs'),
  },
  'celiac trunk': {
    來源: e('在約第十二胸椎（T12）高度（部分資料作 T12 至 L1 上緣），主動脈裂孔下方，由腹主動脈前壁發出', 'Arises from the front of the abdominal aorta at about T12 (some sources give T12 to the upper border of L1), just below the aortic hiatus'),
    走向: e('非常短（約一至二公分），幾乎水平向前，位於胰體上緣上方、小網膜囊後方，被腹腔叢與腹腔神經節環繞；隨即分為三支', 'Very short (about 1 to 2 cm) and running almost horizontally forward, above the upper border of the body of the pancreas and behind the lesser sac, surrounded by the celiac plexus and ganglia; it soon divides into three branches'),
    主要分支: e('左胃動脈、脾動脈、總肝動脈', 'Left gastric, splenic and common hepatic arteries'),
    供應範圍: e('前腸衍生的器官：食道腹段、胃、十二指腸近端（至大十二指腸乳頭）、肝、膽囊、膽道、胰的大部分與脾', 'Foregut derivatives: the abdominal oesophagus, stomach, proximal duodenum (down to the major duodenal papilla), liver, gallbladder, bile ducts, most of the pancreas and the spleen'),
  },
  'left gastric artery': {
    來源: e('腹腔幹的三條分支中最小的一條，向左上走', 'The smallest of the three branches of the celiac trunk, running up and to the left'),
    走向: e('在腹膜後向左上走到胃食道交界處，再轉向下，沿胃小彎走在小網膜兩層之間，與右胃動脈在小彎中部相接', 'Ascends retroperitoneally to the left towards the gastro-oesophageal junction, then turns down and runs along the lesser curvature between the layers of the lesser omentum to meet the right gastric artery'),
    主要分支: e('食道支（向上）；胃支（沿小彎的前、後壁）；有時另有肝左副動脈', 'Oesophageal branches (upward) and gastric branches along the front and back walls of the lesser curvature; sometimes an accessory left hepatic artery'),
    供應範圍: e('食道腹段下端與胃小彎側', 'The lower abdominal oesophagus and the lesser-curvature side of the stomach'),
  },
  'esophageal branch of left gastric artery': {
    來源: e('左胃動脈在接近胃食道交界處發出的上行支', 'The ascending branch of the left gastric artery given off near the gastro-oesophageal junction'),
    走向: e('沿食道前面上行，隨食道穿過橫膈的食道裂孔進入下胸部', 'Runs up on the front of the oesophagus and passes with it through the oesophageal hiatus of the diaphragm into the lower thorax'),
    供應範圍: e('食道腹段與下胸段；與主動脈胸部的食道支在此吻合', 'The abdominal and lower thoracic oesophagus; it anastomoses here with the oesophageal branches of the thoracic aorta'),
  },
  'splenic artery': {
    來源: e('腹腔幹最大的分支，向左走', 'The largest branch of the celiac trunk, running to the left'),
    走向: e('彎曲迂迴，沿胰體與胰尾上緣走，位於胃的後方、小網膜囊後壁，之後在脾腎韌帶內進入脾門，並在近脾門處分成數條終末支', 'Tortuous, running along the upper border of the body and tail of the pancreas behind the stomach and the back wall of the lesser sac, then within the splenorenal ligament to the splenic hilum, where it divides into terminal branches'),
    主要分支: e('胰支（常包括背胰動脈、大胰動脈）、短胃動脈、左胃網膜動脈、後胃動脈（不恆定）、脾門處的脾支', 'Pancreatic branches (often including the dorsal and greater pancreatic arteries), short gastric arteries, left gastro-omental artery, posterior gastric artery (inconstant) and the splenic branches at the hilum'),
    供應範圍: e('脾、胰體與胰尾、胃底與胃大彎左半', 'The spleen, body and tail of the pancreas, and the fundus and left part of the greater curvature of the stomach'),
  },
  'short gastric arteries': {
    來源: e('脾動脈末端或其脾支發出的數條（約 2–5 條，有變異）細小動脈', 'Several small arteries (about two to five, with variation) arising from the end of the splenic artery or its splenic branches'),
    走向: e('在胃脾韌帶內向左上走，抵達胃底的大彎側', 'Run in the gastrosplenic ligament up to the greater-curvature side of the gastric fundus'),
    供應範圍: e('胃底與胃體上部的大彎側；與左胃動脈及左胃網膜動脈互相吻合', 'The fundus and upper greater-curvature side of the stomach, anastomosing with the left gastric and left gastro-omental arteries'),
  },
  'left gastro-omental artery': {
    來源: e('脾動脈末端（或脾支）的分支', 'A branch of the end of the splenic artery or one of its splenic branches'),
    走向: e('經胃脾韌帶向下，再沿胃大彎走在大網膜前兩層之間，向右與右胃網膜動脈相接', 'Passes down in the gastrosplenic ligament and along the greater curvature between the layers of the greater omentum, running to the right to meet the right gastro-omental artery'),
    供應範圍: e('胃大彎左側部分的前後壁與大網膜', 'The front and back walls of the left part of the greater curvature of the stomach, and the greater omentum'),
  },
  'posterior gastric artery': {
    來源: e('不一定存在；若有，通常來自脾動脈，少數來自左胃動脈', 'Not always present; when it is, it usually comes from the splenic artery and occasionally from the left gastric artery'),
    走向: e('在腹膜後沿小網膜囊後壁向上走，經胃膈韌帶到達胃底後壁', 'Ascends behind the peritoneum of the posterior wall of the lesser sac and reaches the back wall of the fundus through the gastrophrenic fold'),
    供應範圍: e('胃底與胃體上部的後壁', 'The back wall of the fundus and upper body of the stomach'),
  },
  'dorsal pancreatic artery': {
    來源: e('最常見起自脾動脈根部（約四成），也可起自腹腔幹、總肝動脈或上腸繫膜動脈', 'Most often from the root of the splenic artery (about 40 per cent); it may instead arise from the celiac trunk, common hepatic or superior mesenteric artery'),
    走向: e('在胰頸後方向下走，分成左、右支；右支與前上胰十二指腸動脈相接，左支沿胰體下緣向左，續為胰下動脈', 'Descends behind the neck of the pancreas and divides into right and left branches; the right branch joins the anterior superior pancreaticoduodenal artery and the left branch runs along the lower border of the body of the pancreas as the inferior pancreatic artery'),
    供應範圍: e('胰頸與胰體；與前上胰十二指腸動脈及大胰動脈吻合', 'The neck and body of the pancreas, anastomosing with the anterior superior pancreaticoduodenal artery and the greater pancreatic artery'),
  },
  'greater pancreatic artery': {
    來源: e('脾動脈沿胰體上緣行經時，在約胰體中部發出的最大胰支', 'The largest pancreatic branch of the splenic artery, arising as it runs along the upper border of the pancreas at about the middle of the body'),
    走向: e('向下進入胰體實質，分支供應胰體左段與胰尾，並與胰下動脈吻合', 'Passes down into the substance of the pancreas, supplying the left part of the body and the tail through its branches and anastomosing with the inferior pancreatic artery'),
    供應範圍: e('胰體左段與胰尾', 'The left part of the body and the tail of the pancreas'),
  },
  'common hepatic artery': {
    來源: e('腹腔幹的右向分支', 'The rightward branch of the celiac trunk'),
    走向: e('在小網膜囊後壁的腹膜後，沿胰頸上緣向右走，到十二指腸上部上緣附近分為肝固有動脈與胃十二指腸動脈', 'Runs to the right along the upper border of the neck of the pancreas, behind the peritoneum of the back wall of the lesser sac, and divides near the upper border of the first part of the duodenum into the proper hepatic and gastroduodenal arteries'),
    主要分支: e('肝固有動脈、胃十二指腸動脈', 'Hepatic artery proper and gastroduodenal artery'),
    供應範圍: e('肝、膽道、胃右側、十二指腸近端與胰頭（經其分支）', 'The liver, bile ducts, right side of the stomach, proximal duodenum and head of the pancreas through its branches'),
  },
  'hepatic artery proper': {
    來源: e('總肝動脈分出胃十二指腸動脈之後的延續', 'The continuation of the common hepatic artery after the gastroduodenal artery is given off'),
    走向: e('在肝十二指腸韌帶（小網膜游離緣）內上行，位於門靜脈的前方、膽總管的左側，到肝門附近分為左、右肝動脈', 'Ascends in the hepatoduodenal ligament (free edge of the lesser omentum) in front of the portal vein and to the left of the bile duct, and divides near the porta hepatis into the left and right hepatic arteries'),
    主要分支: e('右胃動脈、左肝動脈、右肝動脈', 'Right gastric artery and the left and right hepatic arteries'),
    供應範圍: e('肝與膽道', 'The liver and biliary tract'),
  },
  'left hepatic artery': {
    來源: e('肝固有動脈在肝門的左側終支', 'The left terminal branch of the hepatic artery proper at the porta hepatis'),
    走向: e('進入肝門左側，沿門靜脈左支走向左葉；若自左胃動脈發出，稱為替代肝左動脈（若除正常的肝左動脈外另有一條，稱副肝左動脈），是常見變異', 'Enters the left side of the porta hepatis and runs with the left branch of the portal vein to the left lobe; when it arises from the left gastric artery it is called a replaced left hepatic artery (an accessory left hepatic artery if there is one in addition to the normal left hepatic artery), a common variant'),
    供應範圍: e('肝左葉與方葉（內側段），並分支供應尾狀葉', 'The left lobe and quadrate lobe (medial segment) of the liver, with branches to the caudate lobe'),
  },
  'right hepatic artery': {
    來源: e('肝固有動脈在肝門右側的終支；約有一成多起自上腸繫膜動脈（替代肝右動脈），是最常見的肝動脈變異之一', 'The right terminal branch of the hepatic artery proper; in more than one in ten people it arises from the superior mesenteric artery (a replaced right hepatic artery), one of the commonest hepatic arterial variants'),
    走向: e('向右走，多數在總肝管後方越過，少數在前方，進入肝門右側；替代型則走在門靜脈後方。途中通常在膽囊三角內發出膽囊動脈', 'Runs to the right, passing behind the common hepatic duct in most people and in front of it in a minority, to enter the right side of the porta hepatis (a replaced one runs behind the portal vein); it usually gives off the cystic artery within the cystohepatic triangle'),
    主要分支: e('膽囊動脈', 'Cystic artery'),
    供應範圍: e('肝右葉與膽囊', 'The right lobe of the liver and the gallbladder'),
  },
  'right gastric artery': {
    來源: e('通常起自肝固有動脈，也可起自總肝動脈或胃十二指腸動脈', 'Usually from the hepatic artery proper, sometimes from the common hepatic or gastroduodenal artery'),
    走向: e('在小網膜內向左走到幽門上緣，再沿胃小彎向左上方，與左胃動脈相吻合', 'Runs to the left in the lesser omentum to the upper border of the pylorus, then along the lesser curvature to the left and upward, anastomosing with the left gastric artery'),
    供應範圍: e('幽門與胃小彎右側（胃竇側）', 'The pylorus and the right (antral) part of the lesser curvature'),
  },
  'gastroduodenal artery': {
    來源: e('總肝動脈的終末分支之一，在十二指腸上部上緣附近發出', 'One of the two terminal branches of the common hepatic artery, arising near the upper border of the first part of the duodenum'),
    走向: e('在十二指腸上部後方下行，位於胰頸前方偏右，並在十二指腸上部下緣分為右胃網膜動脈與前上胰十二指腸動脈（後上胰十二指腸動脈較早自其後壁發出）', 'Descends behind the first part of the duodenum, in front of the neck of the pancreas on the right, and divides at the lower border of the duodenum into the right gastro-omental and anterior superior pancreaticoduodenal arteries (the posterior superior pancreaticoduodenal artery arises earlier from its back wall)'),
    主要分支: e('上十二指腸動脈（不恆定）、後上胰十二指腸動脈、右胃網膜動脈、前上胰十二指腸動脈', 'Supraduodenal artery (inconstant), posterior superior pancreaticoduodenal artery, right gastro-omental artery and anterior superior pancreaticoduodenal artery'),
    供應範圍: e('胃大彎右側、十二指腸上部與胰頭；十二指腸後壁潰瘍侵蝕時可大量出血', 'The right part of the greater curvature, the first part of the duodenum and the head of the pancreas; erosion by a posterior duodenal ulcer can cause heavy bleeding'),
  },
  'right gastro-omental artery': {
    來源: e('胃十二指腸動脈的較大終支', 'The larger terminal branch of the gastroduodenal artery'),
    走向: e('在幽門下方進入大網膜前兩層之間，沿胃大彎向左，與左胃網膜動脈相吻合', 'Enters the layers of the greater omentum below the pylorus and runs to the left along the greater curvature to anastomose with the left gastro-omental artery'),
    供應範圍: e('胃大彎右側部分的前後壁與大網膜', 'The front and back walls of the right part of the greater curvature and the greater omentum'),
  },
  'superior pancreaticoduodenal artery': {
    來源: e('胃十二指腸動脈的分支，包括前、後兩支：後支在十二指腸上部後方較高處發出，前支為其終末支之一', 'Branches of the gastroduodenal artery, comprising anterior and posterior branches: the posterior branch arises higher up, behind the first part of the duodenum, and the anterior branch is one of its terminal branches'),
    走向: e('沿胰頭與十二指腸降部之間的溝下行，與下胰十二指腸動脈吻合，構成腹腔幹與上腸繫膜動脈之間的重要側支通路', 'Descends in the groove between the head of the pancreas and the descending duodenum and anastomoses with the inferior pancreaticoduodenal artery, forming an important collateral route between the celiac trunk and superior mesenteric artery'),
    主要分支: e('前上胰十二指腸動脈、後上胰十二指腸動脈', 'Anterior and posterior superior pancreaticoduodenal arteries'),
    供應範圍: e('胰頭與十二指腸降部', 'The head of the pancreas and the descending duodenum'),
  },
  'anterior superior pancreaticoduodenal artery': {
    來源: e('胃十二指腸動脈的終末分支', 'A terminal branch of the gastroduodenal artery'),
    走向: e('沿胰頭前面靠近十二指腸處下行，與前下胰十二指腸動脈相接成弓', 'Descends on the front of the head of the pancreas next to the duodenum and joins the anterior inferior pancreaticoduodenal artery to form an arcade'),
    供應範圍: e('胰頭前面與十二指腸降部前壁', 'The front of the head of the pancreas and the front of the descending duodenum'),
  },
  'posterior superior pancreaticoduodenal artery': {
    來源: e('胃十二指腸動脈在十二指腸上部後方發出（先於前支發出）', 'Arises from the gastroduodenal artery behind the first part of the duodenum (before the anterior branch)'),
    走向: e('沿胰頭後面下行，貼近膽總管（上段在其前方，再轉到其後方），隨後與後下支相接成弓', 'Descends on the back of the head of the pancreas close to the bile duct (in front of its upper part, then passing behind it), and then joins the posterior inferior branch to form an arcade'),
    供應範圍: e('胰頭後面、膽總管下段與十二指腸降部後壁', 'The back of the head of the pancreas, the lower bile duct and the back of the descending duodenum'),
  },
  'supraduodenal artery': {
    來源: e('不恆定的小動脈，常起自胃十二指腸動脈，也可起自肝動脈', 'An inconstant small artery, commonly from the gastroduodenal artery and sometimes from the hepatic artery'),
    走向: e('向前走到十二指腸上部', 'Passes forward to the first part of the duodenum'),
    供應範圍: e('十二指腸上部（球部）的上方與前後壁', 'The upper part and front and back walls of the first part (bulb) of the duodenum'),
  },
  'superior mesenteric artery': {
    來源: e('約在第一腰椎（L1）高度，腹腔幹下方約一公分處，由腹主動脈前壁發出', 'Arises from the front of the abdominal aorta at about L1, roughly 1 cm below the celiac trunk'),
    走向: e('先在胰頸與脾靜脈後方下行，越過左腎靜脈、鉤突與十二指腸第三部前方，進入腸繫膜根，在小腸繫膜內向右下走向右髂窩，終末與迴結腸動脈相吻合', 'First descends behind the neck of the pancreas and the splenic vein, crosses in front of the left renal vein, uncinate process and third part of the duodenum, then enters the root of the mesentery and runs down to the right iliac fossa, ending by anastomosing with the ileocolic artery'),
    主要分支: e('下胰十二指腸動脈；左側有空腸動脈與迴腸動脈；右側有中結腸動脈、右結腸動脈與迴結腸動脈', 'Inferior pancreaticoduodenal artery; on the left the jejunal and ileal arteries; on the right the middle colic, right colic and ileocolic arteries'),
    供應範圍: e('中腸衍生的器官：十二指腸（大十二指腸乳頭以下）、空腸、迴腸、盲腸、闌尾、升結腸與橫結腸近三分之二，另供應部分胰頭', 'Midgut derivatives: the duodenum below the major duodenal papilla, jejunum, ileum, caecum, appendix, ascending colon and the proximal two thirds of the transverse colon, plus part of the head of the pancreas'),
  },
  'inferior pancreaticoduodenal artery': {
    來源: e('上腸繫膜動脈剛離開主動脈後發出的第一條分支（也可與第一空腸動脈共幹）', 'The first branch of the superior mesenteric artery, close to its origin (it may share a trunk with the first jejunal artery)'),
    走向: e('沿十二指腸第三部上緣附近向右，分成前、後兩支，在胰頭與十二指腸之間上行，與上胰十二指腸動脈的前、後支相吻合', 'Passes to the right near the upper border of the third part of the duodenum and divides into anterior and posterior branches that ascend between the head of the pancreas and the duodenum to anastomose with the corresponding superior pancreaticoduodenal branches'),
    主要分支: e('前下胰十二指腸動脈、後下胰十二指腸動脈', 'Anterior and posterior inferior pancreaticoduodenal arteries'),
    供應範圍: e('胰頭下部與十二指腸降部下段、水平部', 'The lower head of the pancreas and the lower descending and horizontal parts of the duodenum'),
  },
  'anterior inferior pancreaticoduodenal artery': {
    來源: e('下胰十二指腸動脈的前支', 'The anterior branch of the inferior pancreaticoduodenal artery'),
    走向: e('沿胰頭前面向上，與前上胰十二指腸動脈相接成弓', 'Ascends on the front of the head of the pancreas and joins the anterior superior pancreaticoduodenal artery to form an arcade'),
    供應範圍: e('胰頭前下部與鄰近十二指腸', 'The front and lower part of the head of the pancreas and the adjacent duodenum'),
  },
  'posterior inferior pancreaticoduodenal artery': {
    來源: e('下胰十二指腸動脈的後支', 'The posterior branch of the inferior pancreaticoduodenal artery'),
    走向: e('沿胰頭後面向上，與後上胰十二指腸動脈相接成弓', 'Ascends on the back of the head of the pancreas and joins the posterior superior pancreaticoduodenal artery to form an arcade'),
    供應範圍: e('胰頭後下部與鄰近十二指腸', 'The back and lower part of the head of the pancreas and the adjacent duodenum'),
  },
  'jejunal arteries': {
    來源: e('上腸繫膜動脈左側壁發出的一組分支（常與迴腸動脈合計約十二至十五條）', 'A group of branches from the left side of the superior mesenteric artery (together with the ileal arteries commonly about 12 to 15)'),
    走向: e('在小腸繫膜內向左走，分支相互吻合成動脈弓，再發出直小動脈（直血管）到空腸壁；空腸的弓層數較少、直血管較長', 'Run to the left in the mesentery and join in arterial arcades from which straight vessels (vasa recta) reach the jejunal wall; the jejunum has fewer arcade layers and longer straight vessels'),
    供應範圍: e('空腸', 'The jejunum'),
  },
  'ileal arteries': {
    來源: e('上腸繫膜動脈左側壁發出、位置較下方的一組分支', 'The lower group of branches from the left side of the superior mesenteric artery'),
    走向: e('在小腸繫膜內向左下走，形成多層動脈弓，再發出較短的直小動脈到迴腸壁；最末段由迴結腸動脈的迴腸支接續', 'Run down and to the left in the mesentery, forming several layers of arcades from which shorter straight vessels reach the ileal wall; the last part is supplied by the ileal branch of the ileocolic artery'),
    供應範圍: e('迴腸', 'The ileum'),
  },
  'ileocolic artery': {
    來源: e('上腸繫膜動脈右側壁發出的最下一條分支', 'The lowest branch from the right side of the superior mesenteric artery'),
    走向: e('在腹膜後向右下走向迴盲部，分為上支（升結腸支）與下支；下支發出前、後盲腸動脈、闌尾動脈與迴腸支', 'Runs down and to the right behind the peritoneum towards the ileocaecal junction and divides into a superior (colic) branch and an inferior branch, which gives anterior and posterior caecal arteries, the appendicular artery and an ileal branch'),
    主要分支: e('結腸支、前盲腸動脈、後盲腸動脈、闌尾動脈、迴腸支', 'Colic, anterior caecal, posterior caecal, appendicular and ileal branches'),
    供應範圍: e('迴腸末端、盲腸、闌尾與升結腸下段', 'The terminal ileum, caecum, appendix and lower ascending colon'),
  },
  'appendicular artery': {
    來源: e('迴結腸動脈（或其後盲腸分支）的分支', 'A branch of the ileocolic artery (or of its posterior caecal branch)'),
    走向: e('經迴腸末端後方下降，進入闌尾繫膜，沿其游離緣到達闌尾尖端', 'Descends behind the terminal ileum into the mesoappendix and runs along its free edge to the tip of the appendix'),
    供應範圍: e('闌尾；它是終動脈，血流中斷時闌尾容易壞死', 'The appendix; it is an end artery, so interruption of flow readily leads to necrosis of the appendix'),
  },
  'right colic artery': {
    來源: e('上腸繫膜動脈右側壁，也常與迴結腸動脈共幹，有時缺如', 'From the right side of the superior mesenteric artery, often by a common trunk with the ileocolic artery, and sometimes absent'),
    走向: e('在腹膜後向右走，橫過右輸尿管、生殖腺血管及腰大肌，接近升結腸時分為上行支與下行支', 'Runs to the right behind the peritoneum, crossing the right ureter, gonadal vessels and psoas major, and divides near the ascending colon into ascending and descending branches'),
    供應範圍: e('升結腸（尤其上半）；上行支與中結腸動脈、下行支與迴結腸動脈吻合', 'The ascending colon, especially its upper half; the ascending branch anastomoses with the middle colic artery and the descending branch with the ileocolic artery'),
  },
  'middle colic artery': {
    來源: e('上腸繫膜動脈在胰頸下緣附近發出的分支', 'A branch of the superior mesenteric artery near the lower border of the neck of the pancreas'),
    走向: e('進入橫結腸繫膜，向前下走並分為右支與左支；右支與右結腸動脈吻合，左支與左結腸動脈吻合', 'Enters the transverse mesocolon, runs forward and down, and divides into right and left branches; the right branch anastomoses with the right colic artery and the left branch with the left colic artery'),
    供應範圍: e('橫結腸的近三分之二；與左結腸動脈的吻合是上、下腸繫膜動脈之間的重要側支（邊緣動脈）', 'The proximal two thirds of the transverse colon; its anastomosis with the left colic artery is a key collateral between the superior and inferior mesenteric territories (the marginal artery)'),
  },
  'inferior mesenteric artery': {
    來源: e('約在第三腰椎（L3）高度，主動脈分叉上方約三至四公分，由腹主動脈前壁偏左發出', 'Arises from the front of the abdominal aorta, slightly to the left, at about L3 and 3 to 4 cm above the aortic bifurcation'),
    走向: e('在十二指腸第三部下方的腹膜後向左下走，在左腰大肌前方下行，越過左總髂動脈在骨盆緣處續為上直腸動脈', 'Runs down and to the left behind the peritoneum below the third part of the duodenum, in front of the left psoas major, and crosses the left common iliac vessels at the pelvic brim, where it continues as the superior rectal artery'),
    主要分支: e('左結腸動脈、乙狀結腸動脈、上直腸動脈', 'Left colic, sigmoid and superior rectal arteries'),
    供應範圍: e('後腸衍生的器官：橫結腸遠端約三分之一、降結腸、乙狀結腸、直腸上部（經上直腸動脈下達肛管上段）', 'Hindgut derivatives: the distal third of the transverse colon, descending colon, sigmoid colon and upper rectum (reaching the upper anal canal through the superior rectal artery)'),
  },
  'left colic artery': {
    來源: e('下腸繫膜動脈離開主動脈後不久發出的第一條分支', 'The first branch of the inferior mesenteric artery, arising soon after it leaves the aorta'),
    走向: e('在腹膜後向左走，橫過左輸尿管與生殖腺血管前方，分為上行支與下行支', 'Runs to the left behind the peritoneum in front of the left ureter and gonadal vessels and divides into ascending and descending branches'),
    供應範圍: e('橫結腸遠端、結腸脾曲與降結腸；上行支與中結腸動脈、下行支與乙狀結腸動脈吻合', 'The distal transverse colon, splenic flexure and descending colon; the ascending branch anastomoses with the middle colic artery and the descending branch with the sigmoid arteries'),
  },
  'sigmoid arteries': {
    來源: e('下腸繫膜動脈的分支（通常有二至三條，也可起自左結腸動脈）', 'Branches of the inferior mesenteric artery (usually two or three, sometimes from the left colic artery)'),
    走向: e('進入乙狀結腸繫膜，向左下走向乙狀結腸，各自分成上行支與下行支並相互吻合', 'Enter the sigmoid mesocolon and run down and to the left to the sigmoid colon, each dividing into ascending and descending branches that anastomose with one another'),
    供應範圍: e('降結腸下端與乙狀結腸；上方與左結腸動脈、下方與上直腸動脈吻合', 'The lower descending colon and the sigmoid colon, anastomosing above with the left colic artery and below with the superior rectal artery'),
  },
  'superior rectal artery': {
    來源: e('下腸繫膜動脈的延續，在骨盆緣處越過左總髂動脈後得名', 'The continuation of the inferior mesenteric artery, named after it crosses the left common iliac vessels at the pelvic brim'),
    走向: e('在乙狀結腸繫膜根內下行至骨盆，常在約第三薦椎高度分成左、右兩支，沿直腸兩側的後外側下行到達直腸壁', 'Descends in the root of the sigmoid mesocolon into the pelvis and often at about S3 divides into left and right branches that run down the posterolateral sides of the rectum to its wall'),
    供應範圍: e('直腸上部至中部，並下達肛管上段；與中直腸動脈及下直腸動脈吻合', 'The upper and middle rectum and the upper anal canal, anastomosing with the middle and inferior rectal arteries'),
  },
});
// ===== AB-A1 end =====

// ===== HN-EC begin =====
Object.assign(CARD_EXTRAS, {
  'superior thyroid artery': {
    來源: e('外頸動脈的第一條前壁分支，在頸動脈三角內、舌骨大角下方附近發出', 'The first anterior branch of the external carotid artery, arising in the carotid triangle just below the greater horn of the hyoid bone'),
    走向: e('向前下彎成弧形，深入肩胛舌骨肌、胸骨舌骨肌與胸骨甲狀肌，到達甲狀腺上極；上極處與喉外神經相鄰', 'Arches forward and downward, passing deep to omohyoid, sternohyoid and sternothyroid to reach the upper pole of the thyroid gland, where it lies close to the external laryngeal nerve'),
    主要分支: e('舌骨下支、胸鎖乳突肌支、上喉動脈（與喉內神經一同穿過甲狀舌骨膜）、環甲支，以及供應腺體的前、後與外側支', 'Infrahyoid, sternocleidomastoid, superior laryngeal (passing through the thyrohyoid membrane with the internal laryngeal nerve) and cricothyroid branches, and the anterior, posterior and lateral glandular branches'),
    供應範圍: e('甲狀腺上部、喉、舌骨下肌群與胸鎖乳突肌；腺內與下甲狀腺動脈、對側同名動脈相吻合', 'The upper part of the thyroid gland, the larynx, the infrahyoid muscles and sternocleidomastoid; within the gland it anastomoses with the inferior thyroid artery and with its fellow of the opposite side'),
  },
  'ascending pharyngeal artery': {
    來源: e('外頸動脈起始部附近的後內側壁分支，是外頸動脈最細的分支', 'A branch from the posteromedial wall of the external carotid artery near its origin; the smallest branch of that artery'),
    走向: e('沿咽側壁、在內頸動脈內側垂直上行，到達顱底附近', 'Ascends vertically along the side wall of the pharynx, medial to the internal carotid artery, as far as the base of the skull'),
    主要分支: e('咽支、下鼓室動脈、後腦膜動脈（經頸靜脈孔入顱）與椎前肌支', 'Pharyngeal branches, the inferior tympanic artery, the posterior meningeal artery (entering the skull through the jugular foramen) and branches to the prevertebral muscles'),
    供應範圍: e('咽壁、扁桃體、軟顎、中耳與頸椎前肌，以及顱後窩的硬腦膜', 'The pharyngeal wall, tonsil, soft palate, middle ear and prevertebral muscles, and the dura mater of the posterior cranial fossa'),
  },
  'lingual artery': {
    來源: e('外頸動脈的前壁分支，約在舌骨大角尖端高度、顏面動脈起點之下發出', 'An anterior branch of the external carotid artery, arising at about the level of the tip of the greater horn of the hyoid bone, below the origin of the facial artery'),
    走向: e('先向上呈小弧形，再在舌骨大角上緣上方向前走；舌下神經橫過其淺面，接著深入舌骨舌肌的深面，其深側緊貼中咽縮肌，再前行入舌', 'Loops upward first, then runs forward above the greater horn of the hyoid bone; the hypoglossal nerve crosses its superficial side, and it then passes deep to hyoglossus, lying on the middle constrictor, before entering the tongue'),
    主要分支: e('舌骨上支、舌背支、舌下動脈與舌深動脈（為終末支）', 'Suprahyoid and dorsal lingual branches, the sublingual artery, and the deep lingual artery as its terminal branch'),
    供應範圍: e('舌、口腔底、舌下腺、扁桃體與會厭；舌深動脈在舌下面走近舌繫帶兩側', 'The tongue, floor of the mouth, sublingual gland, tonsil and epiglottis; the deep lingual artery runs on the underside of the tongue close to the frenulum'),
  },
  'facial artery': {
    來源: e('外頸動脈的前壁分支，在舌動脈起點的稍上方發出', 'An anterior branch of the external carotid artery, arising just above the lingual artery'),
    走向: e('先在二腹肌後腹與莖突舌骨肌深面上行，再貼著下頜下腺後方壓出溝槽，於咬肌前緣繞過下頜骨下緣上到顏面，彎曲地經口角外側、鼻翼旁抵達內眥', 'Ascends first deep to the posterior belly of digastric and stylohyoid, grooves the back of the submandibular gland, then winds over the lower border of the mandible at the front edge of masseter onto the face and runs tortuously beside the angle of the mouth and the side of the nose to the medial angle of the eye'),
    主要分支: e('頸部：升顎動脈、扁桃體支、腺支與頦下動脈；顏面部：下唇動脈、上唇動脈、鼻外側動脈，終支為角動脈', 'In the neck: ascending palatine, tonsillar, glandular and submental arteries; on the face: inferior and superior labial and lateral nasal arteries, ending as the angular artery'),
    供應範圍: e('扁桃體與軟顎、下頜下腺、口唇、鼻與內眥一帶的顏面；角動脈與眼動脈的鼻背支吻合，連結內、外頸動脈系統；在下頜骨下緣、咬肌前方可摸到搏動，其靜脈走在動脈後方', 'The tonsil and soft palate, submandibular gland, lips, and the face around the nose and medial angle of the eye; the angular artery anastomoses with the dorsal nasal branch of the ophthalmic artery, linking the internal and external carotid systems; its pulse can be felt on the lower border of the mandible in front of masseter, with the facial vein lying behind the artery'),
  },
  'occipital artery': {
    來源: e('外頸動脈的後壁分支，約與顏面動脈同一高度，起於二腹肌後腹下緣', 'A posterior branch of the external carotid artery, arising at about the level of the facial artery at the lower border of the posterior belly of digastric'),
    走向: e('沿顳骨乳突內側的枕動脈溝向後上行，淺越過內頸動脈、內頸靜脈、迷走神經與副神經，舌下神經由後向前繞過其起始部；行程中被胸鎖乳突肌、頭夾肌、頭最長肌與二腹肌後腹覆蓋，之後在斜方肌與胸鎖乳突肌附著於上項線處穿出筋膜，彎曲上行於後頭皮', 'Runs backward and upward along the occipital groove on the medial side of the mastoid process of the temporal bone, crossing superficial to the internal carotid artery, internal jugular vein, vagus and accessory nerves, with the hypoglossal nerve hooking round its origin from behind forward; it is covered by sternocleidomastoid, splenius capitis, longissimus capitis and the posterior belly of digastric, then pierces the fascia at the trapezius and sternocleidomastoid attachments to the superior nuchal line and ascends tortuously in the back of the scalp'),
    主要分支: e('胸鎖乳突肌支、耳支、腦膜支、降支（與深頸動脈、橫頸動脈相吻合）與枕支', 'Sternocleidomastoid, auricular and meningeal branches, a descending branch (anastomosing with the deep cervical and transverse cervical arteries) and occipital branches'),
    供應範圍: e('後頭皮、頸後部深層肌肉、胸鎖乳突肌與乳突、硬腦膜', 'The back of the scalp, the deep muscles of the back of the neck, sternocleidomastoid, the mastoid region and the dura mater'),
  },
  'posterior auricular artery': {
    來源: e('外頸動脈的後壁分支，位於二腹肌與莖突舌骨肌上方，通常在腮腺深部或其邊緣發出', 'A posterior branch of the external carotid artery arising above digastric and stylohyoid, usually deep to or at the edge of the parotid gland'),
    走向: e('在耳廓與乳突之間向後上行，沿乳突前方抵達耳後頭皮', 'Ascends between the auricle and the mastoid process and reaches the scalp behind the ear'),
    主要分支: e('莖乳動脈（經莖乳孔入顏面神經管）、耳支、枕支與腮腺支', 'The stylomastoid artery (entering the facial canal through the stylomastoid foramen), and auricular, occipital and parotid branches'),
    供應範圍: e('耳廓後面、耳後頭皮、腮腺，以及經莖乳動脈供應中耳、乳突小房與顏面神經；與枕動脈、淺顳動脈相吻合', 'The back of the auricle, the scalp behind the ear and the parotid gland, and through the stylomastoid artery the middle ear, mastoid air cells and facial nerve; it anastomoses with the occipital and superficial temporal arteries'),
  },
  'maxillary artery': {
    來源: e('外頸動脈兩條終末支中較大的一條，在腮腺內、下頜頸後方發出', 'The larger of the two terminal branches of the external carotid artery, arising within the parotid gland behind the neck of the mandible'),
    走向: e('以外側翼肌為界分三段：下頜段起於下頜頸後方，經下頜頸深面（內側、蝶下頜韌帶外側）向前進入顳下窩；翼段沿外側翼肌的淺面或深面行走（個體有差異，以淺面較常見）；翼顎段穿過翼上頜裂進入翼顎窩', 'Divided by lateral pterygoid into three parts: the mandibular part begins behind the neck of the mandible and passes forward deep (medial) to the neck, lateral to the sphenomandibular ligament, into the infratemporal fossa; the pterygoid part runs on the superficial or deep surface of lateral pterygoid (this varies between people, the superficial course being more common); the pterygopalatine part passes through the pterygomaxillary fissure into the pterygopalatine fossa'),
    主要分支: e('下頜段：深耳動脈、前鼓室動脈、中腦膜動脈（經棘孔入顱）、下齒槽動脈、副腦膜動脈；翼段：咬肌動脈、深顳動脈、翼肌支、頰動脈；翼顎段：上牙槽後動脈、眶下動脈、降顎動脈、翼管動脈、咽支與蝶顎動脈', 'Mandibular part: deep auricular, anterior tympanic, middle meningeal (entering the skull through the foramen spinosum), inferior alveolar and accessory meningeal arteries; pterygoid part: masseteric, deep temporal, pterygoid and buccal branches; pterygopalatine part: posterior superior alveolar, infraorbital, descending palatine, artery of the pterygoid canal, pharyngeal and sphenopalatine arteries'),
    供應範圍: e('深層顏面：上下頜骨與牙齒、咀嚼肌、鼻腔與硬顎、軟顎、硬腦膜（中腦膜動脈）與中耳', 'The deep face: the jaws and teeth, the muscles of mastication, the nasal cavity and hard and soft palate, the dura mater (middle meningeal artery) and the middle ear'),
  },
  'superficial temporal artery': {
    來源: e('外頸動脈兩條終末支中較小的一條，在腮腺內、下頜頸後方發出，可視為外頸動脈的延續', 'The smaller terminal branch of the external carotid artery, arising within the parotid gland behind the neck of the mandible and seen as its continuation'),
    走向: e('向上越過顴弓根部，在耳屏前方上行，耳顳神經走在其後方；約在顴弓上方五公分處（高度因人而異）分為額支與頂支', 'Ascends across the root of the zygomatic arch in front of the tragus, with the auriculotemporal nerve lying behind it, and divides about 5 cm above the arch into frontal and parietal branches'),
    主要分支: e('橫面動脈（在腮腺內發出，走在顴弓下方與腮腺管上方）、中顳動脈、顴眶動脈、前耳支，終支為額支與頂支', 'The transverse facial artery (given off within the parotid gland and running below the zygomatic arch and above the parotid duct), middle temporal, zygomatico-orbital and anterior auricular branches, ending as the frontal and parietal branches'),
    供應範圍: e('顳部與額頂部頭皮、耳廓前部、顳肌與顏面側部；在耳屏前方可摸到搏動，與眼動脈、後耳動脈、枕動脈的分支相吻合', 'The scalp of the temporal, frontal and parietal regions, the front of the auricle, temporalis and the side of the face; its pulse can be felt in front of the tragus, and it anastomoses with branches of the ophthalmic, posterior auricular and occipital arteries'),
  },
});
// ===== HN-EC end =====

// ===== HN-A1 begin: root of the neck — vessels, cervical vertebrae, ligaments, raphes, thymus, oesophagus, sympathetic trunk (card batch HN-A1). Standard anatomy only; a field we are not sure of stays out. =====
Object.assign(CARD_EXTRAS, {
  'brachiocephalic trunk': {
    來源: e('主動脈弓凸側的第一條分支，起自胸骨柄後方的上縱隔；只有右側有此幹，左側的總頸動脈與左鎖骨下動脈直接由主動脈弓發出', 'The first branch from the convexity of the aortic arch, arising in the superior mediastinum behind the manubrium; it exists on the right only, the left common carotid and left subclavian arteries arising directly from the arch'),
    走向: e('向右上斜行，約長四至五公分，前方有左頭臂靜脈與胸腺殘餘，後方為氣管，右側為右頭臂靜脈；到右胸鎖關節後方分為兩支', 'Runs obliquely up and to the right for about 4 to 5 cm, with the left brachiocephalic vein and thymic remnants in front, the trachea behind and the right brachiocephalic vein to its right; it divides behind the right sternoclavicular joint'),
    主要分支: e('右鎖骨下動脈與右總頸動脈；偶有最下甲狀腺動脈自幹發出，也可起自主動脈弓或右總頸動脈', 'The right subclavian artery and the right common carotid artery; occasionally a thyroidea ima artery arises from the trunk, and it may also arise from the aortic arch or the right common carotid artery'),
    供應範圍: e('右頭頸部與右上肢（經兩條終支）', 'The right side of the head and neck and the right upper limb, through its two terminal branches'),
  },
  'internal thoracic artery': {
    來源: e('鎖骨下動脈第一段的下壁，與甲狀頸動脈幹的起點相對', 'From the inferior surface of the first part of the subclavian artery, opposite the origin of the thyrocervical trunk'),
    走向: e('向下經鎖骨下靜脈後方進入胸腔，在前胸壁內側沿胸骨外側緣約一公分處下行；上段貼著壁胸膜、位於肋軟骨深面，下段在胸橫肌淺面；約在第六肋間隙分為兩終支', 'Passes down behind the subclavian vein into the thorax and descends about 1 cm lateral to the sternal border; its upper part lies against the parietal pleura deep to the costal cartilages and its lower part superficial to transversus thoracis; it divides into its two terminal branches at about the sixth intercostal space'),
    主要分支: e('心包膜膈動脈、胸骨支、穿通支、前肋間支、縱隔支與胸腺支；終支為肌膈動脈與上腹壁動脈', 'Pericardiophrenic artery, sternal, perforating, anterior intercostal, mediastinal and thymic branches; its terminal branches are the musculophrenic and superior epigastric arteries'),
    供應範圍: e('前胸壁、乳房、心包、橫膈與胸腺，並經上腹壁動脈到達腹直肌', 'The anterior chest wall, breast, pericardium, diaphragm and thymus, and through the superior epigastric artery the rectus abdominis'),
  },
  'suprascapular artery': {
    來源: e('通常起自甲狀頸動脈幹，有時直接起自鎖骨下動脈，少數起自內胸動脈', 'Usually from the thyrocervical trunk; sometimes directly from the subclavian artery and rarely from the internal thoracic artery'),
    走向: e('橫越前斜角肌與膈神經的前方，在鎖骨後方沿肩胛舌骨肌下腹行向外側；越過肩胛上橫韌帶的上方進入棘上窩，繞過肩胛頸的棘盂切跡進入棘下窩', 'Crosses in front of scalenus anterior and the phrenic nerve and runs laterally behind the clavicle along the inferior belly of omohyoid; it passes over the superior transverse scapular ligament into the supraspinous fossa and winds around the spinoglenoid notch into the infraspinous fossa'),
    主要分支: e('胸鎖乳突肌支、肩峰支、棘上與棘下肌支，並發出關節支；在肩胛頸處與旋肩胛動脈、頸橫動脈降支相吻合', 'Sternocleidomastoid and acromial branches, branches to supraspinatus and infraspinatus and articular branches; it anastomoses with the circumflex scapular artery and the descending branch of the transverse cervical artery around the scapular neck'),
    供應範圍: e('棘上肌、棘下肌、肩胛骨與肩關節，並與周圍動脈構成肩胛周圍吻合', 'Supraspinatus, infraspinatus, the scapula and the shoulder joint, forming the scapular anastomosis with neighbouring arteries'),
  },
  'thyrocervical trunk': {
    來源: e('鎖骨下動脈第一段的前上壁，在前斜角肌內側緣附近、椎動脈起點外側發出', 'From the front of the first part of the subclavian artery, near the medial border of scalenus anterior and lateral to the origin of the vertebral artery'),
    走向: e('非常短（約一公分），向上發出後即分為多條分支；其中頸橫動脈與肩胛上動脈向外橫越前斜角肌與膈神經的前方，膈神經貼在前斜角肌前面、位於這兩條動脈後方', 'A very short trunk (about 1 cm) that divides almost at once into several branches; of these, the transverse cervical and suprascapular arteries pass laterally in front of scalenus anterior and the phrenic nerve, which lies on the front of scalenus anterior behind them'),
    主要分支: e('甲狀腺下動脈（頸升動脈多由此發出）、頸橫動脈與肩胛上動脈', 'The inferior thyroid artery (the ascending cervical artery usually arises from it), the transverse cervical artery and the suprascapular artery'),
    供應範圍: e('甲狀腺、喉與氣管下部、食道頸段、頸後三角與肩胛區的肌肉，並由頸升動脈供應頸部深層肌與脊髓', 'The thyroid gland, lower larynx and trachea, cervical oesophagus, the muscles of the posterior triangle and scapular region, and through the ascending cervical artery the deep neck muscles and spinal cord'),
  },
  'brachiocephalic vein': {
    來源: e('由同側的鎖骨下靜脈與內頸靜脈在胸鎖關節後方匯合而成（靜脈角）', 'Formed behind the sternoclavicular joint by the union of the subclavian and internal jugular veins of the same side (the venous angle)'),
    走向: e('右側短而幾乎垂直下行；左側長約六公分，斜越過主動脈弓三條大分支的前方到達右側；兩條在右第一肋軟骨下緣後方匯成上腔靜脈', 'The right vein is short and runs almost vertically down; the left is about 6 cm long and crosses obliquely in front of the three great branches of the aortic arch to reach the right side; the two unite behind the lower border of the right first costal cartilage to form the superior vena cava'),
    主要分支: e('椎靜脈、甲狀腺下靜脈、內胸靜脈、最上肋間靜脈與胸腺靜脈；左側還有心包靜脈與支氣管靜脈', 'Vertebral, inferior thyroid, internal thoracic, supreme intercostal and thymic veins, with pericardial and bronchial tributaries on the left'),
    引流範圍: e('頭頸、上肢與上胸壁的靜脈血，匯入上腔靜脈', 'Venous blood from the head and neck, upper limb and upper chest wall, which passes on into the superior vena cava'),
  },
  'subclavian vein': {
    來源: e('為腋靜脈在第一肋外側緣處的延續', 'The continuation of the axillary vein at the outer border of the first rib'),
    走向: e('在第一肋上方、前斜角肌的前方經過，前斜角肌將它與後方的鎖骨下動脈隔開，膈神經貼在前斜角肌前面、位於靜脈後方；繞過鎖骨後方行向內側，在胸鎖關節後方與內頸靜脈匯合；左側的胸導管與右側的右淋巴導管注入靜脈角', 'Passes over the first rib in front of scalenus anterior, which separates it from the subclavian artery behind, while the phrenic nerve lies on the front of scalenus anterior behind the vein; it runs medially behind the clavicle and joins the internal jugular vein behind the sternoclavicular joint; the thoracic duct on the left and the right lymphatic duct on the right enter at the venous angle'),
    主要分支: e('頸外靜脈、肩胛背靜脈（偶有頸前靜脈）', 'The external jugular and dorsal scapular veins (occasionally the anterior jugular vein)'),
    引流範圍: e('上肢的全部靜脈血，以及頸部淺層與肩部一部分的血液', 'All the venous blood of the upper limb, with part of that from the superficial neck and shoulder'),
  },
  'superior vena cava': {
    來源: e('由左、右頭臂靜脈在右第一肋軟骨下緣後方匯合而成', 'Formed by the union of the left and right brachiocephalic veins behind the lower border of the right first costal cartilage'),
    走向: e('在上縱隔右側垂直下行，約七公分；上半段在心包外，下半段被心包包裹；在右第三肋軟骨高度注入右心房上部，奇靜脈在其進入心包前由後方注入', 'Descends vertically on the right side of the superior mediastinum for about 7 cm; its upper half lies outside the pericardium and its lower half is enclosed by it; it opens into the upper right atrium at the level of the right third costal cartilage, the azygos vein joining it from behind just before it enters the pericardium'),
    主要分支: e('左、右頭臂靜脈與奇靜脈', 'The left and right brachiocephalic veins and the azygos vein'),
    引流範圍: e('頭、頸、上肢與胸壁上部的靜脈血，回流右心房', 'Venous blood of the head, neck, upper limbs and upper chest wall, returning it to the right atrium'),
  },
  'suprascapular vein': {
    來源: e('起自肩胛區，伴隨肩胛上動脈的小靜脈（常為兩條）', 'Small veins (often two) arising in the scapular region and accompanying the suprascapular artery'),
    走向: e('自棘上窩與棘下窩收集血液，越過肩胛上橫韌帶，沿鎖骨後方向內行', 'Collect blood from the supraspinous and infraspinous fossae, pass over the superior transverse scapular ligament and run medially behind the clavicle'),
    主要分支: e('棘上、棘下肌的肌支與肩峰區的小靜脈', 'Muscular veins from supraspinatus and infraspinatus and small veins from the acromial region'),
    引流範圍: e('棘上肌、棘下肌與肩胛區，通常匯入頸外靜脈，或注入鎖骨下靜脈，也可入頸橫靜脈或內頸靜脈', 'Supraspinatus, infraspinatus and the scapular region; it usually ends in the external jugular vein or the subclavian vein, and may also enter the transverse cervical or internal jugular vein'),
  },
  'cervical vertebrae': {
    主要標誌: e('脊柱最上段，共七節（C1 至 C7），支撐頭部並保護頸段脊髓與椎動脈；椎體小而寬；橫突有橫突孔，供椎動脈與椎靜脈通過（C7 的橫突孔通常只有細小血管）；C3 至 C6 的棘突短且末端分叉；上關節突朝後上，椎孔大而呈三角形；椎體上面兩側有鉤突，形成鉤椎關節', 'The uppermost part of the vertebral column, seven vertebrae (C1 to C7), supporting the head and protecting the cervical spinal cord and the vertebral arteries; small, broad bodies; the transverse processes have foramina transversaria that transmit the vertebral artery and vein (at C7 usually only small vessels); the spines of C3 to C6 are short and bifid; the superior articular facets face backward and upward, and the vertebral foramen is large and triangular; uncinate processes on the sides of the upper body surface form the uncovertebral joints'),
    相關關節: e('相鄰椎體之間為椎間盤，後方為關節突關節，椎體側緣為鉤椎關節；C1 與枕骨相接形成寰枕關節，C1 與 C2 形成寰軸關節', 'Intervertebral discs between adjacent bodies, zygapophyseal joints behind and uncovertebral joints at the sides of the bodies; C1 meets the occipital bone at the atlanto-occipital joint and C2 at the atlanto-axial joints'),
    附著肌肉: e('橫突前結節供前斜角肌、頸長肌附著；後結節供中斜角肌、肩胛提肌（C1–C4）與頸夾肌附著；棘突供項韌帶與半棘肌、多裂肌等附著', 'The anterior tubercles of the transverse processes give attachment to scalenus anterior and longus colli, and the posterior tubercles to scalenus medius, levator scapulae (C1 to C4) and splenius cervicis; the spines give attachment to the nuchal ligament, semispinalis and multifidus'),
  },
  'anterior longitudinal ligament': {
    附著: e('寬而堅韌的纖維帶，上端附著於枕骨底部的咽結節，並與寰枕前膜相續；沿各椎體與椎間盤的前面下行，下端終止於薦骨前面', 'A broad, strong fibrous band attached above to the pharyngeal tubercle of the occipital bone and continuous with the anterior atlanto-occipital membrane; it descends over the front of the vertebral bodies and discs and ends on the front of the sacrum'),
    毗鄰: e('前方為頸長肌、咽後壁與食道（頸段）及胸主動脈；深面與椎間盤及椎體邊緣緊密相連，在椎體中部較鬆', 'In front lie longus colli, the posterior wall of the pharynx and cervical oesophagus, and below that the thoracic aorta; its deep surface is firmly bound to the discs and the margins of the vertebral bodies and more loosely to the middle of each body'),
    作用: e('限制脊柱過度後伸，並加強椎間盤前方，防止椎體相對前移', 'Limits excessive extension of the vertebral column and reinforces the front of the discs, preventing the vertebral bodies from slipping forward on one another'),
  },
  'intermediate tendon': {
    起點: e('二腹肌後腹的肌腹末端', 'The end of the muscle belly of the posterior belly of digastric'),
    走向與通道: e('向前下穿過莖突舌骨肌止點附近，以纖維筋膜環繫於舌骨體與大角交界處', 'Passes forward and downward through the insertion of stylohyoid and is held to the hyoid bone at the junction of the body and greater horn by a fibrous sling'),
    止點: e('續接二腹肌前腹，前腹止於下頜骨的二腹肌窩', 'Continues into the anterior belly of digastric, which inserts into the digastric fossa of the mandible'),
    功能: e('讓二腹肌在舌骨處轉折，如同滑車；兩腹共同收縮時下壓下頜、上提舌骨', 'Lets digastric change direction at the hyoid like a pulley; when both bellies contract together they depress the mandible and elevate the hyoid'),
  },
  'nuchal ligament': {
    附著: e('頸後部正中的矢狀位纖維彈性薄板；上端附著於枕外隆凸與枕外嵴，並連接各頸椎棘突的尖端，下端附著於第七頸椎（隆椎）棘突，向下續為棘上韌帶', 'A sagittal sheet of fibro-elastic tissue in the midline at the back of the neck; attached above to the external occipital protuberance and crest, to the tips of the cervical spines in between and below to the spine of C7, where it continues as the supraspinous ligament'),
    毗鄰: e('兩側分隔左、右後頸肌群（夾肌與半棘肌），為斜方肌與小菱形肌提供附著面；淺面僅隔皮下組織與皮膚', 'Forms a median septum between the left and right posterior neck muscles (splenius and semispinalis) and provides an attachment surface for trapezius and rhomboid minor; superficially it lies directly beneath subcutaneous tissue and skin'),
    作用: e('頸部屈曲時繃緊，限制頭頸過度前屈，同時作為肌肉的附著膜', 'Becomes taut on flexion, limiting excessive forward bending of the head and neck; it also serves as a muscular attachment membrane'),
  },
  'thymus': {
    位置: e('位於前縱隔上部、胸骨柄後方，上端可向上延伸至頸根部甲狀腺下方；由左、右兩葉組成', 'In the upper part of the anterior mediastinum behind the manubrium, its upper end sometimes reaching into the root of the neck below the thyroid; it consists of two lobes'),
    組成: e('兩葉各分為許多小葉，每小葉有外層的皮質（密集的淋巴細胞）與內層的髓質（含胸腺小體）；相對身體比例以幼年最大，青春期後逐漸退化、被脂肪取代', 'Each lobe is divided into lobules with an outer cortex packed with lymphocytes and an inner medulla containing thymic corpuscles; largest relative to body size in early childhood, it involutes after puberty and is replaced by fat'),
    毗鄰: e('前方為胸骨柄與胸骨體上部及胸骨甲狀肌起始處；後方為心包、主動脈弓、頭臂靜脈與氣管；兩側為縱隔胸膜與肺', 'In front lie the manubrium, upper body of the sternum and the origin of sternothyroid; behind are the pericardium, aortic arch, brachiocephalic veins and trachea; at the sides the mediastinal pleura and lungs'),
    血液供應: e('主要來自內胸動脈與甲狀腺下動脈的胸腺支；靜脈注入左頭臂靜脈、內胸靜脈與甲狀腺下靜脈', 'Mainly thymic branches of the internal thoracic and inferior thyroid arteries; veins drain to the left brachiocephalic, internal thoracic and inferior thyroid veins'),
    神經支配: e('迷走神經的小支與交感神經', 'Small branches of the vagus nerve and sympathetic nerves'),
    作用: e('T 淋巴細胞分化與成熟的場所，是免疫系統的中樞淋巴器官', 'The site of differentiation and maturation of T lymphocytes; a primary lymphoid organ of the immune system'),
  },
  'levator scapulae': {
    起點: e('第一至第四頸椎橫突的後結節', 'Posterior tubercles of the transverse processes of the first to fourth cervical vertebrae'),
    止點: e('肩胛骨內側緣，自肩胛上角至肩胛棘根部之間', 'The medial border of the scapula between its superior angle and the root of the spine'),
    神經支配: e('肩胛背神經（C5 根），並有 C3 與 C4 頸神經的分支', 'Dorsal scapular nerve (C5 root), with branches of the cervical nerves C3 and C4'),
    作用: e('上提肩胛骨並使肩胛下角向內旋；肩胛固定時，單側收縮使頸部向同側側屈，雙側收縮使頸部後伸', 'Elevates the scapula and rotates its inferior angle medially; with the scapula fixed, one side bends the neck to the same side and both sides extend it'),
    血液供應: e('肩胛背動脈、頸橫動脈與頸升動脈的肌支', 'The dorsal scapular artery and muscular branches of the transverse cervical and ascending cervical arteries'),
  },
  'sympathetic trunk': {
    來源: e('由脊柱兩側的一串交感神經節以神經幹相連而成，自顱底延伸到尾骨前方；節前纖維由胸髓 T1 至 L2 側角經白交通支進入', 'A chain of sympathetic ganglia joined by nerve cords on each side of the vertebral column from the skull base to the front of the coccyx; preganglionic fibres enter from the lateral horn of T1 to L2 through white rami communicantes'),
    走向: e('頸段位於頸動脈鞘的後方、椎前筋膜的前方，在頸椎橫突與頸長肌的前面，有上、中、下三個神經節（中神經節常缺）；下神經節常與第一胸神經節合成星狀神經節（頸胸神經節）；其後續為胸、腰、薦段', 'The cervical part lies behind the carotid sheath and in front of the prevertebral fascia, on the front of the transverse processes of the cervical vertebrae and longus colli, with superior, middle (often absent) and inferior ganglia; the inferior often fuses with the first thoracic ganglion as the stellate (cervicothoracic) ganglion; below it continues as the thoracic, lumbar and sacral parts'),
    主要分支: e('灰交通支（到頸神經）、頸內動脈神經叢、頸外動脈神經叢、上、中、下心神經、咽支與喉咽支', 'Grey rami communicantes (to the cervical nerves), internal and external carotid plexuses, the superior, middle and inferior cardiac nerves, and pharyngeal branches'),
    支配範圍: e('頭頸部的汗腺、豎毛肌、血管平滑肌，瞳孔開大肌與上瞼板肌，以及心臟與唾液腺等；節後纖維循動脈或隨脊神經分布', 'Sweat glands, arrector pili muscles and vascular smooth muscle of the head and neck, dilator pupillae and superior tarsal muscle, and the heart and salivary glands; postganglionic fibres follow arteries or travel with spinal nerves'),
  },
  'esophagus': {
    位置: e('始於第六頸椎高度、環狀軟骨下緣（與咽相續），在頸部位於氣管後方稍偏左，下行入胸腔經後縱隔，約在第十胸椎高度穿過橫膈食道裂孔，止於胃的賁門（全長約 25 公分：頸段約 5 公分、胸段約 18 公分、腹段約 1–2 公分）', 'Begins at the level of C6 at the lower border of the cricoid cartilage, where it continues from the pharynx; in the neck it lies behind the trachea, slightly to the left, then descends through the posterior mediastinum and passes the oesophageal hiatus of the diaphragm at about T10 to end at the cardia of the stomach (about 25 cm in all: cervical part about 5 cm, thoracic part about 18 cm, abdominal part about 1 to 2 cm)'),
    組成: e('肌性管道：上三分之一為骨骼肌，中段混合，下三分之一為平滑肌；內面襯複層鱗狀上皮，外層頸段與胸段為外膜，沒有漿膜', 'A muscular tube: striated muscle in the upper third, mixed in the middle and smooth muscle in the lower third; lined by stratified squamous epithelium, with an adventitia rather than a serosa in the neck and thorax'),
    毗鄰: e('頸段：前方為氣管，兩側為甲狀腺側葉與頸總動脈，喉返神經在氣管食道溝內上行，後方為椎前筋膜與頸椎；胸段：前方為氣管、左主支氣管與心包，後方為胸椎與胸主動脈，左側為主動脈弓', 'Cervical part: the trachea lies in front, the thyroid lobes and common carotid arteries at the sides, the recurrent laryngeal nerves ascend in the tracheo-oesophageal groove and the prevertebral fascia and cervical spine lie behind; thoracic part: the trachea, left main bronchus and pericardium lie in front, the thoracic vertebrae and descending aorta behind and the aortic arch to the left'),
    血液供應: e('頸段由甲狀腺下動脈供應，胸段由胸主動脈的食道支與支氣管動脈供應，腹段由左胃動脈與下膈動脈供應；靜脈流向甲狀腺下靜脈、奇靜脈與左胃靜脈', 'The cervical part is supplied by the inferior thyroid artery, the thoracic part by oesophageal branches of the thoracic aorta and bronchial arteries and the abdominal part by the left gastric and inferior phrenic arteries; veins drain to the inferior thyroid, azygos and left gastric veins'),
    神經支配: e('迷走神經（含喉返神經）與交感神經幹的分支，構成食道神經叢', 'Vagus nerves (including the recurrent laryngeal nerves) and branches of the sympathetic trunk, forming the oesophageal plexus'),
    作用: e('以蠕動把食團由咽輸送到胃；上、下端各有括約肌（上食道括約肌與下食道括約肌）防止逆流', 'Carries the swallowed bolus from the pharynx to the stomach by peristalsis; sphincters at the upper and lower ends (upper and lower oesophageal sphincters) prevent reflux'),
  },
  'skin': {
    位置: e('頭頸部的體表覆蓋層；頭皮、顏面、耳與頸部皮膚的厚度與附屬構造各不相同，眼瞼的最薄，後頸與頭皮的較厚', 'The outer covering of the head and neck; its thickness and appendages vary between scalp, face, ear and neck, the eyelids being thinnest and the nape and scalp thicker'),
    組成: e('表皮（角化的複層鱗狀上皮）與真皮兩層，下方為皮下組織；含毛囊、皮脂腺與汗腺；頭皮有五層（皮膚、皮下組織、帽狀腱膜、疏鬆結締組織、骨膜）', 'Epidermis (keratinised stratified squamous epithelium) and dermis, with the subcutaneous tissue beneath; contains hair follicles, sebaceous and sweat glands; the scalp has five layers (skin, connective tissue, aponeurosis, loose areolar tissue and pericranium)'),
    毗鄰: e('下方依部位而異：頭皮下是帽狀腱膜，顏面下是表情肌與其筋膜，頸部下是頸闊肌與淺筋膜', 'The underlying structures vary: the epicranial aponeurosis beneath the scalp, the muscles of facial expression and their fascia beneath the face and the platysma and superficial fascia in the neck'),
    血液供應: e('來自頸內、外動脈的分支：顏面動脈、淺顳動脈、枕動脈、後耳動脈、眶上動脈與滑車上動脈等，吻合豐富；靜脈大致與動脈伴行', 'From branches of the internal and external carotid arteries, such as the facial, superficial temporal, occipital, posterior auricular, supraorbital and supratrochlear arteries, with rich anastomoses; the veins mostly accompany the arteries'),
    神經支配: e('顏面大部分皮膚為三叉神經的三條分支，下頜角由耳大神經支配；後頭皮與頸部皮膚為頸神經叢（C2–C4）與頸神經後支；汗腺與豎毛肌由交感神經支配', 'Most facial skin by the three divisions of the trigeminal nerve, with the angle of the mandible supplied by the great auricular nerve; the back of the scalp and the neck by the cervical plexus (C2–C4) and the dorsal rami of the cervical nerves; sweat glands and arrector pili by sympathetic fibres'),
    作用: e('保護、感覺、調節體溫、防止水分流失，並藉維生素 D 合成參與代謝', 'Protection, sensation, temperature regulation, prevention of water loss and, through vitamin D synthesis, a metabolic role'),
  },
});
CARD_EXTRAS['seventh cervical vertebra'] = {
  主要標誌: e('頸胸交界處，頸椎中最下的一節；頸部屈曲時，後頸部正中最明顯隆起的骨突即是其棘突（隆椎）；棘突特別長，近乎水平，末端不分叉而有結節，體表易於觸及，供項韌帶附著；橫突較大，橫突孔小，通常只有副椎靜脈通過；椎體形態接近胸椎', 'At the cervicothoracic junction, the lowest cervical vertebra; its spine forms the most obvious bony projection at the back of the neck when the neck is flexed (vertebra prominens); a particularly long, nearly horizontal spine that is not bifid but ends in a tubercle, easily palpated and giving attachment to the nuchal ligament; large transverse processes with small transverse foramina, usually transmitting only the accessory vertebral vein; the body resembles that of a thoracic vertebra'),
  相關關節: CERVICAL.相關關節,
  附著肌肉: e('棘突有斜方肌、菱形肌與夾肌的附著，並有項韌帶下端；橫突後結節供中斜角肌附著，前結節不明顯', 'The spine gives attachment to trapezius, the rhomboids and splenius, together with the lower end of the nuchal ligament; the posterior tubercle of the transverse process gives attachment to scalenus medius, the anterior tubercle being indistinct'),
};
CARD_EXTRAS['vertebra prominens (c7)'] = CARD_EXTRAS['seventh cervical vertebra'];
CARD_EXTRAS['brachiocephalic artery'] = CARD_EXTRAS['brachiocephalic trunk'];
CARD_EXTRAS['cricothyroid ligament'] = CARD_EXTRAS['median cricothyroid ligament'];
CARD_EXTRAS['lobe of thymus'] = CARD_EXTRAS['thymus'];
// ===== HN-A1 end =====
// ===== AB-A2 begin: paired abdominal arteries, iliac and abdominal-wall arteries, lumbar plexus nerves (card batch AB-A2). Standard anatomy only; a field we are not sure of stays out. =====
Object.assign(CARD_EXTRAS, {
  'thoracic aorta': {
    來源: e('主動脈弓的延續，在第四胸椎下緣左側開始', 'The continuation of the aortic arch, beginning on the left side at the lower border of the fourth thoracic vertebra'),
    走向: e('在後縱隔內沿脊柱左前方下行，逐漸移到中線，約在第十二胸椎高度穿過橫膈的主動脈裂孔，之後改稱腹主動脈', 'Descends in the posterior mediastinum in front of and to the left of the vertebral column, drifting toward the midline, and passes through the aortic hiatus of the diaphragm at about T12, where it becomes the abdominal aorta'),
    主要分支: e('壁支：後肋間動脈（第三至第十一對）、肋下動脈、上膈動脈；臟支：支氣管動脈、食道動脈、縱隔支與心包支', 'Parietal: the posterior intercostal arteries (third to eleventh), the subcostal artery and the superior phrenic arteries; visceral: bronchial, oesophageal, mediastinal and pericardial branches'),
    供應範圍: e('胸壁、縱隔內臟（氣管支氣管樹、食道、心包）與橫膈上面；肋間動脈與內胸動脈的前肋間支相吻合', 'The chest wall, the mediastinal viscera (bronchial tree, oesophagus, pericardium) and the upper surface of the diaphragm; the intercostal arteries anastomose with the anterior intercostal branches of the internal thoracic artery'),
  },
  'inferior phrenic artery': {
    來源: e('腹主動脈，在橫膈主動脈裂孔下方、腹腔幹起點附近發出；常與腹腔幹共同起始，有時起自腎動脈', 'The abdominal aorta just below the aortic hiatus, close to the origin of the celiac trunk; often it arises with the celiac trunk from a common origin, and sometimes from the renal artery'),
    走向: e('左、右各一，沿橫膈下面向外上行，經過腎上腺的上方', 'One on each side; ascends laterally along the under surface of the diaphragm, passing above the suprarenal gland'),
    主要分支: e('上腎上腺動脈（數條小支）；右側下膈動脈經下腔靜脈後方，左側經食道裂孔後外側，並發細支到食道下段；終末分成內側支與外側支', 'The superior suprarenal arteries (several small twigs); the right passes behind the inferior vena cava and the left behind and lateral to the oesophageal hiatus, with twigs to the lower oesophagus; it ends as medial and lateral branches'),
    供應範圍: e('橫膈下面，並以上腎上腺動脈供應腎上腺上部；與肌膈動脈、心包膜膈動脈與肋間動脈相吻合', 'The under surface of the diaphragm, and through the superior suprarenal arteries the upper part of the suprarenal gland; it anastomoses with the musculophrenic, pericardiacophrenic and intercostal arteries'),
  },
  'superior suprarenal artery': {
    來源: e('下膈動脈，通常為數條細小分支', 'The inferior phrenic artery, usually as several small branches'),
    走向: e('由橫膈下面向下，到達腎上腺上緣與上部', 'Runs down from the under surface of the diaphragm to the upper border and upper part of the suprarenal gland'),
    主要分支: e('在腺體被膜下分成許多細支', 'Splits into many small twigs beneath the capsule of the gland'),
    供應範圍: e('腎上腺的上部，與中、下腎上腺動脈在腺內相吻合', 'The upper part of the suprarenal gland, anastomosing within the gland with the middle and inferior suprarenal arteries'),
  },
  'middle suprarenal artery': {
    來源: e('腹主動脈側壁，約在上腸繫膜動脈起點的高度發出', 'The side of the abdominal aorta at about the level of the origin of the superior mesenteric artery'),
    走向: e('短而橫向外行，越過橫膈腳，直接到達腎上腺的內側面', 'Runs a short, transverse course outward across the crus of the diaphragm to the medial surface of the suprarenal gland'),
    主要分支: e('進入腺體後分成細支，與上、下腎上腺動脈相連', 'Divides into small twigs on entering the gland, joining the superior and inferior suprarenal arteries'),
    供應範圍: e('腎上腺的中部（內側面）', 'The middle part (medial surface) of the suprarenal gland'),
  },
  'inferior suprarenal artery': {
    來源: e('腎動脈，在其靠近起點處發出', 'The renal artery, near its origin'),
    走向: e('由腎動脈向上行至腎上腺的下部', 'Passes upward from the renal artery to the lower part of the suprarenal gland'),
    主要分支: e('在腺體下部分成細支，與中、上腎上腺動脈相吻合', 'Breaks into small twigs in the lower part of the gland, anastomosing with the middle and superior suprarenal arteries'),
    供應範圍: e('腎上腺的下部；腎上腺因此由三組動脈（來自下膈動脈、腹主動脈與腎動脈）共同供血', 'The lower part of the suprarenal gland; the gland therefore receives blood from three sources (the inferior phrenic artery, the aorta and the renal artery)'),
  },
  'renal artery': {
    來源: e('腹主動脈側壁，約在第一與第二腰椎之間（上腸繫膜動脈起點下方）發出，左右各一，起點高度略有差異（右側常略低）', 'The side of the abdominal aorta at about the L1–L2 level, just below the origin of the superior mesenteric artery; one on each side, the level differing slightly (the right often a little lower)'),
    走向: e('橫向外行，經橫膈腳與腰大肌前方走向腎門；右腎動脈較長，從下腔靜脈後方通過；兩側的腎靜脈都位於腎動脈前方', 'Runs transversely outward in front of the diaphragmatic crus and psoas major to the hilum of the kidney; the right renal artery is longer and passes behind the inferior vena cava; on both sides the renal vein lies in front of the artery'),
    主要分支: e('下腎上腺動脈與輸尿管支，在腎門附近分成前支與後支，前支分出尖、上前、中前、下前四段，後支成為後段，共五條節段動脈', 'The inferior suprarenal artery and ureteric branches; near the hilum it divides into anterior and posterior divisions, the anterior division giving the apical, upper anterior, middle anterior and lower anterior segmental arteries and the posterior division becoming the posterior segmental artery, five in all'),
    供應範圍: e('腎臟、腎盂與輸尿管上段，並以下腎上腺動脈供應腎上腺下部；節段動脈屬終動脈，彼此之間沒有吻合', 'The kidney, renal pelvis and upper ureter, and through the inferior suprarenal artery the lower part of the suprarenal gland; the segmental arteries are end arteries without anastomoses between them'),
  },
  'gonadal artery': {
    來源: e('腹主動脈前外側壁，在腎動脈起點稍下方（約第二腰椎高度）發出，左右各一；男性稱睪丸動脈，女性稱卵巢動脈', 'The anterolateral wall of the abdominal aorta just below the renal arteries (about L2), one on each side; called the testicular artery in men and the ovarian artery in women'),
    走向: e('在腹膜後沿腰大肌前面斜向外下行，在前方越過輸尿管與外髂血管。男性續行至腹股溝深環，穿腹股溝管進入精索，下達陰囊；女性越過骨盆緣進入骨盆，行於卵巢懸韌帶（骨盆漏斗韌帶）內，到達卵巢與輸卵管', 'Descends obliquely outward behind the peritoneum on psoas major, crossing in front of the ureter and the external iliac vessels. In men it reaches the deep inguinal ring, traverses the inguinal canal in the spermatic cord and descends to the scrotum; in women it crosses the pelvic brim and runs in the suspensory ligament of the ovary (infundibulopelvic ligament) to the ovary and uterine tube'),
    主要分支: e('輸尿管支；男性有附睪支與睪丸支；女性有卵巢支與輸卵管支，並與子宮動脈的卵巢支相吻合', 'Ureteric branches; in men epididymal and testicular branches; in women ovarian and tubal branches, anastomosing with the ovarian branch of the uterine artery'),
    供應範圍: e('男性：睪丸與附睪；女性：卵巢與輸卵管外側部。生殖腺在胚胎期起自腹腔高處，下降時帶著這條動脈，所以起點遠高於器官', 'In men the testis and epididymis; in women the ovary and the lateral part of the uterine tube. The gonad develops high in the abdomen and carries its artery down with it, which is why the origin lies far above the organ'),
  },
  'common iliac artery': {
    來源: e('腹主動脈，約在第四腰椎高度偏左分成左、右總髂動脈', 'The abdominal aorta, which divides at about L4, slightly to the left of the midline, into the left and right common iliac arteries'),
    走向: e('向外下斜行，沿腰大肌內側緣，到骨盆緣（約薦髂關節前方）分成內髂動脈與外髂動脈；右側較左側長，輸尿管在分叉處前方越過', 'Runs obliquely down and outward along the medial border of psoas major and divides at the pelvic brim, in front of the sacroiliac joint, into the internal and external iliac arteries; the right is longer than the left, and the ureter crosses in front of the bifurcation'),
    主要分支: e('通常只有終末分支（內髂動脈與外髂動脈），另有細小分支到輸尿管與腰大肌', 'Normally only its terminal branches (internal and external iliac arteries), with small twigs to the ureter and psoas major'),
    供應範圍: e('作為通往骨盆與下肢的幹道，間接供應骨盆內臟、臀部與下肢', 'A trunk to the pelvis and lower limb, supplying the pelvic viscera, the gluteal region and the lower limb through its two branches'),
  },
  'internal iliac artery': {
    來源: e('總髂動脈，在骨盆緣、薦髂關節前方分出', 'The common iliac artery, at the pelvic brim in front of the sacroiliac joint'),
    走向: e('向後內下進入骨盆，行程約四公分，到坐骨大孔上緣附近分成前幹與後幹；輸尿管與其前方相鄰', 'Passes down and back into the pelvis for about 4 cm and divides near the upper edge of the greater sciatic foramen into anterior and posterior divisions; the ureter lies in front of it'),
    主要分支: e('後幹：髂腰動脈、外側薦動脈、上臀動脈；前幹：臍動脈（發出上膀胱動脈）、閉孔動脈、下膀胱動脈（女性為陰道動脈）、中直腸動脈、子宮動脈（僅女性）、內陰動脈與下臀動脈', 'Posterior division: iliolumbar, lateral sacral and superior gluteal arteries; anterior division: umbilical (giving the superior vesical), obturator, inferior vesical (vaginal in women), middle rectal, uterine (women only), internal pudendal and inferior gluteal arteries'),
    供應範圍: e('骨盆壁與骨盆內臟、臀部、會陰與大腿內側肌群；是骨盆的主要動脈', 'The pelvic wall and viscera, the gluteal region, the perineum and the medial thigh muscles; the main artery of the pelvis'),
  },
  'external iliac artery': {
    來源: e('總髂動脈，在骨盆緣、薦髂關節前方分出，與內髂動脈同一高度', 'The common iliac artery, at the pelvic brim in front of the sacroiliac joint, at the same point as the internal iliac artery'),
    走向: e('沿腰大肌內側緣向外下方行走，在髂筋膜之下、腹膜之後，到腹股溝韌帶中點深面，在約髂前上棘與恥骨聯合連線的中點（腹股溝中點）進入大腿成為股動脈', 'Runs down and outward along the medial border of psoas major beneath the peritoneum, and passes under the inguinal ligament at about the mid-inguinal point (midway between the anterior superior iliac spine and the pubic symphysis) into the thigh, where it becomes the femoral artery'),
    主要分支: e('下腹壁動脈與深旋髂動脈，兩者都在腹股溝韌帶上方不遠處發出', 'The inferior epigastric and deep circumflex iliac arteries, both arising just above the inguinal ligament'),
    供應範圍: e('下腹壁與髂窩區，並延續為下肢的主要動脈', 'The lower abdominal wall and iliac region, and it continues as the main artery of the lower limb'),
  },
  'inferior epigastric artery': {
    來源: e('外髂動脈，在腹股溝韌帶上方、腹股溝深環的內側發出', 'The external iliac artery just above the inguinal ligament, medial to the deep inguinal ring'),
    走向: e('在腹股溝深環的內側向上內行，穿過腹橫筋膜，在弓狀線處由腹直肌後面（腹橫筋膜與肌肉之間）進入腹直肌鞘上行，約在臍附近與上腹壁動脈吻合；此動脈本身構成腹股溝三角（海氏三角）的外側界', 'Runs up and inward on the medial side of the deep inguinal ring, pierces the transversalis fascia, enters the rectus sheath at the arcuate line, ascending behind rectus abdominis (between the transversalis fascia and the muscle) and anastomosing with the superior epigastric artery near the umbilicus; the artery itself forms the lateral boundary of the inguinal triangle'),
    主要分支: e('提睪肌動脈（女性為子宮圓韌帶動脈）、恥骨支（與閉孔動脈的恥骨支相吻合），以及肌支與皮支', 'The cremasteric artery (the artery of the round ligament in women), a pubic branch (anastomosing with the pubic branch of the obturator artery), and muscular and cutaneous branches'),
    供應範圍: e('腹直肌與其表面皮膚、下腹壁肌，以及精索被膜；與上腹壁動脈連成內胸動脈與外髂動脈之間的吻合通路', 'Rectus abdominis and the overlying skin, the lower abdominal wall muscles and the coverings of the spermatic cord; with the superior epigastric artery it forms an anastomotic route between the internal thoracic and external iliac arteries'),
  },
  'deep circumflex iliac artery': {
    來源: e('外髂動脈外側壁，約與下腹壁動脈相對的高度發出', 'The lateral wall of the external iliac artery, at about the level opposite the origin of the inferior epigastric artery'),
    走向: e('沿腹股溝韌帶深面外上行至髂前上棘，再沿髂脊內唇向後，先行於髂筋膜與腹橫筋膜之間，約在髂脊中部穿腹橫肌，之後行於腹橫肌與腹內斜肌之間', 'Runs outward and upward behind the inguinal ligament to the anterior superior iliac spine, then backward along the inner lip of the iliac crest, first between the iliac fascia and the transversalis fascia, piercing transversus abdominis about the middle of the crest and then running between transversus abdominis and internal oblique'),
    主要分支: e('升支（向上走在腹橫肌與腹內斜肌之間）與沿髂脊的終末支', 'An ascending branch (between transversus abdominis and internal oblique) and terminal branches along the iliac crest'),
    供應範圍: e('髂肌與下外側腹壁肌，並與髂腰動脈、旋股外側動脈與上臀動脈相吻合', 'Iliacus and the lower lateral abdominal wall muscles, anastomosing with the iliolumbar, lateral circumflex femoral and superior gluteal arteries'),
  },
  'superficial epigastric artery': {
    來源: e('股動脈，在腹股溝韌帶下方約一公分處自前壁發出', 'The femoral artery, from its front wall about 1 cm below the inguinal ligament'),
    走向: e('穿過篩狀筋膜，越過腹股溝韌帶，在腹壁淺筋膜內向臍的方向上行', 'Pierces the cribriform fascia, crosses the inguinal ligament and ascends in the superficial fascia of the abdominal wall toward the umbilicus'),
    主要分支: e('皮支與淺淋巴結支，細支與對側及下腹壁動脈的分支相吻合', 'Cutaneous and superficial lymph node branches, with small twigs anastomosing with those of the opposite side and of the inferior epigastric artery'),
    供應範圍: e('下腹部皮膚與皮下組織，以及腹股溝淺淋巴結', 'The skin and subcutaneous tissue of the lower abdomen, and the superficial inguinal lymph nodes'),
  },
  'superior epigastric artery': {
    來源: e('內胸動脈的兩條終末支之一，在第六肋軟骨的高度分出（另一支為肌膈動脈）', 'One of the two terminal branches of the internal thoracic artery, arising at the level of the sixth costal cartilage (the other is the musculophrenic artery)'),
    走向: e('穿過橫膈的胸肋三角（胸骨與肋部之間的縫隙）進入腹直肌鞘，行於腹直肌後面向下，並在肌肉內與下腹壁動脈吻合', 'Passes through the sternocostal gap of the diaphragm into the rectus sheath and descends behind rectus abdominis, anastomosing within the muscle with the inferior epigastric artery'),
    主要分支: e('肌支、膈支與穿出腹直肌的皮支', 'Muscular and diaphragmatic branches and cutaneous branches that pierce rectus abdominis'),
    供應範圍: e('腹直肌上部、上腹壁的皮膚與腹膜，並有細支到橫膈；與下腹壁動脈、肌膈動脈相吻合', 'The upper part of rectus abdominis, the skin and peritoneum of the upper abdominal wall, with twigs to the diaphragm; it anastomoses with the inferior epigastric and musculophrenic arteries'),
  },
  'musculophrenic artery': {
    來源: e('內胸動脈的外側終末支，在第六肋軟骨附近分出', 'The lateral terminal branch of the internal thoracic artery, arising near the sixth costal cartilage'),
    走向: e('沿肋弓內面向外下行，位於橫膈起點與肋軟骨之間，在第八或第九肋軟骨處穿過橫膈，到達腹壁', 'Runs outward and downward along the inner side of the costal margin, between the origin of the diaphragm and the costal cartilages, and pierces the diaphragm at the eighth or ninth costal cartilage to reach the abdominal wall'),
    主要分支: e('前肋間動脈（到第七至第九肋間隙）、膈支與腹壁肌支', 'Anterior intercostal arteries (to the seventh to ninth intercostal spaces), diaphragmatic branches and branches to the abdominal wall muscles'),
    供應範圍: e('下部肋間肌、橫膈與上外側腹壁；與下膈動脈、上腹壁動脈與深旋髂動脈相吻合', 'The lower intercostal muscles, the diaphragm and the upper lateral abdominal wall; it anastomoses with the inferior phrenic, superior epigastric and deep circumflex iliac arteries'),
  },
  'femoral artery': {
    來源: e('外髂動脈的延續，在腹股溝韌帶深面、約髂前上棘與恥骨聯合連線的中點（腹股溝中點）進入大腿後改稱股動脈', 'The continuation of the external iliac artery, named femoral where it passes under the inguinal ligament at about the midpoint between the anterior superior iliac spine and the pubic symphysis (the mid-inguinal point)'),
    走向: e('與腹部有關的是起始段：在股鞘內、股神經的內側、股靜脈的外側，經過股三角下行，供應下腹壁淺層的分支都在這一段發出', 'The part relevant to the abdomen is its beginning: it lies in the femoral sheath, medial to the femoral nerve and lateral to the femoral vein, and descends through the femoral triangle; the branches to the superficial lower abdominal wall arise here'),
    主要分支: e('腹壁相關：淺腹壁動脈與淺旋髂動脈；另有外陰淺、深動脈與股深動脈，後續沿大腿下行', 'Related to the abdominal wall: the superficial epigastric and superficial circumflex iliac arteries; also the superficial and deep external pudendal arteries and the deep femoral artery, which continue down the thigh'),
    供應範圍: e('下腹壁淺層、外生殖器前部與下肢；在腹股溝中點下方可摸到搏動', 'The superficial lower abdominal wall, the front of the external genitalia and the lower limb; its pulse can be felt just below the mid-inguinal point'),
  },
  'subcostal nerve': {
    來源: e('第十二胸神經（T12）的前支', 'Ventral ramus of the twelfth thoracic nerve (T12)'),
    走向: e('沿第十二肋下緣行走，經外側弓狀韌帶後方，在腰方肌前面、腎臟後方向外下行，穿過腹橫肌後行於腹橫肌與腹內斜肌之間，終末進入腹直肌鞘', 'Runs along the lower border of the twelfth rib, passes behind the lateral arcuate ligament in front of quadratus lumborum and behind the kidney, pierces transversus abdominis and continues between it and internal oblique, ending in the rectus sheath'),
    主要分支: e('肌支、前皮支與外側皮支（越過髂脊到臀部外上方皮膚）；常與髂腹下神經相連接', 'Muscular branches, an anterior cutaneous branch and a lateral cutaneous branch (crossing the iliac crest to the skin of the upper outer buttock); it often communicates with the iliohypogastric nerve'),
    支配範圍: e('運動支配腹橫肌、腹內斜肌、腹外斜肌、腹直肌與錐狀肌；感覺支配下腹壁與臀外上部皮膚', 'Motor to transversus abdominis, the oblique muscles, rectus abdominis and pyramidalis; sensory to the skin of the lower abdominal wall and the upper outer buttock'),
  },
  'intercostal nerves': {
    來源: e('第一至第十一胸神經（T1–T11）的前支（第一對大部分加入臂神經叢）；第十二對另稱肋下神經', 'Ventral rami of the first to eleventh thoracic nerves (T1–T11), the first mostly joining the brachial plexus; the twelfth is named the subcostal nerve'),
    走向: e('在肋間隙內沿肋溝行走，位於肋間內肌與最內肋間肌之間，在血管下方；下部（約第七至第十一對）越過肋弓繼續進入腹壁，行於腹內斜肌與腹橫肌之間，最後入腹直肌鞘', 'Run in the costal groove of each intercostal space between the internal and innermost intercostal muscles, below the vessels; the lower ones (about T7–T11) pass beyond the costal margin into the abdominal wall between internal oblique and transversus abdominis and end in the rectus sheath'),
    主要分支: e('外側皮支、前皮支與肌支；第二肋間神經的外側皮支特稱肋間臂神經', 'Lateral and anterior cutaneous branches and muscular branches; the lateral cutaneous branch of the second is called the intercostobrachial nerve'),
    支配範圍: e('運動支配肋間肌、後上與後下鋸肌，下部尚支配腹壁肌；感覺支配胸壁與腹壁皮膚（臍周皮膚為第十胸神經分布區）及壁層胸膜與腹膜', 'Motor to the intercostal muscles and serratus posterior, and for the lower ones to the abdominal wall muscles; sensory to the skin of the chest and abdominal wall (the umbilical region is T10) and to the parietal pleura and peritoneum'),
  },
  'lumbar plexus': {
    來源: e('第一至第四腰神經（L1–L4）的前支，常有第十二胸神經的細支加入', 'Ventral rami of L1–L4, usually joined by a small branch from T12'),
    走向: e('位於腰大肌內部、腰椎橫突的前方；分支從腰大肌的外緣、前面與內緣穿出，向下進入腹壁、骨盆或大腿', 'Lies within psoas major in front of the lumbar transverse processes; its branches emerge from the lateral border, the front and the medial border of the muscle and run to the abdominal wall, pelvis or thigh'),
    主要分支: e('髂腹下神經、髂腹股溝神經、生殖股神經、外股皮神經、股神經與閉孔神經，以及副閉孔神經與到腰大肌、腰方肌的肌支', 'The iliohypogastric, ilioinguinal, genitofemoral, lateral femoral cutaneous, femoral and obturator nerves, with the accessory obturator nerve and muscular branches to psoas and quadratus lumborum'),
    支配範圍: e('下腹壁肌與皮膚、外生殖器前部、大腿前部與內側的肌肉和皮膚，以及髖與膝關節', 'The muscles and skin of the lower abdominal wall, the front of the external genitalia, the anterior and medial thigh, and the hip and knee joints'),
  },
  'iliohypogastric nerve': {
    來源: e('第一腰神經（L1）的前支，常有第十二胸神經的細支加入', 'Ventral ramus of L1, often joined by a small branch from T12'),
    走向: e('由腰大肌上部的外緣穿出，越過腰方肌前面，經腎臟後方向外，在髂脊上方穿過腹橫肌，行於腹橫肌與腹內斜肌之間，再穿腹內斜肌；前皮支穿過腹外斜肌腱膜，在淺腹股溝環上方出現', 'Emerges from the lateral border of the upper part of psoas major, crosses in front of quadratus lumborum behind the kidney, pierces transversus abdominis above the iliac crest and runs between it and internal oblique; its anterior cutaneous branch pierces the external oblique aponeurosis above the superficial inguinal ring'),
    主要分支: e('外側皮支（髂支，越過髂脊到臀外上方）與前皮支（腹下支）', 'A lateral cutaneous (iliac) branch crossing the iliac crest to the upper outer buttock, and an anterior cutaneous (hypogastric) branch'),
    支配範圍: e('運動支配腹橫肌與腹內斜肌的下部；感覺支配臀外上方與恥骨上方（下腹正中）皮膚', 'Motor to the lower parts of transversus abdominis and internal oblique; sensory to the skin of the upper outer buttock and of the suprapubic region'),
  },
  'ilioinguinal nerve': {
    來源: e('第一腰神經（L1）的前支，與髂腹下神經常由 L1 同一幹分出', 'Ventral ramus of L1, often arising from the same L1 trunk as the iliohypogastric nerve'),
    走向: e('由腰大肌外緣、髂腹下神經下方穿出，越過腰方肌與髂肌，沿側腹壁在髂前上棘附近穿過腹橫肌，走在腹內斜肌與腹橫肌之間，再進入腹股溝管；它走在精索（女性為子宮圓韌帶）的前外側，不在精索內，經淺腹股溝環穿出', 'Emerges from the lateral border of psoas major below the iliohypogastric nerve, crosses quadratus lumborum and iliacus, runs along the lateral abdominal wall, pierces transversus abdominis near the anterior superior iliac spine and runs between it and internal oblique, then enters the inguinal canal; it lies in front of and lateral to the spermatic cord (round ligament in women) rather than inside it, and leaves through the superficial inguinal ring'),
    主要分支: e('肌支與皮支；皮支為陰囊前支（女性為陰唇前支）與大腿內側上部的感覺支', 'Muscular and cutaneous branches; the cutaneous branches are the anterior scrotal (labial in women) nerves and a branch to the upper medial thigh'),
    支配範圍: e('運動支配腹內斜肌與腹橫肌的下部；感覺支配陰莖根部與陰囊前部（女性為陰阜與大陰唇）以及大腿內側上部皮膚', 'Motor to the lower parts of internal oblique and transversus abdominis; sensory to the skin of the root of the penis and front of the scrotum (the mons pubis and labium majus in women) and the upper medial thigh'),
  },
  'genitofemoral nerve': {
    來源: e('第一、二腰神經（L1–L2）的前支', 'Ventral rami of L1 and L2'),
    走向: e('穿過腰大肌並由其前面穿出，沿腰大肌表面下行，在腹股溝韌帶上方分成生殖支與股支；輸尿管在其前方越過', 'Pierces psoas major and emerges on its front surface, descends on the muscle and divides above the inguinal ligament into genital and femoral branches; the ureter crosses in front of it'),
    主要分支: e('生殖支與股支', 'The genital branch and the femoral branch'),
    支配範圍: e('生殖支：男性支配提睪肌與陰囊皮膚，女性支配陰阜與大陰唇皮膚；股支：支配股三角上部的大腿前皮膚', 'Genital branch: the cremaster muscle and scrotal skin in men, the skin of the mons pubis and labium majus in women; femoral branch: the skin of the upper anterior thigh over the femoral triangle'),
  },
  'genital branch of genitofemoral nerve': {
    來源: e('生殖股神經，在腹股溝韌帶上方分出', 'The genitofemoral nerve, arising above the inguinal ligament'),
    走向: e('經腹股溝深環進入腹股溝管，在精索內（多位於其後方）下行（女性沿子宮圓韌帶），到達陰囊或大陰唇', 'Enters the inguinal canal through the deep inguinal ring and runs down within the spermatic cord, usually behind it (along the round ligament in women), to the scrotum or labium majus'),
    主要分支: e('提睪肌支與皮支', 'Cremasteric and cutaneous twigs'),
    支配範圍: e('男性：提睪肌與陰囊皮膚；女性：陰阜與大陰唇皮膚', 'In men the cremaster muscle and scrotal skin; in women the skin of the mons pubis and labium majus'),
  },
  'femoral branch of genitofemoral nerve': {
    來源: e('生殖股神經，在腹股溝韌帶上方分出', 'The genitofemoral nerve, arising above the inguinal ligament'),
    走向: e('在腹股溝韌帶後方、股動脈外側下行，進入股鞘，穿過篩狀筋膜出現在大腿前面', 'Passes behind the inguinal ligament lateral to the femoral artery, enters the femoral sheath and pierces the cribriform fascia to reach the front of the thigh'),
    主要分支: e('皮支', 'Cutaneous twigs'),
    支配範圍: e('腹股溝韌帶下方股三角上部的大腿前皮膚', 'The skin of the upper anterior thigh just below the inguinal ligament over the femoral triangle'),
  },
  'lateral femoral cutaneous nerve': {
    來源: e('第二、三腰神經（L2–L3）的前支（後股）', 'Ventral rami of L2 and L3 (posterior divisions)'),
    走向: e('由腰大肌外緣穿出，斜越髂肌前面向髂前上棘行走，在髂前上棘內側附近、腹股溝韌帶深面（或穿過其外側端）進入大腿，再穿過闊筋膜', 'Emerges from the lateral border of psoas major, crosses iliacus obliquely toward the anterior superior iliac spine and enters the thigh medial to that spine, under (or through) the lateral end of the inguinal ligament, then pierces the fascia lata'),
    主要分支: e('前支與後支，皆為皮支', 'Anterior and posterior branches, both cutaneous'),
    支配範圍: e('純感覺神經，支配大腿前外側皮膚，下達膝附近', 'Purely sensory, to the skin of the anterolateral thigh down toward the knee'),
  },
  'femoral nerve': {
    來源: e('第二至第四腰神經（L2–L4）前支的後股，是腰神經叢最大的分支', 'Posterior divisions of the ventral rami of L2–L4; the largest branch of the lumbar plexus'),
    走向: e('在腰大肌外緣穿出，行於腰大肌與髂肌之間的溝內，經腹股溝韌帶深面進入大腿，位於股動脈的外側（不在股鞘內），隨即分成多支', 'Emerges from the lateral border of psoas major, runs in the groove between psoas and iliacus, passes under the inguinal ligament into the thigh lateral to the femoral artery (outside the femoral sheath) and soon divides into several branches'),
    主要分支: e('腹部：髂肌支；大腿：恥骨肌支、縫匠肌支、股四頭肌各肌支、股中間與內側皮神經，以及最長的皮支隱神經', 'In the abdomen: branches to iliacus; in the thigh: branches to pectineus, sartorius and the heads of quadriceps, the intermediate and medial femoral cutaneous nerves, and the saphenous nerve, its longest cutaneous branch'),
    支配範圍: e('運動支配髂肌、恥骨肌、縫匠肌與股四頭肌（伸膝）；感覺支配大腿前面與小腿內側（隱神經）皮膚', 'Motor to iliacus, pectineus, sartorius and quadriceps (knee extension); sensory to the skin of the front of the thigh and the medial leg (saphenous nerve)'),
  },
  'obturator nerve': {
    來源: e('第二至第四腰神經（L2–L4）前支的前股', 'Anterior divisions of the ventral rami of L2–L4'),
    走向: e('由腰大肌內側緣穿出，沿骨盆側壁越過骨盆緣，在閉孔血管的上方經閉孔管離開骨盆，進入大腿內側，分成前支與後支', 'Emerges from the medial border of psoas major, runs along the pelvic side wall across the pelvic brim and leaves the pelvis through the obturator canal above the obturator vessels into the medial thigh, where it divides into anterior and posterior branches'),
    主要分支: e('前支（支配長收肌、短收肌、股薄肌與大腿內側皮膚）；後支（支配閉孔外肌與大收肌，並發出膝關節支）', 'An anterior branch (to adductor longus and brevis, gracilis and the skin of the medial thigh) and a posterior branch (to obturator externus and adductor magnus, with a branch to the knee joint)'),
    支配範圍: e('運動支配大腿內收肌群；感覺支配大腿內側皮膚與髖、膝關節', 'Motor to the adductor muscles of the thigh; sensory to the skin of the medial thigh and the hip and knee joints'),
  },
  'accessory obturator nerve': {
    來源: e('第三、四腰神經（L3–L4）前支，出現率各報告不一（約一成至三成），多數人沒有', 'Ventral rami of L3 and L4; reported in roughly 10–30% of people, so absent in most'),
    走向: e('沿腰大肌內側緣下行，越過恥骨上支，在恥骨肌後方進入大腿，並與閉孔神經的前支相連', 'Descends along the medial border of psoas major, crosses the superior pubic ramus and enters the thigh behind pectineus, communicating with the anterior branch of the obturator nerve'),
    主要分支: e('肌支、關節支，以及與閉孔神經的交通支', 'Muscular and articular branches and a communicating branch to the obturator nerve'),
    支配範圍: e('運動支配恥骨肌，感覺支配髖關節', 'Motor to pectineus and sensory to the hip joint'),
  },
  'lumbosacral trunk': {
    來源: e('第四腰神經（L4）前支的下行部分與第五腰神經（L5）前支合併而成', 'Formed by the descending part of the ventral ramus of L4 together with the ventral ramus of L5'),
    走向: e('在腰大肌內側緣穿出，越過薦骨翼前方下行進入骨盆，在髂總血管後方與第一薦神經合併，連接薦神經叢', 'Emerges at the medial border of psoas major, descends in front of the ala of the sacrum into the pelvis behind the common iliac vessels and joins the first sacral nerve in the sacral plexus'),
    主要分支: e('沒有獨立分支；其纖維進入薦神經叢，形成坐骨神經與臀上、下神經等的一部分', 'It gives no separate branches; its fibres enter the sacral plexus and contribute to the sciatic nerve and the superior and inferior gluteal nerves, among others'),
    支配範圍: e('作為腰神經叢通往薦神經叢的橋樑，間接支配臀部與下肢', 'A link between the lumbar and sacral plexuses, supplying the gluteal region and lower limb through the sacral plexus'),
  },
});
CARD_EXTRAS['descending thoracic aorta'] = CARD_EXTRAS['thoracic aorta'];
// ===== AB-A2 end =====

// ===== AB-A3 begin: veins of the abdomen and trunk (card batch AB-A3). Standard anatomy only; a field we are not sure of stays out. =====
Object.assign(CARD_EXTRAS, {
  'inferior vena cava': {
    來源: e('由左、右總髂靜脈在第五腰椎（L5）高度、右總髂動脈後方匯合而成，位置偏中線右側', 'Formed by the union of the left and right common iliac veins at about L5, behind the right common iliac artery and slightly to the right of the midline'),
    走向: e('沿脊柱前方、主動脈右側上行；向上經十二指腸水平部與胰頭後方，嵌入肝後面的下腔靜脈溝，穿過橫膈中心腱的腔靜脈裂孔（約 T8），隨即進入右心房', 'Ascends in front of the vertebral column on the right of the aorta, behind the horizontal part of the duodenum and the head of the pancreas, lies in the groove on the back of the liver, passes through the caval opening in the central tendon of the diaphragm (about T8) and enters the right atrium'),
    主要分支: e('腰靜脈（多為第三、四對）、右生殖腺靜脈、腎靜脈、右腎上腺靜脈、下膈靜脈、肝靜脈；左側的生殖腺與腎上腺靜脈經左腎靜脈間接匯入', 'Lumbar veins (usually the third and fourth pairs), the right gonadal vein, renal veins, the right suprarenal vein, inferior phrenic veins and hepatic veins; the left gonadal and suprarenal veins drain into it indirectly through the left renal vein'),
    引流範圍: e('橫膈以下的下肢、骨盆、腹壁與腹部內臟的靜脈血（腸胃道與脾的血液先經肝門靜脈入肝，再由肝靜脈匯入）', 'Venous blood from the lower limbs, pelvis, abdominal wall and abdominal organs below the diaphragm (blood from the gut and spleen first passes through the hepatic portal vein and liver, then reaches it through the hepatic veins)'),
  },
  'hepatic veins': {
    來源: e('由肝小葉的中央靜脈逐級匯合而成，共有左、中、右三條主幹，另有數條小的尾狀葉靜脈', 'Formed from the central veins of the liver lobules, which merge step by step into three main trunks (left, middle and right), plus several small veins from the caudate lobe'),
    走向: e('與肝門靜脈分支不同，肝靜脈在肝實質內單獨行走；三條主幹從肝後上方出肝，很短，立即在橫膈下方注入下腔靜脈（第二肝門）', 'Unlike the portal vein branches, the hepatic veins run alone within the liver substance; the three trunks leave the upper back of the liver, are very short, and open directly into the inferior vena cava just below the diaphragm (the second porta of the liver)'),
    主要分支: e('右肝靜脈、中肝靜脈、左肝靜脈（中、左肝靜脈常先合成一幹再入下腔靜脈）', 'Right, middle and left hepatic veins (the middle and left veins often unite before entering the inferior vena cava)'),
    引流範圍: e('肝實質，即由肝動脈與肝門靜脈送入肝的血液', 'The liver parenchyma, that is, the blood delivered to the liver by the hepatic artery and the hepatic portal vein'),
  },
  'left hepatic vein': {
    來源: e('由肝左葉（含左外側葉與左內側葉的一部分）內的小葉中央靜脈匯合而成', 'Formed by the merging central veins of the left lobe of the liver (the left lateral segments and part of the medial segment)'),
    走向: e('在左葉的肝實質內向後上方行，常先與中肝靜脈匯合，再在肝上緣後方注入下腔靜脈左前壁', 'Runs backward and upward in the substance of the left lobe, often joins the middle hepatic vein first, and opens into the left front of the inferior vena cava behind the upper edge of the liver'),
    引流範圍: e('肝左外側部與左內側部的一部分', 'The left lateral part of the liver and part of the left medial part'),
  },
  'middle (intermediate) hepatic vein': {
    來源: e('由肝右前葉與左內側葉之間、沿肝中裂走的小葉中央靜脈匯合而成', 'Formed by central veins running along the main plane between the right anterior part and the left medial part of the liver'),
    走向: e('沿肝的主要分界面（約自膽囊窩向下腔靜脈連線）向後上行，常與左肝靜脈合併後注入下腔靜脈', 'Ascends backward along the main dividing plane of the liver (roughly from the gallbladder fossa towards the inferior vena cava) and usually joins the left hepatic vein before entering the inferior vena cava'),
    引流範圍: e('肝右前部與左內側部（包括肝方形葉）', 'The right anterior and left medial parts of the liver, including the quadrate lobe'),
  },
  'right hepatic vein': {
    來源: e('由肝右葉的右後與右前部內的小葉中央靜脈匯合而成，三條肝靜脈中最粗', 'Formed by central veins of the right posterior and anterior parts of the right lobe; the largest of the three hepatic veins'),
    走向: e('在右葉肝實質內向後上行，從肝後上方注入下腔靜脈右側壁', 'Runs backward and upward in the right lobe and opens into the right wall of the inferior vena cava at the upper back of the liver'),
    引流範圍: e('肝右葉的大部分', 'Most of the right lobe of the liver'),
  },
  'inferior phrenic vein': {
    來源: e('橫膈下面的小靜脈網，與下膈動脈伴行', 'Small veins on the underside of the diaphragm, accompanying the inferior phrenic artery'),
    走向: e('右側沿橫膈下面向後內走，注入下腔靜脈；左側多與左腎上腺靜脈匯合後入左腎靜脈，也可有一支直接入下腔靜脈', 'The right vein runs backward and medially on the underside of the diaphragm into the inferior vena cava; the left vein usually joins the left suprarenal vein and then enters the left renal vein, and one branch may enter the inferior vena cava directly'),
    引流範圍: e('橫膈下面，並與心包膈靜脈、肌膈靜脈有吻合', 'The undersurface of the diaphragm, with anastomoses to the pericardiacophrenic and musculophrenic veins'),
  },
  'renal vein': {
    來源: e('腎內各葉間靜脈與弓狀靜脈匯成數條，在腎門合成腎靜脈，位於腎動脈前方', 'Interlobar and arcuate veins within the kidney merge into several trunks that unite at the hilum into the renal vein, lying in front of the renal artery'),
    走向: e('由腎門向內走到下腔靜脈，約在第一至二腰椎（L1–L2）高度注入；右腎靜脈短（約 2–4 公分），左腎靜脈較長，越過主動脈前方、位於上腸繫膜動脈根部與主動脈之間，再注入下腔靜脈', 'Runs medially from the renal hilum to the inferior vena cava, which it enters at about L1–L2; the right renal vein is short (about 2–4 cm), while the left is longer and crosses in front of the aorta, between the root of the superior mesenteric artery and the aorta, before entering the inferior vena cava'),
    主要分支: e('左腎靜脈接收左腎上腺靜脈（含左下膈靜脈）與左生殖腺靜脈；右腎靜脈通常沒有上述屬支（右生殖腺靜脈與右腎上腺靜脈直接入下腔靜脈）', 'The left renal vein receives the left suprarenal vein (with the left inferior phrenic vein) and the left gonadal vein; the right renal vein usually has no such tributaries (the right gonadal and right suprarenal veins enter the inferior vena cava directly)'),
    引流範圍: e('腎', 'The kidney'),
  },
  'right suprarenal vein': {
    來源: e('由右腎上腺的腺內靜脈在腺體前面（腺門）匯成', 'Formed from the veins within the right suprarenal gland, emerging at its hilum on the anterior surface'),
    走向: e('非常短，幾乎直接向內走，注入下腔靜脈後外側壁', 'Very short, running almost directly medially into the posterolateral wall of the inferior vena cava'),
    引流範圍: e('右腎上腺', 'The right suprarenal gland'),
  },
  'left suprarenal vein': {
    來源: e('由左腎上腺的腺內靜脈在腺門匯成', 'Formed from the veins within the left suprarenal gland at its hilum'),
    走向: e('向下走，常先與左下膈靜脈合併，再注入左腎靜脈上緣', 'Descends, usually joined by the left inferior phrenic vein, and enters the upper border of the left renal vein'),
    引流範圍: e('左腎上腺', 'The left suprarenal gland'),
  },
  'right gonadal vein': {
    來源: e('男性由蔓狀靜脈叢匯成睪丸靜脈，女性由卵巢靜脈叢匯成卵巢靜脈', 'In the male it is the testicular vein formed from the pampiniform plexus; in the female it is the ovarian vein formed from the ovarian plexus'),
    走向: e('沿腰大肌前方、在輸尿管前面斜向上行，在腎靜脈下方以銳角直接注入下腔靜脈', 'Ascends obliquely in front of psoas major and the ureter and opens directly into the inferior vena cava below the renal vein'),
    引流範圍: e('右側睪丸與附睪，或右側卵巢、輸卵管與子宮的上部', 'The right testis and epididymis, or the right ovary, uterine tube and upper uterus'),
  },
  'left gonadal vein': {
    來源: e('男性由蔓狀靜脈叢匯成睪丸靜脈，女性由卵巢靜脈叢匯成卵巢靜脈', 'In the male it is the testicular vein formed from the pampiniform plexus; in the female it is the ovarian vein formed from the ovarian plexus'),
    走向: e('沿腰大肌前方、在輸尿管前面上行，以近直角注入左腎靜脈，不直接進入下腔靜脈', 'Ascends in front of psoas major and the ureter and enters the left renal vein almost at a right angle, not the inferior vena cava directly'),
    引流範圍: e('左側睪丸與附睪，或左側卵巢、輸卵管與子宮的上部', 'The left testis and epididymis, or the left ovary, uterine tube and upper uterus'),
  },
  'testicular vein': {
    來源: e('由睪丸與附睪的蔓狀靜脈叢在深腹股溝環附近合併成一條或兩條', 'The pampiniform plexus of the testis and epididymis merges into one or two veins near the deep inguinal ring'),
    走向: e('由精索穿腹股溝管入腹腔，沿腰大肌前方上行；右側注入下腔靜脈，左側注入左腎靜脈', 'Passes from the spermatic cord through the inguinal canal into the abdomen and ascends in front of psoas major; the right vein enters the inferior vena cava and the left enters the left renal vein'),
    主要分支: e('蔓狀靜脈叢（起始部）', 'The pampiniform plexus (at its origin)'),
    引流範圍: e('睪丸與附睪', 'The testis and epididymis'),
  },
  'ovarian vein': {
    來源: e('由卵巢門處的卵巢靜脈叢匯成，叢與子宮靜脈叢相通', 'Formed from the ovarian venous plexus at the ovarian hilum, which communicates with the uterine venous plexus'),
    走向: e('經卵巢懸韌帶向上越過骨盆緣，沿腰大肌前方上行；右側注入下腔靜脈，左側注入左腎靜脈', 'Ascends in the suspensory ligament of the ovary over the pelvic brim and in front of psoas major; the right vein enters the inferior vena cava and the left enters the left renal vein'),
    引流範圍: e('卵巢、輸卵管與子宮的上部', 'The ovary, uterine tube and upper part of the uterus'),
  },
  'pampiniform venous plexus': {
    來源: e('睪丸與附睪內的小靜脈，在精索內互相吻合成網', 'Small veins of the testis and epididymis that anastomose into a network within the spermatic cord'),
    走向: e('包繞睪丸動脈，沿精索上行穿過腹股溝管，在深腹股溝環附近匯成睪丸靜脈', 'Surrounds the testicular artery, ascends in the spermatic cord through the inguinal canal and merges into the testicular vein near the deep inguinal ring'),
    主要分支: e('逐漸合併為睪丸靜脈（通常一至二條）', 'Gradually merges into the testicular vein (usually one or two trunks)'),
    引流範圍: e('睪丸與附睪；網狀排列使動脈血在進入睪丸前先被降溫，此處靜脈擴張稱精索靜脈曲張，多見於左側', 'The testis and epididymis; the network cools arterial blood on its way to the testis, and dilatation of these veins is called varicocele, more common on the left'),
  },
  'lumbar veins': {
    來源: e('腹後壁與腹外側壁的靜脈，通常左右各四條，與腰動脈伴行', 'Veins of the posterior and lateral abdominal wall, usually four on each side, accompanying the lumbar arteries'),
    走向: e('沿腰椎體側面繞向前，經腰大肌深面；下方兩對多直接注入下腔靜脈，上方幾對先連到升腰靜脈，再入奇靜脈系統；並經椎間靜脈與椎靜脈叢相通；左側腰靜脈行經主動脈後方', 'Wind forward around the sides of the lumbar vertebral bodies deep to psoas major; the lower two pairs usually open directly into the inferior vena cava, while the upper pairs link to the ascending lumbar vein and thus the azygos system; they also communicate with the vertebral venous plexuses through the intervertebral veins, and the left lumbar veins pass behind the aorta'),
    主要分支: e('背支（接收背部肌肉與皮膚及椎靜脈叢的血液）與脊柱內靜脈叢的屬支', 'Dorsal tributaries (from the back muscles, skin and vertebral venous plexuses) and tributaries from the internal vertebral venous plexus'),
    引流範圍: e('腹後壁與外側壁，以及背部深層肌肉與皮膚', 'The posterior and lateral abdominal wall and the deep muscles and skin of the back'),
  },
  'lumbar azygos vein': {
    來源: e('指腰部脊柱旁連接腰靜脈、向上延續到奇靜脈系統的縱向通路（與升腰靜脈的縱向連接相近，命名依分類而異）', 'The longitudinal pathway beside the lumbar vertebral column that links the lumbar veins and continues upward into the azygos system (similar to the longitudinal connection of the ascending lumbar vein; the name varies with the classification)'),
    走向: e('在腰椎體旁向上行，向上連到奇靜脈系統，作為下腔靜脈與上腔靜脈之間的側支通路', 'Ascends beside the lumbar vertebral bodies and continues into the azygos system, serving as a collateral route between the inferior and superior vena cava'),
    引流範圍: e('腹後壁與腰部脊柱旁組織', 'The posterior abdominal wall and tissues beside the lumbar spine'),
  },
  'iliolumbar vein': {
    來源: e('髂窩的髂肌與腰方肌、腰大肌下部及鄰近腰椎區的靜脈', 'Veins of iliacus, the lower parts of quadratus lumborum and psoas major, and the adjacent lumbar region'),
    走向: e('與髂腰動脈伴行，向內下方走，多注入內髂靜脈，部分注入總髂靜脈；並與升腰靜脈相連', 'Accompanies the iliolumbar artery and runs medially and downward mostly into the internal iliac vein and in part into the common iliac vein; it also connects with the ascending lumbar vein'),
    引流範圍: e('髂肌、腰方肌與腰大肌下部', 'Iliacus and the lower parts of quadratus lumborum and psoas major'),
  },
  'common iliac vein': {
    來源: e('由外髂靜脈與內髂靜脈在薦髂關節前方匯合而成', 'Formed by the union of the external and internal iliac veins in front of the sacroiliac joint'),
    走向: e('向內上方行；右側在同名動脈的後外側，左側先在同名動脈內側，之後越過右總髂動脈後方；左總髂靜脈較長、較斜；兩側在第五腰椎（L5）高度合成下腔靜脈', 'Runs upward and medially; on the right it lies behind and lateral to its artery, on the left it lies medial to its artery and then passes behind the right common iliac artery; the left vein is longer and more oblique; the two unite at about L5 to form the inferior vena cava'),
    主要分支: e('髂腰靜脈（部分）、（左側）正中薦靜脈；外髂靜脈與內髂靜脈在此匯合', 'The iliolumbar vein (in part) and, on the left, the median sacral vein; the external and internal iliac veins unite here'),
    引流範圍: e('下肢、骨盆壁與骨盆內臟', 'The lower limb, pelvic wall and pelvic organs'),
  },
  'external iliac vein': {
    來源: e('在腹股溝韌帶深面續自股靜脈', 'The continuation of the femoral vein deep to the inguinal ligament'),
    走向: e('沿骨盆入口緣、腰大肌內側上行，起初位於同名動脈內側，之後轉到其後方，在薦髂關節前方與內髂靜脈匯成總髂靜脈', 'Ascends along the pelvic brim on the medial side of psoas major, at first medial to the artery and later behind it, and joins the internal iliac vein in front of the sacroiliac joint to form the common iliac vein'),
    主要分支: e('下腹壁靜脈、深旋髂靜脈、恥骨靜脈', 'Inferior epigastric, deep circumflex iliac and pubic veins'),
    引流範圍: e('下肢與下腹壁', 'The lower limb and lower abdominal wall'),
  },
  'femoral vein': {
    來源: e('在內收肌裂孔處續自膕靜脈', 'Continues from the popliteal vein at the adductor hiatus'),
    走向: e('上行進入股三角，位於股動脈內側，進入股鞘；在腹股溝韌帶深面續為外髂靜脈', 'Ascends into the femoral triangle on the medial side of the femoral artery, enters the femoral sheath and continues deep to the inguinal ligament as the external iliac vein'),
    主要分支: e('大隱靜脈（在隱靜脈裂孔處匯入，並帶入淺腹壁靜脈、淺旋髂靜脈與外陰部靜脈）與股深靜脈', 'The great saphenous vein (entering at the saphenous opening and bringing in the superficial epigastric, superficial circumflex iliac and external pudendal veins) and the deep femoral vein'),
    引流範圍: e('下肢，以及經大隱靜脈匯入的下腹壁淺層', 'The lower limb, and the superficial lower abdominal wall through the great saphenous vein'),
  },
  'median sacral vein': {
    來源: e('薦骨與尾骨前面的小靜脈，與正中薦動脈伴行', 'Small veins on the front of the sacrum and coccyx, accompanying the median sacral artery'),
    走向: e('沿薦骨前面中線上行，通常注入左總髂靜脈（也可注入兩側總髂靜脈匯合處）', 'Ascends in the midline on the front of the sacrum and usually enters the left common iliac vein (or the junction of the common iliac veins)'),
    引流範圍: e('薦骨與尾骨前方的組織', 'The tissues in front of the sacrum and coccyx'),
  },
  'azygos vein': {
    來源: e('由右升腰靜脈與右肋下靜脈續成，經橫膈右腳（或主動脈裂孔）入胸腔', 'Continues from the right ascending lumbar vein and the right subcostal vein and enters the thorax through the right crus of the diaphragm (or the aortic hiatus)'),
    走向: e('沿脊柱右前方、胸主動脈右側上行，到約第四胸椎（T4）高度向前繞過右肺根，注入上腔靜脈', 'Ascends on the right front of the vertebral column beside the thoracic aorta and, at about T4, arches forward over the root of the right lung to enter the superior vena cava'),
    主要分支: e('右肋間後靜脈、半奇靜脈與副半奇靜脈、食道與支氣管的小靜脈', 'The right posterior intercostal veins, the hemiazygos and accessory hemiazygos veins, and small esophageal and bronchial veins'),
    引流範圍: e('胸後壁與腹後壁，是下腔靜脈與上腔靜脈之間的重要側支通路', 'The posterior thoracic and abdominal walls; an important collateral route between the inferior and superior vena cava'),
  },
  'hemiazygos vein': {
    來源: e('由左升腰靜脈與左肋下靜脈續成，穿過橫膈左腳入胸腔', 'Continues from the left ascending lumbar vein and the left subcostal vein and enters the thorax through the left crus of the diaphragm'),
    走向: e('沿脊柱左側上行，約在 T8–T9 高度向右越過脊柱，行經胸主動脈、胸管與食道後方，注入奇靜脈', 'Ascends on the left of the vertebral column and, at about T8–T9, crosses to the right behind the thoracic aorta, thoracic duct and esophagus to enter the azygos vein'),
    主要分支: e('左側下位肋間後靜脈、食道與縱隔的小靜脈', 'The lower left posterior intercostal veins and small esophageal and mediastinal veins'),
    引流範圍: e('胸後壁下部與腹後壁的左側', 'The lower posterior thoracic wall and the left side of the posterior abdominal wall'),
  },
  'hepatic portal vein': {
    來源: e('在約 L1–L2 高度、胰頸後方，由脾靜脈與上腸繫膜靜脈匯合而成', 'Formed behind the neck of the pancreas, at about L1–L2, by the union of the splenic vein and the superior mesenteric vein'),
    走向: e('長約 8 公分，先在十二指腸上部後方上行，再進入肝十二指腸韌帶，位於膽管與肝固有動脈後方，到肝門分為左、右支入肝', 'About 8 cm long, it ascends behind the first part of the duodenum, enters the hepatoduodenal ligament behind the bile duct and proper hepatic artery, and divides at the porta hepatis into left and right branches that enter the liver'),
    主要分支: e('脾靜脈、上腸繫膜靜脈（起始）；直接屬支有左胃靜脈、右胃靜脈、膽囊靜脈；臍旁靜脈則注入左支', 'The splenic and superior mesenteric veins (its origins); direct tributaries include the left gastric, right gastric and cystic veins, while the paraumbilical veins enter the left branch'),
    引流範圍: e('消化道由食道腹段至直腸上部、胰、脾與膽囊的靜脈血，經肝竇隙後由肝靜脈入下腔靜脈', 'Venous blood from the gut from the abdominal esophagus to the upper rectum, the pancreas, spleen and gallbladder, which passes through the liver sinusoids and then the hepatic veins to the inferior vena cava'),
  },
  'splenic vein': {
    來源: e('在脾門由數條脾內靜脈匯成', 'Formed at the splenic hilum from several veins emerging from the spleen'),
    走向: e('向右沿胰體與胰尾後面行，位於脾動脈下方、左腎與左腎上腺前方，在胰頸後方與上腸繫膜靜脈匯合成肝門靜脈', 'Runs to the right along the back of the tail and body of the pancreas, below the splenic artery and in front of the left kidney and left suprarenal gland, and joins the superior mesenteric vein behind the neck of the pancreas to form the hepatic portal vein'),
    主要分支: e('短胃靜脈、左胃網膜靜脈、後胃靜脈、胰靜脈；下腸繫膜靜脈常匯入此靜脈', 'Short gastric, left gastro-omental, posterior gastric and pancreatic veins; the inferior mesenteric vein often drains into it'),
    引流範圍: e('脾、胃底與胃大彎左部、胰，以及（經下腸繫膜靜脈）降結腸與直腸上部', 'The spleen, the gastric fundus and left part of the greater curvature, the pancreas and, through the inferior mesenteric vein, the descending colon and upper rectum'),
  },
  'superior mesenteric vein': {
    來源: e('在右髂窩附近由迴腸末段與迴盲部的小靜脈匯成', 'Begins near the right iliac fossa from the veins of the terminal ileum and ileocolic region'),
    走向: e('在腸繫膜根內、上腸繫膜動脈右側上行，越過十二指腸水平部前方，再經胰頸後方與脾靜脈匯成肝門靜脈', 'Ascends in the root of the mesentery on the right of the superior mesenteric artery, crosses in front of the horizontal part of the duodenum and joins the splenic vein behind the neck of the pancreas to form the hepatic portal vein'),
    主要分支: e('空腸靜脈、迴腸靜脈、迴結腸靜脈、右結腸靜脈、中結腸靜脈、胰十二指腸靜脈與右胃網膜靜脈（常經胃結腸幹）', 'Jejunal, ileal, ileocolic, right colic, middle colic and pancreaticoduodenal veins and the right gastro-omental vein (often through the gastrocolic trunk)'),
    引流範圍: e('空腸、迴腸、盲腸與闌尾、升結腸、橫結腸、胰頭與十二指腸的一部分、胃大彎右部', 'The jejunum, ileum, cecum and appendix, ascending and transverse colon, the head of the pancreas and part of the duodenum, and the right part of the greater curvature of the stomach'),
  },
  'inferior mesenteric vein': {
    來源: e('由直腸上部的上直腸靜脈向上延續而成', 'Continues upward from the superior rectal vein at the upper rectum'),
    走向: e('在腹後壁左側、腰大肌前方、十二指腸空腸彎曲左側上行，經胰體後方，常注入脾靜脈，也可注入上腸繫膜靜脈或兩者匯合處', 'Ascends on the left side of the posterior abdominal wall in front of psoas major, to the left of the duodenojejunal flexure, passes behind the body of the pancreas and often enters the splenic vein, and may enter the superior mesenteric vein or their junction'),
    主要分支: e('上直腸靜脈、乙狀結腸靜脈、左結腸靜脈', 'The superior rectal, sigmoid and left colic veins'),
    引流範圍: e('直腸上部、乙狀結腸、降結腸與左結腸彎曲', 'The upper rectum, sigmoid colon, descending colon and left colic flexure'),
  },
  'left gastric vein': {
    來源: e('由胃小彎左側的胃壁靜脈匯成，與左胃動脈伴行', 'Formed from the veins of the lesser-curvature side of the stomach, accompanying the left gastric artery'),
    走向: e('沿胃小彎在小網膜內向上走到食道下端，再轉向下、向後，多注入肝門靜脈', 'Runs up along the lesser curvature in the lesser omentum to the lower esophagus, then turns downward and backward and mostly enters the hepatic portal vein'),
    主要分支: e('食道靜脈（來自食道下段）與胃壁靜脈', 'Esophageal veins (from the lower esophagus) and gastric wall veins'),
    引流範圍: e('胃小彎側與食道下端；食道靜脈是門體吻合的門靜脈側屬支', 'The lesser-curvature side of the stomach and the lower esophagus; the esophageal veins form the portal side of a portal-systemic anastomosis'),
  },
  'right gastric vein': {
    來源: e('由胃小彎右側與幽門區的胃壁靜脈匯成，與右胃動脈伴行', 'Formed from the veins of the right part of the lesser curvature and the pyloric region, accompanying the right gastric artery'),
    走向: e('沿胃小彎在小網膜內向右走，直接注入肝門靜脈', 'Runs to the right along the lesser curvature in the lesser omentum and enters the hepatic portal vein directly'),
    引流範圍: e('胃小彎右部與幽門區', 'The right part of the lesser curvature and the pyloric region of the stomach'),
  },
  'short gastric veins': {
    來源: e('胃底與胃大彎上部的小靜脈，共數條', 'Several small veins from the gastric fundus and upper greater curvature'),
    走向: e('在胃脾韌帶內向左後方走，注入脾靜脈或其屬支', 'Run to the left and backward in the gastrosplenic ligament and enter the splenic vein or its tributaries'),
    引流範圍: e('胃底與胃大彎上部', 'The fundus and upper part of the greater curvature of the stomach'),
  },
  'left gastro-omental vein': {
    來源: e('由胃大彎左部與大網膜的靜脈匯成，與左胃網膜動脈伴行', 'Formed from the veins of the left part of the greater curvature and the greater omentum, accompanying the left gastro-omental artery'),
    走向: e('沿胃大彎向左上行，經胃脾韌帶，注入脾靜脈', 'Runs to the left and upward along the greater curvature through the gastrosplenic ligament into the splenic vein'),
    引流範圍: e('胃大彎左部與大網膜', 'The left part of the greater curvature and the greater omentum'),
  },
  'right gastro-omental vein': {
    來源: e('由胃大彎右部與大網膜的靜脈匯成，與右胃網膜動脈伴行', 'Formed from the veins of the right part of the greater curvature and the greater omentum, accompanying the right gastro-omental artery'),
    走向: e('沿胃大彎向右下行，經幽門下方，常經胃結腸幹注入上腸繫膜靜脈', 'Runs to the right and downward along the greater curvature, passes below the pylorus and usually enters the superior mesenteric vein through the gastrocolic trunk'),
    引流範圍: e('胃大彎右部與大網膜', 'The right part of the greater curvature and the greater omentum'),
  },
  'posterior gastric veins': {
    來源: e('胃底後壁的小靜脈', 'Small veins of the posterior wall of the gastric fundus'),
    走向: e('向後上方走，多注入脾靜脈', 'Run backward and upward, mostly entering the splenic vein'),
    引流範圍: e('胃底後壁', 'The posterior wall of the gastric fundus'),
  },
  'paraumbilical vein': {
    來源: e('臍周的小靜脈，沿肝圓韌帶走行，連接臍周皮下靜脈與肝門靜脈左支', 'Small veins around the umbilicus that run in the round ligament of the liver and connect the periumbilical subcutaneous veins with the left branch of the hepatic portal vein'),
    走向: e('在肝圓韌帶內向上，經鐮狀韌帶游離緣到達肝，注入肝門靜脈左支', 'Run upward in the round ligament along the free edge of the falciform ligament to the liver and enter the left branch of the hepatic portal vein'),
    引流範圍: e('臍周前腹壁；與淺腹壁靜脈、下腹壁靜脈相通，門脈高壓時擴張，形成腹壁靜脈曲張（海蛇頭）', 'The anterior abdominal wall around the umbilicus; it communicates with the superficial and inferior epigastric veins and dilates in portal hypertension, producing visible abdominal wall veins (caput medusae)'),
  },
  'umbilical vein': {
    來源: e('胎兒期由胎盤出發，在臍帶內攜帶含氧血進入胎兒體內', 'In the fetus it starts at the placenta and carries oxygenated blood through the umbilical cord into the body'),
    走向: e('經臍進入腹壁，沿鐮狀韌帶游離緣上行到肝，通入肝門靜脈左支；一部分血液經靜脈導管直接入下腔靜脈。出生後閉鎖，成為肝圓韌帶', 'Enters the abdominal wall at the umbilicus, ascends along the free edge of the falciform ligament to the liver and joins the left branch of the portal vein; part of the blood bypasses the liver through the ductus venosus into the inferior vena cava. It closes after birth and becomes the round ligament of the liver'),
    引流範圍: e('胎盤回流、含氧與營養的血液', 'Oxygenated, nutrient-rich blood returning from the placenta'),
  },
  'ductus venosus': {
    來源: e('胎兒期位於肝門靜脈左支與下腔靜脈之間的短管，由肝內承接臍靜脈血液', 'In the fetus, a short channel inside the liver between the left branch of the portal vein and the inferior vena cava, receiving blood from the umbilical vein'),
    走向: e('由肝門靜脈左支向後上走，經靜脈韌帶裂，注入下腔靜脈（接近肝靜脈開口處），讓一部分血液繞過肝竇隙；出生後閉鎖，成為靜脈韌帶', 'Runs backward and upward from the left portal vein through the fissure for the ligamentum venosum into the inferior vena cava near the hepatic vein openings, letting part of the blood bypass the liver sinusoids; it closes after birth and becomes the ligamentum venosum'),
    引流範圍: e('胎兒由胎盤回流的血液（出生後閉鎖為靜脈韌帶）', 'Placental blood returning to the fetus (closing after birth to form the ligamentum venosum)'),
  },
  'superior rectal vein': {
    來源: e('由直腸上部壁內的直腸內靜脈叢匯成', 'Formed from the internal rectal venous plexus in the wall of the upper rectum'),
    走向: e('沿直腸上動脈上行，越過左總髂血管，續為下腸繫膜靜脈', 'Ascends with the superior rectal artery over the left common iliac vessels and continues as the inferior mesenteric vein'),
    引流範圍: e('直腸上部與肛管上部，屬門靜脈系統；與中、下直腸靜脈在直腸壁相通，構成門體吻合', 'The upper rectum and upper anal canal, part of the portal system; it communicates in the rectal wall with the middle and inferior rectal veins, forming a portal-systemic anastomosis'),
  },
  'middle rectal veins': {
    來源: e('由直腸中下部壁內的靜脈叢匯成，左右各一', 'Formed from venous plexuses in the wall of the middle and lower rectum, one on each side'),
    走向: e('在骨盆內向外側走，注入內髂靜脈', 'Pass laterally in the pelvis and enter the internal iliac vein'),
    引流範圍: e('直腸中下部，屬體靜脈（內髂靜脈系統）；與上直腸靜脈相通', 'The middle and lower rectum, part of the systemic (internal iliac) system; it communicates with the superior rectal vein'),
  },
  'inferior rectal veins': {
    來源: e('由肛管下部與肛門括約肌周圍的靜脈匯成', 'Formed from veins of the lower anal canal and around the anal sphincters'),
    走向: e('穿過坐骨肛門窩，注入內陰靜脈，再入內髂靜脈', 'Cross the ischioanal fossa and enter the internal pudendal vein, and then the internal iliac vein'),
    引流範圍: e('肛管下部與肛門周圍，屬體靜脈；與中、上直腸靜脈相通', 'The lower anal canal and perianal region, part of the systemic system; it communicates with the middle and superior rectal veins'),
  },
  'esophageal vein': {
    來源: e('食道壁內的黏膜下靜脈叢與食道周圍靜脈叢', 'Submucosal and periesophageal venous plexuses of the esophageal wall'),
    走向: e('頸段注入下甲狀腺靜脈，胸段注入奇靜脈與半奇靜脈，腹段與下端注入左胃靜脈', 'The cervical part drains into the inferior thyroid vein, the thoracic part into the azygos and hemiazygos veins, and the abdominal part and lowest end into the left gastric vein'),
    引流範圍: e('食道；下段是門靜脈與體靜脈的吻合處，門脈高壓時擴張成食道靜脈曲張，破裂可大出血', 'The esophagus; its lower part is a portal-systemic anastomosis, and in portal hypertension the veins dilate into esophageal varices that can bleed heavily'),
  },
  'superficial epigastric vein': {
    來源: e('下腹壁皮下組織的淺靜脈', 'Superficial veins in the subcutaneous tissue of the lower abdominal wall'),
    走向: e('在皮下向下走過腹股溝韌帶，注入大隱靜脈靠近隱靜脈裂孔處；向上與胸腹壁靜脈、臍周靜脈相通', 'Descends in the subcutaneous tissue across the inguinal ligament into the great saphenous vein near the saphenous opening; upward it communicates with the thoracoepigastric vein and the periumbilical veins'),
    引流範圍: e('下腹壁的皮膚與皮下組織', 'The skin and subcutaneous tissue of the lower abdominal wall'),
  },
  'superior epigastric vein': {
    來源: e('腹直肌上部及其鞘內的靜脈，與上腹壁動脈伴行', 'Veins of the upper rectus abdominis and its sheath, accompanying the superior epigastric artery'),
    走向: e('在腹直肌後方、腹直肌鞘內向上走，注入內胸靜脈；在肌內與下腹壁靜脈相吻合', 'Ascends behind rectus abdominis within the rectus sheath into the internal thoracic vein, and anastomoses within the muscle with the inferior epigastric vein'),
    引流範圍: e('上部腹直肌與上腹壁', 'The upper rectus abdominis and upper abdominal wall'),
  },
  'inferior epigastric vein': {
    來源: e('腹直肌下部及其鞘內的靜脈，與下腹壁動脈伴行，常有兩條', 'Veins of the lower rectus abdominis and its sheath, accompanying the inferior epigastric artery, often as two companion veins'),
    走向: e('在腹直肌後方向外下走，於腹股溝韌帶上方注入外髂靜脈；在肌內與上腹壁靜脈相吻合', 'Runs downward and laterally behind rectus abdominis and enters the external iliac vein just above the inguinal ligament; it anastomoses within the muscle with the superior epigastric vein'),
    引流範圍: e('下部腹直肌與下腹壁，並與臍周靜脈相通', 'The lower rectus abdominis and lower abdominal wall, communicating with the periumbilical veins'),
  },
  'superficial circumflex iliac vein': {
    來源: e('腹股溝外側與前上髂棘區皮下的淺靜脈', 'Superficial veins of the subcutaneous tissue of the lateral groin and the anterior superior iliac spine region'),
    走向: e('沿腹股溝韌帶下方向內走，注入大隱靜脈近隱靜脈裂孔處', 'Runs medially below the inguinal ligament and enters the great saphenous vein near the saphenous opening'),
    引流範圍: e('下腹壁外側與髂部的皮膚與皮下組織', 'The skin and subcutaneous tissue of the lateral lower abdominal wall and iliac region'),
  },
  'deep circumflex iliac vein': {
    來源: e('髂脊附近腹壁肌肉的深靜脈，與深旋髂動脈伴行，常有兩條', 'Deep veins of the abdominal wall muscles near the iliac crest, accompanying the deep circumflex iliac artery, often as two companion veins'),
    走向: e('沿腹股溝韌帶外側、髂脊內側向內走，在下腹壁靜脈起點附近注入外髂靜脈', 'Runs medially along the lateral part of the inguinal ligament and inside the iliac crest, entering the external iliac vein near the origin of the inferior epigastric vein'),
    引流範圍: e('髂脊附近的腹壁肌肉與髂部', 'The abdominal wall muscles near the iliac crest and the iliac region'),
  },
  'thoracoepigastric vein': {
    來源: e('軀幹外側皮下的縱向淺靜脈，下端連淺腹壁靜脈，上端連外胸靜脈', 'A longitudinal superficial vein of the lateral trunk linking the superficial epigastric vein below with the lateral thoracic vein above'),
    走向: e('在胸腹壁外側皮下垂直走行，一端藉外胸靜脈通腋靜脈，另一端藉淺腹壁靜脈經大隱靜脈通股靜脈', 'Runs vertically in the subcutaneous tissue of the side of the chest and abdomen, joining the axillary vein through the lateral thoracic vein and, below, the femoral vein through the superficial epigastric vein and great saphenous vein'),
    引流範圍: e('軀幹外側的皮膚與皮下組織；上、下腔靜脈之一阻塞時成為重要側支通路', 'The skin and subcutaneous tissue of the side of the trunk; it becomes an important collateral route if the superior or inferior vena cava is obstructed'),
  },
  'internal thoracic vein': {
    來源: e('胸前壁肋間前靜脈與上腹壁靜脈等匯成，與內胸動脈伴行，下部常為兩條', 'Formed from the anterior intercostal veins and the superior epigastric vein among others, accompanying the internal thoracic artery, often as two companion veins in its lower part'),
    走向: e('沿胸骨外側、肋軟骨後方向上行，往上合成一條，在第一肋軟骨高度注入頭臂靜脈', 'Ascends behind the costal cartilages beside the sternum, merges into a single vein above and enters the brachiocephalic vein at the level of the first costal cartilage'),
    主要分支: e('肋間前靜脈、上腹壁靜脈、心包膈靜脈與胸腺、縱隔的小靜脈', 'Anterior intercostal veins, the superior epigastric vein, the pericardiacophrenic vein and small thymic and mediastinal veins'),
    引流範圍: e('胸前壁與乳房內側，並藉上腹壁靜脈與腹前壁上部相連', 'The anterior chest wall and medial breast, and, through the superior epigastric vein, the upper anterior abdominal wall'),
  },
  'lateral thoracic vein': {
    來源: e('胸外側壁與乳房外側部的靜脈，與胸外側動脈伴行', 'Veins of the lateral chest wall and lateral breast, accompanying the lateral thoracic artery'),
    走向: e('沿胸小肌外側緣上行，注入腋靜脈', 'Ascends along the lateral border of pectoralis minor and enters the axillary vein'),
    引流範圍: e('胸外側壁、前鋸肌與乳房外側部；下方與胸腹壁靜脈相連', 'The lateral chest wall, serratus anterior and lateral breast; it is connected below with the thoracoepigastric vein'),
  },
  'portal-systemic anastomoses': {
    來源: e('門靜脈系統（引流消化道）與體靜脈系統（上、下腔靜脈）在若干部位的相通處，平時血流量小，門脈血流受阻時成為側支通路', 'Sites where the portal system (draining the gut) communicates with the systemic system (superior and inferior vena cava); normally small, they become collateral routes when portal flow is obstructed'),
    走向: e('主要有四處：食道下段（左胃靜脈與奇靜脈；擴張成食道與胃底靜脈曲張）、直腸肛管（上直腸靜脈與中、下直腸靜脈；擴張成痔）、臍周（臍旁靜脈與上、下腹壁靜脈；擴張時成腹壁「海蛇頭」）、腹膜後與肝裸區（結腸後方小靜脈與腹後壁靜脈，肝裸區與膈靜脈）', 'There are four main sites: the lower esophagus (left gastric and azygos veins; dilating as esophageal and gastric varices), the rectum and anal canal (superior rectal with middle and inferior rectal veins; dilating as hemorrhoids), the umbilical region (paraumbilical with superior and inferior epigastric veins; dilating as caput medusae) and the retroperitoneum and bare area of the liver (small retrocolic veins with posterior abdominal wall veins, and the bare area with phrenic veins)'),
    主要分支: e('門靜脈側：左胃靜脈、上直腸靜脈、臍旁靜脈、結腸後小靜脈；體靜脈側：奇靜脈與半奇靜脈、中與下直腸靜脈（入內髂靜脈）、淺與下腹壁靜脈、腰靜脈與腹後壁靜脈', 'Portal side: left gastric, superior rectal, paraumbilical and retrocolic veins; systemic side: azygos and hemiazygos veins, middle and inferior rectal veins (to the internal iliac vein), superficial and inferior epigastric veins, and lumbar and posterior abdominal wall veins'),
    引流範圍: e('分流的血流：門脈血流受阻時，門靜脈系統的血液改由體靜脈回心', 'The diverted flow: when portal flow is obstructed, blood of the portal system returns to the heart through systemic veins'),
  },
});
// ===== AB-A3 end =====
// ===== AB-A4 begin: abdominal-wall muscles not yet in the muscle fact table, aponeuroses and ligaments of the abdominal wall and inguinal region, and bones of the abdominal wall (card batch AB-A4). Standard anatomy only; a field we are not sure of stays out. =====
Object.assign(CARD_EXTRAS, {
 'cremaster': {
 起點: e('由腹內斜肌最下部的肌束分出，並有少數纖維來自腹股溝韌帶中部；肌束成袢狀隨精索下行', 'Slips split off the lowest fibres of internal oblique, with a few fibres from the middle of the inguinal ligament; the fibres descend as loops along the spermatic cord'),
 止點: e('肌袢包繞精索與睪丸，內側端附著於恥骨結節與恥骨脊附近', 'The loops enclose the spermatic cord and testis; the medial ends attach near the pubic tubercle and pubic crest'),
 作用: e('收縮時把睪丸向上提向腹股溝管，藉此調節睪丸的溫度，也是提睪肌反射的效應肌；女性只有少數薄弱的肌束伴隨子宮圓韌帶', 'Draws the testis up toward the inguinal canal, helping regulate its temperature, and is the effector of the cremasteric reflex; in women only a few thin fibres accompany the round ligament of the uterus'),
 神經支配: e('生殖股神經的生殖支（L1–L2）', 'Genital branch of the genitofemoral nerve (L1–L2)'),
 血液供應: e('提睪肌動脈（下腹壁動脈的分支）', 'Cremasteric artery, a branch of the inferior epigastric artery'),
 },
 'psoas minor': {
 起點: e('第 12 胸椎與第 1 腰椎椎體的側面及其間的椎間盤', 'Sides of the bodies of T12 and L1 and the intervertebral disc between them'),
 止點: e('細長的肌腱走在腰大肌前面，止於恥骨線與髂恥隆凸，並以筋膜部分延續到髂筋膜', 'A long slender tendon lying in front of psoas major, inserting on the pectineal line and the iliopubic eminence and blending with the iliac fascia'),
 作用: e('輕微屈曲腰椎並拉緊髂筋膜；許多人缺如，缺如時不影響功能', 'Weakly flexes the lumbar spine and tenses the iliac fascia; it is absent in many people without loss of function'),
 神經支配: e('第 1 腰神經前支（L1）', 'Ventral ramus of the first lumbar nerve (L1)'),
 血液供應: e('腰動脈的分支（細小，記載不一）', 'Small branches of the lumbar arteries (reports vary)'),
 },
 'iliopsoas': {
 起點: e('腰大肌起自 T12–L5 椎體與椎間盤的側面及腰椎橫突；髂肌起自髂窩、髂脊內唇與薦髂前韌帶', 'Psoas major from the sides of the bodies and discs of T12–L5 and the lumbar transverse processes; iliacus from the iliac fossa, the inner lip of the iliac crest and the anterior sacro-iliac ligament'),
 止點: e('兩肌向下會合為一條肌腱，經腹股溝韌帶深面與髖關節前方，止於股骨小轉子', 'The two muscles unite into one tendon that passes under the inguinal ligament and in front of the hip joint to insert on the lesser trochanter of the femur'),
 作用: e('是髖關節最有力的屈肌；下肢固定時使軀幹向前屈（如仰臥起坐），腰大肌另可協助腰椎側屈', 'The strongest flexor of the hip; with the leg fixed it flexes the trunk forward (as in a sit-up), and psoas major also helps bend the lumbar spine sideways'),
 神經支配: e('腰大肌受腰神經前支（L1–L3）支配；髂肌受股神經（L2–L3）支配', 'Psoas major by the ventral rami of L1–L3; iliacus by the femoral nerve (L2–L3)'),
 血液供應: e('髂腰動脈與腰動脈的分支，髂肌另有旋股內側動脈的分支', 'Branches of the iliolumbar and lumbar arteries; iliacus also receives branches of the medial circumflex femoral artery'),
 },
 'linea alba': {
 附著: e('腹前壁正中的纖維帶，由左右三層側腹肌的腱膜在中線交織而成；上端附於劍突，下端附於恥骨聯合', 'A fibrous band in the midline of the anterior abdominal wall formed by the interlacing aponeuroses of the three flat muscles of both sides; attached above to the xiphoid process and below to the pubic symphysis'),
 毗鄰: e('位於左右腹直肌之間；臍以上較寬，臍以下變得很窄；臍環位於其中段，錐狀肌附著於其下部', 'Lies between the two rectus abdominis muscles; it is broad above the umbilicus and narrow below it, the umbilical ring lies in its middle part, and pyramidalis attaches to its lower part'),
 作用: e('把兩側側腹肌的拉力傳到中線並固定左右腹直肌鞘，維持腹前壁的完整；中線幾乎沒有血管與神經穿過，是腹部正中切口的常用路徑', 'Transmits the pull of the lateral abdominal muscles of both sides to the midline and anchors the two rectus sheaths, keeping the front wall intact; few vessels and nerves cross the midline, so it is the usual route for a midline incision'),
 },
 'semilunar line (linea semilunaris)': {
 附著: e('沿腹直肌外側緣、略向外凸的淺弧形溝，自第 9 肋軟骨尖端向下延伸到恥骨結節；是腹直肌鞘的外側緣，腹外斜肌、腹內斜肌與腹橫肌三層側腹肌的腱膜在此會合，並參與構成腹直肌鞘', 'A shallow curved groove, convex outward, along the lateral border of rectus abdominis, running from the tip of the ninth costal cartilage down to the pubic tubercle; it marks the lateral edge of the rectus sheath, where the aponeuroses of the three flat abdominal muscles (external oblique, internal oblique and transversus abdominis) meet and contribute to the sheath'),
 毗鄰: e('內側是腹直肌及其肌鞘，外側是腹橫肌的肌性部分，淺面為腹外斜肌與腹內斜肌的腱膜或肌腹', 'Medial to it lie rectus abdominis and its sheath, lateral to it the muscular part of transversus abdominis, with the aponeurosis or muscle of the two oblique muscles in front'),
 作用: e('標示腹直肌鞘的外側界，三層側腹肌的腱膜在此會合；此線與腹直肌外緣之間的腱膜部分較薄弱，是半月線疝的發生處', 'Marks the lateral limit of the rectus sheath, where the aponeuroses of the three flat muscles meet; the aponeurotic wall between this line and the lateral edge of rectus abdominis is relatively weak and is the site of semilunar-line hernias (Spigelian hernias)'),
 },
 'tendinous intersections': {
 附著: e('腹直肌肌腹內的橫行纖維帶，通常有三條（約在劍突、臍與兩者之間的高度），有時臍下另有第 4 條；牢固附於腹直肌鞘前層', 'Transverse fibrous bands within the belly of rectus abdominis, usually three (near the level of the xiphoid process, at the umbilicus and between the two), sometimes with a fourth below the umbilicus; they are firmly fixed to the anterior layer of the rectus sheath'),
 毗鄰: e('只與鞘的前層相連，後面與鞘後層之間沒有附著，因此腹直肌後方可自由滑動；把腹直肌分成數個肌節，體表呈現為分塊的外形', 'They adhere only to the anterior layer of the sheath and are free from the posterior layer, so the back of the muscle can glide; they divide rectus abdominis into segments, which gives the surface its block-like outline'),
 作用: e('把腹直肌分成數個肌節並固定於鞘前層，限制肌肉在鞘內的滑動', 'Divide the muscle into segments and anchor it to the anterior sheath, limiting its slide within the sheath'),
 },
 'arcuate line': {
 附著: e('腹直肌鞘後層下緣的弧形游離緣，約位於臍與恥骨聯合之間的中段；是腹內斜肌腱膜後層與腹橫肌腱膜轉到腹直肌前方的位置', 'The curved free lower edge of the posterior layer of the rectus sheath, about midway between the umbilicus and the pubic symphysis; it is where the posterior lamina of the internal oblique aponeurosis and the aponeurosis of transversus abdominis pass in front of rectus abdominis'),
 毗鄰: e('此線以上，腹直肌後方有後鞘；此線以下三層腱膜都走在腹直肌前面，肌肉後方只剩腹橫筋膜、腹膜外組織與腹膜；下腹壁血管在此附近進入腹直肌鞘', 'Above the line the muscle has a posterior sheath; below it all three aponeuroses pass in front of rectus abdominis, leaving only transversalis fascia, extraperitoneal tissue and peritoneum behind it; the inferior epigastric vessels enter the sheath near this line'),
 作用: e('標示腹直肌鞘構造改變的界線，是描述腹壁層次與切口、疝位置的重要標誌', 'Marks where the structure of the rectus sheath changes, an important landmark for describing the layers of the wall, incisions and hernias'),
 },
 'external oblique aponeurosis': {
 附著: e('腹外斜肌的肌腹在腹直肌外緣附近移行為寬闊的腱膜；向內參與腹直肌鞘前層並止於白線，下緣增厚並向內後方捲曲成腹股溝韌帶，連於前上髂棘與恥骨結節之間', 'The fleshy part of external oblique turns into a broad aponeurosis near the lateral border of rectus abdominis; medially it forms part of the anterior rectus sheath and ends at the linea alba, and its lower border thickens and curls inward to form the inguinal ligament between the anterior superior iliac spine and the pubic tubercle'),
 毗鄰: e('淺面是淺筋膜與皮膚，深面是腹內斜肌；髂腹股溝神經走在其深面；近恥骨處腱膜纖維分開形成淺腹股溝環', 'In front are the superficial fascia and skin, behind is internal oblique; the ilioinguinal nerve runs deep to it; near the pubis its fibres part to form the superficial inguinal ring'),
 作用: e('構成腹直肌鞘前層與腹股溝管前壁，並把腹外斜肌的收縮力傳到白線與骨盆', 'Forms the anterior layer of the rectus sheath and the anterior wall of the inguinal canal, and transmits the pull of external oblique to the linea alba and the pelvis'),
 },
 'aponeurosis of internal oblique': {
 附著: e('腹內斜肌在腹直肌外緣附近移行為腱膜；弓狀線以上分成前、後兩層包住腹直肌，前層與腹外斜肌腱膜、後層與腹橫肌腱膜會合，都止於白線；弓狀線以下整層走在腹直肌前面', 'Internal oblique turns into an aponeurosis near the lateral border of rectus abdominis; above the arcuate line it splits into an anterior and a posterior lamina that enclose rectus abdominis, joining the external oblique aponeurosis in front and the transversus aponeurosis behind, and reaching the linea alba; below the arcuate line the whole layer passes in front of the muscle'),
 毗鄰: e('淺面是腹外斜肌腱膜，深面是腹橫肌及其腱膜；最下部的纖維與腹橫肌腱膜合成聯合肌腱', 'Superficial to it lies the external oblique aponeurosis and deep to it transversus abdominis and its aponeurosis; its lowest fibres join the transversus aponeurosis to form the conjoint tendon'),
 作用: e('構成腹直肌鞘的前層與後層（弓狀線以上），把腹內斜肌的拉力傳到白線', 'Contributes to the anterior and posterior layers of the rectus sheath above the arcuate line and carries the pull of internal oblique to the linea alba'),
 },
 'aponeurosis of transversus abdominis': {
 附著: e('腹橫肌在半月線附近移行為腱膜；弓狀線以上與腹內斜肌腱膜後層合成腹直肌鞘後層，並止於白線；弓狀線以下轉到腹直肌前面加入前鞘', 'Transversus abdominis becomes aponeurotic near the semilunar line; above the arcuate line it joins the posterior lamina of the internal oblique aponeurosis to form the posterior rectus sheath and ends at the linea alba; below the arcuate line it passes in front of rectus abdominis and joins the anterior sheath'),
 毗鄰: e('淺面是腹內斜肌，深面是腹橫筋膜；最下部的纖維與腹內斜肌腱膜合成聯合肌腱，止於恥骨脊與恥骨線', 'Superficial to it is internal oblique, deep to it is transversalis fascia; its lowest fibres join the internal oblique aponeurosis to form the conjoint tendon, which inserts on the pubic crest and pectineal line'),
 作用: e('構成腹直肌鞘後層的主要成分（弓狀線以上），把腹橫肌的束腹作用傳到白線', 'The main component of the posterior rectus sheath above the arcuate line, carrying the girdle-like action of transversus abdominis to the linea alba'),
 },
 'inguinal ligament': {
 附著: e('腹外斜肌腱膜下緣增厚並向內後方捲曲而成的纖維帶，外側附於前上髂棘，內側附於恥骨結節，整體呈向下凸的弧形', 'A fibrous band formed by the thickened lower border of the external oblique aponeurosis curling inward and backward; fixed laterally to the anterior superior iliac spine and medially to the pubic tubercle, curved with its convexity downward'),
 毗鄰: e('上方是腹股溝管；腹內斜肌與腹橫肌的下緣部分起自其外側部；深面有髂腰肌、股神經與股血管下行入大腿；下方連接闊筋膜；內側端向後折返形成腔隙韌帶', 'Above it lies the inguinal canal, with parts of internal oblique and transversus abdominis arising from its lateral part; underneath it the iliopsoas, the femoral nerve and the femoral vessels pass into the thigh; the fascia lata is attached below, and its medial end turns backward as the lacunar ligament'),
 作用: e('分隔腹部與大腿，構成腹股溝管的底，並為腹壁肌肉與大腿筋膜的附著線；前上髂棘與恥骨聯合連線的中點（腹股溝中點）是定位股動脈的標誌；腹股溝疝在恥骨結節的上內側、股疝在其下外側', 'Separates the abdomen from the thigh, forms the floor of the inguinal canal and is an attachment line for abdominal muscles and the fascia of the thigh; the midpoint between the anterior superior iliac spine and the pubic symphysis locates the femoral artery; an inguinal hernia lies superomedial to the pubic tubercle and a femoral hernia inferolateral to it'),
 },
 'lacunar ligament': {
 附著: e('腹股溝韌帶內側端向後、向下折返形成的三角形扇狀纖維，附於恥骨線（恥骨梳）；外側緣游離，呈凹形', 'Triangular fan of fibres formed where the medial end of the inguinal ligament turns backward and downward to attach to the pectineal line of the pubis; its lateral edge is free and concave'),
 毗鄰: e('構成股環的內側界；上方連於腹股溝韌帶，後方延續為恥骨梳韌帶；內側部位於腹股溝管底部', 'Forms the medial boundary of the femoral ring; it is continuous with the inguinal ligament above and with the pectineal ligament behind, and its medial part lies in the floor of the inguinal canal'),
 作用: e('補強腹股溝管底的內側端，並圍出股環內側緣；股疝經股環下行時，此邊緣質地堅韌，容易造成嵌頓', 'Strengthens the medial end of the floor of the inguinal canal and bounds the medial edge of the femoral ring; this edge is firm and can trap a femoral hernia passing through the ring'),
 },
 'iliopectineal ligament': {
 附著: e('髂筋膜增厚形成的帶狀結構，從腹股溝韌帶深面向後下延伸，附於髂恥隆凸', 'A band formed by thickening of the iliac fascia, running from the deep surface of the inguinal ligament backward and downward to the iliopubic eminence'),
 毗鄰: e('把腹股溝韌帶深面的空間分成外側的肌腔隙與內側的血管腔隙；肌腔隙通過髂腰肌、股神經與外股皮神經，血管腔隙通過股動脈、股靜脈、股管與淋巴管', 'Divides the space under the inguinal ligament into a lateral muscular compartment and a medial vascular compartment; the muscular compartment carries iliopsoas, the femoral nerve and the lateral femoral cutaneous nerve, the vascular compartment the femoral artery and vein, the femoral canal and lymphatics'),
 作用: e('把肌腔隙與血管腔隙分開，各自容納不同內容物', 'Separates the muscular and vascular compartments, each holding different contents'),
 },
 'conjoint tendon': {
 附著: e('腹內斜肌與腹橫肌腱膜最下部的纖維合併而成的腱，附於恥骨脊與恥骨線的內側部，並與腹直肌鞘外緣相連', 'A tendon formed by the lowest fibres of the aponeuroses of internal oblique and transversus abdominis; it inserts on the pubic crest and the medial part of the pectineal line and joins the lateral edge of the rectus sheath'),
 毗鄰: e('位於精索的後內側、腹直肌外緣之後；前方有腹外斜肌腱膜與淺腹股溝環，後方緊貼腹橫筋膜', 'Lies posteromedial to the spermatic cord and behind the lateral edge of rectus abdominis; the external oblique aponeurosis and the superficial inguinal ring lie in front, and transversalis fascia directly behind'),
 作用: e('補強腹股溝管後壁的內側部（腹股溝三角），防止腹腔內容物向前突出而形成直疝；是否成為獨立的腱，各人不盡相同', 'Reinforces the medial part of the posterior wall of the inguinal canal (the inguinal triangle) and helps prevent bowel pushing forward as a direct hernia; how distinct a tendon it forms varies between people'),
 },
 'iliolumbar ligament': {
 附著: e('扇形的堅韌纖維束，由第 4、第 5 腰椎橫突尖端向外延伸到髂脊後部的內唇與髂骨內面', 'A strong fan-shaped band running from the tips of the transverse processes of L4 and L5 outward to the inner lip of the posterior part of the iliac crest and the inner surface of the ilium'),
 毗鄰: e('前方有腰大肌與腰方肌，腰方肌下端部分起自此韌帶；後方為豎脊肌', 'Psoas major and quadratus lumborum lie in front, and the lower part of quadratus lumborum partly arises from it; the erector spinae lie behind'),
 作用: e('把下位腰椎固定於髂骨，限制第 5 腰椎在薦骨上向前滑動，並限制腰薦部過度的側屈與旋轉', 'Binds the lower lumbar vertebrae to the ilium, resists forward sliding of L5 on the sacrum and limits excessive side-bending and rotation at the lumbosacral junction'),
 },
 "pectineal (cooper's) ligament": {
 附著: e('腔隙韌帶向外側延續，沿恥骨線（恥骨梳）的一條厚而堅韌的纖維帶，緊貼恥骨骨膜，並有恥骨肌筋膜與聯合肌腱的纖維加入', 'A thick tough fibrous band continuing laterally from the lacunar ligament along the pectineal line of the pubis, closely fixed to the periosteum and joined by fibres of the fascia over pectineus and of the conjoint tendon'),
 毗鄰: e('構成股環的後界；下方是恥骨肌，上方隔著腹橫筋膜與腹膜相鄰；內側端與腔隙韌帶相連', 'Forms the posterior boundary of the femoral ring; pectineus lies below it, and transversalis fascia and peritoneum lie above; continuous at its medial end with the lacunar ligament'),
 作用: e('是恥骨上緣堅固的固定帶，疝氣修補時常縫在此處作為牢固的錨點', 'A firm anchoring band along the upper border of the pubis, commonly used as a strong point for stitches in hernia repair'),
 },
 'medial crus of superficial inguinal ring': {
 附著: e('淺腹股溝環是腹外斜肌腱膜下部的三角形裂口；內側腳是裂口的內上緣，附著於恥骨聯合前面，並與對側的纖維交織', 'The superficial inguinal ring is a triangular gap in the lower external oblique aponeurosis; the medial crus is its upper medial margin and attaches to the front of the pubic symphysis, interlacing with fibres of the opposite side'),
 毗鄰: e('位於精索（女性為子宮圓韌帶）的內上方；與外側腳之間有腳間纖維橫跨，防止環口被撐開', 'Lies superomedial to the spermatic cord (round ligament of the uterus in women); intercrural fibres span between it and the lateral crus to keep the ring from spreading'),
 作用: e('與外側腳共同圍成淺腹股溝環，讓精索或子宮圓韌帶由此離開腹股溝管', 'With the lateral crus it bounds the superficial inguinal ring, through which the spermatic cord or round ligament leaves the inguinal canal'),
 },
 'lateral crus of superficial inguinal ring': {
 附著: e('淺腹股溝環的外下緣，由腹外斜肌腱膜增厚形成，附著於恥骨結節，與腹股溝韌帶的內側端相連', 'The lower lateral margin of the superficial inguinal ring, a thickening of the external oblique aponeurosis attached to the pubic tubercle and continuous with the medial end of the inguinal ligament'),
 毗鄰: e('位於精索（女性為子宮圓韌帶）的外下方，精索由其上方跨過；內側與內側腳之間有腳間纖維相連', 'Lies inferolateral to the spermatic cord (round ligament of the uterus in women), which rests on it; intercrural fibres join it to the medial crus'),
 作用: e('與內側腳共同圍成淺腹股溝環，並承托通過此環的精索或子宮圓韌帶', 'With the medial crus it bounds the superficial inguinal ring and supports the spermatic cord or round ligament passing through it'),
 },
 'median arcuate ligament': {
 附著: e('連接左右橫膈腳內側緣、橫跨主動脈前方的纖維弓，構成主動脈裂孔的前緣，約在第 12 胸椎高度', 'A fibrous arch joining the medial margins of the right and left crura of the diaphragm in front of the aorta, forming the anterior margin of the aortic hiatus at about the level of T12'),
 毗鄰: e('後方是主動脈與胸管；腹腔幹自其下緣下方發出；附近有腹腔神經節', 'The aorta and thoracic duct lie behind it; the celiac trunk arises just below its lower edge, near the celiac ganglia'),
 作用: e('構成主動脈裂孔的前緣，使主動脈由胸腔進入腹腔時不受橫膈收縮擠壓；少數人此弓位置偏低而壓迫腹腔幹起始部', 'Forms the front of the aortic hiatus so that the aorta passes from thorax to abdomen without being squeezed by the diaphragm; in some people the arch lies low and compresses the origin of the celiac trunk'),
 },
 'medial arcuate ligament': {
 附著: e('覆蓋腰大肌上部的筋膜增厚而成的腱弓，內側連於橫膈腳旁的腰椎體側面（約 L1–L2），外側附於第 1 腰椎橫突尖端', 'A tendinous arch formed by thickening of the fascia over the upper part of psoas major, attached medially to the side of the first or second lumbar vertebral body beside the crus and laterally to the tip of the transverse process of L1'),
 毗鄰: e('腰大肌與交感神經幹從其深面（後方）通過；外側接續外側弓狀韌帶', 'Psoas major and the sympathetic trunk pass behind it; laterally it continues into the lateral arcuate ligament'),
 作用: e('是橫膈腰部的起點之一，在橫膈與腰大肌之間留出通道，讓腰大肌與交感神經幹通過', 'One of the origins of the lumbar part of the diaphragm, leaving a gap between the diaphragm and psoas major through which psoas and the sympathetic trunk pass'),
 },
 'lateral arcuate ligament': {
 附著: e('覆蓋腰方肌上部的筋膜增厚而成的腱弓，內側附於第 1 腰椎橫突尖端，外側附於第 12 肋的下緣', 'A tendinous arch formed by thickening of the fascia over the upper part of quadratus lumborum, attached medially to the tip of the transverse process of L1 and laterally to the lower border of the twelfth rib'),
 毗鄰: e('腰方肌從其深面通過；肋下血管與肋下神經也在其後方進入腹壁；內側接續內側弓狀韌帶', 'Quadratus lumborum passes behind it, and the subcostal vessels and nerve also pass behind it into the abdominal wall; medially it is continuous with the medial arcuate ligament'),
 作用: e('是橫膈腰部的起點之一，並為腰方肌上方的橫膈附著提供腱性弓，使腰方肌能在橫膈後方通過', 'One of the origins of the lumbar part of the diaphragm, providing a tendinous arch for diaphragm fibres over quadratus lumborum so that the muscle can pass behind the diaphragm'),
 },
 'xiphoid process': {
 主要標誌: e('胸骨最下方最小的一段，呈尖形或分叉，幼年為軟骨、成年漸骨化；位於胸骨下角頂點，約在第 9 胸椎高度；上外側緣常有與第 7 肋軟骨相接的小半面', 'The smallest and lowest part of the sternum, pointed or forked, cartilaginous in youth and ossifying with age; it lies at the apex of the infrasternal angle at about the level of T9, and its upper lateral margin often has a small facet for the seventh costal cartilage'),
 相關關節: e('胸骨劍突聯合（與胸骨體，約在第 9 胸椎高度，成年後常骨化癒合）；與第 7 肋軟骨有時形成小關節', 'Xiphisternal joint with the body of the sternum, at about the level of T9, often fused by ossification in adults; sometimes a small joint with the seventh costal cartilage'),
 附著肌肉: e('腹直肌、橫膈胸骨部與胸橫肌；白線以其為上端附著', 'Rectus abdominis, the sternal part of the diaphragm and transversus thoracis; the linea alba is attached to it above'),
 },
 'pubic symphysis': {
 主要標誌: e('左右恥骨體在中線以纖維軟骨性的恥骨間盤連接；其外上方是恥骨脊與恥骨結節，下方兩側恥骨下支圍成恥骨弓', 'The bodies of the two pubic bones meet in the midline through a fibrocartilaginous interpubic disc; the pubic crest and pubic tubercle lie lateral and above it, and the two inferior pubic rami below form the subpubic arch'),
 相關關節: e('屬軟骨聯合（纖維軟骨關節），由恥骨上韌帶與恥骨弓狀韌帶加固；構成骨盆環的前方連接，妊娠期會變得較鬆動', 'A cartilaginous joint (symphysis) strengthened by the superior pubic and arcuate pubic ligaments; it closes the pelvic ring in front and loosens during pregnancy'),
 附著肌肉: e('腹直肌與錐狀肌；鄰近的恥骨體與恥骨下支上有長收肌、短收肌、股薄肌與恥骨直腸肌附著', 'Rectus abdominis and pyramidalis; on the adjacent pubic body and inferior ramus attach adductor longus, adductor brevis, gracilis and puborectalis'),
 },
 'lumbar vertebrae': {
 主要標誌: e('共五節，位於脊柱下段；椎體大而厚、呈腎形，椎孔呈三角形，棘突短而寬、向後水平伸出，橫突細長，上關節突有乳突、橫突後方有副突；腰椎前凸使其向前彎曲', 'Five vertebrae in the lower spine; the body is large, thick and kidney-shaped, the vertebral foramen triangular, the spinous process short, broad and projecting straight backward, the transverse processes slender, with mammillary processes on the superior articular processes and accessory processes behind the transverse processes; the lumbar spine curves forward (lordosis)'),
 相關關節: e('椎體間以椎間盤相連；上、下關節突組成關節突關節（上關節面朝後內，下關節面朝前外，容許屈伸與側屈、限制旋轉）；第 5 腰椎與薦骨構成腰薦關節，並以髂腰韌帶連於髂骨', 'Vertebral bodies are joined by intervertebral discs; the articular processes form facet joints (superior facets face backward and medially, inferior facets forward and laterally, permitting flexion, extension and side-bending but limiting rotation); L5 forms the lumbosacral joint with the sacrum and is tied to the ilium by the iliolumbar ligament'),
 附著肌肉: e('腰大肌（椎體與橫突）、腰方肌（橫突）、橫膈腳（L1–L3 前面，右側較長）、多裂肌與豎脊肌（棘突、橫突、乳突）、腰橫突間肌', 'Psoas major (bodies and transverse processes), quadratus lumborum (transverse processes), the crura of the diaphragm (front of L1–L3, the right longer), multifidus and erector spinae (spinous, transverse and mammillary processes) and the lumbar intertransversarii'),
 },
 'intervertebral discs': {
 主要標誌: e('相鄰椎體之間的纖維軟骨墊：周邊為同心環狀排列的纖維環，中央為膠狀的髓核，髓核略偏後；腰部椎間盤最厚，前部較後部厚，有助於形成腰椎前凸；全部椎間盤約占脊柱長度的四分之一', 'Fibrocartilage pads between adjacent vertebral bodies: an outer annulus fibrosus of concentric fibre rings around a gel-like nucleus pulposus placed slightly behind the centre; lumbar discs are the thickest and thicker in front than behind, helping to produce the lumbar lordosis; together the discs make up about a quarter of the length of the spine'),
 相關關節: e('相鄰椎體之間的軟骨聯合（纖維軟骨關節），上下以透明軟骨終板與椎體相連，前後面分別覆有前縱韌帶與後縱韌帶；後外側較薄弱，髓核突出多往此方向', 'The cartilaginous joint (symphysis) between adjacent vertebral bodies, attached above and below to the bodies by hyaline cartilage end-plates, with the anterior and posterior longitudinal ligaments on its front and back; the posterolateral part is thinner and is where the nucleus most often herniates'),
 附著肌肉: e('沒有肌肉大面積附著；腰大肌的起點包含 T12–L5 椎間盤的側面，橫膈腳起自上位腰椎椎間盤的前面', 'No muscle attaches over a large area; the origin of psoas major includes the sides of the T12–L5 discs and the diaphragmatic crura arise partly from the fronts of the upper lumbar discs'),
 },
 'eleventh rib': {
 主要標誌: e('與第 12 肋同為浮肋，前端游離、止於腹壁肌肉內，不與肋軟骨弓相連；肋頭只有單一關節面，肋結節與肋角都不明顯，肋溝淺；位於腎上部的後方', 'A floating rib, like the twelfth: its front end is free in the muscles of the abdominal wall and does not join the costal margin; the head has a single articular facet, the tubercle and angle are indistinct and the costal groove shallow; it lies behind the upper part of the kidney'),
 相關關節: e('肋頭關節（與第 11 胸椎椎體）；因結節不明顯，沒有肋橫突關節', 'Joint of the head with the body of T11 (costovertebral joint); because the tubercle is indistinct there is no costotransverse joint'),
 附著肌肉: e('腹外斜肌、腹內斜肌（下緣）、後下鋸肌、闊背肌、肋間肌、橫膈肋骨部與肋提肌', 'External oblique, internal oblique (lower border), serratus posterior inferior, latissimus dorsi, the intercostal muscles, the costal part of the diaphragm and levator costae'),
 },
 'twelfth rib': {
 主要標誌: e('最下一根浮肋，比第 11 肋短，前端游離而尖細，沒有肋結節與肋頸，肋角與肋溝缺如或不明顯，頭部只有單一關節面；長度因人而異；位於腎的後方，中間隔著橫膈與腎周脂肪；胸膜下界越過其內側部，肋下神經與血管沿其下緣下方走行', 'The lowest floating rib, shorter than the eleventh, with a free, tapering front end; it has no tubercle or neck and little or no angle or costal groove, and the head has a single facet; its length varies; it lies behind the kidney, separated from it by the diaphragm and perirenal fat; the lower pleural reflection crosses its medial part, and the subcostal nerve and vessels run below its lower border'),
 相關關節: e('肋頭關節（與第 12 胸椎椎體）；沒有肋橫突關節', 'Joint of the head with the body of T12 (costovertebral joint); there is no costotransverse joint'),
 附著肌肉: e('腰方肌（下緣內側部）、橫膈肋骨部、腹外斜肌、腹內斜肌、後下鋸肌、闊背肌、肋提肌，另有外側弓狀韌帶附著於其下緣', 'Quadratus lumborum (medial part of the lower border), the costal part of the diaphragm, external oblique, internal oblique, serratus posterior inferior, latissimus dorsi and levator costae, with the lateral arcuate ligament attached to its lower border'),
 },
 'costal cartilages': {
 主要標誌: e('共十二對，由透明軟骨構成，隨年齡逐漸鈣化；第 1 至 7 對直接連到胸骨，第 8 至 10 對依次連到上一條肋軟骨，形成肋弓，第 11、12 對很短、尖端游離於腹壁肌肉中', 'Twelve pairs of hyaline cartilage that calcify with age; the first seven join the sternum directly, the eighth to tenth each join the cartilage above to form the costal margin, and the eleventh and twelfth are short with free tips in the abdominal wall muscles'),
 相關關節: e('與肋骨相連處為不動的軟骨結合；第 1 肋軟骨與胸骨柄為軟骨結合，第 2 至 7 對與胸骨形成胸肋關節；下位數對相鄰肋軟骨之間（約第 6–9 對）有肋軟骨間關節', 'Joined to the ribs by immobile cartilaginous unions; the first joins the manubrium by synchondrosis, the second to seventh form sternocostal joints with the sternum, and the sixth to ninth have interchondral joints where they touch'),
 附著肌肉: e('腹直肌（第 5 至 7 對）、腹橫肌與橫膈肋骨部（下位肋軟骨內面）、胸橫肌（第 2 至 6 對內面）、胸大肌、肋間肌', 'Rectus abdominis (fifth to seventh), transversus abdominis and the costal part of the diaphragm (inner surfaces of the lower cartilages), transversus thoracis (inner surfaces of the second to sixth), pectoralis major and the intercostal muscles'),
 },
});
// ===== AB-A4 end =====

// ===== CP1 begin: male internal genital organs and penile erectile bodies, and the first 21 neck cards (card batch CP1). Standard anatomy only; a field we are not sure of stays out. =====
Object.assign(CARD_EXTRAS, {
  'seminal vesicle': {
    位置: e('男性骨盆內，位於膀胱底的後方、直腸的前方，在輸精管壺腹的外側；左右各一，斜向上外', 'In the male pelvis behind the base of the urinary bladder and in front of the rectum, lateral to the ampulla of the ductus deferens; one on each side, slanting upward and outward'),
    組成: e('一條彎曲盤繞的腺管，外面有結締組織包成囊狀，展開約 10 公分；管壁含平滑肌，黏膜皺褶多；下端的排泄管與同側輸精管末端會合成射精管', 'A single coiled glandular tube bound by connective tissue into a sac-like gland, about 10 cm long when unravelled, with smooth muscle in its wall and a heavily folded lining; its excretory duct joins the end of the ductus deferens of the same side to form the ejaculatory duct'),
    毗鄰: e('前方是膀胱底，後方隔著直腸膀胱筋膜（狄氏筋膜）與直腸相對；上端被直腸膀胱陷凹的腹膜覆蓋；內側是輸精管壺腹，下方接前列腺底；輸尿管在其上端的外側經過，輸精管在此由上方跨過輸尿管前方', 'The base of the bladder lies in front; behind, the rectovesical fascia (Denonvilliers fascia) separates it from the rectum, and its upper end is covered by peritoneum of the rectovesical pouch; the ampulla of the ductus deferens is medial and the base of the prostate lies below; the ureter passes lateral to its upper end, where the ductus deferens crosses in front of the ureter'),
    血液供應: e('膀胱下動脈與直腸中動脈的分支；靜脈注入膀胱前列腺靜脈叢，再入內髂靜脈', 'Branches of the inferior vesical and middle rectal arteries; veins drain to the vesicoprostatic plexus and then the internal iliac vein'),
    神經支配: e('來自下腹下神經叢（骨盆神經叢）；交感神經在射精時使平滑肌收縮', 'From the inferior hypogastric (pelvic) plexus; sympathetic fibres make the smooth muscle contract at ejaculation'),
    作用: e('分泌鹼性、含果糖的黏稠液體，占精液體積的大部分，供精子營養與活動；精囊並不貯存精子', 'Secretes the alkaline, fructose-rich fluid that forms most of the volume of semen and nourishes the sperm; it does not store sperm'),
  },
  'prostate': {
    位置: e('男性骨盆內，位於膀胱頸下方、環繞尿道起始段（前列腺尿道）；底朝上貼著膀胱頸，尖朝下接骨盆底的尿生殖膈，形如栗子，約 3 × 4 × 2 公分', 'In the male pelvis just below the neck of the bladder, surrounding the first part of the urethra (the prostatic urethra); the base faces up against the bladder neck and the apex rests on the pelvic floor (urogenital diaphragm); chestnut-shaped, about 3 × 4 × 2 cm'),
    組成: e('腺體與纖維肌肉組織各半，外面包有纖維性的被囊；分成前、中、後與兩側葉；後方有兩條射精管斜向穿過，開口於前列腺尿道的精阜', 'Half glandular and half fibromuscular tissue inside a fibrous capsule; described as anterior, middle, posterior and two lateral lobes; the two ejaculatory ducts pass obliquely through its posterior part and open on the seminal colliculus of the prostatic urethra'),
    毗鄰: e('前方隔著含靜脈叢的恥骨後間隙對向恥骨聯合；後方隔著直腸膀胱筋膜緊貼直腸前壁，可由肛門指診摸到後面；上方是膀胱與精囊；下方與兩側有肛提肌的前列腺提肌部包繞', 'In front, the retropubic space with its venous plexus separates it from the pubic symphysis; behind, the rectovesical fascia separates it from the front wall of the rectum, so its back surface can be felt on rectal examination; the bladder and seminal vesicles lie above, and the prostatic part of levator ani wraps its lower and lateral aspects'),
    血液供應: e('膀胱下動脈為主，並有直腸中動脈與內陰動脈的分支；靜脈注入前列腺靜脈叢，再入內髂靜脈', 'Mainly the inferior vesical artery, with branches of the middle rectal and internal pudendal arteries; veins drain to the prostatic venous plexus and then the internal iliac vein'),
    神經支配: e('下腹下神經叢發出的前列腺神經叢；交感神經促使射精時腺體與肌肉收縮，副交感神經來自骨盆內臟神經（S2–S4）', 'Prostatic plexus from the inferior hypogastric plexus; sympathetic fibres cause contraction of the gland and its muscle at ejaculation, and parasympathetic fibres come from the pelvic splanchnic nerves (S2–S4)'),
    作用: e('分泌稀薄、微酸的乳白色液體（含檸檬酸、酸性磷酸酶與前列腺特異抗原），約占精液的三成，有助精子活動與精液液化；環繞尿道的肌肉組織在射精時封住膀胱頸', 'Secretes a thin, milky, slightly acid fluid (containing citric acid, acid phosphatase and prostate-specific antigen) that makes up about a third of semen and aids sperm motility and liquefaction; its muscular tissue around the urethra closes the bladder neck at ejaculation'),
  },
  'ductus deferens': {
    位置: e('始於副睪尾，經精索上行穿過腹股溝管，由深腹股溝環進入骨盆，跨過髂外血管，沿骨盆側壁向後，在輸尿管前方跨過，再轉到膀胱後方、精囊內側', 'Starts at the tail of the epididymis, ascends in the spermatic cord through the inguinal canal, enters the pelvis at the deep inguinal ring, crosses the external iliac vessels, runs back along the pelvic side wall, crosses in front of the ureter and then passes behind the bladder, medial to the seminal vesicle'),
    組成: e('長約 45 公分的肌性管道，管壁厚、管腔窄，摸起來像堅硬的繩索；接近膀胱底處膨大成輸精管壺腹，末端與精囊的排泄管會合成射精管', 'A muscular tube about 45 cm long with a thick wall and narrow lumen, feeling like a firm cord; near the base of the bladder it widens into the ampulla, and its end joins the duct of the seminal vesicle to form the ejaculatory duct'),
    毗鄰: e('在精索內位於其他成分的後方；在骨盆內由外向內跨過輸尿管的前方，壺腹位於膀胱底後面、直腸前方，外側是精囊', 'In the spermatic cord it lies behind the other contents; in the pelvis it crosses in front of the ureter, and the ampulla lies on the back of the bladder in front of the rectum, medial to the seminal vesicle'),
    血液供應: e('輸精管動脈（多由膀胱下動脈或臍動脈發出），與睪丸動脈互相吻合；靜脈入蔓狀靜脈叢與膀胱靜脈叢', 'The artery to the ductus deferens (usually from the inferior vesical or umbilical artery), which anastomoses with the testicular artery; veins drain to the pampiniform and vesical plexuses'),
    神經支配: e('下腹下神經叢的交感神經纖維，使管壁平滑肌收縮', 'Sympathetic fibres from the pelvic plexus, which make the smooth muscle of the wall contract'),
    作用: e('以強力的蠕動把成熟的精子由副睪送往射精管；輸精管結紮即切斷此管而達到絕育', 'Carries mature sperm from the epididymis to the ejaculatory duct by strong peristalsis; vasectomy cuts this tube to cause sterility'),
  },
  'epididymis': {
    位置: e('貼在睪丸的後外側緣，位於陰囊內；分為上端膨大的頭、中段的體與下端的尾，尾部向上轉成輸精管', 'Lies along the posterolateral border of the testis inside the scrotum; it has an enlarged head at the top, a body and a tail below, which turns upward as the ductus deferens'),
    組成: e('一條高度盤曲的單一細管，拉直約 6 公尺，包在結締組織內；管壁襯有帶靜纖毛的假複層柱狀上皮，外有平滑肌', 'A single, highly coiled fine tube about 6 m long when straightened, bound in connective tissue; its wall is lined with pseudostratified columnar epithelium bearing stereocilia and has smooth muscle outside'),
    毗鄰: e('頭部以十餘條輸出小管連到睪丸網；體部與睪丸之間隔著睪丸鞘膜的副睪竇；外面被睪丸鞘膜覆蓋，後內側緣有輸精管上行', 'The head is connected to the rete testis by about a dozen efferent ductules; the sinus of the epididymis (a cleft of the tunica vaginalis) lies between the body and the testis; it is covered by the tunica vaginalis, and the ductus deferens ascends on its posteromedial side'),
    血液供應: e('睪丸動脈與輸精管動脈的分支；靜脈入蔓狀靜脈叢', 'Branches of the testicular artery and the artery to the ductus deferens; veins drain to the pampiniform plexus'),
    神經支配: e('睪丸神經叢的交感纖維（約 T10–T11，可到 L1），並有下腹下神經叢的纖維；痛覺牽涉到臍周與下腹部', 'Sympathetic fibres of the testicular plexus (about T10–T11, up to L1) and fibres of the pelvic plexus; pain can be referred to the periumbilical region and lower abdomen'),
    作用: e('讓精子在此成熟、獲得活動力並暫時貯存，同時吸收睪丸液；精子在副睪內約停留十餘天', 'Where sperm mature and gain motility and are stored for a time, with reabsorption of testicular fluid; sperm spend roughly a couple of weeks in it'),
  },
  'testis': {
    位置: e('陰囊內左右各一，呈卵圓形；通常左側位置略低；成人長約 4.5 至 5 公分，胚胎期由腹腔後壁下降經腹股溝管入陰囊', 'One in each side of the scrotum, oval in shape, the left usually hanging a little lower; about 4.5–5 cm long in the adult; it descends in the fetus from the back wall of the abdomen through the inguinal canal into the scrotum'),
    組成: e('外包堅韌的白膜；白膜向內伸入把睪丸分成約 250 個小葉，內有盤曲的生精小管，匯合成睪丸網；小管之間的間質細胞分泌睪固酮', 'Wrapped in a tough tunica albuginea that sends septa inward to divide it into about 250 lobules containing coiled seminiferous tubules, which merge into the rete testis; interstitial cells between the tubules secrete testosterone'),
    毗鄰: e('前面與兩側被睪丸鞘膜臟層覆蓋；副睪貼在後外側緣；上端有精索進出；陰囊肉膜與提睪肌包在最外面', 'The front and sides are covered by the visceral layer of the tunica vaginalis; the epididymis lies along the posterolateral border and the spermatic cord leaves at the upper end; the dartos and cremaster coverings surround it'),
    血液供應: e('睪丸動脈（起自腹主動脈，約在 L2 高度），並有提睪肌動脈與輸精管動脈的吻合支；靜脈匯成蔓狀靜脈叢，再合成睪丸靜脈', 'The testicular artery (from the abdominal aorta at about L2), with anastomoses from the cremasteric artery and the artery to the ductus deferens; veins form the pampiniform plexus, which merges into the testicular vein'),
    神經支配: e('睪丸神經叢的交感纖維（約 T10–T11，可到 L1）；痛覺沿相同節段上傳，睪丸疼痛可牽涉到臍周與下腹部', 'Sympathetic fibres of the testicular plexus (about T10–T11, up to L1); pain fibres travel back along the same segments, so testicular pain can be referred to the periumbilical region and lower abdomen'),
    作用: e('在生精小管內製造精子，並由間質細胞分泌睪固酮；陰囊使睪丸維持比體溫低的溫度，才能正常生精', 'Produces sperm in the seminiferous tubules and, through its interstitial cells, secretes testosterone; the scrotum keeps the testis below body temperature, which sperm production needs'),
  },
  'corpus cavernosum of penis': {
    位置: e('陰莖背側的左右一對圓柱形勃起組織，從陰莖根部的陰莖腳沿陰莖體延伸到龜頭後方', 'The paired cylinders of erectile tissue on the dorsal side of the penis, running from the crura at the root of the penis along the shaft to just behind the glans'),
    組成: e('外包堅厚的白膜，內部是海綿狀的血竇；兩側在中線互相貼合，中央各有陰莖深動脈通過；後端分開成陰莖腳，附著於坐骨恥骨支', 'Enclosed in a thick tunica albuginea and filled with spongy vascular spaces; the two bodies lie together in the midline, each with a deep artery of the penis in its centre, and posteriorly separate as the crura, attached to the ischiopubic rami'),
    毗鄰: e('腹側的溝內容納尿道海綿體；陰莖腳外面有坐骨海綿體肌覆蓋；背側有陰莖背動脈、背靜脈與背神經', 'A groove on the underside holds the corpus spongiosum; the crura are covered by ischiocavernosus; the dorsal vessels and dorsal nerve of the penis run along the upper surface'),
    血液供應: e('陰莖深動脈（內陰動脈的分支），螺旋狀動脈使血竇充盈；靜脈由深背靜脈與海綿體靜脈引流', 'The deep artery of the penis (a branch of the internal pudendal artery), whose coiled helicine branches fill the sinuses; veins drain through the deep dorsal and cavernous veins'),
    神經支配: e('勃起由骨盆內臟神經（副交感，S2–S4）經海綿體神經控制；感覺來自陰部神經的陰莖背神經', 'Erection is controlled by parasympathetic fibres from the pelvic splanchnic nerves (S2–S4) through the cavernous nerves; sensation comes from the dorsal nerve of the penis, a branch of the pudendal nerve'),
    作用: e('勃起時血液灌滿血竇而變硬挺直，使陰莖能進入陰道', 'Fills with blood in erection, making the penis rigid so that it can enter the vagina'),
  },
  'corpus spongiosum of penis': {
    位置: e('位於陰莖腹側正中、兩個陰莖海綿體下方的溝內，單一一條；後端膨大成陰莖球，前端膨大成龜頭', 'A single body in the midline of the underside of the penis, lying in the groove below the two corpora cavernosa; it expands behind as the bulb of the penis and in front as the glans'),
    組成: e('勃起組織，白膜比陰莖海綿體薄；尿道貫穿其全長（在陰莖球處偏向背側，進入球的上面）', 'Erectile tissue with a thinner tunica albuginea than the corpora cavernosa; the urethra runs through its whole length (at the bulb it lies toward the dorsal side, entering the upper surface of the bulb)'),
    毗鄰: e('陰莖球附著於會陰膜下面，外面覆有球海綿體肌；背側緊貼兩個陰莖海綿體', 'The bulb is attached to the lower surface of the perineal membrane and covered by bulbospongiosus; its upper surface lies against the two corpora cavernosa'),
    血液供應: e('陰莖球動脈與尿道動脈（內陰動脈的分支）', 'The artery of the bulb and the urethral artery, branches of the internal pudendal artery'),
    神經支配: e('勃起由海綿體神經（副交感，S2–S4）控制；感覺由陰部神經的分支負責', 'Erection is controlled by the cavernous nerves (parasympathetic, S2–S4); sensation is carried by branches of the pudendal nerve'),
    作用: e('勃起時比陰莖海綿體柔軟，使尿道保持通暢，讓精液能通過；並形成龜頭', 'Remains softer than the corpora cavernosa in erection so that the urethra stays open for semen to pass, and forms the glans'),
  },
  'glans penis': {
    位置: e('陰莖最前端的圓錐形膨大，由尿道海綿體的前端擴大形成，帽狀覆蓋兩個陰莖海綿體的前端', 'The conical expanded tip of the penis, formed by the enlarged front end of the corpus spongiosum, capping the ends of the two corpora cavernosa'),
    組成: e('勃起組織，表面覆有薄而富含感覺神經末梢的皮膚；後緣隆起成冠，其後方是冠狀溝；腹側有繫帶，尖端有尿道外口', 'Erectile tissue covered by thin skin rich in sensory nerve endings; the corona forms the rear margin, with the coronal sulcus behind it; there is a frenulum on the underside and the external urethral orifice opens at the tip'),
    毗鄰: e('包皮在未切除時蓋住龜頭；冠狀溝把龜頭與陰莖體分開', 'The prepuce covers it when not circumcised; the coronal sulcus separates it from the shaft'),
    血液供應: e('陰莖背動脈與尿道動脈（內陰動脈的分支）', 'The dorsal artery of the penis and the urethral artery, branches of the internal pudendal artery'),
    神經支配: e('陰莖背神經（陰部神經的分支），感覺極為敏銳', 'The dorsal nerve of the penis, a branch of the pudendal nerve; sensation is very acute'),
    作用: e('是陰莖感覺最敏銳的部位，尿道外口開在尖端，尿與精液由此排出', 'The most sensitive part of the penis, with the external urethral orifice at its tip, through which urine and semen leave'),
  },
  'superior horn of thyroid cartilage': {
    位置: e('甲狀軟骨板後緣向上延伸的細長突起，每側一個，位於舌骨大角的下方，約在第四頸椎高度', 'The slender process rising from the back border of each lamina of the thyroid cartilage, lying below the greater horn of the hyoid bone at about the level of C4'),
    組成: e('透明軟骨；末端稍向內彎，頂端圓鈍', 'Hyaline cartilage; the tip curves slightly inward and ends bluntly'),
    毗鄰: e('尖端以外側甲狀舌骨韌帶連到舌骨大角；鄰近的後緣有顎咽肌、莖突咽肌與咽縮肌的纖維附著；上喉動脈與上喉神經內支在其前方穿過甲狀舌骨膜', 'Its tip is joined to the greater horn of the hyoid by the lateral thyrohyoid ligament; fibres of palatopharyngeus, stylopharyngeus and the pharyngeal constrictors attach near its back border; the superior laryngeal artery and the internal branch of the superior laryngeal nerve pierce the thyrohyoid membrane in front of it'),
    作用: e('把喉懸吊在舌骨下方，使吞嚥時喉與舌骨一同升降', 'Suspends the larynx from the hyoid so the two rise and fall together in swallowing'),
  },
  'oblique line of thyroid cartilage': {
    位置: e('甲狀軟骨板外表面由上結節斜向前下、延伸到下結節的一條隆起線；是甲狀軟骨板外面的表面區域，每側一條', 'A raised line on the outer surface of each lamina of the thyroid cartilage, running obliquely downward and forward from the superior tubercle to the inferior tubercle; a surface region on the outer face of the lamina'),
    組成: e('軟骨表面的線狀隆起，是肌肉與筋膜的附著線', 'A linear ridge on the cartilage surface that serves as a line of muscle and fascial attachment'),
    毗鄰: e('線上附著胸骨甲狀肌與甲狀舌骨肌；下咽縮肌的甲咽部也起自此線及其後方的區域', 'Sternothyroid and thyrohyoid attach to the line, and the thyropharyngeal part of the inferior constrictor arises from it and from the area behind it'),
    作用: e('是胸骨甲狀肌與甲狀舌骨肌共同的附著線：前者向下拉喉，後者在舌骨固定時向上拉喉，使喉在吞嚥與發聲時升降', 'The common line of attachment of sternothyroid, which pulls the larynx down, and thyrohyoid, which raises it when the hyoid is fixed, so that the larynx moves up and down in swallowing and voice production'),
  },
  'vestibular ligament': {
    附著: e('前端附於甲狀軟骨內面交角處、會厭軟骨附著點的下方，後端附於杓狀軟骨前外側面；是四邊膜下緣游離而增厚的部分', 'Attached in front to the inner surface of the thyroid angle just below the epiglottis and behind to the anterolateral surface of the arytenoid cartilage; the thickened free lower edge of the quadrangular membrane'),
    毗鄰: e('位於前庭襞（假聲帶）內，在聲帶韌帶的上方；兩者之間是喉室', 'Lies inside the vestibular fold (false vocal cord), above the vocal ligament, with the laryngeal ventricle between the two'),
    作用: e('支撐前庭襞，使其向喉腔突出；前庭襞不參與發聲，但可在咳嗽與用力時閉合以保護氣道', 'Supports the vestibular fold and keeps it projecting into the laryngeal cavity; the fold does not produce voice but can close in coughing and straining to protect the airway'),
  },
  'dens of axis': {
    主要標誌: e('從樞椎椎體上面向上突出的齒狀突起（齒突），高約 1.5 公分，位於寰椎前弓的後方、寰椎橫韌帶的前方；前面有與前弓相接的關節面，後面有與橫韌帶相接的小面，尖端是齒突尖', 'The tooth-like process rising from the upper surface of the body of the axis, about 1.5 cm high, behind the anterior arch of the atlas and in front of its transverse ligament; the front carries a facet for the anterior arch, the back a facet for the transverse ligament, and the tip is the apex of the dens'),
    相關關節: e('寰軸正中關節（與寰椎前弓的前面小關節面，以及後面的寰椎橫韌帶）；是頭帶著寰椎左右旋轉的支點', 'The median atlanto-axial joint (with the anterior arch of the atlas in front and the transverse ligament of the atlas behind); it is the pivot about which the head turns with the atlas'),
    附著肌肉: e('沒有肌肉直接附著；附著的是韌帶：尖端有齒突尖韌帶與兩條翼狀韌帶（連到枕骨髁），後方有寰椎十字韌帶的橫韌帶', 'No muscle attaches directly; ligaments attach instead: the apical ligament and the two alar ligaments (to the occipital condyles) at the tip and the transverse ligament of the cruciate ligament behind'),
  },
  'superior belly of omohyoid': {
    起點: e('中間腱：位於頸部深處，約在環狀軟骨高度，由頸深筋膜形成的帶懸吊並連到鎖骨', 'The intermediate tendon, deep in the neck at about the level of the cricoid cartilage, held by a band of deep cervical fascia connected to the clavicle'),
    止點: e('舌骨體下緣外側部，位於胸骨舌骨肌止點的外側', 'The lower border of the body of the hyoid bone, lateral to the insertion of sternohyoid'),
    作用: e('下壓並向後拉舌骨，吞嚥或說話後使舌骨回位；並使頸深筋膜繃緊，幫助維持頸內靜脈通暢', 'Depresses and retracts the hyoid bone, returning it to place after swallowing or speaking, and tenses the deep cervical fascia, which helps keep the internal jugular vein open'),
    神經支配: e('頸神經袢的分支，主要來自上根（C1）', 'Branches of the ansa cervicalis, mainly from its superior root (C1)'),
    血液供應: e('甲狀腺上、下動脈的分支，另有舌動脈與頸橫動脈的小支', 'Branches of the superior and inferior thyroid arteries, with small twigs from the lingual and transverse cervical arteries'),
  },
  'inferior belly of omohyoid': {
    起點: e('肩胛骨上緣、肩胛上切跡附近，並有肩胛上橫韌帶的一部分纖維', 'The upper border of the scapula near the suprascapular notch, with some fibres from the superior transverse scapular ligament'),
    止點: e('中間腱（在胸鎖乳突肌後方，以筋膜帶繫於鎖骨）', 'The intermediate tendon (behind sternocleidomastoid, held to the clavicle by a band of fascia)'),
    作用: e('斜向內上方橫越頸後三角下部，與上腹共同下壓舌骨；是肩胛鎖骨三角（鎖骨上三角）的上界，並使頸深筋膜繃緊', 'Passes forward and upward across the lower part of the posterior triangle and, with the superior belly, depresses the hyoid; it forms the upper boundary of the omoclavicular (subclavian) triangle and tenses the deep cervical fascia'),
    神經支配: e('頸神經袢（C1–C3）的分支', 'Branches of the ansa cervicalis (C1–C3)'),
    血液供應: e('甲狀腺上、下動脈的分支，另有舌動脈與頸橫動脈的小支', 'Branches of the superior and inferior thyroid arteries, with small twigs from the lingual and transverse cervical arteries'),
  },
  'transverse cervical nerve': {
    來源: e('頸叢皮支，由第二、第三頸神經前支（C2–C3）組成', 'A cutaneous branch of the cervical plexus formed from the anterior rami of C2 and C3'),
    走向: e('由胸鎖乳突肌後緣中點附近穿出，向前橫越胸鎖乳突肌的淺面，在頸外靜脈深面分成上行支與下行支', 'Emerges near the middle of the posterior border of sternocleidomastoid, runs forward across the muscle, deep to the external jugular vein, and divides into ascending and descending branches'),
    主要分支: e('上行支與下行支；上行支與面神經頸支吻合', 'Ascending and descending branches; the ascending branches join the facial nerve at its cervical branch'),
    支配範圍: e('頸前外側部的皮膚，由下頜骨下緣到胸骨上方', 'The skin of the front and side of the neck, from the lower border of the mandible to the top of the sternum'),
  },
  'supraclavicular nerves': {
    來源: e('頸叢皮支，起自第三、第四頸神經前支（C3–C4）', 'Cutaneous branches of the cervical plexus from the anterior rami of C3 and C4'),
    走向: e('合成一條共幹，由胸鎖乳突肌後緣中點附近穿出，向下經頸闊肌深面進入頸後三角，在鎖骨上方分成內側、中間與外側三組支', 'Emerge together near the middle of the posterior border of sternocleidomastoid, descend through the posterior triangle under platysma and divide above the clavicle into medial, intermediate and lateral groups'),
    主要分支: e('內側、中間與外側鎖骨上神經，越過鎖骨淺面分布到胸壁與肩', 'Medial, intermediate and lateral supraclavicular nerves, which cross the clavicle to reach the chest wall and shoulder'),
    支配範圍: e('頸下部、鎖骨區與胸壁上部（到第二肋附近）以及肩部上方的皮膚', 'The skin of the lower neck, the clavicular region, the upper chest wall (down to about the second rib) and the top of the shoulder'),
  },
  'superior root of ansa cervicalis': {
    來源: e('第一頸神經（C1）的纖維，先隨舌下神經走，在其越過枕動脈起點的彎曲處離開', 'Fibres of the first cervical nerve (C1) that travel with the hypoglossal nerve and leave it at its bend around the origin of the occipital artery'),
    走向: e('沿頸總動脈的淺面或鞘內向下行，在頸部中段與下根會合，構成頸神經袢', 'Descends on the front of the common carotid artery, on or within its sheath, and in the middle of the neck joins the inferior root to form the ansa cervicalis'),
    主要分支: e('發出分支到肩胛舌骨肌上腹，並向下與下根相接成袢', 'Gives a branch to the superior belly of omohyoid and continues down to join the inferior root'),
    支配範圍: e('肩胛舌骨肌上腹，並經頸神經袢支配胸骨舌骨肌與胸骨甲狀肌', 'The superior belly of omohyoid and, through the ansa cervicalis, sternohyoid and sternothyroid'),
  },
  'inferior root of ansa cervicalis': {
    來源: e('頸叢，由第二、第三頸神經（C2–C3）的纖維合成', 'The cervical plexus, from fibres of C2 and C3'),
    走向: e('繞過頸內靜脈的外側（偶在其前方或後方）向下前行，在頸部中段於頸動脈鞘前方與上根合成頸神經袢', 'Winds around the lateral side of the internal jugular vein (occasionally in front of or behind it) and passes forward and down to join the superior root in front of the carotid sheath in the middle of the neck'),
    主要分支: e('頸神經袢發出分支到肩胛舌骨肌、胸骨舌骨肌與胸骨甲狀肌', 'The ansa cervicalis gives branches to omohyoid, sternohyoid and sternothyroid'),
    支配範圍: e('肩胛舌骨肌下腹，並與上根合力支配舌骨下肌群（甲狀舌骨肌除外）', 'The inferior belly of omohyoid, and with the superior root the infrahyoid muscles other than thyrohyoid'),
  },
  'inferior laryngeal nerve': {
    來源: e('喉返神經的終末部：喉返神經在氣管食道溝內上行，到達環甲關節後方、下咽縮肌下緣處進入喉，此後稱為下喉神經', 'The terminal part of the recurrent laryngeal nerve: after the recurrent nerve ascends in the groove between trachea and oesophagus and enters the larynx behind the cricothyroid joint under the lower border of the inferior constrictor, it is called the inferior laryngeal nerve'),
    走向: e('喉返神經：右側勾繞右鎖骨下動脈，左側勾繞主動脈弓，在氣管食道溝內上行；其終末部即下喉神經，進入喉後分成前支與後支，後支與喉上神經內支吻合（加倫吻合）', 'The recurrent laryngeal nerve loops under the right subclavian artery on the right and under the aortic arch on the left and ascends in the groove between trachea and oesophagus; its terminal part is the inferior laryngeal nerve, which divides in the larynx into anterior and posterior branches, the posterior joining the internal branch of the superior laryngeal nerve (communication of Galen)'),
    主要分支: e('前支與後支，另有與喉上神經內支相連的交通支', 'Anterior and posterior branches, with a communicating branch to the internal branch of the superior laryngeal nerve'),
    支配範圍: e('運動：除環甲肌外的所有喉內肌；感覺：聲帶以下的喉黏膜；損傷會造成聲音沙啞與聲帶麻痺', 'Motor: all the intrinsic muscles of the larynx except cricothyroid; sensory: the laryngeal mucosa below the vocal folds; injury causes hoarseness and vocal fold paralysis'),
  },
  'superior laryngeal nerve': {
    來源: e('迷走神經，由下（結狀）神經節附近發出', 'The vagus nerve, arising near its inferior (nodose) ganglion'),
    走向: e('沿咽側壁、在頸內動脈後內側下行，約在舌骨大角高度分成內支與外支', 'Descends along the side of the pharynx, behind and medial to the internal carotid artery, and divides at about the level of the greater horn of the hyoid bone into internal and external branches'),
    主要分支: e('內支（感覺，穿甲狀舌骨膜）與外支（運動，到環甲肌）', 'Internal branch (sensory, piercing the thyrohyoid membrane) and external branch (motor, to cricothyroid)'),
    支配範圍: e('運動：環甲肌與下咽縮肌的一部分；感覺：聲帶以上的喉黏膜、會厭與舌根後部', 'Motor: cricothyroid and part of the inferior constrictor; sensory: the laryngeal mucosa above the vocal folds, the epiglottis and the back of the tongue base'),
  },
  'external branch of superior laryngeal nerve': {
    來源: e('喉上神經在舌骨大角高度分出的較細終支', 'The smaller terminal branch of the superior laryngeal nerve, given off at about the level of the greater horn of the hyoid'),
    走向: e('沿咽下縮肌的外面、胸骨甲狀肌深面下行，與甲狀腺上動脈伴行並靠近甲狀腺上極，最後到達環甲肌', 'Runs down on the outer surface of the inferior constrictor, deep to sternothyroid, accompanying the superior thyroid artery near the upper pole of the thyroid gland, to reach cricothyroid'),
    主要分支: e('到環甲肌的運動支，並分支到下咽縮肌', 'A motor branch to cricothyroid and twigs to the inferior constrictor'),
    支配範圍: e('環甲肌（拉緊聲帶）與下咽縮肌的一部分；甲狀腺切除時損傷會使音調降低、不易發高音', 'Cricothyroid (which tenses the vocal folds) and part of the inferior constrictor; injury in thyroid surgery lowers the pitch of the voice and makes high notes hard'),
  },
  'internal branch of superior laryngeal nerve': {
    來源: e('喉上神經在舌骨大角高度分出的較粗終支', 'The larger terminal branch of the superior laryngeal nerve, given off at about the level of the greater horn of the hyoid'),
    走向: e('與上喉動脈一同穿過甲狀舌骨膜進入喉，在梨狀隱窩的黏膜下向後下行', 'Pierces the thyrohyoid membrane with the superior laryngeal artery to enter the larynx and runs back and down beneath the mucosa of the piriform fossa'),
    主要分支: e('上支、下支，其中下支與下喉神經後支吻合', 'Upper and lower branches, the lower of which joins the posterior branch of the inferior laryngeal nerve'),
    支配範圍: e('感覺：聲帶以上的喉黏膜、會厭與舌根後部的黏膜；是咳嗽反射的傳入支', 'Sensory: the mucosa of the larynx above the vocal folds, the epiglottis and the back of the tongue base; it is the afferent limb of the cough reflex'),
  },
  'superior cervical ganglion': {
    來源: e('頸部交感神經幹最上端的神經節，也是最大的一個；節前纖維來自胸髓上段側角（T1–T2），經交感神經幹上行到此換神經元', 'The uppermost and largest ganglion of the cervical sympathetic trunk; preganglionic fibres come from the lateral horn of the upper thoracic cord (T1–T2) and ascend in the sympathetic trunk to synapse here'),
    走向: e('約長 2.5 公分，位於第二、三頸椎橫突前方、頭長肌前面；前方是頸內動脈，外側是頸內靜脈（兩者在頸動脈鞘內），迷走神經與舌下神經在其前外側；節後纖維循動脈或隨頸神經上行下行', 'About 2.5 cm long, in front of the transverse processes of C2 and C3 and in front of longus capitis; the internal carotid artery lies in front and the internal jugular vein lateral to it (both in the carotid sheath), with the vagus and hypoglossal nerves anterolateral; postganglionic fibres travel along arteries or with the cervical nerves'),
    主要分支: e('頸內動脈神經叢、頸外動脈神經叢、灰交通支（到 C1–C4）、上心神經與咽支', 'Internal and external carotid plexuses, grey rami communicantes (to C1–C4), the superior cardiac nerve and pharyngeal branches'),
    支配範圍: e('頭頸部的汗腺、豎毛肌與血管平滑肌，瞳孔開大肌與上瞼板肌；損傷會造成霍納氏症候群', 'Sweat glands, arrector pili muscles and vascular smooth muscle of the head and neck, dilator pupillae and the superior tarsal muscle; injury causes Horner syndrome'),
  },
  'middle cervical ganglion': {
    來源: e('頸部交感神經幹上最小的神經節，常缺或與其他神經節融合；節前纖維來自胸髓上段側角（T1–T2）', 'The smallest ganglion of the cervical sympathetic trunk, often absent or fused with a neighbour; preganglionic fibres come from the lateral horn of the upper thoracic cord (T1–T2)'),
    走向: e('約在第六頸椎高度（環狀軟骨處），靠近甲狀腺下動脈；位於頸動脈鞘後方、頸長肌前面；下方以鎖骨下襻（繞鎖骨下動脈的神經索）與頸胸神經節相連', 'At about the level of C6 (the cricoid cartilage), close to the inferior thyroid artery, behind the carotid sheath and in front of longus colli; below, it is joined to the cervicothoracic ganglion by the ansa subclavia, a nerve loop around the subclavian artery'),
    主要分支: e('灰交通支（到 C5–C6）、中心神經，以及到甲狀腺與咽的分支', 'Grey rami communicantes (to C5–C6), the middle cardiac nerve and branches to the thyroid gland and pharynx'),
    支配範圍: e('心臟（經中心神經）、甲狀腺與咽的血管與腺體，以及頸部相應節段的皮膚汗腺與血管', 'The heart (through the middle cardiac nerve), the vessels and glands of the thyroid and pharynx, and the sweat glands and vessels of the corresponding cervical segments'),
  },
  'cervicothoracic ganglion': {
    來源: e('多數人由下頸神經節與第一胸神經節合併而成（星狀神經節）；節前纖維來自胸髓上段側角', 'In most people formed by fusion of the inferior cervical and first thoracic ganglia (the stellate ganglion); preganglionic fibres come from the lateral horn of the upper thoracic cord'),
    走向: e('位於第七頸椎橫突與第一肋頸前方，在椎動脈起點的後方，下方貼近胸膜頂；前方是鎖骨下動脈第一段，後方與下方是第一肋頸，外側是肺尖；以鎖骨下襻與中頸神經節相連', 'In front of the transverse process of C7 and the neck of the first rib, behind the origin of the vertebral artery and close above the cupula of the pleura; the first part of the subclavian artery lies in front, the neck of the first rib behind and below, and the apex of the lung laterally; it is linked to the middle ganglion by the ansa subclavia'),
    主要分支: e('灰交通支（到 C7、C8 與 T1）、下心神經與椎動脈周圍神經叢', 'Grey rami communicantes (to C7, C8 and T1), the inferior cardiac nerve and the plexus around the vertebral artery'),
    支配範圍: e('上肢與心臟的交感神經大多經此；阻斷此神經節可治療頭頸與上肢的某些疼痛', 'Much of the sympathetic supply of the upper limb and heart passes through it; blocking it can relieve some head, neck and arm pain'),
  },
  'anterior jugular vein': {
    來源: e('起於舌骨附近，由頦下區的淺靜脈匯合而成', 'Begins near the hyoid bone from the union of small superficial veins of the submental region'),
    走向: e('在頸前部淺筋膜內、靠近中線下行；在胸骨上方轉向外側進入胸骨上間隙，再穿到胸鎖乳突肌深面，注入頸外靜脈或鎖骨下靜脈', 'Descends in the superficial fascia of the front of the neck near the midline, turns laterally above the sternum into the suprasternal space and passes behind sternocleidomastoid to end in the external jugular or subclavian vein'),
    主要分支: e('左右兩條前頸靜脈在胸骨上間隙以頸靜脈弓橫向相連；偶有喉與甲狀腺的小靜脈注入', 'The two anterior jugular veins are linked across the suprasternal space by the jugular venous arch; small laryngeal and thyroid veins occasionally drain into it'),
    引流範圍: e('頸前部淺層的皮膚與肌肉，以及喉與甲狀腺的小靜脈', 'The superficial skin and muscle of the front of the neck, with small veins from the larynx and thyroid gland'),
  },
  'ascending cervical artery': {
    來源: e('多由甲狀腺下動脈在其轉向內側處發出，也可直接起自甲狀頸動脈幹', 'Usually from the inferior thyroid artery near its medial turn, sometimes directly from the thyrocervical trunk'),
    走向: e('沿前斜角肌的內側緣，在膈神經內側、頸椎橫突前結節的前方上行', 'Ascends along the medial border of scalenus anterior, medial to the phrenic nerve, in front of the anterior tubercles of the cervical transverse processes'),
    主要分支: e('頸椎前肌的肌支與脊髓支（經椎間孔入椎管）', 'Muscular branches and spinal branches that enter the vertebral canal through the intervertebral foramina'),
    供應範圍: e('頸深部肌肉（如頭長肌、頸長肌與斜角肌）、脊髓與其被膜；與椎動脈、枕動脈及咽升動脈的分支吻合', 'The deep neck muscles (such as longus capitis, longus colli and the scalenes), the spinal cord and its coverings; it anastomoses with branches of the vertebral, occipital and ascending pharyngeal arteries'),
  },
  'superficial branch of transverse cervical artery': {
    來源: e('頸橫動脈（起自甲狀頸動脈幹）在頸後三角內的分支，為其上行支', 'A branch of the transverse cervical artery (from the thyrocervical trunk) in the posterior triangle; its ascending branch'),
    走向: e('由頸橫動脈分出後向上、向後行，經斜方肌深面進入該肌', 'Passes upward and backward from the transverse cervical artery to the deep surface of trapezius'),
    主要分支: e('斜方肌支，並與枕動脈降支吻合', 'Branches to trapezius, anastomosing with the descending branch of the occipital artery'),
    供應範圍: e('斜方肌與周圍的頸後軟組織', 'Trapezius and the nearby soft tissue of the back of the neck'),
  },
  'deep branch of transverse cervical artery': {
    來源: e('頸橫動脈在斜方肌深面的分支，為其降支；當肩胛背動脈由頸橫動脈發出時，深支即肩胛背動脈', 'A branch of the transverse cervical artery under trapezius, its descending branch; when the dorsal scapular artery arises from the transverse cervical artery, the deep branch is the dorsal scapular artery'),
    走向: e('在提肩胛肌深面、菱形肌前方，沿肩胛骨內側緣向下行', 'Runs down along the medial border of the scapula, deep to levator scapulae and in front of the rhomboids'),
    主要分支: e('菱形肌支與肩胛骨周圍的小支，並與肩胛上動脈、旋肩胛動脈吻合', 'Branches to the rhomboids and small twigs around the scapula, anastomosing with the suprascapular and circumflex scapular arteries'),
    供應範圍: e('菱形肌、提肩胛肌與肩胛骨內側緣周圍的肌肉', 'The rhomboids, levator scapulae and the muscles around the medial border of the scapula'),
  },
});
CARD_EXTRAS['deferent duct'] = CARD_EXTRAS['ductus deferens'];
// ===== CP1 end =====
// ===== CN2 begin: neck class-C cards 22-41 (arteries of the larynx, floor of mouth and tonsil, cervical fasciae, external jugular vein, tongue and suprahyoid muscles, styloid process, submandibular ganglion and duct, ansa cervicalis). Standard anatomy only. =====
Object.assign(CARD_EXTRAS, {
  'superior laryngeal artery': {
    來源: e('甲狀腺上動脈（外頸動脈的分支）在舌骨下方附近發出的小分支', 'A small branch of the superior thyroid artery (itself a branch of the external carotid) given off near the hyoid bone'),
    走向: e('向前內下行，伴隨喉內神經一同穿過甲狀舌骨膜，進入喉內', 'Runs forward, medially and downward and, together with the internal laryngeal nerve, pierces the thyrohyoid membrane to enter the larynx'),
    主要分支: e('進入喉內後分成供應黏膜與喉內肌的細支，並與下喉動脈（甲狀腺下動脈的分支）相吻合', 'Inside the larynx it divides into fine branches to the mucosa and the intrinsic muscles, and anastomoses with the inferior laryngeal artery (a branch of the inferior thyroid artery)'),
    供應範圍: e('喉內黏膜（以聲帶以上為主）、喉內肌與會厭', 'The mucosa of the larynx (mainly above the vocal folds), the intrinsic laryngeal muscles and the epiglottis'),
  },
  'cricothyroid artery': {
    來源: e('甲狀腺上動脈走向甲狀腺上極途中發出的細小分支', 'A slender branch of the superior thyroid artery, given off on its way to the upper pole of the thyroid gland'),
    走向: e('沿環甲肌表面向內下行，橫越環甲膜前面，在中線與對側同名動脈相吻合', 'Runs medially and downward over the surface of cricothyroid across the front of the cricothyroid membrane, where it anastomoses in the midline with the artery of the opposite side'),
    主要分支: e('沒有重要的命名分支，只發出供應環甲肌與環甲膜的細支', 'No named branches of note; it gives only small twigs to cricothyroid and the cricothyroid membrane'),
    供應範圍: e('環甲肌與環甲膜附近的喉前部結構', 'Cricothyroid and the structures at the front of the larynx around the cricothyroid membrane'),
  },
  'submental artery': {
    來源: e('顏面動脈在頸部、繞過頜下腺深面後於下頜骨下緣附近發出的最大頸部分支', 'The largest cervical branch of the facial artery, given off near the lower border of the mandible after the facial artery has passed deep to the submandibular gland'),
    走向: e('沿下頜舌骨肌表面、在二腹肌前腹深面向前行，到下頜骨頦部後繞過下頜骨下緣上行至下唇與頦部', 'Runs forward on the surface of mylohyoid, deep to the anterior belly of digastric, and on reaching the chin curves over the lower border of the mandible to the lower lip and chin'),
    主要分支: e('下頜舌骨肌與二腹肌前腹的肌支、供應頜下腺的腺支，以及頦部皮支；與舌下動脈相吻合', 'Muscular branches to mylohyoid and the anterior belly of digastric, glandular branches to the submandibular gland and cutaneous branches to the chin; it anastomoses with the sublingual artery'),
    供應範圍: e('下頜舌骨肌、二腹肌前腹、頜下腺、頦部與下唇的皮膚與肌肉', 'Mylohyoid, the anterior belly of digastric, the submandibular gland, and the skin and muscles of the chin and lower lip'),
  },
  'tonsillar branch of facial artery': {
    來源: e('顏面動脈在頸部、近升顎動脈起始處發出的分支', 'A branch of the facial artery in the neck, arising near the origin of the ascending palatine artery'),
    走向: e('沿咽側壁向上，經過莖突舌肌與內翼肌之間，穿過上咽縮肌到達扁桃體', 'Ascends along the side wall of the pharynx between styloglossus and medial pterygoid, then pierces the superior constrictor to reach the tonsil'),
    主要分支: e('扁桃體的細支與延伸到舌根的細支', 'Fine branches within the tonsil and to the root of the tongue'),
    供應範圍: e('顎扁桃與舌根', 'The palatine tonsil and the root of the tongue'),
  },
  'ascending palatine artery': {
    來源: e('顏面動脈在頸部、靠近起始處發出的分支，有時起自咽升動脈（變異）', 'A branch of the facial artery in the neck close to its origin; it sometimes arises from the ascending pharyngeal artery (a variant)'),
    走向: e('沿咽側壁在莖突舌肌與莖突咽肌之間上行，越過上咽縮肌上緣，沿提顎帆肌走向軟顎', 'Ascends along the side wall of the pharynx between styloglossus and stylopharyngeus, passes over the upper border of the superior constrictor and runs along levator veli palatini toward the soft palate'),
    主要分支: e('咽支與顎支；顎支在軟顎與對側及降顎動脈（上頜動脈的分支）吻合', 'Pharyngeal and palatine branches; the palatine branch anastomoses in the soft palate with its fellow of the opposite side and with the descending palatine artery (from the maxillary artery)'),
    供應範圍: e('軟顎、上咽縮肌、咽鼓管與顎扁桃', 'The soft palate, the superior constrictor, the pharyngotympanic tube and the palatine tonsil'),
  },
  'prevertebral fascia': {
    附著: e('包被頸椎前方的椎前肌（頸長肌、頭長肌）與深層頸肌，上方附著於顱底，向下約到第 3 胸椎、與前縱韌帶融合，向外側續為覆蓋斜角肌與頸後三角底部的筋膜，並延伸為腋鞘', 'Encloses the prevertebral muscles (longus colli and longus capitis) and the deep neck muscles in front of the cervical vertebrae; above it is attached to the base of the skull, below it extends to about the level of T3 and fuses with the anterior longitudinal ligament, and laterally it continues over the scalene muscles and the floor of the posterior triangle and extends as the axillary sheath'),
    毗鄰: e('由後向前依序為椎前筋膜、危險間隙、翼狀筋膜（椎前筋膜前方的一層）、咽後間隙，再往前是頰咽筋膜（臟層筋膜的一部分）；危險間隙位於翼狀筋膜與椎前筋膜之間；外側為頸動脈鞘，頸交感神經幹貼在其前面', 'From behind forward: the prevertebral fascia, the danger space, the alar fascia (a layer of the prevertebral fascia in front of it), the retropharyngeal space, and then the buccopharyngeal fascia (part of the visceral fascia); the danger space lies between the alar fascia and the prevertebral fascia; the carotid sheath is lateral and the cervical sympathetic trunk lies on its front surface'),
    作用: e('形成脊柱與椎前肌的筋膜鞘；其前層（翼狀筋膜）構成咽後間隙的後界；使頸部感染不易直接侵入脊柱與椎前肌，並引導膿液沿筋膜平面向上下擴散', 'Forms the fascial sheath of the spine and prevertebral muscles; its anterior layer (the alar fascia) forms the posterior boundary of the retropharyngeal space; it keeps neck infection from spreading directly to the spine and prevertebral muscles and guides pus along its planes upward and downward'),
  },
  'pretracheal fascia': {
    附著: e('臟層筋膜的前部：肌層部上方附著舌骨，臟層部附著甲狀軟骨與環狀軟骨，向下進入胸腔，與心包的纖維層相續；包裹甲狀腺、氣管與食道，覆蓋咽肌外面的後部為頰咽筋膜', 'The front part of the visceral fascia: its muscular part is attached above to the hyoid bone and its visceral part to the thyroid and cricoid cartilages; it passes down into the thorax and merges with the fibrous pericardium; it wraps the thyroid gland, trachea and oesophagus, and its posterior part covering the outer surface of the pharyngeal muscles is the buccopharyngeal fascia'),
    毗鄰: e('前方（淺面）為舌骨下肌群，被其肌層部包住；後方為咽後間隙（以頰咽筋膜為前界、翼狀筋膜為後界）與椎前筋膜；兩側與頸動脈鞘相連', 'In front (superficially) are the infrahyoid muscles, enclosed by its muscular part; behind lie the retropharyngeal space (bounded in front by the buccopharyngeal fascia and behind by the alar fascia) and the prevertebral fascia; at the sides it blends with the carotid sheath'),
    作用: e('形成頸部臟器（甲狀腺、喉、氣管、咽、食道）共用的筋膜鞘，吞嚥時讓它們能隨喉上下移動；感染可沿此層向下進入前縱膈（受心包纖維層限制）', 'Forms a common fascial sheath for the neck viscera (thyroid gland, larynx, trachea, pharynx and oesophagus), letting them move up and down with the larynx during swallowing; infection can pass along it down into the anterior mediastinum (limited by the fibrous pericardium)'),
  },
  'external jugular vein': {
    來源: e('下頜後靜脈後支與耳後靜脈在腮腺下緣、下頜角後方匯合而成', 'Formed behind the angle of the mandible, at the lower border of the parotid gland, by the union of the posterior division of the retromandibular vein and the posterior auricular vein'),
    走向: e('在頸闊肌深面、胸鎖乳突肌淺面斜向下後行，約在鎖骨上方 2–3 公分、胸鎖乳突肌後緣處穿過深筋膜，注入鎖骨下靜脈', 'Runs obliquely downward and backward deep to platysma and superficial to sternocleidomastoid, pierces the deep fascia at the posterior border of sternocleidomastoid about 2–3 cm above the clavicle and opens into the subclavian vein'),
    主要分支: e('後外頸靜脈、頸橫靜脈、肩胛上靜脈與前頸靜脈', 'The posterior external jugular, transverse cervical, suprascapular and anterior jugular veins'),
    引流範圍: e('頭皮與顏面的淺層、耳後區與頸部淺層結構的血液', 'Blood from the superficial parts of the scalp and face, the area behind the ear and the superficial structures of the neck'),
  },
  'palatoglossus': {
    起點: e('軟顎口腔面的顎腱膜', 'The palatine aponeurosis on the oral surface of the soft palate'),
    止點: e('舌的側緣，纖維與舌橫肌相混', 'The side of the tongue, where its fibres mingle with the transverse muscle of the tongue'),
    作用: e('抬高舌後部並拉下軟顎使兩者靠近，縮窄口咽峽；構成顎舌弓（咽峽前柱），協助吞嚥的口腔期', 'Elevates the back of the tongue and draws the soft palate down toward it, narrowing the oropharyngeal isthmus; it forms the palatoglossal arch (anterior pillar of the fauces) and helps in the oral phase of swallowing'),
    神經支配: e('咽神經叢（迷走神經咽支，含來自顱根副神經的纖維）；是少數不由舌下神經支配的舌肌', 'The pharyngeal plexus (pharyngeal branch of the vagus, carrying cranial accessory fibres); one of the few tongue muscles not supplied by the hypoglossal nerve'),
    血液供應: e('升顎動脈（顏面動脈的分支）與舌動脈的舌背支', 'The ascending palatine artery (a branch of the facial artery) and the dorsal lingual branches of the lingual artery'),
  },
  'anterior belly of digastric': {
    起點: e('下頜骨下緣內側、靠近中線的二腹肌窩', 'The digastric fossa on the inner side of the lower border of the mandible, near the midline'),
    止點: e('向後下經中間腱連到舌骨體與大角交界處，並續接後腹', 'Runs backward and downward to the intermediate tendon at the junction of the body and greater horn of the hyoid bone, continuing into the posterior belly'),
    作用: e('舌骨固定時下壓下頜、協助張口；下頜固定時上提舌骨，用於吞嚥與說話', 'Depresses the mandible and helps open the mouth when the hyoid is fixed; elevates the hyoid when the mandible is fixed, as in swallowing and speaking'),
    神經支配: e('下頜神經（三叉神經第三支）的下頜舌骨肌神經', 'The nerve to mylohyoid, from the mandibular division of the trigeminal nerve'),
    血液供應: e('頦下動脈（顏面動脈的分支）', 'The submental artery (a branch of the facial artery)'),
  },
  'posterior belly of digastric': {
    起點: e('顳骨乳突內側的乳突切跡', 'The mastoid notch on the medial side of the mastoid process of the temporal bone'),
    止點: e('向前下行，以中間腱連到舌骨體與大角交界處，並續接前腹', 'Runs forward and downward to the intermediate tendon at the junction of the body and greater horn of the hyoid bone, continuing into the anterior belly'),
    作用: e('向後上提舌骨，與前腹合作可下壓下頜、協助張口，也在吞嚥時固定舌骨', 'Draws the hyoid back and up; with the anterior belly it depresses the mandible to help open the mouth, and it steadies the hyoid in swallowing'),
    神經支配: e('顏面神經（第七對腦神經）的二腹肌支', 'The digastric branch of the facial nerve (cranial nerve VII)'),
    血液供應: e('枕動脈與後耳動脈', 'The occipital and posterior auricular arteries'),
  },
  'styloglossus': {
    起點: e('莖突前緣近尖端處與莖突下頜韌帶', 'The front of the styloid process near its tip, and the stylomandibular ligament'),
    止點: e('舌側緣，沿舌側向前走到舌尖，前部纖維與舌骨舌肌交錯', 'The side of the tongue, running forward along its edge toward the tip, where its fibres interlace with hyoglossus'),
    作用: e('向後上拉舌，使舌縮回並抬高，協助吞嚥時把食團推向咽部', 'Draws the tongue back and up, retracting and elevating it and helping to push the food bolus toward the pharynx in swallowing'),
    神經支配: e('舌下神經（第十二對腦神經）', 'The hypoglossal nerve (cranial nerve XII)'),
    血液供應: e('舌動脈的分支', 'Branches of the lingual artery'),
  },
  'styloid process of temporal bone': {
    主要標誌: e('顳骨下面細長的尖形突起，位於乳突前內側、莖乳孔（顏面神經出顱處）的前方，向前下傾斜；長度因人而異，位於外頸動脈與內頸動脈之間，根部被鼓室部包住', 'A slender pointed process on the underside of the temporal bone, in front of and medial to the mastoid process and in front of the stylomastoid foramen (where the facial nerve leaves the skull), directed forward and downward; its length varies, it lies between the external and internal carotid arteries, and its root is sheathed by the tympanic part'),
    相關關節: e('不形成關節；以莖突舌骨韌帶連到舌骨小角、莖突下頜韌帶連到下頜角，作為舌骨與下頜的懸吊點', 'It forms no joint; the stylohyoid ligament to the lesser horn of the hyoid and the stylomandibular ligament to the angle of the mandible make it a suspension point for the hyoid and mandible'),
    附著肌肉: e('莖突舌肌、莖突舌骨肌與莖突咽肌', 'Styloglossus, stylohyoid and stylopharyngeus'),
  },
  'suprahyoid artery': {
    來源: e('舌動脈第一段在舌骨舌肌後緣之後、舌骨大角上方發出的細小分支', 'A slender branch of the lingual artery given off from its first part, behind the posterior border of hyoglossus and above the greater horn of the hyoid bone'),
    走向: e('沿舌骨體上緣向內行，在中線與對側同名動脈相吻合', 'Runs medially along the upper border of the body of the hyoid bone and anastomoses in the midline with the artery of the opposite side'),
    主要分支: e('沒有重要的命名分支，只發出細支到附著於舌骨上緣的肌肉', 'No named branches of note; it gives small twigs to the muscles attached to the upper border of the hyoid'),
    供應範圍: e('附著於舌骨上緣的舌骨上肌群與舌肌附著處', 'The suprahyoid muscles and tongue muscles attached along the upper border of the hyoid bone'),
  },
  'dorsal lingual arteries': {
    來源: e('舌動脈在舌骨舌肌深面發出，通常有兩三條小支', 'Usually two or three small branches of the lingual artery, given off deep to hyoglossus'),
    走向: e('在舌骨舌肌深面向上，到達舌背後部', 'Ascend deep to hyoglossus to the back of the dorsum of the tongue'),
    主要分支: e('供應舌根、軟顎、扁桃體與會厭前方的細支，並與對側同名動脈相吻合', 'Small branches to the root of the tongue, soft palate, tonsil and the area in front of the epiglottis, anastomosing with those of the opposite side'),
    供應範圍: e('舌根與舌背後部的黏膜，並供應顎扁桃、軟顎與會厭', 'The mucosa of the root and back of the dorsum of the tongue, together with the palatine tonsil, soft palate and epiglottis'),
  },
  'sublingual artery': {
    來源: e('舌動脈在舌骨舌肌前緣附近發出的分支', 'A branch of the lingual artery given off near the anterior border of hyoglossus'),
    走向: e('在頦舌肌與下頜舌骨肌之間前行至舌下腺與口腔底', 'Runs forward between genioglossus and mylohyoid to the sublingual gland and the floor of the mouth'),
    主要分支: e('供應舌下腺、下頜舌骨肌與口腔底黏膜的分支，並與頦下動脈相吻合', 'Branches to the sublingual gland, mylohyoid and the mucosa of the floor of the mouth, anastomosing with the submental artery'),
    供應範圍: e('舌下腺、口腔底黏膜、下頜舌側牙齦與下頜舌骨肌', 'The sublingual gland, the mucosa of the floor of the mouth, the lingual gingiva of the mandible and mylohyoid'),
  },
  'deep lingual artery': {
    來源: e('舌動脈的終末段，越過舌骨舌肌前緣後繼續向前上行', 'The terminal part of the lingual artery, continuing forward and upward after passing the anterior border of hyoglossus'),
    走向: e('在舌下面、頦舌肌與下縱肌之間迂曲向前，到達舌尖；在舌下面舌繫帶兩側黏膜下可見', 'Runs a tortuous course forward on the underside of the tongue, between genioglossus and the inferior longitudinal muscle, to the tip; it can be seen beneath the mucosa on either side of the frenulum'),
    主要分支: e('沿途發出細小的肌支，在舌尖與對側同名動脈相吻合', 'Gives off small muscular twigs and anastomoses at the tip with its fellow of the opposite side'),
    供應範圍: e('舌體前部的肌肉與下面黏膜', 'The muscle and the underlying mucosa of the front part of the body of the tongue'),
  },
  'submandibular ganglion': {
    來源: e('節前副交感纖維起自腦橋的上泌涎核，經顏面神經的鼓索，再隨舌神經到此換元；感覺纖維來自舌神經，交感纖維來自顏面動脈周圍的神經叢，兩者都不在此換元', 'Preganglionic parasympathetic fibres arise from the superior salivatory nucleus in the pons and travel in the chorda tympani of the facial nerve and then with the lingual nerve to synapse here; sensory fibres come from the lingual nerve and sympathetic fibres from the plexus around the facial artery, and neither synapses here'),
    走向: e('一個小神經節，位於舌骨舌肌表面、頜下腺深部上方，以細支懸吊在舌神經下方', 'A small ganglion lying on the surface of hyoglossus above the deep part of the submandibular gland, suspended from the lingual nerve by short filaments'),
    主要分支: e('節後副交感纖維由短支進入頜下腺，並有細支到舌下腺與口腔底黏膜；部分纖維回到舌神經', 'Postganglionic parasympathetic fibres pass by short twigs into the submandibular gland, with further twigs to the sublingual gland and the mucosa of the floor of the mouth; some fibres return to the lingual nerve'),
    支配範圍: e('促進頜下腺與舌下腺分泌唾液，並使腺體血管擴張', 'Stimulates secretion of saliva from the submandibular and sublingual glands and dilates their blood vessels'),
  },
  'ansa cervicalis': {
    來源: e('由第 1 至第 3 頸神經前支構成：上根來自第 1 頸神經纖維，先隨舌下神經行走，再離開成為下降支；下根來自第 2、3 頸神經', 'Formed from the anterior rami of C1 to C3: the superior root carries C1 fibres that travel with the hypoglossal nerve and then leave it as the descending branch, and the inferior root comes from C2 and C3'),
    走向: e('位於頸動脈鞘的前面或淺層，上根沿鞘向下，下根自外側或後方繞到鞘前與上根相接，約在肩胛舌骨肌中間腱高度或其下方形成袢狀', 'Lies on the front or superficial surface of the carotid sheath: the superior root descends along the sheath, and the inferior root curves round from the side or behind to meet it in front, forming a loop at or below the level of the intermediate tendon of omohyoid'),
    主要分支: e('到胸骨舌骨肌、胸骨甲狀肌與肩胛舌骨肌（上腹與下腹）的肌支', 'Muscular branches to sternohyoid, sternothyroid and omohyoid (both bellies)'),
    支配範圍: e('舌骨下肌群中的胸骨舌骨肌、胸骨甲狀肌與肩胛舌骨肌；甲狀舌骨肌與頦舌骨肌由隨舌下神經走行的第 1 頸神經纖維支配，不經過頸神經袢', 'Sternohyoid, sternothyroid and omohyoid of the infrahyoid group; thyrohyoid and geniohyoid are supplied by C1 fibres running with the hypoglossal nerve and do not receive them through the ansa'),
  },
  'submandibular duct': {
    位置: e('起自頜下腺深部，在下頜舌骨肌後緣處轉向前上，沿口腔底向前行，開口於舌繫帶兩旁的舌下阜', 'Arises from the deep part of the submandibular gland, turns forward and upward round the posterior border of mylohyoid, and runs along the floor of the mouth to open on the sublingual caruncle at the side of the frenulum'),
    組成: e('約 5 公分長的管道，先行於下頜舌骨肌與舌骨舌肌之間，再行於舌下腺與頦舌肌之間', 'A duct about 5 cm long, running first between mylohyoid and hyoglossus and then between the sublingual gland and genioglossus'),
    毗鄰: e('舌神經先在其外側，之後從其下方繞到內側；舌下神經及其伴行靜脈位於其下方', 'The lingual nerve lies first on its lateral side and then crosses below it to its medial side; the hypoglossal nerve and its accompanying vein lie below it'),
    作用: e('把頜下腺分泌的唾液送入口腔底', 'Carries saliva from the submandibular gland to the floor of the mouth'),
  },
});
CARD_EXTRAS['styloid process']=CARD_EXTRAS['styloid process of temporal bone'];
CARD_EXTRAS['dorsal lingual artery']=CARD_EXTRAS['dorsal lingual arteries'];
// ===== CN2 end =====
// ===== CP2 begin: pelvis and perineum — autonomic and perineal nerves, pelvic and perineal arteries (card batch CP2). Standard anatomy only; a field we are not sure of stays out. =====
Object.assign(CARD_EXTRAS, {
  'hypogastric nerve': {
    來源: e('上腹下神經叢（位於第 5 腰椎與薦骨岬前方）向下分成左右兩支，即左右下腹神經，主要攜帶來自下位胸髓與上位腰髓的交感纖維', 'The superior hypogastric plexus, in front of L5 and the sacral promontory, divides into right and left hypogastric nerves, which carry mainly sympathetic fibres from the lower thoracic and upper lumbar cord'),
    走向: e('左右各一，沿薦骨前面兩側、直腸後外側向下，位於內髂血管內側，在直腸兩側注入同側的下腹下神經叢', 'One on each side, it descends posterolateral to the rectum, in front of the sacrum and medial to the internal iliac vessels, and ends in the inferior hypogastric plexus beside the rectum'),
    主要分支: e('沒有獨立命名的分支；纖維在下腹下神經叢中與骨盆內臟神經混合，再隨神經叢發出的分支分布到各骨盆器官', 'No separately named branches; its fibres mix with the pelvic splanchnic nerves in the inferior hypogastric plexus and are distributed with the plexus branches to the pelvic organs'),
    支配範圍: e('以交感作用為主：使膀胱頸、內尿道括約肌與男性輸精管、精囊、前列腺的平滑肌收縮（參與射精），女性使子宮與陰道的血管收縮，並使骨盆血管收縮；也帶有骨盆內臟的部分傳入纖維', 'Mainly sympathetic: it contracts the bladder neck and internal urethral sphincter and the smooth muscle of the ductus deferens, seminal vesicle and prostate (taking part in ejaculation) in women constricts the vessels of the uterus and vagina, and constricts pelvic vessels; it also carries some visceral afferent fibres from the pelvic organs'),
  },
  'pelvic splanchnic nerves': {
    來源: e('第 2 至第 4 薦神經（S2–S4）的前支，含薦部副交感的節前纖維；不經過交感神經幹', 'The anterior rami of S2–S4, carrying the sacral parasympathetic preganglionic fibres; they do not pass through the sympathetic trunk'),
    走向: e('由前薦孔穿出後向前外側進入骨盆，加入同側下腹下神經叢；部分纖維再沿下腹神經上行，供應後腸的下段', 'After leaving the anterior sacral foramina they pass forward and laterally into the pelvis and join the inferior hypogastric plexus; some fibres ascend through the hypogastric nerves to the lower hindgut'),
    主要分支: e('在下腹下神經叢中與交感纖維混合，經其分支到達膀胱、直腸、子宮與陰道、前列腺、陰莖與陰蒂的海綿體神經；副交感節後神經元位於器官壁內或附近', 'They mix with sympathetic fibres in the inferior hypogastric plexus and reach the bladder, rectum, uterus and vagina, prostate and the cavernous nerves of the penis and clitoris; the postganglionic parasympathetic neurons lie in or near the organ walls'),
    支配範圍: e('使膀胱逼尿肌收縮、內括約肌放鬆而排尿，促進降結腸、乙狀結腸與直腸的蠕動與排便，並引起陰莖與陰蒂勃起；也傳導骨盆內臟的牽張感覺，以及腹膜以下的骨盆內臟（如子宮頸、膀胱下部、直腸）的疼痛感覺', 'They contract the detrusor and relax the internal sphincter for micturition, promote peristalsis of the descending and sigmoid colon and rectum for defaecation, and cause erection of the penis and clitoris; they also carry stretch sensation from the pelvic organs and pain from the pelvic organs below the peritoneum (such as the cervix, lower bladder and rectum)'),
  },
  'sacral splanchnic nerves': {
    來源: e('自骨盆部交感神經幹的薦神經節發出；含自上方沿交感神經幹下行的節前纖維，以及薦神經節發出的節後纖維', 'Arise from the sacral ganglia of the pelvic part of the sympathetic trunk; they carry preganglionic fibres descending in the trunk and postganglionic fibres from the sacral ganglia'),
    走向: e('由交感神經幹內側發出，沿薦骨前方向前內側走，加入同側的下腹下神經叢', 'They leave the medial side of the trunk, pass forward and medially in front of the sacrum and join the inferior hypogastric plexus on the same side'),
    主要分支: e('細小的纖維束，沒有獨立命名的分支；進入下腹下神經叢後隨其分支分布', 'Fine bundles without separately named branches; once in the inferior hypogastric plexus they are distributed with its branches'),
    支配範圍: e('提供骨盆內臟與骨盆血管的交感支配，與下腹神經的作用相同；也攜帶部分內臟傳入纖維', 'They give the pelvic organs and pelvic vessels their sympathetic supply, acting like the hypogastric nerves, and also carry some visceral afferent fibres'),
  },
  'periarterial plexus': {
    來源: e('來自鄰近的交感神經節與自主神經叢；骨盆部主要由下腹下神經叢的分支延伸而來', 'Derived from neighbouring sympathetic ganglia and autonomic plexuses; in the pelvis it extends mainly from branches of the inferior hypogastric plexus'),
    走向: e('以細小的纖維網包繞動脈外膜，沿動脈走行並隨其分支分布；在骨盆中環繞內髂動脈及其分支', 'A fine network of fibres surrounds the outer wall of an artery, follows its course and extends along its branches; in the pelvis it surrounds the internal iliac artery and its branches'),
    主要分支: e('沒有命名的分支；依所圍繞的動脈稱為某動脈周壁神經叢，例如子宮、膀胱、直腸方面的神經叢', 'No named branches; it is named after the artery it surrounds, for example the uterine, vesical or rectal plexuses'),
    支配範圍: e('以交感節後纖維為主，調節動脈平滑肌的張力（血管收縮）；沿動脈分布的纖維也可繼續到達該動脈供應的器官', 'Mainly sympathetic postganglionic fibres controlling the tone of the arterial smooth muscle (vasoconstriction); fibres following the artery may continue to the organ it supplies'),
  },
  'inferior rectal nerve': {
    來源: e('陰部神經（S2–S4），在陰部神經通過閉孔筋膜鞘（陰部管）時發出；有時直接起自薦神經叢', 'The pudendal nerve (S2–S4), given off as it runs through the pudendal canal; it sometimes arises directly from the sacral plexus'),
    走向: e('向內側橫過坐骨肛門窩，與下直腸動脈伴行，到達肛管與肛門周圍', 'Crosses the ischioanal fossa medially with the inferior rectal artery to reach the anal canal and the perianal region'),
    主要分支: e('肌支（到肛門外括約肌）、皮支（肛門周圍皮膚）、肛管齒狀線以下黏膜的分支，並與會陰神經及後陰囊（陰唇）神經有交通支', 'Muscular branches to the external anal sphincter, cutaneous branches to the perianal skin, branches to the anal canal below the pectinate line, and communications with the perineal nerve and the posterior scrotal (labial) nerves'),
    支配範圍: e('運動支配肛門外括約肌；感覺支配肛管下部（齒狀線以下）與肛門周圍皮膚', 'Motor to the external anal sphincter; sensory to the lower anal canal (below the pectinate line) and the perianal skin'),
  },
  'perineal nerve': {
    來源: e('陰部神經（S2–S4）在陰部管前端的終支之一，另一終支是陰莖（陰蒂）背神經', 'One of the terminal branches of the pudendal nerve (S2–S4) at the front of the pudendal canal; the other is the dorsal nerve of the penis (clitoris)'),
    走向: e('在內陰血管下方向前，在會陰前部分成淺支與深支', 'Passes forward below the internal pudendal vessels and divides in the anterior perineum into superficial and deep branches'),
    主要分支: e('淺支：男性分出後陰囊神經，女性分出後陰唇神經；深支：到球海綿體肌、坐骨海綿體肌、會陰淺與深橫肌、尿道括約肌，並發出到陰莖球（女性為前庭球）的分支', 'Superficial branches: the posterior scrotal nerves in men and the posterior labial nerves in women; deep branches: to bulbospongiosus, ischiocavernosus, the superficial and deep transverse perineal muscles and the urethral sphincter, with a branch to the bulb of the penis (bulb of the vestibule in women)'),
    支配範圍: e('運動支配會陰淺層與深層肌肉；感覺支配陰囊或大小陰唇的後部皮膚，以及陰莖球與前庭球', 'Motor to the superficial and deep perineal muscles; sensory to the posterior skin of the scrotum or of the labia, and to the bulb of the penis or vestibule'),
  },
  'ganglion impar': {
    來源: e('左右交感神經幹在尾端會合而成的單一神經節，是交感神經幹的終末', 'The single ganglion formed where the right and left sympathetic trunks meet at their lower ends, the termination of the trunks'),
    走向: e('位於薦尾關節處的尾骨前方、中線位置；上接左右兩側交感神經幹的最下一個薦神經節；位置常有變異（約在第 5 薦椎至第 1 尾椎前方）', 'Lies in the midline in front of the sacrococcygeal junction or the coccyx, continuous above with the lowest sacral ganglia of both trunks; its level varies, usually in front of S5 to Co1'),
    主要分支: e('灰交通支到尾神經與下位薦神經，並有細小分支支配骨盆底、直腸末段與肛管', 'Grey rami communicantes to the coccygeal and lower sacral nerves, and fine branches to the pelvic floor, lower rectum and anal canal'),
    支配範圍: e('提供會陰、肛管下部、尿道與陰道遠端等處的交感與內臟感覺傳導；會陰區疼痛時可對此神經節做阻斷治療', 'Conducts sympathetic and visceral sensory fibres for the perineum, lower anal canal, urethra and distal vagina; it is a target for blocks in perineal pain'),
  },
  'posterior scrotal nerve': {
    來源: e('會陰神經的淺支，屬陰部神經系統（S2–S4）', 'The superficial branch of the perineal nerve, part of the pudendal nerve system (S2–S4)'),
    走向: e('從會陰淺隙向前，與後陰囊動脈伴行，到達陰囊後部的皮膚', 'Runs forward from the superficial perineal pouch with the posterior scrotal artery to the skin of the back of the scrotum'),
    主要分支: e('通常分為內側與外側兩支，與前方的髂腹股溝神經與生殖股神經分支、後方的下直腸神經，以及股後皮神經的會陰支有交通', 'Usually a medial and a lateral branch, communicating with the ilioinguinal and genitofemoral branches in front and with the inferior rectal nerve and the perineal branch of the posterior femoral cutaneous nerve behind'),
    支配範圍: e('感覺支配陰囊後部皮膚（男性）；女性相對應的是後陰唇神經', 'Sensory to the skin of the back of the scrotum in men; in women the equivalent is the posterior labial nerve'),
  },
  'posterior labial nerve': {
    來源: e('會陰神經的淺支，屬陰部神經系統（S2–S4）；是男性後陰囊神經的對應神經', 'The superficial branch of the perineal nerve, part of the pudendal nerve system (S2–S4); the counterpart of the posterior scrotal nerve in men'),
    走向: e('從會陰淺隙向前，與後陰唇動脈伴行，到達大陰唇與小陰唇的後部', 'Runs forward from the superficial perineal pouch with the posterior labial artery to the back of the labia majora and minora'),
    主要分支: e('通常分為內側與外側皮支，與前方髂腹股溝神經的陰唇前支及下直腸神經有交通', 'Usually medial and lateral cutaneous branches, communicating with the anterior labial branches of the ilioinguinal nerve and with the inferior rectal nerve'),
    支配範圍: e('感覺支配大陰唇、小陰唇後部的皮膚', 'Sensory to the skin of the posterior labia majora and minora'),
  },
  'dorsal nerve of clitoris': {
    來源: e('陰部神經（S2–S4）在陰部管前端的終支之一，是男性陰莖背神經的對應神經', 'One of the terminal branches of the pudendal nerve (S2–S4) at the front of the pudendal canal; the counterpart of the dorsal nerve of the penis in men'),
    走向: e('先在會陰深隙內（會陰膜上方）沿坐骨恥骨枝向前，再經恥骨聯合下方、恥骨弓下韌帶與會陰橫韌帶之間到達陰蒂背側，沿背側前行，位於陰蒂背動脈的外側，到達陰蒂頭', 'It first runs in the deep perineal pouch above the perineal membrane along the ischiopubic ramus, then passes below the pubic symphysis between the arcuate pubic ligament and the transverse perineal ligament to the dorsum of the clitoris and runs forward lateral to the dorsal artery to the glans'),
    主要分支: e('沿途發出小分支到陰蒂體與包皮，終末在陰蒂頭分成細支', 'Small branches to the body and prepuce of the clitoris, ending in fine branches in the glans'),
    支配範圍: e('感覺支配陰蒂頭、陰蒂包皮與陰蒂體，是陰蒂的主要感覺神經', 'Sensory to the glans, prepuce and body of the clitoris; the main sensory nerve of the clitoris'),
  },
  'umbilical artery': {
    來源: e('內髂動脈前幹；胎兒時期是內髂動脈的延續，成對', 'The anterior division of the internal iliac artery; in the fetus it is the continuation of the internal iliac artery, one on each side'),
    走向: e('沿骨盆側壁向前下，經膀胱側面向前上，沿腹前壁內面上行到臍部；出生後遠端閉鎖成纖維索，近端仍通暢', 'Runs forward and downward along the pelvic side wall, passes the side of the bladder and ascends on the inner surface of the anterior abdominal wall to the umbilicus; after birth the distal part closes into a fibrous cord while the proximal part stays open'),
    主要分支: e('通暢的近段發出上膀胱動脈（有時也發出到輸精管的動脈）；閉鎖的遠段無分支', 'The patent proximal part gives the superior vesical artery (and sometimes the artery to the ductus deferens); the closed distal part has no branches'),
    供應範圍: e('胎兒時把缺氧血液送往胎盤；出生後近段透過上膀胱動脈營養膀胱頂部，遠段成為內側臍韌帶', 'In the fetus it carries deoxygenated blood to the placenta; after birth the proximal part supplies the upper bladder through the superior vesical artery and the distal part becomes the medial umbilical ligament'),
  },
  'occluded part of umbilical artery': {
    來源: e('臍動脈的遠段，從最遠端的上膀胱動脈分出處以遠開始，出生後閉鎖', 'The distal part of the umbilical artery, beginning distal to the origin of the last superior vesical artery and closing after birth'),
    走向: e('成為纖維索（內側臍韌帶），從膀胱尖旁沿腹前壁內面上行到臍，在腹膜下抬起內側臍襞；位於正中臍韌帶（臍尿管殘跡）的外側、下腹壁血管所成外側臍襞的內側', 'Becomes a fibrous cord (the medial umbilical ligament) rising from beside the apex of the bladder along the inner surface of the anterior abdominal wall to the umbilicus and raising the medial umbilical fold under the peritoneum; it lies lateral to the median umbilical ligament (urachal remnant) and medial to the lateral umbilical fold made by the inferior epigastric vessels'),
    主要分支: e('沒有分支', 'No branches'),
    供應範圍: e('已無血流，不供應任何組織；是胎兒循環的殘跡', 'No longer carries blood and supplies no tissue; a remnant of the fetal circulation'),
  },
  'patent part of umbilical artery': {
    來源: e('內髂動脈前幹的起始段，是臍動脈出生後仍有血流的近段', 'The initial part, from the anterior division of the internal iliac artery, of the umbilical artery that remains open after birth'),
    走向: e('沿骨盆側壁向前下，到膀胱側面，在最遠端的上膀胱動脈分出後轉為閉鎖的內側臍韌帶', 'Runs forward and downward along the pelvic side wall to the side of the bladder and, distal to the origin of the last superior vesical artery, passes into the closed medial umbilical ligament'),
    主要分支: e('上膀胱動脈（常數支），有時還有到輸精管的動脈', 'The superior vesical arteries (often several) and sometimes the artery to the ductus deferens'),
    供應範圍: e('由上膀胱動脈營養膀胱頂部與輸尿管下端，由輸精管動脈供應輸精管', 'Through the superior vesical arteries it supplies the upper bladder and the lower end of the ureter, and through the artery to the ductus deferens it supplies that duct'),
  },
  'superior vesical artery': {
    來源: e('臍動脈的通暢近段，常有數支', 'The patent proximal part of the umbilical artery, often as several branches'),
    走向: e('由骨盆側壁向前內側走，到膀胱的上部與側面，並分布於該處', 'Passes forward and medially from the pelvic side wall to the upper part and side of the bladder, where it ends in its branches'),
    主要分支: e('膀胱上部的小支；男性可發出輸精管動脈（也可起自下膀胱動脈）；並有支到輸尿管下端', 'Small branches to the upper bladder; in men it may give the artery to the ductus deferens (which may also come from the inferior vesical artery), and it sends twigs to the lower ureter'),
    供應範圍: e('膀胱頂部與上部側壁、輸尿管下端，在男性還可供應輸精管', 'The dome and upper side wall of the bladder, the lower ureter and, in men, the ductus deferens'),
  },
  'accessory obturator artery': {
    來源: e('變異動脈：常由下腹壁動脈的恥骨支發出，也可起自外髂動脈，代替或補充閉孔動脈', 'A variant artery, often arising from the pubic branch of the inferior epigastric artery or from the external iliac artery, replacing or supplementing the obturator artery'),
    走向: e('沿恥骨上枝的後面（有時靠近股環或腔隙韌帶旁）下行到閉孔；它（或下腹壁動脈恥骨支）與閉孔動脈恥骨支之間的吻合通道（動脈或靜脈）稱為死亡冠', 'Descends behind the superior pubic ramus (sometimes close to the femoral ring or lacunar ligament) to the obturator foramen; the communicating channel between it (or the pubic branch of the inferior epigastric artery) and the pubic branch of the obturator artery, artery or vein, is the corona mortis'),
    主要分支: e('與閉孔動脈的恥骨支相吻合，並有小支到恥骨與鄰近肌肉', 'Anastomoses with the pubic branch of the obturator artery and gives small branches to the pubis and adjacent muscles'),
    供應範圍: e('恥骨周圍與閉孔區的肌肉與骨；有此變異時，疝氣修補或骨盆手術需避免損傷此動脈', 'The pubic region and the muscles and bone around the obturator foramen; when present it must be avoided in hernia repair and pelvic surgery'),
  },
  'vaginal artery': {
    來源: e('內髂動脈前幹，相當於男性的下膀胱動脈；也可起自子宮動脈', 'The anterior division of the internal iliac artery, the counterpart of the inferior vesical artery in men; it may also arise from the uterine artery'),
    走向: e('沿骨盆側壁向前內下，到達陰道側壁，在陰道前後面形成縱向的動脈網', 'Runs forward, medially and downward along the pelvic side wall to the side of the vagina and forms longitudinal arterial networks on its front and back'),
    主要分支: e('陰道支（與子宮動脈的子宮頸陰道支吻合，形成陰道前後的縱行動脈）、到膀胱底與尿道、直腸下部的小支', 'Vaginal branches (anastomosing with the cervicovaginal branch of the uterine artery to form the longitudinal arteries on the front and back of the vagina) and small branches to the base of the bladder, the urethra and the lower rectum'),
    供應範圍: e('陰道中下部、膀胱底、尿道與直腸下部的鄰近部分', 'The middle and lower vagina and neighbouring parts of the bladder base, urethra and lower rectum'),
  },
  'inferior vesical artery': {
    來源: e('內髂動脈前幹（男性）；女性由陰道動脈取代', 'The anterior division of the internal iliac artery in men; in women it is replaced by the vaginal artery'),
    走向: e('沿骨盆側壁向前內下，到達膀胱底、前列腺與精囊的側面', 'Runs forward, medially and downward along the pelvic side wall to the side of the bladder base, prostate and seminal vesicle'),
    主要分支: e('膀胱支、前列腺支、精囊與輸精管支（也可由上膀胱動脈發出）、輸尿管下端支', 'Vesical, prostatic, seminal vesicle and ductus deferens branches (the last may also come from the superior vesical artery) and branches to the lower ureter'),
    供應範圍: e('膀胱底、前列腺、精囊、輸精管與輸尿管下端', 'The bladder base, prostate, seminal vesicle, ductus deferens and lower ureter'),
  },
  'middle rectal artery': {
    來源: e('內髂動脈前幹；常與下膀胱動脈（女性為陰道動脈）或內陰動脈共同起始', 'The anterior division of the internal iliac artery, often with the inferior vesical (vaginal in women) or internal pudendal artery'),
    走向: e('沿骨盆底向內，到達直腸下段的側壁，貫穿直腸肌層', 'Runs medially on the pelvic floor to the side of the lower rectum and penetrates its muscular wall'),
    主要分支: e('直腸支；男性另有支到前列腺與精囊，女性另有支到陰道', 'Rectal branches; in men also branches to the prostate and seminal vesicle, in women to the vagina'),
    供應範圍: e('直腸下段的肌層與黏膜，並與上直腸動脈、下直腸動脈吻合', 'The muscle layer and mucosa of the lower rectum, anastomosing with the superior and inferior rectal arteries'),
  },
  'iliolumbar artery': {
    來源: e('內髂動脈後幹的第一條分支', 'The first branch of the posterior division of the internal iliac artery'),
    走向: e('向上行於閉孔神經與外髂血管後方，在腰大肌深面向上外側，到髂窩處分為腰支與髂支', 'Ascends behind the obturator nerve and external iliac vessels and deep to psoas major, passing upward and laterally, and divides into lumbar and iliac branches at the iliac fossa'),
    主要分支: e('腰支（供應腰大肌與腰方肌，並發出脊髓支經第 5 腰椎與第 1 薦椎之間的椎間孔進入椎管）；髂支（供應髂肌與髂骨，與深旋髂動脈吻合）', 'A lumbar branch (to psoas major and quadratus lumborum, with a spinal branch entering the vertebral canal between L5 and S1) and an iliac branch (to iliacus and the ilium, anastomosing with the deep circumflex iliac artery)'),
    供應範圍: e('腰大肌、腰方肌、髂肌、髂骨與腰薦部的馬尾神經根', 'Psoas major, quadratus lumborum, iliacus, the ilium and the cauda equina roots at the lumbosacral level'),
  },
  'lateral sacral artery': {
    來源: e('內髂動脈後幹，常分為上、下兩支', 'The posterior division of the internal iliac artery, often as superior and inferior branches'),
    走向: e('沿薦骨骨盆面向下，位於前薦孔的內側，在薦神經根的前方；與正中薦動脈有吻合', 'Descends on the pelvic surface of the sacrum medial to the anterior sacral foramina and in front of the sacral nerve roots, and anastomoses with the median sacral artery'),
    主要分支: e('脊髓支（經前薦孔進入薦管，再由後薦孔穿出供應薦骨後方的肌肉與皮膚）', 'Spinal branches that enter the sacral canal through the anterior sacral foramina and leave through the posterior foramina to the muscles and skin behind the sacrum'),
    供應範圍: e('薦管內的神經根與脊膜、梨狀肌、薦骨後方的肌肉與皮膚', 'The nerve roots and meninges in the sacral canal, piriformis and the muscles and skin behind the sacrum'),
  },
  'inferior rectal artery': {
    來源: e('內陰動脈，在陰部管內發出', 'The internal pudendal artery, given off in the pudendal canal'),
    走向: e('向內側橫過坐骨肛門窩，與下直腸神經伴行，到肛管下部與肛門周圍', 'Crosses the ischioanal fossa medially with the inferior rectal nerve to the lower anal canal and the perianal region'),
    主要分支: e('肛門外括約肌與提肛肌的分支，以及到會陰皮膚與後陰囊（陰唇）的小支', 'Branches to the external anal sphincter and levator ani and small branches to the perineal skin and the posterior scrotum (labia)'),
    供應範圍: e('肛管下部、肛門外括約肌與肛門周圍皮膚；與中直腸動脈、上直腸動脈相吻合', 'The lower anal canal, external anal sphincter and perianal skin, anastomosing with the middle and superior rectal arteries'),
  },
  'perineal artery': {
    來源: e('內陰動脈，在陰部管前端發出', 'The internal pudendal artery, given off at the front of the pudendal canal'),
    走向: e('向前經會陰淺隙至陰囊或大陰唇，通常越過會陰淺橫肌', 'Runs forward through the superficial perineal pouch to the scrotum or labia majora, usually crossing the superficial transverse perineal muscle'),
    主要分支: e('會陰橫動脈，以及後陰囊動脈（女性為後陰唇動脈）', 'The transverse perineal artery and the posterior scrotal arteries (posterior labial arteries in women)'),
    供應範圍: e('會陰淺層肌肉（球海綿體肌、坐骨海綿體肌、會陰淺橫肌）與陰囊或陰唇的後部皮膚', 'The superficial perineal muscles (bulbospongiosus, ischiocavernosus, superficial transverse perineal) and the skin of the posterior scrotum or labia'),
  },
  'posterior scrotal artery': {
    來源: e('會陰動脈（內陰動脈系統），男性', 'The perineal artery (internal pudendal system), in men'),
    走向: e('由會陰淺隙向前，與後陰囊神經伴行，到達陰囊後部', 'Runs forward from the superficial perineal pouch with the posterior scrotal nerve to the back of the scrotum'),
    主要分支: e('陰囊後部皮膚與肉膜的小支；與前方外陰動脈的前陰囊支相吻合', 'Small branches to the skin and dartos of the posterior scrotum, anastomosing with the anterior scrotal branches of the external pudendal arteries'),
    供應範圍: e('陰囊後部的皮膚與肉膜；女性相對應的是後陰唇動脈', 'The skin and dartos of the posterior scrotum; in women the equivalent is the posterior labial artery'),
  },
  'posterior labial artery': {
    來源: e('會陰動脈（內陰動脈系統），是男性後陰囊動脈的對應動脈', 'The perineal artery (internal pudendal system); the counterpart of the posterior scrotal artery in men'),
    走向: e('由會陰淺隙向前，與後陰唇神經伴行，到達大陰唇與小陰唇的後部', 'Runs forward from the superficial perineal pouch with the posterior labial nerve to the back of the labia majora and minora'),
    主要分支: e('大陰唇與小陰唇的小支；與前方外陰動脈的前陰唇支相吻合', 'Small branches to the labia majora and minora, anastomosing with the anterior labial branches of the external pudendal arteries'),
    供應範圍: e('大陰唇、小陰唇後部的皮膚與皮下組織', 'The skin and subcutaneous tissue of the posterior labia majora and minora'),
  },
  'dorsal artery of clitoris': {
    來源: e('內陰動脈的終支之一，在會陰深隙內發出', 'One of the terminal branches of the internal pudendal artery, given off in the deep perineal pouch'),
    走向: e('先在會陰深隙內（會陰膜上方）沿坐骨恥骨枝向前，再經恥骨聯合下方、恥骨弓下韌帶與會陰橫韌帶之間到達陰蒂背側，沿背側前行，位於陰蒂背神經的內側，到達陰蒂頭', 'It first runs in the deep perineal pouch above the perineal membrane along the ischiopubic ramus, then passes below the pubic symphysis between the arcuate pubic ligament and the transverse perineal ligament to the dorsum of the clitoris and runs forward medial to the dorsal nerve to the glans'),
    主要分支: e('到陰蒂體與包皮的小支，終末在陰蒂頭分支', 'Small branches to the body and prepuce of the clitoris, ending in branches in the glans'),
    供應範圍: e('陰蒂頭、陰蒂包皮與陰蒂體表面；男性相對應的是陰莖背動脈', 'The glans, prepuce and surface of the body of the clitoris; the counterpart in men is the dorsal artery of the penis'),
  },
  'deep artery of clitoris': {
    來源: e('內陰動脈的終支之一，是男性陰莖深動脈的對應動脈', 'One of the terminal branches of the internal pudendal artery; the counterpart of the deep artery of the penis in men'),
    走向: e('穿過會陰膜進入陰蒂腳，沿陰蒂海綿體的中央向前', 'Pierces the perineal membrane, enters the crus of the clitoris and runs forward through the centre of the corpus cavernosum'),
    主要分支: e('螺旋動脈（細小的分支，開口於海綿體的血竇）', 'Helicine arteries, fine branches opening into the cavernous sinusoids'),
    供應範圍: e('陰蒂海綿體的勃起組織；其血流增加時引起陰蒂勃起', 'The erectile tissue of the clitoral corpus cavernosum; increased flow produces clitoral erection'),
  },
});
// ===== CP2 end =====
// ===== CP3 begin: pelvis and perineum cards, part 3 (canals, organ parts, ligaments, openings) =====
Object.assign(CARD_EXTRAS, {
 'urogenital triangle': {
 位置: e('會陰的前半部，位於兩側坐骨粗隆連線的前方，呈三角形', 'The anterior half of the perineum, a triangle lying in front of a line joining the two ischial tuberosities'),
 邊界: e('前方為恥骨聯合下緣與恥骨弓，兩側為坐骨恥骨支與坐骨粗隆，後方為兩側坐骨粗隆的連線（其後為肛門三角）；深面是會陰深陷凹（位於會陰膜上方），淺面是會陰膜以下的會陰淺陷凹，最外層是皮膚與淺筋膜', 'Bounded in front by the lower border of the pubic symphysis and the pubic arch, on each side by the ischiopubic ramus and ischial tuberosity, and behind by the line between the ischial tuberosities (the anal triangle lies behind it); in layers, the deep perineal pouch lies deepest (above the perineal membrane), the superficial perineal pouch lies below the perineal membrane, and skin and superficial fascia form the outermost layer'),
 內容物: e('男性：陰莖根部（球海綿體肌、坐骨海綿體肌覆蓋的陰莖球與陰莖腳）、會陰淺橫肌、膜性尿道與尿道外括約肌；女性：陰蒂腳、前庭球、大前庭腺、尿道與陰道下段、陰道口與尿道外口。內陰動脈、陰部神經的分支沿坐骨恥骨支走行', 'In men the root of the penis (bulb and crura covered by bulbospongiosus and ischiocavernosus), superficial transverse perineal muscle, and the membranous urethra with its sphincter; in women the crura of the clitoris, bulbs of the vestibule, greater vestibular glands, lower urethra and vagina, with the vaginal opening and external urethral orifice. Branches of the internal pudendal artery and pudendal nerve run along the ischiopubic ramus'),
 臨床意義: e('尿道球部或海綿體部尿道破裂時，尿液與血液沿會陰淺陷凹擴散，可到陰囊、陰莖與下腹壁，卻被限制不進入大腿與肛門三角', 'When the bulbar or spongy urethra ruptures, urine and blood spread through the superficial perineal space to the scrotum, penis and lower abdominal wall, but are held back from the thigh and the anal triangle'),
 },
 'obturator canal': {
 位置: e('骨盆前外側壁、閉孔膜的前上角，是骨盆通向大腿內側的短通道，長約 2–3 公分，由後外上方斜向前內下方', 'At the anterosuperior corner of the obturator membrane in the anterolateral pelvic wall, a short passage about 2–3 cm long running obliquely forward, medially and down from the pelvis to the medial thigh'),
 邊界: e('上外側為恥骨上支下面的閉孔溝；下內側為閉孔膜上緣，並有閉孔內肌與閉孔外肌的上緣貼近', 'Bounded above and laterally by the obturator groove on the underside of the superior pubic ramus, and below and medially by the upper edge of the obturator membrane with the upper edges of obturator internus and externus beside it'),
 內容物: e('閉孔神經、閉孔動脈與閉孔靜脈，神經位於血管的上方', 'The obturator nerve, artery and vein, the nerve lying above the vessels'),
 臨床意義: e('閉孔疝的腸管可由此通道脫出，壓迫閉孔神經而引起大腿內側疼痛；骨盆骨折或腫瘤也可傷及通過此處的神經與血管', 'An obturator hernia can pass through this canal and press on the obturator nerve, causing pain in the medial thigh; pelvic fractures or tumours can also injure the nerve and vessels that pass through it'),
 },
 'prostatic urethra': {
 位置: e('尿道穿過前列腺的一段，長約 3 公分，上接膀胱的尿道內口，下續膜性尿道；是男性尿道最寬、最能擴張的部分', 'The part of the male urethra that runs through the prostate, about 3 cm long, continuous above with the internal urethral orifice of the bladder and below with the membranous urethra; it is the widest and most dilatable part'),
 組成: e('後壁中線有縱行的尿道嵴，中段隆起成精阜；精阜中央有小的前列腺囊開口，兩側各有一個射精管開口；精阜兩旁的凹溝為尿道竇，有前列腺導管開口。內襯移行上皮', 'The midline of the back wall carries a longitudinal urethral crest, swollen in its middle as the seminal colliculus; the small opening of the prostatic utricle lies at its centre with an ejaculatory duct opening on each side, and the grooves on either side (prostatic sinuses) receive the prostatic ducts. Lined by transitional epithelium'),
 毗鄰: e('前方為前列腺前部（肌纖維基質），後方為前列腺後葉，射精管由後上方斜行進入；前列腺增生時此段被壓窄而造成排尿困難', 'The anterior, fibromuscular part of the prostate lies in front and the posterior part behind, with the ejaculatory ducts entering obliquely from above and behind; in prostatic enlargement this segment is narrowed and urination becomes difficult'),
 血液供應: e('下膀胱動脈與中直腸動脈的前列腺支', 'Prostatic branches of the inferior vesical and middle rectal arteries'),
 神經支配: e('前列腺神經叢（下腹下神經叢的延續），含交感神經與來自骨盆內臟神經的副交感神經', 'The prostatic plexus, a continuation of the inferior hypogastric plexus, carrying sympathetic fibres and parasympathetic fibres from the pelvic splanchnic nerves'),
 作用: e('輸送尿液；射精時接收來自射精管的精子與精囊液，以及前列腺液', 'Conveys urine, and during ejaculation receives sperm and seminal vesicle fluid from the ejaculatory ducts together with prostatic fluid'),
 },
 'membranous urethra': {
 位置: e('尿道穿過會陰膜與會陰深袋的一段：男性約 1–2 公分，是男性尿道最短、除外口外最窄的部分，位置較固定；女性則是短尿道的中段', 'The part of the urethra that passes through the perineal membrane and the deep perineal pouch: in the male about 1–2 cm, the shortest part of the male urethra and, apart from the external orifice, its narrowest, and fairly fixed in position; in the female it is the middle of the short urethra'),
 組成: e('管壁被尿道外括約肌（骨骼肌，受意志控制）環繞；男性內襯複層或偽複層柱狀上皮，女性內襯由近膀胱的移行上皮漸轉為複層鱗狀上皮', 'Its wall is surrounded by the external urethral sphincter, a voluntary skeletal muscle; the lining is stratified or pseudostratified columnar in the male, and in the female changes from transitional epithelium near the bladder to stratified squamous'),
 毗鄰: e('男性：上方接前列腺尖，下方續接尿道海綿體的陰莖球，後外側有尿道球腺，其導管向下穿過會陰膜；女性：前方為恥骨聯合，後方緊貼陰道前壁，下方開口於陰道前庭', 'Male: the apex of the prostate lies above and the bulb of the penis continues below, with the bulbourethral glands behind and to the sides, their ducts passing down through the perineal membrane. Female: the pubic symphysis lies in front, the front wall of the vagina directly behind, and the urethra opens below into the vestibule of the vagina'),
 血液供應: e('男性：下膀胱動脈與前列腺動脈的分支，以及內陰動脈的分支（含尿道球動脈）；女性：內陰動脈與陰道動脈、下膀胱動脈的分支', 'Male: branches of the inferior vesical and prostatic arteries, and of the internal pudendal artery including the artery of the bulb of the penis. Female: branches of the internal pudendal, vaginal and inferior vesical arteries'),
 神經支配: e('尿道外括約肌由陰部神經的會陰支支配，可隨意控制排尿；管壁黏膜的自主神經來自下腹下神經叢（男性經前列腺神經叢）', 'The external urethral sphincter is supplied by the perineal branch of the pudendal nerve and allows voluntary control of urination; autonomic fibres to the wall come from the inferior hypogastric plexus (through the prostatic plexus in the male)'),
 作用: e('輸送尿液，並以尿道外括約肌控制排尿；男性骨盆骨折時此段最容易撕裂（騎跨傷則多傷及球部尿道）', 'Conveys urine and, through the external urethral sphincter, controls voiding; in the male this part is the one most often torn in pelvic fractures (straddle injuries usually injure the bulbar urethra)'),
 },
 'spongy urethra': {
 位置: e('尿道穿行於尿道海綿體內的一段，是男性尿道最長的部分，約 15 公分；起於會陰膜下方的陰莖球，經陰莖體，止於龜頭尖端的尿道外口', 'The part of the male urethra that runs inside the corpus spongiosum, the longest part at about 15 cm; it begins in the bulb below the perineal membrane, passes through the shaft of the penis and ends at the external urethral orifice at the tip of the glans'),
 組成: e('起始處（球部）管腔擴大，尿道球腺管開口於此；龜頭內管腔再度擴大成舟狀窩；管壁有許多黏液性的尿道腺開口。上皮自柱狀漸轉為近末端的複層鱗狀上皮', 'The first part (bulbar urethra) is dilated and receives the ducts of the bulbourethral glands; the lumen widens again in the glans as the navicular fossa; many openings of mucous urethral glands lie in the wall. The epithelium changes from columnar to stratified squamous near the end'),
 毗鄰: e('尿道位於尿道海綿體中央；尿道海綿體嵌在左右陰莖海綿體腹側（下方）的溝內，兩者被陰莖深筋膜共同包裹', 'The urethra runs through the centre of the corpus spongiosum, which lies in the groove on the ventral (lower) surface of the two corpora cavernosa; all are enclosed in penile deep fascia'),
 血液供應: e('內陰動脈的分支：尿道球動脈、尿道動脈與陰莖背動脈', 'Branches of the internal pudendal artery: the artery of the bulb, the urethral artery and the dorsal artery of the penis'),
 神經支配: e('陰部神經的分支（會陰神經與陰莖背神經）傳導感覺；自主神經來自前列腺神經叢', 'Sensation travels in branches of the pudendal nerve (perineal nerve and dorsal nerve of the penis); autonomic fibres come from the prostatic plexus'),
 作用: e('輸送尿液與精液至體外；尿道海綿體可防止勃起時尿道被壓閉', 'Carries urine and semen to the exterior; the corpus spongiosum keeps it open during erection'),
 },
 'ampulla of ductus deferens': {
 位置: e('輸精管終末段的梭形膨大，長約 4 公分，位於膀胱底的後面，輸尿管的上方與內側，沿精囊內側斜向下內', 'The spindle-shaped dilated end of the ductus deferens, about 4 cm long, lying on the back of the bladder base above and medial to the ureter and running down and medially along the inner side of the seminal vesicle'),
 組成: e('管腔比輸精管其他部分寬大，黏膜呈蜂窩狀的皺襞，並有小的側囊；下端變窄，與精囊的排泄管匯合形成射精管', 'The lumen is wider than elsewhere in the duct, with a honeycomb of mucosal folds and small side pouches; its lower end narrows and joins the duct of the seminal vesicle to form the ejaculatory duct'),
 毗鄰: e('後方是直腸，中間隔著直腸膀胱筋膜；兩側壺腹之間的三角區位於膀胱底，其上方有直腸膀胱陷凹的腹膜', 'The rectum lies behind, separated by the rectovesical fascia; the triangular area between the two ampullae lies on the bladder base, with the peritoneum of the rectovesical pouch above it'),
 血液供應: e('輸精管動脈，常源自上膀胱動脈或下膀胱動脈', 'The artery to the ductus deferens, often arising from the superior or inferior vesical artery'),
 神經支配: e('下腹下神經叢（含交感神經）', 'The inferior hypogastric plexus, mainly sympathetic fibres'),
 作用: e('暫時儲存精子，射精時藉平滑肌收縮將精子送入射精管', 'Stores sperm temporarily and, at ejaculation, propels them into the ejaculatory duct by contraction of its smooth muscle'),
 },
 'ejaculatory duct': {
 位置: e('由輸精管壺腹與精囊排泄管在膀胱底後方匯合而成，長約 2 公分，向前下斜穿前列腺後部，開口於前列腺部尿道的精阜', 'Formed behind the bladder base by the union of the ampulla of the ductus deferens and the duct of the seminal vesicle, about 2 cm long, running obliquely forward and down through the posterior part of the prostate to open on the seminal colliculus of the prostatic urethra'),
 組成: e('管壁薄，管腔由近端向開口逐漸變細；左右各一條，開口位於前列腺囊口的兩側', 'A thin-walled duct whose lumen narrows toward its opening; there is one on each side, opening beside the mouth of the prostatic utricle'),
 毗鄰: e('穿行於前列腺的中央區（在尿道後方）；前列腺增大或發炎可以壓迫此管', 'Runs through the central zone of the prostate, behind the urethra; prostatic enlargement or inflammation can compress it'),
 血液供應: e('輸精管動脈與下膀胱動脈的分支', 'Branches of the artery to the ductus deferens and the inferior vesical artery'),
 神經支配: e('前列腺神經叢的交感神經，射精時使管壁平滑肌收縮', 'Sympathetic fibres of the prostatic plexus, which make the wall contract at ejaculation'),
 作用: e('射精時將精子與精囊液排入前列腺尿道', 'Delivers sperm and seminal vesicle fluid into the prostatic urethra at ejaculation'),
 },
 'anal canal': {
 位置: e('消化道的最末段，長約 3–4 公分；上端在直腸穿過骨盆底處（肛直腸環，恥骨直腸肌繞過之處），向下後方斜行，終於肛門', 'The terminal part of the gut, about 3–4 cm long; it begins where the rectum passes through the pelvic floor (the anorectal ring, where puborectalis loops around it), runs down and backward and ends at the anus'),
 組成: e('齒狀線把肛管分為上、下兩段。上段黏膜為柱狀上皮，有肛柱、肛瓣與肛竇；下段為複層鱗狀上皮，與皮膚相續。管壁外有肛門內括約肌（平滑肌，不隨意）與肛門外括約肌（骨骼肌，隨意），並被提肛肌的恥骨直腸肌環繞', 'The pectinate (dentate) line divides the canal into upper and lower parts. The upper part has columnar mucosa with anal columns, valves and sinuses; the lower part is lined by stratified squamous epithelium continuous with skin. Around the wall lie the internal anal sphincter (smooth muscle, involuntary) and the external anal sphincter (skeletal muscle, voluntary), with puborectalis of levator ani looping behind'),
 毗鄰: e('前方在男性為會陰體、陰莖球與膜性尿道，再往上是前列腺，在女性為會陰體與陰道下段；後方是肛尾韌帶；兩側是坐骨肛門窩', 'In front are the perineal body and, in men, the bulb of the penis and the membranous urethra with the prostate higher up, or in women the lower vagina; behind is the anococcygeal ligament; on each side is the ischioanal fossa'),
 血液供應: e('齒狀線以上由上直腸動脈供應，靜脈經上直腸靜脈回流至門靜脈系統；齒狀線以下由下直腸動脈（內陰動脈的分支）供應，靜脈經下直腸靜脈回流至腔靜脈系統；兩者在此相互吻合。淋巴：齒狀線以上入髂內淋巴結，以下入腹股溝淺淋巴結', 'Above the pectinate line by the superior rectal artery, with venous drainage through the superior rectal vein to the portal system; below the line by the inferior rectal artery (from the internal pudendal artery), draining through the inferior rectal veins to the caval system; the two territories anastomose here. Lymph: the internal iliac nodes above the pectinate line and the superficial inguinal nodes below it'),
 神經支配: e('齒狀線以上為自主神經（下腹下神經叢），對牽拉有感覺、對痛與觸不敏感；齒狀線以下由下直腸神經（陰部神經的分支）支配，對痛、溫、觸敏感；肛門外括約肌由下直腸神經與會陰神經支配', 'Above the line the supply is autonomic (inferior hypogastric plexus), sensitive to stretch but insensitive to pain and touch; below the line the inferior rectal nerve (from the pudendal nerve) supplies the skin, sensitive to pain, temperature and touch; the external anal sphincter is supplied by the inferior rectal and perineal nerves'),
 作用: e('平時由括約肌維持閉合以保持自制；排便時括約肌鬆弛、肛管擴張，使糞便排出', 'Kept closed by its sphincters for continence and relaxes and widens for defecation'),
 },
 'anal sinuses': {
 位置: e('齒狀線上方、相鄰肛柱下端之間的小凹陷，每個凹陷的下緣由一片肛瓣圍成，開口朝向肛管上方', 'Small pockets in the mucosa just above the pectinate line between the lower ends of neighbouring anal columns, each floored by an anal valve and opening upward into the lumen'),
 組成: e('由肛柱與肛瓣圍成的黏膜凹袋；肛腺的導管開口於肛竇底部，分泌黏液', 'Mucosal recesses bounded by the anal columns and valves; the ducts of the anal glands open at their depth and secrete mucus'),
 毗鄰: e('位於肛管上、下段交界處，肛腺可延伸入肛門內括約肌甚至肌間隙', 'Lie at the junction of the upper and lower parts of the anal canal; the anal glands can extend into the internal sphincter or the intersphincteric space'),
 血液供應: e('位於齒狀線，主要由上直腸動脈的終末支供應，並與下直腸動脈吻合', 'At the pectinate line, supplied mainly by terminal branches of the superior rectal artery and anastomosing with the inferior rectal artery'),
 神經支配: e('齒狀線附近的自主神經與下直腸神經分布交界；上方部分對痛不敏感', 'Lies where the autonomic supply above meets the inferior rectal nerve supply below; the part above the line is insensitive to pain'),
 作用: e('排出肛腺黏液以潤滑糞便通過；糞便或異物阻塞肛竇可引起肛腺感染，進而形成肛周膿瘍或肛瘻', 'Discharge the mucus of the anal glands to lubricate the passage of stool; blockage by stool or debris can infect the anal glands and lead to a perianal abscess or anal fistula'),
 },
 'anal columns': {
 位置: e('肛管上段黏膜上的縱行皺襞，約 6–10 條，由肛直腸交界向下延伸到齒狀線', 'Longitudinal mucosal folds in the upper part of the anal canal, about 6–10 in number, running from the anorectal junction down to the pectinate line'),
 組成: e('黏膜皺襞，內含上直腸動脈終末支與直腸靜脈叢（內痔叢）的分支；相鄰兩柱之間有淺溝，下端彼此以肛瓣相連', 'Mucosal folds containing terminal branches of the superior rectal artery and tributaries of the internal rectal venous plexus; shallow grooves lie between neighbouring columns, and their lower ends are joined by the anal valves'),
 毗鄰: e('下端平齊齒狀線，肛竇位於柱間下端；其深面是肛門內括約肌', 'Their lower ends reach the pectinate line with the anal sinuses between them; the internal anal sphincter lies deep to them'),
 血液供應: e('上直腸動脈的終末支，靜脈血回流至上直腸靜脈而入門靜脈系統', 'Terminal branches of the superior rectal artery, with venous blood draining by the superior rectal vein into the portal system'),
 神經支配: e('下腹下神經叢的自主神經；因位於齒狀線以上，對痛不敏感', 'Autonomic fibres from the inferior hypogastric plexus; being above the pectinate line they are insensitive to pain'),
 作用: e('黏膜皺襞使肛管關閉時能緊密閉合、擴張時展平；內痔多發生於柱內的靜脈叢', 'The folds let the anal canal close tightly and flatten when it dilates; internal haemorrhoids arise from the venous plexus within the columns'),
 },
 'anal valves': {
 位置: e('相鄰肛柱下端之間的半月形黏膜小皺襞，排成一圈，其下緣連成齒狀線', 'Small semilunar mucosal folds joining the lower ends of adjacent anal columns, set in a ring whose lower margins form the pectinate line'),
 組成: e('由肛柱下端的黏膜連接而成，凹面朝上，與肛柱共同圍成肛竇', 'Formed by mucosa linking the lower ends of the columns, concave upward, and together with the columns they bound the anal sinuses'),
 毗鄰: e('上方是肛竇與肛柱，下方為肛梳（肛管下段的光滑區，上覆複層鱗狀上皮）', 'The anal sinuses and columns lie above them, and below is the pecten, the smooth zone of the lower anal canal lined by stratified squamous epithelium'),
 血液供應: e('位於齒狀線，上直腸動脈與下直腸動脈的吻合處', 'At the pectinate line, where the superior and inferior rectal arteries anastomose'),
 神經支配: e('齒狀線上方為自主神經，下方為下直腸神經，因此分屬兩種感覺分布', 'The autonomic supply lies above the line and the inferior rectal nerve below it, so they mark the boundary between two sensory territories'),
 作用: e('標示肛管上、下段的分界；齒狀線上下的動脈、靜脈、淋巴與神經分布不同，也是區分內痔與外痔的標誌', 'Mark the boundary between the upper and lower parts of the anal canal; the pectinate line separates the arterial, venous, lymphatic and nerve territories above and below it and distinguishes internal from external haemorrhoids'),
 },
 'uterine tube': {
 位置: e('由子宮底兩側的子宮角向外延伸，位於闊韌帶上緣內（輸卵管繫膜），長約 10 公分，弧形繞過卵巢，末端開口於腹膜腔', 'Extends laterally from the uterine horn on each side of the fundus within the upper margin of the broad ligament (mesosalpinx), about 10 cm long, arching over the ovary and opening at its end into the peritoneal cavity'),
 組成: e('由內而外分四部：子宮部（穿過子宮壁）、峽部（短而窄、管壁厚）、壺腹部（最寬最長，受精常在此發生）、漏斗部（末端呈漏斗狀，有輸卵管繖與腹腔口）', 'In four parts from medial to lateral: the uterine part (within the uterine wall), the isthmus (short, narrow, thick-walled), the ampulla (widest and longest, where fertilisation usually occurs) and the infundibulum (funnel-shaped, with fimbriae and the abdominal ostium)'),
 毗鄰: e('下方是卵巢，輸卵管繖貼附其表面；漏斗部以腹腔口連通腹腔，故女性的腹腔與外界經輸卵管、子宮與陰道相通', 'The ovary lies below and the fimbriae rest against it; the infundibulum opens into the peritoneal cavity through the abdominal ostium, so the peritoneal cavity communicates with the exterior through the tube, uterus and vagina'),
 血液供應: e('子宮動脈的輸卵管支與卵巢動脈的分支，兩者在輸卵管繫膜內吻合', 'Tubal branches of the uterine artery and branches of the ovarian artery, which anastomose in the mesosalpinx'),
 神經支配: e('卵巢神經叢與子宮陰道神經叢（自主神經）；痛覺經交感神經傳入，約在 T10–L2 脊髓節段；近子宮端另有骨盆內臟神經（S2–S4）的副交感分布', 'The ovarian and uterovaginal plexuses (autonomic); pain fibres travel with sympathetic nerves to about T10–L2, and near the uterine end there is also a parasympathetic supply from the pelvic splanchnic nerves (S2–S4)'),
 作用: e('捕捉排出的卵子，並以纖毛擺動與管壁蠕動將卵或受精卵送向子宮；受精卵若停留於輸卵管內著床即為子宮外孕，最常發生在壺腹部', 'Collects the released oocyte and moves the oocyte or zygote toward the uterus by ciliary beating and wall contractions; implantation of an embryo within the tube is an ectopic pregnancy, most often in the ampulla'),
 },
 'anterior vaginal fornix': {
 位置: e('陰道上端環繞子宮頸的環形隱窩的前部，位於子宮頸陰道部的前方，是四個穹窿中最淺的', 'The front part of the circular recess around the cervix at the top of the vagina, lying in front of the vaginal part of the cervix; it is the shallowest of the fornices'),
 組成: e('陰道壁（黏膜、肌層與外膜）在子宮頸周圍反折形成的凹隙', 'A recess formed where the vaginal wall (mucosa, muscle and adventitia) folds around the cervix'),
 毗鄰: e('前方隔著陰道壁，與膀胱底及子宮頸膀胱部相鄰；兩側穹窿的外側有輸尿管與子宮動脈經過', 'In front, the vaginal wall separates it from the base of the bladder and the vesical part of the cervix; the ureter and uterine artery pass lateral to the lateral fornices'),
 血液供應: e('陰道動脈與子宮動脈的子宮頸陰道支', 'The vaginal artery and the cervicovaginal branches of the uterine artery'),
 神經支配: e('子宮陰道神經叢（自主神經）；上段陰道對觸痛不敏感', 'The uterovaginal plexus (autonomic); the upper vagina is insensitive to touch and pain'),
 作用: e('容納子宮頸並使其能活動；經此可觸診子宮頸前方與膀胱側的情況', 'Accommodates the cervix and allows it to move; the cervix and the region toward the bladder can be palpated through it'),
 },
 'posterior vaginal fornix': {
 位置: e('陰道上端環繞子宮頸的環形隱窩的後部，位於子宮頸陰道部的後方，是四個穹窿中最深的', 'The back part of the circular recess around the cervix at the top of the vagina, lying behind the vaginal part of the cervix; it is the deepest of the fornices'),
 組成: e('陰道壁在子宮頸後方反折形成的凹隙，壁薄', 'A thin-walled recess formed where the vaginal wall folds behind the cervix'),
 毗鄰: e('後方隔著陰道後壁與子宮直腸陷凹（道格拉斯陷凹）的腹膜相鄰，後者是女性站坐時腹膜腔最低處，下方才是直腸', 'Behind it the thin vaginal wall separates it from the peritoneum of the rectouterine pouch (pouch of Douglas), the lowest part of the peritoneal cavity in the standing or sitting position, with the rectum lying below and behind'),
 血液供應: e('陰道動脈與子宮動脈的子宮頸陰道支', 'The vaginal artery and the cervicovaginal branches of the uterine artery'),
 神經支配: e('子宮陰道神經叢（自主神經）；對觸痛不敏感', 'The uterovaginal plexus (autonomic); insensitive to touch and pain'),
 作用: e('容納子宮頸；可經此穿刺或切開，進入子宮直腸陷凹引流膿液、血液或取出積液，也可由此觸診陷凹的病變', 'Accommodates the cervix; the rectouterine pouch can be needled or opened through it to drain pus or blood, and disease in the pouch can be felt through it'),
 },
 'mesometrium': {
 附著: e('闊韌帶最寬大的部分，位於子宮體與子宮頸的兩側；內側附於子宮側緣，外側連到骨盆側壁，上方是輸卵管繫膜，後方連著卵巢繫膜，下緣向下與子宮旁組織與子宮頸橫韌帶相續', 'The broadest part of the broad ligament, on each side of the body and cervix of the uterus; medially it attaches to the lateral border of the uterus, laterally it reaches the pelvic side wall, the mesosalpinx lies above it and the mesovarium is attached behind it, and below it blends into the parametrium and the transverse cervical ligament'),
 毗鄰: e('兩層腹膜之間含子宮動脈與子宮靜脈、子宮圓韌帶、神經與淋巴管及疏鬆結締組織。輸尿管走在基底的結締組織（子宮旁組織）內，在子宮頸旁約 2 公分處由子宮動脈的下方經過', 'Between its two peritoneal layers lie the uterine artery and vein, the round ligament of the uterus, nerves, lymphatics and loose connective tissue. The ureter runs in the connective tissue of the base (the parametrium) and passes beneath the uterine artery about 2 cm from the cervix'),
 作用: e('把子宮連於骨盆側壁並承載其血管與神經；使子宮可隨膀胱與直腸的充盈而前後移動；子宮切除時，輸尿管與子宮動脈的位置關係需特別留意', 'Connects the uterus to the pelvic side wall and carries its vessels and nerves, while permitting the uterus to move as the bladder and rectum fill; in hysterectomy the relation of the ureter to the uterine artery here must be respected'),
 },
 'fundiform ligament of penis': {
 附著: e('起自下腹壁的白線與下腹壁淺筋膜深層（膜層），分為左右兩束環繞陰莖根部，在陰莖下方會合並與陰囊的肉膜肌相續', 'Arises from the linea alba and the deep (membranous) layer of the superficial fascia of the lower abdominal wall, splits into two bands that pass around each side of the root of the penis, and joins below it with the dartos of the scrotum'),
 毗鄰: e('位於陰莖懸韌帶的淺面（前方）；屬淺層結構，為皮下的纖維與彈性組織', 'Lies superficial to (in front of) the suspensory ligament of the penis as a subcutaneous band of fibrous and elastic tissue'),
 作用: e('如吊帶般環繞並支持陰莖根部，使陰莖保持在恥骨聯合前方的位置', 'Acts like a sling around the root of the penis, supporting it in front of the pubic symphysis'),
 },
 'suspensory ligament of penis': {
 附著: e('起自恥骨聯合的前面，呈三角形向下扇形展開，附著於陰莖根部兩側的陰莖深筋膜', 'Arises from the front of the pubic symphysis and fans out in a triangle below to attach to the penile deep fascia at the sides of its root'),
 毗鄰: e('位於陰莖襻韌帶的深面（後方）；陰莖深背靜脈、背動脈與背神經在其下方進入陰莖背面', 'Lies deep to (behind) the fundiform ligament; the deep dorsal vein, dorsal arteries and dorsal nerves of the penis pass below it onto the dorsum'),
 作用: e('把陰莖根部固定在恥骨聯合前面，勃起時維持陰莖向前上方的角度；若被切斷，陰莖勃起時的角度會下垂', 'Fixes the root of the penis to the front of the pubic symphysis and keeps the erect penis directed forward and upward; if it is divided, the erect penis hangs at a lower angle'),
 },
 'scrotum': {
 位置: e('陰莖根部之下、會陰前方的皮膚囊袋，位於恥骨聯合前下方，被中隔分為左右兩室，各容納一側的睪丸、副睪與精索下段', 'A skin pouch below the root of the penis in front of the perineum, lying in front of and below the pubic symphysis and divided by a septum into two compartments, each holding a testis, an epididymis and the lower part of the spermatic cord'),
 組成: e('由外而內：皮膚、肉膜肌（含平滑肌，在中線形成陰囊中隔）、外精筋膜、提睪肌與其筋膜、內精筋膜，最內是睪丸鞘膜', 'From outside in: skin, dartos (containing smooth muscle, forming the scrotal septum in the midline), external spermatic fascia, cremaster muscle with its fascia, internal spermatic fascia, and finally the tunica vaginalis of the testis'),
 毗鄰: e('前上方與腹壁及陰莖相接，後方是會陰，兩側貼近大腿內側；左睪丸通常略低於右側', 'It is continuous with the abdominal wall and penis above and in front, the perineum lies behind it and the medial thighs at each side; the left testis usually hangs a little lower than the right'),
 血液供應: e('前部：外陰部動脈（股動脈的分支）；後部：後陰囊動脈（內陰動脈的分支）；睪丸提肌動脈（下腹壁動脈的分支）供應提睪肌與其筋膜', 'The anterior part by external pudendal arteries (from the femoral artery), the posterior part by posterior scrotal arteries (from the internal pudendal artery), with the cremasteric artery (from the inferior epigastric artery) supplying the cremaster and its fascia'),
 神經支配: e('前部：髂腹股溝神經與生殖股神經的生殖支（L1–L2）；後部：後陰囊神經（陰部神經的分支）與股後皮神經的會陰支（S2–S3）', 'The front by the ilioinguinal nerve and the genital branch of the genitofemoral nerve (L1–L2); the back by posterior scrotal nerves (from the pudendal nerve) and the perineal branch of the posterior femoral cutaneous nerve (S2–S3)'),
 作用: e('保護睪丸，並藉肉膜肌與提睪肌的收縮或鬆弛，調節睪丸與身體的距離，使溫度比體核低約 2–3 °C，有利精子生成', 'Protects the testes and, by contraction or relaxation of dartos and cremaster, adjusts how close they lie to the body to keep them about 2–3 °C below core temperature, which favours sperm production'),
 },
 'vaginal opening': {
 位置: e('位於前庭的後部，尿道外口的後方、會陰體的前方，兩側是小陰唇', 'In the posterior part of the vestibule behind the external urethral orifice and in front of the perineal body, with the labia minora at either side'),
 組成: e('開口周圍有陰道冠；陰道冠破裂後留下不規則的陰道冠殘痕，環繞開口', 'Surrounded by the hymen; once the hymen has torn, irregular remnants (carunculae) remain around the opening'),
 毗鄰: e('前方是尿道外口；兩側後外方是大前庭腺導管的開口；兩側深面是前庭球；後方為陰唇繫帶與會陰體', 'The external urethral orifice is in front, the openings of the greater vestibular gland ducts lie behind and to either side, the bulbs of the vestibule lie deep at each side, and the frenulum of the labia and perineal body are behind'),
 血液供應: e('內陰動脈的分支（後陰唇動脈、前庭球動脈）與陰道動脈的下端', 'Branches of the internal pudendal artery (posterior labial arteries, artery of the bulb of the vestibule) and the lower end of the vaginal artery'),
 神經支配: e('陰部神經的分支（會陰神經的陰唇後神經），感覺敏銳；上段陰道則為自主神經分布', 'Branches of the pudendal nerve (posterior labial nerves from the perineal nerve), sensitive to touch; the upper vagina has an autonomic supply instead'),
 作用: e('是月經、性交與分娩時胎兒通過的出口；分娩時常在此處施行會陰切開以擴大出口', 'The outlet for menstrual flow, the passage for intercourse and for the baby at birth; an episiotomy is often made here during delivery to widen the outlet'),
 },
 'external urethral orifice': {
 位置: e('女性：位於前庭，陰蒂頭後下方約 2–3 公分、陰道口前方，兩側有旁尿道腺的開口；男性：位於龜頭尖端的矢狀裂縫', 'In women it lies in the vestibule about 2–3 cm below and behind the glans of the clitoris and in front of the vaginal opening, with the openings of the paraurethral ducts beside it; in men it is the sagittal slit at the tip of the glans of the penis'),
 組成: e('尿道末端的開口，周圍黏膜與皮膚相續；男性的開口是整條尿道最窄的部位', 'The opening at the end of the urethra, with mucosa continuous with the surrounding skin; in men it is the narrowest part of the whole urethra'),
 毗鄰: e('女性：前方是陰蒂，後方是陰道口，兩側是小陰唇；男性：開口後方緊接尿道的舟狀窩', 'In women the clitoris is in front, the vaginal opening behind and the labia minora at the sides; in men the navicular fossa of the urethra lies immediately behind the opening'),
 血液供應: e('內陰動脈系的分支（女性為後陰唇動脈與尿道動脈；男性為陰莖背動脈與尿道動脈）', 'Branches of the internal pudendal artery system (in women the posterior labial arteries and the urethral artery, in men the dorsal artery of the penis and the urethral artery)'),
 神經支配: e('陰部神經的分支（女性為陰蒂背神經與陰唇後神經；男性為陰莖背神經），感覺敏銳', 'Branches of the pudendal nerve (in women the dorsal nerve of the clitoris and posterior labial nerves, in men the dorsal nerve of the penis), highly sensitive'),
 作用: e('排尿的出口，在男性同時是精液排出的出口；女性尿道短、外口靠近陰道口與肛門，容易受細菌上行感染', 'The exit for urine, and in men also for semen; the female urethra is short and its orifice lies close to the vaginal opening and anus, so ascending bacterial infection is common'),
 },
 'opening of paraurethral ducts': {
 位置: e('女性前庭的尿道外口兩側各有一個極小的開口', 'In women, a very small opening on each side of the external urethral orifice in the vestibule'),
 組成: e('是旁尿道腺（斯基恩腺）的導管開口；旁尿道腺位於尿道下段的壁內，在胚胎發生上與男性前列腺相對應', 'The openings of the ducts of the paraurethral glands (Skene glands), which lie in the wall of the lower urethra and correspond in embryonic origin to the male prostate'),
 毗鄰: e('緊貼尿道外口，前方是陰蒂頭，後方是陰道口與大前庭腺導管開口的前內側', 'Immediately beside the external urethral orifice, with the glans of the clitoris in front and the vaginal opening behind, and in front of and medial to the openings of the greater vestibular ducts'),
 血液供應: e('內陰動脈的分支（陰蒂背動脈與後陰唇動脈）', 'Branches of the internal pudendal artery (dorsal artery of the clitoris and posterior labial arteries)'),
 神經支配: e('陰部神經的分支（陰蒂背神經與陰唇後神經）', 'Branches of the pudendal nerve (dorsal nerve of the clitoris and posterior labial nerves)'),
 作用: e('分泌黏液，潤滑前庭與尿道口；導管阻塞可形成旁尿道腺囊腫，感染則造成旁尿道腺炎', 'Release mucus that moistens the vestibule and urethral orifice; blockage can form a paraurethral cyst and infection causes paraurethral gland inflammation'),
 },
 'opening of greater vestibular gland': {
 位置: e('前庭兩側、陰道口後外方，位於陰道冠與小陰唇之間的溝內，約在時鐘的 4 點與 8 點位置', 'In the vestibule on each side behind and lateral to the vaginal opening, in the groove between the hymen and the labium minus, roughly at the 4 and 8 o\'clock positions'),
 組成: e('是大前庭腺導管（長約 2 公分）的開口；腺體本身位於前庭球後端的後方、會陰淺陷凹內', 'The opening of the duct (about 2 cm long) of the greater vestibular gland, the gland itself lying behind the posterior end of the bulb of the vestibule in the superficial perineal space'),
 毗鄰: e('位於陰道口與陰道冠（或陰道冠殘痕）外側，前方是前庭球，後方是陰唇繫帶', 'Lies outside the hymen or its remnants beside the vaginal opening, with the bulb of the vestibule in front and the frenulum of the labia behind'),
 血液供應: e('內陰動脈的分支（前庭球動脈與後陰唇動脈）', 'Branches of the internal pudendal artery (artery of the bulb of the vestibule and posterior labial arteries)'),
 神經支配: e('陰部神經的分支（陰唇後神經）', 'Branches of the pudendal nerve (posterior labial nerves)'),
 作用: e('性興奮時分泌黏液，潤滑陰道口與前庭；導管阻塞可形成大前庭腺囊腫，感染則成膿瘍', 'Release mucus during sexual arousal to lubricate the vaginal opening and vestibule; duct blockage can form a vestibular gland cyst and infection leads to an abscess'),
 },
});
CARD_EXTRAS['vaginal orifice'] = CARD_EXTRAS['vaginal opening'];
CARD_EXTRAS['anterior fornix'] = CARD_EXTRAS['anterior vaginal fornix'];
CARD_EXTRAS['posterior fornix'] = CARD_EXTRAS['posterior vaginal fornix'];
// ===== CP3 end =====
// ===== CP4 begin =====
Object.assign(CARD_EXTRAS, {
  'ilium': {
    主要標誌: e('髖骨最上方、最大的一塊，分為構成髖臼上部的髂骨體與向上展開的髂骨翼；翼的內面凹成髂窩，上緣為髂脊，前後各有上、下兩個髂棘，後下方有坐骨大切跡；外面有臀前線、臀後線與臀下線，內面後部有耳狀面與髂粗隆，前下方有弓狀線', 'The uppermost and largest part of the hip bone, made of a body that forms the upper part of the acetabulum and a flaring wing; the inner surface of the wing is hollowed into the iliac fossa, the upper border is the iliac crest, with superior and inferior iliac spines at the front and back and the greater sciatic notch below the back; the outer surface bears the anterior, posterior and inferior gluteal lines, and the inner surface has the auricular surface and iliac tuberosity behind and the arcuate line in front and below'),
    相關關節: e('髂骨體參與髖關節（髖臼）；耳狀面與薦骨形成薦髂關節；髂骨體與坐骨體、恥骨體在髖臼處原為 Y 形軟骨，青春期後癒合；髂腰韌帶、薦髂前韌帶與薦髂後韌帶、腹股溝韌帶都附著於髂骨', 'The body takes part in the hip joint (acetabulum); the auricular surface forms the sacroiliac joint with the sacrum; the ilium, ischium and pubis meet at the acetabulum in a Y-shaped cartilage that ossifies after puberty; the iliolumbar, anterior and posterior sacro-iliac and inguinal ligaments all attach to it'),
    附著肌肉: e('髂脊：腹外斜肌、腹內斜肌、腹橫肌、闊背肌、腰方肌、豎脊肌；髂窩：髂肌；外面：臀大肌、臀中肌、臀小肌、闊筋膜張肌；前緣的髂棘：縫匠肌、股直肌', 'Iliac crest: external oblique, internal oblique, transversus abdominis, latissimus dorsi, quadratus lumborum and erector spinae; iliac fossa: iliacus; outer surface: gluteus maximus, medius and minimus and tensor fasciae latae; the iliac spines at the front: sartorius and rectus femoris'),
  },
  'ischium': {
    主要標誌: e('髖骨後下方的一塊，由構成髖臼後下部的坐骨體與向前內上方延伸的坐骨枝組成；後緣有坐骨棘，棘上方為坐骨大切跡，下方為坐骨小切跡，體與枝轉折處的粗大隆起為坐骨粗隆；坐骨枝與恥骨下枝相接，共同圍成閉孔的後下緣', 'The posteroinferior part of the hip bone, made of a body that forms the lower back part of the acetabulum and a ramus that runs forward and upward; the ischial spine projects from the back border with the greater sciatic notch above it and the lesser sciatic notch below, the large ischial tuberosity lies at the turn between body and ramus, and the ramus joins the inferior pubic ramus to bound the obturator foramen below and behind'),
    相關關節: e('坐骨體參與髖關節（髖臼）；坐骨枝與恥骨下枝在兒童期以軟骨相連，約八歲前後骨化癒合；薦棘韌帶附於坐骨棘，薦粗隆韌帶附於坐骨粗隆，閉孔膜附於閉孔邊緣', 'The body takes part in the hip joint (acetabulum); the ramus is joined to the inferior pubic ramus by cartilage in childhood and fuses at about eight years; the sacrospinous ligament attaches to the ischial spine, the sacrotuberous ligament to the ischial tuberosity and the obturator membrane to the margin of the obturator foramen'),
    附著肌肉: e('坐骨粗隆：半腱肌、股二頭肌長頭、半膜肌、大收肌（後部）、下孖肌；粗隆外側部：方形股肌；坐骨棘：上孖肌、尾骨肌與肛提肌；閉孔邊緣：閉孔內肌、閉孔外肌；坐骨枝：坐骨海綿體肌、會陰深橫肌', 'Ischial tuberosity: semitendinosus, long head of biceps femoris, semimembranosus, the hamstring part of adductor magnus and inferior gemellus; its lateral part: quadratus femoris; ischial spine: superior gemellus, coccygeus and levator ani; margin of the obturator foramen: obturator internus and externus; ramus: ischiocavernosus and deep transverse perineal muscle'),
  },
  'pubis': {
    主要標誌: e('髖骨前下方的一塊，由構成髖臼前部的恥骨上枝、位於中線旁的恥骨體與向下後外方延伸的恥骨下枝組成；上枝上緣為恥骨梳線，體上緣為恥骨脊，脊的外側端為恥骨結節，體的內側面為與對側相接的聯合面；上、下枝與坐骨共同圍成閉孔', 'The anteroinferior part of the hip bone, made of the superior ramus that forms the front of the acetabulum, the body beside the midline and the inferior ramus that runs backward and outward; the upper border of the superior ramus is the pecten pubis, the upper border of the body is the pubic crest ending laterally in the pubic tubercle, and the medial surface of the body is the symphyseal surface meeting its fellow; the rami and the ischium bound the obturator foramen'),
    相關關節: e('左右恥骨體構成恥骨聯合（軟骨聯合）；上枝參與髖臼前部（髖關節），在髂恥隆凸處與髂骨相接；下枝與坐骨枝癒合；腹股溝韌帶內側端附於恥骨結節，恥骨梳韌帶沿恥骨梳線走行', 'The two pubic bodies form the pubic symphysis (a cartilaginous joint); the superior ramus takes part in the front of the acetabulum (hip joint) and meets the ilium at the iliopubic eminence; the inferior ramus fuses with the ischial ramus; the inguinal ligament attaches medially to the pubic tubercle and the pectineal ligament runs along the pecten pubis'),
    附著肌肉: e('腹直肌、錐狀肌、聯合肌腱（恥骨脊與恥骨梳線內側）；恥骨肌（恥骨梳線）；長收肌、短收肌、股薄肌、大收肌（體與下枝前面）；閉孔外肌、閉孔內肌（閉孔邊緣）；恥骨直腸肌與恥骨尾骨肌（體後面）', 'Rectus abdominis, pyramidalis and the conjoint tendon (pubic crest and medial pecten); pectineus (pecten pubis); adductor longus, adductor brevis, gracilis and adductor magnus (front of body and inferior ramus); obturator externus and internus (margin of the foramen); puborectalis and pubococcygeus (back of the body)'),
  },
  'obturator foramen': {
    主要標誌: e('位於髖骨前下方、髖臼下內側的大孔，前上方為恥骨體與上、下枝，後方與下方為坐骨體與坐骨枝；男性多呈卵圓形，女性較呈三角形；孔大部分被閉孔膜封閉，僅上緣留有閉孔管，供閉孔神經與血管通過', 'The large opening in the lower front of the hip bone, below and medial to the acetabulum, bounded in front and above by the pubic body and rami and behind and below by the ischial body and ramus; usually oval in men and more triangular in women; most of it is closed by the obturator membrane, leaving the obturator canal at its upper edge for the obturator nerve and vessels'),
    相關關節: e('不構成關節；閉孔膜是張在孔緣的纖維膜，閉孔嵴與閉孔溝在其上緣形成閉孔管；孔旁有髖關節（外側）與恥骨聯合（前內側）', 'It is not a joint; the obturator membrane is a fibrous sheet stretched across the margin, and the obturator crest and groove at the upper edge form the obturator canal; the hip joint lies lateral to it and the pubic symphysis anteromedially'),
    附著肌肉: e('閉孔內肌起自孔緣與閉孔膜內面，閉孔外肌起自孔緣與閉孔膜外面；兩肌夾著閉孔膜，閉孔神經與血管由閉孔管穿出至大腿內側', 'Obturator internus arises from the margin and the inner surface of the membrane, obturator externus from the margin and the outer surface; the two muscles sandwich the membrane, and the obturator nerve and vessels leave through the canal to the medial thigh'),
  },
  'iliac fossa': {
    主要標誌: e('髂骨翼內面光滑而淺凹的大區域，上界為髂脊內唇，下界為弓狀線，前下方止於髂前下棘，後方以髂粗隆與耳狀面為界；右側髂窩前面有盲腸，左側有乙狀結腸，髂肌貼附其上，表面覆有髂筋膜', 'The large smooth shallow hollow on the inner surface of the iliac wing, bounded above by the inner lip of the iliac crest, below by the arcuate line, ending in front at the anterior inferior iliac spine and behind at the iliac tuberosity and auricular surface; the cecum lies in front of the right fossa and the sigmoid colon in front of the left, iliacus lies on the bone, covered by the iliac fascia'),
    相關關節: e('不構成關節；後下方鄰近薦髂關節，髂腰韌帶附於髂脊內唇後部；前下方有髖關節囊與髂腰肌下方的滑液囊', 'It is not an articular surface; the sacroiliac joint lies behind and below it, the iliolumbar ligament attaches to the posterior inner lip of the crest, and the hip joint capsule and the iliopsoas bursa lie in front and below'),
    附著肌肉: e('髂肌起自髂窩上三分之二與髂脊內唇，與腰大肌合稱髂腰肌，向下通過腹股溝韌帶深面止於股骨小轉子；腰方肌止於髂脊內唇後部', 'Iliacus arises from the upper two thirds of the fossa and the inner lip of the crest and joins psoas major as iliopsoas, passing under the inguinal ligament to the lesser trochanter; quadratus lumborum is attached to the posterior inner lip of the crest'),
  },
  'arcuate line of ilium': {
    主要標誌: e('髂骨內面圓鈍的斜行稜線，從耳狀面前下角向前下走到髂恥隆凸，是髂窩與骨盆面（方形區）的分界；向前與恥骨梳線相連，兩者合稱界線，圍成骨盆入口的外側緣', 'A rounded oblique ridge on the inner surface of the ilium running from the front lower corner of the auricular surface forward and downward to the iliopubic eminence; it separates the iliac fossa from the pelvic surface (quadrilateral area) and continues into the pecten pubis, the two forming the linea terminalis that makes up the side of the pelvic inlet'),
    相關關節: e('後端起於薦髂關節前下角；向前在髂恥隆凸處接上枝的恥骨梳線；構成真假骨盆的分界，不構成關節', 'It begins at the front lower corner of the sacroiliac joint and joins the pecten pubis of the superior ramus at the iliopubic eminence; it divides the true from the false pelvis and is not a joint'),
    附著肌肉: e('沒有肌肉大面積附著；上方髂窩為髂肌起點，下方的骨盆面為閉孔內肌部分起點；髂筋膜與骨盆壁筋膜在此相接', 'No muscle attaches over a large area; the iliac fossa above gives origin to iliacus, the pelvic surface below to part of obturator internus, and the iliac fascia meets the pelvic wall fascia here'),
  },
  'tubercle of iliac crest': {
    主要標誌: e('髂脊外唇上、約在前上髂棘後方五公分的寬鈍隆起，是髂脊向外突出最明顯的位置；體表可摸到，約與第 5 腰椎高度相當；兩側髂脊最高點的連線約在第 4 腰椎高度，與結節的水平不同，兩者都可作為腰部定位的參考', 'A broad blunt prominence on the outer lip of the iliac crest about five centimetres behind the anterior superior iliac spine, where the crest projects farthest outward; palpable on the surface, at about the level of L5; the line joining the highest points of the two crests lies at about L4, a different level from the tubercle, and both serve as references for lumbar levels'),
    相關關節: e('不構成關節；位於髂脊中前部，後方為髂腰韌帶附著的髂脊內唇後段，與薦髂關節不直接相接', 'Not a joint; it lies on the middle-front part of the crest, and the iliolumbar ligament attaches behind it on the posterior inner lip, so it does not touch the sacroiliac joint'),
    附著肌肉: e('髂脊外唇附著腹外斜肌（前部）、闊背肌（後部）與闊筋膜張肌；闊筋膜也附於此唇；結節附近是這些附著的分界', 'The outer lip of the crest gives attachment to external oblique (front part), latissimus dorsi (back part) and tensor fasciae latae, and the fascia lata also attaches to the lip; the tubercle lies near the boundary of these attachments'),
  },
  'anterior superior iliac spine': {
    主要標誌: e('髂脊前端圓鈍的突起，位於髂骨前緣上方，是腹股溝外側的骨性標誌，體表容易摸到；其下方有一個淺切跡，再往下為髂前下棘；外股皮神經從其內側附近穿出至大腿', 'The rounded projection at the front end of the iliac crest at the top of the anterior border of the ilium, an easily palpated bony landmark on the lateral side of the groin; a shallow notch lies below it, then the anterior inferior iliac spine, and the lateral femoral cutaneous nerve passes close to its medial side'),
    相關關節: e('不構成關節；腹股溝韌帶外側端附於此，向內止於恥骨結節；與恥骨聯合上緣的連線的中點為股動脈的定位參考', 'Not a joint; the lateral end of the inguinal ligament attaches here and runs to the pubic tubercle, and the midpoint between it and the pubic symphysis is the surface guide to the femoral artery'),
    附著肌肉: e('縫匠肌（起於前上髂棘與其下切跡上部）、闊筋膜張肌（起於其後方的髂脊外唇與附近）；腹外斜肌止於鄰近的髂脊前部，腹內斜肌與腹橫肌起於髂脊前三分之二', 'Sartorius (from the spine and the upper part of the notch below it) and tensor fasciae latae (from the outer lip of the crest just behind it); external oblique inserts on, and internal oblique and transversus abdominis arise from, the anterior part of the crest nearby'),
  },
  'anterior inferior iliac spine': {
    主要標誌: e('髂骨前緣上、位於前上髂棘下方、髖臼上緣上方的圓鈍突起，比前上髂棘小；其內側有一道淺溝容納髂腰肌，下方接近髖臼，位置較深而不易摸到', 'A blunt projection on the front border of the ilium below the anterior superior iliac spine and above the rim of the acetabulum, smaller than the superior spine; a shallow groove medial to it holds iliopsoas, and it lies deep and is hard to palpate'),
    相關關節: e('髂股韌帶的上端附於其下方（髖關節前方最強韌的韌帶）；髖關節囊附著於其下方的髖臼上緣', 'The upper end of the iliofemoral ligament (the strongest ligament on the front of the hip) attaches below it; the capsule of the hip joint is attached to the acetabular rim just beneath it'),
    附著肌肉: e('股直肌直頭起自髂前下棘；反折頭起自其下方髖臼上方的溝，兩頭共同形成股直肌肌腱；髂肌下部纖維靠近其內側', 'The straight head of rectus femoris arises from it, and the reflected head arises from the groove above the acetabulum below it; the two heads form the tendon of rectus femoris, and the lower fibres of iliacus lie close on its medial side'),
  },
  'posterior superior iliac spine': {
    主要標誌: e('髂脊後端的圓鈍突起，位於薦骨第二後孔的高度；體表在臀部上方形成一個皮膚凹陷（薦窩），兩側凹陷連線大約通過第二薦椎，可作為薦髂關節的體表標誌；髂骨後緣向下接髂後下棘，其間有一個淺切跡', 'The blunt projection at the back end of the iliac crest at about the level of the second sacral posterior foramen; on the surface it produces a skin dimple above the buttock, and the line joining the two dimples passes about the second sacral vertebra and marks the sacroiliac joint; the back border of the ilium continues down to the posterior inferior spine with a shallow notch between them'),
    相關關節: e('位於薦髂關節的後方外側；薦髂後韌帶（短、長兩束）與骨間薦髂韌帶附著於其周圍，把髂骨緊緊固定於薦骨', 'It lies behind and lateral to the sacroiliac joint; the short and long posterior sacro-iliac ligaments and the interosseous sacro-iliac ligament attach around it and bind the ilium firmly to the sacrum'),
    附著肌肉: e('多裂肌（薦骨後面至髂後上棘）、豎脊肌（總腱附於髂脊後部）與臀大肌（起自臀後線後方的髂骨與薦粗隆韌帶）；胸腰筋膜也附於其周圍', 'Multifidus (from the back of the sacrum to the posterior superior spine), erector spinae (common tendon on the posterior crest) and gluteus maximus (from the ilium behind the posterior gluteal line and the sacrotuberous ligament); the thoracolumbar fascia also attaches nearby'),
  },
  'posterior inferior iliac spine': {
    主要標誌: e('髂骨後緣上、位於髂後上棘下方的小突起，是耳狀面後下端的標誌；其下方是坐骨大切跡的上端；體表摸不到', 'The small projection on the back border of the ilium below the posterior superior iliac spine, marking the lower back end of the auricular surface; the greater sciatic notch begins below it, and it cannot be felt on the surface'),
    相關關節: e('位於薦髂關節後下方；薦髂後韌帶與骨間薦髂韌帶的下部附著在附近的髂骨粗糙面；坐骨大切跡經薦棘韌帶封閉成坐骨大孔', 'It lies behind and below the sacroiliac joint; the lower parts of the posterior and interosseous sacro-iliac ligaments attach to the rough bone nearby, and the greater sciatic notch is converted into the greater sciatic foramen by the sacrospinous ligament'),
    附著肌肉: e('本身沒有主要肌肉起點；後方鄰近臀大肌的起點區，前下方的梨狀肌穿過坐骨大孔', 'It is not a major muscle origin; the origin of gluteus maximus lies close behind it and piriformis passes through the greater sciatic foramen just in front and below'),
  },
  'auricular surface of ilium': {
    主要標誌: e('髂骨內面後部、髂窩後下方的耳形關節面，朝向後內，表面粗糙，表面覆有纖維軟骨；上界與後上方為髂粗隆，前下端接弓狀線，下端接坐骨大切跡', 'The ear-shaped articular surface on the back of the inner ilium behind and below the iliac fossa, facing backward and medially, rough and covered with fibrocartilage; the iliac tuberosity lies above and behind it, the arcuate line begins at its front lower end and the greater sciatic notch lies at its lower end'),
    相關關節: e('與薦骨耳狀面構成薦髂關節，前下部為滑液關節，後上部由骨間薦髂韌帶連成韌帶聯合；表面起伏相互咬合，活動範圍很小，由薦髂前、後韌帶與骨間韌帶，並由薦棘韌帶與薦粗隆韌帶加強', 'It forms the sacroiliac joint with the auricular surface of the sacrum: a synovial joint in its front and lower part and a ligamentous union by the interosseous ligament in its back and upper part; the surfaces interlock and move very little, reinforced by the anterior, posterior and interosseous sacro-iliac ligaments and by the sacrospinous and sacrotuberous ligaments'),
    附著肌肉: e('關節面本身沒有肌肉附著；鄰近的髂窩為髂肌起點，前方的骨盆面有梨狀肌經過但不附於此', 'No muscle is attached to the articular surface itself; the neighbouring iliac fossa gives origin to iliacus, and piriformis passes in front on the pelvic wall without attaching here'),
  },
  'iliac tuberosity': {
    主要標誌: e('髂骨內面耳狀面後上方的粗糙隆起，表面凹凸不平，是骨間薦髂韌帶的附著區；前下方是耳狀面，上方鄰近髂脊內唇與髂窩', 'The rough raised area on the inner ilium behind and above the auricular surface, with an uneven surface where the interosseous sacro-iliac ligament attaches; the auricular surface lies in front and below, and the inner lip of the crest and the iliac fossa lie above'),
    相關關節: e('骨間薦髂韌帶（薦髂關節最強韌的韌帶）附著於此，並連至薦骨粗隆；髂腰韌帶附於其上方的髂脊內唇後部', 'The interosseous sacro-iliac ligament, the strongest ligament of the sacroiliac joint, attaches here and joins the sacral tuberosity; the iliolumbar ligament attaches to the posterior inner lip of the crest above it'),
    附著肌肉: e('本身以韌帶附著為主；鄰近的髂脊內唇後部有腰方肌止點（連同髂腰韌帶），髂窩上部有髂肌起點', 'Mainly a ligament attachment; nearby, the posterior inner lip of the crest gives attachment to quadratus lumborum (with the iliolumbar ligament) and the upper iliac fossa gives origin to iliacus'),
  },
  'iliopubic eminence': {
    主要標誌: e('髂骨與恥骨上枝在髖臼前內側相接處的粗糙隆起，是髂骨弓狀線與恥骨梳線相連的位置，也是髂骨與恥骨在此處癒合的痕跡；外上方鄰近髂前下棘，後外側鄰近髖臼前壁，其前方有髂腰肌溝', 'The rough elevation where the ilium and superior pubic ramus meet at the anteromedial side of the acetabulum, where the arcuate line meets the pecten pubis and a mark of the fusion of the ilium and pubis; the anterior inferior iliac spine lies superolateral to it, the front wall of the acetabulum posterolateral to it, and the groove for iliopsoas in front'),
    相關關節: e('髂恥韌帶（髂恥弓）附於此，把腹股溝韌帶下的空間分成外側的肌肉間隙與內側的血管間隙；與髖臼前壁相鄰，不構成關節', 'The iliopectineal ligament (arch) attaches here and divides the space under the inguinal ligament into a lateral muscular lacuna and a medial vascular lacuna; it lies beside the front wall of the acetabulum and is not a joint'),
    附著肌肉: e('腰小肌肌腱止於髂恥隆凸與恥骨梳線（此肌常缺如）；髂肌與腰大肌在其前方的溝中通過', 'The tendon of psoas minor (often absent) inserts on the eminence and the pecten pubis; iliacus and psoas major pass over it in the groove in front'),
  },
  'anterior gluteal line': {
    主要標誌: e('髂骨外面的弧形稜線，起自髂脊外唇中段（約前上髂棘後方四公分），向後下方走到坐骨大切跡上部；位於臀後線與臀下線之間，是臀中肌與臀小肌起點的分界', 'The curved ridge on the outer surface of the ilium starting from the middle of the outer lip of the crest (about four centimetres behind the anterior superior spine) and running backward and down to the upper part of the greater sciatic notch; it lies between the posterior and inferior gluteal lines and separates the origins of gluteus medius and minimus'),
    相關關節: e('不構成關節；其下方髂骨體為髖臼上部，髖關節在其深側下方', 'Not a joint; below it the body of the ilium forms the upper part of the acetabulum, and the hip joint lies deep and below'),
    附著肌肉: e('臀中肌起於臀前線上方、臀後線前方的髂骨外面；臀小肌起於其下方、臀前線與臀下線之間的外面', 'Gluteus medius arises from the outer ilium above this line and in front of the posterior gluteal line; gluteus minimus arises from the outer surface below it, between this line and the inferior gluteal line'),
  },
  'posterior gluteal line': {
    主要標誌: e('髂骨外面最靠後的臀線，起自髂脊外唇、約髂後上棘前方五公分處，向下略彎走向坐骨大切跡上端附近；是臀中肌與臀大肌起點的分界', 'The most posterior of the gluteal lines on the outer ilium, starting from the outer lip of the crest about five centimetres in front of the posterior superior spine and curving down toward the upper end of the greater sciatic notch; it separates the origins of gluteus medius and gluteus maximus'),
    相關關節: e('不構成關節；其後方髂骨粗糙區靠近薦髂關節與薦髂後韌帶', 'Not a joint; the rough area of ilium behind it lies close to the sacroiliac joint and the posterior sacro-iliac ligament'),
    附著肌肉: e('臀大肌起於其後方的髂骨外面（連同髂脊後部、薦骨後面與薦粗隆韌帶）；臀中肌起於其前方的髂骨外面', 'Gluteus maximus arises from the outer ilium behind it (with the posterior crest, the back of the sacrum and the sacrotuberous ligament); gluteus medius arises from the outer ilium in front of it'),
  },
  'inferior gluteal line': {
    主要標誌: e('髂骨外面最下方的臀線，起自髂前下棘上方，彎向後方到坐骨大切跡上部；是臀小肌起點的下界，線下方的骨面較平，通向髖臼上方', 'The lowest gluteal line on the outer ilium, beginning above the anterior inferior iliac spine and arching backward to the upper part of the greater sciatic notch; it forms the lower limit of the origin of gluteus minimus, and the smoother bone below leads toward the acetabulum'),
    相關關節: e('其下方的髂骨體構成髖臼上緣，髖關節囊附著在附近；股直肌反折頭起自線下方髖臼上的溝', 'The body of the ilium below it forms the upper rim of the acetabulum and the capsule of the hip joint attaches nearby; the reflected head of rectus femoris arises from a groove above the acetabulum below the line'),
    附著肌肉: e('臀小肌起於其上方、臀前線與本線之間的髂骨外面；線下方的髖臼上方溝有股直肌反折頭', 'Gluteus minimus arises from the outer ilium above it, between the anterior gluteal line and this line; the groove above the acetabulum below it gives origin to the reflected head of rectus femoris'),
  },
  'body of pubis': {
    主要標誌: e('恥骨位於中線旁的扁厚部分，向外上連恥骨上枝、向下後連恥骨下枝；上緣為恥骨脊，脊的外側端為恥骨結節；內側面為恥骨聯合面，前面粗糙，後面光滑並朝向骨盆，與膀胱相鄰', 'The flattened thick part of the pubis beside the midline, continuing upward and outward as the superior ramus and downward and backward as the inferior ramus; its upper border is the pubic crest ending laterally in the pubic tubercle, its medial face is the symphyseal surface, and its front surface is rough while the back surface is smooth, faces the pelvis and lies next to the bladder'),
    相關關節: e('左右恥骨體在中線構成恥骨聯合（軟骨聯合），由恥骨上韌帶與恥骨下韌帶加固；與髂骨、坐骨在髖臼處原有 Y 形軟骨相接', 'The two bodies form the pubic symphysis at the midline (a cartilaginous joint) strengthened by the superior and inferior pubic ligaments; it meets the ilium and ischium at the acetabulum in the Y-shaped cartilage of the young pelvis'),
    附著肌肉: e('前面：長收肌、短收肌、股薄肌與閉孔外肌；上緣：腹直肌與錐狀肌；後面：恥骨直腸肌、恥骨尾骨肌（肛提肌）與閉孔內肌', 'Front surface: adductor longus, adductor brevis, gracilis and obturator externus; upper border: rectus abdominis and pyramidalis; back surface: puborectalis and pubococcygeus (levator ani) and obturator internus'),
  },
  'symphyseal surface of pubis': {
    主要標誌: e('恥骨體內側的橢圓形粗糙面，表面有橫向的嵴與溝，覆有一層透明軟骨，與對側的聯合面隔著恥骨間盤相對；上緣為恥骨脊，下緣連至恥骨下枝，前後緣略隆起', 'The oval rough area on the medial side of the pubic body with transverse ridges and furrows, covered by a layer of hyaline cartilage and facing its fellow across the interpubic disc; the pubic crest is its upper border, the inferior ramus continues from its lower end, and its front and back edges are slightly raised'),
    相關關節: e('構成恥骨聯合（軟骨聯合），中間為纖維軟骨的恥骨間盤；上方有恥骨上韌帶、下方有恥骨下韌帶加固；妊娠期荷爾蒙使聯合稍微鬆動', 'It forms the pubic symphysis (a cartilaginous joint) with the fibrocartilaginous interpubic disc between the two faces, strengthened by the superior pubic ligament above and the inferior pubic ligament below; the joint loosens slightly in pregnancy under hormonal influence'),
    附著肌肉: e('關節面本身沒有肌肉附著；前方有腹直肌、錐狀肌與腹外斜肌腱膜的纖維交織，周圍的恥骨體上有長收肌、股薄肌附著', 'No muscle attaches to the articular surface itself; in front, fibres of rectus abdominis, pyramidalis and the external oblique aponeurosis interlace, and adductor longus and gracilis attach to the surrounding body'),
  },
  'pubic crest': {
    主要標誌: e('恥骨體上緣的粗糙稜線，從外側的恥骨結節向內延伸到恥骨聯合面上緣；外側接恥骨梳線，內側端靠近中線，是體表恥骨聯合上方可摸到的骨緣', 'The rough ridge along the upper border of the pubic body running from the pubic tubercle laterally to the upper edge of the symphyseal surface medially; the pecten pubis continues from it laterally, and its medial end near the midline can be felt above the pubic symphysis'),
    相關關節: e('位於恥骨聯合上方；恥骨上韌帶沿其上緣走行，腹股溝韌帶附於其外側端的恥骨結節，腔隙韌帶向外延伸至恥骨梳線', 'It lies above the pubic symphysis; the superior pubic ligament runs along its upper edge, the inguinal ligament attaches to the pubic tubercle at its lateral end, and the lacunar ligament extends laterally to the pecten pubis'),
    附著肌肉: e('腹直肌（外側腱起自恥骨脊，內側腱交織於恥骨聯合前方）、錐狀肌；腹內斜肌與腹橫肌的聯合肌腱附於恥骨脊與恥骨梳線內側', 'Rectus abdominis (its lateral tendon from the crest and its medial tendon interlacing in front of the symphysis) and pyramidalis; the conjoint tendon of internal oblique and transversus abdominis attaches to the crest and the medial part of the pecten'),
  },
  'superior pubic ramus': {
    主要標誌: e('恥骨自體部向外上、後方伸出的一段，連到髖臼前部並與髂骨在髂恥隆凸處會合；上面為恥骨梳線，內側端連恥骨體（上緣有恥骨脊與恥骨結節），下面有閉孔溝與閉孔嵴，構成閉孔上緣', 'The part of the pubis passing from the body outward, upward and backward to the front of the acetabulum, meeting the ilium at the iliopubic eminence; its upper surface is the pecten pubis, its medial end joins the body (with the pubic crest and tubercle on its upper border), and its lower surface carries the obturator groove and crest, forming the upper border of the obturator foramen'),
    相關關節: e('外側端參與髖臼前部（髖關節），並在髂恥隆凸與髂骨相接；內側經恥骨體連到恥骨聯合；恥骨梳韌帶沿其上緣走行，恥股韌帶附於其下面', 'Its outer end takes part in the front of the acetabulum (hip joint) and meets the ilium at the iliopubic eminence; medially it continues through the body to the pubic symphysis; the pectineal ligament runs along its upper edge and the pubofemoral ligament attaches to its lower surface'),
    附著肌肉: e('恥骨肌（恥骨梳線）；腰小肌肌腱止於恥骨梳線；閉孔外肌與閉孔內肌起於其下面的閉孔邊緣；腹內斜肌與腹橫肌的聯合肌腱附著於其內側的梳線', 'Pectineus (pecten pubis); the tendon of psoas minor inserts on the pecten; obturator externus and internus arise from the margin of the obturator foramen below it; the conjoint tendon of internal oblique and transversus abdominis attaches to the medial part of the pecten'),
  },
  'pecten pubis': {
    主要標誌: e('恥骨上枝上面的銳利稜線，從髂恥隆凸向內前延伸到恥骨結節；與髂骨弓狀線相連成界線，構成骨盆入口外側緣的前段，並是骨盆緣的一部分', 'The sharp ridge on the upper surface of the superior pubic ramus running from the iliopubic eminence inward and forward to the pubic tubercle; it continues the arcuate line of the ilium into the linea terminalis, forming the front part of the side of the pelvic inlet'),
    相關關節: e('恥骨梳韌帶（庫柏韌帶）沿其全長附著，腔隙韌帶由腹股溝韌帶內側端反折附於其內側段；不構成關節', 'The pectineal (Cooper) ligament is attached along its length, and the lacunar ligament reflects from the medial end of the inguinal ligament onto its medial part; it is not a joint'),
    附著肌肉: e('恥骨肌起於梳線及其前方的骨面；腰小肌肌腱止於其上；腹內斜肌與腹橫肌的聯合肌腱附於其內側段', 'Pectineus arises from the ridge and the bone in front of it; the tendon of psoas minor inserts on it; the conjoint tendon of internal oblique and transversus abdominis attaches to its medial part'),
  },
  'obturator crest': {
    主要標誌: e('恥骨上枝下面的銳利稜線，從恥骨結節延伸到髖臼切跡，形成閉孔上緣的前緣；其後方是閉孔溝，兩者合組閉孔上緣的骨性結構', 'The sharp ridge on the lower surface of the superior pubic ramus running from the pubic tubercle to the acetabular notch, forming the front margin of the upper edge of the obturator foramen; the obturator groove lies behind it, and together they make the bony upper edge of the foramen'),
    相關關節: e('恥股韌帶起自閉孔嵴與恥骨上枝，向外下融入髖關節囊前下部；閉孔膜附於閉孔邊緣', 'The pubofemoral ligament arises from the crest and the superior pubic ramus and blends with the front lower part of the hip joint capsule; the obturator membrane attaches to the margin of the foramen'),
    附著肌肉: e('閉孔外肌起於閉孔邊緣的外面（含此嵴）；閉孔內肌起於邊緣內面；恥骨肌不附於此，位於其上方的梳線', 'Obturator externus arises from the outer side of the margin (including this crest) and obturator internus from the inner side; pectineus does not attach here but to the pecten above'),
  },
  'obturator groove': {
    主要標誌: e('恥骨上枝下面、閉孔嵴後方的斜行淺溝，由外上方斜向內下方；溝與閉孔膜的上緣以及閉孔內、外肌共同圍成閉孔管，閉孔神經與閉孔血管經此離開骨盆', 'The shallow oblique groove on the lower surface of the superior pubic ramus behind the obturator crest, running from upper outer to lower inner; with the upper edge of the obturator membrane and the obturator muscles it forms the obturator canal through which the obturator nerve and vessels leave the pelvis'),
    相關關節: e('不構成關節；閉孔膜的上緣附於溝的邊緣，圍成閉孔管；位於髖關節前內側下方', 'Not a joint; the upper edge of the obturator membrane attaches to the margin of the groove and completes the canal, which lies below and medial to the front of the hip joint'),
    附著肌肉: e('閉孔內肌與閉孔外肌夾著閉孔膜，在管口兩側包住神經血管；閉孔神經在管內或出管後不久分為前、後支；前支供應長收肌、短收肌與股薄肌，後支供應閉孔外肌與大收肌的收肌部', 'Obturator internus and externus lie on either side of the membrane and enclose the canal; the obturator nerve divides within or just beyond the canal into anterior and posterior branches; the anterior supplies adductor longus, adductor brevis and gracilis, the posterior supplies obturator externus and the adductor part of adductor magnus'),
  },
  'inferior pubic ramus': {
    主要標誌: e('恥骨體向下、向後、向外延伸的扁細部分，與坐骨枝相接成坐骨恥骨枝，圍成閉孔的前下緣；左右恥骨下枝在恥骨聯合下方構成恥骨弓，女性的恥骨弓角度較寬', 'The thin flat part of the pubis running downward, backward and outward from the body, joining the ischial ramus to form the ischiopubic ramus and bounding the lower front of the obturator foramen; the two inferior rami form the subpubic arch below the pubic symphysis, wider in women'),
    相關關節: e('與坐骨枝在兒童期以軟骨相連，約八歲前後骨化癒合；上端經恥骨體連到恥骨聯合；恥骨下韌帶沿恥骨弓下緣連接左右下枝；會陰膜附於其下緣', 'It is joined to the ischial ramus by cartilage in childhood, fusing at about eight years; its upper end continues through the body to the pubic symphysis; the inferior pubic ligament joins the two rami along the arch and the perineal membrane attaches to its lower border'),
    附著肌肉: e('股薄肌（體與下枝）、短收肌、長收肌與大收肌（收肌部）；閉孔外肌與閉孔內肌（閉孔邊緣）；會陰深橫肌與尿道括約肌（下緣與內面）', 'Gracilis (body and inferior ramus), adductor brevis, adductor longus and the adductor part of adductor magnus; obturator externus and internus (margin of the foramen); the deep transverse perineal muscle and urethral sphincter (lower border and inner surface)'),
  },
});
// ===== CP4 end =====
// ===== CP5 begin: hip bone notches, ischial rami, acetabulum, sacral landmarks and pelvic brim (card batch CP5). Standard anatomy only; a field we are not sure of stays out. =====
Object.assign(CARD_EXTRAS, {
 'greater sciatic notch': {
  主要標誌: e('髂骨後緣在髂後下棘下方與坐骨棘之間的寬大凹陷，下端止於坐骨棘；被薦棘韌帶與薦粗隆韌帶封成坐骨大孔，梨狀肌穿過此孔，把它分成梨狀肌上孔與下孔；臀上、臀下血管與神經、坐骨神經、陰部神經與陰部內血管、閉孔內肌神經、股方肌神經與股後皮神經都由此孔離開骨盆進入臀部', 'A broad concavity of the posterior border of the hip bone between the posterior inferior iliac spine and the ischial spine, ending at the ischial spine; the sacrospinous and sacrotuberous ligaments close it into the greater sciatic foramen, which piriformis crosses and divides into suprapiriform and infrapiriform parts; the superior and inferior gluteal vessels and nerves, sciatic nerve, pudendal nerve and internal pudendal vessels, nerves to obturator internus and quadratus femoris and the posterior femoral cutaneous nerve leave the pelvis through it into the gluteal region'),
  相關關節: e('無直接關節；位於薦髂關節下方，其下界由薦棘韌帶與薦粗隆韌帶連到薦骨', 'No joint of its own; it lies below the sacroiliac joint and the sacrospinous and sacrotuberous ligaments link its lower boundary to the sacrum'),
  附著肌肉: e('切跡本身沒有肌肉起止；梨狀肌經坐骨大孔穿出骨盆，止於股骨大轉子', 'No muscle arises or inserts on the notch itself; piriformis passes out of the pelvis through the greater sciatic foramen to the greater trochanter of the femur'),
 },
 'lesser sciatic notch': {
  主要標誌: e('坐骨棘與坐骨粗隆之間的淺凹陷，表面覆有軟骨，閉孔內肌肌腱在此轉彎；被薦棘韌帶與薦粗隆韌帶封成坐骨小孔，閉孔內肌肌腱、閉孔內肌神經、陰部神經與陰部內血管經此往來於臀部與會陰（坐骨肛門窩）之間', 'A shallow concavity between the ischial spine and the ischial tuberosity, lined with cartilage, where the tendon of obturator internus turns; the sacrospinous and sacrotuberous ligaments close it into the lesser sciatic foramen, through which the obturator internus tendon, the nerve to obturator internus, the pudendal nerve and the internal pudendal vessels pass between the gluteal region and the perineum (ischioanal fossa)'),
  相關關節: e('無直接關節', 'No direct joint'),
  附著肌肉: e('切跡本身沒有肌肉起點；閉孔內肌肌腱滑過此處轉向外側止於股骨大轉子，上、下孖肌附於該肌腱兩側', 'No muscle arises from the notch; the tendon of obturator internus glides over it and turns laterally to the greater trochanter, with the superior and inferior gemelli lying along its edges'),
 },
 'ramus of ischium': {
  主要標誌: e('坐骨粗隆向前上方延伸的扁平骨條，在前方與恥骨下枝會合；構成閉孔下緣與恥骨弓的一部分；內面有會陰膜與陰莖腳（陰蒂腳）附著，並朝向坐骨肛門窩的前份', 'A flat bar of bone running forward and upward from the ischial tuberosity to meet the inferior pubic ramus in front; it forms the lower border of the obturator foramen and part of the pubic arch, with the perineal membrane and the crus of the penis or clitoris attached to its inner surface, which faces the anterior part of the ischioanal fossa'),
  相關關節: e('兒童時期與恥骨下枝以坐骨恥骨軟骨結合相接，約 7 至 8 歲癒合，個體差異大；成人已融合，無活動關節', 'In childhood it joins the inferior pubic ramus at the ischiopubic synchondrosis, which fuses at about 7 to 8 years, with wide individual variation; in adults it is fused and has no mobile joint'),
  附著肌肉: e('閉孔外肌與閉孔內肌（分別起自外面與內面的閉孔緣）、大收肌（坐骨部）、坐骨海綿體肌、會陰淺橫肌；會陰深橫肌附於坐骨恥骨枝內面', 'Obturator externus and obturator internus (from the outer and inner surfaces beside the obturator margin), the ischial part of adductor magnus, ischiocavernosus and superficial transverse perineal muscle; deep transverse perineal muscle attaches to the inner surface of the ischiopubic ramus'),
 },
 'ischiopubic ramus': {
  主要標誌: e('坐骨枝與恥骨下枝癒合而成的骨條，構成閉孔下緣與恥骨弓的側緣，兩側合圍成恥骨弓，弓下的夾角男性較小、女性較大；下緣粗糙翻出，是會陰膜、會陰淺筋膜與闊筋膜的附著處，內面承接陰莖腳或陰蒂腳', 'The bar formed where the ramus of the ischium fuses with the inferior pubic ramus; it makes the lower border of the obturator foramen and the side of the pubic arch, the two together enclosing the pubic arch, whose subpubic angle is smaller in males and larger in females; its everted lower edge gives attachment to the perineal membrane and to the superficial perineal and fascia lata layers, and its inner surface carries the crus of the penis or clitoris'),
  相關關節: e('內側端靠近恥骨聯合；兒童時期坐骨與恥骨之間為坐骨恥骨軟骨結合，成人已癒合', 'Its medial end lies near the pubic symphysis; in childhood the ischium and pubis are joined by the ischiopubic synchondrosis, which is fused in adults'),
  附著肌肉: e('閉孔外肌與閉孔內肌、大收肌、短收肌與股薄肌（靠近恥骨端）、坐骨海綿體肌、會陰淺橫肌與會陰深橫肌', 'Obturator externus and obturator internus, adductor magnus, adductor brevis and gracilis (near the pubic end), ischiocavernosus and the superficial and deep transverse perineal muscles'),
 },
 'acetabulum': {
  主要標誌: e('髖骨外側面的深杯狀窩，由髂骨（約五分之二）、坐骨（約五分之二）與恥骨（約五分之一）共同組成，三骨以 Y 形軟骨在青春期末癒合；開口朝向外側、前方與下方；由髖臼月狀面、髖臼窩、髖臼緣與髖臼切跡組成，上緣至頂部是承受體重的最厚處', 'The deep cup on the outer surface of the hip bone, formed by the ilium (about two fifths), the ischium (about two fifths) and the pubis (about one fifth), which fuse at the Y-shaped triradiate cartilage by the end of adolescence; it faces laterally, forward and downward and consists of the lunate surface, acetabular fossa, margin and notch, with the thickest, weight-bearing part at its roof'),
  相關關節: e('髖關節（與股骨頭），為球窩關節', 'Hip joint with the head of the femur, a ball-and-socket joint'),
  附著肌肉: e('股直肌反折頭附著在髖臼上方的溝；髖臼窩與緣上主要是關節囊、髖臼唇與股骨頭韌帶，沒有其他肌肉起點', 'The reflected head of rectus femoris attaches to the groove above the acetabulum; the fossa and margin carry the joint capsule, the labrum and the ligament of the head of the femur, with no other muscle origin'),
 },
 'acetabular fossa': {
  主要標誌: e('髖臼中央粗糙的凹陷，沒有關節軟骨，位於月狀面圍成的區域內，底部骨質薄；內有脂肪墊，並有股骨頭韌帶附著；髖臼窩內側面朝骨盆腔，隔著閉孔內肌，因此此處骨折可使股骨頭向骨盆內陷', 'A roughened, non-articular depression in the centre of the acetabulum, surrounded by the lunate surface, with a thin bony floor; it holds a fat pad and the attachment of the ligament of the head of the femur, and its inner surface faces the pelvic cavity behind obturator internus, so a fracture here can let the femoral head sink into the pelvis'),
  相關關節: e('屬髖關節的非關節部分，不與股骨頭形成關節面接觸', 'The non-articular part of the hip joint; it makes no articular contact with the femoral head'),
  附著肌肉: e('無肌肉附著；髖臼窩內只有股骨頭韌帶與脂肪墊，骨盆腔面為閉孔內肌', 'No muscle attaches here; it holds only the ligament of the head of the femur and the fat pad, and obturator internus covers its pelvic surface'),
 },
 'acetabular margin': {
  主要標誌: e('圍繞髖臼的骨性邊緣，上方與後方較高而厚，前下方較低，下方在髖臼切跡處中斷；整個邊緣有髖臼唇附著，使窩加深，髖關節囊附著於其外側', 'The bony rim surrounding the acetabulum, higher and thicker above and behind, lower in front and below, and interrupted below at the acetabular notch; the acetabular labrum attaches around it to deepen the socket and the hip joint capsule attaches just outside it'),
  相關關節: e('髖關節（髖臼唇與關節囊附著於此）', 'Hip joint; the labrum and capsule attach here'),
  附著肌肉: e('股直肌反折頭附著於緣上方的髖臼上溝；其餘邊緣為髖臼唇、關節囊與髂股韌帶、恥股韌帶、坐股韌帶附著，沒有其他肌肉起點', 'The reflected head of rectus femoris attaches to the supra-acetabular groove above the margin; the rest of the rim carries the labrum, capsule and the iliofemoral, pubofemoral and ischiofemoral ligaments, with no other muscle origin'),
 },
 'acetabular notch': {
  主要標誌: e('髖臼緣下方的缺口，位於坐骨與恥骨之間，向內與髖臼窩相通；缺口上方架有髖臼橫韌帶，把它封成孔道，閉孔動脈的髖臼支由此進入髖臼窩，供應股骨頭韌帶與窩內脂肪', 'The gap in the lower acetabular margin between the ischium and the pubis, continuous with the acetabular fossa; the transverse acetabular ligament bridges it into a tunnel through which the acetabular branch of the obturator artery enters the fossa to supply the ligament of the head of the femur and the fat pad'),
  相關關節: e('髖關節；髖臼橫韌帶與髖臼唇在此連成完整的環', 'Hip joint; the transverse acetabular ligament completes the ring of the labrum across it'),
  附著肌肉: e('無肌肉起止；髖臼橫韌帶與關節囊附著於此', 'No muscle arises or inserts here; the transverse acetabular ligament and the joint capsule attach to it'),
 },
 'lunate surface of acetabulum': {
  主要標誌: e('髖臼內覆有透明軟骨的新月形（馬蹄形）關節面，環繞髖臼窩，上方最寬厚，是承受體重的主要面，下方在髖臼切跡處開口；與股骨頭的球面相吻合', 'The crescent or horseshoe-shaped articular surface of the acetabulum, covered with hyaline cartilage and curving around the acetabular fossa; it is widest and thickest above where it bears weight, open below at the acetabular notch, and matches the spherical head of the femur'),
  相關關節: e('髖關節（與股骨頭形成關節面）', 'Hip joint; it articulates with the head of the femur'),
  附著肌肉: e('無肌肉附著；是純粹的關節軟骨面', 'No muscle attaches; it is purely an articular cartilage surface'),
 },
 'sacral promontory': {
  主要標誌: e('第 1 薦椎椎體前上緣向前突出的隆起，與第 5 腰椎形成腰薦角；是骨盆入口緣的後端，也是骨盆測量的標誌，產科對角徑從此量到恥骨聯合下緣；前方有總髂動脈與總髂靜脈（左總髂靜脈較靠近）、上腹下神經叢與正中薦動脈', 'The forward projecting upper front edge of the body of the first sacral vertebra, forming the lumbosacral angle with the fifth lumbar vertebra; it is the posterior end of the pelvic brim and a landmark for pelvic measurements, the obstetric diagonal conjugate being measured from it to the lower border of the pubic symphysis; in front of it lie the common iliac artery and vein (the left common iliac vein lying closer), the superior hypogastric plexus and the median sacral artery'),
  相關關節: e('腰薦關節（第 5 腰椎與第 1 薦椎之間的椎間盤）', 'Lumbosacral joint (the intervertebral disc between L5 and S1)'),
  附著肌肉: e('無直接肌肉起止；前縱韌帶附著於此', 'No direct muscle origin or insertion; the anterior longitudinal ligament attaches here'),
 },
 'ala of sacrum': {
  主要標誌: e('薦骨底兩側向外展開的翼狀部，由第 1 薦椎橫突與肋突癒合而成；上面平滑，前方有腰薦神經幹（L4、L5）越過，上方有腰薦韌帶從第 5 腰椎橫突連到翼；外側緣連到薦髂關節面', 'The wing-like part spreading out on each side of the base of the sacrum, formed by the fused transverse and costal elements of the first sacral vertebra; its upper surface is smooth, the lumbosacral trunk (L4 and L5) crosses in front of it, the lumbosacral ligament runs to it from the transverse process of L5 above, and its lateral border continues into the sacroiliac surface'),
  相關關節: e('薦髂關節（外側以耳狀面與髂骨相接）；上方藉腰薦韌帶連到第 5 腰椎橫突', 'Sacroiliac joint (its lateral side meets the ilium at the auricular surface); above, the lumbosacral ligament links it to the transverse process of L5'),
  附著肌肉: e('髂肌的一部分起自薦骨翼（及鄰近韌帶）', 'Part of iliacus arises from the ala of the sacrum (and neighbouring ligaments)'),
 },
 'auricular surface of sacrum': {
  主要標誌: e('薦骨外側面、第 1 至第 3 薦椎節段的耳形粗糙面，表面有高低起伏的隆線與凹陷，和髂骨耳狀面互相嵌合；位於薦骨翼外側緣，後方緊鄰薦骨粗隆', 'The ear-shaped rough area on the lateral surface of the sacrum at the level of the first to third sacral segments, with ridges and hollows that interlock with the auricular surface of the ilium; it lies on the lateral edge of the ala, directly in front of the sacral tuberosity'),
  相關關節: e('薦髂關節（滑液關節，與髂骨耳狀面相對；後方為韌帶性連接）', 'Sacroiliac joint (a synovial joint opposite the auricular surface of the ilium, with a ligamentous union behind)'),
  附著肌肉: e('無直接肌肉起止；周圍有薦髂前韌帶、骨間薦髂韌帶與薦髂後韌帶附著', 'No direct muscle origin or insertion; the anterior, interosseous and posterior sacroiliac ligaments attach around it'),
 },
 'sacral tuberosity': {
  主要標誌: e('薦骨後外側的粗糙隆起區，在薦外側嵴外側、耳狀面後方；表面粗糙凹凸，是骨間薦髂韌帶的附著處，與髂骨的髂粗隆相對', 'The rough raised area on the back of the lateral sacrum, lateral to the lateral sacral crest and behind the auricular surface; its uneven surface gives attachment to the interosseous sacroiliac ligament and faces the iliac tuberosity'),
  相關關節: e('薦髂關節的韌帶性部分（骨間薦髂韌帶連接薦骨與髂骨）', 'The ligamentous part of the sacroiliac joint (the interosseous sacroiliac ligament joins sacrum to ilium)'),
  附著肌肉: e('無直接肌肉起止；附著的是骨間與薦髂後韌帶，多裂肌起於內側的薦骨後面', 'No direct muscle origin or insertion; it carries the interosseous and posterior sacroiliac ligaments, and multifidus arises from the back of the sacrum medial to it'),
 },
 'sacral canal': {
  主要標誌: e('脊椎管在薦骨內的延續，上段呈三角形，向下變扁，終於薦管裂孔；內有馬尾（S1–S5 與尾神經根）、終絲、硬膜外脂肪與靜脈叢，硬脊膜囊約在第 2 薦椎高度終止；經椎間孔分別與薦前孔、薦後孔相通', 'The continuation of the vertebral canal through the sacrum, triangular above and flattening below, ending at the sacral hiatus; it holds the cauda equina (the S1–S5 and coccygeal nerve roots), the filum terminale, epidural fat and the venous plexus, the dural sac ending about the level of S2, and it communicates through intervertebral foramina with the anterior and posterior sacral foramina'),
  相關關節: e('無關節；上端與腰椎管相連，下端經薦尾後韌帶封閉', 'No joint; above it continues into the lumbar vertebral canal and below it is closed by the posterior sacrococcygeal ligament'),
  附著肌肉: e('無直接肌肉起止；管壁上有黃韌帶的延續與後縱韌帶附著', 'No direct muscle origin or insertion; the canal wall carries continuations of the ligamentum flavum and the posterior longitudinal ligament'),
 },
 'anterior sacral foramina': {
  主要標誌: e('薦骨盆面上、癒合椎體外側兩側各四個孔（共八個），由上而下逐漸變小；通過第 1 至第 4 薦神經前支與外側薦動脈的脊髓支，孔間由橫線分隔；外側的薦骨面是梨狀肌的起點，前方有薦交感神經幹沿孔內側下行', 'Four holes on each side (eight in all) on the pelvic surface of the sacrum, lateral to the fused vertebral bodies and decreasing in size downward; they transmit the anterior rami of S1 to S4 and spinal branches of the lateral sacral arteries, are separated by transverse ridges, with piriformis arising lateral to them and the sacral sympathetic trunk running down medial to them'),
  相關關節: e('無關節；薦椎椎間孔在此開向前方', 'No joint; they are the front openings of the sacral intervertebral foramina'),
  附著肌肉: e('梨狀肌（起自第 2 至第 4 薦前孔之間與外側的薦骨前面）', 'Piriformis (arises from the front of the sacrum between and lateral to the second to fourth anterior foramina)'),
 },
 'posterior sacral foramina': {
  主要標誌: e('薦骨背面、薦中間嵴與薦外側嵴之間每側四個孔（共八個），比薦前孔小，由上而下漸小；通過第 1 至第 4 薦神經後支與外側薦動脈的後支，各孔與薦管相通', 'Four holes on each side (eight in all) on the back of the sacrum between the intermediate and lateral sacral crests, smaller than the anterior foramina and decreasing downward; they transmit the posterior rami of S1 to S4 and the posterior branches of the lateral sacral arteries, and each communicates with the sacral canal'),
  相關關節: e('無關節', 'No joint'),
  附著肌肉: e('多裂肌與豎脊肌起自孔周圍的薦骨後面；臀大肌起自薦骨下部後面與尾骨側緣（在薦後孔下方、外側），不是起自孔周圍', 'Multifidus and erector spinae arise from the back of the sacrum around the foramina; gluteus maximus arises from the back of the lower sacrum and the side of the coccyx, below and lateral to the posterior foramina, not from around the foramina'),
 },
 'median sacral crest': {
  主要標誌: e('薦骨背面正中的隆線，由第 1 至第 3 或第 4 薦椎棘突癒合而成，表面有三至四個結節，是腰椎棘突的延續；向下止於薦管裂孔上緣，兩側為薦中間嵴', 'The midline ridge on the back of the sacrum formed by the fused spinous processes of the first three or four sacral vertebrae, with three or four tubercles, continuing the lumbar spinous processes; it ends at the upper edge of the sacral hiatus and the intermediate sacral crests lie on either side'),
  相關關節: e('無關節（棘突已癒合）；與第 5 腰椎棘突之間為棘上與棘間韌帶', 'No joint (the spinous processes are fused); it is linked to the L5 spinous process by supraspinous and interspinous ligaments'),
  附著肌肉: e('豎脊肌腱膜與多裂肌（共同起點）、胸腰筋膜（連帶闊背肌腱膜）', 'The erector spinae aponeurosis and multifidus (common origin) and the thoracolumbar fascia (with the aponeurosis of latissimus dorsi)'),
 },
 'intermediate sacral crest': {
  主要標誌: e('薦中間嵴是薦骨背面、正中嵴外側的一對斷續隆線，由各薦椎的關節突癒合而成；內側鄰薦正中嵴，外側隔著薦後孔，上端為薦骨上關節突，下端延伸成薦角', 'A pair of interrupted ridges on the back of the sacrum lateral to the median crest, formed by the fused articular processes of the sacral vertebrae; medially lies the median sacral crest, laterally the posterior sacral foramina, the upper end bearing the superior articular process and the lower end extending into the sacral cornu'),
  相關關節: e('上端的上關節突與第 5 腰椎下關節突構成腰薦關節突關節', 'Its upper end (the superior articular process) forms the lumbosacral facet joint with the inferior articular process of L5'),
  附著肌肉: e('多裂肌', 'Multifidus'),
 },
 'lateral sacral crest': {
  主要標誌: e('薦骨背面最外側的一列結節，由各薦椎橫突尖癒合而成，位於薦後孔外側；是薦粗隆韌帶與薦髂後韌帶的附著帶，下端連到薦骨下外側角', 'The outermost row of tubercles on the back of the sacrum, formed by the fused tips of the transverse processes of the sacral vertebrae lateral to the posterior sacral foramina; it gives attachment to the sacrotuberous and posterior sacroiliac ligaments, and ends below at the inferolateral angle of the sacrum'),
  相關關節: e('無直接關節；以薦髂後韌帶與薦髂關節的韌帶部相連', 'No direct joint; the posterior sacroiliac ligaments link it with the ligamentous part of the sacroiliac joint'),
  附著肌肉: e('臀大肌起自薦骨下部後面與尾骨側緣（在薦外側嵴下方、外側）；此嵴以韌帶附著為主，沒有其他主要肌肉起點', 'Gluteus maximus arises from the back of the lower sacrum and the side of the coccyx, below and lateral to the lateral crest; ligaments are the main attachments on the crest itself, with no other major muscle origin'),
 },
 'sacral hiatus': {
  主要標誌: e('薦管下端的開口，因第 5（有時第 4）薦椎椎弓板沒有癒合而形成，呈倒 V 形或倒 U 形；上方頂點約在第 4 薦椎（變異大，約 S3–S4），兩側為薦角，被薦尾後淺韌帶封閉；第 5 薦神經、尾神經與終絲由此穿出；可在尾骨尖上方約 4–5 公分處的臀溝上端摸到，與兩個髂後上棘大致構成等邊三角形（僅供定位參考），是尾端硬膜外麻醉的穿刺點', 'The opening at the lower end of the sacral canal, left where the laminae of S5 (and sometimes S4) fail to fuse, shaped like an inverted V or U with its apex about the level of S4 (variable, roughly S3 to S4) and the sacral cornua at its sides, closed by the superficial posterior sacrococcygeal ligament; the fifth sacral and coccygeal nerves and the filum terminale emerge through it; it can be felt at the top of the natal cleft about 4 to 5 cm above the tip of the coccyx, forms roughly an equilateral triangle with the two posterior superior iliac spines (a rough guide only), and is the entry point for caudal epidural anaesthesia'),
  相關關節: e('無關節；以薦尾後淺韌帶封閉，下方連到薦尾關節', 'No joint; it is closed by the superficial posterior sacrococcygeal ligament and lies just above the sacrococcygeal joint'),
  附著肌肉: e('無直接肌肉起止；薦尾後淺韌帶附著於其邊緣', 'No direct muscle origin or insertion; the superficial posterior sacrococcygeal ligament attaches to its margins'),
 },
 'sacral cornu': {
  主要標誌: e('第 5 薦椎下關節突向下伸出的一對小突起，位於薦管裂孔兩側，是定位裂孔的主要觸摸標誌；經薦尾外側韌帶（連接薦角與尾骨角）連到尾骨角，第 5 薦神經由兩者之間穿出', 'A pair of small projections that hang down from the inferior articular processes of the fifth sacral vertebra on either side of the sacral hiatus, the main palpable landmark for finding the hiatus; the lateral sacrococcygeal ligament (joining the sacral and coccygeal cornua) ties them to the coccygeal cornua, and the fifth sacral nerve leaves between the two'),
  相關關節: e('薦尾關節（與尾骨角相連，由韌帶連接）', 'Sacrococcygeal joint (joined to the coccygeal cornu by a ligament)'),
  附著肌肉: e('無直接肌肉起止；附著薦尾外側韌帶與薦尾後韌帶', 'No direct muscle origin or insertion; the lateral and posterior sacrococcygeal ligaments attach to it'),
 },
 'transverse ridges of sacrum': {
  主要標誌: e('薦骨盆面上常見四條橫行的隆線，位於癒合的薦椎椎體之間，標示相鄰薦椎原本椎間盤的位置（約 18 歲後開始癒合，約 25–30 歲完成）；各線外端對著薦前孔，把前方的薦骨面分成四個節段', 'Usually four transverse ridges on the pelvic surface of the sacrum between the fused vertebral bodies, marking the sites of the original intervertebral discs (fusion beginning after about 18 years and complete by about 25 to 30); their outer ends reach the anterior sacral foramina and divide the pelvic surface into segments'),
  相關關節: e('原為薦椎之間的椎間盤，成年後骨化癒合，薦骨成為單一骨塊', 'Formerly the intervertebral discs between the sacral vertebrae, which ossify in adulthood so the sacrum becomes a single bone'),
  附著肌肉: e('無直接肌肉起止；前方鄰接直腸與骨盆筋膜，梨狀肌起點在其外側', 'No direct muscle origin or insertion; the rectum and pelvic fascia lie in front, and the piriformis origin lies lateral to them'),
 },
 'superior articular process of sacrum': {
  主要標誌: e('第 1 薦椎椎弓向上突出的一對關節突，位於薦管後方兩側，關節面朝向後方並稍偏內側，與第 5 腰椎的下關節突相對；是薦中間嵴的上端，外側連到薦骨翼', 'The paired articular processes projecting upward from the arch of the first sacral vertebra on either side behind the sacral canal; the facets face backward and a little medially to meet the inferior articular processes of L5, and the process forms the upper end of the intermediate sacral crest and merges laterally with the ala'),
  相關關節: e('腰薦關節突關節（與第 5 腰椎下關節突）', 'Lumbosacral zygapophyseal (facet) joint with the inferior articular process of L5'),
  附著肌肉: e('多裂肌（起自其附近的薦骨後面）', 'Multifidus (arises from the back of the sacrum nearby)'),
 },
 'apex of sacrum': {
  主要標誌: e('薦骨下端狹窄的尖端，由第 5 薦椎構成，常隨年齡與尾骨發生骨性癒合，下面有橢圓形關節面朝向尾骨；兩側為薦角與薦管裂孔下端', 'The narrow lower end of the sacrum, formed by the fifth sacral vertebra, often fusing bony with the coccyx with age, with an oval facet on its lower surface facing the coccyx; the sacral cornua and the lower end of the sacral hiatus lie at its sides'),
  相關關節: e('薦尾關節（與尾骨第 1 節之間的纖維軟骨聯合）', 'Sacrococcygeal joint (a fibrocartilaginous symphysis with the first coccygeal segment)'),
  附著肌肉: e('無直接肌肉起止；薦尾前、後與外側韌帶附著；尾骨肌與提肛肌附於其下方的尾骨', 'No direct muscle origin or insertion; the anterior, posterior and lateral sacrococcygeal ligaments attach, and coccygeus and levator ani attach to the coccyx just below'),
 },
 'base of sacrum': {
  主要標誌: e('薦骨的上面，即第 1 薦椎的上面，中央是橢圓形的椎體上面，後方為薦管入口與一對上關節突，兩側為薦骨翼；前緣突出為薦骨岬；與第 5 腰椎形成腰薦角，向前傾斜', 'The upper surface of the sacrum, the top of the first sacral vertebra, with the oval upper surface of the body in the centre, the opening of the sacral canal and the paired superior articular processes behind, and the alae at the sides; its front edge projects as the sacral promontory and it slopes forward at the lumbosacral angle with L5'),
  相關關節: e('腰薦關節（與第 5 腰椎之間的椎間盤）與兩側腰薦關節突關節；外側連到薦髂關節', 'Lumbosacral joint (the disc between L5 and S1) and the paired lumbosacral facet joints; laterally it continues into the sacroiliac joint'),
  附著肌肉: e('無肌肉起止；前縱韌帶附著於中央', 'No muscle arises or inserts here; the anterior longitudinal ligament attaches centrally'),
 },
 'pelvic brim': {
  主要標誌: e('分隔上方大骨盆與下方小骨盆的連續骨性環線，也是骨盆入口的邊界，由後向前依序為薦骨岬、薦骨翼前緣、髂骨弓狀線、恥骨梳線、恥骨嵴，終於恥骨聯合上緣；骨盆入口緣的前後最短徑（產科結合徑）約 10.5–11 公分，解剖（真）結合徑約 11–12 公分；輸尿管在總髂動脈分岔處附近越過入口緣，卵巢血管亦越過', 'The continuous bony ring that separates the greater (false) pelvis above from the lesser (true) pelvis below and bounds the pelvic inlet, running from behind forward along the sacral promontory, the front of the ala of the sacrum, the arcuate line of the ilium, the pecten pubis (pectineal line) and the pubic crest to the upper edge of the pubic symphysis; its shortest front-to-back diameter (the obstetric conjugate) is about 10.5 to 11 cm and the anatomical (true) conjugate about 11 to 12 cm, and the ureter crosses it near the bifurcation of the common iliac artery, as do the ovarian vessels'),
  相關關節: e('薦髂關節與恥骨聯合都位於入口緣上（分別在後方與前端）', 'The sacroiliac joints and the pubic symphysis lie on the brim, at its back and front respectively'),
  附著肌肉: e('恥骨肌（起自恥骨梳段）；其餘部分沒有直接肌肉起止，腰大肌與髂肌越過入口緣外側往下肢走', 'Pectineus (arises from the pecten of the pubis); elsewhere there is no direct muscle origin or insertion, and psoas major and iliacus cross the lateral part of the brim on their way to the lower limb'),
 },
});
// ===== CP5 end =====
// ===== CA1 begin: abdominal wall, inguinal region, scrotal coverings of the testis, mesenteric arcades, bile duct and peritoneal spaces (card batch CA1). Standard anatomy only; a field we are not sure of stays out. =====
CARD_EXTRAS['tendinous intersection'] = CARD_EXTRAS['tendinous intersections'];
CARD_EXTRAS['semilunar line'] = CARD_EXTRAS['semilunar line (linea semilunaris)'];
CARD_EXTRAS['hepatopancreatic ampulla'] = CARD_EXTRAS['hepatopancreatic ampulla (ampulla of vater)'];
CARD_EXTRAS['sphincter of the hepatopancreatic ampulla'] = CARD_EXTRAS['sphincter of ampulla (sphincter of oddi)'];
CARD_EXTRAS['cystohepatic triangle'] = CARD_EXTRAS["calot's triangle (cystohepatic triangle)"];
Object.assign(CARD_EXTRAS, {
 'urachus': {
 位置: e('從膀胱頂向上走到臍的細長纖維索，長約 5 公分，位於腹壁深層的腹膜外間隙，在腹橫筋膜與腹膜之間，沿腹前壁中線上行', 'A slender fibrous cord running from the apex of the bladder up to the umbilicus, about 5 cm long, in the extraperitoneal space of the lower abdominal wall, between the transversalis fascia and the peritoneum, along the midline'),
 組成: e('胚胎期尿囊的殘餘，出生後管腔閉塞成纖維索，成為臍正中韌帶；內部有時殘留上皮細胞的痕跡', 'The remnant of the embryonic allantois, whose lumen closes after birth to leave a fibrous cord, the median umbilical ligament; traces of epithelium may remain inside'),
 毗鄰: e('位於左、右臍內側韌帶（閉鎖的臍動脈）之間；使腹膜在其表面隆起成臍正中皺襞', 'Lies between the two medial umbilical ligaments (the obliterated umbilical arteries); it lifts the peritoneum into the median umbilical fold'),
 作用: e('出生後沒有功能，只是胚胎構造的遺跡；若管腔未閉可形成臍尿管瘻、囊腫或竇道，造成臍部漏尿或感染', 'It has no function after birth and is only an embryonic remnant; if the lumen stays open it can form a patent urachus, cyst or sinus, causing urine leakage or infection at the umbilicus'),
 },
 'cremasteric artery': {
 來源: e('通常為下腹壁動脈的分支，在腹股溝深環附近發出', 'Usually a branch of the inferior epigastric artery, arising near the deep inguinal ring'),
 走向: e('隨精索經腹股溝管下行，走在提睪肌筋膜內，貼著提睪肌的肌束，進入陰囊', 'Descends with the spermatic cord through the inguinal canal, running within the cremasteric fascia among the fibres of cremaster into the scrotum'),
 主要分支: e('分支到提睪肌與提睪肌筋膜；與睪丸動脈及輸精管動脈互相吻合', 'Branches to the cremaster muscle and cremasteric fascia; it anastomoses with the testicular artery and the artery to the ductus deferens'),
 供應範圍: e('提睪肌、提睪肌筋膜與精索的被膜；經吻合與睪丸動脈共同構成睪丸的側支循環', 'The cremaster muscle, cremasteric fascia and coverings of the spermatic cord; through its anastomoses it contributes to the collateral supply of the testis'),
 },
 'cremasteric vein': {
 來源: e('由提睪肌與提睪肌筋膜的小靜脈匯成，與提睪肌動脈伴行', 'Formed from small veins of the cremaster muscle and cremasteric fascia, accompanying the cremasteric artery'),
 走向: e('隨精索上行經腹股溝管，到腹股溝深環附近', 'Ascends with the spermatic cord through the inguinal canal to the region of the deep inguinal ring'),
 主要分支: e('沒有明顯的主要分支，與蔓狀靜脈叢之間有交通支', 'No notable named tributaries; it has communications with the pampiniform plexus'),
 引流範圍: e('提睪肌、提睪肌筋膜與精索被膜；主要匯入下腹壁靜脈', 'The cremaster muscle, cremasteric fascia and coverings of the spermatic cord; it drains mainly into the inferior epigastric vein'),
 },
 'tunica vaginalis': {
 位置: e('由腹膜鞘突遺留下來的漿膜囊，包在睪丸與附睪前外側；分壁層與臟層，兩層在睪丸後緣（血管神經進入處）相接', 'A serous sac left from the processus vaginalis of the peritoneum, enclosing the front and sides of the testis and epididymis; it has parietal and visceral layers that meet at the posterior border of the testis, where vessels and nerves enter'),
 毗鄰: e('壁層貼著精索內筋膜，臟層貼著睪丸白膜與附睪；兩層之間是含少量漿液的潛在腔隙', 'The parietal layer lies against the internal spermatic fascia and the visceral layer against the tunica albuginea and epididymis; the potential cavity between them holds a little serous fluid'),
 作用: e('潤滑兩層表面，讓睪丸能在陰囊內滑動；鞘突未閉或液體積聚可造成先天性疝或睪丸鞘膜積水', 'Lubricates the two surfaces so that the testis can move within the scrotum; a patent processus vaginalis or collected fluid gives a congenital hernia or hydrocele of the testis'),
 },
 'visceral layer of tunica vaginalis': {
 位置: e('緊貼睪丸白膜表面，也覆蓋附睪的大部分，在睪丸後緣處折返成壁層', 'Closely applied to the surface of the tunica albuginea and covering most of the epididymis; it turns back into the parietal layer at the posterior border of the testis'),
 毗鄰: e('外側隔著鞘膜腔與壁層相對；睪丸與附睪之間形成附睪竇', 'Faces the parietal layer across the cavity of the tunica vaginalis; between the testis and epididymis it forms the sinus of the epididymis'),
 作用: e('漿膜的光滑表面，與壁層相互滑動以減少摩擦；睪丸後緣沒有它覆蓋，血管與神經由此進出', 'A smooth serous surface that glides on the parietal layer to reduce friction; the posterior border of the testis is uncovered by it and is where vessels and nerves enter and leave'),
 },
 'parietal layer of tunica vaginalis': {
 位置: e('貼附於精索內筋膜內面，範圍較臟層廣，向上可延伸到精索下端與睪丸上方', 'Lines the inner surface of the internal spermatic fascia and extends more widely than the visceral layer, upward over the lower end of the spermatic cord and above the testis'),
 毗鄰: e('外側依序為精索內筋膜、提睪肌與提睪肌筋膜、精索外筋膜、肉膜與陰囊皮膚；內側隔著鞘膜腔與臟層相對', 'Its outer coverings are the internal spermatic fascia, the cremaster muscle and cremasteric fascia, the external spermatic fascia, dartos and scrotal skin; it faces the visceral layer across the cavity'),
 作用: e('構成鞘膜腔的外壁；鞘膜積水時液體積聚在壁層與臟層之間', 'Forms the outer wall of the cavity of the tunica vaginalis; in a hydrocele fluid collects between the parietal and visceral layers'),
 },
 'tunica albuginea of testis': {
 附著: e('包在睪丸外面的緻密纖維囊，外面覆有睪丸鞘膜臟層，後緣增厚並向內伸入睪丸成睪丸縱隔', 'The dense fibrous capsule of the testis, covered by the visceral layer of the tunica vaginalis; along the posterior border it thickens and projects inward as the mediastinum testis'),
 毗鄰: e('內面是含血管的疏鬆結締組織；由縱隔向四周發出纖維隔，把睪丸分成約 200 至 300 個錐形小葉', 'Its inner surface is lined by vascular loose connective tissue; fibrous septa pass from the mediastinum to divide the testis into about 200 to 300 conical lobules'),
 作用: e('保護並維持睪丸的形狀，並提供生精小管的支架；包膜堅韌，睪丸腫脹或扭轉時因不易擴張而疼痛劇烈', 'Protects the testis and keeps its shape, supporting the seminiferous tubules; the tough capsule does not stretch easily, so swelling or torsion is very painful'),
 },
 'seminiferous tubule': {
 位置: e('位於睪丸小葉內，每個小葉有一至數條，高度彎曲盤繞', 'Within the lobules of the testis, one to several in each lobule, tightly coiled'),
 組成: e('管壁由生精上皮構成，含各階段的生殖細胞與支持細胞（Sertoli 細胞）；管間的間質中有間質細胞（Leydig 細胞）分泌睪固酮；末端變直成直小管，通往睪丸網', 'The wall is a germinal epithelium containing germ cells at all stages and supporting Sertoli cells, with Leydig cells in the interstitium secreting testosterone; the ends straighten into the straight tubules leading to the rete testis'),
 毗鄰: e('外周被睪丸白膜發出的纖維隔包圍；直小管在縱隔處進入睪丸網', 'Surrounded by the septa from the tunica albuginea; the straight tubules enter the rete testis in the mediastinum'),
 血液供應: e('睪丸動脈（來自腹主動脈），並與輸精管動脈和提睪肌動脈吻合', 'The testicular artery (from the abdominal aorta), with anastomoses from the artery to the ductus deferens and the cremasteric artery'),
 神經支配: e('睪丸神經叢（交感神經與內臟感覺纖維）', 'The testicular plexus (sympathetic and visceral sensory fibres)'),
 作用: e('進行精子生成，並由支持細胞供應養分與形成血睪障壁；溫度須略低於體溫，所以睪丸位於陰囊內', 'The site of spermatogenesis, with Sertoli cells nourishing the germ cells and forming the blood-testis barrier; it needs a temperature slightly below body temperature, which is why the testis lies in the scrotum'),
 },
 'superficial fascia of abdomen': {
 組成: e('位於皮膚下方的皮下組織，分兩層：淺層為含脂肪的坎珀筋膜，深層為較薄的膜性層斯卡帕筋膜；膜性層在臍以下才明顯，中線與白線、恥骨聯合相連', 'The subcutaneous tissue under the skin in two layers: a superficial fatty layer (Camper) and a deeper thin membranous layer (Scarpa) that is distinct below the umbilicus and attached to the linea alba and pubic symphysis in the midline'),
 毗鄰: e('深面是腹部深筋膜與腹外斜肌及其腱膜；膜性層向下在腹股溝韌帶下方約一指寬處與大腿闊筋膜相連，向內下延續為陰莖與陰囊的肉膜及會陰淺筋膜（柯利斯筋膜）', 'Deep to it lie the deep fascia of the abdomen and external oblique with its aponeurosis; the membranous layer fuses with the fascia lata about a finger-breadth below the inguinal ligament and continues down and medially as the dartos of the penis and scrotum and the superficial perineal fascia (Colles)'),
 作用: e('儲存脂肪與保溫，並使皮膚能在深層結構上滑動；其附著方式決定液體的蔓延：尿道破裂時尿液可由會陰上行到下腹壁，但不會進入大腿', 'Stores fat and insulates, and lets the skin glide over deeper structures; its attachments direct fluid spread: urine from a torn urethra can pass from the perineum up into the lower abdominal wall but not into the thigh'),
 },
 'deep fascia of abdomen': {
 附著: e('覆蓋腹外斜肌外面與其腱膜的一層薄結締組織膜，向上續接胸部的胸筋膜，向下連於腹股溝韌帶與大腿闊筋膜', 'A thin connective-tissue membrane over the outer surface of external oblique and its aponeurosis, continuous above with the pectoral fascia and below attached to the inguinal ligament and continuous with the fascia lata'),
 毗鄰: e('淺面是淺筋膜的膜性層，深面直接貼著腹外斜肌；與腹橫筋膜是不同的層次，兩者之間隔著腹壁三層肌肉', 'Superficial to it is the membranous layer of the superficial fascia, and deep to it lies external oblique; it is distinct from the transversalis fascia, from which it is separated by the three flat muscles of the wall'),
 作用: e('覆蓋在腹外斜肌與其腱膜外面，十分薄，常不能單獨分離；腹壁各層肌肉之間另有各自的薄層筋膜', 'A very thin layer over the outer surface of external oblique and its aponeurosis that is often not separable on its own; each of the muscle layers of the wall has its own thin investing fascia'),
 },
 'parietal peritoneum': {
 附著: e('襯在腹腔與骨盆腔內壁的漿膜，外側貼著腹橫筋膜並隔著一層腹膜外脂肪；向下進入骨盆，向上覆蓋橫膈下面', 'The serous membrane lining the walls of the abdominal and pelvic cavities, lying against the transversalis fascia with a layer of extraperitoneal fat between; it passes down into the pelvis and covers the underside of the diaphragm'),
 毗鄰: e('在腹前壁內面形成臍正中、臍內側與臍外側皺襞（下腹壁血管在外側皺襞內）；向器官表面反折成臟層腹膜，兩層之間是腹膜腔', 'On the inner surface of the anterior abdominal wall it forms the median, medial and lateral umbilical folds (the inferior epigastric vessels lie in the lateral fold); it reflects onto organs as the visceral peritoneum, and the space between the layers is the peritoneal cavity'),
 作用: e('分泌少量漿液潤滑腹腔；由體神經（肋間神經、肋下神經與腰神經）支配，所以疼痛定位明確，例如闌尾炎波及壁層腹膜時痛點轉到右下腹；橫膈部分由膈神經支配', 'Secretes a little serous fluid to lubricate the cavity; it is supplied by somatic nerves (intercostal, subcostal and lumbar), so its pain is well localised, as when appendicitis reaches it and the pain shifts to the right lower abdomen; the diaphragmatic part is supplied by the phrenic nerve'),
 },
 'inguinal triangle': {
 位置: e('位於下腹壁內面的三角形區域，在腹股溝管深環的內側，也稱海氏三角（Hesselbach 三角）', 'A triangular area on the inner surface of the lower abdominal wall, medial to the deep inguinal ring, also called Hesselbach triangle'),
 邊界: e('外側為下腹壁動脈與靜脈，內側為腹直肌外緣，下方為腹股溝韌帶；底部由腹橫筋膜與其內側的聯合腱構成', 'Laterally the inferior epigastric vessels, medially the lateral border of rectus abdominis, below the inguinal ligament; the floor is formed by the transversalis fascia reinforced medially by the conjoint tendon'),
 內容物: e('沒有重要結構通過；其淺面有精索（或子宮圓韌帶）及髂腹股溝神經橫過下部，深面（腹腔面）是腹膜；內側有臍內側皺襞，外側有臍外側皺襞（內有下腹壁血管）', 'No important structure passes through it; the spermatic cord (or round ligament) and the ilioinguinal nerve cross its lower part in front, the peritoneum lies behind it, with the medial umbilical fold at its medial side and the lateral umbilical fold (containing the inferior epigastric vessels) laterally'),
 臨床意義: e('此處腹壁較薄弱，腹腔內容物由此向前突出，不經過深環而直接頂出腹壁，稱直接腹股溝疝，位於下腹壁血管的內側（間接疝則在其外側經深環進入）', 'The wall is relatively weak here; abdominal contents push straight forward without passing through the deep ring, a direct inguinal hernia, medial to the inferior epigastric vessels (an indirect hernia enters lateral to them through the deep ring)'),
 },
 'femoral canal': {
 位置: e('股鞘最內側的小腔室，長約 1 至 2 公分，由股環向下延伸到隱靜脈裂孔附近，位於股靜脈的內側', 'The most medial compartment of the femoral sheath, about 1 to 2 cm long, extending down from the femoral ring toward the saphenous opening, medial to the femoral vein'),
 邊界: e('上口為股環：前方是腹股溝韌帶，後方是恥骨梳韌帶與恥骨肌筋膜，內側是腔隙韌帶，外側是股靜脈；管壁由股鞘構成', 'The upper opening is the femoral ring: the inguinal ligament in front, the pectineal ligament and pectineal fascia behind, the lacunar ligament medially and the femoral vein laterally; the walls are formed by the femoral sheath'),
 內容物: e('疏鬆的脂肪、淋巴管與一個深腹股溝淋巴結（克洛凱淋巴結）；沒有血管或神經', 'Loose fat, lymphatic vessels and a deep inguinal lymph node (node of Cloquet); no vessels or nerves'),
 臨床意義: e('是股疝的出口：腸管或網膜由股環擠入此管，疝囊位於恥骨結節的外下方；股環邊緣堅硬，容易發生嵌頓與絞窄，女性較常見', 'The route of a femoral hernia: bowel or omentum is pushed into the canal through the femoral ring, with the sac appearing below and lateral to the pubic tubercle; the rigid margins of the ring make incarceration and strangulation likely, and it is commoner in women'),
 },
 "mcburney's point": {
 位置: e('體表投影的標誌點，在右髂前上棘與臍的連線上，距髂前上棘約三分之一處（外三分之一與內三分之二交界）', 'A surface landmark on the line from the right anterior superior iliac spine to the umbilicus, about one-third of the way from the spine (junction of the lateral third and medial two-thirds)'),
 毗鄰: e('不是解剖構造，只是依上述兩個標誌定出的體表點；闌尾尖端的位置多變（盲腸後位、骨盆位等），所以此點只是壓痛的大致參考，不一定正對闌尾基部。其下由淺入深依序為皮膚、淺筋膜、腹外斜肌腱膜、腹內斜肌、腹橫肌、腹橫筋膜、腹膜外脂肪與壁層腹膜；深面通常對著盲腸與闌尾附近', 'It is not an anatomical structure but a surface point fixed from the two landmarks above; the tip of the appendix lies in many positions (retrocaecal, pelvic and others), so the point is only a rough guide and may not lie exactly over the base. Beneath it, from superficial to deep, lie skin, superficial fascia, the external oblique aponeurosis, internal oblique, transversus abdominis, transversalis fascia, extraperitoneal fat and parietal peritoneum; deep to these is usually the region of the caecum and appendix'),
 臨床意義: e('急性闌尾炎的壓痛點：發炎波及壁層腹膜後，疼痛由臍周轉移並固定在此；手術切口（格子切口）也常選在此處附近', 'The point of tenderness in acute appendicitis: once inflammation reaches the parietal peritoneum the pain shifts from the umbilical region and settles here; the gridiron incision is also placed near it'),
 },
 'arterial arcades': {
 來源: e('由上腸繫膜動脈發出的空腸動脈與迴腸動脈的分支，在腸繫膜內互相吻合而成', 'Formed in the mesentery by anastomosis of branches of the jejunal and ileal arteries, which come from the superior mesenteric artery'),
 走向: e('空腸與迴腸動脈各分成上、下支，與相鄰動脈的分支相連成弓形環；空腸多為一至兩層弓，迴腸愈往末端層數愈多（三至五層）', 'Each jejunal and ileal artery divides into ascending and descending branches that join neighbouring branches in loops; the jejunum has one or two tiers of arcades, the ileum more (three to five) toward its end'),
 主要分支: e('由弓發出直血管，到達腸壁', 'The vasa recta, which pass from the arcades to the intestinal wall'),
 供應範圍: e('空腸與迴腸；弓的吻合使單一動脈受阻時仍有側支血流', 'The jejunum and ileum; the anastomoses keep collateral flow when a single artery is blocked'),
 },
 'vasa recta': {
 來源: e('由腸繫膜內的動脈弓發出的終末小動脈（結腸則由邊緣動脈發出）', 'Terminal small arteries given off from the arcades in the mesentery (in the colon, from the marginal artery)'),
 走向: e('由動脈弓發出後筆直走向腸壁，經繫膜緣進入，交替分向腸的前面與後面，再包繞腸壁', 'Run straight from the arcades to the mesenteric border of the gut and pass alternately to its anterior and posterior surfaces, then encircle the wall'),
 主要分支: e('在腸壁內發出細小分支，相互之間吻合很少', 'Give small branches within the wall, with few anastomoses between them'),
 供應範圍: e('空腸與迴腸壁（或結腸壁）；空腸的直血管較長，迴腸的較短而且弓的層數多；一支受阻時該段腸壁容易缺血壞死', 'The wall of the jejunum and ileum (or colon); those of the jejunum are longer and those of the ileum shorter, with more tiers of arcades; blockage of one threatens infarction of that segment of wall'),
 },
 'common bile duct': {
 位置: e('由膽囊管與總肝管匯合而成，長約七公分，先走在肝十二指腸韌帶游離緣內，再經十二指腸上部後方與胰頭後面，最後穿入十二指腸降部壁，多數與主胰管匯合成肝胰壺腹，少數兩管分別開口', 'Formed by the union of the cystic and common hepatic ducts, about 7 cm long; it runs first in the free edge of the hepatoduodenal ligament, then behind the first part of the duodenum and the head of the pancreas, and finally enters the wall of the descending duodenum; in most people it joins the main pancreatic duct to form the hepatopancreatic ampulla, while in a few the two ducts open separately'),
 組成: e('分為四段：十二指腸上部以上（上段）、十二指腸後方（後段）、胰頭內或胰頭後溝（胰段）與十二指腸壁內（壁內段）；管壁為單層柱狀上皮與纖維肌層', 'Four parts: above the duodenum (supraduodenal), behind it (retroduodenal), in or behind the pancreatic head (pancreatic) and within the duodenal wall (intramural); the wall has a simple columnar lining and a fibromuscular layer'),
 毗鄰: e('在肝十二指腸韌帶內位於肝固有動脈的右側與門靜脈的前方；後方為門靜脈與下腔靜脈；末端與主胰管匯合成肝胰壺腹', 'In the hepatoduodenal ligament it lies to the right of the proper hepatic artery and in front of the portal vein, with the inferior vena cava further behind; its end joins the main pancreatic duct at the hepatopancreatic ampulla'),
 血液供應: e('膽囊動脈、肝右動脈、後上胰十二指腸動脈與胃十二指腸動脈的小分支，沿管壁左右兩側縱行', 'Small branches of the cystic, right hepatic, posterior superior pancreaticoduodenal and gastroduodenal arteries, running along its two sides'),
 神經支配: e('腹腔叢的交感纖維與迷走神經的副交感纖維', 'Sympathetic fibres from the celiac plexus and parasympathetic fibres from the vagus nerve'),
 作用: e('把肝與膽囊的膽汁輸入十二指腸；膽結石或胰頭腫瘤阻塞會造成黃疸', 'Carries bile from the liver and gallbladder into the duodenum; obstruction by a gallstone or a tumour of the pancreatic head causes jaundice'),
 },
 'omental foramen': {
 位置: e('連通網膜囊與大腹膜腔的狹窄開口，位於肝十二指腸韌帶游離緣的後方，約在第 12 胸椎至第 1 腰椎高度', 'The narrow opening joining the lesser sac to the greater sac, behind the free edge of the hepatoduodenal ligament, at about the level of T12 to L1'),
 邊界: e('前界為肝十二指腸韌帶游離緣（內有總膽管、肝固有動脈與門靜脈）；後界為覆有腹膜的下腔靜脈；上界為肝尾葉；下界為十二指腸上部', 'In front, the free edge of the hepatoduodenal ligament (containing the common bile duct, proper hepatic artery and portal vein); behind, the peritoneum-covered inferior vena cava; above, the caudate lobe of the liver; below, the first part of the duodenum'),
 內容物: e('只是一個開口，沒有結構穿過；大小約可容納一根手指', 'It is an opening only, with no structure passing through; it admits about one finger'),
 臨床意義: e('手術時以手指伸入此孔、壓迫前方的肝十二指腸韌帶，可暫時阻斷肝動脈與門靜脈血流；腸管也可能經此孔形成內疝', 'At surgery a finger placed in the foramen and thumb in front compress the hepatoduodenal ligament to control hepatic arterial and portal flow temporarily; bowel may also herniate through it as an internal hernia'),
 },
 'lesser sac': {
 位置: e('位於小網膜與胃的後方、胰與左腎的前方的腹膜囊，是腹膜腔的一個憩室，即網膜囊（小囊）', 'A peritoneal pouch behind the lesser omentum and stomach and in front of the pancreas and left kidney, a diverticulum of the peritoneal cavity, also called the omental bursa'),
 邊界: e('前壁為小網膜、胃後壁與胃結腸韌帶；後壁為覆蓋胰、左腎、左腎上腺與橫膈的腹膜；上方為肝尾葉與橫膈；左側為脾與胃脾韌帶、脾腎韌帶；下方延伸到大網膜內', 'Anterior wall: lesser omentum, back of the stomach and gastrocolic ligament; posterior wall: peritoneum over the pancreas, left kidney, left suprarenal gland and diaphragm; above, the caudate lobe and diaphragm; on the left, the spleen with the gastrosplenic and splenorenal ligaments; below, it extends into the greater omentum'),
 內容物: e('只有潛在腔隙與少量漿液；有上隱窩、脾隱窩與下隱窩；僅經網膜孔通向大腹膜腔', 'Only a potential space with a little serous fluid; it has superior, splenic and inferior recesses and communicates with the greater sac only through the omental foramen'),
 臨床意義: e('胃後壁潰瘍穿孔的內容物先流入此囊；胰臟炎的液體可積聚形成胰臟假性囊腫；囊內的感染不易經腹腔檢查發現', 'The contents of a perforated posterior gastric ulcer first enter this sac, fluid from pancreatitis can collect to form a pancreatic pseudocyst, and infection here is easily missed on routine abdominal exploration'),
 },
 'greater sac': {
 位置: e('腹膜腔的主要部分，除網膜囊以外的所有腹膜腔，由橫膈下方一直延伸到骨盆', 'The main part of the peritoneal cavity, everything other than the lesser sac, extending from beneath the diaphragm to the pelvis'),
 邊界: e('外壁為壁層腹膜，內壁為臟層腹膜；橫結腸及其繫膜把它分成結腸上與結腸下兩個區；經網膜孔與網膜囊相通', 'Its outer wall is parietal peritoneum and its inner wall visceral peritoneum; the transverse colon and its mesocolon divide it into supracolic and infracolic compartments; it communicates with the lesser sac through the omental foramen'),
 內容物: e('腹腔內位器官突入其中，腔內只有少量漿液；主要的凹陷有肝腎隱窩（莫里森囊）、結腸旁溝，以及骨盆的直腸膀胱陷凹（男）或子宮直腸陷凹（女）', 'Intraperitoneal organs bulge into it, and the cavity itself holds only a little serous fluid; the main recesses are the hepatorenal recess (Morison pouch), the paracolic gutters and, in the pelvis, the rectovesical pouch (male) or rectouterine pouch (female)'),
 臨床意義: e('腹膜炎、膿液或血液會沿結腸旁溝與各間隙擴散；男性腹膜腔是封閉的，女性則經輸卵管與外界相通；平臥時液體最先積在肝腎隱窩（莫里森囊），直立時積在骨盆的直腸膀胱陷凹（男）或子宮直腸陷凹（女）', 'Peritonitis, pus or blood spreads along the paracolic gutters and recesses; the male cavity is closed, while in women it communicates with the exterior through the uterine tubes; fluid collects first in the hepatorenal recess (Morison pouch) when supine and in the pelvic rectovesical or rectouterine pouch when upright'),
 },
});
// ===== CA1 end =====
// ===== LS1 begin: liver segments I to VIII (card batch LS1). =====
Object.assign(CARD_EXTRAS, {
  'segment i of liver': {
    位置: e('尾葉，位於肝臟面後上方，在下腔靜脈與靜脈韌帶裂之間', 'The caudate lobe, on the back of the visceral surface between the inferior vena cava and the fissure for the ligamentum venosum'),
    毗鄰: e('前方為肝門，後方鄰下腔靜脈與右膈腳，左側貼小網膜上部', 'Anterior to it lies the porta hepatis, behind it the inferior vena cava and right crus of the diaphragm, and on its left it touches the upper lesser omentum'),
    血液供應: e('門靜脈左、右支與肝左、右動脈雙側供應；肝短靜脈直接注入下腔靜脈', 'Supplied from both sides by the left and right portal branches and hepatic arteries; short hepatic veins drain directly into the inferior vena cava'),
    作用: e('血管與膽管來自左右兩側，是唯一不經肝左、中、右靜脈引流的肝段；在某些肝靜脈阻塞性病變中常相對保留，甚至代償肥大', 'Its vessels and ducts arise from both sides and it drains directly to the vena cava rather than through the main hepatic veins, so it is often relatively spared, or even enlarges to compensate, in some hepatic venous outflow obstruction'),
  },
  'segment ii of liver': {
    位置: e('左外側部的上段，位於鐮狀韌帶左側、肝左靜脈的後上方', 'The upper part of the left lateral division, left of the falciform ligament and posterosuperior to the plane of the left hepatic vein'),
    毗鄰: e('上方貼膈，前方為前腹壁，下方接第三段，右側以鐮狀韌帶與第四段為界', 'Its upper side lies against the diaphragm, in front is the anterior abdominal wall, below is segment III, and on its right the falciform ligament separates it from segment IV'),
    血液供應: e('來自門靜脈左支與肝左動脈的分支；血流經肝左靜脈回流', 'Supplied by branches of the left portal vein and left hepatic artery, and drained by the left hepatic vein'),
    作用: e('與第三段合稱左外側段，可一併切除；影像上以肝左靜脈與門靜脈左支定位', 'Together with segment III it forms the left lateral segment and can be resected as a unit; on imaging it is located by the left hepatic vein and left portal branch'),
  },
  'segment iii of liver': {
    位置: e('左外側部的下段，位於鐮狀韌帶左側、第二段的下方', 'The lower part of the left lateral division, left of the falciform ligament and below segment II'),
    毗鄰: e('下緣鄰胃前壁，後方為小網膜，右側以鐮狀韌帶與第四段為界', 'Its lower edge lies against the front of the stomach, behind it is the lesser omentum, and on its right the falciform ligament separates it from segment IV'),
    血液供應: e('來自門靜脈左支與肝左動脈的分支；血流經肝左靜脈回流', 'Supplied by branches of the left portal vein and left hepatic artery, and drained by the left hepatic vein'),
    作用: e('與第二段合稱左外側段，左外側段切除多以此二段為範圍', 'Together with segment II it makes up the left lateral segment, the unit usually removed in a left lateral sectionectomy'),
  },
  'segment iv of liver': {
    位置: e('左內側部，位於鐮狀韌帶與肝中靜脈之間，臟面的方形葉屬下部，並以門靜脈左支橫平面分為上、下兩部（IVa、IVb）', 'The left medial division between the falciform ligament and the middle hepatic vein; the quadrate lobe on the visceral surface belongs to its lower part, and a transverse plane through the left portal branch divides it into upper and lower parts (IVa and IVb)'),
    毗鄰: e('後方為肝門，右側緊鄰膽囊窩，左側為鐮狀韌帶和肝圓韌帶裂', 'Behind it lies the porta hepatis, on its right the gallbladder fossa, and on its left the falciform ligament and the fissure for the ligamentum teres'),
    血液供應: e('來自門靜脈左支與肝左動脈的分支；血流經肝中靜脈回流', 'Supplied by branches of the left portal vein and left hepatic artery, and drained mainly by the middle hepatic vein'),
    作用: e('在功能上屬左半肝；與右半肝以肝中靜脈所在平面為界，是左半肝切除與擴大右半肝切除的範圍標誌', 'Functionally part of the left hemiliver; the plane of the middle hepatic vein separates it from the right hemiliver and marks the limit of left and extended right hepatectomy'),
  },
  'segment v of liver': {
    位置: e('右前部的下段，位於肝中靜脈與肝右靜脈之間、門靜脈右支橫平面以下', 'The lower part of the right anterior division, between the middle and right hepatic veins and below the transverse plane of the right portal branch'),
    毗鄰: e('下方鄰膽囊與結腸右曲，內側緊接第四段', 'Below it lie the gallbladder and the right colic flexure, and medially it adjoins segment IV'),
    血液供應: e('來自門靜脈右前支與肝右動脈的分支；血流經肝中靜脈與肝右靜脈回流', 'Supplied by branches of the right anterior portal vein and right hepatic artery, and drained by the middle and right hepatic veins'),
    作用: e('膽囊窩位於第四與第五段交界，是辨認第五段的標誌；與第八段合稱右前部', 'The gallbladder fossa lies at the boundary of segments IV and V and is a landmark for segment V; with segment VIII it forms the right anterior part'),
  },
  'segment vi of liver': {
    位置: e('右後部的下段，位於肝右靜脈外側、門靜脈右支橫平面以下', 'The lower part of the right posterior division, lateral to the right hepatic vein and below the transverse plane of the right portal branch'),
    毗鄰: e('下方鄰右腎與結腸右曲，內側為第五段，上方接第七段', 'Below it lie the right kidney and the right colic flexure, medially segment V, and above it segment VII'),
    血液供應: e('來自門靜脈右後支與肝右動脈的分支；血流經肝右靜脈回流', 'Supplied by branches of the right posterior portal vein and right hepatic artery, and drained by the right hepatic vein'),
    作用: e('與第七段合稱右後部，是右後段切除的範圍', 'Together with segment VII it forms the right posterior part, the unit resected in a right posterior sectionectomy'),
  },
  'segment vii of liver': {
    位置: e('右後部的上段，位於肝右靜脈外側、門靜脈右支橫平面以上', 'The upper part of the right posterior division, lateral to the right hepatic vein and above the transverse plane of the right portal branch'),
    毗鄰: e('後上方貼膈與右腎上腺，內側鄰下腔靜脈與肝裸區，下方接第六段', 'Its back and upper side lie against the diaphragm and right suprarenal gland, medially it is near the inferior vena cava and the bare area, and below it is segment VI'),
    血液供應: e('來自門靜脈右後支與肝右動脈的分支；血流經肝右靜脈回流', 'Supplied by branches of the right posterior portal vein and right hepatic artery, and drained by the right hepatic vein'),
    作用: e('位置最深且貼近膈與下腔靜脈，是手術到達與影像定位較困難的一段', 'It lies deepest, close to the diaphragm and inferior vena cava, which makes it the segment hardest to reach at surgery and to localise on imaging'),
  },
  'segment viii of liver': {
    位置: e('右前部的上段，位於肝中靜脈與肝右靜脈之間、門靜脈右支橫平面以上', 'The upper part of the right anterior division, between the middle and right hepatic veins and above the transverse plane of the right portal branch'),
    毗鄰: e('上方緊貼膈穹隆，內側鄰第四段（IVa），下方接第五段', 'Its upper side lies against the dome of the diaphragm, medially it adjoins segment IVa, and below it is segment V'),
    血液供應: e('來自門靜脈右前支與肝右動脈的分支；血流經肝中靜脈與肝右靜脈回流', 'Supplied by branches of the right anterior portal vein and right hepatic artery, and drained by the middle and right hepatic veins'),
    作用: e('位於右半肝上前方，與第五段合稱右前部；肝穹隆部的病變常涉及此段', 'It lies at the top front of the right hemiliver and with segment V forms the right anterior part; lesions at the liver dome often involve this segment'),
  },
});
CARD_EXTRAS['renal hilum'] = CARD_EXTRAS['hilum of kidney'];
// ===== LS1 end =====

// ===== PA1 begin: bladder surfaces and parts, ureteric and urethral landmarks, male urethral segments, prostatic zones (card batch PA1). Standard anatomy only. =====
Object.assign(CARD_EXTRAS, {
  'apex of bladder': {
    位置: e('膀胱最前上方的尖端，朝向恥骨聯合上緣的後方；膀胱空虛時位於恥骨聯合之後，充盈時隨膀胱上升到恥骨聯合之上', 'The anterosuperior tip of the bladder, directed towards the upper edge of the pubic symphysis; behind the symphysis when the bladder is empty and rising above it as the bladder fills'),
    組成: e('由頂部的肌壁組成，尖端有一條纖維索（正中臍韌帶，是胎兒臍尿管的殘跡）沿腹前壁內面上行到臍', 'Formed by the muscular wall at the top, with a fibrous cord (the median umbilical ligament, remnant of the fetal urachus) running from it up the inner surface of the anterior abdominal wall to the umbilicus'),
    毗鄰: e('前方為恥骨聯合與恥骨後間隙；上方被腹膜覆蓋，腹膜在正中臍韌帶上抬起成正中臍襞', 'In front lie the pubic symphysis and retropubic space; above it is covered by peritoneum, which is raised over the median umbilical ligament as the median umbilical fold'),
    血液供應: e('膀胱上動脈的分支；靜脈注入膀胱靜脈叢，再入內髂靜脈', 'Branches of the superior vesical arteries; veins drain to the vesical venous plexus and then to the internal iliac vein'),
    作用: e('是辨認膀胱位置的標誌，也是臍尿管殘跡的附著處；臍尿管未閉合時尿液可由臍漏出', 'A landmark for the position of the bladder and the attachment of the urachal remnant; if the urachus stays open urine can leak at the umbilicus'),
  },
  'body of bladder': {
    位置: e('膀胱的主要部分，介於前上方的尖與後下方的底之間，位於骨盆腔前部、恥骨聯合的後方', 'The main part of the bladder, lying between the apex in front and above and the fundus behind and below, in the front of the pelvic cavity behind the pubic symphysis'),
    組成: e('壁由逼尿肌（三層交織的平滑肌）構成，內襯移行上皮；空虛時黏膜呈皺褶，充盈時皺褶展平，容積可大幅增加', 'The wall is made of the detrusor, interlacing smooth muscle in three layers, lined by transitional epithelium; the mucosa is folded when empty and flattens as the bladder fills'),
    毗鄰: e('上面被腹膜覆蓋，男性鄰乙狀結腸與迴腸襻，女性鄰子宮；前面隔著恥骨後間隙對向恥骨聯合；下外側面貼閉孔內肌與肛提肌', 'The upper surface is covered by peritoneum and faces sigmoid colon and ileal loops in men or the uterus in women; the front faces the pubic symphysis across the retropubic space; the inferolateral surfaces lie on obturator internus and levator ani'),
    血液供應: e('膀胱上動脈供應上部，膀胱下動脈（女性另有陰道動脈分支）供應下部與底；靜脈注入膀胱靜脈叢', 'Superior vesical arteries supply the upper part and inferior vesical arteries (with vaginal branches in women) supply the lower part and base; veins drain to the vesical venous plexus'),
    神經支配: e('下腹下神經叢：副交感神經來自骨盆內臟神經（S2–S4），使逼尿肌收縮；交感神經來自下胸段與上腰段；膀胱脹痛的感覺隨副交感神經傳入', 'Inferior hypogastric plexus: parasympathetic fibres from the pelvic splanchnic nerves (S2–S4) contract the detrusor, sympathetic fibres come from the lower thoracic and upper lumbar cord, and the sensation of fullness travels with the parasympathetic fibres'),
    作用: e('儲存尿液，並在排尿時由逼尿肌收縮把尿液排入尿道', 'Stores urine and, in voiding, contracts through the detrusor to expel urine into the urethra'),
  },
  'fundus of bladder': {
    位置: e('膀胱朝向後下方的部分，也就是膀胱底，位於膀胱頸之上、兩側輸尿管口之間', 'The part of the bladder facing backward and downward, also called the base, lying above the neck and including the area between the ureteric orifices'),
    組成: e('壁的內面有光滑的膀胱三角，頂點是尿道內口，兩個後外側角是輸尿管口；此處黏膜與肌層緊貼，不形成皺褶', 'Its inner surface contains the smooth trigone, whose apex is the internal urethral orifice and whose posterolateral corners are the ureteric orifices; the mucosa is bound to the muscle here and forms no folds'),
    毗鄰: e('男性後方為直腸，其間有精囊、輸精管壺腹與直腸膀胱筋膜；女性後方貼陰道前壁與子宮頸', 'In men the rectum lies behind, separated by the seminal vesicles, ampullae of the vasa deferentia and rectovesical fascia; in women the anterior vaginal wall and cervix lie behind'),
    血液供應: e('膀胱下動脈為主，女性並有陰道動脈的分支', 'Mainly the inferior vesical artery, with vaginal branches in women'),
    神經支配: e('下腹下神經叢；三角區對牽張與疼痛特別敏感', 'Inferior hypogastric plexus; the trigone is especially sensitive to stretch and pain'),
    作用: e('是尿液進入膀胱後匯集的最低處，膀胱三角使尿液被導向尿道內口', 'The lowest region where urine collects, with the trigone guiding it towards the internal urethral orifice'),
  },
  'neck of bladder': {
    位置: e('膀胱最下方、最固定的部分，在恥骨聯合下部的後方，是膀胱移行為尿道的地方，尿道內口開在此處', 'The lowest and most fixed part of the bladder, behind the lower part of the pubic symphysis, where it passes into the urethra at the internal urethral orifice'),
    組成: e('逼尿肌纖維在此環繞尿道內口；男性形成平滑肌的尿道內括約肌，女性的環狀肌束較不明顯', 'Detrusor fibres encircle the internal urethral orifice; in men they form the smooth-muscle internal urethral sphincter, while in women the circular bundles are less distinct'),
    毗鄰: e('男性與前列腺底相連，藉前列腺固定；女性向下續接尿道，由恥骨膀胱韌帶與骨盆筋膜固定，前方隔著恥骨後間隙對向恥骨聯合', 'In men it is continuous with the base of the prostate, which holds it in place; in women it continues down into the urethra and is held by the pubovesical ligaments and pelvic fascia, facing the pubic symphysis across the retropubic space'),
    血液供應: e('膀胱下動脈的分支；靜脈注入膀胱靜脈叢', 'Branches of the inferior vesical artery; veins drain to the vesical venous plexus'),
    神經支配: e('主要為交感神經（下腹神經），使男性膀胱頸收縮而閉合；另有副交感神經分布', 'Mainly sympathetic fibres (hypogastric nerves), which close the male bladder neck, with some parasympathetic supply'),
    作用: e('平時保持閉合以留住尿液；男性射精時收縮，防止精液逆流入膀胱', 'Stays closed to retain urine; in men it contracts during ejaculation to prevent semen from flowing back into the bladder'),
  },
  'superior surface of bladder': {
    位置: e('膀胱朝上的三角形表面，由尖向兩側與後方展開，是膀胱唯一大面積被腹膜覆蓋的面', 'The upward-facing triangular surface of the bladder, spreading from the apex to the sides and back, and the only large surface covered by peritoneum'),
    毗鄰: e('男性隔著腹膜與乙狀結腸、迴腸襻相鄰；女性則有子宮體向前倒伏其上，腹膜在兩者間形成膀胱子宮陷凹', 'In men it faces sigmoid colon and ileal loops across the peritoneum; in women the body of the uterus leans forward over it, with the vesicouterine pouch of peritoneum between them'),
    作用: e('膀胱充盈時此面隆起上升，使腹膜與腹前壁分離，因此可經恥骨上方穿刺膀胱而不進入腹膜腔', 'It rises as the bladder fills and lifts the peritoneum off the anterior abdominal wall, so the bladder can be punctured above the pubis without entering the peritoneal cavity'),
  },
  'anterior surface of bladder': {
    位置: e('膀胱朝向前下方的面，位於恥骨聯合與恥骨體的後方，沒有腹膜覆蓋', 'The surface of the bladder facing forward and downward behind the pubic symphysis and bodies of the pubic bones, with no peritoneal covering'),
    毗鄰: e('隔著恥骨後間隙（內含脂肪與靜脈叢）對向恥骨聯合；男性下部與前列腺相連，兩側有恥骨前列腺韌帶（女性為恥骨膀胱韌帶）固定', 'Faces the pubic symphysis across the retropubic space, which contains fat and veins; below, it is joined to the prostate in men, and the puboprostatic ligaments (pubovesical ligaments in women) fix it at the sides'),
    作用: e('是經恥骨後方進入膀胱手術的途徑', 'The route of approach to the bladder in retropubic surgery'),
  },
  'inferior surface of bladder': {
    位置: e('膀胱朝向下外側的面，成對，位於膀胱前面與底之間的兩側，沒有腹膜覆蓋', 'The paired surfaces of the bladder facing downward and outward, on either side between the front surface and the base, without peritoneal covering'),
    毗鄰: e('貼著肛提肌與閉孔內肌上的筋膜，其間隔著疏鬆的脂肪結締組織；男性前下方與前列腺相連', 'Rest on the fascia over levator ani and obturator internus with loose fatty connective tissue between; in men the front and lower part joins the prostate'),
    作用: e('膀胱充盈時此面以疏鬆組織與盆壁分開，容許膀胱脹大；盆底肌肉支托膀胱', 'Loose tissue between these surfaces and the pelvic wall allows the bladder to expand, and the pelvic floor muscles support it from below'),
  },
  'posterior surface (base) of bladder': {
    位置: e('膀胱朝向後方的三角形面，即膀胱底，位於膀胱頸之上，輸尿管口開在此面內側', 'The triangular surface of the bladder facing backward, also called the base, lying above the neck, with the ureteric orifices opening on its inner side'),
    毗鄰: e('男性：上部被直腸膀胱陷凹的腹膜覆蓋並鄰直腸，下部無腹膜，隔著輸精管壺腹、精囊與直腸膀胱筋膜貼近直腸；女性：幾乎全面無腹膜，貼著陰道前壁與子宮頸，以膀胱陰道中隔相隔', 'Men: the upper part is covered by peritoneum of the rectovesical pouch and faces the rectum, while the lower part lacks peritoneum and lies near the rectum across the ampullae of the vasa deferentia, seminal vesicles and rectovesical fascia. Women: mostly without peritoneum, resting on the anterior vaginal wall and cervix, separated by the vesicovaginal septum'),
    血液供應: e('膀胱下動脈（女性另有陰道動脈）；靜脈入膀胱靜脈叢', 'Inferior vesical artery (and vaginal artery in women); veins drain to the vesical venous plexus'),
    作用: e('是輸尿管進入與尿道出口所在的面；直腸指診或陰道檢查可觸到此面的病變', 'The surface where the ureters enter and the urethra leaves; lesions here may be felt on rectal or vaginal examination'),
  },
  'internal urethral orifice': {
    位置: e('尿道在膀胱內的開口，位於膀胱頸的最低處，是膀胱三角的前下頂點', 'The opening of the urethra inside the bladder, at the lowest point of the bladder neck and the anteroinferior apex of the trigone'),
    組成: e('呈略為新月形或圓形的小孔，周圍有環狀的逼尿肌纖維；男性在此形成平滑肌的尿道內括約肌，開口後緣常有膀胱懸雍垂隆起', 'A small slightly crescentic or round opening surrounded by circular detrusor fibres; in men these form the smooth-muscle internal urethral sphincter, and a bulge, the uvula of the bladder, often lies behind the opening'),
    毗鄰: e('男性在前列腺底的上方，女性在尿道上端；三角的兩個後外側角為輸尿管口', 'Above the base of the prostate in men, and at the upper end of the urethra in women; the two posterolateral corners of the trigone are the ureteric orifices'),
    神經支配: e('交感神經（下腹神經）使括約肌收縮；副交感神經使逼尿肌收縮而幫助開放', 'Sympathetic fibres (hypogastric nerves) contract the sphincter, while parasympathetic fibres contract the detrusor and help open the orifice'),
    作用: e('控制尿液由膀胱流入尿道；男性射精時閉合以防精液逆流', 'Controls the flow of urine from the bladder into the urethra, and in men closes during ejaculation to prevent backflow of semen'),
  },
  'ureteric orifice': {
    位置: e('輸尿管在膀胱內的開口，位於膀胱三角的左右後外側角，空虛的膀胱中兩口約相距二點五公分，膀胱充盈時距離增大', 'The opening of each ureter into the bladder at the left and right posterolateral corners of the trigone, about 2.5 cm apart in an empty bladder and farther apart when it is full'),
    組成: e('呈裂隙狀，輸尿管斜穿膀胱壁一小段後開口於此，內面黏膜平滑；兩口之間由輸尿管間嵴相連', 'A slit-like opening where the ureter, after running obliquely through the bladder wall, opens onto the smooth mucosa; the two are joined by the interureteric crest'),
    毗鄰: e('位於膀胱底內面膀胱三角的兩個後外側角；膀胱外後方，男性為精囊與輸精管壺腹，女性為陰道前壁', 'At the two posterolateral corners of the trigone on the inner surface of the base of the bladder; outside the bladder behind it lie the seminal vesicle and ampulla of the vas in men and the anterior vaginal wall in women'),
    血液供應: e('輸尿管下段由膀胱上動脈與膀胱下動脈的輸尿管支供應', 'Supplied by ureteric branches of the superior and inferior vesical arteries'),
    作用: e('尿液由此噴入膀胱；斜行穿壁的構造與膀胱收縮時被壓閉，構成防止尿液逆流的活門', 'Urine spurts into the bladder here, and the oblique course through the wall, which is compressed when the bladder contracts, acts as a valve against reflux'),
  },
  'interureteric crest': {
    位置: e('膀胱三角的上緣，是橫過膀胱底、連接左右兩個輸尿管口的黏膜隆起', 'The upper edge of the trigone, a ridge of mucosa across the base of the bladder joining the two ureteric orifices'),
    組成: e('由輸尿管末段的肌纖維向內延伸並與三角肌層相連，使黏膜隆起成嵴', 'Raised by muscle fibres of the lower ureters that run inward and blend with the muscle of the trigone'),
    毗鄰: e('嵴的前方是光滑的膀胱三角，後方是有皺褶的膀胱底其餘黏膜', 'In front of the crest lies the smooth trigone and behind it the folded mucosa of the rest of the base'),
    作用: e('膀胱鏡下是尋找輸尿管口的標誌', 'A landmark for finding the ureteric orifices at cystoscopy'),
  },
  'proximal urethra': {
    位置: e('尿道靠近膀胱的一段，起自尿道內口：男性包括壁內部（前列腺前部）與前列腺部，女性為尿道上段', 'The part of the urethra nearest the bladder, beginning at the internal orifice: in men it includes the preprostatic and prostatic parts, in women the upper part of the urethra'),
    組成: e('管壁內襯移行上皮，周圍有平滑肌；男性被前列腺環繞，並有尿道內括約肌在上端', 'Lined by transitional epithelium with surrounding smooth muscle; in men it is surrounded by the prostate with the internal urethral sphincter at its upper end'),
    毗鄰: e('男性被前列腺包圍；女性前方為恥骨聯合，後方貼陰道前壁', 'Enclosed by the prostate in men; in women the pubic symphysis is in front and the anterior vaginal wall behind'),
    血液供應: e('膀胱下動脈與前列腺動脈（女性為陰道動脈與內陰動脈的分支）', 'Inferior vesical and prostatic arteries (in women, branches of the vaginal and internal pudendal arteries)'),
    神經支配: e('下腹下神經叢的自主神經纖維', 'Autonomic fibres from the inferior hypogastric plexus'),
    作用: e('接收膀胱排出的尿液；男性在射精時還接收精液，並因括約肌收縮而防止逆流', 'Receives urine from the bladder; in men it also receives semen during ejaculation, with the sphincter preventing backflow'),
  },
  'distal urethra': {
    位置: e('尿道遠離膀胱的一段，通過骨盆底與會陰直到外口：男性包括膜部與海綿體部，女性為尿道下段', 'The part of the urethra farthest from the bladder, passing through the pelvic floor and perineum to the external opening: in men the membranous and spongy parts, in women the lower part of the urethra'),
    組成: e('管壁在膜部被尿道外括約肌環繞；上皮由移行上皮漸轉為柱狀，近外口處為複層鱗狀上皮', 'The wall is surrounded by the external urethral sphincter at the membranous part, and the epithelium changes from transitional to columnar and, near the opening, to stratified squamous'),
    毗鄰: e('男性經會陰膜後被尿道海綿體包裹並進入陰莖；女性開口於陰道前庭，位於陰蒂下方與陰道口上方', 'In men it passes through the perineal membrane and is then enclosed by the corpus spongiosum into the penis; in women it opens in the vestibule below the clitoris and above the vaginal opening'),
    血液供應: e('內陰動脈的分支（尿道球動脈、尿道動脈與陰莖背動脈）', 'Branches of the internal pudendal artery, including the artery of the bulb, urethral artery and dorsal artery of the penis'),
    神經支配: e('陰部神經的分支，尿道外括約肌由其會陰支支配', 'Branches of the pudendal nerve, with the external urethral sphincter supplied by its perineal branch'),
    作用: e('把尿液（男性亦含精液）送出體外，並由外括約肌讓人可隨意控制排尿', 'Carries urine (and semen in men) to the exterior, with the external sphincter allowing voluntary control of voiding'),
  },
  'uvula of bladder': {
    位置: e('男性膀胱尿道內口後緣的小隆起，位於膀胱三角的前下頂端', 'A small elevation behind the internal urethral orifice in men, at the anteroinferior apex of the trigone'),
    組成: e('由前列腺中葉向上頂起膀胱黏膜形成，表面被覆與三角相同的光滑黏膜', 'Produced by the median lobe of the prostate pushing up the bladder mucosa, covered by the same smooth mucosa as the trigone'),
    毗鄰: e('位於尿道內口後方，下方是前列腺中葉', 'Behind the internal urethral orifice, with the median lobe of the prostate below it'),
    作用: e('前列腺中葉增生時此隆起增大，像活門般阻塞尿道內口而造成排尿困難', 'When the median lobe enlarges the bulge grows and can block the internal urethral orifice like a valve, causing difficulty in passing urine'),
  },
  'intramural (preprostatic) part of urethra': {
    位置: e('男性尿道的起始段，位於膀胱頸壁內與前列腺底之上，故稱壁內部（前列腺前部），長約一公分以內', 'The first part of the male urethra, within the wall of the bladder neck above the base of the prostate, which is why it is called intramural or preprostatic; only about a centimetre long or less'),
    組成: e('周圍由平滑肌環繞，形成尿道內括約肌；管壁內襯移行上皮', 'Surrounded by smooth muscle forming the internal urethral sphincter, and lined by transitional epithelium'),
    毗鄰: e('上接尿道內口，下續前列腺部；周圍被前列腺底與膀胱頸的肌層包圍', 'Continuous above with the internal urethral orifice and below with the prostatic urethra, surrounded by muscle of the bladder neck and the base of the prostate'),
    血液供應: e('膀胱下動脈的分支', 'Branches of the inferior vesical artery'),
    神經支配: e('交感神經（下腹神經）使括約肌收縮；來自下腹下神經叢', 'Sympathetic fibres from the hypogastric nerves and inferior hypogastric plexus contract the sphincter'),
    作用: e('射精時收縮閉合，防止精液逆流入膀胱；此括約肌受損可造成逆行射精', 'Contracts during ejaculation to stop semen flowing back into the bladder; damage to it can cause retrograde ejaculation'),
  },
  'intermediate (membranous) part of urethra': {
    位置: e('男性尿道穿過會陰膜與會陰深袋的一段，位於前列腺尖與陰莖球之間，約一至二公分，是男性尿道最短、最不易擴張的部分', 'The part of the male urethra that passes through the perineal membrane and deep perineal pouch between the apex of the prostate and the bulb of the penis, about 1–2 cm long, the shortest and least dilatable part'),
    組成: e('管壁被尿道外括約肌（骨骼肌）環繞，可隨意控制排尿；管腔窄，內襯柱狀上皮', 'The wall is surrounded by the external urethral sphincter, a skeletal muscle under voluntary control; the lumen is narrow and lined by columnar epithelium'),
    毗鄰: e('上方接前列腺尖，下方續為陰莖球內的球部尿道；後外側有尿道球腺，其導管穿過會陰膜', 'The apex of the prostate lies above and the bulbar urethra in the bulb of the penis below; the bulbourethral glands lie behind and to the sides, their ducts passing through the perineal membrane'),
    血液供應: e('內陰動脈的分支（尿道球動脈與尿道動脈）', 'Branches of the internal pudendal artery (the artery of the bulb and the urethral artery)'),
    神經支配: e('外括約肌由陰部神經的會陰支支配', 'The external sphincter is supplied by the perineal branch of the pudendal nerve'),
    作用: e('輸送尿液並以外括約肌控制排尿；骨盆骨折時此段較易撕裂', 'Conducts urine and controls voiding through the external sphincter; this part is prone to tearing in pelvic fractures'),
  },
  'bulbar urethra': {
    位置: e('男性尿道海綿體部的起始段，位於會陰淺袋內的陰莖球中，起自會陰膜下方，管腔在此稍為擴大', 'The first part of the spongy urethra, within the bulb of the penis in the superficial perineal pouch, beginning below the perineal membrane, where the lumen is slightly dilated'),
    組成: e('被尿道海綿體包圍；尿道球腺的導管開口於此段的管壁', 'Surrounded by the corpus spongiosum; the ducts of the bulbourethral glands open into its wall'),
    毗鄰: e('上方緊接會陰膜，下方覆有球海綿體肌，位置在會陰中央腱前方、會陰皮膚之下', 'The perineal membrane lies above, bulbospongiosus covers it below, and it lies in front of the perineal body just under the skin of the perineum'),
    血液供應: e('尿道球動脈與尿道動脈（內陰動脈的分支）', 'The artery of the bulb and the urethral artery, branches of the internal pudendal artery'),
    神經支配: e('陰部神經的會陰支傳導感覺', 'Sensation travels in the perineal branch of the pudendal nerve'),
    作用: e('輸送尿液與精液；位置貼近會陰表面，騎跨傷容易使此段受傷，造成尿液外漏到會陰淺袋', 'Conveys urine and semen; being close to the perineal surface it is liable to injury in straddle injuries, with urine leaking into the superficial perineal pouch'),
  },
  'navicular fossa': {
    位置: e('男性尿道末端在龜頭內的擴大部分，位於尿道外口之內，是尿道最靠近外口的一段', 'The dilated terminal part of the male urethra within the glans penis, just inside the external urethral orifice'),
    組成: e('管腔在此向上下略擴張，內襯複層鱗狀上皮；頂壁有小的黏膜陷凹與尿道腺的開口', 'The lumen widens here, lined by stratified squamous epithelium, with small mucosal pits and openings of urethral glands in its roof'),
    毗鄰: e('被龜頭的海綿組織包圍，遠端以尿道外口與外界相通', 'Surrounded by the erectile tissue of the glans and opening to the exterior at the external urethral orifice'),
    血液供應: e('陰莖背動脈與尿道動脈（內陰動脈的分支）', 'The dorsal artery of the penis and the urethral artery, branches of the internal pudendal artery'),
    神經支配: e('陰莖背神經（陰部神經的分支）', 'The dorsal nerve of the penis, a branch of the pudendal nerve'),
    作用: e('輸送尿液與精液到外口', 'Carries urine and semen to the opening'),
  },
  'urethral crest': {
    位置: e('男性前列腺部尿道後壁正中的縱行黏膜隆起，由膀胱頸向下延伸到膜部尿道的上端', 'A longitudinal ridge of mucosa in the midline of the back wall of the prostatic urethra, running down from the bladder neck to the top of the membranous urethra'),
    組成: e('由黏膜與其下的結締組織及肌纖維隆起而成；中段隆起最高的地方是精阜，兩側的凹溝是前列腺竇', 'Raised by mucosa with underlying connective tissue and muscle fibres; its highest point in the middle is the seminal colliculus, and the grooves on either side are the prostatic sinuses'),
    毗鄰: e('兩側的前列腺竇有前列腺導管開口，嵴位於前列腺後葉的前方', 'The prostatic ducts open into the sinuses on either side, and the crest lies in front of the posterior part of the prostate'),
    作用: e('使尿道管腔呈新月形；是經尿道內視鏡檢查與前列腺手術時辨認位置的標誌', 'Gives the lumen a crescent shape and serves as a landmark during urethroscopy and prostate surgery'),
  },
  'seminal colliculus': {
    位置: e('男性前列腺部尿道後壁的圓形隆起，位於尿道嵴的中段，大約在前列腺部尿道的中點', 'A rounded elevation on the back wall of the prostatic urethra, at the middle of the urethral crest, about the midpoint of the prostatic urethra'),
    組成: e('頂端中央有前列腺小囊的開口，兩側各有一個射精管開口', 'The opening of the prostatic utricle lies at its centre, with an opening of an ejaculatory duct on each side'),
    毗鄰: e('後方與兩側為中央區與外圍區；兩側的前列腺竇有前列腺導管開口', 'The central and peripheral zones lie behind and to the sides; the prostatic ducts open into the sinuses on either side'),
    作用: e('射精時精子與精囊液由射精管在此進入尿道；是前列腺部尿道內視鏡檢查的重要標誌', 'Sperm and seminal fluid enter the urethra here from the ejaculatory ducts during ejaculation; it is an important landmark at urethroscopy'),
  },
  'prostatic utricle': {
    位置: e('位於精阜中央、向上深入前列腺內的小盲囊，開口於前列腺部尿道的後壁', 'A small blind pouch opening at the centre of the seminal colliculus on the back wall of the prostatic urethra and extending up into the prostate'),
    組成: e('長度只有數毫米的黏膜囊袋，兩側是射精管的開口；是胚胎時期副中腎管末端的殘跡，相當於女性的子宮與陰道上部', 'A mucosal sac only a few millimetres long with the ejaculatory ducts opening on either side; a remnant of the lower ends of the paramesonephric ducts, corresponding to the uterus and upper vagina in women'),
    毗鄰: e('位於前列腺中央、尿道後方，前方為前列腺部尿道，兩側是射精管，周圍為中央區組織', 'In the middle of the prostate behind the urethra, with the prostatic urethra in front, the ejaculatory ducts on either side, and central zone tissue around it'),
    作用: e('沒有明確的生理功能；囊腫或感染時可造成不適，並可能影響射精管通暢', 'No definite physiological function; a cyst or infection can cause symptoms and may obstruct the ejaculatory ducts'),
  },
  'peripheral zone of prostate': {
    位置: e('前列腺位於後方與兩側的區域，包繞中央區與尿道的後外側，直腸指診時可由直腸前壁摸到', 'The part of the prostate at the back and sides, wrapping behind and around the central zone and urethra, and reachable through the anterior rectal wall on digital rectal examination'),
    組成: e('腺體組織，約占腺體的七成，導管開口於精阜兩側的前列腺竇', 'Glandular tissue making up roughly seven tenths of the gland, with ducts opening into the prostatic sinuses beside the seminal colliculus'),
    毗鄰: e('後方隔著直腸膀胱筋膜緊貼直腸前壁；前方與內側鄰中央區與過渡區', 'Behind it the rectovesical fascia separates it from the front wall of the rectum; in front and medially lie the central and transition zones'),
    血液供應: e('整個前列腺的血液供應：膀胱下動脈、直腸中動脈與內陰動脈的分支', 'Blood supply of the whole prostate: branches of the inferior vesical, middle rectal and internal pudendal arteries'),
    神經支配: e('整個前列腺的神經：下腹下神經叢發出的前列腺神經叢', 'Nerve supply of the whole prostate: the prostatic plexus from the inferior hypogastric plexus'),
    作用: e('分泌前列腺液；是前列腺癌最常發生的區域', 'Secretes prostatic fluid; it is the region where prostate cancer most often arises'),
  },
  'central zone of prostate': {
    位置: e('位於前列腺底部、呈楔形，包圍兩條射精管通過前列腺的部分，在外圍區的前方與過渡區的後上方', 'A wedge of tissue in the base of the prostate surrounding the ejaculatory ducts as they pass through the gland, in front of the peripheral zone and behind and above the transition zone'),
    組成: e('腺體組織，約占腺體的四分之一；射精管穿過其中並開口於精阜', 'Glandular tissue making up about a quarter of the gland, traversed by the ejaculatory ducts that open at the seminal colliculus'),
    毗鄰: e('上方鄰膀胱底與精囊；後方與外側被外圍區包繞；前方是過渡區', 'The base of the bladder and the seminal vesicles lie above it, the peripheral zone surrounds it behind and to the sides, and the transition zone lies in front'),
    血液供應: e('整個前列腺的血液供應：膀胱下動脈、直腸中動脈與內陰動脈的分支', 'Blood supply of the whole prostate: branches of the inferior vesical, middle rectal and internal pudendal arteries'),
    神經支配: e('整個前列腺的神經：下腹下神經叢發出的前列腺神經叢', 'Nerve supply of the whole prostate: the prostatic plexus from the inferior hypogastric plexus'),
    作用: e('分泌前列腺液並與射精管的排出有關；這個區域發生癌的機會比外圍區低', 'Secretes prostatic fluid and is related to the discharge of the ejaculatory ducts; cancer arises here less often than in the peripheral zone'),
  },
  'transition zone of prostate': {
    位置: e('位於前列腺中央、環繞尿道在精阜以上的一段（前列腺近端部），兩側各一葉', 'The central part of the prostate surrounding the urethra above the seminal colliculus, with one lobe on each side'),
    組成: e('腺體組織，在年輕成人只占很小一部分（約百分之五）；隨年齡增生而明顯增大', 'Glandular tissue forming only a small proportion in young adults (about five per cent) that enlarges markedly with age'),
    毗鄰: e('位於尿道兩側，後方為中央區與外圍區，前方為纖維肌肉基質', 'Lies on either side of the urethra, with the central and peripheral zones behind and the fibromuscular stroma in front'),
    血液供應: e('整個前列腺的血液供應：膀胱下動脈、直腸中動脈與內陰動脈的分支', 'Blood supply of the whole prostate: branches of the inferior vesical, middle rectal and internal pudendal arteries'),
    神經支配: e('整個前列腺的神經：下腹下神經叢發出的前列腺神經叢', 'Nerve supply of the whole prostate: the prostatic plexus from the inferior hypogastric plexus'),
    作用: e('是良性前列腺增生最常發生的區域，增大後壓迫前列腺部尿道而造成排尿困難；也可發生癌，但比外圍區少', 'The usual site of benign prostatic hyperplasia, whose enlargement compresses the prostatic urethra and makes urination difficult; cancer can also arise here but less often than in the peripheral zone'),
  },
});
CARD_EXTRAS['left ureteric orifice'] = CARD_EXTRAS['ureteric orifice'];
CARD_EXTRAS['right ureteric orifice'] = CARD_EXTRAS['ureteric orifice'];
// ===== PA1 end =====

// ===== PB1 begin: anorectal lines and flexures, rectal ampulla and folds, mesorectum, parts of the external anal sphincter (card batch PB1). Standard anatomy only; a field we are not sure of stays out. =====
Object.assign(CARD_EXTRAS, {
  'anorectal line': {
    位置: e('直腸與肛管的交界，約在直腸穿過骨盆底、被恥骨直腸肌環繞處；從肛管內面看，是肛柱上端連成的環形界線', 'The junction of the rectum and the anal canal, roughly where the gut passes through the pelvic floor and is looped by puborectalis; seen from inside the canal it is the ring joining the upper ends of the anal columns'),
    組成: e('黏膜上由直腸的平滑黏膜轉為肛柱的縱行皺襞；管壁外，肛門內括約肌的上緣、肛門外括約肌深部與恥骨直腸肌在此匯合，構成肛直腸環', 'In the mucosa it is the change from the smooth rectal lining to the longitudinal anal columns; outside the wall the upper edge of the internal anal sphincter, the deep part of the external sphincter and puborectalis meet here to form the anorectal ring'),
    毗鄰: e('後方與下方是肛尾韌帶與坐骨肛門窩，前方在男性隔著直腸膀胱筋膜鄰近前列腺，在女性鄰近陰道下段；向下約 3–4 公分的肛管終於肛門', 'Behind and below lie the anococcygeal ligament and the ischioanal fossa; in front, the rectovesical fascia separates it from the prostate in men and the lower vagina lies near in women; the anal canal runs down from here to the anus'),
    作用: e('是直腸與肛管功能上的分界，肛直腸環是自制的重要肌環；手術切除直腸時，此線與括約肌的關係決定能否保留肛門', 'Marks the functional boundary between rectum and anal canal; the anorectal ring is an important muscular ring for continence, and its relation to this line decides whether the sphincter can be preserved in rectal surgery'),
  },
  'pectinate line': {
    位置: e('肛管內面的環形界線，由各肛瓣的下緣連成，位於肛管中段，約距肛緣 2 公分', 'The circular line on the inner surface of the anal canal formed by the lower margins of the anal valves, lying at about the middle of the canal, roughly 2 cm from the anal verge'),
    組成: e('線以上黏膜為柱狀上皮，有肛柱與肛竇；線以下為複層鱗狀上皮，覆於肛梳。此線相當於胚胎時內胚層與外胚層構成肛管的交接處', 'Above it the mucosa is columnar with anal columns and sinuses; below it the lining is stratified squamous covering the pecten. The line corresponds to where the endodermal and ectodermal parts of the canal meet in development'),
    毗鄰: e('上接肛柱與肛竇，下接肛梳；其深面是肛門內括約肌，並與肛門外括約肌各部相鄰', 'Anal columns and sinuses lie above and the pecten below; the internal anal sphincter lies deep to it, close to the parts of the external anal sphincter'),
    作用: e('是肛管血管、淋巴與神經分布的分界：線以上由上直腸動脈供應，靜脈回流入門靜脈，淋巴入髂內淋巴結，屬自主神經，對痛不敏感；線以下由下直腸動脈供應，靜脈回流入腔靜脈，淋巴入腹股溝淺淋巴結，由下直腸神經支配，對痛敏感。內痔與外痔、肛門癌類型也依此線區分', 'Separates the vascular, lymphatic and nerve territories of the canal: above it the superior rectal artery supplies, veins drain to the portal system, lymph goes to the internal iliac nodes and the nerves are autonomic and insensitive to pain; below it the inferior rectal artery supplies, veins drain to the caval system, lymph goes to the superficial inguinal nodes and the inferior rectal nerve supplies a pain-sensitive lining. It also separates internal from external haemorrhoids and the types of anal cancer'),
  },
  'anal pecten': {
    位置: e('肛管下段、齒狀線與肛門皮膚線之間的一圈光滑帶狀區', 'The smooth ring-shaped zone of the lower anal canal between the pectinate line and the anocutaneous line'),
    組成: e('覆以無角質的複層鱗狀上皮，沒有毛髮與皮脂腺；上緣連接肛瓣，下緣與皮膚相續', 'Lined by non-keratinised stratified squamous epithelium without hair or sebaceous glands; its upper edge joins the anal valves and its lower edge is continuous with the skin'),
    毗鄰: e('深面是肛門內括約肌的下部與肛門外括約肌的皮下部、淺部；外側是坐骨肛門窩', 'Deep to it lie the lower part of the internal anal sphincter and the subcutaneous and superficial parts of the external anal sphincter; laterally lies the ischioanal fossa'),
    血液供應: e('下直腸動脈（內陰動脈的分支）；靜脈經下直腸靜脈回流至腔靜脈系統，淋巴入腹股溝淺淋巴結', 'The inferior rectal artery, a branch of the internal pudendal artery; veins drain by the inferior rectal veins to the caval system and lymph goes to the superficial inguinal nodes'),
    神經支配: e('下直腸神經（陰部神經的分支），對痛、溫、觸都敏感', 'The inferior rectal nerve, a branch of the pudendal nerve; it is sensitive to pain, temperature and touch'),
    作用: e('構成肛管下段平滑而耐磨的內襯；肛裂多發生於此區，因感覺敏感而疼痛明顯', 'Forms the smooth, hard-wearing lining of the lower canal; anal fissures usually occur here and are painful because of its rich sensation'),
  },
  'anocutaneous line': {
    位置: e('肛管下端內襯與肛門周圍皮膚的交界線，位於肛管最下緣，在括約肌間溝（白線）稍下方', 'The line at the lower end of the anal canal where its lining meets the perianal skin, just below the intersphincteric groove (the white line)'),
    組成: e('由無角質的鱗狀上皮轉為有角質、具毛髮與汗腺的皮膚；肛門內括約肌的下緣略高於此線', 'The non-keratinised squamous lining changes to keratinised skin with hair and sweat glands; the lower border of the internal anal sphincter lies slightly above this line'),
    毗鄰: e('上方是肛梳，下方為肛門周圍皮膚；其深面是肛門外括約肌皮下部', 'The pecten lies above and the perianal skin below; the subcutaneous part of the external anal sphincter lies deep to it'),
    作用: e('是肛管與皮膚的分界，可由視診與觸診辨認；肛管上皮癌的部位與淋巴引流以此線劃分', 'Marks the boundary between canal and skin, recognisable on inspection and palpation; it helps decide the site and lymphatic spread of anal cancers'),
  },
  'perineal (anorectal) flexure': {
    位置: e('直腸末段與肛管之間向前凸的彎曲，位於直腸穿過骨盆底處，在肛直腸交界附近', 'The forward-convex bend between the lower rectum and the anal canal, lying where the gut passes through the pelvic floor near the anorectal junction'),
    組成: e('由恥骨直腸肌的肌帶從後方向前牽拉肛直腸交界而成，使直腸向下前走、肛管轉向下後方；平時形成近似直角的肛直腸角', 'Produced by the sling of puborectalis pulling the anorectal junction forward, so that the rectum runs down and forward while the canal turns down and backward, giving the roughly right-angled anorectal angle at rest'),
    毗鄰: e('前方在男性是前列腺與會陰體，在女性是陰道下段與會陰體；後方是肛尾韌帶', 'In front lie the prostate and perineal body in men, or the lower vagina and perineal body in women; behind lies the anococcygeal ligament'),
    作用: e('是維持排便自制的重要機制，與括約肌共同發揮作用；排便時恥骨直腸肌鬆弛，此角變大、肛管拉直，使糞便排出', 'An important mechanism of faecal continence together with the sphincters; at defecation puborectalis relaxes, the angle opens and the canal straightens so that stool can pass'),
  },
  'rectal ampulla': {
    位置: e('直腸下段膨大的部分，位於直腸穿過骨盆底、移行為肛管之前，大部分在腹膜反折以下', 'The widened lower part of the rectum above the anorectal junction, lying mostly below the peritoneal reflection'),
    組成: e('管腔寬大、管壁可擴張；內面有橫向的直腸橫褶，壁內有直腸內靜脈叢；外周包有直腸繫膜與直腸固有筋膜', 'A wide, distensible lumen with transverse rectal folds on its inner surface and the internal rectal venous plexus in its wall; surrounded by the mesorectum and its fascia'),
    毗鄰: e('前方在男性隔著直腸膀胱筋膜鄰近膀胱底、精囊、輸精管壺腹與前列腺，在女性鄰近陰道後壁與子宮頸；後方是薦骨與尾骨前面；兩側是肛提肌', 'In front, the rectovesical fascia separates it from the bladder base, seminal vesicles, ampullae of the ductus deferens and prostate in men; in women the posterior vaginal wall and cervix lie in front. Behind lie the sacrum and coccyx, and at the sides the levator ani'),
    血液供應: e('上、中、下直腸動脈；靜脈經上直腸靜脈入門靜脈系統，並經中、下直腸靜脈入腔靜脈系統', 'Superior, middle and inferior rectal arteries; veins drain by the superior rectal vein to the portal system and by the middle and inferior rectal veins to the caval system'),
    神經支配: e('下腹下神經叢的交感與副交感纖維；骨盆內臟神經的感覺纖維傳導糞便擴張所引起的便意', 'Sympathetic and parasympathetic fibres from the inferior hypogastric plexus; sensory fibres in the pelvic splanchnic nerves carry the urge to defecate caused by distension'),
    作用: e('暫時儲存糞便；糞便進入使其擴張，引起便意；直腸指診可在此觸到前列腺、子宮頸等鄰近構造', 'Holds stool temporarily; distension by stool causes the urge to defecate; on rectal examination the prostate, cervix and other neighbouring structures can be felt through its wall'),
  },
  'sacral flexure of rectum': {
    位置: e('直腸沿薦骨與尾骨前面形成的彎曲，從直腸與乙狀結腸交界起，向下到直腸末段', 'The curve of the rectum along the front of the sacrum and coccyx, running from the rectosigmoid junction down to the lower rectum'),
    組成: e('向前凹，與薦骨前面的凹度一致；直腸沿此曲線先向下後行，再向前行', 'Concave forward, following the hollow of the front of the sacrum; the rectum first runs downward and backward and then forward along it'),
    毗鄰: e('後方是薦骨、尾骨與直腸後方的疏鬆結締組織間隙，內有薦前神經與血管；前方在男性是膀胱與精囊，在女性是子宮與陰道後穹窿', 'Behind lie the sacrum, coccyx and the loose connective tissue space behind the rectum with presacral nerves and vessels; in front are the bladder and seminal vesicles in men, or the uterus and posterior vaginal fornix in women'),
    作用: e('使直腸容納於薦骨前方的凹面內。乙狀結腸鏡與直腸造影檢查時須順著此彎曲進行', 'Fits the rectum into the hollow in front of the sacrum. Sigmoidoscopes and rectal examinations must follow this curve'),
  },
  'inferior transverse rectal fold': {
    位置: e('位於直腸壺腹下部的橫向黏膜皺襞，在三條橫褶中位置最低；高度與位置有個體差異', 'The lowest of the three transverse folds, in the lower part of the rectal ampulla, level and position vary between people'),
    組成: e('由黏膜、黏膜下層與環肌層構成的半月形皺襞，不含縱走肌層；只突入腸腔的一部分周徑', 'A semilunar fold of mucosa, submucosa and circular muscle without the longitudinal layer, projecting across only part of the circumference of the lumen'),
    毗鄰: e('在中橫褶下方，位於腹膜反折以下的腹膜外直腸內；其外面是直腸繫膜與直腸固有筋膜', 'Below the middle fold, within the extraperitoneal rectum below the peritoneal reflection; outside it lie the mesorectum and its fascia'),
    作用: e('與其他橫褶一同分段支撐糞便，避免糞便直接壓向肛管；直腸鏡檢查時是辨認深度的標誌', 'With the other folds it supports the faecal mass in stages and keeps its full weight from pressing on the anal canal; a depth landmark on proctoscopy'),
  },
  'middle transverse rectal fold': {
    位置: e('直腸壺腹上部的橫向黏膜皺襞，三條橫褶中最大、最恆定，位於右側前壁，約與直腸膀胱陷凹（女性為子宮直腸陷凹）底部的腹膜反折同高', 'The largest and most constant of the three transverse folds, in the upper part of the ampulla on the right anterior wall, at about the level of the peritoneal reflection at the floor of the rectovesical (in women rectouterine) pouch'),
    組成: e('由黏膜、黏膜下層與環肌層構成的半月形皺襞，肌層較其他兩褶厚', 'A semilunar fold of mucosa, submucosa and circular muscle, with a thicker muscle layer than the other two'),
    毗鄰: e('前方腹膜外鄰近膀胱底與精囊（女性鄰近陰道後壁）；腹膜反折的位置可作為標誌；其外面是直腸繫膜', 'In front, outside the peritoneum, it is close to the bladder base and seminal vesicles (the posterior vaginal wall in women); the peritoneal reflection is a guide to its level; the mesorectum lies outside it'),
    作用: e('分段支撐糞便；因為與腹膜反折同高，可作為直腸鏡檢查與直腸癌手術判斷腹膜內外的參考', 'Supports the faecal mass in stages; being level with the peritoneal reflection it is a reference for judging intraperitoneal versus extraperitoneal rectum at proctoscopy and rectal cancer surgery'),
  },
  'superior transverse rectal fold': {
    位置: e('位於直腸上段的橫向黏膜皺襞，在三條橫褶中位置最高，靠近直腸與乙狀結腸交界處；高度與位置有個體差異', 'The highest of the three transverse folds, in the upper rectum near the rectosigmoid junction, level and position vary between people'),
    組成: e('由黏膜、黏膜下層與環肌層構成的半月形皺襞；直腸上段仍有腹膜覆蓋前壁與兩側', 'A semilunar fold of mucosa, submucosa and circular muscle; at this level peritoneum still covers the front and sides of the rectum'),
    毗鄰: e('位於直腸薦曲的上段，外面有腹膜覆蓋；其下方是中橫褶', 'Lies in the upper part of the sacral flexure and has peritoneum on its outer surface; the middle fold lies below it'),
    作用: e('與其他橫褶一同分段支撐糞便；乙狀結腸鏡檢查時須越過此褶才能進入乙狀結腸', 'Supports the faecal mass in stages with the other folds; a sigmoidoscope must pass it to enter the sigmoid colon'),
  },
  'rectal valves': {
    位置: e('直腸內面三條橫向的半月形黏膜皺襞（上、中、下橫褶）的總稱，位於直腸上段至壺腹下部，在管腔內交錯排列於左右兩側', 'The collective name for the three transverse semilunar folds (superior, middle and inferior) on the inside of the rectum, from the upper rectum to the lower ampulla, alternating between the two sides of the lumen'),
    組成: e('每條由黏膜、黏膜下層與環肌層構成，不含縱走肌層；與直腸壁外側向內凹入的側彎相對應', 'Each is made of mucosa, submucosa and circular muscle, without the longitudinal layer, and corresponds to an inward indentation of the rectal wall at a side curve'),
    毗鄰: e('三條橫褶由上向下依序為上橫褶、中橫褶與下橫褶；其外面是直腸繫膜與直腸固有筋膜；下方緊接肛柱與肛管', 'Taken from above downward they are the superior, middle and inferior folds; outside them lie the mesorectum and its fascia, and below them the anal columns and the anal canal'),
    作用: e('使糞便分段停留，並支撐其重量，避免直接壓向肛管；直腸鏡與大腸鏡檢查時是辨認層面的標誌，也需小心通過以免穿孔', 'Hold the faeces in stages and bear their weight so they do not press directly on the anal canal; they are landmarks on endoscopy and must be passed carefully to avoid perforation'),
  },
  'mesorectum': {
    位置: e('包繞腹膜外直腸後方與兩側的脂肪與結締組織層，從直腸與乙狀結腸交界向下，漸薄，終於骨盆底的提肛肌附近', 'The envelope of fat and connective tissue around the back and sides of the extraperitoneal rectum, running from the rectosigmoid junction down and thinning out near the levator ani on the pelvic floor'),
    組成: e('主要為脂肪，內有上直腸動脈與靜脈的分支、直腸旁淋巴結、淋巴管與自主神經纖維；外包骨盆臟層筋膜形成的直腸固有筋膜', 'Mostly fat containing branches of the superior rectal vessels, pararectal lymph nodes, lymphatics and autonomic nerve fibres, wrapped by the visceral pelvic fascia as the fascia propria of the rectum'),
    毗鄰: e('後方隔著骨盆壁層筋膜（薦前筋膜）與薦骨、尾骨，兩者之間為疏鬆的間隙，內有薦前靜脈叢；前方在男性隔直腸膀胱筋膜鄰近精囊與前列腺，在女性鄰近陰道後壁', 'Behind it the parietal pelvic (presacral) fascia lies on the sacrum and coccyx, with a loose plane between them containing the presacral venous plexus; in front the rectovesical fascia separates it from the seminal vesicles and prostate in men, and the posterior vaginal wall lies close in women'),
    臨床意義: e('直腸癌的局部擴散與淋巴轉移多局限在此筋膜內，因此全直腸繫膜切除沿直腸固有筋膜與壁層筋膜之間的疏鬆層面剝離，完整切除直腸連同繫膜；此層面也容許保留位於其外的下腹神經，減少排尿與性功能損傷', 'Local spread and lymphatic metastasis of rectal cancer tend to stay within this fascia, so total mesorectal excision dissects in the loose plane between the fascia propria and the parietal fascia and removes the rectum with its mesorectum intact; the same plane lets the hypogastric nerves outside it be preserved, limiting urinary and sexual injury'),
  },
  'subcutaneous part of external anal sphincter': {
    起點: e('環繞肛管最下端的皮下，由環形肌束組成，沒有骨性附著；前後有部分纖維附於會陰體與肛尾韌帶', 'Circular fibres around the lowest end of the anal canal just under the skin, with no bony attachment; some fibres blend in front with the perineal body and behind with the anococcygeal ligament'),
    止點: e('環形肌束在肛管下端周圍自行閉合，部分纖維止於肛門周圍皮膚', 'The fibres close in a ring around the lower end of the canal, and some end in the perianal skin'),
    作用: e('環繞肛管下端，收縮時關閉肛門，是隨意控制排便的最下方一層', 'Surrounds the lower end of the canal and closes the anus when it contracts, the lowest layer for voluntary control of defecation'),
    神經支配: e('下直腸神經與第四薦神經的會陰支', 'The inferior rectal nerve and the perineal branch of the fourth sacral nerve'),
    血液供應: e('下直腸動脈（內陰動脈的分支）', 'The inferior rectal artery, a branch of the internal pudendal artery'),
  },
  'superficial part of external anal sphincter': {
    起點: e('尾骨尖，經肛尾韌帶附著；是外括約肌中唯一有骨性附著的部分', 'The tip of the coccyx, through the anococcygeal ligament; it is the only part of the external sphincter attached to bone'),
    止點: e('肌束呈橢圓形環繞肛管，向前止於會陰體，與會陰淺橫肌、球海綿體肌等的肌束相接', 'Its fibres form an oval around the canal and end in front in the perineal body, where they meet fibres of the superficial transverse perineal and bulbospongiosus muscles'),
    作用: e('收縮時把肛管向後牽拉，關閉肛門，維持排便自制', 'Pulls the canal backward and closes the anus to maintain continence'),
    神經支配: e('下直腸神經與第四薦神經的會陰支', 'The inferior rectal nerve and the perineal branch of the fourth sacral nerve'),
    血液供應: e('下直腸動脈（內陰動脈的分支）', 'The inferior rectal artery, a branch of the internal pudendal artery'),
  },
  'deep part of external anal sphincter': {
    起點: e('環繞肛管上部，環形肌束，沒有骨性附著；後方的纖維與肛尾韌帶相連，肌束與恥骨直腸肌混合', 'Circular fibres around the upper part of the anal canal without bony attachment; its fibres blend behind with the anococcygeal ligament and mix with puborectalis'),
    止點: e('肌束在肛管上部周圍閉合成環，前方部分纖維與會陰體及會陰橫肌相交織', 'The fibres close in a ring around the upper canal, and some in front intermingle with the perineal body and transverse perineal muscles'),
    作用: e('環繞肛管上部並與恥骨直腸肌共同構成肛直腸環，維持糞便自制；排便時放鬆', 'Encircles the upper canal and with puborectalis forms the anorectal ring that keeps continence, and relaxes at defecation'),
    神經支配: e('下直腸神經與第四薦神經的會陰支；恥骨直腸肌部分另由提肛肌神經分支支配', 'The inferior rectal nerve and the perineal branch of the fourth sacral nerve; the adjoining puborectalis part also receives branches of the nerve to levator ani'),
    血液供應: e('下直腸動脈（內陰動脈的分支）', 'The inferior rectal artery, a branch of the internal pudendal artery'),
  },
});
// ===== PB1 end =====

// ===== PC1 begin: pelvic and vertebral venous plexuses (card batch PC1). Standard anatomy only; a field we are not sure of stays out. =====
Object.assign(CARD_EXTRAS, {
  'vesical venous plexus': {
    來源: e('膀胱壁（尤其膀胱底與側面）的小靜脈在膀胱周圍互相吻合成網；男性與前列腺靜脈叢、陰部靜脈叢相通，女性與子宮、陰道的靜脈叢相通', 'Small veins of the bladder wall, especially at the base and sides, anastomose around the bladder; in the male the network communicates with the prostatic and pudendal venous plexuses, and in the female with the uterine and vaginal venous plexuses'),
    走向: e('沿膀胱下外側向後上，匯成數條膀胱靜脈，向後沿骨盆側壁注入內髂靜脈；男性與前列腺靜脈叢連續', 'Passes backward and upward along the inferolateral bladder to form several vesical veins, which run along the pelvic side wall to the internal iliac vein; in the male it is continuous with the prostatic venous plexus'),
    主要分支: e('膀胱靜脈；男性另有來自前列腺靜脈叢與精囊的屬支，並經陰莖深背靜脈與前列腺靜脈叢連通', 'The vesical veins; in the male also tributaries from the prostatic venous plexus and seminal vesicles, connected through the deep dorsal vein of the penis to the prostatic plexus'),
    引流範圍: e('膀胱、男性的前列腺與精囊周圍（女性為尿道與陰道前壁附近）；因與椎靜脈叢相通，骨盆腫瘤可經此轉移到脊柱', 'The bladder, together with the prostate and seminal vesicles in the male (and the region of the urethra and anterior vaginal wall in the female); because it communicates with the vertebral plexuses, pelvic tumors can spread to the spine by this route'),
  },
  'sacral venous plexus': {
    來源: e('位於薦骨前面的靜脈網，由外側薦靜脈與正中薦靜脈的屬支互相吻合而成', 'A venous network on the front of the sacrum formed by the anastomosis of the lateral sacral veins and tributaries of the median sacral vein'),
    走向: e('在薦骨前方、梨狀肌與薦神經前支的表面形成網狀，經薦前孔與椎管內的靜脈叢相通，向外匯入內髂靜脈；部分血液經正中薦靜脈入左總髂靜脈', 'Forms a network on the front of the sacrum over piriformis and the anterior rami of the sacral nerves, communicates through the anterior sacral foramina with the venous plexuses in the vertebral canal, and drains laterally into the internal iliac vein; some blood also drains by the median sacral vein to the left common iliac vein'),
    主要分支: e('外側薦靜脈與正中薦靜脈的屬支', 'The lateral sacral veins and tributaries of the median sacral vein'),
    引流範圍: e('薦骨與薦神經根周圍組織；是椎靜脈叢與內髂靜脈系統之間的連通路徑', 'The sacrum and the tissues around the sacral nerve roots; it forms a communication between the vertebral plexuses and the internal iliac venous system'),
  },
  'rectal venous plexus': {
    來源: e('直腸與肛管壁內的靜脈網，分為黏膜下的內叢與肌層外的外叢，兩者以穿過肌層的小靜脈相通', 'The venous network of the rectal and anal wall, divided into an internal plexus beneath the mucosa and an external plexus outside the muscle coat, joined by small veins that pierce the muscle'),
    走向: e('上部經上直腸靜脈入下腸繫膜靜脈，再入門靜脈系統；中部經中直腸靜脈入內髂靜脈；下部經下直腸靜脈入內陰靜脈，再入內髂靜脈', 'The upper part drains through the superior rectal vein to the inferior mesenteric vein and so to the portal system; the middle part through the middle rectal veins to the internal iliac vein; the lower part through the inferior rectal veins to the internal pudendal vein and then the internal iliac vein'),
    主要分支: e('上直腸靜脈、中直腸靜脈與下直腸靜脈', 'The superior, middle and inferior rectal veins'),
    引流範圍: e('直腸與肛管；此處是門靜脈系統與腔靜脈系統的吻合處，門脈高壓時可擴張成直腸靜脈曲張', 'The rectum and anal canal; this is a site of anastomosis between the portal and caval systems, and in portal hypertension the veins may dilate as rectal varices'),
  },
  'internal rectal venous plexus': {
    來源: e('位於直腸與肛管黏膜下層的靜脈網，在肛管上部的肛柱處特別明顯，形成內痔叢', 'The venous network in the submucosa of the rectum and anal canal, most prominent in the anal columns of the upper canal, where it forms the internal hemorrhoidal plexus'),
    走向: e('向上主要匯入上直腸靜脈；向外穿過肌層與外叢相通，下部與經中直腸靜脈、下直腸靜脈引流的小靜脈相連', 'Drains upward mainly into the superior rectal vein; it communicates through the muscle coat with the external plexus, and its lower part connects with veins draining through the middle and inferior rectal veins'),
    主要分支: e('上直腸靜脈的屬支與穿過肌層的交通支', 'Tributaries of the superior rectal vein and communicating veins through the muscle coat'),
    引流範圍: e('直腸與肛管的黏膜與黏膜下層；齒狀線以上的內叢血管團擴張與下垂形成內痔', 'The mucosa and submucosa of the rectum and anal canal; internal hemorrhoids arise from enlargement and prolapse of the vascular cushions of this plexus'),
  },
  'external rectal venous plexus': {
    來源: e('位於直腸與肛管肌層外的靜脈網，沿直腸外壁與肛門括約肌周圍分布', 'The venous network outside the muscle coat of the rectum and anal canal, lying on the outer wall and around the anal sphincters'),
    走向: e('上部接上直腸靜脈，中部經中直腸靜脈入內髂靜脈，下部經下直腸靜脈入內陰靜脈；並藉穿肌層的小靜脈與內叢相通', 'The upper part joins the superior rectal vein, the middle part drains through the middle rectal veins to the internal iliac vein, and the lower part through the inferior rectal veins to the internal pudendal vein; it communicates with the internal plexus through veins piercing the muscle'),
    主要分支: e('上、中、下直腸靜脈的屬支', 'Tributaries of the superior, middle and inferior rectal veins'),
    引流範圍: e('直腸肌層與肛管周圍的肛門括約肌；齒狀線以下的外叢擴張可形成外痔', 'The muscle coat of the rectum and the anal sphincters around the canal; dilatation of the external plexus below the pectinate (dentate) line forms external hemorrhoids'),
  },
  'uterine venous plexus': {
    來源: e('位於子宮兩側、子宮頸與陰道上部旁的靜脈網，在闊韌帶基部的疏鬆結締組織內', 'A venous network on both sides of the uterus beside the cervix and upper vagina, in the loose connective tissue at the base of the broad ligament'),
    走向: e('向外沿骨盆側壁匯成子宮靜脈，注入內髂靜脈；向下與陰道靜脈叢、向上與卵巢靜脈叢相通', 'Drains laterally along the pelvic side wall as the uterine veins into the internal iliac vein; it communicates below with the vaginal venous plexus and above with the ovarian venous plexus'),
    主要分支: e('子宮靜脈；並有來自子宮體與輸卵管的屬支', 'The uterine veins, with tributaries from the body of the uterus and the uterine tube'),
    引流範圍: e('子宮與輸卵管內側部；懷孕時明顯擴大', 'The uterus and medial part of the uterine tube; the plexus enlarges markedly in pregnancy'),
  },
  'vaginal venous plexus': {
    來源: e('包繞陰道兩側壁的靜脈網，由陰道壁內的小靜脈匯成', 'A venous network surrounding the sides of the vagina, formed by small veins of the vaginal wall'),
    走向: e('向上與子宮靜脈叢相通，向後外沿骨盆側壁匯成陰道靜脈，注入內髂靜脈；也與膀胱靜脈叢、直腸靜脈叢相通', 'Communicates above with the uterine venous plexus and drains backward and laterally along the pelvic side wall as the vaginal veins into the internal iliac vein; it also communicates with the vesical and rectal venous plexuses'),
    主要分支: e('陰道靜脈', 'The vaginal veins'),
    引流範圍: e('陰道', 'The vagina'),
  },
  'ovarian venous plexus': {
    來源: e('位於卵巢門與卵巢懸韌帶內的靜脈網，與蔓狀靜脈叢相對應，在輸卵管與卵巢周圍吻合', 'A venous network at the ovarian hilum and within the suspensory ligament of the ovary, corresponding to the pampiniform plexus of the male, anastomosing around the ovary and uterine tube'),
    走向: e('向上匯成卵巢靜脈，經卵巢懸韌帶越過骨盆緣；右側注入下腔靜脈，左側注入左腎靜脈；向內與子宮靜脈叢相通', 'Gathers into the ovarian vein, which passes through the suspensory ligament over the pelvic brim; the right vein enters the inferior vena cava and the left enters the left renal vein; medially the plexus communicates with the uterine venous plexus'),
    主要分支: e('卵巢靜脈', 'The ovarian vein'),
    引流範圍: e('卵巢、輸卵管與子宮上部', 'The ovary, uterine tube and upper part of the uterus'),
  },
  'internal vertebral venous plexus': {
    來源: e('位於椎管內、硬膜外腔的靜脈網，由前內側與後內側兩組縱向靜脈叢組成，在各椎體水平以橫向交通支相連', 'A venous network in the epidural space of the vertebral canal, made of anterior and posterior longitudinal plexuses joined by transverse connections at each vertebral level'),
    走向: e('前叢在椎體後面、後縱韌帶兩側縱行，後叢在椎弓內面；向上經枕骨大孔與顱內靜脈竇相通，向下到薦管，並經椎間孔以椎間靜脈與椎外靜脈叢及腰靜脈、肋間後靜脈、薦靜脈相通', 'The anterior plexus runs along the back of the vertebral bodies on each side of the posterior longitudinal ligament, and the posterior plexus lies on the inner surface of the vertebral arches; above it communicates through the foramen magnum with the intracranial venous sinuses, below it reaches the sacral canal, and through the intervertebral foramina it connects by intervertebral veins with the external vertebral plexus and the lumbar, posterior intercostal and sacral veins'),
    主要分支: e('椎間靜脈與來自椎體的靜脈', 'The intervertebral veins and veins draining the vertebral bodies'),
    引流範圍: e('脊髓、脊膜與椎骨；此叢沒有瓣膜，血流方向可隨胸腹腔壓力改變，是骨盆與腹部腫瘤或感染擴散到脊柱與顱內的可能途徑', 'The spinal cord, meninges and vertebrae; the plexus has no valves and its flow can reverse with changes in thoracic and abdominal pressure, so it is a possible route for spread of pelvic and abdominal tumors or infection to the spine and cranium'),
  },
});
// ===== PC1 end =====

// ===== PD1 begin: pelvic peritoneal features: supravesical fossa, paravesical fossa, ureteric fold, pararectal fossa, rectovesical pouch (card batch PD1). Standard anatomy only; a field we are not sure of stays out. =====
Object.assign(CARD_EXTRAS, {
  'supravesical fossa': {
    位置: e('位於膀胱頂上方的腹膜凹陷，在前腹壁內面臍正中襞與臍內側襞之間', 'A peritoneal hollow above the apex of the bladder, on the inner surface of the lower anterior abdominal wall between the median umbilical fold and the medial umbilical fold'),
    邊界: e('內側為臍正中襞（內有臍正中韌帶），外側為臍內側襞（內有臍動脈閉鎖後的纖維索），底部是覆在膀胱頂上的腹膜；膀胱充盈時此窩變淺', 'Medially is the median umbilical fold (containing the median umbilical ligament) and laterally the medial umbilical fold (containing the obliterated umbilical artery); the floor is the peritoneum over the apex of the bladder, and the fossa becomes shallower as the bladder fills'),
    內容物: e('平時是空的凹陷，沒有固定內容物；偶有小腸袢或網膜進入', 'Normally an empty hollow without fixed contents; a loop of small bowel or omentum may occasionally enter it'),
    臨床意義: e('腸袢可鑽入此窩形成膀胱上疝（一種少見的內疝）；它在腹壁內面是辨認臍皺襞與腹股溝區窩的位置標誌', 'A loop of bowel can slip into it as a supravesical hernia, a rare internal hernia; on the inner abdominal wall it is a landmark for the umbilical folds and the neighboring inguinal fossae'),
  },
  'paravesical fossa': {
    位置: e('膀胱兩側的腹膜凹陷，位於膀胱上面與骨盆側壁之間，在臍內側襞的外側', 'A peritoneal hollow on each side of the bladder, between the bladder and the pelvic side wall, lateral to the medial umbilical fold'),
    邊界: e('內側為膀胱上面與臍內側襞，外側與後外側為骨盆側壁的壁層腹膜；後方在男性以薦生殖襞為界，在女性則接近子宮闊韌帶前面', 'Medially are the upper surface of the bladder and the medial umbilical fold, and laterally and posterolaterally the parietal peritoneum of the pelvic side wall; behind, it is limited in men by the sacrogenital fold and in women lies close to the front of the broad ligament of the uterus'),
    內容物: e('平時是空的凹陷；其下方的腹膜外組織內有輸精管（男）與臍動脈，但不在腔內', 'Normally an empty hollow; the ductus deferens (in men) and the umbilical artery run in the extraperitoneal tissue beneath it but not inside the hollow'),
    臨床意義: e('膀胱充盈時此窩被推高變淺，排空時加深；骨盆腔感染或積液可暫時積在此窩', 'It is pushed up and becomes shallower as the bladder fills and deepens when it empties; pelvic infection or fluid can collect here for a time'),
  },
  'ureteric fold': {
    附著: e('骨盆側壁壁層腹膜被輸尿管盆部掀起所成的細長隆起，自骨盆入口附近向前下方延伸，下端接近膀胱後外側角', 'A narrow ridge of parietal peritoneum on the pelvic side wall raised by the pelvic part of the ureter, running forward and downward from near the pelvic brim towards the posterolateral corner of the bladder'),
    毗鄰: e('隆起下方就是輸尿管，並位於內髂動脈及其分支的前方；女性此皺襞構成卵巢窩的後界', 'The ureter lies directly beneath the ridge, in front of the internal iliac artery and its branches; in women the fold forms the posterior boundary of the ovarian fossa'),
    作用: e('只是腹膜的被動隆起，沒有獨立功能；是術中辨認輸尿管走向的標誌，婦科與骨盆腔手術切開此處腹膜前須先確認輸尿管，避免誤傷或結紮', 'A passive peritoneal ridge with no function of its own; it marks the course of the ureter, which must be identified before the peritoneum here is incised in gynecological or pelvic surgery to avoid injury or ligation'),
  },
  'pararectal fossa': {
    位置: e('直腸兩側的腹膜凹陷，位於直腸與骨盆側壁之間，在直腸膀胱陷凹（男）或子宮直腸陷凹（女）的外側', 'A peritoneal hollow on each side of the rectum, between the rectum and the pelvic side wall, lateral to the rectovesical pouch (men) or rectouterine pouch (women)'),
    邊界: e('內側為直腸上部的側面，外側為骨盆側壁的壁層腹膜，前方在男性以薦生殖襞為界，在女性以薦子宮襞為界，後方到薦骨前面；腹膜在直腸下段不再包被直腸，窩也隨之結束', 'Medially is the side of the upper rectum and laterally the parietal peritoneum of the pelvic side wall; in front it is limited by the sacrogenital fold in men and by the sacrouterine fold in women, and behind it reaches the front of the sacrum; the hollow ends where the peritoneum leaves the lower part of the rectum'),
    內容物: e('平時是空的凹陷；小腸袢或乙狀結腸偶爾可進入', 'Normally an empty hollow; loops of small bowel or the sigmoid colon may occasionally enter it'),
    臨床意義: e('直腸旁窩與中央的陷凹相通，骨盆腔積液可沿此窩向兩側擴散；直腸癌手術游離直腸時，要先辨認骨盆腹膜在直腸兩側的反折位置', 'The fossa communicates with the central pouch, so pelvic fluid can spread sideways along it; in rectal surgery the line where the pelvic peritoneum turns back at the sides of the rectum is identified first during mobilization'),
  },
  'rectovesical pouch': {
    位置: e('男性骨盆內腹膜腔最低的凹陷，腹膜自膀胱上面與後面向後翻到直腸前面所成', 'The lowest recess of the male peritoneal cavity in the pelvis, formed where peritoneum passes from the upper and back surface of the bladder onto the front of the rectum'),
    邊界: e('前方為膀胱底的上部及精囊上端，後方為直腸前面；兩側延續為直腸旁窩，下方的腹膜反折線約在前列腺底的上方', 'In front are the upper part of the base of the bladder and the top of the seminal vesicles, and behind is the front of the rectum; at the sides it continues into the pararectal fossae, and the floor, where the peritoneum turns back, lies just above the base of the prostate'),
    內容物: e('平時含少量漿液，可有小腸袢或乙狀結腸進入', 'Normally a little serous fluid, and loops of small bowel or the sigmoid colon may lie in it'),
    臨床意義: e('站姿或坐姿時，腹腔的膿液、血液或積液最先積在此處；可由肛門指診經直腸前壁觸診，也可由直腸前壁穿刺或引流；其下方隔著直腸膀胱筋膜與前列腺和精囊相鄰', 'Pus, blood or fluid from the abdomen collects here first in the upright or sitting position; it can be felt through the front wall of the rectum on rectal examination and can be aspirated or drained by the same route; below it the rectovesical fascia separates it from the prostate and seminal vesicles'),
  },
});
// ===== PD1 end =====

// ===== NV1 begin: abdominal and pelvic autonomic ganglia and plexuses (card batch NV1). Standard anatomy only; a field we are not sure of stays out. =====
Object.assign(CARD_EXTRAS, {
  'superior hypogastric plexus': {
    來源: e('主動脈叢（含中腸繫膜叢）向下延續而成，並接受腰內臟神經（尤其下位的兩條）的交感節前纖維，也含少量副交感與內臟傳入纖維', 'The downward continuation of the aortic plexus (including the intermesenteric plexus), receiving sympathetic preganglionic fibres from the lumbar splanchnic nerves (especially the lower two) and carrying a few parasympathetic and visceral afferent fibres'),
    走向: e('位於第 5 腰椎與薦骨岬前方、主動脈分叉下方，在左右總髂血管之間的腹膜後結締組織中；向下分成左右兩條下腹神經', 'Lies in the retroperitoneal tissue in front of L5 and the sacral promontory, below the aortic bifurcation and between the common iliac vessels; it divides below into the right and left hypogastric nerves'),
    主要分支: e('左右下腹神經，向下進入骨盆加入同側的下腹下神經叢；另有纖維沿總髂動脈與內髂動脈分布', 'The right and left hypogastric nerves, which descend into the pelvis to join the inferior hypogastric plexus of each side; some fibres also follow the common and internal iliac arteries'),
    支配範圍: e('骨盆內臟的交感支配來源，經下腹神經與下腹下神經叢到達膀胱、直腸、生殖器官；也傳送骨盆內臟的痛覺纖維，臨床上可做上腹下神經叢阻斷以緩解骨盆癌痛', 'The main route of sympathetic supply to the pelvic organs, reaching the bladder, rectum and genital organs through the hypogastric nerves and the inferior hypogastric plexus; it also carries pelvic visceral pain fibres, so blocking it can relieve pelvic cancer pain'),
  },
  'inferior hypogastric plexus': {
    來源: e('接受下腹神經的交感纖維、骨盆內臟神經（S2–S4）的副交感節前纖維，以及薦內臟神經的交感纖維', 'Receives sympathetic fibres from the hypogastric nerves, parasympathetic preganglionic fibres from the pelvic splanchnic nerves (S2–S4) and sympathetic fibres from the sacral splanchnic nerves'),
    走向: e('又稱骨盆叢，左右各一，是薄片狀的神經網，位於直腸兩側、骨盆腹膜的深面，向前延伸到膀胱、前列腺或子宮頸與陰道穹窿的側面', 'Also called the pelvic plexus, one on each side as a thin sheet of nerve network lying beside the rectum deep to the pelvic peritoneum, extending forward to the sides of the bladder, prostate, or cervix and vaginal fornix'),
    主要分支: e('依器官分成直腸叢、膀胱叢、前列腺叢（男）、子宮陰道叢（女），以及到陰莖與陰蒂海綿體的海綿體神經；副交感節後神經元位於器官壁內或附近', 'Subdivided by organ into the rectal, vesical, prostatic (male) and uterovaginal (female) plexuses, together with the cavernous nerves to the penis and clitoris; the postganglionic parasympathetic neurons lie in or near the organ walls'),
    支配範圍: e('膀胱、直腸、前列腺、精囊、子宮、陰道與陰莖、陰蒂的海綿體；副交感促進膀胱排空、直腸蠕動與勃起，交感則使括約肌收縮、參與射精並使血管收縮', 'The bladder, rectum, prostate, seminal vesicles, uterus, vagina and the erectile tissue of the penis and clitoris; parasympathetic fibres promote bladder emptying, rectal motility and erection, while sympathetic fibres contract sphincters, take part in ejaculation and constrict vessels'),
  },
  'celiac ganglion': {
    來源: e('大內臟神經與小內臟神經的交感節前纖維（約來自 T5–T11 脊髓節段）在此交換神經元；後迷走神經幹的副交感纖維穿過此處而不交換神經元', 'Receives sympathetic preganglionic fibres from the greater and lesser splanchnic nerves (roughly cord segments T5–T11), which synapse here; parasympathetic fibres of the posterior vagal trunk pass through without synapsing'),
    走向: e('左右各一，屬椎前神經節，位於腹腔幹根部兩側、膈腳的前面，是腹腔叢的主要神經節；右側的位於下腔靜脈後方，左側的靠近左腎上腺內側', 'One on each side, a prevertebral ganglion lying beside the root of the celiac trunk in front of the crura of the diaphragm; it is the chief ganglion of the celiac plexus, the right one lying behind the inferior vena cava and the left near the medial side of the left suprarenal gland'),
    主要分支: e('節後纖維隨腹腔幹及其分支（胃左動脈、肝總動脈、脾動脈）形成血管周圍神經叢，並與主動脈腎神經節、上腸繫膜神經節相連', 'Postganglionic fibres form perivascular plexuses along the celiac trunk and its branches (left gastric, common hepatic and splenic arteries) and connect with the aorticorenal and superior mesenteric ganglia'),
    支配範圍: e('胃、十二指腸上部、肝、膽道、胰、脾與腎上腺的血管與腸壁，主要作用是使血管收縮並抑制蠕動與分泌', 'The vessels and walls of the stomach, upper duodenum, liver, biliary tract, pancreas, spleen and suprarenal glands, mainly constricting vessels and inhibiting motility and secretion'),
  },
  'aorticorenal ganglion': {
    來源: e('最小內臟神經與腰內臟神經上部纖維的交感節前纖維在此交換神經元；有時也接受小內臟神經的纖維', 'Receives sympathetic preganglionic fibres from the least splanchnic nerve and the upper lumbar splanchnic nerves, and sometimes from the lesser splanchnic nerve, which synapse here'),
    走向: e('左右各一，屬椎前神經節，位於腎動脈起點附近的主動脈前外側，常與腹腔神經節相連，也可視為其下部的延伸', 'One on each side, a prevertebral ganglion on the anterolateral aspect of the aorta near the origin of the renal artery, often continuous with the celiac ganglion and regarded as its lower part'),
    主要分支: e('節後纖維隨腎動脈進入腎神經叢，並有纖維加入腎上腺、輸尿管與生殖腺的神經叢', 'Postganglionic fibres enter the renal plexus along the renal artery, and some join the plexuses of the suprarenal gland, ureter and gonad'),
    支配範圍: e('腎的血管與腎盂，以及上段輸尿管；調節腎血流並影響腎素分泌', 'The renal vessels, renal pelvis and upper ureter, regulating renal blood flow and influencing renin release'),
  },
  'celiac plexus': {
    來源: e('由左右腹腔神經節、主動脈腎神經節與大、小內臟神經纖維組成，並含後迷走神經幹的副交感纖維', 'Formed by the right and left celiac ganglia, the aorticorenal ganglia and fibres of the greater and lesser splanchnic nerves, with parasympathetic fibres from the posterior vagal trunk'),
    走向: e('又稱太陽神經叢，是腹部最大的自主神經叢，圍繞腹腔幹與上腸繫膜動脈的根部，位於第 1 腰椎上緣高度、膈腳前面與胰的後方', 'Also called the solar plexus, the largest autonomic plexus of the abdomen, surrounding the roots of the celiac trunk and superior mesenteric artery at about the upper border of L1, in front of the crura of the diaphragm and behind the pancreas'),
    主要分支: e('膈叢、肝叢、脾叢、胃叢、胰叢、腎上腺叢、腎神經叢與上腸繫膜叢，並向下續為主動脈叢', 'The phrenic, hepatic, splenic, gastric, pancreatic, suprarenal and renal plexuses and the superior mesenteric plexus, continuing below as the aortic plexus'),
    支配範圍: e('上腹部大多數內臟：胃、肝、膽道、胰、脾、腎上腺與腎，以及中腸的上段；上腹內臟痛覺纖維經此叢傳入，臨床上可做腹腔叢阻斷以緩解胰癌引起的疼痛', 'Most upper abdominal organs: the stomach, liver, biliary tract, pancreas, spleen, suprarenal glands and kidneys, and the upper midgut; visceral pain fibres from the upper abdomen pass through it, so a celiac plexus block can relieve pain from pancreatic cancer'),
  },
});
// ===== NV1 end =====

// ===== CA2 begin: abdominal grade-C items: colon wall features, sigmoid colon, splenic ligaments, duodenal fossae, small-bowel mucosa, pancreatic islets, splenic hilum, diaphragm crus, central tendon and hiatuses (card batch CA2). Standard anatomy only; a field we are not sure of stays out. =====
Object.assign(CARD_EXTRAS, {
  'taenia coli': {
    位置: e('結腸壁外層縱走肌聚成的三條帶狀縱紋，由闌尾根部起沿結腸全長向下延伸，到乙狀結腸與直腸交界處散開，續成直腸連續的縱走肌層', 'Three ribbon-like bands formed by the gathered outer longitudinal muscle of the colon, running from the base of the appendix along the whole colon and spreading out at the rectosigmoid junction into the continuous longitudinal muscle layer of the rectum'),
    組成: e('分為繫膜帶（附繫膜處）、網膜帶（橫結腸處附大網膜處）與游離帶三條；結腸壁其餘部分的縱走肌很薄，因此三條帶是縱向肌力的主要來源，且比結腸本身短，使腸壁皺縮成結腸袋', 'Named the mesocolic band (where the mesocolon attaches), the omental band (where the omentum attaches on the transverse colon) and the free band; the rest of the colonic wall has only a thin longitudinal layer, so these bands carry most of the longitudinal muscle, and because they are shorter than the colon itself they gather the wall into haustra'),
    毗鄰: e('三條帶在闌尾根部匯合，是術中尋找闌尾的標誌；脂垂多沿游離帶與網膜帶排列', 'The three bands converge at the base of the appendix, which makes them a guide to finding the appendix at surgery; omental appendices lie mostly along the free and omental bands'),
    作用: e('以縱向收縮縮短結腸，與環肌配合推動內容物，並形成結腸袋；手術時可作為辨認結腸的標誌', 'Shortens the colon by longitudinal contraction, works with the circular muscle to move contents and produces the haustra; they serve as a landmark for recognising the colon at surgery'),
  },
  'haustra': {
    位置: e('結腸（盲腸至乙狀結腸）腸壁向外膨出的連串囊袋，在直腸沒有', 'The row of outpouchings of the colonic wall from the caecum to the sigmoid colon; the rectum has none'),
    組成: e('由結腸帶比腸管短、使腸壁皺縮而成；腸腔內相鄰兩袋之間隔著半月狀皺襞，皺襞由黏膜、黏膜下層與部分環肌構成；袋的位置會隨蠕動而改變', 'Produced because the taeniae are shorter than the colon and gather its wall; inside the lumen adjacent pouches are separated by semilunar folds made of mucosa, submucosa and part of the circular muscle; the pouches shift position with peristalsis'),
    毗鄰: e('外表面可見相鄰兩袋間的橫溝，與腸脂垂、結腸帶一起是在手術與影像上分辨大腸和小腸的特徵', 'The transverse grooves between pouches show on the outer surface and, with the omental appendices and taeniae, distinguish large bowel from small bowel at surgery and on imaging'),
    作用: e('分節收縮，使內容物在袋與袋之間緩慢移動並吸收水分與電解質；鋇劑灌腸時呈袋狀陰影，慢性發炎或腸道失去張力時可消失', 'Allow segmental contraction so that contents move slowly from pouch to pouch while water and electrolytes are absorbed; they give a pouched outline on barium enema and may be lost in chronic inflammation or atony'),
  },
  'omental appendices': {
    位置: e('沿結腸（主要為橫結腸與乙狀結腸）游離帶與網膜帶分布的小型腹膜袋，盲腸、闌尾與直腸沒有', 'Small peritoneal pouches distributed along the free and omental bands of the colon, mainly the transverse and sigmoid parts; the caecum, appendix and rectum have none'),
    組成: e('腹膜包裹脂肪組織形成的指狀或葉狀小突起，長約數公分，內有細小血管；為漿膜下脂肪的延伸', 'Finger- or leaf-like projections of peritoneum filled with fat, a few centimetres long, with small vessels inside; extensions of the subserosal fat'),
    毗鄰: e('多附在結腸帶旁，長於乙狀結腸處；以細蒂連於腸壁，因此可以扭轉', 'Attached close to the taeniae and longest on the sigmoid colon; their narrow stalks allow them to twist'),
    血液供應: e('來自結腸邊緣動脈的直血管分支', 'Vasa recta from the marginal artery of the colon'),
    作用: e('功能不明確，可能提供脂肪貯存與墊襯；扭轉或梗塞時會造成急性腹痛，須與闌尾炎等區別', 'Function is uncertain, perhaps fat storage and cushioning; twisting or infarction causes acute abdominal pain that must be told apart from appendicitis and similar conditions'),
  },
  'right colic flexure': {
    位置: e('升結腸與橫結腸之間的轉彎處，位於右上腹，貼在肝右葉下面、右腎下部的前方', 'The bend between the ascending and transverse colon in the right upper abdomen, lying under the right lobe of the liver in front of the lower part of the right kidney'),
    組成: e('有完整腸壁的腸管轉彎處，腸壁含黏膜、黏膜下層、肌層與漿膜；轉彎後橫結腸進入有繫膜的腹膜內位，升結腸段多為後腹膜位，只有前面與兩側有腹膜覆蓋', 'A bend of bowel with a complete wall of mucosa, submucosa, muscle and serosa; the ascending colon is retroperitoneal with peritoneum on its front and sides, while the transverse colon beyond the bend is intraperitoneal with a mesentery'),
    毗鄰: e('上方與前方為肝右葉，內側有十二指腸降部與膽囊；後方為右腎；以肝結腸韌帶連於肝，位置比左側的結腸左曲低且靠前', 'Above and in front lie the right lobe of the liver, medially the descending part of the duodenum and the gallbladder, and behind it the right kidney; it is tethered to the liver by the hepatocolic ligament and lies lower and more anterior than the left colic flexure'),
    血液供應: e('右結腸動脈與中結腸動脈的分支（來自上腸繫膜動脈），靜脈回流到上腸繫膜靜脈', 'Branches of the right colic and middle colic arteries (from the superior mesenteric artery), with venous return to the superior mesenteric vein'),
    神經支配: e('經上腸繫膜叢的交感與副交感（迷走神經）纖維', 'Sympathetic and parasympathetic (vagal) fibres through the superior mesenteric plexus'),
    作用: e('是中腸衍生的升結腸與橫結腸的交接處，內容物在此改為向左橫行；手術中右半結腸切除須處理此處與肝結腸韌帶', 'The junction of the ascending and transverse colon, where contents turn to run leftward; right hemicolectomy must deal with this bend and the hepatocolic ligament'),
  },
  'sigmoid colon': {
    位置: e('大腸介於降結腸與直腸之間的 S 形一段，長約 40 公分（個體差異大），起自左髂窩的骨盆入口緣，沿骨盆彎曲，約至第 3 薦椎高度續成直腸', 'The S-shaped part of the large bowel between the descending colon and the rectum, about 40 cm long but variable; it begins at the pelvic brim in the left iliac fossa, loops through the pelvis and becomes the rectum at about the level of S3'),
    組成: e('腸壁構造同其他結腸段；結腸帶在下端逐漸變寬，散開成直腸連續的縱走肌層；以乙狀結腸繫膜懸吊於後腹壁，屬腹膜內位，所以活動度大，也易扭轉', 'The wall has the same layers as the rest of the colon, and the taeniae widen and spread out into the continuous longitudinal muscle of the rectum; it hangs from the posterior abdominal wall by the sigmoid mesocolon, an intraperitoneal segment that is mobile and can twist'),
    毗鄰: e('乙狀結腸繫膜根呈倒 V 形，左輸尿管與左總髂動脈分叉處在繫膜根後方；男性蓋在膀胱上方，女性鄰子宮與膀胱；後方為薦骨，下端續成直腸；常與迴腸袢相鄰', 'The root of the sigmoid mesocolon is an inverted V with the left ureter and the bifurcation of the left common iliac artery behind it; in men it lies over the bladder, in women beside the uterus and bladder, with the sacrum behind and the rectum continuing from its lower end; loops of ileum are often alongside'),
    血液供應: e('乙狀結腸動脈（來自下腸繫膜動脈），直腸乙狀結腸交界處有上直腸動脈的分支；靜脈經下腸繫膜靜脈回流至門靜脈系統', 'Sigmoid arteries from the inferior mesenteric artery, with branches of the superior rectal artery at the rectosigmoid junction; veins drain by the inferior mesenteric vein to the portal system'),
    神經支配: e('交感神經經腰內臟神經與下腸繫膜叢；副交感神經來自骨盆內臟神經（S2–S4）', 'Sympathetic supply through lumbar splanchnic nerves and the inferior mesenteric plexus; parasympathetic supply from the pelvic splanchnic nerves (S2–S4)'),
    作用: e('暫時貯存並使糞便水分被吸收後排向直腸；常見憩室炎與乙狀結腸扭轉的好發部位', 'Stores faeces and finishes absorbing water before passing them to the rectum; a common site of diverticulitis and of volvulus'),
  },
  'gastrosplenic ligament': {
    附著: e('由胃大彎上部與胃底的左緣連到脾門，是大網膜上段向左延伸的腹膜雙層，由胚胎的背側胃繫膜演變而來', 'A double layer of peritoneum running from the upper part of the greater curvature and the fundus to the hilum of the spleen, the leftward upper continuation of the greater omentum and derived from the embryonic dorsal mesogastrium'),
    毗鄰: e('內含短胃動脈、短胃靜脈與胃網膜左血管；後方為小網膜囊，下方連續為胃結腸韌帶，外側與脾腎韌帶共同圍住脾門', 'Contains the short gastric vessels and the left gastro-omental vessels; the lesser sac lies behind it, the gastrocolic ligament continues below it, and with the splenorenal ligament it encloses the splenic hilum'),
    作用: e('把脾連於胃並承載其血管；構成網膜囊左側的前界。切除脾或胃時須結紮其中血管，脾外傷或手術牽拉可撕裂短胃血管', 'Connects the spleen to the stomach and carries their vessels; it forms the anterior part of the left boundary of the lesser sac. Its vessels must be ligated in splenectomy or gastrectomy, and traction on it can tear the short gastric vessels'),
  },
  'phrenicosplenic ligament': {
    附著: e('由脾門上部（臟面）連到橫膈的腹膜皺褶，在後方與脾腎韌帶相連，常視為脾腎韌帶向上延伸的一部分；各來源描述略有不同', 'A peritoneal fold from the upper part of the splenic hilum (visceral surface) to the diaphragm; it is continuous behind with the splenorenal ligament and is often regarded as the upward extension of that ligament; described slightly differently in different sources'),
    毗鄰: e('內側鄰脾腎韌帶與脾門，前方有胃脾韌帶，下方有膈結腸韌帶托住脾下端；其內血管很少', 'Medially it is continuous with the splenorenal ligament and splenic hilum, with the gastrosplenic ligament in front, and the phrenicocolic ligament lies below, supporting the lower pole; it contains few vessels'),
    作用: e('把脾固定在左側橫膈下，限制其活動；脾切除時須先切開這類腹膜附著才能把脾游離', 'Anchors the spleen to the diaphragm on the left and limits its movement; these peritoneal attachments must be divided to mobilize the spleen in splenectomy'),
  },
  'paraduodenal fossa': {
    位置: e('十二指腸空腸彎曲附近的腹膜隱窩，以十二指腸升部左側的十二指腸旁隱窩為主；其上、下另有上、下十二指腸隱窩', 'A peritoneal recess near the duodenojejunal flexure, chiefly the paraduodenal fossa to the left of the ascending duodenum; the superior and inferior duodenal recesses lie above and below the flexure'),
    邊界: e('十二指腸旁隱窩的前緣是含下腸繫膜靜脈與左結腸動脈升支的腹膜皺褶（十二指腸旁皺襞），後方為後腹壁壁層腹膜；上、下十二指腸隱窩分別在十二指腸空腸彎曲上下，由上、下十二指腸皺襞形成', 'The front of the paraduodenal fossa is a peritoneal fold (paraduodenal fold) containing the inferior mesenteric vein and the ascending branch of the left colic artery, with the posterior abdominal wall peritoneum behind; the superior and inferior duodenal recesses lie above and below the flexure and are formed by the superior and inferior duodenal folds'),
    內容物: e('平時是空的凹陷，沒有固定內容物；皺襞內含下腸繫膜靜脈與左結腸動脈升支', 'Normally an empty pocket with no fixed contents; the fold contains the inferior mesenteric vein and the ascending branch of the left colic artery'),
    臨床意義: e('小腸袢可鑽入隱窩造成內疝（十二指腸旁疝），其中以左側十二指腸旁疝較常見；手術切開皺襞時須避免傷到下腸繫膜靜脈', 'Loops of small bowel can slip into the recess and form an internal hernia (paraduodenal hernia), the left-sided type being the more common; the inferior mesenteric vein must be protected when the fold is incised'),
  },
  'circular folds': {
    位置: e('小腸黏膜向腔內凸出的環形或半環形皺褶，自十二指腸降部起始附近（幽門下數公分）開始，在空腸上段最密最高，向迴腸逐漸變低變疏，到迴腸遠端消失', 'Circular or semicircular ridges of the small-bowel lining that begin in the duodenum a few centimetres below the pylorus, are tallest and most closely packed in the upper jejunum, become lower and sparser through the ileum and are absent in the distal ileum'),
    組成: e('由黏膜與黏膜下層向腔內摺起而成，不含肌層；表面覆有絨毛，皺襞屬永久性，不會因腸腔脹大而展平', 'Folds of mucosa and submucosa without muscle; their surface carries villi, and they are permanent, so they do not flatten when the bowel is distended'),
    作用: e('增加小腸黏膜表面積約三倍並可能使食糜前進較慢，有助於吸收；影像上呈羽毛狀（空腸）皺襞，可用來分辨空腸與迴腸', 'Increase the absorptive surface area about threefold and may slow the passage of chyme; on imaging they give the feathery jejunal pattern that helps distinguish jejunum from ileum'),
  },
  "peyer's patches": {
    位置: e('位於迴腸（尤其末端）的黏膜與黏膜下層，在對著腸繫膜的對側（腸繫膜對側緣），長軸與腸管平行', 'In the mucosa and submucosa of the ileum, especially the terminal part, on the side opposite the mesenteric attachment (the antimesenteric border), with the long axis parallel to the bowel'),
    組成: e('由聚集的淋巴濾泡組成的卵圓形斑塊，長約數公分，約有數十個；表面的上皮含 M 細胞，把腸腔抗原送到下方免疫細胞，此處沒有絨毛', 'Oval plaques of aggregated lymphoid follicles a few centimetres long and numbering a few dozen; the overlying epithelium contains M cells that carry antigens from the lumen to the immune cells beneath, and the surface has no villi'),
    作用: e('是腸道相關淋巴組織，負責監測腸腔抗原並啟動黏膜免疫反應（分泌 IgA）；傷寒時此處發炎潰瘍，可造成出血或穿孔', 'Gut-associated lymphoid tissue that samples luminal antigens and starts mucosal immune responses (IgA secretion); in typhoid fever these patches ulcerate and may bleed or perforate'),
  },
  'pancreatic islets': {
    位置: e('散布在胰實質內的內分泌細胞團，總數約一百萬個，在胰尾較多', 'Clusters of endocrine cells scattered through the pancreatic tissue, about a million in all, most numerous in the tail'),
    組成: e('由 α 細胞（分泌升糖素）、β 細胞（分泌胰島素，占大多數）、δ 細胞（分泌體抑素）與 PP 細胞（分泌胰多肽）組成；周圍是胰腺泡的外分泌組織', 'Made up of alpha cells (glucagon), beta cells (insulin, the majority), delta cells (somatostatin) and PP cells (pancreatic polypeptide), surrounded by the exocrine acini of the pancreas'),
    血液供應: e('每個胰島有豐富的有孔微血管網，血液來自胰背動脈、胰下動脈與胰十二指腸動脈的分支，激素直接進入血液', 'Each islet has a rich net of fenestrated capillaries supplied by branches of the dorsal pancreatic, inferior pancreatic and pancreaticoduodenal arteries, so the hormones pass straight into the blood'),
    神經支配: e('交感神經與副交感（迷走神經）纖維，調節激素分泌', 'Sympathetic and parasympathetic (vagal) fibres that modulate hormone release'),
    作用: e('調節血糖：胰島素降低血糖、升糖素升高血糖，體抑素抑制兩者；β 細胞被破壞造成第 1 型糖尿病', 'Regulate blood glucose: insulin lowers it, glucagon raises it and somatostatin restrains both; destruction of beta cells causes type 1 diabetes'),
  },
  'hilum of spleen': {
    位置: e('脾臟臟面（面向內側）中部的凹陷區，介於胃面與腎面之間，是脾血管出入的地方', 'The depressed area in the middle of the visceral (medial) surface of the spleen, between the gastric and renal impressions, where the splenic vessels enter and leave'),
    組成: e('脾動脈分成的數支分支由此入脾，脾靜脈的屬支由此出脾；也有淋巴管與脾神經叢的纖維進出', 'Branches of the splenic artery enter here and tributaries of the splenic vein leave, together with lymphatics and fibres of the splenic plexus'),
    毗鄰: e('胃脾韌帶與脾腎韌帶在此附著；脾腎韌帶內有脾血管與胰尾，胰尾可抵達或靠近脾門，手術時易被誤傷', 'The gastrosplenic and splenorenal ligaments attach here; the splenorenal ligament carries the splenic vessels and the tail of the pancreas, which may reach or lie near the splenic hilum and can be injured in surgery'),
    作用: e('脾的血管門戶；脾切除時須在此結紮脾血管，同時避免傷及胰尾', 'The gateway for the splenic vessels; they are ligated here in splenectomy while the pancreatic tail is protected'),
  },
  'left crus of diaphragm': {
    起點: e('第 1、2 腰椎椎體的前面與其間的椎間盤（右腳則起自第 1 至 3 腰椎，較長較粗）', 'The front of the bodies of L1 and L2 and the disc between them (the right crus arises from L1 to L3 and is longer and thicker)'),
    止點: e('肌束向上、向前，止於橫膈中心腱的後緣；左右腳內側緣之間由正中弓狀韌帶連接，圍成主動脈裂孔的前緣', 'Fibres pass up and forward to the back of the central tendon; the medial margins of the two crura are joined by the median arcuate ligament, which forms the front of the aortic hiatus'),
    作用: e('是橫膈腰部的一部分，收縮時協助下拉中心腱使胸腔擴大（吸氣），並與右膈腳、正中弓狀韌帶共同圍成主動脈裂孔', 'Part of the lumbar portion of the diaphragm; contraction helps draw the central tendon down to enlarge the thorax in inspiration, and with the right crus and the median arcuate ligament it bounds the aortic hiatus'),
    神經支配: e('運動為膈神經；周邊部感覺由下位肋間神經與肋下神經', 'Motor supply from the phrenic nerve; sensation from the peripheral part by the lower intercostal and subcostal nerves'),
    血液供應: e('主要為下膈動脈；膈的其他部分另有肌膈動脈、心包膜膈動脈與上膈動脈的分支', 'Mainly the inferior phrenic artery; other parts of the diaphragm also receive branches of the musculophrenic, pericardiacophrenic and superior phrenic arteries'),
  },
  'central tendon of diaphragm': {
    附著: e('橫膈中央的腱性部分，形似三葉草，分前（中）、右、左三葉；橫膈所有肌束（胸骨部、肋部、腰部）都止於此', 'The aponeurotic centre of the diaphragm, shaped like a three-leaf clover with anterior (central), right and left leaflets; the sternal, costal and lumbar muscle fibres of the diaphragm all insert into it'),
    毗鄰: e('上面與纖維性心包癒合，心臟位於其上；下面接肝；腔靜脈孔位在右葉與中葉交界處，下腔靜脈壁與其黏著', 'Its upper surface is fused with the fibrous pericardium, so the heart rests on it, and the liver lies below it; the vena caval hiatus is at the junction of the right and central leaflets, where the wall of the inferior vena cava adheres to the tendon'),
    作用: e('橫膈各肌束的共同止點；吸氣時肌束牽引中心腱略向下，增大胸腔垂直徑，胸內壓下降與腹內壓上升有助於靜脈回流', 'The common insertion of the diaphragmatic muscle bundles; in inspiration the fibres draw it slightly downward, enlarging the thorax vertically, and the fall in intrathoracic pressure with the rise in intra-abdominal pressure helps venous return'),
  },
  'esophageal hiatus': {
    位置: e('橫膈肌性部分的橢圓形開口，位於中線稍偏左，約在第 10 胸椎高度，在主動脈裂孔的前上方', 'An oval opening in the muscular part of the diaphragm, slightly left of the midline at about the level of T10, in front of and above the aortic hiatus'),
    邊界: e('由右膈腳的肌束分成左右兩束環繞食道並交叉而成，各側與前、後緣均為肌束；位置在正中弓狀韌帶（主動脈裂孔前緣）的前上方', 'Formed by right-crus fibres that split into two bundles which encircle the oesophagus and cross; muscle bounds it on all sides, and it lies in front of and above the median arcuate ligament (the front of the aortic hiatus)'),
    內容物: e('食道、前、後迷走神經幹，以及左胃動脈的食道支與伴行的靜脈與淋巴管；食道周圍有膈食道膜（膈食道韌帶）把食道固定在開口上', 'The oesophagus, the anterior and posterior vagal trunks, and the oesophageal branches of the left gastric vessels with accompanying lymphatics; the phrenico-oesophageal membrane ties the oesophagus to the opening'),
    臨床意義: e('裂孔鬆弛或擴大時，胃的一部分可疝入胸腔，形成食道裂孔疝（滑動型最常見，也有食道旁型）；常見症狀為胃食道逆流', 'If the hiatus is lax or enlarged part of the stomach can herniate into the chest as a hiatus hernia (the sliding type is the most common, and there is also a paraoesophageal type); a common symptom is gastro-oesophageal reflux'),
  },
  'vena caval hiatus': {
    位置: e('橫膈中心腱內的四邊形開口，位於中線右側，約在第 8 胸椎高度，是橫膈三個大開口中最高、最靠前的一個', 'A quadrilateral opening in the central tendon to the right of the midline at about the level of T8, the highest and most anterior of the three large openings of the diaphragm'),
    邊界: e('位於中心腱右葉與中葉的交界，周圍全是腱性纖維，所以不受肌肉收縮縮窄', 'Lies at the junction of the right and central leaflets of the central tendon and is bounded entirely by tendinous fibres, so muscle contraction does not narrow it'),
    內容物: e('下腔靜脈（其壁與開口邊緣黏著）、右膈神經的分支，以及少量淋巴管', 'The inferior vena cava, whose wall is adherent to the margin, branches of the right phrenic nerve and a few lymphatics'),
    臨床意義: e('腱性邊界使下腔靜脈穿過時管腔不被肌肉收縮壓縮；肝腎腫瘤的癌栓可沿下腔靜脈向上延伸，經此孔到右心房', 'The tendinous margin keeps the inferior vena cava from being squeezed by muscular contraction; tumour thrombus from liver or kidney cancers can extend up the vein through this opening toward the right atrium'),
  },
});
CARD_EXTRAS['inferior part of duodenum'] = CARD_EXTRAS['inferior (horizontal) part of duodenum'];
CARD_EXTRAS['suspensory ligament of duodenum'] = CARD_EXTRAS['suspensory ligament of duodenum (ligament of treitz)'];
CARD_EXTRAS['taeniae coli'] = CARD_EXTRAS['taenia coli'];
CARD_EXTRAS['haustra of colon'] = CARD_EXTRAS['haustra'];
CARD_EXTRAS['omental (epiploic) appendices'] = CARD_EXTRAS['omental appendices'];
CARD_EXTRAS['plicae circulares'] = CARD_EXTRAS['circular folds'];
CARD_EXTRAS['pancreatic islets (islets of langerhans)'] = CARD_EXTRAS['pancreatic islets'];
CARD_EXTRAS['hilum of spleen (splenic hilum)'] = CARD_EXTRAS['hilum of spleen'];
// ===== CA2 end =====
// ===== AB-A4 end =====// ===== H1 begin: head (grade C, first 30): nasalis parts, parotid duct, temporalis fascia, meninges and dural folds, venous sinuses, skull-base landmarks, nasal meatuses and openings, nasal septum (card batch H1). Standard anatomy only; a field we are not sure of stays out. =====
Object.assign(CARD_EXTRAS, {
  'transverse part of nasalis': {
    起點: e('上頜骨，在外側切牙與犬齒齒槽隆凸的上方與外側', 'The maxilla above and lateral to the alveolar eminences of the lateral incisor and canine teeth'),
    止點: e('纖維向內上方走行，在鼻背以扁平腱膜與對側同名肌相連，並與降眉間肌的腱膜相接', 'Its fibres pass up and medially and end in a flat aponeurosis over the bridge of the nose that joins the muscle of the opposite side and the aponeurosis of procerus'),
    作用: e('壓縮鼻孔，使鼻孔變窄', 'Compresses the nostril and narrows its opening'),
    神經支配: e('顏面神經（頰支）', 'Facial nerve (buccal branches)'),
    血液供應: e('多來源，主要為顏面動脈分支（上唇動脈與鼻外側支），另有眶下動脈與眼動脈的鼻背動脈', 'From several sources, chiefly branches of the facial artery (superior labial and lateral nasal), with the infraorbital artery and the dorsal nasal branch of the ophthalmic artery'),
  },
  'alar part of nasalis': {
    起點: e('上頜骨，在橫部起點的內下方，靠近鼻翼', 'The maxilla medial and below the origin of the transverse part, close to the ala of the nose'),
    止點: e('鼻翼的軟骨與皮膚（鼻翼緣附近）', 'The cartilage and skin of the ala of the nose near its margin'),
    作用: e('向下外方牽拉鼻翼，開大鼻孔，用力吸氣時尤為明顯', 'Draws the ala down and outward to widen the nostril, most evident in forced inspiration'),
    神經支配: e('顏面神經（頰支）', 'Facial nerve (buccal branches)'),
    血液供應: e('多來源，主要為顏面動脈分支（上唇動脈與鼻外側支），另有眶下動脈', 'From several sources, chiefly branches of the facial artery (superior labial and lateral nasal), with the infraorbital artery'),
  },
  'parotid duct': {
    位置: e('自腮腺前緣發出，長約 5 公分，沿咬肌淺面向前，約在顴弓與口角連線的中間（顴弓下方約一指寬）；到咬肌前緣轉向內側，穿過頰脂墊與頰肌，開口於相對上顎第二臼齒的頰黏膜（腮腺乳頭）', 'Leaves the front of the parotid gland and runs forward for about 5 cm over the masseter, roughly midway between the zygomatic arch and the angle of the mouth (about a finger breadth below the arch); at the anterior border of the masseter it turns medially, pierces the buccal fat pad and buccinator, and opens on the cheek mucosa opposite the upper second molar (parotid papilla)'),
    組成: e('由腺內小導管逐級匯合而成；管壁較厚，外層為纖維層，內襯黏膜，管徑約 3 毫米', 'Formed by the successive union of small ducts within the gland; the wall is thick, with an outer fibrous coat and an inner mucosal lining, and the calibre is about 3 mm'),
    毗鄰: e('上方常見副腮腺與顏面橫動脈；顏面神經頰支在其上、下方伴行；咬肌前緣處可由皮膚外觸及', 'Accessory parotid tissue and the transverse facial artery are often above it, and buccal branches of the facial nerve accompany it above and below; it can be felt through the skin at the anterior border of the masseter'),
    血液供應: e('由腮腺區鄰近的小動脈（如顏面橫動脈）分支供應', 'Small arterial branches from the parotid region, such as the transverse facial artery'),
    神經支配: e('腺體的分泌神經：舌咽神經→小岩神經→耳神經節→耳顳神經，交感纖維來自頸外動脈周圍神經叢', 'Secretomotor supply of the gland: glossopharyngeal nerve, lesser petrosal nerve, otic ganglion, then the auriculotemporal nerve; sympathetic fibres come from the plexus around the external carotid artery'),
    作用: e('把腮腺分泌的唾液送入口腔前庭，與咀嚼時咬肌的收縮有關；管口位置可作為腮腺炎與結石的檢查標誌', 'Carries saliva from the parotid gland into the vestibule of the mouth, aided by contraction of the masseter during chewing; its opening is a landmark when examining for parotitis or stones'),
  },
  'temporalis fascia': {
    附著: e('上方附於上顳線與顱骨骨膜；向下分為淺、深兩層，分別附著於顴弓上緣的外面與內面', 'Attached above to the superior temporal line and the pericranium; below it splits into superficial and deep layers that attach to the outer and inner surfaces of the upper border of the zygomatic arch'),
    毗鄰: e('淺面有皮膚、耳前肌、淺顳動脈與耳顳神經；深面蓋住顳肌；兩層之間夾有脂肪，常見顴顳神經與顴眶動脈通過；上方附著處與顱骨骨膜相續；其淺面有帽狀腱膜向外側延伸的顳頂筋膜', 'Superficially lie the skin, anterior auricular muscle, superficial temporal artery and auriculotemporal nerve; deeply it covers temporalis; fat lies between its two layers, usually with the zygomaticotemporal nerve and zygomatico-orbital artery; above, it blends with the pericranium at its attachment; the temporoparietal fascia (lateral extension of the epicranial aponeurosis) lies superficial to it'),
    作用: e('包覆並保護顳肌，並為其淺層肌纖維提供部分起點', 'Encloses and protects temporalis and gives origin to some of its superficial fibres'),
  },
  'pterygoid arteries': {
    來源: e('上頜動脈第二段（翼段）行經外側翼肌的淺面或深面時發出', 'Given off by the second (pterygoid) part of the maxillary artery as it runs on the superficial or deep surface of lateral pterygoid'),
    走向: e('為數支短小的肌支，直接進入翼外肌與翼內肌', 'A few short muscular branches that pass directly into the lateral and medial pterygoid muscles'),
    主要分支: e('翼外肌支與翼內肌支，與同段的咬肌動脈、深顳動脈與頰動脈同屬肌支', 'Branches to lateral pterygoid and to medial pterygoid, belonging with the masseteric, deep temporal and buccal arteries to the muscular branches of this part'),
    供應範圍: e('翼外肌與翼內肌', 'Lateral and medial pterygoid muscles'),
  },
  'alveolar foramen': {
    主要標誌: e('上頜骨後面（顳下面）上頜結節上的數個小孔，通向上頜竇後壁內的齒槽管，是上牙槽後神經與血管進入上頜骨的入口', 'Several small openings on the infratemporal (posterior) surface of the maxilla over the maxillary tuberosity, leading into the alveolar canals in the posterior wall of the maxillary sinus; the posterior superior alveolar nerve and vessels enter the bone here'),
    相關關節: e('孔本身不構成關節；所在的上頜結節後方與顎骨錐突及蝶骨翼突相鄰', 'The foramen forms no joint; behind the maxillary tuberosity lie the pyramidal process of the palatine bone and the pterygoid process of the sphenoid'),
    附著肌肉: e('孔本身沒有肌肉附著；上頜結節上有翼內肌淺頭的部分起點，其下前方的齒槽突後部是頰肌的起點', 'No muscle attaches to the foramen itself; the maxillary tuberosity gives part of the origin of the superficial head of medial pterygoid, and the back of the alveolar process below and in front gives origin to buccinator'),
  },
  'nerve of pterygoid canal': {
    來源: e('由大岩神經（顏面神經的副交感節前纖維）與深岩神經（頸內動脈周圍交感神經叢的節後纖維）在破裂孔處匯合而成', 'Formed at the foramen lacerum by the union of the greater petrosal nerve (parasympathetic preganglionic fibres of the facial nerve) and the deep petrosal nerve (sympathetic postganglionic fibres from the plexus around the internal carotid artery)'),
    走向: e('自破裂孔向前進入蝶骨的翼管，穿過翼管後從其前口出翼顎窩，終止於翼顎神經節', 'Runs forward from the foramen lacerum into the pterygoid canal of the sphenoid and emerges at its front opening into the pterygopalatine fossa, ending in the pterygopalatine ganglion'),
    主要分支: e('本身不分支；大岩神經也帶有來自顎的味覺傳入纖維，經翼管神經返回顏面神經的膝神經節；副交感纖維在翼顎神經節內換元，交感纖維穿過神經節而不換元，之後隨上頜神經的分支分布', 'Gives off no branches; the greater petrosal nerve also carries taste afferent fibres from the palate, returning through the nerve of the pterygoid canal to the geniculate ganglion of the facial nerve; the parasympathetic fibres synapse in the pterygopalatine ganglion while the sympathetic fibres pass through without relaying, and both then travel with branches of the maxillary nerve'),
    支配範圍: e('淚腺、鼻腔與鼻咽、顎的黏膜腺體（副交感，促進分泌與血管擴張）；同區血管（交感，收縮）', 'Lacrimal gland and the mucous glands of the nose, nasopharynx and palate (parasympathetic, secretomotor and vasodilator); blood vessels of the same region (sympathetic, vasoconstrictor)'),
  },
  'granular foveolae': {
    主要標誌: e('顱蓋內面上矢狀竇溝兩側的小凹，位於額骨與頂骨，容納蛛網膜顆粒；數目與深度隨年齡增加', 'Small pits on the inner surface of the calvaria on either side of the groove for the superior sagittal sinus, in the frontal and parietal bones, that house arachnoid granulations; they become more numerous and deeper with age'),
    相關關節: e('小凹本身不是關節面；位於矢狀縫兩側，矢狀縫與冠狀縫、人字縫相連', 'The pits are not articular surfaces; they lie on either side of the sagittal suture, which meets the coronal and lambdoid sutures'),
    附著肌肉: e('顱蓋內面，沒有肌肉附著', 'Inner surface of the calvaria; no muscle attaches here'),
  },
  'groove for superior sagittal sinus': {
    主要標誌: e('顱蓋內面沿正中線的淺溝，自額骨嵴與盲孔向後，經過頂骨到枕骨內面；越往後越寬，常偏向右側，並延續為右橫竇溝；溝緣附著大腦鐮', 'A shallow groove along the midline of the inner surface of the calvaria, running back from the frontal crest and foramen caecum over the parietal bones to the occipital bone; it widens as it goes back, often deviates to the right and continues into the groove for the right transverse sinus; its edges give attachment to the falx cerebri'),
    相關關節: e('沿矢狀縫走行，前端與冠狀縫、後端與人字縫相交', 'Follows the sagittal suture, crossing the coronal suture in front and meeting the lambdoid suture behind'),
    附著肌肉: e('顱蓋內面，沒有肌肉附著', 'Inner surface of the calvaria; no muscle attaches here'),
  },
  'arachnoid granulations': {
    位置: e('突入上矢狀竇與其側隙的蛛網膜絨毛狀小突起，也見於其他硬腦膜靜脈竇，上矢狀竇附近最多', 'Small villus-like projections of arachnoid mater into the superior sagittal sinus and its lateral lacunae, and into some other dural venous sinuses; they are most numerous near the superior sagittal sinus'),
    組成: e('蛛網膜與其下的蛛網膜下腔向外突出，穿過硬腦膜腦膜層，突入靜脈竇腔或側隙；表面被覆內皮，與靜脈竇內的血液隔開', 'Outpouchings of arachnoid mater and the subarachnoid space that pass through the meningeal layer of dura and project into the sinus lumen or lateral lacunae; an endothelial covering separates them from the venous blood in the sinus'),
    毗鄰: e('外側對著顱蓋內面的顆粒小凹，隨年齡增大並可在骨面壓出凹陷', 'Their outer ends lie against the granular foveolae of the calvaria, where they enlarge with age and may erode pits in the bone'),
    作用: e('讓腦脊髓液由蛛網膜下腔經單向路徑回到靜脈血中；吸收受阻可造成腦脊髓液積聚與顱內壓升高', 'Return cerebrospinal fluid from the subarachnoid space to the venous blood by a one-way route; impaired absorption allows fluid to accumulate and raises intracranial pressure'),
  },
  'falx cerebelli': {
    附著: e('硬腦膜內層形成的小鐮刀形皺褶；上端附於小腦天幕下面的後部，後緣沿枕內嵴自枕內隆凸向下附著，下方達枕骨大孔後緣', 'A small sickle-shaped fold of the inner layer of dura; it is attached above to the back of the underside of the tentorium cerebelli and its posterior border follows the internal occipital crest from the internal occipital protuberance down to the margin of the foramen magnum'),
    毗鄰: e('伸入兩側小腦半球後部之間的後切跡；附著緣內含枕竇', 'Projects forward into the posterior cerebellar notch between the cerebellar hemispheres; the occipital sinus runs in its attached border'),
    作用: e('分隔並支撐左右小腦半球的後部，限制其側向移位', 'Separates and supports the posterior parts of the two cerebellar hemispheres and limits their sideways displacement'),
  },
  'diaphragma sellae': {
    附著: e('環形的硬腦膜皺褶，前方附於鞍結節與前床突，後方附於鞍背與後床突，覆蓋蝶鞍', 'A circular fold of dura attached in front to the tuberculum sellae and anterior clinoid processes and behind to the dorsum sellae and posterior clinoid processes, roofing the sella turcica'),
    毗鄰: e('中央有小孔通過腦垂體柄（漏斗）；上方為視交叉與蝶鞍上池，下方為腦垂體，兩側為海綿竇', 'A central opening transmits the pituitary stalk (infundibulum); above lie the optic chiasma and suprasellar cistern, below the pituitary gland and on either side the cavernous sinuses'),
    作用: e('構成腦垂體窩的頂，使腦垂體與蛛網膜下腔的腦脊髓液壓力隔開；鞍隔缺損時蛛網膜下腔可向下疝入蝶鞍，形成空蝶鞍', 'Forms the roof of the pituitary fossa and shields the pituitary from cerebrospinal fluid pressure in the subarachnoid space; a deficient diaphragm lets the subarachnoid space herniate into the sella, producing an empty sella'),
  },
  'great cerebral vein': {
    來源: e('由左右大腦內靜脈在胼胝體壓部下方、松果體後方匯合而成；基底靜脈也由側方匯入', 'Formed beneath the splenium of the corpus callosum, behind the pineal gland, by the union of the two internal cerebral veins; the basal veins join it from the side'),
    走向: e('很短（約 2 公分），繞過胼胝體壓部向後上彎，在大腦鐮與小腦天幕相接處匯入直竇前端', 'Very short (about 2 cm); it curves backward and upward around the splenium and ends by joining the front end of the straight sinus where the falx cerebri meets the tentorium cerebelli'),
    主要分支: e('屬支有大腦內靜脈、基底靜脈、胼胝體後靜脈、枕內側靜脈與小腦上靜脈', 'Tributaries are the internal cerebral veins, basal veins, posterior callosal veins, medial occipital veins and superior cerebellar veins'),
    引流範圍: e('基底核與丘腦的深部靜脈（經大腦內靜脈與基底靜脈），以及側腦室脈絡叢、胼胝體後部與中腦周圍的靜脈血，經直竇流向竇匯', 'Deep veins of the basal nuclei and thalamus (through the internal cerebral and basal veins), together with veins of the choroid plexus of the lateral ventricle, posterior corpus callosum and the region around the midbrain, passing through the straight sinus to the confluence of sinuses'),
  },
  'confluence of sinuses': {
    位置: e('位於枕內隆凸附近、硬腦膜兩層之間的靜脈匯合處，上矢狀竇、直竇、枕竇與左右橫竇在此相接', 'A venous junction between the layers of dura near the internal occipital protuberance where the superior sagittal, straight and occipital sinuses meet the right and left transverse sinuses'),
    組成: e('由硬腦膜形成的靜脈腔，內襯內皮、沒有瓣膜；兩側橫竇常不對稱，多數人以右側較粗', 'A dural venous space lined with endothelium and without valves; the two transverse sinuses are often asymmetrical, the right usually being the larger'),
    毗鄰: e('後面貼著枕骨內面的枕內隆凸，位於大腦鐮、小腦天幕與小腦鐮附著處的交會點', 'Its posterior surface rests on the internal occipital protuberance, at the meeting point of the attachments of the falx cerebri, tentorium cerebelli and falx cerebelli'),
    作用: e('將上矢狀竇與直竇的血液分流入左右橫竇，再經乙狀竇到頸內靜脈；上矢狀竇的血多流入右橫竇，直竇的血多流入左橫竇，但兩者可混合或對稱（常見變異）', 'Distributes blood from the superior sagittal and straight sinuses into the right and left transverse sinuses, and thence through the sigmoid sinuses to the internal jugular veins; the superior sagittal sinus commonly drains mainly to the right transverse sinus and the straight sinus to the left, though the two may mix or be symmetrical (a common variation)'),
  },
  'longitudinal cerebral fissure': {
    位置: e('大腦背側正中線上的深裂，自額極延伸到枕極，把左右大腦半球分開', 'The deep midline fissure on the dorsal surface of the cerebrum, running from the frontal pole to the occipital pole and separating the two cerebral hemispheres'),
    組成: e('裂內容納大腦鐮，上緣有上矢狀竇；左右前大腦動脈（包括胼胝體周動脈）沿裂內的半球內側面走行', 'The falx cerebri lies in the fissure with the superior sagittal sinus along its upper margin; the anterior cerebral arteries, including the pericallosal artery, run on the medial surfaces of the hemispheres within it'),
    毗鄰: e('兩側為大腦半球內側面；裂底是胼胝體，是連接兩個半球最大的纖維橋', 'On either side lie the medial surfaces of the hemispheres; its floor is the corpus callosum, the largest bridge of fibres joining the two hemispheres'),
    作用: e('分隔左右大腦半球並容納硬腦膜皺褶與血管，是辨認大腦鐮與半球內側面的標誌', 'Separates the hemispheres and houses a dural fold and vessels; it is the landmark for the falx cerebri and the medial surface of the hemispheres'),
  },
  'arcuate eminence': {
    主要標誌: e('顳骨岩部前面（朝向中顱窩）近中央的圓形隆起，常是下方的上半規管將骨面頂起所成，位於鼓室蓋的內後方', 'A rounded elevation near the middle of the anterior surface of the petrous temporal bone, facing the middle cranial fossa, often raised by the superior semicircular canal beneath it; it lies behind and medial to the tegmen tympani'),
    相關關節: e('本身不構成關節；岩部與鱗部之間以岩鱗縫相接', 'Forms no joint itself; the petrous and squamous parts of the temporal bone meet at the petrosquamous suture'),
    附著肌肉: e('中顱窩的骨面，沒有肌肉附著', 'Bone surface of the middle cranial fossa; no muscle attaches here'),
  },
  'tegmen tympani': {
    主要標誌: e('顳骨岩部前面的薄骨板，構成鼓室與乳突竇口的頂，把中耳與中顱窩的顳葉分隔開；向後延續為乳突竇頂，位於弓狀隆起的前外側', 'A thin plate of bone on the anterior surface of the petrous temporal bone forming the roof of the tympanic cavity and of the aditus to the mastoid antrum, separating the middle ear from the temporal lobe in the middle cranial fossa; it continues back as the roof of the mastoid antrum, in front of and lateral to the arcuate eminence'),
    相關關節: e('與鱗部之間有岩鱗縫', 'The petrosquamous suture lies between it and the squamous part of the temporal bone'),
    附著肌肉: e('骨板本身沒有肌肉附著；鼓膜張肌的半管位於鼓室前內側壁，在其前內下方', 'No muscle attaches to the plate itself; the semicanal for tensor tympani lies on the anteromedial wall of the tympanic cavity, in front of, medial to and below it'),
  },
  'superior nasal meatus': {
    位置: e('鼻腔外側壁上、後部，位於上鼻甲下方的狹窄通道', 'The narrow passage below the superior concha in the upper, posterior part of the lateral wall of the nasal cavity'),
    組成: e('上鼻甲與外側壁之間的縫隙，是最短、最淺的鼻道', 'The slit between the superior concha and the lateral wall; the shortest and shallowest of the three meatuses'),
    毗鄰: e('上方為蝶篩隱窩，下方為中鼻甲與中鼻道，蝶顎孔開口於其後端的後方，後篩房開口於此', 'The sphenoethmoidal recess lies above, the middle concha and middle meatus below, and the sphenopalatine foramen lies at the back of the superior meatus; the posterior ethmoidal air cells open into it'),
    血液供應: e('蝶顎動脈與篩後動脈', 'Sphenopalatine and posterior ethmoidal arteries'),
    神經支配: e('上頜神經的鼻後上外側支與眼神經的篩後神經', 'Posterior superior lateral nasal branches of the maxillary nerve and the posterior ethmoidal nerve of the ophthalmic nerve'),
    作用: e('引流後篩房', 'Drains the posterior ethmoidal air cells'),
  },
  'middle nasal meatus': {
    位置: e('中鼻甲下方、下鼻甲上方的鼻腔外側壁通道，比上鼻道長且深', 'The passage on the lateral wall of the nasal cavity below the middle concha and above the inferior concha, longer and deeper than the superior meatus'),
    組成: e('外側壁上有向內隆起的篩泡，其前下方為鉤突，兩者之間為弧形的半月裂孔，裂孔向外通到篩漏斗', 'On its lateral wall the ethmoidal bulla projects medially, with the uncinate process in front and below it; the curved semilunar hiatus between them leads laterally into the ethmoidal infundibulum'),
    毗鄰: e('外側隔著薄骨板為眼眶與上頜竇，上方為中鼻甲所屬的篩骨，下方為下鼻甲', 'Laterally, thin bone separates it from the orbit and maxillary sinus; the ethmoid bearing the middle concha lies above and the inferior concha below'),
    血液供應: e('蝶顎動脈、篩前動脈與大顎動脈的分支', 'Branches of the sphenopalatine, anterior ethmoidal and greater palatine arteries'),
    神經支配: e('眼神經的前篩神經與上頜神經的鼻後外側支', 'The anterior ethmoidal nerve of the ophthalmic nerve and lateral nasal branches of the maxillary nerve'),
    作用: e('引流額竇、前篩房、中篩房與上頜竇；此處通道阻塞是鼻竇炎的常見原因', 'Drains the frontal sinus, the anterior and middle ethmoidal air cells and the maxillary sinus; blockage here is a common cause of sinusitis'),
  },
  'inferior nasal meatus': {
    位置: e('下鼻甲下方、鼻腔底之上的鼻腔外側壁通道，是三個鼻道中最長最寬者', 'The passage on the lateral wall of the nasal cavity below the inferior concha and above the floor, the longest and widest of the three meatuses'),
    組成: e('前部外側壁有鼻淚管的開口，開口處的黏膜皺襞（淚襞）可部分遮蓋', 'The nasolacrimal duct opens on the lateral wall in its front part, partly covered by a mucosal fold (lacrimal fold)'),
    毗鄰: e('外側壁與上頜竇內側壁之間只隔薄骨，臨床上可由此處穿刺上頜竇', 'Only thin bone separates the lateral wall from the maxillary sinus, so the sinus can be punctured through the meatus'),
    血液供應: e('蝶顎動脈的外側鼻後支與大顎動脈的鼻支', 'Lateral posterior nasal branches of the sphenopalatine artery and nasal branches of the greater palatine artery'),
    神經支配: e('上頜神經的前上牙槽神經鼻支與大顎神經的鼻後下外側支', 'Nasal branches of the anterior superior alveolar nerve and posterior inferior lateral nasal branches of the greater palatine nerve, both of the maxillary nerve'),
    作用: e('把淚液由鼻淚管排入鼻腔，因此哭泣時會流鼻水', 'Receives tears from the nasolacrimal duct, which is why the nose runs during crying'),
  },
  'sphenoethmoidal recess': {
    位置: e('鼻腔頂後部、上鼻甲後上方，位於蝶骨體前面與鼻中膈之間的小隙', 'A small space at the back of the roof of the nasal cavity above and behind the superior concha, between the front of the body of the sphenoid and the nasal septum'),
    組成: e('蝶竇開口於此隱窩', 'The sphenoid sinus opens into it'),
    毗鄰: e('內側為鼻中膈，外側與下方為上鼻甲與上鼻道，上方為嗅區黏膜', 'Medially lies the nasal septum, laterally and below the superior concha and superior meatus, and above it the olfactory mucosa'),
    血液供應: e('蝶顎動脈的分支與篩後動脈', 'Branches of the sphenopalatine artery and the posterior ethmoidal artery'),
    神經支配: e('眼神經的篩後神經與上頜神經的鼻後上支', 'The posterior ethmoidal nerve of the ophthalmic nerve and posterior superior nasal branches of the maxillary nerve'),
    作用: e('引流蝶竇的分泌物入鼻腔', 'Drains secretions of the sphenoid sinus into the nasal cavity'),
  },
  'ethmoidal bulla': {
    位置: e('中鼻道外側壁上的圓形隆起，位於半月裂孔的後上方', 'A rounded swelling on the lateral wall of the middle meatus, above and behind the semilunar hiatus'),
    組成: e('篩骨的中篩房向內側膨出而成，表面覆有鼻黏膜', 'Formed by the middle ethmoidal air cells bulging medially, covered by nasal mucosa'),
    毗鄰: e('前下方為鉤突，下方為半月裂孔，外側隔著薄的眶紙板與眼眶相鄰', 'The uncinate process lies in front and below, the semilunar hiatus below, and laterally the thin orbital plate of the ethmoid separates it from the orbit'),
    作用: e('中篩房常開口於其上或其上緣；是鼻內視鏡手術辨認中鼻道的重要標誌', 'The middle ethmoidal air cells commonly open on or just above it; an important landmark for the middle meatus in endoscopic sinus surgery'),
  },
  'semilunar hiatus': {
    位置: e('中鼻道外側壁上、篩泡下方的弧形裂隙，前下界為鉤突的游離緣', 'A curved cleft on the lateral wall of the middle meatus below the ethmoidal bulla, bounded in front and below by the free edge of the uncinate process'),
    組成: e('鉤突與篩泡之間的新月形入口，向外通往篩漏斗', 'The crescent-shaped gap between the uncinate process and the ethmoidal bulla, leading laterally into the ethmoidal infundibulum'),
    毗鄰: e('上方為篩泡，下方為鉤突，其深部的漏斗與上頜竇及前篩房相通，額鼻管常（非必然）開口於篩漏斗', 'The ethmoidal bulla lies above and the uncinate process below; deep to it the infundibulum connects with the maxillary sinus and the anterior ethmoidal air cells, and the frontonasal duct often (not always) opens into the infundibulum'),
    作用: e('是上頜竇、額竇與前篩房共同的引流通道；此處黏膜腫脹或阻塞會同時影響多個鼻竇', 'The common drainage route of the maxillary sinus, frontal sinus and anterior ethmoidal air cells; swelling or blockage here can affect several sinuses at once'),
  },
  'opening of nasolacrimal duct': {
    位置: e('下鼻道外側壁的前部，在下鼻甲的下方', 'On the lateral wall of the front part of the inferior meatus, beneath the inferior concha'),
    組成: e('鼻淚管在鼻腔內的出口，常有黏膜皺襞（淚襞）部分遮蓋', 'The nasal outlet of the nasolacrimal duct, often partly covered by a mucosal fold (lacrimal fold)'),
    作用: e('讓淚液由淚囊排入鼻腔；淚襞可減少氣流倒灌；嬰兒此處的膜若未打通，會造成先天性淚道阻塞', 'Lets tears drain from the lacrimal sac into the nose; the fold limits backflow of air; if the membrane here is not opened in an infant, congenital obstruction of the tear duct results'),
  },
  'opening of pharyngotympanic tube': {
    位置: e('鼻咽側壁、軟顎平面上方，約與下鼻甲後端同高，其後方約 1 公分處為咽隱窩', 'On the lateral wall of the nasopharynx above the level of the soft palate, about level with the back end of the inferior concha, with the pharyngeal recess about 1 cm behind it'),
    組成: e('咽鼓管的咽口，上緣與後緣由咽鼓管軟骨形成的咽鼓管圓枕圍成，圓枕向下延成咽鼓管咽襞', 'The pharyngeal opening of the tube, its upper and posterior margins bounded by the torus tubarius raised by the tubal cartilage, which continues downward as the salpingopharyngeal fold'),
    毗鄰: e('後方為咽隱窩，是鼻咽癌的好發部位；下方為軟顎；附近有咽扁桃體與管扁桃體', 'The pharyngeal recess behind it is a common site of nasopharyngeal cancer; the soft palate lies below, and the pharyngeal and tubal tonsils are nearby'),
    作用: e('吞嚥或打哈欠時由張顎帆肌等牽動而開啟，使中耳與外界氣壓平衡並引流分泌物；兒童的咽鼓管較短而水平，容易因感染而引發中耳炎', 'Opened by tensor veli palatini and neighbouring muscles during swallowing or yawning, equalising middle ear pressure with the outside and draining secretions; in children the tube is shorter and more horizontal, so infection readily spreads to the middle ear'),
  },
  'nasal septum': {
    位置: e('鼻腔正中線上的隔板，把左右鼻腔分開', 'The partition in the midline that separates the right and left nasal cavities'),
    組成: e('後上方為篩骨垂直板，後下方為犁骨，前方為鼻中膈軟骨；下緣坐落於上頜骨與顎骨的鼻嵴，前下方還有鼻小柱的膜性部分；兩面覆有黏膜', 'The perpendicular plate of the ethmoid behind and above, the vomer behind and below, and the septal cartilage in front; its lower edge rests on the nasal crests of the maxilla and palatine bone, and a membranous part of the columella lies in front and below; both surfaces are covered by mucosa'),
    毗鄰: e('兩側為左右鼻腔，上方接篩骨篩板與蝶骨體，下方接硬顎', 'The two nasal cavities lie on either side; above it is the cribriform plate of the ethmoid and the body of the sphenoid, and below is the hard palate'),
    血液供應: e('篩前、篩後動脈（上部），蝶顎動脈的鼻中膈後支、大顎動脈與上唇動脈的中膈支（下部）；這些動脈在前下方吻合成基氏叢（鼻出血好發區）', 'Anterior and posterior ethmoidal arteries (upper part), the posterior septal branch of the sphenopalatine artery, the greater palatine artery and the septal branch of the superior labial artery (lower part); these anastomose in the anteroinferior part as Kiesselbach plexus, the usual site of nosebleeds'),
    神經支配: e('前上部為眼神經的前篩神經；後下部為上頜神經的鼻顎神經；嗅神經分布於上部黏膜', 'The front and upper part is supplied by the anterior ethmoidal nerve of the ophthalmic nerve, the back and lower part by the nasopalatine nerve of the maxillary nerve; olfactory nerves supply the upper mucosa'),
    作用: e('分隔兩側氣流並支持鼻背；偏曲常見，嚴重時可阻礙鼻腔通氣', 'Divides the airstreams and supports the bridge of the nose; deviation is common and may obstruct nasal breathing when marked'),
  },
});
// ===== H1 end =====
// ===== H2 begin: head (grade C, second 40): nasal mucosa, palate and pharyngeal folds, frontal and facial bone landmarks, orbital walls and their grooves (card batch H2). Standard anatomy only; a field we are not sure of stays out. =====
Object.assign(CARD_EXTRAS, {
  'nasal mucosa': {
    位置: e('襯在鼻腔內壁、鼻中膈與鼻甲表面的黏膜（鼻前庭除外，那裡是皮膚），向外續接副鼻竇、鼻淚管與鼻咽的黏膜', 'The mucous membrane lining the walls, septum and conchae of the nasal cavity, except the vestibule, which is lined by skin; it continues into the paranasal sinuses, the nasolacrimal duct and the nasopharynx'),
    組成: e('分呼吸部與嗅部：呼吸部占大部分，為有纖毛的假複層柱狀上皮，含杯狀細胞與漿液黏液腺，固有層內有豐富的靜脈叢（鼻甲處尤其發達）；嗅部在上鼻甲、鼻腔頂與鼻中膈上部，含嗅上皮', 'It has a respiratory part and an olfactory part: the respiratory part, which is most of it, is ciliated pseudostratified columnar epithelium with goblet cells and seromucous glands over a rich venous plexus, best developed on the conchae; the olfactory part covers the superior concha, the roof and the upper septum and contains olfactory epithelium'),
    血液供應: e('蝶顎動脈（主要）、前篩與後篩動脈、大顎動脈與上唇動脈的分支；前下方的鼻中膈區動脈吻合成基氏叢', 'Chiefly the sphenopalatine artery, with the anterior and posterior ethmoidal arteries and branches of the greater palatine and superior labial arteries; arteries of the anteroinferior septum anastomose as Kiesselbach plexus'),
    神經支配: e('一般感覺：前部來自眼神經的前篩神經，後部與下部來自上頜神經（鼻顎神經與鼻後外側支）；嗅覺由嗅神經傳導；腺體分泌由大岩神經經翼顎神經節的副交感纖維控制，交感纖維控制血管收縮', 'General sensation: the front from the anterior ethmoidal nerve of the ophthalmic nerve, the back and lower part from the maxillary nerve (nasopalatine and posterior lateral nasal branches); smell by the olfactory nerves; glandular secretion by parasympathetic fibres from the greater petrosal nerve relayed in the pterygopalatine ganglion, and vasoconstriction by sympathetic fibres'),
    作用: e('使吸入的空氣加溫、加濕並黏附塵粒，纖毛把黏液推向鼻咽；靜脈叢充血時黏膜腫脹，是感冒與過敏時鼻塞的原因', 'Warms and humidifies inspired air and traps particles, with the cilia sweeping mucus toward the nasopharynx; engorgement of its venous plexus swells the mucosa and causes the blocked nose of colds and allergy'),
  },
  'incisive foramen': {
    主要標誌: e('硬顎前部中線上、中間兩顆切牙後方的孔，向上通入左右兩條門齒管，開口於鼻腔底；穿過鼻顎神經與蝶顎動脈的鼻中膈支', 'The opening in the midline of the front of the hard palate behind the central incisors, leading up through the incisive canals to the floor of the nasal cavity; it transmits the nasopalatine nerve and the septal branch of the sphenopalatine artery'),
    相關關節: e('不是關節面；位於左右上頜骨顎突會合處，與兩側的顎中縫相接', 'Not an articular surface; it lies where the palatine processes of the two maxillae meet, in line with the median palatine suture'),
    附著肌肉: e('沒有肌肉附著；表面覆有黏膜，其下方形成門齒乳頭', 'No muscle attaches; it is covered by mucosa that forms the incisive papilla over it'),
  },
  'hard palate': {
    位置: e('口腔頂，同時是鼻腔底；前方與兩側以齒槽弓為界，後緣續接軟顎', 'The roof of the mouth and at the same time the floor of the nasal cavity, bounded in front and at the sides by the alveolar arches and continuous behind with the soft palate'),
    組成: e('骨性基礎為上頜骨顎突（前三分之二）與顎骨水平板（後三分之一），表面覆有黏膜骨膜，黏膜緊貼骨面；可見中線的顎縫、門齒乳頭與橫向的顎皺襞', 'A bony core of the palatine processes of the maxillae (front two thirds) and the horizontal plates of the palatine bones (back third) covered by tightly bound mucoperiosteum, with a median raphe, an incisive papilla and transverse palatine rugae'),
    毗鄰: e('上方隔著骨板為鼻腔與上頜竇；下方為口腔與舌；後方接軟顎', 'Above it, separated by bone, are the nasal cavity and maxillary sinus; below are the oral cavity and tongue; behind it is the soft palate'),
    血液供應: e('主要為大顎動脈（走在大顎溝內，向前行）；前部另有蝶顎動脈經門齒孔下來的分支', 'Mainly the greater palatine artery, running forward in its groove, with a contribution at the front from the sphenopalatine artery through the incisive foramen'),
    神經支配: e('上頜神經：後部與外側由大顎神經，前部（門齒乳頭附近）由鼻顎神經', 'Maxillary nerve: the greater palatine nerve for the back and sides, and the nasopalatine nerve for the front near the incisive papilla'),
    作用: e('分隔口腔與鼻腔，使咀嚼與吞嚥時食物不致進入鼻腔，並為舌的運動與發音提供穩固的接觸面；先天性顎裂即此處癒合不全', 'Separates the mouth from the nose so food does not enter the nasal cavity, and gives the tongue a firm surface for swallowing and speech; a cleft palate is a failure of its fusion'),
  },
  'soft palate': {
    位置: e('硬顎後方可活動的肌性皺襞，向後下方垂向咽，後緣中央為懸壅垂，上方是鼻咽，下方是口咽', 'The mobile muscular fold behind the hard palate, hanging down and back toward the pharynx with the uvula at the middle of its free edge, with the nasopharynx above it and the oropharynx below'),
    組成: e('以顎腱膜為支架，加上五對肌肉：張顎帆肌、提顎帆肌、顎舌肌、顎咽肌與懸壅垂肌；覆有黏膜與黏液腺，上面為呼吸黏膜，下面為複層鱗狀上皮', 'Built on the palatine aponeurosis with five paired muscles: tensor veli palatini, levator veli palatini, palatoglossus, palatopharyngeus and musculus uvulae; covered by mucosa with mucous glands, respiratory type above and stratified squamous below'),
    毗鄰: e('兩側向下分出顎舌弓與顎咽弓，兩弓之間為扁桃體窩；後上方與咽後壁共同圍成咽峽', 'At each side it gives off the palatoglossal and palatopharyngeal arches, between which lies the tonsillar fossa; behind and above, it and the posterior pharyngeal wall bound the pharyngeal isthmus'),
    血液供應: e('上行顎動脈與小顎動脈為主，另有上行咽動脈與大顎動脈的分支', 'Mainly the ascending palatine and lesser palatine arteries, with branches of the ascending pharyngeal and greater palatine arteries'),
    神經支配: e('運動：張顎帆肌由下頜神經，其餘肌肉由迷走神經經咽叢支配；感覺：小顎神經（上頜神經）與舌咽神經', 'Motor: tensor veli palatini by the mandibular nerve, the other muscles by the vagus nerve through the pharyngeal plexus; sensory: the lesser palatine nerve of the maxillary nerve and the glossopharyngeal nerve'),
    作用: e('吞嚥與發音時抬高並向後移，與咽後壁接觸而封閉鼻咽，防止食物與空氣進入鼻腔；單側迷走神經受損時，懸壅垂偏向健側', 'Rises and moves back in swallowing and speech to meet the posterior pharyngeal wall and close off the nasopharynx so that food and air do not enter the nose; with a vagus lesion on one side the uvula deviates toward the normal side'),
  },
  'palatoglossal arch': {
    位置: e('口腔與口咽交界處的前方黏膜皺襞（前柱），由軟顎下面向下外方走到舌側緣', 'The anterior mucosal fold (anterior pillar) at the junction of the mouth and oropharynx, passing from the underside of the soft palate down and outward to the side of the tongue'),
    組成: e('由顎舌肌及其表面的黏膜構成', 'Formed by the palatoglossus muscle and the mucosa covering it'),
    毗鄰: e('兩側的顎舌弓與懸壅垂、舌背共同圍成咽峽；其後方是扁桃體窩，再後為顎咽弓', 'The two arches, the uvula and the dorsum of the tongue enclose the isthmus of the fauces; behind the arch lies the tonsillar fossa, then the palatopharyngeal arch'),
    血液供應: e('上行顎動脈、扁桃體動脈（顏面動脈分支）與舌背動脈的分支', 'Branches of the ascending palatine artery, the tonsillar artery (from the facial artery) and the dorsal lingual arteries'),
    神經支配: e('顎舌肌由迷走神經經咽叢支配（不是舌下神經）；黏膜感覺由舌咽神經傳導', 'Palatoglossus is supplied by the vagus nerve through the pharyngeal plexus, not the hypoglossal nerve; mucosal sensation is carried by the glossopharyngeal nerve'),
    作用: e('收縮時使軟顎下降、舌根上抬，縮窄咽峽，把食團留在口中並送向咽', 'On contraction it lowers the soft palate and raises the back of the tongue, narrowing the isthmus of the fauces and directing the food bolus toward the pharynx'),
  },
  'palatopharyngeal arch': {
    位置: e('扁桃體窩後方的黏膜皺襞（後柱），由軟顎向下走到咽側壁', 'The mucosal fold (posterior pillar) behind the tonsillar fossa, passing from the soft palate down to the side wall of the pharynx'),
    組成: e('由顎咽肌及其表面的黏膜構成，比顎舌弓更向後、也更明顯', 'Formed by the palatopharyngeus muscle and its mucosa; it lies farther back than the palatoglossal arch and is the larger fold'),
    毗鄰: e('前方是扁桃體窩與顎扁桃體；向下延續到咽壁；軟顎後緣與咽後壁之間的開口（咽峽）連通口咽與鼻咽', 'In front of it are the tonsillar fossa and the palatine tonsil; below, it fades into the pharyngeal wall; the opening between the free edge of the soft palate and the posterior pharyngeal wall (the pharyngeal isthmus) connects the oropharynx and nasopharynx'),
    血液供應: e('上行顎動脈、上行咽動脈與扁桃體動脈的分支', 'Branches of the ascending palatine, ascending pharyngeal and tonsillar arteries'),
    神經支配: e('顎咽肌由迷走神經經咽叢支配；黏膜感覺由舌咽神經傳導', 'Palatopharyngeus is supplied by the vagus nerve through the pharyngeal plexus; mucosal sensation is carried by the glossopharyngeal nerve'),
    作用: e('吞嚥時使咽壁與軟顎互相靠近，縮窄口咽通道，並把咽與喉向上拉，協助食團向下進入食道', 'In swallowing it draws the pharyngeal wall and soft palate together, narrows the oropharyngeal passage and pulls the pharynx and larynx upward, helping the bolus into the oesophagus'),
  },
  'uvula': {
    位置: e('軟顎後緣正中向下垂的圓錐形突起，位於舌根上方', 'The conical process hanging down from the middle of the free edge of the soft palate, above the root of the tongue'),
    組成: e('由懸壅垂肌、結締組織與黏液腺組成，表面覆有黏膜', 'Made of the musculus uvulae, connective tissue and mucous glands, covered by mucosa'),
    毗鄰: e('兩側為軟顎，顎舌弓與顎咽弓從軟顎向下分出；後方正對咽後壁', 'On either side is the soft palate, from which the palatoglossal and palatopharyngeal arches descend; behind it is the posterior pharyngeal wall'),
    血液供應: e('上行顎動脈與小顎動脈', 'Ascending palatine and lesser palatine arteries'),
    神經支配: e('懸壅垂肌由迷走神經經咽叢支配；黏膜感覺由小顎神經（上頜神經）傳導', 'The musculus uvulae is supplied by the vagus nerve through the pharyngeal plexus; mucosal sensation is carried by the lesser palatine nerve of the maxillary nerve'),
    作用: e('懸壅垂肌使其縮短上提，協助軟顎封閉鼻咽；受迷走神經損傷時，張口發聲時它會偏向健側', 'Musculus uvulae shortens and lifts it to help the soft palate seal the nasopharynx; with vagus nerve damage it deviates toward the healthy side on saying ah'),
  },
  'terminal sulcus of tongue': {
    位置: e('舌背上呈「V」字形的淺溝，尖端朝向後方，把舌前三分之二（口部）與後三分之一（咽部）分開', 'The V-shaped shallow groove on the dorsum of the tongue, its apex pointing backward, dividing the front two thirds (oral part) from the back third (pharyngeal part)'),
    組成: e('尖端有一凹陷的盲孔，是胚胎期甲狀舌管的起點；兩臂向前外側延伸，到達顎舌弓', 'A pit, the foramen caecum, marks the apex and is the origin of the embryonic thyroglossal duct; the two limbs pass forward and outward toward the palatoglossal arches'),
    毗鄰: e('溝的前方緊靠一排輪廓乳頭（約七至十二個）；溝的後方為舌根與舌扁桃體', 'A row of circumvallate papillae (about seven to twelve) lies just in front of the groove; behind it are the root of the tongue and the lingual tonsil'),
    神經支配: e('溝以前的黏膜一般感覺來自舌神經、味覺來自鼓索；溝以後的黏膜兩種感覺皆來自舌咽神經', 'In front of the groove the mucosa has general sensation from the lingual nerve and taste from the chorda tympani; behind it both come from the glossopharyngeal nerve'),
    作用: e('是舌的前後兩部在發育來源與神經支配上的分界；盲孔處殘留的組織可發展成舌甲狀腺或甲狀舌管囊腫', 'Marks the boundary between the two parts of the tongue in development and nerve supply; remnants at the foramen caecum can give a lingual thyroid or a thyroglossal cyst'),
  },
  'salpingopharyngeal fold': {
    位置: e('鼻咽側壁上的垂直黏膜皺襞，從咽鼓管圓枕下端向下走，延續到咽側壁', 'The vertical mucosal fold on the lateral wall of the nasopharynx, running down from the lower end of the torus tubarius and fading into the pharyngeal wall'),
    組成: e('由咽鼓管咽肌及其表面的黏膜構成', 'Formed by the salpingopharyngeus muscle and the mucosa over it'),
    毗鄰: e('前方為咽鼓管開口，後方是咽隱窩；向下與顎咽弓相近', 'The pharyngeal opening of the pharyngotympanic tube lies in front of it and the pharyngeal recess behind; below, it runs close to the palatopharyngeal arch'),
    血液供應: e('上行咽動脈與上行顎動脈的分支', 'Branches of the ascending pharyngeal and ascending palatine arteries'),
    神經支配: e('咽鼓管咽肌由迷走神經經咽叢支配；黏膜感覺由舌咽神經傳導', 'Salpingopharyngeus is supplied by the vagus nerve through the pharyngeal plexus; mucosal sensation is carried by the glossopharyngeal nerve'),
    作用: e('吞嚥時把咽側壁向上提，並可能協助開啟咽鼓管開口', 'Lifts the lateral pharyngeal wall in swallowing and may help to open the pharyngeal opening of the tube'),
  },
  'frenulum of tongue': {
    位置: e('口腔底中線上的黏膜皺襞，從舌下面的中央連到口底與下頜骨內面', 'The midline fold of mucosa joining the underside of the tongue to the floor of the mouth and the inner surface of the mandible'),
    組成: e('黏膜加上少量結締組織，覆有複層鱗狀上皮', 'A fold of mucosa with a little connective tissue, covered by stratified squamous epithelium'),
    毗鄰: e('兩側為舌下阜，頜下腺管開口於此；再外側有舌下皺襞，深面有舌深靜脈、舌動脈分支與舌神經', 'On either side are the sublingual caruncles where the submandibular ducts open, with the sublingual folds lateral to them; the deep lingual veins, branches of the lingual artery and the lingual nerve lie beneath'),
    血液供應: e('舌下動脈與舌深動脈的分支，靜脈回流到舌深靜脈', 'Branches of the sublingual and deep lingual arteries, drained by the deep lingual veins'),
    神經支配: e('舌神經（下頜神經）傳導一般感覺', 'General sensation by the lingual nerve of the mandibular nerve'),
    作用: e('固定舌的位置、限制舌向前伸出的幅度；若過短即為結舌，可影響吸吮與發音', 'Anchors the tongue and limits how far it can protrude; if too short it is tongue-tie and can interfere with suckling and speech'),
  },
  'torus tubarius': {
    位置: e('鼻咽側壁上咽鼓管開口的上緣與後緣，隆起的黏膜皺褶', 'The raised mucosal ridge along the upper and posterior margins of the pharyngeal opening of the pharyngotympanic tube on the lateral wall of the nasopharynx'),
    組成: e('由咽鼓管軟骨內側板的末端將黏膜頂起而成，下方與提顎帆肌相鄰', 'Raised by the end of the medial lamina of the tubal cartilage covered by mucosa, with levator veli palatini lying below it'),
    毗鄰: e('後方為咽隱窩；向下延續為咽鼓管咽襞；前下方有咽口，其附近有管扁桃體', 'The pharyngeal recess lies behind it and the salpingopharyngeal fold continues downward from it; the opening of the tube is in front and below, with the tubal tonsil nearby'),
    血液供應: e('上行咽動脈與上行顎動脈的分支', 'Branches of the ascending pharyngeal and ascending palatine arteries'),
    神經支配: e('黏膜感覺主要來自上頜神經的咽支（經翼顎神經節）與舌咽神經', 'Mucosal sensation mainly from the pharyngeal branch of the maxillary nerve through the pterygopalatine ganglion, and from the glossopharyngeal nerve'),
    作用: e('是尋找咽鼓管開口與咽隱窩的標誌；經鼻插入導管或內視鏡檢查鼻咽時以它定位', 'The landmark for finding the opening of the tube and the pharyngeal recess when a catheter or endoscope is passed through the nose'),
  },
  'glabella': {
    主要標誌: e('額骨在兩側眉弓之間、鼻根上方的光滑隆起，位於中線，在側面觀是額骨最向前突出的點；其深面常有額竇', 'The smooth midline elevation of the frontal bone between the two superciliary arches, above the root of the nose and the most forward point of the frontal bone in side view; the frontal sinus often lies beneath it'),
    相關關節: e('不是關節面；下方緊鄰鼻根點，額骨與鼻骨在那裡以額鼻縫相接', 'Not an articular surface; just below it is the nasion, where the frontal bone meets the nasal bones at the frontonasal suture'),
    附著肌肉: e('降眉間肌止於其表面的皮膚；皺眉肌起於其外側的眉弓內側端', 'Procerus ends in the skin over it, and corrugator supercilii arises from the medial end of the superciliary arch beside it'),
  },
  'superciliary arch': {
    主要標誌: e('額骨外面、眶上緣上方的弧形隆起，左右各一，內側較明顯，男性通常較突出；深面與額竇相鄰', 'The curved ridge on the outer surface of the frontal bone above the supraorbital margin, one on each side and most prominent medially, usually larger in men; the frontal sinus lies partly beneath it'),
    相關關節: e('不是關節面；兩側在中線以眉間相連，外側向顴突延續', 'Not an articular surface; the two arches join at the glabella and the ridge continues laterally toward the zygomatic process'),
    附著肌肉: e('皺眉肌起於其內側端；上方有額肌的纖維覆蓋，但額肌不附著在骨上', 'Corrugator supercilii arises from its medial end; frontalis lies over it but has no bony attachment'),
  },
  'frontal eminence': {
    主要標誌: e('額骨鱗部外面兩側的圓形隆起，位於眉弓上方，是額骨最初骨化的部位；嬰兒與女性較明顯', 'The rounded elevation on each side of the outer surface of the frontal squama above the superciliary arch, where ossification of the frontal bone begins; more marked in infants and women'),
    相關關節: e('不是關節面；額骨的上緣以冠狀縫與頂骨相接', 'Not an articular surface; the upper edge of the frontal bone meets the parietal bones at the coronal suture'),
    附著肌肉: e('沒有肌肉附著；表面覆有額肌與帽狀腱膜', 'No muscle attaches; it is covered by frontalis and the galea aponeurotica'),
  },
  'zygomatic process of frontal bone': {
    主要標誌: e('額骨在眶上緣外端向外下方伸出的堅固突起，構成眼眶外上角；向後延續為顳線', 'The strong process projecting outward and down from the lateral end of the supraorbital margin of the frontal bone, forming the upper outer angle of the orbit and continuing backward as the temporal line'),
    相關關節: e('與顴骨額突以額顴縫相接', 'Meets the frontal process of the zygomatic bone at the frontozygomatic suture'),
    附著肌肉: e('沒有肌肉直接附著；顳線供顳筋膜附著，顳肌起於其下方的顳窩', 'No muscle attaches directly; the temporal line gives attachment to the temporal fascia, and temporalis arises from the temporal fossa below it'),
  },
  'nasal foramen': {
    主要標誌: e('鼻骨外面的小孔，位置與有無因人而異，通常有一條小靜脈穿過，連通鼻腔與鼻背的靜脈', 'The small opening on the outer surface of the nasal bone, variable in position and presence, usually transmitting a small vein between the nasal cavity and the veins of the nasal dorsum'),
    相關關節: e('不是關節面；鼻骨與對側鼻骨相接為鼻間縫，上接額骨，外側接上頜骨額突', 'Not an articular surface; the nasal bone meets its fellow at the internasal suture, the frontal bone above and the frontal process of the maxilla laterally'),
    附著肌肉: e('降眉間肌起於鼻骨下部與外側鼻軟骨上部；孔的位置因人而異，不一定靠近其起點', 'Procerus arises from the lower part of the nasal bone and the upper part of the lateral nasal cartilage; the position of the foramen varies, so it is not necessarily near the origin'),
  },
  'nasion': {
    主要標誌: e('額鼻縫與鼻間縫的交會點，位於鼻根正中，是顱骨測量與影像定位的標誌點，不是獨立的結構', 'The point where the frontonasal suture meets the internasal suture in the midline at the root of the nose, a landmark for skull measurement and imaging rather than a separate structure'),
    相關關節: e('額鼻縫與鼻間縫的交點；額骨與兩側鼻骨在此相接', 'The meeting of the frontonasal and internasal sutures, where the frontal bone meets the two nasal bones'),
    附著肌肉: e('沒有肌肉附著；上方是眉間，降眉間肌的起點在其下方的鼻骨', 'No muscle attaches; glabella is above it and procerus arises from the nasal bone below it'),
  },
  'frontal process of zygomatic bone': {
    主要標誌: e('顴骨向上伸出的突起，形成眼眶外側緣的下半；內面為眼眶外側壁，近緣處有眶結節', 'The process rising from the zygomatic bone that forms the lower part of the lateral margin of the orbit; its inner surface is part of the lateral orbital wall, with the orbital tubercle near the margin'),
    相關關節: e('上端與額骨顴突以額顴縫相接；後方與蝶骨大翼相鄰', 'Its upper end meets the zygomatic process of the frontal bone at the frontozygomatic suture, with the greater wing of the sphenoid behind it'),
    附著肌肉: e('沒有肌肉附著；外側眼瞼韌帶附於其眶面的眶結節附近', 'No muscle attaches; the lateral palpebral ligament is fixed near the orbital tubercle on its orbital face'),
  },
  'zygomaticofacial foramen': {
    主要標誌: e('顴骨外側面（顏面面）的小孔，在眶下緣外下方，通向顴骨管；穿過顴顏面神經與同名的小血管', 'The small opening on the outer (facial) surface of the zygomatic bone below and lateral to the orbital margin, leading from the zygomatic canal; it transmits the zygomaticofacial nerve and small vessels'),
    相關關節: e('不是關節面；顴骨以顴頜縫接上頜骨，以額顴縫接額骨，以顴顳縫接顳骨，並與蝶骨大翼相接', 'Not an articular surface; the zygomatic bone meets the maxilla at the zygomaticomaxillary suture, the frontal bone at the frontozygomatic suture, the temporal bone at the zygomaticotemporal suture and the greater wing of the sphenoid'),
    附著肌肉: e('附近有顴小肌與顴大肌的起點；咬肌淺頭起於顴骨下緣與顴弓', 'Zygomaticus minor and major arise on the same surface nearby; the superficial head of masseter arises from the lower border of the zygomatic bone and arch'),
  },
  'maxillary process of zygomatic bone': {
    主要標誌: e('顴骨體向內側伸出的粗糙三角形突起，構成眶下緣外側部與眶底外側部', 'The rough triangular process passing medially from the body of the zygomatic bone, forming the lateral part of the infraorbital margin and the lateral part of the floor of the orbit'),
    相關關節: e('與上頜骨顴突以顴頜縫相接', 'Meets the zygomatic process of the maxilla at the zygomaticomaxillary suture'),
    附著肌肉: e('咬肌淺頭起於其下緣與顴弓前部', 'The superficial head of masseter arises from its lower border and the front of the zygomatic arch'),
  },
  'frontal process of maxilla': {
    主要標誌: e('上頜骨向上伸出的扁平突起，構成鼻外側壁的上部與眼眶內側緣；其眶面有前淚嵴，內側面有篩嵴供中鼻甲附著', 'The flat process rising from the maxilla that forms the upper part of the side of the nose and the medial margin of the orbit; on its orbital side is the anterior lacrimal crest, and on its inner side the ethmoidal crest for the middle concha'),
    相關關節: e('前緣接鼻骨，上緣與額骨鼻部相接為額頜縫，後緣與淚骨相接', 'Meets the nasal bone in front, the nasal part of the frontal bone above at the frontomaxillary suture, and the lacrimal bone behind'),
    附著肌肉: e('提上唇鼻翼肌起於其上部；眼輪匝肌與內側眼瞼韌帶附於其前面與前淚嵴', 'Levator labii superioris alaeque nasi arises from its upper part, and orbicularis oculi and the medial palpebral ligament attach to its front and the anterior lacrimal crest'),
  },
  'zygomatic process of maxilla': {
    主要標誌: e('上頜骨體外側面向外伸出的粗糙錐形突起，位於前外側面與顳下面交界處，下方有一條隆起的顴齒槽嵴', 'The rough pyramidal projection from the outer side of the body of the maxilla at the junction of its anterior and infratemporal surfaces, with the zygomaticoalveolar crest running down from it'),
    相關關節: e('與顴骨上頜突以顴頜縫相接', 'Meets the maxillary process of the zygomatic bone at the zygomaticomaxillary suture'),
    附著肌肉: e('咬肌淺頭的起點之一', 'One of the origins of the superficial head of masseter'),
  },
  'piriform aperture': {
    主要標誌: e('顱骨前面的梨形開口，是鼻腔的前口；上方為鼻骨，兩側與下方為上頜骨的鼻切跡，下方中線有前鼻棘；下部較寬', 'The pear-shaped opening on the front of the skull that leads into the nasal cavity; the nasal bones form its upper margin, the nasal notches of the maxillae its sides and lower margin, and the anterior nasal spine projects at the lower midline; it is wider below'),
    相關關節: e('不是關節面；邊緣由鼻骨與上頜骨以鼻頜縫相接', 'Not an articular surface; its edge is formed by the nasal bones and maxillae meeting at the nasomaxillary suture'),
    附著肌肉: e('鼻肌橫部與翼部起於其外側與下方的上頜骨；外側鼻軟骨以纖維組織附於其緣', 'The transverse and alar parts of nasalis arise from the maxilla beside and below it, and the lateral nasal cartilage is fixed to its margin by fibrous tissue'),
  },
  'alveolar process of maxilla': {
    主要標誌: e('上頜骨下緣承載牙齒的部分，每側有八個牙槽，兩側合成齒槽弓；有外側（頰側）與內側（顎側）皮質骨板', 'The tooth-bearing lower part of the maxilla, with eight sockets on each side, the two sides forming the alveolar arch; it has an outer (buccal) and an inner (palatal) plate of cortical bone'),
    相關關節: e('牙根與牙槽之間是釘狀關節（以牙周韌帶連接）；左右兩側在中線以上頜間縫相接', 'The roots of the teeth are held in the sockets by a peg-and-socket joint with the periodontal ligament; the two sides meet in the midline at the intermaxillary suture'),
    附著肌肉: e('頰肌起於其外面對著磨牙的部位', 'Buccinator arises from its outer surface opposite the molar teeth'),
  },
  'anterior nasal spine': {
    主要標誌: e('梨狀孔下緣中線的尖銳突起，由左右上頜骨在前方會合而成；向後連接鼻嵴', 'The sharp projection at the lower midline of the piriform aperture formed by the union of the two maxillae in front, continuous behind with the nasal crest'),
    相關關節: e('不是關節面；左右上頜骨在此以上頜間縫相接', 'Not an articular surface; the two maxillae meet here at the intermaxillary suture'),
    附著肌肉: e('沒有主要肌肉附著；鼻中膈軟骨與鼻中膈的膜部附於其上', 'No major muscle attaches; the septal cartilage and the membranous part of the septum are fixed to it'),
  },
  'canine eminence': {
    主要標誌: e('上頜骨前面的垂直隆起，位於犬齒牙根的外側，內側為門齒窩，外側為犬齒窩', 'The vertical ridge on the front of the maxilla over the root of the canine tooth, with the incisive fossa medial to it and the canine fossa lateral to it'),
    相關關節: e('不是關節面；屬於上頜骨齒槽突的前面', 'Not an articular surface; it is part of the front of the alveolar process of the maxilla'),
    附著肌肉: e('鼻肌橫部起於其上方與外側；提嘴角肌起於外側的犬齒窩', 'The transverse part of nasalis arises above and lateral to it, and levator anguli oris from the canine fossa beside it'),
  },
  'orbital surface of frontal bone': {
    主要標誌: e('額骨眶部構成眼眶頂，呈三角形、向下凹陷；前外側有淚腺窩，前內側有滑車小凹，緣上有眶上切跡', 'The orbital part of the frontal bone forms the roof of the orbit, a concave triangular plate with the fossa for the lacrimal gland at the front and outside, the trochlear fovea at the front and inside, and the supraorbital notch on its margin'),
    相關關節: e('後方與蝶骨小翼相接，內側與篩骨眶板和淚骨相接，外側與顴骨相接', 'Meets the lesser wing of the sphenoid behind, the orbital plate of the ethmoid and the lacrimal bone medially, and the zygomatic bone laterally'),
    附著肌肉: e('沒有肌肉起點；滑車以纖維組織固定在滑車小凹，上斜肌的肌腱穿過其中', 'No muscle arises here; the trochlea is fixed to the trochlear fovea by fibrous tissue and the tendon of superior oblique passes through it'),
  },
  'orbital surface of greater wing of sphenoid bone': {
    主要標誌: e('蝶骨大翼構成眼眶外側壁後部的光滑四邊形面，位於上眶裂與下眶裂之間，把眼眶與顳窩和中顱窩分開', 'The smooth quadrilateral surface of the greater wing of the sphenoid forming the back of the lateral wall of the orbit between the superior and inferior orbital fissures, separating the orbit from the temporal fossa and the middle cranial fossa'),
    相關關節: e('前方與顴骨以蝶顴縫相接，上方與額骨相接', 'Meets the zygomatic bone in front at the sphenozygomatic suture and the frontal bone above'),
    附著肌肉: e('外直肌的下頭起於近上眶裂的小棘附近', 'The lower head of lateral rectus arises near the small spine beside the superior orbital fissure'),
  },
  'orbital surface of zygomatic bone': {
    主要標誌: e('顴骨構成眼眶外側壁與眶底外側部的凹面；面上有顴眶孔，近緣處有眶結節', 'The concave surface of the zygomatic bone forming the lateral wall and the outer part of the floor of the orbit, bearing the zygomaticoorbital foramen and, near the margin, the orbital tubercle'),
    相關關節: e('上方與額骨以額顴縫相接，內下方與上頜骨以顴頜縫相接，後方與蝶骨大翼相接', 'Meets the frontal bone above at the frontozygomatic suture, the maxilla below and medially at the zygomaticomaxillary suture, and the greater wing of the sphenoid behind'),
    附著肌肉: e('沒有肌肉起點；外側眼瞼韌帶與外側制約韌帶附於眶結節', 'No muscle arises here; the lateral palpebral ligament and the lateral check ligament fix to the orbital tubercle'),
  },
  'orbital surface of maxilla': {
    主要標誌: e('上頜骨體的上面，構成眶底的大部分，呈三角形；後方有眶下溝，向前入眶下管，開口於眶下孔；其下方就是上頜竇，骨板很薄', 'The upper surface of the body of the maxilla, a triangular plate forming most of the floor of the orbit, with the infraorbital groove running forward into the infraorbital canal that opens at the infraorbital foramen; the maxillary sinus lies below, behind a very thin plate'),
    相關關節: e('外側與顴骨以顴頜縫相接，後方與顎骨眼眶突相接，內側與淚骨和篩骨眶板相接', 'Meets the zygomatic bone laterally at the zygomaticomaxillary suture, the orbital process of the palatine bone behind, and the lacrimal bone and the orbital plate of the ethmoid medially'),
    附著肌肉: e('下斜肌起於其前內側、鼻淚管開口外側的小凹附近', 'Inferior oblique arises from its front and inner part near the opening of the nasolacrimal canal'),
  },
  'lateral surface of lacrimal bone': {
    主要標誌: e('淚骨薄片的外側（眼眶）面，被後淚嵴分成兩部：前方為淚囊窩的後半，後方為眶面的一部分；後淚嵴下端有淚骨鉤', 'The outer (orbital) surface of the thin lacrimal bone, divided by the posterior lacrimal crest into the back part of the fossa for the lacrimal sac in front and a plain strip behind; the crest ends below in the lacrimal hamulus'),
    相關關節: e('前方與上頜骨額突相接，上方與額骨相接，後方與篩骨眶板相接，下方與下鼻甲相接', 'Meets the frontal process of the maxilla in front, the frontal bone above, the orbital plate of the ethmoid behind, and the inferior concha below'),
    附著肌肉: e('眼輪匝肌淚部起於後淚嵴', 'The lacrimal part of orbicularis oculi arises from the posterior lacrimal crest'),
  },
  'orbital process of palatine bone': {
    主要標誌: e('顎骨垂直板上緣前方的小錐形突起，構成眶底後端的一小塊；與後方的蝶突之間隔著蝶顎切跡', 'The small pyramidal process at the front of the upper border of the vertical plate of the palatine bone, forming a small area at the back of the floor of the orbit and separated from the sphenoidal process behind by the sphenopalatine notch'),
    相關關節: e('與上頜骨、篩骨與蝶骨相接，圍成蝶顎孔', 'Meets the maxilla, ethmoid and sphenoid, helping to form the sphenopalatine foramen'),
    附著肌肉: e('沒有肌肉附著', 'No muscle attaches'),
  },
  'orbital plate of ethmoid bone': {
    主要標誌: e('篩骨構成眼眶內側壁大部分的紙樣薄板（紙樣板），外面是眼眶，內面是篩竇', 'The thin paper-like plate of the ethmoid that forms most of the medial wall of the orbit, with the orbit on its outer face and the ethmoidal air cells behind its inner face'),
    相關關節: e('上緣與額骨以額篩縫相接（縫上有前、後篩孔），前方接淚骨，下方接上頜骨，後方接蝶骨', 'Its upper edge meets the frontal bone at the frontoethmoidal suture, where the anterior and posterior ethmoidal foramina lie; it meets the lacrimal bone in front, the maxilla below and the sphenoid behind'),
    附著肌肉: e('沒有肌肉起點；內直肌貼著它走行。骨板很薄，篩竇感染可穿過它擴散到眼眶', 'No muscle arises here, though medial rectus runs along it; the plate is so thin that infection of the ethmoidal sinuses can spread through it into the orbit'),
  },
  'zygomaticoorbital foramen': {
    主要標誌: e('顴骨眶面上的小孔，通向顴骨管，管內再分成顴面管與顴顳管；穿過顴神經的分支與小血管', 'The small opening on the orbital surface of the zygomatic bone leading to the zygomatic canal, which divides into the zygomaticofacial and zygomaticotemporal canals; it transmits branches of the zygomatic nerve and small vessels'),
    相關關節: e('不是關節面；位於顴骨體，顴骨與額骨、上頜骨、顳骨和蝶骨相接', 'Not an articular surface; it lies in the body of the zygomatic bone, which meets the frontal bone, maxilla, temporal bone and sphenoid'),
    附著肌肉: e('沒有肌肉附著', 'No muscle attaches'),
  },
  'fossa for lacrimal sac': {
    主要標誌: e('眼眶內側壁前部的縱向淺凹，由後方的淚骨與前方的上頜骨額突合成，前後分別以前淚嵴與後淚嵴為界；向下續為鼻淚管', 'The shallow vertical groove at the front of the medial wall of the orbit formed by the lacrimal bone behind and the frontal process of the maxilla in front, bounded by the anterior and posterior lacrimal crests, and continuing below into the nasolacrimal canal'),
    相關關節: e('由淚骨與上頜骨額突組成，兩者以淚頜縫相接', 'Formed by the lacrimal bone and the frontal process of the maxilla, which meet at the lacrimomaxillary suture'),
    附著肌肉: e('容納淚囊；內側眼瞼韌帶附於前淚嵴，眼輪匝肌淚部起於後淚嵴', 'It holds the lacrimal sac; the medial palpebral ligament attaches to the anterior lacrimal crest and the lacrimal part of orbicularis oculi arises from the posterior crest'),
  },
  'supraorbital notch': {
    主要標誌: e('額骨眶上緣內側三分之一處的切跡（有時是完整的孔），距中線約 2.5 公分，可在皮膚外摸到；穿過眶上神經與眶上動脈、靜脈', 'The notch (sometimes a complete foramen) on the medial third of the supraorbital margin of the frontal bone about 2.5 cm from the midline, palpable through the skin; it transmits the supraorbital nerve, artery and vein'),
    相關關節: e('不是關節面；位於額骨眶上緣', 'Not an articular surface; it lies on the supraorbital margin of the frontal bone'),
    附著肌肉: e('沒有肌肉附著；眶隔附於眶緣，上眼瞼的皮膚與額肌在其上方', 'No muscle attaches; the orbital septum fixes to the margin, with the skin of the upper eyelid and frontalis above'),
  },
  'fossa for lacrimal gland': {
    主要標誌: e('額骨眶面前外側、顴突內側的淺凹，容納淚腺的眶部', 'The shallow hollow on the front and outer part of the orbital surface of the frontal bone, beneath the zygomatic process, lodging the orbital part of the lacrimal gland'),
    相關關節: e('不是關節面；位於額骨眶部', 'Not an articular surface; it lies on the orbital part of the frontal bone'),
    附著肌肉: e('沒有肌肉附著；提上眼瞼肌的腱膜從淚腺下方經過，把腺體分成眶部與瞼部', 'No muscle attaches; the aponeurosis of levator palpebrae superioris passes beneath the gland and divides it into orbital and palpebral parts'),
  },
  'trochlear fovea': {
    主要標誌: e('額骨眶面前內側、眶緣後方約 4 毫米的小凹（有時為小棘），固定滑車的軟骨環', 'The small pit (sometimes a small spine) on the front and inner part of the orbital surface of the frontal bone about 4 mm behind the margin, to which the cartilaginous trochlea is fixed'),
    相關關節: e('不是關節面；位於額骨眶部', 'Not an articular surface; it lies on the orbital part of the frontal bone'),
    附著肌肉: e('沒有肌肉起點；上斜肌的肌腱穿過滑車後轉向外下方，其肌腹起於眶尖附近', 'No muscle arises here; the tendon of superior oblique passes through the trochlea and turns down and outward, while its belly arises near the apex of the orbit'),
  },
  'orbital tubercle': {
    主要標誌: e('顴骨眶面上、外側眶緣後方的小隆起，位於額顴縫下方約 1 公分', 'The small eminence on the orbital surface of the zygomatic bone just behind the lateral orbital margin, about 1 cm below the frontozygomatic suture'),
    相關關節: e('不是關節面；位於顴骨的額突附近', 'Not an articular surface; it lies near the frontal process of the zygomatic bone'),
    附著肌肉: e('沒有肌肉起點；外側眼瞼韌帶、外直肌的外側制約韌帶、眼球懸韌帶與提上眼瞼肌腱膜的外側部分附於此', 'No muscle arises here; the lateral palpebral ligament, the lateral check ligament of lateral rectus, the suspensory ligament of the eyeball and the lateral part of the levator aponeurosis attach to it'),
  },
  'infraorbital groove': {
    主要標誌: e('上頜骨眶面上、起自下眶裂向前的淺溝，向前入眶下管，終於眶緣下方的眶下孔；穿過眶下神經與眶下動脈、靜脈', 'The shallow groove on the orbital surface of the maxilla starting at the inferior orbital fissure and running forward into the infraorbital canal that ends at the infraorbital foramen below the margin; it carries the infraorbital nerve, artery and vein'),
    相關關節: e('不是關節面；位於上頜骨眶面，其下方是上頜竇的頂', 'Not an articular surface; it lies on the orbital surface of the maxilla, with the roof of the maxillary sinus beneath it'),
    附著肌肉: e('沒有肌肉附著', 'No muscle attaches'),
  },
});
// ===== H2 end =====
// ===== AB1 begin: abdomen and trunk (grades A to C): right crus and parts of the diaphragm, abdominal wall and renal fasciae, esophageal constrictions and sphincters, ureterovesical junction, peritoneal spaces and gutters, rectus sheath walls, thoraco-abdominal nerves, white ramus, thoracic lymph nodes (card batch AB1). Standard anatomy only; a field we are not sure of stays out. =====
Object.assign(CARD_EXTRAS, {
  'right crus of diaphragm': {
    起點: e('第 1 至 3 腰椎椎體的前面與其間的椎間盤，比左腳長而粗', 'The front of the bodies of L1 to L3 and the discs between them; it is longer and thicker than the left crus'),
    止點: e('肌束向上、向前，止於橫膈中心腱的後緣；內側部分的肌束在食道裂孔處分成兩束環繞食道，並在主動脈前方與左膈腳以正中弓狀韌帶相連', 'Fibres pass up and forward to the back of the central tendon; medial fibres split to encircle the esophagus at the esophageal hiatus, and the crus is joined to the left crus in front of the aorta by the median arcuate ligament'),
    作用: e('是橫膈腰部的一部分，收縮時協助下拉中心腱使胸腔擴大（吸氣）；環繞食道的肌束像鉗子般夾住食道下端，有助防止胃內容物逆流；也與左膈腳共同圍成主動脈裂孔', 'Part of the lumbar portion of the diaphragm; contraction helps draw the central tendon down to enlarge the thorax in inspiration, its fibres around the lower esophagus act like a pinch that helps resist reflux, and with the left crus it bounds the aortic hiatus'),
    神經支配: e('運動為膈神經；周邊部感覺由下位肋間神經與肋下神經', 'Motor supply from the phrenic nerve; sensation from the peripheral part by the lower intercostal and subcostal nerves'),
    血液供應: e('主要為下膈動脈；膈的其他部分另有肌膈動脈、心包膜膈動脈與上膈動脈的分支', 'Mainly the inferior phrenic artery; other parts of the diaphragm also receive branches of the musculophrenic, pericardiacophrenic and superior phrenic arteries'),
  },
  'sternal part of diaphragm': {
    起點: e('劍突後面的兩小束肌纖維，有時缺如', 'Two small slips from the back of the xiphoid process, sometimes absent'),
    止點: e('向後上走，止於橫膈中心腱的前緣', 'Pass backward and upward to the front edge of the central tendon'),
    作用: e('橫膈肌束的一部分，收縮時下拉中心腱使胸腔擴大（吸氣）；與肋部之間的小間隙內有上腹壁血管通過', 'A small part of the diaphragm; contraction draws the central tendon down to enlarge the thorax in inspiration; the small gap between it and the costal part transmits the superior epigastric vessels'),
    神經支配: e('膈神經', 'Phrenic nerve'),
    血液供應: e('肌膈動脈、上膈動脈與心包膜膈動脈的分支', 'Branches of the musculophrenic, superior phrenic and pericardiacophrenic arteries'),
  },
  'costal part of diaphragm': {
    起點: e('下六個肋軟骨與相鄰肋骨的內面，肌束與腹橫肌的起始齒狀交錯', 'The inner surfaces of the lower six costal cartilages and adjacent ribs, interdigitating with the origin of transversus abdominis'),
    止點: e('肌束向內上方匯集，止於橫膈中心腱的外側緣', 'Fibres converge upward and inward into the lateral part of the central tendon'),
    作用: e('橫膈的最大部分，構成圓頂的兩側；收縮時下拉中心腱並抬高下位肋骨，增加胸腔橫徑與垂直徑，是主要的吸氣動作', 'The largest part of the diaphragm, forming the sides of the domes; contraction draws the central tendon down and lifts the lower ribs, enlarging the thorax in both diameters, and is the main driver of inspiration'),
    神經支配: e('膈神經；周邊部感覺由下位肋間神經與肋下神經', 'Phrenic nerve; peripheral sensation by the lower intercostal and subcostal nerves'),
    血液供應: e('肌膈動脈、下膈動脈、心包膜膈動脈與下位肋間動脈', 'Musculophrenic, inferior phrenic and pericardiacophrenic arteries and the lower posterior intercostal arteries'),
  },
  'lumbar part of diaphragm': {
    起點: e('由左右膈腳（起自上位腰椎椎體）與內側、外側弓狀韌帶構成；內側弓狀韌帶跨過腰大肌，連到第 1 腰椎椎體與橫突，外側弓狀韌帶跨過腰方肌，連到第 12 肋', 'Made up of the right and left crura (from the upper lumbar vertebral bodies) and the medial and lateral arcuate ligaments; the medial arcuate ligament arches over psoas major to the body and transverse process of L1, and the lateral arcuate ligament arches over quadratus lumborum to the 12th rib'),
    止點: e('肌束向上匯集，止於橫膈中心腱的後緣', 'Fibres converge upward into the back of the central tendon'),
    作用: e('收縮時下拉中心腱使胸腔擴大（吸氣）；兩側膈腳與正中弓狀韌帶圍成主動脈裂孔，並環繞食道裂孔', 'Contraction draws the central tendon down to enlarge the thorax in inspiration; the crura with the median arcuate ligament bound the aortic hiatus and also encircle the esophageal hiatus'),
    神經支配: e('膈神經', 'Phrenic nerve'),
    血液供應: e('下膈動脈為主，並有肋下動脈與上位腰動脈的分支', 'Mainly the inferior phrenic arteries, with branches of the subcostal and upper lumbar arteries'),
  },
  "camper's fascia": {
    附著: e('腹壁皮下的淺層脂肪組織，含數量不定的脂肪，向上與胸部、向下與大腿的皮下脂肪相連續，沒有明顯的固定附著線', 'The superficial fatty layer of the subcutaneous tissue of the abdominal wall, containing a variable amount of fat; it is continuous with the subcutaneous fat of the chest above and of the thigh below, with no firm line of attachment'),
    毗鄰: e('淺面貼著皮膚，深面是較薄的膜性層；向下進入陰囊，與陰囊皮下組織相連（陰囊內脂肪消失）', 'Its outer surface lies against the skin and its deep surface against the thinner membranous layer; below, it passes into the scrotum, where the fat disappears'),
    作用: e('儲存脂肪、保溫並緩衝外力；脂肪量決定腹壁的厚薄', 'Stores fat, insulates and cushions the abdominal wall; its fat content determines the thickness of the wall'),
  },
  "scarpa's fascia": {
    附著: e('腹壁皮下較深的一層膜性組織，在臍以下才明顯；中線處附於白線與恥骨聯合，向外側延伸到腹壁兩側', 'The deeper membranous layer of the subcutaneous tissue of the abdominal wall, distinct below the umbilicus; in the midline it attaches to the linea alba and the pubic symphysis and it spreads out over the sides of the wall'),
    毗鄰: e('淺面為淺層脂肪層，深面是腹外斜肌與其腱膜；向下在腹股溝韌帶下方約一指寬處與大腿的闊筋膜相連，並向內下延續為陰囊與陰莖的肉膜及會陰淺筋膜', 'Superficial to it is the fatty layer and deep to it the external oblique with its aponeurosis; about a finger breadth below the inguinal ligament it fuses with the fascia lata of the thigh, and it continues down and medially as the dartos of the scrotum and penis and as the superficial perineal fascia'),
    作用: e('限制皮下液體的蔓延：尿道破裂外漏的尿液可由會陰上行到下腹壁，但因為與闊筋膜相連而不會進入大腿', 'Directs the spread of fluid in the subcutaneous plane: urine from a torn urethra can pass from the perineum up into the lower abdominal wall but not into the thigh, because the layer is fused to the fascia lata'),
  },
  'renal fascia': {
    附著: e('包裹腎、腎上腺及其周圍脂肪的結締組織鞘，分前層與後層；兩層在外側合併，並向外與腹橫筋膜相連', 'A connective tissue sheath enclosing the kidney, the suprarenal gland and the perirenal fat, in anterior and posterior layers that fuse laterally and continue outward with the transversalis fascia'),
    毗鄰: e('內側前層越過腎血管、主動脈與下腔靜脈前方，後層附於腰大肌與腰方肌的筋膜；上方兩層包住腎上腺後在橫膈處癒合，下方兩層在髂窩附近鬆散相接而未完全封閉，向骨盆的腹膜外間隙開放', 'Medially the anterior layer passes in front of the renal vessels, aorta and inferior vena cava and the posterior layer attaches to the fascia over psoas and quadratus lumborum; the layers close above the suprarenal gland at the diaphragm but remain loosely open below, near the iliac fossa, opening into the extraperitoneal space of the pelvis'),
    作用: e('把腎與腎周脂肪固定在後腹壁，並把腎周間隙與其外的腎旁脂肪分開；腎周的血液、膿液或尿液多被局限在鞘內', 'Fixes the kidney and perirenal fat to the posterior abdominal wall and separates the perirenal space from the pararenal fat outside it; blood, pus or urine around the kidney tends to be contained within the sheath'),
  },
  'pararenal fat': {
    位置: e('位於腎筋膜外面、腹膜後方的脂肪層，主要集中在腎的後方與後外側，向外與腹膜外脂肪相連', 'The fat lying outside the renal fascia behind the peritoneum, collected mainly behind and behind-and-lateral to the kidney and continuous with the extraperitoneal fat'),
    毗鄰: e('內面為腎筋膜後層，後面為腹橫筋膜、腰方肌與腹壁後面；外側向升結腸與降結腸後方延伸', 'Its inner face is the posterior layer of the renal fascia and its back is the transversalis fascia, quadratus lumborum and posterior abdominal wall; laterally it extends behind the ascending and descending colon'),
    作用: e('與腎周脂肪一起墊托並支持腎臟；腎旁的出血或膿瘍可沿此層向下擴散到骨盆的腹膜外間隙', 'Cushions and supports the kidney together with the perirenal fat; bleeding or abscess here can spread downward into the extraperitoneal space of the pelvis'),
  },
  'renal medulla': {
    位置: e('腎實質的內層，位於腎皮質深處，由多個圓錐形的腎錐體組成，彼此之間被伸入的皮質（腎柱）隔開', 'The inner part of the renal parenchyma, deep to the cortex, made up of several cone-shaped renal pyramids separated by inward extensions of cortex called renal columns'),
    組成: e('腎錐體的底朝向皮質，尖端形成腎乳頭並突入腎小盞；內含腎小管的髓袢、集合管與直血管，外觀呈縱行條紋', 'The base of each pyramid faces the cortex and its apex forms a renal papilla projecting into a minor calyx; it contains the loops of the nephron, the collecting ducts and the vasa recta, giving a striped appearance'),
    血液供應: e('來自弓狀動脈的小分支與出球小動脈延伸而成的直血管，與周圍的直靜脈形成逆流排列', 'Small branches from the arcuate arteries and the vasa recta that continue from the efferent arterioles of the deep nephrons, running beside the venous vasa recta in a countercurrent arrangement'),
    神經支配: e('腎神經叢（交感神經為主，含內臟感覺纖維）', 'The renal plexus, mainly sympathetic with visceral afferent fibres'),
    作用: e('濃縮尿液：髓質的滲透壓梯度使集合管能再吸收水分；集合管匯成乳頭管，把尿液送進腎小盞', 'Concentrates urine: the osmotic gradient of the medulla lets the collecting ducts reabsorb water, and the collecting ducts empty through the papilla into the minor calyx'),
  },
  "colles' fascia (superficial perineal fascia)": {
    附著: e('會陰淺層的膜性筋膜，是腹壁膜性層在會陰的延續；兩側附於恥骨弓與坐骨恥骨枝，後方附於會陰膜的後緣', 'The membranous layer of the superficial fascia of the perineum, continuous with the membranous layer of the abdominal wall; it attaches on each side to the pubic arch and ischiopubic ramus and behind to the posterior edge of the perineal membrane'),
    毗鄰: e('淺面為會陰皮下脂肪，深面為會陰淺隙及其內的陰莖（或陰蒂）根部、球海綿體肌與坐骨海綿體肌；向前延續為陰囊的肉膜與陰莖的筋膜，並向上與腹壁的膜性層相通', 'Superficial to it is the subcutaneous fat of the perineum and deep to it the superficial perineal pouch with the root of the penis (or clitoris) and the bulbospongiosus and ischiocavernosus muscles; it continues forward as the dartos of the scrotum and the fascia of the penis and upward into the membranous layer of the abdominal wall'),
    作用: e('構成會陰淺隙的下壁並限制液體的蔓延：尿道球部破裂後外漏的尿液被局限在淺隙內，只能向前上方進入陰囊與下腹壁，而不會進入大腿或肛門三角', 'Forms the lower wall of the superficial perineal pouch and directs the spread of fluid: urine escaping from a ruptured bulbar urethra is confined to the pouch and can pass only forward and upward into the scrotum and lower abdominal wall, not into the thigh or the anal triangle'),
  },
  'fascia lata': {
    附著: e('大腿的深筋膜，像一層圍住全部大腿肌肉的堅韌鞘；上方附於腹股溝韌帶、恥骨弓、髂脊、薦骨與尾骨及坐骨粗隆，下方與膝部的骨與支持帶相連', 'The deep fascia of the thigh, a strong sheath surrounding all the thigh muscles; above it attaches to the inguinal ligament, the pubic arch, the iliac crest, the sacrum and coccyx and the ischial tuberosity, and below it blends with the bones and retinacula around the knee'),
    毗鄰: e('淺面是皮下組織與大隱靜脈，深面向肌肉之間伸出肌間隔，附於股骨粗線；外側增厚成髂脛束，前上方有卵圓窩（隱靜脈裂孔），大隱靜脈由此匯入股靜脈', 'Its outer surface faces the subcutaneous tissue and great saphenous vein, and deep septa pass between the muscle groups to the linea aspera of the femur; laterally it thickens into the iliotibial tract, and in the upper front there is the saphenous opening through which the great saphenous vein drains into the femoral vein'),
    作用: e('包束並支持大腿肌肉，增加肌肉收縮時的效率並幫助下肢靜脈回流；髂脛束協助穩定髖與膝關節；分隔出前、後與內側三個肌室', 'Contains and supports the thigh muscles, making their contraction more efficient and aiding venous return from the limb; the iliotibial tract helps stabilise the hip and knee; it separates the anterior, posterior and medial compartments'),
  },
  'thoraco-abdominal nerves': {
    來源: e('下位肋間神經，即第 7 至第 11 胸神經（T7–T11）的前支，自肋間隙向下進入腹壁', 'The lower intercostal nerves, the ventral rami of T7 to T11, which pass from the intercostal spaces into the abdominal wall'),
    走向: e('越過肋弓後行於腹內斜肌與腹橫肌之間的平面，向前走向腹直肌鞘，穿入腹直肌後出前鞘成為前皮支', 'After crossing the costal margin they run in the plane between internal oblique and transversus abdominis toward the rectus sheath, enter the rectus muscle and pierce its front as anterior cutaneous branches'),
    主要分支: e('外側皮支（在腋中線附近穿出）、前皮支與肌支', 'Lateral cutaneous branches (emerging near the midaxillary line), anterior cutaneous branches and muscular branches'),
    支配範圍: e('運動支配腹外斜肌、腹內斜肌、腹橫肌與腹直肌；感覺支配前外側腹壁的皮膚（臍周為第 10 胸神經區）與壁層腹膜', 'Motor to external oblique, internal oblique, transversus abdominis and rectus abdominis; sensory to the skin of the anterolateral abdominal wall (the umbilical region is T10) and the parietal peritoneum'),
  },
  'cervical constriction of esophagus': {
    位置: e('食道的第一個狹窄處，位於食道起始部，約在第 6 頸椎高度、環狀軟骨下緣，也就是咽與食道的交界', 'The first constriction of the esophagus, at its beginning at about the level of C6 behind the lower border of the cricoid cartilage, where the pharynx becomes the esophagus'),
    毗鄰: e('由環咽肌圍成，前方為環狀軟骨與氣管，兩側為甲狀腺側葉與頸總動脈，後方為椎前筋膜與頸椎', 'Formed by the cricopharyngeus; the cricoid cartilage and trachea lie in front, the thyroid lobes and common carotid arteries at the sides and the prevertebral fascia and cervical spine behind'),
    臨床意義: e('是食道最窄的部位之一；吞下的異物（如魚骨、硬幣）與內視鏡、鼻胃管最容易卡在這裡，穿孔也最常發生於此', 'One of the narrowest parts of the esophagus; swallowed foreign bodies, endoscopes and nasogastric tubes most often lodge here, and perforation is commonest at this level'),
  },
  'thoracic (broncho-aortic) constriction of esophagus': {
    位置: e('食道的第二個狹窄處，位於胸段，約在第 4 至第 5 胸椎高度（胸骨角附近），由主動脈弓與左主支氣管從前方跨過食道所造成', 'The second constriction of the esophagus, in its thoracic part at about T4 to T5 near the sternal angle, produced where the aortic arch and the left main bronchus cross in front of it'),
    毗鄰: e('前方為主動脈弓與左主支氣管，後方為胸椎，左側為降主動脈的起始部', 'In front are the aortic arch and left main bronchus, behind are the thoracic vertebrae, and to the left is the beginning of the descending aorta'),
    臨床意義: e('由外部結構壓迫形成，異物容易滯留；左心房增大時也可能從前方壓迫此處，吞鋇檢查可見壓跡', 'The narrowing is caused by pressure from outside, so foreign bodies may lodge here; an enlarged left atrium can also press on the esophagus here, shown as an indentation on a barium swallow'),
  },
  'diaphragmatic (esophagogastric) constriction of esophagus': {
    位置: e('食道的第三個狹窄處，位於食道穿過橫膈食道裂孔之處，約在第 10 胸椎高度', 'The third constriction of the esophagus, where it passes through the esophageal hiatus of the diaphragm at about the level of T10'),
    毗鄰: e('由橫膈右腳肌束環繞形成，下方緊接胃的賁門，上方為胸段食道；前後有迷走神經的前幹與後幹伴行', 'Formed by the encircling fibres of the right crus of the diaphragm, with the cardia of the stomach immediately below and the thoracic esophagus above; the anterior and posterior vagal trunks accompany it'),
    臨床意義: e('膈腳肌束的收縮可使此處變窄；食道裂孔疝時胃的上部經此裂孔進入胸腔', 'Contraction of the crural muscle fibres can narrow this site; in a hiatal hernia the upper stomach passes up through this opening into the thorax'),
  },
  'cricopharyngeus (upper esophageal sphincter)': {
    起點: e('環狀軟骨兩側的外面，是下咽縮肌最下方、肌束水平走行的部分', 'The outer sides of the cricoid cartilage; it is the lowest, horizontally running part of the inferior pharyngeal constrictor'),
    止點: e('肌束環繞咽的後壁，於後方的咽縫相接，下緣與食道上端的環肌層相續', 'Its fibres wrap around the back of the pharynx and meet at the pharyngeal raphe, while its lower border continues into the circular muscle of the upper esophagus'),
    作用: e('平時保持收縮，關閉食道入口以防空氣吸入與食物逆流；吞嚥時放鬆讓食團通過。它與上方斜行的甲咽部之間有一個肌束較薄的三角區，是咽食道憩室的好發處', 'Normally held contracted to close the entrance of the esophagus against air and reflux, and relaxing in swallowing to let the bolus pass; between it and the obliquely running thyropharyngeal part above lies a thin triangular gap, the usual site of a pharyngo-esophageal diverticulum'),
    神經支配: e('迷走神經（經咽神經叢與喉返神經）', 'Vagus nerve, through the pharyngeal plexus and the recurrent laryngeal nerve'),
    血液供應: e('甲狀腺下動脈與上行咽動脈的咽支', 'Pharyngeal branches of the inferior thyroid and ascending pharyngeal arteries'),
  },
  'lower esophageal sphincter': {
    位置: e('食道最下端數公分，位於橫膈食道裂孔附近，在食道與胃交界處（賁門）的上方', 'The last few centimetres of the esophagus, around the esophageal hiatus just above the esophagogastric junction (cardia)'),
    組成: e('屬生理性括約肌，沒有明顯的獨立肌環：由食道下端環肌層本身的張力、橫膈右腳的外在夾壓、食道與胃之間的銳角（賁門切跡），以及黏膜皺襞共同形成', 'A physiological rather than an anatomical sphincter, with no distinct muscle ring; it is produced by the tone of the circular muscle of the lower esophagus, the external pinch of the right crus of the diaphragm, the acute angle between esophagus and stomach (the cardiac notch) and the mucosal folds'),
    血液供應: e('左胃動脈與下膈動脈的食道支', 'Esophageal branches of the left gastric and inferior phrenic arteries'),
    神經支配: e('迷走神經（含促使放鬆的抑制性纖維與增強收縮的膽鹼性纖維）與交感神經，並有腸神經系統參與', 'Vagus nerves (inhibitory fibres that relax it and cholinergic fibres that increase its tone), sympathetic nerves and the enteric nervous system'),
    作用: e('平時維持關閉，吞嚥時鬆弛讓食團進入胃，防止胃酸逆流入食道；功能不全造成胃食道逆流，過度不鬆弛則為弛緩不能', 'Stays closed at rest and relaxes in swallowing to admit the bolus to the stomach, preventing acid reflux into the esophagus; failure of the barrier causes reflux, and failure to relax causes achalasia'),
  },
  'phrenico-esophageal ligament': {
    附著: e('由橫膈下面的筋膜向上延伸、穿過食道裂孔而形成的彈性結締組織膜，分成上下兩層，附於食道壁約在賁門上方', 'An elastic connective tissue membrane formed by the fascia on the underside of the diaphragm passing up through the esophageal hiatus, splitting into upper and lower leaves that attach to the esophageal wall a little above the cardia'),
    毗鄰: e('包繞食道下端，外側是橫膈右腳肌束圍成的食道裂孔邊緣，下方續接胃賁門周圍的腹膜與腹內筋膜', 'It surrounds the lower esophagus; outside it lie the margins of the esophageal hiatus formed by the right crus, and below it continues with the peritoneum and fascia around the cardia'),
    作用: e('把食道下端固定在裂孔上，同時容許食道在吞嚥與呼吸時上下滑動；此膜鬆弛或變薄是造成食道裂孔疝的原因之一', 'Anchors the lower esophagus to the hiatus while allowing it to slide up and down with swallowing and breathing; laxity or thinning of this membrane is one cause of hiatal hernia'),
  },
  'splenocolic ligament': {
    附著: e('腹膜皺襞，連於脾的下極與結腸左曲（脾曲）之間', 'A fold of peritoneum extending between the lower pole of the spleen and the left colic (splenic) flexure of the colon'),
    毗鄰: e('位於脾的下端與結腸左曲之間，鄰近膈結腸韌帶與胃結腸韌帶的左端', 'Lies between the lower end of the spleen and the left colic flexure, near the phrenicocolic ligament and the left end of the gastrocolic ligament'),
    作用: e('輔助把脾的下端與結腸左曲相連；在左側結腸游離手術中過度牽拉可撕裂脾被膜而造成出血', 'Helps link the lower end of the spleen to the left colic flexure; excessive traction in mobilising the left colon can tear the splenic capsule and cause bleeding'),
  },
  'white ramus communicans': {
    來源: e('第 1 胸神經至第 2 腰神經（T1–L2）脊神經前支發出的短支，含有髓鞘的交感節前纖維；這些節段才有，其他節段的脊神經沒有白交通支', 'A short branch of the ventral ramus of each spinal nerve from T1 to L2, carrying myelinated sympathetic preganglionic fibres; only these segments have white rami'),
    走向: e('由脊神經前支向前走到同節段的交感神經節，連到交感神經幹；因含髓鞘纖維而呈白色', 'Passes forward from the ventral ramus of the spinal nerve to the sympathetic ganglion of the same segment, joining the sympathetic trunk; it appears white because its fibres are myelinated'),
    主要分支: e('沒有獨立命名的分支；節前纖維進入交感神經幹後，可在同節神經節交換神經元、上行或下行到其他節段交換，或不交換而穿出成為內臟神經', 'No separately named branches; once in the sympathetic trunk the preganglionic fibres may synapse in the ganglion of the same level, ascend or descend to synapse at other levels, or pass through without synapsing to form splanchnic nerves'),
    支配範圍: e('把交感節前纖維送入交感神經幹，並帶回內臟感覺纖維；節後纖維再經灰交通支回到脊神經，分布到體壁的汗腺、豎毛肌與血管', 'Carries preganglionic fibres into the sympathetic trunk and visceral afferent fibres back out; the postganglionic fibres return to the spinal nerve through grey rami to supply the sweat glands, arrector pili muscles and blood vessels of the body wall'),
  },
  'axillary nodes': {
    位置: e('位於腋窩的脂肪組織內，沿腋動脈與腋靜脈及其分支分布，上方到鎖骨下方，下方到第 6 肋高度', 'Lie in the fat of the axilla along the axillary artery and vein and their branches, from just below the clavicle down to about the level of the sixth rib'),
    組成: e('分為前群（胸肌群，沿胸外側血管）、後群（肩胛下群）、外側群（沿腋靜脈）、中央群（在腋窩深部脂肪中）與尖群（腋窩頂端、鎖骨下方）五群，淋巴由前、後、外側群依序流向中央群，再到尖群', 'Five groups: anterior (pectoral, along the lateral thoracic vessels), posterior (subscapular), lateral (along the axillary vein), central (in the deep axillary fat) and apical (at the top of the axilla below the clavicle); the anterior, posterior and lateral groups drain to the central group and then to the apical group'),
    引流範圍: e('上肢、胸壁與乳房的外側部分及中央部分、上腹壁（臍以上）與背部上部的皮膚與淺層組織', 'The upper limb, the lateral and central parts of the breast and the chest wall, and the skin and superficial tissues of the upper abdominal wall (above the umbilicus) and upper back'),
    臨床意義: e('輸出淋巴管匯成鎖骨下淋巴幹；乳癌常最先轉移到腋淋巴結，前哨淋巴結切片與腋淋巴結廓清手術可能傷及胸長神經、胸背神經與肋間臂神經', 'Efferents form the subclavian lymphatic trunk; breast cancer commonly spreads first to these nodes, and sentinel biopsy or axillary clearance can endanger the long thoracic, thoracodorsal and intercostobrachial nerves'),
  },
  'parasternal nodes': {
    位置: e('位於胸骨兩側的肋間隙前部，沿內乳動脈與靜脈排列，在胸內筋膜的外面', 'Lie in the front of the intercostal spaces beside the sternum, along the internal thoracic artery and vein, outside the endothoracic fascia'),
    組成: e('左右各一串小淋巴結，每個肋間隙約有一至數個', 'A chain of small nodes on each side, with one or a few in each intercostal space'),
    引流範圍: e('乳房內側部（以及部分外側部）、前胸壁與前外側胸壁的深層、臍以上的前腹壁、橫膈上面與肝的上面（經橫膈的淋巴管）', 'The medial (and part of the lateral) breast, the deep tissues of the anterior chest wall, the anterior abdominal wall above the umbilicus, the upper surface of the diaphragm and the upper surface of the liver through diaphragmatic lymphatics'),
    臨床意義: e('輸出淋巴管匯成支氣管縱隔淋巴幹，再注入胸管或右淋巴管；乳癌經此途徑轉移到縱隔，且左右乳房的淋巴可經中線相互溝通', 'Efferents form the bronchomediastinal trunk, which ends in the thoracic duct or the right lymphatic duct; breast cancer can spread to the mediastinum by this route, and lymph from the two breasts can cross the midline'),
  },
  'esophageal branch of left inferior phrenic artery': {
    來源: e('左下膈動脈的小分支，下膈動脈多直接起自腹主動脈（有時起自腹腔幹）', 'A small branch of the left inferior phrenic artery, which usually arises directly from the abdominal aorta (sometimes from the celiac trunk)'),
    走向: e('在橫膈下面接近食道裂孔處發出，沿橫膈向上走到食道的腹段', 'Arises on the underside of the diaphragm near the esophageal hiatus and runs upward along the diaphragm to the abdominal part of the esophagus'),
    主要分支: e('細小的食道壁分支，不另有命名的分支', 'Small twigs to the esophageal wall with no named branches'),
    供應範圍: e('食道腹段與下端，並與左胃動脈的食道支相吻合', 'The abdominal and lowest part of the esophagus, anastomosing with the esophageal branch of the left gastric artery'),
  },
  "hepatorenal recess (morison's pouch)": {
    位置: e('位於右肝葉下面與右腎、右腎上腺之間的腹膜隱窩，在腹膜腔上腹部的後下方', 'A peritoneal recess between the undersurface of the right lobe of the liver and the right kidney and suprarenal gland, in the posterior part of the upper abdominal peritoneal cavity'),
    邊界: e('前上方為肝右葉與膽囊；後方為右腎、右腎上腺前面的壁層腹膜；下方向右結腸旁溝與結腸右曲開放；上方為冠狀韌帶的下層', 'In front and above lie the right lobe of the liver and the gallbladder; behind is the parietal peritoneum over the right kidney and suprarenal gland; below it opens into the right paracolic gutter near the hepatic flexure; above is the lower layer of the coronary ligament'),
    內容物: e('只有潛在腔隙與少量漿液；經網膜孔與小囊相通，向上與右膈下隱窩相通', 'Only a potential space with a little serous fluid; it communicates with the lesser sac through the omental foramen and with the right subphrenic recess above'),
    臨床意義: e('平躺時是腹膜腔最低的部位之一，腹腔內出血或積液最先積聚於此，所以創傷超音波首先檢查這個位置；也是膿液積聚的好發處', 'The most dependent part of the peritoneal cavity when lying supine, so intraperitoneal blood or fluid collects here first and it is the first place examined on trauma ultrasound; also a common site for pus to collect'),
  },
  'peritoneum': {
    位置: e('襯於腹腔與骨盆腔壁並包被腹內器官的漿膜，分壁層與臟層，兩層之間為腹膜腔', 'The serous membrane lining the walls of the abdominal and pelvic cavities and covering the abdominal organs, in parietal and visceral layers enclosing the peritoneal cavity'),
    組成: e('表面為單層間皮細胞，下方有薄層結締組織；壁層反折成繫膜、網膜與韌帶，把器官固定在腹壁上，並成為血管、神經與淋巴管通過的途徑', 'A single layer of mesothelial cells on a thin layer of connective tissue; the parietal layer reflects as mesenteries, omenta and ligaments that attach organs to the wall and carry their vessels, nerves and lymphatics'),
    血液供應: e('壁層來自鄰近腹壁的動脈（肋間、肋下、腰、下腹壁與旋髂動脈）；臟層來自所覆蓋器官的動脈', 'The parietal layer from arteries of the adjacent wall (intercostal, subcostal, lumbar, inferior epigastric and circumflex iliac arteries); the visceral layer from the arteries of the organ it covers'),
    神經支配: e('壁層由體神經（肋間、肋下與腰神經，膈部為膈神經）支配，疼痛定位明確；臟層由自主神經的內臟感覺纖維支配，對牽拉敏感而定位模糊', 'The parietal layer by somatic nerves (intercostal, subcostal and lumbar, with the phrenic nerve for the diaphragmatic part), giving well localised pain; the visceral layer by visceral afferents of the autonomic nerves, sensitive to stretch and poorly localised'),
    作用: e('分泌漿液使器官互相滑動、限制感染擴散，並能吸收液體（腹膜透析的原理）', 'Secretes fluid so that organs glide on one another, helps to limit spread of infection and can absorb fluid, which is the basis of peritoneal dialysis'),
  },
  'anterior wall of rectus sheath': {
    附著: e('腹直肌鞘的前壁，在弓狀線以上由腹外斜肌腱膜與腹內斜肌腱膜的前層組成；弓狀線以下三層腱膜（腹外斜肌、腹內斜肌、腹橫肌）都在腹直肌前方通過', 'The front wall of the rectus sheath; above the arcuate line it is formed by the external oblique aponeurosis and the anterior layer of the internal oblique aponeurosis, and below the arcuate line all three aponeuroses (external oblique, internal oblique and transversus abdominis) pass in front of the rectus'),
    毗鄰: e('在腹直肌的腱劃處與肌肉緊密相連，其他部位容易分離；內側在中線形成白線，外側緣為半月線', 'It is firmly attached to the rectus at the tendinous intersections but separates easily elsewhere; medially it forms the linea alba in the midline and its lateral edge is the semilunar line'),
    作用: e('包被腹直肌，使肌肉保持在位並傳導腹壁肌肉的力量；前壁的完整性對腹壁手術的縫合十分重要', 'Encloses the rectus muscle, keeping it in place and transmitting the pull of the other abdominal wall muscles; the integrity of the front wall matters for closing abdominal incisions'),
  },
  'posterior wall of rectus sheath': {
    附著: e('腹直肌鞘的後壁，在弓狀線以上由腹內斜肌腱膜的後層與腹橫肌腱膜組成；在肋弓以上沒有後壁，腹直肌直接貼在第 5 至第 7 肋軟骨上', 'The back wall of the rectus sheath; above the arcuate line it is formed by the posterior layer of the internal oblique aponeurosis and the transversus abdominis aponeurosis, and above the costal margin it is absent so the rectus lies directly on the 5th to 7th costal cartilages'),
    毗鄰: e('下緣呈弧形游離，即弓狀線，約在臍與恥骨之間的中點；此線以下沒有腱膜組成的後壁，腹直肌直接貼在腹橫筋膜上，腹壁下動脈與靜脈在此進入腹直肌後面', 'Its lower edge is a free curved margin, the arcuate line, about midway between the umbilicus and the pubis; below it the rectus rests directly on the transversalis fascia, and the inferior epigastric vessels enter the back of the muscle there'),
    作用: e('隔開腹直肌與腹腔，在弓狀線以上為腹壁提供後方的強度；後壁缺如處較易發生疝', 'Separates the rectus from the abdominal cavity and gives strength to the back of the wall above the arcuate line; the lower part, where the wall is absent, is more prone to hernia'),
  },
  'gastric canal': {
    位置: e('沿胃小彎、由賁門通向幽門的縱行溝道，位於胃的右緣內面', 'A longitudinal channel along the lesser curvature on the inside of the right border of the stomach, leading from the cardia to the pylorus'),
    組成: e('由小彎處數條縱行的黏膜皺襞圍成，皺襞在此較固定，不像胃體其他部位那樣在胃脹滿時完全展平', 'Bounded by several longitudinal mucosal folds along the lesser curvature, which are more fixed here and do not flatten completely when the stomach is distended as the other rugae do'),
    作用: e('液體可沿此溝道直接由食道下端流向幽門，不需先進入胃底與胃體的大腔', 'Allows liquids to run along this channel from the lower esophagus toward the pylorus without first filling the main cavity of the fundus and body'),
  },
  'subphrenic recess': {
    位置: e('位於橫膈與肝上面之間的腹膜腔間隙，被鐮狀韌帶分為左右兩部分', 'The part of the peritoneal cavity between the diaphragm and the upper surface of the liver, divided into right and left parts by the falciform ligament'),
    邊界: e('上方為橫膈下面的壁層腹膜；下方為肝的膈面；後方受冠狀韌帶限制（其內側的裸區無腹膜）；右側與肝腎隱窩相通', 'Above is the parietal peritoneum under the diaphragm and below is the diaphragmatic surface of the liver; behind it is limited by the coronary ligament (the bare area within it has no peritoneum); on the right it communicates with the hepatorenal recess'),
    內容物: e('只有潛在腔隙與少量漿液，沒有器官', 'Only a potential space with a little serous fluid and no organs'),
    臨床意義: e('腹腔感染的液體或膿液可積聚在此成為膈下膿瘍，刺激橫膈可引起肩尖的牽涉痛（膈神經 C3–C5）', 'Infected fluid or pus from the abdomen can collect here as a subphrenic abscess, and irritation of the diaphragm can cause referred pain at the shoulder tip (phrenic nerve C3 to C5)'),
  },
  'paracolic gutters': {
    位置: e('升結腸與降結腸外側、結腸與腹側壁壁層腹膜之間的縱行淺溝，左右各一', 'The shallow longitudinal grooves lateral to the ascending and descending colon, between the colon and the parietal peritoneum of the lateral abdominal wall, one on each side'),
    邊界: e('內側為升結腸或降結腸，外側為腹側壁的壁層腹膜；右側較寬，向上通肝腎隱窩，向下通骨盆；左側上方被膈結腸韌帶部分阻隔', 'The ascending or descending colon is medial and the parietal peritoneum of the lateral abdominal wall is lateral; the right gutter is wider, communicating above with the hepatorenal recess and below with the pelvis, while on the left the phrenicocolic ligament partly blocks the way upward'),
    內容物: e('只有潛在腔隙與少量漿液', 'Only a potential space with a little serous fluid'),
    臨床意義: e('腹腔內的液體、膿液或血液可沿結腸旁溝在骨盆與膈下之間擴散；右側較通暢，闌尾炎穿孔的膿液可由此上行至肝下與膈下', 'Fluid, pus or blood in the peritoneal cavity can spread along the gutters between the pelvis and the subphrenic space; the right is more open, so pus from a perforated appendix can pass up to the subhepatic and subphrenic regions'),
  },
  'preperitoneal (properitoneal) space': {
    位置: e('位於腹橫筋膜與壁層腹膜之間的疏鬆結締組織層，在前下腹壁特別明顯，向下通到恥骨後方', 'The layer of loose connective tissue between the transversalis fascia and the parietal peritoneum, most obvious on the lower anterior abdominal wall and extending down behind the pubis'),
    邊界: e('前方為腹橫筋膜，後方為壁層腹膜；下方續接恥骨後間隙與膀胱前間隙', 'The transversalis fascia lies in front and the parietal peritoneum behind; below, it continues into the retropubic and prevesical spaces'),
    內容物: e('含不等量的腹膜外脂肪、結締組織與淋巴管，並有膀胱上部、臍正中韌帶等結構位於其中或緊貼其後', 'Contains a variable amount of extraperitoneal fat, connective tissue and lymphatics, with the upper bladder and the median umbilical ligament lying in or against it'),
    臨床意義: e('是腹腔鏡腹股溝疝修補的手術面，從腹膜外將網片放在肌恥骨孔前方而不進入腹膜腔；血腫與尿液外漏可在此間隙擴散', 'The operating plane for laparoscopic inguinal hernia repair, in which mesh is placed over the myopectineal orifice without entering the peritoneal cavity; blood and urine can spread within this space'),
  },
  'ureterovesical junction (entrance to bladder)': {
    位置: e('輸尿管穿入膀胱壁的位置，位於膀胱底的後外側角，輸尿管斜行穿過膀胱壁一小段後開口於膀胱內面的輸尿管口', 'Where the ureter enters the bladder wall at the posterolateral corner of the base of the bladder, running obliquely through the wall for a short distance before opening at the ureteric orifice on the inner surface'),
    組成: e('輸尿管壁內段的平滑肌與膀胱三角的肌層相接；壁內段被膀胱壁壓扁，並且膀胱充盈時管腔更被壓閉，形成瓣狀活門，是輸尿管的第三個狹窄處', 'The smooth muscle of the intramural ureter blends with the muscle of the trigone; the intramural part is flattened by the bladder wall and compressed further when the bladder fills, forming a flap valve, and it is the third constriction of the ureter'),
    毗鄰: e('男性在此被輸精管從上方越過，後方有精囊；女性在此位於陰道側穹隆的前外側，上方有子宮動脈越過', 'In men the vas deferens crosses over it and the seminal vesicle lies behind; in women it lies anterolateral to the lateral vaginal fornix and is crossed above by the uterine artery'),
    血液供應: e('膀胱上動脈與膀胱下動脈的輸尿管支', 'Ureteric branches of the superior and inferior vesical arteries'),
    作用: e('讓尿液單向由輸尿管流入膀胱，並在膀胱收縮時被壓閉以防尿液逆流到輸尿管；腎結石常卡在此狹窄處，瓣膜功能不全則造成膀胱輸尿管逆流', 'Lets urine pass one way from ureter to bladder and is compressed shut when the bladder contracts to prevent reflux; kidney stones often lodge at this narrowing, and a faulty valve causes vesicoureteric reflux'),
  },
});
CARD_EXTRAS['lesser sac (omental bursa)'] = CARD_EXTRAS['lesser sac'];
// PA1: left/right aliases of the ureterovesical junction card (defined above)
CARD_EXTRAS['left ureterovesical junction'] = CARD_EXTRAS['ureterovesical junction (entrance to bladder)'];
CARD_EXTRAS['right ureterovesical junction'] = CARD_EXTRAS['ureterovesical junction (entrance to bladder)'];
CARD_EXTRAS['hepatorenal recess'] = CARD_EXTRAS["hepatorenal recess (morison's pouch)"];
CARD_EXTRAS['superficial perineal fascia'] = CARD_EXTRAS["colles' fascia (superficial perineal fascia)"];
CARD_EXTRAS['cricopharyngeus'] = CARD_EXTRAS['cricopharyngeus (upper esophageal sphincter)'];
CARD_EXTRAS['preperitoneal space'] = CARD_EXTRAS['preperitoneal (properitoneal) space'];
// ===== AB1 end =====

// ===== CA3 begin: abdominal grade-C items: gonadal and sacral vessels, cisterna chyli, lumbar sympathetic ganglion, nerves and plexuses, perirenal fat, extraperitoneal fascia, ureteropelvic junction, transpyloric plane, peritoneal layers and spaces (card batch CA3). Standard anatomy only; a field we are not sure of stays out. =====
Object.assign(CARD_EXTRAS, {
  'ovarian artery': {
    來源: e('腹主動脈前外側壁，在腎動脈起點稍下方（約第二腰椎高度）發出，左右各一', 'The anterolateral wall of the abdominal aorta just below the renal arteries (about L2), one on each side'),
    走向: e('在腹膜後沿腰大肌前面斜向外下行，在前方越過輸尿管與外髂血管，於骨盆緣進入骨盆，行於卵巢懸韌帶內，經卵巢繫膜到達卵巢', 'Descends obliquely outward behind the peritoneum on psoas major, crosses in front of the ureter and the external iliac vessels, enters the pelvis at the brim and runs in the suspensory ligament of the ovary to reach the ovary through the mesovarium'),
    主要分支: e('輸尿管支、卵巢支與輸卵管支；卵巢支與子宮動脈的卵巢支在闊韌帶內互相吻合', 'Ureteric, ovarian and tubal branches; the ovarian branches anastomose with the ovarian branch of the uterine artery in the broad ligament'),
    供應範圍: e('卵巢、輸卵管外側部與輸尿管腹部；與子宮動脈的吻合使子宮上部與卵巢有雙重血源', 'The ovary, the lateral part of the uterine tube and the abdominal ureter; the anastomosis with the uterine artery gives the ovary and upper uterus a double supply'),
  },
  'median sacral artery': {
    來源: e('腹主動脈後壁，在分叉處稍上方（約第四腰椎高度）發出的細小不成對動脈', 'A slender unpaired branch from the back of the abdominal aorta just above its bifurcation (about L4)'),
    走向: e('沿第四、第五腰椎與薦骨、尾骨的前面正中下行，左總髂靜脈在其前方越過', 'Descends in the midline in front of the lower lumbar vertebrae, the sacrum and the coccyx, with the left common iliac vein crossing in front of it'),
    主要分支: e('最下腰動脈（到第五腰椎）、薦支（與外側薦動脈吻合）與到直腸後壁的小支', 'The lowest lumbar arteries to L5, sacral branches that anastomose with the lateral sacral arteries, and small branches to the back of the rectum'),
    供應範圍: e('下部腰椎、薦骨與尾骨及其周圍組織，以及直腸後壁的一小部分', 'The lower lumbar vertebrae, the sacrum and coccyx with the tissue around them, and a small part of the back of the rectum'),
  },
  'gonadal vein': {
    來源: e('男性由蔓狀靜脈叢匯成睪丸靜脈，女性由卵巢靜脈叢匯成卵巢靜脈，左右各一', 'In the male the testicular vein forms from the pampiniform plexus, in the female the ovarian vein from the ovarian plexus, one on each side'),
    走向: e('在腹膜後沿腰大肌前面、輸尿管前方上行；右側在腎靜脈下方以銳角注入下腔靜脈，左側以直角注入左腎靜脈', 'Ascends behind the peritoneum in front of psoas major and the ureter; the right vein opens into the inferior vena cava below the renal vein at an acute angle, the left into the left renal vein at a right angle'),
    主要分支: e('輸尿管小支，並接收來自生殖腺與附睪（或卵巢與輸卵管）的屬支', 'Small ureteric tributaries, together with the tributaries from the testis and epididymis, or from the ovary and uterine tube'),
    引流範圍: e('睪丸與附睪，或卵巢、輸卵管與子宮上部；左側較長，回流到壓力較高的腎靜脈，所以左側精索靜脈曲張較常見', 'The testis and epididymis, or the ovary, uterine tube and upper uterus; the left vein is longer and drains into the higher-pressure renal vein, so varicocele is commoner on the left'),
  },
  'cisterna chyli': {
    來源: e('由左右腰幹與腸幹匯合而成的膨大淋巴囊', 'The dilated lymphatic sac formed by the union of the right and left lumbar trunks and the intestinal trunk'),
    走向: e('位於第一、第二腰椎體前方，主動脈右側，在右膈腳的後面；向上續為胸管，經主動脈裂孔進入胸腔', 'Lies in front of the bodies of L1 and L2 to the right of the aorta and behind the right crus of the diaphragm; it continues upward as the thoracic duct, which passes through the aortic hiatus into the thorax'),
    主要分支: e('接受左右腰幹與腸幹；有時也接受下位肋間淋巴管', 'Receives the right and left lumbar trunks and the intestinal trunk, sometimes also the lymphatics of the lower intercostal spaces'),
    引流範圍: e('橫膈以下全身的淋巴：下肢、骨盆、腹壁與腹部內臟；經胸管注入左靜脈角', 'Lymph from the whole body below the diaphragm: the lower limbs, pelvis, abdominal wall and abdominal organs, which then reaches the left venous angle through the thoracic duct'),
  },
  'inferior mesenteric ganglion': {
    來源: e('腰內臟神經的交感節前纖維（約來自 L1–L2 脊髓節段）與中腸繫膜叢，在此交換神經元', 'Receives sympathetic preganglionic fibres through the lumbar splanchnic nerves (roughly cord segments L1–L2) and the intermesenteric plexus, and synapses here'),
    走向: e('位於腹主動脈前方、下腸繫膜動脈起點處（約第三腰椎），包埋在下腸繫膜叢內，屬椎前神經節', 'A prevertebral ganglion lying in front of the abdominal aorta at the origin of the inferior mesenteric artery (about L3), embedded in the inferior mesenteric plexus'),
    主要分支: e('節後纖維沿左結腸動脈、乙狀結腸動脈與上直腸動脈的分支走向後腸，並有纖維經下腹神經加入下腹下神經叢', 'Postganglionic fibres follow the left colic, sigmoid and superior rectal arteries to the hindgut, and others pass through the hypogastric nerves to the pelvic plexus'),
    支配範圍: e('遠端三分之一橫結腸、降結腸、乙狀結腸與直腸上部的血管與腸壁（抑制蠕動、使血管收縮），部分經下腹神經到骨盆器官；骨盆內臟神經的副交感纖維路過此處但不在此交換神經元', 'The vessels and wall of the distal third of the transverse colon, the descending and sigmoid colon and upper rectum (inhibiting motility and constricting vessels), with some fibres reaching the pelvic organs through the hypogastric nerves; parasympathetic fibres of the pelvic splanchnic nerves pass through without synapsing'),
  },
  'lumbar splanchnic nerves': {
    來源: e('腰部交感神經幹的節前纖維，起於約第一、第二腰脊髓節段的側角，穿過神經節而不換神經元；通常有二至四對（L1–L4）', 'Preganglionic sympathetic fibres that pass through the lumbar sympathetic trunk without synapsing, arising from the lateral horn of about L1–L2; there are usually two to four pairs (L1–L4)'),
    走向: e('由腰交感神經幹向內側發出，沿腰椎體前外側向前內側走（右側經下腔靜脈後方），加入主動脈叢、下腸繫膜叢（及其神經節）與上腹下神經叢', 'Leave the lumbar sympathetic trunk medially and run forward and medially along the sides of the lumbar vertebral bodies (on the right behind the inferior vena cava) to join the aortic plexus, the inferior mesenteric plexus (and its ganglion) and the superior hypogastric plexus'),
    主要分支: e('上方的幾條加入主動脈叢，中間一條加入下腸繫膜叢，最下一條加入上腹下神經叢', 'The upper ones join the aortic plexus, a middle one the inferior mesenteric plexus, and the lowest one the superior hypogastric plexus'),
    支配範圍: e('後腸（遠端橫結腸到直腸上部）與骨盆內臟的交感支配：抑制腸蠕動、使血管收縮，並使膀胱頸與精管、精囊等收縮而參與射精', 'Sympathetic supply of the hindgut (distal transverse colon to upper rectum) and the pelvic organs: inhibits gut motility, constricts vessels and contracts the bladder neck, ductus deferens and seminal vesicle in ejaculation'),
  },
  'aortic plexus': {
    來源: e('腹腔叢向下延續，並接受腰內臟神經與迷走神經的纖維', 'The downward continuation of the celiac plexus, which also receives the lumbar splanchnic nerves and fibres of the vagus nerve'),
    走向: e('包繞腹主動脈的前面與兩側，由上腸繫膜動脈起點一直到主動脈分叉；其位於上、下腸繫膜動脈之間的部分稱中腸繫膜叢，向下續為上腹下神經叢', 'Surrounds the front and sides of the abdominal aorta from the origin of the superior mesenteric artery to its bifurcation; the part between the origins of the superior and inferior mesenteric arteries is the intermesenteric plexus, and it continues below as the superior hypogastric plexus'),
    主要分支: e('下腸繫膜叢、睪丸（或卵巢）神經叢、腎與輸尿管神經叢、總髂神經叢，以及上腹下神經叢', 'The inferior mesenteric plexus, the testicular or ovarian plexus, plexuses to the kidney and ureter, the common iliac plexuses, and the superior hypogastric plexus'),
    支配範圍: e('腹主動脈及其分支的血管運動，並傳送到生殖腺、腎與輸尿管、後腸和骨盆器官的自主神經纖維', 'Vasomotor control of the aorta and its branches, and autonomic fibres to the gonads, kidneys and ureters, hindgut and pelvic organs'),
  },
  'superior mesenteric plexus': {
    來源: e('腹腔叢與主動脈腎神經節向下延續而成，並含迷走神經的副交感纖維', 'Continuation of the celiac plexus and aorticorenal ganglion, also carrying parasympathetic fibres of the vagus nerve'),
    走向: e('在上腸繫膜動脈起點處包繞該動脈，內含上腸繫膜神經節，隨動脈進入腸繫膜', 'Surrounds the superior mesenteric artery from its origin, contains the superior mesenteric ganglion, and accompanies the artery into the mesentery'),
    主要分支: e('沿空腸動脈、迴腸動脈、迴結腸動脈、右結腸動脈與中結腸動脈形成的血管周圍神經叢', 'Perivascular plexuses along the jejunal, ileal, ileocolic, right colic and middle colic arteries'),
    支配範圍: e('中腸的小腸、升結腸與近端三分之二橫結腸，以及胰頭的一部分；交感抑制蠕動並使血管收縮，副交感促進分泌與蠕動；內臟痛覺經胸內臟神經傳到約 T9–T10，表現為臍周痛', 'The midgut: small intestine, ascending colon and proximal two thirds of the transverse colon, with part of the pancreatic head; sympathetic fibres inhibit motility and constrict vessels, parasympathetic fibres promote secretion and motility; visceral pain travels with the thoracic splanchnic nerves to about T9–T10 and is felt around the umbilicus'),
  },
  'intermesenteric plexus': {
    來源: e('主動脈叢的一部分，由腹腔叢與腰內臟神經的纖維組成', 'Part of the abdominal aortic plexus, formed from fibres of the celiac plexus and the lumbar splanchnic nerves'),
    走向: e('在腹主動脈前面與兩側，上起上腸繫膜動脈起點，下至下腸繫膜動脈起點，連接兩處的上、下腸繫膜叢', 'Lies on the front and sides of the abdominal aorta from the origin of the superior mesenteric artery to that of the inferior mesenteric artery, linking the two mesenteric plexuses'),
    主要分支: e('發出到睪丸（或卵巢）神經叢、輸尿管神經叢與下腸繫膜叢的纖維，向下續為上腹下神經叢', 'Gives fibres to the testicular or ovarian plexus, the ureteric plexus and the inferior mesenteric plexus, and continues below as the superior hypogastric plexus'),
    支配範圍: e('主動脈壁、生殖腺、輸尿管，以及經下腸繫膜與上腹下神經叢到達的後腸與骨盆器官', 'The aortic wall, the gonads and ureters, and through the inferior mesenteric and superior hypogastric plexuses the hindgut and pelvic organs'),
  },
  'inferior mesenteric plexus': {
    來源: e('由中腸繫膜叢與主動脈叢分出，並接受腰內臟神經', 'Derived from the intermesenteric and aortic plexuses and receiving the lumbar splanchnic nerves'),
    走向: e('在下腸繫膜動脈起點（約第三腰椎）包繞該動脈，內含下腸繫膜神經節，隨左結腸動脈、乙狀結腸動脈與上直腸動脈向下', 'Surrounds the inferior mesenteric artery from its origin (about L3), contains the inferior mesenteric ganglion, and follows the left colic, sigmoid and superior rectal arteries downward'),
    主要分支: e('沿左結腸動脈、乙狀結腸動脈與上直腸動脈的血管周圍神經叢', 'Perivascular plexuses along the left colic, sigmoid and superior rectal arteries'),
    支配範圍: e('遠端三分之一橫結腸、降結腸、乙狀結腸與直腸上部；交感使血管收縮並抑制蠕動，副交感來自骨盆內臟神經，促進蠕動', 'The distal third of the transverse colon, the descending and sigmoid colon and the upper rectum; sympathetic fibres constrict vessels and inhibit motility, while parasympathetic fibres from the pelvic splanchnic nerves promote motility'),
  },
  'renal plexus': {
    來源: e('由腹腔叢、腹腔神經節、主動脈腎神經節、大內臟神經與小內臟神經、最小內臟神經及主動脈叢的纖維組成，另含少量迷走神經副交感纖維', 'Formed from fibres of the celiac plexus and ganglion, the aorticorenal ganglion, the greater, lesser and least splanchnic nerves and the aortic plexus, with a few parasympathetic fibres of the vagus nerve'),
    走向: e('包繞腎動脈，隨其分支從腎門進入腎臟', 'Surrounds the renal artery and enters the kidney with its branches through the hilum'),
    主要分支: e('沿腎動脈分支的血管周圍神經叢，並有分支到睪丸（或卵巢）神經叢與上段輸尿管', 'Perivascular plexuses along the branches of the renal artery, with branches to the testicular or ovarian plexus and the upper ureter'),
    支配範圍: e('腎血管（調節腎血流並影響腎素分泌）與腎盂、上段輸尿管；腎與輸尿管上段的痛覺經交感神經傳到約 T10–L1，表現為腰側到鼠蹊的絞痛', 'The renal vessels (regulating renal blood flow and influencing renin release), the renal pelvis and the upper ureter; pain from the kidney and upper ureter travels with sympathetic fibres to about T10–L1 and is felt from the loin toward the groin'),
  },
  'perirenal fat': {
    位置: e('位於腎被膜與腎筋膜之間，包住腎與腎上腺，並延伸入腎竇', 'Lies between the renal capsule and the renal fascia, enclosing the kidney and suprarenal gland and extending into the renal sinus'),
    組成: e('疏鬆的脂肪組織，也稱腎脂肪囊；腎筋膜外側另有腎旁脂肪，兩者以腎筋膜分隔', 'Loose fatty tissue, also called the fatty capsule of the kidney; the pararenal fat lies outside the renal fascia and is separated from it by that fascia'),
    毗鄰: e('內側緊貼腎被膜，外側為腎筋膜的前、後葉；腎筋膜在下方不閉合，所以脂肪向下與輸尿管周圍組織相通', 'Against the renal capsule on the inside and the anterior and posterior layers of the renal fascia on the outside; the fascia is not closed below, so the fat is continuous with the tissue around the ureter'),
    作用: e('固定腎並緩衝震動，使腎在呼吸時能小幅移動；極度消瘦時脂肪減少，可造成腎下垂', 'Holds the kidney in place and cushions it, allowing small movements with breathing; in marked weight loss the fat shrinks and the kidney can sag (nephroptosis)'),
  },
  'extraperitoneal fascia': {
    附著: e('位於腹橫筋膜與壁層腹膜之間的疏鬆結締組織層，含不等量的脂肪，從橫膈一直延伸到骨盆', 'The layer of loose connective tissue and variable fat between the transversalis fascia and the parietal peritoneum, extending from the diaphragm down into the pelvis'),
    毗鄰: e('在後腹壁形成腎周與腎旁的脂肪，並包裹腎、輸尿管與大血管；在前下腹壁形成恥骨後間隙與膀胱前間隙', 'On the posterior wall it forms the perirenal and pararenal fat that surrounds the kidney, ureter and great vessels; on the lower anterior wall it forms the retropubic and prevesical spaces'),
    作用: e('讓腹膜能在腹壁上滑動，也是腹膜外手術的進入層面；血液或尿液外漏可沿此層擴散', 'Lets the peritoneum slide over the wall and gives the plane for extraperitoneal surgery; blood or urine that leaks can spread along it'),
  },
  'ureteropelvic junction': {
    位置: e('腎盂向下變窄、接上輸尿管之處，約在第二腰椎高度、腎門下方', 'Where the renal pelvis narrows into the ureter, about the level of L2 just below the renal hilum'),
    組成: e('腎盂與輸尿管的移行區，管壁含黏膜、平滑肌與外膜，管徑明顯變窄；是輸尿管的第一個狹窄處', 'The transition between the renal pelvis and ureter, with mucosa, smooth muscle and adventitia and a marked narrowing in calibre; it is the first of the three constrictions of the ureter'),
    毗鄰: e('前方有腎靜脈與腎動脈的分支及腹膜；後方為腰大肌；右側前方鄰十二指腸降部', 'In front are the renal vessels and peritoneum, behind it lies psoas major, and on the right the descending part of the duodenum lies in front'),
    血液供應: e('腎動脈的輸尿管支與下極動脈', 'Ureteric branches of the renal artery and the polar arteries to the lower pole'),
    神經支配: e('腎神經叢；痛覺經交感神經傳到約 T10–L1', 'The renal plexus; pain travels with sympathetic fibres to about T10–L1'),
    作用: e('尿液由腎盂進入輸尿管的出口；結石易卡在此狹窄處，阻塞時造成腎盂積水', 'The outlet by which urine leaves the renal pelvis for the ureter; stones lodge at this narrowing, and obstruction causes hydronephrosis'),
  },
  'transpyloric plane': {
    位置: e('水平面，約在胸骨上切跡與恥骨聯合上緣的中點，約第一腰椎高度，通過第九肋軟骨前端', 'The horizontal plane about midway between the jugular notch and the upper border of the pubic symphysis, at about L1, passing through the front ends of the ninth costal cartilages'),
    組成: e('通過的結構有幽門、胰頸與門靜脈的形成處、上腸繫膜動脈起點、十二指腸空腸曲、兩側腎門（左側略高）與膽囊底；脊髓末端（脊髓圓錐）也約在此高度', 'It passes through the pylorus, the neck of the pancreas and the formation of the portal vein, the origin of the superior mesenteric artery, the duodenojejunal flexure, the hila of both kidneys (the left slightly higher) and the fundus of the gallbladder; the end of the spinal cord also lies about this level'),
    作用: e('腹部最常用的水平參考面，用來描述內臟的位置；站立與呼吸時內臟會上下移動，所以只是大概位置', 'The most useful horizontal reference plane of the abdomen for describing where organs lie; the organs shift with posture and breathing, so it gives only an approximate level'),
  },
  'peritoneal cavity': {
    位置: e('位於壁層腹膜與臟層腹膜之間的潛在腔隙，從橫膈下面延伸到骨盆', 'The potential space between the parietal and visceral peritoneum, extending from the underside of the diaphragm to the pelvis'),
    邊界: e('外壁為壁層腹膜，內壁為包被臟器的臟層腹膜；分為大腹膜腔與經網膜孔相通的網膜囊；男性為密閉腔，女性經輸卵管、子宮與陰道與外界相通', 'Bounded by the parietal peritoneum outside and the visceral peritoneum covering the organs; it is divided into the greater sac and the lesser sac, which communicate through the omental foramen; closed in men but open to the exterior through the uterine tubes, uterus and vagina in women'),
    內容物: e('只含少量漿液，沒有器官；腹內器官因為把腹膜向內推而被包住，位於腔外。主要的隱窩有肝腎隱窩、結腸旁溝、子宮直腸陷凹與直腸膀胱陷凹', 'Only a little serous fluid and no organs, which lie outside it, pushing the peritoneum before them; the main recesses are the hepatorenal pouch, the paracolic gutters and the recto-uterine or rectovesical pouch'),
    臨床意義: e('腹水、膿液與血液積聚於此；站立時液體流向骨盆的陷凹，平躺時流向肝腎隱窩；腹膜透析也利用這個腔隙', 'Ascites, pus and blood collect here; upright fluid runs to the pelvic pouches and supine to the hepatorenal pouch; peritoneal dialysis uses this space'),
  },
  'visceral peritoneum': {
    附著: e('緊貼並包覆腹腔器官表面的漿膜；器官被完全包住者為腹膜內位，經繫膜或韌帶續接為壁層腹膜', 'The serous membrane closely covering the surface of the abdominal organs; organs fully wrapped are intraperitoneal, and it passes through mesenteries and ligaments into the parietal peritoneum'),
    毗鄰: e('其外面即腹膜腔，內面貼著器官的肌層或被膜，供應器官的血管與神經也沿此走行', 'Its free surface faces the peritoneal cavity and its deep surface lies against the wall or capsule of the organ, with the organ’s vessels and nerves running beneath it'),
    作用: e('分泌少量漿液，使腸管能滑動；由自主神經的內臟感覺神經支配，對牽拉與膨脹敏感，疼痛定位不明確，投射到中線（前腸在上腹、中腸在臍周、後腸在下腹）', 'Secretes a little fluid so the gut can slide; it is supplied by visceral afferents of the autonomic nerves, sensitive to stretch and distension, with poorly localised pain referred to the midline (foregut to the epigastrium, midgut to the umbilical region, hindgut to the lower abdomen)'),
  },
  'retroperitoneal space': {
    位置: e('位於壁層腹膜後方、腹橫筋膜與後腹壁（腰大肌、腰方肌與腰椎）前方，由橫膈下延到骨盆緣，並向下與骨盆的腹膜外間隙相通', 'Behind the parietal peritoneum and in front of the transversalis fascia and the posterior abdominal wall (psoas, quadratus lumborum and lumbar vertebrae), from the diaphragm to the pelvic brim and continuous below with the extraperitoneal space of the pelvis'),
    邊界: e('前方為壁層腹膜，後方為後腹壁肌肉與脊柱，上方為橫膈，下方續接骨盆的腹膜外組織', 'The parietal peritoneum in front, the muscles of the posterior wall and spine behind, the diaphragm above, and the extraperitoneal tissue of the pelvis below'),
    內容物: e('腎、腎上腺、輸尿管、腹主動脈與下腔靜脈及其分支、淋巴結、腰神經叢與交感神經幹；次發性腹膜後器官有十二指腸（第二至第四段）、胰（尾部在脾腎韌帶內）、升結腸與降結腸', 'The kidneys, suprarenal glands, ureters, aorta and inferior vena cava with their branches, lymph nodes, the lumbar plexus and sympathetic trunks; the secondarily retroperitoneal organs are the second to fourth parts of the duodenum, the pancreas (its tail lies in the splenorenal ligament), and the ascending and descending colon'),
    臨床意義: e('腹膜後出血、膿瘍與胰臟炎的液體可沿此間隙擴散而不進入腹膜腔；症狀常表現為背痛，診斷較困難', 'Retroperitoneal bleeding, abscess and fluid from pancreatitis spread along this space without entering the peritoneal cavity; the symptom is often back pain and diagnosis is harder'),
  },
});
// ===== CA3 end =====

// ===== S1 begin: head and neck spaces, triangles, cranial fossae, orbit, nasal cavity and eyelid parts (card batch S1). Standard anatomy only; a field we are not sure of stays out. =====
Object.assign(CARD_EXTRAS, {
  'anterior cranial fossa': {
    位置: e('顱底最前方、最高的一個凹窩，向後以蝶骨小翼後緣與中顱窩分界', 'The most anterior and highest hollow of the cranial base, separated from the middle cranial fossa behind by the posterior edge of the lesser wing of the sphenoid'),
    邊界: e('前方與側方為額骨；底由額骨眶部（眼眶頂）、篩骨篩板與蝶骨小翼及蝶骨體前部構成，後界為蝶骨小翼後緣與視神經溝前緣', 'Bounded in front and at the sides by the frontal bone; the floor is formed by the orbital part of the frontal bone (roof of the orbit), the cribriform plate of the ethmoid, the lesser wing and front of the body of the sphenoid; the back edge is the posterior border of the lesser wing and the front of the optic groove'),
    內容物: e('大腦額葉及其下方的嗅球與嗅束；經篩板的嗅神經纖維與篩前動脈、靜脈及神經進入鼻腔，盲孔位於正中', 'The frontal lobes of the cerebrum with the olfactory bulbs and tracts beneath them; olfactory nerve fibres pass through the cribriform plate and the anterior ethmoidal vessels and nerve run to the nasal cavity, with the foramen cecum in the midline'),
    臨床意義: e('篩板很薄，顱底骨折可累及此處，造成腦脊髓液自鼻漏出並可能傷及嗅神經而喪失嗅覺', 'The cribriform plate is thin, so fractures here can cause cerebrospinal fluid rhinorrhoea and injure the olfactory fibres, causing loss of smell'),
  },
  'middle cranial fossa': {
    位置: e('位於前顱窩與後顱窩之間，外形似蝴蝶，中央為蝶骨體，兩側向外下延伸', 'Lies between the anterior and posterior cranial fossae, shaped like a butterfly with the body of the sphenoid in the centre and a deep lateral part on each side'),
    邊界: e('前界為蝶骨小翼後緣；後界為顳骨岩部上緣與鞍背；外側壁由蝶骨大翼與顳骨鱗部構成，底由蝶骨大翼與顳骨岩部前面構成', 'In front, the posterior border of the lesser wing of the sphenoid; behind, the superior border of the petrous temporal bone and the dorsum sellae; the side walls are the greater wing of the sphenoid and the squamous temporal bone, and the floor is the greater wing and the anterior surface of the petrous temporal bone'),
    內容物: e('中央的蝶鞍容納腦下垂體，兩側為海綿竇；側部容納顳葉；通道有視神經管、上眶裂、圓孔、卵圓孔、棘孔、破裂孔與頸動脈管的內口', 'The sella turcica in the centre holds the pituitary gland with the cavernous sinus on each side; the lateral parts hold the temporal lobes; the openings are the optic canal, superior orbital fissure, foramen rotundum, foramen ovale, foramen spinosum, foramen lacerum and the internal opening of the carotid canal'),
    臨床意義: e('中腦膜動脈經棘孔入顱，沿顳骨鱗部內面行走；翼點一帶骨質薄，外傷時易傷及此動脈而形成硬膜外血腫', 'The middle meningeal artery enters through the foramen spinosum and runs on the inner surface of the squamous temporal bone; the bone is thin at the pterion, so injury here can tear the artery and cause an extradural haematoma'),
  },
  'posterior cranial fossa': {
    位置: e('三個顱窩中最後方、最深的一個，位於小腦幕下方，容納後腦', 'The most posterior and deepest of the three cranial fossae, lying below the tentorium cerebelli and housing the hindbrain'),
    邊界: e('前上方以顳骨岩部上緣與鞍背為界，後方與外側為枕骨與顳骨乳突部，底主要由枕骨構成，中央為枕骨大孔，後方以枕骨內粗隆為標誌', 'Bounded in front and above by the upper border of the petrous temporal bone and the dorsum sellae; behind and at the sides by the occipital bone and the mastoid part of the temporal bone; the floor is chiefly occipital bone with the foramen magnum in the centre and the internal occipital protuberance behind'),
    內容物: e('小腦、腦橋與延腦；通道有枕骨大孔、內耳道、頸靜脈孔與舌下神經管，橫竇與乙狀竇的溝也位於此窩', 'The cerebellum, pons and medulla oblongata; the openings are the foramen magnum, internal acoustic meatus, jugular foramen and hypoglossal canal, and the grooves for the transverse and sigmoid sinuses lie here'),
    臨床意義: e('此窩空間有限，後顱窩的腫瘤或出血可壓迫腦幹與第四腦室，阻礙腦脊髓液流動；枕骨大孔處壓力過高可造成小腦扁桃疝出', 'Space here is limited, so a mass or bleed can compress the brainstem and fourth ventricle and obstruct cerebrospinal fluid flow; high pressure can force the cerebellar tonsils down through the foramen magnum'),
  },
  'anterior triangle of the neck': {
    位置: e('頸部前外側的三角形區域，位於下頜骨下方與頸前正中線之間', 'The triangular area of the front and side of the neck between the lower border of the mandible and the midline'),
    邊界: e('前界為頸前正中線；後界為胸鎖乳突肌前緣；上界為下頜骨下緣與其向耳後的延長線；頂為頸部淺層的皮膚與頸闊肌，底為咽、喉與甲狀腺所在的臟器層', 'In front, the midline of the neck; behind, the anterior border of sternocleidomastoid; above, the lower border of the mandible and its line toward the mastoid; the roof is skin and platysma, and the floor is the layer of pharynx, larynx and thyroid gland'),
    內容物: e('分為頜下三角、頦下三角、頸動脈三角與肌三角；含舌骨上肌群與舌骨下肌群、頸總動脈與內頸靜脈、迷走神經、舌下神經、甲狀腺與副甲狀腺及頸前淋巴結', 'Divided into the submandibular, submental, carotid and muscular triangles; contains the suprahyoid and infrahyoid muscles, the common carotid artery and internal jugular vein, the vagus and hypoglossal nerves, the thyroid and parathyroid glands and anterior cervical lymph nodes'),
    臨床意義: e('氣管切開、頸動脈探查與甲狀腺手術都由此區進入；此區也用來觸診頸動脈搏動，並在正中定位氣管與甲狀腺', 'Tracheostomy, carotid exploration and thyroid surgery are approached through this region; it is also where the carotid pulse is felt and the trachea and thyroid gland are palpated in the midline'),
  },
  'posterior triangle of the neck': {
    位置: e('頸部側方，胸鎖乳突肌後方的三角形區域', 'The triangular area at the side of the neck behind sternocleidomastoid'),
    邊界: e('前界為胸鎖乳突肌後緣，後界為斜方肌前緣，底邊為鎖骨中三分之一；頂為深筋膜淺層與皮膚，底由頭夾肌、提肩胛肌與前、中、後斜角肌及其覆蓋的椎前筋膜構成', 'In front, the posterior border of sternocleidomastoid; behind, the anterior border of trapezius; below, the middle third of the clavicle; the roof is the investing fascia with skin, and the floor is formed by splenius capitis, levator scapulae and the scalene muscles covered by prevertebral fascia'),
    內容物: e('副神經、頸神經叢的皮支（耳大神經、枕小神經、頸橫神經、鎖骨上神經）、臂神經叢的幹、肩胛上與頸橫動脈、外頸靜脈、鎖骨下動脈第三段與淋巴結', 'The accessory nerve, cutaneous branches of the cervical plexus (great auricular, lesser occipital, transverse cervical and supraclavicular nerves), the trunks of the brachial plexus, the suprascapular and transverse cervical arteries, the external jugular vein, the third part of the subclavian artery and lymph nodes'),
    臨床意義: e('副神經位置表淺，此區的手術或外傷可傷及該神經而使斜方肌無力；也是做鎖骨上臂神經叢阻斷與頸淋巴結切片的區域', 'The accessory nerve lies superficially here, so surgery or injury can paralyse trapezius; the region is also used for supraclavicular brachial plexus block and cervical node biopsy'),
  },
  'carotid triangle': {
    位置: e('頸前三角的一部分，位於喉與舌骨外側，是觸摸頸動脈搏動的位置', 'A part of the anterior triangle of the neck lying lateral to the larynx and hyoid bone, where the carotid pulse is felt'),
    邊界: e('後界為胸鎖乳突肌前緣，前下界為肩胛舌骨肌上腹，上界為二腹肌後腹與莖突舌骨肌', 'Behind, the anterior border of sternocleidomastoid; in front and below, the superior belly of omohyoid; above, the posterior belly of digastric with stylohyoid'),
    內容物: e('頸總動脈及其分叉成頸內、外頸動脈處與頸動脈體、內頸靜脈、迷走神經、舌下神經與其降支（頸襻上根）、副神經，以及甲狀腺上動脈、舌動脈與顏面動脈的起始部', 'The common carotid artery and its division into internal and external carotid arteries with the carotid body, the internal jugular vein, the vagus and hypoglossal nerves with the descending branch forming the upper root of the ansa cervicalis, the accessory nerve, and the origins of the superior thyroid, lingual and facial arteries'),
    臨床意義: e('頸動脈內膜切除術與頸動脈竇、頸動脈體相關的檢查皆由此區進行；表淺的血管與神經在此區易受外傷', 'Carotid endarterectomy is approached here and the carotid sinus and body lie within it; the vessels and nerves are superficial and vulnerable to injury'),
  },
  'submandibular triangle': {
    位置: e('頸前三角的一部分，位於下頜骨體下方，又稱二腹肌三角', 'A part of the anterior triangle lying below the body of the mandible, also called the digastric triangle'),
    邊界: e('上界為下頜骨下緣；前下界為二腹肌前腹；後下界為二腹肌後腹與莖突舌骨肌；底為下頜舌骨肌與舌骨舌肌', 'Above, the lower border of the mandible; in front and below, the anterior belly of digastric; behind and below, the posterior belly of digastric with stylohyoid; the floor is mylohyoid and hyoglossus'),
    內容物: e('頜下腺（淺部）、頜下淋巴結、顏面動脈與靜脈、舌下神經、下頜舌骨肌神經與頦下動脈', 'The superficial part of the submandibular gland, submandibular lymph nodes, facial artery and vein, hypoglossal nerve, nerve to mylohyoid and submental artery'),
    臨床意義: e('頜下腺結石與口底、牙齒感染引起的淋巴結腫大常在此區表現；顏面動脈走過頜下腺後，在咬肌前緣繞過下頜骨下緣，該處可觸及搏動', 'Salivary stones of the submandibular gland and nodal swelling from mouth and teeth infection present here; after passing the submandibular gland the facial artery winds around the lower border of the mandible at the front edge of masseter, where its pulse can be felt'),
  },
  'submental region': {
    位置: e('頸前部上方正中，位於下巴下方與舌骨之間', 'The upper midline of the front of the neck between the chin and the hyoid bone'),
    邊界: e('兩側為左右二腹肌前腹，下界為舌骨體，頂為頦部皮膚與淺筋膜，底為左右下頜舌骨肌及其縫', 'On each side the anterior bellies of the two digastric muscles, below the body of the hyoid bone; the roof is the skin and superficial fascia of the chin and the floor is the two mylohyoid muscles and their raphe'),
    內容物: e('頦下淋巴結、頦下動脈與靜脈、下頜舌骨肌神經的小支與少量脂肪', 'Submental lymph nodes, submental artery and vein, small branches of the nerve to mylohyoid and some fat'),
    臨床意義: e('收納下唇中央、下頜門牙區與口底前部的淋巴，這些部位的感染或腫瘤可使頦下淋巴結腫大', 'Receives lymph from the middle of the lower lip, the lower front teeth region and the front of the floor of the mouth, so infections or tumours there can enlarge the submental nodes'),
  },
  'submandibular region': {
    位置: e('位於下頜骨體與舌骨之間的頸前外側區，包含頜下三角及其淺面', 'The area of the front and side of the neck between the body of the mandible and the hyoid bone, including the submandibular triangle and the tissue over it'),
    邊界: e('前方至下頜骨正中的頦部，後方達下頜角與腮腺下緣，下方至舌骨；深面為下頜舌骨肌，淺面為頸闊肌與皮膚', 'In front to the chin at the midline of the mandible, behind to the angle of the mandible and the lower edge of the parotid gland, below to the hyoid bone; deep is mylohyoid and superficial are platysma and skin'),
    內容物: e('頜下腺、頜下淋巴結、顏面動脈與靜脈、舌下神經、舌神經（連結頜下神經節）', 'The submandibular gland, submandibular lymph nodes, facial artery and vein, hypoglossal nerve and the lingual nerve (connected to the submandibular ganglion)'),
    臨床意義: e('口底與下排牙齒的感染可經此區擴散；切除頜下腺時需避開顏面動脈、舌下神經與下頜緣支（面神經）', 'Infection of the floor of the mouth and the lower teeth can spread through this area; removal of the submandibular gland must spare the facial artery, hypoglossal nerve and the marginal mandibular branch of the facial nerve'),
  },
  'infratemporal fossa': {
    位置: e('位於下頜支內側、顱底下方的不規則空間，在顳窩的下方與其相續', 'An irregular space beneath the base of the skull, medial to the ramus of the mandible and continuous above with the temporal fossa'),
    邊界: e('外側為下頜支與喙突；內側為翼外板與咽側壁；前方為上頜骨後面；上方為蝶骨大翼的顳下面；後方為鼓板、乳突與莖突，腮腺在後外側；下方開放，以內翼肌下緣為界，向下續於頸部', 'Lateral, the ramus and coronoid process of the mandible; medial, the lateral pterygoid plate and the side wall of the pharynx; in front, the back of the maxilla; above, the infratemporal surface of the greater wing of the sphenoid; behind, the tympanic plate, mastoid process and styloid process, with the parotid gland behind and lateral; below it is open, limited by the lower border of medial pterygoid, and continues down into the neck'),
    內容物: e('內翼肌與外翼肌、上頜動脈及其分支、翼靜脈叢、下頜神經及其分支（下齒槽神經、舌神經、頰神經、耳顳神經）、鼓索與耳神經節', 'The medial and lateral pterygoid muscles, the maxillary artery and its branches, the pterygoid venous plexus, the mandibular nerve and its branches (inferior alveolar, lingual, buccal, auriculotemporal), the chorda tympani and the otic ganglion'),
    臨床意義: e('下齒槽神經阻斷麻醉的針尖即進入此窩；此窩經翼上頜裂通翼顎窩，經卵圓孔與棘孔通中顱窩，所以感染可能向顱內擴散', 'The needle of an inferior alveolar nerve block enters this fossa; it communicates with the pterygopalatine fossa through the pterygomaxillary fissure and with the middle cranial fossa through the foramen ovale and foramen spinosum, so infection can spread into the skull'),
  },
  'pterygopalatine fossa': {
    位置: e('位於顱底下方、上頜骨後方與翼突之間的狹小錐形空間，在顳下窩內側深處', 'A small pyramidal space beneath the base of the skull between the back of the maxilla and the pterygoid process, deep and medial to the infratemporal fossa'),
    邊界: e('前方為上頜骨後面；後方為翼突基部與蝶骨大翼前面；內側為顎骨垂直板；上方為蝶骨體與大翼；外側經翼上頜裂通顳下窩', 'In front, the back of the maxilla; behind, the root of the pterygoid process and front of the greater wing of the sphenoid; medially, the perpendicular plate of the palatine bone; above, the body and greater wing of the sphenoid; laterally it opens into the infratemporal fossa through the pterygomaxillary fissure'),
    內容物: e('翼顎神經節、上頜神經及其分支、上頜動脈第三段及其分支與翼管神經', 'The pterygopalatine ganglion, the maxillary nerve and its branches, the third part of the maxillary artery with its branches and the nerve of the pterygoid canal'),
    臨床意義: e('是通向多個區域的交通點：經圓孔通中顱窩，經下眶裂通眼眶，經蝶顎孔通鼻腔，經大顎管通口腔；腫瘤或感染可經這些通道擴散', 'A crossroads linking several regions: through the foramen rotundum to the middle cranial fossa, the inferior orbital fissure to the orbit, the sphenopalatine foramen to the nasal cavity and the greater palatine canal to the mouth; tumour or infection can spread along these routes'),
  },
  'orbit': {
    位置: e('位於顏面上部、顱前部下方的四面錐形骨腔，左右各一，尖端朝向後內側的視神經管', 'A four-sided pyramidal bony cavity in the upper face below the front of the cranium, one on each side, with its apex pointing back and medially to the optic canal'),
    邊界: e('頂為額骨眶部與蝶骨小翼；底（下壁）為上頜骨、顴骨與顎骨眶突；內側壁為上頜骨額突、淚骨、篩骨眶板與蝶骨體；外側壁為顴骨與蝶骨大翼', 'The roof is the orbital part of the frontal bone and the lesser wing of the sphenoid; the floor is the maxilla, zygomatic bone and orbital process of the palatine; the medial wall is the frontal process of the maxilla, lacrimal bone, orbital plate of the ethmoid and body of the sphenoid; the lateral wall is the zygomatic bone and greater wing of the sphenoid'),
    內容物: e('眼球、六條眼外肌與提上瞼肌、視神經、動眼神經、滑車神經、外旋神經、眼神經的分支、眼動脈與眼靜脈、淚腺與眶脂肪', 'The eyeball, six extraocular muscles and levator palpebrae superioris, the optic, oculomotor, trochlear and abducens nerves, branches of the ophthalmic nerve, the ophthalmic artery and veins, the lacrimal gland and orbital fat'),
    臨床意義: e('眶壁下壁與內側壁較薄，眼眶受到鈍傷時容易發生爆裂性骨折，眼外肌可能被夾住而造成複視；眶隔後方的感染可向海綿竇擴散', 'The floor and medial wall are thin, so a blow to the orbit can cause a blow-out fracture with trapped extraocular muscle and double vision; infection behind the orbital septum can spread to the cavernous sinus'),
  },
  'floor of orbit': {
    位置: e('眼眶的下壁，是眼眶與上頜竇之間的薄骨板，向後略向上傾斜', 'The lower wall of the orbit, a thin plate of bone between the orbit and the maxillary sinus that slopes slightly upward behind'),
    邊界: e('主要由上頜骨眶面構成，外側前部為顴骨，後方有小部分為顎骨眶突；後外側緣為下眶裂', 'Formed mainly by the orbital surface of the maxilla, with the zygomatic bone at the front lateral part and a small part of the orbital process of the palatine behind; its back lateral edge is the inferior orbital fissure'),
    內容物: e('眶下溝續為眶下管，眶下神經與眶下動脈、靜脈經此向前出眶下孔；眼下斜肌起於眶底前內側', 'The infraorbital groove continues as the infraorbital canal, carrying the infraorbital nerve, artery and vein forward to the infraorbital foramen; inferior oblique arises from the front medial part of the floor'),
    臨床意義: e('最容易發生爆裂性骨折的一面：眶內容物可向下陷入上頜竇，下直肌與眶下神經被牽扯而造成向上注視困難與臉頰麻木', 'The commonest site of blow-out fracture: orbital contents can drop into the maxillary sinus, trapping inferior rectus and the infraorbital nerve, causing limited upward gaze and numbness of the cheek'),
  },
  'danger space': {
    位置: e('頸部深層筋膜之間的潛在間隙，在咽後間隙的後方，從顱底向下延伸', 'A potential space between layers of deep cervical fascia, behind the retropharyngeal space and extending down from the base of the skull'),
    邊界: e('前方為翼狀筋膜，後方為椎前筋膜；兩側延伸到頸動脈鞘附近', 'In front, the alar fascia; behind, the prevertebral fascia; at the sides it reaches toward the carotid sheath'),
    內容物: e('疏鬆結締組織，沒有重要結構通過', 'Loose connective tissue with no major structures passing through it'),
    臨床意義: e('向下通過後縱隔直到橫膈附近，沒有阻擋；咽後或頸部感染可經此快速蔓延至縱隔，所以稱為危險空間', 'It continues down through the posterior mediastinum to about the level of the diaphragm without a barrier, so pharyngeal or neck infection can spread quickly to the chest, hence the name'),
  },
  'prevertebral space': {
    位置: e('椎前筋膜後方、頸椎前方的潛在間隙', 'A potential space behind the prevertebral fascia and in front of the cervical vertebrae'),
    邊界: e('前方為椎前筋膜，後方為頸椎與其前方的肌肉（頸長肌、頭長肌）；上達顱底，向下可延伸到尾骨', 'In front, the prevertebral fascia; behind, the cervical vertebrae with longus colli and longus capitis; it reaches up to the base of the skull and can extend down as far as the coccyx'),
    內容物: e('疏鬆結締組織，並有椎前肌群與椎旁的小血管與淋巴管通過', 'Loose connective tissue with small vessels and lymphatics running beside the prevertebral muscles'),
    臨床意義: e('頸椎結核或骨髓炎可在此形成膿瘍，向側方進入頸後三角，或向下沿椎前筋膜擴散', 'Tuberculosis or osteomyelitis of the cervical spine can form an abscess here, spreading to the posterior triangle or downward along the prevertebral fascia'),
  },
  'anterior visceral space': {
    位置: e('頸部前方正中的間隙，位於舌骨下肌群後方、頸臟器周圍', 'A midline space in the front of the neck behind the infrahyoid muscles and surrounding the cervical viscera'),
    邊界: e('前方為氣管前筋膜與舌骨下肌群的後方；後方為頰咽筋膜（及其後的咽後間隙）；上方達舌骨與甲狀軟骨，下方通向前縱隔', 'In front, the pretracheal fascia and the back of the infrahyoid muscles; behind, the buccopharyngeal fascia (and the retropharyngeal space behind it); above it reaches the hyoid and thyroid cartilage, and below it opens into the anterior mediastinum'),
    內容物: e('甲狀腺、副甲狀腺、氣管、食道頸段、喉返神經與甲狀腺下動脈', 'The thyroid and parathyroid glands, trachea, cervical oesophagus, recurrent laryngeal nerves and inferior thyroid arteries'),
    臨床意義: e('此間隙內的感染（例如食道穿孔）可向下進入縱隔，甲狀腺腫大時被氣管前筋膜限制而向胸骨後生長', 'Infection in this space, for example from oesophageal perforation, can pass down into the mediastinum, and an enlarging thyroid is limited by the pretracheal fascia and may grow behind the sternum'),
  },
  'suprasternal space': {
    位置: e('頸前下方正中，位於胸骨柄上緣的上方', 'In the lower midline of the front of the neck, just above the upper border of the manubrium of the sternum'),
    邊界: e('由頸深筋膜淺層在胸骨柄上方分為前後兩層，圍成的間隙；前層附著於胸骨柄前緣，後層附著於其後緣', 'The space enclosed where the investing layer of deep cervical fascia splits just above the manubrium into a layer attached to the front edge and a layer attached to the back edge'),
    內容物: e('頸靜脈弓（連接左右前頸靜脈）、胸鎖乳突肌胸骨頭的下端、少量淋巴結與脂肪', 'The jugular venous arch joining the two anterior jugular veins, the lower ends of the sternal heads of sternocleidomastoid, a few lymph nodes and fat'),
    臨床意義: e('氣管切開時要小心避免割破頸靜脈弓；此間隙的感染局限於胸骨上方，但可擴散到頸部其他間隙', 'The jugular venous arch must be avoided at tracheostomy; infection here is limited above the sternum but may spread to other neck spaces'),
  },
  'paralingual space': {
    位置: e('位於舌體兩側的口底間隙，在下頜舌骨肌的上方、舌的外側', 'The space of the floor of the mouth beside the body of the tongue, above mylohyoid and lateral to the tongue'),
    邊界: e('內側為舌肌（頦舌肌與舌骨舌肌），外側為下頜骨內面，下方為下頜舌骨肌，上方為口底黏膜', 'Medially, the muscles of the tongue (genioglossus and hyoglossus); laterally, the inner surface of the mandible; below, mylohyoid; above, the mucosa of the floor of the mouth'),
    內容物: e('舌下腺、舌下神經、舌神經、頜下腺管與舌動脈、靜脈的分支', 'The sublingual gland, hypoglossal nerve, lingual nerve, submandibular duct and branches of the lingual artery and vein'),
    臨床意義: e('下排磨牙的牙源性感染可擴散到此間隙，使口底腫起而推高舌頭；腫脹向後延伸可影響呼吸道', 'Infection from the lower molars can spread here, raising the floor of the mouth and pushing the tongue up; swelling that spreads back can threaten the airway'),
  },
  'epidural space': {
    位置: e('位於硬膜外側的潛在間隙；在顱內介於顱骨內面與硬膜之間，在脊柱則介於硬膜囊與椎管骨壁之間', 'The potential space outside the dura mater: in the skull it lies between the inner surface of the cranial bones and the dura, and in the vertebral canal between the dural sac and the bony wall'),
    邊界: e('顱內空間極小，硬膜緊貼顱骨；脊柱的硬膜外腔前方為後縱韌帶與椎體，後方為椎板與黃韌帶，內側為硬膜囊，向上到枕骨大孔，向下到薦管裂孔', 'Cranially the space is minimal because the dura is attached to the skull; in the spine, in front are the posterior longitudinal ligament and vertebral bodies, behind the laminae and ligamenta flava, medially the dural sac, reaching up to the foramen magnum and down to the sacral hiatus'),
    內容物: e('顱內有中腦膜動脈與靜脈；脊柱內有脂肪、內椎靜脈叢、脊神經根與其鞘及淋巴管', 'In the skull, the middle meningeal vessels; in the spine, fat, the internal vertebral venous plexus, spinal nerve roots with their sleeves and lymphatics'),
    臨床意義: e('顱內中腦膜動脈破裂造成硬膜外血腫，常為凸透鏡狀；脊柱硬膜外腔是硬膜外麻醉與止痛的給藥位置', 'Rupture of the middle meningeal artery causes an extradural haematoma, typically lens-shaped; the spinal epidural space is where epidural anaesthesia and analgesia are given'),
  },
  'subdural space': {
    位置: e('硬膜與蛛網膜之間的潛在間隙', 'The potential space between the dura mater and the arachnoid mater'),
    邊界: e('外側為硬膜內層，內側為蛛網膜；兩者平時緊貼，只有受損時才成為真正的腔隙', 'The outer boundary is the inner layer of the dura and the inner boundary is the arachnoid; the two lie together unless injury opens the space'),
    內容物: e('只有薄層液體；腦表面的橋靜脈穿過蛛網膜下腔與此間隙進入硬膜靜脈竇', 'Only a thin film of fluid; the bridging veins cross the subarachnoid space and this space from the cerebral surface to the dural venous sinuses'),
    臨床意義: e('橋靜脈撕裂造成硬膜下血腫，多見於頭部外傷後，尤其是老年人與酗酒者，血腫沿腦表面呈新月形擴散', 'Tearing of the bridging veins causes a subdural haematoma after head injury, especially in older people and heavy drinkers, spreading in a crescent over the surface of the brain'),
  },
  'subarachnoid space': {
    位置: e('蛛網膜與軟腦膜之間的腔隙，覆蓋腦與脊髓表面', 'The space between the arachnoid mater and the pia mater covering the surface of the brain and spinal cord'),
    邊界: e('外層為蛛網膜，內層為軟腦膜；兩者之間有細小的蛛網膜小樑相連；脊髓段向下到第二薦椎高度結束', 'The outer boundary is the arachnoid and the inner is the pia; fine arachnoid trabeculae cross between them; in the spinal part the space ends at about the second sacral vertebra'),
    內容物: e('腦脊髓液、腦與脊髓表面的動脈與靜脈、腦神經與脊神經根；在腦底處擴大成腦池，在腰部形成腰池，內有終絲與馬尾', 'Cerebrospinal fluid, the arteries and veins on the surface of the brain and cord, and the cranial and spinal nerve roots; it widens into cisterns at the base of the brain and forms the lumbar cistern containing the filum terminale and cauda equina'),
    臨床意義: e('腦動脈瘤破裂造成蛛網膜下腔出血；腰椎穿刺在腰池取腦脊髓液，因為這裡沒有脊髓，風險較低', 'Rupture of a cerebral aneurysm causes subarachnoid haemorrhage; lumbar puncture samples cerebrospinal fluid from the lumbar cistern, where there is no spinal cord, which makes it relatively safe'),
  },
  'danger triangle zone': {
    位置: e('顏面中部的三角形區域，由鼻根兩側延伸到上唇兩側的嘴角', 'A triangular area of the middle of the face running from the root of the nose to the corners of the mouth'),
    邊界: e('頂點在鼻根與內眥附近，底邊為上唇，兩側大致沿鼻唇溝向外', 'The apex is near the root of the nose and medial angle of the eye, the base is the upper lip, and the sides run roughly along the nasolabial folds'),
    內容物: e('顏面靜脈與內眥靜脈，經眼上靜脈與翼靜脈叢與海綿竇相通；這些靜脈沒有瓣膜', 'The facial and angular veins, which connect with the cavernous sinus through the superior ophthalmic veins and the pterygoid venous plexus; these veins have no valves'),
    臨床意義: e('此區的癤或感染若被擠壓，細菌可經無瓣膜的靜脈逆流入海綿竇，造成海綿竇血栓性靜脈炎，所以稱為危險三角', 'A boil or infection here, if squeezed, can send bacteria backward along the valveless veins into the cavernous sinus and cause cavernous sinus thrombophlebitis, hence the name'),
  },
  'nerve point of neck': {
    位置: e('胸鎖乳突肌後緣的中點附近，是頸神經叢皮支穿出深筋膜的地方', 'Near the middle of the posterior border of sternocleidomastoid, where the cutaneous branches of the cervical plexus emerge from the deep fascia'),
    邊界: e('位於胸鎖乳突肌後緣，頸後三角前緣；上方為耳大神經上行處，下方為鎖骨上神經下行處', 'On the posterior border of sternocleidomastoid at the front edge of the posterior triangle; the great auricular nerve ascends from it and the supraclavicular nerves descend from it'),
    內容物: e('枕小神經、耳大神經、頸橫神經與鎖骨上神經由此繞出', 'The lesser occipital, great auricular, transverse cervical and supraclavicular nerves turn around the muscle here'),
    臨床意義: e('做頸淺神經叢阻斷麻醉時於此點注射，可同時麻醉頸前外側與耳周皮膚', 'This is the injection point for a superficial cervical plexus block, which numbs the skin of the front and side of the neck and around the ear'),
  },
  'parotid bed': {
    位置: e('位於下頜支後方、耳前下方與乳突之間的凹陷，容納腮腺', 'The hollow behind the ramus of the mandible between the front and below the ear and the mastoid process, which holds the parotid gland'),
    邊界: e('前方為下頜支與其覆蓋的咬肌與內翼肌；後方為乳突、胸鎖乳突肌與二腹肌後腹；內側為莖突與其附著的肌肉及頸動脈鞘；外側為皮膚與腮腺筋膜', 'In front, the ramus of the mandible with masseter and medial pterygoid; behind, the mastoid process, sternocleidomastoid and posterior belly of digastric; medially, the styloid process with its muscles and the carotid sheath; laterally, skin and the parotid fascia'),
    內容物: e('腮腺、面神經分支、外頸動脈與其終末分支起始、下頜後靜脈與腮腺淋巴結', 'The parotid gland, branches of the facial nerve, the external carotid artery with the start of its terminal branches, the retromandibular vein and parotid lymph nodes'),
    臨床意義: e('腮腺由堅韌的筋膜包住，感染腫脹時疼痛明顯；腮腺手術需辨認面神經以免傷及', 'The gland is enclosed in tough fascia, so swelling is painful; surgery on the gland requires identification of the facial nerve to avoid injuring it'),
  },
  'nasal cavity': {
    位置: e('位於顏面中央、顱底下方與口腔上方，被鼻中隔分為左右兩側，前方經鼻孔開口，後方經後鼻孔通鼻咽', 'In the middle of the face below the base of the skull and above the mouth, divided by the nasal septum into right and left halves, opening in front at the nostrils and behind into the nasopharynx through the choanae'),
    組成: e('外側壁有上、中、下鼻甲及其下方的上、中、下鼻道；頂為篩板，底為硬顎；分為鼻前庭、呼吸區與嗅覺區', 'The lateral wall carries the superior, middle and inferior conchae with the meatuses beneath them; the roof is the cribriform plate and the floor the hard palate; it is divided into the vestibule, the respiratory region and the olfactory region'),
    毗鄰: e('上方為前顱窩，兩側為眼眶與上頜竇，下方為口腔，後方為鼻咽；鼻竇與淚管開口於外側壁', 'Above lies the anterior cranial fossa, at the sides the orbits and maxillary sinuses, below the mouth and behind the nasopharynx; the paranasal sinuses and the nasolacrimal duct open into the lateral wall'),
    血液供應: e('來自蝶顎動脈、篩前與篩後動脈、大顎動脈與上唇動脈的鼻中隔支；前鼻中隔的小動脈匯成動脈叢（位於鼻中隔前下部），是鼻出血最常見的位置', 'From the sphenopalatine, anterior and posterior ethmoidal, greater palatine and superior labial arteries; arteries on the front of the septum meet in a plexus on the lower front of the septum, the commonest site of nosebleed'),
    神經支配: e('嗅覺由嗅神經，一般感覺由眼神經的篩前神經與上頜神經的鼻顎神經和後鼻神經，腺體的分泌來自翼管神經', 'Smell by the olfactory nerves, general sensation by the anterior ethmoidal branch of the ophthalmic nerve and the nasopalatine and posterior nasal branches of the maxillary nerve, and gland secretion through the nerve of the pterygoid canal'),
    作用: e('空氣的通道，負責過濾、加溫與加濕吸入的空氣，並容納嗅覺感受器', 'The passage for air, which filters, warms and humidifies what is breathed in, and houses the olfactory receptors'),
  },
  'inferior meatus of nasal cavity': {
    位置: e('鼻腔外側壁，位於下鼻甲與鼻腔底之間的通道', 'The passage on the lateral wall of the nasal cavity between the inferior concha and the floor'),
    組成: e('是三個鼻道中最長最寬的一個，外側壁為上頜骨與顎骨的骨壁，前方是淚管的開口', 'The longest and widest of the three meatuses, with a lateral wall of maxilla and palatine bone and the opening of the nasolacrimal duct in its front part'),
    毗鄰: e('上方為下鼻甲，外側壁後方與上頜竇之間的骨壁較薄', 'Above is the inferior concha, and the bony wall between the back part of its lateral wall and the maxillary sinus is thin'),
    作用: e('淚道出口：鼻淚管開口於此，淚液由此排入鼻腔，所以哭時鼻腔分泌增多', 'The outlet of the tear drainage: the nasolacrimal duct opens here, so tears pass into the nose, which is why the nose runs when crying'),
  },
  'nasal vestibule': {
    位置: e('鼻腔最前方的擴大部分，位於鼻孔後方、鼻腔固有部之前', 'The widened front part of the nasal cavity, just inside the nostril and in front of the nasal cavity proper'),
    組成: e('由外鼻的軟骨（大翼軟骨與側鼻軟骨）圍成，內襯皮膚，有鼻毛與皮脂腺和汗腺', 'Surrounded by the cartilages of the external nose (alar and lateral nasal cartilages) and lined by skin with hairs, sebaceous and sweat glands'),
    毗鄰: e('後上方以鼻閾（鼻緣）與鼻腔固有部分界，內側為鼻中隔軟骨，外側為鼻翼', 'Behind and above it is separated from the nasal cavity proper by the limen nasi, with the septal cartilage medially and the ala of the nose laterally'),
    作用: e('以鼻毛擋住較大的灰塵與異物；毛囊感染可形成鼻前庭癤', 'Its hairs trap larger dust particles; infection of the hair follicles can form a vestibular boil'),
  },
  'olfactory region': {
    位置: e('鼻腔頂部，包括上鼻甲及與其相對的鼻中隔上部，以及篩板下方的黏膜', 'The roof of the nasal cavity: the mucosa over the superior concha and the opposite upper part of the nasal septum, and beneath the cribriform plate'),
    組成: e('覆有嗅上皮，內含嗅受器細胞、支持細胞與基底細胞；嗅受器細胞的軸突穿過篩板形成嗅神經', 'Covered by olfactory epithelium containing olfactory receptor cells, supporting cells and basal cells; the axons of the receptor cells pass through the cribriform plate to form the olfactory nerves'),
    毗鄰: e('上方隔著篩板為前顱窩的嗅球，下方續於呼吸區', 'Above, separated by the cribriform plate, lie the olfactory bulbs in the anterior cranial fossa; below it continues into the respiratory region'),
    神經支配: e('嗅覺由嗅神經（第一對腦神經）負責；一般感覺來自眼神經與上頜神經的分支', 'Smell is carried by the olfactory nerve (cranial nerve I); general sensation comes from branches of the ophthalmic and maxillary nerves'),
    作用: e('感受氣味；範圍小，所以需要吸氣時氣流向上才能聞到', 'Detects odours; it is small, so air must be drawn up toward it to smell well'),
  },
  'respiratory region': {
    位置: e('鼻腔中除嗅覺區以外的大部分，包括中、下鼻甲與鼻腔底及鼻中隔的大部分', 'Most of the nasal cavity apart from the olfactory region, including the middle and inferior conchae, the floor and most of the septum'),
    組成: e('覆有呼吸上皮（假複層纖毛柱狀上皮，含杯狀細胞），黏膜下有豐富的靜脈叢與黏液腺', 'Covered by respiratory epithelium (pseudostratified ciliated columnar with goblet cells), with rich venous plexuses and mucous glands beneath'),
    血液供應: e('來自蝶顎動脈與篩動脈、大顎動脈和上唇動脈，黏膜血流豐富', 'From the sphenopalatine and ethmoidal arteries, the greater palatine and superior labial arteries, giving a rich blood flow to the mucosa'),
    神經支配: e('一般感覺來自眼神經與上頜神經；副交感與交感纖維控制黏液分泌與血管', 'General sensation from the ophthalmic and maxillary nerves; parasympathetic and sympathetic fibres control mucus secretion and the blood vessels'),
    作用: e('為吸入的空氣加溫、加濕並黏附微粒，纖毛將黏液向後推向咽部', 'Warms and moistens inspired air and traps particles, with cilia moving mucus backward toward the pharynx'),
  },
  'external portion of nose': {
    位置: e('突出於顏面中央的錐形部分，由鼻根向下延伸到鼻尖', 'The pyramid projecting from the middle of the face from the root of the nose down to the tip'),
    組成: e('上部由鼻骨與上頜骨額突構成骨架，下部由側鼻軟骨、大翼軟骨與鼻中隔軟骨構成軟骨架，表面覆有皮膚與肌肉；包括鼻根、鼻背、鼻尖與鼻翼', 'The upper part has a bony framework of the nasal bones and frontal processes of the maxillae and the lower part a cartilaginous framework of the lateral nasal, alar and septal cartilages, covered by skin and muscle; it includes the root, dorsum, apex and alae'),
    毗鄰: e('下方有兩個鼻孔，中間隔著鼻中隔；上方連接前額，兩側與臉頰以鼻唇溝為界', 'Below are the two nostrils separated by the septum; above it joins the forehead, and at the sides it is separated from the cheek by the nasolabial fold'),
    血液供應: e('來自眼動脈的鼻背動脈與篩前動脈的外鼻支，以及顏面動脈的外側鼻支與上唇動脈', 'From the dorsal nasal branch of the ophthalmic artery, the external nasal branch of the anterior ethmoidal artery, and the lateral nasal and superior labial branches of the facial artery'),
    神經支配: e('感覺來自眼神經的滑車下神經與篩前神經外鼻支，以及上頜神經的眶下神經；鼻肌由面神經支配', 'Sensation from the infratrochlear and external nasal branches of the ophthalmic nerve and the infraorbital nerve of the maxillary nerve; the nasal muscles are supplied by the facial nerve'),
    作用: e('引導空氣進入鼻腔，是顏面的主要外形標誌', 'Guides air into the nasal cavity and is a main feature of the shape of the face'),
  },
  'nostril': {
    位置: e('外鼻下方的開口，左右各一，是鼻腔通向外界的前口', 'The opening on the underside of the external nose, one on each side, forming the front entrance of the nasal cavity'),
    組成: e('外側為鼻翼，內側為鼻中隔下端與鼻小柱，後方通鼻前庭', 'Bounded laterally by the ala of the nose and medially by the lower end of the septum and the columella, and leading behind into the nasal vestibule'),
    毗鄰: e('上方為鼻尖，下方為上唇', 'The tip of the nose lies above and the upper lip below'),
    神經支配: e('鼻翼肌（鼻肌）由面神經支配，使鼻孔擴大或縮小；皮膚感覺來自眼神經與上頜神經', 'The muscles of the ala (nasalis) are supplied by the facial nerve and widen or narrow the nostril; skin sensation comes from the ophthalmic and maxillary nerves'),
    作用: e('讓空氣進出鼻腔；鼻翼肌活動可調節開口大小', 'Lets air enter and leave the nasal cavity, with the muscles of the ala adjusting its size'),
  },
  'eyelid': {
    位置: e('覆蓋眼球前方的可活動皮膚皺襞，分為上瞼與下瞼', 'The movable folds of skin covering the front of the eyeball, divided into the upper and lower lids'),
    組成: e('由外向內為皮膚、皮下組織、眼輪匝肌、眶隔、瞼板（含瞼板腺）與瞼結膜；上瞼另有提上瞼肌，瞼緣有睫毛與睫毛腺', 'From outside in: skin, subcutaneous tissue, orbicularis oculi, orbital septum, tarsal plate (with tarsal glands) and palpebral conjunctiva; the upper lid also has levator palpebrae superioris, and the margin bears eyelashes and ciliary glands'),
    毗鄰: e('兩瞼在內眥與外眥相接，閉合時完全覆蓋角膜，內眥側有淚點', 'The lids meet at the medial and lateral angles of the eye and cover the cornea when closed, with the lacrimal puncta at the medial side'),
    血液供應: e('來自眼動脈的眼瞼內側動脈與淚腺動脈的眼瞼外側動脈，形成上下瞼弓，並與顏面動脈和顳淺動脈吻合', 'From the medial palpebral branches of the ophthalmic artery and the lateral palpebral branches of the lacrimal artery, forming arcades in each lid and anastomosing with branches of the facial and superficial temporal arteries'),
    神經支配: e('感覺來自眼神經（上瞼）與上頜神經（下瞼）；眼輪匝肌由面神經支配，提上瞼肌由動眼神經支配', 'Sensation from the ophthalmic nerve (upper lid) and the maxillary nerve (lower lid); orbicularis oculi is supplied by the facial nerve and levator palpebrae superioris by the oculomotor nerve'),
    作用: e('保護眼球，眨眼時把淚液抹勻在角膜表面，並控制進入眼睛的光線', 'The eyelids protect the eyeball, spread tears over the cornea when blinking and control the light entering the eye'),
  },
  'palpebral fissure': {
    位置: e('上瞼緣與下瞼緣之間的橢圓形開口，露出眼球前部', 'The elliptical opening between the margins of the upper and lower lids that exposes the front of the eyeball'),
    組成: e('兩端為內眥與外眥；睜眼時露出角膜與部分鞏膜', 'Its ends are the medial and lateral angles; when the eye is open it shows the cornea and part of the sclera'),
    毗鄰: e('上下方為上、下瞼緣與睫毛；內眥處有淚阜與半月皺襞', 'Above and below are the margins of the lids with the lashes; at the medial angle are the lacrimal caruncle and semilunar fold'),
    神經支配: e('提上瞼肌（動眼神經）與眼輪匝肌（面神經）共同決定開合的程度', 'The size of the opening is set by levator palpebrae superioris (oculomotor nerve) and orbicularis oculi (facial nerve)'),
    作用: e('讓光線進入眼睛；其大小改變可提示動眼神經麻痺（眼裂變窄）或甲狀腺相關眼病（眼裂變寬）', 'Allows light to enter the eye; a change in size can suggest oculomotor palsy (narrowed) or thyroid eye disease (widened)'),
  },
  'conjunctival sac': {
    位置: e('眼瞼與眼球之間的潛在腔隙', 'The potential space between the eyelids and the eyeball'),
    組成: e('由瞼結膜與球結膜在上下穹窿反折而成的囊；睜眼時可容納少量淚液，眼睛閉合時為完整的腔', 'A sac formed where the palpebral conjunctiva turns back onto the bulbar conjunctiva at the superior and inferior fornices; it holds a small amount of tear fluid and is a complete cavity when the eye is closed'),
    毗鄰: e('前為瞼結膜與瞼緣，後為球結膜與角膜；上穹窿有淚腺的導管開口', 'In front, the palpebral conjunctiva and lid margins; behind, the bulbar conjunctiva and cornea; ducts of the lacrimal gland open into the upper fornix'),
    作用: e('保持角膜與眼球表面濕潤並讓眼球自由轉動；滴眼藥水時下結膜囊是常用的給藥位置', 'Keeps the cornea and eye surface moist and allows the eyeball to move freely; the lower sac is the usual place to instil eye drops'),
  },
  'lacrimal punctum': {
    位置: e('位於上下瞼緣內側端的小圓孔，各位於淚乳頭的頂端，靠近內眥', 'A tiny round opening at the medial end of the margin of each lid, on the top of a small lacrimal papilla near the medial angle of the eye'),
    組成: e('由纖維環支撐，使開口保持開放，通向上、下淚小管', 'Held open by a fibrous ring and leads into the upper and lower lacrimal canaliculi'),
    毗鄰: e('位於淚湖的邊緣，與淚阜相近，眼睛閉合時兩點相對浸在淚湖中', 'Lies at the edge of the lacrimal lake near the caruncle, with the two points dipping into the lake when the lids close'),
    作用: e('淚液排出的入口，淚液經淚點、淚小管、淚囊與鼻淚管流入下鼻道', 'The entrance of tear drainage: tears pass through the punctum, canaliculus, lacrimal sac and nasolacrimal duct into the inferior meatus of the nose'),
  },
});
// ===== S1 end =====

// ===== H3 begin =====
Object.assign(CARD_EXTRAS, {
  'head of mandible': {
    主要標誌: e('位於下頜支上端後方的髁突頂端，呈橫向拉長的橢圓形關節面；下方較窄處為下頜頸，前方有翼肌凹', 'The expanded upper end of the condylar process at the back of the ramus, an elongated oval articular surface set transversely; the narrower part below is the neck, with the pterygoid fovea in front of it'),
    相關關節: e('與顳骨的下頜窩及其間的關節盤組成顳顎關節', 'Forms the temporomandibular joint with the mandibular fossa of the temporal bone, with an articular disc between them'),
    附著肌肉: e('翼外肌附著於下頜頸前方的翼肌凹，部分纖維止於關節盤與關節囊', 'Lateral pterygoid attaches to the pterygoid fovea on the front of the neck, with some fibres reaching the articular disc and capsule'),
  },
  'mandibular notch': {
    主要標誌: e('下頜支上緣介於髁突與冠突之間的凹陷弧形缺口，咬肌的神經與血管經此由下頜支內側越到外側', 'The concave arch on the upper border of the ramus between the condylar and coronoid processes, through which the masseteric nerve and vessels pass from the inner to the outer side of the ramus'),
    相關關節: e('不直接形成關節；其後方的髁突參與顳顎關節', 'Forms no joint itself; the condylar process behind it takes part in the temporomandibular joint'),
    附著肌肉: e('肌肉：無；外側面被咬肌覆蓋', 'Muscles: none; the outer side is covered by masseter'),
  },
  'mylohyoid groove': {
    主要標誌: e('位於下頜支內側面，從下頜孔下緣向前下延伸的淺溝，容納下頜舌骨肌神經與同名血管', 'A shallow groove on the inner surface of the ramus running forward and downward from the lower edge of the mandibular foramen, carrying the nerve to mylohyoid and its accompanying vessels'),
    相關關節: e('不形成關節', 'Forms no joint'),
    附著肌肉: e('肌肉：無；向前下延續為下頜舌骨肌線的起端', 'Muscles: none; it continues forward and downward to the start of the mylohyoid line'),
  },
  'body of mandible': {
    主要標誌: e('呈馬蹄形的水平部分，上緣為容納下排牙齒的齒槽部，下緣稱下頜底；前面有頦隆凸與頦孔，內面有下頜舌骨肌線與頦棘', 'The horseshoe-shaped horizontal part, with the alveolar part carrying the lower teeth above and the base below; the outer surface bears the mental protuberance and mental foramen, and the inner surface the mylohyoid line and mental spines'),
    相關關節: e('向後在下頜角處續為下頜支，經下頜支與顳骨形成顳顎關節；下排牙齒以齒槽與牙根連成釘狀聯合', 'Continues backward at the angle into the ramus, which carries the temporomandibular joint; the lower teeth are held in the alveoli by gomphoses'),
    附著肌肉: e('外面有降口角肌、降下唇肌與頰肌；內面有下頜舌骨肌、頦舌肌、頦舌骨肌與二腹肌前腹', 'Depressor anguli oris, depressor labii inferioris and buccinator on the outer surface; mylohyoid, genioglossus, geniohyoid and the anterior belly of digastric on the inner surface'),
  },
  'interalveolar septum': {
    主要標誌: e('相鄰兩個齒槽之間的骨性隔板，為齒槽骨的一部分；牙根之間另有齒根間隔把同一顆多根牙的牙根分開', 'The thin bony partition between two neighbouring tooth sockets, part of the alveolar bone; interradicular septa separate the roots of a single multirooted tooth'),
    相關關節: e('與牙根的牙周膜構成釘狀聯合', 'Takes part in the gomphosis, the peg-in-socket joint with the tooth through the periodontal ligament'),
    附著肌肉: e('肌肉：無；其他附著：牙周膜纖維附著於壁面', 'Muscles: none; other attachment: fibres of the periodontal ligament attach to its walls'),
  },
  'oblique line of mandible': {
    主要標誌: e('位於下頜體外面的骨嵴，從下頜支前緣（冠突）向前下延伸，終於頦結節', 'A ridge on the outer surface of the body running forward and downward from the anterior border of the ramus (the coronoid process) and ending at the mental tubercle'),
    相關關節: e('不形成關節', 'Forms no joint'),
    附著肌肉: e('降口角肌與降下唇肌附著於此線及其下方；頰肌起於其上方的齒槽部；頸闊肌纖維止於下頜底附近', 'Depressor anguli oris and depressor labii inferioris attach to this line and below it; buccinator arises from the alveolar part above it; fibres of platysma end near the lower border'),
  },
  'mental protuberance': {
    主要標誌: e('位於下頜體前正中的三角形隆起，即下巴的骨性基礎；兩側底部各有一個向外突出的頦結節', 'The triangular prominence at the front midline of the mandibular body that forms the bony chin, with a mental tubercle on each side of its base'),
    相關關節: e('不形成關節；中線處為胚胎時期兩半下頜骨的癒合處（下頜聯合）', 'Forms no joint; the midline marks where the two halves of the mandible fused (the mandibular symphysis)'),
    附著肌肉: e('頦肌起於下頜骨的門齒窩，降下唇肌與降口角肌附著於兩側的基底', 'Mentalis arises from the incisive fossa of the mandible, and depressor labii inferioris and depressor anguli oris attach along the base at the sides'),
  },
  'mental tubercle': {
    主要標誌: e('位於頦隆凸底部兩側的小隆起，左右各一', 'A small elevation on each side at the base of the mental protuberance'),
    相關關節: e('不形成關節', 'Forms no joint'),
    附著肌肉: e('沒有主要的肌肉附著；降下唇肌與降口角肌的附著線在其後上方經過，頸闊肌纖維止於下緣附近', 'No major muscle attachment; the attachment lines of depressor labii inferioris and depressor anguli oris pass behind and above it, and fibres of platysma end near its lower margin'),
  },
  'sublingual fossa': {
    主要標誌: e('位於下頜體內面前部、下頜舌骨肌線上方，近中線的淺凹，容納舌下腺', 'A shallow depression on the inner surface of the front of the mandibular body above the mylohyoid line, near the midline, which lodges the sublingual gland'),
    相關關節: e('不形成關節', 'Forms no joint'),
    附著肌肉: e('肌肉：無；位於下頜舌骨肌線之上，該肌附著線在其下界', 'Muscles: none; it lies above the mylohyoid line, where mylohyoid attaches along its lower limit'),
  },
  'submandibular fossa': {
    主要標誌: e('位於下頜體內面後部、下頜舌骨肌線下方的淺凹，容納下頜下腺', 'A shallow depression on the inner surface of the posterior mandibular body below the mylohyoid line, which lodges the submandibular gland'),
    相關關節: e('不形成關節', 'Forms no joint'),
    附著肌肉: e('肌肉：無；位於下頜舌骨肌線之下，鄰近下頜舌骨肌的附著線', 'Muscles: none; it lies below the mylohyoid line next to the attachment of mylohyoid'),
  },
  'mylohyoid line': {
    主要標誌: e('位於下頜體內面的斜行骨嵴，從第三臼齒附近的下方向前下延伸到下頜聯合附近，隔開上方的舌下腺窩與下方的下頜下腺窩', 'An oblique ridge on the inner surface of the mandibular body running forward and downward from near the third molar toward the symphysis, separating the sublingual fossa above from the submandibular fossa below'),
    相關關節: e('不形成關節', 'Forms no joint'),
    附著肌肉: e('下頜舌骨肌附著於此線；後端附近有咽上縮肌與翼下頜縫的附著', 'Mylohyoid arises from this line; near its posterior end the superior pharyngeal constrictor and the pterygomandibular raphe are attached'),
  },
  'maxillary tuberosity': {
    主要標誌: e('位於上頜骨體後方、最後一顆臼齒後面的圓鈍隆起，後面朝向顳下窩，上面可見幾個小的齒槽孔', 'A rounded eminence at the back of the maxillary body behind the last molar, facing the infratemporal fossa, with a few small alveolar foramina on its surface'),
    相關關節: e('內側與顎骨的錐突相接，後方緊鄰蝶骨翼突', 'Articulates medially with the pyramidal process of the palatine bone, with the pterygoid process of the sphenoid lying immediately behind'),
    附著肌肉: e('翼內肌淺頭的少數纖維可起於其表面；齒槽孔內有後上齒槽神經與血管進入', 'A few fibres of the superficial head of medial pterygoid may arise from its surface; the posterior superior alveolar nerve and vessels enter through the small alveolar foramina'),
  },
  'temporal process of zygomatic bone': {
    主要標誌: e('顴骨向後伸出的細長突起，構成顴弓的前半段', 'The slender backward projection of the zygomatic bone that forms the front part of the zygomatic arch'),
    相關關節: e('與顳骨的顴突相接，形成顴顳縫', 'Joins the zygomatic process of the temporal bone at the zygomaticotemporal suture'),
    附著肌肉: e('咬肌附著於其下緣與內面，顳筋膜附著於其上緣', 'Masseter attaches to its lower border and inner surface, and the temporal fascia to its upper border'),
  },
  'coronal suture': {
    附著: e('連接額骨與兩側頂骨的鋸齒狀縫，橫越頭顱頂部，兩端向下到達蝶骨大翼附近', 'The serrated suture joining the frontal bone to the two parietal bones, running across the top of the skull and ending near the greater wing of the sphenoid on each side'),
    毗鄰: e('與矢狀縫交會於前囟（嬰兒時為膜性空隙，約在出生後第二年閉合）；向下在翼點附近與蝶頂縫相接', 'Meets the sagittal suture at the bregma, where the anterior fontanelle lies in infants and closes in the second year or so; below, it approaches the sphenoparietal suture near the pterion'),
    作用: e('縫間為纖維結締組織，讓嬰兒顱骨在生產時可略為重疊，並隨腦的生長擴大；成年後逐漸骨化', 'Fibrous tissue between the bones lets the infant skull overlap slightly at birth and expand with brain growth; it gradually ossifies in adult life'),
  },
  'pterion': {
    主要標誌: e('位於顳窩前部的 H 形縫匯合區，由額骨、頂骨、顳骨鱗部與蝶骨大翼會合而成，在顴弓上方約兩指寬處；是顱骨側面最薄弱的部位之一', 'The H-shaped region of sutures in the front of the temporal fossa where the frontal, parietal, squamous temporal and greater wing of the sphenoid meet, about two finger-breadths above the zygomatic arch; one of the thinnest parts of the side of the skull'),
    相關關節: e('由額蝶縫、蝶頂縫、蝶鱗縫與冠狀縫、鱗縫的末端所構成', 'Formed by the frontosphenoidal, sphenoparietal and sphenosquamosal sutures together with the ends of the coronal and squamous sutures'),
    附著肌肉: e('被顳肌覆蓋；沒有肌肉直接附著；深面有中腦膜動脈的前支，顱骨在此受傷可造成硬膜外血腫', 'Covered by temporalis, with no muscle attached directly; the anterior branch of the middle meningeal artery runs deep to it, so injury here can cause an extradural haematoma'),
  },
  'superior temporal line': {
    主要標誌: e('由額骨顴突向後上彎過額骨與頂骨外面，再向後下逐漸減弱，消失於頂骨後下部的弧形骨嵴', 'An arched ridge curving backward and upward from the zygomatic process of the frontal bone across the frontal and parietal bones, then downward and backward, fading out on the lower back part of the parietal bone'),
    相關關節: e('不形成關節，跨過冠狀縫', 'Forms no joint, but crosses the coronal suture'),
    附著肌肉: e('顳筋膜附著於上顳線；顳肌起於下顳線以下的顳窩', 'The temporal fascia attaches to it, while temporalis arises in the temporal fossa below the inferior temporal line'),
  },
  'inferior temporal line': {
    主要標誌: e('位於上顳線下方、大致與其平行的骨嵴，形成顳窩在顱骨上的上後界，並向後下續為顳骨的乳突上嵴', 'A ridge below and roughly parallel to the superior temporal line that marks the upper boundary of the temporal fossa on the skull, continuing backward into the supramastoid crest of the temporal bone'),
    相關關節: e('不形成關節，跨過冠狀縫', 'Forms no joint, but crosses the coronal suture'),
    附著肌肉: e('顳肌的上界；肌肉起於此線之下的顳窩', 'The upper limit of temporalis, which arises from the temporal fossa below this line'),
  },
  'parietal eminence': {
    主要標誌: e('位於頂骨外面接近中央、最隆起處的圓形隆起，是頂骨骨化的起始中心，也是頭顱側面最突出的部分之一', 'The rounded prominence near the centre of the outer surface of the parietal bone at its most convex point, the site where the bone began to ossify and one of the most convex points on the side of the skull'),
    相關關節: e('頂骨以冠狀縫連額骨、矢狀縫連對側頂骨、人字縫連枕骨、鱗縫連顳骨', 'The parietal bone articulates with the frontal bone at the coronal suture, the opposite parietal at the sagittal suture, the occipital bone at the lambdoid suture and the temporal bone at the squamous suture'),
    附著肌肉: e('肌肉：無；位於上顳線之上，表面僅被帽狀腱膜覆蓋', 'Muscles: none; it lies above the superior temporal line and is covered only by the epicranial aponeurosis'),
  },
  'lambdoid suture': {
    附著: e('連接兩側頂骨後緣與枕骨上緣的鋸齒狀縫，形狀像希臘字母 λ', 'The serrated suture joining the posterior borders of the two parietal bones to the upper border of the occipital bone, shaped like the Greek letter lambda'),
    毗鄰: e('與矢狀縫交會於人字點（嬰兒的後囟）；兩端向下在星點接顳骨乳突部', 'Meets the sagittal suture at the lambda, where the posterior fontanelle lies in infants; its two ends reach the asterion next to the mastoid part of the temporal bone'),
    作用: e('縫間為纖維結締組織，容許顱骨在出生時重疊與腦的生長；縫內常見額外的縫間骨', 'Fibrous tissue between the bones allows overlap at birth and growth with the brain; extra sutural bones are often found within it'),
  },
  'asterion': {
    主要標誌: e('位於顱骨後外側，頂骨、枕骨與顳骨乳突部三者會合的點，也就是人字縫外端；深面大致對應橫竇與乙狀竇相接處', 'The point on the back and side of the skull where the parietal, occipital and mastoid part of the temporal bone meet at the outer end of the lambdoid suture; the deep surface roughly relates to the junction of the transverse and sigmoid sinuses'),
    相關關節: e('由人字縫、頂乳突縫與枕乳突縫交會形成', 'Formed where the lambdoid, parietomastoid and occipitomastoid sutures meet'),
    附著肌肉: e('肌肉：無；位於乳突後方', 'Muscles: none; it lies behind the mastoid process'),
  },
  'temporal fossa': {
    主要標誌: e('位於顱骨外側的淺窩，上後界為下顳線，前方為額骨與顴骨，下方以顴弓為界，下端以顳下嵴與顳下窩分開；底部由額骨、頂骨、顳骨鱗部與蝶骨大翼組成', 'The shallow hollow on the side of the skull bounded above and behind by the inferior temporal line, in front by the frontal and zygomatic bones and below by the zygomatic arch, and separated from the infratemporal fossa by the infratemporal crest; its floor is formed by the frontal, parietal, squamous temporal and greater wing of the sphenoid'),
    相關關節: e('窩內有翼點，有額蝶縫、蝶頂縫與蝶鱗縫通過', 'The pterion lies in it, with the frontosphenoidal, sphenoparietal and sphenosquamosal sutures passing through'),
    附著肌肉: e('顳肌起於窩的骨面與顳筋膜深面，肌肉經顴弓深面下行，止於下頜骨冠突', 'Temporalis arises from the floor of the fossa and the deep surface of the temporal fascia and passes deep to the zygomatic arch to the coronoid process of the mandible'),
  },
  'postglenoid tubercle': {
    主要標誌: e('位於顳顎關節的下頜窩後緣的小隆起，在外耳道前方，介於顳骨鱗部與鼓部之間', 'A small elevation at the posterior margin of the mandibular fossa of the temporomandibular joint, in front of the external acoustic meatus, between the squamous and tympanic parts of the temporal bone'),
    相關關節: e('構成顳顎關節後方的骨性界線', 'Forms the bony boundary behind the temporomandibular joint'),
    附著肌肉: e('肌肉：無；其他附著：關節囊的後部附著於其附近', 'Muscles: none; other attachment: the posterior part of the joint capsule is attached near it'),
  },
  'supramastoid crest': {
    主要標誌: e('位於顳骨鱗部後下部、延續顴突後根的骨嵴，向後延伸到乳突上方，與頂骨的下顳線相連', 'A ridge on the back and lower part of the squamous temporal bone continuing from the posterior root of the zygomatic process backward above the mastoid, linking with the inferior temporal line of the parietal bone'),
    相關關節: e('不形成關節', 'Forms no joint'),
    附著肌肉: e('顳肌的後下界附近，顳筋膜也附著於此嵴；其下方有乳突上三角', 'It lies near the lower back limit of temporalis, with the temporal fascia attached to it; the suprameatal triangle lies just below it'),
  },
  'suprameatal triangle': {
    主要標誌: e('位於外耳道後上方的小凹陷區，上界為乳突上嵴，前下界為外耳道上緣的骨棘（耳道上棘），後界為通過外耳道後緣的垂直線', 'A small depressed area behind and above the external acoustic meatus, bounded above by the supramastoid crest, in front and below by the spine at the upper margin of the meatus, and behind by a vertical line through the posterior margin of the meatus'),
    相關關節: e('不形成關節；深面為乳突竇', 'Forms no joint; the mastoid antrum lies deep to it'),
    附著肌肉: e('肌肉：無；是進入乳突竇的外科標誌', 'Muscles: none; it is a surgical landmark for reaching the mastoid antrum'),
  },
  'mastoid foramen': {
    主要標誌: e('位於乳突後部、靠近枕乳突縫的小孔，大小與位置因人而異，有時缺如或位於枕骨上', 'A small opening near the back of the mastoid part close to the occipitomastoid suture; its size and position vary, and it may be absent or lie in the occipital bone'),
    相關關節: e('位於顳骨與枕骨交界附近', 'Lies close to the junction of the temporal and occipital bones'),
    附著肌肉: e('肌肉：無；通過：乳突導靜脈（連接乙狀竇與枕靜脈或耳後靜脈）與枕動脈的腦膜支', 'Muscles: none; passage: the mastoid emissary vein (linking the sigmoid sinus with the occipital or posterior auricular veins) and a meningeal branch of the occipital artery'),
  },
  'squamous part of temporal bone': {
    主要標誌: e('顳骨薄而扁平的上部，構成顱側壁，外面光滑，向前發出顴突；下面有下頜窩，內面有腦回壓痕與腦膜中血管溝', 'The thin flat upper part of the temporal bone forming the side wall of the skull, smooth outside and giving off the zygomatic process in front; the mandibular fossa lies on its underside and the inner surface bears impressions from the brain and a groove for the middle meningeal vessels'),
    相關關節: e('上方以鱗縫連頂骨，前方連蝶骨大翼；下頜窩與下頜頭組成顳顎關節', 'Joins the parietal bone at the squamous suture and the greater wing of the sphenoid in front; the mandibular fossa forms the temporomandibular joint with the head of the mandible'),
    附著肌肉: e('顳肌起於其外面的顳窩部分；咬肌深層起於顴突後段及其內面', 'Temporalis arises from the part of its outer surface in the temporal fossa, and the deep part of masseter from the back part and inner surface of the zygomatic process'),
  },
  'petrous part of temporal bone': {
    主要標誌: e('顳骨楔形的堅硬部分，尖朝向前內方，底朝外後方，位於顱中窩與顱後窩之間；內含內耳與中耳的一部分，後面有內耳道，前面有弓狀隆起，尖附近有頸動脈管的內口', 'The wedge-shaped dense part of the temporal bone, its apex pointing forward and inward and its base outward and backward between the middle and posterior cranial fossae; it contains the inner ear and part of the middle ear, with the internal acoustic meatus on its back surface, the arcuate eminence on its front surface and the inner opening of the carotid canal near the apex'),
    相關關節: e('尖與蝶骨和枕骨基底部之間形成破裂孔的邊緣；後緣與枕骨之間為岩枕裂', 'The apex helps form the margin of the foramen lacerum, and the posterior border is separated from the occipital bone by the petrooccipital fissure'),
    附著肌肉: e('提顎帆肌起於岩部尖端下面；鼓膜張肌所在的骨性半管位於岩部內、耳咽管上方，該肌並非主要起於岩部', 'Levator veli palatini arises from the under surface of the apex; the bony semicanal for tensor tympani lies within the petrous part above the auditory tube, but that muscle does not mainly arise from the petrous bone'),
  },
  'tympanic part of temporal bone': {
    主要標誌: e('位於下頜窩後方、乳突前方的彎曲骨片，構成外耳道的前壁、下壁與部分後壁；下緣包住莖突根部形成莖突鞘', 'A curved plate behind the mandibular fossa and in front of the mastoid, forming the front, floor and part of the back wall of the external acoustic meatus; its lower border sheathes the root of the styloid process'),
    相關關節: e('前方以鼓鱗裂與鱗部分隔，後方與乳突部以鼓乳裂相接', 'Separated from the squamous part in front by the tympanosquamous fissure and from the mastoid part behind by the tympanomastoid fissure'),
    附著肌肉: e('肌肉：無；其他附著：外耳道軟骨附著於其外緣', 'Muscles: none; other attachment: the cartilage of the external acoustic meatus attaches to its outer margin'),
  },
  'mastoid part of temporal bone': {
    主要標誌: e('顳骨後下方的部分，向下形成乳突；內部有許多相通的乳突小房，後內側有乳突切跡與乙狀溝，乳突孔也在此', 'The posterior and lower part of the temporal bone, projecting downward as the mastoid process; it contains communicating mastoid air cells, with the mastoid notch and sigmoid sulcus on its inner side and the mastoid foramen behind'),
    相關關節: e('前方與鱗部、鼓部相連，後方在人字縫附近與枕骨及頂骨相接', 'United in front with the squamous and tympanic parts, and behind meeting the occipital and parietal bones near the lambdoid suture'),
    附著肌肉: e('胸鎖乳突肌、頭夾肌與頭最長肌附著於乳突外面；二腹肌後腹起於內側的乳突切跡', 'Sternocleidomastoid, splenius capitis and longissimus capitis attach to the outer surface of the mastoid process, and the posterior belly of digastric arises from the mastoid notch on its inner side'),
  },
  'frontal crest': {
    主要標誌: e('位於額骨內面正中的垂直骨嵴，下端起自盲孔，向上逐漸變低，上方的溝續為上矢狀竇溝', 'A vertical ridge on the midline of the inner surface of the frontal bone, beginning at the foramen cecum and fading upward, with the groove for the superior sagittal sinus continuing above it'),
    相關關節: e('位於額骨內面，不直接形成關節', 'Lies on the inner surface of the frontal bone and forms no joint'),
    附著肌肉: e('肌肉：無；其他附著：大腦鐮的前端附著於此嵴', 'Muscles: none; dural attachment: the front end of the falx cerebri is attached to it'),
  },
  'foramen cecum': {
    主要標誌: e('位於額嵴下端與篩骨雞冠之間的小凹陷，因人而異，有時為盲端，有時有小靜脈通過', 'A small pit between the lower end of the frontal crest and the crista galli of the ethmoid bone; it varies between people and is sometimes a blind pit and sometimes transmits a small vein'),
    相關關節: e('位於額骨與篩骨之間', 'Lies between the frontal bone and the ethmoid bone'),
    附著肌肉: e('肌肉：無；有時有導靜脈把鼻腔靜脈與上矢狀竇相連', 'Muscles: none; when present an emissary vein can connect the nasal veins with the superior sagittal sinus'),
  },
  'crista galli': {
    主要標誌: e('篩板正中向上突出的薄三角形骨嵴，位於顱前窩，前方有小翼向前伸出', 'The thin triangular ridge projecting upward from the midline of the cribriform plate in the anterior cranial fossa, with small alae directed forward'),
    相關關節: e('前方的翼與額骨相接，鄰近盲孔', 'Its alae articulate with the frontal bone, next to the foramen cecum'),
    附著肌肉: e('肌肉：無；其他附著：大腦鐮的前端附著於此', 'Muscles: none; dural attachment: the anterior end of the falx cerebri is attached to it'),
  },
  'cribriform plate': {
    主要標誌: e('篩骨水平的薄骨板，位於雞冠兩側，形成鼻腔頂與顱前窩底的一部分，上面有許多小孔', 'The thin horizontal plate of the ethmoid bone on each side of the crista galli, forming part of the roof of the nasal cavity and the floor of the anterior cranial fossa, perforated by many small holes'),
    相關關節: e('前方與額骨、後方與蝶骨（蝶骨軛）、外側與額骨眶部相接', 'Articulates with the frontal bone in front and at the sides and with the sphenoid bone behind'),
    附著肌肉: e('肌肉：無；容納：嗅球位於其上方，嗅神經纖維經篩孔進入顱腔，外傷可造成腦脊髓液鼻漏與嗅覺喪失', 'Muscles: none; the olfactory bulb rests on it and olfactory nerve fibres pass through its holes, so fracture can cause cerebrospinal fluid rhinorrhoea and loss of smell'),
  },
  'foramina of cribriform plate': {
    主要標誌: e('篩板上排成數列的許多小孔，位於雞冠兩側，並與鼻腔上部相通', 'The many small openings arranged in several rows on each side of the crista galli on the cribriform plate, leading into the upper nasal cavity'),
    相關關節: e('位於篩骨的篩板，不形成關節', 'Lie in the cribriform plate of the ethmoid bone and form no joint'),
    附著肌肉: e('肌肉：無；通過：嗅神經（第一對腦神經）的細小纖維束；篩前神經與血管自顱前窩經雞冠旁篩板前部的裂隙進入鼻腔', 'Muscles: none; passage: bundles of olfactory nerve fibres (cranial nerve I); the anterior ethmoidal nerve and vessels pass from the anterior cranial fossa through a slit at the front of the cribriform plate beside the crista galli into the nose'),
  },
  'anterior clinoid process': {
    主要標誌: e('蝶骨小翼內側端向後伸出的圓錐形突起，位於視神經管外側的後方、蝶鞍的外前方', 'The rounded conical projection from the inner end of the lesser wing of the sphenoid, behind the lateral side of the optic canal and in front of and lateral to the sella turcica'),
    相關關節: e('不形成關節；屬蝶骨小翼的一部分', 'Forms no joint; it is part of the lesser wing of the sphenoid'),
    附著肌肉: e('肌肉：無；其他附著：小腦幕游離緣的前端與鞍膈附著於此，頸內動脈在其內側緊貼', 'Muscles: none; other attachment: the front end of the free edge of the tentorium cerebelli and the diaphragma sellae attach to it, and the internal carotid artery lies close on its inner side'),
  },
  'jugum sphenoidale': {
    主要標誌: e('位於蝶骨體上面前部、兩側小翼之間的平坦骨面，前緣接篩骨篩板，後緣在視交叉溝前方', 'The flat part of the upper surface of the front of the sphenoid body between the two lesser wings, bordered in front by the cribriform plate of the ethmoid and behind by the prechiasmatic groove'),
    相關關節: e('前方以蝶篩縫與篩骨相接，兩側連蝶骨小翼', 'Meets the ethmoid bone in front at the sphenoethmoidal suture and is continuous with the lesser wings at the sides'),
    附著肌肉: e('肌肉：無；上方承托額葉底面的直回', 'Muscles: none; the gyri recti of the frontal lobes rest on it above'),
  },
  'prechiasmatic groove': {
    主要標誌: e('位於蝶骨體上面、蝶骨軛後方的橫行淺溝，兩端通向左右視神經管；視交叉位於其後上方，通常不貼在溝內，溝名不代表視交叉躺在溝中', 'A shallow transverse groove on the upper surface of the sphenoid body behind the jugum, leading at each end to the optic canal; the optic chiasma lies above and behind it and usually does not rest in the groove, so the name does not mean the chiasma lies in it'),
    相關關節: e('位於蝶骨體，不形成關節', 'Lies on the body of the sphenoid and forms no joint'),
    附著肌肉: e('肌肉：無；後方緊接鞍結節', 'Muscles: none; it is followed behind by the tuberculum sellae'),
  },
  'sella turcica': {
    主要標誌: e('蝶骨體上面中央的鞍形凹陷，前方為鞍結節，後方為鞍背與後床突，中央凹窩為垂體窩', 'The saddle-shaped hollow in the middle of the upper surface of the sphenoid body, with the tuberculum sellae in front, the dorsum sellae and posterior clinoid processes behind, and the hypophyseal fossa in its centre'),
    相關關節: e('位於蝶骨體，下方為蝶竇，不形成關節', 'Lies in the body of the sphenoid with the sphenoid sinus below, and forms no joint'),
    附著肌肉: e('肌肉：無；容納腦下垂體，兩側為海綿竇，上方有鞍膈覆蓋', 'Muscles: none; it lodges the pituitary gland with the cavernous sinuses on each side and the diaphragma sellae roofing it'),
  },
  'tuberculum sellae': {
    主要標誌: e('位於蝶鞍前方的橫向小隆起，前接視交叉溝，後方為垂體窩，兩側有中床突', 'A small transverse elevation in front of the sella turcica, continuous in front with the prechiasmatic groove and with the hypophyseal fossa behind, and with the middle clinoid processes at its sides'),
    相關關節: e('位於蝶骨體，不形成關節', 'Lies on the body of the sphenoid and forms no joint'),
    附著肌肉: e('肌肉：無；其他附著：鞍膈前緣附著於此附近', 'Muscles: none; dural attachment: the front edge of the diaphragma sellae is attached near it'),
  },
  'hypophyseal fossa': {
    主要標誌: e('蝶鞍中央的凹窩，前界為鞍結節，後界為鞍背，下方隔一層薄骨板與蝶竇相鄰', 'The hollow in the centre of the sella turcica, bounded in front by the tuberculum sellae and behind by the dorsum sellae, with a thin plate of bone separating it from the sphenoid sinus below'),
    相關關節: e('位於蝶骨體，不形成關節', 'Lies in the body of the sphenoid and forms no joint'),
    附著肌肉: e('肌肉：無；容納腦下垂體，垂體柄穿過上方的鞍膈孔；經蝶竇途徑可到達此處', 'Muscles: none; it lodges the pituitary gland, whose stalk passes through the opening of the diaphragma sellae above, and the fossa can be reached through the sphenoid sinus'),
  },
});
// ===== H3 end =====

// ===== O1 begin: oral cavity, pharynx and larynx folds and openings, ear parts, cranial cisterns, tooth parts, tongue papillae, carotid sensors, scalp and skeletal regions (card batch O1). Standard anatomy only; a field we are not sure of stays out. =====
Object.assign(CARD_EXTRAS, {
  'aryepiglottic fold': {
    附著: e('黏膜皺襞，自杓狀軟骨頂端向前上方連到會厭外側緣，內含杓會厭肌的纖維與四角膜的上緣', 'A mucosal fold running from the apex of the arytenoid cartilage forwards and upwards to the side of the epiglottis, enclosing fibres of aryepiglottic muscle and the upper edge of the quadrangular membrane'),
    毗鄰: e('構成喉口的外側緣；其外側是梨狀隱窩，內側是喉前庭；後端與杓間切跡相連', 'Forms the lateral margin of the laryngeal inlet; the piriform fossa lies lateral to it, the laryngeal vestibule medial to it, and its back end meets the interarytenoid notch'),
    作用: e('杓會厭肌收縮時把兩側皺襞拉近，縮窄喉口，吞嚥時協助防止食物進入氣道', 'When the aryepiglottic muscle contracts it draws the two folds together and narrows the laryngeal inlet, helping to keep food out of the airway during swallowing'),
  },
  auricle: {
    位置: e('外耳露在頭側的部分，位於外耳道口周圍，下端的耳垂不含軟骨', 'The part of the external ear that projects from the side of the head around the opening of the external auditory meatus; the lobule at its lower end contains no cartilage'),
    組成: e('以彈性軟骨為支架、外覆皮膚；表面有耳輪、對耳輪、耳屏、對耳屏與耳甲等隆起和凹陷', 'A framework of elastic cartilage covered by skin, with its surface relief of helix, antihelix, tragus, antitragus and concha'),
    血液供應: e('顳淺動脈與後耳動脈', 'Superficial temporal and posterior auricular arteries'),
    神經支配: e('大耳神經、耳顳神經與枕小神經分布於耳廓；迷走神經耳支分布於耳甲與外耳道一帶', 'Great auricular, auriculotemporal and lesser occipital nerves supply the auricle; the auricular branch of the vagus supplies the concha and part of the external meatus'),
    作用: e('收集聲波並導入外耳道，也有助於判斷聲音來自哪個方向', 'Collects sound waves and funnels them into the external meatus, and helps in judging the direction of a sound'),
  },
  choana: {
    位置: e('鼻腔後方通向鼻咽的開口，左右各一，又稱後鼻孔', 'The opening at the back of each nasal cavity into the nasopharynx; also called the posterior nasal aperture'),
    邊界: e('上緣是蝶骨體與犁骨翼，下緣是顎骨水平板的後緣，內側是犁骨的後緣，外側是翼突內側板', 'Bounded above by the body of the sphenoid and the ala of the vomer, below by the posterior border of the horizontal plate of the palatine bone, medially by the posterior border of the vomer and laterally by the medial pterygoid plate'),
    作用: e('讓吸入的空氣由鼻腔進入鼻咽；兩側被犁骨在中線隔開', 'Lets inspired air pass from the nasal cavity into the nasopharynx; the two openings are separated in the midline by the vomer'),
  },
  fauces: {
    位置: e('口腔通向口咽的峽部，位於口腔本體的後端', 'The isthmus between the oral cavity and the oropharynx, at the back of the oral cavity proper'),
    邊界: e('上方是軟顎與懸壅垂，下方是舌根，兩側是顎舌弓；顎扁桃體位在顎舌弓與顎咽弓之間的窩內', 'Bounded above by the soft palate and uvula, below by the root of the tongue and on each side by the glossopalatine arch; the palatine tonsil lies in the fossa between the glossopalatine and pharyngopalatine arches'),
    作用: e('吞嚥時，顎舌肌與顎咽肌收縮使它縮窄，把食團送入咽部並防止回流入口腔', 'During swallowing the palatoglossus and palatopharyngeus narrow it, pushing the bolus into the pharynx and preventing it from returning to the mouth'),
  },
  'laryngeal inlet': {
    位置: e('喉咽前壁上開向喉腔的入口，朝向後上方', 'The entrance from the laryngopharynx into the larynx, facing backwards and upwards'),
    邊界: e('前方是會厭上緣，兩側是杓會厭皺襞，後方是杓間切跡處的黏膜', 'Bounded in front by the upper edge of the epiglottis, on each side by the aryepiglottic fold and behind by the mucosa of the interarytenoid notch'),
    作用: e('吞嚥時喉上提、會厭下壓，加上杓會厭皺襞靠攏，使入口封閉，防止食物與液體進入氣道', 'During swallowing the larynx rises, the epiglottis tilts down and the aryepiglottic folds come together to close the inlet, keeping food and fluid out of the airway'),
  },
  'oral vestibule': {
    位置: e('位於唇與頰的內面和牙齒、牙齦外面之間的狹窄裂隙，是口腔的前外側部分', 'The narrow slit between the inner surface of the lips and cheeks and the outer surface of the teeth and gums, forming the front and sides of the mouth'),
    邊界: e('外側是唇與頰，內側是牙列與牙齦；後方在最後一顆大臼齒後面與口腔本體相通', 'Bounded outside by the lips and cheeks and inside by the teeth and gums; behind the last molar it communicates with the oral cavity proper'),
    內容物: e('上唇與下唇繫帶；腮腺管開口於相對上頜第二大臼齒的頰黏膜', 'The frenula of the upper and lower lips; the parotid duct opens on the cheek mucosa opposite the upper second molar'),
  },
  'piriform fossa': {
    位置: e('喉咽內位於喉口兩側的黏膜凹陷，又稱梨狀隱窩，介於杓會厭皺襞與甲狀軟骨板之間', 'A mucosal recess of the laryngopharynx on each side of the laryngeal inlet, between the aryepiglottic fold and the thyroid cartilage'),
    邊界: e('內側是杓會厭皺襞與其下的喉壁，外側是甲狀軟骨板內面與甲狀舌骨膜', 'Bounded medially by the aryepiglottic fold and the wall of the larynx beneath it, and laterally by the inner surface of the thyroid cartilage lamina and the thyrohyoid membrane'),
    內容物: e('喉上神經內支在其黏膜深面通過，位置表淺', 'The internal branch of the superior laryngeal nerve runs just beneath its mucosa'),
    臨床意義: e('魚刺等異物容易卡在此處；黏膜下的喉上神經內支可能受傷，影響喉黏膜的感覺', 'Fish bones and other foreign bodies often lodge here; the superficial internal laryngeal nerve can be injured, impairing sensation of the laryngeal mucosa'),
  },
  'tympanic cavity': {
    位置: e('顳骨岩部內的含氣腔，位於外耳道與內耳之間，屬中耳的主體', 'An air-filled space in the petrous part of the temporal bone between the external auditory meatus and the inner ear; the main part of the middle ear'),
    邊界: e('外側壁是鼓膜，內側壁是內耳的外壁（有岬、卵圓窗與圓窗）；前壁通耳咽管，後壁通乳突竇，上壁是鼓室蓋，下壁近頸靜脈球', 'The lateral wall is the tympanic membrane and the medial wall is the outer wall of the inner ear (promontory, oval and round windows); the front wall opens to the pharyngotympanic tube, the back wall to the mastoid antrum, the roof is the tegmen tympani and the floor lies near the jugular bulb'),
    內容物: e('錘骨、砧骨與鐙骨，鼓膜張肌與鐙骨肌的肌腱，鼓索，以及鼓室神經叢', 'The malleus, incus and stapes, the tendons of tensor tympani and stapedius, the chorda tympani and the tympanic plexus'),
    臨床意義: e('中耳感染可經耳咽管進入，並向後擴散到乳突，向上可波及顱中窩', 'Infection enters through the pharyngotympanic tube and can spread backwards to the mastoid and upwards towards the middle cranial fossa'),
  },
  'ambient cistern': {
    位置: e('環繞中腦兩側與背側的蛛網膜下腔擴大處，前方續接大腦腳間池，後方續接四疊體池', 'The expansion of the subarachnoid space wrapping around the sides and back of the midbrain, continuous in front with the interpeduncular cistern and behind with the quadrigeminal cistern'),
    邊界: e('內側是中腦，外側是顳葉內側面與小腦天幕游離緣', 'Bounded medially by the midbrain and laterally by the medial surface of the temporal lobe and the free edge of the tentorium'),
    內容物: e('腦脊髓液、後大腦動脈、上小腦動脈、滑車神經與基底靜脈', 'Cerebrospinal fluid, the posterior cerebral artery, superior cerebellar artery, trochlear nerve and basal vein'),
    臨床意義: e('腦疝壓迫中腦時環池變窄或消失；蛛網膜下腔出血時可見血液充填其中', 'The cistern narrows or disappears when the midbrain is compressed by herniation; blood fills it in subarachnoid haemorrhage'),
  },
  'cerebellomedullary cistern': {
    位置: e('小腦下面與延腦背側之間的蛛網膜下腔擴大處，在枕骨大孔上方，又稱大池', 'The expansion of the subarachnoid space between the lower surface of the cerebellum and the back of the medulla, just above the foramen magnum; also called the cisterna magna'),
    邊界: e('上方是小腦下面（蚓部與小腦扁桃體），前方是延腦背面，後方是蛛網膜與硬腦膜', 'Bounded above by the underside of the cerebellum (vermis and tonsils), in front by the back of the medulla and behind by the arachnoid and dura'),
    內容物: e('腦脊髓液、後下小腦動脈的分支；第四腦室正中孔開口於此', 'Cerebrospinal fluid and branches of the posterior inferior cerebellar artery; the median aperture of the fourth ventricle opens into it'),
    臨床意義: e('腦脊髓液經第四腦室正中孔流入此池（外側孔則通向外側小腦延腦池）；可由枕下穿刺取得腦脊髓液，池腔特別大時可被誤認為後顱窩病灶', 'Cerebrospinal fluid enters it through the median aperture of the fourth ventricle (the lateral apertures lead to the lateral cerebellomedullary cistern); fluid can be sampled here by suboccipital puncture, and a very large cistern can be mistaken for a lesion of the posterior fossa'),
  },
  'chiasmatic cistern': {
    位置: e('視交叉周圍的蛛網膜下腔擴大處，位於蝶骨體與鞍膈的上方', 'The expansion of the subarachnoid space around the optic chiasm, above the body of the sphenoid and the diaphragma sellae'),
    邊界: e('下方是鞍膈與蝶骨，上方與兩側是視交叉、視神經與額葉底面，後方續接大腦腳間池', 'Bounded below by the diaphragma sellae and sphenoid, above and at the sides by the optic chiasm, optic nerves and the underside of the frontal lobe, and continuous behind with the interpeduncular cistern'),
    內容物: e('腦脊髓液、視交叉、腦垂體柄、前大腦動脈近端與前交通支', 'Cerebrospinal fluid, the optic chiasm, pituitary stalk, proximal anterior cerebral arteries and the anterior communicating artery'),
    臨床意義: e('鄰近腦垂體的腫瘤向上生長時可壓迫視交叉，造成視野缺損', 'Tumours rising from the pituitary can press on the chiasm here and cause visual field defects'),
  },
  'interpeduncular cistern': {
    位置: e('位於兩側大腦腳之間的蛛網膜下腔擴大處，在乳頭體後方、腦橋上緣之上', 'The expansion of the subarachnoid space between the two cerebral peduncles, behind the mammillary bodies and above the upper edge of the pons'),
    邊界: e('後方是腦橋上部與大腦腳，前方是乳頭體與視交叉區，向兩側續接環池', 'Bounded behind by the upper pons and cerebral peduncles and in front by the mammillary bodies and chiasmatic region; it continues on each side into the ambient cistern'),
    內容物: e('腦脊髓液、基底動脈分叉處、後大腦動脈與上小腦動脈的起始部、後交通支與動眼神經', 'Cerebrospinal fluid, the bifurcation of the basilar artery, the origins of the posterior cerebral and superior cerebellar arteries, the posterior communicating artery and the oculomotor nerve'),
    臨床意義: e('基底動脈頂端與後交通支的動脈瘤破裂時，血液常先充填此池', 'Blood often fills this cistern first when an aneurysm of the basilar tip or posterior communicating artery ruptures'),
  },
  'pontocerebellar cistern': {
    位置: e('腦橋外側面與小腦之間的蛛網膜下腔，相當於橋小腦角區', 'The subarachnoid space between the side of the pons and the cerebellum, corresponding to the cerebellopontine angle'),
    邊界: e('內側是腦橋與延腦上部，後方是小腦半球前面，外側以蛛網膜與硬腦膜續向內耳道', 'Bounded medially by the pons and upper medulla, behind by the front of the cerebellar hemisphere, and laterally leading towards the internal acoustic meatus'),
    內容物: e('腦脊髓液、顏面神經與前庭耳蝸神經、三叉神經根的一部分、前下小腦動脈與迷路動脈', 'Cerebrospinal fluid, the facial and vestibulocochlear nerves, part of the root of the trigeminal nerve, the anterior inferior cerebellar artery and the labyrinthine artery'),
    臨床意義: e('前庭神經鞘瘤等橋小腦角腫瘤在此生長，可造成聽力下降、耳鳴與顏面無力', 'Cerebellopontine angle tumours such as vestibular schwannoma grow here and may cause hearing loss, tinnitus and facial weakness'),
  },
  'lateral cerebellomedullary cistern': {
    位置: e('小腦延腦池向兩側延伸的部分，位於延腦外側與小腦下面之間', 'The lateral extension of the cerebellomedullary cistern, between the side of the medulla and the underside of the cerebellum'),
    內容物: e('腦脊髓液；舌咽、迷走與副神經的根，後下小腦動脈的一段，以及從第四腦室外側孔伸出的脈絡叢', 'Cerebrospinal fluid; the roots of the glossopharyngeal, vagus and accessory nerves, a segment of the posterior inferior cerebellar artery and choroid plexus protruding from the lateral aperture of the fourth ventricle'),
    臨床意義: e('第四腦室外側孔的腦脊髓液由此流入蛛網膜下腔；鄰近的神經與動脈在此處可受病灶壓迫', 'Cerebrospinal fluid from the lateral aperture of the fourth ventricle drains into the subarachnoid space here; the nearby nerves and arteries can be compressed by lesions in this region'),
  },
  'lumbar cistern': {
    位置: e('脊髓圓錐以下至硬膜囊末端之間的蛛網膜下腔擴大處，約從第一、二腰椎延伸到第二薦椎', 'The enlarged subarachnoid space below the conus medullaris down to the end of the dural sac, roughly from the L1–L2 level to the second sacral vertebra'),
    邊界: e('外圍是硬脊膜囊，其外是硬膜外腔，再外為椎管骨壁', 'Enclosed by the dural sac, outside which lies the epidural space and then the bony wall of the vertebral canal'),
    內容物: e('腦脊髓液、終絲與馬尾神經根', 'Cerebrospinal fluid, the filum terminale and the nerve roots of the cauda equina'),
    臨床意義: e('腰椎穿刺在第三、四或第四、五腰椎之間進針，位置低於脊髓末端，神經根會漂開，較不易受傷', 'Lumbar puncture is done between L3–L4 or L4–L5, below the end of the cord, where the nerve roots float away from the needle and are seldom injured'),
  },
  'quadrigeminal cistern': {
    位置: e('位於四疊體（中腦頂蓋）後方的蛛網膜下腔，在胼胝體壓部下方與小腦上面前緣之間', 'The subarachnoid space behind the quadrigeminal plate (tectum of the midbrain), below the splenium of the corpus callosum and in front of the upper surface of the cerebellum'),
    邊界: e('前方是四疊體與松果體，上方是胼胝體壓部，下方是小腦蚓部上面，兩側向前續接環池', 'Bounded in front by the quadrigeminal plate and pineal gland, above by the splenium of the corpus callosum, below by the upper surface of the cerebellar vermis, and on each side continuous with the ambient cistern'),
    內容物: e('腦脊髓液、大腦大靜脈與其屬支、後大腦動脈與上小腦動脈的分支、滑車神經的一段', 'Cerebrospinal fluid, the great cerebral vein and its tributaries, branches of the posterior cerebral and superior cerebellar arteries and a segment of the trochlear nerve'),
    臨床意義: e('松果體區的腫瘤與大腦大靜脈的病變都位於此池附近', 'Pineal region tumours and lesions of the great cerebral vein lie close to this cistern'),
  },
  'crown of tooth': {
    位置: e('牙齒露出於牙齦以上的部分，朝向口腔，是咀嚼時接觸食物的部分', 'The part of the tooth that projects above the gum into the mouth and meets food in chewing'),
    組成: e('外層是琺瑯質，內層是牙本質，中央的髓室含牙髓；形態隨牙種不同，前牙為切緣，後牙為咬合面', 'An outer layer of enamel over dentine, with the pulp chamber in the centre; its form differs by tooth, with an incisal edge on front teeth and an occlusal surface on back teeth'),
    毗鄰: e('往根部方向在齒頸與齒根相接，兩側與鄰牙接觸，外側面對口腔前庭，內側面對口腔本體', 'Towards the root it meets the root at the neck of the tooth; its sides touch the neighbouring teeth, with the outer surface facing the oral vestibule and the inner surface facing the oral cavity proper'),
    神經支配: e('牙髓的感覺由上齒槽神經與下齒槽神經的分支傳導，皆屬三叉神經', 'Sensation of the pulp is carried by branches of the superior and inferior alveolar nerves, both from the trigeminal nerve'),
    作用: e('切斷、撕裂與磨碎食物；琺瑯質是人體最堅硬的組織', 'Cuts, tears and grinds food; enamel is the hardest tissue in the body'),
  },
  'glossopalatine arch': {
    附著: e('黏膜皺襞，自軟顎下面向下前方連到舌的側緣，內含顎舌肌', 'A mucosal fold running from the underside of the soft palate downwards and forwards to the side of the tongue, containing the palatoglossus muscle'),
    毗鄰: e('構成咽門的前界；其後方是顎扁桃體窩，與顎咽弓共同圍出扁桃體所在的窩', 'Forms the front boundary of the fauces; behind it lies the tonsillar fossa, which it encloses together with the pharyngopalatine arch'),
    作用: e('顎舌肌收縮時使軟顎下降並抬高舌後部，縮窄咽門，吞嚥時把口腔與咽隔開', 'When palatoglossus contracts it lowers the soft palate and raises the back of the tongue, narrowing the fauces and shutting off the mouth from the pharynx during swallowing'),
  },
  helicotrema: {
    位置: e('耳蝸頂端的狹小開口，在蝸軸末端', 'The small opening at the apex of the cochlea, at the end of the modiolus'),
    邊界: e('由骨螺旋板末端的游離鉤與耳蝸頂的骨壁圍成', 'Formed by the free hook at the end of the osseous spiral lamina and the bony wall of the cochlear apex'),
    作用: e('使前庭階與鼓階的外淋巴在耳蝸頂相通，聲波壓力得以由前庭階傳到鼓階，最後經圓窗釋放', 'Lets the perilymph of the scala vestibuli and scala tympani communicate at the apex, so that pressure waves pass from the scala vestibuli to the scala tympani and are finally relieved at the round window'),
  },
  incus: {
    主要標誌: e('三塊聽小骨中居中者，位於錘骨與鐙骨之間；有體、短腳、長腳與長腳末端的豆狀突，體的前面有關節面接錘骨頭', 'The middle of the three ossicles, between the malleus and stapes; it has a body, short and long limbs and a lenticular process at the end of the long limb, and the body has an articular facet for the head of the malleus'),
    相關關節: e('與錘骨頭組成錘砧關節，以豆狀突與鐙骨頭組成砧鐙關節', 'Forms the incudomalleolar joint with the head of the malleus and the incudostapedial joint with the head of the stapes through its lenticular process'),
    附著肌肉: e('肌肉：無；其他附著：短腳以韌帶固定在鼓室後壁的砧骨窩', 'Muscles: none; other attachments: the short limb is fixed by a ligament to the fossa incudis on the back wall of the tympanic cavity'),
  },
  'inferior joint cavity': {
    所屬關節: e('顳顎關節的下方腔隙', 'The lower compartment of the temporomandibular joint'),
    附著與連結: e('位於關節盤下面與下頜頭之間，襯有滑膜，並由關節囊包覆；關節盤把它與上關節腔隔開', 'Lies between the underside of the articular disc and the head of the mandible, lined by synovial membrane and enclosed by the joint capsule; the disc separates it from the superior joint cavity'),
    功能: e('主要負責鉸鏈（轉動）運動：張口初期，下頜頭在關節盤下轉動', 'Mainly allows the hinge (rotation) movement: at the start of mouth opening the mandibular head rotates beneath the disc'),
  },
  'inner ear': {
    位置: e('位於顳骨岩部內、中耳的內側', 'Lies within the petrous part of the temporal bone, medial to the middle ear'),
    組成: e('骨迷路（前庭、三個半規管與耳蝸）及其內的膜迷路；膜迷路內充滿內淋巴，與骨迷路之間隔著外淋巴', 'The bony labyrinth (vestibule, three semicircular canals and cochlea) and the membranous labyrinth within it; the membranous labyrinth holds endolymph and is surrounded by perilymph'),
    毗鄰: e('外側隔著卵圓窗與圓窗和鼓室相鄰，內側是內耳道，顏面神經與前庭耳蝸神經由此通過', 'Laterally, across the oval and round windows, it borders the tympanic cavity; medially lies the internal acoustic meatus carrying the facial and vestibulocochlear nerves'),
    血液供應: e('迷路動脈，通常源自前下小腦動脈', 'The labyrinthine artery, usually arising from the anterior inferior cerebellar artery'),
    神經支配: e('前庭耳蝸神經：耳蝸部傳導聽覺，前庭部傳導平衡覺', 'The vestibulocochlear nerve: its cochlear part carries hearing and its vestibular part carries balance'),
    作用: e('耳蝸把聲波轉成神經訊號，前庭與半規管偵測頭部位置與運動', 'The cochlea turns sound waves into nerve signals, and the vestibule and semicircular canals sense head position and movement'),
  },
  'lingual frenulum': {
    附著: e('口腔底中線上的黏膜皺襞，連接舌下面與口腔底，向前接近下齒槽弓內面', 'A midline fold of mucosa joining the underside of the tongue to the floor of the mouth, ending near the inner side of the lower alveolar arch'),
    毗鄰: e('兩側是舌下阜與舌下皺襞，頜下腺管開口於舌下阜；舌深動脈與舌神經在其兩旁走行', 'On each side lie the sublingual caruncle, where the submandibular duct opens, and the sublingual fold; the deep lingual artery and lingual nerve run beside it'),
    作用: e('固定舌的中線位置並限制舌尖上抬與前伸的幅度；過短時稱為舌繫帶過短，會影響吸吮與發音', 'Anchors the tongue in the midline and limits how far the tip can lift and protrude; when too short (tongue-tie) it can interfere with suckling and speech'),
  },
  malleus: {
    主要標誌: e('三塊聽小骨中最外側者，有頭、頸、柄、外側突與前突；柄附著於鼓膜內面', 'The outermost of the three ossicles, with a head, neck, handle, lateral process and anterior process; the handle is attached to the inner surface of the tympanic membrane'),
    相關關節: e('頭以後方的關節面與砧骨體組成錘砧關節', 'The head articulates with the body of the incus at the incudomalleolar joint'),
    附著肌肉: e('鼓膜張肌的肌腱附著於柄的上部內側，肌肉由三叉神經下頜支支配', 'The tendon of tensor tympani attaches to the upper medial part of the handle; the muscle is supplied by the mandibular division of the trigeminal nerve'),
  },
  'mastoid antrum': {
    位置: e('位於鼓室後上方、乳突內的含氣腔，經鼓室上隱窩與鼓室相通', 'An air-filled space in the mastoid process behind and above the tympanic cavity, communicating with the cavity through the epitympanic recess'),
    邊界: e('上方是鼓室蓋的延伸，隔開顱中窩；外側是乳突部的骨板；內側鄰近外半規管；下方與乳突小房相通', 'Bounded above by an extension of the tegmen tympani separating it from the middle cranial fossa, laterally by the bony plate of the mastoid, medially near the lateral semicircular canal, and below it opens into the mastoid air cells'),
    內容物: e('空氣與襯在壁上的黏膜', 'Air and the mucosal lining of its walls'),
    臨床意義: e('中耳感染可經此擴散到乳突小房，造成乳突炎，也可能向上侵犯顱中窩', 'Middle ear infection can spread through it into the mastoid air cells causing mastoiditis, and may extend upwards to the middle cranial fossa'),
  },
  'middle ear': {
    位置: e('位於顳骨岩部內，外耳道與內耳之間', 'Lies in the petrous part of the temporal bone between the external auditory meatus and the inner ear'),
    組成: e('鼓室腔、鼓膜、三塊聽小骨（錘骨、砧骨、鐙骨）、鼓膜張肌與鐙骨肌，並以耳咽管通鼻咽、以乳突竇通乳突小房', 'The tympanic cavity, tympanic membrane, three ossicles (malleus, incus and stapes), tensor tympani and stapedius; it connects to the nasopharynx by the pharyngotympanic tube and to the mastoid air cells by the mastoid antrum'),
    毗鄰: e('外側是鼓膜，內側是內耳，前方是頸動脈管，上方是顱中窩，下方是頸靜脈球，後方是乳突', 'Bounded laterally by the tympanic membrane, medially by the inner ear, in front by the carotid canal, above by the middle cranial fossa, below by the jugular bulb and behind by the mastoid'),
    血液供應: e('上頜動脈的鼓室前動脈、上行咽動脈的鼓室下動脈與後耳動脈的莖乳動脈', 'The anterior tympanic branch of the maxillary artery, the inferior tympanic branch of the ascending pharyngeal artery and the stylomastoid branch of the posterior auricular artery'),
    神經支配: e('黏膜由鼓室神經叢支配（來自舌咽神經的鼓室神經與頸鼓神經）；鼓索穿過鼓室但不支配它', 'The mucosa is supplied by the tympanic plexus (the tympanic branch of the glossopharyngeal nerve and the caroticotympanic nerves); the chorda tympani crosses the cavity but does not supply it'),
    作用: e('把空氣中的聲波經鼓膜與聽小骨放大並傳到內耳；耳咽管平衡中耳與外界的氣壓', 'Transmits and amplifies airborne sound from the tympanic membrane through the ossicles to the inner ear; the pharyngotympanic tube equalises the pressure with the outside'),
  },
  'neck of tooth': {
    位置: e('齒冠與齒根的交界處，被牙齦緣包圍，又稱齒頸線所在處', 'The junction between the crown and the root of the tooth, surrounded by the margin of the gum'),
    組成: e('琺瑯質在此與牙骨質相接；牙齦的上皮附著在這一帶', 'Where the enamel meets the cementum; the gingival epithelium attaches around this region'),
    毗鄰: e('上方是齒冠，下方是齒根與牙周膜的起始處，周圍有牙齦與齒槽骨緣', 'The crown lies above it and the root with the start of the periodontal ligament below; gum and the rim of the alveolar bone surround it'),
    作用: e('是牙齦封閉口腔與牙周組織的界線；牙菌斑堆積在此易引起牙齦炎', 'Marks the seal between the mouth and the supporting tissues of the tooth; plaque collecting here readily causes gingivitis'),
  },
  'oral cavity proper': {
    位置: e('位於牙列與牙齦的內側，是口腔位於牙弓以內的部分', 'The part of the mouth inside the dental arches, medial to the teeth and gums'),
    邊界: e('上方是硬顎與軟顎，下方是舌與口腔底（下頜舌骨肌），前外側是牙列；後方經咽門通口咽', 'Bounded above by the hard and soft palate, below by the tongue and the floor of the mouth (mylohyoid), at the front and sides by the teeth, and behind it opens through the fauces into the oropharynx'),
    內容物: e('舌、舌下阜（頜下腺管開口）與舌下皺襞（舌下腺開口）', 'The tongue, the sublingual caruncle (opening of the submandibular duct) and the sublingual folds (openings of the sublingual gland)'),
  },
  'oral fissure': {
    位置: e('上唇與下唇之間的橫向裂隙，是口腔向外的開口', 'The transverse gap between the upper and lower lips, forming the opening of the mouth to the outside'),
    邊界: e('上下緣是上唇與下唇的游離緣，兩側在口角會合', 'Bounded above and below by the free edges of the upper and lower lips, which meet at the angles of the mouth'),
    作用: e('通往口腔前庭；受口輪匝肌與其他表情肌調節而開閉，這些肌肉由顏面神經支配', 'Leads into the oral vestibule; opened and closed by orbicularis oris and other muscles of facial expression, all supplied by the facial nerve'),
  },
  'oval window': {
    位置: e('鼓室內側壁上、岬後上方的卵圓形開口，又稱前庭窗，通向前庭', 'An oval opening in the medial wall of the tympanic cavity above and behind the promontory, opening into the vestibule; also called the fenestra vestibuli'),
    組成: e('被鐙骨底與環狀韌帶封住，使中耳與內耳的外淋巴相隔', 'Closed by the base of the stapes and its annular ligament, separating the middle ear from the perilymph of the inner ear'),
    毗鄰: e('上方有顏面神經管的隆起，前下方是岬，後下方是圓窗', 'The prominence of the facial canal lies above it, the promontory in front and below, and the round window behind and below'),
    作用: e('鐙骨底在此把聽小骨的振動傳入前庭的外淋巴，啟動耳蝸內的波動', 'The stapes base here passes the vibration of the ossicles to the perilymph of the vestibule, starting the wave in the cochlea'),
  },
  'pharyngeal recess': {
    位置: e('鼻咽側壁上，耳咽管咽口後方的深凹陷', 'A deep hollow in the lateral wall of the nasopharynx behind the pharyngeal opening of the pharyngotympanic tube'),
    邊界: e('前方是耳咽管圓枕（管隆起），後方是鼻咽後壁', 'Bounded in front by the tubal elevation and behind by the posterior wall of the nasopharynx'),
    毗鄰: e('上方接近顱底與破裂孔，外側與咽顱底筋膜相鄰', 'Close to the base of the skull and the foramen lacerum above, with the pharyngobasilar fascia laterally'),
    臨床意義: e('是鼻咽癌的好發部位，癌細胞可沿顱底孔洞侵入顱內，影響腦神經', 'A common site for nasopharyngeal carcinoma, which can spread through openings in the skull base and involve cranial nerves'),
  },
  'pharyngo-epiglottic fold': {
    附著: e('黏膜皺襞，自咽側壁連到會厭外側緣', 'A mucosal fold running from the side wall of the pharynx to the lateral edge of the epiglottis'),
    毗鄰: e('位於舌根與會厭之間的會厭谷外側，內側是會厭，外側是咽側壁', 'Lies at the side of the epiglottic vallecula between the tongue root and epiglottis, with the epiglottis medially and the pharyngeal wall laterally'),
    作用: e('構成會厭谷外側的黏膜界線，使會厭與咽側壁的黏膜連續', 'Forms the lateral mucosal boundary of the vallecula and keeps the mucosa of the epiglottis continuous with that of the pharyngeal wall'),
  },
  'pharyngo-esophageal junction': {
    位置: e('喉咽下端與食道上端相接處，約在環狀軟骨下緣、第六頸椎的高度', 'Where the lower end of the laryngopharynx joins the upper end of the oesophagus, at about the level of the lower border of the cricoid cartilage and the sixth cervical vertebra'),
    毗鄰: e('前方是環狀軟骨板，後方隔著椎前筋膜貼近頸椎，兩側鄰近甲狀腺側葉', 'The cricoid lamina lies in front, the cervical vertebrae behind across the prevertebral fascia, and the lobes of the thyroid gland at each side'),
    血液供應: e('下甲狀腺動脈的分支', 'Branches of the inferior thyroid artery'),
    神經支配: e('迷走神經的咽神經叢與喉返神經', 'The pharyngeal plexus of the vagus and the recurrent laryngeal nerve'),
    作用: e('下咽縮肌最下方的環咽肌構成上食道括約肌，平時收縮，吞嚥時放鬆，防止空氣進入食道與食物逆流', 'The cricopharyngeus, the lowest part of inferior constrictor, forms the upper oesophageal sphincter; it stays contracted at rest and relaxes in swallowing, preventing air entering the oesophagus and reflux of food'),
  },
  'pharyngopalatine arch': {
    附著: e('黏膜皺襞，自軟顎向下後方連到咽側壁，內含顎咽肌', 'A mucosal fold running from the soft palate downwards and backwards to the side wall of the pharynx, containing the palatopharyngeus muscle'),
    毗鄰: e('構成咽門的後界，位在顎扁桃體後方，與顎舌弓一起圍成扁桃體窩', 'Forms the back boundary of the fauces behind the palatine tonsil and, with the glossopalatine arch, encloses the tonsillar fossa'),
    作用: e('顎咽肌收縮時縮窄咽門，並把咽與喉向上拉，協助吞嚥', 'When palatopharyngeus contracts it narrows the fauces and lifts the pharynx and larynx, assisting swallowing'),
  },
  'pharyngotympanic tube opening': {
    位置: e('耳咽管有兩個開口：鼓室口在鼓室前壁，咽口在鼻咽側壁、下鼻甲後端後方', 'The pharyngotympanic tube has two openings: the tympanic opening in the front wall of the tympanic cavity and the pharyngeal opening in the lateral wall of the nasopharynx behind the posterior end of the inferior concha'),
    邊界: e('咽口的後上方有由耳咽管軟骨形成的管隆起（耳咽管圓枕），其下有耳咽管咽肌形成的黏膜皺襞', 'Behind and above the pharyngeal opening is the tubal elevation formed by the tubal cartilage, with a mucosal fold of salpingopharyngeus below it'),
    作用: e('平時關閉，吞嚥或打哈欠時由顎帆張肌拉開，使中耳與外界氣壓相等並引流分泌物', 'Normally closed, it is pulled open by tensor veli palatini in swallowing or yawning, equalising middle-ear pressure with the outside and draining secretions'),
  },
  promontory: {
    位置: e('鼓室內側壁中央的圓形隆起，是耳蝸基底圈向外凸出形成的', 'A rounded bulge in the middle of the medial wall of the tympanic cavity, produced by the basal turn of the cochlea'),
    毗鄰: e('卵圓窗在其後上方，圓窗在其後下方；表面有淺溝容納鼓室神經叢', 'The oval window lies behind and above it and the round window behind and below; shallow grooves on its surface hold the tympanic plexus'),
    神經支配: e('表面的鼓室神經叢由舌咽神經的鼓室神經與頸鼓神經組成', 'The tympanic plexus on its surface is formed by the tympanic branch of the glossopharyngeal nerve and the caroticotympanic nerves'),
  },
  'roof of oral cavity': {
    位置: e('口腔本體的上壁，由前方的硬顎與後方的軟顎組成', 'The upper wall of the oral cavity proper, made up of the hard palate in front and the soft palate behind'),
    組成: e('硬顎以上頜骨顎突與顎骨水平板為骨架，外覆黏膜；軟顎為肌性與腱膜組成的活動部分，末端是懸壅垂', 'The hard palate has a skeleton of the palatine processes of the maxillae and the horizontal plates of the palatine bones, covered by mucosa; the soft palate is a mobile part of muscle and aponeurosis ending in the uvula'),
    毗鄰: e('上方是鼻腔底，兩側是上牙弓，後緣與咽門相接', 'The floor of the nasal cavity lies above, the upper dental arches at the sides, and the back margin meets the fauces'),
    作用: e('分隔口腔與鼻腔，使進食與呼吸可同時進行；軟顎吞嚥時上抬，封閉鼻咽', 'Separates the mouth from the nasal cavity so that eating and breathing can go on together; the soft palate rises in swallowing to close off the nasopharynx'),
  },
  'root of tooth': {
    位置: e('埋在齒槽內的部分，外覆牙骨質，以牙周膜與齒槽骨相連', 'The part embedded in the alveolus, covered by cementum and joined to the alveolar bone by the periodontal ligament'),
    組成: e('外層是牙骨質，內為牙本質，中央有根管，尖端有根尖孔供血管與神經進出牙髓；切牙與犬齒多為單根，上頜大臼齒多為三根，下頜大臼齒多為兩根', 'Cementum outside and dentine within, with a root canal in the centre and an apical foramen at the tip for vessels and nerves entering the pulp; incisors and canines usually have one root, upper molars usually three and lower molars usually two'),
    毗鄰: e('上頜後牙的根接近上頜竇底，下頜後牙的根接近下頜管，內有下齒槽神經與血管', 'The roots of the upper back teeth lie close to the floor of the maxillary sinus, and those of the lower back teeth close to the mandibular canal with the inferior alveolar nerve and vessels'),
    血液供應: e('上、下齒槽動脈的分支經根尖孔進入牙髓', 'Branches of the superior and inferior alveolar arteries enter the pulp through the apical foramen'),
    作用: e('把牙齒固定在齒槽內，並把咀嚼的力量經牙周膜傳到齒槽骨', 'Anchors the tooth in the alveolus and passes the forces of chewing through the periodontal ligament to the alveolar bone'),
  },
  'round window': {
    位置: e('鼓室內側壁上、岬後下方的開口，又稱蝸窗，位於鼓階的起始端', 'An opening in the medial wall of the tympanic cavity behind and below the promontory, at the beginning of the scala tympani; also called the fenestra cochleae'),
    組成: e('被一層薄膜（第二鼓膜）封閉，朝向鼓室', 'Closed by a thin membrane, the secondary tympanic membrane, facing the tympanic cavity'),
    毗鄰: e('位於卵圓窗的後下方，岬的後下側', 'Lies behind and below the oval window, at the back and lower side of the promontory'),
    作用: e('外淋巴被鐙骨底推動時，圓窗膜向外膨出，讓耳蝸內不可壓縮的液體得以移動', 'When the stapes pushes the perilymph the round window membrane bulges outwards, allowing the incompressible fluid in the cochlea to move'),
  },
  scalp: {
    位置: e('覆蓋顱頂的軟組織，前自眉上方，後達枕外隆凸與上項線，兩側延伸到顳線', 'The soft tissue covering the vault of the skull, from above the eyebrows in front to the external occipital protuberance and superior nuchal lines behind, and to the temporal lines at the sides'),
    組成: e('分五層：皮膚、緻密結締組織、帽狀腱膜（連接額肌與枕肌）、疏鬆結締組織與顱骨骨膜', 'Five layers: skin, dense connective tissue, the epicranial aponeurosis (joining frontalis and occipitalis), loose connective tissue and the pericranium'),
    血液供應: e('滑車上動脈與眶上動脈（前）、顳淺動脈（側）、後耳動脈與枕動脈（後）', 'The supratrochlear and supra-orbital arteries in front, the superficial temporal artery at the side, and the posterior auricular and occipital arteries behind'),
    神經支配: e('前部為滑車上神經與眶上神經，側部為耳顳神經與顴顳神經，後部為大枕神經、枕小神經與大耳神經', 'The supratrochlear and supra-orbital nerves in front, the auriculotemporal and zygomaticotemporal nerves at the side, and the greater occipital, lesser occipital and great auricular nerves behind'),
    臨床意義: e('疏鬆結締組織層是危險區：感染與血腫沿此層擴散，並可經導靜脈進入顱內', 'The loose connective tissue layer is the danger zone: infection and blood spread along it and can reach the cranial cavity through emissary veins'),
  },
  stapes: {
    主要標誌: e('三塊聽小骨中最內側、也是人體最小的骨；有頭、頸、前腳、後腳與底板，底板嵌入卵圓窗', 'The innermost of the three ossicles and the smallest bone in the body, with a head, neck, anterior and posterior limbs and a base (footplate) that fits into the oval window'),
    相關關節: e('頭與砧骨豆狀突組成砧鐙關節；底板以環狀韌帶與卵圓窗緣相連', 'The head forms the incudostapedial joint with the lenticular process of the incus; the base is joined to the margin of the oval window by the annular ligament'),
    附著肌肉: e('鐙骨肌的肌腱附著於頭頸附近的後方，鐙骨肌由顏面神經支配', 'The tendon of stapedius attaches behind the head and neck; stapedius is supplied by the facial nerve'),
  },
  'sublingual fold': {
    位置: e('口腔底舌下面兩側的黏膜隆起，自舌下阜向後外方延伸', 'A ridge of mucosa on each side of the floor of the mouth under the tongue, running backwards and outwards from the sublingual caruncle'),
    組成: e('其下方是舌下腺，舌下腺的多條小管開口在皺襞上', 'The sublingual gland lies beneath it, and several of its small ducts open along the fold'),
    毗鄰: e('內側是舌下阜，頜下腺管開口於舌下阜；外側緊貼下頜骨內面，下方是下頜舌骨肌', 'Medially lies the sublingual caruncle, where the submandibular duct opens; laterally it lies against the inner surface of the mandible, with mylohyoid below'),
    作用: e('把舌下腺的唾液引入口腔底，使口腔潤滑', 'Delivers saliva from the sublingual gland into the floor of the mouth and keeps the mouth moist'),
  },
  'superior joint cavity': {
    所屬關節: e('顳顎關節的上方腔隙', 'The upper compartment of the temporomandibular joint'),
    附著與連結: e('位於關節盤上面與顳骨關節面（下頜窩與關節結節）之間，襯有滑膜；關節盤把它與下關節腔隔開', 'Lies between the upper surface of the articular disc and the articular surface of the temporal bone (mandibular fossa and articular tubercle), lined by synovial membrane; the disc separates it from the inferior joint cavity'),
    功能: e('主要負責滑動運動：張大口時關節盤連同下頜頭一起向前滑到關節結節下方', 'Mainly allows gliding: when the mouth opens wide the disc and mandibular head slide forwards together beneath the articular tubercle'),
  },
  'terminal sulcus': {
    位置: e('舌背上呈 V 字形的淺溝，尖端向後，把舌分成前三分之二的舌體與後三分之一的舌根', 'A shallow V-shaped groove on the back of the tongue with its apex pointing backwards, dividing the front two-thirds (body) from the back third (root) of the tongue'),
    組成: e('尖端有舌盲孔，是胚胎期甲狀舌管的遺跡；輪廓狀乳突排列在溝的前方', 'The foramen caecum lies at its apex, a remnant of the embryonic thyroglossal duct; the vallate papillae lie in a row just in front of the groove'),
    毗鄰: e('溝的前方是口腔部的舌體，後方是咽部的舌根，與會厭谷相鄰', 'In front lies the oral part (body) of the tongue and behind it the pharyngeal part (root), next to the epiglottic vallecula'),
    神經支配: e('溝前的一般感覺來自舌神經、味覺來自鼓索，溝後則由舌咽神經負責', 'In front of the groove general sensation comes from the lingual nerve and taste from the chorda tympani; behind it both are supplied by the glossopharyngeal nerve'),
  },
  'diploe': {
    位置: e('顱頂骨內板與外板之間的海綿骨層', 'The layer of spongy bone between the inner and outer tables of the bones of the cranial vault'),
    組成: e('由骨小樑構成，間隙內有紅骨髓與板障靜脈（額、顳前、顳後與枕板障靜脈）', 'Made of bony trabeculae with red marrow and diploic veins (frontal, anterior temporal, posterior temporal and occipital) in its spaces'),
    毗鄰: e('兩側被緻密的外板與內板夾住；在鼻竇與乳突等含氣處被氣房取代', 'Sandwiched between the compact external and internal tables; replaced by air cells where sinuses and the mastoid are present'),
    作用: e('減輕顱骨重量並吸收衝擊，同時容納造血的紅骨髓；板障靜脈經導靜脈與頭皮及硬腦膜靜脈竇相通', 'Lightens the skull and absorbs impact while housing blood-forming red marrow; the diploic veins connect with the scalp veins and dural venous sinuses through emissary veins'),
  },
  'external table': {
    位置: e('顱頂骨的外層緻密骨板，位於板障外側，構成顱骨外表', 'The outer compact layer of the bones of the cranial vault, lying outside the diploe and forming the outer surface of the skull'),
    組成: e('較厚的緻密骨，表面覆蓋骨膜', 'Fairly thick compact bone covered by periosteum'),
    毗鄰: e('外側是骨膜與頭皮，內側是板障；顳區有顳肌附著', 'The pericranium and scalp lie outside and the diploe inside; in the temporal region the temporalis muscle attaches to it'),
  },
  'internal table': {
    位置: e('顱頂骨的內層緻密骨板，位於板障內側，面向顱腔', 'The inner compact layer of the bones of the cranial vault, lying inside the diploe and facing the cranial cavity'),
    組成: e('比外板薄而脆的緻密骨，內面有腦膜血管溝與蛛網膜顆粒小凹', 'Compact bone thinner and more brittle than the external table, with grooves for meningeal vessels and pits for arachnoid granulations on its inner surface'),
    毗鄰: e('外側是板障，內側是硬腦膜（硬腦膜外面與骨相貼）', 'The diploe lies outside it and the dura mater, which lies against the bone, inside'),
  },
  'filiform papillae': {
    位置: e('遍布舌背前三分之二的表面，是數量最多的舌乳突', 'Cover the surface of the front two-thirds of the back of the tongue; the most numerous of the lingual papillae'),
    組成: e('細長的錐狀突起，表面有角化上皮，不含味蕾', 'Slender cone-shaped projections with keratinised epithelium and no taste buds'),
    神經支配: e('一般感覺由舌神經傳導', 'General sensation is carried by the lingual nerve'),
    作用: e('使舌面粗糙，增加對食物的摩擦以利攪拌與舔食，不參與味覺', 'Roughen the surface of the tongue, increasing friction on food for moving and licking it; they take no part in taste'),
  },
  'foliate papillae': {
    位置: e('位於舌後部兩側緣，界溝前方的平行黏膜皺褶', 'Parallel folds of mucosa on the sides of the back of the tongue in front of the terminal sulcus'),
    組成: e('由數條垂直排列的黏膜皺襞組成，皺襞間的溝壁上有味蕾', 'Made of several vertical mucosal ridges with taste buds on the walls of the clefts between them'),
    神經支配: e('味覺前部由顏面神經的鼓索傳導，後部由舌咽神經傳導；一般感覺由舌神經與舌咽神經分擔', 'Taste is carried by the chorda tympani of the facial nerve anteriorly and by the glossopharyngeal nerve posteriorly; general sensation is shared by the lingual and glossopharyngeal nerves'),
    作用: e('味覺感受器，味蕾位於皺襞之間溝壁的上皮內', 'Taste receptors, with taste buds in the epithelium of the walls of the clefts between the ridges'),
  },
  'fungiform papillae': {
    位置: e('散布在舌背前部，尤其在舌尖與舌緣，夾雜在絲狀乳突之間', 'Scattered over the front of the back of the tongue, especially at the tip and sides, among the filiform papillae'),
    組成: e('圓頂狀、似蕈傘的紅色小突起，血管豐富，上表面有味蕾', 'Small red mushroom-shaped projections with a rich blood supply and taste buds on their upper surface'),
    神經支配: e('味覺由顏面神經的鼓索傳導，一般感覺由舌神經傳導', 'Taste is carried by the chorda tympani of the facial nerve and general sensation by the lingual nerve'),
    作用: e('味覺感受器，同時對溫度與觸覺敏感', 'Taste receptors, also sensitive to temperature and touch'),
  },
  'interarytenoid notch': {
    位置: e('喉口後緣中線上的黏膜凹陷，位於兩側杓狀軟骨之間', 'A depression in the mucosa at the back edge of the laryngeal inlet in the midline between the two arytenoid cartilages'),
    毗鄰: e('兩側連接杓會厭皺襞，下方是杓肌（杓橫肌與杓斜肌）覆蓋的喉後壁黏膜', 'On each side it continues into the aryepiglottic folds; below it lies the mucosa of the back wall of the larynx covering the arytenoid muscle'),
    作用: e('構成喉口的後緣，使喉口形成完整的環形邊界', 'Forms the back edge of the laryngeal inlet and completes its boundary'),
  },
  'vallate papillae': {
    位置: e('排成 V 形，位於界溝前方，數量不多但體積最大', 'Arranged in a V-shaped row just in front of the terminal sulcus; few in number but the largest of the papillae'),
    組成: e('大而圓的突起，周圍環繞凹陷的環溝；溝壁上有味蕾，溝底有漿液腺的開口，沖洗溝內的食物殘渣', 'Large rounded projections each surrounded by a trench; the walls of the trench carry taste buds and serous glands open into its floor, rinsing the trench'),
    神經支配: e('味覺與一般感覺都由舌咽神經傳導，雖然它們位在舌體後緣', 'Both taste and general sensation are carried by the glossopharyngeal nerve, although the papillae lie at the back of the body of the tongue'),
    作用: e('味覺感受器，味蕾位於環溝壁的上皮內', 'Taste receptors, with taste buds in the epithelium of the walls of the surrounding trench'),
  },
  'carotid body': {
    位置: e('位於頸總動脈分叉處後方，緊貼內頸動脈與外頸動脈之間的小而紅褐色的卵圓形小體', 'A small reddish-brown oval body behind the bifurcation of the common carotid artery, lying against the angle between the internal and external carotid arteries'),
    血液供應: e('由分叉附近外頸動脈的細小分支供應，血流量相對於體積極大', 'Supplied by small branches near the bifurcation, chiefly from the external carotid artery, with a very large blood flow for its size'),
    神經支配: e('傳入纖維由舌咽神經的頸動脈竇神經與迷走神經傳導，另有交感纖維分布', 'Afferent fibres run in the carotid sinus branch of the glossopharyngeal nerve and in the vagus, with sympathetic fibres also supplying it'),
    作用: e('化學感受器，偵測血中氧分壓下降、二氧化碳升高與酸度增加，反射性使呼吸加深加快', 'A chemoreceptor that detects a fall in blood oxygen and a rise in carbon dioxide and acidity, reflexly deepening and quickening breathing'),
  },
  'carotid sinus': {
    位置: e('頸總動脈末端至內頸動脈起始處的膨大部位', 'The dilated segment at the end of the common carotid artery that extends to the start of the internal carotid artery'),
    組成: e('動脈壁中膜較薄，外膜內有豐富的感覺神經末梢，是壓力感受器', 'The wall has a thinner tunica media and abundant sensory nerve endings in the adventitia, making it a baroreceptor'),
    神經支配: e('傳入纖維經舌咽神經的頸動脈竇神經傳到腦幹，也有迷走神經參與', 'Afferent fibres reach the brainstem in the carotid sinus branch of the glossopharyngeal nerve, with some contribution from the vagus'),
    作用: e('血壓升高時動脈壁被牽張，刺激增加，反射性使心跳減慢、血管擴張而降低血壓', 'When blood pressure rises the stretched wall increases its signals, reflexly slowing the heart and dilating vessels to lower the pressure'),
    臨床意義: e('按壓頸動脈竇可引起心跳減慢與血壓下降，甚至暈厥', 'Pressure on the carotid sinus can cause slowing of the heart, a fall in blood pressure and even fainting'),
  },
  'external auditory meatus': {
    位置: e('從耳甲底部通向鼓膜的管道，是外耳的一部分', 'The canal from the floor of the concha to the tympanic membrane, part of the external ear'),
    組成: e('外側約三分之一為軟骨部，內側約三分之二為骨部（顳骨鼓部）；管道呈略彎的 S 形，內襯皮膚，軟骨部有耵聹腺', 'The outer third is cartilaginous and the inner two-thirds bony (tympanic part of the temporal bone); the canal is gently S-shaped and lined by skin, with ceruminous glands in the cartilaginous part'),
    毗鄰: e('前方是顳顎關節的下頜頭，後方是乳突氣房，上方是顱中窩，前下方是腮腺', 'The head of the mandible at the temporomandibular joint lies in front, the mastoid air cells behind, the middle cranial fossa above and the parotid gland in front and below'),
    血液供應: e('後耳動脈、顳淺動脈與上頜動脈的耳深支', 'The posterior auricular and superficial temporal arteries and the deep auricular branch of the maxillary artery'),
    神經支配: e('耳顳神經與迷走神經耳支', 'The auriculotemporal nerve and the auricular branch of the vagus'),
    作用: e('把聲波導向鼓膜，並保護鼓膜；檢查時把耳廓向後上方拉可使管道變直', 'Conducts sound to the tympanic membrane and protects it; pulling the auricle back and upwards straightens the canal for examination'),
  },
  'retromolar trigone': {
    位置: e('下頜最後一顆大臼齒後方、下頜支前緣上方的三角形黏膜區', 'The triangular area of mucosa behind the last lower molar, over the front edge of the ramus of the mandible'),
    組成: e('覆有黏膜的下頜骨骨面，深面有顳肌腱的附著', 'Mucosa covering bone of the mandible, with the attachment of the temporalis tendon deep to it'),
    毗鄰: e('向後上方接翼下頜縫，其深面為頰肌與上咽縮肌的交接處；前方是下頜後牙的牙齦', 'Behind and above it meets the pterygomandibular raphe, where buccinator and the superior constrictor join; in front lies the gum of the lower back teeth'),
    臨床意義: e('是口腔癌的好發部位，容易早期侵犯下頜骨與翼突區', 'A common site of oral cancer, which can readily invade the mandible and pterygoid region early'),
  },
  'axial skeleton': {
    位置: e('構成身體中軸的骨骼，支撐頭、頸與軀幹', 'The bones forming the central axis of the body, supporting the head, neck and trunk'),
    組成: e('頭骨（神經顱與臟顱，含下頜骨）、舌骨、聽小骨、脊柱（椎骨、薦骨與尾骨）、胸骨與肋骨', 'The skull (neurocranium and viscerocranium, including the mandible), hyoid bone, ear ossicles, vertebral column (vertebrae, sacrum and coccyx), sternum and ribs'),
    毗鄰: e('外側以肩帶與骨盆帶連接上肢與下肢（附肢骨骼）；保護腦、脊髓與胸腔內臟', 'Laterally the pectoral and pelvic girdles connect it to the upper and lower limbs (appendicular skeleton); it protects the brain, spinal cord and thoracic organs'),
  },
  cranium: {
    位置: e('頭骨的上後部，位於脊柱上端，包圍並保護腦', 'The upper and back part of the skull, sitting on the upper end of the vertebral column and enclosing and protecting the brain'),
    組成: e('顱骨即神經顱，共 8 塊：額骨、左右頂骨、枕骨、蝶骨、左右顳骨與篩骨；與臟顱（14 塊，含下頜骨）合稱頭骨', 'The cranium is the neurocranium, 8 bones: frontal, two parietal, occipital, sphenoid, two temporal and ethmoid; with the viscerocranium (14 bones, including the mandible) it forms the skull'),
    毗鄰: e('前下方接臟顱；下方以枕髁與寰椎組成寰枕關節', 'Joins the viscerocranium in front and below; below, the occipital condyles form the atlanto-occipital joints with the atlas'),
  },
  neurocranium: {
    位置: e('頭骨中包圍並保護腦的部分，分成上方的顱蓋與下方的顱底', 'The part of the skull that encloses and protects the brain, divided into the calvaria above and the base of the skull below'),
    組成: e('額骨、左右頂骨、枕骨、蝶骨、左右顳骨與篩骨；各骨之間以冠狀縫、矢狀縫、人字縫等相連', 'The frontal, two parietal, occipital, sphenoid, two temporal and ethmoid bones, joined by sutures such as the coronal, sagittal and lambdoid'),
    毗鄰: e('前下方接臟顱，後下方的枕骨大孔通向椎管並連接脊髓', 'Joins the viscerocranium in front and below; the foramen magnum behind and below opens into the vertebral canal and continues to the spinal cord'),
  },
  'pectoral girdle': {
    位置: e('連接上肢與軀幹的骨環，位於胸廓上方兩側', 'The bony ring joining the upper limb to the trunk, lying at the upper sides of the thoracic cage'),
    組成: e('每側由鎖骨與肩胛骨組成', 'Each side consists of a clavicle and a scapula'),
    毗鄰: e('唯一的骨性連結是鎖骨內側端與胸骨柄形成的胸鎖關節；外側以肩鎖關節相連，肩胛骨與胸壁之間沒有關節，由肌肉固定', 'The only bony link with the trunk is the sternoclavicular joint between the medial end of the clavicle and the manubrium; the clavicle and scapula meet at the acromioclavicular joint, and the scapula has no joint with the chest wall but is held by muscles'),
  },
  'pelvic girdle': {
    位置: e('連接下肢與軀幹的骨環，位於脊柱下端', 'The bony ring joining the lower limb to the trunk, at the lower end of the vertebral column'),
    組成: e('由左右髖骨組成，每塊髖骨由髂骨、坐骨與恥骨癒合而成', 'Formed by the two hip bones, each made of the fused ilium, ischium and pubis'),
    毗鄰: e('後方以薦髂關節接薦骨，前方兩側髖骨在恥骨聯合相接，外側的髖臼與股骨頭組成髖關節；與薦骨、尾骨共同圍成骨盆', 'Behind, the hip bones join the sacrum at the sacroiliac joints, in front they meet at the pubic symphysis, and laterally the acetabulum receives the head of the femur at the hip joint; with the sacrum and coccyx they form the bony pelvis'),
  },
  skull: {
    位置: e('位於脊柱上端的頭部骨骼，容納腦與感覺器並支撐臉部', 'The skeleton of the head on top of the vertebral column, housing the brain and sense organs and supporting the face'),
    組成: e('頭骨共 22 塊，由神經顱 8 塊與臟顱 14 塊（含下頜骨）組成', 'The skull has 22 bones: the 8 of the neurocranium and the 14 of the viscerocranium, which include the mandible'),
    毗鄰: e('下方以枕髁與寰椎連成寰枕關節；下頜骨以顳顎關節與顳骨連接，是頭骨中唯一能活動的骨', 'Below, the occipital condyles articulate with the atlas at the atlanto-occipital joints; the mandible meets the temporal bone at the temporomandibular joint and is the only freely movable bone of the skull'),
  },
  'vertebral column': {
    位置: e('位於身體後正中線的骨性中軸，上承顱骨，下接骨盆', 'The bony axis along the back midline, carrying the skull above and joined to the pelvis below'),
    組成: e('七節頸椎、十二節胸椎、五節腰椎，加上各由數節癒合而成的薦骨與尾骨；椎骨之間有椎間盤；側面觀有頸、腰前凸與胸、薦後凸的彎曲', 'Seven cervical, twelve thoracic and five lumbar vertebrae plus the sacrum and coccyx, each formed by fused segments; intervertebral discs lie between the vertebrae, and in side view there are forward curves in the neck and lower back and backward curves in the thorax and sacrum'),
    毗鄰: e('上方以寰枕關節接顱骨，胸椎與肋骨相連，下方以薦髂關節連接骨盆帶；椎管內容納脊髓與其被膜', 'Above it joins the skull at the atlanto-occipital joints, the thoracic vertebrae articulate with the ribs, and below it joins the pelvic girdle at the sacroiliac joints; the vertebral canal contains the spinal cord and its coverings'),
  },
  viscerocranium: {
    位置: e('頭骨的前下部，構成臉部的骨性支架', 'The front and lower part of the skull forming the bony framework of the face'),
    組成: e('共 14 塊：左右上頜骨、顴骨、鼻骨、淚骨、下鼻甲、顎骨，加上犁骨與下頜骨', '14 bones: the paired maxillae, zygomatic, nasal and lacrimal bones, inferior nasal conchae and palatine bones, plus the vomer and mandible'),
    毗鄰: e('上方與後方接神經顱的額骨、篩骨與蝶骨；圍成眼眶、鼻腔與口腔', 'Joined above and behind to the frontal, ethmoid and sphenoid bones of the neurocranium; it encloses the orbits, nasal cavity and oral cavity'),
  },
});
CARD_EXTRAS['cisterna magna'] = CARD_EXTRAS['cerebellomedullary cistern'];
CARD_EXTRAS['posterior cerebellomedullary cistern'] = CARD_EXTRAS['cerebellomedullary cistern'];
// ===== O1 end =====

// ===== H4 begin: head (grade C, last 45): sella and clinoid processes, dural venous sinus grooves, palate and pterygoid landmarks, occipital and parietal skull landmarks (card batch H4). Standard anatomy only; a field we are not sure of stays out. =====
Object.assign(CARD_EXTRAS, {
  'dorsum sellae': {
    主要標誌: e('蝶鞍後方的方形骨板，上緣兩側向外突出為後床突，前面構成垂體窩的後壁，後面向後下與斜坡相延續', 'The square plate of bone behind the sella turcica; its upper border ends at each side in a posterior clinoid process, its front surface forms the back wall of the hypophyseal fossa, and its back surface slopes down into the clivus'),
    相關關節: e('位於蝶骨體，不形成關節；向下與枕骨基底部相連處為蝶枕軟骨結合，成年後融合', 'Part of the sphenoid body and forms no joint; it continues down toward the basilar part of the occipital bone at the spheno-occipital synchondrosis, which fuses in the adult'),
    附著肌肉: e('肌肉：無；其他附著：鞍膈的後緣附著於其上緣附近', 'Muscles: none; dural attachment: the back edge of the diaphragma sellae is attached near its upper border'),
  },
  'posterior clinoid process': {
    主要標誌: e('鞍背上緣兩側的圓鈍突起，位於垂體窩後外側，在前方的前床突之後', 'The blunt projection at each upper corner of the dorsum sellae, lying behind and to the side of the hypophyseal fossa, behind the anterior clinoid process in front'),
    相關關節: e('位於蝶骨體，不形成關節', 'Part of the sphenoid body and forms no joint'),
    附著肌肉: e('肌肉：無；其他附著：小腦天幕的附著緣前端與鞍膈後部附著於此', 'Muscles: none; dural attachment: the front end of the attached margin of the tentorium cerebelli and the back part of the diaphragma sellae are fixed here'),
  },
  'carotid groove': {
    主要標誌: e('蝶骨體側面的淺 S 形長溝，自破裂孔上方起始，向前上行至前床突內側，與蝶鞍外側相鄰', 'A long shallow S-shaped groove on the side of the sphenoid body, beginning above the foramen lacerum and running forward and upward to the inner side of the anterior clinoid process beside the sella turcica'),
    相關關節: e('位於蝶骨體，不形成關節', 'Lies on the sphenoid body and forms no joint'),
    附著肌肉: e('肌肉：無；容納內頸動脈的海綿竇段及其周圍的交感神經叢，外側鄰接海綿竇', 'Muscles: none; it carries the cavernous part of the internal carotid artery with its sympathetic plexus, and the cavernous sinus lies on its outer side'),
  },
  'groove for middle meningeal vessels': {
    主要標誌: e('顱腔內面分支狀的淺溝，容納中腦膜動脈及伴行的靜脈；動脈自棘孔入顱後，沿蝶骨大翼內面向外行，分成前後支再延伸到顳骨鱗部與頂骨內面，前支的溝較深', 'Branching shallow grooves on the inner surface of the cranium for the middle meningeal artery and its accompanying veins; the artery enters through the foramen spinosum, runs outward on the inner surface of the greater wing of the sphenoid, then divides into anterior and posterior branches whose grooves spread over the squamous temporal and the parietal bone, the anterior one being deeper'),
    相關關節: e('溝跨越蝶骨大翼、顳骨鱗部與頂骨，本身不形成關節', 'The groove crosses the greater wing of the sphenoid, the squamous temporal and the parietal bone and forms no joint itself'),
    附著肌肉: e('肌肉：無；容納中腦膜動脈與靜脈，前支行經翼點內面，顱側部骨折時可能傷及此動脈', 'Muscles: none; it holds the middle meningeal artery and veins, the anterior branch runs deep to the pterion, so a fracture of the side of the skull may injure this artery'),
  },
  'trigeminal impression': {
    主要標誌: e('顳骨岩部尖端前上面的淺凹，位於中顱窩底，內側靠近岩尖', 'A shallow depression on the front and upper surface of the apex of the petrous temporal bone, in the floor of the middle cranial fossa near the tip of the petrous apex'),
    相關關節: e('位於顳骨岩部，不形成關節；尖端與蝶骨及枕骨相鄰', 'Lies on the petrous temporal bone and forms no joint; the apex is next to the sphenoid and the occipital bone'),
    附著肌肉: e('肌肉：無；容納三叉神經節，其外覆有硬腦膜形成的三叉神經腔', 'Muscles: none; it lodges the trigeminal ganglion, which lies within a pouch of dura mater known as the trigeminal cave'),
  },
  'groove for superior petrosal sinus': {
    主要標誌: e('顳骨岩部上緣的淺溝，向內連向海綿竇與岩尖，向外接橫竇與乙狀竇相會處', 'A shallow groove along the upper border of the petrous temporal bone, leading in toward the cavernous sinus near the petrous apex and out toward where the transverse and sigmoid sinuses meet'),
    相關關節: e('位於顳骨岩部，不形成關節', 'Lies on the petrous temporal bone and forms no joint'),
    附著肌肉: e('肌肉：無；容納上岩竇，小腦天幕的附著緣沿岩部上緣附著於此', 'Muscles: none; it holds the superior petrosal sinus, and the attached margin of the tentorium cerebelli is fixed along the upper border of the petrous part'),
  },
  'mastoid angle of parietal bone': {
    主要標誌: e('頂骨後下方的角，嵌在顳骨乳突部上方，是人字縫與頂乳縫相會之處；內面有橫竇溝的外端', 'The back and lower corner of the parietal bone, wedged above the mastoid part of the temporal bone where the lambdoid and parietomastoid sutures meet; its inner surface carries the outer end of the groove for the transverse sinus'),
    相關關節: e('前方與顳骨乳突部相接，後方與枕骨在人字縫相接', 'Meets the mastoid part of the temporal bone in front and the occipital bone behind at the lambdoid suture'),
    附著肌肉: e('肌肉：無；內面的淺溝與橫竇外端相鄰', 'Muscles: none; the shallow groove on its inner surface lies next to the outer end of the transverse sinus'),
  },
  'basilar part of occipital bone': {
    主要標誌: e('枕骨大孔前方的四邊形厚骨板，上面向前上方傾斜，與蝶骨體共同構成斜坡；下面中線有咽結節，兩側緣有下岩竇溝', 'The thick four-sided plate of the occipital bone in front of the foramen magnum; its upper surface slopes up and forward to form the clivus with the body of the sphenoid, its lower surface has the pharyngeal tubercle in the midline, and its side edges bear the grooves for the inferior petrosal sinuses'),
    相關關節: e('向前與蝶骨體以蝶枕軟骨結合相連，成年後融合；兩側與顳骨岩部以岩枕縫相接', 'Joined in front to the sphenoid body at the spheno-occipital synchondrosis, which fuses in the adult, and at each side to the petrous temporal bone at the petro-occipital suture'),
    附著肌肉: e('頭長肌與頭前直肌附著於其下面', 'Longus capitis and rectus capitis anterior attach to its lower surface'),
  },
  'groove for inferior petrosal sinus': {
    主要標誌: e('顳骨岩部後緣與枕骨基底部外側緣之間的淺溝，向後下通向頸靜脈孔', 'A shallow groove between the back edge of the petrous temporal bone and the side edge of the basilar part of the occipital bone, leading backward and downward to the jugular foramen'),
    相關關節: e('位於岩枕縫處，不形成關節', 'Lies along the petro-occipital suture and forms no joint'),
    附著肌肉: e('肌肉：無；容納下岩竇，此竇向後下注入內頸靜脈上端', 'Muscles: none; it holds the inferior petrosal sinus, which drains into the upper end of the internal jugular vein'),
  },
  'groove for sigmoid sinus': {
    主要標誌: e('顳骨乳突部內面呈 S 形的深溝，上接橫竇溝，向下延伸到頸靜脈孔，其外側以薄骨板與乳突氣房相隔', 'The deep S-shaped groove on the inner surface of the mastoid part of the temporal bone, continuing from the groove for the transverse sinus down to the jugular foramen, separated from the mastoid air cells on its outer side by a thin plate of bone'),
    相關關節: e('溝主要位於顳骨乳突部，上接橫竇溝，下端靠近枕骨頸靜脈突並終於頸靜脈孔，本身不形成關節', 'The groove lies mainly on the mastoid part of the temporal bone, continues from the groove for the transverse sinus, ends at the jugular foramen near the jugular process of the occipital bone, and forms no joint itself'),
    附著肌肉: e('肌肉：無；容納乙狀竇，乳突炎可蔓延至此竇', 'Muscles: none; it holds the sigmoid sinus, to which infection of the mastoid can spread'),
  },
  'condylar canal': {
    主要標誌: e('枕髁後方髁窩底部的小管，向外通到乙狀竇溝附近；有些人一側或兩側不明顯', 'A small canal in the floor of the condylar fossa behind the occipital condyle, opening toward the groove for the sigmoid sinus; in some people it is small or absent on one or both sides'),
    相關關節: e('位於枕骨，不形成關節', 'Lies in the occipital bone and forms no joint'),
    附著肌肉: e('肌肉：無；通過髁導靜脈，連接乙狀竇與枕下靜脈叢', 'Muscles: none; it transmits the condylar emissary vein joining the sigmoid sinus to the suboccipital venous plexus'),
  },
  'internal occipital protuberance': {
    主要標誌: e('枕骨內面中央的隆起，是枕內嵴上端與兩側橫竇溝的會合處，位置大約對應外面的枕外隆凸', 'The prominence in the middle of the inner surface of the occipital bone where the internal occipital crest and the grooves for the transverse sinuses meet, lying roughly opposite the external occipital protuberance'),
    相關關節: e('位於枕骨，不形成關節', 'Lies on the occipital bone and forms no joint'),
    附著肌肉: e('肌肉：無；其他附著：大腦鐮、小腦天幕與小腦鐮在此附近會合附著，靜脈竇匯位於其附近', 'Muscles: none; dural attachment: the falx cerebri, tentorium cerebelli and falx cerebelli meet and attach near it, and the confluence of the sinuses lies close by'),
  },
  'groove for transverse sinus': {
    主要標誌: e('枕骨內面自枕內隆凸向兩側延伸的寬溝，向外轉入乙狀竇溝；一般右側較寬', 'The wide groove on the inner surface of the occipital bone running outward at each side from the internal occipital protuberance and turning into the groove for the sigmoid sinus; the right one is usually the wider'),
    相關關節: e('外側延伸到頂骨乳突角與顳骨，本身不形成關節', 'Its outer end extends onto the mastoid angle of the parietal bone and the temporal bone and forms no joint'),
    附著肌肉: e('肌肉：無；容納橫竇，小腦天幕的附著緣沿溝的邊緣附著', 'Muscles: none; it holds the transverse sinus, and the attached margin of the tentorium cerebelli is fixed along the edges of the groove'),
  },
  'internal occipital crest': {
    主要標誌: e('自枕內隆凸向下走到枕骨大孔後緣的正中嵴，近枕骨大孔處常分叉', 'The midline ridge running from the internal occipital protuberance down toward the back of the foramen magnum, often forking near the foramen magnum'),
    相關關節: e('位於枕骨，不形成關節', 'Lies on the occipital bone and forms no joint'),
    附著肌肉: e('肌肉：無；其他附著：小腦鐮附著於此', 'Muscles: none; dural attachment: the falx cerebelli is fixed to it'),
  },
  'groove for occipital sinus': {
    主要標誌: e('沿枕內嵴兩側向下走到枕骨大孔後緣的淺溝，不一定明顯', 'A shallow groove running down along the internal occipital crest toward the back of the foramen magnum, which is not always distinct'),
    相關關節: e('位於枕骨，不形成關節', 'Lies on the occipital bone and forms no joint'),
    附著肌肉: e('肌肉：無；容納枕竇，此竇位於小腦鐮的附著緣內', 'Muscles: none; it holds the occipital sinus, which runs in the attached margin of the falx cerebelli'),
  },
  'incisive fossa': {
    主要標誌: e('硬顎前部中線上、中門齒後方的凹窩，窩底有門齒管的開口', 'The hollow in the midline of the front of the hard palate behind the central incisor teeth, in whose floor the incisive canals open'),
    相關關節: e('位於上頜骨顎突，不形成關節；窩的位置在上頜間縫的前端', 'Lies on the palatine processes of the maxillae and forms no joint; it is placed at the front end of the intermaxillary suture'),
    附著肌肉: e('肌肉：無；通過鼻顎神經與蝶顎動脈的分支，並通向鼻腔底', 'Muscles: none; the nasopalatine nerve and branches of the sphenopalatine artery pass through it to the floor of the nose'),
  },
  'palatine process of maxilla': {
    主要標誌: e('上頜骨向內水平突出的骨板，構成硬顎前部的大部分，上面為鼻腔底，下面為口腔頂', 'The horizontal shelf of bone projecting inward from the maxilla, forming most of the front of the hard palate, with the floor of the nose above and the roof of the mouth below'),
    相關關節: e('內側與對側顎突在上頜間縫相接，後方與顎骨水平板在顎上頜縫相接', 'Meets its fellow at the intermaxillary suture on the medial side and the horizontal plate of the palatine bone behind at the palatomaxillary suture'),
    附著肌肉: e('肌肉：無；下面覆有黏膜骨膜，前部有門齒窩', 'Muscles: none; its lower surface is covered by mucoperiosteum, and the incisive fossa lies at its front'),
  },
  'intermaxillary suture': {
    附著: e('連接左右上頜骨顎突，屬於纖維性連結，沿硬顎前部中線排列', 'Joins the palatine processes of the two maxillae as a fibrous joint along the midline of the front of the hard palate'),
    毗鄰: e('前端為門齒窩，後方續接顎骨水平板之間的顎中縫', 'The incisive fossa lies at its front end, and behind it continues as the median palatine suture between the horizontal plates of the palatine bones'),
    作用: e('使硬顎前部兩半穩固相連，提供咀嚼時受力的剛性支撐', 'Binds the two halves of the front of the hard palate firmly together and gives a rigid support under chewing forces'),
  },
  'horizontal plate of palatine bone': {
    主要標誌: e('顎骨水平的四邊形骨板，構成硬顎後部；後緣游離，內側緣在中線向後突出成後鼻棘', 'The horizontal four-sided plate of the palatine bone forming the back of the hard palate; its back edge is free, and its inner edge projects backward in the midline as the posterior nasal spine'),
    相關關節: e('前緣在顎上頜縫與上頜骨顎突相接，內側緣與對側水平板相接', 'Its front edge meets the palatine process of the maxilla at the palatomaxillary suture, and its inner edge meets the plate of the other side'),
    附著肌肉: e('肌肉：無；其他附著：後緣附著軟顎的顎腱膜，後鼻棘附著懸壅垂肌', 'Muscles: none; other attachment: the palatine aponeurosis of the soft palate is fixed to its back edge, and the musculus uvulae arises from the posterior nasal spine'),
  },
  'palatomaxillary suture': {
    附著: e('連接上頜骨顎突後緣與顎骨水平板前緣，屬於纖維性連結', 'Joins the back edge of the palatine process of the maxilla to the front edge of the horizontal plate of the palatine bone as a fibrous joint'),
    毗鄰: e('呈橫行跨過硬顎，內側連接顎中縫，前方為上頜骨，後方為顎骨', 'Runs across the hard palate, meeting the median palatine suture at the middle, with the maxilla in front and the palatine bone behind'),
    作用: e('使硬顎前後兩骨堅固結合，維持硬顎的整體形狀', 'Fixes the two bones of the hard palate together and keeps its overall shape'),
  },
  'posterior nasal spine': {
    主要標誌: e('位於硬顎後緣中線的尖細小突，由左右顎骨水平板內側端合成', 'The sharp little projection in the midline of the back edge of the hard palate, formed by the inner ends of the horizontal plates of the two palatine bones'),
    相關關節: e('位於兩側顎骨水平板會合處，不形成關節', 'Formed where the horizontal plates of the two palatine bones meet and forms no joint'),
    附著肌肉: e('懸壅垂肌附著於此', 'The musculus uvulae arises from it'),
  },
  'pyramidal process of palatine bone': {
    主要標誌: e('顎骨水平板與垂直板交界處向後外側延伸的錐形突起，嵌入翼突內外側板下端之間，表面有小顎孔的開口', 'The pyramid-shaped projection at the junction of the horizontal and perpendicular plates of the palatine bone, running backward and outward into the gap between the lower ends of the medial and lateral pterygoid plates, with the openings of the lesser palatine foramina on it'),
    相關關節: e('嵌入蝶骨翼突的翼切跡，與翼突內外側板相接；前方與上頜骨相接', 'Fits into the pterygoid notch of the sphenoid between the medial and lateral pterygoid plates, and meets the maxilla in front'),
    附著肌肉: e('內翼肌的部分纖維起於此', 'Some fibres of medial pterygoid arise from it'),
  },
  'ala of vomer': {
    主要標誌: e('犁骨上緣向兩側展開的薄骨片，位於鼻中膈後上部，嵌在蝶骨體下面', 'The thin flange of bone spreading to each side along the upper border of the vomer, in the back and upper part of the nasal septum, fitting against the lower surface of the sphenoid body'),
    相關關節: e('與蝶骨體下面的蝶嘴及翼突的鞘突相接，也與顎骨蝶突相鄰', 'Meets the rostrum on the lower surface of the sphenoid body and the vaginal process of the pterygoid process, and lies next to the sphenoidal process of the palatine bone'),
    附著肌肉: e('肌肉：無；構成鼻中膈骨部的後上緣', 'Muscles: none; it forms the back and upper edge of the bony part of the nasal septum'),
  },
  'choanae': {
    主要標誌: e('鼻腔後方通向鼻咽的左右兩個開口；內側為犁骨後緣，外側為翼突內側板，上方為蝶骨體與犁骨翼，下方為顎骨水平板後緣', 'The two openings at the back of the nasal cavity into the nasopharynx; the back edge of the vomer lies medially, the medial pterygoid plate laterally, the body of the sphenoid and the ala of the vomer above, and the back edge of the horizontal plate of the palatine bone below'),
    相關關節: e('不是關節；周圍由犁骨、蝶骨與顎骨共同圍成', 'Not a joint; the opening is bounded by the vomer, the sphenoid and the palatine bones'),
    附著肌肉: e('肌肉：無；連通鼻腔與鼻咽，下緣之後為軟顎', 'Muscles: none; it connects the nasal cavity with the nasopharynx, and the soft palate lies behind its lower edge'),
  },
  'pterygoid process': {
    主要標誌: e('蝶骨體與大翼交界處向下伸出的突起，分為內側板與外側板，前方兩板相連，後方分開形成翼窩，下端有翼切跡', 'The process projecting downward from the junction of the body and greater wing of the sphenoid, divided into medial and lateral plates that join in front and part behind to enclose the pterygoid fossa, with the pterygoid notch at the lower end'),
    相關關節: e('前面與上頜骨後面相鄰，下端的翼切跡容納顎骨錐突', 'Its front lies next to the back of the maxilla, and the pterygoid notch at the lower end receives the pyramidal process of the palatine bone'),
    附著肌肉: e('外翼肌下頭起於外側板外面，內翼肌深頭起於外側板內面與翼窩', 'The lower head of lateral pterygoid arises from the outer surface of the lateral plate, and the deep head of medial pterygoid from its inner surface and the pterygoid fossa'),
  },
  'pterygoid hamulus': {
    主要標誌: e('翼突內側板下端向外彎的鉤狀小突，位於硬顎後外側的後方', 'The small hook-shaped projection that curves laterally from the lower end of the medial pterygoid plate, behind and lateral to the back of the hard palate'),
    相關關節: e('位於蝶骨翼突，不形成關節', 'Part of the pterygoid process of the sphenoid and forms no joint'),
    附著肌肉: e('肌肉：無；張顎帆肌的肌腱繞過其外側轉向內，翼下頜縫的上端附著於此', 'Muscles: none; the tendon of tensor veli palatini turns around its outer side toward the middle, and the upper end of the pterygomandibular raphe is attached to it'),
  },
  'pterygoid fossa': {
    主要標誌: e('翼突內外側板之間向後開放的凹窩，上方鄰近舟狀窩，下方連到翼切跡', 'The hollow between the medial and lateral pterygoid plates, open behind, with the scaphoid fossa above and the pterygoid notch below'),
    相關關節: e('位於蝶骨翼突，不形成關節', 'Part of the pterygoid process of the sphenoid and forms no joint'),
    附著肌肉: e('內翼肌深頭起於窩內', 'The deep head of medial pterygoid arises within the fossa'),
  },
  'scaphoid fossa': {
    主要標誌: e('翼突內側板上部根部後方的細長淺凹，位於翼窩上方、翼突內側板根部', 'The small elongated shallow hollow at the upper root of the medial pterygoid plate, above the pterygoid fossa at the root of the medial pterygoid plate'),
    相關關節: e('位於蝶骨，不形成關節', 'Lies on the sphenoid and forms no joint'),
    附著肌肉: e('張顎帆肌的部分纖維起於此', 'Part of tensor veli palatini arises from it'),
  },
  'spine of sphenoid bone': {
    主要標誌: e('蝶骨大翼後角向下突出的小棘，位於棘孔後方', 'The small spine projecting downward from the back angle of the greater wing of the sphenoid, behind the foramen spinosum'),
    相關關節: e('位於蝶骨大翼，與顳骨相鄰，不形成關節', 'Part of the greater wing of the sphenoid next to the temporal bone and forms no joint'),
    附著肌肉: e('肌肉：無；其他附著：蝶下頜韌帶附著於其尖端，張顎帆肌的部分纖維起於其附近', 'Muscles: none; other attachment: the sphenomandibular ligament is fixed to its tip, and some fibres of tensor veli palatini arise near it'),
  },
  'groove for pharyngotympanic tube': {
    主要標誌: e('蝶骨大翼後緣與顳骨岩部之間的淺溝，位於顱底外面，向內前方延伸', 'The shallow groove between the back edge of the greater wing of the sphenoid and the petrous temporal bone on the outer surface of the skull base, running forward and inward'),
    相關關節: e('位於蝶骨與顳骨岩部交界處，不形成關節', 'Lies at the junction of the sphenoid and the petrous temporal bone and forms no joint'),
    附著肌肉: e('肌肉：無；容納咽鼓管的軟骨部', 'Muscles: none; it holds the cartilaginous part of the pharyngotympanic tube'),
  },
  'jugular fossa': {
    主要標誌: e('顳骨岩部下面後部的凹窩，位於頸動脈管外口的後方，與枕骨的頸靜脈切跡共同圍成頸靜脈孔', 'The hollow on the back of the lower surface of the petrous temporal bone, behind the outer opening of the carotid canal, forming the jugular foramen together with the jugular notch of the occipital bone'),
    相關關節: e('與枕骨在頸靜脈孔處相鄰，不形成活動關節', 'Lies next to the occipital bone at the jugular foramen and forms no movable joint'),
    附著肌肉: e('肌肉：無；容納內頸靜脈上端膨大的上球', 'Muscles: none; it lodges the expanded upper bulb of the internal jugular vein'),
  },
  'mastoid notch': {
    主要標誌: e('乳突尖內側面的深溝，內側還有較淺的枕動脈溝', 'The deep groove on the inner side of the mastoid tip, with the shallower groove for the occipital artery lying medial to it'),
    相關關節: e('位於顳骨乳突部，不形成關節', 'Lies on the mastoid part of the temporal bone and forms no joint'),
    附著肌肉: e('二腹肌後腹起於此', 'The posterior belly of digastric arises from it'),
  },
  'inferior tympanic canaliculus': {
    主要標誌: e('顳骨岩部下面、位於頸動脈管外口與頸靜脈窩之間骨嵴上的小孔，向上通到鼓室', 'The small opening on the ridge of the lower surface of the petrous temporal bone between the outer opening of the carotid canal and the jugular fossa, leading up to the tympanic cavity'),
    相關關節: e('位於顳骨岩部，不形成關節', 'Lies in the petrous temporal bone and forms no joint'),
    附著肌肉: e('肌肉：無；通過舌咽神經的鼓室支與上行咽動脈的鼓室下動脈', 'Muscles: none; it transmits the tympanic branch of the glossopharyngeal nerve and the inferior tympanic artery from the ascending pharyngeal artery'),
  },
  'mastoid canaliculus': {
    主要標誌: e('頸靜脈窩外側壁上的小孔，向外穿過顳骨，通到鼓乳裂', 'The small opening in the outer wall of the jugular fossa, running outward through the temporal bone to the tympanomastoid fissure'),
    相關關節: e('位於顳骨，不形成關節', 'Lies in the temporal bone and forms no joint'),
    附著肌肉: e('肌肉：無；通過迷走神經的耳支', 'Muscles: none; it transmits the auricular branch of the vagus nerve'),
  },
  'pharyngeal tubercle': {
    主要標誌: e('枕骨基底部下面中線上、略靠前方的小隆起', 'The small prominence in the midline of the lower surface of the basilar part of the occipital bone, slightly toward the front'),
    相關關節: e('位於枕骨基底部，不形成關節', 'Lies on the basilar part of the occipital bone and forms no joint'),
    附著肌肉: e('肌肉：無；其他附著：咽縫與咽顱底筋膜附著於此', 'Muscles: none; other attachment: the pharyngeal raphe and the pharyngobasilar fascia are fixed to it'),
  },
  'occipital condyle': {
    主要標誌: e('枕骨大孔前半兩側向下突出的橢圓形關節面，前端較靠內側，內側面粗糙，上方有舌下神經管', 'The oval articular surface projecting downward at each side of the front half of the foramen magnum, its front ends lying closer to the midline, with a rough inner surface and the hypoglossal canal above its base'),
    相關關節: e('與寰椎上關節面組成寰枕關節', 'Forms the atlanto-occipital joint with the superior articular facet of the atlas'),
    附著肌肉: e('肌肉：無；其他附著：內側面的粗糙處附著翼狀韌帶', 'Muscles: none; other attachment: the alar ligament is fixed to the rough area on its inner side'),
  },
  'condylar fossa': {
    主要標誌: e('枕髁後方的淺凹，寰椎上關節面後緣在頭後仰時可進入其中', 'The shallow hollow behind the occipital condyle, into which the back edge of the superior articular facet of the atlas can enter when the head is tilted back'),
    相關關節: e('位於枕髁後方，不形成關節', 'Lies behind the occipital condyle and forms no joint'),
    附著肌肉: e('肌肉：無；底部可見髁管的開口', 'Muscles: none; the opening of the condylar canal may be seen in its floor'),
  },
  'external occipital crest': {
    主要標誌: e('自枕外隆凸向下走到枕骨大孔後緣的正中嵴', 'The midline ridge running downward from the external occipital protuberance to the back edge of the foramen magnum'),
    相關關節: e('位於枕骨，不形成關節', 'Lies on the occipital bone and forms no joint'),
    附著肌肉: e('肌肉：無；其他附著：項韌帶附著於此', 'Muscles: none; other attachment: the ligamentum nuchae is fixed to it'),
  },
  'inferior nuchal line': {
    主要標誌: e('自枕外嵴中段向兩側彎行的弧線，位於上項線的下方', 'The curved line running outward on each side from the middle of the external occipital crest, below the superior nuchal line'),
    相關關節: e('位於枕骨，不形成關節', 'Lies on the occipital bone and forms no joint'),
    附著肌肉: e('頭後大直肌止於其外側部，頭後小直肌止於其內側部', 'Rectus capitis posterior major inserts into its outer part and rectus capitis posterior minor into its inner part'),
  },
  'external occipital protuberance': {
    主要標誌: e('枕骨外面中央的隆起，在頸後上方的皮下可摸到', 'The prominence in the middle of the outer surface of the occipital bone, felt under the skin at the back of the upper neck'),
    相關關節: e('位於枕骨，不形成關節', 'Lies on the occipital bone and forms no joint'),
    附著肌肉: e('斜方肌上部纖維起於此', 'The upper fibres of trapezius arise from it'),
  },
  'supreme nuchal line': {
    主要標誌: e('枕外隆凸上方的弧形淺線，位於上項線上方；枕肌外側部起於其附近，帽狀腱膜也在此區與枕肌相連', 'The faint curved line above the external occipital protuberance and the superior nuchal line; the outer part of occipitalis arises near it, and the epicranial aponeurosis joins occipitalis in this area'),
    相關關節: e('位於枕骨，不形成關節', 'Lies on the occipital bone and forms no joint'),
    附著肌肉: e('枕肌起於其外側部附近；其他附著：帽狀腱膜在此區與枕肌相連', 'Occipitalis arises near its outer part; other attachment: the epicranial aponeurosis joins occipitalis in this area'),
  },
  'sagittal suture': {
    附著: e('連接左右頂骨，屬於纖維性連結，沿顱頂中線前後走行', 'Joins the two parietal bones as a fibrous joint, running from front to back along the midline of the cranial vault'),
    毗鄰: e('前端在前囟點與冠狀縫相會，後端在人字點與人字縫相會；深面為上矢狀竇', 'Meets the coronal suture at bregma in front and the lambdoid suture at lambda behind; the superior sagittal sinus lies deep to it'),
    作用: e('使兩側頂骨固定連結，並在嬰兒期容許顱骨隨腦生長而擴大', 'Binds the two parietal bones together and in infancy allows the skull to enlarge as the brain grows'),
  },
  'parietal foramen': {
    主要標誌: e('頂骨後上部靠近矢狀縫的小孔，常成對出現，有時只在一側存在或完全缺如', 'The small opening in the back and upper part of the parietal bone near the sagittal suture, often in a pair, sometimes present on one side only or absent'),
    相關關節: e('位於頂骨，不形成關節', 'Lies in the parietal bone and forms no joint'),
    附著肌肉: e('肌肉：無；通過頂導靜脈，連接頭皮靜脈與上矢狀竇', 'Muscles: none; it transmits a parietal emissary vein joining the scalp veins to the superior sagittal sinus'),
  },
  'lambda': {
    主要標誌: e('矢狀縫與人字縫相會的點，位於顱頂後方，新生兒的後囟位於此處', 'The point at the back of the cranial vault where the sagittal and lambdoid sutures meet, the site of the posterior fontanelle in the newborn'),
    相關關節: e('為兩側頂骨與枕骨交會的縫點，不形成關節', 'A suture point where the two parietal bones and the occipital bone meet and forms no joint'),
    附著肌肉: e('肌肉：無；顱頂測量與定位的標誌點', 'Muscles: none; a landmark point used in measuring and locating positions on the cranial vault'),
  },
  'bregma': {
    主要標誌: e('矢狀縫與冠狀縫相會的點，位於顱頂前方，新生兒的前囟位於此處，約在出生後 18 至 24 個月閉合', 'The point at the front of the cranial vault where the sagittal and coronal sutures meet, the site of the anterior fontanelle in the newborn, which closes at about 18 to 24 months of age'),
    相關關節: e('為額骨與兩側頂骨交會的縫點，不形成關節', 'A suture point where the frontal bone and the two parietal bones meet and forms no joint'),
    附著肌肉: e('肌肉：無；頭部測量與顱骨定位的標誌點', 'Muscles: none; a landmark point used in measuring the skull and locating positions on it'),
  },
});
// ===== H4 end =====

// ===== F1 begin: abdominal and pelvic fasciae, peritoneal folds and ligaments, pelvic joint ligaments and the superior mesenteric ganglion (card batch F1). Standard anatomy only; a field we are not sure of stays out. =====
Object.assign(CARD_EXTRAS, {
  'transversalis fascia': {
    附著: e('貼在腹橫肌內面的薄層筋膜，向上續於橫膈下面的筋膜，向下續於髂筋膜；下方附著於髂脊內唇、腹股溝韌帶與恥骨，在腹股溝韌帶中點上方形成深環的邊緣', 'The thin fascia lining the inner surface of transversus abdominis, continuous above with the fascia on the under surface of the diaphragm and below with the iliac fascia; it is fixed to the inner lip of the iliac crest, the inguinal ligament and the pubis, and forms the margin of the deep inguinal ring above the midpoint of the inguinal ligament'),
    毗鄰: e('外側緊貼腹橫肌，內側隔著腹膜外脂肪與壁層腹膜相對；精索在深環處帶出一層向外翻出的腹橫筋膜，成為內精索筋膜', 'Lies directly against transversus abdominis on its outer side and, separated by extraperitoneal fat, faces the parietal peritoneum on its inner side; at the deep ring it is drawn out around the spermatic cord as the internal spermatic fascia'),
    作用: e('為腹壁最深的一層筋膜，包住腹腔並協助維持腹壁的完整；腹股溝管後壁的強度部分靠它，薄弱時與直接疝氣和間接疝氣的發生有關', 'The deepest fascial layer of the abdominal wall, enclosing the abdominal cavity and helping to keep the wall intact; it contributes to the strength of the back wall of the inguinal canal, and weakness here is related to inguinal hernia'),
  },
  'cremasteric fascia': {
    附著: e('由腹內斜肌與腹橫肌下緣的肌束及其筋膜在精索周圍延伸而成，包住提睪肌的肌袢，向上續於這兩塊肌肉的筋膜', 'Formed around the spermatic cord by the muscle slips of the lower internal oblique and transversus abdominis and their fascia, enclosing the loops of the cremaster muscle and continuous above with the fascia of those muscles'),
    毗鄰: e('是精索與睪丸的第二層被膜：深面是內精索筋膜，淺面是外精索筋膜', 'The middle covering of the spermatic cord and testis, with the internal spermatic fascia deep to it and the external spermatic fascia superficial to it'),
    作用: e('含提睪肌，收縮時上提睪丸，協助調節睪丸的溫度，並在受到刺激時引起提睪肌反射', 'Contains the cremaster muscle, which draws the testis upward to help regulate its temperature and produces the cremasteric reflex when stimulated'),
  },
  'internal spermatic fascia': {
    附著: e('起自深環處向外翻出的腹橫筋膜，沿精索向下延伸，包住精索與睪丸', 'Arises from the transversalis fascia drawn out at the deep inguinal ring and extends down along the spermatic cord to enclose the cord and testis'),
    毗鄰: e('是精索被膜最深的一層，外側依序為提睪肌筋膜與外精索筋膜；內面貼近輸精管與精索內其他結構', 'The innermost covering of the spermatic cord, with the cremasteric fascia and then the external spermatic fascia outside it; its deep surface lies against the ductus deferens and the other contents of the cord'),
    作用: e('構成精索與睪丸的最內層筋膜被膜，與其外兩層一同保護並包裹精索內容物', 'Forms the innermost fascial covering of the spermatic cord and testis and, with the two layers outside it, protects and encloses the contents of the cord'),
  },
  'external spermatic fascia': {
    附著: e('起自淺環邊緣，由腹外斜肌腱膜向下延續包住精索，與淺環的內外腳纖維相連', 'Arises from the margin of the superficial inguinal ring as a continuation of the external oblique aponeurosis around the cord, joining the fibres of the medial and lateral crura of the ring'),
    毗鄰: e('是精索被膜最淺的一層，內側為提睪肌筋膜；其外是陰囊的肉膜與皮膚', 'The outermost fascial covering of the spermatic cord, with the cremasteric fascia deep to it; the dartos and skin of the scrotum lie outside it'),
    作用: e('構成精索與睪丸的最外層筋膜被膜，保護精索內容物，並使精索在陰囊內隨睪丸活動', 'Forms the outermost fascial covering of the spermatic cord and testis, protecting its contents and letting the cord move with the testis in the scrotum'),
  },
  'perineal membrane': {
    附著: e('張於恥骨弓下方的堅韌三角形纖維膜，兩側附著於坐骨恥骨枝，後緣游離並與會陰體和淺橫會陰肌的筋膜相連；尿道穿過其中央，女性還有陰道穿過', 'A tough triangular fibrous sheet stretched across the pubic arch, attached on each side to the ischiopubic ramus, its posterior border free and joined to the perineal body and the fascia of the superficial transverse perineal muscle; the urethra passes through its middle, and in the female the vagina as well'),
    毗鄰: e('位於尿生殖三角，上方是會陰深隙（含尿道括約肌），下方是會陰淺隙；陰莖（或陰蒂）腳與球部的上面附著於它的下面', 'Lies in the urogenital triangle with the deep perineal space (containing the urethral sphincter) above it and the superficial perineal space below; the crura and the bulb of the penis (or clitoris) are attached to its lower surface'),
    作用: e('支撐尿道與外生殖器的根部，並使會陰深、淺兩隙分隔；與會陰體共同穩定骨盆底的前部', 'Supports the urethra and the roots of the external genitalia and separates the deep and superficial perineal spaces; with the perineal body it steadies the front of the pelvic floor'),
  },
  'pelvic peritoneum': {
    附著: e('腹部腹膜越過骨盆入口後的延續，覆蓋骨盆壁上部與盆腔器官的上面，向下止於腹膜反折處；其下為腹膜外的盆腔筋膜與腹膜下組織', 'The continuation of the abdominal peritoneum across the pelvic inlet, covering the upper pelvic wall and the upper surfaces of the pelvic organs and turning back at the level of the peritoneal reflections, with extraperitoneal pelvic fascia and subperitoneal tissue beneath'),
    毗鄰: e('覆蓋膀胱上面、直腸上部與（女性）子宮及輸卵管；男性在膀胱與直腸間形成直腸膀胱陷凹，女性則在膀胱與子宮間形成膀胱子宮陷凹、子宮與直腸間形成子宮直腸陷凹', 'Covers the upper surface of the bladder, the upper rectum and in the female the uterus and uterine tubes; in the male it forms the rectovesical pouch between bladder and rectum, and in the female the vesico-uterine pouch between bladder and uterus and the recto-uterine pouch between uterus and rectum'),
    作用: e('形成骨盆腔內光滑的漿膜面，使器官能互相滑動；腹膜腔內的液體或膿液在直立或平臥時易積在這些陷凹', 'Provides a smooth serous surface so the pelvic organs can glide on one another; fluid or pus in the peritoneal cavity tends to collect in these pouches'),
  },
  'medial umbilical ligament': {
    附著: e('臍動脈閉鎖後的纖維索，下端起自內髂動脈前幹的通暢部分（上膀胱動脈起點附近），沿膀胱側面斜向前上方，止於臍', 'The fibrous cord left when the umbilical artery closes; its lower end continues from the patent part of the anterior trunk of the internal iliac artery near the origin of the superior vesical artery, and it runs forward and upward along the side of the bladder to the umbilicus'),
    毗鄰: e('位於前腹壁內面，在腹膜下隆起成內側臍襞；位於正中臍韌帶外側、下腹壁動脈所形成的外側臍襞內側', 'Lies on the inner surface of the anterior abdominal wall and raises the medial umbilical fold of peritoneum, lateral to the median umbilical ligament and medial to the lateral umbilical fold made by the inferior epigastric vessels'),
    作用: e('胎兒時期為輸送血液到胎盤的臍動脈，出生後閉鎖成為韌帶，沒有功能；它與外側臍襞圍出內側腹股溝窩', 'In the fetus it was the umbilical artery carrying blood to the placenta; after birth it closes into a ligament without function, and with the lateral umbilical fold it bounds the medial inguinal fossa'),
  },
  'median umbilical ligament': {
    附著: e('臍尿管閉鎖後的纖維索，下端連於膀胱尖，沿前腹壁內面正中向上，止於臍', 'The fibrous cord left when the urachus closes, attached below to the apex of the bladder and running up the midline of the inner surface of the anterior abdominal wall to the umbilicus'),
    毗鄰: e('在腹膜下隆起成正中臍襞，位於兩側內側臍韌帶之間；膀胱充盈時可與膀胱一起上升', 'Raises the median umbilical fold of peritoneum in the midline between the two medial umbilical ligaments; it rises with the bladder when the bladder fills'),
    作用: e('是胎兒期連接膀胱與尿囊的臍尿管遺跡，出生後沒有功能；若未完全閉鎖，可形成臍尿管瘻管或囊腫', 'The remnant of the urachus that joined the fetal bladder to the allantois, without function after birth; incomplete closure can leave a urachal fistula or cyst'),
  },
  'falciform ligament': {
    附著: e('由腹膜形成的鐮刀狀雙層皺襞，前上緣附著於橫膈下面與臍以上的前腹壁，後緣附著於肝的前上面，游離的下緣內含肝圓韌帶，把肝的前面分為左右兩部', 'A sickle-shaped double fold of peritoneum, attached by its anterosuperior margin to the under surface of the diaphragm and the anterior abdominal wall above the umbilicus and by its posterior margin to the front and upper surface of the liver, its free lower border containing the round ligament of the liver, dividing the front of the liver into right and left parts'),
    毗鄰: e('游離的下緣內含肝圓韌帶（臍靜脈遺跡）；向後上方兩層分開，右層續成肝冠狀韌帶的上層，左層續成左三角韌帶', 'Its free lower border contains the round ligament of the liver, the remnant of the umbilical vein; toward the back and above its two layers separate, the right layer continuing as the upper layer of the coronary ligament of the liver and the left layer as the left triangular ligament'),
    作用: e('把肝固定於前腹壁與橫膈，並在前面作為左右肝葉的分界；臍旁小靜脈經鐮狀韌帶游離緣與門靜脈相通', 'Anchors the liver to the front abdominal wall and diaphragm and marks the division between the right and left parts of the liver at the front; small paraumbilical veins run in its free border and link the umbilical region with the portal vein'),
  },
  'triangular ligament': {
    附著: e('冠狀韌帶向左右兩端延伸成的三角形腹膜皺襞：左三角韌帶連肝左葉上面與橫膈，右三角韌帶連肝右葉後上部與橫膈，兩者皆由冠狀韌帶上下兩層在兩端會合而成', 'The triangular peritoneal folds at the left and right ends of the coronary ligament: the left triangular ligament joins the upper surface of the left lobe of the liver to the diaphragm, and the right triangular ligament joins the back of the right lobe to the diaphragm, each formed where the upper and lower layers of the coronary ligament meet at its end'),
    毗鄰: e('右三角韌帶圍出肝裸區的右端；左三角韌帶較長，靠近食道腹部與胃賁門，兩者都是冠狀韌帶向兩端延伸的腹膜皺襞', 'The right triangular ligament limits the right end of the bare area of the liver; the left triangular ligament is longer and lies near the abdominal part of the oesophagus and the cardia of the stomach; both are peritoneal folds extending from the ends of the coronary ligament'),
    作用: e('把肝兩端固定於橫膈，與冠狀韌帶、鐮狀韌帶一起維持肝在腹腔的位置；手術游離左外側葉時需切開左三角韌帶', 'Fix the two ends of the liver to the diaphragm and, with the coronary and falciform ligaments, hold the liver in position; the left triangular ligament is divided to mobilise the left lateral part of the liver at operation'),
  },
  'ligamentum venosum': {
    附著: e('胎兒靜脈導管閉鎖後的纖維索，下端連於門靜脈左支，沿肝臟面的靜脈韌帶裂向上，止於下腔靜脈或肝左靜脈附近，並與小網膜的上端相連', 'The fibrous cord left when the fetal ductus venosus closes, attached below to the left branch of the portal vein, running up in the fissure for the ligamentum venosum on the visceral surface of the liver to the region of the inferior vena cava or left hepatic vein, and continuous with the upper end of the lesser omentum'),
    毗鄰: e('位於肝臟面左側的裂內，把尾狀葉與左外側葉分開；其前方是左外側葉，後方是尾狀葉', 'Lies in the fissure on the left side of the visceral surface of the liver, separating the caudate lobe behind from the left lateral part in front'),
    作用: e('是胎兒期將臍靜脈血直接導入下腔靜脈的靜脈導管遺跡，出生後沒有功能，作為肝臟面的分區標誌', 'The remnant of the ductus venosus that carried umbilical venous blood directly to the inferior vena cava in the fetus; after birth it has no function and serves as a landmark dividing the visceral surface of the liver'),
  },
  'hepatoduodenal ligament': {
    附著: e('小網膜的右側部分，上方連於肝門，下方連於十二指腸上部，右側為游離緣', 'The right part of the lesser omentum, attached above to the porta hepatis and below to the first part of the duodenum, with a free right margin'),
    毗鄰: e('內含總膽管（右前）、肝固有動脈（左前）與門靜脈（後方），並有淋巴管與神經叢；游離緣的後方為網膜孔，再後方為下腔靜脈', 'Contains the bile duct (right anterior), the proper hepatic artery (left anterior) and the portal vein (behind), with lymphatics and nerve plexuses; behind its free margin is the omental foramen and behind that the inferior vena cava'),
    作用: e('把肝門與十二指腸相連並包住進出肝的三條主要管道；手術中以手指壓迫此韌帶可暫時阻斷肝的血流', 'Joins the porta hepatis to the duodenum and encloses the three main structures entering and leaving the liver; compressing it with the fingers at operation can temporarily stop blood flow to the liver'),
  },
  'hepatogastric ligament': {
    附著: e('小網膜的左側部分，上方附於肝門左側與靜脈韌帶裂，下方附於胃小彎', 'The left part of the lesser omentum, attached above to the left side of the porta hepatis and the fissure for the ligamentum venosum and below to the lesser curvature of the stomach'),
    毗鄰: e('兩層腹膜之間靠近胃小彎處含有胃左、胃右動脈及其伴行靜脈、淋巴結與神經；其後方為網膜囊', 'Between its two layers near the lesser curvature run the left and right gastric arteries with their veins, lymph nodes and nerves; the lesser sac lies behind it'),
    作用: e('把胃小彎連於肝，構成網膜囊前壁的一部分，並為胃的血管與神經提供通路', 'Joins the lesser curvature of the stomach to the liver, forms part of the front wall of the lesser sac and carries vessels and nerves to the stomach'),
  },
  'lesser omentum': {
    附著: e('由腹膜構成的雙層皺襞，上方附於肝門與靜脈韌帶裂，下方附於胃小彎與十二指腸上部的起始段；包含肝胃韌帶與肝十二指腸韌帶兩部分', 'A double fold of peritoneum attached above to the porta hepatis and the fissure for the ligamentum venosum, and below to the lesser curvature of the stomach and the first part of the duodenum; it consists of the hepatogastric and hepatoduodenal ligaments'),
    毗鄰: e('構成網膜囊的前壁；右側游離緣內有膽管、肝固有動脈與門靜脈，並與網膜孔前緣相鄰；兩層在胃小彎處分開，包住胃的前後面', 'Forms the front wall of the lesser sac; its right free margin contains the bile duct, proper hepatic artery and portal vein and lies in front of the omental foramen; at the lesser curvature its two layers separate to cover the front and back of the stomach'),
    作用: e('連接肝、胃與十二指腸，提供胃與肝血管及神經的通路，並將網膜囊與大腹膜腔部分分隔', 'Joins the liver to the stomach and duodenum, carries vessels and nerves to the stomach and liver, and partly separates the lesser sac from the greater sac'),
  },
  'greater omentum': {
    附著: e('四層腹膜構成的圍裙狀皺襞，上緣附於胃大彎與十二指腸上部的起始段，向下垂在橫結腸與小腸前方，再折返向上附於橫結腸', 'An apron-like fold of four layers of peritoneum attached to the greater curvature of the stomach and the first part of the duodenum, hanging down in front of the transverse colon and small intestine and then turning back up to attach to the transverse colon'),
    毗鄰: e('位於前腹壁後方，覆蓋橫結腸與小腸；胃網膜左、右動脈在它與胃大彎相連處的兩層之間行走；胃結腸韌帶與胃脾韌帶為其上部的延續', 'Lies behind the front abdominal wall over the transverse colon and small intestine; the left and right gastro-omental arteries run between its layers along the greater curvature; the gastrocolic and gastrosplenic ligaments are continuations of its upper part'),
    作用: e('含豐富脂肪，具有保暖與緩衝作用；能移動包裹發炎部位，限制腹膜炎的擴散，因此被稱為腹部的警察', 'Rich in fat, it insulates and cushions; it can move to wrap around an inflamed area and limit the spread of peritonitis, and so is called the policeman of the abdomen'),
  },
  'sigmoid mesocolon': {
    附著: e('乙狀結腸的腹膜繫膜，根部呈倒 V 形，左支沿左腰大肌內側緣與髂窩上行，右支向下走到第三薦椎前方，在此續於直腸的腹膜', 'The peritoneal fold supporting the sigmoid colon, its root shaped like an inverted V, one limb running up along the medial border of left psoas major and the iliac fossa and the other down in front of the third sacral vertebra, where it passes into the peritoneum of the rectum'),
    毗鄰: e('兩層腹膜之間含乙狀結腸動脈、上直腸動脈及其靜脈、淋巴管與神經；根部兩支夾角處的深面有左輸尿管與左髂總血管分叉經過', 'Between its two layers run the sigmoid arteries, superior rectal vessels, lymphatics and nerves; the left ureter and the bifurcation of the left common iliac vessels pass deep to the angle between the two limbs of its root'),
    作用: e('讓乙狀結腸有較大的活動度並供給血管神經；活動度過大時，乙狀結腸可能沿繫膜扭轉。根部倒 V 形的頂點處有一個小腹膜凹陷，即乙狀結腸間隱窩，開口朝下，左輸尿管在它後方經過', 'Gives the sigmoid colon considerable mobility and carries its vessels and nerves; too much mobility can let the sigmoid colon twist on its mesocolon. A single small peritoneal pocket, the intersigmoid recess, lies at the apex of the inverted V of the root and opens downwards, with the left ureter passing behind it'),
  },
  'root of mesentery': {
    附著: e('小腸繫膜附著於後腹壁的斜線，由左側第二腰椎旁的十二指腸空腸曲開始，向右下斜行，終於右薦髂關節附近的迴盲部處', 'The oblique line along which the mesentery is attached to the posterior abdominal wall, running from the duodenojejunal flexure at the left of the second lumbar vertebra down and to the right to the ileocolic junction near the right sacro-iliac joint'),
    毗鄰: e('行經的後方構造依序為十二指腸水平部、腹主動脈、下腔靜脈、右輸尿管與右腰大肌；上腸繫膜血管由此進入小腸繫膜', 'In its course it crosses in front of the horizontal part of the duodenum, abdominal aorta, inferior vena cava, right ureter and right psoas major; the superior mesenteric vessels enter the mesentery here'),
    作用: e('是小腸繫膜與後腹壁的附著線，使小腸懸吊於腹腔，並把腹腔分成左右兩側的結腸下間隙，限制感染或積液的擴散方向', 'The line of attachment of the mesentery to the back wall of the abdomen, suspending the small intestine and dividing the infracolic space into right and left parts, which influences the spread of infection or fluid'),
  },
  'transverse mesocolon': {
    附著: e('橫結腸的腹膜繫膜，根部沿胰腺前面橫行，右側起於右腎前方與十二指腸降部，左側終於左腎前方，以與大網膜後層相連的方式附於橫結腸', 'The peritoneal fold of the transverse colon, its root running across the front of the pancreas from the right kidney and descending duodenum on the right to the front of the left kidney on the left, and attached to the transverse colon where it joins the back layer of the greater omentum'),
    毗鄰: e('兩層腹膜之間含中結腸血管與神經；上方為網膜囊與胃，下方為小腸；上腸繫膜血管自胰頸下緣、根部下方出現，進入小腸繫膜', 'Between its two layers run the middle colic vessels and nerves; the lesser sac and stomach lie above it and the small intestine below; the superior mesenteric vessels emerge below the lower border of the neck of the pancreas, beneath its root, to enter the mesentery'),
    作用: e('把橫結腸懸吊於後腹壁，並把腹腔分為結腸上與結腸下兩個區；為血管神經提供通路', 'Suspends the transverse colon from the back wall of the abdomen and divides the peritoneal cavity into supracolic and infracolic compartments, carrying vessels and nerves'),
  },
  'mesentery': {
    附著: e('由兩層腹膜組成的扇形皺襞，根部沿斜線附著於後腹壁，游離緣附於空腸與迴腸，把小腸懸吊於腹腔', 'A fan-shaped fold of two layers of peritoneum, its root attached along an oblique line to the posterior abdominal wall and its free edge attached to the jejunum and ileum, suspending the small intestine in the abdomen'),
    毗鄰: e('兩層之間含空腸與迴腸動脈、靜脈（來自上腸繫膜血管）、淋巴管、淋巴結、神經與脂肪；近腸管處的血管形成動脈弓與直血管', 'Between the layers run the jejunal and ileal arteries and veins from the superior mesenteric vessels, with lymphatics, lymph nodes, nerves and fat; near the bowel the vessels form arcades and vasa recta'),
    作用: e('使小腸有很大的活動度，並提供血管、淋巴與神經的通路；繫膜扭轉可導致腸管缺血', 'Gives the small intestine wide mobility and carries its blood vessels, lymphatics and nerves; twisting of the mesentery can cause ischaemia of the bowel'),
  },
  'taenia mesocolica': {
    附著: e('結腸三條縱行肌帶之一，沿結腸繫膜附著處縱行，在橫結腸為橫結腸繫膜附著處', 'One of the three longitudinal muscle bands of the colon, running along the line where the mesocolon is attached; on the transverse colon it marks the attachment of the transverse mesocolon'),
    毗鄰: e('與網膜帶、游離帶並列，三條帶在闌尾根部匯合；走在腸壁與繫膜附著線之間，繫膜內的直血管在此附近穿入腸壁', 'Lies alongside the omental and free bands, and all three converge at the base of the appendix; it runs along the mesocolic attachment, near where the straight vessels from the mesocolon enter the bowel wall'),
    作用: e('由結腸壁外層縱走肌聚集而成，因短於腸管而使腸壁皺縮形成結腸袋，並提供結腸縱向收縮的力量', 'Formed by the gathered outer longitudinal muscle of the colon, it is shorter than the bowel, so it puckers the wall into haustra and provides longitudinal contraction of the colon'),
  },
  'taenia omentalis': {
    附著: e('結腸三條縱行肌帶之一，在橫結腸為大網膜附著處，在其他部位多靠近腸脂垂排列', 'One of the three longitudinal muscle bands of the colon; on the transverse colon it marks the attachment of the greater omentum, and elsewhere the omental appendices are arranged close to it'),
    毗鄰: e('與結腸繫膜帶、游離結腸帶並列，三條帶在闌尾根部匯合；位置隨結腸各段而變，在橫結腸為朝前上方、大網膜附著的一條', 'Lies alongside the mesocolic and free bands, and all three converge at the base of the appendix; on the transverse colon it is the anterosuperior band to which the greater omentum is attached'),
    作用: e('由結腸壁外層縱走肌聚集而成，使結腸縮短並形成結腸袋，也是術中辨認結腸與找尋闌尾的標誌', 'Formed by the gathered outer longitudinal muscle of the colon, it shortens the colon and forms the haustra, and serves as a guide to the colon and to the appendix at operation'),
  },
  'sacrospinous ligament': {
    所屬關節: e('不屬於特定關節，為骨盆的穩定韌帶，抵抗薦骨在薦髂關節處向前傾轉', 'Belongs to no particular joint; a stabilising ligament of the pelvis that resists forward tilting of the sacrum at the sacro-iliac joint'),
    附著與連結: e('呈三角形，由薦骨與尾骨外側緣向外側變窄，止於坐骨棘；位於薦粗隆韌帶前方，其肌性對應物是尾骨肌，並與尾骨肌相連', 'Triangular, passing from the lateral borders of the sacrum and coccyx and narrowing outward to the ischial spine; it lies in front of the sacrotuberous ligament and is blended with coccygeus'),
    功能: e('與薦粗隆韌帶一起把坐骨大切跡與坐骨小切跡轉成坐骨大孔與坐骨小孔；坐骨棘附近是陰部神經與陰部內血管通過的位置，也是陰部神經阻滯的標誌', 'With the sacrotuberous ligament it converts the greater and lesser sciatic notches into the greater and lesser sciatic foramina; near the ischial spine the pudendal nerve and internal pudendal vessels pass, and it is a landmark for pudendal nerve block'),
  },
  'sacrotuberous ligament': {
    所屬關節: e('不屬於特定關節，為骨盆的穩定韌帶，抵抗薦骨在薦髂關節處向前傾轉', 'Belongs to no particular joint; a stabilising ligament of the pelvis that resists forward tilting of the sacrum at the sacro-iliac joint'),
    附著與連結: e('起自髂後上棘、髂後下棘、薦骨下部外側緣與尾骨上部，纖維向下外側集中，止於坐骨粗隆；下端的纖維轉向前延伸成鐮狀突，附於坐骨枝', 'Arises from the posterior superior and posterior inferior iliac spines, the lateral margins of the lower sacrum and the upper coccyx, converges downward and outward and is attached to the ischial tuberosity, its lower fibres sweeping forward as the falciform process along the ischial ramus'),
    功能: e('與薦棘韌帶一起圍成坐骨大孔與坐骨小孔；臀大肌部分纖維起於此韌帶，股二頭肌長頭的肌腱與它相連；陰部神經與陰部內血管出坐骨大孔後，越過薦棘韌帶近坐骨棘處，再經坐骨小孔進入會陰', 'With the sacrospinous ligament it encloses the greater and lesser sciatic foramina; part of gluteus maximus arises from it and the tendon of the long head of biceps femoris is continuous with it; the pudendal nerve and internal pudendal vessels leave through the greater sciatic foramen, cross the sacrospinous ligament near the ischial spine, and enter the perineum through the lesser sciatic foramen'),
  },
  'anterior sacro-iliac ligament': {
    所屬關節: e('薦髂關節', 'Sacro-iliac joint'),
    附著與連結: e('薄而寬的纖維帶，位於關節前面，由薦骨骨盆面的外側部連到髂骨耳狀面前緣與鄰近骨面，是關節囊前部的增厚', 'A thin broad band on the front of the joint passing from the lateral part of the pelvic surface of the sacrum to the front of the auricular surface and adjoining surface of the ilium, a thickening of the anterior part of the joint capsule'),
    功能: e('加強關節囊前面並限制薦骨向前移動，但比後方的韌帶薄弱，不是承重的主要韌帶', 'Reinforces the front of the joint capsule and limits forward movement of the sacrum, but it is weaker than the ligaments behind and is not the main weight-bearing ligament'),
  },
  'interosseous sacro-iliac ligament': {
    所屬關節: e('薦髂關節', 'Sacro-iliac joint'),
    附著與連結: e('位於關節後上方，填滿薦骨與髂骨之間凹凸不平的間隙，連接薦骨粗隆與髂骨粗隆，纖維短而粗', 'Lies behind and above the joint, filling the irregular gap between the sacrum and ilium and joining the sacral tuberosity to the iliac tuberosity with short strong fibres'),
    功能: e('是薦髂關節最強韌的韌帶，把薦骨懸吊於兩側髂骨之間，承擔上身重量向髖骨傳遞的主要拉力', 'The strongest ligament of the sacro-iliac joint, suspending the sacrum between the two iliac bones and taking the main tension when the weight of the trunk is transferred to the hip bones'),
  },
  'posterior sacro-iliac ligament': {
    所屬關節: e('薦髂關節', 'Sacro-iliac joint'),
    附著與連結: e('位於關節後面，覆蓋骨間韌帶，分短、長兩部分：短纖維由薦骨後面連到髂骨粗隆與髂後上、下棘；長纖維由薦骨外側嵴向上連到髂後上棘，並與薦粗隆韌帶相連', 'Lies behind the joint over the interosseous ligament in short and long parts: the short fibres pass from the back of the sacrum to the iliac tuberosity and the posterior superior and inferior iliac spines, and the long fibres from the lateral sacral crest up to the posterior superior iliac spine and blend with the sacrotuberous ligament'),
    功能: e('抵抗薦骨向前下旋轉與下沉，維持薦髂關節在站立與行走時的穩定', 'Resists forward and downward rotation and sinking of the sacrum and keeps the sacro-iliac joint stable in standing and walking'),
  },
  'superior pubic ligament': {
    所屬關節: e('恥骨聯合', 'Pubic symphysis'),
    附著與連結: e('位於恥骨聯合上方的厚纖維帶，向兩側延伸，連接兩側恥骨嵴與恥骨結節', 'A thick fibrous band on the upper side of the pubic symphysis, extending to each side to join the pubic crests and pubic tubercles'),
    功能: e('加強恥骨聯合的上面，限制兩側恥骨向上與向前分離', 'Strengthens the upper side of the pubic symphysis and limits upward and forward separation of the pubic bones'),
  },
  'inferior pubic ligament': {
    所屬關節: e('恥骨聯合', 'Pubic symphysis'),
    附著與連結: e('是恥骨聯合下方的厚纖維弓，兩端附於兩側恥骨下枝，使恥骨弓的上端呈圓弧狀', 'A thick arch of fibres below the pubic symphysis attached to the two inferior pubic rami and rounding off the apex of the pubic arch'),
    功能: e('加強恥骨聯合下面並抵抗分離；其下緣與會陰膜之間有空隙，供陰莖（或陰蒂）背深靜脈通過', 'Strengthens the lower side of the pubic symphysis and resists separation; a gap between its lower border and the perineal membrane lets the deep dorsal vein of the penis (or clitoris) pass'),
  },
  'intercornual ligament': {
    所屬關節: e('薦尾關節（薦骨與尾骨之間的連結）', 'Sacrococcygeal joint, between the sacrum and the coccyx'),
    附著與連結: e('連接薦骨角與尾骨角的短纖維帶，位於薦管裂孔兩側，封閉裂孔的側緣', 'A short fibrous band joining the sacral cornu to the coccygeal cornu on each side of the sacral hiatus, closing the lateral margin of the hiatus'),
    功能: e('封閉薦管裂孔兩側的邊緣並維持薦骨與尾骨相連；薦管裂孔是硬膜外（薦管）麻醉的入口，薦骨角為其摸得到的標誌', 'Closes the sides of the sacral hiatus and keeps the sacrum and coccyx joined; the hiatus is the entry for caudal epidural anaesthesia and the sacral cornua are palpable landmarks for it'),
  },
  'superior mesenteric ganglion': {
    來源: e('小內臟神經與最小內臟神經的交感節前纖維（約來自 T10–T12 脊髓節段）在此交換神經元；迷走神經的副交感纖維經過此處但不交換神經元', 'Receives sympathetic preganglionic fibres from the lesser and least splanchnic nerves (roughly cord segments T10–T12), which synapse here; parasympathetic fibres of the vagus pass through without synapsing'),
    走向: e('屬椎前神經節，位於腹主動脈前方、上腸繫膜動脈起點附近，包埋在上腸繫膜叢內，常與腹腔神經節相連成一團', 'A prevertebral ganglion lying in front of the abdominal aorta near the origin of the superior mesenteric artery, embedded in the superior mesenteric plexus and often joined to the celiac ganglion'),
    主要分支: e('節後纖維沿上腸繫膜動脈及其分支（胰十二指腸下動脈、空迴腸動脈、迴結腸動脈、右結腸動脈與中結腸動脈）走向中腸', 'Postganglionic fibres follow the superior mesenteric artery and its branches (inferior pancreaticoduodenal, jejunal and ileal, ileocolic, right colic and middle colic arteries) to the midgut'),
    支配範圍: e('胰頭下部、十二指腸下部、空腸、迴腸、盲腸、闌尾、升結腸與近端橫結腸的血管與腸壁，主要作用是使血管收縮並抑制蠕動與分泌', 'The vessels and walls of the lower pancreatic head, lower duodenum, jejunum, ileum, caecum, appendix, ascending colon and proximal transverse colon, mainly constricting vessels and inhibiting motility and secretion'),
  },
});
// ===== F1 end =====

// ===== B1 begin: head and neck skull-surface landmarks (first batch): ethmoidal foramina, fontanelles, sutures, sphenoid wings and pterygoid plates, mandibular landmarks, clivus and sellar landmarks, frontal orbital part, alveolar process, apical foramen (card batch B1). Standard anatomy only; a field we are not sure of stays out. =====
Object.assign(CARD_EXTRAS, {
  'anterior ethmoidal foramen': {
    主要標誌: e('位於眶內側壁上緣，在額骨與篩骨的接縫處，開口向顱前窩；孔的位置略有個體差異', 'An opening high on the medial wall of the orbit at the junction of the frontal and ethmoid bones, leading toward the anterior cranial fossa; its exact position varies a little between individuals'),
    相關關節: e('位於額篩縫上，本身不形成關節', 'Lies on the frontoethmoidal suture and forms no joint itself'),
    附著肌肉: e('肌肉：無；容納／通過：前篩神經與前篩動脈、靜脈，經此由眶進入顱前窩，再下行經篩板進入鼻腔', 'Muscles: none; transmits: the anterior ethmoidal nerve with the anterior ethmoidal artery and vein, which pass from the orbit into the anterior cranial fossa and then descend through the cribriform plate into the nasal cavity'),
  },
  'posterior ethmoidal foramen': {
    主要標誌: e('位於眶內側壁，在額骨與篩骨的接縫處，居前篩孔後方、靠近視神經管；孔的位置略有個體差異，有時缺如', 'An opening on the medial wall of the orbit at the junction of the frontal and ethmoid bones, behind the anterior ethmoidal foramen and close to the optic canal; its position varies and it is sometimes absent'),
    相關關節: e('位於額篩縫上，本身不形成關節', 'Lies on the frontoethmoidal suture and forms no joint itself'),
    附著肌肉: e('肌肉：無；容納／通過：後篩神經與後篩動脈、靜脈，供應後組篩竇', 'Muscles: none; transmits: the posterior ethmoidal nerve with the posterior ethmoidal artery and vein, which supply the posterior ethmoidal air cells'),
  },
  'anterior fontanelle': {
    附著: e('嬰兒顱頂的菱形膜性間隙，位於額骨兩半與兩側頂骨之間，是冠狀縫、矢狀縫與額縫的交會處', 'The diamond-shaped membranous gap of the infant skull vault between the two halves of the frontal bone and the two parietal bones, where the coronal, sagittal and frontal sutures meet'),
    毗鄰: e('位於前方的額縫與後方的矢狀縫之間，外側為冠狀縫；下方為硬腦膜與大腦，閉合後的位置即成人的前囟點', 'Lies between the frontal suture in front and the sagittal suture behind, with the coronal suture at its sides; the dura and brain lie beneath, and after closure its site becomes the bregma'),
    作用: e('使顱骨在分娩時能擠壓重疊，並容許出生後腦的快速生長；約在出生後 18 至 24 個月閉合，臨床上可用來評估顱內壓與脫水', 'Lets the skull bones overlap during birth and allows rapid brain growth afterwards; it usually closes at about 18 to 24 months of age, and is used clinically to judge intracranial pressure and hydration'),
  },
  'posterior fontanelle': {
    附著: e('嬰兒顱頂後方的三角形膜性間隙，位於兩側頂骨與枕骨鱗部之間，是矢狀縫與人字縫的交會處', 'The triangular membranous gap at the back of the infant skull vault between the two parietal bones and the occipital squama, where the sagittal and lambdoid sutures meet'),
    毗鄰: e('前接矢狀縫，兩側為人字縫；下方為硬腦膜與大腦枕葉，閉合後的位置即成人的人字點', 'Continues forward into the sagittal suture, with the lambdoid sutures at its sides; the dura and occipital lobes lie beneath, and after closure its site becomes the lambda'),
    作用: e('使顱骨在分娩時能變形通過產道；比前囟小，通常在出生後最初幾個月內閉合', 'Allows the skull to be moulded as it passes through the birth canal; it is smaller than the anterior fontanelle and usually closes within the first few months after birth'),
  },
  'mastoid fontanelle': {
    附著: e('位於嬰兒顱骨側後方的膜性間隙，在頂骨、枕骨與顳骨乳突部之間，是人字縫、枕乳縫與頂乳縫的交會處', 'A membranous gap at the back of the side of the infant skull between the parietal, occipital and temporal bones (mastoid part), where the lambdoid, occipitomastoid and parietomastoid sutures meet'),
    毗鄰: e('位於後囟門的外側下方，成對出現，閉合後的位置即成人的星點', 'Lies below and to the side of the posterior fontanelle, one on each side; after closure its site becomes the asterion'),
    作用: e('使顱骨在分娩時能變形並容許腦的生長；多在出生後第一至二年內閉合', 'Permits moulding of the skull at birth and brain growth; it usually closes during the first or second year after birth'),
  },
  'metopic suture': {
    附著: e('連接左右兩半額骨的中線骨縫，自鼻根的鼻根點向上延伸到前囟點', 'The midline suture joining the two halves of the frontal bone, running from the nasion at the root of the nose up to the bregma'),
    毗鄰: e('上端接冠狀縫與矢狀縫，下端與額鼻縫相接；嬰兒時期是前囟門的前緣', 'Meets the coronal and sagittal sutures at its upper end and the frontonasal suture at its lower end; in the infant it forms the front edge of the anterior fontanelle'),
    作用: e('使嬰兒額骨能隨腦生長而擴大；多在嬰兒期閉合為單一額骨，少數成人仍殘留，影像上要與骨折線區分', 'Lets the two halves of the frontal bone expand with the growing brain; it usually closes during infancy to leave a single frontal bone, but persists in a few adults, where it must be told apart from a fracture line on imaging'),
  },
  'frontonasal suture': {
    附著: e('連接額骨鼻部與兩側鼻骨上緣的橫行骨縫', 'The transverse suture joining the nasal part of the frontal bone to the upper borders of the two nasal bones'),
    毗鄰: e('位於鼻根，正中處為鼻根點，與鼻間縫和兩側的額上頜縫相接', 'Lies at the root of the nose, its midpoint being the nasion, and meets the internasal suture and the frontomaxillary sutures at each side'),
    作用: e('為不動關節，連結額骨與鼻骨並構成鼻梁上端；鼻根的外傷可使此縫分離', 'A fixed joint that unites the frontal and nasal bones and forms the upper end of the bridge of the nose; injury to the root of the nose can separate it'),
  },
  'internasal suture': {
    附著: e('連接左右兩塊鼻骨內側緣的中線骨縫', 'The midline suture joining the medial borders of the two nasal bones'),
    毗鄰: e('上端在鼻根點與額鼻縫相接，兩側各與鼻骨和上頜骨額突之間的鼻上頜縫相鄰；下方接鼻中隔的前緣', 'Meets the frontonasal suture at the nasion above, has the nasomaxillary sutures between the nasal bones and the frontal processes of the maxillae at its sides, and is related below to the front edge of the nasal septum'),
    作用: e('為不動關節，使兩側鼻骨在中線結合成鼻梁；鼻骨骨折時常沿此縫或鄰近處分離', 'A fixed joint that unites the two nasal bones into the bridge of the nose; fractures of the nasal bones often separate along or near it'),
  },
  'squamous suture': {
    附著: e('連接顳骨鱗部上緣與頂骨下緣的弓形骨縫，顳骨鱗部的邊緣呈斜面，疊在頂骨下緣外面', 'The arched suture joining the upper border of the squamous part of the temporal bone to the lower border of the parietal bone, the bevelled edge of the temporal squama overlapping the outside of the parietal'),
    毗鄰: e('前端靠近翼點，後端延續為頂乳縫；上方是頂骨，下方是顳骨鱗部，內面有中腦膜動脈的分支經過附近', 'Its front end is near the pterion and its back end continues as the parietomastoid suture; the parietal bone lies above and the temporal squama below, and branches of the middle meningeal artery run close to it on the inside'),
    作用: e('為不動關節，使顱側壁的兩骨緊密相接並容許兒童期的顱骨生長', 'A fixed joint binding the two bones of the side of the skull and allowing skull growth in childhood'),
  },
  'greater wing of sphenoid': {
    主要標誌: e('由蝶骨體向外伸出的寬大骨板，有大腦面（構成中顱窩前外側部）、眶面、顳面與顳下面；大腦面上有圓孔、卵圓孔與棘孔，後端有向下的蝶骨棘，顳下面的下緣為顳下嵴', 'The broad plate projecting outward from the sphenoid body, with a cerebral surface (forming the front and side of the middle cranial fossa), an orbital surface, a temporal surface and an infratemporal surface; the foramen rotundum, foramen ovale and foramen spinosum lie in it, the spine of the sphenoid projects downward at its back, and the lower edge of the infratemporal surface is the infratemporal crest'),
    相關關節: e('與額骨、頂骨、顳骨與顴骨相接；與顳骨鱗部相接處為蝶鱗縫，與頂骨相接處為蝶頂縫，與額骨相接處為蝶額縫，在翼點附近', 'Articulates with the frontal, parietal, temporal and zygomatic bones, at the sphenosquamosal, sphenoparietal, sphenofrontal and sphenozygomatic sutures, meeting near the pterion'),
    附著肌肉: e('顳肌上部起自顳面；外翼肌上頭起自顳下面與顳下嵴', 'The upper part of temporalis arises from the temporal surface, and the upper head of lateral pterygoid from the infratemporal surface and infratemporal crest'),
  },
  'lesser wing of sphenoid': {
    主要標誌: e('由蝶骨體前上部向兩側伸出的薄三角形骨板，以前後兩根與蝶骨體相連，兩根之間圍成視神經管；內側端向後突出為前床突，後緣游離，構成顱前窩與中顱窩的分界，下緣與大翼之間形成上眶裂', 'The thin triangular plate projecting sideways from the upper front of the sphenoid body, joined to the body by two roots that enclose the optic canal; its inner end projects backward as the anterior clinoid process, its free posterior border marks the boundary between the anterior and middle cranial fossae, and its lower border with the greater wing bounds the superior orbital fissure'),
    相關關節: e('前緣與額骨眶部相接；內側根連於蝶骨體，與蝶骨大翼之間隔著上眶裂', 'Its front border meets the orbital part of the frontal bone; its inner root is continuous with the sphenoid body, and it is separated from the greater wing by the superior orbital fissure'),
    附著肌肉: e('肌肉：無；容納／通過：兩根之間的視神經管通過視神經與眼動脈；總腱環附著於其下根附近', 'Muscles: none; transmits: the optic canal between its two roots carries the optic nerve and ophthalmic artery, and the common tendinous ring is attached near its lower root'),
  },
  'inferior orbital fissure': {
    主要標誌: e('位於眶外側壁與眶底之間的裂隙，前外側以上頜骨與顴骨為界，後上方以蝶骨大翼為界，向後通到翼顎窩與顳下窩', 'The cleft between the lateral wall and the floor of the orbit, bounded in front and below by the maxilla and zygomatic bone and above and behind by the greater wing of the sphenoid, leading back to the pterygopalatine and infratemporal fossae'),
    相關關節: e('由蝶骨大翼、上頜骨與顴骨圍成，不形成關節', 'Enclosed by the greater wing of the sphenoid, the maxilla and the zygomatic bone, and forms no joint'),
    附著肌肉: e('肌肉：無；容納／通過：眶下神經與眶下血管、顴神經，以及下眼靜脈與翼靜脈叢之間的交通支；裂隙被眶肌（平滑肌）與骨膜封閉', 'Muscles: none; transmits: the infraorbital nerve and vessels, the zygomatic nerve, and communications between the inferior ophthalmic vein and the pterygoid venous plexus; the cleft is closed by the orbitalis muscle (smooth muscle) and periosteum'),
  },
  'orbital part of frontal bone': {
    主要標誌: e('額骨向後水平伸出的兩片薄三角形骨板，構成眶頂的大部分，兩片之間為篩切跡；外前角有容納淚腺的淚腺窩，內前角近鼻側有滑車凹，上方隔著薄骨板即顱前窩與額葉', 'The two thin triangular plates of the frontal bone that run backward to form most of the orbital roof, separated by the ethmoidal notch; the fossa for the lacrimal gland lies at the outer front, the trochlear fovea near the inner front, and the anterior cranial fossa and frontal lobe lie above the thin plate'),
    相關關節: e('後緣與蝶骨小翼相接，內側與篩骨眶板相接，外側與顴骨及蝶骨大翼相接', 'Its back edge meets the lesser wing of the sphenoid, its inner edge the orbital plate of the ethmoid, and its outer edge the zygomatic bone and the greater wing of the sphenoid'),
    附著肌肉: e('肌肉：無；其他附著：滑車附於滑車凹，上斜肌的肌腱經過滑車，淚腺位於淚腺窩', 'Muscles: none; other attachments: the trochlea is fixed to the trochlear fovea, the tendon of superior oblique passes through it, and the lacrimal gland lies in its fossa'),
  },
  'lateral pterygoid plate': {
    主要標誌: e('翼突向後外側伸出的寬薄骨板，外側面構成顳下窩的內側壁，內側面構成翼窩的外側壁；前緣與翼突內側板相連，後緣游離', 'The broad thin plate of the pterygoid process projecting backward and outward; its outer surface forms the medial wall of the infratemporal fossa and its inner surface the lateral wall of the pterygoid fossa; its front edge is joined to the medial plate and its back edge is free'),
    相關關節: e('位於蝶骨，不形成關節；上方連接蝶骨體與大翼交界處，前方與上頜結節及顎骨錐突相鄰', 'Part of the sphenoid and forms no joint; it arises at the junction of the body and greater wing, and is related in front to the maxillary tuberosity and the pyramidal process of the palatine bone'),
    附著肌肉: e('外翼肌下頭起自外側面；內翼肌的深頭起自內側面', 'The lower head of lateral pterygoid arises from its outer surface, and the deep head of medial pterygoid from its inner surface'),
  },
  'medial pterygoid plate': {
    主要標誌: e('翼突內側較窄而長的骨板，上部有舟狀窩，下端向外鉤成翼鉤；內側面構成鼻腔後外側壁的延續，與後鼻孔的外側緣相接', 'The narrower and longer inner plate of the pterygoid process, with the scaphoid fossa at its upper part and a hook-like pterygoid hamulus at its lower end; its inner surface continues the lateral wall of the nasal cavity and forms the outer margin of the choana'),
    相關關節: e('位於蝶骨，不形成關節；前緣與翼突外側板相連，下端相鄰顎骨錐突，翼鉤向下伸出至軟顎外側', 'Part of the sphenoid and forms no joint; its front edge joins the lateral plate, its lower end lies next to the pyramidal process of the palatine bone, and the hamulus projects down beside the soft palate'),
    附著肌肉: e('張顎帆肌起自舟狀窩，其肌腱繞過翼鉤；上咽縮肌的一部分起自翼鉤及其鄰近的翼突內側板後緣', 'Tensor veli palatini arises from the scaphoid fossa and its tendon turns around the hamulus; part of the superior pharyngeal constrictor arises from the hamulus and the adjoining back edge of the plate'),
  },
  'pterygoid fissure': {
    主要標誌: e('翼突下部兩片骨板（翼突內側板與翼突外側板）之間的裂隙，使兩板在下方分開，上方與前方兩板相連', 'The gap between the two plates of the pterygoid process at its lower part, where the medial and lateral plates are separated, while they are joined above and in front'),
    相關關節: e('裂隙內嵌入顎骨的錐突，錐突與兩片骨板之間為骨縫連結', 'The pyramidal process of the palatine bone is wedged into the gap and is joined to both plates by sutures'),
    附著肌肉: e('肌肉：無；其他附著：內翼肌的少部分纖維起自嵌在裂隙中的顎骨錐突', 'Muscles: none; other attachments: a few fibres of medial pterygoid arise from the pyramidal process of the palatine bone that fills the gap'),
  },
  'clivus': {
    主要標誌: e('顱後窩前方向後下傾斜的骨面，由蝶骨體後部與枕骨基底部合成，上端接鞍背，下端到枕骨大孔前緣；上方有腦橋、延髓與基底動脈，外旋神經貼其上行', 'The sloping bony surface at the front of the posterior cranial fossa formed by the back of the sphenoid body and the basilar part of the occipital bone, running from the dorsum sellae to the front of the foramen magnum; the pons, medulla and basilar artery lie against it and the abducens nerve climbs over it'),
    相關關節: e('蝶骨與枕骨基底部之間為蝶枕軟骨結合，成年後骨性融合', 'The sphenoid and the basilar part of the occipital bone are joined by the spheno-occipital synchondrosis, which fuses in the adult'),
    附著肌肉: e('肌肉：無；其他附著：覆膜附於斜坡下部，硬腦膜覆蓋其表面', 'Muscles: none; other attachments: the tectorial membrane is fixed to its lower part and the dura covers its surface'),
  },
  'chiasmatic sulcus': {
    主要標誌: e('位於蝶骨體上面的橫行淺溝，前方是蝶骨平面，後方是鞍結節，兩端通向左右視神經管；視交叉位於其後上方，並不嵌在溝內', 'A shallow transverse groove on the upper surface of the sphenoid body, with the planum sphenoidale in front and the tuberculum sellae behind, leading at each end to the optic canal; the optic chiasma lies above and behind it and does not sit in the groove'),
    相關關節: e('位於蝶骨體，不形成關節', 'Lies on the sphenoid body and forms no joint'),
    附著肌肉: e('肌肉：無；其他：硬腦膜覆蓋此溝，與視神經管的硬膜相續', 'Muscles: none; other: dura covers the groove and is continuous with that of the optic canal'),
  },
  'middle clinoid process': {
    主要標誌: e('位於鞍結節兩側、垂體窩前外側的小骨突，位於前床突與後床突之間；大小不一，有些人缺如', 'A small bony projection on each side of the tuberculum sellae at the front and side of the hypophyseal fossa, lying between the anterior and posterior clinoid processes; its size varies and in some people it is absent'),
    相關關節: e('位於蝶骨體，不形成關節；有時與前床突以骨橋相連，圍成頸動脈床突孔', 'Part of the sphenoid body and forms no joint; it sometimes joins the anterior clinoid process by a bony bridge that encloses a caroticoclinoid foramen'),
    附著肌肉: e('肌肉：無；其他：位於頸動脈溝內側，與海綿竇內的內頸動脈相鄰', 'Muscles: none; other: lies medial to the carotid groove, near the internal carotid artery in the cavernous sinus'),
  },
  'inion': {
    主要標誌: e('位於枕骨外面正中、枕外隆凸最突出的一點，在頸後上方皮下可摸到，是顱骨的後方標誌，內面約對應竇匯', 'The most prominent midline point of the external occipital protuberance on the outer surface of the occipital bone, felt under the skin at the back of the upper neck as a posterior landmark of the skull; on the inside it lies roughly opposite the confluence of the sinuses'),
    相關關節: e('位於枕骨，不形成關節', 'Lies on the occipital bone and forms no joint'),
    附著肌肉: e('斜方肌上部纖維起於枕外隆凸；項韌帶也附於此', 'The upper fibres of trapezius arise from the external occipital protuberance, and the ligamentum nuchae is also attached to it'),
  },
  'vertex': {
    主要標誌: e('顱骨正常姿勢時顱頂的最高點，約位於矢狀縫中部附近，是測量頭部高度的標誌', 'The highest point of the skull vault in the normal standing position, lying near the middle of the sagittal suture, used as a landmark for measuring head height'),
    相關關節: e('位於矢狀縫附近的頂骨，不形成關節', 'Lies on the parietal bones near the sagittal suture and forms no joint'),
    附著肌肉: e('肌肉：無；其他：帽狀腱膜覆蓋其上', 'Muscles: none; other: the epicranial aponeurosis covers it'),
  },
  'condylar process': {
    主要標誌: e('下頜支後上方的突起，位於下頜切跡後方，上端膨大為下頜頭，下方較細處為下頜頸；前面有翼肌凹', 'The projection at the back and top of the ramus of the mandible behind the mandibular notch, swollen above as the head and narrowed below as the neck, with the pterygoid fovea on its front surface'),
    相關關節: e('下頜頭與顳骨的下頜窩及兩者之間的關節盤構成顳顎關節', 'The head forms the temporomandibular joint with the mandibular fossa of the temporal bone, with the articular disc between them'),
    附著肌肉: e('外翼肌止於下頜頸前面的翼肌凹，並有少部分止於關節盤與關節囊；顳顎關節外側韌帶附於下頜頸外側', 'Lateral pterygoid is inserted into the pterygoid fovea on the front of the neck, with a few fibres into the disc and capsule; the temporomandibular ligament is attached to the outer side of the neck'),
  },
  'neck of mandible': {
    主要標誌: e('下頜頭下方縮窄的部分，連接下頜頭與下頜支；前面有翼肌凹，是下頜骨較脆弱處，常見骨折部位', 'The narrowed part below the head of the mandible joining it to the ramus, with the pterygoid fovea on its front; it is a relatively weak part of the mandible and a common site of fracture'),
    相關關節: e('位於顳顎關節下方，關節囊附於其周圍', 'Lies below the temporomandibular joint, with the joint capsule attached around it'),
    附著肌肉: e('外翼肌止於前面的翼肌凹；顳顎關節外側韌帶附於外側', 'Lateral pterygoid is inserted into the pterygoid fovea on the front, and the temporomandibular ligament is attached to the outer side'),
  },
  'lingula of mandible': {
    主要標誌: e('下頜支內面、下頜孔前內側緣的小舌狀骨突，部分遮蓋下頜孔', 'The small tongue-shaped spur on the inner surface of the ramus at the front inner edge of the mandibular foramen, partly overhanging the foramen'),
    相關關節: e('位於下頜骨，不形成關節', 'Part of the mandible and forms no joint'),
    附著肌肉: e('肌肉：無；其他附著：蝶下頜韌帶止於此；鄰近的下頜孔有下齒槽神經與血管進入，是下齒槽神經阻滯的標誌', 'Muscles: none; other attachments: the sphenomandibular ligament is inserted here; the adjoining mandibular foramen admits the inferior alveolar nerve and vessels, and the lingula is a landmark for inferior alveolar nerve block'),
  },
  'transverse foramen': {
    主要標誌: e('頸椎橫突上的圓孔，位於橫突內、介於前根與後根之間，外側為前、後結節，第一至第六頸椎的橫突孔通過椎動脈、椎靜脈與交感神經叢；第七頸椎的橫突孔較小，通常只有靜脈通過', 'The round hole in the transverse process of a cervical vertebra between its anterior and posterior tubercles; in the first six cervical vertebrae it transmits the vertebral artery, vertebral veins and a sympathetic plexus, while that of the seventh is smaller and usually carries only a vein'),
    相關關節: e('位於頸椎，不形成關節；上下橫突孔排成縱行管道，椎動脈由第六頸椎向上入此管道', 'Part of the cervical vertebrae and forms no joint; the foramina line up as a vertical canal, which the vertebral artery enters at the sixth cervical vertebra'),
    附著肌肉: e('肌肉：無；其他附著：孔周圍的前後結節有頸長肌、斜角肌、肩胛提肌等附著', 'Muscles: none; other attachments: longus colli, the scalenes and levator scapulae are attached to the tubercles around the foramen'),
  },
  'alveolar process': {
    主要標誌: e('上頜骨與下頜骨承載牙齒的部分，內有容納牙根的齒槽，齒槽之間以齒槽間隔分開；外側與內側各有一層緻密骨板，中間為海綿骨，牙齒脫落後會逐漸萎縮', 'The tooth-bearing part of the maxilla and mandible, containing the sockets for the tooth roots separated by interalveolar septa; it has an outer and an inner plate of compact bone with cancellous bone between, and shrinks gradually after tooth loss'),
    相關關節: e('牙根與齒槽之間是釘狀關節，由牙周韌帶連接', 'The tooth roots are held in the sockets by a peg-and-socket joint with the periodontal ligament'),
    附著肌肉: e('頰肌起自上、下頜骨齒槽突外面對著磨牙的部位', 'Buccinator arises from the outer surface of the alveolar processes of the maxilla and mandible opposite the molar teeth'),
  },
  'apical foramen': {
    位置: e('牙根尖端的小孔，是牙根管的開口，常稍偏離解剖上的根尖', 'The small opening at the tip of a tooth root, where the root canal opens, often slightly off the anatomical apex'),
    組成: e('由牙根尖的牙本質與牙骨質圍成，供牙動脈、牙靜脈、淋巴管與牙神經的分支通過，這些分支來自上、下齒槽動脈與神經', 'Bounded by the dentine and cementum at the root tip, and transmits the dental arteries, veins, lymphatics and nerve branches that come from the superior and inferior alveolar vessels and nerves'),
    作用: e('是血管與神經進出牙髓的通道，維持牙髓的營養與感覺；根管治療時以根尖孔作為清創與充填的終點，牙髓感染也由此擴散到根尖周組織', 'The passage by which vessels and nerves enter and leave the dental pulp, supplying its nutrition and sensation; in root canal treatment it is the end point of cleaning and filling, and infection of the pulp spreads through it to the tissues around the root tip'),
  },
});
// ===== B1 end =====
// ===== B2 begin: head and neck bone landmarks (foramina, canals, grooves, margins, atlas tubercles, sphenoid and palatine parts, hyoid, laryngeal and sternal landmarks) (card batch B2). Standard anatomy only; a field we are not sure of stays out. =====
Object.assign(CARD_EXTRAS, {
  'zygomaticotemporal foramen': {
    主要標誌: e('顴骨顳面上的小孔，是顴骨管內顴顳管的外口，位於顴骨額突後方、顳窩前壁', 'A small opening on the temporal surface of the zygomatic bone, the outer end of the zygomaticotemporal canal within the zygomatic canal, on the front wall of the temporal fossa behind the frontal process'),
    相關關節: e('不是關節面；位於顴骨體，顴骨與額骨、上頜骨、顳骨和蝶骨相接', 'Not an articular surface; it lies in the body of the zygomatic bone, which meets the frontal bone, maxilla, temporal bone and sphenoid'),
    附著肌肉: e('肌肉：無；容納：顴顳神經的終末支與小血管穿出，分布於顳部前方的皮膚', 'Muscles: none; it transmits: the terminal branch of the zygomaticotemporal nerve and small vessels, which pass out to the skin of the front of the temple'),
  },
  'hiatus for greater petrosal nerve': {
    主要標誌: e('顳骨岩部前上面的小裂孔，位於弓狀隆起前外側，向前內延續為岩大神經溝', 'A small opening on the front and upper surface of the petrous temporal bone, in front of and lateral to the arcuate eminence, continuing forward and inward as the groove for the greater petrosal nerve'),
    相關關節: e('位於顳骨岩部，不形成關節', 'Lies on the petrous temporal bone and forms no joint'),
    附著肌肉: e('肌肉：無；容納：岩大神經（面神經的分支）與中腦膜動脈的岩支從顱中窩穿入或穿出此裂孔', 'Muscles: none; it transmits: the greater petrosal nerve, a branch of the facial nerve, and the petrosal branch of the middle meningeal artery'),
  },
  'hiatus for lesser petrosal nerve': {
    主要標誌: e('顳骨岩部前上面的小裂孔，位於岩大神經裂孔的外側，向前內延續為小岩神經溝', 'A small opening on the front and upper surface of the petrous temporal bone, lateral to the hiatus for the greater petrosal nerve, continuing forward and inward as the groove for the lesser petrosal nerve'),
    相關關節: e('位於顳骨岩部，不形成關節', 'Lies on the petrous temporal bone and forms no joint'),
    附著肌肉: e('肌肉：無；容納：小岩神經，由鼓室叢發出的副交感纖維經此入顱中窩，之後前行至耳神經節', 'Muscles: none; it transmits: the lesser petrosal nerve, carrying parasympathetic fibres from the tympanic plexus into the middle cranial fossa on their way to the otic ganglion'),
  },
  'anterior tubercle of atlas': {
    主要標誌: e('寰椎前弓前面正中的小隆起，位於前弓外面；前弓後面有與樞椎齒突相接的關節面', 'A small midline elevation on the front of the anterior arch of the atlas; the back of the arch carries the facet for the dens of the axis'),
    相關關節: e('不是關節面；所在的前弓與樞椎齒突構成寰齒關節，兩側的外側塊與枕骨髁、樞椎相接', 'Not an articular surface; the arch carrying it forms the atlanto-dental joint with the dens, and its lateral masses join the occipital condyles and the axis'),
    附著肌肉: e('肌肉：頸長肌上斜部的纖維附著；其他附著：前縱韌帶的上端附著於其上', 'Muscles: the fibres of the superior oblique part of longus colli attach; other attachment: the upper end of the anterior longitudinal ligament is fixed here'),
  },
  'posterior tubercle of atlas': {
    主要標誌: e('寰椎後弓後面正中的小隆起，相當於退化的棘突，使寰椎沒有明顯的棘突', 'A small midline elevation on the back of the posterior arch of the atlas, representing a rudimentary spinous process, so the atlas has no prominent spine'),
    相關關節: e('不是關節面；所在的後弓連接兩側外側塊，上緣與枕骨之間有寰枕後膜', 'Not an articular surface; the arch carrying it joins the two lateral masses, and the posterior atlanto-occipital membrane stretches from its upper border to the occipital bone'),
    附著肌肉: e('肌肉：頭後小直肌附著；其他附著：項韌帶附著於其上', 'Muscles: rectus capitis posterior minor attaches; other attachment: the ligamentum nuchae is fixed here'),
  },
  'groove for greater petrosal nerve': {
    主要標誌: e('顳骨岩部前上面的淺溝，起自岩大神經裂孔，向前內走向破裂孔方向', 'A shallow groove on the front and upper surface of the petrous temporal bone, starting at the hiatus for the greater petrosal nerve and running forward and inward toward the foramen lacerum'),
    相關關節: e('位於顳骨岩部，不形成關節', 'Lies on the petrous temporal bone and forms no joint'),
    附著肌肉: e('肌肉：無；容納：岩大神經，為面神經的分支，攜帶副交感節前纖維，在破裂孔處與岩深神經會合成翼管神經', 'Muscles: none; it lodges: the greater petrosal nerve, a branch of the facial nerve carrying parasympathetic preganglionic fibres that join the deep petrosal nerve at the foramen lacerum to form the nerve of the pterygoid canal'),
  },
  'groove for lesser petrosal nerve': {
    主要標誌: e('顳骨岩部前上面的細淺溝，起自小岩神經裂孔，位於岩大神經溝的外側，向前內延伸', 'A fine shallow groove on the front and upper surface of the petrous temporal bone, beginning at the hiatus for the lesser petrosal nerve, lateral to the groove for the greater petrosal nerve, and running forward and inward'),
    相關關節: e('位於顳骨岩部，不形成關節', 'Lies on the petrous temporal bone and forms no joint'),
    附著肌肉: e('肌肉：無；容納：小岩神經，由舌咽神經經鼓室叢發出的副交感纖維組成', 'Muscles: none; it lodges: the lesser petrosal nerve, made up of parasympathetic fibres of the glossopharyngeal nerve that pass through the tympanic plexus'),
  },
  'groove for vertebral artery': {
    主要標誌: e('寰椎後弓上面外側段的淺溝，位於外側塊後方，椎動脈繞過外側塊後方經此再向上入枕骨大孔', 'A shallow groove on the upper surface of the posterior arch of the atlas, behind the lateral mass, where the vertebral artery winds backward before going up through the foramen magnum'),
    相關關節: e('位於寰椎後弓，不形成關節；後弓與枕骨之間有寰枕後膜', 'Lies on the posterior arch of the atlas and forms no joint; the posterior atlanto-occipital membrane stretches between the arch and the occipital bone'),
    附著肌肉: e('肌肉：無；容納：椎動脈的寰椎段與第一頸神經的後支（枕下神經），其上覆有寰枕後膜的邊緣', 'Muscles: none; it carries: the atlas part of the vertebral artery and the posterior ramus of the first cervical nerve (suboccipital nerve), with the edge of the posterior atlanto-occipital membrane arching over them'),
  },
  'infraorbital margin': {
    主要標誌: e('眶下緣，是眶口的下緣，內側段由上頜骨、外側段由顴骨構成；眶下孔位於其下方', 'The lower edge of the orbital opening, formed by the maxilla medially and the zygomatic bone laterally, with the infraorbital foramen lying below it'),
    相關關節: e('由上頜骨與顴骨相接的顴上頜縫穿過，不形成可動關節', 'The zygomaticomaxillary suture crosses it; it forms no movable joint'),
    附著肌肉: e('肌肉：眼輪匝肌的眶部纖維繞其周圍；提上唇肌起於其下方的上頜骨；其他附著：眶隔附著於其邊緣', 'Muscles: the orbital part of orbicularis oculi runs around it and levator labii superioris arises from the maxilla just below; other attachment: the orbital septum is fixed to its edge'),
  },
  'infratemporal surface of sphenoid': {
    主要標誌: e('蝶骨大翼朝向顳下窩的凸面，被顳下嵴與顳面分開；卵圓孔與棘孔開口於此面', 'The convex surface of the greater wing of the sphenoid facing the infratemporal fossa, separated from the temporal surface by the infratemporal crest, with the foramen ovale and foramen spinosum opening on it'),
    相關關節: e('位於蝶骨大翼，不形成關節；後方與顳骨鱗部、前方與上頜骨相鄰', 'Part of the greater wing and forms no joint; it lies near the squamous temporal bone behind and the maxilla in front'),
    附著肌肉: e('肌肉：外翼肌上頭起於此面；其他：卵圓孔通過下頜神經，棘孔通過中腦膜動脈', 'Muscles: the upper head of lateral pterygoid arises from this surface; other: the foramen ovale transmits the mandibular nerve and the foramen spinosum the middle meningeal artery'),
  },
  'jugular tubercle': {
    主要標誌: e('枕骨側部上面（顱內面）的圓鈍隆起，位於舌下神經管內口上方，在頸靜脈孔的內側', 'A rounded elevation on the inner (cranial) surface of the lateral part of the occipital bone, above the internal opening of the hypoglossal canal and medial to the jugular foramen'),
    相關關節: e('位於枕骨側部，不形成關節；外側與顳骨岩部之間為頸靜脈孔', 'Lies on the lateral part of the occipital bone and forms no joint; the jugular foramen lies between it and the petrous temporal bone laterally'),
    附著肌肉: e('肌肉：無；其他：舌咽神經、迷走神經與副神經在通往頸靜脈孔的途中經過其上方', 'Muscles: none; other: the glossopharyngeal, vagus and accessory nerves pass over it on the way to the jugular foramen'),
  },
  'lateral pterygoid lamina': {
    主要標誌: e('翼突兩片骨板中外側較寬而薄的一片，其外側面朝向顳下窩，內側面朝向翼窩', 'The broader, thinner outer plate of the pterygoid process, whose outer surface faces the infratemporal fossa and whose inner surface faces the pterygoid fossa'),
    相關關節: e('位於蝶骨翼突，不形成關節；前緣上部與上頜骨後面相鄰，構成翼上頜裂的後界', 'Part of the pterygoid process of the sphenoid and forms no joint; its front edge lies near the back of the maxilla and bounds the pterygomaxillary fissure behind'),
    附著肌肉: e('肌肉：外翼肌下頭起於其外側面；內翼肌深頭起於其內側面', 'Muscles: the lower head of lateral pterygoid arises from its outer surface and the deep head of medial pterygoid from its inner surface'),
  },
  'medial pterygoid lamina': {
    主要標誌: e('翼突兩片骨板中內側較窄而長的一片，下端向外彎成翼鉤；內側面構成後鼻孔的外側緣', 'The narrower, longer inner plate of the pterygoid process, whose lower end curls outward as the pterygoid hamulus and whose inner surface forms the side margin of the choana'),
    相關關節: e('位於蝶骨翼突，不形成關節；前方與顎骨錐突、上方與蝶骨體相接', 'Part of the pterygoid process of the sphenoid and forms no joint; it meets the pyramidal process of the palatine bone in front and the sphenoid body above'),
    附著肌肉: e('肌肉：張顎帆肌起於基部的舟狀窩；其他附著：翼鉤供翼下頜縫附著，張顎帆肌的肌腱繞過翼鉤', 'Muscles: tensor veli palatini arises from the scaphoid fossa at its base; other attachment: the pterygomandibular raphe is fixed to the hamulus and the tendon of tensor veli palatini turns around it'),
  },
  'opening of carotid canal': {
    主要標誌: e('顳骨岩部下面的圓形開口，位於頸靜脈窩前方，為頸動脈管的外口，在顱底外面可見', 'The round opening on the lower surface of the petrous temporal bone, in front of the jugular fossa, being the outer end of the carotid canal and visible on the outside of the skull base'),
    相關關節: e('位於顳骨岩部，不形成關節；內側鄰近破裂孔', 'Lies in the petrous temporal bone and forms no joint; the foramen lacerum lies close to it medially'),
    附著肌肉: e('肌肉：無；容納：內頸動脈及其周圍的交感神經叢（內頸神經叢）與靜脈叢', 'Muscles: none; it transmits: the internal carotid artery with the surrounding sympathetic plexus (internal carotid plexus) and venous plexus'),
  },
  'orbital margin': {
    主要標誌: e('眶緣，是眶口周圍的骨緣，上方由額骨、下內側由上頜骨、下外側由顴骨構成', 'The bony rim around the opening of the orbit, formed by the frontal bone above, the maxilla below and medially, and the zygomatic bone below and laterally'),
    相關關節: e('由顴上頜縫與顴額縫等縫穿過，不形成可動關節', 'Crossed by the sutures between the frontal bone, maxilla and zygomatic bone; it forms no movable joint'),
    附著肌肉: e('肌肉：眼輪匝肌眶部繞其周圍；其他附著：眶隔附著於其邊緣', 'Muscles: the orbital part of orbicularis oculi runs around it; other attachment: the orbital septum is fixed to its edge'),
  },
  'palatine canal': {
    主要標誌: e('由上頜骨、顎骨垂直板與蝶骨翼突之間的溝合成的骨管，自翼顎窩向下走行', 'A bony canal made from grooves between the maxilla, the perpendicular plate of the palatine bone and the pterygoid process of the sphenoid, running downward from the pterygopalatine fossa'),
    相關關節: e('由數塊顱骨共同圍成，管壁為縫線，不形成可動關節', 'Walled by several skull bones joined at sutures; it forms no movable joint'),
    附著肌肉: e('肌肉：無；容納：降顎動脈與顎大神經，向下出顎大孔；顎小神經經分出的小管出顎小孔', 'Muscles: none; it transmits: the descending palatine artery and the greater palatine nerve, which leave through the greater palatine foramen, while the lesser palatine nerves pass out through small side canals to the lesser palatine foramina'),
  },
  'palatovaginal canal': {
    主要標誌: e('位於蝶骨翼突內側板的鞘突與顎骨蝶突之間的細管，沿鼻咽頂向後走行', 'A fine canal between the vaginal process of the medial pterygoid plate and the sphenoidal process of the palatine bone, running backward along the roof of the nasopharynx'),
    相關關節: e('由蝶骨與顎骨共同圍成，不形成可動關節', 'Walled by the sphenoid and palatine bones; it forms no movable joint'),
    附著肌肉: e('肌肉：無；容納：上頜動脈的咽支與翼顎神經節的咽神經，分布於鼻咽部上部', 'Muscles: none; it transmits: the pharyngeal branch of the maxillary artery and the pharyngeal nerve from the pterygopalatine ganglion, which supply the upper nasopharynx'),
  },
  'perpendicular plate of ethmoid': {
    主要標誌: e('篩骨在正中的薄骨板，自篩板向下，構成骨性鼻中隔的上部', 'The thin median plate of the ethmoid bone that descends from the cribriform plate and forms the upper part of the bony nasal septum'),
    相關關節: e('下方與犁骨、前下方與鼻中隔軟骨、前上方與額骨鼻棘及鼻骨、後方與蝶骨嵴相接', 'Joins the vomer below, the septal cartilage in front and below, the nasal spine of the frontal bone and the nasal bones in front and above, and the sphenoidal crest behind'),
    附著肌肉: e('肌肉：無；其他：兩側被覆鼻中隔黏膜，嗅神經纖維分布於其上部黏膜', 'Muscles: none; other: it is covered on both sides by the mucosa of the nasal septum, and olfactory fibres supply the mucosa of its upper part'),
  },
  'perpendicular plate of palatine bone': {
    主要標誌: e('顎骨的垂直骨板，貼在鼻腔外側壁後部，上端有蝶顎切跡，分出眶突與蝶突', 'The vertical plate of the palatine bone applied to the back of the lateral wall of the nasal cavity, with the sphenopalatine notch at its upper end between the orbital and sphenoidal processes'),
    相關關節: e('前方與上頜骨、後方與蝶骨翼突、下方與水平板相接', 'Joins the maxilla in front, the pterygoid process of the sphenoid behind and the horizontal plate below'),
    附著肌肉: e('肌肉：無；其他：外側面有溝與上頜骨共同形成顎管，鼻面構成鼻腔外側壁的一部分', 'Muscles: none; other: a groove on its outer surface helps form the palatine canal with the maxilla, and its inner surface forms part of the lateral wall of the nasal cavity'),
  },
  'posterior surface of maxilla': {
    主要標誌: e('上頜骨朝向顳下窩的凸面，向後外側，下方有上頜結節；上有細孔供上齒槽後神經與血管穿入', 'The convex surface of the maxilla facing the infratemporal fossa, directed backward and outward, with the maxillary tuberosity below and small openings for the posterior superior alveolar nerves and vessels'),
    相關關節: e('不是關節面；後方與顎骨錐突及蝶骨翼突相接，內側為翼上頜裂', 'Not an articular surface; it meets the pyramidal process of the palatine bone and the pterygoid process behind, and the pterygomaxillary fissure lies at its medial side'),
    附著肌肉: e('肌肉：無；其他：構成顳下窩前壁，少數內翼肌深頭的纖維可起自上頜結節', 'Muscles: none; other: it forms the front wall of the infratemporal fossa, and a few fibres of the deep head of medial pterygoid may arise from the maxillary tuberosity'),
  },
  'pterygoid fovea': {
    主要標誌: e('下頜頸前面內側份的凹陷，位於下頜頭下方', 'A depression on the medial part of the front of the neck of the mandible, just below the head of the mandible'),
    相關關節: e('位於下頜頸，緊鄰顳下頜關節；不形成關節面', 'Lies on the neck of the mandible beside the temporomandibular joint and is not an articular surface'),
    附著肌肉: e('肌肉：外翼肌下頭止於此凹；上頭另止於關節盤與關節囊', 'Muscles: the lower head of lateral pterygoid inserts into this pit, while the upper head inserts separately into the articular disc and joint capsule'),
  },
  'sphenoidal concha': {
    主要標誌: e('蝶骨體前下方成對的薄而彎曲的骨片，構成蝶竇的前壁與底的一小部分', 'The thin curved paired bony plates at the front and lower part of the sphenoid body, forming a small part of the front wall and floor of the sphenoidal sinus'),
    相關關節: e('隨年齡與篩骨及顎骨的眶突、蝶突相接融合；上方為蝶竇的開口', 'With age they fuse or join with the ethmoid and with the orbital and sphenoidal processes of the palatine bone; the opening of the sphenoidal sinus lies above them'),
    附著肌肉: e('肌肉：無；其他：構成蝶竇開口周圍的骨壁，覆有鼻腔與蝶竇黏膜', 'Muscles: none; other: they form the bony wall around the opening of the sphenoidal sinus, covered by the mucosa of the nasal cavity and the sinus'),
  },
  'sphenoidal crest': {
    主要標誌: e('蝶骨體前面正中的垂直骨嵴，向下突出為蝶嘴，與篩骨垂直板相接', 'The vertical midline ridge on the front of the sphenoid body, whose lower end projects as the rostrum and meets the perpendicular plate of the ethmoid'),
    相關關節: e('上方與篩骨垂直板相接，下端的蝶嘴嵌入兩側犁骨翼之間', 'Joins the perpendicular plate of the ethmoid in front, and its lower rostrum fits between the alae of the vomer'),
    附著肌肉: e('肌肉：無；其他：兩側為蝶竇開口，構成鼻中隔後上端的骨性支架', 'Muscles: none; other: the openings of the sphenoidal sinuses lie on either side, and it forms part of the bony support at the back and top of the nasal septum'),
  },
  'sphenoidal fontanelle': {
    附著: e('嬰兒顱骨前外側角的膜性間隙，位於額骨、頂骨、顳骨鱗部與蝶骨大翼相會處，約出生後數個月內閉合', 'A membranous gap at the anterolateral corner of the infant skull where the frontal, parietal, squamous temporal and greater wing of the sphenoid meet, closing within a few months after birth'),
    毗鄰: e('周圍是頂骨前下角、額骨、蝶骨大翼與顳骨鱗部；相當於成人的翼點', 'Surrounded by the front-lower angle of the parietal bone, the frontal bone, the greater wing of the sphenoid and the squamous temporal bone; it corresponds to the pterion of the adult'),
    作用: e('使顱骨在分娩時能稍微重疊變形，並容許出生後腦的生長；其深面有中腦膜動脈的前支通過', 'Lets the skull bones overlap slightly during birth and allows the brain to grow afterward; the anterior branch of the middle meningeal artery lies deep to it'),
  },
  'supraorbital margin': {
    主要標誌: e('眶上緣，是眶口的上緣，由額骨構成；內側三分之一附近有眶上切跡或眶上孔', 'The upper edge of the orbital opening, formed by the frontal bone, with the supraorbital notch or foramen near the junction of its medial third with the rest'),
    相關關節: e('外側端與顴骨相接成顴額縫，不形成可動關節', 'Its lateral end meets the zygomatic bone at the frontozygomatic suture and forms no movable joint'),
    附著肌肉: e('肌肉：皺眉肌與眼輪匝肌的纖維附著於其內側部；其他附著：眶隔附著於其邊緣', 'Muscles: fibres of corrugator supercilii and orbicularis oculi attach near its medial part; other attachment: the orbital septum is fixed to its edge'),
  },
  'temporal line': {
    主要標誌: e('起自額骨顴突的弓形骨嵴，向後越過頂骨，分成上下兩條顳線，下顳線再延伸到顳骨鱗部', 'An arched ridge starting at the zygomatic process of the frontal bone and sweeping back over the parietal bone, where it divides into superior and inferior temporal lines, the lower one continuing onto the squamous temporal bone'),
    相關關節: e('位於額骨與頂骨外面，不形成關節', 'Lies on the outer surface of the frontal and parietal bones and forms no joint'),
    附著肌肉: e('肌肉：顳肌起自下顳線以下的顳窩；其他附著：顳筋膜附著於上顳線', 'Muscles: temporalis arises from the temporal fossa below the inferior temporal line; other attachment: the temporal fascia is fixed to the superior temporal line'),
  },
  'groove for occipital artery': {
    主要標誌: e('顳骨乳突內側面的淺溝，位於乳突切跡的內側，由前向後走行', 'A shallow groove on the inner side of the mastoid part of the temporal bone, medial to the mastoid notch, running from front to back'),
    相關關節: e('位於顳骨乳突部，不形成關節', 'Lies on the mastoid part of the temporal bone and forms no joint'),
    附著肌肉: e('肌肉：無；容納：枕動脈，外側有二腹肌後腹附著的乳突切跡', 'Muscles: none; it lodges: the occipital artery, with the mastoid notch for the posterior belly of digastric lying lateral to it'),
  },
  'body of hyoid bone': {
    主要標誌: e('舌骨中央的四邊形骨板，前面凸、後面凹，兩側與大角相連，與小角則在上緣外側相接', 'The central quadrilateral plate of the hyoid bone, convex in front and concave behind, continuous at each side with the greater horn and bearing the lesser horn near its upper border'),
    相關關節: e('兩側與大角之間起初為軟骨結合，成年後多融合；小角以滑膜關節與其相接', 'It is joined to each greater horn by a synchondrosis that usually fuses in adults, and to each lesser horn by a small synovial joint'),
    附著肌肉: e('肌肉：頦舌骨肌、下頜舌骨肌、胸骨舌骨肌、肩胛舌骨肌與甲狀舌骨肌附著，舌骨舌肌起於其外側部', 'Muscles: geniohyoid, mylohyoid, sternohyoid, omohyoid and thyrohyoid attach, and hyoglossus arises from its outer part'),
  },
  'greater horn of hyoid': {
    主要標誌: e('舌骨體兩側向後外方伸出的長骨突，末端形成小結節', 'The long bony process extending backward and outward from each side of the hyoid body, ending in a small knob'),
    相關關節: e('與舌骨體起初為軟骨結合，成年後多融合；末端藉外側甲狀舌骨韌帶與甲狀軟骨上角相連', 'Joined to the body by a synchondrosis that usually fuses in adults; its tip is tied to the superior horn of the thyroid cartilage by the lateral thyrohyoid ligament'),
    附著肌肉: e('肌肉：舌骨舌肌起於其上緣，中咽縮肌與甲狀舌骨肌附著；其他附著：甲狀舌骨膜附著於上緣', 'Muscles: hyoglossus arises from its upper edge, and middle pharyngeal constrictor and thyrohyoid attach; other attachment: the thyrohyoid membrane is fixed to its upper border'),
  },
  'lesser horn of hyoid': {
    主要標誌: e('舌骨體與大角相接處向上突出的小圓錐形骨突', 'The small conical projection that rises from the junction of the body and greater horn of the hyoid bone'),
    相關關節: e('與舌骨體以小的滑膜關節相連，老年時常融合', 'Joined to the body by a small synovial joint that often fuses in old age'),
    附著肌肉: e('肌肉：中咽縮肌的一部分纖維（軟骨咽部）起於其上；其他附著：莖突舌骨韌帶附著於其尖端', 'Muscles: the chondropharyngeal fibres of middle pharyngeal constrictor arise from it; other attachment: the stylohyoid ligament is fixed to its tip'),
  },
  'sternal angle': {
    主要標誌: e('胸骨柄與胸骨體相接處形成的橫行隆起，在體表可摸到，是胸骨前面的明顯標誌', 'The transverse ridge at the junction of the manubrium and body of the sternum, easily felt through the skin as a landmark on the front of the sternum'),
    相關關節: e('胸骨柄結合（胸骨柄與胸骨體之間的軟骨連結），兩側與第二肋軟骨相接', 'The manubriosternal joint, a cartilaginous joint between the manubrium and the body, with the second costal cartilage meeting the sternum at each side'),
    附著肌肉: e('肌肉：無；其他：水平約相當第四與第五胸椎間，常與氣管分叉及主動脈弓的起止處同一水平，是計數肋骨的起點', 'Muscles: none; other: it lies at about the level of the disc between the fourth and fifth thoracic vertebrae, usually level with the bifurcation of the trachea and the beginning and end of the aortic arch, and it is the starting point for counting ribs'),
  },
  'thyroid notch': {
    主要標誌: e('甲狀軟骨上緣正中的淺 V 形凹陷，位於兩側甲狀軟骨板在前方相接之處，喉結的上方', 'The shallow V-shaped notch in the midline of the upper border of the thyroid cartilage, where the two laminae meet in front, above the laryngeal prominence'),
    相關關節: e('位於甲狀軟骨，不形成關節；上方為舌骨', 'Lies on the thyroid cartilage and forms no joint; the hyoid bone lies above it'),
    附著肌肉: e('肌肉：無；其他附著：甲狀舌骨膜附著於甲狀軟骨上緣，正中增厚成正中甲狀舌骨韌帶', 'Muscles: none; other attachment: the thyrohyoid membrane is fixed to the upper border of the thyroid cartilage, and thickens in the midline as the median thyrohyoid ligament'),
  },
  'thyroid prominence': {
    主要標誌: e('甲狀軟骨兩片軟骨板在前方相合所形成的垂直隆起，即喉結，男性較明顯，女性夾角較大', 'The vertical projection formed where the two laminae of the thyroid cartilage meet in front, known as the laryngeal prominence, more marked in men because the angle between the laminae is smaller than in women'),
    相關關節: e('位於甲狀軟骨，不形成關節；下方連接環甲正中韌帶與環狀軟骨', 'Lies on the thyroid cartilage and forms no joint; below it the median cricothyroid ligament leads to the cricoid cartilage'),
    附著肌肉: e('肌肉：無；其他附著：甲狀會厭韌帶與兩側聲帶韌帶、前庭韌帶的前端附著於其內面', 'Muscles: none; other attachment: the thyroepiglottic ligament and the front ends of the vocal and vestibular ligaments are fixed to its inner surface'),
  },
});
CARD_EXTRAS['zygomatico-orbital foramen'] = CARD_EXTRAS['zygomaticoorbital foramen'];
CARD_EXTRAS['groove for middle meningeal artery'] = CARD_EXTRAS['groove for middle meningeal vessels'];
CARD_EXTRAS['infraorbital groove and canal'] = CARD_EXTRAS['infraorbital groove'];
CARD_EXTRAS['spine of sphenoid'] = CARD_EXTRAS['spine of sphenoid bone'];
CARD_EXTRAS['sphenoidal spine'] = CARD_EXTRAS['spine of sphenoid bone'];
// ===== B2 end =====
// ===== LS2 begin: spelling alias =====
CARD_EXTRAS['hypophysial fossa'] = CARD_EXTRAS['hypophyseal fossa'];
// ===== LS2 end =====
// ===== NO1 begin: nerve to obturator internus (card batch NO1). =====
Object.assign(CARD_EXTRAS, {
  'nerve to obturator internus': {
    來源: e('薦神經叢前股，由第五腰神經與第一、二薦神經的前支組成', 'From the anterior divisions of the sacral plexus, formed by the anterior rami of L5, S1 and S2'),
    走向: e('經坐骨大孔、梨狀肌下緣出骨盆，繞過坐骨棘的後方，再經坐骨小孔回到骨盆側，從內側面進入閉孔內肌', 'It leaves the pelvis through the greater sciatic foramen below piriformis, passes behind the ischial spine, and re-enters the pelvic side through the lesser sciatic foramen to reach the inner surface of obturator internus'),
    主要分支: e('在出骨盆時發出一支到上孖肌', 'A branch to superior gemellus is given off as it leaves the pelvis'),
    支配範圍: e('閉孔內肌與上孖肌；純運動神經', 'Obturator internus and superior gemellus; purely motor'),
  },
});
// ===== NO1 end =====
// ===== NV1-alias begin =====
CARD_EXTRAS['white rami communicantes'] = CARD_EXTRAS['white ramus communicans'];
CARD_EXTRAS['pelvic splanchnic nerve'] = CARD_EXTRAS['pelvic splanchnic nerves'];
CARD_EXTRAS['thoracoabdominal nerves'] = CARD_EXTRAS['thoraco-abdominal nerves'];
// ===== NV1-alias end =====
// ===== V01 begin: viscera whose main-atlas card had no text (kidney, urethra, pancreas, large and small bowel, rectum, adrenal gland, spleen, pineal body, pituitary gland, liver segments and bile duct tributaries). Standard anatomy only. =====
Object.assign(CARD_EXTRAS, {
  'kidney': {
    位置: e('位於後腹壁的腹膜後間隙，脊柱兩側，約在第十二胸椎到第三腰椎之間；右腎被肝壓低，比左腎略低約一至二公分；腎門約平第一腰椎', 'Retroperitoneal on the posterior abdominal wall beside the vertebral column, from about T12 to L3; the right kidney is pushed down by the liver and lies one to two centimetres lower than the left; the hilum is at about L1'),
    組成: e('外有纖維囊，其外是腎周脂肪與腎筋膜；內部分皮質與髓質，髓質由腎錐體組成，錐體尖端成腎乳頭，伸入腎小盞；腎小盞合成腎大盞，再匯成腎盂，續接輸尿管', 'Enclosed by a fibrous capsule, surrounded by perirenal fat and the renal fascia; inside, a cortex and a medulla made of renal pyramids whose tips form papillae projecting into the minor calyces; these join into major calyces and the renal pelvis, which continues as the ureter'),
    毗鄰: e('後方為橫膈、腰大肌、腰方肌與腹橫肌，並有肋下神經、髂腹下神經與髂腹股溝神經經過；上極鄰腎上腺；右腎前方有肝、十二指腸降部與結腸右曲；左腎前方有胃、胰尾、脾與結腸左曲', 'Behind lie the diaphragm, psoas major, quadratus lumborum and transversus abdominis, with the subcostal, iliohypogastric and ilioinguinal nerves passing; the adrenal gland sits on the upper pole; in front of the right kidney are the liver, descending duodenum and right colic flexure, in front of the left the stomach, tail of the pancreas, spleen and left colic flexure'),
    血液供應: e('腎動脈由腹主動脈在第一至第二腰椎高度發出，入腎門前分前、後兩支，再分成節段動脈；靜脈為腎靜脈，注入下腔靜脈，左腎靜脈較長，越過腹主動脈前方', 'The renal artery arises from the abdominal aorta at L1–L2 and divides into anterior and posterior divisions and then segmental arteries; the renal vein drains into the inferior vena cava, the left one being longer and crossing in front of the aorta'),
    神經支配: e('交感纖維來自腹腔叢與腎叢（內臟小神經與最小神經），副交感來自迷走神經；痛覺沿交感路徑回到第十至第十二胸節，常放射到腰部與側腹', 'Sympathetic fibres come from the celiac and renal plexuses (lesser and least splanchnic nerves) and parasympathetic fibres from the vagus; pain travels with the sympathetic fibres to T10–T12 and is felt in the loin and flank'),
  },
  'urethra': {
    位置: e('膀胱出口到體外的管道；男性約十八至二十公分，穿過前列腺、尿生殖膈與陰莖，女性僅約四公分，在陰道前方、恥骨聯合後方下行', 'The passage from the bladder outlet to the exterior; about 18–20 cm in men, passing through the prostate, the urogenital diaphragm and the penis, and only about 4 cm in women, running down in front of the vagina and behind the pubic symphysis'),
    組成: e('男性分前列腺部、膜部與海綿體部（陰莖部）三段，前列腺部有射精管與前列腺管開口，膜部最窄並有尿道外括約肌，海綿體部在尿道球處擴大並以尿道外口開在龜頭；女性尿道短而直，開口於前庭，尿道外口在陰道口前方', 'In men it has prostatic, membranous and spongy (penile) parts: the ejaculatory ducts and prostatic ducts open into the prostatic part, the membranous part is narrowest and surrounded by the external urethral sphincter, and the spongy part widens in the bulb and ends at the external orifice on the glans; the female urethra is short and straight and opens into the vestibule in front of the vaginal orifice'),
    毗鄰: e('男性前列腺部被前列腺包繞，膜部穿過會陰深袋，海綿體部位於尿道海綿體內；女性後方緊貼陰道前壁，前方為恥骨聯合與陰蒂', 'In men the prostatic part is surrounded by the prostate, the membranous part crosses the deep perineal pouch and the spongy part lies in the corpus spongiosum; in women the back of the urethra lies against the front wall of the vagina and in front are the pubic symphysis and clitoris'),
    血液供應: e('男性主要來自膀胱下動脈與直腸中動脈（前列腺部）、內陰動脈分支（膜部與海綿體部）；女性來自內陰動脈與陰道動脈', 'In men the inferior vesical and middle rectal arteries (prostatic part) and branches of the internal pudendal artery (membranous and spongy parts); in women the internal pudendal and vaginal arteries'),
    神經支配: e('近端由下腹下叢的交感與骨盆內臟神經支配，遠端的體感由陰部神經提供；尿道外括約肌為骨骼肌，受陰部神經控制', 'The upper part is supplied from the inferior hypogastric plexus (sympathetic and pelvic splanchnic fibres) and the lower part receives somatic sensation from the pudendal nerve, which also supplies the skeletal-muscle external urethral sphincter'),
  },
  'pancreas': {
    位置: e('位在腹膜後，橫跨第一至第二腰椎前方，由右向左斜向上行：胰頭在十二指腸的 C 形環內，向左依序為頸、體，胰尾伸到脾門', 'Retroperitoneal, lying across the front of L1–L2 and sloping up from right to left: the head sits in the C-loop of the duodenum, followed by the neck and body, with the tail reaching the splenic hilum'),
    組成: e('分頭、鉤突、頸、體與尾；大部分是外分泌腺，產生消化酶並由胰管送入十二指腸，散在其中的胰島是內分泌部，分泌胰島素、升糖素等激素', 'Divided into head, uncinate process, neck, body and tail; most of it is exocrine tissue making digestive enzymes that drain by the pancreatic duct into the duodenum, with scattered islets forming the endocrine part that secretes insulin, glucagon and other hormones'),
    毗鄰: e('前方隔網膜囊鄰胃後壁；後方有下腔靜脈、腹主動脈、左腎與左腎上腺；脾靜脈沿胰體後面走行，並與上腸繫膜靜脈在胰頸後方匯成肝門靜脈；腸繫膜上血管從胰頸與鉤突之間穿過', 'In front, the lesser sac and posterior wall of the stomach; behind lie the inferior vena cava, aorta, left kidney and left adrenal gland; the splenic vein runs along the back of the body and joins the superior mesenteric vein behind the neck to form the portal vein; the superior mesenteric vessels pass between the neck and the uncinate process'),
    血液供應: e('胰頭由胃十二指腸動脈的上胰十二指腸動脈與上腸繫膜動脈的下胰十二指腸動脈供應；胰體與胰尾主要由脾動脈的胰支供應', 'The head is supplied by the superior pancreaticoduodenal artery (from the gastroduodenal) and the inferior pancreaticoduodenal artery (from the superior mesenteric); the body and tail mainly by pancreatic branches of the splenic artery'),
    神經支配: e('迷走神經的副交感纖維促進分泌，交感纖維來自腹腔叢，痛覺沿交感路徑傳入，常表現為放射到背部的上腹痛', 'Parasympathetic fibres from the vagus promote secretion and sympathetic fibres come from the celiac plexus; pain travels with the sympathetic fibres and is felt in the epigastrium radiating to the back'),
  },
  'parenchyma of pancreas': {
    位置: e('構成胰的實質部分，占滿胰頭、頸、體與尾，周圍有薄層結締組織被膜，沒有厚的纖維囊', 'The working tissue that makes up the head, neck, body and tail of the pancreas, covered by a thin connective-tissue capsule rather than a thick fibrous one'),
    組成: e('外分泌部的腺泡分泌消化酶，經小導管匯入胰管；內分泌部的胰島散布其間，由 α、β、δ 等細胞組成，分泌升糖素、胰島素與體抑素', 'Exocrine acini secrete digestive enzymes into small ducts that join the pancreatic duct; endocrine islets are scattered between them and consist of alpha, beta and delta cells that secrete glucagon, insulin and somatostatin'),
  },
  'pancreatic duct': {
    位置: e('主胰管（Wirsung 管）沿胰的長軸偏後走行，從胰尾向右到胰頭，在十二指腸降部內側壁與總膽管匯合', 'The main pancreatic duct (of Wirsung) runs along the length of the gland slightly towards its back, from the tail to the right through the head, and meets the common bile duct at the medial wall of the descending duodenum'),
    組成: e('由許多小導管逐級匯合而成；多數人與總膽管合成肝胰壺腹，開口於十二指腸大乳頭，開口處有奧迪括約肌；另有副胰管開口於小乳頭，出現率與走向有個體差異', 'Formed by the successive union of smaller ducts; in most people it joins the common bile duct to form the hepatopancreatic ampulla opening at the major duodenal papilla, guarded by the sphincter of Oddi; an accessory pancreatic duct may open at the minor papilla, and its presence and course vary'),
    血液供應: e('導管壁由胰的各支動脈供應，與胰實質共用上、下胰十二指腸動脈與脾動脈胰支', 'The duct wall shares the supply of the gland: the pancreaticoduodenal arteries and pancreatic branches of the splenic artery'),
  },
  'pancreatic duct tree': {
    位置: e('胰內的導管系統整體，從胰實質中的小導管匯合到主胰管，並通到十二指腸', 'The whole duct system inside the pancreas, from small ducts in the parenchyma joining into the main pancreatic duct and leading to the duodenum'),
    組成: e('腺泡導管合成小葉間導管，再入主胰管；主胰管多與總膽管共同開口於十二指腸大乳頭，副胰管開口於小乳頭', 'Acinar ducts join into interlobular ducts that drain into the main pancreatic duct; the main duct usually opens with the common bile duct at the major duodenal papilla and the accessory duct at the minor papilla'),
  },
  'ascending colon': {
    位置: e('大腸右側的垂直段，長約十二至十五公分，從盲腸上端在右髂窩起，沿右側腹壁上行到肝右葉下方的結腸右曲（肝曲）；腹膜只覆蓋前面與兩側，屬腹膜後位', 'The vertical right-hand part of the large intestine, about 12–15 cm long, rising from the upper end of the caecum in the right iliac fossa along the right side of the abdomen to the right colic (hepatic) flexure under the right lobe of the liver; peritoneum covers only its front and sides, so it is retroperitoneal'),
    組成: e('壁外有三條結腸帶、結腸袋與腹膜脂垂；黏膜無絨毛，有許多杯狀細胞與隱窩，主要功能是吸收水分與電解質', 'The wall has three taeniae coli, haustra and epiploic appendages; the mucosa has no villi but many crypts and goblet cells, and its main task is absorbing water and electrolytes'),
    毗鄰: e('後方有腰方肌、髂肌、右腎與髂腹下、髂腹股溝神經；前方鄰前腹壁與大網膜；內側為小腸襻；外側有右結腸旁溝', 'Behind lie quadratus lumborum, iliacus, the right kidney and the iliohypogastric and ilioinguinal nerves; in front are the anterior abdominal wall and greater omentum; medially are loops of small bowel and laterally the right paracolic gutter'),
    血液供應: e('上腸繫膜動脈的迴結腸動脈與右結腸動脈；靜脈對應注入上腸繫膜靜脈', 'The ileocolic and right colic branches of the superior mesenteric artery; the veins drain correspondingly into the superior mesenteric vein'),
    神經支配: e('交感纖維來自腹腔叢與上腸繫膜叢，副交感來自迷走神經；迷走神經的支配到橫結腸近側三分之二為止，骨盆內臟神經的支配要到橫結腸遠側三分之一才開始', 'Sympathetic fibres from the celiac and superior mesenteric plexuses and parasympathetic fibres from the vagus; the vagal supply ends at the proximal two-thirds of the transverse colon, and the pelvic splanchnic supply begins only in its distal third'),
  },
  'transverse colon': {
    位置: e('從結腸右曲橫過上腹到左側的結腸左曲，長約五十公分，是大腸最長且最活動的一段，常下垂成弓形，有時低到骨盆入口；為腹膜內位器官', 'Runs from the right colic flexure across the upper abdomen to the left colic flexure, about 50 cm long, the longest and most mobile part of the large intestine, often sagging in an arch and sometimes reaching the pelvic brim; it is intraperitoneal'),
    組成: e('由橫結腸繫膜懸吊在後腹壁，繫膜根沿胰的前面橫過；前面連大網膜（胃結腸韌帶）；有三條結腸帶與腹膜脂垂', 'Suspended from the posterior abdominal wall by the transverse mesocolon, whose root crosses the front of the pancreas; the greater omentum hangs from it (gastrocolic ligament); it has three taeniae coli and epiploic appendages'),
    毗鄰: e('上方鄰肝、膽囊、胃大彎與脾；下方鄰小腸襻；後方有十二指腸降部、胰與左腎；前方貼大網膜與前腹壁', 'Above lie the liver, gallbladder, greater curvature of the stomach and spleen; below are loops of small bowel; behind are the descending duodenum, pancreas and left kidney; in front are the greater omentum and anterior abdominal wall'),
    血液供應: e('近側（右側）三分之二由上腸繫膜動脈的中結腸動脈供應，遠側（左側）三分之一由下腸繫膜動脈的左結腸動脈供應，兩者在脾曲附近吻合，邊緣動脈沿腸緣相連', 'The proximal two-thirds are supplied by the middle colic artery from the superior mesenteric artery and the distal third by the left colic artery from the inferior mesenteric; they anastomose near the splenic flexure through the marginal artery'),
    神經支配: e('近側三分之二由迷走神經與上腸繫膜叢的交感纖維支配，遠側三分之一由骨盆內臟神經與下腸繫膜叢支配', 'The proximal two-thirds are supplied by the vagus and sympathetic fibres from the superior mesenteric plexus, the distal third by the pelvic splanchnic nerves and the inferior mesenteric plexus'),
  },
  'descending colon': {
    位置: e('大腸左側的垂直段，長約二十五公分，從結腸左曲（脾曲）沿左腹壁下行到左髂窩，續接乙狀結腸；屬腹膜後位，位置比升結腸略深而窄', 'The vertical left-hand part of the large intestine, about 25 cm long, descending from the left colic (splenic) flexure along the left side of the abdomen to the left iliac fossa where it becomes the sigmoid colon; retroperitoneal, narrower and lying deeper than the ascending colon'),
    組成: e('管徑較升結腸細，壁內肌層較厚，有結腸帶、結腸袋與腹膜脂垂；儲存並推送已成形的糞便', 'Narrower than the ascending colon with a thicker muscle wall, taeniae coli, haustra and epiploic appendages; it stores and propels formed stool'),
    毗鄰: e('後方有左腎外側緣、腰方肌、腹橫肌與髂腰肌；前方與外側鄰小腸襻與前腹壁；外側有左結腸旁溝', 'Behind lie the lateral border of the left kidney, quadratus lumborum, transversus abdominis and iliopsoas; in front and laterally are loops of small bowel and the anterior abdominal wall; the left paracolic gutter lies lateral to it'),
    血液供應: e('下腸繫膜動脈的左結腸動脈與乙狀結腸動脈；靜脈經下腸繫膜靜脈注入脾靜脈或上腸繫膜靜脈', 'The left colic and sigmoid branches of the inferior mesenteric artery; the veins drain through the inferior mesenteric vein into the splenic or superior mesenteric vein'),
    神經支配: e('交感纖維來自下腸繫膜叢，副交感來自骨盆內臟神經（第二至第四薦節）', 'Sympathetic fibres from the inferior mesenteric plexus and parasympathetic fibres from the pelvic splanchnic nerves (S2–S4)'),
  },
  'rectum': {
    位置: e('大腸的末段，約十二至十五公分，在第三薦椎高度續接乙狀結腸，順薦骨前面的凹面下行，穿過骨盆底續接肛管；上段的前面與兩側有腹膜覆蓋，中段只有前面被腹膜覆蓋，下段在腹膜外', 'The last part of the large intestine, about 12–15 cm long, beginning at S3 as the continuation of the sigmoid colon, following the concavity of the sacrum and passing through the pelvic floor to become the anal canal; its upper part is covered by peritoneum in front and at the sides, the middle part is covered by peritoneum in front only and the lower part lies below the peritoneum'),
    組成: e('沒有結腸帶與袋，縱肌層擴展成完整一層；有上、中、下三個側彎，對應腔內的三條直腸橫襞，下段膨大成直腸壺腹；黏膜富含杯狀細胞，下端與肛管交界處有肛柱', 'Has no taeniae or haustra, its longitudinal muscle forming a complete layer; three lateral curves, matching the three transverse rectal folds inside, and a dilated lower part, the rectal ampulla; its mucosa is rich in goblet cells and the anal columns begin at the junction with the anal canal'),
    毗鄰: e('後方為薦骨、尾骨、薦正中血管與薦神經叢分支；男性前方有膀胱、精囊、輸精管壺腹與前列腺（上方隔著直腸膀胱陷凹），女性前方為子宮頸與陰道後壁（上方隔著子宮直腸陷凹）', 'Behind lie the sacrum, coccyx, median sacral vessels and branches of the sacral plexus; in men in front are the bladder, seminal vesicles, ampullae of the vas deferens and prostate (with the rectovesical pouch above), and in women the cervix and posterior vaginal wall (with the rectouterine pouch above)'),
    血液供應: e('上直腸動脈（下腸繫膜動脈的延續）供應大部分；中直腸動脈來自內髂動脈，下直腸動脈來自內陰動脈；靜脈在直腸壁形成叢，上直腸靜脈入門脈系統，中、下直腸靜脈入體循環，是門脈與體循環的交通部位', 'The superior rectal artery (continuation of the inferior mesenteric) supplies most of it, the middle rectal artery comes from the internal iliac and the inferior rectal artery from the internal pudendal; veins form a plexus in the wall, the superior rectal vein draining to the portal system and the middle and inferior ones to the systemic system, a portal–systemic anastomosis'),
    神經支配: e('交感來自下腹下叢，副交感來自骨盆內臟神經（第二至第四薦節），控制蠕動與排便反射；肛門以上的內臟痛覺沿副交感路徑傳入', 'Sympathetic supply from the inferior hypogastric plexus and parasympathetic supply from the pelvic splanchnic nerves (S2–S4), which drive motility and the defaecation reflex; visceral sensation above the anal canal travels with the parasympathetic fibres'),
  },
  'taenia libera': {
    位置: e('結腸三條縱行肌帶中的一條，位在結腸前面，沿腸管全長可見，向下在盲腸處會合到闌尾根部', 'One of the three longitudinal muscle bands of the colon, the free band lying on the front of the bowel and visible along its length, converging at the base of the appendix in the caecum'),
    組成: e('由結腸縱肌集中成寬約一公分的帶狀，比所在腸管短，使腸壁收縮成結腸袋；另兩條為網膜帶與繫膜帶', 'The longitudinal muscle of the colon gathered into a band about 1 cm wide, shorter than the bowel it covers, which gathers the wall into haustra; the other two bands are the omental and mesocolic taeniae'),
  },
  'proximal part of jejunum': {
    位置: e('空腸的起始部分，從十二指腸空腸曲開始，位在左上腹與臍區；整段空腸約占空迴腸全長的前五分之二', 'The first part of the jejunum, beginning at the duodenojejunal flexure in the left upper abdomen and umbilical region; the whole jejunum makes up about the proximal two-fifths of the jejunoileum'),
    組成: e('管徑較大、壁較厚、血管較豐富，所以活體呈較紅色；黏膜有高而密的環狀皺襞，絨毛粗大，派氏斑很少；在腸繫膜上形成較少的動脈弓與長的直血管', 'Wider, thicker-walled and more vascular, so redder in life; the mucosa has tall closely set circular folds and large villi with few Peyer patches; its mesentery shows few arterial arcades and long straight vessels'),
    血液供應: e('上腸繫膜動脈的空腸動脈，經過一至兩層動脈弓再發出直血管；靜脈注入上腸繫膜靜脈', 'Jejunal branches of the superior mesenteric artery, with one or two rows of arcades before the straight vessels; the veins drain into the superior mesenteric vein'),
    神經支配: e('迷走神經的副交感纖維與上腸繫膜叢的交感纖維', 'Parasympathetic fibres from the vagus and sympathetic fibres from the superior mesenteric plexus'),
  },
  'middle part of jejunum': {
    位置: e('空腸的中段，位在左上腹到臍區之間，接續近段、通向遠段，與迴腸之間沒有明確的界線', 'The middle of the jejunum between the left upper abdomen and the umbilical region, continuous with the proximal and distal parts, with no sharp boundary to the ileum'),
    組成: e('壁結構與整個空腸相同：環狀皺襞高而密，絨毛長，派氏斑稀少；向遠端逐漸變細、皺襞變低', 'Its wall resembles the rest of the jejunum, with tall closely set circular folds, long villi and few Peyer patches, gradually narrowing with lower folds towards its far end'),
    血液供應: e('上腸繫膜動脈的空腸動脈；形成一至兩層動脈弓', 'Jejunal branches of the superior mesenteric artery forming one or two rows of arcades'),
    神經支配: e('迷走神經與上腸繫膜叢的交感纖維', 'The vagus and sympathetic fibres of the superior mesenteric plexus'),
  },
  'distal part of jejunum': {
    位置: e('空腸的遠段，位在臍區與左側腹之間，向遠端逐漸過渡到迴腸', 'The far part of the jejunum between the umbilical and left lateral regions, gradually passing into the ileum'),
    組成: e('管徑與皺襞已漸減，絨毛變短、派氏斑開始增加，腸繫膜上的動脈弓增為兩至三層', 'The calibre and the folds are reducing, the villi are shorter, Peyer patches begin to increase and the mesenteric arcades become two or three rows'),
    血液供應: e('上腸繫膜動脈的空腸動脈與近端迴腸動脈', 'Jejunal and the first ileal branches of the superior mesenteric artery'),
    神經支配: e('迷走神經與上腸繫膜叢的交感纖維', 'The vagus and sympathetic fibres of the superior mesenteric plexus'),
  },
  'proximal part of ileum': {
    位置: e('迴腸的近段，緊接空腸，主要在臍區與下腹部，沒有明確的外在分界；整段迴腸約占空迴腸全長的遠側五分之三', 'The first part of the ileum following the jejunum, mainly in the umbilical and lower abdominal regions with no sharp external boundary; the ileum makes up about the distal three-fifths of the jejunoileum'),
    組成: e('管徑較小、壁較薄；環狀皺襞變低而稀疏，絨毛較短；派氏斑（集合淋巴小結）漸多，位在對著腸繫膜緣的一側', 'Narrower and thinner-walled; the circular folds are lower and sparse and the villi shorter; Peyer patches (aggregated lymphoid follicles) become more numerous on the side opposite the mesenteric border'),
    血液供應: e('上腸繫膜動脈的迴腸動脈，動脈弓層數增至三至五層，直血管變短', 'Ileal branches of the superior mesenteric artery with three to five rows of arcades and short straight vessels'),
    神經支配: e('迷走神經與上腸繫膜叢的交感纖維', 'The vagus and sympathetic fibres of the superior mesenteric plexus'),
  },
  'middle part of ileum': {
    位置: e('迴腸的中段，位在臍區與下腹部，與近段與遠段相連，常伸入骨盆腔', 'The middle of the ileum in the umbilical and lower abdominal regions, continuous with the proximal and distal parts and often dipping into the pelvis'),
    組成: e('皺襞稀少而低，派氏斑最明顯，吸收膽鹽與維生素 B12 的功能集中在迴腸的遠段', 'Folds are low and few and Peyer patches are most evident; absorption of bile salts and vitamin B12 is concentrated towards the far end of the ileum'),
    血液供應: e('上腸繫膜動脈的迴腸動脈，多層動脈弓與短直血管', 'Ileal branches of the superior mesenteric artery with multiple arcades and short straight vessels'),
    神經支配: e('迷走神經與上腸繫膜叢的交感纖維', 'The vagus and sympathetic fibres of the superior mesenteric plexus'),
  },
  'distal part of ileum': {
    位置: e('迴腸的末段，常在右髂窩與骨盆入口，向右上方斜入盲腸內側壁，連接處為迴盲口', 'The last part of the ileum, often lying in the right iliac fossa and pelvic brim, which runs obliquely upwards and to the right into the medial wall of the caecum at the ileocaecal junction'),
    組成: e('末端有迴盲瓣（兩片唇狀瓣）與括約肌，控制內容物進入大腸並防止逆流；黏膜的派氏斑在此最多', 'Ends in the ileocaecal valve (two lips) with a sphincter, controlling passage into the large intestine and preventing reflux; Peyer patches are most numerous here'),
    血液供應: e('上腸繫膜動脈的迴腸動脈與迴結腸動脈的迴腸支', 'Ileal branches of the superior mesenteric artery and the ileal branch of the ileocolic artery'),
    神經支配: e('迷走神經與上腸繫膜叢的交感纖維', 'The vagus and sympathetic fibres of the superior mesenteric plexus'),
  },
  'mesentery of small intestine': {
    位置: e('把空腸與迴腸懸吊在後腹壁的扇形腹膜雙層，繫膜根長約十五公分，從第二腰椎左側（十二指腸空腸曲）斜向右下到右髂窩（迴盲連接處）', 'The fan-shaped double fold of peritoneum that suspends the jejunum and ileum from the posterior abdominal wall; its root is about 15 cm long and runs obliquely from the left of L2 (duodenojejunal flexure) to the right iliac fossa (ileocaecal junction)'),
    組成: e('兩層腹膜夾著腸繫膜上動、靜脈及其分支、淋巴管、淋巴結、神經叢與脂肪；越靠近小腸緣，血管形成的動脈弓越多', 'Two layers of peritoneum enclose the superior mesenteric artery and vein and their branches, lymphatics, lymph nodes, nerve plexuses and fat; arterial arcades increase towards the bowel edge'),
    毗鄰: e('繫膜根越過十二指腸水平部、腹主動脈、下腔靜脈、右輸尿管與右腰大肌', 'The root crosses the horizontal part of the duodenum, the aorta, the inferior vena cava, the right ureter and the right psoas major'),
  },
  'adrenal gland': {
    位置: e('位在腹膜後，緊貼左、右腎的上極內側，約在第十一胸椎至第一腰椎高度，被腎筋膜與脂肪包住；右側呈三角形，左側呈半月形', 'Retroperitoneal, capping the medial side of the upper pole of each kidney at about T11–L1, enclosed with it in renal fascia and fat; the right gland is pyramidal and the left crescent-shaped'),
    組成: e('外層皮質分泌皮質醇、醛固酮與雄激素前驅物，內層髓質由嗜鉻細胞組成，分泌腎上腺素與正腎上腺素；髓質受來自胸神經內臟神經的交感節前纖維直接支配', 'The outer cortex secretes cortisol, aldosterone and androgen precursors and the inner medulla consists of chromaffin cells secreting adrenaline and noradrenaline; the medulla is supplied directly by preganglionic sympathetic fibres from the splanchnic nerves'),
    毗鄰: e('右腎上腺前方是肝與下腔靜脈，內側是右膈腳；左腎上腺前方是胃後壁與胰，內側是左膈腳與腹主動脈', 'The right gland has the liver and inferior vena cava in front and the right crus medially; the left has the posterior wall of the stomach and the pancreas in front and the left crus and aorta medially'),
    血液供應: e('每側有三組動脈：來自下膈動脈的上腎上腺動脈、來自腹主動脈的中腎上腺動脈、來自腎動脈的下腎上腺動脈；每側只有一條腎上腺靜脈，右側很短，直接注入下腔靜脈，左側注入左腎靜脈', 'Three arteries on each side: the superior suprarenal from the inferior phrenic, the middle from the aorta and the inferior from the renal artery; there is a single suprarenal vein, very short on the right and draining straight into the inferior vena cava, and on the left draining into the left renal vein'),
  },
  'spleen': {
    位置: e('位在左上腹的左季肋區，貼著橫膈下面，對著第九至第十一肋的後外側；長軸約沿第十肋；正常大小時在左肋弓下摸不到', 'In the left hypochondrium under the diaphragm, behind the ninth to eleventh ribs with its long axis along the tenth rib; a normal spleen cannot be felt below the left costal margin'),
    組成: e('腹膜內位器官，除脾門外表面都被腹膜覆蓋；實質分紅髓（濾血、清除老化紅血球）與白髓（淋巴組織，產生免疫反應）；上緣有切跡', 'An intraperitoneal organ covered by peritoneum except at the hilum; its pulp is divided into red pulp (blood filtering and removal of old red cells) and white pulp (lymphoid tissue for immune responses); the upper border has notches'),
    毗鄰: e('膈面貼橫膈，隔著橫膈鄰左肺與肋骨；臟面接觸胃後壁（胃面）、左腎（腎面）、結腸左曲（結腸面）與胰尾；脾門有胃脾韌帶與脾腎韌帶附著', 'The diaphragmatic surface lies against the diaphragm, with the left lung and ribs beyond; the visceral surface touches the posterior wall of the stomach, the left kidney, the left colic flexure and the tail of the pancreas; the gastrosplenic and splenorenal ligaments attach at the hilum'),
    血液供應: e('脾動脈（腹腔幹的分支）沿胰上緣彎曲走行，在脾門前分支；脾靜脈接受短胃靜脈與胃網膜左靜脈，與上腸繫膜靜脈匯成肝門靜脈', 'The splenic artery from the celiac trunk runs along the upper border of the pancreas and divides before the hilum; the splenic vein receives short gastric and left gastro-omental veins and joins the superior mesenteric vein to form the portal vein'),
    神經支配: e('腹腔叢的交感纖維沿脾動脈到達，並有迷走神經分支', 'Sympathetic fibres from the celiac plexus travel along the splenic artery, with some vagal branches'),
  },
  'pituitary gland': {
    位置: e('位在蝶骨體的垂體窩（蝶鞍）內，在視交叉的後下方，藉垂體柄連到下視丘；上面有鞍膈覆蓋，下方隔著薄骨板是蝶竇', 'Sits in the hypophysial fossa (sella turcica) of the body of the sphenoid, behind and below the optic chiasm and joined to the hypothalamus by the infundibulum; a diaphragma sellae covers it above and the sphenoid sinus lies below across a thin plate of bone'),
    組成: e('分前葉（腺垂體）與後葉（神經垂體）；前葉分泌生長激素、泌乳素、促腎上腺皮質素、促甲狀腺素與促性腺激素，後葉儲存並釋放下視丘合成的抗利尿激素與催產素', 'Divided into the anterior lobe (adenohypophysis) and posterior lobe (neurohypophysis); the anterior lobe secretes growth hormone, prolactin, ACTH, TSH and gonadotropins and the posterior lobe stores and releases antidiuretic hormone and oxytocin made in the hypothalamus'),
    毗鄰: e('兩側是海綿竇，內有頸內動脈與第三、四、六對腦神經及第五對的眼支與上頜支；前上方為視交叉，所以垂體瘤向上生長常壓迫視交叉，造成雙顳側偏盲', 'The cavernous sinuses lie on each side, containing the internal carotid artery and cranial nerves III, IV, VI and the ophthalmic and maxillary divisions of V; the optic chiasm is above and in front, so upward growth of a tumour often compresses it and causes bitemporal hemianopia'),
    血液供應: e('來自頸內動脈的上、下垂體動脈；前葉經垂體門脈系統從下視丘取得釋放激素', 'Superior and inferior hypophysial arteries from the internal carotid; the anterior lobe receives hypothalamic releasing hormones through the hypophysial portal system'),
  },
  'pineal body': {
    位置: e('位在第三腦室後方、胼胝體壓部的下方與上丘之間，藉松果體柄連到後連合與韁連合附近', 'Lies behind the third ventricle below the splenium of the corpus callosum and between the superior colliculi, attached by a stalk near the posterior and habenular commissures'),
    組成: e('小的松果狀內分泌腺，主要細胞是松果體細胞，分泌褪黑激素，與晝夜節律有關；成人常見鈣化，X 光片上可作為腦中線的標誌', 'A small cone-shaped endocrine gland whose main cells, pinealocytes, secrete melatonin and relate to the day–night rhythm; it often calcifies in adults, which makes it a midline landmark on radiographs'),
    神經支配: e('節後交感纖維來自頸上神經節，隨血管進入，調節褪黑激素的分泌（受光線影響，經視網膜到視交叉上核再下行）', 'Postganglionic sympathetic fibres from the superior cervical ganglion enter with the blood vessels and regulate melatonin release, which is controlled by light through the retina and suprachiasmatic nucleus'),
  },
});
// ----- liver segments and the bile duct tributaries that drain them (Couinaud numbering) -----
for (const [seg, zhPos, enPos, zhNeigh, enNeigh] of [
  ['ii', '左外葉的上段（後上段）', 'the upper (posterior superior) part of the left lateral section', '位在肝左葉後上部，貼近橫膈與左三角韌帶', 'lies at the back and top of the left lobe against the diaphragm and the left triangular ligament'],
  ['iii', '左外葉的下段（前下段）', 'the lower (anterior inferior) part of the left lateral section', '位在肝左葉前下部，貼近前腹壁與胃的前壁', 'lies at the front and bottom of the left lobe against the anterior abdominal wall and the stomach'],
  ['iv', '左內葉（方形葉）', 'the left medial section (quadrate lobe)', '位在鐮狀韌帶與膽囊窩、下腔靜脈之間，方形葉面向肝門', 'lies between the falciform ligament and the gallbladder fossa and inferior vena cava, with its quadrate part facing the porta hepatis'],
  ['v', '右前葉的下段', 'the lower part of the right anterior section', '位在膽囊窩旁的右葉前下部', 'lies at the front and bottom of the right lobe beside the gallbladder fossa'],
  ['vi', '右後葉的下段', 'the lower part of the right posterior section', '位在右葉後下部，貼近右腎與結腸右曲', 'lies at the back and bottom of the right lobe against the right kidney and right colic flexure'],
  ['vii', '右後葉的上段', 'the upper part of the right posterior section', '位在右葉後上部，貼近橫膈與肝裸區', 'lies at the back and top of the right lobe against the diaphragm and the bare area'],
  ['viii', '右前葉的上段', 'the upper part of the right anterior section', '位在右葉前上部，貼近橫膈穹窿', 'lies at the front and top of the right lobe under the dome of the diaphragm'],
] as const) {
  CARD_EXTRAS[`hepatovenous segment ${seg}`] = {
    位置: e(`依肝靜脈與門靜脈分區的肝段，${zhPos}`, `A liver segment defined by the hepatic and portal venous pattern: ${enPos}`),
    毗鄰: e(zhNeigh, `It ${enNeigh}`),
    血液供應: e('每個肝段有獨立的門靜脈與肝動脈分支入肝，膽汁由各自的肝管支匯入左或右肝管；靜脈血經肝靜脈回流到下腔靜脈', 'Each segment has its own branches of the portal vein and hepatic artery entering it and its own bile duct tributary draining to the left or right hepatic duct; venous blood returns by the hepatic veins to the inferior vena cava'),
  };
}
for (const [name, zhSeg, enSeg, zhSide, enSide] of [
  ['lateral superior tributary of left hepatic biliary tree', '第二肝段（左外葉上段）', 'segment II (upper part of the left lateral section)', '左肝管', 'left hepatic duct'],
  ['lateral inferior tributary of left hepatic biliary tree', '第三肝段（左外葉下段）', 'segment III (lower part of the left lateral section)', '左肝管', 'left hepatic duct'],
  ['medial superior tributary of left hepatic biliary tree', '第四肝段上部（左內葉上段）', 'the upper part of segment IV (left medial section)', '左肝管', 'left hepatic duct'],
  ['medial inferior tributary of left hepatic biliary tree', '第四肝段下部（左內葉下段、方形葉）', 'the lower part of segment IV (left medial section, quadrate lobe)', '左肝管', 'left hepatic duct'],
  ['anterior superior tributary of right hepatic biliary tree', '第八肝段（右前葉上段）', 'segment VIII (upper part of the right anterior section)', '右前葉肝管，再匯入右肝管', 'right anterior sectoral duct and then the right hepatic duct'],
  ['anterior inferior tributary of right hepatic biliary tree', '第五肝段（右前葉下段）', 'segment V (lower part of the right anterior section)', '右前葉肝管，再匯入右肝管', 'right anterior sectoral duct and then the right hepatic duct'],
  ['posterior superior tributary of right hepatic biliary tree', '第七肝段（右後葉上段）', 'segment VII (upper part of the right posterior section)', '右後葉肝管，再匯入右肝管', 'right posterior sectoral duct and then the right hepatic duct'],
  ['posterior inferior tributary of right hepatic biliary tree', '第六肝段（右後葉下段）', 'segment VI (lower part of the right posterior section)', '右後葉肝管，再匯入右肝管', 'right posterior sectoral duct and then the right hepatic duct'],
  ['caudate lobe tributary of left hepatic biliary tree', '第一肝段（尾狀葉）', 'segment I (caudate lobe)', '左肝管（尾狀葉的膽汁也可流入右肝管）', 'left hepatic duct (bile from the caudate lobe may also drain to the right hepatic duct)'],
  ['left duct of caudate lobe of liver', '第一肝段（尾狀葉）左側部', 'the left part of segment I (caudate lobe)', '左肝管', 'left hepatic duct'],
] as const) {
  CARD_EXTRAS[name] = {
    位置: e(`肝內膽管的一支小分支，收集${zhSeg}的膽汁`, `A small intrahepatic bile duct branch collecting bile from ${enSeg}`),
    走向: e(`沿同一肝段的門靜脈與肝動脈分支（門管區）走行，與它們合稱三合體，向肝門匯入${zhSide}`, `Runs with the portal vein and hepatic artery branches of the same segment in the portal tract (the portal triad) and joins the ${enSide} towards the porta hepatis`),
  };
}
// ----- other generic-card leftovers found by the site scan -----
Object.assign(CARD_EXTRAS, {
  'hepatovenous segment ix': {
    位置: e('依肝靜脈分區的第九段，指緊貼下腔靜脈前面的尾狀葉部分，位在肝後方、肝門與下腔靜脈之間', 'The ninth hepatovenous segment, the caudate part of the liver lying directly in front of the inferior vena cava between the porta hepatis and the vena cava'),
    血液供應: e('由門靜脈左、右支與肝動脈的小分支同時供應，靜脈血經短小的肝靜脈直接注入下腔靜脈', 'Supplied by small branches from both the left and right portal veins and hepatic arteries; its venous blood drains through short hepatic veins straight into the inferior vena cava'),
  },
  'calcaneal tendon': {
    位置: e('人體最粗大的肌腱，由腓腸肌與比目魚肌匯合而成，沿小腿後方下行，附著在跟骨後面的粗隆', 'The thickest tendon of the body, formed by the union of gastrocnemius and soleus, running down the back of the leg to the posterior surface of the calcaneus'),
    組成: e('約十五公分長，前方隔著脂肪墊與跟骨後囊（跟腱囊）相鄰；纖維呈螺旋狀扭轉，使力量集中在跟骨', 'About 15 cm long, separated from the bone by a retrocalcaneal bursa and fat pad; its fibres spiral so that force concentrates on the calcaneus'),
    神經支配: e('主要感覺來自腓腸神經的分支；所屬的小腿三頭肌由脛神經支配', 'Its sensation comes mainly from branches of the sural nerve; the triceps surae it belongs to is supplied by the tibial nerve'),
    血液供應: e('脛後動脈與腓動脈的分支；中段血流較少，是容易受傷與斷裂的部位', 'Branches of the posterior tibial and fibular arteries; the mid-portion has a poorer supply and is the usual site of injury and rupture'),
  },
  'tendon of levator palpebrae superioris': {
    位置: e('提上瞼肌的肌腱膜，從眼眶頂部向前延伸，附著在上眼瞼瞼板前面與皮膚', 'The aponeurosis of levator palpebrae superioris, extending forward from the roof of the orbit to the front of the upper tarsal plate and skin of the upper eyelid'),
    神經支配: e('動眼神經上支；與其相連的上瞼板肌（穆勒肌）受交感神經支配', 'Superior division of the oculomotor nerve; the attached superior tarsal (Müller) muscle receives sympathetic fibres'),
  },
  'lacrimal lake': {
    位置: e('內眥處上、下眼瞼緣之間的小凹，淚液在此聚集，中央可見淚阜', 'The small pool at the medial angle of the eye between the upper and lower lid margins where tears collect, with the lacrimal caruncle at its centre'),
    毗鄰: e('淚液由上、下淚點吸入淚小管，經淚囊與鼻淚管排到下鼻道', 'Tears drain through the upper and lower lacrimal puncta into the canaliculi, then the lacrimal sac and nasolacrimal duct to the inferior meatus of the nose'),
  },
  'corona ciliaris': {
    位置: e('睫狀體內表面的皺褶區，位在虹膜後方，約占睫狀體前三分之一，呈約七十條放射狀的睫狀突', 'The folded inner surface of the ciliary body behind the iris, the anterior third of the body, made up of about seventy radial ciliary processes'),
    組成: e('睫狀突分泌房水，並附著晶狀體懸韌帶（睫狀小帶）', 'The processes secrete aqueous humour and give attachment to the suspensory fibres of the lens (zonule)'),
    神經支配: e('副交感纖維經睫狀神經節與短睫狀神經支配睫狀肌，交感纖維來自頸上神經節', 'Parasympathetic fibres reach the ciliary muscle through the ciliary ganglion and short ciliary nerves; sympathetic fibres come from the superior cervical ganglion'),
  },
  'external ear': {
    位置: e('位在頭部兩側，包括耳廓與外耳道，收集聲波並導向鼓膜', 'On each side of the head, comprising the auricle and the external acoustic meatus, collecting sound and directing it to the tympanic membrane'),
    組成: e('耳廓以彈性軟骨為支架，覆以薄皮膚，下端的耳垂沒有軟骨；外耳道外三分之一為軟骨部，內三分之二為骨部', 'The auricle has an elastic-cartilage framework under thin skin, the lobule has none; the outer third of the meatus is cartilaginous and the inner two-thirds bony'),
    神經支配: e('大耳神經、耳顳神經、枕小神經與迷走神經耳支分區供應皮膚', 'Skin supplied by the great auricular, auriculotemporal and lesser occipital nerves and the auricular branch of the vagus'),
    血液供應: e('後耳動脈與顳淺動脈的耳前支', 'Posterior auricular artery and the anterior auricular branches of the superficial temporal artery'),
  },
  'eyebrow': {
    位置: e('位在眼眶上緣上方的一條毛髮帶，內側較寬，向外側逐漸變細', 'A band of hair above the supraorbital margin, broader medially and tapering laterally'),
    組成: e('底下有額肌、皺眉肌與眼輪匝肌的纖維，能使眉毛上提、內聚或下壓；功能是擋住汗水與光線', 'Fibres of frontalis, corrugator supercilii and orbicularis oculi lie beneath and raise, draw together or lower the brow; it keeps sweat and light out of the eye'),
    神經支配: e('皮膚由眶上神經與滑車上神經支配；肌肉由顏面神經支配', 'Skin supplied by the supraorbital and supratrochlear nerves; the muscles by the facial nerve'),
  },
  'hair of head': {
    位置: e('覆蓋頭皮的毛髮，毛囊位在真皮與皮下組織，毛根斜向埋入皮膚', 'The hair covering the scalp, with follicles in the dermis and subcutaneous tissue and the roots set obliquely in the skin'),
    組成: e('每根毛髮由毛幹與毛根組成，毛囊附有皮脂腺與立毛肌；毛髮的生長有生長期、退化期與休止期', 'Each hair has a shaft and a root and the follicle is attached to a sebaceous gland and arrector pili muscle; growth cycles through growth, regression and resting phases'),
  },
  'pubic hair': {
    位置: e('長在恥骨區（恥骨聯合上方的恥丘）與外生殖器周圍，上緣的形狀男女不同，女性呈橫線，男性常向肚臍延伸呈菱形', 'Grows over the pubic region (mons pubis above the pubic symphysis) and around the external genitalia; the upper border is roughly horizontal in women and often extends towards the umbilicus in men'),
    組成: e('在青春期受雄激素影響才長出，屬於性徵毛髮；毛囊連有頂漿腺與皮脂腺', 'Appears at puberty under androgen influence as a secondary sexual hair, its follicles associated with apocrine and sebaceous glands'),
    神經支配: e('皮膚由髂腹股溝神經與生殖股神經支配', 'Skin supplied by the ilioinguinal and genitofemoral nerves'),
  },
});
// ===== V01 end =====
