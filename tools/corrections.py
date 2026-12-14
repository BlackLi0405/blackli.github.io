"""把每篇文章最後的「更正（M/D）：…」整理到 corrections.html（BlackLi Board）。

用法：python3 tools/corrections.py（tools/sitemap.py 跑完會自動呼叫，所以每天早報排程都會更新）
只認 <p class="note">更正（M/D）：…</p> 這種寫法（tools/writing-rules.md 第六節）。
"""
import pathlib, re, html

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE = ROOT / "corrections.html"

def main():
    rows = []
    for p in (ROOT / "reports").glob("*.html"):
        s = p.read_text(encoding="utf-8", errors="ignore")
        m = re.search(r"(\d{4})-(\d{2})-\d{2}", p.name)
        if not m:
            continue
        year, amonth = int(m.group(1)), int(m.group(2))
        t = re.search(r"<title>([^<]*)</title>", s)
        title = re.sub(r"｜BlackLi Board$", "", t.group(1)) if t else p.name
        for fm, fd, body in re.findall(r'<p class="note">更正（(\d{1,2})/(\d{1,2})）：(.*?)</p>', s, flags=re.S):
            y = year + (1 if int(fm) < amonth else 0)  # 12 月的文章在 1 月更正，年份要進位
            # 文章裡的相對連結（例如 close-….html）在這一頁要加 reports/
            body = re.sub(r'href="(?!https?:|#|/)([^"]+)"', r'href="reports/\1"', body.strip())
            rows.append((f"{y}-{int(fm):02d}-{int(fd):02d}", p.name, title, body))
    rows.sort(key=lambda r: (r[0], r[1]), reverse=True)
    if rows:
        items = "\n".join(
            f'  <li><span class="t">{int(d[5:7])} 月 {int(d[8:])} 日更正</span>'
            f'<a class="a" href="reports/{f}">{html.escape(title)}</a><p>{body}</p></li>'
            for d, f, title, body in rows)
        block = f'<ul class="fx">\n{items}\n</ul>'
    else:
        block = '<p class="fx-none">目前沒有更正。</p>'
    s = PAGE.read_text(encoding="utf-8")
    s = re.sub(r"<!-- FIXES:START -->.*?<!-- FIXES:END -->",
               lambda _: f"<!-- FIXES:START -->\n{block}\n<!-- FIXES:END -->", s, flags=re.S)
    PAGE.write_text(s, encoding="utf-8")
    # 「跟著我一起看事情」和「關於」頁寫著「到現在一共 N 則」，跟著更新
    for mp in (ROOT / "method.html", ROOT / "about.html"):
        if not mp.exists():
            continue
        m = mp.read_text(encoding="utf-8")
        m2 = re.sub(r"<!-- FIXN -->\d+<!-- /FIXN -->", f"<!-- FIXN -->{len(rows)}<!-- /FIXN -->", m)
        if m2 != m:
            mp.write_text(m2, encoding="utf-8")
    print(f"corrections.html：{len(rows)} 則更正")

if __name__ == "__main__":
    main()
