/* Book a call: the time first, then one form, then the confirmation. book-dialog.tsx opens it over every React page,
   book-astro.tsx over every Astro page.

   The free times come from Cal.com's public API (book-cal.ts). The form first stores the lead through POST /api/lead, then
   books the time with Cal.com, tagged with the lead id so the booking webhook finds the lead. When the lead cannot be
   stored, the time is booked all the same: the visitor came for the call.

   Usage: <BookCall problem="leads-go-cold" role="sales" path="build" question="..." />
   Missing props fall back to ?problem= and ?role= in the address. An empty chip is not rendered.

   Analytics: dispatches `wio:book` on window with detail { event: 'book_step1_submitted' | 'book_booked', problem,
   role, path, teamSize }. No personal data in it. consent-analytics.ts sends it to PostHog and GA4 after consent.
   book_step1_submitted means "the form is sent and the lead is stored", once per opening of the dialog.

   Styles: book.css, listed in styles.ts for the React pages and taken in by book-astro.tsx for the Astro ones. It is not
   imported here, because Astro would link it from every page.

   Translation: the text is translated in the browser by i18n.ts from the page tables, like the rest of the page.
   So every visible string is a fixed segment, never one combined with a date, a time or an address; <i> keeps two of them
   apart. Dates, times and cities are written by Intl and book-zones.ts in the language of the page and carry
   `data-own`, so i18n.ts leaves them alone and the prerender script does not list them. */
import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { site } from './data/site';
import { readConfig } from './i18n';
import { addDays, book, byDay, dayKey, loadTimes, mondayOf, noon, pageOf, PAGES, parts, WEEKS } from './book-cal';
import { cityOf, zoneList } from './book-zones';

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
/** What /api/lead stores, and what the key says. */
const SIZES = [['1 to 20', '1–20'], ['20 to 100', '20–100'], ['100 to 500', '100–500'], ['500+', '500+']] as const;
/** aria-label of a chip's remove button, per chip label. */
const REMOVE: Record<string, string> = { Problem: 'Remove the problem', 'I am': 'Remove the role', Path: 'Remove the path' };
const ERR = { name: 'Add your name', email: 'Add an email I can reply to', company: 'Add the company name', teamSize: 'Pick a team size' } as const;
type Field = keyof typeof ERR;
type Errors = Partial<Record<Field, string>>;
const PARTS = ['Morning', 'Afternoon', 'Evening'] as const;
/** Whole sentences, because the day changes its form or its place in most languages. Sunday first, like getUTCDay(). */
const SEE_YOU = ['See you on Sunday,', 'See you on Monday,', 'See you on Tuesday,', 'See you on Wednesday,', 'See you on Thursday,', 'See you on Friday,', 'See you on Saturday,'] as const;
const MAIL = 'hello@wojciech.io';
/** Page language: how Intl writes it, and what Cal.com calls it. Arabic keeps the digits and the calendar of the page. */
const LOCALES: Record<string, [string, string]> = { pl: ['pl-PL', 'pl'], de: ['de-DE', 'de'], es: ['es-ES', 'es'], it: ['it-IT', 'it'], dk: ['da-DK', 'da'], no: ['nb-NO', 'no'], jp: ['ja-JP', 'ja'], ar: ['ar-u-nu-latn-ca-gregory', 'ar'] };

export interface BookProps {
  problem?: string | null;
  role?: string | null;
  path?: string | null;
  /** The question typed into the End prompt, carried into the topic. */
  question?: string | null;
  /** Language key of the page (en, pl, dk ...). Read from the page's own config when left out. */
  lang?: string;
}

function fromUrl(key: string, allowed: Record<string, string>): string | null {
  if (typeof location === 'undefined') return null;
  const v = new URLSearchParams(location.search).get(key);
  return v && v in allowed ? v : null;
}

function emit(event: 'book_step1_submitted' | 'book_booked', detail: Record<string, string | null>) {
  window.dispatchEvent(new CustomEvent('wio:book', { detail: { event, ...detail } }));
}

const isPhone = () => matchMedia('(max-width: 860px)').matches;
const X = () => <svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z" /></svg>;
const Chevron = ({ back = false }) => <svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d={back ? 'M165.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L91.31,128Z' : 'M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z'} /></svg>;
/** A value that Intl or the visitor wrote: never a key of the string tables. */
const Own = ({ children, className }: { children: ReactNode; className?: string }) => <span data-own className={className}>{children}</span>;

