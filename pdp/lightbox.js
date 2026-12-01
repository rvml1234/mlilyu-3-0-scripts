/* MLILY U 3.0, the photo lightbox on product pages (2026-12-01, Ramir: "work on the modal/lightbox for the photos gallery when clicked on").
   The prototype's lightbox (mlilyu-3-0-shell: "Photo lightbox" in js/product-page.js), reading the page's own Photos list (the CMS); pdp.js collects the photos and
   loads this file with pdp/lightbox.css the first time one is opened, then calls window.MLILY_LIGHTBOX.open(photos, index, { title, opener }).
   photos: [{ src, thumb, alt, kind }] in the strip's order; kind is "Studio" or "Room" from the list item's data-kind (the Photos collection's Kind field).
   - A modal <dialog>, full screen and dark: Esc, the close button or a click on the dark space around the photo closes it; focus goes back to what opened it.
   - Bar: the product, "Photo n of N", All / Studio / In a room with counts (only when the page has both kinds), Download (the photo shown), close.
   - Moving: arrows, Left / Right / Home / End, the thumbnails, a swipe on touch. Photos cross-fade (out .12 s, in .2 s once the next one is decoded).
   - The page under it doesn't scroll. Reduced motion: no fades. */
(function () {
  "use strict";
  function svg(d) { return '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>"; }
  var ICON = { close: svg('<path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/>'), prev: svg('<path d="M10 3L5 8l5 5"/>'), next: svg('<path d="M6 3l5 5-5 5"/>') };
  var FILTERS = [["all", "All"], ["studio", "Studio"], ["room", "In a room"]];
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function kindOf(p) { return /room/i.test(p.kind || "") ? "room" : /studio/i.test(p.kind || "") ? "studio" : ""; }

  document.body.insertAdjacentHTML("beforeend",
    '<dialog class="plb" aria-labelledby="plb-title" data-plb>' +
      '<div class="plb__bar">' +
        '<div class="plb__heading"><h2 class="plb__title" id="plb-title" data-plb-title>Photos</h2><p class="plb__count" data-plb-count></p></div>' +
        '<div class="plb__filters" role="group" aria-label="Show photos" data-plb-filters hidden></div>' +
        '<div class="plb__tools"><button type="button" class="plb__download" data-plb-download>Download</button>' +
          '<button type="button" class="plb__close" data-plb-close aria-label="Close photos">' + ICON.close + "</button></div>" +
      "</div>" +
      '<div class="plb__stage" data-plb-stage>' +
        '<button type="button" class="plb__nav plb__nav--prev" data-plb-prev aria-label="Previous photo">' + ICON.prev + "</button>" +
        '<figure class="plb__figure"><img class="plb__img" alt="" draggable="false" data-plb-img><figcaption class="plb__caption" data-plb-caption></figcaption></figure>' +
        '<button type="button" class="plb__nav plb__nav--next" data-plb-next aria-label="Next photo">' + ICON.next + "</button>" +
      "</div>" +
      '<ul class="plb__thumbs" aria-label="All photos" data-plb-thumbs></ul>' +
      '<p class="plb__live" aria-live="polite" data-plb-live></p>' +
    "</dialog>");

  var el = document.querySelector("[data-plb]");
  function $(sel) { return el.querySelector(sel); }
  var img = $("[data-plb-img]"), thumbs = $("[data-plb-thumbs]"), count = $("[data-plb-count]"), title = $("[data-plb-title]"), cap = $("[data-plb-caption]");
  var filtersEl = $("[data-plb-filters]"), dl = $("[data-plb-download]"), stage = $("[data-plb-stage]"), live = $("[data-plb-live]");
  var all = [], list = [], filter = "all", at = 0, opener = null, token = 0;

  function renderThumbs() {
    thumbs.innerHTML = list.map(function (p, k) {
      return '<li><button type="button" class="plb__thumb" data-plb-index="' + k + '" aria-label="Photo ' + (k + 1) + " of " + list.length + ": " + esc(p.alt) + '" aria-current="false">' +
        '<img src="' + esc(p.thumb || p.src) + '" alt="" loading="lazy" draggable="false"></button></li>';
    }).join("");
  }
  function renderFilters() {
    var n = { all: all.length, studio: 0, room: 0 };
    all.forEach(function (p) { var k = kindOf(p); if (k) n[k]++; });
    filtersEl.hidden = !n.studio || !n.room;
    filtersEl.innerHTML = FILTERS.map(function (f) {
      return '<button type="button" class="plb__filter" data-plb-filter="' + f[0] + '" aria-pressed="' + (f[0] === filter) + '">' + f[1] + '<span class="plb__filter-n">' + n[f[0]] + "</span></button>";
    }).join("");
  }
  function setFilter(f) {
    var cur = list[at];
    filter = f;
    list = f === "all" ? all.slice() : all.filter(function (p) { return kindOf(p) === f; });
    [].forEach.call(filtersEl.children, function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-plb-filter") === f ? "true" : "false"); });
    renderThumbs();
    var keep = list.indexOf(cur);
    show(keep >= 0 ? keep : 0, keep < 0);
  }
  function show(i, fade) {
    if (!list.length) return;
    at = (i + list.length) % list.length;
    var p = list[at], n = list.length, mine = ++token, quick = reduceMotion.matches;
    count.textContent = "Photo " + (at + 1) + " of " + n;
    live.textContent = "Photo " + (at + 1) + " of " + n + ": " + p.alt;
    cap.textContent = p.alt;
    dl.setAttribute("aria-label", "Download this photo: " + p.alt);
    [].forEach.call(thumbs.querySelectorAll(".plb__thumb"), function (t, k) { t.setAttribute("aria-current", k === at ? "true" : "false"); });
    var cur = thumbs.querySelector('[aria-current="true"]');
    if (cur) cur.scrollIntoView({ block: "nearest", inline: "nearest", behavior: quick ? "auto" : "smooth" });
    var nav = n > 1;
    $("[data-plb-prev]").hidden = !nav; $("[data-plb-next]").hidden = !nav;
    if (img.getAttribute("src") === p.src) return;
    var pre = new Image(); pre.src = p.src;
    var ready = pre.decode ? pre.decode().catch(function () {}) : Promise.resolve();
    if (quick || fade === false) { ready.then(function () { if (mine === token) { img.src = p.src; img.alt = p.alt; } }); return; }
    img.classList.add("is-out");
    Promise.all([ready, new Promise(function (r) { setTimeout(r, 120); })]).then(function () {
      if (mine !== token) return;   // a quicker next click wins
      img.src = p.src; img.alt = p.alt;
      requestAnimationFrame(function () { img.classList.toggle("is-out", false); });
    });
    [1, -1].forEach(function (d) { var x = list[(at + d + n) % n]; if (x) (new Image()).src = x.src; });   // the neighbours, so the next step is instant
  }
  // Download: the CDN is another origin, so a plain link would open the photo instead of saving it; fetch it and save the blob (a new tab if that fails)
  function fileName(p) {
    var ext = (/\.(jpe?g|png|webp|avif)(?:\?|$)/i.exec(p.src) || [, "jpg"])[1].toLowerCase().replace("jpeg", "jpg");
    return "mlily-" + String(p.alt || "photo").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "." + ext;
  }
  function download() {
    var p = list[at]; if (!p) return;
    fetch(p.src, { mode: "cors" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(function (b) {
      var u = URL.createObjectURL(b), a = document.createElement("a");
      a.href = u; a.download = fileName(p); document.body.appendChild(a); a.click(); a.parentNode.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
    }).catch(function () { window.open(p.src, "_blank", "noopener"); });
  }

  el.addEventListener("click", function (e) {
    var t = e.target, f, th;
    if (t.closest("[data-plb-close]")) el.close();
    else if (t.closest("[data-plb-download]")) download();
    else if (t.closest("[data-plb-prev]")) show(at - 1);
    else if (t.closest("[data-plb-next]")) show(at + 1);
    else if ((f = t.closest("[data-plb-filter]"))) { if (f.getAttribute("aria-pressed") !== "true") setFilter(f.getAttribute("data-plb-filter")); }
    else if ((th = t.closest("[data-plb-index]"))) show(+th.getAttribute("data-plb-index"));
    else if (t === stage || t.classList.contains("plb__figure") || t === el) el.close();   // the dark space around the photo
  });
  el.addEventListener("keydown", function (e) {
    if (e.target.closest && e.target.closest("[data-plb-filters]") && (e.key === "ArrowLeft" || e.key === "ArrowRight")) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); show(at - 1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); show(at + 1); }
    else if (e.key === "Home") { e.preventDefault(); show(0); }
    else if (e.key === "End") { e.preventDefault(); show(list.length - 1); }
  });
  // swipe (touch and pen): the photo follows the finger a little, a 48 px flick changes it
  var sw = null, swiped = false;
  stage.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse" && !e.target.closest("button")) sw = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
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
  el.addEventListener("close", function () {
    document.documentElement.classList.toggle("is-plb-open", false);
    token++;
    if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
    opener = null;
  });

  window.MLILY_LIGHTBOX = {
    open: function (photos, index, opts) {
      if (!photos || !photos.length) return;
      opts = opts || {};
      all = photos.slice(); filter = "all"; list = all.slice();
      title.textContent = opts.title || "Photos";
      renderFilters(); renderThumbs();
      img.removeAttribute("src"); img.classList.toggle("is-out", false);
      opener = opts.opener || document.activeElement;
      document.documentElement.classList.add("is-plb-open");
      el.showModal();
      show(index || 0, false);
      $("[data-plb-close]").focus();
    }
  };
})();
