// What a reader can take away: pages and files of wojciech.io, one or two a
// day. They stay the same from issue to issue, so their words are written here
// once instead of every morning by a model.
import type { Lang } from '../../subscribe/src/email/topics.ts';

interface Resource { topic: string; url: Record<Lang, string>; en: Words; pl: Words }
interface Words { title: string; summary: string; label: string }

export const RESOURCES: Resource[] = [
  {
    topic: 'agents',
    url: { en: 'https://wojciech.io/resources/review-gate-for-ai-crm-writes/', pl: 'https://wojciech.io/resources/review-gate-for-ai-crm-writes/' },
    en: { title: 'Review gate for AI that writes to your CRM', summary: 'Ten rules, a write-proposal schema and an evaluator prompt that keep an AI step from changing your CRM until a person approves one version.', label: 'Open the kit' },
    pl: { title: 'Bramka akceptacji dla AI zapisującego do CRM', summary: 'Dziesięć zasad, schemat propozycji zapisu i prompt oceniający: AI nie zmieni CRM, dopóki człowiek nie zatwierdzi jednej wersji.', label: 'Otwórz zestaw' },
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
