/* r32 contact: three ways in, and a brief that writes itself as you click (after Ramp's "talk to sales", in the site's own language) */
import { useEffect, useRef, useState } from 'react';
import { Ph } from './ph';
import { Answer, BriefTicket } from './page-pics';

const CAL = 'https://cal.com/wojciech-luszczynski/30-minutes';
const MAIL = 'hello@wojciech.io';
const AREAS: [string, string][] = [['GTM', 'Pipeline from account to reply'], ['Marketing', 'Demand that sales can use'], ['Growth', 'Activation, retention, return'], ['The system', 'CRM, data and agents in one flow']];
const SIZE = ['1 to 20', '20 to 100', '100 to 500', '500+'];
const AREA_PIC = ['gtm', 'marketing', 'growth', 'system'];
const WHEN = ['This month', 'This quarter', 'Just looking'];
const NEXT: [string, string][] = [['You send the brief', 'Or book a slot straight away. Either is fine.'], ['I read it before we talk', 'So the call starts at the problem, not at introductions.'], ['Thirty minutes together', 'You leave with one next step, whether or not we work together.']];
const FAQ: [string, string][] = [
  ['Which languages?', 'English or Polish. Written notes in either.'],
  ['Which time zones do you work in?', 'European hours and the US morning. Calls in English or Polish.'],
  ['What should I prepare?', 'One number you want to move and the name of the person who owns it. That is enough to start.'],
];

