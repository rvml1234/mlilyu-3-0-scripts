/* MLILY U 3.0, the size drawer on mattress pages (2026-12-01, Ramir, with Boring Mattress's "Sizes and Dimensions" as the reference: "make the sizes clickable and help
   with some supporting visuals ... a woman ai generated photo (no need for a blanket). Then the canvas of the mattress (this is for mattresses only)"; then "Yes, port it").
   The prototype's size drawer (mlilyu-3-0-shell: "size drawer" in js/product-page.js), reading the Webflow page: no second copy of any data.
   - A Sizes chip (#sizes .facts__size) opens it on that size. It is the layer drawer's frame (pdp/layer-drawer.css, loaded with it by pdp.js): it slides in from the right
     over the dimmed page; Esc, the dimmed page and the close button shut it; focus goes back to the chip. "Size n of N", previous / next and the arrow keys step.
   - The canvas: the mattress drawn to scale from the size's measurements (the page's SKU list, read by pdp.js into window.MLILY_MATTRESS_SPECS; the standard US size
     where a row has none), standard pillows (20 x 26 in; 20 x 36 in from 76 in wide), and one sleeper at 5 ft 6 in: a generated photo cut out crown to heel
     (pdp/img/size-sleeper.webp, kept here because only this code places it and SLEEPER below depends on its crop). The mattress is drawn, never generated, so its
     proportions are exact. The product's largest size fills the canvas; every size shares the head end.
   - Under it: the size in inches and feet, then "All sizes" (measurements, box weight, MSRP). A row picks that size and the canvas resizes around her; hovering a row
     outlines that size.
   pdp.js loads this file with pdp/size-drawer.css and pdp/layer-drawer.* the first time a chip is hovered, focused or clicked, then calls
   window.MLILY_SIZE_DRAWER.open(sizeName, opener). */
