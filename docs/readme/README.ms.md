<div align="center">

[English](../../README.md) · [العربية](../../README.ar.md) · [Deutsch](../../README.de.md) · [Français](./README.fr.md) · [Español](./README.es.md) · [Italiano](./README.it.md) · [Nederlands](./README.nl.md) · [Türkçe](./README.tr.md) · [Русский](./README.ru.md) · [Українська](./README.uk.md) · [Bosanski](./README.bs.md) · [Indonesia](./README.id.md) · **Melayu** · [中文](./README.zh.md) · [اردو](./README.ur.md) · [বাংলা](./README.bn.md) · [فارسی](./README.fa.md)

# Tathbit · تثبيت

**Aplikasi pembelajaran Al-Quran peribadi & luar talian untuk *Mutashabihat*, ulangan Hifz dan perbandingan 8 Riwayat.**

</div>

---

## Kelebihan Tathbit

- **8 Riwayat Sahih Luar Talian:** Hafs, Warsh, Qalun, Shu’bah, Al-Duri, As-Susi, Al-Bazzi dan Qunbul lengkap dengan halaman Madani (1–604), Juz dan Hizb.
- **17 Bahasa Antaramuka** dengan sokongan RTL penuh.
- **Carian Tepat (Tanpa & Dengan Baris):** taip Arab tanpa baris atau huruf Rumi (`ghafur`, `3alim`, `5alid`).
- **Mushaf 15 Baris, Aliran (Flow) & Mod Fokus:** sembunyian Hifz perkataan demi perkataan dan Mod Kertas.
- **Buka dengan Suara Pilihan (Voice Reveal):** hanya dalam mod **Aliran (Flow)** apabila **Hifz** aktif (mikrofon bersebelahan `+ Perkataan` / `+ Ayat`), berjalan masa nyata melalui **Web Speech API** pelayar (tanpa muat turun), dihadkan kepada **halaman aktif** dengan **kursor mula**, **kunci ayat semasa**, pengecaman **Muqatta'at**, dan tukar halaman automatik.
- **Perancang Khatam/Hifz, Buku Nota Susunan Al-Quran, Perbandingan & Kuiz.**
- **100% Peribadi, Percuma & Luar Talian:** tiada iklan, tiada kuki penjejak dan tiada log masuk wajib.

---

## Cara Guna & Pasang (Telefon & PC)

Buka pautan web Tathbit pada peranti anda dan pasang seperti aplikasi:

- **iPhone / iPad:** Buka dalam **Safari** → **Kongsi** → **“Tambah ke Skrin Utama”**.
- **Android:** Buka dalam **Chrome** → menu (**⋮**) → **“Pasang aplikasi”**.
- **PC (Windows / Mac):** Buka dalam **Chrome** atau **Edge** → ikon **Pasang** di bar alamat.

Selepas dibuka, ia berjalan **100% luar talian**.

---

## Penyegerakan Awan Pilihan & Sandaran JSON

- **Log masuk dengan Google (Pilihan):** Segerakkan peranti melalui Supabase (tanpa akses Google Drive). Log keluar atau padam data awan & akaun secara kekal bila-bila masa.
- **Sandaran JSON Luar Talian:** Eksport/import fail `.json` tanpa akaun.

---

<details>
<summary><strong>Untuk Pembangun (Cloudflare Pages + Supabase)</strong></summary>

Bina: `npm install && npm run build` (`dist/`). Pemboleh ubah pilihan: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_CF_ANALYTICS_TOKEN`. Jalankan `supabase/schema.sql` dan kemas kini `src/config/legal.ts`.

</details>
