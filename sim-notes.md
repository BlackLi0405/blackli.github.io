# 試寫筆記：2026-12-01 早報（第二次）

實際寫作時間：2026-11-30（台北時間下午），假裝是 2026-12-01（週二）05:30 截稿。這是模擬，沒有改 index.html、data/quiz.json 或其他檔案。

## 一、網路測試

| 網址 | 結果 |
|---|---|
| https://www.cna.com.tw/list/aopl.aspx | 讀得到。列出 11/30 國際新聞約 30 則，含時間與網址 |
| https://www.aljazeera.com/news/ | 讀得到。列出 11/29–11/30 共 19 則，含日期與網址 |

結論：網路可以用，WebFetch 能讀清單上的網站。注意：WebFetch 回傳的是小模型整理過的內容，不是原始 HTML；查核時都要求它「逐字引原句」，但仍可能有轉述誤差。

## 二、選題與打分

**財經**（三條線各一則）
- 拆解（市場與錢）：台股 11/30 漲 4.61%。範圍 2、規模 2、持續 1、確定 3 ＝ 8；單日漲逾 3%，符合「市場重大異常」，財經台灣優先。
- 快訊（政策與總經）：中國 11 月製造業 PMI 49.4%。範圍 2、規模 1、持續 2、確定 3 ＝ 8。
- 快訊（產業與企業）：據彭博報導，輝達 GB300 伺服器現身上海，技嘉回應。據報導類，只能當快訊；已附公司回應。

**國際**（三個不同地區）
- 拆解（非洲）：剛果伊波拉死亡破 6,000 人。範圍 2、規模 3、持續 3、確定 3 ＝ 11。
- 快訊（中東）：以色列同意國際穩定部隊首批進入加薩。符合長期衝突門檻 (a)：協議往前推進。範圍 2、規模 2、持續 3、確定 3 ＝ 10。
- 快訊（東亞）：金正恩將對中國進行國是訪問。範圍 2、規模 2、持續 2、確定 3 ＝ 9。
- 沒選的：西班牙大選（11/30 已拆解，48 小時內）、杜特蒂受審（11/30 已是快訊）、伊朗「兩天開放荷莫茲」提案（只有伊朗單方說法，阿拉格齊說談判沒有新進展）、阿拉斯加 7.5 級地震（海嘯警報已解除）。

## 三、字數（不含 HTML 標籤，不含資料來源與「※ 利益分析…」固定註記；含小標、表頭、數字卡標籤）

| | 拆解 | 快訊一 | 快訊二 | 拆解＋快訊 | 再加標題、導言、品牌列 |
|---|---|---|---|---|---|
| 財經 reports/2026-12-01.html | 1,600 | 172 | 169 | 1,941 | 2,023 |
| 國際 reports/world-2026-12-01.html | 1,600 | 185 | 162 | 1,947 | 2,032 |

- 拆解都在 1,600 字內。拆解加快訊不超過 2,000 字；如果把頁首標題、導言和「BlackLi Board · 財經早報」這類固定字也算進去，會超過約 20–30 字。規則沒寫清楚頁首算不算。
- 快訊比「約 150 字」多 10–35 字（含快訊標題與分類標籤）。
- 第一次寫完時拆解是 2,255 字與 2,174 字，刪了三輪才壓到上限。

## 四、來源讀取

- 讀到全文：28 個（引用在文中的來源全部用 WebFetch 打開過）。
  - 財經 14 個：中央社 4 篇（台股收盤、三大法人、彭金隆、外資今年賣超）＋中國 PMI 1 篇＋技嘉 1 篇、經濟日報 3 篇、自由時報 1 篇、Korea Herald 2 篇、CNBC 1 篇、Focus Taiwan 1 篇。
  - 國際 14 個：法國 24、半島電視台 2 篇、新華社 2 篇、中央社 3 篇、WHO 2 頁、聯合國新聞 1 篇、國際救援委員會、The National、以色列時報。
- 只讀到摘要：0 個。WebSearch 只拿來找網址（例如法國 24、新華社、WHO 11/27 新聞稿、IRC 新聞稿），每個網址都另外打開讀過。
- 讀過但最後沒引用：自由時報〈選後買盤快速回籠〉（頁面日期顯示「-0001/11/30」，日期無法確認，所以拿掉）、中央社日股、聯合國新聞 11/23（為了字數刪掉 Harneis 那一行）、Focus Taiwan 台股收盤稿。

