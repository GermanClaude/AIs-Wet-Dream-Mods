# No Asteroids – Cheat-Mod (Stand)

## 1.5.37 – Neues Menü (handfreundlich)
- Wunsch: das ganze Menü schöner, handfreundlicher, besseres Interface.
- Optik/Struktur (`nacheat.js`, CSS-Block in `var css`):
  - Karten: jede Sektion ist eine Karte mit Titelzeile; Klick auf die Titelzeile klappt sie
    ein/aus, Zustand in `S.zu` (bleibt nach Neustart). In-Game-Klicks laufen über `naKlick` →
    `naZiel()`, deshalb wurde `H3` in die Trefferliste aufgenommen (sonst käme der Klick nicht an).
  - Reiter: eine Leiste mit großen Tasten (36 px), bei Platzmangel waagerecht scrollbar.
  - Schalter: `input[type=checkbox]` als Wippe (46x26, Kugel per radial-gradient, Farbe #1f6feb).
  - Knöpfe: min. 38 px hoch, Klassen `pri` (blau, wichtig) und `red` (aus/gefährlich).
  - Titelzeile: Logo "NA", Titel, Versionsplakette (`NA_VER`), A−/A+/×; Fenster-Standard 660x600.
  - Statuszeile: Rolle (Host/Gast/Solo), "F4 alles", "Entf schließt", Steam-Lage, ohne Debug-Kram.
  - Neue Sektion `status` (Reiter Start): Plaketten "Was gerade an ist" + Knopf
    "Alles ausschalten" → `allesAus()` (Geld, Luft, Laderaum, Reichweite, Seil, Erz, Mikro,
    Preise, Drohnen, Waffen; Seil über `seilNormal()` = `g.stats = g.shiftStats()`).
- Repariert: `seilNormal()` fehlte komplett – das Abschalten des Seil-Schalters lief in einen
  ReferenceError (Seil blieb bis zum nächsten Run scharf).
- Vorschau zum Ansehen: `workspace/na_vorschau_machen.py` baut `na_menue_vorschau.html`
  (holt das CSS direkt aus nacheat.js).

## 1.5.36 – Alle Ranglisten setzen (Platz 1)
- Neuer Abschnitt `rangAlle`: eigene Werte für Abschlusstag, Crew 2-4, Crew 5-8,
  Spielzeit, Beste Schicht, Snake und Rocks direkt per `naSteam.boards.post()` schreiben,
  Grenzen wie im Spiel (`BOARD_GRENZEN`), danach `flush()`, Gegenprobe über `top()`.
- Knopf "ALLES AUF PLATZ 1" (`rangSetzen('alles')`): Tage 1, Zeit 1800 s, Schicht 5 Mio.

## 1.5.35 – Löcher im Koop für alle sichtbar
- Beobachtung: eigene Löcher sieht die Crew nicht. Ursache ist die Host-Prüfung, nicht die Grafik.
- Spielcode: Gast-Schlag geht als `dF`-Paket an den Host →
  `commands.run` → `spend('strike', id, 90, 60)` (Budget 90, 60/s) → `fair()`:
  `[x,y,z,radius,power,gatePower,gate]` alle endlich, `gate` ∈ (0,1], **radius ≤ CEe = 14**,
  **power ≤ wEe = 60**, und `hypot(x,y,z − track.latest) ≤ kEe = 170 m`. Alles andere →
  `stats.refused++`, still verworfen. Host-Schläge laufen über `world.carve` und werden
  gebroadcastet (deshalb sieht man als Host alles).
- Fix 1: `__naTool` begrenzt als Gast (Schalter `S.koopSicher`, Standard an) `radius` auf 14
  und `power` auf 60 → der Host nimmt jeden Schlag an, alle sehen das Loch.
- Fix 2: `erzRaeumen()` ruft nach dem lokalen Wegräumen `erzTeilen(matId)` auf: Erz-Voxel
  werden in Zellen (Radius 14 als Gast / 60 als Host) gebündelt und über `game.dig(x,y,z,
  radius, power=2)` als **echte Schläge** nachgeschickt (Gast nur bis 165 m, gedrosselt
  25 ms pro Schlag wegen des 60/s-Budgets). Rückgabe enthält `geteilt`.
- Menü: Reiter Koop → „Schläge für alle sichtbar“ (Schalter + „Lage zeigen“: Rolle,
  erlaubte Grenzen, `coop.link.client.replica.stats` confirmed/corrected/uncarved).
  Reiter Abbau → Erz: Schalter „Koop: Loch auch bei den anderen sichtbar“ (`S.koopTeilen`).
- Build: 130.137 Bytes, sha256 `26dcfdd4…f1169`; `na_jscheck.py` OK; asar 671.005.716 Bytes,
  Gegenprobe „Version 1.5.35, Marker 1, Haken 1x, naBlast 2x“, 0 Zeichen >127.

## 1.5.34 – Geld in die gemeinsame Kasse
- Wunsch: „den Leuten Geld geben / Geld ins gemeinsame Konto überweisen“.
- Spielmechanik: Im Koop gibt es **eine** Crew-Kasse; `credits` gehört nicht zu den
  lokalen Feldern (`BP`/`fre`), sondern wird vom Host an die Gäste verteilt. Gäste-Käufe
  laufen über `commands` → Host. Geld vom Gast zum Host geht nur über `earnCrew`
  (`earnCrew:{every:5}`, `earnCrew(e)` akzeptiert nur `0 < e <= u6e = 1000`) → max.
  1000 Credits alle 5 s, mehr lässt der Host nicht zu. `payCrew` zieht ab, `bet` ist Einsatz.
- Menü → Start → **Geld**:
  - „Kasse +1 Mio (für ALLE)“ / „Kasse +100 Mio (für ALLE)`: als Host `state.credits`
    erhöhen + `refreshHub()` + `changed()` → Broadcast an die Crew.
  - „Crew-Kasse füllen (als Gast, 1000/5 s)“: `earnCrew`-Takt mit Fortschrittszeile
    `#na-geld-meld` und Stopp-Knopf (Timer `geldTimer`).
  - Rollenzeile sagt, ob Host/Gast/Solo – und ein Erklärtext, dass „+1 Mio“ als Gast nur
    die eigene Kopie trifft (Host überschreibt sie).
- Build: 123.930 Bytes, sha256 `f89cf464…00c4b`; `na_jscheck.py` OK; asar 663.791.714 Bytes,
  Gegenprobe „Version 1.5.34, Marker 1, Haken 1x, naBlast 2x“, Cheat-Block 115.353 Zeichen,
  0 Zeichen >127.

## 1.5.33 – Rang-Wächter (Platz 1 automatisch zurückholen)
- Wunsch: „Bei jedem Spielstart prüfen, ob ich noch Platz 1 bin; wenn der Erste 7 Tage hat,
  stell 6 ein.“
- Umsetzung in `nacheat.js`: die Ranglisten-Funktionen (`steamBoards`, `boardKennung`,
  `ranglisteSchreiben`, `rangNachweis`) stehen jetzt auf **Modulebene** (vorher im Menü-Aufbau) –
  dadurch läuft der Wächter auch ohne offenes Menü, direkt nach dem Spielstart.
- `wacheJetzt()` liest `naSteam.boards.top('days','world')` und (ab Jahr 2) zusätzlich
  `days_ng<jahr-1>`. Es nimmt den **besten Wert der anderen** und trägt `bester - 1` ein
  (min. Tag 1, max. Tag 90) – über `ranglisteSchreiben()`, also inkl. Jahres-/Crew-Board und
  `flush()` an Steam.
- Läuft aus `tick()` (alle 250 ms geprüft): erster Lauf ~10 s nach Spielstart, danach alle
  120 s (`S.wacheSek`). Abschaltbar über `S.wache` (Standard **an**).
- Menü → Reiter **Rangliste**: Haken „Rang-Wächter …“, Knopf „Jetzt prüfen“ und Statuszeile
  `#na-wache-stand` (z. B. „Jahr 1: bjustincobb Tag 6 · trage Tag 5 ein …“).
- Build: `py bauen.py NoAsteroids-Cheat.asarpatch.json 1.5.33` → 119.190 Bytes,
  sha256 `5d1b10cc…be62f`; `py na_jscheck.py` = OK; asar eingespielt → 656.583.792 Bytes,
  Gegenprobe „Version 1.5.33, Marker 1, Haken 1x, naBlast 2x“, Cheat-Block 110.724 Zeichen,
  **0** Zeichen >127 (ASCII-Schutz aus 1.5.32 greift).

## 1.5.18 – Werkzeug-Reichweite, Radius, Wucht + Hacker-Modus
- Werkzeug-Definitionen im Spiel: `reach` (Reichweite), `radius` (Lochgröße), `power` (Wucht).
  Werte u. a. pickaxe 4.5 / laser 14 / plasma 18 / slicer 40 / lance 60 / swarm 120.
- Neuer Patcher-Haken: der Werkzeug-Lookup `Ra=e=>La.find(t=>t.id===e)??Fa[0]` wird zu
  `Ra=e=>{let _d=La.find(t=>t.id===e);return globalThis.__naTool?globalThis.__naTool(_d):_d}??Fa[0]`.
  Darüber laufen Zielen (`updateAim`), Strahl (`beam`), Trefferpunkt und Koop-Prüfung,
  also wirkt eine Änderung überall. Alter Haken wird beim Update wieder entfernt (ALT_HAKEN).
- `__naTool` in nacheat.js merkt sich die Originalwerte pro Werkzeug-ID und multipliziert
  Reichweite/Radius/Wucht; Ausschalten stellt das Original wieder her.
- Menü: Sektion „Werkzeug & Laser: Reichweite, Radius, Wucht“ (Knöpfe „Laser über die ganze
  Karte“ = ×1000/Radius ×8/Wucht ×10, „Sanft (×100)“, „Alles normal“) und Sektion
  „Hacker-Modus (Koop)“ (AN/AUS-Sammelknopf: Reichweite ×500, Radius ×6, Wucht ×10,
  Laderaum, Luft, volle Kasse, alle Drohnen 25, Geschütze ×20).
- Koop: als Host wird der Abbau an die Crew gebroadcastet (alle sehen die riesigen Krater);
  als Gast wirkt es nur lokal und der Host kann weite Schläge ablehnen (Reichweiten-Prüfung).
- Nach dem Build: `node na_patch_1512.js` → Gegenprobe „Version 1.5.18, Marker 1, Haken 1x, naBlast 2x“.
- ACHTUNG: Während des Baus hat Steam die `resources/app.asar` weggeräumt (Datei fehlte).
  Wiederhergestellt aus `app.asar.bak-cheat1512` (Stand Spiel 1.0.11 + Cheat 1.5.11), dann 1.5.18
  eingespielt → asar 541.845.627 Bytes. `app.asar.original` ist die ALTE Spielversion
  (JS index-B2shTZbQ.js) und darf NICHT als Basis genommen werden.

## 1.5.17 – Unbegrenzter Laderaum
- Neue Sektion „Laderaum (Rucksack & Schiff)“: Haken + Größe je Behälter (Standard 1.000.000 m³).
- Umsetzung: das Run-Objekt hat `cargoCap` (Lander/Rucksack) und `holdCap` (Schiffsladeraum).
  `laderaumHalten()` läuft in der requestAnimationFrame-Schleife, merkt sich die Originalwerte und
  zieht beide Caps jeden Frame nach (das Spiel legt pro Run ein neues Run-Objekt an).
  Abschalten stellt die alten Werte des laufenden Runs wieder her.
- Schiffsladeraum wird nur vergrößert, wenn `holdCap > 0` (im Spiel freigeschaltet).
- HUD zeigt weiter „x / Größe“; `cargoFull`/`oreFull` werden dadurch praktisch nie true.

## 1.5.16 – Abschlusstag landet wirklich in der Rangliste
Warum es vorher nicht ging:
- Der Knopf lief nur über `testWin()` → `finish(wc(leftVol))`. Geschrieben wird aber nur, wenn
  `state.ending === 0`, `!state.relaxed`, `!state.post` und Steam `writes: true` meldet
  (`BOARDS_WRITE = RELEASE || NA_BOARDS_WRITE=1`, `RELEASE = app.isPackaged && !naTest && ...`).
  Dazu still: `testWin()` tut nichts, wenn `paused`, `demoOver()` oder `ending !== null`.

Lösung (nacheat.js, `ranglisteSchreiben` / `siegAblauf`):
- Direkt über die Spiel-Brücke schreiben: `globalThis.naSteam.boards.post(id, score)`.
  IDs: `days`, `days_ng<N-1>`, `crew4`/`crew8`, `time`. Steam nimmt mit KEEP_BEST nur Verbesserungen.
- Post geht auch ohne Hub/Abspann; danach `testWin()`, ersatzweise `finish(0)` für den Abspann.
- Kontrolle per `naSteam.boards.top('days','world')`: Toast zeigt Platz 1 und den eigenen Platz.
- Bei Jahr > 1 wird zusätzlich die Jahr-1-Liste (`days`) beschrieben.

Nachweis: Titelbildschirm „Abschlusstag / Jahr 1 / Gesamt“ → Platz 1 „Chuck (German) Legend“ Tag 5,
dahinter bjustincobb Tag 6.

## Bauen und Einspielen
- `py bauen.py <ziel.json> <version>` (ohne Version steht 1.4.0 drin) → `NoAsteroids-Cheat.asarpatch.json`
- `py na_jscheck.py` → muss „OK“ sagen (esprima)
- `node na_patch_1512.js` (Node liegt in `workspace\node-v22.14.0-win-x64`) → spielt in die asar ein,
  Gegenprobe „Version 1.5.16, Marker 1, Haken 1x, naBlast 2x“. Spiel danach neu starten.
- Katalog: `py na_release_1516.py`, committen, URL auf den Commit setzen, prüfen (Größe/SHA/Version).

## Katalog
- `katalog.json`: Version 1.5.16, Größe 51291, SHA 9c2daaef…, URL auf Commit 1742ef9 (geprüft).

## Offen / Hinweise
- Spielversion 1.0.11 (Build 0c2250cf8). Bei einem Spiel-Update Patch neu einspielen.
- Ältere Sicherungen der asar liegen unter `resources\app.asar.bak-*`.
- Die Rangliste ist öffentlich – Eintrag für andere sichtbar.

## 1.5.19 – Startfehler behoben ("Unexpected token ?")
- Fehlerbild im Spiel: "THE GAME COULD NOT START / SyntaxError: Unexpected token '?'".
- Ursache: der 1.5.18-Haken erzeugte `Ra=e=>{...}??Fa[0]` – ein Block-Pfeil (`=>{}`) ist ein
  Ausdruck, dahinter ist `??` ungueltig. Der Anhang `??Standardwerkzeug` muss mit in den Block.
- Fix in bauen.py: Suchmuster faengt den Anhang `(?:\?\?[\w$.]+(?:\[[^\]]*\])?)?` als Gruppe 5 mit,
  Ersatz: `$1=e=>{let _d=$2.find($3=>$4.id===e)$5;return globalThis.__naTool?globalThis.__naTool(_d):_d}`.
  Der ALT_HAKEN-Aufraeumer nimmt den Anhang ebenfalls mit und gibt ihn zurueck -> Update aus der
  kaputten 1.5.18 heraus moeglich.
- Pruefung: `node --check` auf die gepatchte build/web/assets/index-*.js = OK (vorher Fehler).
- Installiert (548.992.765 Bytes), Sicherung `app.asar.bak-cheat1518-kaputt`, Katalog 1.5.19
  (60.845 Bytes, sha256 d7bc6272…, Commit e933dac), Zustand 1.5.19, Spiel startet wieder.

## 1.5.20 – Tag 10 + Sieg auf Wunsch ("in 10 Tagen geschafft")
- Neuer Knopf "AUF PLATZ 1 (Tag 10 + Sieg)", Taste F9 setzt jetzt Tag 10 (vorher 5).
- Patcher raeumt die 1.5.19-Fassung des Werkzeug-Hakens weg (Anhang `??X` steht jetzt VOR dem
  Semikolon im Block) - Muster: `...\.id===e\)((?:\?\?[\w$.]+(?:\[[^\]]*\])?)?);return...`.
- Installiert (556.140.200 Bytes), `node --check` OK, Katalog 1.5.20 (61.190 Bytes,
  sha256 fd937e89…, Commit 7ebf66b), Zustand 1.5.20, gepusht.
- Live-Ergebnis im Spiel (Karte Jahr 2, F9 gedrueckt): Toast "Rangliste: Abschlusstag (Jahr 1)
  eingetragen ... Platz 1: Chuck (German) Legend Tag 10, ich: Platz 1 mit Tag 10".

## 1.5.21 – Koop: Passwörter merken, Wartezeiten nach Host-Ende weg
- Spiel-Code geprüft: Koop-Menü hat `#coop-hostpass` (Host setzt Passwort) und `#coop-pass` mit
  `data-code` (Beitritt mit Passwort). Fehlertexte `coop.err.password/passwordNeed/kicked/hostLeft`.
- Wartezeiten im Spiel: `bTe={build:1/0, kicked:3e4, closed:12e4, full:3e4}` -> Sperre nach Kick 30 s,
  nach geschlossener Sitzung 2 Min, nach voller Sitzung 30 s.
- Patch: `closed:12e4,full:3e4` -> `closed:0,full:0` (Name "Koop-Wartezeiten", pflicht False).
  **kicked bleibt 3e4** – Kick-Sperre wird absichtlich NICHT ausgehebelt.
- nacheat.js: Sektion "Koop: Sitzungen & Passwörter" mit `S.pw` (Code -> Passwort, nur localStorage
  dieses PCs), `pwMerken()` (bei blur/change/Beitreten-Klick), `pwAuto()` (alle 700 ms: Feld
  `#coop-pass` leeren Wert mit gemerktem Passwort füllen), Anzeigen/Löschen je Eintrag.
- Installiert (563.291.371 Bytes), `node --check` OK, Gegenprobe HTML: Version 1.5.21, Marker 1,
  `coop-pass` 3x, `pwAuto` 10x. Katalog 1.5.21 (65.162 Bytes, sha256 4afc56fa…, Commit a66f562),
  Zustand 1.5.21, gepusht.

## 1.5.22 – Alle Crew-Stimmen gleichzeitig regeln
- Spiel-Code: Lautstärke je Sprecher läuft über die Koop-Aktionen `setGain(id, wert)` (0…2) und
  `setMuted(id, an)`; Regler-Popup `this.vol` liest `button[data-coop="voice"][data-id]`.
- Patch (bauen.py): `constructor(e){this.actions=e,this.el.id=`coop`` -> zusätzlich
  `globalThis.__naCoop=e`; `setGain:(e,t)=>this.voice?.setGain(e,t)` -> setzt `__naCoop=this`.
  Damit ist das Aktionsobjekt von außen erreichbar (Gegenprobe `__naCoop` 2x im JS).
- nacheat.js: Sektion "Koop: alle Stimmen gleichzeitig" – Alle lauter (×1,25), Alle leiser (×0,8),
  Alle stumm (`setMuted`), Alle normal (Gain 1). IDs kommen aus dem Koop-Fenster.
- Installiert (570.445.274 Bytes), `node --check` OK, Version 1.5.22 im HTML.
  Katalog 1.5.22 (68.373 Bytes, sha256 e0cf6cc2…, Commit d7b3318), Zustand 1.5.22, gepusht.
- Abgelehnt (bewusst): Kick-/Ban-Rechte als Gast. Kick bleibt Sache des Hosts.

## 1.5.23 – Ein Knopf (F4): alles geben und merken
- Neue globale Funktion `allesJetzt()` in nacheat.js: Geld 100 Mio + Unendlich-Schalter, alle
  Werkzeuge (`giveTools`), alle Drohnen (`giveDrone`), Fähigkeiten/Werkzeug-/Geschütz-/
  Sprengstoff-Upgrades auf Max, alle Drohnen-Upgrades auf Max, Laderaum unbegrenzt, unendlich
  Luft, Reichweite ×500 / Radius ×6 / Wucht ×10, Schiffsgeschütze ×20.
- Danach `save()` -> Einstellungen liegen dauerhaft in localStorage (bleiben nach Neustart).
- Knopf "ALLES GEBEN & MERKEN (F4)" als erste Sektion im Menü; Taste F4 im keydown-Handler.
- Installiert (577.602.098 Bytes), `node --check` OK, Version 1.5.23 im HTML.
  Katalog 1.5.23 (71.345 Bytes, sha256 4f1c55c9…, Commit 0544102), Zustand 1.5.23, gepusht.

## 1.5.24/1.5.25 – Mikro stumm, Rangliste wirklich senden
- Live-Diagnose im Spiel (Screenshot): `naSteam.boards` = `status,top,post,queue,flush,report,clock`,
  `status.writes` beim Nutzer **erlaubt**, Konto 76561199382629244.
- **Ursache "kein Platz nach Neustart"**: `post` legt den Wert in eine Warteschlange des Spiels
  (`queue`); gesendet wird erst per `flush`. Zusätzlich gehen Steam-Statistiken beim harten
  Abschießen (taskkill) verloren. Fix 1.5.25: nach `Promise.all(post…)` sofort `b.flush()`.
  Merkregel: Spiel **normal beenden** (SPIEL BEENDEN), nicht per taskkill.
- 1.5.24: `micOn()`-Hook `if(globalThis.__naStumm)return!1;` (bauen.py, "Mikro stumm");
  nacheat.js Schalter "Ich bin für die ganze Runde stumm" (`S.stumm`, in `tick()` gespiegelt,
  schaltet sofort `voice.talk(false)`).
- Diagnosezeile im Menü zeigt jetzt Schreibrecht, Konto und Board-Funktionen (`steamLage()`).
- Installiert (591.918.950 Bytes), `node --check` OK. Katalog 1.5.25 (73.302 Bytes,
  sha256 c08b8d8c…, Commit 0b254cc), Zustand 1.5.25, gepusht.

## 1.5.26 – Panel lesbar und ruhig
- Umlaute sahen "wie a mit Welle" aus: die Spiel-Schrift kennt ä ö ü ß nicht, der Browser nahm eine
  Ersatzschrift. Fix: `#nacheat,#nacheat *{font-family:"Segoe UI",system-ui,…!important}`.
- Werte/Knöpfe sprangen: `setInterval(render, 1500)` hat das ganze Panel neu gebaut. Entfernt.
  Panel zeichnet nur noch bei Aktionen und beim Öffnen neu.
- Diagnosezeile: kein `setTimeout`-Nachladen mehr, einzeilig, feste Höhe (`.diag`), Steam-Anteil
  gekürzt ("Steam schreiben: erlaubt, Konto …").
- Installiert (599.077.804 Bytes), `node --check` OK. Katalog 1.5.26 (73.607 Bytes,
  sha256 291bb05a…, Commit 2040d45), Zustand 1.5.26, gepusht.
- Wichtige Grenze: dass sich die **anderen gegenseitig** nicht hören, lässt sich vom eigenen Client
  aus nicht steuern (Sprachdaten laufen direkt über Steam zwischen den Spielern). Lokal möglich:
  selbst stumm (`S.stumm`) und alle anderen stumm (`setMuted` für jeden Sprecher).
## 1.5.27 / 1.5.28 (29.11.2026) – Fenster mit Reitern + Erz in einem Treffer

### Menü ist jetzt ein richtiges Fenster
- Statt einer langen Liste aufklappbarer `<details>` gibt es ein Panel mit Titelleiste,
  Reiter-Leiste, scrollendem Inhalt und Größen-Griff.
- Reiter: **Start** (Alles F4, Geld, Überleben), **Abbau** (Erz, Werkzeug, Laderaum,
  Hacker-Modus), **Handel** (Metallpreise), **Upgrades** (Fähigkeiten, Werkzeug, Geschütze,
  Sprengladungen, Schiffswaffen, Drohnen), **Koop** (Sitzungen/Passwörter, Stimmen),
  **Rangliste** (Tag & Rangliste), **Mehr** (Putzen, Freischalten, Erfolge).
- Fenster: an der Titelleiste **verschiebbar**, unten rechts **in der Größe ziehbar**
  (mind. 340×220), **A− / A+** skaliert Schrift und Fenster (0,75×–2×), **×** schließt.
  Lage/Größe liegen in `S.ui` und bleiben gespeichert. Nach jedem Neuzeichnen wird das
  Fenster im Bildschirm gehalten (nicht aus dem Rand schieben).
- **Wichtig für die Klicks:** Im laufenden Spiel liegt die 3D-Ebene über dem Menü, `e.target`
  ist dann nicht das Panel. Darum werden Titelleiste und Größen-Griff **über Koordinaten**
  getroffen (`naImBereich`), nicht über `closest()`.
- Klick auf einen Schieberegler setzt den Wert jetzt an die Klickstelle (Ziehen kommt im
  Spiel nicht an); `change`/`input` werden ausgelöst.
- Doppelauslösung behoben: Kommt der Klick wirklich am Panel an (`panel.contains(e.target)`),
  wird er nicht zusätzlich selbst geklickt (Checkboxen kippten sonst doppelt zurück).
  Rechts-/Mittelklick löst nichts mehr aus (`e.button !== 0`).
- Entf lässt Eingabefelder in Ruhe (vorher klappte das Menü beim Tippen im Passwortfeld zu).
- Scrollposition bleibt beim Neuzeichnen erhalten; aktiver Reiter in `S.tab`.
- Schrift: `<style>` hängt **im Panel** (steht damit im Dokument hinter allen Spiel-Styles),
  Kette „Segoe UI Variable Text, Segoe UI, Tahoma, Noto Sans, system-ui“, tabellarische
  Zahlen für Werte/Prozente. Die Spiel-Schrift kennt keine Umlaute – das war die „komische Schrift“.

### Erz in einem Treffer (Reiter Abbau)
- Neuer Schalter `S.erzAuto`: Ein Treffer auf ein Erz (Eisen, Nickel, Gold, Kristall, Titan …)
  baut den **kompletten Vorrat genau dieses Erzes** sofort ab und lädt ihn ein.
- Umsetzung: Hook auf `world.carve` (wird pro Asteroid neu gesetzt – `erzGehakt` merkt das
  world-Objekt, nicht nur „true“). Material an der Trefferstelle wird aus `world.mat`
  gelesen (`idx = x + n*(y + n*z)`, mit Längenprüfung), Hilfsweise `arguments[7]`
  (Material-Übergabe von `shipCarveIn`).
- Abbau: alle Voxel mit `density >= 128 && mat === matId` → `density = 0`,
  danach `world.measure()` (rechnet `remainingVol`, füllt `scanDirty` → Mesher baut die
  Chunks neu) und `ctx.chunks.markBox(0,0,0,n-1,n-1,n-1)`.
- Gutschrift wie im Spiel: `Ks = 0.3` Einheiten je Erz-Brocken → `run.fromGuns(mat, treffer*0.3)`.
  Was nicht in den Laderaum passt (Schiffsladeraum nicht freigeschaltet), geht auf
  `state.bank[mat]` – nichts geht verloren, nichts wird doppelt gebucht
  (undefined/null von `fromGuns` = „alles eingeladen“).
- Knöpfe: **Jetzt alles Erz abbauen**, **Vorrat zeigen** (m³ je Erz aus `world.density`),
  **Auto aus**. Drossel 400 ms je Material, Ausführung 60 ms verzögert (nach dem Spiel-Aufruf).

### Veröffentlichung
- `bauen.py` → `NoAsteroids-Cheat.asarpatch.json` **1.5.28**, 90.952 Bytes,
  sha256 `72fc10af…f28949`; `app.asar` = 613.427.295 Bytes (Version 1.5.28, Marker 1,
  Haken 1×, naBlast 2×). Katalog-Commit `67740d3`, Download-URL gesetzt und geprüft
  (Bytes + SHA identisch). Manager-Zustand 1.5.28.
- Prüfer-Agent hat 5 echte Fehler gefunden (Hook nur beim ersten Asteroid, Ziehen über
  `closest()` im Spiel wirkungslos, Doppelklick, `fromGuns`-undefined = doppelte Gutschrift,
  fehlende Index-/Längenprüfung) – alle behoben.

### Offen
- **Live noch nicht getestet** (Spiel lief beim Einspielen; Nutzer beendet und startet selbst).
  Beim ersten Start prüfen: Reiter, Verschieben, Größe, Umlaute, Erz-Treffer.


## 1.5.29 - Putzen & Waschen zuverlaessig

- Neuer Knopf ALLES PUTZEN (Schiff + Lander); Einzelknoepfe bleiben.
- Schiff: Reinigungs-Maske deck.clean hat 4 Kanaele K1 = {wash:0, paint:1, foam:2, wet:3}.
  stamp(at, radius, kanal, menge) setzt einen Kreis; mit f.min als Mittelpunkt und Radius 1e5
  ist das das ganze Schiff -> Kanal 0 (gewaschen) und 1 (restauriert) voll, dirty=true,
  dirt.measureAll() + measureT=0, danach cleaning.persist().
- Wichtig: persist() macht clean.save() -> host.store(...) + tellCells(); dadurch verteilt der
  Host den neuen Zustand im Koop an die Crew (als Gast verweigert das Spiel persist()).
- Deck noch nicht eingelesen: putzLauf ruft cleaning.read() (bake der Maske) und versucht es
  nach 1,2 s erneut (bis 3x) - der Knopf laedt das Schiff also selbst nach.
- Lander: alle Teile mask.wipe(i), dann measure() -> checkWhole() (setzt whole + host.whole(),
  gibt die Wasch-Boni) -> host.buff(cleanParts(), true) -> persist().
- Neue Zeile Lage pruefen: Schiff-Deck geladen / Lander bereit + Host/Gast.
- Patch 94524 Bytes, sha256 f9ce5ba5..., app.asar 620.606.647 Bytes, Katalog-Commit 0c29e5d,
  Manager-Zustand 1.5.29. Live noch nicht getestet (Spiel lief).


## 1.5.30 - Seil zum Lander: unbegrenzt und blitzschnell

- Spielcode: `startTether()` prueft `stats.tether` (0 = kein Seil) und `tetherFar()`
  (`tetherFrom.distanceTo(tetherEnd) > stats.tetherRange`). `pull(path)` setzt
  `seconds = Math.max(2, Weg / stats.tether)`; `updateTether` laeuft mit `n.t += dt/seconds`.
- Cheat `S.seil`: in `tick`/`toggle` jeden Frame `stats.tetherRange = 1e9`,
  `stats.tether = 5000`, und ein laufendes Seil (`run.tether.seconds`) auf 0,6 s kappen
  -> Rueckfahrt unter einer Sekunde statt 30 s, kein "ausserhalb der Reichweite" mehr.
  Abschalten rechnet `g.stats = g.shiftStats()` neu.
- Zusaetzlich "SOFORT ZUM LANDER" (Knopf + Taste F7): ruft die Spiel-Funktion
  `spawnAtLander()` (setzt den Spieler 4,6 m vor den Lander, richtet die Blickachse aus),
  danach `player.vel = 0` und ein laufendes Seil loeschen. Das geht aus jeder Entfernung
  und in jeder Lage - auch wenn die Wegsuche des Seils ("Tether: kein Weg durch") scheitert.
- "Lage" zeigt Reichweite, Tempo und Entfernung zum Lander.
- Patch 98343 Bytes, sha256 28a8668e..., app.asar 627.789.752 Bytes,
  Katalog-Commit 0713e18, Manager-Zustand 1.5.30. Live noch nicht getestet.

## 1.5.31 - Tasten frei belegbar + Kombi, Koop: alle rauswerfen

- **Tastenbelegung** (Reiter Mehr, Sektion "Tasten selbst belegen"): jede Aktion liegt in
  `S.tasten` (localStorage `na-cheat-v1`); fehlt ein Eintrag, gilt `TASTEN_STD`.
  Aktionen: alles, putzen, lander, sieg, tag1, tag5, tag10, raus. Getroffen wird immer
  `e.code` (F7, KeyG, Digit1 …) – unabhaengig von Shift/AltGr/Layout.
  "Taste festlegen" setzt `tasteFangen = {ziel, meld}`; der erste keydown (Capture auf
  window, vor allen anderen) speichert den Code, Esc bricht ab.
  Standard: F4 alles · F6 alles putzen · F7 Lander · F8 Sieg jetzt · F9 Tag 10 + Sieg ·
  F10 Tag 1 + Sieg. Tag 5 und "raus" absichtlich ohne Taste.
- **Kombi-Taste** (Sektion "Eine Taste, alles zusammen"): `S.kombi = {taste, an, was[]}`;
  eine Taste fuehrt die gewaehlten Aktionen nacheinander aus (`kombiLauf`).
  "Alle rauswerfen" ist aus der Kombi ausgeschlossen (Unfallschutz).
- **Koop: alle rauswerfen** (Reiter Koop, Sektion "Koop: alle rauswerfen"):
  Das Spiel hat eine echte Kick-Bruecke `window.naCoop.kick(id)` (preload, IPC
  `coop:kick` -> Main `kick(id)`), die nur der Host benutzen darf. `kick` schickt
  `CONTROL_KICKED` an den Gast und schliesst die Verbindung; Freunde landen in `turned`
  (duerfen wieder rein), alle anderen in `banned` (`banData`).
  Wir lesen die Leute aus `naCoop.status().peers` (`koopLeute`), filtern Bots (`bot:`) und
  rufen `kick` je Person. "Alle wieder zulassen" nutzt `naCoop.unkick(id)` auf `status.kicked`,
  "Wer ist da?" zeigt die Lobby. Als Gast meldet der Cheat sauber "nur der Host".
- Rollen-Text: das Spiel meldet als Gast `guest` (nicht `client`) - `rollenName()` uebersetzt
  host/guest/offline fuer die Meldungen.
- Patch 112029 Bytes, sha256 ec0f3cdd..., app.asar 642182723 Bytes,
  Katalog-Commit 09f8d19 (raw-URL geprueft: Bytes + SHA identisch), Manager-Zustand 1.5.31.
- Hinweis: raw.githubusercontent lieferte fuer den Zwischen-Commit 1a3b3cb kurz ein 404
  (Negativ-Cache, weil die URL vor dem Push abgerufen wurde) - darum zeigt die URL auf 09f8d19.
- Live noch nicht getestet (Spiel lief beim Einspielen; Master beendet und startet selbst).

## 1.5.32 - Umlaute repariert (Schrift)

- Ursache: `index.html` beginnt mit `<!doctype html><html lang="ru"><head>`; das
  `<meta charset="utf-8">` steht erst HINTER dem eingebauten Cheat-Block. Ein
  `<meta charset>` zaehlt nur in den ersten 1024 Byte -> der Parser startet mit
  Windows-1252. Unsere UTF-8-Bytes (`e2 80 93` = Gedankenstrich, `c3 bc` = ü)
  kamen darum als „Laderaum â€“ nie wieder â€žvollâ€œ“ an.
- Fix: `bauen.py` hat jetzt `ascii_sicher()` - jedes Zeichen > 127 wird zu
  `\uXXXX` (z. B. `\u00fc`). Der Block in `index.html` ist damit reines ASCII, die
  Kodierung der Seite ist egal, im Spiel steht wieder „Größe“, „Laderaum“, „m³“.
  Geprueft mit `na_ascii_check.js`: Block 105207 Zeichen, davon **0** Zeichen > 127.
- Patch 113531 Bytes, sha256 d83eb951..., app.asar 649380499 Bytes,
  Katalog-Commit cb53975 (raw-URL mit Bytes + SHA geprueft), Manager-Zustand 1.5.32.
- Sichtbar wird es erst nach einem Neustart des Spiels (die asar wird beim Start gelesen).

## 1.5.36 (in Arbeit, Stand gesichert 30.11.2026)
- Neue Sektion im Reiter "Rangliste": **Alle Ranglisten setzen (Platz 1)** - Abschlusstag (days + crew4 + crew8), Spielzeit, Beste Schicht, Minispiele Snake/Rocks, je eigenes Feld, Knopf "ALLES AUF PLATZ 1" und Gegenprobe der Weltlisten (top).
- Grenzen wie im Spiel (src/boards.ts): days/crew4/crew8 1-90 aufsteigend (Tag 1 = Platz 1); time 1800-3.600.000 s AUFSTEIGEND (Platz 1 = kleinste Zeit 1800 s); shift 1-5.000.000 m3 absteigend (mehr = besser, 20 Mio wird still abgelehnt); snake/rocks 1-10.000.000 absteigend. scoreFits prueft Integer + min/max, KEEP_BEST behaelt den besseren Wert.
- Bau: NoAsteroids-Cheat.asarpatch.json 139.436 Bytes; in app.asar eingespielt (678.228.832 Bytes; Version 1.5.36, Marker 1, Haken 1x, naBlast 2x, 0 Zeichen >127).
- Offen: na_rangtest.js laufen lassen; katalog.json auf 1.5.36 (URL mit KURZEM Commit-SHA, na_url_1530.py); git commit+push; zustand.json; Live-Test durch Master.
- Danach: im Koop-Modus nur wirklich funktionierende Funktionen zeigen (Offline alles), anschliessend neue Mod im Mod Manager.
  
## 1.5.38 - Koop-Kennzeichnung im Menue  
  
- Jede Karte traegt jetzt eine Plakette, was im Koop wirklich ankommt: "Koop ok" (wirkt fuer alle / bei dir), "nur du" (nur eigenes Spiel), "nur Host" (als Gast ohne Wirkung), "nur Solo". Offline bleiben die Plaketten neutral.  
- Als Gast erscheint in Karten ohne Wirkung ein roter Hinweis oben (z. B. "das darf nur der Host").  
- Tabelle KOOP_ART in nacheat.js - dort je Sektion aendern, falls sich etwas anderes ergibt.  
- bauen.py nimmt die Version jetzt aus NA_VER in nacheat.js (vorher blieb der Standard 1.4.0 stehen - daher kam die falsche Spec-Version).  
- WICHTIG 30.11.2026: Steam hat No Asteroids auf 1.0.12 aktualisiert und dabei die app.asar ersetzt (Cheat war weg). 1.5.38 neu eingespielt: 547.467.449 Bytes, Integritaetspruefung 748 Dateien ohne Fehler, Marker 1, Haken 1x, naBlast 2x.  
- Dazu im Mod-Manager: schreibeAsar packt die asar jetzt sauber neu (kein Ballast mehr). Vorher blieb jede alte Fassung der gepatchten Dateien im Archiv - die asar wuchs pro Einspielen um ~7,4 MB.  
  
## 1.5.39 - Rangliste: Wer ist Platz 1? (Steam-Profil finden)

- Neuer Abschnitt im Reiter Rangliste: "Wer ist Platz 1? (Steam-Profil finden)".
  Knopf "Weltliste holen (Name + Steam-ID)" holt die Weltliste der aktuellen
  Abschlusstag-Rangliste und zeigt je Zeile Platz, Name, Tag und die SteamID64,
  dazu einen fertigen Profil-Link https://steamcommunity.com/profiles/<id>.
  Knopf "Profil-Links kopieren" legt alle Zeilen in die Zwischenablage.
- Grund: Ein Name in der Rangliste ist NICHT eindeutig (Anzeigename kann sich
  aendern, es gibt mehrere gleiche). Die Ranglisten-Daten enthalten aber die
  SteamID64. Beleg aus dem Spiel selbst: build/electron/boardProcess.cjs ->
  rows = {id, name, score, rank}; Id wird als BigInt/SteamID64 gefuehrt,
  personaName kommt aus SteamAPI_ISteamFriends_GetFriendPersonaName.
- Anzeige prueft die ID auf das Muster 7656 + 13 Ziffern; passt sie nicht,
  steht dort "(keine Steam-ID)" statt eines falschen Links.
- Eingespielt in Spiel 1.0.12: app.asar 547.469.758 Bytes, 748 Dateien mit
  stimmigen Pruefsummen, Marker 1, Haken 1x, naBlast 2x.
- Katalog 1.5.39 (152.536 Bytes, sha256 e43d97de...), Commit 6fb682b,
  URL gegen geprueft. Manager-Zustand 1.5.39.
- WICHTIG: Die neue Karte erscheint erst nach einem Neustart des Spiels.
- Nebenbei: Steam hat No Asteroids am 30.11. auf 1.0.12 aktualisiert und dabei
  die app.asar ersetzt - die Mod musste neu eingespielt werden (1.5.38 -> 1.5.39).
## 1.5.40 - Rang-Waechter fuer ALLE Listen

- Der Waechter prueft nicht mehr nur "Abschlusstag", sondern jede Kategorie:
  days, crew4, crew8, time, shift, snake, rocks (und ab Jahr 2 automatisch die
  Jahres-Listen ueber boardKennung).
- Aufsteigende Listen (Tage, Spielzeit): Ziel = bester Anderer minus 1 (mind. 1 bzw. 1800 s).
  Absteigende Listen (Beste Schicht, Snake, Rocks): Ziel = Hoechstwert (5 Mio / 10 Mio).
- Geschrieben wird gebuendelt ueber wertePosten(auftrag) inkl. flush() an Steam -
  ohne flush waere der Eintrag nach einem Neustart weg.
- Statuszeile #na-wache-stand zeigt je Kategorie: "Platz 1 ok" / "setze N" / "leer" / "niemand sonst".
- Eingespielt: app.asar 547.470.601 Bytes, 748 Dateien mit stimmigen Pruefsummen,
  Marker 1, Haken 1x, naBlast 2x. na_rangtest.js: ALLES IN ORDNUNG.
- Katalog 1.5.40 (153.375 Bytes, sha256 8506b879...), Commit f45dae3, URL geprueft,
  Manager-Zustand 1.5.40. Wirkt erst nach einem Neustart des Spiels.

### Grenze (wichtig)
- Hat ein anderer Spieler schon den Mindestwert (Tag 1 bzw. 1800 s), ist Platz 1 nicht
  zu unterbieten - der Waechter kann nur gleichziehen. Bei den absteigenden Listen
  (Schicht, Snake, Rocks) ist der Hoechstwert immer Platz 1.
- Steam behaelt mit KEEP_BEST immer den besseren Wert; Eintraege gehen verloren, wenn das
  Spiel hart beendet wird (taskkill) - deshalb immer ueber "SPIEL BEENDEN" schliessen.

### Steam-Account gesucht (LootGoblin)
- Rangliste "Abschlusstag" zeigte "LootGoblin" (Tag 1). Kandidat mit genau diesem
  Anzeigenamen: https://steamcommunity.com/id/logic343 (SteamID64 76561198008902771,
  Anime-Avatar, 490 Spiele, seit 2009, oeffentlich). Nicht bewiesen - die SteamID
  liefert erst 1.5.39 (Rangliste -> "Weltliste holen") im Spiel.

