# -*- coding: utf-8 -*-
# Setzt Katalog-Eintrag der No-Asteroids-Mod auf 1.5.38 (Groesse, SHA256, Download-URL).
import json, hashlib, io, datetime, os

BASE = r'C:\Users\legen\Desktop\workspace\awd-mods'
PATCH = os.path.join(BASE, 'quellen', 'no-asteroids', 'NoAsteroids-Cheat.asarpatch.json')
KAT = os.path.join(BASE, 'katalog.json')
COMMIT = 'c812ae9'
VER = '1.5.38'

daten = open(PATCH, 'rb').read()
sha = hashlib.sha256(daten).hexdigest()

kat = json.load(io.open(KAT, encoding='utf-8'))
mod = [m for m in kat['mods'] if m['id'] == 'no-asteroids/cheat-menue'][0]
mod['version'] = VER
mod['groesse'] = len(daten)
mod['sha256'] = sha
mod['url'] = ('https://raw.githubusercontent.com/GermanClaude/AIs-Wet-Dream-Mods/%s/'
              'quellen/no-asteroids/NoAsteroids-Cheat.asarpatch.json' % COMMIT)

neu = ('- NEU in 1.5.38: Koop-Kennzeichnung. Jede Karte im Menü zeigt jetzt als Plakette, '
       'was im Koop wirklich ankommt: „Koop ok“ (wirkt als Host für die Crew und als Gast bei dir), '
       '„nur du“ (wirkt nur auf deinem eigenen Spiel), „nur Host“ (als Gast ohne Wirkung) oder „nur Solo“. '
       'Offline bleiben die Plaketten neutral, gesperrte Karten tragen als Gast zusätzlich einen roten Hinweis. '
       'Außerdem: das Spiel wurde auf 1.0.12 aktualisiert, die Mod passt weiterhin.')
b = mod['beschreibung']
if '1.5.38' not in b:
    i = b.find('- NEU in 1.5.37')
    b = (b[:i] + neu + '\n' + b[i:]) if i > 0 else b + '\n' + neu
mod['beschreibung'] = b
kat['aktualisiert'] = datetime.datetime.now().replace(microsecond=0).isoformat() + '.000Z'
io.open(KAT, 'w', encoding='utf-8', newline='\n').write(json.dumps(kat, indent=1, ensure_ascii=False) + '\n')
print('Katalog:', VER, len(daten), 'Bytes, sha256', sha[:16] + '...')
print('URL:', mod['url'])
