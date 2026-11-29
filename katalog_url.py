# -*- coding: utf-8 -*-
import io, json, os
REPO = r'C:\Users\legen\Desktop\workspace\awd-mods'
SHA = '67ef426a8be49965993e5ca50c1fe06dda7e818f'
kp = os.path.join(REPO, 'katalog.json')
kat = json.load(io.open(kp, encoding='utf-8'))
m = [x for x in kat['mods'] if x['id'] == 'no-asteroids/cheat-menue'][0]
m['dateien'][0]['url'] = ('https://raw.githubusercontent.com/GermanClaude/AIs-Wet-Dream-Mods/%s/'
                          'quellen/no-asteroids/NoAsteroids-Cheat.asarpatch.json' % SHA)
io.open(kp, 'w', encoding='utf-8', newline='').write(json.dumps(kat, ensure_ascii=False, indent=1) + '\n')
print(m['version'], m['dateien'][0]['groesse'], m['dateien'][0]['sha256'])
print(m['dateien'][0]['url'])
