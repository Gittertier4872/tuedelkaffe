"""Tüdelkaffe – Seiten vorab erzeugen (SEO/GEO, Tag 56)

Warum: Suchmaschinen lesen JavaScript oft spät, KI-Crawler meist gar nicht.
Darum schreibt dieses Skript die wichtigsten Inhalte fest ins HTML:

  1. docs/produkt-<id>.html  eine eigene Seite je aktivem Produkt
                             (Titel, Beschreibung, Preis, Grundpreis, JSON-LD)
  2. docs/faq.html           die veröffentlichten FAQ zwischen den Markierungen
                             FAQ-VORAB und FAQ-JSONLD (der Rest bleibt unverändert)
  3. docs/sitemap.xml        alle Seiten ohne "noindex", plus Produktseiten

Woher die Daten kommen: aus der Datenbank (Supabase), gelesen mit dem
öffentlichen Schlüssel aus docs/js/supabase-config.js, also genau das, was
jeder Besucher sieht. Kein Secret Key, keine Anmeldung.
Live bleibt der Shop trotzdem: Auf den Seiten ersetzt JavaScript Name, Preis
und FAQ beim Laden durch den aktuellen Stand der Datenbank.

Aufruf (im Projektordner):   py werkzeuge/seiten_erzeugen.py
Danach: Ergebnis im Browser prüfen, dann committen.
Wann neu ausführen: wenn Produkte oder FAQ sich geändert haben
(sonst sehen Crawler ohne JavaScript den alten Stand).
"""

from __future__ import annotations

import datetime as dt
import html
import json
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

PROJEKT = Path(__file__).resolve().parent.parent
DOCS = PROJEKT / "docs"
BASIS_URL = "https://gittertier4872.github.io/tuedelkaffe/"
VORLAGE = DOCS / "ueber-uns.html"   # Kopf, Menü, Fußzeile und Skripte kommen von hier

# Kategorie -> Übersichtsseite (wie KATEGORIEN in docs/js/produkte.js)
KATEGORIE_SEITE = {
    "kreativ": "kreativkisten.html",
    "events": "getraenkeboxen.html",
    "geschenke": "geschenke.html",
    "ueberraschung": "ueberraschung.html",
}

# Seiten, die nie in die Sitemap gehören, auch falls "noindex" einmal fehlt
NIE_IN_SITEMAP = {"admin.html", "konto.html", "anmelden.html", "registrieren.html", "kasse.html", "warenkorb.html"}


def e(text: object) -> str:
    """Text sicher für HTML (auch in Attributen)."""
    return html.escape(str(text if text is not None else ""), quote=True)


def euro(cent: int) -> str:
    return f"{cent // 100:,}".replace(",", ".") + "," + f"{cent % 100:02d}" + " €"


def json_ld(daten: dict) -> str:
    # "</" würde den Script-Block beenden, darum maskieren
    text = json.dumps(daten, ensure_ascii=False, indent=2).replace("</", "<\\/")
    return f'<script type="application/ld+json">\n{text}\n</script>'


def grundpreis(name: str, cent: int) -> str:
    """Grundpreis nach Preisangabenverordnung aus der Mengenangabe am Ende des Namens,
    z. B. 'Kaffee „Rote Ebene“, 250 g' -> 'Grundpreis: 47,60 € / 1 kg'. Sonst leer.
    Dieselbe Regel steht in docs/js/shop.js (grundpreis)."""
    m = re.search(r",\s*(\d+(?:,\d+)?)\s*(g|kg|ml|l)\s*$", name, re.IGNORECASE)
    if not m:
        return ""
    menge = float(m.group(1).replace(",", "."))
    einheit = m.group(2).lower()
    basis = "kg" if einheit in ("g", "kg") else "l"
    if einheit in ("g", "ml"):
        menge /= 1000
    if menge <= 0:
        return ""
    return f"Grundpreis: {euro(round(cent / menge))} / 1 {basis}"


# ---------------------------------------------------------------- Datenbank
def konfiguration() -> tuple[str, str]:
    text = (DOCS / "js" / "supabase-config.js").read_text(encoding="utf-8")
    url = re.search(r"url:\s*'([^']+)'", text)
    schluessel = re.search(r"publishableKey:\s*'([^']+)'", text)
    if not url or not schluessel:
        sys.exit("supabase-config.js: Adresse oder öffentlicher Schlüssel nicht gefunden.")
    if schluessel.group(1).startswith("sb_secret"):
        sys.exit("Abbruch: In supabase-config.js steht ein Secret Key. Der gehört nie in die Website!")
    return url.group(1).rstrip("/"), schluessel.group(1)


