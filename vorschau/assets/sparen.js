/* Sparrechner: Ersparnis durch Dämmung oder Wärmepumpe und Jahr, ab dem sich die Kosten ausgleichen */
(function () {
  "use strict";
  var form = document.getElementById("rechner-sparen"); if (!form) return;
  var regeln = JSON.parse(form.dataset.regeln), $ = function (id) { return document.getElementById(id); };
  var wert = function (id) { return Number($("s-" + id).value); };
  var de = function (n, k) { return n.toLocaleString("de-DE", { minimumFractionDigits: k || 0, maximumFractionDigits: k || 0 }); };
  var euro = function (n) { return de(Math.round(n / 10) * 10) + "\u00a0€"; }, setze = function (id, t) { $(id).textContent = t; };
  /* Zuschuss wie im Förderrechner: 15 % bis 30.000 €, mit Fahrplan bis 60.000 € und 20 % auf den Teil darüber; § 35c EStG 20 % bis 40.000 € */
  var foerderung = function (art, kosten) {
    if (art === "15") return 0.15 * Math.min(kosten, 30000);
    if (art === "plan") return 0.15 * Math.min(kosten, 60000) + 0.05 * Math.max(0, Math.min(kosten, 60000) - 30000);
    if (art === "20") return Math.min(0.2 * kosten, 40000);
    return 0;
  };
  var voreinstellen = function () {
    var m = regeln.m[$("s-was").value], pumpe = $("s-was").value === "pumpe";
    Array.prototype.forEach.call(form.querySelectorAll(".gruppe"), function (g) { g.hidden = (g.dataset.fuer === "pumpe") !== pumpe; });
    if (pumpe) return;
    var p = $("s-preis"); p.min = m.von; p.max = m.bis; p.value = m.preis;
    $("s-flaeche").value = m.flaeche; $("s-zuschuss").value = m.zuschuss || "15"; setze("s-preis-hilfe", m.hilfe);
  };
  /* Summe der Ersparnis nach n Jahren bei gleichmäßig steigendem Preis */
  var summe = function (erstes, p, n) { return p ? erstes * (Math.pow(1 + p, n) - 1) / p : erstes * n; };
  var dauer = function (erstes, p, kosten) {
    if (kosten <= 0) return 0; if (erstes <= 0) return Infinity;
    return p ? Math.log(1 + kosten * p / erstes) / Math.log(1 + p) : kosten / erstes;
  };
  var zeichne = function (erstes, p, kosten, jahre, n) {
    var L = 8, R = 392, O = 26, U = 188, max = Math.max(summe(erstes, p, jahre), kosten, 1) * 1.06, i, d = "";
    var x = function (j) { return L + (R - L) * j / jahre; }, y = function (e) { return U - (U - O) * Math.max(0, e) / max; };
    for (i = 0; i <= jahre; i++) d += (i ? "L" : "M") + x(i).toFixed(1) + " " + y(summe(erstes, p, i)).toFixed(1);
    $("s-sparlinie").setAttribute("d", d);
    $("s-kostenlinie").setAttribute("d", "M" + L + " " + y(kosten).toFixed(1) + "H" + R);
    var plus = n < jahre, pu = $("s-punkt"), f = "";
    if (plus) { f = "M" + x(n).toFixed(1) + " " + y(kosten).toFixed(1); for (i = Math.ceil(n); i <= jahre; i++) f += "L" + x(i).toFixed(1) + " " + y(summe(erstes, p, i)).toFixed(1); f += "V" + y(kosten).toFixed(1) + "Z"; pu.setAttribute("cx", x(n)); pu.setAttribute("cy", y(kosten)); }
    $("s-flaeche-plus").setAttribute("d", f || "M0 0"); pu.style.display = plus ? "" : "none";
    var a = '<path d="M' + L + " " + U + "H" + R + '"/>';
    for (i = 0; i <= jahre; i += jahre / 4) a += '<text x="' + x(i) + '" y="210" text-anchor="' + (i === 0 ? "start" : i === jahre ? "end" : "middle") + '">' + (i === 0 ? "heute" : i + (i === jahre ? " Jahre" : "")) + "</text>";
    $("s-achsen").innerHTML = a;
    var ende = y(summe(erstes, p, jahre)), k = y(kosten), nah = Math.abs(ende - k) < 34;
    $("s-worte").innerHTML = '<text class="k" x="' + L + '" y="' + (k - 8 < 14 ? k + 18 : k - 8).toFixed(1) + '">Kosten</text><text class="e" x="' + R + '" y="' + (nah ? Math.min(U - 8, Math.max(ende, k) + 22) : Math.max(16, ende - 10)).toFixed(1) + '" text-anchor="end">Ersparnis</text>';
  };
  var rechne = function () {
    Array.prototype.forEach.call(form.querySelectorAll("input[type=range]"), function (r) {
      setze(r.id + "-wert", de(Number(r.value), Number(r.dataset.stellen)) + (r.dataset.einheit ? "\u00a0" + r.dataset.einheit : ""));
    });
    var was = $("s-was").value, pumpe = was === "pumpe", p = wert("steigt") / 100, preis = wert("energie") / 100, erstes, kosten, kwh, jahre = pumpe ? 20 : 40;
    if (pumpe) {
      kwh = wert("verbrauch") * wert("nutzung") / 100 / wert("jaz");
      erstes = wert("verbrauch") * preis - kwh * wert("strom") / 100 - wert("grund");
      kosten = wert("kosten") - Math.min(wert("foerderung"), wert("kosten")) - wert("ohnehin");
    } else {
      var m = regeln.m[was], alt = m.u[wert("jahr")], neu = m.r ? 1 / (1 / alt + m.r) : Math.min(alt, m.neu), brutto = wert("flaeche") * wert("preis");
      kwh = (alt - neu) * regeln.h * m.f * wert("flaeche");
      erstes = kwh * preis; kosten = brutto - foerderung($("s-zuschuss").value, brutto);
    }
    var n = dauer(erstes, p, kosten), rund = Math.max(1, Math.round(n)), text = kosten <= 0 ? "sofort" : n > 60 ? "über 60 Jahren" : "etwa\u00a0" + rund + (rund === 1 ? "\u00a0Jahr" : "\u00a0Jahren");
    setze("s-kwh-name", pumpe ? "Strom statt " + de(wert("verbrauch")) + "\u00a0kWh Gas" : "Weniger Heizenergie im Jahr");
    setze("s-kwh", de(Math.round(kwh / 10) * 10) + "\u00a0kWh"); setze("s-euro", euro(erstes)); setze("s-zehn", euro(summe(erstes, p, 10))); setze("s-zwanzig", euro(summe(erstes, p, 20)));
    setze("s-eigen-name", pumpe ? "Mehrkosten nach Förderung" : "Ihre Kosten nach Förderung"); setze("s-eigen", euro(Math.max(0, kosten)));
    if (erstes <= 0) text = "nicht";
    setze("s-dauer", text); setze("sm-dauer", text); setze("sm-jahr", euro(erstes));
    form.querySelector(".summe dt").textContent = erstes <= 0 ? "Lohnt sich bei diesen Preisen" : "Lohnt sich nach";
    var ende = summe(erstes, p, jahre) - kosten;
    setze("s-fazit", erstes <= 0 ? "Bei diesen Preisen kostet der Strom mehr als das Gas. Entscheidend sind die Jahresarbeitszahl und der Stromtarif."
      : n <= jahre ? "Nach " + jahre + " Jahren haben Sie in diesem Beispiel " + euro(ende) + " mehr gespart, als Sie ausgegeben haben."
      : "Allein über die Energiekosten gleicht sich die Ausgabe in " + jahre + " Jahren nicht aus. Günstiger wird es, wenn die Arbeiten ohnehin anstehen.");
    setze("s-bild", "Kosten " + euro(Math.max(0, kosten)) + ", Ersparnis nach " + jahre + " Jahren " + euro(summe(erstes, p, jahre)) + ", ausgeglichen nach " + text);
    zeichne(Math.max(0, erstes), p, Math.max(0, kosten), jahre, n);
  };
  $("s-was").addEventListener("change", function () { voreinstellen(); rechne(); });
  form.addEventListener("input", rechne); form.addEventListener("submit", function (e) { e.preventDefault(); });
  rechne();
})();
