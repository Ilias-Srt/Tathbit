<div align="center">

[English](../../README.md) · [العربية](../../README.ar.md) · [Deutsch](../../README.de.md) · **Français** · [Español](./README.es.md) · [Italiano](./README.it.md) · [Nederlands](./README.nl.md) · [Türkçe](./README.tr.md) · [Русский](./README.ru.md) · [Українська](./README.uk.md) · [Bosanski](./README.bs.md) · [Indonesia](./README.id.md) · [Melayu](./README.ms.md) · [中文](./README.zh.md) · [اردو](./README.ur.md) · [বাংলা](./README.bn.md) · [فارسی](./README.fa.md)

# Tathbit · تثبيت

**Votre application privée, hors ligne d’abord, pour collecter, comparer et mémoriser les versets similaires du Coran (*Mutashabihat*) dans 8 Riwayat.**

</div>

---

## Ce que Tathbit permet de faire

- **Les 8 Riwayat authentiques hors ligne :** Hafs, Warsh, Qalun, Shu’bah, Al-Duri, As-Susi, Al-Bazzi et Qunbul — avec polices officielles Uthmani et Muhammadi marocaine, pages Médine (1–604), Juz et Hizb.
- **17 langues d’interface :** support complet LTR et RTL.
- **Recherche fiable (sans & avec Tashkeel) :** recherche arabe sans voyelles, clavier arabe ou translittération latine/maghrébine (`ghafur`, `3alim`, `5alid`).
- **Mushaf 15 lignes, Flux continu & Mode Focus :** pages 15 lignes (Hafs V1/V4 Tajwid, Warsh/Qalun/Shu’bah/Duri) ou Flux continu avec masquage Hifz mot par mot et Mode Papier global.
- **Révélation vocale optionnelle (Voice Reveal) :** uniquement en mode **Flux continu** avec **Hifz** actif (micro près de `+ Mot` / `+ Verset`), propulsée en temps réel par la **Web Speech API** du navigateur (sans téléchargement), limitée à la **page active** avec **curseur de départ**, **verrouillage sur la même Ayah**, reconnaissance des **Muqatta'at** et passage automatique à la page suivante.
- **Planificateur Coran & Hifz, Carnet ordonné, Comparaison & Quiz :** organisation stricte dans l’ordre du Coran, rattrapage intelligent et quiz interactifs.
- **100 % privé, gratuit & hors ligne :** sans publicité, sans cookies de suivi, aucun compte requis.

---

## Utiliser et installer Tathbit (Téléphone & PC)

Ouvrez simplement le lien web de Tathbit sur votre appareil — il fonctionne immédiatement et s’installe comme une application native :

- **iPhone / iPad :** Ouvrir dans **Safari** → **Partager** → **« Sur l’écran d’accueil »**.
- **Android :** Ouvrir dans **Chrome** → menu (**⋮**) → **« Installer l’application »**.
- **PC (Windows / Mac) :** Ouvrir dans **Chrome** ou **Edge** → icône **Installer** dans la barre d’adresse.

Une fois ouverte, l’application fonctionne **100 % hors ligne**.

---

## Synchronisation Cloud optionnelle & Sauvegarde JSON

- **Connexion Google (optionnelle) :** Dans **Espace personnel** ou **Sauvegarde & Paramètres**, connectez-vous avec Google (via Supabase, sans accès Google Drive) pour synchroniser carnet, surlignages et plans. Déconnexion et suppression complète du compte/cloud disponibles en 1 clic.
- **Sauvegarde JSON hors ligne :** Exportez/importez votre carnet en fichier `.json` sans aucun compte.

---

<details>
<summary><strong>Pour les développeurs (Cloudflare Pages + Supabase)</strong></summary>

Build : `npm install && npm run build` (sortie `dist/`). Variables optionnelles : `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_CF_ANALYTICS_TOKEN`. Exécutez `supabase/schema.sql` dans Supabase et configurez `src/config/legal.ts`.

</details>
