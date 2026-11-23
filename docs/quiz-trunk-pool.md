# Quiz 腹部、骨盆與會陰：題庫範圍與排除清單

此檔由 `node scripts/report-quiz-trunk.mjs` 產生，請勿手改（排除與分組由 `scripts/prepare-quiz.mjs` 依 `app/quiz/trunk.ts` 的規則決定；說明見 `docs/quiz-trunk.md`）。來源是主站在該區已有的構造（圖譜、補充構造與神經疊層）；肝、膽道、胰、腎的內部構造由各器官的詳細模式 Quiz 出題。

## 腹部（Abdomen）

可出題：210 個構造（左右分開計），去掉左右後 144 個名稱。不出題：75 項（逐項列在下方）。

### 各區段 × 類別（格內為「構造數 / 去掉左右後的名稱數」）

| 區段 | 骨 | 肌肉 | 神經 | 動脈 | 靜脈 | 韌帶與筋膜 | 特殊空間與孔 | 器官結構 | 合計 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 腹壁與腹股溝 | — | 10 / 5 | — | 8 / 4 | 8 / 4 | 4 / 3 | — | — | 30 / 16 |
| 胃腸與腹膜 | — | — | — | — | — | 3 / 3 | — | 12 / 12 | 15 / 15 |
| 肝、膽、胰、脾 | — | — | — | — | — | — | — | 8 / 7 | 8 / 7 |
| 腎、腎上腺與後腹壁 | — | 7 / 4 | — | — | — | — | 1 / 1 | 6 / 3 | 14 / 8 |
| 腹部血管 | — | — | — | 50 / 39 | 36 / 25 | — | — | — | 86 / 64 |
| 腹部神經與神經叢 | — | — | 30 / 15 | — | — | — | — | — | 30 / 15 |
| 腰椎、肋骨與骨盆骨 | 27 / 19 | — | — | — | — | — | — | — | 27 / 19 |
| 全部 | 27 / 19 | 17 / 9 | 30 / 15 | 58 / 43 | 44 / 29 | 7 / 6 | 1 / 1 | 26 / 22 | 210 / 144 |

### 各區段的構造

**腹壁與腹股溝（16）**：External oblique（腹外斜肌）；Inferior epigastric artery（下腹壁動脈）；Inferior epigastric vein（下腹壁靜脈）；Inguinal ligament（腹股溝韌帶）；Internal oblique（腹內斜肌）；Linea alba（白線）；Pyramidalis（錐狀肌）；Rectus abdominis（腹直肌）；Rectus sheath（腹直肌鞘）；Subcostal artery（肋下動脈）；Subcostal vein（肋下靜脈）；Superficial epigastric artery（淺腹壁動脈）；Superficial epigastric vein（淺腹壁靜脈）；Superior epigastric artery（上腹壁動脈）；Superior epigastric vein（上腹壁靜脈）；Transversus abdominis（腹橫肌）

**胃腸與腹膜（15）**：Appendix（闌尾）；Ascending colon（升結腸）；Descending colon（降結腸）；Duodenum（十二指腸）；Ileocecal junction（迴盲部）；Ileum（迴腸）；Jejunum（空腸）；Mesentery of small intestine（小腸繫膜）；Mesoappendix（闌尾繫膜）；Stomach（胃）；Taenia libera（游離結腸帶）；Taenia mesocolica（結腸繫膜帶）；Taenia omentalis（網膜帶）；Transverse colon（橫結腸）；Transverse mesocolon（橫結腸繫膜）

**肝、膽、胰、脾（7）**：Common hepatic duct（總肝管）；Cystic duct（膽囊管）；Gallbladder（膽囊）；Hepatic duct（肝管）；Pancreas（胰臟）；Pancreatic duct（胰管）；Spleen（脾臟）

**腎、腎上腺與後腹壁（8）**：Adrenal gland（腎上腺）；Aortic hiatus（主動脈裂孔）；Diaphragm（橫膈）；Iliacus（髂肌）；Kidney（腎臟）；Psoas major（腰大肌）；Quadratus lumborum（腰方肌）；Ureter（輸尿管）

