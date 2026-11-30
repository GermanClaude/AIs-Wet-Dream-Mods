'use strict';
// Installiert und entfernt Mods – so wie Vortex: Dateien an die richtige Stelle kopieren,
// alles protokollieren, überschriebene Originaldateien sichern und beim Deinstallieren zurücklegen.
// Kein DLL-Injecten: Mod-Loader (UE4SS, BepInEx, SKSE …) sind selbst ganz normale Mods im Katalog.
// In Electron behandelt das normale fs .asar-Dateien wie Ordner – für Spiel-Patches brauchen wir die echten Dateien.
const fs = process.versions.electron ? require('original-fs') : require('fs');
const path = require('path');
const AdmZip = require('adm-zip');
const { spawn } = require('child_process');
const { ladeHerunter } = require('./http');
const { sichererPfad, slug, leseJson, schreibeJsonAtomar, sha256Datei, vergleicheVersion } = require('./util');
const { zielAufloesen } = require('./games');
const asarpatch = require('./asarpatch');

class Installer {
  constructor({ datenOrdner, fetchFn, config }) {
    this.ordner = datenOrdner;
    this.fetchFn = fetchFn;
    this.config = config;
    this.zustandDatei = path.join(datenOrdner, 'zustand.json');
    this.z = leseJson(this.zustandDatei, {});
    this.z.spielPfade = this.z.spielPfade || {};
    this.z.installiert = this.z.installiert || {};
  }

  speichern() { schreibeJsonAtomar(this.zustandDatei, this.z); }

  setzeSpielPfad(spielId, pfad) {
    if (pfad) this.z.spielPfade[spielId] = pfad; else delete this.z.spielPfade[spielId];
    this.speichern();
  }

  installierte() { return this.z.installiert; }

  // Mods, deren gepatchte Spieldateien inzwischen ersetzt wurden (Spiel-Update) → müssen neu angewendet werden.
  veraltetePatches() {
    const out = {};
    for (const [id, e] of Object.entries(this.z.installiert)) {
      if (e.deaktiviert || !(e.gepatcht || []).length) continue;
      if (e.gepatcht.some((g) => asarpatch.fingerabdruck(g.pfad) !== g.fp)) out[id] = true;
    }
    return out;
  }

  // Reihenfolge: erst Abhängigkeiten, dann die Mod selbst. Erkennt Kreise.
  plane(katalog, modId) {
    const reihe = [];
    const besucht = new Set();
    const aufStapel = new Set();
    const besuche = (id, von) => {
      if (besucht.has(id)) return;
      if (aufStapel.has(id)) throw new Error(`Abhängigkeits-Kreis bei ${id}`);
      const m = katalog.mod(id);
      if (!m) throw new Error(`„${id}“ wird von ${von || 'dir'} gebraucht, ist aber nicht im Katalog.`);
      aufStapel.add(id);
      for (const dep of m.abhaengigkeiten || []) besuche(dep, m.name);
      aufStapel.delete(id);
      besucht.add(id);
      reihe.push(m);
    };
    besuche(modId);
    return reihe;
  }

  besitzerVon(absPfad, ausser) {
    const n = path.resolve(absPfad).toLowerCase();
    for (const [id, eintrag] of Object.entries(this.z.installiert)) {
      if (id === ausser) continue;
      if ((eintrag.dateien || []).some((d) => path.resolve(d).toLowerCase() === n)) return id;
    }
    return null;
  }

  async installiere({ katalog, spiele, modId, pfadFuer, beiFortschritt = () => {} }) {
    const plan = this.plane(katalog, modId);
    const erledigt = [];
    const zuStarten = [];
    const hinweise = [];
    for (const m of plan) {
      const vorhanden = this.z.installiert[m.id];
      if (vorhanden && !vorhanden.deaktiviert && vorhanden.version === m.version && m.id !== modId) continue;
      if (vorhanden) await this.deinstalliere({ modId: m.id, erzwingen: true });
      const spiel = spiele.find((s) => s.id === m.spiel);
      if (!spiel) throw new Error(`Spiel „${m.spiel}“ ist unbekannt.`);
      const pfad = pfadFuer(m.spiel);
      if (!pfad || !fs.existsSync(pfad)) throw new Error(`Spielordner für ${spiel.name} fehlt – bitte zuerst den Spielordner wählen.`);
      const r = await this.installiereEinzeln({ mod: m, spiel, spielPfad: pfad, beiFortschritt });
      erledigt.push(m.id);
      zuStarten.push(...r.zuStarten);
      for (const h of r.hinweise || []) hinweise.push(`${m.name}: ${h}`);
    }
    return { installiert: erledigt, zuStarten, hinweise };
  }

