'use strict';
/* global awd */
// Oberfläche von AIs Wet Dream. Kein Framework – nur kleine Helfer. Texte immer per textContent (kein HTML-Einschleusen).

let S = null; // Zustand vom Hauptprozess
const ui = { ansicht: 'entdecken', spielId: null, kategorie: 'alle', suche: '', spielSuche: '', adminTab: 'upload' };
const F = neuesFormular(); // Upload-Formular (bleibt beim Neuzeichnen erhalten)
const G = neuesSpielFormular();

// ---------- Helfer ----------
function h(tag, attrs, ...kinder) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style') Object.assign(el.style, v);
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'value') el.value = v;
    else if (k === 'checked') el.checked = !!v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kinder.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}
const $ = (id) => document.getElementById(id);
const leeren = (el) => { while (el.firstChild) el.firstChild.remove(); return el; };

function farbe(text) {
  let x = 0;
  for (const c of String(text)) x = (x * 31 + c.charCodeAt(0)) >>> 0;
  const a = x % 360;
  return `linear-gradient(135deg, hsl(${a} 65% 45%), hsl(${(a + 50) % 360} 70% 30%))`;
}
function kuerzel(name) {
  const w = String(name).replace(/[^A-Za-z0-9ÄÖÜäöü ]/g, ' ').split(/\s+/).filter(Boolean);
  return ((w[0] || '?')[0] + (w[1] ? w[1][0] : (w[0] || '')[1] || '')).toUpperCase();
}
// Spiel-Kachel: Profilbild, sonst Anfangsbuchstaben auf eingefärbtem Grund.
function spielKachel(s, { gross = false } = {}) {
  const el = h('span', { class: `kachel ${gross ? 'gross' : ''}`, style: { background: farbe(s.name) } });
  if (s.bild) el.append(h('img', { src: s.bild, alt: '', loading: 'lazy', onerror: (e) => { e.target.remove(); el.textContent = kuerzel(s.name); } }));
  else el.textContent = kuerzel(s.name);
  return el;
}
function groesse(b) {
  const n = Number(b) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1048576) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1073741824) return `${(n / 1048576).toFixed(1)} MB`;
  return `${(n / 1073741824).toFixed(2)} GB`;
}
function datum(iso) { try { return new Date(iso).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }); } catch { return ''; } }
function vergleiche(a, b) {
  const pa = String(a).split(/[-+]/)[0].split('.').map(Number); const pb = String(b).split(/[-+]/)[0].split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) { const d = (pa[i] || 0) - (pb[i] || 0); if (d) return d; }
  return 0;
}
function naechsteVersion(v) { const t = String(v || '1.0.0').split(/[-+]/)[0].split('.').map((x) => parseInt(x, 10) || 0); while (t.length < 3) t.push(0); t[t.length - 1]++; return t.join('.'); }
function slug(t) { return String(t || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60); }

function toast(text, art = '') {
  const t = h('div', { class: `toast ${art}` }, text);
  $('toasts').append(t);
  setTimeout(() => t.remove(), art === 'schlecht' ? 9000 : 4500);
}

async function ruf(promise, { still = false } = {}) {
  const r = await promise;
  if (!r || !r.ok) { if (!still) toast((r && r.fehler) || 'Unbekannter Fehler', 'schlecht'); throw new Error((r && r.fehler) || 'Fehler'); }
  return r.daten;
}

function setzeZustand(z) { if (z) S = z; zeichne(); }

const spielVon = (id) => S.spiele.find((s) => s.id === id);
const katName = (k) => (S.kategorien && S.kategorien[k]) || k;

// ---------- Dialog ----------
function dialog(inhalt, { breit = false } = {}) {
  const d = leeren($('dialog'));
  d.style.width = breit ? 'min(900px, 100%)' : '';
  d.append(...[].concat(inhalt));
  $('schleier').hidden = false;
}
function schliesseDialog() { $('schleier').hidden = true; leeren($('dialog')); }
$('schleier').addEventListener('mousedown', (e) => { if (e.target === $('schleier')) schliesseDialog(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('schleier').hidden) schliesseDialog(); });

function frage(titel, text, { ja = 'OK', nein = 'Abbrechen', gefahr = false, extra = null } = {}) {
  return new Promise((resolve) => {
    const fertig = (w) => { schliesseDialog(); resolve(w); };
    dialog([
      h('div', { class: 'dkopf' }, h('h2', {}, titel)),
      h('div', { class: 'dinhalt' },
        h('p', { class: 'besch' }, text),
        extra,
        h('div', { class: 'knopfreihe' },
          h('button', { class: 'knopf', onclick: () => fertig(false) }, nein),
          h('button', { class: `knopf ${gefahr ? 'gefahr' : 'haupt-k'}`, onclick: () => fertig(true) }, ja))),
    ]);
  });
}

// Drei Knöpfe: gibt 'a', 'b' oder 'c' zurück.
function frageDrei(titel, text, { a, b, c }) {
  return new Promise((resolve) => {
    const fertig = (w) => { schliesseDialog(); resolve(w); };
    dialog([
      h('div', { class: 'dkopf' }, h('h2', {}, titel)),
      h('div', { class: 'dinhalt' },
        h('p', { class: 'besch', style: { whiteSpace: 'pre-wrap' } }, text),
        h('div', { class: 'knopfreihe' },
          h('button', { class: 'knopf', onclick: () => fertig('c') }, c),
          h('button', { class: 'knopf', onclick: () => fertig('b') }, b),
          h('button', { class: 'knopf haupt-k', onclick: () => fertig('a') }, a))),
    ]);
  });
}

// ---------- Fortschritt ----------
awd.beiFortschritt((f) => {
  const box = $('fortschritt');
  if (!f) { box.hidden = true; return; }
  box.hidden = false;
  const balken = $('fbalken');
  const texte = { download: 'Lade herunter', installieren: 'Installiere', pruefsummen: 'Berechne Prüfsummen', release: 'Lege Release auf GitHub an', upload: 'Lade hoch', katalog: 'Aktualisiere den Katalog', patchen: 'Passe Spieldateien an (kann etwas dauern)' };
  let t = texte[f.schritt] || f.schritt;
  if (f.datei) t += ` – ${f.datei}${f.von > 1 ? ` (${f.nr}/${f.von})` : ''}`;
  if (f.gesamt) { t += ` · ${groesse(f.geladen)} / ${groesse(f.gesamt)}`; balken.classList.remove('unbestimmt'); balken.style.width = `${Math.min(100, (f.geladen / f.gesamt) * 100).toFixed(1)}%`; } else balken.classList.add('unbestimmt');
  $('ftext').textContent = t;
});

// ---------- Seitenleiste ----------
document.querySelectorAll('#nav button').forEach((b) => b.addEventListener('click', () => { ui.ansicht = b.dataset.ansicht; ui.spielId = null; zeichne(); }));
$('btnErkennen').addEventListener('click', async () => { setzeZustand(await ruf(awd.spieleErkennen())); toast('Spiele neu gesucht.'); });
$('spielSuche').addEventListener('input', (e) => { ui.spielSuche = e.target.value; zeichneSeite(); });

// Versteckter Zugang zum Admin-Bereich (nur in der eigenen, nicht-öffentlichen Version):
// Strg+Umschalt+A drücken oder die Adresse mit #admin öffnen.
function adminZeigen() {
  if (S.app.oeffentlich) return;
  ui.adminOffen = true; ui.ansicht = 'admin'; ui.spielId = null;
  try { zeichne(); } catch { /* noch nicht bereit */ }
}
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.shiftKey && String(e.key).toLowerCase() === 'a') { e.preventDefault(); adminZeigen(); }
});
if (location.hash === '#admin') adminZeigen();

function modsFuer(spielId) { return S.mods.filter((m) => m.spiel === spielId); }

function zeichneSeite() {
  // Admin-Bereich sieht nur, wer ihn auf diesem PC eingerichtet hat (oder ihn gerade offen hat).
  // In der öffentlichen Version gibt es ihn gar nicht; dort ist auch kein Admin-Befehl vorhanden.
  // Versteckter Zugang in der eigenen (Admin-)Version: Strg+Umschalt+A oder #admin in der Adresse.
  const adminKnopf = document.querySelector('#nav button[data-ansicht="admin"]');
  const adminSichtbar = !S.app.oeffentlich && (!!S.admin.eingerichtet || ui.ansicht === 'admin' || ui.adminOffen === true);
  if (adminKnopf) adminKnopf.hidden = !adminSichtbar;
  if (!adminSichtbar && ui.ansicht === 'admin') ui.ansicht = 'entdecken';

  document.querySelectorAll('#nav button').forEach((b) => b.classList.toggle('aktiv', !ui.spielId && b.dataset.ansicht === ui.ansicht));
  const n = Object.keys(S.installiert).length;
  $('zahlInstalliert').textContent = n ? (S.updates.length ? `${n} · ${S.updates.length}↑` : n) : '';
  const am = $('adminMarke'); am.textContent = S.admin.angemeldet ? 'an' : ''; am.className = S.admin.angemeldet ? 'an' : '';
  $('appVersion').textContent = `Mod-Manager · v${S.app.version}`;

  const liste = leeren($('spieleListe'));
  const q = ui.spielSuche.trim().toLowerCase();
  const sp = S.spiele
    .filter((s) => !q || s.name.toLowerCase().includes(q))
    .map((s) => ({ s, mods: modsFuer(s.id).length }))
    .sort((a, b) => (!!b.s.pfad - !!a.s.pfad) || (b.mods - a.mods) || a.s.name.localeCompare(b.s.name, 'de'));
  for (const { s, mods } of sp) {
    liste.append(h('button', { class: `spiel ${ui.spielId === s.id ? 'aktiv' : ''}`, title: s.pfad || 'Nicht gefunden', onclick: () => { ui.spielId = s.id; ui.ansicht = 'spiel'; ui.kategorie = 'alle'; zeichne(); } },
      spielKachel(s),
      h('span', { class: 'n' }, s.name, h('small', {}, `${mods} ${mods === 1 ? 'Mod' : 'Mods'}${s.pfad ? ` · ${s.quelle || 'gefunden'}` : ''}`)),
      h('span', { class: `punkt ${s.pfad ? 'an' : ''}` })));
  }

  const f = leeren($('fuss'));
  const k = S.katalog;
  if (S.einreichen && (S.einreichen.url || S.einreichen.text)) {
    f.append(h('button', { class: 'knopf breit', style: { marginBottom: '10px' }, onclick: zeigeEinreichen }, '✎ Eigene Mod einreichen'));
  }
  f.append(
    h('div', {}, k.quelle === 'online' ? `Katalog online · ${datum(k.aktualisiert)}` : k.quelle === 'cache' ? 'Katalog: gespeicherte Fassung' : 'Kein Katalog'),
    h('div', {}, h('a', { onclick: async () => { setzeZustand(await ruf(awd.katalogLaden())); toast('Katalog neu geladen.'); } }, 'Neu laden'), ' · ', h('a', { onclick: () => awd.linkOeffnen(S.app.repoUrl) }, S.app.repo)),
    h('div', {}, `App v${S.app.version}${updateText() ? ` · ${updateText()}` : ''} · `, h('a', { onclick: async () => { try { await ruf(awd.updatePruefen()); } catch { /* Meldung */ } } }, 'Nach Updates suchen')),
    S.app.entwicklung ? h('div', { style: { color: 'var(--warn)' } }, 'Entwicklermodus (Test-Server)') : '',
  );
}

