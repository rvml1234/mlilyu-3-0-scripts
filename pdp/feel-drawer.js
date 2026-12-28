/* MLILY U 3.0, the feel drawer on mattress pages: behaviour only (2026-12-01, Ramir: "Yes, feel drawer", then "i'll go with the best suggestion": fully native).
   The drawer is built in Designer on the Mattresses template: a native Modal ("Feel drawer", class drawer) with the shared drawer bar and a Collection List of
   the mattress's Mattress Feels (filter Mattress = Current Mattress), one panel per feel: the stack picture, the label, mattress name, build and height (through the
   feel's Mattress reference), the card line, Sleep positions, the Feel word, and two nested lists from the feel's own multi-reference fields: Layer rows (thickness,
   Layer name, Layer kind) and SKUs (size, SKU, MSRP). Each Firmness row (.variant-card) is the Modal's show link. This file adds:
   - which feel: the row's position picks the panel (is-current); "Feel n of N", previous / next (aria-disabled at the ends) and the arrow keys step.
   - the words that need a rule: "Best for back and stomach sleepers", "3 layers under the cover", MSRP "$1,999", the inch mark only where a layer has a thickness,
     and sections with nothing in them (a feel without a picture, layers or SKUs; Compare with one feel) hidden.
   - where it sits: one dot per feel on MLILY's 7-step scale (Mattress Summary p.31), placed from the Feel word ("Between Medium and Medium plush" sits half way).
   - a layer opens the layer drawer in this drawer's place (never on top); Compare the feels jumps to that section. pdp.js passes both as hooks.
   - closing: the close button, Esc and the dimmed page slide it out (pdp.css "Drawers"); focus goes back to the row of the feel last shown. The page doesn't
     scroll behind it.
   pdp.js loads this file (with pdp/feel-drawer.css and the layer drawer) the first time a row is hovered, focused or clicked, and calls
   window.MLILY_FEEL_DRAWER.show(index, hooks). */