  async ladeDateien(mod, beiFortschritt) {
    const lokal = [];
    for (const [i, d] of mod.dateien.entries()) {
      const cache = path.join(this.ordner, 'downloads', d.sha256.slice(0, 2), d.sha256, path.basename(d.name));
      let ok = false;
      if (fs.existsSync(cache)) { try { ok = (await sha256Datei(cache)) === d.sha256; } catch { ok = false; } }
      if (!ok) {
        await ladeHerunter(this.fetchFn, {
          url: d.url, ziel: cache, sha256: d.sha256, groesse: d.groesse, erlaubteHosts: this.config.downloadHosts,
          beiFortschritt: (g, t) => beiFortschritt({ mod: mod.id, schritt: 'download', datei: d.name, nr: i + 1, von: mod.dateien.length, geladen: g, gesamt: t }),
        });
      }
      lokal.push({ ...d, lokal: cache });
    }
    return lokal;
  }

  async installiereEinzeln({ mod, spiel, spielPfad, beiFortschritt }) {
    const dateien = await this.ladeDateien(mod, beiFortschritt);
    beiFortschritt({ mod: mod.id, schritt: 'installieren' });
    const werkzeugOrdner = path.join(this.ordner, 'werkzeuge', slug(mod.id.replace('/', '-')));

    // 1) Plan aller Schreibvorgänge erstellen (noch nichts anfassen).
    const ops = [];
    const tmpOrdner = [];
    try {
      for (const d of dateien) {
        if (d.art === 'asarpatch') {
          const tmp = path.join(this.ordner, 'tmp', `${slug(mod.id.replace('/', '-'))}-${Date.now()}-${tmpOrdner.length}`);
          tmpOrdner.push(tmp);
          beiFortschritt({ mod: mod.id, schritt: 'patchen' });
          ops.push(...await asarpatch.bereiteVor({ specDatei: d.lokal, spielPfad, tmpOrdner: tmp, sichererPfad }));
          continue;
        }
        const standardZiel = d.art === 'exe' ? '@werkzeuge' : '@spiel';
        const z = zielAufloesen(spiel, d.ziel || standardZiel);
        const basis = z.art === 'werkzeuge' ? werkzeugOrdner : sichererPfad(spielPfad, z.rel);
        if (d.art === 'zip') {
          const zip = new AdmZip(d.lokal);
          let eintraege = zip.getEntries().filter((e) => !e.isDirectory);
          let praefix = '';
          if (d.ersteEbeneUeberspringen) {
            const ersten = new Set(eintraege.map((e) => e.entryName.replace(/\\/g, '/').split('/')[0]));
            if (ersten.size === 1 && eintraege.every((e) => e.entryName.replace(/\\/g, '/').includes('/'))) praefix = [...ersten][0] + '/';
          }
          eintraege = eintraege.filter((e) => !/(^|\/)(__MACOSX|\.DS_Store)(\/|$)/.test(e.entryName));
          for (const e of eintraege) {
            const rel = e.entryName.replace(/\\/g, '/').slice(praefix.length);
            if (!rel) continue;
            ops.push({ ziel: sichererPfad(basis, rel), daten: () => e.getData() });
          }
        } else {
          const ziel = sichererPfad(basis, path.basename(d.name));
          ops.push({ ziel, kopie: d.lokal, starter: d.art === 'exe' && d.ausfuehren === 'starter', einmal: d.art === 'exe' && d.ausfuehren === 'einmal' });
        }
      }
      if (!ops.length) throw new Error(`${mod.name}: Das Paket enthält keine Dateien.`);
      return await this.fuehreAus({ mod, spielPfad, ops });
    } finally {
      for (const t of tmpOrdner) { try { fs.rmSync(t, { recursive: true, force: true }); } catch { /* egal */ } }
    }
  }

