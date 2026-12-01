# Datenmodell Tüdelkaffe

> Bauplan der Datenbank für den fiktiven Demo-Shop Tüdelkaffe (Stand 01.12.2026, Tag 47).
> Alles ist erfunden: kein echtes Unternehmen, keine echten Kundendaten.
> **Änderungen am Datenmodell kommen zuerst in diese Datei**, danach in die Datenbank.

Login (Konten, Passwörter) und Tracking (Ereignisse der Statistik) kommen erst morgen bzw. Donnerstag dazu. Wo sie
das Modell berühren, ist es hier schon vermerkt.

**Quellen der Daten:** `docs/js/produkte.js` (Kategorien, Welten, Produkte, Workshop-Termine), `docs/js/kasse.js`
(Kundendaten im Bestellablauf, Versand- und Zahlarten, Gutscheincodes), `docs/js/shop.js` (Versandregel).

---

## 1. Überblick: acht Tabellen

| Tabelle | Deutsch | Wofür | Primärschlüssel | Beispiel |
|---|---|---|---|---|
| `categories` | Kategorien | die vier Bereiche des Shops | `id` (Kürzel) | `kreativ` |
| `worlds` | Welten | die Welten der Startseite, zu denen Produkte und Workshops gehören | `id` (Kürzel) | `kueste` |
| `products` | Produkte | alles, was man in den Warenkorb legt und verschickt wird | `id` (Artikelnummer) | `k-leuchtturm` |
| `workshops` | Workshop-Termine | buchbare Termine mit begrenzten Plätzen | `id` (Terminnummer) | `w10` |
| `profiles` | Kundenprofile | Name und Lieferadresse der Kunden | `id` (Login-ID, UUID) | `3f8c…0f47` |
| `coupons` | Gutscheincodes | Rabattcodes an der Kasse | `code` | `TUEDEL10` |
| `orders` | Bestellungen | eine Bestellung mit Versand, Zahlung und Summe | `id` (fortlaufend) | `1001` |
| `order_items` | Bestellpositionen | was in einer Bestellung steckt (Produkt **oder** Workshop) | `id` (fortlaufend) | `1` |

Schreibweise: Tabellen und Spalten klein, ohne Umlaute, Wörter mit Unterstrich (`price_cents`).
Datentypen wie in PostgreSQL/Supabase: `text`, `integer`, `bigint`, `boolean`, `timestamptz`, `uuid`, `jsonb`.

---

## 2. Tabellen

### 2.1 `categories` (Kategorien)

| Spalte | Datentyp | Regel | Beispiel |
|---|---|---|---|
| `id` | text | **Primärschlüssel**; klein, Buchstaben | `kreativ` |
| `name` | text | Pflichtfeld | Kreativkisten |
| `description` | text | – | Material, Anleitung und das passende Getränk in einer Kiste. |

Vier Zeilen: `kreativ`, `events`, `geschenke`, `ueberraschung`.
Warum eine eigene Tabelle? Der Name „Kreativkisten“ hängt an der Kategorie, nicht am Produkt (3. Normalform). Ohne
sie stünde er bei 21 Produkten 21-mal.

### 2.2 `worlds` (Welten)

| Spalte | Datentyp | Regel | Beispiel |
|---|---|---|---|
| `id` | text | **Primärschlüssel**; klein, Buchstaben | `kueste` |
| `name` | text | Pflichtfeld | Küste mit Leuchtturm |

19 Zeilen (Küste, Herbstwald, Seerosen … Mond der Glubschaugen, dazu der Überraschungs-Raum).
Warum eine eigene Tabelle? Produkte **und** Workshops gehören zu einer Welt; der Weltname steht so nur einmal.
Farben, Gemälde und Animationen der Welten bleiben im Code (Gestaltung, keine Shopdaten).

### 2.3 `products` (Produkte)

