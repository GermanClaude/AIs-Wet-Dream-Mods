# No Asteroids – Cheat-Mod (Stand)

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
