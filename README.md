# BlackLi Board

每天幾分鐘，把重要的事看明白。

網站：https://blackli0405.github.io/blackli.github.io/

讀者：忙碌的上班族，在通勤、下班或要做決定的空檔，用來看懂今天的新聞、算清楚上班和生活的事。

_最後更新：2026-12-10。增刪頁面、改排程時間、多用或少用外部服務，要順手改這份。_

---

## 網站地圖

```
首頁 index.html ─── 頭條拆解、試誇賣、留給自己幾分鐘、工具捷徑
│
├─ 新聞 news.html ───── 財經早報、國際早報、台股盤後、美股盤前，依日期整理
│
├─ 專欄 weekly.html ─── 生活、科技、社會、身心專欄
│   ├─ 深度拆解 deep.html ─ 每週一篇，把一件複雜的事完整拆開
│   └─ 冷知識 facts.html ── 每週六的冷知識
│
├─ 工具 tools.html ──── 生活上用得到的工具總覽
│   ├─ 上班算一算 pay.html ── 實領薪水、加班費、資遣費
│   ├─ 休假中心 leave.html ── 連假倒數、放假行事曆、特休與請假試算
│   ├─ 工作便條 memo.html ─── 隨手記，下班前整理成工作紀錄
│   ├─ 按主題查 guide.html ── 失業、報稅、租屋、結婚、長照等可以拿到什麼
│   ├─ 飲料新品 drinks.html ─ 連鎖手搖飲新品與優惠
│   ├─ 出遊情報 travel.html ─ 各縣市展覽、演出、節慶
│   │   └─ 幫我排行程 trip.html ─ 輸入條件自動排出門行程
│   ├─ 理財小工具 calc.html ─ 財務健檢、定期定額、殖利率、匯率
│   ├─ 專業技能 career.html ─ 六個行業要會什麼、有哪些證照
│   └─ 通用技能 skills.html ─ 每一行都用得到的五個技能
│
├─ 關於 about.html ──── 網站初衷、免責聲明
│   ├─ 我怎麼拆解資訊 method.html ─ 四層拆解、原則、來源原則
│   └─ 更正紀錄 corrections.html ── 全部更正集中一頁（自動產生）
│
└─ 不在選單裡
    ├─ 我的黑板 saved.html ──── 釘選的工具、追蹤的專欄、收藏的文章（右上角進入）
    ├─ 留給自己幾分鐘 mind.html ─ 回答一個問題、深呼吸、動一動（首頁進入）
    ├─ 裝到手機 app.html ────── 加到主畫面的教學（頁尾、工具頁進入）
    ├─ 沒有網路 offline.html ── 離線時自動顯示
    ├─ 找不到頁面 404.html ──── 網址打錯時顯示
    └─ 舊網址轉址 finance.html、world.html → 新聞頁
```

主選單 5 頁、底下 14 頁、選單外 5 頁、轉址 2 頁，共 26 頁。選單和頁尾寫在 `tools/site_chrome.py`，改完重跑一次就會套到每一頁。

## 網址規則

文章一律放 `reports/`，檔名是「種類-日期.html」，日期用台灣時間：

| 種類 | 檔名 | 例外說明 |
| --- | --- | --- |
| 財經早報 | `reports/YYYY-MM-DD.html` | 唯一沒有前綴的（最早就這樣命名，改了舊連結會壞） |
| 國際早報 | `reports/world-YYYY-MM-DD.html` | |
| 台股盤後 | `reports/close-YYYY-MM-DD.html` | |
| 美股盤前 | `reports/pre-YYYY-MM-DD.html` | |
| 生活／科技／社會 | `reports/life-`、`tech-`、`society-YYYY-MM-DD.html` | |
| 身心專欄 | `reports/mind-YYYY-MM-DD.html` | 跟 `mind.html`（留給自己幾分鐘）是不同的東西 |
| 深度拆解 | `reports/deep-YYYY-MM-DD.html` | 週三晚上寫，日期用週四 |
| 冷知識 | `reports/fun-YYYY-MM-DD.html` | 檔名是 fun，網站上叫冷知識 |

## 更新排程（台灣時間）

全部由雲端排程自動寫、自動上傳。

| 時間 | 內容 | 寫到哪裡 |
| --- | --- | --- |
| 每天 06:20 | 財經早報＋國際早報、試誇賣 3 題、選首頁頭條 | `reports/YYYY-MM-DD.html`、`world-`、`data/quiz.json`、`index.html` |
| 每天 07:30 | 檢查今天該發的有沒有發，缺了才寄信；每月 1 號寄上個月成績 | 不改網站 |
| 週一 05:50 | 生活週報 | `reports/life-`、`weekly.html` |
| 週二 05:50 | 科技週報 | `reports/tech-`、`weekly.html` |
| 週三 05:50 | 社會週報 | `reports/society-`、`weekly.html` |
| 週三 22:00 | 深度拆解（日期用週四） | `reports/deep-`、`deep.html` |
| 週五 05:50 | 身心專欄 | `reports/mind-`、`mind.html` |
| 週一～週五，約 16:10 上線 | 台股盤後（休市不發） | `reports/close-` |
| 週一～週五，約 19:45 上線 | 美股盤前（休市不發） | `reports/pre-` |
| 週六 10:17 | 冷知識 | `reports/fun-`、`data/facts.json` |

