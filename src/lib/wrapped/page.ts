/* The /wrapped/ page in the browser: read the pasted answers, draw the picture, hand it over.
   Nothing typed or pasted leaves the page. The only event sent says how many answers went in.
   The words of the page's language come from the JSON the page carries (WrappedPage.astro). Everything a visitor can do
   is wrapped so that a failure says what to do next instead of breaking the page. */
import { add, share, understand, yearOf, type Answer, type Problem } from './answer';
import { CARDS, cardText, cardsOf, drawCard, type CardId } from './cards';
import { FORMATS, drawWrapped, type Format, type Variant } from './index';
import { aiAge, type PersonaId } from './persona';
import { createShow, type ShowText } from './show';
import type { Year } from './types';
import { listOf, type Words } from './words';

export interface PageData {
  lang: string; url: string; file: string; prompt: string; examples: string[]; sample: Year; words: Words;
  ui: Record<'pasteFirst' | Problem | 'added' | 'updated' | 'removed' | 'cleared' | 'copied' | 'opened' | 'copiedFor' | 'pasteHere' | 'clipboardEmpty' | 'copyBlocked'
    | 'saved' | 'saveFailed' | 'shareFailed' | 'imageCopied' | 'imageBlocked'
    | 'remove' | 'removeLabel' | 'partLabel' | 'yours' | 'example' | 'line' | 'subject' | 'personaLine', string>;
  show: ShowText;
}

/* The picture in the frame: one of the three, or one card of the set. */
type Shown = Variant | CardId;
const isCard = (v: Shown): v is CardId => (CARDS as readonly string[]).includes(v);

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
const textOf = (y: Year, w: Words) => [w.mine, w.withAi, w.myYear, w.best, w.typed, w.longest, w.skill, w.quote, w.age, Object.values(w.days).join(' '), y.persona ? w.personas[y.persona.id] : '', ...y.themes.map((t) => t.name), ...y.tools.map((t) => `${t.name} ${t.model ?? ''}`), ...Object.values(y.facts).map(String)].join(' ');

