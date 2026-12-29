/* Drehbares 3D-Haus der Startseite und der Unterseiten. Eigener kleiner WebGL-Zeichner, keine Abhängigkeiten.
   Maße in Metern, abgeleitet aus dem gezeichneten Schnitt (40 Zeichenpunkte = 1 m).
   Bis das Modell bereit ist und falls es nicht läuft, steht an derselben Stelle ein Standbild der gleichen Szene.
   Nach Änderungen an Modell, Licht oder Startansicht (GANZ): node _dev/standbild.mjs, danach node _dev/build.mjs */
/* Erst nach dem ersten Bildaufbau rechnen, damit Text und Standbild nicht warten müssen */
requestAnimationFrame(function () { setTimeout(function () {
  "use strict";
  var buehne = document.querySelector(".buehne"), box = buehne && buehne.querySelector(".zeichnung");
  if (!box) return;
  var gewaehlt = box.dataset.start, tipp = box.querySelector(".tipp"), standbild = box.querySelector(".standbild img");
  /* Ohne 3D: Das Standbild bleibt und zeigt das gewählte Bauteil hervorgehoben */
  function nurBild() {
    var zeigen = function (id) { standbild.removeAttribute("srcset"); standbild.src = standbild.dataset.ordner + "haus-" + (id || "ganz") + ".webp"; };
    buehne.classList.remove("drei-d", "nah"); buehne.classList.add("nur-bild");
    tipp.textContent = "Bauteil antippen für eine kurze Info";
    buehne.addEventListener("teil", function (e) { zeigen(e.detail); }); buehne.addEventListener("ganz", function () { zeigen(box.dataset.start); });
    var an = box.querySelector(".punkt.an"); if (an) zeigen(an.dataset.teil);
  }
  var canvas = document.createElement("canvas");
  var gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) { nurBild(); return; }

  var RUHIG = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var TEILE = ["", "dach", "pv", "fenster", "wand", "heizung", "keller", "zaehler"];

  /* ---------- Modell ---------- */
  var F = {
    tanne: "#2c3638", putz: "#f5f4f0", warm: "#efe7da", weiss: "#ffffff", dach: "#414c4f", holz: "#cfb799", hell: "#ece6da",
    modul: "#24343a", rahmen: "#b7c1c1", glas: "#bcd2d0", gras: "#b3cab0", erde: "#b0a99c", estrich: "#8d9995", kellerwand: "#dfe2df",
    rohr: "#b9733a", metall: "#e4ebea", dunkel: "#2f393b", stoff: "#2f6d58", stoff2: "#a3bdb0", laub: "#6f967f", laub2: "#86a98a", hecke: "#5f8870", stamm: "#8a7a66", weg: "#e2e5e2",
    asphalt: "#7b8587", unterbau: "#c4bfb4", bord: "#d3d7d5", bluete: "#e3b06b", reifen: "#262d2f", scheibe: "#4a5b5f"
  };
  var farbe = {};
  Object.keys(F).forEach(function (k) { farbe[k] = [1, 3, 5].map(function (i) { return parseInt(F[k].substr(i, 2), 16) / 255; }); });

  var fest = [], glas = [], linien = [], dreiecke = [];
  var ACHSE = {
    z: function (a, b, t) { return [a, b, t]; },
    y: function (a, b, t) { return [a, t, -b]; },
    x: function (a, b, t) { return [t, b, -a]; }
  };
  /* Zieht ein konvexes Vieleck entlang einer Achse. o: c Farbe oder Funktion(n), cut Farbe der Schnittfläche, m Muster, p Bauteil */
  function zieh(poly, t0, t1, o, achse) {
    var A = ACHSE[achse || "z"], n = poly.length, i, fl = 0, ziel = o.glas ? glas : fest, p = o.p || 0;
    for (i = 0; i < n; i++) { var q = poly[(i + 1) % n]; fl += poly[i][0] * q[1] - q[0] * poly[i][1]; }
    if (fl < 0) poly = poly.slice().reverse();
    function flaeche(pts, nn, c, m) {
      if (typeof c === "function") c = c(nn);
      c = farbe[c];
      for (var k = 1; k < pts.length - 1; k++) {
        [pts[0], pts[k], pts[k + 1]].forEach(function (v) { ziel.push(v[0], v[1], v[2], nn[0], nn[1], nn[2], c[0], c[1], c[2], m || 0, p); });
        if (!o.glas || p) dreiecke.push({ a: pts[0], b: pts[k], c: pts[k + 1], p: p, glas: !!o.glas });
      }
    }
    var vorn = poly.map(function (v) { return A(v[0], v[1], t1); }), hinten = poly.map(function (v) { return A(v[0], v[1], t0); });
    flaeche(vorn, A(0, 0, 1), o.cut || o.c, o.cut ? (o.cm || 0) : o.m);
    flaeche(hinten.slice().reverse(), A(0, 0, -1), o.c, o.m);
    for (i = 0; i < n; i++) {
      var j = (i + 1) % n, dx = poly[j][0] - poly[i][0], dy = poly[j][1] - poly[i][1], l = Math.hypot(dx, dy) || 1;
      flaeche([hinten[i], hinten[j], vorn[j], vorn[i]], A(dy / l, -dx / l, 0), o.c, o.m);
      if (!o.ohneLinie) { linie(vorn[i], vorn[j], p); linie(hinten[i], hinten[j], p); if (!o.rund) linie(hinten[i], vorn[i], p); }
    }
  }
  function linie(a, b, p) { linien.push(a[0], a[1], a[2], p || 0, b[0], b[1], b[2], p || 0); }
  function quader(x0, y0, z0, x1, y1, z1, o) { zieh([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, o); }
  function kreis(x, y, r, n) { var k = []; for (var i = 0; i < n; i++) k.push([x + r * Math.cos(i / n * 2 * Math.PI), y + r * Math.sin(i / n * 2 * Math.PI)]); return k; }
  function kanten(x0, y0, z0, x1, y1, z1, p) {
    [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].forEach(function (e, i, a) {
      var f = a[(i + 1) % 4];
      linie([e[0], y0, e[1]], [e[0], y1, e[1]], p); linie([e[0], y0, e[1]], [f[0], y0, f[1]], p); linie([e[0], y1, e[1]], [f[0], y1, f[1]], p);
    });
  }
  /* Wand mit Öffnungen. laengs "z": Wand entlang der Tiefe, "x": entlang der Breite. s = Dicke von/bis, u = Länge von/bis */
  function wand(laengs, s0, s1, u0, u1, y0, y1, loch, o) {
    var teil = function (a, b, c, d) {
      if (b - a < 0.001 || d - c < 0.001) return;
      if (laengs === "z") quader(s0, c, a, s1, d, b, Object.assign({}, o, b < u1 - 0.001 ? { cut: null } : {})); else quader(a, c, s0, b, d, s1, o);
    };
    var u = u0;
    loch.forEach(function (l) { teil(u, l[0], y0, y1); teil(l[0], l[1], y0, l[2]); teil(l[0], l[1], l[3], y1); u = l[1]; if (!l[4]) fenster(laengs, s0, s1, l); });
    teil(u, u1, y0, y1);
  }
  function fenster(laengs, s0, s1, l) {
    var m = (s0 + s1) / 2, r = 0.09, R = { c: "weiss", p: 3 }, G = { c: "glas", p: 3, glas: true, ohneLinie: true }, um = (l[0] + l[1]) / 2;
    var q = function (a, c, b, d, tief, o) { if (laengs === "z") quader(m - tief, c, a, m + tief, d, b, o); else quader(a, c, m - tief, b, d, m + tief, o); };
    q(l[0], l[2], l[1], l[2] + r, 0.09, R); q(l[0], l[3] - r, l[1], l[3], 0.09, R);
    q(l[0], l[2] + r, l[0] + r, l[3] - r, 0.09, R); q(l[1] - r, l[2] + r, l[1], l[3] - r, 0.09, R); q(um - 0.05, l[2] + r, um + 0.05, l[3] - r, 0.07, R);
    q(l[0] + r, l[2] + r, l[1] - r, l[3] - r, 0.02, G);
  }

  (function bauen() {
    var T = -8, W = 4.75, I = 4.35;
    /* Gelände mit Baugrube */
    var boden = { c: function (n) { return n[1] > 0.5 ? "gras" : "erde"; }, ohneLinie: true };
    var XL = -8.6, ZH = -13, GW = 9, FB = 10.5, XR = 14.6;
    quader(XL, -3.6, ZH, -W, 0, 0, boden); quader(W, -3.6, ZH, GW, 0, 0, boden);
    quader(-W, -3.6, ZH, W, 0, T, boden); quader(-W, -3.6, T, W, -3.2, 0, boden);
    kanten(XL, -3.6, ZH, XR, 0, 0);
    /* Gehweg, Bordstein und Straße mit Unterbau, vorn im Schnitt zu sehen */
    quader(GW, -3.6, ZH, XR, -0.75, 0, { c: "erde", ohneLinie: true });
    quader(GW, -0.75, ZH, FB, -0.1, 0, { c: "unterbau", ohneLinie: true }); quader(GW, -0.1, ZH, FB - 0.15, 0.02, 0, { c: "weg", m: 5 });
    quader(FB - 0.15, -0.3, ZH, FB, 0.04, 0, { c: "bord" });
    quader(FB, -0.75, ZH, XR, -0.32, 0, { c: "unterbau", ohneLinie: true }); quader(FB, -0.32, ZH, XR, -0.1, 0, { c: "asphalt" });
    for (var st = 0; st < 4; st++) quader(12.95, -0.1, -2.2 - st * 3.3, 13.07, -0.09, -0.7 - st * 3.3, { c: "weiss", ohneLinie: true });
    zieh(kreis(9.7, -1.25, 0.13, 14), -0.02, 0.03, { c: "rohr", rund: true }); zieh(kreis(10.15, -1.25, 0.13, 14), -0.02, 0.03, { c: "dunkel", rund: true });
    /* Weg von der Haustür zur Straße */
    quader(-2.5, 0, -9.9, -1.25, 0.03, T, { c: "weg", m: 5, ohneLinie: true }); quader(-1.25, 0, -9.9, GW, 0.03, -8.75, { c: "weg", m: 5, ohneLinie: true });
    /* Keller */
    var kw = { c: "kellerwand", cut: "estrich", ohneLinie: true };
    quader(-W, -3.2, T, W, -2.85, 0, { c: "kellerwand", cut: "estrich" });
    quader(-W, -2.85, T, -I, -0.4, 0, kw); quader(I, -2.85, T, W, -0.4, 0, kw); quader(-I, -2.85, T, I, -0.4, T + 0.4, kw);
    quader(-W, -0.4, T, W, 0, 0, { c: function (n) { return n[1] > 0.5 ? "holz" : "weiss"; }, cut: "tanne", p: 6 });
    /* Außenwände, je Geschoss ein Band */
    var seite = function (vz) { return { c: function (n) { return n[0] * vz < -0.5 ? "warm" : "putz"; }, cut: "tanne", cm: 4, p: 4, ohneLinie: true }; };
    [[0, 2.75, 0.95, 2.25], [2.75, 5.5, 3.8, 5.05]].forEach(function (g) {
      var l = [[-6.6, -5, g[2], g[3]], [-3, -1.4, g[2], g[3]]];
      wand("z", -W, -I, T, 0, g[0], g[1], l, seite(-1)); wand("z", I, W, T, 0, g[0], g[1], l, seite(1));
    });
    var hint = { c: function (n) { return n[2] > 0.5 ? "warm" : "putz"; }, p: 4, ohneLinie: true };
    wand("x", T, T + 0.4, -I, I, 0, 2.75, [[-2.35, -1.4, 0, 2.05, 1], [2.3, 3.95, 1, 2.3]], hint);
    wand("x", T, T + 0.4, -I, I, 2.75, 5.5, [[-3.7, -2.05, 3.8, 5.05], [2.3, 3.95, 3.8, 5.05]], hint);
    zieh([[-W, 5.45], [W, 5.45], [0, 9.42]], T, T + 0.4, { c: function (n) { return n[2] > 0.5 ? "hell" : "putz"; }, p: 4, ohneLinie: true });
    kanten(-W, 0, T, W, 5.5, 0, 4);
    quader(-2.35, 0, T + 0.12, -1.4, 2.05, T + 0.2, { c: "tanne" }); quader(-1.6, 0.95, T + 0.06, -1.52, 1.1, T + 0.12, { c: "metall" });
    quader(-2.6, 2.3, T - 0.8, -1.15, 2.38, T, { c: "tanne" }); quader(-2.45, 0, T - 0.6, -1.3, 0.14, T, { c: "kellerwand" });
    /* Decken und Innenwände */
    quader(-I, 2.65, T + 0.4, I, 2.85, 0, { c: function (n) { return n[1] > 0.5 ? "holz" : "weiss"; }, cut: "tanne" });
    quader(-I, 5.42, T + 0.4, I, 5.55, 0, { c: function (n) { return n[1] > 0.5 ? "hell" : "weiss"; }, cut: "tanne" });
    var iw = { c: "warm", cut: "tanne", ohneLinie: true };
    wand("z", -0.92, -0.78, T + 0.4, 0, 0, 2.65, [[-5.4, -4.4, 0, 2.05, 1]], iw); wand("z", -0.07, 0.07, T + 0.4, 0, 2.85, 5.42, [[-5.4, -4.4, 2.85, 4.9, 1]], iw);
    /* Dach mit Kamin */
    var d = { c: function (n) { return n[1] > 0 ? "dach" : "hell"; }, cut: "tanne", m: 1, p: 1 };
    zieh([[-5.5, 5.2], [-5.25, 4.9], [0, 9.3], [0, 9.8]], -8.5, 0, d); zieh([[5.5, 5.2], [5.25, 4.9], [0, 9.3], [0, 9.8]], -8.5, 0, d);
    quader(-2.2, 7.4, -6.4, -1.5, 9.9, -5.7, { c: "kellerwand" }); quader(-2.3, 9.9, -6.5, -1.4, 10.02, -5.6, { c: "tanne" });
    /* 16 Module, parallel zur Dachfläche */
    var ex = 5.5 / 7.17, ey = -4.6 / 7.17, nx = -ey, ny = ex;
    for (var i = 0; i < 4; i++) for (var k = 0; k < 4; k++) {
      var s = 1.05 + i * 1.12, e = s + 1.05, z = -7.9 + k * 1.86, P = function (w, h) { return [w * ex + h * nx, 9.8 + w * ey + h * ny]; };
      zieh([P(s, 0.1), P(e, 0.1), P(e, 0.19), P(s, 0.19)], z, z + 1.78, { c: function (n) { return n[1] > 0.5 ? "modul" : "rahmen"; }, m: 2, p: 2 });
    }
    /* Speicher im Keller */
    quader(-3.7, -2.75, T + 0.4, -2.9, -1.15, T + 0.75, { c: "weiss", p: 2 }); quader(-3.55, -1.45, T + 0.75, -3.05, -1.35, T + 0.77, { c: "stoff", p: 2, ohneLinie: true });
    /* Zählerschrank an der linken Kellerwand: Gehäuse, zwei Zähler, Sicherungsreihe, Hausanschluss, Leitungen */
    var zs = 7, xz = -I + 0.3;
    quader(-I, -2.3, -2.15, xz, -0.85, -0.75, { c: "metall", p: zs });
    [-2.03, -1.38].forEach(function (z) {
      quader(xz, -1.55, z, xz + 0.05, -0.97, z + 0.5, { c: "weiss", p: zs });
      quader(xz + 0.05, -1.2, z + 0.1, xz + 0.07, -1.07, z + 0.4, { c: "dunkel", p: zs, ohneLinie: true });
      for (var i = 0; i < 5; i++) quader(xz, -2.1, z + 0.01 + i * 0.1, xz + 0.06, -1.78, z + 0.08 + i * 0.1, { c: i ? "weiss" : "stoff", p: zs });
    });
    quader(-I, -2.5, -3.3, -I + 0.2, -1.9, -2.8, { c: "dunkel", p: zs });
    quader(-I, -2.24, -2.8, -I + 0.07, -2.16, -2.15, { c: "rohr", p: zs, ohneLinie: true });
    quader(-I, -0.85, -1.5, -I + 0.07, -0.4, -1.42, { c: "rohr", p: zs, ohneLinie: true });
    /* Wärmepumpe, Pufferspeicher, Leitungen, Heizkörper */
    var h = 5;
    quader(5.8, 0, -3.5, 7.5, 0.12, -2.5, { c: "kellerwand" }); quader(5.9, 0.12, -3.4, 7.4, 1.5, -2.6, { c: "metall", p: h });
    zieh(kreis(6.5, 0.8, 0.52, 28), -2.6, -2.55, { c: "dunkel", p: h, rund: true });
    for (var b = 0; b < 5; b++) {
      var w0 = b / 5 * 2 * Math.PI, w1 = w0 + 0.7;
      zieh([[6.5, 0.8], [6.5 + 0.44 * Math.cos(w0), 0.8 + 0.44 * Math.sin(w0)], [6.5 + 0.44 * Math.cos(w1), 0.8 + 0.44 * Math.sin(w1)]], -2.55, -2.53, { c: "metall", p: h, ohneLinie: true });
    }
    zieh(kreis(6.5, 0.8, 0.09, 12), -2.55, -2.5, { c: "weiss", p: h, rund: true });
    zieh(kreis(3.1, 3.2, 0.55, 28), -2.85, -0.85, { c: "metall", p: h, rund: true }, "y");
    var rohr = function (x0, y0, z0, x1, y1, z1) { var r = 0.045; quader(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.min(z0, z1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, Math.max(z0, z1) + r, { c: "rohr", p: h, ohneLinie: true }); };
    var zr = T + 0.5;
    rohr(3.6, -1.3, -3.2, 5.6, -1.3, -3.2); rohr(5.6, -1.3, -3.2, 5.6, 0.4, -3.2); rohr(5.6, 0.4, -3.2, 5.9, 0.4, -3.2);
    rohr(3.1, -0.85, -3.2, 3.1, -0.6, -3.2); rohr(3.1, -0.6, -3.2, 3.1, -0.6, zr); rohr(3.1, -0.6, zr, 2.1, -0.6, zr); rohr(2.1, -0.6, zr, 2.1, 3.05, zr);
    rohr(2.1, 0.3, zr, 2.5, 0.3, zr); rohr(2.1, 3.05, zr, 2.5, 3.05, zr); rohr(2.1, 3.05, zr, -2.2, 3.05, zr);
    [[2.5, 0.2], [2.5, 2.98], [-3.5, 2.98]].forEach(function (r) {
      for (var i = 0; i < 9; i++) quader(r[0] + i * 0.145, r[1], T + 0.42, r[0] + i * 0.145 + 0.11, r[1] + 0.6, T + 0.56, { c: "weiss", p: h });
    });
    /* Einrichtung, bewusst schlicht */
    quader(1.1, 0.02, -5.8, 3.6, 0.04, -2.6, { c: "stoff2", ohneLinie: true });
    quader(3.3, 0.04, -5.4, 4.2, 0.5, -3.1, { c: "stoff" }); quader(4, 0.5, -5.4, 4.25, 0.95, -3.1, { c: "stoff" });
    quader(1.7, 0.4, -4.8, 2.6, 0.48, -3.7, { c: "holz" }); quader(1.8, 0.04, -4.7, 1.88, 0.4, -4.62, { c: "holz" }); quader(2.42, 0.04, -3.88, 2.5, 0.4, -3.8, { c: "holz" });
    quader(-4.33, 0, -7, -3.7, 0.9, -3.6, { c: "weiss" }); quader(-4.33, 0.9, -7, -3.65, 0.96, -3.6, { c: "holz" });
    quader(-2.7, 0.72, -3.4, -1.5, 0.8, -1.6, { c: "holz" }); [[-2.65, -3.35], [-1.63, -3.35], [-2.65, -1.73], [-1.63, -1.73]].forEach(function (t) { quader(t[0], 0, t[1], t[0] + 0.08, 0.72, t[1] + 0.08, { c: "holz", ohneLinie: true }); });
    quader(-4.3, 2.85, -5, -2.1, 3.15, -3.1, { c: "holz" }); quader(-4.25, 3.15, -4.95, -2.15, 3.38, -3.15, { c: "weiss" }); quader(-3.6, 3.38, -4.97, -2.13, 3.42, -3.13, { c: "stoff2" });
    quader(3.6, 3.55, -5.6, 4.3, 3.62, -3.4, { c: "holz" }); quader(3.65, 2.85, -5.55, 4.25, 3.55, -5.45, { c: "holz" }); quader(3.65, 2.85, -3.55, 4.25, 3.55, -3.45, { c: "holz" });
    /* Garten: Hecken, Bäume, Sträucher, Sitzplatz */
    var hk = { c: "hecke" };
    quader(8.45, 0, -8.5, 8.9, 0.75, -0.25, hk); quader(8.45, 0, ZH + 0.1, 8.9, 0.75, -10.15, hk);
    quader(XL + 0.1, 0, ZH + 0.1, 8.45, 1.1, ZH + 0.6, hk); quader(XL + 0.1, 0, ZH + 0.6, XL + 0.55, 1.1, -0.25, hk);
    [[6.6, -11.3, 1.25], [2.6, -11.6, 0.85], [-6.5, -10.8, 1.3]].forEach(function (t) {
      var g = t[2]; zieh(kreis(t[0], -t[1], 0.11 * g, 8), 0, 1.5 * g, { c: "stamm", ohneLinie: true }, "y");
      kugel(t[0], 2.35 * g, t[1], 1.1 * g, "laub", 1); kugel(t[0] + 0.62 * g, 1.95 * g, t[1] + 0.35 * g, 0.72 * g, "laub", 1); kugel(t[0] - 0.6 * g, 2 * g, t[1] + 0.3 * g, 0.68 * g, "laub2", 1);
    });
    [[5.35, -7.4, 0.42], [5.4, -6.55, 0.34], [5.35, -5.75, 0.4], [-5.35, -7.5, 0.4], [-5.3, -6.7, 0.32], [-7.6, -0.75, 0.36], [7.95, -0.6, 0.34], [7.95, -11.9, 0.45]].forEach(function (t, i) {
      kugel(t[0], t[2] * 0.8, t[1], t[2], i % 2 ? "laub2" : "laub");
      if (i % 2) for (var k = 0; k < 5; k++) kugel(t[0] + Math.sin(k * 1.26) * t[2] * 0.75, t[2] * 1.35 + (k % 2) * 0.1, t[1] + Math.cos(k * 1.26) * t[2] * 0.75, 0.075, "bluete");
    });
    quader(-7.9, 0, -5.6, -5.5, 0.04, -2.6, { c: "weg", m: 5 });
    quader(-7.1, 0.68, -4.7, -6.2, 0.74, -3.5, { c: "holz" }); quader(-6.72, 0.04, -4.18, -6.58, 0.68, -4.02, { c: "dunkel", ohneLinie: true });
    [[-5.2, 1], [-3.3, -1]].forEach(function (s) { quader(-7.05, 0.4, s[0], -6.25, 0.46, s[0] + 0.42, { c: "holz" }); [-7, -6.36].forEach(function (x) { quader(x, 0.04, s[0] + 0.17, x + 0.06, 0.4, s[0] + 0.25, { c: "dunkel", ohneLinie: true }); }); });
    /* Straßenlaterne und Briefkasten */
    zieh(kreis(9.3, 6.4, 0.06, 8), 0, 4.6, { c: "tanne", ohneLinie: true }, "y"); quader(9.24, 4.54, -6.45, 10.4, 4.62, -6.35, { c: "tanne", ohneLinie: true }); quader(9.95, 4.46, -6.5, 10.5, 4.54, -6.3, { c: "weiss" });
    quader(8.55, 0.03, -8.72, 8.63, 1.05, -8.64, { c: "tanne", ohneLinie: true }); quader(8.4, 1, -8.84, 8.8, 1.38, -8.54, { c: "stoff" });
    /* Auto am Straßenrand, Längsschnitt entlang der Fahrbahn: a = -z */
    var au = function (z0, x0) {
      var P = function (l) { return l.map(function (v) { return [v[0] - z0, v[1] - 0.1]; }); }, x1 = x0 + 1.72;
      zieh(P([[0.05, 0.3], [4.05, 0.3], [4.12, 0.55], [4, 0.82], [0.12, 0.9], [0, 0.6]]), x0, x1, { c: "stoff" }, "x");
      zieh(P([[0.35, 0.88], [3.1, 0.83], [2.35, 1.4], [0.85, 1.43]]), x0 + 0.1, x1 - 0.1, { c: "scheibe" }, "x");
      zieh(P([[0.82, 1.42], [2.38, 1.39], [2.2, 1.48], [1, 1.5]]), x0 + 0.12, x1 - 0.12, { c: "stoff" }, "x");
      zieh(P([[1.62, 0.86], [1.74, 0.86], [1.74, 1.42], [1.62, 1.42]]), x0 + 0.09, x1 - 0.09, { c: "stoff", ohneLinie: true }, "x");
      [0.82, 3.28].forEach(function (a) {
        zieh(kreis(a - z0, 0.21, 0.31, 18), x0 - 0.03, x1 + 0.03, { c: "reifen", rund: true }, "x"); zieh(kreis(a - z0, 0.21, 0.17, 14), x0 - 0.045, x1 + 0.045, { c: "metall", rund: true, ohneLinie: true }, "x");
      });
      quader(x0 + 0.12, 0.52, z0 - 0.1, x0 + 0.5, 0.64, z0 + 0.01, { c: "bluete", ohneLinie: true }); quader(x1 - 0.5, 0.52, z0 - 0.1, x1 - 0.12, 0.64, z0 + 0.01, { c: "bluete", ohneLinie: true });
    };
    au(-1.7, 10.75);
    /* Nur große Kronen verdecken Schilder, kleine Sträucher nicht */
    function kugel(x, y, z, r, fa, gross) {
      var N = r < 0.1 ? 5 : gross ? 12 : 9, M = r < 0.1 ? 3 : gross ? 8 : 6, c = farbe[fa], v = function (i, j) { var a = i / N * 2 * Math.PI, b = j / M * Math.PI; return [Math.sin(b) * Math.sin(a), Math.cos(b), Math.sin(b) * Math.cos(a)]; };
      for (var i = 0; i < N; i++) for (var j = 0; j < M; j++) {
        var q = [v(i, j), v(i, j + 1), v(i + 1, j + 1), v(i + 1, j)];
        [[0, 1, 2], [0, 2, 3]].forEach(function (d) {
          var P = d.map(function (e) { var n = q[e]; return [x + n[0] * r, y + n[1] * r * 1.15, z + n[2] * r]; });
          d.forEach(function (e, k) { fest.push(P[k][0], P[k][1], P[k][2], q[e][0], q[e][1], q[e][2], c[0], c[1], c[2], 0, 0); });
          if (gross) dreiecke.push({ a: P[0], b: P[1], c: P[2], p: 0 });
        });
      }
    }
  })();

  /* ---------- Rechnen ---------- */
  function mal(a, b) { var r = new Float32Array(16); for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) for (var k = 0; k < 4; k++) r[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return r; }
  function minus(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function kreuz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function punkt(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; }
  function blick(auge, ziel) {
    var z = norm(minus(auge, ziel)), x = norm(kreuz([0, 1, 0], z)), y = kreuz(z, x);
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -punkt(x, auge), -punkt(y, auge), -punkt(z, auge), 1]);
  }
  /* Erster Treffer eines Strahls: {t, p} */
  function strahl(o, d, max, mitGlas) {
    var best = null, tm = max || 1e9;
    for (var i = 0; i < dreiecke.length; i++) {
      var D = dreiecke[i]; if (D.glas && !mitGlas) continue;
      var e1 = minus(D.b, D.a), e2 = minus(D.c, D.a), h = kreuz(d, e2), a = punkt(e1, h); if (a < 1e-7) continue;
      var s = minus(o, D.a), u = punkt(s, h) / a; if (u < 0 || u > 1) continue;
      var q = kreuz(s, e1), v = punkt(d, q) / a; if (v < 0 || u + v > 1) continue;
      var t = punkt(e2, q) / a; if (t > 0.05 && t < tm) { tm = t; best = { t: t, p: D.p }; }
    }
    return best;
  }

  /* ---------- Zeichnen ---------- */
  function programm(v, f) {
    var p = gl.createProgram();
    [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (s) {
      var o = gl.createShader(s[0]); gl.shaderSource(o, "#version 300 es\nprecision highp float;\n" + s[1]); gl.compileShader(o); gl.attachShader(p, o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(o));
    });
    ["ort", "nor", "far", "art"].forEach(function (n, i) { gl.bindAttribLocation(p, i, n); });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return { p: p, u: function (n) { return gl.getUniformLocation(p, n); } };
  }
  function puffer(daten, teile) {
    var vao = gl.createVertexArray(), summe = teile.reduce(function (a, b) { return a + b[1]; }, 0), off = 0;
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(daten), gl.STATIC_DRAW);
    teile.forEach(function (t) { gl.enableVertexAttribArray(t[0]); gl.vertexAttribPointer(t[0], t[1], gl.FLOAT, false, summe * 4, off * 4); off += t[1]; });
    return { vao: vao, n: daten.length / summe };
  }
  var haupt, strich, tiefe, B, SONNE = norm([0.62, 0.8, 0.72]), licht, GR = 2048, schattenTex;
  try {
    haupt = programm(
      "in vec3 ort,nor,far;in vec2 art;uniform mat4 vp,lv;out vec3 n,c,w;out vec4 s;flat out int m,p;void main(){n=nor;c=far;w=ort;m=int(art.x+.5);p=int(art.y+.5);s=lv*vec4(ort+nor*.04,1.);gl_Position=vp*vec4(ort,1.);}",
      "in vec3 n,c,w;in vec4 s;flat in int m,p;uniform highp sampler2DShadow st;uniform vec3 sonne,auge;uniform float hi[8],alpha;out vec4 o;" +
      "float fuge(float x,float b){float f=abs(fract(x)-.5),a=fwidth(x);return smoothstep(.5-b-a,.5-b+a,f)*clamp(.35/max(a,.001),0.,1.);}" +
      "void main(){vec3 k=c;vec3 N=normalize(n);" +
      "if(m==1&&N.y>.3){k*=1.-.3*fuge(w.y*4.2,.06);k*=1.-.12*fuge(w.z*3.2+floor(w.y*4.2)*.5,.04);}" +
      "if(m==2&&N.y>.5){k=mix(k,vec3(.55,.72,.8),.4*max(fuge(w.z*5.4,.03),fuge(w.y*8.4,.05)));}" +
      "if(m==5&&N.y>.5){k*=1.-.13*max(fuge(w.x*1.6,.03),fuge(w.z*1.6,.03));}" +
      "if(m==4){float r=floor(w.y*4.);k=mix(k,vec3(.62,.67,.67),.55*max(fuge(w.y*4.,.05),fuge(w.x*3.+r*.5,.04)));}" +
      "vec3 q=s.xyz/s.w*.5+.5;float sch=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)sch+=texture(st,vec3(q.xy+vec2(i,j)/" + GR + ".*1.3,q.z-.0012));sch/=9.;" +
      "float d=max(dot(N,sonne),0.)*sch;float h=p>0?hi[p]:0.;if(alpha<1.)h*=.2;k=mix(k,vec3(0.824,0.573,0.29)*(.82+.3*dot(k,vec3(.33))),h*.82);" +
      "vec3 e=k*(vec3(.77,.78,.8)+.08*N.y+vec3(.33,.31,.27)*d);" +
      "if(alpha<1.){float g=pow(1.-abs(dot(normalize(auge-w),N)),3.);float a=mix(alpha,.85,max(g,h*.7));o=vec4(e*a,a);}else{if(m==2&&N.y>.5){vec3 r=reflect(-sonne,N);e+=.22*pow(max(dot(r,normalize(auge-w)),0.),18.);}o=vec4(e,1.);}}");
    strich = programm("in vec3 ort;in vec2 art;uniform mat4 vp;uniform vec3 auge;uniform float hi[8];out float h;void main(){h=art.x>.5?hi[int(art.x+.5)]:0.;gl_Position=vp*vec4(mix(ort,auge,.0012),1.);}",
      "in float h;out vec4 o;void main(){float a=mix(.42,.75,h);o=vec4(vec3(0.122,0.153,0.161)*a,a);}");
    tiefe = programm("in vec3 ort;uniform mat4 vp;void main(){gl_Position=vp*vec4(ort,1.);}", "void main(){}");
    var L = [[0, 3], [1, 3], [2, 3], [3, 2]];
    /* Linien nutzen von "art" nur den ersten Wert */
    B = { fest: puffer(fest, L), glas: puffer(glas, L), linien: puffer(linien, [[0, 3], [3, 1]]) };
    /* Schatten einmal berechnen: Haus und Sonne stehen still */
    licht = mal(new Float32Array([1 / 16, 0, 0, 0, 0, 1 / 16, 0, 0, 0, 0, -1 / 28, 0, 0, 0, -1, 1]), blick([SONNE[0] * 28 + 3, SONNE[1] * 28 + 2, SONNE[2] * 28 - 6], [3, 2, -6]));
    schattenTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, schattenTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, GR, GR, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
    var fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, schattenTex, 0);
    gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    gl.viewport(0, 0, GR, GR); gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(tiefe.p); gl.uniformMatrix4fv(tiefe.u("vp"), false, licht);
    gl.bindVertexArray(B.fest.vao); gl.drawArrays(gl.TRIANGLES, 0, B.fest.n); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  } catch (e) { nurBild(); return; }

  /* ---------- Kamera ---------- */
  var TAN = Math.tan(12 * Math.PI / 180);
  var GANZ = { t: [2.2, 2.75, -4.6], yaw: 0.5, pitch: 0.3, d: 43 };
  var ANSICHT = {
    dach: { t: [-2.4, 7.2, -3.8], yaw: -0.72, pitch: 0.46, d: 23 },
    pv: { t: [2.7, 7.3, -4], yaw: 0.9, pitch: 0.58, d: 22 },
    fenster: { t: [3, 4.1, -7.6], yaw: -0.1, pitch: 0.05, d: 11.5 },
    wand: { t: [-4.4, 2.5, -1], yaw: -0.62, pitch: 0.14, d: 16 },
    heizung: { t: [6.3, 0.6, -3], yaw: 0.42, pitch: 0.2, d: 14 },
    keller: { t: [0, -1.2, -2], yaw: 0.16, pitch: 0.03, d: 21 },
    zaehler: { t: [-4, -1.6, -1.8], yaw: 0.98, pitch: 0.1, d: 9.5 }
  };
  /* Schildpositionen: die erste sichtbare gilt */
  var SCHILD = {
    dach: [[-2.9, 7.45, -1.2], [-3.1, 7.02, 0.06], [-2.9, 7.45, -6.5]], pv: [[2.6, 7.9, -2.4], [2.6, 7.9, -6.4]],
    fenster: [[3.12, 5.2, -7.5], [4.9, 4.4, -5.8], [-4.9, 4.4, -2.2], [-2.9, 4.4, -8.15]],
    wand: [[-4.55, 2.75, 0.06], [4.85, 2.7, -4], [-4.85, 2.7, -4], [0.4, 2.6, -8.1]],
    heizung: [[6.65, 1.95, -3]], keller: [[3.7, -0.2, 0.06]],
    zaehler: [[-4.05, -2.62, -1.2], [-3.95, -1.3, -1.45]]
  };
  var kam = kopie(GANZ), soll = null, flug = null, hi = new Float32Array(8), schwebt = "";
  var auge = [0, 0, 1], VP, breite = 1, hoehe = 1, bx = 0, by = 0, links = 0, oben = 0, unten = 70, ox = 0, oy = 0, mitte = 0, hoch = 0, platzKarte = 0, laeuft = false, vorher = 0, bereit = false;
  function kopie(k) { return { t: k.t.slice(), yaw: k.yaw, pitch: k.pitch, d: k.d }; }

  function fliege(z, dauer) {
    z = kopie(z); soll = null;
    z.yaw += Math.round((kam.yaw - z.yaw) / (2 * Math.PI)) * 2 * Math.PI;
    if (RUHIG) { kam = z; flug = null; } else flug = { von: kopie(kam), nach: z, start: performance.now(), dauer: dauer || 1300 };
    knopfGanz.hidden = Math.abs(z.d - GANZ.d) < 1; buehne.classList.toggle("nah", !knopfGanz.hidden); anstossen();
  }
  function anstossen() { if (bereit && !laeuft) { laeuft = true; vorher = performance.now(); requestAnimationFrame(bild); } }

  function bild(jetzt) {
    var dt = Math.min(0.05, Math.max(0.001, (jetzt - vorher) / 1000)), weiter = false, i; vorher = jetzt;
    if (flug) {
      var x = Math.min(1, Math.max(0, (jetzt - flug.start) / flug.dauer)), e = x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, a = flug.von, b = flug.nach;
      var m = function (p, q) { return p + (q - p) * e; };
      kam = { t: [m(a.t[0], b.t[0]), m(a.t[1], b.t[1]), m(a.t[2], b.t[2])], yaw: m(a.yaw, b.yaw), pitch: m(a.pitch, b.pitch), d: Math.exp(m(Math.log(a.d), Math.log(b.d))) + Math.sin(Math.PI * e) * (a.d < 30 && b.d < 30 ? 9 : 0) };
      if (x < 1) weiter = true; else { kam = kopie(b); flug = null; }
    } else if (soll) {
      var f = RUHIG ? 1 : 1 - Math.exp(-dt * 14); kam.yaw += (soll.yaw - kam.yaw) * f; kam.pitch += (soll.pitch - kam.pitch) * f;
      if (Math.abs(soll.yaw - kam.yaw) + Math.abs(soll.pitch - kam.pitch) > 0.0006) weiter = true; else soll = null;
    }
    for (i = 1; i < TEILE.length; i++) {
      var z = TEILE[i] === gewaehlt ? 1 : TEILE[i] === schwebt ? 0.45 : 0, r = z - hi[i];
      if (Math.abs(r) > 0.01) { hi[i] += r * (RUHIG ? 1 : 1 - Math.exp(-dt * 9)); weiter = true; } else hi[i] = z;
    }
    /* Liegt die Infokarte im Bild, rückt das Bauteil in den freien Teil daneben */
    var kz = buehne.classList.contains("mit-info") ? platzKarte : 0, kr = kz - hoch;
    if (Math.abs(kr) > 0.002) { hoch += kr * (RUHIG ? 1 : 1 - Math.exp(-dt * 5)); weiter = true; } else hoch = kz;
    ox = mitte + hoch;
    zeichne(); schilder();
    if (weiter) requestAnimationFrame(bild); else laeuft = false;
  }

  function zeichne() {
    var cp = Math.cos(kam.pitch); auge = [kam.t[0] + kam.d * Math.sin(kam.yaw) * cp, kam.t[1] + kam.d * Math.sin(kam.pitch), kam.t[2] + kam.d * Math.cos(kam.yaw) * cp];
    var ty = TAN * hoehe / by, tx = ty * breite / hoehe, n = kam.d * 0.3, fe = kam.d + 60;
    VP = mal(new Float32Array([1 / tx, 0, 0, 0, 0, 1 / ty, 0, 0, -ox, -oy, -(fe + n) / (fe - n), -1, 0, 0, -2 * fe * n / (fe - n), 0]), blick(auge, kam.t));
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.depthMask(true);
    gl.useProgram(haupt.p); gl.uniformMatrix4fv(haupt.u("vp"), false, VP); gl.uniformMatrix4fv(haupt.u("lv"), false, licht);
    gl.uniform3fv(haupt.u("sonne"), SONNE); gl.uniform3fv(haupt.u("auge"), auge); gl.uniform1fv(haupt.u("hi"), hi); gl.uniform1f(haupt.u("alpha"), 1); gl.uniform1i(haupt.u("st"), 0);
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 1); gl.bindVertexArray(B.fest.vao); gl.drawArrays(gl.TRIANGLES, 0, B.fest.n); gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.useProgram(strich.p); gl.uniformMatrix4fv(strich.u("vp"), false, VP); gl.uniform3fv(strich.u("auge"), auge); gl.uniform1fv(strich.u("hi"), hi); gl.bindVertexArray(B.linien.vao); gl.drawArrays(gl.LINES, 0, B.linien.n);
    gl.useProgram(haupt.p); gl.uniform1f(haupt.u("alpha"), 0.34); gl.bindVertexArray(B.glas.vao); gl.drawArrays(gl.TRIANGLES, 0, B.glas.n);
    gl.depthMask(true);
  }
  function aufBild(p) {
    var w = VP[3] * p[0] + VP[7] * p[1] + VP[11] * p[2] + VP[15]; if (w < 0.1) return null;
    return [((VP[0] * p[0] + VP[4] * p[1] + VP[8] * p[2] + VP[12]) / w * 0.5 + 0.5) * breite + links, (0.5 - (VP[1] * p[0] + VP[5] * p[1] + VP[9] * p[2] + VP[13]) / w * 0.5) * hoehe + oben];
  }
  var knoepfe = {}, platz = {};
  Array.prototype.forEach.call(box.querySelectorAll(".punkt"), function (b) { knoepfe[b.dataset.teil] = b; platz[b.dataset.teil] = b.style.cssText; });
  function schilder() {
    /* Das gewählte Schild zuerst. Würde eines ein schon gesetztes überdecken, rückt es ein Stück zur Seite oder bleibt aus, bis wieder Platz ist */
    var belegt = [];
    Object.keys(knoepfe).sort(function (a, b) { return (b === gewaehlt) - (a === gewaehlt); }).forEach(function (id) {
      var ort = null;
      SCHILD[id].some(function (p) {
        var s = aufBild(p); if (!s || s[0] < 0 || s[0] > bx || s[1] < 0 || s[1] > by - unten) return false;
        var v = minus(p, auge), l = Math.hypot(v[0], v[1], v[2]), t = strahl(auge, norm(v), l - 0.25);
        if (t) return false; ort = s; return true;
      });
      var k = knoepfe[id];
      if (ort) {
        var r = k.offsetWidth / 2, y = ort[1], x = Math.min(bx - r + 8, Math.max(r - 8, ort[0]));
        var stoesst = function (a, b) { var h = null; belegt.some(function (q) { if (Math.abs(q[0] - a) < q[2] + r + 2 && Math.abs(q[1] - b) < 31) h = q; return h; }); return h; }, an = stoesst(x, y);
        if (an) {
          var wahl = [[an[0] + (x < an[0] ? -1 : 1) * (an[2] + r + 3), y], [x, an[1] + (y < an[1] ? -32 : 32)]].filter(function (w) {
            return Math.abs(w[0] - x) + Math.abs(w[1] - y) < 36 && w[0] >= r - 14 && w[0] <= bx - r + 14 && w[1] > 0 && w[1] < by - unten + 12 && !stoesst(w[0], w[1]);
          }).sort(function (a, b) { return Math.abs(a[0] - x) + Math.abs(a[1] - y) - Math.abs(b[0] - x) - Math.abs(b[1] - y); })[0];
          if (wahl) { x = wahl[0]; y = wahl[1]; } else ort = null;
        }
        if (ort) { belegt.push([x, y, r]); k.style.left = x.toFixed(1) + "px"; k.style.top = y.toFixed(1) + "px"; }
      }
      k.classList.toggle("verdeckt", !ort);
    });
  }

  /* ---------- Bedienung ---------- */
  function strahlAus(e) {
    var r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1 - ox, y = 1 - (e.clientY - r.top) / r.height * 2 - oy, ty = TAN * hoehe / by, tx = ty * breite / hoehe;
    var z = norm(minus(auge, kam.t)), a = norm(kreuz([0, 1, 0], z)), b = kreuz(z, a);
    var h = strahl(auge, norm([0, 1, 2].map(function (i) { return a[i] * x * tx + b[i] * y * ty - z[i]; })), 0, true);
    return h ? TEILE[h.p] : "";
  }
  function drehe(dy, dp) {
    if (flug) { flug = null; }
    soll = soll || { yaw: kam.yaw, pitch: kam.pitch };
    soll.yaw += dy; soll.pitch = Math.min(1.25, Math.max(0.02, soll.pitch + dp)); anstossen();
  }
  var griff = null;
  canvas.addEventListener("pointerdown", function (e) { if (e.button) return; griff = { x: e.clientX, y: e.clientY, weg: 0, frei: e.pointerType === "touch" ? 12 : 5, teil: strahlAus(e) }; canvas.setPointerCapture(e.pointerId); canvas.classList.add("greift"); });
  canvas.addEventListener("pointermove", function (e) {
    if (griff) {
      var dx = e.clientX - griff.x, dy = e.clientY - griff.y; griff.weg += Math.abs(dx) + Math.abs(dy); griff.x = e.clientX; griff.y = e.clientY;
      if (griff.weg > griff.frei) drehe(-dx * 0.0085, e.pointerType === "touch" ? 0 : dy * 0.006);
    } else if (e.pointerType === "mouse" && !flug && !buehne.classList.contains("nah")) {
      var t = strahlAus(e); if (t !== schwebt) { schwebt = t; canvas.style.cursor = t ? "pointer" : ""; anstossen(); }
    }
  });
  canvas.addEventListener("pointerup", function (e) { var g = griff; griff = null; canvas.classList.remove("greift"); if (g && g.weg <= g.frei && g.teil && g.teil === strahlAus(e)) knoepfe[g.teil].dispatchEvent(new MouseEvent("click", { detail: 1, bubbles: true, cancelable: true, view: window, ctrlKey: e.ctrlKey, metaKey: e.metaKey, shiftKey: e.shiftKey, altKey: e.altKey })); });
  canvas.addEventListener("pointercancel", function () { griff = null; canvas.classList.remove("greift"); });
  canvas.addEventListener("pointerleave", function () { if (schwebt) { schwebt = ""; canvas.style.cursor = ""; anstossen(); } });
  buehne.addEventListener("teil", function (e) { gewaehlt = e.detail; schwebt = ""; canvas.style.cursor = ""; if (bereit) fliege(ANSICHT[gewaehlt]); });
  buehne.addEventListener("ganz", function () { gewaehlt = box.dataset.start; if (bereit) fliege(GANZ); });
  /* Tastatur: ein verdecktes Schild kommt wieder zum Vorschein, wenn das ganze Haus zu sehen ist */
  Object.keys(knoepfe).forEach(function (id) { knoepfe[id].addEventListener("focus", function () { if (bereit && knoepfe[id].classList.contains("verdeckt")) fliege(GANZ, 400); }); });

  var steuer = document.createElement("div"); steuer.className = "steuer";
  var knopf = function (text, name, tun) { var b = document.createElement("button"); b.type = "button"; b.innerHTML = text; if (name) b.setAttribute("aria-label", name); b.addEventListener("click", tun); steuer.appendChild(b); return b; };
  var pfeil = function (d) { return '<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  knopf(pfeil("M4 9c2-4 12-4 14 1s-6 7-10 5M4 4v5h5"), "Haus nach links drehen", function () { drehe(-Math.PI / 4, 0); });
  var knopfGanz = knopf("Ganzes Haus", "", function () { if (buehne.classList.contains("mit-info")) buehne.dispatchEvent(new CustomEvent("ganz")); else fliege(GANZ); });
  knopf(pfeil("M18 9C16 5 6 5 4 10s6 7 10 5M18 4v5h-5"), "Haus nach rechts drehen", function () { drehe(Math.PI / 4, 0); });
  knopfGanz.hidden = true;

  /* ---------- Start: Das Modell übernimmt genau dort, wo das Standbild steht ---------- */
  function messen() {
    /* Die Zeichenfläche reicht seitlich und oben bis an den Rand der Bühne. Unten endet sie über der Erklärung, damit der Text immer lesbar bleibt */
    var b = buehne.getBoundingClientRect(), z = box.getBoundingClientRect(), breit = window.matchMedia("(min-width: 900px)").matches;
    if (!z.width || !z.height) return;
    bx = z.width; by = z.height;
    links = breit ? -24 : b.left - z.left; oben = breit ? b.top - z.top : -34;
    breite = b.right - z.left - links; hoehe = by - oben; unten = breit ? 70 : 12; /* Platz für die Drehknöpfe, auf dem Handy stehen sie unter dem Bild */
    mitte = 2 * (bx / 2 - links) / breite - 1; platzKarte = window.matchMedia("(min-width: 1200px)").matches ? 0.42 * Math.min(336, bx * 0.62) / breite * 2 : 0; ox = mitte + hoch; oy = 1 - 2 * (by / 2 - oben) / hoehe;
    canvas.style.cssText += ";left:" + links + "px;top:" + oben + "px;width:" + breite + "px;height:" + hoehe + "px";
    var dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.round(breite * dpr), h = Math.round(hoehe * dpr);
    /* Neue Größe leert die Zeichenfläche, deshalb sofort neu zeichnen und nicht erst im nächsten Bild */
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    zeichne(); schilder();
  }
  gewaehlt = box.dataset.start; if (gewaehlt) hi[TEILE.indexOf(gewaehlt)] = 1; bereit = true; canvas.setAttribute("aria-hidden", "true");
  box.insertBefore(canvas, box.querySelector(".punkt")); box.appendChild(steuer);
  box.setAttribute("aria-label", "Drehbares 3D-Haus: Bauteil auswählen");
  messen();
  if (window.ResizeObserver) new ResizeObserver(messen).observe(box); else window.addEventListener("resize", messen);
  /* Das Standbild erst ausblenden, wenn das Modell sicher auf dem Bildschirm steht */
  requestAnimationFrame(function () { requestAnimationFrame(function () { if (bereit) buehne.classList.add("drei-d"); }); });
  /* Schon vor dem Start angetippt: jetzt hinfahren */
  if (buehne.classList.contains("mit-info")) { gewaehlt = box.querySelector(".punkt.an").dataset.teil; fliege(ANSICHT[gewaehlt]); }
  canvas.addEventListener("webglcontextlost", function () {
    bereit = false; canvas.remove(); steuer.remove(); nurBild();
    Object.keys(knoepfe).forEach(function (k) { knoepfe[k].classList.remove("verdeckt"); knoepfe[k].style.cssText = platz[k]; });
  });
}, 0); });
