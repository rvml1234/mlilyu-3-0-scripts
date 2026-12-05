# MLILY U 3.0 scripts

Page scripts for the MLILY U 3.0 Webflow site, served to Webflow through jsDelivr.

- `section-1/`: Section sample 1, the Learn / Sell / Market cards.
- `section-2/`: Section sample 2, the Midnight scroll section.
- `pdp/`: the product page template (Mattresses).
- `shell/`: the 3.0 shell (top bar, menus, Mattress index).
- `find-specs/`: the Find Specs page and its data.
- `library/`: the dashboard (`/home`; it was `/library` until 2026-12-04).

Each Webflow page loads a fixed version, so a change only goes live when the page is pointed at it:

    https://cdn.jsdelivr.net/gh/<account>/mlilyu-3-0-scripts@<commit or tag>/section-1/<file>.js

No keys, passwords or private data go in this repository: it is public.

## On the MLILY U 3.0 site

- Section sample 1: https://mlily-u-3-0.webflow.io/section-sample-1 loads `section-1/stage.css` (head) and `section-1/card.js` (footer).
- Section sample 2: `section-2/scenes.css` (head); GSAP 3.12.7 + ScrollTrigger (cdnjs), `section-2/vendor/lenis-1.1.5.min.js`, three.js r147 (jsDelivr npm) and `section-2/scenes.js` (footer). The scroll frames' address is the canvas's `data-src` in the page markup.

Pages always point at a full commit hash. Don't request a commit's files on jsDelivr before it is pushed: jsDelivr caches the "not found" for that address.

## Product page (Mattresses template, 2026-11-17)

`pdp/pdp.js` and `pdp/pdp.css`: the behaviour of the Webflow template page `/mattresses/[slug]`, the same as the prototype
(mlilyu-3-0-shell). The page reads correctly without them; they add:

