/* Certificates on About: drawn badges (shield, hex, seal or ribbon, the issuer's mark in the medallion). Dark at rest; under
   the pointer the issuer's colour spreads from the medallion and a light passes once. The ones that open a public
   certificate come first and are links (data/credentials.ts, each address checked); the rest have no public address and say
   nothing about one. Nothing is listed that is not on his LinkedIn or in cv.ts. */
import './badges.css';
import { type ComponentType, type CSSProperties } from 'react';
import { certs } from './data/credentials';
import { markPath } from './brand-marks';
import { Ph, type PhName } from './ph';
import { tag } from './track';

type Shape = 'shield' | 'hex' | 'round' | 'ribbon';
/** `art`: the words on the badge when the full name is too long for it. `c`, `c2`: top and bottom of the lit fill. */
interface Look { name: string; art?: string; short: string; shape: Shape; c: string; c2: string; mark?: string; sign?: PhName }
const LOOKS: Look[] = [
  { name: 'AI Automation Explorer', short: 'Make', shape: 'hex', c: '#A62BE8', c2: '#5B0BA8', mark: 'Make' },
  { name: 'AI in business development', short: 'Google', shape: 'shield', c: '#4285F4', c2: '#1A56C4', mark: 'Google' },
  { name: 'Notion Advanced Badge', art: 'Notion Advanced', short: 'Notion', shape: 'round', c: '#2F8DEB', c2: '#1260B5', mark: 'Notion' },
  { name: 'Apple Search Ads Certification', art: 'Apple Search Ads', short: 'Apple', shape: 'ribbon', c: '#1A9BFA', c2: '#0A50D0', mark: 'Apple' },
  { name: 'Introduction to Generative AI', art: 'Generative AI', short: 'Google Cloud', shape: 'hex', c: '#EA4335', c2: '#B3261A', mark: 'Google Cloud' },
  { name: 'Introduction to Large Language Models', art: 'Large Language Models', short: 'Google Cloud', shape: 'hex', c: '#1E9E4A', c2: '#0C6B2E', mark: 'Google Cloud' },
  { name: 'Introduction to Responsible AI', art: 'Responsible AI', short: 'Google Cloud', shape: 'hex', c: '#E88A00', c2: '#A85200', mark: 'Google Cloud' },
  { name: 'Inbound Marketing Certification', art: 'Inbound Marketing', short: 'HubSpot', shape: 'hex', c: '#FF6A45', c2: '#C8391A', mark: 'HubSpot' },
  { name: 'Growth-Driven Design Academy', short: 'HubSpot', shape: 'hex', c: '#FF6A45', c2: '#C8391A', mark: 'HubSpot' },
  { name: 'Elements of AI Certificate', art: 'Elements of AI', short: 'Helsinki', shape: 'ribbon', c: '#6A65CC', c2: '#3D3A8C', sign: 'graduation-cap' },
  { name: 'Advanced Growth Series', short: 'Reforge', shape: 'shield', c: '#6C7BE0', c2: '#3B4AA8', sign: 'chart-line-up' },
  { name: 'GA4 Advanced Academy', short: 'Google', shape: 'shield', c: '#EF8A0C', c2: '#B85200', mark: 'GA4' },
  { name: 'Artificial Intelligence Micro-Certification (AIC)', art: 'Artificial Intelligence', short: 'Product School', shape: 'shield', c: '#4B7BF0', c2: '#1C46B8', sign: 'brackets-curly' },
  { name: 'Product-Led Growth Micro-Certification (PLGC)', art: 'Product‑Led Growth', short: 'Product School', shape: 'shield', c: '#1E9E6A', c2: '#0C6B46', sign: 'package' },
  { name: 'Bing Ads Accredited Professional', art: 'Bing Ads Accredited', short: 'Microsoft', shape: 'round', c: '#1B8DE0', c2: '#005094', mark: 'Microsoft' },
];
const SHAPE: Record<Shape, string> = {
  shield: 'M60 4 L112 18 V70 C112 104 88 124 60 136 C32 124 8 104 8 70 V18 Z',
  hex: 'M60 4 L114 34 V104 L60 136 L6 104 V34 Z',
  round: 'M60 10 A60 60 0 1 1 59.9 10 Z',
  ribbon: 'M12 4 H108 V108 L60 136 L12 108 Z',
};
const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const MS = () => <svg className="bdg-ms" viewBox="0 0 24 24" aria-hidden="true"><path d="M1 1h10.5v10.5H1z" /><path d="M12.5 1H23v10.5H12.5z" /><path d="M1 12.5h10.5V23H1z" /><path d="M12.5 12.5H23V23H12.5z" /></svg>;

