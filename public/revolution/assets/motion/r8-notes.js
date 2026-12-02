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
  document.querySelectorAll('[data-rw="cohort"]').forEach(function (root) {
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

  /* ---- shared: copy button of a note's closing section ---- */
  function wireCopy(root, getText) {
    var wrap = root.closest(".lm"), cp = wrap && wrap.querySelector("[data-copy]");
    if (!cp) { return; }
    var lab = cp.querySelector("span"), base = lab.textContent, t;
    cp.addEventListener("click", function () {
      function done(ok) {
        lab.textContent = ok ? "Copied" : "Copy failed, select the text instead";
        cp.classList.toggle("is-ok", ok);
        clearTimeout(t);
        t = setTimeout(function () { lab.textContent = base; cp.classList.remove("is-ok"); }, 2200);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(getText()).then(function () { done(true); }, function () { done(false); });
      } else { done(false); }
    });
  }
  function tweenText(el, to) {
    var from = parseInt(el.textContent.replace(/\D/g, ""), 10) || 0;
    if (calm || from === to) { el.textContent = to; return; }
    var t0 = null;
    (function step(t) {
      if (t0 === null) { t0 = t; }
      var k = Math.min(1, (t - t0) / 500), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(from + (to - from) * e);
      if (k < 1) { requestAnimationFrame(step); }
    })(performance.now());
  }

  /* ---- Notes: funnel review. Pick the step, fill the brief, see how many of the five checks are met. ---- */
  document.querySelectorAll('[data-rw="funnel"]').forEach(function (root) {
    var steps = Array.prototype.slice.call(root.querySelectorAll(".rw__step"));
    var head = root.querySelector("[data-fn-h]"), meta = root.querySelector("[data-fn-m]"), status = root.querySelector("[data-fn-s]");
    var inputs = {};
    root.querySelectorAll("[data-k]").forEach(function (el) { inputs[el.getAttribute("data-k")] = el; });
    var cur = 0, store = steps.map(function () { return { change: "", gain: "", win: "", guard: "Refunds", owner: "", stop: "" }; });
    store[0].change = inputs.change.value;
    function read() { Object.keys(inputs).forEach(function (k) { store[cur][k] = inputs[k].value.trim(); }); }
    function write() { Object.keys(inputs).forEach(function (k) { inputs[k].value = store[cur][k]; }); }
    function paint() {
      var s = steps[cur], d = store[cur];
      head.textContent = s.getAttribute("data-from") + " → " + s.getAttribute("data-to").toLowerCase();
      meta.textContent = s.getAttribute("data-lost") + " of " + s.getAttribute("data-a") + " stop here (" + s.getAttribute("data-pct") + ").";
      var miss = [];
      if (!d.change) { miss.push("one change"); }
      if (!d.gain || !d.win) { miss.push("expected improvement and window"); }
      if (!d.owner || !d.stop) { miss.push("owner and stop rule"); }
      var met = 2 + (d.change ? 1 : 0) + (d.gain && d.win ? 1 : 0) + (d.owner && d.stop ? 1 : 0);
      status.textContent = miss.length ? met + " of 5 checks met. Missing: " + miss.join(", ") + "." : "5 of 5 checks met. Ready to run.";
      status.classList.toggle("is-ready", !miss.length);
    }
    steps.forEach(function (b, i) {
      b.addEventListener("click", function () {
        read(); cur = i;
        steps.forEach(function (o, k) { o.setAttribute("aria-checked", k === i ? "true" : "false"); });
        write(); paint();
      });
    });
    root.addEventListener("input", function () { read(); paint(); });
    root.addEventListener("change", function () { read(); paint(); });
    wireCopy(root, function () {
      read();
      var s = steps[cur], d = store[cur];
      return ["Funnel test brief", "Step: " + head.textContent, "Change: " + d.change, "Expected improvement: " + d.gain,
        "Decision window: " + d.win, "Guardrail: " + d.guard, "Owner: " + d.owner, "Stop rule: " + d.stop].join("\n");
    });
    write(); paint();
  });

  /* ---- Notes: audience review. Change who gets the overlap, the assigned counts follow. ---- */
  document.querySelectorAll('[data-rw="audience"]').forEach(function (root) {
    var btns = root.querySelectorAll(".rw__seg button");
    var on = root.querySelector('[data-au="on"]'), re = root.querySelector('[data-au="re"]');
    var both = root.querySelector("[data-au-both]"), rule = root.querySelector("[data-au-rule]");
    var mode = "on";
    function paint(flash) {
      tweenText(on, mode === "on" ? 300 : 250);
      tweenText(re, mode === "on" ? 90 : 140);
      both.textContent = mode === "on" ? "Onboarding" : "Renewal";
      rule.textContent = mode === "on" ? "onboarding first" : "renewal first";
      if (flash) {
        [on, re, both, rule].forEach(function (el) { el.classList.remove("is-flash"); void el.offsetWidth; el.classList.add("is-flash"); });
      }
    }
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        mode = b.getAttribute("data-p");
        btns.forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
        paint(true);
      });
    });
    wireCopy(root, function () {
      var d = root.querySelector(".rw__def").textContent.replace(/\n$/, "");
      return "Audience review\nOnboarding: raw 300, assigned " + on.textContent + "\nRenewal: raw 140, assigned " + re.textContent + "\nIn both: 50, counted once in " + both.textContent.toLowerCase() + "\n\n" + d;
    });
    paint(false);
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
