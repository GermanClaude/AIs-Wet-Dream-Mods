# -*- coding: utf-8 -*-
# Nimmt die Koop-Sperre aus nacheat.js (Version 1.5.1)
import io, sys

p = r'C:\Users\legen\Desktop\workspace\awd-mods\quellen\no-asteroids\nacheat.js'
lines = io.open(p, encoding='utf-8').read().split('\n')

def find(muster, statt=0):
    treffer = [i for i, l in enumerate(lines) if muster in l]
    assert len(treffer) >= statt + 1, 'nicht gefunden: ' + muster
    return treffer[statt]

# 1) Kopfkommentar
i = find('nur Solo/Offline')
lines[i] = lines[i].replace('nur Solo/Offline', 'auch im Koop - wirkt dort nur lokal')

# 2) active(): keine Online-Pruefung mehr
i = find('function active()')
assert '!online(g)' in lines[i]
lines[i] = lines[i].replace(' && !online(g)', '')

# 3) __naFree: Sperre raus
i = find('if (online(g)) return false;')
lines[i] = '    // 1.5.1: Gratis-Kaufen geht jetzt auch im Koop'

# 4) Untertitel
i = find('Entf = auf/zu')
assert 'nur Solo/Offline' in lines[i]
lines[i] = lines[i].replace('nur Solo/Offline', 'geht auch im Koop (nur lokal)')

# 5) Sperrblock im Menue -> nur noch Hinweis, kein return
i = find('if (online(g)) {')
j = i
while 'return;' not in lines[j]:
    j += 1
assert 'gesperrt' in lines[i + 1], lines[i + 1]
neu = [
    '    // 1.5.1: Sperre entfernt - im Koop wirken die Cheats nur beim eigenen Spieler.',
    '    if (online(g)) {',
    "      panel.appendChild(el('div', { class: 'warn', text: 'Koop aktiv - die Cheats wirken nur bei dir, Mitspieler merken nichts davon.' }));",
]
lines[i:j + 1] = neu

# 6) tick(): Sprayer-Turbo auch im Koop
i = find('|| online(g)', 0) if any('|| online(g)' in l for l in lines) else None
for k, l in enumerate(lines):
    if 'if (!g || !g.state || online(g))' in l:
        lines[k] = l.replace(' || online(g)', '')
        break
else:
    raise SystemExit('tick-Zeile nicht gefunden')

neu_text = '\n'.join(lines)
assert 'online(g)) return false' not in neu_text
io.open(p, 'w', encoding='utf-8', newline='').write(neu_text)
print('nacheat.js angepasst, Zeilen:', len(lines))
print('online( kommt noch vor:', neu_text.count('online('))
