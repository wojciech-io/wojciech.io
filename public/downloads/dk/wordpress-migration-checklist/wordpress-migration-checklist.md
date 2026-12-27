# Tjekliste til at forlade WordPress

En tjekliste med 20 punkter til at flytte en virksomheds website fra WordPress til en ny teknik uden at miste søgetrafik, indhold eller samtykker. Den forudsætter et nyt statisk eller næsten statisk website, en privat kopi til kontrol og et domæneskift på én dag. Brug den sammen med skabelonen til omdirigeringer (`redirect-map-template.csv`).

**Sådan bruger du den.** Gå punkterne igennem i rækkefølge. Markér hvert som Bestået, Fejl eller Ikke relevant, og skriv, hvad du så, ikke hvad systemet burde gøre. Punkt 1 til 8 begynder uger før lanceringen. Punkt 9 til 20 tjekkes igen på den private kopi dagen før skiftet.

**Stopregel.** En Fejl i punkt 3, 6, 12, 15 eller 18 betyder, at søgetrafik, indhold eller samtykker kan gå tabt på dagen. Skift ikke domænet, før de er bestået.

---

## 1. Oversigt

**1. Hver gammel adresse står på én liste.**
Bestået, hvis ét ark har hver adresse, som det gamle website svarer på: sider, indlæg, kategorier, tags, forfattersider, vedhæftninger, feeds og gamle omdirigeringer fra plugins. Kilder: sitemappet, en crawl, et års landingssider fra analytics og et års klik fra søgning. Fejl: en liste kun fra sitemappet, hvor de fleste vedhæftninger og tags mangler.

**2. Hver adresse har sine tal ved siden af.**
Bestået, hvis hver række viser et års besøg og klik fra søgning, og om andre websites linker til den. Fejl: beslutninger ud fra sidens titel.

**3. Hver adresse har en beslutning.**
Bestået, hvis hver række siger behold, flyt, læg sammen eller fjern, med en grund. Fejl: “vi omdirigerer det hele til forsiden”, som søgemaskiner behandler som en skjult fejl.

**4. Gamle omdirigeringer fra plugins er med.**
Bestået, hvis omdirigeringerne fra det gamle websites plugins og server er eksporteret og lagt ind i listen, så en gammel kæde ikke lever videre som to hop. Fejl: en ny omdirigering til en adresse, det gamle website allerede omdirigerede.

## 2. Omdirigeringer

**5. Permanent, midlertidig og fjernet er valgt med vilje.**
Bestået, hvis flyttede sider har en permanent omdirigering, korte flytninger en midlertidig, og fjernede sider uden afløser svarer som fjernet (410) i stedet for at omdirigere til en side uden sammenhæng. Fejl: den samme kode i alle rækker.

**6. Hver omdirigering når en side, der virker, i ét hop.**
Bestået, hvis en test følger hver regel og fejler ved en kæde, en løkke eller et mål, der ikke svarer 200. Fejl: en liste, der er tjekket med ti klik.

**7. Mønstre er testet med rigtige gamle adresser.**
Bestået, hvis hver regel med jokertegn eller mønster er testet med mindst tre rigtige adresser fra oversigten, én med skråstreg til sidst og én med parametre. Fejl: et mønster, der også fanger sider, det ikke skulle.

