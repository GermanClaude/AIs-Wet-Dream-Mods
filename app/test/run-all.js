'use strict';
// Komplett-Test ohne Electron: Admin einrichten → Mods hochladen → als Nutzer Katalog laden →
// Spiel erkennen → installieren (mit Abhängigkeit) → Update → Deinstallieren (Originale zurück).
const fs = require('fs');
const os = require('os');
const path = require('path');
const assert = require('assert/strict');
const AdmZip = require('adm-zip');
const { starteMock } = require('./mock-github');
const { ladeConfig } = require('../src/config');
const { Katalog } = require('../src/catalog');
const { Admin, entschluessele } = require('../src/admin');
const { Installer } = require('../src/installer');
const { erkenneInstallierte, ordneZu, spieleZusammenfuehren, parseVdf } = require('../src/games');
const { sichererPfad } = require('../src/util');

let ok = 0;
async function test(name, fn) {
  try { await fn(); ok++; console.log(`  ✓ ${name}`); } catch (e) { console.error(`  ✗ ${name}\n    ${e.stack}`); process.exitCode = 1; throw e; }
}
async function wirft(fn, muster) {
  let fehler = null;
  try { await fn(); } catch (e) { fehler = e; }
  assert.ok(fehler, 'Fehler erwartet');
  if (muster) assert.match(fehler.message, muster);
  return fehler;
}

function bildeZip(datei, eintraege) {
  const z = new AdmZip();
  for (const [name, inhalt] of Object.entries(eintraege)) z.addFile(name, Buffer.from(inhalt));
  z.writeZip(datei);
  return datei;
}

