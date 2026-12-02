/* r8-tests: the test-run report window. Runs (pick a run, its detail opens over the table), Breaks (switch a safeguard off and a test goes red),
   Lighthouse (the layout shift before and after). The first state is plain HTML. Under prefers-reduced-motion every change lands at once. */
(function () {
  'use strict';
  var doc = document, reduce = false;
  try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }

  $$('[data-r8t="report"]').forEach(function (root) {
    var tabs = $$('[role="tab"]', root);
    function tab(id, focus) {
      tabs.forEach(function (t) {
        var on = t.id === id;
        t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1;
        $('#' + t.getAttribute('aria-controls'), root).hidden = !on;
        if (on && focus) t.focus();
      });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { tab(t.id); });
      t.addEventListener('keydown', function (e) {
        var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -1;
        if (j < 0 || j >= tabs.length) return;
        e.preventDefault(); tab(tabs[j].id, true);
      });
    });

    /* runs */
    var runs = JSON.parse(root.dataset.runs), det = $('.r8t-det', root), picks = $$('.r8t-pk', root);
    function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function open(i, animate) {
      var r = runs[i];
      picks.forEach(function (p, k) { p.setAttribute('aria-current', k === i ? 'true' : 'false'); });
      var body = r.layers
        ? '<table class="r8t-lay"><tbody>' + r.layers.map(function (l) { return '<tr><th scope="row">' + esc(l[0]) + '</th><td><b>' + esc(l[1]) + '</b><span>' + esc(l[2]) + '</span></td></tr>'; }).join('') + '</tbody></table>'
        : '<p>' + esc(r.text) + '</p>';
      det.innerHTML = '<div class="r8t-det__hd"><span>' + esc(r.name) + '</span><span>' + esc(r.tot) + ' tests</span></div><div class="r8t-det__b">' + body + '</div>';
      if (animate && !reduce) { det.classList.remove('is-new'); void det.offsetWidth; det.classList.add('is-new'); }
    }
    picks.forEach(function (p, i) {
      p.addEventListener('click', function () { open(i, true); });
      p.addEventListener('keydown', function (e) {
        var j = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : -1;
        if (j < 0 || j >= picks.length) return;
        e.preventDefault(); picks[j].focus(); open(j, true);
      });
    });
    open(runs.length - 1, false);

    /* breaks */
    var items = $$('.r8t-bk li[data-k]', root), cnt = $('[data-red]', root), msg = $('[data-bk-msg]', root);
    function red() { return items.filter(function (l) { return l.classList.contains('is-off'); }).length; }
    function paintBreaks() {
      var n = red();
      cnt.textContent = n + ' red';
      cnt.className = 'r8-chip' + (n ? ' is-red' : ' is-on');
      msg.textContent = n ? 'A safeguard is switched off and a test failed. Restore it and the suite is green again.' : 'All safeguards are on. The suite is green.';
    }
    items.forEach(function (li) {
      var b = $('.r8-btn', li), st = $('.r8-chip', li);
      b.addEventListener('click', function () {
        var off = li.classList.toggle('is-off');
        b.textContent = off ? 'Restore' : 'Switch off';
        b.classList.toggle('is-o', !off);
        st.textContent = off ? 'test red' : 'on';
        st.className = 'r8-chip' + (off ? ' is-red' : ' is-on');
        paintBreaks();
      });
    });
    paintBreaks();
  });
})();
