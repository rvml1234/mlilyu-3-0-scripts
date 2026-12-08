/* MLILY U 3.0, the size drawer on mattress pages: behaviour only (2026-12-01, Ramir: "Yes, size drawer first", after "check if anything we have built new should be
   built in webflow designer"). The drawer itself is built in Designer on the Mattresses template: a native Modal ("Size drawer", class size-drawer) holding the bar,
   the to-scale canvas (bed, pillows, split line, measurement lines, the sleeper photo), the heading and "All sizes", a Collection List of the mattress's SKUs (the
   Mattresses field size-table), one row per size. The Sizes chips are the Modal's show links; the bar's close button is its hide link. This file adds:
   - which size: the chip's name picks that row; "Size n of N", the title, the measurements line and the current row follow it.
   - stepping: previous / next (aria-disabled at the ends), the left and right arrow keys, and a click (or Enter) on a row.
   - the drawing: the bed, pillows (two from 54 in wide, King pillows from 76 in), the split line (34 in on Split Head King, the whole length on Split King and
     Split Cal King), the measurement lines and the 5 ft 6 in sleeper placed to scale; the largest size fills the canvas and every size shares the head end.
     Hovering a row outlines that size.
   - closing: the close button, Esc and the dimmed page slide it out (pdp.css "Drawers"); focus goes back to the chip of the size last shown.
   - the page doesn't scroll behind it (wheel, touch and keys scroll only the drawer).
   - the rows' text: MSRP "1999" reads "$1,999"; a size without measurements (PowerCool Pro) shows the standard US size, marked "standard".
   pdp.js loads this file (with pdp/size-drawer.css) the first time a chip is hovered, focused or clicked, and calls window.MLILY_SIZE_DRAWER.show(sizeName).
   Pillows (2026-12-08, "apply the size drawer to other products where the sizing makes sense"; same Modal on the Pillows template, rows from the Pillows field
   size-table, measurements from each SKU's Printed dimensions, the Pocket Catalog's): the pillow is the product. Two pillows at the printed size lie on the standard
   US bed of their size (Queen 60 x 80, King 76 x 80; the bed is context and drawn dashed, class is-pillow), the sleeper's head on the first; the width and depth
   lines measure the pillow. The measurements cell keeps the printed text ("24 x 16 x 3.5/4.5 in."). Pillow mode: the dialog's data-sdr-kind="pillow" (set in Designer),
   else the page's main[data-product-kind="pillow"].
   Standard sizes (2026-12-08, same request; Bases and Bedding templates, rows from their skus field): MLILY prints no product measurements for bases, sheets,
   protectors or the topper, so every size is drawn at the standard US mattress size of its name and marked "standard"; the measurements cell says so. The dialog's
   data-sdr-kind="standard" turns it on; data-sdr-noun (the product's card line, e.g. "Sheet Set") names it, and data-sdr-fact (e.g. "Fits mattresses up to 16 in
   deep") joins the measurements line. Both are bound to CMS fields in Designer. */