## 五、讀不到或讀不好的網站（來源讀不到）

- Korea Herald 分類頁 koreaherald.com/list/business：404。首頁和文章頁都讀得到。
- WHO 疫情通報清單頁 who.int/emergencies/disease-outbreak-news：「篩選條件無效」，列不出清單。單篇通報讀得到，但最新只找到 10 月 8 日的 DON619，11 月的通報沒有找到。
- CNBC 亞洲市場頁 cnbc.com/asia-markets/：內容是動態載入，讀不到文章。
- 日經亞洲 markets 頁：讀得到，但沒有 11/30 亞股的報導。
- 搜尋引擎：用中英文搜「2026-11-30 台股大漲」都找不到當天的報導，只出現往年舊聞。跟 sources.md 寫的一樣，要先逛網站。

## 六、查核表

### 財經（reports/2026-12-01.html）

| 說法 | 出處網址 | 原文那一句 |
|---|---|---|
| 加權指數收 41,119.55 點，漲 1,811.47 點、4.61%，重回 4 萬點 | https://www.cna.com.tw/news/afe/202611300119.aspx | 終場加權指數上漲1811.47點，收41119.55點，漲幅4.61%，收復年線約39705點和月線約40671點，並重返4萬點之上 |
| 史上第 4 大收盤漲點；MSCI 調整生效，尾盤約 2,714.66 億元大量 | 同上 | 收盤MSCI（明晟）最新權重調整生效，台股尾盤衝出新台幣2714.66億元大量，指數大漲1811.47點，為史上第4大收盤漲點 |
| 11 月全月跌 4,092.28 點 | 同上 | 台股11月下跌4092.28點，連2月下跌 |
| 年線約 39,705 點 | 同上 | 收復年線約39705點 |
| 外資買超 342.86 億元 | https://www.cna.com.tw/news/afe/202611300138.aspx | 外資及陸資買超342.86億元（經濟日報寫 342.87 億元，差 0.01 億元，採中央社） |
| 外資終止連 10 個交易日賣超 | https://money.udn.com/money/story/5607/9910989 | 其中，外資單日回補342.87億元，終止連續10個交易日賣超 |
| 外資 11 月賣超 1 兆 873.48 億元 | 同上 | 其中外資及陸資賣超1兆873.48億元 |
| 外資今年到 11/27 累計賣超約 3.49 兆元 | https://www.cna.com.tw/news/afe/202611300146.aspx | 今年初至11月27日止，外資累計賣超金額達3兆4909億元 |
| KOSPI 漲 6.21% | https://www.koreaherald.com/article/10954253 | added 305.49 points, or 6.21 percent, to close at 5,221.17 |
| Kang Jin-hyuk：預期穩市基金啟動 | 同上 | The Kospi surged above the 5,000-point mark on expectations for the activation of the stock market stabilization fund |
| 10.76 兆韓元穩市基金開始注資 | https://www.koreaherald.com/article/10954181 | institutions that had already pledged 10.76 trillion won agreed on Sunday to begin paying their contributions on Monday |
| 匿名外資人士：可能被看成例外 | 同上 | They could make Korea look like an exception and raise questions about whether its market meets global standards. |
| 標普 500 一週漲 5.7% | https://www.cnbc.com/2026/11/29/stock-market-today-live-updates.html | The S&P 500 advanced 5.7% as well, marking its best one-week performance since April 2025. |
| 就業報告強勁可能讓聯準會 12/9 升息 | 同上 | likely gives the Federal Reserve the greenlight to raise rates on Dec. 9（就業報告原文寫「on Friday」，12 月 4 日是依日曆推算） |
| 黃詣庭引言 | https://money.udn.com/money/story/5607/9910318 | 「選後政治不確定性下降，大盤有機會回歸基本面」 |
| 年底作帳 | 同上 | 搭配年底投信及集團作帳行情 |
| 經濟日報把選舉、MSCI 列為原因 | https://money.udn.com/money/story/5607/9910733 | 在國內選舉結果明朗及MSCI季度調整將生效 |
| 永豐投顧：本週年線附近震盪 | 同上 | 本周在年線附近區間震盪 |
| 自由時報標題、沒提選舉 | https://ec.ltn.com.tw/article/breakingnews/5657938 | 台股收漲1811點史上第4大！台積電發威漲100元 指數收復月線（文中沒有「選」字） |
| 彭金隆：外資撤出跡象不明顯 | https://www.cna.com.tw/news/afe/202611300038.aspx | 這個跡象並不明顯 |
| 彭金隆：不預設方法 | 同上 | 未來不會預設要採用什麼方法 |
| 彭金隆：2008 年縮小漲跌幅、流動性緊縮 | 同上 | 流動性緊縮，因此要非常謹慎使用 |
| 12 月上旬黃仁勳國會聽證 | https://www.cna.com.tw/news/afe/202611300119.aspx | （魏永祥提到）黃仁勳12月赴美國國會受詢與聽證 |
| 中國 PMI 49.4%，升 0.1 個百分點，連 2 個月收縮 | https://www.cna.com.tw/news/acn/202611300024.aspx | 11月份製造業採購經理指數（PMI）為49.4%，比10月上升0.1個百分點，連續2個月處在景氣收縮區間 |
| 非製造業 49.7% | 同上 | 11月份的非製造業商務活動指數為49.7%，與10月持平 |
| 高技術製造業 50.9% | 同上 | 高技術製造業和裝備製造業PMI分別為50.9%和50.3% |
| 彭博依序號查出技嘉 | https://www.cna.com.tw/news/afe/202611300053.aspx | 將產品的序號輸入公開保固資料庫，發現該伺服器由台灣技嘉製造 |
| 劉文忠：2025 年底、馬來西亞客戶、出口許可 | 同上 | 這個樣本伺服器確實於2025年底出貨給一名馬來西亞客戶……且出貨前已依流程申請並取得出口許可 |
| 劉文忠引言 | 同上 | 這個機器為何會出現在上海，沒有人知道 |
| 技嘉發言人姓名 | https://focustaiwan.tw/business/202611300010 | Spokesperson Liu Wen-chung: "No one knows how the machine ended up in Shanghai." |

