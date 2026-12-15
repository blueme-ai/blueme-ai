# blueme-ai 新增商品 SOP

## ⚠️ 不要使用子代理（Agent tool）（2026-08-08 確立）
新增/核對商品時的查證工作（WebSearch、WebFetch、curl、browser-act）一律**在主線對話直接執行**，**不要**用 Agent 工具開子代理去做。
**原因：** 子代理每次都是「從零開始」，要重新讀取上下文，比在主線直接查貴很多——2026-08-08 實測「開7個子代理平行查證140筆」比「主線直接查225筆」貴到直接打穿當月消費上限。這是真金白銀的花費，不是效能偏好問題。
**How to apply：** 不論是單筆新增商品、還是大批量核對，都用主線自己的 WebFetch/WebSearch/Bash(curl)/browser-act 工具直接查，不要呼叫 Agent 工具分派出去。

## 標準流程（每次都要照這個順序）
1. **辨識商品** — 從圖片或文字確認品牌、系列、型號
2. **檢查是否已有** — `grep 'id: "KEYWORD"' src/lib/data.ts`，有的話直接回報「已在收藏中」，**不要重複新增**
3. **新增** — 確認沒有才執行以下步驟（商品名、圖片、開箱文、commit）



當用戶要求新增商品到 `/Users/chengsiyang/Projects/blueme-ai/src/lib/data.ts` 時，遵守以下規則：

## 商品名稱（`name` 欄位）
- **日系玩具**（DX超合金、Metal Build、Gunpla、Arcadia、Yamato、SOC、METAL COMPOSITE、Banpresto、Taito 景品等）→ 維持**日文**商品名
- **非日系品牌**（threezero、Hot Toys、NECA 等）→ 用**中文**名稱為主（例：`threezero DLX 鋼鐵人 Mark VI`）
- 若無中日文名稱，才用英文

### ⚠️ Bandai 商品名稱/價格一律以日文官網為準（2026-08-08 確立）
- **`name`／`nameJa`：逐字對齊日文官網商品頁標題**（不是「大概像」而是精確比對）。可以省略最前面的品牌/產品線前綴（如「DX超合金」「超合金魂」「聖闘士聖衣神話」），但前綴之後的核心文字（角色名、機體代號、版本副標、括號用字）必須跟官網一致，全形/半形、拗音、人名拼寫都要對齊。
- **為什麼要對齊**：名稱跟官網不一致會導致（1）`manualUrl`（説明書連結）查不到對應頁面、（2）二手市場（駿河屋／ヤフオク）查價用 `nameJa` 當關鍵字，名稱不準命中率會變差。
- **`price`：一律採用日文官網頁面上顯示的含稅日圓價格，直接抄，不要自己換算匯率**。不可以用台幣/美金/港幣（NT$／USD／HK$）取代——只有在真的找不到任何日文官網頁面、該商品是純海外限定（真的沒有日本本地版）時，才允許保留當地幣別價格，並在 price 裡註明原因。
- **官網網域判斷**（依產品線）：Gunpla 用 `bandai-hobby.net` 或 `gundam-base.net`；魂系列（DX超合金／Metal Build／超合金魂／聖闘士聖衣神話／GFF METAL COMPOSITE 等）用 `tamashiiweb.com`；食玩/SMP 用 `bandai.co.jp/candy`；P-Bandai 限定找不到上述頁面時用 `p-bandai.jp`（日本）或 `p-bandai.com/tw`（台灣，不鎖區）；都找不到就退回 `bandaispirits.co.jp/products/search/detail.php` 總目錄查。
- 這條規則不限於新增商品時套用，**既有資料若日後發現不一致也要照此修正**。
- 範圍目前限定 Bandai 系列商品；非 Bandai 品牌（threezero、Good Smile 等）官網定價邏輯不同，暫不套用這條規則。

## `nameJa` 欄位
- 永遠填日文商品名稱

## `officialUrl`
- 優先順序：**中文版 → 日文版 → 英文版**
- 例：Good Smile 用 `goodsmile.com/zh-tw/...`，Bandai 用 `bandai-hobby.net`（日文）

