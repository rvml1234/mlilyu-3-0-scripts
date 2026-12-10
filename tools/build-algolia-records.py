#!/usr/bin/env python3
"""Build the Algolia test index for the 3.0 top-bar search (2026-12-01, Ramir: "Let's start the Algolia test on the top search").

Reads the published Find Specs page (https://mlily-u-3-0.webflow.io/find-specs), which lists every SKU of every category from the CMS, and writes:
  algolia/records.json   one record per product and one per SKU (upload in the Algolia dashboard: Index > Add records > Upload file)
  algolia/settings.json  the index settings (searchable attributes, ranking, no typos on SKU / UPC)
Re-run it after the CMS changes and upload records.json again (replace the index's records); the objectIDs are stable, so nothing duplicates.

Product links come from the product pages themselves: each template's product index ([data-slug] on the Mattresses and Pillows pages) lists every page, and
each page's hidden SKU list says which SKUs it sells, so a SKU links to the page that carries it (Find Specs names a few products differently: "MUFC Classic
Pillow" is the page manchester-united-classic). A page whose SKUs Find Specs doesn't list (the two Essential pillows, the Value and Folding bases) is added from
the page. Bases have pages since 2026-12-02, and bedding and protectors share /bedding/ (same day); a product without a page opens Find Specs on its tab,
searched for the product (or the SKU).
Usage: python3 tools/build-algolia-records.py
"""
import html, json, os, re, sys, urllib.request

SITE = "https://mlily-u-3-0.webflow.io"
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "algolia")
TABS = {"mattress": ("Mattresses", "Mattress", "/products/mattresses/"), "pillow": ("Pillows", "Pillow", "/products/pillows/"),
        "base": ("Adjustable bases", "Base", "/products/bases/"), "bedding": ("Bedding", "Bedding", "/products/bedding/"), "protector": ("Protectors", "Protector", "/products/bedding/")}
# search thumbnails (2026-12-02, Ramir: "make smaller thumbnails"): 88 x 88 pictures in Webflow's assets, one per product, listed in tools/search-thumbs.json
# by product key. A record's image is its product's thumbnail; THUMB_KEY names the key where the page slug or the Find Specs name doesn't match it.
THUMBS = json.load(open(os.path.join(HERE, "search-thumbs.json")))
THUMB_KEY = {
    "powercool-adjustable-base": "powercool-base", "soft-washed-down-alternative-comforter-set": "soft-washed-comforter", "soft-washed-sheet-set": "soft-washed-sheets",
    "super-cooling-duvet-insert": "super-cooling-duvet", "full-encasement-protector": "fully-encased-protector",
    "polyester-knit-mattress-protector": "polyester-knit-protector", "rayon-bamboo-mattress-protector": "rayon-bamboo-protector",
    "super-cooling-mattress-protector": "super-cooling-protector",
}


def thumb_of(p):
    """the product's thumbnail: by its page slug (/pillows/soft-washed), else its Find Specs name (ms300-adjustable-base -> ms300), else the old picture"""
    page = p["url"].split("?")[0]
    keys = [page.rsplit("/", 1)[-1]] if not page.startswith("/find-specs") else []
    keys += [THUMB_KEY.get(p["slug"], ""), p["slug"], re.sub(r"-adjustable-base$", "", p["slug"])]
    for k in keys:
        if k in THUMBS:
            return THUMBS[k]
    return p["image"]


