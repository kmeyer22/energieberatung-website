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

  /* 3D-Haus: Darüberfahren zeigt die Erklärung, ein Klick fährt zum Bauteil und öffnet dann seine Seite */
  var buehne = $(".buehne");
  if (buehne) {
    var erklaere = function (id) {
      $$(".punkt", buehne).forEach(function (b) { b.classList.toggle("an", b.dataset.teil === id); });
      $$(".erklaerung", buehne).forEach(function (p) { p.hidden = p.dataset.teil !== id; });
      buehne.dispatchEvent(new CustomEvent("zeigen", { detail: id }));
    };
    $$(".punkt", buehne).forEach(function (el) {
      el.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") erklaere(el.dataset.teil); });
      el.addEventListener("focus", function () { erklaere(el.dataset.teil); });
      el.addEventListener("click", function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        erklaere(el.dataset.teil);
        if (!buehne.classList.contains("drei-d") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        e.preventDefault();
        buehne.dispatchEvent(new CustomEvent("teil", { detail: el.dataset.teil }));
        clearTimeout(buehne.reise);
        buehne.reise = setTimeout(function () { location.href = el.href; }, 900);
      });
    });
    /* Wer während der Fahrt weiterdreht, etwas anderes antippt oder Escape drückt, bleibt auf der Startseite */
    var halt = function () { clearTimeout(buehne.reise); };
    buehne.addEventListener("pointerdown", halt, true); buehne.addEventListener("click", function (e) { if (e.target.tagName !== "CANVAS") halt(); }, true); /* auf dem Modell folgt nach dem Loslassen noch ein eigener Klick */
    addEventListener("keydown", function (e) { if (e.key === "Escape") halt(); }); addEventListener("pagehide", halt);
  }

  /* Haus auf den Unterseiten: Adresse mit #haus-fenster markiert dieses Bauteil */
  var navi = $(".haus");
  if (navi) {
    var standort = function () {
      var hier = $$(".punkt", navi).filter(function (p) { return p.pathname === location.pathname; }), bild = $("img", navi);
      var ziel = hier.filter(function (p) { return p.hash === location.hash; })[0];
      if (!ziel || ziel.classList.contains("an")) return;
      $$(".punkt", navi).forEach(function (p) { p.classList.toggle("an", p === ziel); if (p === ziel) p.setAttribute("aria-current", "true"); else p.removeAttribute("aria-current"); });
      ["srcset", "src"].forEach(function (a) { bild[a] = bild.getAttribute(a).replace(/haus-[a-z]+/g, "haus-" + ziel.dataset.teil); });
    };
    /* Führt ein Schild auf dieselbe Seite, wechselt nur die Markierung, ohne Sprung und ohne neues Laden */
    navi.addEventListener("click", function (e) {
      var a = e.target.closest(".punkt");
      if (!a || a.pathname !== location.pathname || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault(); history.replaceState(null, "", a.href); standort();
    });
    standort(); addEventListener("hashchange", standort);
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

  /* Rechner 2: Zuschuss für die ganze Sanierung, Einfamilienhaus, ein Antrag: ohne Energieeffizienz-Experten, mit Experten, mit gefördertem Fahrplan
     Ohne Experten bleiben Heizung und Heizungsoptimierung (BEG EM 9.3), als Alternative die Steuerermäßigung (§ 35c EStG)
     Gebäude und Technik (BEG EM 8.3.1, 8.4.2, 8.4.3), Planung (8.4.7), Heizung (8.4.1, 8.4.4, 8.4.5), Beratung (EBW) */
  var bonus = $("#rechner-bonus");
  if (bonus) {
    var wert = function (id) { return Number($("#r-" + id).value); }, an = function (id) { return $("#r-" + id).checked; };
    var setze = function (id, text) { $("#o-" + id).textContent = text; };
    /* Abgelaufene Zeiträume der Heizungsförderung ausblenden */
    var fristen = ["2027-02-01", "2027-08-01", "2028-02-01"], heute = new Date().toISOString().slice(0, 10), zeit458 = $("#r-zeit");
    var vorbei = fristen.filter(function (d) { return heute >= d; }).length;
    if (vorbei) { $$("option", zeit458).slice(0, vorbei).forEach(function (o) { o.remove(); }); zeit458.selectedIndex = 0; }
    var rechneBonus = function () {
      $$("input[type=range]", bonus).forEach(function (r) { $("#" + r.id + "-wert").textContent = euro(Number(r.value)); });
      var daemmung = wert("daemmung"), summe = daemmung + wert("fenster") + wert("lueftung") + wert("optimierung"), grenze = Math.min(summe, 60000);
      var ohne = 0.15 * Math.min(summe, 30000), mit = 0.15 * grenze + 0.05 * Math.max(0, grenze - 30000);
      /* Über der Höchstgrenze zählt die Dämmung nur mit ihrem Anteil an den Kosten */
      if (an("schlecht") && summe) mit += 0.05 * daemmung * grenze / summe;
      var plan = summe ? 0.5 * Math.min(wert("planung"), 5000) : 0;
      var frist = zeit458.value.split(" ").map(Number), selbst = an("selbst"), satz = 30;
      $("#r-boni").hidden = !selbst;
      if (selbst) {
        var stufe = Math.max(0, Number($("#r-einkommen").value) - (an("kind") ? 1 : 0));
        satz = Math.min(stufe === 0 ? 80 : 70, 30 + (an("alt") ? frist[1] : 0) + ([40, 30, 10][stufe] || 0));
      }
      var heizung = Math.min(wert("heizung"), frist[0]) * satz / 100;
      var honorar = wert("honorar"), beratung = Math.min(honorar * 0.5, 650), mehr = mit - ohne, vorteil = mehr + beratung - honorar;
      var allein = 0.15 * Math.min(wert("optimierung"), 30000), steuer = Math.min(0.2 * summe, 40000);
      setze("ohne0", euro(allein)); setze("plan0", euro(0)); setze("heiz0", euro(heizung)); setze("summe0", euro(allein + heizung));
      $("#o-steuer").hidden = !(selbst && steuer);
      setze("steuer", "Wenn Sie selbst im Haus wohnen, gibt es statt des Zuschusses für Gebäude und Technik auch eine Steuerermäßigung von bis zu " + euro(steuer) + ". Dafür ist kein Experte nötig.");
      setze("ohne", euro(ohne)); setze("mit", euro(mit)); setze("plan1", euro(plan)); setze("plan2", euro(plan));
      setze("satz", wert("heizung") ? "(" + satz + "\u00a0%)" : ""); setze("heiz1", euro(heizung)); setze("heiz2", euro(heizung));
      setze("summe1", euro(ohne + plan + heizung)); setze("summe2", euro(mit + plan + heizung));
      setze("mehr", "+\u00a0" + euro(mehr)); setze("beratung", "+\u00a0" + euro(beratung)); setze("honorar", "\u2212\u00a0" + euro(honorar));
      setze("name", vorteil >= 0 ? "Vorteil nach Abzug des Honorars" : "Ihr Anteil an der Beratung"); setze("vorteil", euro(Math.abs(vorteil)));
      setze("fazit", vorteil > 0 ? "Die Beratung bringt in diesem Beispiel " + euro(vorteil) + " mehr, als sie kostet."
        : (mehr > 0 ? "Der höhere Zuschuss deckt das Honorar in diesem Beispiel nicht ganz." : "Bei diesen Angaben erhöht der Fahrplan den Zuschuss nicht.") + " Er hilft dann vor allem bei Reihenfolge und Planung.");
      $("#m-summe").textContent = euro(mit + plan + heizung); $("#m-vorteil").textContent = euro(Math.abs(vorteil));
      $("#m-name").textContent = vorteil >= 0 ? "Vorteil Beratung" : "Anteil Beratung";
      var kosten = summe + wert("planung") + wert("heizung") + honorar;
      $(".rest", bonus).textContent = "Von " + euro(kosten) + " Gesamtkosten bleiben mit Beratung " + euro(kosten - mit - plan - heizung - beratung) + " bei Ihnen.";
    };
    bonus.addEventListener("input", rechneBonus);
    bonus.addEventListener("submit", function (e) { e.preventDefault(); });
    rechneBonus();
  }

  /* Energieausweis: Checkliste der Unterlagen, bleibt nur auf dieser Seite */
  var check = $("#checkliste");
  if (check) {
    $(".art", check).hidden = $("#check-stand").hidden = false;
    var zaehle = function () {
      var art = $("[name='art']:checked", check).value, alle = 0, da = 0;
      $$("[data-art]", check).forEach(function (li) {
        li.hidden = li.dataset.art !== "beide" && li.dataset.art !== art;
        if (!li.hidden) { alle++; if ($("input", li).checked) da++; }
      });
      $("#check-stand").textContent = da === alle ? "Alles beisammen. Sie können einen Ausweis-Tag anfragen." : da + " von " + alle + " Punkten sind da.";
      $("#check-stand").classList.toggle("fertig", da === alle);
    };
    check.addEventListener("change", zaehle);
    check.addEventListener("submit", function (e) { e.preventDefault(); });
    zaehle();
  }

})();
