'use strict';
// Startet die echte App gegen den Test-Server mit Beispiel-Mods und macht Screenshots.
// Aufruf: xvfb-run -a node test/demo.js <Ausgabeordner>
const fs = require('fs');
const os = require('os');
const path = require('path');
const AdmZip = require('adm-zip');
const { _electron: electron } = require('playwright');
const { starteMock } = require('./mock-github');
const { ladeConfig } = require('../src/config');
const { Admin } = require('../src/admin');

const AUS = path.resolve(process.argv[2] || 'screenshots');
const PASS = 'Demo-Passwort-123';

function zip(datei, eintraege) { const z = new AdmZip(); for (const [n, i] of Object.entries(eintraege)) z.addFile(n, Buffer.from(i)); z.writeZip(datei); return datei; }

function steamSpiel(steam, appid, name, ordner, dateien) {
  const p = path.join(steam, 'steamapps', 'common', ordner);
  for (const [rel, inhalt] of Object.entries(dateien)) { fs.mkdirSync(path.dirname(path.join(p, rel)), { recursive: true }); fs.writeFileSync(path.join(p, rel), inhalt); }
  fs.writeFileSync(path.join(steam, 'steamapps', `appmanifest_${appid}.acf`), `"AppState"\n{\n\t"appid"\t\t"${appid}"\n\t"name"\t\t"${name}"\n\t"installdir"\t\t"${ordner}"\n}\n`);
}

