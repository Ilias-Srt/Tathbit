<div align="center">

[English](../../README.md) · [العربية](../../README.ar.md) · [Deutsch](../../README.de.md) · [Français](./README.fr.md) · [Español](./README.es.md) · [Italiano](./README.it.md) · [Nederlands](./README.nl.md) · **Türkçe** · [Русский](./README.ru.md) · [Українська](./README.uk.md) · [Bosanski](./README.bs.md) · [Indonesia](./README.id.md) · [Melayu](./README.ms.md) · [中文](./README.zh.md) · [اردو](./README.ur.md) · [বাংলা](./README.bn.md) · [فارسی](./README.fa.md)

# Tathbit · تثبيت

**Kur’an müteşabihatı, Hifz tekrarı ve 8 Riwayat karşılaştırması için gizlilik odaklı çevrimdışı çalışma uygulaması.**

</div>

---

## Tathbit Neler Yapabilir?

- **8 Sahih Riwayat Çevrimdışı:** Hafs, Verş, Kalun, Şu’be, Dûrî, Sûsî, Bezzî ve Kunbul — Medine 604 sayfa, Cüz ve Hizb bilgileriyle.
- **17 Arayüz Dili:** Tam LTR ve RTL desteği.
- **Güvenilir Arama (Harekeli & Harekesiz):** Harekeler olmadan Arapça veya Latin/Mağrib harfleriyle (`ghafur`, `3alim`, `5alid`) arama.
- **15 Satır Mushaf, Akış ve Odak Modu:** 604 sayfa düzeni veya Akış görünümünde kelime bazlı Hifz gizleme ve Kağıt Modu.
- **İsteğe Bağlı Sesli Açma (Voice Reveal):** Yalnızca **Akış (Flow)** + **Hifz** aktifken (`+ Kelime` / `+ Ayet` yanında) görünür; tarayıcının yerleşik **Web Speech API**’si ile indirmeden gerçek zamanlı çalışır, **aktif sayfayla** sınırlıdır, **başlangıç imleci**, **Aynı Ayet Kilidi**, **Huruf-u Mukattaa** tanıma ve otomatik sayfa geçişi içerir.
- **Akıllı Planlayıcı, Kur’an Sıralı Defter, Karşılaştırma ve Hifz Testi.**
- **%100 Gizli, Ücretsiz ve Çevrimdışı:** Reklamsız, takip çerezsiz ve hesap zorunluluğu yok.

---

## Kurulum ve Kullanım (Telefon & PC)

Tathbit bağlantısını cihazınızda açın ve uygulama gibi kurun:

- **iPhone / iPad:** **Safari** ile açın → **Paylaş** → **“Ana Ekrana Ekle”**.
- **Android:** **Chrome** ile açın → menü (**⋮**) → **“Uygulamayı yükle”**.
- **PC (Windows / Mac):** **Chrome** veya **Edge** → adres çubuğundaki **Yükle** simgesi.

İlk açılıştan sonra **%100 çevrimdışı** çalışır.

---

## İsteğe Bağlı Bulut Senkronizasyonu & JSON Yedek

- **Google ile Giriş (İsteğe Bağlı):** Supabase üzerinden (Google Drive erişimi olmadan) cihazlarınızı eşitleyin. İstediğiniz zaman çıkış yapabilir veya bulut verilerinizi ve hesabınızı tek tıkla silebilirsiniz.
- **Çevrimdışı JSON Yedeği:** Hesapsız `.json` dışa/içe aktarım.

---

<details>
<summary><strong>Geliştiriciler için (Cloudflare Pages + Supabase)</strong></summary>

Derleme: `npm install && npm run build` (`dist/`). İsteğe bağlı değişkenler: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_CF_ANALYTICS_TOKEN`. `supabase/schema.sql` dosyasını çalıştırın ve `src/config/legal.ts` dosyasını düzenleyin.

</details>