// ---------- Mod-Karten ----------
function modStatus(m) {
  const e = S.installiert[m.id];
  if (!e) return { art: 'neu' };
  if (vergleiche(m.version, e.version) > 0) return { art: 'update', alt: e.version };
  if ((S.veraltet || {})[m.id]) return { art: 'veraltet' };
  return { art: 'aktuell' };
}

function modBild(m, { gross = false } = {}) {
  const sp = spielVon(m.spiel);
  const b = h('div', { class: 'bild', style: { background: farbe((sp ? sp.name : m.spiel) + m.name) } });
  if (m.bild) b.append(h('img', { src: m.bild, alt: '', loading: 'lazy', onerror: (e) => e.target.remove() }));
  else b.append(h('span', { class: 'gross', style: gross ? { fontSize: '44px' } : {} }, kuerzel(m.name)));
  b.append(h('span', { class: `marke ${m.kategorie}` }, katName(m.kategorie)));
  if (m.versteckt) b.append(h('span', { class: 'ecke marke versteckt' }, 'versteckt'));
  else if (m.nurEinzelspieler) b.append(h('span', { class: 'ecke marke warn' }, 'Nur Einzelspieler'));
  return b;
}

function installKnopf(m, { breit = false } = {}) {
  const st = modStatus(m);
  if (st.art === 'aktuell') return h('button', { class: `knopf gut ${breit ? 'breit' : ''}`, onclick: (e) => { e.stopPropagation(); zeigeMod(m); } }, '✓ Installiert');
  if (st.art === 'update') return h('button', { class: `knopf haupt-k ${breit ? 'breit' : ''}`, onclick: (e) => { e.stopPropagation(); installiere(m); } }, `Update ${st.alt} → ${m.version}`);
  if (st.art === 'veraltet') return h('button', { class: `knopf haupt-k ${breit ? 'breit' : ''}`, title: 'Das Spiel wurde aktualisiert und hat die Mod dabei entfernt.', onclick: (e) => { e.stopPropagation(); installiere(m, { reparieren: true }); } }, 'Spiel-Update: neu anwenden');
  return h('button', { class: `knopf haupt-k ${breit ? 'breit' : ''}`, onclick: (e) => { e.stopPropagation(); installiere(m); } }, 'Installieren');
}

function karte(m) {
  const sp = spielVon(m.spiel);
  return h('div', { class: 'karte', onclick: () => zeigeMod(m) },
    modBild(m),
    h('div', { class: 'text' },
      h('h3', {}, m.name),
      h('div', { class: 'meta' }, `${sp ? sp.name : m.spiel} · v${m.version} · ${groesse((m.dateien || []).reduce((a, d) => a + (d.groesse || 0), 0))}${neuerungen(m).length ? ` · neu: v${neuerungen(m)[0].version}` : ''}`),
      h('div', { class: 'besch' }, m.beschreibung || 'Keine Beschreibung.'),
      h('div', { class: 'unten' }, installKnopf(m, { breit: true }))));
}

function chips(mods) {
  const zahl = {};
  for (const m of mods) zahl[m.kategorie] = (zahl[m.kategorie] || 0) + 1;
  return h('div', { class: 'chips' },
    h('button', { class: `chip ${ui.kategorie === 'alle' ? 'aktiv' : ''}`, onclick: () => { ui.kategorie = 'alle'; zeichne(); } }, `Alle (${mods.length})`),
    Object.keys(S.kategorien).filter((k) => zahl[k]).map((k) => h('button', { class: `chip ${ui.kategorie === k ? 'aktiv' : ''}`, onclick: () => { ui.kategorie = k; zeichne(); } }, `${katName(k)} (${zahl[k]})`)));
}

function filtere(mods) {
  const q = ui.suche.trim().toLowerCase();
  return mods
    .filter((m) => ui.kategorie === 'alle' || m.kategorie === ui.kategorie)
    .filter((m) => !q || `${m.name} ${m.beschreibung} ${(spielVon(m.spiel) || {}).name}`.toLowerCase().includes(q))
    .sort((a, b) => String(b.veroeffentlicht).localeCompare(String(a.veroeffentlicht)));
}

// Neuerungen einer Mod: die Zeilen „NEU in 1.5.37: …“ aus der Beschreibung, neueste zuerst.
function neuerungen(m) {
  const out = [];
  for (const roh of String(m.beschreibung || '').split(/\n+/)) {
    const t = roh.replace(/^\s*[-•*]\s*/, '').trim();
    const mm = t.match(/^NEU in ([0-9][^\s:]*)\s*[:–-]\s*(.+)$/i);
    if (mm) out.push({ version: mm[1], text: mm[2].trim() });
  }
  return out;
}

// Aufklappbarer Kasten (ohne Neuzeichnen – der Zustand bleibt beim Auf-/Zuklappen erhalten).
function klapp(titel, inhalt, { offen = false, zusatz = null } = {}) {
  const d = h('details', { class: 'klapp', open: offen });
  d.append(h('summary', {}, h('span', {}, titel), zusatz ? h('span', { class: 'klappZusatz' }, zusatz) : null), h('div', { class: 'klappInhalt' }, inhalt));
  return d;
}

function suchfeld() {
  const s = h('input', { class: 'suche', placeholder: 'Mods durchsuchen …', value: ui.suche });
  s.addEventListener('input', () => { ui.suche = s.value; const r = $('raster'); if (r) { const neu = rasterInhalt(ui.ansicht === 'spiel' ? modsFuer(ui.spielId) : S.mods); r.replaceWith(neu); } });
  return s;
}

function rasterInhalt(mods) {
  const liste = filtere(mods);
  if (!liste.length) {
    return h('div', { class: 'leer', id: 'raster' }, h('b', {}, S.mods.length ? 'Nichts gefunden' : 'Noch keine Mods im Katalog'),
      S.mods.length ? 'Andere Suche oder Kategorie probieren.' : (S.admin.eingerichtet ? 'Im Admin-Bereich kannst du die erste Mod hochladen.' : 'Sobald der Admin Mods hochlädt, erscheinen sie hier.'));
  }
  return h('div', { class: 'raster', id: 'raster' }, liste.map(karte));
}

