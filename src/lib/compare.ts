import type { CollectionEntry } from 'astro:content';
import { comparisonOf } from './insightIndex';
import { insightSlug } from './insights';

type Post = CollectionEntry<'insights'>;

/**
 * The model comparisons are the only part of this site search has ever cared
 * about: in the 28 days to 28 September 2026 they took 189 of 206 clicks and
 * 19,833 of 20,619 impressions, against three clicks for every other article
 * put together. What they lacked was a home. Each one sat on the insights
 * index as one row among thirty, reachable by exactly one internal link, and
 * twenty-two of them held a search position around six and took no clicks at
 * all.
 *
 * This module backs `/compare/`, which lists the same articles once per model
 * they weigh rather than once each. A piece on Astra against Opus 5.5 is then
 * reachable from Astra and from Opus 5.5, which is both how people look for it
 * and the cheapest link equity available to a page already on page one.
 *
 * Grouping reads the `models` frontmatter, not the title. Parsing seoTitle is
 * what the index's own table does, and it is fine there because a row only
 * needs the two halves of "A vs B: angle". It cannot carry a hub: three titles
 * in this corpus name three models, and one names "Claude" without saying
 * which.
 */

export type Vendor =
  | 'Anthropic'
  | 'OpenAI'
  | 'Google'
  | 'Meta'
  | 'xAI'
  | 'DeepSeek'
  | 'Mistral'
  | 'Alibaba'
  | 'Moonshot'
  | 'Z.ai'
  | 'MiniMax'
  | 'Microsoft'
  | 'Amazon';

const VENDOR_OF: Record<string, Vendor> = {
  'Claude Opus 5.6': 'Anthropic',
  'Claude Opus 5.5': 'Anthropic',
  'Claude Opus 5': 'Anthropic',
  'Claude Opus 4.8': 'Anthropic',
  'Claude Sonnet 5.6': 'Anthropic',
  'Claude Sonnet 5.5': 'Anthropic',
  'Claude Sonnet 5': 'Anthropic',
  'Claude Sonnet 4.6': 'Anthropic',
  'Claude Haiku 5.5': 'Anthropic',
  'Claude Haiku 4.5': 'Anthropic',
  'Claude Fable 5.2': 'Anthropic',
  'Claude Fable 5.1': 'Anthropic',
  'Claude Fable 5': 'Anthropic',
  'Claude Mythos 5.2': 'Anthropic',
  'Claude Mythos 5.1': 'Anthropic',
  'Claude Mythos 5': 'Anthropic',
  'Claude Code': 'Anthropic',
  'GPT-6.3 Astra': 'OpenAI',
  'GPT-6.2 Astra': 'OpenAI',
  'GPT-6 Astra': 'OpenAI',
  'GPT-6.2 Sol': 'OpenAI',
  'GPT-6.1 Sol': 'OpenAI',
  'GPT-6 Sol': 'OpenAI',
  'GPT-6.1 Terra': 'OpenAI',
  'GPT-6 Luna': 'OpenAI',
  'GPT-5.6 Sol': 'OpenAI',
  'GPT-5.6 Luna': 'OpenAI',
  'GPT-5.6 Terra': 'OpenAI',
  Codex: 'OpenAI',
  'Gemini 4 Neon': 'Google',
  'Gemini 4 Carbon': 'Google',
  'Gemini 4 Argon': 'Google',
  'Gemini 4 Hydrogen': 'Google',
  'Gemini Helium': 'Google',
  'Gemini 3.8 Flash': 'Google',
  'Muse Wonder': 'Meta',
  'Muse Ember 1.1': 'Meta',
  'Muse Spark 1.3': 'Meta',
  'Grok 4.7': 'xAI',
  'Grok 4.6': 'xAI',
  'DeepSeek V4.1 Flash': 'DeepSeek',
  'Mistral 5 Flash': 'Mistral',
  'Mistral 5 Nano': 'Mistral',
  'Qwen4 Max': 'Alibaba',
  'Kimi K3.2 Flash': 'Moonshot',
  'Kimi K3.1 Pro': 'Moonshot',
  'GLM-5.4': 'Z.ai',
  'MiniMax-M4': 'MiniMax',
  'MAI-Code-2.1': 'Microsoft',
  'Amazon Ergo': 'Amazon',
};

/**
 * Models a reader can still buy today. A superseded model keeps its group,
 * because people search for the pair they are actually running, but the group
 * is marked and sorted below the current ones rather than hidden.
 */
