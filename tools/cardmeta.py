"""把首頁卡片要用的文章資料（標題、一句話看懂、導言、幾分鐘讀完）直接寫進 index.html 的卡片（BlackLi Board，12/11 中13）。

為什麼：以前首頁打開後要把每篇文章整頁下載下來才拿得到摘要，慢慢地塞進畫面，下面的內容被往下推
（慢速 4G 量到頭條摘要 6 秒才出現、畫面跳動 0.32）。先寫進卡片，首頁一打開就有。
用法：python3 tools/cardmeta.py（tools/sitemap.py 跑完會自動呼叫，早報排程每天會跑）。
只寫首頁真的會用到的卡片：財經、國際、盤後、盤前各最新一張（寫全部會讓 index.html 胖 50KB，新聞頁也要下載它，反而變慢）。
其他卡片的這四個屬性會拿掉；讀不到的文章就不寫，首頁會照舊自己去抓。
"""
import html, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
INDEX = ROOT / "index.html"

def text(s):
    return html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", s))).strip()

def meta(path):
    s = path.read_text(encoding="utf-8", errors="ignore")
    def first(cls_or_tag):
        m = re.search(cls_or_tag, s, re.S)
        return m.group(1) if m else ""
    h1 = text(first(r"<h1[^>]*>(.*?)</h1>"))
    tl = first(r'<[a-z]+[^>]*class="[^"]*\btldr\b[^"]*"[^>]*>(.*?)</(?:p|div|section)>')
    tl = text(re.sub(r"<b[^>]*>.*?</b>", "", tl, count=1, flags=re.S))
    lede = text(first(r'<p[^>]*class="[^"]*\blede\b[^"]*"[^>]*>(.*?)</p>'))
    lede = re.sub(r"今天(深入)?拆解[^。]*(。|$)[\s\S]*$", "", lede).strip()
    rt = re.search(r"約\s*(\d+)\s*分鐘", text(first(r'<[a-z]+[^>]*class="[^"]*\bdate\b[^"]*"[^>]*>(.*?)</[a-z]+>')))
    return {"h1": h1, "tl": tl, "lede": lede, "rt": rt.group(1) if rt else ""}

def kind(href):
    m = re.search(r"reports/(?:(close|pre|world)-)?(\d{4}-\d{2}-\d{2})\.html$", href)
    return (m.group(1) or "brief", m.group(2)) if m else (None, "")

def main():
    s = INDEX.read_text(encoding="utf-8")
    newest = {}
    for href in re.findall(r'<a class="card"[^>]*href="(reports/[^"]+)"', s):
        k, d = kind(href)
        if k and d > newest.get(k, ("", ""))[0]:
            newest[k] = (d, href)
    keep = {h for _, h in newest.values()}
    n = 0
    def fix(m):
        nonlocal n
        tag, href = m.group(0), m.group(1)
        tag = re.sub(r'\s+data-(h1|tl|lede|rt)="[^"]*"', "", tag)
        p = ROOT / href
        if href not in keep or not p.exists():
            return tag
        d = meta(p)
        extra = "".join(f' data-{k}="{html.escape(v, quote=True)}"' for k, v in d.items() if v)
        n += 1
        return tag[:-1] + extra + ">"
    s2 = re.sub(r'<a class="card"[^>]*href="(reports/[^"]+)"[^>]*>', fix, s)
    if s2 != s:
        INDEX.write_text(s2, encoding="utf-8")
    print(f"首頁卡片資料：{n} 張")

if __name__ == "__main__":
    main()