| Spalte | Datentyp | Regel | Beispiel |
|---|---|---|---|
| `id` | text | **Primärschlüssel**; Artikelnummer aus `produkte.js`, klein, Ziffern, Bindestriche | `k-leuchtturm` |
| `category_id` | text | **Fremdschlüssel** → `categories.id`; Pflicht; Löschen der Kategorie verhindert | `kreativ` |
| `world_id` | text | **Fremdschlüssel** → `worlds.id`; Pflicht; Löschen der Welt verhindert | `kueste` |
| `name` | text | Pflichtfeld | Tüdelkiste Leuchtturm-Modell |
| `short_text` | text | Pflichtfeld | Bau und bemal einen Leuchtturm aus Holz, mit echtem Licht. |
| `contents` | jsonb | Liste der Inhalte; Standard: leere Liste | `["Holzbausatz, 25 cm hoch", "Acrylfarben Rot und Weiß", …]` |
| `price_cents` | integer | Pflichtfeld, mindestens 0 | `3890` |
| `details` | jsonb | Standard: leer; Angaben, die nur manche Produkte haben | `{"personen": 12}` (Getränkeboxen), `{"betraege_cents": [2500, 5000, 7500]}` (Gutschein) |
| `image_url` | text | – (ohne Foto zeichnet der Shop eine Grafik) | `https://upload.wikimedia.org/…/Lighthouse.jpg` |
| `image_alt` | text | Pflicht, wenn `image_url` gesetzt | Leuchtturm aus Holz vor stürmischer Küste |
| `image_credit` | text | Pflicht, wenn `image_url` gesetzt (Bildnachweis) | Foto: M. Muster, CC BY-SA 4.0 |
| `active` | boolean | Standard: wahr | wahr |
| `created_at` | timestamptz | Standard: jetzt | 2026-12-01 10:00:00+01 |

Die Artikelnummer aus dem Code wird der Primärschlüssel: So passen Shop, Warenkorb und später die Statistik zusammen.

### 2.4 `workshops` (Workshop-Termine)

| Spalte | Datentyp | Regel | Beispiel |
|---|---|---|---|
| `id` | text | **Primärschlüssel**; Terminnummer aus `produkte.js` | `w10` |
| `world_id` | text | **Fremdschlüssel** → `worlds.id`; Pflicht; Löschen der Welt verhindert | `welle` |
| `title` | text | Pflichtfeld | Holzschnitt wie Hokusai |
| `format` | text | Pflicht; erlaubte Werte: `vor_ort`, `online` | `vor_ort` |
| `starts_at` | timestamptz | Pflicht; Beginn mit Zeitzone | 2027-01-09 13:00:00+01 |
| `duration_minutes` | integer | Pflicht, größer als 0 | `210` |
| `price_cents` | integer | Pflichtfeld, mindestens 0 | `4500` |
| `capacity` | integer | Pflicht, mindestens 0; Plätze insgesamt | `8` |
| `active` | boolean | Standard: wahr | wahr |

**Freie Plätze werden nicht gespeichert**, sondern berechnet: `capacity` minus die gebuchten Plätze aus
`order_items` (ohne stornierte Bestellungen). So können Plätze nie „doppelt“ gezählt werden.

### 2.5 `profiles` (Kundenprofile)

| Spalte | Datentyp | Regel | Beispiel |
|---|---|---|---|
| `id` | uuid | **Primärschlüssel**; dieselbe ID wie das Login-Konto (ab morgen) | `3f8c2b1e-7a4d-4c9e-9b2f-5d6e8a1c0f47` |
| `first_name` | text | Pflichtfeld | Lotte |
| `last_name` | text | Pflichtfeld | Beispiel |
| `street` | text | – (bei Abholung oder nur Workshops nicht nötig) | Hafenweg 3 |
| `postal_code` | text | **Text, keine Zahl**; DE: genau 5 Ziffern, AT/CH: genau 4 Ziffern | `01099` |
| `city` | text | – | Musterstadt |
| `country` | text | Pflicht; erlaubte Werte: `DE`, `AT`, `CH`; Standard: `DE` | `DE` |
| `role` | text | Pflicht; erlaubte Werte: `kunde`, `admin`; Standard: `kunde` | `kunde` |
| `created_at` | timestamptz | Standard: jetzt | 2026-12-01 10:00:00+01 |

