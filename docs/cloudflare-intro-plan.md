# Cloudflare 版本：介紹頁、/app/ 與上載方式的計畫（待使用者同意）

目標：`mj-anatomy.pages.dev` 的首頁 `/` 是靜態介紹頁（不載入任何 3D 資源），按鈕「下一步：登入」連到 `/app/`；3D 主頁面搬到 `/app/`。GitHub Pages 的網址、build、部署完全不變（`--base /MJ_anatomy/`）。這份計畫同意前不動手。

**修訂（使用者 2026-12-22）：** Cloudflare Pages 自己 build 一定超時（log 最後一行 build exceeded the time limit and was terminated，36 分鐘；`prepare-paokao` 一項就要約 100 分鐘）。所以**不再讓 Cloudflare 自己 build**，也不再用 `CF_PAGES=1` 區分；改為在 GitHub Actions 已有的 build（含 step cache）之後，另外產生 Cloudflare 版本輸出，再用 wrangler 直接上載。這項部署流程調整是使用者批准的例外，僅限本項。

## 1. 流程總覽

在現有 Deploy workflow（`.github/workflows/deploy-preview.yml`，不新增 workflow）的 `build` job，`upload-pages-artifact` 之後加幾個步驟（不改任何現有步驟，也不改 GitHub Pages 的 `deploy` job）：

1. **產生 Cloudflare 版輸出**（同一個 job，沿用已經檢查通過、已生成的資料，不重跑 `prepare-*`）：
   `npx vite build --base /app/ --outDir dist-cf/app --emptyOutDir`
   直接呼叫 vite，所以不會觸發 `prebuild`／`postbuild`；生成檔在前面 `npm run check` 與 `npm run build` 時已經準備好。第二次 vite build 約 4–5 分鐘。
2. **組版**：`node scripts/cloudflare-layout.mjs`：把介紹頁 `cloudflare/index.html` 複製成 `dist-cf/index.html`、放 `favicon.svg`、寫 `dist-cf/_redirects`（`/app /app/ 301`）。
3. **檢查**（不放寬任何規則）：`check-no-notes.mjs` 與 `check-deploy-content.mjs` 各加一個選用參數指定要掃的資料夾（預設仍是 `dist`，不給參數時行為與現在完全相同），對 `dist-cf` 再跑一次；另外量**檔案總數與最大檔案**（見第 4 節），只印數字。
4. **上載**（`wrangler pages deploy`）：只在 main 推送時做、沒有 secrets 時略過、失敗不影響 GitHub Pages（見第 3 節）。

輸出結構：
```
dist-cf/
  index.html        ← 介紹頁（單檔，樣式內嵌，沒有 JS、沒有模型）
  favicon.svg
  _redirects
  app/              ← 現在的 3D 主頁面（assets、models、draco…，base 為 /app/）
```
網站是 hash 路由，`/app/` 之下不需要 SPA 回退規則。

## 2. GitHub Pages 零影響的證明

- 不改任何現有 build 步驟與 `vite.config.ts`、`package.json` 的 build 指令；新增的步驟都在 `upload-pages-artifact` **之後**，且輸出到另一個資料夾 `dist-cf`，不碰 `dist`。
- 兩個檢查腳本只多一個「選用」資料夾參數，預設行為不變。
- 實測：同一個 commit 上各 build 一次 `npm run build -- --base /MJ_anatomy/`（main 與本 PR 分支），比對 `dist/` 的檔案清單與每個檔案的 sha256，要求完全相同；結果貼在 PR 說明。
- 新增 `scripts/test-cloudflare-layout.mjs`（在 `check.d/` 新增登記檔）：用小型假 `dist-cf` 驗證組版輸出結構、`_redirects` 內容，以及兩個檢查腳本不帶參數時掃描 `dist`。

## 3. workflow 的處理

- **只在 main 推送時上載：** 上載步驟加 `if: github.ref == 'refs/heads/main' && github.event_name == 'push'`；PR、預覽分支、`workflow_dispatch` 都不上載（PR 仍會產生並檢查 `dist-cf`，上載才略過）。
- **沒有 secrets 時略過、不失敗：** fork PR 與沒有設定 secrets 的情況，步驟內先判斷變數是否為空，空就印「略過」並結束成功。secrets 只以 `env:` 傳入步驟，不 echo、不 `set -x`、不寫進任何檔案。
- **Cloudflare 失敗不拖垮 GitHub Pages：** 上載步驟 `continue-on-error: true`，`deploy` job（GitHub Pages）照舊只看 build 結果。
- **log 只輸出通過／失敗與數量：** 不輸出任何課程或筆記內容；wrangler 的輸出只留最後的成功／失敗行與部署網址，不顯示檔案名單。
- **版本固定：** `npx --yes wrangler@4.171.1 pages deploy dist-cf --project-name=mj-anatomy --branch=main`（發佈日 2026-12-07，已超過兩週；之後要升級另開 PR）。
- 因為 wrangler 要從 npm 下載，build job 本來就有 npm 網路；不需要把 wrangler 加進 `package.json`。

