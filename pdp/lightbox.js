/* MLILY U 3.0, the photo lightbox on product pages: behaviour only (2026-12-01, Ramir: "Yes, lightbox", the third Designer rebuild after the size and feel
   drawers). The lightbox is built in Designer on the Mattresses and Pillows templates: a native Modal ("Photo lightbox", class lightbox) with the bar (the product
   name, the count, All / Studio / In a room, Download all, close), the stage (arrows, the photo, its caption) and the thumbnails, a Collection List of the same
   Photos as the strip (same filters and order; each item carries data-kind from Photos > Kind). Each strip photo and "View all photos" is the Modal's show link.
   This file adds:
   - which photo: the strip photo's position (pdp.js passes it); "Photo n of N", the caption from the alt text, the current thumbnail.
   - moving: the arrows, Left / Right / Home / End, the thumbnails, a swipe on touch. Photos cross-fade (out .12 s, in .2 s once the next one is decoded).
   - All / Studio / In a room with counts (only when the page has both kinds); the thumbnails and the stepping follow the filter.
   - Download all (2026-12-01, Ramir: 'use "download all"'): every photo listed (the filter's set when one is on) in one ZIP built in the browser (no library,
     no server); files numbered and named from their alt text.
   - closing: Esc, the close button or a click on the dark space around the photo; focus goes back to what opened it. The page under it doesn't scroll.
   pdp.js loads this file (with pdp/lightbox.css) the first time the strip is hovered, focused or clicked, and calls window.MLILY_LIGHTBOX.show(index, opener). */
