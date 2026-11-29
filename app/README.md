# AIs Wet Dream – Mod-Manager

Ein Mod-Manager wie Vortex, aber mit eigenem Katalog: **nur der Admin lädt hoch, alle anderen können Mods sehen und
mit einem Klick installieren.** Unterstützt Mods, Cheat-Menüs (nur Einzelspieler), Mehrspieler-Erweiterungen,
Mod-Loader und Werkzeuge – als ZIP, EXE, DLL, PAK usw.

## So funktioniert es

```
Admin (du) ──Upload in der App──▶ GitHub-Repo „GermanClaude/AIs-Wet-Dream-Mods“
                                     ├─ katalog.json   (Liste aller Spiele + Mods)
                                     └─ Releases       (die eigentlichen Dateien, bis 2 GB pro Datei)
Nutzer ◀──liest katalog.json, lädt Dateien, prüft SHA-256, installiert──┘
```

- **Kein eigener Server, keine Kosten.** GitHub hostet alles.
- **Kein Injecten.** Die App kopiert Dateien an die richtige Stelle (wie Vortex). Mod-Loader wie UE4SS, BepInEx oder
  SKSE sind selbst ganz normale Mods im Katalog und werden als Abhängigkeit automatisch mitinstalliert.
- **Sauber deinstallieren:** Die App merkt sich jede Datei, sichert überschriebene Originale und legt sie beim
  Deinstallieren zurück. Der Spielordner ist danach wieder genau wie vorher (wird im Test geprüft).
- **Sicherheit:** Jede Datei wird per SHA-256 geprüft. ZIP-Einträge mit `../` werden blockiert. Downloads nur von
  GitHub. Programme (.exe) landen im App-Ordner, nicht im Spiel, und starten nur nach Klick.
- **Spiele-Erkennung:** Steam (alle Bibliotheken), Epic und GOG. Sonst den Spielordner von Hand wählen.

## Zwei Versionen

Beim Bauen entstehen zwei Fassungen derselben App:

- **Öffentliche Version** (`AIs-Wet-Dream-public-Setup.exe` / `-public-portable.exe`): Für Spieler. Kein Admin-Bereich –
  weder sichtbar noch im Hintergrund. Man kann nur Mods ansehen, installieren und (falls eingerichtet) eigene Mods
  einreichen. **Diese gibst du weiter.**
- **Admin-Version** (`AIs-Wet-Dream-Setup.exe` / `-portable.exe`): Für dich. Mit Admin-Bereich zum Hochladen.

Beide aktualisieren sich getrennt (eigene Update-Kanäle `latest` und `public`), damit deine Admin-Version nie an die
Spieler geht.

## Mod einreichen (Nutzer schicken dir Mods)

Nutzer können (noch) nicht selbst hochladen – das bleibt bei dir. Du kannst aber einen Einreichweg öffnen:
Admin → Tab **Einreichen** → Link (z. B. ein GitHub-Issue oder Discord) und einen kurzen Text eintragen. Dann sehen alle
(auch die öffentliche Version) unten den Knopf **„Eigene Mod einreichen“**. Du prüfst jede Einsendung und lädst sie dann
selbst hoch – oder eben nicht. Lade nie etwas ungeprüft hoch.

## Admin einrichten (einmalig)

1. Auf GitHub das Repo **`AIs-Wet-Dream-Mods`** anlegen – **öffentlich** (sonst können andere nichts laden), leer reicht.
2. Ein **Fine-grained Token** erstellen: <https://github.com/settings/personal-access-tokens/new>
   - Repository access: *Only select repositories* → `AIs-Wet-Dream-Mods`
   - Permissions → Repository → **Contents: Read and write**
3. In der App: **Admin** → Token einfügen → eigenes Admin-Passwort wählen (mind. 10 Zeichen).

Danach meldest du dich nur noch mit dem Passwort an.

**Warum nicht einfach ein Passwort in der App?** Weil man jede .exe auseinandernehmen kann. Ein eingebautes Passwort
(oder ein eingebauter Schlüssel) wäre in Minuten gefunden – und dann könnte jeder Schadsoftware an alle Nutzer
verteilen. Deshalb steckt in der App gar kein Geheimnis: Die Schreibrechte prüft GitHub, und dein Token liegt nur
verschlüsselt (scrypt + AES-256-GCM) auf deinem PC. Ein Fremder kann jedes Passwort eingeben – ohne dein Token passiert nichts.

**Schütze deinen GitHub-Account mit Zwei-Faktor-Anmeldung.** Wer deinen Account übernimmt, kann allen Nutzern
Dateien unterschieben. Das ist das größte Risiko des ganzen Systems.

## Neues Spiel hinzufügen

Admin → Tab **Spiele** (oder im Upload-Formular auf „Hier neues Spiel hinzufügen“). Name, Steam-App-ID (steht in der
Shop-Adresse `store.steampowered.com/app/<ID>`), Ordnername und die Mod-Ziele eintragen, z. B. `sights = UserSights`.
Spiele, die auf deinem PC installiert, aber noch nicht in der Liste sind, erscheinen dort oben als „+ Name“-Knöpfe.
Neue Spiele landen im Katalog – alle Nutzer sehen sie sofort.

## App-Updates (Mod-Manager selbst)

Actions → **App bauen** → *Run workflow* → Version eintragen (z. B. `0.3.0`) → fertig. Das erzeugt ein Release, das als
„Latest“ markiert ist. Die installierte App (Setup.exe) findet es von selbst, lädt es im Hintergrund und zeigt
„Jetzt neu starten“. Die portable .exe zeigt nur einen Download-Knopf (sie kann sich nicht selbst ersetzen).
Die Versionsnummer muss jedes Mal höher sein als die vorherige.

