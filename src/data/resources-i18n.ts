// /resources/ in the seven languages of [locale]. English and Arabic live in resources.ts.
// Where the download pages and files are in English, `note` says so on the page (see leadMagnetsByLang.ts).
import type { LocaleKey } from './locale-codes';

/** Name, what it is, what the click does. */
type Card = [title: string, description: string, label: string];

export interface ResourcesPageCopy {
  name: string;
  home: string;
  title: string;
  description: string;
  h1: string;
  lede: string;
  note: string;
  ctaHeading: string;
  ctaText: string;
  cta: string;
  ctaSecondary: string;
  /** By slug of the download, see leadMagnets.ts. */
  magnets: Record<string, Card>;
  /** In the order of the English list after the downloads. */
  rest: Card[];
}

export const RESOURCES_COPY: Record<LocaleKey, ResourcesPageCopy> = {
  de: {
    name: 'Material',
    home: 'Startseite',
    title: 'Kostenlose Checklisten und Vorlagen für CRM, GTM und AI',
    description: 'Kostenlose Checklisten, Tabellen und Ordner für Claude Code aus den Systemen, die ich baue: Formulare und CRM, AI-Suche, Website-Umzug und Tool-Kosten.',
    h1: 'Checklisten und Vorlagen, die Sie heute einsetzen können',
    lede: 'Kostenlose Dateien aus den Systemen, die ich baue: Checklisten, Tabellen und Ordner für Claude Code. Bei einigen geben Sie zuerst Ihre E-Mail-Adresse an.',
    note: 'Die ersten fünf Seiten und alle Dateien sind auf Englisch. Letzte Änderung:',
    ctaHeading: 'Soll eine davon in Ihrem System laufen?',
    ctaText: 'Der Download ist der Anfang. Ich passe ihn an Ihr CRM, Ihre Daten und Ihr Team an.',
    cta: 'Gespräch buchen',
    ctaSecondary: 'Ansehen, was ich baue',
    magnets: {
      'form-to-crm-handoff-audit': ['Audit: vom Formular ins CRM', '15 Prüfpunkte und eine Tabelle für Testformulare. Sie zeigen, ob eine Anfrage mit Quelle, zuständiger Person und Antwortfrist im CRM ankommt.', 'Checkliste holen'],
      'review-gate-for-ai-crm-writes': ['Freigabe für AI, die ins CRM schreibt', 'Zehn Regeln, ein JSON-Schema und ein Prüf-Prompt. Die AI ändert nichts im CRM, bis ein Mensch genau diese Version freigegeben hat.', 'Dateien ansehen'],
      'ai-search-visibility-test-set': ['Test: Sichtbarkeit in der AI-Suche', 'Eine Tabelle mit 30 Fragen, die Käufer stellen, und eine Methode, um Nennungen Ihrer Website in AI-Antworten und die Besuche daraus zu zählen.', 'Test holen'],
      'wordpress-migration-checklist': ['Checkliste für den Umzug von WordPress', '20 Prüfpunkte und eine Vorlage für Weiterleitungen. So zieht Ihre Firmenwebsite von WordPress um, ohne Suchtraffic, Inhalte oder Einwilligungen zu verlieren.', 'Checkliste holen'],
      'saas-tool-cost-ledger': ['Kostenliste für SaaS-Tools', 'Eine Tabelle, die jedes bezahlte Tool auf eine Zeile pro Monat bringt und einmal im Monat mit der Buchhaltung abgleicht.', 'Vorlage holen'],
    },
    rest: [
      ['Claude Code GTM Agent Starter Pack', 'Ein kostenloser Ordner für Claude Code. Sie beschreiben Ihre besten Kunden, er findet ähnliche Firmen, prüft jede auf ihrer eigenen Website und entwirft die erste E-Mail. Fünf Befehle, ein erfundenes Beispiel und ein Test zum Selbststarten.', 'Kostenlosen Ordner holen'],
      ['Page Optimizer: ein Plugin für Claude Code', 'Sechs Skills, die eine Landingpage prüfen und neu schreiben, was nicht funktioniert: Text, Farbkontrast, kleine Bildschirme und wie die AI-Suche sie liest. Kostenlos, ohne Login.', 'Plugin herunterladen'],
      ['CLAUDE.md-Vorlage für GTM-Agenten', 'Eine CLAUDE.md zum Ausfüllen: wer der Agent ist, welche Firmen passen, wie er schreibt, fünf benannte Befehle und wann er aufhören muss. Tragen Sie Ihre Daten in die Klammern ein und öffnen Sie Claude Code in diesem Ordner.', 'Vorlage herunterladen'],
      ['So bauen Sie einen GTM-Agenten mit Claude Code', 'Das Outbound-System hinter dem Ordner, Schicht für Schicht: CLAUDE.md, Datentools, Gedächtnisdateien und fünf Skills. Mit den Kosten eines Durchlaufs. Artikel auf Englisch.', 'Anleitung lesen'],
      ['AI-Tools, die ich nutze, und die ich gestrichen habe', 'Tools aus Kundenprojekten und eigenen Produkten in vier Schichten: Denken, Ausführen, Recherche und CRM. Die Liste der gestrichenen ist oft die nützlichere. Artikel auf Englisch.', 'Liste lesen'],
      ['Apps, die ich gebaut und veröffentlicht habe', 'Spendra, Relora, ein Buchungssystem für Camper, NotchCue für macOS und ein paar kleine Helfer. Öffnen Sie eine, um ihre Bildschirme und den Aufbau zu sehen.', 'Arbeiten ansehen'],
      ['AI Espresso: der Newsletter', 'Drei AI-Meldungen, die die Arbeit von Vertrieb und Marketing verändern, an jedem Werktag morgens im Postfach. In unter drei Minuten gelesen.', 'Abonnieren'],
    ],
  },
  dk: {
    name: 'Materialer',
    home: 'Forside',
    title: 'Gratis tjeklister og skabeloner til CRM, GTM og AI',
    description: 'Gratis tjeklister, regneark og mapper til Claude Code fra de systemer, jeg bygger: formularer og CRM, AI-søgning, flytning af websites og værktøjsudgifter.',
    h1: 'Tjeklister og skabeloner, du kan bruge i dag',
    lede: 'Gratis filer fra de systemer, jeg bygger: tjeklister, regneark og mapper til Claude Code. Ved nogle af dem beder jeg først om din e-mail.',
    note: 'De første fem sider og alle filer er på engelsk. Sidst ændret:',
    ctaHeading: 'Skal en af dem kobles på dit system?',
    ctaText: 'Filen er begyndelsen. Jeg tilpasser den til dit CRM, dine data og dit team.',
    cta: 'Book et opkald',
    ctaSecondary: 'Se, hvad jeg bygger',
    magnets: {
      'form-to-crm-handoff-audit': ['Tjek vejen fra formular til CRM', '15 punkter og et regneark til testformularer. De viser, om en henvendelse når CRM med kilde, en ansvarlig og en svarfrist.', 'Hent tjeklisten'],
      'review-gate-for-ai-crm-writes': ['Godkendelse af AI, der skriver i CRM', 'Ti regler, et JSON-skema og en kontrolprompt. AI ændrer intet i dit CRM, før et menneske har godkendt præcis den version.', 'Se filerne'],
      'ai-search-visibility-test-set': ['Test af synlighed i AI-søgning', 'Et regneark med 30 spørgsmål, som købere stiller, og en metode til at tælle, hvor ofte AI-svar nævner dit website, og hvor mange besøg det giver.', 'Hent testen'],
      'wordpress-migration-checklist': ['Tjekliste til at forlade WordPress', '20 punkter og en skabelon til omdirigeringer, så firmaets website kan flyttes uden at miste søgetrafik, indhold eller samtykker.', 'Hent tjeklisten'],
      'saas-tool-cost-ledger': ['Oversigt over udgifter til SaaS', 'Et regneark, der gør hvert betalt værktøj til én linje om måneden og holder den op mod bogholderiet en gang om måneden.', 'Hent skabelonen'],
    },
    rest: [
      ['Claude Code GTM Agent Starter Pack', 'En gratis mappe til Claude Code. Du beskriver dine bedste kunder, og den finder lignende virksomheder, tjekker hver af dem på deres eget website og skriver et udkast til den første mail. Fem kommandoer, et opdigtet eksempel og en test, du selv kan køre.', 'Hent den gratis mappe'],
      ['Page Optimizer: et plugin til Claude Code', 'Seks skills, der gennemgår en landingsside og omskriver det, der ikke virker: tekst, farvekontrast, små skærme og hvordan AI-søgning læser den. Gratis og uden login.', 'Hent pluginet'],
      ['CLAUDE.md-skabelon til GTM-agenter', 'En CLAUDE.md, du selv udfylder: hvem agenten er, hvilke virksomheder der passer, hvordan den skriver, fem navngivne kommandoer og hvornår den skal stoppe. Skriv dine data i parenteserne, og åbn Claude Code i mappen.', 'Hent skabelonen'],
      ['Sådan bygger du en GTM-agent med Claude Code', 'Outbound-systemet bag mappen, lag for lag: CLAUDE.md, dataværktøjer, hukommelsesfiler og fem skills. Med prisen på én kørsel. Artiklen er på engelsk.', 'Læs guiden'],
      ['AI-værktøjer, jeg bruger, og dem, jeg droppede', 'Værktøjer fra kundearbejde og egne produkter i fire lag: ræsonnement, udførelse, research og CRM. Listen over dem, jeg droppede, er ofte den mest nyttige. Artiklen er på engelsk.', 'Læs listen'],
      ['Apps, jeg har bygget og udgivet', 'Spendra, Relora, et bookingsystem til autocampere, NotchCue til macOS og nogle små værktøjer. Åbn en for at se skærmbillederne, og hvordan den er bygget.', 'Se arbejdet'],
      ['AI Espresso: nyhedsbrevet', 'Tre AI-nyheder, der ændrer arbejdet i salg og marketing, i din indbakke hver hverdagsmorgen. Det tager under tre minutter at læse.', 'Tilmeld dig'],
    ],
  },
  no: {
    name: 'Ressurser',
    home: 'Forside',
    title: 'Gratis sjekklister og maler for CRM, GTM og AI',
    description: 'Gratis sjekklister, regneark og mapper for Claude Code fra systemene jeg bygger: skjemaer og CRM, AI-søk, flytting av nettsteder og verktøykostnader.',
    h1: 'Sjekklister og maler du kan bruke i dag',
    lede: 'Gratis filer fra systemene jeg bygger: sjekklister, regneark og mapper for Claude Code. For noen av dem ber jeg først om e-posten din.',
    note: 'De fem første sidene og alle filene er på engelsk. Sist endret:',
    ctaHeading: 'Skal en av dem kobles til systemet ditt?',
    ctaText: 'Filen er starten. Jeg tilpasser den til CRM-et, dataene og teamet ditt.',
    cta: 'Book en samtale',
    ctaSecondary: 'Se hva jeg bygger',
    magnets: {
      'form-to-crm-handoff-audit': ['Sjekk veien fra skjema til CRM', '15 punkter og et regneark for testskjemaer. De viser om en henvendelse når CRM med kilde, en ansvarlig og en svarfrist.', 'Hent sjekklisten'],
      'review-gate-for-ai-crm-writes': ['Godkjenning av AI som skriver i CRM', 'Ti regler, et JSON-skjema og en kontrollprompt. AI endrer ingenting i CRM-et før et menneske har godkjent akkurat den versjonen.', 'Se filene'],
      'ai-search-visibility-test-set': ['Test av synlighet i AI-søk', 'Et regneark med 30 spørsmål kjøpere stiller, og en metode for å telle hvor ofte AI-svar nevner nettstedet ditt og hvor mange besøk det gir.', 'Hent testen'],
      'wordpress-migration-checklist': ['Sjekkliste for å forlate WordPress', '20 punkter og en mal for omdirigeringer, så firmaets nettsted kan flyttes uten å miste søketrafikk, innhold eller samtykker.', 'Hent sjekklisten'],
      'saas-tool-cost-ledger': ['Oversikt over SaaS-kostnader', 'Et regneark som gjør hvert betalte verktøy til én linje i måneden og sammenligner den med regnskapet en gang i måneden.', 'Hent malen'],
    },
    rest: [
      ['Claude Code GTM Agent Starter Pack', 'En gratis mappe for Claude Code. Du beskriver de beste kundene dine, og den finner lignende selskaper, sjekker hvert av dem på deres eget nettsted og skriver utkast til den første e-posten. Fem kommandoer, et oppdiktet eksempel og en test du kan kjøre selv.', 'Hent den gratis mappen'],
      ['Page Optimizer: en plugin for Claude Code', 'Seks skills som går gjennom en landingsside og skriver om det som ikke virker: tekst, fargekontrast, små skjermer og hvordan AI-søk leser den. Gratis, uten innlogging.', 'Last ned pluginen'],
      ['CLAUDE.md-mal for GTM-agenter', 'En CLAUDE.md du fyller ut: hvem agenten er, hvilke selskaper som passer, hvordan den skriver, fem navngitte kommandoer og når den må stoppe. Skriv inn dine data i klammene og åpne Claude Code i mappen.', 'Last ned malen'],
      ['Slik bygger du en GTM-agent med Claude Code', 'Outbound-systemet bak mappen, lag for lag: CLAUDE.md, dataverktøy, minnefiler og fem skills. Med hva én kjøring koster. Artikkelen er på engelsk.', 'Les guiden'],
      ['AI-verktøyene jeg bruker, og de jeg droppet', 'Verktøy fra kundearbeid og egne produkter i fire lag: resonnering, utførelse, research og CRM. Listen over dem jeg droppet er ofte den nyttigste. Artikkelen er på engelsk.', 'Les listen'],
      ['Apper jeg har bygget og lansert', 'Spendra, Relora, et bookingsystem for bobiler, NotchCue for macOS og noen små verktøy. Åpne en for å se skjermbildene og hvordan den er bygget.', 'Se arbeidet'],
      ['AI Espresso: nyhetsbrevet', 'Tre AI-nyheter som endrer arbeidet i salg og marked, i innboksen din hver ukedagsmorgen. Det tar under tre minutter å lese.', 'Meld deg på'],
    ],
  },
  jp: {
    name: '資料',
    home: 'ホーム',
    title: 'CRM・GTM・AIの無料チェックリストとテンプレート',
    description: '実際に構築しているシステムから作った無料のチェックリスト、表計算シート、Claude Code用フォルダーです。フォームとCRMの連携、AI検索、サイト移行、ツール費用の管理に使えます。',
    h1: '今日から使えるチェックリストとテンプレート',
    lede: '私が構築しているシステムから作った無料のファイルです。チェックリスト、表計算シート、Claude Code用のフォルダーがあります。一部はメールアドレスの入力が必要です。',
    note: '最初の5ページとすべてのファイルは英語です。最終更新:',
    ctaHeading: '自社のシステムに組み込みますか？',
    ctaText: 'ダウンロードは出発点です。お使いのCRM、データ、チームに合わせて調整します。',
    cta: '通話を予約',
    ctaSecondary: '制作しているものを見る',
    magnets: {
      'form-to-crm-handoff-audit': ['フォームからCRMまでの点検', '15項目のチェックリストと、テスト送信用のシートです。問い合わせが流入元、担当者、返信期限とともにCRMに届いているかを確認できます。', 'チェックリストを入手'],
      'review-gate-for-ai-crm-writes': ['CRMに書き込むAIの承認ルール', '10のルール、JSONスキーマ、評価用プロンプトのセットです。人が特定の版を承認するまで、AIはCRMを変更できません。', 'ファイルを見る'],
      'ai-search-visibility-test-set': ['AI検索での見え方テスト', '購入者がよく尋ねる30の質問をまとめたシートです。AIの回答に自社サイトが引用された回数と、そこからの訪問数を数えられます。', 'テストを入手'],
      'wordpress-migration-checklist': ['WordPress移行チェックリスト', '20項目のチェックリストと転送設定のテンプレートです。検索流入、コンテンツ、同意情報を失わずに会社サイトをWordPressから移せます。', 'チェックリストを入手'],
      'saas-tool-cost-ledger': ['SaaSツール費用の台帳', '有料ツールを月1行にまとめ、月に一度、会計の記録と照合するためのシートです。', 'テンプレートを入手'],
    },
    rest: [
      ['Claude Code GTM Agent Starter Pack', 'Claude Code用の無料フォルダーです。優良顧客の特徴を書くと、似た企業を探し、各社のサイトで確認し、最初のメールを下書きします。5つのコマンド、架空の例、自分で実行できる確認テスト付きです。', '無料フォルダーを入手'],
      ['Page Optimizer: Claude Code用プラグイン', 'ランディングページを点検し、文章、色のコントラスト、小さい画面での表示、AI検索での読まれ方を直す6つのスキルです。無料、ログイン不要です。', 'プラグインをダウンロード'],
      ['GTMエージェント用CLAUDE.mdテンプレート', 'エージェントの役割、対象企業、文章の書き方、5つのコマンド、停止する条件を書き込むCLAUDE.mdです。括弧内を自社の情報に置き換え、そのフォルダーでClaude Codeを開いてください。', 'テンプレートをダウンロード'],
      ['Claude CodeでGTMエージェントを作る方法', '無料フォルダーの元になったアウトバウンドの仕組みを、CLAUDE.md、データツール、記憶ファイル、5つのスキルの順に解説します。1回の実行費用も載せています。記事は英語です。', 'ガイドを読む'],
      ['使っているAIツールと、やめたAIツール', '顧客の仕事と自社製品で使うツールを、推論、実行、調査、CRMの4層で紹介します。やめたツールの一覧のほうが役に立つこともあります。記事は英語です。', '一覧を読む'],
      ['開発して公開したアプリ', 'Spendra、Relora、キャンピングカーの予約システム、macOS用のNotchCue、小さなツールをいくつか紹介しています。各ページで画面と作り方を見られます。', '制作物を見る'],
      ['AI Espresso: ニュースレター', '営業とマーケティングの仕事を変えるAIニュースを3本、平日の朝にメールで届けます。3分以内で読めます。', '登録する'],
    ],
  },
  it: {
    name: 'Risorse',
    home: 'Home',
    title: 'Checklist e modelli gratuiti per CRM, GTM e AI',
    description: 'Checklist, fogli di calcolo e cartelle per Claude Code, gratis, dai sistemi che costruisco: moduli e CRM, ricerca AI, migrazione del sito e costi.',
    h1: 'Checklist e modelli da usare oggi',
    lede: 'File gratuiti dai sistemi che costruisco: checklist, fogli di calcolo e cartelle per Claude Code. Per alcuni ti chiedo prima la mail.',
    note: 'Le prime cinque pagine e tutti i file sono in inglese. Ultima modifica:',
    ctaHeading: 'Ne vuoi uno collegato al tuo sistema?',
    ctaText: 'Il download è l’inizio. Lo adatto al tuo CRM, ai tuoi dati e al tuo team.',
    cta: 'Prenota una chiamata',
    ctaSecondary: 'Guarda cosa costruisco',
    magnets: {
      'form-to-crm-handoff-audit': ['Audit: dal modulo al CRM', '15 controlli e un foglio per inviare moduli di prova. Vedi se ogni richiesta arriva nel CRM con la fonte, un responsabile e un tempo di risposta.', 'Prendi la checklist'],
      'review-gate-for-ai-crm-writes': ['Controllo per l’AI che scrive nel CRM', 'Dieci regole, uno schema JSON e un prompt di verifica. L’AI non cambia nulla nel CRM finché una persona non approva quella versione precisa.', 'Guarda i file'],
      'ai-search-visibility-test-set': ['Test di visibilità nella ricerca AI', 'Un foglio con 30 domande che fanno i clienti e un metodo per contare quante risposte AI citano il tuo sito e quante visite arrivano da lì.', 'Prendi il test'],
      'wordpress-migration-checklist': ['Checklist per lasciare WordPress', '20 controlli e un modello per i redirect, per spostare il sito aziendale senza perdere traffico di ricerca, contenuti o consensi.', 'Prendi la checklist'],
      'saas-tool-cost-ledger': ['Registro dei costi SaaS', 'Un foglio che riduce ogni strumento a pagamento a una riga al mese e la confronta con la contabilità una volta al mese.', 'Prendi il modello'],
    },
    rest: [
      ['Claude Code GTM Agent Starter Pack', 'Una cartella gratuita per Claude Code. Descrivi i tuoi clienti migliori: trova aziende simili, controlla ognuna sul suo sito e scrive la bozza della prima mail. Cinque comandi, un esempio inventato e un test che lanci da te.', 'Prendi la cartella gratuita'],
      ['Page Optimizer: un plugin per Claude Code', 'Sei skill che controllano una landing page e riscrivono ciò che non funziona: testo, contrasto, schermi piccoli e come la legge la ricerca AI. Gratis, senza login.', 'Scarica il plugin'],
      ['Modello CLAUDE.md per agenti GTM', 'Un CLAUDE.md da compilare: chi è l’agente, quali aziende vanno bene, come scrive, cinque comandi con un nome e quando deve fermarsi. Metti i tuoi dati tra le parentesi e apri Claude Code in quella cartella.', 'Scarica il modello'],
      ['Come costruire un agente GTM con Claude Code', 'Il sistema outbound dietro la cartella, strato per strato: CLAUDE.md, strumenti per i dati, file di memoria e cinque skill. Con il costo di ogni esecuzione. Articolo in inglese.', 'Leggi la guida'],
      ['Gli strumenti AI che uso e quelli che ho lasciato', 'Quelli che uso con i clienti e nei miei prodotti, in quattro strati: ragionamento, esecuzione, ricerca e CRM. L’elenco di quelli scartati è spesso il più utile. Articolo in inglese.', 'Leggi l’elenco'],
      ['App che ho costruito e pubblicato', 'Spendra, Relora, un sistema di prenotazione camper, NotchCue per macOS e qualche piccola utility. Aprine una per vedere le schermate e come è fatta.', 'Guarda i lavori'],
      ['AI Espresso: la newsletter', 'Tre notizie AI che cambiano il lavoro di vendite e marketing, nella tua casella ogni mattina feriale. Si legge in meno di tre minuti.', 'Iscriviti'],
    ],
  },
  es: {
    name: 'Recursos',
    home: 'Inicio',
    title: 'Checklists y plantillas gratis para CRM, GTM e IA',
    description: 'Checklists, hojas de cálculo y carpetas para Claude Code, gratis, de los sistemas que construyo: formularios y CRM, búsqueda con IA, migración web y costes.',
    h1: 'Checklists y plantillas para usar hoy',
    lede: 'Archivos gratis de los sistemas que construyo: checklists, hojas de cálculo y carpetas para Claude Code. En algunos te pido antes el correo.',
    note: 'Las cinco primeras páginas y todos los archivos están en inglés. Último cambio:',
    ctaHeading: '¿Quieres uno conectado a tu sistema?',
    ctaText: 'La descarga es el principio. La adapto a tu CRM, tus datos y tu equipo.',
    cta: 'Reserva una llamada',
    ctaSecondary: 'Mira lo que construyo',
    magnets: {
      'form-to-crm-handoff-audit': ['Auditoría: del formulario al CRM', '15 puntos y una hoja para enviar formularios de prueba. Ves si cada solicitud llega al CRM con su origen, un responsable y un plazo de respuesta.', 'Consigue la checklist'],
      'review-gate-for-ai-crm-writes': ['Control para la IA que escribe en el CRM', 'Diez reglas, un esquema JSON y un prompt de revisión. La IA no cambia nada en el CRM hasta que una persona aprueba esa versión exacta.', 'Ver los archivos'],
      'ai-search-visibility-test-set': ['Test de visibilidad en búsquedas con IA', 'Una hoja con 30 preguntas que hacen los compradores y un método para contar cuántas respuestas de IA citan tu web y cuántas visitas te traen.', 'Consigue el test'],
      'wordpress-migration-checklist': ['Checklist para dejar WordPress', '20 puntos y una plantilla de redirecciones para mover la web de tu empresa sin perder tráfico de búsqueda, contenido ni consentimientos.', 'Consigue la checklist'],
      'saas-tool-cost-ledger': ['Registro de costes de herramientas SaaS', 'Una hoja que convierte cada herramienta de pago en una línea al mes y la compara con la contabilidad una vez al mes.', 'Consigue la plantilla'],
    },
    rest: [
      ['Claude Code GTM Agent Starter Pack', 'Una carpeta gratis para Claude Code. Describes a tus mejores clientes y encuentra empresas parecidas, comprueba cada una en su propia web y redacta el primer correo. Cinco comandos, un ejemplo inventado y una prueba que lanzas tú.', 'Consigue la carpeta gratis'],
      ['Page Optimizer: un plugin para Claude Code', 'Seis skills que revisan una landing y reescriben lo que falla: el texto, el contraste, las pantallas pequeñas y cómo la lee la búsqueda con IA. Gratis y sin registro.', 'Descarga el plugin'],
      ['Plantilla CLAUDE.md para agentes GTM', 'Un CLAUDE.md para rellenar: quién es el agente, qué empresas encajan, cómo escribe, cinco comandos con nombre y cuándo debe parar. Pon tus datos en los corchetes y abre Claude Code en esa carpeta.', 'Descarga la plantilla'],
      ['Cómo construir un agente GTM con Claude Code', 'El sistema de outbound que hay detrás de la carpeta, capa por capa: CLAUDE.md, herramientas de datos, archivos de memoria y cinco skills. Con lo que cuesta cada ejecución. Artículo en inglés.', 'Lee la guía'],
      ['Las herramientas de IA que uso y las que dejé', 'Las que uso con clientes y en mis productos, en cuatro capas: razonamiento, ejecución, investigación y CRM. La lista de las que dejé suele ser la más útil. Artículo en inglés.', 'Lee la lista'],
      ['Apps que he construido y publicado', 'Spendra, Relora, un motor de reservas de campers, NotchCue para macOS y varias utilidades. Abre una para ver sus pantallas y cómo se hizo.', 'Ver los trabajos'],
      ['AI Espresso: la newsletter', 'Tres noticias de IA que cambian el trabajo de ventas y marketing, en tu correo cada mañana laborable. Se lee en menos de tres minutos.', 'Suscríbete'],
    ],
  },
  pl: {
    name: 'Materiały',
    home: 'Strona główna',
    title: 'Darmowe checklisty i szablony do CRM, GTM i AI',
    description: 'Darmowe checklisty, arkusze i foldery do Claude Code z systemów, które buduję: formularze i CRM, wyszukiwarki AI, przenoszenie stron i koszty narzędzi.',
    h1: 'Checklisty i szablony, których użyjesz dzisiaj',
    lede: 'Darmowe pliki z systemów, które buduję: checklisty, arkusze i foldery do Claude Code. Przy części najpierw podajesz adres e-mail.',
    note: 'Page Optimizer i szablon CLAUDE.md są po angielsku. Ostatnia zmiana:',
    ctaHeading: 'Podłączyć któryś do twojego systemu?',
    ctaText: 'Sam plik to początek. Dopasuję go do twojego CRM, danych i zespołu.',
    cta: 'Umów rozmowę',
    ctaSecondary: 'Zobacz, co buduję',
    magnets: {
      'form-to-crm-handoff-audit': ['Audyt drogi z formularza do CRM', 'Lista 15 punktów i arkusz do testowych formularzy. Pokazują, czy zgłoszenie trafia do CRM ze źródłem, osobą odpowiedzialną i terminem odpowiedzi.', 'Pobierz checklistę'],
      'review-gate-for-ai-crm-writes': ['Bramka kontroli dla AI, które pisze w CRM', 'Dziesięć zasad, schemat JSON i prompt oceniający. AI nie zmieni niczego w CRM, dopóki człowiek nie zatwierdzi konkretnej wersji.', 'Zobacz pliki'],
      'ai-search-visibility-test-set': ['Test widoczności w wyszukiwarkach AI', 'Arkusz z 30 pytaniami, które zadają kupujący, i sposób liczenia, jak często odpowiedzi AI podają twoją stronę i ile wejść z tego masz.', 'Pobierz test'],
      'wordpress-migration-checklist': ['Checklista wyjścia z WordPressa', '20 punktów i szablon mapy przekierowań. Przeniesiesz stronę firmy z WordPressa bez utraty ruchu z wyszukiwarki, treści i zgód.', 'Pobierz checklistę'],
      'saas-tool-cost-ledger': ['Rejestr kosztów narzędzi SaaS', 'Arkusz, w którym każde płatne narzędzie to jedna linijka na miesiąc, porównywana raz w miesiącu z księgowością.', 'Pobierz szablon'],
    },
    rest: [
      ['Claude Code GTM Agent Starter Pack', 'Darmowy folder do Claude Code. Opisujesz najlepszych klientów, a on znajduje podobne firmy, sprawdza każdą na jej stronie i pisze szkic pierwszego maila. Pięć poleceń, zmyślony przykład i test, który uruchomisz samodzielnie.', 'Pobierz darmowy folder'],
      ['Page Optimizer: wtyczka do Claude Code', 'Sześć umiejętności, które sprawdzają stronę docelową i przepisują to, co nie działa: tekst, kontrast kolorów, małe ekrany i to, jak czyta ją wyszukiwarka AI. Za darmo, bez logowania.', 'Pobierz wtyczkę'],
      ['Szablon CLAUDE.md dla agentów GTM', 'CLAUDE.md do wypełnienia: kim jest agent, które firmy pasują, jak pisze, pięć nazwanych poleceń i kiedy musi się zatrzymać. Wpisz swoje dane w nawiasy i otwórz Claude Code w tym folderze.', 'Pobierz szablon'],
      ['Jak zbudować agenta GTM w Claude Code', 'System, na którym powstał darmowy folder, warstwa po warstwie: CLAUDE.md, narzędzia do danych, pliki pamięci i pięć umiejętności. Z kosztem jednego uruchomienia.', 'Czytaj poradnik'],
      ['Narzędzia AI, których używam, i te, z których zrezygnowałem', 'Narzędzia z pracy dla klientów i z moich produktów w czterech warstwach: rozumowanie, wykonanie, research i CRM. Lista tych, które wyleciały, bywa ciekawsza.', 'Zobacz listę'],
      ['Aplikacje, które zbudowałem i wydałem', 'Spendra, Relora, system rezerwacji kamperów, NotchCue na macOS i kilka małych narzędzi. Otwórz dowolną, żeby zobaczyć ekrany i jak powstała.', 'Zobacz prace'],
      ['AI Espresso: newsletter', 'Trzy wiadomości o AI, które zmieniają pracę zespołów sprzedaży i marketingu, w każdy roboczy poranek. Czytasz krócej niż trzy minuty.', 'Zapisz się'],
    ],
  },
};
