/* MLILY U 3.0, the feel drawer on mattress pages (2026-12-01, Ramir: "do something with this, like having a modal or something pop up when clicking on the
   variant"). The prototype's feel drawer (mlilyu-3-0-shell: "feel drawer" in js/product-page.js), reading the Webflow page: no second copy of any data.
   - A Firmness row (.variant-card) opens it. It is the layer drawer's frame (pdp/layer-drawer.css, loaded with it by pdp.js): it slides in from the right over the
     dimmed page; Esc, the dimmed page and the close button shut it; focus goes back to the row. "Feel n of N", previous / next and the arrow keys step.
   - Read from the page: the row (stack picture, name, one line), Compare the feels (feel, sleepers, comfort layers, support, cover), the hidden SKU list
     ([data-pdp-skus]: size, SKU, MSRP for that feel), At a glance (thickness). The 7-step scale position comes from the feel word (MLILY's scale, Mattress
     Summary p.31).
   - A layer opens the layer drawer in this drawer's place (never on top): pdp.js passes openLayer(feelIndex, layerIndex).
   pdp.js loads this file with pdp/feel-drawer.css and pdp/layer-drawer.* the first time a row is hovered, focused or clicked, then calls
   window.MLILY_FEEL_DRAWER.open(index, opener, { openLayer, compare }). */
