/* MLILY U 3.0, the layer drawer on mattress pages: behaviour only (2026-12-01, Ramir: "Yes, layer drawer", the fourth Designer rebuild). The drawer is built in
   Designer on the Mattresses template: a native Modal ("Layer drawer", class drawer) with the shared drawer bar and a Collection List of the mattress's Mattress
   Feels (filter Mattress = Current Mattress), one panel per feel holding two nested lists of the feel's "Layer rows": the stack (each layer's flat piece, Layer >
   Layer image) and the details (Layer > Name and Kind, the mattress, the thickness, Layer > Description with its Layer > Source page link, and an "Also in" slot).
   Each layer name in the Layers section is the Modal's show link. This file adds:
   - which layer: the row's feel (the first list or the other feel's) and position; "Layer n of N", previous / next (aria-disabled at the ends), the arrow keys
     and a click on a band step through the stack.
   - the stack drawn to scale from the pieces' own proportions, the current layer at full strength and its thickness on a short leader line.
   - the numbers that need the whole page: "Both" / "1.0 only" (which of this mattress's feels use the layer) and how many MLILY mattresses use it.
   - "Also in": the other mattress pages (their own layer drawers, fetched once) listing the same layer, as cards that open that mattress.
   - closing: the close button, Esc and the dimmed page slide it out (pdp.css "Drawers"); focus goes back to the row of the layer last shown. The page doesn't
     scroll behind it.
   pdp.js loads this file (with pdp/layer-drawer.css) the first time a row is hovered, focused or clicked, and calls window.MLILY_LAYER_DRAWER.show(feel, index);
   the feel drawer calls it the same way for a layer picked there. */