function Art({ l, Mark }: { l: Look; Mark?: ComponentType<{ n: string }> }) {
  const id = 'bdg-' + slug(l.name), d = SHAPE[l.shape];
  /* one string, not a line per text node: the page is translated by whole strings, and a name stays as it is */
  const name = l.art ?? l.name;
  const p = l.mark && markPath(l.mark);
  return (
    <span className="bdg__art" style={{ '--c': l.c, '--c2': l.c2 } as CSSProperties}>
      <svg viewBox="0 0 120 140" width="120" height="140" aria-hidden="true">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A3A3A" /><stop offset="1" stopColor="#1A1A1A" /></linearGradient>
          <linearGradient id={`${id}-c`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={l.c} /><stop offset="1" stopColor={l.c2} /></linearGradient>
          <linearGradient id={`${id}-l`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
          <clipPath id={`${id}-s`}><path d={d} /></clipPath>
        </defs>
        <path d={d} fill={`url(#${id})`} />
        <g clipPath={`url(#${id}-s)`}>
          <circle className="bdg__fill" cx="60" cy="36" r="112" fill={`url(#${id}-c)`} />
          <g transform="skewX(-18)"><rect className="bdg__light" x="-50" y="-10" width="46" height="160" fill={`url(#${id}-l)`} /></g>
        </g>
        <path d={d} fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2" transform="translate(60 70) scale(.88) translate(-60 -70)" />
        <circle cx="60" cy="36" r="13" fill="#fff" />
        <text x="60" y="61" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#fff" fillOpacity=".86" letterSpacing=".1em">{l.short.toUpperCase()}</text>
        <path d="M30 108 H90 L84 115 L90 122 H30 L36 115 Z" fill="#fff" />
        <text className="bdg__word" x="60" y="118" textAnchor="middle" fontSize="7.5" fontWeight="700" letterSpacing=".14em">CERTIFIED</text>
      </svg>
      <span className="bdg__name" aria-hidden="true">{name}</span>
      <span className="bdg__logo">{l.mark === 'Microsoft' ? <MS /> : p ? <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={p} /></svg> : l.mark && Mark ? <Mark n={l.mark} /> : l.sign && <Ph n={l.sign} />}</span>
    </span>
  );
}

const CERTS_URL = 'https://www.linkedin.com/in/wojciech-luszczynski/details/certifications/';
const LIST = LOOKS.map((l) => ({ l, c: certs.find((c) => c.name === l.name)! })).filter((x) => x.c).sort((a, b) => +!!b.c.href - +!!a.c.href);
const issuer = (i: string) => (i === 'Univ. Helsinki' ? 'University of Helsinki' : i);
export function Badges({ Mark }: { Mark?: ComponentType<{ n: string }> }) {
  return (
    <section className="bdgs wrap" id="certs" aria-labelledby="certs-h">
      <div className="bdgs__top"><h2 className="bdgs__h" id="certs-h">Certified in growth, analytics and AI</h2><a href={CERTS_URL} target="_blank" rel="noopener">Verify on LinkedIn <Ph n="arrow-up-right" /></a></div>
      <ul className="bdgs__row">
        {LIST.map(({ l, c }) => {
          const body = <><Art l={l} Mark={Mark} /><span className="bdg__cap"><b>{c.name.replace(/ Certificate$/, '')}</b><small>{issuer(c.issuer)}</small>{c.href && <em>View certificate</em>}</span></>;
          return <li key={c.name}>{c.href ? <a className="bdg" href={c.href} target="_blank" rel="noopener" {...tag('Certificate', 'about_certificates')}>{body}</a> : <div className="bdg">{body}</div>}</li>;
        })}
      </ul>
    </section>
  );
}
