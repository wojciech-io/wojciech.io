import type { PreviewLocaleKey } from './revolution-i18n/locales';

/**
 * Meta descriptions of the main pages on the root addresses. No city in them: About names its first employer as a
 * kind of work, not as a place (audit of 17.12.2026; the case page of that employer keeps its name). In the preview these pages share one sentence;
 * in the index each needs its own. Pages missing here (services, companies, problems) carry their own already.
 */
export const ROOT_DESCRIPTIONS: Record<string, Record<PreviewLocaleKey, string>> = {
  'about.html': {
    en: 'Twenty years in marketing and GTM, from city communications to B2B SaaS. Browse my roles by company and see what I work on today.',
    pl: 'Dwadzieścia lat w marketingu i GTM: od urzędu miasta po B2B SaaS. Zobacz, w jakich firmach pracowałem i czym zajmuję się teraz.',
    de: 'Zwanzig Jahre Marketing, Growth und GTM, von der Stadtverwaltung bis zu B2B-SaaS. Stationen, Unternehmen und meine Arbeit heute.',
    es: 'Veinte años en marketing, growth y GTM, de la comunicación municipal al SaaS B2B. Puestos, empresas y lo que hago ahora.',
    it: 'Vent’anni di marketing, growth e GTM, dalla comunicazione di un comune al SaaS B2B. Ruoli, aziende e quello che faccio oggi.',
    dk: 'Tyve år med marketing, growth og GTM, fra kommunal kommunikation til B2B SaaS. Roller, virksomheder og hvad jeg laver nu.',
    no: 'Tjue år med markedsføring og GTM, fra kommunal kommunikasjon til B2B SaaS. Alle roller og selskaper, og verktøyene jeg bruker.',
    jp: 'マーケティング、グロース、GTMに20年。自治体の広報からB2B SaaSまでの役職と企業、そして現在の仕事を紹介します。',
    ar: 'عشرون عامًا في التسويق والنمو وGTM، من المكتب الصحفي للبلدية إلى شركات B2B SaaS في خمسة أسواق. المناصب والشركات والأدوات وما أعمل عليه اليوم.',
  },
  'cases.html': {
    en: 'Case studies of companies I worked for and systems I built: what was broken, what I changed, and what results can be checked.',
    pl: 'Firmy, w których pracowałem, i systemy sprzedaży oraz marketingu, które zbudowałem: co nie działało, co zmieniłem i co da się sprawdzić.',
    de: 'Unternehmen, für die ich gearbeitet habe, und Systeme, die ich gebaut habe: was nicht lief, was ich geändert habe und was sich prüfen lässt.',
    es: 'Empresas en las que trabajé y sistemas que construí: qué problema había, qué cambié en cada proyecto y qué se puede comprobar.',
    it: 'Aziende in cui ho lavorato e sistemi che ho costruito: che cosa non funzionava, che cosa ho cambiato e che cosa si può verificare.',
    dk: 'Virksomheder, jeg har arbejdet for, og systemer, jeg har bygget: hvad der ikke virkede, hvad jeg ændrede, og hvad der kan efterprøves.',
    no: 'Selskaper jeg har jobbet for, og systemer jeg har bygget: hva som ikke virket, hva jeg endret, og hva som kan etterprøves.',
    jp: '働いてきた企業と、つくってきたシステム。何が壊れていたか、何を変えたか、何を確認できるかをまとめています。',
    ar: 'الشركات التي عملت فيها والأنظمة التي بنيتها، وما غيّرته فيها وما يمكن التحقق منه.',
  },
  'contact.html': {
    en: 'Book a 30-minute call or describe the problem in a short form. I read every message myself.',
    pl: 'Umów 30 minut rozmowy albo opisz problem w krótkim formularzu. Każdą wiadomość czytam sam.',
    de: 'Buchen Sie ein 30-minütiges Gespräch oder beschreiben Sie das Problem im kurzen Formular. Ich lese jede Nachricht selbst.',
    es: 'Reserva una llamada de 30 minutos o describe el problema en un formulario breve. Leo cada mensaje personalmente.',
    it: 'Prenota una chiamata di 30 minuti o descrivi il problema in un breve modulo. Leggo personalmente ogni messaggio.',
    dk: 'Book en samtale på 30 minutter, eller beskriv problemet i en kort formular. Jeg læser selv alle beskeder.',
    no: 'Bestill en samtale på 30 minutter, eller beskriv problemet i et kort skjema. Jeg leser alle meldinger selv.',
    jp: '30分の通話を予約するか、短いフォームで課題をお知らせください。すべてのメッセージを自分で読みます。',
    ar: 'احجز مكالمة مدتها 30 دقيقة أو اشرح المشكلة في نموذج قصير. أقرأ كل رسالة بنفسي.',
  },
  'library.html': {
    en: 'Working files for GTM, growth and marketing: checklists, templates, prompts and small apps you can open and copy.',
    pl: 'Gotowe materiały do GTM, growth i marketingu: checklisty, szablony, prompty i małe aplikacje, które otworzysz i skopiujesz.',
    de: 'Arbeitsdateien für GTM, Growth und Marketing: Checklisten, Vorlagen, Prompts und kleine Apps zum Öffnen und Kopieren.',
    es: 'Archivos de trabajo para GTM, growth y marketing: listas, plantillas, prompts y pequeñas apps para abrir y copiar.',
    it: 'File di lavoro per GTM, growth e marketing: checklist, modelli, prompt e piccole app da aprire e copiare.',
    dk: 'Her ligger mine arbejdsfiler til GTM og growth: tjeklister, skabeloner, prompts og små apps, som du frit kan åbne og kopiere.',
    no: 'Arbeidsfiler for GTM, growth og markedsføring: sjekklister, maler, prompter, workflows, repoer og små apper du kan åpne og kopiere.',
    jp: 'GTM、グロース、マーケティングの実務ファイル。チェックリスト、テンプレート、プロンプト、小さなアプリを開いてそのまま使えます。',
    ar: 'ملفات عمل لـ GTM والنمو والتسويق: قوائم فحص وقوالب وموجّهات وتطبيقات صغيرة يمكنك فتحها ونسخها.',
  },
  'stack.html': {
    en: 'The tools I use for CRM, outbound, analytics, content and code, and what each one is for.',
    pl: 'Narzędzia, których używam na co dzień do CRM, outboundu, analityki, treści i kodu. Do czego służy każde z nich.',
    de: 'Die Tools, die ich für CRM, Outbound, Analytics, Content und Code nutze, und wofür jedes da ist.',
    es: 'Las herramientas que uso para CRM, outbound, analítica, contenido y código, y para qué sirve cada una.',
    it: 'Gli strumenti che uso per CRM, outbound, analytics, contenuti e codice, e a che cosa serve ciascuno.',
    dk: 'De værktøjer, jeg bruger til CRM, outbound, analyse, indhold og kode, og hvad hvert af dem er til.',
    no: 'Verktøyene jeg bruker til CRM, outbound, analyse, innhold og kode, og hva hvert av dem er til.',
    jp: 'CRM、アウトバウンド、分析、コンテンツ、コードに使っているツールと、それぞれの役割。',
    ar: 'الأدوات التي أستخدمها في CRM والتواصل المباشر والتحليلات والمحتوى والبرمجة، ووظيفة كل منها.',
  },
};