**腹部血管（64）**：Abdominal aorta（腹主動脈）；Anterior cecal artery（盲腸前動脈）；Anterior inferior pancreaticoduodenal artery（前下胰十二指腸動脈）；Anterior superior pancreaticoduodenal artery（前上胰十二指腸動脈）；Appendicular artery（闌尾動脈）；Ascending branch of colic artery（結腸動脈升支）；Ascending lumbar vein（升腰靜脈）；Caudal pancreatic artery（胰尾動脈）；Celiac artery（腹腔動脈幹）；Colic artery（結腸動脈）；Colic vein（結腸靜脈）；Common hepatic artery（總肝動脈）；Common iliac artery（總髂動脈）；Common iliac vein（總髂靜脈）；Descending branch of colic artery（結腸動脈降支）；Dorsal pancreatic artery（背胰動脈）；Gastric artery（胃動脈）；Gastric vein（胃靜脈）；Gastro-epiploic artery（胃網膜動脈）；Gastroduodenal artery（胃十二指腸動脈）；Gastroepiploic vein（胃網膜靜脈）；Great pancreatic artery（大胰動脈）；Hepatic artery（肝動脈）；Hepatic artery proper（肝固有動脈）；Hepatic portal vein（肝門靜脈）；Hepatic vein（肝靜脈）；Ileal artery（迴腸動脈）；Ileal vein（迴腸靜脈）；Ileocolic artery（迴結腸動脈）；Ileocolic vein（迴結腸靜脈）；Iliolumbar vein（髂腰靜脈）；Inferior mesenteric artery（下腸繫膜動脈）；Inferior mesenteric vein（下腸繫膜靜脈）；Inferior pancreatic artery（胰下動脈）；Inferior pancreaticoduodenal artery（下胰十二指腸動脈）；Inferior phrenic artery（下膈動脈）；Inferior phrenic vein（下膈靜脈）；Inferior suprarenal artery（下腎上腺動脈）；Inferior vena cava（下腔靜脈）；Lumbar artery（腰動脈）；Lumbar vein（腰靜脈）；Marginal artery of colon（結腸邊緣動脈）；Median sacral vein（正中薦靜脈）；Middle colic artery（中結腸動脈）；Middle colic vein（中結腸靜脈）；Middle hepatic vein（中肝靜脈）；Middle suprarenal artery（中腎上腺動脈）；Pancreaticoduodenal vein（胰十二指腸靜脈）；Portal vein（門靜脈）；Posterior cecal artery（盲腸後動脈）；Posterior inferior pancreaticoduodenal artery（後下胰十二指腸動脈）；Posterior superior pancreaticoduodenal artery（後上胰十二指腸動脈）；Renal artery（腎動脈）；Renal vein（腎靜脈）；Sigmoid artery（乙狀結腸動脈）；Sigmoid vein（乙狀結腸靜脈）；Splenic artery（脾動脈）；Splenic vein（脾靜脈）；Superficial circumflex iliac artery（淺旋髂動脈）；Superior mesenteric artery（上腸繫膜動脈）；Superior mesenteric vein（上腸繫膜靜脈）；Suprarenal vein（腎上腺靜脈）；Testicular artery（睪丸動脈）；Testicular vein（睪丸靜脈）

**腹部神經與神經叢（15）**：Aorticorenal ganglion（主動脈腎神經節）；Celiac ganglion（腹腔神經節）；Femoral branch of genitofemoral nerve（生殖股神經股支）；Femoral nerve（股神經）；Genital branch of genitofemoral nerve（生殖股神經生殖支）；Genitofemoral nerve（生殖股神經）；Greater splanchnic nerve（大內臟神經）；Ilio-inguinal nerve（髂腹股溝神經）；Iliohypogastric nerve（髂腹下神經）；Lateral femoral cutaneous nerve（外股皮神經）；Least splanchnic nerve（最小內臟神經）；Lesser splanchnic nerve（小內臟神經）；Obturator nerve（閉孔神經）；Renal ganglion（腎神經節）；Superior mesenteric ganglion（上腸繫膜神經節）

