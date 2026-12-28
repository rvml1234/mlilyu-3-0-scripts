/* MLILY U 3.0 Products index (/products): page behaviour, moved out of the page footer 2026-12-15 so the page code stays short. Loaded after shell.js. */
/* /products behaviour (was /library/products until 2026-12-08) (2026-12-05, port of :5250 js/library.js bindProductsIndex; NOT REVIEWED). The page is built in Designer; this only adds behaviour.
   - Card links from each item's data-slug (the API can't link item pages).
   - Filters: search, the Type radios and the checkbox groups. Each card's data-tags (CMS "Filter tags": size-Q feature-cooling warranty-10 ...) holds its values;
     the key is the text before the first "-". Any ticked option in a group matches (OR), groups narrow each other (AND). Every option shows how many products
     it would leave; at zero it is dimmed and can't be ticked; options no product of the picked Type has are hidden. Groups with data-only belong to one Type
     and are cleared when you leave it. "Show N more" counts the extra options the picked Type can show, and goes when there are none.
   - Sort (within each section) and Gallery / List (.products-index--list). Under 992 px the groups fold under "Filters (N)", opened in place.
   - The address keeps the state: ?type=pillows&feature=cooling&q=cool&sort=name&view=list (replaceState). Opened with filters set, the Filters panel opens. */
