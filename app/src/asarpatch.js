'use strict';
// Mod-Art „asarpatch“: passt Electron-Spiele (z. B. No Asteroids) an, deren Code in resources/app.asar steckt.
// Die Mod-Datei ist KEIN Programm, sondern eine Beschreibung (JSON): welche Datei im Archiv, welche Stelle
// suchen, was einsetzen. Die App baut daraus lokal eine neue app.asar – Spieldateien werden nie verteilt.
//
// So bleibt alles rückgängig machbar wie bei normalen Mods: Der Installer sichert die Original-app.asar
// (und ggf. die Original-.exe) und legt sie beim Deinstallieren zurück.
//
// Format der Mod-Datei (*.asarpatch.json):
// {
//   "format": 1, "typ": "asar-patch",
//   "asar": "resources/app.asar",          // relativ zum Spielordner
//   "exe": "Spiel.exe",                    // optional: Electron-Integritätsprüfung abschalten, falls an
//   "marker": "MEIN-PATCH",                // steht nach dem Patch drin; schon da = schon gepatcht
//   "dateien": [
//     { "pfad": "build/web/index.html",   // ODER "pfadAus": { "datei", "suche" (Regex, 1 Gruppe), "vorlage": "…$1…" }
//       "variablen": { "name": "Regex mit 1 Gruppe" },   // optional, Wert = Gruppe 1 des ersten Treffers (sonst null)
//       "ersetzungen": [
//         { "name": "…", "suche": "…", "regex": true, "ersatz": "… $1 … {{name}} …", "pflicht": true }
//       ] }
//   ]
// }
// Pro Ersetzung wird nur der ERSTE Treffer ersetzt. In „ersatz“ gelten $1…$9 (nur bei regex) und {{variable}}.
const fs = process.versions.electron ? require('original-fs') : require('fs');
const path = require('path');
const crypto = require('crypto');

const FUSE_SENTINEL = Buffer.from('dL7pKGdnNz796PbbjQWNKmHXBZaB9tsX', 'ascii');
const FUSE_INTEGRITAET = 4; // EnableEmbeddedAsarIntegrityValidation
const BLOCK = 4 * 1024 * 1024;

// ---------- ASAR lesen/schreiben ----------
function leseAsarKopf(pfad) {
  const fd = fs.openSync(pfad, 'r');
  try {
    const kopf = Buffer.alloc(16);
    if (fs.readSync(fd, kopf, 0, 16, 0) !== 16) throw new Error('app.asar ist zu kurz.');
    if (kopf.readUInt32LE(0) !== 4) throw new Error('Unbekanntes ASAR-Format.');
    const kopfGroesse = kopf.readUInt32LE(4);
    const jsonLaenge = kopf.readUInt32LE(12);
    const json = Buffer.alloc(jsonLaenge);
    fs.readSync(fd, json, 0, jsonLaenge, 16);
    return { header: JSON.parse(json.toString('utf8')), basis: 8 + kopfGroesse, laenge: fs.fstatSync(fd).size };
  } finally { fs.closeSync(fd); }
}

function knoten(header, rel) {
  let n = header;
  for (const teil of rel.split('/')) {
    if (!n || !n.files || !Object.prototype.hasOwnProperty.call(n.files, teil)) return null;
    n = n.files[teil];
  }
  return n && !n.files ? n : null;
}

function leseEintrag(pfad, a, n) {
  if (n.unpacked) throw new Error('Datei liegt außerhalb der app.asar (unpacked) – wird nicht unterstützt.');
  const fd = fs.openSync(pfad, 'r');
  try {
    const b = Buffer.alloc(n.size);
    fs.readSync(fd, b, 0, n.size, a.basis + Number(n.offset));
    return b;
  } finally { fs.closeSync(fd); }
}

function integritaet(daten) {
  const blocks = [];
  for (let i = 0; i < daten.length; i += BLOCK) blocks.push(crypto.createHash('sha256').update(daten.subarray(i, i + BLOCK)).digest('hex'));
  if (!daten.length) blocks.push(crypto.createHash('sha256').update(Buffer.alloc(0)).digest('hex'));
  return { algorithm: 'SHA256', hash: crypto.createHash('sha256').update(daten).digest('hex'), blockSize: BLOCK, blocks };
}

