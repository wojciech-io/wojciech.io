/* Step 4 of /wrapped/: add your picture to the gallery, if you want to. Shown only once the picture is yours.
   It sends the picture's own data and nothing else. The list under "What is sent" is built from the object that goes
   out and names the topics with their shares, the assistants, the longest chat and how the picture is drawn. Each
   topic's depth (1 to 4) and the assistant behind it go along too, because the picture needs them to be drawn again;
   the list does not name them. The pasted answer, the persona, the AI age and the three other small facts (best question,
   most typed request, new skill) never leave the page. The delete code comes back once and is kept in this browser only. */
import { GALLERY, checkEntry, entryOf, type Entry } from './gallery';
import { STORE, kept } from './gallery-page';
import type { GalleryWords } from './gallery-words';
import type { Format, Variant } from './index';
import type { Year } from './types';
import { daysIn, type Words } from './words';

export interface Current { mine: boolean; year: Year; variant: Variant; format: Format; dark: boolean }

export function mountSend(root: HTMLElement, current: () => Current, say: (s: string) => void, words: Words, g: GalleryWords) {
  const $ = <T extends HTMLElement>(s: string) => root.querySelector(s) as T;
  const box = $('[data-w="gallery"]'), preview = $('[data-w="g-preview"]'), consent = $<HTMLInputElement>('[data-w="g-consent"]');
  const send = $<HTMLButtonElement>('[data-w="g-send"]'), error = $('[data-w="g-error"]'), form = $('[data-w="g-form"]');
  const done = $('[data-w="g-done"]'), code = $<HTMLInputElement>('[data-w="g-code"]'), yours = $('[data-w="g-yours"]');
  if (!box) return { update: () => undefined };
  let entry: Entry | null = null, busy = false, checkMsg = '', sendMsg = '';
  const showError = () => { error.textContent = sendMsg || checkMsg; };
  const refusal = (reason: keyof GalleryWords['reasons'], topic?: string) => (topic ? g.refusal.replace('{topic}', () => topic).replace('{reason}', () => g.reasons[reason]) : g.reasons[reason]);

  const row = (term: string, value: string) => {
    const dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = term; dd.textContent = value;
    return [dt, dd];
  };

  /* The kept code of a picture sent earlier from this browser: say so, and offer to delete it. */
  const showKept = () => {
    const k = kept();
    yours.hidden = !k;
    if (k) yours.querySelector('[data-w="g-id"]')!.textContent = k.id;
  };

  const update = () => {
    const c = current();
    box.hidden = !c.mine;
    showKept();
    if (!c.mine || busy) return;
    entry = entryOf(c.year, { variant: c.variant, format: c.format, dark: c.dark });
    const check = checkEntry(entry);
    preview.replaceChildren(
      ...row(g.topics, entry.themes.map((t) => `${t.name} ${t.share}%`).join(', ')),
      ...row(g.assistants, entry.tools.map((t) => `${t.name} ${t.share}%`).join(', ')),
      ...(entry.threadDays ? row(g.longest, daysIn(words, entry.threadDays)) : []),
      ...row(g.picture, [g.variants[c.variant], g.formats[c.format], c.dark ? g.tones.dark : g.tones.light].join(', ')),
    );
    checkMsg = check.ok ? '' : refusal(check.reason, check.topic);
    if (!check.ok) entry = null;
    sendMsg = ''; showError();
    send.disabled = !entry || !consent.checked;
  };

  consent.addEventListener('change', () => { send.disabled = !entry || !consent.checked; });

  send.addEventListener('click', async () => {
    if (!entry || !consent.checked || busy) return;
    busy = true; send.disabled = true; sendMsg = ''; showError();
    try {
      const res = await fetch('/api/wrapped/send', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ entry, consent: true, consentVersion: GALLERY.consentVersion }),
      });
      const body = (await res.json().catch(() => ({}))) as { id?: string; deleteCode?: string; error?: string; reason?: string; topic?: string };
      if (res.status === 201 && body.id && body.deleteCode) {
        try { localStorage.setItem(STORE, JSON.stringify({ id: body.id, code: body.deleteCode })); } catch { /* private mode: the code on screen still works */ }
        code.value = body.deleteCode;
        form.hidden = true; done.hidden = false; showKept();
        /* ConsentAnalytics counts it after consent, with no properties; the analytics module stays out of this page */
        window.dispatchEvent(new CustomEvent('wio:wrapped-gallery-sent'));
        say(g.sent);
        code.focus(); code.select();
        return;
      }
      sendMsg = body.error === 'refused' && body.reason && Object.hasOwn(g.reasons, body.reason) ? refusal(body.reason as keyof GalleryWords['reasons'], body.topic)
        : g.errors[(body.error ?? '') as keyof GalleryWords['errors']] ?? g.errors.later;
    } catch {
      sendMsg = g.errors.later;
    } finally {
      showError();
      busy = false;
      if (!done.hidden) return;
      send.disabled = !entry || !consent.checked;
    }
  });

  $('[data-w="g-copy"]').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(code.value); say(g.copied); }
    catch { code.focus(); code.select(); say(g.copyBlocked); }
  });

  $('[data-w="g-delete"]').addEventListener('click', async () => {
    const k = kept();
    if (!k) return showKept();
    const out = $('[data-w="g-deleted"]');
    try {
      const res = await fetch('/api/wrapped/delete', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: k.code }) });
      if (!res.ok) throw new Error(String(res.status));
      localStorage.removeItem(STORE);
      out.textContent = g.deleted;
      done.hidden = true; form.hidden = false; consent.checked = false; update();
    } catch {
      out.textContent = g.deleteFailed;
    }
  });

  update();
  return { update };
}