## 4. Cloudflare 免費版限制

單檔上限 25 MiB、每站 20,000 個檔案。目前我手邊只有舊的 `dist`（2026-12-09 的版本）：587 個檔案、最大檔案約 6.7 MB（`models/nervous.glb`），遠低於上限。新 build 的實際數字要等 CI 跑出來：上載前的檢查步驟會印**檔案總數、最大檔案大小、是否超限**（只印數字）。**超過任一上限時：上載步驟失敗並寫明數字，不自行刪檔，由使用者決定處理方式**（例如拆資料或改放別處）。實際數字會在 PR 說明補上。

## 5. 使用者要做的事（agent 不碰 Cloudflare 設定與 token）

**A. 建立 GitHub Secrets**（repo → Settings → Secrets and variables → Actions）：
- `CLOUDFLARE_ACCOUNT_ID`：Cloudflare 帳號 ID。
- `CLOUDFLARE_API_TOKEN`：Cloudflare → My Profile → API Tokens → Create Token → Custom token。**最小權限：** Account → Cloudflare Pages → Edit，僅此一項；Account Resources 只選這個帳號；不要給 Zone 或其他權限。建議設到期日。

**B. 讓 Cloudflare 不再自己 build：** 目前 `mj-anatomy` 是接 GitHub 的專案；wrangler 直接上載需要的是 **Direct Upload 專案**，兩種專案類型之間不能切換（這點我沒有辦法在這裡驗證，請以 Cloudflare 文件與介面為準）。建議做法：
1. 在 Workers & Pages 先把現有專案的 Git 連線的自動部署關掉（Settings → Builds → 停用自動部署），或直接刪除接 GitHub 的舊專案（同名的 `mj-anatomy.pages.dev` 才能讓出來）；
2. 建立同名的 **Direct Upload** 專案 `mj-anatomy`（Create application → Pages → Upload assets，先隨便傳一個空頁面即可）；
3. 之後 main 推送時由 workflow 上載；專案名稱必須與 workflow 的 `--project-name=mj-anatomy` 一致。

**C. Access（Zero Trust → Access → Applications → Self-hosted）：** 網域 `mj-anatomy.pages.dev`，保護路徑 `/app/*`（含 `/app/models/*`），首頁 `/` 保持公開；驗證選 One-time PIN（Email 驗證碼），Policy 用 Include → Emails 列出可登入名單。預覽網址（`*.mj-anatomy.pages.dev`）也要涵蓋，否則預覽網址可繞過登入。Direct Upload 專案重建後，Access 應用要確認仍指向新專案。

## 6. 介紹頁

- 原始檔 `cloudflare/index.html`（repo 根目錄新資料夾，不在 `web/`、不在 `public/`，所以 GitHub Pages 的建置不會包含它）。
- 靜態、樣式內嵌、沒有外部字型或腳本；沿用現有淺色風格；手機、iPad、桌面用同一份 CSS。
- 文案用使用者 2026-12-22 指示的最終文案；免責那句為「本網站為免費、非商業的個人教育用途；模型為示意，內容請以教科書為準。」模型來源只放 Source & credits，介紹頁底部放一個連到 `/app/` 內 Source & credits 的連結（不放來源內文）。
- 按鈕「下一步：登入」→ `/app/`。

## 7. 本機重現步驟

```
npm run build -- --base /MJ_anatomy/               # 與 CI 相同（GitHub Pages 版）
npx vite build --base /app/ --outDir dist-cf/app --emptyOutDir
node scripts/cloudflare-layout.mjs
python3 -m http.server 8080 -d dist-cf
# 瀏覽 http://localhost:8080/        → 介紹頁
#      http://localhost:8080/app/    → 3D 主頁面
```
截圖：桌面、手機、iPad 三種尺寸的介紹頁，加上 `/app/` 載入畫面。

## 8. 審核與風險

- 這是改部署流程的 PR，使用者要看過才合併，**不開 auto-merge**（使用者 2026-12-22 批准本項為部署流程例外）；介紹頁文案與畫面一併交使用者看。
- 風險：①Direct Upload 與 Git 專案不能互換（第 5 節 B），做錯會需要重建專案與 Access；②新增步驟讓 build job 多約 5 分鐘；③token 外洩風險靠最小權限與 secrets 不進 log 控制；④上載失敗不影響 GitHub Pages。
- 先決條件：使用者完成第 5 節 A、B 之後，第一次 main 推送才會真的上載；在那之前 workflow 會印「略過」。
