"""每天 07:30 的發文檢查（BlackLi Board，2026-12-11 起每天都寄）。

用法：python3 tools/daily_check.py [YYYY-MM-DD，預設台灣今天]
印出信件：第一行是主旨，空一行後是內文。07:30 排程照印出來的內容寄信。
- 最上面：缺稿、今天寫的更正（站長最該先看的）、首頁頭條選哪篇和理由
- 接著：今天上線的文章（含前一晚的盤後、盤前），每篇的網址和版面檢查
版面檢查不開瀏覽器，用規則判斷手機上可能出問題的地方：
  標題超過 50 字、表格超過 4 欄、36 個以上連在一起的英數字（長網址、長數字會撐破手機寬度）、
  站內連結指到不存在的檔案、分享網址不是 blackliboard.com。
門檻來自 12/11 量的 120 篇：標題中位數 29 字、95% 在 46 字內；表格最多 4 欄。
"""
import datetime, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
REP = ROOT / "reports"
SITE = "https://blackliboard.com/"
TW = datetime.timezone(datetime.timedelta(hours=8))

day = datetime.date.fromisoformat(sys.argv[1]) if len(sys.argv) > 1 else datetime.datetime.now(TW).date()
prev = day - datetime.timedelta(days=1)
wd = day.isoweekday()  # 1=週一 … 7=週日

# 今天該有的文章：（檔名, 名稱, 缺的時候可能的原因）
want = [(f"{day}.html", "財經早報", ""), (f"world-{day}.html", "國際早報", "")]
col = {1: ("life", "生活週報"), 2: ("tech", "科技週報"), 3: ("society", "社會週報"), 4: ("deep", "深度拆解"), 5: ("mind", "身心專欄")}
if wd in col:
    want.append((f"{col[wd][0]}-{day}.html", col[wd][1], ""))
if 2 <= wd <= 6:
    want += [(f"close-{prev}.html", f"台股盤後（{prev.month}/{prev.day}）", "可能是休市"),
             (f"pre-{prev}.html", f"美股盤前（{prev.month}/{prev.day}）", "可能是休市")]

def text(s):
    return re.sub(r"\s+", " ", re.sub(r"<(script|style)\b.*?</\1>|<[^>]+>", " ", s, flags=re.S)).strip()

def check(p):
    s = p.read_text(encoding="utf-8", errors="ignore")
    probs = []
    h1 = re.search(r"<h1[^>]*>(.*?)</h1>", s, re.S)
    title = text(h1.group(1)) if h1 else ""
    if not title:
        t = re.search(r"<title>([^<]*)</title>", s)
        title = re.sub(r"｜.*$", "", t.group(1)) if t else p.name
    if len(title) > 50:
        probs.append(f"標題 {len(title)} 字（超過 50 字，手機上會到 4 行以上）")
    for i, tb in enumerate(re.findall(r"<table\b.*?</table>", s, re.S), 1):
        row = re.search(r"<tr\b.*?</tr>", tb, re.S)
        n = len(re.findall(r"<t[hd][\s>]", row.group(0))) if row else 0
        if n > 4:
            probs.append(f"第 {i} 個表格有 {n} 欄（超過 4 欄，手機上會擠）")
    body = text(re.sub(r"<head\b.*?</head>", "", s, flags=re.S))
    for m in re.findall(r"[A-Za-z0-9/._%:=?&#-]{36,}", body)[:3]:
        probs.append(f"一長串連在一起的字可能撐破手機寬度：{m[:40]}…")
    bad = []
    for href in re.findall(r'(?:href|src)="([^"#?]+)', s):
        if re.match(r"(https?:|mailto:|tel:|javascript:|data:|//)", href) or "${" in href:
            continue
        target = (ROOT / href.lstrip("/")) if href.startswith("/") else (p.parent / href)
        if not target.resolve().exists():
            bad.append(href)
    if bad:
        probs.append("站內連結找不到檔案：" + "、".join(sorted(set(bad))[:5]))
    og = re.search(r'property="og:url" content="([^"]+)"', s)
    if og and not og.group(1).startswith(SITE):
        probs.append(f"分享網址不是 blackliboard.com：{og.group(1)}")
    fixes = re.findall(r'<p class="note">更正（(\d{1,2})/(\d{1,2})）：(.*?)</p>', s, re.S)
    return title, probs, fixes

