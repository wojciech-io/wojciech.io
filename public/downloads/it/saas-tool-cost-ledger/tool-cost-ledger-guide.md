# Registro dei costi SaaS: la guida

Un registro di tutti gli strumenti software che un’azienda paga, con una cifra mensile per strumento e un confronto con la contabilità una volta al mese. Risponde a due domande: quanto costa il nostro software al mese, e quali righe nessuno sa spiegare. La cartella di lavoro (`saas-tool-cost-ledger.xlsx`) fa i calcoli. Il CSV (`tool-cost-ledger-sample.csv`) contiene le stesse righe di esempio per gli strumenti che non leggono le formule.

Tutti gli strumenti, i responsabili e gli importi nei file sono fittizi.

---

## Le regole

**1. Una riga per strumento, anche per quelli gratuiti.**
Un piano gratuito con un limite è un costo che deve ancora arrivare. Se non è nell’elenco, nessuno si accorge di quando inizia a costare.

**2. Scrivi il prezzo così come lo paghi.**
Importo, valuta, periodo (mese, anno o una volta) e per (forfait o per utente). La cartella lo trasforma in una cifra mensile in euro: un prezzo annuale diviso dodici, un prezzo per utente moltiplicato per gli utenti, un’altra valuta moltiplicata per il cambio. Metti il cambio nella riga, così vedi con quale è stata calcolata ogni cifra.

**3. Di’ quanto sei sicuro.**
Il tipo di costo è Fisso (è su una fattura), Stima (a consumo o a memoria), Sconosciuto (nessuno ha trovato la fattura), Gratuito, Commissione o Disdetto. Un importo sconosciuto resta segnato come sconosciuto. Non scrivere mai uno zero per far sembrare completo il totale.

**4. La contabilità non sovrascrive mai il registro.**
Una volta al mese, copia nella colonna della contabilità quanto è costato ogni strumento secondo i libri. La colonna di confronto mostra quali righe coincidono entro la tolleranza del foglio Impostazioni e quali sono da chiarire. Cambia il registro solo dopo che una persona ha guardato la differenza e ne conosce il motivo: più utenti, un prezzo nuovo, una fattura in ritardo, uno strumento che nessuno ha disdetto.

**5. Ogni riga che non torna ha un prossimo passo.**
Mantieni, rivedi, elimina, costruisci (sostituiscilo con qualcosa di tuo) o disdetto. Una riga segnata per l’eliminazione resta finché non è registrata l’ultima fattura, poi diventa disdetta.

**6. Un ruolo responsabile per strumento.**
Scrivi il ruolo, non la persona. Così il foglio sopravvive ai cambi di posizione.

**7. Conta le stime prima di fidarti del totale.**
Il foglio Riepilogo mostra quale quota del costo mensile è confermata da fatture. Se metà del totale è fatta di stime, il totale è un intervallo.

---

## I fogli

| Foglio | Cosa contiene |
|---|---|
| Come si usa | Le regole qui sopra, in breve |
| Strumenti | Una riga per strumento, con formule per costo mensile, differenza e confronto |
| Aree | Costo mensile, numero di strumenti, stime e righe da chiarire per ogni area |
| Riepilogo | Costo mensile e annuale, quota confermata, righe da chiarire, strumenti da eliminare, importi sconosciuti |
| Impostazioni | Valuta di base e tolleranza del confronto |

## Colonne del foglio Strumenti

| Colonna | Cosa contiene |
|---|---|
| Strumento | Nome del prodotto |
| Area | A cosa serve: vendite, design, analytics, assistenza e così via |
| Responsabile | Il ruolo che decide su questo strumento |
| Stato | Mantieni, Rivedi, Elimina, Costruisci, Disdetto |
| Tipo di costo | Fisso, Stima, Sconosciuto, Gratuito, Commissione, Disdetto |
| Importo, Valuta, Periodo, Per, Utenti | Il prezzo così come lo paghi |
| Cambio in EUR | Il cambio usato in questa riga |
| Costo mensile, EUR | Formula |
| Contabilizzato il mese scorso, EUR | Dalla contabilità |
| Differenza, EUR | Formula: contabilizzato meno costo mensile |
| Confronto | Formula: Coincide, Da chiarire, Non registrato o Chiuso |
| Utilità 1 a 5 | Quanto mancherebbe al team |
| Si sovrappone a | Lo strumento che fa lo stesso lavoro |
| Prossimo passo | Una riga |

## I passi di ogni mese

1. Esporta quanto è costato ogni strumento il mese scorso secondo la contabilità.
2. Incolla gli importi nella colonna della contabilità. Non cambiare ancora nient’altro.
3. Filtra Confronto per “Da chiarire”. Chiedi il motivo a ogni responsabile.
4. Correggi la riga solo quando il motivo è noto. Scrivilo in Prossimo passo.
5. Aggiungi ogni strumento che è in contabilità e manca nel registro, anche se non ha ancora un responsabile.
6. Guarda Utilità e Si sovrappone a una volta a trimestre. Lì trovi gli strumenti che puoi eliminare.

Modello di Wojciech Luszczynski, wojciech.io.
