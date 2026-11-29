# -*- coding: utf-8 -*-
# Baut NoAsteroids-Cheat.asarpatch.json aus nacheat.js - Python-Port von bauen.js
import json, sys, io, os

VERSION = sys.argv[2] if len(sys.argv) > 2 else '1.4.0'
BASE = r'C:\Users\legen\Desktop\workspace\awd-mods\quellen\no-asteroids'
ziel_datei = sys.argv[1] if len(sys.argv) > 1 else os.path.join(BASE, 'NoAsteroids-Cheat.asarpatch.json')

menue = io.open(os.path.join(BASE, 'nacheat.js'), encoding='utf-8').read()
if '</script' in menue:
    raise SystemExit('nacheat.js darf kein </script enthalten')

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

spec = {
    'format': 1,
    'typ': 'asar-patch',
    'name': 'No Asteroids \u2013 Cheat-Men\u00fc',
    'version': VERSION,
    'asar': 'resources/app.asar',
    'exe': 'No Asteroids.exe',
    'marker': 'NA-CHEAT',
    'dateien': [
        {
            'pfad': 'build/web/index.html',
            'ersetzungen': [{
                'name': 'Men\u00fc einbauen',
                'suche': '<head>',
                'regex': False,
                'pflicht': True,
                'ersatz': '<head>\n<script>/* NA-CHEAT %s */\n%s\n</script>' % (VERSION, menue),
            }],
        },
        {
            'pfadAus': {
                'datei': 'build/web/index.html',
                'suche': r'src="/?assets/(index-[^"/]+\.js)"',
                'vorlage': 'build/web/assets/$1',
            },
            'variablen': variablen,
            'ersetzungen': [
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
            ],
        },
    ],
}

with io.open(ziel_datei, 'w', encoding='utf-8', newline='') as f:
    f.write(json.dumps(spec, indent=1, ensure_ascii=False) + '\n')
print('geschrieben:', ziel_datei, os.path.getsize(ziel_datei), 'Bytes')