def lesen(basis: str, schluessel: str, pfad: str, darf_fehlen: bool = False) -> list:
    anfrage = urllib.request.Request(
        f"{basis}/rest/v1/{pfad}",
        headers={"apikey": schluessel, "Authorization": f"Bearer {schluessel}", "Accept": "application/json"},
    )
    try:
        with urllib.request.urlopen(anfrage, timeout=20) as antwort:
            return json.loads(antwort.read().decode("utf-8"))
    except urllib.error.HTTPError as fehler:
        if darf_fehlen and fehler.code in (400, 404):
            print(f"  Hinweis: {pfad.split('?')[0]} gibt es noch nicht (SQL noch nicht ausgeführt?). Übersprungen.")
            return []
        sys.exit(f"Datenbank antwortet mit Fehler {fehler.code} für {pfad.split('?')[0]}.")
    except urllib.error.URLError as fehler:
        sys.exit(f"Datenbank nicht erreichbar ({fehler.reason}). Internet prüfen und noch einmal starten.")


# ---------------------------------------------------------------- Vorlage
def vorlage() -> dict:
    text = VORLAGE.read_text(encoding="utf-8")
    teil = lambda muster: re.search(muster, text, re.S).group(0)
    kopf = teil(r'<div class="demo".*?</header>')
    kopf = kopf.replace(' aria-current="page"', "")
    fuss = teil(r'<footer class="fuss">.*?</footer>')
    skripte = teil(r'<script src="js/vendor/.*</script>')
    css = "\n".join(re.findall(r'<link rel="(?:icon|preconnect|stylesheet)"[^>]*>(?:<noscript>.*?</noscript>)?', text))
    return {"kopf": kopf, "fuss": fuss, "skripte": skripte, "css": css}


def produkt_ids_im_code() -> set[str]:
    text = (DOCS / "js" / "produkte.js").read_text(encoding="utf-8")
    # Produkte stehen dort als k('id', …), e('id', …), g('id', …) oder u('id', …)
    return set(re.findall(r"\b[kegu]\('([a-z0-9-]+)'", text))


# ---------------------------------------------------------------- Produktseiten
def produktseite(p: dict, kategorie: dict, welt: dict, v: dict) -> str:
    pid = p["id"]
    url = f"{BASIS_URL}produkt-{pid}.html"
    kat_seite = KATEGORIE_SEITE.get(p["category_id"], "shop.html")
    kat_name = kategorie.get("name", "Shop")
    welt_name = welt.get("name", "")
    inhalt = [x for x in (p.get("contents") or []) if isinstance(x, str)]
    details = p.get("details") or {}
    personen = details.get("personen") if isinstance(details.get("personen"), int) else None
    betraege = [b for b in details.get("betraege_cents", []) if isinstance(b, int)] if isinstance(details.get("betraege_cents"), list) else []
    gp = grundpreis(p["name"], p["price_cents"])
    beschreibung = p["short_text"].strip()
    meta_beschreibung = (beschreibung if len(beschreibung) <= 140 else beschreibung[:137].rsplit(" ", 1)[0] + " …") + " Fiktiver Demo-Shop."
    titel = f"{p['name']} – {kat_name} | Tüdelkaffe (Demo-Shop)"
    bild = p.get("image_url") if isinstance(p.get("image_url"), str) and p["image_url"].startswith("https://") else None

    produkt_ld = {
        "@context": "https://schema.org",
        "@type": "Product",
        "name": p["name"],
        "description": beschreibung + " (Fiktives Produkt aus einem Demo-Shop.)",
        "sku": pid,
        "category": kat_name,
        "brand": {"@type": "Brand", "name": "Tüdelkaffe (fiktiv)"},
        "url": url,
        "offers": {
            "@type": "Offer",
            "price": f"{p['price_cents'] / 100:.2f}",
            "priceCurrency": "EUR",
            "availability": "https://schema.org/InStock",
            "url": url,
        },
    }
    if bild:
        produkt_ld["image"] = bild
    pfad_ld = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Shop", "item": BASIS_URL + "shop.html"},
            {"@type": "ListItem", "position": 2, "name": kat_name, "item": BASIS_URL + kat_seite},
            {"@type": "ListItem", "position": 3, "name": p["name"], "item": url},
        ],
    }

    og_bild = f'\n<meta property="og:image" content="{e(bild)}">' if bild else ""
    liste = "\n".join(f"          <li>{e(x)}</li>" for x in inhalt)
    personen_html = f'\n        <p><strong>Für {personen} Personen</strong></p>' if personen else ""
    ab = "ab " if betraege else ""
    knopf = (f'<button class="knopf" type="button" data-details="{e(pid)}">Betrag wählen</button>' if betraege
             else f'<button class="knopf" type="button" data-in-korb="{e(pid)}">In den Warenkorb</button>')
    gp_html = f'\n        <p class="klein" data-p-grundpreis>{e(gp)}</p>' if gp else '\n        <p class="klein" data-p-grundpreis hidden></p>'

    return f"""<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(titel)}</title>
<meta name="description" content="{e(meta_beschreibung)}">
<link rel="canonical" href="{e(url)}">
<meta property="og:type" content="product">
<meta property="og:locale" content="de_DE">
<meta property="og:site_name" content="Tüdelkaffe (Demo-Shop)">
<meta property="og:title" content="{e(p['name'])}">
<meta property="og:description" content="{e(meta_beschreibung)}">
<meta property="og:url" content="{e(url)}">{og_bild}
{v['css']}
{json_ld(produkt_ld)}
{json_ld(pfad_ld)}
</head>
<body data-stil="minimal">
<!-- Erzeugt von werkzeuge/seiten_erzeugen.py am {dt.date.today().isoformat()}. Nicht von Hand ändern, sondern das Skript neu ausführen. -->
{v['kopf']}

<main>
<section class="abschnitt produktseite" aria-labelledby="titel" data-produkt-seite="{e(pid)}">
  <div class="innen">
    <nav class="brotkrumen" aria-label="Du bist hier">
      <ol><li><a href="shop.html">Shop</a></li><li><a href="{e(kat_seite)}">{e(kat_name)}</a></li><li aria-current="page">{e(p['name'])}</li></ol>
    </nav>
    <p class="konto-hinweis" data-p-weg hidden>Dieses Produkt ist zurzeit nicht im Shop. <a href="{e(kat_seite)}">Zu den {e(kat_name)}</a></p>
    <div class="details-innen produkt-karte">
      <div class="details-bild produkt-bild" data-produkt-bild></div>
      <div class="details-text">
        <p class="details-kat">{e(kat_name)}{' · <a href="welten.html#welt-' + e(p['world_id']) + '">' + e(welt_name) + '</a>' if welt_name else ''}</p>
        <h1 id="titel" data-p-name>{e(p['name'])}</h1>
        <p data-p-kurz>{e(beschreibung)}</p>{personen_html}
        <h2>Das ist drin</h2>
        <ul>
{liste}
        </ul>
        <p class="preis">{ab}<span data-p-preis>{e(euro(p['price_cents']))}</span></p>{gp_html}
        <p class="klein">inkl. MwSt., zzgl. Versand (ab 50 € versandkostenfrei). Fiktive Angaben.</p>
        <div class="details-knoepfe" data-p-kaufen>
          {knopf}
          <a class="knopf leise" href="{e(kat_seite)}">Zurück zu {e(kat_name)}</a>
        </div>
      </div>
    </div>
  </div>
</section>
</main>

{v['fuss']}

{v['skripte']}
</body>
</html>
"""


