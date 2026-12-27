# Test av synlighet i AI-søk

Et ark med 30 spørsmål som kan gjentas, en metode for å telle henvisninger og besøk og en månedlig logg. Testen spør om en kjøper finner et underbygd svar på nettstedet ditt på en oppgave som må løses.

Filer i dette settet:

| Fil | Hva den er til |
|---|---|
| `test-set-30-questions.csv` | 30 maler for spørsmål i seks grupper, med oppdiktede eksempler |
| `monthly-run-log-template.csv` | Én rad per kjøring, rå observasjoner |
| `monthly-summary-template.csv` | Én rad per søkemotor og måned, tall og neste endring |

## 1. Sett sammen de 30 spørsmålene dine

Seks grupper med fem spørsmål i hver. Hver gruppe er en egen hensikt hos kjøperen, så en framgang i én ikke skjuler et fall i en annen.

| Gruppe | Kjøperen spør | Side som bør svare |
|---|---|---|
| Problem | «Hvorfor skjer dette hos oss?» | Artikkel om problemet eller prosjekt |
| Kategori | «Hva er dette, og hvordan ser det bra ut?» | Definisjoner og sjekklister |
| Slik gjør du det | «Hvordan løser jeg oppgaven?» | Veiledninger og oppslagssider |
| Vurdering | «Hva skal jeg se etter, og når trenger jeg hjelp?» | Kjøpsguide, side om omfang |
| Sammenligning | «Dette eller det?» | Sammenligninger og hjelp til valget |
| Merkevare | «Hvem er dere, og passer dere for oss?» | Om oss, tjenester, integrasjoner |

Fyll ut `{plassholderne}` med dine egne begreper. Skriv spørsmålet slik en kjøper ville tastet det, ikke slik markedssiden din ville sagt det. Noter i `fakta_i_svaret` to eller tre fakta fra din egen side som et riktig svar må inneholde. Uten dem kan du ikke vurdere om svaret er riktig etterpå. Gi hvert spørsmål en ansvarlig: den som retter siden når svaret er feil.

Frys settet. Endre et spørsmål bare ved å legge til en ny ID, så månedene kan sammenlignes.

## 2. Bestem kjøringen før du begynner

En kjøring er ett spørsmål til én søkemotor på én dato i en ny økt.

- Bruk en ny økt uten minne og egne instruksjoner der søkemotoren tillater det. Noter om nettsøk var på.
- Noter navnet og modusen til søkemotoren i `modus_og_innstillinger`. En annen modus teller som en annen søkemotor.
- Still hvert spørsmål like mange ganger i hver søkemotor. Tre er et rimelig minimum, fordi svarene varierer. Med 30 spørsmål og tre kjøringer har du 90 kjøringer per søkemotor i måneden.
- Lagre hele svaret og lenkene. Alt under telles fra den lagrede teksten, ikke etter hukommelsen.

## 3. Hva som teller

Bestem disse definisjonene én gang og skriv dem i loggen. Ikke endre dem midt i serien.

| Begrep | Teller når |
|---|---|
| **Omtale** | Svaret nevner merkevaren, produktet eller domenet ditt i teksten |
| **Brukbar lenke** | Svaret lenker til en side på domenet ditt som åpnes, og som er siden svaret handler om |
| **Riktig kildehenvisning** | En brukbar lenke, og det svaret tillegger den, står på den siden |
| **Riktig svar** | Svaret inneholder `fakta_i_svaret` for spørsmålet og påstår ingenting som siden din motsier |

En omtale uten lenke er en omtale. En lenke der påstanden ikke står på siden, teller bare som en brukbar lenke. Noter det, og rett siden eller oppbygningen.

## 4. Tell

For hver søkemotor og måned, fra loggen:

- Andel med omtale = kjøringer med omtale ÷ kjøringer.
- Andel med eget domene = kjøringer som viser til domenet ditt ÷ kjøringer.
- Andel med riktig kildehenvisning = kjøringer med riktig kildehenvisning ÷ kjøringer.
- Andel med riktig svar = kjøringer med riktig svar ÷ kjøringer.

Oppgi også alle fire som antall (for eksempel «12 av 90»), så man ser hvor lite grunnlaget er. Ikke slå flere søkemotorer sammen til ett tall. Ikke sammenlign en måned med andre spørsmål eller et annet antall kjøringer.

## 5. Besøk

Henvisninger er det en søkemotor sier. Besøk er det analyseverktøyet ditt ser. Hold dem i hver sin kolonne og les dem side om side.

1. Finn i analyseverktøyet øktene som kom fra en av søkemotorene du testet. De nøyaktige domenenavnene står i din egen rapport over henvisninger.
2. Ta landingssidene for de øktene og sammenlign dem med sidene henvisningene peker på.
3. Noter for de øktene det neste steget du allerede måler, for eksempel et sendt skjema eller en booking.
4. Skriv de tre tallene i `monthly-summary-template.csv`: `okter_fra_ai`, `viktigste_landingsside`, `neste_steg_fra_ai`.

Se på antall besøk som et minimum. Et svar kan være nok uten et klikk, og et klikk kan komme uten henvisning. En side som ofte nevnes og sjelden besøkes, er et annet problem enn en side som besøkes og aldri nevnes.

## 6. Gjør tellingen om til én endring

Velg hver måned den endringen dataene taler for. Ikke gjør fem.

| Du ser | Sjekk først |
|---|---|
| Merkevaren nevnes aldri i et spørsmål om Kategori | Finnes det en side der første setning forklarer begrepet? |
| Eget domene nevnt, men svaret er feil | Siden er uklar, eller den viktige opplysningen er gjemt. Flytt den opp og si den rett ut. |
| Riktig side, ingen henvisning | Kan den offentlige siden og den kanoniske adressen leses uten innlogging og skript? Stemmer de strukturerte dataene med det synlige innholdet? |
| En konkurrent nevnt og ikke du, i et spørsmål om Sammenligning | Kanskje mangler du en sammenligningsside. |
| Nevnt og besøkt, men ikke noe neste steg | Siden svarer og fører ingen steder. Det er et problem med siden. |

Skriv endringen i `endring_siden_forrige_maaned`. Still de samme 30 spørsmålene neste måned, og sammenlign likt med likt.

## 7. Den månedlige loggen

1. Still de 30 spørsmålene i hver søkemotor, tre kjøringer hver. Lagre svarene.
2. Fyll ut én rad per kjøring i `monthly-run-log-template.csv`.
3. Fyll ut én rad per søkemotor i `monthly-summary-template.csv`.
4. Gå gjennom de fem sjekkene i del 6 med hullene for måneden.
5. Velg én endring. Noter den og publiser den.
6. Gjenta neste måned. Legg til spørsmål først når settet har gått noen måneder.

Eksempelradene bruker oppdiktede søkemotorer, et oppdiktet firma og oppdiktede tall. De viser formatet og ingenting om hvordan en ekte søkemotor oppfører seg. Slett dem før du begynner.

---

Skal jeg bygge settet og kjøre det på sidene dine? Book en samtale på wojciech.io/contact.
