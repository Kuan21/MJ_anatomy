# 學習關卡「按解剖章節」：章節表（草案，待使用者確認）

> **2026-12-28 實作註記：** 頭、頸、骨盆與會陰的章節表已依這份草案實作（次序不變）；章名依使用者 2026-12-24 的指示改用網站現有的中文名稱（頭：顏面表情肌、顏面與頭部動脈、咀嚼肌、顳顎關節、三叉神經、腦神經、口腔與咽、鼻與鼻竇、眼眶、顱骨；頸：頸部三角、舌骨與頸前肌、頸部血管、喉與氣管、咽與咽後間隙、頸外側與頸深層肌）。頭、頸兩邊都會問的名稱各放進兩張表。以程式 `app/quiz/chapters.ts` 為準。

使用者 2026-12-21 要求學習關卡加「按解剖章節」排法：每個區域依解剖實習次序分章，結構範圍只用預設範圍。**腹部章節表是使用者給的次序，已實作（#757）。** 頭、頸、骨盆與會陰的章節表由我依下列資料草擬，**請使用者確認或修改後才實作**。

章數：頭 10 章、頸 6 章、骨盆與會陰 8 章，共 24 章。

草擬依據與限制（請留意）：
- 我手上沒有第二次跑考摘要原檔，所以這份草案**不是**依摘要段落，而是依「預設範圍的名單」（頭頸：`app/quiz/headneck-default.json` 的 287 個名稱；骨盆與會陰：`app/quiz/trunk-core.ts` 的預設範圍 72 個名稱）和現有分類，按一般解剖實習的由淺到深次序排列。若摘要的段落次序不同，請使用者指出，我照改。
- 每個預設結構恰好放在一章（已用腳本核對：沒有遺漏、沒有重複、沒有範圍外的名稱）。
- 腦、眼、耳各有自己的區域與預設範圍，**不在這份頭頸草案內**；若也要分章，請另外指示。
- 結構多於 12 個的章節，關卡會自動切成幾個部分（例如「顏面表情肌與頭皮・1/2」），每部分約 8 個結構。
- 表中是英文名（網站的結構名）；左右成對的結構算一個項目。

## 頭（Head）

次序由淺到深（2026-12-23 依解剖實習次序重排）：顏面表情肌 → 顏面血管與腮腺 → 咀嚼肌與顳下窩 → 顳顎關節 → 三叉神經 → 顏面神經與其他腦神經 → 口腔 → 鼻 → 眼眶 → 顱骨與顱底孔（骨性構造放最後，神經先學過再認孔）。