# ---------------------------------------------------------------- FAQ
def faq_vorab(faqs: list, v_json: bool) -> tuple[str, str]:
    """Statische FAQ: einfaches Markdown -> HTML (nur Absatz, Liste, fett, sichere Links)."""

    def zeile(t: str) -> str:
        teile, pos = [], 0
        for m in re.finditer(r"\*\*([^*]+)\*\*|\[([^\]]{1,200})\]\(([^)\s]{1,500})\)", t):
            teile.append(e(t[pos:m.start()]))
            if m.group(1) is not None:
                teile.append(f"<strong>{e(m.group(1))}</strong>")
            else:
                ziel = m.group(3)
                if re.fullmatch(r"https://[^\s<>\"']+", ziel, re.I):
                    teile.append(f'<a href="{e(ziel)}" rel="noopener noreferrer">{e(m.group(2))}</a>')
                elif re.fullmatch(r"[a-z0-9-]+\.html(#[a-z0-9-]+)?", ziel, re.I):
                    teile.append(f'<a href="{e(ziel)}">{e(m.group(2))}</a>')
                else:
                    teile.append(e(m.group(2)))
            pos = m.end()
        teile.append(e(t[pos:]))
        return "".join(teile)

    def markdown(text: str) -> str:
        aus = []
        for block in re.split(r"\n\s*\n", text.replace("\r\n", "\n")[:2000]):
            zeilen = [z.rstrip() for z in block.split("\n") if z.strip()]
            i = 0
            while i < len(zeilen):
                if re.match(r"^\s*[-*] ", zeilen[i]):
                    punkte = []
                    while i < len(zeilen) and re.match(r"^\s*[-*] ", zeilen[i]):
                        punkte.append(f"<li>{zeile(re.sub(r'^\s*[-*] ', '', zeilen[i]))}</li>")
                        i += 1
                    aus.append("<ul>" + "".join(punkte) + "</ul>")
                else:
                    absatz = []
                    while i < len(zeilen) and not re.match(r"^\s*[-*] ", zeilen[i]):
                        absatz.append(zeile(zeilen[i].strip()))
                        i += 1
                    aus.append("<p>" + "<br>".join(absatz) + "</p>")
        return "".join(aus)

    def klartext(text: str) -> str:
        t = re.sub(r"\*\*", "", text)
        return re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", r"\1", t).strip()

    html_teile = []
    for f in faqs:
        html_teile.append(
            f'\n<section class="faq-eintrag" id="frage-{int(f["id"])}"><h2>{e(f["question"])}</h2>'
            f'<div class="faq-antwort">{markdown(f["answer"])}</div></section>'
        )
    ld = ""
    if faqs and v_json:
        ld = json_ld({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
                {"@type": "Question", "name": f["question"],
                 "acceptedAnswer": {"@type": "Answer", "text": klartext(f["answer"])}}
                for f in faqs
            ],
        })
    return "".join(html_teile) + ("\n" if html_teile else ""), ld


