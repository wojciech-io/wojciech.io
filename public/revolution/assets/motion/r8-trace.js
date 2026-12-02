/* r8 trace: which step's window is open, and which step is broken. One state, two numbers: `view` (1 to 5, the window on the left) and `cut` (0, or the
   step where the source is lost; every step from there on shows the lost version and the report changes). Nothing follows the scroll;
   the only animation is a flash on the report row that changed, started by a press. */
(function () {
  "use strict";
  var root = document.querySelector('[data-r8x="trace"]');
  if (!root) { return; }
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $$ = function (s, r) { return Array.prototype.slice.call((r || root).querySelectorAll(s)); };
  var state = { view: 5, cut: 0 };
  var sortDir = -1; // -1 largest first
  var WON = { li: [112000, 64000], un: [18000, 66000] };

  /* each element tagged ok or bad shows for one version: bad only from the broken step on, `own` only at the break, `up` only upstream of it, c1 to c5 for one break */
  function version(el, h) {
    var cut = state.cut, lost = cut > 0 && h >= cut;
    $$(".ok", el).forEach(function (e) { e.classList.toggle("off", lost); });
    $$(".bad", el).forEach(function (e) {
      var show = lost, c = /\bc([1-5])\b/.exec(e.className);
      if (show && e.classList.contains("own")) { show = cut === h; }
      if (show && e.classList.contains("up")) { show = cut < h; }
      if (show && c) { show = cut === +c[1]; }
      e.classList.toggle("on", show);
    });
  }

  function sortReport() {
    var tb = $$("#trp tbody")[0], rows = $$("tr", tb);
    var val = function (r) { var w = WON[r.dataset.ch]; return w ? w[state.cut ? 1 : 0] : +r.dataset.won; };
    var order = rows.slice(), k = sortDir < 0 ? 1 : -1;
    rows.sort(function (a, b) { return (val(b) - val(a)) * k || (order.indexOf(a) - order.indexOf(b)); });
    rows.forEach(function (r) { tb.appendChild(r); });
    var th = $$("th[aria-sort]")[0];
    if (th) { th.setAttribute("aria-sort", sortDir < 0 ? "descending" : "ascending"); }
  }

  function render(changed) {
    root.dataset.view = String(state.view);
    root.dataset.cut = String(state.cut);
    $$(".trl__i").forEach(function (li) {
      var h = +li.dataset.h, lost = state.cut > 0 && h >= state.cut;
      li.classList.toggle("is-lost", lost);
      li.classList.toggle("is-cut", state.cut === h);
      version(li, h);
      var b = $(".trl__n", li);
      b.setAttribute("aria-pressed", String(h === state.view));
    });
    $$(".trs__a .trw").forEach(function (w) {
      var h = +w.dataset.h;
      w.classList.toggle("on", h === state.view);
      version(w, h);
      $$(".trw__x", w).forEach(function (x) { x.setAttribute("aria-pressed", String(state.cut === h)); });
    });
    var rp = $$(".trw--rp")[0];
    version(rp, 6);
    sortReport();
    if (changed) {
      $$("#trp tbody tr").forEach(function (r) {
        r.classList.remove("is-moved");
        if (!RM && (r.dataset.ch === "li" || r.dataset.ch === "un")) { void r.offsetWidth; r.classList.add("is-moved"); }
      });
    }
  }
  function $(s, r) { return (r || root).querySelector(s); }

  root.addEventListener("click", function (e) {
    var n = e.target.closest(".trl__n");
    if (n) {
      var h = +n.closest(".trl__i").dataset.h;
      if (h === 6) { var rp = $(".trw--rp"); rp.scrollIntoView({ block: "nearest", behavior: RM ? "auto" : "smooth" }); rp.focus({ preventScroll: true }); return; }
      state.view = h; render(false); return;
    }
    var go = e.target.closest(".trw__go");
    if (go) { state.view = +go.dataset.go; render(false); var t = $(".trw.on"); if (t) { t.scrollIntoView({ block: "nearest", behavior: RM ? "auto" : "smooth" }); } return; }
    var x = e.target.closest(".trw__x");
    if (x) { var c = +x.dataset.cut; state.cut = state.cut === c ? 0 : c; render(true); return; }
    var s = e.target.closest(".trw__sort");
    if (s) { sortDir = -sortDir; render(false); }
  });
  render(false);
})();
