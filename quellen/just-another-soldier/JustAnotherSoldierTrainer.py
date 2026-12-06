# -*- coding: utf-8 -*-
# Copyright (c) 2026 GermanClaude (Nathanael Behrensmeier). Alle Rechte vorbehalten.
# Lizenz: MIT (siehe README.md). Nur fuer den persoenlichen Gebrauch des Autors und
# fuer AIs Wet Dream (Mod-Manager) freigegeben. Weitergabe/Nutzung durch Dritte nur
# mit ausdruecklicher Erlaubnis.
"""
Just Another Soldier - Cheat-Menue (Trainer) fuer AIs Wet Dream
F9 = Menue oeffnen/schliessen (globaler Hotkey, wirkt auch im Vollbild).

Patched die Balance-JSONs (Offline-Singleplayer, Unity IL2CPP) und den Spielstand.
Ehrlich: Balance-Werte greifen beim naechsten Run-Start, Meta-Save-Aenderungen erst
nach einem Neustart des Spiels.
"""

import ctypes
import ctypes.wintypes as wt
import tkinter as tk
from tkinter import messagebox
import threading
import time
import os
import json
import io
import shutil

VK_F9 = 0x78
MAX_INT = 2_000_000_000

u32 = ctypes.windll.user32

# ----- Pfade ---------------------------------------------------------------

def finde_spielordner():
    kandidaten = []
    basen = [
        r"C:\Program Files (x86)\Steam\steamapps\common",
        r"C:\Program Files\Steam\steamapps\common",
        r"D:\Steam\steamapps\common",
        r"D:\SteamLibrary\steamapps\common",
        r"E:\SteamLibrary\steamapps\common",
    ]
    for basis in basen:
        if not os.path.isdir(basis):
            continue
        try:
            for eintrag in os.listdir(basis):
                if eintrag.lower().startswith("just another soldier"):
                    kandidaten.append(os.path.join(basis, eintrag))
        except OSError:
            continue
    return kandidaten


def balance_ordner(spiel):
    return os.path.join(spiel, "JustAnotherSoldier_Data", "StreamingAssets", "Balance")


def meta_ordner():
    return os.path.join(os.environ.get("USERPROFILE", r"C:\Users\legen"),
                        "AppData", "LocalLow", "Mousehole Studio", "Just Another Soldier")


def meta_dateien():
    ordner = meta_ordner()
    dateien = []
    if os.path.isdir(ordner):
        for name in os.listdir(ordner):
            if name.startswith("meta_slot") and name.endswith(".json"):
                dateien.append(os.path.join(ordner, name))
    return dateien


# ----- JSON ----------------------------------------------------------------

def lade_json(pfad):
    with io.open(pfad, "r", encoding="utf-8") as f:
        return json.load(f)


def schreibe_json(pfad, daten):
    with io.open(pfad, "w", encoding="utf-8") as f:
        json.dump(daten, f, ensure_ascii=False, indent=2)
        f.write("\n")


# ----- Backup --------------------------------------------------------------

def backup_balance(balance):
    bak = os.path.join(balance, "_nova_backup")
    if not os.path.isdir(bak):
        os.makedirs(bak)
        for datei in os.listdir(balance):
            if datei.endswith(".json"):
                shutil.copy2(os.path.join(balance, datei), os.path.join(bak, datei))


def backup_meta(pfad):
    bak = pfad + ".nova.bak"
    if not os.path.exists(bak):
        shutil.copy2(pfad, bak)


# ----- Patch-Logik ---------------------------------------------------------

ALLY_SIDES = ("아군", "아군 · 소환", "공성병기 · 시설", "감시탑")
ENEMY_SIDES = ("적", "적 · 병기")