missing, rows, sunday_row = [], [], None
# 週日看週六的冷知識：12/5 起寫進 data/facts.json（最前面那週的 date＝週六），不再產生 reports/fun-*.html
if wd == 7:
    import json
    try:
        top = json.loads((ROOT / "data/facts.json").read_text(encoding="utf-8"))["weeks"][0]
    except Exception as e:
        top = {"date": f"讀不到（{e}）"}
    if top.get("date") != str(prev):
        missing.append(f"- 冷知識（週六）：data/facts.json 最新一週是 {top.get('date')}，應該是 {prev}")
    else:
        sunday_row = ("冷知識（週六）", top.get("title", ""), SITE + "facts.html", [])
for fn, name, why in want:
    p = REP / fn
    if not p.exists():
        missing.append(f"- {name}：reports/{fn}" + (f"（{why}）" if why else ""))
        continue
    title, probs, _ = check(p)
    rows.append((name, title, SITE + "reports/" + fn, probs))

if sunday_row:
    rows.append(sunday_row)

# 今天寫的更正：任何一篇文章裡，日期是今天的「更正（M/D）」
todays_fix = []
for p in sorted(REP.glob("*.html")):
    for fm, fd, body in check(p)[2] if "更正（" in p.read_text(encoding="utf-8", errors="ignore") else []:
        if int(fm) == day.month and int(fd) == day.day:
            todays_fix.append(f"- {p.name}：{text(body)[:80]}")

# 更正過的文章，內文還留著錯的寫法（12/23 起：更正時內文也要改）。原本寫「X」，已改為…，X 不該再出現在更正說明以外的地方
not_fixed = []
try:
    quiz_all = (ROOT / "data/quiz.json").read_text(encoding="utf-8")
    quiz_items = [b for b in re.findall(r"\{[^{}]*\}", quiz_all)]
except Exception:
    quiz_items = []
for p in sorted(REP.glob("*.html")):
    s = p.read_text(encoding="utf-8", errors="ignore")
    if "更正（" not in s:
        continue
    olds = [o for m in re.findall(r'<p class="note">更正（\d{1,2}/\d{1,2}）：(.*?)</p>', s, re.S)
            for o in re.findall(r"「([^」]+)」", text(m).split("已改為")[0])]
    rest = re.sub(r'<p class="note">更正（.*?</p>', "", s, flags=re.S)
    rest += "".join(q for q in quiz_items if p.name in q)
    not_fixed += [f"- {p.name}：還寫著「{o}」" for o in olds if o in rest]

n_prob = sum(1 for r in rows if r[3])
if missing:
    subject = f"BlackLi 今天缺稿：{len(missing)} 篇"
elif n_prob:
    subject = f"BlackLi 今天 {len(rows)} 篇上線，{n_prob} 篇版面要看"
else:
    subject = f"BlackLi 今天 {len(rows)} 篇上線，都沒問題"

out = [subject, ""]
if missing:
    out += ["【缺稿】"] + missing + [""]
if not_fixed:
    out += ["【更正過，但內文還沒改】"] + not_fixed + [""]
if todays_fix:
    out += ["【今天的更正】"] + todays_fix + [""]
# 首頁頭條的判斷（12/12 起：早報排程比「跟台灣讀者有多大關係」，三題答案寫進 data/top.json）
import json
top_lines = []
try:
    tp = json.loads((ROOT / "data" / "top.json").read_text(encoding="utf-8"))
except Exception:
    tp = None
if not tp or tp.get("date") != str(day):
    top_lines = ["- ⚠ 早報排程今天沒有寫頭條判斷（data/top.json），首頁照預設放財經"]
else:
    NAME = {"brief": "財經", "world": "國際"}
    top_lines = [f"- 選了：{NAME.get(tp.get('pick'), tp.get('pick'))}。{tp.get('reason', '')}"]
    for k in ("brief", "world"):
        a = tp.get("why", {}).get(k, [])
        if a:
            top_lines.append(f"  {NAME[k]}：" + "／".join(a))
out += ["【首頁頭條】"] + top_lines + [""]
out.append(f"【今天上線】{day.month}/{day.day}（週{'一二三四五六日'[wd - 1]}）")
for name, title, url, probs in rows:
    out.append(f"- {name}：{title}")
    out.append(f"  {url}")
    out += [f"  ⚠ {x}" for x in probs] or ["  版面檢查沒問題"]
print("\n".join(out))
