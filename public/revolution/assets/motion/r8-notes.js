/* R8 notes: About repository screens, note proof extras, checklists and article stack.
   Everything here reacts to a click, a key or the first time a block enters the view. Nothing moves with scroll.
   Under prefers-reduced-motion the end state is set directly. */
(function () {
  "use strict";
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- About: operator-cmo, "delete the plan file" ---- */
  var cmo = document.querySelector('[data-rp="cmo"]');
  if (cmo) {
    var tg = cmo.querySelector("[data-cmo-tg]"), lab = cmo.querySelector("[data-cmo-tgl]"), st = cmo.querySelector("[data-cmo-st]");
    tg.addEventListener("click", function () {
      var off = tg.getAttribute("aria-pressed") !== "true";
      tg.setAttribute("aria-pressed", off ? "true" : "false");
      if (off) { cmo.setAttribute("data-off", ""); } else { cmo.removeAttribute("data-off"); }
      lab.textContent = off ? "Restore the plan file" : "Delete the plan file";
      st.textContent = off
        ? "marketing/decisions/positioning.md is missing. The Do skills stop and say which command unblocks them."
        : "marketing/decisions/positioning.md found. The Do skills run.";
    });
  }

  /* ---- About: starter pack, pick a file ---- */
  var pack = document.querySelector('[data-rp="pack"]');
  if (pack) {
    var out = pack.querySelector("[data-pack-st]"), files = pack.querySelectorAll(".rp__f");
    files.forEach(function (b) {
      b.addEventListener("click", function () {
        files.forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
        out.textContent = b.getAttribute("data-d");
      });
    });
  }

  /* ---- Notes: the checklist sheet ticks, counts and copies ---- */
  document.querySelectorAll(".lm .doc[data-live]").forEach(function (doc) {
    var rows = Array.prototype.slice.call(doc.querySelectorAll("li"));
    var pr = doc.querySelector(".doc__pr"), txt = doc.querySelector("[data-pr]"), segs = doc.querySelectorAll(".doc__pr b");
    function paint() {
      var n = rows.filter(function (r) { return r.classList.contains("tick"); }).length;
      txt.textContent = n === rows.length ? "All " + n + " checked" : n + " of " + rows.length + " checked";
      pr.classList.toggle("is-done", n === rows.length);
      segs.forEach(function (b, i) { b.classList.toggle("on", i < n); });
    }
    rows.forEach(function (li) {
      li.setAttribute("role", "checkbox");
      li.setAttribute("aria-checked", "false");
      li.tabIndex = 0;
      function flip() {
        var on = !li.classList.contains("tick");
        li.classList.toggle("tick", on);
        li.setAttribute("aria-checked", on ? "true" : "false");
        paint();
      }
      li.addEventListener("click", flip);
      li.addEventListener("keydown", function (e) { if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); } });
    });
    var wrap = doc.closest(".lm"), cp = wrap && wrap.querySelector("[data-copy]");
    if (cp) {
      var lab = cp.querySelector("span"), base = lab.textContent, t;
      cp.addEventListener("click", function () {
        var tEl = doc.querySelector(".doc__t");
        var title = tEl ? Array.prototype.map.call(tEl.childNodes, function (n) { return n.textContent; }).join(" ").replace(/\s+/g, " ").trim() : "";
        var foot = ((doc.querySelector(".doc__ft") || {}).textContent || "").trim();
        var text = title + "\n" + rows.map(function (r, i) { return (i + 1) + ". " + r.textContent.trim(); }).join("\n") + "\n" + foot;
        function done(ok) {
          lab.textContent = ok ? "Copied" : "Copy failed, select the list instead";
          cp.classList.toggle("is-ok", ok);
          clearTimeout(t);
          t = setTimeout(function () { lab.textContent = base; cp.classList.remove("is-ok"); }, 2200);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
        } else { done(false); }
      });
    }
    paint();
  });
})();

/* insights: on a phone the line under the fan follows the card in view (text swap only, nothing moves by itself),
   and a filter that is not on its default value is marked on the bar */
(function () {
  "use strict";
  var wrap = document.getElementById("cards"), inf = document.getElementById("fsin");
  var tpl = [].slice.call(document.querySelectorAll("template[data-fi]"));
  var mq = window.matchMedia("(max-width:767px)"), cur = -1, busy = false;
  function show(i) {
    if (i === cur || !tpl[i]) { return; }
    cur = i;
    inf.innerHTML = tpl[i].innerHTML;
    inf.classList.remove("in"); void inf.offsetWidth; inf.classList.add("in");
  }
  function index() {
    var cards = wrap.querySelectorAll(".card"), max = wrap.scrollWidth - wrap.clientWidth;
    if (cards.length < 2) { return 0; }
    if (max > 8 && wrap.scrollLeft >= max - 4) { return cards.length - 1; }
    var step = cards[1].offsetLeft - cards[0].offsetLeft;
    if (step < 1) { return 0; }
    return Math.max(0, Math.min(cards.length - 1, Math.round(wrap.scrollLeft / step)));
  }
  if (wrap && inf && tpl.length) {
    var first = function () { if (mq.matches) { show(index()); } };
    first(); window.addEventListener("load", first);
    wrap.addEventListener("scroll", function () {
      if (!mq.matches || busy) { return; }
      busy = true;
      requestAnimationFrame(function () { busy = false; show(index()); });
    }, { passive: true });
  }

  var bi = document.querySelector(".lib__bi");
  if (bi) {
    var defs = [[".fseg--cat", "All"], [".fseg--cov", "All"], [".fseg--srt", "Newest"]];
    var mark = function () {
      defs.forEach(function (d) {
        var b = bi.querySelector(d[0]), v = b && b.querySelector("b");
        if (v) { b.classList.toggle("is-set", v.textContent.trim() !== d[1]); }
      });
    };
    [".fseg--cat", ".fseg--cov"].forEach(function (s) {
      var b = bi.querySelector(s);
      if (b) { b.setAttribute("aria-haspopup", "dialog"); }
    });
    mark();
    new MutationObserver(mark).observe(bi, { childList: true, characterData: true, subtree: true });
  }
})();

