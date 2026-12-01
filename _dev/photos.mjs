// Setzt Teamfotos aus assets/team/ in index.html ein (idempotent).
// Fehlt ein Foto, bleibt der SVG-Platzhalter; vorhandene <img> werden aktualisiert.
import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "assets", "team");
const files = readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
const find = (base) => files.find((f) => f.toLowerCase().replace(/\.[^.]+$/, "") === base);

const team = [
  { key: "kevin", name: "Kevin Meyer" },
  { key: "tom", name: "Tom Krumpholtz" },
  { key: "jonny", name: "Jonny Popper" },
  { key: "nico", name: "Nico Schunk" },
];

// Platzhalter-Silhouetten (identisch mit dem ursprünglichen Markup)
const silCard = '<svg viewBox="0 0 200 180"><circle cx="100" cy="64" r="34" fill="rgba(255,255,255,0.12)"/><path d="M28 180c0-46 32-74 72-74s72 28 72 74" fill="rgba(255,255,255,0.12)"/></svg>';
const silHero = '<svg viewBox="0 0 200 190"><circle cx="100" cy="66" r="38" fill="rgba(255,255,255,0.14)"/><path d="M22 190c0-50 35-80 78-80s78 30 78 80" fill="rgba(255,255,255,0.14)"/></svg>';
const silMini = '<svg viewBox="0 0 200 190"><circle cx="100" cy="66" r="38" fill="rgba(255,255,255,0.18)"/><path d="M22 190c0-50 35-80 78-80s78 30 78 80" fill="rgba(255,255,255,0.18)"/></svg>';

const img = (file, alt, extra = "") => `<img src="assets/team/${file}" alt="${alt}" width="800" height="1000"${extra}>`;

/** Ersetzt das Element, das bei `openStart` beginnt (Suche ab `from`), bis zu seinem schließenden Tag. */
function replaceElement(html, openStart, closeTag, from, replacement) {
  const a = html.indexOf(openStart, from);
  if (a < 0) return null;
  const b = html.indexOf(closeTag, a);
  if (b < 0) return null;
  return html.slice(0, a) + replacement + html.slice(b + closeTag.length);
}

const file = join(root, "index.html");
let html = readFileSync(file, "utf8");
const before = html;
const log = [];

// Teamkarten: das <div class="photo"…>…</div> direkt vor <h3>Name</h3>
for (const p of team) {
  const f = find(p.key);
  const h3 = html.indexOf(`<h3>${p.name}</h3>`);
  const art = h3 < 0 ? -1 : html.lastIndexOf('<article class="person">', h3);
  if (art < 0) { log.push(`⚠ Karte für ${p.name} nicht gefunden`); continue; }
  const next = replaceElement(html, '<div class="photo"', "</div>", art, f
    ? `<div class="photo">${img(f, p.name, ' loading="lazy"')}</div>`
    : `<div class="photo" aria-hidden="true">${silCard}</div>`);
  if (next) html = next;
  log.push(f ? `✓ ${p.name}: ${f}` : `· ${p.name}: Silhouette (kein Foto)`);
}

// Hero-Porträt + Mini-Karte im Kontaktblock
const portrait = find("kevin-portrait") || find("kevin");
html = replaceElement(html, '<div class="portrait"', "</div>", 0, portrait
  ? `<div class="portrait">${img(portrait, "Kevin Meyer, Gründer", ' fetchpriority="high"')}</div>`
  : `<div class="portrait" aria-hidden="true">${silHero}</div>`) ?? html;
html = html.replace('class="founder enter has-photo"', 'class="founder enter"');
if (portrait) html = html.replace('class="founder enter"', 'class="founder enter has-photo"');
html = replaceElement(html, '<span class="av"', "</span>", 0, portrait
  ? `<span class="av">${img(portrait, "", ' loading="lazy"')}</span>`
  : `<span class="av" aria-hidden="true">${silMini}</span>`) ?? html;
log.push(portrait ? `✓ Hero/Kontakt: ${portrait}` : "· Hero/Kontakt: Silhouette (kein Foto)");

for (const f of files) {
  const kb = Math.round(statSync(join(dir, f)).size / 1024);
  if (kb > 400) log.push(`⚠ ${f} ist ${kb} KB – bitte auf < 300 KB verkleinern (z. B. squoosh.app)`);
}

if (html !== before) writeFileSync(file, html);
console.log(log.join("\n") + (html !== before ? "\nindex.html aktualisiert." : "\nindex.html unverändert."));