def patche_units(daten, gold_mult, xp_mult, soulgem_drop, god, weak):
    units = daten.get("units", {})
    for name, u in units.items():
        side = u.get("side", "")
        if side in ENEMY_SIDES:
            if gold_mult > 1:
                if "killGold" in u and isinstance(u["killGold"], (int, float)):
                    u["killGold"] = min(MAX_INT, max(int(u["killGold"] * gold_mult), int(gold_mult)))
                if "bossGold" in u and isinstance(u["bossGold"], (int, float)):
                    u["bossGold"] = min(MAX_INT, max(int(u["bossGold"] * gold_mult), int(gold_mult)))
            if xp_mult > 1 and "xpOrbValue" in u and isinstance(u["xpOrbValue"], (int, float)):
                u["xpOrbValue"] = min(MAX_INT, max(int(u["xpOrbValue"] * xp_mult), int(xp_mult)))
            if soulgem_drop > 0 and "soulGemDrop" in u and isinstance(u["soulGemDrop"], (int, float)):
                u["soulGemDrop"] = min(MAX_INT, max(int(u["soulGemDrop"]), soulgem_drop))
            if weak:
                if "maxHealth" in u:
                    u["maxHealth"] = 1
                if "damage" in u:
                    u["damage"] = 0
                if "attacksPerSecond" in u:
                    u["attacksPerSecond"] = 0
        if god and side in ALLY_SIDES:
            if "maxHealth" in u and isinstance(u["maxHealth"], (int, float)):
                u["maxHealth"] = min(MAX_INT, int(u["maxHealth"] * 1000))
            if "damage" in u and isinstance(u["damage"], (int, float)) and u["damage"] > 0:
                u["damage"] = min(MAX_INT, int(u["damage"] * 10))
            for r in ("resistMelee", "resistPierce", "resistProjectile"):
                if r in u:
                    u[r] = 0.9
    return daten


def patche_skills(daten, no_cooldown):
    if not no_cooldown:
        return daten
    for sk in daten.get("skills", {}).values():
        if "cooldownSec" in sk:
            sk["cooldownSec"] = 0
        if "rechargeSec" in sk:
            sk["rechargeSec"] = 0
        if "charges" in sk and isinstance(sk["charges"], (int, float)) and sk["charges"] > 0:
            sk["charges"] = 99
    return daten


def patche_fortress(daten, tempel, festung_x, engine_max):
    vals = daten.get("values", {})
    if tempel and "templeHp" in vals:
        vals["templeHp"]["value"] = MAX_INT
    if festung_x > 1:
        for k in ("segmentHealth", "plankHealth", "stairHealth", "gateHp_1",
                  "gateHp_2", "gateHp_3", "ladderHealth", "mountHealth"):
            if k in vals and isinstance(vals[k].get("value"), (int, float)):
                vals[k]["value"] = min(MAX_INT, int(vals[k]["value"] * festung_x))
    if engine_max > 0 and "engineMaxPerKind" in vals:
        vals["engineMaxPerKind"]["value"] = engine_max
    return daten


def patche_repair(daten, instant):
    if not instant:
        return daten
    # Basis-Nachtreparatur liegt im Code (5 Sek.) - hier ueber die Nodes auf 0 bringen.
    for name, node in daten.get("nodes", {}).items():
        e1 = str(node.get("effect1", ""))
        if "nightRepair" in e1:
            node["value1"] = -5 if "fast1" in name else 0
    return daten


def patche_waves(daten, startgold):
    if startgold <= 0:
        return daten
    for stage in daten.get("stages", {}).values():
        if "startingGold" in stage:
            stage["startingGold"] = min(MAX_INT, startgold)
    return daten


def patche_meta(daten, seelen, alle_nodes, node_keys, tutorial_skip, tutorial_ids):
    if seelen and "soulGems" in daten:
        daten["soulGems"] = MAX_INT
    if alle_nodes and "purchased" in daten:
        daten["purchased"] = list(node_keys)
    if tutorial_skip:
        tut = daten.setdefault("tutorial", {})
        if isinstance(tut, dict):
            tut["seen"] = list(tutorial_ids)
    return daten


