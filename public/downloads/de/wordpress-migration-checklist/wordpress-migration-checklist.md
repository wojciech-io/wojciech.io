# Checkliste für den Umzug von WordPress

Eine Checkliste mit 20 Punkten, um eine Firmenwebsite von WordPress auf eine neue Technik umzuziehen, ohne Suchtraffic, Inhalte oder Einwilligungen zu verlieren. Sie geht von einer statischen oder fast statischen neuen Website aus, von einer privaten Kopie zum Prüfen und einem Domainwechsel an einem Tag. Dazu gehört die Vorlage für Weiterleitungen (`redirect-map-template.csv`).

**So nutzen Sie sie.** Gehen Sie die Punkte der Reihe nach durch. Markieren Sie jeden mit Bestanden, Nicht bestanden oder Trifft nicht zu und notieren Sie, was Sie gesehen haben, nicht was das Setup tun soll. Die Punkte 1 bis 8 beginnen Wochen vor dem Start. Die Punkte 9 bis 20 prüfen Sie am Tag vor dem Wechsel noch einmal auf der privaten Kopie.

**Stopp-Regel.** Nicht bestanden bei Punkt 3, 6, 12, 15 oder 18 heißt, dass am Umzugstag Suchtraffic, Inhalte oder Einwilligungen verloren gehen können. Wechseln Sie die Domain erst, wenn diese Punkte bestanden sind.

---

## 1. Bestandsliste

**1. Jede alte Adresse steht in einer Liste.**
Bestanden, wenn eine Tabelle jede Adresse enthält, unter der die alte Website antwortet: Seiten, Beiträge, Kategorien, Tags, Autorenseiten, Anhänge, Feeds und alte Weiterleitungen aus Plugins. Quellen: die Sitemap, ein Crawl, ein Jahr Einstiegsseiten aus der Analytics und ein Jahr Suchklicks. Nicht bestanden: eine Liste nur aus der Sitemap, in der die meisten Anhänge und Tags fehlen.

**2. Zu jeder Adresse stehen die Daten dabei.**
Bestanden, wenn jede Zeile Besuche und Suchklicks eines Jahres zeigt und ob andere Websites darauf verlinken. Nicht bestanden: Entscheidungen nach Seitentiteln.

**3. Zu jeder Adresse gibt es eine Entscheidung.**
Bestanden, wenn jede Zeile behalten, verschieben, zusammenlegen oder entfernen sagt, mit Begründung. Nicht bestanden: „Wir leiten einfach alles auf die Startseite“, was Suchmaschinen als versteckten Fehler werten.

**4. Alte Weiterleitungen aus Plugins sind eingearbeitet.**
Bestanden, wenn die Weiterleitungen aus den Plugins und der Serverkonfiguration der alten Website exportiert und in die Liste übernommen sind, damit keine alte Kette als zwei Sprünge weiterlebt. Nicht bestanden: eine neue Weiterleitung auf eine Adresse, die schon die alte Website weitergeleitet hat.

## 2. Weiterleitungen

**5. Dauerhaft, vorübergehend und entfernt sind bewusst gewählt.**
Bestanden, wenn verschobene Seiten eine dauerhafte Weiterleitung haben, kurzzeitige eine vorübergehende und entfernte Seiten ohne Nachfolger mit 410 antworten statt auf eine fremde Seite zu leiten. Nicht bestanden: ein Statuscode für alle Zeilen.

**6. Jede Weiterleitung erreicht mit einem Sprung eine funktionierende Seite.**
Bestanden, wenn ein Test jeder Regel folgt und bei einer Kette, einer Schleife oder einem Ziel ohne Status 200 anschlägt. Nicht bestanden: eine Liste, die mit zehn Klicks geprüft wurde.

**7. Muster sind mit echten alten Adressen getestet.**
Bestanden, wenn jede Platzhalter- oder Musterregel mit mindestens drei echten Adressen aus der Bestandsliste getestet ist, darunter eine mit Schrägstrich am Ende und eine mit Parametern. Nicht bestanden: ein Muster, das auch Seiten trifft, die es nicht treffen soll.

**8. Medien behalten ihre alte Adresse.**
Bestanden, wenn alte Dateiadressen (Bilder und Dokumente, auf die andere Websites, E-Mails und PDFs verlinken) weiter antworten, unter dem alten Pfad oder Datei für Datei weitergeleitet. Nicht bestanden: kaputte Bilder in jedem alten Newsletter.

## 3. Inhalte

**9. Artikel werden per Skript übernommen.**
Bestanden, wenn Beiträge per Skript übernommen und Wort für Wort mit dem alten Text verglichen werden und der Import bei jedem geänderten Wort stoppt. Nicht bestanden: von Hand kopierter Text, in dem ein paar Sätze fehlen.

