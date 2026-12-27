# Test: Sichtbarkeit in der AI-Suche

Eine Tabelle mit 30 wiederholbaren Fragen, eine Methode zum Zählen von Quellenangaben und Besuchen und ein Monatsprotokoll. Der Test fragt, ob ein Käufer auf Ihrer Website eine belegte Antwort auf eine Aufgabe findet, die er erledigen muss.

Dateien in diesem Paket:

| Datei | Wofür |
|---|---|
| `test-set-30-questions.csv` | 30 Fragenvorlagen in sechs Gruppen, mit erfundenen Beispielen |
| `monthly-run-log-template.csv` | Eine Zeile pro Durchlauf, rohe Beobachtungen |
| `monthly-summary-template.csv` | Eine Zeile pro Suchmaschine und Monat, Zahlen und die nächste Änderung |

## 1. Ihre 30 Fragen zusammenstellen

Sechs Gruppen mit je fünf Fragen. Jede Gruppe steht für eine andere Absicht des Käufers, damit ein Gewinn in einer keinen Verlust in einer anderen verdeckt.

| Gruppe | Der Käufer fragt | Seite, die antworten sollte |
|---|---|---|
| Problem | „Warum passiert uns das?“ | Artikel zum Problem oder Projekt |
| Kategorie | „Was ist das, und wie sieht es gut aus?“ | Definitionen und Checklisten |
| Anleitung | „Wie mache ich das?“ | Anleitungen und Nachschlageseiten |
| Bewertung | „Worauf soll ich achten, und wann brauche ich Hilfe?“ | Kaufratgeber, Seite zum Umfang |
| Vergleich | „Dies oder das?“ | Vergleiche und Entscheidungshilfen |
| Marke | „Wer sind Sie, und passen Sie zu uns?“ | Über uns, Leistungen, Integrationen |

Füllen Sie die `{platzhalter}` mit Ihren eigenen Begriffen. Schreiben Sie die Frage so, wie ein Käufer sie tippen würde, nicht wie Ihre Marketingseite sie formuliert. Notieren Sie in `fakten_der_antwort` zwei oder drei Fakten von Ihrer eigenen Seite, die eine korrekte Antwort enthalten muss. Ohne sie können Sie die Richtigkeit später nicht bewerten. Geben Sie jeder Frage eine zuständige Person: wer die Seite repariert, wenn die Antwort falsch ist.

Frieren Sie das Set ein. Ändern Sie eine Frage nur, indem Sie eine neue ID anlegen, damit die Monate vergleichbar bleiben.

## 2. Den Durchlauf vorher festlegen

Ein Durchlauf ist eine einzelne Frage an eine Suchmaschine an einem Tag in einer frischen Sitzung.

- Nutzen Sie eine frische Sitzung ohne Gedächtnis und eigene Anweisungen, wo die Suchmaschine das erlaubt. Notieren Sie, ob die Websuche an war.
- Notieren Sie Name und Modus der Suchmaschine in `modus_und_einstellungen`. Ein anderer Modus zählt als andere Suchmaschine.
- Stellen Sie jede Frage in jeder Suchmaschine gleich oft. Drei Mal ist ein brauchbares Minimum, weil Antworten schwanken. Bei 30 Fragen und drei Durchläufen sind das 90 Durchläufe pro Suchmaschine und Monat.
- Speichern Sie die vollständige Antwort und ihre Links. Alles Weitere wird aus dem gespeicherten Text gezählt, nicht aus der Erinnerung.

## 3. Was zählt

Legen Sie diese Definitionen einmal fest und schreiben Sie sie in Ihr Protokoll. Ändern Sie sie nicht mitten in der Reihe.

| Begriff | Zählt, wenn |
|---|---|
| **Erwähnung** | Die Antwort nennt Ihre Marke, Ihr Produkt oder Ihre Domain im Text |
| **Nutzbarer Link** | Die Antwort verlinkt auf eine Seite Ihrer Domain, die lädt und um die es in der Antwort geht |
| **Korrekte Quellenangabe** | Ein nutzbarer Link, und die Aussage, die die Antwort ihm zuschreibt, steht auf dieser Seite |
| **Korrekte Antwort** | Die Antwort enthält die `fakten_der_antwort` zu dieser Frage und sagt nichts, dem Ihre Seite widerspricht |

Eine Erwähnung ohne Link ist eine Erwähnung. Ein Link, dessen Aussage nicht auf der Seite steht, zählt nur als nutzbarer Link. Notieren Sie es und verbessern Sie die Seite oder ihren Aufbau.

