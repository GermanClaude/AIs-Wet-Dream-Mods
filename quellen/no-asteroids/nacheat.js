/* NA-Cheatmenue fuer "No Asteroids" – auch im Koop - wirkt dort nur lokal.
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
  var S = { pct: {}, blast: {}, drohnen: {}, sprayTurbo: false, luft: false, laderaum: false, laderaumGroesse: 1000000, reichweite: false, reichFaktor: 100, radiusFaktor: 4, wuchtFaktor: 5, free: false, inf: false, infAmount: 100000000, blockAch: true, lokal: true, walletAll: false };
  try { var saved = JSON.parse(localStorage.getItem(KEY) || '{}'); for (var k in saved) S[k] = saved[k]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  var used = false; // in dieser Sitzung schon gecheatet?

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
    if (S.free || S.inf || S.sprayTurbo || S.luft || S.laderaum || S.reichweite) return true;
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
  var css = '' +
    '#nacheat{position:fixed;top:4vh;right:2vw;width:min(560px,94vw);max-height:92vh;overflow:auto;z-index:2147483647;' +
    'pointer-events:auto !important;background:rgba(12,16,24,.97);color:#e8eef7;font:14px/1.35 system-ui,Segoe UI,sans-serif;border:1px solid #3b82f6;' +
    'border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,.6);padding:12px 14px;user-select:none}' +
    '#nacheat[hidden]{display:none}#nacheat h2{margin:0 0 4px;font-size:18px;color:#93c5fd}' +
    '#nacheat .sub{color:#94a3b8;font-size:12px;margin-bottom:8px}' +
    '#nacheat details{border-top:1px solid #1e293b;padding:6px 0}#nacheat summary{cursor:pointer;font-weight:600;color:#bfdbfe}' +
    '#nacheat .row{display:flex;align-items:center;gap:6px;margin:4px 0}#nacheat .row .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '#nacheat button{background:#1e3a8a;color:#fff;border:0;border-radius:6px;padding:4px 9px;cursor:pointer;font:inherit}' +
    '#nacheat button:hover{background:#2563eb}#nacheat button.red{background:#7f1d1d}#nacheat button.red:hover{background:#b91c1c}' +
    '#nacheat input[type=number]{width:92px;background:#0f172a;color:#fff;border:1px solid #334155;border-radius:6px;padding:3px 6px;font:inherit}' +
    '#nacheat input[type=range]{flex:1.3}#nacheat .pct{width:58px;text-align:right;font-variant-numeric:tabular-nums}' +
    '#nacheat .lv{width:62px;text-align:center;font-variant-numeric:tabular-nums}#nacheat label.tg{display:flex;gap:6px;align-items:center;margin:4px 0;cursor:pointer}' +
    '#nacheat input[type=text]{width:120px;background:#0f172a;color:#fff;border:1px solid #334155;border-radius:6px;padding:3px 6px;font:inherit}' +
    '#nacheat .warn{background:#7f1d1d;padding:8px;border-radius:8px;margin:6px 0}#nacheat .ok{color:#86efac}' +
    // Eigene Schrift erzwingen: die Spiel-Schrift kennt keine Umlaute, dadurch kamen ä ö ü ß
    // und Zeichen wie „ “ · − in einer Ersatzschrift (sah aus wie "a mit Welle").
    '#nacheat,#nacheat *{font-family:"Segoe UI",system-ui,-apple-system,"Trebuchet MS",sans-serif !important}' +
    '#nacheat .diag{color:#94a3b8;font-size:12px;margin-bottom:8px;height:1.35em;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}';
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
  var openSections = { geld: true };
  function section(id, title, body) {
    var d = el('details', null, [el('summary', { text: title })].concat(body));
    if (openSections[id]) d.open = true;
    d.addEventListener('toggle', function () { openSections[id] = d.open; });
    return d;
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
      if (!b) return ' · Steam: keine Bruecke';
      var st = typeof b.status === 'function' ? b.status() : null;
      var teile = ['Steam schreiben: ' + (st && st.writes ? 'erlaubt' : 'gesperrt')];
      if (st && st.account) teile.push('Konto ' + String(st.account).slice(-6));
      return ' · ' + teile.join(', ');
    } catch (e) { return ' · Steam: Fehler'; }
  }

  function render() {
    if (!panel || panel.hidden) return;
    var g = game(), A = api(), st = g && g.state;
    panel.textContent = '';
    panel.appendChild(el('h2', { text: 'No Asteroids – Cheat-Menü' }));
    panel.appendChild(el('div', { class: 'sub', text: 'Entf = auf/zu · geht auch im Koop (nur lokal) · Einstellungen bleiben gespeichert' }));

    // Diagnose: kurz und einzeilig, damit nichts verrutscht (kein Nachladen, keine lange Liste).
    var diag = el('div', { class: 'diag', text: '' });
    panel.appendChild(diag);
    try {
      var r = panel.getBoundingClientRect();
      var z = document.elementFromPoint(r.left + 40, r.top + 40);
      diag.textContent = 'Oben liegt: ' + (z ? z.tagName + (z.id ? '#' + z.id : '') : 'nichts') +
        ' · Maus-Fang: ' + (document.pointerLockElement ? 'an' : 'aus') + steamLage();
    } catch (e) { diag.textContent = ''; }

    if (!g || !st) { panel.appendChild(el('div', { class: 'warn', text: 'Noch kein Spielstand geladen – starte erst ein Spiel.' })); return; }
    // 1.5.1: Sperre entfernt - im Koop wirken die Cheats nur beim eigenen Spieler.
    if (online(g)) {
      var txt = istGast()
        ? 'Koop aktiv (du bist Gast) - die Cheats wirken nur bei dir. Käufe und Verkäufe laufen mit dem Häkchen unten auf deinem eigenen Spielstand, die gemeinsame Kasse der anderen bleibt unberührt.'
        : 'Koop aktiv (du bist Host) - die Cheats wirken bei allen, weil dein Spielstand der gemeinsame ist.';
      panel.appendChild(el('div', { class: 'warn', text: txt }));
    }

    // Geld
    var amt = el('input', { type: 'number', min: '0', step: '1000', value: String(Math.floor(st.credits)) });
    var free = el('input', { type: 'checkbox' }); free.checked = !!S.free;
    free.addEventListener('change', function () { S.free = free.checked; if (S.free) used = true; save(); });
    var inf = el('input', { type: 'checkbox' }); inf.checked = !!S.inf;
    inf.addEventListener('change', function () { S.inf = inf.checked; if (S.inf) used = true; save(); tick(); render(); });
    function addMoney(n) { var s = game().state; s.credits = Math.max(0, Math.floor(s.credits + n)); apply(false); }
    panel.appendChild(section('alles', 'Alles auf einmal (F4)', [
      el('div', { class: 'row' }, [
        el('button', { text: 'ALLES GEBEN & MERKEN (F4)', onclick: function () { allesJetzt(false); render(); } })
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
      })()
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

    // Putzen & Waschen
    var turbo = el('input', { type: 'checkbox' }); turbo.checked = !!S.sprayTurbo;
    turbo.addEventListener('change', function () { S.sprayTurbo = turbo.checked; if (S.sprayTurbo) used = true; save(); tick(); });
    var meld = el('div', { class: 'sub', text: '' });
    function knopf(text, fn, ok) { return el('button', { text: text, onclick: function () { var f = fn(); meld.textContent = f || ok; meld.style.color = f ? '#fca5a5' : '#86efac'; } }); }
    panel.appendChild(section('putzen', 'Putzen & Waschen (Restaurator, Sprüher)', [
      el('div', { class: 'row' }, [
        knopf('Ganzes Schiff sofort sauber + restauriert', schiffSauber, 'Schiff ist sauber und restauriert. Räume, Urkunden und Geld zählt das Spiel gleich selbst.'),
        knopf('Lander sofort komplett gewaschen', landerSauber, 'Lander ist gewaschen. Die Wasch-Boni (Laderaum, Erzpreis) gibt das Spiel gleich selbst.')
      ]),
      meld,
      el('label', { class: 'tg' }, [turbo, el('span', { text: 'Sprüher-Turbo: Reiniger, Restaurator und Lander-Sprühpistole mit viel größerer Reichweite und Fläche, Kartusche und Waschzeit bleiben voll' })]),
      el('div', { class: 'sub', text: 'Die Sofort-Knöpfe gehen, sobald das Schiff einmal geladen war (z. B. nach einer Schicht im Schiff).' })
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
    function siegJetzt() { siegAblauf(null, false); }    panel.appendChild(section('tag', 'Tag & Rangliste', [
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
      tagMeld,
      lageOut,
      el('div', { class: 'sub', text: 'So funktioniert die Rangliste: „Abschlusstag“ zählt aufsteigend (Tag 1 = Platz 1, Tag 90 = weit unten), erlaubt sind nur 1–90. „Beste Schicht“ zählt absteigend (mehr m³ = besser). „Spielzeit“ läuft ebenfalls aufsteigend. Nichts eingetragen wird im Modus „Entspannt“ und im Nachspiel/Vertragsmodus. Wichtig: Die Werte gehen an die öffentliche Steam-Bestenliste, also für andere sichtbar.' })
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
  function schiffSauber() {
    var ob = get(function () { return game().onboard; }), c = ob && ob.cleaning, f = c && c.deck && c.deck.clean;
    if (!f) return 'Das Schiff ist noch nicht geladen – geh einmal ins Schiff und versuch es dann nochmal.';
    try { f.ensure && f.ensure(); } catch (e) {}
    if (!f.data || !f.min) return 'Der Schmutz im Schiff ist noch nicht geladen – geh einmal ins Schiff und versuch es dann nochmal.';
    f.stamp(f.min, 1e5, 0, 1e3, 1); // sauber
    f.stamp(f.min, 1e5, 1, 1e3, 1); // restauriert
    used = true;
    try { c.dirt && c.dirt.measureAll && c.dirt.measureAll(); } catch (e) {}
    c.measureT = 0;
    try { c.persist && c.persist(); } catch (e) {}
    return null;
  }
  function landerSauber() {
    var ob = get(function () { return game().onboard; }), w = ob && ob.wash, m = w && w.mask;
    if (!m || !m.ready || !m.parts) return 'Der Lander ist noch nicht geladen – geh einmal ins Schiff und versuch es dann nochmal.';
    for (var i = 0; i < m.parts.length; i++) { try { m.wipe(i); } catch (e) {} }
    used = true;
    Promise.resolve(m.measure()).then(function () {
      try { w.checkWhole(); } catch (e) {}
      try { w.host.buff(m.cleanParts(), true); } catch (e) {}
      try { w.persist && w.persist(); } catch (e) {}
    }).catch(function () {});
    return null;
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
    if (S.sprayTurbo || basis) sprayTurbo(!!S.sprayTurbo);
    if (istGast()) lokalPatch();
    if (S.walletAll) kasseAlle();
    if (S.inf && g.state.credits < S.infAmount) {
      g.state.credits = S.infAmount; used = true;
      var now = Date.now();
      if (now - lastTick > 2000) { lastTick = now; try { g.refreshHub && g.refreshHub(); } catch (e) {} }
    }
    if (S.blockAch && (used || anyCheatOn()) && g.achievements) g.achievements.held = true;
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
      if (t === 'BUTTON' || t === 'SUMMARY' || t === 'INPUT' || t === 'LABEL') { treffer = n; return; }
      for (var i = 0; i < n.children.length && !treffer; i++) suche(n.children[i]);
    })(panel);
    return treffer;
  }
  function naKlick(e) {
    if (!panel || panel.hidden) return;
    var r = panel.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    var z = naZiel(e.clientX, e.clientY);
    if (!z) return;
    if (z.tagName === 'LABEL') { var inn = z.querySelector('input'); if (inn) z = inn; }
    try {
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
  window.addEventListener('keydown', function (e) {
    var c = e.code || e.key;
    if (c !== 'F9' && c !== 'F10' && c !== 'F8' && c !== 'F4') return;
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.repeat) return;
    if (!panel || panel.hidden) toggle();
    if (c === 'F4') hotkey('alles');
    else if (c === 'F9') hotkey('tag10');
    else if (c === 'F10') hotkey('tag1');
    else if (c === 'F8') hotkey('sieg');
  }, true);
  window.addEventListener('keydown', function (e) {
    if (e.code !== 'Delete' && e.key !== 'Delete') return;
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') && !(panel && panel.contains(t))) return;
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

