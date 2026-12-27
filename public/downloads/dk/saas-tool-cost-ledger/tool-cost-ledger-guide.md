# Oversigt over udgifter til SaaS: guiden

En oversigt over alle de softwareværktøjer, en virksomhed betaler for, med ét månedligt tal pr. værktøj og en sammenligning med regnskabet en gang om måneden. Den svarer på to spørgsmål: hvad koster vores software om måneden, og hvilke linjer kan ingen forklare? Projektmappen (`saas-tool-cost-ledger.xlsx`) regner. CSV-filen (`tool-cost-ledger-sample.csv`) har de samme eksempelrækker til værktøjer, der ikke læser formler.

Alle værktøjer, ansvarlige og beløb i filerne er opdigtede.

---

## Reglerne

**1. En række pr. værktøj, også de gratis.**
En gratis plan med en grænse er en udgift, der endnu ikke er kommet. Står den ikke på listen, opdager ingen, hvornår den begynder at koste.

**2. Skriv prisen, som du betaler den.**
Beløb, valuta, periode (måned, år eller engangs) og pr. (samlet eller pr. bruger). Projektmappen gør det til et månedligt tal i euro: en årspris delt med tolv, en pris pr. bruger gange brugere, fremmed valuta gange kursen. Skriv kursen i rækken, så du kan se, hvilken der blev brugt til hvert tal.

**3. Sig, hvor sikker du er.**
Udgiftstypen er Fast (står på en faktura), Skøn (efter forbrug eller hukommelse), Ukendt (ingen har fundet fakturaen), Gratis, Gebyr eller Opsagt. Et ukendt beløb bliver ved med at være markeret som ukendt. Skriv aldrig et nul for at få summen til at se færdig ud.

**4. Regnskabet overskriver aldrig oversigten.**
Kopiér en gang om måneden det, hvert værktøj kostede ifølge regnskabet, ind i kolonnen for bogført. Sammenligningen viser, hvilke linjer der stemmer inden for tolerancen i arket Indstillinger, og hvilke der skal forklares. Ret først oversigten, når et menneske har set på forskellen og kender grunden: flere brugere, en ny pris, en sen faktura, et værktøj, ingen har opsagt.

**5. Hver linje, der ikke stemmer, får et næste skridt.**
Behold, gennemgå, drop, byg selv (erstat det med noget eget) eller opsagt. En linje markeret til at droppe bliver stående, til den sidste faktura er bogført, og bliver så opsagt.

**6. Én ansvarlig rolle pr. værktøj.**
Skriv rollen, ikke personen. Så overlever arket, at folk skifter job.

**7. Tæl skønnene, før du stoler på summen.**
Arket Overblik viser, hvor stor en andel af den månedlige udgift der er bekræftet med faktura. Er halvdelen af summen skøn, er summen et interval.

---

## Arkene

| Ark | Hvad det indeholder |
|---|---|
| Vejledning | Reglerne ovenfor, kort |
| Værktøjer | En række pr. værktøj, med formler for månedlig udgift, forskel og sammenligning |
| Områder | Månedlig udgift, antal værktøjer, skøn og linjer, der skal forklares, pr. område |
| Overblik | Udgift pr. måned og år, bekræftet andel, linjer der skal forklares, værktøjer at droppe, ukendte beløb |
| Indstillinger | Basisvaluta og tolerance for sammenligningen |

## Kolonner i arket Værktøjer

| Kolonne | Hvad der står i den |
|---|---|
| Værktøj | Produktets navn |
| Område | Hvad det er til: salg, design, analytics, support og så videre |
| Ansvarlig | Den rolle, der bestemmer over det |
| Status | Behold, Gennemgå, Drop, Byg selv, Opsagt |
| Udgiftstype | Fast, Skøn, Ukendt, Gratis, Gebyr, Opsagt |
| Beløb, Valuta, Periode, Pr., Brugere | Prisen, som du betaler den |
| Kurs til EUR | Kursen i denne række |
| Månedlig udgift, EUR | Formel |
| Bogført sidste måned, EUR | Fra regnskabet |
| Forskel, EUR | Formel: bogført minus månedlig udgift |
| Sammenligning | Formel: Stemmer, Skal forklares, Ikke bogført eller Afsluttet |
| Nytte 1 til 5 | Hvor meget teamet ville savne det |
| Overlapper med | Det værktøj, der løser samme opgave |
| Næste skridt | Én linje |

## Trinene hver måned

1. Eksportér det, hvert værktøj kostede sidste måned ifølge regnskabet.
2. Sæt beløbene ind i kolonnen for bogført. Ændr ikke andet endnu.
3. Filtrér Sammenligning på “Skal forklares”. Spørg hver ansvarlig om grunden.
4. Ret først rækken, når grunden er kendt. Skriv den i Næste skridt.
5. Tilføj ethvert værktøj, der er i regnskabet og ikke i oversigten, også selv om det endnu ikke har en ansvarlig.
6. Se på Nytte og Overlapper med en gang i kvartalet. Dér finder du de værktøjer, du kan undvære.

Skabelon af Wojciech Luszczynski, wojciech.io.
