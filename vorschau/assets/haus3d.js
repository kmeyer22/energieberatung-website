/* Drehbares 3D-Haus der Startseite und der Unterseiten. Eigener kleiner WebGL-Zeichner, keine Abhängigkeiten.
   Das Modell entsteht in Blender (_dev/blender/haus.py), dort wird auch das Licht hineingerechnet (backen.py). packen.py schreibt daraus assets/haus/haus.bin.
   Maße in Metern: x nach rechts, y nach oben, z nach vorn. Der Schnitt durch das Haus liegt bei z = 0.
   Bis das Modell bereit ist und falls es nicht läuft, steht an derselben Stelle ein Standbild der gleichen Szene.
   Nach Änderungen an Modell, Licht oder Startansicht (GANZ): node _dev/standbild.mjs, danach node _dev/build.mjs */
/* Erst nach dem ersten Bildaufbau laden, damit Text und Standbild nicht warten müssen */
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
  var gl = window.DecompressionStream && canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true, failIfMajorPerformanceCaveat: true });
  /* Kein WebGL, kein Grafikchip (jedes Bild würde über eine Sekunde dauern) oder Datensparmodus: Das Standbild genügt */
  if (!gl || navigator.connection && navigator.connection.saveData) { nurBild(); return; }

  var RUHIG = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var TEILE = ["", "dach", "pv", "fenster", "wand", "heizung", "keller", "zaehler", "wallbox"];

  /* ---------- Zeichenprogramme: gleich zu Beginn übersetzen lassen, ob es geklappt hat, prüft erst starte ---------- */
  function programm(v, f) {
    var p = gl.createProgram();
    [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (s) {
      var o = gl.createShader(s[0]); gl.shaderSource(o, "#version 300 es\nprecision highp float;precision highp int;\n" + s[1]); gl.compileShader(o); gl.attachShader(p, o);
    });
    ["ort", "nor", "far", "lic"].forEach(function (n, i) { gl.bindAttribLocation(p, i, n); });
    gl.linkProgram(p); var orte = {}; return { p: p, u: function (n) { return n in orte ? orte[n] : orte[n] = gl.getUniformLocation(p, n); } };
  }
  var haupt = programm(
    "in vec3 ort;in vec2 nor;in vec4 far,lic;uniform mat4 vp,lv;uniform vec3 lo,gr;invariant gl_Position;out vec3 n,c,w,l;out vec3 s;flat out int m,p;" +
    "void main(){w=lo+gr*ort;vec3 a=vec3(nor,1.-abs(nor.x)-abs(nor.y));if(a.z<0.)a.xy=(1.-abs(a.yx))*vec2(a.x<0.?-1.:1.,a.y<0.?-1.:1.);n=normalize(a);" +
    "c=mix(far.rgb/12.92,pow((far.rgb+.055)/1.055,vec3(2.4)),step(.04045,far.rgb));l=lic.rgb*lic.rgb*4.;m=int(far.a*255.+.5);p=int(lic.a*255.+.5);s=(lv*vec4(w+n*.014,1.)).xyz*.5+.5;gl_Position=vp*vec4(w,1.);}",
    "in vec3 n,c,w,l,s;flat in int m,p;uniform highp sampler2DShadow st;uniform highp sampler2D sz;uniform vec3 sonne,auge;uniform vec2 mass;uniform float hi[9],glas;uniform vec4 A[32],B[32];uniform vec3 C[32];out vec4 o;" +
    "const vec3 SF=vec3(1.,.962,.905)*3.3;" +
    "float h1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}" +
    "float ra(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 e=vec2(0,1);return mix(mix(mix(h1(i),h1(i+e.yxx),f.x),mix(h1(i+e.xyx),h1(i+e.yyx),f.x),f.y),mix(mix(h1(i+e.xxy),h1(i+e.yxy),f.x),mix(h1(i+e.xyy),h1(i+e.yyy),f.x),f.y),f.z);}" +
    "vec3 him(float y){float t=y*.5+.5;vec3 h=mix(vec3(.5,.49,.47),vec3(.62,.61,.59),clamp(t/.47,0.,1.));h=mix(h,vec3(.97,.98,1.),clamp((t-.47)/.06,0.,1.));h=mix(h,vec3(.82,.9,1.),clamp((t-.53)/.15,0.,1.));return 1.05*mix(h,vec3(.62,.76,.95),clamp((t-.68)/.32,0.,1.));}" +
    /* Weicher Schatten: Je weiter das schattenwerfende Teil entfernt ist, desto breiter der Rand */
    "float sch(){float d=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,zb=0.,k=0.;" +
    "for(int i=0;i<6;i++){float a=float(i)*2.4+d;float z=texture(sz,s.xy+sqrt((float(i)+.5)/6.)*vec2(cos(a),sin(a))*.16/mass.x).r;if(z<s.z-.0012){zb+=z;k++;}}" +
    "if(k<.5)return 1.;float r=0.,b=clamp((s.z-zb/k)*mass.y*.0262,.01,.3)/mass.x;" +
    "for(int i=0;i<14;i++){float a=float(i)*2.4+d;r+=texture(st,vec3(s.xy+sqrt((float(i)+.5)/14.)*vec2(cos(a),sin(a))*b,s.z-.0008));}return r/14.;}" +
    /* Farbabstimmung „Khronos PBR Neutral“, wie in Blender eingestellt */
    "vec3 ton(vec3 c){float x=min(c.r,min(c.g,c.b));c-=x<.08?x-6.25*x*x:.04;float q=max(c.r,max(c.g,c.b));if(q>.76){float y=1.-.0576/(q+.24-.76);c*=y/q;c=mix(c,vec3(y),1.-1./(.15*(q-y)+1.));}c=max(c,0.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}" +
    "float glanz(float r,float nh,float nl,float nv){float a=max(r*r,.02),q=a*a,t=nh*nh*(q-1.)+1.,k=a*.5;return q/(3.1416*t*t)*.25/((nv*(1.-k)+k)*(nl*(1.-k)+k));}" +
    "void main(){vec3 N=normalize(n),V=normalize(auge-w),k=c;float h=p>0?hi[p]:0.,NV=dot(N,V);vec3 OCK=vec3(.645,.288,.068);" +
    "if(glas>0.){if(NV<0.){N=-N;NV=-NV;}float F=.074+.926*pow(1.-NV,5.);vec3 g=ton(him(reflect(-V,N).y)*F*1.1);float a=clamp(F+.38,0.,1.);o=vec4(mix(g+vec3(.36,.43,.45)*.3,vec3(.824,.573,.29)*.62,h*.8),mix(a,.62,h*.8));return;}" +
    "vec4 a=A[m],b=B[m];if(b.x>0.){vec3 q=w*C[m]*b.y,f=fwidth(q);float g=1.-smoothstep(.35,1.2,max(f.x,max(f.y,f.z)));if(g>0.)k*=1.+b.x*g*clamp((.62*ra(q)+.38*ra(q*2.3+7.)-.5)*4.4,-1.4,1.4);}" +
    "k=mix(k,OCK*(.55+1.1*dot(k,vec3(.3,.5,.2))),h*.82);" +
    "float NL=dot(N,sonne),d=(1.-b.w)*max(NL,0.)+b.w*max(-NL,0.),t=d>0.?sch():0.;NV=max(NV,.02);vec3 R=reflect(-V,N),e=k*(1.-a.z)*(l+SF*d*t/3.1416);" +
    "float frei=min(1.,dot(l,vec3(.7)));vec3 F0=mix(vec3(.08*a.y),k,a.z),H=normalize(V+sonne);float nh=max(dot(N,H),0.),vh=pow(1.-max(dot(V,H),0.),5.);NL=max(NL,0.);" +
    "vec4 r=a.x*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float u=min(r.x*r.x,exp2(-9.28*NV))*r.x+r.y;vec2 AB=vec2(-1.04,1.04)*u+r.zw;" +
    "e+=mix(him(R.y),vec3(.78,.8,.82),a.x*a.x)*(F0*AB.x+AB.y*min(1.,a.y*4.))*frei;e+=SF*NL*t*glanz(a.x,nh,NL,NV)*(F0+(1.-F0)*vh);" +
    "if(a.w>0.){float F=a.w*(.04+.96*pow(1.-NV,5.));e=mix(e,him(R.y)*frei,F);e+=SF*NL*t*glanz(.22,nh,NL,NV)*a.w*(.04+.96*vh);}" +
    "e+=k*b.z;o=vec4(ton(e),1.);}");
  var tiefe = programm("in vec3 ort;uniform mat4 vp;uniform vec3 lo,gr;invariant gl_Position;void main(){vec3 w=lo+gr*ort;gl_Position=vp*vec4(w,1.);}", "void main(){}");
  /* Übersetzen dauert je nach Gerät bis zu einer Sekunde. Der Browser macht das nebenbei, die Seite bleibt so lange bedienbar */
  var nebenbei = gl.getExtension("KHR_parallel_shader_compile"), uebersetzt = new Promise(function (fertig) {
    (function schau() { if (!nebenbei || gl.isContextLost() || [haupt, tiefe].every(function (q) { return gl.getProgramParameter(q.p, nebenbei.COMPLETION_STATUS_KHR); })) fertig(); else setTimeout(schau, 30); })();
  });

  Promise.all([fetch(standbild.dataset.ordner + "haus.bin").then(function (a) {
    if (!a.ok) throw new Error("haus.bin fehlt");
    return new Response(a.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  }), uebersetzt]).then(function (a) { starte(a[0]); }).catch(function (e) { nurBild(); if (window.console) console.warn(e); });

  function starte(daten) {
  /* ---------- Modell auspacken ---------- */
  var bytes = new Uint8Array(daten), kopfLaenge = new DataView(daten).getUint32(0, true), M = JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4 + kopfLaenge))), reihe = {}, ecken = 0, zahl = 0, festZahl = 0;
  (function () {
    var o = 4 + kopfLaenge; M.laenge.forEach(function (l) { reihe[l[0]] = bytes.subarray(o, o + l[1]); o += l[1]; });
    M.gruppen.forEach(function (g, i) { ecken += g[2]; zahl += g[3]; if (i < M.glas) festZahl += g[3]; });
  })();
  /* Je Ecke 16 Byte: Ort (3 x 16 Bit), Richtung (2), Farbe (3), Werkstoff, Licht (3), Bauteil. Gespeichert ist jeweils nur der Unterschied zur Ecke davor */
  var speicher = new ArrayBuffer(ecken * 16), u16 = new Uint16Array(speicher), u8 = new Uint8Array(speicher), verweise = new Uint32Array(zahl);
  ["px", "py", "pz"].forEach(function (name, a) { var q = reihe[name], w = 0, v; for (var i = 0; i < ecken; i++) { v = q[i] | q[i + ecken] << 8; w = w + (v & 1 ? -(v + 1 >> 1) : v >> 1) & 65535; u16[i * 8 + a] = w; } });
  [["n0", 6, 128], ["n1", 7, 128], ["f0", 8, 0], ["f1", 9, 0], ["f2", 10, 0], ["l0", 12, 0], ["l1", 13, 0], ["l2", 14, 0]].forEach(function (s) { var q = reihe[s[0]], w = 0, v; for (var i = 0; i < ecken; i++) { v = q[i]; w = w + (v & 1 ? -(v + 1 >> 1) : v >> 1) & 255; u8[i * 16 + s[1]] = w ^ s[2]; } });
  /* Rot und Blau stehen als Abstand zu Grün in der Datei */
  for (var r = 0; r < speicher.byteLength; r += 16) { u8[r + 8] += u8[r + 9]; u8[r + 10] += u8[r + 9]; u8[r + 12] += u8[r + 13]; u8[r + 14] += u8[r + 13]; }
  (function () {
    var q = reihe.i, o = 0, e = 0, n = 0;
    M.gruppen.forEach(function (g) {
      for (var i = e; i < e + g[2]; i++) { u8[i * 16 + 11] = g[1]; u8[i * 16 + 15] = g[0]; }
      for (var k = 0, hoch = 0; k < g[3]; k++) { var c = 0, s = 0, b; do { b = q[o++]; c |= (b & 127) << s; s += 7; } while (b > 127); verweise[n++] = e + hoch - c; if (!c) hoch++; }
      e += g[2];
    });
  })();

  /* ---------- Vereinfachtes Haus aus Quadern: nur zum Antippen und um zu wissen, welche Schilder verdeckt sind ---------- */
  var dreiecke = [];
  function vieleck(poly, z0, z1, p, nurTippen) {
    var n = poly.length, f = function (l) { for (var k = 1; k < l.length - 1; k++) dreiecke.push({ a: l[0], b: l[k], c: l[k + 1], p: p, glas: !!nurTippen }); }, e = function (i, z) { return [poly[i % n][0], poly[i % n][1], z]; };
    f(poly.map(function (v, i) { return e(i, z1); })); f(poly.map(function (v, i) { return e(n - 1 - i, z0); }));
    for (var i = 0; i < n; i++) f([e(i, z0), e(i + 1, z0), e(i + 1, z1), e(i, z1)]);
  }
  function quader(x0, y0, z0, x1, y1, z1, p, nurTippen) { vieleck([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, p || 0, nurTippen); }
  (function () {
    [[-8.6, -3.6, -13, -4.75, 0, 0], [4.75, -3.6, -13, 9.7, 0, 0], [9.7, -3.6, -13, 14.7, -0.1, 0], [-4.75, -3.6, -13, 4.75, 0, -8], [-4.75, -3.6, -8, 4.75, -2.85, 0],            // Boden
      [-4.75, -2.85, -8, -4.35, -0.4, 0], [4.35, -2.85, -8, 4.75, -0.4, 0], [-4.35, -2.85, -8, 4.35, -0.4, -7.6], [-4.75, -0.4, -8, 4.75, 0, 0, 6],                             // Keller
      [-4.75, 0, -8, -4.35, 5.5, 0, 4], [4.35, 0, -8, 4.75, 5.5, 0, 4], [-4.35, 0, -8, 4.35, 5.5, -7.6, 4], [-4.35, 2.65, -7.6, 4.35, 2.85, 0], [-4.35, 5.42, -7.6, 4.35, 5.55, 0], // Wände und Decken
      [-0.92, 0, -7.6, -0.78, 2.65, -5.4], [-0.92, 0, -4.45, -0.78, 2.65, 0], [-0.92, 2.05, -5.4, -0.78, 2.65, -4.45], [-0.07, 2.85, -7.6, 0.07, 5.42, -5.4], [-0.07, 2.85, -4.45, 0.07, 5.42, 0], [-0.07, 4.9, -5.4, 0.07, 5.42, -4.45],
      [-2.2, 7.4, -6.4, -1.5, 10.1, -5.7], [-4.35, -2.8, -3.4, -4.05, -0.82, -2.7, 2], [-4.35, -2.32, -2.2, -4.11, -0.78, -0.7, 7], [-4.35, -2.3, -0.5, -4.17, -1.6, -0.16, 7],     // Kamin, Batterie, Zählerschrank
      [1.55, -2.85, -3.1, 2.55, -1.05, -2.1, 5], [2.45, 0.1, -7.6, 3.9, 0.75, -7.45, 5], [2.45, 2.95, -7.6, 3.9, 3.6, -7.45, 5], [-3.55, 2.95, -7.6, -2.1, 3.6, -7.45, 5], [5.25, 0, -1.45, 6.7, 1.45, -0.74, 5], // Heizung
      [4.75, 0.28, -4.2, 4.95, 1.6, -3.8, 8], [5.3, 0.15, -6.5, 9.5, 0.95, -4.7, 8], [5.75, 0.95, -6.35, 8.2, 1.56, -4.85, 8],                                                     // Wallbox und Auto
      [9.15, 0, -3.6, 9.6, 0.82, -0.2], [9.15, 0, -8.5, 9.6, 0.82, -7.6], [9.15, 0, -12.9, 9.6, 0.82, -10.15], [-8.5, 0, -12.9, 9.15, 1.15, -12.42], [-8.5, 0, -12.42, -8.04, 1.15, -0.2], // Hecken
      [5.9, 2.1, -12.1, 8.1, 4.1, -9.9], [1.6, 1.4, -12, 3, 2.9, -10.6], [-7.6, 2.1, -11.5, -5.4, 4.2, -9.3], [-7.4, 1.3, -1.8, -6.4, 2.2, -0.9]                                    // Baumkronen
    ].forEach(function (q) { quader.apply(null, q); });
    [[-6.6, -5], [-3, -1.4]].forEach(function (z) { [[0.95, 2.25], [3.8, 5.05]].forEach(function (y) { quader(-4.8, y[0], z[0], -4.3, y[1], z[1], 3, true); quader(4.3, y[0], z[0], 4.8, y[1], z[1], 3, true); }); });
    [[2.3, 1, 3.95, 2.3], [2.3, 3.8, 3.95, 5.05], [-3.7, 3.8, -2.05, 5.05], [-0.55, 6.75, 0.55, 7.75]].forEach(function (f) { quader(f[0], f[1], -8.05, f[2], f[3], -7.55, 3, true); });
    vieleck([[-5.5, 5.2], [-5.25, 4.9], [0, 9.3], [0, 9.85]], -8.5, 0, 1); vieleck([[0, 9.85], [0, 9.3], [5.25, 4.9], [5.5, 5.2]], -8.5, 0, 1); vieleck([[-4.75, 5.45], [4.75, 5.45], [0, 9.42]], -8, -7.6, 4);
    var ex = 5.5 / 7.17, ey = -4.6 / 7.17, P = function (s, h) { return [s * ex - h * ey, 9.8 + s * ey + h * ex]; };
    vieleck([P(1.05, 0.1), P(5.47, 0.1), P(5.47, 0.2), P(1.05, 0.2)].reverse(), -7.92, -0.52, 2);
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
  /* Sonne und Himmel wie in der Blender-Szene */
  var vao, SONNE = norm([0.62, 0.8, 0.72]), licht, GR = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE)), schattenTex, schattenRoh, mass;
  if (window.matchMedia("(max-width: 899px)").matches) GR = Math.min(GR, 2048);
  try {
    [haupt, tiefe].forEach(function (q) { if (!gl.getProgramParameter(q.p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(q.p) || "Zeichenprogramm"); });
    vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, speicher, gl.STATIC_DRAW);
    [[3, gl.UNSIGNED_SHORT, 0], [2, gl.BYTE, 6], [4, gl.UNSIGNED_BYTE, 8], [4, gl.UNSIGNED_BYTE, 12]].forEach(function (a, i) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, a[0], a[1], true, 16, a[2]); });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, verweise, gl.STATIC_DRAW);
    /* Schatten einmal berechnen: Haus und Sonne stehen still. Der Ausschnitt passt genau um das Modell */
    var L0 = blick(SONNE.map(function (v) { return v * 30; }), [0, 0, 0]), u = [1e9, 1e9, 1e9], g = [-1e9, -1e9, -1e9];
    for (var e = 0; e < 8; e++) { var q = [0, 1, 2].map(function (i) { return M.lo[i] + (e >> i & 1) * M.gr[i]; }); for (var i = 0; i < 3; i++) { var x = L0[i] * q[0] + L0[4 + i] * q[1] + L0[8 + i] * q[2] + L0[12 + i]; u[i] = Math.min(u[i], x); g[i] = Math.max(g[i], x); } }
    var seite = Math.max(g[0] - u[0], g[1] - u[1]) + 0.4, lang = g[2] - u[2] + 0.4; mass = [seite, lang];
    licht = mal(new Float32Array([2 / seite, 0, 0, 0, 0, 2 / seite, 0, 0, 0, 0, -2 / lang, 0, -(g[0] + u[0]) / seite, -(g[1] + u[1]) / seite, (g[2] + u[2]) / lang, 1]), L0);
    schattenTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, schattenTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, GR, GR, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
    schattenRoh = gl.createSampler(); [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (p) { gl.samplerParameteri(schattenRoh, p[0], p[1]); });
    var fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, schattenTex, 0);
    gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    gl.viewport(0, 0, GR, GR); gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(tiefe.p); gl.uniformMatrix4fv(tiefe.u("vp"), false, licht); gl.uniform3fv(tiefe.u("lo"), M.lo); gl.uniform3fv(tiefe.u("gr"), M.gr);
    gl.drawElements(gl.TRIANGLES, festZahl, gl.UNSIGNED_INT, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, schattenTex); gl.bindSampler(1, schattenRoh); gl.activeTexture(gl.TEXTURE0);
    /* Eigenschaften der Werkstoffe */
    gl.useProgram(haupt.p); var A = [], B = [], C = [];
    M.namen.forEach(function (n) { var s = M.stoffe[n]; A.push(s.rau, s.spiegel, s.metall, s.mantel); B.push(s.rausch, s.groesse, s.leuchtet, s.durch); C.push(s.streck[0], s.streck[2], s.streck[1]); });
    gl.uniform4fv(haupt.u("A"), A); gl.uniform4fv(haupt.u("B"), B); gl.uniform3fv(haupt.u("C"), C); gl.uniform3fv(haupt.u("lo"), M.lo); gl.uniform3fv(haupt.u("gr"), M.gr); gl.uniform2fv(haupt.u("mass"), mass);
    gl.uniform3fv(haupt.u("sonne"), SONNE); gl.uniformMatrix4fv(haupt.u("lv"), false, licht); gl.uniform1i(haupt.u("st"), 0); gl.uniform1i(haupt.u("sz"), 1);
  } catch (e) { nurBild(); if (window.console) console.warn(e); return; }

  /* ---------- Kamera ---------- */
  var TAN = Math.tan(12 * Math.PI / 180);
  var GANZ = { t: [2.2, 2.75, -4.6], yaw: 0.5, pitch: 0.3, d: 43 };
  var ANSICHT = {
    dach: { t: [-2.4, 7.2, -3.8], yaw: -0.72, pitch: 0.46, d: 23 },
    pv: { t: [2.7, 7.3, -4], yaw: 0.9, pitch: 0.58, d: 22 },
    fenster: { t: [3, 4.1, -7.6], yaw: -0.1, pitch: 0.05, d: 11.5 },
    wand: { t: [-4.4, 2.5, -1], yaw: -0.62, pitch: 0.14, d: 16 },
    heizung: { t: [6, 0.75, -1], yaw: 0.42, pitch: 0.2, d: 12 },
    keller: { t: [0, -1.2, -2], yaw: 0.16, pitch: 0.03, d: 21 },
    zaehler: { t: [-4, -1.55, -1.4], yaw: 0.98, pitch: 0.1, d: 9.5 },
    wallbox: { t: [6.9, 0.95, -4.8], yaw: 0.62, pitch: 0.2, d: 14.5 }
  };
  /* Schildpositionen: die erste sichtbare gilt */
  var SCHILD = {
    dach: [[-2.9, 7.45, -1.2], [-3.1, 7.02, 0.06], [-2.9, 7.45, -6.5]], pv: [[2.6, 7.95, -2.4], [2.6, 7.95, -6.4]],
    fenster: [[3.12, 5.2, -7.5], [4.9, 4.4, -5.8], [-4.9, 4.4, -2.2], [-2.9, 4.4, -8.15]],
    wand: [[-4.55, 2.75, 0.06], [4.85, 2.7, -4], [-4.85, 2.7, -4], [0.4, 2.6, -8.1]],
    heizung: [[6, 1.8, -1]], keller: [[3.4, -0.2, 0.06], [1.2, -0.2, 0.06], [-1.6, -0.2, 0.06]],
    zaehler: [[-4.05, -2.62, -1.4], [-3.95, -1.3, -1.45]],
    wallbox: [[7.1, 1.9, -5.4], [5, 1.9, -4]]
  };
  var kam = kopie(GANZ), soll = null, flug = null, hi = new Float32Array(9), schwebt = "";
  var auge = [0, 0, 1], VP, breite = 1, hoehe = 1, bx = 0, by = 0, links = 0, oben = 0, unten = 70, ox = 0, oy = 0, mitte = 0, hoch = 0, platzKarte = 0, laeuft = false, vorher = 0, bereit = false, grob = 1, zaeh = 0, schwach = false, lahm = 0;
  function kopie(k) { return { t: k.t.slice(), yaw: k.yaw, pitch: k.pitch, d: k.d }; }

  function fliege(z, dauer) {
    z = kopie(z); soll = null;
    z.yaw += Math.round((kam.yaw - z.yaw) / (2 * Math.PI)) * 2 * Math.PI;
    if (RUHIG) { kam = z; flug = null; } else flug = { von: kopie(kam), nach: z, start: performance.now(), dauer: dauer || 1300 };
    knopfGanz.hidden = Math.abs(z.d - GANZ.d) < 1; buehne.classList.toggle("nah", !knopfGanz.hidden); anstossen();
  }
  function anstossen() { if (bereit && !laeuft) { laeuft = true; vorher = performance.now(); requestAnimationFrame(bild); } }

  function bild(jetzt) {
    var dt = Math.min(0.05, Math.max(0.001, (jetzt - vorher) / 1000)), weiter = false, i; lahm = !document.hidden && jetzt - vorher > 300 ? lahm + 1 : 0; vorher = jetzt;
    if (!bereit) return; if (lahm > 2) { aufgeben(); return; } /* drei Bilder nacheinander viel zu langsam: lieber das Standbild */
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
    /* Schafft das Gerät die Bewegung nicht flüssig, wird beim Drehen gröber gezeichnet und im Stand wieder scharf */
    if (weiter) { zaeh = dt > 0.036 ? zaeh + 1 : Math.max(0, zaeh - 1); if (zaeh > 7) schwach = true; }
    var g = schwach && weiter ? 0.6 : 1; if (g !== grob) { grob = g; groesse(); }
    zeichne(); schilder();
    if (weiter) requestAnimationFrame(bild); else laeuft = false;
  }

  function zeichne() {
    var cp = Math.cos(kam.pitch); auge = [kam.t[0] + kam.d * Math.sin(kam.yaw) * cp, kam.t[1] + kam.d * Math.sin(kam.pitch), kam.t[2] + kam.d * Math.cos(kam.yaw) * cp];
    var ty = TAN * hoehe / by, tx = ty * breite / hoehe, n = kam.d * 0.3, fe = kam.d + 60;
    VP = mal(new Float32Array([1 / tx, 0, 0, 0, 0, 1 / ty, 0, 0, -ox, -oy, -(fe + n) / (fe - n), -1, 0, 0, -2 * fe * n / (fe - n), 0]), blick(auge, kam.t));
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(vao);
    /* Erst nur die Tiefe, dann Farbe nur für das, was wirklich zu sehen ist: spart die teure Lichtrechnung für Verdecktes */
    gl.useProgram(tiefe.p); gl.uniformMatrix4fv(tiefe.u("vp"), false, VP); gl.colorMask(false, false, false, false); gl.depthFunc(gl.LESS); gl.drawElements(gl.TRIANGLES, festZahl, gl.UNSIGNED_INT, 0);
    gl.colorMask(true, true, true, true); gl.depthFunc(gl.LEQUAL); gl.useProgram(haupt.p);
    gl.uniformMatrix4fv(haupt.u("vp"), false, VP); gl.uniform3fv(haupt.u("auge"), auge); gl.uniform1fv(haupt.u("hi"), hi); gl.uniform1f(haupt.u("glas"), 0);
    gl.drawElements(gl.TRIANGLES, festZahl, gl.UNSIGNED_INT, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.uniform1f(haupt.u("glas"), 1);
    gl.drawElements(gl.TRIANGLES, zahl - festZahl, gl.UNSIGNED_INT, festZahl * 4); gl.depthMask(true);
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
  canvas.addEventListener("pointerdown", function (e) { if (e.button || !e.isPrimary) return; griff = { x: e.clientX, y: e.clientY, weg: 0, frei: e.pointerType === "touch" ? 12 : 5, teil: strahlAus(e) }; canvas.setPointerCapture(e.pointerId); canvas.classList.add("greift"); });
  canvas.addEventListener("pointermove", function (e) {
    if (!e.isPrimary) return;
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
  var knopfGanz = knopf("Ganzes Haus", "", function () { if (document.activeElement === knopfGanz) knopfGanz.previousSibling.focus({ preventScroll: true }); /* der Knopf verschwindet gleich */ if (buehne.classList.contains("mit-info")) buehne.dispatchEvent(new CustomEvent("ganz")); else fliege(GANZ); });
  knopf(pfeil("M18 9C16 5 6 5 4 10s6 7 10 5M18 4v5h-5"), "Haus nach rechts drehen", function () { drehe(Math.PI / 4, 0); });
  knopfGanz.hidden = true;

  /* ---------- Start: Das Modell übernimmt genau dort, wo das Standbild steht ---------- */
  function messen() {
    if (!bereit) return;
    /* Die Zeichenfläche reicht seitlich und oben bis an den Rand der Bühne. Unten endet sie am Rand der Bühne, auf dem Handy über den Knöpfen. So verdeckt das Haus nie einen Text */
    var b = buehne.getBoundingClientRect(), z = box.getBoundingClientRect(), breit = window.matchMedia("(min-width: 900px)").matches;
    if (!z.width || !z.height) return;
    bx = z.width; by = z.height;
    links = breit ? -24 : b.left - z.left; oben = breit ? b.top - z.top : -34;
    breite = b.right - z.left - links; hoehe = by - oben + (breit ? Math.max(0, Math.min(0.13 * by, b.bottom - z.bottom)) : 0); unten = breit ? 70 : 12; /* Platz für die Drehknöpfe, auf dem Handy stehen sie unter dem Bild */
    mitte = 2 * (bx / 2 - links) / breite - 1; platzKarte = window.matchMedia("(min-width: 1200px)").matches ? 0.42 * Math.min(336, bx * 0.62) / breite * 2 : 0; ox = mitte + hoch; oy = 1 - 2 * (by / 2 - oben) / hoehe;
    canvas.style.cssText += ";left:" + links + "px;top:" + oben + "px;width:" + breite + "px;height:" + hoehe + "px";
    /* Neue Größe leert die Zeichenfläche, deshalb sofort neu zeichnen und nicht erst im nächsten Bild */
    groesse(); zeichne(); schilder();
  }
  function groesse() { var dpr = Math.min(2, window.devicePixelRatio || 1) * grob, w = Math.round(breite * dpr), h = Math.round(hoehe * dpr); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } }
  gewaehlt = box.dataset.start; if (gewaehlt) hi[TEILE.indexOf(gewaehlt)] = 1; bereit = true; canvas.setAttribute("aria-hidden", "true");
  box.insertBefore(canvas, box.querySelector(".punkt")); box.appendChild(steuer);
  box.setAttribute("aria-label", "Drehbares 3D-Haus: Bauteil auswählen");
  messen();
  if (window.ResizeObserver) new ResizeObserver(messen).observe(box); else window.addEventListener("resize", messen);
  /* Das Standbild erst ausblenden, wenn das Modell sicher auf dem Bildschirm steht */
  requestAnimationFrame(function () { requestAnimationFrame(function () { if (bereit) buehne.classList.add("drei-d"); }); });
  /* Schon vor dem Start angetippt: jetzt hinfahren */
  if (buehne.classList.contains("mit-info")) { gewaehlt = box.querySelector(".punkt.an").dataset.teil; fliege(ANSICHT[gewaehlt]); }
  canvas.addEventListener("webglcontextlost", aufgeben);
  function aufgeben() {
    if (!bereit) return; bereit = false; canvas.remove(); steuer.remove(); nurBild(); box.setAttribute("aria-label", "Haus: Bauteil auswählen");
    Object.keys(knoepfe).forEach(function (k) { knoepfe[k].classList.remove("verdeckt"); knoepfe[k].style.cssText = platz[k]; });
  }
  }
}, 0); });
