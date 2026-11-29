'use strict';
// Selbst-Update von AIs Wet Dream.
// Neue App-Versionen sind GitHub-Releases im Mod-Repo, die als „Latest“ markiert sind (Mod-Releases nie – die
// werden immer mit make_latest=false angelegt). Deshalb zeigt …/releases/latest/download/ immer auf die neueste App.
// - Installierte Fassung (Setup.exe): lädt das Update im Hintergrund, Neustart-Knopf in der App (electron-updater,
//   prüft die SHA-512 aus latest.yml).
// - Portable Fassung: kann sich nicht selbst ersetzen → Hinweis mit Download-Knopf.

const { vergleicheVersion } = require('./util');

const PRUEF_ABSTAND_MS = 4 * 60 * 60 * 1000;

class AppUpdater {
  constructor({ app, config, fetchFn, beiAenderung, oeffentlich = false }) {
    this.app = app;
    this.config = config;
    this.feed = config.updateFeed || `https://github.com/${config.owner}/${config.repo}/releases/latest/download`;
    this.fetchFn = fetchFn;
    this.beiAenderung = beiAenderung || (() => {});
    this.portable = !!process.env.PORTABLE_EXECUTABLE_FILE;
    this.oeffentlich = oeffentlich;
    // Admin-Version und öffentliche Version sind getrennte Kanäle (latest.yml bzw. public.yml), damit sie sich
    // nicht gegenseitig „aktualisieren“ und jeweils die passende .exe bekommen.
    this.kanal = oeffentlich ? 'public' : 'latest';
    this.exeName = (teil) => `AIs-Wet-Dream${oeffentlich ? '-public' : ''}-${teil}.exe`;
    this.status = { zustand: app.isPackaged ? 'bereit-zu-pruefen' : 'entwicklung', version: null, prozent: 0, fehler: null, download: null };
    this.au = null;
  }

  setze(teil) { this.status = { ...this.status, ...teil }; this.beiAenderung(this.status); }

  starte() {
    if (!this.app.isPackaged) return;
    if (!this.portable && process.platform === 'win32') this.richteAutoUpdaterEin();
    setTimeout(() => this.pruefe(), 5000);
    setInterval(() => this.pruefe(), PRUEF_ABSTAND_MS).unref?.();
  }

  richteAutoUpdaterEin() {
    const { autoUpdater } = require('electron-updater');
    this.au = autoUpdater;
    autoUpdater.setFeedURL({ provider: 'generic', url: this.feed, channel: this.kanal });
    autoUpdater.channel = this.kanal;
    autoUpdater.autoDownload = false; // erst fragen, dann laden
    autoUpdater.autoInstallOnAppQuit = true;
    autoUpdater.logger = null;
    autoUpdater.on('checking-for-update', () => { if (this.status.zustand !== 'laedt') this.setze({ zustand: 'suche', fehler: null }); });
    autoUpdater.on('update-not-available', () => this.setze({ zustand: 'aktuell' }));
    autoUpdater.on('update-available', async (i) => this.setze({ zustand: 'verfuegbar', version: i.version, portable: false, notizen: await this.holeNotizen(i.version) }));
    autoUpdater.on('download-progress', (p) => this.setze({ zustand: 'laedt', prozent: Math.round(p.percent || 0) }));
    autoUpdater.on('update-downloaded', (i) => this.setze({ zustand: 'fertig', version: i.version, prozent: 100 }));
    autoUpdater.on('error', (e) => this.setze({ zustand: 'fehler', fehler: kurz(e) }));
  }

  // Lädt die „Was ist neu“-Liste aus changelog.json und filtert für die öffentliche Version Admin-Punkte weg.
  async holeNotizen(zielVersion) {
    if (!this.config.changelogUrl) return [];
    try {
      const r = await this.fetchFn(`${this.config.changelogUrl}?t=${Date.now()}`, { redirect: 'follow', cache: 'no-store' });
      if (!r.ok) return [];
      const liste = await r.json();
      const jetzt = this.app.getVersion();
      const out = [];
      for (const v of Array.isArray(liste) ? liste : []) {
        if (!v || !v.version) continue;
        if (vergleicheVersion(v.version, jetzt) <= 0) continue; // schon installiert
        if (zielVersion && vergleicheVersion(v.version, zielVersion) > 0) continue; // neuer als das Angebot
        for (const e of v.eintraege || []) {
          const text = typeof e === 'string' ? e : (e && e.text);
          const nurAdmin = typeof e === 'object' && e && e.admin;
          if (!text) continue;
          if (this.oeffentlich && nurAdmin) continue; // Spieler sehen keine Admin-/Upload-Punkte
          out.push(text);
        }
      }
      return out;
    } catch { return []; }
  }

  // Startet den Download, nachdem der Nutzer im Pop-up zugestimmt hat (nur installierte Fassung).
  async herunterladen() {
    if (!this.au) throw new Error('Diese (portable) Fassung kann sich nicht selbst aktualisieren – bitte von Hand herunterladen.');
    this.setze({ zustand: 'laedt', prozent: 0 });
    try { await this.au.downloadUpdate(); } catch (e) { this.setze({ zustand: 'fehler', fehler: kurz(e) }); }
    return this.status;
  }

  // Liest die Version aus dem Kanal-yml (für die portable Fassung und als Rückfall).
  async neuesteVersion() {
    const r = await this.fetchFn(`${this.feed}/${this.kanal}.yml?t=${Date.now()}`, { redirect: 'follow', cache: 'no-store' });
    if (r.status === 404) return null;
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const m = (await r.text()).match(/^version:\s*['"]?([^'"\s]+)/m);
    return m ? m[1] : null;
  }

  async pruefe() {
    if (!this.app.isPackaged) { this.setze({ zustand: 'entwicklung' }); return this.status; }
    if (this.status.zustand === 'laedt' || this.status.zustand === 'fertig') return this.status;
    if (this.au) {
      try { await this.au.checkForUpdates(); } catch (e) { this.setze({ zustand: 'fehler', fehler: kurz(e) }); }
      return this.status;
    }
    this.setze({ zustand: 'suche', fehler: null });
    try {
      const v = await this.neuesteVersion();
      if (v && vergleicheVersion(v, this.app.getVersion()) > 0) {
        this.setze({ zustand: 'verfuegbar', version: v, portable: true, download: `${this.feed}/${this.exeName(this.portable ? 'portable' : 'Setup')}`, notizen: await this.holeNotizen(v) });
      } else this.setze({ zustand: 'aktuell' });
    } catch (e) { this.setze({ zustand: 'fehler', fehler: kurz(e) }); }
    return this.status;
  }

  installiereJetzt() {
    if (!this.au || this.status.zustand !== 'fertig') throw new Error('Kein fertiges Update vorhanden.');
    setImmediate(() => this.au.quitAndInstall(true, true));
  }
}

function kurz(e) {
  const t = String((e && e.message) || e || 'Fehler');
  if (/404|Cannot find|latest\.yml|public\.yml|\.yml/i.test(t)) return 'Noch keine App-Version veröffentlicht.';
  if (/ENOTFOUND|ECONN|ERR_INTERNET|ERR_NAME|network/i.test(t)) return 'Keine Internetverbindung.';
  return t.split('\n')[0].slice(0, 160);
}

module.exports = { AppUpdater };
