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
        'Baru di sini? Kenali semua fitur unggulan dalam tur singkat: 8 Riwayat, Hifz & cari ayat dengan suara, Perencana Cerdas, Kuis Suara berkelanjutan, dan Buku Mutashabihat.',
      steps: [
        {
          target: 'riwaya-picker',
          title: '1. Delapan Riwayat Otentik & Urungkan/Ulangi',
          body: 'Beralih offline kapan saja antara Hafs, Warsh, Qalun, Syu‘bah, Ad-Duri, As-Susi, Al-Bazzi, dan Qunbul, dengan tombol Undo/Redo tepat di sebelahnya.',
        },
        {
          target: 'appearance-controls',
          title: '2. Tema, Mode Kertas & Khat Arab (Aa)',
          body: 'Pilih 8 tema nyaman dan Mode Kertas (nuansa mushaf hangat meski di mode gelap). Di Aa atur ukuran teks dan khat, termasuk Mushaf Al-Muhammadi (Maghribi).',
        },
        {
          target: 'focus-settings',
          title: '3. Mode Fokus (⤢) & Pengaturan Baca (⚙)',
          body: 'Ketuk ⤢ untuk menyembunyikan semua bilah saat membaca atau kuis. Di ⚙ Pengaturan pilih edisi Mushaf (Klasik/Tajwid), gulir terus-menerus (Mushaf/Alir/Kartu), dan unit lompat (Surah/Halaman/Juz/Hizb).',
        },
        {
          target: 'sidebar-nav',
          title: '4. Mushaf · Alir · Kartu, Penanda & Suara Hifz',
          body: 'Baca dalam Mushaf 15 baris, Alir, atau Kartu. Di mode Hifz ayat mulai terlihat: ketuk Suara untuk membacakan ayat dan langsung melompat ke sana, atau ketuk Sembunyikan Semua untuk membuka kata demi kata dengan suara.',
        },
        {
          target: 'search-box',
          title: '5. Pencarian Tanpa Harakat, Latin/Arabizi & Suara',
          body: 'Cari ayat tanpa harakat dalam bahasa Arab, keyboard layar, huruf Latin (“ghafur rahim”, “3alim 7akim”), atau tombol Suara pada mode tanpa harakat, lalu bandingkan antar Riwayat.',
        },
        {
          target: 'sidebar-categories',
          title: '6. Buku Mutashabihat, Bandingkan & Mode Belajar',
          body: 'Kelompokkan ayat mirip ke kategori berwarna (selalu berurutan sesuai Al-Qur’an), tulis catatan hafalan, bandingkan 2–5 ayat kata demi kata, dan cetak lembar PDF.',
        },
        {
          target: 'sidebar-tools',
          title: '7. Perencana Cerdas, Kuis Suara Berkelanjutan & Sync',
          body: 'Jalankan rencana Tilawah/Hifz/Murajaah paralel dengan pemulihan cerdas. Di Kuis mikrofon tetap aktif antar soal dan hanya membuka kata yang dibaca tepat. Sinkronisasi Google opsional di Ruang Pribadi atau cadangan JSON.',
        },
        {
          target: 'help-replay',
          title: '8. Ulangi Tur & Panduan Kapan Saja',
          body: 'Anda dapat membuka panduan lengkap dan mengulang tur interaktif ini kapan saja dari ikon bantuan (?) di bilah atas (atau menu ☰ di ponsel).',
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
          body: 'Di Hifz ayat mulai terlihat: ketuk Suara untuk membacakan dan melompat ke ayat (mikrofon mati otomatis setelah ketemu), atau ketuk Sembunyikan Semua untuk setoran halaman ini.',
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
        'Baru di sini? Terokai semua ciri hebat dalam lawatan ringkas: 8 Riwayat, Hifz & cari ayat dengan suara, Perancang Pintar, Kuiz Suara berterusan dan Buku Mutashabihat.',
      steps: [
        {
          target: 'riwaya-picker',
          title: '1. Lapan Riwayat Sahih & Buat Asal/Semula',
          body: 'Tukar luar talian bila-bila masa antara Hafs, Warsh, Qalun, Syu‘bah, Ad-Duri, As-Susi, Al-Bazzi dan Qunbul dengan butang Undo/Redo di sebelahnya.',
        },
        {
          target: 'appearance-controls',
          title: '2. Tema, Mod Kertas & Tulisan Arab (Aa)',
          body: 'Pilih 8 tema selesa dan Mod Kertas (halaman hangat walaupun dalam mod gelap). Di Aa laraskan saiz dan fon termasuk Mushaf Al-Muhammadi Maghribi.',
        },
        {
          target: 'focus-settings',
          title: '3. Mod Fokus (⤢) & Tetapan Bacaan (⚙)',
          body: 'Ketik ⤢ untuk menyembunyikan semua bar semasa membaca atau kuiz. Dalam ⚙ Tetapan pilih edisi Mushaf (Klasik/Tajwid), tatal berterusan (Mushaf/Alir/Kad) dan unit lompatan (Surah/Halaman/Juz/Hizb).',
        },
        {
          target: 'sidebar-nav',
          title: '4. Mushaf · Alir · Kad, Penanda & Suara Hifz',
          body: 'Baca dalam Mushaf 15 baris, Alir atau Kad. Dalam mod Hifz ayat bermula kelihatan: ketik Suara untuk membaca ayat dan terus pergi ke sana, atau Sembunyi Semua untuk membuka perkataan demi perkataan dengan suara.',
        },
        {
          target: 'search-box',
          title: '5. Carian Tanpa Baris, Rumi/Arabizi & Carian Suara',
          body: 'Cari tanpa baris dalam Arab, papan kekunci skrin, huruf Rumi (“ghafur rahim”, “3alim 7akim”) atau butang Suara dalam mod tanpa tashkeel, dan bandingkan Riwayat.',
        },
        {
          target: 'sidebar-categories',
          title: '6. Buku Mutashabihat, Banding & Mod Belajar',
          body: 'Susun ayat serupa dalam kategori berwarna (sentiasa mengikut urutan Al-Quran), tambah nota, bandingkan 2–5 ayat perkataan demi perkataan dan cetak PDF.',
        },
        {
          target: 'sidebar-tools',
          title: '7. Perancang Pintar, Kuiz Suara Berterusan & Segerak',
          body: 'Urus pelan Bacaan/Hifz/Ulangkaji selari dengan cadangan kejar semula. Dalam Kuiz mikrofon kekal aktif merentas soalan dan hanya membuka perkataan yang dibaca tepat. Segerak Google pilihan di Ruang Peribadi atau sandaran JSON.',
        },
        {
          target: 'help-replay',
          title: '8. Ulang Lawatan & Panduan Bila-bila Masa',
          body: 'Anda boleh membuka panduan penuh dan mengulang lawatan interaktif ini bila-bila masa melalui ikon bantuan (?) di bar atas (atau menu ☰ di telefon).',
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
          body: 'Dalam Hifz ayat bermula kelihatan: ketik Suara untuk mencari ayat melalui bacaan (mikrofon padam automatik), atau Sembunyi Semua untuk menghafaz halaman ini.',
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
        '初次使用？一分钟了解所有亮点功能：8种传述、背诵与语音定位经文、智能计划、连续语音测验与相似经文笔记。',
      steps: [
        {
          target: 'riwaya-picker',
          title: '1. 八种权威传述与撤销/重做',
          body: '随时离线切换 Hafs、Warsh、Qalun、Shu‘bah、Al-Duri、As-Susi、Al-Bazzi 和 Qunbul，右侧箭头支持安全撤销与重做。',
        },
        {
          target: 'appearance-controls',
          title: '2. 主题配色、纸张模式与经文字体 (Aa)',
          body: '调色盘提供8种护眼主题与纸张模式（夜间也能呈现柔和纸面）；Aa 可调节字号、行距并切换字体（含摩洛哥 Mushaf Al-Muhammadi 字体）。',
        },
        {
          target: 'focus-settings',
          title: '3. 专注模式 (⤢) 与阅读设置 (⚙)',
          body: '点击 ⤢ 一键隐藏所有工具栏专注阅读或测验。在 ⚙ 设置中可切换穆斯哈夫版本（经典/泰吉威德）、分别为穆斯哈夫/流式/卡片开启连续滚动，并自定义顶部跳转单位（章/页/卷/分）。',
        },
        {
          target: 'sidebar-nav',
          title: '4. 穆斯哈夫 · 流式 · 卡片、标记与背诵语音',
          body: '在15行标准穆斯哈夫、流式和卡片间切换。进入背诵模式时经文先保持可见：点“语音”诵读任意经文即可直接定位，或点“全部隐藏”开启逐词语音揭示。',
        },
        {
          target: 'search-box',
          title: '5. 无音符精确搜索、拉丁转写与语音搜索',
          body: '支持无音符阿拉伯语搜索、屏幕键盘、拉丁/马格里布转写（如 ghafur rahim、3alim 7akim），以及无音符模式下的语音搜索，并可并排对比不同传述。',
        },
        {
          target: 'sidebar-categories',
          title: '6. 相似经文笔记本、逐词对比与学习模式',
          body: '将相似经文归类到彩色分类与子组（始终按古兰经原顺序排列），记录记忆笔记，逐词对比2–5节经文，并打印清晰 PDF 学习单。',
        },
        {
          target: 'sidebar-tools',
          title: '7. 智能计划、连续语音测验与云同步',
          body: '并行管理诵读/背诵/复习计划并获得智能补课建议。在测验中麦克风可跨题保持开启，仅揭示准确诵读的词语。可在个人空间可选开启 Google 同步或导出 JSON 备份。',
        },
        {
          target: 'help-replay',
          title: '8. 随时重播导览与查看完整指南',
          body: '随时可以点击顶部栏的 ? 帮助图标（手机端在 ☰ 菜单内）重新打开完整指南并再次播放此交互导览。',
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
          body: '进入背诵时经文默认可见：点“语音”诵读即可直达目标经文（找到后自动关闭麦克风）；点“全部隐藏”则在本页逐词语音背诵。',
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
        'یہاں نئے ہیں؟ مختصر رہنمائی میں تمام خصوصیات جانیں: ۸ روایات، حفظ اور آواز سے آیت تلاش، اسمارٹ پلانر، مسلسل صوتی کوئز اور متشابہات نوٹ بک۔',
      steps: [
        {
          target: 'riwaya-picker',
          title: '۱۔ آٹھ مستند روایات اور اَن ڈو/ری ڈو',
          body: 'حفص، ورش، قالون، شعبہ، الدوری، السوسی، البزی اور قنبل کے درمیان آف لائن تبدیل کریں، اور ساتھ موجود تیروں سے تبدیلیاں واپس لائیں۔',
        },
        {
          target: 'appearance-controls',
          title: '۲۔ تھیمز، پیپر موڈ اور قرآنی خطوط (Aa)',
          body: 'پیلٹ سے ۸ آرام دہ تھیمز اور پیپر موڈ منتخب کریں۔ Aa سے فونٹ سائز اور خط تبدیل کریں، بشمول مراکشی مصحف المحمدی۔',
        },
        {
          target: 'focus-settings',
          title: '۳۔ فوکس موڈ (⤢) اور قراءت کی ترتیبات (⚙)',
          body: 'تلاوت یا کوئز کے دوران تمام پٹیاں چھپانے کے لیے ⤢ دبائیں۔ ⚙ ترتیبات میں مصحف ایڈیشن، مسلسل اسکرول (مصحف/فلو/کارڈز) اور اوپری نیویگیشن اکائیاں (سورت/صفحہ/پارہ/حزب) منتخب کریں۔',
        },
        {
          target: 'sidebar-nav',
          title: '۴۔ مصحف · فلو · کارڈز، نشان زد اور حفظ آواز',
          body: '۱۵ سطری مصحف، فلو یا کارڈز میں پڑھیں۔ حفظ میں آیات شروع میں ظاہر ہوتی ہیں: کسی آیت پر سیدھے جانے کے لیے آواز دبائیں، یا لفظ بہ لفظ صوتی حفظ کے لیے سب چھپائیں دبائیں۔',
        },
        {
          target: 'search-box',
          title: '۵۔ اعراب کے بغیر تلاش، لاطینی اور صوتی تلاش',
          body: 'بغیر اعراب عربی، آن اسکرین کی بورڈ، لاطینی حروف (ghafur rahim، 3alim 7akim) یا بغیر اعراب موڈ میں آواز بٹن سے تلاش کریں اور روایات کا موازنہ کریں۔',
        },
        {
          target: 'sidebar-categories',
          title: '۶۔ متشابہات نوٹ بک، موازنہ اور مطالعہ موڈ',
          body: 'ملتی جلتی آیات کو رنگین زمروں میں محفوظ کریں (ہمیشہ قرآنی ترتیب میں)، نوٹس لکھیں، ۲ تا ۵ آیات کا لفظ بہ لفظ موازنہ کریں اور PDF پرنٹ کریں۔',
        },
        {
          target: 'sidebar-tools',
          title: '۷۔ اسمارٹ پلانر، مسلسل صوتی کوئز اور کلاؤڈ سنک',
          body: 'متوازی تلاوت/حفظ/دہرائی منصوبے چلائیں۔ کوئز میں مائیکروفون سوالات کے دوران کھلا رہتا ہے اور صرف درست تلاوت کیے گئے الفاظ ظاہر کرتا ہے۔ ذاتی جگہ میں اختیاری Google سنک یا JSON بیک اپ۔',
        },
        {
          target: 'help-replay',
          title: '۸۔ یہ رہنمائی کسی بھی وقت دوبارہ دیکھیں',
          body: 'آپ مکمل رہنما اور اس انٹرایکٹو ٹور کو کسی بھی وقت اوپر موجود ? آئیکن (یا موبائل پر ☰ مینو) سے دوبارہ شروع کر سکتے ہیں۔',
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
          body: 'حفظ میں آیات ظاہر رہتی ہیں: تلاوت سے کسی آیت پر جائیں (ملتے ہی مائیک خود بند ہو جاتا ہے)، یا سب چھپائیں دبا کر صفحے کا حفظ کریں۔',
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
        'নতুন এসেছেন? সংক্ষিপ্ত ট্যুরে সব বৈশিষ্ট্য জানুন: ৮টি রিওয়ায়াত, হিফজ ও ভয়েস আয়াত খোঁজা, স্মার্ট প্ল্যানার, নিরবচ্ছিন্ন ভয়েস কুইজ এবং মুতাশাবিহাত নোটবুক।',
      steps: [
        {
          target: 'riwaya-picker',
          title: '১. আটটি প্রামাণিক রিওয়ায়াত ও আনডু/রিডু',
          body: 'হাফস, ওয়ার্শ, কালুন, শু‘বাহ, আদ-দুরি, আস-সুসি, আল-বাযযি ও কুনবুলের মধ্যে অফলাইনে বদলান এবং পাশের তীর দিয়ে পরিবর্তন ফিরিয়ে আনুন।',
        },
        {
          target: 'appearance-controls',
          title: '২. থিম, পেপার মোড ও আরবি ফন্ট (Aa)',
          body: 'প্যালেট থেকে ৮টি আরামদায়ক থিম ও পেপার মোড বেছে নিন। Aa থেকে ফন্ট সাইজ ও স্ক্রিপ্ট (মরক্কান মুসহাফ আল-মুহাম্মাদি সহ) পরিবর্তন করুন।',
        },
        {
          target: 'focus-settings',
          title: '৩. ফোকাস মোড (⤢) ও পড়ার সেটিংস (⚙)',
          body: 'পড়া বা কুইজের সময় সব বার লুকাতে ⤢ চাপুন। ⚙ সেটিংসে মুসহাফ সংস্করণ, ধারাবাহিক স্ক্রল (মুসহাফ/ফ্লো/কার্ড) ও উপরের জাম্প ইউনিট (সূরা/পৃষ্ঠা/পারা/হিযব) ঠিক করুন।',
        },
        {
          target: 'sidebar-nav',
          title: '৪. মুসহাফ · ফ্লো · কার্ড, মার্ক ও হিফজ ভয়েস',
          body: '১৫-লাইনের মুসহাফ, ফ্লো বা কার্ডে পড়ুন। হিফজ মোডে আয়াত শুরুতে দৃশ্যমান থাকে: ভয়েস চেপে যেকোনো আয়াত তিলাওয়াত করে সরাসরি যান, অথবা সব লুকান চেপে শব্দে-শব্দে ভয়েস দিয়ে খুলুন।',
        },
        {
          target: 'search-box',
          title: '৫. হারাকাত ছাড়া অনুসন্ধান, ল্যাটিন ও ভয়েস সার্চ',
          body: 'আরবিতে হারাকাত ছাড়া, স্ক্রিন কীবোর্ড, ল্যাটিন (ghafur rahim, 3alim 7akim) অথবা হারাকাতবিহীন মোডে ভয়েস বাটন দিয়ে খুঁজুন এবং রিওয়ায়াত তুলনা করুন।',
        },
        {
          target: 'sidebar-categories',
          title: '৬. মুতাশাবিহাত নোটবুক, তুলনা ও স্টাডি মোড',
          body: 'সদৃশ আয়াত রঙিন ক্যাটাগরিতে সাজান (সর্বদা কুরআনের ক্রমানুসারে), নোট লিখুন, ২–৫টি আয়াত শব্দে-শব্দে তুলনা করুন এবং PDF প্রিন্ট করুন।',
        },
        {
          target: 'sidebar-tools',
          title: '৭. স্মার্ট প্ল্যানার, নিরবচ্ছিন্ন ভয়েস কুইজ ও সিঙ্ক',
          body: 'সমান্তরাল তিলাওয়াত/হিফজ/রিভিশন পরিকল্পনা চালান। কুইজে মাইক্রোফোন প্রশ্নজুড়ে চালু থাকে এবং কেবল সঠিকভাবে তিলাওয়াত করা শব্দগুলোই খোলে। ব্যক্তিগত স্থানে ঐচ্ছিক Google সিঙ্ক বা JSON ব্যাকআপ।',
        },
        {
          target: 'help-replay',
          title: '৮. যেকোনো সময় এই ট্যুর আবার দেখুন',
          body: 'আপনি যেকোনো সময় উপরের ? সাহায্য আইকন (অথবা মোবাইলে ☰ মেনু) থেকে সম্পূর্ণ গাইড ও এই ইন্টারেক্টিভ ট্যুর আবার চালু করতে পারবেন।',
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
          body: 'হিফজে আয়াত দৃশ্যমান থাকে: ভয়েস দিয়ে তিলাওয়াত করে সরাসরি আয়াতে যান (পাওয়ার পর মাইক বন্ধ হয়), অথবা সব লুকান চেপে পৃষ্ঠা মুখস্থ করুন।',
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
        'تازه وارد شده‌اید؟ در یک تور کوتاه همه قابلیت‌ها را بشناسید: ۸ روایت، حفظ و یافتن آیه با صوت، برنامه‌ریز هوشمند، آزمون صوتی پیوسته و دفتر متشابهات.',
      steps: [
        {
          target: 'riwaya-picker',
          title: '۱. هشت روایت معتبر و بازگشت/تکرار',
          body: 'به‌صورت آفلاین بین حفص، ورش، قالون، شعبه، دوری، سوسی، بزی و قنبل جابه‌جا شوید و با فلش‌های کنار آن تغییرات را برگردانید.',
        },
        {
          target: 'appearance-controls',
          title: '۲. پوسته، حالت کاغذ و خطوط قرآنی (Aa)',
          body: 'از پالت رنگ، ۸ پوسته آرامش‌بخش و حالت کاغذ را انتخاب کنید. در Aa اندازه و قلم را تغییر دهید، از جمله خط مغربی مصحف محمدی.',
        },
        {
          target: 'focus-settings',
          title: '۳. حالت تمرکز (⤢) و تنظیمات قرائت (⚙)',
          body: 'با ⤢ هنگام تلاوت یا آزمون همه نوارها را پنهان کنید. در ⚙ تنظیمات، نسخه مصحف، اسکرول پیوسته (مصحف/پیوسته/کارت‌ها) و واحدهای پرش بالا (سوره/صفحه/جزء/حزب) را تعیین کنید.',
        },
        {
          target: 'sidebar-nav',
          title: '۴. مصحف · پیوسته · کارت‌ها، نشانه‌گذاری و حفظ صوتی',
          body: 'در مصحف ۱۵ سطری، پیوسته یا کارت‌ها بخوانید. در حالت حفظ آیات ابتدا نمایانند: «صوت» را بزنید تا با تلاوت مستقیم به هر آیه بروید یا «پنهان کردن همه» را بزنید تا کلمه‌به‌کلمه با صوت آشکار شوند.',
        },
        {
          target: 'search-box',
          title: '۵. جستجوی بدون اعراب، لاتین و جستجوی صوتی',
          body: 'بدون اعراب به عربی، با صفحه‌کلید، حروف لاتین (ghafur rahim، 3alim 7akim) یا دکمه صوت در حالت‌های بدون اعراب جستجو کنید و روایات را مقایسه نمایید.',
        },
        {
          target: 'sidebar-categories',
          title: '۶. دفتر متشابهات، مقایسه و حالت مرور',
          body: 'آیات مشابه را در دسته‌های رنگی (همیشه به ترتیب قرآن) ذخیره کنید، یادداشت بنویسید، ۲ تا ۵ آیه را کلمه‌به‌کلمه مقایسه کنید و PDF چاپ نمایید.',
        },
        {
          target: 'sidebar-tools',
          title: '۷. برنامه‌ریز هوشمند، آزمون صوتی پیوسته و همگام‌سازی',
          body: 'برنامه‌های موازی تلاوت/حفظ/مرور را با جبران هوشمند مدیریت کنید. در آزمون میکروفون میان پرسش‌ها روشن می‌ماند و فقط کلمات دقیق تلاوت‌شده را آشکار می‌کند. همگام‌سازی اختیاری Google در فضای شخصی یا پشتیبان JSON.',
        },
        {
          target: 'help-replay',
          title: '۸. مشاهده مجدد تور و راهنما در هر زمان',
          body: 'هر زمان خواستید می‌توانید راهنمای کامل و این تور تعاملی را از آیکون راهنما (?) در نوار بالا (یا منوی ☰ در موبایل) دوباره اجرا کنید.',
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
          body: 'در حفظ آیات ابتدا نمایانند: با صوت مستقیم به آیه بروید (میکروفون پس از یافتن خاموش می‌شود) یا «پنهان کردن همه» را برای تمرین صفحه بزنید.',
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
