/* The year as a story, the size of the screen. The cards arrive one by one, each with its own movement, and stay as a pile; the
   last step spreads the pile into a fan to pick a card from. One clock runs the drawing, the bars and the turning of the
   cards, so a pause holds all of it. With reduced motion every card is simply there and only the visitor turns them. */
import { CARD_H, CARD_W, cardText, cardsOf, drawCard, type CardId, type Face } from './cards';
import { ageBand, aiAge, type PersonaId } from './persona';
import type { Year } from './types';
import type { Words } from './words';

type Step = Face | 'end';
export interface ShowText {
  captions: Record<Exclude<CardId, 'persona'>, string>; end: string; pick: string; persona: string; age: string; how: string;
  taglines: Record<PersonaId, string>; bands: string[]; by: string; derived: string; pause: string; play: string;
}
interface Hooks { words: Words; text: ShowText; still: MediaQueryList; cards: HTMLElement[]; onPick(id: CardId): void; onClose(): void }

/* The screen behind a card is never the card's own colour. */
const TONE: Record<Step, 'ink' | 'lime' | 'silver'> = { theme: 'ink', thread: 'lime', question: 'ink', request: 'lime', skill: 'silver', age: 'lime', persona: 'ink', end: 'ink' };
/* How long a card draws itself, and how long it then stays. */
const DRAW: Record<Face, number> = { theme: 1700, thread: 2100, question: 1500, request: 2400, skill: 1700, age: 1400, persona: 1300 };
const ENTER = 320, TURN = 560;

