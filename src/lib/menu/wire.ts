// How the menu behaves, for both halves of the site (markup: render.ts, looks: src/styles/menu.css).
//
// Wide screens: a panel opens when a group is pointed at or clicked, the picture follows the item in view, Escape closes it
// and gives focus back. Tab runs from the group into its panel and on to the next group. Arrows move along the bar and
// down the links. Below 900 px the bar opens a sheet with two levels.
export interface WireOptions {
  /** The sheet, built when it opens (renderSheet). */
  sheet: () => string;
  onTheme: () => void;
  onSearch: () => void;
  /** The list of languages is on screen: a good moment to fetch their pages. */
  onLanguages?: () => void;
}

const OPEN = 100, SWITCH = 80, CLOSE = 220;

export function wireMenu(header: HTMLElement, o: WireOptions): () => void {
  const stop = new AbortController();
  const on = { signal: stop.signal };
  const root = document.documentElement;
  const $ = <T extends HTMLElement>(s: string, from: ParentNode = header) => from.querySelector<T>(s);
  const all = <T extends HTMLElement>(s: string, from: ParentNode = header) => [...from.querySelectorAll<T>(s)];

  const nav = $('.nav__groups')!, panel = $('.mpn')!, burger = $<HTMLButtonElement>('.nav__menu')!;
  const groups = all<HTMLButtonElement>('[data-menu]'), entries = [...nav.children] as HTMLElement[];
  const lang = $('.lang')!, langButton = $<HTMLButtonElement>('.lang__b')!;
  const sectionOf = (b: HTMLElement) => document.getElementById(b.getAttribute('aria-controls')!)!;

  /* ---- pictures: fetched when the menu is about to open, in the theme it shows in ---- */
  const paint = (from: ParentNode) => {
    const look = root.dataset.theme === 'dark' || (header.contains(from as Node) && header.classList.contains('on-dark')) ? 'dark' : 'light';
    all<HTMLImageElement>('img[data-cover]', from).forEach((i) => {
      const src = `/revolution/h/menu/${i.dataset.cover}-${look}.webp`;
      if (i.getAttribute('src') !== src) i.src = src;
    });
  };
  let painted = false;
  const prepare = () => { if (painted) return; painted = true; paint(panel); };
  const repaint = () => { if (painted) paint(panel); if (sheet) paint(sheet); };
  const themes = new MutationObserver(repaint);
  themes.observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  const picture = (a: HTMLElement) => {
    const section = a.closest<HTMLElement>('.mpn__sec');
    if (!section) return;
    const want = a.dataset.show ?? section.dataset.coverOf;
    all<HTMLImageElement>('.mpn__art img', section).forEach((i) => i.classList.toggle('is-on', i.dataset.cover === want));
  };
  const follow = (e: Event) => { const a = (e.target as HTMLElement).closest<HTMLElement>('.mpn li > a'); if (a) picture(a); };
  panel.addEventListener('pointerover', follow, on);
  panel.addEventListener('focusin', follow, on);

  /* ---- panels ---- */
  let open: HTMLButtonElement | null = null, pinned = false, timer = 0;
  const show = (b: HTMLButtonElement | null, pin = false) => {
    clearTimeout(timer);
    pinned = !!b && pin;
    if (b === open) return;
    if (b) {
      prepare();
      languages(false);
      const section = sectionOf(b);
      all<HTMLImageElement>('.mpn__art img', section).forEach((i) => i.classList.toggle('is-on', i.dataset.cover === section.dataset.coverOf));
    }
    // the first panel appears as it is, only a change from one to another fades
    panel.classList.toggle('is-swap', !!open && !!b);
    open = b;
    groups.forEach((g) => { g.setAttribute('aria-expanded', String(g === b)); sectionOf(g).classList.toggle('is-on', g === b); });
    header.classList.toggle('has-menu', !!b);
  };
  const later = (b: HTMLButtonElement | null, wait: number) => { clearTimeout(timer); timer = window.setTimeout(() => show(b), wait); };
  const mouse = (e: PointerEvent) => e.pointerType === 'mouse';
  nav.addEventListener('pointerenter', prepare, on);
  nav.addEventListener('focusin', prepare, on);
  groups.forEach((b) => {
    b.addEventListener('pointerenter', (e) => { if (mouse(e)) { if (open === b) clearTimeout(timer); else later(b, open ? SWITCH : OPEN); } }, on);
    // a click on a panel the pointer has just opened keeps it open
    b.addEventListener('click', () => show(open === b && pinned ? null : b, true), on);
  });
  entries.filter((e) => e.tagName === 'A').forEach((a) => a.addEventListener('pointerenter', (e) => { if (mouse(e)) { clearTimeout(timer); if (open) later(null, 160); } }, on));
  header.addEventListener('pointerleave', (e) => { if (mouse(e)) { clearTimeout(timer); if (open) later(null, CLOSE); } }, on);
  panel.addEventListener('pointerenter', () => clearTimeout(timer), on);
  header.addEventListener('focusout', (e) => { if (open && e.relatedTarget instanceof Node && !header.contains(e.relatedTarget)) show(null); }, on);
  header.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) { show(null); languages(false); menu(false); } }, on);

  /* ---- languages, theme, search ---- */
  function languages(state: boolean) {
    if (lang.classList.contains('is-open') === state) return;
    lang.classList.toggle('is-open', state);
    langButton.setAttribute('aria-expanded', String(state));
    if (state) o.onLanguages?.();
  }
  langButton.addEventListener('click', () => { const next = !lang.classList.contains('is-open'); show(null); languages(next); }, on);
  $('.nav__theme')!.addEventListener('click', () => o.onTheme(), on);
  $('.nav__search')!.addEventListener('click', () => { show(null); languages(false); menu(false); o.onSearch(); }, on);

  /* ---- the sheet below 900 px ---- */
  let sheet: HTMLElement | null = null, from: HTMLElement | null = null;
  const level = (k: string | null) => {
    if (!sheet) return;
    const one = $('.msh__one', sheet)!;
    one.hidden = !!k;
    sheet.classList.toggle('is-back', !k);
    all('.msh__two', sheet).forEach((s) => { s.hidden = s.dataset.level !== k; });
    $('.msh__body', sheet)!.scrollTop = 0;
    if (k) { from = $(`[data-open="${k}"]`, sheet); $(`[data-level="${k}"] [data-back]`, sheet)?.focus({ preventScroll: true }); }
    else from?.focus({ preventScroll: true });
  };
  function menu(state: boolean, focus = false) {
    if (state === !!sheet) return;
    if (state) {
      show(null);
      languages(false);
      const box = document.createElement('div');
      box.innerHTML = o.sheet();
      sheet = box.firstElementChild as HTMLElement;
      // the list of languages is in the page once, in the bar
      $('[data-languages]', sheet)!.append(...all('.lang__p li', header).map((li) => li.cloneNode(true)));
      const now = $('.lang__p [aria-current]', header);
      const word = $('[data-language]', sheet)!;
      word.textContent = now?.querySelector('span')?.textContent ?? '';
      word.lang = now?.lang ?? '';
      sheet.style.setProperty('--nav-bottom', `${Math.round(header.getBoundingClientRect().bottom)}px`);
      paint(sheet);
      (header.nextElementSibling ?? header).after(sheet);
      sheet.addEventListener('click', press);
      o.onLanguages?.();
      $('[data-open]', sheet)?.focus({ preventScroll: true });
    } else {
      sheet!.remove();
      sheet = null;
      from = null;
      if (focus) burger.focus({ preventScroll: true });
    }
    burger.setAttribute('aria-expanded', String(state));
    header.classList.toggle('is-open', state);
    root.classList.toggle('menu-open', state);
    ground();
  }
  const press = (e: Event) => {
    const at = e.target as HTMLElement, go = at.closest<HTMLElement>('[data-open]');
    if (go) level(go.dataset.open!);
    else if (at.closest('[data-back]')) level(null);
    else if (at.closest('[data-theme-proxy]')) o.onTheme();
    else if (at.closest('[data-search]')) { menu(false); o.onSearch(); }
    else if (at.closest('a')) menu(false);
  };
  burger.addEventListener('click', () => menu(!sheet, true), on);

  /* ---- keys ---- */
  const links = (b: HTMLElement) => all('a', sectionOf(b));
  const keys = (e: KeyboardEvent) => {
    const at = document.activeElement as HTMLElement | null;
    if (e.key === 'Escape') {
      if (open) { const b = open, inside = header.contains(at); show(null); if (inside) b.focus({ preventScroll: true }); }
      else if (lang.classList.contains('is-open')) { languages(false); langButton.focus({ preventScroll: true }); }
      else if (sheet) { if ($('.msh__one', sheet)!.hidden) level(null); else menu(false, true); }
      return;
    }
    if (sheet && e.key === 'Tab') {
      // the bar stays above the sheet, so the ring runs through both
      const ring = [...all('a, button'), ...all('a, button', sheet)].filter((el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden');
      const i = ring.indexOf(at!), next = e.shiftKey ? (i <= 0 ? ring.length - 1 : i - 1) : (i + 1) % ring.length;
      e.preventDefault();
      ring[next]?.focus();
      return;
    }
    if (!at || !header.contains(at)) return;
    const entry = entries.indexOf(at), inPanel = open && sectionOf(open).contains(at);
    if (entry >= 0 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      const step = (e.key === 'ArrowRight') === (getComputedStyle(header).direction !== 'rtl') ? 1 : -1;
      const next = entries[(entry + step + entries.length) % entries.length];
      e.preventDefault();
      next.focus();
      if (open) show(groups.includes(next as HTMLButtonElement) ? (next as HTMLButtonElement) : null, true);
    } else if (groups.includes(at as HTMLButtonElement) && e.key === 'ArrowDown') {
      e.preventDefault();
      show(at as HTMLButtonElement, true);
      links(at)[0]?.focus();
    } else if (inPanel && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      const list = links(open!), i = list.indexOf(at) + (e.key === 'ArrowDown' ? 1 : -1);
      e.preventDefault();
      (i < 0 ? open! : list[Math.min(i, list.length - 1)]).focus();
    } else if (open && e.key === 'Tab') {
      const list = links(open);
      if (at === open && !e.shiftKey) { e.preventDefault(); list[0]?.focus(); }
      else if (inPanel && e.shiftKey && at === list[0]) { e.preventDefault(); open.focus(); }
      else if (inPanel && !e.shiftKey && at === list[list.length - 1]) { const next = entries[entries.indexOf(open) + 1]; e.preventDefault(); show(null); next?.focus(); }
    }
  };
  document.addEventListener('keydown', keys, on);
  document.addEventListener('pointerdown', (e) => {
    if (!(e.target instanceof Node)) return;
    if (!header.contains(e.target)) show(null);
    if (!lang.contains(e.target)) languages(false);
  }, on);

  /* ---- the ground the bar stands on ---- */
  // Over the closing block, which is dark in both themes, the bar is dark too.
  const end = document.querySelector('.end');
  let was = false;
  function ground() {
    const dark = !sheet && !!end && end.getBoundingClientRect().top < header.offsetHeight;
    if (dark === was) return;
    was = dark;
    header.classList.toggle('on-dark', dark);
    repaint();
  }
  ground();
  window.addEventListener('scroll', ground, { passive: true, signal: stop.signal });
  matchMedia('(min-width: 900px)').addEventListener('change', () => { show(null); menu(false); }, on);

  return () => { stop.abort(); clearTimeout(timer); themes.disconnect(); menu(false); };
}
