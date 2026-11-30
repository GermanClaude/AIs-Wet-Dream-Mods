# -*- coding: utf-8 -*-
# Baut NoAsteroids-Cheat.asarpatch.json aus nacheat.js - Python-Port von bauen.js
# Ab 1.5.12 ist der Patch wiederholbar: Er entfernt zuerst eine ältere Fassung
# (1.5.x) aus dem Spielcode und setzt dann die neue ein. Dadurch klappt das
# Update in der App auch dann, wenn die Mod vorher per Skript eingespielt wurde.
import json, sys, io, os

BASE = r'C:\Users\legen\Desktop\workspace\awd-mods\quellen\no-asteroids'
ziel_datei = sys.argv[1] if len(sys.argv) > 1 else os.path.join(BASE, 'NoAsteroids-Cheat.asarpatch.json')

# Version kommt aus nacheat.js (NA_VER), damit Spec und Menue nie auseinanderlaufen.
# Nur wenn dort nichts steht, gilt argv[2].
import re as _re
_js = io.open(os.path.join(BASE, 'nacheat.js'), encoding='utf-8').read()
_m = _re.search(r"var NA_VER\s*=\s*'([0-9.]+)'", _js)
if len(sys.argv) > 2:
    VERSION = sys.argv[2]
elif _m:
    VERSION = _m.group(1)
else:
    raise SystemExit('Version nicht gefunden: NA_VER in nacheat.js fehlt')

menue = io.open(os.path.join(BASE, 'nacheat.js'), encoding='utf-8').read()
if '</script' in menue:
    raise SystemExit('nacheat.js darf kein </script enthalten')


def ascii_sicher(t):
    """Alle Zeichen ausserhalb ASCII als JS-Escape schreiben (\\u00fc statt ü).

    Grund: Der Cheat-Block steht in index.html VOR dem <meta charset="utf-8">
    (und ist viel laenger als 1024 Byte), darum dekodiert der Browser die Seite
    als Windows-1252 - Umlaute kamen bisher als "fÃ¼r" an. Reines ASCII im Skript
    macht die Frage der Kodierung voellig egal; im Spiel steht trotzdem "für".
    """
    raus = []
    for ch in t:
        o = ord(ch)
        raus.append(ch if o < 128 else '\\u%04x' % o)
    return ''.join(raus)


menue = ascii_sicher(menue)

variablen = {
    'skills': r'buySkill\(e,t\)\{let n=([\w$]+)\.find\(',
    'toolUps': r'buyToolUp\(e,t\)\{let n=([\w$]+)\.find\(',
    'chargeUps': r'buyChargeUp\(e,t\)\{let n=([\w$]+)\[e\]',
    'gunUps': r'buyGunUp\(e,t\)\{let n=([\w$]+)\[e\]',
    'droneUps': r'buyDroneUp\(e,t,n\)\{let r=this\.state,i=([\w$]+)\[e\]',
    'drones': r'buyDrone\(e\)\{let t=this\.state;[\w$]+\(([\w$]+)\[e\]',
    'tools': r'sellTool\(e\)\{let t=([\w$]+)\.find\(',
    'mats': r'sellAll\(\)\{this\.sellCargo\(\[\.\.\.([\w$]+)\.map\(',
    'modules': r'callStrike\(e\)\{let t=([\w$]+)\.strike,',
    'cleanCfg': r'lay\(e,t,n,r,i,a,o\)\{if\(n>\(i\?([\w$]+)\.wand\.reach',
    'washCfg': r'let t=([\w$]+)\.spot\+\1\.spread\*f',
    'matName': r'[,;]([\w$]+)=e=>[\w$]+\.get\(e\)\?\.\(\)\?\?[\w$]+\(`mat\.',
}

teile = []
for k in variablen:
    if k == 'matName':
        teile.append('matName:t=>{{matName}}(t)')
    else:
        teile.append('%s:()=>{{%s}}' % (k, k))
api = ','.join(teile)

