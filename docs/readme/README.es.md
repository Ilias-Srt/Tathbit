<div align="center">

[English](../../README.md) · [العربية](../../README.ar.md) · [Deutsch](../../README.de.md) · [Français](./README.fr.md) · **Español** · [Italiano](./README.it.md) · [Nederlands](./README.nl.md) · [Türkçe](./README.tr.md) · [Русский](./README.ru.md) · [Українська](./README.uk.md) · [Bosanski](./README.bs.md) · [Indonesia](./README.id.md) · [Melayu](./README.ms.md) · [中文](./README.zh.md) · [اردو](./README.ur.md) · [বাংলা](./README.bn.md) · [فارسی](./README.fa.md)

# Tathbit · تثبيت

**Tu aplicación privada y offline para recopilar, comparar y memorizar aleyas similares del Corán (*Mutashabihat*) en 8 Riwayat.**

</div>

---

## Qué puede hacer Tathbit

- **Las 8 Riwayat auténticas sin conexión:** Hafs, Warsh, Qalun, Shu’bah, Al-Duri, As-Susi, Al-Bazzi y Qunbul con fuentes Uthmani y Muhammadi marroquí, páginas Madani (1–604), Juz y Hizb.
- **17 idiomas de interfaz:** con soporte completo LTR y RTL.
- **Búsqueda fiable (con y sin Tashkeel):** escribe en árabe sin vocales o en letras latinas/magrebíes (`ghafur`, `3alim`, `5alid`).
- **Mushaf 15 líneas, Flujo continuo y Modo Enfoque:** páginas exactas de 604 páginas o Flujo continuo con ocultación Hifz palabra por palabra y Modo Papel global.
- **Revelación por voz opcional (Voice Reveal):** solo en **Flujo continuo** con **Hifz** activo (micrófono junto a `+ Palabra` / `+ Aleya`), limitada estrictamente a la **página activa** con **cursor de inicio** y **bloqueo en la misma aleya**. Elige en Ajustes entre **Rápido en línea** (Web Speech API) e **IA del Corán sin conexión** (Whisper local ~85 MB).
- **Planificador Corán/Hifz, Cuaderno en orden coránico, Comparación y Quiz.**
- **100 % privado, gratuito y offline:** sin anuncios, sin cookies de rastreo y sin necesidad de cuenta.

---

## Cómo usar e instalar Tathbit (Móvil y PC)

Abre el enlace web de Tathbit en cualquier dispositivo e instálalo como una app nativa:

- **iPhone / iPad:** Abrir en **Safari** → **Compartir** → **«Añadir a pantalla de inicio»**.
- **Android:** Abrir en **Chrome** → menú (**⋮**) → **«Instalar aplicación»**.
- **PC (Windows / Mac):** Abrir en **Chrome** o **Edge** → icono **Instalar** en la barra de direcciones.

Una vez abierta, funciona **100 % sin conexión**.

---

## Sincronización Cloud opcional y Copia JSON

- **Iniciar sesión con Google (opcional):** En **Espacio personal** o **Copia y Ajustes**, inicia sesión con Google (vía Supabase, sin acceso a Google Drive) para sincronizar tus dispositivos. Puedes cerrar sesión o eliminar cuenta y datos en la nube en 1 clic.
- **Copia JSON sin conexión:** Exporta e importa un archivo `.json` sin cuenta.

---

<details>
<summary><strong>Para desarrolladores (Cloudflare Pages + Supabase)</strong></summary>

Compilación: `npm install && npm run build` (carpeta `dist/`). Variables opcionales: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_CF_ANALYTICS_TOKEN`. Ejecuta `supabase/schema.sql` y actualiza `src/config/legal.ts`.

</details>
