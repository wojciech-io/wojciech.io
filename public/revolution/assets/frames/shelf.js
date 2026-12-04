// Work page: one window and a straight row of tools.
(() => {
  const root = document.getElementById('shelf');
  if (!root) return;
  const tabs = [...root.querySelectorAll('.shelf__t')], panels = [...root.querySelectorAll('.shelf__p')];
  const info = document.getElementById('fsin'), tpl = [...document.querySelectorAll('template[data-fi]')];
  const row = root.querySelector('.shelf__row');
  let on = 0;
  const show = (i, focus) => {
    on = (i + tabs.length) % tabs.length;
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === on); t.tabIndex = k === on ? 0 : -1; });
    panels.forEach((p, k) => p.classList.toggle('is-on', k === on));
    const t = tabs[on];
    row.scrollTo({ left: t.offsetLeft - row.offsetLeft - (row.clientWidth - t.offsetWidth) / 2 });
    if (focus) t.focus({ preventScroll: true });
    if (info && tpl[on]) info.replaceChildren(tpl[on].content.cloneNode(true));
  };
  tabs.forEach((t, i) => t.addEventListener('click', () => show(i)));
  root.querySelectorAll('.shelf__arr').forEach((a) => a.addEventListener('click', () => show(on + Number(a.dataset.d))));
  row.addEventListener('keydown', (e) => {
    const to = { ArrowRight: on + 1, ArrowLeft: on - 1, ArrowDown: on + 1, ArrowUp: on - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    show(to, true);
  });
  show(0);
})();
