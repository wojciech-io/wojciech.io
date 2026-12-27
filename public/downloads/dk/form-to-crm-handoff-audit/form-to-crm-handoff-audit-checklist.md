# Tjek vejen fra formular til CRM

En tjekliste med 15 punkter til én formular ad gangen. Den viser, om en henvendelse fra websitet når salget med den rigtige kilde, den rigtige ansvarlige og en frist, der løber. Brug den sammen med arket til testhenvendelser (`test-submission-sheet.csv`).

**Sådan bruger du den.** Vælg én formular. Gå de 15 punkter igennem i rækkefølge. Markér hvert som Bestået, Fejl eller Ikke relevant, og skriv, hvad du så, ikke hvad du tror, systemet gør. Send så en testhenvendelse, og udfyld en række i arket. Gentag med den næste formular.

**Stopregel.** En Fejl i punkt 7, 8, 12 eller 15 betyder, at leads kan gå tabt eller ligge uden ansvarlig. Ret det før alt andet.

---

## 1. Felter

**1. Hvert felt i formularen hører til ét felt i CRM.**
Bestået, hvis der findes en skriftlig tabel med formularfelt, objekt i CRM, felt i CRM og type. Fejl: et felt, der “ryger et eller andet sted hen”, uden at nogen kan sige hvor.

**2. Påkrævet betyder påkrævet på begge sider.**
Bestået, hvis et påkrævet felt i formularen aldrig kommer tomt frem i CRM eller kommer med en synlig standardværdi som “ikke oplyst”. Fejl: en tom værdi, som salget læser som “ikke spurgt”.

**3. Fritekst lander dér, hvor et menneske læser den.**
Bestået, hvis beskeden, valget “andet” og alle lange svar ligger i et felt, der er synligt på posten og ikke skåret af. Fejl: ønsket står kun i en besked på e-mail.

## 2. Kilde og UTM

**4. UTM-værdierne fra første besøg er gemt på posten.**
Bestået, hvis source, medium, campaign, content og term gemmes, når den besøgende kommer første gang, følger med leadet og ikke overskrives af et senere besøg. Fejl: hvert lead siger “direct” eller har kilden fra det sidste klik før formularen.

**5. Posten siger hvilken formular og hvilken side.**
Bestået, hvis formularens id og sidens adresse er gemt med leadet. Fejl: tre formularer, der giver leads, som ikke kan skelnes fra hinanden.

**6. Samtykket er gemt som værdi og med tidspunkt.**
Bestået, hvis svaret om samtykke og tidspunktet for det ligger på posten. Fejl: et afkrydsningsfelt, der findes i formularen og ingen andre steder.

## 3. Ansvarlig

**7. En skriftlig regel afgør, hvem der er ansvarlig.**
Bestået, hvis du kan sige reglen for hver formular i én sætning (efter region, segment, produkt eller på tur), og CRM følger den. Fejl: leadet går til den, der ser det først.

**8. En reserve tager det, som ingen regel passer på.**
Bestået, hvis en henvendelse, som ingen regel passer på, går til en person eller en kø, nogen ser på hver dag. Fejl: en visning med “ikke tildelt”, som ingen åbner.

**9. Beskeden når den ansvarlige dér, hvor vedkommende arbejder.**
Bestået, hvis beskeden lander i det værktøj, den ansvarlige alligevel har åbent (opgave i CRM, chatkanal, besked på telefonen), med link til posten. Fejl: en e-mail til en fælles indbakke.

## 4. Svarfrist

**10. Hver formular har en svarfrist, og posten holder tiden.**
Bestået, hvis fristen for hver formular er skrevet ned, og CRM gemmer “sendt den” og “første svar den”. Fejl: et løfte på websitet uden et felt, der måler det.

**11. En overskredet frist giver besked til en leder eller en afløser.**
Bestået, hvis et lead over fristen udløser besked til en leder eller en afløser. Fejl: en rapport, nogen burde se på om mandagen.

