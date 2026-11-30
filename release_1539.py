# -*- coding: utf-8 -*-
# Setzt Katalog-Eintrag der No-Asteroids-Mod auf 1.5.39.
import json, hashlib, io, datetime, os

BASE = r'C:\Users\legen\Desktop\workspace\awd-mods'
PATCH = os.path.join(BASE, 'quellen', 'no-asteroids', 'NoAsteroids-Cheat.asarpatch.json')
KAT = os.path.join(BASE, 'katalog.json')
COMMIT = '6fb682b'
VER = '1.5.39'

daten = open(PATCH, 'rb').read()
sha = hashlib.sha256(daten).hexdigest()

kat = json.load(io.open(KAT, encoding='utf-8'))
mod = [m for m in kat['mods'] if m['id'] == 'no-asteroids/cheat-menue'][0]
mod['version'] = VER
mod['groesse'] = len(daten)
mod['sha256'] = sha
mod['url'] = ('https://raw.githubusercontent.com/GermanClaude/AIs-Wet-Dream-Mods/%s/'
              'quellen/no-asteroids/NoAsteroids-Cheat.asarpatch.json' % COMMIT)

neu = ('- NEU in 1.5.39: Reiter Rangliste → „Wer ist Platz 1?“. Der Knopf „Weltliste holen“ zeigt '
       'die Top-Einträge mit Platz, Name, Tag und der SteamID64 – dazu einen fertigen Profil-Link '
       '(https://steamcommunity.com/profiles/…) je Spieler, den man kopieren kann. Damit findet man '
       'einen Mitspieler eindeutig; der Name allein reicht nicht, weil er sich ändern kann.')
b = mod['beschreibung']
if '1.5.39' not in b:
    i = b.find('- NEU in 1.5.38')
    b = (b[:i] + neu + '\n' + b[i:]) if i > 0 else b + '\n' + neu
mod['beschreibung'] = b
kat['aktualisiert'] = datetime.datetime.now().replace(microsecond=0).isoformat() + '.000Z'
io.open(KAT, 'w', encoding='utf-8', newline='\n').write(json.dumps(kat, indent=1, ensure_ascii=False) + '\n')
print('Katalog:', VER, len(daten), 'Bytes, sha256', sha[:16] + '...')
