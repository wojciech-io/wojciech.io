# Sjekkliste for å forlate WordPress

En sjekkliste med 20 punkter for å flytte nettstedet til et firma fra WordPress til ny teknologi uten å miste søketrafikk, innhold eller samtykker. Den forutsetter et nytt statisk eller nesten statisk nettsted, en privat kopi for kontroll og et domenebytte på én dag. Bruk den sammen med malen for omdirigeringer (`redirect-map-template.csv`).

**Slik bruker du den.** Gå gjennom punktene i rekkefølge. Merk hvert som Bestått, Feil eller Ikke aktuelt, og skriv hva du så, ikke hva systemet burde gjøre. Punkt 1 til 8 begynner uker før lanseringen. Punkt 9 til 20 sjekkes på nytt på den private kopien dagen før byttet.

**Stoppregel.** En Feil i punkt 3, 6, 12, 15 eller 18 betyr at søketrafikk, innhold eller samtykker kan gå tapt på dagen. Ikke bytt domenet før de er bestått.

---

## 1. Oversikt

**1. Hver gamle adresse står på én liste.**
Bestått hvis ett ark har hver adresse det gamle nettstedet svarer på: sider, innlegg, kategorier, tagger, forfattersider, vedlegg, feeder og gamle omdirigeringer fra plugins. Kilder: nettstedskartet, en gjennomsøking, et år med landingssider fra analyseverktøyet og et år med klikk fra søk. Feil: en liste bare fra nettstedskartet, der de fleste vedlegg og tagger mangler.

**2. Hver adresse har tallene sine ved siden av.**
Bestått hvis hver rad viser et år med besøk og klikk fra søk, og om andre nettsteder lenker til den. Feil: beslutninger tatt ut fra sidetittelen.

**3. Hver adresse har en beslutning.**
Bestått hvis hver rad sier behold, flytt, slå sammen eller fjern, med en grunn. Feil: «vi omdirigerer alt til forsiden», som søkemotorer behandler som en skjult feil.

**4. Gamle omdirigeringer fra plugins er med.**
Bestått hvis omdirigeringene fra plugins og serveren til det gamle nettstedet er eksportert og lagt inn i listen, så en gammel kjede ikke lever videre som to hopp. Feil: en ny omdirigering til en adresse det gamle nettstedet allerede omdirigerte.

## 2. Omdirigeringer

**5. Permanent, midlertidig og fjernet er valgt med vilje.**
Bestått hvis flyttede sider har en permanent omdirigering, korte flyttinger en midlertidig, og fjernede sider uten erstatning svarer som fjernet (410) i stedet for å omdirigere til en side uten sammenheng. Feil: samme kode i alle rader.

**6. Hver omdirigering når en side som virker, i ett hopp.**
Bestått hvis en test følger hver regel og feiler ved en kjede, en løkke eller et mål som ikke svarer 200. Feil: en liste som er sjekket med ti klikk.

**7. Mønstre er testet med ekte gamle adresser.**
Bestått hvis hver regel med jokertegn eller mønster er testet med minst tre ekte adresser fra oversikten, én med skråstrek på slutten og én med parametere. Feil: et mønster som også fanger sider det ikke skulle.

**8. Filer beholder den gamle adressen.**
Bestått hvis gamle filadresser (bilder og dokumenter som andre nettsteder, e-poster og PDF-er lenker til) fortsatt svarer, på den gamle stien eller omdirigert én for én. Feil: ødelagte bilder i hvert gamle nyhetsbrev.

## 3. Innhold

**9. Artikler importeres med et skript.**
Bestått hvis innlegg importeres med et skript, sammenlignes ord for ord med den gamle teksten, og importen stopper ved hvert endrede ord. Feil: tekst kopiert for hånd der noen setninger mangler.

**10. Bilder skaleres én gang, ved importen.**
Bestått hvis bildene er gjort om til et moderne format i størrelsene de nye malene bruker, og originalene er tatt vare på. Feil: filer i full størrelse som nettleseren krymper.

