# Checklist per lasciare WordPress

Una checklist di 20 punti per spostare un sito aziendale da WordPress a una nuova tecnologia senza perdere traffico di ricerca, contenuti o consensi. Presuppone un nuovo sito statico o quasi statico, una copia privata per i controlli e un cambio di dominio in un solo giorno. Usala con il modello per i redirect (`redirect-map-template.csv`).

**Come usarla.** Percorri i punti in ordine. Segna ciascuno come Superato, Errore o Non applicabile, e scrivi quello che hai visto, non quello che il sistema dovrebbe fare. I punti 1 a 8 iniziano settimane prima del lancio. I punti 9 a 20 si ricontrollano sulla copia privata il giorno prima del passaggio.

**Regola di stop.** Un Errore al punto 3, 6, 12, 15 o 18 significa che il giorno del passaggio si possono perdere traffico di ricerca, contenuti o consensi. Non cambiare il dominio finché non sono superati.

---

## 1. Inventario

**1. Ogni vecchio indirizzo è in un elenco.**
Superato se un solo foglio contiene ogni indirizzo a cui il vecchio sito risponde: pagine, articoli, categorie, tag, pagine autore, allegati, feed e vecchi redirect dei plugin. Fonti: la sitemap, una scansione, un anno di pagine di ingresso dall’analytics e un anno di clic di ricerca. Errore: un elenco preso solo dalla sitemap, senza gran parte di allegati e tag.

**2. Ogni indirizzo ha accanto i suoi dati.**
Superato se ogni riga mostra un anno di visite e clic di ricerca, e se altri siti vi rimandano. Errore: decisioni prese in base al titolo della pagina.

**3. Ogni indirizzo ha una decisione.**
Superato se ogni riga dice mantieni, sposta, unisci o ritira, con un motivo. Errore: “reindirizziamo tutto alla home”, che i motori di ricerca trattano come un errore mascherato.

**4. I vecchi redirect dei plugin sono inclusi.**
Superato se i redirect dei plugin e del server del vecchio sito sono esportati e inseriti nella mappa, così una vecchia catena non sopravvive con due salti. Errore: un nuovo redirect verso un indirizzo che il vecchio sito reindirizzava già.

## 2. Mappa dei redirect

**5. Permanente, temporaneo e rimosso sono scelti di proposito.**
Superato se le pagine spostate usano un redirect permanente, gli spostamenti brevi uno temporaneo e le pagine ritirate senza sostituta rispondono come rimosse (410), non con un redirect a una pagina estranea. Errore: lo stesso codice in ogni riga.

**6. Ogni redirect arriva a una pagina funzionante in un salto.**
Superato se un test segue ogni regola e segnala una catena, un ciclo o una destinazione che non risponde 200. Errore: una mappa controllata con dieci clic.

**7. I pattern sono provati con veri vecchi indirizzi.**
Superato se ogni regola con carattere jolly o pattern è provata con almeno tre indirizzi veri dell’inventario, uno con la barra finale e uno con parametri. Errore: un pattern che cattura anche pagine che non dovrebbe.

**8. I file mantengono il loro vecchio indirizzo.**
Superato se i vecchi indirizzi dei file (immagini e documenti a cui rimandano altri siti, email e PDF) continuano a rispondere, al vecchio percorso o reindirizzati uno per uno. Errore: immagini rotte in ogni vecchia newsletter.

## 3. Contenuti

**9. Gli articoli si importano con uno script.**
Superato se gli articoli si importano con uno script, si confrontano parola per parola con il vecchio testo e l’importazione si ferma a ogni parola cambiata. Errore: testo copiato a mano a cui manca qualche frase.

**10. Le immagini si ridimensionano una volta, all’importazione.**
Superato se le immagini sono convertite in un formato moderno nelle misure dei nuovi modelli e gli originali sono conservati. Errore: file a piena dimensione che il browser rimpicciolisce.