/**
 * Page titles of the main pages, without the site name (src/lib/mountRoot.ts adds it). In the preview they
 * were one word each; in search results the title has to say what the page is. Same rule as above: a page
 * missing here has a full title already.
 */
export const ROOT_TITLES: Record<string, Record<PreviewLocaleKey, string>> = {
  // The Home title starts with the name, so the sentence after it is shorter than the one in the hero.
  'index.html': {
    en: 'I build revenue systems. Then I run them.',
    pl: 'Buduję i prowadzę systemy sprzedaży',
    de: 'Ich baue und betreibe Vertriebssysteme',
    es: 'Monto y llevo sistemas de ventas',
    it: 'Creo e gestisco sistemi di vendita',
    dk: 'Jeg bygger og bruger salgssystemer',
    no: 'Jeg bygger og bruker salgssystemer',
    jp: '売れる仕組みをつくる。自分で回す。',
    ar: 'أبني أنظمة مبيعات وتسويق وأديرها',
  },
  'about.html': {
    en: 'About me: 20 years in growth and GTM',
    pl: 'O mnie: 20 lat w growth i GTM',
    de: 'Über mich: 20 Jahre Growth und GTM',
    es: 'Sobre mí: 20 años en growth y GTM',
    it: 'Chi sono: 20 anni di growth e GTM',
    dk: 'Om mig: 20 år med growth og GTM',
    no: 'Om meg: 20 år med growth og GTM',
    jp: 'プロフィール：グロースとGTMに20年',
    ar: 'نبذة عني: 20 عامًا في النمو وGTM',
  },
  'cases.html': {
    en: 'Cases: companies and systems I built',
    pl: 'Case studies: firmy i systemy, które zbudowałem',
    de: 'Fallstudien: Unternehmen und Systeme',
    es: 'Casos: empresas y sistemas que construí',
    it: 'Case study: aziende e sistemi che ho costruito',
    dk: 'Cases: virksomheder og systemer, jeg har arbejdet med',
    no: 'Caser: selskaper og systemer jeg har bygget',
    jp: '事例：働いた企業とつくったシステム',
    ar: 'دراسات الحالة: الشركات والأنظمة التي بنيتها',
  },
  'contact.html': {
    en: 'Contact: book a 30-minute call',
    pl: 'Kontakt: umów 30 minut rozmowy',
    de: 'Kontakt: 30 Minuten Gespräch buchen',
    es: 'Contacto: reserva una llamada de 30 minutos',
    it: 'Contatti: prenota una chiamata di 30 minuti',
    dk: 'Kontakt: book 30 minutters samtale',
    no: 'Kontakt: bestill en samtale på 30 minutter',
    jp: 'お問い合わせ：30分の通話を予約',
    ar: 'تواصل: احجز مكالمة لمدة 30 دقيقة',
  },
  'library.html': {
    en: 'Library: GTM templates, checklists, prompts',
    pl: 'Biblioteka: szablony, checklisty i prompty GTM',
    de: 'Library: GTM-Vorlagen, Checklisten, Prompts',
    es: 'Biblioteca: plantillas, listas y prompts de GTM',
    it: 'Risorse: modelli, checklist e prompt GTM',
    dk: 'Bibliotek: GTM-skabeloner, tjeklister, prompts',
    no: 'Bibliotek: GTM-maler, sjekklister og prompter',
    jp: 'ライブラリ：GTMテンプレートとプロンプト',
    ar: 'المكتبة: قوالب وقوائم وأوامر لـGTM',
  },
  'stack.html': {
    en: 'Stack: the tools I run GTM on',
    pl: 'Stack: narzędzia, na których prowadzę GTM',
    de: 'Stack: die Tools hinter meiner GTM-Arbeit',
    es: 'Stack: las herramientas con las que hago GTM',
    it: 'Stack: gli strumenti con cui faccio GTM',
    dk: 'Stack: værktøjerne bag mit GTM-arbejde',
    no: 'Stack: verktøyene bak GTM-arbeidet mitt',
    jp: '使用ツール：GTMを支えるツール',
    ar: 'الأدوات التي أدير بها GTM',
  },
  'gtm.html': {
    en: 'GTM for B2B SaaS: CRM, outbound and paid',
    pl: 'GTM dla B2B SaaS: CRM, outbound i paid',
    de: 'GTM für B2B SaaS: CRM, Outbound und Paid',
    es: 'GTM para SaaS B2B: CRM, outbound y paid',
    it: 'GTM per SaaS B2B: CRM, outbound e paid',
    dk: 'GTM til B2B SaaS: CRM, outbound og annoncer',
    no: 'GTM for B2B SaaS: CRM, outbound og annonser',
    jp: 'B2B SaaSのGTM：CRM、アウトバウンド、広告',
    ar: 'GTM لشركات B2B SaaS: من CRM إلى الإعلانات',
  },
  'growth.html': {
    en: 'Growth for B2B SaaS: activation to revenue',
    pl: 'Growth dla B2B SaaS: od aktywacji do przychodu',
    de: 'Growth für B2B SaaS: Aktivierung bis Umsatz',
    es: 'Growth para SaaS B2B: de la activación al ingreso',
    it: 'Growth per SaaS B2B: dall’attivazione ai ricavi',
    dk: 'Growth til B2B SaaS: fra aktivering til omsætning',
    no: 'Growth for B2B SaaS: fra aktivering til inntekt',
    jp: 'B2B SaaSのグロース：アクティベーションから売上まで',
    ar: 'النمو لشركات B2B SaaS: من التفعيل إلى الإيراد',
  },
  'marketing.html': {
    en: 'B2B SaaS marketing you can see in the CRM',
    pl: 'Marketing B2B SaaS, który widać w CRM',
    de: 'B2B-SaaS-Marketing, das im CRM sichtbar ist',
    es: 'Marketing B2B SaaS que se ve en el CRM',
    it: 'Marketing B2B SaaS che si vede nel CRM',
    dk: 'B2B SaaS-marketing, der kan ses i CRM',
    no: 'B2B SaaS-markedsføring som vises i CRM',
    jp: 'CRMで成果が見えるB2B SaaSマーケティング',
    ar: 'تسويق B2B SaaS تظهر نتائجه في CRM',
  },
  'newsletter.html': {
    en: 'AI Espresso: AI news for GTM teams',
    pl: 'AI Espresso: newsletter o AI dla zespołów GTM',
    de: 'AI Espresso: AI-News für GTM-Teams',
    es: 'AI Espresso: noticias de IA para equipos GTM',
    it: 'AI Espresso: notizie AI per i team GTM',
    dk: 'AI Espresso: AI-nyheder til GTM-teams',
    no: 'AI Espresso: AI-nyheter for GTM-team',
    jp: 'AI Espresso：GTMチームのためのAIニュース',
    ar: 'AI Espresso: أخبار الذكاء الاصطناعي لفرق GTM',
  },
};