(function () {
  "use strict";
  var dlg = document.querySelector("dialog[data-sdr]");
  if (!dlg) return;
  // the sleeper photo's crop, in inches: crown to heel, across the hands, crown below the head end (the photo is the Webflow asset size-drawer-sleeper.webp)
  var SLEEPER = { tall: 66, wide: 24.97, crown: 5 };
  var NOMINAL = { "Twin": [38, 75], "Twin XL": [38, 80], "Full": [54, 75], "Queen": [60, 80], "King": [76, 80], "Cal King": [72, 84], "Split Head King": [76, 80], "Split King": [76, 80], "Split Cal King": [72, 84] };
  // split sizes (2026-12-01, Ramir: "Add the split line for split head king"): inches split from the head down the centre. Split Head King: 34 in, from mlilyusa.com's
  // WellFlex ICE Split Head King page ("divides only the top 34 inches"). Split King / Split Cal King: the whole length.
  var SPLIT = { "Split Head King": 34, "Split King": "all", "Split Cal King": "all" };
  function split(d) { var v = SPLIT[d.name]; return v === "all" ? d.l : v || 0; }
  var main = document.querySelector("main[data-product-kind]");
  var kind = dlg.getAttribute("data-sdr-kind") || (main && main.getAttribute("data-product-kind")) || "mattress";
  var pillow = kind === "pillow", std = kind === "standard";
  if (pillow) dlg.classList.add("is-pillow");
  var noun = (dlg.getAttribute("data-sdr-noun") || "").trim().toLowerCase(), fact = (dlg.getAttribute("data-sdr-fact") || "").trim();
  function $(sel) { return dlg.querySelector(sel); }
  function txt(el) { return el ? (el.textContent || "").replace(/\s+/g, " ").trim() : ""; }
  function num(n) { return String(Math.round(n * 10) / 10); }
  function ftIn(n) { var f = Math.floor(n / 12), i = Math.round(n - f * 12); if (i === 12) { f += 1; i = 0; } return f + " ft" + (i ? " " + i + " in" : ""); }
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // the sizes, from the rows (the first row of a size where feels repeat one); a row without a size or measurements is left out of the stepping
  var list = [];
  [].forEach.call(dlg.querySelectorAll("[data-sdr-row]"), function (row) {
    function cell(k) { return row.querySelector('[data-sdr-field="' + k + '"]'); }
    var name = txt(cell("size"));
    if (!name || list.some(function (d) { return d.name === name; })) { if (name) row.hidden = true; return; }
    var dims = std ? [] : (txt(cell("dims")).match(/\d+(?:\.\d+)?/g) || []).map(Number), nom = NOMINAL[name];
    var w = dims.length >= 2 ? dims[0] : nom && nom[0], l = dims.length >= 2 ? dims[1] : nom && nom[1];
    if (!w || !l) return;
    if (dims.length < 2 && cell("dims")) cell("dims").textContent = w + " x " + l + " (standard)";
    var m = cell("msrp"), mv = m && txt(m).replace(/[$,]/g, "");
    if (m && /^\d+(\.\d+)?$/.test(mv)) m.textContent = "$" + Number(mv).toLocaleString("en-US");
    row.setAttribute("data-sdr-i", list.length);
    row.tabIndex = 0;
    var d = { name: name, w: w, l: l, h: dims.length >= 3 ? dims[2] : null, row: row };
    if (pillow) {   // the pillow at its printed size; the bed under it is the standard US bed of that size
      var bed = NOMINAL[name] || NOMINAL.Queen;
      d.bedW = bed[0]; d.bedL = bed[1]; d.bedName = NOMINAL[name] ? name : "Queen"; d.h = null;
      d.printed = txt(cell("dims")).replace(/\s*in\.?$/i, "").replace(/\s*x\s*/gi, " × ") + " in";
    }
    list.push(d);
  });
  if (!list.length) return;

  var at = 0, still = false, sleeper = $("[data-sdr-sleeper]");
  if (sleeper) sleeper.loading = "eager";
  var head = $("[data-sdr-title]") && $("[data-sdr-title]").parentNode;
  if (head) { head.setAttribute("aria-live", "polite"); head.setAttribute("aria-atomic", "true"); }

  // px per inch from the canvas's real width; the largest size fills it, centred, nudged right by half the length line's room
  function scale() {
    var st = $("[data-sdr-stage]"), W = st.clientWidth, H = st.clientHeight, maxW = 0, maxL = 0;
    list.forEach(function (d) { maxW = Math.max(maxW, d.bedW || d.w); maxL = Math.max(maxL, d.bedL || d.l); });
    var padT = 44, padX = 44, padB = 24, s = Math.min((W - 2 * padX) / maxW, (H - padT - padB) / maxL);
    return { s: s, cx: W / 2 + 15, top: padT + Math.max(0, (H - padT - padB - maxL * s) / 2) };
  }
  function place(el, x, y, w, h) { if (!el) return; el.style.left = x + "px"; el.style.top = y + "px"; el.style.width = w + "px"; el.style.height = h + "px"; }
  // pillows: two side by side 2.5 in below the head end, as on a made bed; returns the left edges in px
  function pillowXs(d, k) { var bx = k.cx - d.bedW * k.s / 2, gap = Math.max(0, (d.bedW - 2 * d.w) / 3); return [bx + gap * k.s, bx + (2 * gap + d.w) * k.s]; }
  function drawPillow() {
    var d = list[at], k = scale(), s = k.s, bx = k.cx - d.bedW * s / 2, by = k.top, py = by + 2.5 * s, xs = pillowXs(d, k);
    if (!(s > 0)) return;
    place($("[data-sdr-bed]"), bx, by, d.bedW * s, d.bedL * s);
    var ps = dlg.querySelectorAll("[data-sdr-pillow]");
    for (var i = 0; i < ps.length; i++) { ps[i].hidden = i > 1; if (i < 2) place(ps[i], xs[i], py, d.w * s, d.l * s); }
    place(sleeper, xs[0] + d.w * s / 2 - SLEEPER.wide * s / 2, by + SLEEPER.crown * s, SLEEPER.wide * s, SLEEPER.tall * s);
    var sl = $("[data-sdr-split]"); if (sl) sl.hidden = true;
    place($("[data-sdr-dimw]"), xs[0], by - 26, d.w * s, 18);
    place($("[data-sdr-diml]"), bx - 30, py, 18, d.l * s);
    $("[data-sdr-wtext]").textContent = num(d.w) + " in";
    $("[data-sdr-ltext]").textContent = num(d.l) + " in";
  }
  function draw() {
    if (pillow) return drawPillow();
    var d = list[at], k = scale(), s = k.s, bx = k.cx - d.w * s / 2, by = k.top;
    if (!(s > 0)) return;
    place($("[data-sdr-bed]"), bx, by, d.w * s, d.l * s);
    var king = d.w >= 76, two = d.w >= 54, pw = king ? 36 : 26, ps = dlg.querySelectorAll("[data-sdr-pillow]"), centers;
    if (two) { var gap = (d.w - 2 * pw) / 3; centers = [bx + (gap + pw / 2) * s, bx + (2 * gap + 1.5 * pw) * s]; } else centers = [k.cx];
    for (var i = 0; i < ps.length; i++) {
      ps[i].hidden = i >= centers.length;
      if (i < centers.length) place(ps[i], centers[i] - pw * s / 2, by + 2.5 * s, pw * s, 20 * s);
    }
    place(sleeper, centers[0] - SLEEPER.wide * s / 2, by + SLEEPER.crown * s, SLEEPER.wide * s, SLEEPER.tall * s);
    var sp = split(d), sl = $("[data-sdr-split]");
    if (sl) {
      sl.hidden = !sp;
      if (sp) { place(sl, bx + d.w * s / 2, by, 0, sp * s); $("[data-sdr-splittext]").textContent = sp >= d.l ? "Split" : num(sp) + " in split"; }
    }
    place($("[data-sdr-dimw]"), bx, by - 26, d.w * s, 18);
    place($("[data-sdr-diml]"), bx - 30, by, 18, d.l * s);
    $("[data-sdr-wtext]").textContent = num(d.w) + " in";
    $("[data-sdr-ltext]").textContent = num(d.l) + " in";
  }
  function ghost(i) {
    var g = $("[data-sdr-ghost]");
    if (!g) return;
    if (i == null || i === at) { g.classList.remove("is-on"); return; }
    var d = list[i], k = scale();
    if (pillow) place(g, pillowXs(d, k)[0], k.top + 2.5 * k.s, d.w * k.s, d.l * k.s);
    else place(g, k.cx - d.w * k.s / 2, k.top, d.w * k.s, d.l * k.s);
    g.classList.add("is-on");
  }
  // the words: position, title, measurements line, the current row and the canvas's label
  function words() {
    var d = list[at], n = list.length, sp = split(d);
    $("[data-sdr-pos]").textContent = "Size " + (at + 1) + " of " + n;
    $('[data-sdr-step="-1"]').setAttribute("aria-disabled", String(at === 0));
    $('[data-sdr-step="1"]').setAttribute("aria-disabled", String(at === n - 1));
    $("[data-sdr-title]").textContent = d.name;
    if (pillow) {
      $("[data-sdr-meta]").textContent = [d.printed, ftIn(d.w) + " wide", ftIn(d.l) + " deep"].join(" · ");
      var note = $("[data-sdr-note]");
      if (note) note.textContent = "Drawn to scale on a standard " + d.bedName + " bed (" + d.bedW + " × " + d.bedL + " in). The sleeper is 5 ft 6 in.";
      $("[data-sdr-stage]").setAttribute("aria-label", d.name + " pillow, " + num(d.w) + " by " + num(d.l) + " inches, drawn to scale: two on a standard " + d.bedName + " bed with a 5 ft 6 in sleeper");
    } else if (std) {
      $("[data-sdr-meta]").textContent = [num(d.w) + " × " + num(d.l) + " in, standard", ftIn(d.w) + " wide", ftIn(d.l) + " long"]
        .concat(sp && sp < d.l ? [num(sp) + " in split at the head"] : []).concat(fact ? [fact] : []).join(" · ");
      $("[data-sdr-stage]").setAttribute("aria-label", d.name + (noun ? " " + noun : "") + ", the standard " + num(d.w) + " by " + num(d.l) + " inch size, drawn to scale with a 5 ft 6 in sleeper");
    } else
    $("[data-sdr-meta]").textContent = [num(d.w) + " × " + num(d.l) + (d.h ? " × " + num(d.h) : "") + " in", ftIn(d.w) + " wide", ftIn(d.l) + " long"]
      .concat(sp && sp < d.l ? [num(sp) + " in split at the head"] : []).join(" · ");
    if (!pillow && !std) $("[data-sdr-stage]").setAttribute("aria-label", d.name + " mattress, " + num(d.w) + " by " + num(d.l) + " inches, drawn to scale with a 5 ft 6 in sleeper");
    list.forEach(function (x, i) { x.row.classList.toggle("is-current", i === at); if (i === at) x.row.setAttribute("aria-current", "true"); else x.row.removeAttribute("aria-current"); });
  }
  // a first paint (on open) doesn't animate; a step does
  function render(first) {
    words();
    ghost(null);
    if (!dlg.open) return;
    if (first) dlg.classList.add("is-still");
    draw();
    if (first) requestAnimationFrame(function () { requestAnimationFrame(function () { dlg.classList.remove("is-still"); }); });
  }
  function go(i) {
    if (i < 0 || i >= list.length || i === at) return;
    at = i; render(false);
  }
  function indexOf(name) { for (var i = 0; i < list.length; i++) if (list[i].name === name) return i; return -1; }

  // opening: the chip's show link opens the dialog natively; the drawing waits for the open attribute (before the first paint)
  new MutationObserver(function () { if (dlg.open && !dlg.classList.contains("is-closing")) render(true); }).observe(dlg, { attributes: true, attributeFilter: ["open"] });
  function show(name) {
    var i = indexOf(name);
    at = i < 0 ? 0 : i;
    render(true);
    if (!dlg.open) { try { dlg.showModal(); } catch (e) { /* already open elsewhere */ } }   // browsers without the command attribute
    var t = $("[data-sdr-title]");
    if (t) t.focus({ preventScroll: true });
  }

  // closing: slide out, then close; focus goes to the chip of the size last shown
  function close() {
    if (!dlg.open || dlg.classList.contains("is-closing")) return;
    var done = false;
    function shut() {
      if (done) return;
      done = true;
      dlg.classList.remove("is-closing");
      if (dlg.open) dlg.close();
      var chip = null;
      [].forEach.call(document.querySelectorAll("[data-sdr-open]"), function (c) { if (!chip && txt(c.querySelector(".facts__size-name") || c) === list[at].name) chip = c; });
      if (chip) chip.focus();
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
    if (t === dlg) {
      var box = dlg.getBoundingClientRect();
      if (downOut && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) close();
      return;
    }
    if ((b = t.closest("[data-sdr-close]"))) { e.preventDefault(); close(); }   // instead of the hide link's instant close
    else if ((b = t.closest("[data-sdr-step]"))) { e.preventDefault(); if (b.getAttribute("aria-disabled") !== "true") go(at + +b.getAttribute("data-sdr-step")); }
    else if ((b = t.closest("[data-sdr-i]"))) go(+b.getAttribute("data-sdr-i"));
  });
  dlg.addEventListener("pointerover", function (e) { var r = e.target.closest && e.target.closest("[data-sdr-i]"); ghost(r ? +r.getAttribute("data-sdr-i") : null); });
  dlg.addEventListener("pointerleave", function () { ghost(null); });
  dlg.addEventListener("focusin", function (e) { var r = e.target.closest && e.target.closest("[data-sdr-i]"); ghost(r ? +r.getAttribute("data-sdr-i") : null); });
  dlg.addEventListener("keydown", function (e) {
    if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var r = e.target.closest && e.target.closest("[data-sdr-i]");
    if (r && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); go(+r.getAttribute("data-sdr-i")); return; }
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); go(at + (e.key === "ArrowRight" ? 1 : -1)); }
  });
  var rt;
  window.addEventListener("resize", function () { if (dlg.open) { clearTimeout(rt); rt = setTimeout(draw, 80); } });

  // the page keeps its scrollbar, doesn't move and doesn't scroll behind: wheel, touch and keys scroll only the drawer (the layer drawer's holdPage)
  (function holdPage() {
    var sc = $("[data-sdr-scroll]");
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
      if (e.key === " " && !(t.closest && t.closest("button, a, [data-sdr-i]"))) by = e.shiftKey ? -pg : pg;
      if (by == null) return;
      e.preventDefault();
      sc.scrollBy({ top: by, behavior: Math.abs(by) > 48 && !reduceMotion.matches ? "smooth" : "auto" });
    });
  })();

  window.MLILY_SIZE_DRAWER = { show: show };
  if (dlg.open) render(true);   // opened before this file arrived
})();
