<div align="center">

[English](../../README.md) · [العربية](../../README.ar.md) · [Deutsch](../../README.de.md) · [Français](./README.fr.md) · [Español](./README.es.md) · **Italiano** · [Nederlands](./README.nl.md) · [Türkçe](./README.tr.md) · [Русский](./README.ru.md) · [Українська](./README.uk.md) · [Bosanski](./README.bs.md) · [Indonesia](./README.id.md) · [Melayu](./README.ms.md) · [中文](./README.zh.md) · [اردو](./README.ur.md) · [বাংলা](./README.bn.md) · [فارسی](./README.fa.md)

# Tathbit · تثبيت

**La tua app privata e offline per raccogliere, confrontare e memorizzare i versetti simili del Corano (*Mutashabihat*) in 8 Riwayat.**

</div>

---

## Cosa può fare Tathbit

- **Tutte le 8 Riwayat autentiche offline:** Hafs, Warsh, Qalun, Shu'bah, Al-Duri, As-Susi, Al-Bazzi e Qunbul — con caratteri ufficiali Uthmani e Muhammadi marocchino, pagine del Mushaf di Medina (1–604), Juz e Hizb.
- **17 lingue di interfaccia:** English, العربية, Deutsch, Français, Español, Italiano, Nederlands, Türkçe, Русский, Українська, Bosanski, Bahasa Indonesia, Bahasa Melayu, 中文, اردو, বাংলা e فارسی.
- **Ricerca precisa (senza e con Tashkeel):** Digita senza vocali (o con lettere latine / cifre magrebine come `ghafur`, `3alim`, `5alid`) oppure cerca vocali esatte.
- **Quaderno nell'ordine del Corano:** Organizza versetti per categorie a colori, sottogruppi e appunti personali sempre ordinati secondo il Corano.
- **Modalità studio Hifz e Quiz:** Nascondi sure, pagine, Juz/Hizb o interi versetti (con opzione prima parola) e allenati con statistiche e serie giornaliere.
- **Confronto parola per parola e tra Riwayat:** Evidenzia immediatamente ogni differenza tra versetti simili o letture diverse.
- **100 % privata, gratuita e offline:** Nessuna pubblicità, nessun tracciamento, nessun account obbligatorio.
- **Mushaf 15 righe, Flusso continuo, Modalità Carta e Modalità Focus:** Leggi nel Mushaf Madani 604 pagine (Hafs V1, Hafs Tajwid V4, Warsh/Qalun/Shu'bah/Duri) o in Flusso continuo per tutte le 8 Riwayat — con copertura Hifz parola per parola (`+ Inizio`, `+ Parola`, `+ Versetto`) persistente tra le pagine.
- **Pianificatore Corano & Hifz (sincronizzato):** Gestisci piani paralleli di lettura, memorizzazione e ripasso per Juz, Hizb, Sura o pagine, segna il progresso da qualsiasi versetto e recupera senza stress tramite la coda di recupero unificata.

- **Rivelazione vocale opzionale (Hifz a mani libere):** Disponibile solo in modalità **Flusso continuo** con **Hifz** attivo (microfono accanto a `+ Parola` / `+ Versetto`) — recita ad alta voce per scoprire le parole nascoste automaticamente. In **Backup e Impostazioni → Rivelazione vocale** scegli tra **Veloce online** (Web Speech API, tempo reale, serve Internet) e **IA Corano offline** (modello Whisper 100% locale dopo un download unico di ~85 MB).
---

## Opzione A — Smartphone (iPhone & Android) + App Desktop PC (Consigliata · ~2 minuti · Gratis)

### Passo 1: Crea la tua copia personale
1. Crea un account gratuito su [github.com](https://github.com).
2. Clicca **Fork** in alto a destra e poi **Create fork**.

### Passo 2: Attiva il tuo link personale
1. Nella tua copia apri **Settings** → **Pages**.
2. Sotto **Source**, seleziona **«GitHub Actions»**.
3. Apri **Actions** in alto; se **Deploy Tathbit to GitHub Pages** non è partito da solo, aprilo e clicca **Run workflow**.
4. Attendi 1–2 minuti fino alla spunta verde per ottenere il tuo link (es. `https://TUO-NOME.github.io/tathbit/`).

### Passo 3: Installa Tathbit come App
- **iPhone / iPad:** Apri in **Safari** → **Condividi** → **«Aggiungi alla schermata Home»**.
- **Android:** Apri in **Chrome** → menu (**⋮**) → **«Installa app»**.
- **App Desktop PC (Windows / Mac):** Apri in **Chrome** o **Edge** → clicca l'icona **Installa** nella barra degli indirizzi.

---

## Opzione B — App Desktop PC offline (Download diretto, senza GitHub Pages)

1. Clicca **Releases** a destra e scarica **`Tathbit-PC-Offline.zip`**.
2. Estrai la cartella sul computer.
3. Fai doppio clic sul file di avvio:
   - **Windows:** `Start-Tathbit-Windows.bat` *(apre Tathbit direttamente in una finestra Desktop App dedicata)* — opzionale: **`Create-Desktop-Shortcut-Windows.bat`** per creare l'icona sul Desktop.
   - **Mac:** `Start-Tathbit-Mac.command` *(al primo avvio: tasto destro → Apri)*.

---

## Sincronizza PC e Smartphone (Opzionale · ~30 secondi)

1. In Tathbit apri **Backup e impostazioni** → **«1. Crea token GitHub»**.
2. Su GitHub clicca **«Generate token»** e copia il codice.
3. Incollalo in Tathbit → **Connetti e sincronizza**.
4. **Collega il telefono:** Apri **Abbinamento QR** sul PC e scansiona il codice con il telefono.

> **Sicurezza inclusa:** **Cronologia versioni** integrata (ripristino in 1 clic) e **backup manuale JSON** in qualsiasi momento senza GitHub.

---

### Aggiornare il tuo fork su GitHub (Sync fork in 1 clic)
Quando esce una nuova versione, Tathbit mostra un avviso opzionale nell’app (e in **Backup e impostazioni → Versione e aggiornamenti**):
1. Apri il tuo fork su GitHub e clicca su **Sync fork → Update branch**.
2. GitHub Actions aggiorna automaticamente la tua app in ~60 secondi *(i tuoi appunti e piani restano intatti)*.

<details>
<summary><strong>Per sviluppatori (Setup locale e fonti coraniche)</strong></summary>

```bash
npm install
npm run dev
npm run build
npm test
```

Testi e caratteri ufficiali del **King Fahd Glorious Quran Printing Complex (KFGQPC, Medina)** per 8 Riwayat, carattere **Mushaf Al-Muhammadi** (Fondazione Mohammed VI) e metadati Madani 604 pagine da **Tanzil**.

</details>
