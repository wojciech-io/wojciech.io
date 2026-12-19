// What a story of an issue is about. Every topic has a key picture (public/images/email/espresso/key-<topic>.png,
// drawn by scripts/gen-espresso-email-assets.mjs from the line icons of the site) and a label in both languages of
// the newsletter. A topic this list does not know gets the cup key, so a new word in an issue never breaks a send.

export const TOPICS = {
  models: { icon: 'squares-four', en: 'Models', pl: 'Modele' },
  agents: { icon: 'briefcase', en: 'Agents', pl: 'Agenci' },
  code: { icon: 'brackets-curly', en: 'Engineering', pl: 'Kod' },
  data: { icon: 'chart-bar', en: 'Data', pl: 'Dane' },
  security: { icon: 'shield-check', en: 'Security', pl: 'Bezpieczeństwo' },
  search: { icon: 'magnifying-glass', en: 'Search', pl: 'Wyszukiwanie' },
  crm: { icon: 'address-book', en: 'CRM', pl: 'CRM' },
  gtm: { icon: 'megaphone', en: 'GTM', pl: 'GTM' },
  revops: { icon: 'funnel', en: 'RevOps', pl: 'RevOps' },
  pricing: { icon: 'scales', en: 'Pricing', pl: 'Ceny' },
  ops: { icon: 'gauge', en: 'Operations', pl: 'Operacje' },
  access: { icon: 'lock-key', en: 'Access', pl: 'Dostęp' },
  design: { icon: 'pencil-simple', en: 'Design', pl: 'Design' },
  docs: { icon: 'file-text', en: 'Docs', pl: 'Dokumentacja' },
  repo: { icon: 'package', en: 'Repository', pl: 'Repozytorium' },
  checklist: { icon: 'list-checks', en: 'Checklist', pl: 'Checklista' },
  download: { icon: 'download-simple', en: 'Download', pl: 'Do pobrania' },
  guide: { icon: 'books', en: 'Guide', pl: 'Poradnik' },
  video: { icon: 'play-fill', en: 'Video', pl: 'Wideo' },
  podcast: { icon: 'broadcast', en: 'Podcast', pl: 'Podcast' },
  espresso: { icon: 'coffee', en: 'AI Espresso', pl: 'AI Espresso' },
} as const;

export type Topic = keyof typeof TOPICS;
export type Lang = 'en' | 'pl';

export const isTopic = (s: string): s is Topic => Object.hasOwn(TOPICS, s);

/** The key of a topic, or the cup key for a word this list does not know. */
export const topicOf = (s: string | undefined): Topic => (s && isTopic(s) ? s : 'espresso');
