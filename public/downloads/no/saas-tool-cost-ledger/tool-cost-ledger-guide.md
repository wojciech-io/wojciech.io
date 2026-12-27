# Oversikt over SaaS-kostnader: guiden

En oversikt over alle programvareverktøy et firma betaler for, med ett månedlig tall per verktøy og en sammenligning med regnskapet en gang i måneden. Den svarer på to spørsmål: hva koster programvaren vår i måneden, og hvilke linjer kan ingen forklare? Arbeidsboken (`saas-tool-cost-ledger.xlsx`) regner. CSV-filen (`tool-cost-ledger-sample.csv`) har de samme eksempelradene for verktøy som ikke leser formler.

Alle verktøy, ansvarlige og beløp i filene er oppdiktet.

---

## Reglene

**1. Én rad per verktøy, også de gratis.**
En gratisplan med en grense er en kostnad som ikke har kommet ennå. Står den ikke på listen, merker ingen når den begynner å koste.

**2. Skriv prisen slik du betaler den.**
Beløp, valuta, periode (måned, år eller engangs) og per (samlet eller per bruker). Arbeidsboken gjør det om til et månedlig tall i euro: en årspris delt på tolv, en pris per bruker ganger brukere, fremmed valuta ganger kursen. Skriv kursen i raden, så du ser hvilken som ble brukt til hvert tall.

**3. Si hvor sikker du er.**
Kostnadstypen er Fast (står på en faktura), Anslag (etter forbruk eller hukommelse), Ukjent (ingen har funnet fakturaen), Gratis, Gebyr eller Sagt opp. Et ukjent beløp forblir merket som ukjent. Skriv aldri en null for å få summen til å se komplett ut.

**4. Regnskapet skriver aldri over oversikten.**
Kopier en gang i måneden det hvert verktøy kostet ifølge regnskapet, inn i kolonnen for bokført. Sammenligningen viser hvilke linjer som stemmer innenfor toleransen i arket Innstillinger, og hvilke som må forklares. Rett oversikten først når et menneske har sett på avviket og vet grunnen: flere brukere, en ny pris, en sen faktura, et verktøy ingen har sagt opp.

**5. Hver linje som ikke stemmer, får et neste steg.**
Behold, gjennomgå, kutt, bygg selv (erstatt det med noe eget) eller sagt opp. En linje merket for å kuttes blir stående til den siste fakturaen er bokført, og blir så sagt opp.

**6. Én ansvarlig rolle per verktøy.**
Skriv rollen, ikke personen. Da overlever arket at folk bytter jobb.

**7. Tell anslagene før du stoler på summen.**
Arket Oversikt viser hvor stor andel av månedskostnaden som er bekreftet med faktura. Er halvparten av summen anslag, er summen et intervall.

---

## Arkene

| Ark | Hva det inneholder |
|---|---|
| Veiledning | Reglene over, kort |
| Verktøy | Én rad per verktøy, med formler for månedskostnad, avvik og sammenligning |
| Områder | Månedskostnad, antall verktøy, anslag og linjer som må forklares, per område |
| Oversikt | Kostnad per måned og år, bekreftet andel, linjer som må forklares, verktøy å kutte, ukjente beløp |
| Innstillinger | Basisvaluta og toleranse for sammenligningen |

## Kolonner i arket Verktøy

| Kolonne | Hva som står i den |
|---|---|
| Verktøy | Navnet på produktet |
| Område | Hva det er til: salg, design, analyse, support og så videre |
| Ansvarlig | Rollen som bestemmer over det |
| Status | Behold, Gjennomgå, Kutt, Bygg selv, Sagt opp |
| Kostnadstype | Fast, Anslag, Ukjent, Gratis, Gebyr, Sagt opp |
| Beløp, Valuta, Periode, Per, Brukere | Prisen slik du betaler den |
| Kurs til EUR | Kursen i denne raden |
| Månedskostnad, EUR | Formel |
| Bokført forrige måned, EUR | Fra regnskapet |
| Avvik, EUR | Formel: bokført minus månedskostnad |
| Sammenligning | Formel: Stemmer, Må forklares, Ikke bokført eller Avsluttet |
| Nytte 1 til 5 | Hvor mye teamet ville savnet det |
| Overlapper med | Verktøyet som gjør samme jobb |
| Neste steg | Én linje |

## Stegene hver måned

1. Eksporter det hvert verktøy kostet forrige måned ifølge regnskapet.
2. Lim beløpene inn i kolonnen for bokført. Ikke endre noe annet ennå.
3. Filtrer Sammenligning på «Må forklares». Spør hver ansvarlig om grunnen.
4. Rett raden først når grunnen er kjent. Skriv den i Neste steg.
5. Legg til ethvert verktøy som er i regnskapet og ikke i oversikten, også om det ikke har en ansvarlig ennå.
6. Se på Nytte og Overlapper med en gang i kvartalet. Der finner du verktøyene du kan kutte.

Mal av Wojciech Luszczynski, wojciech.io.
