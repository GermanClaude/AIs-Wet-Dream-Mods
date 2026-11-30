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
    ],
}

with io.open(ziel_datei, 'w', encoding='utf-8', newline='') as f:
    f.write(json.dumps(spec, indent=1, ensure_ascii=False) + '\n')
print('geschrieben:', ziel_datei, os.path.getsize(ziel_datei), 'Bytes')
