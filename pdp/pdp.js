/* MLILY U 3.0, product page templates (Mattresses and Pillows): the behaviour the Webflow build can't do on its own. Same behaviour as the prototype
   (mlilyu-3-0-shell: js/product-page.js, js/page-actions.js, js/type-marks.js), rewritten for the Webflow markup (README "Product page").
   Needs Swiper 11 (cdnjs) for the photo strip; without it the strip stays a native scroller. Everything here is optional on top of a
   page that already reads correctly without JavaScript.

   Bases (2026-12-01): the Bases template sets data-product-kind="base"; Compare bases marks this page's column (and hides itself on a base it doesn't list).
   1  ® marks: wrapped in .reg-mark (60 %, raised)
   2  "#" links that are buttons: no jump to the top; 2b empty facts and sections
   3  Actions row: Find Specs / Compare open their dialogs (dialogs.js); Photos / Layers scroll to their section; keys S, C, P and L
   4  Copy page: copies the page as Markdown; its menu adds View as Markdown, Copy for my listing and opening a chat (nothing is sent to any service)
   5  Training: the checklist collapses to two rows with a fade and "Show more"; the card fires a `video-open` event (no player yet)
   6  Photos: Swiper (endless, free drag with momentum, arrows, keyboard); a photo or "View all photos" opens the lightbox (built in Designer; lightbox.js adds the behaviour)
   7  Layers: the feel toggle fades the first feel's rows out and the other feel's in; a row opens the layer drawer (layer-drawer.js);
      7b a Firmness row opens the feel drawer (built in Designer; feel-drawer.js adds the behaviour);
      7c a Sizes chip opens the size drawer (built in Designer; size-drawer.js adds the behaviour)
   8  Common questions: "Show all N questions" swaps the first five for the full list
   9  Pairs with: links to mlilyusa.com open in a new tab
   10 In the lineup (Mattresses, 2026-12-23): chart and table built in Designer from the Mattresses CMS; this sorts the chart firm first,
      places each feel range on the 7-step scale, lights this page's mattress and formats the Queen MSRP */