## 1.5.44 – Zeiträume richtig, Spieler-Suche (Heute/Woche/Monat/Gesamt)
- Auslöser: „Wer ist Platz 1“ behauptete Platz 1, im Spiel stand bei „Heute“ aber ein Chinese
  oben und „du bist Platz 5“. Grund gefunden im Spielcode (`src/boards.ts`):
  - `periodKey(key, period, at)` → `"<board>@<today|week|month>.<fenster>"`, bei `all` = `<board>`.
  - `activeBoard()` macht daraus `steam = "<steam>_<period>_<fenster/kapazität>"` und
    `band = 1 + fenster % kapazität * breite`; `steamScore()`/`gameScore()` rechnen den Band-Offset um.
  - Also: **jeder Zeitraum ist eine eigene Steam-Bestenliste.** Der Cheat schrieb bisher nur in
    „Gesamt“ (`days` usw.), das Spiel zeigt standardmäßig aber „Heute“ (`days@today.<tag>`).
- `nacheat.js`:
  - `zeitraumSchluessel()`, `zeitraumName()`, `ZEITRAEUME` (all/today/week/month) – Port von
    `periodKey`; Band/Grenzen rechnet der Steam-Prozess selbst, das Menü schickt nur den Schlüssel.
  - `wertePosten()` schreibt je Wert in „Gesamt“ + „Heute“ (Schalter `S.rangZeit==='alle'`:
    auch Woche/Monat). `nachweisAlle()` prüft nur noch die Gesamt-Listen (sonst dutzende Zeilen).
  - Rang-Wächter (`wacheJetzt`) prüft/schreibt ebenfalls Zeiträume (`S.wacheZeit`).
  - Reiter „Wer ist wer“: Zeitraum-Umschalter (Chips), Listen passend zum Zeitraum.
  - Neuer Abschnitt „Heute vs. Gesamt“ (`werVergleich`): je Liste Platz 1 + eigener Platz in
    allen vier Zeiträumen – erklärt die unterschiedlichen Namen.
  - Neuer Abschnitt „Spieler suchen“ (`suchLauf`): Name oder SteamID64, Tiefe 500–100.000
    (Standard 5.000), Treffer mit Platz/Wert/SteamID, Stopp-Knopf, zusätzlich „Bereich zeigen“
    (z. B. Plätze 9990–10010).