# ---- Aufräum-Regeln: entfernen eine ältere Cheat-Fassung restlos ----
ALT_HTML = {
    'name': 'Alten Cheat-Block entfernen',
    'regex': True,
    'alle': True,
    'pflicht': False,
    'suche': r'\n?<script>/\* NA-CHEAT [^ ]+ \*/[\s\S]*?</script>',
    'ersatz': '',
}
ALT_HAKEN = [
    {'name': 'Alter Haken Spielobjekt', 'regex': True, 'alle': True, 'pflicht': False,
     'suche': r'__naHook=\(globalThis\.__naGame=this,globalThis\.__naApi=\{.{0,6000}?\},0\);',
     'ersatz': ''},
    {'name': 'Alter Haken Kaufen', 'regex': True, 'alle': True, 'pflicht': False,
     'suche': r'spend\(e,t=!0\)\{if\(globalThis\.__naFree&&globalThis\.__naFree\(this\)\)return!0;',
     'ersatz': 'spend(e,t=!0){'},
    {'name': 'Alter Haken Schiffswaffen', 'regex': True, 'alle': True, 'pflicht': False,
     'suche': r'\{if\(globalThis\.__naBlast\)\{let k_=globalThis\.__naBlast\([^)]*\);[^}]*\}',
     'ersatz': '{'},
    {'name': 'Alter Haken Drohnenanzahl', 'regex': True, 'alle': True, 'pflicht': False,
     'suche': r'count:\(globalThis\.__naDrones\?globalThis\.__naDrones\(e,(1\+[\w$]+\(`swarm`\))\):1\+[\w$]+\(`swarm`\)\)',
     'ersatz': 'count:$1'},
    {'name': 'Alter Haken Erzpreise', 'regex': True, 'alle': True, 'pflicht': False,
     'suche': r'\*\(globalThis\.__naMul\?globalThis\.__naMul\(t\):1\)',
     'ersatz': ''},
    {'name': 'Alter Haken Werkzeug', 'regex': True, 'alle': True, 'pflicht': False,
     # faengt auch die kaputte 1.5.18-Fassung ab (Block-Pfeil direkt vor ?? ergibt
     # "Unexpected token '?'" - der Anhang ??<fallback> wird mitgenommen und zurueckgegeben)
     'suche': r'([\w$]+)=e=>\{let _d=([\w$]+)\.find\(([\w$]+)=>([\w$]+)\.id===e\)((?:\?\?[\w$.]+(?:\[[^\]]*\])?)?);return globalThis\.__naTool\?globalThis\.__naTool\(_d\):_d\}((?:\?\?[\w$.]+(?:\[[^\]]*\])?)?)',
     'ersatz': r'$1=e=>$2.find($3=>$4.id===e)$5$6'},
]

# ---- 1.5.52: Koop-Versionssperre ausschaltbar ------------------------------
# Das Spiel prueft beim Beitreten in src/coop/social.ts an drei Stellen selbst:
#   sameGame(a, b) / lobbyFits(build, line, mine)  -> Build-Nummer (1.0.x-<hash>,
#                                                     erlaubt sind nur 2 Builds Abstand)
#   data[LOBBY.protocol] !== String(COOP_PROTOCOL) -> Protokoll-Nummer der Sitzung
# Sind die Haken da (Schalter im Menue an, Standard), lassen sie alles durch - dann
# klappt der Beitritt auch bei unterschiedlichen Spielversionen.
# Die Eintraege in ALT_VERCHECK raeumen eine fruehere Fassung wieder weg, damit ein
# erneutes Anwenden nicht doppelt einhaengt.
ALT_VERCHECK = [
    {'name': 'Alten Versions-Haken entfernen (lobbyFits)', 'regex': True, 'alle': True, 'pflicht': False,
     'suche': r'(function lobbyFits\(build2, line, mine\) \{)[ ]?(?:if\(globalThis\.__naVerAus&&globalThis\.__naVerAus\(\)\))?return!0;',
     'ersatz': '$1'},
    {'name': 'Alten Versions-Haken entfernen (sameGame)', 'regex': True, 'alle': True, 'pflicht': False,
     'suche': r'(function sameGame\(a, b\) \{)[ ]?(?:if\(globalThis\.__naVerAus&&globalThis\.__naVerAus\(\)\))?return!0;',
     'ersatz': '$1'},
    {'name': 'Alten Protokoll-Haken entfernen', 'regex': True, 'alle': True, 'pflicht': False,
     'suche': r'&&(?:!\(globalThis\.__naVerAus&&globalThis\.__naVerAus\(\)\)|false)',
     'ersatz': ''},
]
HAKEN_VERCHECK = [
    # ACHTUNG: steamProcess.cjs laeuft als EIGENER Prozess - dort gibt es kein
    # nacheat.js und damit keine Laufzeit-Variable. Darum wird die Sperre fest
    # ausgeschaltet (Master will sie nicht mehr sehen) und nicht per Schalter.
    {'name': 'Koop-Version aus: lobbyFits', 'regex': True, 'alle': True, 'pflicht': False,
     'suche': r'function lobbyFits\(build2, line, mine\) \{',
     'ersatz': 'function lobbyFits(build2, line, mine) { return!0;'},
    {'name': 'Koop-Version aus: sameGame', 'regex': True, 'alle': True, 'pflicht': False,
     'suche': r'function sameGame\(a, b\) \{',
     'ersatz': 'function sameGame(a, b) { return!0;'},
    # Vergleiche der Protokoll-Nummer (Lobby-Daten, Join, Freundesliste)
    {'name': 'Koop-Version aus: Protokoll', 'regex': True, 'alle': True, 'pflicht': False,
     'suche': r'!== String\(COOP_PROTOCOL\)',
     'ersatz': '!== String(COOP_PROTOCOL)&&false'},
    {'name': 'Koop-Version aus: Protokoll (Liste)', 'regex': True, 'alle': True, 'pflicht': False,
     'suche': r'!== String\(protocol\)',
     'ersatz': '!== String(protocol)&&false'},
]

