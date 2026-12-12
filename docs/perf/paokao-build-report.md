# prepare-paokao 建置耗時量度（2026-12-09）

只量度，沒有改任何程式。目的：評估這個步驟是否是 CI 每個 PR 需要 45–60 分鐘的主因，以及能否快取或增量。

## 結論

1. `node scripts/prepare-paokao.mjs` 在量度機（4 核、無 GPU）上**兩次完整執行都沒有跑完**：第一次在 33 分鐘被工具時限停掉，第二次在 48 分鐘時被我手動停掉（CPU 時間與牆鐘時間相同，單執行緒、沒有在等網路或磁碟）。實際總時間未知，至少超過 48 分鐘。
2. 前 5 分鐘的 V8 取樣剖析（約 26.5 萬個取樣）：**約 75–80% 的時間在同一條路徑**：`scripts/paokao-structures/lungs.mjs:37` 的 `contact` → `scripts/lib/paokao-util.mjs` 的 `fieldPatch`（約第 63 行）→ 距離場查詢（約第 43 行的閉包）→ `scripts/lib/heart-geom.mjs` 的 `closestOnTri`（最近點到三角形）。其次是 `reach`→`refine`（同樣最後落到 `closestOnTri`）與 `ray`（射線求交）。純 JS 函式加上 `Math.hypot` 合計約 40%，另有約 56% 落在 node 內建（向量運算的配置與 `Math.hypot`）。
3. 本機版本與 CI 相同步驟：`npm run build` 的 `prebuild` 內含這一步；CI 是全新 checkout，沒有 `work/paokao.stamp` 與已生成的輸出，所以**每個 PR 都完整重跑一次**（腳本只在「輸入雜湊相同、輸出齊全」時跳過，見 `scripts/prepare-paokao.mjs` 開頭）。
4. 限制：剖析只涵蓋前 5 分鐘，後面的階段（拓撲檢查、末端補接、輸出編碼）占多少未知；CI 實際每步耗時我看不到 job 日誌，所以「這是 45–60 分鐘的主因」只是高度可能，不是已證實。

## 為什麼慢

肺的接觸面（`lungs.mjs`）對大量取樣點各自做「到網格最近距離」，查詢內以空間格子找三角形，再對每個候選三角形跑 `closestOnTri`（每次建立多個小陣列做向量加減）。次數很大，而且 `closestOnTri` 每次呼叫都配置新陣列（`sub`、`add`、`mul`），垃圾回收與 `Math.hypot` 成本被放大。

## 可行方向（待總管評估，都不改模型形狀；都需先證明輸出位元不變）

| 代號 | 方向 | 預估效果 | 風險 |
| --- | --- | --- | --- |
| P1 | 在 CI 加 Actions 快取：以輸入雜湊（腳本已算好）為鍵，快取 `work/paokao.stamp`、`public/models/stream/paokao-*`、`public/models/paokao/`、`app/mj-paokao.json`、`app/biomechanics-v2/paokao-bindings.json` 等輸出；輸入沒變（多數 PR）就整步跳過 | 多數 PR 少掉整段時間（若它確實占大宗） | 低。只改 workflow，不改程式；但「不修改 workflow 以外的部署流程」要總管同意；快取鍵必須含所有輸入，錯了會用到舊輸出 |
| P2 | 演算法：把 `closestOnTri` 改成不配置陣列的純標量版本，距離平方比較、最後才開根號 | 預估 3–10 倍（常見於這類熱迴圈） | 中。結果必須與現行逐位元相同（浮點運算順序要保留），否則生成檔雜湊改變、下游檢查會動 |
| P3 | 演算法：肺接觸面每個取樣點的距離，先用包圍盒與已得最佳距離做更強的提早跳出，或把相鄰取樣點的結果當起始上界 | 視資料而定 | 中，需輸出相同的驗證 |
| P4 | 增量：每個 `paokao-structures/*.mjs` 模組各自快取（輸入雜湊→輸出幾何），只重算被改的模組 | 本地開發很有感；CI 配合 P1 的快取效果更好 | 中高，要改建置結構 |

## 建議

先做 P1（最低風險、效果最大且不碰解剖資料），再視情況做 P2，並以「生成檔完全相同」作驗收。需要總管決定是否可改 CI workflow（P1），以及是否交由效能與版面做 P2。

## 重現

```
node --prof --logfile=/tmp/claude-0/prof/v8.log --no-logfile-per-isolate scripts/prepare-paokao.mjs   # 約 5 分鐘後手動停止
node --prof-process /tmp/claude-0/prof/v8.log | head -60
```
