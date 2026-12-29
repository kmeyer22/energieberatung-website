/* Terminanfrage: holt freie Zeiten vom eigenen Server (termine/index.php) und schickt die Anfrage dorthin */
(function () {
  "use strict";
  var ort = document.getElementById("terminwahl");
  if (!ort || !window.fetch) return;
  var $ = function (s) { return ort.querySelector(s); };
  var form = $("form"), stand = $(".stand"), tage = {}, wochen = [], woche = 0, gewaehlt = "";
  var datum = function (s) { var t = s.split("-"); return new Date(+t[0], t[1] - 1, +t[2]); };
  var schluessel = function (d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
  var schreib = function (d, o) { return d.toLocaleDateString("de-DE", o).replace(/(\d\.) (?=[A-ZÄ])/g, "$1\u00a0"); };
  var plus = function (d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); };
  var montag = function (d) { return plus(d, -((d.getDay() + 6) % 7)); };
  var texte = {
    vergeben: "Diese Zeit ist inzwischen belegt. Bitte wählen Sie eine andere.",
    zuviel: "Von diesem Anschluss kamen heute schon mehrere Anfragen. Bitte melden Sie sich per E-Mail oder Telefon.",
    voll: "Zurzeit warten schon viele Anfragen auf Antwort. Bitte melden Sie sich per E-Mail oder Telefon.",
    kalender: "Die freien Zeiten sind gerade nicht abrufbar. Bitte versuchen Sie es später noch einmal oder melden Sie sich per E-Mail oder Telefon.",
    sonst: "Das hat nicht geklappt. Bitte versuchen Sie es noch einmal oder melden Sie sich per E-Mail oder Telefon."
  };
  var melde = function (text, fokus) { stand.textContent = text; stand.hidden = !text; if (text && fokus) stand.focus(); };

  function wahlfeld(name, wert, text, sprich, aus) {
    var l = document.createElement("label"), i = document.createElement("input"), s = document.createElement("span");
    i.type = "radio"; i.setAttribute("aria-describedby", "fehler-zeit"); i.name = name; i.value = wert; i.disabled = !!aus;
    s.textContent = text; l.className = "wahl"; l.append(i, s);
    if (sprich) i.setAttribute("aria-label", sprich);
    return l;
  }
  function zeigeWunsch() {
    var z = form.querySelector("[name='zeit']:checked"), p = $(".wunsch");
    p.hidden = !z;
    if (z) $(".wunsch b").textContent = schreib(datum(gewaehlt), { weekday: "long", day: "numeric", month: "long" }) + ", " + z.value.slice(-5) + " Uhr";
  }
  function zeigeZeiten() {
    var f = $(".zeiten"), liste = tage[gewaehlt] || [];
    f.hidden = !liste.length; $(".erst").hidden = !!liste.length;
    f.querySelectorAll(".wahl").forEach(function (x) { x.remove(); });
    zeigeWunsch();
    if (!liste.length) return;
    f.querySelector("legend").textContent = "Uhrzeit am " + schreib(datum(gewaehlt), { weekday: "long", day: "numeric", month: "long" });
    liste.forEach(function (z) { f.querySelector(".raster").append(wahlfeld("zeit", gewaehlt + " " + z, z, z + " Uhr")); });
  }
  function zeigeWoche() {
    var mo = wochen[woche], raster = $(".tage .raster");
    raster.textContent = "";
    for (var i = 0; i < 7; i++) {
      var d = plus(mo, i), k = schluessel(d), frei = (tage[k] || []).length;
      if (i === 6 && !frei) continue;
      var w = wahlfeld("tag", k, schreib(d, { weekday: "short" }).replace(".", "") + " " + d.getDate() + "." + (d.getMonth() + 1) + ".", schreib(d, { weekday: "long", day: "numeric", month: "long" }) + (frei ? "" : ", nichts frei"), !frei);
      w.firstChild.checked = k === gewaehlt;
      raster.append(w);
    }
    var sa = plus(mo, 5), lang = { day: "numeric", month: "long" };
    if (mo.getFullYear() !== sa.getFullYear()) lang.year = "numeric";
    $(".woche").textContent = schreib(mo, lang) + " bis " + schreib(sa, { day: "numeric", month: "long", year: "numeric" });
    $(".zurueck").disabled = woche === 0;
    $(".weiter").disabled = woche === wochen.length - 1;
  }
  function lade() {
    return fetch("termine/", { headers: { Accept: "application/json" } }).then(function (r) {
      return r.json().then(function (d) {
        if (!r.ok) throw new Error(d.fehler);
        tage = d.tage;
        var alle = Object.keys(tage).sort();
        gewaehlt = tage[gewaehlt] ? gewaehlt : "";
        if (!alle.length) { form.hidden = true; melde("In den nächsten Wochen ist online nichts frei. Bitte melden Sie sich per E-Mail oder Telefon."); return; }
        wochen = [];
        for (var m = montag(datum(alle[0])), e = datum(alle[alle.length - 1]); m <= e; m = plus(m, 7)) wochen.push(m);
        woche = Math.min(woche, wochen.length - 1);
        if (form.thema.options.length < 2) d.themen.forEach(function (t) { form.thema.add(new Option(t, t)); });
        form.hidden = false; melde(""); zeigeWoche(); zeigeZeiten();
      });
    });
  }
  function fehler(feld, text) {
    var p = document.getElementById("fehler-" + feld), i = form.querySelectorAll("[name='" + feld + "']");
    if (!p) return;
    p.textContent = text || ""; p.hidden = !text;
    i.forEach(function (x) { if (text) x.setAttribute("aria-invalid", "true"); else x.removeAttribute("aria-invalid"); });
  }
  $(".zurueck").addEventListener("click", function () { woche--; zeigeWoche(); });
  $(".weiter").addEventListener("click", function () { woche++; zeigeWoche(); });
  form.addEventListener("change", function (e) {
    if (e.target.name === "tag") { gewaehlt = e.target.value; zeigeZeiten(); }
    if (e.target.name === "zeit") zeigeWunsch();
    fehler(e.target.name === "tag" ? "zeit" : e.target.name, "");
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var knopf = $("[type='submit']");
    if (knopf.disabled) return;
    knopf.disabled = true; melde("");
    ["zeit", "thema", "ort", "baujahr", "name", "telefon", "email"].forEach(function (f) { fehler(f, ""); });
    fetch("termine/", { method: "POST", body: new FormData(form) }).then(function (r) {
      return r.json().then(function (d) {
        if (d.ok && d.wann) {
          form.remove(); $("h3").textContent = "Vielen Dank";
          melde("Ihre Anfrage ist eingegangen: " + d.wann + ". Der Termin steht noch nicht fest. Sie erhalten eine Zusage oder Absage per E-Mail. Falls nichts ankommt, sehen Sie bitte auch im Spam-Ordner nach.", true);
          stand.classList.add("fertig");
        } else if (d.felder) {
          var erste = null;
          ["zeit", "thema", "ort", "baujahr", "name", "telefon", "email"].forEach(function (f) { if (d.felder[f]) { fehler(f, d.felder[f]); erste = erste || f; } });
          var ziel = erste === "zeit" ? form.querySelector(".zeiten:not([hidden]) input") || form.querySelector(".tage input:not(:disabled)") : form.querySelector("[name='" + erste + "']");
          if (ziel) ziel.focus();
        } else if (d.fehler === "vergeben") return lade().then(function () { if (!form.hidden) melde(texte.vergeben, true); else stand.focus(); });
        else melde(texte[d.fehler] || texte.sonst, true);
      });
    }).catch(function () { melde(texte.sonst, true); }).then(function () { knopf.disabled = false; });
  });
  lade().catch(function (x) { form.hidden = true; melde(texte[x.message] || texte.kalender); });
})();
