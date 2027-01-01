# 腋動脈、肱動脈改連續圓管：失敗的「新管＋現有權重」試作（2026-12-29）

> 寫給「肩關節蒙皮」工作階段，用來完成 `docs/shoulder-skinning-diagnosis.md` 的腋動脈、肱動脈全鏈驗證。
> 這份只記錄血管平順當時試做的配置與結果，沒有任何程式進入 main；試作從未推送、沒有開 PR。

## 1. 一句話結論

左右腋動脈與肱動脈改成沿各自網格環中心線掃出的連續 16 邊圓管後，`check:motion` 的肩姿勢（肩屈曲 180°、肩外展 180° 等）在分支接口出現多處新開口：分支末端頂點與新管頂點靜止時只差約 0.7 mm，屈曲 180° 時撐開 4–24 mm。原因在肩關節附近的蒙皮權重場有陡坎，不是管子的形狀問題。血管平順為了不登記例外、不放寬檢查，當時把腋動脈、肱動脈維持原網格，改派肩關節蒙皮另案。

## 2. 重建了哪些血管

| 編號 | 名稱 | 處理 |
| --- | --- | --- |
| FJ2216 | Left axillary artery | 改掃為連續圓管，截到左肱動脈起點 |
| FJ2219 | Left brachial artery | 改掃為連續圓管 |
| FJ2268 | Right axillary artery | 同左 |
| FJ2271 | Right brachial artery | 同左 |

四條原本是上肢連續圓管清單（`scripts/vessel-tubes/upper-artery-ids.json`）以外的血管；原網格各為 21 至 25 個首尾相接的環。同一個清單的其他上肢動脈（橈動脈、尺動脈等）已經是連續圓管，不在本試作內。

## 3. 掃掠參數

- **路徑：** 不用 `resweepTube`（它只涵蓋這兩條血管的一部分，會跟著手臂側面的短枝走）；改用網格自己的環中心線：`centrelineOf(geo)` 取得環，近端在前（手臂下垂時 y 較大者靠近肩膀），再 `smoothPoints(…, 3)`。
- **半徑：** `radiiFromMesh(路徑, 網格頂點, 0.2)`，也就是取各截面半徑的第 20 百分位（比原網格略細，避免壁面鼓出去），再 `medianFilter(…, 2)` 與 `smoothSeries(…, 4)`。當時也試過第 50、70 百分位（以環境變數切換），這份紀錄沒有留下各自的新開口數。
- **邊數：** `UPPER_TUBE_SIDES = 16`，每段 `per: 2`，走 `sweepChain`。
- **腋動脈與肱動脈相接：** 原腋動脈網格比肱動脈起點多延伸約 13 mm（兩者重疊）。腋動脈路徑截到離肱動脈起點最近的點，兩端中點相接（`MEET`），避免兩個表面疊在一起。
- **離骨：** `liftOffBone(路徑, 半徑, 骨骼)`，與其他上肢血管一致。
- **加粗補接口（第二輪）：** 分支末端落在主幹原網格壁面上，新管比原網格薄，於是把管壁往分支末端撐出去：凡是主幹壁 0.8 mm 內的分支頂點，該處半徑提高到剛好碰到它，上限為半徑的 1.3 倍（`REACH_MM = .8`、`REACH_MAX = 2`、`REACH_CAP = 1.3`），再平滑兩次。

完整的原始差異放在本文最後（附錄）。

## 4. 權重來源

- **第一輪：** 新管的頂點用現行權重場，與其他上肢連續圓管相同（`bindTissue`，`app/biomechanics-v2/soft-tissue.ts`）。
- **第二輪：** 改成「在中心線讀權重」：把 `bindTissue` 內已有的 `tubeCentres`（原本只給 `-END` 片段用）也套到這四條血管（`FJ2216`、`FJ2219`、`FJ2268`、`FJ2271`），讓同一截面的頂點取同一組權重。

第二輪只改了一個條件式：

```ts
const centres = triangles && part && (part.id?.endsWith('-END') || ['FJ2216','FJ2219','FJ2268','FJ2271'].includes(part.id)) ? tubeCentres(positions, triangles) : undefined;
```

## 5. `check:motion` 抱怨什麼

檢查腳本是 `scripts/test-vessel-motion.mjs`（配對判定：擺姿勢後兩者距離大於管徑一半，而且大於靜止距離加 1 mm，算「新開口」）。

