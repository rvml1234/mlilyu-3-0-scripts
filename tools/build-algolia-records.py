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
        "base": ("Bases", "Base", "/products/bases/"), "bedding": ("Bedding", "Bedding", "/products/bedding/"), "protector": ("Protectors", "Protector", "/products/bedding/")}
# search thumbnails (2026-12-02, Ramir: "make smaller thumbnails"): 88 x 88 pictures in Webflow's assets, one per product, listed in tools/search-thumbs.json
# by product key. A record's image is its product's thumbnail; THUMB_KEY names the key where the page slug or the Find Specs name doesn't match it.
THUMBS = json.load(open(os.path.join(HERE, "search-thumbs.json")))
THUMB_KEY = {
    "powercool": "powercool-11-5", "powercool-adjustable-base": "powercool-base", "soft-washed-down-alternative-comforter-set": "soft-washed-comforter", "soft-washed-sheet-set": "soft-washed-sheets",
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
    # "massage bed": the products say "base", never "bed", and "bed" alone prefix-matches Bedding (Ramir 2026-12-10: "Yes, add it")
    {"objectID": "bed", "type": "oneWaySynonym", "input": "bed", "synonyms": ["base"]},
    {"objectID": "beds", "type": "oneWaySynonym", "input": "beds", "synonyms": ["bases"]},
]

# the index's live settings as the dashboard exported them on 2026-12-10 (Manage index > Export Configuration)
LIVE_SETTINGS = json.loads(r'''{"alternativesAsExact": ["ignorePlurals", "singleWordSynonym"], "attributeForDistinct": null, "attributesForFaceting": null, "attributesToHighlight": null, "attributesToRetrieve": null, "attributesToSnippet": null, "customRanking": ["asc(typeRank)"], "disableTypoToleranceOnAttributes": ["sku", "upc"], "exactOnSingleWordQuery": "attribute", "highlightPostTag": "</em>", "highlightPreTag": "<em>", "hitsPerPage": 20, "maxValuesPerFacet": 100, "minWordSizefor1Typo": 4, "minWordSizefor2Typos": 8, "numericAttributesToIndex": null, "optionalWords": null, "paginationLimitedTo": 1000, "queryType": "prefixLast", "ranking": ["typo", "geo", "words", "filters", "proximity", "attribute", "exact", "custom"], "removeWordsIfNoResults": "none", "searchableAttributes": ["unordered(name)", "unordered(alias)", "unordered(sku)", "unordered(upc)", "unordered(feel)", "unordered(size)", "unordered(color)", "unordered(category)", "unordered(kind)", "unordered(title)"], "separatorsToIndex": "", "unretrievableAttributes": null}''')

SIZE_ORDER = ["Twin", "Twin XL", "Full", "Queen", "King", "Cal King", "Split Head King", "Split King", "Split Cal King", "Standard", "Queen pillow", "King pillow"]


_PAGES = {}


def prefetch(urls):
    """the product pages, eight at a time; get() then reads them from here (one that fails is simply asked for again)"""
    from concurrent.futures import ThreadPoolExecutor
    def one(u):
        try:
            _PAGES[u] = get(u)
        except Exception:
            pass
    with ThreadPoolExecutor(8) as ex:
        list(ex.map(one, urls))


def get(url, method="GET"):
    if method == "GET" and url in _PAGES:
        return _PAGES[url]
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


