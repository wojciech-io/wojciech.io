// What the table of marks does when it is touched. The line and the column of a mark light up and its number is read out,
// a phone shows one group of jobs at a time, and the points can be switched on next to the marks.
export function wire(root: HTMLElement) {
  if (root.dataset.wired) return; root.dataset.wired = '1';
  const say = root.querySelector<HTMLElement>('[data-gx-say]'); const rest = say?.textContent ?? '';
  const clear = () => { if (!root.dataset.on) return; root.querySelectorAll('.is-x').forEach((c) => c.classList.remove('is-x')); delete root.dataset.on; if (say) say.textContent = rest; };
  root.addEventListener('pointerover', (e) => {
    const c = (e.target as Element).closest<HTMLElement>('td[data-j]'); if (!c || !root.contains(c)) { clear(); return; }
    if (c.classList.contains('is-x') && c.parentElement?.classList.contains('is-x')) return;
    clear(); c.parentElement?.classList.add('is-x'); root.querySelectorAll(`[data-j="${c.dataset.j}"]`).forEach((x) => x.classList.add('is-x')); root.dataset.on = '1';
    if (say && c.dataset.say) say.textContent = c.dataset.say;
  });
  root.addEventListener('pointerleave', clear);
  root.addEventListener('click', (e) => {
    const t = e.target as Element; const g = t.closest<HTMLButtonElement>('[data-gx-g]'); const p = t.closest<HTMLButtonElement>('[data-gx-pts]');
    if (g) { root.dataset.g = g.dataset.gxG; root.querySelectorAll('[data-gx-g]').forEach((b) => b.setAttribute('aria-pressed', String(b === g))); }
    if (p) p.setAttribute('aria-pressed', String(root.classList.toggle('is-pts')));
  });
}
