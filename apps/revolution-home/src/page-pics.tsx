/* The pictures of the pages that had none: rendered objects on GTM, Marketing, Growth and Library, the ticket on Contact.
   Styles in page-pics.css. */
import './page-pics.css';
import type { ReactNode } from 'react';

/* One rendered object, light for the light page and graphite for the dark one. Transparent, so its shadow falls on the page
   itself. The one that is not shown is never fetched (lazy). Only digits and makers' marks are on it: no words to translate. */
function Obj({ k }: { k: string }) {
  return <>{['', '-d'].map((d) => <img key={d} className={d ? 'ob3__d' : 'ob3__l'} src={`/revolution/h/objects/${k}${d}.webp`} srcSet={`/revolution/h/objects/${k}${d}-s.webp 840w, /revolution/h/objects/${k}${d}.webp 1680w`} sizes="(max-width: 1179px) 100vw, 800px" width="1680" height="1545" alt="" loading="lazy" decoding="async" />)}</>;
}

/* A small object for one answer on Contact, on the ticket's own colour. The word next to it says what it is. */
export function Answer({ k }: { k: string }) {
  return <span className="c-ob" aria-hidden="true">{['', '-d'].map((d) => <img key={d} className={d ? 'ob3__d' : 'ob3__l'} src={`/revolution/h/objects/c-${k}${d}.webp`} width="480" height="480" alt="" loading="lazy" decoding="async" />)}</span>;
}

/* ---------- the tops of GTM, Marketing and Growth ---------- */
const LABEL = {
  gtm: 'Four tools wired into one account with one score, and nothing goes out without your approval',
  marketing: 'Four channels with their budget and deals. The channel without deals has no budget',
  growth: 'Four steps from a visit to a paying customer. The biggest loss is between the visit and the sign-up',
};
export function LensPic({ k }: { k: keyof typeof LABEL }) {
  return <div className={`ob3 ob3--${k}`} role="img" aria-label={LABEL[k]}><Obj k={k} />{k !== 'marketing' && <span className="ob3__s">Sample data</span>}</div>;
}

/* ---------- Contact: the brief as a ticket that fills in with the answers ---------- */
export function BriefTicket({ areas, team, start, note }: { areas: string[]; team?: string; start?: string; note: boolean }) {
  /* "Added" is always in the page (hidden while the row is empty), so the translation tables see it */
  const rows: [string, ReactNode][] = [
    ['Topic', areas.length ? areas.map((a) => <span key={a}>{a}</span>) : null],
    ['Team', team ? <span>{team}</span> : null],
    ['Start', start ? <span>{start}</span> : null],
    ['Notes', note],
  ];
  const last = rows.reduce((l, [, x], i) => (x ? i : l), -1);
  return (
    <div className="bt" aria-hidden="true">
      <p className="bt__h"><img src="/revolution/h/brand/favicon.svg?v=13" alt="" width="36" height="36" /><b>Your call</b></p>
      <dl>{rows.map(([t, x], i) => <div key={t} className={x ? (i === last ? 'on' : undefined) : 'is-empty'}><dt>{t}</dt><dd>{i === 3 ? <span>Added</span> : x}</dd></div>)}</dl>
      <p className="bt__f"><b>30 min</b><span>I reply within one business day</span></p>
    </div>
  );
}

/* ---------- Library: a drawer of files ---------- */
export function FileDrawer() {
  return <div className="ob3 ob3--library" aria-hidden="true"><Obj k="library" /></div>;
}