**Nicht hier:** E-Mail und Passwort. Beides verwaltet ab morgen der Login-Dienst (Passwort nur als Hashwert).
Kein Geburtsdatum, keine Telefonnummer: Der Shop braucht sie nicht (Datenminimierung, Art. 5 DSGVO).
Straße und Hausnummer bleiben zusammen: Der Shop braucht sie nie getrennt („so fein wie nötig“).

### 2.6 `coupons` (Gutscheincodes)

| Spalte | Datentyp | Regel | Beispiel |
|---|---|---|---|
| `code` | text | **Primärschlüssel**; Großbuchstaben und Ziffern | `TUEDEL10` |
| `kind` | text | Pflicht; erlaubte Werte: `prozent`, `betrag` | `prozent` |
| `value` | integer | Pflicht, größer als 0; Prozent (bei `prozent`) oder Cent (bei `betrag`) | `10` |
| `min_order_cents` | integer | Standard: 0; Mindest-Einkaufswert | `2500` (bei WILLKOMMEN5) |
| `description` | text | Pflichtfeld | 10 % auf deinen Einkauf |
| `active` | boolean | Standard: wahr | wahr |

Zwei Zeilen: `TUEDEL10` (10 %), `WILLKOMMEN5` (500 Cent ab 2500 Cent Einkaufswert).
Nicht zu verwechseln mit dem **Geschenkgutschein** `g-gutschein`: Das ist ein Produkt, das man kauft.

### 2.7 `orders` (Bestellungen)

| Spalte | Datentyp | Regel | Beispiel |
|---|---|---|---|
| `id` | bigint | **Primärschlüssel**; fortlaufend ab 1001 | `1001` |
| `customer_id` | uuid | **Fremdschlüssel** → `profiles.id`; Pflicht; Löschen des Kunden verhindert | `3f8c…0f47` |
| `status` | text | Pflicht; erlaubte Werte: `eingegangen`, `versendet`, `storniert`; Standard: `eingegangen` | `eingegangen` |
| `shipping_method` | text | erlaubte Werte: `standard`, `express`, `abholung`; **leer**, wenn nur Workshops bestellt sind | `standard` |
| `payment_method` | text | Pflicht; erlaubte Werte: `rechnung`, `paypal`, `vorkasse` | `rechnung` |
| `coupon_code` | text | **Fremdschlüssel** → `coupons.code`; darf leer sein; Löschen des Codes verhindert | `TUEDEL10` |
| `discount_cents` | integer | Standard: 0, mindestens 0; Rabatt zum Bestellzeitpunkt | `900` |
| `shipping_cents` | integer | Pflicht, mindestens 0; Versand zum Bestellzeitpunkt | `490` |
| `total_cents` | integer | Pflicht, mindestens 0; Summe der Positionen − Rabatt + Versand | `2880` |
| `created_at` | timestamptz | Standard: jetzt | 2026-12-01 14:20:00+01 |

**Versandregel (aus `kasse.js`):** Standard 4,90 € (490 Cent), frei ab 50 € **Warenwert ohne Workshops**;
Express 9,90 €; Abholen in der Werkstatt 0 €. Nur Workshops im Korb: kein Versand.
**Rabatt:** wird auf die Summe aller Positionen (mit Workshops) berechnet.

### 2.8 `order_items` (Bestellpositionen)

| Spalte | Datentyp | Regel | Beispiel |
|---|---|---|---|
| `id` | bigint | **Primärschlüssel**; fortlaufend | `1` |
| `order_id` | bigint | **Fremdschlüssel** → `orders.id`; Pflicht; wird mit der Bestellung **mitgelöscht** | `1001` |
| `product_id` | text | **Fremdschlüssel** → `products.id`; Löschen des Produkts verhindert | `k-leuchtturm` |
| `workshop_id` | text | **Fremdschlüssel** → `workshops.id`; Löschen des Termins verhindert | `w10` |
| `variant` | text | darf leer sein; gewählte Variante | `50` (Geschenkgutschein 50 €) |
| `quantity` | integer | Pflicht; 1 bis 10 | `2` |
| `unit_price_cents` | integer | Pflicht, mindestens 0; **Preis zum Kaufzeitpunkt** | `3890` |