const CURRENT = new Set([
  'Claude Opus 5.6',
  'Claude Sonnet 5.6',
  'Claude Haiku 5.5',
  'Claude Fable 5.2',
  'Claude Mythos 5.2',
  'Claude Code',
  'GPT-6.3 Astra',
  'GPT-6.2 Sol',
  'GPT-6.1 Terra',
  'GPT-6 Luna',
  'Codex',
  'Gemini 4 Neon',
  'Gemini 4 Carbon',
  'Gemini 4 Hydrogen',
  'Gemini Helium',
  'Gemini 3.8 Flash',
  'Muse Wonder',
  'Muse Ember 1.1',
  'Grok 4.7',
  'DeepSeek V4.1 Flash',
  'Mistral 5 Flash',
  'Mistral 5 Nano',
  'Qwen4 Max',
  'Kimi K3.2 Flash',
  'Kimi K3.1 Pro',
  'GLM-5.4',
  'MiniMax-M4',
  'MAI-Code-2.1',
  'Amazon Ergo',
]);

export const VENDOR_ORDER: Vendor[] = [
  'Anthropic',
  'OpenAI',
  'Google',
  'Meta',
  'xAI',
  'DeepSeek',
  'Mistral',
  'Alibaba',
  'Moonshot',
  'Z.ai',
  'MiniMax',
  'Microsoft',
  'Amazon',
];

export interface ModelGroup {
  model: string;
  vendor: Vendor | 'Other';
  current: boolean;
  posts: Post[];
}

export function vendorOf(model: string): Vendor | 'Other' {
  return VENDOR_OF[model] ?? 'Other';
}

export function isCurrent(model: string): boolean {
  return CURRENT.has(model);
}

/** Every post carrying a `models` list, newest first. */
export function comparisonPosts(posts: Post[]): Post[] {
  return posts
    .filter((p) => (p.data.models?.length ?? 0) > 0)
    .sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
}

/**
 * What `/compare/` lists: articles titled "A vs B". `models` is also set on an article that only names the models a
 * product runs on (the Claude Duet piece), and the hub showed it as "Claude Opus 5.5 vs Claude Fable 5.2".
 */
export function hubPosts(posts: Post[]): Post[] {
  return comparisonPosts(posts).filter((p) => comparisonOf(p));
}

/** The day the newest text on the hub changed, YYYY-MM-DD. */
export function hubChangedOn(posts: Post[]): string | undefined {
  return posts
    .map((p) => new Date(Math.max(p.data.publishedAt.getTime(), p.data.updatedAt?.getTime() ?? 0)).toISOString().slice(0, 10))
    .sort()
    .at(-1);
}

/** What an article found, from its own description: whole sentences, until there is enough to say something. */
export function finding(description: string): string {
  let out = '';
  // A Japanese sentence ends in 。 with no space after it.
  for (const sentence of description.split(/(?<=[.!?؟])\s+(?=\p{Lu}|\p{Lo})|(?<=。)(?=.)/u)) {
    out = out && !out.endsWith('。') ? `${out} ${sentence}` : out + sentence;
    if (out.length >= 60) break;
  }
  return out;
}

/**
 * One group per model, ordered so a reader scanning for a model they run finds
 * it near the top: current models first, then by how much has been written
 * about them, then alphabetically so the order does not shuffle between builds
 * when two models tie.
 */
export function modelGroups(posts: Post[]): ModelGroup[] {
  const byModel = new Map<string, Post[]>();
  for (const post of comparisonPosts(posts)) {
    for (const model of post.data.models ?? []) {
      const list = byModel.get(model);
      if (list) list.push(post);
      else byModel.set(model, [post]);
    }
  }
  return [...byModel.entries()]
    .map(([model, list]) => ({
      model,
      vendor: vendorOf(model),
      current: isCurrent(model),
      posts: list,
    }))
    .sort(
      (a, b) =>
        Number(b.current) - Number(a.current) ||
        b.posts.length - a.posts.length ||
        a.model.localeCompare(b.model)
    );
}

/** The newest model of the same line: 'Claude Sonnet 5' is followed by 'Claude Sonnet 5.6'. A line that ended has its next one named here. */
const NEXT: Record<string, string> = { 'Muse Spark 1.3': 'Muse Wonder' };
const lineOf = (model: string) => model.replace(/[\d.]+/g, '').replace(/\s+/g, ' ').trim();
export function successorOf(model: string): string | undefined {
  return NEXT[model] ?? [...CURRENT].find((m) => lineOf(m) === lineOf(model) && vendorOf(m) === vendorOf(model));
}

