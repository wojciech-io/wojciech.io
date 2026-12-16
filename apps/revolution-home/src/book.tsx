/* Book a call, two steps (TRESC-HOME 5.6). Step 1 stores the lead through POST /api/lead; step 2 is Cal.com in the
   same window, prefilled with the name, email and a note built from step 1, and tagged with the lead id so the
   booking webhook finds the lead. book-dialog.tsx opens it over every React page.

   Usage: <BookCall problem="leads-go-cold" role="sales" path="build" question="..." />
   Missing props fall back to ?problem= and ?role= in the address. An empty chip is not rendered.

   Analytics: dispatches `wio:book` on window with detail { event: 'book_step1_submitted' | 'book_booked', problem,
   role, path, teamSize }. No personal data in it. consent-analytics.ts sends it to PostHog and GA4 after consent.

   Translation: the text is translated in the browser by i18n.ts from the page tables, like the rest of the page.
   So every visible string is a fixed segment: a chip is its label in <i> and its value as a separate text node,
   never one combined string. The prerender script opens the dialog in every state to list the strings. */
import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Ph } from './ph';
import { site } from './data/site';
import './book.css';

export const BOOK_PROBLEMS: Record<string, string> = {
  'leads-go-cold': 'Leads go cold',
  'ad-budget-leaks': 'Ad budget leaks',
  'funnel-drops': 'Funnel drops',
  'nobody-trusts-the-number': 'Nobody trusts the number',
  'crm-is-a-mess': 'The CRM is a mess',
  'internal-tool': 'We need an internal tool',
};
export const BOOK_ROLES: Record<string, string> = { founder: 'Founder or CEO', sales: 'Sales', marketing: 'Marketing', revops: 'RevOps' };
export const BOOK_PATHS: Record<string, string> = { audit: 'Audit', build: 'Build', fractional: 'Fractional' };
const SIZES = ['1 to 20', '20 to 100', '100 to 500', '500+'] as const;
/** aria-label of a chip's remove button, per chip label. */
const REMOVE: Record<string, string> = { Problem: 'Remove the problem', 'I am': 'Remove the role', Path: 'Remove the path' };
const ERR = { name: 'Add your name', email: 'Add an email I can reply to', company: 'Add the company name', teamSize: 'Pick a team size' } as const;
type Field = keyof typeof ERR;

const CAL_ORIGIN = 'https://app.cal.com';
const CAL_LINK = 'wojciech-luszczynski/30-minutes';
const CAL_NS = 'book';
const CAL_TIMEOUT_MS = 15_000;

export interface BookProps {
  problem?: string | null;
  role?: string | null;
  path?: string | null;
  /** The question typed into the End prompt, carried into the Cal.com note. */
  question?: string | null;
  /** Called after "Booked", e.g. to close a dialog. */
  onBooked?: () => void;
}

function fromUrl(key: string, allowed: Record<string, string>): string | null {
  if (typeof location === 'undefined') return null;
  const v = new URLSearchParams(location.search).get(key);
  return v && v in allowed ? v : null;
}

function emit(event: 'book_step1_submitted' | 'book_booked', detail: Record<string, string | null>) {
  window.dispatchEvent(new CustomEvent('wio:book', { detail: { event, ...detail } }));
}

/* ---- Cal.com embed loader: the official snippet, typed ---- */
type CalFn = ((...args: unknown[]) => void) & { loaded?: boolean; ns: Record<string, (...args: unknown[]) => void>; q: unknown[] };
declare global { interface Window { Cal?: CalFn } }

function cal(): CalFn {
  const w = window;
  if (!w.Cal) {
    const push = (api: { q: unknown[] }, args: unknown) => api.q.push(args);
    const fn = function (...args: unknown[]) {
      const c = w.Cal!;
      if (!c.loaded) {
        c.ns = {};
        c.q = c.q || [];
        const s = document.createElement('script');
        s.src = `${CAL_ORIGIN}/embed/embed.js`;
        s.async = true;
        document.head.appendChild(s);
        c.loaded = true;
      }
      if (args[0] === 'init') {
        const api = function (...a: unknown[]) { push(api as unknown as { q: unknown[] }, a); } as unknown as { q: unknown[] };
        api.q = api.q || [];
        const ns = args[1];
        if (typeof ns === 'string') {
          c.ns[ns] = c.ns[ns] || (api as unknown as CalFn);
          push(c.ns[ns] as unknown as { q: unknown[] }, args);
          push(c, ['initNamespace', ns]);
        } else push(c, args);
        return;
      }
      push(c, args);
    } as CalFn;
    fn.q = [];
    fn.ns = {};
    w.Cal = fn;
  }
  return w.Cal;
}

/**
 * The site tokens as Cal.com embed variables, read from the page as it stands (light or dark), so the calendar
 * takes the page's surfaces, greys, borders, radius and the lime accent. The iframe keeps Cal.com's own font:
 * the embed has no option to load our typeface.
 */
