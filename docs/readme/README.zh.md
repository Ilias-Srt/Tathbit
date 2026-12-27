<div align="center">

[English](../../README.md) · [العربية](../../README.ar.md) · [Deutsch](../../README.de.md) · [Français](./README.fr.md) · [Español](./README.es.md) · [Italiano](./README.it.md) · [Nederlands](./README.nl.md) · [Türkçe](./README.tr.md) · [Русский](./README.ru.md) · [Українська](./README.uk.md) · [Bosanski](./README.bs.md) · [Indonesia](./README.id.md) · [Melayu](./README.ms.md) · **中文** · [اردو](./README.ur.md) · [বাংলা](./README.bn.md) · [فارسی](./README.fa.md)

# Tathbit · تثبيت

**隐私优先、支持离线使用的古兰经相似经文（*Mutashabihat*）整理、背诵与八种诵读法对比应用。**

</div>

---

## 核心功能

- **全部 8 种权威诵读法离线可用：** Hafs、Warsh、Qalun、Shu’bah、Al-Duri、As-Susi、Al-Bazzi、Qunbul，含麦地那 604 页码、卷（Juz）与分部（Hizb）。
- **17 种界面语言：** 完整支持从右到左（RTL）排版。
- **精准检索（带/不带音符）：** 支持无音符阿拉伯语或拉丁字母转写检索（如 `ghafur`、`3alim`、`5alid`）。
- **15 行古兰经页面、连续阅读与专注模式：** 逐词隐藏背诵与全局纸张模式。
- **可选语音背诵显示（Voice Reveal）：** 仅在**连续阅读（Flow）**+ **背诵（Hifz）**开启时显示（位于 `+ 词` / `+ 节` 旁），基于浏览器内置 **Web Speech API** 实时识别（无需下载），严格限定于**当前页面**，支持**起始光标**、**当前节锁定**、**首字母缩略（Muqatta'at）**识别以及自动翻页。
- **智能计划、按经文顺序排列的笔记本、逐词对比与背诵测验。**
- **100% 隐私、免费且离线优先：** 无广告、无 Cookie 追踪、无需登录即可完整使用。

---

## 安装与使用（手机与电脑）

在任意设备打开 Tathbit 网页链接即可立即使用并安装为本地应用：

- **iPhone / iPad：** 在 **Safari** 打开 → **分享** → **“添加到主屏幕”**。
- **Android：** 在 **Chrome** 打开 → 菜单（**⋮**）→ **“安装应用”**。
- **电脑（Windows / Mac）：** 在 **Chrome** 或 **Edge** 打开 → 点击地址栏右侧**安装**图标。

首次打开后即可 **100% 离线使用**。

---

## 可选云同步与 JSON 备份

- **Google 登录（可选）：** 通过 Supabase 跨设备同步笔记与计划（不请求 Google Drive 权限），随时可一键退出或永久删除云端数据与账号。
- **离线 JSON 备份：** 无需账号即可导出/导入 `.json` 文件。

---

<details>
<summary><strong>开发者与自托管指南（Cloudflare Pages + Supabase）</strong></summary>

构建：`npm install && npm run build`（输出 `dist/`）。可选环境变量：`VITE_SUPABASE_URL`、`VITE_SUPABASE_ANON_KEY`、`VITE_CF_ANALYTICS_TOKEN`。在 Supabase 执行 `supabase/schema.sql` 并配置 `src/config/legal.ts`。

</details>