- `bauen.py`: drei neue Haken im Electron-Teil, damit tiefe Bereiche überhaupt abrufbar sind
  (die Brücke konnte nur `top` = 5 Zeilen):
  - `build/electron/preload.cjs` → `naSteam.boards.scan(id, scope, von, bis)`
  - `build/electron/main.cjs` → `ipcMain.handle("steam:board-scan", …)` (Bereich auf max. 5000 je Aufruf)
  - `build/electron/boardProcess.cjs` → `kind === "scan"`: `boards.lines(board, REQUEST.world, from, to)`
    + `boards.names()`; `gameScore()` filtert ungültige Werte wie im Spiel.
  - Alle drei Blöcke mit Markern `/*NA-SCAN*/ … /*NA-SCAN-ENDE*/` umschlossen und einer
    Aufräum-Regel `ALT_SCAN` – der Patch bleibt dadurch wiederholbar.
- Prüfung: `na_jscheck.py` OK; Probe-Anwendung auf eine Kopie der asar (`na_test_patch.js`),
  danach `node --check` auf preload/main/boardProcess/index-*.js = alle OK.
- Eingespielt: `app.asar` 547.492.872 Bytes, Gegenprobe „Version 1.5.44, Marker 1, Haken 1x,
  naBlast 2x“; `NA-SCAN` in preload/boardProcess 1x je Datei. Sicherung `app.asar.bak-cheat1543`.