**腰椎、肋骨與骨盆骨（19）**：Eighth rib（第八肋骨）；Eleventh rib（第十一肋骨）；Fifth lumbar vertebra（第五腰椎）；First lumbar vertebra（第一腰椎）；Fourth lumbar vertebra（第四腰椎）；Hip bone（髖骨）；Intervertebral disk of fifth lumbar vertebra（第五腰椎椎間盤）；Intervertebral disk of first lumbar vertebra（第一腰椎椎間盤）；Intervertebral disk of fourth lumbar vertebra（第四腰椎椎間盤）；Intervertebral disk of second lumbar vertebra（第二腰椎椎間盤）；Intervertebral disk of third lumbar vertebra（第三腰椎椎間盤）；Ninth rib（第九肋骨）；Sacrum（薦骨）；Second lumbar vertebra（第二腰椎）；Seventh costal cartilage（第七肋軟骨）；Seventh rib（第七肋骨）；Tenth rib（第十肋骨）；Third lumbar vertebra（第三腰椎）；Twelfth rib（第十二肋骨）

### 資料卡

資料卡只使用主站已有的資料；沒有資料的欄位顯示「尚無資料」，不自行補寫。欄位齊全：70 / 210；部分欄位有資料：23；完全沒有資料：117。

| 系統 | 構造數 | 欄位齊全 | 部分有資料 | 完全沒有資料 |
| --- | --- | --- | --- | --- |
| 骨骼 | 27 | 0 | 6 | 21 |
| 肌肉 | 17 | 17 | 0 | 0 |
| 神經 | 30 | 14 | 0 | 16 |
| 動脈 | 58 | 27 | 13 | 18 |
| 靜脈 | 44 | 0 | 4 | 40 |
| 腹盆器官構造 | 34 | 12 | 0 | 22 |

### 內臟的前後層次（前方的內臟變半透明）

共 34 個構造有「層」的標記（前層：13、中層：14、深層：7）：題目是較深層的內臟時，位於它前方的內臟改為淡色半透明、不能被點選。

### 名稱的其他接受寫法

21 個構造另有可接受的寫法（來自必考清單的用詞，顯示名稱仍是主站的名稱）。

### 不出題的構造（逐項）

#### 肝實質、膽道樹、胰實質、腎內血管等器官內部構造：由器官詳細模式的 Quiz 出題，不在本區重複（67）