**Regeln über mehrere Spalten:**
- Genau eins von `product_id` und `workshop_id` ist gesetzt: Eine Position ist entweder ein Produkt oder ein Workshop.
- Jedes Produkt (mit derselben Variante) und jeder Workshop steht höchstens einmal je Bestellung; mehr Stück über `quantity`.
- Workshop: `quantity` darf die freien Plätze nicht übersteigen (prüft der Server beim Bestellen).

Den Preis übernimmt der Server aus `products` bzw. `workshops`, nicht aus dem Browser.

---

## 3. Schlüssel und Beziehungen

| Von | Nach | Art | Fremdschlüssel | Beim Löschen |
|---|---|---|---|---|
| Kategorie | Produkte | 1 : n | `products.category_id` | verhindert, solange Produkte darauf verweisen |
| Welt | Produkte | 1 : n | `products.world_id` | verhindert |
| Welt | Workshops | 1 : n | `workshops.world_id` | verhindert |
| Kunde | Bestellungen | 1 : n | `orders.customer_id` | verhindert (Bestellungen sind Belege) |
| Gutscheincode | Bestellungen | 1 : n (optional) | `orders.coupon_code` | verhindert |
| Bestellung | Positionen | 1 : n | `order_items.order_id` | **Kaskade**: Positionen werden mitgelöscht |
| Produkt | Positionen | 1 : n | `order_items.product_id` | verhindert |
| Workshop | Positionen | 1 : n | `order_items.workshop_id` | verhindert |

**n : m aufgelöst:** Bestellungen und Produkte stehen n : m zueinander (eine Bestellung, viele Produkte; ein Produkt,
viele Bestellungen). Ebenso Bestellungen und Workshops. Die Zwischentabelle `order_items` macht daraus je zwei
Beziehungen 1 : n.

**Was passiert beim Löschen?**
- *Kunde löschen:* nicht möglich, solange er Bestellungen hat (Belege müssen bleiben). Soll ein Kunde gelöscht
  werden, siehe offene Frage 4.
- *Produkt löschen:* nicht möglich, sobald es einmal bestellt wurde. Stattdessen `active = falsch`: Es verschwindet
  aus dem Shop, alte Bestellungen bleiben lesbar.
- *Bestellung löschen:* Ihre Positionen werden mitgelöscht (Kaskade, nur in diese Richtung).

---

## 4. ER-Diagramm (Krähenfuß-Notation)

GitHub zeigt den folgenden Mermaid-Text als Grafik. Am Kasten steht das **Höchstens**, davor das **Mindestens**.

