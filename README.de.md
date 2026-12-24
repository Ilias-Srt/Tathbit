<div align="center">

[English](./README.md) · [العربية](./README.ar.md) · **Deutsch** · [Français](./docs/readme/README.fr.md) · [Español](./docs/readme/README.es.md) · [Italiano](./docs/readme/README.it.md) · [Nederlands](./docs/readme/README.nl.md) · [Türkçe](./docs/readme/README.tr.md) · [Русский](./docs/readme/README.ru.md) · [Українська](./docs/readme/README.uk.md) · [Bosanski](./docs/readme/README.bs.md) · [Indonesia](./docs/readme/README.id.md) · [Melayu](./docs/readme/README.ms.md) · [中文](./docs/readme/README.zh.md) · [اردو](./docs/readme/README.ur.md) · [বাংলা](./docs/readme/README.bn.md) · [فارسی](./docs/readme/README.fa.md)

# Tathbit · تثبيت

**Dein privates, offline-fähiges Lernwerkzeug für ähnliche Koranverse (*Mutashabihat*), Hifz-Wiederholung und Riwayat-Vergleich.**

</div>

---

## Was Tathbit kann

- **Alle 8 authentischen Lesarten (Riwayat) offline:** Hafs, Warsh, Qalun, Shu'bah, Al-Duri, As-Susi, Al-Bazzi und Qunbul — inklusive originaler Uthmani- und marokkanischer Muhammadi-Schriften sowie Madani-Seiten (1–604), Juz- und Hizb-Angaben.
- **17 Oberflächen-Sprachen:** English, العربية, Deutsch, Français, Español, Italiano, Nederlands, Türkçe, Русский, Українська, Bosanski, Bahasa Indonesia, Bahasa Melayu, 中文, اردو, বাংলা und فارسی (inkl. vollständigem RTL-Layout).
- **Zuverlässige Suche (ohne & mit Tashkeel):** Tippe einfach ohne Vokalzeichen (oder in lateinischen Buchstaben bzw. Maghreb-Zahlen wie `ghafur`, `3alim`, `5alid`) oder suche exakt nach Vokalendungen — jeder passende Vers wird garantiert in Koran-Reihenfolge gefunden.
- **Notizbuch streng in Koran-Reihenfolge:** Sammle ähnliche Verse in farbcodierten Kategorien, Untergruppen und mit eigenen Eselsbrücken — automatisch immer in der echten Reihenfolge des Korans.
- **Hifz-Lernmodus & Quiz:** Decke Versnummern, Seiten, Juz/Hizb oder ganze Verse ab (optional mit dem ersten Wort als Hinweis) und trainiere im Quiz-Modus mit Auswertung und Tages-Streak.
- **Wort-für-Wort- & Riwayat-Vergleich:** Lass dir feine Unterschiede zwischen ähnlichen Versen oder verschiedenen Lesarten farblich hervorheben.
- **100 % privat, kostenlos & offline:** Keine Werbung, kein Tracking, kein Konto nötig.

---

## Weg A — Handy (iPhone & Android) + PC-Desktop-App (Empfohlen · ca. 2 Minuten · kostenlos)

So erhältst du deinen eigenen App-Link, der sich am Handy wie eine echte App und am PC (Windows/Mac) als eigenständige **Desktop-App** installieren lässt.