- Anterior division of left renal artery（左腎動脈前分支） [left]
- Anterior division of right renal artery（右腎動脈前分支） [right]
- Anterior inferior segmental branch of right portal vein（右門靜脈前下段支）
- Anterior inferior segmental hepatic artery（肝前下段動脈）
- Anterior inferior segmental tributary of middle hepatic vein（中肝靜脈前下段屬支）
- Anterior inferior tributary of right hepatic biliary tree（右肝內膽管樹前下屬支）
- Anterior superior segmental branch of right portal vein（右門靜脈前上段支）
- Anterior superior segmental hepatic artery（肝前上段動脈）
- Anterior superior segmental tributary of right hepatic vein（右肝靜脈前上段屬支）
- Anterior superior tributary of right hepatic biliary tree（右肝內膽管樹前上屬支）
- Ascending branch of inferior branch of ileocolic artery（迴結腸動脈下支升支）
- Caudate lobe branch of left hepatic artery（左肝動脈尾狀葉葉支）
- Caudate lobe branch of left portal vein（左門靜脈尾狀葉葉支）
- Caudate lobe branch of right hepatic artery（右肝動脈尾狀葉葉支）
- Caudate lobe branch of right portal vein（右門靜脈尾狀葉葉支）
- Caudate lobe of liver（肝尾葉）
- Caudate lobe tributary of left hepatic biliary tree（左肝內膽管樹尾狀葉屬支）
- Hepatovenous segment II
- Hepatovenous segment III
- Hepatovenous segment IV
- Hepatovenous segment IX
- Hepatovenous segment V
- Hepatovenous segment VI
- Hepatovenous segment VII
- Hepatovenous segment VIII
- Ileal branch of inferior branch of ileocolic artery（迴結腸動脈下支迴腸支）
- Inferior segmental branch of left renal artery（左腎動脈下段支） [left]
- Inferior segmental branch of right renal artery（右腎動脈下段支） [right]
- Lateral inferior segmental branch of left portal vein（左門靜脈外側下段支）
- Lateral inferior segmental hepatic artery（肝外側下段動脈）
- Lateral inferior segmental tributary of left hepatic vein（左肝靜脈外側下段屬支）
- Lateral inferior tributary of left hepatic biliary tree（左肝內膽管樹外側下屬支）
- Lateral superior segmental branch of left portal vein（左門靜脈外側上段支）
- Lateral superior segmental hepatic artery（肝外側上段動脈）
- Lateral superior segmental tributary of left hepatic vein（左肝靜脈外側上段屬支）
- Lateral superior tributary of left hepatic biliary tree（左肝內膽管樹外側上屬支）
- Left duct of caudate lobe of liver（左肝尾葉膽管） [left]
- Left lobe branch of left hepatic artery（左肝動脈葉支）
- Medial inferior segmental branch of left portal vein（左門靜脈內側下段支）
- Medial inferior segmental hepatic artery（肝內側下段動脈）
- Medial inferior segmental tributary of middle hepatic vein（中肝靜脈內側下段屬支）
- Medial inferior tributary of left hepatic biliary tree（左肝內膽管樹內側下屬支）
- Medial superior segmental branch of left portal vein（左門靜脈內側上段支）
- Medial superior segmental hepatic artery（肝內側上段動脈）
- Medial superior segmental tributary of left hepatic vein（左肝靜脈內側上段屬支）
- Medial superior tributary of left hepatic biliary tree（左肝內膽管樹內側上屬支）
- Pancreatic duct tree（胰管樹）
- Parenchyma of pancreas（胰臟實質）
- Posterior division of left renal artery（左腎動脈後分支） [left]
- Posterior division of right renal artery（右腎動脈後分支） [right]
- Posterior inferior segmental branch of right portal vein（右門靜脈後下段支）
- Posterior inferior segmental hepatic artery（肝後下段動脈）
- Posterior inferior segmental tributary of right hepatic vein（右肝靜脈後下段屬支）
- Posterior inferior tributary of right hepatic biliary tree（右肝內膽管樹後下屬支）
- Posterior segmental branch of left renal artery（左腎動脈後段支） [left]
- Posterior segmental branch of right renal artery（右腎動脈後段支） [right]
- Posterior superior segmental branch of right portal vein（右門靜脈後上段支）
- Posterior superior segmental hepatic artery（肝後上段動脈）
- Posterior superior segmental tributary of right hepatic vein（右肝靜脈後上段屬支）
- Posterior superior tributary of right hepatic biliary tree（右肝內膽管樹後上屬支）
- Right anterior segmental artery（右前段動脈） [right]
- Right lobe branch of right hepatic artery（右肝動脈葉支）
- Superior segmental branch of left renal artery（左腎動脈上段支） [left]
- Superior segmental branch of right renal artery（右腎動脈上段支） [right]
- Tributary of middle hepatic vein（中肝靜脈屬支）
- Ureteric segment of left renal artery（左腎動脈輸尿管段） [left]
- Ureteric segment of right renal artery（右腎動脈輸尿管段） [right]

#### 屬於其他區域（胸腔、背部、下肢）的 Quiz（7）

- Descending aorta（降主動脈）
- Left latissimus dorsi（左闊背肌） [left]
- Left superior phrenic artery（左上膈動脈） [left]
- Right latissimus dorsi（右闊背肌） [right]
- Right superior phrenic artery（右上膈動脈） [right]
- Superior phrenic vein（膈上靜脈）
- Thoracic duct（胸管）

#### 沒有可核對的中文名（0）

沒有。

