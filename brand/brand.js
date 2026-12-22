/* MLILY U 3.0, the Brand page (/brand): behaviour only. The page is built in the Webflow Designer and reads without this file.
   1 the hero film and its shade   2 the cards that move   3 the Brand index's search   4 the page list under 1101 px.
   The films sit beside this file, so one version of this file always plays its own films. Reduced motion: stills, nothing moves. */
(function () {
  "use strict";
  var page = document.querySelector(".brand-page"); if (!page) return;
  /* The films sit in a commit of their own: jsDelivr serves no version of this repo over 50 MB. New films go in a new films commit, then change this address. */
  var BASE = "https://cdn.jsdelivr.net/gh/rvml1234/mlilyu-3-0-scripts@837202d9dc3d52b3e0c24a8db8bf75a77c982eee/brand/";
  var root = document.documentElement, reduce = window.matchMedia("(prefers-reduced-motion: reduce)"), phone = window.matchMedia("(max-width: 767px)"), SEES = "IntersectionObserver" in window;
  function $(s, n) { return (n || document).querySelector(s); }
  function $$(s, n) { return [].slice.call((n || document).querySelectorAll(s)); }
  function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }

  /* ---- 1 the hero: two cuts, wide and phone. The opening is plain blue and needs no shade: it comes in under the words as the station does, and leaves as the
     blue rises at the end, so the film loops into its own first frame. Off screen the film waits. ---- */
  var hero = $(".brand-hero"), film = $("[data-brand-hero]");
  function heroCut() {
    var d = film.dataset, small = phone.matches;
    if (reduce.matches) { film.removeAttribute("src"); film.poster = small ? d.stillPhone : d.still; film.load(); hero.classList.add("is-room"); return; }
    film.poster = small ? d.posterPhone : d.poster || film.poster;
    film.src = BASE + (small ? d.phone : d.brandHero) + ".mp4";
    hero.classList.remove("is-room"); play(film);
  }
  if (hero && film) {
    film.dataset.poster = film.getAttribute("poster"); film.muted = true; film.loop = true; film.playsInline = true; film.preload = "auto";
    film.addEventListener("timeupdate", function () { if (!reduce.matches) hero.classList.toggle("is-room", film.currentTime > 1.5 && film.currentTime < 13.15); });
    heroCut(); phone.addEventListener("change", heroCut); reduce.addEventListener("change", heroCut);
    if (SEES) new IntersectionObserver(function (es) { if (reduce.matches) return; if (es[es.length - 1].isIntersecting) play(film); else film.pause(); }).observe(film);
  }

  /* ---- 2 the cards. Five move, the rest stay still ("some cards may not need motion"): About plays its film, Voice and Icons loop, Photography plays now and
     then, Examples has its slides over a live background (brand-live.js). All only while in view. ---- */
  var INOUT = "cubic-bezier(.65,0,.35,1)", DRIFT = "cubic-bezier(.2,.7,.3,1)";
  function playPhotos(art, done) {
    var first = $(".brand-art__photo", art), layers = $$(".brand-art__photo.is-next", art).map(function (n) { var c = n.cloneNode(); c.loading = "eager"; c.classList.remove("is-next"); return c; });
    layers.push(first.cloneNode());
    Promise.all(layers.map(function (i) { return i.decode(); })).then(function () {
      var all = [first], D = 1200, starts = [2000, 5000, 8000], end = null, shade = $(".brand-art__shade", art);
      layers.forEach(function (i) { var m = document.createElement("span"); m.className = "brand-art__reveal"; m.appendChild(i); art.insertBefore(m, shade); all.push(i); });
      first.animate([{ scale: "1" }, { scale: "1.06" }], { duration: starts[0] + D, easing: "cubic-bezier(.4,0,.6,1)" });
      starts.forEach(function (s, k) {
        var into = all[k + 1], out = all[k], next = starts[k + 1];
        into.parentNode.animate([{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: D, delay: s, easing: INOUT, fill: "both" });   // uncovered from the foot
        into.animate([{ translate: "0 28%" }, { translate: "0 0" }], { duration: D, delay: s, easing: INOUT, fill: "backwards" });
        end = into.animate([{ scale: "1.16" }, { scale: "1" }], { duration: next ? next + D - s : 3000, delay: s, easing: DRIFT, fill: "both" });   // settles all through its hold, so no photo ever freezes
        out.animate([{ translate: "0 0", opacity: 1 }, { translate: "0 -20%", opacity: .35 }], { duration: D, delay: s, easing: INOUT });   // the one before lifts and dims
      });
      end.finished.then(function () { $$(".brand-art__reveal", art).forEach(function (n) { n.remove(); }); done(); }, function () {});   // back to the one photo it started with
    }, function () {});
  }
  function nowAndThen(node, run) {   // plays when it comes into view, rests 3 s, plays again
    var seen = false, busy = false, next = 0, timer = 0;
    var turn = function () {
      clearTimeout(timer);
      if (!seen || busy || document.hidden) return;
      var wait = next - Date.now(); if (wait > 0) { timer = setTimeout(turn, wait); return; }
      busy = true; run(function () { busy = false; next = Date.now() + 3000; turn(); });
    };
    new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; turn(); }, { threshold: .55 }).observe(node);
    document.addEventListener("visibilitychange", turn);
  }
  function whileSeen(node, runs) {
    new IntersectionObserver(function (es) { var on = es[es.length - 1].intersectionRatio >= .25; runs.forEach(function (x) { if (on) x.play(); else x.pause(); }); }, { threshold: [0, .25] }).observe(node);
  }
  function playVoice(box) {   // the four words take turns at the top, one step every 2 s
    var words = $$(".brand-art__word", box), N = words.length, FADE = [1, .72, .58, .48];
    var START = 800, EVERY = 2000, D = 900, LAG = 60, TOTAL = EVERY * N, EASE = "cubic-bezier(.6,0,.1,1)";
    var next = words.map(function (w, i) { var c = w.cloneNode(true); c.className = "brand-art__word is-waiting"; c.style.setProperty("--n", i); box.appendChild(c); return c; });
    var runs = words.concat(next).map(function (w, i) {
      var at = function (slot) { return slot >= 0 && slot < N ? FADE[slot] : 0; }, line = function (k) { return "0 " + (-100 * k) + "%"; };
      var f = [{ offset: 0, translate: line(0), opacity: at(i) }], k = 0;
      for (; k < N && i - k >= 0; k++) {
        var a = START + k * EVERY + Math.min(i - k, N) * LAG;   // the top word leaves first, each one below a beat later
        f.push({ offset: a / TOTAL, translate: line(k), opacity: at(i - k), easing: EASE }, { offset: (a + D) / TOTAL, translate: line(k + 1), opacity: at(i - k - 1) });
      }
      f.push({ offset: 1, translate: line(k), opacity: at(i - k) });
      return w.animate(f, { duration: TOTAL, iterations: Infinity });   // the second round ends where the first one starts, so the loop has no seam
    });
    whileSeen(box, runs);
  }
  /* Icons: one at a time, left to right, one family of easing, no bounce, 9 s on a loop. A part = [its nodes, its tracks]; a track = [property,
     [seconds, value, the easing it arrives with] ...]; distances are in the icon's own 112 units. */
  var EASE = "cubic-bezier(.65,0,.25,1)", GLIDE = "cubic-bezier(.45,0,.4,1)", JUMP = "steps(1,end)";
  var MOVE = {
    y: function (v) { return { translate: "0 " + v + "px" }; }, fade: function (v) { return { opacity: v }; }, turn: function (v) { return { rotate: v + "deg" }; },
    line: function (v) { return { strokeDashoffset: String(v) }; },   // a drawn line: 100 = not there yet, 0 = all of it, -100 = gone
    squash: function (v) { return { transform: "translateY(" + (7 * (1 - v)).toFixed(2) + "px) scaleY(" + v + ")" }; }   // from the foot
  };
  function svgNode(tag, attrs) { var n = document.createElementNS("http://www.w3.org/2000/svg", tag); Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); }); return n; }
  function drawn(d, color, width) { return svgNode("path", { d: d, fill: "none", stroke: color, "stroke-width": width, "stroke-linecap": "round", pathLength: 100, "stroke-dasharray": "100 200" }); }
  var PARTS = [
    function (p) {   // firmness: air runs through the waves; a wave = two copies of its line, one leaving as the other arrives
      var parts = [];
      [[3, 11.62, .6], [2, 0, .75], [4, -11.6, .9]].forEach(function (w) {
        var y = function (v) { return (v + w[1]).toFixed(2); }, d = "M29.6 " + y(38.16) + "C30.2 " + y(38) + " 44.4 " + y(34.5) + " 56.05 " + y(38.16) + "C67 " + y(41.6) + " 81.7 " + y(38.3) + " 82.4 " + y(38.16);
        var old = p[w[0]], color = old.getAttribute("fill"), go = drawn(d, color, 4.73), come = drawn(d, color, 4.73), a = w[2], b = a + .16, D = 1.25;
        old.replaceWith(go, come);
        parts.push([[go], [["line", [a, 0], [a + D, -100, GLIDE]], ["fade", [a + D - .12, 1], [a + D, 0]]]], [[come], [["line", [b, 100], [b + D, 0, GLIDE]], ["fade", [b, 0], [b + .12, 1]]]]);
      });
      return parts;
    },
    function (p, id) {   // temperature: the level drops and comes back, the arrows turn the way they point
      var color = p[1].getAttribute("fill"), g = svgNode("g", { mask: "url(#" + id + ")" }), mask = svgNode("mask", { id: id, maskUnits: "userSpaceOnUse", x: 0, y: 0, width: 112, height: 112 }), level = drawn("M55.9 60L55.9 35.3", color, 8.27);
      mask.appendChild(svgNode("rect", { width: 112, height: 112, fill: "#fff" }));
      [37.26, 44.62, 51.98].forEach(function (y) { mask.appendChild(svgNode("rect", { x: 55.19, y: y, width: 8, height: 2.69, rx: .37, fill: "#000" })); });   // the marks stay put while the level passes them
      g.appendChild(svgNode("path", { fill: color, d: "M60.04 58L51.77 58L51.77 61.57C51.77 62.09 51.65 62.26 51.65 62.26C51.57 62.4 51.45 62.52 51.31 62.62L49.6 63.58C45.46 65.88 42.89 70.24 42.89 74.97C42.89 82.16 48.73 88.01 55.91 88.01C63.1 88.01 68.95 82.16 68.95 74.97C68.95 70.25 66.38 65.88 62.24 63.58L60.49 62.6C60.35 62.5 60.23 62.37 60.14 62.24C60.14 62.24 60.07 62.14 60.04 61.88Z" }));
      g.appendChild(level); p[1].replaceWith(mask, g);
      return [[[level], [["line", [2.4, 0], [3.4, 70, EASE], [3.6, 70], [4.8, 0, EASE]]]], [[p[2], p[3], p[4], p[5]], [["turn", [2.4, 0], [4.8, -360, EASE]]]]];
    },
    function (p) {   // adapts to the body: the arrows push up, the body and its surface lift together
      return [[[p[0], p[1], p[2]], [["y", [4.75, 0], [5.65, -2, EASE], [5.85, -2], [6.75, 0, EASE]]]]].concat([[3, 5], [7, 8], [4, 6]].map(function (k, i) {
        var a = 4.7 + i * .12;
        return [[p[k[0]], p[k[1]]], [["y", [a, 0], [a + .45, -3, EASE], [a + .5, 6, JUMP], [a + 1.3, 0, EASE]], ["fade", [a, 1], [a + .36, 0, GLIDE], [a + .5, 0], [a + 1.1, 1, GLIDE]]]];
      }));
    },
    function (p) {   // hybrid: the slab comes down, the springs give under it
      var press = function (name, a, off, on) { return [name, [a, off], [a + .75, on, EASE], [a + .9, on], [a + 1.8, off, EASE]]; };
      return [[[p[1]], [press("y", 6.6, 0, 3)]]].concat([0, 1, 2, 3, 4].map(function (i) { return [[p[2 + i * 2], p[3 + i * 2]], [press("squash", 6.6 + .03 * Math.abs(i - 2), 1, .8)]]; }));
    }
  ];
  function playIcons(tile) {
    var imgs = [].slice.call(tile.querySelectorAll("img")), LOOP = 9000;
    Promise.all(imgs.map(function (im) { return fetch(im.getAttribute("src")).then(function (x) { if (!x.ok) throw 0; return x.text(); }); })).then(function (files) {
      var runs = [];
      files.forEach(function (text, n) {
        var svg = document.importNode(new DOMParser().parseFromString(text, "image/svg+xml").documentElement, true), paths = [].slice.call(svg.querySelectorAll("path"));
        svg.setAttribute("class", imgs[n].getAttribute("class")); svg.setAttribute("aria-hidden", "true");
        PARTS[n >> 1](paths, "brand-marks-" + n).forEach(function (part) {   // two files an icon: dark, light
          var g = svgNode("g", {}); part[0][0].before(g); part[0].forEach(function (node) { g.appendChild(node); });
          part[1].forEach(function (track) {
            var set = MOVE[track[0]], keys = track.slice(1), f = [Object.assign({ offset: 0 }, set(keys[0][1]))];
            keys.forEach(function (k, i) { f.push(Object.assign({ offset: k[0] * 1000 / LOOP, easing: keys[i + 1] && keys[i + 1][2] || "linear" }, set(k[1]))); });
            f.push(Object.assign({ offset: 1 }, set(keys[keys.length - 1][1])));
            runs.push((track[0] === "line" ? part[0][0] : g).animate(f, { duration: LOOP, iterations: Infinity }));
          });
        });
        imgs[n].replaceWith(svg);
      });
      runs.forEach(function (x) { x.pause(); x.currentTime = 0; });
      whileSeen(tile, runs);
    }).catch(function () {});   // the still pictures stay
  }
  function playFilm(v) {
    v.muted = true; v.loop = true; v.playsInline = true; v.src = BASE + v.dataset.brandFilm + ".mp4";
    new IntersectionObserver(function (es) { if (es[es.length - 1].isIntersecting) play(v); else v.pause(); }, { threshold: .25 }).observe(v);
  }
  /* the live background needs one canvas per cut: a size change across 768 px swaps in a new one */
  function playLive() {
    var c = $("[data-brand-live]"); if (!c || !window.BrandLive || !SEES) return;
    var still = $(".brand-art__slides", c.parentNode); if (still && reduce.matches && still.dataset.brandStill) { still.removeAttribute("srcset"); still.src = still.dataset.brandStill; }
    BrandLive(c, BASE + c.dataset.brandLive + ".mp4", phone.matches, reduce.matches);
  }
  playLive();
  phone.addEventListener("change", function () { var c = $("[data-brand-live]"); if (!c) return; var n = c.cloneNode(false); n.removeAttribute("style"); c.replaceWith(n); var p = $(".brand-art__slides", n.parentNode); if (p) p.style.visibility = ""; playLive(); });
  if (!reduce.matches && SEES && document.body.animate) {
    $$("[data-brand-film]").forEach(playFilm);
    var voice = $(".brand-art__voice"), icons = $(".brand-art__drawn.is-icons"), photos = $(".brand-tile.is-photography .brand-art");
    if (voice) playVoice(voice);
    if (icons) playIcons(icons);
    if (photos) nowAndThen(photos, function (done) { playPhotos(photos, done); });
  }

  /* ---- 3 the Brand index: search by page or section name, "/" to reach it, a fade where it runs on ---- */
  var aside = $(".side-index"), box = $("[data-brand-search]"), empty = $(".side-index__empty");
  if (aside && box) (function () {
    var ph = $(".side-index__placeholder", box), input = document.createElement("input");
    input.type = "search"; input.className = "side-index__input"; input.placeholder = ph ? ph.textContent.trim() : "Search"; input.autocomplete = "off"; input.spellcheck = false;
    input.setAttribute("aria-label", "Search Brand pages"); input.setAttribute("aria-keyshortcuts", "/");
    if (ph) ph.replaceWith(input); else box.prepend(input);
    var groups = $$(".side-index__group", aside), parts = $$(".side-index__part", aside);
    function more() {
      var rest = aside.scrollHeight - aside.clientHeight, m = [];
      if (rest > 4) { if (aside.scrollTop > 4) m.push("up"); if (aside.scrollTop < rest - 4) m.push("down"); }
      if (m.length) aside.setAttribute("data-more", m.join(" ")); else aside.removeAttribute("data-more");
    }
    function filter() {
      var q = input.value.trim().toLowerCase(), any = false;
      groups.forEach(function (g) { g.hidden = !!q && (g.dataset.name || "").indexOf(q) < 0; if (!g.hidden) any = true; });
      parts.forEach(function (p) { p.hidden = !$(".side-index__group:not([hidden])", p); });
      if (empty) empty.hidden = any; more();
    }
    box.addEventListener("click", function (e) { if (e.target !== input) input.focus(); });
    input.addEventListener("input", filter);
    input.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); input.value = ""; filter(); input.blur(); }
      if (e.key === "Enter") { var a = input.value.trim() && $(".side-index__group:not([hidden]) a", aside); if (a) { e.preventDefault(); input.value = ""; filter(); input.blur(); a.click(); } }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
      var t = e.target; if (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || $("dialog[open]") || root.classList.contains("sh-lock") || getComputedStyle(aside).display === "none") return;
      e.preventDefault(); input.focus(); input.select();
    });
    aside.addEventListener("scroll", more, { passive: true }); window.addEventListener("resize", more); more();
  })();

  /* index and list links to a card on this page ("#logo"): lands under the crumbs. The current page's own name goes back to the top. */
  function jump(e) {
    var a = e.target.closest && e.target.closest(".side-index__product, #sh-sheet .sh-sheet__link"); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    var how = reduce.matches ? "auto" : "smooth", h = a.getAttribute("href") || "", to = h.charAt(0) === "#" && h.length > 1 && document.getElementById(h.slice(1));
    if (to) { e.preventDefault(); e.stopPropagation(); closeSheet(false); to.scrollIntoView({ block: "start", behavior: how }); try { history.replaceState(history.state, "", h); } catch (x) {} }
    else if (a.getAttribute("aria-current") === "page") { e.preventDefault(); e.stopPropagation(); closeSheet(true); window.scrollTo({ top: 0, behavior: how }); }
  }
  document.addEventListener("click", jump, true);

  /* ---- 4 the page list under 1101 px, from the crumb's name ---- */
  var sheet = $("[data-brand-sheet]"), opener = null;
  function openSheet(b) {
    opener = b; sheet.hidden = false; root.classList.add("sh-lock"); b.setAttribute("aria-expanded", "true"); void sheet.offsetWidth; sheet.classList.add("is-open");
    var f = $("[aria-current]", sheet) || $("a", sheet); f.focus({ preventScroll: true });
  }
  function closeSheet(back) {
    if (!sheet || sheet.hidden || !opener) return;
    sheet.classList.remove("is-open"); root.classList.remove("sh-lock"); opener.setAttribute("aria-expanded", "false");
    setTimeout(function () { if (!sheet.classList.contains("is-open")) sheet.hidden = true; }, reduce.matches ? 0 : 240);
    if (back) opener.focus({ preventScroll: true }); opener = null;
  }
  if (sheet) {
    sheet.hidden = true;
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-brand-switch]");
      if (b) { e.preventDefault(); if (sheet.hidden) openSheet(b); else closeSheet(true); return; }
      if (e.target.closest("[data-brand-close]")) closeSheet(true); else if (e.target.closest("[data-brand-sheet] a")) closeSheet(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === " " && e.target.closest && e.target.closest("[data-brand-switch]")) { e.preventDefault(); e.target.closest("[data-brand-switch]").click(); return; }
      if (sheet.hidden) return;
      if (e.key === "Escape") { e.preventDefault(); closeSheet(true); return; }
      if (e.key !== "Tab") return;
      var f = $$("a", sheet), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    });
    window.addEventListener("resize", function () { if (window.innerWidth >= 1101) closeSheet(false); });
  }
})();
