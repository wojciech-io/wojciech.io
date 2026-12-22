import { useRef, useState, type FormEvent } from 'react';

/* ---------- AI Espresso: the sign-up (the page itself is espresso.tsx) ---------- */
export const FOLLOW: [string, string][] = [['Claude', 'https://www.anthropic.com/claude'], ['OpenAI', 'https://openai.com/'], ['Gemini', 'https://gemini.google.com/'], ['Perplexity', 'https://www.perplexity.ai/'], ['GitHub', 'https://github.com/'], ['AWS', 'https://aws.amazon.com/'], ['Cloudflare', 'https://www.cloudflare.com/'], ['HubSpot', 'https://www.hubspot.com/'], ['Salesforce', 'https://www.salesforce.com/'], ['Pipedrive', 'https://www.pipedrive.com/'], ['Apollo', 'https://www.apollo.io/'], ['Lemlist', 'https://www.lemlist.com/'], ['Smartlead', 'https://www.smartlead.ai/'], ['Slack', 'https://slack.com/'], ['Notion', 'https://www.notion.com/'], ['n8n', 'https://n8n.io/'], ['Make', 'https://www.make.com/'], ['Zapier', 'https://zapier.com/'], ['ElevenLabs', 'https://elevenlabs.io/'], ['PostHog', 'https://posthog.com/'], ['Mixpanel', 'https://mixpanel.com/'], ['GA4', 'https://marketingplatform.google.com/about/analytics/'], ['Tag Manager', 'https://marketingplatform.google.com/about/tag-manager/'], ['BigQuery', 'https://cloud.google.com/bigquery'], ['Looker', 'https://cloud.google.com/looker'], ['Google Ads', 'https://ads.google.com/'], ['Semrush', 'https://www.semrush.com/'], ['LinkedIn', 'https://www.linkedin.com/'], ['Meta', 'https://www.meta.com/'], ['Supabase', 'https://supabase.com/'], ['Astro', 'https://astro.build/'], ['Sentry', 'https://sentry.io/']];
export function SignUp({ id }: { id: string }) {
  const t0 = useRef(Date.now());
  const [st, setSt] = useState<'idle' | 'busy' | 'ok'>('idle');
  const [err, setErr] = useState('');
  const [bad, setBad] = useState<'email' | 'consent' | null>(null);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); if (st === 'busy') return;
    const f = e.currentTarget, v = (f.elements.namedItem('email') as HTMLInputElement).value.trim();
    setErr(''); setBad(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { setErr('Please enter a valid email address.'); setBad('email'); (f.elements.namedItem('email') as HTMLInputElement).focus(); return; }
    if (!(f.elements.namedItem('consent') as HTMLInputElement).checked) { setErr('Please tick the consent box. It is required to send you the newsletter.'); setBad('consent'); return; }
    setSt('busy');
    try {
      // the live endpoint answers on wojciech.io only; a local preview shows the next step and sends nothing
      if (/(^|\.)wojciech\.io$/.test(location.hostname)) {
        const r = await fetch('/api/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: v, consent: true, website: (f.elements.namedItem('website') as HTMLInputElement).value || '', elapsed: Date.now() - t0.current }) });
        if (!r.ok) throw new Error();
      }
      // announced for the analytics module (consent-analytics.ts): where the form sat, never the address
      window.dispatchEvent(new CustomEvent('wio:newsletter-signup', { detail: { location: id } }));
      setSt('ok');
    } catch { setErr('Something went wrong. Try again.'); setSt('idle'); }
  };
  if (st === 'ok') return <div className="q-nlok" role="status" tabIndex={-1}><b>One click left. Check your inbox.</b><span>We sent a confirmation link. Click it and the next issue is yours.</span><small>Nothing after a minute or two? Look in spam or the promotions tab.</small></div>;
  return (
    <form className="q-nlf" noValidate onSubmit={submit} aria-busy={st === 'busy'}>
      <div className="q-nlf__row">
        <input type="email" name="email" required placeholder="you@company.com" aria-label="Email address" autoComplete="email" inputMode="email" autoCapitalize="off" spellCheck={false} aria-invalid={bad === 'email' || undefined} aria-describedby={id + '-s'} />
        <button className="q-btn q-btn--lime" type="submit" disabled={st === 'busy'}>Subscribe free</button>
      </div>
      <input className="q-hp" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <label className="q-nlf__c"><input type="checkbox" name="consent" required aria-invalid={bad === 'consent' || undefined} aria-describedby={id + '-s'} /><span>I agree to get AI Espresso by email. <a href="https://wojciech.io/terms/" target="_blank" rel="noopener">Terms</a> and <a href="privacy.html">Privacy</a>. Unsubscribe anytime.</span></label>
      <p className="q-nlf__s" id={id + '-s'} role="status" aria-live="polite">{err}</p>
    </form>
  );
}
