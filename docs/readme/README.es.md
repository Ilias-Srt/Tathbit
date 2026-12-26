<div align="center">

[English](../../README.md) · [العربية](../../README.ar.md) · [Deutsch](../../README.de.md) · [Français](./README.fr.md) · **Español** · [Italiano](./README.it.md) · [Nederlands](./README.nl.md) · [Türkçe](./README.tr.md) · [Русский](./README.ru.md) · [Українська](./README.uk.md) · [Bosanski](./README.bs.md) · [Indonesia](./README.id.md) · [Melayu](./README.ms.md) · [中文](./README.zh.md) · [اردو](./README.ur.md) · [বাংলা](./README.bn.md) · [فارسی](./README.fa.md)

# Tathbit · تثبيت

**Tu aplicación privada y sin conexión para recopilar, comparar y memorizar versículos similares del Corán (*Mutashabihat*) en 8 Riwayat.**

</div>

---

## Qué puede hacer Tathbit

- **Las 8 Riwayat auténticas sin conexión:** Hafs, Warsh, Qalun, Shu'bah, Al-Duri, As-Susi, Al-Bazzi y Qunbul — con fuentes oficiales Uthmani y Muhammadi marroquí, más páginas del Mushaf de Medina (1–604), Juz y Hizb.
- **17 idiomas de interfaz:** English, العربية, Deutsch, Français, Español, Italiano, Nederlands, Türkçe, Русский, Українська, Bosanski, Bahasa Indonesia, Bahasa Melayu, 中文, اردو, বাংলা y فارسی.
- **Búsqueda exacta (sin y con Tashkeel):** Escribe sin vocales (o con letras latinas / números magrebíes como `ghafur`, `3alim`, `5alid`) o busca vocales exactas — cada versículo aparece en el orden real del Corán.
- **Cuaderno ordenado según el Corán:** Organiza versículos en categorías con colores, subgrupos y notas personales, siempre en orden coránico estricto.
- **Modo estudio Hifz y Quiz:** Oculta suras, páginas, Juz/Hizb o versículos completos (con pista opcional de la primera palabra) y practica con sesiones, estadísticas y rachas diarias.
- **Comparación palabra por palabra y entre Riwayat:** Resalta automáticamente cada diferencia entre versículos similares o lecturas.
- **100 % privada, gratuita y sin conexión:** Sin anuncios, sin rastreo, sin cuenta obligatoria.
- **Mushaf de 15 líneas, Flujo continuo, Modo Papel y Modo Enfoque:** Lee en formato Madani 604 páginas (Hafs V1, Hafs Tajwid V4, Warsh/Qalun/Shu'bah/Duri) o en Flujo continuo para las 8 Riwayat — con ocultación Hifz palabra por palabra (`+ Inicio`, `+ Palabra`, `+ Aleya`) persistente entre páginas.
- **Planificador de Corán y Hifz (sincronizado):** Gestiona planes paralelos de lectura, memorización y repaso por Juz, Hizb, Sura o páginas, marca tu avance desde cualquier aleya y recupera días atrasados con la cola unificada de recuperación.

- **Revelación por voz opcional (Hifz sin manos):** Disponible exclusivamente en modo **Flujo continuo** con **Hifz** activo (micrófono junto a `+ Palabra` / `+ Aleya`) — recita en voz alta para descubrir las palabras ocultas automáticamente. En **Copia y Ajustes → Revelación por voz** puedes alternar entre **Rápido en línea** (Web Speech API, tiempo real, requiere Internet) e **IA del Corán sin conexión** (modelo Whisper 100 % local y sin conexión tras una descarga única de ~85 MB).
---

## Opción A — Teléfono (iPhone y Android) + App de Escritorio en PC (Recomendado · ~2 minutos · Gratis)

### Paso 1: Crea tu propia copia
1. Crea una cuenta gratuita en [github.com](https://github.com) (si aún no tienes una).
2. Haz clic en **Fork** arriba a la derecha y confirma con **Create fork**.

### Paso 2: Activa tu enlace personal
1. En tu copia ve a **Settings** → **Pages**.
2. En **Source**, selecciona **«GitHub Actions»**.
3. Abre **Actions** arriba. Si **Deploy Tathbit to GitHub Pages** no se inició automáticamente, ábrelo y pulsa **Run workflow**.
4. Espera 1–2 minutos hasta ver la marca verde y tu enlace personal (ej. `https://TU-NOMBRE.github.io/tathbit/`).

### Paso 3: Instala Tathbit como aplicación
- **iPhone / iPad:** Abre el enlace en **Safari** → botón **Compartir** → **«Añadir a pantalla de inicio»**.
- **Android:** Abre el enlace en **Chrome** → menú (**⋮**) → **«Instalar aplicación»**.
- **App de Escritorio PC (Windows / Mac):** Abre el enlace en **Chrome** o **Edge** → haz clic en el icono **Instalar** en la barra de direcciones para tener una app de escritorio independiente.

---

## Opción B — App de Escritorio sin conexión para PC (Descarga directa, sin GitHub Pages)

1. Haz clic en **Releases** a la derecha y descarga **`Tathbit-PC-Offline.zip`**.
2. Descomprime la carpeta en tu PC.
3. Haz doble clic en el iniciador:
   - **Windows:** `Start-Tathbit-Windows.bat` *(abre Tathbit directamente en una ventana propia de app de escritorio)* — opcional: doble clic en **`Create-Desktop-Shortcut-Windows.bat`** para crear un icono en el Escritorio.
   - **Mac:** `Start-Tathbit-Mac.command` *(la primera vez: clic derecho → Abrir)*.

---

## Sincronizar PC y Teléfono (Opcional · ~30 segundos)

1. En Tathbit abre **Copia y ajustes** → **«1. Crear token de GitHub»**.
2. En GitHub pulsa **«Generate token»** y copia el código.
3. Pégalo en Tathbit → **Conectar y sincronizar**.
4. **Añadir tu teléfono:** Abre **Emparejamiento QR** en el PC y escanea el código desde tu teléfono.

> **Protección integrada:** Incluye **Historial de versiones** (restauración en 1 clic) y **copia manual JSON** en cualquier momento sin GitHub.

---

### Actualizar tu copia en GitHub (Sync fork en 1 clic)
Cuando se publique una nueva versión, Tathbit mostrará un aviso discreto dentro de la app (y en **Respaldo y ajustes → Versión y actualizaciones**):
1. Abre tu fork en GitHub y haz clic en **Sync fork → Update branch**.
2. GitHub Actions actualizará tu app automáticamente en ~60 segundos *(tu cuaderno y planes permanecen intactos)*.

<details>
<summary><strong>Para desarrolladores (Entorno local y fuentes coránicas)</strong></summary>

```bash
npm install
npm run dev
npm run build
npm test
```

Textos y fuentes oficiales del **King Fahd Glorious Quran Printing Complex (KFGQPC, Medina)** para las 8 Riwayat, fuente **Mushaf Al-Muhammadi** (Fundación Mohammed VI) y metadatos Madani 604 páginas de **Tanzil**.

</details>