export function mount(root: HTMLElement) {
  const $ = <T extends HTMLElement>(s: string) => root.querySelector(s) as T;
  const data = JSON.parse(root.querySelector('script[data-w="data"]')?.textContent || 'null') as PageData | null;
  if (!data) return;
  const { ui, words } = data;
  const canvas = $<HTMLCanvasElement>('[data-w="canvas"]'), field = $<HTMLTextAreaElement>('[data-w="field"]'), about = $('[data-w="about"]');
  const error = $('[data-w="error"]'), status = $('[data-w="status"]'), tools = $('[data-w="tools"]'), list = $('[data-w="list"]');
  const frame = $('[data-w="frame"]'), story = $('[data-w="story"]');
  const acts = $('[data-w="acts"]'), result = $('[data-w="result"]'), hint = $('[data-w="hint"]'), pasteButton = $<HTMLButtonElement>('[data-w="paste"]');
  let canSendFiles = false;
  try { canSendFiles = !!navigator.canShare?.({ files: [new File([new Blob()], data.file, { type: 'image/png' })] }); } catch { canSendFiles = false; }
  let answers: Answer[] = [], variant: Shown = 'map', format: Format = 'feed', dark = false, queued = 0, sweep = false;
  /* "Analityk" in a Polish answer is the analyst: the persona names of the page's language count as well as the ids */
  const aliases = Object.fromEntries(Object.entries(words.personas).map(([id, name]) => [name, id as PersonaId]));

  const year = (): Year => (answers.length ? yearOf(answers) : data.sample);
  const say = (s: string) => { status.textContent = ''; requestAnimationFrame(() => { status.textContent = s; }); };
  /* The description of the picture for screen readers sits in its own element: an aria-label on the canvas would be copied into error reports with every click. */
  const describe = (y: Year) => (isCard(variant) ? cardText(y, words, variant) : [fill(answers.length ? ui.yours : ui.example, { year: y.year, themes: listOf(words, y.themes.map((t) => `${t.name} ${t.share}%`)) }),
    y.persona ? fill(ui.personaLine, { persona: words.personas[y.persona.id], age: aiAge(y) }) : ''].join(' ').trim());

  const paint = (target: HTMLCanvasElement, y: Year, scale: number, v: Shown = variant) => {
    if (isCard(v)) { const [W, H] = FORMATS[format]; drawCard(target, y, v, { W, H, dark, scale, words }); } else drawWrapped(target, y, { variant: v, format, dark, scale, words });
  };
  /* The set of cards under the picture: a small drawing of every card the answer can fill. */
  const thumbs = [...root.querySelectorAll<HTMLLabelElement>('[data-w="card"]')];
  let thumbsOf: Year | null = null;
  const drawThumbs = (y: Year) => {
    if (y === thumbsOf) return; thumbsOf = y;
    const have = cardsOf(y);
    for (const l of thumbs) {
      const id = l.dataset.card as CardId; l.hidden = !have.includes(id);
      if (!l.hidden) drawCard(l.querySelector('canvas') as HTMLCanvasElement, y, id, { W: 864, H: 1200, bare: true, scale: 0.22, words });
    }
  };
  const draw = () => {
    cancelAnimationFrame(queued);
    queued = requestAnimationFrame(async () => {
      const y = year();
      await facesFor(textOf(y, words));
      /* a card the new answer has nothing for gives way to the map */
      if (isCard(variant) && !cardsOf(y).includes(variant)) choose('map');
      try { drawThumbs(y); } catch (e) { reportError(e); }
      try { paint(canvas, y, 1); }
      catch (e) {
        /* a picture that cannot be drawn for this year falls back to the map, and the error goes to the log without the year */
        if (variant !== 'map') { try { drawWrapped(canvas, y, { variant: 'map', format, dark, scale: 1, words }); } catch { /* the example stays */ } }
        reportError(e);
      }
      about.textContent = describe(y);
      frame.dataset.tone = dark ? 'dark' : 'light';
      if (sweep) { sweep = false; reveal(); }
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
  const render = async (v: Shown = variant) => {
    const y = year(); await facesFor(textOf(y, words));
    const c = document.createElement('canvas'); paint(c, y, 1.5, v);
    return new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('The picture could not be made.'))), 'image/png'));
  };
  let ready: Promise<Blob> | null = null, soon = 0;
  const prepare = () => { ready = null; clearTimeout(soon); if (answers.length) soon = window.setTimeout(() => { ready = render(); ready.catch(() => { ready = null; }); }, 400); };
  const picture = () => ready ?? render();
  const choose = (v: Shown) => { variant = v; const radio = root.querySelector<HTMLInputElement>(`input[name="w-variant"][value="${v}"]`); if (radio) radio.checked = true; };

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

  const fail = (s: string, focus: boolean) => { error.textContent = s; field.setAttribute('aria-invalid', 'true'); if (focus) field.focus(); };
  /* focus goes back to the box after a failure, except when the visitor is leaving it */
  const take = (focus = true) => {
    error.textContent = ''; field.removeAttribute('aria-invalid');
    let found: Answer[] = [], problem: Problem | undefined;
    try { ({ answers: found, problem } = understand(field.value, data.examples, aliases)); } catch { problem = 'broken'; }
    if (!found.length) return fail(problem === 'empty' ? ui.pasteFirst : ui[problem ?? 'nothing'], focus);
    const before = answers.length;
    for (const a of found) answers = add(answers, { ...a, weight: answers.length ? 0 : 100 });
    if (answers.length === 1) answers = [{ ...answers[0], weight: 100 }];
    field.value = ''; showTools(); stopStory(true);
    /* the story may have stopped on another picture: the visitor's own year opens on the map unless they chose one */
    if (!picked && variant !== 'map') choose('map');
    /* the first year of a visit opens as a story, and the picture waits under it */
    if (before) sweep = true; else tell(true);
    draw();
    /* the analytics module loads only after consent, in ConsentAnalytics: the page hands it the count and nothing else */
    window.dispatchEvent(new CustomEvent('wio:wrapped-made', { detail: { answers: answers.length } }));
    const names = found.map((a) => a.tool);
    const joined = listOf(words, names, true);
    say(answers.length > before ? fill(ui.added, { tools: joined }) : fill(ui.updated, { tool: found[0].tool }));
    if (result.getBoundingClientRect().top > innerHeight * 0.5) result.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  };

  /* No button to press: an answer makes the picture the moment it is in the box. A paste or a drop that holds no answer says
     why at once; typing waits for a pause and says nothing until the box is left, so half a line is never called wrong. */
  let pause = 0;
  const check = (loud: boolean, focus = true) => {
    if (!field.value.trim()) { error.textContent = ''; field.removeAttribute('aria-invalid'); return; }
    let ok = false;
    try { ok = understand(field.value, data.examples, aliases).answers.length > 0; } catch { ok = false; }
    if (ok || loud) take(focus);
  };
  field.addEventListener('input', (e) => {
    const kind = (e as InputEvent).inputType ?? '', loud = kind === '' || kind.startsWith('insertFrom');
    clearTimeout(pause); pause = window.setTimeout(() => check(loud), loud ? 0 : 700);
  });
  field.addEventListener('change', () => { clearTimeout(pause); check(true, false); });
  field.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); clearTimeout(pause); check(true); } });

  /* One tap reads the clipboard where the browser allows it (it may ask first); anywhere else the box takes a paste. */
  pasteButton.hidden = !navigator.clipboard?.readText;
  pasteButton.addEventListener('click', async () => {
    let text = '', blocked = false;
    try { text = await navigator.clipboard.readText(); } catch { blocked = true; }
    if (!text.trim()) { field.focus(); error.textContent = blocked ? ui.pasteHere : ui.clipboardEmpty; return; }
    field.value = text; clearTimeout(pause); take();
  });

  /* The assistant opens in a new tab. The prompt is copied as well: Gemini needs it, and a phone app may open with an empty box. */
  /* Back from the assistant with the reply copied, the one thing left to do is in front of the visitor: the paste button. */
  let asked = false;
  const onReturn = () => {
    if (!root.isConnected) return document.removeEventListener('visibilitychange', onReturn);
    if (document.hidden || !asked || answers.length) return;
    asked = false; root.dataset.back = '1';
    const to = pasteButton.hidden ? field : pasteButton;
    to.closest('.wr-step')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    if (!pasteButton.hidden) pasteButton.focus({ preventScroll: true });
  };
  document.addEventListener('visibilitychange', onReturn);
  for (const link of root.querySelectorAll<HTMLAnchorElement>('[data-w="ask"]')) {
    link.addEventListener('click', () => {
      const tool = link.dataset.tool ?? '', prefilled = link.dataset.prefilled === '1';
      hint.textContent = ''; asked = true;
      let copying: Promise<void>;
      try { copying = navigator.clipboard?.writeText ? navigator.clipboard.writeText(data.prompt) : Promise.reject(new Error('no clipboard')); }
      catch (e) { copying = Promise.reject(e); }
      copying.then(
        () => { hint.textContent = fill(prefilled ? ui.opened : ui.copiedFor, { tool }); },
        () => { if (!prefilled) { hint.textContent = ui.copyBlocked; openPrompt(); } },
      );
    });
  }
  $('[data-w="reset"]').addEventListener('click', () => { answers = []; showTools(); draw(); say(ui.cleared); field.focus(); });

  /* the prompt opens below, selected, when the browser will not copy it */
  function openPrompt() {
    const box = $<HTMLDetailsElement>('[data-w="prompt"]'); box.open = true;
    const pre = box.querySelector('pre');
    if (pre) { pre.focus(); const r = document.createRange(); r.selectNodeContents(pre); const sel = getSelection(); sel?.removeAllRanges(); sel?.addRange(r); }
  }
  $('[data-w="copy"]').addEventListener('click', async () => {
    try { if (!navigator.clipboard?.writeText) throw new Error('no clipboard'); await navigator.clipboard.writeText(data.prompt); hint.textContent = ui.copied; }
    catch { hint.textContent = ui.copyBlocked; openPrompt(); }
  });

  /* Motion. The first time the example comes into view it plays the three pictures once, like a story, with the bars on top,
     and stops back on the map. A tap on the picture, any choice or the first key in the box stops it for good. The
     visitor's own picture arrives under one lime sweep. With reduced motion nothing moves: the example stays on the map. */
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const STORY: Variant[] = ['map', 'layers', 'tools'], BEAT = 3200;
  let beat = 0, inView = false, ended = false, played = 0, picked = false;
  story.style.setProperty('--beat', `${BEAT}ms`);
  const bars = [...story.querySelectorAll('i')];
  const showBars = () => {
    const at = STORY.indexOf(variant as Variant);
    bars.forEach((b, i) => { b.className = i < at ? 'done' : ''; });
    void story.offsetWidth; /* restart the running bar */
    bars[at]?.classList.add('now');
  };
  const setVariant = (v: Variant) => {
    choose(v); draw(); frame.classList.remove('wr-swap'); void frame.offsetWidth; frame.classList.add('wr-swap');
  };
  const playStory = () => {
    clearTimeout(beat);
    if (ended || answers.length || still.matches || !inView || document.hidden || show?.open || isCard(variant)) { root.removeAttribute('data-playing'); return; }
    root.dataset.playing = '1'; showBars();
    beat = window.setTimeout(() => {
      const next = STORY[(STORY.indexOf(variant as Variant) + 1) % STORY.length];
      setVariant(next); played += 1;
      if (next === 'map' && played >= STORY.length) stopStory(true); else playStory();
    }, BEAT);
  };
  function stopStory(forGood: boolean) { if (forGood) ended = true; clearTimeout(beat); root.removeAttribute('data-playing'); }
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) playStory(); else stopStory(false); }, { threshold: 0.45 }).observe(frame);
  const onVisible = () => { if (!root.isConnected) return document.removeEventListener('visibilitychange', onVisible); if (document.hidden) stopStory(false); else playStory(); };
  document.addEventListener('visibilitychange', onVisible);
  still.addEventListener?.('change', () => (still.matches ? stopStory(false) : playStory()));
  field.addEventListener('focus', () => stopStory(true));
  frame.addEventListener('pointerdown', () => stopStory(true));

  /* The year as a story over the whole screen (show.ts). A visitor's own year ends on saving and sharing; the example ends on
     making yours. A card is drawn for sharing the moment it is picked, for the same reason as the picture above. */
  const show = root.querySelector<HTMLDialogElement>('[data-w="show"]')!, wait = (s: string) => show.querySelector<HTMLButtonElement>(`[data-w="${s}"]`)!;
  let told: CardId = 'persona', card: Promise<Blob> | null = null, mine = false;
  const stage = createShow(show, {
    words, text: data.show, still, cards: [...show.querySelectorAll<HTMLElement>('[data-card]')],
    onPick(id) { told = id; card = null; if (mine) { card = render(id); card.catch(() => { card = null; }); } },
    onClose() { card = null; if (mine) reveal(); result.focus({ preventScroll: true }); playStory(); },
  });
  async function tell(own: boolean) {
    mine = own; const y = year();
    await facesFor(textOf(y, words));
    stopStory(own);
    wait('card-save').hidden = !own; wait('card-share').hidden = !own || !canSendFiles; wait('card-mine').hidden = own;
    try { if (!stage.play(y) && own) reveal(); } catch (e) { if (show.open) show.close(); reportError(e); }
  }
  $('[data-w="tell"]').addEventListener('click', () => tell(answers.length > 0));
  wait('card-mine').addEventListener('click', () => { show.close(); root.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'start' }); root.querySelector<HTMLElement>('[data-w="ask"]')?.focus({ preventScroll: true }); });
  function reveal() {
    if (still.matches) return;
    frame.classList.remove('wr-reveal'); void frame.offsetWidth; frame.classList.add('wr-reveal');
  }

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
      if (input.name === 'w-variant') variant = input.value as Shown;
      if (input.name === 'w-format') { format = input.value as Format; root.dataset.format = format; }
    }
    input.addEventListener('change', () => {
      stopStory(true);
      if (input.name === 'w-variant') { variant = input.value as Shown; picked = true; }
      if (input.name === 'w-format') { format = input.value as Format; root.dataset.format = format; }
      if (input.name === 'w-theme') { dark = input.value === 'dark'; chosen = true; }
      draw();
    });
  }

  /* where the result of a save or a share is told: inside the story while it is open, because the page behind it is out of reach */
  const tellResult = (s: string) => { if (show.open) { const at = show.querySelector('[data-s="told"]'); if (at) at.textContent = s; } else say(s); };
  const fileOf = (v: Shown) => (isCard(v) ? data.file.replace(/\.png$/, `-${v}.png`) : data.file);
  const save = async (get: () => Promise<Blob>, name: string) => {
    try {
      const url = URL.createObjectURL(await get()), a = document.createElement('a');
      a.href = url; a.download = name; (show.open ? show : document.body).append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60_000); tellResult(ui.saved);
    } catch { tellResult(ui.saveFailed); }
  };
  $('[data-w="download"]').addEventListener('click', () => save(picture, fileOf(variant)));
  wait('card-save').addEventListener('click', () => save(() => card ?? render(told), fileOf(told)));

  /* Phones can hand the picture itself to WhatsApp, LinkedIn or mail. Computers get the picture on the clipboard. */
  const send = $('[data-w="share"]'), copyImage = $('[data-w="copy-image"]'), line = fill(ui.line, { url: data.url });
  const shareFile = async (get: () => Promise<Blob>, name: string) => {
    try { await navigator.share({ files: [new File([await get()], name, { type: 'image/png' })], text: line }); }
    catch (e) { if ((e as Error)?.name !== 'AbortError') tellResult(ui.shareFailed); }
  };
  send.hidden = !canSendFiles;
  copyImage.hidden = !(typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) || canSendFiles;
  send.addEventListener('click', () => shareFile(picture, fileOf(variant)));
  wait('card-share').addEventListener('click', () => shareFile(() => card ?? render(told), fileOf(told)));
  copyImage.addEventListener('click', async () => {
    try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': picture() })]); say(ui.imageCopied); }
    catch { say(ui.imageBlocked); }
  });
  $<HTMLAnchorElement>('[data-w="linkedin"]').href = `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(line)}`;
  $<HTMLAnchorElement>('[data-w="whatsapp"]').href = `https://wa.me/?text=${encodeURIComponent(line)}`;
  $<HTMLAnchorElement>('[data-w="mail"]').href = `mailto:?subject=${encodeURIComponent(fill(ui.subject, { year: data.sample.year }))}&body=${encodeURIComponent(line)}`;

  draw();
}