# ---- 1.5.44: Tiefensuche in den Ranglisten (Name / Platz bis 50.000) ------
# Bisher kennt die Bruecke nur "top" (die ersten 5 Zeilen einer Liste). Fuer die
# Suche nach einem Spieler - auch auf Platz 10.000 - braucht das Menue einen
# Bereich der Liste. Dafuer werden drei Stellen im Electron-Teil gehakt:
#   preload.cjs       -> neuer Aufruf naSteam.boards.scan(id, scope, von, bis)
#   main.cjs          -> nimmt ihn an und reicht ihn an den Steam-Hilfsprozess
#   boardProcess.cjs  -> holt den Bereich (DownloadLeaderboardEntries) + Namen
# Alles mit Markern umschlossen (/*NA-SCAN*/ ... /*NA-SCAN-ENDE*/), damit ein
# erneutes Anwenden die Stellen zuerst wieder entfernt.
ALT_SCAN = {
    'name': 'Alte Tiefensuche entfernen',
    'regex': True, 'alle': True, 'pflicht': False,
    'suche': r'\n?/\*NA-SCAN\*/[\s\S]*?/\*NA-SCAN-ENDE\*/(?:\\n)?',
    'ersatz': '',
}
# 1.5.49: Reparatur - ein von einer frueheren Fassung hinterlassenes ",," (Komma mit
# Leerraum dazwischen) wird wieder zu einem Komma. Ohne das bleibt eine kaputte
# preload.cjs auch nach dem erneuten Anwenden kaputt.
SCAN_REPARATUR = {
    'name': 'Doppeltes Komma reparieren',
    'regex': True, 'alle': True, 'pflicht': False,
    'suche': r',(?:(?:\\n)?[ \t\r\n])+,',
    'ersatz': ',\n',
}
# WICHTIG (1.5.49): Das Komma nach "top: ..." gehoert mit gefangen. Steht im Original
# hinter "top" noch ein Komma und wir setzen selbst eins, entsteht ",," - dann ist der
# ganze preload.cjs kaputt, naSteam fehlt im Spiel und Koop + Rangliste werden gar nicht
# erst angezeigt. Darum: optionales Komma schlucken, eigenes Komma + trailing comma setzen.
SCAN_PRELOAD = {
    'name': 'Tiefensuche: Bruecke',
    'regex': True, 'pflicht': False,
    # 1.5.49: Der ganze Bereich zwischen der top-Zeile und dem Ende des boards-Objekts
    # wird neu geschrieben. Damit raeumt ein erneutes Anwenden auch Reste einer kaputten
    # Fassung weg (die alte Regel hat nur top gesucht und den Muell stehen gelassen).
    'suche': r'(    top: \(id, scope\) => import_electron\.ipcRenderer\.invoke\("steam:board-top", id, scope\),)'
             r'[\s\S]*?(\n  \},\n  quit: )',
    'ersatz': '$1\n'
              '    /*NA-SCAN*/scan: (id, scope, from, to) => import_electron.ipcRenderer.invoke("steam:board-scan", id, scope, from, to)/*NA-SCAN-ENDE*/$2',
}
SCAN_MAIN = {
    'name': 'Tiefensuche: Empfaenger',
    'regex': False, 'pflicht': False,
    'suche': 'import_electron15.ipcMain.handle("steam:board-faces", async (_e, ids) => {',
    'ersatz': '/*NA-SCAN*/import_electron15.ipcMain.handle("steam:board-scan", async (_e, id, scope, from, to) => {\n'
              '  if (!boardsEnabled() || typeof id !== "string" || scope !== "world" && scope !== "friends") return null;\n'
              '  const a = Math.max(1, Math.floor(Number(from) || 1));\n'
              '  const b = Math.min(a + 4999, Math.floor(Number(to) || a));\n'
              '  if (!(b >= a)) return null;\n'
              '  await titleReady;\n'
              '  return boards.request({ kind: "scan", id, scope, from: a, to: b });\n'
              '});\n'
              '/*NA-SCAN-ENDE*/import_electron15.ipcMain.handle("steam:board-faces", async (_e, ids) => {',
}
SCAN_BOARD = {
    'name': 'Tiefensuche: Steam-Prozess',
    'regex': False, 'pflicht': False,
    'suche': '    if (request.kind === "top") return boards.top(def, request.scope);',
    'ersatz': '    if (request.kind === "top") return boards.top(def, request.scope);\n'
              '    /*NA-SCAN*/if (request.kind === "scan") {\n'
              '      const board = await boards.board(def, false);\n'
              '      if (board === null) return null;\n'
              '      if (board === 0n) return { rows: [] };\n'
              '      const from = Math.max(1, Math.floor(Number(request.from) || 1));\n'
              '      const to = Math.min(from + 4999, Math.floor(Number(request.to) || from));\n'
              '      const read = await boards.lines(board, request.scope === "friends" ? REQUEST.friends : REQUEST.world, from, to);\n'
              '      if (!read) return null;\n'
              '      const valid = read.flatMap((r) => {\n'
              '        const score = gameScore(def, r.score);\n'
              '        return score === null ? [] : [{ ...r, score }];\n'
              '      });\n'
              '      const names = await boards.names(valid.map((r) => r.id));\n'
              '      return { rows: valid.map((r) => ({ ...r, name: names.get(r.id) ?? "" })) };\n'
              '    }/*NA-SCAN-ENDE*/',
}