// ---------- Ansichten ----------
// Startseite: kurze, ehrliche Übersicht „Was kann die App“ + Tabelle aller Mods (Version, Koop).
function uebersicht() {
  const instal = Object.keys(S.installiert).length;
  const gefunden = S.spiele.filter((s) => s.pfad).length;
  const kats = Object.keys(S.kategorien).filter((k) => S.mods.some((m) => m.kategorie === k)).map(katName);

  const kann = [
    ['Spiele finden', `${S.spiele.length} Spiele im Katalog, ${gefunden} davon auf diesem PC gefunden (Steam, Epic, GOG oder eigener Ordner).`],
    ['Mods installieren', 'Ein Klick: die App lädt die Dateien und legt sie an die richtige Stelle. Was nicht passt, wird als Hinweis gemeldet statt abzubrechen.'],
    ['Aktualisieren', 'Neue Mod-Versionen werden erkannt und lassen sich einzeln oder alle auf einmal einspielen.'],
    ['Spiel-Patches (ASAR)', 'Mods für Electron-Spiele wie No Asteroids werden direkt in die app.asar gebaut – mit Sicherung des Originals. Nach einem Spiel-Update zeigt die App „Spiel-Update: neu anwenden“.'],
    ['Vanilla-Schalter', 'Pro Spiel lassen sich alle Mods deaktivieren und mit einem Klick wieder aktivieren (z. B. wenn eine Mod das Spiel stört).'],
    ['Start & Ordner', 'Spiel direkt starten, Spielordner öffnen, Ordner von Hand wählen oder über die .exe erkennen lassen.'],
    ['Deinstallieren', 'Mod-Dateien werden entfernt und überschriebene Originale zurückgelegt.'],
    ['App-Updates', 'Prüfen, „Das ist neu“ ansehen, herunterladen – die App aktualisiert sich selbst.'],
  ];

  const wissen = [
    `Installiert: ${instal} ${instal === 1 ? 'Mod' : 'Mods'}${S.updates.length ? `, davon ${S.updates.length} mit Update` : ''}.`,
    'Cheats nur im Einzelspieler bzw. offline benutzen. In Online-Spielen mit Anti-Cheat droht ein Bann.',
    'Koop: Was eine Mod im Koop kann, steht in ihrer Beschreibung und in der Spalte „Koop“ unten. Bei Client-Mods (Cheat-Menüs) gilt: nur das, was das Spiel dem Host erlaubt – der Host kann Schläge ablehnen.',
    'Nach einem Spiel-Update ist eine ASAR-Mod erst mal weg – die App erkennt das und bietet „neu anwenden“ an.',
    'Steam „Dateien prüfen“ entfernt ASAR-Mods ebenfalls. Dann einfach neu anwenden.',
    'Mods ohne Gewähr: prüfe fremde Dateien, bevor du sie installierst.',
  ];

  const zeilen = [...S.mods].sort((a, b) => ((spielVon(a.spiel) || {}).name || '').localeCompare((spielVon(b.spiel) || {}).name || '', 'de') || a.name.localeCompare(b.name, 'de')).map((m) => {
    const e = S.installiert[m.id];
    const neu = neuerungen(m);
    const koopText = m.koop || (m.nurEinzelspieler ? 'nein – nur Einzelspieler' : 'nicht angegeben');
    return h('tr', {},
      h('td', {}, h('b', {}, m.name), e ? h('span', { class: 'marke gut', style: { marginLeft: '8px' } }, 'installiert') : null),
      h('td', {}, (spielVon(m.spiel) || {}).name || m.spiel),
      h('td', {}, `v${m.version}`, neu.length ? h('div', { class: 'pfad' }, `neu: v${neu[0].version}`) : null),
      h('td', {}, koopText),
      h('td', {}, katName(m.kategorie)));
  });

  return [
    klapp('Was kann diese App alles?', h('div', { class: 'uebersicht' },
      h('div', {},
        h('div', { class: 'kleinKopf' }, 'In der App'),
        h('table', { class: 'tabelle klein' }, h('tbody', {}, kann.map(([t, x]) => h('tr', {}, h('td', {}, h('b', {}, t)), h('td', {}, x)))))),
      h('div', {},
        h('div', { class: 'kleinKopf' }, 'Gut zu wissen'),
        h('ul', { class: 'punktliste' }, wissen.map((x) => h('li', {}, x))),
        h('div', { class: 'kleinKopf', style: { marginTop: '14px' } }, 'Mod-Arten'),
        h('div', { class: 'chips', style: { marginBottom: '0' } }, kats.map((k) => h('span', { class: 'chip' }, k))))),
      { zusatz: `${S.mods.length} Mods · ${S.spiele.length} Spiele` }),
    klapp('Alle Mods mit Version und Koop auf einen Blick', h('table', { class: 'tabelle' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Mod'), h('th', {}, 'Spiel'), h('th', {}, 'Version'), h('th', {}, 'Koop'), h('th', {}, 'Art'))),
      h('tbody', {}, zeilen.length ? zeilen : h('tr', {}, h('td', { colspan: 5 }, 'Noch keine Mods im Katalog.')))),
    { zusatz: `${S.mods.length} Einträge` }),
  ];
}

function ansichtEntdecken() {
  return [
    h('div', { class: 'kopf' },
      h('div', {}, h('h1', {}, 'Entdecken'), h('p', {}, 'Mods, Cheat-Menüs, Kosmetik und Mehrspieler-Erweiterungen – mit einem Klick installiert.')),
      h('div', { class: 'rechts' }, suchfeld())),
    uebersicht(),
    chips(S.mods),
    rasterInhalt(S.mods),
  ];
}

function ansichtSpiel() {
  const s = spielVon(ui.spielId);
  if (!s) { ui.ansicht = 'entdecken'; return ansichtEntdecken(); }
  const mods = modsFuer(s.id);
  const spielUpdates = updatesFuer(s.id);
  const eigeneInst = Object.values(S.installiert).filter((e) => e.spiel === s.id);
  const deaktiviert = eigeneInst.some((e) => e.deaktiviert);
  const aktiveAnzahl = eigeneInst.filter((e) => !e.deaktiviert).length;
  return [
    h('div', { class: 'spielKopf' },
      spielKachel(s, { gross: true }),
      h('div', { class: 'info' },
        h('h1', {}, s.name),
        s.pfad ? h('div', { class: 'pfad' }, `${s.quelle === 'manuell' ? 'Von dir gewählt' : `Gefunden über ${s.quelle}`}: ${s.pfad}`) : h('div', { class: 'hinweis' }, 'Nicht gefunden – wenn du das Spiel hast, wähle bitte den Spielordner.'),
        s.hinweis ? h('div', { class: 'hinweis' }, `⚠ ${s.hinweis}`) : null,
        spielUpdates.length ? h('div', { class: 'updatezeile' }, `↑ ${spielUpdates.length} ${spielUpdates.length === 1 ? 'Mod hat ein Update' : 'Mods haben Updates'}`, h('button', { class: 'knopf gut', onclick: () => alleUpdates(s.id) }, 'Jetzt aktualisieren')) : null,
        deaktiviert ? h('div', { class: 'modstatus aus' }, '● Mods deaktiviert – das Spiel startet überall (Steam, Desktop, Launcher) als Vanilla.')
          : (aktiveAnzahl ? h('div', { class: 'modstatus an' }, `● ${aktiveAnzahl} ${aktiveAnzahl === 1 ? 'Mod aktiv' : 'Mods aktiv'} – wirkt bei jedem Start, auch über Steam/Desktop.`) : null)),
      h('div', { class: 'aktionen' },
        s.pfad ? h('button', { class: 'knopf', onclick: () => spielStarten(s, spielUpdates) }, '▶ Spiel starten') : null,
        deaktiviert ? h('button', { class: 'knopf gut', onclick: () => modsAktivieren(s) }, '↻ Mods aktivieren')
          : (aktiveAnzahl ? h('button', { class: 'knopf', title: 'Mod-Dateien aus dem Spielordner nehmen, damit du normal über Steam/Desktop als Vanilla spielen kannst. Deine Mods bleiben gemerkt.', onclick: () => modsDeaktivieren(s) }, 'Mods deaktivieren (Vanilla)') : null),
        s.pfad ? h('button', { class: 'knopf', onclick: () => awd.ordnerOeffnen(s.id) }, 'Ordner öffnen') : null,
        h('button', { class: 'knopf', onclick: async () => setzeZustand(await ruf(awd.ordnerWaehlen(s.id))) }, s.pfad ? 'Anderen Ordner' : 'Spielordner wählen'),
        h('button', { class: 'knopf', title: 'Statt des Ordners die .exe des Spiels wählen – der Ordner wird daraus ermittelt.', onclick: async () => setzeZustand(await ruf(awd.exeWaehlen(s.id))) }, 'Über .exe wählen'),
        s.quelle === 'manuell' ? h('button', { class: 'knopf', onclick: async () => setzeZustand(await ruf(awd.ordnerZuruecksetzen(s.id))) }, 'Automatisch') : null)),
    h('div', { class: 'kopf' }, h('div', {}, h('h1', { style: { fontSize: '19px' } }, `Mods für ${s.name}`)), h('div', { class: 'rechts' }, suchfeld())),
    chips(mods),
    rasterInhalt(mods),
  ];
}

function ansichtInstalliert() {
  const eintraege = Object.entries(S.installiert);
  const kopf = h('div', { class: 'kopf' }, h('div', {}, h('h1', {}, 'Installiert'), h('p', {}, eintraege.length ? `${eintraege.length} Mods installiert${S.updates.length ? ` · ${S.updates.length} Updates verfügbar` : ''}` : 'Noch nichts installiert.')),
    S.updates.length ? h('div', { class: 'rechts' }, h('button', { class: 'knopf haupt-k', onclick: alleUpdates }, `Alle ${S.updates.length} Updates installieren`)) : null);
  if (!eintraege.length) return [kopf, h('div', { class: 'leer' }, h('b', {}, 'Leer hier'), 'Unter „Entdecken“ findest du Mods für deine Spiele.')];
  const zeilen = eintraege.sort((a, b) => a[1].name.localeCompare(b[1].name, 'de')).map(([id, e]) => {
    const m = S.mods.find((x) => x.id === id);
    const sp = spielVon(e.spiel);
    const upd = S.updates.find((u) => u.id === id);
    return h('tr', { style: e.deaktiviert ? { opacity: '.6' } : {} },
      h('td', {}, h('b', {}, e.name), h('div', { class: 'pfad' }, e.deaktiviert ? 'deaktiviert (Vanilla)' : `${(e.dateien || []).length} Dateien · ${datum(e.zeit)}`)),
      h('td', {}, sp ? sp.name : e.spiel),
      h('td', {}, `v${e.version}`, e.deaktiviert ? h('span', { class: 'marke warn', style: { marginLeft: '8px' } }, 'deaktiviert') : null, upd ? h('span', { class: 'marke warn', style: { marginLeft: '8px' } }, `neu: ${upd.neu}`) : null, !m ? h('span', { class: 'marke versteckt', style: { marginLeft: '8px' } }, 'nicht mehr im Katalog') : null),
      h('td', { class: 'r' },
        ...(e.starter || []).map((p) => h('button', { class: 'knopf', style: { marginRight: '6px' }, onclick: () => starteExe(id, p) }, `▶ ${p.split(/[\\/]/).pop()}`)),
        upd && m ? h('button', { class: 'knopf haupt-k', style: { marginRight: '6px' }, onclick: () => installiere(m) }, 'Update') : null,
        h('button', { class: 'knopf gefahr', onclick: () => deinstalliere(id, e.name) }, 'Deinstallieren')));
  });
  return [kopf, h('table', { class: 'tabelle' }, h('thead', {}, h('tr', {}, h('th', {}, 'Mod'), h('th', {}, 'Spiel'), h('th', {}, 'Version'), h('th', {}, ''))), h('tbody', {}, zeilen))];
}

// ---------- Mod-Details ----------
function zeigeMod(m) {
  const sp = spielVon(m.spiel);
  const e = S.installiert[m.id];
  const deps = (m.abhaengigkeiten || []).map((id) => S.mods.find((x) => x.id === id) || { id, name: id });
  const hatExe = (m.dateien || []).some((d) => d.art === 'exe');
  const neu = neuerungen(m);
  dialog([
    modBild(m, { gross: true }),
    h('div', { class: 'dkopf' },
      h('div', {}, h('h2', {}, m.name), h('div', { class: 'meta', style: { color: 'var(--leise)' } }, `${sp ? sp.name : m.spiel} · Version ${m.version} · von ${m.autor || 'Admin'} · ${datum(m.veroeffentlicht)}`)),
      h('button', { class: 'mini x', onclick: schliesseDialog, title: 'Schließen' }, '✕')),
    h('div', { class: 'dinhalt' },
      m.nurEinzelspieler ? h('div', { class: 'warnbox' }, '⚠ Nur im Einzelspieler bzw. Offline-Modus verwenden. In Online-Spielen kann das zu einem Bann führen.') : null,
      (S.veraltet || {})[m.id] ? h('div', { class: 'warnbox' }, 'Das Spiel wurde aktualisiert und hat dabei die Mod entfernt. Klick auf „Spiel-Update: neu anwenden“.') : null,
      (m.dateien || []).some((d) => d.art === 'asarpatch') ? h('div', { class: 'infobox' }, 'Diese Mod passt Spieldateien direkt an (mit Backup). Nach einem Spiel-Update muss sie neu angewendet werden – die App zeigt das an. Steam „Dateien prüfen“ entfernt sie ebenfalls.') : null,
      hatExe ? h('div', { class: 'infobox' }, 'Enthält ein Programm (.exe). Windows SmartScreen oder dein Virenscanner fragen eventuell nach – das ist bei Trainern und Cheat-Menüs leider normal. Installiere nur, wenn du dem Admin vertraust.') : null,
      h('p', { class: 'besch' }, m.beschreibung || 'Keine Beschreibung.'),
      m.koop ? h('div', { class: 'infobox' }, h('b', {}, 'Koop & Mehrspieler: '), m.koop) : null,
      neu.length ? klapp(`Neuerungen (${neu.length})`, h('ul', { class: 'punktliste' }, neu.map((n) => h('li', {}, h('b', {}, `v${n.version}`), ` – ${n.text}`))), { zusatz: `neueste: v${neu[0].version}` }) : null,
      h('div', { class: 'fakten' },
        h('div', {}, h('small', {}, 'Kategorie'), katName(m.kategorie)),
        h('div', {}, h('small', {}, 'Größe'), groesse((m.dateien || []).reduce((a, d) => a + (d.groesse || 0), 0))),
        h('div', {}, h('small', {}, 'Status'), e ? `Installiert (v${e.version})` : 'Nicht installiert'),
        h('div', {}, h('small', {}, 'Koop'), m.koop || (m.nurEinzelspieler ? 'nur Einzelspieler' : 'nicht angegeben')),
        h('div', {}, h('small', {}, 'Braucht'), deps.length ? deps.map((d) => d.name).join(', ') : 'nichts weiter')),
      h('div', { style: { color: 'var(--leise)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '.6px' } }, 'Dateien'),
      h('div', { class: 'dateiliste' }, (m.dateien || []).map((d) => h('div', {}, h('b', {}, d.name), h('span', { class: 'marke' }, d.art), h('span', { class: 'pfad' }, `${zielText(sp, d)} · ${groesse(d.groesse)}`)))),
      !sp || !sp.pfad ? h('div', { class: 'warnbox' }, `${sp ? sp.name : 'Das Spiel'} wurde auf diesem PC nicht gefunden. Beim Installieren wirst du nach dem Spielordner gefragt.`) : null,
      h('div', { class: 'knopfreihe' },
        e ? (e.starter || []).map((p) => h('button', { class: 'knopf', onclick: () => starteExe(m.id, p) }, `▶ ${p.split(/[\\/]/).pop()} starten`)) : null,
        e ? h('button', { class: 'knopf gefahr', onclick: () => deinstalliere(m.id, m.name) }, 'Deinstallieren') : null,
        e && modStatus(m).art === 'aktuell' ? h('button', { class: 'knopf', onclick: () => installiere(m, { reparieren: true }) }, 'Neu installieren') : null,
        installKnopf(m))),
  ]);
}

function zielText(sp, d) {
  if (d.art === 'asarpatch') return 'patcht die app.asar (mit Backup)';
  const z = d.ziel || (d.art === 'exe' ? '@werkzeuge' : '@spiel');
  if (z === '@spiel') return 'Spielordner';
  if (z === '@werkzeuge') return 'Werkzeug-Ordner der App';
  if (z.startsWith('@')) return (sp && sp.ziele && sp.ziele[z.slice(1)]) || z;
  return z;
}

// ---------- Aktionen ----------
async function installiere(m, { reparieren = false } = {}) {
  let sp = spielVon(m.spiel);
  if (!sp) { toast('Unbekanntes Spiel.', 'schlecht'); return; }
  if (!sp.pfad) {
    const ok = await frage(`${sp.name} nicht gefunden`, `Damit „${m.name}“ installiert werden kann, brauche ich den Spielordner von ${sp.name}.\nNormalerweise ist das …\\steamapps\\common\\${(sp.ordner && sp.ordner[0]) || sp.name}`, { ja: 'Ordner wählen' });
    if (!ok) return;
    setzeZustand(await ruf(awd.ordnerWaehlen(sp.id)));
    sp = spielVon(m.spiel);
    if (!sp.pfad) return;
  }
  const exes = (m.dateien || []).filter((d) => d.art === 'exe');
  if (m.nurEinzelspieler || exes.length) {
    const ok = await frage(`${m.name} installieren?`,
      [m.nurEinzelspieler ? 'Bitte nur im Einzelspieler bzw. offline benutzen – online droht ein Bann.' : null,
        exes.length ? `Enthält ${exes.length === 1 ? 'ein Programm' : `${exes.length} Programme`}: ${exes.map((d) => d.name).join(', ')}.` : null].filter(Boolean).join('\n\n'),
      { ja: reparieren ? 'Neu installieren' : 'Installieren' });
    if (!ok) return;
  }
  schliesseDialog();
  try {
    const r = await ruf(awd.installieren(m.id));
    setzeZustand(r.zustand);
    const mit = r.installiert.filter((id) => id !== m.id).map((id) => (S.mods.find((x) => x.id === id) || { name: id }).name);
    toast(`${m.name} ${reparieren ? 'neu ' : ''}installiert${mit.length ? ` (mit ${mit.join(', ')})` : ''}.`, 'gut');
    // Nach einem Spiel-Update passen einzelne Stellen nicht mehr: Mod läuft, der Rest wird als
    // Hinweis gemeldet (kein roter Fehler, keine stille halbe Installation).
    if ((r.hinweise || []).length) {
      toast(`Hinweis: ${r.hinweise.length} Teil(e) passen nicht zur Spielversion – ${r.hinweise.slice(0, 3).join('; ')}${r.hinweise.length > 3 ? ' …' : ''}`, '');
    }
    for (const s of r.zuStarten || []) {
      if (await frage('Programm ausführen?', `„${s.name}“ gehört zu dieser Mod und muss einmal ausgeführt werden (z. B. ein Installer).`, { ja: 'Jetzt ausführen', nein: 'Später' })) await starteExe(s.mod, s.pfad);
    }
  } catch { $('fortschritt').hidden = true; }
}

function updatesFuer(spielId) { return S.updates.filter((u) => (S.installiert[u.id] || {}).spiel === spielId); }

async function modsDeaktivieren(s) {
  if (!(await frage(`Mods für ${s.name} deaktivieren?`, 'Die Mod-Dateien werden aus dem Spielordner genommen und die Originale zurückgelegt. Du kannst dann normal über Steam oder den Desktop als Vanilla spielen. Deine Mods bleiben gemerkt und lassen sich mit einem Klick wieder aktivieren.', { ja: 'Deaktivieren' }))) return;
  try {
    const r = await ruf(awd.modsDeaktivieren(s.id));
    setzeZustand(r.zustand);
    toast(`${r.anzahl} ${r.anzahl === 1 ? 'Mod' : 'Mods'} deaktiviert – ${s.name} startet jetzt als Vanilla.`, 'gut');
  } catch { /* Meldung kam */ }
}

async function modsAktivieren(s) {
  if (!s.pfad) { toast('Spielordner fehlt – bitte zuerst wählen.', 'schlecht'); return; }
  try {
    const r = await ruf(awd.modsAktivieren(s.id));
    setzeZustand(r.zustand);
    if (r.fehler && r.fehler.length) toast(`Teilweise aktiviert. Problem: ${r.fehler[0]}`, 'schlecht');
    else toast(`${r.anzahl} ${r.anzahl === 1 ? 'Mod' : 'Mods'} wieder aktiv.`, 'gut');
  } catch { $('fortschritt').hidden = true; }
}

// Spiel starten – bei ausstehenden Mod-Updates vorher fragen, ob erst aktualisiert werden soll.
async function spielStarten(s, spielUpdates) {
  if (spielUpdates && spielUpdates.length) {
    const liste = spielUpdates.map((u) => `• ${u.name}: ${u.alt} → ${u.neu}`).join('\n');
    const antwort = await frageDrei(
      `${spielUpdates.length} Mod-${spielUpdates.length === 1 ? 'Update' : 'Updates'} verfügbar`,
      `Für ${s.name} ${spielUpdates.length === 1 ? 'gibt es ein Mod-Update' : 'gibt es Mod-Updates'}:\n\n${liste}\n\nErst aktualisieren, dann starten?`,
      { a: 'Aktualisieren & starten', b: 'Ohne Update starten', c: 'Abbrechen' });
    if (antwort === 'c') return;
    if (antwort === 'a') { await alleUpdates(s.id); }
  }
  try { await ruf(awd.spielStarten(s.id)); } catch { /* Meldung kam schon */ }
}

async function alleUpdates(nurSpielId = null) {
  const liste = nurSpielId ? updatesFuer(nurSpielId) : [...S.updates];
  for (const u of liste) {
    const m = S.mods.find((x) => x.id === u.id);
    if (!m) continue;
    try { const r = await ruf(awd.installieren(m.id)); setzeZustand(r.zustand); toast(`${m.name} → ${m.version}`, 'gut'); } catch { $('fortschritt').hidden = true; break; }
  }
}

async function deinstalliere(id, name) {
  if (!(await frage(`${name} deinstallieren?`, 'Alle Dateien der Mod werden entfernt und überschriebene Originaldateien zurückgelegt.', { ja: 'Deinstallieren', gefahr: true }))) return;
  try {
    const r = await ruf(awd.deinstallieren(id));
    setzeZustand(r.zustand);
    toast(r.probleme && r.probleme.length ? `${name} entfernt, aber: ${r.probleme[0]}` : `${name} deinstalliert.`, r.probleme && r.probleme.length ? '' : 'gut');
  } catch { /* Meldung kam */ }
}

async function starteExe(modId, pfad) {
  try { await ruf(awd.modStarten(modId, pfad)); toast(`${pfad.split(/[\\/]/).pop()} gestartet.`); } catch { /* Meldung kam */ }
}

// ---------- Admin ----------
function neuesFormular() {
  return { modId: '', spiel: '', name: '', version: '1.0.0', kategorie: 'mod', beschreibung: '', nurEinzelspieler: false, abhaengigkeiten: [], dateien: [], bild: null, bildUrl: null };
}
function neuesSpielFormular() { return { id: '', name: '', steam: '', ordner: '', exe: '', ziele: '', hinweis: '', epicNamen: '', gogNamen: '', standardLoader: '' }; }

function feld(label, input, { voll = false, hilfe = null } = {}) {
  return h('div', { class: `feld ${voll ? 'voll' : ''}` }, h('label', {}, label), input, hilfe ? h('small', {}, hilfe) : null);
}
function eingabe(obj, key, attrs = {}) {
  const el = h(attrs.mehrzeilig ? 'textarea' : 'input', { ...attrs, mehrzeilig: null, value: obj[key] ?? '' });
  el.addEventListener('input', () => { obj[key] = el.value; });
  return el;
}

function ansichtAdmin() {
  const a = S.admin;
  const kopf = h('div', { class: 'kopf' }, h('div', {}, h('h1', {}, 'Admin'), h('p', {}, a.angemeldet ? `Angemeldet als ${a.login} · schreibt nach ${a.repo}` : 'Nur der Admin kann Mods hochladen. Alle anderen können sie sehen und installieren.')),
    a.angemeldet ? h('div', { class: 'rechts' }, h('button', { class: 'knopf', onclick: async () => setzeZustand(await ruf(awd.admin.katalogDirekt())) }, 'Katalog direkt laden'), h('button', { class: 'knopf', onclick: async () => setzeZustand(await ruf(awd.admin.abmelden())) }, 'Abmelden')) : null);

  if (!a.eingerichtet) return [kopf, adminEinrichten()];
  if (!a.angemeldet) return [kopf, adminAnmelden()];
  const tabs = h('div', { class: 'tabs' }, [['upload', 'Mod hochladen'], ['verwalten', 'Mods verwalten'], ['spiele', 'Spiele'], ['einreichen', 'Einreichen']].map(([k, t]) => h('button', { class: ui.adminTab === k ? 'aktiv' : '', onclick: () => { ui.adminTab = k; zeichne(); } }, t)));
  const inhalt = ui.adminTab === 'upload' ? adminUpload() : ui.adminTab === 'verwalten' ? adminVerwalten() : ui.adminTab === 'einreichen' ? adminEinreichen2() : adminSpiele();
  return [kopf, tabs, inhalt];
}

// Admin stellt ein, wohin Nutzer ihre selbst gebauten Mods schicken können.
function adminEinreichen2() {
  const e = S.einreichen || {};
  const d = { url: e.url || '', text: e.text || '' };
  return h('div', { class: 'panel' },
    h('h2', {}, 'Mod einreichen – Einstellung'),
    h('p', {}, 'Nutzer können (noch) nicht selbst hochladen. Hier legst du fest, wohin sie ihre selbst gebaute Mod schicken, damit du sie prüfst und dann hochlädst. Trägst du nichts ein, sehen Nutzer keinen Einreichen-Knopf.'),
    h('div', { class: 'infobox' }, 'Tipp: Ein GitHub-Issue-Link, ein Formular oder ein Discord-Einladungslink. Prüfe jede eingereichte Datei, bevor du sie veröffentlichst – lade nichts ungeprüft hoch.'),
    h('div', { class: 'formular', style: { gridTemplateColumns: '1fr' } },
      feld('Link (https://…)', eingabe(d, 'url', { placeholder: 'https://github.com/GermanClaude/AIs-Wet-Dream-Mods/issues/new' }), { hilfe: 'Leer = Einreichen aus.' }),
      feld('Kurzer Text für Nutzer', eingabe(d, 'text', { mehrzeilig: true, placeholder: 'z. B. Schick mir deine Mod als ZIP mit einer kurzen Beschreibung. Ich prüfe sie und lade sie hoch.' }))),
    h('div', { class: 'knopfreihe', style: { marginTop: '14px' } },
      S.einreichen ? h('button', { class: 'knopf gefahr', onclick: async () => { try { setzeZustand(await ruf(awd.admin.einreichenSetzen(null))); toast('Einreichen ausgeschaltet.'); } catch { /* Meldung */ } } }, 'Ausschalten') : null,
      h('button', { class: 'knopf haupt-k', onclick: async () => { try { setzeZustand(await ruf(awd.admin.einreichenSetzen({ url: d.url, text: d.text }))); toast('Gespeichert.', 'gut'); } catch { /* Meldung */ } } }, 'Speichern')));
}

// Dialog für Nutzer: wie man eine eigene Mod einreicht.
function zeigeEinreichen() {
  const e = S.einreichen || {};
  dialog([
    h('div', { class: 'dkopf' }, h('h2', {}, 'Eigene Mod einreichen'), h('button', { class: 'mini x', onclick: schliesseDialog }, '✕')),
    h('div', { class: 'dinhalt' },
      h('p', { class: 'besch' }, e.text || 'Schick deine selbst gebaute Mod ein. Sie wird geprüft und erst danach für alle hochgeladen.'),
      h('div', { class: 'infobox' }, 'Deine Mod wird vor der Veröffentlichung geprüft. Nicht jede Einsendung wird hochgeladen.'),
      h('div', { class: 'knopfreihe', style: { marginTop: '14px' } },
        h('button', { class: 'knopf', onclick: schliesseDialog }, 'Schließen'),
        e.url ? h('button', { class: 'knopf haupt-k', onclick: async () => { try { await ruf(awd.einreichenOeffnen()); } catch { /* Meldung */ } } }, 'Zum Einreichen öffnen') : null)),
  ]);
}

function adminEinrichten() {
  const d = { token: '', passwort: '', passwort2: '' };
  const fehler = h('div');
  const knopf = h('button', { class: 'knopf haupt-k' }, 'Admin einrichten');
  knopf.addEventListener('click', async () => {
    leeren(fehler);
    if (d.passwort !== d.passwort2) { fehler.append(h('div', { class: 'warnbox' }, 'Die Passwörter sind nicht gleich.')); return; }
    knopf.disabled = true; knopf.textContent = 'Prüfe Token …';
    try {
      const r = await ruf(awd.admin.einrichten({ token: d.token, passwort: d.passwort }), { still: true });
      if (r.warnung) toast(r.warnung, 'schlecht');
      toast('Admin eingerichtet – du bist angemeldet.', 'gut');
      setzeZustand(await ruf(awd.zustand()));
    } catch (e) { fehler.append(h('div', { class: 'warnbox' }, e.message)); knopf.disabled = false; knopf.textContent = 'Admin einrichten'; }
  });
  return h('div', { class: 'panel schmal', style: { maxWidth: '680px' } },
    h('h2', {}, 'Admin auf diesem PC einrichten'),
    h('p', {}, 'Einmalig. Danach reicht dein Admin-Passwort.'),
    h('div', { class: 'infobox' }, h('b', {}, 'So geht’s:'),
      h('ol', {},
        h('li', {}, 'Auf GitHub das Repo ', h('code', {}, S.app.repo), ' anlegen – ', h('b', {}, 'öffentlich'), ', sonst können andere nichts laden. ', h('a', { href: '#', onclick: (e) => { e.preventDefault(); awd.linkOeffnen('https://github.com/new'); } }, 'Neues Repo')),
        h('li', {}, 'Ein Fine-grained-Token erstellen: nur dieses eine Repo, Berechtigung „Contents: Read and write“. ', h('a', { href: '#', onclick: (e) => { e.preventDefault(); awd.linkOeffnen('https://github.com/settings/personal-access-tokens/new'); } }, 'Token erstellen')),
        h('li', {}, 'Token hier einfügen und ein eigenes Admin-Passwort wählen (mind. 10 Zeichen).'))),
    h('div', { class: 'formular', style: { gridTemplateColumns: '1fr' } },
      feld('GitHub-Token', eingabe(d, 'token', { type: 'password', placeholder: 'github_pat_…', autocomplete: 'off' }), { hilfe: 'Wird mit deinem Passwort verschlüsselt und nur auf diesem PC gespeichert. Niemals jemandem zeigen.' }),
      feld('Admin-Passwort', eingabe(d, 'passwort', { type: 'password', autocomplete: 'new-password' })),
      feld('Passwort wiederholen', eingabe(d, 'passwort2', { type: 'password', autocomplete: 'new-password' }))),
    fehler,
    h('div', { class: 'knopfreihe', style: { marginTop: '14px' } }, knopf));
}

function adminAnmelden() {
  const d = { passwort: '' };
  const fehler = h('div');
  const inp = eingabe(d, 'passwort', { type: 'password', placeholder: 'Admin-Passwort', autocomplete: 'current-password' });
  const los = async () => {
    leeren(fehler);
    try { await ruf(awd.admin.anmelden(d.passwort), { still: true }); toast('Willkommen zurück!', 'gut'); setzeZustand(await ruf(awd.katalogLaden())); } catch (e) { fehler.append(h('div', { class: 'warnbox' }, e.message)); }
  };
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') los(); });
  setTimeout(() => inp.focus(), 0);
  return h('div', { class: 'panel schmal' },
    h('h2', {}, 'Anmelden'), h('p', {}, `Admin ${S.admin.login || ''} ist auf diesem PC eingerichtet.`),
    feld('Passwort', inp), fehler,
    h('div', { class: 'knopfreihe', style: { marginTop: '14px', justifyContent: 'space-between' } },
      h('button', { class: 'knopf gefahr', onclick: async () => setzeZustand(await ruf(awd.admin.zuruecksetzen())) }, 'Zurücksetzen'),
      h('button', { class: 'knopf haupt-k', onclick: los }, 'Anmelden')));
}

function zielOptionen(sp) {
  const o = [['@spiel', 'Spielordner']];
  for (const [k, v] of Object.entries((sp && sp.ziele) || {})) o.push([`@${k}`, `${k} → ${v}`]);
  o.push(['@werkzeuge', 'App-Ordner (Trainer/Tools)'], ['eigen', 'Eigener Pfad …']);
  return o;
}

function modVorlage(m) {
  Object.assign(F, { modId: m.id, spiel: m.spiel, name: m.name, version: naechsteVersion(m.version), kategorie: m.kategorie, beschreibung: m.beschreibung || '', nurEinzelspieler: !!m.nurEinzelspieler, abhaengigkeiten: [...(m.abhaengigkeiten || [])], bild: null, bildUrl: m.bild || null });
  F.vorlageDateien = (m.dateien || []).map((d) => ({ name: d.name, art: d.art, ziel: d.ziel, ausfuehren: d.ausfuehren, ersteEbeneUeberspringen: d.ersteEbeneUeberspringen }));
}

function adminUpload() {
  const sp = spielVon(F.spiel);
  const zeichneNeu = () => zeichne();

  const spielSel = h('select', {}, h('option', { value: '' }, '– Spiel wählen –'), S.spiele.map((s) => h('option', { value: s.id }, s.name)));
  spielSel.value = F.spiel;
  spielSel.addEventListener('change', () => { const g = spielVon(spielSel.value); Object.assign(F, neuesFormular(), { spiel: spielSel.value, abhaengigkeiten: g && g.standardLoader && g.standardLoader !== F.modId ? [g.standardLoader] : [] }); zeichneNeu(); });

  const vorhandene = F.spiel ? S.mods.filter((m) => m.spiel === F.spiel) : [];
  const modSel = h('select', {}, h('option', { value: '' }, '– Neue Mod –'), vorhandene.map((m) => h('option', { value: m.id }, `${m.name} (v${m.version})`)));
  modSel.value = F.modId;
  modSel.addEventListener('change', () => {
    const m = vorhandene.find((x) => x.id === modSel.value);
    if (m) modVorlage(m); else Object.assign(F, neuesFormular(), { spiel: F.spiel });
    zeichneNeu();
  });

  const katSel = h('select', {}, Object.entries(S.kategorien).map(([k, t]) => h('option', { value: k }, t)));
  katSel.value = F.kategorie;
  katSel.addEventListener('change', () => { F.kategorie = katSel.value; zeichneNeu(); });

  const einzel = h('input', { type: 'checkbox', checked: F.nurEinzelspieler });
  einzel.addEventListener('change', () => { F.nurEinzelspieler = einzel.checked; });

  const depBox = h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '10px 18px' } },
    S.mods.filter((m) => m.spiel === F.spiel && m.id !== F.modId).map((m) => {
      const c = h('input', { type: 'checkbox', checked: F.abhaengigkeiten.includes(m.id) });
      c.addEventListener('change', () => { F.abhaengigkeiten = c.checked ? [...new Set([...F.abhaengigkeiten, m.id])] : F.abhaengigkeiten.filter((x) => x !== m.id); });
      return h('label', { class: 'haken' }, c, `${m.name}${m.kategorie === 'loader' ? ' (Loader)' : ''}`);
    }));

  const dateiZeilen = F.dateien.map((d, i) => {
    const art = h('select', {}, [['zip', 'ZIP entpacken'], ['datei', 'Datei kopieren'], ['exe', 'Programm (.exe)'], ['asarpatch', 'Spiel-Patch (ASAR)']].map(([v, t]) => h('option', { value: v }, t)));
    art.value = d.art;
    art.addEventListener('change', () => { d.art = art.value; d.ziel = d.art === 'exe' ? '@werkzeuge' : '@spiel'; zeichneNeu(); });
    const opts = zielOptionen(sp);
    const ziel = h('select', {}, opts.map(([v, t]) => h('option', { value: v }, t)));
    const istEigen = !opts.some(([v]) => v === d.ziel);
    ziel.value = istEigen ? 'eigen' : d.ziel;
    ziel.addEventListener('change', () => { d.ziel = ziel.value === 'eigen' ? '' : ziel.value; zeichneNeu(); });
    let extra;
    if (ziel.value === 'eigen') {
      extra = h('input', { placeholder: 'z. B. Data/Scripts', value: d.ziel });
      extra.addEventListener('input', () => { d.ziel = extra.value; });
    } else if (d.art === 'zip') {
      const c = h('input', { type: 'checkbox', checked: d.ersteEbeneUeberspringen });
      c.addEventListener('change', () => { d.ersteEbeneUeberspringen = c.checked; });
      extra = h('label', { class: 'haken', title: 'Wenn alles in der ZIP in einem einzigen Ordner steckt, diesen Ordner weglassen' }, c, 'Oberen Ordner weglassen');
    } else if (d.art === 'exe') {
      extra = h('select', {}, [['starter', 'Start-Knopf in der App'], ['einmal', 'Nach Installation 1× ausführen'], ['nie', 'Nur kopieren']].map(([v, t]) => h('option', { value: v }, t)));
      extra.value = d.ausfuehren || 'starter';
      extra.addEventListener('change', () => { d.ausfuehren = extra.value; });
    } else extra = h('span');
    return h('div', { class: 'uploadZeile' },
      h('div', { class: 'name', title: d.name }, d.name, h('small', {}, groesse(d.groesse))),
      art, ziel, extra,
      h('button', { class: 'mini', title: 'Entfernen', onclick: () => { F.dateien.splice(i, 1); zeichneNeu(); } }, '✕'));
  });

  const dateiKnopf = h('button', { class: 'knopf', onclick: async () => {
    const neu = await ruf(awd.admin.dateienWaehlen('mod'));
    for (const n of neu) {
      const art = /\.zip$/i.test(n.name) ? 'zip' : /\.exe$/i.test(n.name) ? 'exe' : /\.asarpatch\.json$/i.test(n.name) ? 'asarpatch' : 'datei';
      const v = (F.vorlageDateien || []).find((x) => x.name.toLowerCase() === n.name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-')) || (F.vorlageDateien || []).find((x) => x.art === art);
      F.dateien.push({ ...n, art, ziel: v ? v.ziel : (art === 'exe' ? '@werkzeuge' : '@spiel'), ausfuehren: v ? v.ausfuehren : 'starter', ersteEbeneUeberspringen: v ? !!v.ersteEbeneUeberspringen : false });
    }
    zeichneNeu();
  } }, '+ Dateien hinzufügen');

  const bildKnopf = bildWahl({
    quelle: F.bild ? F.bild.vorschau : F.bildUrl,
    name: F.bild ? F.bild.name : (F.bildUrl ? 'aktuelles Bild' : null),
    waehle: async () => { const b = await ruf(awd.admin.dateienWaehlen('bild')); if (b[0]) { F.bild = b[0]; zeichneNeu(); } },
    entferne: () => { F.bild = null; F.bildUrl = null; zeichneNeu(); },
  });

  const senden = h('button', { class: 'knopf haupt-k' }, F.modId ? `Version ${F.version} veröffentlichen` : 'Veröffentlichen');
  senden.addEventListener('click', async () => {
    if (!F.spiel) { toast('Bitte ein Spiel wählen.', 'schlecht'); return; }
    if (!F.dateien.length) { toast('Bitte Dateien hinzufügen.', 'schlecht'); return; }
    const ok = await frage('Veröffentlichen?', `„${F.name}“ v${F.version} für ${sp ? sp.name : F.spiel} wird hochgeladen und ist dann für ALLE sichtbar.\n\nHast du die Mod selbst getestet?`, { ja: 'Ja, veröffentlichen' });
    if (!ok) return;
    senden.disabled = true;
    try {
      const z = await ruf(awd.admin.veroeffentlichen({
        modId: F.modId || null, spiel: F.spiel, name: F.name, version: F.version, kategorie: F.kategorie, beschreibung: F.beschreibung,
        nurEinzelspieler: F.nurEinzelspieler, abhaengigkeiten: F.abhaengigkeiten,
        dateien: F.dateien.map((d) => ({ id: d.id, art: d.art, ziel: d.ziel, ausfuehren: d.art === 'exe' ? d.ausfuehren : undefined, ersteEbeneUeberspringen: d.ersteEbeneUeberspringen })),
        bildId: F.bild ? F.bild.id : null,
        bildUrl: F.bild ? null : F.bildUrl,
      }));
      toast(`„${F.name}“ ist online!`, 'gut');
      const spiel = F.spiel;
      Object.assign(F, neuesFormular(), { spiel });
      setzeZustand(z);
    } catch { $('fortschritt').hidden = true; senden.disabled = false; }
  });

  return h('div', { class: 'panel' },
    h('h2', {}, F.modId ? `Neue Version: ${F.name}` : 'Neue Mod hochladen'),
    h('p', {}, 'Dateien landen als GitHub-Release im Mod-Repo, der Eintrag im Katalog. Erlaubt: ZIP, EXE, DLL, PAK, ESP … bis 2 GB pro Datei.'),
    h('div', { class: 'formular' },
      feld('Spiel', spielSel, { hilfe: ['Spiel fehlt? ', h('a', { href: '#', onclick: (e) => { e.preventDefault(); ui.adminTab = 'spiele'; zeichne(); } }, 'Hier neues Spiel hinzufügen')] }),
      feld('Neue Mod oder neue Version?', modSel),
      feld('Name', eingabe(F, 'name', { placeholder: 'z. B. Unendlich Ausdauer' })),
      feld('Version', eingabe(F, 'version', { placeholder: '1.0.0' })),
      feld('Kategorie', katSel),
      feld('Einzelspieler', h('label', { class: 'haken' }, einzel, 'Nur Einzelspieler/Offline (zeigt Nutzern eine Bann-Warnung)')),
      feld('Beschreibung', eingabe(F, 'beschreibung', { mehrzeilig: true, placeholder: 'Was macht die Mod? Wie benutzt man sie (Tasten, Menü …)? Bekannte Probleme?' }), { voll: true }),
      F.spiel ? feld('Braucht (wird automatisch mitinstalliert)', depBox.childNodes.length ? depBox : h('small', {}, 'Noch keine anderen Mods für dieses Spiel.'), { voll: true }) : null,
      h('div', { class: 'feld voll' }, h('label', {}, 'Dateien'), h('div', { class: 'uploads' }, dateiZeilen.length ? dateiZeilen : h('small', { style: { color: 'var(--leise)' } }, 'Noch keine Dateien.')), h('div', { style: { display: 'flex', gap: '8px', marginTop: '6px' } }, dateiKnopf)),
      h('div', { class: 'feld voll' }, h('label', {}, 'Vorschaubild (optional)'), bildKnopf)),
    h('div', { class: 'knopfreihe', style: { marginTop: '18px' } }, senden));
}

function adminVerwalten() {
  const mods = [...S.mods].sort((a, b) => ((spielVon(a.spiel) || {}).name || '').localeCompare((spielVon(b.spiel) || {}).name || '', 'de') || a.name.localeCompare(b.name, 'de'));
  if (!mods.length) return h('div', { class: 'leer' }, h('b', {}, 'Noch keine Mods'), 'Lade unter „Mod hochladen“ die erste hoch.');
  return h('table', { class: 'tabelle' },
    h('thead', {}, h('tr', {}, h('th', {}, 'Mod'), h('th', {}, 'Spiel'), h('th', {}, 'Version'), h('th', {}, 'Kategorie'), h('th', {}, ''))),
    h('tbody', {}, mods.map((m) => h('tr', {},
      h('td', {}, h('b', {}, m.name), m.versteckt ? h('span', { class: 'marke versteckt', style: { marginLeft: '8px' } }, 'versteckt') : null, h('div', { class: 'pfad' }, m.id)),
      h('td', {}, (spielVon(m.spiel) || {}).name || m.spiel),
      h('td', {}, `v${m.version}`, h('div', { class: 'pfad' }, datum(m.veroeffentlicht))),
      h('td', {}, katName(m.kategorie)),
      h('td', { class: 'r' },
        h('button', { class: 'knopf', style: { marginRight: '6px' }, onclick: () => { Object.assign(F, neuesFormular()); modVorlage(m); ui.adminTab = 'upload'; zeichne(); } }, 'Neue Version'),
        h('button', { class: 'knopf', style: { marginRight: '6px' }, onclick: () => bearbeiteMod(m) }, 'Bearbeiten'),
        h('button', { class: 'knopf', style: { marginRight: '6px' }, onclick: async () => setzeZustand(await ruf(awd.admin.verstecken(m.id, !m.versteckt))) }, m.versteckt ? 'Zeigen' : 'Verstecken'),
        h('button', { class: 'knopf gefahr', onclick: async () => { try { setzeZustand(await ruf(awd.admin.loeschen(m.id))); } catch { /* Meldung */ } } }, 'Löschen'))))));
}

// Vorschaubild mit Ändern/Entfernen
function bildWahl({ quelle, name, waehle, entferne }) {
  return h('div', { class: 'bildwahl' },
    quelle ? h('img', { src: quelle, alt: '', onerror: (e) => e.target.replaceWith(h('div', { class: 'leerbild' }, 'Bild nicht ladbar')) }) : h('div', { class: 'leerbild' }, 'Kein Bild'),
    h('div', { class: 'bildinfo' },
      name ? h('small', {}, name) : null,
      h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
        h('button', { class: 'knopf', onclick: waehle }, quelle ? 'Bild ändern' : 'Bild wählen'),
        quelle && entferne ? h('button', { class: 'knopf gefahr', onclick: entferne }, 'Bild entfernen') : null)));
}

function bearbeiteMod(m) {
  const d = { name: m.name, beschreibung: m.beschreibung || '', autor: m.autor || '' };
  const kat = h('select', {}, Object.entries(S.kategorien).map(([k, t]) => h('option', { value: k }, t)));
  kat.value = m.kategorie;
  const einzel = h('input', { type: 'checkbox', checked: m.nurEinzelspieler });
  // Abhängigkeiten dieser Mod bearbeiten (andere Mods desselben Spiels, die vorher installiert werden).
  const deps = new Set(m.abhaengigkeiten || []);
  const depMods = S.mods.filter((x) => x.spiel === m.spiel && x.id !== m.id);
  const depBox = depMods.length
    ? h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '10px 18px' } }, depMods.map((x) => {
      const c = h('input', { type: 'checkbox', checked: deps.has(x.id) });
      c.addEventListener('change', () => { if (c.checked) deps.add(x.id); else deps.delete(x.id); });
      return h('label', { class: 'haken' }, c, `${x.name}${x.kategorie === 'loader' ? ' (Loader)' : ''}`);
    }))
    : h('small', { style: { color: 'var(--leise)' } }, 'Keine anderen Mods für dieses Spiel.');
  const b = { aktion: null, datei: null }; // aktion: null = unverändert, 'neu', 'weg'
  const bildPlatz = h('div');
  const zeigeBild = () => {
    leeren(bildPlatz).append(bildWahl({
      quelle: b.aktion === 'neu' ? b.datei.vorschau : b.aktion === 'weg' ? null : m.bild,
      name: b.aktion === 'neu' ? b.datei.name : (b.aktion !== 'weg' && m.bild ? 'aktuelles Bild' : null),
      waehle: async () => { const x = await ruf(awd.admin.dateienWaehlen('bild')); if (x[0]) { b.aktion = 'neu'; b.datei = x[0]; zeigeBild(); } },
      entferne: () => { b.aktion = m.bild ? 'weg' : null; b.datei = null; zeigeBild(); },
    }));
  };
  zeigeBild();
  dialog([
    h('div', { class: 'dkopf' }, h('h2', {}, `${m.name} bearbeiten`), h('button', { class: 'mini x', onclick: schliesseDialog }, '✕')),
    h('div', { class: 'dinhalt' },
      h('div', { class: 'formular' },
        feld('Name', eingabe(d, 'name')), feld('Kategorie', kat),
        feld('Autor', eingabe(d, 'autor', { placeholder: 'wer die Mod gemacht hat' })),
        h('label', { class: 'haken feld', style: { alignSelf: 'end', paddingBottom: '9px' } }, einzel, 'Nur Einzelspieler'),
        feld('Beschreibung', eingabe(d, 'beschreibung', { mehrzeilig: true }), { voll: true }),
        feld('Braucht (wird automatisch mitinstalliert)', depBox, { voll: true }),
        feld('Vorschaubild', bildPlatz, { voll: true })),
      h('div', { class: 'knopfreihe', style: { marginTop: '16px' } },
        h('button', { class: 'knopf', onclick: schliesseDialog }, 'Abbrechen'),
        h('button', { class: 'knopf haupt-k', onclick: async () => {
          try {
            setzeZustand(await ruf(awd.admin.bearbeiten(m.id, { name: d.name, beschreibung: d.beschreibung, autor: d.autor, kategorie: kat.value, nurEinzelspieler: einzel.checked, abhaengigkeiten: [...deps] })));
            if (b.aktion === 'neu') setzeZustand(await ruf(awd.admin.bildSetzen(m.id, b.datei.id)));
            if (b.aktion === 'weg') setzeZustand(await ruf(awd.admin.bildSetzen(m.id, null)));
            schliesseDialog(); toast('Gespeichert.', 'gut');
          } catch { /* Meldung */ }
        } }, 'Speichern'))),
  ]);
}