(function () {
  "use strict";
  var STEPS = ["Extra firm", "Firm", "Medium firm", "Medium", "Medium plush", "Plush", "Luxury plush"];
  function svg(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>"; }
  var ICON = { prev: svg('<path d="m15 18-6-6 6-6"/>'), next: svg('<path d="m9 18 6-6-6-6"/>'), close: svg('<path d="M18 6 6 18M6 6l12 12"/>') };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function marks(s) { return esc(s).replace(/®/g, '<span class="reg-mark">®</span>'); }
  function all(root, sel) { return [].slice.call((root || document).querySelectorAll(sel)); }
  function text(el) { return el ? el.textContent.replace(/\s+/g, " ").trim() : ""; }
  function filled(el) { return !!el && text(el) !== "" && !el.classList.contains("w-dyn-bind-empty"); }
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // the page, once: the feels in the rows' order, with what Compare the feels and the SKU list say about each
  var page = null;
  function readPage() {
    var name = text(document.querySelector(".product-hero__title"));
    // At a glance: each cell is .facts__label + .facts__value (Thickness's value is .facts__number + .facts__unit)
    var cell = function (label) { return all(document, ".facts__cell").filter(function (c) { return text(c.querySelector(".facts__label")) === label; })[0]; };
    var t = cell("Thickness"), b = cell("Build");
    var thick = t && filled(t.querySelector(".facts__number")) ? text(t.querySelector(".facts__number")) + "”" : "";
    var build = b ? text(b.querySelector(".facts__value")) : "";
    var cols = all(document, ".feels__col").map(function (col) {
      var cells = all(col, ".feels__cell");
      var items = function (c) { return c ? all(c, ".feels__item").map(text).filter(Boolean) : []; };
      return { head: text(col.querySelector(".feels__head")), feel: text(cells[0]), sleepers: text(cells[1]), comfort: items(cells[2]), support: items(cells[3]), cover: text(cells[4]) };
    });
    var skus = all(document, "[data-pdp-skus] [data-product]").map(function (r) {
      var f = function (k) { var el = r.querySelector('[data-sku-field="' + k + '"]'); return filled(el) ? text(el) : ""; };
      return { feel: f("feel"), size: f("size"), sku: f("sku"), msrp: f("msrp") };
    });
    // the Layers section's lists, one per feel (first feel, then .layers__alt): names only, no role
    var lists = all(document, ".layers__lists > .w-dyn-list").map(function (l) { return all(l, ".layers__item .layers__name").map(text).filter(Boolean); });
    var cards = all(document, ".variant-card");
    var feels = cards.map(function (card, i) {
      var label = text(card.querySelector(".variant-card__title")), img = card.querySelector(".variant-card__picture");
      var col = cols.filter(function (c) { return c.head === label; })[0] || {};
      return { label: label, line: text(card.querySelector(".variant-card__desc")), pic: img && !img.classList.contains("w-dyn-bind-empty") ? img.getAttribute("src") : "",
        alt: img ? img.getAttribute("alt") || "" : "", col: col, list: lists[i] || [],
        // a SKU with no feel belongs to the feel only when the mattress has one (The Dream)
        skus: skus.filter(function (s) { return s.feel === label || (!s.feel && cards.length === 1); }) };
    }).filter(function (f) { return f.label; });
    return { name: name, thick: thick, build: build, feels: feels };
  }
  // "Medium" -> 3; "Between Medium and Medium plush" -> 3.5
  function stepOf(word) {
    var w = (word || "").toLowerCase(), i = STEPS.map(function (s) { return s.toLowerCase(); }).indexOf(w);
    if (i >= 0) return i;
    var m = /^between (.+) and (.+)$/.exec(w);
    if (m) { var a = stepOf(m[1]), b = stepOf(m[2]); if (a != null && b != null) return (a + b) / 2; }
    return null;
  }
  // "1.5” Copper Gel ..." -> ["1.5”", "Copper Gel ..."]
  function splitIn(s) { var m = /^([\d.]+[”"])\s*(.+)$/.exec(s); return m ? [m[1], m[2]] : ["", s]; }

  var fdr = null, at = 0, opener = null, hooks = {};
  function bar() {
    var n = page.feels.length;
    return '<div class="ldr__bar"><p class="ldr__crumb"><span>Feel ' + (at + 1) + " of " + n + '</span><span class="ldr__ctx">' + esc(page.name) + "</span></p>" +
      (n > 1 ? '<button type="button" class="ldr__icon" data-fdr-step="-1" aria-label="Previous feel" aria-disabled="' + (at === 0) + '">' + ICON.prev + "</button>" +
        '<button type="button" class="ldr__icon" data-fdr-step="1" aria-label="Next feel" aria-disabled="' + (at === n - 1) + '">' + ICON.next + "</button>" : "") +
      '<button type="button" class="ldr__icon" data-fdr-close aria-label="Close">' + ICON.close + "</button></div>";
  }
  // "Back and combination" -> "back and combination sleepers"; "Side sleepers" stays
  function sleepers(s) { s = s.charAt(0).toLowerCase() + s.slice(1); return /sleepers$/.test(s) ? s : s + " sleepers"; }
  // Facts in place (2026-12-01, Ramir picked "B: facts in place"; the boxed stats were "not a fan of this area here"): no stats box. "Best for … sleepers" under
  // the line, the feel word under "Where it sits", the layer count beside "What's inside", the height in the meta line.
  function body() {
    var f = page.feels[at], c = f.col, last = STEPS.length - 1;
    var layers = [];
    if (c.cover) layers.push(["Cover", c.cover, "Cover"]);
    (c.comfort || []).forEach(function (s) { var x = splitIn(s); layers.push([x[0], x[1], "Comfort layer"]); });
    (c.support || []).forEach(function (s) { var x = splitIn(s); layers.push([x[0], x[1], "Support core"]); });
    if (!layers.length) f.list.forEach(function (s) { var x = splitIn(s); layers.push([x[0], x[1], /\bcover$/i.test(x[1]) ? "Cover" : ""]); });
    var under = layers.filter(function (l) { return l[2] !== "Cover"; }).length;
    var fit = c.sleepers ? '<p class="fdr__fit">Best for <strong>' + esc(sleepers(c.sleepers)) + "</strong></p>" : "";
    var me = stepOf(c.feel), scale = "";
    if (me != null) {
      scale = '<section class="ldr__sec" aria-labelledby="fdr-scale"><h3 class="ldr__h3" id="fdr-scale">Where it sits</h3><p class="fdr__value">' + esc(c.feel) + "</p>" +
        '<div class="fdr__track" role="img" aria-label="' + esc(f.label + ": " + c.feel + " on MLILY’s 7-step scale, from " + STEPS[0] + " to " + STEPS[last]) + '">' +
        page.feels.map(function (g, k) {
          var s = stepOf(g.col.feel); if (s == null) return "";
          return '<span class="fdr__dot' + (k === at ? " is-current" : "") + '" style="left:' + (s / last * 100) + '%"><span class="fdr__dot-label">' + esc(g.label.split(" ")[0]) + "</span></span>";
        }).join("") + "</div>" +
        '<div class="fdr__scale" aria-hidden="true"><span>' + STEPS[0] + "</span><span>" + STEPS[Math.round(last / 2)] + "</span><span>" + STEPS[last] + "</span></div>" +
        '<p class="ldr__small">MLILY’s 7-step feel scale, Mattress Summary p.31.</p></section>';
    }
    var inside = layers.length ? '<section class="ldr__sec" aria-labelledby="fdr-inside"><h3 class="ldr__h3" id="fdr-inside">What’s inside <span class="fdr__count">' + under + (under === 1 ? " layer" : " layers") + ' under the cover</span></h3><ol class="fdr__layers">' +
      layers.map(function (l, i) {
        return '<li><button type="button" class="fdr__layer" data-fdr-layer="' + i + '"><span class="fdr__in">' + esc(l[0]) + '</span><span class="fdr__name">' + marks(l[1]) + '</span>' + (l[2] ? '<span class="fdr__role">' + esc(l[2]) + "</span>" : "") + "</button></li>";
      }).join("") + "</ol></section>" : "";
    var table = f.skus.length ? '<section class="ldr__sec" aria-labelledby="fdr-sizes"><h3 class="ldr__h3" id="fdr-sizes">Sizes</h3><table class="fdr__table"><thead><tr><th scope="col">Size</th><th scope="col">SKU</th><th scope="col">MSRP</th></tr></thead><tbody>' +
      f.skus.map(function (r) { return '<tr><th scope="row">' + esc(r.size) + "</th><td>" + esc(r.sku) + "</td><td>" + (r.msrp ? "$" + Number(r.msrp).toLocaleString("en-US") : "") + "</td></tr>"; }).join("") +
      '</tbody></table><p class="ldr__small">Price Book 2026 MSRP.</p></section>' : "";
    var actions = page.feels.length > 1 && hooks.compare ? '<div class="fdr__actions"><button type="button" class="fdr__action" data-fdr-compare>Compare the feels</button></div>' : "";
    return '<figure class="ldr__media fdr__media"><span class="fdr__pic">' + (f.pic ? '<img src="' + esc(f.pic) + '" alt="" decoding="async">' : "") + '</span><figcaption class="sh-vh">' + esc(f.alt || page.name + " " + f.label) + "</figcaption></figure>" +
      '<header class="ldr__head"><h2 class="ldr__title" id="fdr-title" tabindex="-1">' + esc(f.label) + '</h2><p class="ldr__meta"><span>' + esc(page.name) + "</span>" + (page.build ? "<span>" + esc(page.build) + "</span>" : "") + (page.thick ? "<span>" + esc(page.thick) + " tall</span>" : "") + "</p></header>" +
      (f.line ? '<p class="ldr__text fdr__line">' + marks(f.line) + "</p>" : "") +
      fit +
      scale + inside + table + actions;
  }
  function render() { fdr.innerHTML = bar() + '<div class="ldr__scroll" data-fdr-scroll>' + body() + '</div><p class="sh-vh" aria-live="polite" data-fdr-live></p>'; }
  // the page keeps its scrollbar, doesn't move and doesn't scroll behind: wheel, touch and keys scroll only the drawer (the layer drawer's holdPage)
  function holdPage() {
    function box() { return fdr.querySelector("[data-fdr-scroll]"); }
    fdr.addEventListener("wheel", function (e) {
      if (e.ctrlKey) return;
      var sc = box(), max = sc ? sc.scrollHeight - sc.clientHeight : 0;
      if (!sc || !sc.contains(e.target) || max <= 0 || (e.deltaY < 0 && sc.scrollTop <= 0) || (e.deltaY > 0 && sc.scrollTop >= max - 1)) e.preventDefault();
    }, { passive: false });
    fdr.addEventListener("touchmove", function (e) { var sc = box(); if (!sc || !sc.contains(e.target)) e.preventDefault(); }, { passive: false });
    fdr.addEventListener("keydown", function (e) {
      if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey) return;
      var t = e.target, sc = box();
      if (!sc) return;
      var pg = sc.clientHeight * 0.85, by = { ArrowDown: 48, ArrowUp: -48, PageDown: pg, PageUp: -pg, Home: -sc.scrollHeight, End: sc.scrollHeight }[e.key];
      if (e.key === " " && !(t.closest && t.closest("button, a"))) by = e.shiftKey ? -pg : pg;
      if (by == null) return;
      e.preventDefault();
      sc.scrollBy({ top: by, behavior: Math.abs(by) > 48 && !reduceMotion.matches ? "smooth" : "auto" });
    });
  }
  function ensure() {
    if (fdr) return;
    fdr = document.createElement("dialog");
    fdr.className = "ldr fdr";
    fdr.setAttribute("aria-labelledby", "fdr-title");
    document.body.appendChild(fdr);
    fdr.addEventListener("cancel", function (e) { e.preventDefault(); close(); });
    var downOut = false;
    fdr.addEventListener("mousedown", function (e) { downOut = e.target === fdr; });
    fdr.addEventListener("click", function (e) {
      var t = e.target, b;
      if (t === fdr) {
        var box = fdr.getBoundingClientRect();
        if (downOut && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) close();
        return;
      }
      if (t.closest("[data-fdr-close]")) close();
      else if ((b = t.closest("[data-fdr-step]"))) { if (b.getAttribute("aria-disabled") !== "true") go(at + +b.getAttribute("data-fdr-step")); }
      else if ((b = t.closest("[data-fdr-layer]"))) { var f = at, i = +b.getAttribute("data-fdr-layer"); close(true); if (hooks.openLayer) hooks.openLayer(f, i); }
      else if (t.closest("[data-fdr-compare]")) { close(true); if (hooks.compare) hooks.compare(); }
    });
    fdr.addEventListener("keydown", function (e) {
      if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); go(at + (e.key === "ArrowRight" ? 1 : -1)); }
    });
    holdPage();
  }
  function go(i) {
    if (i < 0 || i >= page.feels.length || i === at) return;
    at = i; render();
    fdr.querySelector(".ldr__title").focus({ preventScroll: true });
    fdr.querySelector("[data-fdr-live]").textContent = "Feel " + (i + 1) + " of " + page.feels.length + ": " + page.feels[i].label;
  }
  function close(now) {
    if (!fdr || !fdr.open) return;
    var done = false;
    function shut() {
      if (done) return;
      done = true;
      fdr.classList.remove("is-closing");
      if (fdr.open) fdr.close();
      if (now) return;
      var cards = all(document, ".variant-card"), b = cards[at] && cards[at].querySelector("a, button");
      (b || (opener && opener.isConnected ? opener : null) || { focus: function () {} }).focus();
    }
    if (now || reduceMotion.matches) return shut();
    fdr.classList.add("is-closing");
    fdr.addEventListener("animationend", function h(e) { if (e.target === fdr) { fdr.removeEventListener("animationend", h); shut(); } });
    setTimeout(shut, 320);
  }
  function open(i, from, h) {
    page = page || readPage();
    if (!page.feels.length) return;
    hooks = h || {};
    ensure();
    at = Math.max(0, Math.min(i || 0, page.feels.length - 1));
    opener = from || null;
    fdr.classList.remove("is-closing");
    render();
    if (!fdr.open) fdr.showModal();
    fdr.querySelector(".ldr__title").focus({ preventScroll: true });
  }
  window.MLILY_FEEL_DRAWER = { open: open };
})();