| 次序 | 章節 | English | 結構數 | 結構（英文名，依章節內次序） |
| --- | --- | --- | --- | --- |
| 1 | 顏面表情肌與頭皮 | Facial muscles and scalp | 17 | frontalis; occipitalis; aponeurosis of epicranius; procerus; corrugator supercilii; orbital part of orbicularis oculi; palpebral part of orbicularis oculi; orbicularis oris; buccinator; levator labii superioris; levator anguli oris; zygomaticus major; zygomaticus minor; risorius; depressor anguli oris; depressor labii inferioris; mentalis |
| 2 | 顏面血管與腮腺 | Facial vessels and parotid gland | 21 | facial artery; ascending palatine artery; angular artery; superior labial artery; inferior labial artery; lateral nasal artery; tonsillar branch of facial artery; submental artery; facial vein; angular vein; common facial vein; superficial temporal artery; superficial temporal vein; occipital artery; posterior auricular artery; posterior auricular vein; parotid gland; parotid duct; retromandibular vein; anterior branch of retromandibular vein; posterior branch of retromandibular vein |
| 3 | 咀嚼肌與顳下窩 | Muscles of mastication and infratemporal fossa | 14 | temporalis; superficial part of masseter; deep part of masseter; medial pterygoid; upper head of lateral pterygoid; lower head of lateral pterygoid; infratemporal fossa; maxillary artery; maxillary vein; deep temporal nerve; masseteric nerve; nerve to lateral pterygoid; nerve to medial pterygoid; pterygopalatine fossa |
| 4 | 顳顎關節與下頜骨 | Temporomandibular joint and mandible | 9 | articular capsule of temporomandibular joint; articular disc of temporomandibular joint; lateral temporomandibular ligament; condylar process of mandible; coronoid process of mandible; mandible; mandibular foramen; mental foramen; zygomatic bone |
| 5 | 三叉神經及其分支 | Trigeminal nerve and its branches | 29 | trigeminal nerve (v); ophthalmic nerve; frontal nerve; supra-orbital nerve; supratrochlear nerve; infratrochlear nerve; lacrimal nerve; nasociliary nerve; anterior ethmoidal nerve; posterior ethmoidal nerve; long ciliary nerve; maxillary nerve; meningeal branch of maxillary nerve; zygomatic nerve; zygomaticofacial nerve; zygomaticotemporal nerve; pterygopalatine nerve; greater palatine nerve; lesser palatine nerve; nasopalatine nerve; pharyngeal nerve; inferior alveolar nerve; mental nerve; buccal nerve; auriculotemporal nerve; lingual nerve; nerve to mylohyoid muscle; pterygopalatine ganglion; nerve of pterygoid canal |
| 6 | 顏面神經與其他腦神經 | Facial nerve and other cranial nerves | 17 | olfactory nerve (i); optic nerve (ii); oculomotor nerve (iii); superior branch of oculomotor nerve; inferior branch of oculomotor nerve; trochlear nerve (iv); abducens nerve (vi); facial nerve (vii); geniculate ganglion; greater petrosal nerve; deep petrosal nerve; lesser petrosal nerve; vestibulocochlear nerve (viii); glossopharyngeal nerve (ix); vagus nerve (x); accessory nerve (xi); hypoglossal nerve (xii) |
| 7 | 口腔與舌 | Oral cavity and tongue | 17 | hard palate; uvular muscle; levator veli palatini; tensor veli palatini; palatoglossus; genioglossus; hyoglossus; styloglossus; lingual tonsil; palatine tonsil; sublingual gland; submandibular gland; submandibular duct; lingual artery; deep lingual artery; dorsal lingual artery; sublingual artery |
| 8 | 鼻腔與鼻竇 | Nasal cavity and paranasal sinuses | 16 | inferior nasal concha; middle nasal concha; superior nasal concha; inferior nasal meatus; middle nasal meatus; superior nasal meatus; choana; septal nasal cartilage; nasal mucosa; semilunar hiatus; frontal sinus; maxillary sinus; anterior ethmoidal sinus; middle ethmoidal sinus; posterior ethmoidal sinus; sphenoid sinus |
| 9 | 眼眶與眼外肌 | Orbit and extraocular muscles | 13 | orbit; levator palpebrae superioris; superior rectus; inferior rectus; medial rectus; lateral rectus; superior oblique; inferior oblique; common tendinous ring; lacrimal gland; ciliary ganglion; short ciliary nerve; ophthalmic artery |
| 10 | 顱骨與顱底孔 | Skull and skull base | 32 | anterior cranial fossa; middle cranial fossa; clivus; sella turcica; hypophysial fossa; foramen magnum; foramen ovale; foramen rotundum; foramen spinosum; foramen lacerum; jugular foramen; carotid canal; hypoglossal canal; internal acoustic meatus; external acoustic meatus; stylomastoid foramen; petrotympanic fissure; styloid process of temporal bone; cribriform plate; optic canal; superior orbital fissure; inferior orbital fissure; supraorbital foramen; infraorbital foramen; anterior ethmoidal foramen; posterior ethmoidal foramen; sphenopalatine foramen; greater palatine foramen; lesser palatine foramen; incisive foramen; pterygoid canal; piriform aperture |

## 頸（Neck）

次序由淺到深（2026-12-23 複核，維持原次序）：頸淺層與頸三角 → 舌骨肌群 → 頸部血管 → 喉 → 咽 → 椎前與深頸。