function adminSpiele() {
  const zieleText = (z) => Object.entries(z || {}).map(([k, v]) => `${k} = ${v}`).join('\n');
  const ladeInsFormular = (s) => { Object.assign(G, { id: s.id || '', name: s.name || '', steam: s.steam || s.appid || '', ordner: (s.ordner || []).join(', '), exe: s.exe || '', ziele: zieleText(s.ziele), hinweis: s.hinweis || '', epicNamen: (s.epicNamen || []).join(', '), gogNamen: (s.gogNamen || []).join(', '), standardLoader: s.standardLoader || '' }); zeichne(); };
  const speichern = async () => {
    const ziele = {};
    for (const zeile of String(G.ziele).split('\n')) { const m = zeile.match(/^\s*([a-z0-9-]+)\s*=\s*(.+?)\s*$/i); if (m) ziele[m[1].toLowerCase()] = m[2].replace(/\\/g, '/'); }
    try {
      setzeZustand(await ruf(awd.admin.spielSpeichern({ id: G.id || slug(G.name), name: G.name.trim(), steam: G.steam || undefined, ordner: G.ordner, exe: G.exe.trim() || undefined, ziele, hinweis: G.hinweis.trim() || undefined, epicNamen: G.epicNamen, gogNamen: G.gogNamen, standardLoader: G.standardLoader || null })));
      toast(`${G.name} gespeichert.`, 'gut');
      Object.assign(G, neuesSpielFormular());
      zeichne();
    } catch { /* Meldung */ }
  };
  // Dropdown: Mod-Loader-Mods dieses Spiels als Standard-Loader wählbar.
  const standardLoaderWahl = () => {
    const loader = S.mods.filter((m) => m.spiel === G.id && m.kategorie === 'loader');
    const sel = h('select', {}, h('option', { value: '' }, loader.length ? '– keiner –' : '– erst einen Mod-Loader hochladen –'), loader.map((m) => h('option', { value: m.id }, m.name)));
    sel.value = loader.some((m) => m.id === G.standardLoader) ? G.standardLoader : '';
    sel.disabled = !loader.length;
    sel.addEventListener('change', () => { G.standardLoader = sel.value; });
    return sel;
  };
  const unbekannt = S.unbekannteInstallationen || [];
  return [
    unbekannt.length ? h('div', { class: 'panel' }, h('h2', {}, 'Auf diesem PC gefunden, aber noch ohne Profil'), h('p', {}, 'Mit einem Klick als Spiel übernehmen.'),
      h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '8px' } }, unbekannt.slice(0, 60).map((g) => h('button', { class: 'knopf', onclick: () => ladeInsFormular({ name: g.name, steam: g.appid, ordner: [g.ordner] }) }, `+ ${g.name} (${g.quelle})`)))) : null,
    h('div', { class: 'panel' },
      h('h2', {}, G.id && S.spiele.some((s) => s.id === G.id) ? `${G.name} bearbeiten` : 'Spiel hinzufügen'),
      h('p', {}, 'Profile kommen in den Katalog – alle Nutzer sehen neue Spiele sofort, ohne App-Update.'),
      h('div', { class: 'formular' },
        feld('Name', eingabe(G, 'name', { placeholder: 'z. B. Bellwright' })),
        feld('Steam-App-ID', eingabe(G, 'steam', { placeholder: 'z. B. 1812450' }), { hilfe: 'Steht in der Steam-Shop-Adresse: store.steampowered.com/app/<ID>' }),
        feld('Ordnernamen', eingabe(G, 'ordner', { placeholder: 'Bellwright' }), { hilfe: 'Name des Installationsordners, mehrere mit Komma.' }),
        feld('Haupt-EXE (relativ)', eingabe(G, 'exe', { placeholder: 'z. B. Bin/Win64/Spiel.exe' })),
        feld('Epic-Namen', eingabe(G, 'epicNamen', { placeholder: 'optional' })),
        feld('GOG-Namen', eingabe(G, 'gogNamen', { placeholder: 'optional' })),
        feld('Mod-Ziele (eins pro Zeile: name = Pfad)', eingabe(G, 'ziele', { mehrzeilig: true, placeholder: 'win64 = Phoenix/Binaries/Win64\npaks = Phoenix/Content/Paks/~mods' }), { voll: true, hilfe: 'In Mods wählbar als @name. Pfade immer relativ zum Spielordner.' }),
        feld('Hinweis für Nutzer', eingabe(G, 'hinweis', { placeholder: 'z. B. Cheats nur im Einzelspieler' }), { voll: true }),
        feld('Standard-Mod-Loader', standardLoaderWahl(), { voll: true, hilfe: 'Wird bei neuen Mods für dieses Spiel automatisch als „Braucht“ vorgeschlagen (z. B. BepInEx). Muss vorher als Mod-Loader-Mod hochgeladen sein.' })),
      h('div', { class: 'knopfreihe', style: { marginTop: '16px' } },
        h('button', { class: 'knopf', onclick: () => { Object.assign(G, neuesSpielFormular()); zeichne(); } }, 'Leeren'),
        h('button', { class: 'knopf haupt-k', onclick: speichern }, 'Spiel speichern'))),
    h('table', { class: 'tabelle' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Spiel'), h('th', {}, 'Herkunft'), h('th', {}, 'Mods'), h('th', {}, ''))),
      h('tbody', {}, S.spiele.map((s) => h('tr', {},
        h('td', {}, h('div', { style: { display: 'flex', gap: '10px', alignItems: 'center' } }, spielKachel(s), h('div', {}, h('b', {}, s.name), h('div', { class: 'pfad' }, s.pfad || 'nicht installiert')))),
        h('td', {}, s.eingebaut ? 'eingebaut' : 'Katalog'),
        h('td', {}, String(S.mods.filter((m) => m.spiel === s.id).length)),
        h('td', { class: 'r' },
          h('button', { class: 'knopf', style: { marginRight: '6px' }, onclick: () => setzeSpielBild(s) }, s.bild ? 'Bild ändern' : 'Bild'),
          h('button', { class: 'knopf', style: { marginRight: '6px' }, onclick: () => ladeInsFormular(s) }, 'Bearbeiten'),
          !s.eingebaut ? h('button', { class: 'knopf gefahr', onclick: async () => { try { setzeZustand(await ruf(awd.admin.spielLoeschen(s.id))); } catch { /* Meldung */ } } }, 'Entfernen') : null))))),
  ];
}

