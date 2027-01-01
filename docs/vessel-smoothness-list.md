# 全身血管平順清單

**目前還剩 31 項**：新發現 23 項，已有負責人、進行中 8 項。**已知限制 3 項**（第 8、8b、8f 列）；**之後再決定做不做 1 項**（第 8e 列，C 級）。這兩類都不計入剩幾項，每日報告另列。另有自動掃描的血管待目視項 215 項（見最後一節）。兩者都清零，才算「血管全部平順」。核對工作階段每天巡查時更新這一行與下表的狀態。

- **最後更新：** 2026-12-31，main `6c8d173a`（#861 已合併）。上一次全區巡查：2026-12-30，main `5f1918f9` 的正式 build。
- **方法：**
  - 只顯示動脈與靜脈，在桌面 1500×950 逐區近距離看正面、背面與兩側。
  - 姿勢：靜止一次，再加關節極限姿勢：肩屈曲 150、肩外展 120、肘屈曲 140、前臂旋前與旋後到底、髖屈曲 120 加膝屈曲 130、頭頸屈曲 40 與伸展 35、脊柱前屈 50。
  - 可疑處直接在畫面上點選，讀出結構名稱。
  - 另外併入穩定度基準（`docs/stability-baseline.md`）中屬於血管的碎片、重疊面與極限姿勢拉伸、脫離。
- **嚴重度：**
  - A：一般視角就看得到；
  - B：拉近或擺動作才看得到；
  - C：要特別找才看得到。
- **建議負責：** 血管平順、肩關節蒙皮、示意模型、血管著色、其他。這只是建議，由總管分派。
- **另一個檢查：** 穩定度基準的「血管壁在骨內」（128 項血管）屬穿骨，不在本清單的六類（尖刺、斷口、扁帶、懸空、粗細台階、色差）裡，另案處理。

## 頭頸

| # | 結構 | 位置與現象 | 類別 | 嚴重度 | 截圖 | 建議負責 | 狀態 |
|---|---|---|---|---|---|---|---|
| 1 | Left／Right internal carotid artery 左／右內頸動脈 | 頭頸伸展 35 時頸段拉長變形（穩定度基準：拉伸超過 2 倍） | 扁帶 | B | [伸展側面](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/b70204d1f381bdf8884b0fd0fd0438e3c440c936/qa-vessels-20261230/headext35--left.png) | 血管平順 | 新 |
| 2 | Left facial artery 左顏面動脈（示意模型） | 頭頸伸展 35 時跟著頸部軟組織拉伸 | 扁帶 | C | 同上 | 示意模型 | 新 |
| 3 | Left posterior auricular vein 左耳後靜脈（示意模型） | 耳後一段直管，末端平切，沒有接到相鄰靜脈 | 斷口 | C | [點選](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/b70204d1f381bdf8884b0fd0fd0438e3c440c936/qa-vessels-20261230/pick-headV.png) | 示意模型 | 新 |
| 4 | Left lacrimal artery 左淚腺動脈（示意模型） | 眼眶外側一段直棒，像插在空中 | 懸空 | C | [點選](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/b70204d1f381bdf8884b0fd0fd0438e3c440c936/qa-vessels-20261230/pick-headH.png) | 示意模型 | 新（右側待查） |
| 5 | Acromial branch of thoraco-acromial artery 胸肩峰動脈肩峰支（左右） | 網格有脫離主體的小碎片 | 斷口 | C | — | 血管平順 | 新（左側為已登記例外） |

## 胸腔與肩部（肩關節動作）