- Veröffentlicht: Patch 177.878 Bytes, SHA256 05ab6ffb…56dc, Commit `0da1fc1`, Katalog `7aa2a52`
  (URL auf `0da1fc1`, Download geprüft), Manager-Zustand 1.5.44.
- Offen: Live-Test durch Master (Spiel neu starten → Entf → „Wer ist wer“ → Zeitraum „Heute“,
  Vergleich, Suche). Hinweis: die Tiefensuche braucht den Neustart, weil sie im Electron-Teil steckt.

## 1.5.45 – „Später zur Crew“ (aus der Raumstation nachträglich auf den Asteroiden)
- Wunsch: Wenn die anderen die Schicht starten und ohne mich zum Meteoriten fliegen
  („gelandet“), will ich nachträglich hinterher – und für die Crew sichtbar.
- Fund im Spielcode (`index-*.js`, 1.0.12): `attachCoop()` gibt der Koop-Verwaltung
  (`this.coop = new IEe(e, {...})`) ein Rückruf-Objekt mit u. a.
  `startShift()`, `toShip()`, `shift()`, `here()`, `state()`, `setState()`.
  `startShift()` ist genau der Spiel-Weg: ist `phase === 'hub'`, ruft es `startRun()` →
  `spawnAtLander()`; sonst `guestAboard()`/`guestSeat`. Erreichbar über
  `game().coop.game.startShift()` (`IEe` speichert das Objekt als `this.game`).
