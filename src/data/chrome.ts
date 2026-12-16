// The menu and the footer of the Astro pages: the same groups, words and order as the React pages
// (MENU and Footer in apps/revolution-home/src/main.tsx). The words are written in English here and looked up in
// src/data/revolution-i18n/<lang>.json, so both halves of the site say the same thing in all nine languages.
import pl from './revolution-i18n/pl.json';
import de from './revolution-i18n/de.json';
import es from './revolution-i18n/es.json';
import it from './revolution-i18n/it.json';
import dk from './revolution-i18n/dk.json';
import no from './revolution-i18n/no.json';
import jp from './revolution-i18n/jp.json';
import ar from './revolution-i18n/ar.json';
import type { UiLocale } from './uiStrings';
import type { PhosphorName } from './phosphor';

const TABLES: Partial<Record<UiLocale, Record<string, string>>> = { pl, de, es, it, dk, no, jp, ar };

/** Names and terms that read the same in every language, so the tables leave them out. */
export const CHROME_INVARIANT = new Set(['GTM', 'RevOps', 'AI Academy', 'AI Espresso', 'NotchCue', 'LinkedIn', 'GitHub']);

/** Words only the Astro pages show, so the shared tables do not carry them. All eight languages, or the test fails. */
export const CHROME_OWN: Record<string, Partial<Record<UiLocale, string>>> = {
  Articles: { pl: 'Artykuły', de: 'Artikel', es: 'Artículos', it: 'Articoli', dk: 'Artikler', no: 'Artikler', jp: '記事', ar: 'المقالات' },
  Terms: { pl: 'Regulamin', de: 'Nutzungsbedingungen', es: 'Términos', it: 'Termini', dk: 'Vilkår', no: 'Vilkår', jp: '利用規約', ar: 'الشروط' },
  updated: { pl: 'aktualizacja', de: 'aktualisiert', es: 'actualizado', it: 'aggiornato', dk: 'opdateret', no: 'oppdatert', jp: '更新', ar: 'آخر تحديث' },
  Now: { pl: 'Teraz', de: 'Aktuell', es: 'Ahora', it: 'Adesso', dk: 'Lige nu', no: 'Akkurat nå', jp: '現在', ar: 'الآن' },
};

/** The word in the page's language. A table that lacks it leaves the English word (chrome.test.ts fails on that). */
export function chromeText(locale: UiLocale) {
  const table = TABLES[locale];
  return (en: string): string => table?.[en] ?? CHROME_OWN[en]?.[locale] ?? en;
}

/** Languages with their own insights index. The others read the English one. */
const INSIGHTS_IN = new Set<UiLocale>(['en', 'pl', 'de', 'es', 'it', 'ar']);
const COMPARE_IN = new Set<UiLocale>(['en', 'pl', 'de', 'es', 'it']);

/** Address of a page in a language. The problem pages (/solutions/) are in English only. */
export function chromeHref(path: string, locale: UiLocale): string {
  if (!path.startsWith('/') || locale === 'en' || path.startsWith('/solutions/')) return path;
  if (path.startsWith('/insights/') && !INSIGHTS_IN.has(locale)) return path;
  if (path.startsWith('/compare/') && !COMPARE_IN.has(locale)) return path;
  return `/${locale}${path}`;
}

export interface ChromeLink {
  t: string;
  d: string;
  href: string;
  icon?: PhosphorName;
}
export interface ChromeGroup {
  k: 'work' | 'solutions' | 'read' | 'me';
  label: string;
}

export const GROUPS: readonly ChromeGroup[] = [
  { k: 'work', label: 'Work' },
  { k: 'solutions', label: 'Solutions' },
  { k: 'read', label: 'Read' },
  { k: 'me', label: 'About' },
];

export const PROOF: readonly ChromeLink[] = [
  { t: 'Cases', d: 'Problem, build, result', href: '/work/', icon: 'briefcase' },
  { t: 'The system', d: 'Before and after, one pipeline', href: '/#system', icon: 'selection' },
  { t: 'Library', d: 'Free tools, repos, prompts and demos', href: '/library/', icon: 'books' },
];

export const APPS = [
  { k: 'relora', t: 'Relora', d: 'Who is waiting for your reply', href: '/app/?app=relora' },
  { k: 'adsai', t: 'AdsAI', d: 'Where the ad budget leaks', href: '/app/?app=adsai' },
  { k: 'growth', t: 'Growth B2C', d: 'The step where people stop', href: '/app/?app=growth' },
  { k: 'woody', t: 'Woody', d: 'Drafts held until you say yes', href: '/app/?app=woody' },
] as const;

export const PROBLEMS: readonly ChromeLink[] = [
  { t: 'Leads go cold', d: 'Replies drafted before the lead cools', href: '/solutions/leads-go-cold/' },
  { t: 'Ad budget leaks', d: 'Ad spend traced to pipeline', href: '/solutions/ad-budget-leaks/' },
  { t: 'Funnel drops', d: 'Find the step that loses people', href: '/solutions/funnel-drops/' },
  { t: 'Nobody trusts the number', d: 'Every team reads the same pipeline', href: '/solutions/nobody-trusts-the-number/' },
  { t: 'The CRM is a mess', d: 'Duplicates, owners, stages', href: '/solutions/crm-is-a-mess/' },
  { t: 'We need an internal tool', d: 'A small app your team runs', href: '/solutions/internal-tool/' },
];

