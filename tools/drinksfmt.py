"""飲料新品說明的寫法統一（BlackLi Board，12/11 中15）。

數字、英文和中文之間空一格（「11/11 上市」「大杯 65 元」），範圍用「～」，日期寫 M/D，跟全站一致。
只動「說明」「優惠」兩欄；品牌、品名照官方寫法不動。
用法：python3 tools/drinksfmt.py（tools/sitemap.py 會自動呼叫，早報排程每天會跑）。
"""
import csv, pathlib, re

P = pathlib.Path(__file__).resolve().parent.parent / "data" / "drinks-new.csv"
C = r"[一-鿿]"

def fix(t):
    t = re.sub(r"(\d{4})-(\d{2})-(\d{2})", lambda m: f"{int(m[2])}/{int(m[3])}", t)
    t = re.sub(r"(\d)[–-](\d)", r"\1～\2", t)
    t = re.sub(rf"({C})([A-Za-z0-9])", r"\1 \2", t)
    return re.sub(rf"([A-Za-z0-9%])({C})", r"\1 \2", t)

def main():
    if not P.exists():
        return
    rows = list(csv.reader(P.open(encoding="utf-8-sig")))
    n = 0
    for r in rows[1:]:
        for i in (3, 6):
            if i < len(r) and fix(r[i]) != r[i]:
                r[i] = fix(r[i]); n += 1
    if n:
        with P.open("w", encoding="utf-8-sig", newline="") as f:
            csv.writer(f).writerows(rows)
    print(f"飲料說明寫法：改了 {n} 格")

if __name__ == "__main__":
    main()
