/* Step 4 of /wrapped/: add your picture to the gallery, if you want to. Shown only once the picture is yours.
   It sends the picture's own data and nothing else: the list under "What is sent" is built from the very object that
   goes out, so what the visitor reads is what leaves. The pasted answer and the four small facts other than the longest
   chat never leave the page. The delete code comes back once and is kept in this browser only. */
import { GALLERY, REASONS, checkEntry, entryOf, type Entry } from './gallery';
import { STORE, kept } from './gallery-page';
import type { Format, Variant } from './index';
import type { Year } from './types';

export interface Current { mine: boolean; year: Year; variant: Variant; format: Format; dark: boolean }

const ERRORS: Record<string, string> = {
  consent: 'Tick the box first.',
  duplicate: 'This picture is already with me. One copy is enough.',
  closed: 'The gallery is not taking pictures right now.',
  ended: 'The gallery has closed. Your picture is still yours to save and share.',
  full: 'Too many pictures wait for a look. Try again in a day or two.',
  'rate-limited': 'That is the most pictures one connection can send in a day. Try again tomorrow.',
};
const LATER = 'Sending did not work just now. Try again in a few minutes.';

export function mountSend(root: HTMLElement, current: () => Current) {
  const $ = <T extends HTMLElement>(s: string) => root.querySelector(s) as T;
  const box = $('[data-w="gallery"]'), preview = $('[data-w="g-preview"]'), consent = $<HTMLInputElement>('[data-w="g-consent"]');
  const send = $<HTMLButtonElement>('[data-w="g-send"]'), error = $('[data-w="g-error"]'), form = $('[data-w="g-form"]');
  const done = $('[data-w="g-done"]'), code = $<HTMLInputElement>('[data-w="g-code"]'), yours = $('[data-w="g-yours"]');
  const status = $('[data-w="status"]');
  if (!box) return { update: () => undefined };
  const say = (s: string) => { status.textContent = ''; requestAnimationFrame(() => { status.textContent = s; }); };
  let entry: Entry | null = null, busy = false, checkMsg = '', sendMsg = '';
  const showError = () => { error.textContent = sendMsg || checkMsg; };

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
      ...row('Topics', entry.themes.map((t) => `${t.name} ${t.share}%`).join(', ')),
      ...row('Assistants', entry.tools.map((t) => `${t.name} ${t.share}%`).join(', ')),
      ...(entry.threadDays ? row('Longest chat', `${entry.threadDays} days`) : []),
      ...row('Picture', `${c.variant[0].toUpperCase()}${c.variant.slice(1)}, ${c.format === 'story' ? 'story' : 'post'}, ${c.dark ? 'dark' : 'light'}`),
    );
    checkMsg = check.ok ? '' : check.topic ? `“${check.topic}”: ${REASONS[check.reason]}` : REASONS[check.reason];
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
      const body = (await res.json().catch(() => ({}))) as { id?: string; deleteCode?: string; error?: string; message?: string; topic?: string };
      if (res.status === 201 && body.id && body.deleteCode) {
        try { localStorage.setItem(STORE, JSON.stringify({ id: body.id, code: body.deleteCode })); } catch { /* private mode: the code on screen still works */ }
        code.value = body.deleteCode;
        form.hidden = true; done.hidden = false; showKept();
        /* ConsentAnalytics counts it after consent, with no properties; the analytics module stays out of this page */
        window.dispatchEvent(new CustomEvent('wio:wrapped-gallery-sent'));
        say('Sent. Your delete code is on screen. Copy it now.');
        code.focus(); code.select();
        return;
      }
      sendMsg = body.error === 'refused' && body.message ? (body.topic ? `“${body.topic}”: ${body.message}` : body.message) : ERRORS[body.error ?? ''] ?? LATER;
    } catch {
      sendMsg = LATER;
    } finally {
      showError();
      busy = false;
      if (!done.hidden) return;
      send.disabled = !entry || !consent.checked;
    }
  });

  $('[data-w="g-copy"]').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(code.value); say('Delete code copied.'); }
    catch { code.focus(); code.select(); say('Copying was blocked. The code is selected: copy it by hand.'); }
  });

  $('[data-w="g-delete"]').addEventListener('click', async () => {
    const k = kept();
    if (!k) return showKept();
    const out = $('[data-w="g-deleted"]');
    try {
      const res = await fetch('/api/wrapped/delete', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: k.code }) });
      if (!res.ok) throw new Error(String(res.status));
      localStorage.removeItem(STORE);
      out.textContent = 'Deleted. Your picture is gone from the gallery.';
      done.hidden = true; form.hidden = false; consent.checked = false; update();
    } catch {
      out.textContent = 'Deleting did not work just now. Try again in a minute.';
    }
  });

  update();
  return { update };
}
