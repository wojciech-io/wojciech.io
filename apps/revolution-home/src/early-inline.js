/* Runs in the page before React, between <body> and #root (scripts/early.mjs puts it into every shell, without the
   comments). The prerendered header is on screen while home.js still loads, and React replaces it when it mounts, so a
   click in between used to be lost.

   - The theme toggle works here at once. The language list opens here too, so its links can be used.
   - Menu, the desktop groups, Book a call and the forms wait for React: the last click is held, its control looks
     pressed, and early.ts hands it over once after the mount. Any other click, Escape or leaving the page drops it.
   - If home.js fails, a held Book a call goes to Cal.com and a held question goes to the contact page in the same
     language, like the prompt's own link when live answers are off. Afterwards links and forms behave as without a script. A held Book a call also
     goes to Cal.com after ten seconds; a question keeps waiting, so its text is not taken away.
   Clicks with a modifier key and every other link are left to the browser. Plain old JavaScript: nothing compiles it. */
(function () {
  var BOOK = /^https:\/\/(app\.)?cal\.com\/wojciech-luszczynski\/30-minutes\/?([?#]|$)/;
  var html = document.documentElement, held = null, timer = 0, dead = false;

  function lang(open) {
    var box = document.querySelector('#root .lang');
    if (!box) return;
    box.classList.toggle('is-open', open);
    box.querySelector('.lang__b').setAttribute('aria-expanded', String(open));
  }
  function drop() {
    clearTimeout(timer);
    if (!held) return;
    held.mark.classList.remove('is-early');
    held.mark.removeAttribute('aria-busy');
    held = null;
  }
  function hold(el, mark) {
    held = { el: el, mark: mark || el };
    held.mark.classList.add('is-early');
    held.mark.setAttribute('aria-busy', 'true');
  }
  function leave() {
    var el = held && held.el, q = el && el.matches('.ask__box') && el.elements.q.value.trim();
    drop();
    if (el && el.tagName === 'A') location.href = el.href;
    /* the contact page of this language; under /revolution/ it is a file (src/lib/rootPages.ts) */
    else if (q) location.href = /^\/(revolution\/)?((pl|de|es|it|dk|no|jp|ar)\/)?/.exec(location.pathname)[0] + (location.pathname.indexOf('/revolution/') ? 'contact/' : 'contact.html') + '?q=' + encodeURIComponent(q);
  }
  function fail() { dead = true; leave(); }
  function theme(button) {
    var next = html.dataset.theme === 'dark' ? 'light' : 'dark';
    html.dataset.theme = next;
    try { localStorage.setItem('ws-theme', next); } catch (e) { /* storage off: this page only */ }
    button.querySelectorAll('span').forEach(function (s) { s.classList.toggle('on'); });
  }

  function onClick(e) {
    var el = e.target.closest && e.target.closest('#root a, #root button');
    var opened = !!document.querySelector('#root .lang.is-open');
    drop();
    if (opened && !e.target.closest('.lang__p')) lang(false);
    if (!el || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (el.matches('.nav__theme')) theme(el);
    else if (el.matches('.lang__b')) { if (!opened) { lang(true); if (!dead) hold(el); } }
    else if (dead) return;
    else if (el.matches('.nav__menu, .nav__groups > button')) hold(el);
    else if (el.tagName === 'A' && BOOK.test(el.href)) { e.preventDefault(); hold(el); timer = setTimeout(leave, 10000); }
  }
  function onSubmit(e) {
    var form = e.target;
    if (dead || !form.closest('#root') || form.hasAttribute('action')) return;
    e.preventDefault();
    drop();
    hold(form, e.submitter || form);
  }
  function onKey(e) { if (e.key === 'Escape') { drop(); lang(false); } }
  function onError(e) {
    var from = (e.target && e.target.src) || e.filename || '';
    if (from.indexOf('/revolution/assets/home/') >= 0) fail();
  }

  var on = [[document, 'click', onClick], [document, 'submit', onSubmit], [document, 'keydown', onKey], [window, 'error', onError], [window, 'pagehide', drop]];
  on.forEach(function (l) { l[0].addEventListener(l[1], l[2], true); });
  window.__wioEarly = {
    fail: fail,
    /* React takes over: stop listening and give away what was held. The second call gives nothing. */
    take: function () {
      var el = held && held.el;
      drop();
      on.forEach(function (l) { l[0].removeEventListener(l[1], l[2], true); });
      delete window.__wioEarly;
      return el;
    }
  };
})();
