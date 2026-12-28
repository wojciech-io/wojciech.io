/* Book a call as a ticket: the time first, then one form, then the finished ticket. The black half with the day and the hour
   stays in place through all three steps, and the confirmation mail shows the same ticket. book-dialog.tsx opens it over every React page,
   book-astro.tsx over every Astro page.

   The free times come from Cal.com's public API (book-cal.ts). The form first stores the lead through POST /api/lead, then
   books the time with Cal.com, tagged with the lead id so the booking webhook finds the lead. When the lead cannot be
   stored, the time is booked all the same: the visitor came for the call.

   Usage: <BookCall problem="leads-go-cold" role="sales" path="build" question="..." />
   Missing props fall back to ?problem= and ?role= in the address. They are not shown, they go along with the lead.

   Analytics: dispatches `wio:book` on window with detail { event: 'book_step1_submitted' | 'book_booked', problem,
   role, path }. No personal data in it. consent-analytics.ts sends it to PostHog and GA4 after consent.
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
import { book, byDay, dayKey, loadTimes, noon, offer } from './book-cal';
import { cityOf, zoneList } from './book-zones';

export const BOOK_PROBLEMS: Record<string, string> = {
  'leads-go-cold': 'Leads go cold',
  'ad-budget-leaks': 'Ad budget leaks',
  'funnel-drops': 'Funnel drops',
  'nobody-trusts-the-number': 'Nobody trusts the numbers',
  'crm-is-a-mess': 'The CRM is a mess',
  'internal-tool': 'We need an internal tool',
};
export const BOOK_ROLES: Record<string, string> = { founder: 'Founder or CEO', sales: 'Sales', marketing: 'Marketing', revops: 'RevOps' };
export const BOOK_PATHS: Record<string, string> = { audit: 'Audit', build: 'Build', fractional: 'Fractional' };
const ERR = { name: 'Add your name', email: 'Add an email I can reply to' } as const;
type Field = keyof typeof ERR;
type Errors = Partial<Record<Field, string>>;
/** Days shown at once. */
const ROW = 5;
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

const isPhone = () => matchMedia('(max-width: 640px)').matches;
const Chevron = ({ back = false }) => <svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d={back ? 'M165.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L91.31,128Z' : 'M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z'} /></svg>;
/** A value that Intl or the visitor wrote: never a key of the string tables. */
const Own = ({ children, className }: { children: ReactNode; className?: string }) => <span data-own className={className}>{children}</span>;

type Fail = 'refused' | 'unsure' | 'offline';

