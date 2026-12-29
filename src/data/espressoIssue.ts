// The issue shown beside the sign-up form under the articles. It is one that went out, word for word. AI Espresso is sent
// in English and Polish, so every other language of the site shows the English one.
const SENT = '2026-12-04';
const ISSUE = {
  en: { title: 'The CRM agent needs an approval path', items: ['ChatGPT can work inside Salesforce', 'Keep rarely used tools outside the prompt', 'Let agents join governed metrics'] },
  pl: { title: 'Agent CRM potrzebuje ścieżki akceptacji', items: ['ChatGPT może pracować w Salesforce', 'Rzadko używane narzędzia trzymaj poza promptem', 'Agent może łączyć zarządzane metryki'] },
} as const;

export function sentIssue(locale: string) {
  const lang = locale === 'pl' ? 'pl' : 'en';
  const date = new Intl.DateTimeFormat(lang === 'pl' ? 'pl-PL' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(SENT));
  return { lang, sent: SENT, date, ...ISSUE[lang] };
}
