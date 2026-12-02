/* r8-work: the proof objects on work/* and apps/*.
   Every object ships its first state as plain HTML. This file adds the buttons, the short state changes after a click and the reveal on enter.
   Nothing here moves with scroll. Under prefers-reduced-motion every change lands at once. */
(function () {
  'use strict';
  var doc = document;
  var reduce = false;
  try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  doc.documentElement.classList.add('r8-js');

  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function el(tag, cls, html) { var n = doc.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function wait(ms, fn) { return reduce ? (fn(), 0) : setTimeout(fn, ms); }
  function say(root, text) { var s = $('.r8o__st', root); if (s) s.textContent = text; }
  function chip(node, text, cls) {
    if (!node) return;
    var keep = ['r8-state', 'r8-res', 'r8-snapchip'].filter(function (c) { return node.classList.contains(c); });
    node.textContent = text;
    node.className = ['r8-chip'].concat(keep, cls ? [cls] : []).join(' ');
  }
  function flash(row) {
    if (reduce) return;
    row.classList.remove('is-new'); void row.offsetWidth; row.classList.add('is-new');
  }
  function button(label, cls, fn) {
    var b = el('button', 'r8-btn' + (cls ? ' ' + cls : ''), label);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }

  /* ---- website migration: check a batch, then release it ---- */
  function redirects(root) {
    var rows = $$('.r8-row', root), meter = $('.r8-meter', root), count = $('.r8-count', root);
    var foot = $('.r8o__ft', root), stage = 0, b2 = rows.filter(function (r) { return r.dataset.batch === '2'; });
    var go = button('Check batch 2', '', next), over = button('Start over', 'is-o', reset);
    over.hidden = true; foot.appendChild(go); foot.appendChild(over);
    function live() { return rows.filter(function (r) { return r.dataset.live === '1'; }).length; }
    function paint() {
      var n = live();
      meter.style.setProperty('--v', (n / rows.length * 100) + '%');
      count.textContent = n + ' of ' + rows.length + ' live';
    }
    function next() {
      if (stage === 0) {
        stage = 1;
        b2.forEach(function (r, i) {
          wait(i * 220, function () { r.classList.add('is-checked'); chip($('.r8-state', r), 'Checked', 'is-dark'); flash(r); });
        });
        say(root, 'Batch 2 passed the checks on templates, forms and key paths. It has not gone live yet.');
        go.textContent = 'Release batch 2';
      } else if (stage === 1) {
        stage = 2;
        b2.forEach(function (r, i) {
          wait(i * 220, function () { r.dataset.live = '1'; chip($('.r8-state', r), 'Live', 'is-on'); flash(r); paint(); });
        });
        say(root, 'All four old URLs now point to a live successor.');
        go.hidden = true; over.hidden = false; over.focus();
      }
      paint();
    }
    function reset() {
      stage = 0;
      b2.forEach(function (r) { r.dataset.live = '0'; r.classList.remove('is-checked'); chip($('.r8-state', r), 'Planned', 'is-wait'); });
      say(root, 'Batch 1 is live. Batch 2 has not been checked yet.');
      go.textContent = 'Check batch 2'; go.hidden = false; over.hidden = true; go.focus();
      paint();
    }
    paint();
  }

  /* ---- funnel: pick a step, read what carries on ---- */
  function funnel(root) {
    var steps = $$('.r8-step', root), read = $('.r8-read', root);
    var vals = steps.map(function (s) { return +s.dataset.v; });
    var names = steps.map(function (s) { return s.dataset.n; });
    function fmt(n) { return n.toLocaleString('en'); }
    function pick(i) {
      steps.forEach(function (s, k) { s.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      if (i === 0) { read.innerHTML = '<b>' + fmt(vals[0]) + '</b> product views is the starting point. Pick a step to see what carries on to it.'; return; }
      var keep = vals[i] / vals[i - 1], lost = vals[i - 1] - vals[i];
      var worst = 1, k;
      for (k = 1; k < vals.length; k++) if (vals[k] / vals[k - 1] < vals[worst] / vals[worst - 1]) worst = k;
      read.innerHTML = names[i - 1] + ' to ' + names[i].toLowerCase() + ': <b>' + Math.round(keep * 100) + '%</b> carry on, <b>' + fmt(lost) + '</b> stop.' +
        (i === worst ? ' This is the largest drop of the three.' : '');
    }
    steps.forEach(function (s, i) { s.addEventListener('click', function () { pick(i); }); });
    pick(+root.dataset.start || 1);
  }

  /* ---- form to CRM: send one test submission through ---- */
  function trace(root) {
    var rows = $$('.r8-row', root), foot = $('.r8o__ft', root), res = $('.r8-res', root);
    var done = rows.map(function (r) { return $('.r8-chip', r).textContent; });
    var running = false;
    var go = button('Send the submission again', '', run);
    foot.appendChild(go);
    function run() {
      if (running) return;
      running = true; go.disabled = true;
      rows.forEach(function (r) { r.classList.add('is-wait'); chip($('.r8-chip', r), 'Waiting', 'is-wait'); });
      chip(res, 'Running', 'is-wait');
      say(root, 'Submitting a demo request on the website.');
      var texts = ['The form received it.', 'Six of six fields went to the matching CRM fields.', 'The routing rule picked the owner.', 'The measurement event was recorded.'];
      rows.forEach(function (r, i) {
        wait(reduce ? 0 : 450 * (i + 1), function () {
          r.classList.remove('is-wait'); chip($('.r8-chip', r), done[i], i === rows.length - 1 ? 'is-on' : '');
          flash(r); say(root, texts[i]);
          if (i === rows.length - 1) {
            chip(res, '1 record, 1 owner', 'is-dark');
            say(root, 'One submission ended as one CRM record with one owner.');
            running = false; go.disabled = false;
          }
        });
      });
    }
  }

  /* ---- industry pages: one general page, or one page per segment ---- */
  function segments(root) {
    var tabs = $$('.r8-seg button', root), say2 = $('.r8o__st', root);
    var msg = {
      general: 'Three segments land on one general page. It answers none of them in particular.',
      per: 'Each segment gets its own page. Every page records the same event, use_case_view.'
    };
    function set(mode) {
      root.dataset.mode = mode;
      tabs.forEach(function (t) { t.setAttribute('aria-pressed', t.dataset.mode === mode ? 'true' : 'false'); });
      say2.textContent = msg[mode];
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { set(t.dataset.mode); });
      t.addEventListener('keydown', function (e) {
        var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -1;
        if (j < 0 || j >= tabs.length) return;
        e.preventDefault(); tabs[j].focus(); set(tabs[j].dataset.mode);
      });
    });
    set(root.dataset.mode || 'per');
  }

  /* ---- lifecycle: pick a scenario, follow the path ---- */
  function scenarios(root) {
    var picks = $$('.r8-pick', root), flow = $$('.r8-flow li', root);
    var data = {
      onboarding: { a: ['Onboarding stalled', 'Eligible', 'A person approves', 'CS lead'], t: 'A stalled onboarding is eligible, and a person approves the action. The CS lead owns it.' },
      usage: { a: ['Usage drops', 'Eligible', 'Draft a check-in', 'CS lead'], t: 'A drop in usage is eligible. The system drafts a check-in and the CS lead owns it.' },
      billing: { a: ['Billing issue', 'Eligible', 'A person approves', 'Finance'], t: 'A billing issue is eligible, and a person approves the action. Finance owns it.' }
    };
    var timer = [];
    function show(key, animate) {
      var d = data[key];
      timer.forEach(clearTimeout); timer = [];
      picks.forEach(function (p) { p.setAttribute('aria-pressed', p.dataset.k === key ? 'true' : 'false'); });
      flow.forEach(function (li, i) {
        $('b', li).textContent = d.a[i];
        li.classList.remove('is-lit');
        var t = wait(animate && !reduce ? 260 * (i + 1) : 0, function () { li.classList.add('is-lit'); });
        timer.push(t);
      });
      say(root, d.t);
    }
    picks.forEach(function (p, i) {
      p.addEventListener('click', function () { show(p.dataset.k, true); });
      p.addEventListener('keydown', function (e) {
        var j = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : -1;
        if (j < 0 || j >= picks.length) return;
        e.preventDefault(); picks[j].focus(); show(picks[j].dataset.k, true);
      });
    });
    show(root.dataset.start || 'onboarding', false);
  }

  /* ---- multichannel feeds: a late feed stays in its own lane ---- */
  function feeds(root) {
    var crm = $('.r8-row[data-feed="crm"]', root), foot = $('.r8o__ft', root);
    var snap = $('.r8-snapchip', root), late = true;
    var go = button('Deliver the CRM export', '', toggle);
    foot.appendChild(go);
    function paint(animate) {
      var st = $('.r8-chip', crm), sub = $('.r8-sub', crm), sn = $('.snap', crm);
      if (late) {
        chip(st, 'Delayed', 'is-dark'); sub.textContent = 'Waiting for the export'; sn.textContent = 'Snapshot waiting';
        chip(snap, 'Held back for the CRM', 'is-wait');
        say(root, 'The CRM export is late. Ads and web analytics keep their own refresh and their own snapshot.');
        go.textContent = 'Deliver the CRM export';
      } else {
        chip(st, 'Current', 'is-on'); sub.textContent = 'Refreshed 06:41'; sn.textContent = 'Snapshot saved';
        chip(snap, 'Validated for the period', 'is-on');
        say(root, 'The export arrived. Its snapshot is saved and the period validates.');
        go.textContent = 'Make the CRM late again';
      }
      if (animate) flash(crm);
    }
    function toggle() { late = !late; paint(true); }
    paint(false);
  }

  /* ---- Content Studio: tests at each recorded run, and the layout shift ---- */
  function growth(root) {
    var cols = $$('.r8-col', root), read = $('.r8-read', root);
    var notes = [
      'First evening. About 1.2 hours of hands-on time: stored topics, sources and texts, every version, who approved which, then 10 deliberate breaks.',
      'Next morning. About 1.6 hours more: the Studio workspace, SEO and GEO scoring, Google sign-in and the voice base.',
      'That evening. The suite reached 325 integration tests and 33 browser tests.',
      'Now. 15 safeguards were switched off on purpose, one at a time, and each turned a test red.'
    ];
    function pick(i) {
      cols.forEach(function (c, k) { c.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      var c = cols[i];
      read.innerHTML = '<b>' + c.dataset.i + ' integration + ' + c.dataset.b + ' browser = ' + (+c.dataset.i + +c.dataset.b) + '.</b> ' + notes[i];
    }
    cols.forEach(function (c, i) { c.addEventListener('click', function () { pick(i); }); });
    pick(cols.length - 1);
  }

  /* ---- work.html: the register of project files (sort, filter, open one) ---- */
  function register(root) {
    var data = JSON.parse($('#r8-reg', root).textContent);
    var tbody = $('tbody', root), rows = $$('tr', tbody), detail = $('.r8-dt', root), cnt = $('.r8-cnt', root);
    var filter = '*', sortKey = 'order', dir = 1, cur = $('[aria-current="true"]', root).closest('tr').dataset.slug;
    function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function paint(slug, animate) {
      var e = data[slug]; cur = slug;
      rows.forEach(function (r) { $('.r8-pk', r).setAttribute('aria-current', r.dataset.slug === slug ? 'true' : 'false'); });
      var chips = '<span class="r8-chip">' + esc(e.cluster) + '</span>' + (e.featured ? '<span class="r8-chip is-on">featured: true</span>' : '') + (e.draft ? '<span class="r8-chip is-dark">draft: true</span>' : '');
      var chain = ['problem', 'system', 'artifact', 'outcome'].map(function (k) { return '<li><code>' + k + '</code><p>' + esc(e[k]) + '</p></li>'; }).join('');
      var mt = e.metrics.length ? '<table class="r8-mt"><caption>metrics</caption><tbody>' + e.metrics.map(function (m) { return '<tr><th scope="row">' + esc(m.label) + '</th><td>' + esc(m.value) + '</td></tr>'; }).join('') + '</tbody></table>' : '';
      var link = e.href ? '<a class="r8-btn is-o" href="' + esc(e.href) + '" target="_blank" rel="noopener">Open ↗</a>' : '';
      detail.innerHTML = '<p class="r8-dt__p"><code>src/content/work/' + esc(slug) + '.json</code><span>json</span></p><div class="r8-dt__b"><h3>' + esc(e.title) + '</h3><p class="r8-dt__d">' + esc(e.description) + '</p><div class="r8-dt__c">' + chips + '</div><ol class="r8-chain">' + chain + '</ol>' + mt + link + '</div>';
      detail.scrollTop = 0;
      if (animate && !reduce) { detail.classList.remove('is-new'); void detail.offsetWidth; detail.classList.add('is-new'); }
    }
    function layout() {
      var vis = rows.filter(function (r) { return filter === '*' || r.dataset.cluster === filter; });
      rows.sort(function (a, b) {
        var x = sortKey === 'order' ? +a.dataset.order : a.dataset[sortKey], y = sortKey === 'order' ? +b.dataset.order : b.dataset[sortKey];
        if (x < y) return -dir; if (x > y) return dir;
        return a.dataset.title < b.dataset.title ? -1 : 1;
      });
      rows.forEach(function (r) { tbody.appendChild(r); r.hidden = !(filter === '*' || r.dataset.cluster === filter); });
      cnt.textContent = vis.length + ' of ' + rows.length + ' files';
      if (vis.length && !vis.some(function (r) { return r.dataset.slug === cur; })) paint(vis[0].dataset.slug, true);
    }
    $$('.r8-flt button', root).forEach(function (b) {
      b.addEventListener('click', function () {
        filter = b.dataset.f;
        $$('.r8-flt button', root).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        layout();
      });
    });
    $$('thead th', root).forEach(function (th) {
      var b = $('button', th); if (!b) return;
      b.addEventListener('click', function () {
        dir = sortKey === b.dataset.s ? -dir : 1; sortKey = b.dataset.s;
        $$('thead th', root).forEach(function (x) { if ($('button', x)) x.setAttribute('aria-sort', 'none'); });
        th.setAttribute('aria-sort', dir === 1 ? 'ascending' : 'descending');
        layout();
      });
    });
    rows.forEach(function (r) {
      var b = $('.r8-pk', r);
      b.addEventListener('click', function () { paint(r.dataset.slug, true); });
      b.addEventListener('keydown', function (e) {
        var list = rows.filter(function (x) { return !x.hidden; }), i = list.indexOf(r), j = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : -1;
        if (j < 0 || j >= list.length) return;
        e.preventDefault(); $('.r8-pk', list[j]).focus(); paint(list[j].dataset.slug, true);
      });
    });
  }

  var types = { redirects: redirects, funnel: funnel, trace: trace, segments: segments, scenarios: scenarios, feeds: feeds, growth: growth, register: register };
  $$('[data-r8]').forEach(function (n) { var f = types[n.dataset.r8]; if (f) f(n); });

  /* reveal once when the object enters the viewport */
  var reveal = $$('.r8-fn,.r8-ch');
  if (reveal.length) {
    if (!('IntersectionObserver' in window) || reduce) { reveal.forEach(function (n) { n.classList.add('r8-in'); }); }
    else {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('r8-in'); io.unobserve(e.target); } });
      }, { threshold: 0.3 });
      reveal.forEach(function (n) { io.observe(n); });
    }
  }
})();
