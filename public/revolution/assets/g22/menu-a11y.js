/* menu-a11y: while the menu is open it is a modal layer. Everything else on the page goes inert (no focus, no screen reader
   reading of the page behind, no clicks), and Tab cycles through the header and the menu only. The open/close script of each page
   toggles html.mn-open; this follows that class, so it works on every preview page without touching their scripts.
   Scroll lock is CSS (html.mn-open in g22.css); Escape and focus return are in the page scripts. */
(function () {
  "use strict";
  var root = document.documentElement;
  var mn = document.getElementById("mn");
  var nav = document.querySelector(".nav");
  if (!mn || !nav) { return; }

  var held = [];
  var FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
  var keep = [nav, mn];

  function shown(el) {
    return el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
  }

  function holdsKept(el) {
    return keep.some(function (k) { return el.contains(k); });
  }

  /* every sibling along the path from the header and from the menu up to <body> becomes inert, unless it holds one of them */
  function isolate() {
    keep.forEach(function (k) {
      for (var n = k; n.parentElement && n !== document.body; n = n.parentElement) {
        Array.prototype.forEach.call(n.parentElement.children, function (sib) {
          var tag = sib.tagName;
          if (sib === n || tag === "SCRIPT" || tag === "STYLE" || tag === "LINK" || sib.inert || holdsKept(sib)) { return; }
          sib.inert = true;
          held.push(sib);
        });
      }
    });
  }

  function release() {
    held.forEach(function (el) { el.inert = false; });
    held = [];
  }

  function stops() {
    return Array.prototype.filter.call(document.querySelectorAll(FOCUSABLE), function (el) {
      return (mn.contains(el) || nav.contains(el)) && shown(el);
    });
  }

  function onKey(e) {
    if (e.key !== "Tab") { return; }
    var list = stops();
    if (!list.length) { return; }
    var first = list[0];
    var last = list[list.length - 1];
    var at = document.activeElement;
    if (list.indexOf(at) === -1) {
      e.preventDefault();
      e.stopPropagation();
      (e.shiftKey ? last : first).focus();
    } else if (e.shiftKey && at === first) {
      e.preventDefault();
      e.stopPropagation();
      last.focus();
    } else if (!e.shiftKey && at === last) {
      e.preventDefault();
      e.stopPropagation();
      first.focus();
    }
  }

  new MutationObserver(function () {
    var open = root.classList.contains("mn-open");
    if (open && !held.length) {
      isolate();
      document.addEventListener("keydown", onKey, true);
    } else if (!open && held.length) {
      release();
      document.removeEventListener("keydown", onKey, true);
    }
  }).observe(root, { attributes: true, attributeFilter: ["class"] });
})();
