# Test di visibilità nella ricerca AI

Un foglio con 30 domande ripetibili, un metodo per contare citazioni e visite e un registro mensile. Il test chiede se un cliente trova sul tuo sito una risposta fondata per un compito che deve risolvere.

File in questo kit:

| File | A cosa serve |
|---|---|
| `test-set-30-questions.csv` | 30 modelli di domande in sei gruppi, con esempi fittizi |
| `monthly-run-log-template.csv` | Una riga per prova, osservazioni grezze |
| `monthly-summary-template.csv` | Una riga per motore e mese, conteggi e la prossima modifica |

## 1. Prepara le tue 30 domande

Sei gruppi da cinque domande ciascuno. Ogni gruppo è una diversa intenzione del cliente, così un miglioramento in uno non nasconde un calo in un altro.

| Gruppo | Il cliente chiede | Pagina che dovrebbe rispondere |
|---|---|---|
| Problema | “Perché ci succede?” | Articolo sul problema o progetto |
| Categoria | “Che cos’è, e com’è quando è fatto bene?” | Definizioni e checklist |
| Come si fa | “Come svolgo questo compito?” | Guide e pagine di riferimento |
| Valutazione | “Cosa devo guardare, e quando mi serve aiuto?” | Guida all’acquisto, pagina sul perimetro |
| Confronto | “Questo o quello?” | Confronti e aiuti alla scelta |
| Brand | “Chi siete, e siete adatti a noi?” | Chi siamo, servizi, integrazioni |

Compila i `{segnaposto}` con i tuoi termini. Scrivi la domanda come la digiterebbe un cliente, non come la direbbe la tua pagina di marketing. In `fatti_della_risposta`, annota due o tre fatti della tua pagina che una risposta corretta deve contenere. Senza di loro non potrai valutare l’esattezza dopo. Dai a ogni domanda un responsabile: chi sistema la pagina quando la risposta è sbagliata.

Congela il set. Cambia una domanda solo aggiungendo un nuovo ID, così i mesi restano confrontabili.

## 2. Definisci la prova prima di iniziare

Una prova è una sola domanda fatta a un motore in una data e in una sessione nuova.

- Usa una sessione nuova, senza memoria né istruzioni personali, dove il motore lo permette. Annota se la ricerca web era attiva.
- Annota nome e modalità del motore in `modalita_e_impostazioni`. Un’altra modalità conta come un altro motore.
- Fai ogni domanda lo stesso numero di volte in ogni motore. Tre è un minimo ragionevole, perché le risposte variano. Con 30 domande e tre prove hai 90 prove per motore al mese.
- Salva la risposta completa e i suoi link. Tutto quello che segue si conta dal testo salvato, non a memoria.

## 3. Che cosa conta

Decidi queste definizioni una volta e scrivile nel registro. Non cambiarle a metà della serie.

| Termine | Conta quando |
|---|---|
| **Menzione** | La risposta nomina il tuo brand, prodotto o dominio nel testo |
| **Link utile** | La risposta rimanda a una pagina del tuo dominio che si carica ed è quella di cui parla |
| **Citazione corretta** | Un link utile, e ciò che la risposta gli attribuisce è in quella pagina |
| **Risposta corretta** | La risposta contiene i `fatti_della_risposta` di quella domanda e non afferma nulla che la tua pagina contraddica |

Una menzione senza link è una menzione. Un link la cui affermazione non è nella pagina conta solo come link utile. Annotalo e sistema la pagina o la sua struttura.

## 4. Conta

Per ogni motore e mese, a partire dal registro:

- Tasso di menzioni = prove con menzione ÷ prove.
- Tasso di citazioni del tuo dominio = prove che citano il tuo dominio ÷ prove.
- Tasso di citazioni corrette = prove con citazione corretta ÷ prove.
- Tasso di risposte corrette = prove con risposta corretta ÷ prove.

Riporta tutti e quattro anche come conteggio (per esempio “12 su 90”), così si vede quanto è piccola la base. Non unire più motori in un solo numero. Non confrontare un mese con domande diverse o con un altro numero di prove.

## 5. Visite

Le citazioni sono ciò che dice un motore. Le visite sono ciò che vede la tua analytics. Tienile in colonne separate e leggile una accanto all’altra.

1. Nella tua analytics, elenca le sessioni arrivate da uno dei motori testati. I nomi esatti dei domini sono nel tuo report dei referral.
2. Prendi le pagine di ingresso di quelle sessioni e confrontale con le pagine a cui puntano le citazioni.
3. Per quelle sessioni, annota il passo successivo che misuri già, come un modulo inviato o una prenotazione.
4. Metti i tre numeri in `monthly-summary-template.csv`: `sessioni_da_ai`, `pagina_di_ingresso_principale`, `passi_successivi_da_ai`.

Considera il numero di visite come un minimo. Una risposta può bastare senza clic, e un clic può arrivare senza referral. Una pagina citata spesso e visitata poco è un problema diverso da una pagina visitata e mai citata.

## 6. Trasforma il conteggio in una modifica

Ogni mese, scegli la modifica che i dati sostengono. Non farne cinque.

| Vedi | Controlla prima |
|---|---|
| Brand mai nominato in una domanda di Categoria | C’è una pagina la cui prima frase definisce il termine? |
| Tuo dominio citato, ma la risposta è sbagliata | La pagina non è chiara o il dato chiave è nascosto. Portalo in alto e dillo in modo semplice. |
| Pagina giusta, nessuna citazione | La pagina pubblica e il suo indirizzo canonico si leggono senza login né script? I dati strutturati corrispondono al contenuto visibile? |
| Un concorrente nominato e tu no, in una domanda di Confronto | Forse ti manca una pagina di confronto. |
| Citata e visitata, ma nessun passo successivo | La pagina risponde e non porta da nessuna parte. È un problema della pagina. |

Scrivi la modifica in `modifica_dal_mese_scorso`. Il mese dopo fai le stesse 30 domande e confronta cose uguali.

## 7. Il registro mensile

1. Fai le 30 domande in ogni motore, tre prove ciascuna. Salva le risposte.
2. Compila una riga per prova in `monthly-run-log-template.csv`.
3. Compila una riga per motore in `monthly-summary-template.csv`.
4. Ripassa i cinque controlli della sezione 6 con le lacune del mese.
5. Scegli una modifica. Annotala e pubblicala.
6. Il mese dopo, ripeti. Aggiungi domande solo quando il set gira da qualche mese.

Le righe di esempio usano motori fittizi, un’azienda fittizia e numeri inventati. Mostrano il formato e nulla su come si comporta un motore reale. Cancellale prima di iniziare.

---

Vuoi che prepari ed esegua questo test sulle tue pagine? Prenota una chiamata su wojciech.io/contact.