#### 另有左右分開的同名構造，這個沒有左右的副本不出題（1）

- Ascending lumbar vein（升腰靜脈）

#### 同名或同中文名的另一構造無法分辨，打字作答會沒有唯一答案（0）

沒有。

### 必考清單的覆蓋

必考清單要求 3D 的 428 項：本區出題 122 項；沒有出題 306 項（主站沒有該構造的模型，或屬器官詳細模式／其他區域的 Quiz；缺項記入 ROADMAP，考試後才做）。

沒有出題的項目：

- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）
- undefined（undefined）

## 骨盆與會陰（Pelvis and perineum）

可出題：147 個構造（左右分開計），去掉左右後 91 個名稱。不出題：25 項（逐項列在下方）。

### 各區段 × 類別（格內為「構造數 / 去掉左右後的名稱數」）

| 區段 | 骨 | 肌肉 | 神經 | 動脈 | 靜脈 | 韌帶與筋膜 | 關節 | 特殊空間與孔 | 器官結構 | 合計 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 骨盆骨與韌帶 | 12 / 7 | — | — | — | — | — | 19 / 12 | — | — | 31 / 19 |
| 盆壁與盆底肌 | — | 13 / 7 | — | — | — | — | — | — | 1 / 1 | 14 / 8 |
| 盆腔血管 | — | — | — | 11 / 6 | 17 / 10 | — | — | — | — | 28 / 16 |
| 盆腔神經 | — | — | 12 / 6 | — | — | — | — | — | — | 12 / 6 |
| 男性生殖 | — | — | — | — | — | — | — | — | 12 / 8 | 12 / 8 |
| 女性生殖 | — | — | — | — | — | 15 / 8 | — | 2 / 2 | 25 / 17 | 42 / 27 |
| 泌尿、直腸與腹膜 | — | — | — | — | — | 1 / 1 | — | — | 7 / 6 | 8 / 7 |
| 全部 | 12 / 7 | 13 / 7 | 12 / 6 | 11 / 6 | 17 / 10 | 16 / 9 | 19 / 12 | 2 / 2 | 45 / 32 | 147 / 91 |

### 各區段的構造

**骨盆骨與韌帶（19）**：Anterior sacro-iliac ligament（薦髂前韌帶）；Coccyx（尾骨）；Hip bone（髖骨）；Iliac crest（髂脊）；Iliolumbar ligament（髂腰韌帶）；Inferior pubic ligament（恥骨下韌帶）；Intercornual ligament（角間韌帶）；Interosseous sacro-iliac ligament（薦髂骨間韌帶）；Interpubic disc（恥骨間盤）；Ischial tuberosity（坐骨粗隆）；Posterior sacro-iliac ligament（薦髂後韌帶）；Pubic symphysis（恥骨聯合）；Pubic tubercle（恥骨粗隆）；Sacrococcygeal symphysis（薦尾聯合）；Sacrospinous ligament（薦棘韌帶）；Sacrotuberous ligament（薦粗隆韌帶）；Sacrum（薦骨）；Spine of ischium（坐骨棘）；Superior pubic ligament（恥骨上韌帶）

**盆壁與盆底肌（8）**：Coccygeus（尾骨肌）；External anal sphincter（肛門外括約肌）；Iliococcygeus（髂骨尾骨肌）；Obturator internus（閉孔內肌）；Piriformis（梨狀肌）；Pubococcygeus（恥骨尾骨肌）；Puborectalis（恥骨直腸肌）；Tendinous arch of levator ani（提肛肌腱弓）

**盆腔血管（16）**：Deep dorsal vein of penis（陰莖深背靜脈）；Dorsal artery of penis（陰莖背動脈）；External iliac artery（外髂動脈）；External iliac vein（外髂靜脈）；Internal iliac artery（內髂動脈）；Internal iliac vein（內髂靜脈）；Internal pudendal artery（內陰動脈）；Internal pudendal vein（內陰靜脈）；Lateral sacral vein（外側薦靜脈）；Median sacral vein（正中薦靜脈）；Obturator vein（閉孔靜脈）；Superficial dorsal vein of penis（陰莖淺背靜脈）；Superior rectal artery（上直腸動脈）；Superior rectal vein（上直腸靜脈）；Uterine artery（子宮動脈）；Uterine vein（子宮靜脈）

