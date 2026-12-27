<div align="center">

[English](../../README.md) · [العربية](../../README.ar.md) · [Deutsch](../../README.de.md) · [Français](./README.fr.md) · [Español](./README.es.md) · [Italiano](./README.it.md) · [Nederlands](./README.nl.md) · [Türkçe](./README.tr.md) · [Русский](./README.ru.md) · [Українська](./README.uk.md) · [Bosanski](./README.bs.md) · **Indonesia** · [Melayu](./README.ms.md) · [中文](./README.zh.md) · [اردو](./README.ur.md) · [বাংলা](./README.bn.md) · [فارسی](./README.fa.md)

# Tathbit · تثبيت

**Aplikasi belajar Al-Qur’an privat & offline untuk *Mutashabihat* (ayat serupa), muroja’ah Hifz, dan perbandingan 8 Riwayat.**

</div>

---

## Fitur Utama Tathbit

- **8 Riwayat Autentik Offline:** Hafs, Warsh, Qalun, Shu’bah, Al-Duri, As-Susi, Al-Bazzi, dan Qunbul dengan halaman Madani (1–604), Juz, dan Hizb.
- **17 Bahasa Antarmuka** dengan dukungan RTL penuh.
- **Pencarian Akurat (Dengan & Tanpa Harakat):** ketik Arab tanpa harakat atau huruf Latin (`ghafur`, `3alim`, `5alid`).
- **Mushaf 15 Baris, Aliran (Flow) & Mode Fokus:** sembunyikan kata per kata untuk Hifz dan Mode Kertas.
- **Buka dengan Suara Opsional (Voice Reveal):** hanya di mode **Aliran (Flow)** saat **Hifz** aktif (mikrofon di samping `+ Kata` / `+ Ayat`), bekerja real-time lewat **Web Speech API** browser (tanpa unduhan), terbatas pada **halaman aktif** dengan **kursor mulai**, **kunci ayat aktif**, pengenalan **Muqatta'at**, dan pindah halaman otomatis.
- **Perencana Khatam/Hifz, Buku Catatan Urutan Al-Qur’an, Perbandingan & Kuis.**
- **100% Privat, Gratis & Offline:** tanpa iklan, tanpa cookie pelacak, dan tanpa wajib login.

---

## Cara Memakai & Memasang (HP & PC)

Cukup buka tautan web Tathbit di perangkat Anda dan pasang seperti aplikasi:

- **iPhone / iPad:** Buka di **Safari** → **Bagikan** → **“Tambahkan ke Layar Utama”**.
- **Android:** Buka di **Chrome** → menu (**⋮**) → **“Instal aplikasi”**.
- **PC (Windows / Mac):** Buka di **Chrome** atau **Edge** → klik ikon **Instal** di bilah alamat.

Setelah dibuka, Tathbit bekerja **100% offline**.

---

## Sinkronisasi Cloud Opsional & Cadangan JSON

- **Masuk dengan Google (Opsional):** Sinkronkan perangkat lewat Supabase (tanpa akses Google Drive). Keluar atau hapus permanen data cloud & akun kapan saja dalam 1 klik.
- **Cadangan JSON Offline:** Ekspor/impor file `.json` tanpa akun.

---

<details>
<summary><strong>Untuk Pengembang (Cloudflare Pages + Supabase)</strong></summary>

Build: `npm install && npm run build` (`dist/`). Env opsional: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_CF_ANALYTICS_TOKEN`. Jalankan `supabase/schema.sql` dan lengkapi `src/config/legal.ts`.

</details>
