/* ============================================================
   Ingenieurbüro Meyer · Energieberatung – Vanilla-JS, keine Abhängigkeiten
   1) Mobile Navigation + Leistungen-Dropdown
   2) Zielgruppen-Schalter („Für wen“)
   3) Förderrechner (BAFA Energieberatung Wohngebäude)
   4) Scroll-Reveal-Fallback für Browser ohne scroll-driven animations
   ============================================================ */
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  /* ---------- 1) Navigation ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".site-nav");
  var subItems = document.querySelectorAll(".site-nav .has-sub");

  function closeNav() {
    document.body.classList.remove("nav-open");
    if (toggle) { toggle.setAttribute("aria-expanded", "false"); toggle.setAttribute("aria-label", "Menü öffnen"); }
  }
  function closeSubs(except) {
    subItems.forEach(function (li) {
      if (li !== except) { li.classList.remove("is-open"); li.querySelector("button").setAttribute("aria-expanded", "false"); }
    });
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
    });
    nav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeNav); });
  }

  subItems.forEach(function (li) {
    var btn = li.querySelector("button");
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      // Auf Hover-Geräten ist das Menü beim Klick meist schon per Hover offen:
      // Mausklick hält es offen, Tastatur (e.detail === 0) und Touch toggeln.
      var hoverable = window.matchMedia("(hover: hover)").matches && window.innerWidth > 960;
      var open = (hoverable && e.detail > 0) ? true : !li.classList.contains("is-open");
      li.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
      closeSubs(li);
    });
    // Desktop: beim Hovern öffnen, beim Verlassen schließen
    li.addEventListener("mouseenter", function () { if (window.innerWidth > 960) { li.classList.add("is-open"); btn.setAttribute("aria-expanded", "true"); } });
    li.addEventListener("mouseleave", function () { if (window.innerWidth > 960) { li.classList.remove("is-open"); btn.setAttribute("aria-expanded", "false"); } });
  });
  document.addEventListener("click", function () { closeSubs(null); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeSubs(null);
      if (document.body.classList.contains("nav-open")) { closeNav(); toggle.focus(); }
    }
  });

  /* ---------- 2) Zielgruppen-Schalter ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.segments [role="tab"]'));
  function activate(tab, focus) {
    tabs.forEach(function (t) {
      var selected = t === tab;
      t.setAttribute("aria-selected", String(selected));
      t.tabIndex = selected ? 0 : -1;
      var panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) { panel.hidden = !selected; }
    });
    if (focus) { tab.focus(); }
  }
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () { activate(tab); });
    tab.addEventListener("keydown", function (e) {
      var i = tabs.indexOf(tab);
      if (e.key === "ArrowRight") { activate(tabs[(i + 1) % tabs.length], true); }
      if (e.key === "ArrowLeft") { activate(tabs[(i - 1 + tabs.length) % tabs.length], true); }
    });
  });

  /* ---------- 3) Förderrechner ---------- */
  var type = document.getElementById("calc-type");
  var fee = document.getElementById("calc-fee");
  if (type && fee) {
    var euro = function (n) { return n.toLocaleString("de-DE") + " €"; };
    var update = function () {
      var honorar = Number(fee.value);
      var cap = Number(type.options[type.selectedIndex].dataset.cap);
      var zuschuss = Math.min(Math.round(honorar * 0.5), cap);
      document.getElementById("calc-fee-out").textContent = euro(honorar);
      document.getElementById("calc-fee-dd").textContent = euro(honorar);
      document.getElementById("calc-grant").textContent = euro(zuschuss);
      document.getElementById("calc-grant-dd").textContent = "− " + euro(zuschuss);
      document.getElementById("calc-own").textContent = euro(honorar - zuschuss);
    };
    type.addEventListener("change", update);
    fee.addEventListener("input", update);
    update();
  }

  /* ---------- Energieausweis-Finder ---------- */
  var ff = document.getElementById("finder-form");
  if (ff) {
    var out = function (title, text) {
      document.getElementById("finder-title").textContent = title;
      document.getElementById("finder-text").textContent = text;
    };
    var evalFinder = function () {
      var typ = document.getElementById("f-typ").value;
      var we = document.getElementById("f-we").value;
      var bj = document.getElementById("f-bj").value;
      var zweck = document.getElementById("f-zweck").value;
      document.getElementById("f-we").closest(".field").hidden = typ !== "wohn";
      if (bj === "neubau") {
        out("Bedarfsausweis – vorgeschrieben", "Für Neubauten wird der Energieausweis immer auf Basis des berechneten Bedarfs ausgestellt – er gehört zu den Nachweisen nach Gebäudeenergiegesetz. Wir erstellen ihn im Rahmen der Fachplanung.");
      } else if (typ === "wohn" && we === "klein" && bj === "alt") {
        out("Bedarfsausweis – vorgeschrieben", "Für Wohngebäude mit bis zu vier Wohneinheiten und Bauantrag vor November 1977 ist der Bedarfsausweis Pflicht – es sei denn, das Gebäude wurde nachweislich auf den Stand der Wärmeschutzverordnung 1977 saniert.");
      } else if (zweck === "sanierung") {
        out("Besser: Sanierungsfahrplan statt Ausweis", "Wenn Sie ohnehin sanieren wollen, ist der individuelle Sanierungsfahrplan die sinnvollere Investition: Er enthält die energetische Bewertung des Gebäudes, wird mit 50 % bezuschusst und bringt 5 Prozentpunkte mehr Förderung auf die Maßnahmen.");
      } else if (zweck === "verkauf") {
        out("Beide zulässig – wir empfehlen den Bedarfsausweis", "Sie dürfen zwischen Verbrauchs- und Bedarfsausweis wählen. Beim Verkauf lohnt sich der Bedarfsausweis: Er bewertet das Gebäude unabhängig vom Verhalten der Vorbesitzer und ist für Käufer die belastbarere Grundlage.");
      } else {
        out("Beide zulässig – Verbrauchsausweis reicht meist", "Für die Vermietung ist der Verbrauchsausweis in der Regel ausreichend und günstiger. Voraussetzung sind die Verbrauchsdaten der letzten drei Jahre. Fehlen sie, erstellen wir den Bedarfsausweis.");
      }
    };
    ff.querySelectorAll("select").forEach(function (sel) { sel.addEventListener("change", evalFinder); });
    evalFinder();
  }
  /* ---------- Scroll-Reveals, Ringe, Zähler ---------- */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Versteckter Tab (z. B. im Hintergrund geöffnet): Übergänge würden dort pausieren – dann sofort zeigen
  if (document.hidden) { document.documentElement.classList.add("no-anim"); }
  var animEls = document.querySelectorAll(".rv, .rv-stagger, .gauge, .foerder-ring, .steps3, [data-count]");
  var fmt = function (n, dec) { return n.toLocaleString("de-DE", { minimumFractionDigits: dec, maximumFractionDigits: dec }); };
  var countUp = function (el) {
    var raw = String(el.dataset.count);                       // "1.300" = Tausenderpunkt, "1,2" = Dezimalkomma
    var target = parseFloat(raw.replace(/[.]/g, "").replace(",", "."));
    var dec = (raw.split(",")[1] || "").length;
    var prefix = el.dataset.prefix || "", suffix = el.dataset.suffix || "";
    if (reduce || document.hidden) { el.textContent = prefix + fmt(target, dec) + suffix; return; }
    var start = null, dur = 1400;
    var step = function (ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + fmt(target * eased, dec) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (animEls.length) {
    if (reduce || !("IntersectionObserver" in window)) {
      animEls.forEach(function (el) { el.classList.add("in"); if (el.dataset.count !== undefined) countUp(el); });
    } else {
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.classList.add("in");
          if (e.target.dataset.count !== undefined) countUp(e.target);
          obs.unobserve(e.target);
        });
      }, { threshold: 0.06, rootMargin: "0px 0px -48px 0px" });
      animEls.forEach(function (el) { obs.observe(el); });
    }
  }
})();
