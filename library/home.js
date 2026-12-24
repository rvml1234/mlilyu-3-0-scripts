/* MLILY U 3.0 home (/): page behaviour, moved out of the page footer 2026-12-15 so the page code stays short. Loaded after gsap and shell.js.
   Three parts: the library behaviour, the sales calendar modal, the home round of 2026-12-15. */
/* /library behaviour (port of :5250 js/library.js): greeting, key hint, hero search, sale dates and timeline, card backgrounds, ad carousel, "View toolkit" motion.
   2026-12-04: the Sales calendar (cards, timeline bars, hero chip) comes from the CMS collection "Sales"; dates arrive as "January 18, 2027". */
(function () {
  var doc = document, MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  var mm = function (q) { return window.matchMedia ? window.matchMedia(q).matches : false; }, still = mm("(prefers-reduced-motion: reduce)");
  // a sale date as a local calendar day: ISO "2027-01-18" or the CMS's "January 18, 2027"
  function d(s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ""); if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
    var x = new Date(s || ""); return isNaN(x) ? null : new Date(x.getFullYear(), x.getMonth(), x.getDate()); }
  var n = new Date(), t = new Date(n.getFullYear(), n.getMonth(), n.getDate());
  function status(a, b) {
    if (t > b) return { k: "ended" };
    if (t >= a) { var left = Math.round((b - t) / 864e5); return { k: "now", text: left === 0 ? "Last day" : left + (left === 1 ? " day left" : " days left") }; }
    return { k: "next", text: "starts " + MON[a.getMonth()] + " " + a.getDate() };
  }
  // greeting for the time of day
  var h = doc.querySelector("[data-lib-greeting]"), hr = n.getHours();
  if (h && h.firstChild && h.firstChild.nodeType === 3) h.firstChild.nodeValue = "Good " + (hr < 12 ? "morning" : hr < 17 ? "afternoon" : "evening") + ". ";
  var k = doc.querySelector("[data-lib-kbd]");
  if (k && !/Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent || "")) k.textContent = "Ctrl K";
  // the hero search opens the shell's search modal (the top bar's button)
  function openSearch() { var b = doc.querySelector(".sh-top .sh-search"); if (b) b.click(); }
  var f = doc.querySelector("[data-hero-search]"), comp = doc.querySelector("[data-hero-composer]");
  if (f) {
    f.addEventListener("click", openSearch);
    f.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " " || (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey)) { e.preventDefault(); openSearch(); } });
  }
  if (comp) comp.addEventListener("click", function (e) { if (!f || !f.contains(e.target)) openSearch(); }); // anywhere in the field, the key hint included
  // placeholder links (All campaigns, View toolkit: their pages are still to come) stay put instead of jumping to the top
  [].forEach.call(doc.querySelectorAll('.library a[href="#"]'), function (a) { a.addEventListener("click", function (e) { e.preventDefault(); }); });
  // chips jump to their card (data-lib-chip = the sale's slug = the card's id)
  var chips = [].slice.call(doc.querySelectorAll("[data-lib-chip]"));
  chips.forEach(function (a) {
    var c = doc.getElementById(a.getAttribute("data-lib-chip")); if (c) a.setAttribute("href", "#" + c.id);
    a.addEventListener("click", function (e) { var c = doc.getElementById(a.getAttribute("data-lib-chip")); if (!c) return; e.preventDefault();
      c.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" }); var l = c.querySelector("a"); if (l) l.focus({ preventScroll: true }); });
  });
  // sale states from their dates: card tag, chip, timeline bar; an ended sale leaves the page (the Coming soon card has no dates)
  [].forEach.call(doc.querySelectorAll(".lib-sale-card[data-lib-start]"), function (c) {
    var a = d(c.getAttribute("data-lib-start")), b = d(c.getAttribute("data-lib-end")), chip = doc.querySelector('[data-lib-chip="' + c.id + '"]');
    if (!a || !b) return;
    var st = status(a, b), w = c.querySelector("[data-lib-when]");
    if (st.k === "ended") { c.style.display = "none"; if (chip) { chip.style.display = "none"; chip.setAttribute("data-lib-ended", ""); } return; }
    if (w) w.textContent = st.k === "now" ? "Running now · " + st.text : "Next";
    var cw = chip && chip.querySelector("[data-lib-chip-when]"); if (cw) cw.textContent = st.text;
  });
  // the hero shows one sale chip: the next sale that hasn't ended (the list is sorted by start date)
  var shown = false; chips.forEach(function (a) { if (a.hasAttribute("data-lib-ended")) return; if (shown) a.style.display = "none"; shown = true; });
  /* the timeline: the sales as bars, today as a line. Phones (under 768 px) show three months (2026-12-16, Ramir: "reduce months shown so president's day
     text isn't seeping out on mobile"), tablet and desktop five (later that day: "It's fine to have a few more months shown for desktop and maybe tablet but
     for mobile, we go with the truncated version"). The Designer lays out five month spans; this places them by date, hides the ones past the window, and
     redoes it when the window crosses 768 px. */
  var tl = doc.querySelector("[data-lib-tl]"), TL_PHONE = window.matchMedia ? window.matchMedia("(max-width: 767px)") : null;
  function layoutTl() {
    var N = TL_PHONE && TL_PHONE.matches ? 3 : 5;
    var from = new Date(t.getFullYear(), t.getMonth(), 1), to = new Date(t.getFullYear(), t.getMonth() + N, 1), pct = function (x) { return Math.max(0, Math.min(100, (x - from) / (to - from) * 100)); };
    [].forEach.call(tl.querySelectorAll(".lib-tl__month"), function (el, i) { if (i >= N) { el.style.display = "none"; return; } el.style.display = ""; var m = new Date(from.getFullYear(), from.getMonth() + i, 1);
      el.style.position = "absolute"; el.style.top = "0"; el.style.left = pct(m) + "%"; el.innerHTML = MON[m.getMonth()] + (m.getMonth() === 0 || i === 0 ? ' <span class="lib-tl__yr">' + m.getFullYear() + "</span>" : ""); });
    [].forEach.call(tl.querySelectorAll(".lib-tl__bar"), function (b) { var a = d(b.getAttribute("data-lib-start")), e = d(b.getAttribute("data-lib-end"));
      if (!a || !e || status(a, e).k === "ended" || a >= to) { b.style.display = "none"; return; } b.style.display = ""; var x = pct(a), y = pct(new Date(e.getFullYear(), e.getMonth(), e.getDate() + 1)); b.style.left = x + "%"; b.style.width = (y - x) + "%"; });
    var td = tl.querySelector(".lib-tl__today"); if (td) td.style.left = pct(t) + "%";
  }
  if (tl) { layoutTl(); if (TL_PHONE && TL_PHONE.addEventListener) TL_PHONE.addEventListener("change", layoutTl); }
  if (still) return;
  // the ads' hover carousel: the right one comes to the front, the front one steps left, the left one passes behind to the right (0.7 s moves, 1.4 s holds), plus a lean toward the pointer
  var touch = mm("(hover: none)"), MOVE = 700, HOLD = 1400, MAX = Math.PI / 16;
  [].forEach.call(doc.querySelectorAll(".lib-sale-card [data-lib-fan]"), function (fan) {
    var card = fan.closest(".lib-sale-card"), rest = [].slice.call(fan.querySelectorAll(".lib-fan__ad"));
    if (!card || rest.length !== 3) return;
    var order = rest.slice(), timer = 0, wrapT = 0, playing = false;
    // positions are the Designer combos on .lib-fan__ad: is-left, (none) = front, is-right, is-back
    function pos(el, p) { el.classList.remove("is-left", "is-right", "is-back"); if (p) el.classList.add(p); }
    function place() { pos(order[0], "is-left"); pos(order[1], ""); pos(order[2], "is-right"); }
    function step() { var w = order[0]; order = [order[1], order[2], order[0]]; pos(order[0], "is-left"); pos(order[1], ""); pos(w, "is-back"); clearTimeout(wrapT);
      wrapT = setTimeout(function () { w.classList.add("is-wrap"); pos(w, "is-right"); wrapT = setTimeout(function () { w.classList.remove("is-wrap"); }, MOVE / 2); }, MOVE / 2); }
    function play() { if (playing) return; playing = true; step(); timer = setInterval(step, MOVE + HOLD); }
    function stop() { if (!playing) return; playing = false; clearInterval(timer); clearTimeout(wrapT); rest.forEach(function (a) { a.classList.remove("is-wrap"); }); order = rest.slice(); place(); }
    fan.classList.add("lib-fan--ring"); place();
    var tx = 0, ty = 0, rx = 0, ry = 0, raf = 0, last = 0, clamp = function (v) { return Math.max(-1, Math.min(1, v)); };
    function tick(ts) { var dt = Math.min((ts - (last || ts)) / 1000, 1 / 30); last = ts; rx += (tx - rx) * Math.min(1, 4 * dt); ry += (ty - ry) * Math.min(1, 4 * dt);
      fan.style.transform = "perspective(1600px) rotateX(" + (-ry * MAX) + "rad) rotateY(" + (rx * MAX) + "rad)";
      if (Math.abs(tx - rx) > 0.001 || Math.abs(ty - ry) > 0.001) raf = requestAnimationFrame(tick); else { raf = 0; last = 0; if (!tx && !ty) fan.style.transform = ""; } }
    function lean(x, y) { tx = x; ty = y; if (!raf) raf = requestAnimationFrame(tick); }
    if (touch) { if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { if (es[0].isIntersecting) play(); else stop(); }, { threshold: 0.5 }).observe(card); }
    else {
      card.addEventListener("pointerenter", play);
      card.addEventListener("pointerleave", function () { stop(); lean(0, 0); });
      card.addEventListener("pointermove", function (e) { var r = fan.getBoundingClientRect(); lean(clamp((e.clientX - r.left) / r.width * 2 - 1), clamp((e.clientY - r.top) / r.height * 2 - 1)); });
    }
    card.addEventListener("focusin", play);
    card.addEventListener("focusout", function (e) { if (!card.contains(e.relatedTarget)) stop(); });
    doc.addEventListener("visibilitychange", function () { if (doc.hidden) stop(); });
  });
  // "View toolkit": the underline draws off right and back in from the left in white; the arrow leaves top right and a fresh one comes in bottom left
  var G = window.gsap; if (!G) return;
  [].forEach.call(doc.querySelectorAll(".lib-sale-card .lib-sale__more"), function (a) {
    var card = a.closest(".lib-sale-card"), line = a.querySelector(".lib-sale__line"), ico = a.querySelector(".lib-sale__arrow svg"), tw = null, REST = "rgba(255, 255, 255, 0.45)";
    if (!card || !line || !ico) return;
    G.set(line, { backgroundColor: REST, scaleX: 1, transformOrigin: "right center" });
    function on() { if (tw) tw.kill();
      tw = G.timeline().to(line, { scaleX: 0, duration: 0.22, ease: "power2.in" }, 0).to(ico, { x: 14, y: -14, duration: 0.22, ease: "power2.in" }, 0)
        .set(line, { transformOrigin: "left center", backgroundColor: "#fff" }).set(ico, { x: -14, y: 14 })
        .to(line, { scaleX: 1, duration: 0.38, ease: "power3.out" }).to(ico, { x: 0, y: 0, duration: 0.38, ease: "power3.out" }, "<"); }
    function off() { if (tw) tw.kill(); tw = null;
      G.to(line, { scaleX: 1, backgroundColor: REST, duration: 0.3, ease: "power2.out", onComplete: function () { G.set(line, { transformOrigin: "right center" }); } });
      G.to(ico, { x: 0, y: 0, duration: 0.3, ease: "power2.out" }); }
    card.addEventListener("pointerenter", on); card.addEventListener("pointerleave", off);
    card.addEventListener("focusin", on); card.addEventListener("focusout", function (e) { if (!card.contains(e.relatedTarget)) off(); });
  });
})();

