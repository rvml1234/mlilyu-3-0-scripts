/* MLILY U 3.0 shell: the behaviour of the Webflow top bar and Mattress index (header.sh-top, aside.side-index on the Mattresses template).
   Same behaviour as the prototype (mlilyu-3-0-shell: js/shell.js, js/side-index.js, data/nav.js), rewritten for the Webflow markup.
   Webflow draws the bar and the index; this script adds what Webflow can't: the real search fields, the menus and overlays, and the
   states that follow the page. Styles for everything it adds: shell/shell.css. No server calls: search runs over the nav and the
   mattresses the page already lists.

   1  Links: library routes from the 3.0 sitemap (Draft E); mattress links from each index item's data-slug
   2  Search: the top bar field (under 992 px the search icon) or ⌘K / Ctrl K opens a search modal: suggestions before typing (recent, this page's products,
      Find Specs), local results (mattresses, then pages), arrows + Enter, Esc; with window.MLILY_ALGOLIA set (site head code), products and SKUs of every
      category come from Algolia (2026-12-01 test) and the pages stay local
   3  Menu drawer (☰): the library nav, utilities, language, sign out; Esc, Tab stays inside, focus returns. On library pages with the left rail
      (Webflow component "Shell rail") the ☰ collapses / expands the rail from 992 px instead
   4  Account menu: arrows, Home / End, Esc
   5  Theme button: switches the light theme (class theme-light on <html>, the Theme collection's Light mode) and saves the choice
   6  Mattress index (1101 px and up): the current mattress lists this page's sections; jump + scroll spy; search filters; "/" to focus
   7  1100 px and under: a bar under the top bar once the title has scrolled past: switch mattress, jump to a section
   8  Tooltips on the icon buttons */
