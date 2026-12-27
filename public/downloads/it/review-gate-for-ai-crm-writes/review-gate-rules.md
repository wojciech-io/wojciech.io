# Controllo per l’AI che scrive nel tuo CRM

Una pagina di regole, uno schema per le proposte di scrittura e un prompt di verifica. Usali quando un passaggio AI prepara una modifica al CRM e una persona deve approvarla.

## L’idea in tre righe

Il modello propone. Una persona approva una versione precisa. Un servizio separato scrive. Il modello non ha mai credenziali di scrittura per il CRM.

## Dieci regole

1. **Inizia da un’attività reversibile.** Scegli un punto in cui una persona controlla già il lavoro, come una richiesta in arrivo che ha bisogno di un riepilogo di qualificazione e di una risposta. Non iniziare da una modifica di massa.
2. **Un solo punto di scrittura.** Una sola funzione scrive nel CRM. Accetta una proposta approvata e nient’altro. Nessun altro codice, prompt o strumento può scrivere.
3. **Una proposta è fatta di dati.** L’AI restituisce una proposta strutturata secondo lo schema di questo kit. Chi verifica legge testo originale, campi estratti e azione uno accanto all’altro.
4. **Ogni valore ha bisogno di una prova.** Ogni campo compilato porta una citazione letterale dalla fonte. Se non puoi indicarne una, il campo resta vuoto.
5. **Detto e dedotto restano separati.** “Stiamo confrontando i fornitori” sostiene una nota sulla fase di acquisto. Non dice nulla del budget. Una conclusione del modello è `inferred`. Una frase del cliente è `observed`.
6. **Di’ chi l’ha detto.** Ogni citazione registra chi parla: cliente, venditore o sistema. L’impressione di un venditore non è una frase del cliente. Un impegno del venditore non è un bisogno del cliente.
7. **Elenca cosa manca.** Ogni lacuna porta la domanda che la colmerebbe. Un campo vuoto con una domanda è meglio di un’ipotesi plausibile.
8. **L’approvazione vale per una versione e un’azione.** Chi verifica approva la versione N per una destinazione precisa. Ogni modifica crea la versione N+1, che richiede una nuova approvazione. Se non corrispondono, il servizio non scrive.
9. **Rendi la scrittura ripetibile senza rischi.** Controlla i permessi al momento della scrittura, non quando la proposta è stata creata. Usa una chiave di idempotenza, così una richiesta ripetuta non crea una seconda scheda.
10. **Registra l’approvazione e il risultato.** Chi ha approvato quale versione, quando, e cosa ha risposto il CRM. Ti servirà la prima volta che qualcuno chiede perché un campo dice quello che dice.

## Cosa controlla il punto di scrittura

Il servizio di scrittura fa questi controlli prima di toccare il CRM. Ognuno è codice, non un prompt.

| Controllo | Rifiuta quando |
|---|---|
| Schema | La proposta non rispetta `write-proposal.schema.json` |
| Prova | Una citazione non compare alla lettera nella fonte che indica |
| Campi ammessi | Un campo non è nell’elenco dell’oggetto di destinazione |
| Approvazione | `approval` è vuoto, oppure `approved_revision` non è uguale a `revision` |
| Permesso | Chi approva non può scrivere su quell’oggetto del CRM |
| Idempotenza | La chiave è già stata usata |

## Testare a livelli

| Livello | Cosa controlla | Strumento |
|---|---|---|
| Assegnazione, campi mancanti, permessi | Regole che puoi formulare con esattezza | Test con script e un modello sostitutivo che dà risposte fisse |
| Estrazione con prove | Se ogni valore deriva dalla sua citazione | Il prompt di verifica di questo kit e il controllo letterale nel codice |
| Input ambigui | Testi vaghi, contraddittori o ostili | Test a parte con il modello su pochi casi difficili, registrati ogni volta che cambi il prompt |
| Utilità nella pratica | Se chi verifica risparmia tempo | Un pilota seguito da una persona. Un test locale non può rispondere. |

## Misure del pilota

Seguile durante il pilota. Non citarne nessuna come risultato finché un pilota verificato non l’ha prodotta.

- Bozze accettate: quante volte chi verifica approva senza modifiche.
- Modifiche per bozza accettata.
- Valori senza prova trovati nella verifica.
- Tempo fino alla prima risposta utile.

## Contenuto del kit

| File | A cosa serve |
|---|---|
| `write-proposal.schema.json` | JSON Schema (draft 2020-12) per la proposta. Contiene le regole 4 a 8, quindi una cattiva proposta viene respinta prima che qualcuno la legga. |
| `example-proposal.json` | Una proposta valida su una richiesta fittizia, con due lacune. |
| `evaluator-prompt.md` | Il prompt per il secondo modello, che confronta una proposta con la sua fonte. Tratta la fonte come dati e segnala ogni istruzione nascosta al suo interno. |

## La proposta in breve

```
proposal_id, revision
source          tipo + riferimento stabile al testo originale
destination     sistema, oggetto, operazione (create o update), ID della scheda
fields[]        campo, valore, stato (observed | inferred | missing),
                evidence[] (riferimento alla fonte, chi parla, citazione letterale)
gaps[]          campo + la domanda da fare
proposed_action riepilogo in una frase + chiave di idempotenza
approval        approved_by, approved_at, approved_revision (lo compila una persona)
```

Le regole dello schema che contano: un campo `missing` ha valore null e nessuna prova. Un campo `observed` o `inferred` ha un valore e almeno una citazione. Una citazione `observed` viene dal cliente o dal sistema, mai dal venditore.

## Da dove viene

Da un prototipo che riceve una richiesta e annota i fatti che può dimostrare. Poi mette una bozza in una coda di verifica. È nato come esercizio in un processo di selezione, con test via script su un modello sostitutivo e un test con un modello reale registrato a parte. Un pilota collegato, che trasforma note di meeting approvate in una bozza di qualificazione, è fermo in attesa di una decisione su come trattare i dati. Le regole qui sopra sono il progetto che hanno in comune.

---

Vuoi questo controllo progettato per il tuo CRM e il tuo agente? Prenota una chiamata su wojciech.io/contact.