## `description`
- 永遠用**繁體中文**撰寫，不需要雙語

## `reviews` 與 `youtube`（重要！）
- 新增商品後，**必須同時搜尋並填入**開箱文連結（`reviews`）和開箱影片（`youtube`）
- **各最多 2 篇**（reviews 最多 2，youtube 最多 2）
- 語系優先順序：**zh → ja → en**（優先找中文，找不到換日文，再找不到才用英文）
- 不需要每種語系都涵蓋——有中文就用中文，沒有就找日文，都沒有才用英文
- 找不到才留 `[]`
- **搜尋時用中文或日文商品名搜尋**（用英文名往往找不到）——以 `name` 或 `nameJa` 欄位的文字作為搜尋關鍵字
- **⚠️ 不能只靠 WebSearch 就說「找不到」（2026-11-20 使用者指出）**：WebSearch 回來的多半是新聞與商店頁，幾乎不會列出 YouTube 影片。2026-11-20 角楯カリン 一案，WebSearch 說找不到，但直接用 `nameJa` 在 YouTube 搜尋就有一堆開箱影片。**要用商品完整原名（`nameJa`，不要再加「開箱」「レビュー」等字）：**
  - **YouTube：直接抓搜尋結果頁**（不靠 WebSearch），例：`curl -s -A "Mozilla/5.0 ..." "https://www.youtube.com/results?search_query=<URL編碼的nameJa>"`，從 `var ytInitialData = {...};` 的 JSON 裡找 `videoRenderer`（videoId、標題、頻道、長度），挑標題含完整商品名、含「開封／レビュー／開箱／Unboxing／review」的；長度 0:30 以下的官方宣傳短片不算開箱。`curl https://www.youtube.com/oembed?url=...&format=json` 可驗證標題。
  - **開箱文：** 另外用 `"<nameJa>" レビュー` 與 `"<nameJa>" 開箱` 各搜一次（WebSearch 即可），找得到的個人部落格／評測站優先（例：fig-memo、aniwotablog 這類逐件評測）。
  - **固定來源（2026-11-26 使用者指定）：** 美少女公仔類先查 fig-memo：開箱文 https://fig-memo.com/ （站內搜尋 `https://fig-memo.com/?s=<URL編碼的關鍵字>`），影片 https://www.youtube.com/@figmemo （頻道內搜尋 `https://www.youtube.com/@figmemo/search?query=<URL編碼的關鍵字>`）。
  - **固定來源（2026-12-15 使用者指定）：** 公仔類（含景品、轉蛋、盒玩公仔）的開箱影片也查 べにそんスタジオ https://www.youtube.com/@benisonStudio （頻道內搜尋 `https://www.youtube.com/@benisonStudio/search?query=<URL編碼的關鍵字>`）。
  - **成年角色的備選來源（2026-11-26 使用者指定）：** https://fig-memo-r18.site/ 只在三個條件都符合時使用：(1) 是使用者已購買、正在新增的商品；(2) 角色經官方或原作設定確認已滿 18 歲；(3) 只查這一件商品，不瀏覽其他文章。年齡未標示、查不到、外觀像未成年、或設定是中小學生／高中生的角色一律不用這個來源。沒買的商品不用查。
  - 兩邊都試過才能回報「找不到」，並在回報裡寫出試了哪些關鍵字。

## 商品圖片（重要！）
- 新增商品後，**必須立即**從官方網站抓取商品主圖，**下載到本地**再透過 Vercel 提供
- 流程：curl 下載 → 存入 `public/images/[item-id].jpg` → git commit + push → Vercel 部署後自動從自己的 CDN 提供（**不外連任何第三方圖床**）
- `data.ts` 的 `imageUrl` 填相對路徑：`"/images/[item-id].jpg"`
- 使用 curl 下載：`curl -s -A "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" -o "public/images/[id].jpg" "[image-url]"`
- **下載後執行壓圖**：`node scripts/optimize-images.mjs public/images/[id].jpg`（超過 500KB 才會處理：長邊縮到 1600px 並重新壓縮，檔名與格式不變）
- **下載後務必確認**：`ls -la public/images/[id].jpg`，檔案 > 10KB 才算成功（太小代表是錯誤頁面，需換來源）
- **不可要求用戶自行上傳圖片**
- **⚠️ 嚴禁使用 Telegram 傳來的照片作為商品圖片**——用戶傳圖是為了「辨識商品」用，那是用戶自己拍的包裝盒照，絕對不能直接儲存為商品圖。**一定要去官網抓官方商品圖。**

