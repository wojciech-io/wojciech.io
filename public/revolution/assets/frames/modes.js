/* Interfaces follow the page mode. A tool whose demo has a real dark mode has a second capture,
   `<name>-dk.webp`; tools without one show the same file in both modes. Loaded in <head>, before the
   page body, so the right file is chosen before a lazy image is requested: only one of the two is
   ever downloaded. Every such <img> carries the light file in the markup and loading="lazy". */
(function () {
  var root = document.documentElement;
  var RE = /(app-(?:woody|recruitify|starter)-[a-z-]+?)(?:-dk)?(\.webp)/;
  function fit(src) { return src.replace(RE, '$1' + (root.dataset.mode === 'dark' ? '-dk' : '') + '$2'); }
  // an <img>, or a <source> of a <picture> that carries its own crop for narrow screens
  function swap(el) {
    var attr = el.nodeName === 'IMG' ? 'src' : 'srcset';
    var url = el.getAttribute(attr);
    if (!url || !RE.test(url)) return;
    var next = fit(url);
    if (next === url) return;
    var img = attr === 'src' ? el : el.parentNode && el.parentNode.querySelector('img');
    var onScreen = img && img.complete && img.naturalWidth && img.currentSrc === new URL(url, document.baseURI).href;
    if (!onScreen) { el.setAttribute(attr, next); return; }
    // already on screen: keep it until the other capture is decoded, so the switch never blinks
    var pre = new Image();
    pre.src = next;
    var show = function () {
      if (fit(el.getAttribute(attr)) !== next) return; // the mode changed again meanwhile
      img.decoding = 'sync';
      el.setAttribute(attr, next);
    };
    pre.decode().then(show, show);
  }
  function isPicture(node) { return node.nodeName === 'IMG' || (node.nodeName === 'SOURCE' && node.hasAttribute('srcset')); }
  function scan(node) {
    if (isPicture(node)) swap(node);
    else if (node.querySelectorAll) node.querySelectorAll('img, source[srcset]').forEach(swap);
  }
  new MutationObserver(function (list) {
    list.forEach(function (m) {
      if (m.type === 'childList') m.addedNodes.forEach(scan);
      else if (m.attributeName === 'data-mode') { if (m.target === root) scan(root); }
      else if (isPicture(m.target)) swap(m.target);
    });
  }).observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-mode', 'src', 'srcset'] });
  scan(root);
})();
