<div align="center">

[English](../../README.md) · [العربية](../../README.ar.md) · [Deutsch](../../README.de.md) · [Français](./README.fr.md) · [Español](./README.es.md) · [Italiano](./README.it.md) · [Nederlands](./README.nl.md) · [Türkçe](./README.tr.md) · [Русский](./README.ru.md) · [Українська](./README.uk.md) · [Bosanski](./README.bs.md) · [Indonesia](./README.id.md) · [Melayu](./README.ms.md) · **中文** · [اردو](./README.ur.md) · [বাংলা](./README.bn.md) · [فارسی](./README.fa.md)

# Tathbit · تثبيت

**私密、完全离线的《古兰经》相似经文（*Mutashabihat*）收集、对比与背诵复习应用，支持 8 种权威诵读传述（Riwayat）。**

</div>

---

## Tathbit 核心功能

- **全部 8 种权威传述离线可用：** 哈弗斯（Hafs）、沃尔什（Warsh）、卡伦（Qalun）、舒阿拜（Shu'bah）、杜里（Al-Duri）、苏西（As-Susi）、巴齐（Al-Bazzi）与古布勒（Qunbul）——内置官方奥斯曼体与摩洛哥穆罕默迪字体，附带麦地那 604 页码、卷（Juz）与分（Hizb）标注。
- **支持 17 种界面语言：** English、العربية、Deutsch、Français、Español、Italiano、Nederlands、Türkçe、Русский、Українська、Bosanski、Bahasa Indonesia、Bahasa Melayu、中文、اردو、বাংলা 与 فارسی。
- **精准搜索（无音符与带音符）：** 无需输入音符（甚至可直接输入拉丁字母或数字如 `ghafur`、`3alim`、`5alid`），也可按精确音符查找词尾，所有结果严格按经文顺序呈现。
- **严格按经文顺序排列的笔记本：** 使用彩色分类、子分组与个人记忆笔记，始终按《古兰经》苏拉与节号顺序排列。
- **背诵复习模式与测验：** 可隐藏苏拉名、页码、卷/分或整节经文（可选提示首词），记录测验成绩与连续学习天数。
- **逐词对比与跨传述对比：** 自动高亮相似经文或不同传述间的细微差异。
- **100% 私密、免费、离线：** 无广告、无追踪、无需注册账号。
- **15行麦地那古兰经页、流式阅读、纸张模式与全屏专注模式：** 支持604页标准麦地那排版（Hafs V1/V4 泰吉威德彩版、Warsh/Qalun 等）及8种诵读流式阅读，支持跨页持久的逐词背诵遮盖（`+ 开头`、`+ 词`、`+ 节`）。
- **智能古兰经与背诵计划（跨设备同步）：** 按卷（Juz）、份（Hizb）、章或页码并行管理诵读、背诵与复习计划，支持在任意经文处一键标记进度以及智能统一补读队列。

- **可选语音背诵显示（免手操作）：** 仅在**连续阅读（Flow）**模式且开启**背诵（Hifz）**时出现（位于 `+ 词` / `+ 节` 旁）——大声背诵即可自动逐词显示隐藏经文。可在**备份与设置 → 语音背诵显示**中自由切换**快速在线**（Web Speech API，实时响应、需联网）与**离线古兰经 AI**（本地 Whisper 模型，一次下载约 85 MB 后 100% 离线可用）。
---

## 方式 A — 手机（iPhone 与 Android）+ 电脑桌面应用（推荐 · 约 2 分钟 · 免费）

### 第 1 步：创建你的个人副本
1. 在 [github.com](https://github.com) 注册一个免费账号。
2. 点击本页右上角的 **Fork**，再点击 **Create fork**。

### 第 2 步：开启个人应用链接
1. 在你自己的副本中点击 **Settings** → **Pages**。
2. 在 **Source** 下选择 **«GitHub Actions»**。
3. 点击顶部的 **Actions**；如果 **Deploy Tathbit to GitHub Pages** 未自动运行，请点开并点击 **Run workflow**。
4. 等待 1–2 分钟出现绿色对勾后，你的专属应用链接（例如 `https://你的用户名.github.io/tathbit/`）即可使用！

### 第 3 步：安装为独立应用
- **iPhone / iPad：** 用 **Safari** 打开链接 → 点击**分享** → **“添加到主屏幕”**。
- **Android：** 用 **Chrome** 打开链接 → 菜单（**⋮**）→ **“安装应用”**。
- **电脑桌面应用（Windows / Mac）：** 用 **Chrome** 或 **Edge** 打开链接 → 点击地址栏右侧的**安装**图标，即可作为独立桌面应用运行！

---

## 方式 B — 仅电脑离线桌面应用（直接下载，无需 GitHub Pages）

1. 点击本页右侧的 **Releases**，下载 **`Tathbit-PC-Offline.zip`**。
2. 解压到本地任意文件夹。
3. 双击对应启动文件：
   - **Windows：** `Start-Tathbit-Windows.bat` *（直接以独立桌面应用窗口打开 Tathbit，无需安装额外软件）* —— 可选：双击 **`Create-Desktop-Shortcut-Windows.bat`** 在桌面创建快捷图标。
   - **Mac：** `Start-Tathbit-Mac.command` *（首次运行请右键 → 打开）*。

---

## 电脑与手机自动同步（可选 · 约 30 秒）

1. 在 Tathbit 中打开 **备份与设置** → **“1. 创建 GitHub Token”**。
2. 在打开的 GitHub 页面点击 **“Generate token”** 并复制代码。
3. 将代码粘贴到 Tathbit 中 → 点击 **连接并同步**。
4. **配对手机：** 在电脑端点击 **二维码配对**，用手机扫描即可。

> **数据保障：** 内置 **版本历史**（一键恢复旧版本，恢复前自动保存安全快照）及不依赖 GitHub 的 **手动 JSON 备份**。

---

### 一键更新你的 GitHub Fork（Sync fork）
当 Tathbit 发布新版本时，应用内（以及 **备份与设置 → 版本与更新**）会显示更新提示：
1. 在 GitHub 打开你的 Fork，点击 **Sync fork → Update branch**。
2. GitHub Actions 将在约 60 秒内自动更新你的应用 *（你的笔记与计划数据完全不受影响）*。

<details>
<summary><strong>开发者信息（本地运行与经文来源）</strong></summary>

```bash
npm install
npm run dev
npm run build
npm test
```

8 种传述官方经文与字体来自麦地那**法赫德国王古兰经印制中心（KFGQPC）**，摩洛哥字体来自**穆罕默德六世基金会（Mushaf Al-Muhammadi）**，麦地那 604 页码结构数据来自 **Tanzil**。

</details>
