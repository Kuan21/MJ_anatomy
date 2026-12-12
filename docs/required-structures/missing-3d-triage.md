# 必考清單缺 3D 模型：甲乙丙分類表（內部文件，不上網站）

2026-12-12。只放結構名稱、分類、工作量與負責工作階段。純文件，不含任何模型或程式變更。

## 資料來源與數字差異

- 以 `origin/main`（#622 之後）執行 `node scripts/check-required-abdomen.mjs --explain` 與 `node scripts/check-required-pelvis.mjs --explain` 取得「缺（MISSING）」，不含只有資訊卡的項目。輸出與已提交的 `known-gaps-abdomen.json`（51 項）、`known-gaps-pelvis-perineum.json`（35 項）一致。
- 腹部：比對程式算出缺 **51**、只有資訊卡 42。12/10 回歸報告寫「缺 22、只有資訊卡 71」是另一種統計（把已有網格的部分成員與資訊卡項目分開計），兩者不能直接相減；本表以比對程式的 51 項為準，其中尚未合併的 PR 已處理的項目標「PR 待審」，**仍算缺，不算已完成**。
- 骨盆與會陰：12/10 的「3D 缺 28」來自 169 項的 3D 清單，該清單不在 repo 內，本機無法重算；repo 內可重算的是依第二次跑考摘要補的 38 項清單（缺 35），本表即以這 35 項為準。
- `pelvis-perineum.json` 的 3 項（已有）不列入。

## 分級判準

- **甲**：跑考常考，或單看資訊卡無法辨認位置的結構。韌帶、筋膜、孔裂若只看卡片無法知道位置，歸甲。
- **乙**：有相鄰結構可以示意（沿相鄰血管、肌肉或器官表面標示或著色）；骨性標誌在骨表面著色，細節較多者歸乙。無法判斷時歸乙。
- **丙**：可延後（細小血管、淋巴結、細小骨性標誌、小開口）。
- **工作量**：小＝單一結構、一個 PR 內可與同組一起完成；中＝薄層、網狀叢或多片需要貼合；大＝有機形狀（腺體、器官），依規則自建兩輪仍不像就停下報告。本表 86 項沒有屬於「大」的項目，也沒有腺體或器官形狀；相關的有機形狀（大小陰唇、旁尿道腺本體）不在這份缺項內，維持「兩輪仍不像就停」。
- 負責者依範圍：腹部器官與腹膜→腹部內臟；生殖與骨盆器官、會陰→生殖＋內臟；示意血管神經與骨性標誌→示意模型；血管連續性→血管平順；頭頸→頭頸模型。腹部內臟的 E、F、H 為該工作階段內部的分組代號。

## 摘要


| 區域 | 甲 | 乙 | 丙 | 合計 |
|---|---|---|---|---|
| 腹部 | 18 | 28 | 5 | 51 |
| 骨盆與會陰 | 0 | 19 | 16 | 35 |
| 合計 | 18 | 47 | 21 | 86 |

其中 27 項已有尚未合併的 PR（#611、#612、#614、#617、#623、#591），仍算缺。

## 缺 3D 模型清單

