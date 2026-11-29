# No Asteroids – Cheat-Menü (Quellen)

- `nacheat.js` – das Menü (Taste **Entf**, nur Solo/Offline: sobald eine Koop-Lobby offen ist, wirkt nichts).
- `bauen.js` – baut daraus `NoAsteroids-Cheat.asarpatch.json` (`node quellen/no-asteroids/bauen.js`).
- `NoAsteroids-Cheat.asarpatch.json` – diese Datei im Admin-Bereich als **Spiel-Patch (ASAR)** hochladen.

Enthält keinen Spielcode, nur Suchmuster und das eigene Menü. Getestet gegen No Asteroids 1.0.10 (Build ad2641607).
Nach einem Spiel-Update mit geändertem Code meldet die App „Stelle … nicht gefunden“ – dann Muster in `bauen.js`
anpassen, neu bauen, neue Mod-Version hochladen.

Spiel-Profil für den Katalog: Name `No Asteroids`, Steam-ID `5527800`, Ordner `No Asteroids`, EXE `No Asteroids.exe`.
