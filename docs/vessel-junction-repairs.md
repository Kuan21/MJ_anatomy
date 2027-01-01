# 血管接口修補清單

負責：血管平順工作階段。純文件；來源是血流走向動畫的腹部斷開清單（2026-12-23 起）與腹部內臟早先的斷口清單，合併去重後維護在這裡。距離是兩表面最近距離。依使用者指示，斷開清單由血管平順在四肢血管之後補接。

處理方式的初步分法：縫隙小於 10 mm 先補接；大於等於 10 mm（肝動脈葉支、子宮動脈、迴結腸支、髂內靜脈屬支等）需要重建中心線。實際做法在動手時再依畫面確認，改模型的 PR 屬第二類【需人工審核】。

補充（血流走向動畫，2026-12-23）：所屬區域一律是「腹部」，子宮血管實際在骨盆。20 mm 以上的多半可能是中間一段沒有模型，不一定是縫隙，動手前先確認是缺一段還是只是沒接上。左、右腰升靜脈的名稱看來左右對調，配對時要留意（用位置而不是名稱判斷哪一條接哪一側）。動畫判定相連的門檻是兩個表面相距 1 mm 內，補接到這個程度後重新建置就會自動接上。

## 一、兩條血管之間

| 結構對（上游→下游） | 縫隙 mm | 所屬區域 | 處理方式 | 狀態 |
| --- | --- | --- | --- | --- |
| Splenic vein→Pre-hepatic portal vein | 4.4 | 腹部（脾、門脈） | 補接（縫隙 < 10 mm） | 已補接（腹部斷口，連接管） |
| Splenic artery→Caudal pancreatic artery | 2.4 | 腹部（胰） | 補接（縫隙 < 10 mm） | 已補接（腹部斷口，連接管） |
| Trunk of gastroduodenal artery→Posterior superior pancreaticoduodenal artery | 5.4 | 腹部（胰、十二指腸） | 補接（縫隙 < 10 mm） | 已補接（腹部斷口，連接管） |
| Posterior division of left renal artery→Posterior segmental branch of left renal artery | 1.9 | 腹部（腎） | 補接（縫隙 < 10 mm） | 已補接（腹部斷口，連接管） |
| Trunk of right hepatic artery→Caudate lobe branch of right hepatic artery | 5.7 | 腹部（肝） | 補接（縫隙 < 10 mm） | 已補接（腹部斷口，連接管） |
| Tributary of middle hepatic vein→Middle hepatic vein | 7 | 腹部（肝） | 補接（縫隙 < 10 mm） | 已補接（腹部斷口，連接管） |
| Lumbar vein→Inferior vena cava | 7.9 | 腹部（後腹壁） | 補接（縫隙 < 10 mm） | 已補接（腹部斷口，連接管） |
| Left ascending lumbar vein→Left common iliac vein | 0.9 | 腹部／骨盆 | 不接 | 不接（#863）：外觀與 main 相同，下端本來就貼在左總髂靜脈上（0.9 mm，在 1 mm 接觸標準內），血流走向記為相接。原列的 8.4 mm 與連接管是在兩條名稱寫反時量的（量到的是右側那條）；改名後的連接管會在下端多一小段露在外面，所以不加 |
| Left lobe branch of left hepatic artery→Medial inferior segmental hepatic artery | 10.4 | 腹部（肝） | 重建中心線（縫隙 ≥ 10 mm） | 已補接（腹部斷口，連接管） |
| Right lobe branch of right hepatic artery→Posterior inferior segmental hepatic artery | 12.7 | 腹部（肝） | 重建中心線（縫隙 ≥ 10 mm） | 已補接（腹部斷口，連接管） |
| Right renal artery→Right inferior suprarenal artery | 19.5 | 腹部（腎、腎上腺） | 重建中心線（縫隙 ≥ 10 mm） | 已接上（腹部斷口：它其實貼著右腎動脈幹，血流走向資料改成接腎動脈幹，沒有加連接管） |
| Left uterine vein→Left internal iliac vein | 21.7 | 骨盆 | 重建中心線（縫隙 ≥ 10 mm） | 已補接（腹部斷口，連接管） |
| Trunk of left hepatic artery→Left lobe branch of left hepatic artery | 24.8 | 腹部（肝） | 重建中心線（縫隙 ≥ 10 mm） | 已補接（腹部斷口，連接管） |
| Right uterine vein→Right internal iliac vein | 25.3 | 骨盆 | 重建中心線（縫隙 ≥ 10 mm） | 已補接（腹部斷口，連接管） |
| Ileocolic artery→Appendicular artery | 26.7 | 腹部（腸） | 重建中心線（縫隙 ≥ 10 mm） | 已補接（腹部斷口，連接管） |
| Right ascending lumbar vein→Right common iliac vein | 1.4 | 腹部／骨盆 | 不接 | 不接（#863）：外觀與 main 相同，下端貼在右總髂靜脈後壁，血流走向照實記未相接、相距 1.4 mm。原列的 28.2 mm 是在兩條名稱寫反時量的（量到的是左側那條）；改名後的連接管起點平切口會露在靜脈末端外，所以不加 |
| Left lobe branch of left hepatic artery→Lateral superior segmental hepatic artery | 28.9 | 腹部（肝） | 重建中心線（縫隙 ≥ 10 mm） | 已補接（腹部斷口，連接管） |
| Left lobe branch of left hepatic artery→Lateral inferior segmental hepatic artery | 30.3 | 腹部（肝） | 重建中心線（縫隙 ≥ 10 mm） | 已補接（腹部斷口，連接管） |
| Trunk of right hepatic artery→Right lobe branch of right hepatic artery | 30.2 | 腹部（肝） | 重建中心線（縫隙 ≥ 10 mm） | 已補接（腹部斷口，連接管） |
| Ileocolic artery→Anterior cecal artery | 39.9 | 腹部（腸） | 重建中心線（縫隙 ≥ 10 mm） | 已補接（腹部斷口，連接管） |
| Left internal iliac artery→Left uterine artery | 40.7 | 骨盆 | 重建中心線（縫隙 ≥ 10 mm） | 已補接（腹部斷口，連接管） |
| Right internal iliac artery→Right uterine artery | 42 | 骨盆 | 重建中心線（縫隙 ≥ 10 mm） | 已補接（腹部斷口，連接管） |
| Ileocolic artery→Posterior cecal artery | 46.4 | 腹部（腸） | 重建中心線（縫隙 ≥ 10 mm） | 已補接（腹部斷口，連接管） |