  async fuehreAus({ mod, spielPfad, ops }) {
    const werkzeugOrdner = path.join(this.ordner, 'werkzeuge', slug(mod.id.replace('/', '-')));

    // 2) Konflikte mit anderen Mods prüfen.
    const konflikte = new Map();
    for (const op of ops) {
      const b = this.besitzerVon(op.ziel, mod.id);
      if (b) konflikte.set(b, (konflikte.get(b) || 0) + 1);
    }
    if (konflikte.size) {
      const liste = [...konflikte].map(([id, n]) => `${this.z.installiert[id].name || id} (${n} Dateien)`).join(', ');
      throw new Error(`${mod.name} würde Dateien von anderen Mods überschreiben: ${liste}. Bitte diese zuerst deinstallieren.`);
    }

    // 3) Ausführen – bei einem Fehler wird alles zurückgerollt.
    const eintrag = { name: mod.name, spiel: mod.spiel, version: mod.version, kategorie: mod.kategorie, zeit: new Date().toISOString(), spielPfad, abhaengigkeiten: mod.abhaengigkeiten || [], dateien: [], ordner: [], backups: [], starter: [], werkzeugOrdner, gepatcht: [] };
    const backupOrdner = path.join(this.ordner, 'backups', slug(mod.id.replace('/', '-')) + '-' + Date.now());
    const zuStarten = [];
    const hinweise = [];
    try {
      let n = 0;
      for (const op of ops) {
        // Fehlende Ordner anlegen und merken (damit sie beim Deinstallieren wieder verschwinden).
        const fehlend = [];
        let p = path.dirname(op.ziel);
        while (!fs.existsSync(p)) { fehlend.unshift(p); p = path.dirname(p); }
        for (const f of fehlend) { fs.mkdirSync(f); eintrag.ordner.push(f); }
        if (fs.existsSync(op.ziel)) {
          if (fs.statSync(op.ziel).isDirectory()) throw new Error(`An ${op.ziel} liegt ein Ordner – Datei kann nicht installiert werden.`);
          const sicher = path.join(backupOrdner, String(n++));
          fs.mkdirSync(backupOrdner, { recursive: true });
          fs.copyFileSync(op.ziel, sicher);
          eintrag.backups.push({ pfad: op.ziel, backup: sicher });
        }
        if (op.kopie) fs.copyFileSync(op.kopie, op.ziel); else fs.writeFileSync(op.ziel, op.daten());
        eintrag.dateien.push(op.ziel);
        if (op.patch) eintrag.gepatcht.push({ pfad: op.ziel, fp: asarpatch.fingerabdruck(op.ziel), marker: op.marker || null });
        for (const h of op.hinweise || []) hinweise.push(`${h.name}${h.grund ? ' (' + h.grund + ')' : ''}`);
        if (op.starter) eintrag.starter.push(op.ziel);
        if (op.einmal) { eintrag.starter.push(op.ziel); zuStarten.push({ mod: mod.id, pfad: op.ziel, name: path.basename(op.ziel) }); }
      }
    } catch (e) {
      this.entferneEintrag(eintrag);
      throw e;
    }
    if (hinweise.length) eintrag.hinweise = hinweise;
    this.z.installiert[mod.id] = eintrag;
    this.speichern();
    return { zuStarten, hinweise };
  }

  // Dateien löschen, Originale zurücklegen, angelegte Ordner (wenn leer) entfernen.
  entferneEintrag(eintrag) {
    const probleme = [];
    // Gepatchte Spieldateien, die inzwischen ersetzt wurden (z. B. Spiel-Update über Steam), gehören nicht mehr
    // uns: nicht löschen und auch kein (veraltetes) Original zurücklegen.
    // Ausnahme: steckt unsere Marke noch in der Datei, ist es weiterhin unser Patch (nur der Fingerabdruck
    // wurde z. B. durch ein erneutes Patchen ungültig) – dann wird das Backup ganz normal zurückgelegt.
    // Wichtig: einmal VOR dem Löschen bestimmen. Danach fehlt die Datei und würde
    // fälschlich als „fremd“ gelten – dann bliebe das Original-Backup verloren.
    const fremd = new Set((eintrag.gepatcht || []).filter((g) => {
      if (asarpatch.fingerabdruck(g.pfad) === g.fp) return false;
      return !asarpatch.enthaeltMarker(g.pfad, g.marker);
    }).map((g) => path.resolve(g.pfad).toLowerCase()));
    const istFremd = (p) => fremd.has(path.resolve(p).toLowerCase());
    for (const d of eintrag.dateien || []) { if (istFremd(d)) continue; try { fs.rmSync(d, { force: true }); } catch (e) { probleme.push(e.message); } }
    for (const b of eintrag.backups || []) {
      if (istFremd(b.pfad)) { try { fs.rmSync(b.backup, { force: true }); } catch { /* egal */ } continue; }
      try { fs.mkdirSync(path.dirname(b.pfad), { recursive: true }); fs.copyFileSync(b.backup, b.pfad); fs.rmSync(b.backup, { force: true }); } catch (e) { probleme.push(e.message); }
    }
    for (const o of [...(eintrag.ordner || [])].reverse()) {
      try { if (fs.existsSync(o) && fs.readdirSync(o).length === 0) fs.rmdirSync(o); } catch { /* nicht leer: bleibt */ }
    }
    if (eintrag.backups && eintrag.backups[0]) { try { fs.rmSync(path.dirname(eintrag.backups[0].backup), { recursive: true, force: true }); } catch { /* egal */ } }
    if (eintrag.werkzeugOrdner && eintrag.werkzeugOrdner.startsWith(path.join(this.ordner, 'werkzeuge'))) {
      try { if (fs.existsSync(eintrag.werkzeugOrdner) && fs.readdirSync(eintrag.werkzeugOrdner).length === 0) fs.rmdirSync(eintrag.werkzeugOrdner); } catch { /* egal */ }
    }
    return probleme;
  }

