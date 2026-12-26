<div align="center">

[English](../../README.md) · [العربية](../../README.ar.md) · [Deutsch](../../README.de.md) · [Français](./README.fr.md) · [Español](./README.es.md) · [Italiano](./README.it.md) · [Nederlands](./README.nl.md) · [Türkçe](./README.tr.md) · [Русский](./README.ru.md) · [Українська](./README.uk.md) · [Bosanski](./README.bs.md) · **Indonesia** · [Melayu](./README.ms.md) · [中文](./README.zh.md) · [اردو](./README.ur.md) · [বাংলা](./README.bn.md) · [فارسی](./README.fa.md)

# Tathbit · تثبيت

**Aplikasi pribadi dan offline untuk mengumpulkan, membandingkan, dan menghafal ayat-ayat Al-Qur'an yang mirip (*Mutasyabihat*) dalam 8 Riwayat.**

</div>

---

## Fitur Utama Tathbit

- **8 Riwayat Autentik Offline:** Hafs, Warsh, Qalun, Shu'bah, Al-Duri, As-Susi, Al-Bazzi, dan Qunbul — dilengkapi font resmi Uthmani & Muhammadi Maroko serta referensi Mushaf Madinah 604 halaman, Juz, dan Hizb.
- **17 Bahasa Antarmuka:** English, العربية, Deutsch, Français, Español, Italiano, Nederlands, Türkçe, Русский, Українська, Bosanski, Bahasa Indonesia, Bahasa Melayu, 中文, اردو, বাংলা, dan فارسی.
- **Pencarian Akurat (Tanpa & Dengan Harakat):** Ketik tanpa harakat (atau huruf Latin / angka Maghrib seperti `ghafur`, `3alim`, `5alid`) maupun dengan harakat lengkap — semua ayat muncul urut sesuai Al-Qur'an.
- **Buku Catatan Berurutan Sesuai Al-Qur'an:** Kelompokkan ayat ke kategori berwarna, subgrup, dan catatan pribadi yang selalu tersusun rapi sesuai urutan surat & ayat.
- **Mode Belajar Hifz & Kuis:** Sembunyikan nama surat, halaman, Juz/Hizb, atau seluruh ayat (opsional tampilkan kata pertama) serta latih hafalan dengan riwayat sesi dan streak harian.
- **Perbandingan Kata demi Kata & Antar-Riwayat:** Menyoroti perbedaan halus antar ayat mirip maupun antar riwayat secara otomatis.
- **100% Pribadi, Gratis & Offline:** Tanpa iklan, tanpa pelacakan, tanpa wajib akun.
- **Mushaf 15 Baris, Mode Aliran, Mode Kertas & Mode Fokus Layar Penuh:** Baca dalam tata letak Madinah 604 halaman (Hafs V1/V4 Tajwid, Warsh/Qalun/Shu'bah/Duri) atau aliran teks untuk 8 riwayat — dengan sembunyi Hifz per kata (`+ Awal Ayat`, `+ Kata`, `+ Ayat`).
- **Perencana Tilawah & Hifz Cerdas (Tersinkronisasi):** Jalankan target tilawah, hafalan, dan muraja’ah secara paralel berdasarkan Juz, Hizb, Surah, atau halaman, tandai progres langsung dari ayat mana saja, plus daftar susulan terpadu.

- **Buka dengan Suara Opsional (Setoran Hifz Otomatis):** Hanya tampil di mode **Aliran (Flow)** saat **Hifz** aktif (tombol mikrofon di samping `+ Kata` / `+ Ayat`) — baca dengan suara keras agar kata tersembunyi terbuka otomatis. Di **Cadangan & Pengaturan → Buka dengan Suara**, pilih **Cepat Online** (Web Speech API, real-time, butuh internet) atau **AI Al-Qur’an Offline** (model Whisper 100% lokal setelah sekali unduh ~85 MB).
---

## Opsi A — HP (iPhone & Android) + Aplikasi Desktop PC (Direkomendasikan · ~2 Menit · Gratis)

### Langkah 1: Buat salinan pribadi Anda
1. Buat akun gratis di [github.com](https://github.com).
2. Klik **Fork** di kanan atas halaman ini, lalu klik **Create fork**.

### Langkah 2: Aktifkan tautan aplikasi pribadi
1. Di salinan Anda, buka **Settings** → **Pages**.
2. Pada bagian **Source**, pilih **«GitHub Actions»**.
3. Buka tab **Actions** di atas; jika **Deploy Tathbit to GitHub Pages** belum berjalan otomatis, buka lalu klik **Run workflow**.
4. Tunggu 1–2 menit hingga tanda centang hijau muncul — tautan pribadi Anda (mis. `https://NAMA-ANDA.github.io/tathbit/`) siap digunakan!

### Langkah 3: Pasang Tathbit seperti Aplikasi
- **iPhone / iPad:** Buka di **Safari** → tombol **Bagikan** → **«Tambahkan ke Layar Utama»**.
- **Android:** Buka di **Chrome** → menu (**⋮**) → **«Instal aplikasi»**.
- **Aplikasi Desktop PC (Windows / Mac):** Buka di **Chrome** atau **Edge** → klik ikon **Instal** di bilah alamat untuk menjadikannya aplikasi desktop mandiri.

---

## Opsi B — Aplikasi Desktop PC Offline (Unduh Langsung, Tanpa GitHub Pages)

1. Klik **Releases** di sebelah kanan lalu unduh **`Tathbit-PC-Offline.zip`**.
2. Ekstrak folder ZIP ke komputer Anda.
3. Klik dua kali file mulai:
   - **Windows:** `Start-Tathbit-Windows.bat` *(langsung membuka Tathbit dalam jendela Aplikasi Desktop terpisah)* — opsional: klik **`Create-Desktop-Shortcut-Windows.bat`** untuk membuat ikon di Desktop.
   - **Mac:** `Start-Tathbit-Mac.command` *(pertama kali: klik kanan → Buka)*.

---

## Sinkronisasi PC & HP (Opsional · ~30 Detik)

1. Di Tathbit buka **Cadangan & Pengaturan** → **«1. Buat Token GitHub»**.
2. Di GitHub klik **«Generate token»** lalu salin kodenya.
3. Tempel kode di Tathbit → **Hubungkan & Sinkronkan**.
4. **Hubungkan HP:** Buka **Pemasangan QR** di PC lalu pindai kode dari HP Anda.

> **Keamanan bawaan:** Dilengkapi **Riwayat Versi** (pulihkan 1 klik) dan **cadangan JSON manual** kapan saja tanpa GitHub.

---

### Memperbarui Fork GitHub Anda (1-Klik Sync fork)
Saat versi baru Tathbit dirilis, pemberitahuan muncul di dalam aplikasi (dan di **Cadangan & Pengaturan → Versi & Pembaruan**):
1. Buka fork Anda di GitHub lalu klik **Sync fork → Update branch**.
2. GitHub Actions membangun ulang aplikasi secara otomatis dalam ~60 detik *(catatan dan rencana Anda tetap aman)*.

<details>
<summary><strong>Untuk Pengembang (Setup Lokal & Sumber Al-Qur'an)</strong></summary>

```bash
npm install
npm run dev
npm run build
npm test
```

Teks dan font Al-Qur'an resmi dari **King Fahd Glorious Quran Printing Complex (KFGQPC, Madinah)** untuk 8 Riwayat, font **Mushaf Al-Muhammadi** (Yayasan Mohammed VI), dan metadata Madani 604 halaman dari **Tanzil**.

</details>