def hole_node_keys(balance):
    p = os.path.join(balance, "soulgem.json")
    if not os.path.exists(p):
        return []
    return list(lade_json(p).get("nodes", {}).keys())


def hole_tutorial_ids(spiel):
    p = os.path.join(spiel, "JustAnotherSoldier_Data", "StreamingAssets",
                     "Tutorial", "tutorial_steps.json")
    if not os.path.exists(p):
        return []
    return [s["id"] for s in lade_json(p).get("steps", []) if "id" in s]


# ----- Trainer-Fenster -----------------------------------------------------

class Menue(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title("Just Another Soldier - Trainer")
        self.overrideredirect(True)
        self.attributes("-topmost", True)
        self.attributes("-alpha", 0.97)
        self.configure(bg="#0d1326")
        self.geometry("560x860+1200+60")
        self.bind("<Button-1>", self.start_move)
        self.bind("<B1-Motion>", self.on_move)
        self._dx = self._dy = 0

        bar = tk.Frame(self, bg="#1d2a55", height=30)
        bar.pack(fill="x")
        tk.Label(bar, text="JUST ANOTHER SOLDIER · Menue", bg="#1d2a55", fg="#4cc9ff",
                 font=("Segoe UI", 10, "bold")).pack(side="left", padx=10, pady=4)
        tk.Label(bar, text="F9 = schliessen", bg="#1d2a55", fg="#7f8db3",
                 font=("Segoe UI", 9)).pack(side="right", padx=10)
        tk.Button(bar, text="x", command=self.withdraw, bg="#1d2a55", fg="#ff5d6c",
                  relief="flat", font=("Segoe UI", 11, "bold"), bd=0).pack(side="right", padx=4)

        self.status = tk.Label(self, text="Suche Spiel ...", bg="#111a36", fg="#ffb84d",
                               anchor="w", font=("Segoe UI", 9))
        self.status.pack(fill="x", padx=10, pady=(10, 4))

        # Regler
        self.gold = self.regler("Gold pro Kill  (10^x)", 0, 9)
        self.xp = self.regler("XP pro Kill  (10^x)", 0, 9)
        self.gem = self.regler("SoulGems pro Kill  (10^x)", 0, 9)

        # Kampf
        self.god = tk.BooleanVar(value=False)
        self.weak = tk.BooleanVar(value=False)
        self.nocd = tk.BooleanVar(value=False)
        self.schalter_box("Kampf", [
            ("God-Mode (eigene Einheiten unsterblich + stark)", self.god),
            ("Feinde schwach (1 HP, kein Schaden)", self.weak),
            ("Keine Abklingzeit (Skills sofort wieder)", self.nocd),
        ])

        # Festung & Tempel
        self.tempel = tk.BooleanVar(value=False)
        self.festung = tk.BooleanVar(value=False)
        self.repair = tk.BooleanVar(value=False)
        self.engine = tk.BooleanVar(value=False)
        self.schalter_box("Festung & Tempel", [
            ("Unendlich Tempel-HP (unzerstoerbar)", self.tempel),
            ("Festung x100 HP (Mauern, Tore, Leitern)", self.festung),
            ("Instant Repair (Nacht-Reparatur sofort)", self.repair),
            ("Belagerungsgeraete-Limit hoch (6 -> 100)", self.engine),
        ])

        # Meta / Freischaltung
        self.seelen = tk.BooleanVar(value=False)
        self.nodes = tk.BooleanVar(value=False)
        self.startgold = tk.BooleanVar(value=False)
        self.tutorial = tk.BooleanVar(value=False)
        self.schalter_box("Meta / Freischaltung", [
            ("Unendlich Seelen (SoulGems = 2 Mrd.)", self.seelen),
            ("Alle 168 Soulgem-Nodes kaufen", self.nodes),
            ("Startgold unendlich (2 Mrd. zu Beginn)", self.startgold),
            ("Tutorial ueberspringen", self.tutorial),
        ])

        # Buttons
        knopf = tk.Frame(self, bg="#0d1326")
        knopf.pack(fill="x", padx=10, pady=8)
        tk.Button(knopf, text="ANWENDEN", command=self.anwenden, bg="#37e07f", fg="#04140b",
                  font=("Segoe UI", 10, "bold"), relief="flat", padx=16, pady=6).pack(side="left")
        tk.Button(knopf, text="ZURUECKSETZEN", command=self.zuruecksetzen, bg="#ff5d6c", fg="#2a0508",
                  font=("Segoe UI", 10, "bold"), relief="flat", padx=16, pady=6).pack(side="right")

        self.hinweis = tk.Label(
            self, bg="#0d1326", fg="#7f8db3", justify="left", anchor="w",
            wraplength=520, font=("Segoe UI", 9),
            text="Regler: 0 = aus, 9 = 1 Mrd. pro Kill.\n"
                 "Balance (Gold/XP/God/Feinde/Festung/Startgold) greift beim naechsten Run.\n"
                 "Seelen, Nodes, Tutorial und Instant Repair greifen erst nach einem\n"
                 "NEUSTART des Spiels. ZURUECKSETZEN stellt alles auf Original zurueck.")
        self.hinweis.pack(fill="x", padx=12, pady=10)

        self.withdraw()
        self.spiel = None
        self.after(0, self.aktualisiere)

    def regler(self, text, von, bis):
        box = tk.Frame(self, bg="#111a36")
        box.pack(fill="x", padx=10, pady=4)
        tk.Label(box, text=text, bg="#111a36", fg="#d8e2ff",
                 font=("Segoe UI", 9)).pack(anchor="w", padx=10, pady=(8, 0))
        var = tk.IntVar(value=0)
        skala = tk.Scale(box, from_=von, to=bis, orient="horizontal", variable=var,
                         bg="#111a36", fg="#4cc9ff", troughcolor="#1d2a55",
                         highlightthickness=0, length=500, showvalue=True)
        skala.pack(fill="x", padx=10, pady=(0, 4))
        return var

    def schalter_box(self, titel, zeilen):
        box = tk.Frame(self, bg="#111a36")
        box.pack(fill="x", padx=10, pady=4)
        tk.Label(box, text=titel, bg="#111a36", fg="#4cc9ff",
                 font=("Segoe UI", 9, "bold")).pack(anchor="w", padx=10, pady=(8, 2))
        for text, var in zeilen:
            tk.Checkbutton(box, text=text, variable=var, bg="#111a36", fg="#d8e2ff",
                           selectcolor="#1d2a55", activebackground="#111a36",
                           activeforeground="#d8e2ff", anchor="w",
                           font=("Segoe UI", 9)).pack(fill="x", padx=10, pady=1)

    def aktualisiere(self):
        ordner = finde_spielordner()
        if ordner:
            self.spiel = ordner[0]
            b = balance_ordner(self.spiel)
            gepatcht = os.path.isdir(os.path.join(b, "_nova_backup"))
            self.status.config(
                text="Spiel: %s  (%s)" % (os.path.basename(self.spiel),
                                          "gepatcht" if gepatcht else "unveraendert"),
                fg=("#37e07f" if gepatcht else "#ffb84d"))
        else:
            self.spiel = None
            self.status.config(
                text="Spiel nicht gefunden - Steam-Ordner pruefen.", fg="#ff5d6c")
        self.after(3000, self.aktualisiere)

    def anwenden(self):
        if not self.spiel:
            messagebox.showerror("Fehler", "Spiel nicht gefunden.")
            return
        balance = balance_ordner(self.spiel)
        if not os.path.isdir(balance):
            messagebox.showerror("Fehler", "Balance-Ordner nicht gefunden:\n" + balance)
            return
        try:
            backup_balance(balance)
            gold = 10 ** self.gold.get()
            xp = 10 ** self.xp.get()
            gem = 10 ** self.gem.get()
            startgold = MAX_INT if self.startgold.get() else 0
            engine_max = 100 if self.engine.get() else 0
            festung_x = 100 if self.festung.get() else 1

            # units.json (Stats + Skills)
            units_pfad = os.path.join(balance, "units.json")
            units = lade_json(units_pfad)
            patche_units(units, gold, xp, gem, self.god.get(), self.weak.get())
            patche_skills(units, self.nocd.get())
            schreibe_json(units_pfad, units)

            # fortress.json (Tempel, Festung, Belagerungsgeraete)
            fortress_pfad = os.path.join(balance, "fortress.json")
            if os.path.exists(fortress_pfad):
                fortress = lade_json(fortress_pfad)
                patche_fortress(fortress, self.tempel.get(), festung_x, engine_max)
                schreibe_json(fortress_pfad, fortress)

            # waves.json (Startgold)
            waves_pfad = os.path.join(balance, "waves.json")
            if os.path.exists(waves_pfad):
                waves = lade_json(waves_pfad)
                patche_waves(waves, startgold)
                schreibe_json(waves_pfad, waves)

            # soulgem.json (Instant Repair)
            soulgem_pfad = os.path.join(balance, "soulgem.json")
            if os.path.exists(soulgem_pfad):
                soulgem = lade_json(soulgem_pfad)
                patche_repair(soulgem, self.repair.get())
                schreibe_json(soulgem_pfad, soulgem)

            # meta_slot*.json (Seelen, Nodes, Tutorial)
            node_keys = hole_node_keys(balance)
            tutorial_ids = hole_tutorial_ids(self.spiel)
            for meta in meta_dateien():
                backup_meta(meta)
                daten = lade_json(meta)
                patche_meta(daten, self.seelen.get(), self.nodes.get(), node_keys,
                            self.tutorial.get(), tutorial_ids)
                schreibe_json(meta, daten)

            self.status.config(text="Angewendet! Naechsten Run bzw. Spiel neu starten.", fg="#37e07f")
        except Exception as e:
            messagebox.showerror("Fehler beim Anwenden", repr(e))

    def zuruecksetzen(self):
        if not self.spiel:
            messagebox.showerror("Fehler", "Spiel nicht gefunden.")
            return
        balance = balance_ordner(self.spiel)
        bak = os.path.join(balance, "_nova_backup")
        try:
            if os.path.isdir(bak):
                for datei in os.listdir(bak):
                    if datei.endswith(".json"):
                        shutil.copy2(os.path.join(bak, datei), os.path.join(balance, datei))
            for meta in meta_dateien():
                bak_meta = meta + ".nova.bak"
                if os.path.exists(bak_meta):
                    shutil.copy2(bak_meta, meta)
            self.status.config(text="Zurueckgesetzt auf Original.", fg="#37e07f")
        except Exception as e:
            messagebox.showerror("Fehler beim Zuruecksetzen", repr(e))

    def toggle(self):
        if self.state() == "withdrawn":
            self.deiconify()
            self.lift()
            self.aktualisiere()
        else:
            self.withdraw()

    def start_move(self, e):
        self._dx, self._dy = e.x, e.y

    def on_move(self, e):
        self.geometry(f"+{e.x_root - self._dx}+{e.y_root - self._dy}")


def poll_hotkey(fenster):
    vorher = False
    while True:
        jetzt = (u32.GetAsyncKeyState(VK_F9) & 0x8000) != 0
        if jetzt and not vorher:
            fenster.after(0, fenster.toggle)
        vorher = jetzt
        time.sleep(0.03)


def main():
    fenster = Menue()
    threading.Thread(target=poll_hotkey, args=(fenster,), daemon=True).start()
    fenster.mainloop()


if __name__ == "__main__":
    main()