# Page sections (2026-12-10, Ramir: "Are we not able to add actual text in pages? like back and stomach sleepers? maybe which mattress has the layers
# being typed in ... this site is the source of truth" / "Yes, build it"): one record per section part of each product page, read from the published page
# (so search says what the page says; nothing is written here): each feel's row in Compare the feels (feel, firmness, sleepers, layers, support, cover),
# each layer, each common question with its answer, At a glance, Features, What's inside and Inside the package. Each opens the page at that section.
# Left out: Pairs with and the Compare bases / protectors tables (they name other products), Photos, Sizes and Colors (SKU records cover sizes and colors),
# and the training and footer cards. A section Webflow hides (w-condition-invisible) or that has no items is skipped.
def sections_of(ph):
    out = []
    def part(anchor):   # the section's own markup, or "" when it's missing or hidden
        m = re.search(r'<section\b[^>]*(?:id|aria-labelledby)="' + anchor + r'"[^>]*>', ph)
        if not m or "w-condition-invisible" in m.group(0):
            return ""
        return ph[m.end(): ph.find("</section>", m.end())]
    def add(anchor, label, body, feel=""):
        body = re.sub(r"\s+", " ", body).strip(" ·")
        if body:
            out.append({"anchor": anchor, "label": label, "feel": feel, "text": body})
    # Compare the feels: the row labels, then one column per feel (its name, then a cell per label)
    sec = part("compare-feels")
    if sec:
        ttl = re.search(r'id="feels-title"[^>]*>(.*?)</h2>', sec, re.S)   # "Compare the feels", or "Compare the thicknesses" on the Essentials
        compare = text(ttl.group(1)) if ttl else "Compare the feels"
        labels = [text(x) for x in re.findall(r'class="feels__label">(.*?)</p>', sec, re.S)]
        for col in re.split(r'(?=<div role="listitem" class="feels__col)', sec)[1:]:
            head = re.search(r'class="feels__head[^"]*">(.*?)</p>', col, re.S)
            cells = [text(x.replace("\n", ", ")) for x in re.findall(r'<p class="feels__cell(?: [^"]*)?">(.*?)</p>', col, re.S)]
            if not head:
                continue
            feel = text(head.group(1))
            bits = [feel] + [c for c in cells[:1] if c] + [lab + ": " + val for lab, val in zip(labels[1:], cells[1:]) if val]
            add("compare-feels", compare, " · ".join(bits), feel)
    # Layers: one list per feel, in the order of the feel labels; a layer two feels share is one record
    sec = part("layers")
    if sec:
        feels = [text(x) for x in re.findall(r'class="layers__feel-label">(.*?)</p>', sec, re.S)]
        seen = {}
        for i, lst in enumerate(re.split(r'(?=<div role="list" class="layers__list)', sec)[1:]):
            for item in re.split(r'(?=<div[^>]*class="layers__item)', lst)[1:]:   # the items carry data-feel since 2026-12-28 (the Essentials)
                nm = re.search(r'class="layers__open[^"]*">(.*?)</button>', item, re.S) or re.search(r'class="layers__name[^"]*">(.*?)</h3>', item, re.S)
                ds = re.search(r'class="layers__desc[^"]*">(.*?)</p>', item, re.S)
                if not nm:
                    continue
                key = text(nm.group(1))
                own = re.search(r'data-feel="([^"]+)"', item[: item.index(">")])   # the feel (or thickness) this layer belongs to; older pages: by list order
                feel = html.unescape(own.group(1)) if own else (feels[i] if i < len(feels) else "")
                rec = seen.setdefault(key, {"desc": text(ds.group(1)) if ds else "", "feels": []})
                if feel and feel not in rec["feels"]:
                    rec["feels"].append(feel)
        for name, rec in seen.items():
            add("layers", "Layers", name + " · " + rec["desc"], " · ".join(rec["feels"]) if len(feels) > 1 else "")
    # Common questions (the list renders twice, for wide and narrow screens: each question once)
    sec = part("common-questions")
    asked = set()
    for q, a in re.findall(r'class="faq__q[^"]*">(.*?)</p>\s*<div class="faq__a[^"]*">(.*?)</div>', sec, re.S):
        q = text(q)
        if q and q not in asked:
            asked.add(q)
            add("common-questions", "Common questions", q + " " + text(a))
    # At a glance: label: value
    sec = part("at-a-glance")
    facts = []
    for cellm in re.findall(r'class="facts__cell[^"]*">(.*?)</div>(?=<div role="listitem"|</div>)', sec, re.S):
        lab = re.search(r'class="facts__label">(.*?)</p>', cellm, re.S)
        val = re.sub(r'<p class="facts__label">.*?</p>', "", cellm, flags=re.S)
        val = re.sub(r'<p class="[^"]*w-dyn-bind-empty[^"]*"></p>', "", val)
        if lab and text(val):
            facts.append(text(lab.group(1)) + ": " + text(val))
    add("at-a-glance", "At a glance", " · ".join(facts))
    # Features (bases, bedding)
    sec = part("features")
    add("features", "Features", " · ".join(text(x) for x in re.findall(r"<li>(.*?)</li>", sec, re.S)))
    # What's inside (pillows): each part with its description
    sec = part("inside-title")
    for nm, ds in re.findall(r'class="inside__name">(.*?)</h3>\s*<p class="inside__desc">(.*?)</p>', sec, re.S):
        add("inside-title", "What\u2019s inside", text(nm) + " · " + text(ds))
    # Inside the package (bedding): each size's contents
    sec = part("inside-the-package")
    pkg = [re.sub(r"^<strong>(.*?)</strong>", r"\1:", x.strip()) for x in re.findall(r"<p>(.*?)</p>", sec, re.S)]   # "<strong>Twin XL</strong> 1 Twin XL flat sheet, ..."
    add("inside-the-package", "Inside the package", " · ".join(text(x) for x in pkg))
    return out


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
    page_of, title_of, text_of, parts_of = {}, {}, {}, {}   # SKU -> page path; page path -> the page's own product name; page path -> tagline, description, highlights
    for tab, seed in (("mattress", "/products/mattresses/wellflex"), ("pillow", "/products/pillows/harmony-classic"), ("base", "/products/bases/ms300"), ("bedding", "/products/bedding/soft-washed-sheets")):   # protectors live under /bedding/ too
        base = TABS[tab][2]
        _, seed_html = get(SITE + seed)
        slugs = list(dict.fromkeys(re.findall(r'data-slug="([a-z0-9-]+)"', seed_html)))
        prefetch([SITE + base + x for x in slugs])
        for slug in slugs:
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
            parts_of[base + slug] = sections_of(ph)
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
        t = text_of.get(p["url"], {"tagline": "", "description": "", "highlights": []})
        # 2026-12-10: the dashboard wouldn't take new searchable attributes (imports failed, the picker refused "meta"), so a product's words go in fields the
        # index already searches: `title` = tagline | build line | badges | description (the tagline first: shell.js shows it when its part is highlighted),
        # `feel` / `size` = the product's feels and sizes. SKU records keep their own title, feel and size.
        title = " | ".join(x for x in [t["tagline"], p["meta"], " · ".join(t["highlights"]), t["description"]] if x)
        records.append({"objectID": "product-" + p["tab"] + "-" + p["slug"], "type": "product", "typeRank": 0, "category": label, "kind": one,
                        "name": p["name"], "alias": p.get("alias", ""), "meta": p["meta"], "feels": p["feels"], "sizes": sizes, "skuCount": len(p["skus"]),
                        "feel": " · ".join(p["feels"]), "size": " · ".join(sizes), "title": title,
                        "url": p["url"], "image": thumb_of(p), "tagline": t["tagline"]})
    # a layer only one feel has opens Layers on that feel (?feel=3-0-plusher; shell.js presses that feel's button), else the page at the section
    def url_of(page, sct):
        one_feel = sct["anchor"] == "layers" and sct["feel"] and " · " not in sct["feel"]
        return page + ("?feel=" + slugify(sct["feel"]) if one_feel else "") + "#" + sct["anchor"]
    # section records: the page's parts, under the product the page belongs to (once per page); shell.js shows a match in that product's row
    done = set()
    for p in products.values():
        if p["url"] in done or p["url"] not in parts_of:
            continue
        done.add(p["url"])
        label, one, _ = TABS[p["tab"]]
        for i, sct in enumerate(parts_of[p["url"]]):
            records.append({"objectID": "section-" + p["tab"] + "-" + p["slug"] + "-" + sct["anchor"] + "-" + str(i), "type": "section", "typeRank": 2,
                            "category": label, "kind": one, "name": p["name"], "alias": p.get("alias", ""), "feel": sct["feel"], "size": "",
                            "title": sct["text"], "section": sct["label"], "url": url_of(p["url"], sct), "image": thumb_of(p),
                            "product": "product-" + p["tab"] + "-" + p["slug"]})
    for r in skus:
        p = products[r["key"]]
        label, one, _ = TABS[r["tab"]]
        url = p["url"] if not p["url"].startswith("/find-specs") else "/find-specs?type=" + r["tab"] + "&q=" + r["sku"]
        records.append({"objectID": "sku-" + r["sku"], "type": "sku", "typeRank": 1, "category": label, "kind": one,
                        "name": p["name"], "alias": p.get("alias", ""), "feel": r["feel"], "size": r["size"], "color": r["color"], "sku": r["sku"], "upc": r["upc"],
                        "msrp": r["msrp"], "title": r["title"], "url": url, "image": thumb_of(p)})
    ids = [r["objectID"] for r in records]
    assert len(ids) == len(set(ids)), "duplicate objectIDs"

    # the index's settings as they are live (exported 2026-12-10; set in the dashboard, not by this script). The "need" search options travel with each
    # query from shell.js instead (removeWordsIfNoResults, stop words, plurals, highlighting), because the dashboard refused every settings change.
    settings = LIVE_SETTINGS
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, "records.json"), "w") as f:
        json.dump(records, f, ensure_ascii=False, indent=1)
    with open(os.path.join(OUT, "settings.json"), "w") as f:
        json.dump(settings, f, ensure_ascii=False, indent=2)
    with open(os.path.join(OUT, "synonyms.json"), "w") as f:
        json.dump(SYNONYMS, f, ensure_ascii=False, indent=1)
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
