# Audit: vom Formular ins CRM

Eine Checkliste mit 15 Punkten für jeweils ein Formular. Sie zeigt, ob eine Anfrage von der Website mit der richtigen Quelle, der richtigen zuständigen Person und einer laufenden Frist im Vertrieb ankommt. Dazu gehört die Tabelle für Testanfragen (`test-submission-sheet.csv`).

**So nutzen Sie sie.** Wählen Sie ein Formular. Gehen Sie die 15 Punkte der Reihe nach durch. Markieren Sie jeden mit Bestanden, Nicht bestanden oder Trifft nicht zu und notieren Sie, was Sie gesehen haben, nicht was das Setup Ihrer Meinung nach tut. Schicken Sie dann eine Testanfrage ab und füllen Sie eine Zeile der Tabelle aus. Danach kommt das nächste Formular.

**Stopp-Regel.** Nicht bestanden bei Punkt 7, 8, 12 oder 15 heißt, dass Leads verloren gehen oder ohne zuständige Person liegen bleiben können. Reparieren Sie das vor allem anderen.

---

## 1. Felder

**1. Jedes Formularfeld gehört zu genau einem CRM-Feld.**
Bestanden, wenn es eine schriftliche Tabelle mit Formularfeld, CRM-Objekt, CRM-Feld und Typ gibt. Nicht bestanden: ein Feld, das „irgendwohin“ geht, und niemand kann sagen, wohin.

**2. Pflichtfeld heißt Pflichtfeld auf beiden Seiten.**
Bestanden, wenn ein Pflichtfeld des Formulars nie leer im CRM ankommt oder dort einen sichtbaren Standardwert wie „nicht angegeben“ hat. Nicht bestanden: ein leerer Wert, den der Vertrieb als „nicht gefragt“ liest.

**3. Freitext landet dort, wo ihn ein Mensch liest.**
Bestanden, wenn die Nachricht, die Option „Sonstiges“ und jede lange Antwort in einem Feld stehen, das im Datensatz sichtbar und nicht abgeschnitten ist. Nicht bestanden: Der Wunsch steht nur in einer Benachrichtigungs-E-Mail.

## 2. Quelle und UTM

**4. Die UTM-Werte des ersten Besuchs stehen im Datensatz.**
Bestanden, wenn source, medium, campaign, content und term beim ersten Besuch erfasst und am Lead gespeichert werden und ein späterer Besuch sie nicht überschreibt. Nicht bestanden: Bei jedem Lead steht „direct“ oder die Quelle des letzten Klicks vor dem Formular.

**5. Der Datensatz nennt Formular und Seite.**
Bestanden, wenn die Kennung des Formulars und die Adresse der Seite am Lead gespeichert sind. Nicht bestanden: drei Formulare, deren Leads sich nicht unterscheiden lassen.

**6. Die Einwilligung ist als Wert und Zeitstempel gespeichert.**
Bestanden, wenn die Antwort zur Einwilligung und ihr Zeitpunkt im Datensatz stehen. Nicht bestanden: ein Häkchen, das es nur im Formular gibt.

## 3. Zuständige Person

**7. Eine schriftliche Regel bestimmt, wer zuständig ist.**
Bestanden, wenn Sie die Regel für jedes Formular in einem Satz nennen können (nach Region, Segment, Produkt oder reihum) und das CRM sich daran hält. Nicht bestanden: Den Lead bekommt, wer ihn zuerst sieht.

**8. Passt keine Regel, gibt es eine Ersatzperson.**
Bestanden, wenn eine Anfrage ohne passende Regel an eine Person oder in eine Liste geht, die jemand täglich ansieht. Nicht bestanden: eine Ansicht „nicht zugewiesen“, die niemand öffnet.

**9. Die zuständige Person erfährt es dort, wo sie arbeitet.**
Bestanden, wenn die Benachrichtigung in dem Tool ankommt, das ohnehin offen ist (CRM-Aufgabe, Chat-Kanal, Push aufs Handy), mit Link zum Datensatz. Nicht bestanden: eine E-Mail an ein gemeinsames Postfach.

## 4. Antwortfrist

**10. Jedes Formular hat eine Antwortfrist, und die Uhr läuft im Datensatz.**
Bestanden, wenn die Frist pro Formular schriftlich feststeht und das CRM „eingegangen am“ und „erste Antwort am“ speichert. Nicht bestanden: ein Versprechen auf der Website ohne ein Feld, das es misst.

**11. Eine verpasste Frist meldet sich bei der Leitung oder der Vertretung.**
Bestanden, wenn ein Lead über der Frist eine Meldung an die Leitung oder die Vertretung auslöst. Nicht bestanden: ein Bericht, den jemand montags ansehen soll.