IG 限動圖卡 2026-12-05 起停做。

## 檔案結構

```
*.html            上面網站地圖裡的頁面
reports/          所有文章（檔名照上面的網址規則）
data/             quiz.json 試誇賣、facts.json 冷知識、guide.json 按主題查、alert.json 提醒、飲料資料
assets/           site.js（全站共用）、quiz.js（試誇賣）、drinks.js、logo.svg、og.png（分享預覽圖）、icons/（App 圖示）
site.css          全站樣式與配色
sw.js             離線功能；改了 site.css 或 assets/ 的檔案，要把 bb-vNN 加 1，手機才不會吃到舊的
manifest.webmanifest  加到主畫面時的名稱、圖示、顏色
sitemap.xml       給搜尋引擎的頁面清單，早報排程每天用 tools/sitemap.py 重新產生
tools/
  writing-rules.md   寫作規則（排程寫文章前先讀）
  sources.md         來源清單
  *-template.html    各類文章範本（brief、close、pre、deep、mind、fun）
  site_chrome.py     共用頁首、選單、頁尾、字型
  sitemap.py         產生 sitemap.xml，跑完順便呼叫 corrections.py
  corrections.py     把文章最後的「更正（M/D）：…」整理到 corrections.html
```

## 共用小功能（assets/site.js）

- 文章最後：同一種文章的前一篇／後一篇、相關文章；從分享連結直接進來的新讀者看到一行「第一次來？」
- 文章開頭：新聞超過 14 天、專欄超過 60 天，提醒「之後情況可能變了」並連到最新一篇
- 手機平板在 5 個主選單頁，畫面中間左右滑可以換頁；按鈕、卡片按下去冒一小圈粉筆灰
- 文章頁自動加上給搜尋引擎看的新聞格式標記（日期取自檔名）

## 字型

思源黑體 Noto Sans TC（2026-12-05 起，取代昭源黑體：首頁下載量從約 2.3 MB 降到約 0.1 MB）。設定在 `tools/site_chrome.py` 的字型連結和 `site.css` 的 `--head`、`--body`。

## 為什麼用純 HTML＋GitHub Pages

- 免費；沒有後台、沒有資料庫，沒有地方可以被駭進去改。
- 排程寫好的文章就是一個檔案，上傳就上線。
- 沒有大型程式庫，手機打開快。
- 沒選網站產生器（要整站搬家）、沒選 WordPress（要付主機費、要定期更新、容易被攻擊，也會收到讀者資料）。
- 什麼時候重新評估：首頁文章清單變慢（預估約 700 篇時），或真的要做註冊（可以另外接登入服務，不一定要換整站）。

## 外部依賴（出事怎麼辦）

| 服務 | 用來做什麼 | 出事會怎樣 | 怎麼辦 |
|---|---|---|---|
| GitHub Pages | 放網站 | 網站打不開 | 看 githubstatus.com，通常幾小時內恢復，不用動 |
| GitHub 帳號 BlackLi0405 | 上傳修改、排程發文 | 不能改網站、不能發文 | 用 Gmail 重設密碼；兩步驟驗證的備用碼要收好 |
| 雲端排程 | 每天寫文章 | 沒有新文章 | 07:30 檢查信會寫缺哪篇；手動再跑一次那個排程補發 |
| Gmail | 收檢查信、帳號重設 | 出事沒人知道 | 兩步驟驗證 |
| Google Fonts（思源黑體） | 網站字型 | 字變成手機預設字型，網站照常 | 不用處理；長期不行就改成自己放字型檔 |
| GoatCounter（gc.zgo.at） | 只算瀏覽總數 | 少了計數，網站照常 | 不用處理 |
| Google Search Console | 讓 Google 收錄 | 不影響網站 | 驗證檔 `google6a0b7776b1a1c004.html` 不能刪 |
| LINE、Facebook、Threads | 分享按鈕 | 那個平台分享不了 | 不用處理 |
| 新聞來源網站 | 排程查證原文 | 那篇查證不完整 | 照寫作規則寫明「原文打不開」 |

## 功能規格

放在 `docs/spec/`，一個功能一份：做什麼、輸入和輸出、例外（沒資料、斷網、怪輸入）、依據。新功能先寫規格再做。工具頁（上班算一算、理財試算等）先不寫。

## 寫作原則

詳細規則在 `tools/writing-rules.md`，最重要的幾條：

- 只寫有來源的內容，數字與日期都要在原始來源確認。
- 分清楚事實、觀點、立場、利益；未證實的消息標明「據報導」「尚未獲官方證實」。
- 政治與爭議議題平衡呈現各方說法，不加個人評價。
- 財經內容不預測漲跌、不給投資建議。
- 全站繁體中文（台灣用語），手機 390px 寬不能左右捲動。
