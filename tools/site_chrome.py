"""把全站共用的上方選單列、頁尾、配色與小功能套用到每個頁面（BlackLi Board）。

用法：python3 tools/site_chrome.py
每頁會在 <!-- SITE-NAV:START/END --> 與 <!-- SITE-FOOT:START/END --> 之間放入最新版本；
沒有標記的頁面會自動加上。要改選單或頁尾，只要改這個檔案再重跑一次。
"""
import pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
BRAND = "BlackLi Board"
SITE = "https://blackliboard.com/"
LINKS = [  # (文字, 路徑, 判斷目前頁面用的 key, 選單裡的小字說明)；點左邊的網站名稱也會回首頁
    ("首頁", "./", "home", "拆解・試誇賣・留給自己幾分鐘"),
    ("新聞", "news.html", "news", "財經・國際・盤後・盤前・試誇賣"),
    ("專欄", "weekly.html", "weekly", "生活・科技・社會・身心・深度拆解・冷知識"),
    ("工具", "tools.html", "tools", "上班・休假・便條・飲料・出遊・理財"),
    ("關於", "about.html", "about", "網站初衷與拆解方法"),
]

def page_key(rel):
    if re.match(r"reports/(life|tech|society|deep)-|tools/deep", rel): return "weekly"
    if re.match(r"reports/mind-|tools/mind", rel): return "weekly"
    if re.match(r"reports/fun-|tools/fun", rel): return "weekly"
    if rel.startswith("reports/") or re.match(r"tools/(brief|close|pre)-", rel): return "news"
    return {"index.html": "home", "news.html": "news", "finance.html": "news", "world.html": "news",
            "weekly.html": "weekly", "deep.html": "weekly", "mind.html": "home", "facts.html": "weekly", "drinks.html": "tools",
            "tools.html": "tools", "calc.html": "tools", "trip.html": "tools", "travel.html": "tools",
            "about.html": "about", "method.html": "about", "app.html": "tools", "leave.html": "tools", "skills.html": "tools", "career.html": "tools", "guide.html": "tools", "saved.html": "mine", "memo.html": "tools", "pay.html": "tools", "offline.html": ""}.get(rel, "")

def link(pre, href):
    # 首頁一律連到資料夾網址（./ 或 ../），不連 index.html：12/18 起，避免首頁有 / 和 /index.html 兩個網址讓 Google 搞混
    if href == "./": return pre or "./"
    return pre + href

def logo(pre):
    return f'<img src="{pre}assets/logo.svg" alt="" width="36" height="36">BlackLi <b>Board</b>'

def nav(pre, key):
    def a(t, href, k, sub, drop):
        cur = ' aria-current="page"' if k == key else ""
        return f'<a href="{link(pre, href)}"{cur}>{t}' + (f'<small>{sub}</small>' if drop else '') + '</a>'
    links = "".join(a(*l, False) for l in LINKS)
    my_cur = ' aria-current="page"' if key == "mine" else ""
    drop = "".join(a(*l, True) for l in LINKS)
    return (f'<!-- SITE-NAV:START -->\n<div class="sb" role="navigation" aria-label="網站頁首"><div class="sb-in">'
            f'<a class="sb-logo" href="{link(pre, "./")}" aria-label="{BRAND} 首頁">{logo(pre)}</a>'
            f'<nav class="sb-links" aria-label="主選單">{links}</nav>'
            f'<a class="sb-my" href="{pre}saved.html"{my_cur} aria-label="我的黑板"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M7 20l2-4M17 20l-2-4M7 9h6M7 12h4"/></svg><span>我的黑板</span><i hidden></i></a>'
            f'<details class="sb-menu"><summary aria-label="開啟選單"><span class="bars"></span>選單</summary>'
            f'<nav class="sb-drop" aria-label="主選單">{drop}</nav></details>'
            f'</div></div>\n<!-- SITE-NAV:END -->')

def foot(pre, role='contentinfo'):
    # 頁面自己有 <footer>（文章、部分工具）時，全站頁尾改成導覽區，避免兩個頁尾地標
    role = role if role == 'contentinfo' else 'navigation" aria-label="網站頁尾'
    p = pre
    small = logo(pre).replace(' width="36" height="36"', ' width="30" height="30"')
    links = "".join(f'<a href="{link(p, href)}">{t}</a>' for t, href, *_ in LINKS) + f'<a href="{p}saved.html">我的黑板</a>'
    # 頁尾跟上方選單一致：一排連結；最下面一行左邊版權＋免責聲明，右邊外觀切換
    return (f'<!-- SITE-FOOT:START -->\n<div class="sf" role="{role}"><div class="sf-in sf-v2">'
            f'<div class="sf-brand">{small}</div>'
            f'<nav class="sf-nav" aria-label="頁尾選單">{links}</nav>'
            f'</div><div class="sf-bottom"><span>© 2026 {BRAND}・<a href="{p}about.html#disclaimer">免責聲明</a></span>'
            f'<p class="bb-theme" role="group" aria-label="外觀">外觀<button type="button" data-set-theme="dark">深色</button><button type="button" data-set-theme="light">淺色</button></p>'
            f'</div></div>\n<!-- SITE-FOOT:END -->')

