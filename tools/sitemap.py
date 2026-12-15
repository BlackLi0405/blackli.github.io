"""產生 sitemap.xml，讓搜尋引擎找到每一頁（BlackLi Board）。

用法：python3 tools/sitemap.py
每個發文排程推送前都會跑一次；新增或刪除頁面後也可以手動跑。
跑完會順便更新首頁卡片的摘要（tools/cardmeta.py）、更正紀錄頁（tools/corrections.py），並統一飲料說明寫法（tools/drinksfmt.py）。
轉址頁、離線頁、noindex 的頁面不列。日期用檔案最後一次 git 提交的日期，沒提交過就用今天。
"""
import pathlib, re, subprocess, datetime, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://blackliboard.com/"

def lastmod(p):
    try:
        d = subprocess.run(["git", "log", "-1", "--format=%cs", "--", str(p)], cwd=ROOT,
                           capture_output=True, text=True).stdout.strip()
    except Exception:
        d = ""
    return d or datetime.date.today().isoformat()

def skip(s):
    return 'http-equiv="refresh"' in s or "noindex" in s or s.startswith("google-site-verification")

def add_canonical(p, s, loc):
    """每頁寫一行「正式網址」（12/15 起）：首頁有 / 和 /index.html 兩個網址，Google 把 / 判成重複網頁。
    寫在這裡、不寫在範本：每篇網址不同，範本複製出去會全部一樣。已經有就更新成正確的網址。"""
    tag = f'<link rel="canonical" href="{loc}">'
    if re.search(r'<link rel="canonical"[^>]*>', s):
        s2 = re.sub(r'<link rel="canonical"[^>]*>', tag, s, count=1)
    elif "<!-- SITE-HEAD:START -->" in s:
        s2 = s.replace("<!-- SITE-HEAD:START -->", tag + "\n<!-- SITE-HEAD:START -->", 1)
    elif "</head>" in s:
        s2 = s.replace("</head>", tag + "\n</head>", 1)
    else:
        return
    if s2 != s:
        p.write_text(s2, encoding="utf-8")

urls = []
for p in sorted(ROOT.glob("*.html")) + sorted((ROOT / "reports").glob("*.html"), reverse=True):
    s = p.read_text(encoding="utf-8", errors="ignore")
    if skip(s):
        continue
    rel = p.relative_to(ROOT).as_posix()
    loc = SITE if rel == "index.html" else SITE + rel
    add_canonical(p, s, loc)
    urls.append(f"  <url><loc>{loc}</loc><lastmod>{lastmod(p)}</lastmod></url>")

out = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "\n".join(urls) + "\n</urlset>\n"
(ROOT / "sitemap.xml").write_text(out, encoding="utf-8")
print(f"sitemap.xml：{len(urls)} 頁")

# 順便把首頁卡片要用的文章摘要寫進 index.html（出錯不影響 sitemap；首頁會自己去抓）
try:
    sys.path.insert(0, str(ROOT / "tools")); import cardmeta; cardmeta.main()
except Exception as e:
    print("首頁卡片資料沒更新：", e)

# 順便統一飲料新品說明的寫法（出錯不影響 sitemap）
try:
    sys.path.insert(0, str(ROOT / "tools")); import drinksfmt; drinksfmt.main()
except Exception as e:
    print("飲料說明沒整理：", e)

# 順便更新更正紀錄頁（出錯不影響 sitemap）
try:
    sys.path.insert(0, str(ROOT / "tools")); import corrections; corrections.main()
except Exception as e:
    print("更正紀錄沒更新：", e)