## 二、同一血管本身分段（各列最小縫隙）

| 結構 | 縫隙 mm | 所屬區域 | 處理方式 | 狀態 |
| --- | --- | --- | --- | --- |
| Right portal vein | 1.3 | 腹部（肝） | 補接（縫隙 < 10 mm） | 已補接（腹部斷口，連接管） |
| Anterior inferior segmental hepatic artery | 3.4 | 腹部（肝） | 補接（縫隙 < 10 mm） | 已補接（腹部斷口，連接管） |
| Posterior segmental branch of left renal artery | 6 | 腹部（腎） | 補接（縫隙 < 10 mm） | 已補接（腹部斷口，連接管） |
| Posterior superior segmental hepatic artery | 6.9 | 腹部（肝） | 補接（縫隙 < 10 mm） | 已補接（腹部斷口，連接管） |
| Left portal vein | 8.1 | 腹部（肝） | 補接（縫隙 < 10 mm） | 已補接（腹部斷口，連接管） |
| Right lobe branch of right hepatic artery | 9.2 | 腹部（肝） | 補接（縫隙 < 10 mm） | 已補接（腹部斷口，連接管） |
| Anterior superior segmental tributary of right hepatic vein | 12.2 | 腹部（肝） | 重建中心線（縫隙 ≥ 10 mm） | 已補接（腹部斷口，連接管） |
| Lumbar vein | 18.6 | 腹部（後腹壁） | 重建中心線（縫隙 ≥ 10 mm） | 部分補接：8 段中 5 段已接到下腔靜脈；其餘 3 段（第一腰椎旁 1 段、左側 2 段）要繞過椎體前方，連接管仍穿進椎體或椎間盤，未補接 |
| Ascending lumbar vein | 19 | 腹部（後腹壁） | 重建中心線（縫隙 ≥ 10 mm） | 已補接（腹部斷口，連接管） |
| Marginal colic artery | 22.6 | 腹部（腸） | 重建中心線（縫隙 ≥ 10 mm） | 已補接（腹部斷口，連接管） |
| Lateral superior segmental hepatic artery | 32 | 腹部（肝） | 重建中心線（縫隙 ≥ 10 mm） | 已補接（腹部斷口，連接管） |

