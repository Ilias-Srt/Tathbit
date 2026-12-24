<div align="center">

[English](../../README.md) · [العربية](../../README.ar.md) · [Deutsch](../../README.de.md) · [Français](./README.fr.md) · [Español](./README.es.md) · [Italiano](./README.it.md) · **Nederlands** · [Türkçe](./README.tr.md) · [Русский](./README.ru.md) · [Українська](./README.uk.md) · [Bosanski](./README.bs.md) · [Indonesia](./README.id.md) · [Melayu](./README.ms.md) · [中文](./README.zh.md) · [اردو](./README.ur.md) · [বাংলা](./README.bn.md) · [فارسی](./README.fa.md)

# Tathbit · تثبيت

**Jouw privé, offline studie-app voor het verzamelen, vergelijken en memoriseren van vergelijkbare Koranverzen (*Mutashabihat*) in 8 Riwayat.**

</div>

---

## Wat Tathbit kan

- **Alle 8 authentieke Riwayat offline:** Hafs, Warsh, Qalun, Shu'bah, Al-Duri, As-Susi, Al-Bazzi en Qunbul — met officiële Uthmani- en Marokkaanse Muhammadi-lettertypen plus Madani 604-pagina-, Juz- en Hizb-verwijzingen.
- **17 talen in de interface:** English, العربية, Deutsch, Français, Español, Italiano, Nederlands, Türkçe, Русский, Українська, Bosanski, Bahasa Indonesia, Bahasa Melayu, 中文, اردو, বাংলা en فارسی.
- **Betrouwbaar zoeken (zonder & met Tashkeel):** Typ zonder klinkers (of met Latijnse letters / Maghreb-cijfers zoals `ghafur`, `3alim`, `5alid`) of zoek exact met klinkers.
- **Notitieboek in Koranvolgorde:** Orden verzen met kleurcategorieën, subgroepen en eigen geheugensteuntjes, altijd in echte Koranvolgorde.
- **Hifz-studiemodus & Quiz:** Verberg soera's, pagina's, Juz/Hizb of hele verzen (optioneel met eerste woord) en oefen met sessies en dagelijkse reeksen.
- **Woord-voor-woord- & Riwayat-vergelijking:** Markeer subtiele verschillen tussen verzen of leeswijzen direct in kleur.
- **100% privé, gratis & offline:** Geen advertenties, geen tracking, geen account nodig.

---

## Optie A — Telefoon (iPhone & Android) + PC Desktop-app (Aanbevolen · ~2 minuten · Gratis)

### Stap 1: Maak je eigen kopie
1. Maak een gratis account aan op [github.com](https://github.com).
2. Klik rechtsboven op **Fork** en daarna op **Create fork**.

### Stap 2: Schakel je persoonlijke app-link in
1. Ga in je eigen kopie naar **Settings** → **Pages**.
2. Kies onder **Source** voor **„GitHub Actions“**.
3. Open **Actions** bovenaan; als **Deploy Tathbit to GitHub Pages** nog niet draait, open deze en klik op **Run workflow**.
4. Wacht 1–2 minuten op het groene vinkje — je persoonlijke link (bijv. `https://JOUW-NAAM.github.io/tathbit/`) staat klaar.

### Stap 3: Installeer Tathbit als app
- **iPhone / iPad:** Open in **Safari** → **Delen** → **„Zet op beginscherm“**.
- **Android:** Open in **Chrome** → menu (**⋮**) → **„App installeren“**.
- **PC Desktop-app (Windows / Mac):** Open in **Chrome** of **Edge** → klik op het **Installeren**-icoon rechts in de adresbalk.

---

## Optie B — Offline PC Desktop-app (Direct downloaden, zonder GitHub Pages)

1. Klik rechts op **Releases** en download **`Tathbit-PC-Offline.zip`**.
2. Pak het bestand uit op je computer.
3. Dubbelklik om te starten:
   - **Windows:** `Start-Tathbit-Windows.bat` *(opent Tathbit direct als zelfstandige Desktop-app)* — optioneel: **`Create-Desktop-Shortcut-Windows.bat`** voor een snelkoppeling op het bureaublad.
   - **Mac:** `Start-Tathbit-Mac.command` *(eerste keer: rechtsklik → Open)*.

---

## Synchroniseren tussen PC & Telefoon (Optioneel · ~30 seconden)

1. Open in Tathbit **Back-up & instellingen** → **„1. GitHub-token maken“**.
2. Klik op GitHub op **„Generate token“** en kopieer de code.
3. Plak de code in Tathbit → **Verbinden & synchroniseren**.
4. **Tweede apparaat koppelen:** Klik op **QR-koppeling** op je PC en scan de QR-code met je telefoon.

> **Ingebouwde veiligheid:** **Versiegeschiedenis** (met 1 klik herstellen) en **handmatige JSON-back-up** op elk moment zonder GitHub.

---

<details>
<summary><strong>Voor ontwikkelaars (Lokale setup & Koranbronnen)</strong></summary>

```bash
npm install
npm run dev
npm run build
npm test
```

Officiële Koranteksten en lettertypen van **King Fahd Glorious Quran Printing Complex (KFGQPC, Medina)** voor 8 Riwayat, **Mushaf Al-Muhammadi** (Mohammed VI Foundation) en Madani 604-pagina-metadata van **Tanzil**.

</details>
