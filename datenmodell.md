# Datenmodell Tüdelkaffe

> Bauplan der Datenbank für den fiktiven Demo-Shop Tüdelkaffe (Stand 01.12.2026, Tag 47;
> ergänzt um Login, Rollen und Tracking: Stand 04.12.2026, Tag 48 bis 50;
> ergänzt um das Chat-Protokoll des Chatbots Tudèle: Stand 10.12.2026, Tag 53).
> Alles ist erfunden: kein echtes Unternehmen, keine echten Kundendaten.
> **Änderungen am Datenmodell kommen zuerst in diese Datei**, danach in die Datenbank.

Login (Konten, Passwörter) verwaltet Supabase Auth (`auth.users`), das Profil in `profiles` hängt daran. Die
Ereignisse der Statistik stehen in `tracking_events` (Abschnitt 2.9), ohne Kundenbezug. Das SQL dazu liegt in
`supabase/` (Abschnitt 10).

**Quellen der Daten:** `docs/js/produkte.js` (Kategorien, Welten, Produkte, Workshop-Termine), `docs/js/kasse.js`
(Kundendaten im Bestellablauf, Versand- und Zahlarten, Gutscheincodes), `docs/js/shop.js` (Versandregel).

---

## 1. Überblick: zehn Tabellen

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
| `tracking_events` | Ereignisse der Statistik | was im Shop passiert, nur mit Einwilligung, ohne Kundenbezug | `id` (fortlaufend) | `1` |
| `chat_logs` | Chat-Protokoll | eine Zeile je Frage an den Chatbot Tudèle: Kosten, Status, Antwortzeit, maskierte Texte | `id` (fortlaufend) | `1` |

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
| `id` | uuid | **Primärschlüssel** und **Fremdschlüssel** → `auth.users.id` (Login-Konto); wird mit dem Konto gelöscht | `3f8c2b1e-7a4d-4c9e-9b2f-5d6e8a1c0f47` |
| `first_name` | text | Pflichtfeld | Lotte |
| `last_name` | text | Pflichtfeld | Beispiel |
| `street` | text | – (bei Abholung oder nur Workshops nicht nötig) | Hafenweg 3 |
| `postal_code` | text | **Text, keine Zahl**; DE: genau 5 Ziffern, AT/CH: genau 4 Ziffern | `01099` |
| `city` | text | – | Musterstadt |
| `country` | text | Pflicht; erlaubte Werte: `DE`, `AT`, `CH`; Standard: `DE` | `DE` |
| `role` | text | Pflicht; erlaubte Werte: `kunde`, `admin`; Standard: `kunde` | `kunde` |
| `created_at` | timestamptz | Standard: jetzt | 2026-12-01 10:00:00+01 |

**Nicht hier:** E-Mail und Passwort. Beides verwaltet der Login-Dienst Supabase Auth (Passwort nur als Hashwert).
**Anlegen:** Bei der Registrierung legt die Datenbank das Profil selbst an (Vor- und Nachname aus dem Formular,
Rolle `kunde`). **Rolle ändern:** nur im SQL Editor (`supabase/04_admin.sql`), nie über die Website.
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

### 2.9 `tracking_events` (Ereignisse der Statistik)

Eine Zeile je Ereignis im Shop. Gezählt wird nur, wenn der Besucher im Banner „Annehmen“ gewählt hat.
**Kein Kundenbezug:** keine Namen, keine E-Mail, keine IP-Adresse, keine Konto-ID, keine Eingaben, keine
Bestellnummer. Die Sitzungsnummer ist eine Zufallszahl, die nur im Browser des Besuchers steht.

| Spalte | Datentyp | Regel | Beispiel |
|---|---|---|---|
| `id` | bigint | **Primärschlüssel**; fortlaufend, setzt die Datenbank | `1` |
| `created_at` | timestamptz | Standard: jetzt; setzt die Datenbank | 2026-12-04 10:15:00+01 |
| `session_id` | uuid | Pflicht; Zufallszahl (uuid v4), neu nach 30 Minuten ohne Aktivität | `7c1e…` |
| `event_name` | text | Pflicht; erlaubte Werte: `page_view`, `view_item`, `add_to_cart`, `remove_from_cart`, `view_cart`, `purchase` | `add_to_cart` |
| `path` | text | nur bei `page_view`, dort Pflicht; Pfad relativ zur Startseite, ohne `?…` und `#…`, höchstens 100 Zeichen | `kreativkisten.html` |
| `product_id` | text | **Fremdschlüssel** → `products.id`; wird mit dem Produkt mitgelöscht | `k-leuchtturm` |
| `workshop_id` | text | **Fremdschlüssel** → `workshops.id`; wird mit dem Termin mitgelöscht | `w10` |
| `value_cents` | integer | außer bei `page_view` Pflicht; 0 bis 1.000.000 Cent | `3890` |

