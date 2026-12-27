# Godkjenning av AI som skriver i CRM-et ditt

Én side med regler, et skjema for skriveforslag og en kontrollprompt. Bruk dem når et AI-steg forbereder en endring i CRM og et menneske skal godkjenne den.

## Ideen på tre linjer

Modellen foreslår. Et menneske godkjenner én bestemt versjon. En egen tjeneste skriver. Modellen har aldri tilgang til å skrive i CRM.

## Ti regler

1. **Begynn med en oppgave som kan angres.** Velg et sted der et menneske allerede kontrollerer arbeidet, for eksempel en innkommende henvendelse som trenger en kort kvalifisering og et svar. Ikke begynn med en masseendring.
2. **Ett sted å skrive fra.** Bare én funksjon skriver i CRM. Den tar imot et godkjent forslag og ingenting annet. Ingen annen kode, prompt eller noe annet verktøy kan skrive.
3. **Et forslag er data.** AI leverer et strukturert forslag etter skjemaet i dette settet. Den som kontrollerer, leser den opprinnelige teksten, feltene som ble funnet, og handlingen side om side.
4. **Hver verdi trenger et belegg.** Hvert utfylte felt har et ordrett sitat fra kilden. Kan du ikke peke på et, forblir feltet tomt.
5. **Sagt og utledet holdes fra hverandre.** «Vi sammenligner leverandører» støtter et notat om kjøpsfasen. Det sier ingenting om budsjettet. Modellens slutning merkes `inferred`. Kjøperens eget utsagn er `observed`.
6. **Si hvem som sa det.** Hvert sitat angir hvem som snakker: kjøper, selger eller system. Inntrykket til en selger er ikke kjøperens utsagn. Et løfte fra selgeren er ikke kjøperens behov.
7. **Skriv ned det som mangler.** Hvert hull har spørsmålet som ville fylt det. Et tomt felt med et spørsmål er bedre enn en sannsynlig gjetning.
8. **En godkjenning gjelder én versjon og én handling.** Den som kontrollerer, godkjenner versjon N for ett bestemt mål. Enhver endring gir versjon N+1, som krever en ny godkjenning. Stemmer de ikke overens, skriver ikke tjenesten.
9. **Gjør skrivingen trygg å gjenta.** Sjekk rettigheter i øyeblikket det skrives, ikke da forslaget ble laget. Bruk en idempotensnøkkel, så en gjentatt forespørsel ikke oppretter en post til.
10. **Lagre godkjenningen og resultatet.** Hvem godkjente hvilken versjon, når, og hva svarte CRM. Du trenger det første gang noen spør hvorfor det står det som står i et felt.

## Dette sjekker skrivestedet

Skrivetjenesten gjør disse kontrollene før den rører CRM. Hver av dem er kode, ikke en prompt.

| Kontroll | Avviser når |
|---|---|
| Skjema | Forslaget ikke passer til `write-proposal.schema.json` |
| Belegg | Et sitat ikke står ordrett i kilden det viser til |
| Tillatte felter | Et felt ikke er på listen for målobjektet |
| Godkjenning | `approval` er tomt, eller `approved_revision` ikke er lik `revision` |
| Rettighet | Den som godkjenner, ikke har lov til å skrive i det objektet i CRM |
| Idempotens | Nøkkelen allerede er brukt |

## Test i lag

| Lag | Hva det sjekker | Verktøy |
|---|---|---|
| Fordeling, felter som mangler, rettigheter | Regler du kan formulere presist | Skripttester mot en erstatningsmodell som gir faste svar |
| Uttrekk med belegg | Om hver verdi følger av sitatet sitt | Kontrollprompten i dette settet og den ordrette sjekken i koden |
| Tvetydige inndata | Vage, motstridende eller fiendtlige kildetekster | Egne tester med modellen på noen få vanskelige tilfeller, logget hver gang du endrer prompten |
| Nytte i praksis | Om den som kontrollerer, sparer tid | En pilot under oppsyn. En lokal test kan ikke svare på dette. |

## Målinger i piloten

Følg dem under piloten. Ikke nevn noen av dem som et resultat før en kontrollert pilot har gitt det.

- Aksepterte utkast: hvor ofte den som kontrollerer, godkjenner uten endringer.
- Endringer per akseptert utkast.
- Verdier uten belegg funnet i kontrollen.
- Tid til det første nyttige svaret.

## Innhold i settet

| Fil | Hva den er til |
|---|---|
| `write-proposal.schema.json` | JSON Schema (draft 2020-12) for forslaget. Det dekker regel 4 til 8, så et dårlig forslag stryker før noen leser det. |
| `example-proposal.json` | Et gyldig forslag til en oppdiktet henvendelse, med to hull. |
| `evaluator-prompt.md` | Prompten for den andre modellen, som sammenligner et forslag med kilden. Den behandler kilden som data og melder fra om enhver instruksjon som er gjemt i den. |

## Forslaget i korte trekk

```
proposal_id, revision
source          type + fast henvisning til den opprinnelige teksten
destination     system, objekt, handling (create eller update), postens ID
fields[]        felt, verdi, status (observed | inferred | missing),
                evidence[] (henvisning til kilden, hvem som snakker, ordrett sitat)
gaps[]          felt + spørsmålet som skal stilles
proposed_action oppsummering i én setning + idempotensnøkkel
approval        approved_by, approved_at, approved_revision (fylles ut av et menneske)
```

De viktige reglene i skjemaet: et felt med `missing` har verdien null og ikke noe belegg. Et felt med `observed` eller `inferred` har en verdi og minst ett sitat. Et sitat med `observed` kommer fra kjøperen eller systemet, aldri fra selgeren.

## Hvor dette kommer fra

Fra en prototype som tar imot en henvendelse og noterer faktaene den kan dokumentere. Deretter legger den et utkast i en kø for kontroll. Den ble laget som en oppgave i en ansettelsesprosess, med skripttester mot en erstatningsmodell og en test med en ekte modell, logget for seg. En beslektet pilot, som gjør godkjente møtenotater til et utkast til kvalifisering, er satt på pause til det er avgjort hvordan data skal håndteres. Reglene over er designet de har felles.

---

Skal jeg tegne denne godkjenningen for CRM-et og agenten din? Book en samtale på wojciech.io/contact.
