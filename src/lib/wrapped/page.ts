/* The /wrapped/ page in the browser: read the pasted answers, draw the picture, hand it over.
   Nothing typed or pasted leaves the page. The only event sent says how many answers went in.
   The words of the page's language come from the JSON the page carries (WrappedPage.astro). Everything a visitor can do
   is wrapped so that a failure says what to do next instead of breaking the page. */
import { add, share, understand, yearOf, type Answer, type Problem } from './answer';
import { drawWrapped, type Format, type Variant } from './index';
import type { Year } from './types';
import { listOf, type Words } from './words';

export interface PageData {
  lang: string; url: string; file: string; prompt: string; examples: string[]; sample: Year; words: Words;
  ui: Record<'pasteFirst' | Problem | 'added' | 'updated' | 'removed' | 'cleared' | 'copied' | 'copyBlocked' | 'saved' | 'saveFailed' | 'shareFailed' | 'imageCopied' | 'imageBlocked'
    | 'remove' | 'removeLabel' | 'partLabel' | 'yours' | 'example' | 'line' | 'subject', string>;
}

const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));

/* The faces a text needs: the Latin one always, the Arabic or Japanese one only when the text has those letters. Waiting
   for them before drawing keeps the picture from being drawn in a fallback face that the canvas would never redraw. */
const ARABIC = /[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff\ufb50-\ufdff\ufe70-\ufefc]/, KANA_HAN = /[\u3000-\u30ff\u3400-\u9fff\uf900-\ufaff\uff00-\uffef]/;
const loaded = new Map<string, Promise<unknown>>();
function facesFor(text: string) {
  const want = ['"wojciech-io"', ...(ARABIC.test(text) ? ['"wojciech-io Arabic"'] : []), ...(KANA_HAN.test(text) ? ['"wojciech-io Japanese"'] : [])];
  return Promise.all(want.flatMap((f) => [400, 500].map((w) => {
    const key = `${w} ${f}`;
    if (!loaded.has(key)) loaded.set(key, (document.fonts?.load(`${w} 40px ${f}`, text) ?? Promise.resolve()).catch(() => undefined));
    return loaded.get(key)!;
  })));
}
const textOf = (y: Year, w: Words) => [w.mine, w.withAi, w.myYear, w.best, w.typed, w.longest, w.skill, ...y.themes.map((t) => t.name), ...y.tools.map((t) => `${t.name} ${t.model ?? ''}`), ...Object.values(y.facts).map(String)].join(' ');