- ® marks at 60 %, raised (`.reg-mark`)
- Actions row: Find Specs and Compare open their dialogs, Photos and Layers scroll to their section (keys S, C, P, L). At 1100 px and under, Compare, Photos and Layers sit in the More menu (`page-more`, `data-more-toggle`, `page-more__menu`, `page-more__item`). Copy page has its own menu (`page-copy__menu`, `data-copy-page`): page text, Markdown in a new tab, listing copy, and copying the page before opening a blank Claude or ChatGPT chat or the Cursor app. No AI service is called.
- Copy page: copies the page as Markdown, built from what the page shows
- Training: checklist collapses to two rows with a fade and "Show more"; the card fires a `video-open` event (no player yet)
- Photos: Swiper 11 (endless, free drag with momentum, arrows, keyboard) on the Webflow list itself. A photo opens the lightbox at that photo and "View all photos" at the first. The lightbox is built in Designer on the Mattresses and Pillows templates (the "Photo lightbox" Modal, classes `lightbox__*`, always dark; its thumbnails are a Collection List of the same Photos as the strip, same filters and order, each item with `data-kind` bound to Photos > Kind); the strip photos and "View all photos" are its show links. `pdp/lightbox.js` + `.css` add the behaviour only, loaded on the first hover, focus or click of the strip: which photo, "Photo n of N", the caption, arrows / keys / thumbnails / swipe with a cross-fade, the All / Studio / In a room filter (only when a page has both kinds), and Download all (one ZIP built in the browser: `mlily-<product>-photos.zip`, files numbered and named from their alt text).
- Layers: the feel toggle fades (out 0.14 s, the other feel's rows in 40 ms apart; instant with reduced motion) from the first feel's rows (list filtered "First feel" on) for the other feel's (`.layers__alt`). Each layer name is the show link of the layer drawer, built in Designer on the Mattresses template (the "Layer drawer" Modal, classes `drawer__*` + `layer-drawer__*`: a Collection List of Mattress Feels filtered to the current mattress, one panel per feel with two nested lists of the feel's "Layer rows", limit 20: the stack (Layer > Layer image) and the details (Layer > Name, Kind, Description, Source page; the mattress; the thickness)). `pdp/layer-drawer.js` + `.css` add the behaviour only, loaded on the first hover, focus or click of the rows: which layer, "Layer n of N" with previous / next, the arrow keys and the bands, the stack to scale with the thickness tag, "Both" / "1.0 only", and "Also in" plus the MLILY mattress count, read from the other mattress pages' own layer drawers.
- Firmness (2026-12-01): a row opens the feel drawer (mattress pages only). The drawer is built in Designer on the Mattresses template (the "Feel drawer" Modal, classes `drawer__*` + `feel-drawer__*`; a Collection List of Mattress Feels filtered to the current mattress, one panel per feel, with nested lists from the feel's own multi-reference fields "Layer rows" and "SKUs", limit 20 because nested lists otherwise stop at 5; each Firmness row is its show link). `pdp/feel-drawer.js` + `.css` add the behaviour only, loaded with the layer drawer on the first hover, focus or click of the rows: which feel, "Feel n of N" with previous / next and the arrow keys, "Best for … sleepers", the dots on MLILY's 7-step scale, the layer count, MSRP "$1,999", hiding empty sections, a layer opening the layer drawer in its place (on that feel), and "Compare the feels", which closes it and scrolls to that section. When SKUs or layer rows change in the CMS, update the feel's "SKUs" / "Layer rows" fields too.
- Drawers (2026-12-01): the size and feel drawers share the classes `drawer` and `drawer__*` (bar, crumb, icons, scroll, head, title, meta, sections, notes); their slide in and out lives in `pdp/pdp.css` "Drawers".
- Sizes (2026-12-01): on mattress pages each Sizes chip opens the size drawer. The drawer is built in Designer on the Mattresses template (the "Size drawer" Modal, classes `size-drawer__*`; "All sizes" is a Collection List of the Mattresses field `size-table`; the chips are its show links; the sleeper photo is the Webflow asset size-drawer-sleeper.webp). `pdp/size-drawer.js` + `.css` add the behaviour only, loaded on the first hover, focus or click of the chips: the chip's size, "Size n of N", previous / next and arrow keys, row picking, the to-scale drawing (mattress from the row's measurements, standard US size where a row has none; standard pillows; the 5 ft 6 in sleeper; Split Head King's 34 in head split, mlilyusa.com: "divides only the top 34 inches"), the hover outline, the slide in and out, and MSRP formatting.
- Common questions: "Show all N questions" swaps the first five (list limit 5) for the full list (`.faq__extra`, `data-faq-all`)
- Pairs with: mlilyusa.com links open in a new tab; the arrow shows only on those (CSS on the link)

`pdp.css` also carries the rules Webflow's API can't express as classes: children of the FAQ Rich Text answers and the
link-based arrow. Load order on the template page (Page settings, custom code):

    head:   https://cdnjs.cloudflare.com/ajax/libs/Swiper/11.1.14/swiper-bundle.min.css
            https://cdn.jsdelivr.net/gh/rvml1234/mlilyu-3-0-scripts@<commit>/pdp/pdp.css
    footer: https://cdnjs.cloudflare.com/ajax/libs/Swiper/11.1.14/swiper-bundle.min.js
            https://cdn.jsdelivr.net/gh/rvml1234/mlilyu-3-0-scripts@<commit>/pdp/pdp.js

Hooks it relies on (Webflow class names): `pdp-page`, `photo-strip__slide[data-kind]`, `page-action` + `data-action`, `page-copy__main`, `overview-video`,
`overview-checks` / `__list` / `__item` / `__text` + `data-checks-more`, `photo-strip` / `__track` / `__item` / `__nav--prev|next`,
`layers__feel`, `layers__lists`, `layers__alt`, `faq__lists`, `faq__extra`, `data-faq-more`, `pairs__card` / `__name` / `__ext`.
Test locally: save the published page as `pdp/_test.html` with these four files added, and serve the folder (not committed).

## Product page (Pillows template, 2026-11-18)

The Pillows template loads the same `pdp/` and `shell/` files as Mattresses. `main.pdp-page[data-product-kind="pillow"]` switches the page links, labels, Compare rows and specs to pillows. The two collection cards use `[data-pillow-card]` (`data-slug`, `data-order`), What's inside markers use `[data-inside-mark]` (`data-x`, `data-y`), and the Sizes list doubles as `[data-pdp-skus]`. In Webflow, four lists need the current item set in Designer: Highlights (source Badges of Current Pillow), Sizes (Pillow = Current Pillow), Photos (Pillow = Current Pillow) and Common questions (source FAQs of Current Pillow).

## Shell (top bar + Mattress index, 2026-11-17)

`shell/shell.js` and `shell/shell.css`: the behaviour of the Webflow shell (`header.sh-top`, `aside.side-index`), the same as the
prototype (mlilyu-3-0-shell: js/shell.js, js/side-index.js, data/nav.js). Webflow draws the bar and the index; the script adds:

- Links: library routes from the 3.0 sitemap (Draft E: /library, /library/products ...); each mattress link from the index item's `data-slug`
- Search: a real field in place of the placeholder, ⌘K / Ctrl K to focus (from anywhere, even another field; was "/" until 2026-12-03), local results (mattresses, then pages), arrows + Enter, Esc.
  The key cap (`sh-kbd` in the Shell top bar component) reads ⌘K in Webflow; the script sets Ctrl K on other platforms.
  Algolia test (2026-12-01): with `window.MLILY_ALGOLIA` set in the site head code, products and SKUs of every category come from Algolia and the pages stay local; see `algolia/README.md`.
  Before typing (2026-12-01): clicking or tabbing into the field opens suggestions: Recent (the last results opened, kept in this browser as "mlilyu-search-recent"), this page's products, then Find Specs. Nothing is highlighted, so Enter on an empty field does nothing.
  Under 992 px the search icon opens it as a panel under the bar.
  Bigger, centred, thumbnails (2026-12-02): in the Shell top bar component the search box sits between `sh-top__start` and `sh-top__end` (both flex 1 1 0, so the
  field is exactly centred when there is room), `sh-search` is flex 0 1 560px (min 280px) and `sh-search__box` 44 px tall. Product and SKU rows show an 88 px
  thumbnail (Webflow assets `mlily-search-thumb-<key>.jpg`, listed in `tools/search-thumbs.json`); pages keep their icon. Algolia records carry the thumbnail as
  `image`; the suggestions before typing and Recent read `shell/search-thumbs.json` (page path -> thumbnail). Both are written by `tools/build-algolia-records.py`.
- Menu drawer (☰), account menu, tooltips on the icon buttons
- Theme button: pressed state and saved choice only (the light theme isn't built in Webflow yet)
- Mattress index (992 px and up): the sections move under the current mattress, jump under the bar, follow the scroll; its search
  filters mattresses and sections; "/" focuses it (not while typing; was ⌘K / Ctrl K until 2026-12-03, Ramir: "k command to the top and / to the left nav").
  Its key cap (`side-index__kbd`, one per product template) reads "/".
- Tablet and phone: a bar under the top bar once the title has scrolled past, with two dropdowns (switch mattress, jump to a section)

Load order on the template page: `pdp/pdp.css`, `pdp/pdp-laptop.css`, then `shell/shell.css` in the head; `shell/shell.js` in the footer after `pdp/pdp.js`
(`pdp-laptop.css` is generated: after changing tablet styles in Webflow and publishing, run `python3 tools/build-laptop-css.py`)

Find Specs and Compare on product pages (2026-12-01): both dialogs are built in Designer on the Mattresses and Pillows templates (the "Find Specs dialog" and
"Compare dialog" Modals, classes `spec-dialog`, `spec-dialog__*`, `compare-dialog__*`; Compare adds the `is-compare` combo); the Find Specs and Compare buttons are
their show links. On mattress pages the Find Specs table is the page's own SKU list (`[data-pdp-skus]`, moved into the dialog), so Copy page and the table read one
list; on pillow pages it is its own SKUs list (filter Pillow = Current Pillow), because the pillow SKU list is also the Sizes chips. `pdp/dialogs.js` + `.css` add
the behaviour only, loaded on the first hover, focus or click of a button: the feel chips, "$1,999" / "—" / "One size", the Check tag, a row's detail, the copy
buttons and Copy table; Compare's picker (from the side index) and its side by side table, read from the other product pages.

Find Specs page (`/find-specs`): built in Webflow on `specs-*` classes. The header, tabs, filters, column headers, rows, details panel and footer are native elements. Each tab is a `[data-specs-panel]` with its own filters, `.specs-grid` table and SKU Collection List, and all five stay visible on the Designer canvas. `find-specs/find-specs.js` adds behaviour only (search, filters, sorting, grouping, columns, selection, details, copy and CSV) and `find-specs/find-specs.css` holds the states it switches, including showing one tab at a time. Load `shell/shell.css` + `find-specs/find-specs.css` in the head and `shell/shell.js` + `find-specs/find-specs.js` in the footer (same commit hash). Filters are kept in the address (`?type=&product=&feel=&build=&size=&q=`). Webflow classes are site-wide, so these names stay different from the product dialogs' `spec-dialog__*`.

The Find Specs modal and Copy page on mattress pages read the template's hidden SKU list (`[data-pdp-skus]`, one `[data-product]` row per SKU with `[data-sku-field]` values). In Webflow that Collection List is filtered by Category = Mattress and Mattress = Current Mattress.
(same commit hash). `pdp.js` asks the shell for its jump offset (`window.MLILY_SHELL.jumpOffset()`), 16 px without it.

Hooks: `sh-top`, `data-sh-menu`, `sh-home`, `page-crumbs__link`, `data-sh-search-box` + `sh-search__placeholder`,
`data-sh-search` (the icon), `sh-util` + `data-sh-link`, `data-sh-theme`, `data-sh-account`, `side-index`, `data-sh-index-search` +
`side-index__placeholder` + `side-index__kbd`, `side-index__product` + `data-slug` / `data-sub`, `side-index__sections` /
`side-index__section` (href `#<section id>`), `product-hero__title`, and `data-wf-item-slug` on `<html>` (Webflow's own).
Test locally: save the published page as `_shelltest.html` at the repo root with the jsDelivr links pointed at the local files,
plus the two shell files, and serve the folder (not committed).

## Class names (BEM, 2026-11-17)

Webflow classes and these files use the same names. Renamed from the prototype names:

| Was | Now |
|---|---|
| `sample`, `cards-row`, `card`, `card__*` | `pillars`, `pillars__row`, `pillar-card`, `pillar-card__*` |
| `scenes`, `scenes__*` (`scenes__seg`) | `store-scroll`, `store-scroll__*` (`store-scroll__segment`) |
| `shade`, `shade--left/bottom/floor/photo` | `scene-panel__shade`, `scene-panel__shade--*` |
| `floor-wrap`, `floor`, `floor__plate` | `floor-plan`, `floor-plan__plane`, `floor-plan__plate` |
| `sr-only` | `u-sr-only` |

New classes on elements that were styled by tag: `scene-copy__title` (h2), `scene-copy__text` (p), `medley__img`, `floor-label__img`, `intro-line__inner`; the page's `<main>` is `page-main`.
Classes the scripts draw inside the card pictures (`board__*`, `ui__*`, `doc-*`) and the `data-*` hooks are unchanged.

## Images: Webflow Assets vs this repo (2026-11-17)

**Rule:** every image a person places, swaps or writes alt text for lives in **Webflow Assets**. Files only code reads stay **here**:
the 241 scroll frames (numbered addresses; Webflow puts a random ID in front of every file name), the 3D floor textures and bed
covers (section-2/assets), and the pieces card.js draws the card pictures from (section-1/img).

**Webflow Assets folders** (file each image by what it shows, not where it is used, so one photo serves every page):

```
01 Brand        logos, wordmarks, lockups
02 Products     Mattresses / Bases / Pillows / Toppers (more lines as needed), then one folder per product
03 Lifestyle    rooms and people not tied to one product
04 Sections     art made for one component only: Pillars, Store scroll
05 Pages        one-off page images (social share images, page heroes)
06 Icons        feature and category icons
99 Stand-ins    stock or placeholder images still to be replaced
```

**File names:** lowercase, words joined by hyphens, no dates or version numbers. Name the file before uploading: a rename in Webflow
changes only the name in the panel, not the image's web address.

- Product: `mlily-{product}-{shot}-{nn}`, e.g. `mlily-midnight-ice-1-0-lifestyle-01.webp`. Shots: silo, lifestyle, detail, layers, cutaway, front, side, top.
- Section-only art: the component's class name first, e.g. `store-scroll-label-new-model.webp`.
- Icons: `icon-{meaning}.svg`, e.g. `icon-10-year-warranty.svg`.
- Stand-ins: `standin-{source}-{subject}`, e.g. `standin-pexels-8730014-associate-tablet.jpg`.
- Formats: webp for photos (2400 px long edge full-screen, 1600 px for cards), svg for logos and icons. Alt text on the asset; leave it empty for decorative images.

## Light theme (2026-12-01)

Ramir: "Build the light theme in Webflow." Dark stays the default.

- **Webflow:** a **Theme** variable collection (CSS names `--_theme---page`, `--_theme---text` ...) with a Dark base mode and a **Light** mode. The product templates, the shell and Find Specs use these variables for every colour that changes with the theme (187 style states rebound from the old dark-named palette variables and literal colours). Colours that stay the same in both themes keep the palette (the banner title, video badge and tag, photo-strip arrows, Best Blue pillars, white photo plates, gold markers).
- **The switch:** the class `theme-light` carries the Light mode. Each page's head code adds it before first paint when `localStorage["hvk-theme"]` is `"light"` (or `?theme=light`); the shell's theme button toggles it and saves the choice (`shell/shell.js`, section 5).
- **Logo:** the Shell top bar component has a second (blue mark, ink "University") image of each, with the `is-light` combo; `shell.css` swaps them.
- **Script CSS** (`shell.css`, `pdp/dialogs.css`, `pdp/pdp.css`, `find-specs/find-specs.css`, ): their tokens point at the Theme variables, with the dark values as fallbacks. The lightbox stays dark in both themes.
- **Banner, both themes** = the prototype's "C: clear": the 35 % veil is the `Banner Veil` variable (clear), and the wash's colour stops are the `Banner Wash` / `Banner Phone` variables (a short shade behind the name), drawn in `pdp/pdp.css` (Webflow's API stores a gradient only with plain colours). Both modes hold the same values.
- **Banner corners** (2026-12-03, Ramir: "Add the corner edging on the top for the hero banner"): the breadcrumb row (`page-crumbs`) no longer overlaps the banner (Webflow margin-bottom 0, was -8 px), so the banner's rounded top corners show. Behind them the panel's top 96 px takes the `Frame` tone, drawn in `pdp/pdp.css` (`page-panel`, from 1101 px) and `find-specs/find-specs.css` (`find-specs__panel`, from 992 px), for the same API reason as the banner wash.
- **Panel edge that stays while you scroll** (2026-12-03, Ramir: "maintain the curve as we scroll down as well", then "add this sort of shadow the way runway does it"): the page panel (`page-panel`, `find-specs__panel`) gets Runway App Studio's edge, a 1 px ring (5% black) plus two faint lifts (`0 1px 2px`, `0 2px 8px`, 4%); dark mode uses a 6% white ring. The window scrolls, not the panel, so the sticky breadcrumb row draws the panel's top: its bottom pixel row is the ring, and its `::before` / `::after` hang 8 px below it on the top corners (frame tone outside the 8 px curve, the ring on the curve) and cover the panel's ring and shadow beside the row. CSS only (pdp.css from 1101 px, find-specs.css from 992 px); nothing to change in Webflow.
- **Menu drawer head keeps the top bar's height** (2026-12-03, Ramir: "improve the top padding to our drawer nav from the hamburger"): `.sh-drawer__head` gets `flex: none`. The drawer panel is a scrolling flex column, so the head had been shrinking from the bar height (56 / 64 px) to the 40 px logo, which put the logo against the top edge. Now the logo and close button sit where the logo and hamburger sit in the top bar. Same day in Webflow: both search bars (`sh-search__box`, `side-index__search`) rest on Line Hover (30%) instead of Field (50% light, 40% dark); hover still goes to Field Hover; Find Specs fields keep Field.
- **Top search, index-search size** (2026-12-03, Ramir: "have these search bars also at around the same size since I plan to add a search bar to the dashboard later which will appear more prominent"): from 992 px the top search is 34 px tall with 12 px text, a 12 px icon and an 18 px key, like the index search (34 px, 12 px, 12 px icon); its width is unchanged. `shell.css` sets the input to 12 / 16 px; Webflow sets `sh-search__box` (34 px, padding 0 8 0 11), `sh-search__icon` (12 px), `sh-search__placeholder` (12 / 14.4 px) and `sh-kbd` (18 px). Under 992 px the open search panel keeps its 44 px field and 15 px text. Live on webflow.io 2026-12-03 with all 5 pages pinned to 35aeccf.
- **Top search on the right** (2026-12-03, Ramir: "keep it on the right as well for the main webflow build", matching the prototype): Webflow styles only. `sh-top__end` no longer grows (flex 0 0 auto, padding-left 0), so `sh-top__start` takes the free space and the search sits 12 px before "What's new"; `sh-search` is `clamp(220px, 20vw, 320px)` wide like the prototype (288 px at 1440, 220 px at 1000). Under 992 px nothing changed (the search icon). The results list still opens 440 px wide from the field's left edge.
- **Search modal** (2026-12-03, Ramir, with the Algolia dashboard's command palette: "change up the search to have it open a modal type look like this"): the top bar field is now a button drawn as a field (Webflow's placeholder text and ⌘K key stay); clicking it, Enter or Space on it, ⌘K / Ctrl K, or the search icon under 992 px opens `#sh-palette`, a centred 680 px panel 12vh from the top over the scrim (frame tone, 1 px line, 8 px corners, no shadow). Inside: a 60 px row with the blue search icon, a 16 px field and ×; the same suggestions and results (thumbnails, Recent, Algolia products and SKUs, local pages), the highlighted row shows ↵ and follows the pointer; a footer with ↓↑ Navigate, ↵ Select, Esc Close and the "Search by Algolia" credit (it left the results note). It is a layer like the drawer: Esc, the scrim, × or ⌘K again close it, Tab stays inside, the page doesn't scroll, focus goes back to the field or icon; it doesn't open over another dialog. What was typed stays for the next open. Under 768 px it fills the screen and the key hints go. The old under-992 panel is gone. Built in Webflow since 2026-12-03 (Ramir: "make sure our changes we've discussed are reflected in the webflow designer"): the modal is `[data-sh-palette]` in the Shell top bar component (scrim, `[data-sh-palette-form]` field row with `#sh-q`, `[data-sh-palette-results]` `#sh-results`, the keys row and the credit link), on the `sh-palette__*` classes with the new Theme variable Scrim (both modes) and the phone layout on the small breakpoint; `shell.js` moves it to `<body>`, hides it, drops the credit without Algolia and drives it; `shell.css` keeps only the open states. Prototype: same modal (`js/shell.js`, `css/shell.css`, back-up in `qa/2026-12-03/before-palette/`); the home's hero field stays inline. Live on webflow.io 2026-12-03 with all 5 pages pinned to 26f8bfb; the Designer-built version live 2026-12-03 with all 5 pages pinned to ca23eb2 (verified on Midnight ICE: opens, Algolia results, Esc back to the field, no console errors).
- After publishing tablet changes, rerun `tools/build-laptop-css.py` (the generated tablet rules now carry Theme variables).

## Library home (`/home`, was `/library`; 2026-12-04)

Moved to `/home` on 2026-12-04 (Ramir: "/home is better than /library for dashboard"): `shell.js` NAV.home.href is `/home` (logo, drawer and rail Home, the search entry "Home"); in Designer the Shell top bar logo and the Shell rail Home link point at `/home`. The sections stay under `/library/...` for now. Needs a 301 redirect `/library` → `/home` in Site settings (the API can't add redirects). The page is titled "Home", slug `home`, live on webflow.io with all six shell pages (Home, Find Specs and the four product templates) pinned to `b95d5b5144c73ec76b20d7a25b5dfd15700f489b`; `/library` returns 404 until the redirect is added.

Fix after the move (2026-12-04): `ALL` (the nav list behind the current-page marker and the search index) was built with `[NAV.home].concat.apply([], ...)`, which leaves Home out. So on the dashboard no drawer row was current (and the theme button, which has no `href`, matched the empty lookup and got `aria-current`), and the search index, which skips `ALL[0]` as Home, lost Products. Now it is `[].concat.apply([NAV.home], ...)`, and the drawer and rail only mark a row when there is a match. All six shell pages repinned to `22e5bec3991209ce99fa8e3c952e46a7e2b5d852` (2026-12-04) and verified on webflow.io: the drawer's Home row is current on /home, Products is back in search, Products stays current on product pages, no console errors.

The hero, the search card and the Sales calendar are Designer-built; the page's head code holds the CSS Designer can't (gradients with variables, pseudo-elements, keyframes, the ads' `[data-pos]` states) and its footer code the behaviour (greeting, hero search, sale dates and timeline, the ads' hover carousel, the GSAP "View toolkit" motion).

- `library/sale-bg.js`: the sale cards' background (Ramir: "use this for the card backgrounds"). Pryzm's WebGL runtime and look, copied unchanged from the prototype (`js/sale-bg.js`) with its terms header; it exposes `window.MLILY_SALE_BG(el, opts)`. The page script draws one still render per `.lib-sale__bg` (first card: pale end up-right; second: seed 17, warp 0.5, pale end down-right), redrawn on resize. Without WebGL, or before this file loads, the cards keep their CSS gradient and grain. Footer order: `library/sale-bg.js`, then the page script.

- Left rail (2026-12-04): the Webflow component **Shell rail** (`nav.sh-rail`, classes `sh-rail*`), placed after the Shell top bar and drawn expanded (248 px) in Designer; `.library__panel` leaves it 248 px. `shell/shell.js` (section 3b) switches `html[data-rail]`: expanded from 1300 px (the ☰ collapses it, remembered in localStorage `mlilyu-rail`), compact at 992–1299 px (the ☰ lays it open over the content), none under 992 px (the ☰ opens the drawer). It also marks the current page (`aria-current`) and shows tooltips beside the compact icons; `shell/shell.css` holds those states. The page head sets `data-rail` before first paint. Nav (2026-12-04, Ramir: "find specs and downloads dont occupy any of those of learn sell and market", then "look to build this on webflow"): Home · Find Specs · Downloads (no group) · Learn (Products, Training) · Sell (Floor tools, Display, Selling online) · Market (Campaigns, Brand). In Designer the Find Specs row moved into the first list and a Downloads row (`/library/downloads`, download icon, `data-sh-tip`) follows it; `shell.js` NAV.tools feeds the drawer's first list and search. `/library/downloads` has no Webflow page yet (404), like the other `/library/...` sections. Repinned 2026-12-04 to `7eaf52217af31988312f76fc807499a4b029c10a`: `shell/shell.js` on all six shell pages (Home, Find Specs and the Mattresses, Pillows, Bases and Bedding templates), plus `library/sale-bg.js` on Home and the Find Specs and PDP files on theirs. Home's head keeps `shell/shell.css` at `22e5bec` (the file is identical in both commits). Verified on webflow.io: the phone drawer and the rail read Home, Find Specs, Downloads first with nothing under Sell for Find Specs; search lists Find Specs (164 SKUs) and Downloads with no group and Brand as "Market · 12 guideline pages"; Home's sales cards, timeline and calendar still run; no console errors.
- Top search (2026-12-04, Ramir: "search bar should fill all remaining width for all"): `.sh-top__end` no longer grows (flex 0, margin-left auto), so `.sh-search` takes everything between the logo and the utilities on every page that uses the Shell top bar.
- Sales calendar strip + modal (2026-12-04, Ramir: "build the mlily sales add to calendar build with the modal and all"): the strip (`.lib-strip[data-cal-strip]`) sits under the sale cards; its "Add to calendar" is a Webflow modal link to the Designer-built **Modal** `.lib-modal[data-cal]` (a native `<dialog>`). The modal's two sales lists are Collection Lists on "Sales" (dated sales by start date, then Coming soon), rows `[data-cal-row]` with `data-sale` / `data-start` / `data-end` bound. The second `<script>` in the page footer adds the behaviour, ported from the prototype: row pill and "Starts Jan 18" / "N days left", ended rows hidden, each row's Add to links (Google, Outlook work, Outlook personal) and Apple `.ics`, the "Add every current sale" buttons (save `mlily-sales.ics`; Google and Outlook also open their import page), the month grid (2 months, 1 under 768 px, from this month to the last sale), copy link (`/library#calendar`, which opens the modal), email, toast, the close fade, Esc and backdrop close. The page head holds the grid states, toast, motion and accordion CSS. Not carried over from the prototype: the toolkit link in rows (Toolkit link field is empty), the banner's second offer line and "Updated". New Theme variables for it: CTA Text, CTA Hover, Modal, Modal Panel. The Google Calendar and Outlook logos are Webflow assets (see the prototype's SOURCES.md for their brand-use notes).
- Calendar parts moved into Designer (2026-12-04, Ramir: "is there anything that you missed that should be built in webflow designer? if so, build it"): the month grid is now two Designer `.lib-mo` blocks (name, weekday row `.lib-mo__wd`, 42 `.lib-mo__d` cells each; the second has the `lib-mo--second` combo, hidden under 768 px) and the day states are combos on `lib-mo__d`: `is-past`, `in-now`, `in-next`, `in-now`/`in-next` + `is-start`/`is-end`, `r-l`, `r-r`, `is-sale` (hover underline), `is-out` (cells after the last day). The script only fills the cells (numbers, combos, `data-day-sale`). The toast is a Designer element too: `.lib-toast[data-cal-toast]` with `popover="manual"` inside the modal (`lib-toast__msg`, `lib-toast__x`, `lib-toast__ico`); no display on the class, so the popover stays hidden until shown. Also Designer: `lib-pill.is-now`, `lib-mrow__head--static`, `lib-mrow__pic--blur`, the strip's and thumb's positioning. The head keeps only pseudo-elements, `:has` / `:popover-open` / `[open]` states, keyframes, the today ring and the legend gradients. Leftover: the whtml builder also made empty global twins of the modifier classes (`lib-mcal__key--now` etc.) that the API can't delete; harmless, delete them in Designer if you like.
- Panel edge on the dashboard (2026-12-04, Ramir: "apply this shadow for the shell as we discussed to the dashboard as well", then "make sure we have edge curving for dashboard when scrolling"): `.library__panel` gets the same ring + two lifts as the product and Find Specs panels (992 px and up). With no sticky breadcrumb row here, a sticky 8 px cap (`main.library::before`, top 64 px, under the top bar) draws the rounded top corners while you scroll; it follows the rail (238 px / 54 px left margin = the panel's 248 / 64 minus 10). Page head CSS only.
- Find Specs breadcrumb removed (2026-12-04, Ramir: "you can remove any breadcrumbs here, since the page titel speaks for itself"): the `page-crumbs` row is gone from `/find-specs` in Designer. `shell.js` already skips a missing row. The find-specs.css rules that drew the panel corners from that row now match nothing; the panel keeps its ring and lifts.
- Shell layers moved into Designer (2026-12-04, Ramir: "make sure everything that can be designed in Webflow designer is there"): the account menu (`#sh-account-menu`) and the phone drawer (`#sh-drawer`) are inside the **Shell top bar** component, after `.sh-palette`, hidden; their logos are Webflow assets and their buttons are `href="#" role="button"` links. On the four product templates (Mattresses, Pillows, Bases, Bedding) Designer now holds the PDP bar `.sh-pdpbar` and the list sheet `#sh-sheet` (after `main`), the breadcrumb switch `.sh-crumb-switch` (after `.page-crumbs__current`), `.side-index__empty` "No matches" (hidden, end of `.side-index__nav`) and `.pdp-status` (end of `main`). The bar's and switch's names are text blocks bound to each collection's Name (span text can't bind). Commit 5c0d105: shell.js / pdp.js reuse these and build their own only when a page lacks them; `[data-sh-sheet-open]` and `a[data-sh-close]` join the no-jump button list; link buttons lose the underline. Tested locally on a copy of Midnight ICE at 375 px (one of each, sheet, section jump, drawer inside the top bar, no console errors). NOT published: the pages still load 7eaf522, which would build a second bar and switch, so publish only after this commit is pushed and the six pages are repinned. Still script-built on purpose: the index search `<input>` (Webflow inputs belong in forms), tooltips, the sheet's rows, the sale canvas, reg marks and the Feel table's lines.
- Designer canvas clean-up (2026-12-05, Ramir saw the raw account menu and drawer on the canvas): the canvas skips shell.css and ignores the `hidden` attribute, so the layers' Webflow classes now carry their real layout, spacing, type and Theme colours plus `display: none` on the roots (`.sh-menu`, `.sh-drawer`, `.sh-sheet`, `.sh-pdpbar`, `.sh-crumb-switch`, `.side-index__empty`). shell.css keeps the states (open/closed transforms, opacity, the ≤1100 bar and switch) and adds `.sh-menu/.sh-drawer/.sh-sheet/.side-index__empty:not([hidden]) { display: block }`, so on the site the `hidden` attribute stays the switch. Publish only with this shell.css pinned: the new Webflow CSS with an older shell.css would keep the drawer, menu and sheet hidden for good. Tested locally on Midnight ICE with the Webflow rules simulated (820: drawer, crumb sheet, bar; 1440: account menu, "No matches"). Published 2026-12-05 with the six pages on 871a813: Webflow drops the `hidden` attribute on publish, so the menu, drawer and sheet showed open on load. An interim guard went into the site-level custom code (head: `html:not(.sh-layers-ready)` hides the four layers; footer: closes them and adds the class) and fixed staging the same minute. The real fix is in shell.js (commit after 871a813): it closes the Designer-built layers first and adds `html.sh-layers-ready`, and shell.css shows a layer only under that class, so nothing flashes open before the script runs. Done 2026-12-05: that fix is 770dc01; the six pages are pinned to it, the two "Interim (2026-12-05)" blocks are gone from the site custom code (site head is the Algolia config only, site footer empty), and staging was republished and checked (all six pages: layers closed on load, open on demand, "No matches" line, 375 drawer, no console errors).
- Canvas icon centring (2026-12-05, Ramir saw the photo-strip arrow and the download-card file tile off-centre in the Designer): the Designer canvas ignores `justify-items`, so grids centred with `justify-items` + `align-items` showed their icon at the left. 18 single-child holders now centre with flex (`justify-content` + `align-items`): photo-strip__nav, download-card__thumb, lightbox__nav/__close, drawer__icon, overview-checks__tick, spec-dialog__icon/__close, inside__mark/__num, lib-toast__x, lib-sale__arrow, lib-strip__thumb, lib-mcal__nav, lib-modal__icon, lib-mo__d, layer-drawer__media, feel-drawer__media. Also `sh-drawer__head` space-between (close button right) and the product-bar switch/sections combos carry shell.css's spacing. Live and canvas measured identical (offset 0) on all six pages at 1440 and 375. Rule for new classes: centre an icon with flex, not `justify-items`. Left as is: `pillars` (section sample) and `specs-empty` (hidden multi-line block).