## 4. Zählen

Für jede Suchmaschine und jeden Monat, aus dem Protokoll:

- Erwähnungsrate = Durchläufe mit Erwähnung ÷ Durchläufe.
- Rate der eigenen Domain = Durchläufe, die Ihre Domain als Quelle nennen ÷ Durchläufe.
- Rate korrekter Quellenangaben = Durchläufe mit korrekter Quellenangabe ÷ Durchläufe.
- Rate korrekter Antworten = Durchläufe mit korrekter Antwort ÷ Durchläufe.

Geben Sie alle vier auch als Anzahl an (etwa „12 von 90“), damit man sieht, wie klein die Basis ist. Fassen Sie Suchmaschinen nicht zu einer Zahl zusammen. Vergleichen Sie keinen Monat mit anderen Fragen oder einer anderen Zahl von Durchläufen.

## 5. Besuche

Quellenangaben sind das, was eine Suchmaschine sagt. Besuche sind das, was Ihre Analytics sieht. Halten Sie beides in getrennten Spalten und lesen Sie es nebeneinander.

1. Listen Sie in Ihrer Analytics die Sitzungen auf, die von einer der getesteten Suchmaschinen kamen. Die genauen Hostnamen stehen in Ihrem eigenen Bericht zu Verweisen.
2. Nehmen Sie die Einstiegsseiten dieser Sitzungen und gleichen Sie sie mit den Seiten ab, auf die die Quellenangaben zeigen.
3. Notieren Sie für diese Sitzungen den nächsten Schritt, den Sie ohnehin messen, etwa ein Formular oder eine Buchung.
4. Tragen Sie die drei Zahlen in `monthly-summary-template.csv` ein: `sitzungen_aus_ai`, `wichtigste_einstiegsseite`, `naechste_schritte_aus_ai`.

Die Zahl der Besuche ist ein Minimum. Eine Antwort kann ohne Klick genügen, und ein Klick kann ohne Verweis ankommen. Eine Seite, die oft genannt und selten besucht wird, ist ein anderes Problem als eine Seite, die besucht und nie genannt wird.

## 6. Aus der Zählung eine Änderung machen

Wählen Sie jeden Monat die Änderung, für die die Daten sprechen. Machen Sie nicht fünf.

| Sie sehen | Zuerst prüfen |
|---|---|
| Marke bei einer Kategorie-Frage nie erwähnt | Gibt es eine Seite, deren erster Satz den Begriff erklärt? |
| Eigene Domain genannt, aber die Antwort ist falsch | Die Seite ist unklar oder der wichtige Fakt steht zu tief. Holen Sie ihn nach oben und sagen Sie ihn deutlich. |
| Richtige Seite, keine Quellenangabe | Lassen sich die öffentliche Seite und ihre kanonische Adresse ohne Login und Skript abrufen? Passen die strukturierten Daten zum sichtbaren Inhalt? |
| Wettbewerber genannt, Sie nicht, bei einer Vergleichsfrage | Vielleicht fehlt Ihnen eine Vergleichsseite. |
| Genannt und besucht, aber kein nächster Schritt | Die Seite antwortet und führt nirgendwohin. Das ist ein Problem der Seite. |

Schreiben Sie die Änderung in `aenderung_seit_letztem_monat`. Stellen Sie im nächsten Monat dieselben 30 Fragen und vergleichen Sie Gleiches mit Gleichem.

## 7. Das Monatsprotokoll

1. Stellen Sie die 30 Fragen in jeder Suchmaschine, je drei Durchläufe. Speichern Sie die Antworten.
2. Füllen Sie eine Zeile pro Durchlauf in `monthly-run-log-template.csv` aus.
3. Füllen Sie eine Zeile pro Suchmaschine in `monthly-summary-template.csv` aus.
4. Gehen Sie die fünf Prüfungen aus Abschnitt 6 mit den Lücken des Monats durch.
5. Wählen Sie eine Änderung. Notieren und veröffentlichen Sie sie.
6. Im nächsten Monat von vorn. Fügen Sie erst Fragen hinzu, wenn das Set einige Monate gelaufen ist.

Die Beispielzeilen nutzen erfundene Suchmaschinen, eine erfundene Firma und erfundene Zahlen. Sie zeigen den Aufbau und nichts über das Verhalten echter Suchmaschinen. Löschen Sie sie, bevor Sie anfangen.

---

Soll ich dieses Set für Ihre Seiten bauen und durchführen? Buchen Sie ein Gespräch: wojciech.io/contact.