| # | 結構 | 位置與現象 | 類別 | 嚴重度 | 截圖 | 建議負責 | 狀態 |
|---|---|---|---|---|---|---|---|
| 6 | Axillary artery／vein 腋動脈／靜脈、Brachial artery 肱動脈（左右） | 肩屈曲 150、外展 120 時腋部折成尖角並離開骨骼 | 尖刺、懸空 | A | [屈曲側面](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/b70204d1f381bdf8884b0fd0fd0438e3c440c936/qa-vessels-20261230/shflex150--L-side.png)、[外展腋部](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/b70204d1f381bdf8884b0fd0fd0438e3c440c936/qa-vessels-20261230/shabd120--L-axilla.png) | 肩關節蒙皮 | 進行中 |
| 6a | Axillary artery 腋動脈（左右），肩外展 180 | 關節盂前方折成 S 形急彎（近端跟鎖骨、遠端跟手臂） | 急彎 | B | 見下方「肩部外展 180° 動脈清單」 | 血管平順 | 進行中（2027-01-01 由已知限制改回：依肩關節蒙皮診斷第 14 節的做法重建，遠端收口與分支收口保持距離、腋／肱重疊至少 13 mm；`check:motion` 不可有新開口；不加例外） |
| 7 | Clavicular branch of thoraco-acromial artery 胸肩峰動脈鎖骨支（左右） | 貼著鎖骨的部分在擺姿勢後離開鎖骨：肩屈曲 180 約 39 mm、外展 180 約 45 mm（整條跟著肱骨走） | 懸空 | B | — | 肩關節蒙皮 | 進行中（方案待交） |
| 8 | Thoracodorsal artery／vein 胸背動脈／靜脈（左右） | 肩屈曲 180 時拉長約 14 mm | 扁帶 | B | [屈曲側面](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/b70204d1f381bdf8884b0fd0fd0438e3c440c936/qa-vessels-20261230/shflex150--L-side.png) | 肩關節蒙皮 | 已知限制（不計入剩幾項） |
| 8b | Pectoral branch of thoraco-acromial artery 胸肩峰動脈胸肌支（左右） | 肩屈曲／外展 180 時在關節盂前方翻成一個大圈，懸在空中（不在肩關節蒙皮第 10 節的名單內） | 懸空 | B | [外展 180 點選](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/86b9934011150273da3870e370919d2361ec5134/qa-shoulder-20261230/pick-pectoral-abd.png)、[外展 180 正面](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/86b9934011150273da3870e370919d2361ec5134/qa-shoulder-20261230/abd180-L-front-sweep.png) | 肩關節蒙皮 | 已知限制（不計入剩幾項） |
| 8c | Left brachial artery 左肱動脈 | 手放下（靜止）時主幹上有凸起的小圓點，下段有一段疊成兩層 | 小點、粗細台階 | B | [放大第 1、2 格](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cdcf46f10ea4ff411c8ae4e93d66e12f40bc3b70/qa-shoulder-abd180/rest-zoom.png)、[點選](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cdcf46f10ea4ff411c8ae4e93d66e12f40bc3b70/qa-shoulder-abd180/rest-pick-knobLf.png) | 血管平順 | 新 |
| 8d | Pectoral branch of thoraco-acromial artery 胸肩峰動脈胸肌支（左右），靜止時 | 手放下時沿途有一排三角形鋸齒（與第 8b 列姿勢問題不同，這是靜止就有的） | 三角形 | B | [放大第 3、4 格](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cdcf46f10ea4ff411c8ae4e93d66e12f40bc3b70/qa-shoulder-abd180/rest-zoom.png)、[點選右](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cdcf46f10ea4ff411c8ae4e93d66e12f40bc3b70/qa-shoulder-abd180/rest-pick-barbRb.png)、[點選左](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cdcf46f10ea4ff411c8ae4e93d66e12f40bc3b70/qa-shoulder-abd180/rest-pick-barbLs.png) | 血管平順 | 新 |
| 8e | Suprascapular artery 肩胛上動脈（我看到左側；肩關節蒙皮分析左右都有） | 肩外展 180 時一段向外伸到空中 | 懸空 | C | [外展 180 標亮第 4 欄](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cdcf46f10ea4ff411c8ae4e93d66e12f40bc3b70/qa-shoulder-abd180/arteries-1.png) | 肩關節蒙皮 | C 級，之後再決定做不做（不計入剩幾項；跟隨骨骼的試作在 `archive/shoulder-suprascapular-trial`） |
| 8f | Left superior thoracic artery 左胸上動脈 | 肩外展 180 時從腋部斜拉成一條長直線，懸在空中 | 懸空、拉長 | C | [外展 180 標亮第 3 欄](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cdcf46f10ea4ff411c8ae4e93d66e12f40bc3b70/qa-shoulder-abd180/arteries-2.png) | 肩關節蒙皮 | 已知限制（不計入剩幾項） |

