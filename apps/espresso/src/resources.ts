// What a reader can take away: pages and files of wojciech.io, one or two a
// day. They stay the same from issue to issue, so their words are written here
// once instead of every morning by a model.
import type { Lang } from '../../subscribe/src/email/topics.ts';

interface Resource { topic: string; url: Record<Lang, string>; en: Words; pl: Words }
interface Words { title: string; summary: string; label: string }

export const RESOURCES: Resource[] = [
  {
    topic: 'checklist',
    url: { en: 'https://wojciech.io/agent-approval-checklist.pdf', pl: 'https://wojciech.io/agent-approval-checklist.pdf' },
    en: { title: 'Agent approval checklist', summary: 'Which records, purchases, messages and releases need a named person to approve them.', label: 'Get the PDF' },
    pl: { title: 'Checklista akceptacji agenta', summary: 'Ustal, które zapisy, zakupy, wiadomości i wdrożenia wymagają wskazanego akceptującego.', label: 'Pobierz PDF' },
  },
  {
    topic: 'models',
    url: { en: 'https://wojciech.io/models/compare/', pl: 'https://wojciech.io/pl/models/compare/' },
    en: { title: 'Compare AI models', summary: 'Put two models side by side: price, context window and test results with their sources.', label: 'Compare' },
    pl: { title: 'Porównaj modele AI', summary: 'Zestaw dwa modele obok siebie: cena, okno kontekstu i wyniki testów ze źródłami.', label: 'Porównaj' },
  },
];

export const resourcesFor = (lang: Lang, _date: string) => RESOURCES.map((r) => ({
  topic: r.topic, title: r[lang].title, summary: r[lang].summary, source: { label: r[lang].label, url: r.url[lang] },
}));