(function () {
  "use strict";
  var main = document.querySelector(".pdp-page");
  if (!main) return;
  var KIND = { pillow: "pillow", base: "base", bedding: "bedding" }[main.getAttribute("data-product-kind")] || "mattress";   // set on main.pdp-page in the Pillows, Bases and Bedding templates
  var PRODUCT_BASE = { pillow: "/products/pillows/", base: "/products/bases/", bedding: "/products/bedding/" }[KIND] || "/products/mattresses/";
  window.MLILY_PRODUCT = { kind: KIND, base: PRODUCT_BASE };
  // What this mattress's variants are called (2026-12-28): the Firmness label comes from the CMS (Mattresses > Options label); the Essentials come in thicknesses, not feels
  var THICK = KIND === "mattress" && /^thickness$/i.test(((document.querySelector("#firmness-label") || {}).textContent || "").trim());
  window.MLILY_OPTION = THICK ? { one: "Thickness", many: "thicknesses", thick: true } : { one: "Feel", many: "feels", thick: false };
  var HERE = document.currentScript ? document.currentScript.src.replace(/[^/]*$/, "") : "";   // where this file (and its dialogs) is served from
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var text = function (el) { return el ? el.textContent.replace(/\s+/g, " ").trim() : ""; };
  var shown = function (el) { return !!el && el.getClientRects().length > 0; };
  // Webflow keeps a list item in the page with an empty bound field; treat those as missing
  var filled = function (el) { return !!el && text(el) !== "" && !el.classList.contains("w-dyn-bind-empty"); };

  var status = main.querySelector(".pdp-status");   // Designer-built in the four product templates (2026-12-04); built here only if missing
  if (!status) {
    status = document.createElement("p");
    status.className = "pdp-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    main.appendChild(status);
  }
  function say(msg) { status.textContent = msg; }

  /* Compare the feels: one line per layer (the CMS field keeps one layer per line) ------------------------------------------------------ */
  $$(".feels__cell--lines").forEach(function (cell) {
    var lines = cell.textContent.split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean);
    cell.textContent = "";
    lines.forEach(function (line) {
      var item = document.createElement("span");
      item.className = "feels__item";
      item.textContent = line;
      cell.appendChild(item);
    });
  });

  /* 1 ® marks ----------------------------------------------------------------------------------------------------------------------- */
  (function wrapMarks(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (n.nodeValue.indexOf("®") < 0) return NodeFilter.FILTER_REJECT;
        return n.parentNode.closest(".reg-mark, script, style") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    var hits = [];
    while (walker.nextNode()) hits.push(walker.currentNode);
    hits.forEach(function (n) {
      var frag = document.createDocumentFragment();
      n.nodeValue.split(/(®)/).forEach(function (part) {
        if (!part) return;
        if (part === "®") { var s = document.createElement("span"); s.className = "reg-mark"; s.textContent = part; frag.appendChild(s); }
        else frag.appendChild(document.createTextNode(part));
      });
      n.parentNode.replaceChild(frag, n);
    });
  })(main);

  /* 2 "#" links that act as buttons ---------------------------------------------------------------------------------------------------- */
  main.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href="#"]');
    if (a) e.preventDefault();
  });
  $$("[data-action], [data-checks-more], [data-faq-more], .photo-strip__nav, .layers__feel").forEach(function (el) {
    el.setAttribute("role", "button");
    if (!el.hasAttribute("tabindex") && el.tagName !== "A") el.setAttribute("tabindex", "0");
  });
  // Enter and Space on the non-link buttons (the feel toggles are list items)
  main.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    var b = e.target.closest && e.target.closest('[role="button"]:not(a)');
    if (!b) return;
    e.preventDefault();
    b.click();
  });

  /* 2b What a mattress doesn't have -------------------------------------------------------------------------------------------------- */
  // "For maximum cooling, see …": the CMS gives the mattress, its page comes from the slug (the API can't link an item page)
  $$(".rail__step-up-link[data-slug]").forEach(function (a) {
    var slug = a.getAttribute("data-slug");
    if (slug) a.setAttribute("href", PRODUCT_BASE + slug);
    else if (a.closest(".rail__step-up")) a.closest(".rail__step-up").style.display = "none";   // bases: the top models step up to nothing
  });
  // Compare bases (static table of the five adjustables): this page's column, or no table on Value and Folding
  var baseTable = $("[data-base-compare]");
  if (baseTable) {
    var here = document.documentElement.getAttribute("data-wf-item-slug") || location.pathname.split("/").pop();
    var cols = $$('[data-base-col="' + here + '"]', baseTable);
    if (!cols.length) baseTable.style.display = "none";
    // bedding: one template serves sheets, duvets and protectors; the protectors' full specs live on the Protectors tab
    var fullSpecs = $("[data-specs-full]");
    if (KIND === "bedding" && cols.length && fullSpecs) fullSpecs.setAttribute("href", "/find-specs?type=protector");
    cols.forEach(function (c) { c.classList.add("is-current"); });
    var head = cols.filter(function (c) { return c.tagName === "TH"; })[0], link = head && $("a", head);
    if (link) {
      var cur = document.createElement("span");
      cur.setAttribute("aria-current", "page");
      cur.textContent = text(link);
      var tag = document.createElement("span");
      tag.className = "feels__here";
      tag.textContent = "This page";
      link.replaceWith(cur, tag);
    }
  }
  // No feels: no Firmness section. One feel (The Dream): nothing to compare.
  var countItems = function (el) { return el ? $$(".w-dyn-item", el).length : 0; };
  var firmness = $(".variant-group");
  if (firmness && !$(".variant-card", firmness)) firmness.style.display = "none";
  // One feel (The Dream): its one card shows (Ramir, 2026-12-28: "just like how the other mattresses are treated"), over the earlier "Leave it out".
  var feelsSec = $(".feels:not([data-base-compare])");
  if (feelsSec && $$(".feels__cells", feelsSec).length < 2) feelsSec.style.display = "none";
  var faqSec = $(".faq");
  if (faqSec && !countItems(faqSec)) faqSec.style.display = "none";
  // Pillows, and the two duvet inserts (bedding, 2026-12-02): the pair link to each other and keep the catalog order on both pages; What's inside markers sit where the CMS puts them
  var pillowCards = $(".variant-cards");
  var sibCard = $('[data-pillow-card="sibling"]');
  if (KIND === "bedding" && sibCard && !sibCard.getAttribute("data-slug")) { $(".variant-group").style.display = "none"; pillowCards = null; }   // bedding without a sibling: no cards
  if ((KIND === "pillow" || KIND === "bedding") && pillowCards) {
    var cardOrder = function (card) { return Number($("[data-pillow-card]", card).getAttribute("data-order")) || 0; };
    $$(".variant-card", pillowCards).sort(function (a, b) { return cardOrder(a) - cardOrder(b); }).forEach(function (card) {
      var link = $("[data-pillow-card]", card), to = link.getAttribute("data-slug");
      if (to) link.setAttribute("href", PRODUCT_BASE + to);
      pillowCards.appendChild(card);
    });
  }
  $$("[data-inside-mark]").forEach(function (m) {
    if (!m.getAttribute("data-x")) { m.style.display = "none"; return; }   // Essential: the picture is already a labelled drawing
    m.style.left = m.getAttribute("data-x") + "%";
    m.style.top = m.getAttribute("data-y") + "%";
  });

  /* 3 Actions row ----------------------------------------------------------------------------------------------------------------------- */
  // Find Specs and Compare: dialogs.js + dialogs.css load the first time they're wanted, so the page itself stays light
  function loadAssets(name) {
    return new Promise(function (resolve, reject) {
      var link = document.createElement("link"), js = document.createElement("script"), waiting = 2;
      var ready = function () { if (!--waiting) resolve(); };
      link.rel = "stylesheet"; link.href = HERE + name + ".css"; link.onload = ready; link.onerror = reject;
      js.src = HERE + name + ".js"; js.onload = ready; js.onerror = reject;
      document.head.appendChild(link); document.head.appendChild(js);
    });
  }
  var dialogs = null;
  function loadDialogs() {
    if (!dialogs) dialogs = loadAssets("dialogs");
    return dialogs;
  }
  // Find Specs and Compare (2026-12-01) are built in Designer: each button is its dialog's show link, so the browser opens it; pdp/dialogs.js + .css add the
  // behaviour (loaded here on the first hover, focus or click). The S and C keys press the button.
  function openDialog() { loadDialogs().then(null, function () { dialogs = null; }); }
  var TARGET = { photos: ".photo-strip", layers: ".layers" };
  function jump(sel) {
    var node = $(sel);
    if (!shown(node)) return;
    // under the shell's fixed bars when shell/shell.js is on the page
    var off = window.MLILY_SHELL && window.MLILY_SHELL.jumpOffset ? window.MLILY_SHELL.jumpOffset() : 16;
    var top = node.getBoundingClientRect().top + window.scrollY - off;
    window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion.matches ? "auto" : "smooth" });
  }
  // A button that opens a menu: Enter, Space and the arrows open it; arrows, Home and End move; Esc and Tab close it; so does a press elsewhere
  var menus = [];
  function makeMenu(box, toggle, list, itemSel, active) {
    var api = {
      isOpen: function () { return box.classList.contains("is-open"); },
      set: function (open) {
        if (open) menus.forEach(function (m) { if (m !== api) m.set(false); });
        box.classList.toggle("is-open", open);
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      }
    };
    var items = function () { return $$(itemSel, list).filter(function (b) { return b.style.display !== "none"; }); };
    function move(step, from) {
      var all = items(), i = all.indexOf(from);
      all[step === "first" ? 0 : step === "last" ? all.length - 1 : (i + step + all.length) % all.length].focus();
    }
    toggle.setAttribute("aria-haspopup", "menu");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", list.id);
    toggle.addEventListener("click", function (e) {
      var open = !api.isOpen();
      api.set(open);
      if (open && e.detail === 0) move("first");   // opened from the keyboard
    });
    toggle.addEventListener("keydown", function (e) {
      if (e.key === " ") { e.preventDefault(); toggle.click(); }
      else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); api.set(true); move(e.key === "ArrowDown" ? "first" : "last"); }
      else if (e.key === "Escape") api.set(false);
    });
    list.addEventListener("keydown", function (e) {
      if (!active()) return;
      var b = e.target.closest(itemSel), step = { ArrowDown: 1, ArrowUp: -1, Home: "first", End: "last" }[e.key];
      if (step) { e.preventDefault(); move(step, b); }
      else if (e.key === " ") { e.preventDefault(); b.click(); }
      else if (e.key === "Escape") { e.preventDefault(); api.set(false); toggle.focus(); }
      else if (e.key === "Tab") api.set(false);
    });
    document.addEventListener("pointerdown", function (e) { if (!box.contains(e.target)) api.set(false); });
    menus.push(api);
    return api;
  }
  // More (1100 px and under): Compare, Photos and Layers sit in this menu. Above that the menu's wrappers are display: contents and they are plain buttons.
  var moreBox = $(".page-more"), moreToggle = moreBox && $("[data-more-toggle]", moreBox), moreList = moreBox && $(".page-more__menu", moreBox), more = null;
  var compact = window.matchMedia("(max-width: 1100px)");
  var inMenu = function (el) { return !!moreList && compact.matches && moreList.contains(el); };
  function act(action, trigger) {
    var back = inMenu(trigger) ? moreToggle : trigger;   // a closed menu's item can't take the focus back
    if (more) more.set(false);
    if (TARGET[action]) jump(TARGET[action]);
    else openDialog(action, back);
  }
  var ACTIONS = { specs: 1, compare: 1, photos: 1, layers: 1 };   // the Copy page pair has its own handlers (section 4)
  $$("[data-action]").forEach(function (b) {
    var a = b.getAttribute("data-action");
    if (!ACTIONS[a]) return;
    if (TARGET[a] && !shown($(TARGET[a]))) b.style.display = "none";   // Photos and Layers only where the page has them
    if (!TARGET[a]) ["pointerenter", "focus"].forEach(function (type) { b.addEventListener(type, loadDialogs, { once: true }); });
    b.addEventListener("click", function (e) {
      var fromKeys = inMenu(b) && e.detail === 0;
      act(a, b);
      if (fromKeys && TARGET[a]) moreToggle.focus({ preventScroll: true });
    });
  });
  if (moreBox && moreToggle && moreList) {
    more = makeMenu(moreBox, moreToggle, moreList, "[data-action]", function () { return compact.matches; });
    var syncMoreRoles = function () {
      more.set(false);
      if (compact.matches) { moreList.setAttribute("role", "menu"); moreList.setAttribute("aria-label", "More actions"); }
      else { moreList.removeAttribute("role"); moreList.removeAttribute("aria-label"); }
      $$("[data-action]", moreList).forEach(function (b) {
        b.setAttribute("role", compact.matches ? "menuitem" : "button");
        if (compact.matches) b.setAttribute("tabindex", "-1"); else b.removeAttribute("tabindex");
      });
    };
    syncMoreRoles();
    compact.addEventListener("change", syncMoreRoles);
  }
  var KEYS = { s: "specs", c: "compare", p: "photos", l: "layers" };
  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    var t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (document.querySelector("dialog[open]") || menus.some(function (m) { return m.isOpen(); })) return;
    var action = KEYS[(e.key || "").toLowerCase()];
    if (!action) return;
    var b = $('[data-action="' + action + '"]');
    if (!b || b.style.display === "none") return;   // hidden only because the More menu is closed still counts as available
    e.preventDefault();
    if (TARGET[action]) act(action, b); else b.click();
  });

  /* 4 Copy page --------------------------------------------------------------------------------------------------------------------- */
  function mdTable(head, rows) {
    var line = function (cells) { return "| " + cells.map(function (c) { return String(c).replace(/\|/g, "\\|"); }).join(" | ") + " |"; };
    return [line(head), line(head.map(function () { return "---"; }))].concat(rows.map(line)).join("\n");
  }
  function richToMd(el) {
    var out = "";
    [].forEach.call(el.childNodes, function walk(n) {
      if (n.nodeType === 3) { out += n.nodeValue; return; }
      if (n.nodeType !== 1) return;
      if (n.tagName === "A") { out += "[" + text(n) + "](" + n.href + ")"; return; }
      if (n.tagName === "P" && out) out += "\n\n";
      [].forEach.call(n.childNodes, walk);
    });
    return out.replace(/[ \t]+/g, " ").trim();
  }
  // The product's sizes and specs come from the page's SKU list in the CMS; Copy page and the Find Specs modal share them
  var slug = document.documentElement.getAttribute("data-wf-item-slug") || location.pathname.split("/").pop();
  var SIZE_ORDER = ["Twin", "Twin XL", "Full", "Queen", "King", "Cal King", "Split Head King", "Split King", "Split Cal King"];
  function readSpecs() {
    function raw(row, key) { var el = $('[data-sku-field="' + key + '"]', row); return el && !el.classList.contains("w-dyn-bind-empty") ? el.textContent : ""; }
    function field(row, key) { return raw(row, key).replace(/\s+/g, " ").trim(); }
    function number(v) { return v === "" || isNaN(v) ? null : Number(v); }
    function triple(v) { var a = v ? v.split(/\s*x\s*/i).map(Number) : []; return a.length === 3 && a.every(isFinite) ? a : null; }
    function sizeAt(r) { var i = SIZE_ORDER.indexOf(r.size); return i < 0 ? 99 : i; }
    // bedding: the size chips hold one color (White); every color's SKU is in the Find Specs rows, the color in their "feel" field
    var rows = $$(KIND === "bedding" ? "[data-specs-rows] [data-product]" : "[data-pdp-skus] [data-product]").filter(function (row) { return row.getAttribute("data-product") === slug; }).map(function (row, i) {
      return {
        at: i, feel: field(row, "feel"), size: field(row, "size"), sku: field(row, "sku"), upc: field(row, "upc"), part: field(row, "part"),
        msrp: number(field(row, "msrp")), note: field(row, "msrp-note"), printed: field(row, "printed"), dims: triple(field(row, "dims")), box: triple(field(row, "box")), weight: number(field(row, "weight")),
        notes: raw(row, "notes").split(/\n+/).map(function (n) { return n.trim(); }).filter(Boolean)
      };
    }).sort(function (a, b) { return KIND === "bedding" ? a.at - b.at : sizeAt(a) - sizeAt(b) || a.at - b.at; });   // bedding: the CMS order, color by color
    return rows.length ? { name: text($(".product-hero__title")), slug: slug, source: "", rows: rows }   /* 2026-12-23, Ramir: no Ecommerce Guide named on screen */ : null;
  }
  window.MLILY_MATTRESS_SPECS = readSpecs();
  function trio(a) { return a && a.length === 3 ? a.join(" × ") + " in" : ""; }
  function dimsOf(r) { return r.printed || trio(r.dims); }
  function sizeLabels() {   // pillow chips hold the size and its dimensions as two lines of text
    return $$(".facts__size").map(function (el) { var parts = $$("p", el).map(text).filter(Boolean); return parts.length ? parts.join(" ") : text(el); }).filter(Boolean);
  }
  function insideRows() { return $$(".inside__item").map(function (li) { return [text($(".inside__name", li)), filled($(".inside__desc", li)) ? text($(".inside__desc", li)) : ""]; }).filter(function (r) { return r[0]; }); }
  function layerStacks() {
    var feelNames = $$(".layers__feel").map(text), first = $(".layers__lists .w-dyn-list:not(.layers__alt)"), alt = $(".layers__alt");
    // three or more variants share the second list, each item marked with its own (data-feel)
    return (feelNames.length > 2 ? feelNames : ["", ""]).map(function (n, i) {
      var l = i ? alt : first, rows = l ? $$(".layers__row", l).filter(function (r) { return !i || feelNames.length < 3 || r.closest("[data-feel]") && r.closest("[data-feel]").getAttribute("data-feel") === n; }).map(function (r) { return [text($(".layers__name", r)), text($(".layers__desc", r))]; }).filter(function (r) { return r[0]; }) : [];
      return { label: feelNames[i] || "", rows: rows };
    }).filter(function (s) { return s.rows.length; });
  }
  function filledFacts() {
    return $$(".facts__cell").filter(function (c) { return !$(".facts__label.w-dyn-bind-empty, .facts__value.w-dyn-bind-empty", c); }).map(function (c) { return [text($(".facts__label", c)), text($(".facts__value", c))]; }).filter(function (r) { return r[1]; });
  }
  function pageMarkdown() {
    var out = [], name = text($(".product-hero__title")), specs = window.MLILY_MATTRESS_SPECS;
    out.push("# " + name);
    var lead = [text($(".product-hero__kicker")), text($(".rail__tagline"))].filter(Boolean).join(" · ");
    if (lead) out.push(lead);
    if (filled($(".rail__description"))) out.push(text($(".rail__description")));
    if (filled($(".rail__best-for-text"))) out.push("**Best for:** " + text($(".rail__best-for-text")));
    if (shown($(".rail__step-up"))) out.push(text($(".rail__step-up-lead")) + " " + text($(".rail__step-up-name")) + ".");
    var chips = $$(".icon-set__caption").map(text).filter(Boolean);
    if (chips.length) out.push("**Highlights:** " + chips.join(", "));
    var feels = $$(".variant-card").map(function (c) { return { label: text($(".variant-card__title", c)), line: text($(".variant-card__desc", c)) }; }).filter(function (f) { return f.label; });
    if (feels.length && shown($(".variant-group"))) { out.push({ pillow: "## Collection", bedding: "## Duvet inserts" }[KIND] || (THICK ? "## Thickness" : "## Firmness")); out.push(feels.map(function (f) { return "- **" + f.label + "**" + (f.line ? ": " + f.line : ""); }).join("\n")); }
    var sizes = sizeLabels();
    if (sizes.length) out.push("**Sizes:** " + sizes.join(", "));
    // bedding (2026-12-02): Colors and Inside the package are rich text, one paragraph per color or size
    var richLines = function (el) {   // "<strong>White</strong> Twin, Full" reads "**White:** Twin, Full"
      return el && !el.classList.contains("w-dyn-bind-empty") ? $$("p, li", el).map(function (p) {
        var b = $("strong, b", p), lead = b ? text(b) : "", all = text(p);
        return lead && all.indexOf(lead) === 0 ? "**" + lead + ":** " + all.slice(lead.length).replace(/^[\s:]+/, "") : all;
      }).filter(Boolean) : [];
    };
    var colors = richLines($("[data-colors-list]")), pack = richLines($("[data-package-list]"));
    if (colors.length) { out.push("## Colors"); out.push(colors.map(function (l) { return "- " + l; }).join("\n") + (filled($("[data-colors-note]")) ? "\n\n" + text($("[data-colors-note]")) : "")); }
    var facts = $$(".facts__cell").filter(shown).map(function (c) { return [text($(".facts__label", c)), text($(".facts__value", c))]; }).filter(function (r) { return r[1]; });
    if (facts.length) { out.push("## At a glance"); out.push(facts.map(function (r) { return "- " + r[0] + ": " + r[1]; }).join("\n")); }
    if (pack.length) { out.push("## Inside the package"); out.push(pack.map(function (l) { return "- " + l; }).join("\n") + (filled($("[data-package-source]")) ? "\n\n" + text($("[data-package-source]")) + "." : "")); }
    if (specs) {
      var multi = specs.rows.some(function (r) { return r.feel; });
      out.push("## Sizes and specs");
      out.push(mdTable((multi ? [KIND === "bedding" ? "Color" : window.MLILY_OPTION.one] : []).concat(["Size", "MSRP", "SKU", "UPC", { pillow: "Pillow", base: "Base", bedding: "Product" }[KIND] || "Mattress", "Box", "Box weight"]), specs.rows.map(function (r) {
        return (multi ? [r.feel || ""] : []).concat([r.size || "One size", r.msrp != null ? "$" + Number(r.msrp).toLocaleString("en-US") : r.note || "", r.sku, r.upc || "", dimsOf(r), trio(r.box), r.weight != null ? r.weight + " lb" : ""]);
      })));
    }
    var stacks = layerStacks();
    if (stacks.length) {
      out.push("## Layers");
      stacks.forEach(function (s) {
        if (stacks.length > 1 && s.label) out.push("### " + s.label);
        out.push(s.rows.map(function (r, i) { return (i + 1) + ". **" + r[0] + "**" + (r[1] ? ": " + r[1] : ""); }).join("\n"));
      });
    }
    var cols = $$(".feels__cells");
    if (cols.length > 1) {
      var labels = $$(".feels__label").map(text);
      var cells = cols.map(function (c) { return $$(".feels__cell", c).map(function (p) { var items = $$(".feels__item", p); return items.length ? items.map(text).join("; ") : text(p); }); });
      out.push("## " + (THICK ? "Compare the thicknesses" : "Compare the feels"));
      out.push(mdTable([""].concat(cols.map(function (c) { return text($(".feels__head", c)); })), labels.map(function (l, i) { return [l].concat(cells.map(function (c) { return c[i] || ""; })); })));
    }
    var inside = insideRows();
    if (inside.length) { out.push("## What’s inside"); out.push(inside.map(function (r, i) { return (i + 1) + ". **" + r[0] + "**" + (r[1] ? ": " + r[1] : ""); }).join("\n")); }
    var pairs = $$(".pairs__card").map(function (c) { return [text($(".pairs__name", c)), text($(".pairs__text", c))]; }).filter(function (p) { return p[0]; });
    if (pairs.length) { out.push("## Pairs with"); out.push(pairs.map(function (p) { return "- **" + p[0] + "**" + (p[1] ? ": " + p[1] : ""); }).join("\n")); }
    var faqList = $("[data-faq-all]") || $(".faq__lists .w-dyn-list");
    var faqs = faqList ? $$(".faq__qa", faqList) : [];
    if (faqs.length) { out.push("## Common questions"); faqs.forEach(function (q) { out.push("### " + text($(".faq__q", q))); out.push(richToMd($(".faq__a", q))); }); }
    var tTitle = text($(".overview-video__title"));
    if (tTitle) {
      var len = text($(".overview-video__badge"));
      out.push("## Training");
      out.push(tTitle + (len ? " (training, about " + len + ")" : "") + ".");   // badge = time to finish the training (2026-12-22), not the video length
      var pts = $$(".overview-checks__text").filter(filled).map(text);
      if (pts.length) { out.push("This training helps you:"); out.push(pts.map(function (t) { return "- " + t; }).join("\n")); }
    }
    out.push("---");
    out.push("From the MLILY U product page for " + name + " (" + location.origin + location.pathname + "), copied " +
      new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) + "." +
      (specs && specs.source ? " UPC, dimensions and box sizes from the " + specs.source + "." : ""));
    return out.join("\n\n") + "\n";
  }
  // What a store listing needs and nothing internal: no prices, SKUs, UPCs, training, questions or pairings. As HTML (pastes formatted into a store's editor) and plain text.
  function listingCopy() {
    var blocks = [], specs = window.MLILY_MATTRESS_SPECS;
    function para(t, opt) { if (t) blocks.push({ type: "p", text: t, strong: !!(opt && opt.strong), label: opt && opt.label }); }
    function head(t) { blocks.push({ type: "h", text: t }); }
    function list(items) { if (items.length) blocks.push({ type: "ul", items: items }); }
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
    para(text($(".rail__tagline")), { strong: true });
    para(text($(".rail__description")));
    if (filled($(".rail__best-for-text"))) para(text($(".rail__best-for-text")), { label: "Best for" });
    var caps = $$(".icon-set__caption").map(text).filter(Boolean);
    if (caps.length) { head("Highlights"); list(caps); }
    var cols = $$(".feels__cells");
    if (cols.length > 1) {
      var labels = $$(".feels__label").map(text), feelAt = labels.indexOf("Feel"), sleepAt = labels.indexOf("Sleepers");
      head(THICK ? "Thicknesses" : "Comfort options");
      if (THICK) list($$(".variant-card").map(function (c) { return { label: text($(".variant-card__title", c)), text: text($(".variant-card__desc", c)) }; }));
      else list(cols.map(function (c) {
        var cells = $$(".feels__cell", c).map(text), feel = cells[feelAt] || "", sleep = (cells[sleepAt] || "").toLowerCase();
        if (sleep && !/sleepers$/.test(sleep)) sleep += " sleepers";
        return { label: text($(".feels__head", c)), text: (feel ? feel + " feel" : "") + (sleep ? (feel ? ", for " : "For ") + sleep : "") };
      }));
    }
    var stacks = layerStacks();
    if (stacks.length) {
      head("What’s inside");
      if (stacks.length > 1) stacks.forEach(function (st) { para(st.label, { strong: true }); list(st.rows.map(function (r) { return r[0]; })); });
      else list(stacks[0].rows.map(function (r) { return r[0]; }));
    }
    var insideList = insideRows();
    if (insideList.length) { head("What’s inside"); list(insideList.map(function (r) { return r[1] ? { label: r[0], text: r[1] } : r[0]; })); }
    var sizes = [], seen = {};
    (specs ? specs.rows : []).forEach(function (r) { if (r.size && !seen[r.size]) { seen[r.size] = 1; sizes.push(r.size + (dimsOf(r) ? ": " + dimsOf(r) : "")); } });
    if (!sizes.length) sizes = sizeLabels();
    if (sizes.length) { head("Sizes and dimensions"); list(sizes); }
    var facts = filledFacts().filter(function (r) { return r[0] !== "Ships"; });   // Ships is how MLILY ships to the store, not to the shopper
    if (facts.length) { head("Details"); list(facts.map(function (r) { return { label: r[0], text: r[1] }; })); }
    var html = "", plain = [];
    blocks.forEach(function (b) {
      if (b.type === "h") { html += "<h3>" + esc(b.text) + "</h3>"; plain.push("", b.text); }
      else if (b.type === "p") {
        html += "<p>" + (b.label ? "<strong>" + esc(b.label) + ":</strong> " : "") + (b.strong ? "<strong>" + esc(b.text) + "</strong>" : esc(b.text)) + "</p>";
        plain.push("", (b.label ? b.label + ": " : "") + b.text);
      } else {
        html += "<ul>" + b.items.map(function (it) { return "<li>" + (typeof it === "string" ? esc(it) : "<strong>" + esc(it.label) + "</strong>" + (it.text ? ": " + esc(it.text) : "")) + "</li>"; }).join("") + "</ul>";
        plain.push(b.items.map(function (it) { return "- " + (typeof it === "string" ? it : it.label + (it.text ? ": " + it.text : "")); }).join("\n"));
      }
    });
    return { html: html, text: plain.join("\n").replace(/^\n+/, "") + "\n" };
  }
  function copyNow(str, back) {   // synchronous: used before a new tab takes the focus, and where the async clipboard is missing
    var ta = document.createElement("textarea");
    ta.value = str; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.top = "0"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    var ok = false; try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    ta.remove();
    if (back) back.focus();
    return ok;
  }
  function copyAsync(str, html) {
    if (html && navigator.clipboard && navigator.clipboard.write && window.ClipboardItem) {
      return navigator.clipboard.write([new ClipboardItem({ "text/html": new Blob([html], { type: "text/html" }), "text/plain": new Blob([str], { type: "text/plain" }) })])
        .catch(function () { return copyAsync(str); });
    }
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(str).catch(function () { return copyNow(str) ? null : Promise.reject(); });
    return copyNow(str) ? Promise.resolve() : Promise.reject();
  }
  var copyBox = $(".page-copy"), copyMain = $(".page-copy__main"), copyArrow = $(".page-copy__more"), copyList = $(".page-copy__menu");
  var copyLabel = copyMain && $(".page-action__label", copyMain), copyTimer;
  var CHATS = { claude: { name: "Claude", url: "https://claude.ai/new" }, chatgpt: { name: "ChatGPT", url: "https://chatgpt.com/" } };   // blank new chats: nothing goes in the address
  function aiIntro(name) { return "I sell MLILY mattresses. Below is MLILY's product page for " + name + ". Answer my questions using only these facts, and tell me when something isn't covered.\n\n"; }
  function done(ok, msg) {
    copyMain.classList.toggle("is-copied", ok);
    if (copyLabel) copyLabel.textContent = ok ? "Copied" : "Copy page";
    say(msg);
    clearTimeout(copyTimer);
    copyTimer = setTimeout(function () { copyMain.classList.remove("is-copied"); if (copyLabel) copyLabel.textContent = "Copy page"; say(""); }, 1800);
  }
  // Nothing here talks to an AI or any other service. The chat options copy the page, then open a blank chat for the person to paste into from their own account.
  function runCopy(kind) {
    var name = text($(".product-hero__title")), chat = CHATS[kind];
    if (kind === "markdown") {
      var url = URL.createObjectURL(new Blob([pageMarkdown()], { type: "text/plain;charset=utf-8" })), tab = window.open(url, "_blank");
      if (tab) tab.opener = null;
      setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
      say(tab ? "Opened the page text for " + name + " in a new tab" : "The browser blocked the new tab");
      return;
    }
    if (kind === "cursor" || chat) {
      var ok = copyNow(aiIntro(name) + pageMarkdown(), copyArrow), app = chat ? chat.name : "Cursor";
      done(ok, ok ? "Copied the page for " + name + ". Paste it into " + (chat ? "the new " + app + " chat." : "a Cursor chat.") : "Couldn't copy the page. Use Copy page text, then open " + app + ".");
      if (ok && chat) window.open(chat.url, "_blank", "noopener");
      if (ok && !chat) { var link = document.createElement("a"); link.href = "cursor://"; link.click(); }   // the page stays put if Cursor isn't installed
      return;
    }
    var listing = kind === "listing" ? listingCopy() : null;
    (listing ? copyAsync(listing.text, listing.html) : copyAsync(pageMarkdown())).then(function () {
      done(true, listing ? "Copied the listing for " + name : "Copied the page text for " + name);
    }, function () { done(false, "Couldn't copy: the browser blocked the clipboard."); });
  }
  if (copyMain) copyMain.addEventListener("click", function () { if (copyMenu) copyMenu.set(false); runCopy("page"); });
  var copyMenu = copyBox && copyArrow && copyList ? makeMenu(copyBox, copyArrow, copyList, "[data-copy-page]", function () { return true; }) : null;
  if (copyMenu) copyList.addEventListener("click", function (e) {
    var item = e.target.closest("[data-copy-page]");
    if (!item) return;
    copyMenu.set(false);
    if (e.detail === 0) copyArrow.focus();
    runCopy(item.getAttribute("data-copy-page"));
  });

  /* 5 Training: checklist and card ------------------------------------------------------------------------------------------------------ */
  var checks = $(".overview-checks"), checksList = checks && $(".overview-checks__list", checks), checksMore = $("[data-checks-more]");
  if (checks && checksList && checksMore) {
    var items = $$(".overview-checks__item", checksList);
    items.forEach(function (li) { if (!filled($(".overview-checks__text", li))) li.remove(); });   // empty Point fields
    items = $$(".overview-checks__item", checksList);
    if (!items.length) checks.style.display = "none";
    var over = items.length > 3;   // prototype: more than three lines collapse to two, the second fading
    var syncFade = function () {
      if (!checks.classList.contains("is-collapsed")) return;
      var rows = items.filter(function (li) { return !li.hidden; });
      if (rows.length < 2) return;
      checksList.style.setProperty("--fade-h", (rows[rows.length - 1].offsetHeight + 6) + "px");
    };
    var setOpen = function (open) {
      items.forEach(function (li, i) { li.hidden = !open && i >= 2; });
      checks.classList.toggle("is-collapsed", !open);
      checksMore.setAttribute("aria-expanded", open ? "true" : "false");
      checksMore.textContent = open ? "Show less" : "Show more";
      syncFade();
    };
    if (over) {
      checksMore.style.display = "inline-block";
      setOpen(false);
      checksMore.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation();   // a "#" link: it jumped the page to the top (2026-12-17)
        setOpen(checksMore.getAttribute("aria-expanded") !== "true"); });
      window.addEventListener("resize", syncFade);
    }
  }
  var card = $(".overview-video");
  if (card && !filled($(".overview-video__title", card))) { card.style.display = "none"; if (checks) checks.style.display = "none"; card = null; }   // no training yet (the Essentials, 2026-12-28)
  if (card) {
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-label", "Open the training: " + text($(".overview-video__title", card)) + (text($(".overview-video__badge", card)) ? ", about " + text($(".overview-video__badge", card)) : ""));
    var openVideo = function () {   // no player yet: the event is the hook for it (same as the prototype)
      document.dispatchEvent(new CustomEvent("video-open", { bubbles: true, detail: {
        title: text($(".overview-video__title", card)), length: text($(".overview-video__badge", card)),
        poster: ($(".overview-video__poster", card) || {}).currentSrc || "", trigger: card } }));
    };
    card.addEventListener("click", openVideo);
    if (checks) checks.addEventListener("click", function (e) { if (!e.target.closest("[data-checks-more]")) openVideo(); });
  }

  /* 6 Photos ---------------------------------------------------------------------------------------------------------------------------- */
  var strip = $(".photo-strip"), track = strip && $(".photo-strip__track", strip);
  // Photo lightbox (2026-12-01). The lightbox is built in Designer (the template's "Photo lightbox" Modal, with its own thumbnails list of the same Photos); each
  // strip photo and "View all photos" is its show link, so the browser opens it. pdp/lightbox.js + .css add the behaviour and load on the first hover, focus or
  // click of the strip. Each photo's position is noted here, before Swiper clones the slides, so a photo opens the lightbox at that photo ("View all" at the first).
  if (strip && track) $$(".photo-strip__item", track).forEach(function (it, k) { it.setAttribute("data-photo-index", k); });
  var lightbox = null, lightboxEl = $("dialog[data-plb]");
  function loadLightbox() {
    if (!lightbox) lightbox = loadAssets("lightbox");
    return lightbox;
  }
  if (strip && lightboxEl) {
    ["pointerenter", "focusin"].forEach(function (ev) { strip.addEventListener(ev, loadLightbox, { once: true }); });
    strip.addEventListener("click", function (e) {
      var a = e.target.closest(".photo-strip__slide, .photo-strip__all-link"); if (!a) return;
      var it = a.closest("[data-photo-index]"), i = it ? +it.getAttribute("data-photo-index") : 0;
      loadLightbox().then(function () { if (window.MLILY_LIGHTBOX) window.MLILY_LIGHTBOX.show(i, a); }, function () { lightbox = null; });
    });
  }
  if (strip && track && typeof window.Swiper === "function") {
    var wrap = track.parentElement;   // the Webflow Collection List wrapper becomes the Swiper container
    wrap.classList.add("swiper");
    track.classList.add("swiper-wrapper");
    $$(".photo-strip__item", track).forEach(function (s) { s.classList.add("swiper-slide"); });
    var n = $$(".swiper-slide", track).length;
    new window.Swiper(wrap, {
      slidesPerView: "auto", spaceBetween: 8, grabCursor: true, loop: n > 2, loopAdditionalSlides: 3, watchOverflow: true,
      speed: 650, touchRatio: 1.15, resistance: true, resistanceRatio: .72, threshold: 4,
      freeMode: { enabled: true, sticky: false, momentum: true, momentumRatio: 1.25, momentumVelocityRatio: 1.1, momentumBounce: true, momentumBounceRatio: .9, minimumVelocity: .02 },
      keyboard: { enabled: true, onlyInViewport: true },
      navigation: { prevEl: $(".photo-strip__nav--prev", strip), nextEl: $(".photo-strip__nav--next", strip), disabledClass: "is-disabled", lockClass: "is-locked" },
      a11y: { enabled: true, prevSlideMessage: "Previous photos", nextSlideMessage: "Next photos" },
      on: {
        touchStart: function () { strip.classList.add("is-pressed"); },
        touchEnd: function () { strip.classList.remove("is-pressed"); }
      }
    });
  } else if (strip && track) {
    // no Swiper: the arrows scroll the native strip by one photo
    var step = function (dir) {
      var item = $(".photo-strip__item", track);
      track.scrollBy({ left: dir * ((item ? item.offsetWidth : 340) + 8), behavior: reduceMotion.matches ? "auto" : "smooth" });
    };
    var prev = $(".photo-strip__nav--prev", strip), next = $(".photo-strip__nav--next", strip);
    if (prev) prev.addEventListener("click", function () { step(-1); });
    if (next) next.addEventListener("click", function () { step(1); });
  }

  /* 7 Layers: feel toggle ------------------------------------------------------------------------------------------------------------- */
  // The switch fades (2026-12-01, Ramir: "add some sort of opacity animation when switching between variants in the layers area"): the pressed state moves at once,
  // the shown rows fade out (OUT_MS), then the other feel's rows fade in 40 ms apart (pdp.css: .layers__lists.is-leaving / .is-entering). Reduced motion: an instant swap.
  var feelBtns = $$(".layers__feel"), firstList = $(".layers__lists .w-dyn-list:not(.layers__alt)"), altList = $(".layers__alt"), lists = $(".layers__lists");
  if (feelBtns.length && firstList) {
    var OUT_MS = 140, shownFeel = -1, switching = 0;
    [firstList, altList].forEach(function (l) { if (l) $$(".layers__item", l).forEach(function (it, k) { it.style.setProperty("--i", k); }); });
    var show = function (i) {
      if (i > 0 && altList && feelBtns.length > 2) {   // the second list holds every later variant's rows: show this one's
        var k = 0, want = text(feelBtns[i]);
        $$(".layers__item", altList).forEach(function (it) {
          var mine = it.getAttribute("data-feel") === want;
          it.style.display = mine ? "" : "none";
          if (mine) it.style.setProperty("--i", k++);
        });
      }
      firstList.style.display = i === 0 ? "" : "none";
      if (altList) altList.style.display = i === 0 ? "" : "block";
      shownFeel = i;
    };
    var pick = function (i) {
      feelBtns.forEach(function (b, j) {
        b.classList.toggle("is-active", j === i);
        b.classList.toggle("is-inactive", j !== i);
        b.setAttribute("aria-pressed", j === i ? "true" : "false");
      });
      if (shownFeel < 0 || !lists || reduceMotion.matches) { show(i); return; }
      if (i === shownFeel) return;
      var token = ++switching;
      lists.classList.toggle("is-entering", false); lists.classList.add("is-leaving");
      setTimeout(function () {
        if (token !== switching) return;   // a quicker second click wins
        show(i);
        lists.classList.toggle("is-leaving", false); void lists.offsetWidth; lists.classList.add("is-entering");
        setTimeout(function () { if (token === switching) lists.classList.toggle("is-entering", false); }, 900);
      }, OUT_MS);
    };
    if (feelBtns.length < 2 || !altList) feelBtns.forEach(function (b) { b.style.display = feelBtns.length < 2 ? "none" : ""; });
    feelBtns.forEach(function (b, i) { b.addEventListener("click", function () { pick(i); }); });
    pick(0);
  }

  // Each row opens the layer drawer (2026-12-01). The drawer is built in Designer (the Mattresses template's "Layer drawer" Modal); each layer name is its show
  // link (class layers__open, whose ::after covers the row, pdp.css), so the browser opens it. pdp/layer-drawer.js + .css add the behaviour and load the first time
  // a row is hovered, focused or clicked; then the row's feel (the first list or the other feel's) and position say which layer.
  var drawer = null, layerLists = $(".layers__lists");
  function loadDrawer() {
    if (!drawer) drawer = loadAssets("layer-drawer");
    return drawer;
  }
  if (layerLists && $("dialog[data-ldr]")) {
    ["pointerover", "focusin"].forEach(function (type) { layerLists.addEventListener(type, loadDrawer, { once: true }); });
    layerLists.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-ldr-open]");
      if (!b) return;
      var list = b.closest(".w-dyn-list"), f = list && list.classList.contains("layers__alt") ? 1 : 0, rows = $$("[data-ldr-open]", list);
      if (f && feelBtns.length > 2) {
        f = Math.max(1, feelBtns.map(function (x) { return x.getAttribute("aria-pressed"); }).indexOf("true"));
        rows = rows.filter(function (r) { return r.closest("[data-feel]").getAttribute("data-feel") === text(feelBtns[f]); });
      }
      var i = rows.indexOf(b);
      loadDrawer().then(function () { if (window.MLILY_LAYER_DRAWER) window.MLILY_LAYER_DRAWER.show(f, i); }, function () { drawer = null; });
    });
  }

  // 7b Firmness rows open the feel drawer (2026-12-01). The drawer is built in Designer (the Mattresses template's "Feel drawer" Modal; each row is its show
  // link, so the browser opens it); pdp/feel-drawer.js + .css add the behaviour and load, with the layer drawer, the first time a row is hovered, focused or
  // clicked. Then the row's feel is the one shown. A layer in the feel drawer opens the layer drawer in its place, on that feel; Compare jumps to Compare the feels.
  var feelDialog = $("dialog[data-fdr]"), feelDrawer = null;
  function loadFeelDrawer() {
    if (!feelDrawer) feelDrawer = Promise.all([loadDrawer(), loadAssets("feel-drawer")]);
    return feelDrawer;
  }
  // "Best for back and combination sleepers" on each Firmness row (2026-12-18, Ramir: "having best for language in the opening page is also a good idea"). Built in
  // Designer (variant-card__fit, the feel's Sleep positions field); this adds the word "sleepers" where the field leaves it out, and hides the line on a feel without one.
  $$("[data-fit]").forEach(function (f) {
    var v = $("[data-fit-sleepers]", f), t = v && !v.classList.contains("w-dyn-bind-empty") ? text(v) : "";
    if (!t) f.style.display = "none";
    else v.textContent = t.toLowerCase() + (/sleepers$/i.test(t) ? "" : " sleepers");
  });
  var firmOpeners = feelDialog ? $$("[data-fdr-open]") : [];
  if (firmOpeners.length) {
    var firmBox = firmOpeners[0].closest(".variant-cards") || firmOpeners[0].parentNode.parentNode;
    ["pointerover", "focusin"].forEach(function (type) { firmBox.addEventListener(type, loadFeelDrawer, { once: true }); });
    firmBox.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-fdr-open]");
      if (!b) return;
      var i = firmOpeners.indexOf(b);
      loadFeelDrawer().then(function () {
        if (!window.MLILY_FEEL_DRAWER) return;
        window.MLILY_FEEL_DRAWER.show(i, {
          openLayer: function (f, li) {
            if (typeof pick === "function" && feelBtns[f] && feelBtns[f].getAttribute("aria-pressed") !== "true") pick(f);
            if (window.MLILY_LAYER_DRAWER) window.MLILY_LAYER_DRAWER.show(f, li);
          },
          compare: function () { jump(".feels"); }
        });
      }, function () { feelDrawer = null; });
    });
  }

  // 7c Sizes chips open the size drawer (2026-12-01). The drawer and the chips are built in Designer (the Mattresses template's "Size drawer" Modal; each chip is its
  // show link, so the browser opens it); pdp/size-drawer.js + .css add the behaviour and load the first time a chip is hovered, focused or clicked. Then the chip's
  // size is the one shown. The same Modal is on the Pillows template (2026-12-08; size-drawer.js pillow mode). Bases and bedding have none (Ramir: "No, leave them out").
  var sizeDialog = $("dialog[data-sdr]"), sizeDrawer = null;
  function loadSizeDrawer() {
    if (!sizeDrawer) sizeDrawer = loadAssets("size-drawer");
    return sizeDrawer;
  }
  var sizeBox = sizeDialog && $("#sizes");
  if (sizeBox) {
    ["pointerover", "focusin"].forEach(function (type) { sizeBox.addEventListener(type, loadSizeDrawer, { once: true }); });
    sizeBox.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-sdr-open]");
      if (!b) return;
      var nm = text($(".facts__size-name", b) || b);   // pillow chips also carry their dimensions
      loadSizeDrawer().then(function () { if (window.MLILY_SIZE_DRAWER) window.MLILY_SIZE_DRAWER.show(nm); },
        function () { sizeDrawer = null; });
    });
  }

  /* 8 Common questions -------------------------------------------------------------------------------------------------------------- */
  var faqMore = $("[data-faq-more]"), faqFirst = $(".faq__lists .w-dyn-list:not(.faq__extra)"), faqAll = $(".faq__extra");
  if (faqMore && faqFirst && faqAll) {
    var total = $$(".faq__item", faqAll).length, few = $$(".faq__item", faqFirst).length;
    if (total > few) {
      var label = function (open) { return open ? "Show fewer questions" : "Show all " + total + " questions"; };
      faqMore.style.display = "inline-block";
      faqMore.textContent = label(false);
      faqMore.addEventListener("click", function () {
        var open = faqMore.getAttribute("aria-expanded") !== "true";
        faqFirst.style.display = open ? "none" : "";
        faqAll.style.display = open ? "block" : "";
        faqMore.setAttribute("aria-expanded", open ? "true" : "false");
        faqMore.textContent = label(open);
      });
    }
  }

  /* 9 Pairs with: external links ---------------------------------------------------------------------------------------------------- */
  $$(".pairs__card").forEach(function (a) {   // a card with no page in the CMS is not a link
    var href = a.getAttribute("href");
    if (!href || href === "#") { a.removeAttribute("href"); a.classList.add("is-static"); }
  });
  $$('.pairs__card[href^="http"]').forEach(function (a) {
    a.target = "_blank";
    a.rel = "noopener";
    var name = $(".pairs__name", a);
    if (name) a.setAttribute("aria-label", text(name) + " (opens in a new tab)");
  });

  /* 10 Preload the drawers and dialogs (2026-12-12, phone audit) ------------------------------------------------------------------------ */
  // The drawers and dialogs are native Modals: a tap opens them at once, but their behaviour files load on the first hover or focus. A phone has no hover, so the
  // first tap opened a drawer before its file arrived (the size drawer showed the sleeper photo at its full 416 x 1100 size until size-drawer.js placed it). Once the
  // page has loaded and is idle, fetch the files this page uses, so they are ready before the first tap. Each loader runs once; a failed load retries on use.
  function preload() {
    if ($("dialog[data-specs]") || $("dialog[data-compare]")) loadDialogs().then(null, function () { dialogs = null; });
    if (strip && lightboxEl) loadLightbox().then(null, function () { lightbox = null; });
    if (layerLists && $("dialog[data-ldr]")) loadDrawer().then(null, function () { drawer = null; });
    if (firmOpeners.length) loadFeelDrawer().then(null, function () { feelDrawer = null; });
    if (sizeBox) loadSizeDrawer().then(null, function () { sizeDrawer = null; });
  }
  function whenIdle() { if (window.requestIdleCallback) requestIdleCallback(preload, { timeout: 2500 }); else setTimeout(preload, 600); }
  if (document.readyState === "complete") whenIdle(); else window.addEventListener("load", whenIdle, { once: true });

  /* 11 The two side columns in short windows (2026-12-17; = Twin's js/pdp-short.js) --------------------------------------------------------- */
  // data-more="up down" says which end of the index or the right column has more to scroll to; pdp.css fades that end. The index also keeps the section in view
  // visible as you read: it moves its own list only, never the page, and not while the pointer is on it.
  /* 10 In the lineup ------------------------------------------------------------------------------------------------------------------- */
  // Positions are half steps (0 Extra Firm ... 12 Luxury Plush), from the Pocket Catalog's Mattress Summary. The list keeps CMS order; the chart wants firm first.
  (function () {
    var sec = $("[data-lineup]");
    if (!sec) return;
    if (THICK) { sec.style.display = "none"; return; }   // a mattress sold by thickness has no feel to place on the chart
    var here = document.documentElement.getAttribute("data-wf-item-slug") || location.pathname.split("/").pop();
    var FEELS = ["Extra Firm", "Firm", "Medium Firm", "Medium", "Medium Plush", "Plush", "Luxury Plush"], STEPS = 12;
    var feel = function (v) { return v % 2 ? "between " + FEELS[(v - 1) / 2] + " and " + FEELS[(v + 1) / 2] : FEELS[v / 2]; };
    var num = function (el, a) { var v = el.getAttribute(a); return v === null || v === "" ? NaN : +v; };
    var chart = $(".lu-range", sec), rows = $$("[data-lu-row]", sec);
    var list = rows.length ? rows[0].closest(".w-dyn-items") : null;
    rows.map(function (r) { return { r: r, a: num(r, "data-a"), b: num(r, "data-b"), item: r.closest(".w-dyn-item") || r }; })
      .filter(function (o) { if (isNaN(o.a) || isNaN(o.b)) { o.item.hidden = true; o.item.style.display = "none"; return false; } return true; })
      .sort(function (x, y) { return x.a - y.a || x.b - y.b; })
      .forEach(function (o) {
        var a = o.a / STEPS * 100, b = o.b / STEPS * 100, track = $(".lu-range__track", o.r), bar = $(".lu-range__bar", o.r);
        bar.style.left = a + "%"; bar.style.right = (100 - b) + "%";
        $('[data-end="a"]', o.r).style.right = "calc(" + (100 - a) + "% + 8px)";
        $('[data-end="b"]', o.r).style.left = "calc(" + b + "% + 8px)";
        track.setAttribute("role", "img");
        track.setAttribute("aria-label", text($(".lu-range__name", o.r)) + ": 1.0 Firmer " + feel(o.a) + ", 3.0 Plusher " + feel(o.b));
        $$(".lu-range__end", o.r).forEach(function (e) { e.setAttribute("aria-hidden", "true"); });
        if (o.r.getAttribute("data-slug") === here) { o.r.classList.add("is-me"); chart.classList.add("has-me"); }
        if (list) list.appendChild(o.item);
      });
    $$(".lu-range__tick", sec).forEach(function (t, i, all) { t.style.left = (i / (all.length - 1) * 100) + "%"; });
    $$("[data-price]", sec).forEach(function (c) { var v = num(c, "data-price"); if (v) c.textContent = "$" + v.toLocaleString("en-US"); });
    $$("[data-lu-trow]", sec).forEach(function (r) {
      // no Queen MSRP (the Essentials, 2026-12-28): not part of the branded lineup
      if (!num($("[data-price]", r) || r, "data-price")) { r.remove(); return; }
      if (r.getAttribute("data-slug") === here) r.classList.add("is-me");
      var chips = $(".lu-chips", r);
      if (chips && !$$(".lu-chip", chips).some(filled)) { chips.textContent = "\u2014"; chips.classList.add("lu-none"); }
    });
  })();

  (function () {
    var index = $(".side-index"), column = $(".resource-strip");
    function mark(el) {
      var rest = el.scrollHeight - el.clientHeight, more = [];
      if (rest > 4 && /auto|scroll/.test(getComputedStyle(el).overflowY)) {
        if (el.scrollTop > 4) more.push("up");
        if (el.scrollTop < rest - 4) more.push("down");
      }
      var v = more.join(" ");
      if (v === (el.getAttribute("data-more") || "")) return;
      if (v) el.setAttribute("data-more", v); else el.removeAttribute("data-more");
    }
    [index, column].forEach(function (el) {
      if (!el) return;
      var queued = false, again = function () { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; mark(el); }); };
      el.addEventListener("scroll", again, { passive: true });
      window.addEventListener("resize", again);
      if (window.ResizeObserver) { var ro = new ResizeObserver(again); ro.observe(el); [].forEach.call(el.children, function (c) { ro.observe(c); }); }
      new MutationObserver(again).observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "class"] });
      again();
    });
    if (index) new MutationObserver(function () {
      var row = $('.side-index__section[aria-current="true"]', index);
      if (!row || index.scrollHeight - index.clientHeight <= 4 || index.matches(":hover")) return;
      var r = row.getBoundingClientRect(), b = index.getBoundingClientRect(), pad = 48;
      if (r.bottom > b.bottom - pad) index.scrollTop += r.bottom - b.bottom + pad;
      else if (r.top < b.top + pad) index.scrollTop -= b.top + pad - r.top;
    }).observe(index, { subtree: true, attributes: true, attributeFilter: ["aria-current"] });
  })();
})();