# Synonyms (2026-12-10): how retailers and shoppers say it vs how the Price Book says it. These are OUR words, not sourced facts, so keep them to plain
# equivalents (never a claim like "ice = cooling" that would pull in products by name). Uploaded in the dashboard: Synonyms > Import (JSON). One-way entries
# ("oneWaySynonym") let the input find the synonyms but not the reverse, so "foam" alone doesn't turn into "memory foam".
SYNONYMS = [
    {"objectID": "cool", "type": "synonym", "synonyms": ["cool", "cooler", "cooling", "coolest", "cold", "colder"]},
    {"objectID": "hot-sleeper", "type": "oneWaySynonym", "input": "hot sleeper", "synonyms": ["cooling"]},
    {"objectID": "hot-sleepers", "type": "oneWaySynonym", "input": "hot sleepers", "synonyms": ["cooling"]},
    {"objectID": "sleeps-hot", "type": "oneWaySynonym", "input": "sleeps hot", "synonyms": ["cooling"]},
    {"objectID": "sleep-hot", "type": "oneWaySynonym", "input": "sleep hot", "synonyms": ["cooling"]},
    {"objectID": "hot", "type": "oneWaySynonym", "input": "hot", "synonyms": ["cooling"]},
    {"objectID": "all-foam", "type": "oneWaySynonym", "input": "all foam", "synonyms": ["memory foam"]},
    {"objectID": "all-foam-dash", "type": "oneWaySynonym", "input": "all-foam", "synonyms": ["memory foam"]},
    {"objectID": "coil", "type": "synonym", "synonyms": ["hybrid", "coil", "coils", "spring", "springs", "innerspring"]},
    {"objectID": "firm", "type": "synonym", "synonyms": ["firm", "firmer", "firmest"]},
    {"objectID": "plush", "type": "synonym", "synonyms": ["plush", "plusher"]},
    {"objectID": "softer", "type": "oneWaySynonym", "input": "softer", "synonyms": ["plush", "plusher"]},
    {"objectID": "breathable", "type": "synonym", "synonyms": ["breathable", "breathability", "airflow", "ventilated"]},
    {"objectID": "shk", "type": "synonym", "synonyms": ["split head king", "shk"]},
    {"objectID": "sck", "type": "synonym", "synonyms": ["split cal king", "sck"]},
    {"objectID": "cal-king", "type": "synonym", "synonyms": ["cal king", "california king", "ck"]},
    {"objectID": "twin-xl", "type": "synonym", "synonyms": ["twin xl", "txl"]},
    {"objectID": "adjustable", "type": "synonym", "synonyms": ["adjustable base", "adjustable bed"]},
    {"objectID": "protector", "type": "oneWaySynonym", "input": "mattress cover", "synonyms": ["mattress protector"]},
    {"objectID": "contour", "type": "synonym", "synonyms": ["contour", "contoured", "ergonomic"]},
]

# the index's settings as the dashboard exported them on 2026-12-10 (Manage index > Export Configuration), the base of import-config.json
IMPORT_BASE = json.loads(r'''{"alternativesAsExact": ["ignorePlurals", "singleWordSynonym"], "attributeForDistinct": null, "attributesForFaceting": null, "attributesToHighlight": null, "attributesToRetrieve": null, "attributesToSnippet": null, "customRanking": ["asc(typeRank)"], "disableTypoToleranceOnAttributes": ["sku", "upc"], "exactOnSingleWordQuery": "attribute", "highlightPostTag": "</em>", "highlightPreTag": "<em>", "hitsPerPage": 20, "maxValuesPerFacet": 100, "minWordSizefor1Typo": 4, "minWordSizefor2Typos": 8, "numericAttributesToIndex": null, "optionalWords": null, "paginationLimitedTo": 1000, "queryType": "prefixLast", "ranking": ["typo", "geo", "words", "filters", "proximity", "attribute", "exact", "custom"], "removeWordsIfNoResults": "none", "searchableAttributes": ["unordered(name)", "unordered(alias)", "unordered(sku)", "unordered(upc)", "unordered(feel)", "unordered(size)", "unordered(color)", "unordered(category)", "unordered(kind)", "unordered(title)"], "separatorsToIndex": "", "unretrievableAttributes": null}''')

SIZE_ORDER = ["Twin", "Twin XL", "Full", "Queen", "King", "Cal King", "Split Head King", "Split King", "Split Cal King", "Standard", "Queen pillow", "King pillow"]