spec = {
    'format': 1,
    'typ': 'asar-patch',
    'name': 'No Asteroids \u2013 Cheat-Men\u00fc',
    'version': VERSION,
    'asar': 'resources/app.asar',
    'exe': 'No Asteroids.exe',
    'marker': 'NA-CHEAT',
    # Ältere Fassung darf überschrieben werden - die App bricht dann nicht mit
    # "ist schon gepatcht" ab, sondern wendet den Patch einfach erneut an.
    'ueberschreibbar': True,
    'dateien': [
        {
            'pfad': 'build/web/index.html',
            'ersetzungen': [
                ALT_HTML,
                {'name': 'Men\u00fc einbauen', 'suche': '<head>', 'regex': False, 'pflicht': True,
                 'ersatz': '<head>\n<script>/* NA-CHEAT %s */\n%s\n</script>' % (VERSION, menue)},
            ],
        },
        {
            'pfadAus': {
                'datei': 'build/web/index.html',
                'suche': r'src="/?assets/(index-[^"/]+\.js)"',
                'vorlage': 'build/web/assets/$1',
            },
            'variablen': variablen,
            'ersetzungen': ALT_HAKEN + [
                {'name': 'Spielobjekt', 'regex': True, 'pflicht': True,
                 'suche': r'([\w$]+)=class\{ctx;phase=`boot`;state;',
                 'ersatz': '$1=class{__naHook=(globalThis.__naGame=this,globalThis.__naApi={%s},0);ctx;phase=`boot`;state;' % api},
                {'name': 'Kaufen', 'regex': True, 'pflicht': True,
                 'suche': r'spend\(e,t=!0\)\{(?=let n=this\.otherActing;)',
                 'ersatz': 'spend(e,t=!0){if(globalThis.__naFree&&globalThis.__naFree(this))return!0;'},
                {'name': 'Schiffswaffen', 'regex': True, 'pflicht': True,
                 'suche': r'shipCarveIn\(([\w$]+),([\w$]+),([\w$]+),([\w$]+),([\w$]+),([\w$]+),([\w$]+),([\w$]+)\)\{',
                 'ersatz': 'shipCarveIn($1,$2,$3,$4,$5,$6,$7,$8){if(globalThis.__naBlast){let k_=globalThis.__naBlast($1&&$1.id);$5*=k_.r;$6*=k_.p}'},
                {'name': 'Drohnenanzahl', 'regex': True, 'pflicht': True,
                 'suche': r'count:1\+([\w$]+)\(`swarm`\)',
                 'ersatz': 'count:(globalThis.__naDrones?globalThis.__naDrones(e,1+$1(`swarm`)):1+$1(`swarm`))'},
                {'name': 'Erzpreise', 'regex': True, 'pflicht': True,
                 'suche': r'function ([\w$]+)\(e,t\)\{return Math\.round\(([\w$]+)\[t\]\*([\w$]+)\(e,t\)\)\}',
                 'ersatz': 'function $1(e,t){return Math.round($2[t]*$3(e,t)*(globalThis.__naMul?globalThis.__naMul(t):1))}'},
                # 1.5.18: Werkzeug-Lookup haengt sich ein - damit lassen sich Reichweite,
                # Radius und Wucht jedes Werkzeugs (auch Laser/Plasma) zur Laufzeit aendern.
                {'name': 'Werkzeug-Reichweite', 'regex': True, 'pflicht': True,
                 # WICHTIG: der Anhang ??<ersatz> muss mitgefangen werden, sonst steht er
                 # hinter dem Block-Pfeil und das Spiel bricht mit "Unexpected token '?'" ab.
                 'suche': r'([\w$]+)=e=>([\w$]+)\.find\(([\w$]+)=>([\w$]+)\.id===e\)((?:\?\?[\w$.]+(?:\[[^\]]*\])?)?)',
                 'ersatz': r'$1=e=>{let _d=$2.find($3=>$4.id===e)$5;return globalThis.__naTool?globalThis.__naTool(_d):_d}'},
                # 1.5.21: Wartezeiten nach "Sitzung geschlossen" (2 Min) und "Sitzung voll" (30 s)
                # aufheben - damit man nach "Host ist gegangen" sofort neu beitreten kann.
                # Die Sperre nach einem Kick (kicked) bleibt absichtlich bestehen.
                {'name': 'Koop-Wartezeiten', 'regex': True, 'pflicht': False,
                 'suche': r'closed:12e4,full:3e4',
                 'ersatz': 'closed:0,full:0'},
                # 1.5.22: Zugriff auf die Koop-Aktionen (Stimmen-Lautstaerke) nach draussen legen.
                {'name': 'Koop-Aktionen greifbar', 'regex': False, 'pflicht': False,
                 'suche': 'constructor(e){this.actions=e,this.el.id=`coop`',
                 'ersatz': 'constructor(e){globalThis.__naCoop=e,this.actions=e,this.el.id=`coop`'},
                {'name': 'Koop-Stimmen merken', 'regex': False, 'pflicht': False,
                 'suche': 'setGain:(e,t)=>this.voice?.setGain(e,t)',
                 'ersatz': 'setGain:(e,t)=>{globalThis.__naCoop=this;return this.voice?.setGain(e,t)}'},
                # 1.5.24: eigenes Mikro dauerhaft stumm (Schalter im Cheat-Menue)
                {'name': 'Mikro stumm', 'regex': False, 'pflicht': False,
                 'suche': 'micOn(){if(!this.voiceOpen())return!1;',
                 'ersatz': 'micOn(){if(globalThis.__naStumm)return!1;if(!this.voiceOpen())return!1;'},
            ],
        },
        # 1.5.52: Die Koop-Versionspruefung liegt in steamProcess.cjs (Steam-Teil)
        {'pfad': 'build/electron/steamProcess.cjs', 'ersetzungen': ALT_VERCHECK + HAKEN_VERCHECK},
        # 1.5.44: Tiefensuche in den Ranglisten (Spieler suchen, auch Platz 10.000)
        {'pfad': 'build/electron/preload.cjs', 'ersetzungen': [ALT_SCAN, SCAN_PRELOAD]},
        {'pfad': 'build/electron/main.cjs', 'ersetzungen': [ALT_SCAN, SCAN_MAIN]},
        {'pfad': 'build/electron/boardProcess.cjs', 'ersetzungen': [ALT_SCAN, SCAN_BOARD]},
    ],
}

with io.open(ziel_datei, 'w', encoding='utf-8', newline='') as f:
    f.write(json.dumps(spec, indent=1, ensure_ascii=False) + '\n')
print('geschrieben:', ziel_datei, os.path.getsize(ziel_datei), 'Bytes')
