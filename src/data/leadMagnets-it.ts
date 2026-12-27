// The five downloads in Italian. Slugs, pictures, dates and the gate come from leadMagnets.ts; only the words
// and the links are here. The files are in public/downloads/it/. Rules: see leadMagnets.ts.
import { magnetsInLanguage } from './leadMagnets';

export const LEAD_MAGNETS_IT = magnetsInLanguage('it', '2026-12-27', {
  'form-to-crm-handoff-audit': {
    title: 'Audit: dal modulo al CRM',
    inShort: 'Una checklist di 15 punti e un foglio per gli invii di prova. Ti mostrano se una richiesta dal sito arriva nel CRM con la fonte, un responsabile e un tempo di risposta che scorre. Un modulo si controlla in un pomeriggio.',
    gets: [
      'Una checklist di 15 punti in sei gruppi: campi, fonte e UTM, responsabile, tempo di risposta, scheda e test. Ogni punto dice quando è superato e che aspetto ha un errore.',
      'Quattro punti segnati come punti di stop, perché un errore lì può far perdere dei lead. Così sai cosa sistemare per primo.',
      'Un foglio con una riga per test, anche con i campi che quasi nessuno controlla: UTM della prima visita, consenso, tempo misurato fino all’avviso al responsabile, numero di eventi.',
      'Casi di prova per i punti deboli: un visitatore che torna senza UTM, un lead che non rientra in nessuna regola, un messaggio molto lungo.',
      'Righe di esempio con dati fittizi, così vedi un foglio compilato prima di iniziare.',
    ],
    files: [
      ['Checklist', '15 punti, regola di stop, esito, colonne del foglio (Markdown)'],
      ['Foglio degli invii di prova', 'Una riga per test, con esempi fittizi (CSV)'],
    ],
    offer: {
      heading: 'Audit in una settimana',
      body: 'Preferisci che lo faccia io? In cinque giorni lavorativi provo ogni modulo del tuo sito fino al CRM, ordino gli errori per gravità e metto per iscritto la regola di assegnazione. Perimetro fisso, sola lettura.',
    },
    cta: { heading: 'Vuoi che lo controlli nel tuo sistema in una settimana?', button: 'Prenota una chiamata' },
    meta: {
      title: 'Dal modulo al CRM: audit in 15 punti',
      description: 'Checklist di 15 punti e foglio di test per vedere se un modulo del sito arriva nel CRM con la fonte, un responsabile e un tempo di risposta.',
    },
    kind: 'Checklist',
    sample: {
      heading: 'Tre dei quattro punti di stop',
      items: [
        { t: '7. Una regola di assegnazione scritta decide il responsabile.', d: 'Superato se sai dire in una frase la regola di ogni modulo e il CRM la rispetta. Errore: il lead va a chi lo vede per primo.' },
        { t: '8. Un responsabile di riserva prende ciò che non rientra.', d: 'Superato se un invio che non rientra in nessuna regola va a una persona o in una coda che qualcuno guarda ogni giorno. Errore: una vista “non assegnati” che nessuno apre.' },
        { t: '12. Un secondo invio si aggancia alla persona o azienda già presente.', d: 'Superato se due invii dalla stessa email danno un solo contatto. Errore: due contatti, oppure un secondo invio che ha sovrascritto il primo in silenzio.' },
      ],
    },
    related: [
      { kind: 'Case', title: 'Dal modulo al CRM', href: '/it/work/form-to-crm-handoff/' },
      { kind: 'Problem', title: 'I lead spariscono dopo la prima call', href: '/it/solutions/leads-go-cold/' },
      { kind: 'Article', title: 'Il tuo CRM è una rubrica costosa', href: '/it/insights/b2b-crm-revenue-operations-system-guide/' },
    ],
  },
  'review-gate-for-ai-crm-writes': {
    title: 'Controllo per l’AI che scrive nel tuo CRM',
    inShort: 'Dieci regole, uno schema per le proposte di scrittura e un prompt di verifica. L’AI non cambia nulla nel tuo CRM finché una persona non approva una versione precisa. Pensato per agenti che preparano modifiche a lead e meeting.',
    gets: [
      'Una pagina con dieci regole: un solo punto di scrittura, una prova per ogni campo, un’approvazione legata a una versione e una scrittura che si può ripetere senza rischi.',
      'Un JSON Schema per la proposta. Rifiuta un campo con un valore e senza prova, e una presunta frase del cliente che in realtà ha detto il venditore.',
      'Una proposta di esempio valida su una richiesta fittizia, con le lacune e le domande per colmarle.',
      'Un prompt di verifica che confronta una proposta con la sua fonte e segnala ogni istruzione nascosta nel testo.',
      'Una tabella dei controlli che il tuo servizio di scrittura dovrebbe fare nel codice e un piano di test a livelli: dagli script a un pilota seguito da una persona.',
    ],
    files: [
      ['Regole e piano di test', 'Dieci regole, controlli di scrittura, test a livelli (Markdown)'],
      ['Schema della proposta di scrittura', 'JSON Schema, draft 2020-12, descrizioni in italiano'],
      ['Proposta di esempio', 'Una proposta valida su una richiesta fittizia'],
      ['Prompt di verifica', 'Confronta una proposta con la sua fonte'],
    ],
    offer: {
      heading: 'Audit in una settimana',
      body: 'Hai un passaggio in cui l’AI prepara modifiche al CRM? In cinque giorni lavorativi ne provo il punto di scrittura, le prove e le approvazioni con input ambigui e ti do un elenco delle lacune in ordine di gravità. Perimetro fisso, sola lettura.',
    },
    cta: { heading: 'Vuoi che controlli il tuo passaggio AI in una settimana?', button: 'Prenota una chiamata' },
    meta: {
      title: 'Controllo per l’AI che scrive nel tuo CRM',
      description: 'Dieci regole, uno schema per le proposte e un prompt di verifica. Tra la bozza dell’AI e la modifica nel CRM c’è sempre una persona.',
    },
    kind: 'Schema e regole',
    sample: {
      heading: 'Tre delle dieci regole',
      items: [
        { t: '2. Un solo punto di scrittura.', d: 'Una sola funzione scrive nel CRM. Accetta una proposta approvata e nient’altro.' },
        { t: '4. Ogni valore ha bisogno di una prova.', d: 'Ogni campo compilato porta una citazione letterale dalla fonte. Se non puoi indicarne una, il campo resta vuoto.' },
        { t: '8. L’approvazione vale per una versione e un’azione.', d: 'Chi verifica approva la versione N per una destinazione precisa. Ogni modifica crea la versione N+1, che richiede una nuova approvazione.' },
      ],
    },
    related: [
      { kind: 'Article', title: 'Claude Duet: quando ti chiede il permesso', href: '/it/insights/claude-duet-consent-boundary/' },
      { kind: 'Problem', title: 'Sistema il CRM senza ripartire da zero', href: '/it/solutions/crm-is-a-mess/' },
      { kind: 'Article', title: 'L\'adozione dell\'AI parte dal CRM', href: '/it/insights/crm-first-ai-adoption/' },
    ],
  },
  'ai-search-visibility-test-set': {
    title: 'Test di visibilità nella ricerca AI',
    inShort: 'Un foglio con 30 domande che fanno i clienti e un metodo di conteggio. Ti dicono se le risposte AI citano la pagina giusta del tuo sito e se questo porta visite. Ripetilo ogni mese e cambia una sola cosa alla volta.',
    gets: [
      '30 modelli di domande in sei gruppi (problema, categoria, come si fa, valutazione, confronto, brand), così un miglioramento in uno non nasconde un calo in un altro.',
      'Definizioni di prova, menzione, link utile, citazione corretta e risposta corretta, così due persone contano allo stesso modo.',
      'Un metodo che mette le citazioni nelle risposte AI accanto alle visite e ai passi successivi che la tua analytics misura già, senza mescolarli.',
      'Un registro mensile e un foglio di riepilogo con righe di esempio su un’azienda fittizia.',
      'Una tabella: cosa vedi e cosa controllare per primo. Comprende una pagina poco chiara, un dato troppo nascosto, una pagina di confronto che manca e un indirizzo pubblico che non si riesce a leggere.',
    ],
    files: [
      ['Metodo', 'Gruppi di domande, definizioni, conteggio, visite (Markdown)'],
      ['Foglio delle 30 domande', 'Modelli con esempi fittizi (CSV)'],
      ['Registro mensile', 'Una riga per prova (CSV)'],
      ['Riepilogo mensile', 'Una riga per motore e mese (CSV)'],
    ],
    cta: { heading: 'Vuoi che faccia questo test sulle tue pagine?', button: 'Prenota una chiamata' },
    meta: {
      title: 'Visibilità nella ricerca AI: test in 30 domande',
      description: 'Foglio di 30 domande, metodo di conteggio e registro mensile per vedere se le risposte AI citano la pagina giusta del tuo sito.',
    },
    kind: 'Set di test',
    sample: {
      heading: 'Come il kit conta una risposta',
      items: [
        { t: 'Menzione', d: 'La risposta nomina il tuo brand, prodotto o dominio nel testo. Una menzione senza link è solo una menzione.' },
        { t: 'Citazione corretta', d: 'La risposta rimanda a una pagina funzionante del tuo dominio, e quello che le attribuisce c’è davvero.' },
        { t: 'Risposta corretta', d: 'La risposta contiene i fatti che hai annotato per quella domanda e non afferma nulla che la tua pagina contraddica.' },
      ],
    },
    related: [
      { kind: 'Article', title: 'Gli agenti AI diventano clienti', href: '/it/insights/agentic-visibility-ai-agents-as-customers/' },
      { kind: 'Service', title: 'Marketing che si vede nella pipeline', href: '/it/marketing/' },
      { kind: 'Problem', title: 'Nessuno si fida del numero', href: '/it/solutions/nobody-trusts-the-number/' },
    ],
  },
  'wordpress-migration-checklist': {
    title: 'Checklist per lasciare WordPress',
    inShort: 'Una checklist di 20 punti e un modello per i redirect, per spostare un sito aziendale da WordPress senza perdere traffico di ricerca, contenuti o consensi. Inizia settimane prima del cambio di dominio e ripassala il giorno prima.',
    gets: [
      'Una checklist di 20 punti in sei gruppi: inventario, redirect, contenuti, consenso e tracciamento, rilascio e ritorno, cambio di dominio. Ogni punto dice quando è superato e che aspetto ha un errore.',
      'Cinque punti di stop. Un errore in uno di questi può costare traffico, contenuti o consensi il giorno del passaggio, quindi il dominio non cambia finché non sono superati.',
      'Un modello per i redirect con una riga per vecchio indirizzo: dati, decisione, destinazione, codice di stato e due colonne di test.',
      'Righe di esempio di un sito fittizio: una regola con pattern, un vecchio redirect di un plugin ridotto a un salto e una pagina unita che non ha superato il primo test.',
      'Le cose che si dimenticano spesso: vecchi indirizzi di file a cui rimandano altri siti, tracciamento attivo prima del consenso e strumenti di modifica che finiscono online.',
    ],
    files: [
      ['Checklist', '20 punti, regola di stop, colonne dei redirect (Markdown)'],
      ['Modello per i redirect', 'Una riga per vecchio indirizzo, con esempi fittizi (CSV)'],
    ],
    cta: { heading: 'Devi spostare un sito? Vuoi che controlli i tuoi redirect?', button: 'Prenota una chiamata' },
    meta: {
      title: 'Lasciare WordPress: checklist e modello per i redirect',
      description: 'Checklist di 20 punti e modello per i redirect: sposta il sito aziendale da WordPress senza perdere traffico di ricerca, contenuti o consensi.',
    },
    kind: 'Checklist',
    sample: {
      heading: 'Tre dei venti punti',
      items: [
        { t: '1. Ogni vecchio indirizzo è in un elenco.', d: 'Superato se un solo foglio contiene ogni indirizzo a cui il vecchio sito risponde. Errore: un elenco preso solo dalla sitemap, senza gran parte di allegati e tag.' },
        { t: '3. Ogni indirizzo ha una decisione.', d: 'Superato se ogni riga dice mantieni, sposta, unisci o ritira, con un motivo. Errore: “reindirizziamo tutto alla home”.' },
        { t: '6. Ogni redirect arriva a una pagina funzionante in un salto.', d: 'Superato se un test segue ogni regola e segnala una catena, un ciclo o una destinazione che non risponde 200. Errore: una mappa controllata con dieci clic.' },
      ],
    },
    related: [
      { kind: 'Case', title: 'Migrazione del sito', href: '/it/work/website-migration/' },
      { kind: 'Article', title: 'Da WordPress ad Astro con un editor che il team può usare', href: '/it/insights/wordpress-to-astro-workers-visual-editor/' },
      { kind: 'Article', title: 'Rifare un grande sito B2B senza perdere la pipeline', href: '/it/insights/enterprise-website-replatform-without-losing-pipeline/' },
    ],
  },
  'saas-tool-cost-ledger': {
    title: 'Registro dei costi SaaS',
    inShort: 'Un foglio che riduce ogni strumento a pagamento a una riga al mese e la confronta con la contabilità una volta al mese. Vedi il totale mensile, quanta parte è una stima e quali righe nessuno sa spiegare.',
    gets: [
      'Una cartella di lavoro con cinque fogli: come si usa, strumenti, aree, riepilogo e impostazioni. Le formule trasformano prezzi annuali, prezzi per utente e altre valute in una sola cifra mensile.',
      'Una colonna che confronta ogni riga con la contabilità e segnala quelle che si scostano più della tua tolleranza.',
      'Un riepilogo con il costo mensile e annuale, la quota confermata da fatture, le righe da chiarire e gli importi che nessuno conosce.',
      'Una guida con sette regole, le colonne spiegate e sei passi per ogni mese.',
      'Dodici strumenti fittizi come esempio, tra cui un doppione, una stima, un importo sconosciuto e un piano gratuito con un limite.',
    ],
    files: [
      ['Cartella di lavoro', 'Cinque fogli con formule, righe fittizie (Excel, si apre anche in Google Sheets e Numbers)'],
      ['Guida', 'Sette regole, colonne, passi di ogni mese (Markdown)'],
      ['Righe di esempio', 'Le stesse righe con il costo mensile già calcolato (CSV)'],
    ],
    cta: { heading: 'Vuoi sapere quanto costano i tuoi strumenti e quali puoi eliminare?', button: 'Prenota una chiamata' },
    meta: {
      title: 'Costi degli strumenti SaaS: modello mensile',
      description: 'Modello: ogni strumento è una riga al mese, confrontata con la contabilità. Vedi anche quanta parte del totale è una stima.',
    },
    kind: 'Modello di foglio di calcolo',
    sample: {
      heading: 'Tre delle sette regole',
      items: [
        { t: '1. Una riga per strumento, anche per quelli gratuiti.', d: 'Un piano gratuito con un limite è un costo che deve ancora arrivare. Se non è nell’elenco, nessuno si accorge di quando inizia a costare.' },
        { t: '3. Di’ quanto sei sicuro.', d: 'Un importo sconosciuto resta segnato come sconosciuto. Non scrivere mai uno zero per far sembrare completo il totale.' },
        { t: '4. La contabilità non sovrascrive mai il registro.', d: 'Cambia il registro solo dopo che una persona ha guardato la differenza e ne conosce il motivo: più utenti, un prezzo nuovo, una fattura in ritardo.' },
      ],
    },
    related: [
      { kind: 'Case', title: 'Registro dei costi degli strumenti e dashboard della growth', href: '/it/work/tool-cost-ledger/' },
      { kind: 'Article', title: 'Quanto costano davvero i tuoi strumenti SaaS', href: '/it/insights/saas-tool-costs-ledger-growth-dashboard/' },
      { kind: 'Problem', title: 'Nessuno si fida del numero', href: '/it/solutions/nobody-trusts-the-number/' },
    ],
  },
});