def get(url, method="GET"):
    req = urllib.request.Request(url, method=method, headers={"User-Agent": "mlilyu-3-0-scripts/build-algolia-records"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.status, (r.read().decode("utf-8") if method == "GET" else "")


def text(fragment):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", fragment))).strip()


def slugify(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower().replace("®", "").replace("™", "")).strip("-")


def cell(seg, col):
    """the value of data-col="col" in one row: the element itself when it is a <p>, else the first .specs-td__value inside the cell"""
    m = re.search(r'<(\w+)([^>]*)data-col="' + col + r'"([^>]*)>', seg)
    if not m:
        return ""
    attrs = m.group(2) + m.group(3)
    if "w-dyn-bind-empty" in attrs:
        return ""
    rest = seg[m.end():]
    if m.group(1) == "p":
        return text(rest[: rest.index("</p>")])
    # the cell's own value is the first .specs-td__value after it; an empty one (w-dyn-bind-empty) means no value, not "read on" (Sierra Topper has no UPC,
    # and skipping it read the MSRP cell instead, 2026-12-02)
    v = re.search(r'<p class="specs-td__value([^"]*)">(.*?)</p>', rest[:4000], re.S)
    return "" if not v or "w-dyn-bind-empty" in v.group(1) else text(v.group(2))


def main():
    status, page = get(SITE + "/find-specs")
    starts = [(m.start(), m.group(1)) for m in re.finditer(r'data-specs-panel="([a-z]+)"', page)]
    starts.append((len(page), None))
    products, skus = {}, []
    for (a, tab), (b, _) in zip(starts, starts[1:]):
        panel = page[a:b]
        label, one, base = TABS[tab]
        pieces = re.split(r'(?=<div[^>]*class="specs-item w-dyn-item")', panel)[1:]
        for seg in pieces:
            head = seg[: seg.index(">")]
            nm = re.search(r'class="specs-item__name(?: [^"]*)?">(.*?)</p>', seg, re.S)   # empty when a SKU has no spec sheet (class gains w-dyn-bind-empty)
            name = text(nm.group(1)) if nm else ""
            if not name:
                pm = re.search(r'class="specs-product__name">(.*?)</p>', seg, re.S)
                name = text(pm.group(1)) if pm else ""
            fm = re.search(r'class="specs-product__feel">(.*?)</p>', seg, re.S)
            feel = text(fm.group(1)) if fm else ""
            meta = re.search(r'<p class="specs-item__meta">(.*?)</p>', seg, re.S)   # not the SKU-count line, which carries data-specs-group-count
            img = re.search(r'<img src="([^"]+)"[^>]*class="specs-item__img"', seg)
            slug = (re.search(r'data-product="([^"]+)"', head) or [None, None])[1] or slugify(name)
            sku = cell(seg, "sku")
            if not sku or not name:
                continue
            msrp = cell(seg, "msrp").replace("$", "").replace(",", "")
            row = {"size": cell(seg, "size"), "sku": sku, "upc": cell(seg, "upc"), "msrp": float(msrp) if re.fullmatch(r"[\d.]+", msrp or "") else None,
                   "color": cell(seg, "color"), "title": cell(seg, "title")}
            key = tab + ":" + slug
            p = products.setdefault(key, {"tab": tab, "slug": slug, "name": name, "meta": text(meta.group(1)) if meta else "", "image": img.group(1) if img else "",
                                           "feels": [], "sizes": [], "skus": []})
            if feel and feel not in p["feels"]:
                p["feels"].append(feel)
            if row["size"] and row["size"] not in p["sizes"]:
                p["sizes"].append(row["size"])
            p["skus"].append(sku)
            skus.append(dict(row, tab=tab, key=key, feel=feel))

    # the product pages: every slug in each template's product index, then each page's own SKU list
    page_of, title_of, text_of = {}, {}, {}   # SKU -> page path; page path -> the page's own product name; page path -> tagline, description, highlights
    for tab, seed in (("mattress", "/products/mattresses/wellflex"), ("pillow", "/products/pillows/harmony-classic"), ("base", "/products/bases/ms300"), ("bedding", "/products/bedding/soft-washed-sheets")):   # protectors live under /bedding/ too
        base = TABS[tab][2]
        _, seed_html = get(SITE + seed)
        for slug in dict.fromkeys(re.findall(r'data-slug="([a-z0-9-]+)"', seed_html)):
            try:
                _, ph = get(SITE + base + slug)
            except Exception:
                continue
            rows = re.split(r'(?=<div data-product="' + slug + r'" role="listitem")', ph)[1:]
            title = re.search(r'class="product-hero__title[^"]*">(.*?)</', ph, re.S)
            name = text(title.group(1)) if title else slug
            title_of[base + slug] = name
            # the page's words for "need" searches (2026-12-10, Ramir: "Find a cooler memory foam mattress" found nothing): the rail's tagline, description and
            # highlight badges, which the CMS fills from the Price Book (subtitle, paragraph, badges). Product records only, so SKUs don't flood the results.
            tag = re.search(r'class="rail__tagline[^"]*">(.*?)</h2>', ph, re.S)
            desc = re.search(r'class="rail__description[^"]*">(.*?)</p>', ph, re.S)
            text_of[base + slug] = {"tagline": text(tag.group(1)) if tag else "", "description": text(desc.group(1)) if desc else "",
                                    "highlights": list(dict.fromkeys(text(c) for c in re.findall(r'class="icon-set__caption[^"]*">(.*?)</p>', ph, re.S) if text(c)))}
            img =re.search(r'<meta content="([^"]+)" property="og:image"', ph) or re.search(r'<meta property="og:image" content="([^"]+)"', ph)
            found = []
            for row in rows:
                f = lambda k: text((re.search(r'data-sku-field="' + k + r'"(?![^>]*w-dyn-bind-empty)[^>]*>(.*?)</p>', row, re.S) or [None, ""])[1])
                if f("sku"):
                    found.append({"sku": f("sku"), "size": f("size"), "feel": f("feel"), "upc": f("upc"), "msrp": f("msrp")})
            for r in found:
                page_of[r["sku"]] = base + slug
            known = [r for r in found if r["sku"] in {x["sku"] for x in skus}]
            if found and not known:   # a page Find Specs doesn't list: add it from the page
                key = tab + ":" + slug
                products[key] = {"tab": tab, "slug": slug, "name": name, "meta": "", "image": img.group(1) if img else "",
                                 "feels": list(dict.fromkeys(r["feel"] for r in found if r["feel"])), "sizes": list(dict.fromkeys(r["size"] for r in found if r["size"])),
                                 "skus": [r["sku"] for r in found], "url": base + slug}
                for r in found:
                    m = r["msrp"].replace("$", "").replace(",", "")
                    skus.append({"size": r["size"], "sku": r["sku"], "upc": r["upc"], "msrp": float(m) if re.fullmatch(r"[\d.]+", m or "") else None,
                                 "color": "", "title": "", "tab": tab, "key": key, "feel": r["feel"]})

    # where each product opens: the page that carries its SKUs, else Find Specs on its tab
    for p in products.values():
        pages = [page_of[x] for x in p["skus"] if x in page_of]
        p["url"] = p.get("url") or (pages[0] if pages else "/find-specs?type=" + p["tab"] + "&q=" + urllib.request.quote(p["name"]))
        t = title_of.get(p["url"], "")
        p["alias"] = t if t and t.lower() not in p["name"].lower() else ""   # "Manchester United Classic" for "MUFC Classic Pillow"

    records = []
    for p in products.values():
        label, one, _ = TABS[p["tab"]]
        sizes = sorted(p["sizes"], key=lambda s: SIZE_ORDER.index(s) if s in SIZE_ORDER else 99)
        records.append({"objectID": "product-" + p["tab"] + "-" + p["slug"], "type": "product", "typeRank": 0, "category": label, "kind": one,
                        "name": p["name"], "alias": p.get("alias", ""), "meta": p["meta"], "feels": p["feels"], "sizes": sizes, "skuCount": len(p["skus"]),
                        "url": p["url"], "image": thumb_of(p), **text_of.get(p["url"], {"tagline": "", "description": "", "highlights": []})})
    for r in skus:
        p = products[r["key"]]
        label, one, _ = TABS[r["tab"]]
        url = p["url"] if not p["url"].startswith("/find-specs") else "/find-specs?type=" + r["tab"] + "&q=" + r["sku"]
        records.append({"objectID": "sku-" + r["sku"], "type": "sku", "typeRank": 1, "category": label, "kind": one,
                        "name": p["name"], "alias": p.get("alias", ""), "feel": r["feel"], "size": r["size"], "color": r["color"], "sku": r["sku"], "upc": r["upc"],
                        "msrp": r["msrp"], "title": r["title"], "url": url, "image": thumb_of(p)})
    ids = [r["objectID"] for r in records]
    assert len(ids) == len(set(ids)), "duplicate objectIDs"

    # 2026-12-10 "need" searches: names and codes still rank first (attribute order), then the build line, tagline and badges, then the description; words
    # that match nothing are dropped instead of emptying the results (removeWordsIfNoResults), and English stop words ("for", "a") don't count.
    settings = {
        "searchableAttributes": ["unordered(name)", "unordered(alias)", "sku", "upc", "unordered(meta)", "unordered(tagline)", "unordered(highlights)",
                                 "unordered(feels)", "unordered(feel)", "unordered(sizes)", "unordered(size)", "unordered(color)", "unordered(category)", "unordered(kind)", "unordered(title)", "unordered(description)"],
        "attributesForFaceting": ["filterOnly(type)", "filterOnly(category)"],
        "customRanking": ["asc(typeRank)"],
        "disableTypoToleranceOnAttributes": ["sku", "upc"],
        "attributesToRetrieve": ["type", "category", "kind", "name", "alias", "meta", "tagline", "feel", "size", "color", "sku", "upc", "msrp", "skuCount", "url", "image"],
        "attributesToHighlight": ["name", "sku", "upc", "tagline"],   # shell.js shows the tagline when a search word matched it
        "ignorePlurals": True,
        "queryLanguages": ["en"],
        "removeStopWords": True,
        "removeWordsIfNoResults": "allOptional",
        "hitsPerPage": 8,
    }
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, "records.json"), "w") as f:
        json.dump(records, f, ensure_ascii=False, indent=1)
    with open(os.path.join(OUT, "settings.json"), "w") as f:
        json.dump(settings, f, ensure_ascii=False, indent=2)
    with open(os.path.join(OUT, "synonyms.json"), "w") as f:
        json.dump(SYNONYMS, f, ensure_ascii=False, indent=1)
    # one file for the dashboard's Manage index > Import Configuration. The first try ({settings, synonyms} only) gave "Importing Settings failed." with
    # nothing in the API log, so the dashboard checks the file itself: this one copies the shape of its own export (settings with every key it exports,
    # "rules": [], "synonyms"), the index's exported values as the base (IMPORT_BASE, 2026-12-10) and only our changes on top.
    imp = dict(IMPORT_BASE)
    imp.update({k: settings[k] for k in ("searchableAttributes", "attributesToHighlight", "removeWordsIfNoResults")})
    imp.update({"ignorePlurals": ["en"], "removeStopWords": ["en"], "queryLanguages": ["en"]})
    with open(os.path.join(OUT, "import-config.json"), "w") as f:
        json.dump({"settings": imp, "rules": [], "synonyms": SYNONYMS}, f, ensure_ascii=False, indent=1)
    # fallback if the dashboard refuses keys its export doesn't have (ignorePlurals, removeStopWords, queryLanguages): set those three by hand
    minimal = {k: v for k, v in imp.items() if k in IMPORT_BASE}
    with open(os.path.join(OUT, "import-config-min.json"), "w") as f:
        json.dump({"settings": minimal, "rules": [], "synonyms": SYNONYMS}, f, ensure_ascii=False, indent=1)
    # the top-bar search's thumbnails before typing and in Recent (2026-12-02): each product page's picture, by its path
    thumbs = {r["url"]: r["image"] for r in records if r["type"] == "product" and r.get("image") and not r["url"].startswith("/find-specs")}
    for section, keys in (("/products/bases/", ("ms100", "ms200", "ms300", "ms600", "powercool-base", "value-base", "folding-base")),):   # fallback for a base page the records missed
        thumbs.update({section + k: THUMBS[k] for k in keys if k in THUMBS and section + k not in thumbs})
    with open(os.path.join(HERE, "..", "shell", "search-thumbs.json"), "w") as f:
        json.dump(thumbs, f, ensure_ascii=False, separators=(",", ":"))
    by = {}
    for r in records:
        by.setdefault(r["type"] + " · " + r["category"], 0)
        by[r["type"] + " · " + r["category"]] += 1
    print(len(records), "records:", json.dumps(by, indent=1))
    print("product pages:", sum(1 for p in products.values() if not p["url"].startswith("/find-specs")), "of", len(products))


if __name__ == "__main__":
    main()