export const ROLES: readonly ChromeLink[] = [
  { t: 'Founder or CEO', d: 'Where revenue leaks and what to fix first', href: '/?role=founder#broken', icon: 'user' },
  { t: 'Sales lead', d: 'Fewer manual steps between form and call', href: '/?role=sales#broken', icon: 'funnel' },
  { t: 'Marketing lead', d: 'Campaigns measured in pipeline', href: '/?role=marketing#broken', icon: 'megaphone' },
  { t: 'RevOps', d: 'Data, routing and scoring that hold', href: '/?role=revops#broken', icon: 'stack' },
];

export const STAGES: readonly ChromeLink[] = [
  { t: 'Founder-led sales', d: 'Up to 20 people in go-to-market', href: '/contact/?size=0', icon: 'bars-1' },
  { t: 'Building the team', d: '20 to 100 people in go-to-market', href: '/contact/?size=1', icon: 'bars-2' },
  { t: 'Growth has stalled', d: '100 to 500 people in go-to-market', href: '/contact/?size=2', icon: 'bars-3' },
];

export const READ: readonly ChromeLink[] = [
  { t: 'All insights', d: '65 notes on GTM, CRM data and AI', href: '/insights/', icon: 'book-open' },
  { t: 'Model comparisons', d: 'Head to head, scored on the work', href: '/compare/', icon: 'scales' },
  { t: 'Operator playbooks', d: 'What I run, step by step', href: '/insights/?cat=Operator%20Playbooks', icon: 'list-checks' },
  { t: 'Stack', d: 'The tools that power my CLI', href: '/stack/', icon: 'stack' },
];

export const ESPRESSO: ChromeLink = { t: 'AI Espresso', d: 'One short note on what changed in AI', href: '/newsletter/', icon: 'coffee' };

export const ME: readonly ChromeLink[] = [
  { t: 'About me', d: 'Twenty years in B2B growth', href: '/about/', icon: 'user' },
  { t: 'Certificates', d: 'Google, HubSpot, Reforge and more', href: '/about/#certs', icon: 'seal' },
  { t: 'References', d: 'What people I worked with say', href: '/about/#references', icon: 'quotes' },
  { t: 'Contact', d: 'Write a brief in four clicks', href: '/contact/', icon: 'envelope' },
];

export const LENSES: readonly ChromeLink[] = [
  { t: 'GTM', d: 'CRM, outbound and paid in one pipeline', href: '/gtm/', icon: 'funnel' },
  { t: 'Marketing', d: 'Demand you can trace to revenue', href: '/marketing/', icon: 'megaphone' },
  { t: 'Growth', d: 'One test a week, measured in revenue', href: '/growth/', icon: 'trend-up' },
];

/** Quotes stay in the words they were written in (they are in _invariant.json for the same reason). */
export const QUOTES = [
  { q: '“What stands out most is how well he syncs up with our sales team.”', who: 'Daniel Kajak', role: 'Ex-CRO · SentiOne', pic: '/revolution/h/img/refs/daniel-kajak.webp' },
  { q: '“He doesn’t leave loose ends, and you can trust that what he delivers has been checked.”', who: 'Piotr Sobczyk', role: 'Runs Captains.pl', pic: '/revolution/h/img/refs/piotr-sobczyk.webp' },
] as const;

export const LOGOS = ['GetResponse', 'SentiOne', 'CodiLime', 'mBank'] as const;

export interface FootLink {
  t: string;
  href: string;
  icon: PhosphorName;
  cta?: 'Book a call' | 'AI Espresso';
}

export const FOOT: ReadonlyArray<{ h: string; links: readonly FootLink[] }> = [
  { h: 'Work', links: [
    { t: 'Selected work', href: '/#work', icon: 'selection' },
    { t: 'Cases', href: '/work/', icon: 'briefcase' },
    { t: 'GTM', href: '/gtm/', icon: 'funnel' },
    { t: 'Marketing', href: '/marketing/', icon: 'megaphone' },
    { t: 'Growth', href: '/growth/', icon: 'trend-up' },
  ] },
  { h: 'Read', links: [
    { t: 'Insights', href: '/insights/', icon: 'book-open' },
    { t: 'AI Espresso', href: '/newsletter/', icon: 'coffee', cta: 'AI Espresso' },
    { t: 'Podcast', href: 'https://open.spotify.com/show/3zbzzBw7i1Q0dlDHgPeaKZ', icon: 'microphone' },
    { t: 'AI Academy', href: '/apps/academy/', icon: 'graduation-cap' },
    { t: 'Library', href: '/library/', icon: 'books' },
  ] },
  { h: 'About', links: [
    { t: 'About me', href: '/about/', icon: 'user' },
    { t: 'Stack', href: '/stack/', icon: 'stack' },
    { t: 'Certificates', href: '/about/#certs', icon: 'seal' },
    { t: 'NotchCue', href: '/apps/notch/', icon: 'notch' },
  ] },
  { h: 'Talk', links: [
    { t: 'How can I help', href: '/contact/', icon: 'chat' },
    { t: 'Book a call', href: '/contact/', icon: 'calendar', cta: 'Book a call' },
    { t: 'Contact', href: '/contact/', icon: 'envelope' },
  ] },
];
