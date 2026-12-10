# Algolia test: the top-bar search (2026-12-01)

Ramir: "Let's start the Algolia test on the top search." A test on the webflow.io staging site, on Algolia's free plan (10,000 searches and 50,000 records
a month at the time of writing; the plan is for development and testing, not production).

## What's here

- `records.json`: 199 records, one per product (33) and one per SKU (166), across Mattresses, Adjustable bases, Pillows, Bedding and Protectors.
  Built by `python3 tools/build-algolia-records.py` from the published Find Specs page and the product pages (each SKU links to the page that carries it;
  products without a page open Find Specs on their tab). Re-run it after CMS changes and upload the file again: the objectIDs are stable, so records are
  replaced, not duplicated.
- `settings.json`: the index settings the shell expects (the dashboard steps below set the same things by hand).

## Setup in the Algolia dashboard (Ramir)

1. Sign up at algolia.com on the free plan and create an application (any name, e.g. "MLILY U 3.0 test"; a US region).
2. Create an index named `mlilyu_3_0`.
3. In that index, **Add records → Upload file** and pick `algolia/records.json`.
4. **Configuration**:
   - Searchable attributes, in this order: `name`, `alias`, `sku`, `upc`, `feel`, `size`, `color`, `category`, `kind`, `meta`, `title`
     (mark `name`, `alias`, `feel`, `size`, `color`, `category`, `kind`, `meta` and `title` as *unordered*).
   - Ranking and sorting → Custom ranking: `typeRank`, ascending (products before SKUs).
   - Typo tolerance → disable typo tolerance on `sku` and `upc` (codes match exactly).
5. **Settings → API Keys**: copy the **Application ID** and the **Search-Only API Key** and paste them in the chat. Never the Admin API Key.

## On the site

The site's head code (Webflow: Site settings → Custom code, set through the API) defines

```html
<script>window.MLILY_ALGOLIA = { appId: "…", searchKey: "…", index: "mlilyu_3_0" };</script>
```

`shell/shell.js` reads it: products and SKUs come from Algolia, pages stay local. Without it (or after any error) the search is the local one, as before.
The search-only key is public by design (it can only search). To stop the test, delete that line from the head code and publish.

## "Need" searches (2026-12-10)

Ramir typed "cooler memory foam mattress" and got nothing: the index only held names, SKUs, UPCs, sizes and feels. The Algolia dashboard refused every
settings change (Import Configuration said "Importing Settings failed." with nothing in the API log, twice; the searchable-attribute picker wouldn't take
`meta`), so the fix needs **no settings change**:

- **Product records put their words in fields the index already searches.** `title` = tagline | build line | badges | description (the page rail's
  text, which the CMS fills from the Price Book; six taglines are the page's own lines built from Price Book / Pocket Catalog facts). `feel` and `size` =
  the product's feels and sizes. SKU records are unchanged.
- **shell.js sends the search options with each query**: `removeWordsIfNoResults: allOptional` (words that match nothing are dropped instead of emptying
  the results), English stop words and plurals, and highlighting on `title`, so a product shows its tagline when the search matched it.
- **Synonyms** (`synonyms.json`, 20 entries, live since 12-10 20:31): cooler = cooling, hot sleeper → cooling, all-foam → memory foam, coil = hybrid,
  SHK = Split Head King, TXL = Twin XL and so on. These are our words, not sourced facts: keep them to plain equivalents.
- **shell.js also**: when the words name a type ("mattress", "pillow", "sheets"…) products of that type come first; 20 hits per search; no results shows
  "Browse instead" (the four product types and Find Specs).
- `settings.json` is now the index's live settings as exported, for reference; the script doesn't change them.

### Matched words (2026-12-10)

The words that matched are tinted in each result, the way Algolia marks them (typos, synonyms and an unfinished last word included): the product or SKU
name, a SKU's name, feel and size, and a product's line. The line is the product's tagline when the words hit it, else a 12-word snippet of its text
around the match (`attributesToSnippet: ["title:12"]`, sent with each query), else what it showed before. Pages and the local fallback mark the typed
words. The tint is the theme's link colour at 24% behind the text colour (Good Blue on dark, Best Blue on light), injected once by `shell.js`
(`<style id="sh-hit-css">`) so only the shell.js pin moves; nothing in the dashboard.

A lower "Matching text" group (passages under the product rows, 95f5ae4) was tried the same day and taken back (Ramir: "Yes, in-row"): it listed each
product twice and sat below the fold; the reason a product matched reads best on its own row.

### Page sections (2026-12-10)

Ramir: "Are we not able to add actual text in pages? like back and stomach sleepers? maybe which mattress has the layers being typed in" / "Yes, build it".
`tools/build-algolia-records.py` now also reads each published product page and adds one `type: "section"` record per part (`typeRank` 2, `product` = the
product record's objectID, `section` = its label, `url` = the page at that section): each feel's row in Compare the feels (feel, firmness, sleepers, comfort
layers, support, cover), each layer (with the feels that have it), each common question with its answer, At a glance, Features, What's inside (pillows) and
Inside the package (bedding). The text sits in `title`, which the index already searches, so nothing changes in the dashboard. Left out: Pairs with, the
Compare bases / protectors tables (they name other products), Photos, Sizes, Colors and the training and footer cards. 2026-12-10 build: 463 records
(36 products, 183 SKUs, 244 sections).

`shell.js` shows a matched part in its product's row ("Compare the feels · … Sleepers: **Back and stomach** …") and opens the page at that section; it takes
over the row only when it matched a word the product's own record didn't, and a part whose product didn't match brings the product in. A layer only one feel
has opens with `?feel=3-0-plusher#layers`: the shell presses that feel's Layers button. Any page opened at a section lines it up under the top bar
(`jumpOffset`), again as lazy photos load, until the person scrolls. 40 hits per query (was 20), 14-word snippets.

Order for a release: push, repin `shell.js` (it behaves as before on the old records), then upload `records.json`. The other way round, the old `shell.js`
would show each matching section as an extra product row until the repin.

### Upload (Ramir, in the Algolia dashboard, index `records`)

1. Manage index > Clear, then Add records > Upload file > `algolia/records.json` (219 records).
2. Synonyms are already in (re-import `synonyms.json` only if `SYNONYMS` changes in the script).
3. Push the scripts repo; repoint the shell.js pins in Webflow and publish (the per-query options and the tagline line are in shell.js).