/* /library sales calendar (2026-12-04, port of :5250 js/library.js): the strip opens the Designer-built modal (Webflow Modal, [data-cal]); its rows come from the
   CMS collection "Sales". This fills the Designer-built month grid and adds row states, "Add to" links, .ics files (made in the page; nothing is sent anywhere), copy link, email,
   toast, close motion, backdrop close and #calendar. */
(function () {
  var doc = document, dlg = doc.querySelector("[data-cal]"); if (!dlg) return;
  var MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"], FULL = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  var DOW = ["Su","Mo","Tu","We","Th","Fr","Sa"], still = matchMedia("(prefers-reduced-motion: reduce)"), narrow = matchMedia("(max-width: 767px)");
  function d(s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ""); if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
    var x = new Date(s || ""); return isNaN(x) ? null : new Date(x.getFullYear(), x.getMonth(), x.getDate()); }
  function plus(x, n) { return new Date(x.getFullYear(), x.getMonth(), x.getDate() + n); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function txt(el) { return el && !el.classList.contains("w-dyn-bind-empty") ? (el.textContent || "").replace(/\s+/g, " ").trim() : ""; }
  var n0 = new Date(), T = new Date(n0.getFullYear(), n0.getMonth(), n0.getDate());
  function status(s) { if (T > s.b) return { k: "ended" }; if (T >= s.a) { var l = Math.round((s.b - T) / 864e5); return { k: "now", text: l === 0 ? "Last day" : l + (l === 1 ? " day left" : " days left") }; }
    return { k: "next", text: "Starts " + MON[s.a.getMonth()] + " " + s.a.getDate() }; }
  // the sales, read from the CMS rows; an ended sale leaves the list
  var sales = [];
  [].forEach.call(dlg.querySelectorAll("[data-cal-row]"), function (row) {
    var s = { el: row, id: row.getAttribute("data-sale"), a: d(row.getAttribute("data-start")), b: d(row.getAttribute("data-end")),
      name: txt(row.querySelector(".lib-mrow__name")), range: txt(row.querySelector(".lib-mrow__dates")), offer: txt(row.querySelector(".lib-mrow__offer")) };
    if (!s.a || !s.b) return; s.st = status(s);
    if (s.st.k === "ended") { row.style.display = "none"; return; }
    var pill = row.querySelector("[data-cal-pill]"), when = row.querySelector("[data-cal-when]");
    if (pill) { pill.textContent = s.st.k === "now" ? "Running now" : "Next"; pill.classList.toggle("is-now", s.st.k === "now"); }
    if (when) when.textContent = s.st.text;
    sales.push(s);
  });
  [].forEach.call(dlg.querySelectorAll("[data-cal-legend]"), function (li) { var k = li.getAttribute("data-cal-legend"); if (!sales.some(function (s) { return s.st.k === k; })) li.style.display = "none"; });
  // ---- .ics: every sale an all-day event with a stable UID; a week-before reminder for sales that haven't started
  function ymd(x) { return x.getFullYear() + ("0" + (x.getMonth() + 1)).slice(-2) + ("0" + x.getDate()).slice(-2); }
  function iso(x) { return x.getFullYear() + "-" + ("0" + (x.getMonth() + 1)).slice(-2) + "-" + ("0" + x.getDate()).slice(-2); }
  function icsEsc(s) { return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n"); }
  function fold(line) { var enc = new TextEncoder(), out = "", n = 0;
    for (var i = 0; i < line.length; i++) { var ch = line[i], c = line.charCodeAt(i); if (c >= 0xd800 && c < 0xdc00 && i + 1 < line.length) ch += line[++i];
      var b = enc.encode(ch).length; if (n + b > 75) { out += "\r\n "; n = 1; } out += ch; n += b; } return out; }
  function icsText(list) {
    var stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""), L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//MLILY U//Sales calendar//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:MLILY sales"];
    list.forEach(function (s) {
      L.push("BEGIN:VEVENT", "UID:" + s.id + "-" + iso(s.a) + "@mlilyu.com", "DTSTAMP:" + stamp, "DTSTART;VALUE=DATE:" + ymd(s.a), "DTEND;VALUE=DATE:" + ymd(plus(s.b, 1)),
        "SUMMARY:" + icsEsc("MLILY " + s.name), "DESCRIPTION:" + icsEsc(s.offer), "TRANSP:TRANSPARENT");
      if (s.st.k === "next") L.push("BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + icsEsc(s.name + " starts in a week"), "TRIGGER;RELATED=START:-P6DT15H", "END:VALARM");
      L.push("END:VEVENT");
    });
    L.push("END:VCALENDAR"); return L.map(fold).join("\r\n") + "\r\n";
  }
  function save(name, text) { var url = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" })), a = doc.createElement("a");
    a.href = url; a.download = name; doc.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 4000); }
  // ---- toast: the Designer-built [data-cal-toast] (popover="manual") inside the modal, bottom centre on off-black. Steps for Google/Outlook stay until closed; the rest go after 5 s.
  var toastEl = dlg.querySelector("[data-cal-toast]"), toastT = 0;
  function hideToast() { clearTimeout(toastT); if (toastEl && toastEl.matches(":popover-open")) toastEl.hidePopover(); }
  if (toastEl) { var tx = toastEl.querySelector(".lib-toast__x"); if (tx) tx.addEventListener("click", hideToast);
    toastEl.addEventListener("mouseenter", function () { clearTimeout(toastT); });
    toastEl.addEventListener("mouseleave", function () { if (!toastEl._sticky) toastT = setTimeout(hideToast, 3000); }); }
  function toast(msg, sticky) {
    if (!toastEl || !toastEl.showPopover) return;
    clearTimeout(toastT); toastEl._sticky = !!sticky; var m = toastEl.querySelector(".lib-toast__msg"); m.textContent = "";
    if (toastEl.matches(":popover-open")) toastEl.hidePopover();
    var host = dlg.open ? dlg : doc.body; if (toastEl.parentNode !== host) host.appendChild(toastEl);
    toastEl.showPopover(); setTimeout(function () { m.textContent = msg; }, 30);
    if (!sticky) toastT = setTimeout(hideToast, 5000);
  }
  // ---- each row's "Add to": Google / Outlook work / Outlook personal open that calendar's own event page in a new tab; Apple saves the .ics
  function qs(o) { return Object.keys(o).map(function (k) { return k + "=" + encodeURIComponent(o[k]); }).join("&"); }
  sales.forEach(function (s) {
    var a = s.a, b = plus(s.b, 1), title = "MLILY " + s.name;
    var ms = function (host) { return "https://" + host + "/calendar/deeplink/compose?path=/calendar/action/compose&rru=addevent&" + qs({ subject: title, startdt: iso(a), enddt: iso(b), allday: "true", body: esc(s.offer) }); };
    var L = { google: "https://calendar.google.com/calendar/render?action=TEMPLATE&" + qs({ text: title }) + "&dates=" + ymd(a) + "/" + ymd(b) + "&" + qs({ details: s.offer }),
      outlook: ms("outlook.office.com"), live: ms("outlook.live.com") };
    [].forEach.call(s.el.querySelectorAll("[data-cal-to]"), function (l) { l.href = L[l.getAttribute("data-cal-to")]; l.target = "_blank"; l.rel = "noopener"; });
    var g = s.el.querySelector("[data-cal-addto]"); if (g) g.setAttribute("aria-label", "Add the " + s.name + " to a calendar");
  });
  // ---- links that act as buttons (Webflow renders them as <a>)
  [].forEach.call(dlg.querySelectorAll("[data-ics-to],[data-cal-ics],[data-cal-copy],[data-cal-nav]"), function (b) { if (b.tagName === "A") { b.setAttribute("role", "button"); b.removeAttribute("target"); } });
  // ---- month grid: the Designer holds two .lib-mo blocks of 42 .lib-mo__d cells (the second hides on phones); this fills them: day numbers, the day-state
  // combos (is-past, in-now / in-next, is-start / is-end, r-l / r-r, is-today, is-sale) and is-out on the cells after the last day
  var off = 0;
  function span() { return narrow.matches ? 1 : 2; }
  function lastMonth() { var e = sales.map(function (s) { return s.b; }).sort(function (x, y) { return y - x; })[0]; return e ? (e.getFullYear() - T.getFullYear()) * 12 + e.getMonth() - T.getMonth() : 0; }
  function maxOff() { return Math.max(0, lastMonth() - span() + 1); }
  function saleOn(x) { return sales.filter(function (s) { return x >= s.a && x <= s.b; })[0]; }
  function fill(mo, y, m) {
    var lead = new Date(y, m, 1).getDay(), n = new Date(y, m + 1, 0).getDate(), nm = mo.querySelector(".lib-mo__name");
    if (nm) nm.textContent = FULL[m] + " " + y;
    [].forEach.call(mo.querySelectorAll(".lib-mo__d"), function (el, k) {
      var i = k - lead + 1, c = "lib-mo__d"; el.removeAttribute("data-day-sale"); el.removeAttribute("title");
      if (i < 1 || i > n) { el.className = c + (i > n ? " is-out" : ""); el.textContent = ""; return; }
      var x = new Date(y, m, i), s = saleOn(x), wd = x.getDay();
      if (s) c += " in-" + s.st.k + (+x === +s.a ? " is-start" : "") + (+x === +s.b ? " is-end" : "") + (i === 1 || wd === 0 || +x === +s.a ? " r-l" : "") + (i === n || wd === 6 || +x === +s.b ? " r-r" : "") + " is-sale";
      if (x < T) c += " is-past";
      if (+x === +T) c += " is-today";
      el.className = c; el.textContent = i;
      if (s) { el.setAttribute("data-day-sale", s.id); el.setAttribute("title", s.name); }
    });
  }
  function label() { var a = new Date(T.getFullYear(), T.getMonth() + off, 1), b = new Date(T.getFullYear(), T.getMonth() + off + span() - 1, 1);
    return span() === 1 ? FULL[a.getMonth()] + " " + a.getFullYear() : FULL[a.getMonth()] + (a.getFullYear() !== b.getFullYear() ? " " + a.getFullYear() : "") + " and " + FULL[b.getMonth()] + " " + b.getFullYear(); }
  var box = dlg.querySelector("[data-cal-months]"), lab = dlg.querySelector("[data-cal-label]"), prev = dlg.querySelector('[data-cal-nav="-1"]'), next = dlg.querySelector('[data-cal-nav="1"]');
  function shift(k) {
    off = Math.max(0, Math.min(maxOff(), off + k)); if (!box) return; var mos = box.querySelectorAll(".lib-mo");
    for (var i = 0; i < Math.min(span(), mos.length); i++) { var f = new Date(T.getFullYear(), T.getMonth() + off + i, 1); fill(mos[i], f.getFullYear(), f.getMonth()); }
    if (lab) lab.textContent = label();
    if (prev) prev.setAttribute("aria-disabled", String(off <= 0)); if (next) next.setAttribute("aria-disabled", String(off >= maxOff()));
  }
  shift(0);
  (narrow.addEventListener ? narrow.addEventListener.bind(narrow, "change") : narrow.addListener.bind(narrow))(function () { shift(0); });
  // ---- copy link + email
  function link() { return location.origin + location.pathname + "#calendar"; }
  var mail = dlg.querySelector("[data-cal-mail]");
  if (mail) mail.href = "mailto:?subject=" + encodeURIComponent("MLILY sales calendar") + "&body=" + encodeURIComponent(sales.map(function (s) { return s.name + ": " + s.range; }).join("\n") + "\n\nThe calendar on MLILY U: " + link());
  function copy() { var url = link(), done = function (ok) { toast(ok ? "Link copied." : "Couldn\u2019t copy. The link: " + url, !ok); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(false); }); else done(false); }
  function openSale(id) { var s = sales.filter(function (x) { return x.id === id; })[0]; if (!s) return; var det = s.el.querySelector("details"); if (det) det.open = true;
    (s.el.querySelector("summary") || s.el).focus({ preventScroll: true }); s.el.scrollIntoView({ behavior: still.matches ? "auto" : "smooth", block: "center" }); }
  // ---- open: back to this month, rows closed, focus on the title. Close: a short fade, then the native close.
  function onOpen() { if (dlg.classList.contains("is-closing")) return; off = 0; shift(0); [].forEach.call(dlg.querySelectorAll("details"), function (x) { x.open = false; });
    var sc = dlg.querySelector("[data-cal-scroll]"); if (sc) sc.scrollTop = 0; var t = dlg.querySelector("#lib-modal-t"); if (t) t.focus({ preventScroll: true }); }
  new MutationObserver(function () { if (dlg.open) onOpen(); }).observe(dlg, { attributes: true, attributeFilter: ["open"] });
  function close() {
    if (!dlg.open || dlg.classList.contains("is-closing")) return; var done = false;
    function shut() { if (done) return; done = true; hideToast(); dlg.classList.remove("is-closing"); if (dlg.open) dlg.close(); if (location.hash === "#calendar") history.replaceState(null, "", location.pathname + location.search); }
    if (still.matches) return shut(); dlg.classList.add("is-closing");
    dlg.addEventListener("animationend", function h(e) { if (e.target === dlg) { dlg.removeEventListener("animationend", h); shut(); } }); setTimeout(shut, 260);
  }
  function show() { if (!dlg.open) try { dlg.showModal(); } catch (e) {} }
  dlg.addEventListener("cancel", function (e) { e.preventDefault(); close(); });
  var downOut = false;
  dlg.addEventListener("mousedown", function (e) { downOut = e.target === dlg; });
  dlg.addEventListener("click", function (e) {
    var t = e.target, b, list, n;
    if (t === dlg) { var r = dlg.getBoundingClientRect(); if (downOut && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) close(); return; }
    if (t.closest("[data-cal-close]")) { e.preventDefault(); close(); }
    else if ((b = t.closest("[data-cal-nav]"))) { e.preventDefault(); if (b.getAttribute("aria-disabled") !== "true") shift(+b.getAttribute("data-cal-nav")); }
    else if (t.closest("[data-cal-copy]")) { e.preventDefault(); copy(); }
    else if ((b = t.closest("[data-day-sale]"))) openSale(b.getAttribute("data-day-sale"));
    else if ((b = t.closest("[data-cal-ics]"))) { e.preventDefault(); var row = b.closest("[data-cal-row]"), s = sales.filter(function (x) { return x.el === row; })[0];
      if (s) { save("mlily-" + s.id + ".ics", icsText([s])); toast("Saved mlily-" + s.id + ".ics. Open it to add the " + s.name + " to your calendar."); } }
    else if ((b = t.closest("[data-ics-to]"))) {
      e.preventDefault(); var to = b.getAttribute("data-ics-to"); list = sales; n = list.length + (list.length === 1 ? " sale" : " sales");
      save("mlily-sales.ics", icsText(list));
      if (to === "google") { window.open("https://calendar.google.com/calendar/r/settings/export", "_blank", "noopener"); toast("Saved mlily-sales.ics. In the Google Calendar tab that just opened, choose the file under Import, then press Import to add " + n + ".", true); }
      else if (to === "outlook") { window.open("https://outlook.office.com/calendar/", "_blank", "noopener"); toast("Saved mlily-sales.ics. In the Outlook tab that just opened: Add calendar \u203a Upload from file, choose the file, then Import to add " + n + ".", true); }
      else toast("Saved mlily-sales.ics. Open it to add " + n + " to Apple Calendar.");
    }
  });
  // Space on a link that acts as a button
  dlg.addEventListener("keydown", function (e) { if (e.key !== " ") return; var b = e.target.closest && e.target.closest('a[role="button"]'); if (b) { e.preventDefault(); b.click(); } });
  // the strip's button opens it (Webflow's modal link); a link to #calendar opens it too
  [].forEach.call(doc.querySelectorAll("[data-cal-open]"), function (b) { if (b.tagName === "A" && !b.hasAttribute("command")) b.addEventListener("click", function (e) { e.preventDefault(); show(); }); });
  if (location.hash === "#calendar") show();
  addEventListener("hashchange", function () { if (location.hash === "#calendar") show(); });
})();