/* The day as an object: two cubes (scripts/render-booking-cubes.py). Only the picture of the picked day is loaded, and the old one
   stays until the new one can be drawn. The digits are for the eye; the date stands beside them as text. */
const cubeSrc = (day: string | null) => `/revolution/assets/book/${day ? day.slice(8) : 'blank'}.webp`;
function Cubes({ day, still = false }: { day: string | null; still?: boolean }) {
  const want = cubeSrc(day);
  const [pic, setPic] = useState<{ now: string; old: string | null }>({ now: still ? want : cubeSrc(null), old: null });
  useEffect(() => {
    let on = true;
    const img = new Image();
    img.src = want;
    img.decode().catch(() => {}).then(() => { if (on) setPic((p) => (p.now === want ? p : { now: want, old: p.now })); });
    return () => { on = false; };
  }, [want]);
  return (
    <div className="bk-cubes" aria-hidden="true">
      {pic.old && <img key={pic.old} src={pic.old} alt="" />}
      <img key={pic.now} src={pic.now} alt="" className={pic.old ? 'is-new' : undefined} />
    </div>
  );
}

type Fail = 'refused' | 'unsure' | 'offline';

export function BookCall(props: BookProps) {
  const uid = useId();
  const root = useRef<HTMLDivElement>(null);
  const lang = props.lang ?? readConfig()?.lang ?? 'en';
  const [locale, calLang] = LOCALES[lang] ?? [navigator.language?.startsWith('en') ? navigator.language : 'en-GB', 'en'];

  const [problem, setProblem] = useState<string | null>(() => (props.problem && props.problem in BOOK_PROBLEMS ? props.problem : fromUrl('problem', BOOK_PROBLEMS)));
  const [role, setRole] = useState<string | null>(() => (props.role && props.role in BOOK_ROLES ? props.role : fromUrl('role', BOOK_ROLES)));
  const [path, setPath] = useState<string | null>(() => (props.path && props.path in BOOK_PATHS ? props.path : null));

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [load, setLoad] = useState<'loading' | 'ok' | 'error'>('loading');
  const [times, setTimes] = useState<number[]>([]);
  const [zone, setZone] = useState(() => Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Warsaw');
  const [ownZone] = useState(zone);
  const [now] = useState(() => Date.now());
  const [day, setDay] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [slot, setSlot] = useState<number | null>(null);
  const [taken, setTaken] = useState(false);

  const [form, setForm] = useState({ name: '', email: '', company: '', teamSize: '', topic: (props.question ?? '').slice(0, 1000), newsletter: false, website: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState<Fail | null>(null);
  const [leadId, setLeadId] = useState<string | null>(null);
  const [bookingUid, setBookingUid] = useState<string | null>(null);
  const counted = useRef(false);
  /** The time whose booking got no readable answer: if it is taken on the next try, it was probably this visitor. */
  const unsureOf = useRef<number | null>(null);
  /** What takes the focus after the next render. */
  const focusNext = useRef<string | null>('.bk-h');

  const today = dayKey(now, zone);
  const monday = mondayOf(today);
  const days = useMemo(() => byDay(times, zone), [times, zone]);
  const firstDay = (from = '', in_ = days) => Object.keys(in_).sort().find((k) => k >= from) ?? null;
  const fmt = (key: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...o }).format(noon(key));
  const clock = useMemo(() => {
    const h12 = lang === 'en' && !!new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions().hour12;
    const f = new Intl.DateTimeFormat(locale, { timeZone: zone, hour: h12 ? 'numeric' : '2-digit', minute: '2-digit', hourCycle: h12 ? 'h12' : 'h23' });
    return { h12, at: (t: number) => f.format(t) };
  }, [lang, locale, zone]);

  /** New free times: keep the day when it still has some, else the first free one. */
  function take(list: number[], keep: string | null) {
    const d = byDay(list, zone);
    const k = keep && d[keep] ? keep : firstDay('', d);
    setTimes(list);
    setDay(k);
    setPage(k ? pageOf(k, monday) : 0);
    setLoad('ok');
  }
  const alive = useRef(true);
  async function fetchTimes() {
    setLoad('loading');
    try {
      const list = await loadTimes();
      if (alive.current) take(list, day);
    } catch {
      if (alive.current) setLoad('error');
    }
  }
  useEffect(() => {
    alive.current = true;
    void fetchTimes();
    return () => { alive.current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const sel = focusNext.current;
    if (!sel) return;
    focusNext.current = null;
    // after the dialog has opened (book-dialog.tsx) and put the focus on its first control
    const id = requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(sel)?.focus({ preventScroll: sel === '.bk-h' }));
    return () => cancelAnimationFrame(id);
  });

  /* ---- step 1 ---- */
  function pickDay(k: string, tapped = false) {
    if (!days[k]) return;
    setDay(k);
    setPage(pageOf(k, monday));
    setTaken(false);
    if (slot !== null && dayKey(slot, zone) !== k) setSlot(null);
    if (tapped && isPhone()) requestAnimationFrame(() => root.current?.querySelector('.bk-times')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }));
  }
  function pickSlot(t: number) {
    setSlot(t);
    setTaken(false);
    setFail(null);
    setStep(2);
    const empty = (['name', 'company', 'email'] as const).find((k) => !form[k]) ?? 'topic';
    // a phone would cover half the form with its keyboard before anyone has read it
    focusNext.current = isPhone() ? '.bk-h' : `[name="${empty}"]`;
  }
  function changeZone(z: string) {
    const d = byDay(times, z);
    const k = slot !== null ? dayKey(slot, z) : day && d[day] ? day : firstDay('', d);
    setZone(z);
    setDay(k);
    setPage(k ? pageOf(k, mondayOf(dayKey(now, z))) : 0);
  }
  /** Arrows walk the free days and the times; Tab goes from one group to the next. */
  function arrows(e: KeyboardEvent<HTMLElement>) {
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    const el = e.target as HTMLElement;
    if (!by) return;
    const side = Math.abs(by) === 1;
    const dir = side && document.documentElement.dir === 'rtl' ? -by : by;
    if (el.dataset.day) {
      e.preventDefault();
      let k = el.dataset.day;
      for (let i = 0; i < WEEKS * PAGES * 7; i += 1) {
        k = addDays(k, dir);
        if (!days[k]) continue;
        focusNext.current = `[data-day="${k}"]`;
        pickDay(k);
        return;
      }
    } else if (el.dataset.at) {
      e.preventDefault();
      const all = [...(root.current?.querySelectorAll<HTMLElement>('[data-at]') ?? [])];
      all[Math.max(0, Math.min(all.length - 1, all.indexOf(el) + (side ? dir : (by / 7) * 4)))]?.focus();
    }
  }

  /* ---- step 2 ---- */
  const set = (k: 'name' | 'email' | 'company' | 'teamSize' | 'topic' | 'website', v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (k in errors) setErrors((e) => ({ ...e, [k]: undefined }));
  };
  function check(): Errors {
    const e: Errors = {};
    if (!form.name.trim()) e.name = ERR.name;
    if (!form.company.trim()) e.company = ERR.company;
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(form.email.trim())) e.email = ERR.email;
    if (!form.teamSize) e.teamSize = ERR.teamSize;
    return e;
  }
  const showErrors = (e: Errors) => {
    setErrors(e);
    focusNext.current = '[aria-invalid="true"]:is(input), [aria-invalid="true"] input';
  };

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    if (busy || slot === null) return;
    setFail(null);
    const e = check();
    if (Object.keys(e).length) return showErrors(e);
    // The hidden field is filled: a bot, or a browser that fills everything. Never pretend to have booked.
    if (form.website) return setFail('refused');
    setBusy(true);
    const detail = { problem, role, path, teamSize: form.teamSize };
    let id: string | null = null;
    let reached = false;
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: form.name, email: form.email, company: form.company, teamSize: form.teamSize,
          problem, role, path, question: form.topic.trim() || null, newsletter: form.newsletter, consent: true, website: '',
        }),
      });
      reached = true;
      const body = (await res.json().catch(() => ({}))) as { id?: string; fields?: Errors };
      if (res.status === 400 && body.fields) {
        setBusy(false);
        return showErrors(body.fields);
      }
      if (res.ok && body.id) {
        id = body.id;
        setLeadId(id);
        if (!counted.current) emit('book_step1_submitted', detail);
        counted.current = true;
      }
    } catch { /* the call matters more than the record of it */ }

    const notes = [
      form.topic.trim(),
      `Company: ${form.company}`,
      `Team size: ${form.teamSize}`,
      problem && `Problem: ${BOOK_PROBLEMS[problem]}`,
      role && `I am: ${BOOK_ROLES[role]}`,
      path && `Path: ${BOOK_PATHS[path]}`,
      // without a stored lead nothing else would carry the tick
      !id && form.newsletter && 'Asked for the AI Espresso newsletter',
    ].filter(Boolean).join('\n');
    const out = await book({ at: slot, name: form.name.trim(), email: form.email.trim(), timeZone: zone, language: calLang, notes, leadId: id });
    setBusy(false);
    if (out.kind === 'booked') {
      setBookingUid(out.uid);
      setStep(3);
      focusNext.current = '.bk-h';
      emit('book_booked', detail);
    } else if (out.kind === 'taken' && unsureOf.current !== slot) {
      setSlot(null);
      setTaken(true);
      setStep(1);
      take(out.times ?? times.filter((t) => t !== slot), day);
      focusNext.current = '[data-at]';
    } else if (out.kind === 'refused') setFail('refused');
    else if (out.kind === 'unsure' && !reached) setFail('offline');
    else {
      unsureOf.current = slot;
      setFail('unsure');
    }
  }

  /* ---- drawing ---- */
  const fallback = () => {
    const u = new URL(site.booking);
    if (day) {
      u.searchParams.set('month', day.slice(0, 7));
      u.searchParams.set('date', day);
    }
    if (leadId) u.searchParams.set('metadata[leadId]', leadId);
    return u.href;
  };
  const wayOut = (
    <p className="bk-out">
      <a href={fallback()} target="_blank" rel="noopener">Book on Cal.com</a>
      <a data-own href={`mailto:${MAIL}`}>{MAIL}</a>
    </p>
  );

  const start = addDays(monday, page * WEEKS * 7);
  const end = addDays(start, WEEKS * 7 - 1);
  const month = (k: string) => fmt(k, { month: 'long' });
  const tabDay = day && day >= start && day <= end ? day : firstDay(start);

  const grid = (
    <div className="bk-days">
      <div className="bk-bar">
        <Own>{month(start)}{month(start) !== month(end) && ` – ${month(end)}`}</Own>
        <div className="bk-nav">
          <button type="button" aria-label="Earlier weeks" disabled={page === 0} onClick={() => setPage(page - 1)}><Chevron back /></button>
          <button type="button" aria-label="Later weeks" disabled={page >= PAGES - 1} onClick={() => setPage(page + 1)}><Chevron /></button>
        </div>
      </div>
      <div className="bk-grid" onKeyDown={arrows}>
        {Array.from({ length: 7 }, (_, i) => <span key={i} className="bk-wd" aria-hidden="true" data-own>{fmt(addDays(start, i), { weekday: lang === 'ar' ? 'narrow' : 'short' }).replace('.', '')}</span>)}
        {Array.from({ length: WEEKS * 7 }, (_, i) => {
          const k = addDays(start, i);
          return (
            <button
              key={k} type="button" className={`bk-key bk-day${k === today ? ' is-today' : ''}`} data-own data-day={k} aria-disabled={!days[k]} aria-pressed={k === day}
              tabIndex={k === tabDay ? 0 : -1} aria-label={fmt(k, { weekday: 'long', day: 'numeric', month: 'long' })} onClick={() => pickDay(k, true)}
            >
              {k.endsWith('-01') && <small>{fmt(k, { month: 'short' }).replace('.', '')}</small>}
              {Number(k.slice(8))}
            </button>
          );
        })}
      </div>
    </div>
  );

  let hours: ReactNode;
  if (load === 'loading') {
    hours = (
      <div className="bk-times" aria-busy="true">
        <div className="bk-bar" />
        {PARTS.map((p) => <div key={p} className="bk-part"><h3>{p}</h3><div>{Array.from({ length: 8 }, (_, i) => <span key={i} className="bk-key bk-time" />)}</div></div>)}
      </div>
    );
  } else if (load === 'error') {
    hours = (
      <div className="bk-times bk-none" role="alert">
        <p>The calendar did not load.</p>
        <button type="button" className="q-btn q-btn--lime" onClick={() => void fetchTimes()}>Try again</button>
        {wayOut}
      </div>
    );
  } else if (!times.length) {
    hours = (
      <div className="bk-times bk-none" role="status">
        <p>I have no free times right now. Write to me and I will find one.</p>
        <a data-own className="q-btn q-btn--lime" href={`mailto:${MAIL}`}>{MAIL}</a>
      </div>
    );
  } else {
    const onPage = !!(day && day >= start && day <= end);
    const next = firstDay(start) ?? firstDay();
    hours = !onPage && !(firstDay(start) && firstDay(start)! <= end) && next ? (
      <div className="bk-times bk-none">
        <p>No free times in these weeks.</p>
        <button type="button" className="q-btn q-btn--lime" onClick={() => { pickDay(next); focusNext.current = `[data-day="${next}"]`; }}><i>Next free day:</i> <Own>{fmt(next, { day: 'numeric', month: 'long' })}</Own></button>
      </div>
    ) : (
      <div className="bk-times" onKeyDown={arrows}>
        <div className="bk-bar">
          <span>Time</span>
          <label className="bk-zone"><i>Time zone:</i>{' '}
            <select data-own value={zone} onChange={(e) => changeZone(e.target.value)}>
              {zoneList(ownZone).map((z) => <option key={z} value={z}>{cityOf(z, lang)}</option>)}
            </select>
          </label>
        </div>
        {parts((day && days[day]) || [], zone).map((list, i) => list.length > 0 && (
          <div key={PARTS[i]} className="bk-part" role="group" aria-labelledby={`${uid}-part-${i}`}>
            <h3 id={`${uid}-part-${i}`}>{PARTS[i]}</h3>
            <div>{list.map((t) => <button key={t} type="button" className={`bk-key bk-time${clock.h12 ? ' is-h12' : ''}`} data-own data-at={t} aria-pressed={t === slot} onClick={() => pickSlot(t)}>{clock.at(t)}</button>)}</div>
          </div>
        ))}
      </div>
    );
  }

  const field = (k: 'name' | 'email' | 'company', label: string, type: string, auto: string, wide = false) => (
    <div className={`bk-field${wide ? ' is-wide' : ''}`}>
      <label htmlFor={`${uid}-${k}`}>{label}</label>
      <input
        id={`${uid}-${k}`} type={type} name={k} autoComplete={auto} value={form[k]} onChange={(e) => set(k, e.target.value)}
        aria-required="true" aria-invalid={errors[k] ? true : undefined} aria-describedby={errors[k] ? `${uid}-${k}-err` : undefined}
      />
      {errors[k] && <small className="bk-err" id={`${uid}-${k}-err`}>{errors[k]}</small>}
    </div>
  );
  const chips = ([
    ['Problem', problem && BOOK_PROBLEMS[problem], () => setProblem(null)],
    ['I am', role && BOOK_ROLES[role], () => setRole(null)],
    ['Path', path && BOOK_PATHS[path], () => setPath(null)],
  ] as const).filter(([, v]) => v);

  const calendarLink = () => {
    const z = (t: number) => new Date(t).toISOString().replace(/[-:]|\.\d+/g, '');
    return `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text: 'Wojciech Łuszczyński', dates: `${z(slot!)}/${z(slot! + 1_800_000)}` })}`;
  };

  if (step === 3 && slot !== null && day) {
    return (
      <div className="bk is-done" ref={root}>
        <div className="bk-step bk-done">
          <h2 className="bk-h" tabIndex={-1}><i>{SEE_YOU[noon(day).getUTCDay()]}</i> <mark data-own>{clock.at(slot)}</mark></h2>
          <p><i>The invitation with the Google Meet link goes to</i> <b data-own>{form.email.trim()}</b></p>
          <p>I read your notes before we talk.</p>
          <div className="bk-acts">
            <a className="q-btn q-btn--lime" href={calendarLink()} target="_blank" rel="noopener">Add to calendar</a>
            {bookingUid && <a className="q-btn q-btn--ghost" href={`https://cal.com/booking/${encodeURIComponent(bookingUid)}`} target="_blank" rel="noopener">Change or cancel</a>}
          </div>
          <Cubes day={day} still />
        </div>
      </div>
    );
  }

  return (
    <div className="bk" ref={root}>
      <aside className="bk-ticket">
        <div className="bk-who">
          <img src="/revolution/h/me-face.webp" alt="" width="40" height="40" />
          <div><b>A call with Wojciech Łuszczyński</b><p>30 minutes · Google Meet · English or Polish</p></div>
        </div>
        <div className="bk-when" aria-live="polite">
          {day && load === 'ok' && (
            <>
              <Own>{fmt(day, { weekday: 'long' })}</Own>
              <Own className="bk-date">{fmt(day, { day: 'numeric', month: 'long' })}</Own>
              {slot !== null ? <mark data-own>{clock.at(slot)}</mark> : <em>Pick a time</em>}
            </>
          )}
        </div>
        <Cubes day={load === 'ok' ? day : null} />
      </aside>

      <section className="bk-work" key={step}>
        {step === 1 ? (
          <div className={`bk-step bk-pick${load === 'loading' ? ' is-waiting' : ''}`} key="pick">
            <h2 className="bk-h" tabIndex={-1}>When suits you?</h2>
            {taken && <p className="bk-note" role="alert">Someone just took that time. Pick another one, your details are kept.</p>}
            <div className="bk-choose">{grid}{hours}</div>
          </div>
        ) : (
          <form className="bk-step bk-form" key="form" onSubmit={submit} noValidate>
            <button type="button" className="bk-back" disabled={busy} onClick={() => { setStep(1); setFail(null); focusNext.current = `[data-at="${slot}"]`; }}>Change the time</button>
            <h2 className="bk-h" tabIndex={-1}>Who am I meeting?</h2>
            <div className="bk-fields">
              {field('name', 'Name', 'text', 'name')}
              {field('company', 'Company', 'text', 'organization')}
              {field('email', 'Work email', 'email', 'email', true)}
              <fieldset className="bk-size is-wide" aria-invalid={errors.teamSize ? true : undefined} aria-describedby={errors.teamSize ? `${uid}-size-err` : undefined}>
                <legend>How many people work in sales, marketing and growth?</legend>
                <div>
                  {SIZES.map(([value, shown]) => (
                    <label key={value} className="bk-key">
                      <input type="radio" name="teamSize" value={value} checked={form.teamSize === value} onChange={() => set('teamSize', value)} />
                      <span dir="ltr">{shown}</span>
                    </label>
                  ))}
                </div>
                {errors.teamSize && <small className="bk-err" id={`${uid}-size-err`}>{errors.teamSize}</small>}
              </fieldset>
              <div className="bk-field is-wide">
                <label htmlFor={`${uid}-topic`}>What should we talk about? (optional)</label>
                <textarea id={`${uid}-topic`} name="topic" rows={2} maxLength={1000} placeholder="E.g. leads go quiet after the first call" value={form.topic} onChange={(e) => set('topic', e.target.value)} />
                {chips.length > 0 && (
                  <ul className="bk-chips" aria-label="Already picked on the page">
                    {chips.map(([k, v, drop]) => (
                      <li key={k}><span><i>{k}:</i> {v}</span><button type="button" onClick={drop} aria-label={REMOVE[k]}><X /></button></li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            {/* Honeypot: hidden from people and screen readers, filled only by bots. */}
            <div className="bk-hp" aria-hidden="true">
              <label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set('website', e.target.value)} /></label>
            </div>
            <label className="bk-check">
              <input type="checkbox" name="newsletter" checked={form.newsletter} onChange={(e) => setForm((f) => ({ ...f, newsletter: e.target.checked }))} />
              <span>Send me AI Espresso, the newsletter</span>
            </label>
            {fail && (
              <div className="bk-fail" role="alert">
                {fail === 'refused' && <p>The calendar did not take this booking. Your details are still here.</p>}
                {fail === 'unsure' && <p>The calendar did not answer. If an invitation is in your inbox, the call is booked. If not, book it here:</p>}
                {fail === 'offline' && <p>That did not go through. Check your connection and try again.</p>}
                {wayOut}
              </div>
            )}
            <div className="bk-foot">
              <button type="submit" className="q-btn q-btn--lime" aria-disabled={busy || undefined}>{busy ? 'Booking…' : 'Book the call'}</button>
              <div>
                <p>I keep this to prepare for our call and to write you a short brief. No newsletter unless you tick the box. <a href="/privacy/" target="_blank" rel="noopener">Privacy</a></p>
                <p>Cal.com keeps the booking.</p>
              </div>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
