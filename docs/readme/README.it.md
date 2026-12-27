<div align="center">

[English](../../README.md) · [العربية](../../README.ar.md) · [Deutsch](../../README.de.md) · [Français](./README.fr.md) · [Español](./README.es.md) · **Italiano** · [Nederlands](./README.nl.md) · [Türkçe](./README.tr.md) · [Русский](./README.ru.md) · [Українська](./README.uk.md) · [Bosanski](./README.bs.md) · [Indonesia](./README.id.md) · [Melayu](./README.ms.md) · [中文](./README.zh.md) · [اردو](./README.ur.md) · [বাংলা](./README.bn.md) · [فارسی](./README.fa.md)

# Tathbit · تثبيت

**La tua app privata e offline per raccogliere, confrontare e memorizzare versetti simili del Corano (*Mutashabihat*) in 8 Riwayat.**

</div>

---

## Cosa può fare Tathbit

- **Tutte le 8 Riwayat autentiche offline:** Hafs, Warsh, Qalun, Shu’bah, Al-Duri, As-Susi, Al-Bazzi e Qunbul con font Uthmani e Muhammadi marocchino, pagine Madani (1–604), Juz e Hizb.
- **17 lingue di interfaccia:** supporto completo LTR e RTL.
- **Ricerca affidabile (con e senza Tashkeel):** arabo senza vocali o lettere latine/magrebine (`ghafur`, `3alim`, `5alid`).
- **Mushaf 15 righe, Flusso continuo e Modalità Focus:** pagine 604 o Flusso continuo con Hifz parola per parola e Modalità Carta.
- **Rivelazione vocale opzionale (Voice Reveal):** solo in **Flusso continuo** con **Hifz** attivo (microfono accanto a `+ Parola` / `+ Versetto`), in tempo reale tramite **Web Speech API** del browser (nessun download), limitata alla **pagina attiva** con **cursore iniziale**, **blocco sulla stessa Ayah**, riconoscimento delle **Muqatta'at** e cambio pagina automatico.
- **Pianificatore Corano/Hifz, Taccuino in ordine coranico, Confronto e Quiz.**
- **100% privato, gratuito e offline:** senza pubblicità, senza cookie di tracciamento, nessun account richiesto.

---

## Come usare e installare Tathbit (Telefono e PC)

Apri il link web di Tathbit sul tuo dispositivo e installalo come app nativa:

- **iPhone / iPad:** Apri in **Safari** → **Condividi** → **«Aggiungi alla schermata Home»**.
- **Android:** Apri in **Chrome** → menu (**⋮**) → **«Installa app»**.
- **PC (Windows / Mac):** Apri in **Chrome** o **Edge** → icona **Installa** nella barra degli indirizzi.

Dopo la prima apertura funziona **100% offline**.

---

## Sincronizzazione Cloud opzionale e Backup JSON

- **Accedi con Google (opzionale):** In **Spazio personale** o **Backup e Impostazioni** accedi con Google (via Supabase, nessun accesso a Google Drive) per sincronizzare i dispositivi. Disconnessione ed eliminazione completa di account e dati cloud disponibili in 1 clic.
- **Backup JSON offline:** Esporta e importa file `.json` senza account.

---

<details>
<summary><strong>Per sviluppatori (Cloudflare Pages + Supabase)</strong></summary>

Build: `npm install && npm run build` (cartella `dist/`). Variabili opzionali: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_CF_ANALYTICS_TOKEN`. Esegui `supabase/schema.sql` e aggiorna `src/config/legal.ts`.

</details>
