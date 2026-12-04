/* Interfaces follow the page mode. A tool whose demo has a real dark mode has a second capture,
   `<name>-dk.webp`; tools without one show the same file in both modes. Loaded in <head>, before the
   page body, so the right file is chosen before a lazy image is requested: only one of the two is
   ever downloaded. Every such <img> carries the light file in the markup and loading="lazy". */
(function () {
  var root = document.documentElement;
  var RE = /(app-(?:woody|recruitify|starter)-[a-z-]+?)(?:-dk)?(\.webp)/;
  function fit(src) { return src.replace(RE, '$1' + (root.dataset.mode === 'dark' ? '-dk' : '') + '$2'); }
  function swap(img) {
    var src = img.getAttribute('src');
    if (!src || !RE.test(src)) return;
    var next = fit(src);
    if (next === src) return;
    if (!img.complete || !img.naturalWidth) { img.setAttribute('src', next); return; }
    // already on screen: keep it until the other capture is decoded, so the switch never blinks
    var pre = new Image();
    pre.src = next;
    var show = function () {
      if (fit(img.getAttribute('src')) !== next) return; // the mode changed again meanwhile
      img.decoding = 'sync';
      img.setAttribute('src', next);
    };
    pre.decode().then(show, show);
  }
  function scan(node) {
    if (node.nodeName === 'IMG') swap(node);
    else if (node.querySelectorAll) node.querySelectorAll('img').forEach(swap);
  }
  new MutationObserver(function (list) {
    list.forEach(function (m) {
      if (m.type === 'childList') m.addedNodes.forEach(scan);
      else if (m.attributeName === 'data-mode') { if (m.target === root) scan(root); }
      else if (m.target.nodeName === 'IMG') swap(m.target);
    });
  }).observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-mode', 'src'] });
  scan(root);
})();
