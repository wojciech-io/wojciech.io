/* The /wrapped/ page in the browser: read the pasted answers, draw the picture, hand it over.
   Nothing typed or pasted leaves the page. The only event sent says how many answers went in. Step 4, the gallery,
   sends the picture's own data only when the visitor ticks the box and presses Send (gallery-send.ts). */
import { PROMPT, add, read, share, yearOf, type Answer } from './answer';
import { drawWrapped, type Format, type Variant } from './index';
import { mountSend } from './gallery-send';
import { SAMPLE } from './sample';
import type { Year } from './types';

const SITE = 'https://wojciech.io/wrapped/';
const LINE = `My 2026 with AI, drawn from my own chats. Make yours: ${SITE}`;
const FILE = 'my-2026-with-ai.png';

export function mount(root: HTMLElement) {
  const $ = <T extends HTMLElement>(s: string) => root.querySelector(s) as T;
  const canvas = $<HTMLCanvasElement>('[data-w="canvas"]'), field = $<HTMLTextAreaElement>('[data-w="field"]');
  const error = $('[data-w="error"]'), status = $('[data-w="status"]'), tools = $('[data-w="tools"]'), list = $('[data-w="list"]');
  const acts = $('[data-w="acts"]'), result = $('[data-w="result"]');
  let answers: Answer[] = [], variant: Variant = 'map', format: Format = 'feed', dark = false, queued = 0;

  const fonts = Promise.all([400, 500].map((w) => document.fonts.load(`${w} 40px wojciech-io`))).catch(() => undefined);
  const year = (): Year => (answers.length ? yearOf(answers) : SAMPLE);
  const say = (s: string) => { status.textContent = ''; requestAnimationFrame(() => { status.textContent = s; }); };
  const describe = (y: Year) => `${answers.length ? 'Your' : 'Example'} ${y.year} with AI: ${y.themes.map((t) => `${t.name} ${t.share}%`).join(', ')}.`;

  const draw = () => {
    cancelAnimationFrame(queued);
    queued = requestAnimationFrame(async () => {
      await fonts; const y = year();
      drawWrapped(canvas, y, { variant, format, dark, scale: 1 });
      canvas.setAttribute('aria-label', describe(y));
      root.dataset.state = answers.length ? 'mine' : 'example';
      acts.hidden = !answers.length;
      gallery.update();
      root.dataset.ready = '1';
    });
  };

  /* the picture to hand over is drawn again at one and a half times the size: sharp on a phone, light enough to send */
  const picture = async () => {
    await fonts; const c = document.createElement('canvas');
    drawWrapped(c, year(), { variant, format, dark, scale: 1.5 });
    return new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('The picture could not be made.'))), 'image/png'));
  };

  /* One row per answer. With two or more, a slider sets how much of the year each assistant had. */
  const showTools = () => {
    tools.hidden = !answers.length; list.replaceChildren();
    const many = answers.length > 1;
    answers.forEach((a, i) => {
      const row = document.createElement('li'), name = document.createElement('span'), out = document.createElement('output'), remove = document.createElement('button');
      name.className = 'wr-list__n'; name.textContent = a.tool; out.textContent = `${a.weight}%`;
      remove.type = 'button'; remove.className = 'wr-link'; remove.textContent = 'Remove'; remove.setAttribute('aria-label', `Remove the ${a.tool} answer`);
      const input = document.createElement('input');
      Object.assign(input, { type: 'range', min: '5', max: '95', step: '1', value: String(a.weight), hidden: !many });
      input.setAttribute('aria-label', `${a.tool}, part of the year`); input.setAttribute('aria-valuetext', `${a.weight}%`);
      input.addEventListener('input', () => {
        const next = share(answers.map((x) => x.weight), i, Number(input.value));
        answers = answers.map((x, k) => ({ ...x, weight: next[k] }));
        list.querySelectorAll('li').forEach((li, k) => { const r = li.querySelector('input')!; if (k !== i) r.value = String(next[k]); li.querySelector('output')!.textContent = `${next[k]}%`; r.setAttribute('aria-valuetext', `${next[k]}%`); });
        draw();
      });
      remove.addEventListener('click', () => {
        const left = answers.filter((_, k) => k !== i), w = left.length > 1 ? share(left.map((x) => x.weight), 0, left[0].weight) : [100];
        answers = left.map((x, k) => ({ ...x, weight: w[k] }));
        showTools(); draw(); say(`${a.tool} removed.`); field.focus();
      });
      row.append(name, input, out, remove); list.append(row);
    });
  };

  const fail = (s: string) => { error.textContent = s; field.setAttribute('aria-invalid', 'true'); field.focus(); };
  const take = () => {
    error.textContent = ''; field.removeAttribute('aria-invalid');
    if (!field.value.trim()) return fail('Paste the answer first.');
    let found: Answer[] = [];
    try { found = read(field.value); } catch { found = []; }
    if (!found.length) return fail('No answer found in that text. Paste the whole reply, with the part in curly brackets.');
    const before = answers.length;
    for (const a of found) answers = add(answers, { ...a, weight: answers.length ? 0 : 100 });
    if (answers.length === 1) answers = [{ ...answers[0], weight: 100 }];
    field.value = ''; showTools(); draw();
    /* the analytics module loads only after consent, in ConsentAnalytics: the page hands it the count and nothing else */
    window.dispatchEvent(new CustomEvent('wio:wrapped-made', { detail: { answers: answers.length } }));
    say(answers.length > before ? `Added ${found.map((a) => a.tool).join(' and ')}. Your picture is ready.` : `${found[0].tool} updated.`);
    if (result.getBoundingClientRect().top > innerHeight * 0.5) result.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  };

  $('[data-w="make"]').addEventListener('click', take);
  field.addEventListener('paste', () => setTimeout(() => { if (read(field.value).length) take(); }, 0));
  $('[data-w="reset"]').addEventListener('click', () => { answers = []; showTools(); draw(); say('Cleared. The example is back.'); field.focus(); });

  $('[data-w="copy"]').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(PROMPT); say('Prompt copied. Paste it into your AI chat.'); }
    catch { $<HTMLDetailsElement>('[data-w="prompt"]').open = true; say('Copying was blocked. The prompt is open below: select it and copy.'); }
  });

  /* Until the visitor picks a theme for the picture, it follows the site's: a light card on a dark page glares. */
  let chosen = false;
  const follow = () => {
    dark = document.documentElement.dataset.theme === 'dark';
    const radio = root.querySelector<HTMLInputElement>(`input[name="w-theme"][value="${dark ? 'dark' : 'light'}"]`);
    if (radio) radio.checked = true;
  };
  follow();
  const watch = new MutationObserver(() => {
    if (!root.isConnected) return watch.disconnect();
    if (!chosen) { follow(); draw(); }
  });
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  for (const input of root.querySelectorAll<HTMLInputElement>('input[name="w-variant"], input[name="w-format"], input[name="w-theme"]')) {
    input.addEventListener('change', () => {
      if (input.name === 'w-variant') variant = input.value as Variant;
      if (input.name === 'w-format') { format = input.value as Format; root.dataset.format = format; }
      if (input.name === 'w-theme') { dark = input.value === 'dark'; chosen = true; }
      draw();
    });
  }

  $('[data-w="download"]').addEventListener('click', async () => {
    const url = URL.createObjectURL(await picture()), a = document.createElement('a');
    a.href = url; a.download = FILE; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000); say('Picture saved.');
  });

  /* Phones can hand the picture itself to WhatsApp, LinkedIn or mail. Computers get the picture on the clipboard. */
  const send = $('[data-w="share"]'), copyImage = $('[data-w="copy-image"]');
  const probe = new File([new Blob()], FILE, { type: 'image/png' });
  send.hidden = !(navigator.canShare && navigator.canShare({ files: [probe] }));
  copyImage.hidden = !(typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) || !send.hidden;
  send.addEventListener('click', async () => {
    try { await navigator.share({ files: [new File([await picture()], FILE, { type: 'image/png' })], text: LINE }); }
    catch (e) { if ((e as Error).name !== 'AbortError') say('Sharing did not work here. Save the picture instead.'); }
  });
  copyImage.addEventListener('click', async () => {
    try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': picture() })]); say('Picture copied. Paste it into a post or a message.'); }
    catch { say('Copying the picture was blocked. Save it instead.'); }
  });
  $<HTMLAnchorElement>('[data-w="linkedin"]').href = `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(LINE)}`;
  $<HTMLAnchorElement>('[data-w="whatsapp"]').href = `https://wa.me/?text=${encodeURIComponent(LINE)}`;
  $<HTMLAnchorElement>('[data-w="mail"]').href = `mailto:?subject=${encodeURIComponent('My 2026 with AI')}&body=${encodeURIComponent(LINE)}`;

  const gallery = mountSend(root, () => ({ mine: answers.length > 0, year: year(), variant, format, dark }));
  draw();
}