**更正（2026-12-30）：** 第一版第 7、8、9 列依穩定度基準的「脫離」把下列結構也列進來：鎖骨下動脈／靜脈、左頭臂靜脈、右最上肋間動脈、上腔靜脈、副半奇靜脈、旋肱前動脈／靜脈、旋肩胛動脈／靜脈、肩胛上靜脈、胸外側靜脈。
- **測量結果：** 肩關節蒙皮實測，鎖骨下動脈、靜脈在肩的四個極限姿勢都完全不動（與靜止相同）。
- **原因：** 「脫離」是以接觸的骨為準，鎖骨與肩胛骨動了、血管留在原位，就會被算成脫離。這些靠近中線的血管本來就不該跟著肩移動，所以不是缺陷，已刪除。
- **肩部實際剩下：** 胸背動脈、胸背靜脈的拉伸（肩關節蒙皮處理，第 8 列）。胸肩峰動脈鎖骨支實測會離開鎖骨，升為 B 級（第 7 列）。

**肩部貼骨血管目視（2026-12-30，回應肩關節蒙皮第 10 節的 28 條相對漂移名單）：** main `c5a878b9` 正式 build，顯示骨與血管，左肩，屈曲 180 與外展 180，正面、背面、側面，逐一點選單獨標亮。
- **有問題（已列入上表）：** 胸肩峰動脈胸肌支翻成大圈（第 8b 列，名單外新發現，後改為已知限制）、胸肩峰動脈鎖骨支（第 7 列）。
- **更正：** 第一次判讀時，背肩胛動脈從正面看像垂在空中，所以列為第 8a 列。重看背面與側面，標亮的那條其實沿著肩胛骨內側緣（[背面](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/191ca8b4651fe234f5c2cc0359d21e57422249a0/qa-shoulder-20261230b/flex180-dscA-back.png)、[側面](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/191ca8b4651fe234f5c2cc0359d21e57422249a0/qa-shoulder-20261230b/flex180-dscA-side.png)），是正面角度造成的誤判。肩關節蒙皮也量到主幹貼著肩胛骨，已刪除第 8a 列。
- **解剖上合理，不需處理：** 旋肱前、旋肱後動靜脈仍繞在肱骨外科頸，跟著肱骨轉（[外展 180](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/86b9934011150273da3870e370919d2361ec5134/qa-shoulder-20261230/abd180-pchA-front.png)）；旋肩胛動靜脈仍沿肩胛骨外側緣（[屈曲 180 側面](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/86b9934011150273da3870e370919d2361ec5134/qa-shoulder-20261230/flex180-cscA-side.png)）；頭臂靜脈在中線，本來就不跟肩動（[屈曲 180](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/86b9934011150273da3870e370919d2361ec5134/qa-shoulder-20261230/flex180-bcV-side.png)）。
- **鎖骨下、腋動靜脈：** 見前段更正，不需處理（腋動脈、肱動脈另列第 6 列進行中）。
- **待確認：** 肩胛上動靜脈的走向看來大致沿肩胛骨上緣，但這個解析度無法確定有沒有離開肩胛上切跡（[屈曲 180](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/86b9934011150273da3870e370919d2361ec5134/qa-shoulder-20261230/flex180-sscA-front.png)），暫不列。背肩胛動脈與頭臂靜脈的外展 180 沒有拍到（逾時），只有屈曲 180。

**肩部外展 180° 動脈清單（2026-12-30，總管派工）**
- **做法：** #868 合併時的正式 build，雙側肩外展 180，只顯示骨與動脈，正面、背面、側面、上方。畫面上的圈與鋸齒逐處點選讀名稱；再把肩部主要動脈逐條搜尋、單獨標亮，從正面與側面看。
- **截圖：** [四視角總覽](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cdcf46f10ea4ff411c8ae4e93d66e12f40bc3b70/qa-shoulder-abd180/overview.png)、[點選圈與鋸齒](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cdcf46f10ea4ff411c8ae4e93d66e12f40bc3b70/qa-shoulder-abd180/picks.png)、[逐條標亮 1](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cdcf46f10ea4ff411c8ae4e93d66e12f40bc3b70/qa-shoulder-abd180/arteries-1.png)、[逐條標亮 2](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cdcf46f10ea4ff411c8ae4e93d66e12f40bc3b70/qa-shoulder-abd180/arteries-2.png)