**8. Filer beholder deres gamle adresse.**
Bestået, hvis gamle filadresser (billeder og dokumenter, som andre websites, e-mails og PDF'er linker til) stadig svarer, på den gamle sti eller omdirigeret én for én. Fejl: ødelagte billeder i hvert gammelt nyhedsbrev.

## 3. Indhold

**9. Artikler importeres med et script.**
Bestået, hvis indlæg importeres med et script, sammenlignes ord for ord med den gamle tekst, og importen stopper ved hvert ændret ord. Fejl: tekst kopieret i hånden, hvor nogle sætninger mangler.

**10. Billeder skaleres én gang, ved importen.**
Bestået, hvis billeder er omdannet til et moderne format i de størrelser, de nye skabeloner bruger, og originalerne er gemt. Fejl: filer i fuld størrelse, som browseren gør mindre.

**11. Juridiske sider kopieres præcist og med dato.**
Bestået, hvis privatliv, cookies og vilkår er kopieret uændret, og enhver senere ændring er særskilt og dateret. Fejl: en juridisk tekst omskrevet under flytningen, uden at det er noteret.

## 4. Samtykke og måling

**12. Intet valgfrit indlæses før samtykket.**
Bestået, hvis en test på den private kopi, og en mere i produktion, optager netværkskaldene, før der svares på banneret, og ingen går til et domæne for analytics eller annoncer. Fejl: et banner, der vises, mens tags allerede kører.

**13. Intet svar betyder nej.**
Bestået, hvis den valgfrie måling forbliver slukket, når nogen lukker eller ignorerer banneret, og det er lige let at sige ja og nej. Fejl: en stor knap til ja og et lille gråt link til nej.

**14. Samtykket er gemt med en version.**
Bestået, hvis det gemte svar har tekstens version og en udløbsdato, og en ny version spørger igen. Fejl: et svar, der gælder for evigt.

## 5. Udgivelse og tilbagerulning

**15. Versionen i produktion har ingen redigeringsværktøjer.**
Bestået, hvis editor, adminstier og hjælp til forhåndsvisning kun findes på den private kopi, og en test stopper buildet, hvis de dukker op i produktion. Fejl: en adminsti, der svarer på det rigtige domæne.

**16. En udgivelse er én godkendt tilstand.**
Bestået, hvis kun en tilstand, der først er bygget og har bestået sine tjek på den private kopi, når produktion. Fejl: hurtige rettelser direkte i produktion.

**17. At rulle tilbage er ét trin og bevarer historikken.**
Bestået, hvis du kan hente den forrige udgivelse tilbage i ét trin, noteret som en ny ændring og uden at omskrive historikken. Fejl: en tilbagerulning, der kræver en udvikler og et tvunget push.

## 6. Domæneskift og tiden efter

**18. Det gamle website bliver som en privat sikkerhedskopi.**
Bestået, hvis det gamle website er skrivebeskyttet på en privat adresse, som søgemaskiner ikke kan indeksere, indtil omdirigeringerne har kørt uden fejl i mindst nogle uger. Fejl: det gamle website slettet på lanceringsdagen, eller stadig offentligt på et subdomæne.

**19. Hastighed og tilgængelighed måles på samme måde før og efter.**
Bestået, hvis du har brugt det samme værktøj (for eksempel Lighthouse) på de samme sider på mobil og computer før og efter og har gemt rapporterne med dato og version. Fejl: et “meget hurtigere” uden en gemt rapport.

**20. Nogen holder øje i de første uger.**
Bestået, hvis én person med få dages mellemrum i den første måned tjekker fejl for sider, der ikke findes, dækningen i søgning og de vigtigste landingssider, med listen over omdirigeringer ved hånden. Fejl: en lancering uden en ansvarlig efter skiftet.

---

## Kolonner i listen over omdirigeringer

Skabelonen har en række pr. gammel adresse. Eksempelrækkerne bruger et opdigtet website (`example.test`).

| Kolonne | Hvad der står i den |
|---|---|
| `gammel_adresse` | Sti på det gamle website |
| `type` | side, indlæg, kategori, tag, forfatter, vedhæftning, feed, plugin-omdirigering |
| `besoeg_12m` | Besøg, der kom ind via siden i de seneste 12 måneder |
| `klik_fra_soegning_12m` | Klik fra søgning i de seneste 12 måneder |
| `links_udefra` | ja eller nej |
| `beslutning` | behold, flyt, læg sammen, fjern |
| `ny_adresse` | Målets sti, tom hvis siden fjernes |
| `status` | 301, 302, 410 eller 200 for en sti, der beholdes |
| `moenster` | ja, hvis reglen bruger jokertegn |
| `grund` | Én linje om hvorfor |
| `test_lokalt` | bestået eller fejl fra den lokale test |
| `test_privat_kopi` | bestået eller fejl på den private kopi |
| `noter` | Det, den næste person skal vide |