| 次序 | 章節 | English | 結構數 | 結構（英文名，依章節內次序） |
| --- | --- | --- | --- | --- |
| 1 | 頸淺層與頸三角 | Superficial neck and triangles | 12 | platysma; sternocleidomastoid; clavicular head of sternocleidomastoid; sternal head of sternocleidomastoid; external jugular vein; anterior jugular vein; posterior triangle of the neck; carotid triangle; submandibular triangle; great auricular nerve; lesser occipital nerve; spinal root of accessory nerve |
| 2 | 舌骨與舌骨上下肌群 | Hyoid bone and the hyoid muscles | 18 | hyoid bone; body of hyoid bone; greater horn of hyoid bone; lesser horn of hyoid bone; digastric; anterior belly of digastric; posterior belly of digastric; mylohyoid; geniohyoid; stylohyoid; stylohyoid ligament; omohyoid; superior belly of omohyoid; inferior belly of omohyoid; sternohyoid; sternothyroid; thyrohyoid; suprahyoid artery |
| 3 | 頸部血管與交感神經 | Vessels and sympathetic trunk of the neck | 15 | common carotid artery; internal carotid artery; external carotid artery; superior thyroid artery; ascending pharyngeal artery; internal jugular vein; vertebral artery; anterior spinal artery; inferior thyroid artery; ascending cervical artery; deep cervical artery; sympathetic trunk; superior cervical ganglion; middle cervical ganglion; inferior cervical ganglion |
| 4 | 喉與氣管 | Larynx and trachea | 31 | thyroid cartilage; thyroid notch; thyroid prominence; superior horn of thyroid cartilage; oblique line of thyroid cartilage; cricoid cartilage; arytenoid cartilage; corniculate cartilage; cuneiform cartilage; epiglottis; thyrohyoid membrane; conus elasticus; vocal fold; vestibular fold; vocal ligament; vocalis; thyro-arytenoid; posterior crico-arytenoid; lateral crico-arytenoid; transverse arytenoid; oblique arytenoid; straight part of cricothyroid; oblique part of cricothyroid; cricothyroid artery; superior laryngeal artery; superior laryngeal nerve; external branch of superior laryngeal nerve; internal branch of superior laryngeal nerve; inferior laryngeal nerve; recurrent laryngeal nerve; trachea |
| 5 | 咽 | Pharynx | 9 | superior pharyngeal constrictor; middle pharyngeal constrictor; inferior pharyngeal constrictor; stylopharyngeus; salpingopharyngeus; palatopharyngeus; pharyngeal tonsil; tubal tonsil; retropharyngeal space |
| 6 | 椎前與深頸 | Prevertebral and deep neck | 17 | scalenus anterior; scalenus medius; scalenus posterior; longus capitis; rectus capitis anterior; rectus capitis lateralis; superior oblique part of longus colli; vertical intermediate part of longus colli; inferior oblique part of longus colli; prevertebral fascia; superior trunk of brachial plexus; middle trunk of brachial plexus; inferior trunk of brachial plexus; axis; dens; dens of axis; manubrium |

## 骨盆與會陰（Pelvis and perineum）

次序由淺到深（2026-12-23 依解剖實習次序重排）：會陰（最表層）→ 男性生殖器 → 女性生殖器 → 泌尿道 → 直腸與肛管 → 骨盆壁與骨盆底肌 → 骨盆血管 → 骨盆神經。

| 次序 | 章節 | English | 結構數 | 結構（英文名，依章節內次序） |
| --- | --- | --- | --- | --- |
| 1 | 會陰 | Perineum | 9 | glans of clitoris; bulb of vestibule; greater vestibular gland; opening of greater vestibular gland; ischiocavernosus; bulbospongiosus; superficial transverse perineal muscle; deep transverse perineal muscle; internal pudendal artery |
| 2 | 男性生殖器 | Male genital organs | 14 | prostate; seminal vesicle; deferent duct; ejaculatory ducts; testis; epididymis; glans penis; bulb of penis; crus of penis; corpus cavernosum of penis; corpus spongiosum of penis; dorsal artery of penis; deep dorsal vein of penis; superficial dorsal vein of penis |
| 3 | 女性生殖器 | Female genital organs | 13 | vagina; anterior vaginal fornix; posterior vaginal fornix; uterus; uterine tube; ovary; ovarian ligament; round ligament of uterus; suspensory ligament of ovary; broad ligament of uterus; uterine artery; ovarian artery; iliolumbar artery |
| 4 | 泌尿道 | Urinary tract | 10 | ureter; urinary bladder; urethra; prostatic urethra; membranous urethra; spongy urethra; external urethral orifice; opening of paraurethral duct; superior vesical artery; inferior vesical artery |
| 5 | 直腸與肛管 | Rectum and anal canal | 5 | rectum; anal canal; external anal sphincter; middle rectal artery; inferior rectal artery |
| 6 | 骨盆壁與骨盆底肌 | Pelvic wall and floor | 8 | obturator internus; piriformis; coccygeus; levator ani; tendinous arch of levator ani; obturator canal; sacrospinous ligament; sacrotuberous ligament |
| 7 | 骨盆血管 | Pelvic vessels | 1 | internal iliac artery |
| 8 | 骨盆神經 | Pelvic nerves | 12 | sacral plexus; lumbosacral trunk; sciatic nerve; hypogastric nerve; inferior hypogastric plexus; superior hypogastric plexus; obturator nerve; pudendal nerve; nerve to obturator internus; pelvic splanchnic nerves; sacral splanchnic nerves; sacral sympathetic trunk |

## 待使用者決定

1. 章節次序與名稱是否照上表；有想合併、拆開或改名的章節請指出。
2. 頭與頸是否各自一張地圖（如上表），還是合成「頭頸」一張地圖。
3. 神經（三叉神經、顏面神經與其他腦神經）放在頭的後段，是否改成各章節內帶出各自的神經。
4. 少數結構歸屬可以調整，例如：腮腺放在「顏面血管與腮腺」、扁桃體放在口腔或咽、甲狀腺相關血管放在頸部血管、臂叢三條幹放在椎前與深頸。