| 動脈 | 現象 | 程度 | 清單 |
|---|---|---|---|
| 胸肩峰動脈胸肌支（左右） | 關節盂前方一個大圈；上方看是 M 形鋸齒，跨過肋骨 | 重 | 第 8b 列，已知限制 |
| 腋動脈（左右） | 繞過關節盂前方，折成 S 形急彎；右側是繞肱骨頭的大弧 | 中 | 第 6a 列，進行中（2027-01-01 改回） |
| 肩胛上動脈（左） | 一段向外伸到空中 | 中 | 第 8e 列，C 級，之後再決定做不做 |
| 胸上動脈（左） | 從腋部斜拉成一條長直線，懸空 | 中 | 第 8f 列，已知限制 |
| 外胸動脈（左） | 拉直往下，沒有圈或鋸齒 | 輕 | 不列（胸壁血管，舉手時被拉直合理） |
| 胸肩峰動脈三角肌支、肩峰支、主幹；旋肱前、旋肱後動脈；肩胛下動脈；肱動脈 | 沒有圈或鋸齒 | — | 不需處理 |

胸背動脈已是已知限制（第 8 列），這次沒有另看。右側只點選到胸肌支、腋動脈與三角肌支。三角肌支是在鋸齒附近點到的，標亮的部分很短，看不出是它本身成鋸齒，所以沒有列；右側其他動脈與左側同型，沒有逐條標亮。

**腋動脈、肱動脈靜止檢查（2026-12-30，總管派工）**
- **做法：** 手放下，只顯示骨與動脈，左右腋部與上臂的正面、背面、側面近距離（[總覽](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cdcf46f10ea4ff411c8ae4e93d66e12f40bc3b70/qa-shoulder-abd180/rest-overview.png)、[放大](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cdcf46f10ea4ff411c8ae4e93d66e12f40bc3b70/qa-shoulder-abd180/rest-zoom.png)）。
- **肱動脈：** 靜止時**不乾淨**。左肱動脈主幹上有凸起小圓點，下段一段疊成兩層，列為第 8c 列。左側面另一個小圓點是旋肱前動脈起點的接頭（[點選](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/cdcf46f10ea4ff411c8ae4e93d66e12f40bc3b70/qa-shoulder-abd180/rest-pick-knobLs.png)）。
- **腋動脈：** 靜止時近看沒有看到尖刺或小點。
- **附近的胸肌支：** 靜止時就有一排三角形鋸齒，列為第 8d 列。
- **自動掃描（`scripts/scan-mesh-defects.mjs`，#868 合併時的模型）：** 左右腋動脈、肱動脈只出現在「截面邊數」一類（各 12 邊），碎塊、單獨三角面、尖點、平切口、尖錐都沒有。胸肌支在各類都沒有出現；三角形鋸齒是貼在管上的小片，掃描判斷不出來，要靠目視。
- **結論：** 因為肱動脈靜止就有小點與台階，這兩條不排到清單最後，第 6 列照舊（姿勢問題，肩關節蒙皮），另加第 8c 列（靜止問題，血管平順）。

**肩關節蒙皮分析結論（總管 2026-12-30 轉達，診斷第 13 節，#878）**
- **腋動脈 S 形（第 6a 列）：** 原為已知限制，2027-01-01 總管改回進行中，由血管平順依診斷第 14 節重建。以下是當時的判斷：它的權重近端跟鎖骨、遠端跟手臂，外展 180 時中間一定會折彎。第 6 列（腋動靜脈、肱動脈在屈曲 150、外展 120 的尖角與離骨）照舊進行中。
- **左胸上動脈（第 8f 列）：** 已知限制。肩關節蒙皮試改過，改了反而更糟。
- **左右肩胛上動脈（第 8e 列）：** 2027-01-01 改為 C 級，之後再決定做不做（原為暫不處理，可部分修）。可以改善約 35%，但價值有限；試作保留在 `archive/shoulder-suprascapular-trial` 分支。不計入剩幾項，每日報告另列。

**已知限制（總管 2026-12-30 決定）：** 有兩列：第 8 列胸背動脈、胸背靜脈（左右共 4 條），肩屈曲 180 時末端離主幹約 14 mm；第 8b 列胸肩峰動脈胸肌支（左右），外展 180 時翻成大圈。胸肌支全長約 135 mm，屈曲 180 時兩端直線距離只剩約 25 mm，整條被擠成一團。
- **原因：** 這兩類血管近端跟著肱骨、遠端留在胸壁，所以舉手時一定會被拉長或擠壓（胸背血管在解剖上本來就會被拉長約 1.7 倍）。肩關節蒙皮試過改主幹權重，量起來都更差（邊長變成原來的 4.5 至 35 倍），也會破壞頂點與穩定度檢查。
- **決定：** 要再改善，只能放寬穩定度上限，或重做整個肩部權重，兩者都不做，所以標為已知限制，暫不處理。
- **計算方式：** 不計入「剩幾項」，但每日報告會單獨列出「已知限制 N 項」。

