/* NA-Cheatmenue fuer "No Asteroids" – auch im Koop - wirkt dort nur lokal.
   1.5.51: Rang-Waechter als Dauerlaeufer. Er sichert Tag 1 / Spielzeit 1800 s /
   Hoechst-Masse jetzt schon im Hauptmenue (5 s nach dem Spielstart) und dann alle 60 s,
   unabhaengig vom Spielstand und vom offenen Menue - vorher hing er an tick() und stieg
   ohne laufende Partie aus. Standard sind alle vier Zeitraeume (Gesamt, Heute, Woche,
   Monat), weil Heute/Woche/Monat eigene Listen sind, die sonst leer laufen. Takt im
   Menue einstellbar (30-600 s), Knopf "Jetzt sichern", Standzeile mit Uhrzeit.
   1.5.50: Reiter "Wer ist wer" ist jetzt ein echter, eigener Bereich: er zeigt die
   Ranglisten auch ohne laufende Partie, die zuletzt geladenen Listen ueberleben jedes
   Neuzeichnen des Menues (vorher war die Anzeige nach jedem Klick leer), und die
   Karten "Heute vs. Gesamt" und "Spieler suchen" liegen endlich im richtigen Reiter
   (vorher rutschten sie nach "Mehr"). Beim Oeffnen des Reiters wird sofort geladen,
   danach alle 30 s von selbst; die Tabellenzeilen sind jetzt sauber gesetzt.
   1.5.37: Neues Menue - handfreundlich. Groessere Knoepfe und Schalter (min. 38 px hoch,
   Schalter als Wippe), Reiter als Leiste mit grossen Tasten, jede Sektion eine eigene
   Karte mit Titelzeile zum Ein-/Ausklappen (Zustand wird gemerkt), Statuskarte "Was
   gerade an ist" als Plaketten, neuer Knopf "Alles ausschalten", uebersichtliche
   Diagnosezeile. Reiter mit der Maus durch die Leiste scrollbar.
   1.5.36: Neue Sektion "Alle Ranglisten setzen (Platz 1)" - Abschlusstag, Crew 2-4,
   Crew 5-8, Spielzeit, Beste Schicht und die Minispiele lassen sich mit eigenen Werten
   direkt in die Steam-Liste schreiben (Grenzen wie im Spiel: Tage 1-90, Spielzeit
   1800-3.600.000 s aufsteigend, Schicht bis 5.000.000 m3 absteigend), dazu ein Knopf
   "ALLES AUF PLATZ 1" und eine Gegenprobe der Weltlisten.
   1.5.35: Loecher im Koop sichtbar. Der Host prueft jeden Schlag eines Gastes (Radius
   hoechstens 14, Durchschlag hoechstens 60, Trefferpunkt hoechstens 170 m) und verwirft
   alles Groessere still - deshalb sah die Crew nichts. Neu: "Koop-sicher" begrenzt die
   Schlaggroesse automatisch, und der Erz-Abbau schickt echte Schlaege auf die Erzstellen
   (game.dig), damit alle das Loch sehen.
   1.5.34: Geld in die gemeinsame Kasse. Im Koop gibt es nur EINE Kasse (die des Hosts):
   als Host fuellt "Kasse +100 Mio" sie sofort fuer die ganze Crew, als Gast geht nur der
   Crew-Befehl des Spiels (1000 alle 5 s, mehr laesst der Host nicht zu).
   1.5.33: Rang-Waechter - prueft bei jedem Spielstart (und dann alle 2 Minuten) die
   Steam-Rangliste "Abschlusstag" und holt Platz 1 automatisch zurueck: ist der Beste
   der anderen auf Tag N, wird Tag N-1 eingetragen (mindestens Tag 1). Schalter und
   Stand stehen im Reiter "Rangliste".
   1.5.32: Schrift repariert - das Spiel liest index.html als Windows-1252 (das
   <meta charset="utf-8"> steht erst nach diesem Skript). bauen.py schreibt den
   Cheat jetzt als reines ASCII (\u00fc statt ü), dadurch stimmen die Umlaute.
   1.5.31: Tasten selbst belegen - jede Aktion auf jede Taste, dazu eine Kombi-Taste,
   die mehrere Aktionen nacheinander ausfuehrt. Neu im Koop: "Alle rauswerfen" (nur
   Host, ueber die echte Kick-Bruecke des Spiels naCoop.kick) und "Alle wieder zulassen".
   1.5.18: Werkzeug-Reichweite, Radius und Wucht einstellbar (Laser/Plasma reichen
   ueber die ganze Karte, ein Schlag raeumt riesige Brocken weg) + Sammelknopf
   "Hacker-Modus" fuer den Koop. Als Host gilt der Abbau fuer alle in der Lobby.
   1.5.17: Neue Sektion "Laderaum": unbegrenzter Rucksack (Laderaum im Lander) und
   unbegrenzter Schiffsladeraum - Groesse einstellbar, gilt fuer jeden neuen Run.
   1.5.14: F9 setzt Tag 5 + Sieg (Platz 1, deutlich unauffaelliger).
   1.5.13: F9 setzt Tag 5 + Sieg (Platz 1, etwas unauffaelliger als Tag 1).
   1.5.12: Rueckmeldung erscheint jetzt als Einblendung oben in der Mitte - auch bei
   geschlossenem Menue. F8/F9/F10 melden also sichtbar, was passiert ist (oder warum nicht).
   Ausserdem laesst sich der Cheat mit dieser Fassung ueber eine aeltere installieren
   (der Patcher raeumt die alte Fassung vorher weg).
   1.5.9: Klicks werden auf Fenster-Ebene abgefangen und ans Menue weitergeleitet.
   1.5.8: Maus-Fang des Spiels (Pointer Lock) wird abgeschaltet, solange das Menue
   offen ist - vorher gingen Klicks im Hub am Menue vorbei ins Spiel.
   1.5.7: Panel nimmt wieder Klicks an (pointer-events), bleibt im Vordergrund und
   hat Tastenkuerzel: F9 = Tag 10 + Sieg, F10 = Tag 1 + Sieg, F8 = Sieg jetzt, F4 = alles geben.
  1.5.20: F9 und neuer Knopf setzen Tag 10 + Sieg (auf Wunsch: "in 10 Tagen geschafft").
   Knopf "AUF PLATZ 1 (Tag 5 + Sieg)".
   1.5.6: Ein-Klick-Knopf "Auf Platz 1" (Tag 1 + Sieg) in der Sektion Tag & Rangliste.
   1.5.5: Neue Sektion "Tag & Rangliste" - Tag setzen und "Sieg jetzt".
   1.5.2: Als Gast laufen Kaeufe/Verkaeufe jetzt auf dem eigenen Spielstand
   (der Coop-Befehl geht nicht mehr an den Host). Die gemeinsame Kasse der
   anderen bleibt dadurch unberuehrt.
   Entf = Menue auf/zu. Wird vom Patcher als Inline-Skript in index.html eingebaut.
   Haken im Spielcode (vom Patcher gesetzt):
     globalThis.__naGame  = Spielobjekt (State, coop, changed() ...)
     globalThis.__naApi   = Listen (Skills, Upgrades, Erze ...)
     globalThis.__naMul(t)  -> Preisfaktor fuer Erz t
     globalThis.__naFree(g) -> true = Kauf kostet nichts */
