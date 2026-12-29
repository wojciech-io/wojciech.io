/** What React does for the apps section on the Home (app-cards.tsx), for the same markup on an Astro page:
    as a row to swipe, the mark under the cards follows the card in view. The rest of the section is links and CSS. */
export function startHomeApps(box: HTMLElement): void {
  if (box.dataset.live !== undefined) return;
  box.dataset.live = '';
  const rail = box.querySelector<HTMLElement>('.apc__ts');
  const dots = [...box.querySelectorAll<HTMLElement>('.apc__dots i')];
  if (!rail || rail.children.length < 2) return;
  rail.addEventListener('scroll', () => {
    if (rail.scrollWidth <= rail.clientWidth + 1) return;
    const a = rail.children[0] as HTMLElement, b = rail.children[1] as HTMLElement;
    const at = Math.abs(rail.scrollLeft), end = rail.scrollWidth - rail.clientWidth, last = dots.length - 1;
    const k = at >= end - 2 ? last : Math.max(0, Math.min(last, Math.round(at / (Math.abs(b.offsetLeft - a.offsetLeft) || 1))));
    dots.forEach((d, i) => d.toggleAttribute('data-on', i === k));
  }, { passive: true });
}
