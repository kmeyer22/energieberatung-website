# Ingenieurbüro Meyer & Co. · Energieberatung – Website (v3)

Statische Website (Startseite + 6 Leistungs-Unterseiten) ohne Abhängigkeiten: HTML + CSS + wenig Vanilla-JS.
Keine externen Fonts, keine Cookies, kein Tracking (DSGVO-sauber), kostenlos hostbar
(Cloudflare Pages, GitHub Pages, Netlify).

**Online (Vorschau für Kollegen):** https://kmeyer22.github.io/energieberatung-website/ – GitHub Pages aus dem Branch `main` des Repos [kmeyer22/energieberatung-website](https://github.com/kmeyer22/energieberatung-website).

**Lokal ansehen:** `index.html` doppelklicken – oder mit Node: `node _dev/serve.mjs` → http://localhost:8124

**Veröffentlichen:** `.\_dev\publish.ps1 "Was sich geändert hat"` – baut die Unterseiten, committet und pusht; nach 1–2 Minuten ist der Stand online.

## Aufbau

| Datei | Inhalt |
|---|---|
| `index.html` | Startseite v3 nach Vorbild „aus einer Hand“: Hero mit Gründer-Karte, 01 Kernleistungen, 02 Ablauf, 03 Warum wir, 04 Sanierungs-Cockpit (Ring-Diagramme), 05 Zahlen, Team, 06 Kundenstimmen (Beispiele), 07 Förderung mit Rechner, 08 Sanierung/Neubau/Betrieb, 09 FAQ, Kontakt |
| `assets/home.css` | Styles und Animationen der Startseite (Hero-Einstieg, Scroll-Reveals, Ringe, Zähler, Siegel) |
| `leistungen/*.html` | 6 Unterseiten (Sanierungsfahrplan, Wärmepumpe, Energieausweis, Effizienzhaus, Energieaudit, Messung) – **erzeugt aus `_dev/build.mjs`**, dort Texte/Preise pflegen und `node _dev/build.mjs` ausführen |
| `projekte.html` | Referenzprojekte mit Ausgangslage, Maßnahmen, Kennzahlen – **aktuell drei Beispielfälle**, Daten in `_dev/build.mjs` (`projects`) |
| `impressum.html` / `datenschutz.html` | ⚠️ Platzhalter – vor Veröffentlichung ausfüllen |
| `assets/styles.css` | Design-Tokens (Light/Dark), CSS-Layer, selbst gehostete Schriften |
| `assets/fonts/` | Barlow + Barlow Semi Condensed als woff2 (SIL Open Font License, Lizenz liegt bei) |
| `assets/script.js` | Mobilmenü + Leistungen-Dropdown, Zielgruppen-Tabs, Förderrechner, Energieausweis-Finder |
| `_dev/build.mjs` | Generator für Leistungsseiten, Impressum, Datenschutz (gemeinsamer Header/Footer) |

## Gestaltungsregeln (Design-Pass nach frontend-design-Skill)

- Ein Blickfang: die animierte Energieklassen-Skala im Hero. Alles andere bleibt ruhig – keine Einblend-Animationen pro Sektion, keine Hover-Lifts.
- Keine Versal-Kicker über Überschriften, keine Mittelpunkt-Ketten, keine Pfeile an Buttons – Überschriften und Buttontexte tragen die Information selbst.
- Nummerierung nur, wo es wirklich eine Reihenfolge gibt (Ablauf-Schritte), nicht in der Leistungsliste.
- Buttons sagen, was passiert („Erstgespräch vereinbaren“, „Festpreis anfragen“).

## Technik (bewusst modern, aber ohne Build-Schritt)

- Schriften selbst gehostet (DSGVO): Barlow für Fließtext, Barlow Semi Condensed 700 für Überschriften – auf allen Geräten identisch, keine Google-Fonts-Anfrage
- CSS `@layer`, `color-mix()`, `clamp()`-Typoskala
- Scroll-driven animations (`animation-timeline: view()`) mit IntersectionObserver-Fallback
- Light/Dark über `prefers-color-scheme`, `prefers-reduced-motion` wird respektiert
- Zugänglich: Skip-Link, ARIA-Tabs mit Tastatursteuerung, native `<details>`-FAQ, sichtbare Fokuszustände
- Lässt sich später 1:1 in Astro/Next o. ä. überführen, wenn ein CMS gewünscht ist

## Vor der Veröffentlichung (Checkliste)

- [x] Firmenname: Ingenieurbüro Meyer & Co.
- [ ] Team: Kevin Meyer (Gründer), Tom Krumpholtz, Jonny Popper, Nico Schunk – akademische Titel und Fachgebiete bestätigen
- [ ] Fotos: Gründer-Porträt im Hero (Hochformat 4:5) + Teamfotos im einheitlichen Stil
- [ ] Trust-Leiste prüfen: dena-Listung, Kammer-Mitgliedschaft, Messtechnik – nur behaupten, was stimmt
- [ ] Kontaktdaten (Telefon, E-Mail, Adresse, Einzugsgebiet) + Terminbuchungs-Link
- [ ] Preise auf den Leistungsseiten (Richtwerte „ab …“) festlegen oder entfernen
- [ ] Förderzahlen gegen aktuelle Richtlinien prüfen (BAFA EBW: 50 %, max. 650/850 €; EBN; KfW 458) – Stand 12/2026
- [ ] Impressum (inkl. Kammer, dena-ID, Haftpflicht) und Datenschutz ausfüllen
- [ ] Beispielsanierung und die drei Beispielprojekte auf `projekte.html` durch echte, freigegebene Referenzen ersetzen (Hinweistext dort dann entfernen)
- [ ] Kundenstimmen: aktuell drei **Beispielstimmen** mit Hinweis – durch echte Rezensionen ersetzen, Hinweis entfernen
- [x] Hosting: GitHub Pages (Vorschau-URL oben)
- [ ] Eigene Domain auf GitHub Pages legen (Settings → Pages → Custom domain, CNAME-Eintrag beim Registrar) + E-Mail-Postfach zur Domain

## Ideen für Ausbaustufen

- Stadt-Landingpages (SEO: „Energieberatung Köln“, „iSFP Bonn“) aus dem Generator erzeugen
- Über-uns-Seite mit Leitbild, Werdegang, Büro-Fotos
- Ratgeber/News (GEG, Wärmepumpe im Altbau, Förderung) – ebenfalls generatorgestützt
- Blog/Ratgeber zu GEG, Wärmepumpe im Altbau, Förderung
- Kontaktformular mit DSGVO-konformem Versanddienst
