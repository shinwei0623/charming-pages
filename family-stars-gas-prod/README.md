# 星星小隊 GAS v1.1.2 滿版手機畫面

獨立 Google Apps Script + 擁有者私有試算表，沿用 v0.5.0 經實際 GAS 驗證的配對、雙手機同步、任務、兌換、撤銷與自訂欄位。原站、原家庭資料及合成 TEST 一律保留。新家庭預設兩個可編輯暱稱、零顆星星、通用任務與獎勵。不得拿正式家庭資料跑測試。

## 安裝
1. 由擁有者在私人 Drive 資料夾建立名為「星星小隊 GAS｜正式家庭資料」的新 Sheet，勿分享該試算表或資料夾。
2. 新建獨立 Apps Script 專案，以 Code.gs、Index.html、appsscript.json 安裝。指令碼屬性設定 SHEET_ID、OWNER_EMAIL；不得提交其值。手動執行 setupProduction()，只能初始化指定名稱的正式表，禁止把 TEST 環境轉正式。
3. 使用者明確同意後，部署網頁應用程式：以擁有者身分執行，入口「所有人」；未授權者只看到配對欄。來源 manifest 保持 MYSELF 安全預設，實際部署設定單獨核對。
4. 擁有者生成一個 256-bit 加密隨機配對碼（64 個十六進位字元）；僅將 SHA-256 雜湊存入 PAIR_HASH，PAIR_ENABLED=true。配對碼只私下交給家人。若公開入口無法取得擁有者的 Google 身分，請由擁有者在 Apps Script 專案設定管理 PAIR_HASH 與 PAIR_ENABLED；撤銷設 PAIR_ENABLED=false，旋轉重新生成雜湊及碼。不在 GitHub、網址、Sheet 或程式碼寫入配對碼。
5. 開啟手機 Chrome，貼上配對碼，設定孩子暱稱、新增任務、獎勵；80+ 內建圖案可選擇主圖、孩子頭像、任務、獎勵，網站名稱與鼓勵文字都可編輯；登出本裝置可清除瀏覽器的配對碼。只有擁有者能撤銷及輪替共享碼。新版有獨立的本機儲存鍵；勿混用 TEST 配對碼。

所有資料與 API 動作需配置為 PROD，且僅接受指定正式試算表。匿名無碼或錯碼不能觸及資料表。每個可寫 RPC 在鎖內重新授權核對版本，事件簿追加一筆，不覆蓋舊紀錄；受控重試避免重複。試算表保留稽核事件與序號。初始狀態零星星，沒有原版的餘額或測試資料。配對者為家庭共同管理角色，不適合公開給孩子或陌生人；遺失設備時輪替配對碼。外部入口可能受 Google Workspace 網域政策限制。

## 測試
- node --test family-stars-gas.test.cjs：23 項 VM 合成測試，包括獨立 PROD/TEST 資料來源、錯碼、鎖內、撤銷、冪等、跨日、長歷史及零星星起始。
- node --test browser-two-devices.test.cjs：2 個隔離 390px Chromium context 的合成 RPC 模擬，0→30→0→30、重載、外觀及任務圖案同步、配對撤銷。可指定 PLAYWRIGHT_MODULE、CHROMIUM_PATH。
- 正式初始驗收僅讀零點資料、確認錯碼拒絕及正確配對；不在正式事件簿寫測試紀錄。實體夫妻手機、iPhone Safari 驗收仍由使用者完成。

不得上傳真實姓名、資料 ID、配對碼及其他機密。GitHub 僅程式碼。

## v1.1.1 手機單屏更新
只改 Index.html（不改 Code.gs、OAuth、配對、試算表、事件格式及登入 storage keys）。手機直式以 100dvh、安全區、固定底部導覽、20–23px 任務文字與大觸控按鈕為主；依實際可用高度自動分頁。圖案以分頁選取、家庭設定和自訂欄位多步驟呈現，不需滑動清單。桌面維持原有入口。小螢幕／軟鍵盤顯示時，表單仍保留必要的內部捲動作為無障礙備援。換頁不寫資料。測試使用 320×568、375×667、390×844、430×932 四尺寸：主畫面無水平或垂直溢出且完整任務可分頁訪問；雙隔離瀏覽器同步仍驗證。

## v1.1.2 手機真實 viewport 修正
根據使用者手機實際截圖，GAS 外層頁面未套用 HTML 內 viewport，桌面寬度縮放造成中央狹窄與下方大量空白。依 Google [HtmlOutput.addMetaTag 文件](https://developers.google.com/apps-script/reference/html/html-output#addmetatagname,-content)，在 doGet 透過 HtmlOutput.addMetaTag 注入 width=device-width、initial-scale=1、viewport-fit=cover，保留可縮放的無障礙預設。手機清單使用實際可用高度等分卡片，放大文字、圖示、星星卡及按鈕，移除多餘空白，以原連結更新。測試包含真實 mobile context、模擬 GAS 外層頁面 + 沙盒 iframe（內部 viewport 移除，驗證伺服器的 meta 有效）、未加入 meta 時重現 980px 類桌面 viewport，加入後使用 393px 全寬及 674px 可用高度。測試資料全為合成。除 doGet 的輸出 meta / 版本號外，伺服器資料、OAuth、配對與資料頁不變。
