# Test af synlighed i AI-søgning

Et ark med 30 spørgsmål, der kan gentages, en metode til at tælle henvisninger og besøg og en månedlig log. Testen spørger, om en køber finder et underbygget svar på dit website til en opgave, der skal løses.

Filer i dette sæt:

| Fil | Hvad den er til |
|---|---|
| `test-set-30-questions.csv` | 30 skabeloner til spørgsmål i seks grupper, med opdigtede eksempler |
| `monthly-run-log-template.csv` | En række pr. kørsel, rå observationer |
| `monthly-summary-template.csv` | En række pr. søgemaskine og måned, tal og den næste ændring |

## 1. Sæt dine 30 spørgsmål sammen

Seks grupper med fem spørgsmål i hver. Hver gruppe er en forskellig hensigt hos køberen, så en fremgang i én ikke skjuler et fald i en anden.

| Gruppe | Køberen spørger | Side, der bør svare |
|---|---|---|
| Problem | “Hvorfor sker det for os?” | Artikel om problemet eller projekt |
| Kategori | “Hvad er det, og hvordan ser det godt ud?” | Definitioner og tjeklister |
| Sådan gør du | “Hvordan løser jeg opgaven?” | Vejledninger og opslagssider |
| Vurdering | “Hvad skal jeg se efter, og hvornår har jeg brug for hjælp?” | Købsguide, side om omfang |
| Sammenligning | “Det ene eller det andet?” | Sammenligninger og hjælp til valget |
| Brand | “Hvem er I, og passer I til os?” | Om os, ydelser, integrationer |

Udfyld `{pladsholderne}` med dine egne begreber. Skriv spørgsmålet, som en køber ville taste det, ikke som din marketingside ville sige det. Notér i `fakta_i_svaret` to eller tre fakta fra din egen side, som et korrekt svar skal indeholde. Uden dem kan du ikke vurdere rigtigheden bagefter. Giv hvert spørgsmål en ansvarlig: den, der retter siden, når svaret er forkert.

Frys sættet. Ændr kun et spørgsmål ved at tilføje et nyt id, så månederne kan sammenlignes.

## 2. Fastlæg kørslen, før du begynder

En kørsel er ét spørgsmål til én søgemaskine på én dato i en ny session.

- Brug en ny session uden hukommelse og egne instruktioner, hvor søgemaskinen tillader det. Notér, om websøgning var slået til.
- Notér søgemaskinens navn og tilstand i `tilstand_og_indstillinger`. En anden tilstand tæller som en anden søgemaskine.
- Stil hvert spørgsmål lige mange gange i hver søgemaskine. Tre er et rimeligt minimum, fordi svarene svinger. Med 30 spørgsmål og tre kørsler har du 90 kørsler pr. søgemaskine om måneden.
- Gem hele svaret og dets links. Alt nedenfor tælles fra den gemte tekst, ikke efter hukommelsen.

## 3. Hvad der tæller

Beslut disse definitioner én gang, og skriv dem i din log. Lav dem ikke om midt i serien.

| Begreb | Tæller, når |
|---|---|
| **Omtale** | Svaret nævner dit brand, dit produkt eller dit domæne i teksten |
| **Brugbart link** | Svaret linker til en side på dit domæne, der åbner, og som er den side, svaret handler om |
| **Korrekt kildehenvisning** | Et brugbart link, og det, svaret tillægger det, står på den side |
| **Korrekt svar** | Svaret indeholder `fakta_i_svaret` for spørgsmålet og påstår intet, som din side modsiger |

En omtale uden link er en omtale. Et link, hvis påstand ikke står på siden, tæller kun som et brugbart link. Notér det, og ret siden eller dens opbygning.

## 4. Tæl

For hver søgemaskine og måned, ud fra loggen:

- Andel med omtale = kørsler med omtale ÷ kørsler.
- Andel med eget domæne = kørsler, der henviser til dit domæne ÷ kørsler.
- Andel med korrekt kildehenvisning = kørsler med korrekt kildehenvisning ÷ kørsler.
- Andel med korrekt svar = kørsler med korrekt svar ÷ kørsler.

Angiv også alle fire som antal (for eksempel “12 af 90”), så man kan se, hvor lille grundlaget er. Læg ikke flere søgemaskiner sammen til ét tal. Sammenlign ikke en måned med andre spørgsmål eller et andet antal kørsler.

## 5. Besøg

Henvisninger er det, en søgemaskine siger. Besøg er det, din analytics ser. Hold dem i hver sin kolonne, og læs dem side om side.

1. Find i din analytics de sessioner, der kom fra en af de testede søgemaskiner. De præcise domænenavne står i din egen rapport over henvisninger.
2. Tag landingssiderne for de sessioner, og sammenlign dem med de sider, henvisningerne peger på.
3. Notér for de sessioner det næste skridt, du allerede måler, for eksempel en sendt formular eller en booking.
4. Skriv de tre tal i `monthly-summary-template.csv`: `sessioner_fra_ai`, `vigtigste_landingsside`, `naeste_skridt_fra_ai`.

Se antallet af besøg som et minimum. Et svar kan være nok uden et klik, og et klik kan komme uden henvisning. En side, der ofte nævnes og sjældent besøges, er et andet problem end en side, der besøges og aldrig nævnes.

## 6. Gør optællingen til én ændring

Vælg hver måned den ændring, tallene taler for. Lav ikke fem.

| Du ser | Tjek først |
|---|---|
| Brandet nævnes aldrig i et spørgsmål om Kategori | Findes der en side, hvis første sætning forklarer begrebet? |
| Eget domæne nævnt, men svaret er forkert | Siden er uklar, eller den vigtige oplysning er gemt. Flyt den op, og sig den ligeud. |
| Rigtig side, ingen henvisning | Kan den offentlige side og dens kanoniske adresse læses uden login og script? Passer de strukturerede data til det synlige indhold? |
| En konkurrent nævnt og du ikke, i et spørgsmål om Sammenligning | Måske mangler du en sammenligningsside. |
| Nævnt og besøgt, men intet næste skridt | Siden svarer og fører ingen steder hen. Det er et problem med siden. |

Skriv ændringen i `aendring_siden_sidste_maaned`. Stil de samme 30 spørgsmål næste måned, og sammenlign lige med lige.

## 7. Den månedlige log

1. Stil de 30 spørgsmål i hver søgemaskine, tre kørsler hver. Gem svarene.
2. Udfyld en række pr. kørsel i `monthly-run-log-template.csv`.
3. Udfyld en række pr. søgemaskine i `monthly-summary-template.csv`.
4. Gå de fem tjek i afsnit 6 igennem med månedens huller.
5. Vælg én ændring. Notér den, og udgiv den.
6. Gentag næste måned. Tilføj først spørgsmål, når sættet har kørt et par måneder.

Eksempelrækkerne bruger opdigtede søgemaskiner, en opdigtet virksomhed og opdigtede tal. De viser formatet og intet om, hvordan en rigtig søgemaskine opfører sig. Slet dem, før du går i gang.

---

Skal jeg bygge sættet og køre det på dine sider? Book et opkald på wojciech.io/contact.
