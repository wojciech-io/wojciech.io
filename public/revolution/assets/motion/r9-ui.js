/* r9-ui: behaviour for the component set in assets/g22/r9-ui.css.
   - icons: <i data-r9i="check" data-s="16"></i> becomes an inline svg from one custom sprite (24 grid, stroke 1.5)
   - money: <span data-r9-money="4703.21" data-cur="€"></span> prints the figure with dimmed decimals
   - sparklines: <svg class="r9-spark" data-spark="3,4,4,6,9" data-base="4"></svg>
   - tabs / segmented controls: arrow keys, aria-selected / aria-checked, event r9:tab / r9:seg
   - lists: tbody[data-r9-list] rows with data-id are selectable (click, Enter, Space, arrows), event r9:select
   - actions: [data-r9-act] buttons fire r9:act {act, id}; R9.toast(app, text) announces in a live region
   No dependencies. Nothing runs on scroll. Motion is limited to a 160 to 240 ms state change and is off under reduced motion. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';

  /* ---- one custom icon set: 24 grid, stroke 1.5, round caps; shown at 12, 16 or 20px ---- */
  var I = {
    inbox: '<path d="M4 13l2.2-6.2A2 2 0 0 1 8.1 5.5h7.8a2 2 0 0 1 1.9 1.3L20 13v4.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5V13zm0 0h4.2l1 2.2h5.6l1-2.2H20"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    edit: '<path d="M5 19l.8-3.6L16.2 5a1.7 1.7 0 0 1 2.4 0l.4.4a1.7 1.7 0 0 1 0 2.4L8.6 18.2 5 19zM14.5 6.8l2.7 2.7"/>',
    chart: '<path d="M4 18.5V5.5M4 18.5h16M7.5 14l3.2-3.6 3 2.4L19 7.5"/>',
    link: '<path d="M10 14a3.2 3.2 0 0 0 4.5 0l3-3a3.2 3.2 0 0 0-4.5-4.5l-.8.8M14 10a3.2 3.2 0 0 0-4.5 0l-3 3a3.2 3.2 0 0 0 4.5 4.5l.8-.8"/>',
    unlink: '<path d="M9.5 14.5l-1 1a3.2 3.2 0 0 1-4.5-4.5l3-3a3.2 3.2 0 0 1 4.5 0M14.5 9.5l1-1a3.2 3.2 0 0 1 4.5 4.5l-3 3a3.2 3.2 0 0 1-4.5 0M12 4v2M4 12h2M18 12h2M12 18v2"/>',
    bell: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5l1.5-1.5zM10 20.5h4"/>',
    sliders: '<path d="M4 7h8M16 7h4M4 12h3M11 12h9M4 17h10M18 17h2"/><circle cx="14" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="16" cy="17" r="2"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="M15.5 15.5L20 20"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    download: '<path d="M12 4v11m0 0l-4-4m4 4l4-4M5 19.5h14"/>',
    arrow: '<path d="M5 12h14m0 0l-5-5m5 5l-5 5"/>',
    down: '<path d="M7 10l5 5 5-5"/>',
    right: '<path d="M10 7l5 5-5 5"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.01"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    flag: '<path d="M6 20V4.5M6 5h11l-2 3.5 2 3.5H6"/>',
    shield: '<path d="M12 4l7 2.5v5.2c0 4-2.8 7-7 8.3-4.2-1.3-7-4.3-7-8.3V6.5L12 4z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
    db: '<path d="M5 6.5C5 5.1 8.1 4 12 4s7 1.1 7 2.5S15.9 9 12 9 5 7.9 5 6.5zM5 6.5v11C5 18.9 8.1 20 12 20s7-1.1 7-2.5v-11M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/>',
    spark: '<path d="M11 4l1.7 4.6L17.5 10l-4.8 1.4L11 16l-1.7-4.6L4.5 10l4.8-1.4L11 4zM18 15l.7 1.8 1.8.7-1.8.7L18 20l-.7-1.8-1.8-.7 1.8-.7L18 15z"/>',
    mail: '<path d="M4.5 6.5h15v11h-15zM4.8 7l7.2 5.8L19.2 7"/>',
    form: '<path d="M7 4.5h7l4 4V19.5H7zM14 4.5V9h4M9.5 13h6M9.5 16h4"/>',
    click: '<path d="M7 5l4 13 2-5.2L18.2 11 7 5z"/>',
    deal: '<path d="M4.5 8.5h15v10h-15zM9 8.5V6.5h6v2M4.5 13h15"/>',
    euro: '<path d="M16.5 7.5a5.2 5.2 0 1 0 0 9M5 10.5h8M5 13.5h8"/>',
    users: '<circle cx="9" cy="8" r="3"/><path d="M3.5 19c.5-3 2.6-4.5 5.5-4.5s5 1.5 5.5 4.5M16 5.2a2.8 2.8 0 0 1 0 5.6M17 14.7c1.8.4 3 1.8 3.5 4.3"/>',
    user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 19.5c.6-3.4 3.2-5 7-5s6.4 1.6 7 5"/>',
    list: '<path d="M5 6.5h14M5 12h14M5 17.5h9"/>',
    pause: '<path d="M9 6v12M15 6v12"/>',
    up: '<path d="M4 15l5-5 3 3 6-6M14 7h4v4"/>',
    dn: '<path d="M4 9l5 5 3-3 6 6M14 17h4v-4"/>',
    home: '<path d="M4.5 11L12 4.5l7.5 6.5V19.5h-5v-5h-5v5h-5z"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M12 12v.01"/>',
    zap: '<path d="M13 4L6 13.5h5L10 20l8-10h-5.5L13 4z"/>',
    more: '<path d="M6 12h.01M12 12h.01M18 12h.01"/>',
    copy: '<path d="M8.5 8.5h9v11h-9zM6 15.5V5.5h9"/>',
    layers: '<path d="M12 4l8 4-8 4-8-4 8-4zM4 12l8 4 8-4M4 16l8 4 8-4"/>',
    wifi: '<path d="M4.5 10a11 11 0 0 1 15 0M7.5 13.2a6.6 6.6 0 0 1 9 0M10.6 16.3a2.3 2.3 0 0 1 2.8 0"/>',
    write: '<path d="M5 19h14M7 15l.6-2.8L15.8 4a1.6 1.6 0 0 1 2.3 0l.9.9a1.6 1.6 0 0 1 0 2.3L10.8 15.4 7 15z"/>'
  };

  function icon(name, size) {
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
    s.setAttribute('class', 'r9-i' + (size === 16 ? ' r9-i--16' : size === 12 ? ' r9-i--12' : ''));
    s.innerHTML = I[name] || I.info;
    return s;
  }
  function paintIcons(root) {
    (root || document).querySelectorAll('[data-r9i]').forEach(function (el) {
      var n = el.getAttribute('data-r9i'), sz = parseInt(el.getAttribute('data-s') || '20', 10);
      el.replaceWith(icon(n, sz));
    });
  }

  /* ---- money / figures: whole part large, decimals dimmed ---- */
  function fmt(n, dec) {
    var s = Math.abs(n).toFixed(dec).split('.');
    s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return s;
  }
  function paintMoney(root) {
    (root || document).querySelectorAll('[data-r9-money]').forEach(function (el) {
      var v = parseFloat(el.getAttribute('data-r9-money')), dec = parseInt(el.getAttribute('data-dec') || '2', 10);
      var cur = el.getAttribute('data-cur') || '', suf = el.getAttribute('data-suf') || '';
      var p = fmt(v, dec), sign = v < 0 ? '\u2212' : (el.hasAttribute('data-plus') ? '+' : '');
      el.textContent = sign + cur + p[0];
      if (p[1] || suf) { var d = document.createElement('span'); d.className = 'd'; d.textContent = (p[1] ? '.' + p[1] : '') + suf; el.appendChild(d); }
    });
  }

  /* ---- sparklines ---- */
  function paintSpark(root) {
    (root || document).querySelectorAll('svg[data-spark]').forEach(function (s) {
      var a = s.getAttribute('data-spark').split(',').map(Number), w = 84, h = 26, pad = 3;
      var base = s.hasAttribute('data-base') ? Number(s.getAttribute('data-base')) : null;
      var lo = Math.min.apply(null, a.concat(base === null ? [] : [base])), hi = Math.max.apply(null, a.concat(base === null ? [] : [base]));
      var rng = hi - lo || 1;
      function y(v) { return (h - pad - ((v - lo) / rng) * (h - pad * 2)).toFixed(1); }
      function x(i) { return (pad + i * ((w - pad * 2) / (a.length - 1))).toFixed(1); }
      var d = a.map(function (v, i) { return (i ? 'L' : 'M') + x(i) + ' ' + y(v); }).join('');
      s.setAttribute('viewBox', '0 0 ' + w + ' ' + h); s.setAttribute('role', 'img');
      if (!s.getAttribute('aria-label')) s.setAttribute('aria-label', 'Trend, last value ' + a[a.length - 1]);
      s.innerHTML = (base === null ? '' : '<path class="base" d="M' + pad + ' ' + y(base) + 'H' + (w - pad) + '"/>') + '<path d="' + d + '"/><circle class="end" cx="' + x(a.length - 1) + '" cy="' + y(a[a.length - 1]) + '" r="2.5"/>';
    });
  }

  /* ---- toast in a live region ---- */
  function toast(app, text) {
    var t = app.querySelector('.r9-toast');
    if (!t) { t = document.createElement('div'); t.className = 'r9-toast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); app.appendChild(t); }
    t.textContent = text; t.classList.add('is-on');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('is-on'); }, 2400);
  }

  /* ---- tabs and segmented controls: roving tabindex, arrow keys ---- */
  function wireGroup(g) {
    var role = g.getAttribute('data-r9-seg') !== null ? 'radio' : 'tab', attr = role === 'radio' ? 'aria-checked' : 'aria-selected';
    var items = Array.prototype.slice.call(g.querySelectorAll('[role="' + role + '"]'));
    function set(i, focus) {
      items.forEach(function (b, k) { b.setAttribute(attr, k === i ? 'true' : 'false'); b.tabIndex = k === i ? 0 : -1; });
      if (focus) items[i].focus();
      g.dispatchEvent(new CustomEvent(role === 'radio' ? 'r9:seg' : 'r9:tab', { bubbles: true, detail: { value: items[i].getAttribute('data-v'), index: i } }));
    }
    items.forEach(function (b, i) {
      b.tabIndex = b.getAttribute(attr) === 'true' ? 0 : -1;
      b.addEventListener('click', function () { set(i); });
      b.addEventListener('keydown', function (e) {
        var k = e.key, n = null;
        if (k === 'ArrowRight' || k === 'ArrowDown') n = (i + 1) % items.length;
        else if (k === 'ArrowLeft' || k === 'ArrowUp') n = (i - 1 + items.length) % items.length;
        else if (k === 'Home') n = 0; else if (k === 'End') n = items.length - 1;
        if (n !== null) { e.preventDefault(); set(n, true); }
      });
    });
  }

  /* ---- selectable lists (table bodies) ---- */
  function wireList(body) {
    var rows = function () { return Array.prototype.slice.call(body.querySelectorAll('tr[data-id]:not([hidden])')); };
    function select(row, focus) {
      body.querySelectorAll('tr[aria-current]').forEach(function (r) { r.removeAttribute('aria-current'); });
      row.setAttribute('aria-current', 'true');
      if (focus) row.focus();
      body.dispatchEvent(new CustomEvent('r9:select', { bubbles: true, detail: { id: row.getAttribute('data-id'), row: row } }));
    }
    body.addEventListener('click', function (e) { var r = e.target.closest('tr[data-id]'); if (r && !e.target.closest('a,button,input,select')) select(r); });
    body.addEventListener('keydown', function (e) {
      var r = e.target.closest('tr[data-id]'); if (!r) return;
      var list = rows(), i = list.indexOf(r);
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(r); }
      else if (e.key === 'ArrowDown' && list[i + 1]) { e.preventDefault(); list[i + 1].focus(); }
      else if (e.key === 'ArrowUp' && list[i - 1]) { e.preventDefault(); list[i - 1].focus(); }
    });
    rows().forEach(function (r) { if (!r.hasAttribute('tabindex')) r.tabIndex = 0; });
  }

  function wireActs(root) {
    (root || document).addEventListener('click', function (e) {
      var b = e.target.closest('[data-r9-act]'); if (!b || b.disabled) return;
      b.dispatchEvent(new CustomEvent('r9:act', { bubbles: true, detail: { act: b.getAttribute('data-r9-act'), id: b.getAttribute('data-id') || null, el: b } }));
    });
  }

  function init(root) {
    paintIcons(root); paintMoney(root); paintSpark(root);
    (root || document).querySelectorAll('[data-r9-tabs],[data-r9-seg]').forEach(function (g) { if (!g._r9) { g._r9 = 1; wireGroup(g); } });
    (root || document).querySelectorAll('tbody[data-r9-list]').forEach(function (b) { if (!b._r9) { b._r9 = 1; wireList(b); } });
  }

  window.R9 = { icon: icon, init: init, toast: toast, fmt: fmt, paint: function (r) { paintIcons(r); paintMoney(r); paintSpark(r); } };
  function boot() { init(document); wireActs(document); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