export interface PastGroup { vendor: Vendor | 'Other'; models: ModelGroup[] }
/** The replaced models by maker, the ones with most comparisons first. */
export function pastGroups(groups: ModelGroup[]): PastGroup[] {
  const past = groups.filter((g) => !g.current);
  return [...VENDOR_ORDER, 'Other' as const].flatMap((vendor) => { const models = past.filter((g) => g.vendor === vendor); return models.length ? [{ vendor, models }] : []; });
}

/** Id of a maker in the model encyclopedia: 'Z.ai' is `zai`. */
export const makerId = (vendor: string) => vendor.toLowerCase().replace(/[^a-z0-9]/g, '');

export interface ScoredGroup extends ModelGroup { score: number }
export interface MakerGroup { vendor: Vendor | 'Other'; scored: ScoredGroup[]; rest: ModelGroup[] }

/** The models on sale by maker, best score first. A tool, or a model without a score yet, goes to `rest`. */
export function makerGroups(groups: ModelGroup[], scoreOf: (model: string) => number | undefined): MakerGroup[] {
  const rank = (v: string) => (VENDOR_ORDER as string[]).indexOf(v) + 1 || VENDOR_ORDER.length + 1;
  const vendors = [...new Set(groups.filter((g) => g.current).map((g) => g.vendor))].sort((a, b) => rank(a) - rank(b));
  return vendors.map((vendor) => {
    const own = groups.filter((g) => g.current && g.vendor === vendor);
    const scored = own.flatMap((g) => { const score = scoreOf(g.model); return score ? [{ ...g, score }] : []; });
    return { vendor, scored: scored.sort((a, b) => b.score - a.score), rest: own.filter((g) => !scoreOf(g.model)) };
  });
}

/** The other model in a pair, for a link label inside a model's own group. */
export function opponents(post: Post, model: string): string {
  const others = (post.data.models ?? []).filter((m) => m !== model);
  if (!others.length) return model;
  // An article on two models that also scores five more puts its own pair first; the rest is a count, not a paragraph.
  return others.length > 3 ? `${others.slice(0, 2).join(', ')}\u00a0+${others.length - 2}` : others.join(', ');
}

export function comparePath(post: Post, locale: string): string {
  return locale === 'en'
    ? `/insights/${insightSlug(post)}/`
    : `/${locale}/insights/${insightSlug(post)}/`;
}

export interface CompareLabels {
  title: string;
  description: string;
  eyebrow: string;
  h1a: string;
  h1b: string;
  lead: string;
  count: (posts: number, models: number) => string;
  byModel: string;
  byModelLead: string;
  /** The part for a replaced model: the question, the one the reader has, and the one to take now. */
  past: string;
  pastHave: string;
  pastGone: string;
  pastTake: string;
  pastSee: string;
  pastScore: string;
  pastTask: string;
  pastPlace: string;
  all: string;
  allLead: string;
  /** Counted noun. `unitFew` is the form Polish and Arabic use for small counts. */
  unit: string;
  unitOne: string;
  unitFew?: string;
  askLead: string;
  askBody: string;
  pick: string;
  build: string;
  changed: string;
  sources: string;
  sourcesLead: string;
  sourceIndex: string;
  sourcePrices: string;
  /** Under the chart: where the scores come from. */
  scores: string;
  /** Stands in place of the scale for a model or a tool the index does not score. */
  noScore: string;
  menuInsights: string;
  menuCompare: string;
}

/** "3 comparisons" in the language of the page. */
export function countOf(t: CompareLabels, n: number, intl: string): string {
  const form = new Intl.PluralRules(intl).select(n);
  if (form === 'one') return intl.startsWith('ar') ? t.unitOne : `${n} ${t.unitOne}`;
  if (form === 'two' && intl.startsWith('ar')) return 'مقارنتان';
  const word = form === 'few' && t.unitFew ? t.unitFew : t.unit;
  return `${n}${intl.startsWith('ja') ? '' : ' '}${word}`;
}

/**
 * Copy for the localized hubs. Model names are proper nouns and stay in
 * English in every locale, so only the scaffolding is translated; the grouping
 * itself is identical everywhere.
 */