## 四、形狀問題（不是縫隙）

| 位置 | 現象 | 涉及網格 | 處理方式 | 狀態 |
| --- | --- | --- | --- | --- |
| 腹部，模型座標 mm：x −14～6、y 1146～1162、z 16～41（主動脈前方，腹腔動脈幹到總肝動脈一段，胃十二指腸動脈起點附近） | 一團纏結的管（使用者 2026-12-23 看血流走向動畫時指出）。原因：腹腔幹有三個完全重疊的網格（FJ1846、FJ2013、FJ3421，頂點差小於 0.01 mm），閃爍成紅橙色條紋 | Celiac trunk（FJ3421、FJ1846、FJ2013）、Common hepatic artery（FJ3078、FJ3078-END）、Trunk of gastroduodenal artery（FJ3432）；相鄰的 Splenic artery 近端（FJ2562、FJ3640、FJ3544 等）也要一併看 | 已確認是重疊：兩個多餘複本（FJ1846、FJ2013）自 `app/anatomy-source-overrides.json` 排除，保留 FJ3421 一個；總肝動脈、胃十二指腸動脈幹各是獨立血管，沒有多餘短段，脾動脈近端是彼此錯開的不同段 | 已處理（腹部斷口） |

## 三、待併入（尚未收到內容，收到後合併去重）

- 腹部內臟早先的斷口清單：子宮動脈 41–42 mm、腎動脈 13–16 mm、頭臂 1.1 mm 等（子宮動脈已與上表的髂內動脈→子宮動脈重複，併入時只留一筆）。
- 頭頸、腦、胸腔、骨盆、四肢的斷口：血流走向動畫之後續傳。

## 狀態說明

未開始｜進行中（PR 編號）｜已補接（PR 編號）。每次補接 PR 合併後更新對應列。

腹部斷口（2026-12-29，`scripts/vessel-tubes/junction-bridges.mjs`）：34 處中 32 處已補接（右腰升靜脈→右髂總靜脈與腰靜脈 3 段未補），血流走向的開放接口由 34 降為 2；兩處未補接的原因寫在各列。補接用的是從血管自己的端點（或根部側面）出發、終點進入另一條血管管壁內的圓管（12 邊，管徑隨端點），歸屬於分支血管的 `<編號>-END`。清單來源是 `scripts/vessel-tubes/junction-pairs.json`。

## 第 5 輪（腰靜脈與上行腰靜脈）
腰靜脈、上行腰靜脈的零碎段原本接到相鄰的大管，但接管會在大管前方多出一條斜插的細管，端點旁是原圖譜管段被切斷的斜平端，看起來像小翼。依總管核對意見，這兩條的接管整段不接，維持原圖譜狀態，斷口數照實記載，不登記例外：腹部血流表現為 4 處未接（腰靜脈、左右上行腰靜脈到髂總靜脈、上行腰靜脈零碎段）。原圖譜切斷斜平端的圓頂封口列入血管碎片項目處理。