  abhaengige(modId) {
    return Object.entries(this.z.installiert).filter(([, e]) => (e.abhaengigkeiten || []).includes(modId)).map(([id, e]) => e.name || id);
  }

  async deinstalliere({ modId, erzwingen = false }) {
    const eintrag = this.z.installiert[modId];
    if (!eintrag) throw new Error('Diese Mod ist nicht installiert.');
    const brauchen = this.abhaengige(modId);
    if (brauchen.length && !erzwingen) throw new Error(`Wird noch gebraucht von: ${brauchen.join(', ')}. Diese zuerst deinstallieren.`);
    const probleme = this.entferneEintrag(eintrag);
    delete this.z.installiert[modId];
    this.speichern();
    return { probleme };
  }

  // Alle Mods eines Spiels „deaktivieren“: Dateien aus dem Spielordner nehmen, Originale zurücklegen (Vanilla).
  // Die Mods bleiben gemerkt und lassen sich mit aktiviereSpiel wieder anwenden.
  // Reihenfolge zum Entfernen: abhängige Mods zuerst, Loader zuletzt (sonst bleiben leere Ordner übrig).
  entfernReihenfolge(ids) {
    const menge = new Set(ids);
    const besucht = new Set();
    const reihe = [];
    const besuche = (id) => {
      if (besucht.has(id)) return;
      besucht.add(id);
      for (const dep of (this.z.installiert[id].abhaengigkeiten || [])) if (menge.has(dep)) besuche(dep);
      reihe.push(id);
    };
    ids.forEach(besuche);
    return reihe.reverse();
  }

  deaktiviereSpiel({ spielId }) {
    const ids = this.entfernReihenfolge(Object.keys(this.z.installiert).filter((id) => this.z.installiert[id].spiel === spielId && !this.z.installiert[id].deaktiviert));
    if (!ids.length) throw new Error('Für dieses Spiel sind keine aktiven Mods installiert.');
    const probleme = [];
    for (const id of ids) {
      const e = this.z.installiert[id];
      probleme.push(...this.entferneEintrag(e));
      this.z.installiert[id] = { name: e.name, spiel: e.spiel, version: e.version, kategorie: e.kategorie, abhaengigkeiten: e.abhaengigkeiten || [], deaktiviert: true };
    }
    this.speichern();
    return { probleme, anzahl: ids.length };
  }

  // Deaktivierte Mods eines Spiels wieder anwenden (aus dem Download-Cache, kein erneuter Download nötig).
  async aktiviereSpiel({ katalog, spiele, spielId, pfadFuer, beiFortschritt = () => {} }) {
    const ids = Object.keys(this.z.installiert).filter((id) => this.z.installiert[id].spiel === spielId && this.z.installiert[id].deaktiviert);
    if (!ids.length) throw new Error('Für dieses Spiel sind keine Mods deaktiviert.');
    const fehler = [];
    let anzahl = 0;
    for (const id of ids) {
      if (!this.z.installiert[id] || !this.z.installiert[id].deaktiviert) continue; // evtl. schon als Abhängigkeit reaktiviert
      if (!katalog.mod(id)) { fehler.push(`${this.z.installiert[id].name || id}: nicht mehr im Katalog`); continue; }
      try { await this.installiere({ katalog, spiele, modId: id, pfadFuer, beiFortschritt }); anzahl++; } catch (e) { fehler.push(`${this.z.installiert[id].name || id}: ${e.message}`); }
    }
    this.speichern();
    return { fehler, anzahl };
  }

  spielDeaktiviert(spielId) {
    return Object.values(this.z.installiert).some((e) => e.spiel === spielId && e.deaktiviert);
  }

  updates(katalog) {
    return Object.entries(this.z.installiert).filter(([, e]) => !e.deaktiviert)
      .map(([id, e]) => ({ id, e, m: katalog.mod(id) }))
      .filter(({ e, m }) => m && vergleicheVersion(m.version, e.version) > 0)
      .map(({ id, e, m }) => ({ id, name: m.name, alt: e.version, neu: m.version }));
  }

  // Startet eine EXE einer installierten Mod (nur solche, die die App selbst installiert hat).
  starte(modId, pfad) {
    const e = this.z.installiert[modId];
    if (!e || !(e.starter || []).some((p) => path.resolve(p) === path.resolve(pfad))) throw new Error('Diese Datei gehört zu keiner installierten Mod.');
    if (!fs.existsSync(pfad)) throw new Error('Datei nicht gefunden – Mod bitte neu installieren.');
    const kind = spawn(pfad, [], { cwd: path.dirname(pfad), detached: true, stdio: 'ignore', windowsHide: false });
    kind.on('error', () => {});
    kind.unref();
  }
}

module.exports = { Installer };