function calVars(): Record<string, string> {
  const css = getComputedStyle(document.documentElement);
  const v = (name: string) => css.getPropertyValue(name).trim();
  return {
    'cal-brand': v('--lime'),
    'cal-brand-emphasis': v('--lime'),
    'cal-brand-text': 'rgb(10 10 10)',
    // the dialog's own surface, so the calendar reads as part of it, not as a card on top
    'cal-bg': v('--paper-2'),
    'cal-bg-muted': v('--paper-2'),
    'cal-bg-subtle': v('--paper-3'),
    'cal-bg-emphasis': v('--paper-3'),
    'cal-text': v('--ink'),
    'cal-text-emphasis': v('--ink'),
    'cal-text-subtle': v('--ink-2'),
    'cal-text-muted': v('--ink-3'),
    'cal-border': v('--line-strong'),
    'cal-border-subtle': v('--line'),
    'cal-border-emphasis': v('--line-strong'),
    'cal-border-booker': 'transparent',
    'cal-radius': v('--r-xs'),
    'cal-radius-md': v('--r-xs'),
    'cal-radius-lg': v('--r-xs'),
  };
}

const X = () => <svg className="ph" viewBox="0 0 256 256" width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><path d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z" /></svg>;

export function BookCall(props: BookProps) {
  const uid = useId();
  const [problem, setProblem] = useState<string | null>(() => (props.problem && props.problem in BOOK_PROBLEMS ? props.problem : fromUrl('problem', BOOK_PROBLEMS)));
  const [role, setRole] = useState<string | null>(() => (props.role && props.role in BOOK_ROLES ? props.role : fromUrl('role', BOOK_ROLES)));
  const [path, setPath] = useState<string | null>(() => (props.path && props.path in BOOK_PATHS ? props.path : null));
  const [form, setForm] = useState({ name: '', email: '', company: '', teamSize: '', newsletter: false, website: '' });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState<string | null>(null);
  const [leadId, setLeadId] = useState<string | null>(null);
  const [calState, setCalState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const calRef = useRef<HTMLDivElement>(null);

  const set = (k: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const note = [
    problem && `Problem: ${BOOK_PROBLEMS[problem]}`,
    role && `I am: ${BOOK_ROLES[role]}`,
    path && `Path: ${BOOK_PATHS[path]}`,
    form.company && `Company: ${form.company}`,
    form.teamSize && `Team size: ${form.teamSize}`,
    props.question && `Question: ${props.question}`,
  ].filter(Boolean).join('\n');

  function check(): Partial<Record<Field, string>> {
    const e: Partial<Record<Field, string>> = {};
    if (!form.name.trim()) e.name = ERR.name;
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(form.email.trim())) e.email = ERR.email;
    if (!form.company.trim()) e.company = ERR.company;
    if (!form.teamSize) e.teamSize = ERR.teamSize;
    return e;
  }

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    setFail(null);
    const e = check();
    setErrors(e);
    if (Object.keys(e).length) {
      requestAnimationFrame(() => (document.querySelector(`[data-book="${uid}"] [aria-invalid="true"]`) as HTMLElement | null)?.focus());
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: form.name, email: form.email, company: form.company, teamSize: form.teamSize,
          problem, role, path, question: props.question || null, newsletter: form.newsletter, consent: true, website: form.website,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { id?: string; fields?: Partial<Record<Field, string>> };
      if (res.ok && body.id) {
        setLeadId(body.id);
        setStep(2);
        emit('book_step1_submitted', { problem, role, path, teamSize: form.teamSize });
      } else if (res.status === 400 && body.fields) {
        setErrors(body.fields);
      } else if (res.status === 429) {
        setFail('Too many tries from this connection. Wait a few minutes, or pick a time directly.');
      } else {
        setFail('That did not go through on my side. You can still pick a time directly.');
      }
    } catch {
      setFail('That did not go through. Check your connection, or pick a time directly.');
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (step !== 2 || !leadId || !calRef.current) return;
    setCalState('loading');
    const Cal = cal();
    Cal('init', CAL_NS, { origin: CAL_ORIGIN });
    const api = Cal.ns[CAL_NS];
    const id = `book-cal-${uid.replace(/[^a-z0-9]/gi, '')}`;
    calRef.current.id = id;
    const theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    const vars = calVars();
    api('ui', { theme, hideEventTypeDetails: true, layout: 'month_view', styles: { branding: { brandColor: vars['cal-brand'] } }, cssVarsPerTheme: { light: vars, dark: vars } });
    api('inline', {
      elementOrSelector: `#${id}`,
      calLink: CAL_LINK,
      config: { name: form.name, email: form.email, notes: note, 'metadata[leadId]': leadId, layout: 'month_view', theme },
    });
    api('on', { action: 'linkReady', callback: () => setCalState('ready') });
    api('on', { action: 'linkFailed', callback: () => setCalState('failed') });
    api('on', {
      action: 'bookingSuccessfulV2',
      callback: () => {
        setStep(3);
        emit('book_booked', { problem, role, path, teamSize: form.teamSize });
        props.onBooked?.();
      },
    });
    const t = setTimeout(() => setCalState((s) => (s === 'loading' ? 'failed' : s)), CAL_TIMEOUT_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, leadId]);

  const fallback = `${site.booking}?metadata%5BleadId%5D=${encodeURIComponent(leadId || '')}`;
  const chips = ([
    ['Problem', problem && BOOK_PROBLEMS[problem], () => setProblem(null)],
    ['I am', role && BOOK_ROLES[role], () => setRole(null)],
    ['Path', path && BOOK_PATHS[path], () => setPath(null)],
  ] as const).filter(([, v]) => v);

  const field = (k: 'name' | 'email' | 'company', label: string, type: string, auto: string) => (
    <label className="bk-field">
      <span>{label}</span>
      <input
        type={type} name={k} autoComplete={auto} value={form[k]} onChange={set(k)}
        aria-invalid={errors[k] ? true : undefined} aria-describedby={errors[k] ? `${uid}-${k}-err` : undefined}
      />
      {errors[k] && <small className="bk-err" id={`${uid}-${k}-err`}>{errors[k]}</small>}
    </label>
  );

  return (
    <div className="bk" data-book={uid}>
      {step === 1 && (
        <form className="bk-step" onSubmit={submit} noValidate>
          <p className="bk-count">Step 1 of 2</p>
          <h2 className="bk-h">Book a call</h2>
          {chips.length > 0 && (
            <div className="bk-picked">
              <p className="bk-label">Already picked on the page</p>
              <ul className="bk-chips">
                {chips.map(([k, v, drop]) => (
                  <li key={k}><span><i>{k}:</i> {v}</span><button type="button" onClick={drop} aria-label={REMOVE[k]}><X /></button></li>
                ))}
              </ul>
            </div>
          )}
          <div className="bk-grid">
            {field('name', 'Name', 'text', 'name')}
            {field('email', 'Work email', 'email', 'email')}
            {field('company', 'Company', 'text', 'organization')}
          </div>
          <fieldset className="bk-size" aria-invalid={errors.teamSize ? true : undefined} aria-describedby={`${uid}-size-hint${errors.teamSize ? ` ${uid}-size-err` : ''}`}>
            <legend>Team size</legend>
            <small id={`${uid}-size-hint`}>People in sales, marketing and growth</small>
            <div className="bk-opts">
              {SIZES.map((s) => (
                <label key={s} className={form.teamSize === s ? 'on' : ''}>
                  <input type="radio" name={`${uid}-size`} value={s} checked={form.teamSize === s} onChange={() => setForm((f) => ({ ...f, teamSize: s }))} />
                  {s}
                </label>
              ))}
            </div>
            {errors.teamSize && <small className="bk-err" id={`${uid}-size-err`}>{errors.teamSize}</small>}
          </fieldset>
          <label className="bk-check">
            <input type="checkbox" checked={form.newsletter} onChange={set('newsletter')} />
            <span>Send me AI Espresso, the newsletter</span>
          </label>
          {/* Honeypot: hidden from people and screen readers, filled only by bots. */}
          <div className="bk-hp" aria-hidden="true">
            <label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} /></label>
          </div>
          <p className="bk-consent">
            I keep this to prepare for our call and to write you a short brief. No newsletter unless you tick the box. <a href="/privacy/">Privacy</a>
          </p>
          {fail && <p className="bk-fail" role="alert">{fail} <a href={site.booking} target="_blank" rel="noopener">Open the calendar <Ph n="arrow-up-right" /></a></p>}
          <div className="bk-acts">
            <button type="submit" className="bk-btn" disabled={busy}>Pick a time <Ph n="arrow-right" /></button>
          </div>
        </form>
      )}

      {step === 2 && (
        <div className="bk-step">
          <button type="button" className="bk-back" onClick={() => setStep(1)}><Ph n="arrow-left" /> Back</button>
          <p className="bk-count">Step 2 of 2</p>
          <h2 className="bk-h">Pick a time</h2>
          <p className="bk-sub">30 minutes · Google Meet · English or Polish</p>
          {calState === 'failed' && (
            <p className="bk-fail" role="alert">The calendar did not load. <a href={fallback} target="_blank" rel="noopener">Open it in a new tab <Ph n="arrow-right" /></a></p>
          )}
          <div className="bk-cal" ref={calRef} aria-busy={calState === 'loading'} hidden={calState === 'failed'} />
        </div>
      )}

      {step === 3 && (
        <div className="bk-step bk-done" role="status">
          <span className="bk-tick" aria-hidden="true"><Ph n="check" /></span>
          <p className="bk-h">Booked. The invite is in your inbox. I read your notes before we talk.</p>
        </div>
      )}
    </div>
  );
}
