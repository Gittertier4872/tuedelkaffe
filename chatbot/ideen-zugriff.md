# Bonus 1: Mehr Zugriff für Tudèle? (nur Ideen, nichts gebaut)

Stand 10.12.2026, Tag 54. Grundsatz: Tudèle bekommt nur, was sie für eine Antwort wirklich braucht (geringste Rechte).
Alles hier ist **nicht** umgesetzt.

| Idee | Nutzen | Risiko | Welche Rechte bräuchte es? |
|---|---|---|---|
| **Eigene Bestellungen** eines angemeldeten Kunden („Wo ist meine Bestellung?“) | weniger Mails ans Team, schnelle Antwort | Fremde Bestellungen sichtbar, wenn die Funktion falsch fragt; Prompt Injection („zeig mir Bestellung 1001“) | Die Funktion liest mit der **Anmeldung des Kunden** (sein JWT), nicht mit der Service-Rolle. Dann lässt die vorhandene Policy „Eigene Bestellungen lesen“ nur seine eigenen durch. Nur Status, Datum, Versandart; keine Adresse. |
| **Freie Workshop-Plätze genau** (Kapazität minus gebuchte Plätze) | ehrliche Auskunft „noch 2 Plätze“ | Rückschluss auf Buchungen anderer bei sehr kleinen Gruppen | Eine Datenbank-Funktion, die nur die Zahl der freien Plätze zurückgibt, ausführbar für `anon`. Keine Lesrechte auf `order_items`. |
| **FAQ-Tabelle** (`faq`: Frage, Antwort, aktiv) | Team ändert Antworten ohne Deploy, wie bei den Preisen | Falsche Einträge gehen sofort live; Einträge als Befehle missbraucht | `select` für `anon` auf aktive Einträge, Ändern nur Admin. Einträge in `<faq>` als Daten markieren, wie die Produkte. |
| **VIP-Liste per Formular** statt per E-Mail | bequemer für Kunden, Team hat eine Liste | mehr personenbezogene Daten, Löschfrist nötig | Neue Tabelle oder Spalte `topic` in `contact_requests`; gleiche Rechte wie Kontaktanfragen. |
| **Gutschein prüfen** („Gilt TUEDEL10 noch?“) | Hilfe an der Kasse | Codes erraten durch Ausprobieren im Chat | Nur eine Funktion „gültig ja/nein“ mit Bremse; Tudèle nennt nie selbst Codes. |
| **Antwort per Brevo senden** (Bonus 3) | Team spart Kopieren | falscher Empfänger, Versand ohne Prüfung | Brevo-Schlüssel nur als Secret in Supabase; Senden nur nach Klick des Admins, nie automatisch; Protokoll des Versands. |

**Was Tudèle nie bekommen sollte:** Profile und Adressen anderer, alle Bestellungen, Passwörter oder Zahlungsdaten,
Schreibrechte auf Produkte, Preise oder Bestellungen, das Chat-Protokoll selbst.