## 圖片來源參考
| 品牌 | 官方圖片來源 |
|------|------------|
| Bandai Tamashii | tamashiiweb.com 商品頁 og:image |
| Bandai Gunpla | bandai-hobby.net 或 p-bandai.jp |
| Good Smile (Nendoroid/Scale) | goodsmile.com/zh-tw/product/... |
| threezero DLX | threezerohk.com/shop/... |
| Arcadia / Yamato | arcadiashop.jp |
| Mega House | megahouse.co.jp |

## ⚠️ Bandai Gunpla 圖片下載注意事項
- `bandai-hobby.net` 的商品圖多放在 CloudFront CDN（`d3bk8pkqsprcvh.cloudfront.net`），**直接下載會返回 403 Forbidden**（需要簽名 URL）
- `bandai-a.akamaihd.net` 上的舊圖可以直接下載（`/bc/img/model/xl/` 路徑）
- **CloudFront 圖無法下載時的備用方案**（按優先度）：
  1. `gundamsblog.net` 評測頁（`https://gundamsblog.net/ガンプラ/[商品名]`），取 `hakoe-N.jpg` 型態的圖，通常是 800px 寬的包裝盒正面圖
  2. `schizophonic9.com` 評測頁，取第一張商品圖
  3. Amazon 日本 CDN（注意：可能有版權問題，最後備用）

## 官網連結格式參考（`officialUrl`）

### Bandai Gunpla
- **優先使用 bandai-hobby.net**：`https://bandai-hobby.net/item/01_XXXX/`（不論是否為 P-Bandai 限定，只要有頁面就用這個）
- **bandai-hobby.net 找不到才改用 p-bandai.jp**：`https://p-bandai.jp/item/item-NNNNNNNNNN/`
- p-bandai.jp 有鎖區問題，非必要不用

### threezero DLX
- **正確格式**：`https://www.threezerohk.com/shop/[product-slug]-[id]`
- 範例：`https://www.threezerohk.com/shop/marvel-studios-the-infinity-saga-dlx-iron-man-mark-7-6753`
- `/product/` 舊格式已全部失效（403），**不要使用**
- 若找不到 `/shop/` URL，用 Google 搜尋 `site:threezerohk.com/shop [商品名]`

### Bandai Tamashii（DX超合金、Metal Build 等）
- `https://tamashiiweb.com/item/XXXX/`

### Good Smile（Nendoroid、Scale）
- 優先用繁中：`https://www.goodsmile.com/zh-tw/product/XXXX/`

### 中國品牌（無官網者）
- 優先使用 `https://www.hpoi.net/hobby/XXXXX`（手辦維基，中文，資料完整）
- 搜尋方式：`site:hpoi.net [品牌名] [商品名]`
- 不要用零售商頁面（HLJ、Sideshow 等）作為 officialUrl

### 其他品牌
- 優先找官方直營網站中文版 → 日文版 → 英文版

## 二手市場查價功能
新增的商品不需要額外設定——ItemModal 已內建「查詢二手價格」按鈕，按下後自動查詢 ヤフオク 和 駿河屋。
查詢關鍵字來自 `nameJa` 欄位（若無則用 `name`），所以 **`nameJa` 一定要填正確的日文名稱**，這會直接影響二手查價結果。
詳細技術文件見 `.claude/commands/secondhand-lookup.md`。