## 5. Datensatz

**12. Eine zweite Anfrage wird mit der bestehenden Person oder Firma verknüpft.**
Bestanden, wenn zwei Anfragen von derselben E-Mail-Adresse einen Kontakt ergeben und die zweite als neue Aktivität erscheint. Nicht bestanden: zwei Kontakte oder eine zweite Anfrage, die die erste still überschrieben hat.

**13. Der Datensatz reicht zum Handeln, und die Bestätigung stimmt.**
Bestanden, wenn die zuständige Person ohne ein weiteres Tool sieht, wer gefragt hat, was gefragt wurde, von welcher Seite und was als Nächstes passiert, und wenn die Bestätigung an den Absender dem entspricht, was die Zuweisung wirklich tut. Nicht bestanden: „Wir antworten innerhalb eines Tages“ bei einem Formular, das in einer Liste ohne Frist landet.

**14. Das Mess-Event wird pro Anfrage genau einmal ausgelöst.**
Bestanden, wenn eine Anfrage ein Conversion-Event mit der Kennung des Formulars erzeugt. Nicht bestanden: null Events (Werbeblocker, defekter Trigger) oder zwei (Danke-Seite neu geladen).

## 6. Test

**15. Nach jeder Änderung läuft eine Testanfrage, und das Ergebnis wird notiert.**
Bestanden, wenn auf jede Änderung am Formular, an der CRM-Zuordnung oder an der Regel eine Testanfrage folgt, die in der Tabelle steht, und jedes Formular in festen Abständen erneut getestet wird. Nicht bestanden: Sie erfahren vom Fehler, weil ein Interessent ihn erwähnt.

---

## Auswertung

| Ergebnis | Bedeutung |
|---|---|
| Alle 15 bestanden | Der Weg ist nachvollziehbar. Testen Sie weiter in festen Abständen. |
| Nicht bestanden nur bei 1 bis 6, 9, 10, 11, 13, 14 | Leads kommen an und haben eine zuständige Person, aber Kontext geht verloren oder Sie können nicht messen. Reparieren Sie in der Reihenfolge der Liste. |
| Nicht bestanden bei 7, 8, 12 oder 15 | Leads können verschwinden oder doppelt entstehen. Stoppen Sie andere Arbeiten an diesem Formular. |

Behalten Sie diese drei Fälle immer im Test. Sie prüfen die Stellen, an denen die Übergabe am ehesten scheitert.

1. **Saubere Anfrage** mit UTM-Parametern in der Adresse.
2. **Ohne UTM, wiederkehrender Besucher**, dieselbe E-Mail-Adresse wie ein bestehender Kontakt.
3. **Keine passende Regel**, etwa eine Region oder ein Segment, das Ihre Regeln nicht abdecken.

## Die Tabelle für Testanfragen

`test-submission-sheet.csv` hat eine Zeile pro Test. Spalten:

| Spalte | Was Sie eintragen |
|---|---|
| `test_id` | Eine fortlaufende Nummer |
| `datum`, `tester` | Wann, und wer getestet hat |
| `formular`, `seite` | Welches Formular, auf welcher Seite |
| `testfall` | Sauber, Rückkehr ohne UTM, keine passende Regel, langer Freitext, außerhalb der Arbeitszeit |
| `gesendete_email`, `utm_*` | Die Testadresse und die UTM-Werte, die Sie in die Adresse gesetzt haben |
| `erwartet_zustaendig`, `tatsaechlich_zustaendig` | Laut Regel, und laut CRM |
| `crm_datensatz` | Link oder ID des Datensatzes, den die Anfrage erzeugt oder geändert hat |
| `utm_im_crm`, `einwilligung_im_crm` | Ja oder nein, nach einem Blick in den Datensatz |
| `minuten_bis_datensatz`, `minuten_bis_meldung` | Mit der Uhr gemessen, nicht geschätzt |
| `bestaetigung_stimmt` | Ja oder nein |
| `anzahl_events` | Aus dem Tag-Debugger oder dem Event-Protokoll |
| `duplikat_erzeugt` | Ja oder nein |
| `ergebnis` | Bestanden, Nicht bestanden |
| `wer_repariert`, `notizen` | Wer es behebt, und was Sie gesehen haben |

Die Beispielzeilen nutzen ein erfundenes Formular und Adressen unter example.test. Löschen Sie sie, bevor Sie anfangen.

Nutzen Sie Testadressen, die Ihnen gehören, und räumen Sie die Testdatensätze danach auf, damit sie nicht in Berichten landen.

---

Soll ich das in Ihrem System prüfen? Buchen Sie ein Gespräch: wojciech.io/contact.
