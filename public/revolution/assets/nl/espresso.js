/* AI Espresso landing (/revolution/newsletter): reveals, the app in the hero phone, the scroll stories,
   the topic filter and the floating sign-up pill. The sign-up forms are handled by the page's form[data-nl] script. */
(function () {
  var root = document.querySelector('.ae');
  if (!root) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var all = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
  var one = function (s) { return root.querySelector(s); };
  var only = function (list, i) { list.forEach(function (el, k) { el.classList.toggle('ae-on', k === i); }); };

  root.classList.add('ae-js');
  var seen = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('ae-in');
      seen.unobserve(e.target);
    });
  }, { threshold: 0.12 });
  all('.ae-rv').forEach(function (el) { seen.observe(el); });

  /* the app sits behind the photo and shows through the keyed-out screen: scale it with the photo */
  var hold = one('.ae-hold'), app = one('.ae-app');
  var pinPhone = one('.ae-pin .ae-ph');
  var fit = function () {
    /* the story phone keeps real iPhone 17 Pro proportions (402 x 874) and is zoomed to the room left on screen */
    var flat = innerHeight <= 560 && innerWidth > innerHeight;
    var room = innerHeight - (flat ? 84 : innerWidth <= 980 ? 272 : 170);
    /* never larger than the other phones on the page: a 300 px screen (0.745) */
    pinPhone.style.setProperty('--pk', String(Math.min(0.745, Math.max(flat ? 0.3 : 0.46, room / 898))));
    app.style.setProperty('--ak', String(hold.clientWidth * Number(hold.dataset.screen) / 390));
  };

  var cards = all('.ae-ac'), tabs = all('.ae-tabs3 button'), current = 0, timer = 0;
  var show = function (i) { current = i; only(cards, i); only(tabs, i); };
  var play = function () {
    clearInterval(timer);
    if (!still) timer = setInterval(function () { show((current + 1) % cards.length); }, 3600);
  };
  tabs.forEach(function (t, i) { t.addEventListener('click', function () { show(i); play(); }); });
  play();

  var arena = one('.ae-arena');
  if (!still) arena.addEventListener('pointermove', function (e) {
    var r = arena.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5;
    all('.ae-fl').forEach(function (f) {
      f.style.setProperty('--mx', -dx * 12 + 'px');
      f.style.setProperty('--my', -dy * 8 + 'px');
    });
  });

  var stories = one('.ae-stories'), slides = all('.ae-slide'), whys = all('.ae-why > div'), bars = all('.ae-bars i');
  var index = all('.ae-idx button'), tints = all('.ae-space__tint');
  var cta = one('.ae-dockcta'), join = one('.ae-end');
  var scroll = function () {
    var r = stories.getBoundingClientRect(); /* zero when small screens swipe instead */
    var at = r.height ? Math.min(0.999, Math.max(0, -r.top / (r.height - innerHeight))) * slides.length : 0, i = Math.floor(at);
    only(slides, i);
    only(whys, i);
    only(index, i);
    only(tints, i);
    index[i].style.setProperty('--p', (at - i).toFixed(3));
    bars.forEach(function (b, k) { b.classList.toggle('ae-on', k <= i); });
    var top = root.getBoundingClientRect().top;
    var pinned = innerWidth <= 980 && r.top <= 0 && r.bottom >= innerHeight; /* on a small screen the pill would cover the story */
    var covering = all('.ae-h, .ae-chips, .ae-swipe').some(function (el) {
      var q = el.getBoundingClientRect();
      return q.bottom > innerHeight - 110 && q.top < innerHeight - 12;
    });
    pinned = pinned || covering; /* nor should it sit on a headline */
    cta.classList.toggle('ae-on', !pinned && -top > innerHeight * 0.9 && join.getBoundingClientRect().top > innerHeight * 0.6);
  };

  index.forEach(function (b, k) {
    b.addEventListener('click', function () {
      var top = stories.getBoundingClientRect().top + scrollY, run = stories.offsetHeight - innerHeight;
      scrollTo({ top: top + run * (k + 0.5) / index.length, behavior: still ? 'auto' : 'smooth' });
    });
  });

  var chips = all('.ae-chip'), rows = all('.ae-row');
  var pick = function (chip) {
    var tag = chip.dataset.tag, left = 5;
    chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
    rows.forEach(function (row) {
      var on = (!tag || row.dataset.tag === tag) && left > 0;
      if (on) left -= 1;
      row.hidden = !on;
    });
  };
  chips.forEach(function (c) { c.addEventListener('click', function () { pick(c); }); });
  pick(chips[0]);

  addEventListener('scroll', scroll, { passive: true });
  addEventListener('resize', function () { fit(); scroll(); });
  fit();
  scroll();
})();