**11. Le pagine legali si copiano alla lettera e con la data.**
Superato se privacy, cookie e termini sono copiati senza modifiche, e ogni cambiamento successivo è a parte e datato. Errore: un testo legale riscritto durante il passaggio senza lasciarne traccia.

## 4. Consenso e tracciamento

**12. Prima del consenso non si carica nulla di facoltativo.**
Superato se un test sulla copia privata, e un altro online, registra le richieste di rete prima di rispondere al banner e nessuna va a un dominio di analytics o pubblicità. Errore: un banner visibile mentre i tag sono già attivi.

**13. Nessuna risposta vale no.**
Superato se chiudere o ignorare il banner lascia spento il tracciamento facoltativo, e accettare e rifiutare sono ugualmente facili da premere. Errore: un grande pulsante per accettare e un piccolo link grigio per rifiutare.

**14. Il consenso è salvato con una versione.**
Superato se la risposta salvata include la versione del testo e una scadenza, e una nuova versione chiede di nuovo. Errore: una risposta che vale per sempre.

## 5. Rilascio e ritorno

**15. La versione online non contiene strumenti di modifica.**
Superato se editor, percorsi di amministrazione e aiuti per l’anteprima esistono solo sulla copia privata, e un test ferma la build se compaiono online. Errore: un percorso di amministrazione che risponde sul dominio vero.

**16. Un rilascio è uno stato approvato.**
Superato se online va solo uno stato che prima è stato compilato e ha superato i controlli sulla copia privata. Errore: correzioni veloci fatte direttamente online.

**17. Tornare indietro è un passo e conserva la storia.**
Superato se puoi ripristinare il rilascio precedente in un passo, registrato come nuova modifica e non riscrivendo la storia. Errore: un ritorno che richiede uno sviluppatore e un push forzato.

## 6. Cambio di dominio e dopo

**18. Il vecchio sito resta come backup privato.**
Superato se il vecchio sito resta in sola lettura a un indirizzo privato che i motori di ricerca non possono indicizzare, finché i redirect non funzionano senza errori da almeno qualche settimana. Errore: il vecchio sito cancellato il giorno del lancio, o ancora pubblico su un sottodominio.

**19. Velocità e accessibilità si misurano allo stesso modo prima e dopo.**
Superato se hai usato lo stesso strumento (per esempio Lighthouse) sulle stesse pagine, su mobile e desktop, prima e dopo, e hai salvato i report con data e versione. Errore: un “molto più veloce” senza un report salvato.

**20. Qualcuno segue le prime settimane.**
Superato se una persona controlla ogni pochi giorni del primo mese gli errori di pagina non trovata, la copertura nella ricerca e le principali pagine di ingresso, con la mappa dei redirect a portata di mano. Errore: un lancio senza un responsabile dopo il passaggio.

---

## Colonne della mappa dei redirect

Il modello ha una riga per vecchio indirizzo. Le righe di esempio usano un sito fittizio (`example.test`).

| Colonna | Cosa contiene |
|---|---|
| `vecchio_indirizzo` | Percorso sul vecchio sito |
| `tipo` | pagina, articolo, categoria, tag, autore, allegato, feed, redirect di plugin |
| `visite_12m` | Visite entrate da quella pagina negli ultimi 12 mesi |
| `clic_di_ricerca_12m` | Clic di ricerca negli ultimi 12 mesi |
| `link_da_altri_siti` | sì o no |
| `decisione` | mantieni, sposta, unisci, ritira |
| `nuovo_indirizzo` | Percorso di destinazione, vuoto se si ritira |
| `codice` | 301, 302, 410 oppure 200 se il percorso resta |
| `pattern` | sì, se la regola usa un carattere jolly |
| `motivo` | Una riga sul perché |
| `test_locale` | superato o errore nel test locale |
| `test_copia_privata` | superato o errore sulla copia privata |
| `note` | Ciò che serve alla prossima persona |