**盆腔神經（6）**：Anterior branch of obturator nerve（閉孔神經前支）；Nerve to obturator internus（閉孔內肌神經）；Nerve to piriformis muscle（梨狀肌神經）；Obturator nerve（閉孔神經）；Posterior branch of obturator nerve（閉孔神經後支）；Pudendal nerve（陰部神經）

**男性生殖（8）**：Corpus cavernosum of penis（陰莖海綿體）；Corpus spongiosum of penis（尿道海綿體）；Deferent duct（輸精管）；Epididymis（副睪）；Glans penis（龜頭）；Prostate（前列腺）；Seminal vesicle（精囊）；Testis（睪丸）

**女性生殖（27）**：Ampulla of uterine tube（輸卵管壺腹）；Body of clitoris（陰蒂體）；Body of uterus（子宮體）；Broad ligament of uterus（子宮闊韌帶）；Bulb of vestibule（前庭球）；Cardinal ligament of uterus（子宮主韌帶（子宮頸橫韌帶））；Cervicovaginal junction（子宮頸陰道交界）；Cervix of uterus（子宮頸）；Crus of clitoris（陰蒂腳）；Fimbriae of uterine tube（輸卵管繖）；Fundus of uterus（子宮底）；Glans of clitoris（陰蒂頭）；Greater vestibular gland（大前庭腺（巴氏腺））；Infundibulum of uterine tube（輸卵管漏斗）；Isthmus of uterine tube（輸卵管峽部）；Lower uterine segment（子宮下段）；Mesosalpinx（輸卵管繫膜）；Mesovarium（卵巢繫膜）；Ovarian ligament（卵巢韌帶）；Ovary（卵巢）；Rectouterine pouch（子宮直腸陷凹）；Round ligament of uterus（子宮圓韌帶）；Suspensory ligament of ovary（卵巢懸韌帶）；Uterine cornua（子宮角）；Uterosacral ligament（子宮骶韌帶）；Vagina（陰道）；Vesicouterine pouch（膀胱子宮陷凹）

**泌尿、直腸與腹膜（7）**：Female urethra（女性尿道）；Pelvic peritoneum（盆腔腹膜）；Rectum（直腸）；Trigone of urinary bladder（膀胱三角）；Ureter（輸尿管）；Urethra（尿道）；Urinary bladder（膀胱）

### 資料卡

資料卡只使用主站已有的資料；沒有資料的欄位顯示「尚無資料」，不自行補寫。欄位齊全：58 / 147；部分欄位有資料：2；完全沒有資料：87。

| 系統 | 構造數 | 欄位齊全 | 部分有資料 | 完全沒有資料 |
| --- | --- | --- | --- | --- |
| 骨骼 | 12 | 0 | 1 | 11 |
| 肌肉 | 13 | 13 | 0 | 0 |
| 神經 | 12 | 2 | 0 | 10 |
| 動脈 | 11 | 4 | 1 | 6 |
| 靜脈 | 17 | 0 | 0 | 17 |
| 腹盆器官構造 | 63 | 39 | 0 | 24 |
| 關節構造 | 19 | 0 | 0 | 19 |

### 內臟的前後層次（前方的內臟變半透明）

共 47 個構造有「層」的標記（前層：3、中層：43、深層：1）：題目是較深層的內臟時，位於它前方的內臟改為淡色半透明、不能被點選。

### 名稱的其他接受寫法

14 個構造另有可接受的寫法（來自必考清單的用詞，顯示名稱仍是主站的名稱）。

### 不出題的構造（逐項）

#### 肝實質、膽道樹、胰實質、腎內血管等器官內部構造：由器官詳細模式的 Quiz 出題，不在本區重複（0）

沒有。