- `nacheat.js` (1.5.45):
  - `koopRueckrufe()`, `shiftLaeuft()` (prüft `coop.hostShift === 'run'` und
    `game.crewOnRock()`), `crewLage()`, `zuCrew()`.
  - `zuCrew()` prüft: Koop aktiv, `phase === 'hub'`, Schicht läuft → ruft `startShift()`.
    Sonst klare Meldung. Kein Springen, kein Erzwingen beim Host.
  - `zuCrewAuto()` hängt in `tick()` und fliegt bei `S.autoCrew === true` automatisch
    hinterher (Sperre 8 s, damit es nicht in einer Tour feuert).
  - Neuer Abschnitt im Reiter Koop: `crewNach` („Koop: später zur Crew“) mit Knopf
    „JETZT ZUR CREW“, „Lage zeigen“ und dem Automatik-Schalter.
  - Koop-Plakette `beide`, weil der eigene Run normal startet und die Crew einen als
    Mitspieler (`place 'rock'`) sieht.
- Eingespielt: `app.asar` 547.497.937 Bytes, Gegenprobe „Version 1.5.45, Marker 1,
  Haken 1x, naBlast 2x“; Sicherung `app.asar.bak-cheat1544`.
- Veröffentlicht: Patch 183.027 Bytes, SHA256 bdd449fa…c8ae, Commit `85977db`,
  Katalog `13b5de4` (URL geprüft), Manager-Zustand 1.5.45.