function useBerlin() {
  const [t, setT] = useState(() => new Date());
  useEffect(() => { const id = setInterval(() => setT(new Date()), 15000); return () => clearInterval(id); }, []);
  const hm = t.toLocaleTimeString('en-GB', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit' });
  return { hm };
}
function useIn<T extends HTMLElement>() {
  const ref = useRef<T>(null); const [inn, set] = useState(false);
  useEffect(() => { const io = new IntersectionObserver(([e]) => e.isIntersecting && set(true), { rootMargin: '-15%' }); ref.current && io.observe(ref.current); return () => io.disconnect(); }, []);
  return [ref, inn] as const;
}

const FACES = ['/revolution/h/me-face.webp', '/revolution/h/img/robert-sikorski-getresponse.webp', '/revolution/h/img/ida-sofie-visnes-tekhuset.webp', '/revolution/h/img/dariusz-golebiewski-mbank.webp', '/revolution/h/img/johanna-adolfsen.webp'];
const STEPS = ['What do you need help with?', 'How big is the team?', 'When do you want to start?', 'Anything I should read first?'];

/* ?q= is what the visitor typed into a prompt on another page (main.tsx, early-inline.js); it starts the note. It leaves
   the address right after the mount, before analytics reads it, and stays in the history entry for a reload. */
const QMAX = 1000;
const asked = () => (new URLSearchParams(location.search).get('q') ?? (history.state as { q?: string } | null)?.q ?? '').trim().slice(0, QMAX);
function hideAsked(q: string) {
  const url = new URL(location.href);
  if (!url.searchParams.has('q')) return;
  url.searchParams.delete('q');
  history.replaceState({ ...(history.state as object | null), q }, '', url);
}

/* after perk.com/demo (one question at a time, a progress line under the card) and ramp.com/contact-sales (faces, one sentence, one button) */
export function ContactPage() {
  const { hm } = useBerlin();
  const [step, setStep] = useState(0);
  const [areas, setAreas] = useState<string[]>([]);
  /* ?size=0..3 comes from the menu's By stage column and answers the team-size step in advance */
  const [size, setSize] = useState(() => { const v = new URLSearchParams(location.search).get('size'); const n = v === null ? -1 : Number(v); return n >= 0 && n < SIZE.length ? n : -1; });
  const [when, setWhen] = useState(-1);
  const [note, setNote] = useState(asked);
  useEffect(() => hideAsked(asked()), []);
  const [copied, setCopied] = useState(false);
  const [faq, setFaq] = useState(0);
  const [nref, ninn] = useIn<HTMLOListElement>();
  const toggle = (a: string) => setAreas((xs) => (xs.includes(a) ? xs.filter((x) => x !== a) : [...xs, a]));
  const pick = (set: (n: number) => void, i: number) => { set(i); setTimeout(() => setStep((s) => Math.min(s + 1, 4)), 260); };
  /* the mail carries the words on the screen, so it is in the language of the page */
  const brief = useRef<HTMLDivElement>(null);
  const send = () => {
    const words = (el: Element) => (el.textContent ?? '').trim();
    const lines = [...(brief.current?.children ?? [])].map((el) => (el.localName === 'dl' ? [...el.children].map((row) => `${words(row.children[0])}: ${[...row.children[1].children].map(words).join(', ')}`).join('\n') : words(el)));
    location.href = `mailto:${MAIL}?subject=${encodeURIComponent(`Brief: ${areas.join(', ')}`)}&body=${encodeURIComponent(lines.join('\n\n'))}`;
  };
  const copy = () => { navigator.clipboard?.writeText(MAIL); setCopied(true); setTimeout(() => setCopied(false), 1600); };
  const done = step === 4;
  /* the pictures of the next question load while this one is on screen, only those of the theme in use, again when the theme is switched */
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const load = () => track.current?.children[step + 1]?.querySelectorAll<HTMLImageElement>('.c-ob img').forEach((im) => { if (getComputedStyle(im).display !== 'none') { im.fetchPriority = 'low'; im.loading = 'eager'; } });
    load();
    const mo = new MutationObserver(load);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, [step]);
  const can = step === 0 ? areas.length > 0 : step === 1 ? size >= 0 : step === 2 ? when >= 0 : true;

  return (
    <main id="main" className="c-pg">
      <section className="wrap c-top">
        <div className="c-faces" aria-hidden="true">{FACES.map((f, i) => <img key={f} src={f} alt="" style={{ zIndex: 9 - i, animationDelay: `${i * 70}ms` }} />)}</div>
        <h1>Tell me where <mark>revenue leaks</mark></h1>
        <p className="c-sub">Four questions, about a minute. I read it before we talk, so the call starts at the problem.</p>
        <p className="c-kick"><i className="on" />I reply within one working day</p>
      </section>

      <section className="wrap c-card-wrap">
        <div className="c-pair">
        <form className="c-card" onSubmit={(e) => { e.preventDefault(); if (done) send(); else if (can) setStep(step + 1); }}>
          <div className="c-card__track" ref={track} style={{ translate: `${-Math.min(step, 4) * 100}% 0` }}>
            <fieldset className="c-q" aria-hidden={step !== 0}><legend>{STEPS[0]}<small>Pick one or more</small></legend>
              <div className="c-areas">{AREAS.map(([a, d], i) => <button type="button" key={a} tabIndex={step === 0 ? 0 : -1} aria-pressed={areas.includes(a)} className={areas.includes(a) ? 'on' : ''} onClick={() => toggle(a)}><i aria-hidden="true" /><b>{a}</b><small>{d}</small><Answer k={AREA_PIC[i]} /></button>)}</div></fieldset>
            <fieldset className="c-q" aria-hidden={step !== 1}><legend>{STEPS[1]}<small>People in sales, marketing and growth</small></legend>
              <div className="c-opts">{SIZE.map((x, i) => <button type="button" key={x} tabIndex={step === 1 ? 0 : -1} className={i === size ? 'on' : ''} onClick={() => pick(setSize, i)}><i aria-hidden="true" /><b>{x}</b><Answer k={`team${i + 1}`} /></button>)}</div></fieldset>
            <fieldset className="c-q" aria-hidden={step !== 2}><legend>{STEPS[2]}<small>No wrong answer</small></legend>
              <div className="c-opts c-opts--3">{WHEN.map((x, i) => <button type="button" key={x} tabIndex={step === 2 ? 0 : -1} className={i === when ? 'on' : ''} onClick={() => pick(setWhen, i)}><i aria-hidden="true" /><b>{x}</b><Answer k={`when${i + 1}`} /></button>)}</div></fieldset>
            <fieldset className="c-q" aria-hidden={step !== 3}><legend>{STEPS[3]}<small>Optional</small></legend>
              <textarea rows={3} tabIndex={step === 3 ? 0 : -1} value={note} onChange={(e) => setNote(e.target.value)} placeholder="The number you want to move, or what you tried already" /><Answer k="note" /></fieldset>
            <fieldset className="c-q" aria-hidden={!done}><legend>Your brief is ready<small>It opens in your email. Nothing is sent until you press send there.</small></legend>
              <div className="c-pre" ref={brief}>
                <p>Hi Wojciech,</p>
                <dl>
                  <div><dt>Topic</dt><dd>{areas.map((a) => <span key={a}>{a}</span>)}</dd></div>
                  <div><dt>Team</dt><dd>{size >= 0 && <span>{SIZE[size]}</span>}</dd></div>
                  <div><dt>Start</dt><dd>{when >= 0 && <span>{WHEN[when]}</span>}</dd></div>
                </dl>
                {note.trim() && <p translate="no">{note.trim()}</p>}
              </div><Answer k="mail" /></fieldset>
          </div>
          <div className="c-card__acts">
            {step > 0 && <button type="button" className="c-back" onClick={() => setStep(step - 1)}><Ph n="arrow-left" /> Back</button>}
            <button type="submit" className="c-next-btn" disabled={!can}>{done ? 'Send by email' : step === 3 ? 'Review the brief' : 'Next'}</button>
            {done && <a className="c-alt" href={CAL} target="_blank" rel="noopener" data-mp-cta="Book a call" data-mp-location="contact_brief">Or book a call with it</a>}
            <span className="c-steps"><i aria-hidden="true">{STEPS.map((x, i) => <u key={x} className={i <= step ? 'on' : undefined} />)}</i>{String(Math.min(step + 1, 4)).padStart(2, '0')} / 04</span>
          </div>
        </form>
        <BriefTicket areas={areas} team={SIZE[size]} start={WHEN[when]} note={note.trim() !== ''} />
        </div>
        <div className="c-ways">
          <a className="c-way" href={CAL} target="_blank" rel="noopener" data-mp-cta="Book a call" data-mp-location="contact"><small>Skip the brief</small><b>Book a 30-minute call</b></a>
          <button className="c-way" onClick={copy}><small>{copied ? 'Copied' : 'Email'}</small><b>{MAIL.split('@')[0]}<span>@</span>{MAIL.split('@')[1]}</b></button>
          <a className="c-way" href="https://www.linkedin.com/in/wojciech-luszczynski" target="_blank" rel="noopener"><small>LinkedIn</small><b>Send a message</b></a>
        </div>
      </section>

      <section className="wrap c-next">
        <h2 className="c-h2">What happens next</h2>
        <ol ref={nref} className={ninn ? 'in' : ''}>{NEXT.map(([t, d], i) => <li key={t} style={{ transitionDelay: `${i * 160}ms` }}><em className={`ky${i === 2 ? ' on' : ''}`}>{String(i + 1).padStart(2, '0')}</em><b>{t}</b><p>{d}</p></li>)}</ol>
      </section>

      <section className="wrap c-faq">
        <h2 className="c-h2">Before you write</h2>
        <div>{FAQ.map(([q, a], i) => <details key={q} open={faq === i} onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && setFaq(i)}><summary>{q}<i aria-hidden="true" /></summary><p>{a}</p></details>)}</div>
      </section>
    </main>
  );
}