// Neue Archiv-Datei: alles wird sauber neu gepackt (jede Datei einmal, dicht hintereinander).
// Früher wurden nur die geänderten Dateien hinten angehängt und der alte Datenbereich blieb
// stehen - dadurch wuchs die app.asar bei jedem Einspielen um die Größe der geänderten Dateien
// (bei No Asteroids ~7 MB pro Lauf, nach vielen Updates hunderte MB toter Ballast).
async function schreibeAsar(quelle, a, geaendert, ziel) {
  const header = JSON.parse(JSON.stringify(a.header));
  // Alle echten Dateien in Kopf-Reihenfolge einsammeln (Ordner überspringen).
  const reihen = [];
  (function sammle(node, pfad) {
    for (const name of Object.keys(node.files || {})) {
      const info = node.files[name];
      if (info.files) sammle(info, pfad + name + '/');
      else reihen.push({ rel: pfad + name, info });
    }
  })(header, '');
  const plan = [];
  let offset = 0;
  for (const r of reihen) {
    const n = r.info;
    if (n.unpacked || n.link !== undefined || n.linkPath !== undefined) continue; // liegt ausserhalb
    const alt = Number(n.size) || 0;
    const neu = geaendert.has(r.rel) ? geaendert.get(r.rel).length : alt;
    plan.push({ n, rel: r.rel, alt, neu, altOffset: Number(n.offset) || 0 });
    offset += neu;
  }
  // Offsets neu vergeben (relativ zum Datenbereich) und geänderte Größen eintragen.
  offset = 0;
  for (const p of plan) {
    p.n.offset = String(offset);
    p.n.size = p.neu;
    if (p.n.integrity && geaendert.has(p.rel)) p.n.integrity = integritaet(geaendert.get(p.rel));
    offset += p.neu;
  }
  const json = Buffer.from(JSON.stringify(header), 'utf8');
  const pad = (4 - (json.length % 4)) % 4;
  const nutzlast = 4 + json.length + pad;
  const kopf = Buffer.alloc(16);
  kopf.writeUInt32LE(4, 0); kopf.writeUInt32LE(4 + nutzlast, 4); kopf.writeUInt32LE(nutzlast, 8); kopf.writeUInt32LE(json.length, 12);
  fs.writeFileSync(ziel, Buffer.concat([kopf, json, Buffer.alloc(pad)]));
  const fdQuelle = fs.openSync(quelle, 'r');
  const fdZiel = fs.openSync(ziel, 'a');
  try {
    const puffer = Buffer.alloc(2 * 1024 * 1024);
    for (const p of plan) {
      const daten = geaendert.get(p.rel);
      if (daten) { fs.writeSync(fdZiel, daten); continue; }
      let rest = p.alt;
      let von = a.basis + p.altOffset;
      while (rest > 0) {
        const n = Math.min(rest, puffer.length);
        const gelesen = fs.readSync(fdQuelle, puffer, 0, n, von);
        if (!gelesen) break;
        fs.writeSync(fdZiel, puffer, 0, gelesen);
        von += gelesen; rest -= gelesen;
      }
    }
  } finally {
    fs.closeSync(fdQuelle); fs.closeSync(fdZiel);
  }
}

// Kurze Kontrolle der fertig gepackten Datei: Kopf lesbar, geänderte Dateien liegen vollständig
// drin und ihre Prüfsummen stimmen. Echte Fehler fallen so auf, bevor das Spiel überschrieben wird.
function pruefeNeueAsar(pfad, geaendert) {
  const a = leseAsarKopf(pfad);
  let ende = a.basis;
  (function messe(node) {
    for (const name of Object.keys(node.files || {})) {
      const info = node.files[name];
      if (info.files) { messe(info); continue; }
      if (info.unpacked || info.link !== undefined || info.linkPath !== undefined) continue;
      ende = Math.max(ende, a.basis + Number(info.offset) + Number(info.size));
    }
  })(a.header);
  if (ende !== a.laenge) throw new Error(`Die neue app.asar ist unvollständig (${a.laenge} statt ${ende} Bytes) – nichts geändert.`);
  for (const [rel, daten] of geaendert) {
    const n = knoten(a.header, rel);
    if (!n) throw new Error(`Die neue app.asar kennt ${rel} nicht – nichts geändert.`);
    if (Number(n.size) !== daten.length) throw new Error(`Die neue app.asar hat ${rel} falsch abgelegt – nichts geändert.`);
    const gelesen = leseEintrag(pfad, a, n);
    if (!gelesen.equals(daten)) throw new Error(`Die neue app.asar liefert ${rel} beschädigt zurück – nichts geändert.`);
  }
  return true;
}

// ---------- Spec anwenden ----------
function pruefeSpec(s) {
  if (!s || s.format !== 1 || s.typ !== 'asar-patch') throw new Error('Keine gültige ASAR-Patch-Datei (format 1, typ asar-patch).');
  if (typeof s.asar !== 'string' || !s.asar) throw new Error('ASAR-Patch: „asar“ fehlt.');
  if (!Array.isArray(s.dateien) || !s.dateien.length) throw new Error('ASAR-Patch: „dateien“ fehlt.');
}