(function () {
  var doc = document, root = doc.querySelector("[data-pidx-root]"); if (!root) return;
  var $$ = function (s, el) { return [].slice.call((el || doc).querySelectorAll(s)); };
  $$(".product-card[data-slug]", root).forEach(function (a) { var s = a.getAttribute("data-slug"); if (s) a.setAttribute("href", (a.getAttribute("data-base") || "/products/mattresses/") + s); });
  var secs = $$("[data-pidx]", root), radios = $$(".pidx-radio__input", root), groups = $$("[data-pidx-facet]", root), mores = $$("[data-pidx-more]", root);
  var input = root.querySelector("[data-pidx-q]"), sortSel = root.querySelector("[data-pidx-sort]"), toggle = root.querySelector("[data-pidx-toggle]");
  var SORTS = ["", "name", "name-desc", "warranty"], KEYS = ["type", "q", "sort", "view"], timer, st;
  function val(r) { return r.getAttribute("value") || ""; }   /* "All" has an empty value (r.value would read "on" if Webflow drops it) */
  function key(fs) { return fs.getAttribute("data-pidx-facet"); }
  function plural(n) { return n + (n === 1 ? " product" : " products"); }
  function text(el) { return el ? el.textContent.replace(/\s+/g, " ").trim() : ""; }
  function label(t) { var r = radios.filter(function (x) { return val(x) === t; })[0]; return r ? text(r.closest(".pidx-radio__opt").querySelector(".pidx-radio__label")) : ""; }
  function setCount(box, n) { var c = box && box.querySelector(".products-index__count, .pidx-radio__n"), v = box && box.querySelector(".sh-vh"); if (c) c.textContent = n; if (v) v.textContent = ", " + plural(n); }
  var names = {};   /* "feature:cooling" -> "Cooling", so search finds a product by its filter words too */
  groups.forEach(function (fs) { KEYS.push(key(fs)); $$(".pidx-check", fs).forEach(function (l) { names[key(fs) + ":" + l.getAttribute("data-v")] = text(l.querySelector(".pidx-check__label")); }); });
  var items = [];
  secs.forEach(function (sec) {
    var kind = sec.getAttribute("data-pidx");
    $$(".w-dyn-item", sec).forEach(function (li) {
      var a = li.querySelector(".product-card"); if (!a) return;
      var f = {}, words = [];
      (a.getAttribute("data-tags") || "").split(/\s+/).forEach(function (t) {
        var i = t.indexOf("-"); if (i < 1) return; var k = t.slice(0, i), v = t.slice(i + 1);
        (f[k] = f[k] || []).push(v); if (k !== "size" && k !== "warranty" && names[k + ":" + v]) words.push(names[k + ":" + v]);
      });
      var adj = li.querySelector('[data-fact="adjustable"] .product-card__fact-v');   /* Bases: Adjustable comes from the base- tag */
      if (adj && f.base) adj.textContent = f.base.indexOf("adjustable") >= 0 ? "Yes" : "No";
      $$(".product-card__fact-v", li).forEach(function (v) { if (!text(v)) { v.textContent = "—"; v.classList.remove("w-dyn-bind-empty"); v.classList.add("is-none"); } });
      var hay = [text(a.querySelector(".product-card__main")), $$(".product-card__fact-v:not(.is-none)", li).map(text).join(" "), label(kind)].concat(words).join(" ").toLowerCase();
      items.push({ li: li, kind: kind, f: f, hay: hay, name: text(a.querySelector(".product-card__name")).toLowerCase(), w: parseInt((f.warranty || [])[0], 10) || 0, order: items.length });
    });
  });
  function read() {
    var q = new URLSearchParams(location.search), t = q.get("type") || "", s = { f: {} };
    if (t === "protectors") t = "bedding";
    s.type = secs.some(function (x) { return x.getAttribute("data-pidx") === t; }) ? t : "";
    groups.forEach(function (fs) {
      var only = fs.getAttribute("data-only"), ok = $$(".pidx-check", fs).map(function (l) { return l.getAttribute("data-v"); });
      s.f[key(fs)] = only && only !== s.type ? [] : (q.get(key(fs)) || "").split(",").filter(function (v) { return ok.indexOf(v) >= 0; });
    });
    s.q = (q.get("q") || "").trim(); s.sort = SORTS.indexOf(q.get("sort") || "") > 0 ? q.get("sort") : ""; s.view = q.get("view") === "list" ? "list" : "gallery";
    return s;
  }
  function sync() {
    input.value = st.q; sortSel.value = st.sort;
    radios.forEach(function (r) { r.checked = val(r) === st.type; });
    groups.forEach(function (fs) { $$(".pidx-check__input", fs).forEach(function (b) { b.checked = st.f[key(fs)].indexOf(val(b)) >= 0; }); });
  }
  function active() { return groups.reduce(function (n, fs) { return n + st.f[key(fs)].length; }, 0); }
  function address() {
    var q = location.search.replace(/^\?/, "").split("&").filter(function (kv) { return kv && KEYS.indexOf(kv.split("=")[0]) < 0; });   /* keeps ?theme= and the like */
    if (st.type) q.push("type=" + st.type);
    groups.forEach(function (fs) { if (st.f[key(fs)].length) q.push(key(fs) + "=" + st.f[key(fs)].join(",")); });
    if (st.q) q.push("q=" + encodeURIComponent(st.q)); if (st.sort) q.push("sort=" + st.sort); if (st.view === "list") q.push("view=list");
    history.replaceState(null, "", location.pathname + (q.length ? "?" + q.join("&") : "") + location.hash);
  }
  /* does a product pass everything, leaving out one part ("type" or a group key) so that part's counts can be worked out */
  function passes(it, skip) {
    if (skip !== "type" && st.type && it.kind !== st.type) return false;
    var words = st.q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.every(function (w) { return it.hay.indexOf(w) >= 0; })) return false;
    return groups.every(function (fs) {
      var k = key(fs), sel = st.f[k]; if (k === skip || !sel.length || (skip === "type" && fs.hasAttribute("data-only"))) return true;   /* Type counts leave out the groups a Type change clears */
      return sel.some(function (v) { return (it.f[k] || []).indexOf(v) >= 0; });
    });
  }
  function more() {   /* "Show N more": the extra options this Type can show that aren't already showing because they're ticked */
    mores.forEach(function (b) {
      var fs = b.closest("[data-pidx-facet]"), open = fs.classList.contains("is-open");
      var n = $$(".pidx-check[data-extra]", fs).filter(function (l) { return !l.hidden && !l.querySelector(".pidx-check__input").checked; }).length;
      b.hidden = !n; (b.querySelector("span") || b).textContent = open ? "Show fewer" : "Show " + n + " more";
    });
  }
  function apply(save) {
    var shown = 0, act = active();
    root.classList.toggle("products-index--list", st.view === "list");
    items.forEach(function (it) { it.li.hidden = !passes(it); });
    secs.forEach(function (sec) {
      var kind = sec.getAttribute("data-pidx"), mine = items.filter(function (it) { return it.kind === kind; });
      mine.slice().sort(function (a, b) {
        if (st.sort === "name") return a.name.localeCompare(b.name);
        if (st.sort === "name-desc") return b.name.localeCompare(a.name);
        if (st.sort === "warranty") return (b.w - a.w) || (a.order - b.order);
        return a.order - b.order;
      }).forEach(function (it) { it.li.parentNode.appendChild(it.li); });
      var n = mine.filter(function (it) { return !it.li.hidden; }).length;
      sec.hidden = !n; shown += n; setCount(sec.querySelector(".products-index__title"), n);
    });
    var by = { "": 0 }; items.forEach(function (it) { if (passes(it, "type")) { by[it.kind] = (by[it.kind] || 0) + 1; by[""]++; } });
    radios.forEach(function (r) { setCount(r.closest(".pidx-radio__opt"), by[val(r)] || 0); });
    groups.forEach(function (fs) {
      var k = key(fs), only = fs.getAttribute("data-only"), vis = 0;
      $$(".pidx-check", fs).forEach(function (lab) {
        var v = lab.getAttribute("data-v"), n = 0, any = false;
        items.forEach(function (it) { if ((it.f[k] || []).indexOf(v) < 0) return; if (!st.type || it.kind === st.type) any = true; if (passes(it, k)) n++; });
        var on = st.f[k].indexOf(v) >= 0, box = lab.querySelector(".pidx-check__input"), vn = lab.querySelector("[data-vn]");
        lab.hidden = !any && !on; if (!lab.hidden) vis++;
        box.disabled = !n && !on; lab.classList.toggle("is-off", !n && !on);
        lab.querySelector(".pidx-check__n").textContent = n; if (vn) vn.textContent = ", " + plural(n);
      });
      fs.hidden = only ? only !== st.type : !vis;
    });
    more();
    root.querySelector("[data-pidx-count]").textContent = plural(shown) + (st.q ? " for “" + st.q + "”" : "");
    var a = root.querySelector("[data-pidx-active]"); if (a) a.textContent = act ? "(" + act + ")" : "";
    root.querySelector("[data-pidx-empty]").hidden = shown > 0;
    root.querySelector("[data-pidx-empty-text]").textContent = "No products match " + (st.q ? "“" + st.q + "”" + (act ? " with these filters" : "") : "these filters") + (st.type ? " in " + label(st.type) : "") + ".";
    $$('[data-pidx-clear="bar"]', root).forEach(function (c) { c.hidden = !(st.type || st.q || st.sort || act); });
    $$("[data-pidx-view]", root).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-pidx-view") === st.view)); });
    if (save) address();
  }
  input.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(function () { st.q = input.value.trim(); apply(true); }, 120); });
  input.addEventListener("keydown", function (e) { if (e.key === "Escape" && input.value) { e.stopPropagation(); input.value = ""; st.q = ""; apply(true); } });
  root.querySelector(".pidx-radio").addEventListener("change", function (e) {
    var r = e.target; if (!r.classList.contains("pidx-radio__input")) return;
    st.type = val(r);
    groups.forEach(function (fs) {   /* leaving a Type clears the groups that belong to it */
      var only = fs.getAttribute("data-only"); if (only && only !== st.type && st.f[key(fs)].length) { st.f[key(fs)] = []; $$(".pidx-check__input", fs).forEach(function (b) { b.checked = false; }); }
    });
    apply(true);
  });
  root.querySelector("[data-pidx-facets]").addEventListener("change", function (e) {
    var fs = e.target.closest("[data-pidx-facet]"); if (!fs) return;
    st.f[key(fs)] = $$(".pidx-check__input", fs).filter(function (b) { return b.checked; }).map(val);
    apply(true);
  });
  mores.forEach(function (b) {
    b.addEventListener("click", function () {
      var fs = b.closest("[data-pidx-facet]"), open = !fs.classList.contains("is-open");
      fs.classList.toggle("is-open", open); b.setAttribute("aria-expanded", String(open)); more();
    });
  });
  toggle.addEventListener("click", function () { var open = toggle.getAttribute("aria-expanded") !== "true"; toggle.setAttribute("aria-expanded", String(open)); root.classList.toggle("pidx-facets-open", open); });
  sortSel.addEventListener("change", function () { st.sort = sortSel.value; apply(true); });
  $$("[data-pidx-view]", root).forEach(function (b) { b.addEventListener("click", function () { st.view = b.getAttribute("data-pidx-view"); apply(true); }); });
  $$("[data-pidx-clear]", root).forEach(function (b) {
    b.addEventListener("click", function () {
      st.q = ""; st.type = ""; st.sort = ""; groups.forEach(function (fs) { st.f[key(fs)] = []; });
      sync(); apply(true); input.focus();
    });
  });
  addEventListener("popstate", function () { st = read(); sync(); apply(false); });
  st = read(); sync();
  if (active()) { toggle.setAttribute("aria-expanded", "true"); root.classList.add("pidx-facets-open"); }   /* opened from an address with filters: show them */
  apply(false); root.classList.add("pidx-ready");
})();

/* The banner film (2026-12-28, port of :5250 js/library.js wireBannerFilm; Ramir: "push this product page banner to webflow .staging"): plays muted in a loop, pauses off
   screen. Reduced motion keeps the poster. Publishing drops muted and loop from the markup, so they are set here. Film, shade, title and line are Designer elements. */
(function () {
  var v = document.querySelector("[data-banner-film]"); if (!v) return;
  v.muted = true; v.loop = true; v.setAttribute("playsinline", "");
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  function play() { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  if (!("IntersectionObserver" in window)) { play(); return; }
  new IntersectionObserver(function (es) { if (es[es.length - 1].isIntersecting) play(); else v.pause(); }).observe(v);
})();
