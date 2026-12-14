/* AI Espresso sign-up in the article rail. Same contract as the production
   footer form (src/components/layout/FooterNewsletter.astro): POST /api/subscribe
   with the email, the mandatory consent, the honeypot and the time since load. */
import { useEffect, useRef, useState, type FormEvent } from 'react';

type State = { k: 'idle' | 'sending' | 'error'; msg?: string } | { k: 'done'; email: string };

const cup = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z" /><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17" /><path d="M8 3v2M12 3v2" /></svg>;

export function Espresso() {
  const [s, setS] = useState<State>({ k: 'idle' });
  const loadedAt = useRef(Date.now());
  const email = useRef<HTMLInputElement>(null);
  const consent = useRef<HTMLInputElement>(null);
  const trap = useRef<HTMLInputElement>(null);
  const status = useRef<HTMLSpanElement>(null);
  const msg = s.k === 'error' ? s.msg : '';
  /* The rail scrolls when it is taller than the window: bring a new message into view, again once the
     form has finished opening (.45s), since the part still folded away does not count as scrollable. */
  useEffect(() => {
    if (!msg) return;
    const show = () => status.current?.scrollIntoView({ block: 'nearest' });
    show(); const t = setTimeout(show, 500);
    return () => clearTimeout(t);
  }, [msg]);

  const fail = (msg: string, el?: HTMLInputElement | null) => { setS({ k: 'error', msg }); el?.focus(); };

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = email.current?.value.trim().toLowerCase() ?? '';
    if (!value || !email.current?.validity.valid) return fail('Please enter a valid email address.', email.current);
    if (!consent.current?.checked) return fail('Please tick the consent box. It is required to send you the newsletter.', consent.current);
    setS({ k: 'sending' });
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: value, consent: true, website: trap.current?.value ?? '', elapsed: Date.now() - loadedAt.current }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) return fail(data.error || 'Something went wrong. Try again.');
      setS({ k: 'done', email: value });
    } catch {
      fail('Something went wrong. Try again.');
    }
  }

  if (s.k === 'done') {
    return (
      <div className="z-esp is-open" role="status">
        <span className="z-esp__top">{cup}<b>One click left</b></span>
        <span className="z-esp__more"><span>Check your inbox. We sent a confirmation link to <b>{s.email}</b>.</span></span>
      </div>
    );
  }

  return (
    <form className={`z-esp${s.k === 'idle' ? '' : ' is-open'}`} onSubmit={send} noValidate>
      <span className="z-esp__top">{cup}<b>AI Espresso</b><small>1 min</small></span>
      <span className="z-esp__more">
        <span>Have a minute? One short note a week on what changed in AI for revenue teams.</span>
        <input ref={email} type="email" name="email" required autoComplete="email" placeholder="you@company.com" aria-label="Email for AI Espresso" />
        <span className="z-esp__hp" aria-hidden="true"><label htmlFor="z-esp-website">Leave this field empty</label><input ref={trap} id="z-esp-website" type="text" name="website" tabIndex={-1} autoComplete="off" /></span>
        <label className="z-esp__consent"><input ref={consent} type="checkbox" name="consent" required /><span>I agree to receive the AI Espresso newsletter by email from Wojciech Łuszczyński and accept the <a href="/terms/">Terms</a> and <a href="/privacy/">Privacy policy</a>. Unsubscribe anytime.</span></label>
        <button type="submit" disabled={s.k === 'sending'} data-mp-cta="AI Espresso" data-mp-location="insight_rail">{s.k === 'sending' ? 'Sending...' : 'Grab an espresso'}</button>
        <span ref={status} className="z-esp__status" role="status" aria-live="polite">{msg}</span>
      </span>
    </form>
  );
}
