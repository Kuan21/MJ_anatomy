# Cloudflare 版本：介紹頁與 /app/ 的計畫（待使用者同意）

目標：`mj-anatomy.pages.dev` 的首頁 `/` 是靜態介紹頁（不載入任何 3D 資源），按鈕「下一步：登入」連到 `/app/`；3D 主頁面搬到 `/app/`。GitHub Pages 的網址、部署流程、`--base /MJ_anatomy/` 完全不變。這份計畫同意前不動手。

## 1. 怎麼區分 Cloudflare 與 GitHub Pages

Cloudflare Pages 的 build 環境會自動帶 `CF_PAGES=1`，所以不需要使用者在 Cloudflare 介面新增環境變數，build 指令也維持 `npm run build`。

- `vite.config.ts`：只在 `process.env.CF_PAGES === '1'` 且命令列沒有給 `--base` 時，把 `base` 設為 `/app/`。其他情況（含 GitHub Pages 的 `--base /MJ_anatomy/`、本機 `npm run dev`）完全沿用現在的行為。
- 新增 `scripts/cloudflare-layout.mjs`，掛在 `postbuild` 的最前面，只有 `CF_PAGES=1` 時才動作，否則直接結束：
  1. 把 `dist/` 現有內容整個移到 `dist/app/`。
  2. 把 `cloudflare/index.html`（介紹頁）複製成 `dist/index.html`，另放 `dist/favicon.svg`。
  3. 寫 `dist/_redirects`：`/app /app/ 301`。
- 之後原本的 `check-no-notes.mjs`、`check-deploy-content.mjs` 照跑，掃描範圍包含新的介紹頁（不放寬任何規則）。
- 使用者想手動測試時也可用 `MJ_TARGET=cloudflare` 取代 `CF_PAGES=1`（兩者擇一即可，邏輯相同）。

## 2. 輸出資料夾結構（Cloudflare）

```
dist/
  index.html        ← 介紹頁（單檔，樣式內嵌，只有一個 favicon，沒有 JS、沒有模型）
  favicon.svg
  _redirects
  app/
    index.html      ← 現在的 3D 主頁面
    assets/…        ← 打包後的 JS／CSS
    models/…        ← 模型與資料
    draco/…
```

網站是 hash 路由，所以 `/app/` 之下不需要 SPA 回退規則。輸出資料夾設定仍是 `dist`，不用改。

## 3. 介紹頁怎麼放

- 原始檔 `cloudflare/index.html`（repo 根目錄新資料夾，不在 `web/`、不在 `public/`，所以 GitHub Pages 的建置不會包含它）。
- 靜態、樣式內嵌、沒有外部字型或腳本；沿用現有淺色風格；手機、iPad、桌面用同一份 CSS（單欄置中，寬螢幕限制最大寬度）。
- 文案用使用者 2026-12-22 指示的最終文案，其中免責那句為「本網站為免費、非商業的個人教育用途；模型為示意，內容請以教科書為準。」（不提課堂或授課）。模型來源只放 Source & credits，介紹頁底部放一個連到 `/app/` 內 Source & credits 的連結（不放來源內文）。
- 按鈕「下一步：登入」→ `/app/`。

## 4. GitHub Pages 零影響的證明方式

1. 程式上：所有新行為都以 `CF_PAGES`／`MJ_TARGET` 為條件；CI 與 GitHub Pages 的 workflow 不設這個變數，也不需要改 workflow 檔案。
2. 實測：同一個 commit 上各 build 一次 `npm run build -- --base /MJ_anatomy/`——一次是 main（改動前）、一次是 PR 分支——比對 `dist/` 的檔案清單與每個檔案的 sha256，要求完全相同。結果貼在 PR 說明。
3. 測試：新增 `scripts/test-cloudflare-layout.mjs`（在 `check.d/` 新增檔案登記）：不設變數時 `vite.config` 解析出的 `base` 與現在一致、`cloudflare-layout.mjs` 不動檔案；設 `CF_PAGES=1` 時，用小型假 `dist/` 檢查輸出結構。

## 5. 本機重現步驟

```
CF_PAGES=1 npm run build          # 完整 build（含生成檔，時間同一般 build）
python3 -m http.server 8080 -d dist
# 瀏覽 http://localhost:8080/        → 介紹頁
#      http://localhost:8080/app/    → 3D 主頁面
```

截圖：桌面、手機、iPad 三種尺寸的介紹頁，加上 `/app/` 載入畫面。

## 6. Cloudflare 介面設定（使用者自己做，agent 不改）

PR 說明會附完整步驟，要點：

- Build 指令維持 `npm run build`、輸出資料夾 `dist`、`NODE_VERSION=24`；**不需要**新增環境變數（`CF_PAGES` 由 Cloudflare 自動提供）。
- Access（Zero Trust → Access → Applications → Self-hosted）：網域 `mj-anatomy.pages.dev`，路徑 `/app/*` 設為受保護（含 `/app/models/*`），首頁 `/` 保持公開；驗證方式選 One-time PIN（Email 驗證碼），Policy 用 Include → Emails 列出可登入名單。
- 預覽網址（`*.mj-anatomy.pages.dev`）也要用同一個 Access 應用涵蓋，否則預覽網址可繞過登入。

## 7. 其他

- 第 4 項（Pages 在 main 連續 build 失敗）上線前要先解決：等使用者交來錯誤 log；在那之前不改其他東西。
- 審核分類：介面屬第一類，但 build 輸出結構的改動要附本機重現步驟與三種尺寸截圖，交使用者看過再合併，不開 auto-merge。
