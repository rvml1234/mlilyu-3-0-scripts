/* MLILY U 3.0, product page dialogs (Find Specs for this product, Compare): behaviour only (2026-12-01, Ramir: "Yes, Find Specs", the last Designer rebuild).
   Both dialogs are built in Designer on the Mattresses and Pillows templates (native Modals, classes spec-dialog__* and compare-dialog__*); the Find Specs and
   Compare buttons are their show links.
   - Find Specs: the table is a Collection List of the product's SKUs (on mattress pages the page's own SKU list, data-pdp-skus, which Copy page reads too),
     one row per SKU with size, SKU, UPC, MSRP and a detail (dimensions, box, box weight, part number, check notes). This file adds the feel chips (one feel at a
     time), "$1,999", "—" and "One size" where a value is missing, the Check tag where a SKU has notes, opening a row's detail, copying a SKU or UPC, and Copy
     table (tab-separated, for Excel or Google Sheets).
   - Compare: every fact comes from the product pages themselves (the CMS), so there is no second copy: this file lists the other products (from the side
     index), fetches the one picked and lays the two side by side, marking the rows that differ.
   pdp.js loads this file (with pdp/dialogs.css) the first time a button is hovered, focused or clicked; the dialogs set themselves up when they open. */
(function () {
  "use strict";
  var PRODUCT = window.MLILY_PRODUCT || { kind: "mattress", base: "/products/mattresses/" }, PILLOW = PRODUCT.kind === "pillow", BASE = PRODUCT.kind === "base" || PRODUCT.kind === "bedding",   // bedding (2026-12-02) lines up its At a glance labels like a base
    BEDDING = PRODUCT.kind === "bedding", NOUN = { pillow: "pillow", base: "base", bedding: "product" }[PRODUCT.kind] || "mattress";
  function txt(el) { return el && !el.classList.contains("w-dyn-bind-empty") ? (el.textContent || "").replace(/\s+/g, " ").trim() : ""; }
  function all(root, sel) { return [].slice.call(root.querySelectorAll(sel)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function onOpen(dlg, fn) { new MutationObserver(function () { if (dlg.open) fn(); }).observe(dlg, { attributes: true, attributeFilter: ["open"] }); if (dlg.open) fn(); }
  function closeOnBackdrop(dlg) {
    var downOut = false;
    dlg.addEventListener("mousedown", function (e) { downOut = e.target === dlg; });
    dlg.addEventListener("click", function (e) {
      if (e.target !== dlg || !downOut) return;
      var r = dlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
    });
  }
  function copyText(text, root, done) {
    function fallback() {
      var ta = document.createElement("textarea"), ok = false;
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      root.appendChild(ta); ta.select();
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      root.removeChild(ta); done(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, fallback); else fallback();
  }

  /* ---------------------------------------------------------------- Find Specs, for this product */
  (function () {
    var box = document.querySelector("dialog[data-specs]");
    if (!box) return;
    var status = box.querySelector("[data-specs-status]"), feelsEl = box.querySelector("[data-specs-feels]");
    var COPY = '<svg class="spec-dialog__svg is-small" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8.5" y="8.5" width="12" height="12"/><path d="M15.5 8.5v-5h-12v12h5"/></svg>';
    var DONE = '<svg class="spec-dialog__svg is-small" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    function say(m) { if (status) status.textContent = m; }
    function f(row, k) { return txt(row.querySelector('[data-sku-field="' + k + '"]')); }
    var rows = all(box, ".spec-dialog__row").map(function (row, i) {
      var r = { el: row, feel: f(row, "feel"), size: f(row, "size"), sku: f(row, "sku"), upc: f(row, "upc"), msrp: f(row, "msrp"), note: f(row, "msrp-note"),
        dims: f(row, "dims") || f(row, "printed"), box: f(row, "box"), weight: f(row, "weight"), part: f(row, "part"), notes: f(row, "notes") };
      if (!r.sku) { row.style.display = "none"; return null; }
      // the words that need a rule
      var size = row.querySelector('[data-sku-field="size"]'); if (size && !r.size) { size.textContent = "One size"; size.classList.remove("w-dyn-bind-empty"); }
      var m = row.querySelector('[data-sku-field="msrp"]'), v = r.msrp.replace(/[$,]/g, "");
      if (m) m.textContent = /^\d+(\.\d+)?$/.test(v) ? "$" + Number(v).toLocaleString("en-US") : "";
      if (m && !v && !r.note) { m.textContent = "—"; m.classList.remove("w-dyn-bind-empty"); }   // no published MSRP (the Essentials, 2026-12-28)
      var note = row.querySelector('[data-sku-field="msrp-note"]'); if (note) note.style.display = r.msrp ? "none" : "";
      ["sku", "upc"].forEach(function (k) {
        var el = row.querySelector('[data-sku-field="' + k + '"]'), b = row.querySelector('[data-specs-copy="' + k + '"]');
        if (!r[k]) { if (el) { el.textContent = "—"; el.classList.remove("w-dyn-bind-empty"); el.classList.add("is-none"); } if (b) b.style.display = "none"; }   // Webflow hides empty bindings
        else if (b) { b.setAttribute("role", "button"); b.setAttribute("aria-label", "Copy " + k.toUpperCase() + " " + r[k]); }
      });
      ["dims", "printed", "box"].forEach(function (k) { var el = row.querySelector('[data-sku-field="' + k + '"]'); if (el && txt(el)) el.textContent = txt(el).replace(/\s*x\s*/gi, " × "); });
      all(row, "[data-specs-detail] > *").forEach(function (fact) { var val = fact.querySelector("[data-sku-field]"); if (val && !txt(val)) fact.style.display = "none"; });
      if (r.notes) { var tag = document.createElement("span"); tag.className = "spec-dialog__check"; tag.textContent = "Check"; size.parentNode.appendChild(tag); }
      var more = row.querySelector("[data-specs-more]"), detail = row.querySelector("[data-specs-detail]");
      if (more && detail) {
        detail.id = "specs-more-" + i;
        more.setAttribute("role", "button");
        more.setAttribute("aria-controls", detail.id);
        more.setAttribute("aria-expanded", "false");
        more.setAttribute("aria-label", "More about " + (r.size || "this size"));
      }
      return r;
    }).filter(Boolean);
    if (!rows.length) return;

    var feels = [], feel = "";
    rows.forEach(function (r) { if (r.feel && feels.indexOf(r.feel) < 0) feels.push(r.feel); });
    function shown() { return rows.filter(function (r) { return !feel || r.feel === feel; }); }
    function render() {
      rows.forEach(function (r) { r.el.style.display = !feel || r.feel === feel ? "" : "none"; });
      if (feelsEl) all(feelsEl, "[data-specs-feel]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-specs-feel") === feel)); });
    }
    if (feelsEl) {
      feelsEl.style.display = feels.length > 1 ? "" : "none";
      feelsEl.innerHTML = feels.map(function (x) { return '<button type="button" class="spec-dialog__feel" aria-pressed="false" data-specs-feel="' + esc(x) + '">' + esc(x) + "</button>"; }).join("");
    }
    feel = feels[0] || "";
    render();
    function tableText() {
      var noun = NOUN.charAt(0).toUpperCase() + NOUN.slice(1), name = txt(box.querySelector("[data-specs-title]"));
      var head = [noun, BEDDING ? "Color" : (window.MLILY_OPTION || {}).one || "Feel", "Size", "SKU", "UPC", "MSRP (USD)", PILLOW ? "Pillow dimensions" : "Mattress W x L x H (in)", "Box L x W x H (in)", "Box weight (lb)"];
      return [head].concat(shown().map(function (r) {
        return [name, r.feel, r.size || "One size", r.sku, r.upc, r.msrp.replace(/[$,]/g, "") || r.note, r.dims, r.box, r.weight];
      })).map(function (line) { return line.join("\t"); }).join("\n");
    }
    box.addEventListener("click", function (e) {
      var t = e.target, b;
      if (!t.closest) return;
      if (t.closest("[data-specs-close]")) return;   // the Modal's own hide link
      if ((b = t.closest("[data-specs-feel]"))) { feel = b.getAttribute("data-specs-feel"); render(); b.focus(); say(feel); return; }
      if ((b = t.closest("[data-specs-copy]"))) {
        e.preventDefault();
        var row = b.closest(".spec-dialog__row"), v = txt(row.querySelector('[data-sku-field="' + b.getAttribute("data-specs-copy") + '"]'));
        copyText(v, box, function (ok) {
          say(ok ? "Copied " + v : "Couldn’t copy " + v);
          if (ok) { b.innerHTML = DONE; b.classList.add("is-done"); setTimeout(function () { b.innerHTML = COPY; b.classList.remove("is-done"); }, 1500); }
        });
        return;
      }
      if ((b = t.closest("[data-specs-copy-table]"))) {
        e.preventDefault();
        var label = b.querySelector(".page-action__label") || b;
        copyText(tableText(), box, function (ok) {
          label.textContent = ok ? "Copied" : "Couldn’t copy"; say(ok ? "Table copied. Paste it into Excel or Google Sheets." : "Couldn’t copy the table");
          setTimeout(function () { label.textContent = "Copy table"; }, 1600);
        });
        return;
      }
      var r = t.closest(".spec-dialog__row");
      if (r && !t.closest("a:not([data-specs-more]), button")) {
        e.preventDefault();
        var more = r.querySelector("[data-specs-more]"), detail = r.querySelector("[data-specs-detail]"), open = !detail.classList.contains("is-open");
        detail.classList.toggle("is-open", open); r.classList.toggle("is-open", open);
        if (more) more.setAttribute("aria-expanded", String(open));
      }
    });
    box.addEventListener("keydown", function (e) {
      var b = e.target.closest && e.target.closest("[data-specs-more], [data-specs-copy], [data-specs-copy-table]");
      if (b && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); b.click(); }
    });
    closeOnBackdrop(box);
    onOpen(box, function () { var t = box.querySelector("[data-specs-title]"); if (t) t.focus({ preventScroll: true }); });
  })();

  /* ---------------------------------------------------------------- Compare
     Every fact comes from the product pages themselves (the CMS), so there is no second copy of them to keep up to date. */
  (function () {
    var box = document.querySelector("dialog[data-compare]");
    if (!box) return;
    var table = box.querySelector("[data-compare-table]"), pick = box.querySelector("[data-compare-pick]"), label = box.querySelector("[data-compare-label]");
    var PAIR = { "wellflex": "wellflex-ice", "wellflex-ice": "wellflex", "midnight": "midnight-ice", "midnight-ice": "midnight", "chiropro": "midnight", "powercool-pro": "midnight-ice", "the-dream": "wellflex", "essential-memory-foam": "essential-hybrid", "essential-hybrid": "essential-memory-foam",
      // bases (2026-12-01): the next model up, and the two platforms with each other
      "ms100": "ms200", "ms200": "ms300", "ms300": "ms600", "ms600": "powercool-base", "powercool-base": "ms600", "value-base": "folding-base", "folding-base": "value-base" };
    var pages = {}, asked = 0, select = null;
    function pageSlug() { return document.documentElement.getAttribute("data-wf-item-slug") || location.pathname.split("/").pop(); }
    function facts(doc) {
      function cell(name) {
        var hit = all(doc, ".facts__cell").filter(function (c) { return txt(c.querySelector(".facts__label")) === name; })[0];
        return hit ? txt(hit.querySelector(".facts__value")) : "";
      }
      var height = cell("Thickness").replace(/\s*in$/, "”"), feels = all(doc, ".variant-card__title").map(txt).filter(Boolean);
      var sizes = all(doc, ".facts__size").map(function (el) { var parts = all(el, "p").map(txt).filter(Boolean); return parts.length ? parts.join(" ") : txt(el); }).filter(Boolean)
        .filter(function (s, i, a) { return a.indexOf(s) === i; }).join(", ");
      var highlights = all(doc, ".icon-set__caption").map(txt).filter(Boolean).join(", ");
      var name = txt(doc.querySelector(".product-hero__title"));
      if (BASE) {   // a base's At a glance labels differ by model (Value and Folding have their own), so every label either page has is a row
        var labels = all(doc, ".facts__cell .facts__label").map(txt).filter(Boolean);
        return { name: name, cell: cell, labels: labels, rows: labels.map(function (l) { return [l, cell(l)]; }).concat([["Highlights", highlights], ["Sizes", sizes]]) };
      }
      if (PILLOW) return { name: name, rows: [["Cover", cell("Cover")], ["Fill", cell("Fill")], ["Warranty", cell("Warranty")], ["Case pack", cell("Case pack")], ["Highlights", highlights], ["Sizes", sizes]] };
      var thick = /^thickness$/i.test(txt(doc.querySelector("#firmness-label")));   // the Essentials: thicknesses, which Build already lists, and no feel
      return { name: name, rows: [
        ["Build", (height ? height + " " : "") + cell("Build")],
        ["Feels", thick ? "—" : feels.length ? feels.join(" · ") : "One feel"],
        ["Warranty", cell("Warranty")],
        ["Highlights", highlights],
        ["Best for", txt(doc.querySelector(".rail__best-for-text")) || "—"],
        ["Sizes", sizes],
        ["Ships", cell("Ships")]
      ] };
    }
    function load(slug) {
      if (!pages[slug]) pages[slug] = fetch(PRODUCT.base + slug).then(function (r) { if (!r.ok) throw new Error("page"); return r.text(); })
        .then(function (html) { return facts(new DOMParser().parseFromString(html, "text/html")); });
      return pages[slug];
    }
    function render() {
      var ticket = ++asked, a = facts(document);
      table.setAttribute("aria-busy", "true");
      load(select.value).then(function (b) {
        if (ticket !== asked) return;
        if (BASE) {   // line both up on the labels either page has
          var names = a.labels.concat(b.labels.filter(function (l) { return a.labels.indexOf(l) < 0; }));
          var pick = function (p, l) { return p.rows.filter(function (r) { return r[0] === l; }).map(function (r) { return r[1]; })[0] || ""; };
          var tail = [["Highlights"], ["Sizes"]];
          a = { name: a.name, rows: names.concat(tail.map(function (t) { return t[0]; })).map(function (l) { return [l, pick(a, l)]; }) };
          b = { name: b.name, rows: a.rows.map(function (r) { return [r[0], pick(b, r[0])]; }) };
        }
        var html = '<table class="compare-dialog__grid"><thead><tr><th scope="col"><span class="compare-dialog__vh">Detail</span></th><th scope="col">' + esc(a.name) + '</th><th scope="col">' + esc(b.name) + "</th></tr></thead><tbody>";
        a.rows.forEach(function (row, i) {
          var other = b.rows[i][1];
          // an empty value reads "—", as in Find Specs
          html += "<tr" + (row[1] !== other ? ' class="is-different"' : "") + '><th scope="row">' + esc(row[0]) + "</th><td>" + esc(row[1] || "—") + "</td><td>" + esc(other || "—") + "</td></tr>";
        });
        table.innerHTML = html + "</tbody></table>";
      }).catch(function () {
        delete pages[select.value];
        if (ticket === asked) table.innerHTML = '<p class="compare-dialog__note">' + "That " + NOUN + " could not be loaded. Please try again.</p>";
      }).then(function () { if (ticket === asked) table.removeAttribute("aria-busy"); });
    }
    // the picker: the other products, from the page's side index (the CMS); the usual pair first selected
    function setUp() {
      var slug = pageSlug(), sibling = document.querySelector('[data-pillow-card="sibling"]');
      if (sibling) PAIR[slug] = sibling.getAttribute("data-slug");
      if (label) label.innerHTML = 'Compare <span class="compare-dialog__current">' + esc(txt(document.querySelector(".product-hero__title"))) + "</span> with";
      if (!select) {
        pick.innerHTML = '<label class="compare-dialog__vh" for="compare-with">Compare with</label><select class="compare-dialog__select" id="compare-with" data-compare-select></select>' +
          '<svg class="compare-dialog__chev" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>';
        select = pick.querySelector("select");
        select.addEventListener("change", render);
        select.innerHTML = all(document, ".side-index__product[data-slug]").filter(function (a) { return a.getAttribute("data-slug") !== slug; }).map(function (a) {
          var s = a.getAttribute("data-slug");
          return '<option value="' + esc(s) + '"' + (s === PAIR[slug] ? " selected" : "") + ">" + esc(txt(a)) + "</option>";
        }).join("");
      }
      render();
    }
    closeOnBackdrop(box);
    onOpen(box, setUp);
  })();

  window.MLILY_DIALOGS = { ready: true };
})();
