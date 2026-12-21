/* /wrapped/gallery/ in the browser. The server already put every picture in as a list of its topics; this draws each
   picture when it comes into view, redraws them for the chosen kind of picture and the site theme, and sends reports
   and deletes. Nothing is sent unless someone presses Report or Delete. */
import { drawWrapped, type Variant } from './index';
import { describeEntry, isDeleteCode, yearOfEntry, type Entry } from './gallery';

type Choice = 'sent' | Variant;

export function mountGallery(root: HTMLElement) {
  let entries: { id: string; entry: Entry }[] = [];
  try { entries = JSON.parse(root.querySelector('[data-gallery-data]')?.textContent || '[]'); } catch { entries = []; }
  const byId = new Map(entries.map((x) => [x.id, x.entry]));
  const status = root.querySelector<HTMLElement>('[data-gallery-status]')!;
  const say = (s: string) => { status.textContent = ''; requestAnimationFrame(() => { status.textContent = s; }); };
  const fonts = Promise.all([400, 500].map((w) => document.fonts.load(`${w} 40px wojciech-io`))).catch(() => undefined);
  let choice: Choice = 'sent';
  const drawn = new Set<HTMLElement>();
  const dark = () => document.documentElement.dataset.theme === 'dark';

  const draw = async (item: HTMLElement) => {
    const entry = byId.get(item.dataset.id || ''), figure = item.querySelector<HTMLElement>('.wg-pic');
    if (!entry || !figure) return;
    await fonts;
    let canvas = figure.querySelector('canvas');
    if (!canvas) { canvas = document.createElement('canvas'); canvas.setAttribute('role', 'img'); figure.prepend(canvas); }
    /* half the picture's size: sharp in a column a third of the page wide, light enough for a page of them */
    drawWrapped(canvas, yearOfEntry(entry), { variant: choice === 'sent' ? entry.variant : choice, format: entry.format, dark: dark(), scale: 0.5 });
    canvas.setAttribute('aria-label', describeEntry(entry));
    figure.dataset.drawn = '1'; drawn.add(item);
  };

  const seen = new IntersectionObserver((list) => {
    for (const e of list) if (e.isIntersecting) { seen.unobserve(e.target); void draw(e.target as HTMLElement); }
  }, { rootMargin: '600px 0px' });
  root.querySelectorAll<HTMLElement>('.wg-item').forEach((item) => seen.observe(item));
  const redraw = () => drawn.forEach((item) => void draw(item));

  root.querySelectorAll<HTMLInputElement>('input[name="wg-variant"]').forEach((input) => input.addEventListener('change', () => { choice = input.value as Choice; redraw(); }));
  const watch = new MutationObserver(() => { if (!root.isConnected) { watch.disconnect(); seen.disconnect(); } else redraw(); });
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  const post = (path: string, body: unknown) => fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

  root.addEventListener('click', async (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-report]');
    if (!button) return;
    button.disabled = true;
    try {
      const res = await post('/api/wrapped/report', { id: button.dataset.report });
      if (!res.ok) throw new Error(String(res.status));
      const item = button.closest<HTMLElement>('.wg-item')!;
      item.replaceChildren(Object.assign(document.createElement('p'), { className: 'wg-gone', textContent: 'Thanks. This picture is hidden until I have looked at it again.' }));
      say('Picture reported and hidden.');
    } catch {
      button.disabled = false; say('The report did not go through. Try again in a minute.');
    }
  });

  const form = root.querySelector<HTMLFormElement>('[data-gallery-delete]');
  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const field = form.querySelector<HTMLInputElement>('input')!, out = form.querySelector<HTMLElement>('[data-gallery-delete-out]')!;
    const code = field.value.trim();
    if (!isDeleteCode(code)) { out.textContent = 'That is not a delete code. It is 43 letters, numbers, dashes and underscores.'; field.focus(); return; }
    try {
      const res = await post('/api/wrapped/delete', { code });
      const body = (await res.json().catch(() => ({}))) as { deleted?: boolean };
      if (!res.ok) throw new Error(String(res.status));
      out.textContent = body.deleted ? 'Deleted. Your picture is gone from the gallery.' : 'No picture has this code. It may be deleted already.';
      if (body.deleted) { field.value = ''; if (kept()?.code === code) localStorage.removeItem(STORE); }
    } catch {
      out.textContent = 'Deleting did not work just now. Try again in a minute.';
    }
  });
}

/* Where /wrapped/ keeps the sender's code in their own browser, so that browser can delete without typing it. */
export const STORE = 'wrapped-gallery';
export const kept = (): { id: string; code: string } | null => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE) || 'null') as { id?: unknown; code?: unknown } | null;
    return v && typeof v.id === 'string' && isDeleteCode(v.code) ? { id: v.id, code: v.code } : null;
  } catch { return null; }
};