// Profilbild eines Spiels wählen/ändern/entfernen.
async function setzeSpielBild(s) {
  const spiel = { id: s.id, name: s.name, steam: s.steam, ordner: s.ordner, exe: s.exe, ziele: s.ziele, hinweis: s.hinweis, epicNamen: s.epicNamen, gogNamen: s.gogNamen, bild: s.bild || null };
  const aktion = async (bildId) => { try { setzeZustand(await ruf(awd.admin.spielBildSetzen(spiel, bildId))); toast(bildId ? 'Profilbild gesetzt.' : 'Profilbild entfernt.', 'gut'); schliesseDialog(); } catch { /* Meldung */ } };
  dialog([
    h('div', { class: 'dkopf' }, h('h2', {}, `Profilbild: ${s.name}`), h('button', { class: 'mini x', onclick: schliesseDialog }, '✕')),
    h('div', { class: 'dinhalt' },
      h('p', { class: 'besch' }, 'Ein Bild macht das Spiel in der Liste leichter erkennbar. Quer (ca. 16:9) oder quadratisch passt am besten. PNG, JPG oder WEBP bis 10 MB.'),
      bildWahl({
        quelle: s.bild, name: s.bild ? 'aktuelles Bild' : null,
        waehle: async () => { const x = await ruf(awd.admin.dateienWaehlen('bild')); if (x[0]) await aktion(x[0].id); },
        entferne: s.bild ? () => aktion(null) : null,
      }),
      h('div', { class: 'knopfreihe', style: { marginTop: '14px' } }, h('button', { class: 'knopf', onclick: schliesseDialog }, 'Schließen'))),
  ]);
}

