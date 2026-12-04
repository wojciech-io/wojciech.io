/* r8 lens: small working parts, one per block. Each block starts only when its markup is on the page.
   Bars grow once when they come into view; everything else answers a press. Nothing follows the scroll.
   Under prefers-reduced-motion nothing animates and bars are drawn at once. */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var money = function (n) { return "$" + Math.round(n).toLocaleString("en-US"); };

  /* bars that grow once on enter */
  function reveal() {
    var els = $$("[data-r8-in]");
    if (!els.length) { return; }
    root.classList.add("r8-js");
    if (reduce || !("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("is-in"); }); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("is-in"); io.unobserve(x.target); } });
    }, { threshold: 0.3 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* GTM: run cost against a monthly seat. Per-run figures come from the note on Claude Code vs Clay. */
  function cost(box) {
    var inp = $("input", box), out = $("output", box), say = $(".r8c__say", box);
    var ag = $("[data-r8c=agent]", box), cl = $("[data-r8c=seat]", box), agv = $("[data-r8c=agent-v]", box);
    var SCALE = 2400, PER_LO = 2, PER_HI = 4, SEAT_LO = 800, SEAT_HI = 2400;
    var pct = function (v) { return Math.min(100, v / SCALE * 100); };
    function paint() {
      var n = +inp.value, lo = n * PER_LO, hi = n * PER_HI;
      out.textContent = n;
      ag.firstElementChild.style.width = Math.max(0.8, pct(lo)) + "%";
      ag.lastElementChild.style.left = Math.max(0.8, pct(lo)) + "%";
      ag.lastElementChild.style.width = Math.max(0.8, pct(hi) - pct(lo)) + "%";
      agv.textContent = money(lo) + " to " + money(hi);
      say.innerHTML = n + (n === 1 ? " run" : " runs") + " a month: <i>" + money(lo) + " to " + money(hi) + "</i> against " + money(SEAT_LO) + " to " + money(SEAT_HI) + " for the seat.";
    }
    cl.firstElementChild.style.width = pct(SEAT_LO) + "%";
    cl.lastElementChild.style.left = pct(SEAT_LO) + "%";
    cl.lastElementChild.style.width = (pct(SEAT_HI) - pct(SEAT_LO)) + "%";
    inp.addEventListener("input", paint);
    paint();
  }

  /* Marketing: follow one deal back. A hop marked lost cuts the chain from there on. */
  function trace(box) {
    var hops = $$(".r8h li", box), out = $(".r8o", box), cnt = $(".r8o__c", box), v = $(".r8o__v", box);
    var names = ["the click", "the form", "the CRM contact", "the deal", "the revenue"];
    function paint(first) {
      hops.forEach(function (li, i) {
        var lost = first >= 0 && i >= first;
        li.classList.toggle("is-lost", lost);
        li.classList.toggle("is-cut", first >= 0 && i === first && i > 0);
        var b = $(".r8h__b", li), st = $(".r8-vh", li);
        b.setAttribute("aria-pressed", first === i ? "true" : "false");
        st.textContent = lost ? "no source from here" : "carries the source";
      });
      var kept = first < 0 ? 5 : first;
      out.classList.toggle("is-bad", first >= 0);
      cnt.firstChild.nodeValue = kept + " of 5";
      $("small", cnt).textContent = first < 0 ? "hops carry the source" : "hops carry the source, then it is gone";
      v.innerHTML = first < 0
        ? "<b>Keep</b>The source is in the CRM, so the channel stays. Review it monthly."
        : "<b>Fix the tracking</b>The source is lost at " + names[first] + ". Source rules shared by the CRM and analytics close that gap. If the channel still cannot show its pipeline next quarter, it goes.";
    }
    var cur = -1;
    hops.forEach(function (li, i) {
      $(".r8h__b", li).addEventListener("click", function () { cur = cur === i ? -1 : i; paint(cur); });
    });
    paint(-1);
  }

  /* Growth: the same October sign-ups, counted two ways. */
  function count(box) {
    var btns = $$(".r8n__sw button", box), r = $(".r8n__r", box), x = $(".r8n__x", box);
    var shown = 30, started = false;
    function tween(to) {
      if (reduce) { shown = to; r.textContent = to + "%"; return; }
      var from = shown, t0 = performance.now();
      (function step(t) {
        var k = Math.min(1, (t - t0) / 450), e = 1 - Math.pow(1 - k, 3);
        shown = Math.round(from + (to - from) * e); r.textContent = shown + "%";
        if (k < 1) { requestAnimationFrame(step); }
      })(t0);
    }
    function set(naive) {
      box.classList.toggle("is-naive", naive);
      btns.forEach(function (b, i) { b.setAttribute("aria-pressed", (i === 1) === naive ? "true" : "false"); });
      tween(naive ? 18 : 30);
      x.innerHTML = naive
        ? "36 of 200, with the 80 unfinished sign-ups counted as failures.<small>This is the number a dashboard shows when it does not know about the window. It is 12 points too low.</small>"
        : "36 of 120, counting only sign-ups whose 8 weeks are over.<small>The rate for October is final on 26 December. Until then the dashboard shows this rate and the share still observed.</small>";
    }
    btns.forEach(function (b, i) { b.addEventListener("click", function () { set(i === 1); }); });
    set(false);
    /* the number counts up once when the block comes into view */
    if (!reduce && "IntersectionObserver" in window) {
      r.textContent = "0%"; shown = 0;
      var io = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting && !started) { started = true; io.disconnect(); tween(30); }
      }, { threshold: 0.4 });
      io.observe(r);
    } else { r.textContent = "30%"; }
  }

  /* hero lenses on a phone: the key figures of the screen that is showing, at a size a phone can read */
  var FIGURES = {
    "ui-trace": [["11 min 40 s", "from the form to the first reply, 2 h allowed"], ["12%", "of submissions arrived without a UTM"]],
    "ui-lead": [["4 of 5", "checks pass: tone, facts, no promise"], ["2 gaps", "flagged, nothing is sent before approval"]],
    "ui-hub": [["4 of 5", "sources are final for the month"], ["≈ 289 PLN", "cost per SQL, with one feed still late"]],
    "app-adsai-campaigns": [["5.81x", "Brand search: ROAS on 150 PLN a day"], ["38", "fit score of the generic software search, outside ICP"]],
    "ui-scenarios": [["600–660", "SQLs if the budget holds, 272–300 each"], ["680–790", "SQLs with 20% more budget, 273–318 each"]],
    "ui-sources": [["0.91", "voice match on 20 held-out posts"], ["0 found", "phrases the author never uses"]],
    "ui-funnel": [["41%", "lost on mobile at shipping options, 18% on desktop"], ["826 vs 1,603", "orders per 10,000 sessions, mobile vs desktop"]],
    "ui-cohort": [["30%", "mature rate: 36 of 120 users whose 8 weeks are over"], ["18%", "naive rate, with unfinished cohorts as failures"]],
    "ui-mature": [["36 / 120", "is 30%: only users past the 8-week window"], ["26 Dec", "October is final; until then the observed share shows"]]
  };
  function heroFigures(fig) {
    var cap = $("figcaption", fig);
    if (!cap) { return; }
    var ul = doc.createElement("ul");
    ul.className = "r8-read";
    ul.setAttribute("aria-label", "Key figures on this screen");
    fig.insertBefore(ul, cap);
    var last = "";
    function sync() {
      var on = $(".lh__s.is-on", fig);
      var shown = on && (on.tagName === "IMG" ? on : on.querySelector("img"));
      var m = shown && /(?:ui|app)-[a-z]+(?:-(?!v\d)[a-z]+)*/.exec(shown.getAttribute("src") || "");
      var key = m ? m[0] : "";
      if (key === last) { return; }
      last = key;
      var rows = FIGURES[key] || [];
      ul.innerHTML = "";
      rows.forEach(function (r) {
        var li = doc.createElement("li"), b = doc.createElement("b"), s = doc.createElement("span");
        b.textContent = r[0]; s.textContent = r[1]; li.appendChild(b); li.appendChild(s); ul.appendChild(li);
      });
    }
    sync();
    new MutationObserver(sync).observe(fig, { attributes: true, subtree: true, attributeFilter: ["class"] });
  }

  /* 404: say which address was asked for, when the browser really did ask for a missing one */
  function notFound() {
    root.classList.add("r8-404");
    var lead = $(".errh__lead");
    if (!lead) { return; }
    var p = doc.createElement("p");
    p.className = "r8-line r8-req";
    p.hidden = true;
    lead.parentNode.insertBefore(p, lead.nextSibling);
    function show() {
      var path = location.pathname + location.search;
      var own = /\/404(\.html)?$/.test(location.pathname);
      if (own) { p.hidden = true; return; }
      p.hidden = false;
      p.textContent = "You asked for ";
      var c = doc.createElement("code");
      c.textContent = path.length > 90 ? path.slice(0, 87) + "..." : path;
      p.appendChild(c);
      p.appendChild(doc.createTextNode(". Nothing lives there."));
    }
    show();
    addEventListener("popstate", show);
  }

  /* maintenance: two real checks (this browser's connection, a HEAD request to this site) and the time they ran */
  function status(box) {
    var rows = $$("li", box), btn = $(".r8-st__b", box), t = $("time", box);
    var clock = function (d) {
      var p = function (n) { return n < 10 ? "0" + n : "" + n; };
      return p(d.getUTCHours()) + ":" + p(d.getUTCMinutes()) + ":" + p(d.getUTCSeconds()) + " UTC";
    };
    function set(i, state, label) { rows[i].dataset.s = state; $("b", rows[i]).textContent = label; }
    function site() {
      var ctl = "AbortController" in window ? new AbortController() : null;
      var to = setTimeout(function () { if (ctl) { ctl.abort(); } }, 6000), t0 = performance.now();
      var o = { method: "HEAD", cache: "no-store" };
      if (ctl) { o.signal = ctl.signal; }
      return fetch("/", o).then(function (r) {
        clearTimeout(to);
        var ms = Math.round(performance.now() - t0);
        if (r.status < 500) { set(0, "up", "Answering, " + r.status + ", " + ms + " ms"); } else { set(0, "down", "Not ready, " + r.status); }
      }, function () { clearTimeout(to); set(0, "down", "No answer"); });
    }
    function run() {
      btn.disabled = true;
      rows.forEach(function (li) { li.dataset.s = "wait"; $("b", li).textContent = "Checking"; });
      t.textContent = "Checking now";
      set(1, navigator.onLine ? "up" : "down", navigator.onLine ? "Online" : "Offline");
      site().then(function () {
        var d = new Date();
        t.setAttribute("datetime", d.toISOString());
        t.textContent = "Checked " + clock(d);
        btn.disabled = false;
      });
    }
    btn.addEventListener("click", run);
    run();
  }

  /* cookies: what this browser holds, read from the browser itself */
  function storage(box) {
    var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
    var msg = $(".r8s__m", box);
    function paint() {
      var c = get("cookie-consent");
      $("[data-k=consent]", box).innerHTML = c === "accepted" ? "Accepted<small>PostHog and Google Analytics may run.</small>" : c === "declined" ? "Declined<small>No analytics runs.</small>" : "Not chosen yet<small>No analytics runs until you choose.</small>";
      var th = get("wl-mode") || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
      $("[data-k=theme]", box).innerHTML = th.charAt(0).toUpperCase() + th.slice(1) + "<small>" + (get("wl-mode") ? "Saved by the light and dark switch." : "Following your system, nothing saved.") + "</small>";
      var names = (doc.cookie || "").split(";").map(function (s) { return s.split("=")[0].trim(); }).filter(function (n) { return /^(ph_|_ga|_gid|_gat)/.test(n); });
      $("[data-k=cookies]", box).innerHTML = (names.length ? names.length + " set" : "None") + "<small>" + (names.length ? names.join(", ") : "No PostHog or Google Analytics cookie on this device.") + "</small>";
    }
    $(".r8s__b", box).addEventListener("click", function () {
      try { localStorage.removeItem("cookie-consent"); msg.textContent = "Forgotten. The banner asks again on your next page load."; }
      catch (e) { msg.textContent = "This browser does not let the page change its storage."; }
      paint();
    });
    paint();
  }

  function init() {
    reveal();
    $$("[data-r8=cost]").forEach(cost);
    $$("[data-r8=trace]").forEach(trace);
    $$("[data-r8=count]").forEach(count);
    $$("[data-lh]").forEach(heroFigures);
    if ($(".errh.nf")) { notFound(); }
    $$("[data-r8=status]").forEach(status);
    $$("[data-r8=storage]").forEach(storage);
  }
  if (doc.readyState === "loading") { doc.addEventListener("DOMContentLoaded", init); } else { init(); }
})();
