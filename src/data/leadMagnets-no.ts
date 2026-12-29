// The five downloads in Norwegian. Slugs, pictures, dates and the gate come from leadMagnets.ts; only the words
// and the links are here. The files are in public/downloads/no/. Rules: see leadMagnets.ts.
import { magnetsInLanguage } from './leadMagnets';

export const LEAD_MAGNETS_NO = magnetsInLanguage('no', '2026-12-27', {
  'form-to-crm-handoff-audit': {
    title: 'Sjekk veien fra skjema til CRM',
    inShort: 'En sjekkliste med 15 punkter og et ark for testhenvendelser. De viser om en henvendelse fra nettstedet når CRM med kilde, en ansvarlig og en svarfrist som løper. Ett skjema tar en ettermiddag.',
    files: [
      ['Sjekkliste', '15 punkter, stoppregel, resultat, kolonnene i arket (Markdown)'],
      ['Ark for testhenvendelser', 'Én rad per test, med oppdiktede eksempler (CSV)'],
    ],
    offer: {
      heading: 'Gjennomgang på én uke',
      body: 'Skal jeg gjøre det for deg? På fem arbeidsdager tester jeg hvert skjema på nettstedet ditt helt inn i CRM, sorterer feilene etter alvor og skriver ned regelen for fordeling. Fast omfang, bare lesetilgang.',
    },
    cta: { heading: 'Skal jeg sjekke dette i systemet ditt på én uke?', button: 'Book en samtale' },
    meta: {
      title: 'Fra skjema til CRM: sjekkliste med 15 punkter',
      description: 'Sjekkliste med 15 punkter og et testark: Når et skjema fra nettstedet CRM med kilde, en ansvarlig og en svarfrist?',
    },
    kind: 'Sjekkliste',
    points: ['7. En skriftlig regel avgjør hvem som er ansvarlig.', '8. En reserve tar det ingen regel passer på.', '12. En ny henvendelse knyttes til personen eller firmaet som allerede finnes.'],
    related: [
      { kind: 'Case', title: 'Fra skjema til CRM', href: '/no/work/form-to-crm-handoff/' },
      { kind: 'Problem', title: 'Leads blir kalde etter den første samtalen', href: '/no/solutions/leads-go-cold/' },
      { kind: 'Article', title: 'CRM-et ditt er en dyr adressebok', href: '/no/insights/b2b-crm-revenue-operations-system-guide/' },
    ],
  },
  'review-gate-for-ai-crm-writes': {
    title: 'Godkjenning av AI som skriver i CRM-et ditt',
    inShort: 'Ti regler, et skjema for skriveforslag og en kontrollprompt. AI endrer ingenting i CRM-et før et menneske har godkjent én bestemt versjon. Laget for agenter som forbereder endringer i leads og møter.',
    files: [
      ['Regler og testplan', 'Ti regler, skrivekontroller, test i lag (Markdown)'],
      ['Skjema for skriveforslag', 'JSON Schema, draft 2020-12, beskrivelser på norsk'],
      ['Eksempel på forslag', 'Et gyldig forslag til en oppdiktet henvendelse'],
      ['Kontrollprompt', 'Sammenligner et forslag med kilden'],
    ],
    offer: {
      heading: 'Gjennomgang på én uke',
      body: 'Har du et steg der AI forbereder endringer i CRM? På fem arbeidsdager tester jeg skrivestedet, beleggene og godkjenningene med tvetydige inndata og gir deg en liste over hull etter alvor. Fast omfang, bare lesetilgang.',
    },
    cta: { heading: 'Skal jeg sjekke AI-steget ditt på én uke?', button: 'Book en samtale' },
    meta: {
      title: 'Godkjenning av AI som skriver i CRM-et ditt',
      description: 'Ti regler, et skjema for forslag og en kontrollprompt. Det står alltid et menneske mellom utkastet fra AI og endringen i CRM.',
    },
    kind: 'Skjema og regler',
    points: ['2. Ett sted å skrive fra.', '4. Hver verdi trenger et belegg.', '8. En godkjenning gjelder én versjon og én handling.'],
    related: [
      { kind: 'Article', title: 'Claude Duet: når den spør om lov', href: '/no/insights/claude-duet-consent-boundary/' },
      { kind: 'Problem', title: 'Rydd opp i CRM-et uten å begynne på nytt', href: '/no/solutions/crm-is-a-mess/' },
      { kind: 'Article', title: 'Derfor slår CRM først prompter først når AI tas i bruk', href: '/no/insights/crm-first-ai-adoption/' },
    ],
  },
  'ai-search-visibility-test-set': {
    title: 'Test av synlighet i AI-søk',
    inShort: 'Et ark med 30 spørsmål kjøpere stiller, og en metode for å telle. De viser om AI-svar viser til riktig side på nettstedet ditt, og om det gir besøk. Gjenta testen hver måned, og endre bare én ting om gangen.',
    files: [
      ['Metode', 'Spørsmålsgrupper, definisjoner, telling, besøk (Markdown)'],
      ['Ark med 30 spørsmål', 'Maler med oppdiktede eksempler (CSV)'],
      ['Månedlig logg', 'Én rad per kjøring (CSV)'],
      ['Månedsoversikt', 'Én rad per søkemotor og måned (CSV)'],
    ],
    cta: { heading: 'Skal jeg kjøre testen på sidene dine?', button: 'Book en samtale' },
    meta: {
      title: 'Synlighet i AI-søk: en test med 30 spørsmål',
      description: 'Ark med 30 spørsmål, tellemetode og månedslogg. Se om AI-svar viser til riktig side på nettstedet ditt.',
    },
    kind: 'Testsett',
    points: ['Omtale', 'Riktig kildehenvisning', 'Riktig svar'],
    related: [
      { kind: 'Article', title: 'AI-agenter er i ferd med å bli kundene dine', href: '/no/insights/agentic-visibility-ai-agents-as-customers/' },
      { kind: 'Service', title: 'Markedsføring du ser i pipelinen', href: '/no/marketing/' },
      { kind: 'Problem', title: 'Ingen stoler på tallet', href: '/no/solutions/nobody-trusts-the-number/' },
    ],
  },
  'wordpress-migration-checklist': {
    title: 'Sjekkliste for å forlate WordPress',
    inShort: 'En sjekkliste med 20 punkter og en mal for omdirigeringer, så nettstedet til et firma kan flyttes fra WordPress uten å miste søketrafikk, innhold eller samtykker. Begynn uker før domenet byttes, og gå gjennom listen på nytt dagen før.',
    files: [
      ['Sjekkliste', '20 punkter, stoppregel, kolonner for omdirigeringer (Markdown)'],
      ['Mal for omdirigeringer', 'Én rad per gammel adresse, med oppdiktede eksempler (CSV)'],
    ],
    cta: { heading: 'Skal du flytte et nettsted? Skal jeg sjekke omdirigeringene dine?', button: 'Book en samtale' },
    meta: {
      title: 'Flytt fra WordPress: sjekkliste og omdirigeringer',
      description: 'Sjekkliste med 20 punkter og mal for omdirigeringer: flytt nettstedet fra WordPress uten å miste søketrafikk, innhold eller samtykker.',
    },
    kind: 'Sjekkliste',
    points: ['1. Hver gamle adresse står på én liste.', '3. Hver adresse har en beslutning.', '6. Hver omdirigering når en side som virker, i ett hopp.'],
    related: [
      { kind: 'Case', title: 'Flytting av nettsted', href: '/no/work/website-migration/' },
      { kind: 'Article', title: 'Fra WordPress til Astro med en editor teamet kan bruke', href: '/no/insights/wordpress-to-astro-workers-visual-editor/' },
      { kind: 'Article', title: 'Ny B2B-plattform uten å miste pipeline', href: '/no/insights/enterprise-website-replatform-without-losing-pipeline/' },
    ],
  },
  'saas-tool-cost-ledger': {
    title: 'Oversikt over SaaS-kostnader',
    inShort: 'Et regneark som gjør hvert betalte verktøy til én linje i måneden og sammenligner den med regnskapet en gang i måneden. Du ser summen per måned, hvor mye av den som er anslag, og hvilke linjer ingen kan forklare.',
    files: [
      ['Arbeidsbok', 'Fem ark med formler, oppdiktede rader (Excel, åpnes også i Google Sheets og Numbers)'],
      ['Guide', 'Sju regler, kolonner, steg for hver måned (Markdown)'],
      ['Eksempelrader', 'De samme radene med månedskostnaden regnet ut (CSV)'],
    ],
    cta: { heading: 'Vil du vite hva verktøyene dine koster, og hvilke du kan kutte?', button: 'Book en samtale' },
    meta: {
      title: 'Kostnader for SaaS-verktøy: mal for hver måned',
      description: 'Mal: hvert verktøy er én linje i måneden, sammenlignet med regnskapet. Du ser også hvor mye av summen som er anslag.',
    },
    kind: 'Regnearkmal',
    points: ['1. Én rad per verktøy, også de gratis.', '3. Si hvor sikker du er.', '4. Regnskapet skriver aldri over oversikten.'],
    related: [
      { kind: 'Case', title: 'Kostnadsregister for verktøy og vekstdashboard', href: '/no/work/tool-cost-ledger/' },
      { kind: 'Article', title: 'Hva SaaS-verktøyene dine egentlig koster', href: '/no/insights/saas-tool-costs-ledger-growth-dashboard/' },
      { kind: 'Problem', title: 'Ingen stoler på tallet', href: '/no/solutions/nobody-trusts-the-number/' },
    ],
  },
});