/** The day the text or design of the Solutions pages last changed (#1079). Move it when they change: the sitemap reads it. */
export const SOLUTIONS_CHANGED = '2026-12-23';

/** The day the words of /stack/ last changed, the same in every language. Move it when the list of tools changes. */
export const STACK_CHANGED = '2026-12-19';

/**
 * When each short note under insights/ was first published: the commit that added all seven (#776, 20.11.2026).
 * The notes carry no date in their markup, and an article without one reads as undated to search engines. A new
 * note without a date here fails the build (src/lib/mountRoot.ts).
 */
export const NOTE_PUBLISHED: Readonly<Record<string, string>> = {
  'insights/ai-review-before-crm-write.html': '2026-11-20',
  'insights/dashboard-with-late-data.html': '2026-11-20',
  'insights/evaluate-ai-search-visibility.html': '2026-11-20',
  'insights/find-ecommerce-friction.html': '2026-11-20',
  'insights/keep-ownership-through-handoffs.html': '2026-11-20',
  'insights/measure-mature-cohorts.html': '2026-11-20',
  'insights/overlap-safe-email-audiences.html': '2026-11-20',
};

/** The day the content of the short notes last changed: questions and answers were added to all seven. Move it when their text changes. */
export const NOTES_CHANGED = '2026-12-28';
