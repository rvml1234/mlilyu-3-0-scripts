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

Ramir typed "cooler memory foam mattress" and got nothing: the index only held names, SKUs, UPCs, sizes and feels. Now:

- **Product records carry the page's words**: `tagline`, `description` and `highlights` (the rail's tagline, paragraph and badges, which the CMS fills from
  the Price Book; six taglines are the page's own lines built from Price Book / Pocket Catalog facts). SKU records don't, so they don't crowd the results.
  Products also search their `feels` and `sizes`.
- **Settings** (`settings.json`): the new fields are searchable, after names and codes; English stop words don't count; words that match nothing are
  dropped instead of emptying the results (`removeWordsIfNoResults: allOptional`); `tagline` is highlighted, so the search can show it.
- **Synonyms** (`synonyms.json`, 20 entries): cooler = cooling, hot sleeper → cooling, all-foam → memory foam, coil = hybrid, SHK = Split Head King,
  TXL = Twin XL and so on. These are our words, not sourced facts: keep them to plain equivalents.
- **shell.js**: when the words name a type ("mattress", "pillow", "sheets"…) products of that type come first; a product shows its tagline when the search
  matched it; 20 hits per search instead of 12; no results shows "Browse instead" (the four product types and Find Specs) instead of a dead end.

### Upload (Ramir, in the Algolia dashboard, index `records`)

1. **Back up first**: Manage index > Export Configuration, tick Settings, Synonyms and Rules, download. Importing settings replaces all of them, so this
   file is the way back.
2. **Settings + synonyms**: Manage index > Import Configuration > `algolia/import-config.json`, tick **Settings** and **Synonyms**, type `IMPORT`, confirm.
3. **Records**: Manage index > Clear, then Add records > Upload file > `algolia/records.json` (219 records). Records aren't part of the configuration.
4. Claude then checks the live settings, synonyms and a set of searches with the read-only Algolia connector.

The first `import-config.json` (settings + synonyms only) gave "Importing Settings failed." with nothing in the API log; it now copies the shape of the
dashboard's own export (every exported settings key, `"rules": []`). If it still fails, import `import-config-min.json` (only keys the export has), then set
query language English, remove stop words (English) and ignore plurals (English) by hand.

If neither import works, set it all by hand: import `algolia/synonyms.json` under Configuration > Synonyms, and set the Configuration to match
`settings.json` (searchable attributes in this order: `name`, `alias`, `sku`, `upc`, `meta`, `tagline`, `highlights`, `feels`, `feel`, `sizes`, `size`,
`color`, `category`, `kind`, `title`, `description`, all unordered except `sku` and `upc`; query language English; remove stop words; ignore plurals;
remove words if no results: All optional; highlight `name`, `sku`, `upc`, `tagline`).