(function () {
  "use strict";
  var dlg = document.querySelector("dialog[data-fdr]");
  if (!dlg) return;
  var STEPS = ["Extra firm", "Firm", "Medium firm", "Medium", "Medium plush", "Plush", "Luxury plush"];
  function $(sel, root) { return (root || dlg).querySelector(sel); }
  function $$(sel, root) { return [].slice.call((root || dlg).querySelectorAll(sel)); }
  function txt(el) { return el ? (el.textContent || "").replace(/\s+/g, " ").trim() : ""; }
  function empty(el) { return !el || el.classList.contains("w-dyn-bind-empty") || !txt(el) && el.tagName !== "IMG"; }
  function hide(el, yes) { if (el) el.style.display = yes ? "none" : ""; }
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // "Medium" -> 3; "Between Medium and Medium plush" -> 3.5
  function stepOf(word) {
    var w = (word || "").toLowerCase(), i = STEPS.map(function (s) { return s.toLowerCase(); }).indexOf(w);
    if (i >= 0) return i;
    var m = /^between (.+) and (.+)$/.exec(w);
    if (m) { var a = stepOf(m[1]), b = stepOf(m[2]); if (a != null && b != null) return (a + b) / 2; }
    return null;
  }
  // "Back and combination" -> "back and combination sleepers"; "Side sleepers" -> "side sleepers"
  function sleepers(s) { s = s.charAt(0).toLowerCase() + s.slice(1); return /sleepers$/.test(s) ? s : s + " sleepers"; }

  var WORD = (window.MLILY_OPTION || {}).one || "Feel";   // "Thickness" on the Essentials (2026-12-28)
  var panels = $$("[data-fdr-panel]");
  if (!panels.length) return;
  var last = STEPS.length - 1;
  var feels = panels.map(function (p) { return { label: txt($("[data-fdr-title]", p)), step: empty($("[data-fdr-feel]", p)) ? null : stepOf(txt($("[data-fdr-feel]", p))) }; });

  // each panel once: the words, the empty sections, the scale dots
  panels.forEach(function (p, k) {
    var pic = $("[data-fdr-pic]", p);
    hide($("[data-fdr-media]", p), !pic || pic.classList.contains("w-dyn-bind-empty") || !pic.getAttribute("src"));
    hide($("[data-fdr-line]", p), empty($("[data-fdr-line]", p)));
    var sl = $("[data-fdr-sleepers]", p);
    if (empty(sl)) hide($("[data-fdr-fit]", p), true); else sl.textContent = sleepers(txt(sl));
    $$("[data-fdr-meta] > *", p).forEach(function (m) { hide(m, !txt(m) || !!m.querySelector(".w-dyn-bind-empty") || m.classList.contains("w-dyn-bind-empty")); });

    // where it sits
    var where = $("[data-fdr-where]", p), track = $("[data-fdr-track]", p);
    if (feels[k].step == null || !track) hide(where, true);
    else {
      track.setAttribute("role", "img");
      track.setAttribute("aria-label", feels[k].label + ": " + txt($("[data-fdr-feel]", p)) + " on MLILY’s 7-step scale, from " + STEPS[0] + " to " + STEPS[last]);
      track.innerHTML = "";
      feels.forEach(function (f, j) {
        if (f.step == null) return;
        var dot = document.createElement("span"), lab = document.createElement("span");
        dot.className = "feel-drawer__dot" + (j === k ? " is-current" : "");
        dot.style.left = (f.step / last * 100) + "%";
        lab.className = "feel-drawer__dot-label";
        lab.textContent = f.label.split(" ")[0];
        dot.appendChild(lab);
        track.appendChild(dot);
      });
    }

    // what's inside: the inch mark only with a thickness; the count leaves the cover out
    var rows = $$("[data-fdr-layer]", p);
    rows.forEach(function (r, i) {
      r.setAttribute("data-fdr-i", i);
      r.setAttribute("role", "button");
      r.tabIndex = 0;
      hide($("[data-fdr-unit]", r), empty($("[data-fdr-thick]", r)));
      hide($("[data-fdr-role]", r), empty($("[data-fdr-role]", r)));
    });
    var under = rows.filter(function (r) { return !/cover/i.test(txt($("[data-fdr-role]", r))) && !/cover$/i.test(txt($("[data-fdr-layername]", r))); }).length;
    var count = $("[data-fdr-count]", p);
    if (count) count.textContent = under ? under + (under === 1 ? " layer" : " layers") + " under the cover" : "";
    hide($("[data-fdr-inside]", p), !rows.length);

    // sizes
    $$("[data-fdr-msrp]", p).forEach(function (m) { var v = txt(m).replace(/[$,]/g, ""); if (/^\d+(\.\d+)?$/.test(v)) m.textContent = "$" + Number(v).toLocaleString("en-US"); else if (!v) { m.textContent = "—"; m.classList.remove("w-dyn-bind-empty"); } });   // no published MSRP reads "—"
    hide($("[data-fdr-sizes]", p), !$$(".w-dyn-item", $("[data-fdr-sizes]", p)).length);

    hide($("[data-fdr-actions]", p), panels.length < 2);
  });

  var at = 0, hooks = {};
  function render() {
    var n = panels.length;
    panels.forEach(function (p, k) {
      p.classList.toggle("is-current", k === at);
      var t = $("[data-fdr-title]", p);
      if (k === at) t.id = "fdr-title"; else if (t.id === "fdr-title") t.removeAttribute("id");
    });
    dlg.setAttribute("aria-labelledby", "fdr-title");
    dlg.removeAttribute("aria-label");
    $("[data-fdr-pos]").textContent = n > 1 ? WORD + " " + (at + 1) + " of " + n : WORD;
    $$("[data-fdr-step]").forEach(function (b) {
      var d = +b.getAttribute("data-fdr-step");
      hide(b, n < 2);
      b.setAttribute("role", "button");
      b.setAttribute("aria-disabled", String(d < 0 ? at === 0 : at === n - 1));
    });
    var sc = $("[data-fdr-scroll]");
    if (sc) sc.scrollTop = 0;
  }
  function focusTitle() { var t = $("#fdr-title"); if (t) t.focus({ preventScroll: true }); }
  function go(i) {
    if (i < 0 || i >= panels.length || i === at) return;
    at = i; render(); focusTitle();
  }
  function show(i, h) {
    at = Math.max(0, Math.min(i || 0, panels.length - 1));
    hooks = h || {};
    render();
    if (!dlg.open) { try { dlg.showModal(); } catch (e) { /* already open */ } }   // browsers without the command attribute
    focusTitle();
  }

  // closing: slide out, then close; focus goes to the row of the feel last shown (now = at once, for a layer or Compare taking its place)
  function close(now) {
    if (!dlg.open || dlg.classList.contains("is-closing")) return;
    var done = false;
    function shut() {
      if (done) return;
      done = true;
      dlg.classList.remove("is-closing");
      if (dlg.open) dlg.close();
      if (now) return;
      var rows = [].slice.call(document.querySelectorAll("[data-fdr-open]"));
      if (rows[at]) rows[at].focus();
    }
    if (now || reduceMotion.matches) return shut();
    dlg.classList.add("is-closing");
    dlg.addEventListener("animationend", function h(e) { if (e.target === dlg) { dlg.removeEventListener("animationend", h); shut(); } });
    setTimeout(shut, 320);
  }
  if (WORD !== "Feel") $$("[data-fdr-step]").concat(dlg).forEach(function (b) { var l = b.getAttribute("aria-label"); if (l) b.setAttribute("aria-label", l.replace(/\bfeel\b/g, "thickness").replace(/\bFeel\b/g, "Thickness")); });
  dlg.addEventListener("cancel", function (e) { e.preventDefault(); close(); });
  var downOut = false;
  dlg.addEventListener("mousedown", function (e) { downOut = e.target === dlg; });
  dlg.addEventListener("click", function (e) {
    var t = e.target, b;
    if (t === dlg) {
      var box = dlg.getBoundingClientRect();
      if (downOut && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) close();
      return;
    }
    if (t.closest("[data-fdr-close]")) { e.preventDefault(); close(); }
    else if ((b = t.closest("[data-fdr-step]"))) { e.preventDefault(); if (b.getAttribute("aria-disabled") !== "true") go(at + +b.getAttribute("data-fdr-step")); }
    else if ((b = t.closest("[data-fdr-layer]"))) { var f = at, i = +b.getAttribute("data-fdr-i"); close(true); if (hooks.openLayer) hooks.openLayer(f, i); }
    else if (t.closest("[data-fdr-compare]")) { e.preventDefault(); close(true); if (hooks.compare) hooks.compare(); }
  });
  dlg.addEventListener("keydown", function (e) {
    if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var r = e.target.closest && e.target.closest("[data-fdr-layer]");
    if (r && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); r.click(); return; }
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); go(at + (e.key === "ArrowRight" ? 1 : -1)); }
  });

  // the page keeps its scrollbar, doesn't move and doesn't scroll behind: wheel, touch and keys scroll only the drawer (the layer drawer's holdPage)
  (function holdPage() {
    var sc = $("[data-fdr-scroll]");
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
      if (e.key === " " && !(t.closest && t.closest("button, a, [data-fdr-layer]"))) by = e.shiftKey ? -pg : pg;
      if (by == null) return;
      e.preventDefault();
      sc.scrollBy({ top: by, behavior: Math.abs(by) > 48 && !reduceMotion.matches ? "smooth" : "auto" });
    });
  })();

  render();
  window.MLILY_FEEL_DRAWER = { show: show };
})();