(async () => {
  fs.mkdirSync(AUS, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'awd-demo-'));
  const mock = await starteMock();
  const config = ladeConfig({ istGepackt: false, env: mock.env });
  const daten = path.join(tmp, 'appdaten');
  const steam = path.join(tmp, 'Steam');
  fs.mkdirSync(path.join(steam, 'steamapps'), { recursive: true });
  fs.writeFileSync(path.join(steam, 'steamapps', 'libraryfolders.vdf'), `"libraryfolders"\n{\n\t"0"\n\t{\n\t\t"path"\t\t"${steam}"\n\t}\n}\n`);
  steamSpiel(steam, 990080, 'Hogwarts Legacy', 'Hogwarts Legacy', { 'HogwartsLegacy.exe': 'x', 'Phoenix/Binaries/Win64/HogwartsLegacy.exe': 'x' });
  steamSpiel(steam, 261550, 'Mount & Blade II: Bannerlord', 'Mount & Blade II Bannerlord', { 'bin/Win64_Shipping_Client/Bannerlord.exe': 'x', 'Modules/Native/SubModule.xml': 'x' });
  steamSpiel(steam, 1812450, 'Bellwright', 'Bellwright', { 'Bellwright.exe': 'x' });
  steamSpiel(steam, 413150, 'Stardew Valley', 'Stardew Valley', { 'Stardew Valley.exe': 'x' });
  steamSpiel(steam, 1144200, 'Ready or Not', 'Ready Or Not', { 'ReadyOrNot.exe': 'x' });

  // Beispiel-Mods über den echten Admin-Weg hochladen.
  const q = path.join(tmp, 'q'); fs.mkdirSync(q);
  const admin = new Admin({ config, datenOrdner: daten, fetchFn: globalThis.fetch });
  await admin.einrichten({ token: 'gut-token', passwort: PASS });
  const lade = (e) => admin.veroeffentliche(e);
  await lade({ spiel: 'hogwarts-legacy', spielName: 'Hogwarts Legacy', name: 'UE4SS', version: '3.0.1', kategorie: 'loader', beschreibung: 'Der Mod-Loader für Unreal-Engine-Spiele. Wird von Lua-Mods und Cheat-Menüs gebraucht und automatisch mitinstalliert.', dateien: [{ pfad: zip(path.join(q, 'UE4SS.zip'), { 'dwmapi.dll': 'a', 'ue4ss/UE4SS.dll': 'b' }), ziel: '@win64' }] });
  await lade({ spiel: 'hogwarts-legacy', spielName: 'Hogwarts Legacy', name: 'Zauberer-Menü', version: '1.2.0', kategorie: 'cheat', nurEinzelspieler: true, bildPfad: path.join(__dirname, '..', 'build', 'icon.png'), abhaengigkeiten: ['hogwarts-legacy/ue4ss'], beschreibung: 'Cheat-Menü mit F6: unendlich Gesundheit, keine Abklingzeiten, Galleonen hinzufügen, Zeit vorspulen.\n\nNur für den Einzelspieler.', dateien: [{ pfad: zip(path.join(q, 'Zauberer-Menue.zip'), { 'ZaubererMenue/Scripts/main.lua': '--' }), ziel: '@ue4ss-mods' }] });
  await lade({ spiel: 'hogwarts-legacy', spielName: 'Hogwarts Legacy', name: 'Koop-Prototyp', version: '0.1.0', kategorie: 'multiplayer', abhaengigkeiten: ['hogwarts-legacy/ue4ss'], beschreibung: 'Frühe Testfassung: zwei Spieler sehen sich gegenseitig in der Welt (noch ohne Kämpfe).', dateien: [{ pfad: zip(path.join(q, 'Koop.zip'), { 'Koop/Scripts/main.lua': '--' }), ziel: '@ue4ss-mods' }] });
  await lade({ spiel: 'hogwarts-legacy', spielName: 'Hogwarts Legacy', name: 'Schärfere Schatten', version: '1.0.0', kategorie: 'grafik', beschreibung: 'Bessere Schatten und weniger Kantenflimmern über eine Engine.ini.', dateien: [{ pfad: zip(path.join(q, 'Schatten.zip'), { 'Engine.ini': '[x]' }) }] });
  await lade({ spiel: 'bannerlord', spielName: 'Mount & Blade II: Bannerlord', name: 'Kampagnen-Helfer', version: '2.0.0', kategorie: 'cheat', nurEinzelspieler: true, beschreibung: 'Mehr Einfluss, schnellere Schmiede und Truppen-Erfahrung – nur in der Kampagne.', dateien: [{ pfad: zip(path.join(q, 'Helfer.zip'), { 'KampagnenHelfer/SubModule.xml': '<x/>' }), ziel: '@module' }] });
  await lade({ spiel: 'bellwright', spielName: 'Bellwright', name: 'Ressourcen-Trainer', version: '1.0.0', kategorie: 'cheat', nurEinzelspieler: true, beschreibung: 'Kleiner Trainer zum Starten neben dem Spiel: Ressourcen, Ausdauer, Bau sofort fertig. Nur alleine spielen.', dateien: [{ pfad: (fs.writeFileSync(path.join(q, 'Bellwright-Trainer.exe'), 'MZ'), path.join(q, 'Bellwright-Trainer.exe')), ausfuehren: 'starter' }] });
  await lade({ spiel: 'stardew-valley', spielName: 'Stardew Valley', name: 'Automatisch gießen', version: '1.4.2', kategorie: 'mod', beschreibung: 'Sprinkler-Reichweite verdoppelt und Gießkanne füllt sich am Brunnen von selbst.', dateien: [{ pfad: zip(path.join(q, 'Giessen.zip'), { 'AutoGiessen/manifest.json': '{}' }), ziel: '@mods' }] });
  await admin.setzeSpielBild(require('../src/games').spieleZusammenfuehren([]).find((x) => x.id === 'hogwarts-legacy'), path.join(__dirname, '..', 'build', 'icon.png'));
  await admin.setzeEinreichen({ url: 'https://github.com/GermanClaude/AIs-Wet-Dream-Mods/issues/new', text: 'Schick mir deine selbst gebaute Mod als ZIP. Ich prüfe sie und lade sie hoch.' });
  admin.abmelden();

  const env = { ...process.env, ...mock.env, AWD_DATA_DIR: daten, AWD_STEAM_PATH: steam, ELECTRON_DISABLE_SECURITY_WARNINGS: '1' };
  const appDir = path.join(__dirname, '..');
  const app = await electron.launch({ executablePath: require('electron'), args: ['--no-sandbox', appDir], env });
  const win = await app.firstWindow();
  await win.setViewportSize({ width: 1320, height: 840 });
  const bild = async (name) => { await win.waitForTimeout(400); await win.screenshot({ path: path.join(AUS, `${name}.png`) }); console.log('Screenshot', name); };

  await win.waitForSelector('.karte', { timeout: 15000 });
  await bild('1-entdecken');

  await win.click('.spiel:has-text("Hogwarts Legacy")');
  await win.waitForSelector('.spielKopf');
  await bild('2-spiel-hogwarts');

  await win.click('.karte:has-text("Zauberer-Menü")');
  await win.waitForSelector('.dialog .dkopf');
  await bild('3-mod-details');

  await win.click('.dialog .knopfreihe .knopf.haupt-k');
  await win.waitForSelector('.dialog h2:has-text("installieren?")');
  await win.click('.dialog .knopf.haupt-k');
  await win.waitForSelector('.toast.gut', { timeout: 15000 });
  await bild('4-installiert-toast');

  await win.click('#nav button[data-ansicht="installiert"]');
  await win.waitForSelector('.tabelle');
  await bild('5-installiert');

  // Vanilla-Umschaltung: Spiel öffnen, Mods aktiv -> deaktivieren -> wieder aktivieren.
  await win.click('.spiel:has-text("Hogwarts Legacy")');
  await win.waitForSelector('.modstatus.an');
  await bild('5b-mods-aktiv');
  await win.click('button:has-text("Mods deaktivieren")');
  await win.waitForSelector('.dialog');
  await win.click('.dialog button:has-text("Deaktivieren")');
  await win.waitForSelector('.modstatus.aus');
  await bild('5c-mods-deaktiviert');
  if (!(await win.isVisible('button:has-text("Mods aktivieren")'))) throw new Error('Aktivieren-Knopf fehlt nach Deaktivieren');
  await win.click('button:has-text("Mods aktivieren")');
  await win.waitForSelector('.modstatus.an', { timeout: 15000 });
  console.log('Vanilla-Umschaltung: deaktivieren/aktivieren funktioniert in der App.');
  await win.click('#nav button[data-ansicht="installiert"]');

  await win.click('#nav button[data-ansicht="admin"]');
  await win.waitForSelector('input[type=password]');
  await bild('6-admin-login');
  await win.fill('input[type=password]', PASS);
  await win.keyboard.press('Enter');
  await win.waitForSelector('.tabs');
  await win.selectOption('.formular select >> nth=0', 'hogwarts-legacy');
  await win.waitForTimeout(200);
  await win.fill('.formular input[placeholder^="z. B. Unendlich"]', 'Unendlich Ausdauer');
  await win.selectOption('.formular select >> nth=2', 'cheat');
  await win.waitForTimeout(200);
  await win.fill('.formular textarea', 'Ausdauer läuft nie leer. Taste F7 schaltet um.');
  await bild('7-admin-upload');

  await win.click('.tabs button:has-text("Mods verwalten")');
  await bild('8-admin-verwalten');
  await win.click('tr:has-text("Zauberer-Menü") button:has-text("Bearbeiten")');
  await win.waitForSelector('.dialog .bildwahl img');
  await bild('8b-bearbeiten-bild');
  await win.click('.dialog button:has-text("Bild entfernen")');
  await bild('8c-bild-entfernt');
  await win.click('.dialog button:has-text("Abbrechen")');
  await win.click('.tabs button:has-text("Spiele")');
  await win.waitForSelector('.panel input[placeholder^="z. B. Bellwright"]');
  await bild('9-admin-spiele');

  await win.click('tr:has-text("Hogwarts Legacy") button:has-text("Bild ändern")');
  await win.waitForSelector('.dialog:has-text("Profilbild")');
  await bild('9b-spiel-bild');
  await win.click('.dialog button:has-text("Schließen")');

  await win.click('.tabs button:has-text("Einreichen")');
  await win.waitForSelector('.panel:has-text("Mod einreichen")');
  await bild('10-admin-einreichen');

  // Jeder Admin-Tab muss echten Inhalt zeigen – nie „[object HTML…]“ (der frühere Spiele-Bug).
  for (const [tab, marker] of [['Mod hochladen', 'Neue Mod hochladen'], ['Mods verwalten', 'Zauberer-Menü'], ['Spiele', 'Spiel hinzufügen'], ['Einreichen', 'Mod einreichen – Einstellung']]) {
    await win.click(`.tabs button:has-text("${tab}")`);
    await win.waitForSelector(`.panel:has-text("${marker}"), .tabelle`, { timeout: 5000 }).catch(() => {});
    const txt = await win.textContent('#inhalt');
    if (txt.includes('[object')) throw new Error(`Tab „${tab}“ zeigt [object …] statt Inhalt`);
  }
  console.log('Admin-Tabs: alle rendern sauber (kein [object]).');

  // Update-Übersicht (Pop-up „Das ist neu“) – mit gefälschtem Update-Zustand sichtbar machen.
  await win.evaluate(() => {
    S.update = { zustand: 'verfuegbar', version: '0.2.5', portable: false, notizen: ['Spiel-Profilbilder in der Liste', 'Pro Spiel ein Standard-Mod-Loader', 'Mods vollständig bearbeiten'] };
    zeigeUpdateDialog();
  });
  await win.waitForSelector('.dialog:has-text("Das ist neu")');
  await bild('12-update-uebersicht');
  const hatPunkte = await win.$$eval('.dialog li', (ls) => ls.length);
  if (hatPunkte < 3) throw new Error('Update-Übersicht zeigt die Neuerungen nicht');
  console.log('Update-Übersicht: Pop-up zeigt die Neuerungen.');
  await win.click('.dialog button:has-text("Später")');

  // Mod-Update-Anzeige: Banner + Hinweis am Spiel (mit gefälschtem Update-Zustand).
  await win.evaluate(() => {
    S.update = { zustand: 'aktuell' };
    S.installiert = { 'hogwarts-legacy/zauberer-menue': { name: 'Zauberer-Menü', spiel: 'hogwarts-legacy', version: '1.2.0', dateien: [], ordner: [], backups: [], starter: [], zeit: new Date().toISOString() } };
    S.updates = [{ id: 'hogwarts-legacy/zauberer-menue', name: 'Zauberer-Menü', alt: '1.2.0', neu: '1.3.0' }];
    ui.ansicht = 'entdecken'; ui.spielId = null; zeichne();
  });
  await win.waitForSelector('#banner:has-text("Mod-Update")');
  await bild('13-mod-update-banner');
  await win.click('.spiel:has-text("Hogwarts Legacy")');
  await win.waitForSelector('.updatezeile');
  if (!(await win.isVisible('.updatezeile'))) throw new Error('Spiel zeigt keinen Mod-Update-Hinweis');
  await bild('13b-spiel-update');
  console.log('Mod-Update-Anzeige: Banner und Spiel-Hinweis sichtbar.');

  await app.close();

  // Zweiter Durchlauf: öffentliche Version – es darf KEINEN Admin-Reiter geben.
  const app2 = await electron.launch({ executablePath: require('electron'), args: ['--no-sandbox', appDir], env: { ...env, AWD_OEFFENTLICH: '1' } });
  const w2 = await app2.firstWindow();
  await w2.setViewportSize({ width: 1320, height: 840 });
  await w2.waitForSelector('.karte', { timeout: 15000 });
  const adminSichtbar = await w2.isVisible('#nav button[data-ansicht="admin"]');
  if (adminSichtbar) throw new Error('Öffentliche Version zeigt trotzdem den Admin-Reiter!');
  await w2.waitForTimeout(400);
  await w2.screenshot({ path: path.join(AUS, '11-oeffentlich.png') });
  console.log('Öffentliche Version: kein Admin-Reiter. OK');
  await app2.close();

  await mock.stop();
  fs.rmSync(tmp, { recursive: true, force: true });
})().catch((e) => { console.error(e); process.exit(1); });
