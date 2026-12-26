"""Ги собира настаните и огласната табла на општина Filzmoos во opstina.json."""
import html, json, re, sys, time, urllib.request
from datetime import datetime, timezone
B = "https://www.filzmoos.salzburg.at"
M = {m: i + 1 for i, m in enumerate("Januar Februar März April Mai Juni Juli August September Oktober November Dezember".split())}
M["Jänner"] = 1

def get(p):
    r = urllib.request.Request(B + p, headers={"User-Agent": "ski-kameri (github.com/nikolabadev/ski-kameri)"})
    with urllib.request.urlopen(r, timeout=40) as f:
        return f.read().decode("utf-8", "replace")

def text(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s or ""))).strip()

def link(h):
    h = html.unescape(h)
    return B + h if h.startswith("/") else h if h.startswith(B) else ""

def iso(s):
    d = re.findall(r"(\d{1,2})\.\s*([A-Za-zäÄ]+)\s+(\d{4})", s)
    return [f"{y}-{M[m]:02}-{int(t):02}" for t, m, y in d if m in M]

def events(page):
    out = []
    for e in re.split(r'<div class="(?:odd|even) rasterListEntry">', page)[1:]:
        g = lambda c: (re.search(rf'class="{c}"[^>]*>(.*?)</(?:p|h2)>', e, re.S) or ["", ""])[1]
        t = re.search(r'rasterListInfoContainerTitel">\s*<a[^>]*href="([^"]+)"[^>]*>(.*?)</a>', e, re.S)
        when = text(g("rasterListDateContainerDateTime"))
        d = iso(when)
        if t and d and link(t[1]):
            out.append({"n": text(t[2])[:160], "u": link(t[1]), "od": "" if when.startswith("bis") else d[0], "do": d[-1],
                        "h": text(g("rasterListDateContainerTime")).replace(" Uhr", ""), "m": text(g("rasterListOrtContainerVeranstaltungsort"))[:120]})
    return out

def main():
    first = get("/system/web/veranstaltung.aspx?menuonr=219041921")
    ev = events(first)
    today = datetime.now().strftime("%d.%m.%Y")
    for p in (1, 2):
        time.sleep(20)  # Crawl-delay од robots.txt
        ev += events(get(f"/system/web/veranstaltung.aspx?detailonr=0&gnr_search=639&menuonr=219041921&page={p}&vdatum={today}"))
    seen, uniq = set(), []
    for e in ev:
        k = (e["n"], e["od"], e["do"], e["h"])
        if k not in seen:
            seen.add(k)
            uniq.append(e)
    if not uniq:
        sys.exit("Нема прочитани настани, стариот список останува.")
    uniq.sort(key=lambda e: (e["od"] or e["do"], e["h"]))
    time.sleep(20)
    home = get("/")
    am = [{"n": text(n)[:200], "u": link(u)} for u, n in re.findall(r'<a[^>]*href="(/(?:Kundmachung|Verordnung|Kommunal)[^"]*)"[^>]*>(.*?)</a>', home, re.S)]
    am = [a for k, a in enumerate(am) if a["n"] and a["u"] not in [z["u"] for z in am[:k]]][:6]
    with open("opstina.json", "w", encoding="utf-8") as f:
        json.dump({"t": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%MZ"), "nastani": uniq[:40], "tabla": am}, f, ensure_ascii=False, indent=1)
    print(len(uniq), "настани,", len(am), "огласи")

if __name__ == "__main__":
    main()