def zwischen(text: str, name: str, inhalt: str) -> str:
    muster = re.compile(rf"(<!-- {name}:START -->).*?(<!-- {name}:ENDE -->)", re.S)
    if not muster.search(text):
        sys.exit(f"faq.html: Markierung {name} fehlt.")
    return muster.sub(lambda m: m.group(1) + inhalt + m.group(2), text)


# ---------------------------------------------------------------- Sitemap
def sitemap(produktdateien: list[str]) -> str:
    heute = dt.date.today().isoformat()
    seiten = []
    for datei in sorted(DOCS.glob("*.html")):
        if datei.name in NIE_IN_SITEMAP or datei.name.startswith("produkt-"):
            continue
        text = datei.read_text(encoding="utf-8")
        if re.search(r'<meta name="robots" content="[^"]*noindex', text):
            continue
        seiten.append(datei.name)
    seiten.sort(key=lambda n: (n != "index.html", n))
    zeilen = []
    for name in seiten + produktdateien:
        adresse = BASIS_URL if name == "index.html" else BASIS_URL + name
        zeilen.append(f"  <url><loc>{e(adresse)}</loc><lastmod>{heute}</lastmod></url>")
    return ('<?xml version="1.0" encoding="UTF-8"?>\n'
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "\n".join(zeilen) + "\n</urlset>\n")


# ---------------------------------------------------------------- Ablauf
def main() -> None:
    basis, schluessel = konfiguration()
    print("Lese aus der Datenbank (öffentlicher Schlüssel) …")
    produkte = lesen(basis, schluessel, "products?select=id,category_id,world_id,name,short_text,contents,price_cents,details,image_url,image_alt&active=eq.true&order=id")
    kategorien = {k["id"]: k for k in lesen(basis, schluessel, "categories?select=id,name")}
    welten = {w["id"]: w for w in lesen(basis, schluessel, "worlds?select=id,name")}
    faqs = lesen(basis, schluessel, "faqs?select=id,question,answer&status=eq.veroeffentlicht&order=sort_order,id", darf_fehlen=True)

    im_code = produkt_ids_im_code()
    v = vorlage()

    # Alte Produktseiten entfernen, die es nicht mehr gibt (nur unsere eigenen, erzeugten Dateien)
    neu = set()
    erzeugt = []
    for p in produkte:
        if not isinstance(p.get("id"), str) or not re.fullmatch(r"[a-z0-9-]+", p["id"]):
            continue
        if p["id"] not in im_code:
            print(f"  Übersprungen: {p['id']} (steht nicht in produkte.js, also ohne Bild und Gestaltung)")
            continue
        datei = f"produkt-{p['id']}.html"
        (DOCS / datei).write_text(produktseite(p, kategorien.get(p["category_id"], {}), welten.get(p["world_id"], {}), v), encoding="utf-8", newline="\n")
        neu.add(datei)
        erzeugt.append(datei)
    for alt in DOCS.glob("produkt-*.html"):
        if alt.name not in neu and "Erzeugt von werkzeuge/seiten_erzeugen.py" in alt.read_text(encoding="utf-8"):
            alt.unlink()
            print(f"  Entfernt: {alt.name} (Produkt nicht mehr aktiv)")

    faq_datei = DOCS / "faq.html"
    faq_text = faq_datei.read_text(encoding="utf-8")
    faq_html, faq_ld = faq_vorab([f for f in faqs if isinstance(f.get("question"), str) and isinstance(f.get("answer"), str)], True)
    faq_text = zwischen(faq_text, "FAQ-VORAB", faq_html)
    faq_text = zwischen(faq_text, "FAQ-JSONLD", ("\n" + faq_ld + "\n") if faq_ld else "")
    faq_datei.write_text(faq_text, encoding="utf-8", newline="\n")

    (DOCS / "sitemap.xml").write_text(sitemap(sorted(erzeugt)), encoding="utf-8", newline="\n")

    print(f"Fertig: {len(erzeugt)} Produktseiten, {len(faqs)} FAQ in faq.html, sitemap.xml mit {len(erzeugt)} Produktseiten.")


if __name__ == "__main__":
    main()