查核了 30 項，改了 5 項，刪了 0 項。
- 改：①韓國穩市基金寫成「擴大並開始注資」→ 原文是「已承諾的 10.76 兆韓元開始撥付，並同意擴大」；②「外資今年累計賣超約 3.5 兆元」→ 原文內文是「到 11 月 27 日 3 兆 4909 億元」，改成約 3.49 兆元並寫明截止日；③技嘉引言漏了「這個」，補回原文；④「美國時間 12 月 3 日黃仁勳參議院聽證」這次沒有重新讀到原文（是前一天早報的資料），改成中央社這次寫的「12 月上旬」；⑤「美方尚未公布調查結果」是推論，改成「目前沒有查到美方調查結果」。
- 另外：自由時報標題有驚嘆號，和「沒有驚嘆號」的規則衝突，改成全形空白（見第九節）。

### 國際（reports/world-2026-12-01.html）

| 說法 | 出處網址 | 原文那一句 |
|---|---|---|
| 確診 12,254 例、死亡 6,025 人、康復 3,387 人 | https://www.france24.com/en/africa/20261130-ebola-death-toll-tops-6-000-dr-congo-worst-outbreak | There have been 12,254 cases recorded to date, including 6,025 deaths and 3,387 recoveries |
| 2018–2020 年約 2,300 人死亡 | 同上 | The country's worst previous Ebola outbreak killed around 2,300 people between 2018 and 2020, from 3,500 recorded cases. |
| 譚德塞：最大的障礙之一 | 同上 | one of the greatest obstacles to the Ebola response in the DRC |
| 與伊斯蘭國有關的槍手殺害至少 44 名平民 | 同上 | attacks by gunmen linked to the Islamic State group left at least 44 civilians dead in Ituri |
| 兩款疫苗預定週一（11/30）開始試驗 | 同上 | Two experimental vaccines are due to start testing on Monday in the outbreak's epicentre in eastern DRC |
| 近一半確診者死亡；伊圖里與北基伍 | https://aljazeera.com/news/2026/11/29/ebola-deaths-surpass-6000-in-dr-congos-worst-outbreak | Nearly half of all confirmed infections have resulted in death |
| 路透衛星分析：實際死亡可能更高 | 同上 | The number of people killed could be substantially higher（後接路透的衛星影像分析） |
| 牛津疫苗 11/30 在剛果試驗；Gavi 150 萬劑 | 同上 | is due to enter clinical trials in the DR Congo on Monday／has already committed to buying 1.5 million doses of the latter vaccine |
| 無國界醫生 Anna Halford | 同上 | insecurity was making it difficult to deliver medical supplies and detect infections in some communities |
| 烏干達 11/27（週五）開始 mRNA 疫苗試驗；WHO 11/18 認定仍為緊急事件 | https://english.news.cn/20261130/5b295c521de54d8b9228ab82bf860c61/c.html | Uganda on Friday launched Africa's first Phase I clinical trial of an mRNA vaccine candidate against Bundibugyo Ebola virus. |
| 新華社沒用「衝突」一詞，只寫改善安全 | 同上 | It also stressed the urgent need to improve security conditions for Ebola response operations.（全文沒有 conflict、fighting、armed、violence、attack） |
| 中央社標題 | https://www.cna.com.tw/news/aopl/202611300159.aspx | 民主剛果伊波拉疫情破6000死　武裝衝突重創防疫 |
| 病例 3 個月增加一倍以上 | https://news.un.org/en/story/2026/11/1168827 | has more than doubled in three months |
| 每週 400 到 500 例 | 同上 | Between 400 and 500 new cases are still reported every week. |
| 三分之二確診死者死在治療中心外 | 同上 | two-thirds of confirmed deaths occur outside Ebola treatment centres |
| 肯亞 9 例、奈及利亞 1 例 | 同上 | Kenya has reported nine cases linked to an imported case, including two deaths.／Nigeria has reported one imported case. |
| 至少 94 起攻擊醫療事件 | https://www.who.int/news/item/27-11-2026-who-issues-updated-ebola-response-recommendations--calling-for-improved-security-and-accelerated-research | WHO has verified at least 94 attacks on health care in the DRC |
| WHO：不要不必要地限制航班；加快試驗 | 同上 | without unnecessarily interfering with flights and international traffic |
| 8/14 評估：全球低、鄰國高 | https://www.who.int/emergencies/disease-outbreak-news/item/2026-DON619 | the risks for the rest of the African region and at the global level was again assessed as low |
| IRC：2025 年 3 月經費終止、監測變弱（5/19） | https://www.rescue.org/press-release/funding-cuts-led-delayed-detection-deadly-ebola-outbreak-drc | However, much of this funding ended for NGOs in March 2025. |
| IRC 要求捐助者投資 | 同上 | the IRC is urging governments and donors to increase investment in frontline healthcare |
| 美國國務院初步 2,300 萬美元 | https://www.thenationalnews.com/news/2026/05/20/us-aid-cuts-blamed-for-ebola-outbreak-in-drc/ | mobilised an initial $23 million in bilateral foreign assistance |
| 以色列安全內閣 11/29 投票 | https://www.timesofisrael.com/israel-approves-initial-deployment-of-international-force-in-gaza-after-us-pressure/ | Israel's security cabinet voted on Sunday to allow the first Gaza deployment |
| 摩洛哥與烏干達數百名士兵、可能 1 月開始 | 同上 | Hundreds of troops from Morocco and Uganda will deploy along the Yellow line ceasefire demarcation（消息人士說可能 1 月開始） |
| 總理辦公室：解除哈瑪斯武裝 | 同上 | with one defined mission: disarming Hamas |
| 和平委員會由美國主導 | https://www.aljazeera.com/news/2026/11/30/israel-approves-pilot-entry-of-foreign-force-in-gaza-for-disarming-hamas | the Board of Peace, the US-led body overseeing the plan |
| 哈瑪斯重申遵守停火 | 同上 | reiterates its commitment to the ceasefire agreement |
| 中聯部宣布、習近平邀請、國是訪問 | https://www.cna.com.tw/news/acn/202611300021.aspx | 應中共總書記、中國國家主席習近平邀請，北韓領導人金正恩將以朝鮮勞動黨總書記、北韓國務委員長身分對中國進行國是訪問 |
| 宣布單位 | https://english.news.cn/20261130/c62a19856d804bbeb7b06d9e64661d51/c.html | A spokesperson for the International Department of the CPC Central Committee |
| 2018 年以來第 7 次 | https://www.cna.com.tw/news/acn/202611300152.aspx | 路透社今天報導，此次是金正恩自2018年以來第7次訪中 |
| 川普 11 月訪中想見金正恩未成 | 同上 | 美國總統川普11月中訪問中國出席亞太經濟合作會議（APEC）峰會期間，曾試圖安排與金正恩會面，但未能如願 |
| 川習 12 月 G20 | 同上 | 20國集團峰會（G20）12月將在美國邁阿密舉行，預料川普將與習近平進行今年第4次會面 |
| 南成旭 | 同上 | 南韓國家安保戰略研究院前長院南成旭……北韓可作為中國與川普打交道時的另一個籌碼 |