export function mount(root: HTMLElement) {
  const $ = <T extends HTMLElement>(s: string) => root.querySelector(s) as T;
  const data = JSON.parse(root.querySelector('script[data-w="data"]')?.textContent || 'null') as PageData | null;
  if (!data) return;
  const { ui, words } = data;
  const canvas = $<HTMLCanvasElement>('[data-w="canvas"]'), field = $<HTMLTextAreaElement>('[data-w="field"]'), about = $('[data-w="about"]');
  const error = $('[data-w="error"]'), status = $('[data-w="status"]'), tools = $('[data-w="tools"]'), list = $('[data-w="list"]');
  const acts = $('[data-w="acts"]'), result = $('[data-w="result"]');
  let answers: Answer[] = [], variant: Variant = 'map', format: Format = 'feed', dark = false, queued = 0;

  const year = (): Year => (answers.length ? yearOf(answers) : data.sample);
  const say = (s: string) => { status.textContent = ''; requestAnimationFrame(() => { status.textContent = s; }); };
  /* The description of the picture for screen readers sits in its own element: an aria-label on the canvas would be copied into error reports with every click. */
  const describe = (y: Year) => fill(answers.length ? ui.yours : ui.example, { year: y.year, themes: listOf(words, y.themes.map((t) => `${t.name} ${t.share}%`)) });

  const paint = (target: HTMLCanvasElement, y: Year, scale: number) => drawWrapped(target, y, { variant, format, dark, scale, words });
  const draw = () => {
    cancelAnimationFrame(queued);
    queued = requestAnimationFrame(async () => {
      const y = year();
      await facesFor(textOf(y, words));
      try { paint(canvas, y, 1); }
      catch (e) {
        /* a picture that cannot be drawn for this year falls back to the map, and the error goes to the log without the year */
        if (variant !== 'map') { try { drawWrapped(canvas, y, { variant: 'map', format, dark, scale: 1, words }); } catch { /* the example stays */ } }
        reportError(e);
      }
      about.textContent = describe(y);
      prepare();
      root.dataset.state = answers.length ? 'mine' : 'example';
      acts.hidden = !answers.length;
      root.dataset.ready = '1';
    });
  };
  /* Only the kind of error and where it happened is reported, never a message that could hold pasted words. */
  const reportError = (e: unknown) => {
    const err = new Error(`wrapped: drawing failed (${variant}, ${format}, ${(e as Error)?.name ?? 'Error'})`);
    try { window.dispatchEvent(new ErrorEvent('error', { error: err, message: err.message })); } catch { /* nothing to report to */ }
  };

  /* the picture to hand over is drawn again at one and a half times the size: sharp on a phone, light enough to send.
     It is made ahead, a moment after the last change, because Safari on a phone refuses to share once a tap is a few seconds old. */
  const render = async () => {
    const y = year(); await facesFor(textOf(y, words));
    const c = document.createElement('canvas'); paint(c, y, 1.5);
    return new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('The picture could not be made.'))), 'image/png'));
  };
  let ready: Promise<Blob> | null = null, soon = 0;
  const prepare = () => { ready = null; clearTimeout(soon); if (answers.length) soon = window.setTimeout(() => { ready = render(); ready.catch(() => { ready = null; }); }, 400); };
  const picture = () => ready ?? render();

  /* One row per answer. With two or more, a slider sets how much of the year each assistant had. */
  const showTools = () => {
    tools.hidden = !answers.length; list.replaceChildren();
    const many = answers.length > 1;
    answers.forEach((a, i) => {
      const row = document.createElement('li'), name = document.createElement('span'), out = document.createElement('output'), remove = document.createElement('button');
      name.className = 'wr-list__n'; name.textContent = a.tool; out.textContent = `${a.weight}%`;
      remove.type = 'button'; remove.className = 'wr-link'; remove.textContent = ui.remove; remove.setAttribute('aria-label', fill(ui.removeLabel, { tool: a.tool }));
      const input = document.createElement('input');
      input.type = 'range'; input.min = '5'; input.max = '95'; input.step = '1'; input.value = String(a.weight); input.hidden = !many;
      input.setAttribute('aria-label', fill(ui.partLabel, { tool: a.tool })); input.setAttribute('aria-valuetext', `${a.weight}%`);
      input.addEventListener('input', () => {
        const next = share(answers.map((x) => x.weight), i, Number(input.value));
        answers = answers.map((x, k) => ({ ...x, weight: next[k] }));
        list.querySelectorAll('li').forEach((li, k) => { const r = li.querySelector('input'); if (!r) return; if (k !== i) r.value = String(next[k]); const o = li.querySelector('output'); if (o) o.textContent = `${next[k]}%`; r.setAttribute('aria-valuetext', `${next[k]}%`); });
        draw();
      });
      remove.addEventListener('click', () => {
        const left = answers.filter((_, k) => k !== i), w = left.length > 1 ? share(left.map((x) => x.weight), 0, left[0].weight) : [100];
        answers = left.map((x, k) => ({ ...x, weight: w[k] }));
        showTools(); draw(); say(fill(ui.removed, { tool: a.tool })); field.focus();
      });
      row.append(name, input, out, remove); list.append(row);
    });
  };

  const fail = (s: string) => { error.textContent = s; field.setAttribute('aria-invalid', 'true'); field.focus(); };
  const take = () => {
    error.textContent = ''; field.removeAttribute('aria-invalid');
    let found: Answer[] = [], problem: Problem | undefined;
    try { ({ answers: found, problem } = understand(field.value, data.examples)); } catch { problem = 'broken'; }
    if (!found.length) return fail(problem === 'empty' ? ui.pasteFirst : ui[problem ?? 'nothing']);
    const before = answers.length;
    for (const a of found) answers = add(answers, { ...a, weight: answers.length ? 0 : 100 });
    if (answers.length === 1) answers = [{ ...answers[0], weight: 100 }];
    field.value = ''; showTools(); draw();
    /* the analytics module loads only after consent, in ConsentAnalytics: the page hands it the count and nothing else */
    window.dispatchEvent(new CustomEvent('wio:wrapped-made', { detail: { answers: answers.length } }));
    const names = found.map((a) => a.tool);
    const joined = listOf(words, names, true);
    say(answers.length > before ? fill(ui.added, { tools: joined }) : fill(ui.updated, { tool: found[0].tool }));
    if (result.getBoundingClientRect().top > innerHeight * 0.5) result.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  };

  $('[data-w="make"]').addEventListener('click', take);
  /* a paste that holds an answer makes the picture at once; anything else waits for the button, so the message comes when asked */
  field.addEventListener('paste', () => setTimeout(() => { try { if (understand(field.value, data.examples).answers.length) take(); } catch { /* the button still works */ } }, 0));
  $('[data-w="reset"]').addEventListener('click', () => { answers = []; showTools(); draw(); say(ui.cleared); field.focus(); });

  $('[data-w="copy"]').addEventListener('click', async () => {
    try { if (!navigator.clipboard?.writeText) throw new Error('no clipboard'); await navigator.clipboard.writeText(data.prompt); say(ui.copied); }
    catch { const box = $<HTMLDetailsElement>('[data-w="prompt"]'); box.open = true; say(ui.copyBlocked); const pre = box.querySelector('pre'); if (pre) { pre.focus(); const r = document.createRange(); r.selectNodeContents(pre); const sel = getSelection(); sel?.removeAllRanges(); sel?.addRange(r); } }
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
    /* the browser may bring back the choice of an earlier visit */
    if (input.checked) {
      if (input.name === 'w-variant') variant = input.value as Variant;
      if (input.name === 'w-format') { format = input.value as Format; root.dataset.format = format; }
    }
    input.addEventListener('change', () => {
      if (input.name === 'w-variant') variant = input.value as Variant;
      if (input.name === 'w-format') { format = input.value as Format; root.dataset.format = format; }
      if (input.name === 'w-theme') { dark = input.value === 'dark'; chosen = true; }
      draw();
    });
  }

  $('[data-w="download"]').addEventListener('click', async () => {
    try {
      const url = URL.createObjectURL(await picture()), a = document.createElement('a');
      a.href = url; a.download = data.file; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60_000); say(ui.saved);
    } catch { say(ui.saveFailed); }
  });

  /* Phones can hand the picture itself to WhatsApp, LinkedIn or mail. Computers get the picture on the clipboard. */
  const send = $('[data-w="share"]'), copyImage = $('[data-w="copy-image"]'), line = fill(ui.line, { url: data.url });
  let canSendFiles = false;
  try { canSendFiles = !!navigator.canShare?.({ files: [new File([new Blob()], data.file, { type: 'image/png' })] }); } catch { canSendFiles = false; }
  send.hidden = !canSendFiles;
  copyImage.hidden = !(typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) || canSendFiles;
  send.addEventListener('click', async () => {
    try { await navigator.share({ files: [new File([await picture()], data.file, { type: 'image/png' })], text: line }); }
    catch (e) { if ((e as Error)?.name !== 'AbortError') say(ui.shareFailed); }
  });
  copyImage.addEventListener('click', async () => {
    try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': picture() })]); say(ui.imageCopied); }
    catch { say(ui.imageBlocked); }
  });
  $<HTMLAnchorElement>('[data-w="linkedin"]').href = `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(line)}`;
  $<HTMLAnchorElement>('[data-w="whatsapp"]').href = `https://wa.me/?text=${encodeURIComponent(line)}`;
  $<HTMLAnchorElement>('[data-w="mail"]').href = `mailto:?subject=${encodeURIComponent(fill(ui.subject, { year: data.sample.year }))}&body=${encodeURIComponent(line)}`;

  draw();
}

