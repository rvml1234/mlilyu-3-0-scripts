# MLILY U 3.0 on Webflow: what exists, what doesn't (2026-12-05, URLs 2026-12-08)

Staging: https://mlily-u-3-0.webflow.io (site 6afc855366de062688bf940d). Everything below was checked live on 2026-12-05.
Use this file to bring the :5250 prototype in line with Webflow and to pick the next page to design.


## No source documents on screen (2026-12-23)
Ramir: no Pocket Catalog, Price Book or mlilyusa.com mentions in the interface (sources stay in notes).
- Designer (published): Mattresses template size-drawer source, feel-scale line, spec-dialog source rewritten; "Price Book 2026 MSRP." and the layer drawer's mlilyusa.com source line hidden. Pillows/Bases/Bedding spec-dialog sources and the Pillows size-drawer source rewritten; Bases compare source hidden; Bedding compare note now "Fully Encased is waterproof; the other three are water resistant." Find Specs source + fine print, Floor tools intro + meta description, Products sort "Lineup order".
- CMS (published): 61 Pairings texts without page citations; Bedding package-source cleared (Sheets, Comforter); Sierra warranty-note cleared, sizes-note "No Cal King."
- Scripts @e91bb2b (pushed): find-specs.js MSRP fine print + copy text; pdp.js copy-page sources, pairs aria "(opens in a new tab)", lineup empty row "—"; layer-drawer.js aria; shell.js Floor tools meta/job, Price Book search extra removed; algolia/records.json Sierra warranty (re-upload the index). After the push: repin Find Specs (find-specs.js), all product templates (pdp.js, layer-drawer.js) and every page's shell.js to e91bb2b, and the lineup pins (pdp.css/pdp.js) to the same commit.
- Kept on purpose: info@mlilyusa.com contact email (Home help modal, Sales Rep card).
- DONE same day (Ramir pushed through e91bb2b): every page now pins shell.js @e91bb2b; Mattresses template pdp.css + pdp.js @e91bb2b; Pillows/Bases/Bedding pdp.js @e91bb2b; Find Specs find-specs.js @e91bb2b. "In the lineup" section + side-index row VISIBLE and published; verified on Midnight ICE at 1440x700 (chart, card, prices, The Dream row "—", no source names). Still to do: re-upload algolia/records.json.
- Also 12-23: `variant-card` (Firmness 1.0 / 3.0 rows, all product templates) border-top now bound to Rule Inside (was a stronger line); published.

## Built and live on staging

| Page | Path | Webflow page | Scripts pinned |
|---|---|---|---|
| Home (dashboard) | / | Home - Gated University | shell.css + shell.js @e2fe415, library/home.css @3f2391a + library/home.js @9a051ca (page code = short tags since 12-15; sale-bg.js dropped) |
| Find Specs | /find-specs | Find Specs | shell.js @90a4b7b, find-specs.js @db9c79f, shell.css @a56eda8, find-specs.css @770dc01 |
| Products index | /products | Products (site root) | shell.js @90a4b7b, shell.css @770dc01, inline page code (filters, counts, sort, list view, card links) |
| Mattresses ×7 | /products/mattresses/&lt;slug&gt; | Mattresses Template (folder Products) | pdp.js @52c7f86, shell.js @90a4b7b (kind crumb → /products?type=&lt;kind&gt;), pdp CSS @52c7f86 |
| Pillows ×12 | /products/pillows/&lt;slug&gt; | Pillows Template (folder Products) | pdp.js @52c7f86, shell.js @90a4b7b (kind crumb → /products?type=&lt;kind&gt;), pdp CSS @52c7f86 |
| Bases | /products/bases/&lt;slug&gt; | Bases Template (folder Products) | pdp.js @52c7f86, shell.js @90a4b7b (kind crumb → /products?type=&lt;kind&gt;), pdp CSS @52c7f86 |
| Bedding & protectors ×9 | /products/bedding/&lt;slug&gt; | Bedding & Protectors Template (folder Products) | pdp.js @52c7f86, shell.js @90a4b7b (kind crumb → /products?type=&lt;kind&gt;), pdp CSS @52c7f86 |
| Rail placeholders ×7 | /downloads, /training, /floor-tools, /display, /ecommerce-guide, /campaigns, /brand | Downloads, Training, Floor tools, Display, Selling online, Campaigns, Brand (site root) | shell.js @90a4b7b, shell.css @770dc01, panel-edge CSS in the head |

**In the lineup + section/inside dividers (2026-12-23, Ramir: "add new pdp to staging" + "make sure webflow designer is up to date"):** the prototype's product-page lineup (Twin @5972d2c), Designer-built on the Mattresses Template after Compare the feels: `section#in-the-lineup.lineup[data-lineup]` > `h2.photo-strip__title` + `.lineup__body` > chart `.lu-range` (Collection List of Mattresses, row `.lu-range__row[data-slug][data-a][data-b]`, static 7-step axis) + `details.lu-more` card ("What sets each apart", Collection List sorted Queen MSRP then Sort order; cells Name, `[data-price]`, two `.lu-chip`, `.lu-sizes[title]`), side-index row "In the lineup". New Mattresses fields: Lineup 1.0 / 3.0 position (HALF steps 0-12, integer fields), Queen MSRP, Lineup feature 1 / 2, Lineup sizes, Lineup sizes full; filled for all 7 and published (The Dream: no positions, so not on the chart). The chart list has no Designer sort (every sort/filter write on it failed with an MPS "[Conflict]"): pdp.js sorts it by the 1.0 position and hides items without positions. Dividers: two new Theme colours, Rule Section (#26282b dark / #dde0e4 light) and Rule Inside (#1a1b1d / #eceef1); the PDP section lines (.highlights, .variant-group, .sizes-group, .photo-strip, .layers, .feels, .pairs, .faq, .faq__lists, .lineup) use Rule Section, the lines inside a section (.facts, .facts__cell, .layers__item, .feels__label, .feels__cell, .pairs__card, .faq__item, table rows) Rule Inside; `Divider` itself is unchanged (site-wide). Scripts: pdp.js + pdp.css @57c72cd (6fa9380 + 57c72cd: positions, is-me / has-me, MSRP format, card open motion, sticky Mattress column, phone axis). Published to webflow.io with the section and its index row HIDDEN (Designer visibility off) until 57c72cd is pushed: then repin the Mattresses Template head pdp.css and footer pdp.js (ce512cb / f003c2f, nothing else moves), make both visible, publish. Tested on staging with the new files injected: order ChiroPro, WellFlex, WellFlex ICE, PowerCool Pro, Midnight, Midnight ICE; prices $999 to $2,999; The Dream "Not in the catalog summary"; 75 px sideways scroll at 1440 with the names pinned; light mode brand blue; 375 px no page overflow, axis Extra Firm / Medium / Luxury Plush; console clean.

**URL scheme (2026-12-08, Ramir: "Yes, dashboard at /"; LIVE on webflow.io):** the dashboard is `/`, the rail pages drop `/library` (`/downloads`, `/training`, `/floor-tools`, `/display`, `/selling-online`, `/campaigns`, `/brand`), the Products index is `/products`, and product pages are `/products/<kind>/<slug>`. The page `Products` and the folder `Products (folder)` share the slug `products`; Webflow routes both. The 13 CMS helper templates sit in the folder `CMS helpers` (`/cms/…`). 301s (Site settings › Publishing): /home → /, /library → /, /library/(.*) → /%1, /mattresses|pillows|bases|bedding/(.*) → /products/<kind>/%1, /section-samples → /welcome. Algolia "records" was re-uploaded with the /products/ urls (219 records, 12-08).

**"Selling online" renamed "Ecommerce Guide" (2026-12-10, Ramir: "Yes, rename"):** Designer: rail label + data-sh-tip (Shell rail component), drawer label (Shell top bar component), the placeholder page's h1, page title "Ecommerce Guide", SEO title "Ecommerce Guide | MLILY U". Published; no published page contains "Selling online". shell.js NAV label changed in source (8db8e5f; feeds the search index) and committed locally; Ramir pushed it; all 14 shell.js pages (/, /products, /find-specs, the 7 placeholder rail pages, the 4 product templates) now pin shell.js @8db8e5f5b4dd66d057e5746942e9ac4a35a061f2, published and verified (Home + Products footers byte-identical apart from the hash; search "ecommerce" returns "Ecommerce Guide").

**/ecommerce-guide URLs finished (2026-12-10, Ramir: "just update the urls, dont build the guide yet"):** Home (/) and Products were the last two pages on shell.js @db9c79f, whose NAV href was /selling-online (it only worked through the 301). Both footers now pin shell.js @3a1b583; the rest of each footer is byte-identical (diffed against the published pages before and after). No page on staging links to /selling-online now. The label, page title and SEO title still say "Selling online" (not asked for yet), and the page is still the placeholder.