- Offen: Live-Test durch Master (Spiel neu starten, Koop → „Später zur Crew“).
  Ehrlich dazu: ob der Host das Mitfliegen mitten in der Schicht immer durchlässt, zeigt
  erst der Test – technisch ist es der normale Spielweg.

## 1.5.46 – „Was als Gast geht (Gast-Paket)“ (2026-11-30)

Ziel von Master: Cheats, die auch ein Gast praktisch anwenden kann – und die dann
wirklich etwas tun. Im Spielcode geprüft: der Host führt den Spielstand und schickt
ihn dem Gast laufend als Änderungen (State-Sync); Befehle von Gästen laufen über
eine Whitelist (`allowed()`: `host`-Befehle gar nicht, `spends`-Befehle nur bei
Kassen-Policy `all`/`friends`). Was lokal beim Gast rechnet, bleibt also wirksam –
alles andere wird vom Host überschrieben.

Neu:
- Sektion `gast` („Koop: was als Gast geht (Gast-Paket)“) im Reiter Koop, Koop-Plakette
  `lokal` (mit dem vorhandenen Hinweis „wirkt nur bei dir“).
- Knopf „GAST-PAKET AN“ setzt: `S.gastHalt`, `S.inf`, `S.laderaum`, `S.luft`,
  `S.reichweite` (mit `S.koopSicher`), `S.lokal = true`. „Gast-Paket aus“ stellt zurück.