### Schritt 1: Deine eigene Kopie erstellen
1. Erstelle einen kostenlosen Account auf [github.com](https://github.com) (falls noch nicht vorhanden).
2. Klicke oben rechts auf **Fork** und bestätige mit **Create fork**.

### Schritt 2: Deinen eigenen App-Link einschalten
1. Gehe in deiner Kopie oben auf **Settings** → links auf **Pages**.
2. Wähle unter **Source** die Option **„GitHub Actions“**.
3. Klicke oben auf **Actions**. Falls **Deploy Tathbit to GitHub Pages** nicht automatisch gestartet ist, öffne ihn und klicke auf **Run workflow**.
4. Warte ca. 1–2 Minuten bis zum grünen Haken — dort steht dein persönlicher App-Link (z. B. `https://DEIN-NAME.github.io/tathbit/`).

### Schritt 3: Tathbit als App installieren
- **iPhone / iPad:** Link in **Safari** öffnen → **Teilen-Symbol** → **„Zum Home-Bildschirm“**.
- **Android:** Link in **Chrome** öffnen → Menü (**⋮**) → **„App installieren“**.
- **PC-Desktop-App (Windows / Mac):** Link in **Chrome** oder **Edge** öffnen → rechts in der Adressleiste auf das **Installations-Symbol** klicken. Tathbit erscheint dann als richtige Desktop-App im Startmenü / Dock mit eigenem Fenster!

Danach läuft Tathbit **komplett offline** — auch im Flugmodus.

---

## Weg B — PC-Desktop-App direkt herunterladen (ohne GitHub Pages)

Wenn du Tathbit direkt auf Windows oder Mac als offline Desktop-App nutzen möchtest:

1. Klicke rechts auf **Releases** und lade **`Tathbit-PC-Offline.zip`** herunter.
2. Entpacke die ZIP-Datei in einen beliebigen Ordner.
3. Starte Tathbit per Doppelklick:
   - **Windows:** `Start-Tathbit-Windows.bat` *(öffnet Tathbit direkt als eigenes Desktop-App-Fenster ohne Adressleiste und Tabs — keine Installation nötig)*
     - *Optional:* Einmalig **`Create-Desktop-Shortcut-Windows.bat`** doppelklicken, um ein direktes **Tathbit**-Symbol auf dem Desktop anzulegen.
   - **Mac:** `Start-Tathbit-Mac.command` *(beim ersten Start ggf. Rechtsklick → Öffnen)*

---

## Synchronisieren zwischen PC & Handy (Optional · ca. 30 Sekunden)

Deine Kategorien, Notizen und Quiz-Ergebnisse können privat über deinen eigenen **geheimen GitHub Gist** (ohne fremden Server) synchronisiert werden:

1. Öffne in Tathbit **Backup & Einstellungen** (oder **Mein Bereich**) → **„1. GitHub-Token erstellen“**.
2. Scrolle auf GitHub nach unten → **„Generate token“** klicken → Code kopieren.
3. Code in Tathbit einfügen → **Verbinden & Sync** klicken — fertig!
4. **Zweites Gerät per QR-Code koppeln:** Am PC **QR-Kopplung** öffnen und den Code am Handy über **QR-Kopplung → QR scannen** abscannen.

> **Eingebaute Sicherheit:**
> - **Versionsverlauf direkt in Tathbit:** Ältere Stände jederzeit ansehen und mit 1 Klick wiederherstellen (vorher wird automatisch ein Sicherheits-Snapshot gespeichert).
> - **Manuelles JSON-Backup:** Export & Import (Zusammenführen oder Ersetzen) jederzeit komplett ohne GitHub möglich.

---

<details>
<summary><strong>Für Entwickler (Lokales Setup, Build & Quellen der Koran-Lesarten)</strong></summary>

### Lokale Entwicklung
```bash
npm install
npm run dev        # Lokalen Entwicklungsserver starten
npm run build      # TypeScript prüfen & relatives GitHub-Pages-Bundle in dist/ bauen
npm run build:exe  # Optional: Einzeldatei release/Tathbit.exe (Windows) erstellen
npm test           # Such-, Riwayat-, Notizbuch- und Sync-Merge-Tests ausführen
```

### Quellen der Korantexte, Metadaten & Schriftarten
Sämtliche Korantexte stammen unverändert aus geprüften offiziellen Quellen und werden niemals per KI generiert oder verändert:
- **8 Riwayat & offizielle Mushaf-Schriften:** King Fahd Glorious Quran Printing Complex (**KFGQPC**, Medina) — Hafs 'an 'Asim (6.236 Verse), Warsh 'an Nafi' (6.214), Qalun 'an Nafi' (6.214), Shu'bah 'an 'Asim (6.236), Al-Duri 'an Abi 'Amr (6.217), As-Susi 'an Abi 'Amr (6.217), Al-Bazzi 'an Ibn Kathir (6.220) und Qunbul 'an Ibn Kathir (6.220).
- **Marokkanische Mushaf-Schrift:** Schriftart des *Mushaf Al-Muhammadi* (Stiftung Mohammed VI), lokal gebündelt.
- **Weitere Schriften:** *Amiri Quran*, *Scheherazade New*, *IBM Plex Sans Arabic* und *Inter* (alle lokal gebündelt).
- **Madani-604-Seiten-, Juz- (1–30) & Hizb-Viertel-Metadaten (1–60):** Standard-15-Zeilen-Madani-Mushaf-Strukturdaten von **Tanzil** (`quran-data.xml`).

</details>