/* insights: covers keep their generated colour, a category row above the library, and a New strip with the latest three notes */
(function () {
  "use strict";
  var lib = document.getElementById("library"), g = document.getElementById("notesg");
  if (!lib || !g) { return; }

  /* a shared layer sets --bg on every cover with !important; the page's own value is still in the inline style, so put it back the same way */
  [].forEach.call(document.querySelectorAll("span.cv[style*='--bg'], .cv__p[style*='--bg']"), function (el) {
    var v = el.style.getPropertyValue("--bg");
    if (v) { el.style.setProperty("--bg", v.trim(), "important"); }
  });

  /* category row: the same engine as the Category menu, so every button just clicks the hidden tab */
  var tabs = [].slice.call(lib.querySelectorAll(".lib__tabs [data-f]"));
  var bar = lib.querySelector(".lib__bar");
  if (tabs.length && bar && !lib.querySelector(".lcat")) {
    var row = document.createElement("div");
    row.className = "lcat";
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", "Category");
    var btns = tabs.map(function (t) {
      var b = document.createElement("button"), sup = t.querySelector("sup");
      b.type = "button";
      b.appendChild(document.createTextNode(t.childNodes[0].textContent.trim()));
      var n = document.createElement("sup"); n.textContent = sup ? sup.textContent : ""; b.appendChild(n);
      b.addEventListener("click", function () { t.click(); });
      return b;
    });
    btns.forEach(function (b) { row.appendChild(b); });
    bar.parentNode.insertBefore(row, bar.nextSibling);
    var sync = function () {
      tabs.forEach(function (t, i) {
        var sup = t.querySelector("sup");
        btns[i].setAttribute("aria-pressed", t.getAttribute("aria-selected") === "true" ? "true" : "false");
        btns[i].classList.toggle("off", t.classList.contains("off"));
        if (sup) { btns[i].querySelector("sup").textContent = sup.textContent; }
      });
    };
    sync();
    new MutationObserver(sync).observe(tabs[0].parentNode, { attributes: true, childList: true, characterData: true, subtree: true });
  }

  /* New: the three most recent notes, taken from the library cards */
  var cards = [].slice.call(g.querySelectorAll(".lc"));
  cards.sort(function (a, b) { return a.dataset.d < b.dataset.d ? 1 : a.dataset.d > b.dataset.d ? -1 : (+a.dataset.i) - (+b.dataset.i); });
  var fan = document.querySelector("section.fs");
  if (fan && cards.length >= 3 && !document.querySelector(".nw")) {
    var sec = document.createElement("section");
    sec.className = "s nw lt";
    sec.setAttribute("data-theme", "light");
    sec.setAttribute("aria-label", "New");
    var inn = document.createElement("div"); inn.className = "nw__in";
    var h = document.createElement("h2"); h.className = "nw__h"; h.textContent = "New"; inn.appendChild(h);
    cards.slice(0, 3).forEach(function (c) {
      var a = document.createElement("a");
      a.className = "nw__i"; a.href = c.getAttribute("href"); a.target = "_blank"; a.rel = "noopener";
      var cv = c.querySelector(".lc__cv > .cv");
      var wrap = document.createElement("span"); wrap.className = "nw__c";
      if (cv) { wrap.appendChild(cv.cloneNode(true)); }
      var t = document.createElement("span"); t.className = "nw__t";
      var k = document.createElement("span"); k.className = "nw__k"; k.textContent = c.dataset.c || "";
      var n = document.createElement("b"); n.className = "nw__n"; n.textContent = (c.querySelector(".lc__t") || {}).textContent || "";
      var d = document.createElement("span"); d.className = "nw__d";
      var f = c.querySelectorAll(".lc__f span"); d.textContent = [f[1] && f[1].textContent, f[0] && f[0].textContent].filter(Boolean).join(" · ");
      t.appendChild(k); t.appendChild(n); t.appendChild(d);
      a.appendChild(wrap); a.appendChild(t); inn.appendChild(a);
    });
    sec.appendChild(inn);
    fan.parentNode.insertBefore(sec, fan.nextSibling);
  }
})();
