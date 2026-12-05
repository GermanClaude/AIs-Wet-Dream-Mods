# -*- coding: utf-8 -*-
"""
Space Game - Cheat-Menue (Trainer) fuer AIs Wet Dream
F9 = Menue oeffnen/schliessen (globaler Hotkey, wirkt auch im Vollbild).

Ehrlich und korrekt:
- Verbindet mit dem laufenden SpaceGame.exe-Prozess (nur zum Anzeigen des Status).
- Die eigentlichen Funktionen (ESP, Zoom, Auto-Farmer, Dev-Args) kommen aus der
  gepatchten SpaceGameClient.dll und wirken bereits beim Start.
- Serverseitige Werte (Credits, Treibstoff, Rumpf, Schild, Schaden) lassen sich
  client-seitig NICHT zuverlaessig setzen - das zeigt das Menue ehrlich an.
"""

import ctypes
import ctypes.wintypes as wt
import tkinter as tk
import threading
import time

VK_F9 = 0x78
PROCESS_VM_READ = 0x0010
PROCESS_QUERY_INFORMATION = 0x0400
TH32CS_SNAPPROCESS = 0x00000002
INVALID_HANDLE = -1

k32 = ctypes.windll.kernel32
u32 = ctypes.windll.user32


class PROCESSENTRY32W(ctypes.Structure):
    _fields_ = [
        ("dwSize", wt.DWORD), ("cntUsage", wt.DWORD), ("th32ProcessID", wt.DWORD),
        ("th32DefaultHeapID", ctypes.POINTER(ctypes.c_ulong)), ("th32ModuleID", wt.DWORD),
        ("cntThreads", wt.DWORD), ("th32ParentProcessID", wt.DWORD),
        ("pcPriClassBase", ctypes.c_long), ("dwFlags", wt.DWORD),
        ("szExeFile", ctypes.c_wchar * 260),
    ]


def finde_pid(name):
    snap = k32.CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0)
    if snap == INVALID_HANDLE:
        return None
    eintrag = PROCESSENTRY32W()
    eintrag.dwSize = ctypes.sizeof(PROCESSENTRY32W)
    if not k32.Process32FirstW(snap, ctypes.byref(eintrag)):
        k32.CloseHandle(snap)
        return None
    name_l = name.lower()
    while True:
        if eintrag.szExeFile.lower() == name_l:
            k32.CloseHandle(snap)
            return eintrag.th32ProcessID
        if not k32.Process32NextW(snap, ctypes.byref(eintrag)):
            break
    k32.CloseHandle(snap)
    return None


class Menue(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title("Space Game Trainer")
        self.overrideredirect(True)
        self.attributes("-topmost", True)
        self.attributes("-alpha", 0.97)
        self.configure(bg="#0d1326")
        self.geometry("560x480+1200+140")
        self.bind("<Button-1>", self.start_move)
        self.bind("<B1-Motion>", self.on_move)
        self._dx = self._dy = 0

        bar = tk.Frame(self, bg="#1d2a55", height=30)
        bar.pack(fill="x")
        tk.Label(bar, text="SPACE GAME · Menue", bg="#1d2a55", fg="#4cc9ff",
                 font=("Segoe UI", 10, "bold")).pack(side="left", padx=10, pady=4)
        tk.Label(bar, text="F9 = schliessen", bg="#1d2a55", fg="#7f8db3",
                 font=("Segoe UI", 9)).pack(side="right", padx=10)
        tk.Button(bar, text="x", command=self.withdraw, bg="#1d2a55", fg="#ff5d6c",
                  relief="flat", font=("Segoe UI", 11, "bold"), bd=0).pack(side="right", padx=4)

        self.status = tk.Label(self, text="Suche SpaceGame.exe ...", bg="#111a36",
                               fg="#ffb84d", anchor="w", font=("Segoe UI", 9))
        self.status.pack(fill="x", padx=10, pady=(10, 4))

        self.karte(
            "Aktiv durch gepatchte DLL",
            [
                ("ESP (alle Schiffe/Asteroiden sichtbar)", True),
                ("3D-/Radar-Distanz erhoeht", True),
                ("Kamera weit raus-/reinzomen", True),
                ("Dev-Args freigeschaltet (--mine, --warp ...)", True),
                ("Auto-Farmer: --mine=auto (minen -> verkaufen -> zurueck)", True),
            ],
        )
        self.karte(
            "Serverseitig - client-seitig NICHT setzbar",
            [
                ("Credits / Geld", False),
                ("Treibstoff / Rumpf / Schild", False),
                ("Schaden / God-Mode / Projektil-Speed", False),
                ("Ultra schnell fahren (Server clamt Speed)", False),
            ],
        )
        self.hinweis = tk.Label(
            self, bg="#0d1326", fg="#7f8db3", justify="left", anchor="w",
            wraplength=520, font=("Segoe UI", 9),
            text="Zum Farmen: SpaceGame.exe mit Argumenten  -- --name Master --mine=auto  starten. "
                 "ESP/Zoom wirken sofort, der Farmer minet automatisch, dockt bei vollem Frachtraum "
                 "und verkauft alles.\n\nEchte Wirtschafts-/Kampf-Cheats brauchen die Server-DLL "
                 "(eigener Server).")
        self.hinweis.pack(fill="x", padx=12, pady=10)

        self.withdraw()
        self.after(0, self.verbinde)

    def karte(self, titel, zeilen):
        box = tk.Frame(self, bg="#111a36")
        box.pack(fill="x", padx=10, pady=4)
        tk.Label(box, text=titel, bg="#111a36", fg="#4cc9ff",
                 font=("Segoe UI", 9, "bold")).pack(anchor="w", padx=10, pady=(8, 2))
        for text, ok in zeilen:
            zeile = tk.Frame(box, bg="#111a36")
            zeile.pack(fill="x", padx=10)
            tk.Label(zeile, text=text, bg="#111a36", fg="#d8e2ff",
                     font=("Segoe UI", 10)).pack(side="left", pady=1)
            tk.Label(zeile, text=("aktiv" if ok else "gesperrt"), bg="#111a36",
                     fg=("#37e07f" if ok else "#ff5d6c"),
                     font=("Segoe UI", 9)).pack(side="right", pady=1)

    def verbinde(self):
        pid = finde_pid("SpaceGame.exe")
        if pid:
            self.status.config(text=f"Verbunden mit SpaceGame.exe (PID {pid})", fg="#37e07f")
        else:
            self.status.config(text="SpaceGame.exe laeuft nicht", fg="#ffb84d")
        self.after(3000, self.verbinde)

    def toggle(self):
        if self.state() == "withdrawn":
            self.deiconify()
            self.lift()
            self.verbinde()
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
