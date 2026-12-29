# 核對報告（功能測試與內容核對）

內部文件，只放在 `docs/`，**不會部署到網站**：部署只上傳 `dist`（由 `web/` 與 `public/` 建置），網站上 `docs/` 路徑一律回 404。本檔由「核對」工作階段撰寫，只記錄問題，不修改任何模型、資料、資訊卡或程式碼；問題交總管按 `docs/WORK_REGISTRY.md` 分派。

- 測試對象：已部署網站 https://kuan21.github.io/MJ_anatomy/（main 最新部署），以及網站實際載入的資料檔（由網站下載，不在本機重新生成）。
- 「來源」欄只寫書名或網站名，不引用任何課程資料原文；中英名稱以必考結構清單（`docs/required-structures/`）為準，名詞寫法以 FIPAT TA2 對照。
- 報告不宣稱「已對照某書確認正確」；解剖判斷依所列公開資料核對，請使用者最後核對。
- 座標：模型座標 x 正值為病人左側（以 Left femur x = +91 mm、Left kidney x = +62 mm 驗證），y 向上，z 正值向前。
- **核對結果不是使用者批准**；【需人工審核】PR 只可依使用者本人批准合併。

## 嚴重程度

| 等級 | 意思 |
|---|---|
| 會令溫書學錯 | 名稱、左右、位置、資訊卡或題目答案錯，學生照網站溫會記錯 |
| 影響使用 | 功能壞、找不到、題目無法作答、缺模型等，但不會教錯 |
| 外觀小問題 | 排版、大小寫、極小碎片等，不影響學習 |

裝置優先次序（使用者 2026-11-16）：使用者考前主要用 iPad 與電腦，iPad 與電腦的問題優先於手機；手機排版問題維持一般優先，不升級。

## 進度

| 區域 | 狀態 | 已檢查 | 問題 | 最後更新 |
|---|---|---|---|---|
| 頭頸（含腦、眼、耳） | 進行中 | 見下 | 見下 | 2026-11-15 |
| 骨盆與會陰 | 層次重點完成；其他項目未開始 | 見「骨盆與會陰」 | PP-01、PP-02 | 2026-11-16 |
| 腹部 | 層次重點完成；其他項目未開始 | 見「腹部」 | AB-01、AB-02 | 2026-11-16 |

---

## 頭頸（含腦、眼、耳）

次序（使用者 2026-11-15 指定）：11 左右 → 9 名稱 → 14 Quiz 答案 → 功能測試 1–8 → 12 位置抽查 → 13 資訊卡。

### 問題清單

建議負責工作階段依 `docs/WORK_REGISTRY.md`；「腦部工作階段」目前不在登記表六個名稱內，由總管指定。

| 編號 | 區域 | 結構或功能 | 問題 | 證據 | 來源 | 嚴重程度 | 建議負責 |
|---|---|---|---|---|---|---|---|
| HN-01 | 頭頸／顳顎關節 | Lateral temporomandibular ligament 顳顎外側韌帶（左、右） | 左右調轉：名為「左」的韌帶模型在病人右側，名為「右」的在左側。網站程式沒有更正，主圖譜關節系統與頭頸 Quiz 都受影響。需修改：`public/models/joints.glb` 的 `Lateral temporomandibular ligament.l`／`.r` 兩個節點（名稱對調或幾何對調）；受影響題目：頭頸 Quiz 的 `joint:left lateral temporomandibular ligament`、`joint:right lateral temporomandibular ligament`（`quiz-head-neck.json` 由 joints.glb 生成，修模型後要重新生成）。 | joints.glb：`.l` 中心 x = −53.2 mm，`.r` 中心 x = +53.2 mm；同檔同側的關節囊 `.l` +46.0 mm、關節盤 `.l` +44.8 mm、蝶下頜韌帶 `.l` +36.6 mm、莖突下頜韌帶 `.l` +38.8 mm 均正常；Quiz 資料「Left lateral temporomandibular ligament」範圍 x −63～−48 mm。3D 截圖：學習「認識」右側面，右顳顎關節囊的黃色標示在右顳顎關節，「右顳顎外側韌帶」在右側看不到黃色標示（[截圖](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/02f374f2e37b1273426f9eb04d6933bdb11caeed/qa-report/head-neck/hn01-tmj-lateral-ligament.jpg)）。 | Gray's Anatomy 1918（顳顎關節外側韌帶附著顴弓與下頜頸，位於同側關節囊外側）；TeachMeAnatomy | 會令溫書學錯 | 頭頸模型（joints.glb）＋總管（Quiz 題庫） |
| HN-02 | 頭頸／腦神經 | Vagus nerve (X) 迷走神經 Quiz 資訊卡「走向」（#337，左右共用一筆） | 寫「之後入胸腔，喉返神經由此分出並上行回到喉部」。右喉返神經在頸根部分出，勾住右鎖骨下動脈後上行；左喉返神經才在胸腔分出，勾住主動脈弓。左右要分開寫。 | `app/quiz/card-data.ts` 的 `'vagus nerve (x)'` 走向欄 | Gray's Anatomy 1918；TeachMeAnatomy；Kenhub | 會令溫書學錯 | 頭頸資訊卡（#337 批次） |
| HN-03 | 腦／Quiz、腦詳細模式 | 腦 Quiz 中線結構被拆成左右 | 單一的中線結構被拆成左、右兩題：視交叉（Left／Right Optic chiasm 左／右視交叉）、橋腦（Left／Right Pons 左／右橋腦）、中腦（Left／Right Midbrain 左／右中腦）、延腦（只有 Left Medulla oblongata 左延腦）。學生會以為有「左視交叉」「右橋腦」等獨立構造。完整掃描見下方「腦部中線結構掃描」。 | `quiz-brain.json` 的結構名稱；brain.glb 節點 `Optic chiasm.l/.r`、`Pons.l/.r`、`Midbrain.l/.r` 的範圍都剛好以 x = 0 為界 | Gray's Anatomy 1918；OpenStax Anatomy & Physiology（腦幹與視交叉為正中構造） | 會令溫書學錯 | 腦部工作階段（由總管指定） |
| HN-04 | 腦詳細模式 | Medulla oblongata 延腦模型 | brain.glb 只有 `Medulla oblongata.l`（x 0～+13 mm），沒有右半；腦詳細模式的延腦缺右半邊。 | brain.glb 節點清單與 POSITION 範圍 | OpenStax Anatomy & Physiology | 會令溫書學錯（與 HN-03 同一處修） | 腦部工作階段（由總管指定） |
| HN-05 | 腦詳細模式 | Tentorium cerebelli 小腦幕、Anterior spinal artery 脊髓前動脈 | 兩者都是單一構造，但 brain.glb 拆成 `.l`／`.r` 兩半（各以 x = 0 為界）。目前不在 Quiz，點選時名稱是否帶左右待功能測試確認。脊髓前動脈是單一中線動脈；本項要與 HN-03、HN-04 由同一個工作階段一起修（使用者 2026-11-15 決定）。 | brain.glb 節點範圍 | Gray's Anatomy 1918 | 影響使用 | 腦部工作階段（由總管指定），與 HN-03、HN-04 同一批 |
| HN-10 | 腦／Quiz、腦詳細模式 | Fornix 穹窿 | 只有 Left／Right Fornix 左／右穹窿（brain.glb `Fornix.l/.r`，以 x = 0 為界）。左右穹窿腳保留；穹窿體是中線構造，模型與 Quiz 要有單一「Body of fornix 穹窿體」，不分左右（使用者 2026-11-15 決定）。 | brain.glb 節點範圍；`quiz-brain.json` | Gray's Anatomy 1918；OpenStax Anatomy & Physiology | 會令溫書學錯 | 腦部工作階段（由總管指定），與 HN-03、HN-04 同一批 |
| HN-11 | 頭頸／名稱 | 中文名與必考清單用詞不同（24 個構造） | 見「9 名稱」表；名稱決定檔與 CLAUDE.md 規則不一致，等使用者決定以哪份為準 | 690 張資訊卡顯示名稱對照必考清單 | FIPAT TA2（名詞對照） | 影響使用 | 總管（決定後分派） |
| HN-12 | 頭頸 | 主圖譜資訊卡內容 | 98 個必考結構的主圖譜資訊卡沒有內容欄（只有區域、構造類型、選取件數）：骨 16、腦 16、動脈 13、神經 13、韌帶 6、咽部肌肉 6、眼 6、軟骨 6、腺體 4、靜脈 3、淚道 3、其他 6。清單見「13 資訊卡」。 | 690 張資訊卡讀取結果 | — | 影響使用 | 頭頸資訊卡 |
| HN-13 | 頸部 | Spinalis cervicis 頸棘肌資訊卡 | 起止點寫成整條棘肌的通用附著，不是頸棘肌本身（不在必考清單）。 | 資訊卡「ORIGIN／INSERTION」 | Gray's Anatomy 1918；Kenhub | 會令溫書學錯（非必考） | 頭頸資訊卡 |
| HN-14 | 喉 | Cricothyroid 環甲肌直部、斜部資訊卡 | 兩部分止點寫法相同，未分開。 | 資訊卡「INSERTION」 | Gray's Anatomy 1918；TeachMeAnatomy | 外觀小問題 | 頭頸資訊卡 |
| HN-15 | 頭頸／搜尋 | 必考清單寫法搜不到 | 主圖譜搜尋輸入必考清單的中文寫法，6 個完全沒有結果：上咽縮肌、深頸動脈、前大腦動脈、耳咽管咽肌、橫頸動脈、腦橋（網站名為咽上縮肌、頸深動脈、大腦前動脈、咽鼓管咽肌、頸橫動脈、橋腦）。另外 頸內靜脈、SCM 也搜不到。腦垂體、提嘴角肌、淚神經、頜下腺 有別名可搜到。名稱決定檔說必考清單寫法會加作別名，尚未套用。 | 桌面搜尋 40 個詞的結果（見「功能測試」） | — | 影響使用 | 總管（別名資料，`docs/paokao-aliases.json` 等） |
| HN-16 | 頭頸／資訊卡 | Quiz 資訊卡與主圖譜資訊卡是兩套資料 | #337、#346 寫的卡片文字（`app/quiz/card-data.ts`）只出現在 Quiz 與學習；主圖譜點同一構造（例如咽上縮肌、甲狀軟骨、淚腺）資訊卡仍然沒有內容（HN-12）。請決定兩邊是否共用同一份內容。 | 690 張主圖譜資訊卡讀取（#346 合併後） | — | 影響使用 | 總管 |
| HN-17 | Quiz | Quiz 記住設定 | 桌面選「雙側」「20 題」開始測驗、提早結束後，重新開啟頭頸 Quiz，設定回到預設「右側」「10 題」，沒有記住。 | 自動測試：同一分頁重新載入後 aria-pressed 狀態 | — | 影響使用 | 總管（Quiz） |
| HN-18 | 手機版（一般優先） | 主圖譜排版（390×844）（[截圖](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/02f374f2e37b1273426f9eb04d6933bdb11caeed/qa-report/head-neck/hn18-mobile-card.jpg)） | 標題下的「可點選構造」被右上角按鈕遮住；區域列只見「頭頸、雙側、左側」，「右側」要橫向捲動才看到；資訊卡內容區很矮，起止點等欄位要在卡內捲動才看到。頁面本身沒有橫向捲動。 | 截圖 mobile-02、mobile-04 | — | 外觀小問題 | 總管 |
| HN-19 | 腦詳細模式、CSF 流向 | 網站內部用詞不一致 | CSF 流向頁寫「大腦導水管」「蛛網膜下腔」「蛛網膜顆粒」；腦模型與主圖譜寫「中腦導水管」；必考清單寫「蜘蛛膜」「蜘蛛膜下腔」。同一構造在網站上有兩種寫法。 | CSF 流向頁文字、腦詳細模式清單 | FIPAT TA2（名詞對照） | 影響使用 | 總管（併入 HN-11 一起決定） |
| HN-20 | Quiz、學習、模擬考試 | 介面文字有廣東話「返去學」 | 共 5 處：`app/quiz/setup-page.tsx` 第 48 行（答錯的「返去學」→ 答錯的「回去學習」）、`app/quiz/page.tsx` 第 247 行（返去學：到{區域}學習地圖 → 回去學習：到{區域}學習地圖）、`app/quiz/exam.tsx` 第 178 行、`app/quiz/run.tsx` 第 32 行（返去學：→ 回去學習：），以及 `app/quiz/run.tsx` 第 10 行註解。另外使用者要求加強 `scripts/check-zh.mjs`（不可放寬）：(1) 加規則捉口語「返」（返去、返嚟、返學、返轉等，「返回」除外）與「撳、搵、攞、嚿、畀、郁、噉、嘥」；(2) 掃描範圍加入 `components/`、`lib/` 與建置時生成、會上網站的名稱與資訊卡資料；(3) 以「返去學」做反向測試，修改前必須失敗。完成後開【需人工審核】PR，附 Quiz 設定頁與結果頁截圖。 | Quiz 結果頁實際顯示「返去學：到頭頸學習地圖」（桌面測試） | — | 影響使用 | 總管（Quiz 與檢查腳本） |
| HN-21 | 頸部 | 頸動脈鞘上段（頸動脈分叉以上，約 C4–C2，左右） | 頸內靜脈在頸內動脈的內側並偏前；應在外側。分叉後約 1 cm 內頸內、頸外動脈幾乎重疊（x、z 相差 1–2 mm 以內），未分開。分叉以下（頸總動脈段）的關係正確。 | 左側 y 1.51 m：頸內動脈 x 34、z −5 mm；頸內靜脈 x 29、z 0 mm；y 1.49–1.55 m 每一層都如此，右側鏡像相同（neck-vessels 資料逐層斷面）。未在 3D 畫面截圖確認。 | Gray's Anatomy 1918；TeachMeAnatomy；Kenhub | 會令溫書學錯 | 頭頸模型（登記表已有「頸內靜脈中心線調整」排期，建議一併處理） |
| HN-21b | 頸部 | 頸動脈分叉後的頸內、頸外動脈 | 分叉後約 1 cm 內兩條動脈中心幾乎重疊（相差 1–2 mm 以內），未分開；應為頸外動脈在前內側、頸內動脈在後外側。（由 HN-21 拆出；HN-21 的頸內靜脈部分已由 #375 修正） | 左側 y 1.49 m：頸內動脈 x 31.7、z −3.9；頸外動脈 x 31.4、z −3.8 mm；右側相同 | Gray's Anatomy 1918；TeachMeAnatomy | 影響使用 | 頭頸模型 |
| HN-22 | 面部 | Superficial／Deep part of masseter 咬肌淺部、深部（左右） | 深部在淺部的外側（較淺），應在深面（內側）；疑為兩件名稱對調或位置錯。 | y 1.53 與 1.55 m，以 5 mm 前後分格比較，幾乎每格深部外緣比淺部外緣再外 2–5 mm（例如左側 y 1.55、z 15：淺部 44–50 mm，深部 48–55 mm）。未在 3D 畫面截圖確認。 | Gray's Anatomy 1918；Kenhub | 會令溫書學錯 | 頭頸模型（面部補充模型） |
| HN-23 | 頸根 | Subclavian artery 鎖骨下動脈與 Scalenus anterior 前斜角肌（左右） | 鎖骨下動脈在前斜角肌的前方；應在其後方（前、中斜角肌之間）。鎖骨下靜脈在前斜角肌前方，正確。 | y 1.425、1.435 m，x 40–52 mm：前斜角肌 z −8～−3，動脈 z −4～+5，中斜角肌 z −25～−14，兩肌之間沒有動脈；右側相同。未在 3D 畫面截圖確認。 | Gray's Anatomy 1918；TeachMeAnatomy；Kenhub | 會令溫書學錯 | 頭頸模型 |
| HN-24 | 頸部 | Left recurrent laryngeal nerve 左喉返神經 | 頸段在氣管外緣外側約 10 mm，不在氣管食道溝內（右側位置正確）。 | y 1.42–1.44 m：左喉返神經 x 20–22 mm；氣管中心 x 0、半徑約 9 mm。 | Gray's Anatomy 1918；TeachMeAnatomy | 影響使用 | 頭頸模型 |
| HN-25 | 學習 | 神經類別的黃色標示 | 學習「認識」步驟用黃色標示目標構造，但其他神經本身也是黃色，神經類別很難分出哪一條是目標。 | 學習地圖「神經」第 1 關截圖 | — | 影響使用 | 總管（學習） |
| HN-26 | 頭部 | Aponeurosis of epicranius 帽狀腱膜 | 向前延伸到前額與眉間，並有一塊長方形延伸到兩眼之間的鼻根；帽狀腱膜前端應接額肌，不到眉毛與鼻根。長方形外形不符合「立體結構不可用長方體」規則。 | 學習「認識」前面與側面截圖（[前面](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/02f374f2e37b1273426f9eb04d6933bdb11caeed/qa-report/head-neck/hn26-galea-front.jpg)、[側面](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/02f374f2e37b1273426f9eb04d6933bdb11caeed/qa-report/head-neck/hn26-galea-side.jpg)）；Quiz 答錯畫面同樣可見 | Gray's Anatomy 1918；TeachMeAnatomy | 會令溫書學錯 | 頭頸模型 |
| HN-27 | iPad 直向（820×1180） | 主圖譜區域列與系統面板 | 區域列（←、頭頸、雙側、左側、右側）蓋住系統面板第一行「Skeleton 骨骼」，直向時無法看到或點到骨骼開關；3D 模型被擠在兩個面板之間，顯示很小。橫向（1180×820）沒有溢出或遮擋。 | 1 倍解析度截圖（[直向](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/02f374f2e37b1273426f9eb04d6933bdb11caeed/qa-report/head-neck/hn27-ipad-portrait-overlap.jpg)） | — | 影響使用（iPad 優先） | 總管 |
| HN-06 | 腦／Quiz | 腦 Quiz 英文大小寫 | 416 題中 383 題在 Left／Right 後保留大寫，例如「Left Lateral sulcus」「Right Pons」，與主圖譜寫法（Left lateral…）不一致。 | `quiz-brain.json` | — | 外觀小問題 | 總管（Quiz） |
| HN-07 | 頭頸／名稱 | 字形「頷／頜」「腭／顎」 | `docs/quiz-head-neck-name-decisions.md` 已決定統一用「頜」「顎」，但網站仍兩種並存：Quiz 中文名「右下頷神經前股、後股」「右上頷神經腦膜支」，#337 資訊卡「下頷神經」「上頷竇」「硬腭」，主圖譜資訊卡「腭咽肌」。 | 已部署資料與資訊卡文字 | FIPAT TA2（名詞對照） | 外觀小問題 | 總管（套用名稱決定） |
| HN-08 | 頭頸／眼、喉 | 5 個結構的範圍框（bounds） | 右鞏膜 Right sclera、右晶狀體懸韌帶 Suspensory ligament of right lens、左彈性圓錐 Left conus elasticus、右杓會厭肌 Right aryepiglotticus、右環甲肌直部 Straight part of right cricothyroid 的 atlas.json 範圍框跨到對側（例如右鞏膜範圍 x −44～+31 mm，實際網格 −44～−17 mm）。可能影響 Focus 取景與「不在目前視野」提示。 | atlas.json bounds 對比實際頂點 | — | 外觀小問題 | 頭頸模型 |
| HN-09 | 頭頸 | 名稱分左右側的極小碎片 | 右胸鎖乳突肌 Right sternocleidomastoid、右甲狀舌骨肌 Right thyrohyoid、右頭前直肌 Right rectus capitis anterior、右翼內肌 Right medial pterygoid、右角膜 Right cornea、右脈絡膜 Right choroid 的網格內有數個面積 < 0.2 mm² 的三角形落在對側；肉眼看不到，只記錄。 | 逐個網格連通分量分析 | — | 外觀小問題 | 頭頸模型 |

### 11 左右核對（完成）

方法：讀網站實際載入的資料（主圖譜 3,714 件、頸部血管、神經模型、眼詳細模式、腦詳細模式 brain.glb、關節 joints.glb、頭頸與腦 Quiz），以網格頂點平均的 x 判斷實際側別，與名稱的 Left／Right、`.l／.r`、中文「左／右」比較；|x| < 2 mm 視為跨中線不判定。

| 資料 | 有左右的結構 | 左右調轉 |
|---|---|---|
| 主圖譜（頭頸，中心 y ≥ 1.42 m） | 731 | 0 |
| 頸部血管 | 8 | 0 |
| 神經模型（頭頸） | 87 | 0 |
| 眼詳細模式（左眼） | 71 件（無右眼模型，網站已註明） | 0 |
| 腦詳細模式 brain.glb | 403 | 0（右迷走神經延伸到胸腹，屬正常走向） |
| 關節 joints.glb | 349 件中有左右者 | **2（HN-01 的一對）** |
| 頭頸 Quiz／腦 Quiz | 435／416 題 | 1 對（HN-01）；中線結構拆左右見 HN-03 |
| 資訊卡顯示名稱（英文 Left／Right 與中文 左／右） | 690 張 | 0 |

### 14 Quiz 答案對應（完成）

- 頭頸 Quiz 435 題、腦 Quiz 416 題：每題的答案網格都在題庫套件中，套件側別與題目側別一致，網格名稱與題目名稱一致（只有腦溝 8 題的網格用原始縮寫名，如 `Lat_Fis-post.l`，內容對得上）。
- Left／Right suboccipital triangle 枕下三角兩題沒有網格（特殊空間，以邊界構造呈現），作答是否正常待功能測試確認。
- 以網格位置比對題目左右：只有 HN-01 調轉。
- 中文名與必考清單不同：見下方「9 名稱」。

### 腦部中線結構掃描（使用者 2026-11-15 要求）

以 brain.glb 全部節點與腦 Quiz 掃描。

**被拆成左右、應為單一構造（列入 HN-03／HN-04／HN-05）**

| 構造 | brain.glb | 腦 Quiz 題目 |
|---|---|---|
| Optic chiasm 視交叉 | `.l`、`.r` 以 x = 0 為界 | 左視交叉、右視交叉 |
| Pons 橋腦 | `.l`、`.r` 以 x = 0 為界 | 左橋腦、右橋腦 |
| Midbrain 中腦 | `.l`、`.r` 以 x = 0 為界 | 左中腦、右中腦 |
| Medulla oblongata 延腦 | 只有 `.l` | 左延腦（沒有右） |
| Tentorium cerebelli 小腦幕 | `.l`、`.r` | 不在 Quiz |
| Anterior spinal artery 脊髓前動脈 | `.l`、`.r` | 不在 Quiz |

**沒有被拆開（正常）**：Corpus callosum 胼胝體、Pineal gland 松果體、Adenohypophysis 腺垂體、Neurohypophysis 神經垂體、Third ventricle 第三腦室、Fourth ventricle 第四腦室、Aqueduct of midbrain 中腦導水管、Septum pellucidum 透明中隔、Anterior／Posterior／Hippocampal commissure 前／後／海馬連合、蚓部各葉（Lingula、Central lobule、Culmen、Declive、Folium、Tuber、Pyramis、Uvula、Nodule）、Basilar artery 基底動脈、Anterior communicating artery 前交通動脈、Superior／Inferior sagittal sinus 上／下矢狀竇、Straight sinus 直竇、Occipital sinus 枕竇、Falx cerebri 大腦鐮、Anterior／Posterior intercavernous sinus 前／後海綿間竇。

**本來就左右成對、分左右正確**：下視丘各部（Preoptic／Anterior／Tuberal／Lateral／Posterior hypothalamus）、Pyramid of medulla oblongata 延腦錐體、Superior／Inferior colliculus 上／下丘、Fornix 穹窿的腳（體部在中線，見 HN-10）、Wing of central lobule 中央小葉翼、基底動脈橋腦內側支與外側支。

### 9 名稱（完成）

方法：用網站的檢視工具逐一開啟頭頸 690 個結構（中心 y ≥ 1.40 m）的資訊卡，讀取顯示的英文名與中文名，與必考清單比對；另查名稱後綴、拉丁文、重複與大小寫。

- 690 張資訊卡的英文 Left／Right 與中文 左／右 全部一致。
- 沒有 `.l／.r／.001` 後綴殘留、沒有拉丁文；頭頸範圍內沒有兩個不同結構同名。全身另有 8 組同名不同結構（右／左胸橫肌 Right／Left transversus thoracis、右／左輸尿管 Right／Left ureter、膀胱 Urinary bladder、薦骨 Sacrum、右／左髖骨 Right／Left hip bone），留待骨盆與腹部核對時處理。
- 顯示名稱小寫開頭只剩 1 個：nuchal origin of trapezius（外觀小問題，頭頸模型或總管）。
- 顯示中文名用「頷／腭」的：左／右翼下頷縫、左／右腭咽肌（併入 HN-07）。
- 690 張中 252 張對得到必考清單，204 張中文相同，**29 張不同**。其中 4 張是網站寫得更完整，可以接受；其餘 25 張（24 個構造）用詞不同，見下表。

**注意（等使用者決定）：** `docs/quiz-head-neck-name-decisions.md` 對下表多數項目選了網站現名，必考清單寫法只作別名；這與 CLAUDE.md「第二次考試範圍中文名跟必考清單用詞」的規則不一致。請使用者決定以哪一份為準；決定後由總管分派（主圖譜名稱、資訊卡、Quiz 三處要一起改）。

| 結構 | 網站中文名 | 必考清單中文名 | 差異 |
|---|---|---|---|
| Anterior cerebral artery | 大腦前動脈 | 前大腦動脈 | 詞序 |
| Anterior communicating artery | 前交通動脈 | 前交通支 | 用詞 |
| Anterior inferior cerebellar artery | 小腦前下動脈 | 前下小腦動脈 | 詞序 |
| Posterior inferior cerebellar artery | 小腦後下動脈 | 後下小腦動脈 | 詞序 |
| Superior cerebellar artery | 小腦上動脈 | 上小腦動脈 | 詞序 |
| Posterior communicating artery | 後交通動脈 | 後交通支 | 用詞 |
| Anterior spinal artery | 脊髓前動脈 | 前脊髓動脈 | 詞序 |
| Deep cervical artery | 頸深動脈 | 深頸動脈 | 詞序 |
| Transverse cervical artery | 頸橫動脈 | 橫頸動脈 | 詞序 |
| Superior pharyngeal constrictor | 咽上縮肌 | 上咽縮肌 | 詞序 |
| Middle pharyngeal constrictor | 咽中縮肌 | 中咽縮肌 | 詞序 |
| Inferior pharyngeal constrictor | 咽下縮肌 | 下咽縮肌 | 詞序 |
| Salpingopharyngeus | 咽鼓管咽肌 | 耳咽管咽肌 | 用詞 |
| Palatopharyngeus | 腭咽肌 | 顎咽肌 | 字形（另見 HN-07） |
| Levator anguli oris | 提口角肌 | 提嘴角肌 | 用詞 |
| Lacrimal nerve | 淚腺神經 | 淚神經 | 用詞（使用者 2026-11-17：交總管按必考清單統一，另一個寫法做搜尋別名；眼眶孔資料寫「淚神經」、眼詳細模式與資訊卡寫「淚腺神經」） |
| Submandibular gland | 下頜下腺 | 頜下腺 | 用詞 |
| Pituitary gland | 腦下垂體 | 腦垂體 | 用詞 |
| Pons | 橋腦 | 腦橋 | 用詞 |
| Cerebral aqueduct | 中腦導水管 | 大腦導水管 | 用詞 |
| Tentorium cerebelli | 小腦幕 | 小腦天幕 | 用詞 |
| Lip | 唇 | 嘴唇 | 用詞 |
| Eyebrow | 眉毛 | 眉 | 用詞 |
| Epiglottis | 會厭 | 會厭軟骨 | 名稱決定檔已決定保留「會厭」 |

網站寫得更完整、可接受（不列為問題）：

| 結構 | 網站 | 必考清單 |
|---|---|---|
| Interventricular foramen | 室間孔（Monro 孔） | 室間孔 |
| Orbital／Palpebral part of orbicularis oculi | 眼輪匝肌眶部／瞼部 | 眶部／瞼部 |
| Suspensory ligament of lens | 水晶體懸韌帶 | 懸韌帶 |
| Major alar cartilage | 大翼軟骨 | 翼軟骨 |

腦 Quiz 與頭頸 Quiz 的中文名與上表相同（另有 Quiz 才有的：大腦中動脈／中大腦動脈、大腦後動脈／後大腦動脈、外側溝／側溝；Quiz 的「右下頷神經前股、後股」見 HN-07）。

#### 已知缺項分佈（`docs/required-structures/known-gaps.json`，527 項）

必考清單中需要 3D 的共 872 項，已知缺項 527 項。按類別：

| 使用者分類 | 清單類別 | 必考 | 已知缺項 |
|---|---|---|---|
| 骨 | bone 骨 | 40 | 13 |
| 骨 | landmark 骨性標記 | 108 | 101 |
| 骨 | foramen 孔、管、裂 | 41 | 35 |
| 肌 | muscle 肌肉 | 81 | 17 |
| 神經 | nerve 神經 | 95 | 48 |
| 神經 | ganglion 神經節 | 13 | 10 |
| 動脈 | artery 動脈 | 100 | 67 |
| 靜脈 | vein 靜脈 | 49 | 42 |
| 靜脈 | sinus 靜脈竇 | 20 | 8 |
| 腦 | brain 腦 | 38 | 5 |
| 眼 | eye 眼 | 31 | 7 |
| 耳 | ear 耳 | 32 | 16 |
| 其他 | space 間隙與腔 | 55 | 50 |
| 其他 | oral 口腔 | 42 | 31 |
| 其他 | fascia 筋膜 | 24 | 21 |
| 其他 | gland 腺體 | 16 | 11 |
| 其他 | lymphoid 淋巴 | 11 | 11 |
| 其他 | ligament 韌帶 | 18 | 2 |
| 其他 | cartilage 軟骨 | 13 | 4 |
| 其他 | duct 管道 | 9 | 5 |
| 其他 | other 其他 | 36 | 23 |
| **合計** | | **872** | **527** |

#### 新缺項（不在已知缺項清單，但網站上沒有 3D 模型）

現行檢查（`scripts/check-required-structures.mjs`）把「只有資訊卡」（CARD-ONLY）與「只有概念」（CONCEPT-ONLY）都算作已有，所以以下結構不在 527 項之內，但已部署網站上找不到對應的 3D 網格（比對主圖譜 3,714 件、神經模型、頸部血管、brain.glb、joints.glb、眼詳細模式的全部名稱）。依完成標準（每項要有網站模型），列為新缺項。比對以名稱為主，可能有以骨面標示或別名呈現而未比對到的，請負責工作階段逐項確認。耳詳細模式在已部署網站上仍隱藏（`MICRO_ATLAS_ENTRY.ear` 未開），所以耳的構造全部算缺。

| 分類 | 必考清單 id | 結構 | 網站現況 |
|---|---|---|---|
| 骨（骨性標記） | RS-0020 | Anterior clinoid process 前床突 | 只有腦資訊卡 |
| 骨（骨性標記） | RS-0133 | Clivus 斜坡 | 只有腦資訊卡 |
| 骨（骨性標記） | RS-0361 | Internal occipital crest 枕內隆突 | 只有腦資訊卡 |
| 骨（骨性標記） | RS-0671 | Pterion 翼點 | 只有腦資訊卡 |
| 骨（骨性標記） | RS-0713 | Sella turcica 蝶鞍 | 只有腦資訊卡 |
| 骨（孔、管） | RS-0088 | Carotid canal 頸動脈管 | 只有腦資訊卡 |
| 骨（孔、管） | RS-0542 | Opening of carotid canal 頸動脈孔 | 沒有 |
| 骨（孔、管） | RS-0248 | Foramen magnum 枕骨大孔 | 只有腦資訊卡 |
| 骨（其他） | RS-0607 | Periosteum 骨膜 | 只有腦資訊卡 |
| 骨（其他） | RS-0647 | Posterior cranial fossa 後顱窩 | 只有腦資訊卡 |
| 動脈 | RS-0054 | Ascending cervical artery 升頸動脈 | 只有腦資訊卡 |
| 動脈 | RS-0376 | Labyrinthine artery 迷路動脈 | 只有腦資訊卡 |
| 動脈 | RS-0488 | Middle meningeal artery 中腦膜動脈 | 只有腦資訊卡 |
| 動脈（相關構造） | RS-0087 | Carotid body 頸動脈體 | 只有腦資訊卡 |
| 動脈（相關構造） | RS-0091 | Carotid sinus 頸動脈竇 | 只有腦資訊卡 |
| 靜脈 | RS-0677、RS-0679 | Pterygoid (venous) plexus 翼靜脈叢 | 只有腦資訊卡 |
| 神經 | RS-0122、RS-0123 | Chorda tympani (nerve) 鼓索神經 | 沒有 |
| 神經（神經節） | RS-0912 | Vestibular ganglion 前庭神經節 | 只有腦資訊卡 |
| 腦（腦膜與腔） | RS-0200 | Dura mater 硬腦膜 | 只有腦資訊卡 |
| 腦（腦膜與腔） | RS-0606 | Periosteal layer 骨膜層 | 只有腦資訊卡 |
| 腦（腦膜與腔） | RS-0472 | Meningeal layer 腦膜層 | 只有腦資訊卡 |
| 腦（腦膜與腔） | RS-0047 | Arachnoid mater 蜘蛛膜 | 只有腦資訊卡 |
| 腦（腦膜與腔） | RS-0630 | Pia mater 軟腦膜 | 只有腦資訊卡 |
| 腦（腦膜與腔） | RS-0212 | Epidural space 硬膜外腔 | 只有腦資訊卡 |
| 腦（腦膜與腔） | RS-0763 | Subarachnoid space 蜘蛛膜下腔 | 只有腦資訊卡 |
| 腦（腦膜與腔） | RS-0102、RS-0131 | Cerebellomedullary cistern／Cisterna magna 小腦延腦池（大池） | 只有腦資訊卡 |
| 腦 | RS-0391 | Lateral aperture 外側孔 | 只有腦資訊卡 |
| 腦 | RS-0431 | Longitudinal fissure 大腦縱裂 | 只有腦資訊卡（裂隙，是否需要模型請使用者決定） |
| 腦 | RS-0536 | Olfactory bulb 嗅球 | 只有腦資訊卡（brain.glb 只有嗅神經與嗅溝） |
| 腦 | RS-0540 | Olfactory tract 嗅徑 | 只有腦資訊卡 |
| 耳 | RS-0439 | Malleus 錘骨 | 只有腦資訊卡 |
| 耳 | RS-0311 | Incus 砧骨 | 只有腦資訊卡 |
| 耳 | RS-0745 | Stapes 鐙骨 | 只有腦資訊卡 |
| 耳 | RS-0899 | Tympanic membrane 鼓膜 | 只有腦資訊卡 |
| 耳 | RS-0571 | Oval window 卵圓窗 | 只有腦資訊卡 |
| 耳 | RS-0700 | Round window 圓窗 | 只有腦資訊卡 |
| 耳 | RS-0627 | Pharyngotympanic tube 耳咽管 | 沒有 |
| 耳 | RS-0714 | Semicircular canal 半規管 | 只有腦資訊卡 |
| 耳 | RS-0715 | Semicircular duct 半規導管 | 沒有 |
| 耳 | RS-0009 | Ampulla of semicircular canal 壺腹 | 只有腦資訊卡 |
| 耳 | RS-0701 | Saccule 球狀囊 | 只有腦資訊卡 |
| 耳 | RS-0901 | Utricle 橢圓囊 | 只有腦資訊卡 |
| 耳 | RS-0136 | Cochlear duct (scala media) 耳蝸管 | 只有腦資訊卡 |
| 耳 | RS-0705 | Scala tympani 鼓階 | 沒有 |
| 耳 | RS-0706 | Scala vestibuli 前庭階 | 沒有 |
| 耳 | RS-0299 | Helicotrema 耳蝸孔 | 只有腦資訊卡 |
| 口腔 | RS-0856 | Terminal sulcus 界溝（舌） | 沒有 |
| 其他 | RS-0707 | Scalp 頭皮 | 只有腦資訊卡 |

（2026-11-16 更正：Optic canal 視神經管在眼詳細模式「眼眶的孔、管與裂」有標示，已從本表移除。）

耳 16 項全部是因為耳詳細模式尚未部署到網站；耳的 PR 合併後重新核對這 16 項（使用者 2026-11-15 指示）。

合計 48 個結構（49 個清單 id；翼靜脈叢、鼓索神經、小腦延腦池各有兩個 id）。分組：骨 10、動脈 5、靜脈 1、神經 2、腦 12、耳 16、口腔 1、其他 1。建議負責：耳由總管（耳詳細模式）；腦膜、腦池與嗅球由腦部工作階段；骨性標記、孔、頸部動脈與翼靜脈叢由頭頸模型；界溝、頭皮由總管分派。

缺項規則（使用者 2026-11-15 批准）：只有資訊卡或只有概念、沒有 3D 模型的項目一律算缺項。`check-required-structures.mjs` 目前把 CARD-ONLY 與 CONCEPT-ONLY 算作「已有」，要改為只把有 3D 網格（PRESENT、ALIAS）算已有，並把上表各項加入 `known-gaps.json`（交總管分派）。

### B01 批次編號衝突（使用者 2026-11-15 已批准）

- `docs/quiz-head-neck-card-plan.md` 的批次表：B01＝骨（14 塊頭骨），B06＝神經（28 條），B07＝神經（8 條）。
- 已合併的 #337 與登記表稱「B01 神經」：實際內容是 13 條頭頸神經，不是計劃表的 B01 骨。
- 決定：以資訊卡計劃表（`docs/quiz-head-neck-card-plan.md`）為唯一編號來源，批次名稱寫成「類別＋計劃表編號」，例如「B06 神經（第 1 部分，#337）」；#337 的 review-log 與登記表改用這個寫法；之後每批 PR 標題都用「頭頸資訊卡 B06 神經（1/2）」這類格式，避免同一編號指兩批。核對報告暫時以 PR 編號指稱（例如「#337 神經卡」）。

### 13 資訊卡（#337 神經卡、主圖譜頭頸資訊卡已核對；B02–B05 合併後即核對）

#337 的 13 張神經卡（顏面、三叉、眼、上頜、頦、頰、舌咽、迷走、舌下、下頜神經前股、後股、下齒槽、下頜舌骨肌神經）逐欄核對「來源、走向、支配範圍」：

- 錯誤 1 項：HN-02（迷走神經，右喉返神經）。
- 不完整 1 項：眼神經卡寫額神經「延續為眶上神經」，沒有提滑車上神經（額神經分成眶上與滑車上神經）。外觀小問題（Gray's Anatomy 1918；TeachMeAnatomy）。
- 用字：見 HN-07。
- 其餘 11 張未見事實錯誤（Gray's Anatomy 1918；TeachMeAnatomy；Kenhub）。

#### 主圖譜資訊卡（690 張，必考項目 252 張）

- 肌肉卡（起點、止點、神經支配、作用、血供五欄齊全）89 張逐欄核對，約 50 條肌肉：未見會令溫書學錯的必考內容錯誤。細節：
  - Spinalis cervicis 頸棘肌：卡片寫的是整條棘肌的通用附著（下胸、上腰棘突到上胸、頸棘突），不是頸棘肌本身（約 C7–T2 棘突到 C2 棘突）。不在必考清單（HN-13）。
  - Straight／Oblique part of cricothyroid 環甲肌直部、斜部：兩張卡的止點寫法相同（甲狀軟骨下緣與下角），未分開直部（止於下緣）與斜部（止於下角）（HN-14）。
- **必考結構中 98 張主圖譜資訊卡只有區域與構造類型，沒有任何內容欄**（HN-12），按類別：

| 類別 | 數量 | 結構 |
|---|---|---|
| bone | 16 | Atlas 寰椎、Axis 樞椎、Ethmoid bone 篩骨、Frontal bone 額骨、Hyoid bone 舌骨、Inferior nasal concha 下鼻甲、Lacrimal bone 淚骨、Mandible 下頜骨、Nasal bone 鼻骨、Occipital bone 枕骨、Palatine bone 顎骨、Parietal bone 頂骨、Sphenoid bone 蝶骨、Temporal bone 顳骨、Vomer 犁骨、Zygomatic bone 顴骨 |
| brain | 16 | Anterior commissure 前連合、Cerebellum 小腦、Cerebral aqueduct 中腦導水管、Corpus callosum 胼胝體、Fourth ventricle 第四腦室、Hypothalamus 下視丘、Inferior colliculus 下丘、Lateral ventricle 側腦室、Medulla oblongata 延腦、Midbrain 中腦、Occipital lobe 枕葉、Optic chiasm 視交叉、Pons 橋腦、Superior colliculus 上丘、Thalamus 視丘、Third ventricle 第三腦室 |
| artery | 13 | Anterior cerebral artery 大腦前動脈、Anterior communicating artery 前交通動脈、Anterior inferior cerebellar artery 小腦前下動脈、Anterior spinal artery 脊髓前動脈、Basilar artery 基底動脈、Costocervical trunk 肋頸動脈幹、Deep cervical artery 頸深動脈、Inferior thyroid artery 下甲狀腺動脈、Internal carotid artery 內頸動脈、Ophthalmic artery 眼動脈、Posterior communicating artery 後交通動脈、Posterior inferior cerebellar artery 小腦後下動脈、Superior cerebellar artery 小腦上動脈 |
| nerve | 13 | Anterior ethmoidal nerve 前篩神經、Frontal nerve 額神經、Infratrochlear nerve 滑車下神經、Lacrimal nerve 淚腺神經、Long ciliary nerve 長睫神經、Nasociliary nerve 鼻睫神經、Ophthalmic nerve 眼神經、Optic nerve 視神經、Posterior ethmoidal nerve 後篩神經、Short ciliary nerve 短睫神經、Supraorbital nerve 眶上神經、Supratrochlear nerve 滑車上神經、Trochlear nerve 滑車神經 |
| ligament | 6 | Common tendinous ring 總腱環、Intermediate tendon 中間腱、Pharyngeal raphe 咽縫、Pterygomandibular raphe 翼下頷縫、Stylohyoid ligament 莖突舌骨韌帶、Suspensory ligament of lens 水晶體懸韌帶 |
| muscle | 6 | Inferior pharyngeal constrictor 咽下縮肌、Middle pharyngeal constrictor 咽中縮肌、Palatopharyngeus 腭咽肌、Salpingopharyngeus 咽鼓管咽肌、Stylopharyngeus 莖突咽肌、Superior pharyngeal constrictor 咽上縮肌 |
| eye | 6 | Choroid 脈絡膜、Cornea 角膜、Eyebrow 眉毛、Iris 虹膜、Lens 水晶體、Sclera 鞏膜 |
| cartilage | 6 | Arytenoid cartilage 杓狀軟骨、Corniculate cartilage 小角軟骨、Cricoid cartilage 環狀軟骨、Epiglottis 會厭、Major alar cartilage 大翼軟骨、Thyroid cartilage 甲狀軟骨 |
| gland | 4 | Lacrimal gland 淚腺、Pituitary gland 腦下垂體、Sublingual gland 舌下腺、Submandibular gland 下頜下腺 |
| vein | 3 | Brachiocephalic vein 頭臂靜脈、Internal jugular vein 內頸靜脈、Suprascapular vein 肩胛上靜脈 |
| duct | 3 | Lacrimal canaliculus 淚小管、Lacrimal sac 淚囊、Nasolacrimal duct 鼻淚管 |
| oral | 2 | Lip 唇、Tongue 舌 |
| ganglion | 1 | Ciliary ganglion 睫狀神經節 |
| other | 1 | Trachea 氣管 |
| foramen | 1 | Interventricular foramen 室間孔（Monro 孔） |
| fascia | 1 | Tentorium cerebelli 小腦幕 |

  頭頸資訊卡工作階段正在寫 B02–B05；#337 的 13 條神經文字只在 Quiz 資訊卡（`app/quiz/card-data.ts`），主圖譜點選神經時是否顯示同一內容待功能測試確認。

### 功能測試 1–8（已部署網站；本環境沒有 GPU，用軟體繪圖，所以時間偏慢，只作相對參考）

| 項目 | 桌面 1440×900 | 手機 390×844 | console error |
|---|---|---|---|
| 1 首次載入 | 載入事件 0.9 秒、3D 畫面 4 秒出現；底部進度條 120 秒後仍未走完（軟體繪圖，請在真機確認） | 3D 畫面 4 秒出現 | 無（只有 WebGL 效能警告） |
| 2 點選高亮、資訊卡 | 正常，點選後鏡頭不移動 | 正常；排版見 HN-18 | 無 |
| 2 Focus／Isolate／Hide／Clear | 全部正常；Focus 會放大到所選構造，Isolate 只剩 1 件，Hide 後可見件數減 1 | 未逐一測 | 無 |
| 3 搜尋 | 英文名、網站中文名正常；必考清單寫法 6 個搜不到（HN-15）。頭 5 次搜尋要 5–20 秒（模型仍在載入），之後約 0.3 秒 | 正常 | 無 |
| 4 區域分頁（頭頸）、分層解剖、組織深度 | 正常；分層解剖有頭面肌肉五層與枕下三角 | 區域列見 HN-18 | 無 |
| 4 性別切換 | 頭頸畫面不出現（屬骨盆區功能，骨盆會陰核對時測） | — | — |
| 5 腦詳細模式 | 切面（矢狀、冠狀、水平）、逐層剝離、六個視角、CSF 流向八步驟都正常；搜尋確認 HN-03、HN-04、HN-10 | 可開啟，頁面無橫向捲動 | 無 |
| 6 眼詳細模式 | 剝層、切面、眼球動作（六條眼外肌、CN III／IV／VI 麻痺）、眼眶孔（視神經管、眶上裂、眶下裂、眶上孔、前／後篩孔）正常 | 未測 | 無 |
| 7 耳詳細模式 | 已部署網站上隱藏（入口未開） | — | — |
| 8 學習 | 頭頸 33 關；認識→練習→過關測驗流程正常；骨的卡片顯示「資料整理中」 | 可開啟 | 無 |
| 8 Quiz | 出題、作答、答錯顯示正確位置、提早結束、計分、「返去學」連結正常；記住設定失敗（HN-17） | 出題畫面正常 | 無 |
| 8 模擬考試 | 已部署頁面仍顯示「即將推出」（#348 合併後部署可能未完成），下次更新時重測 | — | — |

搜尋 40 個詞（第一個結果）：

| 類別 | 搜得到 | 搜不到 |
|---|---|---|
| 英文名（10） | masseter、temporalis、sternocleidomastoid、facial nerve、hypoglossal nerve、thyroid cartilage、hyoid bone、internal jugular vein | parotid gland（已知缺項）；lingual artery 只出現 lingual nerve（已知缺項） |
| 網站中文名（10） | 咬肌、顳肌、胸鎖乳突肌、顏面神經、舌下神經、甲狀軟骨、舌骨、視神經 | 腮腺（已知缺項）、頸內靜脈（網站寫內頸靜脈） |
| 必考清單寫法（10） | 腦垂體、提嘴角肌、淚神經、頜下腺 | 上咽縮肌、深頸動脈、前大腦動脈、耳咽管咽肌、橫頸動脈、腦橋 |
| 英文別名（10） | CN VII、cranial nerve XII、hypophysis（找到腺垂體）、buccinator | Adam's apple、Eustachian tube、SCM、galea aponeurotica、Circle of Willis、tympanic membrane |

### 13 資訊卡：#346（B04＋B05）核對（使用者指示合併後即核對）

#346 新增的 32 張 Quiz 資訊卡逐欄核對（10 條肌肉：鼻中隔降肌、上中下咽縮肌、顎咽肌、咽鼓管咽肌、莖突咽肌、甲杓肌、環杓後肌、環杓側肌；3 條韌帶：環甲正中韌帶、甲狀舌骨外側韌帶、聲韌帶；19 個器官結構：角膜、鞏膜、玻璃體、視網膜視部、上下瞼板、淚腺、淚小管、淚囊、鼻淚管、舌下腺、下頜下腺、甲狀軟骨、環狀軟骨、氣管、大翼軟骨、鼻中隔軟骨、總腱環、上斜肌滑車）：**未見事實錯誤**（Gray's Anatomy 1918；TeachMeAnatomy；Kenhub；OpenStax Anatomy & Physiology）。用字：卡片用「咽鼓管」，必考清單用「耳咽管」（併入 HN-11）。這些內容不會出現在主圖譜資訊卡（HN-16）。

### 層次核對：頭頸重點關係（使用者 2026-11-16 指定範圍）

方法：用網站實際載入的網格，在固定高度取 4–8 mm 厚的水平斷面，比較各構造在同一斷面的左右（x，離中線距離）與前後（z，正值向前）位置；需要時再按 4–5 mm 分格比較。只用數值，未在 3D 畫面截圖確認。依公開資料核對，請使用者核對。

| 關係 | 應有 | 模型 | 結果 |
|---|---|---|---|
| 頸動脈鞘（頸總動脈段，y 1.43–1.47 m） | 頸總動脈在內、頸內靜脈在外，迷走神經在兩者之間的後方 | 左：頸總動脈 x 16–26、頸內靜脈 x 24–28，迷走神經 z 比兩者都後；右側相同 | 正確 |
| 頸動脈鞘（分叉以上，y 1.49–1.55 m） | 同上（頸內動脈取代頸總動脈） | 頸內靜脈在動脈內側並偏前 | **錯，HN-21** |
| 頸闊肌 → 胸鎖乳突肌 → 頸動脈鞘 | 由淺到深 | y 1.44：頸闊肌 z 30、胸鎖乳突肌 z 21、頸內靜脈 z 17、頸總動脈 z 2 | 正確 |
| 舌骨下肌 | 胸骨舌骨肌在胸骨甲狀肌淺面；肩胛舌骨肌上腹在胸骨舌骨肌外側 | 胸骨舌骨肌 z 12–15 比胸骨甲狀肌 z 4–10 前；肩胛舌骨肌 x 19–25 比胸骨舌骨肌 x 9–11 外 | 正確 |
| 咬肌、下頜支、翼內肌 | 由外到內 | 咬肌 x 42–53 → 下頜支 x 35–43 → 翼內肌 x 26–35 | 正確 |
| 咬肌淺部與深部 | 淺部在外、深部在內 | 深部在外 | **錯，HN-22** |
| 舌下神經與舌骨舌肌 | 舌下神經在舌骨舌肌外側（淺面），舌動脈在其深面 | 舌下神經 x 13–16、舌骨舌肌 x 9 | 舌下神經正確；舌動脈為已知缺項，無法核對 |
| 顏面動脈與顏面靜脈 | 靜脈在動脈後方 | 顏面動脈、顏面靜脈為已知缺項 | 無法核對 |
| 顏面神經分支與腮腺 | 分支在腮腺內分出 | 腮腺為已知缺項 | 無法核對 |
| 喉返神經 | 在氣管食道溝 | 右側正確；左側偏外約 10 mm | **HN-24** |
| 椎動脈 | 經 C6–C1 橫突孔 | C3–C5 斷面上椎動脈 x 約 16 mm，位於椎骨橫突範圍內 | 正確（C6 段為另一件，未比對） |
| 前斜角肌與鎖骨下動、靜脈 | 靜脈在前斜角肌前方；動脈在其後方（前、中斜角肌之間） | 靜脈在前方正確；動脈也在前方 | **錯，HN-23** |
| 膈神經 | 走在前斜角肌前面，入胸時在鎖骨下靜脈後、鎖骨下動脈前 | y 1.45–1.46 貼前斜角肌前面；y 1.42 位於靜脈（z 16）與動脈（z −3）之間 | 正確 |
| 臂神經叢 | 根與幹在前、中斜角肌之間 | 模型只有 C5–C8 神經根近段與各束，沒有幹 | 無法核對 |
| 眶內上部 | 由上而下：額神經、提上眼瞼肌、上直肌 | 眶中段至前段（z 30–40 mm）次序正確；眶尖（z 20–25 mm）三者高度相差 1–3 mm | 正確（眶尖可接受） |

### 12 位置抽查（學習「認識」步驟，黃色標示＋淡色骨骼；預設角度與側面各一張）

| 類別 | 抽查 | 結果 |
|---|---|---|
| 骨 | 右頂骨、額骨、枕骨、右鼻骨、篩骨 | 位置正確 |
| 肌肉 | 右額肌、右顳頂肌、右降眉間肌、右皺眉肌、右顳肌 | 位置正確 |
| 神經 | 右眶上神經、右滑車上神經、右眼神經、右額神經、右上頷神經腦膜支 | 走向大致正確；其他神經同為黃色，難分辨目標（HN-25） |
| 動脈 | 右眼動脈、右內頸動脈、右外頸動脈、右椎動脈、右頸深動脈 | 位置正確 |
| 靜脈 | 右內頸靜脈（學習地圖頭頸只有這一個靜脈） | 位置正確；上段與頸內動脈內外調轉見 HN-21 |
| 韌帶與筋膜 | 帽狀腱膜、右外直肌與內直肌制止韌帶、右水晶體懸韌帶、右翼下頷縫 | 帽狀腱膜範圍與形狀有誤（HN-26）；其餘正確 |
| 關節 | 右顳顎關節盤、關節囊、外側韌帶、蝶下頜韌帶、莖突下頜韌帶 | 外側韌帶標示不在右側（HN-01 3D 證據）；其餘正確 |
| 眼與眼眶（器官結構） | 右上斜肌滑車、右總腱環、右淚腺、右上瞼板、右眼前房 | 位置正確 |
| 腦（腦學習地圖神經類） | 右眼神經、右嗅神經、右視神經、右滑車神經、右動眼神經 | 已截圖，位置未見異常 |
| 耳 | — | 耳詳細模式未部署，未抽查 |

### iPad 排版（1 倍解析度；觸控由使用者用真機測試）

| 畫面 | 橫向 1180×820 | 直向 820×1180 |
|---|---|---|
| 主圖譜頭頸、資訊卡、搜尋 | 沒有溢出或遮擋（搜尋框關閉鍵與右側工具分頁有少量重疊，不影響點按） | 區域列蓋住「Skeleton 骨骼」一行（HN-27） |
| 腦詳細模式 | 正常 | 正常 |
| 眼詳細模式 | 頂部區域列較長，右上角「學習」「Quiz」按鈕被區域列蓋住 | 返回鍵與區域列有少量重疊 |
| 學習地圖、學習關卡 | 正常 | 正常 |
| Quiz 設定 | 自動測試未能進入（找不到「頭頸」按鈕，可能是點擊範圍問題），請以真機確認 | 同左 |

### 13 資訊卡：B02–B05、B07＋B08 獨立核對（2026-11-16，只列錯誤）

範圍：#358（B02＋B03，29 張：25 條神經、睫狀神經節、5 條韌帶筋膜）、#346（B04＋B05，32 張，前已核對）、#365（B07＋B08，20 張：頸內靜脈、13 塊頭骨、5 個顳下頜關節軟組織）。逐欄對照 Gray's Anatomy 1918、TeachMeAnatomy、Kenhub、OpenStax Anatomy & Physiology。

- **未見事實錯誤**；沒有會令溫書學錯的項目。
- 用詞不一致（併入 HN-11，由總管決定統一寫法）：
  - 資訊卡寫「顳下頜關節」，網站名稱與 Quiz 寫「顳顎關節」（例如「右顳顎關節盤」）。
  - 甲狀舌骨外側韌帶內的 triticeal cartilage：#346 寫「麥粒軟骨」，#358 寫「小麥軟骨」。

### 耳 16 項缺項重新核對（耳詳細模式 #367 已部署，2026-11-16）

方法：已部署 `models/ear/ear-atlas.json`（26 件網格，右耳）與耳詳細模式頁面（`#/organ/ear`，載入無 console error；頁面列出 36 項，其中 10 項只有資訊卡）。

| 結果 | 必考清單 id | 結構 |
|---|---|---|
| **已有 3D 模型（14 項，從新缺項移除）** | RS-0439、RS-0311、RS-0745、RS-0899、RS-0571、RS-0700、RS-0627、RS-0714、RS-0715、RS-0009、RS-0701、RS-0901、RS-0705、RS-0706 | 錘骨、砧骨、鐙骨、鼓膜、卵圓窗、圓窗、耳咽管、半規管（前、外、後）、半規導管（三條）、壺腹（三個）、球狀囊、橢圓囊、鼓階、前庭階 |
| **仍缺（2 項）** | RS-0136 | Cochlear duct (scala media) 耳蝸管：只有資訊卡（選取時標示相鄰構造） |
| | RS-0299 | Helicotrema 耳蝸孔：沒有模型，也不在耳詳細模式清單 |

耳以外同一張新缺項表的相關項目：
- RS-0122、RS-0123 Chorda tympani 鼓索神經：耳詳細模式已有模型，從新缺項移除。
- RS-0912 Vestibular ganglion 前庭神經節：只有資訊卡，仍缺。

新缺項總數由 48 個結構改為 33 個（移除耳 14 項與鼓索神經）。用詞：耳詳細模式寫「咽鼓管」，必考清單寫「耳咽管」（併入 HN-11）。建議負責：耳蝸管、耳蝸孔、前庭神經節由總管（耳）決定是否補模型。

---

## 覆核已合併的修正（2026-11-16）

| 編號 | 修正 PR | 覆核方法 | 結果 |
|---|---|---|---|
| HN-01 | #374 | 已部署 `joints.glb` 與 `quiz-head-neck.json`；學習「認識」前面與右側面截圖（[截圖](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/14ed79ea68a742f1048f25fde9533f701ac7d4dc/qa-report/recheck/hn01-hn21-recheck.jpg) 上排） | **已修正**：`Lateral temporomandibular ligament.r` 中心 x −53.2 mm（病人右側），`.l` +53.2 mm；Quiz 左右兩題的範圍同步；右側面可見右顳顎外側韌帶的黃色標示在右顳顎關節。 |
| HN-21 | #375 | 已部署 `neck-vessels.json.gz` 加上載入時的位移表（`app/biomechanics-v2/jugular-align.ts`）逐層斷面；學習「認識」前面與右側面截圖（[截圖](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/14ed79ea68a742f1048f25fde9533f701ac7d4dc/qa-report/recheck/hn01-hn21-recheck.jpg) 下排，學習模式只顯示頸內靜脈本身，內外關係以數值判斷） | **頸內靜脈內外關係已修正**：y 1.45–1.55 m 每一層，頸內靜脈都在頸內／頸總動脈外側 4–11 mm、略偏後 2–5 mm，左右一致。**仍未處理**：頸動脈分叉後約 1 cm（y 1.49–1.51 m）頸內、頸外動脈中心仍幾乎重疊（相差 1–2 mm 以內），應為頸外動脈在前內側、頸內動脈在後外側；建議另列為 HN-21b，交頭頸模型。 |

依公開資料核對，請使用者核對。

---

## 覆核：使用者未審即合併的 PR（2026-11-17）

| PR | 內容 | 覆核方法 | 結果 |
|---|---|---|---|
| #384 | 穹窿體範圍 | 腦詳細模式搜尋與矢狀切面（[截圖](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/0521acf0b3ce1ad223379117ca586a057d5df0fd/qa-report/round2/384-fornix-sag.jpg)）；腦 Quiz 資料 | 清單有左、右穹窿（腳）與單一「Body of fornix 穹窿體」；腦 Quiz 的視交叉、橋腦、中腦、延腦已改為單一結構，並有穹窿體。截圖中穹窿體的標示不明顯，範圍未能目視確認。 |
| #385 | 主圖譜資訊卡共用卡片文字 | 主圖譜 117 個結構以名稱對上卡片，沒有對到不同結構；隨機抽 20 張在網站開啟（[截圖](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/0521acf0b3ce1ad223379117ca586a057d5df0fd/qa-report/round2/385-card.jpg)） | 20 張全部顯示正確結構與對應文字（其中「Right maxilla」顯示名為「Right maxillary bone」，內容正確）。 |
| #388 | 學習／Quiz 紫色高亮 | 學習「神經」第 1 關側面（[截圖](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/0521acf0b3ce1ad223379117ca586a057d5df0fd/qa-report/round2/388-learn-nerve.jpg)） | 目標神經為紫色，與其他黃色神經分得清。HN-25 已解決。 |
| #372 | 骨盆與會陰分頁 | 主圖譜「骨盆與會陰」三個子分頁（[截圖](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/0521acf0b3ce1ad223379117ca586a057d5df0fd/qa-report/round2/372-perineum.jpg)）；`docs/region-members.md`；網格比對 | 子分頁正常。**新問題 PP-03、PP-04**（見下）。 |
| #382 | 咬肌淺部／深部 | 已部署 `facial/atlas.json` 與 Quiz 資料 | 名稱已對調，淺部在外側（中心 |x| 50 mm），Quiz 同步。HN-22 已解決。 |
| #386 | 脊髓前動脈單一名稱 | 主圖譜中英文搜尋與 Focus（[截圖](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/0521acf0b3ce1ad223379117ca586a057d5df0fd/qa-report/round2/386-asa.jpg)） | 只有一項「Anterior spinal artery 脊髓前動脈」，不分左右。 |
| #387 | 用字 | 已部署 Quiz 資料與 main 原始碼 | Quiz 名稱已無「頷／腭」；腦 Quiz 英文 Left／Right 後改小寫；程式中「頷／腭」只留作搜尋別名與自動更正表。仍不一致的用字見下方 HN-28。 |

### 新問題

| 編號 | 區域 | 結構或功能 | 問題 | 證據 | 來源 | 嚴重程度 | 建議負責 |
|---|---|---|---|---|---|---|---|
| PP-03 | 會陰 | superficial perineal muscle 會陰淺肌（`FJ1450`） | 這件網格其實是外肛門括約肌的一部分：與 `FJ2548`「External anal sphincter」頂點數相同（240）、中心完全相同（x −7.4、y 842.5、z −72.4 mm），位置在肛門周圍，不在會陰中心腱前方的會陰淺橫肌位置。會陰分頁與搜尋會把它當成會陰淺肌。 | 網格逐件比對。未在 3D 畫面截圖確認。 | Gray's Anatomy 1918；TeachMeAnatomy | 會令溫書學錯 | 生殖＋內臟 |
| PP-04 | 盆底 | 尾骨肌、恥骨尾骨肌、恥骨直腸肌、外肛門括約肌（左側） | 同一結構有兩件幾乎重疊的網格（`FJ1449M`／`FJ2542`、`FJ1457M`／`FJ2545`、`FJ1458M`／`FJ2546`、`FJ1450M`／`FJ2543`），清單顯示「×3」。「M」結尾的疑為由右側鏡像再改名為左側的副本。 | 中心相差 0.4–5 mm，概念編號相同 | — | 影響使用 | 生殖＋內臟 |
| HN-28 | 全站 | 用字仍與必考清單不一致 | 使用者 2026-11-17 指示跟必考清單用詞統一：(1) 必考清單「顳顎關節」（關節）、「顳下頜韌帶」（韌帶），清單本身兩種都有，請使用者決定；資訊卡多寫「顳下頜關節」。(2) 必考清單「大腦導水管」，#387 把 CSF 頁統一為「中腦導水管」，與必考清單相反。(3) CSF 頁「蛛網膜」「蛛網膜下腔」「蛛網膜顆粒」，必考清單為「蜘蛛膜」。(4) 甲狀舌骨外側韌帶內的 triticeal cartilage：#346「麥粒軟骨」、#358「小麥軟骨」，不在必考清單，請使用者選一個。 | main 原始碼與必考清單 | FIPAT TA2（名詞對照） | 影響使用 | 總管 |

---

## 覆核 #383（HN-23 鎖骨下動脈，使用者 2026-11-17 要求）

方法：用已部署網站的模型資料（2026-11-17 13:24 UTC 抓取），套用與網站相同的載入時位移公式（`app/biomechanics-v2/subclavian-shift.ts` 的數值與中心線），每 6 mm 一段比對前後位置。分支接續：凡是在位移前與左右各 17 件跟隨部件（動脈本身加 16 個分支）相距 2 mm 以內的血管、神經、骨或肺標示，都比對位移前後的最近距離。末端件：逐個連通塊比對。未在 3D 畫面截圖確認。

| 項目 | 結果 |
|---|---|
| 位置 | **已修正**：在前、中斜角肌之間的一段（左右 \|x\| 38–56 mm），動脈 z −15.7～−4.8 mm，前斜角肌 −8.9～−3.2，中斜角肌 −25.5～−14.0，靜脈 +5.8～+17.5（正值為前方），也就是靜脈在前斜角肌前方，動脈在兩肌之間，左右一致。內側端（接主動脈弓／頭臂幹）與外側端（接腋動脈）沒有移動。 |
| 分支連續 | **沒有斷開**：真正相連的血管位移前後距離變化都在 0.15 mm 以內，包括左右椎動脈接續段、腋動脈、頭臂幹、主動脈弓、右頸總動脈、甲狀頸幹、肋頸幹、肩胛上動脈、胸廓內動脈及其下游。距離變大的只有肺內的尖段動脈與靜脈（0.3 → 最多 6.3 mm），以及肺表面的「鎖骨下動脈溝」標示（左 0.5 → 5.8 mm），這兩項在解剖上不和鎖骨下動脈相連，#383 已列為已知限制。 |
| 方塊碎片 | **原本已存在，不是 #383 造成**：左鎖骨下動脈末端件有 6 個收口塊，左胸廓內動脈末端件有 7 個，都是 37 個頂點的小塊。跟著位移的收口塊，與所屬動脈的相對距離位移前後只差 0.5 mm 以內；位置較遠的收口塊位移量是 0。來源網格沒有被 #383 修改（只在載入時位移）。左胸廓內動脈在主動脈弓前方有收口塊突出（鈎狀小片，不是方塊），見 VS-03。 |

依公開資料核對，請使用者核對。

---

## 碎片與尖刺清單（交血管平順；2026-11-17，main 含 #366）

方法：已部署網站，關閉肌肉與結締組織，各區用 Focus 放大後從前、斜後方截圖；可疑處在同一視角點選取得結構名稱。逐檔掃描網格的「分離小塊」與「細長三角形」雜訊太多（血管本來分段、末端連接件、細血管的長三角形），只作輔助，不列入清單。

| 編號 | 區域 | 位置 | 結構（點選或附近候選） | 現象 | 截圖 |
|---|---|---|---|---|---|
| VS-01 | 頸根部、左上胸後方 | 鎖骨後方、第一至第二肋附近（斜後方視角） | 附近候選：左頸深動脈、左肩胛上動脈與靜脈、左第一肋間後動脈、左肺尖段靜脈、副半奇靜脈末端件（位置 x 24–37、y 1.40–1.41 m、z −12～+1 mm） | 多條細血管末端仍呈小三角形箭頭狀尖刺（紅色動脈與藍色靜脈都有，圖中橘色圈）；#383 截圖所見的淺藍色碎片在同一區域 | [頸根部尖刺](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/2a7f782904015edea1d6e66776b18cc3136a1ecf/qa-report/fragments/hn-root-spikes.jpg)、[頸根部前面](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/2a7f782904015edea1d6e66776b18cc3136a1ecf/qa-report/fragments/hn-root-front.jpg) |
| VS-02 | 骨盆 | 直腸上方、骶骨前（骨盆器官分頁，Focus 左髂內動脈後） | Superior rectal artery 上直腸動脈（點選確認） | 與伴行靜脈多處急轉成尖角（鋸齒狀折線） | [骨盆](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/2a7f782904015edea1d6e66776b18cc3136a1ecf/qa-report/fragments/pelvis-superior-rectal.jpg) |
| VS-03 | 頸根部至上縱膈、左側 | 左胸廓內動脈越過主動脈弓前方的一段（x 17–30、y 1.377–1.397 m、z +14～+38 mm） | Left internal thoracic artery 左胸廓內動脈的末端件（`FJ1972-END`，示意件） | 3D 截圖確認（2026-11-17）：胸廓內動脈後方伸出幾片鈎狀、薄片狀的綠色小突起（選取時顯示為綠色），大部分埋入主動脈弓，不是方塊。靜脈開著時被頭臂靜脈遮住看不到，關掉靜脈（例如只看動脈）才看得到。資料上最遠一點離動脈表面約 11 mm。#383 前後位置相同（位移量 0），是末端收口本身的問題。外觀小問題，交血管平順。（先前寫的「方塊」與左鎖骨下動脈內側端突出約 5 mm 一句，是只看數據的推測，截圖沒有看到，已刪除。） | [左胸廓內動脈 4 張](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/7e8b217c1f6a440c9fa57212218faf9cc8d10082/qa-report/fragments/vs03-ita.jpg)（1 靜脈開著；2–4 關掉骨骼、肌肉、結締組織、靜脈、神經：斜前方、上方、左側） |
| — | 腹部 | 胰臟上緣、腹主動脈前 | 黃色小橢圓為 Right celiac ganglion 右腹腔神經節（示意模型），紅色為腹腔動脈幹 | 不是碎片，不列入 | [腹部](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/2a7f782904015edea1d6e66776b18cc3136a1ecf/qa-report/fragments/abdomen-overview.jpg) |

### 全站血管自動掃描（使用者 2026-11-17 要求：不想逐條自己查）

方法：已部署網站的全部 1,614 件動脈、靜脈網格（2026-11-17 15:13 UTC 抓取）。(1) 浮空碎片：每個相連塊與任何其他血管相距 2 mm 以上。(2) 尖刺：頂點比周圍一圈突出 3 倍以上。(3) 錯接：建置時加的「連接管」（末端件；12 mm 內有同類血管就補一條細管）逐條找出另一端插入哪一條血管，再按名稱分類。抽兩處用 3D 截圖確認屬實（VS-03、VS-04）。

**重掃（2026-11-17，本機最新 main，已含 #411）：** VS-04 至 VS-09 的數量不變（VS-07 頸根部、肺尖項目仍在），浮空碎片仍是 12 件。以下限制中「未含 #411」一句已不適用。

**限制：** 抓取時網站上的版本還沒有 #411（頸根部連接管改 12 邊、肺尖與第一肋間血管重做；#411 的部署被之後的部署取消，等 #407 的部署完成後才會上線），所以 VS-07 中頸根部與肺尖的項目要在新版部署後重掃。這是自動篩選，不是逐條目視；連接管另一端若沒有插入任何血管（例如 VS-03 那幾條）就不會被 (3) 抓到，所以清單不是全部。名稱相關的 139 條（多為母血管與分支，例如膕動脈接膝動脈）沒有逐條判斷。

| 編號 | 類別 | 數量 | 內容（連接管由前者接到後者） | 嚴重程度 | 建議負責 |
|---|---|---|---|---|---|
| VS-04 | 睪丸血管接到腸的血管（腹部、骨盆） | 18 條 | 右睪丸動脈 → 迴結腸動脈迴腸支（4）、上腸繫膜動脈（1）；左睪丸動脈 → 左結腸動脈升支（2）、降支（1）、乙狀結腸動脈（2）；右睪丸靜脈 → 上腸繫膜靜脈（2）、迴腸靜脈（1）、右結腸靜脈（1）；左睪丸靜脈 → 乙狀結腸靜脈（3）、下腸繫膜靜脈（1）。解剖上互不相通（睪丸動脈起自腹主動脈；右睪丸靜脈入下腔靜脈，左入左腎靜脈）。截圖：[右睪丸動脈的鈎狀連接管](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/2944b1de68ed5362ddf1868439becb5d1a6a4ef2/qa-report/fragments/vs04-testicular.jpg)（綠色為選取的右睪丸動脈，只開動脈） | 會令溫書學錯 | 血管平順 |
| VS-05 | 肝靜脈接到門靜脈（腹部） | 13 條 | 肝中靜脈及其屬支 → 左門靜脈（7）；肝右靜脈 → 右門靜脈後上段支（3）；肝右靜脈後下段屬支 → 右門靜脈（1）；左門靜脈 → 肝中靜脈及屬支（2）。肝靜脈入下腔靜脈，門靜脈入肝竇，兩者不直接相連。另有肝右靜脈屬支 → 肝動脈分支 2 條（靜脈接到動脈）。 | 會令溫書學錯 | 血管平順 |
| VS-06 | 浮空碎片（腹部為主） | 12 件 | 肝靜脈第 II、III、IV、V、VI、VIII 段的末端件與血管相距 3–14 mm（第 V 段那件 15 mm 以內沒有任何血管）；左、右臍旁靜脈各一段相距 6 mm；左腎動脈後支一小塊（約 3 mm）相距 3.4 mm；食管動脈、胸主動脈食管支各一段相距 2.2 mm。器官打開時多半在肝內看不到，關掉器官才看到。 | 外觀小問題 | 血管平順 |
| VS-07 | 肺內血管接到胸壁或體循環血管（胸腔、頸根部） | 16 條 | 左、右肺多條段靜脈 → 前肋間靜脈（10）；副半奇靜脈 → 左尖段靜脈（2）；右尖段靜脈前部 → 右頭臂靜脈（1）；左鎖骨下動脈 → 左尖段動脈（1）；右胸廓內動脈 → 右尖段動脈尖部（1）；右上段動脈內側支 → 肋間後動脈（1）。肺循環與胸壁血管不直接相連。胸腔已考完，交使用者決定是否現在處理。 | 會令溫書學錯（胸腔已考完） | 血管平順（改補接規則，全身一次修正；胸腔、四肢的截圖核對考試後逐項做） |
| VS-08 | 動脈接到靜脈 | 11 條 | 主要在下肢（膕動脈 → 膕靜脈 3、膝動脈 → 膕靜脈 2、右膕動脈 → 右脛前靜脈 1）與上肢（右前臂正中靜脈 → 右尺動脈、左旋肱前動脈 → 左旋肱前靜脈）；腹部有左腰升靜脈 → 右髂總動脈 1 條。四肢暫停到考試後。 | 影響使用 | 血管平順（改補接規則，全身一次修正；胸腔、四肢的截圖核對考試後逐項做） |
| VS-09 | 骨盆其他可疑連接 | 9 條 | 臀下靜脈 → 陰部內靜脈（左 3、右 5）；右臀下靜脈 → 右骶外側靜脈 1。兩者都是髂內靜脈的屬支，彼此不直接相通。另有右膈下動脈 → 右肋下動脈 1 條（腹部）。 | 影響使用 | 血管平順 |

**根本原因與處理（使用者 2026-11-17）：** VS-03、VS-04、VS-05、VS-07、VS-08、VS-09 都來自建置時同一條規則：「血管末端 12 mm 內有同類血管，就補一條連接管接過去」，沒有檢查兩條血管在解剖上是否相連。由血管平順修改規則，全身一次修正，不分區處理。修正後的截圖核對先做考試範圍（VS-04、VS-05、VS-06、VS-09），胸腔與四肢考試後逐項看。名稱相關的 139 條補接不逐條判斷，等規則改完後重掃一次，看還剩多少條。

尖刺：(2) 只找到 1 處明顯尖錐（右臍旁靜脈，突出約 15 mm，x −13、y 1.038 m、z +98 mm，示意件），併入 VS-06。依公開資料核對，請使用者核對。

### 新問題（資訊卡「區域」欄）

| 編號 | 區域 | 結構或功能 | 問題 | 證據 | 來源 | 嚴重程度 | 建議負責 |
|---|---|---|---|---|---|---|---|
| AB-03 | 腹部、骨盆 | 主圖譜資訊卡「REGION 區域」欄 | 腹部結構標成胸部：Abdominal aorta 腹主動脈、Celiac trunk 腹腔動脈幹、Right gastric artery 右胃動脈、Left gastric vein 左胃靜脈都寫「thorax 胸部」；Sacrum 薦骨、Left internal iliac artery 左髂內動脈寫「abdomen 腹部」（應為骨盆）。疑為按高度自動分區，邊界不準。 | 網站點選資訊卡 | Gray's Anatomy 1918；OpenStax Anatomy & Physiology | 影響使用 | 總管 |

---

## 新 PR 獨立核對（2026-11-17，只列錯誤）

已核對：#393（HN-02 迷走神經卡）、#396（HN-11／HN-28 名稱跟必考清單）、#397（上頜動脈名稱）、#395（主圖譜接上腦資訊卡文字，97 個主圖譜結構逐一比對都是同一構造）。#393、#397、#395 未見錯誤。第二輪（2026-11-17 晚）：#404（眼詳細模式文字）、#406（骨性標誌；女性版幾何未在 3D 畫面確認）、#408（HN-21b）、#409（HN-24）未見錯誤；HN-24 已修正，左喉返神經在 1.39–1.455 m 位於氣管外側壁外 1.5–2 mm、氣管後緣高度，即氣管食道溝。#411（頸根部尖刺）本輪未在 3D 畫面覆核。

| 編號 | PR | 問題 | 證據 | 來源 | 嚴重程度 | 建議負責 |
|---|---|---|---|---|---|---|
| HN-29 | #396 | Arachnoid mater、Subarachnoid space 顯示名改為「蛛網膜」「蛛網膜下腔」，必考清單用「蜘蛛膜」「蜘蛛膜下腔」（RS-0047、RS-0763，另有 RS-0046「蜘蛛膜顆粒」），與使用者「跟必考清單統一」的指示相反。另外 #396 已自行選定 HN-28 尚待使用者決定的兩項（顳顎關節／顳下頜韌帶並用、麥粒軟骨），請使用者確認。 | `app/mj-required-names.json`（#396）與 `docs/required-structures/head-neck.json` | FIPAT TA2（名詞對照） | 影響使用 | 總管 |
| HN-30 | #409 覆核時發現（#409 之前已存在） | 左、右喉返神經（Left／Right recurrent laryngeal nerve，建置時產生的示意管）上端在環狀軟骨下緣（y 1.459–1.471 m）向中線匯合並**交叉**：左側末端到 x −4～−9 mm（病人右側），右側末端到 x +8 mm（病人左側），後面看成 X 形。應各自在同側、甲狀軟骨下角（環甲關節）後方入喉，不越過中線。 | 已部署資料逐層斷面（左 y 1.455 m x +11.6 → 1.467 m x −4.1；右 1.456 m x −5.0 → 1.468 m x +7.9；左、右環杓後肌各在 x +1～+10、−11～−2）；只開神經系統的後方 3D 截圖：[喉返神經上端交叉](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/c664c5205ebb2d05227d15439996634b6bdcf636/qa-report/newpr/hn30-rln.jpg)（畫面中上方細的兩條） | Gray's Anatomy 1918；TeachMeAnatomy；Kenhub | 會令溫書學錯 | 頭頸模型 |

### 新 PR 第六輪（2026-11-21；#444 在本機 build：main＋#444 分支合在一起，只在本機，沒有推送）

| 編號 | PR | 問題 | 證據 | 來源 | 嚴重程度 | 建議負責 |
|---|---|---|---|---|---|---|
| HN-35 | #444（未合併） | 分水嶺區的定義寫反：步驟 4 說明「突然阻塞或環不完整時，同側中大腦動脈供血區最容易缺血（遠離各動脈的交界區，稱分水嶺區，最先受影響）」，容易讀成分水嶺區是「離開交界區」的地方。分水嶺區正是相鄰動脈供血區的交界帶，也是離各動脈起點最遠的區域。建議改為「各動脈供血區交界、離動脈起點最遠的地帶（分水嶺區）最先受影響」。 | `app/willis/willis-data.ts` 步驟 4 說明 | Radiopaedia；Kenhub | 會令溫書學錯 | 總管（轉交 #444 作者） |
| HN-36 | #444（未合併） | 左後大腦動脈（後交通支之後）阻塞的結果寫「可出現對側同側偏盲」，「對側」與「同側」並列，讀起來自相矛盾。建議改為「對側同向偏盲（homonymous hemianopia）」。 | `app/willis/willis-data.ts` BLOCK_CHOICES `p2-l`；[桌面截圖](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/4bb7a0aedce288597ed90fb045bf195be1a3bbbb/qa-report/willis444/desktop-block-left-p2.jpg)右欄紅框 | Kenhub；Radiopaedia | 影響使用 | 總管（轉交 #444 作者） |
| HN-37 | #444（未合併） | 阻塞後，其他供血區的血流顯示為 101–109%（例如右中大腦動脈阻塞時，右前大腦動脈供血區顯示 106%）。這是簡化計算模型的數字，不代表真的增加血流，可能令人以為側支會使血流超過正常。建議顯示上限為 100%，或在說明中註明。 | 本機逐項計算（12 個阻塞選項 × 完整環、後交通支細小）；[桌面截圖](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/4bb7a0aedce288597ed90fb045bf195be1a3bbbb/qa-report/willis444/desktop-block-left-ica.jpg) | — | 影響使用（不影響考試內容） | 總管（轉交 #444 作者） |

**#444 功能測試**（本機 `vite build` + `vite preview`；桌面 1440×900 用滑鼠；iPad 直向 820×1180、橫向 1180×820 用 Playwright 觸控模擬、1 倍解析度。**這是模擬，不等於 iPad 真機**）：

- 步驟 1–4、上一步、下一步、播放／暫停、重設視角、速度滑桿（0.2–1.6×）、「後交通支細小」與「自動切換下一步」核取方塊、12 個阻塞選項都能操作；Esc 與「關閉」都會回到腦部詳細模式（頁面標題也會還原）；再開再關正常。沒有頁面錯誤。
- 沒有元件被蓋住、被裁切或需要橫向捲動；直向轉橫向後版面正常（[iPad 直向](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/4bb7a0aedce288597ed90fb045bf195be1a3bbbb/qa-report/willis444/ipad-portrait-block.jpg)、[iPad 橫向](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/4bb7a0aedce288597ed90fb045bf195be1a3bbbb/qa-report/willis444/ipad-landscape-thin-pcoa.jpg)）。
- 左右方向正確：腦底由下往上看，病人左側在畫面右邊；阻塞左內頸動脈時，紅色叉號與「血流下降」的黃色區都在病人左側，右中大腦動脈阻塞時缺血區在病人右側外側面。
- 小問題（不影響使用）：阻塞選單高 36 點、兩個核取方塊 24 點（連文字的點按範圍已超過 44 點），低於 iPad 建議的 44 點；直向時控制列在說明文字上方，但步驟 4 說明寫「在下方選一條動脈阻塞」；步驟 4 的圖例只說明黃色與紅色，沒有說明正常供血區仍保留步驟 3 的顏色。

其餘說明文字（Willis 環的組成與位置、內頸動脈與椎動脈的走向、三條大腦動脈的供血區、各阻塞選項的側支路徑、動脈瘤好發位置）**未見錯誤**，依公開資料核對，請使用者核對。

其他 PR，**未見錯誤**（依公開資料核對，請使用者核對）：

- #449（已合併）：腹主動脈不成對分支 35 張資訊卡，逐欄核對來源、走向、分支與供應範圍。
- #455（草稿）：頸外動脈 8 條分支資訊卡（上甲狀腺、升咽、舌、顏面、枕、後耳、上頜、淺顳動脈），逐欄核對；中文名與必考清單相同（顏面動脈、後耳動脈、中腦膜動脈、副腦膜動脈、深耳動脈、橫面動脈）。另外，耳詳細模式的說明仍用「耳後動脈」「腦膜中動脈」，與必考清單不同，建議日後一併統一（不影響這個 PR）。

### 新 PR 第五輪（2026-11-18；#433 用它自己的分支在本機 build，因為它與最新 main 有衝突）

| 編號 | PR | 問題 | 證據 | 來源 | 嚴重程度 | 建議負責 |
|---|---|---|---|---|---|---|
| HN-31 | #433（未合併） | 「Angle of mandible 下頜角」英文說明寫成人的下頜角比幼兒與老人「更開」（more open），方向相反：幼兒與老年人（無牙）的下頜角較鈍，成人較接近直角。中文寫法正確，中英互相矛盾。 | `scripts/paokao-structures/head-bone-landmarks.mjs` angle of mandible 的說明 | Gray's Anatomy 1918 | 會令溫書學錯 | 頭頸模型 |
| HN-32 | #433（未合併） | 「Foramen rotundum 圓孔」中文寫「由前向後穿過蝶骨大翼」，方向相反：圓孔由中顱窩向前通到翼顎窩（英文寫法正確）。 | 同上，foramen rotundum 的說明 | Gray's Anatomy 1918；TeachMeAnatomy | 影響使用 | 頭頸模型 |
| HN-33 | #433（未合併） | 7 個中文名與必考清單不同：下頜枝（清單：下頜骨支）、大顎孔（顎大孔）、小顎孔（顎小孔）、眶上裂（上眶裂）、顳下嵴（顳下脊）、岩鼓裂（岩鼓溝）、內耳道（內聽道）。眶上裂在眼詳細模式也用同一寫法，請一併決定；另一寫法可做搜尋別名。 | 與 `docs/required-structures/head-neck.json` 逐名比對 | FIPAT TA2（名詞對照） | 影響使用 | 頭頸模型（名稱交總管統一） |

其餘**未見錯誤**（依公開資料核對，請使用者核對）：

- #433 共 36 種、72 個標示（左右各一，蝶骨體與枕骨大孔各一）全部在正確一側；相對位置合理：視神經管在眶上裂內側，圓孔在眶上裂內端下方，卵圓孔在圓孔後外側，棘孔再後外側，破裂孔在最內側，頸動脈管在其後外側，內耳道、舌下神經管、枕骨大孔依序向後；下頜窩在外耳道前方、關節結節再前，岩鼓裂在兩者之間；大顎孔在小顎孔前方；眶上孔與眶下孔在同一垂直線；頸動脈結節與環狀軟骨同高。顴弓兩段合成一個可點選結構，沒有重複名稱。其餘說明文字未見錯誤。位置以本機 build 的網格中心核對，**未逐項在 3D 畫面確認**。#433 與最新 main 有衝突（生成檔與 `scripts/check-stability.mjs`），需由負責的工作階段合併 main 後重新生成。
- #430（已合併）：31 張腸、肝膽、腎門資訊卡逐欄核對，未見事實錯誤；AB-06（胃卡毗鄰句子）已修正。
- #426 已合併，但 AB-04（18 個名稱）與 AB-05（左迷走神經卡）合併時尚未修正，仍待腹部內臟處理。

### 新 PR 第四輪（2026-11-18；本機 build：main（含 #425）＋#426＋#427，只在本機，沒有推送；#426 與 main 只有 `docs/stability-baseline.md` 衝突，本機取 main 版本只為測試）

| 編號 | PR | 問題 | 證據 | 來源 | 嚴重程度 | 建議負責 |
|---|---|---|---|---|---|---|
| AB-04 | #426（未合併） | 胃詳細模式 18 個中文名與必考清單不一致：腹腔幹（清單：腹腔動脈幹）、胃左／胃右動脈（左胃／右胃動脈）、肝總動脈（總肝動脈）、胃網膜右／左動脈（右胃網膜／左胃網膜動脈）、胃短動脈（短胃動脈）、胃後動脈（後胃動脈）、胃左／胃右靜脈（左胃／右胃靜脈）、胃網膜右／左靜脈（右胃網膜／左胃網膜靜脈）、胃短靜脈（短胃靜脈）、腸繫膜上靜脈（上腸繫膜靜脈）、門靜脈（肝門靜脈）、腹腔神經叢（腹腔叢）、脾（脾臟）、胰（胰臟）；另「幽門（幽門部）」「胃皺襞（胃褶）」比清單多了括號。同一頁的「胃」資訊卡又寫「左胃動脈、右胃網膜動脈」，前後不一。#425 的胃與十二指腸資訊卡用的是清單寫法。 | `app/organ/organs/stomach.ts`、`stomach-supply.ts`（#426）與 `docs/required-structures/abdomen.json` 逐名比對 | FIPAT TA2（名詞對照） | 影響使用 | 腹部內臟 |
| AB-05 | #426（未合併） | 左迷走神經資訊卡寫「從胸部下行到食道上段，之後轉到食道前面」。左迷走神經經主動脈弓前方、左肺根後方下行，到肺根以下的食道中下段才轉到食道前面形成食道叢，不是食道上段。 | `stomach-supply.ts` Left vagus nerve 的位置欄 | Gray's Anatomy 1918；TeachMeAnatomy | 影響使用 | 腹部內臟 |
| AB-06 | #425（已合併） | 「胃」卡毗鄰中文寫「前面隔著橫膈與前腹壁貼肝左葉」，讀起來像隔著橫膈與腹壁才貼到肝。實際上橫膈、前腹壁與肝左葉都是胃前面的毗鄰（英文版正確）。建議改為「前面鄰橫膈、前腹壁與肝左葉」。 | `app/quiz/card-data.ts` stomach 毗鄰欄 | Gray's Anatomy 1918 | 影響使用 | 總管（分派腹部資訊卡） |

其餘**未見錯誤**（依公開資料核對，請使用者核對）：

- #425 其餘 24 張胃、十二指腸資訊卡逐欄核對（位置、組成、毗鄰、血供、神經、作用），未見事實錯誤。
- #426 胃詳細模式：器官、動脈、靜脈、神經、全部五種視圖都能開，沒有頁面錯誤。前面觀中，胃底與胃大彎在病人左側，幽門在右側，門靜脈在中線右側，分區顏色與胃大彎標線位置合理（[四種視圖](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/6a403fb6ea43b2e9e95a5e4a8aca4f65ca0e352f/qa-report/newpr/round4-426-stomach.jpg)）。55 個結構的資訊卡除 AB-05 外未見事實錯誤。Quiz 胃篇未在網站上操作。
- #427 耳部動畫修正（本機觸控模擬、1 倍，直向 820×1180、橫向 1180×820）：EA-01 所有按鈕都已達 44 點以上（核取方塊 24 點，但連文字的點按範圍超過 44 點；滑桿高 28）；EA-02 展開圖不再蓋住最大振動點；EA-03 Tunnel 標籤不再被線條壓住，直向放大圖縮小，看得到 3D 畫面（[直向展開圖與柯蒂氏器](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/6a403fb6ea43b2e9e95a5e4a8aca4f65ca0e352f/qa-report/newpr/round4-427-ear.jpg)）。功能測試同上次全部通過。EA-01 至 EA-03 待 #427 合併後即解決。

### 新 PR 第三輪（2026-11-17 深夜；本機 build：main（含 #419）＋#421＋#423 合在一起，只在本機，沒有推送）

只列錯誤；以下 PR 都**未見錯誤**，依公開資料核對，請使用者核對。

| PR | 內容 | 核對方法與結果 |
|---|---|---|
| #421（未合併） | HN-30 喉返神經上端 | 已修正：左、右喉返神經全程留在同側（左 x +9.6～+17.3 mm、右 −78.5～−5.4 mm），上端在環甲關節後方附近（左 x +9.6～+12.6、右 −13.4～−9.8、z −7.6～−4.3 mm），不再交叉。[只開神經系統的後方截圖](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/6671d04d83fd2e462b2b51035018a5c5ea2ae67d/qa-report/newpr/round3-rln-neckroot.jpg)（左半張）。HN-30 待 #421 合併後即解決。 |
| #423（未合併） | PP-02、PP-03、PP-04 | PP-03、PP-04：5 件重疊網格（`FJ1450`、`FJ1450M`、`FJ1449M`、`FJ1457M`、`FJ1458M`）已從圖譜移除。PP-02：用 5 mm 方格比較，左右陰蒂腳與前庭球全部在女性提肛肌下表面以下 2.1–5.8 mm（原本最多高出 15 mm）；抬高前後，提肛肌與陰道、直腸的穿插比例相同，沒有因抬高而增加。另外：移除 `FJ1450` 後網站沒有任何「會陰淺橫肌」結構；它是必考清單要求的 3D 結構，已列在會陰缺項模型清單（會陰肌肉排定 12/1 前完成），不算 #423 的錯誤。 |
| #419（已合併） | AB-01 腎門次序 | 用網站同一套載入時位移公式計算：腎門處由前到後為腎靜脈、腎動脈、腎盂。左（距中線 30–38 mm）z 約 +0.6／−10.5／−22.5 mm；右（30–42 mm）約 +4.1／−4.1／−12.2 mm。AB-01 已解決。腎竇內較深處（距中線 42 mm 以外）靜脈與動脈前後相近，屬腎內分支，不影響腎門次序。未在 3D 畫面截圖確認。 |
| #422（未合併） | 耳說明文字 | 前庭階繞蝸軸改為「約兩圈半」，與公開資料一致。 |
| #418（未合併） | 眼詳細模式 Quiz | 只看程式與資料（題目取自眼詳細模式的結構與眼眶孔，卡片用眼詳細模式的說明文字），未見錯誤；網站上的實際操作待合併後測試。 |
| #411（已合併） | 頸根部尖刺 | 本機 build 只開動脈與靜脈，從後斜方與前斜方看頸根部：細血管末端為圓頭，沒有看到三角形尖刺（[後斜方截圖](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/6671d04d83fd2e462b2b51035018a5c5ea2ae67d/qa-report/newpr/round3-rln-neckroot.jpg)右半張）。 |

### #407 耳部聽覺傳導動畫：iPad 模擬測試（總管轉交，2026-11-17）

方法：本機最新 main（含 #407、#411）`vite build` + `vite preview`；Playwright 觸控模擬（hasTouch）、1 倍解析度，直向 820×1180、橫向 1180×820。**這是模擬，不等於 iPad 真機**，手指實際觸控仍由使用者用真機測。逐項：步驟 1–6、上一步／下一步、播放／暫停、自動切換、三條滑桿用觸控拖到頭尾、展開圖開關、開著動畫轉向、關閉後回到耳部詳細模式。截圖：[直向 4 張](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/ba932b860455e6f2dbb07a63f9ceab1a51dc9241/qa-report/ipad407/ipad-407-portrait.jpg)（步驟 1、4、6、展開圖）、[橫向 4 張](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/ba932b860455e6f2dbb07a63f9ceab1a51dc9241/qa-report/ipad407/ipad-407-landscape.jpg)、[直向展開圖](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/ba932b860455e6f2dbb07a63f9ceab1a51dc9241/qa-report/ipad407/portrait-unrolled.png)。

結果：所有按鈕與滑桿都能操作（滑桿用觸控拖動可到最小與最大值：頻率 20 Hz–20 kHz、音量 15–100%、速度 0.2–1.2×）；沒有元件被蓋住、被裁切或需要橫向捲動；轉向後版面正常；關閉後回到耳部詳細模式。只列問題：

| 編號 | 項目 | 問題 | 證據 | 嚴重程度 | 建議負責 |
|---|---|---|---|---|---|
| EA-01 | 觸控目標 | 多數按鈕高度低於 iPad 建議的 44 點：步驟按鈕 36、上一步／播放／下一步 38、右上「關閉」58×36、展開圖內「關閉」50×32、「自動切換下一步」核取方塊 13×13（連文字 103×19）；滑桿可拖動範圍高 16。手指點按容易點不中或點錯旁邊的步驟。 | 兩種方向量得的元件大小（同上方法） | 影響使用 | 總管 |
| EA-02 | 步驟 3 展開圖 | 展開圖面板蓋住右上角的「最大振動點」標籤，只露出最後一個字「z」（直向、橫向都是）。展開圖內已有「最大振動 Peak」字樣，資訊沒有缺少。 | [直向展開圖](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/ba932b860455e6f2dbb07a63f9ceab1a51dc9241/qa-report/ipad407/portrait-unrolled.png) 右上 | 外觀小問題 | 總管 |
| EA-03 | 步驟 4 柯蒂氏器放大圖 | 「Tunnel 柯蒂氏隧道」標籤被柱細胞的線條壓住，中文字不易辨認。直向時放大圖幾乎蓋住整個 3D 畫面，看不到 3D 模型上的柯蒂氏器標示（橫向正常）。 | [直向 4 張](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/ba932b860455e6f2dbb07a63f9ceab1a51dc9241/qa-report/ipad407/ipad-407-portrait.jpg) 第 2 張 | 外觀小問題 | 總管 |

步驟 1–6 說明文字順帶看過，未見事實錯誤（依公開資料核對，請使用者核對）。

---

## 覆核 #431 血管補接規則（2026-11-21，本機最新 main 已含 #431）

### 錯接連接管（我的全站掃描，與 11/17 同一方法）

| 類別 | #431 前 | #431 後 | 說明 |
|---|---|---|---|
| VS-04 睪丸血管接到腸的血管 | 18 | **0** | 已解決 |
| VS-05 肝靜脈接到門靜脈 | 13 | **0** | 已解決 |
| VS-07 肺內血管接到胸壁或體循環血管 | 16 | 1 | 剩左鎖骨下動脈 → 左尖段動脈（胸腔，考試後） |
| VS-08 動脈接到靜脈 | 11 | 9 | 8 條在四肢（膕動脈 → 膕靜脈等，考試後）；**1 條在腹部：左腰升靜脈 → 右髂總動脈**（使用者 2026-11-21：一定是錯接，交血管平順 11/27 前修） |
| VS-09 臀下靜脈接到陰部內靜脈等 | 9 | 9 | 未改：新規則把「髂內血管與骨盆分支」列為同一家族，所以容許。**使用者 2026-11-21 決定算錯接**（兩者各自流入髂內靜脈，不直接相連），交血管平順 11/27 前修，不可加例外 |
| VS-06 浮空碎片 | 12 | 12 | 未處理；使用者 2026-11-21 交血管平順 11/27 前修。**11/22 更正：** 其中肝靜脈 7 件不是幾何斷開，見下方說明；實際浮空 5 件 |
| 名稱不相關的其他補接（11/17 的 139 條） | 139 | 93 | 多為母血管與分支，未逐條判斷 |

**VS-06 更正（2026-11-22，血管平順詢問掃描方法時重新核對）：** 原掃描只納入 arterial／venous 系統。肝靜脈第 II、III、IV、V、VI（2 塊）、VIII 段的末端件（`FJ2818-END` 至 `FJ2824-END`）屬 venous，但它們的母網格 `Hepatovenous segment II…VIII`（`FJ2818` 等）在圖譜上屬 digestive，所以被漏掉。重新量：這 7 塊到各自母網格只有 0.5–1.1 mm，**不是幾何斷開**。不過畫面上確實會看到浮空：只開血管、關掉器官時，母網格隱藏，末端件留下。這是「末端件與母網格不屬同一系統」的顯示問題，已轉告血管平順。實際浮空只剩 5 件：左腎動脈後支一小塊（3.4 mm，未套用腎門載入位移）、左右臍旁靜脈各一段（約 6 mm，示意件），以及胸腔兩件食管動脈（2.2 mm，接近門檻，考試後看）。

### 四肢斷開

用專案的連續性工具（`audit-vessel-continuity.mjs --segments`，只讀）量靜止姿勢：四肢仍有 **93 處**血管與下一段之間的間隙大於管徑一半（上肢 54、下肢 39）。其中 **31 處**是 #431 移除誤接後新露出來的（上肢 19、下肢 12；#431 自報 32 處），其餘 62 處 #431 之前已存在。另有 #431 登記的動作例外 10 對、穩定度例外 8 項（極限姿勢下才出現，最大 42.7 mm：左股深靜脈 → 左髂外靜脈）。截圖：[左膝後方動脈上端截斷、肘窩正中肘靜脈末端未接上](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/5f5fbea3e7d25b5176a4c5688419a1585b71d5a0/qa-report/vessels/431-limb-gaps.jpg)。

新露出的 31 處（間隙由大到小）：

| 區域 | 血管 → 下一段 | 間隙（mm） |
|---|---|---|
| 下肢 | 左膕靜脈 Left popliteal vein → 左膝靜脈 Left genicular vein | 28.0 |
| 下肢 | 右脛後靜脈 Right posterior tibial vein → 右腓靜脈 Right fibular vein | 22.9 |
| 下肢 | 右腓靜脈 Right fibular vein → 右脛後靜脈 Right posterior tibial vein | 20.1 |
| 下肢 | 右腓靜脈 Right fibular vein → 右脛後靜脈 Right posterior tibial vein | 18.3 |
| 下肢 | 右股深動脈 Right deep femoral artery → 右股動脈 Right femoral artery | 17.7 |
| 下肢 | 左股深動脈 Left deep femoral artery → 左股深動脈穿通支 Left perforating branch of deep femoral artery | 17.6 |
| 下肢 | 穿通動脈群 Set of perforating arteries → 穿通動脈群 Set of perforating arteries | 17.5 |
| 下肢 | 左膕動脈 Left popliteal artery → 左股動脈 Left femoral artery | 17.3 |
| 下肢 | 穿通動脈群 Set of perforating arteries → 穿通動脈群 Set of perforating arteries | 14.9 |
| 下肢 | 左膝上內側動脈 Left medial superior genicular artery → 左脛前返動脈 Left anterior tibial recurrent artery | 9.8 |
| 下肢 | 左脛前靜脈 Left anterior tibial vein → 左脛前靜脈 Left anterior tibial vein | 7.6 |
| 下肢 | 左足底靜脈弓 Plantar venous arch of left foot → 蹠側蹠骨靜脈 Plantar metatarsal vein | 5.3 |
| 上肢 | 左正中肘靜脈 Left median cubital vein → 左貴要靜脈 Left basilic vein | 26.5 |
| 上肢 | 右正中肘靜脈 Right median cubital vein → 右頭靜脈 Right cephalic vein | 26.4 |
| 上肢 | 右正中肘靜脈 Right median cubital vein → 右貴要靜脈 Right basilic vein | 24.9 |
| 上肢 | 左正中肘靜脈 Left median cubital vein → 左貴要靜脈 Left basilic vein | 21.3 |
| 上肢 | 左胸肩峰動脈胸肌支 Pectoral branch of left thoraco-acromial artery → 左胸肩峰動脈幹 Trunk of left thoraco-acromial artery | 19.3 |
| 上肢 | 右胸肩峰動脈肩峰支 Acromial branch of right thoraco-acromial artery → 右胸肩峰動脈幹 Trunk of right thoraco-acromial artery | 17.9 |
| 上肢 | 右淺掌動脈弓 Right superficial palmar arterial arch → 右第一掌側總指動脈 Right first common palmar digital artery | 17.7 |
| 上肢 | 右胸肩峰動脈胸肌支 Pectoral branch of right thoraco-acromial artery → 右胸肩峰動脈幹 Trunk of right thoraco-acromial artery | 16.4 |
| 上肢 | 左正中肘靜脈 Left median cubital vein → 左貴要靜脈 Left basilic vein | 15.8 |
| 上肢 | 右旋肱前靜脈 Right anterior circumflex humeral vein → 右腋靜脈 Right axillary vein | 15.0 |
| 上肢 | 右淺掌動脈弓 Right superficial palmar arterial arch → 右尺動脈 Right ulnar artery | 13.8 |
| 上肢 | 左手背靜脈網 Dorsal venous network of left hand → 左頭靜脈 Left cephalic vein | 12.2 |
| 上肢 | 左肱深動脈中副支 Middle collateral branch of left deep brachial artery → 左肱深動脈 Left deep brachial artery | 8.0 |
| 上肢 | 左肱深動脈中副支 Middle collateral branch of left deep brachial artery → 左肱深動脈 Left deep brachial artery | 7.5 |
| 上肢 | 右骨間後動脈 Right posterior interosseous artery → 右總骨間動脈 Right common interosseous artery | 5.4 |
| 上肢 | 左骨間返動脈 Left recurrent interosseous artery → 左總骨間動脈 Left common interosseous artery | 5.1 |
| 上肢 | 右食指內側掌側固有指動脈 Medial proper palmar digital artery of right index finger → 右中指外側掌側固有指動脈 Lateral proper palmar digital artery of right middle finger | 4.5 |
| 上肢 | 左掌側掌骨靜脈 Left palmar metacarpal vein → 左橈靜脈 Left radial vein | 1.4 |
| 上肢 | 左深掌靜脈弓 Left deep palmar venous arch → 左橈靜脈 Left radial vein | 0.7 |

其中較顯眼的是主幹斷開：左膕動脈與左股動脈之間 17.3 mm、右股深動脈與右股動脈之間 17.7 mm、左膕靜脈與膝靜脈 28.0 mm、兩側正中肘靜脈與貴要／頭靜脈 21–27 mm。四肢已考完，使用者 2026-11-18 批准考試後第一優先修。

### 其他已合併 PR

- #443（胸管頸段、右淋巴管）：胸管在左側上行，於約第 7 頸椎高度拱起，終點距左靜脈角 0.7 mm；右淋巴管長 15 mm，終點距右靜脈角 1.3 mm。未見錯誤（數據核對，未在 3D 畫面截圖）。
- #433（未合併）：HN-31、HN-32 已修正，HN-33 的 7 個名稱已改成必考清單寫法；已合併 main，無衝突。HN-34（眶上裂／上眶裂兩種寫法）由 #446 處理。
- #446（未合併）：與 main 有衝突；胃詳細模式約 12 個舊名（腹腔幹、胃左動脈、肝總動脈、門靜脈、脾、胰等）未改；使用者 2026-11-21 已決定髂脊、坐骨粗隆、恥骨粗隆、第十一肋骨、第十二肋骨、陰蒂體（陰蒂海綿體）照必考清單，舊寫法留作別名，已轉交總管派回原作者。

## #761 解剖導覽覆查（2026-12-22，總管派工）

- 對象：PR #761（草稿）head `0105fea`，CI run 51160105395 的正式 build（`vite build --base /MJ_anatomy/`），本機 `vite preview`，軟體繪圖；桌面 1500×950、iPad 820×1180。路徑：學習 → 腹部 → 按章節 → 前腹壁・1/2（10 個構造）。只讀不改。
- GIF（約 10 秒）：[自動播放第 1–4 步](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d627d467536d407eeb594d54e6ac78de76f5f1b1/pr-761-qa/tour-autoplay.gif)、[第 4–10 步與最後一步](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d627d467536d407eeb594d54e6ac78de76f5f1b1/pr-761-qa/tour-layers-end.gif)。連續截圖：[桌面總覽](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d627d467536d407eeb594d54e6ac78de76f5f1b1/pr-761-qa/desktop-tour.png)（依序：第 1、2、3 步、暫停、第 4、6、8 步、最後一步、認識、練習、過關測驗、地圖）、[iPad 總覽](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d627d467536d407eeb594d54e6ac78de76f5f1b1/pr-761-qa/ipad-tour.png)、[第 2、6、8、10 步原尺寸](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d627d467536d407eeb594d54e6ac78de76f5f1b1/pr-761-qa/layers.png)。

| 項目 | 結果 |
|---|---|
| ① 進章自動播放、紫色高亮、左下名稱與「n / 10」 | 符合。標籤換頁間隔 3.0–3.9 秒（2.8 秒加上畫出結構的時間），桌面與 iPad 相同。鏡頭每步飛到下一個結構。次序與鏡頭角度見 TG-02、TG-03 |
| ② 整章載入、未輪到的隱藏、看過的留著 | **部分不符**（TG-01） |
| ③ 暫停／播放、上一步、下一步、略過 | 暫停 5 秒標籤不動，按鈕變「播放」；上一步回到 2 / 10、下一步到 3 / 10；最後一步按鈕變「開始認識」；「略過導覽」直接進認識。[暫停](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d627d467536d407eeb594d54e6ac78de76f5f1b1/pr-761-qa/desktop-paused.png)、[最後一步](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d627d467536d407eeb594d54e6ac78de76f5f1b1/pr-761-qa/desktop-last.png)、[略過](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d627d467536d407eeb594d54e6ac78de76f5f1b1/pr-761-qa/desktop-skip.png) |
| ④ 導覽後接認識 → 練習 → 過關測驗 | 符合（桌面整輪走完）；步驟列顯示「解剖導覽、認識、練習、過關測驗」四步。[認識](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d627d467536d407eeb594d54e6ac78de76f5f1b1/pr-761-qa/desktop-know.png)、[練習](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d627d467536d407eeb594d54e6ac78de76f5f1b1/pr-761-qa/desktop-practice.png)、[過關測驗](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d627d467536d407eeb594d54e6ac78de76f5f1b1/pr-761-qa/desktop-test.png) |
| ⑤ 地圖「每章開頭先看解剖導覽」 | 預設勾選；取消後進章直接是認識，沒有導覽。[關閉後](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d627d467536d407eeb594d54e6ac78de76f5f1b1/pr-761-qa/desktop-tour-off.png) |
| ⑥ 器官參考顯示（#726） | 腸、胃等器官以淡色參考出現在畫面上，看不出異常 |
| ⑦ 按類型的關卡 | 不受影響：沒有導覽，步驟列仍是三步。[按類型](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d627d467536d407eeb594d54e6ac78de76f5f1b1/pr-761-qa/desktop-type.png) |
| 頁面錯誤 | 桌面、iPad 都沒有 |

| 編號 | 區域 | 結構名稱 | 問題 | 嚴重度 | 截圖 | 建議負責 |
|---|---|---|---|---|---|---|
| TG-01 | 學習：按章節解剖導覽（桌面、iPad） | 前腹壁・1/2 | 「看過的留著」只在前幾步做到：第 3、4 步仍看得到之前的腹直肌；第 6 步（白線）起，之前的腹直肌、腹內外斜肌、腹橫肌都不在畫面，只剩肋骨、腸與目前的結構，看不出逐層疊起來。 | C | [第 6、8、10 步](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d627d467536d407eeb594d54e6ac78de76f5f1b1/pr-761-qa/layers.png)、[iPad](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d627d467536d407eeb594d54e6ac78de76f5f1b1/pr-761-qa/ipad-tour.png) | 總管（#761 作者） |
| TG-02 | 學習：按章節解剖導覽 | 前腹壁・1/2 的次序 | 說明寫「由淺到深」，實際次序是：右腹直肌 → 左腹外斜肌 → 右腹內斜肌 → 右腹橫肌 → 左錐狀肌 → 白線 → 腹直肌鞘 → 右半月線 → 右腱劃 → 右上腹壁動脈。腹直肌排在包住它的腹直肌鞘之前，也排在三層側腹肌之前，與「由淺到深」不一致。請使用者核對次序。 | A | [桌面總覽](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d627d467536d407eeb594d54e6ac78de76f5f1b1/pr-761-qa/desktop-tour.png) | 總管（章節表） |
| TG-03 | 學習：按章節解剖導覽 | 左腹外斜肌、白線、右半月線 | 部分步驟的鏡頭角度不利辨認：第 2 步從下後方斜看腹外斜肌；第 6、8 步從側面看白線與半月線（前腹壁的中線與縱線，正面看較清楚）。 | D | [第 2 步](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d627d467536d407eeb594d54e6ac78de76f5f1b1/pr-761-qa/desktop-auto-2.png)、[原尺寸](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d627d467536d407eeb594d54e6ac78de76f5f1b1/pr-761-qa/layers.png) | 總管 |

### 修正後覆查（#761 head `740eed5`，CI run 51172363792）

- 同一路徑、同一尺寸重測。GIF（約 9 秒）：[第 1–10 步](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3250ad28ea4096f6b8145c6401777b01f21c1cd0/pr-761-qa2/tour2.gif)；連續截圖：[桌面第 1–10 步](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3250ad28ea4096f6b8145c6401777b01f21c1cd0/pr-761-qa2/desktop-steps.png)、[iPad 第 1–10 步](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3250ad28ea4096f6b8145c6401777b01f21c1cd0/pr-761-qa2/ipad-steps.png)。
- 控制鍵、最後一步「開始認識」、導覽後進認識、略過、開關、按類型：仍正常；無頁面錯誤。換頁間隔 3.1–3.5 秒。
- 新次序：右淺腹壁動脈 → 左淺腹壁靜脈 → 右淺旋髂動脈 → 左淺旋髂靜脈 → 左腹外斜肌 → 右腹內斜肌 → 左髂腹下神經 → 左髂腹股溝神經 → 右腹橫肌 → 腹直肌鞘（前腹壁・1/2 共 10 個；其餘在 1/2 之後）。

| 編號 | 結果 |
|---|---|
| TG-01 | **部分改善。** 第 6 步（腹內斜肌）看得到之前的腹外斜肌，第 9 步（腹橫肌）看得到之前的腹內外斜肌。第 7、8 步（兩條神經）與第 10 步（腹直肌鞘）畫面裡看不到之前的肌肉，只剩腸、骨與目前的結構，所以「逐層疊起」只在肌肉步驟看得出來。保留為 C，請總管決定神經與鞘的步驟是否也要留著之前的肌肉。 |
| TG-02 | **已改。** 依公開資料（皮下血管在淺筋膜、三層側腹肌由外到內、髂腹下與髂腹股溝神經走在腹內斜肌與腹橫肌之間），新次序由淺到深看來合理，請使用者核對。 |
| TG-03 | **已改。** 第 2 步改為正面；白線、半月線在 1/2 之後，這次未測到；第 6、9 步仍從左前斜看，但結構清楚。 |

### 第三次覆查（#761 head `8cfff13`，CI run 51242306717，2026-12-23）

- 同一路徑、同一尺寸重測。GIF（約 10 秒）：[第 1–10 步](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/50bf22bf2a4602783dd07c416bc1d73c8544d1a3/pr-761-qa3/tour3.gif)；連續截圖：[桌面第 1–10 步](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/50bf22bf2a4602783dd07c416bc1d73c8544d1a3/pr-761-qa3/desktop-steps.png)、[iPad 第 1–10 步](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/50bf22bf2a4602783dd07c416bc1d73c8544d1a3/pr-761-qa3/ipad-steps.png)。
- 控制鍵、暫停、最後一步「開始認識」、導覽後進認識、略過、開關、按類型：仍正常；無頁面錯誤。

| 編號 | 結果 |
|---|---|
| TG-01 | **已改。** 第 7、8 步（髂腹下、髂腹股溝神經）與第 10 步（腹直肌鞘）都看得到前面的腹外斜肌、腹內斜肌、腹橫肌，桌面與 iPad 相同。 |
| TG-03 | **已改。** 第 2、8 步為正面，第 6 步為左前斜，結構都清楚。 |
| TG-04（新，C） | 從第 1 步起，畫面就有一整片淡色的腹壁肌肉（看得到腹直肌與腱劃），但腹直肌不在前腹壁・1/2，腹外斜肌也要到第 5 步才輪到。「未輪到的隱藏」因此看不出來，逐層疊起的效果被這層底圖蓋過。原因可能是這次修正把同系統的其他結構也併入畫面，請總管查明。截圖：[桌面第 1–4、7 步](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/50bf22bf2a4602783dd07c416bc1d73c8544d1a3/pr-761-qa3/desktop-steps.png)。建議負責：總管（#761）。 |

### 第四次覆查（#761 head `4ca378a`，CI run 51319797539，2026-12-23）

- 同一路徑、同一尺寸重測。GIF（約 10 秒）：[第 1–10 步](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/9758f0b8086261ada6bd9eaa4185ea69376f9357/pr-761-qa4/tour4.gif)；連續截圖：[桌面第 1–10 步](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/9758f0b8086261ada6bd9eaa4185ea69376f9357/pr-761-qa4/desktop-steps.png)、[iPad 第 1–10 步](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/9758f0b8086261ada6bd9eaa4185ea69376f9357/pr-761-qa4/ipad-steps.png)。
- 控制鍵、暫停、最後一步「開始認識」、導覽後進認識、略過、開關、按類型：仍正常；無頁面錯誤。
- TG-01、TG-03 維持已改：第 7、8、10 步看得到之前的三層側腹肌；第 2、8 步正面、第 6 步左前斜。

| 編號 | 結果 |
|---|---|
| TG-04 | **未改善。** 桌面第 1 步（剛載入時）只有血管、骨與腸，但第 2–4 步（淺層血管）畫面已有整片淡色腹壁肌肉，看得到腹直肌與腱劃、兩側斜肌；iPad 從第 1 步就有。腹直肌不在前腹壁・1/2，腹外斜肌第 5 步才輪到，所以「未輪到的隱藏」仍看不出來，與第三次覆查相同。截圖：[桌面第 2–4 步](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/9758f0b8086261ada6bd9eaa4185ea69376f9357/pr-761-qa4/desktop-steps.png)、[iPad 第 1–4 步](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/9758f0b8086261ada6bd9eaa4185ea69376f9357/pr-761-qa4/ipad-steps.png)。建議負責：總管（#761）。 |

### 第五次覆查（#761 head `9991ba4`，CI run 51338699627，2026-12-23）

- 同一路徑、同一尺寸重測，在 3D 畫面確認。GIF（約 10 秒）：[第 1–10 步](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/c2c831e41d3e55b2179b46bf3418cb443456e992/pr-761-qa5/tour5.gif)；連續截圖：[桌面第 1–10 步](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/c2c831e41d3e55b2179b46bf3418cb443456e992/pr-761-qa5/desktop-steps.png)、[iPad 第 1–10 步](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/c2c831e41d3e55b2179b46bf3418cb443456e992/pr-761-qa5/ipad-steps.png)、[第 5、6 步原尺寸](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/c2c831e41d3e55b2179b46bf3418cb443456e992/pr-761-qa5/s56.png)。
- 控制鍵、暫停、最後一步「開始認識」、導覽後進認識、略過、開關、按類型：仍正常；無頁面錯誤。

| 編號 | 結果 |
|---|---|
| TG-04 | **已改。** 第 1–4 步（淺層血管）畫面只有目前與看過的血管、骨骼與淡色器官，沒有腹壁肌肉；第 5 步腹外斜肌才出現，之後逐層疊起。桌面與 iPad 相同。 |
| TG-01、TG-03 | 不退步：第 7、8、10 步看得到之前的側腹肌；第 2、8 步正面、第 6 步左前斜。 |
| 備註 | 第 5 步（左腹外斜肌）起，畫面另一側也有一塊淡色的腹外斜肌，應是成對結構的另一側一併顯示。若設計上只要本側，請總管確認；不列為問題。 |

### #781 成對結構只顯示本側：改前改後（2026-12-24，使用者要求）

- 改前：#761 head `9991ba4`（CI run 51338699627）；改後：#781 head `b3b21f7`（CI run 51398658744）。都是正式 build，同路徑（學習 → 腹部 → 按章節 → 前腹壁・1/2）、同尺寸，第 5–10 步。
- [桌面改前改後](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/fd8d60869b38735d6d171e5f71e57faefc7d1aec/pr-781-qa/desktop-before-after.png)、[iPad 改前改後](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/fd8d60869b38735d6d171e5f71e57faefc7d1aec/pr-781-qa/ipad-before-after.png)、[GIF（改後第 4–10 步）](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/fd8d60869b38735d6d171e5f71e57faefc7d1aec/pr-781-qa/tour-own-side.gif)。

| 項目 | 結果 |
|---|---|
| 對側不淡色顯示 | 符合。改前第 5 步起，畫面另一側有淡色的右腹外斜肌；改後第 5–9 步只見本側：第 6 步右腹內斜肌前方不再蓋著右腹外斜肌，第 9 步右腹橫肌旁只留已看過的右腹內斜肌。桌面與 iPad 相同。 |
| 已看過的本側保留 | 符合：第 7、8、10 步仍看得到之前看過的左腹外斜肌、右腹內斜肌。 |
| 其他 | 控制鍵、開始認識、略過、開關、按類型正常；無頁面錯誤。腹直肌鞘（中線）第 10 步兩側照常顯示。 |

## 血流走向動畫：解剖判斷抽查與模型缺口量測（2026-12-24，總管派工）

- 對象：備份分支 `archive/blood-flow-regions`（f37011f）的 `docs/blood-flow.md`，與頭頸、胸腔、腦部、骨盆與會陰的血流資料。
- 依公開資料（Gray's Anatomy 1918、OpenStax）核對，請使用者核對。

### 一、頭頸：大腦皮質支依模型共幹接法

作者的做法：模型裡皮質支先和相鄰分支合成一條共幹，所以上游改接實際碰到的那一條。我逐條看了資料裡大腦前、中、後動脈的全部皮質支（左右兩側）。

| 接法 | 判斷 |
| --- | --- |
| 中央溝、中央前溝、中央後溝、額前、頂葉後動脈接大腦中動脈的島葉段 | ✓ 大腦中動脈的皮質支都在島葉段之後分出 |
| 頂葉前動脈接中央後溝動脈；角回支接頂葉後動脈 | ✓ 這兩對常常同一條幹，相鄰而且供應範圍相接，共幹說得通 |
| 顳極、顳前動脈、顳枕支接下終末幹；顳中支、顳後支接顳枕支 | ✓ 都屬下終末幹的分支，共幹說得通 |
| 胼胝體緣動脈接胼周動脈；楔前支接胼周動脈 | ✓ 一般記載如此 |
| 名為「胼胝體緣動脈的旁中央支」，上游卻接胼周動脈 | **可接受，建議補一句變異**：旁中央支本來就可以由胼周或胼胝體緣動脈發出。但名字寫「胼胝體緣動脈的」，接到胼周動脈時，建議在「變異」寫明（D） |
| 枕外側動脈的顳前支接同一條動脈的顳中支 | ✓ 同一條動脈的分支共幹 |
| 大腦後動脈的後內側中央支接交通後段，已註明「通常由交通前段發出」 | ✓ 變異寫得對 |

結論：沒有解剖上不可能的接法，只有上表一處建議補變異說明（D）。

### 二、胸腔

| 項目 | 資料寫法 | 判斷 |
| --- | --- | --- |
| 腰奇靜脈 | 向上流入奇靜脈；變異寫「此處由下腔靜脈後面發出，更常由右腰升靜脈或肋下靜脈發出」 | ✓ 奇靜脈的起點本來就有這兩種，方向向上正確 |
| 左上肋間靜脈 | 流入副半奇靜脈；變異寫「通常注入左頭臂靜脈，模型接在副半奇靜脈」 | ✓ 可接受。左上肋間靜脈和副半奇靜脈之間常有交通，模型這樣接時流向說得通；變異已寫明通常的去處 |
| 上膈靜脈 | 流入下腔靜脈；變異寫「通常注入奇靜脈系統，模型接在下腔靜脈」 | ✓ 可接受。變異已寫明通常注入奇靜脈系統，畫面流向依模型的實際接法 |
| 半奇靜脈、副半奇靜脈 | 都流入奇靜脈；左側上部的肋間後靜脈注入副半奇靜脈（變異） | ✓ |

結論：三項都正確或依模型接法並寫明變異，沒有錯誤。

### 三、模型缺口量測（正式建置）

- 對象：main `103455e` 的 GitHub Pages 正式建置，CI run 51625383761 的產物。
- 量法：用 node 讀取網頁實際載入的同一批模型。頸內靜脈取頸部另一組模型，並套用網頁載入時的兩項修正；其他套用網頁的三項位移。
- 計算兩個網格頂點之間的最短距離，也就是兩條血管表面最近的距離。

| 缺口 | 作者回報 | 我的量測 | 屬實 |
| --- | --- | --- | --- |
| 直竇 ↔ 左、右橫竇（竇匯處） | 約 4 公分（41.4 mm） | 41.4 mm | ✓ |
| 枕竇 ↔ 左、右橫竇 | 約 4 公分（42 mm） | 42.0 mm | ✓ |
| 下矢狀竇 ↔ 直竇 | 12.4 mm | 12.4 mm | ✓ |
| 左／右顏面總靜脈 ↔ 頸內靜脈 | 10.5／10.9 mm（約 11 mm） | 10.3／10.8 mm | ✓ |
| 左／右舌靜脈 ↔ 頸內靜脈 | 14.6／14.5 mm（約 15 mm） | 14.5／14.5 mm | ✓ |
| 左／右子宮動脈 ↔ 髂內動脈 | 40.7／42 mm（約 41 mm） | 40.8／42.0 mm | ✓ |
| 左／右子宮靜脈 ↔ 髂內靜脈 | 21.7／25.3 mm（約 22–25 mm） | 21.7／25.3 mm | ✓ |

- 七組缺口都屬實，差距在 0.2 mm 以內。差距來自量法不同：作者量中心線端點，我量表面最近距離。
- 腦部的三個竇都在腦部詳細頁的模型裡，主畫面沒有這些竇。
- 這些缺口都是模型本身的斷開，不是血流資料的錯誤。

## 神經「發出關係」清單抽查（2026-12-24，總管派工）

- 範圍：`archive/blood-flow-regions`（e9d8f25）的 `scripts/nerve-flow/origins.txt`，共 235 條「子 < 母」關係。
- 方法：全部讀過一遍，其中下列 60 條以上逐條依公開解剖資料核對：
  - 頸神經叢與頸神經後枝；
  - 臂神經叢（根、幹、股、束及全部末梢）；
  - 腰、薦神經叢；
  - 三叉神經三支與頭部自主神經節；
  - 迷走神經、膈神經；
  - 交感幹與內臟神經、腹主動脈前各神經叢。
  請使用者核對。
- 結論：絕大多數正確。下列各組都對：
  - 臂神經叢：外側束、內側束、後束的組成，各末梢的母神經，正中神經兩根；
  - 尺神經：淺支、深支、手背支，小指內側固有指神經直接出自淺支；
  - 橈神經：深支 → 骨間後神經；
  - 腓腸神經：由腓腸內側皮神經與腓總神經交通支合成；
  - 頸叢：枕小 C2、耳大與頸橫 C2–C3、鎖骨上 C3–C4、頸袢上下根、膈神經 C3–C5；
  - 頸神經後枝：枕下、枕大、第三枕神經分屬 C1、C2、C3；
  - 頭部自主神經節：岩大神經、岩深神經 → 翼管神經 → 翼顎神經節，岩小神經 → 耳神經節，睫狀神經節的動眼根，下頜下神經節掛在舌神經；
  - 交感與內臟：大、小、最小內臟神經 → 腹腔神經節、上腸繫膜神經節、主動脈腎神經節、腎神經節，上腹下神經叢 → 腹下神經 → 下腹下神經叢（另接骨盆內臟神經與薦內臟神經）。

| 編號 | 嚴重度 | 條目 | 問題 | 建議 |
| --- | --- | --- | --- | --- |
| NO-01 | C | `Roots of brachial plexus < C5…C8` | 臂神經叢由 C5 至 T1 前枝組成，清單缺 T1。下幹（C8＋T1）、內側束、尺神經、前臂內側皮神經等的上游都不會亮到 T1。 | 母節點加上第一胸神經。若沒有單獨的 T1 構造，就接到代表胸神經前枝的 `Intercostal nerves`（也就是第一肋間神經的上段）。 |
| NO-02 | D | `nerve to medial pterygoid`、`meningeal branch of mandibular nerve`、下頜神經前後股 `< Trigeminal nerve (V)` | 這幾條都出自下頜神經主幹（分前後股之前），清單跳過下頜神經，直接接三叉神經。資料裡沒有下頜神經主幹節點，所以只是簡化，方向沒錯。 | 若之後加入下頜神經主幹，改接到它。 |
| NO-03 | D | `white rami communicantes < Intercostal nerves` | 白交通支出自 T1 至 L2，清單只接胸神經，L1、L2 沒有接上。 | 可加上腰叢作為第二個母節點，或在說明註明只畫胸段。 |
| NO-04 | D | `pelvic splanchnic nerves < sacral plexus` | 骨盆內臟神經直接出自 S2–S4 前枝，不是薦神經叢的分支。目前寫法在圖上路徑相同，可以接受。 | 不必改；若有 S2–S4 前枝節點，改接前枝。 |

- 沒有發現方向倒反，也沒有母子關係接錯到另一條神經的情形。
- **覆查（同日，`archive/blood-flow-regions` 0a00f82）：** NO-01 至 NO-04 都已處理。
  - NO-01：臂神經叢根部另接胸段神經根與脊神經節，代表 T1；模型沒有獨立的 T1，檔內已寫明。
  - NO-02：加了一層沒有模型的下頜神經主幹，前股、後股、腦膜支、翼內肌神經都改接主幹。
  - NO-03：白交通支改接肋間神經、肋下神經與腰神經叢（L1、L2）。
  - NO-04：維持原樣並加上說明。
  - 四點都正確，請使用者核對。

## 「我要溫」（#794）實測（2026-12-24，總管派工）

- 版本：main a5fefa6 的程式在本機建置，題庫用 main 最近一次成功的正式建置；學習、Quiz、模擬考試的題庫檔都沒有被 #794 改動。
- 方法：
  - 先在瀏覽器存入作答紀錄，涵蓋各層級（找構造、學習關卡、打名稱、模擬考試共用的 L1～L3）、同一構造出現在兩層、成對結構左右各一，以及兩種舊格式：L2 的舊打名稱紀錄、舊「頭頸」合併區的紀錄。
  - 再開「我要溫」，按「只溫這組」與「整區重溫」實際作答，答錯與答對各一次。
  - 測桌面（1500×950）、iPad（820×1180）、手機（390×844）。三種尺寸結果相同，沒有頁面錯誤。

| 項目 | 結果 |
| --- | --- |
| ① 按區域、小組列出，與紀錄一致 | ✓ 頭 3 個（面部與咀嚼肌、口與鼻、頭部血管各 1）、頸 2 個、胸腔 2 個。同一構造在兩層只算一次；左右兩側只列一個名稱。「小組」是各區域的區段（如「胸廓骨架」），不是學習按類型的小組。 |
| ①' 舊格式紀錄 | L2 的舊打名稱紀錄 ✓ 有列出；舊「頭頸」合併區（`mj-quiz-mistakes:head-neck:…`）的紀錄 ✗ 沒有出現（見 RH-01） |
| ② 只溫這組 | ✓ 進入學習頁的重溫關卡，標題「重溫：胸廓骨架」，題數等於該組構造數，網址參數隨即清掉（重新整理不會重開）。答錯（「不會，顯示答案」）後構造留在清單；在模型上點對後，該構造左右兩側都從 L1～L3 的清單移出，其他構造不受影響。 |
| ③ 整區重溫 | ✓ 頭區 3 題，依序作答 |
| ④ 作答紀錄不遺失 | ✓ 頁面只讀紀錄，不改寫；只有在重溫中答對才移出。用過提示的打名稱判為「接近」，會記為要重溫（依程式確認，未另外在畫面上操作）。 |
| ⑥ 名稱直接 | 頁面說明、「只溫這組」「整區重溫」都照字面運作 ✓；但見 RH-02 |

- **RH-01（C）舊「頭頸」合併區的作答紀錄沒有列出。** 2026-12-09 起「頭頸」合併區改為隱藏，只保留頭、頸兩區。「我要溫」用 `orderedRegions()` 列區域，會略過隱藏的區域，所以 12-09 以前在頭頸合併區答錯的構造不出現。紀錄本身還在瀏覽器裡，沒有刪除，只是看不到。建議把 `head-neck` 的紀錄依構造位置分到頭、頸兩區顯示（可用 `viewOfPart`），或在頭頸兩區各自讀入。
- **RH-02（D）清單寫左側，題目可能問右側。** 例如清單列「左第一肋骨」，重溫卻問「右第一肋骨」。原因是一對結構只列一個名稱，出題時再隨機選邊。答錯時另一側也會加入清單；答對任一側，兩側同時移出。功能不錯，但「名稱直接」的角度，建議清單寫成不分左右的名稱（如「第一肋骨（左／右）」），或出題時固定用清單上那一側。
- **RH-03（D）手機上「返回圖譜」折成兩行。**

截圖（pr-screenshots 9a536e0，`review-hub-qa/`）：
- [桌面：我要溫](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/9a536e0cceaf7b99eb0b104bbf01586b04602930/review-hub-qa/desk-hub.png)
- [iPad：我要溫](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/9a536e0cceaf7b99eb0b104bbf01586b04602930/review-hub-qa/ipad-hub.png)
- [手機：我要溫](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/9a536e0cceaf7b99eb0b104bbf01586b04602930/review-hub-qa/phone-hub.png)
- [桌面：只溫這組開始](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/9a536e0cceaf7b99eb0b104bbf01586b04602930/review-hub-qa/desk-round.png)
- [桌面：答錯後](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/9a536e0cceaf7b99eb0b104bbf01586b04602930/review-hub-qa/desk-round-end.png)
- [手機：只溫這組](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/9a536e0cceaf7b99eb0b104bbf01586b04602930/review-hub-qa/phone-round.png)
- [桌面：整區重溫](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/9a536e0cceaf7b99eb0b104bbf01586b04602930/review-hub-qa/desk-headall.png)
- [桌面：顯示正確位置](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/9a536e0cceaf7b99eb0b104bbf01586b04602930/review-hub-qa/desk-green.png)

## #793 延伸分組第二輪、#789 快線反向測試、#790 最終覆查（2026-12-24，總管派工）

| PR | head | 結論 | 說明 |
| --- | --- | --- | --- |
| #790 CI 平行化 | ab5a418 | 通過，已合併 | 只在 site 加準備階段；Gate、分片、Pages 與 Cloudflare 步驟不變；全程約 26 分鐘（原本約 47 分鐘） |
| #789 快線 | 64a2ca6 | 測試通過，等 CI | 共 20 種刪改都會使測試失敗，包括刪掉或放寬四個工作的略過條件、改 Gate 上游清單、`!cancelled()`、Gate 只擋 failure、deploy 依賴 |
| #793 延伸分組 | f0c789f | 上一輪三點已修；新增 LG-10（C） | 三個設定頁分組一致（只選頭 5 組，只選頸 3 組，頭＋頸 5 組）；舊進度保留（頭已過關 12、進行中 2，頸已過關 6）；桌面、iPad、手機相同 |

- **做法：** 題庫用 main 最近一次成功的正式建置，它的頭頸題庫與 #787 以前的正式建置相同；程式用本 PR 的 `app/` 在本機建置。頭、頸 × 右側／兩側 × 預設／延伸全開，共 8 組，逐關列出結構名稱檢查。
- **LG-10（C）** 頭部延伸全開時，舌下腺窩、下頜下腺窩在「顱骨」，下頜舌骨肌線在「舌骨與頸部的骨」（舌骨規則比對到名稱中的 hyoid）。三者都應在「下頜骨」。
- **LG-11（D）** 頸部延伸全開時，臂神經叢三條幹與下頜下神經節併成一關；建議臂神經叢單獨一關。
- **LG-12（D）** 喉的韌帶分在兩處：「喉與咽的韌帶」只有環咽韌帶，其他喉韌帶在「韌帶與筋膜」。
- **LG-13（D）** 頸「舌骨與頸部的骨」含 5 個椎間盤。
- 截圖：pr-screenshots 6faec1b `pr-793-qa2/`。

## 神經走向分類清單抽查（2026-12-24，總管派工）

- 對象：分支 `archive/blood-flow-regions`（00bc4b3）的 `docs/nerve-direction-draft.md`（252 條）。
- 方法：抽查 85 條（表中 50 列，同類合併一列），以「未查」的為主，涵蓋總管指定的各類。依公開資料（1918 年公有領域解剖教科書、CC BY 4.0 開放解剖生理學教材）核對纖維成分，判斷分類與方向是否合理。

**判斷準則（與草稿相同）：** 運動＝中樞 → 周邊；感覺＝周邊 → 中樞；混合＝兩向；運動（內臟）只畫中樞 → 周邊；混合（內臟）含內臟運動與內臟感覺兩向。

### 抽查結果

| 結構 | 草稿分類 | 判斷 | 說明 |
| --- | --- | --- | --- |
| 交感神經幹 | 運動（內臟） | **建議改** | 見 ND-01 |
| 交感神經幹神經節 | 運動（內臟） | 合理 | 節後神經元在此；內臟感覺只穿過，不換元 |
| 上、中、下頸交感神經節 | 運動（內臟） | 合理 | 同上 |
| 交感神經幹腰段、薦交感神經幹 | 運動（內臟） | **建議改** | 同 ND-01 |
| 奇神經節 | 運動（內臟） | 合理 | |
| 白交通支 | 混合（內臟） | 合理 | 節前纖維外出、內臟感覺返回 |
| 大內臟神經 | 混合（內臟） | 合理 | 胸段節前纖維到腹腔神經節；上腹部器官的內臟感覺沿此返回 |
| 小內臟神經 | 混合（內臟） | 合理 | 同上 |
| 最小內臟神經 | 混合（內臟） | 合理 | 同上（腎） |
| 腰內臟神經 | 混合（內臟） | 合理 | 節前纖維到主動脈前神經叢；下腹與骨盆上部的內臟感覺沿此返回 |
| 薦內臟神經 | 混合（內臟） | **存疑** | 見 ND-02 |
| 骨盆內臟神經 | 混合（內臟） | 合理 | 第 2～4 薦神經的副交感節前纖維；骨盆器官的內臟感覺沿此返回 |
| 腹腔神經節、上腸繫膜神經節 | 運動（內臟） | 合理 | 交感在此換元，副交感與內臟感覺只穿過 |
| 主動脈叢、上腹下神經叢、下腹神經、下腹下神經叢 | 混合（內臟） | 合理 | 神經叢同時有外出的自主纖維與返回的內臟感覺 |
| 迷走神經 | 混合 | 合理 | 咽喉肌運動、副交感節前、一般感覺與內臟感覺 |
| 前、後迷走神經幹，食道神經叢 | 混合（內臟） | 合理 | 腹部段只剩副交感與內臟感覺 |
| 上喉神經 | 混合 | 合理 | 外支運動、內支感覺 |
| 喉返神經、下喉神經 | 混合 | 合理 | 環甲肌以外的喉內肌，與聲帶以下的黏膜感覺 |
| 舌咽神經 | 混合 | 合理 | 莖突咽肌、咽與舌後部感覺、味覺、副交感 |
| 小岩神經 | 運動（內臟） | 合理 | 舌咽神經的副交感節前纖維，到耳神經節 |
| 顏面神經 | 混合 | 合理 | |
| 顏面神經顳支、顴支、下頜緣支、頸支 | 運動 | 合理 | 表情肌運動支 |
| 大岩神經 | 混合 | 合理 | 副交感節前（到翼顎神經節）加軟顎味覺 |
| 深岩神經 | 運動（內臟） | 合理 | 上頸交感神經節的節後纖維 |
| 翼管神經 | 混合 | 合理 | 由大岩神經與深岩神經合成 |
| 膝狀神經節 | 感覺 | 合理 | 是顏面神經的感覺神經節，不是自主神經節 |
| 三叉神經感覺根 / 運動根 | 感覺 / 運動 | 合理 | 運動根只加入下頜神經 |
| 眼神經、上頜神經 | 感覺 | 合理 | |
| 下頜神經前股 | 混合 | 合理 | 咀嚼肌運動支加頰神經 |
| 頰神經 | 感覺 | 合理 | 與顏面神經頰支不同（後者為運動） |
| 舌神經 | 感覺 | 合理 | 依草稿第 8 點，中途加入的鼓索不改變分類 |
| 耳顳神經 | 感覺 | 合理 | 同上（到腮腺的分泌纖維） |
| 頦神經 | 感覺 | 合理 | |
| 深顳神經、翼外肌神經、翼內肌神經 | 運動 | 合理 | |
| 短睫神經 | 混合 | 合理 | 副交感與交感節後纖維外出，眼球感覺返回 |
| 舌下神經 | 運動 | 合理 | |
| 副神經、副神經脊髓根 | 運動 | 合理 | |
| 頸神經袢與上、下根 | 運動 | 合理 | 舌骨下肌群；上根是走在舌下神經內的第一頸神經纖維 |
| 第二至第八頸脊神經後支 | 混合 | 合理 | 頸後肌與皮膚 |
| 胸脊神經後支 | 混合 | 合理 | |
| 枕下神經（第一頸脊神經後支） | 運動 | 合理 | |
| 枕大神經 | 感覺 | 合理 | 以皮支為主（途中有到頭半棘肌的細支），依草稿第 7 點的反向原則 |
| 第三枕神經、耳大神經、橫頸神經、鎖骨上神經 | 感覺 | 合理 | 皮神經 |
| 內側前臂皮神經前支、外側前臂皮神經、股後皮神經前／後根、腓腸神經、足背外側皮神經 | 感覺 | 合理 | 皮神經（皮神經都帶到汗腺與血管的交感節後纖維，「含自主神經」欄的「—」已註明不代表沒有） |
| 生殖股神經生殖支 | 混合 | 合理 | 提睪肌運動加外陰皮膚感覺 |
| 生殖股神經股支 | 感覺 | 合理 | |
| 陰部神經 | 混合 | 合理 | |
| 陰蒂背神經、後陰唇神經 | 感覺 | 合理 | |
| 正中神經掌側總指支 | 混合 | 合理 | 帶到第一、二蚓狀肌的運動纖維 |
| 尺神經淺支 | 混合 | 合理 | 掌短肌 |

結論：85 條中 81 條合理；3 條建議改分類（ND-01：交感神經幹、交感神經幹腰段、薦交感神經幹）；1 條存疑（ND-02：薦內臟神經）。

### 問題

- **ND-01（C）交感神經幹與第 2 點、第 3 點不一致。** 草稿說內臟感覺纖維「經白交通支與後根進入脊髓」，所以把白交通支與大、小、最小、腰內臟神經都標成混合（內臟）。但這些內臟感覺纖維在內臟神經與白交通支之間，必定沿交感神經幹上下走（草稿自己也寫「內臟感覺只是通過」）。只要「通過」就算混合，交感神經幹本身也該是混合（內臟）。
  - 建議：交感神經幹、交感神經幹腰段與薦段改為混合（內臟）。
  - 神經節（交感神經幹神經節、頸交感神經節、腹腔神經節等）是換元的地方，維持運動（內臟）。
  - 這樣「幹與神經畫兩向、節只畫外出」，與第 3 點、第 5 點同一原則。
- **ND-02（D，存疑）薦內臟神經。** 薦內臟神經是薦段交感幹神經節發出的節後纖維，到下腹下神經叢。骨盆器官的內臟感覺，公開資料記載的路線是：
  - 經骨盆內臟神經回到第 2～4 薦段；
  - 或經下腹神經、腰內臟神經回到胸腰段。
  
  沒有查到經薦內臟神經返回的記載。依草稿「查不到就不加」的原則，建議先標運動（內臟）；查到再改。
- **ND-03（D）名稱不一致。** 同一份清單裡，「大岩神經」「小岩神經」與決定第 2 點的「岩大神經」並存；「翼顎神經節」「翼顎神經」與網站學習關卡已用的「翼腭窩」用字不同。依規則，中文名一律跟網站現有用詞，實作前請統一。
- **補充（不影響分類）：** 「Communicating branch of nasociliary nerve with ciliary ganglion」的中文名寫成「鼻睫神經」，與母神經同名，草稿已註明實作時要補。

## #732 椎前筋膜第二輪、#790 CI 平行化重審、#793 延伸分組修正覆查（2026-12-24，總管派工）

詳細結果在各 PR 的留言，這裡只列結論。

| PR | 結論 | 未決事項 |
| --- | --- | --- |
| #732 椎前筋膜第二輪（第二類） | 正式 build（b5ce95f）實測：連續薄片、兩側在斜角肌處最寬、上緣沿顱底、第 7 頸椎以下平順收窄、沒有尖底或平底、沒有看到浮空；桌面、iPad 都拍了 | 穿模只能從 Quiz 的淡化視圖判斷；正面輪廓左右對稱、像花瓶，請使用者在正面圖判斷是否接受 |
| #790 CI 平行化（41958e0） | workflow 結構六項通過（Gate 上游含 site；跳過不算通過；快線不會誤判；Pages 與 Cloudflare 步驟與 main 逐行相同；deploy 不變；快線不能自選） | **CI-01（B）** motion job 失敗：test-joint-anatomy 讀 `.sites-runtime/mj-part-regions.mjs`，這個檔案由 check 清單第 106 步產生。平行化後 motion 沒有它，是隱藏的次序依賴。修好、CI 全綠前不可開 auto-merge |
| #793 延伸分組修正（7eebac4） | 預設範圍不變、舊進度保留、EG-02 已修、學習與 Quiz 隱藏 0 題的組、已存的空組仍可關閉、LG-08 大致修好；桌面、iPad、手機相同 | **EG-03（C）** 模擬考試頁沒有傳 counts，頸仍顯示 0 題的兩組；**LG-09（D）** 延伸全開時：「眼眶與眼球＋…」三關混入斜方肌項部起點與腭咽弓；「其他骨」都是顱骨標誌（頦隆凸、頦結節屬下頜骨）；「其他器官結構」可歸到鼻、口腔；頸「關節」只有環咽韌帶（是韌帶）；頭「其他神經」是腦室脈絡叢（不是神經，建議移出神經類）；頸「其他神經」是臂神經叢三幹（建議改名「臂神經叢」） |

截圖：#732 在 pr-screenshots `e4a3e49` 的 `pr-732-qa/`，#793 在 `2161bbf` 的 `pr-793-qa/`。

## 頭、頸延伸範圍分組（#787）與按類型重分組（#792）覆查（2026-12-24，總管派工）

### #787 延伸範圍分組（main 1b8f8ad，已合併）
依正式 build 的頭頸題庫，用合併後的程式計算各組題數（雙側、全部類型）：

| 項目 | 頭 | 頸 | 結果 |
| --- | --- | --- | --- |
| 預設（全關）題數，合併前 | 386 | 219 | — |
| 預設（全關）題數，合併後 | 386 | 219 | 通過，與合併前相同 |
| 骨性結構 | +182 | +2 | |
| 口腔 | +40 | +0 | 見 EG-01 |
| 鼻腔 | +10 | +1 | |
| 脊柱與頸後 | +29 | +41 | |
| 其他 | +85 | +19 | |
| 五組加總 | 346 | 63 | 通過，等於延伸結構總數，每個延伸結構只屬一組 |
| 全開 | 732 | 282 | 通過，等於合併前「包括延伸範圍」打開時的題數 |

- **EG-01（D）** 頸的「口腔」組沒有任何結構（+0），打開後題數不變，使用者會以為開關沒有作用。建議頸的設定不顯示空的組，或在組名旁顯示題數。
- **EG-02（D）** 頸的「椎動脈溝」（Groove for vertebral artery，寰椎上的骨面標誌）歸在「骨性結構」，沒有歸在「脊柱與頸後」；頭的寰椎各部則歸在「脊柱與頸後」，兩處不一致。
- 「其他」組（頭 85 個）主要是眼球各層、淚道、眼瞼板與部分動脈，與說明「眼球、淚道、喉的韌帶、咽的細部等」相符。

### #792 按類型重分組（PR head 6fa817b，第一類）
逐關列出結構、檢查每關所屬小組（右側、預設範圍，另測雙側與五組全開）：

| 檢查 | 結果 |
| --- | --- |
| 每關只屬一個小組 | 通過；太小的小組與相鄰小組合併，名稱寫成「A＋B」 |
| 沒有「A～B」與「B～A」 | 通過，四種設定都沒有「～」 |
| 名稱不重複 | 通過 |
| 太大的小組切成 1/2、2/2 | 通過（例如顏面表情肌 1/2、2/2，三叉神經的分支 1/3～3/3，孔與管 1/3～3/3） |
| 每關約 6～10 個 | 大致符合；頭最多 12 個（腦神經、鼻與鼻竇等），最少 4 個；頸最少 3 個（頸部三角、靜脈） |
| 肌肉七組 | 通過：顏面表情肌、咀嚼肌、眼外肌、舌肌與軟顎肌、咽肌與喉肌、頸前肌、頸外側與頸深層肌，次序由淺到深 |
| 頭 / 頸關卡數 | 頭 28 關、頸 17 關（預設範圍）；五組全開時頭 56 關、頸 22 關 |

覆查中發現、作者已修正的問題（9e56e31 → e4d9239 → 6fa817b）：

| 編號 | 問題 | 修正後 |
| --- | --- | --- |
| LG-01 | 頭「頸部的神經」收進深顳神經、岩大／岩小／岩深神經、翼管神經、膝狀神經節、翼內外肌神經、咬肌神經 | 這些分到「三叉神經的分支」與「顏面神經的分支與副交感神經節」 |
| LG-02 | 頭「下頜骨＋舌骨與頸部的骨」含後鼻孔、硬顎 | 後鼻孔、硬顎歸到顱骨 |
| LG-03 | 頭「眼眶的結構＋喉、氣管與咽後間隙」實際是顱窩、扁桃體、顳下窩、翼腭窩 | 另設「扁桃體」「顱窩」「顳下窩與翼腭窩」 |
| LG-04 | 頸「孔與管」實際是頸部三個三角 | 改名「頸部三角」 |
| LG-05 | 頸「頸內動脈、眼動脈與椎動脈」含喉上動脈、環甲動脈（甲狀腺上動脈的分支） | 歸到「頸部動脈與頸外動脈分支」 |
| LG-07 | 頸地圖第一關「顱骨」內容是甲狀軟骨上角、甲狀切迹、甲狀軟骨斜線、喉結 | 改為「甲狀軟骨的標誌」；骨分組不再設「其餘全收」 |

仍待決：
- **LG-06（D，存疑）** 頸「頸前肌」含胸鎖乳突肌。依公開資料，胸鎖乳突肌是頸前三角與頸後三角的分界，常與頸外側肌群一起講；它應該放在頸前肌還是頸外側肌群，以使用者給的分組為準，請總管對照。
- **LG-08（C）** 打開延伸範圍分組後，各類型「其他…」接住的延伸結構，會再與前一個小組合併成名稱不符的關。例如頭五組全開時出現「喉與氣管＋咽後間隙＋其他器官結構・1/5～5/5」（36 個），內容是眼球各層、牙齒、舌、唇、鼻軟骨，沒有喉也沒有氣管。另外「其他骨・1/3～3/3」收了頭頂、矢狀竇溝、眉弓、前床突、雞冠等顱骨標誌，應歸在「顱骨」；「其他神經」收了 C1～C5 脊神經與後支，可歸在「頸部的神經」或另設一組。預設範圍（全關）沒有這個問題。建議延伸結構也依小組規則歸組，或者讓「其他…」不再與前一組合併。

舊進度遷移實測：
- 做法：在合併前的正式 build（b3b21f7）寫入舊格式的 localStorage 進度：
  - 頭：骨 1～3、肌肉 1～6、神經 1～2 已過關，神經 3 進行中；
  - 頸：肌肉 1～6 已過關；
  - 需重溫：頭 3 個、頸 2 個（Quiz 錯題）。
- 再換成 #792 的程式（6fa817b 在本機 build，模型與題庫資料用同一份正式 build；#792 沒有改資料）重新載入。

| 項目 | 改前 | 改後 | 結果 |
| --- | --- | --- | --- |
| 頭：骨 | 骨 1～3 已過關 | 顱骨 1/2、2/2、下頜骨＋舌骨與頸部的骨 已過關 | 通過 |
| 頭：肌肉 | 肌肉 1～6 已過關 | 肌肉七組的 8 關全部已過關 | 通過 |
| 頭：神經 | 神經 1～2 已過關、神經 3 進行中 | 眼眶的神經 1/2、2/2 已過關；腦神經、三叉神經的分支 1/3 進行中 | 通過（依 80% 規則） |
| 頸：肌肉 | 肌肉 1～6 已過關 | 肌肉 6 關全部已過關 | 通過 |
| 需重溫 | 頭 3、頸 2 | 頭 3（分在兩關）、頸 2 | 通過，沒有遺失 |
| 舊紀錄 | — | 舊鍵保留，另加遷移標記（每個範圍一次） | 通過 |

桌面（1500×950）、iPad（820×1180）、手機（390×844）三種尺寸結果相同，都沒有頁面錯誤。

#787 三處設定頁實測（同一個 build）：
- 學習、Quiz 自選範圍、模擬考試三處，都顯示「包括延伸範圍（頭、頸）」與同樣五組、同樣說明，預設全關。
- 學習頁的頭逐組打開：28 → 40 → 44 → 46 → 49 → 55 關；全部關回後回到 28 關。三種尺寸相同。
- 模擬考試另有一行說明「頭、頸另可個別加入延伸範圍的分組（預設全關）」。

截圖：
- 舊進度：頭 [改前](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/77e79706af41dd0fe53ee968233267c0f415027f/extgroups-qa/desk-inject-head.png)／[改後](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/77e79706af41dd0fe53ee968233267c0f415027f/extgroups-qa/desk-read-head.png)；頸 [改前](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/77e79706af41dd0fe53ee968233267c0f415027f/extgroups-qa/desk-inject-neck.png)／[改後](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/77e79706af41dd0fe53ee968233267c0f415027f/extgroups-qa/desk-read-neck.png)；[iPad 改後](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/77e79706af41dd0fe53ee968233267c0f415027f/extgroups-qa/ipad-read-head.png)、[手機改後](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/77e79706af41dd0fe53ee968233267c0f415027f/extgroups-qa/phone-read-head.png)
- 分組開關：[學習五組全開](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/77e79706af41dd0fe53ee968233267c0f415027f/extgroups-qa/desk-learn-allon.png)、[Quiz 桌面](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/77e79706af41dd0fe53ee968233267c0f415027f/extgroups-qa/desk-quiz.png)、[模擬考試 iPad](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/77e79706af41dd0fe53ee968233267c0f415027f/extgroups-qa/ipad-exam.png)、[Quiz 手機](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/77e79706af41dd0fe53ee968233267c0f415027f/extgroups-qa/phone-quiz.png)

說明：#792 的程式是本機 build，因為 CI 的 build 一直被新推送取消；之後的正式 build 若結果不同，再補記。

## 血流走向動畫：iPad 與手機實測（2026-12-24，總管派工）

- 對象：main `58785e8`（#749 合併）的正式 build（CI run 51379075232），本機 `vite preview`，軟體繪圖。裝置：iPad 直向 820×1180、iPad 橫向 1180×820、手機 390×844（觸控）。只讀不改。
- 目前只有腹部有資料，所以面板沒有「區域」選單；「由哪裡開始」有 188 條（動脈 106、靜脈 82）。
- GIF（約 10 秒）：[iPad 直向](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3188b38aa606ef93bdc066529e66362a0374b752/flow-mobile-qa/flow-ipad.gif)、[手機](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3188b38aa606ef93bdc066529e66362a0374b752/flow-mobile-qa/flow-phone.gif)。連續截圖：[iPad 直向](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3188b38aa606ef93bdc066529e66362a0374b752/flow-mobile-qa/ipad-sheet.png)（面板、開啟、暫停、只看動脈、只看靜脈、由腹主動脈開始、由門靜脈分支開始、面板底部）、[iPad 橫向](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3188b38aa606ef93bdc066529e66362a0374b752/flow-mobile-qa/ipadL-sheet.png)、[手機](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3188b38aa606ef93bdc066529e66362a0374b752/flow-mobile-qa/phone-sheet.png)。

| 項目 | 結果 |
|---|---|
| ① 版面是否擋住模型 | iPad 直向、橫向：面板在左側（占畫面 26%／17%），不擋模型。手機：系統面板占畫面 38%，開著時蓋住模型中央（FL-01）。 |
| ② 觸控尺寸（實測） | 暫停／播放、重新開始、全部／只看動脈／只看靜脈：高 44 px，符合。開關本體 34×20 px，但整列（含文字）44 px 高都可點，可以接受。速度滑桿高 16 px、「由哪裡開始」選單高 40 px，低於 44 px（FL-03）。 |
| ③ 控制項 | 三種裝置都可用：暫停後按鈕變「播放」，再按回「暫停」；速度用方向鍵可到 3×，點滑桿左端得 0.25×、點 40% 處得 1×；三個顯示鈕切換正常（`aria-pressed` 隨之改變）；「由哪裡開始」選腹主動脈、門靜脈分支都會重新由該處流動。 |
| ④ 卡頓 | 軟體繪圖下每秒約 2.5–3.8 幀，不能代表實機。相對比較：開啟動畫播放時 3.0 幀、關閉時 2.5 幀、暫停時 5.4 幀，開啟動畫沒有變慢。三種裝置都沒有頁面錯誤、沒有重新載入或當掉。 |
| ⑤ 中英標籤 | 面板內沒有文字被截或重疊；「全部／All」等按鈕中英兩行都在按鈕內。「由哪裡開始」選單因名稱長（最長 70 字元）只顯示前段，屬選單正常行為。iPad 橫向最後一行說明被截（FL-04）。 |
| ⑥ 區域與動脈／靜脈／全部 | 腹部：全部、只看動脈、只看靜脈都會顯示對應血管並流動；其他區域沒有資料，面板不出現區域選單。 |

| 編號 | 裝置 | 步驟 | 現象 | 位置 | 嚴重度 | 截圖 | 建議負責 |
|---|---|---|---|---|---|---|---|
| FL-01 | 手機 390×844 | 按「Systems｜系統」→ 開「血流走向」 | 系統面板（300×422 px）蓋住畫面中央，看不到流動；要按右上角 × 關閉面板才看得到（關閉後動畫照常播放）。建議開啟後自動收起面板，或改為底部半高。 | 系統面板 | D | [開啟時](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3188b38aa606ef93bdc066529e66362a0374b752/flow-mobile-qa/phone-2-on.png)、[關閉面板後](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3188b38aa606ef93bdc066529e66362a0374b752/flow-mobile-qa/phone-8-closed.png) | 血流走向動畫 |
| FL-02 | iPad 直向、橫向、手機 | 開「血流走向」 | 鏡頭仍是全身，腹部血管只占畫面一小塊，要自己放大才看得清流動。建議開啟時鏡頭移到該區域（腹部）。 | 3D 畫面 | D | [iPad 直向](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3188b38aa606ef93bdc066529e66362a0374b752/flow-mobile-qa/ipad-detail.png) | 血流走向動畫 |
| FL-03 | 三種裝置 | 拖速度滑桿、點「由哪裡開始」 | 速度滑桿可觸控高度 16 px、選單 40 px，低於 44 px，手指不易對準。 | 血流面板 | D | [iPad 直向](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3188b38aa606ef93bdc066529e66362a0374b752/flow-mobile-qa/ipad-detail.png) | 血流走向動畫 |
| FL-04 | iPad 橫向 1180×820 | 開「血流走向」 | 血流區塊在系統面板內另有一層捲動（內容 406 px、可視 372 px），最後一行「示意動畫：只表示方向與先後……」只露出上半。 | 血流面板底部 | D | [截圖](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3188b38aa606ef93bdc066529e66362a0374b752/flow-mobile-qa/ipadL-clipped.png) | 血流走向動畫 |
| FL-05 | 手機 | 任何畫面 | 右下角的狐狸圖示蓋住「Tools｜工具」與「Systems｜系統」按鈕的文字（全站，不只血流動畫）。 | 底部按鈕列 | D | [截圖](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3188b38aa606ef93bdc066529e66362a0374b752/flow-mobile-qa/phone-2-on.png) | 效能與版面 |

## 資訊卡抽查：#755、#767（2026-12-24，總管派工）

- 方式：讀 PR 分支的 `app/quiz/card-data.ts`、`scripts/paokao-structures/face-veins.mjs` 新增或改動的欄位（不開瀏覽器），依公開資料（Gray's Anatomy 1918、OpenStax）核對內容；同時看是否用自己的話、有無頁碼或筆記用語、有無編造的分支、變異是否註明。兩個 PR 新增欄位都不多，所以全部看過，不只抽樣。
- 結果：#755 9 項（臂神經叢上、中、下幹，前脊髓動脈，5 條面部靜脈的引流範圍）、#767 33 項（彈性圓錐、頸神經叢與三叉神經各分支的「主要分支」、6 條咽肌的「血液供應」、下頜骨、舌骨、顴骨、下鼻甲的「附著肌肉」）。依公開資料核對，絕大多數相符；沒有頁碼或筆記用語；「沒有具名分支」的寫法用在真正的終末支，沒有編造分支；後篩神經註明「部分人缺如」。各 PR 的問題都少於 3 項，不必整份重查。

| 編號 | PR | 結構 | 欄位 | 現在的寫法 | 問題 | 依公開資料 | 建議 |
|---|---|---|---|---|---|---|---|
| IC-01 | #755 | 臂神經叢下幹 | 走向 | 「位於鎖骨下動脈後上方並貼近第一肋」 | 下幹躺在第一肋上，位於鎖骨下動脈（第三段）的正後方；「後上方」是上幹、中幹的位置。總管要求的寫法是「後方」。 | 下幹在第一肋上、鎖骨下動脈後方 | 改為「位於鎖骨下動脈後方，貼近第一肋」（英文 behind the subclavian artery） |
| IC-02 | #767 | 枕小神經 | 主要分支 | 「終末皮支，沒有具名分支」 | 一般記載枕小神經有一條耳支，分布耳廓背面上部；說「沒有具名分支」不夠準。 | 枕小神經發出耳支到耳廓上部背面 | 改為「耳支（耳廓背面上部）與分布耳後、枕外側頭皮的皮支」 |
| IC-03 | #767 | 下鼻甲 | 附著肌肉 | 「以上緣接上頜骨、顎骨與篩骨」 | 同一張卡的「相關關節」寫了四塊骨（含淚骨），這裡少了淚骨，前後不一致。 | 下鼻甲以淚突接淚骨 | 補「淚骨」，或刪去這半句，只留「沒有明顯的肌肉附著」 |

- 其他（不算錯，可選）：舌神經的「主要分支」可補「到下頜下神經節的分支」；淺顳靜脈、下頜後靜脈等 #755 改寫的引流範圍與現有走向一致。
- 兩個 PR 都是草稿、CI `build` 綠（#755 `723237f`、#767 `990ee1f`）。依抽查規則，改好 IC-01 至 IC-03 即可交總管，不必重新整份核對。

## 全站「直接度」核對（2026-12-24，總管派工）

- 對象：#781 head `b3b21f7` 的正式 build（CI run 51398658744，含 #761、#781；main 最新的 `335913a` 尚未 build 完）。桌面 1500×950 為主，iPad 820×1180、手機 390×844 抽查。範圍：首頁、學習（按類型、按章節）、Quiz 設定、模擬考試設定、搜尋、資訊卡。課名以程式讀出全部 30 個學習區的關卡名稱比對。
- 嚴重度都是 D（不影響使用，但讓人困惑或多按幾下）；ZD-05 是內容錯誤，列 C。

| 編號 | 類別 | 位置 | 現象 | 截圖 | 建議 |
|---|---|---|---|---|---|
| ZD-01 | 同一東西不同名 | 首頁系統面板的區域按鈕 vs 學習、Quiz、模擬考試的區域 | 首頁是「頭頸、腹腔、臀區」，學習／Quiz／模擬考試是「頭、頸、腹部」，而且沒有臀區。同一個區域在兩處名稱不同，從圖譜轉到學習時對不上。 | [iPad 首頁](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cb74df6936aa88ca83da05ac782b4837a87f2db8/directness-qa/ipad-home.png) | 統一用「腹部」（或兩處都用「腹腔」），並在學習頁註明臀區屬於下肢或背部 |
| ZD-02 | 課名重複 | 學習 → 各區 → 按類型 | 關卡副標只由結構所屬分區自動組成，同一類型內很多關同名：頭「神經 1–7」都叫「腦神經與頸神經」、「骨 1–3」都叫「顱骨與下頜」；上肢「腕・手」出現在 10 關；下肢「踝・足」10 關；腹部「動脈 1–6」都叫「腹部血管」；腹部分區 1、2 都叫「九個分區」。只靠號碼分辨。 | [頭](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cb74df6936aa88ca83da05ac782b4837a87f2db8/directness-qa/learn-head-lessons.png)、[上肢](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cb74df6936aa88ca83da05ac782b4837a87f2db8/directness-qa/learn-upper-limb-lessons.png) | 同名時改用章節模式的「名稱・1/3」寫法，或在副標列出第一個與最後一個結構名稱 |
| ZD-03 | 課名與內容不符 | 學習 → 頸、頭 → 按類型 | 頸的「骨 1」與「特殊空間與孔 1」副標是「顱骨與下頜」；頭的「韌帶與筋膜 1・面部與咀嚼肌」、「關節 1・顱骨與下頜」、「器官結構 1・顱骨與下頜」。「A～B」的次序也前後顛倒（頭「肌肉 1・面部與咀嚼肌～眼與眼眶」、「肌肉 2・眼與眼眶～面部與咀嚼肌」）。器官頁出現「神經 1・神經」「動脈 1・動脈」這類重複字。 | [頸](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cb74df6936aa88ca83da05ac782b4837a87f2db8/directness-qa/learn-neck-lessons.png) | 副標用該關實際內容的類別名稱；「A～B」固定由淺到深或由上到下排序；器官頁只有一類時省去重複字 |
| ZD-04 | 章節與器官同名 | 學習 → 腹部 → 按章節，及學習首頁「器官」 | 腹部的章節有「腎」「橫膈」，器官區也有「腎 Kidney」「橫膈 Diaphragm」兩個獨立頁，題目不同。學生不易分辨該去哪一個。 | [腹部按章節](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cb74df6936aa88ca83da05ac782b4837a87f2db8/directness-qa/abdomen-chapter.png) | 章節名稱加上範圍，例如「腎（腹部位置與血管）」，或在器官頁註明「器官細部」 |
| ZD-05 | 資訊卡英中不符（C） | 首頁 → 搜尋「ulnar nerve」→ 點第一筆結果 | 資訊卡英文標題「Left ulnar nerve」，中文卻是「左尺神經背側指支」；內容（神經根、走向、支配範圍）是尺神經本身。資料檔裡「Left ulnar nerve」的中文是「左尺神經」，所以是資訊卡取中文名時取錯，可能不只這一條。 | [資訊卡](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cb74df6936aa88ca83da05ac782b4837a87f2db8/directness-qa/card-ulnar.png) | 查資訊卡標題中文的來源（`app/page.tsx` 的選取與 `structureProfile`），全站同類一次修好 |
| ZD-06 | 按鈕名稱與動作 | 首頁 | 重設類按鈕有四個：左上角標題「MJ Anatomy」本身是「回到初始設定」、系統面板「重設」、「還原隱藏」、體位工具的「Reset view and layers」；第一次打開就顯示「已隱藏 14 件」，按下方「已隱藏 14 件 ×」與面板的「還原隱藏」做同一件事但名稱不同。資訊卡底部有「Clear 清除」，右上角又有「×（Close）」；提示寫「按 Focus 查看」，按鈕卻是「Focus 放大」。 | [iPad 首頁](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cb74df6936aa88ca83da05ac782b4837a87f2db8/directness-qa/ipad-home.png)、[資訊卡](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cb74df6936aa88ca83da05ac782b4837a87f2db8/directness-qa/card-ulnar.png) | 合併成「重設視角」「顯示全部」兩個並寫清楚範圍；預設隱藏的 14 件改稱「預設隱藏」；提示與按鈕用同一個詞 |
| ZD-07 | 超過三步 | 首頁 → 模擬考試 | 首頁沒有模擬考試入口：學習或 Quiz → 模擬考試 → 選區域 → 開始考試，共 4 下；只考某區某類型（例如上肢動脈）：Quiz → 全部取消 → 動脈 → 上肢 → 開始測驗，共 5 下。 | [手機模擬考試](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cb74df6936aa88ca83da05ac782b4837a87f2db8/directness-qa/phone-exam.png) | 首頁加「模擬考試」入口；Quiz 內容類型加「只選這一類」（長按或旁邊小按鈕） |
| ZD-08 | 手機入口不清楚 | 手機首頁右上角 | 4 個圖示（學習、Quiz、詳細模式、名稱標籤）只有圖示沒有字，桌面版的學習與 Quiz 有字。 | [手機首頁](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cb74df6936aa88ca83da05ac782b4837a87f2db8/directness-qa/phone-home.png) | 手機至少保留「學習」「Quiz」兩個字 |
| ZD-09 | 搜尋要等 | 首頁 → 搜尋 | 模型載入後約 2 分鐘內，搜尋框只顯示「正在建立搜尋索引…」（本機軟體繪圖，實機可能較快，但沒有進度或預估時間）。 | [搜尋](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cb74df6936aa88ca83da05ac782b4837a87f2db8/directness-qa/search-indexing.png) | 先用已載入的名稱清單即時搜尋，索引建好後再補完整結果；或顯示進度 |
| ZD-10 | 名稱不一致（小） | 首頁系統面板、學習、Quiz | 「Organs」沒有中文（其他系統都有）；「Reproductive 生殖 0」顯示 0 件；首頁叫「結締」，Quiz 叫「韌帶與筋膜」；學習首頁的返回叫「返回圖譜」，進入區域後左上角變「區域選擇」。 | [iPad 首頁](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cb74df6936aa88ca83da05ac782b4837a87f2db8/directness-qa/ipad-home.png) | 補「器官」；0 件時說明要先選性別；同一類用同一名稱 |

- 沒有問題的部分：學習的「按章節」課名都清楚（「前腹壁・1/2」這種寫法）；查一個結構的資訊卡只要「搜尋 → 輸入 → 點結果」；開血流動畫、換視角、隱藏結構都在三步內；iPad 與手機的學習、Quiz、模擬考試頁面與桌面內容相同，沒有缺按鈕。
- 建議負責：ZD-01 至 ZD-04、ZD-07、ZD-10 屬學習／Quiz（總管）；ZD-05 由總管派工；ZD-06、ZD-08、ZD-09 屬效能與版面。

## 四肢血管驗收基準（2026-12-24，總管派工）

- 對象：main `58785e8` 的正式 build，桌面 1500×950，只開動脈與靜脈（其他系統關閉），區域按鈕「上肢」「下肢」，體位正面、側面、背面各一張。這是三個四肢血管 PR（上肢動脈、上肢靜脈、下肢靜脈）合併前的對照組；之後驗收用同一設定比對六項標準。
- 上肢：[正面](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cb74df6936aa88ca83da05ac782b4837a87f2db8/limb-vessel-baseline/base-upper-front.png)、[側面](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cb74df6936aa88ca83da05ac782b4837a87f2db8/limb-vessel-baseline/base-upper-side.png)、[背面](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cb74df6936aa88ca83da05ac782b4837a87f2db8/limb-vessel-baseline/base-upper-back.png)。下肢：[正面](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cb74df6936aa88ca83da05ac782b4837a87f2db8/limb-vessel-baseline/base-lower-front.png)、[側面](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cb74df6936aa88ca83da05ac782b4837a87f2db8/limb-vessel-baseline/base-lower-side.png)、[背面](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cb74df6936aa88ca83da05ac782b4837a87f2db8/limb-vessel-baseline/base-lower-back.png)。
- 拍攝時沒有頁面錯誤。目前所見：上下肢的血管都是連續的，有很多細小分支；這張基準只作比對，不判定合格與否。

## 考後全站回歸核對（2026-12-22，使用者要求）

狀態：**完成**。第一部分（主畫面各區域男女模式、器官詳細模式、資訊卡與搜尋、筆記字樣抽查、效能、大小陰唇 3D 確認）測 main `6bf9381`；第二部分（Quiz、學習關卡、模擬考試、#738 題目自動放大）在 #738、#739、#746 合併後測 main `163e754`（CI run 51128335623 的正式 build），結果見下方「第二部分」。

- 測試對象：main `6bf9381`（#746 合併後）。正式 build 取自 CI run 51020709727 對同一 commit 執行 `vite build --base /MJ_anatomy/` 的產物（即 GitHub Pages 部署的同一份），在本機用 `vite preview` 服務；軟體繪圖（SwiftShader）。
- 尺寸：桌面 1500×950、iPad 820×1180（直向）。同一時間只開一個瀏覽器。
- 截圖：`pr-screenshots` 分支 commit `a5235f5`。各區域四角度總覽（每張四格：正面、背面、左側、右側）：[sheets 資料夾](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/a5235f5c933cdb59a3efc28112c801fb230318ff/pr-745/sheets/)，檔名為「裝置-性別-區域」，例如 [桌面女性骨盆器官](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/a5235f5c933cdb59a3efc28112c801fb230318ff/pr-745/sheets/desktop-female-pelvis-0.png)、[iPad 男性頭頸](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/a5235f5c933cdb59a3efc28112c801fb230318ff/pr-745/sheets/ipad-male-head.png)。
- 只讀不改；以下為肉眼檢查截圖的結果，位置判斷依公開資料，請使用者核對。

### 總表（按嚴重度）

| 區域 | A | B | C | D |
|---|---|---|---|---|
| 頭頸 | 0 | 1 | 0 | 0 |
| 腹部 | 0 | 0 | 0 | 0 |
| 骨盆與會陰 | 1 | 1 | 0 | 1 |
| 器官詳細模式 | 0 | 0 | 0 | 1 |
| 全站：iPad 版面 | 0 | 0 | 0 | 2 |
| 全站：搜尋與資訊卡 | 0 | 0 | 4 | 2 |
| 學習、Quiz、模擬考試 | 0 | 0 | 5 | 1 |
| **合計** | **1** | **2** | **9** | **7** |

胸腔、背部、上肢、下肢、臀區、全身在四個角度的總覽沒有看到新的破損、穿模或左右錯置（下肢的腰大肌見 RG-03）。

### 問題列

| 編號 | 區域 | 結構名稱 | 問題 | 嚴重度 | 截圖 | 建議負責 |
|---|---|---|---|---|---|---|
| RG-01 | 骨盆與會陰（骨盆器官，男女；桌面、iPad） | 乙狀結腸動脈、乙狀結腸靜脈；上腹下神經叢（示意）；左卵巢動脈 | 乙狀結腸動靜脈畫成銳角折線的多邊形環，乙狀結腸不在這個子區域，所以整組懸在骨盆入口上方；上腹下神經叢上端有數小段分離的碎塊；女性左卵巢動脈上端是尖刺狀末端。同類：卵巢動靜脈上端在子區域邊界平切。 | B | [男性近距離](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/a5235f5c933cdb59a3efc28112c801fb230318ff/pr-745/crop-male-pelvis-organs-sigmoid.png)、[女性近距離](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/a5235f5c933cdb59a3efc28112c801fb230318ff/pr-745/crop-female-pelvis-organs.png)、[男性全畫面](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/a5235f5c933cdb59a3efc28112c801fb230318ff/pr-745/desktop-male-pelvis-0-front.png) | 血管平順（動靜脈折線、尖刺）；示意模型（神經叢碎塊） |
| RG-02 | 頭頸（教學模式「骨骼與孔道」，近距離） | 喉軟骨上的骨性標誌著色（疑為甲狀軟骨斜線）；頸椎橫突孔著色 | 此模式不顯示喉軟骨，該處綠色標誌著色懸空在舌骨下方；頸椎橫突孔的著色邊緣成碎塊、不連續。 | B | [懸空著色](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/a5235f5c933cdb59a3efc28112c801fb230318ff/pr-745/crop-bone-head-floating-mark.png)、[左側](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/a5235f5c933cdb59a3efc28112c801fb230318ff/pr-745/desktop-bone-head-left.png)、[斜前方](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/a5235f5c933cdb59a3efc28112c801fb230318ff/pr-745/desktop-bone-head-oblique.png) | 頭頸模型 |
| RG-03 | 骨盆與會陰（會陰，女；骨盆器官，男）；下肢 | 淺、深陰部外動脈（示意）；輸精管下端；腰大肌上端 | 子區域只顯示部分結構，相連的結構被裁掉後末端懸空：會陰（女）側面可見陰部外動脈呈 S 形懸在恥骨前方，與股動脈不相連；骨盆器官（男）的輸精管下端在睪丸不顯示時懸空捲曲；下肢區腰大肌上端沒有腰椎，成尖齒狀。不是模型損壞，是區域裁切方式造成。 | D | [會陰女性左側](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/a5235f5c933cdb59a3efc28112c801fb230318ff/pr-745/desktop-female-pelvis-2-left.png)、[骨盆器官男性](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/a5235f5c933cdb59a3efc28112c801fb230318ff/pr-745/desktop-male-pelvis-0-front.png)、[下肢腰大肌](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/a5235f5c933cdb59a3efc28112c801fb230318ff/pr-745/crop-lower-psoas.png) | 總管（決定是否把起點結構淡色帶出）；示意模型 |
| RG-04 | 全站：iPad 820×1180 | 各區域 | 左側面板常駐約 280 px，模型卻以整個畫面置中：頭頸區域模型只有約 120 px 寬；骨盆器官（女）正面左半被面板遮住。 | D | [iPad 頭頸](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/a5235f5c933cdb59a3efc28112c801fb230318ff/pr-745/ipad-male-head-front.png)、[iPad 骨盆器官（女）](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/a5235f5c933cdb59a3efc28112c801fb230318ff/pr-745/ipad-female-pelvis-0-front.png) | 總管（介面） |
| RG-05 | 器官詳細模式（桌面、iPad） | 胃、腎上腺、腹股溝管；眼 | 載入後的初始畫面：胃、腎上腺、腹股溝管框得太近，器官被裁切；眼的模型只佔畫面一小塊。21 個器官詳細模式都能載入、沒有頁面錯誤。 | D | [胃](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/a5235f5c933cdb59a3efc28112c801fb230318ff/pr-745/desktop-organ-stomach-front.png)、[腎上腺](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/a5235f5c933cdb59a3efc28112c801fb230318ff/pr-745/desktop-organ-adrenal-front.png)、[腹股溝管](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/a5235f5c933cdb59a3efc28112c801fb230318ff/pr-745/desktop-organ-inguinal-front.png)、[眼](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/a5235f5c933cdb59a3efc28112c801fb230318ff/pr-745/desktop-organ-eye-front.png)、[iPad 胃](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/a5235f5c933cdb59a3efc28112c801fb230318ff/pr-745/ipad-organ-stomach-front.png) | 生殖＋內臟（胃、腎上腺、腹股溝管）；總管（眼） |
| RG-06 | 全站：主畫面搜尋 | 必考清單中 284 項（頭頸 74、腹部 210） | 以英文全名和中文名都搜不到。多數是只在器官詳細模式有模型的構造（耳小骨、眼球各部、腦膜、胃各部、腹膜構造、淋巴結等）；主畫面搜尋既無結果，也沒有指引使用者到對應的詳細模式。類別：器官或器官部分 61、腹膜構造 27、韌帶 18、淋巴 18、動脈 17、肌肉 15、筋膜 15、區域 15、眼 13、空間 13、靜脈 13、耳 10、神經 8、管 8、腦 7、其他 5、神經節 5、神經叢 4、竇 3、骨 3、骨性標誌 2、口腔 2、孔 2。完整清單見下方。 | C | — | 總管 |
| RG-07 | 全站：主畫面搜尋 | 縮寫 | 常用英文縮寫無結果或結果不相干：ICA 出現恥骨弓與頸椎、SMA 出現心小靜脈、SCM 與 IVC 無結果；「Sup. thyroid a.」「Inf. epigastric a.」無結果。中文名可找到；CN VII、CN X、「facial n」可找到。 | C | — | 總管 |
| RG-08 | 全站：主畫面搜尋 | Thalamus | 輸入 Thalamus，第一個結果是 Hypothalamus（下視丘），點第一個結果會開到錯的資訊卡。 | C | [截圖](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/a5235f5c933cdb59a3efc28112c801fb230318ff/pr-745/desktop-female-card-RS-0858.png) | 總管 |
| RG-09 | 全站：資訊卡 | Left kidney、Ascending colon（抽查 37 張中 2 張） | 卡上只有系統、區域、選取件數、深度與 FMA 編號，沒有位置、毗鄰、血供等內容。其餘 35 張都有內容。 | C | [左腎](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/a5235f5c933cdb59a3efc28112c801fb230318ff/pr-745/desktop-female-card-RS-A-0031.png)、[升結腸](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/a5235f5c933cdb59a3efc28112c801fb230318ff/pr-745/desktop-female-card-RS-A-0014.png) | 生殖＋內臟 |
| RG-10 | 骨盆與會陰 | Pubic tubercle | 網站與骨盆題庫顯示「恥骨粗隆」（搜尋別名才有「恥骨結節」）；必考清單與摘要總清單寫「恥骨結節」。請使用者決定用詞。 | A | [截圖](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/a5235f5c933cdb59a3efc28112c801fb230318ff/pr-745/desktop-female-card-RS-A-0279.png) | 總管（名稱統一） |
| RG-11 | 全站：主畫面搜尋 | 腦神經（外旋神經、副神經、顏面神經、迷走神經等） | 同一名稱在搜尋結果中各出現兩次（一次標「神經」，一次標「腦」），不易分辨要選哪一個。 | D | — | 總管 |
| RG-12 | 全站：資訊卡 | 例：總腱環、左腎、上腔靜脈 | 卡頭類別的語言次序不一致：有的是「Nerve｜神經（示意模型）」，有的是「神經｜nervous」「泌尿系統｜urinary」；總腱環標為「感覺器官｜sensory」。 | D | [左腎](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/a5235f5c933cdb59a3efc28112c801fb230318ff/pr-745/desktop-female-card-RS-A-0031.png) | 總管 |
| RG-13 | 模擬考試（腹部、骨盆與會陰；桌面、iPad） | 成對結構 | 同一份考卷同時出同一結構的左右兩側：骨盆與會陰 20 題中有左／右閉孔神經、左／右閉孔內肌、左／右副睪；腹部有左／右腎動脈、左／右腹腔神經節；iPad 腹部另一份有左／右髂腹下神經。頭、頸各 20 題沒有這情形。 | C | [骨盆與會陰成績](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/5f8820c276da1ce9d002a64527533296aa151851/pr-745/quiz/desktop-exam-pelvis-result.png)、[腹部成績](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/5f8820c276da1ce9d002a64527533296aa151851/pr-745/quiz/desktop-exam-abdomen-result.png) | 總管 |
| RG-14 | 學習關卡（練習、過關測驗，點選題；桌面、iPad） | 腹部動脈；頭部神經 | 腹部每題的鏡頭幾乎是整個腹部（模型只佔畫面約三分之一），沒有收窄到答案和 4–6 個同類結構的範圍；頭部的練習題有近景，但過關測驗「左眼神經」一題也是整個頭。沒有標色、沒有發光，這點符合。 | C | [腹部](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/5f8820c276da1ce9d002a64527533296aa151851/pr-745/quiz/desktop-learn-abd.png)、[頭](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/5f8820c276da1ce9d002a64527533296aa151851/pr-745/quiz/desktop-learn-head.png)、[iPad](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/5f8820c276da1ce9d002a64527533296aa151851/pr-745/quiz/ipad-learn.png)、[GIF](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/5f8820c276da1ce9d002a64527533296aa151851/pr-745/quiz/learn-area-abdomen.gif) | 總管 |
| RG-15 | Quiz 看結構寫名稱（iPad 觸控，手寫作答） | 腹部動脈、頭部神經 | 只有第一題由全景飛到目標；第二、三題停在區域全景，目標很小或在邊緣（腹部「左腹壁淺動脈」、頭部「右外旋神經」「右深岩神經」）。桌面同樣設定三題都有對準。 | C | [iPad 第一題與第二題](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/5f8820c276da1ce9d002a64527533296aa151851/pr-745/quiz/ipad-quiz.png)、[iPad 第三題](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/5f8820c276da1ce9d002a64527533296aa151851/pr-745/quiz/ipad-quiz2.png) | 總管 |
| RG-16 | Quiz 設定頁、模擬考試設定頁 | 題目範圍 | Quiz 設定頁同時有「範圍：包括延伸／只考摘要範圍」與「包括延伸範圍」勾選兩個控制，意思重疊：頭、頸選「只考摘要範圍」只剩 5、11 題（預設範圍是 203、117 題）；腹部選「只考摘要範圍」與預設同為 223 題，再勾延伸仍是 223 題。模擬考試頁也有「包括延伸範圍」勾選，但考試固定只考預設範圍，勾了沒有作用。另外舊網址 `#/quiz/head-neck` 仍可開啟，沒有延伸勾選。 | C | — | 總管 |
| RG-17 | Quiz 看結構寫名稱、模擬考試 | 作答評分 | 用網站本身的評分程式逐一測：①錯一兩個字母判為「接近」，模擬考試只有「答對」才給分，所以錯字得 0 分（superor thyroid、facail、mesentric、vena cave；中文「腸系膜」「神精」）；②縮寫 n.、a.、IVC 可以，「sup.」「inf.」「R」、SMA、CN VII 不給分；③「右甲狀腺上動脈」不給分（網站與必考清單用「上甲狀腺動脈」，兩種詞序都常見）。 | C | — | 總管 |
| RG-18 | 模擬考試（頭） | Left hard palate 左硬顎 | 硬顎是中線結構，題目卻帶「左」並要求選左右。 | D | — | 頭頸模型（名稱）；總管 |
| RG-19 | 全站：iPad 直向 820×1180（#756 之後） | 骨盆與會陰（整區與骨盆器官）、臀區 | #756 改在面板右側空白區取景後，這兩區放得太大：骨盆兩側超出畫面、左側伸到面板下方，輸尿管上端被切；臀區臀大肌右緣被切。胸腔右緣肋骨略被切。其他區域明顯改善（RG-04 已由 #756 處理）。 | D | [骨盆與臀區](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d03adcc7969f4a82f9d403ddf43b3253bf1cd67a/pr-745/fr756/pv.png)、[前後對照](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d03adcc7969f4a82f9d403ddf43b3253bf1cd67a/pr-745/fr756/cmp-ipadP-pelvis.png) | 總管（介面） |

<details><summary>RG-06 完整清單：主畫面搜尋英文、中文都找不到的必考結構（284 項）</summary>

頭頸（74）：水樣狀液、蜘蛛膜、球結膜、小腦延腦池、大腦動脈環、鼓索神經、鼓索神經、睫狀肌、睫狀體、睫狀突、大腦動脈環、大池、耳蝸管、結膜、角膜緣、四疊體、硬腦膜靜脈竇、硬腦膜、顱頂腱膜、硬膜外腔、外喉神經、中央小凹、額葉、耳蝸孔、砧骨、下眼靜脈、眶下神經、內喉神經、枕內隆突、外翼板、大腦縱裂、黃斑部、錘骨、腦膜層、腦膜分支、中腦膜動脈、枕額肌、嗅球、視盤、鋸齒緣、卵圓窗、瞼結膜、副鼻竇、頂葉、骨膜層、恆齒、軟腦膜、後顱窩、翼靜脈叢、翼靜脈叢、瞳孔、圓窗、球狀囊、鼓階、前庭階、鞏膜靜脈竇、半規管、半規導管、螺旋神經節、鐙骨、蜘蛛膜下腔、上眼靜脈、顳肌神經、顳葉、界溝、鼓膜、懸壅垂肌、前庭神經節、玻璃狀液、小帶纖維、頸胸神經節、頸橫動脈深支、間腦、頸橫動脈淺支

腹部（210）：胃底、胃小彎、胃大彎、幽門、十二指腸空腸彎曲、右結腸彎曲、左大腸彎、肝門三體、腎皮質、腎髓質、腎錐體、腎柱、腎乳突、腎小盞、腎大盞、腎盂、腎竇、腎門、壁層腹膜、臟層腹膜、腹膜腔、大囊、小囊（網膜囊）、網膜孔、大網膜、小網膜、肝胃韌帶、肝十二指腸韌帶、腸繫膜根部、乙狀結腸繫膜、正中臍襞、內側臍襞、外側臍襞、鐮狀韌帶、肝圓韌帶、正中臍韌帶、內側臍韌帶、短胃動脈、後胃動脈、膽囊動脈、上十二指腸動脈、空腸動脈、上腎上腺動脈、生殖腺動脈、深旋髂動脈、提睪肌動脈、右生殖腺靜脈、左生殖腺靜脈、短胃靜脈、膽囊靜脈、中直腸靜脈、下直腸靜脈、蔓狀靜脈叢、乳糜池、腸幹、右腰幹、左腰幹、腹腔淋巴結、上腸繫膜淋巴結、下腸繫膜淋巴結、主動脈前淋巴結、主動脈旁淋巴結、左右側主動脈淋巴結、腰淋巴結、總髂淋巴結、外髂淋巴結、內髂淋巴結、淺腹股溝淋巴結、下腸繫膜神經節、腹腔叢、上腸繫膜叢、中腸繫膜叢、下腸繫膜叢、提睪肌、腰小肌、橫膈右腳、橫膈左腳、橫膈中央肌腱、半月線、腱劃、腹外斜肌腱膜、腔隙韌帶、髂恥韌帶、聯合肌腱、正中弓狀韌帶、內側弓狀韌帶、外側弓狀韌帶、食道裂孔、腔靜脈裂孔、腹股溝管、淺腹股溝環、深腹股溝環、精索、腹股溝三角、股管、股環、淺筋膜、淺層脂肪層（Camper 氏筋膜）、深層膜性層（Scarpa 氏筋膜）、深筋膜、腹橫筋膜、腎筋膜、腹膜外筋膜、內精筋膜、外精筋膜、提睪肌筋膜、腎圍脂肪層、腎旁脂肪層、右季肋區、上腹部（心窩區）、左季肋區、右腰區、臍區、左腰區、右腹股溝區、下腹部（恥骨上區）、左腹股溝區、幽門平面、肋下平面、結節間平面、臍平面、棘間平面、腹內斜肌腱膜、腹橫肌腱膜、腹直肌鞘前壁、腹直肌鞘後壁、肉膜、淺會陰筋膜（科利斯氏筋膜）、腋淋巴結、胸骨旁淋巴結、恥骨梳韌帶、淺腹股溝環內腳、淺腹股溝環外腳、睪丸鞘膜、輸精管動脈、食道頸部狹窄、食道胸部狹窄（支氣管主動脈狹窄）、食道橫膈狹窄、食道腹部、環咽肌（上食道括約肌）、下食道括約肌、賁門、賁門切跡、胃體、幽門竇、幽門管、幽門括約肌、胃角切跡、胃管、食道胃交界（Z 線）、橫膈食道韌帶、胃脾韌帶、脾腎韌帶、橫膈結腸韌帶、橫膈脾韌帶、脾結腸韌帶、後胃靜脈、十二指腸上部（十二指腸壺腹）、十二指腸降部、十二指腸下部（水平部）、十二指腸升部、大十二指腸乳突、小十二指腸乳突、肝胰壺腹、肝胰壺腹括約肌、十二指腸懸韌帶（屈氏韌帶）、十二指腸旁窩、迴盲瓣、肝橫膈面、肝臟面、膈下隱窩、肝腎隱窩、肝方形葉、肝段（Couinaud 分段）、靜脈韌帶、肝冠狀韌帶、肝裸區、右三角韌帶、左三角韌帶、膽囊三角（卡洛三角）、膽囊底、膽囊體、膽囊頸、胰頭、胰鉤突、胰頸、胰體、主胰管、副胰管、脾門、脾胃面、脾結腸面、脾腎面、結腸袋、腸脂垂、結腸旁溝、中直腸動脈、下直腸動脈、腹膜前腔、橫膈胸骨部、橫膈肋骨部、橫膈腰部、腎盂輸尿管連接部、輸尿管膀胱連接部、側腰淋巴結、胸內臟神經、椎前神經節、提睪肌靜脈、睪丸白膜、麥氏點

</details>

### 第二部分：Quiz、學習關卡、模擬考試（main `163e754`）

- 正式 build：CI run 51128335623 的產物，本機 `vite preview`，軟體繪圖；桌面 1500×950、iPad 820×1180（觸控，預設手寫作答）。截圖：`pr-screenshots` commit `5f8820c`，資料夾 [pr-745/quiz](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/5f8820c276da1ce9d002a64527533296aa151851/pr-745/quiz/)。截圖總覽每列是一題，五格依序為：可作答時、0.3 秒、0.7 秒、2 秒、顯示答案後。
- GIF（約 10 秒）：[Quiz 腹部動脈自動放大](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/5f8820c276da1ce9d002a64527533296aa151851/pr-745/quiz/quiz-zoom-abdomen.gif)、[Quiz 頭部神經自動放大](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/5f8820c276da1ce9d002a64527533296aa151851/pr-745/quiz/quiz-zoom-headneck.gif)、[學習關卡腹部點選題](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/5f8820c276da1ce9d002a64527533296aa151851/pr-745/quiz/learn-area-abdomen.gif)。

| 項目 | 結果 |
|---|---|
| ① Quiz 看結構寫名稱：每題由全景飛到目標 | 桌面：腹部動脈 3 題、頭部神經 3 題都在可作答前已對準，目標完整入鏡；長形結構（左睪丸動脈、右迷走神經、右副神經）整條入鏡、沒有放大過頭。[腹部](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/5f8820c276da1ce9d002a64527533296aa151851/pr-745/quiz/desktop-quiz-abdomen.png)、[頭](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/5f8820c276da1ce9d002a64527533296aa151851/pr-745/quiz/desktop-quiz-head.png)。iPad：只有第一題對準（RG-15） |
| ① 逐字練習 | 桌面腹部、頭部都能切換，進入逐字輸入狀態；畫面同一般作答（已對準） |
| ② 學習關卡點選題：框住答案＋周圍同類結構，答案不在正中，不標色不發光 | 不標色、不發光：符合。頭部練習題是近景、答案偏離中心；腹部每題幾乎是全腹（RG-14） |
| ③ 「鏡頭自動對準題目」 | Quiz 設定頁與學習關卡點選題各有一個，預設勾選；關閉後下一題維持區域全景（Quiz 腹部、頭；學習關卡腹部、頭）。學習關卡中途取消勾選時，當題鏡頭不變，下一題才回全景。[學習關卡關閉後](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/5f8820c276da1ce9d002a64527533296aa151851/pr-745/quiz/autooff.png) |
| ④ 題庫預設與延伸（Quiz，右側） | 頭：預設 203、含延伸 399；頸：117、159；腹部：223、304。學習關卡：頭 28 關→含延伸 52 關；頸 17→23；腹部 21→28。「只考摘要範圍」按鈕的問題見 RG-16 |
| ⑤ 模擬考試 | 頭、頸、腹部、骨盆與會陰各 20 站（桌面）及腹部 20 站（iPad）都能完整跑完並出成績；考試只出預設範圍（程式固定，延伸勾選無作用，RG-16）；成對結構兩側同卷（RG-13）。[作答畫面桌面與 iPad](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/5f8820c276da1ce9d002a64527533296aa151851/pr-745/quiz/exam-s0.png) |
| 評分（簡寫、錯字） | 見 RG-17 |
| 記錄頁 | 模擬考試成績寫進「最近 20 次」，重新整理後仍在。[記錄頁](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/5f8820c276da1ce9d002a64527533296aa151851/pr-745/quiz/desktop-records.png) |

### #756（iPad 直向取景）覆查

總管轉達：#756 合併後抽查 iPad 直向的胸腔、腹腔、四肢與器官詳細模式，並確認桌面、手機、iPad 橫向沒有退步。做法：#756 之前（main `163e754`）與之後（main `97949ca`，CI run 51145820496）的正式 build，各用四種尺寸拍各區域與 11 個器官詳細模式的初始畫面（正面一張），上下對照（上排之前、下排之後）。

| 尺寸 | 結果 |
|---|---|
| iPad 直向 820×1180 | 全身、頭頸、胸腔（縱隔與心臟、肺與胸膜）、腹腔、上肢、下肢：模型移到面板右側並放大，明顯改善。骨盆與會陰、臀區放得太大，兩側被切（RG-19）。[全身至腹腔](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d03adcc7969f4a82f9d403ddf43b3253bf1cd67a/pr-745/fr756/cmp-ipadP-whole.png)、[骨盆、四肢、臀區](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d03adcc7969f4a82f9d403ddf43b3253bf1cd67a/pr-745/fr756/cmp-ipadP-pelvis.png)、[腹腔與胸腔原尺寸](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d03adcc7969f4a82f9d403ddf43b3253bf1cd67a/pr-745/fr756/ab.png) |
| iPad 直向：器官詳細模式 | 腦、眼、耳、心、胃、腎、肝膽、腸、子宮、膀胱、橫膈前後相同，沒有退步（RG-05 的初始取景問題仍在）。[一](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d03adcc7969f4a82f9d403ddf43b3253bf1cd67a/pr-745/fr756/cmp-ipadP-organ-brain.png)、[二](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d03adcc7969f4a82f9d403ddf43b3253bf1cd67a/pr-745/fr756/cmp-ipadP-organ-liver-gallbladder.png) |
| iPad 橫向 1180×820 | 模型移到空白區中央，頭頸由偏左改為置中（預期改動）；其他區域沒有退步。[對照](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d03adcc7969f4a82f9d403ddf43b3253bf1cd67a/pr-745/fr756/cmp-ipadL-whole.png) |
| 手機 390×844 | 前後相同，沒有退步。[對照](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d03adcc7969f4a82f9d403ddf43b3253bf1cd67a/pr-745/fr756/cmp-phone-whole.png) |
| 桌面 1500×950 | 前後相同，沒有退步。[對照](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d03adcc7969f4a82f9d403ddf43b3253bf1cd67a/pr-745/fr756/cmp-desktop-whole.png) |

### 大陰唇、小陰唇（3D 確認）

女性模式下，主畫面搜尋「Labia majora」「Labia minora」「大陰唇」「小陰唇」都沒有結果；搜尋「陰唇」只找到後陰唇神經與後陰唇動脈。資料檔初查（見下方核對清單 3c）也沒有這兩個結構。結論：**沒有可點選的大陰唇、小陰唇模型，Quiz 與學習無法出題**；使用者 2026-12-22 改由生殖＋內臟在女性體表著色做成可點選結構；做好後由核對覆查。

### 筆記字樣檢查

- 正式 build（`dist`，含所有 `.js`、`.json`、`.html`、`.md` 與壓縮的模型資料）：沒有「共筆」「筆記」「跑考」「課堂」字樣，沒有「0218 p.11」一類頁碼，沒有筆記檔名。
- 肉眼抽查 37 張資訊卡與搜尋結果文字：沒有筆記內容或上述字樣。資訊卡的範圍欄顯示「Summary 摘要」或「Extended 延伸」，不屬禁用字樣，記錄在此供參考。
- Quiz、學習關卡、模擬考試的畫面與資訊卡文字（本節第二部分的截圖）肉眼抽查：沒有筆記內容或上述字樣；題庫檔都在 `dist` 內，已包含在上面的全文掃描。

### 效能（軟體繪圖，本機 `vite preview`；數字只作前後比較）

| 項目 | 桌面 1500×950 | iPad 820×1180 |
|---|---|---|
| 首次載入（載入列到 100%） | 196–214 秒 | 202–242 秒 |
| 切換區域（點按鈕到鏡頭停止） | 0.6–1.3 秒 | 0.5–1.5 秒 |
| 切換子區域 | 0.01–0.9 秒 | 0.2–0.9 秒 |
| 器官詳細模式載入（到網路靜止） | 約 1.0–1.4 秒 | 約 1.0–1.3 秒 |
| Quiz 看結構寫名稱：按「下一題」到可作答 | 0.56–1.05 秒 | 第一題約 0.6–0.9 秒，之後 0.03 秒內（但沒有對準，見 RG-15） |
| 模擬考試：準備考卷／每站到可作答 | 0.9–1.8 秒／0.01–0.26 秒（頸部一站 3.1 秒） | 1.2 秒／0.13 秒內 |

本機伺服器沒有網路延遲，實際網站的載入時間會較長；軟體繪圖比 iPad 的硬體繪圖慢，首次載入時間主要反映模型解碼與繪圖。

### 未做與待做

- Quiz 與學習只抽了腹部動脈、頭部神經、頸部動脈；骨盆與會陰只跑了模擬考試，沒有抽 Quiz 與學習。合併題目（耳蝸、肝、子宮、輸卵管）與耳、眼、腦等器官 Quiz 未做。
- 總管轉述的「頭頸 948 項（預設 541＋延伸 407）」無法在介面上對照：介面顯示的是單側（預設右側）的題數，見第二部分。
- 主畫面四角度總覽只能看到中、大尺度的問題；血管尖刺、骨面著色鋸齒等細節只在頭頸近距離做了一組（RG-02），其他區域的近距離檢查未做。
- 資訊卡只抽查 37 張（頭頸 21、腹部 13、骨盆與會陰 3），不是全部。

### 核對清單（準備階段）


**1. 主畫面各區域**（全身、頭頸、胸腔、背部、腹腔、骨盆與會陰、上肢、下肢、臀區；胸腔、腹腔、骨盆與會陰再分子區域）× 男／女模式 × 正面、背面、左側、右側，桌面與 iPad 各一組。

- 模型：破損、碎片、浮空、穿模、遮擋、左右錯置。
- 血管：尖刺、魚骨狀屬支、一節節多邊形、斷開、平切口、發黑段。
- 骨面標誌：著色邊緣鋸齒或碎塊（頭頸近距離另拍）。

**2. 器官詳細模式**：腦、眼、耳、心臟、肺，以及食道、胃、十二指腸胰脾、腎、肝膽、小腸與大腸、腎上腺、子宮輸卵管卵巢、腹膜、腹股溝管、腹部分區、腹前壁層次、腹部淋巴、橫膈、膀胱、前列腺與精囊、睪丸與副睪。每個查：能否載入、切換（左右、腔室、男女等）、圖層開關；記錄載入時間。

**3. 學習關卡、Quiz、模擬跑考**：頭頸（含眼、耳、口與鼻等分區）、腹部、骨盆與會陰、胸腔、背部、上肢、下肢、肺、心臟、腦，各區預設範圍與延伸範圍各抽玩一輪。

- 題目自動放大：寫名稱題對準答案結構；點選題不對準答案。
- 成對結構只考一側。
- 簡寫給分、錯字不算錯。
- 記錄頁是否保存結果（重新整理後仍在）。

**3b. 題目自動放大（總管轉達使用者 2026-12-22；#738 合併後做）**：桌面與 iPad 各一組；腹部一題血管、頭頸一題神經；截圖加 GIF。

- Quiz「看結構寫名稱」與逐字練習、學習「認識」：鏡頭自動對準答案。
- 學習關卡「練習」與「過關測驗」（點選題）：鏡頭框住答案與周圍 4–6 個同類結構，答案不在畫面正中，不標色、不發光。
- 設定「鏡頭自動對準題目」關閉時：回到區域全景。
- GIF 做法：本環境可用 Playwright 錄影再以 ffmpeg 轉 GIF（10 MB 以內、約 10 秒），放 `pr-screenshots` 分支後刪除本機暫存。

**3c. 大陰唇、小陰唇有沒有可點選模型（總管轉達使用者 2026-12-22）**

- 資料檔初查（2026-12-22，main 9cd4acd 的生成檔與網站題庫）：主圖譜、女性生殖、補充結構與所有串流清單裡**都沒有**名為大陰唇、小陰唇（Labium majus／minus）的結構；骨盆與會陰、腹部題庫也沒有。生成腳本註明外陰表面（陰阜、陰唇、前庭）屬於女性體表的一部分，結構「尚待在體表上標示」。所以目前只是體表的一部分，不能單獨點選，也不能出題。
- 更正：PQ-01 說大、小陰唇「已有模型」，是沿用摘要總清單的舊狀態，與現況不符；應改列為「沒有可點選模型，考試後」。
- 3D 畫面確認（女性模式、主圖譜點選與搜尋）排在正式回歸核對時一起做；若確認沒有，只記入考試後清單，不另回報。

**4. 資訊卡與搜尋**：每區抽查資訊卡的中英名稱、左右；找空白或「尚無資料」的卡；用別名（含簡寫）搜尋。

**5. 規則檢查**：`node scripts/check-no-notes.mjs` 掃描結果；再肉眼抽查資訊卡與 Quiz 文字，不可有筆記內容、頁碼或相關字樣。

**6. 效能**：首次載入時間（載入列到 100%）、切換區域時間、Quiz 切題時間，桌面與 iPad 各記一次（軟體繪圖環境，數字只作前後比較）。

### 截圖腳本（不 commit，放在核對工作階段的暫存資料夾）

- `rg-shots.cjs <port> <out> <desktop|ipad> <male|female>`：以 `scripts/browser/stability-shots.cjs` 的做法為基礎，加上 iPad 尺寸、男女切換與時間記錄，輸出每個區域四個角度的截圖與 `timing.json`。
- `rg-organs.cjs`：逐一開器官詳細模式，四個角度與切換後的截圖，記錄載入時間。
- `rg-quiz.cjs`：各區預設與延伸範圍各開一輪，記錄題目放大框是否對準答案、成對結構側別、作答結果、記錄頁。

試跑結果（2026-12-22，用當時 main 9cd4acd，試跑截圖不列入報告、已刪除）：
- `rg-shots.cjs` 在 iPad 男性模式跑完全身、頭頸、胸腔三個子區域；首次載入約 4 分鐘（軟體繪圖），切換區域約 0.6–1.2 秒，沒有頁面錯誤。
- `rg-organs.cjs` 試跑腦、眼、腎三個器官詳細模式，都能載入、沒有頁面錯誤。
- Quiz 腳本等 #738、#739 合併後依新介面（自動放大、預設／延伸範圍）撰寫，不先寫舊介面。
- 正式 build 的取得方式：本機從頭生成模型需一小時以上，改下載 CI 對同一個 main commit 執行 `vite build --base /MJ_anatomy/` 的產物（GitHub Pages 部署所用的同一份），在本機以 `vite preview` 服務；報告會寫明 main commit 與 CI run 編號。

## 骨盆與會陰：學習、Quiz、模擬考試題庫與第二次跑考摘要對照（2026-12-21，使用者要求）

對照已部署網站的「骨盆與會陰」區域題庫 `quiz-pelvis.json`（左右合併 158 種）與 4 個器官題庫（子宮輸卵管卵巢、膀胱、前列腺與精囊、睪丸與副睪）。依據 `docs/summary-checklist.md` 骨盆與會陰一節（摘要）、`docs/required-structures/pelvis-perineum.json` 與 `pelvis-perineum-genital-list.md`（共筆與講義的生殖與骨盆會陰清單），都只有名稱；本工作階段沒有摘要原檔，也沒有使用者交給總管的摘要名稱清單，以那份清單為準。比對方法同「腹部」一節。核對結果不是使用者批准。

A＝摘要有寫；B＝摘要沒寫，只在骨學講義（骨盆部分）；C＝只在必考清單（共筆、講義）；D＝任何清單都沒有。

### 一、摘要有寫、全站任何題庫都沒有（最需要處理）

36 項。逐項用英文名在所有題庫搜尋過，確定不在題庫：

| 類別 | 結構 |
| --- | --- |
| 器官整體 | 子宮（只有子宮底、體、頸、峽等部分）、陰囊、大陰唇、小陰唇、陰道口 |
| 血管 | 閉孔動脈、上臀動脈、下臀動脈、副閉孔動脈、臍動脈與其開放部、閉鎖部、陰道動脈、外側薦動脈、會陰動脈、後陰囊動脈、後陰唇動脈、陰莖深動脈、陰蒂背動脈 |
| 神經 | 會陰神經、下直腸神經、後陰囊神經、後陰唇神經、陰莖背神經（有陰蒂背神經）、動脈周壁神經叢、奇神經節 |
| 其他 | 陰蒂海綿體、坐骨肛門窩、泌尿生殖三角、輸精管壺腹、肛柱、肛竇、肛瓣、子宮繫膜、陰莖懸韌帶、陰莖襻韌帶 |

依總清單（2026-11-28）當時狀態，閉孔動脈、上下臀動脈、陰莖背神經、陰莖深動脈、大小陰唇、陰蒂海綿體已有模型但不在題庫；其餘沒有模型。未在 3D 畫面確認。

### 二、摘要有寫、只在其他題庫

骨盆內臟神經、薦內臟神經、交感神經幹（在「腹部」）；坐骨神經（在「下肢」）；中直腸動脈、下直腸動脈、肛管（在「小腸與大腸」器官題庫）；射精管（在「前列腺」）；輸卵管、前／後陰道穹窿（在「子宮」器官題庫）。

### 三、「骨盆與會陰」區域題庫各分區

| 分區 | 種數 | A | B | C | D | D 類（及值得注意的） |
| --- | --- | --- | --- | --- | --- | --- |
| 骨盆骨與韌帶 | 26 | 3 | 12 | 7 | 4 | D：恥骨間盤、薦尾聯合、角間韌帶、髂腰韌帶 |
| 盆壁與盆底肌 | 19 | 14 | 0 | 5 | 0 | — |
| 盆腔血管 | 27 | 10 | 0 | 16 | 1 | D：卵巢靜脈（摘要與清單只寫卵巢靜脈叢） |
| 盆腔神經 | 13 | 9 | 0 | 0 | 4 | D：副閉孔神經、梨狀肌神經、閉孔神經前支、後支 |
| 男性生殖 | 15 | 8 | 0 | 7 | 0 | C 類前列腺三區、膀胱上窩、膀胱旁窩（兩窩同時在女性分區） |
| 女性生殖 | 30 | 14 | 0 | 11 | 5 | D：子宮下段、子宮主韌帶、子宮角、子宮頸陰道交界、子宮骶韌帶（生殖清單註明課程資料沒有提到子宮主韌帶等，才沒有收） |
| 泌尿、直腸與腹膜 | 28 | 11 | 0 | 16 | 1 | D：盆腔腹膜 |

### 四、器官題庫

| 器官題庫 | 種數 | A | C | D | D 類 |
| --- | --- | --- | --- | --- | --- |
| 子宮、輸卵管與卵巢 | 36 | 18 | 11 | 7 | 卵巢髓質、子宮腔、成熟濾泡、生長中濾泡、子宮主韌帶、子宮骶韌帶 |
| 膀胱 | 8 | 0 | 8 | 0 | 摘要只寫膀胱整體，各部與內面構造只在共筆 |
| 前列腺與精囊 | 12 | 3 | 6 | 3 | 前列腺尖、前列腺底、前列腺管 |
| 睪丸與副睪 | 5 | 1 | 4 | 0 | — |

### 建議（交總管；要使用者決定）

| 編號 | 問題 | 嚴重程度 | 建議負責 |
| --- | --- | --- | --- |
| PQ-01 | 摘要有寫的子宮整體、陰囊、大小陰唇、閉孔動脈、上下臀動脈、陰莖背神經、陰莖深動脈、陰蒂海綿體不在任何題庫，其中多項已有模型。有模型的加進骨盆與會陰預設；子宮整體可由子宮各部合成一題。 | 影響使用 | 總管（學習／Quiz）；生殖＋內臟（確認模型） |
| PQ-02 | 摘要有寫、沒有模型的會陰神經與血管分支、臍動脈、坐骨肛門窩、泌尿生殖三角、肛柱肛竇肛瓣等，列清單，考試後做（坐骨肛門窩、泌尿生殖三角可用「特殊空間」做法）。 | 影響使用 | 生殖＋內臟、示意模型 |
| PQ-03 | 摘要有寫、在其他題庫的骨盆內臟神經、薦內臟神經、交感神經幹、坐骨神經、中／下直腸動脈、肛管、射精管、輸卵管、陰道穹窿，建議也放進骨盆與會陰預設。 | 影響使用 | 總管（學習／Quiz） |
| PQ-04 | 摘要沒寫的（C、D 類，例如前列腺三區、膀胱各部、輸卵管各段、子宮主韌帶與骶韌帶、卵巢濾泡、閉孔神經分支、髂腰韌帶等）：要使用者決定是否照頭頸、腹部的做法，預設只出摘要（A 類），骨學講義（B 類）與其他放延伸。 | 影響使用 | 總管（學習／Quiz），等使用者決定 |

**使用者 2026-12-21 決定：** PQ-01 至 PQ-03 照建議做（有模型的子宮整體、陰囊、大小陰唇、閉孔動脈、上下臀動脈、陰莖背神經、陰莖深動脈、陰蒂海綿體加進骨盆與會陰預設，子宮整體可由各部合成；沒有模型的列清單、考試後做；在其他題庫的骨盆內臟神經、薦內臟神經、交感神經幹、坐骨神經、中／下直腸動脈、肛管、射精管、輸卵管、陰道穹窿也放進骨盆與會陰預設）。PQ-04：預設只出摘要有寫的（A 類）；骨學講義的骨盆骨標誌（B 類 12 項）與 C、D 類放延伸。屬第一類（題庫設定），CI 綠自動合併；開 PR 前先把「移到延伸」與「新加入」清單交使用者看。

## 腹部：學習、Quiz、模擬考試題庫與第二次跑考摘要對照（2026-12-21，使用者要求）

對照已部署網站（main 8f488c1）的「腹部」區域題庫 `quiz-abdomen.json`（233 項，左右合併 157 種）與 13 個腹部器官題庫（食道、胃、十二指腸胰脾、肝膽、小腸大腸、腎、腎上腺、腹膜、腹股溝管、腹前壁層次、腹部分區、腹部淋巴、橫膈）。依據 `docs/summary-checklist.md` 腹部一節與 `docs/required-structures/abdomen.json`（都只有名稱；本工作階段沒有摘要原檔）。比對方法同「頭頸其他分區」一節。核對結果不是使用者批准。

A＝摘要有寫；B＝摘要沒寫，只在腹部講義；C＝只在必考清單；D＝任何清單都沒有。

### 一、「腹部」區域題庫缺了主要器官（最需要處理）

「腹部」區域題庫（學習關卡、Quiz、模擬考試選「腹部」時用的）**沒有肝**，也沒有盲腸、乙狀結腸、大網膜、小網膜、腹膜皺襞、腹股溝管內容、橫膈各部。這些只在各器官題庫（器官 Quiz）裡；肝在任何題庫都只有分葉、沒有「肝」整體。只練「腹部」的學生不會遇到這些題目。

摘要有寫、只在器官題庫、不在「腹部」區域題庫的有 60 項，例如：肝與左葉、方形葉、尾葉、肝圓韌帶、鐮狀韌帶、冠狀韌帶、三角韌帶、靜脈韌帶、肝裸區、膽囊肝三角、膽囊動脈；總膽管、肝胰壺腹、十二指腸大小乳頭、十二指腸上動脈；空腸動脈、迴盲瓣、結腸帶、結腸袋、腸脂垂、下腸繫膜神經節；後胃動脈、短胃動脈；腎柱、腎乳頭；臍襞與臍韌帶、肝十二指腸韌帶；腹股溝環、腹橫筋膜、精索與提睪肌、蔓狀靜脈叢、睪丸鞘膜；腱劃、半月線、腰小肌；左膈腳、中心腱、內外側弓狀韌帶；麥氏點。

### 二、摘要有寫、全站任何題庫都沒有

12 項：胸腹壁靜脈、深旋髂動脈、深旋髂靜脈、弓狀線、生精小管、肝門三合體、腎上腺上動脈（只有腎上腺下動脈）、肋下神經（有肋下動脈）、奇神經節、腎門、腎小盞（只有腎大盞）、腎盂（只有腎盂輸尿管連接部）。其中胸腹壁靜脈、深旋髂動脈，必考清單算已有、但不在題庫；其餘依總清單沒有模型或未確認，未在 3D 畫面確認。

### 三、「腹部」區域題庫各分區

| 分區 | 種數 | A | B | C | D | D 類（及值得注意的） |
| --- | --- | --- | --- | --- | --- | --- |
| 腹壁與腹股溝 | 16 | 13 | 2 | 0 | 1 | D：肋下靜脈 |
| 胃腸與腹膜 | 15 | 1 | 10 | 2 | 2 | D：結腸繫膜帶、網膜帶（摘要寫「結腸帶」整體）。B 類十二指腸、空腸、迴腸、各段結腸、闌尾、腸繫膜在摘要以部位名稱出現，總清單算「只在講義」，請使用者核對總清單 |
| 肝、膽、胰、脾 | 7 | 4 | 2 | 0 | 1 | D：胰管（摘要寫主胰管、副胰管）。**沒有肝** |
| 後腹壁、腎與腎上腺 | 8 | 6 | 2 | 0 | 0 | — |
| 腹部血管 | 71 | 41 | 7 | 9 | 14 | D：前盲腸動脈、後盲腸動脈、結腸動脈升支與降支、結腸邊緣動脈、胰下動脈、胰尾動脈；中結腸、乙狀結腸、結腸、迴結腸、迴腸、胰十二指腸靜脈（腸道靜脈支）。「門靜脈」算 D 是名稱不同，摘要有「肝門靜脈」 |
| 腹部神經與神經叢 | 21 | 12 | 6 | 0 | 3 | D：腎神經節、薦交感神經幹、薦內臟神經（屬骨盆） |
| 腰椎、肋骨與骨盆骨 | 19 | 0 | 0 | 4 | 15 | 摘要腹部一節沒有骨；D：各節腰椎與腰椎椎間盤、第七至第十肋骨、第七肋軟骨、髖骨 |

### 四、腹部器官題庫

| 器官題庫 | 種數 | A | B | C | D | D 類 |
| --- | --- | --- | --- | --- | --- | --- |
| 食道 | 6 | 0 | 0 | 6 | 0 | 三個狹窄、三個括約部，摘要都沒寫 |
| 胃 | 35 | 13 | 15 | 6 | 1 | 胃前支 |
| 十二指腸、胰、脾 | 60 | 34 | 20 | 1 | 5 | 下胰動脈、胰尾動脈、三條胰十二指腸靜脈 |
| 肝、膽囊與膽道 | 46 | 25 | 6 | 4 | 11 | 肝第一至第八段、肝內膽管、肝門靜脈左支、肝叢 |
| 小腸與大腸 | 48 | 15 | 16 | 7 | 10 | 前／後盲腸動脈、結腸邊緣動脈、五條結腸與迴腸靜脈、恥骨直腸肌、肛門外括約肌（後兩項屬骨盆與會陰） |
| 腎 | 20 | 7 | 4 | 5 | 4 | 上、下、後節段動脈、腎動脈輸尿管支 |
| 腎上腺 | 11 | 3 | 1 | 1 | 6 | 三個面、皮質三帶 |
| 腹膜 | 20 | 6 | 9 | 3 | 2 | 十二指腸旁襞、直腸膀胱陷凹（後者屬骨盆） |
| 腹股溝管 | 43 | 23 | 10 | 10 | 0 | — |
| 腹前壁層次 | 15 | 10 | 1 | 4 | 0 | — |
| 腹部分區 | 15 | 1 | 1 | 13 | 0 | 九分區與平面，摘要只寫麥氏點 |
| 腹部淋巴 | 4 | 0 | 2 | 2 | 0 | — |
| 橫膈 | 11 | 7 | 3 | 1 | 0 | — |

### 建議（交總管；要使用者決定）

| 編號 | 問題 | 嚴重程度 | 建議負責 |
| --- | --- | --- | --- |
| BQ-01 | 「腹部」區域題庫沒有肝、盲腸、乙狀結腸、大小網膜、腹膜皺襞、腹股溝管內容、橫膈各部；摘要有寫的 60 項只在器官題庫。建議把摘要有寫的器官題庫項目也放進「腹部」區域題庫（至少肝整體與上述器官）。 | 影響使用 | 總管（學習／Quiz） |
| BQ-02 | 摘要有寫、全站沒有的 12 項（見第二部分），有模型的加進題庫，沒有模型的列考試後。 | 影響使用 | 總管；腹部內臟、示意模型（建模） |
| BQ-03 | 摘要沒寫的：腰椎與肋骨分區全部、腸道靜脈支與盲腸動脈等 D 類、肝八段、腎上腺面與皮質三帶、食道狹窄、腹部分區與平面等。要使用者決定是否照頭頸的做法預設只出摘要（A 類），講義（B 類）是否留在預設，其他放延伸。 | 影響使用 | 總管（學習／Quiz），等使用者決定 |
| BQ-04 | 屬骨盆與會陰的結構出現在腹部題庫：薦交感神經幹、薦內臟神經、恥骨直腸肌、肛門外括約肌、直腸膀胱陷凹。建議移到骨盆與會陰或放延伸。 | 外觀小問題 | 總管（學習／Quiz） |

**使用者 2026-12-21 決定（BQ-01 至 BQ-04 與「腹部依摘要」併在同一個 PR；屬第一類，CI 綠自動合併；開 PR 前先把「移到延伸」與「新加入」清單交使用者看；比對依據改用使用者交給總管的摘要名稱清單）：**

1. BQ-01：摘要有寫、只在器官題庫的 60 項加進「腹部」預設；肝本身也加。
2. BQ-02：有模型的加進腹部預設，沒有的列清單、考試後做。肝門三合體不是單一結構，改為確認肝固有動脈、總膽管、肝門靜脈三項都在預設；奇神經節屬骨盆與會陰。
3. BQ-03：預設只出摘要有寫的結構。腹部講義有、摘要沒寫的（胃各部、胰各部、各段結腸等）放延伸；肝八段、腎上腺各面與皮質三帶、食道狹窄與括約部、腹部九分區與各平面、腰椎／肋骨／髖骨分區、盲腸動脈、結腸邊緣動脈、各腸道靜脈支也放延伸。
4. BQ-04：薦交感神經幹、薦內臟神經、肛門外括約肌移到骨盆與會陰預設；恥骨直腸肌、直腸膀胱陷凹移到骨盆與會陰的延伸。

## 頭頸其他分區：學習、Quiz、模擬考試題庫與第二次跑考摘要對照（2026-12-20，使用者要求）

對照已部署網站（main afdfaa3）的 `quiz-head-neck.json` 全部分區，依專案的頭／頸分法（`app/quiz/headneck-part.json` 與分區規則）分開計算；依據同下面「口與鼻」「耳」「眼」三節（摘要總清單與必考清單，只有名稱；本工作階段沒有摘要原檔）。比對用英文名、中文名、分部名稱（例如「咬肌深部」算咬肌）與網站別名表；左右合併成一種。名稱寫法差太遠的仍可能誤判，請使用者核對。核對結果不是使用者批准。

A＝摘要有寫；B＝只在骨學講義；C＝只在共筆的必考清單；D＝任何清單都沒有。

### 各分區

| Quiz | 分區 | 種數 | A | B | C | D | D 類（及值得注意的 C 類） |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 頭 | 面部與咀嚼肌 | 27 | 24 | 0 | 2 | 1 | D：顳頂肌。C：提上唇鼻翼肌、降鼻中隔肌 |
| 頭 | 頸部肌肉（歸頭部者） | 8 | 8 | 0 | 0 | 0 | — |
| 頭 | 腦神經 | 75 | 56 | 0 | 5 | 14 | D：第一至第五頸脊神經與第一至第四頸脊神經後支、枕下神經、第三枕神經（屬背部，已考完）；三叉神經感覺根、運動根；大腦半球脈絡叢（屬腦） |
| 頭 | 顱骨與下頜 | 140 | 33 | 74 | 30 | 3 | D：寰椎後弓、樞椎棘突、胸骨柄。C 類中的頸動脈三角、頸後三角、下頜下三角、甲狀切跡、甲狀突起是頸部結構，卻歸在頭的顱骨分區 |
| 頭 | 眼與眼眶 | 28 | 9 | 0 | 14 | 5 | 與「眼」一節相同（眼球內部屬 C；制止韌帶、淚湖、睫狀冠、下眼瞼瞼板屬 D） |
| 頭 | 頭部血管 | 20 | 18 | 0 | 0 | 2 | D：頂前動脈、頂後動脈 |
| 頭 | 口與鼻 | 見「口與鼻」一節 | | | | | |
| 頸 | 頸椎與舌骨 | 18 | 2 | 0 | 6 | 10 | D：各節頸椎與頸椎椎間盤（摘要只寫「頸椎」通稱，逐節出題可接受；椎間盤摘要沒寫） |
| 頸 | 頸部肌肉 | 42 | 27 | 0 | 2 | 13 | D：頭上斜肌、頭下斜肌、頭後大直肌、頭後小直肌、頭半棘肌、頭最長肌、頸半棘肌、頸棘肌、頸棘間肌群、頸前／後橫突間肌群、頸迴旋肌、枕下三角（都屬背部深層與枕下區，已考完）。C：提肩胛肌、頭夾肌 |
| 頸 | 頸部神經 | 9 | 9 | 0 | 0 | 0 | — |
| 頸 | 咽與喉 | 45 | 36 | 0 | 4 | 5 | D：杓會厭肌、環咽韌帶、甲狀會厭韌帶、甲狀舌骨外側韌帶、甲狀舌骨正中韌帶。C：鼻咽、口咽、喉咽、環甲正中韌帶 |
| 頸 | 頸部血管 | 23 | 23 | 0 | 0 | 0 | — |

### 摘要有寫、全站任何 Quiz 都沒有（最需要處理）

依 `docs/required-structures/known-gaps.json` 分成兩類。「必考清單算已有」只代表名稱索引找得到，**可能只有資訊卡或概念、不一定有 3D 模型**，未在 3D 畫面確認。

| 部分 | 必考清單算已有，但不在任何 Quiz | 沒有模型（已知缺項） |
| --- | --- | --- |
| 頭 | 44 項：枕額肌；顏面神經顳支、顴支、頰支、下頜緣支、頸支；淺顳靜脈、上頜靜脈、下頜後靜脈與前後支、顏面靜脈、總顏面靜脈、內眥靜脈、耳後靜脈、外頸靜脈、翼靜脈叢；顳顎關節、顳顎關節外側韌帶；中腦膜動脈；硬腦膜與骨膜層、腦膜層、蛛網膜、軟腦膜、大腦鐮、小腦天幕；額葉、頂葉、顳葉、枕葉、大腦縱裂、間腦、脊髓前動脈、大腦動脈環；耳蝸、咽鼓管；懸壅垂、四種扁桃體、莖突、頸神經袢 | 52 項：顏面與顳下窩的細小動脈與神經（眶上、滑車上、眶下、頦、顏面橫、前鼓室、深耳、下齒槽、下頜舌骨肌、副腦膜、前後深顳、咬肌、翼肌、頰、後上齒槽、蝶顎、降顎、大顎、小顎動脈；前中後上齒槽神經）、鼻肌兩部、顳筋膜、齒槽孔、顆粒小凹、上矢狀竇溝、蛛網膜顆粒、小腦鐮、鞍膈、大腦大靜脈、竇匯、眼眶血管四條、弓狀隆起、鼓室蓋、蝶篩隱窩、篩泡、鼻淚管開口、咽鼓管開口、鼻中膈、軟顎、顎舌弓、顎咽弓、舌界溝、咽鼓管咽襞、舌繫帶、咽鼓管圓枕 |
| 頸 | 23 項：喉室、方形膜；頸橫神經、鎖骨上神經、頸神經袢與上根、下根、膈神經、臂神經叢；中頸神經節、下頸神經節、頸胸神經節；前頸靜脈、外頸靜脈；甲狀腺、甲狀腺峽部、甲狀腺錐狀葉；氣管前筋膜；四種扁桃體、莖突 | 2 項：前庭韌帶、副甲狀腺 |

另外，頭頸題庫的靜脈只有 2 項，頭頸的靜脈幾乎全部不在 Quiz。

### 摘要有寫、在其他 Quiz 但不在頭／頸 Quiz

- 頭：上矢狀竇等九個硬腦膜靜脈竇、腦溝與腦葉標誌、腦幹三部、Willis 環各動脈（在「腦」Quiz）；錘骨、砧骨、鐙骨、鼓索神經（在「耳」）；眶下神經、上下眼靜脈（在「眼」）。
- 頸：臂神經叢根與上中下幹、胸長神經、肩胛上神經、肩胛背神經、鎖骨下肌與其神經、肩胛上動脈、肩胛背動脈（在「上肢」或「背部」）；鎖骨下動靜脈、頭臂靜脈、甲狀頸動脈幹、內胸動脈、肋頸幹、最上肋間動脈、頸橫動脈（在「胸腔」或「背部」）。

### 建議（交總管；要使用者決定）

| 編號 | 問題 | 嚴重程度 | 建議負責 |
| --- | --- | --- | --- |
| HQ-01 | 摘要有寫、必考清單算已有的 67 項（頭 44、頸 23）不在任何 Quiz，包括甲狀腺、膈神經、臂神經叢、顏面神經五支、頭頸靜脈、硬腦膜與其皺襞、顳顎關節、中腦膜動脈。要先確認哪些真的有 3D 模型，有模型的加進頭／頸題庫。（頭頸模型工作階段正在問使用者是否把頭頸 Quiz 上限提高到 900 項，可能與此有關，未查證。） | 影響使用 | 總管（學習／Quiz）；頭頸模型（確認模型） |
| HQ-02 | 頭、頸 Quiz 混入已考完的背部結構：頸脊神經與後支、枕下神經、第三枕神經（頭「腦神經」分區），枕下肌群與頸部深層背肌、枕下三角（頸「頸部肌肉」分區）。建議照斜方肌項線起點部的做法移出、放延伸。 | 影響使用 | 總管（學習／Quiz），等使用者決定 |
| HQ-03 | 分區放錯：頸動脈三角、頸後三角、下頜下三角、甲狀切跡、甲狀突起、胸骨柄在頭的「顱骨與下頜」分區；大腦半球脈絡叢在「腦神經」分區。建議移到頸部或「腦」。 | 外觀小問題 | 總管（學習／Quiz） |
| HQ-04 | 其餘不在摘要的（B 類 74 項骨學講義骨標誌、C 類共筆項目、D 類喉韌帶、頸椎椎間盤、三叉神經根、頂前／頂後動脈、顳頂肌等）：要使用者決定是否照眼、耳、口與鼻的做法，預設只出 A 類、其他放延伸。骨學講義屬必考依據之一，建議 B 類留在預設。 | 影響使用 | 總管（學習／Quiz），等使用者決定 |
| HQ-05 | 摘要有寫、沒有模型的 54 項（頭 52、頸 2），多為示意模型乙級的細小血管神經與丙級骨標誌。 | 影響使用 | 示意模型、頭頸骨面標誌、頭頸模型 |

**使用者 2026-12-21 決定（HQ-01 至 HQ-04 併入頭頸資訊卡的「頭頸依摘要」同一個 PR，不另派；都屬第一類，CI 綠自動合併；開 PR 前先把「移到延伸」與「新加入」清單交使用者看）：**

1. HQ-01：67 項先確認哪些真的有 3D 模型，有模型的加進頭／頸題庫預設範圍；四個腦葉不加（腦只考腦動脈與腦神經），放延伸；硬腦膜、大腦鐮、小腦天幕等腦膜照摘要加入。沒有模型的 54 項列清單，考試後才做。加入後若超過頭頸 Quiz 上限，先報告項數與下載量，由使用者決定。
2. HQ-02：第一至第五頸脊神經與後支、枕下神經、第三枕神經、頭上／下斜肌、頭後大／小直肌、頭半棘肌、頭最長肌、枕下三角等背部結構移出頭頸題庫，放延伸。
3. HQ-03：頸動脈三角、頸後三角、下頜下三角、甲狀切跡、甲狀突起、胸骨柄移到「頸」；大腦半球脈絡叢放延伸。
4. HQ-04：骨學講義的頭骨部分，預設只留孔、管、裂（顱腔內面與顱底的孔，以及眶上孔、眶下孔、頦孔、下頜孔等）；其他骨面標誌與組成骨放延伸。喉韌帶 5 條、頸椎椎間盤、三叉神經運動根與感覺根、頂前／頂後動脈、顳頂肌放延伸。

## 口與鼻：學習、Quiz、模擬考試題庫與第二次跑考摘要對照（2026-12-20，使用者要求）

口腔與鼻沒有獨立題庫，是「頭」Quiz 的「口與鼻」分區（`quiz-head-neck.json` 的 `oral` 分區中歸頭部的結構）。對照已部署網站（main afdfaa3）的這個分區，共 103 項（左右各算一項）；依據同下兩節「耳」「眼」（摘要總清單與必考清單，只有名稱；本工作階段沒有摘要原檔）。核對結果不是使用者批准。

### 結果：103 項

| 類別 | 項數 | 結構 |
| --- | --- | --- |
| A. 摘要有寫 | 52（29 種，多數左右各一） | 額竇、蝶竇、前／中／後篩竇、上頜竇、上／中／下鼻道、半月裂孔、鼻黏膜；頦舌肌、舌骨舌肌、顎舌肌、顎咽肌、提顎帆肌、張顎帆肌、懸雍垂肌、耳咽管咽肌、莖突咽肌、上／中／下咽縮肌；耳下腺、耳下腺管、舌下腺、頜下腺、頜下腺管 |
| C. 摘要沒寫，只在共筆的必考清單 | 48 | 牙齒 28 顆（上下左右各 7 顆）、嘴唇、舌、副耳下腺、鼻外側軟骨、大翼軟骨、鼻中隔軟骨、翼下頜縫；以及前顱窩、中顱窩、眼眶、顳下窩、翼顎窩（這幾項是顱骨的窩，不屬口與鼻） |
| D. 任何清單都沒有 | 3 | 上顎牙齦、下顎牙齦、斜方肌項線起點部 |

（牙齒在必考清單以通稱列出，題庫逐顆出題，所以列在 C 類。）

### 分區分錯的項目

| 結構 | 問題 |
| --- | --- |
| 斜方肌項線起點部 | 是頸背的肌肉起點，卻在「口與鼻」分區出題 |
| 前顱窩、中顱窩、眼眶、顳下窩、翼顎窩 | 顱骨的窩與空間，應歸「顱骨與下頜」或「眼與眼眶」 |
| 上／中／下鼻甲、硬顎、門齒孔 | 摘要有寫，題庫有，但在「顱骨與下頜」分區，不在「口與鼻」 |
| 頦舌骨肌、下頜舌骨肌、二腹肌（含前後腹）、莖突舌骨肌、莖突舌肌 | 摘要有寫，題庫有，但在「頸部肌肉」分區 |
| 舌動脈、舌骨上動脈、舌下動脈、舌深動脈；下頜下神經節 | 摘要有寫，題庫有，在「頭頸血管」「腦神經與頸神經」分區（依結構類型分，可以接受） |

### 摘要有寫、頭頸題庫完全沒有的

軟顎、懸壅垂、顎舌弓、顎咽弓、顎扁桃、舌扁桃、咽扁桃、咽鼓管扁桃、鼻中膈、咽鼓管與其開口、咽鼓管圓枕、咽鼓管咽襞、蝶篩隱窩、篩泡、鼻淚管開口、舌界溝、舌繫帶、舌背動脈、莖突、頸神經袢（共 21 項）。其中軟顎、顎舌弓、顎咽弓、鼻中隔在未合併的 #721、#725（【需人工審核】）。

### 建議（交總管；要使用者決定）

| 編號 | 問題 | 嚴重程度 | 建議負責 |
| --- | --- | --- | --- |
| OR-01 | 「口與鼻」分區 103 項中約一半不在摘要（牙齒 28 顆佔最多）。要使用者決定是否照眼、耳的做法，預設只出摘要有寫的，其他放延伸。**使用者 2026-12-21 決定：照眼、耳的做法，預設只出 A 類 52 項；牙齒 28 顆、嘴唇、舌、副耳下腺、鼻軟骨、翼下頜縫、上下顎牙齦放延伸。** | 影響使用 | 總管（學習／Quiz） |
| OR-02 | 斜方肌項線起點部與五個顱骨窩在「口與鼻」分區出題；鼻甲、硬顎、門齒孔與舌骨上肌群反而在別的分區。建議依上表調整分區。**使用者 2026-12-21 決定：斜方肌項線起點部移出頭頸題庫、放延伸（背部已考完）；前顱窩、中顱窩、眼眶、顳下窩、翼顎窩移到「顱骨與下頜」；上中下鼻甲、硬顎、門齒孔加進「口與鼻」（鼻甲同時留在顱骨分區）；頦舌骨肌、下頜舌骨肌、二腹肌、莖突舌骨肌、莖突舌肌維持在「頸部肌肉」（摘要列在頸部）。** | 影響使用 | 總管（學習／Quiz） |
| OR-03 | 摘要有寫的 21 項不在題庫；扁桃體、懸壅垂、咽鼓管等已列甲級缺項，#721、#725 合併後再重算。**使用者 2026-12-21 決定：併入總管的「頭頸依摘要」工作，先查是否只是名稱不同；軟顎、顎舌弓、顎咽弓、鼻中隔等由 #716、#721 處理中，不重複派工。OR-01 至 OR-03 都屬第一類（題庫設定），CI 綠自動合併。** | 影響使用 | 總管 |

## 耳：學習、Quiz、模擬考試題庫與第二次跑考摘要對照（2026-12-20，使用者要求）

做法同下一節「眼」：對照已部署網站的 `models/quiz-ear.json`（main afdfaa3，共 22 項；學習、Quiz、模擬考試的耳部分共用），依據 `docs/summary-checklist.md` 與 `docs/required-structures/head-neck.json`（都只有名稱）。本工作階段沒有摘要原檔，總清單本身漏不漏要使用者核對。核對結果不是使用者批准。

### 結果：22 項分三類（沒有「任何清單都沒有」的項目）

| 類別 | 項數 | 結構 |
| --- | --- | --- |
| A. 摘要有寫 | 5 | 錘骨、砧骨、鐙骨、顏面神經（顳骨內段）、鼓索神經 |
| C. 摘要沒寫，只在共筆的必考清單 | 17 | 耳廓、鼓膜、前庭、前／外側／後半規管、前庭階、鼓階、橢圓囊、球狀囊、前／外側／後半規導管、三個壺腹、耳蝸神經（摘要寫的是前庭耳蝸神經整條） |
| D. 任何清單都沒有 | 0 | — |

耳題庫沒有像眼一樣多出無關結構；問題是反過來：**摘要有寫的幾項耳結構不在耳題庫**。

### 摘要有寫、耳題庫沒有的

| 結構 | 現況 |
| --- | --- |
| 耳蝸 | 網站有，但不在任何 Quiz（耳題庫只有前庭階、鼓階，沒有耳蝸整體） |
| 咽鼓管 | 網站有，但不在任何 Quiz |
| 內聽道 | 網站有，但不在任何 Quiz |
| 前庭耳蝸神經 | 在頭頸 Quiz，不在耳題庫 |
| 弓狀隆起、鼓室蓋 | 沒有模型（丙級，骨面標誌） |
| 前鼓室動脈 | 沒有模型（乙級，示意模型） |
| 外耳道、乳突、岩鼓裂、莖乳孔 | 只在骨學講義；網站有，但不在任何 Quiz |

### 建議（交總管；要使用者決定）

| 編號 | 問題 | 嚴重程度 | 建議負責 |
| --- | --- | --- | --- |
| EA-01 | 摘要有寫、網站已有模型的耳蝸、咽鼓管、內聽道不在任何 Quiz；前庭耳蝸神經只在頭頸 Quiz。建議加進耳題庫。（使用者 2026-12-20 決定不加進預設，見 EA-02。） | 影響使用 | 總管（學習／Quiz） |
| EA-02 | 若耳題庫照眼的做法「預設只出摘要有寫的」，預設只剩 5 項（加上 EA-01 的 4 項也只有 9 項），其餘 17 項放延伸。要使用者決定耳是否照眼的做法。**使用者 2026-12-20 決定：耳題庫預設只出 A 類 5 項（錘骨、砧骨、鐙骨、顏面神經〔顳骨內段〕、鼓索神經）；其餘 17 項照眼的做法放延伸；EA-01 的 4 項不加進預設。** | 影響使用 | 總管（學習／Quiz） |
| EA-03 | 弓狀隆起、鼓室蓋、前鼓室動脈沒有模型。 | 影響使用 | 頭頸骨面標誌（骨標誌）、示意模型（動脈） |

## 眼：學習、Quiz、模擬考試題庫與第二次跑考摘要對照（2026-12-20，使用者要求）

使用者反映學習模式與 Quiz 的眼部分出現很多不相關的結構，所以拿網站的眼題庫逐項對照。對照對象是已部署網站的 `models/quiz-eye.json`（main f20ec79；之後的合併沒有改眼題庫），學習、Quiz、模擬考試的眼部分都用這一份，共 83 項。比對依據是 `docs/summary-checklist.md`（第二次跑考摘要總清單，只有名稱）與 `docs/required-structures/head-neck.json`（共筆＋講義的必考清單）。**本工作階段沒有摘要原檔，只能對照已整理好的名稱清單**；總清單本身漏不漏，要使用者用原檔核對。核對結果不是使用者批准。

### 結果：83 項分四類

| 類別 | 項數 | 結構 |
| --- | --- | --- |
| A. 摘要有寫 | 36 | 眼外肌 7 條（上直肌、下直肌、內直肌、外直肌、上斜肌、下斜肌、提上眼瞼肌）、總腱環、淚腺；動眼神經與上支、下支、滑車神經、外旋神經、眼神經、額神經、眶上神經、滑車上神經、眶下神經、淚神經、鼻睫神經、睫狀神經節、短睫神經、長睫神經、滑車下神經、前篩神經、後篩神經；眼動脈、上眼靜脈、下眼靜脈；視神經；顴骨；視神經管、上眶裂、眶上孔、眶下孔 |
| B. 摘要沒寫，只在骨學講義 | 9 | 額骨、上頜骨、淚骨、篩骨、蝶骨、顎骨（眼眶各骨）；下眶裂、前篩孔、後篩孔 |
| C. 摘要沒寫，只在共筆的必考清單 | 30 | 眼球與附屬器：上（下）眼瞼瞼結膜、球結膜、上（下）眼瞼瞼板、角膜、角膜緣、鞏膜、鞏膜靜脈竇、虹膜、瞳孔、睫狀體、睫狀肌、睫狀突、脈絡膜、水晶體懸韌帶、水晶體、房水、玻璃體、視網膜、鋸齒緣、視盤、黃斑部、中央小凹、淚小管、淚囊、鼻淚管、上斜肌滑車；視覺路徑：視交叉、上丘（共筆歸在腦部，不在眼部）。下眼瞼兩項是上眼瞼兩項的對側，清單只列上眼瞼 |
| D. 摘要、共筆、講義都沒有（網站額外加的） | 8 | 小樑網、淚湖、外直肌制止韌帶、內直肌制止韌帶、鼻睫神經至睫狀神經節的交通支、視徑、外側膝狀體、上丘臂 |

C、D 兩類共 38 項，佔眼題庫將近一半，就是使用者看到的「不相關結構」：摘要的眼部只有眼眶內容（眼外肌、眼眶神經與血管、淚腺、總腱環、眼眶孔裂），沒有眼球內部構造，也沒有視覺路徑。眼球壁、視網膜、水晶體與眼內液這三個 Quiz 分區的題目全部屬於 C 類；「視神經與視覺路徑」分區 6 項裡只有視神經是摘要有寫的。

### 摘要有寫、眼題庫沒有的

| 結構 | 現況 |
| --- | --- |
| 淚腺動脈、視網膜中央動脈 | 沒有模型（已知缺項，分級乙，示意模型） |
| 前篩動脈、後篩動脈 | 必考清單算已有，但不在眼題庫 |

### 建議（交總管；要使用者決定）

| 編號 | 問題 | 嚴重程度 | 建議負責 |
| --- | --- | --- | --- |
| EY-01 | 眼題庫 83 項中 38 項不在摘要（C 類 30 項來自共筆、D 類 8 項任何清單都沒有），溫習時分不出哪些是考試重點。建議給使用者三個選擇：(1) 眼題庫預設只出摘要有寫的（A 類，必要時加 B 類），其他放在「延伸」選項；(2) D 類 8 項移出 Quiz 與學習關卡，只留在眼詳細模式；(3) 維持現狀。依 2026-11-28「摘要為總基準、摘要沒寫的排最後」，建議 (1)。**使用者 2026-12-20 決定採用 (1)：眼題庫預設只出摘要有寫的（A 類 36 項），B、C、D 類放在「延伸」。** | 影響使用 | 總管（學習／Quiz） |
| EY-02 | 視交叉與上丘列在必考清單的腦部而不是眼部，視徑、外側膝狀體、上丘臂任何清單都沒有，卻是 Quiz「眼」裡的一個分區。建議移到「腦」或標為延伸。 | 外觀小問題 | 總管（學習／Quiz），等使用者決定 |
| EY-03 | 摘要有寫的淚腺動脈、視網膜中央動脈沒有模型；前篩動脈、後篩動脈網站算有，但不在眼題庫。 | 影響使用 | 示意模型（建模）；總管（加進眼題庫） |

## 學習、Quiz、模擬考試逐項核對：腹部內臟必考清單（2026-12-16，總管轉交）

範圍：`docs/required-structures/abdomen.json` 全部 464 項（要求 3D 的 431 項）。只讀，沒有修改模型或內容。核對結果不是使用者批准。

方法：
- **資料面（逐項）：** 用最新 main（#676）加 #674 的正式建置（`vite build`）產生的題庫檔 `models/quiz-*.json`（29 個區域與器官），以網站同一套函式算出每個區域的出題範圍（`namingPool` 加模擬考試的 `examEligible`），再用網站的判分函式 `judgeName` 把清單的英文名與中文名逐一對每個可出題構造判分。學習關卡、Quiz、模擬考試讀的是同一份題庫（`app/quiz/lessons.ts`、`app/quiz/setup.ts`、`app/quiz/exam.tsx` 都用 `namingPool`），腹部與各器官題庫沒有設定只在某一級出題的例外，所以同一個構造在三種模式裡要嘛都出、要嘛都不出。
- **畫面（抽查）：** 同一個正式建置（`vite preview`，桌面 1440×900，軟體繪圖）。學習：腹部關卡地圖（骨、肌肉、神經、動脈、靜脈、器官結構等類別都有關卡，可開始）（[截圖](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/f91b1aa0fd6e9f2a6d0ae80b3639e41ae3d162c2/qa-report/abdomen-walk-1216/learn-map.jpg)）；模擬考試：只選「腹部」、10 站，逐站看針指的構造，交卷後對照答案（[10 站](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/f91b1aa0fd6e9f2a6d0ae80b3639e41ae3d162c2/qa-report/abdomen-walk-1216/exam-10-stations.jpg)、[成績與答案](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/f91b1aa0fd6e9f2a6d0ae80b3639e41ae3d162c2/qa-report/abdomen-walk-1216/exam-result.jpg)）；Quiz：腹部 6 題，按「顯示答案」看綠色標示的位置與資料卡（[6 題答案畫面](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/f91b1aa0fd6e9f2a6d0ae80b3639e41ae3d162c2/qa-report/abdomen-walk-1216/quiz-6-answers.jpg)）。抽到的 16 個構造（下胰十二指腸動脈、左腎靜脈、右髂腰靜脈、結腸邊緣動脈、左大內臟神經、右髂腹下神經、後下與後上胰十二指腸動脈、左腹外斜肌、右結腸靜脈、橫膈、左腎上腺、上腸繫膜動脈、右主動脈腎神經節、右肋下靜脈、第二腰椎）都能載入，針或綠色標示落在該構造上、所在系統與大致位置合理，沒有頁面錯誤。只是抽查，不等於逐項在畫面確認；模擬考試的出題角度是隨機的，側面角度下左右要使用者再看。

### 結果

| | 項數 |
|---|---|
| 清單總數 | 464 |
| 不要求 3D（組織學、概念） | 33 |
| 要求 3D | 431 |
| 至少一個區域或器官的三種模式都會出題 | 347 |
| 三種模式都不會出題 | 84 |
| 會出題，但照清單寫法作答被判錯（見 AQ-04；清單名稱裡括號內的別稱不計） | 13 |

會出題的 347 項中，約 210 項只在器官詳細模式的題庫（胃、腸、腎、肝膽、十二指腸胰脾、腹膜、腹前壁、腹股溝管等）或骨盆與會陰、胸腔題庫出題。學生在 Quiz 或模擬考試只勾「腹部」時，這些項目不會出現，要同時勾相關器官。

### 問題清單

| 編號 | 項目 | 問題 | 證據 | 嚴重程度 | 建議負責 |
|---|---|---|---|---|---|
| AQ-01 | 有模型、三種模式都不出題（28 項） | 前上髂棘、髂窩、恥骨脊、恥骨線、髂恥隆凸、肋弓、骨盆入口、骨盆緣、大骨盆、真骨盆、頸靜脈切跡、弓狀線、胸腰筋膜、膈神經、腰神經叢、肋下神經、奇神經節、主動脈叢、白交通支、深旋髂動脈與靜脈、上膈動脈、心包膜膈動脈、臍旁靜脈、食道靜脈、胸腹壁靜脈、腰奇靜脈、外胸靜脈。網站上點得到、有資訊卡，但不會出題。原因：腹部題庫排除骨性標誌類的網格（`scripts/prepare-quiz.mjs` 約第 423 行）；胸腔、四肢題庫只讀圖譜網格，不讀補充結構包；上膈動脈被腹部題庫當成「屬於胸腔」排除，胸腔題庫卻沒有它，兩邊都不出。 | 題庫檔逐項判分 | 影響使用 | 總管（Quiz） |
| AQ-02 | 整體不出題，只問組成部分（11 項） | 食道（整條）、肝臟（整個）、幽門、腎盂、小網膜、壁層腹膜、腹壁淺筋膜、肝靜脈（總稱）、交感神經幹（總稱）、椎間盤、肋軟骨。器官詳細模式的規則是「表面有標示的宿主網格不出題」，只問表面各部；例如肝只問各葉、裸區，食道只問各狹窄與腹段。清單把整體列為必考，考試可能直接指整個器官。 | 同上 | 影響使用 | 總管（Quiz） |
| AQ-03 | 只有資訊卡、沒有網格（44 項） | 腹膜、臟層腹膜、腹膜腔、大囊、小囊、膈下隱窩、肝腎隱窩、結腸旁溝、腹膜後腔、腹膜前腔、胃脾韌帶、脾腎韌帶、橫膈脾韌帶、橫膈結腸韌帶、腹直肌鞘前後壁、腹內斜肌與腹橫肌腱膜、腹膜外筋膜、肉膜、腹部 12 組淋巴結與腋淋巴結、胸骨旁淋巴結、肝門三體、腎髓質、腎門、上胰十二指腸動脈、上腎上腺動脈、腰內臟神經、胃管、肝胰壺腹括約肌、肝段、膽囊三角等。必考清單核對腳本把「只有資訊卡」算作存在，但沒有網格就不能出點選或命名題。 | 同上；`scripts/check-required-abdomen.mjs` 的 CARD-ONLY | 影響使用（考試後補模型的候選） | 總管 |
| AQ-04 | 照清單寫法作答被判錯（13 項，另腎乳突） | 單複數：Renal pyramid、Renal column、Minor calyx、Major calyx（腎題庫用複數 pyramids／columns／calyces；calyx 與 calyces 差太遠，直接判錯）、Middle／Inferior rectal veins（腸題庫用單數，只算「接近」）。用詞：Ureteropelvic junction（網站：pelvi-ureteric junction）、Ligament of ovary（網站：ovarian ligament）、Prevertebral ganglia（腹部題庫只有 celiac ganglion，總稱不接受）。中文：腎乳突（網站：腎乳頭，英文 Renal papilla 也判錯，所以這項等於不出題）、下腹神經（網站：腹下神經）、交感神經幹（腹部題庫只有「交感神經幹腰段」，中文總稱不接受，英文卻接受）、第 11 肋／第 12 肋（網站：第十一肋骨／第十二肋骨）。只勾單一區域時另有：腹部題庫的 gastro-epiploic 與清單的 gastro-omental 不互通（腹部題庫的別名規則遇到「左右寫在名稱裡」的構造不加別名，`scripts/lib/trunk-quiz-source.mjs` 約第 98 行）；睪丸動脈、靜脈在腹股溝管題庫不接受 gonadal。 | `judgeName` 逐一判分 | 影響使用（答對被判錯） | 總管（Quiz 別名，純資料） |
| AQ-05 | 交感神經幹的總稱 | 「肌肉的 X part of Y 可答 Y」的規則（`wholeMuscleOf`）也套用在神經上，打「Sympathetic trunk」會被判為「交感神經幹腰段」的正確答案，但打中文「交感神經幹」判錯，中英不一致。 | 同上 | 外觀小問題 | 總管（Quiz） |
| AQ-06 | `docs/quiz-scope-counts.md` 文字 | 例外清單中骨盆女性副本（不出題）被寫成「只開放第級」，缺了級數。只是報告文字，不影響出題。 | 該檔末段 | 外觀小問題 | 總管 |
| AQ-07 | 腹部題庫的答題資料卡不完整 | 腹部區域題庫 165 個構造中只有 69 個資料卡欄位齊全（骨 2/19、肌肉 9/9、神經 10/19、動脈 23/52、靜脈 9/36、器官構造 16/30）；例如左腎上腺缺「說明」、右主動脈腎神經節的來源、走向、分支、支配範圍都顯示「尚無資料」。器官詳細模式（胃、腎、肝膽、腸等）的資料卡全部齊全。完成標準要求每項都有資訊卡。 | `docs/quiz-card-gaps.md`（生成檔）；[Quiz 答案畫面](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/f91b1aa0fd6e9f2a6d0ae80b3639e41ae3d162c2/qa-report/abdomen-walk-1216/quiz-6-answers.jpg) | 影響使用 | 總管（資訊卡） |

## 12/13 顏面神經五支與模型 PR 3D 截圖檢查（總管轉交）

- 測試環境：最新 main（d7d22b4a，含 #626 整合的 12 個 PR）本機正式 build（vite build + vite preview），headless 瀏覽器軟體繪圖，桌面 1440×900；iPad 為 Playwright 觸控模擬（不是真機）。每次只開一個瀏覽器。
- 方法：在網站搜尋該結構 → 選取 → Focus → 由固定角度（側面、正面、後面或下面）截圖；部分加「單獨顯示」。器官詳細模式用頁面的六個視角按鈕，再選 3–4 個 PR 新增的構造。
- 位置與形狀依公開資料（Gray's Anatomy 1918、OpenStax）核對，**請使用者核對**；細小構造在這個距離只看得到大概位置，形狀細節未判斷。核對結果不是使用者批准。
- 截圖（拼圖）：`https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/<檔名>`，檔名列在各項。

### (a) 顏面神經五支（#578）：存在、可見、可點選、可單獨顯示，沒有缺

| 項目 | 桌面 | iPad 橫向（模擬） |
|---|---|---|
| 搜尋（左右兩側都有選項） | 五支都找到，資訊卡標題正確 | 頰支正常 |
| 3D 畫面直接點選 | 五支都點中，資訊卡正確 | 觸控點中（右側頰支），標題正確 |
| 單獨顯示（Isolate／Unisolate） | 五支都只剩該支，可恢復 | 頰支正常 |
| 頁面錯誤 | 0 | 0 |

截圖：[顳支選取](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/fn-temporal-selected.jpg)、[顳支單獨顯示](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/fn-temporal-isolate.jpg)、[頰支](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/fn-buccal-selected.jpg)、[頸支](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/fn-cervical-selected.jpg)。形狀由圖譜原網格切出，未逐支對照公開資料，請使用者核對。

小問題（外觀，不影響溫書）：單獨顯示神經時，系統面板底部寫「可見 0 件」（神經圖層不計入件數）；五支資訊卡的 Region 欄，頸支寫 head and neck，其他四支寫 nervous system。

### (b) 發現的問題（交總管分派）

| 編號 | 嚴重程度 | 類別 | 問題 | 截圖 | 建議 |
|---|---|---|---|---|---|
| HN-42 | 影響使用（可能令人誤會） | 第一類（介面） | 由搜尋選「喉室」會進入特殊區域顯示（全身淡化、標籤「前庭襞 — 上界」「聲帶襞 — 下界」）。之後再搜尋選其他結構（例如左外頸動脈），特殊區域**不會離開**：兩個標籤繼續顯示在不相關的資訊卡旁邊，系統開關也不生效。程式上 `spaceId` 只在切換區域、重設或再按同一個區域時才清除，一般結構的選取（`choose`）沒有清除；所以應該所有由搜尋進入的特殊區域都會這樣（實測喉室、坐骨肛門窩）。重現：搜尋「laryngeal ventricle」選左喉室 → 搜尋「external carotid artery」選左側。 | [hn2c.jpg](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/hn2c.jpg)（下排左：喉室；下排右：之後選外頸動脈，標籤仍在） | 選取一般結構時離開特殊區域，或保留區域但隱藏不相關的標籤 |
| HN-43 | 請使用者核對（可能令溫書學錯） | 第二類（模型形狀） | 鼻黏膜（#573）：側面看大部分位於骨性梨狀孔之前，佔了外鼻的範圍，向前凸出面部骨骼約 2 cm；正面看只見於一側鼻腔。依公開資料，鼻黏膜襯在鼻腔內（鼻中隔、外側壁、鼻甲），鼻前庭是皮膚。 | [muc.jpg](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/muc.jpg) | 請使用者確認形狀與範圍 |
| PP-07 | 請使用者核對（可能令溫書學錯） | 第二類（模型形狀） | 子宮詳細模式（#550）：子宮下方的陰道（顏色與資料核對為 Vagina）呈大型梨形，寬度約為子宮體兩倍，下端膨大，側面看垂直向下。依公開資料，陰道是前後壓扁的肌性管道，由前庭向上向後走；子宮通常前傾前屈。子宮體、子宮底、子宮頸、圓韌帶、闊韌帶、卵巢、輸卵管的選取與位置未見問題。 | [ut2.jpg](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/ut2.jpg)、[ut3.jpg](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/ut3.jpg) | 請使用者確認陰道大小與方向 |
| PP-08 | 請使用者核對 | 第二類（模型位置） | 左下臀靜脈（#548）有 2 件，其中一段沿大腿後面向下延伸到約股骨中段；右下臀靜脈只有 1 件。另：左內髂靜脈 4 件、右 9 件（件數不同不一定是錯）。 | [pp1.jpg](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/pp1.jpg)（上排第 3、4 張） | 請使用者確認左側長段是否應保留、左右是否應一致 |
| PP-09 | 外觀小問題（請核對） | 第一類（資料分組） | 坐骨肛門窩（#564）：資料把「髖骨（坐骨）」放在「底」分組，但畫面標籤寫「外側骨壁」。依公開資料，此窩的底是會陰皮膚與淺筋膜，坐骨在外側壁。若面板以「底」標示就會不一致；面板分組顯示未截圖確認。 | [pp4.jpg](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/pp4.jpg) | 改放外側界分組 |

### (b) 已看過、未見問題的 PR

位置大致符合公開資料（請使用者核對）；「未判斷」表示這次的角度或距離看不清楚。

| 區域 | PR | 看了什麼 | 結果 | 截圖 |
|---|---|---|---|---|
| 頭頸 | #578 | 見 (a) | 未見問題 | 見 (a) |
| 頭頸 | #573 | 上頜竇、額竇、蝶竇、中篩竇、鼻咽、口咽、喉咽、顎扁桃、聲帶襞、前庭襞、中鼻甲、上鼻甲、鼻黏膜 | 除 HN-43 外未見問題；聲帶襞在前庭襞下方。鼻甲在側面被骨遮住，只看單獨顯示（形狀未判斷）；喉室見 HN-42 | [573a](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/573a.jpg)、[573b](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/573b.jpg)、[hn2a](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/hn2a.jpg) |
| 頭頸 | #509 | 外頸動脈（下頜支後方）與上甲狀腺、舌、顏面、升咽、枕、後耳、上頜、淺顳動脈 | 未見問題（由下面看的兩張鏡頭在體內，不算） | [hn2a](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/hn2a.jpg)、[hn2b](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/hn2b.jpg) |
| 頭頸 | #528 | 顴小肌（左） | 未見問題：起於顴骨、止於上唇，與顴大肌平行 | [hn2c](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/hn2c.jpg) 上排 |
| 腹部 | #502 | 十二指腸、胰、脾詳細模式六視角；大十二指腸乳突、主胰管、脾門 | 未見問題（乳突細節未判斷） | [org-duodenum-pancreas-spleen](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/org-duodenum-pancreas-spleen.jpg) |
| 腹部 | #523、#559 | 肝、膽詳細模式六視角；肝裸區、肝靜脈、膽管、肝門 | 未見問題 | [org-liver-gallbladder](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/org-liver-gallbladder.jpg) |
| 腹部 | #514、#540、#565 | 腎詳細模式六視角；腎錐體、腎動脈、腎盂、腎靜脈 | 未見問題（12/12 已看過腎門血管次序） | [org-kidney](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/org-kidney.jpg) |
| 腹部 | #542 | 腎上腺詳細模式六視角；髓質、球狀帶、腎上腺靜脈 | 未見問題；髓質與球狀帶在內部，被膜遮住，選取後看不到高亮（未判斷） | [org-adrenal](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/org-adrenal.jpg) |
| 腹部 | #531 | 小腸與大腸詳細模式六視角；迴盲部、結腸帶、肛管 | 未見問題 | [org-intestines](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/org-intestines.jpg) |
| 骨盆與會陰 | #551 | 中、下直腸動脈與靜脈（在小腸與大腸詳細模式，主畫面搜尋不到是設計如此） | 四條都可搜尋、選取，接到直腸下段與肛管一帶；細節未判斷 | [int](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/int.jpg) |
| 骨盆與會陰 | #548 | 上臀靜脈、下臀靜脈、內髂靜脈 | 上臀靜脈未見問題；下臀靜脈見 PP-08 | [pp1](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/pp1.jpg) |
| 骨盆與會陰 | #571 | 內陰動脈（側、後、下面） | 未見問題：出坐骨大孔、繞坐骨棘、沿坐骨肛門窩外側壁向前 | [pp1](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/pp1.jpg) |
| 骨盆與會陰 | #570 | 陰莖背動脈（男） | 未見問題：沿陰莖背面，未見穿入髖骨 | [pp1](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/pp1.jpg) |
| 骨盆與會陰 | #541 | 陰莖腳（男，下面、側面、單獨顯示） | 未見問題：沿坐骨恥骨枝 | [pp2](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/pp2.jpg) |
| 骨盆與會陰 | #498 | 坐骨棘（男、女）、坐骨粗隆的骨面標示 | 未見問題：坐骨棘在坐骨大、小切跡之間 | [pp2](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/pp2.jpg)、[pp5](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/pp5.jpg) |
| 骨盆與會陰 | #529 | 腰神經叢、薦神經叢、腰薦神經幹、上腹下神經叢、下腹下神經叢 | 前四項未見問題（示意圓管）；下腹下神經叢被骨遮住，未判斷 | [pp2](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/pp2.jpg)、[pp5](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/pp5.jpg) |
| 骨盆與會陰 | #564 | 坐骨肛門窩特殊區域 | 可開啟，邊界、頂、內容物標籤正常；見 PP-09 | [pp4](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/pp4.jpg) |
| 骨盆與會陰 | #550 | 子宮詳細模式六視角；卵巢、輸卵管、闊韌帶、子宮頸、子宮底、子宮體、圓韌帶 | 見 PP-07 | [org-uterus](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d28be1a9a4d0fd94fa515c2c6c904d386ed06ba/qa-1213-model-check/org-uterus.jpg) |

未做：(c) 12/16 晚全範圍回歸與完整模擬跑考。

## 12/12 補做回歸（12/11 暫停後；總管轉交）

本機最新 main（#622）`vite build` + `vite preview`。核對結果不是使用者批准。iPad 是觸控模擬，不是真機。12/11 起凍結，只核「會令溫書學錯」的問題。

### #615 之後合併的項目

| 項目 | 結果 |
|---|---|
| NV-08（#622，上臀神經與薦神經叢） | 已修正：右薦神經叢不再伸到髖外側（範圍 x −50 至 −14 mm），兩側上臀神經都在坐骨大孔處（x ±50、y 約 941 mm）由薦神經叢發出。右側相距 0.5 mm；**左側相距約 2.7 mm**（以頂點計，實際表面距離可能較小），未在 3D 畫面確認是否看得到縫隙 |
| NV-09（#622，肋下神經） | 已修正：左右肋下神經都已接上（0.0–0.2 mm） |
| AB-10、AB-11（#619，網膜帶、乙狀結腸間隱窩） | 已修正 |
| #604 手寫作答模式 | 桌面（滑鼠）與 iPad 直向（觸控）各考一次 5 站：每站可切換手寫、在手寫區寫字，考完後逐站顯示「我的手寫」與正確答案，三個自評按鈕可用，最後到成績頁；沒有頁面錯誤（[iPad 對答案畫面](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/00196879a68f1a0f9ef85bdd18ea44e6a2c6f016/qa-report/organs1212/hand-p-grade.jpg)、[桌面作答畫面](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/00196879a68f1a0f9ef85bdd18ea44e6a2c6f016/qa-report/organs1212/hand-d-station.jpg)） |

| 編號 | 問題 | 嚴重程度 | 建議負責 |
|---|---|---|---|
| FT-07 | 手寫對答案時，左右只以小字顯示「你選的左右」，和正確答案不同時沒有提示（例：選「左」，正確答案是 Right anterior sacro-iliac ligament），學生容易只看名稱就自評「全對」。建議左右不符時標紅或自動算錯。 | 影響使用 | 總管（學習／Quiz） |

### 器官詳細模式（使用者優先：腹部與骨盆內臟）

14 個器官詳細模式（胃；十二指腸、胰、脾；腎；肝膽；小腸大腸；腎上腺；子宮輸卵管卵巢；腹膜；腹股溝管；腹部分區；腹部淋巴；膀胱；前列腺與精囊；睪丸與副睪）在桌面 1440×900 都能載入，沒有頁面錯誤或橫向捲動（[14 個模式總覽](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/00196879a68f1a0f9ef85bdd18ea44e6a2c6f016/qa-report/organs1212/organ-modes.jpg)）。放大檢查腎與腎上腺：下腔靜脈在病人右側、主動脈在左；左腎靜脈經主動脈前方；右腎動脈、右側腎上腺動脈經下腔靜脈後方；右腎上腺呈三角形、左側呈新月形，**未見錯誤**。其餘 12 個模式只看了總覽圖，沒有逐一旋轉或切面檢查（用量考量），請使用者溫習時留意。

### 仍未修（12/10 報告後沒有改動）

NV-01 至 NV-04（頦神經、右膈神經上端、迷走神經後幹、上腸繫膜神經節）；SW-03 至 SW-05（吞嚥動畫）。

## 12/10 第三階段全範圍回歸核對（2026-12-10）

本機最新 main（#609）`vite build` + `vite preview`。核對結果不是使用者批准。iPad 是 Playwright 觸控模擬、1 倍解析度，**不是真機**。12/11 起凍結，只核「會令溫書學錯」的問題。

### 一、之前報告的問題現況

| 問題 | 現況 |
|---|---|
| HN-39（臼齒名稱） | 已修正（#515） |
| AB-09、HN-40、HN-41（外側薦動脈、舌骨上支、喉上神經卡） | 已修正（#536） |
| PP-06（陰莖淺背靜脈分左右） | 已修正（#503） |
| VS-06、VS-08（腹部）、VS-09、VS-10 至 VS-14 | 已修正（#479 已合併）。全站重掃：考試範圍內沒有動脈接靜脈、跨左右或接錯屬支的連接管；剩下 8 條動脈接靜脈與 1 條體肺循環錯接都在四肢與胸腔（考試後）。浮空仍是胸腔 2 件（考試後）與臍旁靜脈 2 段（示意件） |
| NV-05（薦神經叢沒有建模） | 已修正（#529）：坐骨、陰部、臀下等神經已經接回脊神經 |
| NV-06（上臀神經浮空） | **只修了右側**，見下方 NV-08 |
| NV-07（交感幹只到 T12–L1） | 已補腰段、薦段（#529） |
| NV-01（頦神經浮空，沒有下齒槽神經） | 未修正：仍離最近的神經 16 mm |
| NV-02（右膈神經上端沒有接 C3–C5） | 未修正：右側上端仍只離迷走神經 1.7 mm；左側距迷走神經 0.6 mm，仍沒有接到 C3–C5 |
| NV-03（迷走神經後幹浮空） | 未修正（離最近神經 3.3 mm） |
| NV-04（上腸繫膜神經節浮空） | 未修正 |
| SW-03、SW-04、SW-05（吞嚥動畫：食團浮在舌上、看不到舌貼硬顎、軟顎是圓柱） | 未修正：11/28 之後吞嚥動畫沒有改動 |

### 二、新發現

| 編號 | 問題 | 證據（mm，x 正值為病人左） | 嚴重程度 | 建議負責 |
|---|---|---|---|---|
| NV-08 | 腰薦神經叢（#529）左右不對稱：**右**薦神經叢多了兩段管子，由骨盆內向外伸到髖外側、髂嵴高度（x −140、y 979–991、z −26 至 −1；另一段 x −81 至 −27），接到上臀神經的**遠端**；上臀神經應在坐骨大孔附近由薦神經叢（L4–S1）發出，不會從骨盆內經髂嵴高度橫到外側。**左**側沒有這兩段，左上臀神經仍浮空（離左薦神經叢 12.9 mm）。 | 右薦神經叢第 0、1 塊的範圍；左上臀神經最近點 (40.6, 945.5, −61.2)。依數值判定，**未在 3D 畫面確認** | 會令溫書學錯 | 示意模型（神經） |
| NV-09 | 左右肋下神經（#529 示意件）整條沒有接觸其他神經，離交感幹 1.6 mm；肋下神經是第 12 胸神經前支，應接回胸神經。 | 最近點右 (−22.0, 1150.1, −38.5)、左 (21.4, 1149.9, −38.6) | 外觀小問題 | 示意模型（神經） |

### 三、模擬考試（每區一次）

頭、頸、腹部、骨盆與會陰四個範圍，各在桌面 1440×900、iPad 直向 820×1180、iPad 橫向 1180×820 完整考一次（每次 5 站、每站 30 秒），共 12 次：全部能由設定、開始、每站作答到成績頁完整做完，沒有頁面錯誤、橫向捲動、被遮住或被裁切的按鈕；結果頁「重看出題角度」按鈕已達 44 點。抽到的 60 題名稱未見與必考清單不符。

### 四、必考清單缺項（12/10）

用與之前相同的方法重算（「已有」含名稱配對；11/29 之前另列的「只有組成部分」這次併入已有）：

- 腹部（共 431 項）：已有 338、只有資訊卡 71、**缺 22**（11/29 為缺 170）。
- 骨盆與會陰 3D 模型（共 169 項）：已有 121、只有資訊卡 20、**缺 28**（11/29 為缺 66）；區域標示（共 170 項）：已有 80、只有資訊卡 23、缺 67；僅資訊卡項目（共 50 項）：已有 15、缺 35。
- 依第二次跑考摘要新增的骨盆與會陰清單（38 項）：已有 3、缺 35。

### 五、11/29 之後合併的資訊卡

由一個未參與撰寫的 agent 逐張覆查，核對工作階段再依公開資料複核：#533（頭部 85 張）、#549（筋膜、腹膜皺襞與骨盆韌帶 30 張）、#576（腹直肌鞘前後壁 2 張）。只列錯誤：

| 編號 | PR | 問題 | 嚴重程度 | 建議負責 |
|---|---|---|---|---|
| AB-10 | #549 | 「網膜帶（taenia omentalis）」卡寫在橫結腸上是「朝後上方、大網膜附著的一條」（英文 posterosuperior band）。在橫結腸，大網膜附著的網膜帶是**前上方**那一條；朝後、接橫結腸繫膜的是結腸繫膜帶。中英文都要改。 | 會令溫書學錯 | 總管（資訊卡） |
| AB-11 | #549 | 「乙狀結腸繫膜」卡中文寫「可使乙狀結腸扭轉，在其根部兩側形成乙狀結腸間隱窩」：乙狀結腸間隱窩只有一個，位於倒 V 形根部的頂點下方（左輸尿管在其後方），與扭轉沒有因果關係；英文寫法正確，中英不一致。 | 影響使用 | 總管（資訊卡） |

其餘未見錯誤（依公開資料核對，請使用者核對）。

### 六、做不完的項目（原因與剩餘清單）

原因：用量有限（使用者 11/28–11/30 指示），本次優先做全站血管與神經重掃、12 次模擬考試、資訊卡文字與缺項重算；11/29 之後合併的模型 PR 只做了數值掃描（血管、神經），**沒有逐一在 3D 畫面截圖確認形狀與位置**。剩餘（都已合併，建議使用者用網站看，或下次核對補做）：

- 頭頸：#578 顏面神經五支、#573 副鼻竇／鼻黏膜／咽三部／鼻甲／扁桃體／聲帶襞／前庭襞／喉室、#509 頸外動脈 8 條分支、#528 顴小肌。
- 腹部：#502 十二指腸胰脾、#523／#559 肝膽、#514／#540 腎與腎血管、#565 右腎竇血管（AB-01）、#542 腎上腺、#531 小腸與大腸詳細模式。
- 骨盆與會陰：#550 子宮輸卵管卵巢、#548 骨盆靜脈重建、#551 直腸中下血管、#570 陰莖背動脈、#571 內陰動脈末端、#564 坐骨肛門窩、#541 陰莖腳、#498 骨盆區域標示、#529 腰薦神經叢（數值已查，見 NV-08、NV-09）。
- 吞嚥動畫 SW-06（iPad 引線）未重測；十二對腦神經動畫、腦詳細模式介面（#554）未測。
- 頸外動脈末端與淺顳動脈起點的頂點距離約 3.2 mm（頸部血管模組以頂點計，實際表面距離可能較小），未在 3D 畫面確認是否有可見缺口。


## 加查 2026-11-29 晚（使用者要求；最新 main #532）

核對結果不是使用者批准。資訊卡由一個未參與撰寫的 agent 獨立覆查 266 張（#513 共 29、#525 共 179、#532 共 58），核對工作階段再依公開資料複核：

| 編號 | PR | 問題 | 嚴重程度 | 建議負責 |
|---|---|---|---|---|
| AB-09 | #525（已合併） | 「外側薦動脈」走向寫「位於前薦孔的外側」（英文同）。下支斜越梨狀肌與薦神經前方，沿前薦孔的**內側**下行。中英兩句都要改。 | 會令溫書學錯 | 總管（資訊卡） |
| HN-40 | #525（已合併） | 「舌骨上支」來源英文寫 from its first part, in front of the posterior border of hyoglossus：舌動脈第一段在舌骨舌肌後緣的**後方**，in front of 與 first part 互相矛盾；中文「之前」也容易讀成「前方」。 | 影響使用 | 頭頸資訊卡 |
| HN-41 | #513（已合併） | 「喉上神經」走向中文寫「在頸內動脈內側、咽側壁後方下行」：應為沿咽側壁、在頸內動脈的後內側下行，不在咽的後方（英文 along the side of the pharynx 正確）。 | 影響使用 | 頭頸資訊卡 |

模擬考試（最新 main，含 #503、#512、#526）：骨盆與會陰（桌面、iPad 直向）、頭頸（桌面）各 5 站，都能完整做完，沒有頁面錯誤；結果頁每站有「重看出題角度」按鈕，但按鈕高 36 點，低於 iPad 建議的 44 點（外觀小問題）。#507（會陰深層示意模型，已合併）形狀與位置本次未在 3D 畫面確認。

核對工作階段依使用者 2026-11-29 用量指示，暫停至 12/5（週六）。

## 每日覆查 2026-11-29（排程，第二次）

本機最新 main（#508）`vite build`。核對結果不是使用者批准；#479、#503、#507 未經使用者批准，不可合併。今日第二個文件 PR：前一個（#504）在總管要求 #479 重掃之前已合併。

### #479 VS-14 修正後重掃（head 59cd3f7e；其後 3a3bcadf 只改截圖腳本）

本機最新 main＋#479 build，全站血管重掃；核對結果不是使用者批准，#479 未經使用者批准不可合併。

- VS-14 已消失：左外髂靜脈末端件不再建連接管，只剩約 3 mm 圓頭。
- VS-10 至 VS-13 沒有回退：右睪丸動脈、右上臀動脈、左下臀動脈都不再接到靜脈；右肝靜脈後下段屬支接回右肝靜脈。
- 與 main 相比，新出現的只有「右閉孔靜脈接右內髂靜脈」，解剖上正確。浮空仍是胸腔 2 件（考試後）與臍旁靜脈 2 段（示意件）。
- 外髂靜脈到股靜脈的連續性（頂點間最近距離）：左 1.16 mm，與 main 相同，沒有新缺口；右 0.77 mm（main 1.29 mm）。外髂靜脈與總髂靜脈（左 0.17、右 0.41 mm）、下腹壁靜脈（左 0.48、右 0.2 mm）都相連。依數值判定，未在 3D 畫面確認。

### 新 PR 與更新

- AB-08（半月線卡）：**已修正**（#508）。
- PP-06（陰莖淺背靜脈分左右）：#503 已改為中線單一構造（未合併）。
- #506（後胃、短胃、下臀動脈、咽後間隙卡第二輪修正）：未見錯誤。
- #507（open，會陰深層結構：會陰膜、會陰體、尿道外括約肌、會陰深橫肌、陰莖球）：說明文字依公開資料核對，未見錯誤；示意模型的形狀與位置本次**未在 3D 畫面確認**，請以 PR 附圖核對。
- #509、#505、#498（草稿）：未測。

### 必考清單缺項

#501 依第二次跑考摘要補了名稱：腹部清單（3D）由 428 增至 431 項；骨盆與會陰另有新清單 `pelvis-perineum.json` 38 項（用專案腳本 `check-required-pelvis.mjs` 計算：已有 1、缺 37）。

- 腹部缺 185 → 170：#493 新增資訊卡，18 項由「缺」變為「只有資訊卡」（提睪肌、腰小肌、髂腰肌、半月線、腱劃、弓狀線、三層腱膜、腔隙韌帶、髂恥韌帶、聯合肌腱、三條弓狀韌帶、恥骨梳韌帶、淺腹股溝環內外側腳）；另新增 3 項（提睪靜脈、睪丸白膜、McBurney 點），都缺。
- 骨盆與會陰 3D 缺 69 → 66：#452 合併後，球海綿體肌、坐骨海綿體肌、會陰淺橫肌改為已有。弓狀線改為只有資訊卡。

摘要總清單（`docs/summary-checklist.md`）各區「沒有模型」：頭部 259、頸部 61、腹部 142、骨盆與會陰 109（11/28 整理時的數字）。之後每日以必考清單重算，並對照摘要總清單的分級（甲級項目優先）。

## 每日覆查 2026-11-29（使用者要求，提早做）

本機 build：最新 main（#499）＋#479（更新後）＋#503，只在本機合併測試，沒有推送。核對結果不是使用者批准；#479、#503、#492、#501、#452、#476 都**未經使用者批准，不可合併**。iPad 是觸控模擬、1 倍，不是真機。

### #479（血管連接規則，已更新）全站重掃

- 11/28 報告的 VS-10 至 VS-13（右睪丸動脈接左腎靜脈、上臀動脈接上臀靜脈、下臀動脈落在上臀靜脈、右肝靜脈屬支改接中肝靜脈）**全部已修正**。
- 仍然修好：左腰升靜脈錯接、肝靜脈 7 件浮空、臀下靜脈接陰部內靜脈；臀下、陰部內靜脈的末端現在都落在內髂靜脈內。浮空只剩胸腔 2 件（考試後）與臍旁靜脈 2 段（示意件）。
- 新出現 1 條（main 上沒有）：

| 編號 | PR | 問題 | 證據 | 嚴重程度 | 建議負責 |
|---|---|---|---|---|---|
| VS-14 | #479 | 左外髂靜脈的末端件（FJ3484-END）接進**左淺腹壁靜脈**：淺腹壁靜脈是皮下淺靜脈，經大隱靜脈流入股靜脈，不直接接外髂靜脈。 | 遠端 (42.2, 889.7, 48.5) mm，在淺腹壁靜脈內；依數值判定，未在 3D 畫面確認 | 影響使用 | 血管平順 |

### 吞嚥動畫（#494 已合併）

[桌面 12 格放大圖](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/aa3135a4b1fcd300bc0ccfe5a6db309584af4b4b/qa-report/swallow1129/big2-grid.jpg)。SW-01（食團穿進咽縮肌）與 SW-02（食團穿過軟顎）**已修正**：咽期食團走在舌根與咽後壁之間的咽腔內，口腔期末在軟顎下方通過。SW-03（開始時食團浮在舌背上方）、SW-04（看不到舌貼硬顎）、SW-05（軟顎是硬圓柱）仍在；SW-06 未重測。

### 骨盆與會陰 Quiz 區（#503，open；FT-01）

學習、Quiz（第二級開題）、模擬考試（5 站，桌面、iPad 直向、iPad 橫向各一次）都能完整操作，沒有頁面錯誤、橫向捲動或被遮住的按鈕；Quiz 作答框例子改為骨盆構造（FT-06 已修正）。只列問題：

| 編號 | 問題 | 嚴重程度 | 建議負責 |
|---|---|---|---|
| PP-06 | 模擬考題出現「Left superficial dorsal vein of penis 左陰莖淺背靜脈」：陰莖淺背靜脈是一條走在中線的靜脈，不應分左右；考試時還會要求選左右。 | 影響使用 | 生殖＋內臟（名稱交總管） |

### 新合併的資訊卡

- #500（短胃動脈、後胃動脈、臀動脈、咽後間隙、髂腹股溝神經修正）：未見錯誤。
- #493（腹壁肌肉、腱膜、韌帶與骨）：只有一處：

| 編號 | PR | 問題 | 證據 | 嚴重程度 | 建議負責 |
|---|---|---|---|---|---|
| AB-08 | #493（已合併） | 「半月線」卡寫它是「腹橫肌肌腹移行為腱膜的位置」，外側是腹橫肌的肌性部分。半月線是腹直肌（腹直肌鞘）外側緣的弧形線，是三層側腹肌腱膜在腹直肌外緣會合、腹內斜肌腱膜分層的地方，不是腹橫肌移行處。建議改為「腹直肌鞘外側緣，三層側腹肌的腱膜在此會合」。 | `app/quiz/card-data.ts` semilunar line | 影響使用 | 總管（腹部資訊卡） |

其餘依公開資料核對，未見錯誤，請使用者核對。#492（預設中性、乳房隱藏）、#501（必考清單補名稱與摘要總清單）、#502、#498（草稿）本次未測。

## 每日覆查 2026-11-24 至 11-28（合併一次）＋ 11/28 全範圍回歸

工作階段在 11/24 至 11/28 停了，這幾天的每日覆查與 11/28 回歸合併在 11/28 一次做。核對結果不是使用者批准。

方法：本機最新 main（#486）`vite build` + `vite preview`；open PR 另把 #479、#452、#476 合到最新 main 在本機 build，只在本機，沒有推送。iPad 是觸控模擬、1 倍，不是真機。

### 回歸：之前報告的問題現況（最新 main）

| 問題 | 現況 |
|---|---|
| HN-35、HN-36、HN-37（Willis 環說明與百分比） | 已修正（#444 合併前修好） |
| HN-38（甲狀頸動脈幹卡） | 已修正（#485） |
| AB-04、AB-05、FT-02（胃名稱、左迷走神經卡、胃 Quiz 判分） | 已修正（名稱已改成必考清單寫法，舊寫法保留為別名；卡片不再寫「食道上段」） |
| SW-01 至 SW-06（吞嚥動畫） | 未修正：11/23 之後吞嚥動畫沒有再改 |
| NV-01 至 NV-07（神經連續性） | 未修正：11/22 之後神經資料沒有改動 |
| VS-06、VS-08（腹部）、VS-09（血管錯接、浮空） | main 未修正：全站重掃結果與 11/21 完全相同（錯接 A 類 9、B 類 1、E 類 93，浮空 12 件）。修正在 #479（未合併），見下 |
| FT-01（骨盆與會陰 Quiz 區） | 仍未有：Quiz、學習、模擬考試的範圍只有頭頸與腹部（腹部 #482 已合併），沒有骨盆與會陰 |
| FT-05（腹部學習「肌肉 1」副題寫腎、腎上腺） | 未修正 |

### 模擬考試（每區一次，桌面 1440×900、iPad 直向 820×1180、iPad 橫向 1180×820）

頭頸、腹部各 5 站，每站 30 秒，共 6 次完整考試：每站模型載入後才開始倒數，左右按鈕在成對構造時出現，送出後進入下一站，最後顯示成績與每站正確答案。沒有頁面錯誤，沒有橫向捲動、被遮住或被裁切的按鈕。骨盆與會陰沒有考試範圍可選（FT-01）。

| 編號 | 問題 | 嚴重程度 | 建議負責 |
|---|---|---|---|
| HN-39 | 頭頸考題出現「Left upper second secondary molar tooth 左上顎第二恆大臼齒」：英文「second secondary molar」不通順（應為恆齒的第二大臼齒），中文也與必考清單「上排第二顆臼齒」（Second upper molar tooth）不同。請照必考清單改名，舊名留作別名。 | 影響使用 | 頭頸模型（名稱交總管統一） |

### 新 PR 覆查（11/23 之後）

- #485（已合併，腹部與軀幹靜脈資訊卡）：逐欄核對，**未見錯誤**；同時修正了 HN-38。
- #482（已合併，腹部 Quiz 區）：模擬考試已測（見上）。
- #479（open，血管連接規則）：本機 main＋#479 全站重掃。**已修好**：左腰升靜脈接右總髂動脈；肝靜脈 7 件浮空；左腎動脈後支小塊；臀下靜脈接陰部內靜脈（左 3、右 5）與接外側薦靜脈（右 1）。浮空只剩胸腔 2 件（考試後）與臍旁靜脈 2 段（示意件）。**但新出現 4 條錯接**（main 上沒有）：

| 編號 | PR | 問題 | 證據（遠端座標 mm，x 正值為病人左） | 嚴重程度 | 建議負責 |
|---|---|---|---|---|---|
| VS-10 | #479 | 右睪丸動脈的末端件（FJ3617-END 第 2 塊）接進**左腎靜脈**：動脈接靜脈，而且跨過中線。右睪丸動脈應接腹主動脈。 | 遠端 (−0.3, 1105.8, 26.3)，在左腎靜脈內；main 上這件沒有錯接 | 會令溫書學錯 | 血管平順 |
| VS-11 | #479 | 右上臀動脈的末端件（PK-81-END 第 1 塊）接進**右上臀靜脈**（動脈接靜脈）。main 上它接自己的淺支。 | 遠端 (−32.9, 935.3, −62.6) | 影響使用 | 血管平順 |
| VS-12 | #479 | 左下臀動脈的末端件（PK-111-END 第 1 塊）遠端落在**左上臀靜脈**內（動脈接靜脈）；同件另一塊正確接到左內髂動脈。 | 遠端 (28.8, 940.8, −66.7) | 影響使用 | 血管平順 |
| VS-13 | #479 | 右肝靜脈後下段屬支的末端件（FJ3118-END 第 4 塊）改接到**中肝靜脈**（遠端也碰到下腔靜脈）。main 上它接回右肝靜脈。 | 遠端 (−15.3, 1239.1, 19.2) | 影響使用 | 血管平順 |

另有兩條掃描列出、但遠端其實落在內髂靜脈內、解剖上合理的：右臀下靜脈、左陰部內靜脈的末端件，最近的表面分別是上臀靜脈與臀下靜脈，但遠端在內髂靜脈內，不列為問題。以上依數值判定，**未在 3D 畫面清楚確認**（放大截圖時血管重疊，看不清）。

- #452（open，會陰肌肉）：說明文字（起點、止點、神經、作用）依公開資料核對，未見錯誤。男女各 6 件都在骨盆出口、坐骨恥骨支與會陰體之間；男性右坐骨海綿體肌內側緣比左側近中線約 5 mm（左右不完全對稱，外觀小問題）。由下方看的 3D 截圖被大腿與骨盆遮住，看不清，**未在 3D 畫面確認形狀**，請以 PR 附的截圖核對。
- #476（open，胃詳細模式）、#487（open，Quiz 選項文字排版）：本次未測。**#487 未經使用者批准，不可合併**（使用者 2026-11-28）。
- 必考依據（使用者 2026-11-28）：共筆、講義與第二次跑考摘要；摘要總清單整理好後，缺項改用它重算。

### 必考清單缺項

腹部 195 → 185：#485 新增靜脈資訊卡，10 項由「缺」變為「只有資訊卡」（左右生殖腺靜脈、卵巢靜脈、中與下直腸靜脈、食道靜脈、蔓狀靜脈叢、淺與深旋髂靜脈、腰奇靜脈）。骨盆與會陰 3D 缺 72 → 69（蔓狀靜脈叢、中與下直腸靜脈改為只有資訊卡）。這些仍沒有 3D 模型。

## 每日覆查 2026-11-23

本機 build：最新 main（#477）＋#478（吞嚥標籤修正）＋#482（腹部 Quiz 區），只在本機合併測試，沒有推送。

### 吞嚥動畫四期（使用者 2026-11-23 要求；以 #478 為準）

方法：凍結動畫時鐘，在 12 個時間點各拍一張（0、1.2、1.9、2.2、2.4、2.6、2.8、3.0、3.2、3.4、3.7、4.5 秒），桌面 2560×1600 放大咽部，另拍 iPad 直向 820×1180 觸控模擬 4 張（不是真機）。畫面是由左側看的正中矢狀切面，左邊是前方。[桌面 12 格放大圖](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/571883e615dc9046cfab39c173299ad6d7e9624e/qa-report/swallow1123/big-grid.jpg)；[iPad 直向 4 期](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/571883e615dc9046cfab39c173299ad6d7e9624e/qa-report/swallow1123/ipadP-grid.jpg)；[桌面咽期全畫面 t=2.6](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/571883e615dc9046cfab39c173299ad6d7e9624e/qa-report/swallow1123/desk-t2.6.jpg)。

各期的次序與時間合理：口腔期 0–2.0 秒；咽期軟顎先上升（1.8 秒起），喉與舌骨接着上升前移，會厭隨後後翻（2.15 秒起）；上、中、下咽縮肌由上而下依次收縮（2.45／2.75／3.05 秒）；上食道括約肌在食團到達前打開（2.55 秒起），食團通過後關閉；食道蠕動在 3.4 秒開始。狀態列（鼻咽、喉口、呼吸、上食道括約肌）與畫面一致。說明文字依公開資料核對，未見錯誤。只列問題：

| 編號 | 期 | 問題 | 證據 | 嚴重程度 | 建議負責 |
|---|---|---|---|---|---|
| SW-01 | 咽期（2.2–2.6 秒） | 食團經過咽部時**穿進咽後壁的咽縮肌**：食團中心落在咽縮肌那條直帶上，而不是在舌根與咽後壁之間的咽腔內。看起來像食團在肌肉裡面走。 | 12 格圖第 4–6 格；桌面全畫面 t=2.6；iPad 第 2 格 | 會令溫書學錯（看不出食團走在咽腔） | 動畫 |
| SW-02 | 口腔期末（約 1.2 秒） | 食團**穿過示意軟顎**：食團與黃色軟顎重疊。實際上食團由舌背推過咽門（腭舌弓之間）進入口咽，在軟顎下方經過。 | 12 格圖第 2 格 | 影響使用 | 動畫 |
| SW-03 | 口腔期開始（0 秒） | 食團浮在舌背上方，與舌面之間有明顯空隙，沒有放在舌背上。 | 12 格圖第 1 格 | 外觀小問題 | 動畫 |
| SW-04 | 口腔期 | 看不到「舌由前往後貼上硬顎」：整段口腔期舌背與上方的硬顎之間一直有明顯空隙，舌只輕微上抬（舌尖 6 mm、波動 7 mm）。說明文字寫舌面依次貼上硬顎，畫面與文字不一致。 | 12 格圖第 1–3 格 | 影響使用 | 動畫 |
| SW-05 | 全程 | 示意軟顎是一條硬的黃色圓柱，整條繞一點轉動，沒有彎曲，懸雍垂也不明顯。專案規則寫明立體結構不可用圓柱代替；實際軟顎是一塊向後下垂的軟組織板，上升時會彎曲並貼住咽後壁。 | 12 格圖全部 | 影響使用 | 動畫 |
| SW-06 | iPad 直向 | 標籤已移到兩側欄，不再蓋住結構（#478 已改善）；但引線仍橫過正在動的咽部與喉部，畫面細小時較難看清。 | iPad 4 格 | 外觀小問題 | 動畫 |

會厭、舌骨、喉的動作沒有發現明顯不合解剖：會厭由直立翻到接近水平、蓋住喉口；舌骨上升約 16 mm、前移約 9 mm；喉上升約 20 mm、前移約 8 mm，之後回到原位。依公開資料核對，請使用者核對。

### 腹部 Quiz 區（#482，未合併；FT-01）

桌面 1440×900、iPad 直向 820×1180、橫向 1180×820（觸控模擬，不是真機）：學習（27 關）、Quiz（第二級開題）、模擬考試頁都能開，沒有頁面錯誤，沒有橫向捲動或被遮住的按鈕。只列問題：

| 編號 | 問題 | 嚴重程度 | 建議負責 |
|---|---|---|---|
| FT-05 | 學習關卡「肌肉 1」的副題寫「腎、腎上腺與後腹壁」，「骨」各關寫「腰椎、肋骨與骨盆骨」：分組名稱用了區域名，在肌肉組出現「腎、腎上腺」，容易誤以為腎是肌肉題。 | 外觀小問題 | 總管（學習／Quiz） |
| FT-06 | Quiz 作答框的提示字是「e.g. Bicuspid valve」（心臟的例子），腹部題應改為腹部構造的例子。 | 外觀小問題 | 總管（學習／Quiz） |

按鈕高度不足 44 點（頂部切換 38、視角按鈕 36）屬全站既有問題，#481 正在處理，這裡不重複列。

### 新 PR 覆查（11/22 至 11/23）

| 編號 | PR | 問題 | 證據 | 嚴重程度 | 建議負責 |
|---|---|---|---|---|---|
| HN-38 | #465（已合併） | 「甲狀頸動脈幹」走向寫「膈神經沿前斜角肌前面下行，位於其前方」。正確關係是：甲狀頸動脈幹在前斜角肌內側緣起始；它的分支頸橫動脈與肩胛上動脈橫過膈神經與前斜角肌的**前方**。膈神經不在動脈幹前方。建議改為「其分支頸橫動脈與肩胛上動脈橫越前斜角肌與膈神經的前方」。 | `app/quiz/card-data.ts` thyrocervical trunk | 會令溫書學錯 | 頭頸資訊卡 |

其餘**未見錯誤**（依公開資料核對，請使用者核對）：#475（腹部成對動脈、髂動脈、腹壁動脈、腰叢神經 30 張卡）、#465 其餘卡片、#477（名稱統一：總／內／外髂動脈、外股皮神經、下眶裂等，與必考清單一致）、#480（十二對腦神經動畫的說明文字；畫面未測）。#479、#476 是草稿，等轉為正式後再覆查；#481（Quiz 設定頁）未測。

## 神經連續性：頭頸、腹部、骨盆與會陰（2026-11-22，使用者要求；四肢考試後）

方法：用本機最新 main（#459）的 `vite build` + `vite preview`，取出網站載入的全部神經網格，包括主圖譜 229 個（含示意件）和周邊神經層 237 個。靜止姿勢，單位 mm；x 正值為病人左側。檢查三項：(1) 末端懸空：網格的一塊離任何其他神經都超過 2 mm；(2) 沒有接上母神經：整條神經不接觸任何神經，或者沒有接回應接的母神經或神經叢；(3) 中段斷開：同一網格內兩段之間有超過 1.5 mm 的空隙，而且旁邊沒有其他神經補上。

圖是**網站載入資料的投影圖，未在 3D 畫面確認**：周邊神經層在無頭瀏覽器等了 12 分鐘仍未載入，網站 3D 截圖看不到這些神經。紅線是缺口，旁邊寫距離。

| 編號 | 區域 | 問題 | 證據 | 嚴重程度 | 建議負責 |
|---|---|---|---|---|---|
| NV-01 | 頭頸 | 左、右頦神經（Mental nerve）是孤立的一小段，在頦孔附近浮空：離最近的神經 16 mm，離下頜神經後支 61 mm。網站沒有下齒槽神經（Inferior alveolar nerve，必考清單有），所以頦神經接不回下頜神經。 | [投影圖](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d4e527ac5e945d17912b5178a8a551967c241165/qa-report/nerve1122/nf1-mental.jpg)；周邊神經層 `Mental nerve.l/.r` | 會令溫書學錯（看不出頦神經是下齒槽神經的延續） | 頭頸模型 |
| NV-02 | 頭頸 | 左、右膈神經（示意件 `Right/Left phrenic nerve`）上端停在 y 約 1485 mm，沒有接上 C3–C5：離 C5 約 5 mm、C4 約 11 mm、C3 約 26 mm。右側上端反而只離迷走神經 1.7 mm，看起來像從迷走神經分出。 | [投影圖](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d4e527ac5e945d17912b5178a8a551967c241165/qa-report/nerve1122/nf2-phrenic.jpg) | 會令溫書學錯（膈神經來源 C3–C5 是常考點） | 頭頸模型 |
| NV-03 | 腹部 | 迷走神經後幹（示意件 `Posterior vagal trunk`）整條沒有接觸任何神經：上端離食道叢 4.7 mm，下端離腹腔神經節約 40 mm。前幹則有接上食道叢。 | [投影圖](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d4e527ac5e945d17912b5178a8a551967c241165/qa-report/nerve1122/nf3-vagal.jpg) | 影響使用 | 腹部內臟（示意神經） |
| NV-04 | 腹部 | 左、右上腸繫膜神經節（示意件）各自浮空，沒有接觸其他神經節或內臟神經：右側離左主動脈腎神經節 2.8 mm，左側離右上腸繫膜神經節 5.0 mm。 | [投影圖](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d4e527ac5e945d17912b5178a8a551967c241165/qa-report/nerve1122/nf4-smg.jpg) | 外觀小問題 | 腹部內臟（示意神經） |
| NV-05 | 骨盆與會陰 | 薦神經叢沒有建模：坐骨神經、陰部神經、臀下神經、閉孔內肌神經、股後皮神經等一整組（每側 31 條，連到下肢）互相連着，但沒有接回脊神經；坐骨神經上端離最近的脊神經前根約 91 mm。陰部神經只接觸臀下神經和股後皮神經根。 | [投影圖](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/d4e527ac5e945d17912b5178a8a551967c241165/qa-report/nerve1122/nf5-gluteal-sacral.jpg)（橙＝坐骨、紫＝陰部、綠＝臀下、藍＝脊神經前根） | 會令溫書學錯（看不出陰部神經來自 S2–S4） | 生殖＋內臟（骨盆）；總管決定是否補薦神經叢 |
| NV-06 | 骨盆與會陰 | 左、右臀上神經整條浮空：離最近的神經 7.4–7.8 mm，也沒有接上薦神經叢（NV-05）。 | 同上圖（紅） | 影響使用 | 同 NV-05 |
| NV-07 | 腹部 | 交感幹（`Sympathetic trunk`）只到 y 約 1133 mm（約第 12 胸椎至第 1 腰椎）就停了，腰段與薦段沒有建模；必考清單有交感幹、腰內臟神經、骨盆內臟神經。 | 周邊神經層 `Sympathetic trunk.l/.r`，y 1133–1504 mm | 影響使用（缺模型，不是斷開） | 腹部內臟 |

**排除的項目（不是問題）：** 交感神經分支、脊神經節、脊神經前根與後根、肋間神經、胸神經背側支。這些網格本來就是每個節段一塊，節段之間有空隙屬正常。交感幹本身在胸頸段是連續的一整條。右股外側皮神經在初掃時被列入，複查後它其實接上股神經（0.1 mm），屬取樣誤差。腦內構造不在主畫面顯示，不列入。

依公開資料核對神經的來源與走向，請使用者核對。

## 必考清單缺項：每日重算

方法同「必考清單覆蓋核對」一節（本機最新 main）。

| 日期 | 腹部：已有／只有資訊卡／只有組成部分／缺（共 428） | 骨盆與會陰 3D 模型：已有／只有組成部分／缺（共 169） | 區域標示：已有／缺（共 170） | 僅資訊卡：已有／缺（共 50） |
|---|---|---|---|---|
| 2026-11-18 | 179／35／6／**208** | 85／11／**73** | 24／**146** | 3／**47** |
| 2026-11-21 | 180／34／6／**208** | 85／11／**73** | 24／**146** | 3／**47** |
| 2026-11-22 | 180／39／6／**203** | 85／11／**73** | 24／**146** | 3／**47** |
| 2026-11-23 | 183／44／6／**195** | 85／11／**72**（另 1 項只有資訊卡） | 24／**146** | 3／**47** |
| 2026-11-28 | 183／54／6／**185** | 85／11／**69**（另 4 項只有資訊卡） | 24／**146** | 3／**47** |
| 2026-11-29 | 183／72／6／**170**（共 431） | 88／11／**66**（另 4 項只有資訊卡）；新清單 38 項缺 37 | 24／**145**（另 1 項只有資訊卡） | 3／**47** |
| 2026-12-10 | 338／71／—／**22**（共 431；「只有組成部分」併入已有） | 121／—／**28**（另 20 項只有資訊卡）；新清單 38 項缺 35 | 80／**67**（另 23 項只有資訊卡） | 15／**35** |

11/18 至 11/21 沒有新增的必考結構合併入 main（期間合併的是胃詳細模式修正、血管規則、胸管、Quiz 資料等）。

11/22：腹部缺項由 208 減為 203，因為 #449 新增動脈資訊卡，5 項由「缺」變為「只有資訊卡」（左胃動脈食道支、胰大動脈、上胰十二指腸動脈、十二指腸上動脈、空腸動脈）；這 5 項仍沒有 3D 模型。骨盆與會陰沒有變化（#452 會陰肌肉仍是草稿，未合併）。

11/23：腹部缺項由 203 減為 195：#475 新增資訊卡，6 項由「缺」變為「只有資訊卡」（上腎上腺動脈、生殖腺動脈、腰叢、肋下神經、副閉孔神經、腰薦幹）；名稱統一後，3 項配對到已有模型（心包膜膈動脈、卵巢韌帶，胰大動脈由只有資訊卡改為已有）。骨盆與會陰：腰薦幹由「缺」變為「只有資訊卡」。這些項目仍沒有 3D 模型。

## 學習、Quiz、模擬考試：腹部、骨盆與會陰（2026-11-18）

方法：本機最新 main 的 `vite build` + `vite preview`；桌面 1440×900，iPad 直向 820×1180、橫向 1180×820（觸控模擬、1 倍，不等於真機）。Quiz 判分用網站同一個函式（`app/quiz/naming.ts` 的 `judgeName`）逐一測試必考清單寫法。

| 編號 | 項目 | 問題 | 證據 | 嚴重程度 | 建議負責 |
|---|---|---|---|---|---|
| FT-01 | 學習、Quiz、模擬考試的區域 | 只有下肢、上肢、胸腔、背部、心、肺、腦、耳、頭頸與胃。**沒有「骨盆與會陰」與「腹部」區域**（胃除外），這兩區的必考結構都不能進入學習關卡、Quiz 或模擬考試。登記表也沒有這項工作。 | `app/quiz/catalogue.ts` 的 `QuizRegionId`；本機學習、Quiz 與模擬考試頁的區域清單 | 影響使用（考試範圍的完成標準未達） | 總管 |
| FT-02 | 胃 Quiz：照必考清單寫法作答被判錯 | 5 個結構照清單寫法作答會判「錯」：短胃動脈（網站：胃短動脈）、後胃動脈（胃後動脈）、短胃靜脈（胃短靜脈）、後胃靜脈（胃後靜脈）、腹腔叢（腹腔神經叢）。其餘 AB-04 的名稱（左胃動脈、總肝動脈、右胃網膜動脈、上腸繫膜靜脈、肝門靜脈、脾臟、胰臟等）已被接受。模擬考試用同一判分方式。 | `judgeName` 逐一測試 | 影響使用 | 總管（Quiz）＋腹部內臟（AB-04 名稱） |
| FT-03 | 胃 Quiz 開題畫面 | 開題時整個胃只佔 3D 畫面中央約 60–140 像素（桌面、iPad 直向、橫向都是），紫色目標很小，要先按「放大至目標」才看得清楚。頭頸、四肢的 Quiz 開題會框住目標。 | [桌面、iPad 橫向、iPad 直向開題畫面](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/705f33330fd13861a743cc48b131dbcc82822996/qa-report/ft/stomach-quiz-framing.jpg) | 影響使用 | 總管（Quiz） |
| FT-04 | 胃 Quiz 細節 | 輸入框提示文字是心臟的例子「e.g. Bicuspid valve」；胃是單一器官，左上角卻標示「雙側」，Quiz 設定頁也有「右側／左側／雙側」選項。直向時「送出」按鈕的字被擠成直排。 | 同上截圖 | 外觀小問題 | 總管（Quiz） |

其餘：胃的學習（神經 10、動脈 11、靜脈 9、器官結構 12，共 42 個構造）、Quiz 設定與模擬考試頁在三種尺寸都能開，沒有頁面錯誤、沒有元件被遮住或裁切、沒有橫向捲動。頁首「學習／Quiz／模擬考試」切換按鈕高 38、Quiz 檢視按鈕高 36，低於 iPad 建議的 44 點（同 EA-01 的情況，全站共用元件）。

## 必考清單覆蓋核對：腹部、骨盆與會陰（2026-11-18）

方法：本機最新 main（含 #426、#430；#433 的頭頸骨標示另計）。以專案的比對函式（`scripts/lib/required-match.mjs`）把必考清單逐項配對到網站結構。網站結構的來源有：主圖譜、執行時才載入的女性與跑考結構、器官詳細模式（目前只有胃）、資訊卡、神經、關節、血管樹與特殊區域。骨盆清單取自 `docs/required-structures/pelvis-perineum-genital-list.md` 中處理欄為 3D 模型、區域標示或僅資訊卡的 389 項；腹部清單取自 `abdomen.json` 中要求 3D 的 428 項。配對以英文名為主、中文名與別名表為輔；「只有組成部分」是指網站有它的分部，但沒有整體結構可點選。下列每一項都經人工抽查，排除了比對造成的誤判（見 TOOL-02）。

### 總數

| 範圍 | 清單項數 | 網站已有 | 只有資訊卡 | 只有組成部分 | 缺 |
|---|---|---|---|---|---|
| 腹部（要求 3D） | 428 | 179 | 35 | 6（空腸、迴腸、肝臟、左肝動脈、右肝動脈、胃十二指腸動脈） | **208** |
| 骨盆與會陰：3D 模型 | 169 | 85 | — | 11（恥骨、髂骨、坐骨、骨盆膈、提肛肌、陰莖、陰蒂、輸卵管、子宮；陰莖深動脈與陰莖背神經只配到「陰蒂」） | **73** |
| 骨盆與會陰：區域標示 | 170 | 24 | — | — | **146** |
| 骨盆與會陰：僅資訊卡 | 50 | 3 | — | — | **47** |

腹部 208 項與骨盆 266 項（73＋146＋47）都是「考試範圍工作 11/27 前完成」需要處理的。「只有資訊卡」的 35 項腹部結構（例如十二指腸各部、肝各葉、膽囊各部、腎門、腎盂）已有 #425、#430 的卡片，但沒有可點選的模型或標示。

### 腹部：缺的 208 項（依類型）

| 類型 | 數量 | 結構 |
|---|---|---|
| 器官 | 32 | 右結腸彎曲、左大腸彎、乙狀結腸、肛門、膽管、腎皮質、腎髓質、腎錐體、腎柱、腎乳突、腎小盞、腎大盞、腎竇、食道頸部狹窄、食道胸部狹窄（支氣管主動脈狹窄）、食道橫膈狹窄、胰頭、胰鉤突、胰頸、胰體、胰尾、主胰管、副胰管、脾門、脾胃面、脾結腸面、脾腎面、肛管、結腸袋、腸脂垂、腎盂輸尿管連接部、輸尿管膀胱連接部 |
| 腹膜 | 26 | 腹膜、壁層腹膜、臟層腹膜、腹膜腔、大囊、小囊（網膜囊）、網膜孔、大網膜、小網膜、肝胃韌帶、肝十二指腸韌帶、腸繫膜根部、乙狀結腸繫膜、正中臍襞、內側臍襞、外側臍襞、鐮狀韌帶、正中臍韌帶、內側臍韌帶、胃脾韌帶、脾腎韌帶、橫膈結腸韌帶、橫膈脾韌帶、脾結腸韌帶、右三角韌帶、左三角韌帶 |
| 韌帶 | 18 | 半月線、腱劃、弓狀線、腹外斜肌腱膜、腔隙韌帶、髂恥韌帶、聯合肌腱、正中弓狀韌帶、內側弓狀韌帶、外側弓狀韌帶、腹內斜肌腱膜、腹橫肌腱膜、恥骨梳韌帶、淺腹股溝環內腳、淺腹股溝環外腳、卵巢韌帶、橫膈食道韌帶、靜脈韌帶 |
| 動脈 | 17 | 左胃動脈食道支、大胰動脈、上胰十二指腸動脈、上十二指腸動脈、空腸動脈、上腎上腺動脈、生殖腺動脈、卵巢動脈、正中薦動脈、心包膜膈動脈、提睪肌動脈、下膀胱動脈、輸精管動脈、左下膈動脈食道支、中直腸動脈、下直腸動脈、髂腰動脈 |
| 淋巴 | 17 | 乳糜池、腸幹、右腰幹、左腰幹、上腸繫膜淋巴結、下腸繫膜淋巴結、主動脈前淋巴結、主動脈旁淋巴結、左右側主動脈淋巴結、腰淋巴結、總髂淋巴結、外髂淋巴結、內髂淋巴結、淺腹股溝淋巴結、腋淋巴結、胸骨旁淋巴結、側腰淋巴結 |
| 筋膜 | 15 | 淺筋膜、淺層脂肪層（Camper 氏筋膜）、深層膜性層（Scarpa 氏筋膜）、深筋膜、腹橫筋膜、腎筋膜、腹膜外筋膜、內精筋膜、外精筋膜、提睪肌筋膜、腹直肌鞘前壁、腹直肌鞘後壁、肉膜、淺會陰筋膜（科利斯氏筋膜）、闊筋膜 |
| 區域 | 15 | 臍、右季肋區、上腹部（心窩區）、左季肋區、右腰區、臍區、左腰區、右腹股溝區、下腹部（恥骨上區）、左腹股溝區、幽門平面、肋下平面、結節間平面、臍平面、棘間平面 |
| 骨 | 12 | 前上髂棘、髂窩、恥骨脊、恥骨線、髂恥隆凸、肋弓、骨盆入口、大骨盆（假骨盆）、真骨盆、頸靜脈切跡、髂嵴結節、骨盆緣 |
| 肌肉 | 11 | 提睪肌、腰小肌、髂腰肌、橫膈右腳、橫膈左腳、橫膈中央肌腱、環咽肌（上食道括約肌）、下食道括約肌、橫膈胸骨部、橫膈肋骨部、橫膈腰部 |
| 靜脈 | 10 | 右生殖腺靜脈、左生殖腺靜脈、卵巢靜脈、中直腸靜脈、下直腸靜脈、食道靜脈、蔓狀靜脈叢、淺旋髂靜脈、深旋髂靜脈、腰奇靜脈 |
| 神經 | 9 | 骨盆內臟神經、奇神經節、下腹神經、腰神經叢、肋下神經、副閉孔神經、腰薦神經幹、胸腹神經、白交通支 |
| 管道 | 8 | 腹股溝管、淺腹股溝環、深腹股溝環、精索、腹股溝三角、股管、股環、睪丸鞘膜 |
| 間隙 | 8 | 腎圍脂肪層、腎旁脂肪層、十二指腸旁窩、膈下隱窩、肝腎隱窩、結腸旁溝、腹膜後腔、腹膜前腔 |
| 神經叢 | 7 | 主動脈叢、上腸繫膜叢、中腸繫膜叢、下腸繫膜叢、腎神經叢、上腹下神經叢、下腹下神經叢 |
| 開口 | 2 | 食道裂孔、腔靜脈裂孔 |
| 神經節 | 1 | 下腸繫膜神經節 |

腹部只有資訊卡（35 項）：十二指腸空腸彎曲、盲腸、肝門三體、腎盂、腎門、肝圓韌帶、膽囊動脈、膽囊靜脈、腹腔淋巴結、腰內臟神經、胃管、食道胃交界（Z 線）、十二指腸上部（十二指腸壺腹）、十二指腸降部、十二指腸下部（水平部）、十二指腸升部、大十二指腸乳突、小十二指腸乳突、肝胰壺腹、肝胰壺腹括約肌、十二指腸懸韌帶（屈氏韌帶）、迴盲瓣、肝橫膈面、肝臟面、肝右葉、肝左葉、肝方形葉、肝門、肝段（Couinaud 分段）、肝冠狀韌帶、肝裸區、膽囊三角（卡洛三角）、膽囊底、膽囊體、膽囊頸

### 骨盆與會陰：缺的項目

- **3D 模型（73 項）：** 內側臍韌帶、膀胱外側韌帶、肛尾韌帶、恥骨肛門肌、恥骨會陰肌、恥骨前列腺肌（提前列腺肌）、恥骨陰道肌（陰道括約肌）、會陰體、尿道外括約肌、尿道壓迫肌、尿道陰道括約肌、會陰膜、會陰深橫肌、球海綿體肌、坐骨海綿體肌、會陰淺橫肌、陰莖球、陰莖腳、陰莖懸韌帶、陰莖襻韌帶、旁尿道腺、陰部（外陰）、正中臍韌帶、恥骨前列腺韌帶、恥骨膀胱韌帶、射精管、尿道球腺、鞘膜、精索、蔓狀靜脈叢、陰囊、乙狀結腸、肛管、肛門內括約肌、臍動脈、上膀胱動脈、下膀胱動脈、陰道動脈、卵巢動脈、中直腸動脈、下直腸動脈、正中薦動脈、輸精管動脈、陰莖（陰蒂）深動脈、前列腺動脈、副閉孔動脈、髂腰動脈、外側薦動脈、會陰動脈、陰蒂背動脈、外精索動脈（提睪肌動脈）、中直腸靜脈、下直腸靜脈、上膀胱靜脈、下膀胱靜脈、陰道靜脈、後陰囊（陰唇）動脈、後陰囊（陰唇）靜脈、腰薦神經幹、薦神經叢、下直腸神經、會陰神經、後陰囊（陰唇）神經、陰莖（陰蒂）背神經、尾神經叢、肛尾神經、薦交感神經幹、上腹下神經叢、下腹下神經叢、腹下神經、骨盆內臟神經、骨盆神經叢、會陰神經深支、會陰神經淺支、尾神經
- **區域標示（146 項）：** 大坐骨切跡、恥骨體、上恥骨枝、下恥骨枝、弓狀線、恥骨梳線、閉孔、薦骨岬、薦骨翼、前薦孔、薦骨裂孔、骨盆邊緣、骨盆入口、骨盆出口、大（假）骨盆、小（真）骨盆、恥骨弓、恥骨下角、坐骨大孔、骨盆前下壁、骨盆外側壁、骨盆後外側壁（頂）、骨盆底、髂窩、坐骨枝、後薦孔、薦骨角、尾骨尖端、髖臼、坐骨體、薦髂關節、閉孔管、髂尾中縫、泌尿生殖裂孔、肛門口、膀胱上窩、膀胱旁窩、輸尿管褶、直腸膀胱陷凹、直腸旁窩、內側臍襞、會陰、泌尿生殖三角、肛門三角、坐骨肛門窩（坐骨直腸窩）、坐骨恥骨支、會陰深陷凹、會陰淺陷凹、前隱窩（坐骨肛門窩）、後隱窩（坐骨肛門窩）、陰部管、陰部裂隙、生殖股溝、小陰唇繫帶（陰唇繫帶）、陰蒂角、陰蒂繫帶、陰蒂包皮、陰道口、膀胱尖、膀胱體、膀胱底、膀胱頸、膀胱上表面、輸尿管間嵴、輸尿管開口、內尿道口、尿道外口、近端尿道、膀胱後表面、遠端尿道、輸尿管膀胱交界、膀胱前表面、膀胱下表面、輸尿管間褶、男性尿道、尿道壁內部（間質部）、前列腺部尿道、尿道中間部（膜部）、海綿體部尿道、尿道球部、舟狀窩、尿道脊、精阜、前列腺小囊、膀胱懸雍垂、鞘膜臟層、鞘膜壁層、副睪頭、副睪體、副睪尾、輸精管壺腹、前列腺外圍區、前列腺中央區、前列腺過渡區、陰囊縫、陰莖縫、會陰縫、子宮繫膜、後穹窿、輸卵管子宮部（間質部）、子宮峽、子宮頸內口、子宮頸管、子宮頸外口、陰道穹窿、前穹窿、側穹窿、直腸橫褶、直腸壺腹、上橫褶（直腸）、中橫褶（直腸）、下橫褶（直腸）、直腸薦曲、肛管直腸曲、肛柱、肛瓣、肛竇、齒狀線、直腸繫膜、肛門直腸線、肛梳、肛門皮膚線、肛門外括約肌皮下部、肛門外括約肌淺部、肛門外括約肌深部、直腸靜脈叢、子宮靜脈叢、陰道靜脈叢、薦靜脈叢、椎內靜脈叢、卵巢靜脈叢、膀胱靜脈叢、內直腸靜脈叢、外直腸靜脈叢、奇神經節（尾神經節）、外髂淋巴結、內髂淋巴結、薦淋巴結、總髂淋巴結、淺腹股溝淋巴結、深腹股溝淋巴結、旁直腸淋巴結、下腸繫膜淋巴結、腰淋巴結、腹股溝淋巴結、乳糜池
- **僅資訊卡（47 項，沒有找到卡片）：** 子宮闊韌帶與圓韌帶的腹膜褶、閉孔筋膜、骨盆膈下筋膜、泌尿生殖膈、直腸膀胱隔膜、直腸陰道隔膜、會陰皮下組織膜層（Colles 筋膜）、陰莖深筋膜（Buck 筋膜）、腹壁淺筋膜膜層（Scarpa 筋膜）、直腸前列腺筋膜、坐骨肛門窩脂肪墊、陰莖白膜、逼尿肌、尿道內括約肌、膀胱褶、恥骨下彎、恥骨前彎、曲細精管、輸出小管、副睪導管、前纖維肌肉間質、肉膜肌、陰囊隔、外精索筋膜、提睪肌與筋膜、內精索筋膜、陰道冠、乳腺葉、乳腺小葉、結腸帶、結腸袋、腸脂垂、子宮弓狀動脈、子宮放射動脈、直動脈、螺旋動脈、恥骨支（動脈）、精囊動脈（精囊支）、子宮動脈陰道支、子宮動脈卵巢支、子宮動脈輸卵管支、子宮圓韌帶動脈、陰莖螺旋動脈、恥骨靜脈、動脈周壁神經叢、腸繫膜間神經叢、薦神經 S2–S4

### 名稱與必考清單不同

| 編號 | 範圍 | 項目（清單寫法，括號內為網站寫法） | 嚴重程度 | 建議負責 |
|---|---|---|---|---|
| AB-07 | 腹部 | 31 組：迴盲部（網站：迴盲交界）、短胃動脈（胃短動脈）、後胃動脈（胃後動脈）、後胃靜脈（胃後靜脈）、短胃靜脈（胃短靜脈）、肝固有動脈（固有肝動脈）、前上／後上／前下／後下胰十二指腸動脈（胰十二指腸前上／後上／前下／後下動脈）、中腎上腺動脈（腎上腺中動脈）、下腎上腺動脈（腎上腺下動脈）、深旋髂動脈（旋髂深動脈）、淺旋髂動脈（旋髂淺動脈）、上膈動脈（膈上動脈）、下膈靜脈（膈下靜脈）、升腰靜脈（腰升靜脈）、正中薦靜脈（薦正中靜脈）、上直腸靜脈（直腸上靜脈）、淺腹壁靜脈（腹壁淺靜脈）、上腹壁靜脈（腹壁上靜脈）、下腹壁靜脈（腹壁下靜脈）、外髂靜脈（髂外靜脈）、前迷走神經幹（迷走神經前幹）、後迷走神經幹（迷走神經後幹）、交感神經幹（交感幹）、上腸繫膜神經節（腸繫膜上神經節）、腹腔叢（腹腔神經叢）、髂脊（髂嵴）、第 11 肋（第十一肋骨）、第 12 肋（第十二肋骨）、外胸靜脈（胸外側靜脈）、肝尾葉（肝尾狀葉）、內陰動脈（陰部內動脈）。（胃詳細模式另見 AB-04。）多數是詞序不同，例如清單用「下腹壁靜脈」「外髂靜脈」，網站用「腹壁下靜脈」「髂外靜脈」。建議比照頭頸 #396 的做法，建一份腹部、骨盆的名稱對照表：顯示清單寫法，網站原寫法作搜尋別名。 | 影響使用 | 總管（名稱統一） |
| PP-05 | 骨盆與會陰 | 30 組：坐骨粗隆（網站：坐骨結節）、恥骨粗隆（恥骨結節）、薦髂前韌帶（前薦髂韌帶）、薦髂後韌帶（後薦髂韌帶）、薦粗隆韌帶（薦結節韌帶）、子宮直腸陷凹（直腸子宮陷凹）、龜頭（陰莖頭）、大前庭腺（前庭大腺）、輸卵管繫膜（輸卵管系膜）、卵巢繫膜（卵巢系膜）、卵巢韌帶（卵巢固有韌帶）、內陰動脈（陰部內動脈）、上臀動脈（臀上動脈）、下臀動脈（臀下動脈）、深旋髂動脈（旋髂深動脈）、內髂靜脈（髂內靜脈）、外髂靜脈（髂外靜脈）、上臀靜脈（臀上靜脈）、下臀靜脈（臀下靜脈）、內陰靜脈（陰部內靜脈）、外側薦靜脈（外薦靜脈）、正中薦靜脈（薦正中靜脈）、陰莖深背靜脈（陰莖背深靜脈）、陰莖淺背靜脈（陰莖背淺靜脈）、下腹壁靜脈（腹壁下靜脈）、上直腸靜脈（直腸上靜脈）、上臀神經（臀上神經）、下臀神經（臀下神經）；另有兩項比清單少了括號別名：恥骨下韌帶（恥骨弓狀韌帶）、陰蒂體（陰蒂海綿體）。其中「坐骨粗隆」「恥骨粗隆」是 #406 骨性標誌所用的名稱（網站寫坐骨結節、恥骨結節），我在核對 #406 時漏報。 | 影響使用 | 總管（名稱統一） |

### 檢查工具

| 編號 | 問題 | 建議負責 |
|---|---|---|
| TOOL-02 | (1) `check-required-abdomen.mjs` 的已知缺項是 265 項，實際約 208 項：它沒有把器官詳細模式（胃）、資訊卡與執行時才載入的女性、跑考結構算進去，例如胃底、胃大彎、幽門已在胃詳細模式中，卻仍算缺。(2) 比對函式忽略名稱中的「Left／Right」，所以本身帶左右的結構（右胃動脈、右結腸動脈、右肝管、右腎上腺靜脈等）可以靠另一側的同名結構配對成功。這次已逐項人工查過，這幾項都確實存在，但工具本身會漏報。(3) 骨盆與會陰清單（md 表格）沒有自動檢查，缺項不會被 CI 擋下。 | 總管 |

依公開資料核對，請使用者核對。

## 骨盆與會陰

### 問題清單

| 編號 | 區域 | 結構或功能 | 問題 | 證據 | 來源 | 嚴重程度 | 建議負責 |
|---|---|---|---|---|---|---|---|
| PP-01 | 女性骨盆 | Rectouterine pouch 直腸子宮陷凹 | 位置太前：整件在子宮頸與陰道前半（z −27～−18 mm），應在子宮頸與陰道後穹窿之後、直腸之前（約 z −40～−50 mm），偏前約 20 mm。 | 子宮頸 z −41～−21、陰道 z −39～−21；同高度（y 0.865–0.895 m）直腸前緣 z −43～−53 mm。未在 3D 畫面截圖確認。 | Gray's Anatomy 1918；OpenStax Anatomy & Physiology；TeachMeAnatomy | 會令溫書學錯 | 生殖＋內臟 |
| PP-02 | 女性會陰 | Bulb of vestibule 前庭球、Crus of clitoris 陰蒂腳（左右） | 與提肛肌重疊：在同一水平位置，前庭球頂部高出提肛肌下表面最多 13 mm（左）／15 mm（右），陰蒂腳最多 8 mm（左）／15 mm（右）。淺袋內容應在會陰膜之下，與盆膈之間還隔着深袋。 | 5 mm 方格比較：左前庭球 11 格全部高出，右前庭球 7 格；左陰蒂腳 6／15 格。陰蒂與前庭球是 #333 的 Clitoris-MRI-2，提肛肌是男性 BodyParts3D 模型。未在 3D 畫面截圖確認。 | Gray's Anatomy 1918；OpenStax Anatomy & Physiology；TeachMeAnatomy | 會令溫書學錯（待 3D 確認） | 生殖＋內臟 |

### 層次核對：骨盆與會陰重點關係

| 關係 | 應有 | 模型 | 結果 |
|---|---|---|---|
| 女性：膀胱、子宮、直腸前後 | 由前到後：膀胱 → 子宮（子宮頸、陰道）→ 直腸 | 中線 z：膀胱 +3、子宮體 −11、子宮頸 −32、陰道 −27、直腸 −62 mm | 正確 |
| 男性：膀胱、前列腺、直腸 | 前列腺在膀胱下方，直腸在後 | 膀胱 y 0.894、前列腺 y 0.861、直腸 z −62 mm | 正確 |
| 膀胱子宮陷凹 | 在膀胱與子宮之間 | z −21～+33，與膀胱後上面、子宮前面相接 | 正確 |
| 直腸子宮陷凹 | 在子宮頸、陰道後穹窿之後，直腸之前 | 在子宮頸與陰道前半 | **錯，PP-01** |
| 輸尿管與子宮動脈 | 輸尿管在子宮動脈下後方通過，約在子宮頸外側 1.5–2 cm | 左：子宮動脈在輸尿管上方 1–18 mm，交叉點在中線外 20–30 mm；右：同一高度子宮動脈在輸尿管前方約 12 mm | 正確 |
| 盆膈與會陰 | 提肛肌（盆膈）在上；會陰深袋、會陰膜、淺袋依次在下 | 前庭球、陰蒂腳與提肛肌重疊 | **PP-02** |
| 會陰淺袋內容 | 坐骨海綿體肌、球海綿體肌、會陰淺橫肌、陰蒂腳（陰莖腳）、前庭球（尿道球） | 網站只有一件「superficial perineal muscle」與陰蒂腳、前庭球；坐骨海綿體肌、球海綿體肌沒有分開的模型 | 無法逐項核對（缺模型） |
| 會陰深袋內容 | 會陰深橫肌、尿道外括約肌、會陰膜 | 網站沒有這些模型 | 無法核對（缺模型） |

依公開資料核對，請使用者核對；數值未在 3D 畫面截圖確認。

---

## 腹部

### 問題清單

| 編號 | 區域 | 結構或功能 | 問題 | 證據 | 來源 | 嚴重程度 | 建議負責 |
|---|---|---|---|---|---|---|---|
| AB-01 | 腹後壁 | 腎門：Renal vein 腎靜脈與 Renal artery 腎動脈幹（左右） | 近腎門處腎靜脈在腎動脈後方；腎門由前到後應為腎靜脈、腎動脈、腎盂。近中線（離中線 0–15 mm）次序正確，約 20–25 mm 起調轉。 | 按離中線距離 5 mm 分格：左側 30–35 mm 靜脈 z −11～−21、動脈 z +2（靜脈後 13–23 mm）；右側 20–40 mm 靜脈後 4–14 mm。未在 3D 畫面截圖確認。 | Gray's Anatomy 1918；OpenStax Anatomy & Physiology；TeachMeAnatomy | 會令溫書學錯（待 3D 確認） | 生殖＋內臟 |
| AB-02 | 腹後壁 | Left renal vein 左腎靜脈過中線 | 前後次序正確（在腸繫膜上動脈後、主動脈前），但三者在 y 1.105–1.115 m 互相重疊約 5 mm（穿模）。 | 離中線 0–14 mm：主動脈 z 14.5–31.4、左腎靜脈 z 24.4–32.4、腸繫膜上動脈 z 25.8–46.1。 | Gray's Anatomy 1918；TeachMeAnatomy | 影響使用 | 生殖＋內臟 |

### 層次核對：腹部重點關係

| 關係 | 應有 | 模型 | 結果 |
|---|---|---|---|
| 腎上腺與腎 | 腎上腺在腎上極的內上方 | 左腎上腺 y 1.141–1.186、腎頂 1.169；右 1.124–1.166、腎頂 1.149；兩側腎上腺中心都在腎中心內側 | 正確 |
| 左右腎高度 | 右腎較低 | 右腎中心 y 1.098，左腎 1.115 m | 正確 |
| 主動脈與下腔靜脈 | 主動脈偏左、下腔靜脈偏右 | 主動脈中心 x +8、下腔靜脈 x −11 mm | 正確 |
| 左腎靜脈過中線 | 在腸繫膜上動脈後、主動脈前 | 次序正確，但互相重疊 | **AB-02** |
| 腎門 | 前到後：腎靜脈、腎動脈、腎盂 | 腎靜脈在動脈後方 | **錯，AB-01** |
| 右腎動脈與下腔靜脈 | 右腎動脈在下腔靜脈後方 | 下腔靜脈網格在該高度太疏，取不到斷面 | 無法確認 |
| 胰臟、十二指腸與腎 | 胰臟在左腎前方；十二指腸降部在右腎前方 | 胰臟 z −5～46、左腎 z −40～0；十二指腸 z 4～57、右腎 z −35～12 mm | 正確 |
| 腹側壁三層肌 | 由外到內：腹外斜肌、腹內斜肌、腹橫肌 | y 1.03、1.06、1.09 m，左右離中線距離：外斜 115–124 → 內斜 110–117 → 腹橫 101–112 mm | 正確 |

依公開資料核對，請使用者核對；數值未在 3D 畫面截圖確認。

---

## 檔案清單（全站，交總管；使用者 2026-11-16 縮細範圍：不量時間與 FPS）

方法：已部署網站實際載入的資料目錄、`git ls-tree` 的 `public/` 檔案大小、一次瀏覽器網絡記錄（桌面 1440×900：首頁、頭頸、資訊卡、搜尋、骨盆與會陰、腦、眼、Quiz；同一瀏覽器第一次開與第二次開各一輪）與 GitHub Pages 回應標頭。學習與模擬考試這一輪自動點擊失敗，沒有計入。

### 下載量

| 項目 | 第一次開 | 第二次開 |
|---|---|---|
| 全部步驟 | 184 個請求，41.0 MB | 114 個請求，約 0.02 MB（模型由瀏覽器 Cache Storage 讀取，其餘 304） |
| 首頁（等 60 秒） | 75 個請求，22.3 MB | 幾乎 0 |
| 切換頭頸 | 2.7 MB | 0 |
| 骨盆與會陰 | 5.0 MB | 0 |
| 腦詳細模式 | 5.0 MB（brain.glb 3.9 MB） | 0 |
| 眼詳細模式 | 2.0 MB（eye-atlas.bin.gz） | 0 |

快取：GitHub Pages 對所有檔案回 `cache-control: max-age=600`（10 分鐘，網站無法更改）。程式把檔名帶雜湊的 `models/stream/*` 存入 Cache Storage（`mj-anatomy-models-v1`，本次 70 個），所以第二次開幾乎不用重新下載；brain.glb、eye-atlas、Quiz 套件等不在 `models/stream/` 的檔案只靠 10 分鐘 HTTP 快取，之後要重新驗證（304，資料不重下載）。

### 1. `models/body-*.bin` 與 `models/stream/body-*.bin` 是否重複下載（已核實）

- **不會重複下載。** 主圖譜只讀 `models/atlas-stream.json.gz`，再下載 `models/stream/body-*.bin.gz`（帶雜湊、壓縮、量化，29.8 MB）。
- `models/atlas.json`（1.3 MB）與 `models/body-0.bin`…`body-14.bin` 及其 `.gz`（共 30 個檔、92.5 MB）只在兩個地方用到：`atlas-stream` 載入失敗時的後備（`app/page.tsx` 第 135 行），以及只在 `?dev=1` 開啟、沒有入口的骨架實驗頁（`app/biomechanics-v2/lab.tsx`）。本次記錄中一次都沒有下載。
- 結論：不影響使用者下載量，但佔部署空間 93.9 MB（repo 內 `public/` 105.4 MB 中的 89%）。

### 2. 各資料包大小、壓縮與用途

| 資料包 | 件數 | 原始 | gzip | 量化（pq／u16／oct 法向） | 用途 | 備註 |
|---|---|---|---|---|---|---|
| `stream/body-*` | 2,230 | 37.5 MB | 29.8 MB | 2,204 件已量化 | 主圖譜 | — |
| `stream/paokao-*` | 470 | 17.6 MB | 10.3 MB | 未量化 | 示意模型、頭頸補充 | 可量化 |
| `stream/facial-*` | 47 | 16.4 MB | 9.3 MB | 未量化 | 面部肌肉 | 可量化；多邊形過多（見下） |
| `stream/supplement-*` | 33 | 9.8 MB | 5.8 MB | 未量化 | 補充部件 | 可量化 |
| `stream/vessel-ends-*` | 873 | 9.5 MB | 5.0 MB | 未量化 | 血管末端 | 可量化（血管專屬檔案，由血管平順工作階段處理） |
| `stream/female-*` | 47 | 3.4 MB | 2.0 MB | 未量化 | 女性器官 | 可量化 |
| `stream/serous-*` | 14 | 2.7 MB | 1.6 MB | 未量化 | 漿膜 | 可量化 |
| `brain.glb` | 437 | 4.6 MB | 3.9 MB | Draco | 腦詳細模式 | 已壓縮 |
| `joints.glb` | 349 | 1.5 MB | — | Draco | 關節系統 | 已壓縮；本次未觸發下載（開啟關節動作才載入） |
| `eye/eye-atlas.bin.gz` | 71 | — | 2.0 MB | — | 眼詳細模式 | 開啟時才下載（已延遲載入） |
| `nervous.glb` | — | 6.7 MB | — | — | **執行時沒有用到**（只供建置腳本 `prepare-nerve-stream.mjs` 等產生 `nerve-stream`） | 佔部署空間 |
| `neck-vessels.json.gz`、`articular-surfaces.json.gz`、`nerve-stream` | — | 0.2 MB、0.7 MB、— | — | — | 主圖譜補充（`scheduleSupplementary` 延後載入） | 本次 60 秒內未見下載，無法確認觸發時機 |

未量化的 6 個資料包合計原始 59.4 MB、gzip 34.0 MB；若照 `stream/body` 的方式量化（位置 Uint16、索引 Uint16、法向八面體編碼），估計可再減約 30–40%（未實測，請負責工作階段確認）。

### 3. 多邊形過多（可減面）

全站 3,714 件共 552 萬個三角形；面部包 47 件就有 71 萬個。

| 結構 | 三角形 | 大小 | 比較 |
|---|---|---|---|
| Left／Right temporalis 顳肌（面部包） | 各約 10.6 萬 | 約 12 cm | 全身皮膚只有 4.5 萬 |
| Left／Right frontalis 額肌 | 各約 5.9 萬 | 約 7 cm | — |
| Orbicularis oris 口輪匝肌 | 3.8 萬 | 約 7 cm | — |
| Left／Right occipitalis 枕肌 | 各約 2.7 萬 | 約 5 cm | — |
| Left／Right corona ciliaris 睫狀冠 | 1.0–1.2 萬 | 約 17 mm | 細小構造密度很高 |
| 輸卵管繖、峽、漏斗部（女性） | 1,600–3,500 | 6–9 mm | 細小構造密度很高 |

### 4. 重複下載（待確認）

第一次開的一輪中，`atlas-stream.json.gz`、幾個程式包（`mj-system-classifier`、`camera-framing`、`page`、`mj-structure-info`、`index`）與各補充資料包目錄，在三次整頁重新載入時各下載 3 次（合計約 1.1 MB）；第二輪同樣的操作全部 304。原因未確定（可能與測試工具或 10 分鐘快取有關），請總管在真機用開發者工具確認。

### 5. 可以刪除或合併的項目（只列出，等使用者批准；不會自行刪除）

| 項目 | 節省 | 風險 | 建議負責 |
|---|---|---|---|
| `public/models/atlas.json` 與 `public/models/body-*.bin(.gz)`（舊版主圖譜） | 部署空間 93.9 MB；使用者下載量不變 | 失去 `atlas-stream` 載入失敗時的後備；`?dev=1` 骨架實驗頁會壞（需改讀 stream 或一併移除） | 總管 |
| `public/models/nervous.glb` 移出 `public/`（改放建置用資料夾） | 部署空間 6.7 MB | 建置腳本與檢查腳本（`prepare-nerve-stream.mjs`、`check-required-structures.mjs` 等約 10 個）要改路徑 | 總管 |
| `app/biomechanics-v2/lab.tsx`（骨架實驗頁，沒有入口，只在 `?dev=1`） | 少一個程式包（大小未量）；可連同上一項一起刪 | 開發者預覽功能消失 | 總管 |
| `app/micro-atlas.tsx` 內腦與耳的設定 | 少量程式碼 | 不是舊程式：眼詳細模式仍用這個檔；腦已改用 `organ/brain`，耳入口關閉中（耳 PR 會用到），**不建議刪檔**，只可刪腦的設定 | 總管 |
| 未量化的 6 個資料包改為量化 | 估計 gzip 下載減少約 10–14 MB | 需重新生成並跑穩定度與動作檢查；血管包只能由血管平順工作階段改 | 總管（血管末端包：血管平順） |
| 面部包顳肌、額肌、口輪匝肌、枕肌減面 | 面部包約 9.3 MB gzip 的一大部分 | 外形與附著點要重新目視檢查 | 頭頸模型 |

## 檢查腳本（交總管；腹部內臟 2026-11-17 回報）

| 編號 | 腳本 | 問題 | 證據 | 嚴重程度 | 建議負責 |
|---|---|---|---|---|---|
| TOOL-01 | `scripts/test-wording-unify.mjs` | 本機第二次跑 `npm run ci:local` 會誤報失敗：腳本也掃描 `dist/`，而 `app/quiz/naming.ts` 的簡繁對照表（含「腭」，原始碼中屬允許例外）在 build 後會打包進 `dist/assets/level2-*.js`，上一輪 build 留下的 `dist/` 因此在 check 第 173 步報「old spelling 頷／腭」。GitHub CI 先 check 後 build，check 時沒有 `dist/`，所以 CI 不受影響。 | AB-01 分支本機 `ci:local`：`check FAILED at step 173/177`，訊息指向 `dist/assets/level2-*.js`；刪除 `dist/` 後重跑即通過。 | 影響使用（只影響本機重跑） | 總管：開純腳本 PR，例如 dist 掃描也允許 naming.ts 的對照表，或只掃原始碼與 `public/`。暫時繞過：跑 `ci:local` 前先刪除 `dist/`。 |

## 示意血管游離端平切盤點（血管平順，2026-12-13，唯讀，考試後再決定）

起因：#664 發現示意血管的收圓步驟（`scripts/lib/paokao-vessel-tips.mjs`）把「任何另一條血管」都當成相接，包括動脈旁伴行的靜脈，因此正中薦動脈末端（旁邊有正中薦靜脈）保留了平切；另外該步驟只處理頭頸、腹部、骨盆與會陰，胸高度的食道靜脈、腰奇靜脈被略過。#664 只對這三條開啟修正，全站規則未動。

盤點方法（不改任何檔案）：對頭頸、腹部、骨盆與會陰的示意血管，取每個結構相距最遠的兩個末端，量末端斷面半徑與其後 1.5–3.5 mm 的管半徑，斷面半徑大於後者 6 成者視為平切；再量該端與最近的同類血管、另一類血管的距離。限制：每個結構只看兩個末端，多管結構（分支多的動脈）的其他末端沒有量；平切的判斷是幾何估計，不是逐一目視。

結果：共 46 個疑似平切的末端。
- 與同類血管相距 1.5 mm 以內：24 個，是分支與母血管（或左右同名血管）相接處，平切被母血管蓋住，屬正常，不需處理（例：左右臍旁靜脈互相相接、顏面動脈的分支）。
- **同類血管相距超過 3 mm、而另一類血管在 3 mm 以內（與正中薦動脈同一原因）：0 個**。目前沒有發現其他示意血管因這個原因被誤判為相接。
- 同類血管相距超過 3 mm、另一類血管在 12 mm 以外的游離平切末端：19 個（另有 3 個介於 1.8–2.7 mm，歸為相接邊緣），集中在頭頸動脈的遠端（上甲狀腺動脈、咽升動脈、舌動脈、枕動脈、耳後動脈、上頜動脈、鼻外側動脈、內眥動脈、顳淺動脈額支與頂支，左右各一，以及左右對應者）。這些不是上述原因造成（附近沒有別的血管），推測是末端長度不足一又五分之一個半徑，收圓步驟依規則保留平切；需要逐一看圖才能確定。

分級（考試後再決定是否處理）：
- 會令溫書學錯：未發現。平切只影響末端外觀，不改變起止點、位置與名稱。
- 外觀：上述 19 個頭頸動脈遠端平切末端；若要處理，做法是對這些結構單獨允許較短的收圓長度，並逐一看圖。

建議：全站收圓規則不在考試前調整（影響面大）；若考試後處理，先做逐一目視盤點，再改規則。
