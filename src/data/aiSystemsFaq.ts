import type { LocaleKey } from './locales';

/**
 * The questions on /ai-systems/ in every language. The page shows this list and the FAQ component writes the same list
 * into the page's FAQPage data, so the two cannot differ.
 */
export interface PageFaq { heading: string; items: { question: string; answer: string }[] }

export const AI_SYSTEMS_FAQ: Record<LocaleKey | 'en' | 'ar', PageFaq> = {
  en: {
    heading: 'Questions people ask first',
    items: [
      { question: 'Will this replace people on my team?', answer: 'No. It removes the work they should not be doing. The wins come from routing, enrichment, drafting and reporting, not from headcount.' },
      { question: 'We tried an AI tool and it went nowhere. Why would this differ?', answer: 'Because tools are not the problem. AI on top of a broken CRM produces faster nonsense. The data layer gets fixed first, then the workflow, then the model.' },
      { question: 'What does this cost to run?', answer: 'Less than most teams expect, and I will tell you the running cost before we build. If the workflow cannot pay for itself, it does not get built.' },
      { question: 'Is our data safe?', answer: 'Nothing customer-identifying goes into a third-party model without your say. Where that is a constraint, the workflow is designed around it from the start.' },
    ],
  },
  pl: {
    heading: 'O to pytacie najpierw',
    items: [
      { question: 'Czy to zastąpi ludzi w moim zespole?', answer: 'Nie. Zdejmie z nich pracę, której nie powinni robić. Zysk bierze się z przydzielania leadów, uzupełniania danych, pisania szkiców i raportów, a nie ze zwolnień.' },
      { question: 'Próbowaliśmy narzędzia AI i nic z tego nie wyszło. Dlaczego teraz ma być inaczej?', answer: 'AI na zepsutym CRM tylko szybciej produkuje bzdury. Najpierw porządkuję dane i sam proces, a model dokładam na końcu.' },
      { question: 'Ile kosztuje utrzymanie?', answer: 'Mniej, niż zakłada większość zespołów. Koszt działania podaję, zanim zaczniemy budować. Jeśli proces nie zarobi na siebie, nie powstaje.' },
      { question: 'Czy nasze dane są bezpieczne?', answer: 'Dane, po których da się rozpoznać klienta, nie trafiają do zewnętrznego modelu bez twojej zgody. Jeśli to dla ciebie wymóg, projektuję proces pod niego od początku.' },
    ],
  },
  de: {
    heading: 'Was die meisten zuerst fragen',
    items: [
      { question: 'Ersetzt das Leute in meinem Team?', answer: 'Nein. Es nimmt ihnen Arbeit ab, die sie nicht machen sollten. Der Gewinn kommt aus Lead-Verteilung, Datenanreicherung, Entwürfen und Reporting, nicht aus Stellenabbau.' },
      { question: 'Wir haben ein AI-Tool ausprobiert und es hat nichts gebracht. Warum sollte es diesmal anders sein?', answer: 'Weil die Tools nicht das Problem sind. AI auf einem kaputten CRM produziert nur schneller Unsinn. Zuerst werden die Daten in Ordnung gebracht, dann der Workflow, dann kommt das Modell.' },
      { question: 'Was kostet der laufende Betrieb?', answer: 'Weniger, als die meisten Teams erwarten. Die laufenden Kosten nenne ich, bevor wir anfangen. Wenn sich ein Workflow nicht selbst trägt, baue ich ihn nicht.' },
      { question: 'Sind unsere Daten sicher?', answer: 'Daten, die Kunden erkennbar machen, gehen ohne ausdrückliche Zustimmung nicht in ein Modell von Drittanbietern. Wo das eine Vorgabe ist, wird der Workflow von Anfang an darauf ausgelegt.' },
    ],
  },
  es: {
    heading: 'Lo primero que me preguntan',
    items: [
      { question: '¿Esto va a sustituir a gente de mi equipo?', answer: 'No. Les quita el trabajo que no deberían estar haciendo. La ganancia viene de asignar leads, completar datos, redactar borradores y preparar informes, no de recortar plantilla.' },
      { question: 'Probamos una herramienta de IA y no llegó a nada. ¿Por qué ahora sería distinto?', answer: 'Porque el problema no son las herramientas. La IA sobre un CRM roto solo produce disparates más rápido. Primero se arreglan los datos, después el workflow y al final entra el modelo.' },
      { question: '¿Cuánto cuesta mantenerlo en marcha?', answer: 'Menos de lo que espera la mayoría de los equipos, y te digo el coste de funcionamiento antes de construir. Si el workflow no se paga solo, no se construye.' },
      { question: '¿Están seguros nuestros datos?', answer: 'Ningún dato que identifique a un cliente entra en un modelo de terceros sin tu permiso. Si eso es un límite, el workflow se diseña con esa regla desde el principio.' },
    ],
  },
  it: {
    heading: 'Le prime domande che mi fanno',
    items: [
      { question: 'Sostituirà delle persone nel mio team?', answer: 'No. Toglie loro il lavoro che non dovrebbero fare. Il guadagno viene da assegnazione dei lead, arricchimento dei dati, bozze e report, non dai tagli al personale.' },
      { question: 'Abbiamo provato uno strumento AI e non è servito a niente. Perché stavolta dovrebbe andare diversamente?', answer: "Perché il problema non sono gli strumenti. L'AI sopra un CRM rotto produce solo sciocchezze più in fretta. Prima si sistemano i dati, poi il workflow, e solo dopo arriva il modello." },
      { question: 'Quanto costa tenerlo in funzione?', answer: 'Meno di quanto si aspetti la maggior parte dei team, e ti dico il costo di esercizio prima di costruire. Se il workflow non si ripaga, non si costruisce.' },
      { question: 'I nostri dati sono al sicuro?', answer: 'Nessun dato che identifichi un cliente finisce in un modello di terzi senza il tuo consenso. Dove questo è un vincolo, il workflow viene progettato intorno a esso fin dall\'inizio.' },
    ],
  },
  dk: {
    heading: 'Det spørger folk om først',
    items: [
      { question: 'Erstatter det folk på mit team?', answer: 'Nej, det fjerner det manuelle arbejde, de ikke burde bruge tid på. Gevinsten kommer fra fordeling af leads, berigelse af data, udkast og rapportering.' },
      { question: 'Vi prøvede et AI-værktøj, og det blev ikke til noget. Hvorfor skulle det være anderledes nu?', answer: 'Fordi værktøjerne ikke er problemet. AI oven på et CRM, der ikke fungerer, producerer bare vrøvl hurtigere. Først bliver dataene bragt i orden, så arbejdsgangen, og til sidst kommer modellen.' },
      { question: 'Hvad koster det i drift?', answer: 'Mindre, end de fleste teams regner med, og du får driftsprisen, før vi bygger. Hvis arbejdsgangen ikke kan betale for sig selv, bliver den ikke bygget.' },
      { question: 'Er vores data sikre?', answer: 'Data, der kan identificere en kunde, ryger ikke ind i en tredjepartsmodel uden dit ja. Når det er et krav, bygger jeg arbejdsgangen efter det fra starten.' },
    ],
  },
  no: {
    heading: 'Dette spør folk om først',
    items: [
      { question: 'Erstatter dette folk på teamet mitt?', answer: 'Nei, det fjerner oppgavene de ikke burde bruke tid på. Du sparer tid på fordeling av leads, berikelse av data, utkast og rapportering.' },
      { question: 'Vi prøvde et AI-verktøy, og det ble ingenting av det. Hvorfor skulle det bli annerledes nå?', answer: 'Verktøyene er sjelden problemet. AI oppå et rotete CRM produserer bare tull raskere. Først rydder jeg i dataene og arbeidsflyten, før jeg kobler på modellen.' },
      { question: 'Hva koster det i drift?', answer: 'Mindre enn de fleste team regner med, og du får driftskostnaden før vi bygger. Hvis arbeidsflyten ikke kan betale for seg selv, blir den ikke bygget.' },
      { question: 'Er dataene våre trygge?', answer: 'Data som kan identifisere en kunde, går ikke inn i en ekstern modell uten at du godkjenner det. Der det er et krav, bygger jeg arbeidsflyten rundt det fra start.' },
    ],
  },
  jp: {
    heading: '最初によく聞かれること',
    items: [
      { question: 'チームの人員を置き換えることになりますか？', answer: 'いいえ。本来やるべきではない作業をなくします。リードの振り分けやデータの補完、下書き、レポート作成を任せることで効果が出ます。' },
      { question: '以前AIツールを試しましたが、成果が出ませんでした。今回は何が違うのですか？', answer: '始める順番が違います。壊れたCRMにAIを載せても、でたらめが速く出てくるだけです。まずデータを直し、次にワークフローを整え、最後にモデルを入れます。' },
      { question: '運用にはいくらかかりますか？', answer: '予想より少なく済みます。運用コストは作り始める前にお伝えします。元が取れないワークフローは作りません。' },
      { question: '私たちのデータは安全ですか？', answer: '顧客を特定できる情報を、許可なく外部のモデルに渡すことはありません。そうした条件がある場合は、最初からそれを前提にワークフローを設計します。' },
    ],
  },
  ar: {
    heading: 'أول ما يسألني عنه الناس',
    items: [
      { question: 'هل سيحلّ هذا محلّ أشخاص في فريقي؟', answer: 'لا. إنه يزيل عنهم العمل الذي لا ينبغي أن يقوموا به. يأتي المكسب من توزيع العملاء المحتملين وإثراء البيانات وكتابة المسودات وإعداد التقارير، لا من تقليص عدد الموظفين.' },
      { question: 'جرّبنا أداة ذكاء اصطناعي سابقًا ولم تنفع. ما الذي سيتغير الآن؟', answer: 'تشغيل الذكاء الاصطناعي فوق CRM معطوب يضاعف الأخطاء فقط. نبدأ بإصلاح البيانات، ثم مسار العمل، وبعدها نضيف النموذج.' },
      { question: 'كم تكلفة التشغيل؟', answer: 'أقل مما تتوقعه معظم الفرق. أحدد لك تكلفة التشغيل قبل أن نبدأ، وإذا لم يغطِّ مسار العمل تكلفته فلن نبنيه.' },
      { question: 'هل بياناتنا آمنة؟', answer: 'لا تصل أي بيانات تعرّف بهوية عملائك إلى نموذج خارجي دون موافقتك. وإذا كان لديك قيد أمني، أصمّم مسار العمل حوله من البداية.' },
    ],
  },
};