#### 屬於其他區域（胸腔、背部、下肢）的 Quiz（24）

- Left deep branch of superior gluteal artery（左上臀動脈深支） [left]
- Left deep external pudendal artery（左陰部外深動脈） [left]
- Left iliolumbar vein（左髂腰靜脈） [left]
- Left inferior gluteal artery（左下臀動脈） [left]
- Left inferior gluteal nerve（左下臀神經） [left]
- Left inferior gluteal vein（左下臀靜脈） [left]
- Left obturator externus（左閉孔外肌） [left]
- Left superficial branch of superior gluteal artery（左上臀動脈淺支） [left]
- Left superficial external pudendal artery（左陰部外淺動脈） [left]
- Left superior gluteal artery（左上臀動脈） [left]
- Left superior gluteal vein（左上臀靜脈） [left]
- Right deep branch of superior gluteal artery（右上臀動脈深支） [right]
- Right deep external pudendal artery（右陰部外深動脈） [right]
- Right iliolumbar vein（右髂腰靜脈） [right]
- Right inferior gluteal artery（右下臀動脈） [right]
- Right inferior gluteal nerve（右下臀神經） [right]
- Right inferior gluteal vein（右下臀靜脈） [right]
- Right obturator externus（右閉孔外肌） [right]
- Right superficial branch of superior gluteal artery（右上臀動脈淺支） [right]
- Right superficial external pudendal artery（右陰部外淺動脈） [right]
- Right superior gluteal artery（右上臀動脈） [right]
- Right superior gluteal vein（右上臀靜脈） [right]
- Sigmoid artery（乙狀結腸動脈）
- Sigmoid vein（乙狀結腸靜脈）

#### 沒有可核對的中文名（0）

沒有。

#### 另有左右分開的同名構造，這個沒有左右的副本不出題（1）

- Superficial dorsal vein of penis（陰莖淺背靜脈）

#### 同名或同中文名的另一構造無法分辨，打字作答會沒有唯一答案（0）

沒有。

### 必考清單的覆蓋

必考清單要求 3D 的 169 項：本區出題 58 項；沒有出題 111 項（主站沒有該構造的模型，或屬器官詳細模式／其他區域的 Quiz；缺項記入 ROADMAP，考試後才做）。

沒有出題的項目：

