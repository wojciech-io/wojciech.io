# Audit: dal modulo al CRM

Una checklist di 15 punti per un modulo alla volta. Ti dice se una richiesta dal sito arriva alle vendite con la fonte giusta, il responsabile giusto e un tempo che scorre. Usala con il foglio degli invii di prova (`test-submission-sheet.csv`).

**Come usarla.** Scegli un modulo. Percorri i 15 punti in ordine. Segna ciascuno come Superato, Errore o Non applicabile, e scrivi quello che hai visto, non quello che pensi faccia il sistema. Poi fai un invio di prova e compila una riga del foglio. Ripeti con il modulo successivo.

**Regola di stop.** Un Errore al punto 7, 8, 12 o 15 significa che dei lead possono andare persi o restare senza responsabile. Sistemalo prima di tutto il resto.

---

## 1. Campi

**1. Ogni campo del modulo va in un solo campo del CRM.**
Superato se esiste una tabella scritta con campo del modulo, oggetto del CRM, campo del CRM e tipo. Errore: un campo che “va da qualche parte” e nessuno sa dire dove.

**2. Obbligatorio significa obbligatorio da entrambe le parti.**
Superato se un campo obbligatorio nel modulo non arriva mai vuoto nel CRM, o arriva con un valore visibile come “non indicato”. Errore: un valore vuoto che le vendite leggono come “non chiesto”.

**3. Il testo libero arriva dove lo legge una persona.**
Superato se il messaggio, l’opzione “altro” e ogni risposta lunga finiscono in un campo visibile nella scheda e non tagliato. Errore: la richiesta esiste solo in un’email di notifica.

## 2. Fonte e UTM

**4. I valori UTM della prima visita sono salvati nella scheda.**
Superato se source, medium, campaign, content e term si registrano quando il visitatore arriva per la prima volta, si salvano sul lead e una visita successiva non li sovrascrive. Errore: ogni lead dice “direct” o porta la fonte dell’ultimo clic prima del modulo.

**5. La scheda dice quale modulo e quale pagina.**
Superato se l’identificativo del modulo e l’indirizzo della pagina sono salvati con il lead. Errore: tre moduli che danno lead impossibili da distinguere.

**6. Il consenso è salvato come valore e con data e ora.**
Superato se la risposta e il momento in cui è stata data sono nella scheda. Errore: una casella che esiste nel modulo e da nessun’altra parte.

## 3. Responsabile

**7. Una regola di assegnazione scritta decide il responsabile.**
Superato se sai dire in una frase la regola di ogni modulo (per area, segmento, prodotto o a turno) e il CRM la rispetta. Errore: il lead va a chi lo vede per primo.

**8. Un responsabile di riserva prende ciò che non rientra.**
Superato se un invio che non rientra in nessuna regola va a una persona o in una coda che qualcuno guarda ogni giorno. Errore: una vista “non assegnati” che nessuno apre.

**9. L’avviso arriva dove il responsabile lavora.**
Superato se l’avviso arriva nello strumento che il responsabile tiene già aperto (attività nel CRM, canale di chat, notifica sul telefono), con il link alla scheda. Errore: un’email a una casella condivisa.

## 4. Tempo di risposta

**10. Ogni modulo ha un tempo di risposta e la scheda tiene il conto.**
Superato se il tempo di ogni modulo è scritto e il CRM salva “inviato il” e “prima risposta il”. Errore: una promessa sul sito senza un campo che la misuri.

**11. Un tempo superato avvisa un responsabile del team o un sostituto.**
Superato se un lead oltre il tempo fa partire un avviso a un responsabile del team o a un sostituto. Errore: un report che qualcuno dovrebbe guardare il lunedì.

## 5. Scheda

**12. Un secondo invio si aggancia alla persona o azienda già presente.**
Superato se due invii dalla stessa email danno un solo contatto e il secondo compare come nuova attività. Errore: due contatti, oppure un secondo invio che ha sovrascritto il primo in silenzio.

**13. La scheda basta per agire e la conferma dice il vero.**
Superato se il responsabile vede chi ha chiesto, cosa ha chiesto, da quale pagina e cosa succede dopo, senza aprire un altro strumento, e se la conferma inviata a chi scrive corrisponde a ciò che farà davvero l’assegnazione. Errore: “rispondiamo entro un giorno” su un modulo che finisce in una coda senza tempi.

**14. L’evento di misurazione scatta una volta per invio.**
Superato se un invio produce un evento di conversione con l’identificativo del modulo. Errore: zero eventi (blocco della pubblicità, trigger rotto) o due (pagina di ringraziamento ricaricata).

## 6. Test

**15. Dopo ogni modifica si fa un invio di prova e si annota il risultato.**
Superato se ogni modifica al modulo, al collegamento con il CRM o alla regola è seguita da un invio di prova annotato nel foglio, e ogni modulo si riprova a intervalli fissi. Errore: scopri il guasto perché te ne parla un potenziale cliente.

---

## Esito

| Risultato | Significato |
|---|---|
| Tutti e 15 superati | Il percorso si può seguire. Continua con i test a intervalli fissi. |
| Errori solo nei punti 1 a 6, 9, 10, 11, 13, 14 | I lead arrivano e hanno un responsabile, ma perdi contesto o non puoi misurare. Sistema nell’ordine dell’elenco. |
| Un Errore nei punti 7, 8, 12 o 15 | Dei lead possono andare persi o sdoppiarsi. Ferma ogni altro lavoro su questo modulo. |

Tieni sempre questi tre casi nei tuoi test. Toccano i punti in cui il passaggio si rompe più facilmente.

1. **Invio pulito** con parametri UTM nell’indirizzo.
2. **Senza UTM, visitatore che torna**, con la stessa email di un contatto già presente.
3. **Nessuna regola adatta**, per esempio un’area o un segmento che le tue regole non coprono.

## Il foglio degli invii di prova

`test-submission-sheet.csv` ha una riga per test. Colonne:

| Colonna | Cosa scrivi |
|---|---|
| `id_test` | Un numero progressivo |
| `data`, `chi_testa` | Quando, e chi l’ha fatto |
| `modulo`, `pagina` | Quale modulo, su quale pagina |
| `caso` | Pulito, ritorno senza UTM, nessuna regola adatta, testo libero lungo, fuori orario |
| `email_inviata`, `utm_*` | L’email di prova e i valori UTM che hai messo nell’indirizzo |
| `responsabile_atteso`, `responsabile_effettivo` | Secondo la regola, e secondo il CRM |
| `scheda_crm` | Link o ID della scheda creata o modificata dall’invio |
| `utm_nel_crm`, `consenso_nel_crm` | Sì o no, dopo aver letto la scheda |
| `minuti_alla_scheda`, `minuti_all_avviso` | Misurati con l’orologio, non stimati |
| `conferma_corretta` | Sì o no |
| `numero_eventi` | Letto nel debugger dei tag o nel registro degli eventi |
| `duplicato` | Sì o no |
| `esito` | Superato, Errore |
| `chi_sistema`, `note` | Chi lo sistema, e cosa hai visto |

Le righe di esempio usano un modulo fittizio e indirizzi example.test. Cancellale prima di iniziare.

Usa email di prova che controlli tu e poi ripulisci le schede di test, così non entrano nei report.

---

Vuoi che lo faccia sul tuo sistema? Prenota una chiamata su wojciech.io/contact.