```mermaid
erDiagram
    categories ||--o{ products : "enthält"
    worlds ||--o{ products : "zeigt"
    worlds ||--o{ workshops : "beherbergt"
    profiles ||--o{ orders : "gibt auf"
    coupons |o--o{ orders : "wird eingelöst in"
    orders ||--|{ order_items : "besteht aus"
    products |o--o{ order_items : "steckt in"
    workshops |o--o{ order_items : "wird gebucht in"

    categories {
        text id PK "kreativ"
        text name "Kreativkisten"
        text description
    }
    worlds {
        text id PK "kueste"
        text name "Küste mit Leuchtturm"
    }
    products {
        text id PK "k-leuchtturm"
        text category_id FK "kreativ"
        text world_id FK "kueste"
        text name
        text short_text
        jsonb contents
        integer price_cents "3890"
        jsonb details
        text image_url
        text image_alt
        text image_credit
        boolean active
        timestamptz created_at
    }
    workshops {
        text id PK "w10"
        text world_id FK "welle"
        text title
        text format "vor_ort oder online"
        timestamptz starts_at
        integer duration_minutes
        integer price_cents "4500"
        integer capacity
        boolean active
    }
    profiles {
        uuid id PK "gleich Login-ID"
        text first_name
        text last_name
        text street
        text postal_code "01099"
        text city
        text country "DE AT CH"
        text role "kunde oder admin"
        timestamptz created_at
    }
    coupons {
        text code PK "TUEDEL10"
        text kind "prozent oder betrag"
        integer value
        integer min_order_cents
        text description
        boolean active
    }
    orders {
        bigint id PK "1001"
        uuid customer_id FK
        text status
        text shipping_method
        text payment_method
        text coupon_code FK
        integer discount_cents
        integer shipping_cents
        integer total_cents
        timestamptz created_at
    }
    order_items {
        bigint id PK
        bigint order_id FK
        text product_id FK "oder leer"
        text workshop_id FK "oder leer"
        text variant
        integer quantity "1 bis 10"
        integer unit_price_cents
    }
```

### Jede Linie in beide Richtungen gelesen

| Linie | Von links gelesen | Von rechts gelesen |
|---|---|---|
| `categories ||--o{ products` | Eine Kategorie enthält keine oder viele Produkte. | Jedes Produkt gehört zu genau einer Kategorie. |
| `worlds ||--o{ products` | Eine Welt zeigt keine oder viele Produkte. | Jedes Produkt gehört zu genau einer Welt. |
| `worlds ||--o{ workshops` | In einer Welt gibt es keine oder viele Workshops. | Jeder Workshop gehört zu genau einer Welt. |
| `profiles ||--o{ orders` | Ein Kunde gibt keine oder viele Bestellungen auf. | Jede Bestellung gehört zu genau einem Kunden. |
| `coupons |o--o{ orders` | Ein Code wird in keiner oder vielen Bestellungen eingelöst. | Eine Bestellung hat keinen oder einen Code. |
| `orders ||--|{ order_items` | Eine Bestellung besteht aus einer oder vielen Positionen. | Jede Position gehört zu genau einer Bestellung. |
| `products |o--o{ order_items` | Ein Produkt steckt in keiner oder vielen Positionen. | Eine Position nennt kein oder ein Produkt. |
| `workshops |o--o{ order_items` | Ein Workshop wird in keiner oder vielen Positionen gebucht. | Eine Position nennt keinen oder einen Workshop. |

Die letzten beiden Zeilen gehören zusammen: Jede Position nennt **genau eins** von beiden, ein Produkt oder einen
Workshop. Das zeigt das Diagramm nicht, dafür sorgt die Regel in `order_items`.

**Linienenden (Legende):** `||` genau eins · `|o` keins oder eins · `|{` eins oder viele · `o{` keins oder viele.

---

## 5. Prüfung: Normalisierung und die Fragen aus Teil B

### Die vier Prüffragen (nach William Kent: „der Schlüssel, der ganze Schlüssel, nichts als der Schlüssel“)

| Prüffrage | Antwort | Begründung |
|---|---|---|
| Steht in einer Zelle mehr als ein Wert, als Liste oder zusammengesetzt? | **Nein**, mit einer bewussten Ausnahme | Vor-/Nachname und Straße/PLZ/Ort sind getrennt. `contents` ist eine Liste, aber der Shop zeigt sie nur an und sucht nie darin; deshalb `jsonb` statt eigener Tabelle („so fein wie nötig“). Produkte einer Bestellung stehen als eigene Zeilen in `order_items`. |
| Steht dieselbe Angabe in mehreren Zeilen? | **Nein** | Kategorie- und Weltnamen stehen je einmal in `categories` und `worlds`, Kundendaten einmal in `profiles`. |
| Hängt eine Spalte nur an einem Teil des Schlüssels? | **Nein** | Alle Tabellen haben einen einfachen Schlüssel (eine Spalte). In `order_items` hängen Menge und Preis an der ganzen Position. |
| Hängt eine Spalte an einer anderen Spalte statt am Schlüssel? | **Nein**, mit bewussten Ausnahmen | Kategoriename hing am Kategoriekürzel (nicht am Produkt) → eigene Tabelle. Kundenname und Adresse hängen am Kunden (nicht an der Bestellung) → `profiles`. Ausnahmen siehe unten. |