function schnappschuss(ordner) {
  const out = {};
  (function lauf(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { out[path.relative(ordner, p) + '/'] = 'DIR'; lauf(p); } else out[path.relative(ordner, p)] = fs.readFileSync(p, 'utf8');
    }
  }(ordner));
  return out;
}

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'awd-test-'));
  const mock = await starteMock();
  const config = ladeConfig({ istGepackt: false, env: mock.env });
  const fetchFn = globalThis.fetch;
  console.log(`Test-Ordner: ${tmp}\nMock: ${mock.basis}`);

  // --- Falsches Steam + Hogwarts Legacy anlegen ---
  const steam = path.join(tmp, 'Steam');
  const spielOrdner = path.join(steam, 'steamapps', 'common', 'Hogwarts Legacy');
  fs.mkdirSync(path.join(spielOrdner, 'Phoenix', 'Binaries', 'Win64'), { recursive: true });
  fs.writeFileSync(path.join(spielOrdner, 'HogwartsLegacy.exe'), 'SPIEL');
  fs.writeFileSync(path.join(spielOrdner, 'Phoenix', 'Binaries', 'Win64', 'dwmapi.dll'), 'ORIGINAL-DLL');
  fs.writeFileSync(path.join(steam, 'steamapps', 'libraryfolders.vdf'), `"libraryfolders"\n{\n\t"0"\n\t{\n\t\t"path"\t\t"${steam.replace(/\\/g, '\\\\')}"\n\t\t"apps"\n\t\t{\n\t\t\t"990080"\t\t"1"\n\t\t}\n\t}\n}\n`);
  fs.writeFileSync(path.join(steam, 'steamapps', 'appmanifest_990080.acf'), '"AppState"\n{\n\t"appid"\t\t"990080"\n\t"name"\t\t"Hogwarts Legacy"\n\t"installdir"\t\t"Hogwarts Legacy"\n}\n');
  const original = schnappschuss(spielOrdner);

  // --- Testdateien ---
  const quellen = path.join(tmp, 'quellen');
  fs.mkdirSync(quellen);
  const loaderZip = bildeZip(path.join(quellen, 'UE4SS_v3.zip'), { 'dwmapi.dll': 'UE4SS-PROXY', 'ue4ss/UE4SS.dll': 'UE4SS', 'ue4ss/Mods/mods.txt': 'UnendlichAusdauer : 1' });
  const cheatZip = bildeZip(path.join(quellen, 'Unendlich Ausdauer.zip'), { 'UnendlichAusdauer/Scripts/main.lua': 'print("v1")', 'UnendlichAusdauer/enabled.txt': '' });
  const cheatZip2 = bildeZip(path.join(quellen, 'Unendlich Ausdauer v2.zip'), { 'UnendlichAusdauer/Scripts/main.lua': 'print("v2")' });
  const pakZip = bildeZip(path.join(quellen, 'Umhang.zip'), { 'Umhang-v1/Umhang_P.pak': 'PAK' });
  const trainer = path.join(quellen, 'Trainer.exe');
  fs.writeFileSync(trainer, 'MZ-FAKE-TRAINER');
  const boeseZip = path.join(quellen, 'boese.zip');
  {
    const z = new AdmZip();
    z.addFile('ok.txt', Buffer.from('ok'));
    z.writeZip(boeseZip);
    // Eintragsnamen nachträglich auf „../../boese.txt“ biegen (gleiche Länge wie „aaaaaa/boese.txt“ wäre nötig) –
    // einfacher: direkt im ZIP-Byte-Strom ersetzen.
    const buf = fs.readFileSync(boeseZip);
    fs.writeFileSync(boeseZip, Buffer.from(buf.toString('latin1').split('ok.txt').join('../x.t'), 'latin1'));
  }

  const datenAdmin = path.join(tmp, 'daten-admin');
  const datenNutzer = path.join(tmp, 'daten-nutzer');
  fs.mkdirSync(datenAdmin); fs.mkdirSync(datenNutzer);
  let admin = new Admin({ config, datenOrdner: datenAdmin, fetchFn });
  const PASS = 'Mein-langes-Passwort-123';

  console.log('\nAdmin:');
  await test('ungültiges Token wird abgelehnt', () => wirft(() => admin.einrichten({ token: 'falsch', passwort: PASS }), /ungültig/));
  await test('Token ohne Schreibrecht wird abgelehnt', () => wirft(() => admin.einrichten({ token: 'lese-token', passwort: PASS }), /keine Schreibrechte/));
  await test('zu kurzes Passwort wird abgelehnt', () => wirft(() => admin.einrichten({ token: 'gut-token', passwort: 'kurz' }), /10 Zeichen/));
  await test('einrichten mit gutem Token', async () => {
    const s = await admin.einrichten({ token: 'gut-token', passwort: PASS });
    assert.equal(s.angemeldet, true);
    const box = JSON.parse(fs.readFileSync(path.join(datenAdmin, 'admin.json'), 'utf8'));
    assert.ok(!JSON.stringify(box).includes('gut-token'), 'Token darf nicht im Klartext gespeichert sein');
    assert.equal(entschluessele(box, PASS), 'gut-token');
  });
  await test('neue Sitzung: falsches Passwort → abgelehnt, richtiges → angemeldet', async () => {
    admin = new Admin({ config, datenOrdner: datenAdmin, fetchFn });
    assert.equal(admin.status().angemeldet, false);
    await wirft(() => admin.veroeffentliche({}), /Nicht als Admin|Spiel/);
    await wirft(() => admin.anmelden('falsch-falsch'), /Falsches Passwort/);
    await admin.anmelden(PASS);
    assert.equal(admin.status().angemeldet, true);
  });
  await test('Loader hochladen (leeres Repo → Katalog wird angelegt)', async () => {
    const k = await admin.veroeffentliche({ spiel: 'hogwarts-legacy', spielName: 'Hogwarts Legacy', name: 'UE4SS', version: '3.0.1', kategorie: 'loader', beschreibung: 'Mod-Loader', dateien: [{ pfad: loaderZip, ziel: '@win64' }] });
    assert.equal(k.mods.length, 1);
    assert.equal(k.mods[0].id, 'hogwarts-legacy/ue4ss');
    const rel = [...mock.zustand.releases.values()][0];
    assert.equal(rel.make_latest, 'false', 'Mod-Releases dürfen nie „Latest“ werden');
  });
  await test('Cheat-Menü mit Abhängigkeit hochladen', async () => {
    const k = await admin.veroeffentliche({ spiel: 'hogwarts-legacy', name: 'Unendlich Ausdauer', version: '1.0.0', kategorie: 'cheat', nurEinzelspieler: true, beschreibung: 'Test', abhaengigkeiten: ['hogwarts-legacy/ue4ss'], dateien: [{ pfad: cheatZip, ziel: '@ue4ss-mods' }] });
    const m = k.mods.find((x) => x.id === 'hogwarts-legacy/unendlich-ausdauer');
    assert.ok(m && m.dateien[0].sha256.length === 64);
    assert.equal(m.dateien[0].name, 'Unendlich-Ausdauer.zip');
  });
  await test('gleiche Version nochmal → abgelehnt', () => wirft(() => admin.veroeffentliche({ spiel: 'hogwarts-legacy', name: 'Unendlich Ausdauer', version: '1.0.0', kategorie: 'cheat', nurEinzelspieler: true, dateien: [{ pfad: cheatZip }] }), /gibt es schon/));
  await test('Pak-Mod (oberen Ordner weglassen) + Trainer-EXE + böses ZIP hochladen', async () => {
    await admin.veroeffentliche({ spiel: 'hogwarts-legacy', name: 'Umhang', version: '1.0.0', kategorie: 'mod', dateien: [{ pfad: pakZip, ziel: '@paks', ersteEbeneUeberspringen: true }] });
    await admin.veroeffentliche({ spiel: 'hogwarts-legacy', name: 'Trainer', version: '1.0.0', kategorie: 'cheat', nurEinzelspieler: true, dateien: [{ pfad: trainer, ausfuehren: 'starter' }] });
    const k = await admin.veroeffentliche({ spiel: 'hogwarts-legacy', name: 'Boese', version: '1.0.0', kategorie: 'mod', dateien: [{ pfad: boeseZip }] });
    assert.equal(k.mods.length, 5);
  });
  await test('Spiel-Profil hinzufügen + böser Zielpfad abgelehnt', async () => {
    await wirft(() => admin.speichereSpiel({ name: 'Test', ziele: { x: '../../Windows' } }), /relativer Pfad/);
    const k = await admin.speichereSpiel({ name: 'Bellwright', steam: '1812450', ordner: 'Bellwright', ziele: { win64: 'Bellwright/Binaries/Win64' } });
    assert.equal(k.spiele.find((s) => s.id === 'bellwright').ziele.win64, 'Bellwright/Binaries/Win64');
  });

  console.log('\nNutzer:');
  const katalog = new Katalog({ config, fetchFn, datenOrdner: datenNutzer });
  const installer = new Installer({ datenOrdner: datenNutzer, fetchFn, config });
  let spiele;
  let zuordnung;
  await test('Katalog über raw laden (ohne Token)', async () => {
    await katalog.laden();
    assert.equal(katalog.quelle, 'online');
    assert.equal(katalog.mods().length, 5);
    spiele = spieleZusammenfuehren(katalog.daten.spiele);
    assert.ok(spiele.find((s) => s.id === 'bellwright').eingebaut);
  });
  await test('VDF-Parser + Steam-Erkennung findet Hogwarts Legacy', async () => {
    assert.deepEqual(parseVdf('"a" { "b" "c" "d" { "e" "f\\"g" } }'), { a: { b: 'c', d: { e: 'f"g' } } });
    const inst = await erkenneInstallierte({ AWD_STEAM_PATH: steam });
    zuordnung = ordneZu(spiele, inst);
    assert.equal(path.resolve(zuordnung['hogwarts-legacy'].pfad), path.resolve(spielOrdner));
  });
  const pfadFuer = (id) => installer.z.spielPfade[id] || (zuordnung[id] && zuordnung[id].pfad);
  await test('Cheat installieren → Loader wird automatisch zuerst installiert, Original gesichert', async () => {
    const r = await installer.installiere({ katalog, spiele, modId: 'hogwarts-legacy/unendlich-ausdauer', pfadFuer });
    assert.deepEqual(r.installiert, ['hogwarts-legacy/ue4ss', 'hogwarts-legacy/unendlich-ausdauer']);
    const w64 = path.join(spielOrdner, 'Phoenix', 'Binaries', 'Win64');
    assert.equal(fs.readFileSync(path.join(w64, 'dwmapi.dll'), 'utf8'), 'UE4SS-PROXY');
    assert.equal(fs.readFileSync(path.join(w64, 'ue4ss', 'Mods', 'UnendlichAusdauer', 'Scripts', 'main.lua'), 'utf8'), 'print("v1")');
  });
  await test('Pak-Mod: oberer Ordner wird weggelassen', async () => {
    await installer.installiere({ katalog, spiele, modId: 'hogwarts-legacy/umhang', pfadFuer });
    assert.ok(fs.existsSync(path.join(spielOrdner, 'Phoenix', 'Content', 'Paks', '~mods', 'Umhang_P.pak')));
  });
  await test('Trainer-EXE landet im Werkzeug-Ordner der App, nicht im Spiel', async () => {
    await installer.installiere({ katalog, spiele, modId: 'hogwarts-legacy/trainer', pfadFuer });
    const e = installer.installierte()['hogwarts-legacy/trainer'];
    assert.ok(e.starter[0].startsWith(path.join(datenNutzer, 'werkzeuge')));
    assert.ok(fs.existsSync(e.starter[0]));
  });
  await test('ZIP mit „../“-Pfad wird blockiert, nichts geschrieben', async () => {
    await wirft(() => installer.installiere({ katalog, spiele, modId: 'hogwarts-legacy/boese', pfadFuer }), /verlässt den Zielordner/);
    assert.ok(!fs.existsSync(path.join(spielOrdner, '..', 'x.t')));
    assert.ok(!installer.installierte()['hogwarts-legacy/boese']);
    assert.throws(() => sichererPfad('/a/b', '../c'));
    assert.throws(() => sichererPfad('/a/b', 'C:\\Windows'));
  });
  await test('Manipulierte Datei (falsche Prüfsumme) wird verworfen', async () => {
    const m = katalog.mod('hogwarts-legacy/umhang');
    const echt = m.dateien[0].sha256;
    m.dateien[0].sha256 = 'f'.repeat(64);
    fs.rmSync(path.join(datenNutzer, 'downloads'), { recursive: true, force: true });
    await wirft(() => installer.installiere({ katalog, spiele, modId: 'hogwarts-legacy/umhang', pfadFuer }), /Prüfsumme/);
    m.dateien[0].sha256 = echt;
    await installer.installiere({ katalog, spiele, modId: 'hogwarts-legacy/umhang', pfadFuer });
  });
  await test('Loader kann nicht entfernt werden, solange der Cheat ihn braucht', () => wirft(() => installer.deinstalliere({ modId: 'hogwarts-legacy/ue4ss' }), /gebraucht/));
  await test('Update: Admin lädt v1.0.1 hoch → Nutzer sieht Update → installiert', async () => {
    await admin.veroeffentliche({ spiel: 'hogwarts-legacy', modId: 'hogwarts-legacy/unendlich-ausdauer', name: 'Unendlich Ausdauer', version: '1.0.1', kategorie: 'cheat', nurEinzelspieler: true, abhaengigkeiten: ['hogwarts-legacy/ue4ss'], dateien: [{ pfad: cheatZip2, ziel: '@ue4ss-mods' }] });
    await katalog.laden();
    assert.deepEqual(installer.updates(katalog).map((u) => u.neu), ['1.0.1']);
    const r = await installer.installiere({ katalog, spiele, modId: 'hogwarts-legacy/unendlich-ausdauer', pfadFuer });
    assert.deepEqual(r.installiert, ['hogwarts-legacy/unendlich-ausdauer'], 'Loader ist aktuell und wird nicht neu installiert');
    const mods = path.join(spielOrdner, 'Phoenix', 'Binaries', 'Win64', 'ue4ss', 'Mods', 'UnendlichAusdauer');
    assert.equal(fs.readFileSync(path.join(mods, 'Scripts', 'main.lua'), 'utf8'), 'print("v2")');
    assert.ok(!fs.existsSync(path.join(mods, 'enabled.txt')), 'alte Datei aus v1 muss weg sein');
    assert.equal(installer.updates(katalog).length, 0);
  });
  await test('Konflikt: zweite Mod mit gleichen Dateien wird abgelehnt', async () => {
    await admin.veroeffentliche({ spiel: 'hogwarts-legacy', name: 'Umhang Kopie', version: '1.0.0', kategorie: 'mod', dateien: [{ pfad: pakZip, ziel: '@paks', ersteEbeneUeberspringen: true }] });
    await katalog.laden();
    await wirft(() => installer.installiere({ katalog, spiele, modId: 'hogwarts-legacy/umhang-kopie', pfadFuer }), /überschreiben/);
  });
  await test('Alles deinstallieren → Spielordner ist wieder exakt wie vorher', async () => {
    for (const id of ['hogwarts-legacy/unendlich-ausdauer', 'hogwarts-legacy/ue4ss', 'hogwarts-legacy/umhang', 'hogwarts-legacy/trainer']) await installer.deinstalliere({ modId: id });
    assert.deepEqual(schnappschuss(spielOrdner), original);
    assert.equal(Object.keys(installer.installierte()).length, 0);
  });

  await test('Mods deaktivieren/aktivieren: Spielordner wird Vanilla und wieder modifiziert', async () => {
    // Frisch installieren: Cheat + Loader
    await installer.installiere({ katalog, spiele, modId: 'hogwarts-legacy/unendlich-ausdauer', pfadFuer });
    const modDatei = path.join(spielOrdner, 'Phoenix', 'Binaries', 'Win64', 'ue4ss', 'Mods', 'UnendlichAusdauer', 'Scripts', 'main.lua');
    const proxy = path.join(spielOrdner, 'Phoenix', 'Binaries', 'Win64', 'dwmapi.dll');
    assert.ok(fs.existsSync(modDatei));
    assert.equal(fs.readFileSync(proxy, 'utf8'), 'UE4SS-PROXY');
    // Deaktivieren -> Vanilla (Original-DLL zurück, Mod-Dateien weg), Einträge bleiben gemerkt
    const d = installer.deaktiviereSpiel({ spielId: 'hogwarts-legacy' });
    assert.ok(d.anzahl >= 2);
    assert.ok(!fs.existsSync(modDatei));
    assert.equal(fs.readFileSync(proxy, 'utf8'), 'ORIGINAL-DLL');
    assert.equal(installer.spielDeaktiviert('hogwarts-legacy'), true);
    assert.equal(installer.updates(katalog).filter((u) => u.id.startsWith('hogwarts-legacy/')).length, 0, 'deaktivierte Mods zeigen keine Updates');
    // Aktivieren -> Mods wieder da (aus Cache)
    const a = await installer.aktiviereSpiel({ katalog, spiele, spielId: 'hogwarts-legacy', pfadFuer });
    assert.deepEqual(a.fehler, []);
    assert.ok(fs.existsSync(modDatei));
    assert.equal(fs.readFileSync(proxy, 'utf8'), 'UE4SS-PROXY');
    assert.equal(installer.spielDeaktiviert('hogwarts-legacy'), false);
    // Aufräumen für die folgenden Tests
    for (const id of installer.entfernReihenfolge(Object.keys(installer.installierte()))) await installer.deinstalliere({ modId: id, erzwingen: true });
    assert.deepEqual(schnappschuss(spielOrdner), original);
  });

  console.log('\nAdmin-Verwaltung:');
  await test('Vorschaubild: setzen, ersetzen (altes wird gelöscht), bei neuer Version behalten, entfernen', async () => {
    const png = path.join(quellen, 'bild.png'); fs.writeFileSync(png, 'PNG1');
    const png2 = path.join(quellen, 'bild2.png'); fs.writeFileSync(png2, 'PNG2');
    const anzahl = () => mock.zustand.dateien.size;
    let k = await admin.setzeBild('hogwarts-legacy/umhang', png);
    const url1 = k.mods.find((m) => m.id === 'hogwarts-legacy/umhang').bild;
    assert.match(url1, /vorschau-/);
    assert.equal(await (await fetch(url1)).text(), 'PNG1');
    const vorher = anzahl();
    k = await admin.setzeBild('hogwarts-legacy/umhang', png2);
    const url2 = k.mods.find((m) => m.id === 'hogwarts-legacy/umhang').bild;
    assert.notEqual(url1, url2);
    assert.equal(anzahl(), vorher, 'altes Bild muss gelöscht sein');
    assert.equal((await fetch(url1)).status, 404);
    k = await admin.veroeffentliche({ spiel: 'hogwarts-legacy', modId: 'hogwarts-legacy/umhang', name: 'Umhang', version: '1.0.1', kategorie: 'mod', bildUrl: url2, dateien: [{ pfad: pakZip, ziel: '@paks', ersteEbeneUeberspringen: true }] });
    assert.equal(k.mods.find((m) => m.id === 'hogwarts-legacy/umhang').bild, url2, 'Bild bleibt bei neuer Version');
    k = await admin.setzeBild('hogwarts-legacy/umhang', null);
    assert.equal(k.mods.find((m) => m.id === 'hogwarts-legacy/umhang').bild, null);
    assert.equal((await fetch(url2)).status, 404);
  });
  await test('Verstecken blendet für Nutzer aus', async () => {
    await admin.setzeVersteckt('hogwarts-legacy/boese', true);
    await katalog.laden();
    assert.ok(!katalog.mods().some((m) => m.id === 'hogwarts-legacy/boese'));
    assert.ok(katalog.mods({ mitVersteckten: true }).some((m) => m.id === 'hogwarts-legacy/boese'));
  });
  await test('Bearbeiten: Name, Autor, Kategorie und Abhängigkeiten änderbar (kein Re-Upload)', async () => {
    let k = await admin.bearbeite('hogwarts-legacy/umhang', { name: 'Besserer Umhang', autor: 'Nathanael', kategorie: 'kosmetik', abhaengigkeiten: ['hogwarts-legacy/ue4ss'] });
    const m = k.mods.find((x) => x.id === 'hogwarts-legacy/umhang');
    assert.equal(m.name, 'Besserer Umhang');
    assert.equal(m.autor, 'Nathanael');
    assert.equal(m.kategorie, 'kosmetik');
    assert.deepEqual(m.abhaengigkeiten, ['hogwarts-legacy/ue4ss']);
    // Selbstabhängigkeit wird herausgefiltert
    k = await admin.bearbeite('hogwarts-legacy/umhang', { abhaengigkeiten: ['hogwarts-legacy/umhang', 'hogwarts-legacy/ue4ss'] });
    assert.deepEqual(k.mods.find((x) => x.id === 'hogwarts-legacy/umhang').abhaengigkeiten, ['hogwarts-legacy/ue4ss']);
  });

  await test('Löschen: Loader mit Abhängigen geht nicht, Mod mit Release schon', async () => {
    await wirft(() => admin.loesche('hogwarts-legacy/ue4ss'), /gebraucht/);
    const vorher = mock.zustand.releases.size;
    const k = await admin.loesche('hogwarts-legacy/boese');
    assert.ok(!k.mods.some((m) => m.id === 'hogwarts-legacy/boese'));
    assert.equal(mock.zustand.releases.size, vorher - 1);
  });
  await test('Lese-Token kann nicht schreiben, auch nicht direkt', async () => {
    const fremd = new Admin({ config, datenOrdner: path.join(tmp, 'fremd'), fetchFn });
    fremd.token = 'lese-token';
    await wirft(() => fremd.setzeVersteckt('hogwarts-legacy/ue4ss', true), /HTTP 403/);
  });

  await test('Einreichen: nur https, speichern, auslesen, ausschalten', async () => {
    await wirft(() => admin.setzeEinreichen({ url: 'http://unsicher.example' }), /https/);
    await wirft(() => admin.setzeEinreichen({ url: 'kein-link' }), /gültige Adresse/);
    let k = await admin.setzeEinreichen({ url: 'https://github.com/GermanClaude/AIs-Wet-Dream-Mods/issues/new', text: 'Schick mir deine ZIP.' });
    assert.equal(k.einreichen.url, 'https://github.com/GermanClaude/AIs-Wet-Dream-Mods/issues/new');
    assert.equal(k.einreichen.text, 'Schick mir deine ZIP.');
    k = await admin.setzeEinreichen(null);
    assert.equal(k.einreichen, null);
  });

  await test('Spiel-Profilbild: setzen (eigenes Asset-Release), behalten beim Bearbeiten, entfernen', async () => {
    const png = path.join(quellen, 'spiel.png'); fs.writeFileSync(png, 'SPIELBILD');
    const bannerlord = spieleZusammenfuehren(katalog.daten.spiele).find((x) => x.id === 'bannerlord');
    let k = await admin.setzeSpielBild(bannerlord, png);
    const url = k.spiele.find((s) => s.id === 'bannerlord').bild;
    assert.match(url, /spiel-bannerlord-/);
    assert.equal(await (await fetch(url)).text(), 'SPIELBILD');
    // Beim normalen Bearbeiten (ohne bild) bleibt das Profilbild erhalten
    k = await admin.speichereSpiel({ id: 'bannerlord', name: 'Mount & Blade II: Bannerlord', steam: 261550, ordner: ['Mount & Blade II Bannerlord'], ziele: { module: 'Modules' } });
    assert.equal(k.spiele.find((s) => s.id === 'bannerlord').bild, url, 'Profilbild muss beim Bearbeiten bleiben');
    // Entfernen löscht das Asset
    k = await admin.setzeSpielBild(k.spiele.find((s) => s.id === 'bannerlord'), null);
    assert.equal(k.spiele.find((s) => s.id === 'bannerlord').bild, null);
    assert.equal((await fetch(url)).status, 404);
  });

  await test('Standard-Loader pro Spiel: gültiger Loader bleibt, ungültiger wird verworfen, klebt beim Teil-Speichern', async () => {
    const hl = spieleZusammenfuehren(katalog.daten.spiele).find((x) => x.id === 'hogwarts-legacy');
    let k = await admin.speichereSpiel({ ...hl, standardLoader: 'hogwarts-legacy/ue4ss' });
    assert.equal(k.spiele.find((s) => s.id === 'hogwarts-legacy').standardLoader, 'hogwarts-legacy/ue4ss');
    // Teil-Speichern ohne standardLoader behält ihn
    k = await admin.speichereSpiel({ id: 'hogwarts-legacy', name: 'Hogwarts Legacy', steam: 990080, ordner: ['Hogwarts Legacy'], ziele: hl.ziele });
    assert.equal(k.spiele.find((s) => s.id === 'hogwarts-legacy').standardLoader, 'hogwarts-legacy/ue4ss');
    // Keine Cheat-Mod (kein Loader) als Standard-Loader -> verworfen
    k = await admin.speichereSpiel({ ...hl, standardLoader: 'hogwarts-legacy/unendlich-ausdauer' });
    assert.equal(k.spiele.find((s) => s.id === 'hogwarts-legacy').standardLoader, undefined);
    // Leeren
    k = await admin.speichereSpiel({ ...hl, standardLoader: '' });
    assert.equal(k.spiele.find((s) => s.id === 'hogwarts-legacy').standardLoader, undefined);
  });

  console.log('\nApp-Update:');
  await test('Updater: keine Version → Hinweis, neuere Version → Download-Knopf, gleiche → aktuell', async () => {
    const { AppUpdater } = require('../src/updater');
    process.env.PORTABLE_EXECUTABLE_FILE = 'x.exe';
    const appFake = { isPackaged: true, getVersion: () => '0.2.0' };
    const u = new AppUpdater({ app: appFake, config, fetchFn });
    await u.pruefe();
    assert.equal(u.status.zustand, 'aktuell');
    mock.zustand.appVersion = '0.3.0';
    await u.pruefe();
    assert.equal(u.status.zustand, 'verfuegbar');
    assert.equal(u.status.version, '0.3.0');
    assert.match(u.status.download, /AIs-Wet-Dream-portable\.exe$/);
    const up = new AppUpdater({ app: appFake, config, fetchFn, oeffentlich: true });
    assert.equal(up.kanal, 'public');
    assert.equal(up.exeName('Setup'), 'AIs-Wet-Dream-public-Setup.exe');
    mock.zustand.appVersion = '0.2.0';
    u.status.zustand = 'aktuell';
    await u.pruefe();
    assert.equal(u.status.zustand, 'aktuell');
    delete process.env.PORTABLE_EXECUTABLE_FILE;
  });
  await test('Update-Changelog: filtert installierte Versionen und (öffentlich) Admin-Punkte', async () => {
    const { AppUpdater } = require('../src/updater');
    const changelog = [
      { version: '0.3.0', eintraege: [{ text: 'Spieler-Neuerung' }, { text: 'Admin-Kram', admin: true }] },
      { version: '0.2.5', eintraege: ['Nur Text'] },
      { version: '0.2.0', eintraege: [{ text: 'alt, schon installiert' }] },
    ];
    const fakeFetch = async () => ({ ok: true, json: async () => changelog });
    const appFake = { isPackaged: true, getVersion: () => '0.2.4' };
    const admin1 = new AppUpdater({ app: appFake, config, fetchFn: fakeFetch, oeffentlich: false });
    const n1 = await admin1.holeNotizen('0.3.0');
    assert.deepEqual(n1, ['Spieler-Neuerung', 'Admin-Kram', 'Nur Text']);
    const pub = new AppUpdater({ app: appFake, config, fetchFn: fakeFetch, oeffentlich: true });
    const n2 = await pub.holeNotizen('0.3.0');
    assert.deepEqual(n2, ['Spieler-Neuerung', 'Nur Text'], 'öffentlich: Admin-Punkt ausgeblendet');
    // Angebot nur bis 0.2.5 -> 0.3.0 nicht dabei
    assert.deepEqual(await pub.holeNotizen('0.2.5'), ['Nur Text']);
  });

  await test('War Thunder: Visiere landen in UserSights', async () => {
    const { zielAufloesen } = require('../src/games');
    const wt = spieleZusammenfuehren([]).find((s) => s.id === 'war-thunder');
    assert.equal(zielAufloesen(wt, '@sights').rel, 'UserSights');
  });

  // ---------- Spiel-Patch (ASAR) – z. B. No Asteroids ----------
  console.log('\nSpiel-Patch (ASAR):');
  const crypto = require('crypto');
  const asarpatch = require('../src/asarpatch');
  const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
  // Mini-ASAR wie von @electron/asar (mit Integrity-Feldern)
  function bauAsar(datei, dateien) {
    const header = { files: {} };
    const teile = []; let off = 0;
    for (const [rel, inhalt] of Object.entries(dateien)) {
      const b = Buffer.from(inhalt);
      let n = header; const st = rel.split('/');
      for (const t of st.slice(0, -1)) n = (n.files[t] ||= { files: {} });
      n.files[st.at(-1)] = { size: b.length, offset: String(off), integrity: { algorithm: 'SHA256', hash: sha(b), blockSize: 4194304, blocks: [sha(b)] } };
      teile.push(b); off += b.length;
    }
    const j = Buffer.from(JSON.stringify(header)); const pad = (4 - (j.length % 4)) % 4; const nl = 4 + j.length + pad;
    const k = Buffer.alloc(16); k.writeUInt32LE(4, 0); k.writeUInt32LE(4 + nl, 4); k.writeUInt32LE(nl, 8); k.writeUInt32LE(j.length, 12);
    fs.writeFileSync(datei, Buffer.concat([k, j, Buffer.alloc(pad), ...teile]));
  }
  function liesAsar(datei, rel) {
    const a = asarpatch.leseAsarKopf(datei);
    const n = asarpatch.knoten(a.header, rel);
    const b = asarpatch.leseEintrag(datei, a, n);
    if (n.integrity) assert.equal(sha(b), n.integrity.hash, `Integrity von ${rel}`);
    return b.toString('utf8');
  }
  const spielJs = 'var Qo={wand:{}},Zo={},Ds={},vs=[],Ya=[],po={},Fs={},wo={},bo={},ja=[],Qs=[],tc=[],rc=e=>nc.get(e)?.()??I(`mat.x`);function oc(e,t){return Math.round(tc[t]*Jee(e,t))}function Do(e,t){let n=n=>(wo[e].find(e=>e.id===n)?.per??0)*(t[n]??0),r={count:1+n(`swarm`),rate:0};return r}'
    + 'var G3e=class{ctx;phase=`boot`;state;spend(e,t=!0){let n=this.otherActing;return 1}buySkill(e,t){let n=vs.find(t=>1)}buyToolUp(e,t){let n=Ya.find(t=>1)}'
    + 'lay(e,t,n,r,i,a,o){if(n>(i?Qo.wand.reach:Qo.reach))return}wspray(f){let t=Zo.spot+Zo.spread*f}callStrike(e){let t=Ds.strike,n=1}shipCarveIn(e,t,n,r,i,o,s,l){return i*o}buyChargeUp(e,t){let n=po[e]}buyGunUp(e,t){let n=Fs[e]}buyDrone(e){let t=this.state;$a(bo[e],1)}buyDroneUp(e,t,n){let r=this.state,i=wo[e]}sellTool(e){let t=ja.find(t=>1)}sellAll(){this.sellCargo([...Qs.map(e=>e)])}};';
  const naOrdner = path.join(tmp, 'NoAsteroids');
  const naAsar = path.join(naOrdner, 'resources', 'app.asar');
  const naExe = path.join(naOrdner, 'No Asteroids.exe');
  const exeOriginal = Buffer.concat([Buffer.from('MZ-ELECTRON-'), Buffer.from('dL7pKGdnNz796PbbjQWNKmHXBZaB9tsX'), Buffer.from([1, 9]), Buffer.from('011110011'), Buffer.from('-ENDE')]);
  fs.mkdirSync(path.dirname(naAsar), { recursive: true });
  const naDateien = { 'package.json': '{"name":"no-asteroids"}', 'build/web/index.html': '<html><head><meta charset="UTF-8"><script type="module" crossorigin src="/assets/index-ABC.js"></script></head></html>', 'build/web/assets/index-ABC.js': spielJs, 'build/web/bild.bin': 'X'.repeat(5000) };
  bauAsar(naAsar, naDateien);
  fs.writeFileSync(naExe, exeOriginal);
  const asarOriginal = fs.readFileSync(naAsar);
  const specPfad = path.join(__dirname, '..', '..', 'quellen', 'no-asteroids', 'NoAsteroids-Cheat.asarpatch.json');
  const specBuf = fs.readFileSync(specPfad);
  const naInst = new Installer({ datenOrdner: path.join(tmp, 'awd-na'), fetchFn, config });
  const naSpiele = [{ id: 'no-asteroids', name: 'No Asteroids', ordner: ['No Asteroids'], ziele: {} }];
  const naMod = { id: 'no-asteroids/cheat-menue', spiel: 'no-asteroids', name: 'Cheat-Menü', version: '1.0.0', kategorie: 'cheat', abhaengigkeiten: [],
    dateien: [{ name: 'NoAsteroids-Cheat.asarpatch.json', art: 'asarpatch', ziel: '@spiel', groesse: specBuf.length, sha256: sha(specBuf), url: 'https://github.com/x/releases/download/t/NoAsteroids-Cheat.asarpatch.json' }] };
  // Datei liegt schon im Download-Cache → kein Netz nötig
  const cache = path.join(tmp, 'awd-na', 'downloads', naMod.dateien[0].sha256.slice(0, 2), naMod.dateien[0].sha256);
  fs.mkdirSync(cache, { recursive: true });
  fs.copyFileSync(specPfad, path.join(cache, naMod.dateien[0].name));
  const naKatalog = { mod: (id) => (id === naMod.id ? naMod : null) };
  const naInstalliere = () => naInst.installiere({ katalog: naKatalog, spiele: naSpiele, modId: naMod.id, pfadFuer: () => naOrdner });

  await test('Katalog akzeptiert art „asarpatch“', async () => {
    const { pruefeMod } = require('../src/catalog');
    assert.deepEqual(pruefeMod(naMod), []);
  });
  await test('ASAR-Patch: Menü + Haken eingebaut, Rest unverändert, Integrität stimmt, Fuse abgeschaltet', async () => {
    await naInstalliere();
    const html = liesAsar(naAsar, 'build/web/index.html');
    assert.ok(html.includes('NA-CHEAT') && html.includes('__naCheatLoaded'), 'Menü im HTML');
    assert.ok(html.indexOf('NA-CHEAT') < html.indexOf('type="module"'), 'Menü lädt vor dem Spiel');
    const js = liesAsar(naAsar, 'build/web/assets/index-ABC.js');
    assert.ok(js.includes('G3e=class{__naHook=(globalThis.__naGame=this,globalThis.__naApi={skills:()=>vs,toolUps:()=>Ya,chargeUps:()=>po,gunUps:()=>Fs,droneUps:()=>wo,drones:()=>bo,tools:()=>ja,mats:()=>Qs,modules:()=>Ds,cleanCfg:()=>Qo,washCfg:()=>Zo,matName:t=>rc(t)},0);ctx;'));
    assert.ok(js.includes('shipCarveIn(e,t,n,r,i,o,s,l){if(globalThis.__naBlast){let k_=globalThis.__naBlast(e&&e.id);i*=k_.r;o*=k_.p}return i*o}'), 'Schiffswaffen-Haken');
    assert.ok(js.includes('r={count:(globalThis.__naDrones?globalThis.__naDrones(e,1+n(`swarm`)):1+n(`swarm`)),rate:0}'), 'Drohnen-Haken');
    assert.ok(js.includes('spend(e,t=!0){if(globalThis.__naFree&&globalThis.__naFree(this))return!0;let n=this.otherActing;'));
    assert.ok(js.includes('function oc(e,t){return Math.round(tc[t]*Jee(e,t)*(globalThis.__naMul?globalThis.__naMul(t):1))}'));
    new Function(js.replace(/\$a\(/g, 'f(')); // bleibt gültiges JavaScript
    assert.equal(liesAsar(naAsar, 'build/web/bild.bin'), naDateien['build/web/bild.bin']);
    assert.equal(liesAsar(naAsar, 'package.json'), naDateien['package.json']);
    const exe = fs.readFileSync(naExe);
    assert.equal(exe.length, exeOriginal.length);
    assert.equal(asarpatch.leseFuses(naExe).fuses.toString(), '011100011', 'nur Fuse 4 (Integrität) aus');
    assert.deepEqual(naInst.veraltetePatches(), {});
    assert.ok(!fs.existsSync(path.join(tmp, 'awd-na', 'tmp')) || fs.readdirSync(path.join(tmp, 'awd-na', 'tmp')).length === 0, 'Zwischendateien weg');
  });
  await test('ASAR-Patch: neu installieren patcht nicht doppelt', async () => {
    await naInst.installiere({ katalog: naKatalog, spiele: naSpiele, modId: naMod.id, pfadFuer: () => naOrdner });
    const html = liesAsar(naAsar, 'build/web/index.html');
    assert.equal((html.match(/<script>\/\* NA-CHEAT/g) || []).length, 1, 'Menü genau einmal');
    assert.equal((liesAsar(naAsar, 'build/web/assets/index-ABC.js').match(/__naHook/g) || []).length, 1, 'Haken genau einmal');
  });
  await test('ASAR-Patch: deinstallieren legt Original-app.asar und -.exe byte-genau zurück', async () => {
    await naInst.deinstalliere({ modId: naMod.id });
    assert.ok(fs.readFileSync(naAsar).equals(asarOriginal));
    assert.ok(fs.readFileSync(naExe).equals(exeOriginal));
  });
  await test('ASAR-Patch: Spiel-Update wird erkannt, neue Spieldateien werden nicht überschrieben', async () => {
    await naInstalliere();
    const neu = { ...naDateien, 'build/web/bild.bin': 'Y'.repeat(6000) };
    bauAsar(naAsar, neu); // Steam spielt ein Update ein
    const neuBuf = fs.readFileSync(naAsar);
    assert.deepEqual(naInst.veraltetePatches(), { [naMod.id]: true });
    await naInstalliere(); // „Spiel-Update: neu anwenden“
    assert.ok(liesAsar(naAsar, 'build/web/index.html').includes('NA-CHEAT'));
    assert.equal(liesAsar(naAsar, 'build/web/bild.bin'), neu['build/web/bild.bin'], 'auf der NEUEN Version aufgebaut');
    assert.deepEqual(naInst.veraltetePatches(), {});
    await naInst.deinstalliere({ modId: naMod.id });
    assert.ok(fs.readFileSync(naAsar).equals(neuBuf), 'neue Version zurück, nicht die alte');
    // Update während installiert, dann deinstallieren: neue Datei bleibt unangetastet
    await naInstalliere();
    bauAsar(naAsar, { ...neu, 'package.json': '{"name":"no-asteroids","v":2}' });
    const v2 = fs.readFileSync(naAsar);
    await naInst.deinstalliere({ modId: naMod.id });
    assert.ok(fs.readFileSync(naAsar).equals(v2), 'kein veraltetes Backup über das Update gelegt');
    bauAsar(naAsar, naDateien);
  });
  await test('ASAR-Patch: schon gepatchtes Spiel wird ohne Fehler neu gepatcht (überschreibbar)', async () => {
    bauAsar(naAsar, { ...naDateien, 'build/web/index.html': naDateien['build/web/index.html'].replace('<head>', '<head><script>/* NA-CHEAT alt */</script>') });
    const vorher = fs.readFileSync(naAsar);
    const r = await naInstalliere();
    // Die Test-Spieldatei ist nur ein Auszug - einzelne Stellen der echten Mod passen darauf nicht
    // und werden als Hinweis gemeldet. Entscheidend: kein Abbruch, Cheat wird wieder eingebaut.
    assert.ok((r.hinweise || []).length < 3, 'kein Abbruch, nur einzelne Hinweise');
    assert.ok(liesAsar(naAsar, 'build/web/index.html').includes('NA-CHEAT'), 'Cheat wieder eingebaut');
    await naInst.deinstalliere({ modId: naMod.id });
    assert.ok(fs.readFileSync(naAsar).equals(vorher), 'Zustand von vorher zurück');
  });
  await test('ASAR-Patch: einzelne Stelle fehlt nach Spiel-Update → Mod läuft, Rest als Hinweis', async () => {
    bauAsar(naAsar, { ...naDateien, 'build/web/assets/index-ABC.js': spielJs.replace('phase=`boot`', 'phase=`start`') });
    const r = await naInstalliere();
    assert.ok((r.hinweise || []).length > 0, 'Hinweis gemeldet statt Abbruch');
    assert.ok(liesAsar(naAsar, 'build/web/index.html').includes('NA-CHEAT'), 'Mod ist eingebaut');
    assert.ok(naInst.installierte()[naMod.id], 'Mod gilt als installiert');
    await naInst.deinstalliere({ modId: naMod.id });
    bauAsar(naAsar, naDateien);
  });
  await test('ASAR-Patch: nichts passt mehr (ganz neue Spielversion) → klare Meldung, Spiel unberührt', async () => {
    bauAsar(naAsar, { 'package.json': '{"name":"no-asteroids"}', 'build/web/index.html': '<html><head></head><body></body></html>', 'build/web/assets/index-ABC.js': 'var nichts=1;', 'build/web/bild.bin': 'X'.repeat(5000) });
    const vorher = fs.readFileSync(naAsar);
    await wirft(naInstalliere, /aktualisiert/);
    assert.ok(fs.readFileSync(naAsar).equals(vorher), 'Spiel unangetastet');
    assert.ok(fs.readFileSync(naExe).equals(exeOriginal), 'exe unangetastet');
    assert.equal(naInst.installierte()[naMod.id], undefined);
    bauAsar(naAsar, naDateien);
  });

  await mock.stop();
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`\n${ok} Tests bestanden.`);
})().catch(async (e) => { console.error(e && e.message); process.exitCode = 1; process.exit(1); });
