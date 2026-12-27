<div align="center">

[English](../../README.md) · [العربية](../../README.ar.md) · [Deutsch](../../README.de.md) · [Français](./README.fr.md) · [Español](./README.es.md) · [Italiano](./README.it.md) · [Nederlands](./README.nl.md) · [Türkçe](./README.tr.md) · [Русский](./README.ru.md) · [Українська](./README.uk.md) · **Bosanski** · [Indonesia](./README.id.md) · [Melayu](./README.ms.md) · [中文](./README.zh.md) · [اردو](./README.ur.md) · [বাংলা](./README.bn.md) · [فارسی](./README.fa.md)

# Tathbit · تثبيت

**Tvoja privatna offline aplikacija za sakupljanje, poređenje i učenje sličnih ajeta Kur’ana (*Mutešabihat*) u 8 rivajeta.**

</div>

---

## Šta Tathbit nudi

- **Svih 8 autentičnih rivajeta offline:** Hafs, Verš, Kalun, Šu’be, Duri, Susi, Bezzi i Kunbul — 604 stranice, džuzovi i hizbovi.
- **17 jezika interfejsa** uz potpunu RTL podršku.
- **Pouzdan pregled i pretraga:** bez hareketa ili s hareketima, te latinicom (`ghafur`, `3alim`, `5alid`).
- **Mushaf 15 redova, Flow i Fokus režim:** skrivanje riječ po riječ za Hifz i Papirni režim.
- **Opcionalno glasovno otkrivanje (Voice Reveal):** samo u **Flow** prikazu uz aktivan **Hifz** (mikrofon uz `+ Riječ` / `+ Ajet`), u realnom vremenu putem **Web Speech API** preglednika (bez preuzimanja), ograničeno na **aktivnu stranicu** sa **startnim kursorom**, **zaključavanjem ajeta**, prepoznavanjem **Muqatta'at** i automatskim prelaskom na sljedeću stranicu.
- **Pametni planer, Bilježnica po kur’anskom redoslijedu, Poređenje i Kviz.**
- **100% privatno, besplatno i offline:** bez reklama, bez kolačića praćenja i bez obavezne prijave.

---

## Korištenje i instalacija (Telefon i PC)

Otvori Tathbit web link na bilo kojem uređaju i instaliraj kao aplikaciju:

- **iPhone / iPad:** Otvori u **Safariju** → **Dijeli** → **„Dodaj na početni ekran“**.
- **Android:** Otvori u **Chromeu** → meni (**⋮**) → **„Instaliraj aplikaciju“**.
- **PC (Windows / Mac):** Otvori u **Chromeu** ili **Edgeu** → ikona **Instaliraj** u adresnoj traci.

Nakon prvog otvaranja radi **100% offline**.

---

## Opcionalna Cloud sinhronizacija i JSON backup

- **Prijava putem Googlea (opcionalno):** Sinhronizuj uređaje preko Supabasea (bez pristupa Google Driveu). Odjava i trajno brisanje cloud podataka i naloga dostupni su u 1 klik.
- **Offline JSON backup:** Izvoz i uvoz `.json` fajla bez naloga.

---

<details>
<summary><strong>Za programere (Cloudflare Pages + Supabase)</strong></summary>

Build: `npm install && npm run build` (`dist/`). Opcionalne env varijable: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_CF_ANALYTICS_TOKEN`. Pokreni `supabase/schema.sql` i uredi `src/config/legal.ts`.

</details>
