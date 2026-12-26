<div align="center">

[English](../../README.md) · [العربية](../../README.ar.md) · [Deutsch](../../README.de.md) · **Français** · [Español](./README.es.md) · [Italiano](./README.it.md) · [Nederlands](./README.nl.md) · [Türkçe](./README.tr.md) · [Русский](./README.ru.md) · [Українська](./README.uk.md) · [Bosanski](./README.bs.md) · [Indonesia](./README.id.md) · [Melayu](./README.ms.md) · [中文](./README.zh.md) · [اردو](./README.ur.md) · [বাংলা](./README.bn.md) · [فارسی](./README.fa.md)

# Tathbit · تثبيت

**Votre application privée et hors ligne pour collecter, comparer et mémoriser les versets similaires du Coran (*Mutashabihat*) dans 8 Riwayat.**

</div>

---

## Ce que Tathbit permet de faire

- **Les 8 Riwayat authentiques hors ligne :** Hafs, Warsh, Qalun, Shu'bah, Al-Duri, As-Susi, Al-Bazzi et Qunbul — avec les polices officielles Uthmani et Muhammadi marocaine, ainsi que les pages du Mushaf de Médine (1–604), Juz et Hizb.
- **17 langues d'interface :** English, العربية, Deutsch, Français, Español, Italiano, Nederlands, Türkçe, Русский, Українська, Bosanski, Bahasa Indonesia, Bahasa Melayu, 中文, اردو, বাংলা et فارسی.
- **Recherche fiable (sans et avec Tashkeel) :** Écrivez simplement sans voyelles (ou même en lettres latines / chiffres maghrébins comme `ghafur`, `3alim`, `5alid`) ou recherchez des voyelles exactes — chaque verset correspondant est trouvé dans l'ordre du Coran.
- **Carnet trié dans l'ordre du Coran :** Classez vos versets par catégories colorées, sous-groupes et notes personnelles, toujours triés selon l'ordre exact du Coran.
- **Mode révision Hifz & Quiz :** Masquez les sourates, pages, Juz/Hizb ou versets entiers (avec option du premier mot) et entraînez-vous avec suivi de précision et séries quotidiennes.
- **Comparaison mot à mot et entre Riwayat :** Mettez en évidence chaque différence subtile entre versets similaires ou entre lectures.
- **100 % privé, gratuit et hors ligne :** Sans publicité, sans suivi, sans compte obligatoire.
- **Mushaf 15 lignes, Flux continu, Mode Papier & Mode Focus plein écran :** Lisez dans le Mushaf de Médine 604 pages (Hafs V1, Hafs Tajwid V4, Warsh/Qalun/Shu'bah/Duri) ou en Flux continu pour les 8 Riwayat — avec masquage Hifz mot par mot (`+ Début`, `+ Mot`, `+ Verset`) persistant entre les pages.
- **Planificateur Coran & Hifz (synchronisé) :** Gérez plusieurs plans en parallèle (Lecture, Hifz, Révision) par Juz, Hizb, Sourate ou pages, marquez votre avancement directement depuis n’importe quel verset et rattrapez sereinement grâce à la file de rattrapage unifiée et aux 4 stratégies de reprise.

- **Révélation vocale optionnelle (Hifz mains libres) :** Disponible uniquement en mode **Flux continu** avec **Hifz** actif (bouton micro à côté de `+ Mot` / `+ Verset`) — récitez à voix haute pour dévoiler les mots masqués automatiquement. Dans **Sauvegarde & Paramètres → Révélation vocale**, alternez entre **Rapide en ligne** (Web Speech API, temps réel, nécessite Internet) et **IA Coran hors ligne** (modèle Whisper local 100 % hors ligne après un téléchargement unique d’~85 Mo).
---

## Option A — Téléphone (iPhone & Android) + Application PC (Recommandé · ~2 minutes · Gratuit)

### Étape 1 : Créer votre propre copie
1. Créez un compte gratuit sur [github.com](https://github.com) (si vous n'en avez pas encore).
2. Cliquez sur **Fork** en haut à droite, puis sur **Create fork**.

### Étape 2 : Activer votre lien personnel
1. Dans votre copie, ouvrez **Settings** → **Pages**.
2. Sous **Source**, choisissez **« GitHub Actions »**.
3. Ouvrez **Actions** en haut. Si **Deploy Tathbit to GitHub Pages** ne s'est pas lancé automatiquement, ouvrez-le et cliquez sur **Run workflow**.
4. Patientez 1–2 minutes jusqu'à la coche verte : votre lien personnel (ex. `https://VOTRE-NOM.github.io/tathbit/`) s'affiche.

### Étape 3 : Installer Tathbit comme application
- **iPhone / iPad :** Ouvrez le lien dans **Safari** → bouton **Partager** → **« Sur l'écran d'accueil »**.
- **Android :** Ouvrez le lien dans **Chrome** → menu (**⋮**) → **« Installer l'application »**.
- **Application PC (Windows / Mac) :** Ouvrez le lien dans **Chrome** ou **Edge** → cliquez sur l'icône **Installer** dans la barre d'adresse pour l'installer comme véritable application de bureau !

---

## Option B — Application PC hors ligne (Téléchargement direct, sans GitHub Pages)

1. Cliquez sur **Releases** à droite de cette page et téléchargez **`Tathbit-PC-Offline.zip`**.
2. Décompressez le dossier sur votre ordinateur.
3. Double-cliquez sur le lanceur adapté :
   - **Windows :** `Start-Tathbit-Windows.bat` *(ouvre Tathbit dans sa propre fenêtre d'application de bureau sans barre d'adresse)* — optionnel : double-cliquez sur **`Create-Desktop-Shortcut-Windows.bat`** pour ajouter une icône sur le Bureau.
   - **Mac :** `Start-Tathbit-Mac.command` *(au premier lancement : clic droit → Ouvrir)*.

---

## Synchroniser PC & Téléphone (Optionnel · ~30 secondes)

1. Dans Tathbit, ouvrez **Sauvegarde et paramètres** → **« 1. Créer un jeton GitHub »**.
2. Sur GitHub, cliquez sur **« Generate token »** et copiez le code.
3. Collez le code dans Tathbit → **Connecter & synchroniser**.
4. **Ajouter votre téléphone :** Cliquez sur **Jumelage QR** sur votre PC et scannez le code depuis votre téléphone.

> **Sécurité intégrée :** **Historique des versions** intégré (restauration en 1 clic avec instantané de sécurité) et **sauvegarde JSON manuelle** à tout moment sans GitHub.

---

### Mettre à jour votre copie (Sync fork en 1 clic)
Lorsqu’une nouvelle version de Tathbit sort, une notification discrète apparaît dans l’application (et sous **Sauvegarde & Paramètres → Version & Mises à jour**). Pour mettre à jour votre copie GitHub Pages :
1. Ouvrez votre fork sur GitHub et cliquez sur **Sync fork → Update branch**.
2. GitHub Actions reconstruit automatiquement votre application en ~60 secondes *(vos notes, plans et réglages restent intacts)*.

<details>
<summary><strong>Pour les développeurs (Installation locale & sources coraniques)</strong></summary>

```bash
npm install
npm run dev
npm run build
npm test
```

Textes coraniques et polices issus du **King Fahd Glorious Quran Printing Complex (KFGQPC, Médine)** pour les 8 Riwayat, police **Mushaf Al-Muhammadi** (Fondation Mohammed VI) et métadonnées Madani 604 pages de **Tanzil**.

</details>
