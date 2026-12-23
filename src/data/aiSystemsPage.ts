import type { LocaleKey } from './locales';

/**
 * The texts of /ai-systems/ in every language. The page is src/components/pages/AiSystemsContent.astro, its questions
 * are in aiSystemsFaq.ts, and the words inside the apps come from the tables of the Home (src/lib/homeApps.ts).
 */
export type AiSystemsLang = LocaleKey | 'en' | 'ar';

type CardText = [string, string];

export interface AiSystemsCopy {
  title: string;
  description: string;
  h: [string, string];
  lede: string;
  see: string;
  agent: [string, string];
  agentGo: string;
  /** What the agent does, under its four pictures: finds, checks, writes, waits. */
  cards: [CardText, CardText, CardText, CardText];
  /** The words inside the pictures. The companies are the invented ones of the folder (packs/gtm-agent.ts). */
  signals: [string, string, string];
  when: [string, string, string];
  facts: [string, string, string];
  /** To whom, greeting, the fact on lime, the rest of its sentence, the sentence still being written. */
  draft: [string, string, string, string, string];
  gate: [string, string, string];
  note: string;
  quoteRole: string;
  /** The first part is plain, the second stands on lime. */
  apps: [string, string];
  appsLede: string;
  ask: string;
  askLede: string;
  call: string;
  read: string;
  readHref: string;
}