export const compareLabels = {
  en: {
    title: 'AI model comparisons: price, score, cost per finished task',
    description:
      'Every model comparison I have run, indexed by model. Published price, the independent Artificial Analysis score, and what a finished task actually cost.',
    eyebrow: 'Model comparisons',
    h1a: 'Which model, and what it costs',
    h1b: 'to finish the job.',
    lead: 'Every pair I have compared, listed by model. The published price, the independent score, and what one finished task cost. The last number decides, because a cheap token price can still end in a bigger bill.',
    count: (n: number, m: number) =>
      `${n} comparisons, ${m} models. I rewrite a comparison when its numbers change.`,
    byModel: 'Pick the model you run',
    byModelLead: 'Models you can buy today, each with the models I compared it with.',
    past: 'Which model do you use now?',
    pastHave: 'You have this one',
    pastGone: 'Replaced by a newer version.',
    pastTake: 'Take this one now',
    pastSee: 'See the model',
    pastScore: 'Score',
    pastTask: 'One task',
    pastPlace: 'Place',
    all: 'Every comparison and what it found',
    allLead: 'Newest first.',
    unit: 'comparisons',
    unitOne: 'comparison',
    menuInsights: "Notes from the sales and AI systems I build.",
    menuCompare: "Price, independent score, and cost per finished task.",
    askLead: 'Not sure which model fits the job?',
    askBody:
      'The model picker starts from the task. Choose a job and see which models do it best and what they cost.',
    pick: 'Pick a model',
    build: 'See what I build',
    changed: 'Last change',
    sources: 'Where the numbers come from',
    sourcesLead:
      'Prices and scores come from these pages, unless an article says I ran the test myself. Every article links the pages it used.',
    sourceIndex: 'Intelligence Index, speed and the cost of one index task',
    sourcePrices: 'token prices',
    scores: 'Scores from the Intelligence Index.',
    noScore: 'Not scored in the index',
  },
  pl: {
    title: 'Porównania modeli AI: cena, wynik, koszt zadania',
    description:
      'Wszystkie porównania modeli, które przeprowadziłem. Cena z cennika, niezależny wynik Artificial Analysis i realny koszt ukończonego zadania.',
    eyebrow: 'Porównania modeli',
    h1a: 'Który model i ile kosztuje',
    h1b: 'skończone zadanie.',
    lead: 'Wszystkie pary, które porównałem, ułożone według modelu. Cena z cennika, niezależny wynik i koszt jednego ukończonego zadania. Rozstrzyga ta ostatnia liczba, bo tani token potrafi dać wyższy rachunek.',
    count: (n: number, m: number) =>
      `Porównania: ${n}. Modele: ${m}. Kiedy liczby się zmieniają, poprawiam tekst.`,
    byModel: 'Wybierz model, na którym pracujesz',
    byModelLead: 'Modele, które można dziś kupić. Przy każdym te, z którymi go porównałem.',
    past: 'Którego modelu używasz teraz?',
    pastHave: 'Masz ten',
    pastGone: 'Zastąpiła go nowsza wersja.',
    pastTake: 'Teraz weź ten',
    pastSee: 'Zobacz model',
    pastScore: 'Wynik',
    pastTask: 'Jedno zadanie',
    pastPlace: 'Miejsce',
    all: 'Wszystkie porównania i co z nich wyszło',
    allLead: 'Od najnowszych.',
    unit: 'porównań',
    unitOne: 'porównanie',
    menuInsights: "Notatki z systemów sprzedaży i AI, które buduję.",
    menuCompare: "Cena, niezależny wynik i koszt ukończonego zadania.",
    unitFew: 'porównania',
    askLead: 'Nie wiesz, który model wybrać?',
    askBody:
      'Wyszukiwarka modeli zaczyna od zadania. Wybierz je i zobacz, które modele robią to najlepiej i ile kosztują.',
    pick: 'Wybierz model',
    build: 'Zobacz, co buduję',
    changed: 'Ostatnia zmiana',
    sources: 'Skąd są te liczby',
    sourcesLead:
      'Ceny i wyniki pochodzą z tych stron, chyba że artykuł mówi, że test zrobiłem sam. W każdym są linki do użytych źródeł.',
    sourceIndex: 'Intelligence Index, szybkość i koszt jednego zadania z indeksu',
    sourcePrices: 'ceny tokenów',
    scores: 'Wyniki z Intelligence Index.',
    noScore: 'Brak wyniku w indeksie',
  },
  de: {
    title: 'KI-Modellvergleiche: Preis, Score, Kosten pro Aufgabe',
    description:
      'Alle Modellvergleiche, die ich gerechnet habe. Listenpreis, unabhängiger Score von Artificial Analysis und die echten Kosten einer erledigten Aufgabe.',
    eyebrow: 'Modellvergleiche',
    h1a: 'Welches Modell, und was es kostet,',
    h1b: 'die Arbeit fertigzustellen.',
    lead: 'Alle Paare, die ich verglichen habe, nach Modell sortiert. Listenpreis, unabhängiger Score und die Kosten einer erledigten Aufgabe. Die letzte Zahl entscheidet, denn auch ein billiger Token kann zu einer höheren Rechnung führen.',
    count: (n: number, m: number) =>
      `${n} Vergleiche, ${m} Modelle. Ändern sich die Zahlen, überarbeite ich den Text.`,
    byModel: 'Wählen Sie Ihr Modell',
    byModelLead: 'Modelle, die heute erhältlich sind, jeweils mit denen, mit denen ich sie verglichen habe.',
    past: 'Welches Modell nutzen Sie jetzt?',
    pastHave: 'Das haben Sie',
    pastGone: 'Durch eine neuere Version ersetzt.',
    pastTake: 'Nehmen Sie jetzt dieses',
    pastSee: 'Modell ansehen',
    pastScore: 'Score',
    pastTask: 'Eine Aufgabe',
    pastPlace: 'Platz',
    all: 'Alle Vergleiche und ihr Ergebnis',
    allLead: 'Neueste zuerst.',
    unit: 'Vergleiche',
    unitOne: 'Vergleich',
    menuInsights: "Notizen aus den Vertriebs- und KI-Systemen, die ich baue.",
    menuCompare: "Preis, unabhängiger Score und Kosten pro erledigter Aufgabe.",
    askLead: 'Unsicher, welches Modell passt?',
    askBody:
      'Die Modellauswahl beginnt bei der Aufgabe. Wählen Sie eine aus und sehen Sie, welche Modelle sie am besten lösen und was sie kosten.',
    pick: 'Modell auswählen',
    build: 'Was ich baue',
    changed: 'Letzte Änderung',
    sources: 'Woher die Zahlen kommen',
    sourcesLead:
      'Preise und Scores stammen von diesen Seiten, außer ein Artikel sagt, dass ich selbst getestet habe. Jeder Artikel verlinkt seine Quellen.',
    sourceIndex: 'Intelligence Index, Geschwindigkeit und Kosten pro Aufgabe im Index',
    sourcePrices: 'Token-Preise',
    scores: 'Scores aus dem Intelligence Index.',
    noScore: 'Kein Score im Index',
  },
  es: {
    title: 'Comparativas de modelos de IA: precio, puntuación, coste',
    description:
      'Todas las comparativas de modelos que he hecho. Precio de lista, puntuación independiente de Artificial Analysis y coste real de una tarea terminada.',
    eyebrow: 'Comparativas de modelos',
    h1a: 'Qué modelo, y cuánto cuesta',
    h1b: 'terminar el trabajo.',
    lead: 'Todos los pares que he comparado, ordenados por modelo. Precio de lista, puntuación independiente y lo que costó una tarea terminada. Decide el último número, porque un token barato puede acabar en una factura más alta.',
    count: (n: number, m: number) =>
      `${n} comparativas, ${m} modelos. Si cambian los números, reescribo el texto.`,
    byModel: 'Elige el modelo que usas',
    byModelLead: 'Modelos que se pueden comprar hoy, cada uno con los que lo he comparado.',
    past: '¿Qué modelo usas ahora?',
    pastHave: 'Tienes este',
    pastGone: 'Lo reemplazó una versión más nueva.',
    pastTake: 'Ahora elige este',
    pastSee: 'Ver el modelo',
    pastScore: 'Puntuación',
    pastTask: 'Una tarea',
    pastPlace: 'Puesto',
    all: 'Todas las comparativas y su resultado',
    allLead: 'Las más recientes primero.',
    unit: 'comparativas',
    unitOne: 'comparativa',
    menuInsights: "Notas de los sistemas de ventas e IA que construyo.",
    menuCompare: "Precio, puntuación independiente y coste por tarea terminada.",
    askLead: '¿No sabes qué modelo elegir?',
    askBody:
      'El selector de modelos parte de la tarea. Elige una y mira qué modelos la hacen mejor y cuánto cuestan.',
    pick: 'Elegir un modelo',
    build: 'Ver lo que construyo',
    changed: 'Último cambio',
    sources: 'De dónde salen los números',
    sourcesLead:
      'Los precios y las puntuaciones vienen de estas páginas, salvo que el artículo diga que hice la prueba yo. Cada artículo enlaza sus fuentes.',
    sourceIndex: 'Intelligence Index, velocidad y coste de una tarea del índice',
    sourcePrices: 'precios por token',
    scores: 'Puntuaciones del Intelligence Index.',
    noScore: 'Sin puntuación en el índice',
  },
  it: {
    title: 'Confronti tra modelli AI: prezzo, punteggio, costo',
    description:
      'Tutti i confronti tra modelli che ho fatto. Prezzo di listino, punteggio indipendente di Artificial Analysis e costo reale di un’attività completata.',
    eyebrow: 'Confronti tra modelli',
    h1a: 'Quale modello, e quanto costa',
    h1b: 'portare a termine il lavoro.',
    lead: 'Tutte le coppie che ho confrontato, ordinate per modello. Prezzo di listino, punteggio indipendente e quanto è costata un’attività completata. Decide l’ultimo numero, perché un token economico può portare a un conto più alto.',
    count: (n: number, m: number) =>
      `${n} confronti, ${m} modelli. Se i numeri cambiano, riscrivo il testo.`,
    byModel: 'Scegli il modello che usi',
    byModelLead: 'Modelli acquistabili oggi, ognuno con quelli con cui l’ho confrontato.',
    past: 'Quale modello usi adesso?',
    pastHave: 'Hai questo',
    pastGone: 'Sostituito da una versione più nuova.',
    pastTake: 'Ora prendi questo',
    pastSee: 'Vedi il modello',
    pastScore: 'Punteggio',
    pastTask: 'Un compito',
    pastPlace: 'Posto',
    all: 'Tutti i confronti e il loro risultato',
    allLead: 'Dai più recenti.',
    unit: 'confronti',
    unitOne: 'confronto',
    menuInsights: "Appunti dai sistemi di vendita e AI che costruisco.",
    menuCompare: "Prezzo, punteggio indipendente e costo per attività completata.",
    askLead: 'Non sai quale modello scegliere?',
    askBody:
      'Il selettore di modelli parte dall’attività. Scegline una e guarda quali modelli la fanno meglio e quanto costano.',
    pick: 'Scegli un modello',
    build: 'Guarda cosa costruisco',
    changed: 'Ultima modifica',
    sources: 'Da dove vengono i numeri',
    sourcesLead:
      'Prezzi e punteggi vengono da queste pagine, salvo quando un articolo dice che il test l’ho fatto io. Ogni articolo ha i link alle sue fonti.',
    sourceIndex: 'Intelligence Index, velocità e costo di un’attività dell’indice',
    sourcePrices: 'prezzi dei token',
    scores: 'Punteggi dell’Intelligence Index.',
    noScore: 'Nessun punteggio nell’indice',
  },
  dk: {
    title: 'Sammenligning af AI-modeller: pris, score, opgavepris',
    description: 'Alle de AI-modeller, jeg har sammenlignet: listepris, uafhængig score fra Artificial Analysis og prisen for en løst opgave.',
    eyebrow: 'Modelsammenligninger',
    h1a: 'Hvilken model, og hvad koster',
    h1b: 'en løst opgave?',
    lead: 'Alle de par, jeg har sammenlignet, ordnet efter model. Listeprisen, den uafhængige score og prisen for én løst opgave. Det sidste tal afgør det, for et billigt token kan stadig ende i en større regning.',
    count: (n: number, m: number) =>
      `${n} sammenligninger, ${m} modeller. Når tallene ændrer sig, retter jeg teksten.`,
    byModel: 'Vælg den model, du bruger',
    byModelLead: 'Modeller, du kan købe i dag, hver med dem, jeg har sammenlignet den med.',
    past: 'Hvilken model bruger du nu?',
    pastHave: 'Du har denne',
    pastGone: 'Afløst af en nyere version.',
    pastTake: 'Tag denne nu',
    pastSee: 'Se modellen',
    pastScore: 'Score',
    pastTask: 'Én opgave',
    pastPlace: 'Plads',
    all: 'Alle sammenligninger',
    allLead: 'Nyeste først.',
    unit: 'sammenligninger',
    unitOne: 'sammenligning',
    menuInsights: 'Noter fra de salgs- og AI-systemer, jeg bygger.',
    menuCompare: 'Pris, uafhængig score og pris pr. løst opgave.',
    askLead: 'I tvivl om, hvilken model der passer?',
    askBody:
      'Modelvælgeren tager udgangspunkt i opgaven. Vælg en opgave, og se, hvilke modeller der løser den bedst, og hvad de koster.',
    pick: 'Vælg en model',
    build: 'Se, hvad jeg bygger',
    changed: 'Senest ændret',
    sources: 'Hvor tallene kommer fra',
    sourcesLead:
      'Priser og score kommer fra disse sider, medmindre en artikel siger, at jeg selv har lavet testen. Hver artikel linker til sine kilder.',
    sourceIndex: 'Intelligence Index, hastighed og pris for én opgave i indekset',
    sourcePrices: 'tokenpriser',
    scores: 'Scorer fra Intelligence Index.',
    noScore: 'Ingen score i indekset',
  },
  no: {
    title: 'Sammenligning av AI-modeller: pris, score, oppgavepris',
    description: 'Alle AI-modellene jeg har sammenlignet: listepris, uavhengig score fra Artificial Analysis og prisen for en løst oppgave.',
    eyebrow: 'Modellsammenligninger',
    h1a: 'Hvilken modell, og hva koster',
    h1b: 'en løst oppgave?',
    lead: 'Alle parene jeg har sammenlignet, ordnet etter modell. Listeprisen, den uavhengige scoren og prisen for én løst oppgave. Det siste tallet avgjør, for et billig token kan likevel ende i en større regning.',
    count: (n: number, m: number) =>
      `${n} sammenligninger, ${m} modeller. Når tallene endrer seg, retter jeg teksten.`,
    byModel: 'Velg modellen du bruker',
    byModelLead: 'Modeller du kan kjøpe i dag, hver med dem jeg har sammenlignet den med.',
    past: 'Hvilken modell bruker du nå?',
    pastHave: 'Du har denne',
    pastGone: 'Erstattet av en nyere versjon.',
    pastTake: 'Ta denne nå',
    pastSee: 'Se modellen',
    pastScore: 'Poeng',
    pastTask: 'Én oppgave',
    pastPlace: 'Plass',
    all: 'Alle sammenligninger',
    allLead: 'Nyeste først.',
    unit: 'sammenligninger',
    unitOne: 'sammenligning',
    menuInsights: 'Notater fra salgs- og AI-systemene jeg bygger.',
    menuCompare: 'Pris, uavhengig score og pris per løst oppgave.',
    askLead: 'Usikker på hvilken modell som passer?',
    askBody:
      'Modellvelgeren tar utgangspunkt i oppgaven. Velg en oppgave og se hvilke modeller som løser den best, og hva de koster.',
    pick: 'Velg en modell',
    build: 'Se hva jeg bygger',
    changed: 'Sist endret',
    sources: 'Hvor tallene kommer fra',
    sourcesLead:
      'Priser og score kommer fra disse sidene, med mindre en artikkel sier at jeg har gjort testen selv. Hver artikkel lenker til kildene sine.',
    sourceIndex: 'Intelligence Index, hastighet og pris for én oppgave i indeksen',
    sourcePrices: 'tokenpriser',
    scores: 'Poengene er fra Intelligence Index.',
    noScore: 'Ingen poeng i indeksen',
  },
  jp: {
    title: 'AIモデル比較：価格、スコア、1タスクの費用',
    description: 'これまでに比較したAIモデルの一覧です。公開価格、Artificial Analysisの独立スコア、1タスクを終えるまでの費用をまとめています。',
    eyebrow: 'モデル比較',
    h1a: 'どのモデルを選び、',
    h1b: '仕事1件にいくらかかるか。',
    lead: 'これまでに比較した組み合わせを、モデルごとに並べました。公開価格、独立したスコア、そして1タスクを終えるまでの費用です。決め手は最後の数字です。トークンが安くても、請求額は高くなることがあります。',
    count: (n: number, m: number) =>
      `比較${n}件、モデル${m}種。数字が変われば記事を直します。`,
    byModel: '使っているモデルを選ぶ',
    byModelLead: 'いま購入できるモデルと、それぞれの比較相手です。',
    past: 'いま使っているモデルは？',
    pastHave: 'お使いのモデル',
    pastGone: '新しいバージョンに置き換わりました。',
    pastTake: 'いま選ぶならこちら',
    pastSee: 'モデルを見る',
    pastScore: 'スコア',
    pastTask: '1タスク',
    pastPlace: '順位',
    all: 'すべての比較',
    allLead: '新しい順です。',
    unit: '件の比較',
    unitOne: '件の比較',
    menuInsights: '営業とAIの仕組みづくりの記録です。',
    menuCompare: '価格、独立スコア、1タスクの費用。',
    askLead: 'どのモデルが合うか迷っていますか？',
    askBody:
      'モデル選びは、やりたい仕事から始められます。仕事を選ぶと、得意なモデルと費用がわかります。',
    pick: 'モデルを選ぶ',
    build: 'つくっているものを見る',
    changed: '最終更新',
    sources: '数字の出どころ',
    sourcesLead:
      '価格とスコアは以下のページの数字です。自分で試した場合は、記事にそう書いています。各記事に出典へのリンクがあります。',
    sourceIndex: 'Intelligence Index、速度、インデックス1タスクあたりの費用',
    sourcePrices: 'トークン価格',
    scores: 'スコアは Intelligence Index のものです。',
    noScore: '指数にスコアなし',
  },
  ar: {
    title: 'مقارنات نماذج الذكاء الاصطناعي: السعر والنتيجة والتكلفة',
    description: 'كل نماذج الذكاء الاصطناعي التي قارنتها: السعر المعلن، والنتيجة المستقلة من Artificial Analysis، وتكلفة المهمة المنجزة.',
    eyebrow: 'مقارنات النماذج',
    h1a: 'أي نموذج تختار،',
    h1b: 'وكم تكلّف المهمة المنجزة؟',
    lead: 'كل الأزواج التي قارنتها، مرتبة حسب النموذج: السعر المعلن، والنتيجة المستقلة، وتكلفة مهمة واحدة منجزة. الرقم الأخير هو الحاسم، فالرمز الرخيص قد ينتهي بفاتورة أكبر.',
    count: (n: number, m: number) =>
      `المقارنات: ${n}. النماذج: ${m}. عندما تتغير الأرقام أعدّل النص.`,
    byModel: 'اختر النموذج الذي تستخدمه',
    byModelLead: 'نماذج يمكنك شراؤها اليوم، ومع كل منها النماذج التي قارنته بها.',
    past: 'أي نموذج تستخدم الآن؟',
    pastHave: 'لديك هذا',
    pastGone: 'حلّت محله نسخة أحدث.',
    pastTake: 'خذ هذا الآن',
    pastSee: 'شاهد النموذج',
    pastScore: 'النتيجة',
    pastTask: 'مهمة واحدة',
    pastPlace: 'المرتبة',
    all: 'كل المقارنات',
    allLead: 'الأحدث أولًا.',
    unit: 'مقارنة',
    unitOne: 'مقارنة واحدة',
    menuInsights: 'ملاحظات من أنظمة المبيعات والذكاء الاصطناعي التي أبنيها.',
    menuCompare: 'السعر والنتيجة المستقلة وتكلفة المهمة المنجزة.',
    unitFew: 'مقارنات',
    askLead: 'لست متأكدًا أي نموذج يناسبك؟',
    askBody:
      'تبدأ صفحة اختيار النموذج من المهمة. اختر مهمة لترى أي النماذج ينجزها أفضل وكم تكلّف.',
    pick: 'اختر نموذجًا',
    build: 'شاهد ما أبنيه',
    changed: 'آخر تغيير',
    sources: 'من أين تأتي الأرقام',
    sourcesLead:
      'مصدر الأسعار والنتائج هذه الصفحات، إلا إذا ذكر المقال أنني أجريت الاختبار بنفسي. وفي كل مقال روابط إلى مصادره.',
    sourceIndex: 'مؤشر Intelligence Index والسرعة وتكلفة مهمة واحدة من المؤشر',
    sourcePrices: 'أسعار الرموز (tokens)',
    scores: 'النتائج من مؤشر Intelligence Index.',
    noScore: 'لا نتيجة له في المؤشر',
  },
} as const satisfies Record<string, CompareLabels>;

