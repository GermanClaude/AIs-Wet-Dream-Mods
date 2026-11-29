# -*- coding: utf-8 -*-
# Bereitet Release 1.5.2 vor: baut das ASAR-Patch-JSON und aktualisiert katalog.json (URL bleibt Platzhalter).
import io, json, os, hashlib, subprocess, datetime, re

REPO = r'C:\Users\legen\Desktop\workspace\awd-mods'
VERSION = '1.5.2'
patch_pfad = os.path.join(REPO, 'quellen', 'no-asteroids', 'NoAsteroids-Cheat.asarpatch.json')

# 1) Version in bauen.js nachziehen
b = io.open(os.path.join(REPO, 'quellen', 'no-asteroids', 'bauen.js'), encoding='utf-8').read()
b = re.sub(r"const VERSION = '[^']*';", "const VERSION = '%s';" % VERSION, b, count=1)
io.open(os.path.join(REPO, 'quellen', 'no-asteroids', 'bauen.js'), 'w', encoding='utf-8', newline='').write(b)

# 2) ASAR-Patch bauen
r = subprocess.run(['py', '-3', os.path.join(REPO, 'quellen', 'no-asteroids', 'bauen.py'), patch_pfad, VERSION],
                   capture_output=True, text=True, encoding='utf-8')
print(r.stdout.strip(), r.stderr.strip())

# 3) Kennzahlen
roh = open(patch_pfad, 'rb').read()
groesse = len(roh)
sha = hashlib.sha256(roh).hexdigest()
print('Groesse', groesse, 'sha256', sha)

# 4) katalog.json anpassen
kp = os.path.join(REPO, 'katalog.json')
kat = json.load(io.open(kp, encoding='utf-8'))
m = [x for x in kat['mods'] if x['id'] == 'no-asteroids/cheat-menue'][0]
m['version'] = VERSION
beschr = m['beschreibung']
beschr = beschr.replace('- NEU in 1.5.1: Koop-Sperre entfernt',
                        '- NEU in 1.5.1: Koop-Sperre entfernt\n'
                        '- NEU in 1.5.2: Als Gast im Koop kannst du jetzt selbst kaufen und verkaufen (läuft auf deinem eigenen Spielstand, die gemeinsame Kasse der anderen bleibt unberührt; abschaltbar im Menü)')
beschr = beschr.replace('- Koop: seit 1.5.1 ist die Sperre weg – das Menü bleibt offen und wirkt, aber nur beim eigenen Spieler (Mitspieler merken nichts davon)',
                        '- Koop: seit 1.5.1 ist die Sperre weg – das Menü bleibt offen und wirkt, aber nur beim eigenen Spieler (Mitspieler merken nichts davon). Als Gast laufen Käufe/Verkäufe seit 1.5.2 lokal, dadurch greifen auch „Gratis kaufen“, Geld und Metallpreise')
m['beschreibung'] = beschr
m['dateien'][0]['groesse'] = groesse
m['dateien'][0]['sha256'] = sha
m['dateien'][0]['url'] = 'PLATZHALTER'
kat['aktualisiert'] = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z')
io.open(kp, 'w', encoding='utf-8', newline='').write(json.dumps(kat, ensure_ascii=False, indent=1) + '\n')
print('katalog.json aktualisiert')