**11. Juridiske sider kopieres nøyaktig og med dato.**
Bestått hvis personvern, informasjonskapsler og vilkår er kopiert uendret, og enhver senere endring er egen og datert. Feil: en juridisk tekst skrevet om under flyttingen uten at det er notert.

## 4. Samtykke og måling

**12. Ingenting valgfritt lastes før samtykket.**
Bestått hvis en test på den private kopien, og en til i produksjon, tar opp nettverkskallene før noen svarer på banneret, og ingen går til et domene for analyse eller annonser. Feil: et banner som vises mens taggene allerede kjører.

**13. Ikke noe svar betyr nei.**
Bestått hvis den valgfrie målingen forblir av når noen lukker eller overser banneret, og det er like lett å si ja som nei. Feil: en stor knapp for ja og en liten grå lenke for nei.

**14. Samtykket er lagret med en versjon.**
Bestått hvis det lagrede svaret har versjonen av teksten og en utløpsdato, og en ny versjon spør på nytt. Feil: et svar som gjelder for alltid.

## 5. Utgivelse og tilbakerulling

**15. Versjonen i produksjon har ingen redigeringsverktøy.**
Bestått hvis redigering, adminstier og hjelpemidler for forhåndsvisning bare finnes på den private kopien, og en test stopper bygget hvis de dukker opp i produksjon. Feil: en adminsti som svarer på det ekte domenet.

**16. En utgivelse er én godkjent tilstand.**
Bestått hvis bare en tilstand som først er bygget og har bestått sjekkene på den private kopien, når produksjon. Feil: raske rettelser gjort rett i produksjon.

**17. Å rulle tilbake er ett steg og bevarer historikken.**
Bestått hvis du kan hente tilbake forrige utgivelse i ett steg, notert som en ny endring og uten å skrive om historikken. Feil: en tilbakerulling som krever en utvikler og en tvungen push.

## 6. Domenebytte og tiden etter

**18. Det gamle nettstedet blir liggende som en privat sikkerhetskopi.**
Bestått hvis det gamle nettstedet er skrivebeskyttet på en privat adresse som søkemotorer ikke kan indeksere, til omdirigeringene har gått uten feil i minst noen uker. Feil: det gamle nettstedet slettet på lanseringsdagen, eller fortsatt offentlig på et underdomene.

**19. Fart og tilgjengelighet måles på samme måte før og etter.**
Bestått hvis du brukte samme verktøy (for eksempel Lighthouse) på de samme sidene på mobil og datamaskin før og etter, og har lagret rapportene med dato og versjon. Feil: et «mye raskere» uten en lagret rapport.

**20. Noen følger med de første ukene.**
Bestått hvis én person noen ganger i uken den første måneden sjekker feil for sider som ikke finnes, dekningen i søk og de viktigste landingssidene, med listen over omdirigeringer for hånden. Feil: en lansering uten en ansvarlig etter byttet.

---

## Kolonner i listen over omdirigeringer

Malen har én rad per gammel adresse. Eksempelradene bruker et oppdiktet nettsted (`example.test`).

| Kolonne | Hva som står i den |
|---|---|
| `gammel_adresse` | Sti på det gamle nettstedet |
| `type` | side, innlegg, kategori, tag, forfatter, vedlegg, feed, plugin-omdirigering |
| `besok_12m` | Besøk som kom inn via siden de siste 12 månedene |
| `klikk_fra_sok_12m` | Klikk fra søk de siste 12 månedene |
| `lenker_utenfra` | ja eller nei |
| `beslutning` | behold, flytt, slå sammen, fjern |
| `ny_adresse` | Målstien, tom hvis siden fjernes |
| `status` | 301, 302, 410 eller 200 for en sti som beholdes |
| `monster` | ja, hvis regelen bruker jokertegn |
| `grunn` | Én linje om hvorfor |
| `test_lokalt` | bestått eller feil fra den lokale testen |
| `test_privat_kopi` | bestått eller feil på den private kopien |
| `notater` | Det neste person trenger å vite |
