<div align="center">

[English](../../README.md) · [العربية](../../README.ar.md) · [Deutsch](../../README.de.md) · [Français](./README.fr.md) · [Español](./README.es.md) · [Italiano](./README.it.md) · [Nederlands](./README.nl.md) · [Türkçe](./README.tr.md) · [Русский](./README.ru.md) · [Українська](./README.uk.md) · **Bosanski** · [Indonesia](./README.id.md) · [Melayu](./README.ms.md) · [中文](./README.zh.md) · [اردو](./README.ur.md) · [বাংলা](./README.bn.md) · [فارسی](./README.fa.md)

# Tathbit · تثبيت

**Vaša privatna offline aplikacija za prikupljanje, poređenje i učenje sličnih kur'anskih ajeta (*Mutešabihat*) kroz 8 rivajeta.**

</div>

---

## Šta Tathbit može

- **Svih 8 vjerodostojnih rivajeta offline:** Hafs, Verš, Kalun, Šu'be, Ed-Duri, Es-Susi, El-Bezzi i Kunbul — uz zvanične Uthmani i marokanski Muhammadi fontove te Medinski mushaf (604 stranice), Džuz i Hizb.
- **17 jezika interfejsa:** English, العربية, Deutsch, Français, Español, Italiano, Nederlands, Türkçe, Русский, Українська, Bosanski, Bahasa Indonesia, Bahasa Melayu, 中文, اردو, বাংলা i فارسی.
- **Pouzdana pretraga (bez i sa hareketima):** Pišite bez hareketa (ili latinicom / magribskim brojevima poput `ghafur`, `3alim`, `5alid`) ili pretražujte s tačnim hareketima.
- **Bilježnica po redoslijedu Kur'ana:** Kategorije u bojama, podgrupe i lične bilješke — ajeti su uvijek poredani po stvarnom redoslijedu Kur'ana.
- **Hifz režim učenja i kviz:** Sakrijte sure, stranice, Džuz/Hizb ili cijeli ajet (uz opciju prve riječi) i vježbajte uz statistiku i dnevne nizove.
- **Poređenje riječ po riječ i između rivajeta:** Jasno označava razlike između sličnih ajeta ili različitih rivajeta.
- **100% privatno, besplatno i offline:** Bez reklama, bez praćenja, bez obaveznog računa.
- **15-redni Mushaf, Tok teksta, Papirni mod i Fokus preko cijelog ekrana:** Čitajte u tačnom 604-straničnom Medinskom Mushafu ili kontinuiranom toku za svih 8 rivajeta — sa skrivanjem riječi za hifz (`+ Početak`, `+ Riječ`, `+ Ajet`).
- **Pametni Planer učenja i hifza (sinhronizovan):** Paralelni planovi za hatmu, hifz i ponavljanje po džuzu, hizbu, suri ili stranicama, označavanje napretka iz bilo kojeg ajeta i objedinjena lista za nadoknadu.

- **Opcionalno glasovno otkrivanje (Hifz naglas):** Dostupno isključivo u **Flow** prikazu kada je **Hifz** aktivan (dugme mikrofona uz `+ Riječ` / `+ Ajet`) — uči naglas i skrivene riječi se automatski otkrivaju. U **Postavkama → Glasovno otkrivanje** biraj između **Brzi Online** (Web Speech API, u realnom vremenu, potreban internet) i **Offline Kur’an AI** (100% lokalni Whisper model nakon jednokratnog preuzimanja ~85 MB).
---

## Opcija A — Telefon (iPhone i Android) + PC Desktop Aplikacija (Preporučeno · ~2 minute · Besplatno)

### Korak 1: Napravite svoju kopiju
1. Napravite besplatan račun na [github.com](https://github.com).
2. Kliknite **Fork** gore desno, zatim **Create fork**.

### Korak 2: Uključite svoj lični link aplikacije
1. U svojoj kopiji otvorite **Settings** → **Pages**.
2. Pod **Source** odaberite **„GitHub Actions“**.
3. Otvorite **Actions** gore; ako **Deploy Tathbit to GitHub Pages** nije pokrenut automatski, otvorite ga i kliknite **Run workflow**.
4. Sačekajte 1–2 minute do zelene kvačice — vaš lični link (npr. `https://VASE-IME.github.io/tathbit/`) je spreman.

### Korak 3: Instalirajte Tathbit kao aplikaciju
- **iPhone / iPad:** Otvorite u **Safariju** → **Podijeli** → **„Dodaj na početni ekran“**.
- **Android:** Otvorite u **Chromeu** → meni (**⋮**) → **„Instaliraj aplikaciju“**.
- **PC Desktop aplikacija (Windows / Mac):** Otvorite u **Chromeu** ili **Edgeu** → kliknite ikonu **Instaliraj** u adresnoj traci.

---

## Opcija B — Samo PC Offline Desktop Aplikacija (Direktno preuzimanje, bez GitHub Pages)

1. Kliknite **Releases** desno i preuzmite **`Tathbit-PC-Offline.zip`**.
2. Raspakujte arhivu na računar.
3. Dvaput kliknite datoteku za pokretanje:
   - **Windows:** `Start-Tathbit-Windows.bat` *(otvara Tathbit direktno u posebnom Desktop App prozoru)* — opcionalno: **`Create-Desktop-Shortcut-Windows.bat`** dodaje ikonu na Desktop.
   - **Mac:** `Start-Tathbit-Mac.command` *(prvi put: desni klik → Otvori)*.

---

## Sinhronizacija između PC-a i telefona (Opcionalno · ~30 sekundi)

1. U Tathbitu otvorite **Sigurnosna kopija i postavke** → **„1. Kreiraj GitHub token“**.
2. Na GitHubu kliknite **„Generate token“** i kopirajte kod.
3. Zalijepite kod u Tathbit → **Poveži i sinhronizuj**.
4. **Dodajte telefon:** Otvorite **QR uparivanje** na PC-u i skenirajte kod telefonom.

> **Ugrađena zaštita:** **Historija verzija** (vraćanje jednim klikom) i **ručni JSON backup** u bilo kojem trenutku bez GitHuba.

---

### Ažuriranje vašeg GitHub forka (Sync fork u 1 klik)
Kada izađe nova verzija, Tathbit prikazuje obavještenje u aplikaciji (i pod **Sigurnosna kopija i postavke → Verzija i ažuriranja**):
1. Otvorite svoj fork na GitHubu i kliknite **Sync fork → Update branch**.
2. GitHub Actions automatski ažurira vašu aplikaciju za ~60 sekundi *(vaše bilješke i planovi ostaju sačuvani)*.

<details>
<summary><strong>Za programere (Lokalno pokretanje i kur'anski izvori)</strong></summary>

```bash
npm install
npm run dev
npm run build
npm test
```

Zvanični kur'anski tekstovi i fontovi: **King Fahd Glorious Quran Printing Complex (KFGQPC, Medina)** za 8 rivajeta, **Mushaf Al-Muhammadi** font (Fondacija Mohammed VI) i Medinski 604-stranični metapodaci od **Tanzil**.

</details>