## 5. Post

**12. En ny henvendelse knyttes til den person eller virksomhed, der allerede findes.**
Bestået, hvis to henvendelser fra samme e-mail giver én kontakt, og den anden vises som ny aktivitet. Fejl: to kontakter, eller en anden henvendelse, der stille overskrev den første.

**13. Posten er nok til at handle på, og bekræftelsen passer.**
Bestået, hvis den ansvarlige kan se, hvem der spurgte, hvad de spurgte om, fra hvilken side, og hvad der sker bagefter, uden at åbne et andet værktøj, og hvis bekræftelsen til afsenderen passer med det, fordelingen faktisk gør. Fejl: “vi svarer inden for en dag” på en formular, der ender i en kø uden frist.

**14. Målingen udløses én gang pr. henvendelse.**
Bestået, hvis en henvendelse giver ét konverteringsevent med formularens id. Fejl: nul events (annonceblokering, defekt trigger) eller to (genindlæst takkeside).

## 6. Test

**15. Efter hver ændring sendes en testhenvendelse, og resultatet noteres.**
Bestået, hvis enhver ændring af formularen, koblingen til CRM eller reglen følges af en testhenvendelse, der er noteret i arket, og hver formular testes igen med faste mellemrum. Fejl: du hører om fejlen, fordi en mulig kunde nævner den.

---

## Resultat

| Resultat | Betydning |
|---|---|
| Alle 15 bestået | Vejen kan følges. Bliv ved med at teste med faste mellemrum. |
| Kun Fejl i 1 til 6, 9, 10, 11, 13, 14 | Leads når frem og har en ansvarlig, men du mister sammenhæng eller kan ikke måle. Ret i listens rækkefølge. |
| Fejl i 7, 8, 12 eller 15 | Leads kan gå tabt eller blive dobbelte. Stop andet arbejde på denne formular. |

Behold altid disse tre tilfælde i din test. De rammer de steder, hvor overleveringen lettest går i stykker.

1. **Ren henvendelse** med UTM-parametre i adressen.
2. **Uden UTM, tilbagevendende besøgende** med samme e-mail som en eksisterende kontakt.
3. **Ingen regel passer**, for eksempel en region eller et segment, dine regler ikke dækker.

## Arket til testhenvendelser

`test-submission-sheet.csv` har en række pr. test. Kolonner:

| Kolonne | Hvad du skriver |
|---|---|
| `test_id` | Et løbenummer |
| `dato`, `tester` | Hvornår, og hvem der testede |
| `formular`, `side` | Hvilken formular, på hvilken side |
| `testtilfaelde` | Ren, tilbage uden UTM, ingen regel passer, lang fritekst, uden for arbejdstid |
| `sendt_email`, `utm_*` | Testadressen og de UTM-værdier, du satte i adressen |
| `forventet_ansvarlig`, `faktisk_ansvarlig` | Ifølge reglen, og ifølge CRM |
| `crm_post` | Link til eller id på den post, henvendelsen oprettede eller ændrede |
| `utm_i_crm`, `samtykke_i_crm` | Ja eller nej, efter du har læst posten |
| `minutter_til_post`, `minutter_til_besked` | Målt med et ur, ikke skønnet |
| `bekraeftelse_passer` | Ja eller nej |
| `antal_events` | Aflæst i tag-debuggeren eller eventloggen |
| `dublet_oprettet` | Ja eller nej |
| `resultat` | Bestået, Fejl |
| `hvem_retter`, `noter` | Hvem der retter det, og hvad du så |

Eksempelrækkerne bruger en opdigtet formular og adresser på example.test. Slet dem, før du går i gang.

Brug testadresser, du selv styrer, og ryd testposterne op bagefter, så de ikke ender i rapporterne.

---

Skal jeg køre det på dit system? Book et opkald på wojciech.io/contact.
