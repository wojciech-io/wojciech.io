/* The /wrapped/ page in the browser: read the pasted answers, draw the picture, hand it over.
   Nothing typed or pasted leaves the page. The only event sent says how many answers went in.
   The words of the page's language come from the JSON the page carries (WrappedPage.astro). Everything a visitor can do
   is wrapped so that a failure says what to do next instead of breaking the page.
   Step 4, the gallery, sends the picture's own data only when the visitor ticks the box and presses Send (gallery-send.ts). */
import { add, share, understand, yearOf, type Answer, type Problem } from './answer';
import type { GalleryWords } from './gallery-words';
import { mountSend } from './gallery-send';
import { drawWrapped, type Format, type Variant } from './index';
import { aiAge, ageBand, type PersonaId } from './persona';
import type { Year } from './types';
import { listOf, type Words } from './words';

export interface PageData {
  lang: string; url: string; file: string; prompt: string; examples: string[]; sample: Year; words: Words;
  ui: Record<'pasteFirst' | Problem | 'added' | 'updated' | 'removed' | 'cleared' | 'copied' | 'opened' | 'copiedFor' | 'pasteHere' | 'clipboardEmpty' | 'copyBlocked'
    | 'saved' | 'saveFailed' | 'shareFailed' | 'imageCopied' | 'imageBlocked'
    | 'remove' | 'removeLabel' | 'partLabel' | 'yours' | 'example' | 'line' | 'subject' | 'personaLine', string>;
  gallery: GalleryWords;
  reveal: { taglines: Record<PersonaId, string>; bands: string[]; by: string; derived: string; marks: Record<PersonaId, string> };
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
const textOf = (y: Year, w: Words) => [w.mine, w.withAi, w.myYear, w.best, w.typed, w.longest, w.skill, w.age, y.persona ? w.personas[y.persona.id] : '', ...y.themes.map((t) => t.name), ...y.tools.map((t) => `${t.name} ${t.model ?? ''}`), ...Object.values(y.facts).map(String)].join(' ');

export function mount(root: HTMLElement) {
  const $ = <T extends HTMLElement>(s: string) => root.querySelector(s) as T;
  const data = JSON.parse(root.querySelector('script[data-w="data"]')?.textContent || 'null') as PageData | null;
  if (!data) return;
  const { ui, words, reveal: rv } = data;
  const canvas = $<HTMLCanvasElement>('[data-w="canvas"]'), field = $<HTMLTextAreaElement>('[data-w="field"]'), about = $('[data-w="about"]');
  const error = $('[data-w="error"]'), status = $('[data-w="status"]'), tools = $('[data-w="tools"]'), list = $('[data-w="list"]');
  const frame = $('[data-w="frame"]'), story = $('[data-w="story"]');
  const acts = $('[data-w="acts"]'), result = $('[data-w="result"]'), hint = $('[data-w="hint"]'), pasteButton = $<HTMLButtonElement>('[data-w="paste"]');
  let answers: Answer[] = [], variant: Variant = 'map', format: Format = 'feed', dark = false, queued = 0, sweep = false;
  /* "Analityk" in a Polish answer is the analyst: the persona names of the page's language count as well as the ids */
  const aliases = Object.fromEntries(Object.entries(words.personas).map(([id, name]) => [name, id as PersonaId]));

  const year = (): Year => (answers.length ? yearOf(answers) : data.sample);
  const say = (s: string) => { status.textContent = ''; requestAnimationFrame(() => { status.textContent = s; }); };
  /* The description of the picture for screen readers sits in its own element: an aria-label on the canvas would be copied into error reports with every click. */
  const describe = (y: Year) => [fill(answers.length ? ui.yours : ui.example, { year: y.year, themes: listOf(words, y.themes.map((t) => `${t.name} ${t.share}%`)) }),
    y.persona ? fill(ui.personaLine, { persona: words.personas[y.persona.id], age: aiAge(y) }) : ''].join(' ').trim();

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
      frame.dataset.tone = dark ? 'dark' : 'light';
      if (sweep) { sweep = false; reveal(); }
      prepare();
      root.dataset.state = answers.length ? 'mine' : 'example';
      acts.hidden = !answers.length;
      gallery.update();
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
    if (!picked && variant !== 'map') { variant = 'map'; const r = root.querySelector<HTMLInputElement>('input[name="w-variant"][value="map"]'); if (r) r.checked = true; }
    /* the first year of a visit opens with the reveal: the persona, then the AI age, then the picture under the sweep */
    if (before || !startReveal(year())) sweep = true;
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
  for (const link of root.querySelectorAll<HTMLAnchorElement>('[data-w="ask"]')) {
    link.addEventListener('click', () => {
      const tool = link.dataset.tool ?? '', prefilled = link.dataset.prefilled === '1';
      hint.textContent = '';
      let copying: Promise<void>;
      try { copying = navigator.clipboard?.writeText ? navigator.clipboard.writeText(data.prompt) : Promise.reject(new Error('no clipboard')); }
      catch (e) { copying = Promise.reject(e); }
      copying.then(
        () => { hint.textContent = fill(prefilled ? ui.opened : ui.copiedFor, { tool }); },
        () => { if (!prefilled) { hint.textContent = ui.copyBlocked; openPrompt(); } },
      );
    });
  }
  $('[data-w="reset"]').addEventListener('click', () => { endReveal(false); answers = []; showTools(); draw(); say(ui.cleared); field.focus(); });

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
    const at = STORY.indexOf(variant);
    bars.forEach((b, i) => { b.className = i < at ? 'done' : ''; });
    void story.offsetWidth; /* restart the running bar */
    bars[at]?.classList.add('now');
  };
  const setVariant = (v: Variant) => {
    variant = v;
    const radio = root.querySelector<HTMLInputElement>(`input[name="w-variant"][value="${v}"]`); if (radio) radio.checked = true;
    draw(); frame.classList.remove('wr-swap'); void frame.offsetWidth; frame.classList.add('wr-swap');
  };
  const playStory = () => {
    clearTimeout(beat);
    if (ended || answers.length || still.matches || !inView || document.hidden || !STORY.includes(variant)) { root.removeAttribute('data-playing'); return; }
    root.dataset.playing = '1'; showBars();
    beat = window.setTimeout(() => {
      const next = STORY[(STORY.indexOf(variant) + 1) % STORY.length];
      setVariant(next); played += 1;
      if (next === 'map' && played >= STORY.length) stopStory(true); else playStory();
    }, BEAT);
  };
  function stopStory(forGood: boolean) { if (forGood) ended = true; clearTimeout(beat); root.removeAttribute('data-playing'); }
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) playStory(); else stopStory(false); }, { threshold: 0.45 }).observe(frame);
  const onVisible = () => { if (!root.isConnected) return document.removeEventListener('visibilitychange', onVisible); if (document.hidden) stopStory(false); else playStory(); };
  document.addEventListener('visibilitychange', onVisible);
  still.addEventListener?.('change', () => (still.matches ? stopStory(false) : playStory()));
  field.addEventListener('focus', () => { stopStory(true); endReveal(); });
  frame.addEventListener('pointerdown', () => stopStory(true));

  /* The reveal, like the slides of a year in review: the persona card, then the AI age, then the picture. Each slide moves on by
     itself, a tap moves on at once, Skip or Escape ends it. With reduced motion the slides change without any movement. */
  const deck = $('[data-w="deck"]'), who = $('[data-w="who"]'), agePane = $('[data-w="age"]'), skip = $<HTMLButtonElement>('[data-w="skip"]');
  const deckBars = [...deck.querySelectorAll('.wr-deck__bars i')], SLIDES = [4400, 4000];
  let step = -1, slideTimer = 0, counting = 0, shownAge = 0;
  deck.style.setProperty('--beat', `${SLIDES[0]}ms`);
  function startReveal(y: Year) {
    const p = y.persona; if (!p) return false;
    const name = words.personas[p.id], why = p.why || rv.taglines[p.id], age = aiAge(y);
    $('[data-w="who-mark"]').setAttribute('d', rv.marks[p.id]);
    $('[data-w="who-name"]').textContent = name; $('[data-w="who-why"]').textContent = why;
    $('[data-w="who-by"]').textContent = p.by ? fill(rv.by, { tool: p.by }) : rv.derived;
    $('[data-w="age-why"]').textContent = rv.bands[ageBand(age)];
    shownAge = age; deck.hidden = false; root.dataset.revealing = '1';
    say(`${name}. ${why} ${fill(ui.personaLine, { persona: name, age })}`);
    showSlide(0);
    return true;
  }
  function showSlide(i: number) {
    step = i; who.hidden = i !== 0; agePane.hidden = i !== 1;
    deck.dataset.slide = i ? 'age' : 'who'; deck.style.setProperty('--beat', `${SLIDES[i]}ms`);
    deckBars.forEach((b, k) => { b.className = k < i ? 'done' : ''; });
    void deck.offsetWidth; deckBars[i]?.classList.add('now');
    const pane = i ? agePane : who; pane.classList.remove('wr-in'); void pane.offsetWidth; pane.classList.add('wr-in');
    if (i === 1) countUp();
    clearTimeout(slideTimer);
    if (!document.hidden) slideTimer = window.setTimeout(nextSlide, SLIDES[i]);
  }
  function nextSlide() { if (step === 0) showSlide(1); else endReveal(); }
  /* the age counts up to itself, quickly; with reduced motion it is simply there */
  function countUp() {
    const out = $('[data-w="age-n"]'); cancelAnimationFrame(counting);
    if (still.matches) { out.textContent = String(shownAge); return; }
    const from = Math.max(1, shownAge - 24), t0 = performance.now(), run = (now: number) => {
      const k = Math.min(1, (now - t0) / 900), e = 1 - (1 - k) ** 3;
      out.textContent = String(Math.round(from + (shownAge - from) * e));
      if (k < 1) counting = requestAnimationFrame(run);
    };
    counting = requestAnimationFrame(run);
  }
  function endReveal(withSweep = true) {
    clearTimeout(slideTimer); cancelAnimationFrame(counting);
    if (deck.hidden) return;
    const hadFocus = deck.contains(document.activeElement);
    deck.hidden = true; step = -1; root.removeAttribute('data-revealing');
    if (withSweep) reveal();
    if (hadFocus) result.focus({ preventScroll: true });
  }
  skip.addEventListener('click', (e) => { e.stopPropagation(); endReveal(); });
  deck.addEventListener('click', () => nextSlide());
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !deck.hidden) { e.preventDefault(); endReveal(); } });
  document.addEventListener('visibilitychange', () => {
    if (!root.isConnected || deck.hidden) return;
    if (document.hidden) clearTimeout(slideTimer); else showSlide(step);
  });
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
      if (input.name === 'w-variant') variant = input.value as Variant;
      if (input.name === 'w-format') { format = input.value as Format; root.dataset.format = format; }
    }
    input.addEventListener('change', () => {
      stopStory(true); endReveal();
      if (input.name === 'w-variant') { variant = input.value as Variant; picked = true; }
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

  const gallery = mountSend(root, () => ({ mine: answers.length > 0, year: year(), variant, format, dark }), say, words, data.gallery);
  draw();
}