export function BookCall(props: BookProps) {
  const uid = useId();
  const root = useRef<HTMLDivElement>(null);
  const lang = props.lang ?? readConfig()?.lang ?? 'en';
  const [locale, calLang] = LOCALES[lang] ?? [navigator.language?.startsWith('en') ? navigator.language : 'en-GB', 'en'];

  const [problem] = useState<string | null>(() => (props.problem && props.problem in BOOK_PROBLEMS ? props.problem : fromUrl('problem', BOOK_PROBLEMS)));
  const [role] = useState<string | null>(() => (props.role && props.role in BOOK_ROLES ? props.role : fromUrl('role', BOOK_ROLES)));
  const [path] = useState<string | null>(() => (props.path && props.path in BOOK_PATHS ? props.path : null));

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [load, setLoad] = useState<'loading' | 'ok' | 'error'>('loading');
  const [times, setTimes] = useState<number[]>([]);
  const [zone, setZone] = useState(() => Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Warsaw');
  const [ownZone] = useState(zone);
  const [day, setDay] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [slot, setSlot] = useState<number | null>(null);
  /** The hour under the mouse, shown faintly on the ticket before the click. */
  const [peek, setPeek] = useState<number | null>(null);
  const [taken, setTaken] = useState(false);

  const [form, setForm] = useState({ name: '', email: '', topic: (props.question ?? '').slice(0, 1000), website: '' });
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

  const days = useMemo(() => offer(byDay(times, zone), zone), [times, zone]);
  const free = Object.keys(days).sort();
  const fmt = (key: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...o }).format(noon(key));
  const clock = useMemo(() => {
    const h12 = lang === 'en' && !!new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions().hour12;
    const f = new Intl.DateTimeFormat(locale, { timeZone: zone, hour: h12 ? 'numeric' : '2-digit', minute: '2-digit', hourCycle: h12 ? 'h12' : 'h23' });
    // British English knows CET, American English knows EST
    const z = new Intl.DateTimeFormat(h12 ? 'en-US' : 'en-GB', { timeZone: zone, timeZoneName: 'short' });
    /** The hour in the size of the ticket: the digits, then what stands small beside them. */
    const parts = (t: number) => {
      const p = f.formatToParts(t);
      return {
        digits: p.filter((x) => x.type !== 'dayPeriod').map((x) => x.value).join('').trim(),
        half: p.find((x) => x.type === 'dayPeriod')?.value.toUpperCase() ?? null,
        zone: z.formatToParts(t).find((x) => x.type === 'timeZoneName')?.value ?? '',
      };
    };
    return { at: (t: number) => f.format(t), parts };
  }, [lang, locale, zone]);

  /** New free times: keep the day when it still has some, else the first free one. */
  function show(list: number[], z: string, keep: string | null) {
    const keys = Object.keys(offer(byDay(list, z), z)).sort();
    const k = keep && keys.includes(keep) ? keep : keys[0] ?? null;
    setDay(k);
    setPage(k ? Math.floor(keys.indexOf(k) / ROW) : 0);
  }
  function take(list: number[], keep: string | null) {
    setTimes(list);
    show(list, zone, keep);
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
    const focus = () => {
      focusNext.current = null;
      root.current?.querySelector<HTMLElement>(sel)?.focus({ preventScroll: sel === '.bk-h' });
    };
    // The step is on the page already, so the focus moves with it. A frame of waiting here once lost it: a render in between
    // cancelled the frame, or the browser drew none, and "Your call is booked" was never read out.
    const dialog = root.current?.closest('dialog');
    if (!dialog || dialog.open) return focus();
    // Only the first time: after the dialog has opened (book-dialog.tsx) and put the focus on its first control.
    const id = requestAnimationFrame(focus);
    return () => cancelAnimationFrame(id);
  });

  /* ---- step 1 ---- */
  function pickDay(k: string) {
    setDay(k);
    setPage(Math.floor(free.indexOf(k) / ROW));
    setTaken(false);
    if (slot !== null && dayKey(slot, zone) !== k) setSlot(null);
  }
  function turn(by: 1 | -1) {
    const k = free[(page + by) * ROW];
    if (k) pickDay(k);
  }
  function pickSlot(t: number) {
    setSlot(t);
    setPeek(null);
    setTaken(false);
    setFail(null);
    setStep(2);
    const empty = (['name', 'email'] as const).find((k) => !form[k]) ?? 'topic';
    // a phone would cover half the form with its keyboard before anyone has read it
    focusNext.current = isPhone() ? '.bk-h' : `[name="${empty}"]`;
  }
  function changeZone(z: string) {
    setZone(z);
    setSlot(null);
    show(times, z, day);
  }
  /** Arrows walk the free days and the times; Tab goes from one group to the next. */
  function arrows(e: KeyboardEvent<HTMLElement>) {
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -4, ArrowDown: 4 }[e.key];
    const el = e.target as HTMLElement;
    if (!by) return;
    const dir = Math.abs(by) === 1 && document.documentElement.dir === 'rtl' ? -by : by;
    if (el.dataset.day && Math.abs(by) === 1) {
      e.preventDefault();
      const k = free[free.indexOf(el.dataset.day) + dir];
      if (!k) return;
      focusNext.current = `[data-day="${k}"]`;
      pickDay(k);
    } else if (el.dataset.at) {
      e.preventDefault();
      const all = [...(root.current?.querySelectorAll<HTMLElement>('[data-at]') ?? [])];
      all[Math.max(0, Math.min(all.length - 1, all.indexOf(el) + dir))]?.focus();
    }
  }

  /* ---- step 2 ---- */
  const set = (k: 'name' | 'email' | 'topic' | 'website', v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (k in errors) setErrors((e) => ({ ...e, [k]: undefined }));
  };
  function check(): Errors {
    const e: Errors = {};
    if (!form.name.trim()) e.name = ERR.name;
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(form.email.trim())) e.email = ERR.email;
    return e;
  }
  const showErrors = (e: Errors) => {
    setErrors(e);
    focusNext.current = '[aria-invalid="true"]';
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
    const detail = { problem, role, path };
    let id: string | null = null;
    let reached = false;
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: form.name, email: form.email,
          problem, role, path, question: form.topic.trim() || null, pickedAt: new Date(slot).toISOString(), timeZone: zone, consent: true, website: '',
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
      problem && `Problem: ${BOOK_PROBLEMS[problem]}`,
      role && `I am: ${BOOK_ROLES[role]}`,
      path && `Path: ${BOOK_PATHS[path]}`,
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

  const pages = Math.ceil(free.length / ROW);
  const row = free.slice(page * ROW, page * ROW + ROW);
  const tabDay = day && row.includes(day) ? day : row[0];
  const wait = load === 'loading';

  let pick: ReactNode;
  if (load === 'error') {
    pick = (
      <div className="bk-none" role="alert">
        <p>The calendar did not load.</p>
        <button type="button" className="q-btn q-btn--lime" onClick={() => void fetchTimes()}>Try again</button>
        {wayOut}
      </div>
    );
  } else if (!wait && !free.length) {
    pick = (
      <div className="bk-none" role="status">
        <p>I have no free times right now. Write to me and I will find one.</p>
        <a data-own className="q-btn q-btn--lime" href={`mailto:${MAIL}`}>{MAIL}</a>
      </div>
    );
  } else {
    pick = (
      <div className="bk-pick" aria-busy={wait || undefined} onKeyDown={arrows}>
        <p className="bk-facts">30 minutes · Google Meet · English or Polish</p>
        <div className="bk-days">
          {wait ? Array.from({ length: ROW }, (_, i) => <span key={i} className="bk-key bk-day" />) : row.map((k) => (
            <button key={k} type="button" className="bk-key bk-day" data-own data-day={k} aria-pressed={k === day} tabIndex={k === tabDay ? 0 : -1} aria-label={fmt(k, { weekday: 'long', day: 'numeric', month: 'long' })} onClick={() => pickDay(k)}>
              <small>{fmt(k, { weekday: lang === 'ar' ? 'long' : 'short' }).replace('.', '')}</small>
              {Number(k.slice(8))}
            </button>
          ))}
        </div>
        <div className="bk-hours">
          {wait ? Array.from({ length: 8 }, (_, i) => <span key={i} className="bk-key bk-time" />)
            : ((day && days[day]) || []).map((t) => <button key={t} type="button" className="bk-key bk-time" data-own data-at={t} aria-pressed={t === slot} onPointerEnter={(e) => e.pointerType === 'mouse' && setPeek(t)} onPointerLeave={() => setPeek(null)} onClick={() => pickSlot(t)}>{clock.at(t)}</button>)}
        </div>
        <div className="bk-under">
          <label className="bk-zone"><i>Time zone:</i>{' '}
            <select data-own value={zone} onChange={(e) => changeZone(e.target.value)}>
              {zoneList(ownZone).map((z) => <option key={z} value={z}>{cityOf(z, lang)}</option>)}
            </select>
          </label>
          <div className="bk-nav">
            <button type="button" aria-label="Earlier weeks" disabled={page === 0} onClick={() => turn(-1)}><Chevron back /></button>
            <button type="button" aria-label="Later weeks" disabled={page >= pages - 1} onClick={() => turn(1)}><Chevron /></button>
          </div>
        </div>
      </div>
    );
  }

  const field = (k: 'name' | 'email', label: string, type: string, auto: string) => (
    <div className="bk-field">
      <label htmlFor={`${uid}-${k}`}>{label}</label>
      <input
        id={`${uid}-${k}`} type={type} name={k} autoComplete={auto} value={form[k]} onChange={(e) => set(k, e.target.value)}
        aria-required="true" aria-invalid={errors[k] ? true : undefined} aria-describedby={errors[k] ? `${uid}-${k}-err` : undefined}
      />
      {errors[k] && <small className="bk-err" id={`${uid}-${k}-err`}>{errors[k]}</small>}
    </div>
  );
  const calendarLink = () => {
    const z = (t: number) => new Date(t).toISOString().replace(/[-:]|\.\d+/g, '');
    return `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text: 'Wojciech Łuszczyński', dates: `${z(slot!)}/${z(slot! + 1_800_000)}` })}`;
  };

  /* The black half of the ticket. Until an hour is picked its place is kept by faint digits, which are only for the eye. */
  const lit = step !== 1 || slot !== null;
  const shown = lit ? slot : peek;
  const hour = shown !== null ? clock.parts(shown) : null;
  const dayLine = day && load === 'ok' ? <Own className="bk-day-line">{fmt(day, { weekday: 'long', day: 'numeric', month: 'long' })}</Own> : <span className="bk-day-line">When suits you?</span>;
  const hourLine = (
    <span data-own dir="ltr" className={`bk-clock${lit ? ' is-lit' : hour ? ' is-peek' : ''}`} aria-hidden={lit ? undefined : true} key={lit ? `at-${slot}` : 'open'}>
      <span>{hour?.digits ?? '00:00'}</span>{hour && <small>{hour.half && <b>{hour.half}</b>} {hour.zone}</small>}
    </span>
  );
  const host = (
    <div className="bk-host">
      <img src="/revolution/assets/book/host.webp" alt="" width="44" height="44" />
      <p><b>1:1 call</b> <span>with Wojciech Luszczynski</span></p>
    </div>
  );

  if (step === 3 && slot !== null && day) {
    return (
      <div className="bk is-done" ref={root}>
        <header className="bk-top">
          {host}
          <p className="bk-when">{dayLine} {hourLine}</p>
        </header>
        <div className="bk-done">
          <dl className="bk-stub">
            <div className={form.name.trim().length > 22 ? 'is-long' : undefined}><dt>Guest</dt><dd data-own>{form.name.trim()}</dd></div>
            <div><dt>Length</dt><dd>30 minutes</dd></div>
            <div><dt>Where</dt><dd data-own>Google Meet</dd></div>
            <div><dt>Link</dt><dd>in the invitation</dd></div>
          </dl>
          <h2 className="bk-h" tabIndex={-1}>Your call is booked</h2>
          <p><i>The invitation with the Google Meet link goes to</i> <b data-own>{form.email.trim()}</b></p>
          <p>I read your notes before we talk.</p>
          <div className="bk-acts">
            <a className="q-btn q-btn--lime" href={calendarLink()} target="_blank" rel="noopener">Add to calendar</a>
            {bookingUid && <a className="q-btn q-btn--ghost" href={`https://cal.com/booking/${encodeURIComponent(bookingUid)}`} target="_blank" rel="noopener">Change or cancel</a>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bk" ref={root}>
      <header className="bk-top">
        {host}
        <h2 className="bk-h bk-when" tabIndex={-1} aria-live="polite">{dayLine} {hourLine}</h2>
      </header>

      {step === 1 ? (
        <section className="bk-work" key="pick">
          {taken && <p className="bk-note" role="alert">Someone just took that time. Pick another one, your details are kept.</p>}
          {pick}
        </section>
      ) : (
        <form className="bk-work bk-form" key="form" onSubmit={submit} noValidate>
          {field('name', 'Name', 'text', 'name')}
          {field('email', 'Work email', 'email', 'email')}
          <div className="bk-field">
            <label htmlFor={`${uid}-topic`}>What should we talk about? (optional)</label>
            <textarea id={`${uid}-topic`} name="topic" rows={2} maxLength={1000} value={form.topic} onChange={(e) => set('topic', e.target.value)} />
          </div>
          {/* Honeypot: hidden from people and screen readers, filled only by bots. */}
          <div className="bk-hp" aria-hidden="true">
            <label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set('website', e.target.value)} /></label>
          </div>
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
            <button type="button" className="bk-back" disabled={busy} onClick={() => { setStep(1); setFail(null); focusNext.current = `[data-at="${slot}"]`; }}>Change the time</button>
          </div>
          <p className="bk-legal">I keep this to prepare for our call and to write you a short brief. <a href="/privacy/" target="_blank" rel="noopener">Privacy</a></p>
        </form>
      )}
    </div>
  );
}