/* Home round (2026-12-15, port of the :5250 Twin): the retailer sale's countdown and its line in the hero updates, jump links to the card, the dates on the
   timeline bars, and the toolkit cards' one-line dates ("Next · Jan 18 – Feb 21, 2027"). */
(function () {
  var doc = document, MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"], still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function d(s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ""); if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
    var x = new Date(s || ""); return isNaN(x) ? null : new Date(x.getFullYear(), x.getMonth(), x.getDate()); }
  var n = new Date(), t = new Date(n.getFullYear(), n.getMonth(), n.getDate());
  // the retailer sale: days left in the hero line; card and line leave once it has ended
  var rc = doc.getElementById("card-retailer"), rw = doc.querySelector("[data-lib-retail-when]"), rg = rw && rw.closest("a");
  if (!rc && rg) rg.style.display = "none"; // no retailer sale in the CMS: no hero line either
  if (rc) { var a = d(rc.getAttribute("data-lib-start")), b = d(rc.getAttribute("data-lib-end"));
    if (a && b) { if (t > b) { rc.style.display = "none"; if (rg) rg.style.display = "none"; }
      else if (rw) { var left = Math.round((b - t) / 864e5); rw.textContent = t < a ? "starts " + MON[a.getMonth()] + " " + a.getDate() : left === 0 ? "Last day" : left + (left === 1 ? " day left" : " days left"); } } }
  /* news updates (2026-12-18, Ramir: "let's hook our recent updates to the cms"; collection Updates, newest Date first): the newest one that hasn't passed its
     "Show until" day shows, the rest stay hidden. Links within the site open in the same tab; an update without a link is plain text. */
  var news = false; [].forEach.call(doc.querySelectorAll("[data-lib-update]"), function (u) {
    var until = d(u.getAttribute("data-lib-until")), href = u.getAttribute("href") || "";
    if (news || (until && t > until)) { u.style.display = "none"; return; } news = true;
    if (!href || href === "#") { u.removeAttribute("href"); u.removeAttribute("target"); } else if (u.host === location.host) u.removeAttribute("target"); });
  // the divider goes between updates, so the first one shown has none
  var row = doc.querySelector(".lib-hero__chips"), first = row && [].filter.call(row.querySelectorAll("a"), function (x) { return x.style.display !== "none"; })[0];
  if (first) { row.classList.add("is-set"); first.classList.add("is-first"); }
  // the countdown: days, hours and minutes to the end of the sale, once a minute
  [].forEach.call(doc.querySelectorAll("[data-countdown]"), function (el) {
    var raw = el.getAttribute("data-countdown") || "", end = /^\d+$/.test(raw) ? +raw : (function () { var x = d(raw); return x ? +new Date(x.getFullYear(), x.getMonth(), x.getDate() + 1) : 0; })(), pad = function (v) { return ("0" + v).slice(-2); };
    function set(k, v) { var x = el.querySelector('[data-t="' + k + '"]'); if (x) x.textContent = v; }
    function tick() { var ms = Math.max(0, end - Date.now()); set("d", Math.floor(ms / 864e5)); set("h", pad(Math.floor(ms % 864e5 / 36e5))); set("m", pad(Math.floor(ms % 36e5 / 6e4))); }
    tick(); setInterval(tick, 60000);
  });
  // update links that jump to a card on this page
  [].forEach.call(doc.querySelectorAll("[data-lib-jump]"), function (l) { l.addEventListener("click", function (e) {
    var c = doc.getElementById(l.getAttribute("data-lib-jump")); if (!c) return; e.preventDefault();
    c.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" }); var f = c.querySelector("a"); if (f) f.focus({ preventScroll: true }); }); });
  // each timeline bar shows its dates after the name
  [].forEach.call(doc.querySelectorAll(".lib-tl__bar"), function (bar) { if (bar.querySelector(".lib-tl__dates")) return;
    var a = d(bar.getAttribute("data-lib-start")), b = d(bar.getAttribute("data-lib-end")); if (!a || !b) return;
    var s = doc.createElement("span"); s.className = "lib-tl__dates"; s.textContent = MON[a.getMonth()] + " " + a.getDate() + " – " + MON[b.getMonth()] + " " + b.getDate(); bar.appendChild(s); });
  // the toolkit cards' dates read "Jan 18 – Feb 21, 2027"
  [].forEach.call(doc.querySelectorAll(".lib-tk .lib-tag > div"), function (x) { x.textContent = x.textContent.replace(/(\d) to (?=[A-Z])/, "$1 – ");   /* only between two dates: "Dates to be announced" stays as it is */ });
})();
/* Explore MLILY U (2026-12-16, port of :5250 js/library.js wireWayVideos + wireWayTrace; Ramir: "push the features cards and videos to staging" / "as well as the text trace"):
   1. The Products and Training feature cards play their films (.lib-wayz__film) only while on screen, muted and looping (publishing drops those attributes from the markup);
      reduced motion keeps the poster.
   2. A light trace on "Explore MLILY U": as the section scrolls in (GSAP ScrollTrigger, scrubbed), a band of light crosses the title left to right and leaves it at full
      ink, then the lede's words brighten one by one. Reduced motion, no ScrollTrigger or ?wztracebefore = the plain heading. Styles in home.css (.is-trace). */
(function () {
  var doc = document, still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  [].forEach.call(doc.querySelectorAll(".lib-wayz__film"), function (v) {
    v.muted = true; v.loop = true; v.setAttribute("playsinline", "");
    if (still) { v.removeAttribute("autoplay"); v.pause(); return; }
    if (!("IntersectionObserver" in window)) return;
    new IntersectionObserver(function (es) { if (es[0].isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }, { threshold: 0.25 }).observe(v);
  });
  var head = doc.querySelector(".lib-wayz__head");
  if (!head || still || !window.gsap || !window.ScrollTrigger || /[?&#]wztracebefore\b/.test(location.href)) return;
  gsap.registerPlugin(ScrollTrigger);
  var t = head.querySelector(".lib-wayz__title"), l = head.querySelector(".lib-wayz__lede");
  if (!t) return;
  // the title ink comes from the theme colour in home.css (12-17): setting it here froze the load-time colour, so after a theme switch the title went near-white on white
  if (l) l.innerHTML = l.textContent.split(" ").map(function (w) { var s = doc.createElement("span"); s.className = "lib-wayz__w"; s.textContent = w; return s.outerHTML; }).join(" ");
  head.classList.add("is-trace");
  var tl = gsap.timeline({ scrollTrigger: { trigger: head, start: "top 92%", end: "top 38%", scrub: 0.8 } });
  tl.fromTo(t, { backgroundPosition: "100% 0" }, { backgroundPosition: "0% 0", ease: "none", duration: 1 }, 0);
  if (l) tl.fromTo(l.querySelectorAll(".lib-wayz__w"), { opacity: 0.22 }, { opacity: 1, ease: "none", duration: 0.28, stagger: 0.045 }, 0.3);
  window.addEventListener("load", function () { ScrollTrigger.refresh(); }, { once: true });
  setTimeout(function () { ScrollTrigger.refresh(); }, 800);
})();

/* Explore cards scale up (2026-12-18, port of :5250 js/library.js wireWayReveal; Ramir: "add a gsap animation reveal for the learn sell market area. maybe a scale up
   type of thing" / "send to staging"). Each card grows into place once as it scrolls in (GSAP ScrollTrigger): the film cards from 86% while their picture and film settle
   from 125%, the row cards from 92%; the Learn / Sell / Market headings fade in and rise 14 px, 0.4 s after their turn. The start line is measured from the layout
   position (offsetTop), which the scale does not change. GSAP removes its inline styles at the end, so hover works as before. A focused card shows at once.
   Reduced motion, no GSAP or ?wzrevbefore = the cards are simply there. */
(function () {
  var list = document.querySelector(".lib-wayz__list");
  if (!list || !window.gsap || !window.ScrollTrigger || /[?&#]wzrevbefore\b/.test(location.href)) return;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  gsap.registerPlugin(ScrollTrigger);
  var MOVED = "transform,translate,rotate,scale", next = 0;   // next: parts that arrive together start 0.1 s apart, top to bottom
  function top(el) { var y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; }
  [].slice.call(list.children).forEach(function (el) {
    var head = el.classList.contains("lib-wayz__grp-h"), feat = el.classList.contains("is-feature"), tl = gsap.timeline({ paused: true });
    if (head) tl.fromTo(el, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", clearProps: "opacity," + MOVED }, 0.4);
    else {
      tl.fromTo(el, { scale: feat ? 0.86 : 0.92, y: feat ? 56 : 28 }, { scale: 1, y: 0, duration: feat ? 1.4 : 0.95, ease: "power2.out", clearProps: MOVED }, 0);
      tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.28, ease: "none", clearProps: "opacity" }, 0);
      // the picture and film themselves: their frame (.lib-wayz__img) carries the hover zoom's CSS transition
      if (feat) tl.fromTo(el.querySelectorAll(".lib-wayz__pic, .lib-wayz__film"), { scale: 1.25 }, { scale: 1, duration: 1.6, ease: "power2.out", clearProps: MOVED }, 0);
    }
    // px from the window's foot for headings and rows: the last row must pass the line even when the page cannot scroll any further
    var st = ScrollTrigger.create({ trigger: el, start: function () { return Math.max(0, top(el) - (feat ? innerHeight * 0.86 : innerHeight - 48)); }, end: "+=1", once: true, onEnter: function () {
      var now = gsap.ticker.time, wait = Math.max(0, next - now); next = now + wait + 0.1; tl.delay(wait).restart(true); } });
    el.addEventListener("focusin", function () { st.kill(); tl.pause().progress(1); });
  });
  setTimeout(function () { ScrollTrigger.refresh(); }, 800);
})();

/* Ecommerce Guide banner scale-up reveal (2026-12-24, port of :5250 js/library.js wireGuideReveal @f4d2c97; Ramir: "the ecommerce guide banner can use a reveal
   animation" / "push to staging"). Once, as the banner scrolls in (top at 86%): the banner grows from 92% and rises 56 px, its film settles from 125%, then the title,
   line and button fade in and rise 14 px, 0.4 s in. GSAP clears its inline styles at the end, so hover works as before. A focused link shows it at once.
   Reduced motion, no GSAP or ?guiderevbefore = the banner is simply there. */
(function () {
  var box = document.querySelector(".lib-guide");
  if (!box || !window.gsap || !window.ScrollTrigger || /[?&#]guiderevbefore\b/.test(location.href)) return;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  gsap.registerPlugin(ScrollTrigger);
  var MOVED = "transform,translate,rotate,scale", film = box.querySelector(".lib-guide__film");
  var words = [].slice.call(box.querySelectorAll(".lib-guide__title, .lib-guide__text, .lib-guide__btn"));
  var tl = gsap.timeline({ paused: true });
  tl.fromTo(box, { scale: 0.92, y: 56 }, { scale: 1, y: 0, duration: 1.4, ease: "power2.out", clearProps: MOVED }, 0);
  tl.fromTo(box, { opacity: 0 }, { opacity: 1, duration: 0.28, ease: "none", clearProps: "opacity" }, 0);
  if (film) tl.fromTo(film, { scale: 1.25 }, { scale: 1, duration: 1.6, ease: "power2.out", clearProps: MOVED }, 0);
  if (words.length) tl.fromTo(words, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", stagger: 0.08, clearProps: "opacity," + MOVED }, 0.4);
  tl.progress(0);
  var st = ScrollTrigger.create({ trigger: box, start: "top 86%", once: true, onEnter: function () { tl.restart(true); } });
  box.addEventListener("focusin", function () { st.kill(); tl.pause().progress(1); });
  setTimeout(function () { ScrollTrigger.refresh(); }, 800);
})();

/* Only the entry is typed (2026-12-20, port of :5250 @875d349; Ramir: 'Let's have the search look like Try "l"'): Try “ ” stays put (lib-typer__pre /
   __post) and only the words between the quotes are typed; between examples only the words fade (is-gone). The hint still fades out whole. */
/* Hero search: typed example searches (port of :5250 wireTyper, 2026-12-17). The hint shows first, untyped; then each example is typed, held,
   and faded out (text and caret together) before the next. Real searches, checked against Algolia "records" 12-17 (the training one
   finds its page once the index is updated). Pauses for keyboard focus and off screen; plain hint for reduced motion. */
(function () {
  var ph = document.querySelector("[data-hero-search] .lib-hero__placeholder");
  if (!ph || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
  var LINES = [ph.textContent, "Midnight ICE king", "mattress protector", "WellFlex training video", "MS600", "ChiroPro queen", "adjustable base"];
  ph.textContent = "";
  ph.classList.add("lib-typer");
  var out = document.createElement("span"), caret = document.createElement("span"), pre = document.createElement("span"), post = document.createElement("span");
  out.className = "lib-typer__text"; caret.className = "lib-typer__caret"; caret.setAttribute("aria-hidden", "true");
  pre.className = "lib-typer__pre"; pre.textContent = "Try \u201c"; post.className = "lib-typer__post"; post.textContent = "\u201d";
  out.textContent = LINES[0]; ph.appendChild(pre); ph.appendChild(out); ph.appendChild(caret); ph.appendChild(post);
  function setTry(i) { ph.classList.toggle("has-try", i > 0); }
  var box = ph.closest("[data-hero-search]"), line = 0, n = LINES[0].length, mode = "hold", seen = true, paused = false, t = null;
  function tick() {
    t = null;
    if (paused || !seen) {
      if (mode !== "hold" || !out.textContent) { ph.classList.remove("is-out", "is-typing", "is-clearing"); out.classList.remove("is-gone"); setTry(line); out.textContent = LINES[line]; n = LINES[line].length; mode = "hold"; }
      t = setTimeout(tick, 400); return;
    }
    var text = LINES[line];
    if (mode === "type") {
      n++; out.textContent = text.slice(0, n); ph.classList.add("is-typing");
      if (n >= text.length) { mode = "hold"; ph.classList.remove("is-typing"); t = setTimeout(tick, 2250); return; }   // 2.25 s (port of :5250 12-20): the fade starts with the caret on, not mid-blink
      t = setTimeout(tick, 38 + Math.random() * 40); return;
    }
    // smoother hand-over (2026-12-20, port of :5250 @87df71c; Ramir: "the opacity leaves an awkward gap and the type line is a bit out of sync."): entry, caret and
    // closing quote fade out together (is-clearing), then caret + quote come back beside Try “, solid, and the next entry types. The hint still fades out whole.
    if (mode === "hold") { mode = "clear"; if (line > 0) ph.classList.add("is-clearing"); else ph.classList.add("is-out"); t = setTimeout(tick, 320); return; }
    if (mode === "clear") {
      out.textContent = ""; out.classList.remove("is-gone");
      line = line + 1 < LINES.length ? line + 1 : 1; setTry(line);
      ph.classList.add("is-typing"); ph.classList.remove("is-out", "is-clearing");
      n = 0; mode = "type"; t = setTimeout(tick, 280); return;   // the plain hint is never typed
    }
  }
  if (box) {
    box.addEventListener("focusin", function () { if (box.matches(":focus-visible")) { paused = true; if (t) clearTimeout(t); t = setTimeout(tick, 0); } });
    box.addEventListener("focusout", function () { paused = false; });
  }
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }).observe(ph);
  t = setTimeout(tick, 2200);
})();

/* The factory film behind the Home search card (2026-12-18, port of :5250 wireHeroFilm; Ramir: "Yes, add to staging."): it plays clear for 4.5 s, then blurs (.is-blur,
   styles in home.css), and pauses off screen. Reduced motion, or a browser that refuses to play: the still, already blurred. Publishing drops muted and loop from the
   markup, so they are set here. ?hfilmat=sharp|blur holds it for stills. */
(function () {
  var box = document.querySelector(".lib-hfilm"), v = box && box.querySelector("video"); if (!v) return;
  var at = (/[?&#]hfilmat=(sharp|blur)/.exec(location.href) || [])[1], timer = null;
  function blur() { box.classList.add("is-blur"); }
  function play() { var p = v.play(); if (p && p.catch) p.catch(function (e) { if (!e || e.name !== "AbortError") blur(); }); }
  v.muted = true; v.loop = true; v.setAttribute("playsinline", "");
  if (at) { box.classList.add("no-tr"); if (at === "blur") blur(); return; }
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { blur(); return; }
  v.addEventListener("playing", function () { if (!timer) timer = setTimeout(blur, 4500); });
  if (!("IntersectionObserver" in window)) { play(); return; }
  new IntersectionObserver(function (es) { if (es[es.length - 1].isIntersecting) play(); else v.pause(); }).observe(box);
})();
