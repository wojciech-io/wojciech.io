// What sends people to /models/connect/: the section on /models/ (components/hub/Story.astro) and the first card on
// /resources/. The title of the section holds the word ChatGPT once; the page sets it on lime.
import type { Lang } from '../lib/models-i18n';

/** The day the card came to the list of /resources/. */
export const PROMO_SINCE = '2026-12-29';

export interface Promo { section: { title: string; text: string; go: string }; card: { title: string; text: string; go: string } }

export const CONNECT_PROMO: Record<Lang, Promo> = {
  en: {
    section: { title: 'Use this ranking in ChatGPT', text: 'Connect it once. Ask like you normally do and get a model, score and price.', go: 'Connect the ranking' },
    card: { title: 'AI model ranking in ChatGPT and Claude', text: 'Connect it once for free, without creating an account. Describe your task in plain words and get a model, score and price.', go: 'Connect' },
  },
  pl: {
    section: { title: 'Ten ranking w twoim ChatGPT', text: 'Podłącz go raz. Potem pytasz jak zwykle i dostajesz model, wynik i cenę.', go: 'Podłącz ranking' },
    card: { title: 'Ranking modeli AI w ChatGPT i Claude', text: 'Podłącz go raz, za darmo i bez zakładania konta. Pytasz zwykłym zdaniem, czego potrzebujesz, i dostajesz model, wynik oraz cenę.', go: 'Podłącz' },
  },
  de: {
    section: { title: 'Nutzen Sie das Ranking in ChatGPT', text: 'Verbinden Sie es einmal. Danach fragen Sie wie gewohnt und erhalten Modell, Punktzahl und Preis.', go: 'Ranking verbinden' },
    card: { title: 'Ranking der KI-Modelle in ChatGPT und Claude', text: 'Einmal kostenlos verbinden, ohne ein Konto anzulegen. Sie beschreiben Ihre Aufgabe in einfachen Worten und erhalten Modell, Punktzahl und Preis.', go: 'Verbinden' },
  },
  es: {
    section: { title: 'Usa este ranking en ChatGPT', text: 'Conéctalo una vez. Pregunta como siempre y recibe modelo, puntuación y precio.', go: 'Conectar el ranking' },
    card: { title: 'Ranking de modelos de IA en ChatGPT y Claude', text: 'Conéctalo gratis una vez, sin crear cuenta. Describe tu tarea con palabras sencillas y recibe modelo, puntuación y precio.', go: 'Conectar' },
  },
  it: {
    section: { title: 'Usa questa classifica in ChatGPT', text: 'Collegala una volta. Chiedi come fai di solito e ottieni modello, punteggio e prezzo.', go: 'Collega la classifica' },
    card: { title: 'Classifica dei modelli di IA in ChatGPT e Claude', text: 'Collegala una volta, gratis e senza creare un account. Descrivi cosa devi fare in parole semplici e ottieni modello, punteggio e prezzo.', go: 'Collega' },
  },
  dk: {
    section: { title: 'Brug denne rangliste i ChatGPT', text: 'Tilslut den én gang. Spørg som du plejer, og få model, score og pris.', go: 'Tilslut ranglisten' },
    card: { title: 'Rangliste over AI-modeller i ChatGPT og Claude', text: 'Tilslut den én gang gratis, uden at oprette en konto. Beskriv din opgave med almindelige ord, og få model, score og pris.', go: 'Tilslut' },
  },
  no: {
    section: { title: 'Bruk denne rangeringen i ChatGPT', text: 'Koble den til én gang. Spør som du pleier, og få modell, score og pris.', go: 'Koble til rangeringen' },
    card: { title: 'Rangering av AI-modeller i ChatGPT og Claude', text: 'Koble den til én gang gratis, uten å opprette konto. Beskriv oppgaven din med vanlige ord, og få modell, score og pris.', go: 'Koble til' },
  },
  jp: {
    section: { title: 'このランキングをChatGPTで使う', text: '一度接続するだけです。いつも通りに質問すると、モデル、スコア、価格がわかります。', go: 'ランキングを接続する' },
    card: { title: 'ChatGPTとClaudeで使えるAIモデルランキング', text: 'アカウントを作成せず、無料で一度接続するだけです。やりたい作業を普段の言葉で伝えると、モデル、スコア、価格がわかります。', go: '接続する' },
  },
  ar: {
    section: { title: 'هذا التصنيف في ChatGPT', text: 'اربطه مرة واحدة. اسأل كالمعتاد واحصل على النموذج والتقييم والسعر.', go: 'ربط التصنيف' },
    card: { title: 'تصنيف نماذج الذكاء الاصطناعي في ChatGPT و Claude', text: 'اربطه مرة واحدة مجانًا، دون إنشاء حساب. اشرح مهمتك بكلمات بسيطة واحصل على النموذج والتقييم والسعر.', go: 'ربط' },
  },
};
