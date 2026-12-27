# Godkendelse af AI, der skriver i dit CRM

En side med regler, et skema til skriveforslag og en kontrolprompt. Brug dem, når et AI-trin forbereder en ændring i CRM, og et menneske skal godkende den.

## Idéen på tre linjer

Modellen foreslår. Et menneske godkender én bestemt version. En særskilt tjeneste skriver. Modellen har aldrig adgang til at skrive i CRM.

## Ti regler

1. **Begynd med en opgave, der kan fortrydes.** Vælg et sted, hvor et menneske allerede kontrollerer arbejdet, for eksempel en indkommende henvendelse, der skal have en kort kvalificering og et svar. Begynd ikke med en masseændring.
2. **Ét sted at skrive fra.** Kun én funktion skriver i CRM. Den tager imod et godkendt forslag og intet andet. Ingen anden kode, prompt eller noget andet værktøj kan skrive.
3. **Et forslag er data.** AI'en leverer et struktureret forslag efter skemaet i dette sæt. Den, der kontrollerer, læser den oprindelige tekst, de fundne felter og handlingen side om side.
4. **Hver værdi skal have et belæg.** Hvert udfyldt felt har et ordret citat fra kilden. Kan du ikke pege på et, forbliver feltet tomt.
5. **Sagt og udledt holdes adskilt.** “Vi sammenligner leverandører” støtter en note om købsfasen. Det siger intet om budgettet. Modellens slutning mærkes `inferred`. Køberens eget udsagn er `observed`.
6. **Sig, hvem der sagde det.** Hvert citat angiver, hvem der taler: køber, sælger eller system. En sælgers indtryk er ikke køberens udsagn. Et løfte fra sælgeren er ikke køberens behov.
7. **Skriv ned, hvad der mangler.** Hvert hul har det spørgsmål, der ville fylde det. Et tomt felt med et spørgsmål er bedre end et sandsynligt gæt.
8. **En godkendelse gælder én version og én handling.** Den, der kontrollerer, godkender version N til ét bestemt mål. Enhver ændring giver version N+1, som kræver en ny godkendelse. Passer de ikke sammen, skriver tjenesten ikke.
9. **Gør skrivningen tryg at gentage.** Tjek rettigheder i det øjeblik, der skrives, ikke da forslaget blev lavet. Brug en idempotensnøgle, så en gentaget anmodning ikke opretter en post til.
10. **Gem godkendelsen og resultatet.** Hvem godkendte hvilken version, hvornår, og hvad svarede CRM. Du får brug for det, første gang nogen spørger, hvorfor der står det, der står i et felt.

## Det tjekker skrivestedet

Skrivetjenesten laver disse kontroller, før den rører CRM. Hver af dem er kode, ikke en prompt.

| Kontrol | Afviser, når |
|---|---|
| Skema | Forslaget ikke passer til `write-proposal.schema.json` |
| Belæg | Et citat ikke står ordret i den kilde, det henviser til |
| Tilladte felter | Et felt ikke er på listen for målobjektet |
| Godkendelse | `approval` er tomt, eller `approved_revision` ikke er lig med `revision` |
| Rettighed | Den, der godkender, ikke må skrive i det objekt i CRM |
| Idempotens | Nøglen allerede er brugt |

## Test i lag

| Lag | Hvad det tjekker | Værktøj |
|---|---|---|
| Fordeling, manglende felter, rettigheder | Regler, du kan formulere præcist | Scripttest mod en erstatningsmodel, der giver faste svar |
| Udtræk med belæg | Om hver værdi følger af sit citat | Kontrolprompten i dette sæt og det ordrette tjek i koden |
| Tvetydige input | Vage, modstridende eller fjendtlige kildetekster | Særskilte test med modellen på nogle få svære tilfælde, logget hver gang du ændrer prompten |
| Nytte i praksis | Om den, der kontrollerer, sparer tid | En pilot under opsyn. En lokal test kan ikke svare på det. |

## Målinger i piloten

Følg dem under piloten. Nævn ingen af dem som et resultat, før en kontrolleret pilot har givet det.

- Accepterede udkast: hvor ofte den, der kontrollerer, godkender uden ændringer.
- Ændringer pr. accepteret udkast.
- Værdier uden belæg fundet ved kontrollen.
- Tid til det første brugbare svar.

## Indhold i sættet

| Fil | Hvad den er til |
|---|---|
| `write-proposal.schema.json` | JSON Schema (draft 2020-12) til forslaget. Det rummer regel 4 til 8, så et dårligt forslag dumper, før nogen læser det. |
| `example-proposal.json` | Et gyldigt forslag til en opdigtet henvendelse, med to huller. |
| `evaluator-prompt.md` | Prompten til den anden model, der sammenligner et forslag med kilden. Den behandler kilden som data og melder enhver instruktion, der er gemt i den. |

## Forslaget kort fortalt

```
proposal_id, revision
source          type + fast henvisning til den oprindelige tekst
destination     system, objekt, handling (create eller update), postens id
fields[]        felt, værdi, status (observed | inferred | missing),
                evidence[] (henvisning til kilden, hvem der taler, ordret citat)
gaps[]          felt + det spørgsmål, der skal stilles
proposed_action opsummering i én sætning + idempotensnøgle
approval        approved_by, approved_at, approved_revision (udfyldes af et menneske)
```

De vigtige regler i skemaet: et felt med `missing` har værdien null og intet belæg. Et felt med `observed` eller `inferred` har en værdi og mindst ét citat. Et citat med `observed` kommer fra køberen eller systemet, aldrig fra sælgeren.

## Hvor det kommer fra

Fra en prototype, der tager imod en henvendelse og noterer de fakta, den kan dokumentere. Derefter lægger den et udkast i en kø til kontrol. Den blev lavet som en opgave i en ansættelsesproces, med scripttest mod en erstatningsmodel og en test med en rigtig model, logget for sig. En beslægtet pilot, der gør godkendte mødenoter til et udkast til kvalificering, er sat på pause, til det er besluttet, hvordan data skal håndteres. Reglerne ovenfor er det design, de har til fælles.

---

Skal jeg tegne denne godkendelse til dit CRM og din agent? Book et opkald på wojciech.io/contact.