- Pubis（恥骨）
- Ilium（髂骨）
- Ischium（坐骨）
- Obturator membrane（閉孔膜）
- Medial umbilical ligament（內側臍韌帶）
- Lateral ligament of bladder（膀胱外側韌帶）
- Pelvic diaphragm（骨盆膈）
- Levator ani（提肛肌）
- Anococcygeal ligament（肛尾韌帶）
- Puboanalis（恥骨肛門肌）
- Puboperinealis（恥骨會陰肌）
- Puboprostaticus (levator prostatae)（恥骨前列腺肌（提前列腺肌））
- Pubovaginalis (sphincter vaginae)（恥骨陰道肌（陰道括約肌））
- Perineal body（會陰體）
- External urethral sphincter（尿道外括約肌）
- Compressor urethrae（尿道壓迫肌）
- Urethrovaginal sphincter（尿道陰道括約肌）
- Perineal membrane（會陰膜）
- Deep transverse perineal muscle（會陰深橫肌）
- Bulbospongiosus（球海綿體肌）
- Ischiocavernosus（坐骨海綿體肌）
- Superficial transverse perineal muscle（會陰淺橫肌）
- Bulb of penis（陰莖球）
- Crus of penis（陰莖腳）
- Penis（陰莖）
- Suspensory ligament of penis（陰莖懸韌帶）
- Fundiform ligament of penis（陰莖襻韌帶）
- Paraurethral (Skene) glands（旁尿道腺）
- Pudendum (vulva)（陰部（外陰））
- Labia majora（大陰唇）
- Labia minora（小陰唇）
- Clitoris（陰蒂）
- Median umbilical ligament（正中臍韌帶）
- Puboprostatic ligament（恥骨前列腺韌帶）
- Pubovesical ligament（恥骨膀胱韌帶）
- Ejaculatory duct（射精管）
- Bulbo-urethral (Cowper) gland（尿道球腺）
- Tunica vaginalis（鞘膜）
- Spermatic cord（精索）
- Pampiniform venous plexus（蔓狀靜脈叢）
- Scrotum（陰囊）
- Uterine tube（輸卵管）
- Uterus（子宮）
- Mammary gland（乳腺）
- Sigmoid colon（乙狀結腸）
- Anal canal（肛管）
- Internal anal sphincter（肛門內括約肌）
- Umbilical artery（臍動脈）
- Superior vesical artery（上膀胱動脈）
- Inferior vesical artery（下膀胱動脈）
- Vaginal artery（陰道動脈）
- Ovarian artery（卵巢動脈）
- Middle rectal artery（中直腸動脈）
- Inferior rectal artery（下直腸動脈）
- Median sacral artery（正中薦動脈）
- Testicular artery（睪丸動脈）
- Artery to ductus deferens（輸精管動脈）
- Deep artery of penis (clitoris)（陰莖（陰蒂）深動脈）
- Prostatic artery (see vessels)（前列腺動脈）
- Abdominal aorta（腹主動脈）
- Common iliac artery（總髂動脈）
- Obturator artery（閉孔動脈）
- Accessory obturator artery（副閉孔動脈）
- Inferior gluteal artery（下臀動脈）
- Superior gluteal artery（上臀動脈）
- Iliolumbar artery（髂腰動脈）
- Lateral sacral artery（外側薦動脈）
- Inferior epigastric artery（下腹壁動脈）
- Superior epigastric artery（上腹壁動脈）
- Deep circumflex iliac artery（深旋髂動脈）
- Inferior mesenteric artery（下腸繫膜動脈）
- Perineal artery（會陰動脈）
- Artery to bulb of penis (vestibule)（尿道球動脈（前庭球動脈））
- Dorsal artery of clitoris（陰蒂背動脈）
- External spermatic (cremasteric) artery（外精索動脈（提睪肌動脈））
- Common iliac vein（總髂靜脈）
- Superior gluteal vein（上臀靜脈）
- Inferior gluteal vein（下臀靜脈）
- Middle rectal vein（中直腸靜脈）
- Inferior rectal vein（下直腸靜脈）
- Superior vesical vein（上膀胱靜脈）
- Inferior vesical vein（下膀胱靜脈）
- Vaginal vein（陰道靜脈）
- Iliolumbar vein（髂腰靜脈）
- Posterior scrotal (labial) arteries（後陰囊（陰唇）動脈）
- Inferior epigastric vein（下腹壁靜脈）
- Inferior vena cava（下腔靜脈）
- Left renal vein（左腎靜脈）
- Posterior scrotal (labial) veins（後陰囊（陰唇）靜脈）
- Testicular vein（睪丸靜脈）
- Lumbosacral trunk（腰薦神經幹）
- Sacral plexus（薦神經叢）
- Superior gluteal nerve（上臀神經）
- Inferior gluteal nerve（下臀神經）
- Inferior rectal nerve（下直腸神經）
- Perineal nerve（會陰神經）
- Posterior scrotal (labial) nerves（後陰囊（陰唇）神經）
- Dorsal nerve of penis (clitoris)（陰莖（陰蒂）背神經）
- Coccygeal plexus（尾神經叢）
- Anococcygeal nerve（肛尾神經）
- Sacral sympathetic trunk（薦交感神經幹）
- Superior hypogastric plexus（上腹下神經叢）
- Inferior hypogastric plexus（下腹下神經叢）
- Hypogastric nerve（腹下神經）
- Pelvic splanchnic nerves（骨盆內臟神經）
- Pelvic plexus（骨盆神經叢）
- Deep branch of perineal nerve（會陰神經深支）
- Superficial branch of perineal nerve（會陰神經淺支）
- Coccygeal nerve（尾神經）
- Sciatic nerve（坐骨神經）
- Genital branch of genitofemoral nerve（生殖股神經生殖支）

