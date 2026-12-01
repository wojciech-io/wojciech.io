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

  /* ---- a run of steps that land one by one (form to CRM, the lead review agent) ---- */
  function trace(root) {
    var rows = $$('.r8-row', root), foot = $('.r8o__ft', root), res = $('.r8-res', root);
    var done = rows.map(function (r) { return $('.r8-chip', r).textContent; });
    var texts = JSON.parse(root.dataset.texts), start = root.dataset.begin || 'Running.', end = $('.r8o__st', root).textContent;
    var resText = res.textContent, running = false;
    var go = button(root.dataset.go || 'Run it again', '', run);
    foot.appendChild(go);
    function run() {
      if (running) return;
      running = true; go.disabled = true;
      rows.forEach(function (r) { r.classList.add('is-wait'); chip($('.r8-chip', r), 'Waiting', 'is-wait'); });
      chip(res, 'Running', 'is-wait');
      say(root, start);
      rows.forEach(function (r, i) {
        wait(reduce ? 0 : 450 * (i + 1), function () {
          r.classList.remove('is-wait'); chip($('.r8-chip', r), done[i], i === rows.length - 1 ? 'is-on' : '');
          flash(r); say(root, texts[i]);
          if (i === rows.length - 1) {
            chip(res, resText, 'is-dark'); say(root, end);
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

  /* ---- AdsAI: a decision queue, decide each alert ---- */
  function queue(root) {
    var rows = $$('.r8-row', root), count = $('.r8-count', root), foot = $('.r8o__ft', root);
    function paint() {
      var open = rows.filter(function (r) { return r.dataset.done !== '1'; }).length;
      count.textContent = open + ' open';
      say(root, open ? 'Decide what to do with each alert. The queue shrinks as you go.' : 'The queue is empty. Nothing is waiting for a decision today.');
    }
    rows.forEach(function (r) {
      $$('.r8-act', r).forEach(function (a) {
        a.addEventListener('click', function () {
          r.dataset.done = '1'; r.classList.add('is-done');
          $$('.r8-act', r).forEach(function (x) { x.hidden = true; });
          chip($('.r8-chip', r), a.dataset.say, 'is-dark'); flash(r); paint();
        });
      });
    });
    foot.appendChild(button('Start over', 'is-o', function () {
      rows.forEach(function (r) {
        r.dataset.done = '0'; r.classList.remove('is-done');
        $$('.r8-act', r).forEach(function (x) { x.hidden = false; });
        var c = $('.r8-chip', r); chip(c, c.dataset.was, c.dataset.cls || '');
      });
      paint();
    }));
    paint();
  }

  /* ---- Performance hub: which figures survive a late source ---- */
  function lineage(root) {
    var late = { spend: false, leads: true };
    var srcs = $$('.r8-src', root), mets = $$('.r8-met', root);
    function paint(animate) {
      srcs.forEach(function (b) {
        var l = late[b.dataset.k], c = $('.r8-chip', b);
        b.setAttribute('aria-pressed', l ? 'true' : 'false');
        c.textContent = l ? 'Late' : 'Current';
        c.className = 'r8-chip ' + (l ? 'is-dark' : 'is-on');
      });
      mets.forEach(function (m) {
        var blocked = m.dataset.need.split(' ').filter(function (k) { return late[k]; });
        var c = $('.r8-chip', m), v = $('.v', m);
        if (blocked.length) { chip(c, 'Waiting for ' + (blocked[0] === 'leads' ? 'lead data' : 'campaign spend'), 'is-wait'); v.textContent = 'Pending'; v.classList.add('is-pend'); }
        else { chip(c, 'Supports a decision', 'is-on'); v.textContent = m.dataset.val; v.classList.remove('is-pend'); }
        if (animate) flash(m);
      });
      var n = mets.filter(function (m) { return m.dataset.need.split(' ').every(function (k) { return !late[k]; }); }).length;
      say(root, n === 3 ? 'Both sources are current, so all three figures support a decision.' : n === 0 ? 'Both sources are late. No figure is safe to act on.' : n + ' of 3 figures support a decision today. The rest wait for their source instead of showing a wrong number.');
    }
    srcs.forEach(function (b) { b.addEventListener('click', function () { late[b.dataset.k] = !late[b.dataset.k]; paint(true); }); });
    paint(false);
  }

  /* ---- Service growth analytics: the denominator behind one rate ---- */
  function cohort(root) {
    var modes = $$('.r8-seg button', root), rate = $('.r8-rate', root), den = $('.r8-den', root);
    var data = {
      all: { n: 36, d: 200, t: 'Counting everyone: 36 of 200 activated is 18%. It treats the 80 still in observation as failures.' },
      mature: { n: 36, d: 120, t: 'Counting only users who completed the window: 36 of 120 activated is 30%. The 80 still in observation wait.' }
    };
    function set(k) {
      root.dataset.mode = k;
      modes.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.mode === k ? 'true' : 'false'); });
      var d = data[k];
      rate.textContent = Math.round(d.n / d.d * 100) + '%';
      den.textContent = d.n + ' of ' + d.d;
      say(root, d.t);
    }
    modes.forEach(function (b) { b.addEventListener('click', function () { set(b.dataset.mode); }); });
    set(root.dataset.mode || 'mature');
  }

  /* ---- Team task board: what a card keeps when it moves ---- */
  function card(root) {
    var cols = ['Queued', 'In progress', 'Done'], at = +root.dataset.at || 0;
    var slots = $$('.r8-colm', root), cardEl = $('.r8-card', root), exp = $('.r8-exp', root);
    var back = button('Move back', 'is-o', function () { go(at - 1); }), fwd = button('Move forward', '', function () { go(at + 1); });
    var foot = $('.r8o__ft', root); foot.appendChild(back); foot.appendChild(fwd);
    function go(i) {
      at = Math.max(0, Math.min(cols.length - 1, i));
      slots[at].appendChild(cardEl); flash(cardEl);
      slots.forEach(function (c, k) { c.classList.toggle('is-here', k === at); });
      $('.r8-where', exp).textContent = cols[at];
      back.disabled = at === 0; fwd.disabled = at === cols.length - 1;
      say(root, 'The card is ' + (at === 0 ? 'queued' : at === 1 ? 'in progress' : 'done') + '. Its owner and its due date did not change.');
    }
    go(at);
  }

  var types = { redirects: redirects, funnel: funnel, trace: trace, segments: segments, scenarios: scenarios, feeds: feeds, growth: growth, queue: queue, lineage: lineage, cohort: cohort, card: card };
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

  /* a figure counts up once when it enters the viewport */
  var counts = $$('[data-count]');
  if (counts.length && !reduce && 'IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        co.unobserve(e.target);
        var n = e.target, to = +n.dataset.count, pre = n.dataset.pre || '', t0 = null;
        (function step(t) {
          if (t0 === null) t0 = t;
          var k = Math.min(1, (t - t0) / 700);
          n.textContent = pre + Math.round(to * (1 - Math.pow(1 - k, 3)));
          if (k < 1) requestAnimationFrame(step);
        })(performance.now());
      });
    }, { threshold: 0.6 });
    counts.forEach(function (n) { co.observe(n); });
  }
})();
