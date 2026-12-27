// The five downloads in Norwegian. Slugs, pictures, dates and the gate come from leadMagnets.ts; only the words
// and the links are here. The files are in public/downloads/no/. Rules: see leadMagnets.ts.
import { magnetsInLanguage } from './leadMagnets';

export const LEAD_MAGNETS_NO = magnetsInLanguage('no', '2026-12-27', {
  'form-to-crm-handoff-audit': {
    title: 'Sjekk veien fra skjema til CRM',
    inShort: 'En sjekkliste med 15 punkter og et ark for testhenvendelser. De viser om en henvendelse fra nettstedet når CRM med kilde, en ansvarlig og en svarfrist som løper. Ett skjema tar en ettermiddag.',
    gets: [
      'En sjekkliste med 15 punkter i seks grupper: felter, kilde og UTM, ansvarlig, svarfrist, post og test. Hvert punkt sier når det er bestått, og hvordan en feil ser ut.',
      'Fire punkter er stoppunkter, fordi en feil der kan bety tapte leads. Da vet du hva som må rettes først.',
      'Et ark med én rad per test, også med feltene nesten ingen sjekker: UTM fra første besøk, samtykke, målt tid til den ansvarlige får beskjed, antall eventer.',
      'Testtilfeller for de svake stedene: en besøkende som kommer tilbake uten UTM, et lead ingen regel passer på, en veldig lang melding.',
      'Eksempelrader med oppdiktede data, så du ser et utfylt ark før du begynner.',
    ],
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
    sample: {
      heading: 'Tre av de fire stoppunktene',
      items: [
        { t: '7. En skriftlig regel avgjør hvem som er ansvarlig.', d: 'Bestått hvis du kan si regelen for hvert skjema i én setning og CRM følger den. Feil: leadet går til den som ser det først.' },
        { t: '8. En reserve tar det ingen regel passer på.', d: 'Bestått hvis en henvendelse ingen regel passer på, går til en person eller en kø noen ser på hver dag. Feil: en visning med «ikke tildelt» som ingen åpner.' },
        { t: '12. En ny henvendelse knyttes til personen eller firmaet som allerede finnes.', d: 'Bestått hvis to henvendelser fra samme e-post gir én kontakt. Feil: to kontakter, eller en ny henvendelse som stille skrev over den første.' },
      ],
    },
    related: [
      { kind: 'Case', title: 'Fra skjema til CRM', href: '/no/work/form-to-crm-handoff/' },
      { kind: 'Problem', title: 'Leads blir kalde etter den første samtalen', href: '/no/solutions/leads-go-cold/' },
      { kind: 'Article', title: 'CRM-et ditt er en dyr adressebok', href: '/no/insights/b2b-crm-revenue-operations-system-guide/' },
    ],
  },
  'review-gate-for-ai-crm-writes': {
    title: 'Godkjenning av AI som skriver i CRM-et ditt',
    inShort: 'Ti regler, et skjema for skriveforslag og en kontrollprompt. AI endrer ingenting i CRM-et før et menneske har godkjent én bestemt versjon. Laget for agenter som forbereder endringer i leads og møter.',
    gets: [
      'Én side med ti regler: ett sted å skrive fra, et belegg for hvert felt, en godkjenning av én versjon og en skriving som trygt kan gjentas.',
      'Et JSON Schema for forslaget. Det avviser et felt med verdi og uten belegg, og et påstått utsagn fra kjøperen som egentlig kom fra selgeren.',
      'Et gyldig eksempel på et forslag til en oppdiktet henvendelse, med hullene og spørsmålene som fyller dem.',
      'En kontrollprompt som sammenligner et forslag med kilden og melder fra om enhver instruksjon som er gjemt i teksten.',
      'En tabell over det skrivetjenesten din bør sjekke i koden, og en testplan i lag: fra skript til en pilot under oppsyn.',
    ],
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
    sample: {
      heading: 'Tre av de ti reglene',
      items: [
        { t: '2. Ett sted å skrive fra.', d: 'Bare én funksjon skriver i CRM. Den tar imot et godkjent forslag og ingenting annet.' },
        { t: '4. Hver verdi trenger et belegg.', d: 'Hvert utfylte felt har et ordrett sitat fra kilden. Kan du ikke peke på et, forblir feltet tomt.' },
        { t: '8. En godkjenning gjelder én versjon og én handling.', d: 'Den som kontrollerer, godkjenner versjon N for ett bestemt mål. Enhver endring gir versjon N+1, som krever en ny godkjenning.' },
      ],
    },
    related: [
      { kind: 'Article', title: 'Claude Duet: når den spør om lov', href: '/no/insights/claude-duet-consent-boundary/' },
      { kind: 'Problem', title: 'Rydd opp i CRM-et uten å begynne på nytt', href: '/no/solutions/crm-is-a-mess/' },
      { kind: 'Article', title: 'Derfor slår CRM først prompter først når AI tas i bruk', href: '/no/insights/crm-first-ai-adoption/' },
    ],
  },
  'ai-search-visibility-test-set': {
    title: 'Test av synlighet i AI-søk',
    inShort: 'Et ark med 30 spørsmål kjøpere stiller, og en metode for å telle. De viser om AI-svar viser til riktig side på nettstedet ditt, og om det gir besøk. Gjenta testen hver måned, og endre bare én ting om gangen.',
    gets: [
      '30 maler for spørsmål i seks grupper (problem, kategori, slik gjør du det, vurdering, sammenligning, merkevare), så en framgang i én ikke skjuler et fall i en annen.',
      'Definisjoner av kjøring, omtale, brukbar lenke, riktig kildehenvisning og riktig svar, så to personer teller likt.',
      'En metode som setter henvisninger i AI-svar ved siden av besøkene og de neste stegene analyseverktøyet ditt allerede måler, uten å blande dem.',
      'En månedlig logg og et oversiktsark med eksempelrader fra et oppdiktet firma.',
      'En tabell: hva du ser, og hva du sjekker først. Den dekker en uklar side, en opplysning som er gjemt for langt nede, en sammenligningsside som mangler, og en offentlig adresse som ikke kan leses.',
    ],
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
    sample: {
      heading: 'Slik teller settet et svar',
      items: [
        { t: 'Omtale', d: 'Svaret nevner merkevaren, produktet eller domenet ditt i teksten. En omtale uten lenke er bare en omtale.' },
        { t: 'Riktig kildehenvisning', d: 'Svaret lenker til en side på domenet ditt som virker, og det svaret tillegger siden, står der faktisk.' },
        { t: 'Riktig svar', d: 'Svaret inneholder faktaene du har notert for spørsmålet, og påstår ingenting som siden din motsier.' },
      ],
    },
    related: [
      { kind: 'Article', title: 'AI-agenter er i ferd med å bli kundene dine', href: '/no/insights/agentic-visibility-ai-agents-as-customers/' },
      { kind: 'Service', title: 'Markedsføring du ser i pipelinen', href: '/no/marketing/' },
      { kind: 'Problem', title: 'Ingen stoler på tallet', href: '/no/solutions/nobody-trusts-the-number/' },
    ],
  },
  'wordpress-migration-checklist': {
    title: 'Sjekkliste for å forlate WordPress',
    inShort: 'En sjekkliste med 20 punkter og en mal for omdirigeringer, så nettstedet til et firma kan flyttes fra WordPress uten å miste søketrafikk, innhold eller samtykker. Begynn uker før domenet byttes, og gå gjennom listen på nytt dagen før.',
    gets: [
      'En sjekkliste med 20 punkter i seks grupper: oversikt, omdirigeringer, innhold, samtykke og måling, utgivelse og tilbakerulling, domenebytte. Hvert punkt sier når det er bestått, og hvordan en feil ser ut.',
      'Fem stoppunkter. En feil i ett av dem kan koste trafikk, innhold eller samtykker på flyttedagen, så domenet byttes først når de er bestått.',
      'En mal for omdirigeringer med én rad per gammel adresse: data, beslutning, mål, statuskode og to testkolonner.',
      'Eksempelrader fra et oppdiktet nettsted: en regel med mønster, en gammel plugin-omdirigering kuttet til ett hopp og en sammenslått side som strøk i første test.',
      'Det som ofte blir glemt: gamle filadresser andre nettsteder lenker til, måling som starter før samtykket, og redigeringsverktøy som havner i produksjon.',
    ],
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
    sample: {
      heading: 'Tre av de tjue punktene',
      items: [
        { t: '1. Hver gamle adresse står på én liste.', d: 'Bestått hvis ett ark har hver adresse det gamle nettstedet svarer på. Feil: en liste bare fra nettstedskartet, der de fleste vedlegg og tagger mangler.' },
        { t: '3. Hver adresse har en beslutning.', d: 'Bestått hvis hver rad sier behold, flytt, slå sammen eller fjern, med en grunn. Feil: «vi omdirigerer alt til forsiden».' },
        { t: '6. Hver omdirigering når en side som virker, i ett hopp.', d: 'Bestått hvis en test følger hver regel og feiler ved en kjede, en løkke eller et mål som ikke svarer 200. Feil: en liste som er sjekket med ti klikk.' },
      ],
    },
    related: [
      { kind: 'Case', title: 'Flytting av nettsted', href: '/no/work/website-migration/' },
      { kind: 'Article', title: 'Fra WordPress til Astro med en editor teamet kan bruke', href: '/no/insights/wordpress-to-astro-workers-visual-editor/' },
      { kind: 'Article', title: 'Ny B2B-plattform uten å miste pipeline', href: '/no/insights/enterprise-website-replatform-without-losing-pipeline/' },
    ],
  },
  'saas-tool-cost-ledger': {
    title: 'Oversikt over SaaS-kostnader',
    inShort: 'Et regneark som gjør hvert betalte verktøy til én linje i måneden og sammenligner den med regnskapet en gang i måneden. Du ser summen per måned, hvor mye av den som er anslag, og hvilke linjer ingen kan forklare.',
    gets: [
      'En arbeidsbok med fem ark: veiledning, verktøy, områder, oversikt og innstillinger. Formler gjør årspriser, priser per bruker og fremmed valuta til ett månedlig tall.',
      'En kolonne som sammenligner hver linje med regnskapet og merker dem som avviker mer enn toleransen din.',
      'En oversikt med kostnad per måned og år, andelen som er bekreftet med faktura, linjene som må forklares, og beløpene ingen kjenner.',
      'En guide med sju regler, forklarte kolonner og seks steg for hver måned.',
      'Tolv oppdiktede verktøy som eksempel, blant annet en dublett, et anslag, et ukjent beløp og en gratisplan med en grense.',
    ],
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
    sample: {
      heading: 'Tre av de sju reglene',
      items: [
        { t: '1. Én rad per verktøy, også de gratis.', d: 'En gratisplan med en grense er en kostnad som ikke har kommet ennå. Står den ikke på listen, merker ingen når den begynner å koste.' },
        { t: '3. Si hvor sikker du er.', d: 'Et ukjent beløp forblir merket som ukjent. Skriv aldri en null for å få summen til å se komplett ut.' },
        { t: '4. Regnskapet skriver aldri over oversikten.', d: 'Rett oversikten først når et menneske har sett på avviket og vet grunnen: flere brukere, en ny pris, en sen faktura.' },
      ],
    },
    related: [
      { kind: 'Case', title: 'Kostnadsregister for verktøy og vekstdashboard', href: '/no/work/tool-cost-ledger/' },
      { kind: 'Article', title: 'Hva SaaS-verktøyene dine egentlig koster', href: '/no/insights/saas-tool-costs-ledger-growth-dashboard/' },
      { kind: 'Problem', title: 'Ingen stoler på tallet', href: '/no/solutions/nobody-trusts-the-number/' },
    ],
  },
});
