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

// Neue Archiv-Datei: neuer Kopf + alter Datenbereich unverändert + geänderte Dateien hinten angehängt.
// Alle anderen Dateien behalten so ihren Offset (der ist relativ zum Datenbereich).
async function schreibeAsar(quelle, a, geaendert, ziel) {
  const header = JSON.parse(JSON.stringify(a.header));
  let offset = a.laenge - a.basis;
  const anhang = [];
  for (const [rel, daten] of geaendert) {
    const n = knoten(header, rel);
    n.offset = String(offset);
    n.size = daten.length;
    if (n.integrity) n.integrity = integritaet(daten);
    offset += daten.length;
    anhang.push(daten);
  }
  const json = Buffer.from(JSON.stringify(header), 'utf8');
  const pad = (4 - (json.length % 4)) % 4;
  const nutzlast = 4 + json.length + pad;
  const kopf = Buffer.alloc(16);
  kopf.writeUInt32LE(4, 0); kopf.writeUInt32LE(4 + nutzlast, 4); kopf.writeUInt32LE(nutzlast, 8); kopf.writeUInt32LE(json.length, 12);
  fs.writeFileSync(ziel, Buffer.concat([kopf, json, Buffer.alloc(pad)]));
  await new Promise((ok, fehler) => {
    const r = fs.createReadStream(quelle, { start: a.basis });
    const w = fs.createWriteStream(ziel, { flags: 'a' });
    r.on('error', fehler); w.on('error', fehler); w.on('finish', ok);
    r.pipe(w);
  });
  for (const d of anhang) fs.appendFileSync(ziel, d);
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

module.exports = { bereiteVor, fingerabdruck, enthaeltMarker, leseAsarKopf, knoten, leseEintrag, leseFuses, ersetze, pruefeSpec, fs };