**Search repin (2026-12-10, Ramir: "Pushed, repoint it"; LIVE on webflow.io):** all 14 shell pages (Home, Products, Find Specs, the 4 product templates, the 7 rail pages) pin shell.js @add38fb (was 8db8e5f): need searches (product text in `title`, feels/sizes in `feel`/`size`, per-query options, type-first, matched tagline, Browse instead on no results; see algolia/README.md). Only the hash changed: Home and Products footers diffed against the published pages before and after, identical apart from the hash. Checked on staging: "cooler memory foam mattress" (5 mattresses with taglines), "pillow for side sleepers" (the 2 Shoulder pillows), "adjustable bed with massage" (MS600, MS300), MWX140SHK0PT (one SKU), a nonsense query (Browse instead), console clean.

**Search repin (2026-12-10, Ramir: "Pushed, repoint it"; LIVE on webflow.io):** all 14 shell pages pin shell.js @add38fb (was 707b754). Highlights stay in each product row (a lower "Matching text" group, 95f5ae4, was tried and taken back: "Yes, in-row"); add38fb also drops a stray letter Algolia leaves at the start of a snippet ("… s ergonomic"). Home and Products footers diffed before and after: identical apart from the hash. Checked on staging: pillow for side sleepers, cooler memory foam mattress; console clean.