**10. Bilder werden einmal verkleinert, beim Import.**
Bestanden, wenn Bilder in einem modernen Format und in den Größen der neuen Vorlagen vorliegen und die Originale erhalten bleiben. Nicht bestanden: Uploads in voller Größe, die erst der Browser verkleinert.

**11. Rechtstexte werden genau übernommen und datiert.**
Bestanden, wenn Datenschutz, Cookies und Bedingungen unverändert übernommen sind und jede spätere Änderung ein eigener, datierter Schritt ist. Nicht bestanden: ein Text, der beim Umzug ohne Vermerk umformuliert wurde.

## 4. Einwilligung und Tracking

**12. Vor der Einwilligung lädt nichts Optionales.**
Bestanden, wenn ein Test auf der privaten Kopie und noch einmal live die Netzwerkanfragen vor jeder Antwort auf den Banner aufzeichnet und keine an eine Analytics- oder Werbedomain geht. Nicht bestanden: ein Banner, hinter dem die Tags schon laufen.

**13. Keine Antwort heißt nein.**
Bestanden, wenn optionales Tracking aus bleibt, sobald jemand den Banner schließt oder ignoriert, und Zustimmen und Ablehnen gleich leicht zu drücken sind. Nicht bestanden: ein großer Knopf zum Zustimmen und ein kleiner grauer Link zum Ablehnen.

**14. Die Einwilligung ist mit einer Version gespeichert.**
Bestanden, wenn die gespeicherte Antwort die Version des Textes und ein Ablaufdatum enthält und eine neue Version neu fragt. Nicht bestanden: eine Antwort, die für immer gilt.

## 5. Release und Rückkehr

**15. In der Live-Version stecken keine Bearbeitungswerkzeuge.**
Bestanden, wenn Editor, Admin-Pfade und Vorschauhilfen nur auf der privaten Kopie existieren und ein Test den Build stoppt, sobald sie live auftauchen. Nicht bestanden: ein Admin-Pfad, der auf der echten Domain antwortet.

**16. Ein Release ist ein freigegebener Stand.**
Bestanden, wenn live nur ein Stand geht, der zuerst auf der privaten Kopie gebaut wurde und alle Prüfungen bestanden hat. Nicht bestanden: schnelle Korrekturen direkt live.

**17. Die Rückkehr ist ein Schritt und behält die Historie.**
Bestanden, wenn Sie das vorige Release in einem Schritt zurückholen, als neue Änderung und nicht durch umgeschriebene Historie. Nicht bestanden: eine Rückkehr, für die man eine Entwicklerin und einen erzwungenen Push braucht.

## 6. Domainwechsel und danach

**18. Die alte Website bleibt als private Sicherung.**
Bestanden, wenn die alte Website schreibgeschützt unter einer privaten Adresse bleibt, die Suchmaschinen nicht aufnehmen können, bis die Weiterleitungen mindestens ein paar Wochen fehlerfrei laufen. Nicht bestanden: Die alte Website ist am Starttag gelöscht oder noch öffentlich auf einer Subdomain.

**19. Tempo und Barrierefreiheit werden vorher und nachher gleich gemessen.**
Bestanden, wenn Sie mit demselben Werkzeug (etwa Lighthouse) dieselben Seiten mobil und am Desktop vorher und nachher gemessen und die Berichte mit Datum und Version gespeichert haben. Nicht bestanden: ein „viel schneller“ ohne gespeicherten Bericht.

**20. Jemand beobachtet die ersten Wochen.**
Bestanden, wenn eine Person im ersten Monat alle paar Tage Nicht-gefunden-Fehler, die Abdeckung in der Suche und die wichtigsten Einstiegsseiten prüft, mit der Weiterleitungsliste zur Hand. Nicht bestanden: ein Start, nach dem niemand zuständig ist.

---

## Spalten der Weiterleitungsliste

Die Vorlage hat eine Zeile pro alter Adresse. Die Beispielzeilen nutzen eine erfundene Website (`example.test`).

| Spalte | Was hineinkommt |
|---|---|
| `alte_adresse` | Pfad auf der alten Website |
| `typ` | Seite, Beitrag, Kategorie, tag, Autor, Anhang, Feed, Plugin-Weiterleitung |
| `besuche_12m` | Einstiege über diese Seite in den letzten 12 Monaten |
| `suchklicks_12m` | Suchklicks in den letzten 12 Monaten |
| `links_von_aussen` | ja oder nein |
| `entscheidung` | behalten, verschieben, zusammenlegen, entfernen |
| `neue_adresse` | Zielpfad, leer bei entfernen |
| `status` | 301, 302, 410 oder 200 bei einem behaltenen Pfad |
| `muster` | ja, wenn die Regel ein Platzhalter ist |
| `grund` | Eine Zeile zum Warum |
| `test_lokal` | bestanden oder fehler aus dem lokalen Test |
| `test_private_kopie` | bestanden oder fehler auf der privaten Kopie |
| `notizen` | Alles, was die nächste Person wissen muss |