- **第一輪（第 20 百分位半徑、現行權重場）：** 只剩 1 處新開口：左前旋肱動脈接左腋動脈，靜止 1.84 mm，肩屈曲 180° 為 3.9 mm。
- **為補那 1 處而加粗（第二輪前半）：** 反而讓多處在屈曲 180° 撐開 4–24 mm，靜止時只有 0.7 mm：後旋肱動脈、肩胛下動脈、胸肩峰動脈主幹等。
- **在中心線讀權重（第二輪後半）：** 一樣有 16 處。

## 6. 根本原因（血管平順的判讀）

分支末端頂點在原腋動脈網格的壁面上（與原網格頂點座標完全一致，所以原網格整條鏈通過）。新管的壁面離原壁面約 0.7 mm，剛好落在肩關節權重場陡坎的另一側；同一個位置的兩個頂點，一邊跟肩胛骨走、一邊跟肱骨走，屈曲 180° 就拉開 24 mm。

這不是調管子形狀能解決的：要嘛讓這兩條幹和它的分支共用同一組權重，要嘛改權重場本身。

## 7. 與診斷文件第 12 節的差異（請對照）

`docs/shoulder-skinning-diagnosis.md` 第 12 節的「權重轉移」試驗**沒有重現**這裡的失敗，對照如下，可能是分歧來源：

| 項目 | 本試作（失敗） | 診斷第 12 節（沒有重現） |
| --- | --- | --- |
| 血管 | 腋動脈與肱動脈**一起**改（左右共四條） | 只改左腋動脈 |
| 新管來源 | 環中心線（`centrelineOf`）加第 20 百分位半徑 | `resweepTube`，10 邊 |
| 腋與肱相接 | 腋動脈截斷，與肱動脈在中點相接 | 沒有接肱動脈（肱動脈仍是原網格） |
| 量測 | 接進串流與血管末端步驟，跑 `test-vessel-motion.mjs` 的完整配對 | 自己的量測腳本，分支頂點與新管頂點靜止距離 ≤1.5 mm 配對 |
| 結果 | 多處新開口，屈曲 180° 撐開 4–24 mm | 最大 2.7 mm，0 對張開 |

第 12.3 節第 5 點也寫明沒有測 `check:motion` 的新增開口數，所以兩者不矛盾：他們量的是同一位置權重差，這裡是完整流程的配對檢查。要完成「腋動脈、肱動脈全鏈驗證」，最直接的做法是把附錄的差異套到目前 main 再跑一次完整流程，看新開口落在哪幾對。

## 8. 重現方式

1. 取當時的基底：2026-12-29 的 main（`scripts/vessel-tubes/upper-artery-ids.json` 尚未加入前骨間動脈）。
2. 套用附錄的差異；`app/biomechanics-v2/soft-tissue.ts` 的一行只在第二輪用。
3. 依序跑（每步單獨前景等待）：

```bash
node scripts/prepare-model-stream.mjs
node scripts/prepare-vessel-ends.mjs
node scripts/prepare-skin-weights.mjs
node scripts/test-vessel-motion.mjs
```

4. 看 `test-vessel-motion.mjs` 的「new open」清單與 `docs/vessel-ends.md` 的接口表。

目前 main 的 `upper-single-tubes.mjs` 的 `DOME_EXTRA` 比當時多了前骨間動脈，套用時前後文略有不同，需手動對位。

## 9. 建議（血管平順的立場）

- 腋動脈、肱動脈維持原網格，不登記例外，也不放寬 `check:motion`。
- 如果肩關節蒙皮決定讓「幹與其分支共用同一組權重」，血管平順隨時可以再把這四條重建成連續圓管，並用同一個檢查驗收。

## 附錄：當時的原始差異（只含程式，不含生成檔）

