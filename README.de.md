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
- **Interaktiver 15-Zeilen-Mushaf, Fließtext & Vollbild-Fokusmodus:** Lies im originalen 604-Seiten-Layout (Hafs V1, Hafs V4 Tajweed mit Farb-Schalter, Warsh/Qalun/Shuʿbah/Dūrī) oder im nahtlosen Fließtext für alle 8 Riwayat — mit seitenübergreifendem, wortgenauem Hifz-Ausblenden (`+ Versanfang`, `+ Wort`, `+ Vers`), globalem **Papier-Modus** und 1-Klick-Vollbild-Fokusmodus.
- **Optionales Voice Reveal (Lautes Auswendigsagen im Flow-Modus):** Erscheint ausschließlich im **Fließtext-Modus (Flow)** bei aktivem **Hifz** direkt neben `+ Wort` / `+ Vers`. Strikt auf die **aktuelle Seite** begrenzt, mit klarem **Start-Cursor** (jedes Wort antippbar oder automatische Erst-Erkennung auf der Seite) und **Same-Ayah-Locking** gegen versehentliches Vorspringen (z. B. bei der Basmala). Unter **Backup & Einstellungen → Voice Reveal** wählst du jederzeit zwischen **Schnell Online** (Web Speech API, Echtzeit, benötigt Internet) und **Offline Koran-KI** (100 % lokales Whisper-Koranmodell im Browser, nach einmaligem ~85-MB-Download komplett offline).
- **Smarter Koran- & Hifz-Planer:** Führe parallele Pläne für Lesen (Tilawah), Auswendiglernen (Hifz) und Wiederholung (Muraja'ah) nach Juz, Hizb, Sure oder Seiten — inkl. 1-Klick **„Im Plan erreicht“** direkt beim Lesen, **Nachhol-Übersicht (Catch-Up Hub)** und Strategien bei Rückstand.
- **Notizbuch streng in Koran-Reihenfolge:** Sammle ähnliche Verse in farbcodierten Kategorien, Untergruppen und mit eigenen Eselsbrücken — automatisch immer in der echten Reihenfolge des Korans.
- **Hifz-Lernmodus, Quiz & Wort-für-Wort-Vergleich:** Lass dir feine Unterschiede zwischen ähnlichen Versen oder verschiedenen Lesarten farblich hervorheben und trainiere im Quiz-Modus mit Auswertung und Tages-Streak.
- **100 % privat, kostenlos & Local-First:** Keine Werbung, keine Tracking-Cookies und **kein Konto nötig**. Alles bleibt lokal in deinem Browser (IndexedDB), mit optionalem **Google-Login Cloud-Sync** (über Supabase) und manuellem JSON-Backup.

---

## Installation & Nutzung (Handy & PC)

Öffne einfach den Tathbit-Web-Link auf deinem Gerät — Tathbit startet sofort und lässt sich wie eine native App installieren:

- **iPhone / iPad:** Link in **Safari** öffnen → **Teilen-Symbol** → **„Zum Home-Bildschirm“**.
- **Android:** Link in **Chrome** öffnen → Menü (**⋮**) → **„App installieren“**.
- **PC-Desktop-App (Windows / Mac):** Link in **Chrome** oder **Edge** öffnen → rechts in der Adressleiste auf das **Installations-Symbol** klicken.

Nach dem ersten Öffnen funktioniert Tathbit **komplett offline** — auch im Flugmodus.

---

## Optionaler Cloud-Sync (PC ↔ Handy) & JSON-Backup

- **Mit Google anmelden (Optional):** Öffne **Mein Bereich** oder **Backup & Einstellungen** und klicke auf **Mit Google anmelden** (nur normaler Login, kein Google-Drive-Zugriff). Notizbuch, Highlights, Planer und Einstellungen werden automatisch geräteübergreifend synchronisiert. Du kannst dich jederzeit abmelden oder alle Cloud-Daten samt Konto mit einem Klick dauerhaft löschen (DSGVO).
- **Manuelles JSON-Backup:** Exportiere unter **Backup & Einstellungen** jederzeit eine `.json`-Datei und importiere sie (Zusammenführen oder Ersetzen) auf jedem Gerät komplett ohne Konto.

---

<details>
<summary><strong>Für Entwickler & Self-Hosting (Cloudflare Pages + Supabase)</strong></summary>

### Lokale Entwicklung
```bash
npm install
cp .env.example .env.local
npm run dev
npm test
npm run build
```

### Deployment auf Cloudflare Pages
1. Repository in **Cloudflare Dashboard → Workers & Pages → Create → Pages** verbinden.
2. **Build command:** `npm run build` · **Build output directory:** `dist`.
3. Optionale Umgebungsvariablen unter **Settings → Environment variables** setzen:
   - `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` (für optionalen Google-Login Cloud-Sync)
   - `VITE_CF_ANALYTICS_TOKEN` (für cookie-freies Cloudflare Web Analytics)
4. [`supabase/schema.sql`](./supabase/schema.sql) einmal im Supabase SQL Editor ausführen und unter **Authentication → Providers** den **Google**-Provider aktivieren.
5. Impressum-Daten (`ihr-impressum.de`) & PayPal-Link in [`src/config/legal.ts`](./src/config/legal.ts) eintragen und für den Livegang in [`public/robots.txt`](./public/robots.txt) `Disallow: /` auf `Allow: /` umstellen.

### Quellenangaben
- **8 offizielle Riwayat-Texte:** Geprüfte Datensätze des King Fahd Glorious Quran Printing Complex (KFGQPC) — niemals KI-generiert oder verändert.
- **Madani-604-Seiten-, Juz- & Hizb-Metadaten:** Tanzil `quran-data.xml` & Quran.com 15-Zeilen-Madani-Referenz.

</details>
