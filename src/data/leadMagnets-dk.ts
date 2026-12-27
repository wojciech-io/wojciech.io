// The five downloads in Danish. Slugs, pictures, dates and the gate come from leadMagnets.ts; only the words
// and the links are here. The files are in public/downloads/dk/. Rules: see leadMagnets.ts.
import { magnetsInLanguage } from './leadMagnets';

export const LEAD_MAGNETS_DK = magnetsInLanguage('dk', '2026-12-27', {
  'form-to-crm-handoff-audit': {
    title: 'Tjek vejen fra formular til CRM',
    inShort: 'En tjekliste med 15 punkter og et ark til testhenvendelser. De viser, om en henvendelse fra websitet når CRM med kilde, en ansvarlig og en svarfrist, der løber. Én formular tager en eftermiddag.',
    gets: [
      'En tjekliste med 15 punkter i seks grupper: felter, kilde og UTM, ansvarlig, svarfrist, post og test. Hvert punkt siger, hvornår det er bestået, og hvordan en fejl ser ud.',
      'Fire punkter er stoppunkter, fordi en fejl der kan betyde tabte leads. Så ved du, hvad der skal rettes først.',
      'Et ark med en række pr. test, også med de felter, næsten ingen tjekker: UTM fra første besøg, samtykke, målt tid til den ansvarlige får besked, antal events.',
      'Testtilfælde til de svage steder: en besøgende, der vender tilbage uden UTM, et lead, som ingen regel passer på, en meget lang besked.',
      'Eksempelrækker med opdigtede data, så du kan se et udfyldt ark, før du går i gang.',
    ],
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
    sample: {
      heading: 'Tre af de fire stoppunkter',
      items: [
        { t: '7. En skriftlig regel afgør, hvem der er ansvarlig.', d: 'Bestået, hvis du kan sige reglen for hver formular i én sætning, og CRM følger den. Fejl: leadet går til den, der ser det først.' },
        { t: '8. En reserve tager det, som ingen regel passer på.', d: 'Bestået, hvis en henvendelse, som ingen regel passer på, går til en person eller en kø, nogen ser på hver dag. Fejl: en visning med “ikke tildelt”, som ingen åbner.' },
        { t: '12. En ny henvendelse knyttes til den person eller virksomhed, der allerede findes.', d: 'Bestået, hvis to henvendelser fra samme e-mail giver én kontakt. Fejl: to kontakter, eller en anden henvendelse, der stille overskrev den første.' },
      ],
    },
    related: [
      { kind: 'Case', title: 'Overlevering fra formular til CRM', href: '/dk/work/form-to-crm-handoff/' },
      { kind: 'Problem', title: 'Leads bliver kolde efter første opkald', href: '/dk/solutions/leads-go-cold/' },
      { kind: 'Article', title: 'Dit CRM er en dyr adressebog', href: '/dk/insights/b2b-crm-revenue-operations-system-guide/' },
    ],
  },
  'review-gate-for-ai-crm-writes': {
    title: 'Godkendelse af AI, der skriver i dit CRM',
    inShort: 'Ti regler, et skema til skriveforslag og en kontrolprompt. AI ændrer intet i dit CRM, før et menneske har godkendt én bestemt version. Lavet til agenter, der forbereder ændringer af leads og møder.',
    gets: [
      'En side med ti regler: ét sted at skrive fra, et belæg for hvert felt, en godkendelse af én version og en skrivning, der trygt kan gentages.',
      'Et JSON Schema til forslaget. Det afviser et felt med en værdi og uden belæg og et påstået udsagn fra køberen, som sælgeren kom med.',
      'Et gyldigt eksempel på et forslag til en opdigtet henvendelse, med hullerne og de spørgsmål, der fylder dem.',
      'En kontrolprompt, der sammenligner et forslag med kilden og melder enhver instruktion, der er gemt i teksten.',
      'En tabel over det, din skrivetjeneste bør tjekke i koden, og en testplan i lag: fra scripts til en pilot under opsyn.',
    ],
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
    sample: {
      heading: 'Tre af de ti regler',
      items: [
        { t: '2. Ét sted at skrive fra.', d: 'Kun én funktion skriver i CRM. Den tager imod et godkendt forslag og intet andet.' },
        { t: '4. Hver værdi skal have et belæg.', d: 'Hvert udfyldt felt har et ordret citat fra kilden. Kan du ikke pege på et, forbliver feltet tomt.' },
        { t: '8. En godkendelse gælder én version og én handling.', d: 'Den, der kontrollerer, godkender version N til ét bestemt mål. Enhver ændring giver version N+1, som kræver en ny godkendelse.' },
      ],
    },
    related: [
      { kind: 'Article', title: 'Claude Duet: hvornår den spørger om lov', href: '/dk/insights/claude-duet-consent-boundary/' },
      { kind: 'Problem', title: 'Få styr på CRM\'et uden at starte forfra', href: '/dk/solutions/crm-is-a-mess/' },
      { kind: 'Article', title: 'Derfor slår CRM først prompts først, når AI skal i brug', href: '/dk/insights/crm-first-ai-adoption/' },
    ],
  },
  'ai-search-visibility-test-set': {
    title: 'Test af synlighed i AI-søgning',
    inShort: 'Et ark med 30 spørgsmål, købere stiller, og en metode til at tælle. De viser, om AI-svar henviser til den rigtige side på dit website, og om det giver besøg. Gentag testen hver måned, og ændr kun én ting ad gangen.',
    gets: [
      '30 skabeloner til spørgsmål i seks grupper (problem, kategori, sådan gør du, vurdering, sammenligning, brand), så en fremgang i én ikke skjuler et fald i en anden.',
      'Definitioner af kørsel, omtale, brugbart link, korrekt kildehenvisning og korrekt svar, så to personer tæller ens.',
      'En metode, der stiller henvisninger i AI-svar ved siden af de besøg og næste skridt, din analytics allerede måler, uden at blande dem.',
      'En månedlig log og et oversigtsark med eksempelrækker fra en opdigtet virksomhed.',
      'En tabel: hvad du ser, og hvad du tjekker først. Den dækker en uklar side, en oplysning, der er gemt for langt nede, en manglende sammenligningsside og en offentlig adresse, der ikke kan læses.',
    ],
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
    sample: {
      heading: 'Sådan tæller sættet et svar',
      items: [
        { t: 'Omtale', d: 'Svaret nævner dit brand, dit produkt eller dit domæne i teksten. En omtale uden link er kun en omtale.' },
        { t: 'Korrekt kildehenvisning', d: 'Svaret linker til en side på dit domæne, der virker, og det, svaret tillægger siden, står der faktisk.' },
        { t: 'Korrekt svar', d: 'Svaret indeholder de fakta, du har noteret for spørgsmålet, og påstår intet, som din side modsiger.' },
      ],
    },
    related: [
      { kind: 'Article', title: 'AI-agenter er ved at blive dine kunder', href: '/dk/insights/agentic-visibility-ai-agents-as-customers/' },
      { kind: 'Service', title: 'Marketing, der kan ses i pipelinen', href: '/dk/marketing/' },
      { kind: 'Problem', title: 'Ingen stoler på tallet', href: '/dk/solutions/nobody-trusts-the-number/' },
    ],
  },
  'wordpress-migration-checklist': {
    title: 'Tjekliste til at forlade WordPress',
    inShort: 'En tjekliste med 20 punkter og en skabelon til omdirigeringer, så en virksomheds website kan flyttes fra WordPress uden at miste søgetrafik, indhold eller samtykker. Begynd uger før domænet skifter, og gå listen igennem igen dagen før.',
    gets: [
      'En tjekliste med 20 punkter i seks grupper: oversigt, omdirigeringer, indhold, samtykke og måling, udgivelse og tilbagerulning, domæneskift. Hvert punkt siger, hvornår det er bestået, og hvordan en fejl ser ud.',
      'Fem stoppunkter. En fejl i et af dem kan koste trafik, indhold eller samtykker på flyttedagen, så domænet skifter først, når de er bestået.',
      'En skabelon til omdirigeringer med en række pr. gammel adresse: data, beslutning, mål, statuskode og to testkolonner.',
      'Eksempelrækker fra et opdigtet website: en regel med mønster, en gammel plugin-omdirigering skåret ned til ét hop og en sammenlagt side, der dumpede den første test.',
      'Det, der ofte bliver glemt: gamle filadresser, som andre websites linker til, måling, der starter før samtykket, og redigeringsværktøjer, der ender i produktion.',
    ],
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
    sample: {
      heading: 'Tre af de tyve punkter',
      items: [
        { t: '1. Hver gammel adresse står på én liste.', d: 'Bestået, hvis ét ark har hver adresse, som det gamle website svarer på. Fejl: en liste kun fra sitemappet, hvor de fleste vedhæftninger og tags mangler.' },
        { t: '3. Hver adresse har en beslutning.', d: 'Bestået, hvis hver række siger behold, flyt, læg sammen eller fjern, med en grund. Fejl: “vi omdirigerer det hele til forsiden”.' },
        { t: '6. Hver omdirigering når en side, der virker, i ét hop.', d: 'Bestået, hvis en test følger hver regel og fejler ved en kæde, en løkke eller et mål, der ikke svarer 200. Fejl: en liste, der er tjekket med ti klik.' },
      ],
    },
    related: [
      { kind: 'Case', title: 'Migrering af website', href: '/dk/work/website-migration/' },
      { kind: 'Article', title: 'Fra WordPress til Astro med en editor, teamet kan bruge', href: '/dk/insights/wordpress-to-astro-workers-visual-editor/' },
      { kind: 'Article', title: 'Ny B2B-platform uden at miste pipeline', href: '/dk/insights/enterprise-website-replatform-without-losing-pipeline/' },
    ],
  },
  'saas-tool-cost-ledger': {
    title: 'Oversigt over udgifter til SaaS',
    inShort: 'Et ark, der gør hvert betalt værktøj til én linje om måneden og sammenligner den med regnskabet en gang om måneden. Du ser det samlede beløb pr. måned, hvor meget der er skøn, og hvilke linjer ingen kan forklare.',
    gets: [
      'En projektmappe med fem ark: vejledning, værktøjer, områder, overblik og indstillinger. Formler gør årspriser, priser pr. bruger og fremmed valuta til ét månedligt tal.',
      'En kolonne, der sammenligner hver linje med regnskabet og markerer dem, der afviger mere end din tolerance.',
      'Et overblik med udgift pr. måned og år, den andel, der er bekræftet med faktura, de linjer, der skal forklares, og de beløb, ingen kender.',
      'En guide med syv regler, forklarede kolonner og seks trin til hver måned.',
      'Tolv opdigtede værktøjer som eksempel, blandt andet en dublet, et skøn, et ukendt beløb og en gratis plan med en grænse.',
    ],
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
    sample: {
      heading: 'Tre af de syv regler',
      items: [
        { t: '1. En række pr. værktøj, også de gratis.', d: 'En gratis plan med en grænse er en udgift, der endnu ikke er kommet. Står den ikke på listen, opdager ingen, hvornår den begynder at koste.' },
        { t: '3. Sig, hvor sikker du er.', d: 'Et ukendt beløb bliver ved med at være markeret som ukendt. Skriv aldrig et nul for at få summen til at se færdig ud.' },
        { t: '4. Regnskabet overskriver aldrig oversigten.', d: 'Ret først oversigten, når et menneske har set på forskellen og kender grunden: flere brugere, en ny pris, en sen faktura.' },
      ],
    },
    related: [
      { kind: 'Case', title: 'Register over værktøjsudgifter og growth-dashboard', href: '/dk/work/tool-cost-ledger/' },
      { kind: 'Article', title: 'Hvad dine SaaS-værktøjer reelt koster', href: '/dk/insights/saas-tool-costs-ledger-growth-dashboard/' },
      { kind: 'Problem', title: 'Ingen stoler på tallet', href: '/dk/solutions/nobody-trusts-the-number/' },
    ],
  },
});