**Page-section search repin (2026-12-10, Ramir: "Pushed, repoint it"; LIVE on webflow.io):** all 14 shell pages pin shell.js @90a4b7b (was add38fb). It groups the new page-section records (layers, compare-the-feels rows, common questions, At a glance, Features, What's inside, Inside the package) under their product row and links to that section (?feel=<slug>#layers for one-feel layers). On the old records it behaves as before (checked on staging, console clean). Home and Products published footers diffed: only the hash changed. Next: Ramir uploads algolia/records.json (463 records), then verify on staging.

**Search highlights repin (2026-12-10, Ramir: "Pushed, repoint it"; LIVE on webflow.io):** all 14 shell pages pin shell.js @add38fb (was 2bace10): matched words tinted in names, SKUs, feel, size and the product line, plus a 12-word snippet of the product text around the match (algolia/README.md "Matched words"). Home and Products footers diffed against the published pages before and after: identical apart from the hash. Checked on staging: cooler memory foam mattress, MWX140SHK, console clean.

**Learn / Sell / Market = Tiles (2026-12-10, Ramir: "you have my go-to update the current mlily u webflow site to take on this tile design instead of the light trail"; LIVE on webflow.io, verified 1440 + 375):** the Pillars / Pillar card components now render as three separate cards on a light grey ground (variable Color/Tile Page #F2F4F5): Learn on Best Blue, Sell on Ink, Market on White, 16 px gaps (12 under 992), 12 px corners (10 under 992), text padding 40/40/48 (36/32/44), progress line inset 40 (32). The shared layout is on the Designer classes (pillars, pillars__row, pillar-card, pillar-card__progress, __text, __title); the per-card grounds, the re-toned pop-ups in the script-drawn pictures, `.pillar-card__trail{display:none}` (no dot trail) and `text-wrap: pretty` are in the head code of /welcome and /section-sample-1 (Webflow can't vary a class per component instance). New copy on the three instances (even 3-line blocks from 1366 px). card.js @43b5d24 rewrites the Sell line on load, so both pages' footers save the Designer's Sell text just before card.js and put it back after; drop those two lines once card.js stops rewriting it. **Designer update (same day, Ramir: "update webflow designer so that it reflects these changes"):** the Pillar card component now has variants Blue (base, renamed) / Ink / White; the Sell instance uses Ink and Market uses White, so the canvas shows the three grounds, Market's ink title, #3d4453 copy, ink-10% progress line and Best Blue fill. The page head CSS no longer sets the grounds or text colours; it keeps only the progress-line colours (stage.css loads after Webflow's CSS at equal specificity and would beat the variant), the picture re-toning, the hidden trail, focus rings and text-wrap. Republished + verified. **Canvas fix (same day, Ramir: "looks a bit scrunched up" on the Designer canvas):** the canvas sized the row's `repeat(3, minmax(0,1fr))` grid columns to about 60% of the section, so the section is now a centred flex column (side padding 4vw, 16px under 480) and the row is flex (width 100%, max-width 1320 / 560 under 992, column under 992) with cards `flex: 1 1 0%` (`0 0 auto` under 992). Live page measured identical (cards 426 px at 1440, same line fills; 343 px stacked at 375). The design source is Twin :5250 /public/section-samples (the old blue page is frozen in Twin backups/section-samples-blue-2026-12-10/). **Half corners on the widgets (2026-12-14, Ramir: "less corner edging for the learn, sell, market animation widgets. except for the phone", then "Yes, staging too"; LIVE on webflow.io):** a second `<style>` block at the end of the head code on /welcome and /section-sample-1 sets `--corner: .5` and scales every panel, pop-up, photo and button in the pictures; the phone (board, screen) and the 12 px cards are unchanged. No script change, pins as before. Same rules as Twin public/pillars-variants.css (913eec8).

Also on the site but outside the library: /welcome (Welcome - Public Marketing, was /section-samples), /old-home (Old Home, the former empty public /), /section-sample-1, /section-sample-2.
The other templates in the page list (Sales, Spec Sheets, Pairings, Photos, Sizes, Downloads, Layer Rows, SKUs, Mattress Feels, FAQs, Trainings, Layers, Features) are CMS helper collections, not pages a retailer opens.

### What each built page has

- **Shell (every page):** top bar with the search field, which opens the ⌘K search palette (Algolia index "records"), What's new, Help, Partner Portal, the theme switch and the account menu ("Your store", French, Sign out). Left rail: Home, Find Specs, Downloads; Learn: Products, Training; Sell: Floor tools, Display, Selling online; Market: Campaigns, Brand. At tablet and phone the rail becomes the menu drawer. **Icon rail (2026-12-05):** product pages and Find Specs carry `html.sh-iconrail` (page head): from 992 px the rail is a 64 px icon strip in its own tone (current item filled), the menu button always opens the drawer, the rail's tone runs up through the top bar, the logo starts at x 76, the top search starts at the content panel's edge (312 px from 1300), and the content panel has no 1 px ring (lifts kept). Home and Products keep the expandable rail. Light theme is the Theme collection plus the `theme-light` class (frame Mist #F1F4F8).
- **Home:** hero search with one sale chip, sale cards (Pryzm WebGL background, ad fan carousel, "View toolkit"), a five-month timeline, and the Sales calendar strip that opens the calendar modal (month grid, rows with "Add to" Google/Outlook/Apple, .ics, copy link, email, toast). All of it reads the CMS collection "Sales".
- **Products index (built 2026-12-05, not reviewed):** banner slot (empty, the title goes in later), the radio filter (Ramir 12-05: "let's go with the radio filter"; one fieldset of radios: All, Mattresses, Pillows, Adjustable Bases, Bedding & Protectors, with counts; a choice goes to `?type=` without a reload, arrow keys move it, one Tab stop; built as DOM elements because Webflow only allows form labels inside a Form), then one section per kind with a "Specs and SKUs" link to Find Specs and a CMS list of cards (picture, name in Graphie, one short type line: mattresses = height + Subtitle, e.g. 12” Memory Foam Mattress; pillows, bases and bedding = the new "Card line" field, e.g. Adjustable Base, filled 12-05 from the prototype; Ramir chose short type names over the long feature subtitles). Card links: the API can't link to item pages, so each card carries `data-base` + a bound `data-slug` and the page script sets the href (the pdp.js pattern). PowerCool has no 5:4 banner, so its card falls back to the 4:1 one. The chips stay in the prototype only (`?filter=chips`).
- **Products index, deeper (2026-12-05, Ramir: "build the deeper product index on webflow"; LIVE on webflow.io, verified 1440/1024/375 both themes, not reviewed):** a 232 px column (search, the Type radios, then checkbox groups Size, Construction / Base / Bedding type (only with that Type), Features, Collection, Warranty, with live counts; zero-count options dim; under 992 px they fold under "Filters (N)" in place) beside the results (count + Clear filters, Sort, Gallery / List; empty state; list view = rows with each type's CMS facts and a header row; on a phone the facts fold under the name). All in Designer; each card link has `data-tags` bound to the new CMS field "Filter tags" (slug filter-tags, all 35 items: `size-Q feature-cooling warranty-10`, key = text before the first "-"). The page head style holds states, list view and pre-ready hiding (Webflow drops `hidden` on publish); the footer inline script holds the behaviour. Tidied 12-05 (Ramir: "Yes, tidy them"): the search icon and Sort caret masks and the checkbox tick (pidx-check__box ::after) now sit on their Designer classes, so the canvas shows them (the head keeps only the checked + light-theme tick states); every label span has a BEM class; the leftover `data-pidx-tab` and Designer `hidden` attributes are gone. The address keeps the state in the query string (type, size, construction, base, bedding, feature, collection, warranty, q, sort, view).
- **Find Specs:** Designer page with 5 tabs, filters, columns, sort and an empty state. Clear filters (2026-12-05) is an outlined button next to each tab's SKU count (`specs-bar__lead`), styled like Copy rows. The banner's "SKU, UPC, MSRP and box details" line sits under the title (2026-12-05, no eyebrows; `product-hero__kicker is-below`). Product pages also have the Find Specs and Compare modals.
- **Product pages (all four kinds):**
  - Breadcrumb with a product switcher (the sheet at ≤1100).
  - Banner: 4:1 at 1440, 5:4 under 1100. PowerCool keeps its old 4:1. The product name comes first; the short line (e.g. 12” Memory Foam, Harmony Collection, Adjustable Base) sits under it on all four templates (2026-12-05, no eyebrows; `product-hero__kicker is-below`).
  - Action bar: Find Specs, Compare, Photos, Layers, Copy page plus its menu, and More.
  - Overview and Highlights (icon set).
  - Firmness cards, which open the feel drawer. A mattress with only one feel (The Dream) shows no Firmness group (312db6c).
  - Size chips, which open the size drawer (to scale).
  - At a glance, then the photo strip and lightbox.
  - Layers with the feel switch, opening the layer drawer.
  - Compare the feels, Pairs with, Common questions.
  - Right rail: training video, checklist, download cards.
  - Side index from 1101 px; the product bar at ≤1100.
  - Extras by kind:
    - Bedding: Colors, Inside the package, Duvet inserts, Compare protectors.
    - Pillows: Collection, What's inside.
    - Bases: Features, Compare bases.

### Build rules that held up

- Pages are built in the Designer; scripts only add behaviour. Layers start closed: Webflow drops `hidden` on publish, so shell.js closes them and adds `html.sh-layers-ready`.
- Centre icons with flex (justify-content + align-items), never grid `justify-items`: the Designer canvas ignores it. 18 classes were converted on 2026-12-05.
- Live mlilyu.com is read-only; 3.0 uses its own CMS structure.

## Placeholder rail pages (2026-12-08, Ramir: "yes, that's fine")

The seven rail destinations are placeholder pages, so the rail never 404s. Each is a copy of the Products page shell (top bar + rail components, `main.library` › `library__panel`) holding one Designer block, `page-soon`: the title (`product-hero__title`), one line (`product-hero__kicker`, "Coming soon: …" taken from the rail item's job line in shell.js, then "Until then, every product's facts and specs are in Products and Find Specs."), and two `page-action` links to /products and /find-specs (`page-soon__links`). Classes `page-soon` and `page-soon__links` are new; the rest are existing. When a real page is built, build it on that page (or replace the page at the same slug) so the URL and the /library/* 301 keep working.

| Path | Webflow page id |
|---|---|
| /downloads | 6b187f9a346d262677654938 |
| /training | 6b1880162ad774c54c6f3282 |
| /floor-tools | 6b188017fc89dd1e3fe9aa59 |
| /display | 6b1880172ad774c54c6f32d2 |
| /ecommerce-guide (was /selling-online until 2026-12-09) | 6b18801a08fadbef09db2326 |
| /campaigns | 6b18801affa370b76727dd10 |
| /brand | 6b18801a683f555919f61d1c |

## Linked from staging but not built (404 today)

| Path | Linked from |
|---|---|
| /whats-new | Top bar |
| /help | Top bar |
| /fr | Account menu (French) |
| /sign-out | Account menu |

Home "All campaigns" / "View toolkit" still have href "#".

The prototype has earlier designs for some of these. Brand (#/brand: the PDF's 4 parts, Product photos, All files) and Downloads (#/downloads) were built on 2026-12-03/04 and come back with `?wfsyncbefore`.

## Suggested order (Ramir decides; each replaces its placeholder)

1. **Downloads.** A rail tool with a prototype design already in place.
2. **Brand,** then **Campaigns.** Brand has a prototype design; Campaigns was the next step after it.
3. Training, Floor tools, Display, Selling online, What's new, Help.

**Responsive audit fixes (2026-12-12, Ramir: "Yes, fix them" / "Pushed"; LIVE on webflow.io):** checklist in the Twin repo, qa/2026-12-12/responsive-audit.md. Scripts: the 4 product templates pin pdp.js, pdp.css and pdp-laptop.css @52c7f860a9fbd44011f0ac8ffdbe7c6bca56a6bc (Pillows was e4807aa, the rest db9c79f / 770dc01; only 52c7f86's own changes move): pdp.js preloads the drawer and dialog files once the page is idle (phones opened the native Modals before their file arrived, so the size drawer showed the sleeper photo at 416 x 1100), pdp.css keeps the size canvas pieces hidden until size-drawer.js marks the stage `is-drawn`, and hides the bedding pages' empty "Footer cards" heading. Designer: `.page-crumbs__item:last-child` shrinks (flex-shrink 1, min-width 0), `.sh-crumb-switch` min-width 0, new class `sh-crumb-switch__name` (ellipsis) on the crumb switch's name on all 4 templates (long bedding names scrolled the page sideways at 375); Home "All campaigns" links to /campaigns; invisible tap areas: `.specs-checkbox::before` inset -13 px, and at Tablet and below padding with matching negative margins on `.photo-strip__all-link`, `.faq__more` (margin-top 8), `.rail__step-up-link`, `.feels__link`, `.specs-switch`, `.lib-more`.


**Account-menu placeholder pages (2026-12-12, Ramir: "Placeholder pages"; LIVE on webflow.io):** /whats-new (6b1da0fc41814165a8ec0050), /help (6b1da0fdba700721d7676719), /fr (6b1da0fd0e9881b45bdbfb12, copy in French, section lang="fr") and /sign-out (6b1da0fed48a357c63220050), duplicated from /training: Designer page-soon section (h1, one line, Products + Find Specs buttons); head/footer code copied by hand from /training (duplicating a page does not copy page custom code): shell.js @90a4b7b, shell.css @770dc01, panel-edge CSS. The account menu and phone drawer links no longer 404.

**Home "View toolkit for this sale" (2026-12-12, Ramir: "Campaigns page"; LIVE on webflow.io):** the `.lib-sale__more` link (was href #) goes to the Campaigns page, as in Twin since 12-04. With "All campaigns" (same day) no link on Home goes nowhere.

**Find Specs: no internal notes, no empty arrows (2026-12-14, Ramir: "fix those two rough spots for webflow and the prototype"; LIVE on webflow.io, all 35 product pages checked):** Designer: removed the notes block (`spec-dialog__notes`) from the Find Specs dialog on the 4 product templates, and the 5 hidden `data-col="notes"` fields from the /find-specs row lists, so the "Check" tag and the drawer's note never show. The text stays in the SKU records' notes field in the CMS, for us. Head code of the 4 product templates: one small `<style>` (last line) hides the arrow and keeps the row closed when a size has no dimensions, box, weight or part number. /find-specs pins find-specs.js @9d2457d (was db9c79f; Ramir: "Pushed"; LIVE, checked on all 169 rows): no "Notes" column in the CSV, and the drawer's price line names the Price Book for every SKU priced from it (Ramir: "Yes, change it"); the eight 11.5″ PowerCool SKUs keep "List Price in the ecommerce guide", their only source.

**Find Specs drawer, no label above the product name (2026-12-14, Ramir: "Yes, remove it"; LIVE on webflow.io, checked on all 5 tabs, 1440 + 375):** removed the `specs-drawer__eyebrow` paragraph (`data-d="category"`) in Designer, as in Twin. find-specs.js still sets "category"; with no element it does nothing.

**Type scale (2026-12-14, Ramir: "apply it to staging. Update webflow designer"; LIVE on webflow.io, Designer part):** new variable collection "Type" (Page, Section, Card, Row, Text, Control, Detail; Size + Line each) with Tablet and Phone modes, bound on about 110 classes. Labels, names and buttons went from 600 to 500; kept at 600: product-hero__title, product-card__name, the scan columns of the spec tables, the Sales calendar's sale days. Theme Link (dark) #a2c2fa -> #a4c8e1. The script-side labels (shell.css, pdp.css, dialogs.css, feel-drawer.css, layer-drawer.css, find-specs.css) are LIVE since the repin to 9064fa0 (below).

**Home, Ecommerce Guide banner (2026-12-14, Ramir: "you have my permission to add the ecommerce guide banner"; LIVE on webflow.io with the film):** Designer section `lib-guide` after the Sales calendar (80 / 64 / 48 px above), both links to the Ecommerce Guide page. The line under the title is draft wording. Registered page script HomeGuideFilm 1.0.1 (footer): plays only in view, pause button, reduced motion waits; it also sets muted and loop, which publishing drops from the markup. **No videos in Webflow (Ramir, same day):** the film is library/ecommerce-guide-film-1440.mp4 here, through jsDelivr. The video element (d355f64d-...4167) has the URL pinned @4e4ee37 (the 16:58 re-cut of the WellFlex ICE film, 11 s, since 2026-12-14 17:0x; before: @1ec2269, first cut @9064fa0); a new film = new commit, push, then change `src` there. Poster: Webflow asset 6b204e40ec22fe552b5eb687.

**Repin to 9064fa0 (2026-12-14, after Ramir's "Pushed"; LIVE on webflow.io):** shell.css on Home, Products, Find Specs, the 4 product templates and the 11 placeholder pages; pdp.css, pdp-laptop.css and pdp.js on the 4 templates; find-specs.css on Find Specs. shell.js stays @90a4b7b, find-specs.js @9d2457d, sale-bg.js @7eaf522 (unchanged files). These replace older pins named above. Checked on 15 pages: custom code identical apart from the pins. Film checked: plays in view, pauses out of view and on the button, muted, looping.

**Home round + shell round 3 (2026-12-15, Ramir: "You have my permission to push these changes towards Webflow staging. Make sure to update Webflow designer as well." / "Pushed"; LIVE on webflow.io, checked 1440 dark + light, 375 dark, no console errors):** Designer: retailer sale card (photo, offer list, dates above the countdown, Contact your Sales Rep on the right), "Consumer sales toolkits" block (bordered, header + All campaigns left, cards stacked right), two-lane timeline (soft bars, no edge, months under, Today label), "Explore MLILY U" section (sticky header, six one-column cards with square thumbnails) before the Ecommerce Guide banner (128 px above, pill button), hero updates line (Retailer sale first, jumps to its card). Scripts: the Home page code is now short tags; its CSS and behaviour moved into library/home.css and library/home.js (old inline code + this round: toolkit glow, timeline dates and month dividers, countdown, search trace, moving guide gradient; the WebGL sale-bg.js is no longer loaded). shell.css + shell.js @e2fe415 (Ecommerce Guide under Downloads in the rail, navy current pill) on Home, Find Specs, the 4 product templates and the 11 placeholder pages. **Products (/products) still pins shell @9064fa0/@90a4b7b with its inline code** until 87ce769 (library/products.css + products.js, byte copies of its inline code) is pushed; then its page code becomes short tags like Home's.
**Done after the push (87ce769 + 9f922bd + 9bd14ca):** Products page code is short tags (shell @e2fe415, products.css/js @9bd14ca); Home's home.css/home.js @9bd14ca (light-theme toolkit dates in ink; "Dates to be announced" fixed). Published webflow.io 12-15.

**Home parity with the prototype (2026-12-15, Designer classes only, no script change):** Ramir: "home doesn't seem to match the prototype in both designer and staging". Fixed in the Designer so canvas and staging agree:
- Hero: lib-hero__brand display block (question on its own line); lib-hero__title line-height 1.222 (44 px), letter-spacing -0.028em; phone lede margin-bottom 32, update chips min-height 28.
- Calendar strip: lib-strip ground = Theme/Frame, edge = Theme/Frame Line; title 15/22; phone CTA 44 tall, line 13 px.
- Toolkit cards: lib-tag is plain text (14/20, 400, Month Ink, no pill), icon 16; name/foot paddings at tablet + phone; lib-tk keeps header left + cards stacked right on tablet (2 × 1fr, 12 gap), one column on phone, 64 px above it ≤991.
- Timeline: lib-tl__dates hidden (cards carry the dates); months 400 at new Theme var "Month Ink Idle" (.5), first month has combo is-current (500, Month Ink); tablet margin-bottom 24, phone section head margin 0.
- Explore: lib-wayz__card colour = Theme/Text (was the browser's link blue); picture 80 px at tiny; lede full width ≤991.
Checked against MAIN: page height 3900 vs 3901 (1440), 3907 vs 3911 (820), 3668 vs 3665 (375); both themes; no overflow; console clean.


**Toolkits block on the Designer canvas + CMS (2026-12-15):** Ramir: "display this properly on designer, adjust what needs to be put into the cms as well".
- Canvas showed the two toolkit cards side by side (squeezed: ads over the name, "View toolkit" wrapping). Cause: the canvas doesn't treat the collection lists' display:contents like the browser. Fix: lib-cal is now flex column (gaps unchanged), so the cards stack either way.
- The card glow lived only in home.css. Now in the Designer too: lib-sale-card background = Theme/Toolkit Ground + two radial gradients on Theme/Toolkit Glow Hi and Toolkit Glow (new Theme variables, dark: #0f1317 / Best Blue .82 / Better Blue .38; light: #eef3f8 / Good Blue .95 / white .55). home.css keeps its finer eased version on staging (it wins on specificity).
- CMS (Sales): Presidents Day "Dates shown" = "Jan 18 – Feb 21, 2027" (en dash in the CMS, not script); "Toolkit link" = /campaigns and View toolkit now binds to it (each sale can point at its own toolkit page later); Next sale gets an ads description; help texts updated.
Staging unchanged: 3900 / 3907 / 3668 px at 1440 / 820 / 375, both themes, console clean.

**Timeline canvas defaults (2026-12-15):** Ramir asked whether the sales calendar needs Webflow tweaks. It is placed by home.js on staging (months, bars, Today line by date); the Designer classes now hold matching defaults so the canvas reads right: lib-tl__months display flex (5 even months), lib-tl__bar.lib-tl__bar--store left 0%/width 41% (Dec 1 – Jan 31), lib-tl__today left 9.5%. Presidents Day bar default stays 31.8%/23.2%. Staging unchanged (script still sets every position).

**Sitewide canvas audit (12-15).** Every staging page was compared with and without its page code. Without page code is roughly what the Designer canvas shows.
- Placeholder rail pages, Brand, Campaigns, Downloads, Training, Floor tools, Display, Ecommerce Guide, What's new, Help, FR and Sign out: no difference.
- Fixed in Designer classes:
  - Find Specs showed all five tab panels stacked on the canvas, about 4300 px tall. Now `specs-panel` is display none, a new combo `specs-panel.is-active` is display flex, and the Mattresses panel carries `is-active`. `specs-item__group` is display none; the page code still shows the first header of each group on staging.
  - Home `lib-aura` is 760 px tall at medium, matching home.css.
- Done after the push: /products now loads products.css @1906b1b, and `pidx-facets` is display none at medium. Filters open and close on staging at 820 and 375. The canvas at tablet and phone is now within about 70 px of staging (it was about 930 to 1290 px taller).
- Left as they are, because Designer classes can't express them (CMS-empty `:has` rules, `data-extra`, `aria-selected`):
  - PDP: empty fact cells and empty-list states show on the canvas.
  - PDP: the hero image versus the compact image depends on which CMS fields are empty.
  - Products: the extra filter options show expanded on the canvas.
  - Find Specs: the current tab underline doesn't show on the canvas.

## Retailer sale in the CMS (12-15)
Ramir: "Yes, move it". Sales has a new Option field **Sale type** (Consumer / Retailer) plus retailer-only fields: Photo, Photo description, Offer 1–3 amount + products. Item **Retailer sale** (slug retailer-sale, 2026-12-01 → 2027-01-31, placeholder dates). Presidents Day + Next sale = Consumer.
- The six existing Sales lists on Home also filter Sale type = Consumer, so the retailer item never shows as a toolkit card, chip or second bar.
- Two new one-item lists (Sale type = Retailer, limit 1, empty state hidden): one wraps the `lib-retail` card (DOM id card-retailer kept via domId), one wraps the `lib-tl__bar--store` bar in the timeline track.
- Bound: card title = Name, photo + alt = Photo + Photo description, dates line = Dates shown, card data-lib-start/end + bar data-lib-start/end = Start/End date, timer data-countdown = End date, bar name = Short name, each offer line = amount (lib-retail__off) + products (new class lib-retail__what); lib-retail__item is now flex with a 0.3em gap.
- home.js: data-countdown accepts a CMS date and counts to the next midnight after the end date (still accepts ms); the hero line hides when there is no retailer item.
To change the offer: edit the Retailer sale item in Sales. Only one Retailer item should be live at a time (the list shows the earliest start date).
- Done after the push: Home footer pins home.js @2da747d; countdown on staging reads 47 d 05 h 58 m at Dec 15 18:01 (ends Feb 1 00:00), checked dark 867 px + light 375 px.

**Timeline, three months (2026-12-16, Ramir: "reduce months shown so president's day text isn't seeping out on mobile or possibly desktop"; "Pushed"):**
- home.js @3f2391a: TL_MONTHS = 3 (was five); month spans past the third are hidden, so the Designer's 5 spans can stay. home.css: phone bar sides 10 px; under 360 px the name ends in "…".
- Designer: lib-tl__name at tiny gets flex-shrink 1 + min-width 0 (the base flex-shrink 0 stopped the "…"); lib-tl__today z-index 0 and lib-tl__bar z-index 1, so the Today line runs behind the bars (it crossed "Retailer sale" once the months widened), as in Twin.
- Home head + footer pin home.css/home.js @3f2391a; published, checked 320–1728: every name ends inside its bar (Presidents Day 132 px bar at 375, was 79), 3 months, no sideways scroll, no console errors, dark + light.
- Twin: same change @e8fc037 (?tl5before = five months).


**Home container 1520 (2026-12-16, Ramir: "can you push container expanding changes to staging?"):** Designer class `lib` max-width 1240 → 1520 px (padding unchanged 56/24/16). `lib` is on Home only (checked every page and template on staging), so no other page moves. Published; content 339 @375, 768 @820, 1064 @1440 (unchanged), 1352 @1728, 1408 @1920+; matches Twin (css/library.css 12-16, ?homewiderbefore). No sideways scroll, no console errors.

**Timeline: 3 months on phones, 5 from 768 px (2026-12-16, Ramir: "It's fine to have a few more months shown for desktop and maybe tablet but for mobile, we go with the truncated version"; "Pushed"):** home.js @9a051ca lays the Designer's five month spans out for 5 months from 768 px and 3 under it (extra spans hidden), and re-lays them out when the window crosses 768 px. Home footer pins home.js @9a051ca (home.css stays @3f2391a). Published; checked 320–1728: phones Dec–Feb (Presidents Day 133 px bar at 375, "…" at 320), 800 px and up Dec–Apr (179 px bar at 820), resize 1000 → 400 → 768 redraws, no sideways scroll, no console errors. Twin: same @f0343cb.


**Explore feature cards + films + heading light trace (2026-12-16, Ramir: "push the features cards and videos to staging" / "as well as the text trace" / "Pushed"; LIVE on webflow.io, checked 1440 dark + light, 375 dark, films play in view and pause out of view, trace scrubs, no console errors):**
- Designer: combo `is-feature` on lib-wayz__card (2:1, 4:3 ≤767, padding 0, overflow hidden, #0B0E12), lib-wayz__img (absolute, fills the card), lib-wayz__text (absolute, 24/20 px; 16/14 ≤767), lib-wayz__name (#fff), lib-wayz__line (white 80%) on Products and Training. Each picture span holds a `video.lib-wayz__film` (DOM element like the guide film): Products 6fb90e77-…1c4e, Training 66b03311-…65d1, src pinned @4393c46 (library/products-card-1440.mp4, library/training-card-1440.mp4). The cards' still pictures are the films' first frames: Webflow assets 6b22fde25b2cc76458c1df21 (products) and 6b22fde25b2cc76458c1df2f (training), also the video posters. Floor tools, Display, Campaigns, Brand unchanged (plain rows).
- Scripts @4393c46: home.js plays the films only in view (muted, loop; reduced motion keeps the poster) and runs the light trace on "Explore MLILY U" (ScrollTrigger scrub; ?wztracebefore turns it off); home.css has the card fade (::after), hover zoom and the trace colours (dark Good-Blue-to-white band, light Best Blue band). Home footer now also loads GSAP ScrollTrigger 3.12.7 (cdnjs).
- A new film = new commit with the file, push, then change the video's `src` (and poster asset if the first frame changes).

## 2026-12-16 · Taller toolkit cards (Designer only)
- `lib-sale-card` height 232 → 272 px (main). `lib-sale__img` width 267 px → clamp(267px, calc(40vw - 140px), 320px) (main): 320×240 at 1440, 267 at ~1000. Tablet/phone unchanged. Published to staging; Twin matches (@shell library.css tktall2).

## 2026-12-16 · Timeline gray bars + type pass 2; guide button Best Blue
- Theme variables (Designer): Timeline Bar #17191C dark / #E8EAED light; Timeline Ink light #101820 (dark #fff); Month Ink Idle dark 55 %; Month Ink 92 % dark / 88 % light.
- Styles: `lib-tl__name` letter-spacing 0, padding-top 1px; `lib-tl__today-label` letter-spacing .02em; `lib-guide__btn` color #003B95. Published to staging, checked dark/light, 360/375 phone.
- Commit d575a09 (NOT pushed yet): home.js wraps the month's year in `.lib-tl__yr`; home.css quieter year + antialiased timeline type on dark. Repin home.js/home.css after push.
- d575a09 pushed by Ramir; Home head home.css + footer home.js repinned @d575a09, published. Staging check: months "Dec <yr>2026</yr>", year 400 at 55 %, dark names antialiased, bars #17191C, no console errors. Designer canvas snapshot shows the gray bars and Best Blue "Open the guide" (months on the canvas keep their plain text; the year span is added by home.js).

- 2026-12-17: /products card images in the Pillows, Bases and Bedding lists rebound from Card image to Banner 5:4 (Designer, page 6b1474b62adf80329403c517); all 20 banner files byte-identical to imagine-art-gens *_5x4.jpg. Published to webflow.io.

- 2026-12-17: Body (All Pages) tag style background-color = Theme variable Frame (variable-c790da1e-…, #11171f / light #f1f4f8); overscroll no longer shows white. Published.

## 2026-12-17 · Toolkits panel as glass (Fiverr-style)
- Designer: new Theme variable Glass Edge (variable-7d7ad4bf-…; base rgba(255,255,255,.12), Light rgba(16,24,32,.08); was .22/.14 before "subtler stroke"); lib-tk border colour bound to it (was Frame Line); border width 0.5 px (hairline on Retina, his "lessen the stroke width a bit").
- home.css: lib-tk isolation; ::before Best Blue light behind the panel (inset -120px -14% -170px); ::after glass tint + 24 px backdrop blur; toolkit cards keep their solid ground + their own much fainter 1 px inset edge (white 6% / ink 5%).
- Less greyish, no blue: glass tint only white .02 → .01 (was .055 → .025; a navy try was rejected); toolkit cards' ground #0C0E11 in dark (was #0F1317).
- Background light subtler: core .24 (was .36), light theme .22 (was .32).
- 2026-12-17: home.css repinned @a63e8b0 (glass toolkits panel), published to staging; checked dark, light, 375 px. Second card kept #0F1317 in dark (older .lib-dyn+.lib-dyn rule wins) — fixed in d4d2509, waits on push.
- 2026-12-17: home.css repinned @16bb01e (softer card light, second card ground), published + checked. Glass Edge Light mode now rgba(16,24,32,.20) (was .08, invisible at 0.5 px).

## 2026-12-17: clean light-mode search + typed examples (Ramir: "Yes, add to staging")
- LIVE (variables, Light mode only): Composer Fill #fff; Composer Line Hover rgba(16,24,32,.20); Composer Pool A/B, Composer Haze, Aura A/A2/B/B2 all transparent (only Home's home.css uses them). Dark unchanged. = Twin's light option B.
- Committed bfe1739, waits on push: home.js typer (hint first, then 6 real Algolia searches typed, held, faded with the caret; pauses for keyboard focus and off screen; plain hint for reduced motion); home.css typer styles, icon Best Blue light / Good Blue dark, edge light 9 s. Tested by injection on staging 12-17 (light): types, fades, white card, no pools/haze.
- Examples changed 12-17 (Ramir): Midnight ICE king, mattress protector, WellFlex training video, MS600, ChiroPro queen, adjustable base.
- LIVE 12-17 @153f551 (home.css + home.js repinned, published): checked light (white card, grey caret, Best Blue icon, 9 s edge), dark (white caret, Good Blue icon, pools kept), 867 and 375 px (no clipping, no sideways scroll), no console errors.
- Designer caught up 12-17: new theme colour "Search Icon" (variable-94c3158d-…; base #A4C8E1, Light #003B95) bound to lib-hero__icon colour (Home only), published + checked. home.css still sets the same colours (harmless). The typer itself and the caret only exist on the live page (script); the canvas shows the plain hint, as intended.
- Glass toolkits panel moved into Designer 12-17 (Ramir: "push the glass toolkits panel to designer too"): elements .lib-tk__glow (abs, -120px/-14%/-170px, z -2, 4-stop halo + Good Blue pool) and .lib-tk__glass (abs inset 0, z -1, tint + backdrop blur 24px sat 1.2) prepended in .lib-tk (isolation isolate); theme colours Toolkit Halo/Mid/Low/Edge/Pool, Glass Tint Top/Bottom, Toolkit Card Edge (lib-sale-card inset 1px box-shadow); Toolkit Ground dark #0C0E11, Toolkit Glow dark .52, Glow Hi dark .24 (canvas only; home.css keeps the eased card light). home.css ::before/::after for these removed in the same change, so publish only after the push + repin.
- 12-17 fix (Ramir: "overall search bar height changes"): between examples the empty field fell from 24 to 18 px (caret height), so the bar shrank 6 px; .lib-typer now has a fixed line height. Waits on push.
- 12-17 fix (Ramir: "fix tracing in light mode"): after switching dark→light the Explore title went near-white on white, because home.js froze the load-time title colour into --tr-ink. --tr-ink now = var(--_theme---text) in home.css. Waits on push.
- LIVE 12-17 @87e0471 (home.css + home.js repinned, published): search bar steady at 124 px through the typing (also while empty); trace title white in dark, ink #101820 after switching to light; no console errors.
- Glass panel from Designer LIVE on staging (published by the forked session with home.css @87e0471, which includes 06392f2). Checked 12-17: dark (glow + glass layers, no ::before/::after, single 6% card edge, cards #0C0E11), light at 1440 (pale halo, white glass, ink 20% panel edge, 5% card edge), 288 px (no sideways scroll), no console errors.

## 2026-12-17: Explore group headings (Ramir: "looks good, go and push to staging")
- Designer only, no script change (= Twin 9282e01). Home `lib-wayz__list` (grid, 12 px gap) now holds h3 `lib-wayz__grp-h` "Learn", "Sell", "Market" before Products, Floor tools and Campaigns.
- Class `lib-wayz__grp-h`: Montserrat 500 17/24, letter-spacing -0.005em, colour Theme/Text (white dark, ink #101820 light); margin-top 20 px (small: 16 px), 0 on :first-child; margin-bottom -2 px.
- LIVE on webflow.io, checked 12-17: 24 px tall, 10 px to the card below, 32 px above Sell/Market (28 px at 375), aligned with the cards at 1440/820/375, no sideways scroll, no console errors. Same numbers as the Twin.

**Product pages in short laptop windows (2026-12-17, Ramir: "our product page is a bit cramped on smaller screens" / "Yes, add to staging"; LIVE on webflow.io 12-17 @27b094a, verified):**
- = Twin 0c49234. No Designer change (Designer has no breakpoints on window height). pdp/pdp.css, last block: from 1101 px wide the index and the right column never run past the window and scroll with a fade; up to 820 px tall a tighter layout (banner 52vh, index rows 32/28, right column 20vw, Firmness pictures 96 px, video title + training list 14 px). pdp/pdp.js part 11: data-more and the index following the section in view.
- Also fixed in pdp.js: "Show more" in the training list is a "#" link with no preventDefault, so it jumped the page to the top.
- Pins on the 4 product templates (Mattresses, Pillows, Bases, Bedding & Protectors): pdp.css + pdp.js @27b094abe0f68994a34206134a8cb6ccce99e155; pdp-laptop.css stays @9064fa0, shell @e2fe415.
- Tested against the live pages through a local proxy, before publishing: all 4 templates at 1440 x 700, Midnight ICE at 1280 x 690 and 1150 x 700, dark and light; 1440 x 900, 1728, 1024, 820 and 375 measure as before.

## 2026-12-18 · Vertical toolkit cards
- Ramir: "create a vertical version of these cards." / "let's add a bit more height to the cards." / "Yes, add to staging". Desktop (992 px up): the two sales side by side as portrait cards (name, ads, link + dates), 498 px tall at full width. Small screens: see the end of this section.
- Designer: new combo `lib-cal is-toolkits` on the cards' wrapper in lib-tk (grid, 2 equal columns, 8 px gap; medium: back to flex column, 12 px). lib-sale-card height auto, one column, rows auto auto 1fr, light centred at 50% 46%. lib-sale__name sides 32. lib-sale__img full width, 1.28, 24 px above and below (0 at medium), row 2. lib-sale__foot row 3, padding 0 32 32.
- home.css: eased blue light behind the ads (992 px up), tighter sides up to 1279 px, container query for narrow cards so the dates stay on one line, heading column at least 296 px from 1280 px.
- LIVE on webflow.io 2026-12-18: home.css pinned @52e806d (home.js stays @87e0471). Checked at 8 widths, dark and light; no console errors.
- Small screens (same day, "correct layout in smaller screens as well in prototype and webflow"): Designer medium = lib-tk one column, gap 24; lib-tk__head grid (title + line left, button right), padding 28 32 0; is-toolkits stays 2 columns; the cards keep their desktop values. Designer small = heading stacked (16 24 8), is-toolkits flex column, picture 16:9 without margins, foot 0 24 24. home.css: 600 to 767 px like tablet; light behind the ads at every size.
- Date row: the first lib-tag now holds the calendar icon (was a clock that home.css hid), the second lib-tag's icon is gone; the home.css rule that hid the first icon is removed.
- The canvas kept an old picture width until the page was switched and reopened (stale canvas, not a style problem).

**Breadcrumb size (2026-12-18, "slightly smaller"; LIVE on webflow.io):** page-crumbs__list main 14/22 px (was 15/22); medium and below stay 13/18. Designer only, no script change. Twin: css/webflow-sync.css.

**Explore cards scale up (2026-12-18, "add a gsap animation reveal for the learn sell market area" / "send to staging"):** library/home.js only, nothing in Designer. GSAP ScrollTrigger, plays once per load; `?wzrevbefore` = without. LIVE on webflow.io 2026-12-18: home.js pinned @4bfd328 (home.css stays @52e806d). Checked at 4 sizes, no console errors.

## Product page small section labels (2026-12-18)

Ramir: "Let's change up the typography of our eyebrows", then "Montserrat Regular", "increase the font size by a bit", "Yes, add to staging". Designer styles only, no script: `rail__label-small` and `overview-checks__label` are weight 400 (500 before) in the new Theme colour "Text Label" (#8b8d90 dark, #656b72 light; "Text Muted" before). Size stays on the Detail tokens, 13/18. All 35 product pages. LIVE on webflow.io 2026-12-18 21:04 UTC.

## 2026-12-18 · Home search as a card over the factory film
- Ramir: "turn our search bar into this sort of widget style" (contra.com), film outside the card, divider style for the updates, greeting top left, softer blur + subtle grain, taller hero, film opens on the foam block; "Yes, add to staging." Port of Twin css/hero-widget.css (final at 5eb5bba).
- Designer, Home: `lib-hero` > `lib-hfilm` (video `lib-hfilm__video` + `lib-hfilm__dim`) + `lib-hw` > `lib-hw__stage` (`lib-hw__grad` > `lib-hw__grad-a`, `lib-hw__grad-b`; the old h1 and lede) + `lib-hw__panel` (the old lib-composer and lib-hero__chips, moved, bindings kept). `lib-aura` is display none.
- New Theme colours: Search Card Ground / Edge / Line, Search Field / Field Line / Field Line Hover (dark + light).
- Film above and below the card, equal: 128 px desktop, 72 in windows up to 760 px tall, 80 tablet, 56 phone (lib-hero padding + the lib container's own top padding).
- home.css (last block): gradient drift, card edge line, blur 48/36/28 px, dim .30 to .52, grain .20, short windows, 13 px updates at 768 to 899 px. home.js (last block): clear 4.5 s, then .is-blur; pauses off screen; reduced motion = blurred still. `?hfilmat=sharp|blur` for stills.
- Film: library/factory-hero-1280.mp4 (30 s, 4.2 MB, no sound), never in Webflow Assets. Poster: asset 6b25c197978efa72eca1be0d.
- LIVE on webflow.io 2026-12-18: video src, home.css and home.js all pinned @9b9209c. Checked at 10 sizes (360 to 1728), dark and light; no console errors. Designer canvas not viewed (app not connected).
- Phones (small): greeting and lede centered, title text-wrap balance ("let's center our widget's text on mobile"). Designer only, LIVE on webflow.io 2026-12-18. The search field text stays at the start.
- Phones: lib-hw__stage padding 20/40 became 30/30, so the greeting is centered top to bottom too ("center center"). Designer only, published to webflow.io 2026-12-18.

## 2026-12-18 · Feel facts in brand blue, "Best for" on the Firmness rows
- Ramir: "highlighting these is probably a good idea with a good brand blue of ours. having best for language in the opening page is also a good idea", "Yes, add to staging". Port of Twin css/feel-blue.css (6d92b64).
- Designer, Mattresses template: `variant-card__text` > new `variant-card__fit` [data-fit] > `variant-card__fit-label` "Best for" + `variant-card__fit-value` [data-fit-sleepers], bound to Mattress Feels / Sleep positions. `feel-drawer__fit-value` and `feel-drawer__value` now use Theme/Accent (Good Blue dark, Best Blue light).
- Scripts: pdp.js 7b adds "sleepers" where the field leaves it out and hides an empty line; feel-drawer.css colours this feel's dot and number with Theme/Accent.
- LIVE on webflow.io 2026-12-18: pdp.js pinned @bd95fe2 on the 4 product templates (it loads feel-drawer.css from the same commit); pdp.css stays @27b094a, shell @e2fe415.

## 2026-12-18 · Home savings banner: button left, countdown right
- Ramir: "place contact sales rep on the bottom left, the time on the bottom right ... Mobile position is fine", then "add to staging, no need to brighten". Port of Twin 8b34a6e.
- Designer only, no script change: `lib-retail__foot` row-reverse (row at the small breakpoint), `lib-timer` justify-items end (stretch at small). LIVE on webflow.io.

## 2026-12-18 · Home updates row on the CMS
- Ramir (with the hero's updates row): "let's hook our recent updates to the cms."
- New collection **Updates** (6b25ccfde89606797180aa3c): Name (the text), Label (bold word in front), Link, Date (order only, newest shows), Show until (optional last day). First item: Direct Ship now includes LTL (slug direct-ship-ltl; its Date is the day it was added, not the announcement's date).
- Designer, `lib-hero__chips` = three lists: Sales / Sale type = Retailer, limit 1 (the Retailer sale line, name = Short name); Sales / Consumer (unchanged); Updates, Date newest first, limit 6 (`lib-chip` [data-lib-update] [data-lib-until], link bound to Link). The row wraps from 768 px up and long updates wrap on phones, so CMS text is never cut off.
- Scripts: home.js shows the newest update still within Show until, opens links to this site in the same tab, drops the link when there is none, and marks the first line shown (`is-first`, no divider); home.css follows.
- LIVE on webflow.io 2026-12-18: Home pins home.css + home.js @b0f3dd229d4ba735d51df576c4b408fbd1b79d62. Checked 375 to 1728, dark + light: one line from 768 px, stacked on phones, nothing cut off, sale links scroll to their cards, no console errors.
- Same day, Designer check: the Updates list had no sort saved (the first save reported success but did not keep it, later saves on that list were refused). Rebuilt the list (wrapper 5d7b8ba5-cd36-6b13-dfcd-42e49fb8e0ec, sort Date descending read back, limit 6), moved the same link in, removed the emptied first list, republished to webflow.io. Read list settings back after setting them.

## 2026-12-20 · Smaller type scale (Ramir: "Reduce our overall font size scale", Runway as reference; "Add to staging")
- Designer, LIVE on webflow.io (published 12-20): Type variables Page 28/34 (tablet 26/32, phone 24/30), Section 20/26 (phone 18/24), Card 16/22, Row 15/22 (phone 15/20), Text 14/22, Control 13/18; Detail 13/18 unchanged. 97 fixed sizes on classes one step down (44→32, 28→20, 20→16, 17→15, 15→14, 14→13; 13 and 12 unchanged), e.g. lib-hero__title 32/38, 28/34 medium, 24/30 small; lib-retail__title, lib-timer__n, lib-wayz__title 20; lib-tk__title, lib-sale__name 16; product-card__name 15; product-hero__title calc(1.09*clamp(26px,…,48px)), line 1.05×. Kept: sh-palette__input 16 px (iPhone zoom), pillar-card (section sample page). Checked staging 375/820/1440/1728, dark + light: sizes match the Twin, no side scroll, nothing clipped, no console errors.
- Scripts commit d5dff1a (pushed 12-20, pinned + published to webflow.io 12-20): shell.css (search results, account menu, drawer list), home.css (toolkit tags, 992–1279 toolkit titles 15/20), products.css (list-view names 15), dialogs.css (compare 14), layer-drawer.css (card names 14), pdp.css (short-window overview 13). Pinned @d5dff1ab087b9b1fbf053b8c1bdaeb49144ab8af: shell.css on all 18 shell pages (shell.js stays @e2fe415), home.css on Home (home.js stays @b0f3dd2), products.css on Products (products.js stays @9bd14ca), pdp.css + pdp.js on the 4 templates (pdp.js loads dialogs/layer-drawer/lightbox/feel/size drawer CSS+JS from its own commit, so they all come from d5dff1a; only dialogs.css and layer-drawer.css changed). find-specs.css/js and pdp-laptop.css unchanged. Checked live: every file loads from d5dff1a, Home tags/menu 13, list names 15, no console errors, no side scroll.

## 2026-12-20 · Home type step + bigger product subtitle (Ramir: "the home page I believe we should treat a bit differently", "increase this though for the product page"; "Add to staging")
- Designer, LIVE on webflow.io (published 12-20), Home-only classes (checked: none on Products, Downloads, Find Specs, /welcome): lib-h2 + lib-guide__title + lib-retail__title 24/30 (medium 22/28, small 20/26; lib-h2 and lib-guide__title no longer bound to the Section variable); lib-wayz__title 24 lh 1.2 (medium 22/28, small 20/26); lib-timer__n 24/28 (small 20/24); lib-retail__list 16/26 (small 15/24); lib-tk__title 20/24 (medium 18/24); lib-sale__name 18/24 (medium + small 17/22); lib-wayz__grp-h 16/22; lib-wayz__name 15/22; lib-strip__title 16/22 (was the Row variable). product-hero__kicker 18/26 -0.01em (small 16/22), then "make this a bit smaller": 17/24 (small 15/22), published 12-20. Greeting stays 32. Checked 1440/768/375: matches the Twin (@10d729b), no side scroll, no console errors.
- Scripts commit 07b392c (pushed 12-20): home.css 992-1279 px .lib-tk__title 15/20 -> 17/22. Home now pins home.css @07b392cf705c33f8a5d0e086923a30293e529004 (shell.css stays @d5dff1a, home.js @b0f3dd2); published, checked at 1100 px: 17/22, not clipped, no console errors.

## 2026-12-20 · Typography parity with the prototype (Ramir: "I'm sensing the prototype's typography is better than the actual webflow ones. apply the fix.")
- Measured Home + Midnight at 1440 in both. Sizes/weights already matched; the real gap was smoothing: the prototype draws ALL dark-theme text antialiased (library.css body rule), staging had it only on a few cards (Home) and nowhere on product pages (125 of 128 PDP text elements differed). Montserrat metrics identical (Adobe Fonts 9.001 locally vs Google Fonts on staging: canvas widths equal to 0.1 px), so the font file isn't the cause.
- Fix: shell/shell.css @895113c `html:not(.theme-light) body{antialiased}` — pushed 12-20; shell.css pinned @895113c35dd23c1d231b0fafa3d5fa825539f388 on all 18 shell pages (other pins unchanged), published. Checked: Midnight dark 152/152 text elements antialiased, Home dark 102/102, light mode body auto (hero still antialiased), no console errors. Light mode unchanged (auto), as in the prototype.
- Designer, LIVE 12-20: sh-search__placeholder lh 14.4 -> 16px; lib-strip__line lh 18 -> 20px.
- Left as is: small PDP spacing differences (rail label -0.07 vs -0.065 px, layer names lh 20 vs 21) — PDP called "perfect".
- Typer colour (12-20, "make the search typer text match the prototype"): home.css @7699a26 .lib-typer__text 72% white dark / #5d6b7c light (was #A1A1A2 / #4F5A66); size/weight/spacing already matched. Pushed; Home pins home.css @7699a2633e1977c7075944baca0b2090c10e89db, published 12-20, checked: dark rgba(255,255,255,.72), light #5d6b7c, no console errors.

## Light-mode icons on product pages (2026-12-20) — LIVE on staging (pdp.css @ce512cb on the 4 templates, published 12-20)
- Designer (published 12-20): each of the 4 product templates (Mattresses, Pillows, Bases, Bedding) has a second image in `.icon-set__art`, classes `icon-set__icon icon-set__icon--lm`, bound to Features "Icon light"; the combo is `display: none` in Designer, so nothing changes until pdp.css is pinned.
- pdp.css ce512cb: `.theme-light` hides the dark image and shows the --lm one; `.theme-light .download-card__thumb` gets the full gradient (#003b95 → #5e8ab4 → #a4c8e1). Dark mode unchanged.
- Verified 12-20: light = Icon light files on Midnight ICE, Harmony Cool, Super Cooling Protector, MS600; footer thumbs full gradient; dark unchanged (dark icons, half-clear thumbs).
- Twin: css/webflow-sync.css light thumb = full gradient (2614d43); its highlights already used lm/ icons.

## Home search: only the entry is typed (2026-12-20) — LIVE on staging
- home.js + home.css @7bf4e9b pinned on Home (port of Twin @875d349): Try “ ” stays (lib-typer__pre / __post), only the words between the quotes type; between examples only the words fade (is-gone). The plain hint still opens the cycle and fades out whole.
- Verified 12-20 in dark and light: sequence Search… → Try “Midnight ICE king” → mattress protector → WellFlex training video …; no console errors.
- 12-20 later, LIVE @76e8d29 (Twin @2c45616): entry, caret and closing quote fade out together (is-clearing; caret has its own lib-caret-out / lib-caret-in animations, since dropping the blink alone made it vanish at once); held line 2.25 s; no caret on the opening hint (`.lib-typer:not(.has-try) .lib-typer__caret{visibility:hidden}`). Verified on staging: no console errors.
- 12-20, LIVE @091bdaf (Twin @7aa4d9d): Home Explore at 992-1299 px (rail compact) = header on top (not sticky), cards two across, group headings span both; lives in home.css (no Designer breakpoint at 1300). From 1300 px Designer's sticky split stands. Verified 1280 + 1440 on staging, no console errors.

## 2026-12-21 · Brand home + shell — LIVE on staging (/brand, page 6b18801a683f555919f61d1c)
- Built in Designer: side index, crumb switch, hero, 4 card groups, page list sheet. Head: shell.css @895113c, brand.css @464318a. Footer: brand-live.js + brand.js @464318a38484b0c6c1b702fa54f160768aa602a6, then shell.js @e2fe415.
- 12-22: hero phone lift. Films now @837202d9dc3d52b3e0c24a8db8bf75a77c982eee (child of a8cdad6, built with git mktree + commit-tree, joined by fc4f804); /brand footer pins brand.js @be868d1 (only the film address changed), brand-live.js stays @464318a. Verified live 12-22.
- (Earlier) Films @a8cdad6a8dda1f30d880d988db6d8627d7cb7ea7, a films-only commit joined to main with `merge -s ours`: jsDelivr answers 403 for any version over 50 MB (main was 54, now 37). New films = a new films commit + a new address in brand.js. After a push, check EVERY file, not one.
- Topic pages not built: cards do not link, index names jump to their card, Brand assets goes to the /downloads placeholder.
- HTML builder traps found after the first publish: (1) combo rules it cannot place become bare site-wide rules (`.is-next`, `.is-current`, `.is-first`, `.is-dark`), which touch other pages: after every build, search the published CSS for selectors starting with a bare `.is-`; (2) a box holding only spans is saved as the text ##INLINE0##: use text blocks, and search the published page for INLINE; (3) a link holding a span becomes a Button (`w-button`): put a div inside for a link block.
- update_style / remove_style with only the last class name hits the first combo with that name: always give parent_style_names.
- Checked live: 1440x700 dark, 1726 dark, 1200 / 820 / 390 light, films, index search, page list, no console errors, no side scroll; Home's month and the product photo viewer's next arrow unaffected.

## Training card (2026-12-22)
- Play button (`.overview-video__button`) removed in Designer on all four product templates (Mattresses, Pillows, Bases, Bedding). LIVE on webflow.io 12-22.
- Trainings CMS: field `length` renamed "Training time" and now holds the time to finish the training ("8 min"); new field `video-length` keeps the real video length. PLACEHOLDER values = video length + 5 min, rounded up; 5 min where there's no video. Replace with real times once the Training pages exist.
- pdp/pdp.js @07cd0e4: copy-page text says "(training, about 8 min)", card label "Open the training: …, about 8 min". Pushed; all four product templates' footers pin pdp.js @f003c2f (was d5dff1a; shell.js unchanged @e2fe415). LIVE on webflow.io 12-22, verified.

## 2026-12-22 · Light shell grey + dark sale cards in light mode
- Ramir: "use a better shell color for light mode" (reference sidebar) / "let's also roll with the dark version of these even on light mode." / "then you can push to staging."
- Designer (Theme collection, Light mode): Frame #f1f4f8 → #f6f6f8, Rail Current rgba(16,24,32,.07) → #eaeaee, Rail Rule rgba(16,24,32,.07) → #eeeef0. Published to webflow.io 12-22, checked: rail + top bar #f6f6f8, current pill #eaeaee. Dark unchanged. = Twin 661632d.
- home.css 56f9ad8: in light mode the two Home sale cards use their dark look (Theme colours reset to dark values on the card, dark ground + Best Blue light, white text, faint white edge). Tested on the live page by injecting the rules: every computed colour in light matched dark. Pushed; Home head repinned home.css @56f9ad8 (home.js stays @76e8d29), published 12-22. Checked live in light at 1440: both cards #0C0E11, name white, dates white 92 %, link line white 45 %, no console errors. = Twin d5f06e9.
- Light text in Runway's slate tones (Ramir: "Put on staging", = Twin d01e55d), Designer Theme colours, Light mode: Text #101820 → #31323e, Text Read #3d4453 → #484a58, Text Muted #4f5a66 → #5f616f, Text Muted Frame #46505c → #484a58, Icon Muted → #5f616f, Nav Idle → rgba(49,50,62,.78), Timeline Ink → #31323e, Month Ink → rgba(49,50,62,.88), Month Ink Idle → rgba(49,50,62,.5). Text Lede and Text Label unchanged; colours written in scripts unchanged. Published 12-22, checked Home and Midnight ICE in light at 1440 × 700: headings, rail and body #31323e, breadcrumbs #484a58, sale cards still white text; no console errors.

## 2026-12-22 — shell.css @89b45b3 on all 18 shell pages (published webflow.io)
- Repinned shell.css 895113c -> 89b45b328507baf5a65ddb75644005ec840008a5 in the head code of all 18 shell pages (Home, Find Specs, Products, Brand, 6 rail placeholders, 4 account placeholders, 4 product templates). Only the hash changed.
- Desktop only (1101 px+ Brand/Find Specs, 1300 px+ product pages): 24 px outer gutters; Brand + product index 24 px from rail and 24 px from panel; search box, breadcrumb text and panel share one left edge (324 px at 1440); logo/account line up with the panel edges. Tablet/phone untouched (verified 768 + 375).
- Light mode site wide: icon rail = frame #F6F6F8; current rail pill and index row #EAEAEE (Runway).
- Training layout work is Twin-only (main-2026-12-22); staging /training placeholder gets only the rail colour.
- 12-22 later: gutters closed up 24 -> 20 px (Ramir: "close up the padding by a tiny bit"). shell.css @5fa5c8edcebac5cd8ee493a043019db94fa33c1c pinned on all 18 shell pages, published webflow.io. At 1440: index 84..304, search/crumb/panel 324, panel right = viewport - 20, logo 84. Tablet/phone unchanged.
- 12-22 final: gutters 16 px (Ramir: "let's try 16" → "Keep, put on staging"). shell.css @b77ece01adfefe898e8e04e63d6eb87311810861 pinned on all 18 shell pages in Designer, published webflow.io. At 1440: index 80..308, search/crumb/panel 324, panel right = viewport - 16, logo 80. Tablet/phone unchanged.

## 2026-12-23 — Designer brought up to date with Twin (lines + lineup button)
- Bound to Rule Inside: inside__list (bottom), inside__item, compare__cell, compare__row-label (top). Pillow "What's inside" rows and the Bases/Bedding compare tables now use the quieter inside line, like Twin.
- Bases template head: temporary <style> giving .features__list li the inside line. pdp.css carries the same rule from f39f53a (unpushed); drop the <style> when pdp.css is repinned.
- New Theme variable "Card Button" (--_theme---card-button): clear in dark, #F6F6F8 in Light. Bound to lu-more__sum background ("What sets each apart" button). Twin: same fill in css/lineup-summary.css.
- Published; checked Midnight ICE (light #F6F6F8, dark clear) and MS300 lines (#1A1B1D dark).

## 2026-12-23 — Products toolbar wrap + Bases pdp.css repin (after Ramir's push to e5c59ed)
- Products page head: inline <style> so a toolbar too narrow for one row puts Sort and Gallery / List on their own full-width row (Sort left, switch right); bar container query 430 px (540 px with Clear filters showing), switch padding 8 px under 320 px. Same rules in library/products.css @71bf7b9 (unpushed): repin products.css there and drop the <style>.
- Bases template head: pdp.css repinned ce512cb → f39f53a; the temporary features-line <style> removed.
- Published; checked /products at 360–1440 (two rows under ~420 px, nothing past the edge) and MS300 features line #1A1B1D.
- (after Ramir's push of 71bf7b9) Products head: products.css repinned d5dff1a → 71bf7b9, the temporary toolbar <style> removed. Published; /products checked at 360/390 (two rows), 768/1440 (one row), nothing past the edge.

## 2026-12-23 — No Ecommerce Guide named as a source on screen (Ramir: "remove ecommerce guide mentions as well")
- Hidden in Designer: drawer__source (Mattresses size drawer), spec-dialog__source (Mattresses, Pillows, Bases, Bedding), specs__source + specs-drawer__source (Find Specs).
- Pillows size drawer line now "The bed is the standard US size." (was "Box weight: MLILY 2026 Ecommerce Guide …").
- Scripts @189ec4a (unpushed): pdp.js copy footer no longer names the guide; find-specs.js copy "Source:" line dropped, empty-cell title "Not listed". Repin pdp.js (4 templates) + find-specs.js after the push.
- Kept: the Ecommerce Guide page itself, its rail link and the Home banner (a 3.0 tool, not a source note).
- 12-24, LIVE on webflow.io (Designer only, no script change; = Twin @170756e + 6ba35b8 + next): Home Explore centred from 992 px. lib-wayz block, 176 px above (medium 128, small 80); lib-wayz__head static, centred, max 64ch, 40 px under; title 28 px with auto side margins (home.css trace makes it fit-content); lede 16 px, max 56ch, centred, text-wrap balance; lib-wayz__list two columns, gap 16; grp-h spans both; Learn (grp-h:first-child + lib-wayz__card.is-feature) 75 % wide, justify-self center. Medium resets: left, margins 0, max none, title 22, lede 14, one column, widths auto. Retailer card: lib-retail__title 28/34, lib-retail__list 18/28 on desktop (medium list 16/26). Checked 1440/1726, 1175, 768, 375, dark + light; no console errors. Leftover: home.css 992-1299 block still sets .lib .lib-wayz__head margin-bottom 28px (Designer 40); drop that block at the next home.css push.
- 12-24, LIVE on webflow.io (Designer): toolkits header lib-tk__title 22/26 and lib-tk__line 14/21 on desktop (medium line 13/20; home.css keeps 17/22 + 13/20 at 992-1279); button unchanged. = Twin @0e81c9c. Checked 1440, 1100, 768.

**Ecommerce Guide reveal + poster, grey lineup button (2026-12-24, Ramir: "everything looks solid, push to staging, and update the webflow designer"):**
- Designer, LIVE on webflow.io: Theme "Card Button" dark (base) = #15171A (was clear; Light stays #F6F6F8). New Theme colour "Card Button Hover" (--_theme---card-button-hover) #1B1E22 dark / #EFEFF2 light. Checked on Midnight ICE: dark rgb(21,23,26), light rgb(246,246,248). Twin @e8ac460.
- Scripts @459af2b (NOT pushed yet, Ramir pushes): library/home.js Ecommerce Guide banner reveal (Twin f4d2c97; ?guiderevbefore), pdp/pdp.css lineup hover reads Card Button Hover (until then staging hover is the old translucent Hover, a little darker than the fill), library/home.css 992-1299 Explore head margin-bottom 28 -> 40 (the logged leftover), library/ecommerce-guide-film-poster-start.jpg = first frame of ecommerce-guide-film-1440.mp4 (plain blue).
- After the push: repin home.js + home.css on Home and pdp.css on the product templates to 459af2b; upload the poster from jsDelivr as a Webflow asset and set it as the guide video's poster (d355f64d-...4167), replacing 6b204e40ec22fe552b5eb687 (a mid-film frame with the headline, which flashed before the film started); publish.
