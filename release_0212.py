# -*- coding: utf-8 -*-
# Launcher 0.2.12: app.asar wird sauber neu gepackt (kein Ballast), Changelog + Version.
import io, json, os, datetime

BASE = r'C:\Users\legen\Desktop\workspace\awd-mods'
KAT = os.path.join(BASE, 'changelog.json')
PKG = os.path.join(BASE, 'app', 'package.json')

ch = json.load(io.open(KAT, encoding='utf-8'))
if not any(c.get('version') == '0.2.12' for c in ch):
    ch.insert(0, {
        'version': '0.2.12',
        'datum': datetime.date.today().isoformat(),
        'eintraege': [
            {'text': 'Spiel-Patches blasen die app.asar nicht mehr auf: Bisher blieb beim Einspielen '
                     'jede alte Fassung der geänderten Dateien als toter Ballast im Archiv – bei No Asteroids '
                     'waren das rund 7 MB pro Vorgang, nach mehreren Updates mehrere hundert MB. '
                     'Die Datei wird jetzt komplett sauber neu gepackt.', 'admin': False},
            {'text': 'Kontrolle nach dem Patchen: alle Dateien der neuen app.asar werden geprüft '
                     '(Größe und Prüfsummen). Bleibt eine Datei unlesbar, meldet die App das sofort, '
                     'statt das Spiel zu beschädigen.', 'admin': False},
            {'text': 'Kleinigkeit: Ist das Spiel schon gepatcht, lässt es sich ohne Fehlermeldung erneut '
                     'patchen (alte Fassung wird vorher entfernt).', 'admin': False},
        ],
    })
io.open(KAT, 'w', encoding='utf-8', newline='\n').write(json.dumps(ch, indent=1, ensure_ascii=False) + '\n')

pkg = json.load(io.open(PKG, encoding='utf-8'))
pkg['version'] = '0.2.12'
io.open(PKG, 'w', encoding='utf-8', newline='\n').write(json.dumps(pkg, indent=2, ensure_ascii=False) + '\n')
print('changelog + package.json auf 0.2.12')