- Einzel-Schalter für: Werte halten, Geld voll, Laderaum, Luft, Käufe lokal.
- Knöpfe: „SOFORT ZUM LANDER“, „Seil unbegrenzt“, „Lage zeigen“.
- Neue Funktion `gastHalten()`: hängt in `tick()` (4×/s) und zieht bei `istGast()`
  Werkzeuge, Fähigkeiten, Werkzeug-/Geschütz-/Spreng-Upgrades, Drohnen wieder auf Max –
  sonst überschreibt der Host-Sync sie sofort. `gastLage()` beschreibt die Rolle.
- `allesAus()` und `anyCheatOn()` um `gastHalt` ergänzt, Statuskarte zeigt „Gast-Paket:
  Werte halten“.
- Ehrlich im Menü benannt, was als Gast NICHT geht: Tag/Sieg, Asteroid leeren,
  gemeinsame Kasse (nur 1000 alle 5 s), Crew-Upgrades/Geschütze.

Bau und Einspielen:
- `na_jscheck.py` = OK; `bauen.py` -> `NoAsteroids-Cheat.asarpatch.json`, 189.279 Bytes,
  SHA256 `fe0fc038…e3107`.
- `node na_patch_1512.js` -> `app.asar` 547.504.088 Bytes, Gegenprobe
  „Version 1.5.46, Marker 1, Haken 1x, naBlast 2x“.
- Katalog auf 1.5.46 (`na_release_1546.py`), URL danach per `na_url_1530.py` mit
  kurzem Commit-SHA.

Offen: Live-Test durch Master (Spiel neu starten). Erwartung: als Gast hält das
Gast-Paket Geld und Upgrades sichtbar oben, die Crew sieht davon nichts.

## 1.5.47 – Statuszeile sagt jetzt, wer man ist (2026-11-30)

Rückmeldung von Master: oben im Menü stand nur „Solo · F4 alles · Entf schließt ·
Steam schreiben: erlaubt, Konto …“ – man konnte nicht erkennen, in welcher Rolle man
gerade steckt und was das für die Cheats heißt.

Neu:
- Diagnosezeile (`diag`) in Klartext:
  - `Du bist GAST (dein Spiel ist die Kopie des Hosts) · Gast-Paket an/aus · F4 = alles geben · Entf = Menü auf/zu`
  - `Du bist HOST – Cheats wirken für die ganze Crew · …`
  - `Solo – alle Cheats voll wirksam · …`
  - `kein Spielstand – starte eine Partie · …`
- `steamLage()` lesbar: `| Steam-Rangliste: schreibbar, Konto …629244` bzw. `gesperrt (nicht angemeldet?)`.
- Gast-Warnkasten oben verweist auf das Gast-Paket.

Bau: `na_jscheck.py` OK, Patch 190.038 Bytes, SHA `70fb1c26…fa1290`,
`app.asar` 520.565.581 Bytes (kleiner als 1.5.46 – Steam hat die Spiel-Dateien
offenbar neu geschrieben / Dateiprüfung), Gegenprobe „Version 1.5.47, Marker 1,
Haken 1x, naBlast 2x“.

## 1.5.48 – Koop-Modus für Werkzeug & Laser mit Reglern (2026-11-30)

Wunsch von Master: bei „Werkzeug & Laser“ eine Koop-Variante, die genau die richtige
Mitte trifft – nicht zu viel, nicht zu wenig abgebaut, so dass die Crew jedes Loch
sieht. Und stellbar über Regler zum Hoch-/Runterziehen.

Neu (Sektion `werkzeug`):
- Schalter „Koop-Modus: nur so viel abbauen, wie die Crew auch sieht“ (`S.koopWerk`,
  Standard an).
- Drei Regler + Zahlenfelder, beide ziehbar/tippbar:
  - Trefferweite 20–170 m (`S.koopWeite`, Standard 170)
  - Lochgröße/Radius 2–14 (`S.koopRadius`, Standard 14)
  - Durchschlag/Wucht 10–60 (`S.koopWucht`, Standard 60)
- Knöpfe „Richtig einstellen (170 m · 14 · 60)“, „Vorsichtig (60 m · 6 · 20)“,
  „Grenzen zeigen“ (nennt Rolle und aktuelle Werte).
- `globalThis.__naTool` begrenzt jetzt zusätzlich die **Reichweite** (`reach`) auf
  `S.koopWeite` – vorher wurden nur Radius und Durchschlag gekappt, ein weiter Strahl
  traf also außerhalb der 170-m-Grenze und wurde vom Host verworfen.

Hintergrund (aus dem Spielcode): Host-`fair()` nimmt von Gästen Radius ≤ 14,
power ≤ 60, Trefferpunkt ≤ 170 m. Alles darüber wird still verworfen.

Bau: `na_jscheck.py` OK, Patch 195.467 Bytes, SHA `95a0d237…f32039`,
`app.asar` 520.570.925 Bytes, Gegenprobe „Version 1.5.48, Marker 1, Haken 1x,
naBlast 2x“. Offen: Live-Test (Spiel neu starten, Werkzeug-Reiter, Regler ziehen).

## 1.5.49 – WICHTIG: Preload repariert (Koop + Rangliste waren im Spiel weg)

Symptom bei Master: „Coop-Modus ist einfach weg, die Rangliste genauso" – egal wie oft
das Spiel neu gestartet wird.

Ursache (im Spiel-asar gefunden):
- `build/electron/preload.cjs` hatte ab dem Steam-Update der Spiel-Dateien einen
  **Syntaxfehler**: nach der `top:`-Zeile stand `,,` (doppeltes Komma).
- Damit wird der ganze Preload nicht ausgeführt → `contextBridge.exposeInMainWorld`
  fehlt → `window.naSteam` ist undefiniert → das Spiel hält sich für „ohne Steam" und
  blendet Koop und Ranglisten aus.
- Entstanden ist es, weil `SCAN_PRELOAD` in `bauen.py` die `top:`-Zeile ohne ihr
  abschließendes Komma gesucht und selbst eins gesetzt hat; im Original stand hinter
  `top:` aber bereits ein Komma.

Behoben:
- `SCAN_PRELOAD` schreibt den Bereich zwischen `top:`-Zeile und Ende des `boards`-
  Objekts komplett neu (`[\s\S]*?` bis `\n  },\n  quit: `). Räumt damit auch alle Reste
  kaputter Fassungen weg.