export const AI_SYSTEMS_PAGE: Record<AiSystemsLang, AiSystemsCopy> = {
  en: {
    title: 'AI Systems',
    description: 'I build AI into the system that brings you revenue. It finds, scores and drafts, you approve. Try four working tools and take a free Claude Code agent.',
    h: ['AI in the architecture.', 'Not bolted on.'],
    lede: 'I build AI into the system that brings you revenue, not into single tasks.',
    see: 'See what I built',
    agent: ['The agent finds customers.', 'You decide who gets an email.'],
    agentGo: 'Get it for free',
    cards: [
      ['Finds a reason to write', 'A new finance chief, open jobs, a second warehouse. Always with a link to the source.'],
      ['Checks if they fit', 'It uses your rules and drops every company that does not fit.'],
      ['Writes about their business', 'The first line is a fact about the company. The email stays under a hundred words.'],
      ['Waits for your yes', 'It never sends anything on its own.'],
    ],
    signals: ['Three open jobs in accounts payable', 'Month-end takes too long', 'New CFO'],
    when: ['today', 'yesterday', 'Mon'],
    facts: ['Three open jobs in accounts payable', 'Second warehouse since October', 'Not a customer yet'],
    draft: ['Draft to the Head of Finance, Vintermark Supply', 'Hi,', 'you have three open jobs in accounts payable', ', and the second warehouse has been running since October.', 'More deliveries usually means more invoices that do not match the order. Until the team is full, someone'],
    gate: ['The draft is ready. Send it?', 'Send', 'Edit'],
    note: 'The companies in the example are invented.',
    quoteRole: 'runs Captains.pl',
    apps: ['Try', 'the tools'],
    appsLede: 'They run on sample data. Approve something and see what changes.',
    ask: 'Where would AI pay off in your pipeline?',
    askLede: 'Thirty minutes on your pipeline. You get a written next step the same day.',
    call: 'Book a call',
    read: 'Read AI Espresso', readHref: '/newsletter/',
  },
  pl: {
    title: 'Systemy AI',
    description: 'Moje AI pracuje w systemie, który przynosi Ci przychód. Szuka, ocenia i pisze szkice, a Ty zatwierdzasz. Wypróbuj cztery narzędzia i weź darmowego agenta.',
    h: ['AI wbudowane w\u00a0system.', 'Nie doklejone.'],
    lede: 'Moje AI pracuje w systemie, który przynosi Ci przychód, a nie w pojedynczych zadaniach.',
    see: 'Zobacz, co zbudowałem',
    agent: ['Agent szuka klientów.', 'Ty decydujesz, do kogo napisać.'],
    agentGo: 'Weź go za darmo',
    cards: [
      ['Znajduje powód, żeby napisać', 'Nowy szef, wolne etaty, drugi magazyn. Zawsze z\u00a0linkiem do źródła.'],
      ['Sprawdza, czy to Twój klient', 'Według Twoich reguł. Kto nie pasuje, odpada.'],
      ['Pisze o\u00a0ich sprawach', 'Pierwsze zdanie to fakt o\u00a0firmie. Mail ma mniej niż sto słów.'],
      ['Czeka na Twoją zgodę', 'Sam niczego nie wyśle.'],
    ],
    signals: ['Trzy wolne etaty w\u00a0rozliczeniach', 'Zamknięcie miesiąca trwa za długo', 'Nowy dyrektor finansowy'],
    when: ['dziś', 'wczoraj', 'pon.'],
    facts: ['Trzy wolne etaty w\u00a0rozliczeniach', 'Drugi magazyn od października', 'Nie jest jeszcze klientem'],
    draft: ['Szkic do szefa finansów, Vintermark Supply', 'Dzień dobry,', 'szukacie trzech osób do rozliczeń', ', a\u00a0od października działa drugi magazyn.', 'Więcej dostaw to zwykle więcej faktur, które nie zgadzają się z\u00a0zamówieniem. Dopóki zespół nie jest pełny, ktoś'],
    gate: ['Szkic jest gotowy. Wysłać?', 'Wyślij', 'Popraw'],
    note: 'Firmy w przykładzie są wymyślone.',
    quoteRole: 'prowadzi Captains.pl',
    apps: ['Wypróbuj', 'narzędzia'],
    appsLede: 'Działają na przykładowych danych. Zatwierdź coś i zobacz, co się zmieni.',
    ask: 'Gdzie AI opłaci się w\u00a0Twojej sprzedaży?',
    askLede: 'Trzydzieści minut o Twojej sprzedaży. Tego samego dnia dostajesz na piśmie, co zrobić najpierw.',
    call: 'Umów rozmowę',
    read: 'Czytaj artykuły', readHref: '/pl/insights/',
  },
  de: {
    title: 'AI-Systeme',
    description: 'Ich baue AI in das System ein, das Ihnen Umsatz bringt. Sie sucht, bewertet und entwirft, Sie geben frei. Vier Tools zum Testen und ein kostenloser Agent.',
    h: ['AI im Fundament.', 'Nicht angeschraubt.'],
    lede: 'Ich baue AI in das System ein, das Ihnen Umsatz bringt, nicht in einzelne Aufgaben.',
    see: 'Ansehen, was ich gebaut habe',
    agent: ['Der Agent findet Kunden.', 'Sie entscheiden, wem Sie schreiben.'],
    agentGo: 'Kostenlos holen',
    cards: [
      ['Findet einen Grund zu schreiben', 'Neue Leitung, offene Stellen, zweites Lager. Immer mit Link zur Quelle.'],
      ['Prüft, ob die Firma passt', 'Nach Ihren Regeln. Was nicht passt, fällt raus.'],
      ['Schreibt über deren Geschäft', 'Der erste Satz ist ein Fakt über die Firma. Die E-Mail hat weniger als hundert Wörter.'],
      ['Wartet auf Ihr Ja', 'Von allein verschickt er nichts.'],
    ],
    signals: ['Drei offene Stellen in der Buchhaltung', 'Der Monatsabschluss dauert zu lange', 'Neuer Finanzchef'],
    when: ['heute', 'gestern', 'Mo.'],
    facts: ['Drei offene Stellen in der Buchhaltung', 'Zweites Lager seit Oktober', 'Noch kein Kunde'],
    draft: ['Entwurf an die Finanzleitung, Vintermark Supply', 'Guten Tag,', 'Sie haben drei offene Stellen in der Buchhaltung', ', und seit Oktober läuft das zweite Lager.', 'Mehr Lieferungen heißt meist mehr Rechnungen, die nicht zur Bestellung passen. Bis das Team komplett ist,'],
    gate: ['Der Entwurf ist fertig. Senden?', 'Senden', 'Ändern'],
    note: 'Die Firmen im Beispiel sind erfunden.',
    quoteRole: 'leitet Captains.pl',
    apps: ['Testen Sie', 'die Tools'],
    appsLede: 'Sie laufen mit Beispieldaten. Geben Sie etwas frei und sehen Sie, was sich ändert.',
    ask: 'Wo lohnt sich AI in Ihrer Pipeline?',
    askLede: 'Dreißig Minuten zu Ihrer Pipeline. Am selben Tag bekommen Sie schriftlich, was als Nächstes zu tun ist.',
    call: 'Termin buchen',
    read: 'Artikel lesen', readHref: '/de/insights/',
  },
  es: {
    title: 'Sistemas de IA',
    description: 'Integro la IA en el sistema que te trae ingresos. Busca, puntúa y redacta, y tú apruebas. Prueba cuatro herramientas y llévate un agente gratis.',
    h: ['IA en los cimientos.', 'No un añadido.'],
    lede: 'Integro la IA en el sistema que te trae ingresos, no en tareas sueltas.',
    see: 'Mira lo que he creado',
    agent: ['El agente busca clientes.', 'Tú decides a quién escribir.'],
    agentGo: 'Llévatelo gratis',
    cards: [
      ['Encuentra un motivo para escribir', 'Un nuevo jefe, vacantes, un segundo almacén. Siempre con enlace a la fuente.'],
      ['Comprueba si encaja', 'Según tus reglas. La empresa que no encaja queda fuera.'],
      ['Escribe sobre su negocio', 'La primera frase es un dato de la empresa. El correo tiene menos de cien palabras.'],
      ['Espera tu sí', 'No envía nada por su cuenta.'],
    ],
    signals: ['Tres vacantes en contabilidad', 'El cierre de mes tarda demasiado', 'Nuevo director financiero'],
    when: ['hoy', 'ayer', 'lun.'],
    facts: ['Tres vacantes en contabilidad', 'Segundo almacén desde octubre', 'Todavía no es cliente'],
    draft: ['Borrador para Finanzas, Vintermark Supply', 'Hola:', 'Tenéis tres vacantes en contabilidad', ' y el segundo almacén funciona desde octubre.', 'Más entregas suele significar más facturas que no cuadran con el pedido. Hasta que el equipo esté completo, alguien'],
    gate: ['El borrador está listo. ¿Lo envío?', 'Enviar', 'Editar'],
    note: 'Las empresas del ejemplo son inventadas.',
    quoteRole: 'dirige Captains.pl',
    apps: ['Prueba', 'las herramientas'],
    appsLede: 'Funcionan con datos de ejemplo. Aprueba algo y mira qué cambia.',
    ask: '¿Dónde te compensaría la IA en tu pipeline?',
    askLede: 'Treinta minutos sobre tu pipeline. El mismo día te mando por escrito el siguiente paso.',
    call: 'Reserva una llamada',
    read: 'Leer artículos', readHref: '/es/insights/',
  },
  it: {
    title: 'Sistemi AI',
    description: 'Integro l’AI nel sistema che ti porta fatturato. Cerca, valuta e scrive le bozze, tu approvi. Prova quattro strumenti e prendi un agente gratuito.',
    h: ['AI nelle fondamenta.', 'Non un’aggiunta.'],
    lede: 'Integro l’AI nel sistema che ti porta fatturato, non in singole attività.',
    see: 'Guarda cosa ho costruito',
    agent: ['L’agente trova i clienti.', 'Tu decidi a chi scrivere.'],
    agentGo: 'Prendilo gratis',
    cards: [
      ['Trova un motivo per scrivere', 'Un nuovo capo, posizioni aperte, un secondo magazzino. Sempre con il link alla fonte.'],
      ['Controlla se è adatta', 'Secondo le tue regole. L’azienda che non va bene resta fuori.'],
      ['Scrive della loro attività', 'La prima frase è un fatto sull’azienda. L’email ha meno di cento parole.'],
      ['Aspetta il tuo sì', 'Da solo non invia nulla.'],
    ],
    signals: ['Tre posizioni aperte in contabilità', 'La chiusura del mese è troppo lunga', 'Nuovo direttore finanziario'],
    when: ['oggi', 'ieri', 'lun'],
    facts: ['Tre posizioni aperte in contabilità', 'Secondo magazzino da ottobre', 'Non è ancora cliente'],
    draft: ['Bozza per il responsabile finanza, Vintermark Supply', 'Buongiorno,', 'avete tre posizioni aperte in contabilità', ' e da ottobre è attivo il secondo magazzino.', 'Più consegne di solito vuol dire più fatture che non corrispondono all’ordine. Finché il team non è completo, qualcuno'],
    gate: ['La bozza è pronta. La invio?', 'Invia', 'Modifica'],
    note: 'Le aziende dell’esempio sono inventate.',
    quoteRole: 'gestisce Captains.pl',
    apps: ['Prova', 'gli strumenti'],
    appsLede: 'Funzionano con dati di esempio. Approva qualcosa e guarda cosa cambia.',
    ask: 'Dove ti conviene l’AI nella tua pipeline?',
    askLede: 'Trenta minuti sulla tua pipeline. Il giorno stesso ti scrivo qual è la prossima cosa da fare.',
    call: 'Prenota una call',
    read: 'Leggi gli articoli', readHref: '/it/insights/',
  },
  dk: {
    title: 'AI-systemer',
    description: 'Jeg bygger AI ind i det system, der giver dig omsætning. Den finder, scorer og skriver udkast, og du godkender. Prøv fire værktøjer, og tag en gratis agent.',
    h: ['AI i fundamentet.', 'Ikke skruet på.'],
    lede: 'Jeg bygger AI ind i det system, der giver dig omsætning, ikke i enkelte opgaver.',
    see: 'Se, hvad jeg har bygget',
    agent: ['Agenten finder kunder.', 'Du bestemmer, hvem du skriver til.'],
    agentGo: 'Hent den gratis',
    cards: [
      ['Finder en grund til at skrive', 'Ny chef, ledige stillinger, et ekstra lager. Altid med link til kilden.'],
      ['Tjekker, om de passer', 'Efter dine regler. Virksomheder, der ikke passer, ryger ud.'],
      ['Skriver om deres forretning', 'Første sætning er et faktum om virksomheden. Mailen er på under hundrede ord.'],
      ['Venter på dit ja', 'Den sender aldrig noget af sig selv.'],
    ],
    signals: ['Tre ledige stillinger i bogholderiet', 'Månedslukningen tager for lang tid', 'Ny økonomidirektør'],
    when: ['i dag', 'i går', 'man.'],
    facts: ['Tre ledige stillinger i bogholderiet', 'Ekstra lager siden oktober', 'Endnu ikke kunde'],
    draft: ['Udkast til økonomichefen, Vintermark Supply', 'Hej', 'I har tre ledige stillinger i bogholderiet', ', og det andet lager har kørt siden oktober.', 'Flere leverancer betyder som regel flere fakturaer, der ikke passer til ordren. Indtil holdet er fuldtalligt, må nogen'],
    gate: ['Udkastet er klar. Skal det sendes?', 'Send', 'Ret'],
    note: 'Virksomhederne i eksemplet er opdigtede.',
    quoteRole: 'driver Captains.pl',
    apps: ['Prøv', 'værktøjerne'],
    appsLede: 'De kører på eksempeldata. Godkend noget, og se, hvad der ændrer sig.',
    ask: 'Hvor kan AI betale sig i din pipeline?',
    askLede: 'Tredive minutter om din pipeline. Du får det næste skridt på skrift samme dag.',
    call: 'Book et møde',
    read: 'Læs artikler', readHref: '/insights/',
  },
  no: {
    title: 'AI-systemer',
    description: 'Jeg bygger AI inn i systemet som gir deg omsetning. Den finner, scorer og skriver utkast, og du godkjenner. Prøv fire verktøy og ta med en gratis agent.',
    h: ['AI i fundamentet.', 'Ikke skrudd på.'],
    lede: 'Jeg bygger AI inn i systemet som gir deg omsetning, ikke i enkeltoppgaver.',
    see: 'Se hva jeg har bygget',
    agent: ['Agenten finner kunder.', 'Du bestemmer hvem du skriver til.'],
    agentGo: 'Hent den gratis',
    cards: [
      ['Finner en grunn til å skrive', 'Ny sjef, ledige stillinger, et ekstra lager. Alltid med lenke til kilden.'],
      ['Sjekker om de passer', 'Etter dine regler. Selskaper som ikke passer, faller ut.'],
      ['Skriver om deres hverdag', 'Første setning er et faktum om selskapet. E-posten er på under hundre ord.'],
      ['Venter på ditt ja', 'Den sender aldri noe på egen hånd.'],
    ],
    signals: ['Tre ledige stillinger i regnskap', 'Månedsslutt tar for lang tid', 'Ny økonomidirektør'],
    when: ['i dag', 'i går', 'man.'],
    facts: ['Tre ledige stillinger i regnskap', 'Ekstra lager siden oktober', 'Ikke kunde ennå'],
    draft: ['Utkast til økonomisjefen, Vintermark Supply', 'Hei,', 'dere har tre ledige stillinger i regnskap', ', og det andre lageret har vært i drift siden oktober.', 'Flere leveranser betyr som regel flere fakturaer som ikke stemmer med bestillingen. Til teamet er fulltallig, må noen'],
    gate: ['Utkastet er klart. Skal det sendes?', 'Send', 'Rediger'],
    note: 'Selskapene i eksempelet er oppdiktet.',
    quoteRole: 'driver Captains.pl',
    apps: ['Prøv', 'verktøyene'],
    appsLede: 'De kjører på eksempeldata. Godkjenn noe og se hva som endrer seg.',
    ask: 'Hvor lønner AI seg i pipelinen din?',
    askLede: 'Tretti minutter om pipelinen din. Du får neste steg skriftlig samme dag.',
    call: 'Book en samtale',
    read: 'Les artikler', readHref: '/insights/',
  },
  jp: {
    title: 'AIシステム',
    description: '売上を生む仕組みそのものにAIを組み込みます。AIが探し、採点し、下書きを作り、承認するのはあなたです。4つのツールを試して、無料のClaude Codeエージェントをお持ち帰りください。',
    h: ['AIは土台に。', '後付けにしない。'],
    lede: '個別の作業ではなく、売上を生む仕組みそのものにAIを組み込みます。',
    see: '作ったものを見る',
    agent: ['エージェントが顧客を探す。', '誰に送るかは、あなたが決める。'],
    agentGo: '無料で受け取る',
    cards: [
      ['連絡する理由を見つける', '新しい責任者、求人、2つ目の倉庫。必ず出典のリンク付きです。'],
      ['自社に合う相手か確かめる', 'あなたのルールで判断し、合わない会社は外します。'],
      ['相手の仕事について書く', '最初の一文はその会社の事実。メールは短くまとめます。'],
      ['あなたの承認を待つ', '勝手に送信することはありません。'],
    ],
    signals: ['経理で3名を募集中', '月次決算に時間がかかりすぎる', '新しいCFOが就任'],
    when: ['今日', '昨日', '月曜'],
    facts: ['経理で3名を募集中', '10月から第2倉庫が稼働', 'まだ顧客ではない'],
    draft: ['財務責任者への下書き、Vintermark Supply', 'はじめまして。', '経理で3名を募集中', 'で、10月からは第2倉庫も稼働していますね。', '納品が増えると、注文と合わない請求書も増えがちです。人員がそろうまでは、誰かが'],
    gate: ['下書きができました。送信しますか？', '送信', '編集'],
    note: '例に出てくる会社は架空のものです。',
    quoteRole: 'Captains.pl 運営',
    apps: ['ツールを', '試す'],
    appsLede: 'サンプルデータで動いています。何か承認して、変化を確かめてください。',
    ask: 'あなたのパイプラインで、AIが役立つのはどこでしょうか。',
    askLede: 'パイプラインについて30分お話しします。次にやることは、その日のうちに書面でお渡しします。',
    call: '相談を予約',
    read: '記事を読む', readHref: '/insights/',
  },
  ar: {
    title: 'أنظمة الذكاء الاصطناعي',
    description: 'أبني الذكاء الاصطناعي داخل النظام الذي يجلب لك الإيرادات. هو يجد ويقيّم ويكتب المسودات، وأنت توافق. جرّب أربع أدوات وخذ وكيل Claude Code مجانيًا.',
    h: ['الذكاء الاصطناعي في صميم المعمارية.', 'لا مُضافًا في النهاية.'],
    lede: 'أبني الذكاء الاصطناعي داخل النظام الذي يجلب لك الإيرادات، لا داخل مهام متفرّقة.',
    see: 'شاهد ما بنيته',
    agent: ['الوكيل يجد العملاء.', 'وأنت تقرر لمن تكتب.'],
    agentGo: 'احصل عليه مجانًا',
    cards: [
      ['يجد سببًا للكتابة', 'مدير جديد، وظائف شاغرة، مستودع ثانٍ. ودائمًا مع رابط المصدر.'],
      ['يتحقق من ملاءمة الشركة', 'وفق قواعدك. الشركة غير المناسبة تُستبعد.'],
      ['يكتب عن عملهم', 'الجملة الأولى حقيقة عن الشركة. والرسالة أقل من مئة كلمة.'],
      ['ينتظر موافقتك', 'لا يرسل أي شيء من تلقاء نفسه.'],
    ],
    signals: ['ثلاث وظائف شاغرة في المحاسبة', 'إغلاق الشهر يستغرق وقتًا طويلًا', 'مدير مالي جديد'],
    when: ['اليوم', 'أمس', 'الاثنين'],
    facts: ['ثلاث وظائف شاغرة في المحاسبة', 'مستودع ثانٍ منذ أكتوبر', 'ليست عميلًا بعد'],
    draft: ['مسودة إلى المدير المالي في Vintermark Supply', 'مرحبًا،', 'لديكم ثلاث وظائف شاغرة في المحاسبة', '، والمستودع الثاني يعمل منذ أكتوبر.', 'زيادة التوريدات تعني عادةً فواتير أكثر لا تطابق الطلب. وإلى أن يكتمل الفريق، يضطر أحدهم إلى'],
    gate: ['المسودة جاهزة. هل نرسلها؟', 'إرسال', 'تعديل'],
    note: 'الشركات في المثال خيالية.',
    quoteRole: 'يدير Captains.pl',
    apps: ['جرّب', 'الأدوات'],
    appsLede: 'تعمل ببيانات تجريبية. وافق على شيء وشاهد ما يتغيّر.',
    ask: 'أين يفيدك الذكاء الاصطناعي في مسار مبيعاتك؟',
    askLede: 'ثلاثون دقيقة عن مسار المبيعات لديك. تصلك الخطوة التالية مكتوبة في اليوم نفسه.',
    call: 'احجز مكالمة',
    read: 'اقرأ الرؤى', readHref: '/ar/insights/',
  },
};
