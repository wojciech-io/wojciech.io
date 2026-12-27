# Sjekk veien fra skjema til CRM

En sjekkliste med 15 punkter for ett skjema om gangen. Den viser om en henvendelse fra nettstedet når salg med riktig kilde, riktig ansvarlig og en frist som løper. Bruk den sammen med arket for testhenvendelser (`test-submission-sheet.csv`).

**Slik bruker du den.** Velg ett skjema. Gå gjennom de 15 punktene i rekkefølge. Merk hvert som Bestått, Feil eller Ikke aktuelt, og skriv hva du så, ikke hva du tror systemet gjør. Send så en testhenvendelse og fyll ut én rad i arket. Gjenta med neste skjema.

**Stoppregel.** En Feil i punkt 7, 8, 12 eller 15 betyr at leads kan gå tapt eller bli liggende uten ansvarlig. Rett det før alt annet.

---

## 1. Felter

**1. Hvert felt i skjemaet hører til ett felt i CRM.**
Bestått hvis det finnes en skriftlig tabell med skjemafelt, objekt i CRM, felt i CRM og type. Feil: et felt som «havner et sted», uten at noen kan si hvor.

**2. Påkrevd betyr påkrevd på begge sider.**
Bestått hvis et påkrevd felt i skjemaet aldri kommer tomt fram i CRM, eller kommer med en synlig standardverdi som «ikke oppgitt». Feil: en tom verdi som salg leser som «ikke spurt».

**3. Fritekst lander der et menneske leser den.**
Bestått hvis meldingen, valget «annet» og alle lange svar ligger i et felt som er synlig på posten og ikke kuttet. Feil: ønsket finnes bare i et varsel på e-post.

## 2. Kilde og UTM

**4. UTM-verdiene fra første besøk er lagret på posten.**
Bestått hvis source, medium, campaign, content og term lagres når den besøkende kommer første gang, følger med leadet og ikke skrives over av et senere besøk. Feil: hvert lead sier «direct» eller har kilden fra det siste klikket før skjemaet.

**5. Posten sier hvilket skjema og hvilken side.**
Bestått hvis skjemaets ID og adressen til siden er lagret med leadet. Feil: tre skjemaer som gir leads man ikke kan skille fra hverandre.

**6. Samtykket er lagret som verdi og med tidspunkt.**
Bestått hvis svaret om samtykke og tidspunktet for det ligger på posten. Feil: en avkrysningsboks som finnes i skjemaet og ingen andre steder.

## 3. Ansvarlig

**7. En skriftlig regel avgjør hvem som er ansvarlig.**
Bestått hvis du kan si regelen for hvert skjema i én setning (etter region, segment, produkt eller på omgang) og CRM følger den. Feil: leadet går til den som ser det først.

**8. En reserve tar det ingen regel passer på.**
Bestått hvis en henvendelse ingen regel passer på, går til en person eller en kø noen ser på hver dag. Feil: en visning med «ikke tildelt» som ingen åpner.

**9. Varselet når den ansvarlige der vedkommende jobber.**
Bestått hvis varselet lander i verktøyet den ansvarlige uansett har åpent (oppgave i CRM, chattekanal, varsel på telefonen), med lenke til posten. Feil: en e-post til en felles innboks.

## 4. Svarfrist

**10. Hvert skjema har en svarfrist, og posten holder tiden.**
Bestått hvis fristen for hvert skjema er skrevet ned og CRM lagrer «sendt den» og «første svar den». Feil: et løfte på nettstedet uten et felt som måler det.

**11. En brutt frist varsler en leder eller en stedfortreder.**
Bestått hvis et lead over fristen utløser et varsel til en leder eller en stedfortreder. Feil: en rapport noen burde se på om mandagen.

## 5. Post

**12. En ny henvendelse knyttes til personen eller firmaet som allerede finnes.**
Bestått hvis to henvendelser fra samme e-post gir én kontakt og den andre vises som ny aktivitet. Feil: to kontakter, eller en ny henvendelse som stille skrev over den første.

**13. Posten er nok til å handle på, og bekreftelsen stemmer.**
Bestått hvis den ansvarlige ser hvem som spurte, hva de spurte om, fra hvilken side og hva som skjer videre, uten å åpne et annet verktøy, og hvis bekreftelsen til avsenderen stemmer med det fordelingen faktisk gjør. Feil: «vi svarer innen én dag» på et skjema som havner i en kø uten frist.

**14. Målingen utløses én gang per henvendelse.**
Bestått hvis én henvendelse gir ett konverteringsevent med skjemaets ID. Feil: null eventer (annonseblokkering, ødelagt trigger) eller to (takkesiden lastet på nytt).

## 6. Test

**15. Etter hver endring sendes en testhenvendelse, og resultatet noteres.**
Bestått hvis enhver endring i skjemaet, koblingen til CRM eller regelen følges av en testhenvendelse som noteres i arket, og hvert skjema testes på nytt med faste mellomrom. Feil: du får vite om feilen fordi en mulig kunde nevner den.

---

## Resultat

| Resultat | Hva det betyr |
|---|---|
| Alle 15 bestått | Veien kan følges. Fortsett å teste med faste mellomrom. |
| Bare Feil i 1 til 6, 9, 10, 11, 13, 14 | Leads kommer fram og har en ansvarlig, men du mister sammenheng eller kan ikke måle. Rett i listens rekkefølge. |
| Feil i 7, 8, 12 eller 15 | Leads kan gå tapt eller bli doble. Stopp annet arbeid på dette skjemaet. |

Behold alltid disse tre tilfellene i testen. De treffer stedene der overleveringen lettest ryker.

1. **Ren henvendelse** med UTM-parametere i adressen.
2. **Uten UTM, besøkende som kommer tilbake** med samme e-post som en eksisterende kontakt.
3. **Ingen regel passer**, for eksempel en region eller et segment reglene dine ikke dekker.

## Arket for testhenvendelser

`test-submission-sheet.csv` har én rad per test. Kolonner:

| Kolonne | Hva du skriver |
|---|---|
| `test_id` | Et løpenummer |
| `dato`, `tester` | Når, og hvem som testet |
| `skjema`, `side` | Hvilket skjema, på hvilken side |
| `testtilfelle` | Ren, tilbake uten UTM, ingen regel passer, lang fritekst, utenfor arbeidstid |
| `sendt_epost`, `utm_*` | Testadressen og UTM-verdiene du satte i adressen |
| `forventet_ansvarlig`, `faktisk_ansvarlig` | Ifølge regelen, og ifølge CRM |
| `crm_post` | Lenke til eller ID på posten henvendelsen opprettet eller endret |
| `utm_i_crm`, `samtykke_i_crm` | Ja eller nei, etter at du har lest posten |
| `minutter_til_post`, `minutter_til_varsel` | Målt med klokke, ikke anslått |
| `bekreftelse_stemmer` | Ja eller nei |
| `antall_eventer` | Lest av i tag-debuggeren eller eventloggen |
| `dublett_opprettet` | Ja eller nei |
| `resultat` | Bestått, Feil |
| `hvem_retter`, `notater` | Hvem som retter det, og hva du så |

Eksempelradene bruker et oppdiktet skjema og adresser på example.test. Slett dem før du begynner.

Bruk testadresser du selv styrer, og rydd bort testpostene etterpå, så de ikke havner i rapportene.

---

Skal jeg kjøre dette på systemet ditt? Book en samtale på wojciech.io/contact.