(function () {
  "use strict";
  var HERE = document.currentScript ? document.currentScript.src.replace(/[^/]*$/, "") : "";
  var SLEEPER = { src: HERE + "img/size-sleeper.webp", tall: 66, wide: 24.97, crown: 5 };   // inches: crown to heel, across the hands, crown below the head end
  var NOMINAL = { "Twin": [38, 75], "Twin XL": [38, 80], "Full": [54, 75], "Queen": [60, 80], "King": [76, 80], "Cal King": [72, 84], "Split Head King": [76, 80], "Split King": [76, 80], "Split Cal King": [72, 84] };
  // split sizes (2026-12-01, Ramir: "Add the split line for split head king"): inches split from the head down the centre. Split Head King: 34 in, from mlilyusa.com's
  // WellFlex ICE Split Head King page ("divides only the top 34 inches", the lower part stays one piece). Split King / Split Cal King: the whole length.
  var SPLIT = { "Split Head King": 34, "Split King": "all", "Split Cal King": "all" };
  function split(d) { var v = SPLIT[d.name]; return v === "all" ? d.l : v || 0; }
  function svg(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>"; }
  var ICON = { prev: svg('<path d="m15 18-6-6 6-6"/>'), next: svg('<path d="m9 18 6-6-6-6"/>'), close: svg('<path d="M18 6 6 18M6 6l12 12"/>') };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function num(n) { return String(Math.round(n * 10) / 10); }
  function ftIn(n) { var f = Math.floor(n / 12), i = Math.round(n - f * 12); if (i === 12) { f += 1; i = 0; } return f + " ft" + (i ? " " + i + " in" : ""); }
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // the sizes, once: one row per size (the first feel's row where the feels repeat a size), in the page's order
  var list = null, name = "", source = "", msrpSource = "";
  function readPage() {
    var specs = window.MLILY_MATTRESS_SPECS || { rows: [] }, seen = {}, out = [];
    name = specs.name || ""; source = specs.source || ""; msrpSource = specs.msrpSource || "";
    (specs.rows || []).forEach(function (r) {
      if (!r.size || seen[r.size]) return;
      seen[r.size] = 1;
      var nom = NOMINAL[r.size], d = r.dims;
      var w = d ? d[0] : nom && nom[0], l = d ? d[1] : nom && nom[1];
      if (!w || !l) return;
      out.push({ name: r.size, w: w, l: l, h: d ? d[2] : null, nominal: !d, weight: r.weight != null ? Math.round(r.weight) + " lb" : "", msrp: r.msrp != null ? "$" + Number(r.msrp).toLocaleString("en-US") : "" });
    });
    return out;
  }

  var sdr = null, at = 0, opener = null;
  function bar() {
    return '<div class="ldr__bar"><p class="ldr__crumb"><span data-sdr-pos></span><span class="ldr__ctx">' + esc(name) + "</span></p>" +
      '<button type="button" class="ldr__icon" data-sdr-step="-1" aria-label="Previous size">' + ICON.prev + "</button>" +
      '<button type="button" class="ldr__icon" data-sdr-step="1" aria-label="Next size">' + ICON.next + "</button>" +
      '<button type="button" class="ldr__icon" data-sdr-close aria-label="Close">' + ICON.close + "</button></div>";
  }
  function body() {
    var gw = list.some(function (d) { return d.weight; }), mp = list.some(function (d) { return d.msrp; });
    return '<figure class="sdr__stage" data-sdr-stage><div class="sdr__ghost" data-sdr-ghost></div><div class="sdr__bed" data-sdr-bed></div>' +
      '<span class="sdr__pillow" data-sdr-pillow></span><span class="sdr__pillow" data-sdr-pillow></span>' +
      '<span class="sdr__split" data-sdr-split hidden><span class="sdr__split-label" data-sdr-splittext></span></span>' +
      '<img class="sdr__sleeper" src="' + esc(SLEEPER.src) + '" alt="" decoding="async" data-sdr-sleeper>' +
      '<span class="sdr__dim sdr__dim--w" data-sdr-dimw><span data-sdr-wtext></span></span><span class="sdr__dim sdr__dim--l" data-sdr-diml><span data-sdr-ltext></span></span>' +
      '<figcaption class="sh-vh" data-sdr-cap></figcaption></figure>' +
      '<p class="ldr__small sdr__note">Drawn to scale. The sleeper is 5 ft 6 in.</p>' +
      '<header class="ldr__head"><h2 class="ldr__title" id="sdr-title" tabindex="-1" data-sdr-title></h2><p class="ldr__meta" data-sdr-meta></p></header>' +
      '<section class="ldr__sec" aria-labelledby="sdr-all"><h3 class="ldr__h3" id="sdr-all">All sizes</h3><table class="sdr__table"><thead><tr><th scope="col">Size</th><th scope="col">Measurements</th>' +
      (gw ? '<th scope="col" class="sdr__wcol">Box weight</th>' : "") + (mp ? '<th scope="col">MSRP</th>' : "") + "</tr></thead><tbody>" +
      list.map(function (d, i) {
        return '<tr data-sdr-row="' + i + '"><th scope="row"><button type="button" class="sdr__pick" data-sdr-pick aria-pressed="false">' + esc(d.name) + "</button></th>" +
          "<td>" + num(d.w) + " × " + num(d.l) + (d.h ? " × " + num(d.h) : "") + " in</td>" + (gw ? '<td class="sdr__wcol">' + esc(d.weight) + "</td>" : "") + (mp ? "<td>" + esc(d.msrp) + "</td>" : "") + "</tr>";
      }).join("") + "</tbody></table>" +
      '<p class="ldr__small">' + (mp && msrpSource ? "MSRP: " + esc(msrpSource) + ". " : "") + (source ? "Measurements" + (gw ? " and box weight" : "") + ": " + esc(source) + "." : "") +
      (list.some(function (d) { return d.nominal; }) ? " Sizes without measurements use the standard US size." : "") + "</p></section>";
  }
  // px per inch from the canvas's real width; the largest size fills it, centred, nudged right by half the length line's room
  function scale() {
    var st = sdr.querySelector("[data-sdr-stage]"), W = st.clientWidth, H = st.clientHeight, maxW = 0, maxL = 0;
    list.forEach(function (d) { maxW = Math.max(maxW, d.w); maxL = Math.max(maxL, d.l); });
    var padT = 44, padX = 44, padB = 24, s = Math.min((W - 2 * padX) / maxW, (H - padT - padB) / maxL);
    return { s: s, cx: W / 2 + 15, top: padT + Math.max(0, (H - padT - padB - maxL * s) / 2) };
  }
  function place(el, x, y, w, h) { el.style.left = x + "px"; el.style.top = y + "px"; el.style.width = w + "px"; el.style.height = h + "px"; }
  function draw() {
    var d = list[at], k = scale(), s = k.s, bx = k.cx - d.w * s / 2, by = k.top;
    place(sdr.querySelector("[data-sdr-bed]"), bx, by, d.w * s, d.l * s);
    var king = d.w >= 76, two = d.w >= 54, pw = king ? 36 : 26, ps = sdr.querySelectorAll("[data-sdr-pillow]"), centers;
    if (two) { var gap = (d.w - 2 * pw) / 3; centers = [bx + (gap + pw / 2) * s, bx + (2 * gap + 1.5 * pw) * s]; } else centers = [k.cx];
    for (var i = 0; i < ps.length; i++) {
      ps[i].hidden = i >= centers.length;
      if (i < centers.length) place(ps[i], centers[i] - pw * s / 2, by + 2.5 * s, pw * s, 20 * s);
    }
    place(sdr.querySelector("[data-sdr-sleeper]"), centers[0] - SLEEPER.wide * s / 2, by + SLEEPER.crown * s, SLEEPER.wide * s, SLEEPER.tall * s);
    var sp = split(d), sl = sdr.querySelector("[data-sdr-split]");
    sl.hidden = !sp;
    if (sp) { place(sl, bx + d.w * s / 2, by, 0, sp * s); sdr.querySelector("[data-sdr-splittext]").textContent = sp >= d.l ? "Split" : num(sp) + " in split"; }
    place(sdr.querySelector("[data-sdr-dimw]"), bx, by - 26, d.w * s, 18);
    place(sdr.querySelector("[data-sdr-diml]"), bx - 30, by, 18, d.l * s);
    sdr.querySelector("[data-sdr-wtext]").textContent = num(d.w) + " in";
    sdr.querySelector("[data-sdr-ltext]").textContent = num(d.l) + " in";
  }
  function ghost(i) {
    var g = sdr.querySelector("[data-sdr-ghost]");
    if (i == null || i === at) { g.classList.remove("is-on"); return; }
    var d = list[i], k = scale();
    place(g, k.cx - d.w * k.s / 2, k.top, d.w * k.s, d.l * k.s);
    g.classList.add("is-on");
  }
  function update(say) {
    var d = list[at], n = list.length;
    sdr.querySelector("[data-sdr-pos]").textContent = "Size " + (at + 1) + " of " + n;
    sdr.querySelector('[data-sdr-step="-1"]').setAttribute("aria-disabled", String(at === 0));
    sdr.querySelector('[data-sdr-step="1"]').setAttribute("aria-disabled", String(at === n - 1));
    sdr.querySelector("[data-sdr-title]").textContent = d.name;
    sdr.querySelector("[data-sdr-meta]").innerHTML = "<span>" + num(d.w) + " × " + num(d.l) + (d.h ? " × " + num(d.h) : "") + " in</span><span>" + ftIn(d.w) + " wide</span><span>" + ftIn(d.l) + " long</span>" +
      (split(d) && split(d) < d.l ? "<span>" + num(split(d)) + " in split at the head</span>" : "");
    sdr.querySelector("[data-sdr-cap]").textContent = d.name + " mattress, " + num(d.w) + " by " + num(d.l) + " inches, drawn to scale with a 5 ft 6 in sleeper.";
    [].forEach.call(sdr.querySelectorAll("[data-sdr-row]"), function (tr) {
      var on = +tr.getAttribute("data-sdr-row") === at;
      tr.classList.toggle("is-current", on);
      tr.querySelector("[data-sdr-pick]").setAttribute("aria-pressed", String(on));
    });
    ghost(null);
    draw();
    if (say) sdr.querySelector("[data-sdr-live]").textContent = d.name + ", " + num(d.w) + " by " + num(d.l) + " inches";
  }
  // the page keeps its scrollbar, doesn't move and doesn't scroll behind: wheel, touch and keys scroll only the drawer (the layer drawer's holdPage)
  function holdPage() {
    function box() { return sdr.querySelector("[data-sdr-scroll]"); }
    sdr.addEventListener("wheel", function (e) {
      if (e.ctrlKey) return;
      var sc = box(), max = sc ? sc.scrollHeight - sc.clientHeight : 0;
      if (!sc || !sc.contains(e.target) || max <= 0 || (e.deltaY < 0 && sc.scrollTop <= 0) || (e.deltaY > 0 && sc.scrollTop >= max - 1)) e.preventDefault();
    }, { passive: false });
    sdr.addEventListener("touchmove", function (e) { var sc = box(); if (!sc || !sc.contains(e.target)) e.preventDefault(); }, { passive: false });
    sdr.addEventListener("keydown", function (e) {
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
    if (sdr) return;
    sdr = document.createElement("dialog");
    sdr.className = "ldr sdr";
    sdr.setAttribute("aria-labelledby", "sdr-title");
    document.body.appendChild(sdr);
    sdr.addEventListener("cancel", function (e) { e.preventDefault(); close(); });
    var downOut = false;
    sdr.addEventListener("mousedown", function (e) { downOut = e.target === sdr; });
    sdr.addEventListener("click", function (e) {
      var t = e.target, b;
      if (t === sdr) {
        var box = sdr.getBoundingClientRect();
        if (downOut && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) close();
        return;
      }
      if (t.closest("[data-sdr-close]")) close();
      else if ((b = t.closest("[data-sdr-step]"))) { if (b.getAttribute("aria-disabled") !== "true") go(at + +b.getAttribute("data-sdr-step")); }
      else if ((b = t.closest("[data-sdr-row]"))) go(+b.getAttribute("data-sdr-row"));
    });
    sdr.addEventListener("pointerover", function (e) { var r = e.target.closest && e.target.closest("[data-sdr-row]"); ghost(r ? +r.getAttribute("data-sdr-row") : null); });
    sdr.addEventListener("pointerleave", function () { ghost(null); });
    sdr.addEventListener("focusin", function (e) { var r = e.target.closest && e.target.closest("[data-sdr-row]"); ghost(r ? +r.getAttribute("data-sdr-row") : null); });
    sdr.addEventListener("keydown", function (e) {
      if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); go(at + (e.key === "ArrowRight" ? 1 : -1)); }
    });
    var t;
    window.addEventListener("resize", function () { if (sdr.open) { clearTimeout(t); t = setTimeout(draw, 80); } });
    holdPage();
  }
  function go(i) {
    if (i < 0 || i >= list.length || i === at) return;
    at = i; update(true);
  }
  function close(now) {
    if (!sdr || !sdr.open) return;
    var done = false;
    function shut() {
      if (done) return;
      done = true;
      sdr.classList.remove("is-closing");
      if (sdr.open) sdr.close();
      if (now) return;
      var b = null;
      [].forEach.call(document.querySelectorAll("[data-sdr-open]"), function (x) { if (!b && x.getAttribute("data-sdr-open") === list[at].name) b = x; });
      (b || (opener && opener.isConnected ? opener : null) || { focus: function () {} }).focus();
    }
    if (now || reduceMotion.matches) return shut();
    sdr.classList.add("is-closing");
    sdr.addEventListener("animationend", function h(e) { if (e.target === sdr) { sdr.removeEventListener("animationend", h); shut(); } });
    setTimeout(shut, 320);
  }
  function open(size, from) {
    list = list || readPage();
    if (!list.length) return;
    ensure();
    at = Math.max(0, list.map(function (d) { return d.name; }).indexOf(size));
    opener = from || null;
    sdr.classList.remove("is-closing");
    sdr.innerHTML = bar() + '<div class="ldr__scroll" data-sdr-scroll>' + body() + '</div><p class="sh-vh" aria-live="polite" data-sdr-live></p>';
    sdr.classList.add("is-still");   // no resize animation on the first paint
    if (!sdr.open) sdr.showModal();
    update(false);
    requestAnimationFrame(function () { requestAnimationFrame(function () { sdr.classList.remove("is-still"); }); });
    sdr.querySelector("[data-sdr-title]").focus({ preventScroll: true });
  }
  window.MLILY_SIZE_DRAWER = { open: open };
})();
