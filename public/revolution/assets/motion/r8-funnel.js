/* r8-funnel: the funnel tool window. One set of numbers, three views, one picked step shared by all of them.
   The first state is plain HTML. Nothing here moves with scroll; under prefers-reduced-motion every change lands at once. */
(function () {
  'use strict';
  var doc = document, reduce = false;
  try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function fmt(n) { return n.toLocaleString('en'); }

  $$('[data-r8f="funnel"]').forEach(function (root) {
    var steps = JSON.parse(root.dataset.steps);              // [{ev, n, from, start, drop, pc}]
    var tabs = $$('[role="tab"]', root), panels = $$('[role="tabpanel"]', root);
    var cols = $$('.r8-fcol', root), rows = $$('.r8-ev tbody tr', root);
    var insp = $('.r8-insp', root), brStep = $('[data-br="step"]', root), brChange = $('[data-br="change"]', root);
    var cur = +root.dataset.start || 1;

    function inspector(i) {
      var s = steps[i];
      var head = '<div class="r8-insp__hd"><span>step ' + (i + 1) + ' of ' + steps.length + '</span><span>' + s.ev + '</span></div><div class="r8-insp__b"><dl>' +
        '<dt>reached</dt><dd>' + (i ? fmt(s.n) + ' of ' + fmt(steps[0].n) + ' viewers' : fmt(s.n) + ' viewers') + '</dd>' +
        '<dt>carried on</dt><dd>' + (i ? s.from + ' of ' + s.unit : '–') + '</dd>' +
        '<dt>stopped</dt><dd>' + (i ? fmt(s.drop) + ' ' + s.unit : '–') + '</dd></dl>';
      if (i === 1) head += '<ul><li>unclear price</li><li>missing information</li><li>event quality</li></ul><p>Rule out these three before a change is chosen.</p>';
      else if (i === 0) head += '<p>Every comparison starts from the same period and the same viewers.</p>';
      else head += '<p>Not the largest drop, so no change is chosen for this step.</p>';
      head += '<button class="r8-btn is-o" type="button" data-to-brief>Open the test brief</button></div>';
      insp.innerHTML = head;
      $('[data-to-brief]', insp).addEventListener('click', function () { tab(tabs[2].id, true); });
    }
    function brief(i) {
      var s = steps[i];
      if (i === 0) { brStep.textContent = 'start of the funnel: ' + s.ev; brChange.textContent = 'no step to change'; brChange.className = 'todo'; }
      else {
        brStep.textContent = steps[i - 1].ev + ' → ' + s.ev;
        if (i === 1) { brChange.textContent = 'shipping information shown earlier'; brChange.className = ''; }
        else { brChange.textContent = 'not chosen: this is not the largest drop'; brChange.className = 'todo'; }
      }
      if (!reduce) { [brStep, brChange].forEach(function (n) { n.classList.remove('is-new'); void n.offsetWidth; n.classList.add('is-new'); }); }
    }
    function pick(i) {
      cur = i;
      cols.forEach(function (c, k) { c.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      rows.forEach(function (r, k) { r.classList.toggle('is-sel', k === i); $('button', r).setAttribute('aria-current', k === i ? 'true' : 'false'); });
      inspector(i); brief(i);
    }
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
    cols.forEach(function (c, i) { c.addEventListener('click', function () { pick(i); }); });
    rows.forEach(function (r, i) { $('button', r).addEventListener('click', function () { pick(i); }); });
    insp.innerHTML = ''; pick(cur);
    // the brief starts as filled in the markup; do not flash on load
    [brStep, brChange].forEach(function (n) { n.classList.remove('is-new'); });

    // columns grow once when the window enters the viewport
    if (reduce || !('IntersectionObserver' in window)) { root.classList.add('r8-in'); }
    else {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { root.classList.add('r8-in'); io.disconnect(); } });
      }, { threshold: 0.3 });
      io.observe(root);
    }
  });
  doc.documentElement.classList.add('r8-js');
})();