def apply(path):
    rel = path.relative_to(ROOT).as_posix()
    pre = "../" if "/" in rel else ""
    s = path.read_text(encoding="utf-8")
    s = re.sub(r'<!-- SITE-HEAD:START -->.*?<!-- SITE-HEAD:END -->\n?', '', s, flags=re.S)
    # 分享到 LINE／FB 的預覽：每頁都有圖；頁面沒寫 og:title、og:description 就用 <title> 和 description
    def meta(name):
        m = re.search(r'<meta name="%s" content="([^"]*)"' % name, s); return m.group(1) if m else ''
    t = re.search(r'<title>([^<]*)</title>', s)
    og = (f'<meta property="og:site_name" content="{BRAND}">\n<meta property="og:type" content="{"article" if rel.startswith("reports/") else "website"}">\n'
          f'<meta property="og:image" content="{SITE}assets/og-1211.png">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n'
          f'<meta name="twitter:card" content="summary_large_image">\n')
    if 'property="og:title"' not in s and t: og += f'<meta property="og:title" content="{t.group(1)}">\n'
    if 'property="og:description"' not in s and meta('description'): og += f'<meta property="og:description" content="{meta("description")}">\n'
    head = (og + f'<link rel="icon" href="{pre}assets/logo.svg" type="image/svg+xml">\n'
            # 外觀由網站自己決定：預設黑板（深色），讀者可以在頁尾切成白天；不跟手機設定走
            f'<script>(function(){{var t="dark";try{{t=localStorage.getItem("bb-theme")||"dark"}}catch(e){{}}document.documentElement.dataset.theme=t}})();</script>\n'
            f'<meta name="theme-color" content="#1A2C23">\n'
            f'<link rel="manifest" href="{pre}manifest.webmanifest">\n'
            f'<link rel="apple-touch-icon" href="{pre}assets/icons/apple-touch-icon.png">\n'
            f'<meta name="mobile-web-app-capable" content="yes">\n'
            f'<meta name="apple-mobile-web-app-capable" content="yes">\n'
            f'<meta name="apple-mobile-web-app-title" content="BlackLi">\n'
            f'<meta name="apple-mobile-web-app-status-bar-style" content="default">\n'
            f'<link rel="stylesheet" href="{pre}assets/fonts.css">\n'
            f'<link rel="stylesheet" href="{pre}site.css">\n<script src="{pre}assets/site.js" defer></script>\n'
            # 計數器（12/7 起）：GoatCounter 只算每頁被看幾次，不用 cookie、認不出是誰；本機預覽不會算進去
            f'<script data-goatcounter="https://blackliboard.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>')
    if rel == "index.html":  # 12/18：告訴 Google 網站名稱，搜尋結果才會顯示 BlackLi Board
        head += ('\n<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebSite",'
                 f'"name":"{BRAND}","alternateName":["BlackLi","BlackLiBoard","Black Li Board","blackliboard.com"],"url":"{SITE}"}}</script>')
    s = s.replace("</head>", f"<!-- SITE-HEAD:START -->\n{head}\n<!-- SITE-HEAD:END -->\n</head>", 1)
    n, f = nav(pre, page_key(rel)), foot(pre, 'contentinfo' if not re.search(r'<footer[\s>]', s) else 'nav')
    if "<!-- SITE-NAV:START -->" in s:
        s = re.sub(r'<!-- SITE-NAV:START -->.*?<!-- SITE-NAV:END -->', lambda m: n, s, flags=re.S)
    else:
        s = re.sub(r"<body([^>]*)>\n?", lambda m: f"<body{m.group(1)}>\n" + n + "\n", s, count=1)
    if "<!-- SITE-FOOT:START -->" in s:
        s = re.sub(r'<!-- SITE-FOOT:START -->.*?<!-- SITE-FOOT:END -->', lambda m: f, s, flags=re.S)
    else:
        s = s.replace("</body>", f + "\n</body>", 1)
    path.write_text(s, encoding="utf-8")
    return rel

if __name__ == "__main__":
    pages = sorted(ROOT.glob("*.html")) + sorted((ROOT / "reports").glob("*.html")) + sorted((ROOT / "tools").glob("*.html"))
    for p in pages:
        if p.exists(): print("updated", apply(p))
