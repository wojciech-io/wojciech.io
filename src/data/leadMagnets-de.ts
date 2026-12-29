// The five downloads in German. Slugs, pictures, dates and the gate come from leadMagnets.ts; only the words
// and the links are here. The files are in public/downloads/de/. Rules: see leadMagnets.ts.
import { magnetsInLanguage } from './leadMagnets';

export const LEAD_MAGNETS_DE = magnetsInLanguage('de', '2026-12-27', {
  'form-to-crm-handoff-audit': {
    title: 'Audit: vom Formular ins CRM',
    inShort: 'Eine Checkliste mit 15 Punkten und eine Tabelle für Testanfragen. Sie zeigen, ob eine Anfrage von der Website mit Quelle, zuständiger Person und laufender Antwortfrist im CRM ankommt. Ein Formular schaffen Sie an einem Nachmittag.',
    files: [
      ['Checkliste', '15 Punkte, Stopp-Regel, Auswertung, Spalten der Tabelle (Markdown)'],
      ['Tabelle für Testanfragen', 'Eine Zeile pro Test, mit erfundenen Beispielen (CSV)'],
    ],
    offer: {
      heading: 'Audit in einer Woche',
      body: 'Soll ich das für Sie übernehmen? In fünf Arbeitstagen teste ich jedes Formular Ihrer Website bis ins CRM, sortiere die Fehler nach Gewicht und schreibe die Zuweisungsregel auf. Fester Umfang, nur Lesezugriff.',
    },
    cta: { heading: 'Soll ich das in einer Woche bei Ihnen prüfen?', button: 'Gespräch buchen' },
    meta: {
      title: 'Formular und CRM prüfen: Checkliste mit 15 Punkten',
      description: 'Checkliste mit 15 Punkten und Testtabelle: Kommt eine Formularanfrage mit Quelle, zuständiger Person und Antwortfrist im CRM an?',
    },
    kind: 'Checkliste',
    points: ['7. Eine schriftliche Regel bestimmt, wer zuständig ist.', '8. Passt keine Regel, gibt es eine Ersatzperson.', '12. Eine zweite Anfrage wird mit der bestehenden Person oder Firma verknüpft.'],
    related: [
      { kind: 'Case', title: 'Vom Formular ins CRM', href: '/de/work/form-to-crm-handoff/' },
      { kind: 'Problem', title: 'Nach dem ersten Call kommt nichts mehr', href: '/de/solutions/leads-go-cold/' },
      { kind: 'Article', title: 'Ihr CRM ist ein teures Adressbuch', href: '/de/insights/b2b-crm-revenue-operations-system-guide/' },
    ],
  },
  'review-gate-for-ai-crm-writes': {
    title: 'Freigabe für AI, die ins CRM schreibt',
    inShort: 'Zehn Regeln, ein Schema für Schreibvorschläge und ein Prüf-Prompt. Die AI ändert nichts im CRM, bis ein Mensch genau eine Version freigegeben hat. Gemacht für Agenten, die Änderungen an Leads und Meetings vorbereiten.',
    files: [
      ['Regeln und Testplan', 'Zehn Regeln, Prüfungen an der Schreibstelle, Tests in Stufen (Markdown)'],
      ['Schema für Schreibvorschläge', 'JSON Schema, draft 2020-12, Beschreibungen auf Deutsch'],
      ['Beispielvorschlag', 'Ein gültiger Vorschlag zu einer erfundenen Anfrage'],
      ['Prüf-Prompt', 'Vergleicht einen Vorschlag mit seiner Quelle'],
    ],
    offer: {
      heading: 'Audit in einer Woche',
      body: 'Bereitet bei Ihnen eine AI Änderungen im CRM vor? In fünf Arbeitstagen teste ich Schreibstelle, Belege und Freigaben mit mehrdeutigen Eingaben und gebe Ihnen eine nach Gewicht sortierte Liste der Lücken. Fester Umfang, nur Lesezugriff.',
    },
    cta: { heading: 'Soll ich Ihren AI-Schritt in einer Woche prüfen?', button: 'Gespräch buchen' },
    meta: {
      title: 'Freigabe für AI, die ins CRM schreibt',
      description: 'Zehn Regeln, ein Schema für Schreibvorschläge und ein Prüf-Prompt. Zwischen dem Entwurf der AI und der Änderung im CRM steht immer ein Mensch.',
    },
    kind: 'Schema und Regeln',
    points: ['2. Eine einzige Schreibstelle.', '4. Jeder Wert braucht einen Beleg.', '8. Eine Freigabe gilt für eine Version und eine Aktion.'],
    related: [
      { kind: 'Article', title: 'Claude Duet: wann es um Zustimmung fragt', href: '/de/insights/claude-duet-consent-boundary/' },
      { kind: 'Problem', title: 'Das CRM reparieren, ohne von vorn anzufangen', href: '/de/solutions/crm-is-a-mess/' },
      { kind: 'Article', title: 'AI im Vertrieb beginnt beim CRM', href: '/de/insights/crm-first-ai-adoption/' },
    ],
  },
  'ai-search-visibility-test-set': {
    title: 'Test: Sichtbarkeit in der AI-Suche',
    inShort: 'Eine Tabelle mit 30 Fragen, die Käufer stellen, und eine Zählmethode. Sie sehen, ob AI-Antworten die richtige Seite Ihrer Website nennen und ob daraus Besuche werden. Einmal im Monat wiederholen und immer nur eine Sache ändern.',
    files: [
      ['Methode', 'Fragengruppen, Definitionen, Zählung, Besuche (Markdown)'],
      ['Tabelle mit 30 Fragen', 'Vorlagen mit erfundenen Beispielen (CSV)'],
      ['Monatliches Protokoll', 'Eine Zeile pro Durchlauf (CSV)'],
      ['Monatsübersicht', 'Eine Zeile pro Suchmaschine und Monat (CSV)'],
    ],
    cta: { heading: 'Soll ich diesen Test mit Ihren Seiten machen?', button: 'Gespräch buchen' },
    meta: {
      title: 'Sichtbarkeit in der AI-Suche: Test mit 30 Fragen',
      description: 'Tabelle mit 30 Fragen, Zählmethode und Monatsprotokoll. Prüfen Sie, ob AI-Antworten die richtige Seite Ihrer Website nennen.',
    },
    kind: 'Testset',
    points: ['Erwähnung', 'Korrekte Quellenangabe', 'Korrekte Antwort'],
    related: [
      { kind: 'Article', title: 'KI-Agenten werden zu Kunden', href: '/de/insights/agentic-visibility-ai-agents-as-customers/' },
      { kind: 'Service', title: 'Marketing, messbar bis zur Pipeline', href: '/de/marketing/' },
      { kind: 'Problem', title: 'Niemand traut der Zahl', href: '/de/solutions/nobody-trusts-the-number/' },
    ],
  },
  'wordpress-migration-checklist': {
    title: 'Checkliste für den Umzug von WordPress',
    inShort: 'Eine Checkliste mit 20 Punkten und eine Vorlage für Weiterleitungen. So zieht eine Firmenwebsite von WordPress um, ohne Suchtraffic, Inhalte oder Einwilligungen zu verlieren. Beginnen Sie Wochen vor dem Domainwechsel und prüfen Sie am Tag davor noch einmal.',
    files: [
      ['Checkliste', '20 Punkte, Stopp-Regel, Spalten der Weiterleitungen (Markdown)'],
      ['Vorlage für Weiterleitungen', 'Eine Zeile pro alter Adresse, mit erfundenen Beispielen (CSV)'],
    ],
    cta: { heading: 'Steht ein Umzug an? Soll ich Ihre Weiterleitungen prüfen?', button: 'Gespräch buchen' },
    meta: {
      title: 'Umzug von WordPress: Checkliste und Weiterleitungen',
      description: 'Checkliste mit 20 Punkten und Vorlage für Weiterleitungen: Firmenwebsite von WordPress umziehen, ohne Suchtraffic, Inhalte oder Einwilligungen zu verlieren.',
    },
    kind: 'Checkliste',
    points: ['1. Jede alte Adresse steht in einer Liste.', '3. Zu jeder Adresse gibt es eine Entscheidung.', '6. Jede Weiterleitung erreicht mit einem Sprung eine funktionierende Seite.'],
    related: [
      { kind: 'Case', title: 'Website-Migration', href: '/de/work/website-migration/' },
      { kind: 'Article', title: 'Von WordPress zu Astro, mit Editor fürs Team', href: '/de/insights/wordpress-to-astro-workers-visual-editor/' },
      { kind: 'Article', title: 'Große B2B-Website umziehen, Pipeline behalten', href: '/de/insights/enterprise-website-replatform-without-losing-pipeline/' },
    ],
  },
  'saas-tool-cost-ledger': {
    title: 'Kostenliste für SaaS-Tools',
    inShort: 'Eine Tabelle, die jedes bezahlte Tool auf eine Zeile pro Monat bringt und einmal im Monat mit der Buchhaltung abgleicht. Sie sehen die Monatssumme, wie viel davon geschätzt ist und welche Zeilen niemand erklären kann.',
    files: [
      ['Arbeitsmappe', 'Fünf Blätter mit Formeln, erfundene Zeilen (Excel, öffnet sich auch in Google Sheets und Numbers)'],
      ['Anleitung', 'Sieben Regeln, Spalten, Schritte pro Monat (Markdown)'],
      ['Beispielzeilen', 'Dieselben Zeilen mit ausgerechneten Monatskosten (CSV)'],
    ],
    cta: { heading: 'Möchten Sie wissen, was Ihre Tools kosten und welche wegkönnen?', button: 'Gespräch buchen' },
    meta: {
      title: 'SaaS-Kosten im Griff: Tabellenvorlage für jeden Monat',
      description: 'Tabellenvorlage: jedes Tool eine Zeile pro Monat, abgeglichen mit der Buchhaltung. Sie sehen auch, wie viel der Summe geschätzt ist.',
    },
    kind: 'Tabellenvorlage',
    points: ['1. Eine Zeile pro Tool, auch für kostenlose.', '3. Sagen Sie, wie sicher Sie sind.', '4. Die Buchhaltung überschreibt nie die Kostenliste.'],
    related: [
      { kind: 'Case', title: 'Kostenregister für Tools und Growth-Dashboard', href: '/de/work/tool-cost-ledger/' },
      { kind: 'Article', title: 'Was Ihre SaaS-Tools wirklich kosten', href: '/de/insights/saas-tool-costs-ledger-growth-dashboard/' },
      { kind: 'Problem', title: 'Niemand traut der Zahl', href: '/de/solutions/nobody-trusts-the-number/' },
    ],
  },
});