(function () {
  "use strict";
  var dlg = document.querySelector("dialog[data-ldr]");
  if (!dlg) return;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var slug = document.documentElement.getAttribute("data-wf-item-slug") || location.pathname.split("/").pop();
  function $(sel, root) { return (root || dlg).querySelector(sel); }
  function $$(sel, root) { return [].slice.call((root || dlg).querySelectorAll(sel)); }
  function txt(el) { return el && !el.classList.contains("w-dyn-bind-empty") ? (el.textContent || "").replace(/\s+/g, " ").trim() : ""; }
  function src(img) { if (!img || img.classList.contains("w-dyn-bind-empty")) return ""; var s = img.getAttribute("src") || ""; return /placeholder/.test(s) ? "" : s; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function hide(el, yes) { if (el) el.style.display = yes ? "none" : ""; }

  // a page's feels: the label (the Layers toggles, in the drawer's order), the card picture, and each layer's name, thickness and kind from the drawer's details
  function readPage(doc, pageSlug) {
    var labels = $$(".layers__feel", doc).map(txt), pics = {};
    $$(".variant-card", doc).forEach(function (c) { pics[txt($(".variant-card__title", c))] = src($(".variant-card__picture", c)); });
    var hero = src($(".product-hero__image", doc)), d = $("dialog[data-ldr]", doc);
    var feels = d ? $$("[data-ldr-feel]", d).map(function (p, i) {
      var label = labels[i] || "";
      return { label: label, pic: pics[label] || hero, photo: !pics[label], rows: $$("[data-ldr-layer]", p).map(function (l) {
        var inch = txt($("[data-ldr-thick]", l));
        return { name: txt($("[data-ldr-title]", l)), inch: inch ? inch + "”" : "", kind: txt($("[data-ldr-role]", l)) };
      }) };
    }).filter(function (f) { return f.rows.length; }) : [];
    var thick = /^thickness$/i.test(txt($("#firmness-label", doc)));   // the Essentials come in thicknesses, not feels (2026-12-28)
    return { slug: pageSlug, name: txt($(".product-hero__title", doc)), feels: feels, multi: feels.length > 1, thick: thick, word: thick ? "thickness" : "feel", many: thick ? "thicknesses" : "feels" };
  }
  var here = readPage(document, slug), panels = $$("[data-ldr-feel]");
  if (!panels.length) return;

  // each panel once: hide the inch mark and the source line where the CMS has none; the "this mattress's feels" stat only with two feels
  panels.forEach(function (p, f) {
    $$("[data-ldr-layer]", p).forEach(function (l, i) {
      var thick = $("[data-ldr-thick]", l);
      hide($("[data-ldr-stat-thick]", l), !txt(thick));
      var a = $("[data-ldr-source]", l);
      hide($("[data-ldr-source-line]", l), !a || !a.getAttribute("href") || a.getAttribute("href") === "#");
      if (a) { a.target = "_blank"; a.rel = "noopener"; a.setAttribute("aria-label", "MLILY product page (opens in a new tab)"); }
      hide($("[data-ldr-text]", l), !txt($("[data-ldr-text]", l)));
      var stat = $("[data-ldr-stat-feels]", l);
      if (!here.multi) hide(stat, true);
      else {
        var name = txt($("[data-ldr-title]", l)), mine = here.feels.filter(function (x) { return x.rows.some(function (r) { return r.name === name; }); });
        $("[data-ldr-feels]", l).textContent = mine.length >= here.feels.length ? (mine.length === 2 ? "Both" : "All") : (here.thick ? mine.map(function (x) { return x.label; }).join(", ").replace(/, ([^,]*)$/, " and $1") : mine.map(function (x) { return x.label.split(" ")[0]; }).join(" and ")) + " only";
        $("[data-ldr-feels-label]", l).textContent = here.name + " " + here.many;
      }
    });
    $$("[data-ldr-band]", p).forEach(function (b, i) { b.setAttribute("data-ldr-i", i); b.title = here.feels[f] && here.feels[f].rows[i] ? here.feels[f].rows[i].name : ""; });
  });

  var feel = 0, at = 0, rows = [], bands = [], ready = {};
  function ctxName() { return here.name + (here.multi && here.feels[feel] ? " " + here.feels[feel].label : ""); }
  // the stack is drawn to scale, so its proportions come from the pieces themselves
  function sizeStack(f) {
    var p = panels[f], stack = $("[data-ldr-stack]", p), imgs = $$("[data-ldr-band] img", p);
    if (ready[f]) return Promise.resolve();
    return Promise.all(imgs.map(function (img) { img.loading = "eager"; return img.complete ? null : new Promise(function (done) { img.onload = img.onerror = done; }); })).then(function () {
      var scale = imgs.reduce(function (sum, img) { return sum + (img.naturalWidth ? img.naturalHeight / img.naturalWidth : 0); }, 0);
      if (scale) stack.style.setProperty("--ar", (1 / scale).toFixed(4));
      stack.classList.add("is-ready");
      ready[f] = true;
      if (f === feel && dlg.open) mark(true);
    });
  }
  // the current layer at full strength, its thickness beside it (the tag glides to it; placed without the glide on open)
  function mark(first) {
    var p = panels[feel], tag = $("[data-ldr-tag]", p), b = bands[at], r = here.feels[feel] && here.feels[feel].rows[at];
    bands.forEach(function (x, i) { x.classList.toggle("is-current", i === at); });
    if (!tag || !b || !r) return;
    tag.textContent = /cover/i.test(r.kind) || !r.inch ? (/cover/i.test(r.kind) ? "Cover" : "") : r.inch;
    if (first) tag.style.transition = "none";
    tag.style.top = (b.offsetTop + b.offsetHeight / 2) + "px";
    if (first) { void tag.offsetWidth; tag.style.transition = ""; }
    $("[data-ldr-stack]", p).setAttribute("aria-label", (/^the\b/i.test(ctxName()) ? "" : "The ") + ctxName() + ", top to bottom: " + r.name + " is layer " + (at + 1) + " of " + rows.length + ".");
  }
  function render(first) {
    var n = rows.length;
    panels.forEach(function (p, f) { p.classList.toggle("is-current", f === feel); });
    rows.forEach(function (l, i) {
      l.classList.toggle("is-current", i === at);
      var t = $("[data-ldr-title]", l);
      if (i === at) t.id = "ldr-title"; else if (t.id === "ldr-title") t.removeAttribute("id");
    });
    dlg.setAttribute("aria-labelledby", "ldr-title");
    dlg.removeAttribute("aria-label");
    $("[data-ldr-pos]").textContent = "Layer " + (at + 1) + " of " + n;
    $("[data-ldr-ctx]").textContent = ctxName();
    $$("[data-ldr-step]").forEach(function (b) {
      b.setAttribute("role", "button");
      b.setAttribute("aria-disabled", String(+b.getAttribute("data-ldr-step") < 0 ? at === 0 : at === n - 1));
    });
    var sc = $("[data-ldr-scroll]");
    if (sc) sc.scrollTop = 0;
    if (ready[feel]) mark(first); else sizeStack(feel);
    fillAlso();
  }
  function go(i) {
    if (i < 0 || i >= rows.length || i === at) return;
    at = i; render(false);
    var t = $("#ldr-title"); if (t) t.focus({ preventScroll: true });
    $("[data-ldr-live]").textContent = "Layer " + (i + 1) + " of " + rows.length + ": " + txt($("[data-ldr-title]", rows[i]));
  }
  function show(f, i) {
    feel = Math.max(0, Math.min(f || 0, panels.length - 1));
    rows = $$("[data-ldr-layer]", panels[feel]);
    bands = $$("[data-ldr-band]", panels[feel]);
    at = Math.max(0, Math.min(i || 0, rows.length - 1));
    render(true);
    if (!dlg.open) { try { dlg.showModal(); } catch (e) { /* already open */ } }   // the feel drawer's hand-off, and browsers without the command attribute
    var t = $("#ldr-title"); if (t) t.focus({ preventScroll: true });
  }

  // Also in: the other mattress pages, fetched once; their own layer drawers say which layers they use
  var others = null;
  function loadOthers() {
    if (others) return others;
    var slugs = $$(".side-index__product[data-slug]", document).map(function (a) { return a.getAttribute("data-slug"); }).filter(function (s) { return s && s !== slug; });
    others = Promise.all(slugs.map(function (s) {
      return fetch("/products/mattresses/" + s).then(function (r) { if (!r.ok) throw new Error("page"); return r.text(); })
        .then(function (html) { return readPage(new DOMParser().parseFromString(html, "text/html"), s); }).catch(function () { return null; });
    })).then(function (pages) {
      var found = pages.filter(Boolean);
      if (!found.length) others = null;   // try again next time
      return { pages: found, complete: found.length === pages.length };
    });
    return others;
  }
  function usesIn(page, name) {
    var out = [];
    page.feels.forEach(function (f) { f.rows.forEach(function (r) { if (r.name === name) out.push({ f: f, r: r }); }); });
    return out;
  }
  function usedIn(page, us) {
    if (!page.multi) return us[0].r.inch || us[0].r.kind;
    var same = us.every(function (u) { return u.r.inch === us[0].r.inch; });
    if (us.length === page.feels.length && same) return (us.length === 2 ? "Both " + page.many : "Every " + page.word) + (us[0].r.inch ? " · " + us[0].r.inch : "");
    return us.map(function (u) { return u.f.label + (u.r.inch ? " · " + u.r.inch : ""); }).join(", ");
  }
  function fillAlso() {
    var wantF = feel, wantI = at, l = rows[at];
    if (!l) return;
    var box = $("[data-ldr-also]", l);
    if (!box || box.getAttribute("data-done")) return;
    loadOthers().then(function (res) {
      if (!dlg.open || wantF !== feel || wantI !== at) return;
      var name = txt($("[data-ldr-title]", l)), groups = [];
      res.pages.forEach(function (p) { var us = usesIn(p, name); if (us.length) groups.push({ page: p, us: us }); });
      if (!res.pages.length) { box.innerHTML = '<p class="layer-drawer__text">The other mattresses could not be checked.</p>'; return; }
      $("[data-ldr-count]", l).textContent = String(groups.length + 1) + (res.complete ? "" : "+");
      $("[data-ldr-count-label]", l).textContent = groups.length ? "MLILY mattresses" : "MLILY mattress";
      box.innerHTML = groups.length ? '<ul class="layer-drawer__cards">' + groups.map(function (g) {
        var f = g.us[0].f;
        return '<li><a class="layer-drawer__card" href="/products/mattresses/' + esc(g.page.slug) + '"><span class="layer-drawer__pic' + (f.photo ? " is-photo" : "") + '">' + (f.pic ? '<img src="' + esc(f.pic) + '" alt="" decoding="async">' : "") + "</span>" +
          '<span class="layer-drawer__card-name">' + esc(g.page.name) + '</span><span class="layer-drawer__card-line">' + esc(usedIn(g.page, g.us)) + "</span></a></li>";
      }).join("") + "</ul>" : '<p class="layer-drawer__text">No other MLILY mattress has this layer.</p>';
      box.setAttribute("data-done", "1");
    });
  }

  // closing: slide out, then close; focus goes back to the row of the layer last shown (in the Layers list of that feel)
  function close() {
    if (!dlg.open || dlg.classList.contains("is-closing")) return;
    var done = false;
    function shut() {
      if (done) return;
      done = true;
      dlg.classList.remove("is-closing");
      if (dlg.open) dlg.close();
      var list = feel === 0 ? document.querySelector(".layers__lists .w-dyn-list:not(.layers__alt)") : document.querySelector(".layers__alt");
      var row = list && list.querySelectorAll("[data-ldr-open]")[at];
      if (row && row.offsetParent) row.focus({ preventScroll: true });
    }
    if (reduceMotion.matches) return shut();
    dlg.classList.add("is-closing");
    dlg.addEventListener("animationend", function h(e) { if (e.target === dlg) { dlg.removeEventListener("animationend", h); shut(); } });
    setTimeout(shut, 320);
  }
  dlg.addEventListener("cancel", function (e) { e.preventDefault(); close(); });
  var downOut = false;
  dlg.addEventListener("mousedown", function (e) { downOut = e.target === dlg; });
  dlg.addEventListener("click", function (e) {
    var t = e.target, b;
    if (t === dlg) {   // the dimmed page, when the press started there too
      var box = dlg.getBoundingClientRect();
      if (downOut && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) close();
      return;
    }
    if (t.closest("[data-ldr-close]")) { e.preventDefault(); close(); }
    else if ((b = t.closest("[data-ldr-step]"))) { e.preventDefault(); if (b.getAttribute("aria-disabled") !== "true") go(at + +b.getAttribute("data-ldr-step")); }
    else if ((b = t.closest("[data-ldr-band]"))) go(+b.getAttribute("data-ldr-i"));
  });
  dlg.addEventListener("keydown", function (e) {
    if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); go(at + (e.key === "ArrowRight" ? 1 : -1)); }
  });
  var rt;
  window.addEventListener("resize", function () { if (dlg.open) { clearTimeout(rt); rt = setTimeout(function () { mark(true); }, 80); } });

  // the page keeps its scrollbar, doesn't move and doesn't scroll behind: wheel, touch and keys scroll only the drawer
  (function holdPage() {
    var sc = $("[data-ldr-scroll]");
    if (!sc) return;
    dlg.addEventListener("wheel", function (e) {
      if (e.ctrlKey) return;
      var max = sc.scrollHeight - sc.clientHeight;
      if (!sc.contains(e.target) || max <= 0 || (e.deltaY < 0 && sc.scrollTop <= 0) || (e.deltaY > 0 && sc.scrollTop >= max - 1)) e.preventDefault();
    }, { passive: false });
    dlg.addEventListener("touchmove", function (e) { if (!sc.contains(e.target)) e.preventDefault(); }, { passive: false });
    dlg.addEventListener("keydown", function (e) {
      if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey) return;
      var t = e.target, pg = sc.clientHeight * 0.85, by = { ArrowDown: 48, ArrowUp: -48, PageDown: pg, PageUp: -pg, Home: -sc.scrollHeight, End: sc.scrollHeight }[e.key];
      if (e.key === " " && !(t.closest && t.closest("button, a"))) by = e.shiftKey ? -pg : pg;
      if (by == null) return;
      e.preventDefault();
      sc.scrollBy({ top: by, behavior: Math.abs(by) > 48 && !reduceMotion.matches ? "smooth" : "auto" });
    });
  })();

  window.MLILY_LAYER_DRAWER = { show: show };
})();