| 區域 | 級 | 編號 | 英文 | 中文 | 工作量 | 負責工作階段 | 備註 |
|---|---|---|---|---|---|---|---|
| 腹部 | 甲 | RS-A-0236 | Right crus of diaphragm | 橫膈右腳 | 中 | 腹部內臟（#611） | PR 待審；橫膈後部肌束，位置單看卡片難辨認 |
| 腹部 | 甲 | RS-A-0237 | Left crus of diaphragm | 橫膈左腳 | 中 | 腹部內臟（#611） | PR 待審 |
| 腹部 | 甲 | RS-A-0238 | Central tendon of diaphragm | 橫膈中央肌腱 | 中 | 腹部內臟（#611） | PR 待審；有厚度的腱膜片 |
| 腹部 | 甲 | RS-A-0249 | Median arcuate ligament | 正中弓狀韌帶 | 小 | 腹部內臟（#611） | PR 待審；帶狀韌帶 |
| 腹部 | 甲 | RS-A-0250 | Medial arcuate ligament | 內側弓狀韌帶 | 小 | 腹部內臟（#611） | PR 待審；帶狀韌帶 |
| 腹部 | 甲 | RS-A-0251 | Lateral arcuate ligament | 外側弓狀韌帶 | 小 | 腹部內臟（#611） | PR 待審；帶狀韌帶 |
| 腹部 | 甲 | RS-A-0253 | Esophageal hiatus | 食道裂孔 | 小 | 腹部內臟（#611） | PR 待審；孔裂，高亮邊界與通過的內容物 |
| 腹部 | 甲 | RS-A-0254 | Vena caval hiatus | 腔靜脈裂孔 | 小 | 腹部內臟（#611） | PR 待審；孔裂 |
| 腹部 | 甲 | RS-A-0263 | Superficial fascia of abdomen | 淺筋膜 | 中 | 腹部內臟 E | 腹壁分層，薄層需有厚度；與 Camper／Scarpa 一起做 |
| 腹部 | 甲 | RS-A-0264 | Camper's fascia | 淺層脂肪層（Camper 氏筋膜） | 中 | 腹部內臟 E | 同上，脂肪層 |
| 腹部 | 甲 | RS-A-0265 | Scarpa's fascia | 深層膜性層（Scarpa 氏筋膜） | 中 | 腹部內臟 E | 同上，膜性層；向下延續到會陰筋膜 |
| 腹部 | 甲 | RS-A-0266 | Deep fascia of abdomen | 深筋膜 | 中 | 腹部內臟 E | 包覆肌肉的深層筋膜 |
| 腹部 | 甲 | RS-A-0269 | Renal fascia | 腎筋膜 | 中 | 腹部內臟（#617） | PR 待審（示意） |
| 腹部 | 甲 | RS-A-0323 | Colles' fascia (superficial perineal fascia) | 淺會陰筋膜（科利斯氏筋膜） | 中 | 腹部內臟 E | 淺會陰筋膜，與 Scarpa 筋膜相續；需同時看前腹壁與會陰 |
| 腹部 | 甲 | RS-A-0346 | Cervical constriction of esophagus | 食道頸部狹窄 | 小 | 腹部內臟（#612） | PR 待審；食道管徑變窄處的標示 |
| 腹部 | 甲 | RS-A-0347 | Thoracic (broncho-aortic) constriction of esophagus | 食道胸部狹窄（支氣管主動脈狹窄） | 小 | 腹部內臟（#612） | PR 待審 |
| 腹部 | 甲 | RS-A-0348 | Diaphragmatic (esophagogastric) constriction of esophagus | 食道橫膈狹窄 | 小 | 腹部內臟（#612） | PR 待審 |
| 腹部 | 甲 | RS-A-0447 | Ureterovesical junction (entrance to bladder) | 輸尿管膀胱連接部 | 小 | 腹部內臟（#617） | PR 待審（示意）；輸尿管三個狹窄處之一，標示於膀胱壁 |
| 腹部 | 乙 | RS-A-0072 | Esophageal branch of left gastric artery | 左胃動脈食道支 | 小 | 腹部內臟 F | 9 條細血管分支之一；食道旁鄰接左胃動脈，可由相鄰血管示意 |
| 腹部 | 乙 | RS-A-0111 | Ovarian artery | 卵巢動脈 | 小 | 生殖＋內臟（#623） | PR 待審（左右各一，示意血管） |
| 腹部 | 乙 | RS-A-0114 | Median sacral artery | 正中薦動脈 | 小 | 腹部內臟 F | 9 條細血管分支之一；自主動脈分叉處向下 |
| 腹部 | 乙 | RS-A-0128 | Inferior vesical artery | 下膀胱動脈 | 小 | 腹部內臟 F | 9 條細血管分支之一；髂內動脈前幹分支 |
| 腹部 | 乙 | RS-A-0138 | Ovarian vein | 卵巢靜脈 | 小 | 生殖＋內臟（#623） | PR 待審（左右各一，示意血管） |
| 腹部 | 乙 | RS-A-0159 | Esophageal vein | 食道靜脈 | 小 | 腹部內臟 F | 9 條細血管分支之一 |
| 腹部 | 乙 | RS-A-0196 | Ganglion impar | 奇神經節 | 小 | 示意模型 ⑤ | 交感幹末端的單一神經節，沿尾骨前方；示意 |
| 腹部 | 乙 | RS-A-0203 | Aortic plexus | 主動脈叢 | 中 | 示意模型 ⑤ | 網狀叢，沿腹主動脈前面；示意 |
| 腹部 | 乙 | RS-A-0207 | Renal plexus | 腎神經叢 | 中 | 示意模型 ⑤ | 網狀叢，沿腎動脈；示意 |
| 腹部 | 乙 | RS-A-0231 | Psoas minor | 腰小肌 | 小 | 腹部內臟 E | 腰大肌前方的細長肌，可由相鄰腰大肌示意；並非人人具有 |
| 腹部 | 乙 | RS-A-0240 | Semilunar line (linea semilunaris) | 半月線 | 小 | 腹部內臟 E | 腹直肌外緣的體表線，在腹壁肌表面標示 |
| 腹部 | 乙 | RS-A-0241 | Tendinous intersections | 腱劃 | 小 | 腹部內臟 E | 腹直肌表面橫向標示 |
| 腹部 | 乙 | RS-A-0274 | Perirenal fat | 腎圍脂肪層 | 中 | 腹部內臟（#617） | PR 待審（示意） |
| 腹部 | 乙 | RS-A-0275 | Pararenal fat | 腎旁脂肪層 | 中 | 腹部內臟（#617） | PR 待審（示意） |
| 腹部 | 乙 | RS-A-0324 | Fascia lata | 闊筋膜 | 中 | 腹部內臟 E | 大腿深筋膜，可由大腿肌肉表面示意 |
| 腹部 | 乙 | RS-A-0332 | Thoraco-abdominal nerves | 胸腹神經 | 小 | 示意模型 ⑤ | 下位肋間神經前支延續，在腹壁肌之間；示意 |
| 腹部 | 乙 | RS-A-0350 | Cricopharyngeus (upper esophageal sphincter) | 環咽肌（上食道括約肌） | 小 | 腹部內臟（#612） | PR 待審；咽下縮肌下部肌束 |
| 腹部 | 乙 | RS-A-0351 | Lower esophageal sphincter | 下食道括約肌 | 小 | 腹部內臟（#612） | PR 待審；食道下端環肌，在食道表面標示 |
| 腹部 | 乙 | RS-A-0362 | Esophagogastric junction (Z-line) | 食道胃交界（Z 線） | 小 | 腹部內臟（#612） | PR 待審；交界線標示 |
| 腹部 | 乙 | RS-A-0363 | Phrenico-esophageal ligament | 橫膈食道韌帶 | 小 | 腹部內臟（#612） | PR 待審；橫膈上的結締組織帶 |
| 腹部 | 乙 | RS-A-0368 | Splenocolic ligament | 脾結腸韌帶 | 小 | 腹部內臟（#614） | PR 待審；腹膜皺襞 |
| 腹部 | 乙 | RS-A-0381 | Paraduodenal fossa | 十二指腸旁窩 | 小 | 腹部內臟（#614） | PR 待審；腹膜隱窩，高亮邊界結構 |
| 腹部 | 乙 | RS-A-0443 | Sternal part of diaphragm | 橫膈胸骨部 | 小 | 腹部內臟（#611） | PR 待審；在橫膈表面分區著色 |
| 腹部 | 乙 | RS-A-0444 | Costal part of diaphragm | 橫膈肋骨部 | 小 | 腹部內臟（#611） | PR 待審；同上 |
| 腹部 | 乙 | RS-A-0445 | Lumbar part of diaphragm | 橫膈腰部 | 小 | 腹部內臟（#611） | PR 待審；同上 |
| 腹部 | 乙 | RS-A-0451 | Iliolumbar artery | 髂腰動脈 | 小 | 腹部內臟 F | 9 條細血管分支之一；髂內動脈後幹分支 |
| 腹部 | 乙 | RS-A-0452 | Lumbar azygos vein | 腰奇靜脈 | 小 | 腹部內臟 F | 9 條細血管分支之一 |
| 腹部 | 乙 | RS-A-0459 | White ramus communicans | 白交通支 | 小 | 示意模型 ⑤ | 胸腰段脊神經與交感幹之間的短連接；示意 |
| 腹部 | 丙 | RS-A-0164 | Superficial circumflex iliac vein | 淺旋髂靜脈 | 小 | 腹部內臟 F | 9 條細血管分支之一；淺層小靜脈，可延後 |
| 腹部 | 丙 | RS-A-0165 | Deep circumflex iliac vein | 深旋髂靜脈 | 小 | 腹部內臟 F | 9 條細血管分支之一，可延後 |
| 腹部 | 丙 | RS-A-0330 | Axillary nodes | 腋淋巴結 | 小 | 腹部內臟 H | 目前連資訊卡也沒有；淋巴結只做卡片即可 |
| 腹部 | 丙 | RS-A-0331 | Parasternal nodes | 胸骨旁淋巴結 | 小 | 腹部內臟 H | 同上 |
| 腹部 | 丙 | RS-A-0369 | Esophageal branch of left inferior phrenic artery | 左下膈動脈食道支 | 小 | 腹部內臟 F | 9 條細血管分支之一，可延後 |
| 骨盆與會陰 | 乙 | RS-P-0001 | Sacral splanchnic nerves | 薦內臟神經 | 小 | 示意模型 | 下腹下叢前的細神經，示意 |
| 骨盆與會陰 | 乙 | RS-P-0004 | Dorsal nerve of clitoris | 陰蒂背神經 | 小 | 生殖＋內臟（陰蒂相關） | 沿陰蒂背側；與 #591 同組 |
| 骨盆與會陰 | 乙 | RS-P-0005 | Patent part of umbilical artery | 臍動脈開放部 | 小 | 示意模型 | 臍內側韌帶的開放近端段，由髂內動脈前幹發出 |
| 骨盆與會陰 | 乙 | RS-P-0007 | Deep artery of clitoris | 陰蒂深動脈 | 小 | 生殖＋內臟（#591） | PR 待審；陰蒂相關 |
| 骨盆與會陰 | 乙 | RS-P-0010 | Opening of greater vestibular gland | 大前庭腺開口 | 小 | 生殖＋內臟 | 開口標示，接前庭大腺導管 |
| 骨盆與會陰 | 乙 | RS-P-0011 | Arcuate line of ilium | 髂骨弓狀線 | 小 | 示意模型 ④ | 骨表面著色，不做浮空模型 |
| 骨盆與會陰 | 乙 | RS-P-0012 | Anterior inferior iliac spine | 髂前下棘 | 小 | 示意模型 ④ | 骨表面著色，不做浮空模型 |
| 骨盆與會陰 | 乙 | RS-P-0013 | Posterior superior iliac spine | 髂後上棘 | 小 | 示意模型 ④ | 骨表面著色，不做浮空模型 |
| 骨盆與會陰 | 乙 | RS-P-0015 | Auricular surface of ilium | 髂骨耳狀面 | 小 | 示意模型 ④ | 骨表面著色，不做浮空模型 |
| 骨盆與會陰 | 乙 | RS-P-0020 | Symphyseal surface of pubis | 恥骨聯合面 | 小 | 示意模型 ④ | 骨表面著色，不做浮空模型 |
| 骨盆與會陰 | 乙 | RS-P-0022 | Obturator groove | 閉孔溝 | 小 | 示意模型 ④ | 骨表面著色，不做浮空模型 |
| 骨盆與會陰 | 乙 | RS-P-0024 | Acetabular fossa | 髖臼窩 | 小 | 示意模型 ④ | 骨表面著色，不做浮空模型 |
| 骨盆與會陰 | 乙 | RS-P-0025 | Acetabular margin | 髖臼緣 | 小 | 示意模型 ④ | 骨表面著色，不做浮空模型 |
| 骨盆與會陰 | 乙 | RS-P-0026 | Acetabular notch | 髖臼切跡 | 小 | 示意模型 ④ | 骨表面著色，不做浮空模型 |
| 骨盆與會陰 | 乙 | RS-P-0027 | Lunate surface of acetabulum | 髖臼月狀面 | 小 | 示意模型 ④ | 骨表面著色，不做浮空模型 |
| 骨盆與會陰 | 乙 | RS-P-0028 | Auricular surface of sacrum | 薦骨耳狀面 | 小 | 示意模型 ④ | 骨表面著色，不做浮空模型 |
| 骨盆與會陰 | 乙 | RS-P-0030 | Sacral canal | 薦管 | 小 | 示意模型 ④ | 骨表面著色，不做浮空模型 |
| 骨盆與會陰 | 乙 | RS-P-0034 | Sacral cornu | 薦角 | 小 | 示意模型 ④ | 骨表面著色，不做浮空模型 |
| 骨盆與會陰 | 乙 | RS-P-0038 | Base of sacrum | 薦骨底 | 小 | 示意模型 ④ | 骨表面著色，不做浮空模型 |
| 骨盆與會陰 | 丙 | RS-P-0003 | Posterior labial nerve | 後陰唇神經 | 小 | 生殖＋內臟 | 陰部神經分支，女性外陰示意 |
| 骨盆與會陰 | 丙 | RS-P-0006 | Posterior labial artery | 後陰唇動脈 | 小 | 生殖＋內臟 | 陰部內動脈分支，女性外陰示意 |
| 骨盆與會陰 | 丙 | RS-P-0009 | Opening of paraurethral ducts | 旁尿道腺開口 | 小 | 生殖＋內臟 | 開口標示（區域標示，不另做網格）；有機小腺體相關，延後 |
| 骨盆與會陰 | 丙 | RS-P-0014 | Posterior inferior iliac spine | 髂後下棘 | 小 | 示意模型 ④ | 骨表面著色；細小標誌，可延後 |
| 骨盆與會陰 | 丙 | RS-P-0016 | Iliac tuberosity | 髂粗隆 | 小 | 示意模型 ④ | 骨表面著色；細小標誌，可延後 |
| 骨盆與會陰 | 丙 | RS-P-0017 | Anterior gluteal line | 臀前線 | 小 | 示意模型 ④ | 骨表面著色；細小標誌，可延後 |
| 骨盆與會陰 | 丙 | RS-P-0018 | Posterior gluteal line | 臀後線 | 小 | 示意模型 ④ | 骨表面著色；細小標誌，可延後 |
| 骨盆與會陰 | 丙 | RS-P-0019 | Inferior gluteal line | 臀下線 | 小 | 示意模型 ④ | 骨表面著色；細小標誌，可延後 |
| 骨盆與會陰 | 丙 | RS-P-0021 | Obturator crest | 閉孔嵴 | 小 | 示意模型 ④ | 骨表面著色；細小標誌，可延後 |
| 骨盆與會陰 | 丙 | RS-P-0029 | Sacral tuberosity | 薦骨粗隆 | 小 | 示意模型 ④ | 骨表面著色；細小標誌，可延後 |
| 骨盆與會陰 | 丙 | RS-P-0031 | Median sacral crest | 薦正中嵴 | 小 | 示意模型 ④ | 骨表面著色；細小標誌，可延後 |
| 骨盆與會陰 | 丙 | RS-P-0032 | Intermediate sacral crest | 薦中間嵴 | 小 | 示意模型 ④ | 骨表面著色；細小標誌，可延後 |
| 骨盆與會陰 | 丙 | RS-P-0033 | Lateral sacral crest | 薦外側嵴 | 小 | 示意模型 ④ | 骨表面著色；細小標誌，可延後 |
| 骨盆與會陰 | 丙 | RS-P-0035 | Transverse ridges of sacrum | 薦骨橫線 | 小 | 示意模型 ④ | 骨表面著色；細小標誌，可延後 |
| 骨盆與會陰 | 丙 | RS-P-0036 | Superior articular process of sacrum | 薦骨上關節突 | 小 | 示意模型 ④ | 骨表面著色；細小標誌，可延後 |
| 骨盆與會陰 | 丙 | RS-P-0037 | Apex of sacrum | 薦骨尖 | 小 | 示意模型 ④ | 骨表面著色；細小標誌，可延後 |