## 部署
- 新增完成後 `git add` + `git commit` + `git push`
- **Vercel 不一定會從 GitHub push 自動觸發**（視環境而定）——push 後如果 Vercel 沒有自動部署，執行：`npx vercel --prod --yes`
- **正式站部署完成後，接著執行 `scripts/sync-preview.sh`**：把 main 的新資料合併到 `redesign`（新版樣板）分支並重新部署預覽站 https://blueme-ai-redesign.vercel.app ，讓兩邊保持同步。若回報 merge conflict，手動解決後再跑一次。（新版樣板正式上線、`redesign` 分支合併刪除後，此步驟會自動略過）
- **部署完成後，用 Telegram 傳訊息給用戶，內容包含異動說明和網址 https://blueme-ai.vercel.app**

## ⚠️ 系列（`series`）正確性確認
辨識工具（Gemini Vision）偶爾會辨識錯誤，特別是以下容易混淆的情況：
- **機動戦士Gundam 系列**：GQuuuuuuX（ジークアクス）、復讐のレクイエム（Requiem for Vengeance）、GalactiXX 是三個不同系列，視覺上相似，務必確認
- **Vガンダム vs ガンダムUC**：バイアラン・カスタム 出現在 ガンダムUC（不是 Vガンダム）
- **P-Bandai 商品**：部分僅在 p-bandai.jp 販售，搜尋 bandai-hobby.net 可能找不到，但有時仍有頁面
- 確認方法：直接看包裝盒的 logo 或系列名文字，或以日文商品名到 bandai-hobby.net 搜尋確認

## 常用 ID 命名規則
- 品牌-系列-型號：`dx-chogokin-vf1j-hikaru`、`dlx-iron-man-mark85`、`mg-aile-strike-gundam`
- 全部小寫 + 連字號，不用底線

## 裝箱編號標籤（`BOX` 格式）
- 用戶把實體商品裝箱時，會告知要幫某個 item 加上箱號（例：「裝箱標籤 BOX0015」）
- 直接把 `"BOX0015"` 加進該 item 的 `tags` 陣列即可（順序不重要，放最後較易讀）
- **標籤格式**：`BOX` + 3～4 位數字，例如 `BOX001`、`BOX0015`（`src/lib/tags.ts` 的 `isBoxTag()` 使用 `BOX\d{3,4}` 辨識，白名單前綴需同步更新，見該檔案 `BOX_TAG_PREFIXES`）
- **不用改資料結構**——UI 會自動用橘色底+箱子圖示顯示，並保證卡片預覽不會被截掉
- 標籤本身就可點擊篩選（既有機制），點箱號標籤就能篩出同一箱的所有商品，不需要額外開發
- 加完記得照上面的部署流程 commit + push + 通知用戶

### ⚠️ 標箱號前務必眼見為憑
- **絕對不能用「這張圖片剛好在本機」「大概是同一批加的」之類的間接推論來猜箱號。** 2026-07-30 真實事故：11件商品只因為圖片檔案剛好都在本機、時間點接近，就被猜成 BOX0013，結果用戶傳來實際照片後一件都對不上，全部要重新拔標籤、改標到真正的箱子（BOX0014）。**沒看到那個箱子的實際照片，就不要猜箱號，先問用戶。**
- **紙箱外印的文字不能當作內容物證據。** 出貨用瓦楞紙箱常常重複利用裝別的東西——真實案例：一個印著「聖闘士聖衣神話「教皇シオン」スペシャルセット」的普通瓦楞紙箱，拆開後裝的其實是完全不相關的「城戸沙織」活動限定品。看到像是重複利用的出貨紙箱（沒有透明視窗、只有物流標籤），不要相信箱上印的商品名，要問用戶實際裝的是什麼。
- 標完一批之後自我檢查：每一件你剛標的商品，能不能指出是哪一張照片讓你確認它在這個箱子裡？答不出來就不該先標。

## 重複商品回報（裝箱用）
- 辨識到的商品若已存在於收藏中（見上方「檢查是否已有」），**一定要明確告知用戶**「已在收藏中」
- 這不只是避免重複新增——用戶會依此把實體重複品裝箱、貼編號標籤，所以回報是必要動作，不能略過