### Bewusste Ausnahmen (Denormalisierung): Was zu einem Zeitpunkt galt

| Wo | Was | Warum doppelt gespeichert |
|---|---|---|
| `order_items.unit_price_cents` | Preis beim Kauf | Ändert sich der Produktpreis, bleibt die alte Bestellung richtig. |
| `orders.shipping_cents`, `discount_cents`, `total_cents` | Versand, Rabatt, Summe | Wie ein Beleg: Ändern sich Versandregel oder Gutschein, bleibt die alte Summe richtig. |
| `orders.shipping_method`, `payment_method` | gewählte Arten | gehören zur Bestellung selbst, nicht zum Kunden |

### Fragen aus Teil B2

- **Warum diese Tabelle?** Jede Tabelle beschreibt genau eine Sache (siehe Abschnitt 1). `categories`, `worlds` und
  `coupons` gibt es, damit Namen und Regeln nicht bei jedem Produkt oder jeder Bestellung wiederholt werden.
  Workshops sind eine eigene Tabelle, weil sie Termine mit Plätzen sind, keine Ware.
- **Ist jeder Wert atomar?** Ja, so fein wie der Shop es braucht (siehe Prüffrage 1).
- **Was passiert beim Löschen eines Kunden oder Produkts?** Beides wird verhindert, sobald Bestellungen darauf
  verweisen. Produkte werden stattdessen deaktiviert (`active`), für Kunden siehe offene Frage 4.
- **Was muss beim Kauf festgehalten werden?** Preis je Position, Variante, Menge, Versand, Rabatt, Gutscheincode,
  Summe, Versand- und Zahlart, Zeitpunkt (siehe Ausnahmen).
- **Geld in Cent, Zeit mit Zeitzone, Postleitzahl als Text?** Ja: alle Beträge `*_cents` als `integer`, alle
  Zeitpunkte `timestamptz`, `postal_code` als `text` (die führende Null in `01099` bleibt).

---

## 6. Rollen-Matrix (Vorschlag, wird morgen mit Login eingerichtet)

| Tabelle | Besucher ohne Login | Kunde | Admin |
|---|---|---|---|
| `categories`, `worlds` | lesen | lesen | lesen, anlegen, ändern |
| `products` | aktive lesen | aktive lesen | alle lesen, anlegen, ändern |
| `workshops` | aktive lesen (mit freien Plätzen) | aktive lesen | alle lesen, anlegen, ändern |
| `profiles` | – | eigenes lesen und ändern, ohne Rolle | alle lesen |
| `coupons` | – (Code wird an der Kasse geprüft) | – | alle lesen, anlegen, ändern |
| `orders` | – | eigene lesen und anlegen | alle lesen, Status ändern |
| `order_items` | – | eigene lesen, mit der Bestellung anlegen | alle lesen |

Der Schlüssel zur Datenbank steht später öffentlich im Code der Seite: Schützen können nur diese Regeln in der Datenbank.

---

## 7. Beispieldaten (erfunden, Summen nachgerechnet)

**Kunden** (erfundene Personen, E-Mail beim Login-Dienst mit `example.org`):

| `id` | `first_name` | `last_name` | `street` | `postal_code` | `city` | `country` | `role` |
|---|---|---|---|---|---|---|---|
| `…0f47` | Lotte | Beispiel | Hafenweg 3 | 01099 | Musterstadt | DE | kunde |
| `…a21c` | Hinnerk | Muster | Deichstraße 12 | 1010 | Beispielwien | AT | kunde |
| `…7e90` | Ada | Admin | – | – | – | DE | admin |

