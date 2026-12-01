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
