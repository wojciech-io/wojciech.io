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
