# Freigabe für AI, die ins CRM schreibt

Eine Seite mit Regeln, ein Schema für Schreibvorschläge und ein Prüf-Prompt. Nutzen Sie sie, wenn eine AI eine Änderung im CRM vorbereitet und ein Mensch sie freigeben muss.

## Die Idee in drei Zeilen

Das Modell schlägt vor. Ein Mensch gibt eine bestimmte Version frei. Ein eigener Dienst schreibt. Das Modell hat nie Zugangsdaten mit Schreibrecht für das CRM.

## Zehn Regeln

1. **Beginnen Sie mit einer umkehrbaren Aufgabe.** Wählen Sie eine Stelle, an der ohnehin jemand prüft, etwa eine eingehende Anfrage, die eine Zusammenfassung zur Qualifizierung und eine Antwort braucht. Beginnen Sie nicht mit einer Massenänderung.
2. **Eine einzige Schreibstelle.** Genau eine Funktion schreibt ins CRM. Sie nimmt einen freigegebenen Vorschlag an und sonst nichts. Kein anderer Code, Prompt oder Tool kann schreiben.
3. **Ein Vorschlag besteht aus Daten.** Die AI liefert einen strukturierten Vorschlag nach dem Schema in diesem Paket. Die prüfende Person liest Originaltext, erkannte Felder und Aktion nebeneinander.
4. **Jeder Wert braucht einen Beleg.** Jedes ausgefüllte Feld trägt ein wörtliches Zitat aus der Quelle. Können Sie keines zeigen, bleibt das Feld leer.
5. **Gesagt und gefolgert bleiben getrennt.** „Wir vergleichen Anbieter“ belegt eine Notiz zur Kaufphase. Über das Budget sagt es nichts. Ein Schluss des Modells heißt `inferred`. Eine Aussage des Käufers heißt `observed`.
6. **Nennen Sie, wer es gesagt hat.** Zu jedem Zitat gehört die sprechende Person: Käufer, Verkäufer oder System. Der Eindruck eines Verkäufers ist keine Aussage des Käufers. Eine Zusage des Verkäufers ist kein Bedarf des Käufers.
7. **Listen Sie auf, was fehlt.** Zu jeder Lücke gehört die Frage, die sie füllen würde. Ein leeres Feld mit einer Frage ist besser als eine plausible Vermutung.
8. **Eine Freigabe gilt für eine Version und eine Aktion.** Die prüfende Person gibt Version N für ein bestimmtes Ziel frei. Jede Änderung erzeugt Version N+1, die eine neue Freigabe braucht. Passt beides nicht zusammen, schreibt der Dienst nicht.
9. **Machen Sie das Schreiben wiederholbar.** Prüfen Sie Rechte im Moment des Schreibens, nicht beim Erstellen des Vorschlags. Ein Idempotenzschlüssel verhindert, dass eine wiederholte Anfrage einen zweiten Datensatz anlegt.
10. **Protokollieren Sie Freigabe und Ergebnis.** Wer hat welche Version wann freigegeben, und was hat das CRM geantwortet? Sie brauchen das, sobald zum ersten Mal jemand fragt, warum in einem Feld steht, was dort steht.

## Was die Schreibstelle prüft

Der Schreibdienst macht diese Prüfungen, bevor er das CRM anfasst. Jede ist Code, kein Prompt.

| Prüfung | Weist ab, wenn |
|---|---|
| Schema | Der Vorschlag nicht zu `write-proposal.schema.json` passt |
| Beleg | Ein Zitat nicht wörtlich in der genannten Quelle steht |
| Erlaubte Felder | Ein Feld nicht auf der Liste des Zielobjekts steht |
| Freigabe | `approval` leer ist oder `approved_revision` nicht gleich `revision` ist |
| Recht | Die freigebende Person dieses Objekt im CRM nicht ändern darf |
| Idempotenz | Der Schlüssel schon benutzt wurde |

## In Stufen testen

| Stufe | Was sie prüft | Werkzeug |
|---|---|---|
| Zuweisung, fehlende Felder, Rechte | Regeln, die Sie genau formulieren können | Skripttests mit einem Ersatzmodell, das feste Antworten gibt |
| Belegte Extraktion | Folgt jeder Wert aus seinem Zitat | Der Prüf-Prompt aus diesem Paket und der Zitatvergleich im Code |
| Mehrdeutige Eingaben | Vage, widersprüchliche oder feindliche Quelltexte | Eigene Modelltests mit wenigen schweren Fällen, protokolliert bei jeder Änderung am Prompt |
| Nutzen in der Praxis | Spart die prüfende Person Zeit | Ein begleiteter Pilotbetrieb. Ein lokaler Test kann das nicht beantworten. |

## Messwerte im Pilotbetrieb

Verfolgen Sie diese Werte im Pilotbetrieb. Nennen Sie keinen davon als Ergebnis, bevor ein geprüfter Pilot ihn geliefert hat.

- Angenommene Entwürfe: wie oft die prüfende Person ohne Änderung freigibt.
- Änderungen pro angenommenem Entwurf.
- Bei der Prüfung gefundene Feldwerte ohne Beleg.
- Zeit bis zur ersten nützlichen Antwort.

## Inhalt des Pakets

| Datei | Wofür |
|---|---|
| `write-proposal.schema.json` | JSON Schema (draft 2020-12) für den Vorschlag. Es bildet die Regeln 4 bis 8 ab, sodass ein schlechter Vorschlag durchfällt, bevor ihn jemand liest. |
| `example-proposal.json` | Ein gültiger Vorschlag zu einer erfundenen Anfrage, mit zwei Lücken. |
| `evaluator-prompt.md` | Der Prompt für das zweite Modell, das einen Vorschlag mit seiner Quelle vergleicht. Er behandelt die Quelle als Daten und meldet jede darin versteckte Anweisung. |

## Der Vorschlag in Kürze

```
proposal_id, revision
source          Typ + fester Verweis auf den Originaltext
destination     System, Objekt, Vorgang (create oder update), Datensatz-ID
fields[]        Feld, Wert, Status (observed | inferred | missing),
                evidence[] (Verweis auf die Quelle, sprechende Person, wörtliches Zitat)
gaps[]          Feld + die Frage dazu
proposed_action Zusammenfassung in einem Satz + Idempotenzschlüssel
approval        approved_by, approved_at, approved_revision (füllt ein Mensch aus)
```

Die wichtigen Regeln des Schemas: Ein Feld mit `missing` hat den Wert null und keinen Beleg. Ein Feld mit `observed` oder `inferred` hat einen Wert und mindestens ein Zitat. Ein Zitat mit `observed` stammt vom Käufer oder vom System, nie vom Verkäufer.

## Woher das kommt

Aus einem Prototyp, der eine eingehende Anfrage annimmt und die Fakten festhält, die er belegen kann. Danach legt er einen Entwurf in eine Prüfliste. Er entstand als Aufgabe in einem Bewerbungsprozess, mit Skripttests gegen ein Ersatzmodell und einem getrennt protokollierten Test mit echtem Modell. Ein verwandter Pilot, der freigegebene Meeting-Notizen in einen Qualifizierungsentwurf verwandelt, ruht bis zu einer Entscheidung über den Umgang mit den Daten. Die Regeln oben sind der gemeinsame Entwurf beider.

---

Soll ich diese Freigabe für Ihr CRM und Ihren Agenten entwerfen? Buchen Sie ein Gespräch: wojciech.io/contact.
