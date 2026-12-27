# Kostenliste für SaaS-Tools: die Anleitung

Eine Liste aller Softwaretools, die eine Firma bezahlt, mit einem Monatsbetrag pro Tool und einem Abgleich mit der Buchhaltung einmal im Monat. Sie beantwortet zwei Fragen: Was kostet unsere Software im Monat, und welche Zeilen kann niemand erklären? Die Arbeitsmappe (`saas-tool-cost-ledger.xlsx`) rechnet. Die CSV-Datei (`tool-cost-ledger-sample.csv`) enthält dieselben Beispielzeilen für Tools, die keine Formeln lesen.

Alle Tools, zuständigen Personen und Beträge in den Dateien sind erfunden.

---

## Die Regeln

**1. Eine Zeile pro Tool, auch für kostenlose.**
Ein kostenloser Tarif mit Limit sind Kosten, die noch kommen. Steht er nicht auf der Liste, merkt niemand, wann er Geld kostet.

**2. Tragen Sie den Preis so ein, wie Sie ihn zahlen.**
Betrag, Währung, Zeitraum (Monat, Jahr oder einmalig) und pro (pauschal oder pro Nutzer). Die Arbeitsmappe macht daraus einen Monatsbetrag in Euro: Jahrespreis durch zwölf, Preis pro Nutzer mal Nutzer, fremde Währung mal Kurs. Schreiben Sie den Kurs in die Zeile, damit Sie sehen, womit gerechnet wurde.

**3. Sagen Sie, wie sicher Sie sind.**
Die Kostenart ist Fest (steht auf einer Rechnung), Schätzung (nach Verbrauch oder aus dem Gedächtnis), Unbekannt (niemand hat die Rechnung gefunden), Kostenlos, Gebühr oder Gekündigt. Ein unbekannter Betrag bleibt als unbekannt markiert. Tragen Sie nie eine Null ein, damit die Summe vollständig aussieht.

**4. Die Buchhaltung überschreibt nie die Kostenliste.**
Übertragen Sie einmal im Monat, was jedes Tool laut Buchhaltung gekostet hat, in die Spalte Gebucht. Der Abgleich zeigt, welche Zeilen innerhalb der Toleranz aus dem Blatt Einstellungen liegen und welche zu klären sind. Ändern Sie die Kostenliste erst, wenn jemand die Abweichung angesehen hat und den Grund kennt: mehr Nutzer, neuer Preis, späte Rechnung, ein Tool, das niemand gekündigt hat.

**5. Jede abweichende Zeile bekommt einen nächsten Schritt.**
Behalten, prüfen, streichen, selbst bauen (durch etwas Eigenes ersetzen) oder gekündigt. Eine Zeile mit Streichen bleibt, bis die letzte Rechnung gebucht ist, dann wird sie zu Gekündigt.

**6. Eine zuständige Rolle pro Tool.**
Schreiben Sie die Rolle, nicht den Namen. So übersteht die Tabelle Personalwechsel.

**7. Zählen Sie die Schätzungen, bevor Sie der Summe trauen.**
Das Blatt Übersicht zeigt, welcher Anteil der Monatskosten durch Rechnungen belegt ist. Besteht die Hälfte der Summe aus Schätzungen, ist die Summe eine Spanne.

---

## Die Blätter

| Blatt | Was darin steht |
|---|---|
| Anleitung | Die Regeln oben, kurz |
| Tools | Eine Zeile pro Tool, mit Formeln für Monatskosten, Abweichung und Abgleich |
| Bereiche | Monatskosten, Zahl der Tools, Schätzungen und zu klärende Zeilen pro Bereich |
| Übersicht | Kosten pro Monat und Jahr, belegter Anteil, zu klärende Zeilen, Tools mit Streichen, unbekannte Beträge |
| Einstellungen | Basiswährung und Toleranz für den Abgleich |

## Spalten im Blatt Tools

| Spalte | Was hineinkommt |
|---|---|
| Tool | Name des Produkts |
| Bereich | Wofür es da ist: Vertrieb, Design, Analytics, Support und so weiter |
| Zuständig | Die Rolle, die darüber entscheidet |
| Status | Behalten, Prüfen, Streichen, Selbst bauen, Gekündigt |
| Kostenart | Fest, Schätzung, Unbekannt, Kostenlos, Gebühr, Gekündigt |
| Betrag, Währung, Zeitraum, Pro, Nutzer | Der Preis, wie Sie ihn zahlen |
| Kurs zu EUR | Der Kurs für diese Zeile |
| Monatskosten, EUR | Formel |
| Gebucht im Vormonat, EUR | Aus der Buchhaltung |
| Abweichung, EUR | Formel: gebucht minus Monatskosten |
| Abgleich | Formel: Stimmt, Zu klären, Nicht gebucht oder Beendet |
| Nutzen 1 bis 5 | Wie sehr es dem Team fehlen würde |
| Überschneidung mit | Das Tool, das dieselbe Aufgabe erledigt |
| Nächster Schritt | Eine Zeile |

## Die Schritte pro Monat

1. Exportieren Sie, was jedes Tool im Vormonat laut Buchhaltung gekostet hat.
2. Fügen Sie die Beträge in die Spalte Gebucht ein. Ändern Sie sonst noch nichts.
3. Filtern Sie den Abgleich nach „Zu klären“. Fragen Sie jede zuständige Person nach dem Grund.
4. Korrigieren Sie die Zeile erst, wenn der Grund bekannt ist. Schreiben Sie ihn in Nächster Schritt.
5. Ergänzen Sie jedes Tool, das gebucht ist und in der Liste fehlt, auch wenn noch niemand zuständig ist.
6. Sehen Sie einmal im Quartal auf Nutzen und Überschneidung. Dort finden Sie die Tools, die wegkönnen.

Vorlage von Wojciech Luszczynski, wojciech.io.
