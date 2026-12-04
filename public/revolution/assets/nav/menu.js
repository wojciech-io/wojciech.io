/* Workshop menu: the still life of the section under the pointer, and shortcuts under each entry. Opening, closing, Escape and the
   focus trap stay in the page scripts and assets/g22/menu-a11y.js; this follows html.mn-open and only handles the menu content. */
(function () {
  "use strict";
  var root = document.documentElement;
  var mn = document.getElementById("mn");
  if (!mn || !mn.querySelector(".mnw__nav")) { return; }

  var $$ = function (s, c) { return Array.prototype.slice.call((c || mn).querySelectorAll(s)); };
  var art = mn.querySelector(".mnw__art");
  var nav = mn.querySelector(".mnw__nav");
  var rows = $$(".mnw__li");
  var scenes = $$(".mnw__sc");
  var here = mn.querySelector('.mnw__a[aria-current="page"]');
  var start = here ? here.dataset.p : "";
  var picked = start || "home";
  var timer = 0;
  var W = 2560, H = 1440; /* the data-box of each scene is measured on the 2560x1440 original */

  var artShown = function () { return getComputedStyle(art).display !== "none"; };
  var listLayout = function () { return !artShown() && getComputedStyle(mn.querySelector(".mnw__tg")).display !== "none"; };

  function load(img) {
    if (img && !img.getAttribute("src") && img.dataset.src) { img.src = img.dataset.src; }
  }

  /* the objects of a still life stay whole inside the free part of the panel (right of the list, below the header) */
  function place(sc) {
    var img = sc.querySelector("img");
    if (!sc.dataset.box || !artShown()) { return; }
    var box = sc.dataset.box.split(",").map(Number);
    var frame = art.getBoundingClientRect();
    var cw = frame.width, ch = frame.height;
    var left = Math.max(nav.getBoundingClientRect().right - frame.left, cw * 0.3);
    var foot = mn.querySelector(".mn__foot");
    var floor = foot ? Math.min(ch - 12, foot.getBoundingClientRect().top - frame.top - 6) : ch - 12;
    var stage = [left, 84, cw, floor];
    var contain = Math.min((stage[2] - stage[0]) / (box[2] - box[0]), (stage[3] - stage[1]) / (box[3] - box[1]));
    var s = Math.min(Math.max(cw / W, ch / H), contain);
    var axis = function (i, size, len) {
      var lo = stage[i] - box[i] * s, hi = stage[i + 2] - box[i + 2] * s;
      var p = (stage[i] + stage[i + 2]) / 2 - (box[i] + box[i + 2]) / 2 * s;
      if (!i && len * s < size) { return Math.min(hi, Math.max(lo, size - len * s)); } /* objects run off the right edge */
      var a = Math.max(lo, size - len * s), b = Math.min(hi, 0);
      if (a <= b) { return Math.min(b, Math.max(a, p)); }
      return len * s >= size ? Math.min(0, Math.max(size - len * s, p)) : p;
    };
    var x = axis(0, cw, W), y = axis(1, ch, H), iw = W * s, ih = H * s;
    img.style.width = iw + "px";
    img.style.height = ih + "px";
    img.style.left = x + "px";
    img.style.top = y + "px";
    /* only the edges that end inside the frame are feathered */
    var f = Math.min(70, Math.min(cw, ch) * 0.16);
    var grad = function (dir, a, b) {
      return "linear-gradient(" + dir + "," + (a ? "transparent" : "#000") + " 0,#000 " + f + "px,#000 calc(100% - " + f + "px)," + (b ? "transparent" : "#000") + " 100%)";
    };
    var m = grad("90deg", x > 0.5, x + iw < cw - 0.5) + "," + grad("180deg", y > 0.5, y + ih < ch - 0.5);
    img.style.webkitMaskImage = m;
    img.style.webkitMaskComposite = "source-in";
    img.style.maskImage = m;
    img.style.maskComposite = "intersect";
  }

  function scene(key) {
    var next = scenes.filter(function (s) { return s.dataset.p === key; })[0];
    if (!next) { return; }
    if (artShown()) { load(next.querySelector("img")); place(next); }
    scenes.forEach(function (s) { s.classList.toggle("on", s === next); });
  }

  function expand(key) {
    rows.forEach(function (r) {
      var on = r.dataset.p === key;
      r.classList.toggle("on", on);
      r.querySelector(".mnw__tg").setAttribute("aria-expanded", on ? "true" : "false");
    });
  }

  function select(key) {
    picked = key;
    scene(key);
    expand(key);
  }

  function reset() {
    picked = start || "home";
    scene(picked);
    expand(start);
  }

  function onOpen() {
    if (listLayout()) { $$(".mnw__tg img").forEach(load); }
    scene(picked);
    if (artShown()) { setTimeout(function () { scenes.forEach(function (s) { load(s.querySelector("img")); }); }, 600); }
  }

  rows.forEach(function (r) {
    var key = r.dataset.p;
    r.addEventListener("mouseenter", function () {
      if (!artShown() || !matchMedia("(hover:hover)").matches) { return; }
      clearTimeout(timer);
      timer = setTimeout(function () { select(key); }, 90);
    });
    r.addEventListener("mouseleave", function () { clearTimeout(timer); });
    r.addEventListener("focusin", function (e) {
      /* a tap on the thumbnail button focuses it first on some browsers; its click toggles the row by itself */
      if (!e.target.classList.contains("mnw__tg")) { select(key); }
    });
    r.querySelector(".mnw__tg").addEventListener("click", function () {
      if (r.classList.contains("on")) { expand(""); } else { select(key); }
    });
  });

  /* "Book a call", in the header and in the foot, shows the open end of the pipeline */
  $$(".mn__foot .btn").concat(Array.prototype.filter.call(document.querySelectorAll(".nav .btn"), function (b) { return /book a call/i.test(b.textContent); })).forEach(function (b) {
    var over = function () { if (root.classList.contains("mn-open")) { scene("call"); } };
    var out = function () { if (root.classList.contains("mn-open")) { scene(picked); } };
    b.addEventListener("mouseenter", over);
    b.addEventListener("focus", over);
    b.addEventListener("mouseleave", out);
    b.addEventListener("blur", out);
  });

  /* a shortcut to a place on this page closes the menu first, then scrolls there */
  var bare = function (p) { return p.replace(/(index)?(\.html)?$/, "").replace(/\/$/, ""); };
  $$(".mnw__sub a").forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || !a.hash || bare(a.pathname) !== bare(location.pathname)) { return; }
      var t = document.getElementById(a.hash.slice(1));
      var close = (window.__menu && window.__menu.closeMenu) || window.__closeMenu;
      if (!t || !close) { return; }
      e.preventDefault();
      e.stopPropagation();
      close(function () {
        history.replaceState(null, "", a.hash);
        t.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      });
    });
  });

  var was = false;
  new MutationObserver(function () {
    var open = root.classList.contains("mn-open");
    if (open === was) { return; }
    was = open;
    if (open) { onOpen(); } else { clearTimeout(timer); reset(); }
  }).observe(root, { attributes: true, attributeFilter: ["class"] });

  scenes.forEach(function (s) {
    var img = s.querySelector("img");
    img.addEventListener("load", function () { place(s); });
  });
  addEventListener("resize", function () {
    if (!root.classList.contains("mn-open")) { return; }
    onOpen();
    scenes.forEach(place);
  });
  reset();
})();