**Bestellungen** (Regeln aus `kasse.js`, Ergebnis mit einem kleinen Skript nachgerechnet):

| Bestellung | Kunde | Positionen | Summe Positionen | Rabatt | Versand | Gesamt |
|---|---|---|---|---|---|---|
| 1001 | Lotte | 1 × `k-leuchtturm` à 3890 · 2 × `g-friesentee` à 790 · 1 × `g-gutschein` Variante `50` à 5000 | 10470 | 0 | 0 (Standard, Warenwert ≥ 5000) | **10470** (104,70 €) |
| 1002 | Hinnerk | 1 × `g-bohne` à 990 · 1 × Workshop `w04` à 1900 | 2890 | 500 (`WILLKOMMEN5`, ab 2500) | 490 (Standard, Warenwert ohne Workshop 990 < 5000) | **2880** (28,80 €) |
| 1003 | Lotte | 2 × Workshop `w10` à 4500 | 9000 | 900 (`TUEDEL10`, 10 %) | 0 (nur Workshops, `shipping_method` leer) | **8100** (81,00 €) |

Rechnung 1002: 2890 − 500 + 490 = 2880. Rechnung 1003: 9000 − 900 + 0 = 8100.
Produkte und Workshops kommen vollständig aus `produkte.js` (gleiche Artikelnummern, Preise in Cent).

---

## 8. Was bewusst nicht in die Tabellen kommt

| Was | Wo es bleibt |
|---|---|
| Warenkorb | im Browser, bis bestellt wird |
| Passwörter, E-Mail-Adressen | beim Login-Dienst (ab morgen), Passwort nur als Hashwert |
| Zahlungsdaten | nirgends: Im Demo-Shop wird nicht bezahlt |
| Gestaltung (Weltfarben, Produktsymbol, gezeichnete Kulisse, Kamerafahrten) | im Code, das sind keine Shopdaten |
| Einwilligung im Banner, Ereignisse der Statistik | ab Donnerstag; Ereignisse bekommen eine eigene Tabelle **ohne** Kundenbezug |

---

## 9. Offene Fragen

1. **Anzahl der Produkte:** In `produkte.js` stehen 61 Produkte, im Konzept 57. Welche Zahl gilt? (Das Datenmodell ist
   davon nicht betroffen, nur die Beispieldaten.)
2. **Bestellnummer:** Der Shop zeigt heute zufällige Nummern wie `TK-2026-48213`. Die Datenbank zählt ab 1001 hoch.
   Vorschlag: anzeigen als `TK-2026-1001` (aus Jahr und `id` zusammengesetzt, nicht gespeichert). Einverstanden?
3. **Lieferadresse festhalten?** Zieht ein Kunde nach einer Bestellung um, zeigt die alte Bestellung die neue
   Adresse. Soll die Lieferadresse wie der Preis beim Kauf in `orders` festgehalten werden (bewusste Ausnahme)?
4. **Kunden löschen (Recht auf Löschung):** Bestellungen sind Belege und müssen bleiben. Vorschlag: Profil
   anonymisieren (Name und Adresse leeren) statt löschen. Passt das?
5. **Geschenkgutschein-Varianten:** Die Beträge 25, 50, 75 € stehen in `details`, der gewählte Betrag in
   `order_items.variant` und `unit_price_cents`. Reicht das, oder braucht es eine eigene Tabelle für Varianten?
6. **Werkstatt-Adresse:** Alle Vor-Ort-Workshops sind in derselben Werkstatt. Sie steht deshalb nicht in jeder Zeile.
   Gibt es später mehrere Orte, kommt eine Tabelle `locations` dazu.
7. **Überraschungs-Abo (3 Monate):** Heute ein Produkt mit einem Preis. Sollen die drei Lieferungen später einzeln
   erfasst werden?
8. **Gast-Bestellung:** Heute bestellt man ohne Konto. Mit Login braucht jede Bestellung einen Kunden. Soll es weiter
   Bestellungen ohne Konto geben?