// `sammel` ist eine Liste: Passt eine Pflicht-Stelle nicht mehr (Spiel aktualisiert), wird sie
// dort vermerkt statt eine Ausnahme zu werfen. So baut der Installer die Mod trotzdem ein und
// meldet den Rest als Hinweis - statt eines roten Fehlers.
function ersetze(text, e, vars, dateiName, sammel) {
  const merke = (grund) => { if (sammel) sammel.push({ datei: dateiName, name: e.name || String(e.suche).slice(0, 40), grund }); };
  const fuelle = (vorlage, gruppen) => vorlage.replace(/\{\{(\w+)\}\}|\$([1-9])/g, (m, v, g) => {
    if (v !== undefined) return Object.prototype.hasOwnProperty.call(vars, v) ? (vars[v] ?? 'null') : m;
    return gruppen ? (gruppen[Number(g)] ?? '') : m;
  });
  let i = -1; let laenge = 0; let neu = null;
  if (e.regex && e.alle) {
    // Alle Treffer ersetzen (z. B. Reste mehrerer alter Patch-Fassungen).
    const re = new RegExp(e.suche, 'g');
    let aus = ''; let letzte = 0; let m; let treffer = 0;
    while ((m = re.exec(text)) !== null) {
      if (!m[0].length) { re.lastIndex++; continue; }
      aus += text.slice(letzte, m.index) + fuelle(e.ersatz, m);
      letzte = m.index + m[0].length;
      if (++treffer > 1000) break;
    }
    if (!treffer) {
      if (e.pflicht !== false) merke('nicht gefunden');
      return { text, ok: false };
    }
    return { text: aus + text.slice(letzte), ok: true };
  }
  if (e.regex) {
    const m = new RegExp(e.suche).exec(text);
    if (m) { i = m.index; laenge = m[0].length; neu = fuelle(e.ersatz, m); }
  } else {
    i = text.indexOf(e.suche);
    if (i >= 0) { laenge = e.suche.length; neu = e.variablenErsetzen ? fuelle(e.ersatz, null) : e.ersatz; }
  }
  if (i < 0) {
    if (e.pflicht !== false) merke('nicht gefunden');
    return { text, ok: false };
  }
  return { text: text.slice(0, i) + neu + text.slice(i + laenge), ok: true };
}

// Liest die Fuse-Bytes einer Electron-.exe (null = nicht gefunden).
function leseFuses(exePfad) {
  const b = fs.readFileSync(exePfad);
  const i = b.indexOf(FUSE_SENTINEL);
  if (i < 0) return null;
  const start = i + FUSE_SENTINEL.length;
  const anzahl = b[start + 1];
  return { puffer: b, position: start + 2, fuses: b.subarray(start + 2, start + 2 + anzahl) };
}

