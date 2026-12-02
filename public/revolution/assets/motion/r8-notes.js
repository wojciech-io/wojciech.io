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

  /* ---- Notes: layered review windows. A check passes, the slide next to it changes. ---- */
  var RW = {
    cohort: function (root, set) {
      var fm = root.querySelector("[data-rw-fm]"), n = root.querySelector("[data-rw-n]"), basis = root.querySelector("[data-rw-basis]"), fn = {};
      root.querySelectorAll(".rw__fn li").forEach(function (li) { fn[li.getAttribute("data-f")] = li; });
      var shown = 18;
      function tween(to) {
        if (calm || shown === to) { n.textContent = to; shown = to; return; }
        var from = shown, t0 = null;
        shown = to;
        (function step(t) {
          if (t0 === null) { t0 = t; }
          var k = Math.min(1, (t - t0) / 600), e = 1 - Math.pow(1 - k, 3);
          n.textContent = Math.round(from + (to - from) * e);
          if (k < 1) { requestAnimationFrame(step); }
        })(performance.now());
      }
      return function () {
        var ok3 = set[3];
        tween(ok3 ? 30 : 18);
        basis.textContent = ok3 ? "36 of 120, users with a complete window" : "All 200 users, windows still open";
        basis.classList.toggle("is-ok", ok3);
        fm.textContent = ok3 ? "rate = activated ÷ users with a full window" : "rate = activated ÷ all users";
        fn["4"].classList.toggle("is-on", !!set[4]);
        fn["5"].classList.toggle("is-on", !!set[5]);
        fn.def.classList.toggle("is-on", !(set[1] && set[2]));
      };
    }
  };
  document.querySelectorAll("[data-rw]").forEach(function (root) {
    var rows = Array.prototype.slice.call(root.querySelectorAll("tbody tr"));
    var st = root.querySelector("[data-rw-st]"), sortBtn = root.querySelector("[data-rw-sort]"), tbody = root.querySelector("tbody");
    var set = {};
    rows.forEach(function (r) { set[r.getAttribute("data-i")] = r.querySelector(".rw__ck").getAttribute("aria-pressed") === "true"; });
    var effect = (RW[root.getAttribute("data-rw")] || function () { return function () {}; })(root, set);
    function paint() {
      var open = rows.filter(function (r) { return !set[r.getAttribute("data-i")]; }).length;
      st.textContent = open === 0 ? "All " + rows.length + " pass" : open + (open === 1 ? " check open" : " checks open");
      st.classList.toggle("is-ready", open === 0);
      effect();
    }
    rows.forEach(function (r) {
      var b = r.querySelector(".rw__ck"), i = r.getAttribute("data-i");
      b.addEventListener("click", function () {
        set[i] = !set[i];
        b.setAttribute("aria-pressed", set[i] ? "true" : "false");
        b.querySelector(".rw__ckt").textContent = set[i] ? "Pass" : "Open";
        paint();
      });
    });
    if (sortBtn) {
      var th = sortBtn.closest("th");
      sortBtn.addEventListener("click", function () {
        var on = th.getAttribute("aria-sort") !== "ascending";
        th.setAttribute("aria-sort", on ? "ascending" : "none");
        var list = rows.slice();
        if (on) { list.sort(function (a, b) { return (set[a.getAttribute("data-i")] ? 1 : 0) - (set[b.getAttribute("data-i")] ? 1 : 0); }); }
        list.forEach(function (r) { tbody.appendChild(r); });
      });
    }
    var wrap = root.closest(".lm"), cp = wrap && wrap.querySelector("[data-copy]");
    if (cp) {
      var lab = cp.querySelector("span"), base = lab.textContent, t;
      cp.addEventListener("click", function () {
        var text = Array.prototype.map.call(rows, function (r, k) { return (k + 1) + ". " + r.querySelector("b").textContent; }).join("\n");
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