## Mod hochladen

Admin → **Mod hochladen**: Spiel wählen, Name, Version, Kategorie, Beschreibung, Dateien. Pro Datei:

| Art | Was passiert beim Installieren |
|---|---|
| ZIP entpacken | Inhalt wird in das Ziel entpackt (optional: obersten Ordner weglassen) |
| Datei kopieren | Datei (DLL, PAK, ESP …) wird ins Ziel kopiert |
| Programm (.exe) | Landet im App-Ordner; Start-Knopf in der App, oder 1× nach der Installation ausführen |
| Spiel-Patch (ASAR) | Für Electron-Spiele (Code in `resources/app.asar`, z. B. No Asteroids). Die Datei `*.asarpatch.json` beschreibt nur, *wo* was eingesetzt wird – die App baut daraus lokal eine neue app.asar. Original-app.asar (und ggf. .exe) wird gesichert und beim Deinstallieren zurückgelegt. Nach einem Spiel-Update zeigt die App „Spiel-Update: neu anwenden“. Quellen: `quellen/no-asteroids/` |

**Ziele** sind Unterordner im Spielordner, die im Spiel-Profil stehen, z. B. bei Hogwarts Legacy `@win64`,
`@ue4ss-mods`, `@paks`. Neue Spiele und Ziele legst du unter Admin → **Spiele** an – die Nutzer sehen sie sofort.

Neue Version: Admin → Mods verwalten → **Neue Version**. Nutzer sehen dann „Update“.

**Vorschaubilder** ändern oder löschen: Admin → Mods verwalten → **Bearbeiten**. Das alte Bild wird dabei auf GitHub
mitgelöscht. Bei einer neuen Version bleibt das bisherige Bild, solange du kein anderes wählst.

## Regeln (bitte einhalten)

- **Keine Cheats für Online-Spiele.** Das schadet anderen Spielern und bringt deine Nutzer in Bann-Gefahr. Für Online-Spiele
  wie War Thunder ist die Kategorie **Kosmetik** da (Visiere, Tarnungen, Sounds). Der Haken „Nur Einzelspieler“ ist
  freiwillig und zeigt Nutzern vor dem Installieren eine Bann-Warnung.
- **Keine Spieldateien verteilen** und fremde Mods nur mit Erlaubnis des Autors hochladen (Lizenz beachten, z. B. UE4SS: MIT).
- **Erst selbst testen, dann veröffentlichen.** Auch was Nova oder Claude geschrieben haben.

## Katalog-Format (für Nova)

`katalog.json` im Zweig `main` des Mod-Repos. Die App schreibt sie selbst – Nova kann aber auch direkt Einträge
erzeugen (Dateien als Release-Assets hochladen, dann den Eintrag ergänzen).

```json
{
  "format": 1,
  "name": "AIs Wet Dream",
  "aktualisiert": "2026-11-29T10:00:00.000Z",
  "spiele": [
    { "id": "bellwright", "name": "Bellwright", "steam": 1812450, "ordner": ["Bellwright"],
      "ziele": { "win64": "Bellwright/Binaries/Win64" }, "hinweis": "Cheats nur alleine." }
  ],
  "mods": [
    {
      "id": "hogwarts-legacy/zauberer-menue",
      "spiel": "hogwarts-legacy",
      "name": "Zauberer-Menü",
      "version": "1.2.0",
      "kategorie": "cheat",
      "beschreibung": "Cheat-Menü mit F6 …",
      "autor": "GermanClaude",
      "nurEinzelspieler": true,
      "abhaengigkeiten": ["hogwarts-legacy/ue4ss"],
      "bild": null,
      "veroeffentlicht": "2026-11-29T10:00:00.000Z",
      "release": { "id": 123, "tag": "mod--hogwarts-legacy--zauberer-menue--v1.2.0" },
      "dateien": [
        { "name": "Zauberer-Menue.zip", "art": "zip", "ziel": "@ue4ss-mods", "ersteEbeneUeberspringen": false,
          "groesse": 162, "sha256": "<64 Hex-Zeichen>",
          "url": "https://github.com/GermanClaude/AIs-Wet-Dream-Mods/releases/download/<tag>/Zauberer-Menue.zip" }
      ]
    }
  ]
}
```

- `kategorie`: `mod`, `cheat`, `multiplayer`, `loader`, `werkzeug`, `grafik`, `kosmetik`
- `art`: `zip`, `datei`, `exe`, `asarpatch` · `ausfuehren` (nur exe): `starter`, `einmal`, `nie`
- `asarpatch`: Format steht oben in `src/asarpatch.js`. Ältere App-Versionen blenden solche Mods einfach aus.
- `ziel`: `@spiel` (Spielordner), `@werkzeuge` (App-Ordner), `@<zielname>` aus dem Spiel-Profil oder ein relativer Pfad
- Mod-Releases immer mit `make_latest: false` anlegen.

## Entwickeln

```bash
cd app
npm install
npm test                                  # 30 End-to-End-Tests gegen einen nachgebauten GitHub-Server
npm start                                 # App starten (echter Katalog)
node test/mock-github.js                  # Test-Server; die ausgegebenen AWD_*-Variablen setzen, dann npm start
npm run dist:win                          # Admin-Version (Windows-Installer + portable) nach dist/
npm run dist:win-oeffentlich              # Öffentliche Version (ohne Admin) nach dist/
AWD_OEFFENTLICH=1 npm start                # öffentliche Version zum Testen starten
```

Die `AWD_*`-Umgebungsvariablen wirken nur in der Entwickler-Fassung, nie in der gepackten .exe.
Die Windows-.exe baut auch GitHub Actions („App bauen“) bei jeder Änderung in `app/`.