// Baut die gepatchten Dateien in tmpOrdner. Rückgabe: Liste { ziel, kopie } für den Installer.
async function bereiteVor({ specDatei, spielPfad, tmpOrdner, sichererPfad }) {
  let spec;
  try { spec = JSON.parse(fs.readFileSync(specDatei, 'utf8')); } catch (e) { throw new Error(`ASAR-Patch-Datei unlesbar: ${e.message}`); }
  pruefeSpec(spec);
  const asar = sichererPfad(spielPfad, spec.asar);
  if (!fs.existsSync(asar)) throw new Error(`${spec.asar} fehlt im Spielordner – meist hat Steam sie bei einer Dateiprüfung entfernt. Bitte in Steam „Eigenschaften → Installierte Dateien → Spieldateien auf Fehler prüfen“ ausführen; danach hier erneut installieren.`);
  const a = leseAsarKopf(asar);

  // Pfade auflösen (immer aus den ORIGINAL-Dateien)
  const SPIEL_NEU = 'Das Spiel wurde wahrscheinlich aktualisiert. Sobald eine neue Mod-Version im Katalog ist, wird sie hier automatisch angeboten.';
  const lies = (rel) => { const n = knoten(a.header, rel); if (!n) throw new Error(`${rel} gibt es in dieser Spielversion nicht (${SPIEL_NEU})`); return leseEintrag(asar, a, n).toString('utf8'); };
  const geaendert = new Map();
  const fehlend = [];      // Pflicht-Stellen, die nicht mehr passen (Spiel-Update)
  let getroffen = 0;       // wie viele Ersetzungen geklappt haben
  let markerGefunden = false;
  for (const d of spec.dateien) {
    let rel = d.pfad;
    if (!rel && d.pfadAus) {
      const m = new RegExp(d.pfadAus.suche).exec(lies(d.pfadAus.datei));
      if (!m) throw new Error(`Die Spiel-Datei ${d.pfadAus.datei} ist in dieser Spielversion anders aufgebaut. ${SPIEL_NEU}`);
      rel = d.pfadAus.vorlage.replace(/\$([1-9])/g, (x, g) => m[Number(g)] ?? '');
    }
    if (!rel) throw new Error('ASAR-Patch: Datei ohne „pfad“.');
    let text = geaendert.has(rel) ? geaendert.get(rel).toString('utf8') : lies(rel);
    if (spec.marker && text.includes(spec.marker)) markerGefunden = true;
    const vars = {};
    for (const [k, re] of Object.entries(d.variablen || {})) { const m = new RegExp(re).exec(text); vars[k] = m ? m[1] : null; }
    for (const e of d.ersetzungen || []) {
      const r = ersetze(text, e, vars, rel, fehlend);
      text = r.text;
      if (r.ok) getroffen++;
    }
    geaendert.set(rel, Buffer.from(text, 'utf8'));
  }
  // Ist die Mod schon im Spiel? Dann darf nur ein Patch darüber, der die alte Fassung selbst
  // entfernt (spec.ueberschreibbar) – so klappt auch das Update einer per Skript eingespielten Mod.
  if (markerGefunden && !spec.ueberschreibbar) throw new Error('Das Spiel ist schon gepatcht (z. B. mit einem alten Skript). Bitte zuerst in Steam „Dateien auf Fehler prüfen“, dann nochmal installieren.');
  // Nichts passt mehr? Dann würde die Mod gar nichts bewirken - das bleibt ein echter Fehler.
  if (!getroffen && fehlend.length) {
    throw new Error(`Diese Mod passt nicht zur installierten Spielversion (${fehlend.length} Stellen nicht gefunden) – das Spiel wurde wahrscheinlich aktualisiert. Sobald eine neue Mod-Version im Katalog ist, wird sie hier automatisch angeboten.`);
  }

  fs.mkdirSync(tmpOrdner, { recursive: true });
  const ops = [];
  const neueAsar = path.join(tmpOrdner, 'app.asar');
  await schreibeAsar(asar, a, geaendert, neueAsar);
  pruefeNeueAsar(neueAsar, geaendert);
  ops.push({ ziel: asar, kopie: neueAsar, patch: true, marker: spec.marker || null, hinweise: fehlend.slice() });

  if (spec.exe) {
    const exe = sichererPfad(spielPfad, spec.exe);
    if (fs.existsSync(exe)) {
      const f = leseFuses(exe);
      if (f && f.fuses.length > FUSE_INTEGRITAET && f.fuses[FUSE_INTEGRITAET] === 0x31) {
        f.puffer[f.position + FUSE_INTEGRITAET] = 0x30;
        const neueExe = path.join(tmpOrdner, path.basename(exe));
        fs.writeFileSync(neueExe, f.puffer);
        ops.push({ ziel: exe, kopie: neueExe, patch: true });
      }
    }
  }
  return ops;
}

// Kurzer „Fingerabdruck“ einer Datei (Größe + Änderungszeit) – reicht, um ein Spiel-Update zu bemerken.
function fingerabdruck(pfad) {
  try { const s = fs.statSync(pfad); return `${s.size}:${Math.floor(s.mtimeMs)}`; } catch { return null; }
}

// Steckt unsere Marke (z. B. „NA-CHEAT“) noch in der Datei? Dann ist sie unser Patch – auch wenn der
// Fingerabdruck nicht mehr passt (z. B. weil danach nochmals gepatcht wurde). Datei wird stückweise gelesen.
function enthaeltMarker(pfad, marker) {
  if (!marker) return false;
  const suche = Buffer.from(String(marker), 'ascii');
  if (!suche.length) return false;
  try {
    const fd = fs.openSync(pfad, 'r');
    try {
      const groesse = fs.fstatSync(fd).size;
      const puffer = Buffer.alloc(BLOCK);
      let rest = Buffer.alloc(0);
      let pos = 0;
      while (pos < groesse) {
        const n = fs.readSync(fd, puffer, 0, puffer.length, pos);
        if (!n) break;
        pos += n;
        const teil = Buffer.concat([rest, puffer.subarray(0, n)]);
        if (teil.indexOf(suche) >= 0) return true;
        rest = teil.subarray(Math.max(0, teil.length - suche.length + 1));
      }
      return false;
    } finally { fs.closeSync(fd); }
  } catch { return false; }
}

module.exports = { bereiteVor, fingerabdruck, enthaeltMarker, leseAsarKopf, knoten, leseEintrag, leseFuses, ersetze, pruefeSpec, pruefeNeueAsar, schreibeAsar, fs };
