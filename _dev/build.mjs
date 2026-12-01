// Erzeugt die Leistungs-Unterseiten sowie Impressum/Datenschutz aus einer gemeinsamen Vorlage.
// Aufruf: node _dev/build.mjs   (index.html wird NICHT überschrieben – sie ist handgepflegt)
import { writeFile, mkdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

/* ------------------------------------------------------------------ */
/* Inhalte der Leistungsseiten                                          */
/* ------------------------------------------------------------------ */
export const services = [
  {
    slug: "sanierungsfahrplan",
    nav: "Sanierungsfahrplan (iSFP)",
    navSub: "Ihr 15-Jahres-Plan mit 50 % Zuschuss",
    eyebrow: "Individueller Sanierungsfahrplan",
    h1: "Ihr Haus. Ihr Plan. Fünfzehn Jahre im Blick.",
    lead: "Der individuelle Sanierungsfahrplan (iSFP) zeigt Schritt für Schritt, welche Maßnahmen sich bei Ihrem Gebäude lohnen, in welcher Reihenfolge – und was jeder Schritt kostet, spart und an Förderung bringt. Vom Bund mit 50 % bezuschusst.",
    facts: [["50 %", "Zuschuss zur Beratung, max. 650 € (EFH)"], ["+5 %", "iSFP-Bonus auf spätere Einzelmaßnahmen"], ["4–6 Wochen", "vom Vor-Ort-Termin bis zur Übergabe"]],
    fuerWen: {
      h2: "Für alle, die vor einer Entscheidung stehen",
      lead: "Dach oder Heizung zuerst? Fenster jetzt oder später? Der Fahrplan beantwortet genau diese Fragen – bevor Sie Geld ausgeben.",
      items: [
        ["Eigentümer vor Sanierung oder Heizungstausch", "Sie wollen wissen, welche Reihenfolge sich rechnet und welche Förderung Sie mitnehmen können."],
        ["Käufer eines Altbaus", "Sie brauchen vor dem Kauf eine belastbare Einschätzung, was auf Sie zukommt – als Verhandlungsgrundlage."],
        ["Vermieter und Eigentümergemeinschaften", "Sie benötigen eine Entscheidungsgrundlage für die Eigentümerversammlung, inklusive Umlagefähigkeit."],
        ["Alle, die den iSFP-Bonus wollen", "Mit Fahrplan steigt der Zuschuss für Dämmung, Fenster & Co. um 5 Prozentpunkte – bei 40.000 € sind das 2.000 € mehr."],
      ],
    },
    umfang: {
      h2: "Was Sie bekommen",
      lead: "Kein Gutachten für die Schublade, sondern ein Dokument, mit dem Sie arbeiten – und das Handwerker und Förderstellen verstehen.",
      items: [
        ["Vor-Ort-Aufnahme durch einen Ingenieur", "Gebäudehülle, Fenster, Heizung, Lüftung, Verbrauchsdaten – vollständig dokumentiert."],
        ["Ist-Analyse mit Energieklasse", "Wo verliert Ihr Haus Energie? Wärmeverluste nach Bauteil, verständlich aufbereitet."],
        ["Maßnahmenpakete in sinnvoller Reihenfolge", "Ein Fahrplan über bis zu 15 Jahre – aufeinander abgestimmt, ohne Sackgassen."],
        ["Kosten, Einsparung und Förderung je Schritt", "Damit Sie wissen, was sich wann rechnet – und wie viel der Staat dazugibt."],
        ["Persönliche Erläuterung", "Wir gehen den Fahrplan gemeinsam durch – bis jede Frage beantwortet ist."],
        ["BAFA-Antrag durch uns", "Als gelistete Energieeffizienz-Experten stellen wir den Förderantrag für Sie."],
      ],
    },
    kosten: {
      price: "ab 600 €",
      priceNote: "Ihr Eigenanteil bei einem Einfamilienhaus (Beispiel)",
      rows: [["Honorar EFH, typisch", "1.200–1.800 €"], ["BAFA-Zuschuss (50 %)", "bis 650 €"], ["Mehrfamilienhaus (ab 3 WE)", "Zuschuss bis 850 €"]],
      fine: "Festpreis nach kurzem Erstgespräch. Förderung nach BAFA-Programm „Energieberatung für Wohngebäude“, Stand Dezember 2026; Voraussetzung: Bauantrag liegt mindestens zehn Jahre zurück.",
    },
    ablauf: [
      ["Erstgespräch", "15 Minuten am Telefon: Ziel, Gebäude, Zeitrahmen. Sie erhalten einen Festpreis."],
      ["Förderantrag", "Wir stellen den BAFA-Antrag – vor Beginn der Beratung, damit der Zuschuss gesichert ist."],
      ["Vor-Ort-Termin", "Etwa zwei Stunden bei Ihnen: Aufnahme von Hülle, Technik und Unterlagen."],
      ["Fahrplan & Übergabe", "Nach vier bis sechs Wochen erhalten Sie den Fahrplan – persönlich erläutert."],
    ],
    faq: [
      ["Muss ich den Fahrplan komplett umsetzen?", "Nein. Der iSFP ist eine Empfehlung, keine Verpflichtung. Viele Eigentümer setzen zunächst einen Schritt um und entscheiden später weiter – der Bonus gilt für jede Maßnahme aus dem Fahrplan, 15 Jahre lang."],
      ["Wie lange ist der iSFP gültig?", "Der iSFP-Bonus kann für Maßnahmen beansprucht werden, die innerhalb von 15 Jahren nach Ausstellung umgesetzt werden."],
      ["Was ist, wenn ich mein Haus verkaufe?", "Der Fahrplan ist ein Verkaufsargument: Käufer sehen schwarz auf weiß, was das Gebäude braucht – und dass die Förderung vorbereitet ist."],
    ],
    related: ["waermepumpe", "energieausweis", "effizienzhaus"],
  },
  {
    slug: "waermepumpe",
    nav: "Wärmepumpen-Check & Heizlast",
    navSub: "Passt eine Wärmepumpe in Ihr Haus?",
    eyebrow: "Wärmepumpen-Check & Heizlastberechnung",
    h1: "Passt eine Wärmepumpe in Ihr Haus? Wir rechnen es aus.",
    lead: "Entscheidend ist nicht das Baujahr, sondern die Vorlauftemperatur: Wir berechnen raumweise die Heizlast, prüfen Ihre Heizkörper und sagen Ihnen, ob und wie eine Wärmepumpe in Ihrem Bestand effizient läuft – bevor Sie kaufen.",
    facts: [["DIN EN 12831", "raumweise Heizlastberechnung"], ["≤ 55 °C", "Ziel-Vorlauftemperatur für effizienten Betrieb"], ["bis 70 %", "KfW-Zuschuss für die neue Heizung"]],
    fuerWen: {
      h2: "Für Eigentümer, die keine Fehlinvestition riskieren wollen",
      lead: "Eine falsch dimensionierte Wärmepumpe kostet jedes Jahr Strom. Eine richtig geplante spart. Wir liefern die Zahlen dafür.",
      items: [
        ["Ihre Gas- oder Ölheizung ist über 15 Jahre alt", "Sie wollen rechtzeitig planen statt im Winter unter Druck entscheiden."],
        ["Ein Anbieter hat Ihnen schon etwas angeboten", "Sie möchten eine unabhängige Zweitmeinung zu Gerätegröße und Konzept."],
        ["Ihr Haus hat Heizkörper, keine Fußbodenheizung", "Wir prüfen, welche Heizkörper ausreichen und welche wenigen getauscht werden müssen."],
        ["Sie wollen die maximale Förderung", "Effizienzbonus, Klimageschwindigkeitsbonus, Einkommensbonus – wir prüfen, was Ihnen zusteht."],
      ],
    },
    umfang: {
      h2: "Was Sie bekommen",
      lead: "Die technische Grundlage, mit der jeder Heizungsbauer sauber anbieten kann – und mit der Sie Angebote vergleichen können.",
      items: [
        ["Raumweise Heizlastberechnung nach DIN EN 12831", "Wie viel Wärme braucht jeder Raum am kältesten Tag? Die Basis für die richtige Gerätegröße."],
        ["Heizkörper-Check", "Welche Heizkörper reichen bei abgesenkter Vorlauftemperatur, welche nicht – mit Tauschempfehlung."],
        ["Vorlauftemperatur-Test", "Ihre bestehende Heizung läuft testweise mit 55 °C – wird es überall warm, ist Ihr Haus wärmepumpentauglich."],
        ["Hydraulischer Abgleich (Verfahren B)", "Pflicht für die Förderung – und der Hebel für leisen, effizienten Betrieb."],
        ["Herstellerneutrale Empfehlung", "Leistungsgröße, Aufstellort, Pufferspeicher, Warmwasser – ohne Produktbindung."],
        ["Förderfahrplan KfW", "Welche Boni Ihnen zustehen und in welcher Reihenfolge Antrag und Auftrag laufen müssen."],
      ],
    },
    kosten: {
      price: "ab 490 €",
      priceNote: "Wärmepumpen-Check inkl. Heizlastberechnung (EFH)",
      rows: [["Heizlast raumweise + Heizkörper-Check", "ab 490 €"], ["Hydraulischer Abgleich, Verfahren B", "auf Anfrage"], ["Als Teil des Sanierungsfahrplans", "50 % gefördert"]],
      fine: "Richtwerte für Einfamilienhäuser, Festpreis nach Erstgespräch. Die Heizungsförderung selbst läuft über die KfW (Zuschuss 458); die Planungskosten sind dort als förderfähige Nebenkosten anrechenbar.",
    },
    ablauf: [
      ["Erstgespräch", "Heizung, Baujahr, Dämmzustand, Ziel – wir schätzen ein, ob der Check sinnvoll ist."],
      ["Aufnahme vor Ort", "Heizkörper, Rohrnetz, Räume, Hülle. Dauer etwa 1,5 Stunden."],
      ["Berechnung", "Heizlast je Raum, Heizkörperleistung bei 55 °C, Gerätegröße, Fördervarianten."],
      ["Ergebnis & Empfehlung", "Verständlicher Bericht plus Gespräch – Sie wissen, was Sie kaufen sollten und was nicht."],
    ],
    faq: [
      ["Funktioniert eine Wärmepumpe wirklich im ungedämmten Altbau?", "Oft ja – wenn die Heizkörper groß genug sind oder wenige getauscht werden. Der Vorlauftemperatur-Test zeigt es ohne Risiko: Wird Ihr Haus mit 55 °C Vorlauf warm, ist die Wärmepumpe tauglich."],
      ["Warum nicht einfach dem Heizungsbauer vertrauen?", "Viele Heizungsbauer planen gut. Aber sie verkaufen Geräte – wir nicht. Unsere Berechnung macht Angebote vergleichbar und verhindert, dass aus Vorsicht überdimensioniert wird."],
      ["Wie hoch ist die Förderung für die Wärmepumpe?", "Über die KfW sind je nach Boni bis zu 70 % der förderfähigen Kosten (max. 30.000 € für die erste Wohneinheit) möglich. Welche Boni Ihnen zustehen, prüfen wir im Check."],
    ],
    related: ["sanierungsfahrplan", "effizienzhaus", "messung"],
  },
  {
    slug: "energieausweis",
    nav: "Energieausweis",
    navSub: "Bedarf oder Verbrauch – rechtssicher",
    eyebrow: "Energieausweis",
    h1: "Rechtssicher. Schnell. Vom Ingenieur.",
    lead: "Bei Verkauf und Vermietung ist der Energieausweis Pflicht – spätestens bei der Besichtigung. Wir erstellen Bedarfs- und Verbrauchsausweise nach GEG, beraten Sie, welcher Typ für Ihr Gebäude der richtige ist, und liefern innerhalb weniger Tage.",
    facts: [["Pflicht", "bei Verkauf, Vermietung und Verpachtung"], ["10 Jahre", "Gültigkeit des Ausweises"], ["3–5 Tage", "typische Lieferzeit nach Unterlagen"]],
    fuerWen: {
      h2: "Für Verkäufer, Vermieter und Verwalter",
      lead: "Ein korrekter Ausweis schützt vor Bußgeldern bis 10.000 € – und ein guter Wert ist ein Verkaufsargument.",
      items: [
        ["Sie verkaufen Ihre Immobilie", "Der Ausweis muss in der Anzeige genannt und bei der Besichtigung vorgelegt werden."],
        ["Sie vermieten neu", "Mietinteressenten haben Anspruch auf Einsicht – ohne Ausweis drohen Abmahnung und Bußgeld."],
        ["Sie verwalten Wohnanlagen", "Wir erstellen Ausweise für ganze Objekte und beraten zur Pflicht bei Baujahr vor 1978."],
        ["Ihr Ausweis läuft ab", "Nach zehn Jahren ist Schluss – wir erneuern mit aktuellen Daten, gern mit Modernisierungsempfehlung."],
      ],
    },
    umfang: {
      h2: "Was Sie bekommen",
      lead: "Beide Ausweistypen, korrekt nach Gebäudeenergiegesetz – und eine ehrliche Empfehlung, welcher für Sie sinnvoll ist.",
      items: [
        ["Beratung: Bedarf oder Verbrauch?", "Für Gebäude bis 4 Wohneinheiten mit Bauantrag vor 1977 ist der Bedarfsausweis Pflicht – wir prüfen das für Sie."],
        ["Verbrauchsausweis", "Auf Basis der Verbräuche der letzten drei Jahre – schnell und günstig, wenn zulässig."],
        ["Bedarfsausweis", "Rechnerische Bewertung der Gebäudehülle und Anlagentechnik – unabhängig vom Nutzerverhalten, aussagekräftiger beim Verkauf."],
        ["Modernisierungsempfehlungen", "Pflichtbestandteil – bei uns kein Textbaustein, sondern eine konkrete Einschätzung."],
        ["Registriernummer & digitale Zustellung", "Beim DIBt registriert, als PDF geliefert, auf Wunsch gedruckt."],
        ["Upgrade zum Sanierungsfahrplan", "Wer ohnehin sanieren will, bekommt mit dem iSFP den Ausweis gleich mit – gefördert."],
      ],
    },
    kosten: {
      price: "ab 89 €",
      priceNote: "Verbrauchsausweis Wohngebäude",
      rows: [["Verbrauchsausweis", "ab 89 €"], ["Bedarfsausweis EFH/ZFH", "ab 349 €"], ["Bedarfsausweis mit Vor-Ort-Termin", "auf Anfrage"]],
      fine: "Richtwerte zzgl. USt., Festpreis nach Angaben zum Gebäude. Ein Energieausweis allein wird nicht gefördert – als Teil des Sanierungsfahrplans schon.",
    },
    ablauf: [
      ["Anfrage", "Sie nennen uns Gebäudetyp, Baujahr und Zweck – wir sagen, welcher Ausweis zulässig ist."],
      ["Unterlagen", "Verbräuche oder Pläne, Fotos, Angaben zur Heizung – per Checkliste, online oder per Post."],
      ["Erstellung", "Berechnung bzw. Auswertung durch einen Ingenieur, Registrierung beim DIBt."],
      ["Lieferung", "In der Regel innerhalb von drei bis fünf Werktagen als PDF – auf Wunsch gedruckt."],
    ],
    faq: [
      ["Reicht ein Online-Energieausweis für 30 €?", "Formal oft ja – aber die Haftung für falsche Angaben liegt bei Ihnen, und viele Billiganbieter dürfen keinen Bedarfsausweis ausstellen. Bei Verkauf lohnt sich ein belastbarer Ausweis vom Ingenieur."],
      ["Welcher Ausweis ist besser beim Verkauf?", "Der Bedarfsausweis bewertet das Gebäude, nicht die Bewohner. Sparsame Vorbesitzer können einen guten Verbrauchswert erzeugen, der nach dem Einzug einer Familie nicht mehr stimmt – Käufer wissen das."],
      ["Brauche ich für ein Denkmal einen Ausweis?", "Nein, Baudenkmäler sind von der Pflicht ausgenommen. Wir beraten trotzdem gern zu energetischen Verbesserungen im Denkmal."],
    ],
    related: ["sanierungsfahrplan", "effizienzhaus", "waermepumpe"],
  },
  {
    slug: "effizienzhaus",
    nav: "Effizienzhaus & Nachweise",
    navSub: "Fachplanung und Baubegleitung",
    eyebrow: "Effizienzhaus · Fachplanung · Baubegleitung",
    h1: "Fachplanung und Baubegleitung für Sanierung und Neubau.",
    lead: "Ob Komplettsanierung zum Effizienzhaus oder Neubau nach GEG: Wir liefern die energetische Fachplanung, führen die Nachweise und begleiten die Bauausführung – damit Förderung bewilligt wird und das Ergebnis hält, was die Berechnung verspricht.",
    facts: [["EH 40–85", "KfW-Effizienzhaus-Stufen, Bestand und Neubau"], ["50 %", "Zuschuss zur Baubegleitung (BEG)"], ["DIN V 18599", "Bilanzierung nach aktuellem Regelwerk"]],
    fuerWen: {
      h2: "Für Bauherren, Architekten und Verwalter",
      lead: "Wer KfW-Förderung für eine Komplettsanierung oder einen Neubau will, braucht einen Energieeffizienz-Experten – von der Planung bis zur Bestätigung nach Durchführung.",
      items: [
        ["Sie sanieren umfassend zum Effizienzhaus", "Dämmung, Fenster, Heizung in einem Zug – mit Kredit und Tilgungszuschuss der KfW."],
        ["Sie bauen neu", "GEG-Nachweis, Lüftungskonzept, Förderstufe „Klimafreundlicher Neubau“ – aus einer Hand."],
        ["Sie sind Architekt oder Bauträger", "Wir liefern die energetischen Nachweise als Fachplaner im Team – termingerecht und prüffähig."],
        ["Sie verwalten ein Mehrfamilienhaus", "Effizienzhaus-Sanierung im Bestand, inklusive Fördermaximierung für die Eigentümergemeinschaft."],
      ],
    },
    umfang: {
      h2: "Was Sie bekommen",
      lead: "Alle energetischen Leistungen, die ein gefördertes Bauvorhaben braucht – abgestimmt mit Architekt und Handwerk.",
      items: [
        ["Energetische Fachplanung", "Varianten für Hülle und Technik mit Kosten-Nutzen-Vergleich der Effizienzhaus-Stufen."],
        ["Bilanzierung & GEG-Nachweis", "Berechnung nach DIN V 18599, Energiebedarfsausweis, Nachweis gegenüber Behörde und Förderstelle."],
        ["Wärmebrückennachweis", "Detaillierte Berechnung statt Pauschalzuschlag – oft der Unterschied zwischen EH 55 und EH 70."],
        ["Lüftungskonzept nach DIN 1946-6", "Pflicht bei dichter Hülle – wir planen, was nötig ist, nicht mehr."],
        ["BEG-Antragsbegleitung", "Bestätigung zum Antrag (BzA) vor Vorhabenbeginn, Bestätigung nach Durchführung (BnD) am Ende."],
        ["Baubegleitung & Qualitätssicherung", "Baustellentermine, Prüfung der Ausführung, Blower-Door-Test – damit das Effizienzhaus auch eines wird."],
      ],
    },
    kosten: {
      price: "ab 2.900 €",
      priceNote: "Fachplanung + Baubegleitung EFH-Sanierung (Richtwert)",
      rows: [["GEG-Nachweis Neubau EFH", "ab 990 €"], ["Fachplanung & Baubegleitung Effizienzhaus", "ab 2.900 €"], ["BEG-Zuschuss zur Baubegleitung", "50 %, bis 5.000 €"]],
      fine: "Richtwerte zzgl. USt., Angebot nach Vorhaben. Die Kosten für Fachplanung und Baubegleitung werden im Rahmen der BEG zu 50 % bezuschusst (Wohngebäude: bis 5.000 € je Vorhaben, Stand Dezember 2026).",
    },
    ablauf: [
      ["Zielgespräch", "Welche Effizienzhaus-Stufe ist realistisch und wirtschaftlich? Wir rechnen Varianten."],
      ["Planung & Antrag", "Fachplanung, Nachweise, Bestätigung zum Antrag – vor Vorhabenbeginn."],
      ["Bauphase", "Baubegleitung mit Abnahmen der kritischen Gewerke: Dämmung, Luftdichtheit, Technik."],
      ["Nachweis & Auszahlung", "Blower-Door, Bestätigung nach Durchführung, Auszahlung des Tilgungszuschusses."],
    ],
    faq: [
      ["Was ist ein Effizienzhaus 55?", "Ein Gebäude, das nur 55 % des Primärenergiebedarfs eines gesetzlichen Referenzgebäudes benötigt. Je kleiner die Zahl, desto effizienter – und desto höher die Förderung."],
      ["Muss ich die Baubegleitung beauftragen?", "Für die KfW-Effizienzhaus-Förderung ist ein Energieeffizienz-Experte zwingend. Die Begleitung sichert nicht nur die Förderung, sondern auch die Qualität der Ausführung."],
      ["Arbeiten Sie mit meinem Architekten zusammen?", "Ja, das ist der Normalfall. Wir übernehmen die energetische Fachplanung als Teil des Planungsteams und stimmen uns direkt ab."],
    ],
    related: ["sanierungsfahrplan", "messung", "waermepumpe"],
  },
  {
    slug: "energieaudit",
    nav: "Energieaudit für Unternehmen",
    navSub: "DIN EN 16247 · bis 50 % gefördert",
    eyebrow: "Energieaudit & Nichtwohngebäude",
    h1: "Wissen, wo Ihr Betrieb Energie verliert.",
    lead: "Halle, Büro, Druckluft, Beleuchtung, Prozesswärme: Ein Energieaudit nach DIN EN 16247 zeigt, wo Ihre Energiekosten wirklich entstehen – und welche Maßnahmen sich in unter fünf Jahren rechnen. Für KMU mit bis zu 50 % Zuschuss zum Beratungshonorar.",
    facts: [["DIN EN 16247-1", "anerkannter Standard, auch für EDL-G-Pflicht"], ["bis 50 %", "Zuschuss zum Honorar für KMU (BAFA)"], ["< 5 Jahre", "Amortisation der priorisierten Maßnahmen"]],
    fuerWen: {
      h2: "Für Geschäftsführer, die Zahlen statt Vermutungen wollen",
      lead: "Energie ist in vielen Betrieben der drittgrößte Kostenblock – und der am wenigsten verstandene. Wir machen ihn transparent.",
      items: [
        ["Produzierende Betriebe", "Druckluft, Maschinen, Hallenheizung, Prozesswärme – hier stecken meist die größten Einsparungen."],
        ["Handwerk und Gewerbe", "Werkstatt, Lager, Bürotrakt: Wir zeigen, welche Investition zuerst sinnvoll ist."],
        ["Unternehmen mit Auditpflicht", "Nicht-KMU müssen alle vier Jahre ein Audit nach EDL-G nachweisen – wir erfüllen die Anforderungen."],
        ["Betriebe mit Sanierungsplänen", "Für Gebäudesanierungen im Gewerbe erstellen wir das Sanierungskonzept nach DIN V 18599 – förderfähig."],
      ],
    },
    umfang: {
      h2: "Was Sie bekommen",
      lead: "Ein Audit, das in der Geschäftsführung gelesen wird – mit Prioritäten, Amortisation und Förderung je Maßnahme.",
      items: [
        ["Verbrauchsanalyse", "Auswertung von Rechnungen, Lastgängen und Zählerdaten – wo fließt die Energie hin?"],
        ["Vor-Ort-Begehung", "Technik, Gebäude, Prozesse, Nutzungszeiten. Auf Wunsch mit Messungen (Druckluft, Leistung, Temperatur)."],
        ["Maßnahmenkatalog mit Wirtschaftlichkeit", "Investition, Einsparung, Amortisation, CO₂ – priorisiert nach Rendite."],
        ["Auditbericht nach DIN EN 16247", "Normkonform, prüffähig, geeignet als Nachweis gegenüber Behörden und Banken."],
        ["Förderantrag", "Als gelistete Experten stellen wir den BAFA-Antrag für das Audit – und zeigen Förderungen für die Umsetzung."],
        ["Optional: PV & Eigenverbrauch", "Dachflächen, Lastprofil, Speicher: Lohnt sich eine Photovoltaikanlage für Ihren Betrieb?"],
      ],
    },
    kosten: {
      price: "ab 1.900 €",
      priceNote: "Energieaudit für kleine Betriebe (Richtwert)",
      rows: [["Audit, Energiekosten bis 10.000 €/a", "Zuschuss bis 600 €"], ["Audit, Energiekosten über 10.000 €/a", "Zuschuss bis 3.000 €"], ["Sanierungskonzept Nichtwohngebäude", "Zuschuss bis 4.000 €"]],
      fine: "Honorar nach Betriebsgröße und Standorten, zzgl. USt. Zuschüsse nach BAFA-Programm „Energieberatung für Nichtwohngebäude, Anlagen und Systeme“ (EBN): 50 % des Honorars, gedeckelt nach Energiekosten. Die aktuelle Richtlinie läuft bis 31.12.2026 – Anschlussregelung prüfen wir für Sie.",
    },
    ablauf: [
      ["Kick-off", "Ziele, Standorte, Datenlage. Wir stellen den Förderantrag vor Beginn."],
      ["Daten & Begehung", "Rechnungen und Lastgänge auswerten, Betrieb begehen, Messungen wo sinnvoll."],
      ["Analyse", "Energieflüsse, Maßnahmen, Wirtschaftlichkeit – priorisiert nach Amortisation."],
      ["Präsentation", "Ergebnisse vor der Geschäftsführung, Bericht als Entscheidungsgrundlage, Umsetzungsplan."],
    ],
    faq: [
      ["Ist mein Betrieb zum Energieaudit verpflichtet?", "Pflichtig sind Unternehmen, die keine KMU sind (ab 250 Mitarbeitern oder über 50 Mio. € Umsatz und 43 Mio. € Bilanzsumme). Für alle anderen ist das Audit freiwillig – und gefördert."],
      ["Wie viel sparen Betriebe typischerweise?", "In Audits finden wir in der Regel 10 bis 25 % Einsparpotenzial, davon ein großer Teil mit Amortisation unter drei Jahren – oft Druckluft-Leckagen, Beleuchtung, Regelung und Heizungsbetrieb."],
      ["Stört das Audit den Betrieb?", "Kaum. Die Begehung dauert je nach Größe einen halben bis einen Tag und läuft im normalen Betrieb – wir sehen Anlagen am liebsten unter Last."],
    ],
    related: ["messung", "effizienzhaus", "sanierungsfahrplan"],
  },
  {
    slug: "messung",
    nav: "Blower-Door & Thermografie",
    navSub: "Luftdichtheit und Wärmebrücken sichtbar machen",
    eyebrow: "Blower-Door-Test & Thermografie",
    h1: "Was man nicht sieht, messen wir.",
    lead: "Undichte Anschlüsse und Wärmebrücken kosten Energie und verursachen Feuchteschäden – und sind mit bloßem Auge unsichtbar. Mit Luftdichtheitsmessung und Wärmebildkamera machen wir sie sichtbar: als Nachweis beim Neubau, zur Qualitätssicherung nach der Sanierung oder zur Ursachensuche.",
    facts: [["DIN EN ISO 9972", "normgerechte Luftdichtheitsmessung"], ["n₅₀-Wert", "als prüffähiger Nachweis für Förderung und Bauabnahme"], ["< 5 °C", "ideale Außentemperatur für aussagekräftige Thermografie"]],
    fuerWen: {
      h2: "Für Bauherren, Sanierer und Verwalter",
      lead: "Messen statt vermuten – bevor die Fassade verputzt ist oder der Schimmel kommt.",
      items: [
        ["Neubau mit Lüftungsanlage oder Förderung", "Der Blower-Door-Test ist als Nachweis für Effizienzhaus und bei Lüftungsanlagen vorgeschrieben."],
        ["Sanierung in der Rohbauphase", "Messung, solange Leckagen noch zugänglich sind – Nachbesserung kostet jetzt Minuten, später Tausende."],
        ["Zugluft, kalte Wände, Schimmel", "Thermografie findet die Ursache: Wärmebrücke, Leckage oder fehlende Dämmung."],
        ["Verwalter und Eigentümergemeinschaften", "Objektive Grundlage für Gewährleistungsansprüche und Sanierungsentscheidungen."],
      ],
    },
    umfang: {
      h2: "Was Sie bekommen",
      lead: "Eigene Messtechnik, erfahrene Ingenieure, prüffähige Berichte.",
      items: [
        ["Luftdichtheitsmessung nach DIN EN ISO 9972", "Unter- und Überdruckmessung, n₅₀-Wert, Messprotokoll als Nachweis für KfW, Lüftungsplanung und Abnahme."],
        ["Leckageortung", "Mit Rauch, Anemometer und Wärmebildkamera finden wir jede relevante Undichtigkeit – markiert und fotografiert."],
        ["Gebäudethermografie außen und innen", "Wärmebilder der Hülle mit Interpretation: Was ist Wärmebrücke, was Leckage, was harmlos?"],
        ["Thermografie-Bericht", "Wärmebilder mit Erläuterung und Handlungsempfehlung – verständlich für Laien, belastbar für Fachfirmen."],
        ["Nachmessung nach Sanierung", "Beleg, dass Dämmung und Abdichtung ihre Wirkung bringen – und Grundlage für Reklamationen."],
        ["Kombination mit Beratung", "Messungen fließen direkt in Sanierungsfahrplan oder Effizienzhaus-Nachweis ein."],
      ],
    },
    kosten: {
      price: "ab 390 €",
      priceNote: "Blower-Door-Test Einfamilienhaus inkl. Protokoll",
      rows: [["Blower-Door-Test EFH", "ab 390 €"], ["Thermografie EFH mit Bericht", "ab 290 €"], ["Kombipaket Messung + Leckageortung", "ab 590 €"]],
      fine: "Richtwerte zzgl. USt. und Anfahrt. Thermografie nur in der Heizperiode bei ausreichendem Temperaturunterschied sinnvoll – wir terminieren wetterabhängig. Im Rahmen der Effizienzhaus-Baubegleitung werden Messungen als Nebenkosten mitgefördert.",
    },
    ablauf: [
      ["Terminabsprache", "Bauphase bzw. Wetterlage prüfen, Vorbereitung des Gebäudes abstimmen."],
      ["Messung vor Ort", "Blower-Door-Aufbau, Druckmessung, Leckagesuche bzw. Thermografie-Rundgang – 2 bis 3 Stunden."],
      ["Auswertung", "Protokoll, Wärmebilder, Einordnung der Befunde nach Relevanz."],
      ["Bericht & Empfehlung", "Sie erhalten den Bericht als PDF – mit konkreten Hinweisen für Handwerker oder Gutachter."],
    ],
    faq: [
      ["Wann im Bauablauf sollte der Blower-Door-Test stattfinden?", "Idealerweise zweimal: einmal nach Fertigstellung der luftdichten Ebene (Rohbau mit Fenstern und Dampfbremse), solange nachgebessert werden kann, und einmal als Abnahmemessung am Ende."],
      ["Kann ich die Thermografie im Sommer machen?", "Für die Gebäudehülle nicht sinnvoll – es braucht mindestens 10 bis 15 Kelvin Temperaturunterschied zwischen innen und außen. Die Saison läuft etwa von November bis März."],
      ["Was kostet mich eine übersehene Leckage?", "Eine einzige undichte Dampfbremse kann über Jahre Feuchtigkeit in die Dämmung bringen – Sanierungskosten dann oft fünfstellig. Die Messung kostet einen Bruchteil davon."],
    ],
    related: ["effizienzhaus", "sanierungsfahrplan", "energieaudit"],
  },
];

/* ------------------------------------------------------------------ */
/* Gemeinsame Bausteine                                                 */
/* ------------------------------------------------------------------ */
const logo = `<svg width="38" height="38" viewBox="0 0 38 38" aria-hidden="true"><rect width="38" height="38" rx="9" fill="#123b33"/><path d="M11 24.5 19 11l8 13.5" fill="none" stroke="#eef4f0" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M14.5 24.5h9" stroke="#e9a23b" stroke-width="2.6" stroke-linecap="round"/><circle cx="19" cy="27.5" r="1.6" fill="#e9a23b"/></svg>`;
const check = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7"/></svg>`;
const arrow = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
const chevron = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;

export function header(root, current = "") {
  const subLinks = services.map(s => `<a href="${root}leistungen/${s.slug}.html"${current === s.slug ? ' aria-current="page"' : ""}>${s.nav}<span>${s.navSub}</span></a>`).join("\n          ");
  return `<a class="skip-link" href="#main">Zum Inhalt springen</a>
<header class="site-header">
  <div class="container">
    <a class="brand" href="${root}index.html" aria-label="Ingenieurbüro Meyer &amp; Co. – Startseite">
      ${logo}
      <span><b>Ingenieurbüro Meyer &amp; Co.</b><small>Energieberatung für Gebäude und Betriebe</small></span>
    </a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="primary-navigation" aria-label="Menü öffnen"><span></span><span></span><span></span></button>
    <ul class="site-nav" id="primary-navigation" aria-label="Hauptnavigation">
      <li class="has-sub${current ? " is-current" : ""}">
        <button type="button" aria-expanded="false" aria-controls="sub-leistungen">Leistungen ${chevron}</button>
        <div class="sub" id="sub-leistungen">
          ${subLinks}
        </div>
      </li>
      <li><a href="${root}projekte.html"${current === "projekte" ? ' aria-current="page"' : ""}>Projekte</a></li>
      <li><a href="${root}index.html#foerderung">Förderung</a></li>
      <li><a href="${root}index.html#ablauf">Ablauf</a></li>
      <li><a href="${root}index.html#team">Team</a></li>
      <li><a class="nav-cta" href="${root}index.html#kontakt">Erstgespräch vereinbaren</a></li>
    </ul>
  </div>
</header>`;
}

export function footer(root) {
  const links = services.map(s => `<li><a href="${root}leistungen/${s.slug}.html">${s.nav}</a></li>`).join("\n        ");
  return `<footer class="site-footer">
  <div class="container">
    <div>
      <h4>Ingenieurbüro Meyer &amp; Co.</h4>
      <p>Unabhängige Energieberatung für Wohngebäude und Unternehmen – Sanierungsfahrplan, Energieausweis, Wärmepumpen-Check, Effizienzhaus, Energieaudit und Messtechnik aus einer Hand.</p>
    </div>
    <div>
      <h4>Leistungen</h4>
      <ul>
        ${links}
      </ul>
    </div>
    <div>
      <h4>Büro</h4>
      <ul>
        <li><a href="${root}projekte.html">Projekte</a></li>
        <li><a href="${root}index.html#foerderung">Förderung</a></li>
        <li><a href="${root}index.html#ablauf">Ablauf</a></li>
        <li><a href="${root}index.html#team">Team</a></li>
        <li><a href="${root}index.html#faq">Häufige Fragen</a></li>
      </ul>
    </div>
    <div>
      <h4>Kontakt</h4>
      <ul>
        <li><a href="${root}index.html#kontakt">Erstgespräch vereinbaren</a></li>
        <li><a href="mailto:kontakt@example.de">kontakt@example.de</a></li>
        <li>[Straße, PLZ Ort]</li>
      </ul>
    </div>
    <div class="legal">
      <span>© 2026 Ingenieurbüro Meyer &amp; Co. · Zuschüsse gemäß den jeweils gültigen Förderrichtlinien von BAFA und KfW</span>
      <span><a href="${root}impressum.html">Impressum</a> · <a href="${root}datenschutz.html">Datenschutz</a></span>
    </div>
  </div>
</footer>
<script src="${root}assets/script.js" defer></script>`;
}

const head = (title, desc, root) => `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${desc}">
  <meta name="theme-color" content="#0a211c">
  <link rel="stylesheet" href="${root}assets/styles.css">
  <link rel="icon" href="${root}assets/favicon.svg" type="image/svg+xml">
</head>
<body>`;

/* ------------------------------------------------------------------ */
/* Leistungsseite                                                       */
/* ------------------------------------------------------------------ */
function servicePage(s) {
  const root = "../";
  const li = (items) => items.map(([a, b]) => `<li>${check}<div><strong>${a}</strong><span>${b}</span></div></li>`).join("\n        ");
  const related = s.related.map(slug => { const r = services.find(x => x.slug === slug); return `<a href="${r.slug}.html"><b>${r.nav}</b><span>${r.navSub}</span></a>`; }).join("\n        ");
  return `${head(`${s.nav} – Ingenieurbüro Meyer &amp; Co. Energieberatung`, s.lead.slice(0, 155), root)}
${header(root, s.slug)}
<main id="main">
  <section class="page-hero">
    <div class="container">
      <nav class="crumbs" aria-label="Pfad"><a href="../index.html">Start</a> <span>/</span> <span>Leistungen</span> <span>/</span> <span>${s.nav}</span></nav>
      <h1>${s.h1}</h1>
      <p class="lead">${s.lead}</p>
      <div class="cta-row">
        <a class="btn btn-solar" href="../index.html#kontakt">Kostenloses Erstgespräch</a>
        <a class="btn btn-line" href="#kosten">Kosten &amp; Förderung</a>
      </div>
      <div class="facts">
        ${s.facts.map(([b, t]) => `<div><b>${b}</b><span>${t}</span></div>`).join("\n        ")}
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container split">
      <div class="sticky">
        <h2>${s.fuerWen.h2}</h2>
        <p class="lead">${s.fuerWen.lead}</p>
      </div>
      <ul class="checklist">
        ${li(s.fuerWen.items)}
      </ul>
    </div>
  </section>

  <section class="section" id="kosten">
    <div class="container split">
      <div>
        <h2>${s.umfang.h2}</h2>
        <p class="lead" style="margin-bottom:2rem">${s.umfang.lead}</p>
        <ul class="checklist">
          ${li(s.umfang.items)}
        </ul>
      </div>
      <aside class="sticky aside-box" aria-label="Kosten und Förderung">
        <span class="label">Kosten &amp; Förderung</span>
        <div class="price">${s.kosten.price}<small>${s.kosten.priceNote}</small></div>
        <dl>
          ${s.kosten.rows.map(([dt, dd]) => `<dt>${dt}</dt><dd>${dd}</dd>`).join("\n          ")}
        </dl>
        <p class="fine">${s.kosten.fine}</p>
        <a class="btn btn-forest" href="../index.html#kontakt">Festpreis anfragen</a>
      </aside>
    </div>
  </section>

  <section class="section section-dark">
    <div class="container">
      <div class="section-head">
        <h2>So läuft es ab</h2>
      </div>
      <ol class="steps">
        ${s.ablauf.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join("\n        ")}
      </ol>
    </div>
  </section>


  ${s.slug === "energieausweis" ? `<section class="section section-tint" id="finder">
    <div class="container split">
      <div class="sticky">
        <h2>Welchen Energieausweis brauchen Sie?</h2>
        <p class="lead">Drei Angaben genügen – das Ergebnis zeigt, welcher Ausweis zulässig ist und welchen wir empfehlen.</p>
      </div>
      <form class="finder" id="finder-form" aria-label="Energieausweis-Finder">
        <div class="field">
          <label for="f-typ">Gebäudeart</label>
          <select id="f-typ">
            <option value="wohn">Wohngebäude</option>
            <option value="nichtwohn">Nichtwohngebäude (Büro, Halle, Laden)</option>
          </select>
        </div>
        <div class="field">
          <label for="f-we">Wohneinheiten</label>
          <select id="f-we">
            <option value="klein">1 bis 4</option>
            <option value="gross">5 oder mehr</option>
          </select>
        </div>
        <div class="field">
          <label for="f-bj">Bauantrag gestellt</label>
          <select id="f-bj">
            <option value="alt">vor November 1977</option>
            <option value="neu">ab November 1977</option>
            <option value="neubau">Neubau / Fertigstellung steht bevor</option>
          </select>
        </div>
        <div class="field">
          <label for="f-zweck">Anlass</label>
          <select id="f-zweck">
            <option value="verkauf">Verkauf</option>
            <option value="vermietung">Vermietung</option>
            <option value="sanierung">Sanierung planen</option>
          </select>
        </div>
        <div class="finder-result" aria-live="polite">
          <strong id="finder-title">Bedarfsausweis – vorgeschrieben</strong>
          <p id="finder-text">Für Wohngebäude mit bis zu vier Wohneinheiten und Bauantrag vor November 1977 ist der Bedarfsausweis Pflicht.</p>
          <a class="btn btn-forest" href="../index.html#kontakt">Ausweis anfragen</a>
        </div>
      </form>
    </div>
  </section>` : ""}
  <section class="section">
    <div class="container split">
      <div class="sticky">
        <h2>Gut zu wissen</h2>
      </div>
      <div class="faq">
        ${s.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("\n        ")}
      </div>
    </div>
  </section>

  <section class="section section-tint">
    <div class="container">
      <div class="section-head">
        <h2>Weitere Leistungen</h2>
      </div>
      <div class="related">
        ${related}
      </div>
    </div>
  </section>
</main>
${footer(root)}
</body>
</html>
`;
}


/* ------------------------------------------------------------------ */
/* Projekte (Beispielfälle – werden durch echte Referenzen ersetzt)     */
/* ------------------------------------------------------------------ */
export const projects = [
  {
    tag: "Einfamilienhaus · Köln", title: "Von Klasse F nach B – mit Wärmepumpe und Dachdämmung",
    before: "Baujahr 1978, 140 m², Gasheizung von 1998, ungedämmtes Dach. Heizkosten rund 3.900 € im Jahr, Energieklasse F.",
    done: "Sanierungsfahrplan, Dachdämmung und neue Fenster im ersten Jahr, Wärmepumpe mit raumweiser Heizlastberechnung im zweiten Jahr, Photovoltaik im dritten.",
    stats: [["−69 %", "Energiebedarf"], ["≈ 2.600 €", "weniger Heizkosten pro Jahr"], ["≈ 45 %", "der Kosten gefördert"]],
    services: ["sanierungsfahrplan", "waermepumpe"],
  },
  {
    tag: "Mehrfamilienhaus · Bonn", title: "Zwölf Parteien, ein Beschluss – Heizungstausch in der WEG",
    before: "Baujahr 1965, 12 Wohneinheiten, Ölheizung am Ende der Lebensdauer. Die Eigentümergemeinschaft war seit zwei Jahren uneins.",
    done: "iSFP für das Gesamtgebäude, drei Varianten mit Kosten und Umlage je Partei, Präsentation auf der Eigentümerversammlung – Beschluss mit 11 von 12 Stimmen.",
    stats: [["850 €", "Zuschuss zur Beratung"], ["3 Varianten", "verglichen"], ["1 Versammlung", "bis zum Beschluss"]],
    services: ["sanierungsfahrplan", "energieausweis"],
  },
  {
    tag: "Metallbau · Rhein-Erft-Kreis", title: "Druckluft, Beleuchtung, Hallenheizung – 23 % weniger Energiekosten",
    before: "Produktionshalle mit 2.400 m², 28 Mitarbeiter, Energiekosten rund 140.000 € im Jahr. Niemand wusste, wo sie entstehen.",
    done: "Energieaudit nach DIN EN 16247 mit Lastganganalyse und Druckluft-Leckagemessung. Zwölf Maßnahmen, sieben davon mit Amortisation unter drei Jahren.",
    stats: [["−23 %", "Energiekosten im ersten Jahr"], ["3.000 €", "Zuschuss zum Audit"], ["< 3 Jahre", "Amortisation der Top-7"]],
    services: ["energieaudit", "messung"],
  },
];

function projectsPage() {
  const root = "";
  const cards = projects.map(p => `
      <article class="project">
        <p class="project-tag">${p.tag}</p>
        <h2>${p.title}</h2>
        <div class="project-body">
          <div><h3>Ausgangslage</h3><p>${p.before}</p></div>
          <div><h3>Was wir gemacht haben</h3><p>${p.done}</p></div>
        </div>
        <div class="project-stats">
          ${p.stats.map(([b, t]) => `<div><b>${b}</b><span>${t}</span></div>`).join("")}
        </div>
        <p class="project-links">${p.services.map(sl => { const r = services.find(x => x.slug === sl); return `<a href="leistungen/${r.slug}.html">${r.nav}</a>`; }).join(" · ")}</p>
      </article>`).join("\n");
  return `${head("Projekte – Ingenieurbüro Meyer &amp; Co. Energieberatung", "Dokumentierte Energieberatungsprojekte mit Ausgangslage, Maßnahmen und gemessenem Ergebnis – vom Einfamilienhaus bis zum Produktionsbetrieb.", root)}
${header(root, "projekte")}
<main id="main">
  <section class="page-hero">
    <div class="container">
      <nav class="crumbs" aria-label="Pfad"><a href="index.html">Start</a> <span>/</span> <span>Projekte</span></nav>
      <h1>Was unsere Beratung bewirkt – in Zahlen.</h1>
      <p class="lead">Jedes Projekt wird mit Ausgangslage, Maßnahmen und gemessenem Ergebnis dokumentiert. Drei typische Fälle aus Wohngebäuden und Gewerbe.</p>
    </div>
  </section>
  <section class="section">
    <div class="container projects">
${cards}
    </div>
  </section>
  <!-- TODO: Beispielprojekte durch echte, vom Kunden freigegebene Referenzen ersetzen; Hinweis unten dann entfernen -->
  <section class="section section-tint">
    <div class="container">
      <p class="muted small">Die dargestellten Projekte sind typische Beispielfälle mit realistischen Werten. Echte Referenzen erscheinen hier, sobald sie abgeschlossen und von den Kunden freigegeben sind.</p>
    </div>
  </section>
  <section class="section section-dark">
    <div class="container contact">
      <div>
        <h2>Ihr Gebäude könnte das nächste Projekt sein.</h2>
        <p class="lead">Erzählen Sie uns im kostenlosen Erstgespräch von Ihrem Vorhaben – wir sagen Ihnen, welche Beratung passt und was sie bringt.</p>
        <div class="cta-row mt-2"><a class="btn btn-solar" href="index.html#kontakt">Erstgespräch vereinbaren</a></div>
      </div>
    </div>
  </section>
</main>
${footer(root)}
</body>
</html>
`;
}

/* ------------------------------------------------------------------ */
/* Rechtsseiten                                                         */
/* ------------------------------------------------------------------ */
function legalPage(title, body) {
  const root = "";
  return `${head(`${title} – Ingenieurbüro Meyer &amp; Co. Energieberatung`, title, root).replace("</head>", '  <meta name="robots" content="noindex">\n</head>')}
${header(root)}
<main id="main">
  <div class="page-head"><div class="container"><h1>${title}</h1></div></div>
  <section class="section"><div class="container prose">
${body}
  </div></section>
</main>
${footer(root)}
</body>
</html>
`;
}

const impressum = `    <div class="todo-note"><strong>⚠️ Platzhalter – vor Veröffentlichung ausfüllen!</strong> Ohne vollständiges Impressum darf die Seite nicht öffentlich betrieben werden (§ 5 DDG). Angaben in eckigen Klammern ersetzen.</div>
    <h2>Angaben gemäß § 5 DDG</h2>
    <p>[Vorname Nachname]<br>Ingenieurbüro Meyer &amp; Co. – Energieberatung<br>[Straße Hausnummer]<br>[PLZ Ort]</p>
    <h2>Kontakt</h2>
    <p>Telefon: [Telefonnummer]<br>E-Mail: [E-Mail-Adresse]</p>
    <h2>Berufsbezeichnung und Kammer</h2>
    <p>Berufsbezeichnung: Ingenieur (verliehen in der Bundesrepublik Deutschland)<br>Zuständige Kammer: [Ingenieurkammer-Bau NRW, Mitgliedsnummer]<br>Berufsrechtliche Regelungen: [Baukammerngesetz NRW]</p>
    <h2>Energieeffizienz-Expertenliste</h2>
    <p>Gelistet bei der Deutschen Energie-Agentur (dena) in der Kategorie [Wohngebäude / Nichtwohngebäude] unter der Nummer [ID].</p>
    <h2>Umsatzsteuer</h2>
    <p>[Umsatzsteuer-Identifikationsnummer gemäß § 27a UStG]</p>
    <h2>Berufshaftpflichtversicherung</h2>
    <p>[Versicherer, Anschrift, räumlicher Geltungsbereich]</p>
    <h2>Verantwortlich für den Inhalt</h2>
    <p>[Vorname Nachname, Anschrift wie oben]</p>`;

const datenschutz = `    <div class="todo-note"><strong>⚠️ Platzhalter – vor Veröffentlichung vervollständigen!</strong> Dieser Entwurf deckt eine statische Website ohne Formulare, Cookies und Tracking ab. Sobald ein Terminbuchungs-Dienst eingebunden wird, muss ein Abschnitt dazu ergänzt werden.</div>
    <h2>1. Verantwortlicher</h2>
    <p>[Vorname Nachname]<br>Ingenieurbüro Meyer &amp; Co. – Energieberatung<br>[Straße Hausnummer], [PLZ Ort]<br>E-Mail: [E-Mail-Adresse]</p>
    <h2>2. Hosting</h2>
    <p>Diese Website wird bei [Hosting-Anbieter] gehostet. Beim Aufruf verarbeitet der Hoster technisch notwendige Daten (Server-Logfiles: IP-Adresse, Zeitpunkt, aufgerufene Seite, Browsertyp) auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO.</p>
    <h2>3. Keine Cookies, kein Tracking</h2>
    <p>Diese Website setzt keine Cookies, verwendet keine Analyse-Tools und lädt keine Inhalte von Drittanbietern nach. Der Förderrechner läuft vollständig in Ihrem Browser; Eingaben werden nicht übertragen oder gespeichert.</p>
    <h2>4. Kontaktaufnahme</h2>
    <p>Wenn Sie uns per E-Mail oder Telefon kontaktieren, verarbeiten wir Ihre Angaben zur Bearbeitung der Anfrage (Art. 6 Abs. 1 lit. b DSGVO). Die Daten werden gelöscht, sobald sie nicht mehr erforderlich sind und keine gesetzlichen Aufbewahrungspflichten bestehen.</p>
    <h2>5. Förderanträge</h2>
    <p>Für die Beantragung von Zuschüssen (z. B. BAFA, KfW) übermitteln wir die erforderlichen Daten in Ihrem Auftrag an die jeweilige Förderstelle (Art. 6 Abs. 1 lit. b DSGVO). Details regelt der Beratungsvertrag.</p>
    <h2>6. Ihre Rechte</h2>
    <p>Sie haben das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung der Verarbeitung (Art. 18), Datenübertragbarkeit (Art. 20) sowie Widerspruch (Art. 21) und können sich bei einer Datenschutz-Aufsichtsbehörde beschweren.</p>
    <p class="muted small">Stand: [Datum einsetzen]</p>`;

/* ------------------------------------------------------------------ */
await mkdir(join(ROOT, "leistungen"), { recursive: true });
for (const s of services) {
  await writeFile(join(ROOT, "leistungen", `${s.slug}.html`), servicePage(s), "utf8");
}
await writeFile(join(ROOT, "projekte.html"), projectsPage(), "utf8");
await writeFile(join(ROOT, "impressum.html"), legalPage("Impressum", impressum), "utf8");
await writeFile(join(ROOT, "datenschutz.html"), legalPage("Datenschutzerklärung", datenschutz), "utf8");
// Header/Footer-Snippets für die handgepflegte index.html ausgeben
await writeFile(join(ROOT, "_dev", "_header.snippet.html"), header(""), "utf8");
await writeFile(join(ROOT, "_dev", "_footer.snippet.html"), footer(""), "utf8");
console.log(`✔ ${services.length} Leistungsseiten, Projekte, Impressum, Datenschutz und Header/Footer-Snippets erzeugt`);