## 甲級依負責工作階段分組

- **腹部內臟**（18）：Right crus of diaphragm（橫膈右腳）；Left crus of diaphragm（橫膈左腳）；Central tendon of diaphragm（橫膈中央肌腱）；Median arcuate ligament（正中弓狀韌帶）；Medial arcuate ligament（內側弓狀韌帶）；Lateral arcuate ligament（外側弓狀韌帶）；Esophageal hiatus（食道裂孔）；Vena caval hiatus（腔靜脈裂孔）；Superficial fascia of abdomen（淺筋膜）；Camper's fascia（淺層脂肪層（Camper 氏筋膜））；Scarpa's fascia（深層膜性層（Scarpa 氏筋膜））；Deep fascia of abdomen（深筋膜）；Renal fascia（腎筋膜）；Colles' fascia (superficial perineal fascia)（淺會陰筋膜（科利斯氏筋膜））；Cervical constriction of esophagus（食道頸部狹窄）；Thoracic (broncho-aortic) constriction of esophagus（食道胸部狹窄（支氣管主動脈狹窄））；Diaphragmatic (esophagogastric) constriction of esophagus（食道橫膈狹窄）；Ureterovesical junction (entrance to bladder)（輸尿管膀胱連接部）

## 只有資訊卡、沒有模型的項目（腹部 42 項，不列入上表）

- 腹膜與其皺襞、囊、隱窩、間隙（腹膜、臟層腹膜、腹膜腔、大囊、小囊、膈下隱窩、肝腎隱窩、結腸旁溝、腹膜後腔、腹膜前腔、胃脾／脾腎／橫膈結腸／橫膈脾韌帶）：腹部內臟。
- 淋巴結群（腹腔、上腸繫膜、下腸繫膜、主動脈前、主動脈旁、左右側主動脈、腰、側腰、總髂、外髂、內髂、淺腹股溝）：腹部內臟 H。
- 腹壁（腹內斜肌腱膜、腹橫肌腱膜、腹直肌鞘前壁與後壁、腹膜外筋膜、肉膜）：腹部內臟 E。
- 腎與肝膽相關（肝門三體、腎髓質、腎門、上胰十二指腸動脈、上腎上腺動脈、胃管、肝胰壺腹括約肌、肝段、膽囊三角）與腰內臟神經：腹部內臟（腰內臟神經為示意模型）。
