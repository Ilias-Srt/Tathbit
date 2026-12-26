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
- **Optional Voice Reveal (Hands-Free Hifz Recitation):** Available exclusively in **Flow** mode when **Hifz** is active (microphone button right next to `+ Word` / `+ Verse`). Strictly scoped to the **active page** with a clear **Start Cursor** (tap any word to jump there, or start mid-page with smart first-phrase detection) and **Same-Ayah-Locking** (prevents accidental jumps on repeated phrases like the Basmala). Switch anytime under **Backup & Settings → Voice Reveal** between **Fast Online** (Web Speech API, real-time, requires internet) and **Offline Quran AI** (100% local on-device Quran Whisper ONNX model, works offline after a one-time ~85 MB download).
- **Smart Multi-Track Quran & Hifz Planner:** Run parallel plans for Reading (Tilawah), Memorization (Hifz), and Revision (Muraja'ah) by Juz, Hizb, Surah, or Pages — with bi-directional pace calculation, 1-click **"Reached in Plan"** from any verse, a **Unified Smart Catch-Up Hub**, and behind-schedule recovery strategies.
- **Structured Notebook in Quran Order:** Organize similar verses into color-coded categories, subgroups, and personal memory notes — always sorted strictly in true Quran order (`Surah`, `Ayah`).
- **Hifz Study Mode, Quiz & Word-by-Word Comparison:** Highlight exact differences between similar verses or compare multiple Riwayat side by side, and practice with interactive quiz sessions and daily streaks.
- **100% Private, Free & Offline-First:** No ads, no cookie tracking, and **no login required**. Everything stays locally in your browser (IndexedDB), with optional **Google Sign-In Cloud Sync** (via Supabase) and portable JSON export/import.

---

## How to Use & Install Tathbit (Phone & PC)

Simply open the Tathbit web app link on any device — it works immediately and can be installed like a native app:

- **iPhone / iPad:** Open in **Safari** → tap **Share** → **"Add to Home Screen"**.
- **Android:** Open in **Chrome** → tap menu (**⋮**) → **"Install app"** (or **"Add to Home screen"**).
- **PC Desktop App (Windows / Mac):** Open in **Chrome** or **Edge** → click the **Install** icon on the right side of the address bar.

Once opened, Tathbit works **100% offline** — even in airplane mode.

---

## Optional Cloud Sync (PC ↔ Phone) & Manual Backup

- **Sign in with Google (Optional):** Open **Personal Space** or **Backup & Settings** and click **Sign in with Google** (uses standard authentication only — no Google Drive access). Your categories, verses, notes, highlights, planner tracks, and preferences sync automatically across devices with conflict-free smart merge. You can sign out or permanently delete all cloud data & your account in one click anytime.
- **Offline JSON Backup:** Under **Backup & Settings**, export your notebook to a `.json` file anytime and import it (Merge or Replace) on any other device without any account.

---

<details>
<summary><strong>For Developers & Self-Hosting (Cloudflare Pages + Supabase)</strong></summary>

### Local Development
```bash
npm install
cp .env.example .env.local
npm run dev
npm test
npm run build
```

### Deploying to Cloudflare Pages
1. Connect your repository in **Cloudflare Dashboard → Workers & Pages → Create → Pages**.
2. Set **Build command:** `npm run build` and **Build output directory:** `dist`.
3. Add optional environment variables under **Settings → Environment variables**:
   - `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` (for optional Google Sign-In cloud sync)
   - `VITE_CF_ANALYTICS_TOKEN` (for cookie-free Cloudflare Web Analytics)
4. Run [`supabase/schema.sql`](./supabase/schema.sql) once in Supabase SQL Editor and enable the **Google** provider under **Authentication → Providers**.
5. Fill in your legal imprint & PayPal settings in [`src/config/legal.ts`](./src/config/legal.ts) and switch [`public/robots.txt`](./public/robots.txt) from `Disallow: /` to `Allow: /` when going live.

### Quran Text & Metadata Sources
- **8 Official Riwayat Texts:** King Fahd Glorious Quran Printing Complex (KFGQPC) verified datasets (Hafs, Warsh, Qalun, Shu'bah, Al-Duri, As-Susi, Al-Bazzi, Qunbul) — never AI-generated or modified.
- **Madani 604-Page, Juz & Hizb Metadata:** Tanzil `quran-data.xml` & Quran.com Madani 15-line Mushaf mappings.

</details>