## 腹部

| # | 結構 | 位置與現象 | 類別 | 嚴重度 | 截圖 | 建議負責 | 狀態 |
|---|---|---|---|---|---|---|---|
| 12 | Lumbar vein 腰靜脈 3 段；Left／Right ascending lumbar vein 左／右腰升靜脈→髂總靜脈；Ascending lumbar vein 腰升靜脈（無左右）的零碎段 | #861 合併後仍未接的 4 處，與 main 原本相同：接管會穿進椎體、椎間盤或腰椎（超過 2 mm），所以不補；原圖譜管段的切端是斜平面 | 斷口 | C | [#861 第 5 輪](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/351f4fe1b2bf1ee73b532a154b1b03270adc5c9e/qa-861-r5/desktop-5spots.png) | 血管碎片項目 | 進行中（歸入血管碎片：切端圓頂封口，或重建這兩條靜脈） |
| 13 | Marginal artery of colon 結腸邊緣動脈（兩個名稱各 4 片）、Anterior inferior segmental branch of right portal vein 右門靜脈前下段支、Anterior inferior／Posterior superior segmental hepatic artery 肝前下／後上段動脈、Inferior／Superior phrenic vein 下／上膈靜脈、Posterior division of left renal artery 左腎動脈後支 | 網格有脫離主體的小碎片 | 斷口 | B | — | 血管平順 | 新（#861 合併後重查左腎動脈後支） |
| 14 | Hepatic portal vein 肝門靜脈與 Pre-hepatic portal vein；Hepatovenous segment VIII／IX、VI／VII；Right hepatic artery 右肝動脈的尾狀葉支、右葉支；Superior mesenteric artery 上腸繫膜動脈；兩個結腸邊緣動脈；Right portal vein 右門靜脈前上段支與主幹 | 兩層網格重疊，畫面閃爍 | 色差 | B | — | 血管平順 | 新 |
| 31 | Right ascending lumbar vein 右腰升靜脈 | 中段有一圈半環狀的領口，像套在管外（#863 驗收時看到，main 也有） | 粗細台階 | C | [左右對照，右欄 Rclose](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3980f7c982546c9aac09728bdfde18a96aecbf45/qa-863/sides.png) | 血管平順 | 新 |

- **#861 已解決（2026-12-31 合併）：** 第 10 列「血流走向開放接口」補接完成，第 11 列腹腔幹重疊已去掉兩個複本，兩列已刪除。覆驗過程中出現又修好的：右腎動脈小圓點、主動脈端小圓蓋、脾靜脈接管髮夾圈、腰靜脈斜插接管與三角小翼（[第 5 輪覆驗](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/351f4fe1b2bf1ee73b532a154b1b03270adc5c9e/qa-861-r5/desktop-5spots.png)）。


## 骨盆與會陰

| # | 結構 | 位置與現象 | 類別 | 嚴重度 | 截圖 | 建議負責 | 狀態 |
|---|---|---|---|---|---|---|---|
| 15 | RG-01 | 見 `docs/bugfix-verify-2026-12-29.md` | 斷口 | B | — | 示意模型 2 | 進行中 |

本次靜止與脊柱前屈 50 的近距離截圖中，骨盆區沒有發現其他新問題。子宮血管的縫隙在第 10 項（#861）內。

## 上肢

