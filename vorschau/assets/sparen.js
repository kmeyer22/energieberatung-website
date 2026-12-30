/* Rechner für Sanierung, Photovoltaik und Elektroauto. Gerechnet wird nur im Browser, nichts wird gespeichert oder übertragen.
   Zuerst das reine Rechnen: _dev/rechner.mjs nutzt es für die Beispiele und Voreinstellungen der Seiten mit. */
var Rechner = (function () {
  "use strict";
  var K = {};

  /* ---------- Gemeinsames ---------- */
  /* Summe der Ersparnis nach n Jahren bei gleichmäßig steigendem Preis */
  K.summe = function (erstes, p, n) { return p ? erstes * (Math.pow(1 + p, n) - 1) / p : erstes * n; };
  K.dauer = function (erstes, p, kosten) {
    if (kosten <= 0) return 0; if (erstes <= 0) return Infinity;
    return p ? Math.log(1 + kosten * p / erstes) / Math.log(1 + p) : kosten / erstes;
  };
  /* Zuschuss wie im Förderrechner: 15 % bis 30.000 €, mit Fahrplan bis 60.000 € und 20 % auf den Teil darüber; § 35c EStG 20 % bis 40.000 € */
  K.foerderung = function (art, kosten) {
    if (art === "15") return 0.15 * Math.min(kosten, 30000);
    if (art === "plan") return 0.15 * Math.min(kosten, 60000) + 0.05 * Math.max(0, Math.min(kosten, 60000) - 30000);
    if (art === "20") return Math.min(0.2 * kosten, 40000);
    return 0;
  };
  /* Wert zwischen Stützstellen [Größe, Preis je Einheit]: Der Gesamtpreis steigt dazwischen gerade an und fällt nie */
  var gesamtpreis = function (stellen, groesse) {
    var a = stellen[0], i, b, x, y; if (groesse <= a[0]) return groesse * a[1];
    x = a[0]; y = a[0] * a[1];
    for (i = 1; i < stellen.length; i++) {
      b = [stellen[i][0], Math.max(y, stellen[i][0] * stellen[i][1])];
      if (groesse <= b[0]) return y + (b[1] - y) * (groesse - x) / (b[0] - x);
      x = b[0]; y = b[1];
    }
    return y + (groesse - x) * stellen[stellen.length - 1][1];
  };

  /* ---------- Dämmung und Wärmepumpe ---------- */
  K.daemmung = function (e) {
    var neu = e.r ? 1 / (1 / e.u + e.r) : Math.min(e.u, e.neu), brutto = e.flaeche * e.je, kwh = (e.u - neu) * e.h * e.f * e.flaeche, erstes = kwh * e.preis;
    var kosten = brutto - K.foerderung(e.zuschuss, brutto);
    return { kwh: kwh, erstes: erstes, kosten: kosten, n: K.dauer(erstes, e.steigt, kosten), jahre: 40 };
  };
  K.pumpe = function (e) {
    var kwh = e.verbrauch * e.nutzung / e.jaz, erstes = e.verbrauch * e.preis - kwh * e.strom - e.grund;
    var kosten = e.kosten - Math.min(e.foerderung, e.kosten) - e.ohnehin;
    return { kwh: kwh, erstes: erstes, kosten: kosten, n: K.dauer(erstes, e.steigt, kosten), jahre: 20 };
  };

  /* ---------- Photovoltaik ---------- */
  K.VERGUETUNG = 0.07; K.VERGUETUNGSJAHRE = 20; K.LAUFEND = 0.015; K.SPEICHERJAHRE = 15;
  /* Durchschnitt der Angebote, die die Verbraucherzentrale NRW ausgewertet hat, angesetzt in der Mitte jeder Größenklasse */
  K.pvPreis = function (kwp) { return gesamtpreis([[5, 2090], [7, 1820], [8.5, 1520], [9.5, 1410], [11, 1290], [13, 1240], [15, 1220], [18, 1010]], kwp); };
  K.speicherPreis = function (kwh) { return gesamtpreis([[5, 510], [7, 480], [9, 410], [11, 390], [14, 360]], kwh); };
  /* Näherung an den Unabhängigkeitsrechner der HTW Berlin. p: erzeugter Strom als kWp mit 1.024 kWh je MWh Verbrauch, b: kWh Speicher je MWh Verbrauch.
     bedarf: Anteil des Verbrauchs, der vom Dach kommt; genutzt: dafür nötiger Solarstrom mit Speicherverlusten, beides bezogen auf den Verbrauch */
  K.deckung = function (p, b) {
    var g = 1.024 * p, d = Math.min(g, 0.436 * (1 - Math.exp(-1.19 * Math.pow(p, 0.543))));
    var rest = g - d, hoechstens = (1 - d) * (1 - Math.exp(-0.93 * Math.pow(rest, 0.58)));
    var s = b > 0 && hoechstens > 0 ? Math.min(0.84 * rest, hoechstens * (1 - Math.exp(-0.42 * Math.pow(b, 1.13) / hoechstens))) : 0;
    return { bedarf: d + s, genutzt: d + s / 0.84 };
  };
  /* Jahr, ab dem die Ersparnis dauerhaft über den Kosten liegt. vor und nach: Kosten bis Jahr j ohne und mit einem Kauf in diesem Jahr */
  K.ausgleich = function (spar, vor, nach, jahre) {
    var j, a, b; if (spar(jahre) < nach(jahre)) return Infinity;
    for (j = jahre; j > 0; j--) { a = spar(j - 1) - nach(j - 1); b = spar(j) - vor(j); if (a < 0) return j - 1 - a / (b - a); }
    return 0;
  };
  K.pv = function (e) {
    var erzeugt = e.kwp * e.ertrag, mwh = e.verbrauch / 1000, d = K.deckung(erzeugt / 1024 / mwh, e.speicher / mwh);
    var gespart = d.bedarf * e.verbrauch, genutzt = Math.min(erzeugt, d.genutzt * e.verbrauch), auto = Math.min(e.auto, erzeugt - genutzt), ein = erzeugt - genutzt - auto;
    var gesamt = e.kosten + e.speicherkosten, erstes = (gespart + auto) * e.preis, verguetung = ein * K.VERGUETUNG, laufend = K.LAUFEND * gesamt, jahre = 30;
    var spar = function (j) { return K.summe(erstes, e.steigt, j) + verguetung * Math.min(j, K.VERGUETUNGSJAHRE); };
    var vor = function (j) { return gesamt + laufend * j + (j > K.SPEICHERJAHRE ? e.speicherkosten : 0); };
    var nach = function (j) { return gesamt + laufend * j + (j >= K.SPEICHERJAHRE ? e.speicherkosten : 0); };
    var s = K.SPEICHERJAHRE, linie = [[0, gesamt], [s, vor(s)], [s, nach(s)], [jahre, nach(jahre)]];
    return { erzeugt: erzeugt, bedarf: d.bedarf, eigen: (genutzt + auto) / erzeugt, selbst: genutzt + auto, ein: ein, erstes: erstes, verguetung: verguetung, laufend: laufend, gesamt: gesamt,
      n: K.ausgleich(spar, vor, nach, jahre), nach20: spar(20) - nach(20), jahre: jahre, spar: spar, linie: linie };
  };

  /* ---------- Elektroauto ---------- */
  /* Bundesprämie für neue, rein elektrische Autos: Zeile = zu versteuerndes Haushaltseinkommen, Spalte = Kinder unter 18 (0, 1, ab 2) */
  K.PRAEMIE = { "45": [5000, 5500, 6000], "60": [4000, 4500, 5000], "80": [3000, 3500, 4000], "85": [0, 3500, 4000], "90": [0, 0, 4000], "mehr": [0, 0, 0], "keine": [0, 0, 0] };
  K.auto = function (e) {
    var praemie = K.PRAEMIE[e.einkommen][e.kinder], mehr = e.preis - Math.min(praemie, e.preis) + e.wallbox - e.benziner, jahre = 15;
    var strom = e.zuhause * (e.solar * K.VERGUETUNG + (1 - e.solar) * e.strom) + (1 - e.zuhause) * e.saeule;
    var je100E = e.verbrauch * strom, je100B = e.benzin * e.liter, jeKm = (je100B - je100E) / 100, erstes = e.km * jeKm + e.fix;
    var ab = mehr / e.jahre - e.fix;
    return { praemie: praemie, mehr: mehr, je100E: je100E, je100B: je100B, erstes: erstes, n: K.dauer(erstes, 0, mehr), abKm: ab <= 0 ? 0 : jeKm > 0 ? ab / jeKm : Infinity,
      ende: erstes * e.jahre - mehr, jahre: jahre, spar: function (j) { return Math.max(0, erstes) * j; }, linie: [[0, Math.max(0, mehr)], [jahre, Math.max(0, mehr)]] };
  };

  /* ---------- Voreinstellungen, gleich in Rechnern und Übersicht ---------- */
  K.start = {
    pv: { verbrauch: 4000, ertrag: 900, kwp: 10, speicher: 0, kosten: Math.round(K.pvPreis(10) / 100) * 100, speicherkosten: 0, auto: 0, preis: 0.32, steigt: 0.02 },
    auto: { km: 10500, jahre: 8, zuhause: 0.8, solar: 0, preis: 36500, benziner: 32000, einkommen: "80", kinder: 0, wallbox: 2000, benzin: 6, liter: 2, verbrauch: 17, strom: 0.32, saeule: 0.55, fix: 100 },
    pumpe: { verbrauch: 20000, nutzung: 0.86, jaz: 3.4, strom: 0.24, grund: 140, kosten: 35000, foerderung: 12500, ohnehin: 10000, preis: 0.122, steigt: 0.02 },
    wand: { u: 1.4, neu: 0.2, f: 1, h: 65, flaeche: 110, je: 175, zuschuss: "15", preis: 0.122, steigt: 0.02 }
  };
  var mit = function (art, feld, wert) { var e = {}, k; for (k in K.start[art]) e[k] = K.start[art][k]; e[feld] = wert; return e; };
  /* Übersicht: Ein Regler je Vorhaben, alles andere bleibt bei den Voreinstellungen */
  K.kurz = {
    pv: function (w) { return K.pv(mit("pv", "verbrauch", w)); },
    auto: function (w) { return K.auto(mit("auto", "km", w)); },
    pumpe: function (w) { return K.pumpe(mit("pumpe", "verbrauch", w)); },
    wand: function (w) { return K.daemmung(mit("wand", "preis", w / 100)); }
  };
  /* Ergebnis in Worten, für Übersicht und Seitenbau */
  K.jahre = function (n) { var r = Math.max(1, Math.round(n)); return "etwa\u00a0" + r + "\u00a0" + (r === 1 ? "Jahr" : "Jahren"); };
  K.kurztext = function (e) { return e.erstes <= 0 || e.n > e.jahre ? "lohnt sich hier nicht" : e.n === 0 ? "vom ersten Tag an" : "nach " + K.jahre(e.n); };
  if (typeof document === "undefined") return K;

  /* ---------- Anzeige ---------- */
  var NB = "\u00a0", $ = function (id) { return document.getElementById(id); }, alle = function (w, a) { return Array.prototype.slice.call(w.querySelectorAll(a)); };
  var wert = function (id) { return Number($(id).value); }, setze = function (id, t) { $(id).textContent = t; };
  var de = function (n, k) { return n.toLocaleString("de-DE", { minimumFractionDigits: k || 0, maximumFractionDigits: k || 0 }); };
  var zehner = function (n) { return de(Math.round(n / 10) * 10 + 0); }, euro = function (n) { return zehner(n) + NB + "€"; }, kwh = function (n) { return zehner(n) + NB + "kWh"; };
  var regler = function (r) { setze(r.id + "-wert", de(Number(r.value), Number(r.dataset.stellen)) + (r.dataset.einheit ? NB + r.dataset.einheit : "")); };

  /* Kurve: Ersparnis über die Jahre gegen die Kosten. linie: Eckpunkte der Kosten [Jahr, Betrag] */
  var zeichne = function (k, d) {
    var L = 8, R = 392, O = 26, U = 188, J = d.jahre, i, s = "", f = "", a, ende = d.linie[d.linie.length - 1][1], anfang = d.linie[0][1];
    var max = Math.max(d.spar(J), ende, 1) * 1.06, x = function (j) { return L + (R - L) * j / J; }, y = function (e) { return U - (U - O) * Math.max(0, e) / max; };
    var p = function (j, e) { return x(j).toFixed(1) + " " + y(e).toFixed(1); }, plus = d.n < J, hoehe = d.spar(d.n < J ? d.n : 0);
    for (i = 0; i <= J; i++) s += (i ? "L" : "M") + p(i, d.spar(i));
    $(k + "-sparlinie").setAttribute("d", s);
    $(k + "-kostenlinie").setAttribute("d", "M" + d.linie.map(function (q) { return p(q[0], q[1]); }).join("L"));
    if (plus) {
      f = "M" + p(d.n, hoehe); for (i = Math.ceil(d.n); i <= J; i++) f += "L" + p(i, d.spar(i));
      d.linie.slice().reverse().forEach(function (q) { if (q[0] > d.n) f += "L" + p(q[0], q[1]); }); f += "Z";
      $(k + "-punkt").setAttribute("cx", x(d.n)); $(k + "-punkt").setAttribute("cy", y(hoehe));
    }
    $(k + "-plus").setAttribute("d", f || "M0 0"); $(k + "-punkt").style.display = plus ? "" : "none";
    a = '<path d="M' + L + " " + U + "H" + R + '"/>';
    for (i = 0; i <= J; i += d.teilung) a += '<text x="' + x(i) + '" y="210" text-anchor="' + (i === 0 ? "start" : i === J ? "end" : "middle") + '">' + (i === 0 ? "heute" : i + (i === J ? " Jahre" : "")) + "</text>";
    $(k + "-achsen").innerHTML = a;
    var oben = y(d.spar(J)), ka = y(anfang), nah = Math.abs(oben - y(ende)) < 34;
    $(k + "-worte").innerHTML = '<text class="k" x="' + L + '" y="' + (ka - 8 < 14 ? ka + 18 : ka - 8).toFixed(1) + '">Kosten</text><text class="e" x="' + R + '" y="' + (nah ? Math.min(U - 8, Math.max(oben, y(ende)) + 22) : Math.max(16, oben - 10)).toFixed(1) + '" text-anchor="end">' + (d.wort || "Ersparnis") + "</text>";
    setze(k + "-bild", d.bild);
  };
  /* Große Zeile „Lohnt sich nach …“, dieselbe Angabe läuft auf dem Handy am unteren Rand mit */
  var urteil = function (k, frage, antwort, jahr) { setze(k + "-frage", frage); setze(k + "m-frage", frage.split(" bei ")[0]); setze(k + "-dauer", antwort); setze(k + "m-dauer", antwort); setze(k + "m-jahr", jahr); };

  /* Formular anschließen. vorher(feld) passt abhängige Voreinstellungen an. Werte aus der Adresse (#p-verbrauch=6000) kommen aus der Übersicht */
  var anschliessen = function (form, rechne, vorher) {
    var zeige = function () { rechne(); alle(form, "input[type=range]").forEach(regler); };
    location.hash.slice(1).split("&").forEach(function (t) {
      var q = t.split("="), f = q.length === 2 && form.elements[q[0]];
      if (f && (f.type === "range" ? !isNaN(parseFloat(q[1])) : f.type === "select-one" && alle(f, "option").some(function (o) { return o.value === q[1]; }))) { f.value = q[1]; vorher(f); }
    });
    form.addEventListener("input", function (e) { vorher(e.target); zeige(); });
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    window.addEventListener("pageshow", zeige);
    zeige();
  };
  var gruppen = function (form, art) { alle(form, ".gruppe[data-fuer]").forEach(function (g) { g.hidden = g.dataset.fuer.split(" ").indexOf(art) < 0; }); };
  var form;

  /* Sanierung */
  if ((form = $("rechner-sparen"))) (function (form) {
    var regeln = JSON.parse(form.dataset.regeln);
    anschliessen(form, function () {
      var was = $("s-was").value, pumpe = was === "pumpe", steigt = wert("s-steigt") / 100, preis = wert("s-energie") / 100, m = regeln.m[was], e;
      gruppen(form, pumpe ? "pumpe" : "huelle");
      e = pumpe ? K.pumpe({ verbrauch: wert("s-verbrauch"), nutzung: wert("s-nutzung") / 100, jaz: wert("s-jaz"), strom: wert("s-strom") / 100, grund: wert("s-grund"), kosten: wert("s-kosten"), foerderung: wert("s-foerderung"), ohnehin: wert("s-ohnehin"), preis: preis, steigt: steigt })
        : K.daemmung({ u: m.u[wert("s-jahr")], neu: m.neu, r: m.r, f: m.f, h: regeln.h, flaeche: wert("s-flaeche"), je: wert("s-preis"), zuschuss: $("s-zuschuss").value, preis: preis, steigt: steigt });
      var jahre = e.jahre, kosten = Math.max(0, e.kosten), nach = function (n) { return K.summe(e.erstes, steigt, n); }, text = e.kosten <= 0 ? "sofort" : e.n > 60 ? "über 60 Jahren" : K.jahre(e.n);
      setze("s-kwh-name", pumpe ? "Strom statt " + de(wert("s-verbrauch")) + NB + "kWh Gas" : "Weniger Heizenergie im Jahr");
      setze("s-kwh", kwh(e.kwh)); setze("s-euro", euro(e.erstes)); setze("s-zehn", euro(nach(10))); setze("s-zwanzig", euro(nach(20)));
      setze("s-eigen-name", pumpe ? "Mehrkosten nach Förderung" : "Ihre Kosten nach Förderung"); setze("s-eigen", euro(kosten));
      if (e.erstes <= 0) text = "nicht";
      urteil("s", e.erstes <= 0 ? "Lohnt sich bei diesen Preisen" : e.kosten <= 0 ? "Lohnt sich" : "Lohnt sich nach", text, euro(e.erstes));
      setze("s-fazit", e.erstes <= 0 ? "Bei diesen Preisen kostet der Strom mehr als das Gas. Entscheidend sind die Jahresarbeitszahl und der Stromtarif."
        : e.n <= jahre ? "Nach " + jahre + " Jahren haben Sie in diesem Beispiel " + euro(nach(jahre) - e.kosten) + " mehr gespart, als Sie ausgegeben haben."
        : "Allein über die Energiekosten gleicht sich die Ausgabe in " + jahre + " Jahren nicht aus. Günstiger wird es, wenn die Arbeiten ohnehin anstehen.");
      zeichne("s", { jahre: jahre, teilung: jahre / 4, n: e.n, linie: [[0, kosten], [jahre, kosten]], spar: function (j) { return K.summe(Math.max(0, e.erstes), steigt, j); },
        bild: "Kosten " + euro(kosten) + ", Ersparnis nach " + jahre + " Jahren " + euro(nach(jahre)) + (e.erstes <= 0 ? ", nicht ausgeglichen" : e.kosten <= 0 ? ", von Anfang an ausgeglichen" : ", ausgeglichen nach " + text) });
    }, function (f) {
      var m = regeln.m[f.value], p = $("s-preis"); if (f.id !== "s-was" || f.value === "pumpe") return;
      p.min = m.von; p.max = m.bis; p.value = m.preis; $("s-flaeche").value = m.flaeche; $("s-zuschuss").value = m.zuschuss || "15"; setze("s-preis-hilfe", m.hilfe);
    });
  })(form);

  /* Photovoltaik */
  if ((form = $("rechner-pv"))) (function (form) {
    var hundert = function (n) { return Math.round(n / 100) * 100; };
    anschliessen(form, function () {
      var e = { verbrauch: wert("p-verbrauch"), ertrag: wert("p-dach"), kwp: wert("p-groesse"), speicher: wert("p-speicher"), kosten: wert("p-kosten"), speicherkosten: wert("p-speicher") ? wert("p-speicherkosten") : 0,
        auto: wert("p-auto"), preis: wert("p-preis") / 100, steigt: wert("p-steigt") / 100 }, r = K.pv(e), mit = e.speicher > 0;
      gruppen(form, mit ? "speicher" : "");
      var andere = mit ? 0 : Math.max(3, Math.min(16, Math.round(e.verbrauch / 1000))), v = {}, k; for (k in e) v[k] = e[k];
      v.speicher = andere; v.speicherkosten = andere ? hundert(K.speicherPreis(andere)) : 0; v = K.pv(v);
      setze("p-erzeugt", kwh(r.erzeugt)); setze("p-bedarf", de(r.bedarf * 100) + NB + "%");
      setze("p-gespart", euro(r.erstes)); setze("p-verguetung", euro(r.verguetung)); setze("p-laufend", "\u2212" + euro(r.laufend));
      setze("p-gesamt-name", mit ? "Kosten für Anlage und Speicher" : "Kosten der Anlage"); setze("p-gesamt", euro(r.gesamt));
      setze("p-vergleich-name", mit ? "Zum Vergleich ohne Speicher" : "Zum Vergleich mit " + andere + NB + "kWh Speicher"); setze("p-vergleich", v.n > v.jahre ? "über 30" + NB + "Jahre" : K.jahre(v.n).replace("Jahren", "Jahre"));
      setze("p-faustregel", "Nach der Faustregel der HTW Berlin sind hier höchstens " + de(Math.floor(1.5 * Math.min(e.verbrauch / 1000, e.kwp))) + NB + "kWh sinnvoll.");
      urteil("p", r.n > r.jahre ? "Lohnt sich bei diesen Werten" : "Lohnt sich nach", r.n > r.jahre ? "nicht" : K.jahre(r.n), euro(r.erstes + r.verguetung - r.laufend));
      setze("p-fazit", r.n > r.jahre ? "In 30 Jahren gleicht sich die Ausgabe bei diesen Werten nicht aus. Vergleichen Sie Angebote, eine andere Größe oder eine andere Dachfläche."
        : r.nach20 >= 0 ? "Nach 20 Jahren haben Sie in diesem Beispiel " + euro(r.nach20) + " mehr gespart und eingenommen, als Sie ausgegeben haben."
        : "Nach 20 Jahren endet die feste Vergütung. Bis dahin fehlen in diesem Beispiel noch " + euro(-r.nach20) + ". Eine andere Größe oder ein günstigeres Angebot kann das ändern.");
      zeichne("p", { jahre: r.jahre, teilung: 10, n: r.n, linie: r.linie, spar: r.spar, wort: "Ersparnis und Vergütung",
        bild: "Kosten zu Beginn " + euro(r.gesamt) + ", Ersparnis und Vergütung nach 20 Jahren " + euro(r.spar(20)) + (r.n > r.jahre ? ", in 30 Jahren nicht ausgeglichen" : ", ausgeglichen nach " + K.jahre(r.n)) });
    }, function (f) {
      if (f.id === "p-groesse") $("p-kosten").value = hundert(K.pvPreis(Number(f.value)));
      if (f.id === "p-speicher") $("p-speicherkosten").value = hundert(K.speicherPreis(Number(f.value)));
    });
  })(form);

  /* Elektroauto */
  if ((form = $("rechner-auto"))) (function (form) {
    var cent = function (n) { return de(n, 2) + NB + "€"; };
    anschliessen(form, function () {
      var neu = $("a-wahl").value === "neu", ek = $("a-einkommen").value, n;
      gruppen(form, (neu ? "neu" : "weiter") + (ek === "keine" ? "-ohne" : ""));
      var e = { km: wert("a-km"), jahre: wert("a-jahre"), zuhause: wert("a-zuhause") / 100, solar: wert("a-solar") / 100, preis: wert("a-preis"), benziner: neu ? wert("a-benziner") : 0, einkommen: ek, kinder: wert("a-kinder"),
        wallbox: wert("a-wallbox"), benzin: wert("a-benzin"), liter: wert("a-liter"), verbrauch: wert("a-verbrauch"), strom: wert("a-strom") / 100, saeule: wert("a-saeule") / 100, fix: wert("a-fix") }, r = K.auto(e);
      setze("a-je-benziner", cent(r.je100B)); setze("a-je-strom", cent(r.je100E)); setze("a-gespart", euro(r.erstes)); setze("a-praemie", euro(r.praemie));
      setze("a-mehr-name", r.mehr < 0 ? "Beim Kauf günstiger um" : neu ? "Mehrkosten beim Kauf" : "Kosten für den Wechsel"); setze("a-mehr", euro(Math.abs(r.mehr)));
      setze("a-ab-name", "Bei " + e.jahre + " Jahren lohnt es sich ab"); setze("a-ab", r.abKm === 0 ? "jeder Strecke" : r.abKm > 60000 ? "keiner Strecke" : de(Math.ceil(r.abKm / 100) * 100) + NB + "km im Jahr");
      n = r.mehr <= 0 ? (r.erstes >= 0 ? 0 : r.mehr / r.erstes) : r.n;
      if (r.mehr <= 0 && r.erstes < 0) {
        urteil("a", "Vorteil aufgebraucht nach", n > 60 ? "über 60 Jahren" : K.jahre(n), euro(r.erstes));
        setze("a-fazit", "Der Kauf ist hier günstiger, aber das Fahren teurer. Entscheidend ist, wie viel Sie zu Hause laden.");
      } else {
        urteil("a", r.erstes <= 0 || n > r.jahre ? "Lohnt sich bei diesen Werten" : n === 0 ? "Lohnt sich" : "Lohnt sich nach", r.erstes <= 0 || n > r.jahre ? "nicht" : n === 0 ? "sofort" : K.jahre(n), euro(r.erstes));
        setze("a-fazit", r.erstes <= 0 ? "Bei diesen Preisen kostet das Laden mehr, als Sie an Benzin sparen. Entscheidend ist, wie viel Sie zu Hause laden."
          : r.ende >= 0 ? "In " + e.jahre + " Jahren sparen Sie in diesem Beispiel " + euro(r.ende) + (r.mehr > 0 ? " mehr, als das Elektroauto zusätzlich kostet." : ", weil schon der Kauf günstiger ist.")
          : "Nach " + e.jahre + " Jahren bleiben in diesem Beispiel " + euro(-r.ende) + " Mehrkosten. " + (neu ? "Bei mehr Kilometern oder günstigerem Strom sieht es besser aus." : "Nur wegen der Benzinkosten lohnt sich ein Wechsel dann nicht."));
      }
      zeichne("a", { jahre: r.jahre, teilung: 5, n: r.erstes > 0 ? n : Infinity, linie: r.linie, spar: r.spar,
        bild: "Mehrkosten " + euro(Math.max(0, r.mehr)) + ", Ersparnis nach 15 Jahren " + euro(r.spar(15)) + (r.erstes > 0 && n <= 15 ? ", ausgeglichen nach " + (n ? K.jahre(n) : "dem Kauf") : ", nicht ausgeglichen") });
    }, function (f) { if (f.id === "a-wahl") $("a-benzin").value = f.value === "neu" ? K.start.auto.benzin : 7.8; });
  })(form);

  /* Übersicht: ein Regler je Vorhaben, der Wert wandert mit in den ausführlichen Rechner */
  alle(document, ".vorhaben[data-art]").forEach(function (li) {
    var r = li.querySelector("input"), a = li.querySelector("a"), seite = a.getAttribute("href").split("#")[0], zeige = function () {
      var e = K.kurz[li.dataset.art](Number(r.value)), gut = e.erstes > 0 && e.n <= e.jahre;
      var b = li.querySelector("b"), t = K.kurztext(e); regler(r); if (b.textContent !== t) b.textContent = t; li.classList.toggle("nie", !gut);
      li.style.setProperty("--n", (gut ? e.n / 40 : e.jahre / 40) * 100 + "%"); a.setAttribute("href", seite + "#" + li.dataset.ziel + r.value);
    };
    r.addEventListener("input", zeige); window.addEventListener("pageshow", zeige); zeige();
  });
  return K;
})();