// ---------- App-Update ----------
function zeichneBanner() {
  const b = leeren($('banner'));
  b.hidden = true;
  const u = S.update || {};
  if (u.zustand === 'fertig') {
    b.hidden = false; b.className = 'banner info';
    b.append(`Update auf AIs Wet Dream ${u.version} ist bereit.`, h('button', { class: 'knopf haupt-k', onclick: async () => { try { await ruf(awd.updateInstallieren()); } catch { /* Meldung */ } } }, 'Jetzt neu starten'));
  } else if (u.zustand === 'verfuegbar') {
    b.hidden = false; b.className = 'banner info';
    b.append(`Update verfügbar: AIs Wet Dream ${u.version}`, h('button', { class: 'knopf haupt-k', onclick: zeigeUpdateDialog }, 'Ansehen & herunterladen'));
  } else if (u.zustand === 'laedt') {
    b.hidden = false; b.className = 'banner info';
    b.append(`Lade Update ${u.version} … ${u.prozent || 0} %`);
  } else if (S.updates && S.updates.length) {
    b.hidden = false; b.className = 'banner';
    b.append(`↑ ${S.updates.length} Mod-${S.updates.length === 1 ? 'Update' : 'Updates'} verfügbar – bitte vor dem Spielen aktualisieren.`,
      h('button', { class: 'knopf', onclick: () => { ui.ansicht = 'installiert'; ui.spielId = null; zeichne(); } }, 'Ansehen'),
      h('button', { class: 'knopf gut', onclick: () => alleUpdates() }, 'Alle aktualisieren'));
  } else if (S.katalog.fehler) {
    b.hidden = false; b.className = 'banner';
    b.append(S.katalog.fehler, h('button', { class: 'knopf', onclick: async () => setzeZustand(await ruf(awd.katalogLaden())) }, 'Erneut versuchen'));
  }
}

