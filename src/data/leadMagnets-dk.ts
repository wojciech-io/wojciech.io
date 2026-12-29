// The five downloads in Danish. Slugs, pictures, dates and the gate come from leadMagnets.ts; only the words
// and the links are here. The files are in public/downloads/dk/. Rules: see leadMagnets.ts.
import { magnetsInLanguage } from './leadMagnets';

export const LEAD_MAGNETS_DK = magnetsInLanguage('dk', '2026-12-27', {
  'form-to-crm-handoff-audit': {
    title: 'Tjek vejen fra formular til CRM',
    inShort: 'En tjekliste med 15 punkter og et ark til testhenvendelser. De viser, om en henvendelse fra websitet når CRM med kilde, en ansvarlig og en svarfrist, der løber. Én formular tager en eftermiddag.',
    files: [
      ['Tjekliste', '15 punkter, stopregel, resultat, arkets kolonner (Markdown)'],
      ['Ark til testhenvendelser', 'En række pr. test, med opdigtede eksempler (CSV)'],
    ],
    offer: {
      heading: 'Gennemgang på en uge',
      body: 'Skal jeg gøre det for dig? På fem arbejdsdage tester jeg hver formular på dit website helt ind i CRM, sorterer fejlene efter alvor og skriver reglen for fordeling ned. Fast omfang, kun læseadgang.',
    },
    cta: { heading: 'Skal jeg tjekke det i dit system på en uge?', button: 'Book et opkald' },
    meta: {
      title: 'Fra formular til CRM: tjekliste med 15 punkter',
      description: 'Tjekliste med 15 punkter og et testark: Når en formular fra websitet CRM med kilde, en ansvarlig og en svarfrist?',
    },
    kind: 'Tjekliste',
    points: ['7. En skriftlig regel afgør, hvem der er ansvarlig.', '8. En reserve tager det, som ingen regel passer på.', '12. En ny henvendelse knyttes til den person eller virksomhed, der allerede findes.'],
    related: [
      { kind: 'Case', title: 'Overlevering fra formular til CRM', href: '/dk/work/form-to-crm-handoff/' },
      { kind: 'Problem', title: 'Leads bliver kolde efter første opkald', href: '/dk/solutions/leads-go-cold/' },
      { kind: 'Article', title: 'Dit CRM er en dyr adressebog', href: '/dk/insights/b2b-crm-revenue-operations-system-guide/' },
    ],
  },
  'review-gate-for-ai-crm-writes': {
    title: 'Godkendelse af AI, der skriver i dit CRM',
    inShort: 'Ti regler, et skema til skriveforslag og en kontrolprompt. AI ændrer intet i dit CRM, før et menneske har godkendt én bestemt version. Lavet til agenter, der forbereder ændringer af leads og møder.',
    files: [
      ['Regler og testplan', 'Ti regler, skrivekontroller, test i lag (Markdown)'],
      ['Skema til skriveforslag', 'JSON Schema, draft 2020-12, beskrivelser på dansk'],
      ['Eksempel på forslag', 'Et gyldigt forslag til en opdigtet henvendelse'],
      ['Kontrolprompt', 'Sammenligner et forslag med kilden'],
    ],
    offer: {
      heading: 'Gennemgang på en uge',
      body: 'Har du et trin, hvor AI forbereder ændringer i CRM? På fem arbejdsdage tester jeg skrivestedet, belæggene og godkendelserne med tvetydige input og giver dig en liste over huller efter alvor. Fast omfang, kun læseadgang.',
    },
    cta: { heading: 'Skal jeg tjekke dit AI-trin på en uge?', button: 'Book et opkald' },
    meta: {
      title: 'Godkendelse af AI, der skriver i dit CRM',
      description: 'Ti regler, et skema til forslag og en kontrolprompt. Der står altid et menneske mellem AI\'ens udkast og ændringen i CRM.',
    },
    kind: 'Skema og regler',
    points: ['2. Ét sted at skrive fra.', '4. Hver værdi skal have et belæg.', '8. En godkendelse gælder én version og én handling.'],
    related: [
      { kind: 'Article', title: 'Claude Duet: hvornår den spørger om lov', href: '/dk/insights/claude-duet-consent-boundary/' },
      { kind: 'Problem', title: 'Få styr på CRM\'et uden at starte forfra', href: '/dk/solutions/crm-is-a-mess/' },
      { kind: 'Article', title: 'Derfor slår CRM først prompts først, når AI skal i brug', href: '/dk/insights/crm-first-ai-adoption/' },
    ],
  },
  'ai-search-visibility-test-set': {
    title: 'Test af synlighed i AI-søgning',
    inShort: 'Et ark med 30 spørgsmål, købere stiller, og en metode til at tælle. De viser, om AI-svar henviser til den rigtige side på dit website, og om det giver besøg. Gentag testen hver måned, og ændr kun én ting ad gangen.',
    files: [
      ['Metode', 'Spørgsmålsgrupper, definitioner, optælling, besøg (Markdown)'],
      ['Ark med 30 spørgsmål', 'Skabeloner med opdigtede eksempler (CSV)'],
      ['Månedlig log', 'En række pr. kørsel (CSV)'],
      ['Månedsoversigt', 'En række pr. søgemaskine og måned (CSV)'],
    ],
    cta: { heading: 'Skal jeg køre testen på dine sider?', button: 'Book et opkald' },
    meta: {
      title: 'Synlighed i AI-søgning: en test med 30 spørgsmål',
      description: 'Ark med 30 spørgsmål, tællemetode og månedslog. Se, om AI-svar henviser til den rigtige side på dit website.',
    },
    kind: 'Testsæt',
    points: ['Omtale', 'Korrekt kildehenvisning', 'Korrekt svar'],
    related: [
      { kind: 'Article', title: 'AI-agenter er ved at blive dine kunder', href: '/dk/insights/agentic-visibility-ai-agents-as-customers/' },
      { kind: 'Service', title: 'Marketing, der kan ses i pipelinen', href: '/dk/marketing/' },
      { kind: 'Problem', title: 'Ingen stoler på tallet', href: '/dk/solutions/nobody-trusts-the-number/' },
    ],
  },
  'wordpress-migration-checklist': {
    title: 'Tjekliste til at forlade WordPress',
    inShort: 'En tjekliste med 20 punkter og en skabelon til omdirigeringer, så en virksomheds website kan flyttes fra WordPress uden at miste søgetrafik, indhold eller samtykker. Begynd uger før domænet skifter, og gå listen igennem igen dagen før.',
    files: [
      ['Tjekliste', '20 punkter, stopregel, kolonner til omdirigeringer (Markdown)'],
      ['Skabelon til omdirigeringer', 'En række pr. gammel adresse, med opdigtede eksempler (CSV)'],
    ],
    cta: { heading: 'Skal du flytte et website? Skal jeg tjekke dine omdirigeringer?', button: 'Book et opkald' },
    meta: {
      title: 'Flyt fra WordPress: tjekliste og omdirigeringer',
      description: 'Tjekliste med 20 punkter og skabelon til omdirigeringer: flyt websitet fra WordPress uden at miste søgetrafik, indhold eller samtykker.',
    },
    kind: 'Tjekliste',
    points: ['1. Hver gammel adresse står på én liste.', '3. Hver adresse har en beslutning.', '6. Hver omdirigering når en side, der virker, i ét hop.'],
    related: [
      { kind: 'Case', title: 'Migrering af website', href: '/dk/work/website-migration/' },
      { kind: 'Article', title: 'Fra WordPress til Astro med en editor, teamet kan bruge', href: '/dk/insights/wordpress-to-astro-workers-visual-editor/' },
      { kind: 'Article', title: 'Ny B2B-platform uden at miste pipeline', href: '/dk/insights/enterprise-website-replatform-without-losing-pipeline/' },
    ],
  },
  'saas-tool-cost-ledger': {
    title: 'Oversigt over udgifter til SaaS',
    inShort: 'Et ark, der gør hvert betalt værktøj til én linje om måneden og sammenligner den med regnskabet en gang om måneden. Du ser det samlede beløb pr. måned, hvor meget der er skøn, og hvilke linjer ingen kan forklare.',
    files: [
      ['Projektmappe', 'Fem ark med formler, opdigtede rækker (Excel, åbner også i Google Sheets og Numbers)'],
      ['Guide', 'Syv regler, kolonner, trin til hver måned (Markdown)'],
      ['Eksempelrækker', 'De samme rækker med den månedlige udgift regnet ud (CSV)'],
    ],
    cta: { heading: 'Vil du vide, hvad dine værktøjer koster, og hvilke du kan undvære?', button: 'Book et opkald' },
    meta: {
      title: 'Udgifter til SaaS-værktøjer: skabelon til hver måned',
      description: 'Skabelon: hvert værktøj er én linje om måneden, sammenlignet med regnskabet. Du ser også, hvor meget af summen der er skøn.',
    },
    kind: 'Regnearksskabelon',
    points: ['1. En række pr. værktøj, også de gratis.', '3. Sig, hvor sikker du er.', '4. Regnskabet overskriver aldrig oversigten.'],
    related: [
      { kind: 'Case', title: 'Register over værktøjsudgifter og growth-dashboard', href: '/dk/work/tool-cost-ledger/' },
      { kind: 'Article', title: 'Hvad dine SaaS-værktøjer reelt koster', href: '/dk/insights/saas-tool-costs-ledger-growth-dashboard/' },
      { kind: 'Problem', title: 'Ingen stoler på tallet', href: '/dk/solutions/nobody-trusts-the-number/' },
    ],
  },
});
