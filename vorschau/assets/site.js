/* Energy-Solution – kleine Helfer, keine Abhängigkeiten, keine Datenübertragung */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var euro = function (n) { return Math.round(n).toLocaleString("de-DE") + "\u00a0€"; };

  /* Menü auf dem Handy */
  var knopf = $(".menue-knopf"), menue = $("#menue");
  if (knopf && menue) {
    var schalte = function (auf) {
      document.body.classList.toggle("menue-auf", auf);
      knopf.setAttribute("aria-expanded", String(auf));
    };
    knopf.addEventListener("click", function () { schalte(!document.body.classList.contains("menue-auf")); });
    $$("a", menue).forEach(function (a) { a.addEventListener("click", function () { schalte(false); }); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("menue-auf")) { schalte(false); knopf.focus(); }
    });
  }

  /* Untermenü Leistungen */
  var unter = $(".unter > button");
  if (unter) {
    var klappe = function (auf) { unter.setAttribute("aria-expanded", String(auf)); };
    unter.addEventListener("click", function () { klappe(unter.getAttribute("aria-expanded") !== "true"); });
    document.addEventListener("click", function (e) { if (!unter.parentNode.contains(e.target)) klappe(false); });
    unter.parentNode.addEventListener("focusout", function (e) { if (e.relatedTarget && !unter.parentNode.contains(e.relatedTarget)) klappe(false); });
    unter.parentNode.addEventListener("keydown", function (e) { if (e.key === "Escape" && unter.getAttribute("aria-expanded") === "true") { e.stopPropagation(); klappe(false); unter.focus(); } });
  }

  /* Haus im Schnitt: Bauteil antippen, Erklärung lesen */
  var buehne = $(".buehne");
  if (buehne) {
    /* Falls die Animation nicht läuft (verdecktes Fenster), trotzdem das fertige Haus zeigen */
    setTimeout(function () { buehne.classList.add("fertig"); }, 3500);
    var waehle = function (id) {
      $$(".punkt", buehne).forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.teil === id)); });
      $$(".teil", buehne).forEach(function (g) { g.classList.toggle("an", g.dataset.teil === id); });
      $$(".erklaerung", buehne).forEach(function (p) { p.hidden = p.dataset.teil !== id; });
      buehne.dispatchEvent(new CustomEvent("teil", { detail: id }));
    };
    $$(".punkt, .teil", buehne).forEach(function (el) {
      el.addEventListener("click", function () { waehle(el.dataset.teil); });
    });
  }

  /* Straße durch die Jahrzehnte: ein Zeitraum sichtbar, Wahl per Haus oder Baujahr */
  var zeit = $(".zeitraum") && $(".zeitstrahl");
  if (zeit) {
    var haeuser = $$(".strasse a", zeit), jahr = $("#baujahr");
    var zeige = function (a, melden) {
      var id = a.hash.slice(1);
      haeuser.forEach(function (h) { if (h === a) h.setAttribute("aria-current", "true"); else h.removeAttribute("aria-current"); });
      $$(".zeitraum", zeit).forEach(function (z) { z.hidden = z.id !== id; });
      var ol = $("ol", zeit), li = a.parentNode;
      ol.scrollTo({ left: li.offsetLeft - ol.offsetLeft - (ol.clientWidth - li.offsetWidth) / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches || !melden ? "auto" : "smooth" });
      if (melden) { $("#zeit-status").textContent = "Baujahr " + $("span", a).textContent + " ausgewählt"; history.replaceState(null, "", a.hash); }
    };
    var ausAdresse = function () { return haeuser.filter(function (h) { return h.hash === location.hash; })[0]; };
    zeit.classList.add("waehlbar");
    $(".jahr", zeit).hidden = false;
    haeuser.forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); jahr.value = ""; pruefe(true); zeige(a, true); }); });
    var hinweis = $("#jahr-hinweis"), heute = new Date().getFullYear();
    var pruefe = function (fertig) {
      var n = Number(jahr.value), gut = Number.isInteger(n) && n >= 1500 && n <= heute;
      var zeigen = !gut && (jahr.value !== "" || jahr.validity.badInput) && (fertig || jahr.value.length >= 4);
      hinweis.textContent = zeigen ? "Bitte ein Jahr zwischen 1500 und " + heute + " eingeben." : "";
      jahr.setAttribute("aria-invalid", String(zeigen));
      if (gut && !fertig) zeige(haeuser.filter(function (h) { return n <= Number(h.dataset.bis); })[0], true);
    };
    jahr.addEventListener("input", function () { pruefe(false); });
    jahr.addEventListener("change", function () { pruefe(true); });
    window.addEventListener("hashchange", function () { var a = ausAdresse(); if (a) zeige(a); });
    zeige(ausAdresse() || haeuser[3]);
    /* Kommt man über einen Link mit Baujahr, zuerst die Straße zeigen, nicht den Text darunter */
    if (ausAdresse()) {
      var zurStrasse = function () { zeit.scrollIntoView({ behavior: "instant" }); };
      if (document.readyState === "complete") zurStrasse(); else window.addEventListener("load", function () { setTimeout(zurStrasse, 0); });
    }
  }

  /* Rechner 1: Zuschuss zur Beratung (50 %, höchstens 650 € bzw. 850 €) */
  var beratung = $("#rechner-beratung");
  if (beratung) {
    var rechneBeratung = function () {
      var honorar = Number($("#honorar").value), grenze = Number($("#gebaeude").value);
      var zuschuss = Math.min(honorar * 0.5, grenze);
      $("#honorar-wert").textContent = euro(honorar);
      $("#zuschuss").textContent = euro(zuschuss);
      $("#eigenanteil").textContent = euro(honorar - zuschuss);
      $("#balken-zuschuss").style.flexGrow = zuschuss;
      $("#balken-eigen").style.flexGrow = honorar - zuschuss;
    };
    beratung.addEventListener("input", rechneBeratung);
    rechneBeratung();
  }

  /* Rechner 2: Zuschuss für Dämmung und Fenster mit und ohne Fahrplan (eine Wohneinheit, ein Antrag)
     ohne: 15 % von höchstens 30.000 €; mit: 15 % von höchstens 60.000 € plus 5 % auf den Teil über 30.000 € */
  var bonus = $("#rechner-bonus");
  if (bonus) {
    var rechneBonus = function () {
      var summe = Number($("#investition").value);
      var ohne = 0.15 * Math.min(summe, 30000);
      var mit = summe > 30000 ? 0.15 * Math.min(summe, 60000) + 0.05 * (Math.min(summe, 60000) - 30000) : ohne;
      $("#investition-wert").textContent = euro(summe);
      $("#ohne").textContent = euro(ohne);
      $("#mit").textContent = euro(mit);
      $("#ohne-balken").style.width = (ohne / 10500 * 100) + "%";
      $("#mit-balken").style.width = (mit / 10500 * 100) + "%";
      $("#bonus-fazit").textContent = mit > ohne
        ? "Mit Fahrplan sind es " + euro(mit - ohne) + " mehr Zuschuss."
        : "Bis 30.000\u00a0€ bringt der Fahrplan keinen höheren Zuschuss. Er hilft dann vor allem bei der Planung.";
    };
    bonus.addEventListener("input", rechneBonus);
    rechneBonus();
  }

  /* Anfrage: baut nur eine E-Mail im Mailprogramm der Besucher zusammen */
  var anfrage = $("#anfrage");
  if (anfrage && anfrage.dataset.email) {
    $("#kopieren").addEventListener("click", function () {
      var melde = function (t) { $("#kopiert").textContent = t; };
      if (!navigator.clipboard) { melde("Bitte kopieren: " + anfrage.dataset.email); return; }
      navigator.clipboard.writeText(anfrage.dataset.email).then(
        function () { melde("E-Mail-Adresse kopiert."); },
        function () { melde("Bitte kopieren: " + anfrage.dataset.email); });
    });
    anfrage.addEventListener("submit", function (e) {
      e.preventDefault();
      var zeilen = $$("select, input", anfrage).filter(function (f) { return f.value; }).map(function (f) {
        return $("label[for='" + f.id + "']").textContent + ": " + f.value;
      });
      location.href = "mailto:" + anfrage.dataset.email +
        "?subject=" + encodeURIComponent("Anfrage Energieberatung") +
        "&body=" + encodeURIComponent("Guten Tag,\n\n" + zeilen.join("\n") + "\n\nMein Anliegen:\n\n");
    });
  }
})();