**Regeln über mehrere Spalten:**
- `view_item`: genau ein Produkt (`product_id`), kein Workshop. Die Detailansicht gibt es nur für Produkte.
- `add_to_cart`, `remove_from_cart`: genau eins von `product_id` und `workshop_id`, wie in `order_items`.
- `page_view`, `view_cart`, `purchase`: weder Produkt noch Workshop.
- `value_cents`: bei `view_item` der Preis, bei `add_to_cart`/`remove_from_cart` Preis × Menge der Änderung,
  bei `view_cart` der Warenwert im Korb, bei `purchase` die Summe der Positionen nach Rabatt, **ohne Versand**.

**Rechte:** Eintragen darf jeder (auch ohne Login), aber nur die fünf Spalten oben ohne `id` und `created_at`.
Ein angemeldeter Admin darf nicht eintragen, er soll die Statistik nicht verfälschen. Lesen und Löschen nur der Admin.
**Löschen nach 30 Tagen:** Die Datenbank löscht ältere Zeilen jede Stunde selbst (Cron-Auftrag
`tracking-events-30-tage`).

Warum zwei Spalten statt einer „Artikelnummer“? Im Warenkorb liegen Produkte **und** Workshops. Mit zwei
Fremdschlüsseln prüft die Datenbank, dass es die Nummer wirklich gibt, genau wie in `order_items`.

### 2.10 `chat_logs` (Chat-Protokoll)

Eine Zeile je Frage an den Chatbot Tudèle. Geschrieben wird nur von der Edge Function `chat` auf dem Server,
nie aus dem Browser. **Kein Kundenbezug:** keine Konto-ID, keine IP-Adresse. Die Gesprächs-ID ist eine
Zufallszahl, die nur im Chatfenster des Besuchers steht. E-Mail-Adressen, IBANs und Telefonnummern ersetzt die
Funktion vor dem Speichern durch `[E-MAIL]`, `[IBAN]` und `[TELEFON]`.

| Spalte | Datentyp | Regel | Beispiel |
|---|---|---|---|
| `id` | bigint | **Primärschlüssel**; fortlaufend, setzt die Datenbank | `1` |
| `created_at` | timestamptz | Standard: jetzt; setzt die Datenbank | 2026-12-10 14:05:00+01 |
| `conversation_id` | uuid | Pflicht; Zufallszahl (uuid v4), neu bei jedem neuen Chatfenster | `9b2e…` |
| `question_no` | integer | Pflicht, mindestens 0; die wievielte Frage im Gespräch | `3` |
| `model` | text | Pflicht; Claude-Modell | `claude-haiku-5-5` |
| `prompt_version` | text | Pflicht; Version der Regeln aus `chatbot/chatbot-regeln.md` | `1.5` |
| `input_tokens` | integer | Pflicht, mindestens 0 | `2350` |
| `output_tokens` | integer | Pflicht, mindestens 0 | `80` |
| `cost_micro_usd` | integer | Pflicht, mindestens 0; Kosten in **Millionstel US-Dollar** (wie Cent: ganze Zahl) | `275` (= 0,000275 $) |
| `status` | text | Pflicht; erlaubte Werte: `ok`, `fehler` | `ok` |
| `error_code` | text | nur bei `fehler`; HTTP-Status von Claude, höchstens 30 Zeichen | `529` |
| `response_ms` | integer | Pflicht, mindestens 0; Antwortzeit in Millisekunden | `1840` |
| `device` | text | erlaubte Werte: `handy`, `desktop`; darf leer sein | `handy` |
| `page` | text | Pfad der Seite, höchstens 100 Zeichen; darf leer sein | `/tuedelkaffe/shop.html` |
| `question_text` | text | maskierte Frage; **nach 30 Tagen geleert** | Was kostet der Versand? |
| `answer_text` | text | maskierte Antwort; **nach 30 Tagen geleert** | Der Versand kostet 4,90 € … |

