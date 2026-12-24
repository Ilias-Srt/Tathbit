<div align="center">

[English](../../README.md) · [العربية](../../README.ar.md) · [Deutsch](../../README.de.md) · [Français](./README.fr.md) · [Español](./README.es.md) · [Italiano](./README.it.md) · [Nederlands](./README.nl.md) · [Türkçe](./README.tr.md) · [Русский](./README.ru.md) · [Українська](./README.uk.md) · [Bosanski](./README.bs.md) · [Indonesia](./README.id.md) · **Melayu** · [中文](./README.zh.md) · [اردو](./README.ur.md) · [বাংলা](./README.bn.md) · [فارسی](./README.fa.md)

# Tathbit · تثبيت

**Aplikasi peribadi dan luar talian untuk mengumpul, membanding dan menghafaz ayat-ayat Al-Quran yang serupa (*Mutasyabihat*) dalam 8 Riwayat.**

</div>

---

## Kelebihan Tathbit

- **8 Riwayat Sahih Luar Talian:** Hafs, Warsh, Qalun, Shu'bah, Al-Duri, As-Susi, Al-Bazzi dan Qunbul — bersama fon rasmi Uthmani & Muhammadi Maghribi serta rujukan Mushaf Madinah 604 halaman, Juz dan Hizb.
- **17 Bahasa Antaramuka:** English, العربية, Deutsch, Français, Español, Italiano, Nederlands, Türkçe, Русский, Українська, Bosanski, Bahasa Indonesia, Bahasa Melayu, 中文, اردو, বাংলা dan فارسی.
- **Carian Tepat (Tanpa & Dengan Baris):** Taip tanpa baris (atau huruf Latin / angka Maghribi seperti `ghafur`, `3alim`, `5alid`) atau cari dengan baris penuh mengikut susunan Al-Quran.
- **Buku Nota Mengikut Susunan Al-Quran:** Susun ayat dalam kategori berwarna, subkumpulan dan nota peribadi yang sentiasa mengikut tertib surah dan ayat.
- **Mod Ulang Kaji Hifz & Kuiz:** Sembunyikan nama surah, halaman, Juz/Hizb atau seluruh ayat (pilihan tunjuk perkataan pertama) dan berlatih dengan statistik serta rekod harian.
- **Perbandingan Perkataan & Antara Riwayat:** Menyerlahkan perbezaan halus antara ayat serupa atau riwayat berbeza secara automatik.
- **100% Peribadi, Percuma & Luar Talian:** Tiada iklan, tiada penjejakan, tiada akaun wajib.

---

## Pilihan A — Telefon (iPhone & Android) + Aplikasi Desktop PC (Disyorkan · ~2 Minit · Percuma)

### Langkah 1: Cipta salinan anda sendiri
1. Daftar akaun percuma di [github.com](https://github.com).
2. Klik **Fork** di penjuru kanan atas, kemudian klik **Create fork**.

### Langkah 2: Aktifkan pautan aplikasi peribadi anda
1. Dalam salinan anda, buka **Settings** → **Pages**.
2. Di bawah **Source**, pilih **«GitHub Actions»**.
3. Buka tab **Actions** di atas; jika **Deploy Tathbit to GitHub Pages** belum bermula, bukanya dan klik **Run workflow**.
4. Tunggu 1–2 minit sehingga tanda semak hijau muncul bersama pautan anda (cth. `https://NAMA-ANDA.github.io/tathbit/`).

### Langkah 3: Pasang Tathbit sebagai Aplikasi
- **iPhone / iPad:** Buka dalam **Safari** → **Kongsi** → **«Tambah ke Skrin Utama»**.
- **Android:** Buka dalam **Chrome** → menu (**⋮**) → **«Pasang aplikasi»**.
- **Aplikasi Desktop PC (Windows / Mac):** Buka dalam **Chrome** atau **Edge** → klik ikon **Pasang** pada bar alamat.

---

## Pilihan B — Aplikasi Desktop PC Luar Talian (Muat Turun Terus, Tanpa GitHub Pages)

1. Klik **Releases** di sebelah kanan dan muat turun **`Tathbit-PC-Offline.zip`**.
2. Ekstrak folder ZIP ke komputer anda.
3. Klik dua kali fail permulaan:
   - **Windows:** `Start-Tathbit-Windows.bat` *(membuka Tathbit terus dalam tetingkap Aplikasi Desktop tersendiri)* — pilihan: **`Create-Desktop-Shortcut-Windows.bat`** untuk ikon di Desktop.
   - **Mac:** `Start-Tathbit-Mac.command` *(kali pertama: klik kanan → Buka)*.

---

## Penyegerakan PC & Telefon (Pilihan · ~30 Saat)

1. Dalam Tathbit buka **Sandaran & Tetapan** → **«1. Cipta Token GitHub»**.
2. Di GitHub klik **«Generate token»** dan salin kodnya.
3. Tampal kod dalam Tathbit → **Sambung & Segerak**.
4. **Tambah telefon anda:** Buka **Padanan QR** pada PC dan imbas kod menggunakan telefon.

> **Perlindungan terbina:** Termasuk **Sejarah Versi** (pulih 1 klik) dan **sandaran JSON manual** pada bila-bila masa tanpa GitHub.

---

<details>
<summary><strong>Untuk Pembangun (Persediaan Tempatan & Sumber Al-Quran)</strong></summary>

```bash
npm install
npm run dev
npm run build
npm test
```

Teks dan fon rasmi Al-Quran daripada **King Fahd Glorious Quran Printing Complex (KFGQPC, Madinah)** untuk 8 Riwayat, fon **Mushaf Al-Muhammadi** (Yayasan Mohammed VI) dan metadata Madani 604 halaman daripada **Tanzil**.

</details>