查核了 33 項，改了 5 項，刪了 0 項。
- 改：①數據報導日期寫「11 月 29 日」→ 法國 24 是 11/30 發布，改成「11 月 29 至 30 日」；②IRC 的說法原本寫成「美國資助的衛生計畫大多終止」→ 原文是「給 NGO 的經費大多在 2025 年 3 月終止」，照原文改，並補回「初步」2,300 萬美元；③以色列時報原本寫「預計 1 月部署」→ 原文是「消息人士說可能 1 月開始」；④哈瑪斯說法改成「重申遵守停火協議」，照原意翻；⑤南成旭的機構名照中央社改成「國家安保戰略研究院」。
- 刪（字數階段，不是查核階段）：聯合國應變協調員 Harneis 那一行觀點、「44 名平民遇害日期不明」那一條還不知道的事。

## 七、編輯審核（五件事）

| 項目 | 財經 | 國際 |
|---|---|---|
| 1. 只讀一句話和金色 box 看得懂嗎 | 過 | 退回 1 處：一句話原本寫「擴大的原因不只在病毒」，像網站自己的判斷，改成「世界衛生組織與聯合國點出兩個缺口」 |
| 2. 有沒有哪一方沒說話 | 過：外資沒有公開說明，已寫進立場 | 過：剛果政府、武裝團體沒有公開說法，已寫進立場 |
| 3. 觀點表有沒有「另一種解釋」 | 有：被動的指數調整買盤 | 有：IRC 的援助縮減說法 |
| 4. 用詞有沒有偏向 | 退回 1 處：觀點表的「自由時報」那一行其實是報導方式，不是觀點，和各方怎麼報重複，刪掉 | 退回 2 處：加薩快訊標題原本把「任務是解除哈瑪斯武裝」寫成事實，改成「以方稱」；拆解標題原本寫「戰亂和沒有疫苗讓疫情半年控制不住」，因果寫得太滿，改成「戰亂與缺疫苗拖慢防疫」 |
| 5. 每個來源有沒有標背後是誰 | 過 | 退回 1 處：The National 沒標，補上「阿布達比」 |

