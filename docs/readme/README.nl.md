<div align="center">

[English](../../README.md) · [العربية](../../README.ar.md) · [Deutsch](../../README.de.md) · [Français](./README.fr.md) · [Español](./README.es.md) · [Italiano](./README.it.md) · **Nederlands** · [Türkçe](./README.tr.md) · [Русский](./README.ru.md) · [Українська](./README.uk.md) · [Bosanski](./README.bs.md) · [Indonesia](./README.id.md) · [Melayu](./README.ms.md) · [中文](./README.zh.md) · [اردو](./README.ur.md) · [বাংলা](./README.bn.md) · [فارسی](./README.fa.md)

# Tathbit · تثبيت

**Jouw privé, offline-first studie-app voor Koran-*Mutashabihat*, Hifz-herhaling en Riwayat-vergelijking.**

</div>

---

## Wat Tathbit kan

- **Alle 8 authentieke Riwayat offline:** Hafs, Warsh, Qalun, Shu’bah, Al-Duri, As-Susi, Al-Bazzi en Qunbul met Madani-pagina’s (1–604), Juz en Hizb.
- **17 talen:** volledige LTR- en RTL-ondersteuning.
- **Betrouwbaar zoeken (met & zonder Tashkeel):** Arabisch zonder klinkers of Latijns/Maghreb (`ghafur`, `3alim`, `5alid`).
- **15-regels Mushaf, Doorlopend & Focusmodus:** 604 pagina’s of doorlopende tekst met woord-voor-woord Hifz en Papiermodus.
- **Optionele Spraak-onthulling (Voice Reveal):** alleen in **Doorlopend (Flow)** met **Hifz** actief (microfoon naast `+ Woord` / `+ Vers`), realtime via de **Web Speech API** van je browser (zonder download), strikt beperkt tot de **huidige pagina** met **startcursor**, **Same-Ayah-vergrendeling**, **Muqatta'at**-herkenning en automatisch omslaan.
- **Slimme Koran- & Hifz-planner, Notitieboek op Koranvolgorde, Vergelijking & Quiz.**
- **100% privé, gratis & offline:** geen advertenties, geen trackingcookies en geen account verplicht.

---

## Tathbit gebruiken en installeren (Telefoon & PC)

Open de Tathbit-weblink op elk apparaat en installeer als app:

- **iPhone / iPad:** Open in **Safari** → **Deel** → **“Zet op beginscherm”**.
- **Android:** Open in **Chrome** → menu (**⋮**) → **“App installeren”**.
- **PC (Windows / Mac):** Open in **Chrome** of **Edge** → klik op het **Installeren**-icoon in de adresbalk.

Daarna werkt Tathbit **100% offline**.

---

## Optionele Cloud Sync & JSON-back-up

- **Inloggen met Google (optioneel):** Synchroniseer via Supabase (geen toegang tot Google Drive) tussen pc en telefoon. Uitloggen of alle cloudgegevens + account definitief verwijderen kan altijd met 1 klik.
- **Offline JSON-back-up:** Exporteer/importeer `.json` zonder account.

---

<details>
<summary><strong>Voor ontwikkelaars (Cloudflare Pages + Supabase)</strong></summary>

Build: `npm install && npm run build` (`dist/`). Optionele env-vars: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_CF_ANALYTICS_TOKEN`. Voer `supabase/schema.sql` uit en vul `src/config/legal.ts` in.

</details>