```diff
diff --git a/scripts/vessel-tubes/upper-artery-ids.json b/scripts/vessel-tubes/upper-artery-ids.json
（清單本身不變；四條血管以 FROM_RINGS 的方式處理，不走清單的重掃路徑）
diff --git a/scripts/vessel-tubes/upper-single-tubes.mjs b/scripts/vessel-tubes/upper-single-tubes.mjs
@@ 設定區
+// The axillary and brachial arteries are plain tubes (21 to 25 end-to-end rings) the one-vessel re-sweep covers only partly: their tube follows the ring centre line of their own mesh.
+const FROM_RINGS = new Set(['FJ2216', 'FJ2219', 'FJ2268', 'FJ2271']);
+const TRIM_AT = {FJ2216: 'FJ2219', FJ2268: 'FJ2271'};
+const REACH_MM = .8, REACH_MAX = 2, REACH_CAP = 1.3;
+const NO_LIFT = new Set(process.env.UPPER_NO_LIFT ? process.env.UPPER_NO_LIFT.split(',') : []);
@@ buildUpperSingleTubes() 的主迴圈
-    const g = e.load(), geo = {...}, sw = resweepTube(geo.positions, geo.indices, {sides: 16});
+    const g = e.load(), geo = {...};
+    if (FROM_RINGS.has(id)) {
+      let rings; try { rings = centrelineOf(geo); } catch { continue; }
+      if (rings.length < 10) continue;
+      if (rings[0].c[1] < rings.at(-1).c[1]) rings = rings.slice().reverse();   // proximal end first
+      const rp = smoothPoints(rings.map(r => r.c), 3);
+      pending.set(id, {path: rp, rad: smoothSeries(medianFilter(radiiFromMesh(rp, geo.positions, .2), 2), 4), e});
+      continue;
+    }
+    const sw = resweepTube(geo.positions, geo.indices, {sides: 16});
@@ 相接段之後
+  // the axillary tube stops where its brachial tube starts
+  for (const [a, b] of Object.entries(TRIM_AT)) {
+    const A = pending.get(a), B = pending.get(b); if (!A || !B) continue;
+    const start = B.path[0]; let k = 0, best = Infinity; A.path.forEach((p, i) => { const d = dist(p, start); if (d < best) { best = d; k = i; } });
+    A.path = A.path.slice(0, k + 1); A.rad = A.rad.slice(0, k + 1);
+  }
+  for (const [a, b] of Object.entries(TRIM_AT)) {
+    const A = pending.get(a), B = pending.get(b); if (!A || !B) continue;
+    const pa = A.path.at(-1).slice(), pb = B.path[0].slice(), mid = [0, 1, 2].map(q => (pa[q] + pb[q]) / 2), r = Math.max(A.rad.at(-1), B.rad[0]);
+    A.path = [...A.path, mid]; A.rad = [...A.rad, r]; B.path = [mid.slice(), ...B.path]; B.rad = [r, ...B.rad];
+  }
+  // a branch ends on the wall of its trunk's source mesh: the radius is raised to reach branch end vertices within REACH_MM of the source wall
+  for (const id of FROM_RINGS) {
+    const T = pending.get(id); if (!T) continue;
+    const src = T.e.load().positions;
+    const grid = new TriGrid(.006); grid.add('src', Float32Array.from(src), Uint32Array.from(T.e.load().indices));
+    const need = T.rad.map(() => 0);
+    for (const o of w.entries) {
+      if (o.system !== 'arterial' || !/^(?:Left|Right) /.test(o.name) || o.name.split(' ')[0] !== T.e.name.split(' ')[0] || /subclavian|brachial artery$|axillary/.test(o.name)) continue;
+      const P = o.load().positions;
+      for (let q = 0; q < P.length; q += 3) {
+        const h = grid.nearest(P[q], P[q + 1], P[q + 2], REACH_MM / 1000); if (!h) continue;
+        let k = 0, bd = Infinity; T.path.forEach((c, i) => { const d = Math.hypot(c[0] - P[q], c[1] - P[q + 1], c[2] - P[q + 2]); if (d < bd) { bd = d; k = i; } });
+        if (bd > T.rad[k] + .0002 && bd < T.rad[k] * REACH_MAX) for (let j = Math.max(0, k - 1); j <= Math.min(need.length - 1, k + 1); j++) need[j] = Math.max(need[j], Math.min(bd - .0002, T.rad[k] * REACH_CAP));
+      }
+    }
+    const raised = T.rad.map((r, i) => Math.max(r, need[i]));
+    let sm = raised; for (let pass = 0; pass < 2; pass++) sm = sm.map((x, i) => (sm[Math.max(0, i - 1)] + 2 * x + sm[Math.min(sm.length - 1, i + 1)]) / 4);
+    T.rad = raised.map((r, i) => Math.max(r, sm[i]));
+  }
@@ 最後的掃掠
-    const path = liftOffBone(p0, rad, bones);
+    const path = NO_LIFT.has(id) ? p0 : liftOffBone(p0, rad, bones);
```

（上面是精簡版，為了可讀略去與本文無關的片段；完整原始差異在血管平順的容器內，要的話向總管索取。）
