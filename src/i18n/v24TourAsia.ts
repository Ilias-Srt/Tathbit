import type { Language } from '../types/quran';
import type { V24TourLocalePatch } from './v24TourEurope';

export const v24TourAsia: Partial<Record<Language, V24TourLocalePatch>> = {
  id: {
    voiceReveal: {
      hifzTipBody:
        'Tips: ayat mulai dalam keadaan terlihat — ketuk Suara untuk membacakan ayat mana saja dan langsung melompat ke sana, atau ketuk Sembunyikan Semua untuk mulai menghafal halaman ini.',
    },
    tour: {
      welcomeDesc:
        'Baru di sini? Kenali 8 Riwayat, pengaturan baca, pencarian suara, Perencana, dan Buku Catatan dalam 7 langkah singkat.',
      steps: [
        {
          target: 'riwaya-picker',
          title: '1. Delapan Riwayat Otentik Offline',
          body: 'Beralih offline kapan saja antara Hafs, Warsh, Qalun, Syu‘bah, Ad-Duri, As-Susi, Al-Bazzi, dan Qunbul.',
        },
        {
          target: 'appearance-controls',
          title: '2. Tema, Mode Kertas & Khat (Aa)',
          body: 'Pilih 8 tema dan Mode Kertas lewat palet; atur ukuran teks dan khat (termasuk Mushaf Al-Muhammadi) lewat Aa.',
        },
        {
          target: 'settings-gear',
          title: '3. Pengaturan (⚙) & Mode Fokus',
          body: 'Di ⚙ pilih edisi Mushaf (Klasik/Tajwid), gulir terus-menerus (Mushaf/Alir/Kartu), unit lompat, dan cadangan JSON. Di sebelahnya ⤢ mengaktifkan Mode Fokus.',
        },
        {
          target: 'search-box',
          title: '4. Pencarian Arab, Latin & Suara',
          body: 'Cari tanpa harakat dalam bahasa Arab, keyboard layar, Latin/Arabizi (“ghafur rahim”, “3alim 7akim”), atau tombol Suara.',
        },
        {
          target: 'sidebar-nav',
          title: '5. Al-Qur’an, Perencana & Kuis Suara',
          body: 'Pindah antar tab Al-Qur’an (Mushaf, Alir, Kartu, Penanda & Suara Hifz), Perencana (rencana paralel & kejar ketertinggalan), dan Kuis (cek suara terus-menerus).',
        },
        {
          target: 'sidebar-categories',
          title: '6. Buku Mutashabihat',
          body: 'Susun ayat mirip ke kategori berwarna sesuai urutan Al-Qur’an, simpan catatan, bandingkan kata demi kata, dan latih di Mode Belajar.',
        },
        {
          target: 'help-replay',
          title: '7. Ulangi Tur & Panduan Kapan Saja',
          body: 'Sinkronisasi Google opsional ada di Ruang Pribadi. Buka panduan lengkap dan ulangi tur ini kapan saja lewat ? di PC atau menu ☰ di ponsel.',
        },
      ],
    },
    help: {
      sections: [
        {
          title: '1. Pembaca Al-Qur’an, Fokus (⤢) & Pengaturan (⚙)',
          body: 'Baca di Mushaf 15 baris, Alir, atau Kartu, lompat Surah/Halaman/Juz/Hizb dari atas, dan atur edisi, gulir terus-menerus, serta Mode Kertas di ⚙.',
        },
        {
          title: '2. Mode Hifz & Suara: Cari Ayat + Buka Kata demi Kata',
          body: 'Di Hifz ayat mulai terlihat: ketuk Suara untuk membacakan dan melompat ke ayat (atau pilih dari beberapa hasil), atau ketuk Sembunyikan Semua untuk setoran halaman ini.',
        },
        {
          title: '3. Pencarian Arab, Keyboard, Latin & Suara',
          body: 'Cari tanpa harakat dalam Arab, keyboard layar, Latin/Arabizi, atau tombol Suara pada mode tanpa tashkeel.',
        },
        {
          title: '4. Delapan Riwayat, Khat Maroko & Perbandingan',
          body: 'Ganti 8 Riwayat offline di atas, pilih khat Mushaf Al-Muhammadi di Aa, dan bandingkan bacaan berdampingan.',
        },
        {
          title: '5. Buku Mutashabihat, Bandingkan & PDF',
          body: 'Susun ayat sesuai urutan Al-Qur’an, simpan catatan, soroti perbedaan 2–5 ayat, dan cetak lembar PDF.',
        },
        {
          title: '6. Perencana Cerdas & Kuis Suara Berkelanjutan',
          body: 'Kelola rencana paralel dengan kejar ketertinggalan; di Kuis mikrofon tetap menyala antar kartu dan hanya membuka kata yang dibaca akurat.',
        },
        {
          title: '7. 100 % Offline, Ruang Pribadi & Ulangi Tur',
          body: 'Berjalan offline tanpa akun. Sync Google opsional, versi & info legal ada di Ruang Pribadi; cadangan JSON di ⚙; ulangi tur lewat (?) atau menu ☰.',
        },
      ],
    },
  },
  ms: {
    voiceReveal: {
      hifzTipBody:
        'Tip: ayat bermula dalam keadaan kelihatan — ketik Suara untuk membaca mana-mana ayat dan terus melompat ke sana, atau ketik Sembunyi Semua untuk mula menghafaz halaman ini.',
    },
    tour: {
      welcomeDesc:
        'Baru di sini? Kenali 8 Riwayat, tetapan bacaan, carian suara, Perancang dan Buku Nota dalam 7 langkah ringkas.',
      steps: [
        {
          target: 'riwaya-picker',
          title: '1. Lapan Riwayat Sahih Luar Talian',
          body: 'Tukar luar talian bila-bila masa antara Hafs, Warsh, Qalun, Syu‘bah, Ad-Duri, As-Susi, Al-Bazzi dan Qunbul.',
        },
        {
          target: 'appearance-controls',
          title: '2. Tema, Mod Kertas & Fon (Aa)',
          body: 'Pilih 8 tema dan Mod Kertas melalui palet; laraskan saiz teks dan tulisan (termasuk Mushaf Al-Muhammadi) melalui Aa.',
        },
        {
          target: 'settings-gear',
          title: '3. Tetapan (⚙) & Mod Fokus',
          body: 'Dalam ⚙ pilih edisi Mushaf (Klasik/Tajwid), tatal berterusan (Mushaf/Alir/Kad), unit lompatan dan sandaran JSON. Di sebelahnya ⤢ membuka Mod Fokus.',
        },
        {
          target: 'search-box',
          title: '4. Carian Arab, Rumi & Suara',
          body: 'Cari tanpa baris dalam Arab, papan kekunci skrin, Rumi/Arabizi (“ghafur rahim”, “3alim 7akim”) atau butang Suara.',
        },
        {
          target: 'sidebar-nav',
          title: '5. Al-Quran, Perancang & Kuiz Suara',
          body: 'Tukar tab untuk Al-Quran (Mushaf, Alir, Kad, Penanda & Suara Hifz), Perancang (pelan selari & kejar semula) dan Kuiz (semakan suara berterusan).',
        },
        {
          target: 'sidebar-categories',
          title: '6. Buku Mutashabihat',
          body: 'Susun ayat serupa dalam kategori berwarna mengikut urutan Al-Quran, tambah nota, bandingkan perkataan demi perkataan dan latih dalam Mod Belajar.',
        },
        {
          target: 'help-replay',
          title: '7. Ulang Lawatan & Panduan Bila-bila Masa',
          body: 'Segerak Google pilihan berada di Ruang Peribadi. Buka panduan penuh dan ulang lawatan ini bila-bila masa melalui ? di PC atau menu ☰ di telefon.',
        },
      ],
    },
    help: {
      sections: [
        {
          title: '1. Pembaca Al-Quran, Fokus (⤢) & Tetapan (⚙)',
          body: 'Baca dalam Mushaf 15 baris, Alir atau Kad, lompat Surah/Halaman/Juz/Hizb di atas, dan ubah edisi, tatal berterusan serta Mod Kertas dalam ⚙.',
        },
        {
          title: '2. Mod Hifz & Suara: Cari Ayat + Dedah Kata demi Kata',
          body: 'Dalam Hifz ayat bermula kelihatan: ketik Suara untuk mencari ayat melalui bacaan (atau pilih jika ada beberapa padanan), atau Sembunyi Semua untuk menghafaz halaman ini.',
        },
        {
          title: '3. Carian Arab, Papan Kekunci, Rumi & Suara',
          body: 'Cari tanpa baris dalam Arab, papan kekunci skrin, Rumi/Arabizi atau butang Suara dalam mod tanpa tashkeel.',
        },
        {
          title: '4. Lapan Riwayat, Tulisan Maghribi & Perbandingan',
          body: 'Tukar 8 Riwayat luar talian, pilih fon Mushaf Al-Muhammadi di Aa dan bandingkan bacaan.',
        },
        {
          title: '5. Buku Mutashabihat, Banding & PDF',
          body: 'Kategori mengikut urutan Al-Quran, nota hafazan, perbandingan 2–5 ayat dan cetakan PDF.',
        },
        {
          title: '6. Perancang Pintar & Kuiz Suara Berterusan',
          body: 'Pelan selari dengan bantuan kejar semula; dalam Kuiz mikrofon kekal aktif dan hanya membuka perkataan yang dibaca tepat.',
        },
        {
          title: '7. 100 % Luar Talian, Ruang Peribadi & Ulang Lawatan',
          body: 'Berfungsi luar talian tanpa akaun. Segerak Google pilihan, versi & info undang-undang di Ruang Peribadi; sandaran JSON di ⚙; ulang lawatan melalui (?) atau ☰.',
        },
      ],
    },
  },
  zh: {
    voiceReveal: {
      hifzTipBody:
        '提示：进入背诵模式时经文默认可见——点击“语音”诵读任意经文即可直接跳转，或点击“全部隐藏”在当前页开始背诵。',
    },
    tour: {
      welcomeDesc:
        '初次使用？7个简明步骤带您认识8种传述、阅读设置、语音搜索、计划与笔记本。',
      steps: [
        {
          target: 'riwaya-picker',
          title: '1. 八种权威传述离线切换',
          body: '随时离线切换 Hafs、Warsh、Qalun、Shu‘bah、Al-Duri、As-Susi、Al-Bazzi 和 Qunbul。',
        },
        {
          target: 'appearance-controls',
          title: '2. 主题、纸张模式与字体 (Aa)',
          body: '调色盘提供8种主题和纸张模式；Aa 可缩放字号并切换阿拉伯语字体（含摩洛哥 Mushaf Al-Muhammadi）。',
        },
        {
          target: 'settings-gear',
          title: '3. 阅读设置 (⚙) 与专注模式',
          body: '在 ⚙ 中选择穆斯哈夫版本（经典/泰吉威德）、连续滚动（穆斯哈夫/流式/卡片）、顶部跳转单位与 JSON 备份；旁边的 ⤢ 开启专注模式。',
        },
        {
          target: 'search-box',
          title: '4. 阿拉伯语、拉丁与语音搜索',
          body: '支持无音符阿拉伯语、屏幕键盘、拉丁转写（如 ghafur rahim、3alim 7akim）以及语音搜索按钮。',
        },
        {
          target: 'sidebar-nav',
          title: '5. 古兰经、计划与语音测验',
          body: '在古兰经（穆斯哈夫/流式/卡片、标记与背诵语音）、智能计划（并行计划与补课）和测验（连续语音核对）之间切换。',
        },
        {
          target: 'sidebar-categories',
          title: '6. 相似经文笔记本',
          body: '按古兰经顺序将相似经文归入彩色分类，添加笔记、逐词对比差异并使用学习模式复习。',
        },
        {
          target: 'help-replay',
          title: '7. 随时重播导览与查看指南',
          body: '个人空间提供可选 Google 同步。随时可通过电脑顶部 ? 图标或手机 ☰ 菜单重播此导览并打开完整指南。',
        },
      ],
    },
    help: {
      sections: [
        {
          title: '1. 古兰经阅读、专注模式 (⤢) 与设置 (⚙)',
          body: '支持15行穆斯哈夫、流式和卡片视图，顶部按章/页/卷/分跳转；在 ⚙ 中配置版本、连续滚动和纸张模式。',
        },
        {
          title: '2. 背诵与语音：诵读定位 + 逐词自动揭示',
          body: '进入背诵时经文默认可见：点“语音”诵读即可直达目标经文（多匹配时供您选择）；点“全部隐藏”则在本页逐词语音背诵。',
        },
        {
          title: '3. 阿拉伯语、屏幕键盘、拉丁转写与语音搜索',
          body: '无音符精确匹配全部8种传述，支持拉丁/阿拉伯数字转写以及无音符模式下的语音搜索。',
        },
        {
          title: '4. 八种传述、摩洛哥字体与并排对比',
          body: '顶部离线切换8种传述，在 Aa 中选择摩洛哥 Mushaf Al-Muhammadi 字体，并对比传述差异。',
        },
        {
          title: '5. 相似经文笔记本、对比与 PDF',
          body: '按古兰经顺序整理分类和笔记，高亮2–5节经文的逐词差异，支持打印 PDF。',
        },
        {
          title: '6. 智能计划与连续语音测验',
          body: '并行计划与智能补课；测验中麦克风可跨题保持开启，仅揭示与目标高度一致的词语。',
        },
        {
          title: '7. 100% 离线、个人空间与重播导览',
          body: '无需登录即可完全离线使用；个人空间提供可选 Google 同步、版本检查与法律说明，⚙ 提供 JSON 备份，随时可通过 (?) 或 ☰ 重播本导览。',
        },
      ],
    },
  },
  ur: {
    voiceReveal: {
      hifzTipBody:
        'اشارہ: آیات شروع میں ظاہر رہتی ہیں — کسی بھی آیت کی تلاوت کر کے سیدھے وہاں جانے کے لیے «آواز» دبائیں، یا اس صفحے پر حفظ شروع کرنے کے لیے «سب چھپائیں» دبائیں۔',
    },
    tour: {
      welcomeDesc:
        'یہاں نئے ہیں؟ ۷ مختصر مراحل میں ۸ روایات، قراءت کی ترتیبات، صوتی تلاش، پلانر اور نوٹ بک جانیں۔',
      steps: [
        {
          target: 'riwaya-picker',
          title: '۱۔ آٹھ مستند روایات آف لائن',
          body: 'حفص، ورش، قالون، شعبہ، الدوری، السوسی، البزی اور قنبل کے درمیان کسی بھی وقت آف لائن تبدیل کریں۔',
        },
        {
          target: 'appearance-controls',
          title: '۲۔ تھیمز، پیپر موڈ اور خطوط (Aa)',
          body: 'پیلٹ سے ۸ تھیمز اور پیپر موڈ چنیں؛ Aa سے فونٹ سائز اور خط (بشمول مراکشی مصحف المحمدی) تبدیل کریں۔',
        },
        {
          target: 'settings-gear',
          title: '۳۔ ترتیبات (⚙) اور فوکس موڈ',
          body: '⚙ میں مصحف ایڈیشن، مسلسل اسکرول (مصحف/فلو/کارڈز)، اوپری اکائیاں اور JSON بیک اپ منتخب کریں۔ ساتھ موجود ⤢ فوکس موڈ کھولتا ہے۔',
        },
        {
          target: 'search-box',
          title: '۴۔ عربی، لاطینی اور صوتی تلاش',
          body: 'بغیر اعراب عربی، کی بورڈ، لاطینی حروف (ghafur rahim، 3alim 7akim) یا آواز بٹن سے تلاش کریں۔',
        },
        {
          target: 'sidebar-nav',
          title: '۵۔ قرآن، پلانر اور صوتی کوئز',
          body: 'قرآن (مصحف، فلو، کارڈز، نشان زد اور حفظ آواز)، اسمارٹ پلانر اور مسلسل صوتی کوئز کے درمیان منتقل ہوں۔',
        },
        {
          target: 'sidebar-categories',
          title: '۶۔ متشابہات نوٹ بک',
          body: 'ملتی جلتی آیات کو قرآنی ترتیب میں رنگین زمروں میں محفوظ کریں، نوٹس لکھیں اور موازنہ و مطالعہ کریں۔',
        },
        {
          target: 'help-replay',
          title: '۷۔ ٹور اور رہنما کسی بھی وقت دوبارہ دیکھیں',
          body: 'اختیاری Google سنک ذاتی جگہ میں ہے۔ مکمل رہنما اور یہ ٹور کسی بھی وقت کمپیوٹر پر ? یا موبائل پر ☰ مینو سے کھولیں۔',
        },
      ],
    },
    help: {
      sections: [
        {
          title: '۱۔ قرآن ریڈر، فوکس موڈ (⤢) اور ترتیبات (⚙)',
          body: 'مصحف، فلو یا کارڈز میں پڑھیں، اوپر سے سورت/صفحہ/پارہ/حزب پر جائیں، اور ⚙ میں ایڈیشن، مسلسل اسکرول اور پیپر موڈ منتخب کریں۔',
        },
        {
          title: '۲۔ حفظ اور آواز: آیت تلاش + لفظ بہ لفظ ظہور',
          body: 'حفظ میں آیات ظاہر رہتی ہیں: تلاوت سے کسی آیت پر جائیں (یا متعدد نتائج میں سے چنیں)، یا سب چھپائیں دبا کر صفحے کا حفظ کریں۔',
        },
        {
          title: '۳۔ عربی، کی بورڈ، لاطینی اور صوتی تلاش',
          body: 'بغیر اعراب عربی، اسکرین کی بورڈ، لاطینی یا بغیر تشکیل موڈ میں صوتی بٹن سے تلاش کریں۔',
        },
        {
          title: '۴۔ آٹھ روایات، مراکشی خط اور موازنہ',
          body: 'اوپر سے ۸ روایات آف لائن بدلیں، Aa میں مصحف المحمدی منتخب کریں اور روایات کا موازنہ کریں۔',
        },
        {
          title: '۵۔ متشابہات نوٹ بک، موازنہ اور PDF',
          body: 'قرآنی ترتیب میں زمرے، ذاتی نوٹس، ۲ تا ۵ آیات کا فرق اور PDF پرنٹ۔',
        },
        {
          title: '۶۔ اسمارٹ پلانر اور مسلسل صوتی کوئز',
          body: 'متوازی منصوبے اور کیچ اپ؛ کوئز میں مائیک مسلسل فعال رہتا ہے اور صرف درست الفاظ ظاہر کرتا ہے۔',
        },
        {
          title: '۷۔ مکمل آف لائن، ذاتی جگہ اور ٹور دوبارہ دیکھیں',
          body: 'بغیر اکاؤنٹ آف لائن چلتا ہے۔ Google سنک، ورژن اور قانونی معلومات ذاتی جگہ میں؛ JSON بیک اپ ⚙ میں؛ ٹور دوبارہ دیکھنے کے لیے (?) یا ☰ استعمال کریں۔',
        },
      ],
    },
  },
  bn: {
    voiceReveal: {
      hifzTipBody:
        'টিপ: আয়াতগুলো শুরুতে দৃশ্যমান থাকে — যেকোনো আয়াত তিলাওয়াত করে সরাসরি সেখানে যেতে ভয়েস চাপুন, অথবা এই পৃষ্ঠায় মুখস্থ শুরু করতে সব লুকান চাপুন।',
    },
    tour: {
      welcomeDesc:
        'নতুন এসেছেন? ৭টি সংক্ষিপ্ত ধাপে ৮টি রিওয়ায়াত, পড়ার সেটিংস, ভয়েস সার্চ, প্ল্যানার ও নোটবুক জানুন।',
      steps: [
        {
          target: 'riwaya-picker',
          title: '১. আটটি প্রামাণিক রিওয়ায়াত অফলাইনে',
          body: 'হাফস, ওয়ার্শ, কালুন, শু‘বাহ, আদ-দুরি, আস-সুসি, আল-বাযযি ও কুনবুলের মধ্যে যেকোনো সময় অফলাইনে বদলান।',
        },
        {
          target: 'appearance-controls',
          title: '২. থিম, পেপার মোড ও ফন্ট (Aa)',
          body: 'প্যালেট থেকে ৮টি থিম ও পেপার মোড বাছুন; Aa থেকে ফন্ট সাইজ ও স্ক্রিপ্ট (মরক্কান মুসহাফ আল-মুহাম্মাদি সহ) বদলান।',
        },
        {
          target: 'settings-gear',
          title: '৩. সেটিংস (⚙) ও ফোকাস মোড',
          body: '⚙-এ মুসহাফ সংস্করণ, ধারাবাহিক স্ক্রল (মুসহাফ/ফ্লো/কার্ড), জাম্প ইউনিট ও JSON ব্যাকআপ সেট করুন। পাশে ⤢ ফোকাস মোড চালু করে।',
        },
        {
          target: 'search-box',
          title: '৪. আরবি, ল্যাটিন ও ভয়েস অনুসন্ধান',
          body: 'হারাকাত ছাড়া আরবি, স্ক্রিন কীবোর্ড, ল্যাটিন (ghafur rahim, 3alim 7akim) অথবা ভয়েস বাটন দিয়ে খুঁজুন।',
        },
        {
          target: 'sidebar-nav',
          title: '৫. কুরআন, প্ল্যানার ও ভয়েস কুইজ',
          body: 'কুরআন (মুসহাফ, ফ্লো, কার্ড, মার্ক ও হিফজ ভয়েস), স্মার্ট প্ল্যানার এবং নিরবচ্ছিন্ন ভয়েস কুইজ ট্যাবে যান।',
        },
        {
          target: 'sidebar-categories',
          title: '৬. মুতাশাবিহাত নোটবুক',
          body: 'সদৃশ আয়াত কুরআনের ক্রমানুসারে রঙিন ক্যাটাগরিতে রাখুন, নোট লিখুন, তুলনা করুন এবং স্টাডি মোডে অনুশীলন করুন।',
        },
        {
          target: 'help-replay',
          title: '৭. যেকোনো সময় ট্যুর ও গাইড আবার দেখুন',
          body: 'ঐচ্ছিক Google সিঙ্ক ব্যক্তিগত স্থানে রয়েছে। সম্পূর্ণ গাইড ও এই ট্যুর যেকোনো সময় পিসিতে ? বা মোবাইলে ☰ মেনু থেকে আবার চালু করুন।',
        },
      ],
    },
    help: {
      sections: [
        {
          title: '১. কুরআন রিডার, ফোকাস (⤢) ও সেটিংস (⚙)',
          body: 'মুসহাফ, ফ্লো বা কার্ডে পড়ুন, উপর থেকে সূরা/পৃষ্ঠা/পারা/হিযব বাছুন এবং ⚙ থেকে সংস্করণ, ধারাবাহিক স্ক্রল ও পেপার মোড সেট করুন।',
        },
        {
          title: '২. হিফজ ও ভয়েস: আয়াত খোঁজা + শব্দে-শব্দে খোলা',
          body: 'হিফজে আয়াত দৃশ্যমান থাকে: ভয়েস দিয়ে তিলাওয়াত করে সরাসরি আয়াতে যান (একাধিক মিল থাকলে বেছে নিন), অথবা সব লুকান চেপে পৃষ্ঠা মুখস্থ করুন।',
        },
        {
          title: '৩. আরবি, কীবোর্ড, ল্যাটিন ও ভয়েস অনুসন্ধান',
          body: 'হারাকাত ছাড়া আরবি, স্ক্রিন কীবোর্ড, ল্যাটিন বা হারাকাতবিহীন মোডে ভয়েস বাটন দিয়ে খুঁজুন।',
        },
        {
          title: '৪. আটটি রিওয়ায়াত, মরক্কান স্ক্রিপ্ট ও তুলনা',
          body: 'উপর থেকে ৮টি রিওয়ায়াত অফলাইনে বদলান, Aa থেকে মুসহাফ আল-মুহাম্মাদি ফন্ট বাছুন এবং পাঠ তুলনা করুন।',
        },
        {
          title: '৫. মুতাশাবিহাত নোটবুক, তুলনা ও PDF',
          body: 'কুরআনের ক্রমে ক্যাটাগরি, নোট, ২–৫টি আয়াতের পার্থক্য এবং PDF প্রিন্ট।',
        },
        {
          title: '৬. স্মার্ট প্ল্যানার ও নিরবচ্ছিন্ন ভয়েস কুইজ',
          body: 'সমান্তরাল পরিকল্পনা ও ক্যাচ-আপ; কুইজে মাইক চালু থাকে এবং কেবল সঠিক শব্দগুলো খোলে।',
        },
        {
          title: '৭. ১০০% অফলাইন, ব্যক্তিগত স্থান ও ট্যুর পুনরায় দেখুন',
          body: 'অ্যাকাউন্ট ছাড়াই অফলাইনে চলে। Google সিঙ্ক, সংস্করণ ও আইনি তথ্য ব্যক্তিগত স্থানে; JSON ব্যাকআপ ⚙-এ; (?) বা ☰ থেকে ট্যুর আবার দেখুন।',
        },
      ],
    },
  },
  fa: {
    voiceReveal: {
      hifzTipBody:
        'نکته: آیات در ابتدا نمایان هستند — برای یافتن و پرش مستقیم به هر آیه با تلاوت، «صوت» را بزنید یا برای شروع حفظ در همین صفحه «پنهان کردن همه» را انتخاب کنید.',
    },
    tour: {
      welcomeDesc:
        'تازه وارد شده‌اید؟ در ۷ گام کوتاه ۸ روایت، تنظیمات قرائت، جستجوی صوتی، برنامه‌ریز و دفتر را بشناسید.',
      steps: [
        {
          target: 'riwaya-picker',
          title: '۱. هشت روایت معتبر آفلاین',
          body: 'در هر زمان به‌صورت آفلاین بین حفص، ورش، قالون، شعبه، دوری، سوسی، بزی و قنبل جابه‌جا شوید.',
        },
        {
          target: 'appearance-controls',
          title: '۲. پوسته، حالت کاغذ و خطوط (Aa)',
          body: 'از پالت رنگ ۸ پوسته و حالت کاغذ را انتخاب کنید؛ از Aa اندازه و قلم (از جمله خط مغربی مصحف محمدی) را تنظیم کنید.',
        },
        {
          target: 'settings-gear',
          title: '۳. تنظیمات (⚙) و حالت تمرکز',
          body: 'در ⚙ نسخه مصحف، اسکرول پیوسته (مصحف/پیوسته/کارت‌ها)، واحدهای پرش و پشتیبان JSON را تنظیم کنید. کنار آن ⤢ حالت تمرکز را فعال می‌کند.',
        },
        {
          target: 'search-box',
          title: '۴. جستجوی عربی، لاتین و صوتی',
          body: 'بدون اعراب به عربی، با صفحه‌کلید، حروف لاتین (ghafur rahim، 3alim 7akim) یا دکمه صوت جستجو کنید.',
        },
        {
          target: 'sidebar-nav',
          title: '۵. قرآن، برنامه‌ریز و آزمون صوتی',
          body: 'بین قرآن (مصحف، پیوسته، کارت‌ها، نشانه‌گذاری و حفظ صوتی)، برنامه‌ریز هوشمند و آزمون صوتی پیوسته جابه‌جا شوید.',
        },
        {
          target: 'sidebar-categories',
          title: '۶. دفتر متشابهات',
          body: 'آیات مشابه را به ترتیب قرآن در دسته‌های رنگی ذخیره کنید، یادداشت بنویسید، مقایسه کنید و در حالت مرور تمرین نمایید.',
        },
        {
          target: 'help-replay',
          title: '۷. مشاهده مجدد تور و راهنما در هر زمان',
          body: 'همگام‌سازی اختیاری Google در فضای شخصی قرار دارد. راهنمای کامل و این تور همیشه از ? در رایانه یا منوی ☰ در موبایل در دسترس است.',
        },
      ],
    },
    help: {
      sections: [
        {
          title: '۱. قرآن‌خوان، حالت تمرکز (⤢) و تنظیمات (⚙)',
          body: 'مصحف ۱۵ سطری، پیوسته یا کارت‌ها، پرش از بالا با سوره/صفحه/جزء/حزب و تنظیم نسخه، اسکرول پیوسته و حالت کاغذ در ⚙.',
        },
        {
          title: '۲. حالت حفظ و صوت: یافتن آیه + آشکارسازی کلمه‌به‌کلمه',
          body: 'در حفظ آیات ابتدا نمایانند: با صوت مستقیم به آیه بروید (یا در صورت چند تطابق انتخاب کنید)، یا «پنهان کردن همه» را برای تمرین صفحه بزنید.',
        },
        {
          title: '۳. جستجوی عربی، صفحه‌کلید، لاتین و صوتی',
          body: 'جستجوی بدون اعراب، صفحه‌کلید، لاتین یا دکمه صوت در حالت‌های بدون اعراب.',
        },
        {
          title: '۴. هشت روایت، خط مغربی و مقایسه',
          body: 'جابه‌جایی آفلاین بین ۸ روایت، انتخاب خط مصحف محمدی در Aa و مقایسه قرائات.',
        },
        {
          title: '۵. دفتر متشابهات، مقایسه و PDF',
          body: 'دسته‌بندی به ترتیب قرآن، یادداشت‌ها، مقایسه تفاوت‌های ۲ تا ۵ آیه و چاپ PDF.',
        },
        {
          title: '۶. برنامه‌ریز هوشمند و آزمون صوتی پیوسته',
          body: 'برنامه‌های موازی با جبران هوشمند؛ در آزمون میکروفون روشن می‌ماند و فقط کلمات دقیق خوانده‌شده را باز می‌کند.',
        },
        {
          title: '۷. ۱۰۰٪ آفلاین، فضای شخصی و تکرار تور',
          body: 'آفلاین و بدون نیاز به حساب. همگام‌سازی Google، نسخه و اطلاعات حقوقی در فضای شخصی؛ پشتیبان JSON در ⚙؛ تکرار تور از (?) یا منوی ☰.',
        },
      ],
    },
  },
};