編輯退回：財經 1 處、國際 4 處。

自我檢查（第五節）另外改的：專有名詞第一次出現補解釋（MSCI、KOSPI、年線、作帳、疫苗聯盟 Gavi、WHO 移到第一次出現的地方）。

## 八、自我檢查（第五節）結果

| 項目 | 財經 | 國際 |
|---|---|---|
| 一句話是結論 | ✓ | ✓ |
| 30 秒版三行，第三行有大局 | ✓ | ✓ |
| 每個「所以」前面有事實或具名分析 | ✓ | ✓ |
| 立場每個當事方都有一句 | ✓（4 方） | ✓（5 方） |
| 各方怎麼報三家以上、都讀過 | ✓ 4 家（台灣 3 家立場不同＋韓國 1 家） | ✓ 4 家（法國、卡達、中國、台灣） |
| 連結都打開過、日期對 | ✓ | ✓ |
| 數字有單位、期間、基準 | ✓ | ✓ |
| 沒有禁用字、驚嘆號、【】 | ✓（只有固定免責聲明裡的「建議」） | ✓ |
| 字數在上限內 | ✓（見第三節的但書） | ✓ |

## 九、照規則寫時覺得衝突或做不到的地方

1. **字數上限和「列出各方」互相擠。** 規則要求事實、觀點（含另一種解釋）、立場（每方一句）、利益表、思考工具、各方怎麼報（約 150 字、3–4 家）、還不知道的事、這跟你有什麼關係、兩條未來發展（各有條件、把握、依據），全部塞進 1,600 字。第一次照規則寫完，兩篇都超過 2,100 字，最後只能把觀點刪到 3 行、利益表刪到 2–3 列、事實只剩一段。國際拆解的觀點表因此只剩世界衛生組織、無國界醫生兩方加另一種解釋。前兩天的早報（11/30 財經 1,777 字）其實也沒有守住。
2. **「各方怎麼報」引用標題要「照原意、不截掉」，但自我檢查又要求「沒有驚嘆號」。** 自由時報原標題是「台股收漲1811點史上第4大！…」，照引就違反驚嘆號規則。這次把「！」換成全形空白，意思沒有變，但嚴格說不算原文照引。建議規則寫明：引用的媒體標題不受驚嘆號限制，或者一律改成空白。
3. **「未來可能的發展」的把握要有具名依據，但財經又不能預測指數。** 「本週在年線附近震盪」是永豐投顧對指數的預測，規則允許引「指數層級」的機構預測，所以用了；但它不是總經機構，可信度有限。聯準會升息那一條，CNBC 只說「可能」，沒有機率，把握標「中」是我把 CNBC 的說法換算成等級，不完全算「具名機構的判斷」。原本的芝商所 FedWatch 機率來自 Investing.com，那個網站在 sources.md 列為「不能當依據」，所以不能用。
4. **「財經只用『要看什麼、什麼時候公布』句型」和「最多推一層」寫起來可以，但「這跟你有什麼關係」要寫給學生、退休族等所有人，在字數裡很難兼顧。**
5. **「快訊約 150 字」：** 一則快訊要有事件、關鍵數字、為什麼值得知道，加上據報導類要附公司回應，150 字很難放進去，最後都是 160–185 字（含標題）。
6. **「拆解選最重要的、財經台灣優先」和「單一公司財報＝範圍 1」**：台股大漲在四項打分裡只有 8 分，持續性只有 1 分（一天的波動），是靠「差 1 分以內台灣優先」和「市場重大異常可以寫」才選上。規則沒寫市場異常能不能當「拆解」，還是只能當快訊。
7. **「主事件 36 小時內」和「05:30 截稿」：** 這次是在 11/30 下午寫，假裝 12/01 早上發。美國 11/30 盤（台灣 12/01 清晨）的結果、牛津疫苗試驗是否真的在 11/30 開始，都還不知道，只能寫「預定」「尚未證實」。
8. **WebFetch 的限制：** 規則要求「原文那一句」，但 WebFetch 回傳的是整理過的內容，長句會被截在 125 字元內，部分英文原句只能引片段。中央社有時拒絕逐字摘錄全文（著作權），只給重點。查核表裡的原句，是工具在我要求「逐字引用」時給的。
9. **「來源背後是誰」只寫在各方怎麼報。** 觀點表和事實段引用的媒體（Korea Herald、CNBC、半島電視台）沒有每次都標背後是誰；如果每次都標，字數會再多 50–80 字。規則第四節要求「每個來源先查」，但沒說在文中每次都要標。
11. **排程指示說檔案內容不能出現人工智慧的英文縮寫，但寫作規則的 11 股長期力量裡，有一股的股名就是用這個縮寫開頭（「某某與科技」）。** 這次照排程指示，財經稿把股名寫成「人工智慧與科技」，也把「美國某某股」寫成「美國人工智慧股」；但寫作規則說它和排程指示衝突時以規則為準，正式上線時要決定用哪個寫法。
10. **WHO 11 月的疫情通報找不到。** 清單頁讀不到，只能用 WHO 11/27 新聞稿、聯合國新聞和媒體轉述的剛果官方數字；剛果衛生部的原始數據沒有找到（不在 sources.md 清單上），所以寫成「據剛果官方數據（法新社、路透、新華社報導）」。
