/* chrome.js: the working parts of the shared header, modal menu, language pill, theme switch, book dialog and footer
   for the preview detail pages (work, apps, insights). The top-level pages carry this code inline, on top of gsap and Lenis;
   the detail pages load neither, so this is the same behaviour on the Web Animations API and plain scroll.
   Base path comes from <html data-base="../">. Under prefers-reduced-motion nothing animates. */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var base = root.dataset.base || "";
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };

  /* ---- light / dark. The detail pages rebuild their colours from the saved mode when they load, so a switch stores it and reloads once, at the same scroll position ---- */
  var KEY = "wl-mode";
  var mode = function () { return root.dataset.mode === "light" ? "light" : "dark"; };
  function syncMode() {
    $$("[data-mode-toggle]").forEach(function (b) {
      var l = mode() === "light";
      b.setAttribute("aria-pressed", String(l));
      b.setAttribute("aria-label", l ? "Switch to dark mode" : "Switch to light mode");
    });
    $$("[data-mode-set]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.modeSet === mode())); });
  }
  function goMode(m) {
    try { localStorage.setItem(KEY, m); localStorage.setItem("v4theme", m); sessionStorage.setItem("wl-scroll", String(scrollY)); } catch (e) { /* storage blocked */ }
    var u = new URL(location.href);
    u.searchParams.delete("theme");
    location.href = u.href;
  }
  doc.addEventListener("click", function (e) {
    var t = e.target.closest("[data-mode-toggle]");
    if (t) { goMode(mode() === "light" ? "dark" : "light"); return; }
    var s = e.target.closest("[data-mode-set]");
    if (s && s.dataset.modeSet !== mode()) { goMode(s.dataset.modeSet); }
  });
  try {
    var y = sessionStorage.getItem("wl-scroll");
    if (y) { sessionStorage.removeItem("wl-scroll"); addEventListener("load", function () { scrollTo(0, +y); }); }
  } catch (e) { /* storage blocked */ }
  matchMedia("(prefers-color-scheme: light)").addEventListener("change", function (e) {
    var s = null;
    try { s = localStorage.getItem(KEY); } catch (x) { /* storage blocked */ }
    if (!s) { goMode(e.matches ? "light" : "dark"); }
  });
  syncMode();

  /* ---- language pill ---- */
  doc.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-lang]");
    if (a) { try { localStorage.setItem("wl-lang", a.dataset.lang); } catch (x) { /* storage blocked */ } }
  });
  var sel = $("[data-lang-sel]");
  if (sel) {
    var lb = $(".lang__b", sel);
    var setLang = function (o) {
      sel.classList.toggle("open", o);
      lb.setAttribute("aria-expanded", String(o));
      if (o) { var c = $(".lang__p [aria-current]", sel); if (c) { setTimeout(function () { c.focus({ preventScroll: true }); }, 60); } }
    };
    lb.addEventListener("click", function (e) { e.stopPropagation(); setLang(!sel.classList.contains("open")); });
    doc.addEventListener("click", function (e) { if (!sel.contains(e.target)) { setLang(false); } });
    addEventListener("keydown", function (e) { if (e.key === "Escape" && sel.classList.contains("open")) { setLang(false); lb.focus(); } });
  }

  /* ---- contour lines (the Home's generator) ---- */
  function rnd(seed) { var s = seed * 9301 + 49297; return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
  function field(seed) {
    var r = rnd(seed), k = [], i;
    for (i = 0; i < 6; i++) { k.push({ fx: (r() * 0.5 + 0.35) * 0.0105 * (1 + i * 0.45), fy: (r() * 0.5 + 0.35) * 0.0105 * (1 + i * 0.4), px: r() * 6.28, py: r() * 6.28, a: 1 / (1 + i * 0.9) }); }
    return function (x, y) { return k.reduce(function (s, o) { return s + o.a * Math.sin(x * o.fx + o.px + Math.sin(y * o.fy * 0.7) * 1.3) * Math.cos(y * o.fy + o.py); }, 0); };
  }
  function contour(f, W, H, nx, ny, levels) {
    var d = "", dx = W / nx, dy = H / ny, v = [], i, j;
    for (j = 0; j <= ny; j++) { v[j] = []; for (i = 0; i <= nx; i++) { v[j][i] = f(i * dx, j * dy); } }
    var seg = function (p, q) { d += "M" + p[0].toFixed(1) + " " + p[1].toFixed(1) + "L" + q[0].toFixed(1) + " " + q[1].toFixed(1); };
    levels.forEach(function (L) {
      for (j = 0; j < ny; j++) {
        for (i = 0; i < nx; i++) {
          var a = v[j][i], b = v[j][i + 1], c = v[j + 1][i + 1], e = v[j + 1][i];
          var idx = (a > L) | ((b > L) << 1) | ((c > L) << 2) | ((e > L) << 3);
          if (idx === 0 || idx === 15) { continue; }
          var x = i * dx, yy = j * dy, t = function (p, q) { return (L - p) / (q - p); };
          var T = [x + dx * t(a, b), yy], R = [x + dx, yy + dy * t(b, c)], B = [x + dx * t(e, c), yy + dy], Lf = [x, yy + dy * t(a, e)];
          switch (idx) {
            case 1: case 14: seg(Lf, T); break;
            case 2: case 13: seg(T, R); break;
            case 3: case 12: seg(Lf, R); break;
            case 4: case 11: seg(R, B); break;
            case 5: seg(Lf, T); seg(R, B); break;
            case 6: case 9: seg(T, B); break;
            case 7: case 8: seg(Lf, B); break;
            case 10: seg(T, R); seg(Lf, B); break;
          }
        }
      }
    });
    return d;
  }
  $$("#mn svg.contours, .ft svg.contours").forEach(function (svg) {
    svg.setAttribute("viewBox", "0 0 1600 1000");
    svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
    var f = field(+svg.dataset.seed || 1), lv = [], l;
    for (l = -1.6; l <= 1.6; l += svg.closest("#mn") ? 0.26 : 0.3) { lv.push(l); }
    var p = doc.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", contour(f, 1600, 1000, 150, 94, lv));
    p.setAttribute("fill", "none");
    p.setAttribute("stroke", "currentColor");
    p.setAttribute("stroke-width", "1.1");
    p.setAttribute("stroke-linecap", "round");
    svg.replaceChildren(p);
  });

  /* ---- arrows: the text arrows in the chrome become the drawn ones ---- */
  (function () {
    var P = { "→": "M5 12h14M13 6l6 6-6 6", "↗": "M7 17L17 7M8 7h9v9", "↓": "M12 5v14M6 13l6 6 6-6", "↘": "M7 7l10 10M17 8v9H8", "←": "M19 12H5M11 6l-6 6 6 6" };
    $$(".nav i, .mn i, .ft i, .bk i").forEach(function (i) {
      var t = (i.textContent || "").trim();
      if (P[t] && !i.children.length) {
        var sv = doc.createElementNS("http://www.w3.org/2000/svg", "svg"), pp = doc.createElementNS("http://www.w3.org/2000/svg", "path");
        sv.setAttribute("class", "ico-a");
        sv.setAttribute("viewBox", "0 0 24 24");
        sv.setAttribute("aria-hidden", "true");
        pp.setAttribute("d", P[t]);
        sv.appendChild(pp);
        i.replaceChildren(sv);
        i.classList.add("ico");
      }
    });
  })();

  /* ---- header: colour follows what is under it, a surface after the first screen, a progress line ---- */
  var nav = $("#nav");
  if (nav) {
    var pg = doc.createElement("i");
    pg.className = "nav__pg";
    pg.setAttribute("aria-hidden", "true");
    nav.appendChild(pg);
    var lum = function (m) { return (0.2126 * +m[0] + 0.7152 * +m[1] + 0.0722 * +m[2]) / 255; };
    var under = function () {
      var x = Math.min(innerWidth - 1, Math.round(innerWidth * 0.5)), els = doc.elementsFromPoint(x, 52), i, n, m;
      for (i = 0; i < els.length; i++) {
        if (els[i].closest("#nav, .cdb, #mn, #bk")) { continue; }
        for (n = els[i]; n && n.nodeType === 1; n = n.parentElement) {
          m = getComputedStyle(n).backgroundColor.match(/[\d.]+/g);
          if (m && (m.length < 4 || +m[3] > 0.6)) { return lum(m) > 0.5 ? "light" : "dark"; }
        }
      }
      return mode() === "light" ? "light" : "dark";
    };
    var tick = function () {
      var y = scrollY, open = $(".mn-open") || root.classList.contains("mn-open");
      var max = root.scrollHeight - innerHeight;
      nav.classList.toggle("sc", y > 60);
      nav.classList.toggle("bar", y > 80 && !open);
      nav.classList.remove("hid");
      nav.style.setProperty("--pg", (max > 0 ? Math.min(1, y / max) : 0).toFixed(4));
      nav.dataset.t = under();
    };
    var raf = 0;
    addEventListener("scroll", function () { if (!raf) { raf = requestAnimationFrame(function () { raf = 0; tick(); }); } }, { passive: true });
    addEventListener("resize", tick);
    addEventListener("load", tick);
    tick();
  }

  /* ---- modal menu: an elliptical mask from the top, the links and the preview rise in turn ---- */
  var mn = $("#mn"), btn = $(".nav .menu");
  if (mn && btn) {
    var links = $$(".mn__links a", mn), ph = $$(".mn__ph > div", mn), items = links.concat(ph);
    var open = false, busy = false, DUR = RM ? 0 : 800;
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", "mn");
    var rise = function (el, i) {
      el.style.opacity = "1";
      el.style.transform = "none";
      if (!RM) { el.animate([{ opacity: 0, transform: "translateY(40px)" }, { opacity: 1, transform: "none" }], { duration: 700, delay: 150 + i * 60, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }); }
    };
    var openMenu = function () {
      if (open || busy) { return; }
      open = true; busy = true;
      mn.dataset.open = "1";
      mn.setAttribute("aria-hidden", "false");
      btn.classList.add("open");
      btn.setAttribute("aria-expanded", "true");
      btn.setAttribute("aria-label", "Close menu");
      root.classList.add("mn-open");
      mn.style.clipPath = "ellipse(150% 130% at 50% 0%)";
      var a = RM ? null : mn.animate([{ clipPath: "ellipse(70% 0% at 50% 0%)" }, { clipPath: "ellipse(150% 130% at 50% 0%)" }], { duration: DUR, easing: "cubic-bezier(.22,1,.36,1)" });
      items.forEach(rise);
      (a ? a.finished.catch(function () {}) : Promise.resolve()).then(function () { busy = false; });
      setTimeout(function () { if (open) { links[0].focus({ preventScroll: true }); } }, RM ? 0 : 350);
    };
    var closeMenu = function (then) {
      if (!open || busy) { return; }
      busy = true; open = false;
      btn.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-label", "Menu");
      var a = RM ? null : mn.animate([{ clipPath: "ellipse(150% 130% at 50% 0%)" }, { clipPath: "ellipse(70% 0% at 50% 0%)" }], { duration: DUR / 1.5, easing: "cubic-bezier(.65,0,.35,1)" });
      var done = function () {
        mn.style.clipPath = "";
        mn.dataset.open = "0";
        mn.setAttribute("aria-hidden", "true");
        root.classList.remove("mn-open");
        items.forEach(function (el) { el.style.opacity = ""; el.style.transform = ""; });
        busy = false;
        btn.focus({ preventScroll: true });
        if (then) { then(); }
      };
      if (a) { a.finished.then(done, done); } else { done(); }
    };
    btn.addEventListener("click", function () { if (open) { closeMenu(); } else { openMenu(); } });
    addEventListener("keydown", function (e) {
      if (!open) { return; }
      if (e.key === "Escape") { e.preventDefault(); closeMenu(); }
      if (e.key === "Tab") {
        var f = $$("a", mn).concat(btn), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    /* a link to a place on this page closes the menu first, then scrolls there */
    $$('a[href^="#"]', mn).forEach(function (a) {
      a.addEventListener("click", function (e) {
        var h = a.getAttribute("href");
        if (h === "#" || h === "#book") { if (h === "#") { e.preventDefault(); } return; }
        var t = $(h);
        if (!t) { return; }
        e.preventDefault(); e.stopImmediatePropagation();
        closeMenu(function () { t.scrollIntoView({ behavior: RM ? "auto" : "smooth" }); });
      }, true);
    });
    window.__closeMenu = closeMenu;

    /* the picture follows the link under the pointer */
    var sc = $$(".mns__sc", mn);
    if (sc.length) {
      var lit = function (t) { sc.forEach(function (s) { s.classList.toggle("on", s === t); }); mn.style.setProperty("--pb", t.dataset.c); };
      var show = function (p) { var t = sc.filter(function (s) { return s.dataset.p === p; })[0]; if (t && !t.classList.contains("on")) { lit(t); } };
      $$(".mn__links a[data-p]", mn).forEach(function (a) {
        a.addEventListener("mouseenter", function () { show(a.dataset.p); });
        a.addEventListener("focus", function () { show(a.dataset.p); });
      });
      mn.addEventListener("pointermove", function (e) {
        mn.style.setProperty("--px", (e.clientX / innerWidth * 2 - 1).toFixed(3));
        mn.style.setProperty("--py", (e.clientY / innerHeight * 2 - 1).toFixed(3));
      });
      var here = $('.mn__links a[aria-current="page"]', mn);
      var start = here ? sc.filter(function (x) { return x.dataset.p === here.dataset.p; })[0] : null;
      lit(start || sc[0]);
    }
  }

  /* ---- book a call: every "Book a call" opens the booking window with the live calendar ---- */
  var bk = $("#bk");
  if (bk) {
    var fr = $("iframe", bk), last = null, back = [];
    var openBk = function () {
      last = doc.activeElement;
      if (fr && !fr.src) { fr.src = fr.dataset.src; }
      bk.hidden = false;
      back = $$("body > *").filter(function (x) { return x !== bk && !x.inert && x.tagName !== "SCRIPT"; });
      back.forEach(function (x) { x.inert = true; });
      root.style.overflow = "hidden";
      $(".bk__x", bk).focus();
    };
    var closeBk = function () {
      bk.hidden = true;
      back.forEach(function (x) { x.inert = false; });
      back = [];
      root.style.overflow = "";
      if (last) { last.focus(); }
    };
    doc.addEventListener("click", function (e) {
      var a = e.target.closest("a,button");
      if (!a || bk.contains(a)) { return; }
      if (a.getAttribute("href") === "#book" || /book a call/i.test(a.textContent)) {
        e.preventDefault(); e.stopPropagation();
        if (mn && mn.getAttribute("aria-hidden") === "false" && btn) { btn.click(); }
        openBk();
      }
    }, true);
    bk.addEventListener("click", function (e) { if (e.target === bk || e.target.closest(".bk__x")) { closeBk(); } });
    addEventListener("keydown", function (e) {
      if (bk.hidden) { return; }
      if (e.key === "Escape") { closeBk(); return; }
      if (e.key === "Tab") {
        var f = $$("button,a[href]", bk).filter(function (x) { return x.offsetParent !== null; }), a0 = f[0], z = f[f.length - 1], i = doc.activeElement;
        if (!bk.contains(i)) { e.preventDefault(); a0.focus(); } else if (e.shiftKey && i === a0) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && i === z) { e.preventDefault(); a0.focus(); }
      }
    });
    var v = $("video.bk__ph", bk);
    if (v) {
      new MutationObserver(function () {
        if (bk.hidden) { v.pause(); } else if (!RM) { v.play().catch(function () {}); }
      }).observe(bk, { attributes: true, attributeFilter: ["hidden"] });
    }
  }

  /* ---- footer logos: one row that runs, doubled so the loop has no seam ---- */
  var lg = $("#lg");
  if (lg) {
    var LG = [
      ["definic.svg", "Definic", "https://definic.ai?utm_source=wojciech.io&utm_medium=referral&utm_campaign=logo_strip&utm_content=footer"],
      ["sentione.png", "SentiOne", "https://sentione.com?utm_source=wojciech.io&utm_medium=referral&utm_campaign=logo_strip&utm_content=footer"],
      ["getresponse.svg", "GetResponse", "https://www.getresponse.com?utm_source=wojciech.io&utm_medium=referral&utm_campaign=logo_strip&utm_content=footer"],
      ["symfonia.webp", "Symfonia", "https://symfonia.pl?utm_source=wojciech.io&utm_medium=referral&utm_campaign=logo_strip&utm_content=footer"],
      ["webwave.svg", "WebWave", "https://webwave.me?utm_source=wojciech.io&utm_medium=referral&utm_campaign=logo_strip&utm_content=footer"],
      ["codilime.svg", "CodiLime", "https://codilime.com?utm_source=wojciech.io&utm_medium=referral&utm_campaign=logo_strip&utm_content=footer"],
      ["mbank.svg", "mBank", "https://www.mbank.pl?utm_source=wojciech.io&utm_medium=referral&utm_campaign=logo_strip&utm_content=footer"],
      ["gigroup.png", "Gi Group", "https://www.gigroup.com?utm_source=wojciech.io&utm_medium=referral&utm_campaign=logo_strip&utm_content=footer"],
      ["iviskin.webp", "IVISKIN", "https://iviskin.com?utm_source=wojciech.io&utm_medium=referral&utm_campaign=logo_strip&utm_content=footer"],
      ["neatsvor.webp", "Neatsvor", "https://neatsvor.com?utm_source=wojciech.io&utm_medium=referral&utm_campaign=logo_strip&utm_content=footer"],
      ["mq-cosmopolitan.svg", "Cosmopolitan Polska", ""],
      ["mq-harpersbazaar.svg", "Harper's Bazaar Polska", ""],
      ["mq-esquire.svg", "Esquire Polska", ""],
      ["mq-playboy.svg", "Playboy Polska", ""],
      ["mq-joy.webp", "JOY", ""],
      ["title-ckm.svg", "CKM", "https://www.ckm.pl?utm_source=wojciech.io&utm_medium=referral&utm_campaign=logo_strip&utm_content=footer"],
      ["lodz.png", "City of Łódź", "https://uml.lodz.pl?utm_source=wojciech.io&utm_medium=referral&utm_campaign=logo_strip&utm_content=footer"],
      ["lilla.png", "Lilla House Digital", "https://lhdigital.pl?utm_source=wojciech.io&utm_medium=referral&utm_campaign=logo_strip&utm_content=footer"],
    ];
    var tr = doc.createElement("div");
    tr.className = "mq2__t";
    var k;
    for (k = 0; k < 4; k++) {
      LG.forEach(function (l) {
        var im = doc.createElement("img");
        im.src = base + "assets/logos/" + l[0];
        im.alt = l[1];
        var w = doc.createElement(l[2] ? "a" : "span");
        w.className = "lgl";
        if (l[2]) {
          w.href = l[2];
          w.target = "_blank";
          w.rel = "noopener noreferrer nofollow";
          w.setAttribute("aria-label", l[1] + ", opens their website");
        }
        w.appendChild(im);
        tr.appendChild(w);
      });
    }
    lg.replaceChildren(tr);

  }
})();