| # | 結構 | 位置與現象 | 類別 | 嚴重度 | 截圖 | 建議負責 | 狀態 |
|---|---|---|---|---|---|---|---|
| 16 | FJ2338、FJ2320 | 見血管平順工作項 | — | — | — | 血管平順 | 進行中 |
| 17 | 四肢新發現 4 處 | 見血管平順工作項 | — | — | — | 血管平順 | 進行中 |
| 18 | Left／Right radial recurrent artery 左／右橈側返動脈 | 肘後方一段折成尖角，不是圓滑彎曲 | 尖刺 | B | [肘後](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/b70204d1f381bdf8884b0fd0fd0438e3c440c936/qa-vessels-20261230/rest--elbow-L-back.png)、[點選](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/b70204d1f381bdf8884b0fd0fd0438e3c440c936/qa-vessels-20261230/pick-elbowLb.png) | 血管平順 | 新 |
| 19 | Right arteria princeps pollicis 右拇主要動脈 | 拇指端平切，沒有收細 | 斷口 | C | [點選](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/b70204d1f381bdf8884b0fd0fd0438e3c440c936/qa-vessels-20261230/pick-handRf.png) | 血管平順 | 新 |
| 20 | Right anterior interosseous artery 右前骨間動脈、Left palmar metacarpal vein 左掌心靜脈 | 網格有脫離主體的小碎片；右前骨間動脈在右前臂背側是一條與主幹平行的扁平細條，上端楔形（點選「已選 2 件」） | 斷口 | C | [點選](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d5a9729eae1967ccfbbc7b222a0483fa5e3d858/qa-vessels-20261231/groin-forearm-picks.png) | 血管平順 | 新 |
| 21 | 前臂一條細動脈（未點到名稱） | 前臂旋後到底時，左前臂前面一段變成扁平細帶 | 扁帶 | C | [旋後](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/b70204d1f381bdf8884b0fd0fd0438e3c440c936/qa-vessels-20261230/sup80--L-front.png) | 血管平順 | 新（待點名） |
| 22 | 上肢與下肢的淺、深靜脈（大量） | 管壁上有許多小三角形突起，像倒刺 | 尖刺 | C | [前臂前面](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/b70204d1f381bdf8884b0fd0fd0438e3c440c936/qa-vessels-20261230/rest--forearm-L-front.png) | 血管平順 | 新（數量多，未逐一點名） |

## 下肢

| # | 結構 | 位置與現象 | 類別 | 嚴重度 | 截圖 | 建議負責 | 狀態 |
|---|---|---|---|---|---|---|---|
| 23 | Left／Right perforating branch of deep femoral artery 左／右股深動脈穿支（示意模型） | 大腿後內側一排直棒，內側端沒有接到股深動脈；髖屈曲時更明顯 | 懸空、斷口 | A | [大腿前面](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/b70204d1f381bdf8884b0fd0fd0438e3c440c936/qa-vessels-20261230/rest--thigh-L-front.png)、[髖膝屈曲](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/b70204d1f381bdf8884b0fd0fd0438e3c440c936/qa-vessels-20261230/hip120knee130--L-side.png)、[點選](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/b70204d1f381bdf8884b0fd0fd0438e3c440c936/qa-vessels-20261230/pick-thighL1.png) | 血管平順 | 新 |
| 24 | Left／Right lateral circumflex femoral vein 左／右旋股外側靜脈 | 腹股溝外側末端是平切的粗管頭 | 斷口、粗細台階 | B | [腹股溝後面](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/b70204d1f381bdf8884b0fd0fd0438e3c440c936/qa-vessels-20261230/rest--groin-L-back.png)、[點選](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/b70204d1f381bdf8884b0fd0fd0438e3c440c936/qa-vessels-20261230/pick-groinLb.png) | 血管平順 | 新 |
| 25 | Left fibular vein 左腓靜脈 | 踝後方一段末端平切 | 斷口 | B | [點選](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/b70204d1f381bdf8884b0fd0fd0438e3c440c936/qa-vessels-20261230/pick-footLb.png) | 血管平順 | 新（右側待查） |
| 26 | Left anterior tibial vein 左脛前靜脈 | 踝前方末端突然截斷，與下方足背靜脈粗細不連續 | 斷口、粗細台階 | B | [點選](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/b70204d1f381bdf8884b0fd0fd0438e3c440c936/qa-vessels-20261230/pick-footLf.png) | 血管平順 | 新 |
| 27 | Right anterior lateral malleolar artery 右外踝前動脈（示意模型） | 一段直棒，末端沒有接回 | 懸空 | C | [點選](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/b70204d1f381bdf8884b0fd0fd0438e3c440c936/qa-vessels-20261230/pick-footRbRed.png) | 血管平順 | 新 |
| 28 | Left inferior gluteal vein 左臀下靜脈 | 臀部一段由粗突然變細，末端呈尖錐（自動掃描：尖錐 7 個） | 粗細台階、尖刺 | B | [單獨顯示](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/f7ee1660ab6f887172cb21c243ffa651183b50fc/qa-vessels-20261230b/spot-infGlutV.png) | 血管平順 | 新 |
| 29 | Left external iliac vein 左外髂靜脈 | 上端一段扁折成兩層（自動掃描：截面估計 4 邊） | 扁帶 | C | [單獨顯示](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/f7ee1660ab6f887172cb21c243ffa651183b50fc/qa-vessels-20261230b/spot-extIliacV.png) | 血管平順 | 新（待確認是否為屬支接口） |
| 32 | Left ascending and transverse branches of lateral circumflex femoral artery 左旋股外側動脈升支與橫支、Left medial circumflex femoral artery 左旋股內側動脈（示意模型） | 腹股溝數段細動脈是直棒加尖端，像被截斷；右側預期對稱，待查 | 尖刺 | B | [畫面](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d5a9729eae1967ccfbbc7b222a0483fa5e3d858/qa-vessels-20261231/groin-forearm-views.png)、[點選](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/3d5a9729eae1967ccfbbc7b222a0483fa5e3d858/qa-vessels-20261231/groin-forearm-picks.png) | 血管平順 | 進行中（原記於 `docs/bugfix-verify-2026-12-29.md`「鼠蹊部小分支」） |

