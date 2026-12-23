/** What React does for the apps section on the Home (apps.tsx), for the same markup on an Astro page: tabs, approve, undo. */
const show = (el: Element, on: boolean) => {
  el.classList.toggle('aw-on', on);
  el.classList.toggle('aw-off', !on);
  el.setAttribute('aria-hidden', String(!on));
  el.toggleAttribute('inert', !on);
};

export function startHomeApps(box: HTMLElement): void {
  if (box.dataset.live !== undefined) return;
  box.dataset.live = '';
  const tabs = [...box.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const rows = ['.aw-desc', '.aw-ui', '.aw-strip'].map((s) => [...box.querySelectorAll(s)]);

  const pick = (n: number) => {
    box.classList.add('is-picked');
    tabs.forEach((t, i) => { t.setAttribute('aria-selected', String(i === n)); t.tabIndex = i === n ? 0 : -1; });
    for (const row of rows) row.forEach((el, i) => show(el, i === n));
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => pick(i));
    tab.addEventListener('keydown', (e) => {
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      const n = (i + (getComputedStyle(tab).direction === 'rtl' ? -step : step) + tabs.length) % tabs.length;
      pick(n);
      tabs[n].focus();
    });
  });

  box.querySelectorAll<HTMLElement>('.aw-ui').forEach((ui, i) => {
    const win = ui.querySelector<HTMLElement>('.aw-win');
    const go = ui.querySelector<HTMLButtonElement>('.aw-btn');
    const done = ui.querySelector<HTMLElement>('.aw-done');
    const undo = done?.querySelector('button');
    const status = ui.querySelector('[role="status"]');
    if (!win || !go || !done || !undo) return;
    const set = (ok: boolean) => {
      win.classList.toggle('is-ok', ok);
      rows[2][i]?.classList.toggle('is-ok', ok);
      // both states of every text are in the markup; the one that is not true now is hidden from everyone
      win.querySelectorAll('.aw-two').forEach((two) => {
        if (two.firstElementChild?.tagName !== 'SPAN') return;
        two.firstElementChild.setAttribute('aria-hidden', String(ok));
        two.lastElementChild?.setAttribute('aria-hidden', String(!ok));
      });
      go.setAttribute('aria-hidden', String(ok));
      go.tabIndex = ok ? -1 : 0;
      done.setAttribute('aria-hidden', String(!ok));
      undo.tabIndex = ok ? 0 : -1;
      if (status) status.textContent = ok ? (win.querySelector('.aw-rule > :last-child > :last-child')?.textContent ?? '') : '';
      // the pressed button leaves, so the keyboard goes on to the one that takes its place
      requestAnimationFrame(() => (ok ? undo : go).focus({ preventScroll: true }));
    };
    go.addEventListener('click', () => set(true));
    undo.addEventListener('click', () => set(false));
  });

  // the first scene waits, undrawn, until the section is on screen
  if (box.dataset.wait === undefined) return;
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    delete box.dataset.wait;
    io.disconnect();
  }, { rootMargin: '0px 0px -25% 0px' });
  io.observe(box);
}
