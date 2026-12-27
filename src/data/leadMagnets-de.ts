// The five downloads in German. Slugs, pictures, dates and the gate come from leadMagnets.ts; only the words
// and the links are here. The files are in public/downloads/de/. Rules: see leadMagnets.ts.
import { magnetsInLanguage } from './leadMagnets';

export const LEAD_MAGNETS_DE = magnetsInLanguage('de', '2026-12-27', {
  'form-to-crm-handoff-audit': {
    title: 'Audit: vom Formular ins CRM',
    inShort: 'Eine Checkliste mit 15 Punkten und eine Tabelle für Testanfragen. Sie zeigen, ob eine Anfrage von der Website mit Quelle, zuständiger Person und laufender Antwortfrist im CRM ankommt. Ein Formular schaffen Sie an einem Nachmittag.',
    gets: [
      'Eine Checkliste mit 15 Punkten in sechs Gruppen: Felder, Quelle und UTM, zuständige Person, Antwortfrist, Datensatz und Test. Jeder Punkt nennt, wann er bestanden ist und wie ein Fehler aussieht.',
      'Vier Punkte sind Stopp-Punkte, weil bei einem Fehler dort Leads verloren gehen können. Sie wissen also, was zuerst repariert werden muss.',
      'Eine Tabelle mit einer Zeile pro Test, auch mit den Feldern, die in den meisten Setups fehlen: UTM des ersten Besuchs, Einwilligung, gemessene Zeit bis zur Benachrichtigung, Anzahl der Events.',
      'Testfälle für die Schwachstellen: ein wiederkehrender Besucher ohne UTM, ein Lead, auf den keine Regel passt, eine sehr lange Nachricht.',
      'Beispielzeilen mit erfundenen Daten, damit Sie vor dem Start sehen, wie eine ausgefüllte Tabelle aussieht.',
    ],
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
    sample: {
      heading: 'Drei der vier Stopp-Punkte',
      items: [
        { t: '7. Eine schriftliche Regel bestimmt, wer zuständig ist.', d: 'Bestanden, wenn Sie die Regel für jedes Formular in einem Satz nennen können und das CRM sich daran hält. Nicht bestanden: Den Lead bekommt, wer ihn zuerst sieht.' },
        { t: '8. Passt keine Regel, gibt es eine Ersatzperson.', d: 'Bestanden, wenn eine Anfrage ohne passende Regel an eine Person oder in eine Liste geht, die jemand täglich ansieht. Nicht bestanden: eine Ansicht „nicht zugewiesen“, die niemand öffnet.' },
        { t: '12. Eine zweite Anfrage wird mit der bestehenden Person oder Firma verknüpft.', d: 'Bestanden, wenn zwei Anfragen von derselben E-Mail-Adresse einen Kontakt ergeben. Nicht bestanden: zwei Kontakte oder eine zweite Anfrage, die die erste still überschrieben hat.' },
      ],
    },
    related: [
      { kind: 'Case', title: 'Vom Formular ins CRM', href: '/de/work/form-to-crm-handoff/' },
      { kind: 'Problem', title: 'Nach dem ersten Call kommt nichts mehr', href: '/de/solutions/leads-go-cold/' },
      { kind: 'Article', title: 'Ihr CRM ist ein teures Adressbuch', href: '/de/insights/b2b-crm-revenue-operations-system-guide/' },
    ],
  },
  'review-gate-for-ai-crm-writes': {
    title: 'Freigabe für AI, die ins CRM schreibt',
    inShort: 'Zehn Regeln, ein Schema für Schreibvorschläge und ein Prüf-Prompt. Die AI ändert nichts im CRM, bis ein Mensch genau eine Version freigegeben hat. Gemacht für Agenten, die Änderungen an Leads und Meetings vorbereiten.',
    gets: [
      'Eine Seite mit zehn Regeln: eine einzige Schreibstelle, ein Beleg für jedes Feld, eine Freigabe für genau eine Version und ein Schreibvorgang, der sich gefahrlos wiederholen lässt.',
      'Ein JSON-Schema für den Vorschlag. Es weist ein Feld mit Wert und ohne Beleg ab, ebenso eine angebliche Aussage des Käufers, die vom Verkäufer stammt.',
      'Ein gültiger Beispielvorschlag zu einer erfundenen Anfrage, mit den Lücken und den Fragen, die sie füllen.',
      'Ein Prüf-Prompt, der einen Vorschlag mit seiner Quelle vergleicht und jede Anweisung meldet, die im Quelltext versteckt ist.',
      'Eine Tabelle der Prüfungen, die Ihr Schreibdienst im Code machen sollte, und ein Testplan in Stufen: von Skripten bis zum begleiteten Pilotbetrieb.',
    ],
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
    sample: {
      heading: 'Drei der zehn Regeln',
      items: [
        { t: '2. Eine einzige Schreibstelle.', d: 'Genau eine Funktion schreibt ins CRM. Sie nimmt einen freigegebenen Vorschlag an und sonst nichts.' },
        { t: '4. Jeder Wert braucht einen Beleg.', d: 'Jedes ausgefüllte Feld trägt ein wörtliches Zitat aus der Quelle. Können Sie keines zeigen, bleibt das Feld leer.' },
        { t: '8. Eine Freigabe gilt für eine Version und eine Aktion.', d: 'Die prüfende Person gibt Version N für ein bestimmtes Ziel frei. Jede Änderung erzeugt Version N+1, die eine neue Freigabe braucht.' },
      ],
    },
    related: [
      { kind: 'Article', title: 'Claude Duet: wann es um Zustimmung fragt', href: '/de/insights/claude-duet-consent-boundary/' },
      { kind: 'Problem', title: 'Das CRM reparieren, ohne von vorn anzufangen', href: '/de/solutions/crm-is-a-mess/' },
      { kind: 'Article', title: 'AI im Vertrieb beginnt beim CRM', href: '/de/insights/crm-first-ai-adoption/' },
    ],
  },
  'ai-search-visibility-test-set': {
    title: 'Test: Sichtbarkeit in der AI-Suche',
    inShort: 'Eine Tabelle mit 30 Fragen, die Käufer stellen, und eine Zählmethode. Sie sehen, ob AI-Antworten die richtige Seite Ihrer Website nennen und ob daraus Besuche werden. Einmal im Monat wiederholen und immer nur eine Sache ändern.',
    gets: [
      '30 Fragenvorlagen in sechs Gruppen (Problem, Kategorie, Anleitung, Bewertung, Vergleich, Marke), damit ein Gewinn in einer keinen Verlust in einer anderen verdeckt.',
      'Definitionen für Durchlauf, Erwähnung, nutzbaren Link, korrekte Quellenangabe und korrekte Antwort, damit zwei Menschen gleich zählen.',
      'Eine Methode, die Quellenangaben in AI-Antworten neben die Besuche und nächsten Schritte aus Ihrer Analytics stellt, ohne beides zu vermischen.',
      'Ein monatliches Protokoll und eine Übersicht mit Beispielzeilen zu einer erfundenen Firma.',
      'Eine Tabelle: was Sie sehen und was Sie zuerst prüfen. Darin stehen eine unklare Seite, ein zu tief versteckter Fakt, eine fehlende Vergleichsseite und eine öffentliche Adresse, die sich nicht abrufen lässt.',
    ],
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
    sample: {
      heading: 'So zählt das Set eine Antwort',
      items: [
        { t: 'Erwähnung', d: 'Die Antwort nennt Ihre Marke, Ihr Produkt oder Ihre Domain im Text. Eine Erwähnung ohne Link ist nur eine Erwähnung.' },
        { t: 'Korrekte Quellenangabe', d: 'Die Antwort verlinkt auf eine funktionierende Seite Ihrer Domain, und die Aussage, die sie dieser Seite zuschreibt, steht dort auch.' },
        { t: 'Korrekte Antwort', d: 'Die Antwort enthält die Fakten, die Sie zu dieser Frage notiert haben, und sagt nichts, dem Ihre Seite widerspricht.' },
      ],
    },
    related: [
      { kind: 'Article', title: 'KI-Agenten werden zu Kunden', href: '/de/insights/agentic-visibility-ai-agents-as-customers/' },
      { kind: 'Service', title: 'Marketing, messbar bis zur Pipeline', href: '/de/marketing/' },
      { kind: 'Problem', title: 'Niemand traut der Zahl', href: '/de/solutions/nobody-trusts-the-number/' },
    ],
  },
  'wordpress-migration-checklist': {
    title: 'Checkliste für den Umzug von WordPress',
    inShort: 'Eine Checkliste mit 20 Punkten und eine Vorlage für Weiterleitungen. So zieht eine Firmenwebsite von WordPress um, ohne Suchtraffic, Inhalte oder Einwilligungen zu verlieren. Beginnen Sie Wochen vor dem Domainwechsel und prüfen Sie am Tag davor noch einmal.',
    gets: [
      'Eine Checkliste mit 20 Punkten in sechs Gruppen: Bestandsliste, Weiterleitungen, Inhalte, Einwilligung und Tracking, Release und Rückkehr, Domainwechsel. Jeder Punkt nennt, wann er bestanden ist und wie ein Fehler aussieht.',
      'Fünf Stopp-Punkte. Ein Fehler dort kann am Umzugstag Traffic, Inhalte oder Einwilligungen kosten. Die Domain wechselt erst, wenn alle bestanden sind.',
      'Eine Vorlage für Weiterleitungen mit einer Zeile pro alter Adresse: Daten, Entscheidung, Ziel, Statuscode und zwei Testspalten.',
      'Beispielzeilen zu einer erfundenen Website: eine Musterregel, eine alte Plugin-Weiterleitung mit nur noch einem Sprung und eine zusammengelegte Seite, die den ersten Test nicht bestanden hat.',
      'Dinge, die oft vergessen werden: alte Dateiadressen, auf die andere Websites verlinken, Tracking vor der Einwilligung und Bearbeitungswerkzeuge, die auf der Live-Seite landen.',
    ],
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
    sample: {
      heading: 'Drei der zwanzig Punkte',
      items: [
        { t: '1. Jede alte Adresse steht in einer Liste.', d: 'Bestanden, wenn eine Tabelle jede Adresse enthält, unter der die alte Website antwortet. Nicht bestanden: eine Liste nur aus der Sitemap, in der die meisten Anhänge und Tags fehlen.' },
        { t: '3. Zu jeder Adresse gibt es eine Entscheidung.', d: 'Bestanden, wenn jede Zeile behalten, verschieben, zusammenlegen oder entfernen sagt, mit Begründung. Nicht bestanden: „Wir leiten einfach alles auf die Startseite.“' },
        { t: '6. Jede Weiterleitung erreicht mit einem Sprung eine funktionierende Seite.', d: 'Bestanden, wenn ein Test jeder Regel folgt und bei einer Kette, einer Schleife oder einem Ziel ohne Status 200 anschlägt. Nicht bestanden: eine Liste, die mit zehn Klicks geprüft wurde.' },
      ],
    },
    related: [
      { kind: 'Case', title: 'Website-Migration', href: '/de/work/website-migration/' },
      { kind: 'Article', title: 'Von WordPress zu Astro, mit Editor fürs Team', href: '/de/insights/wordpress-to-astro-workers-visual-editor/' },
      { kind: 'Article', title: 'Große B2B-Website umziehen, Pipeline behalten', href: '/de/insights/enterprise-website-replatform-without-losing-pipeline/' },
    ],
  },
  'saas-tool-cost-ledger': {
    title: 'Kostenliste für SaaS-Tools',
    inShort: 'Eine Tabelle, die jedes bezahlte Tool auf eine Zeile pro Monat bringt und einmal im Monat mit der Buchhaltung abgleicht. Sie sehen die Monatssumme, wie viel davon geschätzt ist und welche Zeilen niemand erklären kann.',
    gets: [
      'Eine Arbeitsmappe mit fünf Blättern: Anleitung, Tools, Bereiche, Übersicht und Einstellungen. Formeln machen aus Jahrespreisen, Preisen pro Nutzer und fremden Währungen einen Monatsbetrag.',
      'Eine Abgleich-Spalte, die jede Zeile mit der Buchhaltung vergleicht und markiert, was stärker abweicht als Ihre Toleranz.',
      'Eine Übersicht mit Kosten pro Monat und Jahr, dem durch Rechnungen belegten Anteil, den Zeilen zum Klären und den Beträgen, die niemand kennt.',
      'Eine Anleitung mit sieben Regeln, erklärten Spalten und sechs Schritten für jeden Monat.',
      'Zwölf erfundene Tools als Beispiel, darunter ein doppeltes, eine Schätzung, ein unbekannter Betrag und ein kostenloser Tarif mit Limit.',
    ],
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
    sample: {
      heading: 'Drei der sieben Regeln',
      items: [
        { t: '1. Eine Zeile pro Tool, auch für kostenlose.', d: 'Ein kostenloser Tarif mit Limit sind Kosten, die noch kommen. Steht er nicht auf der Liste, merkt niemand, wann er Geld kostet.' },
        { t: '3. Sagen Sie, wie sicher Sie sind.', d: 'Ein unbekannter Betrag bleibt als unbekannt markiert. Tragen Sie nie eine Null ein, damit die Summe vollständig aussieht.' },
        { t: '4. Die Buchhaltung überschreibt nie die Kostenliste.', d: 'Ändern Sie die Kostenliste erst, wenn jemand die Abweichung angesehen hat und den Grund kennt: mehr Nutzer, neuer Preis, späte Rechnung.' },
      ],
    },
    related: [
      { kind: 'Case', title: 'Kostenregister für Tools und Growth-Dashboard', href: '/de/work/tool-cost-ledger/' },
      { kind: 'Article', title: 'Was Ihre SaaS-Tools wirklich kosten', href: '/de/insights/saas-tool-costs-ledger-growth-dashboard/' },
      { kind: 'Problem', title: 'Niemand traut der Zahl', href: '/de/solutions/nobody-trusts-the-number/' },
    ],
  },
});