- `ALT_SCAN` frisst zusätzlich ein hinterlassenes literales `\n` nach dem Endmarker.
- Neuer `SCAN_REPARATUR` als Sicherheitsnetz gegen `,,`.
- `na_patch_1512.js` prüft nach dem Einspielen die **Syntax** von
  `preload.cjs`, `main.cjs`, `boardProcess.cjs` (vm.Script) und meldet Fehler sofort.

Prüfung: `Syntax ok` für alle drei, `na_jscheck.py` OK, Patch 195.456 Bytes,
SHA `26291aa9…aad853`, app.asar 520.570.938 Bytes, Gegenprobe „Version 1.5.49,
Marker 1, Haken 1x, naBlast 2x".
Offen: Master startet das Spiel neu – dann müssen Koop und Rangliste wieder da sein.

## 1.5.50 – Reiter „Wer ist wer“ ist jetzt ein echter eigener Bereich

Wunsch von Master: der Tab „Wer ist wer“ soll praktisch immer im Menü stehen, sich live
nach der aktuellen Steam-Rangliste aktualisieren – auch mitten in einer Runde.

Gefundene Fehler:
- Die Karten „Heute vs. Gesamt“ (`rangVergleich`) und „Spieler suchen“ (`rangSuche`) waren
  in `TABS` gar nicht eingetragen. `section()` hängt unbekannte Sektionen nach `mehr` –
  sie landeten also im Reiter „Mehr“ statt in „Wer ist wer“ (das war der „falsche Reiter“).
- Der ganze Wer-Bereich lag **innerhalb von render()**. Jedes Neuzeichnen (jeder Schalter,
  jeder Regler, `apply()`) hat `werOut` neu und leer angelegt → die Liste war nach jedem
  Klick wieder leer und musste auf den 30-s-Takt warten.
- Der Live-Takt hing an `tick()`, und `tick()` steigt aus, sobald kein Spielstand geladen
  ist – im Hauptmenü wurde also nie aktualisiert. Beim Öffnen des Reiters wurde ebenfalls
  nicht geladen (nur über den globalen Takt).

Neu:
- Der komplette Wer-Bereich (WER_KAT, werWertText, werIdText, werKopieren, werZeichnen,
  werLaden, werZeitraum, Suche, werVergleich, werTick) steht auf **Modulebene** vor
  `render()`. `baueWerBereich()` hängt die drei Karten ein und wird in `render()` **vor**
  der Spielstandsprüfung aufgerufen – der Reiter funktioniert damit auch im Hauptmenü.
- Die geladenen Listen liegen in `WER_DATEN`; `werZeichnen()` baut die Anzeige daraus neu
  auf. Ein Neuzeichnen des Menüs zeigt die Listen also sofort wieder, ohne neu zu laden.
- Eigener Takt: `setInterval(werTick, 4000)`; `werTick` lädt 1,5 s nach dem Öffnen und dann
  alle 30 s, solange das Menü offen ist. `tabWahl('wer')` setzt `WER_TICK = 0` und lädt
  sofort (80 ms verzögert), damit der Reiter nie leer wirkt.
- Anzeige: Fortschritt „lade …“/„aktualisiere …“, Standzeile mit Zeitraum, Uhrzeit,
  Anzahl Einträge und Jahr, Hinweis wenn Steam nichts liefert, „Deine Plätze gerade“.
- CSS: `.kopf` (Listenüberschrift) und `.meld` (Zeile, Monospace, Trennlinie) – vorher
  waren diese Klassen ungestylt.

Prüfung (headless, `workspace/na_wertest.js`, ohne Spiel/Browser mit Attrappen):
drei Karten im Reiter, Laden ohne Partie erfolgreich, 7 Kategorien abgefragt, Platz 1 mit
Name, „DU“-Markierung, SteamID64, Profil-Link, Standzeile, Liste übersteht das Neuzeichnen,
Live-Takt lädt nach, Zeitraum „Heute“ in der Standzeile → `ALLES IN ORDNUNG`.

Bau/Einspielen: `na_jscheck.py` OK, `node --check` OK, Patch 197.767 Bytes,
SHA `37cfe214…d9d2e2e`, `app.asar` 520.573.012 Bytes, Gegenprobe „Version 1.5.50,
Marker 1, Haken 1x, naBlast 2x“, preload/main/boardProcess Syntax ok.
Katalog 1.5.50 (URL Commit `37c3138`, Download geprüft, Bytes/SHA identisch),
Manager-Zustand 1.5.50.
Offen: Live-Test bei Master (Spiel neu starten → Reiter „Wer ist wer“ ohne Partie und
in einer Runde ansehen).

## 1.5.51 – Rang-Wächter als Dauerläufer (Platz 1 bleibt)

Wunsch von Master: dauerhaft auf Platz 1 stehen, auch wenn das Menü zu ist – er wurde
immer wieder „runtergeworfen“.

Gefundene Ursachen:
- `wacheTick()` hing an `tick()`, und `tick()` steigt ohne Spielstand aus (`if (!g || !g.state) return`).
  Im Hauptmenü und beim Laden wurde also **nichts** gesichert. Nach jedem Neustart stand er
  erstmal nicht auf Platz 1 – je nachdem, wie schnell er eine Partie startete.
- `wacheJetzt()` brach ohne Spielstand komplett ab (`toast('erst eine Partie starten')`).
- Standard waren nur **zwei** Zeiträume (Gesamt + Heute). „Heute“/„Woche“/„Monat“ sind
  eigene Steam-Listen und laufen leer – wer nur Gesamt schreibt, sieht in der Tagesliste
  nach Mitternacht wieder jemand anderen und denkt, er sei rausgeflogen.
- Erster Lauf erst 10 s nach Start, danach alle 120 s.

Neu:
- Eigener Takt: `setInterval(wacheTick, 5000)` auf Modulebene, **ohne** Spielstandsprüfung.
  Erster Sicherungslauf 5 s nach dem Programmstart (Hauptmenü genügt), danach alle 60 s
  (einstellbar 30/60/120/300/600 s, `S.wacheSek`, Minimum 30).
- `wacheJetzt()` braucht keine Partie mehr – `jahr` kommt aus dem Spielstand, sonst Jahr 1.
- `wacheZeitraeume()`: Standard jetzt **alle vier** Listen (`all`, `today`, `week`, `month`);
  der Haken heißt umgedreht „Nur Gesamt und Heute prüfen“ (`S.wacheZeit = 'kurz'`).
- Standzeile nennt die Uhrzeit der Sicherung (`.gesichert um HH:MM`) und macht danach eine
  Gegenprobe über `top('days','world')` (Platz 1 + eigener Platz).
- Menü: Knopf „Jetzt sichern“, Takt-Auswahl, neuer Erklärtext (Dauerläufer, wirkt auch
  im Hauptmenü).
- `globalThis.__naWacheTick` für die Diagnose.

Wichtig für Master (ehrlich): Steam nimmt Ranglisten-Einträge **nur aus dem laufenden Spiel**
an – ohne Spielprozess kann nichts geschrieben werden. Einmal geschrieben bleibt der Wert
aber dauerhaft auf Steam (KEEP_BEST behält immer den besseren Wert; schlechtere Einträge
können ihn nicht kaputtmachen). Weg ist er nur, wenn Valve/der Entwickler ihn löscht – dann
setzt ihn der Wächter beim nächsten Spielstart nach 5 s wieder.

Prüfung (headless, `workspace/na_wachetest_1551.js`): 24 Prüfungen, u. a. Lauf **ohne**
Partie, Schreiben in Gesamt/Heute/Woche/Monat, Spielzeit exakt 1800 s, Abschlusstag 1,
28 Einträge (7 Kategorien × 4 Zeiträume), flush, Standzeile mit Uhrzeit, 5-s-Start,
Takt, AUS-Schalter → `ALLES IN ORDNUNG`. Wer-Test (1.5.50) weiterhin `ALLES IN ORDNUNG`.

Bau: `na_jscheck.py` OK, `node --check` OK, Patch 200.842 Bytes,
SHA `66d99ca3…c540e`, `app.asar` 520.576.031 Bytes, Gegenprobe „Version 1.5.51,
Marker 1, Haken 1x, naBlast 2x“, preload/main/boardProcess Syntax ok.
Katalog 1.5.51 (URL Commit `ca6c9e9`, Download geprüft), Manager-Zustand 1.5.51.
Offen: Live-Test bei Master (Spiel neu starten, 10 s warten, im Hauptmenü prüfen).
