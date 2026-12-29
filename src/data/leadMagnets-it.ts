// The five downloads in Italian. Slugs, pictures, dates and the gate come from leadMagnets.ts; only the words
// and the links are here. The files are in public/downloads/it/. Rules: see leadMagnets.ts.
import { magnetsInLanguage } from './leadMagnets';

export const LEAD_MAGNETS_IT = magnetsInLanguage('it', '2026-12-27', {
  'form-to-crm-handoff-audit': {
    title: 'Audit: dal modulo al CRM',
    inShort: 'Una checklist di 15 punti e un foglio per gli invii di prova. Ti mostrano se una richiesta dal sito arriva nel CRM con la fonte, un responsabile e un tempo di risposta che scorre. Un modulo si controlla in un pomeriggio.',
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
    points: ['7. Una regola di assegnazione scritta decide il responsabile.', '8. Un responsabile di riserva prende ciò che non rientra.', '12. Un secondo invio si aggancia alla persona o azienda già presente.'],
    related: [
      { kind: 'Case', title: 'Dal modulo al CRM', href: '/it/work/form-to-crm-handoff/' },
      { kind: 'Problem', title: 'I lead spariscono dopo la prima call', href: '/it/solutions/leads-go-cold/' },
      { kind: 'Article', title: 'Il tuo CRM è una rubrica costosa', href: '/it/insights/b2b-crm-revenue-operations-system-guide/' },
    ],
  },
  'review-gate-for-ai-crm-writes': {
    title: 'Controllo per l’AI che scrive nel tuo CRM',
    inShort: 'Dieci regole, uno schema per le proposte di scrittura e un prompt di verifica. L’AI non cambia nulla nel tuo CRM finché una persona non approva una versione precisa. Pensato per agenti che preparano modifiche a lead e meeting.',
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
    points: ['2. Un solo punto di scrittura.', '4. Ogni valore ha bisogno di una prova.', '8. L’approvazione vale per una versione e un’azione.'],
    related: [
      { kind: 'Article', title: 'Claude Duet: quando ti chiede il permesso', href: '/it/insights/claude-duet-consent-boundary/' },
      { kind: 'Problem', title: 'Sistema il CRM senza ripartire da zero', href: '/it/solutions/crm-is-a-mess/' },
      { kind: 'Article', title: 'L\'adozione dell\'AI parte dal CRM', href: '/it/insights/crm-first-ai-adoption/' },
    ],
  },
  'ai-search-visibility-test-set': {
    title: 'Test di visibilità nella ricerca AI',
    inShort: 'Un foglio con 30 domande che fanno i clienti e un metodo di conteggio. Ti dicono se le risposte AI citano la pagina giusta del tuo sito e se questo porta visite. Ripetilo ogni mese e cambia una sola cosa alla volta.',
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
    points: ['Menzione', 'Citazione corretta', 'Risposta corretta'],
    related: [
      { kind: 'Article', title: 'Gli agenti AI diventano clienti', href: '/it/insights/agentic-visibility-ai-agents-as-customers/' },
      { kind: 'Service', title: 'Marketing che si vede nella pipeline', href: '/it/marketing/' },
      { kind: 'Problem', title: 'Nessuno si fida del numero', href: '/it/solutions/nobody-trusts-the-number/' },
    ],
  },
  'wordpress-migration-checklist': {
    title: 'Checklist per lasciare WordPress',
    inShort: 'Una checklist di 20 punti e un modello per i redirect, per spostare un sito aziendale da WordPress senza perdere traffico di ricerca, contenuti o consensi. Inizia settimane prima del cambio di dominio e ripassala il giorno prima.',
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
    points: ['1. Ogni vecchio indirizzo è in un elenco.', '3. Ogni indirizzo ha una decisione.', '6. Ogni redirect arriva a una pagina funzionante in un salto.'],
    related: [
      { kind: 'Case', title: 'Migrazione del sito', href: '/it/work/website-migration/' },
      { kind: 'Article', title: 'Da WordPress ad Astro con un editor che il team può usare', href: '/it/insights/wordpress-to-astro-workers-visual-editor/' },
      { kind: 'Article', title: 'Rifare un grande sito B2B senza perdere la pipeline', href: '/it/insights/enterprise-website-replatform-without-losing-pipeline/' },
    ],
  },
  'saas-tool-cost-ledger': {
    title: 'Registro dei costi SaaS',
    inShort: 'Un foglio che riduce ogni strumento a pagamento a una riga al mese e la confronta con la contabilità una volta al mese. Vedi il totale mensile, quanta parte è una stima e quali righe nessuno sa spiegare.',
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
    points: ['1. Una riga per strumento, anche per quelli gratuiti.', '3. Di’ quanto sei sicuro.', '4. La contabilità non sovrascrive mai il registro.'],
    related: [
      { kind: 'Case', title: 'Registro dei costi software e dashboard di growth', href: '/it/work/tool-cost-ledger/' },
      { kind: 'Article', title: 'Quanto costano davvero i tuoi strumenti SaaS', href: '/it/insights/saas-tool-costs-ledger-growth-dashboard/' },
      { kind: 'Problem', title: 'Nessuno si fida del numero', href: '/it/solutions/nobody-trusts-the-number/' },
    ],
  },
});