function updateText() {
  const u = S.update || {};
  return {
    entwicklung: 'Entwickler-Fassung', 'bereit-zu-pruefen': '', suche: 'suche Updates …', aktuell: 'aktuell',
    verfuegbar: `v${u.version} verfügbar`, laedt: `lade v${u.version} … ${u.prozent || 0} %`, fertig: `v${u.version} bereit`, fehler: `Update: ${u.fehler || 'Fehler'}`,
  }[u.zustand] || '';
}

let updateDialogGezeigt = null;
// Zeigt vor dem Download eine Übersicht „Das ist neu“ und fragt, ob heruntergeladen werden soll.
function zeigeUpdateDialog() {
  const u = S.update || {};
  if (u.zustand !== 'verfuegbar') return;
  const notizen = u.notizen || [];
  const laden = async () => {
    if (u.portable) { awd.linkOeffnen(u.download); schliesseDialog(); return; }
    schliesseDialog();
    try { await ruf(awd.updateHerunterladen()); } catch { /* Meldung */ }
  };
  dialog([
    h('div', { class: 'dkopf' }, h('h2', {}, `Update auf AIs Wet Dream ${u.version}`), h('button', { class: 'mini x', onclick: schliesseDialog }, '✕')),
    h('div', { class: 'dinhalt' },
      h('p', { class: 'besch' }, 'Möchtest du dieses Update herunterladen?'),
      notizen.length ? h('div', {}, h('div', { style: { color: 'var(--leise)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '.6px', marginBottom: '6px' } }, 'Das ist neu'),
        h('ul', { style: { margin: '0 0 8px', paddingLeft: '20px', lineHeight: '1.7' } }, notizen.map((t) => h('li', {}, t))))
        : h('div', { class: 'infobox' }, 'Zu dieser Version gibt es keine Detailangaben.'),
      u.portable ? h('div', { class: 'infobox' }, 'Du nutzt die portable Fassung – sie öffnet die Download-Seite, du ersetzt die Datei dann selbst.') : null,
      h('div', { class: 'knopfreihe', style: { marginTop: '14px' } },
        h('button', { class: 'knopf', onclick: schliesseDialog }, 'Später'),
        h('button', { class: 'knopf haupt-k', onclick: laden }, u.portable ? 'Download öffnen' : 'Jetzt herunterladen'))),
  ]);
}

awd.beiUpdate((st) => {
  if (!S) return;
  S.update = st;
  // Pop-up genau einmal je Version automatisch zeigen.
  if (st.zustand === 'verfuegbar' && updateDialogGezeigt !== st.version) { updateDialogGezeigt = st.version; zeigeUpdateDialog(); }
  zeichneSeite(); zeichneBanner();
});

// ---------- Zeichnen ----------
function zeichne() {
  if (!S) return;
  zeichneSeite();
  zeichneBanner();
  const inhalt = leeren($('inhalt'));
  const teile = ui.ansicht === 'spiel' ? ansichtSpiel() : ui.ansicht === 'installiert' ? ansichtInstalliert() : ui.ansicht === 'admin' ? ansichtAdmin() : ansichtEntdecken();
  // flat(Infinity): Tab-Inhalte dürfen selbst wieder Listen sein (z. B. „Spiele“), sonst landet „[object HTML…]“ im Fenster.
  inhalt.append(...[].concat(teile).flat(Infinity).filter(Boolean));
}

(async function start() {
  S = await ruf(awd.zustand());
  zeichne();
  try { S = await ruf(awd.katalogLaden(), { still: true }); } catch { /* Banner zeigt es */ }
  try { S = await ruf(awd.spieleErkennen(), { still: true }); } catch { /* egal */ }
  zeichne();
}());
