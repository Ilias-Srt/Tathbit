<div align="center">

**English** · [العربية](./README.ar.md) · [Deutsch](./README.de.md) · [Français](./docs/readme/README.fr.md) · [Español](./docs/readme/README.es.md) · [Italiano](./docs/readme/README.it.md) · [Nederlands](./docs/readme/README.nl.md) · [Türkçe](./docs/readme/README.tr.md) · [Русский](./docs/readme/README.ru.md) · [Українська](./docs/readme/README.uk.md) · [Bosanski](./docs/readme/README.bs.md) · [Indonesia](./docs/readme/README.id.md) · [Melayu](./docs/readme/README.ms.md) · [中文](./docs/readme/README.zh.md) · [اردو](./docs/readme/README.ur.md) · [বাংলা](./docs/readme/README.bn.md) · [فارسی](./docs/readme/README.fa.md)

# Tathbit · تثبيت

**Your private, offline-first study app for Quran *Mutashabihat* (similar verses), Hifz review, and Riwayat comparison.**

</div>

---

## What Tathbit Can Do

- **All 8 Authentic Riwayat Offline:** Hafs, Warsh, Qalun, Shu'bah, Al-Duri, As-Susi, Al-Bazzi, and Qunbul — with official Uthmani & Moroccan Muhammadi Mushaf fonts and Madani 604-page, Juz, and Hizb references.
- **17 Interface Languages:** English, العربية, Deutsch, Français, Español, Italiano, Nederlands, Türkçe, Русский, Українська, Bosanski, Bahasa Indonesia, Bahasa Melayu, 中文, اردو, বাংলা, and فارسی (with full RTL layout support).
- **Reliable Search (Without & With Tashkeel):** Type naturally without vowel marks (or using Latin letters / Maghreb digits like `ghafur`, `3alim`, `5alid`), or search exact vowel endings — every matching verse is found in Quran order.
- **Interactive 15-Line Mushaf, Seamless Flow & Full-Screen Focus Mode:** Read in exact 604-page 15-line Madani layouts (Hafs V1, Hafs V4 Tajweed with color toggle, Warsh/Qalun/Shu'bah/Duri) or seamless continuous Flow across all 8 Riwayat — with zero-layout-shift word-level Hifz hiding (`+ Opening`, `+ Word`, `+ Verse`), persistent hiding across pages, global **Paper Mode**, and 1-click Full-Screen Focus Mode.
- **Optional Voice Reveal (Hands-Free Hifz Recitation):** Available exclusively in **Flow** mode when **Hifz** is active (microphone button right next to `+ Word` / `+ Verse`) — recite aloud and hidden words reveal automatically with fuzzy Uthmani/Warsh alignment and auto-catchup. Switch anytime under **Backup & Settings → Voice Reveal** between **Fast Online** (Web Speech API, real-time, requires internet) and **Offline Quran AI** (100% local on-device Quran Whisper ONNX model, works offline after a one-time ~85 MB download).
- **Smart Multi-Track Quran & Hifz Planner (Synced):** Run parallel plans for Reading (Tilawah), Memorization (Hifz), and Revision (Muraja'ah) by Juz, Hizb, Surah, or Pages — with bi-directional pace calculation, 1-click **"Reached in Plan"** directly from any verse, a **Unified Smart Catch-Up Hub** (always recommending your smallest overdue chunk first), and 4 behind-schedule recovery strategies.
- **Structured Notebook in Quran Order:** Organize similar verses into color-coded categories, subgroups, and personal memory notes. Verses are always sorted strictly in true Quran order (`Surah`, `Ayah`).
- **Hifz Study Mode & Quiz:** Hide verse numbers, pages, Juz/Hizb, or entire verses (with optional first-word hints), and practice with interactive quiz sessions, accuracy tracking, and daily streaks.
- **Word-by-Word & Riwayat Comparison:** Highlight exact differences between similar verses or compare multiple Riwayat side by side.
- **100% Private, Free & Offline:** No ads, no tracking, no account required. All your notes and plans stay privately on your own device (with optional GitHub Gist sync).

---

## Option A — Phone (iPhone & Android) + PC Desktop App (Recommended · ~2 Minutes · Free)

This gives you your own personal app link that installs like a real native app on phones and as a standalone **Desktop App** on Windows & Mac.

### Step 1: Create your own personal copy
1. Create a free account at [github.com](https://github.com) (if you don't have one yet).
2. Click the **Fork** button at the top right of this page, then click **Create fork**.

### Step 2: Turn on your personal app link
1. In your own copy, click **Settings** (top menu) → **Pages** (left menu).
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Click **Actions** (top menu). If **Deploy Tathbit to GitHub Pages** hasn't started automatically yet, open it and click **Run workflow**.
4. Wait about 1–2 minutes until the green checkmark appears. Your personal app link (for example `https://YOUR-NAME.github.io/tathbit/`) is now shown right there!

### Step 3: Install Tathbit as an App
Open your personal link on any device:
- **iPhone / iPad:** Open in **Safari** → tap **Share** → **"Add to Home Screen"**.
- **Android:** Open in **Chrome** → tap menu (**⋮**) → **"Install app"** (or **"Add to Home screen"**).
- **PC Desktop App (Windows / Mac):** Open in **Chrome** or **Edge** → click the **Install** icon on the right side of the address bar. Tathbit installs as a real standalone Desktop App with its own window and Start Menu / Dock / Desktop icon!

Once opened, Tathbit works **completely offline** — even in airplane mode.

### Keeping Your Fork Up to Date (1-Click Sync)
Whenever a new Tathbit version is released, Tathbit shows an optional update notice inside the app (and under **Backup & Settings → App Version & Updates**). To update your personal GitHub Pages copy:
1. Open your fork on GitHub.
2. Click **Sync fork** → **Update branch** (near the top of the file list).
3. GitHub Actions automatically rebuilds your app in ~60 seconds — refresh Tathbit once and you're on the latest version! *(Your private notebook, plans, and settings stay untouched.)*

---

## Option B — PC Offline Desktop App (Direct Download, No GitHub Pages Needed)

If you want to download and run Tathbit directly as a **Desktop App** on Windows or Mac:

1. Click **Releases** on the right side of this page.
2. Download **`Tathbit-PC-Offline.zip`** and extract it anywhere on your PC.
3. Double-click the start file for your computer:
   - **Windows:** `Start-Tathbit-Windows.bat` *(opens Tathbit directly in a clean standalone Desktop App window — no tabs, no address bar, no extra software needed)*
     - *Optional:* Double-click **`Create-Desktop-Shortcut-Windows.bat`** once to place a clickable **Tathbit** icon directly on your Desktop.
   - **Mac:** `Start-Tathbit-Mac.command` *(on first launch, right-click → Open if macOS asks)*

---

## Sync Between PC & Phone (Optional · ~30 Seconds)

Want your categories, notes, and quiz history to stay automatically in sync between your computer and phone — privately, without any third-party server?

Tathbit saves your notebook into a **secret GitHub Gist** (a private note file on your own GitHub account, completely separate from your app copy and visible only to you). To let Tathbit save to that private note, you create a small access key (**GitHub Token**) once:

### How to create your GitHub Token (30 seconds)
1. Open **Backup & Settings** (or **Personal Space**) inside Tathbit and click **"1. Create GitHub Token"**.
2. On the GitHub page that opens:
   - Leave the **Note** (`Tathbit-Sync`) as is.
   - Under **Expiration**, choose **No expiration** (or e.g. *1 year* — you can always create a new token later without losing anything).
   - Under **Select scopes**, **`gist`** is already checked automatically — **do not check anything else!** *(This means Tathbit can only access your private Gist notes — never your code, repositories, or GitHub Actions.)*
   - Scroll down and click **"Generate token"**.
3. Copy the code starting with `ghp_...` right away (GitHub shows it only once).
4. Paste it into Tathbit and click **Connect & Sync** — done! From now on, Tathbit syncs automatically whenever you're online.

### How to connect your 2nd device (Phone or another PC)
Choose whichever is easiest for you:
- **Option 1 — In-App QR Pairing (no typing):** On your PC, open **QR Pairing → Show QR**. On your phone, open **Tathbit** (not the regular phone camera app!) → **Backup & Settings → QR Pairing → Scan QR** → **Open Camera** and scan the QR code on your PC screen.
- **Option 2 — Simply paste or create a token:** Paste the same `ghp_...` code into Tathbit on your phone, **or** simply click **"1. Create GitHub Token"** on your phone to create a second token — Tathbit automatically finds your existing notebook on your GitHub account!

> **Safety net included:**
> - **Built-in Version History:** Shows only previous versions of your private notebook (`tathbit-notebook.json`), never your app or GitHub Actions. Preview any earlier state and restore it with 1 click (Tathbit saves a safety snapshot first).
> - **Manual JSON Backup:** Export or import (Merge / Replace) your entire notebook as a single `.json` file anytime without GitHub.

---

<details>
<summary><strong>For Developers (Local Setup, Build & Quran Data Sources)</strong></summary>

### Local Development
```bash
npm install
npm run dev        # Start local Vite dev server
npm run build      # Type-check and build relative GitHub-Pages-ready dist/
npm run build:exe  # Optional: build single-file release/Tathbit.exe (Windows)
npm test           # Run search, Riwayat, notebook & sync merge tests
```

### Authentic Quran Text, Metadata & Font Sources
All Quranic texts are sourced verbatim from verified open sources and are never AI-generated or altered:
- **8 Riwayat Texts & Official Mushaf Fonts:** King Fahd Glorious Quran Printing Complex (**KFGQPC**, Medina) — Hafs 'an 'Asim (6,236 verses), Warsh 'an Nafi' (6,214), Qalun 'an Nafi' (6,214), Shu'bah 'an 'Asim (6,236), Al-Duri 'an Abi 'Amr (6,217), As-Susi 'an Abi 'Amr (6,217), Al-Bazzi 'an Ibn Kathir (6,220), and Qunbul 'an Ibn Kathir (6,220).
- **Moroccan Mushaf Font:** *Mushaf Al-Muhammadi* font (Mohammed VI Foundation for the Publishing of the Holy Quran), bundled locally.
- **Additional Arabic & UI Fonts:** *Amiri Quran*, *Scheherazade New*, *IBM Plex Sans Arabic*, and *Inter* (all bundled locally).
- **Madani 604-Page, Juz (1–30) & Hizb Quarter (1–60) Metadata:** Standard 15-line Madani Mushaf metadata from **Tanzil** (`quran-data.xml`).

</details>