export function createShow(dialog: HTMLDialogElement, { words, text, still, cards, onPick, onClose }: Hooks) {
  const $ = <T extends HTMLElement>(s: string) => dialog.querySelector(s) as T;
  const bars = $('[data-s="bars"]'), kick = $('[data-s="kick"]'), line = $('[data-s="line"]'), small = $('[data-s="small"]'), said = $('[data-s="said"]'), caption = $('[data-s="caption"]');
  const pause = $<HTMLButtonElement>('[data-s="pause"]'), back = $<HTMLButtonElement>('[data-s="back"]'), next = $<HTMLButtonElement>('[data-s="next"]'), end = $('[data-s="end"]');
  const card = (id: CardId) => cards.find((c) => c.dataset.card === id) as HTMLButtonElement;
  const canvasOf = (id: CardId) => card(id).querySelector('canvas') as HTMLCanvasElement;
  const home = (s: Face): CardId => (s === 'age' ? 'persona' : s);
  let year: Year | null = null, steps: Step[] = [], set: CardId[] = [], at = 0, elapsed = 0, last = 0, loop = 0, stay = 0, turned = false, done = false, paused = false, held = false;

  const paint = (face: Face, t: number) => { if (year) drawCard(canvasOf(home(face)), year, face, { W: CARD_W, H: CARD_H, bare: true, scale: 1, words, t }); };
  const turn = (id: CardId, deg: number) => { canvasOf(id).style.transform = deg ? `perspective(1400px) rotateY(${deg}deg)` : ''; };
  const setPaused = (on: boolean) => { paused = on; pause.setAttribute('aria-label', on ? text.play : text.pause); pause.dataset.on = on ? '1' : '0'; };

  function captionOf(s: Step): [string, string, string] {
    const y = year!;
    if (s === 'end') return ['', text.end.replace('{year}', String(y.year)), text.pick];
    if (s === 'age') return [text.age, text.bands[ageBand(aiAge(y))], text.how];
    if (s === 'persona') return [text.persona, y.persona!.why || text.taglines[y.persona!.id], y.persona!.by ? text.by.replace('{tool}', y.persona!.by) : text.derived];
    return ['', text.captions[s], ''];
  }

  function go(i: number) {
    if (i < 0 || i >= steps.length || !year) return;
    const before = steps[at], s = steps[i]; at = i; elapsed = 0; last = 0; done = false;
    turned = s === 'persona' && before === 'age' && !still.matches;
    const here = s === 'end' ? set.length : set.indexOf(home(s)), [k, l, m] = captionOf(s);
    set.forEach((id, n) => {
      const c = card(id), state = s === 'end' ? 'fan' : n < here ? 'past' : n === here ? 'now' : 'next';
      turn(id, 0); c.dataset.at = state; c.disabled = s !== 'end'; c.setAttribute('aria-hidden', String(s !== 'end'));
      if (n < here) paint(id, 1);
    });
    if (s !== 'end') paint(turned ? 'age' : s, still.matches || turned ? 1 : 0);
    dialog.dataset.tone = TONE[s]; dialog.dataset.step = s;
    kick.textContent = k; line.textContent = l; small.textContent = m;
    caption.classList.remove('ws-in'); void caption.offsetWidth; caption.classList.add('ws-in');
    said.textContent = [s === 'end' ? '' : s === 'age' ? `${k}: ${aiAge(year)}` : cardText(year, words, s), l, m].filter(Boolean).join('. ');
    stay = s === 'end' ? 0 : ENTER + DRAW[s] + Math.min(4200, 1000 + (l.length + m.length) * 20 + (s === 'question' ? (year.facts.question ?? '').length * 18 : 0));
    [...bars.children].forEach((b, n) => { (b.firstChild as HTMLElement).style.scale = `${n < i || s === 'end' ? 1 : 0} 1`; });
    end.hidden = s !== 'end'; back.hidden = next.hidden = pause.hidden = s === 'end';
    if (still.matches) pause.hidden = true;
    if (s === 'end') { cancelAnimationFrame(loop); loop = 0; pick(set.includes('persona') ? 'persona' : set[0]); if (dialog.contains(document.activeElement) && document.activeElement !== dialog) end.querySelector<HTMLElement>('button:not([hidden])')?.focus({ preventScroll: true }); }
    else if (!loop && !still.matches) loop = requestAnimationFrame(tick);
  }

  function tick(now: number) {
    loop = 0;
    if (!dialog.isConnected || !dialog.open) return;
    /* the real time between two frames, so a slow phone drops frames and the story keeps its length; a tab left and reopened is cut short */
    const s = steps[at] as Face, dt = last ? Math.min(400, now - last) : 0; last = now;
    if (!paused && !held) {
      elapsed += dt;
      if (turned) {
        /* the age turns over, and the persona is on the other side */
        const k = Math.min(1, elapsed / TURN), e = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2;
        turn('persona', e < 0.5 ? e * 180 : (e - 1) * 180);
        if (e >= 0.5) paint('persona', 0);
        if (k >= 1) { turned = false; elapsed = ENTER; }
      } else if (!done) {
        const t = Math.max(0, Math.min(1, (elapsed - ENTER) / DRAW[s])); if (t > 0) paint(s, t); done = t >= 1;
      }
      const bar = bars.children[at]?.firstChild as HTMLElement | undefined; if (bar) bar.style.scale = `${Math.min(1, elapsed / stay)} 1`;
      if (elapsed >= stay) go(at + 1);
    }
    if (!loop && steps[at] !== 'end') loop = requestAnimationFrame(tick);
  }

  function pick(id: CardId) { set.forEach((c) => { card(c).setAttribute('aria-pressed', String(c === id)); card(c).classList.toggle('is-picked', c === id); }); onPick(id); }

  cards.forEach((c) => c.addEventListener('click', () => pick(c.dataset.card as CardId)));
  back.addEventListener('click', () => go(Math.max(0, at - 1)));
  next.addEventListener('click', () => go(at + 1));
  pause.addEventListener('click', () => setPaused(!paused));
  $('[data-s="again"]').addEventListener('click', () => { setPaused(false); dialog.focus(); go(0); });
  for (const b of dialog.querySelectorAll('[data-s="close"]')) b.addEventListener('click', () => dialog.close());
  /* a finger held on the screen holds the story; letting go carries on from the same place and does not turn the card */
  let since = 0;
  for (const zone of [back, next]) {
    zone.addEventListener('pointerdown', () => { since = performance.now(); held = true; });
    zone.addEventListener('click', (e) => { if (e.detail && since && performance.now() - since > 350) e.stopImmediatePropagation(); since = 0; }, { capture: true });
    zone.addEventListener('contextmenu', (e) => e.preventDefault());
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) zone.addEventListener(ev, () => { held = false; });
  }
  dialog.addEventListener('keydown', (e) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (step && steps[at] !== 'end') { e.preventDefault(); go(at + (words.rtl ? -step : step)); }
    else if (e.key === ' ' && e.target === dialog && !pause.hidden) { e.preventDefault(); setPaused(!paused); }
  });
  dialog.addEventListener('close', () => { cancelAnimationFrame(loop); loop = 0; year = null; for (const c of cards) { const v = c.querySelector('canvas'); if (v) { v.width = 0; v.height = 0; } } onClose(); });

  return {
    /** Starts the story of a year. False when the browser cannot show it, and the page goes on without it. */
    play(y: Year) {
      set = cardsOf(y); if (!set.length || typeof dialog.showModal !== 'function') return false;
      year = y; steps = [...set.flatMap((id): Step[] => (id === 'persona' ? ['age', 'persona'] : [id])), 'end'];
      cards.forEach((c) => { const n = set.indexOf(c.dataset.card as CardId); c.hidden = n < 0; c.dataset.at = 'next'; c.style.setProperty('--i', String(n)); c.style.setProperty('--k', String((n - (set.length - 1) / 2) * (words.rtl ? -1 : 1))); });
      bars.replaceChildren(...steps.slice(0, -1).map(() => { const i = document.createElement('i'); i.append(document.createElement('b')); return i; }));
      setPaused(false); held = false; at = 0;
      try { if (!dialog.open) dialog.showModal(); } catch { return false; }
      dialog.focus({ preventScroll: true }); void dialog.offsetWidth; go(0);
      return true;
    },
  };
}
