
## 1.5.41 - Rang-Waechter auf Bestwert (30.11.2026)

- Waechter setzt nicht mehr `bester Anderer - 1`, sondern den Bestwert: Tag 1, Spielzeit 1800 s, beste Schicht = Jahres-Hoechstwert (5 Mio + 1 Mio je Jahr), Snake/Rocks 10 Mio.
- Schreibt auch die Jahreslisten (`*_ngN`); `grenzen()` kennt die shift-Maxima je Jahr.
- Besser kann niemand sein - hoechstens gleich gut (dann Platz 1 geteilt). Nach Loeschung durch Valve/Entwickler steht der Wert nach der naechsten Pruefung wieder drin.
- Werkzeuge ausserhalb des Spiels: `na_top.js` (Rangliste lesen, SteamID64 + Profil) und `na_optimum.js` (Bestwert auf alle Boards schreiben + Gegenprobe). Beide starten SteamAPI im eigenen Node-Prozess, das Spiel muss dafuer nicht laufen.
- Patch 153985 Bytes, sha256 7a61d7c5..., Commit 4525c07, Katalog c89cef6.