(function () {
  "use strict";
  // The Designer-built layers start closed. Webflow drops the hidden attribute on publish and its classes hide them (so the Designer canvas
  // stays clean); from here the hidden attribute is the switch, and shell.css shows a layer only once html has .sh-layers-ready (2026-12-05).
  [].forEach.call(document.querySelectorAll("#sh-account-menu, #sh-drawer, #sh-sheet, .side-index__empty"), function (el) { if (!el.classList.contains("is-open")) el.hidden = true; });
  document.documentElement.classList.add("sh-layers-ready");
  var top = document.querySelector(".sh-top");
  if (!top) return;
  var root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var mqDesk = window.matchMedia("(min-width: 992px)");
  var mqIndex = window.matchMedia("(min-width: 1101px)");
  var isMac = /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent || "");
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function shown(n) { return !!n && n.getClientRects().length > 0; }
  function smooth() { return reduce.matches ? "auto" : "smooth"; }
  root.classList.add("sh-js");

  /* ---- nav (the prototype's data/nav.js; routes are the 3.0 sitemap's, Draft E) ------------------------------------------------------- */
  var NAV = {
    home: { id: "home", label: "Home", href: "/", icon: "home" },   // the dashboard (2026-12-04 /library → /home; 2026-12-08 Ramir: "Yes, dashboard at /")
    /* Tools (2026-12-04, Ramir: "i feel like find specs and downloads dont occupy any of those of learn sell and market", then "that looks solid"): two
       lookups every job uses, right under Home with no group (the Shell rail in Designer matches). Find Specs left Sell; Downloads holds the brand files
       and product photos (Brand keeps the guidelines). */
    tools: [
      { id: "find-specs", label: "Find Specs", href: "/find-specs", icon: "specs", meta: "164 SKUs", job: "Every SKU, UPC, MSRP and box size, with filters, copy and CSV." },
      { id: "downloads", label: "Downloads", href: "/downloads", icon: "download", meta: "551 photos · every brand file", job: "Logos, fonts, ad toolkits, social posts, templates, 3D renders and 551 product photos, ready to download." },
      { id: "selling-online", label: "Ecommerce Guide", href: "/ecommerce-guide", icon: "online",   // 2026-12-15 Ramir: "under downloads, ecommerce guide can live there". 2026-12-09 Ramir: "Rename the address" (was /selling-online; 301 in Site settings)
          meta: "3 formats", job: "Shopify, BigCommerce and universal CSV and Excel files, with the MSRP and MAP online policy." } ],
    groups: [
      { id: "learn", label: "Learn", items: [
        { id: "products", label: "Products", href: "/products", icon: "products", meta: "37 product pages", job: "Every product line, filtered by mattresses, bases, pillows and bedding." },
        { id: "training", label: "Training", href: "/training", icon: "training", meta: "27 videos", job: "Six training videos, one per mattress line, and 21 product videos in one list." } ] },
      { id: "sell", label: "Sell", items: [
        { id: "floor-tools", label: "Floor tools", href: "/floor-tools", icon: "floor", meta: "68 cards · Price Book", job: "Fillable price cards, spec cards, quick guides and manuals, some in French, plus the current Price Book." },
        { id: "display", label: "Display", href: "/display", icon: "display", meta: "13 pieces", job: "Display pieces with photos and sizes, and the display order request." } ] },
      { id: "market", label: "Market", items: [
        // 2026-12-03, Ramir: "Split": Campaigns (seasonal kits) and Brand (guidelines + files), as in the prototype's data/nav.js
        { id: "campaigns", label: "Campaigns", href: "/campaigns", icon: "campaigns", meta: "One page per sale", job: "Sale kits for every promotion, with one page per campaign: the offer and terms, ads and videos." },
        { id: "brand", label: "Brand", href: "/brand", icon: "brand", meta: "12 guideline pages", job: "The 2026 brand guidelines: logo, colors, type, icons, voice and photography, and how to use them." } ] }
    ],
    utilities: [
      { id: "whats-new", label: "What’s new", href: "/whats-new", icon: "new" },
      { id: "help", label: "Help", href: "/help", icon: "help" },
      { id: "portal", label: "Partner Portal", href: "https://mlily2020org.my.site.com", external: true, icon: "portal", job: "Stock orders and order questions." }
    ],
    account: { name: "Your store", note: "Shared login from your MLILY rep", language: { label: "Français", href: "/fr" }, signOut: { label: "Sign out", href: "/sign-out" } },
    search: { label: "Search products and files" },
    extras: [
      { label: "Price Book", parent: "floor-tools", href: "/floor-tools/price-book", words: "price book msrp prices" },
      { label: "Display order request", parent: "display", href: "/display", words: "display order pop standee headboard" },
      { label: "Help request form", parent: "help", href: "/help", words: "help request login form contact" }
    ]
  };
  // Home first, then every group item (2026-12-04 fix: this was [NAV.home].concat.apply([], ...), which dropped Home, so no drawer row was current on /home
  // and the search index, which skips ALL[0] as Home, lost Products)
  var TOOLS = NAV.tools || [];
  var ALL = [].concat.apply([NAV.home].concat(TOOLS), NAV.groups.map(function (g) { return g.items; }));
  function byId(id) { for (var i = 0; i < ALL.length; i++) if (ALL[i].id === id) return ALL[i]; return null; }

  /* ---- icons (the prototype's set: 24 px grid, 1.5 stroke) ------------------------------------------------------------------------------- */
  var ICONS = {
    home: '<path d="M3.5 10.5 12 3.75l8.5 6.75"/><path d="M5.5 9v11h13V9"/><path d="M10 20v-5.25h4V20"/>',
    products: '<path d="M3 5v15"/><path d="M3 12.5h16a2 2 0 0 1 2 2V20"/><path d="M3 16.75h18"/><rect x="5.75" y="8.5" width="6" height="4" rx="1.5"/>',
    training: '<path d="M2.5 9.25 12 4.75l9.5 4.5-9.5 4.5z"/><path d="M6.25 11.5v4.25c0 1.4 2.6 2.75 5.75 2.75s5.75-1.35 5.75-2.75V11.5"/><path d="M21.5 9.25v5"/>',
    floor: '<rect x="4" y="6.5" width="12.5" height="14.5" rx="2"/><path d="M8 3.5h10a2 2 0 0 1 2 2v12"/><path d="M7.25 11h6M7.25 14.25h6M7.25 17.5h3.5"/>',
    download: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5"/><path d="M4.5 19.5h15"/>',
    specs: '<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><path d="M3.5 9.5h17M3.5 14.5h17M9.5 9.5v10"/>',
    display: '<path d="M4.75 4.5h14.5l1.75 5H3z"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-5h4v5"/><path d="M3 20h18"/>',
    online: '<rect x="2.75" y="3.5" width="18.5" height="13.5" rx="2"/><path d="M9 21h6M12 17v4"/><path d="M7.25 7h1.5l1.3 5.25h5.6l1.1-3.6H9.15"/><circle cx="10.6" cy="14.3" r=".5"/><circle cx="15.1" cy="14.3" r=".5"/>',
    campaigns: '<path d="M4 9.5h3.5L15 5v14l-7.5-4.5H4z"/><path d="M7.5 14.5v4a1.5 1.5 0 0 0 3 0v-2.75"/><path d="M18.25 9.25a3.75 3.75 0 0 1 0 5.5"/>',
    brand: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1 0 1.7-.7 1.7-1.6 0-.9-.7-1.4-.7-2.3 0-.9.8-1.6 1.7-1.6h2.1a3.7 3.7 0 0 0 3.7-3.7C20.5 7 16.7 3.5 12 3.5z"/><circle cx="7.75" cy="11.5" r="1"/><circle cx="9.75" cy="7.75" r="1"/><circle cx="14.25" cy="7.75" r="1"/>',
    "new": '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 2h-14z"/><path d="M10 21h4"/>',
    help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.7 9.6a2.4 2.4 0 0 1 4.6 1c0 1.6-2.3 2.1-2.3 3.6"/><path d="M12 17.2v.1"/>',
    portal: '<rect x="3.5" y="6.5" width="17" height="13"/><path d="M8.5 6.5V4.5h7v2M3.5 11.5h17"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    moon: '<path d="M19.5 14.6A7.6 7.6 0 0 1 9.4 4.5a7.6 7.6 0 1 0 10.1 10.1z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    caret: '<path d="m7 10 5 5 5-5"/>',
    selector: '<path d="m8 9.5 4-4 4 4M8 14.5l4 4 4-4"/>',
    language: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.4 3.5 5.2 3.5 8.5s-1 6.1-3.5 8.5c-2.5-2.4-3.5-5.2-3.5-8.5s1-6.1 3.5-8.5z"/>',
    signout: '<path d="M14 4.5H5v15h9"/><path d="M10.5 12h10M17 8.5l3.5 3.5-3.5 3.5"/>'
  };
  function icon(name, cls) { return '<svg class="sh-icon' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICONS[name] || "") + "</svg>"; }
  var EXT = '<svg class="sh-ext-js" viewBox="0 0 10 10" aria-hidden="true" focusable="false"><path d="M2 8 8 2M3.5 2H8v4.5"/></svg>';
  var TICK = '<svg class="sh-sheet__tick" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  /* ---- 1 links ------------------------------------------------------------------------------------------------------------------------ */
  var CUR = root.getAttribute("data-wf-item-slug") || "";
  var PRODUCTS = $$(".side-index__product[data-slug]").map(function (a) {
    return { slug: a.getAttribute("data-slug"), name: a.textContent.replace(/\s+/g, " ").trim(), sub: a.getAttribute("data-sub") || "", el: a };
  }).filter(function (p) { return p.slug; });
  // product templates mark main.pdp-page with data-product-kind (pillow, base); none means mattress. Bases added 2026-12-02 (index links under /bases/).
  var PRODUCT_PAGE = ({ pillow: "pillow", base: "base", bedding: "bedding" })[(document.querySelector("[data-product-kind]") || { getAttribute: function () { return ""; } }).getAttribute("data-product-kind")] || "mattress";
  var WORDS = {
    pillow: { one: "pillow", many: "pillows", One: "Pillow", Many: "Pillows", base: "/products/pillows/" },
    base: { one: "base", many: "bases", One: "Base", Many: "Bases", base: "/products/bases/" },
    bedding: { one: "product", many: "products", One: "Product", Many: "Bedding & Protectors", base: "/products/bedding/" },   // sheets, comforter, duvets, topper, protectors (2026-12-02)
    mattress: { one: "mattress", many: "mattresses", One: "Mattress", Many: "Mattresses", base: "/products/mattresses/" }
  }[PRODUCT_PAGE];
  function productHref(slug) { return WORDS.base + slug; }
  PRODUCTS.forEach(function (p) {
    p.el.setAttribute("href", productHref(p.slug));
    if (p.slug === CUR) p.el.setAttribute("aria-current", "page");
  });
  var current = PRODUCTS.filter(function (p) { return p.slug === CUR; })[0] || null;
  $$(".sh-home").forEach(function (a) { a.setAttribute("href", NAV.home.href); });
  // Breadcrumb: "Products" goes to the Products page; on a product page the kind crumb (Mattresses, Pillows ...) opens it filtered to that kind
  // (/products?type=mattresses, the index's Type radio; 2026-12-08)
  var KIND_TYPE = $(".pdp-page") ? WORDS.base.split("/")[2] : "";   // "/products/pillows/" -> "pillows"
  $$(".page-crumbs__link").forEach(function (a, i) {
    a.setAttribute("href", byId("products").href + (i > 0 && KIND_TYPE ? "?type=" + KIND_TYPE : ""));
  });
  $$(".sh-util[data-sh-link]").forEach(function (a) {
    var u = NAV.utilities.filter(function (x) { return x.id === a.getAttribute("data-sh-link"); })[0];
    if (u) a.setAttribute("href", u.href);
  });
  $$('.sh-util[href^="http"]').forEach(function (a) { a.setAttribute("target", "_blank"); a.setAttribute("rel", "noopener"); });

  // the bar's "#" links are buttons: no jump, a button role, Enter and Space. The drawer, account menu, PDP bar, sheet and breadcrumb switch
  // are drawn in Designer since 2026-12-04 (Ramir: "make sure everything that can be designed in Webflow designer is there"), so their
  // buttons are "#" links too.
  var BTN = "[data-sh-menu], [data-sh-search], [data-sh-theme], [data-sh-account], [data-sh-sheet-open], a[data-sh-close]";
  $$(BTN).forEach(function (b) { b.setAttribute("role", "button"); });
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest(BTN); if (b) e.preventDefault(); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== " ") return;   // Enter already clicks a link
    var b = e.target.closest && e.target.closest(BTN);
    if (b) { e.preventDefault(); b.click(); }
  });

  /* ---- jumps land under the bars ------------------------------------------------------------------------------------------------------ */
  function topH() { return top.getBoundingClientRect().height || 64; }
  // From 1101 px the breadcrumb row sticks under the top bar (Webflow class page-crumbs, 2026-12-01, Ramir: "Look to have this breadcrumb sticky as well"),
  // so jumps land under both; 1100 px and under: the top bar + the 48 px PDP bar + 16
  function crumbsH() {
    var c = document.querySelector(".page-crumbs");
    return c && getComputedStyle(c).position === "sticky" ? c.getBoundingClientRect().height : 0;
  }
  function jumpOffset() { return mqIndex.matches ? topH() + crumbsH() : topH() + 48 + 16; }
  function jumpTo(node) {
    if (!node) return;
    window.scrollTo({ top: Math.max(0, node.getBoundingClientRect().top + window.scrollY - jumpOffset()), behavior: smooth() });
  }

  /* ---- section list (the left column's sections, as the index lists them) ------------------------------------------------------------- */
  var SECTIONS = $$(".side-index__section[href^='#']").map(function (a) {
    var id = a.getAttribute("href").slice(1);
    return { id: id, label: a.textContent.replace(/\s+/g, " ").trim(), link: a, li: a.closest("li") };
  });
  function nodeOf(s) { return document.getElementById(s.id); }
  function liveSections() { return SECTIONS.filter(function (s) { return shown(nodeOf(s)); }); }

  /* ---- layers: drawer and dropdown (Esc closes, Tab stays inside, focus goes back to the opener) -------------------------------------- */
  var openLayerEl = null, opener = null;
  function focusables(el) {
    return $$('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])', el).filter(shown);
  }
  function openLayer(layer, from, focusEl) {
    if (openLayerEl) closeLayer(false);
    hideTip(); closeAccount(false); closeResults();
    openLayerEl = layer; opener = from || null;
    layer.hidden = false;
    if (layer.classList.contains("sh-drawer") || layer.classList.contains("sh-palette")) root.classList.add("sh-lock");
    if (opener) opener.setAttribute("aria-expanded", "true");
    void layer.offsetWidth;
    layer.classList.add("is-open");
    var f = focusEl || focusables(layer)[0];
    if (f) f.focus({ preventScroll: true });
    reveal();
  }
  function closeLayer(restore) {
    var layer = openLayerEl;
    if (!layer) return;
    openLayerEl = null;
    layer.classList.remove("is-open");
    root.classList.remove("sh-lock");
    var done = function () { if (!layer.classList.contains("is-open")) layer.hidden = true; };
    if (reduce.matches) done(); else setTimeout(done, 240);
    if (opener) { opener.setAttribute("aria-expanded", "false"); if (restore !== false && shown(opener)) opener.focus({ preventScroll: true }); }
    opener = null;
    reveal();
  }
  document.addEventListener("keydown", function (e) {
    if (!openLayerEl) return;
    if (e.key === "Escape") { e.preventDefault(); closeLayer(true); return; }
    if (e.key !== "Tab") return;
    var f = focusables(openLayerEl);
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t.closest) return;
    if (t.closest("[data-sh-close]")) { closeLayer(true); return; }
    if (openLayerEl && t.closest(".sh-drawer a[href], .sh-sheet a[href]")) closeLayer(false);   // following a link closes the layer
  });

  /* ---- 3 menu drawer ------------------------------------------------------------------------------------------------------------------- */
  var menuBtn = $("[data-sh-menu]");
  function itemHtml(it) {
    return '<li><a class="sh-item" href="' + esc(it.href) + '">' + icon(it.icon) + '<span class="sh-item__label">' + esc(it.label) + "</span></a></li>";
  }
  var homeEl = $(".sh-top .sh-home");
  var drawer = $("#sh-drawer");   // Designer-built in the Shell top bar component; built here only on a page without it
  if (!drawer) {
  drawer = document.createElement("div");
  drawer.className = "sh-drawer"; drawer.id = "sh-drawer"; drawer.hidden = true;
  drawer.setAttribute("role", "dialog"); drawer.setAttribute("aria-modal", "true"); drawer.setAttribute("aria-label", "Library menu");
  drawer.innerHTML = '<div class="sh-drawer__scrim" data-sh-close></div><div class="sh-drawer__panel">' +
    '<div class="sh-drawer__head">' + (homeEl ? homeEl.outerHTML : "") + '<button type="button" class="sh-js-btn sh-js-btn--icon" aria-label="Close menu" data-sh-close>' + icon("close") + "</button></div>" +
    '<div class="sh-drawer__body"><nav aria-label="Library"><ul class="sh-list">' + [NAV.home].concat(TOOLS).map(itemHtml).join("") + "</ul>" +
    NAV.groups.map(function (g) {
      return '<div class="sh-group" role="group" aria-labelledby="sh-g-' + g.id + '"><span class="sh-group__label" id="sh-g-' + g.id + '">' + esc(g.label) + '</span><ul class="sh-list">' + g.items.map(itemHtml).join("") + "</ul></div>";
    }).join("") + "</nav>" +
    '<div class="sh-drawer__section"><ul class="sh-list">' + NAV.utilities.map(function (u) {
      return '<li><a class="sh-item" href="' + esc(u.href) + '"' + (u.external ? ' target="_blank" rel="noopener"' : "") + ">" + icon(u.icon) + '<span class="sh-item__label">' + esc(u.label) +
        (u.external ? EXT + '<span class="sh-vh"> (opens in a new tab)</span>' : "") + "</span></a></li>";
    }).join("") + "</ul></div>" +
    '<div class="sh-drawer__section"><ul class="sh-list">' +
      '<li><button type="button" class="sh-item" data-sh-theme aria-pressed="true">' + icon("moon", "is-moon") + icon("sun", "is-sun") + '<span class="sh-item__label">Dark theme</span></button></li>' +
      '<li><a class="sh-item" href="' + esc(NAV.account.language.href) + '" lang="fr">' + icon("language") + '<span class="sh-item__label">' + esc(NAV.account.language.label) + "</span></a></li>" +
      '<li><a class="sh-item" href="' + esc(NAV.account.signOut.href) + '">' + icon("signout") + '<span class="sh-item__label">' + esc(NAV.account.signOut.label) + "</span></a></li></ul>" +
      '<p class="sh-drawer__note">' + esc(NAV.account.name) + " · " + esc(NAV.account.note) + "</p></div></div></div>";
  document.body.appendChild(drawer);
  }
  $$(".sh-home", drawer).forEach(function (a) { a.removeAttribute("id"); });
  // the drawer's row for where this page sits
  // where this page sits: the nav item whose address is the longest start of the path; product pages sit under Products
  function hereHref() {
    var path = location.pathname.replace(/\/+$/, "") || "/", best = null;
    ALL.forEach(function (it) { if ((path === it.href || path.indexOf(it.href + "/") === 0) && (!best || it.href.length > best.length)) best = it.href; });
    if (best) return best;
    return null;   // product pages sit under /products/<kind>/ (2026-12-08), so Products matches them above
  }
  var HERE = hereHref();
  if (HERE) $$(".sh-item", drawer).forEach(function (a) { if (a.getAttribute("href") === HERE) a.setAttribute("aria-current", "true"); });

  /* ---- 3b library rail (the Webflow component "Shell rail", 2026-12-04) ----------------------------------------------------------------
     Designer draws it expanded (248 px). From 1300 px it stays expanded unless collapsed by hand (remembered in localStorage "mlilyu-rail");
     at 992-1299 px it is compact (64 px, icons with tooltips) and the menu button lays it open over the content (overlay); under 992 px it is
     hidden and the menu button opens the drawer. The page head sets html[data-rail] before first paint; shell.css holds the states. */
  var rail = $(".sh-rail"), RAIL_KEY = "mlilyu-rail", mqWide = window.matchMedia("(min-width: 1300px)"), railOver = false;
  /* Icon rail (2026-12-05): product pages and Find Specs carry html.sh-iconrail (set in the page head). There the rail stays compact from 992 px
     and the menu button always opens the drawer, never widens the rail. shell.css "icon rail". */
  var ICON_RAIL = !!rail && root.classList.contains("sh-iconrail");
  function railPref() { try { return localStorage.getItem(RAIL_KEY); } catch (err) { return null; } }
  function railMode() {
    if (!rail || !mqDesk.matches) return "none";
    if (ICON_RAIL) return "compact";
    if (mqWide.matches) return railPref() === "compact" ? "compact" : "expanded";
    return railOver ? "overlay" : "compact";
  }
  function applyRail() {
    var m = railMode();
    if (rail) root.setAttribute("data-rail", m);
    if (!menuBtn) return;
    if (m === "none" || ICON_RAIL) {
      menuBtn.setAttribute("aria-haspopup", "dialog"); menuBtn.setAttribute("aria-controls", "sh-drawer"); menuBtn.setAttribute("aria-expanded", openLayerEl === drawer ? "true" : "false");
      menuBtn.setAttribute("aria-label", "Open menu"); menuBtn.setAttribute("data-sh-tip", "Menu");
    } else {
      var open = m !== "compact";
      menuBtn.removeAttribute("aria-haspopup"); menuBtn.setAttribute("aria-controls", "sh-rail"); menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.setAttribute("aria-label", open ? "Collapse menu" : "Expand menu"); menuBtn.setAttribute("data-sh-tip", open ? "Collapse menu" : "Expand menu");
    }
  }
  function closeOverlay() { if (railOver) { railOver = false; applyRail(); } }
  if (rail) {
    if (HERE) $$(".sh-rail__item", rail).forEach(function (a) { if (a.getAttribute("href") === HERE) a.setAttribute("aria-current", "page"); });
    [mqDesk, mqWide].forEach(function (mq) {
      var on = function () { railOver = false; applyRail(); };
      if (mq.addEventListener) mq.addEventListener("change", on); else mq.addListener(on);
    });
    document.addEventListener("click", function (e) {   // overlay: a click outside the rail, or following one of its links, folds it back
      if (!railOver || !e.target.closest) return;
      if (e.target.closest(".sh-rail__item") || (!e.target.closest(".sh-rail") && !e.target.closest("[data-sh-menu]"))) closeOverlay();
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && railOver && !openLayerEl) { closeOverlay(); if (menuBtn) menuBtn.focus({ preventScroll: true }); } });
  }
  if (menuBtn) {
    menuBtn.addEventListener("click", function () {
      var m = railMode();
      if (m === "none" || ICON_RAIL) { openLayer(drawer, menuBtn, $(".sh-item[aria-current]", drawer)); return; }
      if (mqWide.matches) { try { localStorage.setItem(RAIL_KEY, m === "expanded" ? "compact" : "expanded"); } catch (err) { /* private mode: this visit only */ } }
      else railOver = !railOver;
      hideTip(); applyRail();
    });
  }
  applyRail();

  /* ---- 5 theme ------------------------------------------------------------------------------------------------------------------------- */
  // Light theme (2026-12-01, Ramir: "Build the light theme in Webflow"): Webflow's Theme variable collection has a Dark base mode and a Light mode, applied by the
  // class theme-light. Dark is the default. A saved "light" (or ?theme=light) is applied in the page <head> before first paint (template custom code), so this only
  // keeps the class, the button and the saved choice in step.
  var THEME_KEY = "hvk-theme";
  function isLight() { return root.classList.contains("theme-light"); }
  function syncTheme() {
    var light = isLight();
    root.dataset.theme = light ? "light" : "dark";
    $$("[data-sh-theme]").forEach(function (b) {
      b.setAttribute("aria-pressed", light ? "false" : "true");
      b.setAttribute("aria-label", light ? "Switch to the dark theme" : "Switch to the light theme");
      var lab = $(".sh-item__label", b); if (lab) lab.textContent = "Dark theme";
    });
    $$(".sh-top [data-sh-theme]").forEach(function (b) { b.setAttribute("data-sh-tip", light ? "Dark theme" : "Light theme"); });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-sh-theme]");
    if (!b) return;
    var light = !isLight();
    root.classList.toggle("theme-light", light);
    try { localStorage.setItem(THEME_KEY, light ? "light" : "dark"); } catch (err) { /* private mode: this visit only */ }
    syncTheme();
  });

  /* ---- 4 account menu ------------------------------------------------------------------------------------------------------------------ */
  var acctBtn = $("[data-sh-account]"), acctMenu = null;
  function placeMenu() {
    if (!acctBtn || !acctMenu) return;
    var r = acctBtn.getBoundingClientRect();
    acctMenu.style.top = Math.round(r.bottom + 6) + "px";
    acctMenu.style.right = Math.round(document.documentElement.clientWidth - r.right) + "px";
  }
  function closeAccount(restore) {
    if (!acctMenu || acctMenu.hidden) return;
    acctMenu.hidden = true; acctBtn.setAttribute("aria-expanded", "false");
    if (restore) acctBtn.focus();
  }
  function openAccount(where) {
    hideTip(); closeResults();
    placeMenu();
    acctMenu.hidden = false; acctBtn.setAttribute("aria-expanded", "true");
    var items = $$('[role="menuitem"]', acctMenu);
    (where === "last" ? items[items.length - 1] : items[0]).focus();
  }
  if (acctBtn) {
    acctMenu = $("#sh-account-menu");   // Designer-built in the Shell top bar component
    if (!acctMenu) {
    acctMenu = document.createElement("div");
    acctMenu.className = "sh-menu"; acctMenu.id = "sh-account-menu"; acctMenu.hidden = true;
    acctMenu.setAttribute("role", "menu"); acctMenu.setAttribute("aria-label", "Account");
    acctMenu.innerHTML = '<div class="sh-menu__head" role="none"><span class="sh-menu__name">' + esc(NAV.account.name) + '</span><span class="sh-menu__note">' + esc(NAV.account.note) + "</span></div>" +
      '<a class="sh-menu__item" role="menuitem" href="' + esc(NAV.account.language.href) + '" lang="fr">' + icon("language") + esc(NAV.account.language.label) + "</a>" +
      '<a class="sh-menu__item" role="menuitem" href="' + esc(NAV.account.signOut.href) + '">' + icon("signout") + esc(NAV.account.signOut.label) + "</a>";
    document.body.appendChild(acctMenu);
    }
    acctBtn.setAttribute("aria-haspopup", "menu"); acctBtn.setAttribute("aria-expanded", "false"); acctBtn.setAttribute("aria-controls", "sh-account-menu");
    acctBtn.setAttribute("data-sh-tip", "Account");
    acctBtn.addEventListener("click", function () { if (acctMenu.hidden) openAccount("first"); else closeAccount(true); });
    acctBtn.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); openAccount(e.key === "ArrowDown" ? "first" : "last"); }
    });
    acctMenu.addEventListener("keydown", function (e) {
      var items = $$('[role="menuitem"]', acctMenu), i = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
      else if (e.key === "Home") { e.preventDefault(); items[0].focus(); }
      else if (e.key === "End") { e.preventDefault(); items[items.length - 1].focus(); }
      else if (e.key === "Escape") { e.preventDefault(); closeAccount(true); }
      else if (e.key === "Tab") closeAccount(false);
    });
    acctMenu.addEventListener("click", function (e) { if (e.target.closest("a")) closeAccount(false); });
    document.addEventListener("click", function (e) { if (!acctMenu.hidden && !e.target.closest("#sh-account-menu, [data-sh-account]")) closeAccount(false); });
    window.addEventListener("resize", function () { if (!acctMenu.hidden) placeMenu(); });
  }

  /* ---- 2 search ------------------------------------------------------------------------------------------------------------------------ */
  var searchBox = $("[data-sh-search-box]"), searchToggle = $("[data-sh-search]"), input = null, results = null;
  var INDEX = [];
  (function buildIndex() {
    var groupOf = {};
    NAV.groups.forEach(function (g) { g.items.forEach(function (it) { groupOf[it.id] = g.label; }); });
    PRODUCTS.forEach(function (p) {
      INDEX.push({ kind: "product", label: p.name, sub: p.sub || WORDS.One, href: productHref(p.slug), icon: "products", words: (p.sub + " " + WORDS.one).toLowerCase() });
    });
    INDEX.push({ kind: "page", label: "Home", sub: "MLILY U", href: NAV.home.href, icon: "home", words: "home dashboard library start" });
    ALL.slice(1).forEach(function (it) { INDEX.push({ kind: "page", label: it.label, sub: (groupOf[it.id] ? groupOf[it.id] + " · " : "") + it.meta, href: it.href, icon: it.icon, words: it.job || "" }); });
    NAV.extras.forEach(function (x) { var p = byId(x.parent); INDEX.push({ kind: "page", label: x.label, sub: p ? p.label : "MLILY U", href: x.href, icon: p ? p.icon : "help", words: x.words || "" }); });
    NAV.utilities.forEach(function (u) { INDEX.push({ kind: "page", label: u.label, sub: u.external ? "Opens in a new tab" : "MLILY U", href: u.href, icon: u.icon, words: u.job || "", external: !!u.external }); });
  })();
  var active = -1, shownHits = [];
  // Thumbnails (2026-12-02): products and SKUs show the product's picture, pages keep their icon. Algolia hits carry it (record "image"); the local
  // products, the suggestions before typing and Recent take it from shell/search-thumbs.json (product path -> picture, written by
  // tools/build-algolia-records.py), loaded once, from where this file is served, the first time the field is used.
  var THUMBS = {}, thumbsAsked = false;
  var SHELL_HERE = (document.currentScript && document.currentScript.src || "").replace(/[^/]*$/, "");
  function loadThumbs() {
    if (thumbsAsked || !SHELL_HERE) return;
    thumbsAsked = true;
    fetch(SHELL_HERE + "search-thumbs.json").then(function (r) { return r.ok ? r.json() : {}; }).then(function (t) {
      THUMBS = t || {};
      if (results && !results.hidden && input) { if (input.value.trim()) renderResults(); else renderEmpty(); }
    }, function () { /* no thumbnails: the icons stay */ });
  }
  function thumbOf(it) { return it.thumb || (it.kind !== "page" && THUMBS[(it.href || "").split("?")[0]]) || ""; }

  // Algolia (2026-12-01 test, Ramir: "Let's start the Algolia test on the top search"). When the page sets window.MLILY_ALGOLIA = { appId, searchKey, index } (the
  // site's head code; the search-only key, which is public by design), products and SKUs of every category come from the Algolia index built by
  // tools/build-algolia-records.py (SKU and UPC, typo tolerance), and the pages stay local. To keep inside the free plan's monthly searches: 2 characters or
  // more, 160 ms after the last key, each query asked once per visit, the previous request cancelled. Any failure (a wrong key, no network) hands the rest of
  // the visit back to the local search. The free plan asks for "Search by Algolia" with the results.
  var ALG = window.MLILY_ALGOLIA && window.MLILY_ALGOLIA.appId && window.MLILY_ALGOLIA.searchKey ? window.MLILY_ALGOLIA : null;
  var algCache = {}, algTimer = 0, algCtl = null;
  function algFetch(q) {
    if (algCache[q]) return Promise.resolve(algCache[q]);
    if (algCtl) algCtl.abort();
    algCtl = window.AbortController ? new AbortController() : null;
    // the keys go in the address, as Algolia's own clients send them, so the browser makes one plain request (no preflight)
    var url = "https://" + ALG.appId + "-dsn.algolia.net/1/indexes/" + encodeURIComponent(ALG.index || "mlilyu_3_0") + "/query" +
      "?x-algolia-application-id=" + encodeURIComponent(ALG.appId) + "&x-algolia-api-key=" + encodeURIComponent(ALG.searchKey);
    // 20 hits (one search either way), so a product that ranks under a run of SKU rows still reaches the Products group
    // the "need" search options go with each query (2026-12-10: the dashboard refused every settings change): words that match nothing are dropped instead
    // of emptying the results, English stop words and plurals don't count, and highlighting covers title so taglineHit can tell what matched
    // 40 since page sections joined the index (2026-12-10): a product's sections and SKUs shouldn't push other products out of the first page
    var opts = { query: q, hitsPerPage: 40, removeWordsIfNoResults: "allOptional", queryLanguages: ["en"], removeStopWords: ["en"], ignorePlurals: ["en"],
      attributesToHighlight: ["name", "sku", "upc", "title", "feel", "size"], highlightPreTag: "<em>", highlightPostTag: "</em>",
      attributesToSnippet: ["title:14"], snippetEllipsisText: "\u2026" };
    return fetch(url, { method: "POST", body: JSON.stringify(opts), signal: algCtl ? algCtl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error("Algolia " + r.status); return r.json(); })
      .then(function (d) { algCache[q] = kindFirst(d.hits || [], q); return algCache[q]; });
  }
  // "Need" searches (2026-12-10, "cooler memory foam mattress"): Algolia ranks a name match above a type match, so "hot sleeper mattress" put the mattress
  // protectors first. When the words name a product type, records of that type move up; otherwise Algolia's order stands (the sort is stable).
  var KIND_WORDS = { mattress: "Mattress", mattresses: "Mattress", pillow: "Pillow", pillows: "Pillow", base: "Base", bases: "Base", adjustable: "Base",
    sheet: "Bedding", sheets: "Bedding", duvet: "Bedding", comforter: "Bedding", topper: "Bedding", bedding: "Bedding", protector: "Protector", protectors: "Protector" };
  function kindFirst(hits, q) {
    var kinds = {};
    q.toLowerCase().split(/[^a-z]+/).forEach(function (w) { if (KIND_WORDS[w]) kinds[KIND_WORDS[w]] = 1; });
    if (!Object.keys(kinds).length) return hits;
    return hits.map(function (h, i) { return { h: h, i: i, k: kinds[h.kind] ? 0 : 1 }; })
      .sort(function (a, b) { return a.k - b.k || a.i - b.i; }).map(function (x) { return x.h; });
  }
  // the tagline (the Price Book's subtitle) says why a product matched when the words hit it: "Adds 2” cooling foams + ActiveTemp™ PCM". A product record's
  // title starts with its tagline ("tagline | build | badges | description", tools/build-algolia-records.py), so a highlight in that first part means it matched.
  function taglineHit(h) {
    var t = h.type === "product" && h.tagline && h._highlightResult && h._highlightResult.title;
    return t && typeof t.value === "string" && t.value.split(" | ")[0].indexOf("<em>") >= 0 ? h.tagline : "";
  }
  // Matched words (2026-12-10, Ramir: "is algolia able to do words as well?" / "I think we have time to do that today"): the words that matched are tinted in
  // the result's name and line, as Algolia marks them (typos, synonyms and the unfinished last word included). Algolia's <em> marks become <mark class="sh-hit">;
  // the text between them is escaped. A product's line is its tagline when the words hit the tagline, else a 12-word snippet of its text around the match
  // (title = "tagline | build | badges | description", shown with " · "), else what it showed before. Pages and the local fallback mark the typed words.
  function marked(v) {
    var on = false, html = "";
    String(v == null ? "" : v).split(/(<em>|<\/em>)/).forEach(function (part) {
      if (part === "<em>") on = true; else if (part === "</em>") on = false;
      else if (part) html += on ? '<mark class="sh-hit">' + esc(part) + "</mark>" : esc(part);
    });
    return html;
  }
  function hl(h, attr) { var r = h._highlightResult && h._highlightResult[attr]; return r && typeof r.value === "string" && r.value.indexOf("<em>") >= 0 ? marked(r.value) : ""; }
  function lineHTML(h) {
    var t = h._highlightResult && h._highlightResult.title, sn = h._snippetResult && h._snippetResult.title;
    if (taglineHit(h)) return marked(t.value.split(" | ")[0]);
    if (sn && typeof sn.value === "string" && sn.value.indexOf("<em>") >= 0) return marked(sn.value.replace(/ \| /g, " · ").replace(/^\u2026\s*[a-z]\s+/i, "\u2026 "));   // "… s ergonomic": Algolia cut "pillow’s" at the apostrophe
    return "";
  }
  // Page sections (2026-12-10, Ramir: "back and stomach sleepers? maybe which mattress has the layers being typed in" / "Yes, build it"): the index holds each
  // product page's parts (a feel's row in Compare the feels, a layer, a question, At a glance, Features, What's inside; tools/build-algolia-records.py). A part
  // that matched shows in its product's row, never as a row of its own (Ramir kept matches in the rows): the row reads "Layers · …1.5” Latex-like AdaptiFoam®…"
  // and opens the page at that section. It takes over the row's line only when it matched a word the product's own record didn't (so "wellflex" still shows
  // WellFlex's tagline, not one of its questions). A part whose product didn't match brings the product in, in the part's place in the ranking.
  function words(h, attrs) {
    var w = {};
    attrs.forEach(function (a) { var r = h._highlightResult && h._highlightResult[a]; (r && r.matchedWords || []).forEach(function (x) { w[String(x).toLowerCase()] = 1; }); });
    return w;
  }
  function partLine(h) {
    var sn = h._snippetResult && h._snippetResult.title, v = sn && typeof sn.value === "string" && sn.value.indexOf("<em>") >= 0 ? sn.value : "";
    return v ? esc(h.section) + " · " + marked(v.replace(/^\u2026\s*[a-z]\s+/i, "\u2026 ")) : "";
  }
  function withParts(hits) {
    var rows = [], at = {};
    hits.forEach(function (h) {
      if (h.type === "sku") { rows.push({ h: h }); return; }
      var key = h.type === "section" ? h.product : h.objectID, row = at[key];
      if (!row) { row = at[key] = { key: key }; rows.push(row); }
      if (h.type === "section") { if (!row.part) row.part = h; } else row.h = h;
    });
    return rows.map(function (row) {
      if (!row.part) return algItem(row.h);
      var part = row.part, line = partLine(part);
      if (row.h) {
        var own = words(row.h, ["name", "alias", "title", "feel", "size"]), mine = words(part, ["title", "feel"]), extra = Object.keys(mine).some(function (w) { return !own[w]; });
        var it = algItem(row.h);
        if (!extra || !line) return it;
        it.subHTML = line; it.sub = [row.h.kind, part.section].join(" · "); it.href = part.url;
        return it;
      }
      return { kind: "product", label: part.name, sub: [part.kind, part.section].join(" · "), href: part.url, icon: "products", thumb: part.image || "",
        labelHTML: hl(part, "name") || esc(part.name), subHTML: line || esc(part.kind + " · " + part.section) };
    });
  }
  function algItem(h) {
    var price = h.msrp != null ? "$" + Number(h.msrp).toLocaleString("en-US") : "";
    if (h.type === "sku") return { kind: "sku", label: h.sku, sub: [h.name, h.feel, h.size, h.color, price].filter(Boolean).join(" · "), href: h.url, icon: "specs", thumb: h.image || "",
      labelHTML: hl(h, "sku") || esc(h.sku),
      subHTML: [hl(h, "name") || esc(h.name), hl(h, "feel") || esc(h.feel), hl(h, "size") || esc(h.size), esc(h.color), esc(price)].filter(Boolean).join(" · ") };
    var count = h.skuCount ? h.skuCount + (h.skuCount === 1 ? " SKU" : " SKUs") : "", line = lineHTML(h);
    return { kind: "product", label: h.name, sub: [h.kind, taglineHit(h) || h.meta || h.alias || count].filter(Boolean).join(" · "), href: h.url, icon: "products", thumb: h.image || "",
      labelHTML: hl(h, "name") || esc(h.name), subHTML: [esc(h.kind), line || esc(h.meta || h.alias || count)].filter(Boolean).join(" · ") };
  }
  // the typed words, marked where a word starts with one (pages and the local fallback, which Algolia doesn't mark)
  function localMark(text, q) {
    var words = q.toLowerCase().split(/\s+/).filter(function (w) { return w.length >= 2; }).map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); });
    text = String(text == null ? "" : text);
    if (!words.length) return esc(text);
    var re = new RegExp("(^|[^a-z0-9])(" + words.join("|") + ")", "gi"), html = "", at = 0, m;
    while ((m = re.exec(text))) { var s0 = m.index + m[1].length; html += esc(text.slice(at, s0)) + '<mark class="sh-hit">' + esc(m[2]) + "</mark>"; at = s0 + m[2].length; if (!m[0].length) re.lastIndex++; }
    return html + esc(text.slice(at));
  }
  function withMarks(it, q) { var c = {}; for (var k in it) c[k] = it[k]; c.labelHTML = localMark(it.label, q); c.subHTML = localMark(it.sub, q); return c; }
  (function () {   // the tint: the theme's link colour (Good Blue on dark, Best Blue on light) at 24% behind the text colour; no shadow
    if (document.getElementById("sh-hit-css")) return;
    var st = document.createElement("style"); st.id = "sh-hit-css";
    st.textContent = ".sh-results mark.sh-hit{background:rgba(162,194,250,.24);background:color-mix(in srgb,var(--_theme---link,#a2c2fa) 24%,transparent);" +
      "color:var(--_theme---text,#fff);border-radius:3px;padding:0 1px;margin:0 -1px;font:inherit}";
    (document.head || document.documentElement).appendChild(st);
  })();
  function score(it, q) {
    var l = it.label.toLowerCase(), w = (it.sub + " " + it.words).toLowerCase();
    if (l.indexOf(q) === 0) return 3;
    if (l.indexOf(q) > 0) return 2;
    if (w.indexOf(q) >= 0) return 1;
    return 0;
  }
  var BROWSE = [["Mattresses", "mattresses"], ["Pillows", "pillows"], ["Adjustable Bases", "bases"], ["Bedding & Protectors", "bedding"]].map(function (t) {
    return { kind: "page", label: t[0], sub: "Products", href: "/products?type=" + t[1], icon: "products" };
  }).concat([{ kind: "page", label: "Find Specs", sub: "SKU, UPC, MSRP and box details", href: "/find-specs", icon: "specs" }]);
  function renderResults() {
    var q = input.value.trim().toLowerCase();
    if (!q) { renderEmpty(); return; }
    var hits = INDEX.map(function (it) { return { it: it, s: score(it, q) }; }).filter(function (h) { return h.s > 0; }).sort(function (a, b) { return b.s - a.s; })
      .map(function (h) { return h.it; });
    var prods = hits.filter(function (it) { return it.kind === "product"; }).slice(0, 6), skus = [];
    var pages = hits.filter(function (it) { return it.kind === "page"; }).slice(0, 6);
    var fromAlg = !!(ALG && q.length >= 2 && algCache[q]);
    if (fromAlg) {
      var ah = withParts(algCache[q]);
      prods = ah.filter(function (it) { return it.kind === "product"; }).slice(0, 5);
      skus = ah.filter(function (it) { return it.kind === "sku"; }).slice(0, 5);
      pages = pages.slice(0, 4);
    }
    if (!fromAlg) prods = prods.map(function (it) { return withMarks(it, q); });
    pages = pages.map(function (it) { return withMarks(it, q); });
    if (!fromAlg && ALG && q.length >= 2) {
      // local results now; Algolia's replace them when they arrive, if the field still says the same
      clearTimeout(algTimer);
      algTimer = setTimeout(function () {
        algFetch(q).then(function () { if (input.value.trim().toLowerCase() === q && document.activeElement === input) renderResults(); }, function (err) {
          if (err && err.name === "AbortError") return;
          ALG = null;
          if (window.console) console.warn("Search: Algolia unavailable, using the local search.", err);
        });
      }, 160);
    }
    var notes = [], browse = [];
    if (!prods.length && !skus.length && !pages.length) {
      notes.push('No ' + (fromAlg ? "products, SKUs or pages" : "pages or " + WORDS.many) + ' match “' + esc(input.value.trim()) + "”.");
      browse = BROWSE;   // 2026-12-10: never a dead end; the product types and Find Specs to look through instead
    }
    notes.push(fromAlg ? "Files and PDFs join this search later."   // the "Search by Algolia" credit sits in the modal's footer
      : "Files and PDFs join this search later. For now it finds pages and " + WORDS.many + ".");
    paint([[fromAlg ? "Products" : WORDS.Many, prods], ["SKUs", skus], ["Pages", pages], ["Browse instead", browse]], notes, browse.length ? -1 : 0);
  }
  // a row's picture: the product photo where there is one (cover-cropped square), else the icon in the same square, so names line up
  function art(it) {
    var src = thumbOf(it);
    return src ? '<span class="sh-option__thumb"><img src="' + esc(src) + '" alt="" loading="lazy" decoding="async" width="44" height="44"></span>'
      : '<span class="sh-option__thumb is-icon">' + icon(it.icon) + "</span>";
  }
  // the open list: labelled groups of options, then notes; `first` is the option highlighted on open (-1: none, so Enter on an empty field goes nowhere)
  function paint(groups, notes, first) {
    shownHits = [].concat.apply([], groups.map(function (g) { return g[1]; }));
    active = shownHits.length ? first : -1;
    var n = 0, html = "";
    groups.forEach(function (g) {
      var label = g[0], list = g[1];
      if (!list.length) return;
      html += '<div role="group" aria-label="' + label + '"><p class="sh-results__label" aria-hidden="true">' + label + "</p>";
      list.forEach(function (it) {
        var i = n++;
        html += '<a class="sh-option' + (i === active ? " is-active" : "") + '" role="option" id="sh-opt-' + i + '" aria-selected="' + (i === active) + '" href="' + esc(it.href) + '"' +
          (it.external ? ' target="_blank" rel="noopener"' : "") + ' data-sh-opt="' + i + '" tabindex="-1">' + art(it) +
          '<span class="sh-option__text"><span class="sh-option__name">' + (it.labelHTML || esc(it.label)) + (it.external ? EXT : "") + '</span><span class="sh-option__sub">' + (it.subHTML || esc(it.sub)) + "</span></span>" +
          '<span class="sh-option__enter" aria-hidden="true">↵</span></a>';
      });
      html += "</div>";
    });
    notes.forEach(function (t) { html += '<p class="sh-results__note">' + t + "</p>"; });
    results.innerHTML = html;
    results.hidden = false;
    input.setAttribute("aria-expanded", "true");
    if (active >= 0) input.setAttribute("aria-activedescendant", "sh-opt-" + active); else input.removeAttribute("aria-activedescendant");
  }

  // Empty field (2026-12-01, Ramir: "just wished it pre-showed something like most search bars when clicked on rather than show something after typed"): clicking
  // or tabbing into the field opens suggestions before any typing. Recent: the last results opened from this search, kept in this browser ("mlilyu-search-recent",
  // 4 shown); then this page's products (the mattresses on a mattress page, the pillows on a pillow page; the open one left out); then Find Specs. Only pages that
  // exist on the 3.0 site. Nothing is highlighted, so Enter on an empty field does nothing; Down arrow walks the list.
  var RECENT_KEY = "mlilyu-search-recent";
  function recent() { try { var r = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]"); return Array.isArray(r) ? r : []; } catch (e) { return []; } }
  function remember(it) {
    if (!it || it.external || !it.href) return;
    var r = recent().filter(function (x) { return !(x.href === it.href && x.label === it.label); });
    r.unshift({ label: it.label, sub: it.sub || "", href: it.href, icon: it.icon || "search", kind: it.kind || "", thumb: thumbOf(it) });
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(r.slice(0, 6))); } catch (e) { /* private mode: not kept */ }
  }
  function renderEmpty() {
    var here = location.pathname.replace(/\/$/, "");
    var rec = recent().filter(function (x) { return x.href.split("?")[0] !== here; }).slice(0, 4);
    var prods = INDEX.filter(function (it) { return it.kind === "product" && it.href !== here; }).slice(0, 7);
    var pages = INDEX.filter(function (it) { return it.kind === "page" && it.href === "/find-specs" && here !== "/find-specs"; });
    paint([["Recent", rec], [WORDS.Many, prods], ["Go to", pages]], [ALG ? "Search a product, SKU or UPC." : "Search a product or page."], -1);
  }
  function setActive(i, byPointer) {
    var opts = $$("[data-sh-opt]", results);
    if (!opts.length) return;
    active = (i + opts.length) % opts.length;
    opts.forEach(function (o, k) { o.classList.toggle("is-active", k === active); o.setAttribute("aria-selected", k === active ? "true" : "false"); });
    input.setAttribute("aria-activedescendant", "sh-opt-" + active);
    if (!byPointer) opts[active].scrollIntoView({ block: "nearest" });
  }
  function closeResults() {
    if (!results) return;
    results.hidden = true; results.innerHTML = ""; shownHits = []; active = -1;
    input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant");
  }
  function go(it) {
    if (!it) return;
    remember(it);
    if (it.external) { window.open(it.href, "_blank", "noopener"); closePalette(); return; }
    input.value = ""; closePalette();
    location.href = it.href;
  }
  // Search modal (2026-12-03, Ramir, with the Algolia dashboard's command palette: "change up the search to have it open a modal type look like this"). The top bar
  // field is now the button that opens it (click, Enter or Space, ⌘K); under 992 px the search icon does. A centred panel over a scrim: the field, the same
  // suggestions and results, then the keys (↓↑ Navigate, ↵ Select, Esc Close). It is a layer like the drawer: Esc, the scrim or × close it, Tab stays
  // inside, focus goes back to what opened it. Not over another dialog. Under 768 px it fills the screen. What was typed stays for the next open.
  var palette = null;
  function openPalette(from) {
    if (!palette) return;
    if (openLayerEl === palette) { input.focus(); return; }
    loadThumbs();
    openLayer(palette, from || null, input);
    renderResults();
  }
  function closePalette(restore) {
    if (openLayerEl === palette) closeLayer(restore);
  }
  if (searchBox) {
    // the top bar field: a button that opens the modal, still drawn as a field
    searchBox.setAttribute("role", "button"); searchBox.tabIndex = 0;
    searchBox.setAttribute("aria-haspopup", "dialog"); searchBox.setAttribute("aria-controls", "sh-palette"); searchBox.setAttribute("aria-expanded", "false");
    searchBox.setAttribute("aria-label", NAV.search.label);
    searchBox.addEventListener("pointerenter", loadThumbs, { once: true });
    searchBox.addEventListener("click", function () { openPalette(searchBox); });
    searchBox.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPalette(searchBox); }
    });
    // The modal is built in Webflow, in the Shell top bar component (2026-12-03, Ramir: "make sure our changes ... are reflected in the webflow designer"):
    // [data-sh-palette] with its scrim, field row, results list and keys row. The script only moves it to <body> (the top bar is fixed at z-index 70, which
    // would cap the modal under the drawers) and drives it.
    palette = $("[data-sh-palette]");
  }
  if (searchBox && palette) {
    palette.hidden = true;
    if (!palette.id) palette.id = "sh-palette";
    document.body.appendChild(palette);
    var form = $("[data-sh-palette-form]", palette);
    input = $("[data-sh-palette-input]", palette);
    results = $("[data-sh-palette-results]", palette);
    results.classList.add("sh-results"); results.hidden = true;
    input.setAttribute("aria-label", NAV.search.label);
    var credit = $(".sh-palette__credit", palette);
    if (credit) { credit.target = "_blank"; credit.rel = "noopener"; if (!ALG) credit.remove(); }
    form.addEventListener("submit", function (e) { e.preventDefault(); go(active >= 0 ? shownHits[active] : input.value.trim() ? shownHits[0] : null); });
    input.addEventListener("input", renderResults);
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); if (results.hidden) renderResults(); else setActive(active + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
    });
    results.addEventListener("mousedown", function (e) { e.preventDefault(); });   // keep the field focused while picking
    results.addEventListener("click", function (e) {
      var o = e.target.closest("[data-sh-opt]");
      if (!o) return;
      e.preventDefault();
      go(shownHits[+o.getAttribute("data-sh-opt")]);
    });
    // the pointer picks the row it is over, so ↵ and the highlight agree
    results.addEventListener("mousemove", function (e) {
      var o = e.target.closest("[data-sh-opt]");
      if (o && +o.getAttribute("data-sh-opt") !== active) setActive(+o.getAttribute("data-sh-opt"), true);
    });
    if (searchToggle) {
      searchToggle.setAttribute("aria-haspopup", "dialog"); searchToggle.setAttribute("aria-controls", "sh-palette"); searchToggle.setAttribute("aria-expanded", "false");
      searchToggle.addEventListener("click", function () { openPalette(searchToggle); });
    }
  }
  // ⌘K (Mac) / Ctrl K opens search, even from another field, and closes it again; not over another dialog or an open menu. 2026-12-03, Ramir: "k command
  // to the top and / to the left nav". The key cap says which: Webflow's text, set here too so other platforms read Ctrl K.
  var topKbd = $(".sh-kbd", top);
  if (topKbd) topKbd.textContent = isMac ? "⌘K" : "Ctrl K";
  if (searchBox) searchBox.setAttribute("aria-keyshortcuts", isMac ? "Meta+K" : "Control+K");
  document.addEventListener("keydown", function (e) {
    if (!(isMac ? e.metaKey : e.ctrlKey) || e.altKey || e.shiftKey || (e.key !== "k" && e.key !== "K") || e.defaultPrevented) return;
    if (!palette) return;
    if (openLayerEl === palette) { e.preventDefault(); closePalette(true); return; }
    if (openLayerEl || document.querySelector("dialog[open]")) return;
    e.preventDefault();
    openPalette(mqDesk.matches ? searchBox : searchToggle);
    input.select();
  });

  /* ---- 6 Mattress index ----------------------------------------------------------------------------------------------------------------- */
  var aside = $(".side-index");
  var secList = $(".side-index__sections");
  var STICKY = 64, SPY_LINE = STICKY + 80, lockUntil = 0, activeId = null;
  if (aside && secList) {
    // the sections sit under the mattress they belong to
    if (current) current.el.parentNode.insertBefore(secList, current.el.nextSibling);
    else secList.hidden = true;
    PRODUCTS.forEach(function (p) {
      var item = p.el.closest(".w-dyn-item") || p.el.parentNode;
      item.classList.add("side-index__group");
      item.setAttribute("data-name", p.name.toLowerCase());
    });
    SECTIONS.forEach(function (s) {
      if (s.li) s.li.setAttribute("data-name", s.label.toLowerCase());
      if (s.li && !shown(nodeOf(s))) { s.li.hidden = true; s.li.setAttribute("data-absent", ""); }   // only the sections this mattress has
    });
    var empty = $(".side-index__empty", aside);   // Designer-built on the product templates
    if (!empty) {
      empty = document.createElement("p");
      empty.className = "side-index__empty"; empty.hidden = true; empty.textContent = "No matches";
      $(".side-index__nav", aside).appendChild(empty);
    }

    // search field
    var sBox = $("[data-sh-index-search]", aside), sPh = $(".side-index__placeholder", aside), sKbd = $(".side-index__kbd", aside);
    var sInput = document.createElement("input");
    sInput.type = "search"; sInput.className = "side-index__input";
    sInput.placeholder = sPh ? sPh.textContent.trim() : "Search";
    sInput.setAttribute("aria-label", "Search " + WORDS.many + " and sections");
    sInput.autocomplete = "off"; sInput.spellcheck = false;
    if (sPh) sPh.parentNode.replaceChild(sInput, sPh);
    if (sKbd) sKbd.textContent = "/";   // was ⌘K / Ctrl K (2026-12-03, Ramir: "/ to the left nav")
    sInput.setAttribute("aria-keyshortcuts", "/");
    if (sBox) sBox.addEventListener("click", function (e) { if (e.target !== sInput) sInput.focus(); });

    var setSection = function (id) {
      if (id === activeId) return;
      activeId = id;
      SECTIONS.forEach(function (s) { if (s.id === id) s.link.setAttribute("aria-current", "true"); else s.link.removeAttribute("aria-current"); });
    };
    var spyIndex = function (force) {
      if (!force && Date.now() < lockUntil) return;
      var live = liveSections();
      if (!live.length) return;
      var act = live[0];
      live.forEach(function (s) { if (nodeOf(s).getBoundingClientRect().top <= SPY_LINE) act = s; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) act = live[live.length - 1];
      setSection(act.id);
    };
    var goSection = function (id) {
      var s = SECTIONS.filter(function (x) { return x.id === id; })[0];
      if (!s) return;
      lockUntil = Date.now() + 1000;   // let the smooth scroll land without the spy flickering through what it passes
      setSection(id);
      jumpTo(nodeOf(s));
      if (history.replaceState) history.replaceState(null, "", "#" + id);
    };
    aside.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest(".side-index__section");
      // stopPropagation: webflow.js also scrolls in-page "#" links (offset by the top bar only), which would undo the jump under the sticky breadcrumb
      if (a) { e.preventDefault(); e.stopPropagation(); goSection(a.getAttribute("href").slice(1)); return; }
      var p = e.target.closest && e.target.closest('.side-index__product[aria-current="page"]');
      if (p) { e.preventDefault(); window.scrollTo({ top: 0, behavior: smooth() }); }
    });
    // filter: a mattress stays when its name matches (with all its sections); otherwise only for the sections that match
    var filter = function () {
      var q = sInput.value.trim().toLowerCase(), any = false;
      $$(".side-index__group", aside).forEach(function (g) {
        var nameHit = !q || g.getAttribute("data-name").indexOf(q) >= 0, subHit = false;
        $$("li[data-name]", g).forEach(function (li) {
          if (li.hasAttribute("data-absent")) { li.hidden = true; return; }
          var hit = nameHit || li.getAttribute("data-name").indexOf(q) >= 0;
          li.hidden = !hit;
          if (hit && !nameHit) subHit = true;
        });
        g.hidden = !(nameHit || subHit);
        if (!g.hidden) any = true;
      });
      empty.hidden = any;
    };
    var firstMatch = function () {
      var q = sInput.value.trim().toLowerCase();
      if (!q) return null;
      var groups = $$(".side-index__group:not([hidden])", aside);
      for (var i = 0; i < groups.length; i++) {
        if (groups[i].getAttribute("data-name").indexOf(q) >= 0) return $(".side-index__product", groups[i]);
        var li = $("li[data-name]:not([hidden]) .side-index__section", groups[i]);
        if (li) return li;
      }
      return null;
    };
    sInput.addEventListener("input", filter);
    sInput.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); sInput.value = ""; filter(); sInput.blur(); return; }
      if (e.key === "Enter") {
        e.preventDefault();
        var m = firstMatch();
        if (!m) return;
        sInput.value = ""; filter(); sInput.blur();
        if (m.classList.contains("side-index__section")) goSection(m.getAttribute("href").slice(1));
        else m.click();
      }
    });
    // "/" focuses the index search: not while typing, not over a dialog or an open menu. Tablet and phone have no index, so "/" stays the browser's there.
    document.addEventListener("keydown", function (e) {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
      var t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (openLayerEl || document.querySelector("dialog[open]") || !shown(aside)) return;
      e.preventDefault();
      sInput.focus(); sInput.select();
    });
    var spyQueued = false;
    window.addEventListener("scroll", function () {
      if (spyQueued) return;
      spyQueued = true;
      requestAnimationFrame(function () { spyQueued = false; spyIndex(false); });
    }, { passive: true });
    window.addEventListener("load", function () { spyIndex(true); });
    spyIndex(true);
  }

  /* ---- 7 tablet and phone: the PDP bar and its two dropdowns (mattress pages only) ---------------------------------------------------- */
  var reveal = function () {};   // the layers call this; only mattress pages have the bar it shows
  if ($(".pdp-page")) (function () {
  // the bar, the sheet and the breadcrumb switch are Designer-built on the four product templates (names bound to the CMS); built here only if missing
  var bar = $(".sh-pdpbar"), sheet = $("#sh-sheet");
  if (!bar) {
  bar = document.createElement("div");
  bar.className = "sh-pdpbar"; bar.setAttribute("role", "navigation"); bar.setAttribute("aria-label", WORDS.One + " index");
  bar.innerHTML = '<button type="button" class="sh-js-btn sh-pdpbar__switch" aria-haspopup="dialog" aria-expanded="false" aria-controls="sh-sheet" data-sh-sheet-open="mattresses">' +
      '<span class="sh-pdpbar__name">' + esc(current ? current.name : WORDS.Many) + "</span>" + icon("selector", "sh-switch-icon") + "</button>" +
    '<button type="button" class="sh-js-btn sh-pdpbar__sections" aria-haspopup="dialog" aria-expanded="false" aria-controls="sh-sheet" data-sh-sheet-open="sections" aria-label="On this page">' +
      '<span class="sh-pdpbar__section" data-sh-section-name>On this page</span>' + icon("caret", "sh-caret") + "</button>";
  document.body.appendChild(bar);
  }
  if (!sheet) {
  sheet = document.createElement("div");
  sheet.className = "sh-sheet"; sheet.id = "sh-sheet"; sheet.hidden = true;
  sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-modal", "true"); sheet.setAttribute("aria-labelledby", "sh-sheet-title");
  sheet.innerHTML = '<div class="sh-sheet__scrim" data-sh-close></div><div class="sh-sheet__panel"><h2 class="sh-vh" id="sh-sheet-title">' + WORDS.Many + '</h2><div class="sh-sheet__body"></div></div>';
  document.body.appendChild(sheet);
  }
  // Before the bar appears, the breadcrumb's current mattress opens the same list (shell.css shows this button at 1100 px and under)
  var crumbNow = $(".page-crumbs__current"), crumbBuilt = $(".sh-crumb-switch");
  if (crumbBuilt) {
    if (current) crumbBuilt.setAttribute("aria-label", "Switch " + WORDS.one + ". Current: " + current.name);
    else crumbBuilt.hidden = true;   // no index entry for this page: the plain breadcrumb stays
  } else if (crumbNow && current) {
    var crumbSwitch = document.createElement("button");
    crumbSwitch.type = "button"; crumbSwitch.className = "sh-crumb-switch";
    crumbSwitch.setAttribute("aria-haspopup", "dialog"); crumbSwitch.setAttribute("aria-expanded", "false"); crumbSwitch.setAttribute("aria-controls", "sh-sheet");
    crumbSwitch.setAttribute("aria-label", "Switch " + WORDS.one + ". Current: " + current.name);
    crumbSwitch.setAttribute("data-sh-sheet-open", "mattresses");
    crumbSwitch.innerHTML = "<span>" + esc(current.name) + "</span>" + icon("selector", "sh-switch-icon");
    crumbNow.parentNode.insertBefore(crumbSwitch, crumbNow.nextSibling);
  }
  var sheetBody = $(".sh-sheet__body", sheet), sheetSecs = [];
  function sectionAt(secs) {   // the last section whose top has reached the landing line
    var line = jumpOffset() + 24, at = -1;
    secs.forEach(function (s, i) { if (nodeOf(s).getBoundingClientRect().top <= line) at = i; });
    return at;
  }
  function fillSheet(kind) {
    sheet.setAttribute("data-kind", kind);
    if (kind === "sections") {
      var secs = liveSections(), at = Math.max(0, sectionAt(secs));
      $("#sh-sheet-title").textContent = "On this page";
      sheetSecs = secs;
      sheetBody.innerHTML = '<ul class="sh-sheet__list">' + secs.map(function (s, i) {
        return '<li><button type="button" class="sh-sheet__link" data-sh-jump="' + i + '"' + (i === at ? ' aria-current="true"' : "") + '><span class="sh-sheet__name">' + esc(s.label) + "</span>" + (i === at ? TICK : "") + "</button></li>";
      }).join("") + "</ul>";
      return $("[data-sh-jump][aria-current]", sheetBody) || $("[data-sh-jump]", sheetBody);
    }
    $("#sh-sheet-title").textContent = WORDS.Many;
    sheetBody.innerHTML = '<ul class="sh-sheet__list">' + PRODUCTS.map(function (p) {
      var cur = p.slug === CUR;
      return '<li><a class="sh-sheet__link" href="' + esc(productHref(p.slug)) + '"' + (cur ? ' aria-current="page"' : "") + ' data-sh-product><span class="sh-sheet__name">' + esc(p.name) +
        '</span><span class="sh-sheet__sub">' + esc(p.sub) + "</span>" + (cur ? TICK : '<span class="sh-sheet__tick"></span>') + "</a></li>";
    }).join("") + "</ul>";
    return $("[data-sh-product][aria-current]", sheetBody) || $("[data-sh-product]", sheetBody);
  }
  document.addEventListener("click", function (e) {
    var o = e.target.closest && e.target.closest("[data-sh-sheet-open]");
    if (o) {
      if (openLayerEl === sheet && sheet.getAttribute("data-kind") === o.getAttribute("data-sh-sheet-open")) { closeLayer(true); return; }   // its button again closes the list
      var f = fillSheet(o.getAttribute("data-sh-sheet-open"));
      openLayer(sheet, o, f);
      if (f) f.scrollIntoView({ block: "nearest" });
      return;
    }
    var j = e.target.closest && e.target.closest("[data-sh-jump]");
    if (j) {
      var s = sheetSecs[+j.getAttribute("data-sh-jump")];
      closeLayer(true);
      if (s) { jumpTo(nodeOf(s)); var nm = $("[data-sh-section-name]", bar); if (nm) nm.textContent = s.label; }
      return;
    }
    var m = e.target.closest && e.target.closest('.sh-sheet [data-sh-product][aria-current="page"]');
    if (m) { e.preventDefault(); closeLayer(false); window.scrollTo({ top: 0, behavior: smooth() }); }
  });
  var spyName = $("[data-sh-section-name]", bar), barQueued = false, barOn = null;
  var heroTitle = $(".product-hero__title") || $("h1");
  reveal = function () {
    var past = !heroTitle || !shown(heroTitle) || heroTitle.getBoundingClientRect().bottom < topH();
    var on = past || openLayerEl === sheet;
    if (on !== barOn) { barOn = on; root.classList.toggle("sh-pdpbar-on", on); }
  };
  function barTick() {
    barQueued = false;
    reveal();
    if (!shown(bar)) return;
    var secs = liveSections(), at = sectionAt(secs);
    var label = at < 0 ? "On this page" : secs[at].label;
    if (spyName.textContent !== label) spyName.textContent = label;
  }
  function queueBar() { if (!barQueued) { barQueued = true; requestAnimationFrame(barTick); } }
  window.addEventListener("scroll", queueBar, { passive: true });
  window.addEventListener("resize", queueBar);
  barTick();
  })();

  /* ---- 8 tooltips ----------------------------------------------------------------------------------------------------------------------- */
  var tipBox = document.createElement("div");
  tipBox.className = "sh-tip"; tipBox.setAttribute("aria-hidden", "true");
  document.body.appendChild(tipBox);
  var tipFor = null;
  function showTip(el) {
    var text = el.getAttribute("data-sh-tip");
    if (!text) return;
    var inRail = !!el.closest(".sh-rail");
    if (inRail && root.getAttribute("data-rail") !== "compact") return;   // the labels are showing
    tipBox.textContent = text;
    var r = el.getBoundingClientRect(), w = tipBox.offsetWidth;
    var x = Math.min(window.innerWidth - w - 8, Math.max(8, r.left + (r.width - w) / 2)), y = r.bottom + 8;
    if (inRail) { x = r.right + 8; y = r.top + (r.height - tipBox.offsetHeight) / 2; }   // compact rail: beside the icon
    tipBox.style.transform = "translate(" + Math.round(x) + "px," + Math.round(y) + "px)";
    tipBox.classList.add("is-on");
    tipFor = el;
  }
  function hideTip() { tipBox.classList.remove("is-on"); tipFor = null; }
  document.addEventListener("pointerover", function (e) {
    var el = e.target.closest && e.target.closest("[data-sh-tip]");
    if (el && el !== tipFor && !(acctMenu && !acctMenu.hidden && el === acctBtn)) showTip(el); else if (!el && tipFor) hideTip();
  });
  document.addEventListener("focusin", function (e) { var el = e.target.closest && e.target.closest("[data-sh-tip]"); if (el && el.matches(":focus-visible")) showTip(el); else hideTip(); });
  document.addEventListener("focusout", hideTip);
  window.addEventListener("scroll", hideTip, { passive: true });
  [menuBtn, acctBtn].forEach(function (b) { if (b) b.addEventListener("click", hideTip); });

  syncTheme();
  // a page without the Mattress index can hand the top bar's search its mattresses (find-specs/find-specs.js does)
  function addProducts(list) {
    list.slice().reverse().forEach(function (p) {
      INDEX.unshift({ kind: "product", label: p.name, sub: p.sub || "Mattress", href: productHref(p.slug), icon: "products", words: ((p.sub || "") + " mattress").toLowerCase() });
    });
  }
  // Opened at a section (2026-12-10, search's page-section matches: /products/mattresses/wellflex#compare-feels, ?feel=3-0-plusher#layers): the browser's own
  // jump leaves the section's heading under the top bar, so once the page has loaded it lines up the way the section list's jumps do (jumpOffset). ?feel=
  // presses that feel's Layers button first (pdp.js loads before this file on the product templates), for a layer only that feel has.
  (function () {
    var f = (location.search.match(/[?&]feel=([a-z0-9-]+)/) || [])[1], id = decodeURIComponent(location.hash.slice(1));
    var known = id && SECTIONS.some(function (x) { return x.id === id; });
    if (!f && !known) return;
    var slug = function (t) { return String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); };
    // the photos above load lazily and push the section down after the jump, so it lines up again as the page settles, until the person scrolls themselves
    var held = true, stop = function () { held = false; };
    ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (ev) { window.addEventListener(ev, stop, { once: true, passive: true }); });
    var align = function () {
      var n = held && known && document.getElementById(id);
      if (n) window.scrollTo({ top: Math.max(0, n.getBoundingClientRect().top + window.scrollY - jumpOffset()), behavior: "auto" });
    };
    var go = function () {
      var b = f && [].slice.call(document.querySelectorAll(".layers__feel")).filter(function (x) { return slug(x.textContent) === f; })[0];
      if (b) b.click();
      align(); [250, 700, 1400, 2500].forEach(function (ms) { setTimeout(align, ms); });
    };
    if (document.readyState === "complete") setTimeout(go, 0); else window.addEventListener("load", function () { setTimeout(go, 0); });
  })();
  window.MLILY_SHELL = { addProducts: addProducts, jumpOffset: jumpOffset, jumpTo: jumpTo, closeMenus: function () { closeLayer(false); closeAccount(false); closeResults(); } };
})();