**Kosten:** `cost_micro_usd` = Eingabe-Tokens × 0,10 + Ausgabe-Tokens × 0,50 (Preise je Million Tokens für
Haiku 5.5), gerundet. Beispiel: 2350 × 0,10 + 80 × 0,50 = 235 + 40 = 275.

**Rechte:** Niemand über die Website, auch der Admin nicht: Row Level Security an, keine Policy, alle Rechte
entzogen. Die Funktion schreibt mit der Service-Rolle (nur auf dem Server). Die Service-Rolle umgeht zwar RLS,
bekommt in diesem Projekt aber keine Tabellenrechte von selbst. Sie erhält genau zwei: `chat_logs` eintragen (nicht
lesen) und `workshops` lesen (für die freien Termine). Lesen nur im Supabase-Dashboard (Table Editor oder SQL Editor).
**Texte nach 30 Tagen leeren:** Die Datenbank leert `question_text` und `answer_text` jede Stunde selbst
(Cron-Auftrag `chat-logs-texte-30-tage`). Die Zahlen bleiben für die Kostenübersicht.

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
| Login-Konto | Kundenprofil | 1 : 1 | `profiles.id` → `auth.users.id` | **Kaskade**: Profil wird mitgelöscht (außer es hat Bestellungen) |
| Produkt | Ereignisse | 1 : n (optional) | `tracking_events.product_id` | **Kaskade**: Ereignisse werden mitgelöscht |
| Workshop | Ereignisse | 1 : n (optional) | `tracking_events.workshop_id` | **Kaskade**: Ereignisse werden mitgelöscht |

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
    products |o--o{ tracking_events : "wird gezählt in"
    workshops |o--o{ tracking_events : "wird gezählt in"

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
    tracking_events {
        bigint id PK
        timestamptz created_at
        uuid session_id "Zufallszahl"
        text event_name "6 Ereignisse"
        text path "nur page_view"
        text product_id FK "oder leer"
        text workshop_id FK "oder leer"
        integer value_cents
    }
    chat_logs {
        bigint id PK
        timestamptz created_at
        uuid conversation_id "Zufallszahl"
        integer question_no
        text model
        text prompt_version
        integer input_tokens
        integer output_tokens
        integer cost_micro_usd
        text status "ok oder fehler"
        text error_code
        integer response_ms
        text device
        text page
        text question_text "maskiert, 30 Tage"
        text answer_text "maskiert, 30 Tage"
    }
```

`profiles.id` zeigt zusätzlich auf das Login-Konto in `auth.users` (1 : 1). Diese Tabelle gehört Supabase und steht
deshalb nicht im Diagramm. `chat_logs` hat keine Linie: Sie verweist bewusst auf keine andere Tabelle.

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
| `products |o--o{ tracking_events` | Ein Produkt wird in keinem oder vielen Ereignissen gezählt. | Ein Ereignis nennt kein oder ein Produkt. |
| `workshops |o--o{ tracking_events` | Ein Workshop wird in keinem oder vielen Ereignissen gezählt. | Ein Ereignis nennt keinen oder einen Workshop. |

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

## 6. Rollen-Matrix (eingerichtet am 04.12.2026 mit Row Level Security)

| Tabelle | Besucher ohne Login | Kunde | Admin |
|---|---|---|---|
| `categories`, `worlds` | lesen | lesen | lesen, anlegen, ändern |
| `products` | aktive lesen | aktive lesen | alle lesen, anlegen, ändern |
| `workshops` | aktive lesen | aktive lesen | alle lesen, anlegen, ändern |
| `profiles` | – | eigenes lesen und ändern, ohne Rolle | alle lesen |
| `coupons` | – (Code wird an der Kasse geprüft) | – | alle lesen, anlegen, ändern |
| `orders` | – | eigene lesen | alle lesen, Status ändern |
| `order_items` | – | eigene lesen | alle lesen |
| `tracking_events` | eintragen | eintragen | lesen, löschen (eintragen nicht) |
| `chat_logs` | – | – | – (nur im Supabase-Dashboard; die Funktion `chat` schreibt mit der Service-Rolle) |

**Edge Function `chat` (Service-Rolle, nur auf dem Server):** `chat_logs` eintragen, `workshops` lesen, sonst nichts.

Der Schlüssel zur Datenbank (Publishable Key) steht öffentlich im Code der Seite: Schützen können nur diese Regeln
in der Datenbank. Jede Tabelle hat Row Level Security an; was nicht ausdrücklich erlaubt ist, ist verboten.

**Noch offen (Bonus Tag 48, Bestellen in der Datenbank):** Kunden legen Bestellungen noch nicht selbst an, die Kasse
speichert weiter nur im Browser. Kommt das dazu, dann über eine Funktion in der Datenbank, die Preise, Versand und
Rabatt selbst aus `products`, `workshops` und `coupons` holt. Ein direktes Eintragen aus dem Browser würde jeden Preis
annehmen. Freie Workshop-Plätze werden dann ebenfalls in der Datenbank berechnet (Abschnitt 2.4).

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
| Passwörter, E-Mail-Adressen | beim Login-Dienst (Supabase Auth, `auth.users`), Passwort nur als Hashwert |
| Zahlungsdaten | nirgends: Im Demo-Shop wird nicht bezahlt |
| Gestaltung (Weltfarben, Produktsymbol, gezeichnete Kulisse, Kamerafahrten) | im Code, das sind keine Shopdaten |
| Einwilligung im Banner | nur im Browser des Besuchers (`localStorage` `tuedelkaffe-einwilligung` = `ja`/`nein`, ohne Kennung) |
| Ereignisse der Statistik | in `tracking_events` **ohne** Kundenbezug (Abschnitt 2.9) |
| Chatverlauf im Fenster | nur im Browser, solange das Fenster offen ist; ins Protokoll kommt je Frage eine Zeile, Texte maskiert (Abschnitt 2.10) |
| Anthropic-Schlüssel | nur als Secret `ANTHROPIC_API_KEY` in Supabase, nie in einer Datei |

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

---

## 10. Umsetzung in Supabase (Stand 04.12.2026)

Das SQL liegt in `supabase/` und wird im **SQL Editor** in dieser Reihenfolge ausgeführt. Jede Datei darf mehrfach
laufen.

| Datei | Inhalt |
|---|---|
| `01_schema.sql` | die acht Tabellen aus Abschnitt 2.1 bis 2.8, Prüfregeln, Row Level Security nach Abschnitt 6, Profil bei der Registrierung |
| `02_seed.sql` | Beispieldaten aus `docs/js/produkte.js`: 4 Kategorien, 19 Welten, 61 Produkte, 24 Workshop-Termine, 2 Gutscheincodes |
| `03_tracking.sql` | `tracking_events` (Abschnitt 2.9), Rechte, Löschen nach 30 Tagen, Funktion `tracking_statistik()` |
| `04_admin.sql` | macht ein registriertes Konto zum Admin; die Adresse nur im SQL Editor eintragen |
| `05_statistik_leeren.sql` | löscht alle Ereignisse in `tracking_events`, z. B. Testklicks vor dem Veröffentlichen (nicht rückgängig zu machen) |
| `06_chat_logs.sql` | `chat_logs` (Abschnitt 2.10), alle Rechte entzogen, Texte nach 30 Tagen leeren |

**Funktionen in der Datenbank:**
- `private.is_admin()`: Ist die angemeldete Person Admin? Grundlage aller Admin-Regeln.
- `private.handle_new_user()`: legt bei der Registrierung das Profil an (Trigger auf `auth.users`).
- `public.tracking_statistik()`: zählt für den Tab „Statistik“ und gibt nur Summen zurück. Alle außer dem Admin
  bekommen Fehler 42501.

**Website und Datenbank:** Die Produkte stehen weiter auch in `docs/js/produkte.js` (Bilder, Inhalte, Gestaltung
und Vorlage, falls die Datenbank nicht antwortet). Name, Kurztext, Preis und „im Shop“ (`active`) kommen aus der
Datenbank. Wer Produkte ändert, ändert beides, damit sie zusammenpassen.