(function () {
  'use strict';
  if (globalThis.__naCheatLoaded) return;
  globalThis.__naCheatLoaded = true;

  var KEY = 'na-cheat-v1';
  var S = { pct: {}, blast: {}, drohnen: {}, sprayTurbo: false, luft: false, laderaum: false, laderaumGroesse: 1000000, reichweite: false, reichFaktor: 100, radiusFaktor: 4, wuchtFaktor: 5, free: false, inf: false, infAmount: 100000000, blockAch: true, lokal: true, walletAll: false, wache: true, wacheSek: 120, gastHalt: false, koopWerk: true, koopWeite: 170, koopRadius: 14, koopWucht: 60 };
  try { var saved = JSON.parse(localStorage.getItem(KEY) || '{}'); for (var k in saved) S[k] = saved[k]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  var used = false; // in dieser Sitzung schon gecheatet?
  var NA_VER = '1.5.53';   // wird bei jedem Release mitgezogen (steht in der Titelzeile)

  function game() { return globalThis.__naGame || null; }
  function api() { return globalThis.__naApi || {}; }
  function get(fn) { try { return fn(); } catch (e) { return undefined; } }
  function online(g) {
    g = g || game();
    if (!g) return false;
    var c = get(function () { return g.coop; });
    if (!c) return false;
    return !!(get(function () { return c.hosting; }) || get(function () { return c.client; }));
  }
  function active() { var g = game(); return !!(g && g.state); }
  function istGast() { var g = game(); return !!(g && g.coop && get(function () { return g.coop.client; })); }

  // ---- Koop: als Gast alles auf dem eigenen Spielstand ausfuehren ----
  // Im Koop schickt das Spiel Kaeufe/Verkaeufe als Befehl an den Host, dort wird
  // gegen dessen Geld gebucht. Hier haengen wir uns davor: bei aktivem Cheat und
  // Gast-Rolle laeuft der echte (lokale) Befehl direkt - auf deinem Spielstand.
  var lokalW = {}; // gemerkte Original-Methoden des Spielobjekts
  // Kaeufe: immer lokal (dein Geld, die Kasse der anderen bleibt voll)
  var KAUF = { buyTool: 1, buyToolUp: 1, buyCharges: 1, buyChargeKit: 1, buyGear: 1, buyChargeUp: 1, buyGunUp: 1, buyDrone: 1, buyDroneUp: 1, buySupply: 1, buySkill: 1, openSlot: 1, buyModule: 1 };
  // Verkaeufe: gehen an den Host, damit die gemeinsame Kasse waechst - nur wenn der Host
  // dich ohnehin nicht lassen wuerde, laufen sie bei dir (dann bekommt die Crew nichts).
  var VERKAUF = { sell: 1, sellAll: 1, sellTool: 1, sellModule: 1 };
  function lokalPatch() {
    var g = game(), cmd = g && g.coop && g.coop.commands;
    if (!cmd || !cmd.defs || !cmd.real || typeof cmd.real.get !== 'function') return;
    Object.keys(cmd.defs).forEach(function (n) {
      var d = cmd.defs[n];
      if (!d || !d.spends || lokalW[n]) return;
      var orig = g[n], echt = cmd.real.get(n);
      if (typeof orig !== 'function' || typeof echt !== 'function') return;
      lokalW[n] = orig;
      g[n] = function () {
        if (S.lokal !== false && anyCheatOn() && istGast()) {
          var beiMir = !!KAUF[n];
          if (VERKAUF[n]) {
            // Verkauf lieber an die gemeinsame Kasse - ausser der Host laesst mich nicht
            var c2 = g.coop && g.coop.commands;
            beiMir = !!(c2 && c2.maySpend === false);
          }
          if (beiMir) {
            try { used = true; return echt.apply(g, arguments); } catch (e) { try { console.warn('[nacheat] lokal:', n, e); } catch (e2) {} }
          }
        }
        return lokalW[n].apply(g, arguments);
      };
    });
  }
  function anyCheatOn() {
    if (S.free || S.inf || S.sprayTurbo || S.luft || S.laderaum || S.reichweite || S.gastHalt) return true;
    for (var k in S.pct) if (S.pct[k]) return true;
    for (var dn in S.drohnen) if (S.drohnen[dn] > 0) return true;
    for (var b in S.blast) if (S.blast[b] && (S.blast[b].r > 1 || S.blast[b].p > 1)) return true;
    return false;
  }

  // ---- Haken, die der Spielcode aufruft ----
  globalThis.__naMul = function (t) {
    if (!active()) return 1;
    var p = S.pct[t];
    if (!p) return 1;
    return Math.max(0, 1 + p / 100);
  };
  // Schiffswaffen: Faktor fuer Loch-Radius (r) und Durchschlagskraft (p), pro Waffe
  var EINS = { r: 1, p: 1 };
  globalThis.__naBlast = function (id) {
    var b = S.blast[id];
    if (!b || !active()) return EINS;
    return { r: Math.max(1, Math.min(1000, Number(b.r) || 1)), p: Math.max(1, Math.min(100, Number(b.p) || 1)) };
  };
  // Drohnen: feste Anzahl pro Sorte (0 = normal wie im Spiel)
  var MAX_DROHNEN = 500;
  globalThis.__naDrones = function (kind, normal) {
    var n = Math.floor(Number(S.drohnen[kind]) || 0);
    if (n <= 0 || !active()) return normal;
    return Math.min(MAX_DROHNEN, n);
  };
  // Werkzeug: Reichweite, Radius (Lochgroesse) und Wucht (welche Haerte bricht) skalieren.
  // Der Haken sitzt auf dem Werkzeug-Lookup im Spiel - jede Abfrage laeuft darueber,
  // also wirkt es ueberall (Zielen, Strahl, Trefferpunkt, Schlag, Koop-Pruefung).
  var TOOL_ORIG = {};
  globalThis.__naTool = function (d) {
    if (!d || typeof d.id !== 'string') return d;
    var o = TOOL_ORIG[d.id];
    if (!o) { o = TOOL_ORIG[d.id] = { reach: d.reach, radius: d.radius, power: d.power }; }
    var an = !!S.reichweite && active();
    var rf = an ? Math.max(1, Math.min(1000, Math.round(Number(S.reichFaktor) || 1))) : 1;
    var af = an ? Math.max(1, Math.min(20, Math.round(Number(S.radiusFaktor) || 1))) : 1;
    var wf = an ? Math.max(1, Math.min(50, Math.round(Number(S.wuchtFaktor) || 1))) : 1;
    if (typeof o.reach === 'number') d.reach = o.reach * rf;
    if (typeof o.radius === 'number') d.radius = o.radius * af;
    if (typeof o.power === 'number') d.power = o.power * wf;
    // Koop-sicher: der Host prueft jeden Schlag eines Gastes (fair(): Radius hoechstens 14,
    // Durchschlag hoechstens 60, Trefferpunkt hoechstens 170 m entfernt). Alles darueber
    // lehnt er still ab - dann sieht die Crew kein Loch. Darum hier begrenzen.
    // 1.5.48: Die Grenzen sind einstellbar (S.koopWeite/koopRadius/koopWucht) und es gibt
    // zusaetzlich die Reichweite: nur so weit, wie der Host den Trefferpunkt annimmt.
    if (an && istGast() && (S.koopWerk !== false || S.koopSicher !== false)) {
      var kW = S.koopWerk !== false;
      var gR = kW ? Math.max(1, Math.min(14, Math.round(Number(S.koopRadius) || 14))) : 14;
      var gP = kW ? Math.max(1, Math.min(60, Math.round(Number(S.koopWucht) || 60))) : 60;
      var gW = kW ? Math.max(1, Math.min(170, Math.round(Number(S.koopWeite) || 170))) : 170;
      if (typeof d.radius === 'number') d.radius = Math.min(d.radius, gR);
      if (typeof d.power === 'number') d.power = Math.min(d.power, gP);
      if (typeof d.reach === 'number') d.reach = Math.min(d.reach, gW);
    }
    if (an) used = true;
    return d;
  };
  globalThis.__naFree = function (g) {
    if (!S.free) return false;
    // 1.5.1: Gratis-Kaufen geht jetzt auch im Koop
    used = true;
    return true;
  };

  // ---- Kasse fuer alle offen (nur als Host) ----
  // Das Spiel stellt bei offener Lobby die Kassen-Policy automatisch auf "Freunde".
  // Als Host setzen wir sie hier dauerhaft auf "all" - dann darf jeder einkaufen.
  function kasseAlle() {
    var g = game(), c = g && g.coop;
    if (!c || !get(function () { return c.hosting; })) return;
    var cmd = c.commands;
    if (!cmd || cmd.policy === 'all') return;
    try { c.setWallet('all'); } catch (e) { try { cmd.policy = 'all'; } catch (e2) {} }
  }

  // ---- Einblendung: zeigt Meldungen auch bei geschlossenem Menue ----
  var tocTimer = null;
  function toast(txt, gut) {
    try {
      var t = document.getElementById('nacheat-toast');
      if (!t) {
        t = document.createElement('div');
        t.id = 'nacheat-toast';
        t.style.cssText = 'position:fixed;top:2vh;left:50%;transform:translateX(-50%);z-index:2147483647;max-width:min(680px,92vw);' +
          'background:rgba(12,16,24,.97);border:1px solid #3b82f6;border-radius:10px;padding:10px 16px;font:15px/1.35 system-ui,Segoe UI,sans-serif;' +
          'color:#e8eef7;box-shadow:0 8px 30px rgba(0,0,0,.6);text-align:center;pointer-events:none';
        document.body.appendChild(t);
      }
      t.style.color = gut === false ? '#fca5a5' : '#86efac';
      t.textContent = txt;
      t.hidden = false;
      if (tocTimer) clearTimeout(tocTimer);
      tocTimer = setTimeout(function () { t.hidden = true; }, 7000);
    } catch (e) {}
  }

  // ---- Hilfen ----
  function fmt(n) { n = Math.floor(Number(n) || 0); return n.toLocaleString('de-DE'); }
  function list(x) { if (!x) return []; if (Array.isArray(x)) return x; return Object.keys(x).map(function (k) { return x[k]; }); }
  function nameOf(d) { var n = get(function () { return d.name; }); return (typeof n === 'string' && n) ? n : d.id; }
  function apply(statsToo) {
    var g = game(); if (!g) return;
    used = true;
    if (statsToo && typeof g.shiftStats === 'function') { try { g.stats = g.shiftStats(); } catch (e) {} }
    try { g.changed(); } catch (e) { try { g.refreshHub && g.refreshHub(); } catch (e2) {} }
    render();
  }
  var LABELS = {
    luck: 'Glück', power: 'Schlagkraft', rate: 'Tempo', radius: 'Radius', air: 'Luft', cargo: 'Ladung',
    yield: 'Ausbeute', buyers: 'Händler', legs: 'Beine', jet: 'Jetpack', tether: 'Seil', scan: 'Scanner',
    lamp: 'Lampe', compact: 'Verdichter', caliber: 'Kaliber', hold: 'Magazin', blast: 'Sprengkraft', stock: 'Vorrat'
  };
  function label(d) { var n = nameOf(d); return (n === d.id && LABELS[d.id]) ? LABELS[d.id] : n; }

  // ---- Oberflaeche ----
  // 1.5.27: echtes Fenster mit Reitern (Tabs), verschiebbar, in der Groesse aenderbar.
  // Die Schrift wird im Panel selbst gesetzt (der <style> haengt IM Panel, dadurch steht er
  // im Dokument hinter allen Spiel-Styles und gewinnt) - die Spiel-Schrift kennt keine Umlaute.
  var css = '' +
    '#nacheat{position:fixed;top:3.5vh;right:2vw;z-index:2147483647;pointer-events:auto !important;' +
    'background:linear-gradient(180deg,#121c2b,#0a111a);color:#e9eff8;' +
    'border:1px solid #2c4567;border-radius:16px;box-shadow:0 24px 70px rgba(0,0,0,.75);' +
    'display:flex;flex-direction:column;overflow:hidden;user-select:none;' +
    'font:14px/1.5 system-ui,Segoe UI,sans-serif;min-width:360px;min-height:240px}' +
    '#nacheat[hidden]{display:none}' +
    '#nacheat .nahead{display:flex;align-items:center;gap:9px;padding:11px 13px;cursor:move;flex:0 0 auto;' +
    'background:linear-gradient(180deg,#20334d,#16253a);border-bottom:1px solid #2c4567}' +
    '#nacheat .nahead .logo{width:28px;height:28px;border-radius:9px;flex:0 0 auto;display:flex;align-items:center;' +
    'justify-content:center;font-weight:800;font-size:12px;letter-spacing:.5px;color:#06121f;' +
    'background:linear-gradient(140deg,#3b82f6,#22d3ee)}' +
    '#nacheat .nahead .titel{flex:1;min-width:0;font-weight:700;font-size:1.04em;color:#eff6ff;' +
    'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:.2px}' +
    '#nacheat .nahead .ver{flex:0 0 auto;font-size:.72em;color:#8fb3d9;background:#0e1a29;border:1px solid #24374f;' +
    'border-radius:7px;padding:2px 7px;font-variant-numeric:tabular-nums}' +
    '#nacheat .nahead button{width:34px;min-height:34px;padding:0;display:flex;align-items:center;justify-content:center;' +
    'border-radius:10px;font-size:.95em}' +
    '#nacheat .natabs{display:flex;gap:6px;padding:9px 11px;background:#0b1420;border-bottom:1px solid #1e2f45;' +
    'flex:0 0 auto;overflow-x:auto;overflow-y:hidden;scrollbar-width:thin;scrollbar-color:#2b4564 transparent}' +
    '#nacheat .natabs::-webkit-scrollbar{height:7px}#nacheat .natabs::-webkit-scrollbar-thumb{background:#2b4564;border-radius:4px}' +
    '#nacheat .natabs button{flex:0 0 auto;min-height:36px;padding:6px 15px;border-radius:10px;font-weight:600;font-size:.93em;' +
    'background:#16253a;color:#a9c3e0;border:1px solid #23384f}' +
    '#nacheat .natabs button:hover{background:#20364f;color:#fff}' +
    '#nacheat .natabs button.on{background:linear-gradient(180deg,#3a7bd5,#2a5ea8);color:#fff;border-color:#5a9aea;' +
    'box-shadow:0 4px 14px rgba(58,123,213,.35)}' +
    '#nacheat .nabody{flex:1 1 auto;overflow:auto;padding:12px 14px 22px;scrollbar-width:thin;scrollbar-color:#2b4564 transparent}' +
    '#nacheat .nabody::-webkit-scrollbar{width:10px}#nacheat .nabody::-webkit-scrollbar-track{background:transparent}' +
    '#nacheat .nabody::-webkit-scrollbar-thumb{background:#2b4564;border-radius:5px;border:2px solid #0b1119}' +
    '#nacheat .napane[hidden]{display:none}' +
    '#nacheat .sec{background:linear-gradient(180deg,rgba(23,35,52,.95),rgba(14,23,35,.95));border:1px solid #22344b;' +
    'border-radius:13px;margin:0 0 12px;overflow:hidden}' +
    '#nacheat .sec>h3{margin:0;display:flex;align-items:center;gap:9px;padding:12px 14px;font-size:.97em;font-weight:650;' +
    'color:#d3e7ff;cursor:pointer;background:rgba(38,58,84,.35);border-bottom:1px solid #1d2d41}' +
    '#nacheat .sec>h3:hover{background:rgba(57,84,116,.45)}' +
    '#nacheat .sec>h3.zu{border-bottom:0}' +
    '#nacheat .sec>h3 .kar{flex:0 0 auto;width:.9em;color:#6ea8e8;font-size:.95em;transition:transform .12s}' +
    '#nacheat .sec>h3 .kar.zu{transform:rotate(-90deg)}' +
    '#nacheat .sec .scb{padding:10px 14px 14px}' +
    '#nacheat .sec .scb[hidden]{display:none}' +
    '#nacheat .nagrip{position:absolute;right:0;bottom:0;width:18px;height:18px;cursor:nwse-resize;' +
    'background:linear-gradient(135deg,transparent 45%,#3f668f 45%,#3f668f 55%,transparent 55%,transparent 70%,#3f668f 70%,#3f668f 80%,transparent 80%)}' +
    '#nacheat .sub{color:#93a9c2;font-size:.86em;margin:8px 0 4px;line-height:1.5}' +
    '#nacheat .kopf{margin:13px 0 5px;padding-bottom:3px;font-weight:700;font-size:.9em;color:#bcd9ff;border-bottom:1px solid #22344b}' +
    '#nacheat .meld{font-family:ui-monospace,Consolas,"Cascadia Mono",monospace !important;font-size:.85em;line-height:1.6;color:#dbe8f7;padding:1px 0;border-bottom:1px dashed #16243a;word-break:break-word}' +
    '#nacheat .row{display:flex;align-items:center;gap:8px;margin:9px 0;flex-wrap:wrap}' +
    '#nacheat .row .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#cfddee}' +
    '#nacheat button{background:linear-gradient(180deg,#24405f,#1b3149);color:#eaf3ff;border:1px solid #33547a;' +
    'border-radius:10px;padding:8px 13px;min-height:38px;cursor:pointer;font:inherit;font-size:.93em;font-weight:600;' +
    'transition:background .12s,border-color .12s,transform .06s}' +
    '#nacheat button:hover{background:linear-gradient(180deg,#2d5480,#22405f);border-color:#4478a8}' +
    '#nacheat button:active{transform:translateY(1px)}' +
    '#nacheat button.pri{background:linear-gradient(180deg,#3b82f6,#2456a6);border-color:#5f9bf5;color:#fff;' +
    'box-shadow:0 6px 18px rgba(59,130,246,.28)}' +
    '#nacheat button.pri:hover{background:linear-gradient(180deg,#4b8ef8,#2f66bf)}' +
    '#nacheat button.red{background:linear-gradient(180deg,#a33030,#7a2323);border-color:#c04a4a}' +
    '#nacheat button.red:hover{background:linear-gradient(180deg,#bb3a3a,#8e2a2a)}' +
    '#nacheat input[type=number]{width:106px;background:#0b1725;color:#eaf3ff;border:1px solid #2c4056;border-radius:9px;' +
    'padding:7px 9px;font:inherit;min-height:38px}' +
    '#nacheat input[type=number]:focus,#nacheat input[type=text]:focus{outline:none;border-color:#5a9aea;box-shadow:0 0 0 2px rgba(90,154,234,.2)}' +
    '#nacheat input[type=range]{flex:1.3;min-width:90px;height:26px;accent-color:#3b82f6}' +
    '#nacheat input[type=text]{width:140px;background:#0b1725;color:#eaf3ff;border:1px solid #2c4056;border-radius:9px;' +
    'padding:7px 9px;font:inherit;min-height:38px}' +
    '#nacheat .pct{min-width:70px;text-align:right;font-variant-numeric:tabular-nums;color:#8fd4ff}' +
    '#nacheat .lv{min-width:82px;text-align:center;font-variant-numeric:tabular-nums;background:#0b1725;' +
    'border:1px solid #24384f;border-radius:9px;padding:6px 8px;font-size:.9em;color:#a8e6ff}' +
    '#nacheat label.tg{display:flex;gap:11px;align-items:flex-start;margin:11px 0;cursor:pointer;line-height:1.45}' +
    '#nacheat input[type=checkbox]{-webkit-appearance:none;appearance:none;flex:0 0 auto;width:46px;height:26px;' +
    'border-radius:999px;border:1px solid #3a5170;background-color:#2a3b52;cursor:pointer;margin:0;' +
    'background-image:radial-gradient(circle,#9fb3c8 0 8px,transparent 8.5px);background-repeat:no-repeat;' +
    'background-position:4px 50%;background-size:18px 18px;transition:background-color .15s,background-position .15s}' +
    '#nacheat input[type=checkbox]:checked{background-color:#1f6feb;border-color:#5a9aea;' +
    'background-image:radial-gradient(circle,#fff 0 8px,transparent 8.5px);background-position:24px 50%}' +
    '#nacheat .warn{background:rgba(120,32,32,.55);border:1px solid #8d3535;padding:10px 12px;border-radius:11px;' +
    'margin:8px 0;font-size:.9em;line-height:1.5}' +
    '#nacheat .ok{color:#86efac}' +
    '#nacheat .chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 4px}' +
    '#nacheat .chip{font-size:.82em;padding:4px 10px;border-radius:999px;background:#172a3f;border:1px solid #2b4a69;color:#a8c8e8}' +
    '#nacheat .chip.an{background:rgba(31,111,235,.22);border-color:#3f7fd0;color:#bcdcff}' +
    '#nacheat .diag{color:#82a0bd;font-size:.78em;padding:6px 13px;background:#08111a;flex:0 0 auto;' +
    'border-bottom:1px solid #16243a;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;line-height:1.5}' +
    '#nacheat,#nacheat *{font-family:"Segoe UI Variable Text","Segoe UI",Tahoma,"Noto Sans",system-ui,sans-serif !important;' +
    'font-feature-settings:"liga" 1,"calt" 1;text-rendering:optimizeLegibility}' +
    '#nacheat .kb{margin-left:8px;padding:2px 8px;border-radius:9px;font-size:.7em;font-weight:700;letter-spacing:.02em;vertical-align:2px;border:1px solid #2b4564;background:#12202f;color:#8fb6d8}' +
    '#nacheat .kb.ok{background:#14351f;border-color:#2c6b3d;color:#8ce6a4}' +
    '#nacheat .kb.teil{background:#3a2f12;border-color:#7a6320;color:#f0cf7a}' +
    '#nacheat .kb.nein{background:#3a1616;border-color:#7a2a2a;color:#f0a0a0}' +
    '#nacheat .nahin{margin:0 0 9px;padding:7px 10px;border-radius:8px;background:#3a1616;border:1px solid #7a2a2a;color:#f0b0b0;font-size:.86em}' +
    '#nacheat button,#nacheat .pct,#nacheat .lv{font-variant-numeric:tabular-nums}';
  var panel = null;
  var NA_MELD = '', NA_MELD_GUT = true; // letzte Meldung ueberlebt das Neuzeichnen

  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) for (var a in attrs) {
      if (a === 'text') e.textContent = attrs[a];
      else if (a.slice(0, 2) === 'on') e.addEventListener(a.slice(2), attrs[a]);
      else e.setAttribute(a, attrs[a]);
    }
    (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }
  // ---- Reiter (Tabs) -------------------------------------------------------
  // Jede Sektion gehoert zu genau einem Reiter. Reihenfolge hier = Reihenfolge im Menue.
  var TABS = [
    ['start', 'Start', ['status', 'alles', 'geld', 'leben']],
    ['abbau', 'Abbau', ['erz', 'seil', 'werkzeug', 'laderaum', 'hacker']],
    ['handel', 'Handel', ['preise']],
    ['ups', 'Upgrades', ['skills', 'toolUps', 'gunUps', 'chargeUps', 'waffen', 'drohnen']],
    ['koop', 'Koop', ['koop', 'gast', 'crewNach', 'koopTele', 'raus', 'stimmen', 'koopSchlag', 'koopVer']],
    ['rank', 'Rangliste', ['tag', 'rangAlle', 'rangWerKurz']],
    ['wer', 'Wer ist wer', ['rangWer', 'rangVergleich', 'rangSuche']],
    ['mehr', 'Mehr', ['tasten', 'kombi', 'putzen', 'frei', 'erfolge']]
  ];
  var SEC_ZU = {};
  TABS.forEach(function (t) { t[2].forEach(function (id) { SEC_ZU[id] = t[0]; }); });
  var TABBOX = null;

  // ---- Koop-Kennzeichnung je Sektion (1.5.38) -----------------------------
  // Sagt ehrlich, was im Koop wirklich ankommt: 'beide' = wirkt als Host fuer die
  // Crew und als Gast bei dir, 'lokal' = nur dein eigenes Spiel, 'host' = nur der
  // Host, 'solo' = nur ohne Koop sinnvoll. Offline ist alles erlaubt - dann bleibt
  // die Plakette neutral.
  var KOOP_ART = {
    status: 'beide', alles: 'lokal', geld: 'host', leben: 'beide', laderaum: 'beide',
    seil: 'beide', erz: 'beide', werkzeug: 'beide', hacker: 'beide', preise: 'lokal',
    waffen: 'beide', drohnen: 'beide', skills: 'beide', toolUps: 'beide',
    gunUps: 'beide', chargeUps: 'beide', koop: 'beide', gast: 'lokal', stimmen: 'beide',
    koopSchlag: 'beide', crewNach: 'beide', raus: 'host', tag: 'host', rangAlle: 'lokal',
    tasten: 'beide', kombi: 'beide', putzen: 'host', frei: 'lokal', erfolge: 'lokal',
    rangWer: 'lokal', rangWerKurz: 'lokal', rangVergleich: 'lokal', rangSuche: 'lokal'
  };
  var KOOP_TXT = {
    beide: 'Im Koop wirksam: als Host fuer die ganze Crew, als Gast bei dir selbst.',
    lokal: 'Im Koop wirkt das nur auf deinem eigenen Spiel - die anderen sehen es nicht.',
    host: 'Im Koop nur als Host wirksam. Als Gast passiert nichts.',
    solo: 'Nur ohne Koop sinnvoll.'
  };
  var KOOP_KURZ = { beide: 'Koop ok', lokal: 'nur du', host: 'nur Host', solo: 'nur Solo' };

  function section(id, title, body) {
    var box = TABBOX ? TABBOX[SEC_ZU[id] || 'mehr'] : null;
    // 1.5.37: jede Sektion ist eine Karte; die Titelzeile klappt sie ein und aus.
    // Der Zustand steht in S.zu und bleibt so auch nach dem Neuzeichnen/Neustart.
    var zu = !!(S.zu && S.zu[id]);
    var inhalt = el('div', { class: 'scb' }, body);
    if (zu) inhalt.hidden = true;
    var kar = el('span', { class: 'kar' + (zu ? ' zu' : ''), text: '\u25BE' });
    var art = KOOP_ART[id] || 'lokal';
    var kbKlasse = 'kb';
    if (online()) kbKlasse += (art === 'beide' ? ' ok' : ' nein');
    else if (art !== 'beide') kbKlasse += ' teil';
    var kb = el('span', { class: kbKlasse, text: KOOP_KURZ[art] || 'nur du', title: KOOP_TXT[art] || '' });
    var kopf = el('h3', { class: zu ? 'zu' : '', title: 'ein-/ausklappen' }, [kar, el('span', { text: title }), kb]);
    if (istGast() && art === 'host') {
      inhalt.insertBefore(el('div', { class: 'nahin', text: 'Als Gast ohne Wirkung: das darf nur der Host.' }), inhalt.firstChild);
    }
    if (istGast() && art === 'lokal') {
      inhalt.insertBefore(el('div', { class: 'nahin', text: 'Wirkt im Koop nur bei dir selbst - die Crew sieht davon nichts.' }), inhalt.firstChild);
    }
    kopf.addEventListener('click', function () {
      if (!S.zu) S.zu = {};
      if (S.zu[id]) delete S.zu[id]; else S.zu[id] = 1;
      save();
      inhalt.hidden = !!S.zu[id];
      kar.classList.toggle('zu', !!S.zu[id]);
      kopf.classList.toggle('zu', !!S.zu[id]);
    });
    var d = el('div', { class: 'sec', 'data-sec': id }, [kopf, inhalt]);
    if (box) box.appendChild(d);
    // Kommentar-Knoten zurueckgeben: die Aufrufe haengen das Ergebnis an das Panel,
    // ein Kommentar stoert dort nicht.
    return document.createComment('sec:' + id);
  }

  function tabWahl(id) {
    if (!TABS.some(function (t) { return t[0] === id; })) id = 'start';
    S.tab = id; save();
    if (!panel) return;
    var i, bs = panel.querySelectorAll('.natabs button');
    for (i = 0; i < bs.length; i++) bs[i].classList.toggle('on', bs[i].getAttribute('data-tab') === id);
    var pn = panel.querySelectorAll('.napane');
    for (i = 0; i < pn.length; i++) pn[i].hidden = pn[i].getAttribute('data-tab') !== id;
    // 1.5.50: Reiter frisch laden, sobald er geoeffnet wird - nicht erst nach 30 s
    if (id === 'wer') {
      WER_TICK = 0;
      setTimeout(function () { try { werLaden(true); } catch (e) {} }, 80);
    }
  }

  // ---- Groesse und Lage des Fensters ---------------------------------------
  function ui() {
    if (!S.ui || typeof S.ui !== 'object') S.ui = { sk: 1, x: null, y: null, w: null, h: null };
    if (typeof S.ui.sk !== 'number' || !isFinite(S.ui.sk) || S.ui.sk <= 0) S.ui.sk = 1;
    return S.ui;
  }
  function uiAnwenden() {
    if (!panel) return;
    var u = ui();
    var sk = Math.max(0.75, Math.min(2, Number(u.sk) || 1));
    panel.style.fontSize = (14 * sk).toFixed(1) + 'px';
    panel.style.width = Math.round(u.w ? u.w : 660 * sk) + 'px';
    panel.style.height = Math.round(u.h ? u.h : 600 * sk) + 'px';
    if (u.x !== null && u.x !== undefined && u.y !== null && u.y !== undefined) {
      panel.style.left = Math.round(u.x) + 'px';
      panel.style.top = Math.round(u.y) + 'px';
      panel.style.right = 'auto';
    }
    // nie ganz aus dem Fenster rutschen
    try {
      var r = panel.getBoundingClientRect();
      if (r.left < 0) { u.x = 0; panel.style.left = '0px'; panel.style.right = 'auto'; }
      if (r.top < 0) { u.y = 0; panel.style.top = '0px'; panel.style.right = 'auto'; }
      if (r.right > window.innerWidth) {
        var nx = Math.max(0, window.innerWidth - r.width);
        u.x = nx; panel.style.left = nx + 'px'; panel.style.right = 'auto';
      }
      if (r.bottom > window.innerHeight) {
        var ny = Math.max(0, window.innerHeight - r.height);
        u.y = ny; panel.style.top = ny + 'px'; panel.style.right = 'auto';
      }
    } catch (e) {}
  }
  function uiSkala(d) {
    var u = ui();
    u.sk = Math.max(0.75, Math.min(2, Math.round(((Number(u.sk) || 1) + d) * 100) / 100));
    u.w = null; u.h = null;   // Groesse wieder am Massstab ausrichten
    save(); uiAnwenden();
  }

  function levelRow(d, getObj, statsToo) {
    var obj = getObj(); if (!obj) return null;
    var max = Number(d.max); if (!isFinite(max)) max = 99;
    var cur = Number(obj[d.id]) || 0;
    function set(v) { var o = getObj(); if (!o) return; o[d.id] = Math.max(0, Math.min(max, Math.round(v))); apply(statsToo); }
    return el('div', { class: 'row' }, [
      el('span', { class: 'nm', text: label(d), title: d.id }),
      el('button', { text: '0', onclick: function () { set(0); } }),
      el('button', { text: '−', onclick: function () { set((Number(getObj()[d.id]) || 0) - 1); } }),
      el('span', { class: 'lv', text: cur + ' / ' + max }),
      el('button', { text: '+', onclick: function () { set((Number(getObj()[d.id]) || 0) + 1); } }),
      el('button', { text: 'Max', onclick: function () { set(max); } })
    ]);
  }

  // Diagnose: was meldet die Steam-Bruecke (Rangliste)?
  function steamLage() {
    try {
      var n = globalThis.naSteam, b = n && n.boards;
      if (!b) return '  |  Steam: keine Brücke';
      var st = typeof b.status === 'function' ? b.status() : null;
      var teile = ['Steam-Rangliste: ' + (st && st.writes ? 'schreibbar' : 'gesperrt (nicht angemeldet?)')];
      if (st && st.account) teile.push('Konto …' + String(st.account).slice(-6));
      return '  |  ' + teile.join(', ');
    } catch (e) { return '  |  Steam: Fehler'; }
  }

  // ---- Steam-Rangliste direkt schreiben (Bruecke naSteam im Spiel) ----
  // Bisher lief der Eintrag nur ueber testWin() -> finish(). Das schreibt aber nur, wenn
  // ending===0 ist, nicht "post", nicht "relaxed" und Steam Schreibrecht meldet. Darum
  // schreiben wir den Wert direkt und nutzen testWin() nur noch fuer den Abspann.
  function steamBoards() {
    try {
      var w = (typeof globalThis !== 'undefined' ? globalThis : window);
      var n = w.naSteam;
      return n && n.boards && typeof n.boards.post === 'function' ? n.boards : null;
    } catch (e) { return null; }
  }
  function boardKennung(basis) {
    var s = game() && game().state, jahr = (s && s.year) || 1;
    return jahr > 1 ? basis + '_ng' + (jahr - 1) : basis;
  }

  // ---- Zeitraeume der Ranglisten: Heute / Woche / Monat / Gesamt --------------
  // 1.5.44: Das Spiel fuehrt fuer JEDEN Zeitraum eine EIGENE Steam-Bestenliste. Der
  // Name ist  <board>@< today|week|month >.<zeitfenster>  (bei "Gesamt" einfach <board>).
  // Zeitfenster = Tag seit 1970, Woche (Montag) oder Monat. Darum zeigt "Heute" ganz
  // andere Spieler als "Gesamt": Wer in "Gesamt" Platz 1 hat, ist in der Tagesliste
  // deshalb noch lange nicht oben - und umgekehrt. Genau das war der Grund, warum
  // "Wer ist Platz 1" falsch aussah: geschrieben wurde nur in "Gesamt".
  // (Nachgebaut aus dem Spielcode: periodKey() in src/boards.ts.)
  var ZEITRAEUME = [
    { id: 'all', name: 'Gesamt' },
    { id: 'today', name: 'Heute' },
    { id: 'week', name: 'Woche' },
    { id: 'month', name: 'Monat' }
  ];
  function zeitraumSchluessel(basis, zeitraum, at) {
    if (!zeitraum || zeitraum === 'all') return basis;
    var ms = at || Date.now();
    var tag = Math.floor(ms / 864e5), idx = tag;
    if (zeitraum === 'week') idx = Math.floor((tag + 3) / 7);
    else if (zeitraum === 'month') { var d = new Date(ms); idx = (d.getUTCFullYear() - 1970) * 12 + d.getUTCMonth(); }
    return basis + '@' + zeitraum + '.' + idx;
  }
  function zeitraumName(id) {
    for (var i = 0; i < ZEITRAEUME.length; i++) if (ZEITRAEUME[i].id === id) return ZEITRAEUME[i].name;
    return String(id);
  }
  // In welche Zeitraeume soll geschrieben werden? (Schalter im Ranglisten-Reiter)
  function schreibZeitraeume() {
    var w = S.rangZeit;
    return (w === 'alle') ? ['all', 'today', 'week', 'month'] : ['all', 'today'];
  }
  // 1.5.51: Standard sind ALLE vier Zeitraeume. "Heute/Woche/Monat" sind eigene Listen,
  // die mit der Zeit leer laufen - wer nur "Gesamt" schreibt, faellt in der Tagesliste
  // nach Mitternacht raus und sieht dort wieder einen anderen auf Platz 1.
  function wacheZeitraeume() {
    var w = S.wacheZeit;
    return (w === 'kurz') ? ['all', 'today'] : ['all', 'today', 'week', 'month'];
  }
  function ranglisteSchreiben(ziel) {
    return new Promise(function (fertig) {
      var b = steamBoards();
      if (!b) { fertig({ ok: false, text: 'kein Zugriff auf die Steam-Rangliste (Bruecke fehlt)' }); return; }
      var st = null;
      try { st = typeof b.status === 'function' ? b.status() : null; } catch (e) {}
      if (!st) { fertig({ ok: false, text: 'Steam-Rangliste nicht verfuegbar (nicht angemeldet?)' }); return; }
      if (!st.writes) { fertig({ ok: false, text: 'Steam nimmt in dieser Sitzung keine Eintraege an (kein Schreibrecht)' }); return; }
      var s = game() && game().state, teile = [], gut = true;
      var jahr = (s && s.year) || 1;
      var liste = [{ id: 'days', wert: ziel, name: 'Abschlusstag (Jahr 1)' }];
      if (jahr > 1) liste.push({ id: boardKennung('days'), wert: ziel, name: 'Abschlusstag (Jahr ' + jahr + ')' });
      var crew = (s && s.crewMax) || 1;
      var crewBasis = crew >= 5 ? 'crew8' : crew >= 2 ? 'crew4' : null;
      if (crewBasis) {
        liste.push({ id: crewBasis, wert: ziel, name: 'Crew ' + (crew >= 5 ? '5-8' : '2-4') });
        if (jahr > 1) liste.push({ id: boardKennung(crewBasis), wert: ziel, name: 'Crew ' + (crew >= 5 ? '5-8' : '2-4') + ' (Jahr ' + jahr + ')' });
      }
      var zeit = s && s.play && Number(s.play.total);
      if (isFinite(zeit) && zeit >= 1800) liste.push({ id: boardKennung('time'), wert: Math.round(zeit), name: 'Spielzeit' });
      Promise.all(liste.map(function (a) {
        return Promise.resolve(b.post(a.id, a.wert)).then(function (ok) {
          teile.push(a.name + ' ' + (ok ? 'eingetragen' : 'abgelehnt'));
          if (!ok) gut = false;
        }).catch(function (e) {
          teile.push(a.name + ' Fehler: ' + (e && e.message ? e.message : e));
          gut = false;
        });
      })).then(function () {
        // Wichtig: ohne flush bleibt der Wert nur in der lokalen Warteschlange des Spiels
        // und ist nach einem Neustart weg. Darum nach dem Schreiben sofort an Steam senden.
        try { if (typeof b.flush === 'function') b.flush(); } catch (e) {}
        fertig({ ok: gut, text: teile.join(', '), board: b, kennung: 'days' });
      });
    });
  }
  function rangNachweis(info) {
    var b = info.board, id = info.kennung;
    if (!b || typeof b.top !== 'function' || !id) return Promise.resolve('');
    return Promise.resolve(b.top(id, 'world')).then(function (t) {
      if (!t) return ' (Gegenprobe nicht moeglich)';
      var oben = t.rows && t.rows.length ? t.rows[0] : null, meins = t.mine || (t.rows || []).filter(function (r) { return r.me; })[0] || null;
      var txt = [];
      if (oben) txt.push('Platz 1: ' + (oben.name || '?') + ' Tag ' + oben.score);
      if (meins) txt.push('ich: Platz ' + meins.rank + ' mit Tag ' + meins.score);
      else if (t.rows) txt.push('ich noch nicht in den Top-Zeilen');
      return ' | Rangliste: ' + txt.join(', ');
    }).catch(function () { return ' (Gegenprobe nicht moeglich)'; });
  }

  // ---- Beliebige Ranglisten-Werte direkt schreiben (Tage, Spielzeit, Schicht) ----
  // Grenzen genau wie im Spiel (src/boards.ts):
  //   days / crew4 / crew8: 1..90, aufsteigend  -> kleiner ist besser (Platz 1 = 1)
  //   time  (Spielzeit):    1800..3600000 s, aufsteigend -> KLEINER ist besser (Platz 1 = 1800)
  //   shift (Beste Schicht): 1..5000000 m3, absteigend -> mehr ist besser (Platz 1 = 5 Mio)
  //   snake / rocks:        1..10000000, absteigend -> mehr ist besser
  // Steam behaelt mit KEEP_BEST immer den besseren Wert. Ausserhalb der Grenzen lehnt
  // das Spiel den Eintrag still ab (scoreFits), darum wird hier vorher begrenzt.
  var BOARD_GRENZEN = {
    days: [1, 90], crew4: [1, 90], crew8: [1, 90],
    time: [1800, 36e5], shift: [1, 5e6], snake: [1, 1e7], rocks: [1, 1e7]
  };
  function grenzen(id, wert) {
    // Jahreslisten heissen shift_ng1, shift_ng2 ... - dort waechst das Maximum je Jahr um 1 Mio m3.
    var m = /_ng(\d+)$/.exec(String(id || ''));
    var jahr = m ? Number(m[1]) + 1 : 1;
    var basis = String(id || '').replace(/_ng\d+$/, '');
    var g = BOARD_GRENZEN[basis] || [1, 1e7];
    if (basis === 'shift') g = [1, 5000000 + (jahr - 1) * 1000000];
    var n = Math.round(Number(wert));
    if (!isFinite(n)) return null;
    return Math.max(g[0], Math.min(g[1], n));
  }
  function wertePosten(w) {
    return new Promise(function (fertig) {
      var b = steamBoards();
      if (!b) { fertig({ ok: false, text: 'kein Zugriff auf die Steam-Rangliste (Brücke fehlt)' }); return; }
      var st = null;
      try { st = typeof b.status === 'function' ? b.status() : null; } catch (e) {}
      if (!st) { fertig({ ok: false, text: 'Steam-Rangliste nicht verfügbar (nicht angemeldet?)' }); return; }
      if (!st.writes) { fertig({ ok: false, text: 'Steam nimmt in dieser Sitzung keine Einträge an (kein Schreibrecht)' }); return; }
      var s = game() && game().state, jahr = (s && s.year) || 1;
      var liste = [], zeitraeume = schreibZeitraeume();
      function dazu(basis, wert, name, einheit) {
        var n = grenzen(basis, wert);
        if (n === null) return;
        var ids = [{ id: basis, jahr: 1 }];
        if (jahr > 1) ids.push({ id: boardKennung(basis), jahr: jahr });
        ids.forEach(function (j) {
          zeitraeume.forEach(function (z) {
            liste.push({
              id: zeitraumSchluessel(j.id, z), wert: n, einheit: einheit, zeitraum: z, nurGesamt: z === 'all',
              name: name + (j.jahr > 1 ? ' (Jahr ' + j.jahr + ')' : '') + (z === 'all' ? '' : ' ' + zeitraumName(z))
            });
          });
        });
      }
      if (w.tage) dazu('days', w.tage, 'Abschlusstag', 'number');
      if (w.crew4) dazu('crew4', w.crew4, 'Crew 2-4', 'number');
      if (w.crew8) dazu('crew8', w.crew8, 'Crew 5-8', 'number');
      if (w.zeit) dazu('time', w.zeit, 'Spielzeit', 'seconds');
      if (w.schicht) dazu('shift', w.schicht, 'Beste Schicht', 'm3');
      if (w.snake) dazu('snake', w.snake, 'Snake', 'number');
      if (w.rocks) dazu('rocks', w.rocks, 'Rocks', 'number');
      if (!liste.length) { fertig({ ok: false, text: 'kein Wert gesetzt' }); return; }
      var teile = [], gut = true;
      Promise.all(liste.map(function (a) {
        return Promise.resolve(b.post(a.id, a.wert)).then(function (ok) {
          teile.push(a.name + ' ' + (ok ? 'eingetragen' : 'abgelehnt'));
          if (!ok) gut = false;
        }).catch(function (e) {
          teile.push(a.name + ' Fehler: ' + (e && e.message ? e.message : e));
          gut = false;
        });
      })).then(function () {
        try { if (typeof b.flush === 'function') b.flush(); } catch (e) {}
        fertig({ ok: gut, text: teile.join(', '), board: b, liste: liste });
      });
    });
  }
  // Gegenprobe: die echten Weltlisten fragen und Platz 1 zeigen.
  function nachweisAlle(liste) {
    var b = steamBoards();
    if (!b || typeof b.top !== 'function') return Promise.resolve('');
    var ids = [], gesehen = {};
    // Nur die Gesamt-Listen gegenpruefen - sonst waeren es dutzende Zeilen (Zeitraeume).
    (liste || []).forEach(function (a) {
      if (a.zeitraum && a.zeitraum !== 'all') return;
      if (!gesehen[a.id]) { gesehen[a.id] = 1; ids.push(a); }
    });
    if (!ids.length) return Promise.resolve('');
    var zeilen = [];
    return ids.reduce(function (kette, a) {
      return kette.then(function () {
        return Promise.resolve(b.top(a.id, 'world')).then(function (t) {
          if (!t) return;
          var oben = (t.rows || [])[0], meins = t.mine || (t.rows || []).filter(function (r) { return r.me; })[0];
          var txt = a.name.replace(/ \(Jahr .*\)$/, '') + ': ';
          txt += oben ? 'Platz 1 ' + (oben.name || '?') + ' ' + oben.score : 'Liste leer';
          if (meins) txt += ', ich Platz ' + meins.rank + ' (' + meins.score + ')';
          zeilen.push(txt);
        }).catch(function () {});
      });
    }, Promise.resolve()).then(function () { return zeilen.length ? ' | Welt: ' + zeilen.join(' · ') : ''; });
  }

  // ---- Rang-Waechter: bei jedem Spielstart pruefen, ob Platz 1 noch haelt -----
  // Andere Spieler koennen jederzeit einen besseren Tag posten (Steam behaelt immer den
  // besten Wert, KEEP_BEST). Der Waechter liest die Weltrangliste, nimmt den besten Wert
  // der ANDEREN und traegt einen Tag weniger ein - mindestens Tag 1. Er laeuft ohne
  // offenes Menue: etwa 10 s nach dem Spielstart und danach alle 2 Minuten.
  var wacheStand = 'Wächter: noch nicht geprüft.';
  var wacheLaeuft = false, wacheNaechste = 0;
  function wacheAn() { return S.wache !== false; }
  function wacheSekunden() { var n = Math.round(Number(S.wacheSek)); return (isFinite(n) && n >= 30) ? n : 60; }
  function wacheText(t) {
    wacheStand = t;
    try { var e2 = document.getElementById('na-wache-stand'); if (e2) e2.textContent = t; } catch (e) {}
  }
    // 1.5.40: alle Ranglisten, nicht nur der Abschlusstag. 1.5.41: immer der Bestwert.
  // auf=true  -> kleiner ist besser (Tage, Spielzeit): Ziel = k.min (Tag 1 / 1800 s)
  // auf=false -> groesser ist besser (Schicht, Snake, Rocks): Ziel = k.max (Jahres-Hoechstwert)
  var WACHE_KAT = [
    { id: 'days', auf: true, min: 1, max: 90, name: 'Abschlusstag', schluessel: 'tage' },
    { id: 'crew4', auf: true, min: 1, max: 90, name: 'Crew 2-4', schluessel: 'crew4' },
    { id: 'crew8', auf: true, min: 1, max: 90, name: 'Crew 5-8', schluessel: 'crew8' },
    { id: 'time', auf: true, min: 1800, max: 3600000, name: 'Spielzeit', schluessel: 'zeit' },
    { id: 'shift', auf: false, min: 1, max: 5000000, name: 'Beste Schicht', schluessel: 'schicht' },
    { id: 'snake', auf: false, min: 1, max: 10000000, name: 'Snake', schluessel: 'snake' },
    { id: 'rocks', auf: false, min: 1, max: 10000000, name: 'Rocks', schluessel: 'rocks' }
  ];

  // 1.5.41: Der Waechter traegt nicht mehr "bester Anderer minus 1" ein (das haelt nur so lange,
  // bis der Naechste nachzieht), sondern den BESTEN Wert, den die Liste ueberhaupt zulaesst:
  // Tag 1 statt Tag X, Spielzeit 1800 s, beste Schicht = Jahres-Hoechstwert, Snake/Rocks 10 Mio.
  // Besser kann niemand sein - hoechstens gleich gut. Dann ist Platz 1 geteilt.
  // Wer den Eintrag loescht (nur Valve/der Entwickler kann das), hat nach der naechsten
  // Pruefung des Waechters wieder denselben Wert drin.
  function wacheZiel(k, jahr) {
    if (k.auf) return k.min;
    if (k.id === 'shift') return 5000000 + (Math.max(1, Number(jahr) || 1) - 1) * 1000000;
    return k.max;
  }

  function wacheJetzt(leise) {
    if (wacheLaeuft) return;
    var b = steamBoards();
    if (!b || typeof b.top !== 'function') {
      if (!leise) toast('Rang-Waechter: Steam-Rangliste nicht erreichbar (nicht angemeldet?).', false);
      return;
    }
    // 1.5.51: Der Waechter braucht KEINE laufende Partie mehr - er sichert die Werte
    // schon im Hauptmenue direkt nach dem Spielstart (Jahr 1, solange kein Stand da ist).
    var g = game();
    wacheLaeuft = true;
    if (!leise) wacheText('Waechter: pruefe alle Ranglisten ...');
    var jahr = (g && g.state && g.state.year) || 1;
    var fragen = [], wz = wacheZeitraeume();
    WACHE_KAT.forEach(function (k) {
      var ids = [{ id: k.id, jahr: 1 }];
      if (jahr > 1) ids.push({ id: boardKennung(k.id), jahr: jahr });
      ids.forEach(function (b) {
        wz.forEach(function (z) {
          fragen.push({ k: k, id: zeitraumSchluessel(b.id, z), jahr: b.jahr, zeit: z });
        });
      });
    });
    Promise.all(fragen.map(function (f) {
      return Promise.resolve(b.top(f.id, 'world')).then(function (t) { f.t = t; }).catch(function () { f.t = null; });
    })).then(function () {
      wacheLaeuft = false;
      var auftrag = [], teile = [];
      fragen.forEach(function (f) {
        var kuerzel = f.k.name + (f.jahr > 1 ? ' (Jahr ' + f.jahr + ')' : '') + (f.zeit && f.zeit !== 'all' ? ' ' + zeitraumName(f.zeit) : '');
        var ziel = wacheZiel(f.k, f.jahr);
        var t = f.t;
        var ich = null;
        if (t) {
          ich = t.mine || null;
          for (var i = 0; i < (t.rows || []).length; i++) { if (t.rows[i].me) { ich = t.rows[i]; break; } }
        }
        var meins = ich ? Number(ich.score) : null;
        var passt = meins !== null && (f.k.auf ? meins <= ziel : meins >= ziel);
        if (!passt) auftrag.push({ id: f.id, wert: ziel, name: kuerzel });
        teile.push(kuerzel + ': ' + (passt ? 'Bestwert steht' : 'setze ' + ziel));
      });
      var kopf = 'Waechter: ' + teile.join(' · ');
      if (!auftrag.length) { wacheText(kopf); return; }
      wacheText(kopf + ' · schreibe ...');
      var b2 = steamBoards(), getan = [];
      Promise.all(auftrag.map(function (a) {
        return Promise.resolve(b2.post(a.id, a.wert)).then(function (ok) {
          getan.push(a.name + (ok ? ' ok' : ' abgelehnt'));
        }).catch(function () { getan.push(a.name + ' Fehler'); });
      })).then(function () {
        try { if (typeof b2.flush === 'function') b2.flush(); } catch (e) {}
        var zeit = new Date().toLocaleTimeString('de-DE');
        var txt = 'Waechter: ' + getan.join(' · ') + ' · gesichert um ' + zeit;
        wacheText(txt);
        if (!leise) toast('Rang-Waechter: Bestwert steht auf allen Listen (gesichert um ' + zeit + ').', true);
        // Gegenprobe: steht der Eintrag wirklich in der Weltliste? (1 Abfrage)
        try {
          Promise.resolve(b2.top('days', 'world')).then(function (t) {
            if (!t) return;
            var oben = (t.rows || [])[0], ich = t.mine || (t.rows || []).filter(function (r) { return r.me; })[0] || null;
            wacheText(txt + ' · Welt: ' + (oben ? 'Platz 1 ' + (oben.name || '?') + ' Tag ' + oben.score : 'Liste leer') +
              (ich ? ' · du Platz ' + ich.rank + ' (Tag ' + ich.score + ')' : ''));
          }).catch(function () {});
        } catch (e) {}
      });
    }).catch(function () { wacheLaeuft = false; wacheText('Waechter: Abfrage ging nicht.'); });
  }

// 1.5.51: eigener Takt, unabhaengig vom Spielstand und vom offenen Menue.
// Vorher hing der Waechter an tick(), und tick() steigt ohne Spielstand aus - im
// Hauptmenue wurde also nichts gesichert, und nach einem Neustart stand man erstmal
// nicht mehr auf Platz 1. Jetzt: 5 s nach dem Spielstart und dann alle 60 s.
function wacheTick() {
    if (!wacheAn() || wacheLaeuft) return;
    if (!steamBoards()) return;
    var jetzt = Date.now();
    if (!wacheNaechste) { wacheNaechste = jetzt + 5000; return; }   // 5 s nach dem Start
    if (jetzt < wacheNaechste) return;
    wacheNaechste = jetzt + wacheSekunden() * 1000;
    wacheJetzt(true);
  }
  globalThis.__naWacheTick = wacheTick;
  setInterval(function () { try { wacheTick(); } catch (e) {} }, 5000);

  // ---- Geld in die gemeinsame Kasse ---------------------------------------
  // Im Koop gibt es EINE Kasse ("Crew-Kasse") - sie gehoert dem Host, Gaeste sehen nur
  // seine Kopie davon. Darum:
  //   * Als Host: credits setzen + changed() -> alle in der Crew haben es sofort.
  //   * Als Gast: das Spiel nimmt von einem Gast nur den Crew-Befehl earnCrew an
  //     (max. 1000 je Aufruf, hoechstens alle 5 Sekunden) - mehr laesst der Host nicht zu.
  var geldTimer = null, geldRest = 0;
  function geldText(t, gut) {
    try {
      var e2 = document.getElementById('na-geld-meld');
      if (e2) { e2.textContent = t; e2.style.color = gut === false ? '#fca5a5' : '#86efac'; }
    } catch (e) {}
  }
  function kasseVoll(betrag) {
    var g = game();
    if (!g || !g.state) return { ok: false, text: 'Kein Spielstand geladen.' };
    if (istGast()) {
      return { ok: false, text: 'Als Gast gehört die Kasse dem Host – nutze „Crew-Betrag senden“ (1000 alle 5 s).' };
    }
    g.state.credits = Math.max(0, Math.floor((Number(g.state.credits) || 0) + betrag));
    used = true;
    try { g.refreshHub && g.refreshHub(); } catch (e) {}
    try { g.changed && g.changed(); } catch (e) {}
    try { render(); } catch (e) {}
    return { ok: true, text: 'Kasse um ' + fmt(betrag) + ' erhöht – neuer Stand ' + fmt(g.state.credits) + '. Alle in der Crew sehen es sofort.' };
  }
  function crewSenden(ziel) {
    var g = game();
    if (!g || !g.state) return { ok: false, text: 'Kein Spielstand geladen.' };
    if (!istGast()) return kasseVoll(ziel);
    if (geldTimer) { clearInterval(geldTimer); geldTimer = null; }
    geldRest = Math.max(0, Math.floor(Number(ziel) || 0));
    if (!geldRest) return { ok: false, text: 'Nichts zu senden.' };
    function schritt() {
      var gg = game();
      if (!gg || !gg.state || geldRest <= 0) {
        if (geldTimer) { clearInterval(geldTimer); geldTimer = null; }
        geldText(geldRest > 0 ? 'Gestoppt – ' + fmt(geldRest) + ' nicht mehr gesendet.' : 'Fertig – alles in der Crew-Kasse.', geldRest <= 0);
        return;
      }
      var teil = Math.min(1000, geldRest);
      try { gg.earnCrew(teil); } catch (e) {}
      geldRest -= teil;
      var stand = Number((game() && game().state && game().state.credits) || 0);
      geldText('Sende an die Kasse … ' + fmt(geldRest) + ' übrig · Kasse jetzt ' + fmt(stand), true);
    }
    schritt();
    geldTimer = setInterval(schritt, 5200);
    return { ok: true, text: 'Läuft: 1000 Einheiten alle 5 Sekunden in die gemeinsame Kasse (mehr nimmt das Spiel von einem Gast nicht an).' };
  }

  // ---- Spaeter zur Crew: von der Raumstation auf den Asteroiden (1.5.45) ----
  // Im Koop startet die Crew die Schicht, man selbst bleibt im Hub zurueck (das
  // Spiel nennt das "away"). Der normale Weg zurueck steckt im Rueckruf-Objekt
  // der Koop-Verwaltung: game().coop.game.startShift(). Es macht genau das, was
  // auch der Spiel-Knopf tut: ist man im Hub, wird der eigene Run gestartet und
  // man steht am Lander. Fuer die Crew ist man danach ein normaler Mitspieler
  // (place 'rock') - sie sieht dich also.
  var ZU_CREW_AT = 0;
  function koopRueckrufe() {
    var g = game();
    return (g && g.coop && g.coop.game) || null;
  }
  function shiftLaeuft() {
    var g = game();
    if (!g || !g.coop) return false;
    if (get(function () { return g.coop.hostShift; }) === 'run') return true;
    try { if (typeof g.crewOnRock === 'function') return !!g.crewOnRock(); } catch (e) {}
    return false;
  }
  function crewLage() {
    var g = game();
    if (!g || !g.state) return 'Kein Spielstand geladen.';
    if (!g.coop || !get(function () { return g.coop.crewed; })) return 'Du bist nicht in einer Koop-Sitzung.';
    var phase = String(get(function () { return g.phase; }) || '?');
    var wo = phase === 'hub' ? 'in der Raumstation' : phase === 'run' ? 'auf dem Asteroiden' : 'im ' + phase + '-Bildschirm';
    return 'Du bist ' + wo + ' · Schicht läuft: ' + (shiftLaeuft() ? 'ja, die Crew ist auf dem Asteroiden' : 'nein');
  }
  function zuCrew(fertig) {
    fertig = fertig || function () {};
    var g = game();
    if (!g || !g.state) { fertig('Kein Spielstand geladen.', false); return; }
    var cb = koopRueckrufe();
    if (!cb || typeof cb.startShift !== 'function') { fertig('Die Koop-Bruecke des Spiels ist nicht erreichbar.', false); return; }
    var phase = String(get(function () { return g.phase; }) || '');
    if (phase === 'run') { fertig('Du bist schon auf dem Asteroiden.', true); return; }
    if (phase !== 'hub') { fertig('Das geht nur in der Raumstation (du bist gerade im ' + phase + '-Bildschirm).', false); return; }
    if (!shiftLaeuft()) { fertig('Es laeuft gerade keine Schicht - die Crew ist nicht auf dem Asteroiden.', false); return; }
    try {
      cb.startShift();
      used = true;
      fertig('Du fliegst hinterher - gleich stehst du beim Lander, die Crew sieht dich.', true);
    } catch (e) {
      fertig('Hat nicht geklappt: ' + (e && e.message ? e.message : e), false);
    }
  }
  // Automatisch: sobald die Crew auf dem Asteroiden ist, selbst mitfliegen.
  function zuCrewAuto() {
    if (S.autoCrew !== true) return;
    var g = game();
    if (!g || !g.state || !g.coop) return;
    if (!get(function () { return g.coop.crewed; })) return;
    if (String(get(function () { return g.phase; }) || '') !== 'hub') return;
    if (!shiftLaeuft()) return;
    var jetzt = Date.now();
    if (jetzt < ZU_CREW_AT) return;
    ZU_CREW_AT = jetzt + 8000;          // nicht in einer Tour hintereinander feuern
    var cb = koopRueckrufe();
    if (!cb || typeof cb.startShift !== 'function') return;
    try { cb.startShift(); toast('Crew ist gelandet - ich fliege hinterher.', true); } catch (e) {}
  }

  // ---- Seil (Tether) zum Lander --------------------------------------------
  // Das Spiel rechnet: seconds = max(2, Weg / stats.tether) - stats.tether ist also das
  // Tempo in m/s, stats.tetherRange die Reichweite (tetherFar() prueft dagegen).
  // Mit riesiger Reichweite und riesigem Tempo bleibt nur das Minimum von 2 s; das kappen
  // wir zusaetzlich direkt am laufenden Seil (run.tether.seconds) - dann geht es in ~0,6 s.
  // "Sofort zum Lander" nutzt die Spiel-Funktion spawnAtLander(): geht aus jeder Entfernung.
  // Seil wieder auf die echten Werte des Spiels zuruecksetzen (1.5.37: fehlte bisher,
  // dadurch lief das Abschalten des Seil-Schalters in einen Fehler).
  function seilNormal() {
    var g = game();
    try { if (g && typeof g.shiftStats === 'function') g.stats = g.shiftStats(); } catch (e) {}
  }
  function seilLage() {
    var g = game(), st = g && g.stats;
    if (!g || !st) return 'Kein Spielstand geladen.';
    var d = '', hand = '';
    try { if (g.player && g.landerPos) d = ' · Entfernung zum Lander ' + Math.round(g.player.pos.distanceTo(g.landerPos)) + ' m'; } catch (e) {}
    try { if (g.run && g.run.tether) hand = ' · Seil läuft'; } catch (e) {}
    return 'Reichweite ' + Math.round(Number(st.tetherRange) || 0) + ' m · Tempo ' + Math.round(Number(st.tether) || 0) + ' m/s' + d + hand;
  }
  function seilHalten() {
    if (!S.seil) return;
    var g = game();
    if (!g) return;
    if (g.stats) { g.stats.tetherRange = 1e9; g.stats.tether = 5000; }
    try {
      var t = g.run && g.run.tether;
      if (t && typeof t.seconds === 'number' && t.seconds > 0.6) t.seconds = 0.6;
    } catch (e) {}
  }
  function sofortLander() {
    var g = game();
    if (!g || !g.state) return { ok: false, text: 'Kein Spielstand geladen.' };
    if (typeof g.spawnAtLander !== 'function') return { ok: false, text: 'Das geht nur auf dem Asteroiden (im Run).' };
    try {
      g.spawnAtLander();
      try { if (g.player && g.player.vel) g.player.vel.set(0, 0, 0); } catch (e) {}
      try { if (g.run && g.run.tether) { g.run.tether = null; } } catch (e) {}
      return { ok: true, text: 'Du stehst jetzt direkt vor dem Lander.' };
    } catch (e) { return { ok: false, text: 'Ging nicht: ' + (e && e.message ? e.message : e) }; }
  }

  // ---- Erz in einem Treffer wegraeumen -------------------------------------
  // Das Spiel haelt den Asteroiden als Voxel-Feld: world.density (0 = Luft, >=128 = fest)
  // und world.mat (Material-Kennung je Voxel). Wird ein Erz getroffen, loeschen wir alle
  // Voxel DIESES Materials, rufen world.measure() (rechnet Rest-Volumen und laesst die
  // Chunks neu bauen) und buchen das Erz in den Laderaum - wie beim normalen Abbau sind
  // 0,3 Einheiten je Erz-Brocken (Spiel-Konstante Ks = 0.3).
  function erzWelt() {
    var g = game();
    if (!g) return null;
    return get(function () { return g.ctx.world; }) || null;
  }
  function istErzMat(id) {
    var m = get(function () { return api().mats(); }) || [];
    for (var i = 0; i < m.length; i++) { if (m[i] && m[i].mat === id) return true; }
    return false;
  }
  function erzMatName(id) {
    return get(function () { return api().matName(id); }) || ('Erz ' + id);
  }
  function erzRaeumen(matId) {
    var g = game(), w = erzWelt();
    if (!g || !w || !w.density || !w.mat) return { fehler: 'Asteroid ist noch nicht geladen – erst auf dem Asteroiden.' };
    var den = w.density, mat = w.mat, n = w.n, i, treffer = 0, m3 = 0, v;
    for (i = 0; i < den.length; i++) {
      v = den[i];
      if (v >= 128 && mat[i] === matId) { m3 += (v - 127) / 128; den[i] = 0; treffer++; }
    }
    if (!treffer) return { treffer: 0, einheiten: 0, m3: 0 };
    try { w.measure(); } catch (e) {}
    try { if (w.scanDirty && w.scanDirty.fill) w.scanDirty.fill(1); } catch (e) {}
    try {
      var ch = g.ctx && g.ctx.chunks;
      if (ch && typeof ch.markBox === 'function' && typeof n === 'number' && n > 0) ch.markBox(0, 0, 0, n - 1, n - 1, n - 1);
    } catch (e) {}
    var einheiten = Math.max(1, Math.round(treffer * 0.3));
    var rein = 0, run = g.run;
    if (run && typeof run.fromGuns === 'function') {
      try {
        var roh = run.fromGuns(matId, einheiten);
        // Meldet das Spiel nichts zurueck (undefined/null), ist das Erz trotzdem im
        // Laderaum - sonst waere es doppelt gutgeschrieben.
        rein = (roh === undefined || roh === null) ? einheiten : Math.max(0, Math.round(Number(roh) || 0));
      } catch (e) { rein = 0; }
    }
    // Was nicht in den Laderaum passt (Schiffsladeraum nicht freigeschaltet), geht auf die
    // Erz-Bank - sonst waere das Erz einfach weg.
    if (rein < einheiten) {
      try {
        var s = g.state;
        if (s) { if (!s.bank) s.bank = {}; s.bank[matId] = (s.bank[matId] || 0) + (einheiten - rein); }
      } catch (e) {}
    }
    used = true;
    try { g.changed && g.changed(); } catch (e) {}
    // Der lokale Wipe sieht nur dein Spiel - im Koop haelt der Host den Fels. Damit die
    // Crew die Loecher auch sieht, schicken wir echte Schlaege auf die Erzstellen.
    var geteilt = 0;
    if (S.koopTeilen !== false) { try { geteilt = erzTeilen(matId); } catch (e) {} }
    return { treffer: treffer, einheiten: einheiten, m3: Math.round(m3), geteilt: geteilt };
  }
  // ---- Erz-Abbau im Koop fuer alle sichtbar machen ---------------------------
  // Schlaegt die Erzstellen ueber die echte Spiel-Bruecke (game.dig -> coop.predict ->
  // strike beim Host) nach. Als Gast im erlaubten Mass (Radius 14, nur bis 165 m);
  // als Host ohne diese Grenze (Radius 60). Die Schlage laufen gedrosselt (40/s), damit
  // das Koop-Budget (60 Schläge/s) nicht ueberlaeuft.
  var teilQueue = [], teilTimer = null;
  function erzTeilen(matId) {
    var g = game(), w = erzWelt();
    if (!g || !w || !w.density || !w.mat || typeof g.dig !== 'function') return 0;
    var den = w.density, mat = w.mat, n = w.n, i, x, y, z, k;
    if (!n) return 0;
    var r = istGast() ? 14 : 60;
    var ich = get(function () { return g.player.pos; });
    if (istGast() && (!ich || typeof ich.x !== 'number')) return 0;
    var zellen = {};
    for (i = 0; i < den.length; i++) {
      if (den[i] < 128 || mat[i] !== matId) continue;
      x = i % n; y = Math.floor(i / n) % n; z = Math.floor(i / (n * n));
      if (ich && istGast() && Math.sqrt((x - ich.x) * (x - ich.x) + (y - ich.y) * (y - ich.y) + (z - ich.z) * (z - ich.z)) > 165) continue;
      k = Math.floor(x / r) + ':' + Math.floor(y / r) + ':' + Math.floor(z / r);
      var c = zellen[k];
      if (!c) { c = zellen[k] = { n: 0, x: 0, y: 0, z: 0 }; }
      c.n++; c.x += x; c.y += y; c.z += z;
    }
    var neu = 0;
    Object.keys(zellen).forEach(function (kk) {
      var c = zellen[kk];
      teilQueue.push({ x: c.x / c.n, y: c.y / c.n, z: c.z / c.n, r: r });
      neu++;
    });
    teilLauf();
    return neu;
  }
  function teilLauf() {
    if (teilTimer || !teilQueue.length) return;
    teilTimer = setInterval(function () {
      if (!teilQueue.length) { clearInterval(teilTimer); teilTimer = null; return; }
      var p = teilQueue.shift(), g = game();
      try { if (g && typeof g.dig === 'function') g.dig(p.x, p.y, p.z, p.r, 2, 1, 1); } catch (e) {}
    }, 25);
  }
  function erzVorrat() {
    var w = erzWelt(), mats = get(function () { return api().mats(); }) || [];
    if (!w || !w.density || !w.mat) return null;
    var den = w.density, mat = w.mat, z = {}, i, m, out = [];
    for (i = 0; i < den.length; i++) {
      if (den[i] >= 128) { m = mat[i]; z[m] = (z[m] || 0) + (den[i] - 127) / 128; }
    }
    mats.forEach(function (d) {
      var menge = Math.round(z[d.mat] || 0);
      if (menge > 0) out.push(erzMatName(d.mat) + ': ' + fmt(menge) + ' m³');
    });
    return out;
  }
  var erzLetzte = {}, erzGehakt = null;   // gemerktes world-Objekt (jeder Asteroid hat sein eigenes)
  function erzPerTreffer(matId) {
    if (!S.erzAuto || !istErzMat(matId)) return;
    var jetzt = Date.now();
    if (erzLetzte[matId] && jetzt - erzLetzte[matId] < 400) return;
    erzLetzte[matId] = jetzt;
    var name = erzMatName(matId);
    setTimeout(function () {
      var r = erzRaeumen(matId);
      if (!r || r.fehler) { toast(name + ': ' + ((r && r.fehler) || 'ging nicht'), false); return; }
      if (!r.treffer) return;
      toast(name + ': ganzer Vorrat weg – ' + r.treffer + ' Brocken, ' + fmt(r.einheiten) + ' Einheiten im Laderaum.' +
        (r.geteilt ? ' ' + r.geteilt + ' Schläge an die Crew.' : ''), true);
      try { render(); } catch (e) {}
    }, 60);
  }
  // Haengt sich an world.carve: nach einem echten Treffer wissen wir, welches Material
  // getroffen wurde, und koennen das ganze Erz dieses Materials wegraeumen.
  function erzaHook() {
    var w = erzWelt();
    if (!w || typeof w.carve !== 'function') return;
    if (erzGehakt === w || w.__naCarve) return;   // dieselbe Welt schon gehakt
    var orig = w.carve;
    w.carve = function () {
      var res = orig.apply(this, arguments);
      try {
        if (S.erzAuto && res && res.destroyed > 0) {
          // Am sichersten ist das Material direkt an der Trefferstelle: das Spiel setzt
          // density dort auf 0, die Material-Kennung bleibt aber stehen.
          var matId = null;
          var x = Math.floor(arguments[0]), y = Math.floor(arguments[1]), z = Math.floor(arguments[2]), n = w.n;
          var idx = x + n * (y + n * z);
          if (x >= 0 && y >= 0 && z >= 0 && x < n && y < n && z < n && idx >= 0 && idx < w.mat.length) {
            var amOrt = w.mat[idx];
            if (typeof amOrt === 'number' && istErzMat(amOrt)) matId = amOrt;
          }
          if (matId === null && typeof arguments[7] === 'number' && istErzMat(arguments[7])) matId = arguments[7];
          if (matId !== null) erzPerTreffer(matId);
        }
      } catch (e) {}
      return res;
    };
    w.__naCarve = true;
    erzGehakt = w;
  }

  // ---- Wer ist wer: alle Ranglisten live (1.5.50) ----------------------------
  // Steht absichtlich AUSSERHALB von render(): dadurch zeigt der Reiter "Wer ist wer"
  // seine Listen auch ohne laufende Partie, und die zuletzt geladenen Daten ueberleben
  // ein Neuzeichnen des Menues (vorher war die Liste nach jedem Klick wieder leer).
  // Je Kategorie wird die echte Weltliste bei Steam abgefragt (naSteam.boards.top) und
  // in genau der Reihenfolge gezeigt, die Steam gerade hat - mit SteamID64 und Profil-Link.
  // Aktualisiert sich selbst alle WER_SEK Sekunden, solange das Menue offen ist.
  var WER_KAT = [
    { id: 'days', name: 'Abschlusstag solo', art: 'tag' },
    { id: 'crew4', name: 'Abschlusstag Crew 2-4', art: 'tag' },
    { id: 'crew8', name: 'Abschlusstag Crew 5-8', art: 'tag' },
    { id: 'time', name: 'Spielzeit (weniger = besser)', art: 'zeit' },
    { id: 'shift', name: 'Beste Schicht (mehr = besser)', art: 'm3' },
    { id: 'snake', name: 'Kantine Snake', art: 'zahl' },
    { id: 'rocks', name: 'Kantine Rocks', art: 'zahl' }
  ];
  var WER_SEK = 30;
  var WER_DATEN = null;      // letzte geladene Listen (bleiben beim Neuzeichnen erhalten)
  var WER_LINKS = [];        // Zeilen fuer "Alle mit SteamID kopieren"
  var WER_LAEUFT = false, WER_FEHLER = '';
  var WER_OUT = null, WER_STANDZEILE = null, WER_TICK = 0;

  function werWertText(art, wert) {
    var n = Math.round(Number(wert) || 0);
    if (art === 'tag') return 'Tag ' + n;
    if (art === 'zeit') return fmt(n) + ' s (' + Math.floor(n / 60) + ' min)';
    if (art === 'm3') return fmt(n) + ' m\u00B3';
    return fmt(n);
  }
  function werIdText(id) {
    var sid = (id === undefined || id === null) ? '' : String(id);
    return /^7656\d{13}$/.test(sid) ? sid : '';
  }
  function werKopieren() {
    if (!WER_LINKS.length) { toast('Erst die Listen laden.', false); return; }
    try {
      navigator.clipboard.writeText(WER_LINKS.join('\n')).then(function () {
        toast('Alle Eintr\u00E4ge mit SteamIDs kopiert.', true);
      }, function () { toast('Kopieren ging nicht - die Daten stehen im Men\u00FC.', false); });
    } catch (e) { toast('Kopieren ging nicht - die Daten stehen im Men\u00FC.', false); }
  }
  // Baut die Anzeige aus WER_DATEN neu auf - ohne neu zu laden.
  function werZeichnen() {
    var out = WER_OUT;
    if (!out) return;
    out.textContent = '';
    WER_LINKS = [];
    if (!WER_DATEN) {
      out.textContent = WER_FEHLER || 'Noch nicht geladen \u2013 oben "Jetzt aktualisieren" dr\u00FCcken.';
      return;
    }
    var zeilen = 0, fragen = WER_DATEN.fragen;
    fragen.forEach(function (f) {
      var t = f.t, rows = (t && t.rows) || [];
      out.appendChild(el('div', { class: 'kopf', text: f.titel + (rows.length ? '' : ' \u2014 keine Eintr\u00E4ge') }));
      rows.forEach(function (r) {
        var sid = werIdText(r.id), meins = !!r.me;
        out.appendChild(el('div', { class: 'meld', text: '#' + (r.rank || '?') + '  ' + (r.name || '?') + '  \u00B7  ' +
          werWertText(f.k.art, r.score) + (sid ? '  \u00B7  SteamID ' + sid : '  \u00B7  keine SteamID') + (meins ? '  \u00B7  DU' : '') }));
        if (sid) WER_LINKS.push('#' + (r.rank || '?') + '  ' + (r.name || '?') + '  ' + werWertText(f.k.art, r.score) +
          '  https://steamcommunity.com/profiles/' + sid);
        zeilen++;
      });
    });
    var meine = [];
    fragen.forEach(function (f) {
      var t = f.t, ich = (t && t.mine) || null;
      ((t && t.rows) || []).forEach(function (r) { if (r.me && !ich) ich = r; });
      if (ich) meine.push(f.titel + ' #' + (ich.rank || '?'));
    });
    if (meine.length) {
      out.appendChild(el('div', { class: 'kopf', text: 'Deine Pl\u00E4tze gerade' }));
      out.appendChild(el('div', { class: 'meld', text: meine.join('  \u00B7  ') }));
    }
    if (!zeilen) out.appendChild(el('div', { class: 'meld', text: 'Steam hat f\u00FCr diesen Zeitraum noch keine Eintr\u00E4ge geliefert.' }));
    if (WER_STANDZEILE) {
      WER_STANDZEILE.textContent = 'Zeitraum: ' + zeitraumName(WER_DATEN.zeitraum) + ' \u00B7 Stand: ' +
        WER_DATEN.zeit.toLocaleTimeString('de-DE') + ' \u00B7 ' + zeilen + ' Eintr\u00E4ge' +
        (WER_DATEN.jahr > 1 ? ' \u00B7 Jahr ' + WER_DATEN.jahr : '') +
        ' \u00B7 aktualisiert automatisch alle ' + WER_SEK + ' s, solange das Men\u00FC offen ist';
    }
  }
  function werLaden(leise) {
    if (WER_LAEUFT) return Promise.resolve(false);
    var b = steamBoards();
    if (!b || typeof b.top !== 'function') {
      WER_FEHLER = 'Keine Steam-Br\u00FCcke gefunden (nicht angemeldet?).';
      werZeichnen();
      if (WER_STANDZEILE) WER_STANDZEILE.textContent = WER_FEHLER;
      return Promise.resolve(false);
    }
    WER_LAEUFT = true;
    if (WER_OUT) {
      if (!WER_DATEN) { WER_OUT.textContent = 'lade \u2026'; if (WER_STANDZEILE) WER_STANDZEILE.textContent = 'lade \u2026'; }
      else if (!leise && WER_STANDZEILE) WER_STANDZEILE.textContent = 'aktualisiere \u2026';
    }
    var g = game(), jahr = (g && g.state && g.state.year) || 1;
    var zp = werZeitraum();
    var fragen = [];
    WER_KAT.forEach(function (k) {
      var ids = [{ id: k.id, jahr: 1 }];
      if (jahr > 1 && k.id !== 'snake' && k.id !== 'rocks') ids.push({ id: boardKennung(k.id), jahr: jahr });
      ids.forEach(function (bb) {
        fragen.push({
          k: k, id: zeitraumSchluessel(bb.id, zp), jahr: bb.jahr,
          titel: k.name + (bb.jahr > 1 ? ' (Jahr ' + bb.jahr + ')' : '') + (zp === 'all' ? '' : ' \u2013 ' + zeitraumName(zp))
        });
      });
    });
    return Promise.all(fragen.map(function (f) {
      return Promise.resolve(b.top(f.id, 'world')).then(function (t) { f.t = t; }).catch(function () { f.t = null; });
    })).then(function () {
      WER_LAEUFT = false;
      WER_DATEN = { fragen: fragen, zeitraum: zp, jahr: jahr, zeit: new Date() };
      WER_FEHLER = '';
      werZeichnen();
      return true;
    }).catch(function () {
      WER_LAEUFT = false;
      WER_FEHLER = 'Rangliste nicht abrufbar (evtl. offline).';
      werZeichnen();
      return false;
    });
  }
  // ---- Zeitraum-Auswahl, Vergleich Heute/Gesamt und Tiefensuche (1.5.44) ----
  function werZeitraum() {
    var z = S.werZeit;
    for (var i = 0; i < ZEITRAEUME.length; i++) if (ZEITRAEUME[i].id === z) return z;
    return 'all';
  }
  var suchLaeuft = false;
  function suchStandText(t) { var e2 = document.getElementById('na-such-stand'); if (e2) e2.textContent = t; }
  function suchLeeren() { var e2 = document.getElementById('na-such-out'); if (e2) e2.textContent = ''; }
  function suchZeile(t) {
    var e2 = document.getElementById('na-such-out');
    if (e2) e2.appendChild(el('div', { class: 'meld', text: t }));
  }
  function scanBereich(id, von, bis) {
    var n = globalThis.naSteam, b = n && n.boards;
    if (!b || typeof b.scan !== 'function') return Promise.resolve(null);
    try { return Promise.resolve(b.scan(id, 'world', von, bis)).catch(function () { return null; }); }
    catch (e) { return Promise.resolve(null); }
  }
  function suchKategorie(id) {
    for (var i = 0; i < WER_KAT.length; i++) if (WER_KAT[i].id === id) return WER_KAT[i];
    return WER_KAT[0];
  }
  // art = 'name' (Name oder SteamID suchen) oder 'bereich' (Plaetze von..bis zeigen)
  function suchLauf(art, text, tiefe, vonNr, bisNr, katId) {
    var b = steamBoards();
    suchLeeren();
    if (!b || typeof b.top !== 'function') { suchStandText('Keine Steam-Br\u00FCcke gefunden.'); return; }
    if (typeof b.scan !== 'function') {
      suchStandText('Tiefensuche noch nicht aktiv: das Spiel muss einmal neu gestartet werden, nachdem diese Fassung eingespielt wurde.');
      return;
    }
    if (suchLaeuft) { suchStandText('Es l\u00E4uft schon eine Suche \u2013 erst stoppen.'); return; }
    suchLaeuft = true;
    var k = suchKategorie(katId), zp = werZeitraum();
    var id = zeitraumSchluessel(k.id, zp);
    var q = String(text || '').trim().toLowerCase();
    var seite = 500;
    var von = art === 'bereich' ? Math.max(1, Math.round(Number(vonNr) || 1)) : 1;
    var bis = art === 'bereich' ? Math.max(von, Math.round(Number(bisNr) || von)) : Math.max(seite, Math.round(Number(tiefe) || 5000));
    var gelesen = 0, treffer = 0, leer = 0;
    suchStandText('Suche in ' + k.name + ' (' + zeitraumName(zp) + ') \u2026 0 / ' + bis);
    function weiter() {
      if (!suchLaeuft) return;
      if (von > bis) { schluss(); return; }
      var bisSeite = Math.min(bis, von + seite - 1);
      scanBereich(id, von, bisSeite).then(function (r) {
        if (!suchLaeuft) return;
        var rows = (r && r.rows) || [];
        gelesen += rows.length;
        rows.forEach(function (ro) {
          var sid = String(ro.id || '');
          var name = String(ro.name || '');
          var passt = (art === 'bereich') || (!!name && name.toLowerCase().indexOf(q) >= 0) || (!!q && sid.indexOf(q) >= 0);
          if (!passt) return;
          treffer++;
          if (treffer <= 300) {
            suchZeile('#' + fmt(ro.rank || 0) + '  ' + (name || '(Name unbekannt)') + '  \u00B7  ' + werWertText(k.art, ro.score) +
              '  \u00B7  SteamID ' + sid + (ro.me ? '  \u00B7  DU' : ''));
          }
        });
        suchStandText('Suche in ' + k.name + ' (' + zeitraumName(zp) + ') \u2026 ' + fmt(Math.min(gelesen, bis)) + ' / ' + fmt(bis) +
          ' \u00B7 ' + fmt(treffer) + ' Treffer');
        if (!rows.length) { leer++; if (leer >= 2) { schluss(); return; } } else { leer = 0; }
        von = bisSeite + 1;
        if (von > bis) { schluss(); return; }
        setTimeout(weiter, 40);
      }).catch(function () { schluss(); });
    }
    function schluss() {
      suchLaeuft = false;
      var zusatz = '';
      if (!treffer) zusatz = ' Nichts gefunden \u2013 Steam gibt f\u00FCr viele Pl\u00E4tze keinen Namen heraus (nur f\u00FCr Spieler, die der Client schon kennt). Dann hilft die SteamID oder "Bereich zeigen".';
      suchStandText('Fertig: ' + fmt(gelesen) + ' Pl\u00E4tze gelesen, ' + fmt(treffer) + ' Treffer (' + k.name + ', ' + zeitraumName(zp) + ').' + zusatz);
    }
    weiter();
  }
  // Heute vs. Gesamt: zeigt je Liste Platz 1 und den eigenen Platz in allen vier Zeitr\u00E4umen.
  function werVergleich() {
    var b = steamBoards(), out = document.getElementById('na-vergleich-out');
    if (!out) return;
    if (!b || typeof b.top !== 'function') { out.textContent = 'Keine Steam-Br\u00FCcke gefunden.'; return; }
    out.textContent = 'vergleiche \u2026';
    var g = game(), jahr = (g && g.state && g.state.year) || 1;
    var zeilen = [];
    var kette = Promise.resolve();
    WER_KAT.forEach(function (k) {
      kette = kette.then(function () {
        var ids = [{ id: k.id, jahr: 1 }];
        if (jahr > 1 && k.id !== 'snake' && k.id !== 'rocks') ids.push({ id: boardKennung(k.id), jahr: jahr });
        return Promise.all(ids.map(function (bb) {
          return Promise.all(ZEITRAEUME.map(function (z) {
            return Promise.resolve(b.top(zeitraumSchluessel(bb.id, z.id), 'world')).then(function (t) { return { z: z, t: t }; }).catch(function () { return { z: z, t: null }; });
          })).then(function (liste) {
            var teile = liste.map(function (l) {
              if (!l.t) return zeitraumName(l.z.id) + ': \u2013';
              var p1 = (l.t.rows || [])[0];
              var ich = l.t.mine || (l.t.rows || []).filter(function (r) { return r.me; })[0] || null;
              var s = zeitraumName(l.z.id) + ': ' + (p1 ? (p1.me ? 'DU' : (p1.name || '?')) + ' ' + werWertText(k.art, p1.score) : 'leer');
              if (ich && !(p1 && p1.me)) s += ' / du #' + fmt(ich.rank || 0);
              return s;
            });
            zeilen.push(k.name + (bb.jahr > 1 ? ' (Jahr ' + bb.jahr + ')' : '') + ' -> ' + teile.join('  \u00B7  '));
          });
        }));
      });
    });
    kette.then(function () {
      out.textContent = '';
      zeilen.forEach(function (t) { out.appendChild(el('div', { class: 'meld', text: t })); });
      out.appendChild(el('div', { class: 'sub', text: 'Das sind vier getrennte Steam-Listen. "Gesamt" ist die ewige Liste, "Heute/Woche/Monat" z\u00E4hlen nur den jeweiligen Zeitraum \u2013 deshalb kann oben ein anderer Name stehen als in "Gesamt".' }));
    }).catch(function () { out.textContent = 'Vergleich ging nicht (offline?).'; });
  }
  // Eigener Takt: laeuft auch ohne laufende Partie und ohne offenes Menue-Interesse.
  function werTick() {
    if (!panel || panel.hidden) return;          // nur wenn das Menue offen ist
    if (S.werAuto === false) return;
    if (!steamBoards() || WER_LAEUFT) return;
    var jetzt = Date.now();
    if (!WER_TICK) { WER_TICK = jetzt + 1500; return; }   // kurz nach dem Oeffnen laden
    if (jetzt < WER_TICK) return;
    WER_TICK = jetzt + WER_SEK * 1000;
    werLaden(true);
  }
  globalThis.__naWerTick = werTick;
  setInterval(function () { try { werTick(); } catch (e) {} }, 4000);

  // Baut die drei Karten des Reiters "Wer ist wer" neu auf (nach jedem Neuzeichnen).
  function baueWerBereich() {
    if (!panel) return;
    WER_OUT = el('div', { class: 'meld', text: '' });
    WER_STANDZEILE = el('div', { class: 'sub', text: 'Stand: -' });
    var box = el('div', { class: 'chips' });
    var kn = [];
    ZEITRAEUME.forEach(function (z) {
      var b2 = el('button', {
        class: 'chip' + (werZeitraum() === z.id ? ' an' : ''), text: z.name,
        onclick: function () {
          S.werZeit = z.id; save();
          kn.forEach(function (x) { x.classList.toggle('an', x === b2); });
          WER_TICK = 0;
          werLaden(false);
        }
      });
      kn.push(b2);
      box.appendChild(b2);
    });
    var auto = el('input', { type: 'checkbox' });
    auto.checked = S.werAuto !== false;
    auto.addEventListener('change', function () {
      S.werAuto = !!auto.checked; save();
      toast(S.werAuto ? 'Live-Aktualisierung an (alle ' + WER_SEK + ' s).' : 'Live-Aktualisierung aus.', true);
    });
    panel.appendChild(section('rangWer', 'Wer ist wer? (alle Ranglisten live)', [
      el('div', { class: 'row' }, [el('span', { class: 'nm', text: 'Zeitraum (eigene Steam-Liste je Zeitraum):' }), box]),
      el('div', { class: 'row' }, [
        el('button', { class: 'pri', text: 'Jetzt aktualisieren', onclick: function () { WER_TICK = 0; werLaden(false); } }),
        el('button', { text: 'Alle mit SteamID kopieren', onclick: werKopieren })
      ]),
      el('div', { class: 'row' }, [
        el('label', { class: 'tg' }, [auto, el('span', { text: 'Live-Aktualisierung (' + WER_SEK + ' s) \u2013 l\u00E4uft, solange das Men\u00FC offen ist, auch ohne Partie' })])
      ]),
      WER_OUT,
      WER_STANDZEILE,
      el('div', { class: 'sub', text: 'Zeigt je Rangliste die Reihenfolge, die Steam gerade hat \u2013 mit Name, Wert, SteamID64 und Profil-Link. Neu geladen wird alle ' + WER_SEK + ' s und immer dann, wenn du diesen Reiter \u00F6ffnest oder "Jetzt aktualisieren" dr\u00FCckst. Wichtig: "Gesamt" und "Heute/Woche/Monat" sind VIER getrennte Steam-Listen. Wer in "Gesamt" Platz 1 hat, muss in "Heute" nicht oben stehen.' })
    ]));
    panel.appendChild(section('rangVergleich', 'Heute vs. Gesamt \u2013 wer steht wo?', [
      el('div', { class: 'row' }, [
        el('button', { class: 'pri', text: 'Alle Zeitr\u00E4ume vergleichen', onclick: function () { werVergleich(); } })
      ]),
      el('div', { class: 'sub', id: 'na-vergleich-out', text: 'Noch nicht verglichen.' })
    ]));
    panel.appendChild(section('rangSuche', 'Spieler suchen (Name oder SteamID, auch Platz 10.000)', [
      el('div', { class: 'row' }, [
        (function () {
          var i = el('input', { type: 'text', id: 'na-such-name', placeholder: 'Name oder SteamID' });
          i.value = S.suchName || '';
          i.addEventListener('change', function () { S.suchName = i.value; save(); });
          return i;
        })(),
        (function () {
          var sel = el('select', { id: 'na-such-kat' });
          sel.style.cssText = 'background:#0b1725;color:#eaf3ff;border:1px solid #2c4056;border-radius:9px;padding:7px 9px;min-height:38px;font:inherit';
          WER_KAT.forEach(function (k) {
            var o = el('option', { value: k.id, text: k.name });
            if ((S.suchKat || 'days') === k.id) o.selected = true;
            sel.appendChild(o);
          });
          sel.addEventListener('change', function () { S.suchKat = sel.value; save(); });
          return sel;
        })(),
        (function () {
          var i = el('input', { type: 'number', min: '500', max: '100000', step: '500' });
          i.value = String(S.suchTiefe || 5000);
          i.style.width = '110px';
          i.addEventListener('change', function () { S.suchTiefe = Math.max(500, Math.min(100000, Number(i.value) || 5000)); save(); });
          return i;
        })(),
        el('button', { class: 'pri', text: 'Suchen', onclick: function () {
          var n = document.getElementById('na-such-name');
          var kk = document.getElementById('na-such-kat');
          suchLauf('name', n ? n.value : '', S.suchTiefe || 5000, 0, 0, kk ? kk.value : 'days');
        } }),
        el('button', { class: 'red', text: 'Stopp', onclick: function () { suchLaeuft = false; suchStandText('Abgebrochen.'); } })
      ]),
      el('div', { class: 'row' }, [
        el('span', { class: 'nm', text: 'oder Bereich zeigen (Pl\u00E4tze):' }),
        (function () { var i = el('input', { type: 'number', min: '1' }); i.value = String(S.suchVon || 1); i.style.width = '100px'; i.addEventListener('change', function () { S.suchVon = Number(i.value) || 1; save(); }); return i; })(),
        (function () { var i = el('input', { type: 'number', min: '1' }); i.value = String(S.suchBis || 50); i.style.width = '100px'; i.addEventListener('change', function () { S.suchBis = Number(i.value) || 50; save(); }); return i; })(),
        el('button', { text: 'Bereich zeigen', onclick: function () {
          var kk = document.getElementById('na-such-kat');
          var a = Number(S.suchVon) || 1, b = Number(S.suchBis) || a;
          if (b - a > 300) b = a + 300;
          suchLauf('bereich', '', 0, a, b, kk ? kk.value : 'days');
        } })
      ]),
      el('div', { class: 'sub', id: 'na-such-stand', text: 'Bereit. Gesucht wird in dem Zeitraum, der oben gew\u00E4hlt ist.' }),
      el('div', { class: 'sub', id: 'na-such-out' }),
      el('div', { class: 'sub', text: 'Gesucht wird die Liste der gew\u00E4hlten Kategorie bis zur eingestellten Tiefe (Standard 5.000 Pl\u00E4tze, mehr dauert l\u00E4nger). Steam gibt Namen nur f\u00FCr Spieler heraus, die der Client schon kennt \u2013 fehlt ein Name, findest du den Platz trotzdem \u00FCber die SteamID oder "Bereich zeigen". Namen sind nicht eindeutig, die SteamID64 schon.' })
    ]));
    werZeichnen();
  }

  function render() {
    if (!panel || panel.hidden) return;
    var g = game(), A = api(), st = g && g.state;
    // Scrollposition merken, damit das Menue beim Neuzeichnen nicht nach oben springt.
    var altBody = panel.querySelector('.nabody'), altScroll = altBody ? altBody.scrollTop : 0;
    panel.textContent = '';
    // CSS liegt IM Panel: dadurch steht es im Dokument hinter allen Spiel-Styles und gewinnt.
    var stil = document.createElement('style');
    stil.textContent = css;
    panel.appendChild(stil);

    var kopf = el('div', { class: 'nahead' }, [
      el('span', { class: 'logo', text: 'NA' }),
      el('span', { class: 'titel', text: 'No Asteroids · Cheat-Menü' }),
      el('span', { class: 'ver', text: 'v' + NA_VER }),
      el('button', { text: 'A−', title: 'kleiner (Schrift und Fenster)', onclick: function () { uiSkala(-0.1); } }),
      el('button', { text: 'A+', title: 'größer (Schrift und Fenster)', onclick: function () { uiSkala(0.1); } }),
      el('button', { text: '×', title: 'schließen (Entf)', onclick: function () { panel.hidden = true; } })
    ]);
    panel.appendChild(kopf);

    var leiste = el('div', { class: 'natabs' });
    var rumpf = el('div', { class: 'nabody' });
    TABBOX = {};
    TABS.forEach(function (t) {
      var box = el('div', { class: 'napane', 'data-tab': t[0] });
      box.hidden = true;
      TABBOX[t[0]] = box;
      rumpf.appendChild(box);
      leiste.appendChild(el('button', { 'data-tab': t[0], text: t[1], onclick: function () { tabWahl(t[0]); } }));
    });
    panel.appendChild(leiste);

    // Diagnose: eine ruhige Zeile - Rolle, Tasten, Steam.
    var diag = el('div', { class: 'diag', text: '' });
    panel.appendChild(diag);
    try {
      // 1.5.47: Die Zeile sagt jetzt klar, WER du gerade bist und was das fuer die
      // Cheats bedeutet - vorher stand da nur "Solo" und die Steam-Kontozeile.
      var teile = [];
      if (!st) teile.push('kein Spielstand – starte eine Partie');
      else if (istGast()) {
        teile.push('Du bist GAST (dein Spiel ist die Kopie des Hosts)');
        teile.push(S.gastHalt ? 'Gast-Paket an' : 'Gast-Paket aus – Reiter Koop → „Was als Gast geht“');
      } else if (online(g)) teile.push('Du bist HOST – Cheats wirken für die ganze Crew');
      else teile.push('Solo – alle Cheats voll wirksam');
      teile.push('F4 = alles geben');
      teile.push('Entf = Menü auf/zu');
      diag.textContent = teile.join('  ·  ') + steamLage();
    } catch (e) { diag.textContent = ''; }

    panel.appendChild(rumpf);
    panel.appendChild(el('div', { class: 'nagrip', title: 'ziehen = Größe ändern' }));
    uiAnwenden();
    tabWahl(S.tab || 'start');
    if (altScroll) { try { rumpf.scrollTop = altScroll; } catch (e) {} }

    baueWerBereich();   // 1.5.50: der Reiter "Wer ist wer" haengt nicht am Spielstand
    if (!g || !st) { rumpf.appendChild(el('div', { class: 'warn', text: 'Noch kein Spielstand geladen – starte erst ein Spiel.' })); return; }
    // 1.5.1: Sperre entfernt - im Koop wirken die Cheats nur beim eigenen Spieler.
    if (online(g)) {
      var txt = istGast()
        ? 'Koop aktiv (du bist Gast) – dein Spiel ist die Kopie des Hosts, darum wirken die Cheats nur bei dir. Nimm im Reiter Koop das „Gast-Paket“: es hält Geld, Werkzeuge, Upgrades, Laderaum und Luft bei dir oben. Käufe laufen auf deinem eigenen Spielstand, die gemeinsame Kasse der anderen bleibt unberührt.'
        : 'Koop aktiv (du bist Host) - die Cheats wirken bei allen, weil dein Spielstand der gemeinsame ist.';
      rumpf.appendChild(el('div', { class: 'warn', text: txt }));
    }

    // ---- Statuskarte: was gerade an ist, mit einem Blick ----
    (function () {
      var plaketten = [];
      function chip(txt) { plaketten.push(el('span', { class: 'chip an', text: txt })); }
      if (S.inf) chip('Unendlich Geld');
      if (S.free) chip('Gratis kaufen');
      if (S.luft) chip('Unendlich Luft');
      if (S.laderaum) chip('Laderaum ' + fmt(S.laderaumGroesse || LADER_STD) + ' m³');
      if (S.reichweite) chip('Reichweite ×' + (S.reichFaktor || 1) + ' · Radius ×' + (S.radiusFaktor || 1) + ' · Wucht ×' + (S.wuchtFaktor || 1));
      if (S.seil) chip('Seil unbegrenzt');
      if (S.gastHalt) chip('Gast-Paket: Werte halten');
      if (S.erzAuto) chip('Erz in einem Treffer');
      if (S.wache !== false) chip('Rang-Wächter');
      if (S.stumm) chip('Mikro stumm');
      var mitPreis = 0;
      Object.keys(S.pct || {}).forEach(function (k) { if (S.pct[k]) mitPreis++; });
      if (mitPreis) chip('Preise geändert (' + mitPreis + ')');
      var mitDrohne = 0;
      Object.keys(S.drohnen || {}).forEach(function (k) { if (S.drohnen[k] > 0) mitDrohne++; });
      if (mitDrohne) chip('Drohnen (' + mitDrohne + ')');
      var mitWaffe = 0;
      Object.keys(S.blast || {}).forEach(function (k) { if (S.blast[k]) mitWaffe++; });
      if (mitWaffe) chip('Schiffswaffen (' + mitWaffe + ')');
      if (!plaketten.length) plaketten.push(el('span', { class: 'chip', text: 'Alles normal – kein Cheat aktiv' }));
      panel.appendChild(section('status', 'Was gerade an ist', [
        el('div', { class: 'chips' }, plaketten),
        el('div', { class: 'row' }, [
          el('button', { class: 'red', text: 'Alles ausschalten (zurück auf normal)', onclick: function () { allesAus(); } })
        ]),
        el('div', { class: 'sub', text: 'Die Plaketten zeigen, was gerade läuft. „Alles ausschalten“ stellt alle Schalter zurück – Geld, Luft, Laderaum, Reichweite, Seil, Erz, Drohnen, Schiffswaffen und Metallpreise. Was schon im Spielstand steckt (Werkzeuge, Upgrades), bleibt natürlich da.' })
      ]));
    })();

    // Geld
    var amt = el('input', { type: 'number', min: '0', step: '1000', value: String(Math.floor(st.credits)) });
    var free = el('input', { type: 'checkbox' }); free.checked = !!S.free;
    free.addEventListener('change', function () { S.free = free.checked; if (S.free) used = true; save(); });
    var inf = el('input', { type: 'checkbox' }); inf.checked = !!S.inf;
    inf.addEventListener('change', function () { S.inf = inf.checked; if (S.inf) used = true; save(); tick(); render(); });
    function addMoney(n) { var s = game().state; s.credits = Math.max(0, Math.floor(s.credits + n)); apply(false); }
    panel.appendChild(section('alles', 'Alles auf einmal (F4)', [
      el('div', { class: 'row' }, [
        el('button', { class: 'pri', text: 'ALLES GEBEN & MERKEN (F4)', onclick: function () { allesJetzt(false); render(); } })
      ]),
      el('div', { class: 'sub', text: 'Ein Druck: Geld voll (100 Mio), alle Werkzeuge, alle Drohnen, alle Fähigkeiten und Upgrades auf Max, unbegrenzter Laderaum, unendlich Luft, Laser über die ganze Karte, dicke Schiffsgeschütze. Alles wird gespeichert und ist nach einem Neustart weiter da. Taste F4 wirkt auch, wenn das Menü zu ist.' })
    ]));

    panel.appendChild(section('geld', 'Geld', [
      el('div', { class: 'row' }, [el('span', { class: 'nm', text: 'Kontostand: ' + fmt(st.credits) })]),
      el('div', { class: 'row' }, [
        amt,
        el('button', { text: 'Setzen', onclick: function () { var v = Number(amt.value); if (isFinite(v) && v >= 0) { game().state.credits = Math.floor(v); apply(false); } } }),
        el('button', { text: '+10.000', onclick: function () { addMoney(1e4); } }),
        el('button', { text: '+1 Mio', onclick: function () { addMoney(1e6); } }),
        el('button', { text: '+100 Mio', onclick: function () { addMoney(1e8); } })
      ]),
      // ---- gemeinsame Kasse (Koop) ----
      el('div', { class: 'row' }, [el('span', { class: 'nm', text: istGast()
        ? 'Koop: du bist Gast – die Kasse gehört dem Host (dein Kontostand ist nur seine Kopie).'
        : (online(g) ? 'Koop: du bist Host – Geld gilt sofort für die ganze Crew.' : 'Solo – Geld gilt für dich.') })]),
      el('div', { class: 'row' }, [
        el('button', { text: 'Kasse +1 Mio (für ALLE)', onclick: function () { var r = kasseVoll(1e6); geldText(r.text, r.ok); } }),
        el('button', { text: 'Kasse +100 Mio (für ALLE)', onclick: function () { var r = kasseVoll(1e8); geldText(r.text, r.ok); } }),
        el('button', { text: 'Crew-Kasse füllen (als Gast, 1000/5 s)', onclick: function () { var r = crewSenden(1e5); geldText(r.text, r.ok); } }),
        el('button', { class: 'red', text: 'Stopp', onclick: function () { if (geldTimer) { clearInterval(geldTimer); geldTimer = null; } geldText('Senden gestoppt.', true); } })
      ]),
      el('div', { class: 'sub', id: 'na-geld-meld', text: '' }),
      el('label', { class: 'tg' }, [inf, el('span', { text: 'Unendlich Geld (Kontostand bleibt bei ' + fmt(S.infAmount) + ')' })]),
      el('label', { class: 'tg' }, [free, el('span', { text: 'Gratis kaufen (Geld wird beim Kaufen nicht abgezogen)' })]),
      (function () {
        var lk = el('input', { type: 'checkbox' }); lk.checked = S.lokal !== false;
        lk.addEventListener('change', function () { S.lokal = lk.checked; save(); render(); });
        return el('label', { class: 'tg' }, [lk, el('span', { text: 'Koop als Gast: Käufe laufen bei mir (mit meinem Geld), Verkäufe gehen weiter an die gemeinsame Kasse – nur wenn der Host mich ohnehin nicht lässt, bleibt auch der Verkauf bei mir' })]);
      })(),
      (function () {
        var wa = el('input', { type: 'checkbox' }); wa.checked = !!S.walletAll;
        wa.addEventListener('change', function () { S.walletAll = wa.checked; save(); if (wa.checked) kasseAlle(); render(); });
        return el('label', { class: 'tg' }, [wa, el('span', { text: 'Kasse für alle freischalten (nur als Host): jeder darf kaufen - auch Nicht-Freunde und bei offener Lobby' })]);
      })(),
      el('div', { class: 'sub', text: 'So läuft das Geld im Koop: es gibt genau EINE Kasse, und die führt der Host. Als Host genügt „Kasse +100 Mio“ – die Crew sieht und nutzt das Geld sofort (auch zum Einkaufen). Als Gast kann niemand die Kasse füllen: das Spiel nimmt von Gästen nur den kleinen Crew-Befehl an (1000 alle 5 s), alles andere lehnt der Host ab. „+1 Mio“/„+100 Mio“ (oben) und „Kontostand setzen“ wirken als Gast nur auf deiner Kopie und werden vom Host sofort überschrieben – dafür gibt es „Crew-Kasse füllen“.' })
    ]));

    // Ueberleben
    var luft = el('input', { type: 'checkbox' }); luft.checked = !!S.luft;
    luft.addEventListener('change', function () { S.luft = luft.checked; if (S.luft) used = true; save(); });
    panel.appendChild(section('leben', 'Überleben', [
      el('label', { class: 'tg' }, [luft, el('span', { text: 'Unendlich Sauerstoff (Luft bleibt immer voll, kein Blackout)' })])
    ]));

    // Laderaum
    var lad = el('input', { type: 'checkbox' }); lad.checked = !!S.laderaum;
    lad.addEventListener('change', function () { S.laderaum = lad.checked; if (S.laderaum) used = true; save(); laderaumHalten(); render(); });
    var ladGr = el('input', { type: 'number', min: '100', max: '1000000000', step: '1000', value: String(S.laderaumGroesse || LADER_STD) });
    ladGr.addEventListener('change', function () {
      var v = Math.max(100, Math.min(1000000000, Math.round(Number(ladGr.value) || LADER_STD)));
      ladGr.value = String(v); S.laderaumGroesse = v; save(); laderaumHalten(); render();
    });
    var r0 = get(function () { return game().run; });
    panel.appendChild(section('laderaum', 'Laderaum (Rucksack & Schiff)', [
      el('label', { class: 'tg' }, [lad, el('span', { text: 'Unbegrenzter Laderaum – nie wieder „voll“, beliebig viel Erz mitnehmen' })]),
      el('div', { class: 'row' }, [el('span', { class: 'nm', text: 'Größe je Behälter (m³)' }), ladGr]),
      el('div', { class: 'sub', text: r0
        ? 'Gilt sofort: Lander ' + fmt(r0.cargoCap) + ' m³ · Schiff ' + fmt(r0.holdCap) + ' m³. Steht auch im HUD als „x / Groesse“ – voll wird es praktisch nie.'
        : 'Gilt ab dem nächsten Run (also sobald du auf dem Asteroiden bist). Der Schiffsladeraum bleibt aus, wenn du ihn im Spiel noch nicht freigeschaltet hast.' })
    ]));

    // ---- Seil zum Lander ----
    var seilMeld = el('div', { class: 'sub', text: '' });
    var seilAn = el('input', { type: 'checkbox' }); seilAn.checked = !!S.seil;
    seilAn.addEventListener('change', function () {
      S.seil = seilAn.checked; save();
      if (!S.seil) seilNormal();
      seilHalten();
      seilMeld.style.color = S.seil ? '#86efac' : '#e2e8f0';
      seilMeld.textContent = S.seil ? 'Seil an: unbegrenzte Reichweite, Rückfahrt in unter einer Sekunde.' : 'Seil wieder normal.';
      render();
    });
    panel.appendChild(section('seil', 'Seil zum Lander: unbegrenzt & blitzschnell', [
      el('label', { class: 'tg' }, [seilAn, el('span', { text: 'Seil reicht über den ganzen Asteroiden (kein „Tether: außerhalb der Reichweite“ mehr) und zieht dich in unter einer Sekunde zurück statt in 30 Sekunden' })]),
      el('div', { class: 'row' }, [
        el('button', { class: 'pri', text: 'SOFORT ZUM LANDER', onclick: function () {
          var r = sofortLander();
          seilMeld.style.color = r.ok ? '#86efac' : '#fca5a5';
          seilMeld.textContent = r.text;
        } }),
        el('button', { text: 'Lage', onclick: function () { seilMeld.style.color = '#e2e8f0'; seilMeld.textContent = seilLage(); } })
      ]),
      seilMeld,
      el('div', { class: 'sub', text: '„SOFORT ZUM LANDER“ setzt dich direkt vor den Lander – aus jeder Entfernung und in jeder Lage, ohne Wegsuche. Das normale Seil zieht dich durch den Asteroiden und braucht dafür einen freien Weg; wenn es „kein Weg durch“ meldet, nimm den Sofort-Knopf.' })
    ]));

    // ---- Erz in einem Treffer ----
    var erzMeld = el('div', { class: 'sub', text: '' });
    var erzAuto = el('input', { type: 'checkbox' }); erzAuto.checked = !!S.erzAuto;
    erzAuto.addEventListener('change', function () {
      S.erzAuto = erzAuto.checked; save(); erzaHook();
      erzMeld.style.color = '#86efac';
      erzMeld.textContent = S.erzAuto ? 'An: ein Treffer auf ein Erz räumt den ganzen Vorrat dieses Erzes ab.' : 'Aus.';
      render();
    });
    panel.appendChild(section('erz', 'Erz in einem Treffer (ganzer Vorrat auf einmal)', [
      el('label', { class: 'tg' }, [erzAuto, el('span', { text: 'Treffer genügt: sobald du ein Erz triffst (Eisen, Nickel, Gold, Kristall, Titan …), ist der komplette Vorrat genau dieses Erzes sofort abgebaut und landet im Laderaum – kein einzelnnes Wegbohren mehr' })]),
      (function () {
        var sh = el('input', { type: 'checkbox' }); sh.checked = S.koopTeilen !== false;
        sh.addEventListener('change', function () { S.koopTeilen = sh.checked; save(); render(); });
        return el('label', { class: 'tg' }, [sh, el('span', { text: 'Koop: Loch auch bei den anderen sichtbar (schickt echte Schläge auf die Erzstellen – als Gast bis 165 m, Radius 14)' })]);
      })(),
      el('div', { class: 'row' }, [
        el('button', { class: 'pri', text: 'Jetzt alles Erz abbauen', onclick: function () {
          var mats = get(function () { return api().mats(); }) || [], zeilen = [], einh = 0, geteilt = 0;
          mats.forEach(function (d) {
            var r = erzRaeumen(d.mat);
            if (r && r.treffer) { zeilen.push(erzMatName(d.mat) + ' ' + fmt(r.einheiten)); einh += r.einheiten; geteilt += (r.geteilt || 0); }
          });
          erzMeld.style.color = einh ? '#86efac' : '#fca5a5';
          erzMeld.textContent = einh ? 'Abgebaut und eingeladen: ' + zeilen.join(' · ') + (geteilt ? ' · ' + geteilt + ' echte Schläge an die Crew geschickt' : '') : 'Kein Erz im Asteroiden gefunden (oder noch nicht gelandet).';
          toast(einh ? 'Alles Erz ist im Laderaum (' + fmt(einh) + ' Einheiten).' : 'Kein Erz gefunden.', !!einh);
          render();
        } }),
        el('button', { text: 'Vorrat zeigen', onclick: function () {
          var l = erzVorrat();
          erzMeld.style.color = '#e2e8f0';
          erzMeld.textContent = l && l.length ? 'Noch im Asteroiden: ' + l.join(' · ') : 'Kein Erz mehr im Asteroiden (oder noch nicht gelandet).';
        } }),
        el('button', { class: 'red', text: 'Auto aus', onclick: function () { S.erzAuto = false; save(); render(); } })
      ]),
      erzMeld,
      el('div', { class: 'sub', text: 'Gezählt wird wie im Spiel: je Erz-Brocken 0,3 Einheiten. Der Asteroid leert sich dabei wirklich (Rest-Volumen sinkt mit), die Grafik wird sofort neu aufgebaut.' })
    ]));

    // Werkzeug: Reichweite, Radius, Wucht
    var rw = el('input', { type: 'checkbox' }); rw.checked = !!S.reichweite;
    rw.addEventListener('change', function () { S.reichweite = rw.checked; if (S.reichweite) used = true; save(); apply(true); render(); });
    function zahlFeld(wert, min, max, titel) {
      var i = el('input', { type: 'number', min: String(min), max: String(max), step: '1', value: String(wert), title: titel });
      return i;
    }
    var rwF = zahlFeld(S.reichFaktor || 100, 1, 1000, 'Reichweite ×');
    var rdF = zahlFeld(S.radiusFaktor || 4, 1, 20, 'Radius ×');
    var wcF = zahlFeld(S.wuchtFaktor || 5, 1, 50, 'Wucht ×');
    function rwNeu() {
      S.reichFaktor = Math.max(1, Math.min(1000, Math.round(Number(rwF.value) || 1)));
      S.radiusFaktor = Math.max(1, Math.min(20, Math.round(Number(rdF.value) || 1)));
      S.wuchtFaktor = Math.max(1, Math.min(50, Math.round(Number(wcF.value) || 1)));
      rwF.value = String(S.reichFaktor); rdF.value = String(S.radiusFaktor); wcF.value = String(S.wuchtFaktor);
      save(); apply(true); render();
    }
    rwF.addEventListener('change', rwNeu); rdF.addEventListener('change', rwNeu); wcF.addEventListener('change', rwNeu);
    // ---- Koop-Modus: genau so viel abbauen, wie die Crew auch sieht (1.5.48) ----
    // Der Host nimmt von einem Gast nur Schaeden an, die in seinen Grenzen liegen
    // (Radius 14, Durchschlag 60, Trefferpunkt 170 m). Mit dem Koop-Modus bleiben wir
    // knapp darunter - dann sieht die Crew jedes Loch, und es wird trotzdem zuegig
    // abgebaut. Drei Regler zum Ziehen: Weite, Lochgroesse, Durchschlag.
    var kWerkMeld = el('div', { class: 'sub', text: '' });
    function kWerkSag(t, gut) { kWerkMeld.style.color = gut === false ? '#fca5a5' : '#86efac'; kWerkMeld.textContent = t; }
    function koopWerte() {
      S.koopRadius = Math.max(1, Math.min(14, Math.round(Number(S.koopRadius) || 14)));
      S.koopWucht = Math.max(1, Math.min(60, Math.round(Number(S.koopWucht) || 60)));
      S.koopWeite = Math.max(1, Math.min(170, Math.round(Number(S.koopWeite) || 170)));
      save(); apply(true);
    }
    function koopRegler(titel, feld, min, max, einheit) {
      var wert = Math.max(min, Math.min(max, Math.round(Number(S[feld]) || max)));
      var out = el('span', { class: 'pct', text: wert + (einheit ? ' ' + einheit : '') });
      var rg = el('input', { type: 'range', min: String(min), max: String(max), step: '1', value: String(wert), title: titel });
      var nr = el('input', { type: 'number', min: String(min), max: String(max), step: '1', value: String(wert) });
      function set(v, from) {
        v = Math.max(min, Math.min(max, Math.round(Number(v) || min)));
        S[feld] = v;
        out.textContent = v + (einheit ? ' ' + einheit : '');
        if (from !== rg) rg.value = String(v);
        if (from !== nr) nr.value = String(v);
        save(); apply(true);
      }
      rg.addEventListener('input', function () { set(rg.value, rg); });
      nr.addEventListener('change', function () { set(nr.value, nr); });
      return el('div', { class: 'row' }, [el('span', { class: 'nm', text: titel }), rg, out, nr]);
    }
    var ladW = get(function () { return game().stats; });
    panel.appendChild(section('werkzeug', 'Werkzeug & Laser: Reichweite, Radius, Wucht', [
      el('label', { class: 'tg' }, [rw, el('span', { text: 'Riesen-Reichweite: Laser & Plasma treffen über die ganze Karte, ein Schlag geht bis ans andere Ende' })]),
      el('div', { class: 'row' }, [el('span', { class: 'nm', text: 'Reichweite ×' }), rwF, el('span', { class: 'nm', text: 'Radius ×' }), rdF, el('span', { class: 'nm', text: 'Wucht ×' }), wcF]),
      el('div', { class: 'row' }, [
        el('button', { text: 'Laser über die ganze Karte', onclick: function () {
          S.reichweite = true; S.reichFaktor = 1000; S.radiusFaktor = 8; S.wuchtFaktor = 10;
          used = true; save(); apply(true); render();
          toast('Reichweite ×1000: der Strahl geht jetzt quer über den ganzen Asteroiden.', true);
        } }),
        el('button', { text: 'Sanft (×100)', onclick: function () {
          S.reichweite = true; S.reichFaktor = 100; S.radiusFaktor = 3; S.wuchtFaktor = 4;
          used = true; save(); apply(true); render();
        } }),
        el('button', { class: 'red', text: 'Alles normal', onclick: function () {
          S.reichweite = false; save(); apply(true); render();
        } })
      ]),
      // ---- Koop-Modus mit Reglern (1.5.48) ----
      (function () {
        var b = el('input', { type: 'checkbox' }); b.checked = S.koopWerk !== false;
        b.addEventListener('change', function () {
          S.koopWerk = !!b.checked; save(); apply(true);
          kWerkSag(S.koopWerk
            ? 'Koop-Modus an: alles bleibt in dem Bereich, den der Host von einem Gast annimmt.'
            : 'Koop-Modus aus: der Laser darf wieder riesig werden – als Gast lehnt der Host zu große Schläge dann still ab.', true);
          render();
        });
        return el('label', { class: 'tg' }, [b, el('span', { text: 'Koop-Modus: nur so viel abbauen, wie die Crew auch sieht (nicht zu viel, nicht zu wenig)' })]);
      })(),
      koopRegler('Trefferweite', 'koopWeite', 20, 170, 'm'),
      koopRegler('Lochgröße', 'koopRadius', 2, 14, ''),
      koopRegler('Durchschlag', 'koopWucht', 10, 60, ''),
      el('div', { class: 'row' }, [
        el('button', { class: 'pri', text: 'Richtig einstellen (170 m · 14 · 60)', onclick: function () {
          S.koopWerk = true; S.koopWeite = 170; S.koopRadius = 14; S.koopWucht = 60;
          S.reichweite = true; save(); apply(true); render();
          kWerkSag('Eingestellt: bis 170 m Entfernung, Lochgröße 14, Durchschlag 60 – das ist genau das Maximum, das der Host von einem Gast annimmt.', true);
        } }),
        el('button', { text: 'Vorsichtig (60 m · 6 · 20)', onclick: function () {
          S.koopWerk = true; S.koopWeite = 60; S.koopRadius = 6; S.koopWucht = 20;
          S.reichweite = true; save(); apply(true); render();
          kWerkSag('Vorsichtig eingestellt: bis 60 m, Lochgröße 6, Durchschlag 20 – kleinere Löcher, dafür überall sicher.', true);
        } }),
        el('button', { text: 'Grenzen zeigen', onclick: function () {
          var g2 = istGast() ? 'Gast' : (online() ? 'Host' : 'solo');
          kWerkSag('Du bist ' + g2 + '. Der Host nimmt von Gästen: Trefferpunkt bis 170 m, Radius bis 14, Durchschlag bis 60. Aktuell eingestellt: ' +
            S.koopWeite + ' m · Radius ' + S.koopRadius + ' · Durchschlag ' + S.koopWucht + '.', true);
        } })
      ]),
      kWerkMeld,
      el('div', { class: 'sub', text: 'So findest du die richtige Mitte: bleibt unter den Grenzen des Hosts, dann sieht jeder in der Crew deine Löcher und es wird trotzdem flott abgebaut. Ziehe die Regler nach links, wenn die Crew mitkommen soll (kleinere Löcher, weniger Trümmer) – nach rechts, wenn du schneller vorankommen willst. Als Host gelten diese Grenzen nicht, da sehen alle sowieso, was du abbaust.' }),
      el('div', { class: 'sub', text: 'Reichweite: ×1000 heißt Laser (14 m) trifft auf 14.000 m, Plasma (18 m) auf 18.000 m – praktisch überall. Radius: wie groß das Loch je Schlag wird. Wucht: wie hartes Gestein noch bricht. Beim Umschalten einmal kurz warten, die Werte greifen mit dem nächsten Werkzeugwechsel sofort.' + (ladW && typeof ladW.reach === 'number' ? ' Aktuell: Reichweite ' + Math.round(ladW.reach) + ' m.' : '') })
    ]));

    // Hacker-Modus (Koop)
    panel.appendChild(section('hacker', 'Hacker-Modus (Koop)', [
      el('div', { class: 'sub', text: 'Ein Knopf für den Rundum-Effekt. Als Host sehen und spüren das alle in deiner Lobby: der Laser reicht quer über den Asteroiden, Drohnen im Schwarm, Geschütze mit riesigem Radius, Kasse bleibt voll. Als Gast wirkt es nur bei dir.' }),
      el('div', { class: 'row' }, [
        el('button', { text: 'Hacker-Modus AN', onclick: function () {
          S.reichweite = true; S.reichFaktor = 500; S.radiusFaktor = 6; S.wuchtFaktor = 10;
          S.laderaum = true; S.luft = true; S.inf = true;
          Object.keys(get(function () { return api().drones(); }) || {}).forEach(function (k) { S.drohnen[k] = 25; });
          Object.keys(get(function () { return api().modules(); }) || {}).forEach(function (k) {
            var d = get(function () { return api().modules()[k]; });
            if (d && (d.kind === 'gun' || d.kind === 'strike')) S.blast[d.id] = { r: 20, p: 20 };
          });
          used = true; save(); apply(true);
          get(function () { if (S.inf) { game().state.credits = S.infAmount; } });
          render();
          toast('Hacker-Modus an: Laser quer über den Asteroiden, Drohnen im Schwarm, dicke Geschütze, Kasse voll.', true);
        } }),
        el('button', { class: 'red', text: 'Hacker-Modus AUS', onclick: function () {
          S.reichweite = false; S.laderaum = false; S.luft = false; S.inf = false;
          S.drohnen = {}; S.blast = {};
          save(); apply(true); render();
          toast('Hacker-Modus aus – alles wieder normal.', true);
        } })
      ])
    ]));

    // Metallpreise
    var mats = list(get(function () { return A.mats(); }));
    var matRows = mats.map(function (m) {
      var t = m.mat, p = Number(S.pct[t]) || 0;
      var nm = get(function () { return A.matName(t); }) || ('Erz ' + t);
      var out = el('span', { class: 'pct', text: (p > 0 ? '+' : '') + p + ' %' });
      var r = el('input', { type: 'range', min: '-100', max: '1000', step: '10', value: String(p) });
      var n = el('input', { type: 'number', min: '-100', max: '1000', step: '10', value: String(p) });
      function setP(v, from) {
        v = Math.max(-100, Math.min(1000, Math.round(Number(v) || 0)));
        if (v) S.pct[t] = v; else delete S.pct[t];
        if (v) used = true;
        out.textContent = (v > 0 ? '+' : '') + v + ' %';
        if (from !== r) r.value = String(v);
        if (from !== n) n.value = String(v);
        save();
      }
      r.addEventListener('input', function () { setP(r.value, r); });
      n.addEventListener('change', function () { setP(n.value, n); });
      return el('div', { class: 'row' }, [el('span', { class: 'nm', text: nm + ' (' + m.price + ')' }), r, n, out]);
    });
    var allN = el('input', { type: 'number', min: '-100', max: '1000', step: '10', value: '0' });
    panel.appendChild(section('preise', 'Metallpreise (−100 % … +1000 %)', [
      el('div', { class: 'row' }, [
        el('span', { class: 'nm', text: 'Alle auf einmal:' }), allN,
        el('button', { text: 'Für alle setzen', onclick: function () { var v = Math.max(-100, Math.min(1000, Math.round(Number(allN.value) || 0))); mats.forEach(function (m) { if (v) S.pct[m.mat] = v; else delete S.pct[m.mat]; }); if (v) used = true; save(); render(); } }),
        el('button', { class: 'red', text: 'Zurücksetzen', onclick: function () { S.pct = {}; save(); render(); } })
      ]),
      el('div', { class: 'sub', text: '−100 % = wertlos, 0 % = normal, +1000 % = elfmal so viel. Gilt beim Verkaufen und in der Preisanzeige.' })
    ].concat(matRows)));

    // Upgrades
    var groups = [
      ['skills', 'Fähigkeiten (u. a. Glück, Ladung, Luft)', function () { return A.skills(); }, function () { return st.skills; }, true],
      ['toolUps', 'Werkzeug-Upgrades (Schlagkraft, Tempo, Radius)', function () { return A.toolUps(); }, function () { return st.toolUps; }, true],
      ['gunUps', 'Schiffsgeschütze', function () { return A.gunUps(); }, function () { return st.gunUps; }, true],
      ['chargeUps', 'Sprengladungen', function () { return A.chargeUps(); }, function () { return st.chargeUps; }, false]
    ];
    groups.forEach(function (gr) {
      var defs = list(get(gr[2]));
      if (!defs.length || !get(gr[3])) return;
      var rows = defs.map(function (d) { return levelRow(d, function () { return get(gr[3]); }, gr[4]); });
      rows.unshift(el('div', { class: 'row' }, [
        el('button', { text: 'Alle auf Max', onclick: function () { var o = get(gr[3]); defs.forEach(function (d) { var m = Number(d.max); if (isFinite(m)) o[d.id] = m; }); apply(gr[4]); } }),
        el('button', { class: 'red', text: 'Alle auf 0', onclick: function () { var o = get(gr[3]); defs.forEach(function (d) { o[d.id] = 0; }); apply(gr[4]); } })
      ]));
      panel.appendChild(section(gr[0], gr[1], rows));
    });

    // Schiffswaffen
    var mods = get(function () { return A.modules(); }) || {};
    var guns = Object.keys(mods).map(function (k) { return mods[k]; }).filter(function (d) { return d && (d.kind === 'gun' || d.kind === 'strike'); });
    if (guns.length) {
      var STUFEN = [1, 2, 3, 5, 10, 20, 50, 100, 200, 500, 1000];
      var gunRows = [
        el('div', { class: 'sub', text: 'Gilt für die Geschütze am Schiff. Radius = wie groß das Loch wird, Kraft = wie hartes Gestein noch zerbricht. Ab etwa ×20 erwischt ein Orbitalschlag oder Kollapsar schon den ganzen Asteroiden – mehr bringt dann nichts mehr, kann aber kurz ruckeln.' }),
        el('div', { class: 'row' }, [
          el('button', { text: 'Alle ×20', onclick: function () { guns.forEach(function (d) { S.blast[d.id] = { r: 20, p: 20 }; }); used = true; save(); render(); } }),
          el('button', { text: 'Alle ×1000', onclick: function () { guns.forEach(function (d) { S.blast[d.id] = { r: 1000, p: 100 }; }); used = true; save(); render(); } }),
          el('button', { class: 'red', text: 'Alle normal', onclick: function () { S.blast = {}; save(); render(); } })
        ])
      ];
      guns.forEach(function (d) {
        var cur = S.blast[d.id] || { r: 1, p: 1 };
        function stufe(v) { var i = 0; while (i < STUFEN.length - 1 && STUFEN[i] < v) i++; return i; }
        var out = el('span', { class: 'pct', text: '×' + cur.r });
        var r = el('input', { type: 'range', min: '0', max: String(STUFEN.length - 1), step: '1', value: String(stufe(cur.r)) });
        var pw = el('input', { type: 'number', min: '1', max: '100', step: '1', value: String(cur.p), title: 'Kraft ×1 … ×100' });
        function setB() {
          var rv = STUFEN[Number(r.value)] || 1, pv = Math.max(1, Math.min(100, Math.round(Number(pw.value) || 1)));
          if (rv > 1 || pv > 1) { S.blast[d.id] = { r: rv, p: pv }; used = true; } else delete S.blast[d.id];
          out.textContent = '×' + rv; save();
        }
        r.addEventListener('input', setB); pw.addEventListener('change', setB);
        gunRows.push(el('div', { class: 'row' }, [el('span', { class: 'nm', text: label(d) }), el('span', { text: 'Radius' }), r, out, el('span', { text: 'Kraft ×' }), pw]));
      });
      panel.appendChild(section('waffen', 'Schiffswaffen: Explosionsradius ×1 … ×1000', gunRows));
    }

    // Drohnen
    var drones = get(function () { return A.drones(); }) || {};
    var dUps = get(function () { return A.droneUps(); }) || {};
    var dRows = [
      el('div', { class: 'sub', text: 'Anzahl = wie viele Drohnen dieser Sorte gleichzeitig fliegen (0 = normal, also 1 + Schwarm-Stufe; höchstens ' + MAX_DROHNEN + '). Gilt beim nächsten Drohnen-Start – oder sofort mit „Drohnen neu starten“. Jede Drohne ist ein eigenes 3D-Modell mit eigener Steuerung: ab etwa 50 pro Sorte kann es ruckeln, mehrere hundert gehen nur auf starken PCs flüssig – lieber langsam hochdrehen.' }),
      el('div', { class: 'row' }, [
        el('button', { text: 'Alle auf 10', onclick: function () { Object.keys(drones).forEach(function (k) { S.drohnen[k] = 10; }); used = true; save(); render(); } }),
        el('button', { text: 'Alle auf 25', onclick: function () { Object.keys(drones).forEach(function (k) { S.drohnen[k] = 25; }); used = true; save(); render(); } }),
        el('button', { text: 'Alle auf 100', onclick: function () { Object.keys(drones).forEach(function (k) { S.drohnen[k] = 100; }); used = true; save(); render(); } }),
        el('button', { class: 'red', text: 'Alle normal', onclick: function () { S.drohnen = {}; save(); render(); } }),
        el('button', { text: 'Drohnen neu starten', onclick: function () {
          var g = game();
          try { if (g.run && !g.away && g.state.shipDrones && typeof g.launchDrones === 'function') { g.launchDrones(); } else { alert('Geht nur, während du auf dem Asteroiden bist und die Schiffsdrohnen an sind.'); } } catch (e) { alert('Neustart der Drohnen ging nicht: ' + e.message); }
        } })
      ])
    ];
    Object.keys(drones).forEach(function (id) {
      var d = drones[id], have = (st.drones || []).indexOf(id) >= 0;
      var anz = el('input', { type: 'number', min: '0', max: String(MAX_DROHNEN), step: '1', value: String(S.drohnen[id] || 0), title: 'Anzahl (0 = normal)' });
      anz.addEventListener('change', function () {
        var v = Math.max(0, Math.min(MAX_DROHNEN, Math.round(Number(anz.value) || 0)));
        anz.value = String(v);
        if (v > 0) { S.drohnen[id] = v; used = true; } else delete S.drohnen[id];
        save();
      });
      dRows.push(el('div', { class: 'row' }, [
        el('span', { class: 'nm', text: label(d) + (have ? ' ✔' : '') }),
        have ? null : el('button', { text: 'Holen', onclick: function () { giveDrone(id); apply(false); } }),
        el('span', { text: 'Anzahl' }), anz
      ]));
      if (have && dUps[id]) {
        if (!st.droneUps) st.droneUps = {};
        if (!st.droneUps[id]) st.droneUps[id] = {};
        list(dUps[id]).forEach(function (u) {
          var r = levelRow(u, function () { return game().state.droneUps[id]; }, false);
          if (r) { r.style.paddingLeft = '16px'; dRows.push(r); }
        });
      }
    });
    if (dRows.length) panel.appendChild(section('drohnen', 'Drohnen', dRows));

    // ---- Tasten selbst belegen ----
    var tkMeld = el('div', { class: 'sub', text: '' });
    function tkSag(txt, gut) { tkMeld.style.color = gut === false ? '#fca5a5' : '#86efac'; tkMeld.textContent = txt; }
    var tkRows = Object.keys(TASTEN_STD).map(function (name) {
      return el('div', { class: 'row' }, [
        el('span', { class: 'nm', text: TASTEN_TXT[name] }),
        el('span', { class: 'pct', text: tasteName(tasteVon(name)) }),
        el('button', { text: 'Taste festlegen', onclick: function () { tasteFangenStart(name, tkMeld); } }),
        el('button', { text: 'Aus', onclick: function () { tasteSetzen(name, ''); render(); } })
      ]);
    });
    panel.appendChild(section('tasten', 'Tasten selbst belegen', [
      el('div', { class: 'sub', text: 'Jede Aktion lässt sich auf eine beliebige Taste legen – die Tasten wirken auch, wenn das Menü zu ist. Auf „Taste festlegen“ drücken und dann die gewünschte Taste drücken (Esc bricht ab). Buchstaben und Zahlen gehen auch; in einem Eingabefeld tippen bleibt normal. Entf bleibt für das Menü selbst.' })
    ].concat(tkRows, [
      el('div', { class: 'row' }, [
        el('button', { text: 'Alle zurücksetzen', onclick: function () { S.tasten = {}; save(); render(); } })
      ]),
      tkMeld,
      el('div', { class: 'sub', text: 'Standard: F4 alles geben · F6 alles putzen · F7 sofort zum Lander · F8 Sieg jetzt · F9 Tag 10 + Sieg · F10 Tag 1 + Sieg. Ohne Taste (selbst festlegen): Tag 5 + Sieg, alle rauswerfen, zum nächsten Mitspieler teleportieren.' })
    ])));

    // ---- Kombi: eine Taste, mehrere Aktionen ----
    var kbAn = el('input', { type: 'checkbox' }); kbAn.checked = !!kombi().an;
    kbAn.addEventListener('change', function () { kombi().an = kbAn.checked; save(); });
    function kbHaken(aktion) {
      var c = el('input', { type: 'checkbox' }); c.checked = kombi().was.indexOf(aktion) >= 0;
      c.addEventListener('change', function () {
        var k = kombi(), i = k.was.indexOf(aktion);
        if (c.checked && i < 0) k.was.push(aktion);
        if (!c.checked && i >= 0) k.was.splice(i, 1);
        save();
      });
      return el('label', { class: 'tg' }, [c, el('span', { text: TASTEN_TXT[aktion] })]);
    }
    panel.appendChild(section('kombi', 'Eine Taste, alles zusammen (Kombi)', [
      el('label', { class: 'tg' }, [kbAn, el('span', { text: 'Kombi-Taste benutzen (eine Taste löst den ganzen Ablauf aus)' })]),
      el('div', { class: 'row' }, [
        el('span', { class: 'nm', text: 'Kombi-Taste:' }),
        el('span', { class: 'pct', text: tasteName(kombi().taste) }),
        el('button', { text: 'Taste festlegen', onclick: function () { tasteFangenStart('kombi', tkMeld); } }),
        el('button', { text: 'Aus', onclick: function () { kombi().taste = ''; kombi().an = false; save(); render(); } })
      ])
    ].concat(Object.keys(TASTEN_STD).filter(function (a) { return a !== 'raus'; }).map(kbHaken), [
      el('div', { class: 'row' }, [
        el('button', { text: 'Jetzt einmal ausführen', onclick: function () { kombiLauf(); } })
      ]),
      el('div', { class: 'sub', text: 'Die Aktionen laufen in der Reihenfolge der Liste oben. Typisch: alles geben → alles putzen → sofort zum Lander → Sieg eintragen. „Alle rauswerfen“ bleibt absichtlich draußen, damit die Taste niemanden versehentlich erwischt.' })
    ])));

    // Putzen & Waschen
    var turbo = el('input', { type: 'checkbox' }); turbo.checked = !!S.sprayTurbo;
    turbo.addEventListener('change', function () { S.sprayTurbo = turbo.checked; if (S.sprayTurbo) used = true; save(); tick(); });
    var meld = el('div', { class: 'sub', text: '' });
    function sag(txt, gut) { meld.style.color = gut ? '#86efac' : '#fca5a5'; meld.textContent = txt; }
    function putzKnopf(text, was) {
      return el('button', { text: text, onclick: function () {
        sag('Einen Moment …', true);
        putzLauf(was, 0, function (txt, gut) { sag(txt, gut); });
      } });
    }
    panel.appendChild(section('putzen', 'Putzen & Waschen (Restaurator, Sprüher)', [
      el('div', { class: 'row' }, [
        putzKnopf('ALLES PUTZEN (Schiff + Lander)', 'alles'),
        putzKnopf('Ganzes Schiff sauber + restauriert', 'schiff'),
        putzKnopf('Lander komplett waschen', 'lander')
      ]),
      meld,
      el('div', { class: 'row' }, [
        el('button', { text: 'Lage prüfen', onclick: function () { sag(putzLage(), true); } })
      ]),
      el('label', { class: 'tg' }, [turbo, el('span', { text: 'Sprüher-Turbo: Reiniger, Restaurator und Lander-Sprühpistole mit viel größerer Reichweite und Fläche, Kartusche und Waschzeit bleiben voll' })]),
      el('div', { class: 'sub', text: 'Die Knöpfe laden das Schiff bei Bedarf selbst nach (kann ein paar Sekunden dauern). Als Host verteilt das Spiel den neuen Zustand über persist() an die Crew – die anderen sehen das Schiff dann ebenfalls sauber. Als Gast wirkt es nur bei dir. Räume, Urkunden, Wasch-Boni und Geld rechnet das Spiel selbst nach.' })
    ]));

    // Freischalten
    panel.appendChild(section('frei', 'Alles freischalten', [
      el('div', { class: 'row' }, [
        el('button', { text: 'Alle Werkzeuge', onclick: function () { giveTools(); apply(true); } }),
        el('button', { text: 'Alle Drohnen', onclick: function () { Object.keys(drones).forEach(giveDrone); apply(false); } }),
        el('button', { text: 'ALLES (inkl. Upgrades max)', onclick: function () {
          giveTools(); Object.keys(drones).forEach(giveDrone);
          groups.forEach(function (gr) { var o = get(gr[3]); if (!o) return; list(get(gr[2])).forEach(function (d) { var m = Number(d.max); if (isFinite(m)) o[d.id] = m; }); });
          var s = game().state;
          Object.keys(dUps).forEach(function (id) { if (!s.droneUps[id]) s.droneUps[id] = {}; list(dUps[id]).forEach(function (u) { var m = Number(u.max); if (isFinite(m)) s.droneUps[id][u.id] = m; }); });
          apply(true);
        } })
      ]),
      el('div', { class: 'sub', text: 'Tipp: Speichere vorher einen eigenen Spielstand, falls du später ohne Cheats weiterspielen willst.' })
    ]));

    // Erfolge
    var ach = el('input', { type: 'checkbox' }); ach.checked = !!S.blockAch;
    ach.addEventListener('change', function () { S.blockAch = ach.checked; save(); });
    panel.appendChild(section('erfolge', 'Steam-Erfolge', [
      el('label', { class: 'tg' }, [ach, el('span', { text: 'Erfolge sperren, sobald gecheatet wurde (empfohlen)' })]),
      el('div', { class: 'sub', text: used ? 'In dieser Sitzung wurde gecheatet.' : 'Noch nicht gecheatet in dieser Sitzung.' })
    ]));

    // ---- Koop: Sitzungen & Passwoerter ----
    var pwAutoOn = el('input', { type: 'checkbox' }); pwAutoOn.checked = S.pwAuto !== false;
    pwAutoOn.addEventListener('change', function () { S.pwAuto = pwAutoOn.checked; save(); render(); });
    var pwMeld = el('div', { class: 'sub', text: '' });
    var neuCode = el('input', { type: 'text', placeholder: 'Sitzungscode' });
    var neuPw = el('input', { type: 'text', placeholder: 'Passwort' });
    var pwRows = Object.keys(S.pw || {}).map(function (code) {
      return el('div', { class: 'row' }, [
        el('span', { class: 'nm', text: code }),
        el('span', { class: 'pct', text: '••••' }),
        el('button', { text: 'Zeigen', onclick: function () { pwMeld.style.color = '#e2e8f0'; pwMeld.textContent = 'Passwort für ' + code + ': ' + S.pw[code]; } }),
        el('button', { class: 'red', text: 'Löschen', onclick: function () { delete S.pw[code]; save(); render(); } })
      ]);
    });
    panel.appendChild(section('koop', 'Koop: Sitzungen & Passwörter', [
      el('label', { class: 'tg' }, [pwAutoOn, el('span', { text: 'Passwort automatisch eintragen und beim Beitreten merken' })]),
      el('div', { class: 'row' }, [
        el('span', { class: 'nm', text: 'Passwort merken:' }), neuCode, neuPw,
        el('button', { text: 'Merken', onclick: function () {
          var c = String(neuCode.value || '').trim(), p = String(neuPw.value || '');
          if (!c || !p) { pwMeld.style.color = '#fca5a5'; pwMeld.textContent = 'Bitte Sitzungscode und Passwort eintragen.'; return; }
          if (!S.pw) S.pw = {};
          S.pw[c] = p; save(); render();
          pwMeld.style.color = '#86efac'; pwMeld.textContent = 'Passwort für ' + c + ' gemerkt.';
        } })
      ]),
      pwMeld
    ].concat(pwRows.length ? pwRows : [el('div', { class: 'sub', text: 'Noch kein Passwort gemerkt. Sobald du einer Passwort-Sitzung beitrittst, wird es automatisch gemerkt (Feld verlassen oder auf Beitreten klicken).' }), el('div', { class: 'sub', text: 'Gespeichert wird nur auf diesem PC (localStorage des Spiels), für andere unsichtbar.' })])));

    // ---- Koop: was als Gast wirklich geht (1.5.46) ----
    // Der Host fuehrt den Spielstand; ein Gast bekommt ihn laufend kopiert. Alles, was
    // nur in deiner Kopie steht (Geld, Werkzeuge, Upgrades, Laderaum, Luft, Seil,
    // Reichweite bis zur Host-Grenze), laesst sich hier jeden Moment wieder setzen.
    // Was der Host entscheidet (Tag, Asteroid, gemeinsame Kasse, Crew-Upgrades), bleibt
    // ihm vorbehalten - das steht ehrlich darunter.
    var gastMeld = el('div', { class: 'sub', text: '' });
    function gastSag(t, gut) { gastMeld.style.color = gut === false ? '#fca5a5' : '#86efac'; gastMeld.textContent = t; }
    function gastPaketAn(an) {
      S.gastHalt = !!an; S.inf = !!an; S.laderaum = !!an; S.luft = !!an;
      S.lokal = true;
      if (an) { S.reichweite = true; S.koopSicher = true; } else { S.reichweite = false; }
      save(); used = true;
      try { apply(true); } catch (e) {}
      try { laderaumHalten(); } catch (e) {}
      try { gastHalten(); } catch (e) {}
      gastSag(an
        ? 'Gast-Paket an: Geld voll, Werkzeuge und Upgrades auf Max werden bei dir gehalten, Laderaum unbegrenzt, Luft voll, Werkzeug bis an die Host-Grenze. Käufe laufen auf deinem Spielstand.'
        : 'Gast-Paket aus – die normalen Schalter sind zurückgestellt.', true);
      try { render(); } catch (e) {}
    }
    function gastSchalter(text, feld, nach) {
      var b = el('input', { type: 'checkbox' });
      b.checked = !!S[feld];
      b.addEventListener('change', function () {
        S[feld] = !!b.checked;
        if (b.checked) used = true;
        save();
        if (nach) { try { nach(b.checked); } catch (e) {} }
        render();
      });
      return el('label', { class: 'tg' }, [b, el('span', { text: text })]);
    }
    panel.appendChild(section('gast', 'Koop: was als Gast geht (Gast-Paket)', [
      el('div', { class: 'row' }, [
        el('button', { class: 'pri', text: 'GAST-PAKET AN', onclick: function () { gastPaketAn(true); } }),
        el('button', { class: 'red', text: 'Gast-Paket aus', onclick: function () { gastPaketAn(false); } }),
        el('button', { text: 'Lage zeigen', onclick: function () { gastSag(gastLage(), true); } })
      ]),
      gastSchalter('Werkzeuge, Fähigkeiten und Upgrades bei mir auf Max halten (der Host überschreibt sie sonst laufend)', 'gastHalt', function () { gastHalten(); }),
      gastSchalter('Geld bei mir voll halten (Kontostand bleibt bei ' + fmt(S.infAmount) + ')', 'inf', function () { tick(); }),
      gastSchalter('Laderaum unbegrenzt (Rucksack und Schiff)', 'laderaum', function () { laderaumHalten(); }),
      gastSchalter('Unendlich Luft', 'luft', function () { luftHalten(); }),
      gastSchalter('Käufe laufen auf meinem Spielstand (mit meinem Geld)', 'lokal', null),
      el('div', { class: 'row' }, [
        el('button', { text: 'SOFORT ZUM LANDER', onclick: function () { var r = sofortLander(); gastSag(r.text, r.ok); } }),
        el('button', { text: 'Seil unbegrenzt', onclick: function () {
          S.seil = !S.seil; save();
          if (!S.seil) seilNormal(); else seilHalten();
          gastSag(S.seil ? 'Seil reicht jetzt über den ganzen Asteroiden.' : 'Seil wieder normal.', true);
          render();
        } })
      ]),
      gastMeld,
      el('div', { class: 'sub', text: 'Was als Gast geht: alles, was dein eigenes Spiel rechnet – Position (sofort zum Lander, Seil), Laderaum, Luft, Werkzeug-Reichweite bis zur Host-Grenze (Radius 14, Durchschlag 60, Trefferpunkt 170 m), eigene Käufe und eigene Upgrades. Der Host kopiert seinen Spielstand laufend zu dir, darum zieht das Halten die Werte viermal pro Sekunde wieder nach.' }),
      el('div', { class: 'sub', text: 'Was als Gast NICHT geht: Tag und Sieg setzen, den Asteroiden leeren, die gemeinsame Kasse füllen (das Spiel nimmt von Gästen nur 1000 alle 5 Sekunden), Crew-Upgrades und Crew-Geschütze. Das entscheidet immer der Host – dort wirkt jede Aktion nur, wenn du selbst der Host bist.' })
    ]));

    // ---- Koop: alle Stimmen gleichzeitig regeln ----
    var stimMeld = el('div', { class: 'sub', text: '' });
    var ichStumm = el('input', { type: 'checkbox' }); ichStumm.checked = !!S.stumm;
    ichStumm.addEventListener('change', function () {
      S.stumm = ichStumm.checked; save();
      try { globalThis.__naStumm = !!S.stumm; } catch (e) {}
      try { if (S.stumm && game().voice) game().voice.talk(false); } catch (e) {}
      stimMeld.style.color = '#86efac';
      stimMeld.textContent = S.stumm ? 'Dein Mikrofon ist jetzt für die ganze Runde aus – niemand hört dich, egal ob Push-to-Talk, offen oder Push-to-Mute eingestellt ist.' : 'Dein Mikrofon ist wieder normal.';
      render();
    });
    function koopIds() {
      var out = [];
      try {
        Array.prototype.forEach.call(document.querySelectorAll('#coop button[data-coop="voice"][data-id]'), function (b) {
          if (b.dataset && b.dataset.id && out.indexOf(b.dataset.id) < 0) out.push(b.dataset.id);
        });
      } catch (e) {}
      return out;
    }
    function stimmenAlle(faktor, fest) {
      var A = null;
      try { A = globalThis.__naCoop || null; } catch (e) {}
      if (!A || typeof A.setGain !== 'function') return 'Noch nicht bereit – öffne einmal das Koop-Fenster (ESC → Koop), dann nochmal drücken.';
      var ids = koopIds();
      if (!ids.length) return 'Keine Mitspieler in der Stimmen-Liste. Öffne im Koop-Fenster die Crew, damit die Regler da sind.';
      var zahl = 0;
      ids.forEach(function (id) {
        var jetzt = typeof A.gain === 'function' ? Number(A.gain(id)) : 1;
        if (!isFinite(jetzt)) jetzt = 1;
        var neu = (fest !== undefined ? fest : jetzt * faktor);
        neu = Math.max(0, Math.min(2, Math.round(neu * 100) / 100));
        try { A.setGain(id, neu); zahl++; } catch (e) {}
      });
      return zahl + ' Stimme(n) gesetzt – Regler im Koop-Fenster ziehen nach.';
    }
    panel.appendChild(section('stimmen', 'Koop: alle Stimmen gleichzeitig', [
      el('div', { class: 'row' }, [
        el('button', { text: 'Alle lauter', onclick: function () { stimMeld.style.color = '#86efac'; stimMeld.textContent = stimmenAlle(1.25); } }),
        el('button', { text: 'Alle leiser', onclick: function () { stimMeld.style.color = '#86efac'; stimMeld.textContent = stimmenAlle(0.8); } }),
        el('button', { text: 'Alle stumm', onclick: function () {
          var A = null; try { A = globalThis.__naCoop || null; } catch (e) {}
          var ids = koopIds();
          if (!A || !A.setMuted || !ids.length) { stimMeld.style.color = '#fca5a5'; stimMeld.textContent = 'Noch nicht bereit – Koop-Fenster einmal öffnen.'; return; }
          ids.forEach(function (id) { try { A.setMuted(id, true); } catch (e) {} });
          stimMeld.style.color = '#86efac'; stimMeld.textContent = 'Alle Mitspieler stumm.';
        } }),
        el('button', { class: 'red', text: 'Alle normal', onclick: function () { stimMeld.style.color = '#86efac'; stimMeld.textContent = stimmenAlle(1, 1); } })
      ]),
      el('label', { class: 'tg' }, [ichStumm, el('span', { text: 'Ich bin für die ganze Runde stumm – Mikrofon komplett aus, egal wie Push-to-Talk eingestellt ist' })]),
      stimMeld,
      el('div', { class: 'sub', text: 'Wirkt auf die Crew-Stimmen (0 = aus, 1 = normal, 2 = doppelt so laut). Gilt nur bei dir auf dem Kopfhörer – die anderen hören sich unverändert.' })
    ]));

    // ---- Koop: Schlaggröße (damit die Crew die Löcher sieht) ----
    var ksMeld = el('div', { class: 'sub', text: '' });
    var koopSich = el('input', { type: 'checkbox' }); koopSich.checked = S.koopSicher !== false;
    koopSich.addEventListener('change', function () {
      S.koopSicher = koopSich.checked; save(); apply(true);
      ksMeld.style.color = S.koopSicher ? '#86efac' : '#fca5a5';
      ksMeld.textContent = S.koopSicher
        ? 'Koop-sicher an: Radius höchstens 14, Durchschlag höchstens 60 – damit nimmt der Host jeden Schlag an, und alle sehen die Löcher.'
        : 'Koop-sicher aus: der Laser darf wieder riesig werden, aber der Host lehnt zu große Schläge still ab – dann sieht die Crew nichts.';
      render();
    });
    function ksLage() {
      var st2 = null;
      try { st2 = game().coop.link.client.replica.stats; } catch (e) {}
      var teile = ['Du bist ' + (istGast() ? 'Gast' : (online(g) ? 'Host' : 'solo')) + '.'];
      if (istGast()) teile.push('Der Host erlaubt: Radius höchstens 14, Durchschlag höchstens 60, Trefferpunkt höchstens 170 m entfernt.');
      if (st2) teile.push('Rückmeldungen: ' + (st2.confirmed || 0) + ' bestätigt, ' + (st2.corrected || 0) + ' korrigiert, ' + (st2.uncarved || 0) + ' zurückgenommen.');
      return teile.join(' ');
    }
    panel.appendChild(section('koopSchlag', 'Koop: Schläge für alle sichtbar', [
      el('label', { class: 'tg' }, [koopSich, el('span', { text: 'Koop-sicher: Schlaggröße auf das begrenzen, was der Host von einem Gast annimmt (Radius 14, Durchschlag 60). Nur so sehen die anderen deine Löcher.' })]),
      el('div', { class: 'row' }, [el('button', { text: 'Lage zeigen', onclick: function () { ksMeld.style.color = '#e2e8f0'; ksMeld.textContent = ksLage(); } })]),
      ksMeld,
      el('div', { class: 'sub', text: 'Hintergrund: Im Koop führt der Host den Asteroiden. Er prüft jeden Schlag eines Gastes (Radius, Durchschlag, Entfernung) und nimmt nur, was in diesen Grenzen liegt – größere Schläge werden still verworfen, dann gräbst du nur auf deinem eigenen Bildschirm. Als Host gibt es diese Prüfung nicht, dafür sehen dich alle sowieso.' })
    ]));

    // ---- Koop: Versionssperre aus (1.5.52) ----
    panel.appendChild(section('koopVer', 'Koop: andere Spielversion zulassen', [
      el('div', { class: 'sub', text: 'Schon eingebaut: Das Spiel vergleicht beim Beitreten die genaue Build-Nummer (nur 2 Builds Abstand erlaubt) und die Protokoll-Nummer der Sitzung. Beides ist hier fest abgeschaltet – du kommst in eine Sitzung, auch wenn dein Mitspieler eine andere Spielversion hat, und er in deine. Ein Schalter ist nicht nötig, die Prüfung läuft im Steam-Prozess und liest keine Menü-Einstellung.' }),
      el('div', { class: 'sub', text: 'Meist ist das harmlos – zwischen zwei kleinen Versionen ändert sich am Netzwerk nichts. Liegen die Versionen aber WEIT auseinander (z.B. 1.0 und 1.1), kann der Koop dadurch stocken; dann lieber beide aktualisieren. Der Host braucht den Cheat dafür nicht – die Prüfung sitzt bei jedem Spieler selbst.' })
    ]));

    // ---- Koop: zu Mitspielern teleportieren (1.5.53) ----
    var teleOut = el('div', { class: 'sub', text: 'Liste laden, dann „Hin“ drücken – oder Hotkey (Mehr → Tasten).' });
    var teleRows = el('div', {});
    function teleSag(t, gut) { teleOut.style.color = gut === false ? '#fca5a5' : '#86efac'; teleOut.textContent = t; }
    function teleNeu() {
      var liste = matesListe();
      teleRows.replaceChildren();
      if (!liste.length) {
        teleSag('Kein Mitspieler in Sicht – die Crew muss mit dir auf dem Asteroiden sein (nicht in der Raumstation).', false);
        return;
      }
      liste.forEach(function (m, i) {
        teleRows.appendChild(el('div', { class: 'row' }, [
          el('span', { class: 'nm', text: '#' + (i + 1) + '  ' + m.name + (m.down ? ' (liegt)' : '') + '  –  ' + Math.round(m.dist) + ' m' }),
          el('button', { class: 'pri', text: 'Hin', onclick: function () { teleportZuMate(i, function (t, ok) { teleSag(t, ok); teleNeu(); }); } })
        ]));
      });
      teleSag(liste.length + ' Mitspieler in der Nähe – nach Entfernung sortiert.', true);
    }
    panel.appendChild(section('koopTele', 'Koop: zu Mitspielern teleportieren', [
      el('div', { class: 'row' }, [
        el('button', { class: 'pri', text: 'ZUM NÄCHSTEN MITSPIELER', onclick: function () { teleportZuMate('naechster', function (t, ok) { teleSag(t, ok); teleNeu(); }); } }),
        el('button', { text: 'Liste laden', onclick: function () { teleNeu(); } })
      ]),
      teleRows,
      teleOut,
      el('div', { class: 'sub', text: 'So funktioniert es: Das Spiel führt im Koop je Mitspieler eine Position mit (game().coop.mates). Der Knopf setzt deine eigene Position genau dorthin – mit derselben Spiel-Funktion, die auch das Landen benutzt. Oben erscheint kurz „Teleport zu <Name>“ mit einem blauen Ring, damit du siehst, dass es geklappt hat. Deine Geschwindigkeit wird dabei auf 0 gesetzt. Den Asteroiden führt weiter der Host: Was du danach abbaust, läuft normal über ihn (Gast-Grenzen bleiben). Nur Mitspieler, die mit dir auf dem Asteroiden sind, haben eine Position – wer noch in der Raumstation steht, taucht nicht auf.' })
    ]));

    // ---- Koop: alle rauswerfen (nur Host) ----
    var rausMeld = el('div', { class: 'sub', text: '' });
    function rausSag(txt, gut) { rausMeld.style.color = gut === false ? '#fca5a5' : '#86efac'; rausMeld.textContent = txt; }
    panel.appendChild(section('raus', 'Koop: alle rauswerfen', [
      el('div', { class: 'row' }, [
        el('button', { class: 'red', text: 'ALLE RAUSWERFEN', onclick: function () { alleRauswerfen(rausSag); } }),
        el('button', { text: 'Alle wieder zulassen', onclick: function () { alleZulassen(rausSag); } }),
        el('button', { text: 'Wer ist da?', onclick: function () { rausLage(rausSag); } })
      ]),
      rausMeld,
      el('div', { class: 'sub', text: 'Nur als Host. Das Spiel wirft die Gäste wirklich aus der Sitzung (ihre Verbindung wird beendet) – genau wie der Kick-Knopf im Koop-Fenster, nur alle auf einmal. Freunde des Hosts dürfen später wieder rein, alle anderen stehen bis zum Sitzungsende auf der Sperrliste; „Alle wieder zulassen“ hebt das auf. Für Spaß unter Freunden gedacht, nicht um fremde Lobbys zu leeren.' })
    ]));

    // ---- Koop: spaeter zur Crew (von der Raumstation auf den Asteroiden) ----
    var crewMeld = el('div', { class: 'sub', text: '' });
    function crewSag(txt, gut) { crewMeld.style.color = gut === false ? '#fca5a5' : '#86efac'; crewMeld.textContent = txt; }
    panel.appendChild(section('crewNach', 'Koop: später zur Crew (sie fliegen ohne mich)', [
      el('div', { class: 'row' }, [
        el('button', { class: 'pri', text: 'JETZT ZUR CREW (auf den Asteroiden)', onclick: function () { zuCrew(crewSag); } }),
        el('button', { text: 'Lage zeigen', onclick: function () { crewSag(crewLage(), true); } })
      ]),
      el('div', { class: 'row' }, [
        (function () {
          var box = el('input', { type: 'checkbox' });
          box.checked = S.autoCrew === true;
          box.addEventListener('change', function () {
            S.autoCrew = !!box.checked; save();
            meldung(S.autoCrew ? 'Automatisch mitfliegen ist AN: sobald die Crew auf dem Asteroiden ist, fliegst du hinterher.' : 'Automatisch mitfliegen ist AUS.', true);
          });
          return el('label', { class: 'tg' }, [box, el('span', { text: 'Automatisch mitfliegen, sobald die Crew gelandet ist (dann stehst du sofort beim Lander)' })]);
        })()
      ]),
      crewMeld,
      el('div', { class: 'sub', text: 'Gedacht fuer den Fall: die anderen starten die Schicht, fliegen zum Meteoriten und landen – du stehst noch in der Raumstation. Der Knopf macht genau das, was das Spiel selbst beim Mitfliegen tut: dein Run startet und du stehst am Lander. Ab dann bist du fuer die Crew ein normaler Mitspieler, sie sieht dich (auch in der Crew-Liste mit „rock“). Es wird nichts gesprungen und nichts vom Host erzwungen – wenn gerade keine Schicht laeuft, sagt das Menue es dir.' })
    ]));

    // ---- Tag & Rangliste ----
    var dayIn = el('input', { type: 'number', min: '1', max: '9999', step: '1', value: String(st.day) });
    var lageOut = el('div', { class: 'sub', text: '' });
    var tagMeld = el('div', { class: 'sub', text: NA_MELD });
    if (NA_MELD) tagMeld.style.color = NA_MELD_GUT ? '#86efac' : '#fca5a5';
    function meldung(txt, gut) {
      NA_MELD = txt; NA_MELD_GUT = gut !== false;
      tagMeld.textContent = txt; tagMeld.style.color = NA_MELD_GUT ? '#86efac' : '#fca5a5';
      toast(txt, NA_MELD_GUT);
    }
    function lageText() {
      var s = game().state, teile = [];
      teile.push('Tag ' + s.day + ' von 90');
      if (typeof s.leftVol === 'number') teile.push(Math.max(0, Math.round(s.leftVol)) + ' m³ übrig');
      teile.push(s.relaxed ? 'Modus: Entspannt (keine Rangliste)' : 'Modus: Vertrag');
      if (s.post) teile.push('Nachspiel/Vertrag (keine Rangliste)');
      var crew = Math.max(1, 1 + ((get(function () { return game().coop.people; }) || 0)));
      teile.push(crew >= 5 ? 'Rangliste: Crew 5–8' : crew >= 2 ? 'Rangliste: Crew 2–4' : 'Rangliste: Solo');
      lageOut.textContent = teile.join(' · ');
    }
    function tagSetzen(v) {
      var s = game().state, n = Math.round(Number(v));
      if (!isFinite(n) || n < 1) { meldung('Bitte eine Zahl ab 1 eingeben.', false); return; }
      s.day = n;
      used = true;
      dayIn.value = String(n);
      try { game().refreshHub && game().refreshHub(); } catch (e) {}
      meldung(n > 90 ? 'Tag ' + n + ' gesetzt. Achtung: ab Tag 90 endet die Partie beim nächsten Andocken.' : 'Tag ' + n + ' gesetzt.', n <= 90);
      lageText();
    }
    // (Die Ranglisten-Funktionen stehen jetzt oben im Modul - der Rang-Waechter
    //  braucht sie schon beim Spielstart, ohne offenes Menue.)
    function siegAblauf(ziel, mitTag) {
      var g2 = game();
      if (!g2 || !g2.state) { meldung('Kein Spielstand geladen - starte erst eine Partie.', false); return; }
      var tag = mitTag ? Math.max(1, Math.round(Number(ziel) || 1)) : Math.max(1, Math.round(Number(g2.state.day) || 1));
      if (mitTag) { g2.state.day = tag; used = true; try { g2.refreshHub && g2.refreshHub(); } catch (e) {} }
      if (g2.state.post) { g2.state.post = null; try { g2.changed && g2.changed(); } catch (e) {} }
      meldung('Rangliste wird geschrieben (Tag ' + tag + ') ...', true);
      ranglisteSchreiben(tag).then(function (r) {
        var zusatz = '';
        if (mitTag) {
          try {
            var vorher = g2.state.ending;
            if (typeof g2.testWin === 'function') g2.testWin();
            if (g2.state.ending === vorher && g2.state.ending === null && typeof g2.finish === 'function') g2.finish(0);
          } catch (e) { zusatz = ' (Abspann ging nicht: ' + (e && e.message ? e.message : e) + ')'; }
        }
        var kopf = r.ok ? 'Rangliste: ' + r.text : 'Rangliste NICHT geschrieben: ' + r.text;
        if (!r.ok) { meldung(kopf + ' (Modus: ' + (g2.state.relaxed ? 'Entspannt' : 'Vertrag') + ')' + zusatz, false); lageText(); return; }
        rangNachweis(r).then(function (n) {
          meldung(kopf + '.' + n + zusatz, true);
          lageText();
        });
      });
    }
    function setzeTagUndSieg(ziel) { siegAblauf(ziel, true); }
    function siegJetzt() { siegAblauf(null, false); }
    // Rang-Waechter: Schalter + Stand (laeuft auch bei geschlossenem Menue)
    var wacheBox = el('input', { type: 'checkbox' });
    wacheBox.checked = wacheAn();
    wacheBox.addEventListener('change', function () {
      S.wache = !!wacheBox.checked; save();
      wacheText(S.wache ? 'Wächter: an - prüft kurz nach dem Start und alle ' + wacheSekunden() + ' s.' : 'Wächter: aus.');
      if (S.wache) { wacheNaechste = 0; setTimeout(function () { wacheJetzt(false); }, 300); }
    });
    panel.appendChild(section('tag', 'Tag & Rangliste', [
      el('div', { class: 'row' }, [
        el('span', { class: 'nm', text: 'Tag im Spielstand:' }), dayIn,
        el('button', { text: 'Setzen', onclick: function () { tagSetzen(dayIn.value); } }),
        el('button', { text: 'Tag 1', onclick: function () { tagSetzen(1); } }),
        el('button', { text: 'Tag 90', onclick: function () { tagSetzen(90); } })
      ]),
      el('div', { class: 'row' }, [
        el('button', { text: 'AUF PLATZ 1 (Tag 10 + Sieg)', onclick: function () { setzeTagUndSieg(10); } })
      ]),
      el('div', { class: 'row' }, [
        el('button', { text: 'AUF PLATZ 1 (Tag 5 + Sieg)', onclick: function () { setzeTagUndSieg(5); } })
      ]),
      el('div', { class: 'row' }, [
        el('button', { text: 'AUF PLATZ 1 (Tag 1 + Sieg)', onclick: function () { setzeTagUndSieg(1); } })
      ]),
      el('div', { class: 'row' }, [
        el('button', { text: 'Sieg jetzt (Asteroid leeren)', onclick: function () { siegJetzt(); } }),
        el('button', { text: 'Lage neu lesen', onclick: function () { lageText(); render(); } })
      ]),
      el('div', { class: 'row' }, [
        el('label', { class: 'tg' }, [wacheBox, el('span', { text: 'Rang-Wächter (Dauerläufer): sichert auf allen Listen den Bestwert (Tag 1, Spielzeit 1800 s, Höchst-Masse) – 5 s nach dem Spielstart und dann alle ' + wacheSekunden() + ' s. Läuft auch im Hauptmenü und bei geschlossenem Menü. Besser kann niemand sein, höchstens gleich gut.' })]),
        el('button', { class: 'pri', text: 'Jetzt sichern', onclick: function () { wacheNaechste = 0; wacheJetzt(false); } })
      ]),
      el('div', { class: 'row' }, [
        el('span', { class: 'nm', text: 'Prüfen alle:' }),
        (function () {
          var sel = el('select', { id: 'na-wache-sek' });
          sel.style.cssText = 'background:#0b1725;color:#eaf3ff;border:1px solid #2c4056;border-radius:9px;padding:7px 9px;min-height:38px;font:inherit';
          [30, 60, 120, 300, 600].forEach(function (s) {
            var o = el('option', { value: String(s), text: s + ' s' });
            if (wacheSekunden() === s) o.selected = true;
            sel.appendChild(o);
          });
          sel.addEventListener('change', function () {
            S.wacheSek = Number(sel.value) || 60; save();
            wacheNaechste = 0;
            wacheText('Wächter: an – prüft alle ' + wacheSekunden() + ' s.');
          });
          return sel;
        })(),
        (function () {
          var box = el('input', { type: 'checkbox' });
          box.checked = S.wacheZeit === 'kurz';
          box.addEventListener('change', function () {
            S.wacheZeit = box.checked ? 'kurz' : 'alle'; save();
            meldung(box.checked ? 'Wächter prüft nur Gesamt und Heute.' : 'Wächter prüft alle vier Zeiträume (Gesamt, Heute, Woche, Monat).', true);
          });
          return el('label', { class: 'tg' }, [box, el('span', { text: 'Nur Gesamt und Heute prüfen (Standard: alle vier – „Heute/Woche/Monat“ laufen sonst leer)' })]);
        })()
      ]),
      el('div', { class: 'sub', id: 'na-wache-stand', text: wacheStand }),
      tagMeld,
      lageOut,
      el('div', { class: 'sub', text: 'So funktioniert die Rangliste: „Abschlusstag“ zählt aufsteigend (Tag 1 = Platz 1, Tag 90 = weit unten), erlaubt sind nur 1–90. „Beste Schicht“ zählt absteigend (mehr m³ = besser). „Spielzeit“ läuft ebenfalls aufsteigend. Nichts eingetragen wird im Modus „Entspannt“ und im Nachspiel/Vertragsmodus. Wichtig: Die Werte gehen an die öffentliche Steam-Bestenliste, also für andere sichtbar.' })
    ]));
    // ---- Alle Ranglisten einzeln setzen (Tage, Crew, Spielzeit, Schicht, Minispiele) ----
    function rw() {
      if (!S.rang || typeof S.rang !== 'object') S.rang = { tage: 1, zeit: 1800, schicht: 5e6, spiele: 1e7 };
      return S.rang;
    }
    var rangOut = el('div', { class: 'sub', text: S.rangStand || 'Noch nichts geschrieben.' });
    function rangMeldung(t, gut) {
      rangOut.textContent = t;
      S.rangStand = t;
      rangOut.style.color = gut ? '#86efac' : '#fca5a5';
    }
    function zahlFeld(wert, min, max) {
      var i = el('input', { type: 'number', min: String(min), max: String(max) });
      i.value = String(wert);
      return i;
    }
    var fTage = zahlFeld(rw().tage, 1, 90);
    var fZeit = zahlFeld(rw().zeit, 1800, 36e5);
    var fSchicht = zahlFeld(rw().schicht, 1, 5e6);
    var fSpiele = zahlFeld(rw().spiele, 1, 1e7);
    function rangWerteMerken() {
      rw().tage = Number(fTage.value) || 1;
      rw().zeit = Number(fZeit.value) || 1800;
      rw().schicht = Number(fSchicht.value) || 1;
      rw().spiele = Number(fSpiele.value) || 1;
      save();
    }
    function rangSetzen(was) {
      rangWerteMerken();
      var w = rw(), auftrag = {};
      if (was === 'alles' || was === 'tag') { auftrag.tage = w.tage; auftrag.crew4 = w.tage; auftrag.crew8 = w.tage; }
      if (was === 'alles' || was === 'zeit') auftrag.zeit = w.zeit;
      if (was === 'alles' || was === 'schicht') auftrag.schicht = w.schicht;
      if (was === 'alles' || was === 'spiele') { auftrag.snake = w.spiele; auftrag.rocks = w.spiele; }
      rangMeldung('Rangliste wird geschrieben ...', true);
      wertePosten(auftrag).then(function (r) {
        if (!r.ok) { rangMeldung('Rangliste NICHT geschrieben: ' + r.text, false); return; }
        rangMeldung('Eingetragen: ' + r.text + '.', true);
        nachweisAlle(r.liste).then(function (n) { if (n) rangMeldung('Eingetragen: ' + r.text + '.' + n, true); });
      });
    }

  panel.appendChild(section('rangAlle', 'Alle Ranglisten setzen (Platz 1)', [
      el('div', { class: 'row' }, [
        el('span', { class: 'nm', text: 'Abschlusstag (1-90, kleiner = besser):' }), fTage,
        el('button', { text: 'Tag 1 = Platz 1', onclick: function () { fTage.value = '1'; rangSetzen('tag'); } }),
        el('button', { text: 'Crew setzen', onclick: function () { rangSetzen('tag'); } })
      ]),
      el('div', { class: 'row' }, [
        el('span', { class: 'nm', text: 'Spielzeit in Sekunden (1800 - 3.600.000):' }), fZeit,
        el('button', { text: '1800 = Platz 1', onclick: function () { fZeit.value = '1800'; rangSetzen('zeit'); } }),
        el('button', { text: 'Setzen', onclick: function () { rangSetzen('zeit'); } })
      ]),
      el('div', { class: 'row' }, [
        el('span', { class: 'nm', text: 'Beste Schicht in m³ (1 - 5.000.000):' }), fSchicht,
        el('button', { text: 'Maximum = Platz 1', onclick: function () { fSchicht.value = '5000000'; rangSetzen('schicht'); } }),
        el('button', { text: 'Setzen', onclick: function () { rangSetzen('schicht'); } })
      ]),
      el('div', { class: 'row' }, [
        el('span', { class: 'nm', text: 'Minispiele Snake/Rocks (max. 10.000.000):' }), fSpiele,
        el('button', { text: 'Maximum', onclick: function () { fSpiele.value = '10000000'; rangSetzen('spiele'); } })
      ]),
      el('div', { class: 'row' }, [
        el('button', { class: 'pri', text: 'ALLES AUF PLATZ 1 (Tage 1, Zeit 1800, Schicht 5 Mio, Spiele max)', onclick: function () { rangSetzen('alles'); } })
      ]),
      el('div', { class: 'row' }, [
        (function () {
          var box = el('input', { type: 'checkbox' });
          box.checked = S.rangZeit === 'alle';
          box.addEventListener('change', function () {
            S.rangZeit = box.checked ? 'alle' : 'kurz'; save();
            meldung(box.checked ? 'Schreibe in alle vier Zeiträume: Gesamt, Heute, Woche, Monat.' : 'Schreibe in Gesamt und Heute (Standard).', true);
          });
          return el('label', { class: 'tg' }, [box, el('span', { text: 'Auch in Woche und Monat schreiben (Standard: Gesamt und Heute) – das Spiel hat für jeden Zeitraum eine eigene Liste' })]);
        })()
      ]),
      rangOut,
      el('div', { class: 'sub', text: 'So zählt das Spiel (die Grenzen sind fest eingebaut): "Abschlusstag" und "Crew 2-4"/"Crew 5-8" laufen aufsteigend - Tag 1 ist Platz 1, erlaubt sind 1-90. "Spielzeit" läuft ebenfalls aufsteigend: Platz 1 hat die KLEINSTE Zeit, nämlich 1800 Sekunden (30 Minuten) - die meiste Spielzeit bringt dort den letzten Platz. "Beste Schicht" läuft absteigend (mehr m³ = besser), aber höchstens 5.000.000 m³ pro Schicht; darüber lehnt das Spiel den Eintrag still ab (20 Millionen gehen nicht). Steam behält immer den besseren Wert (KEEP_BEST), ein schlechterer Eintrag kann einen guten also nicht kaputtmachen. Die Werte gehen an die öffentliche Steam-Bestenliste und sind für andere sichtbar. In Jahr 2+ wird automatisch zusätzlich die Jahresliste geschrieben.' })
    ]));

  panel.appendChild(section('rangWerKurz', 'Wer ist wer? (eigener Tab)', [
    el('div', { class: 'row' }, [
      el('button', { class: 'pri', text: 'Tab „Wer ist wer“ öffnen', onclick: function () { tabWahl('wer'); } }),
      el('button', { text: 'Öffnen und laden', onclick: function () { tabWahl('wer'); werLaden(false); } })
    ]),
    el('div', { class: 'sub', text: 'Die vollständige Übersicht liegt im eigenen Tab „Wer ist wer“: alle Listen (Abschlusstag solo/Crew 2-4/Crew 5-8, Spielzeit, meiste abgebaute Masse = Beste Schicht, Snake, Rocks, dazu die Jahreslisten) in der Reihenfolge, die Steam gerade hat – mit SteamID64 und Profil-Link, automatisch alle 30 s aktualisiert.' })
  ]));

    HOT = {
      alles: function () { allesJetzt(false); },
      tag10: function () { setzeTagUndSieg(10); },
      tag1: function () { setzeTagUndSieg(1); },
      tag3: function () { setzeTagUndSieg(3); },
      tag5: function () { setzeTagUndSieg(5); },
      sieg: function () { siegJetzt(); }
    };
    lageText();
  }

  function giveTools() {
    var s = game().state, tools = list(get(function () { return api().tools(); }));
    tools.forEach(function (t) {
      if (s.tools.indexOf(t.id) < 0) s.tools.push(t.id);
      if (s.toolsHad && s.toolsHad.indexOf(t.id) < 0) s.toolsHad.push(t.id);
    });
  }
  // ---- Ein Knopf (F4): alles auf einmal + dauerhaft gespeichert ----
  function allesJetzt(leise) {
    var g = get(function () { return game(); });
    if (!g || !g.state) { if (!leise) toast('Kein Spielstand geladen - starte erst eine Partie.', false); return; }
    var A = get(function () { return api(); }) || {}, s = g.state;
    // Geld
    S.infAmount = Math.max(Number(S.infAmount) || 0, 1e8);
    S.inf = true;
    s.credits = S.infAmount;
    // Werkzeuge und Drohnen
    try { giveTools(); } catch (e) {}
    var dr = get(function () { return A.drones(); }) || {};
    Object.keys(dr).forEach(function (id) { try { giveDrone(id); } catch (e) {} });
    // Fähigkeiten, Werkzeug-, Geschütz-, Sprengstoff-Upgrades auf Max
    [[A.skills(), s.skills], [A.toolUps(), s.toolUps], [A.gunUps(), s.gunUps], [A.chargeUps(), s.chargeUps]]
      .forEach(function (p) {
        var defs = list(p[0]), o = p[1];
        if (!defs.length || !o) return;
        defs.forEach(function (d) { var m = Number(d.max); if (isFinite(m)) o[d.id] = m; });
      });
    // Drohnen-Upgrades
    var dUps = get(function () { return A.droneUps(); }) || {};
    Object.keys(dUps).forEach(function (id) {
      if (!s.droneUps) s.droneUps = {};
      if (!s.droneUps[id]) s.droneUps[id] = {};
      list(dUps[id]).forEach(function (u) { var m = Number(u.max); if (isFinite(m)) s.droneUps[id][u.id] = m; });
    });
    // Laderaum, Luft, Reichweite, Schiffsgeschütze
    S.laderaum = true; S.luft = true;
    S.reichweite = true; S.reichFaktor = 500; S.radiusFaktor = 6; S.wuchtFaktor = 10;
    Object.keys(get(function () { return A.modules(); }) || {}).forEach(function (k) {
      var d = get(function () { return A.modules()[k]; });
      if (d && (d.kind === 'gun' || d.kind === 'strike')) S.blast[d.id] = { r: 20, p: 20 };
    });
    used = true;
    save();                 // alles dauerhaft merken (bleibt nach Neustart)
    try { apply(true); } catch (e) {}
    try { laderaumHalten(); } catch (e) {}
    try { g.refreshHub && g.refreshHub(); } catch (e) {}
    if (!leise) toast('Alles auf einmal: Geld voll, alle Werkzeuge, alle Drohnen, alle Upgrades max, Laderaum, Luft und Laser. Ist gespeichert.', true);
  }

  // ---- Alles ausschalten: ein Knopf zurueck auf normal ----
  function allesAus() {
    S.free = false; S.inf = false; S.luft = false; S.laderaum = false;
    S.reichweite = false; S.seil = false; S.erzAuto = false; S.stumm = false; S.walletAll = false; S.gastHalt = false;
    S.pct = {}; S.blast = {}; S.drohnen = {};
    save();
    try { globalThis.__naStumm = false; } catch (e) {}
    try { seilNormal(); } catch (e) {}
    try { laderaumHalten(); } catch (e) {}   // gibt dem Run seine alten Caps zurueck
    try { apply(true); } catch (e) {}
    toast('Alles aus - alle Cheats wieder normal.', true);
    try { render(); } catch (e) {}
  }

  function giveDrone(id) {
    var s = game().state;
    if (!s.drones) s.drones = [];
    if (s.drones.indexOf(id) < 0) s.drones.push(id);
    if (!s.droneUps) s.droneUps = {};
    if (!s.droneUps[id]) {
      var o = {}; list((api().droneUps() || {})[id]).forEach(function (u) { o[u.id] = 0; });
      s.droneUps[id] = o;
    }
  }

  // ---- Putzen & Waschen ----
  var TURBO = { reach: 5, radius: 15, flow: 20, paintRate: 20, wandReach: 5, spot: 10, spread: 3, rate: 20, near: 5 };
  var basis = null;
  function sprayTurbo(an) {
    var A = api(), q = get(function () { return A.cleanCfg(); }), z = get(function () { return A.washCfg(); });
    if (!q || !z) return;
    if (!basis) basis = { reach: q.reach, radius: q.radius, flow: q.flow, paintRate: q.paintRate, wandReach: q.wand && q.wand.reach, spot: z.spot, spread: z.spread, rate: z.rate, near: z.near };
    var f = function (k) { return an ? TURBO[k] : 1; };
    q.reach = basis.reach * f('reach'); q.radius = basis.radius * f('radius'); q.flow = basis.flow * f('flow'); q.paintRate = basis.paintRate * f('paintRate');
    if (q.wand) q.wand.reach = basis.wandReach * f('wandReach');
    z.spot = basis.spot * f('spot'); z.spread = basis.spread * f('spread'); z.rate = basis.rate * f('rate'); z.near = basis.near * f('near');
    if (an) {
      var ob = get(function () { return game().onboard; });
      var c = ob && ob.cleaning, w = ob && ob.wash;
      if (c && c.holding === 'restore' && c.paint < q.seconds) c.paint = q.seconds;   // Kartusche bleibt voll
      if (w && w.holding && w.left < z.seconds) w.left = z.seconds;                   // Waschzeit bleibt voll
    }
  }
  // ---- Putzen & Waschen: Schiff und Lander in einem Rutsch -------------------
  // Schiff: die Reinigungs-Maske (deck.clean) hat 4 Kanaele - 0 = gewaschen,
  // 1 = restauriert (Farbe), 2 = Schaum, 3 = nass. "stamp(at, radius, kanal, menge)"
  // setzt einen Kreis; mit f.min als Mittelpunkt und riesigem Radius ist das das
  // ganze Schiff. Danach muss der Schmutz neu gemessen werden (dirt.measureAll) und
  // persist() speichert + verteilt im Koop an die Crew (host.store + tellCells).
  // Lander: Maske je Bauteil wischen (mask.wipe(i)), dann measure() -> checkWhole()
  // (gibt die Wasch-Boni) -> persist().
  function putzZiel() {
    var g = game(), ob = get(function () { return g.onboard; });
    var c = ob && ob.cleaning;
    var deck = (c && c.deck) || get(function () { return ob.deck; });
    var f = (deck && deck.clean) || null;
    var w = ob && ob.wash;
    var m = (w && w.mask) || null;
    return { g: g, ob: ob, c: c, deck: deck, f: f, w: w, m: m };
  }
  function putzLage() {
    var z = putzZiel();
    if (!z.ob) return 'Schiff noch nicht geladen – geh einmal ins Schiff (Hub → Schiff).';
    var s1 = z.f ? (z.f.data && z.f.min ? 'geladen' : 'noch nicht eingelesen') : 'nicht gefunden';
    var s2 = z.m ? (z.m.ready && z.m.parts ? 'bereit (' + z.m.parts.length + ' Teile)' : 'wird noch geladen') : 'nicht gefunden';
    var wer = istGast() ? 'Gast (wirkt nur bei dir)' : 'Host (wirkt für die ganze Crew)';
    return 'Schiff-Deck: ' + s1 + ' · Lander: ' + s2 + ' · ' + wer;
  }
  function putzSchiff() {
    var z = putzZiel();
    if (!z.f) return { laden: true, text: 'Schiff noch nicht geladen – ich versuche es zu laden.' };
    try { z.f.ensure && z.f.ensure(); } catch (e) {}
    if (!z.f.data || !z.f.min) return { laden: true, text: 'Der Schmutz im Schiff wird noch eingelesen …' };
    z.f.stamp(z.f.min, 1e5, 0, 1e3, 1);   // Kanal 0: gewaschen
    z.f.stamp(z.f.min, 1e5, 1, 1e3, 1);   // Kanal 1: restauriert
    try { z.f.dirty = true; } catch (e) {}
    used = true;
    try { if (z.c && z.c.dirt && z.c.dirt.measureAll) z.c.dirt.measureAll(); } catch (e) {}
    try { if (z.c) z.c.measureT = 0; } catch (e) {}
    return { text: 'Schiff ist sauber und restauriert.', ok: true };
  }
  function putzLander() {
    var z = putzZiel(), m = z.m, w = z.w;
    if (!m || !m.parts) return { laden: true, text: 'Der Lander wird noch geladen …' };
    var n = 0;
    for (var i = 0; i < m.parts.length; i++) { try { m.wipe(i); n++; } catch (e) {} }
    if (!n) return { text: 'Lander ließ sich nicht wischen (noch nicht bereit).', ok: false };
    used = true;
    return new Promise(function (fertig) {
      Promise.resolve(typeof m.measure === 'function' ? m.measure() : null).then(function () {
        try { w.checkWhole(); } catch (e) {}          // merkt "ganz gewaschen" und gibt die Boni
        try { w.host.buff(m.cleanParts(), true); } catch (e) {}
        try { w.persist && w.persist(); } catch (e) {} // speichern + im Koop an die Crew
        fertig({ text: 'Lander ist gewaschen (' + n + ' Teile).', ok: true });
      }).catch(function () { fertig({ text: 'Lander: Messen ging nicht.', ok: false }); });
    });
  }
  // Fuehrt Schiff und/oder Lander aus, laedt bei Bedarf nach und meldet das Ergebnis.
  function putzLauf(was, tiefe, fertig) {
    tiefe = tiefe || 0;
    var z = putzZiel(), teile = [], laden = false;
    function weiter() {
      if (was !== 'lander' && !laden) {
        var r = putzSchiff();
        if (r && r.then) { /* nicht erwartet */ }
        else if (r && r.laden) laden = true; else if (r) teile.push(r.text);
      }
      if (was === 'lander' || was === 'alles') {
        var l = putzLander();
        if (l && l.then) {
          l.then(function (res) { teile.push(res.text); abschluss(); }).catch(function () { abschluss(); });
          return;
        }
        teile.push(l.text);
      }
      abschluss();
    }
    function abschluss() {
      // Deck-Zustand speichern und im Koop an die Crew verteilen
      try { if (z.c && z.c.persist && was !== 'lander') z.c.persist(); } catch (e) {}
      if (laden && tiefe < 3) {
        try { if (z.c && z.c.read) z.c.read(); } catch (e) {}
        setTimeout(function () { putzLauf(was, tiefe + 1, fertig); }, 1200);
        fertig('Schiff wird geladen … einen Moment.', true);
        return;
      }
      fertig(teile.join(' '), !!(teile.length && teile.join(' ').indexOf('ging nicht') < 0));
    }
    weiter();
  }

  // ---- Unendlich Sauerstoff: Luft voll halten + eingebauter Schalter „kein Blackout“ ----
  var luftRun = null, luftVorher = false;
  function luftHalten() {
    var g = game(), r = g && g.run;
    var an = !!(S.luft && r && active());
    if (luftRun && (luftRun !== r || !an)) { try { luftRun.noBlackout = luftVorher; } catch (e) {} luftRun = null; }
    if (!an) return;
    if (luftRun !== r) { luftVorher = !!r.noBlackout; luftRun = r; }
    r.noBlackout = true;
    if (typeof r.airMax === 'number' && r.air < r.airMax) r.air = r.airMax;
    used = true;
  }
  // ---- Laderaum: Rucksack (cargoCap) und Schiffsladeraum (holdCap) gross halten ----
  // Das Spiel legt bei jedem Run ein neues Run-Objekt an, darum jeden Frame nachziehen.
  // Beim Abschalten werden die alten Werte des Runs wiederhergestellt.
  var LADER_STD = 1000000;
  var ladRun = null, ladAlt = null;
  function laderaumHalten() {
    var g = game(), r = g && g.run;
    var an = !!(S.laderaum && r && active());
    if (ladRun && (ladRun !== r || !an)) {
      try { if (ladAlt) { ladRun.cargoCap = ladAlt.cargoCap; ladRun.holdCap = ladAlt.holdCap; } } catch (e) {}
      ladRun = null; ladAlt = null;
    }
    if (!an) return;
    if (ladRun !== r) { ladRun = r; ladAlt = { cargoCap: r.cargoCap, holdCap: r.holdCap }; }
    var ziel = Math.max(100, Math.min(1000000000, Math.floor(Number(S.laderaumGroesse) || LADER_STD)));
    if (typeof r.cargoCap === 'number' && r.cargoCap < ziel) r.cargoCap = ziel;
    // Schiffsladeraum nur vergroessern, wenn er im Spiel freigeschaltet ist (holdCap > 0)
    if (typeof r.holdCap === 'number' && r.holdCap > 0 && r.holdCap < ziel) r.holdCap = ziel;
    used = true;
  }
  // ---- Gast-Paket: die Werte, die ein Gast wirklich halten kann (1.5.46) ----
  // Im Koop fuehrt der Host den Spielstand und schickt laufend Aenderungen (Geld,
  // Werkzeuge, Faehigkeiten, Upgrades). Als Gast wird so ein Wert von unserem Wert
  // ueberschrieben - darum hier viermal pro Sekunde wieder nachziehen. Das aendert
  // nur deine Kopie, am Spiel des Hosts und der Crew nichts.
  function gastHaltAn() { return !!(S.gastHalt && istGast() && active()); }
  function gastHalten() {
    var g = game(), s = g && g.state;
    if (!s || !gastHaltAn()) return;
    used = true;
    try { giveTools(); } catch (e) {}
    var A = get(function () { return api(); }) || {};
    [[A.skills(), s.skills], [A.toolUps(), s.toolUps], [A.gunUps(), s.gunUps], [A.chargeUps(), s.chargeUps]]
      .forEach(function (p) {
        var defs = get(function () { return list(p[0]); }) || [], o = p[1];
        if (!defs.length || !o) return;
        defs.forEach(function (d) {
          var m = Number(d.max);
          if (isFinite(m) && o[d.id] !== m) o[d.id] = m;
        });
      });
    var dr = get(function () { return A.drones(); }) || {};
    Object.keys(dr).forEach(function (id) {
      if ((s.drones || []).indexOf(id) < 0) { try { giveDrone(id); } catch (e) {} }
    });
  }
  function gastLage() {
    var g = game();
    var rolle = istGast() ? 'Gast' : (online(g) ? 'Host' : 'solo (kein Koop)');
    var teile = ['Du bist ' + rolle + '.'];
    if (!istGast()) {
      teile.push('Das Gast-Paket ist nur fuer Gäste gedacht - als Host wirken die normalen Sektionen fuer die ganze Crew.');
    } else {
      teile.push('An: ' + ([S.gastHalt ? 'Werkzeuge/Upgrades halten' : '', S.inf ? 'Geld voll' : '', S.laderaum ? 'Laderaum' : '',
        S.luft ? 'Luft' : '', S.reichweite ? 'Reichweite (bis Host-Grenze)' : ''].filter(Boolean).join(', ') || 'nichts'));
    }
    return teile.join(' ');
  }
  (function schleife() { try { luftHalten(); laderaumHalten(); } catch (e) {} requestAnimationFrame(schleife); })();

  // ---- Koop: Passwoerter merken und automatisch eintragen ----
  // Das Spiel zeigt beim Beitritt ein Feld #coop-pass mit data-code="<Sitzungscode>".
  // Wir merken uns das Passwort je Sitzungscode (nur auf diesem PC) und tragen es wieder ein.
  function pwMerken(f) {
    try {
      var code = f && f.dataset && f.dataset.code, v = f && String(f.value || '');
      if (!code || !v) return;
      if (!S.pw) S.pw = {};
      if (S.pw[code] !== v) { S.pw[code] = v; save(); }
    } catch (e) {}
  }
  function pwAuto() {
    try {
      if (S.pwAuto === false) return;
      var f = document.getElementById('coop-pass');
      if (!f) return;
      var code = f.dataset && f.dataset.code;
      if (!code) return;
      if (f.dataset.naPw !== '1') {
        f.dataset.naPw = '1';
        f.addEventListener('blur', function () { pwMerken(f); });
        f.addEventListener('change', function () { pwMerken(f); });
      }
      var pw = S.pw && S.pw[code];
      if (!f.value && pw) {
        f.value = pw;
        try { f.dispatchEvent(new Event('input', { bubbles: true })); } catch (e1) {}
        try { f.dispatchEvent(new Event('change', { bubbles: true })); } catch (e2) {}
      }
    } catch (e) {}
  }
  setInterval(pwAuto, 700);
  document.addEventListener('click', function (e) {
    try {
      var t = e.target;
      if (t && t.closest && t.closest('.coop-go')) pwMerken(document.getElementById('coop-pass'));
    } catch (e2) {}
  }, true);

  // ---- laufende Arbeit: Geld halten, Erfolge sperren ----
  var lastTick = 0;
  function tick() {
    var g = game();
    try { globalThis.__naStumm = !!S.stumm; } catch (e) {}
    if (!g || !g.state) { if (basis) sprayTurbo(false); return; }
    if (S.erzAuto) erzaHook();
    if (S.seil) seilHalten();
    if (S.sprayTurbo || basis) sprayTurbo(!!S.sprayTurbo);
    if (istGast()) lokalPatch();
    if (S.gastHalt) gastHalten();
    if (S.walletAll) kasseAlle();
    if (S.inf && g.state.credits < S.infAmount) {
      g.state.credits = S.infAmount; used = true;
      var now = Date.now();
      if (now - lastTick > 2000) { lastTick = now; try { g.refreshHub && g.refreshHub(); } catch (e) {} }
    }
    if (S.blockAch && (used || anyCheatOn()) && g.achievements) g.achievements.held = true;
    zuCrewAuto();
    wacheTick();
    try { if (typeof globalThis.__naWerTick === 'function') globalThis.__naWerTick(); } catch (e) {}
  }
  setInterval(tick, 250);

  // ---- Maus-Fang (Pointer Lock) abschalten, solange das Menue offen ist ----
  // Im Hub haelt das Spiel die Maus gefangen; dann gehen Klicks sonst am Panel vorbei ins Spiel.
  try {
    var naLockOrig = Element.prototype.requestPointerLock;
    Element.prototype.requestPointerLock = function () {
      if (panel && !panel.hidden) return;
      return naLockOrig.apply(this, arguments);
    };
  } catch (e) {}

  // ---- Klicks selbst einsammeln ----
  // Im laufenden Spiel liegt die 3D-Ebene ueber dem Menue: Klicks kommen nie beim Panel an.
  // Darum hoeren wir ganz vorne (Capture auf window) mit und leiten den Klick selbst weiter.
  function naZiel(x, y) {
    var treffer = null;
    (function suche(n) {
      if (!n || !n.getBoundingClientRect) return;
      var q = n.getBoundingClientRect();
      if (q.width === 0 && q.height === 0) return;
      if (x < q.left || x > q.right || y < q.top || y > q.bottom) return;
      var t = n.tagName;
      if (t === 'BUTTON' || t === 'SUMMARY' || t === 'INPUT' || t === 'LABEL' || t === 'H3') { treffer = n; return; }
      for (var i = 0; i < n.children.length && !treffer; i++) suche(n.children[i]);
    })(panel);
    return treffer;
  }
  // Fenster ziehen (Titelleiste) und Groesse ziehen (Ecke unten rechts)
  function naZiehen(e) {
    var u = ui(), r = panel.getBoundingClientRect();
    var ox = e.clientX - r.left, oy = e.clientY - r.top;
    function mv(ev) {
      u.x = Math.max(0, Math.min(window.innerWidth - 120, ev.clientX - ox));
      u.y = Math.max(0, Math.min(window.innerHeight - 50, ev.clientY - oy));
      if (panel) { panel.style.left = Math.round(u.x) + 'px'; panel.style.top = Math.round(u.y) + 'px'; panel.style.right = 'auto'; }
    }
    function up() {
      window.removeEventListener('pointermove', mv, true);
      window.removeEventListener('pointerup', up, true);
      save();
    }
    window.addEventListener('pointermove', mv, true);
    window.addEventListener('pointerup', up, true);
  }
  function naGroesse(e) {
    var u = ui(), r = panel.getBoundingClientRect();
    var sx = e.clientX, sy = e.clientY, bw = r.width, bh = r.height;
    function mv(ev) {
      u.w = Math.max(340, Math.min(window.innerWidth - 20, bw + ev.clientX - sx));
      u.h = Math.max(220, Math.min(window.innerHeight - 20, bh + ev.clientY - sy));
      uiAnwenden();
    }
    function up() {
      window.removeEventListener('pointermove', mv, true);
      window.removeEventListener('pointerup', up, true);
      save();
    }
    window.addEventListener('pointermove', mv, true);
    window.addEventListener('pointerup', up, true);
  }

  // Liegt der Punkt in dem Element? (Noetig, weil im Spiel die 3D-Ebene oben liegt und
  // e.target dann nicht das Panel ist - Treffer werden ueber die Koordinaten geprueft.)
  function naImBereich(n, x, y) {
    if (!n) return false;
    var q = n.getBoundingClientRect();
    return x >= q.left && x <= q.right && y >= q.top && y <= q.bottom;
  }

  function naKlick(e) {
    if (!panel || panel.hidden) return;
    if (e.button !== undefined && e.button !== 0) return;
    var r = panel.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
    // Kommt der Klick wirklich beim Panel an (Hub/Fenster ohne Spielschicht), soll das
    // Element ihn selbst bekommen - sonst wuerde er doppelt ausgeloest.
    var drin = !!(e.target && panel.contains(e.target));
    if (!drin) { e.preventDefault(); e.stopImmediatePropagation(); }
    var z = naZiel(e.clientX, e.clientY);
    if (!z) {
      if (naImBereich(panel.querySelector('.nagrip'), e.clientX, e.clientY)) { naGroesse(e); return; }
      if (naImBereich(panel.querySelector('.nahead'), e.clientX, e.clientY)) { naZiehen(e); return; }
      return;
    }
    if (drin) return;
    if (z.tagName === 'LABEL') { var inn = z.querySelector('input'); if (inn) z = inn; }
    try {
      if (z.tagName === 'INPUT' && z.type === 'range') {
        // Regler lassen sich mit einem Klick an die Stelle setzen (Ziehen geht im Spiel nicht).
        var q = z.getBoundingClientRect();
        var anteil = Math.max(0, Math.min(1, (e.clientX - q.left) / (q.width || 1)));
        var min = Number(z.min || 0), max = Number(z.max || 100);
        var neu = min + (max - min) * anteil;
        var schritt = Number(z.step) || 0;
        if (schritt > 0) neu = Math.round(neu / schritt) * schritt;
        z.value = String(neu);
        z.dispatchEvent(new Event('input', { bubbles: true }));
        z.dispatchEvent(new Event('change', { bubbles: true }));
        return;
      }
      if (z.tagName === 'INPUT' && z.type !== 'checkbox') { z.focus(); return; }
      z.click();
    } catch (e2) {}
  }
  window.addEventListener('pointerdown', naKlick, true);

  // ---- Panel oben halten: das Spiel haengt im Hub laufend neue Ebenen ueber alles ----
  setInterval(function () {
    if (!panel || panel.hidden) return;
    try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {}
    var ae = document.activeElement;
    if (ae && panel.contains(ae) && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA')) return;
    try { if (document.body.lastElementChild !== panel) document.body.appendChild(panel); } catch (e) {}
  }, 700);

  // ---- Auf/Zu mit Entf ----
  function toggle() {
    if (!panel) {
      var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
      panel = el('div', { id: 'nacheat' });
      panel.hidden = true;
      ['mousedown', 'mouseup', 'click', 'wheel', 'pointerdown', 'pointerup', 'contextmenu'].forEach(function (ev) {
        panel.addEventListener(ev, function (e) { e.stopPropagation(); });
      });
      document.body.appendChild(panel);
    }
    panel.hidden = !panel.hidden;
    if (!panel.hidden) {
      try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {}
      render();
      uiAnwenden();
      if (S.erzAuto) erzaHook();
      if (S.seil) seilHalten();
    }
  }
  // ---- Tastenkuerzel (gehen auch, wenn im Hintergrund eine Spielschicht ueber dem Panel liegt) ----
  var HOT = {}; // wird bei jedem render() neu gesetzt
  function hotkey(name, arg) {
    if (!panel || panel.hidden) toggle();
    if (typeof HOT[name] !== 'function') { try { render(); } catch (e) {} }
    if (typeof HOT[name] === 'function') { try { HOT[name](arg); } catch (e2) {} return; }
    var g = game();
    toast(!g || !g.state ? 'Kein Spielstand geladen - starte erst ein Spiel.' : 'Tastenkuerzel nicht bereit - drueck Entf und dann den Knopf im Menue.', false);
  }
  // ---- Tastenbelegung: jede Aktion auf jede Taste ---------------------------
  // Bisher waren F4/F7/F8/F9/F10 fest verdrahtet. Jetzt steht die Belegung in
  // S.tasten (localStorage) - ist dort nichts eingetragen, gilt der Standard.
  // Getroffen wird immer der Tastencode (e.code, z.B. "KeyG", "F7"), damit es
  // unabhaengig von SHIFT/AltGr und Tastaturlayout bleibt.
  var TASTEN_STD = { alles: 'F4', putzen: 'F6', lander: 'F7', sieg: 'F8', tag10: 'F9', tag1: 'F10', tag5: '', raus: '', mate: '' };
  var TASTEN_TXT = {
    alles: 'Alles geben (Geld, Werkzeuge, Upgrades)',
    putzen: 'Alles putzen (Schiff + Lander)',
    lander: 'Sofort zum Lander',
    sieg: 'Sieg jetzt (Rangliste, aktueller Tag)',
    tag1: 'Tag 1 + Sieg (Platz 1)',
    tag5: 'Tag 5 + Sieg',
    tag10: 'Tag 10 + Sieg',
    raus: 'Alle aus der Lobby werfen (nur Host)',
    mate: 'Zum nächsten Mitspieler teleportieren'
  };
  function tasten() { if (!S.tasten || typeof S.tasten !== 'object') S.tasten = {}; return S.tasten; }
  function tasteVon(name) {
    var t = tasten();
    if (Object.prototype.hasOwnProperty.call(t, name)) return String(t[name] || '');
    return TASTEN_STD[name] || '';
  }
  function tasteSetzen(name, code) { tasten()[name] = String(code || ''); save(); }
  var TASTEN_NAME = {
    Escape: 'Esc', Delete: 'Entf', Space: 'Leertaste', Tab: 'Tab', Enter: 'Enter', Backspace: 'Rücktaste',
    Insert: 'Einfg', Home: 'Pos1', End: 'Ende', PageUp: 'Bild auf', PageDown: 'Bild ab',
    ArrowUp: 'Pfeil hoch', ArrowDown: 'Pfeil runter', ArrowLeft: 'Pfeil links', ArrowRight: 'Pfeil rechts',
    Minus: 'Minus', Equal: 'Plus', Comma: 'Komma', Period: 'Punkt', Slash: 'Schrägstrich', Backslash: 'ß',
    Semicolon: 'Ö', Quote: 'Ä', BracketLeft: 'Ü', BracketRight: 'Plus', Backquote: 'Accent',
    CapsLock: 'Feststelltaste', ShiftLeft: 'Shift links', ShiftRight: 'Shift rechts',
    ControlLeft: 'Strg links', ControlRight: 'Strg rechts', AltLeft: 'Alt links', AltRight: 'AltGr'
  };
  function tasteName(code) {
    if (!code) return '— keine —';
    if (TASTEN_NAME[code]) return TASTEN_NAME[code];
    if (/^Key[A-Z]$/.test(code)) return code.slice(3);
    if (/^Digit[0-9]$/.test(code)) return code.slice(5);
    if (/^Numpad[0-9]$/.test(code)) return 'Num ' + code.slice(6);
    return code;
  }
  function aktionFuerTaste(code) {
    var namen = Object.keys(TASTEN_STD), i, v;
    for (i = 0; i < namen.length; i++) { v = tasteVon(namen[i]); if (v && v === code) return namen[i]; }
    return '';
  }
  // Kombi: eine Taste loest mehrere Aktionen nacheinander aus.
  function kombi() {
    if (!S.kombi || typeof S.kombi !== 'object') S.kombi = { taste: '', an: false, was: ['alles', 'putzen', 'lander'] };
    if (typeof S.kombi.taste !== 'string') S.kombi.taste = '';
    if (!Array.isArray(S.kombi.was)) S.kombi.was = ['alles'];
    return S.kombi;
  }
  // Merkt sich, dass die naechste gedrueckte Taste gespeichert werden soll.
  var tasteFangen = null;
  function tasteFangenStart(ziel, meld) {
    tasteFangen = { ziel: ziel, meld: meld || null };
    if (meld) { meld.style.color = '#e2e8f0'; meld.textContent = 'Drück jetzt die Taste, die du willst … (Esc bricht ab)'; }
  }
  // Eine einzelne Aktion ausloesen - auch bei geschlossenem Menue.
  function tasteWirkung(name) {
    if (name === 'lander') { var r = sofortLander(); toast(r.text, r.ok); return; }
    if (name === 'alles') { allesJetzt(false); return; }
    if (name === 'putzen') { putzLauf('alles', 0, function (txt, gut) { toast(txt, gut); }); return; }
    if (name === 'raus') { alleRauswerfen(function (t, g2) { toast(t, g2); }); return; }
    if (name === 'mate') { teleportZuMate('naechster', function (t, g2) { toast(t, g2); }); return; }
    if (!panel || panel.hidden) toggle();
    hotkey(name);
  }
  function kombiLauf() {
    var k = kombi();
    if (!k.was.length) { toast('Kombi: keine Aktion ausgewählt (Mehr → Kombi).', false); return; }
    k.was.forEach(function (a) { try { tasteWirkung(a); } catch (e) {} });
    toast('Kombi ausgeführt: ' + k.was.length + ' Aktionen.', true);
  }

  // ---- Koop: alle rauswerfen (echte Kick-Bruecke des Spiels) ----------------
  // Das Spiel bietet im Koop-Fenster je Person einen Kick-Knopf; dahinter liegt
  // window.naCoop.kick(id) (Electron-Bruecke, nur der Host darf). Wir holen uns die
  // Leute aus naCoop.status().peers und schicken jeden einzeln durch.
  function koopBruecke() { try { return globalThis.naCoop || null; } catch (e) { return null; } }
  function koopStatus() {
    var b = koopBruecke();
    if (!b || typeof b.status !== 'function') return Promise.resolve(null);
    try { return Promise.resolve(b.status()); } catch (e) { return Promise.resolve(null); }
  }
  function rollenName(role) {
    if (role === 'host') return 'Host';
    if (role === 'guest') return 'Gast';
    if (!role || role === 'offline') return 'nicht in einer Sitzung';
    return String(role);
  }
  function koopLeute(st) {
    var out = [];
    if (!st) return out;
    var p = st.peers || [];
    if (Array.isArray(p)) {
      p.forEach(function (x) {
        if (typeof x === 'string') out.push({ id: x, name: '' });
        else if (x && x.id) out.push({ id: String(x.id), name: String(x.name || '') });
      });
    }
    return out.filter(function (p2) { return p2.id.indexOf('bot:') !== 0; });
  }
  function alleRauswerfen(fertig) {
    fertig = fertig || function () {};
    var b = koopBruecke();
    if (!b || typeof b.kick !== 'function') { fertig('Die Koop-Brücke ist nicht da – das geht nur in einer Koop-Sitzung.', false); return; }
    koopStatus().then(function (st) {
      if (!st) { fertig('Koop-Status nicht lesbar – bist du in einer Sitzung?', false); return; }
      if (st.role !== 'host') {
        fertig('Nur der Host kann rauswerfen - du bist ' + (rollenName(st.role)) + '.', false);
        return;
      }
      var leute = koopLeute(st);
      if (!leute.length) { fertig('Niemand in der Lobby - außer dir ist keiner da.', false); return; }
      var ok = 0;
      leute.forEach(function (p) { try { b.kick(p.id); ok++; } catch (e) {} });
      var namen = leute.map(function (p) { return p.name || 'Gast'; }).join(', ');
      fertig(ok + ' von ' + leute.length + ' aus der Lobby geworfen (' + namen + ').', ok > 0);
      try { render(); } catch (e) {}
    }).catch(function () { fertig('Rauswerfen ging nicht (Fehler in der Koop-Brücke).', false); });
  }
  function alleZulassen(fertig) {
    fertig = fertig || function () {};
    var b = koopBruecke();
    if (!b || typeof b.unkick !== 'function') { fertig('Die Koop-Brücke ist nicht da – das geht nur in einer Koop-Sitzung.', false); return; }
    koopStatus().then(function (st) {
      if (!st) { fertig('Koop-Status nicht lesbar – bist du in einer Sitzung?', false); return; }
      if (st.role !== 'host') { fertig('Nur der Host kann die Sperrliste aufheben.', false); return; }
      var weg = st.kicked || st.banned || [];
      var ids = [];
      if (Array.isArray(weg)) weg.forEach(function (x) { if (typeof x === 'string') ids.push(x); else if (x && x.id) ids.push(String(x.id)); });
      if (!ids.length) { fertig('Niemand gesperrt – die Sperrliste ist leer.', true); return; }
      var ok = 0;
      ids.forEach(function (id) { try { b.unkick(id); ok++; } catch (e) {} });
      fertig(ok + ' wieder zugelassen - sie dürfen neu beitreten.', ok > 0);
      try { render(); } catch (e) {}
    }).catch(function () { fertig('Wieder-Zulassen ging nicht.', false); });
  }
  function rausLage(fertig) {
    koopStatus().then(function (st) {
      if (!st) { fertig('Koop nicht aktiv (keine Sitzung).', false); return; }
      var leute = koopLeute(st);
      if (st.role !== 'host') { fertig('Du bist ' + rollenName(st.role) + ' – rauswerfen kann nur der Host.', false); return; }
      fertig(leute.length ? 'In der Lobby: ' + leute.map(function (p) { return p.name || 'Gast'; }).join(', ') : 'Lobby leer – außer dir ist niemand da.', true);
    }).catch(function () { fertig('Lage nicht lesbar.', false); });
  }

  // ---- Koop: zu einem Mitspieler teleportieren (1.5.53) -------------------
  // Positionen: game().coop.mates - der Crew-Zeichner fuellt dort je Mitspieler
  // {id, name, feet (Vector3), up, down, towed}. Gesetzt wird die eigene Position
  // mit derselben Spiel-Funktion, die auch das Landen benutzt: player.spawn(vec).
  function matesListe() {
    var g = game(), c = g && g.coop, out = [];
    if (!c || !c.mates) return out;
    var me = null;
    try { me = (g.player && g.player.pos) || null; } catch (e) {}
    for (var i = 0; i < c.mates.length; i++) {
      var m = c.mates[i];
      if (!m || !m.feet) continue;
      var d = 0;
      try { d = me && m.feet.distanceTo ? m.feet.distanceTo(me) : 0; } catch (e2) {}
      out.push({ id: String(m.id || ''), name: String(m.name || 'Mitspieler'), feet: m.feet, dist: d, down: !!m.down });
    }
    out.sort(function (a, b) { return a.dist - b.dist; });
    return out;
  }
  var teleEl = null, teleTim = null;
  function teleBlitz(name) {
    try {
      if (!teleEl) {
        teleEl = document.createElement('div');
        teleEl.id = 'na-tele';
        teleEl.style.cssText = 'position:fixed;left:50%;top:12vh;transform:translateX(-50%);z-index:2147483647;' +
          'padding:10px 20px;border-radius:12px;background:rgba(8,20,32,.88);border:1px solid #38bdf8;' +
          'color:#e0f2fe;font:600 16px/1.35 "Segoe UI",system-ui,sans-serif;letter-spacing:.3px;' +
          'box-shadow:0 0 24px rgba(56,189,248,.45);pointer-events:none;opacity:0;transition:opacity .18s ease';
        document.body.appendChild(teleEl);
      }
      teleEl.textContent = 'Teleport zu ' + name;
      teleEl.style.opacity = '1';
      try {
        teleEl.animate([{ boxShadow: '0 0 0 0 rgba(56,189,248,.7)' }, { boxShadow: '0 0 0 22px rgba(56,189,248,0)' }], { duration: 900 });
      } catch (e) {}
      if (teleTim) clearTimeout(teleTim);
      teleTim = setTimeout(function () { if (teleEl) teleEl.style.opacity = '0'; }, 1800);
    } catch (e) {}
  }
  function teleportZuMate(wer, fertig) {
    fertig = fertig || function (t, ok) { toast(t, ok); };
    var g = game();
    if (!g || !g.state) { fertig('Kein Spielstand geladen - starte erst eine Partie.', false); return; }
    var liste = matesListe();
    if (!liste.length) {
      fertig('Kein Mitspieler in Sicht - die Crew muss mit dir auf dem Asteroiden sein.', false);
      return;
    }
    var i = (wer === undefined || wer === null || wer === 'naechster') ? 0 : Math.max(0, Math.min(liste.length - 1, Math.round(Number(wer) || 0)));
    var ziel = liste[i];
    var p = g.player;
    if (!p || typeof p.spawn !== 'function') { fertig('Spieler-Objekt nicht erreichbar (noch nicht im Run?).', false); return; }
    var ort = null;
    try { ort = ziel.feet.clone ? ziel.feet.clone() : { x: ziel.feet.x, y: ziel.feet.y, z: ziel.feet.z }; } catch (e) { ort = null; }
    if (!ort) { fertig('Position nicht lesbar.', false); return; }
    try { p.spawn(ort); } catch (e) { fertig('Teleport ging nicht: ' + (e && e.message ? e.message : e), false); return; }
    try { if (p.vel && p.vel.set) p.vel.set(0, 0, 0); } catch (e) {}
    try { if (g.camPush && g.camPush.set) g.camPush.set(0, 0, 0); } catch (e) {}
    used = true;
    teleBlitz(ziel.name);
    fertig('Bei ' + ziel.name + ' - vorher ' + Math.round(ziel.dist) + ' m entfernt. (Position gilt für dich; den Asteroiden führt weiter der Host.)', true);
  }

  window.addEventListener('keydown', function (e) {
    var c = e.code || e.key;
    // Gerade wird eine Taste festgelegt?
    if (tasteFangen) {
      e.preventDefault(); e.stopImmediatePropagation();
      var f = tasteFangen; tasteFangen = null;
      if (c === 'Escape') {
        if (f.meld) { f.meld.style.color = '#93a6bd'; f.meld.textContent = 'Abgebrochen – nichts geändert.'; }
        return;
      }
      if (f.ziel === 'kombi') { var k = kombi(); k.taste = c; k.an = true; save(); }
      else tasteSetzen(f.ziel, c);
      if (f.meld) { f.meld.style.color = '#86efac'; f.meld.textContent = 'Gespeichert: ' + tasteName(c) + '.'; }
      try { render(); } catch (e3) {}
      return;
    }
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    // In einem Eingabefeld bleiben Buchstaben und Zahlen beim Feld - F-Tasten wirken weiter.
    var tgt = e.target;
    if (tgt && (tgt.tagName === 'INPUT' || tgt.tagName === 'TEXTAREA') && !/^F\d{1,2}$/.test(c)) return;
    var kk = kombi();
    if (kk.an && kk.taste && c === kk.taste) {
      e.preventDefault(); e.stopImmediatePropagation();
      if (e.repeat) return;
      kombiLauf();
      return;
    }
    var akt = aktionFuerTaste(c);
    if (!akt) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.repeat) return;
    tasteWirkung(akt);
  }, true);
  window.addEventListener('keydown', function (e) {
    if (e.code !== 'Delete' && e.key !== 'Delete') return;
    var t = e.target;
    // In einem Eingabefeld (auch im eigenen Menue) bleibt Entf beim Feld.
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (!e.repeat) toggle();
  }, true);
  window.addEventListener('keydown', function (e) {
    if (panel && !panel.hidden && e.code === 'Escape') { panel.hidden = true; e.stopImmediatePropagation(); }
  }, true);
  // Kontostand im offenen Menue aktuell halten
  // Kein automatisches Neuzeichnen mehr: das Panel hat sich alle 1,5 s neu aufgebaut,
  // dadurch sind Werte und Knöpfe unter dem Mauszeiger weggesprungen.

})();