## 非血管結構（同類問題，另列）

| # | 結構 | 位置與現象 | 類別 | 嚴重度 | 截圖 | 建議負責 | 狀態 |
|---|---|---|---|---|---|---|---|
| 30 | Right puborectalis 右恥骨直腸肌 | 主體旁邊一顆脫離的小點（自動掃描：孤立碎塊 38 片） | 小點 | B | [單獨顯示](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/f7ee1660ab6f887172cb21c243ffa651183b50fc/qa-vessels-20261230b/spot-puborectalis.png) | 其他（骨盆與會陰） | 新 |

自動掃描在非血管結構還列出孤立碎塊 240 種、單獨三角面 162 種、尖點 191 種（名稱見 `docs/mesh-defect-scan.md`）。抽查發現其中很多是刻意的造型，不是錯誤：
- 肌纖維條紋造型的肌肉，例如肩胛舌骨肌下腹的「單獨三角面」其實是纖維末端（[單獨顯示](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/f7ee1660ab6f887172cb21c243ffa651183b50fc/qa-vessels-20261230b/spot-omohyoid.png)）；
- 腸繫膜、腹直肌鞘、舌骨等本來由多片組成。

所以非血管結構只把逐一目視確認過的列進上表，不計入「剩幾項」。

## 自動掃描（血管）

`node scripts/scan-mesh-defects.mjs` 會重新產生 `docs/mesh-defect-scan.md`，只列名稱與數量，不會失敗。各類的血管名稱數：

| 類別 | 名稱數 | 說明 |
|---|---:|---|
| 1 孤立碎塊 | 16 | 不屬於主體的小塊，例如肝第 IV 段靜脈、胼胝體周動脈、足底固有趾動脈 |
| 4a 單獨浮出的三角面 | 9 | 最多 4 個三角面的小片 |
| 4b 突出的尖點 | 11 | 角度很尖、明顯凸出的頂點 |
| 2 截面 8 邊以下 | 112 | 看起來明顯有稜角；另有 9–11 邊 81 種、12–15 邊 474 種，細小血管看不出差別，暫不計 |
| 3a 平切口 | 18 | 末端開口沒有收口，多數是骶、直腸、膀胱、子宮、椎內靜脈叢 |
| 3b 尖錐或扇形收口 | 49 | 半徑 1.8 mm 以下的小血管原本就設計為漸細收尖，要逐一判斷 |
| **合計** | **215** | 逐項目視後，確認是問題的移到上方各區表格，確認不是問題的在此註明並扣除 |

- **建議負責：** 血管平順。截面邊數若要整批提高，可能要從生成管子的程式處理，建議由血管平順評估。
- **抽查：** 外胸動脈（截面估計 4 邊）是很細的血管，畫面上看不出稜角（[單獨顯示](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/f7ee1660ab6f887172cb21c243ffa651183b50fc/qa-vessels-20261230b/spot-latThorA.png)）。所以邊數一項以 8 邊以下、而且管徑夠粗的優先。

[所有點選位置一覽](https://raw.githubusercontent.com/Kuan21/MJ_anatomy/b70204d1f381bdf8884b0fd0fd0438e3c440c936/qa-vessels-20261230/picks.png)

## 計數方式

- 一列算一項，同名的左右或一組相關結構併成一列。
- 狀態改為「已修」時，在下一次巡查用正式 build 重看確認，確認後刪除該列並更新開頭的「剩幾項」。