(function () {
  "use strict";
  var el = document.querySelector("dialog[data-plb]");
  if (!el) return;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  function $(sel) { return el.querySelector(sel); }
  function $$(sel) { return [].slice.call(el.querySelectorAll(sel)); }
  function kindOf(t) { var k = t.getAttribute("data-kind") || ""; return /room/i.test(k) ? "room" : /studio/i.test(k) ? "studio" : ""; }
  function slug(t) { return String(t || "photo").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

  var img = $("[data-plb-img]"), count = $("[data-plb-count]"), cap = $("[data-plb-caption]"), live = $("[data-plb-live]"), stage = $("[data-plb-stage]");
  var dl = $("[data-plb-download]"), filtersEl = $("[data-plb-filters]"), prev = $("[data-plb-prev]"), next = $("[data-plb-next]");
  var title = $("[data-plb-title]"), name = title ? (title.textContent || "").trim() : "photos";

  // the photos, from the thumbnails list: full-size src, alt text, kind
  var all = $$("[data-plb-thumb]").map(function (t, k) {
    var im = t.querySelector("img");
    if (!im || !im.getAttribute("src") || im.classList.contains("w-dyn-bind-empty")) { t.style.display = "none"; return null; }
    t.setAttribute("role", "button");
    t.tabIndex = 0;
    return { el: t, src: im.getAttribute("src"), alt: im.getAttribute("alt") || "", kind: kindOf(t) };
  }).filter(Boolean);
  if (!all.length) return;
  img.removeAttribute("srcset"); img.removeAttribute("sizes"); img.removeAttribute("src"); img.alt = "";

  var list = all.slice(), filter = "all", at = 0, opener = null, token = 0;

  // filters: counts, shown only when the page has both kinds
  var n = { all: all.length, studio: 0, room: 0 };
  all.forEach(function (p) { if (p.kind) n[p.kind]++; });
  if (filtersEl) filtersEl.style.display = n.studio && n.room ? "" : "none";
  $$("[data-plb-n]").forEach(function (s) { s.textContent = n[s.getAttribute("data-plb-n")]; });
  $$("[data-plb-filter]").forEach(function (f) { f.setAttribute("role", "button"); f.setAttribute("aria-pressed", String(f.getAttribute("data-plb-filter") === "all")); });
  if (dl) dl.setAttribute("role", "button");

  function dlLabel() { if (dl) dl.setAttribute("aria-label", "Download all " + list.length + " photos" + (filter === "all" ? "" : filter === "studio" ? " (studio)" : " (in a room)") + " as a ZIP"); }
  function setFilter(f) {
    var cur = list[at];
    filter = f;
    list = f === "all" ? all.slice() : all.filter(function (p) { return p.kind === f; });
    all.forEach(function (p) { p.el.style.display = list.indexOf(p) >= 0 ? "" : "none"; });
    $$("[data-plb-filter]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-plb-filter") === f)); });
    dlLabel();
    var keep = list.indexOf(cur);
    show(keep >= 0 ? keep : 0, keep < 0);
  }
  function show(i, fade) {
    if (!list.length) return;
    at = (i + list.length) % list.length;
    var p = list[at], m = list.length, mine = ++token, quick = reduceMotion.matches;
    count.textContent = "Photo " + (at + 1) + " of " + m;
    live.textContent = "Photo " + (at + 1) + " of " + m + ": " + p.alt;
    cap.textContent = p.alt;
    all.forEach(function (q) {
      var on = q === p, k = list.indexOf(q);
      q.el.classList.toggle("is-current", on);
      q.el.setAttribute("aria-current", String(on));
      if (k >= 0) q.el.setAttribute("aria-label", "Photo " + (k + 1) + " of " + m + ": " + q.alt);
    });
    p.el.scrollIntoView({ block: "nearest", inline: "nearest", behavior: quick ? "auto" : "smooth" });
    [prev, next].forEach(function (b) { if (b) b.style.visibility = m > 1 ? "" : "hidden"; });
    if (img.getAttribute("src") === p.src) return;
    var pre = new Image(); pre.src = p.src;
    var ready = pre.decode ? pre.decode().catch(function () {}) : Promise.resolve();
    if (quick || fade === false) { ready.then(function () { if (mine === token) { img.src = p.src; img.alt = p.alt; } }); return; }
    img.classList.add("is-out");
    Promise.all([ready, new Promise(function (r) { setTimeout(r, 120); })]).then(function () {
      if (mine !== token) return;   // a quicker next click wins
      img.src = p.src; img.alt = p.alt;
      requestAnimationFrame(function () { img.classList.remove("is-out"); });
    });
    [1, -1].forEach(function (d) { var x = list[(at + d + m) % m]; if (x) (new Image()).src = x.src; });   // the neighbours, so the next step is instant
  }

  // Download all: fetch every photo listed (the CDN allows it) and save them as one ZIP, stored without compression (JPEGs don't shrink)
  var CRC = (function () { var t = [], c, a, k; for (a = 0; a < 256; a++) { c = a; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[a] = c >>> 0; } return t; })();
  function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zip(files) {
    var parts = [], central = [], offset = 0, enc = new TextEncoder(), d = new Date();
    var time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    files.forEach(function (f) {
      var nm = enc.encode(f.name), crc = crc32(f.data), size = f.data.length;
      var h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, time, true); h.setUint16(12, date, true); h.setUint32(14, crc, true); h.setUint32(18, size, true); h.setUint32(22, size, true);
      h.setUint16(26, nm.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), nm, f.data);
      var c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
      c.setUint16(12, time, true); c.setUint16(14, date, true); c.setUint32(16, crc, true); c.setUint32(20, size, true); c.setUint32(24, size, true);
      c.setUint16(28, nm.length, true); c.setUint32(42, offset, true);
      central.push(new Uint8Array(c.buffer), nm);
      offset += 30 + nm.length + size;
    });
    var csize = central.reduce(function (a, x) { return a + x.length; }, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csize, true); e.setUint32(16, offset, true);
    return new Blob(parts.concat(central, [new Uint8Array(e.buffer)]), { type: "application/zip" });
  }
  var busy = false;
  function downloadAll() {
    var items = list.slice();
    if (!items.length || busy) return;
    busy = true; dl.setAttribute("aria-disabled", "true"); dl.textContent = "Preparing…";
    Promise.all(items.map(function (p) { return fetch(p.src, { mode: "cors" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }); }))
      .then(function (bufs) {
        var blob = zip(items.map(function (p, k) {
          var ext = (/\.(jpe?g|png|webp|avif)(?:\?|$)/i.exec(p.src) || [, "jpg"])[1].toLowerCase().replace("jpeg", "jpg");
          return { name: (k + 1 < 10 ? "0" : "") + (k + 1) + "-" + slug(p.alt) + "." + ext, data: new Uint8Array(bufs[k]) };
        }));
        var u = URL.createObjectURL(blob), a = document.createElement("a");
        a.href = u; a.download = "mlily-" + slug(name) + (filter === "all" ? "" : "-" + (filter === "studio" ? "studio" : "in-a-room")) + "-photos.zip";
        document.body.appendChild(a); a.click(); a.parentNode.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
        live.textContent = "Downloading " + items.length + " photos as a ZIP";
        dl.textContent = "Download all";
      })
      .catch(function () { dl.textContent = "Couldn’t download"; live.textContent = "The photos couldn’t be downloaded"; setTimeout(function () { dl.textContent = "Download all"; }, 2400); })
      .then(function () { busy = false; dl.removeAttribute("aria-disabled"); });
  }

  function close() { if (el.open) el.close(); }
  el.addEventListener("click", function (e) {
    var t = e.target, f, th;
    if (t.closest("[data-plb-close]")) { e.preventDefault(); close(); }
    else if (t.closest("[data-plb-download]")) { e.preventDefault(); downloadAll(); }
    else if (t.closest("[data-plb-prev]")) { e.preventDefault(); show(at - 1); }
    else if (t.closest("[data-plb-next]")) { e.preventDefault(); show(at + 1); }
    else if ((f = t.closest("[data-plb-filter]"))) { e.preventDefault(); if (f.getAttribute("aria-pressed") !== "true") setFilter(f.getAttribute("data-plb-filter")); }
    else if ((th = t.closest("[data-plb-thumb]"))) { var k = list.findIndex(function (p) { return p.el === th; }); if (k >= 0) show(k); }
    else if (t === stage || t.hasAttribute("data-plb-figure") || t === el) close();   // the dark space around the photo
  });
  el.addEventListener("keydown", function (e) {
    var th = e.target.closest && e.target.closest("[data-plb-thumb]");
    if (th && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); th.click(); return; }
    if ((e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest("[data-plb-filter], [data-plb-download]")) { e.preventDefault(); e.target.click(); return; }
    if (e.target.closest && e.target.closest("[data-plb-filters]") && (e.key === "ArrowLeft" || e.key === "ArrowRight")) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); show(at - 1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); show(at + 1); }
    else if (e.key === "Home") { e.preventDefault(); show(0); }
    else if (e.key === "End") { e.preventDefault(); show(list.length - 1); }
  });
  // swipe (touch and pen): the photo follows the finger a little, a 48 px flick changes it
  var sw = null, swiped = false;
  stage.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse" && !e.target.closest("a, button")) sw = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
  stage.addEventListener("pointermove", function (e) {
    if (!sw || e.pointerId !== sw.id) return;
    var dx = e.clientX - sw.x;
    if (Math.abs(dx) > Math.abs(e.clientY - sw.y) && !reduceMotion.matches) img.style.transform = "translateX(" + (dx * .35).toFixed(1) + "px)";
  });
  stage.addEventListener("pointerup", function (e) {
    if (!sw || e.pointerId !== sw.id) return;
    var dx = e.clientX - sw.x, dy = e.clientY - sw.y; sw = null;
    img.style.transform = "";
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) { show(at + (dx < 0 ? 1 : -1)); swiped = true; setTimeout(function () { swiped = false; }, 0); }
  });
  stage.addEventListener("pointercancel", function () { sw = null; img.style.transform = ""; });
  stage.addEventListener("click", function (e) { if (swiped) { e.stopPropagation(); swiped = false; } }, true);   // a swipe isn't a click on the dark space
  // after any close (the button, Esc, the dark space): the page scrolls again and focus goes back. Run as soon as the open attribute goes, because the
  // dialog's own close event can arrive a frame or more later.
  function closed() {
    if (el.open || !document.documentElement.classList.contains("is-plb-open")) return;
    document.documentElement.classList.remove("is-plb-open");
    token++;
    if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
    opener = null;
  }
  new MutationObserver(closed).observe(el, { attributes: true, attributeFilter: ["open"] });
  el.addEventListener("close", closed);

  window.MLILY_LIGHTBOX = {
    show: function (i, from) {
      if (filter !== "all") setFilter("all");
      opener = from || document.activeElement;
      img.classList.remove("is-out");
      document.documentElement.classList.add("is-plb-open");
      if (!el.open) { try { el.showModal(); } catch (e) { /* already open */ } }   // browsers without the command attribute
      show(i || 0, false);
      var c = $("[data-plb-close]"); if (c) c.focus();
    }
  };
  dlLabel();
})();
