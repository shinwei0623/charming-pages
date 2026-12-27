# 星星小隊 GAS v0.4.1｜私人 TEST

來源：原 v0.3 公開 UI blob 4733256845c1a5ed9d4956dcd0765f7586d3e8d8。保留 UI 與任務/兌換/撤銷/欄位編輯，替換成 Google Apps Script + 私有 Sheet。原 GitHub Pages v0.3、Supabase 與其資料完全不動。此目錄僅泛用程式及合成測試，不含家庭資料、帳號、ID、授權或金鑰。

- 兩個父母角色及孩子暱稱均不在原始碼固定真實身分。TEST 只允許初始化的 Google 擁有者，manifest MYSELF/USER_DEPLOYING。其他身份 fail closed。正式配對及跨網域登入另經授權，不能直接將 TEST 改公開。
- 在新私人 TEST Google Sheet 透過 Extensions > Apps Script 建立綁定程式；若多帳號入口失效，可在確認帳號後建立獨立 Apps Script 專案，在專案設定內輸入指定私人 TEST 的 SHEET_ID 與擁有者 OWNER_EMAIL（兩者均不得進 GitHub）。新增 Code.gs、Index.html，設定 manifest；手動執行 setupTest，僅建立事件簿與合成資料。若需指令碼屬性樣板執行 initScriptPropertiesTemplate。不可使用既有家庭資料表。
- 每次寫入核對 owner、requestId、版本，鎖內原子追加一筆事件快照。重試同 ID 只回讀，不重複加點；不同版本拒絕並提供最新資料。資料只在 Drive；GitHub 只 source。試算表上限 2000 次測試事件，40k JSON，達上限拒寫，不自動刪除。營運需正規化 append-only ledger/archival rotation、明確身分與跨裝置測試。
- 原 v0.3 資料遷移：先在原本已配對的瀏覽器由本人核對、匯出，另案驗證匯入流程；不得假設空的 GAS 資料等於舊雲端資料。

## 驗收
`node --test family-stars-gas.test.cjs` 合成 VM；另需實際 GAS 授權、私有部署、雙瀏覽器、手機。禁止以本機測試代替 Google 實機。

