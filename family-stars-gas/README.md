# 星星小隊 GAS v0.5.0｜私人 TEST

來源：原 v0.3 公開 UI blob 4733256845c1a5ed9d4956dcd0765f7586d3e8d8。保留 UI 與任務/兌換/撤銷/欄位編輯，替換成 Google Apps Script + 私有 Sheet。原 GitHub Pages v0.3、Supabase 與其資料完全不動。此目錄僅泛用程式及合成測試，不含家庭資料、帳號、ID、授權或金鑰。

- 兩個父母角色及孩子暱稱均不在原始碼固定真實身分。預設只允許初始化的 Google 擁有者，manifest MYSELF/USER_DEPLOYING；配對功能需擁有者在 TEST 啟用。其他身份 fail closed。需要經授權的合成資料公開入口才可驗證跨身份，不能直接將正式資料放在 TEST。
- 在新私人 TEST Google Sheet 透過 Extensions > Apps Script 建立綁定程式；若多帳號入口失效，可在確認帳號後建立獨立 Apps Script 專案，在專案設定內輸入指定私人 TEST 的 SHEET_ID 與擁有者 OWNER_EMAIL（兩者均不得進 GitHub）。新增 Code.gs、Index.html，設定 manifest；手動執行 setupTest，僅建立事件簿與合成資料。若需指令碼屬性樣板執行 initScriptPropertiesTemplate。不可使用既有家庭資料表。
- 每次寫入核對 owner 或已啟用且摘要驗證的 256-bit 配對碼、requestId、版本，鎖內原子追加一筆事件。重試同 ID 只回讀，不重複加點；不同版本拒絕並提供最新資料。資料只在 Drive；GitHub 只 source。新事件採每列單一 action delta，初始化與歷史 v0.4.x 快照相容；讀取重播、最近 200 筆前端顯示及歷史分頁，100,000 筆安全上限。需實際雙裝置、權限及容量驗證後另建正式資料表。
- 原 v0.3 資料遷移：先在原本已配對的瀏覽器由本人核對、匯出，另案驗證匯入流程；不得假設空的 GAS 資料等於舊雲端資料。

## 驗收
`node --test family-stars-gas.test.cjs` 合成 VM；另需實際 GAS 授權、私有部署、雙瀏覽器、手機。本版 21/21 VM ＋ 1/1 兩個隔離 Chromium 390px 模擬 GAS RPC 驗收，測試程式 browser-two-devices.test.cjs；安裝 playwright-core 及 Chromium 後執行（可透過 PLAYWRIGHT_MODULE、CHROMIUM_PATH 指定）。不是 Google 實機或兩支實體手機驗收。


配對功能只在 TEST 環境與擁有者明確啟用後有效。伺服器只存 SHA-256、逐 RPC 驗證；原始碼無實際配對碼。公開入口需另行批准；不將擁有者個人 Drive 或資料表分享給未授權者。