/** Where the prices and scores in the articles come from. Read on 22 December 2026. */
export const COMPARE_SOURCES = [
  { name: 'Artificial Analysis', what: 'sourceIndex', href: 'https://artificialanalysis.ai/leaderboards/models' },
  { name: 'Anthropic', what: 'sourcePrices', href: 'https://platform.claude.com/docs/en/about-claude/pricing' },
  { name: 'OpenAI', what: 'sourcePrices', href: 'https://developers.openai.com/api/docs/pricing' },
  { name: 'Google', what: 'sourcePrices', href: 'https://aistudio.google.com/docs/pricing' },
] as const;

export interface GroupEntry {
  post: Post;
  label: string;
  /** Set only when the same opponent appears twice in one group. */
  note?: string;
}

/**
 * Two articles can weigh the same pair at different times. Inside a model's
 * list they then render as the same line twice, with nothing to choose
 * between them: Fable 5.1 shipped with "vs GPT-6 Astra" listed twice, once for
 * the launch-week piece and once for the index rerun. A date is added only to
 * the labels that actually collide, so the common case stays clean.
 */
export function groupEntries(group: ModelGroup, formatDate: (d: Date) => string): GroupEntry[] {
  const seen = new Map<string, number>();
  for (const post of group.posts) {
    const label = opponents(post, group.model);
    seen.set(label, (seen.get(label) ?? 0) + 1);
  }
  return group.posts.map((post) => {
    const label = opponents(post, group.model);
    return (seen.get(label) ?? 0) > 1
      ? { post, label, note: formatDate(post.data.publishedAt) }
      : { post, label };
  });
}
