'use strict';
// Die einzige Brücke zwischen Oberfläche und System. Nur diese Funktionen kann die Oberfläche benutzen.
const { contextBridge, ipcRenderer } = require('electron');

const rufe = (kanal) => (...args) => ipcRenderer.invoke(kanal, ...args);

contextBridge.exposeInMainWorld('awd', {
  zustand: rufe('zustand'),
  katalogLaden: rufe('katalog:laden'),
  spieleErkennen: rufe('spiele:erkennen'),
  ordnerWaehlen: rufe('spiel:ordner-waehlen'),
  exeWaehlen: rufe('spiel:exe-waehlen'),
  ordnerZuruecksetzen: rufe('spiel:ordner-zuruecksetzen'),
  ordnerOeffnen: rufe('spiel:ordner-oeffnen'),
  spielStarten: rufe('spiel:starten'),
  installieren: rufe('mod:installieren'),
  deinstallieren: rufe('mod:deinstallieren'),
  modsDeaktivieren: rufe('spiel:mods-deaktivieren'),
  modsAktivieren: rufe('spiel:mods-aktivieren'),
  modStarten: rufe('mod:starten'),
  werkzeugOrdner: rufe('mod:werkzeugordner'),
  linkOeffnen: rufe('link:oeffnen'),
  einreichenOeffnen: rufe('einreichen:oeffnen'),
  updatePruefen: rufe('update:pruefen'),
  updateHerunterladen: rufe('update:herunterladen'),
  updateInstallieren: rufe('update:installieren'),
  beiUpdate: (fn) => { const h = (_e, d) => fn(d); ipcRenderer.on('update', h); return () => ipcRenderer.removeListener('update', h); },
  admin: {
    einrichten: rufe('admin:einrichten'),
    anmelden: rufe('admin:anmelden'),
    abmelden: rufe('admin:abmelden'),
    zuruecksetzen: rufe('admin:zuruecksetzen'),
    dateienWaehlen: rufe('admin:dateien-waehlen'),
    veroeffentlichen: rufe('admin:veroeffentlichen'),
    verstecken: rufe('admin:verstecken'),
    bildSetzen: rufe('admin:bild-setzen'),
    bearbeiten: rufe('admin:bearbeiten'),
    loeschen: rufe('admin:loeschen'),
    spielSpeichern: rufe('admin:spiel-speichern'),
    spielBildSetzen: rufe('admin:spiel-bild-setzen'),
    spielLoeschen: rufe('admin:spiel-loeschen'),
    katalogDirekt: rufe('admin:katalog-direkt'),
    einreichenSetzen: rufe('admin:einreichen-setzen'),
  },
  beiFortschritt: (fn) => { const h = (_e, d) => fn(d); ipcRenderer.on('fortschritt', h); return () => ipcRenderer.removeListener('fortschritt', h); },
});
