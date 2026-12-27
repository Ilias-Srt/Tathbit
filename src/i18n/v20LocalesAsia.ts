import type { Language } from '../types/quran';
import type { TranslationDict } from './en';
import type { DeepPartial } from './mergeDict';

type V20Patch = DeepPartial<
  Pick<TranslationDict, 'sync' | 'personalSpace' | 'updates' | 'support' | 'legal'>
>;

/**
 * Complete native v2.0 translations (Supabase Google Cloud Sync, GDPR Account Deletion,
 * Service Worker Updates, PayPal Support, Imprint & 7-point GDPR Privacy Policy)
 * for Asian & RTL languages: id, ms, zh, ur, bn, fa.
 */
export const v20LocalesAsia: Partial<Record<Language, V20Patch>> = {
  id: {
    sync: {
      title: 'Sinkronisasi Cloud Opsional (Google)',
      subtitle:
        'Masuk secara opsional dengan Google (melalui Supabase) untuk menyinkronkan buku catatan, sorotan, perencana, dan pengaturan antara PC dan ponsel. Berjalan 100% offline tanpa login.',
      googleSignInBtn: 'Masuk dengan Google',
      googlePrivacyNote:
        'Hanya login Google standar (tanpa akses Google Drive). Anda dapat keluar atau menghapus permanen data cloud dan akun kapan saja.',
      notConfiguredHint:
        'Sinkronisasi cloud belum dikonfigurasi pada instans ini — Tathbit berjalan 100% lokal offline.',
      connectedBadge: 'Cloud Sync Aktif',
      lastSynced: 'Disinkronkan {time}',
      pendingOffline: 'Perubahan offline menunggu',
      syncNowBtn: 'Sinkronkan Sekarang',
      syncSuccess: 'Sinkronisasi cloud selesai.',
      signOutBtn: 'Keluar',
      signedOutToast: 'Berhasil keluar. Catatan lokal Anda tetap tersimpan di perangkat ini.',
      deleteAccountBtn: 'Hapus Data Cloud & Akun',
      deleteAccountConfirm:
        'Hapus permanen SEMUA data cloud yang tersinkronisasi dan akun Supabase Anda? Data lokal di perangkat ini tetap aman.',
      deleteAccountDone: 'Data cloud dan akun telah dihapus. Anda telah keluar.',
    },
    personalSpace: {
      subtitle: 'Profil Hifz lokal Anda, ringkasan kemajuan, dan Google Cloud Sync opsional.',
      cloudReadyBadge: 'Cloud Sync Aktif',
    },
    updates: {
      sectionTitle: 'Versi Aplikasi & Pembaruan',
      sectionDesc: 'Periksa melalui Service Worker apakah versi baru Tathbit tersedia (tanpa pelacakan).',
      availableDesc: 'Versi baru {version} siap! Muat ulang sekali untuk memperbarui — catatan Anda tetap aman.',
      upToDateDesc: 'Anda menggunakan versi terbaru ({version}).',
      bannerText: 'Tathbit {version} tersedia — muat ulang sekali untuk memperbarui.',
      checkBtn: 'Periksa Pembaruan',
      reloadBtn: 'Muat Ulang & Perbarui',
    },
    support: {
      sidebarBtn: 'Dukungan & Masukan',
      settingsTitle: 'Dukungan & Informasi Hukum',
      settingsDesc:
        'Tathbit 100% gratis dan bebas iklan. Jika membantu hafalan Anda, Anda dapat mendukung biaya hosting secara sukarela melalui PayPal.',
      promptTitle: 'Apakah Tathbit bermanfaat bagi Anda?',
      promptBody:
        'Tathbit gratis, bebas iklan, dan menjaga privasi. Kontribusi sukarela via PayPal membantu biaya hosting tetap berjalan.',
      paypalBtn: 'Dukung via PayPal',
      laterBtn: 'Nanti',
      neverBtn: 'Jangan tampilkan lagi',
      modalTitle: 'Dukungan & Masukan',
      modalSubtitle: 'Tathbit 100% gratis dan bebas iklan. Laporkan masalah atau kirim saran kapan saja.',
      supportCardTitle: 'Dukungan Sukarela Proyek',
      comingSoonBadge: 'Belum tersedia',
      comingSoonBody: 'Dukungan finansial sukarela belum diaktifkan. Tathbit tetap 100% gratis dan bebas iklan.',
      feedbackTitle: 'Laporkan Masalah atau Kirim Masukan',
      feedbackDesc: 'Menemukan bug atau punya ide agar Tathbit lebih mudah digunakan? Kirim pesan ke email proyek kami.',
      kindBug: 'Laporkan Masalah',
      kindIdea: 'Saran / Ide',
      kindGeneral: 'Masukan Umum',
      messagePlaceholder: 'Jelaskan masalah atau saran Anda di sini…',
      sendEmailBtn: 'Kirim lewat Email',
      copyEmailBtn: 'Salin Email',
      emailCopied: 'Email disalin!',
    },
    legal: {
      imprintBtn: 'Impresum',
      privacyBtn: 'Privasi',
      subtitle: 'Pemberitahuan hukum dan kebijakan privasi sesuai GDPR untuk Tathbit (تثبيت).',
      imprintTitle: 'Impresum (Informasi Hukum)',
      imprintProviderHeading: 'Informasi sesuai § 5 DDG (Jerman)',
      imprintContactHeading: 'Kontak',
      imprintContactBody: 'Email: {email} · Domain: {domain}',
      imprintScopeHeading: 'Proyek Non-Komersial',
      imprintScopeBody:
        'Tathbit ({domain}) adalah aplikasi web independen bebas iklan untuk belajar dan menghafal Al-Qur’an. Semua teks berasal dari sumber terbuka tepercaya (KFGQPC / Tanzil).',
      privacyTitle: 'Kebijakan Privasi (GDPR)',
      privacyControllerTitle: '1. Pengendali Data',
      privacyControllerBody: '{name}\n{address1}\n{address2}\n{city}\nEmail: {email}',
      privacyLocalTitle: '2. Penggunaan Lokal Tanpa Login',
      privacyLocalBody:
        'Anda dapat memakai Tathbit tanpa akun. Semua kategori, ayat, catatan, sorotan, dan rencana disimpan hanya di browser Anda (IndexedDB dan LocalStorage).',
      privacyCloudflareTitle: '3. Hosting & Analitik Tanpa Cookie (Cloudflare)',
      privacyCloudflareBody:
        'Dihosting di Cloudflare Pages (Cloudflare, Inc.). Log teknis diproses untuk pengiriman yang aman. Cloudflare Web Analytics bekerja sepenuhnya tanpa cookie maupun pelacakan lintas situs.',
      privacySupabaseTitle: '4. Login Google & Cloud Sync Opsional (Supabase)',
      privacySupabaseBody:
        'Jika Anda masuk sukarela dengan Google, info profil (nama, email, avatar) dan catatan tersinkronisasi disimpan di Supabase dengan Row Level Security ketat. Tidak meminta akses Google Drive. Anda dapat keluar atau menghapus akun & data cloud kapan saja di aplikasi.',
      privacyVoiceTitle: '5. Pengenalan Suara Opsional (Voice Reveal)',
      privacyVoiceBody:
        'Hanya aktif saat menekan mikrofon di mode Flow + Hifz. Menggunakan Web Speech API bawaan browser (audio diproses oleh penyedia browser/perangkat dan tidak pernah disimpan oleh Tathbit).',
      privacyPaypalTitle: '6. Tautan Dukungan Sukarela (PayPal)',
      privacyPaypalBody:
        'Tombol PayPal adalah tautan eksternal biasa; data hanya dikirim ke PayPal jika Anda mengkliknya secara aktif.',
      privacyRightsTitle: '7. Hak GDPR Anda',
      privacyRightsBody:
        'Anda berhak atas akses, perbaikan, penghapusan ("Hapus Data Cloud & Akun"), portabilitas (ekspor JSON), pencabutan persetujuan, dan pengaduan ke otoritas pengawas. Kontak: {email}.',
    },
  },
  ms: {
    sync: {
      title: 'Penyegerakan Awan Pilihan (Google)',
      subtitle:
        'Log masuk secara pilihan dengan Google (melalui Supabase) untuk menyegerakkan buku nota, serlahan, perancang dan tetapan antara PC dan telefon. Berfungsi 100% luar talian tanpa akaun.',
      googleSignInBtn: 'Log masuk dengan Google',
      googlePrivacyNote:
        'Log masuk Google standard sahaja (tiada akses Google Drive). Anda boleh log keluar atau memadam data awan dan akaun secara kekal bila-bila masa.',
      notConfiguredHint:
        'Penyegerakan awan tidak dikonfigurasi pada versi ini — Tathbit berjalan 100% setempat luar talian.',
      connectedBadge: 'Sync Awan Aktif',
      lastSynced: 'Disegerakkan {time}',
      pendingOffline: 'Perubahan luar talian beratur',
      syncNowBtn: 'Segerak Sekarang',
      syncSuccess: 'Penyegerakan awan selesai.',
      signOutBtn: 'Log Keluar',
      signedOutToast: 'Telah log keluar. Buku nota tempatan anda kekal disimpan pada peranti ini.',
      deleteAccountBtn: 'Padam Data Awan & Akaun',
      deleteAccountConfirm:
        'Padam secara kekal SEMUA data awan yang disegerakkan dan akaun Supabase anda? Data tempatan pada peranti ini kekal selamat.',
      deleteAccountDone: 'Data awan dan akaun telah dipadamkan. Anda telah log keluar.',
    },
    personalSpace: {
      subtitle: 'Profil Hifz tempatan anda, ringkasan kemajuan dan Google Cloud Sync pilihan.',
      cloudReadyBadge: 'Sync Awan Aktif',
    },
    updates: {
      sectionTitle: 'Versi Aplikasi & Kemas Kini',
      sectionDesc: 'Semak melalui Service Worker sama ada versi Tathbit baharu tersedia (tanpa penjejakan).',
      availableDesc: 'Versi baharu {version} sedia! Muat semula sekali untuk mengemas kini — data anda kekal selamat.',
      upToDateDesc: 'Anda menggunakan versi terkini ({version}).',
      bannerText: 'Tathbit {version} tersedia — muat semula sekali untuk mengemas kini.',
      checkBtn: 'Semak Kemas Kini',
      reloadBtn: 'Muat Semula & Kemas Kini',
    },
    support: {
      sidebarBtn: 'Sokongan & Maklum Balas',
      settingsTitle: 'Sokongan & Perundangan',
      settingsDesc:
        'Tathbit 100% percuma dan bebas iklan. Jika ia membantu hafazan anda, anda boleh menyokong kos pengehosan secara sukarela melalui PayPal.',
      promptTitle: 'Adakah Tathbit membantu anda?',
      promptBody:
        'Tathbit percuma, bebas iklan dan mengutamakan privasi. Sumbangan sukarela melalui PayPal membantu menampung kos pengehosan.',
      paypalBtn: 'Sokong melalui PayPal',
      laterBtn: 'Kemudian',
      neverBtn: 'Jangan papar lagi',
      modalTitle: 'Sokongan & Maklum Balas',
      modalSubtitle: 'Tathbit 100% percuma dan tanpa iklan. Laporkan masalah atau kongsi cadangan bila-bila masa.',
      supportCardTitle: 'Sokongan Sukarela Projek',
      comingSoonBadge: 'Belum tersedia',
      comingSoonBody: 'Sokongan kewangan sukarela belum diaktifkan. Tathbit kekal percuma sepenuhnya dan tanpa iklan.',
      feedbackTitle: 'Laporkan Masalah atau Hantar Maklum Balas',
      feedbackDesc: 'Jumpa pepijat atau ada cadangan untuk menambah baik Tathbit? Hantar mesej terus ke e-mel projek kami.',
      kindBug: 'Laporkan Masalah',
      kindIdea: 'Cadangan / Idea',
      kindGeneral: 'Maklum Balas Umum',
      messagePlaceholder: 'Terangkan masalah atau cadangan anda di sini…',
      sendEmailBtn: 'Hantar melalui E-mel',
      copyEmailBtn: 'Salin E-mel',
      emailCopied: 'E-mel disalin!',
    },
    legal: {
      imprintBtn: 'Imprin',
      privacyBtn: 'Privasi',
      subtitle: 'Notis undang-undang dan dasar privasi patuh GDPR untuk Tathbit (تثبيت).',
      imprintTitle: 'Imprin (Notis Undang-undang)',
      imprintProviderHeading: 'Maklumat menurut § 5 DDG (Jerman)',
      imprintContactHeading: 'Hubungi',
      imprintContactBody: 'E-mel: {email} · Domain: {domain}',
      imprintScopeHeading: 'Projek Bukan Komersial',
      imprintScopeBody:
        'Tathbit ({domain}) ialah aplikasi web bebas iklan untuk pembelajaran dan hafazan Al-Quran. Semua teks diambil daripada sumber terbuka sahih (KFGQPC / Tanzil).',
      privacyTitle: 'Dasar Privasi (GDPR)',
      privacyControllerTitle: '1. Pengawal Data',
      privacyControllerBody: '{name}\n{address1}\n{address2}\n{city}\nE-mel: {email}',
      privacyLocalTitle: '2. Penggunaan Setempat Tanpa Log Masuk',
      privacyLocalBody:
        'Anda boleh menggunakan Tathbit tanpa log masuk. Semua kategori, ayat, nota, serlahan dan pelan disimpan hanya dalam pelayar anda (IndexedDB dan LocalStorage).',
      privacyCloudflareTitle: '3. Pengehosan & Analitik Tanpa Kuki (Cloudflare)',
      privacyCloudflareBody:
        'Dihoskan pada Cloudflare Pages (Cloudflare, Inc.). Log teknikal diproses untuk keselamatan. Cloudflare Web Analytics berfungsi sepenuhnya tanpa kuki atau profil penjejakan.',
      privacySupabaseTitle: '4. Log Masuk Google & Sync Awan Pilihan (Supabase)',
      privacySupabaseBody:
        'Jika anda log masuk secara sukarela dengan Google, maklumat akaun (nama, e-mel, avatar) dan nota yang disegerakkan disimpan dalam Supabase dengan Row Level Security ketat. Tiada akses Google Drive. Anda boleh log keluar atau memadam data awan dan akaun dalam aplikasi bila-bila masa.',
      privacyVoiceTitle: '5. Pengecaman Suara Pilihan (Voice Reveal)',
      privacyVoiceBody:
        'Aktif hanya apabila mikrofon ditekan dalam mod Flow + Hifz. Menggunakan Web Speech API terbina dalam pelayar (audio diproses oleh penyedia pelayar/sistem dan tidak pernah disimpan oleh Tathbit).',
      privacyPaypalTitle: '6. Pautan Sokongan Sukarela (PayPal)',
      privacyPaypalBody:
        'Butang PayPal ialah pautan luar biasa; data hanya dihantar ke PayPal jika anda mengkliknya secara aktif.',
      privacyRightsTitle: '7. Hak GDPR Anda',
      privacyRightsBody:
        'Anda mempunyai hak akses, pembetulan, pemadaman ("Padam Data Awan & Akaun"), mudah alih data (eksport JSON), menarik balik persetujuan dan membuat aduan kepada pihak berkuasa. Hubungi: {email}.',
    },
  },
  zh: {
    sync: {
      title: '可选云同步（Google 登录）',
      subtitle:
        '可选使用 Google 登录（通过 Supabase）在电脑与手机间同步笔记、高亮、计划与设置。不登录也可 100% 本地离线使用。',
      googleSignInBtn: '使用 Google 登录',
      googlePrivacyNote:
        '仅使用标准 Google 登录（不请求 Google Drive 权限）。您可随时退出登录或永久删除云端数据与账号。',
      notConfiguredHint:
        '当前实例未配置云同步 — Tathbit 正以 100% 本地离线模式运行。',
      connectedBadge: '云同步已开启',
      lastSynced: '上次同步 {time}',
      pendingOffline: '离线更改等待同步',
      syncNowBtn: '立即同步',
      syncSuccess: '云端同步已完成。',
      signOutBtn: '退出登录',
      signedOutToast: '已退出登录。您的本地笔记仍安全保存在此设备上。',
      deleteAccountBtn: '删除云端数据与账号',
      deleteAccountConfirm:
        '确定永久删除所有已同步的云端数据及您的 Supabase 账号吗？本机本地数据将保持不变。',
      deleteAccountDone: '云端数据与账号已删除，您已退出登录。',
    },
    personalSpace: {
      subtitle: '您的本地背诵档案、学习统计及可选 Google 云同步。',
      cloudReadyBadge: '云同步已开启',
    },
    updates: {
      sectionTitle: '应用版本与更新',
      sectionDesc: '通过 Service Worker 检查是否有新版 Tathbit 可用（无追踪）。',
      availableDesc: '新版本 {version} 已就绪！刷新一次即可更新，您的笔记和设置不受影响。',
      upToDateDesc: '您当前已是最新版本（{version}）。',
      bannerText: 'Tathbit {version} 已发布 — 刷新一次即可更新。',
      checkBtn: '检查更新',
      reloadBtn: '刷新并更新',
    },
    support: {
      sidebarBtn: '支持与反馈',
      settingsTitle: '支持与法律信息',
      settingsDesc:
        'Tathbit 100% 免费且无广告。如果它对您的古兰经背诵有所帮助，欢迎通过 PayPal 自愿支持托管费用。',
      promptTitle: 'Tathbit 对您有帮助吗？',
      promptBody:
        'Tathbit 免费、无广告且注重隐私。您可通过 PayPal 自愿捐赠以帮助维持服务器托管。',
      paypalBtn: '通过 PayPal 支持',
      laterBtn: '稍后',
      neverBtn: '不再提示',
      modalTitle: '支持与反馈',
      modalSubtitle: 'Tathbit 100% 免费且无广告。欢迎随时反馈问题或提出改进建议。',
      supportCardTitle: '自愿项目支持',
      comingSoonBadge: '暂未开放',
      comingSoonBody: '自愿捐助功能尚未开放。Tathbit 始终保持完全免费且无广告。',
      feedbackTitle: '报告问题或发送反馈',
      feedbackDesc: '发现 Bug 或有改进 Tathbit 的好建议？欢迎直接发邮件告诉我们。',
      kindBug: '报告问题',
      kindIdea: '功能建议',
      kindGeneral: '一般反馈',
      messagePlaceholder: '请在此描述问题或您的建议…',
      sendEmailBtn: '通过邮件发送',
      copyEmailBtn: '复制邮箱',
      emailCopied: '已复制邮箱！',
    },
    legal: {
      imprintBtn: '法律声明',
      privacyBtn: '隐私政策',
      subtitle: 'Tathbit (تثبيت) 的法律声明及符合 GDPR 的隐私政策。',
      imprintTitle: '法律声明 (Impressum)',
      imprintProviderHeading: '根据德国 § 5 DDG 的信息',
      imprintContactHeading: '联系方式',
      imprintContactBody: '邮箱：{email} · 域名：{domain}',
      imprintScopeHeading: '非商业项目说明',
      imprintScopeBody:
        'Tathbit ({domain}) 是一款独立、无广告的古兰经学习与背诵网页应用。所有经文均来自权威开源文本（KFGQPC / Tanzil），未经任何篡改。',
      privacyTitle: '隐私政策 (GDPR)',
      privacyControllerTitle: '1. 数据控制者',
      privacyControllerBody: '{name}\n{address1}\n{address2}\n{city}\n邮箱：{email}',
      privacyLocalTitle: '2. 无需登录的本地离线使用',
      privacyLocalBody:
        '您可完全免登录使用 Tathbit。所有分类、经文、笔记、高亮、计划与设置仅保存在浏览器本地（IndexedDB 与 LocalStorage）。',
      privacyCloudflareTitle: '3. 托管与无 Cookie 统计（Cloudflare）',
      privacyCloudflareBody:
        '本应用托管于 Cloudflare Pages（Cloudflare, Inc.），仅处理保障安全访问所必需的技术日志。可选的 Cloudflare Web Analytics 完全不使用 Cookie，也不建立跨站用户画像。',
      privacySupabaseTitle: '4. 可选 Google 登录与云同步（Supabase）',
      privacySupabaseBody:
        '若您自愿通过 Google 登录，登录信息（姓名、邮箱、头像）及同步的笔记将受严格的 Row Level Security 保护存储在 Supabase（不请求 Google Drive 权限）。您随时可在应用内退出或永久删除云端数据与账号。',
      privacyVoiceTitle: '5. 可选语音识别（Voice Reveal）',
      privacyVoiceBody:
        '仅在“连续阅读 + 背诵”模式点击麦克风时启用。使用浏览器内置 Web Speech API 进行识别（音频由浏览器或系统服务处理，Tathbit 从不保存录音）。',
      privacyPaypalTitle: '6. 自愿支持链接（PayPal）',
      privacyPaypalBody:
        'PayPal 按钮仅为普通外部链接，除非您主动点击，否则不会向 PayPal 发送任何数据。',
      privacyRightsTitle: '7. 您的 GDPR 权利',
      privacyRightsBody:
        '您享有访问、更正、删除（应用内“删除云端数据与账号”）、数据可携（JSON 导出）、随时撤回同意及向监管机构申诉的权利。联系：{email}。',
    },
  },
  ur: {
    sync: {
      title: 'اختیاری کلاؤڈ سنک (Google لاگ اِن)',
      subtitle:
        'اپنی نوٹ بک، نشانات، پلانر اور ترتیبات کو کمپیوٹر اور فون کے درمیان ہم آہنگ کرنے کے لیے Google (بذریعہ Supabase) سے لاگ اِن کریں۔ لاگ اِن کے بغیر بھی ١٠٠٪ آف لائن کام کرتا ہے۔',
      googleSignInBtn: 'Google کے ساتھ سائن اِن کریں',
      googlePrivacyNote:
        'صرف عام Google سائن اِن (Google Drive تک کوئی رسائی نہیں)۔ آپ کسی بھی وقت سائن آؤٹ یا اپنا کلاؤڈ ڈیٹا اور اکاؤنٹ مستقل حذف کر سکتے ہیں۔',
      notConfiguredHint:
        'اس نسخے میں کلاؤڈ سنک فعال نہیں — تثبيت ١٠٠٪ مقامی آف لائن موڈ میں چل رہا ہے۔',
      connectedBadge: 'کلاؤڈ سنک فعال',
      lastSynced: 'آخری سنک {time}',
      pendingOffline: 'آف لائن تبدیلیاں قطار میں ہیں',
      syncNowBtn: 'ابھی سنک کریں',
      syncSuccess: 'کلاؤڈ سنک مکمل ہو گیا۔',
      signOutBtn: 'سائن آؤٹ',
      signedOutToast: 'سائن آؤٹ ہو گیا۔ آپ کی مقامی نوٹ بک اس آلے پر محفوظ ہے۔',
      deleteAccountBtn: 'کلاؤڈ ڈیٹا اور اکاؤنٹ حذف کریں',
      deleteAccountConfirm:
        'کیا آپ واقعی اپنا تمام کلاؤڈ ڈیٹا اور Supabase اکاؤنٹ مستقل حذف کرنا چاہتے ہیں؟ اس آلے پر مقامی ڈیٹا محفوظ رہے گا۔',
      deleteAccountDone: 'کلاؤڈ ڈیٹا اور اکاؤنٹ حذف کر دیا گیا۔ آپ سائن آؤٹ ہو چکے ہیں۔',
    },
    personalSpace: {
      subtitle: 'آپ کا مقامی حفظ پروفائل، پیشرفت اور اختیاری Google کلاؤڈ سنک۔',
      cloudReadyBadge: 'کلاؤڈ سنک فعال',
    },
    updates: {
      sectionTitle: 'ایپ ورژن اور اپڈیٹس',
      sectionDesc: 'بغیر کسی ٹریکنگ کے Service Worker کے ذریعے چیک کریں کہ تثبيت کا نیا ورژن دستیاب ہے یا نہیں۔',
      availableDesc: 'نیا ورژن {version} تیار ہے! اپڈیٹ کے لیے ایک بار ری لوڈ کریں — آپ کی نوٹ بک محفوظ رہے گی۔',
      upToDateDesc: 'آپ تازہ ترین ورژن ({version}) استعمال کر رہے ہیں۔',
      bannerText: 'تثبيت {version} دستیاب ہے — اپڈیٹ کے لیے ری لوڈ کریں۔',
      checkBtn: 'اپڈیٹس چیک کریں',
      reloadBtn: 'ری لوڈ اور اپڈیٹ',
    },
    support: {
      sidebarBtn: 'معاونت اور رائے',
      settingsTitle: 'معاونت اور قانونی معلومات',
      settingsDesc:
        'تثبيت ١٠٠٪ مفت اور اشتہارات سے پاک ہے۔ اگر یہ آپ کے حفظ میں مددگار ہے تو آپ PayPal کے ذریعے رضاکارانہ تعاون کر سکتے ہیں۔',
      promptTitle: 'کیا تثبيت آپ کے لیے مفید ہے؟',
      promptBody:
        'تثبيت مکمل مفت، اشتہارات سے پاک اور رازداری کا محافظ ہے۔ PayPal کے ذریعے رضاکارانہ تعاون ہوسٹنگ کے اخراجات میں مدد دیتا ہے۔',
      paypalBtn: 'PayPal کے ذریعے تعاون',
      laterBtn: 'بعد میں',
      neverBtn: 'دوبارہ نہ دکھائیں',
      modalTitle: 'معاونت اور رائے',
      modalSubtitle: 'تثبيت ١٠٠٪ مفت اور اشتہارات سے پاک ہے۔ کسی بھی وقت مسئلہ رپورٹ کریں یا تجویز بھیجیں۔',
      supportCardTitle: 'رضاکارانہ معاونت',
      comingSoonBadge: 'ابھی دستیاب نہیں',
      comingSoonBody: 'رضاکارانہ مالی معاونت ابھی فعال نہیں کی گئی۔ تثبيت مکمل طور پر مفت اور اشتہارات سے پاک ہے۔',
      feedbackTitle: 'مسئلہ رپورٹ کریں یا رائے بھیجیں',
      feedbackDesc: 'کوئی خرابی ملی یا تثبيت کو بہتر بنانے کی کوئی تجویز ہے؟ براہِ راست ہمارے ای میل پر پیغام بھیجیں۔',
      kindBug: 'مسئلہ رپورٹ کریں',
      kindIdea: 'تجویز / خیال',
      kindGeneral: 'عمومی رائے',
      messagePlaceholder: 'یہاں مسئلہ یا اپنی تجویز لکھیں…',
      sendEmailBtn: 'ای میل کے ذریعے بھیجیں',
      copyEmailBtn: 'ای میل کاپی کریں',
      emailCopied: 'ای میل کاپی ہو گیا!',
    },
    legal: {
      imprintBtn: 'قانونی نوٹس',
      privacyBtn: 'رازداری',
      subtitle: 'تثبيت (Tathbit) کے لیے قانونی نوٹس اور GDPR کے مطابق رازداری کی پالیسی۔',
      imprintTitle: 'قانونی نوٹس (Impressum)',
      imprintProviderHeading: 'جرمنی کے § 5 DDG کے مطابق معلومات',
      imprintContactHeading: 'رابطہ',
      imprintContactBody: 'ای میل: {email} · ویب سائٹ: {domain}',
      imprintScopeHeading: 'غیر تجارتی منصوبہ',
      imprintScopeBody:
        'تثبيت ({domain}) قرآن کے مطالعے اور حفظ کے لیے ایک آزاد اور اشتہارات سے پاک ویب ایپ ہے۔ تمام قرآنی متون مستند کھلے ذرائع (KFGQPC / Tanzil) سے لیے گئے ہیں۔',
      privacyTitle: 'رازداری کی پالیسی (GDPR)',
      privacyControllerTitle: '١. ڈیٹا کا ذمہ دار',
      privacyControllerBody: '{name}\n{address1}\n{address2}\n{city}\nای میل: {email}',
      privacyLocalTitle: '٢. بغیر لاگ اِن مقامی استعمال',
      privacyLocalBody:
        'آپ بغیر لاگ اِن کے تثبيت استعمال کر سکتے ہیں۔ تمام زمرے، آیات، نوٹس اور پلانز صرف آپ کے براؤزر (IndexedDB / LocalStorage) میں محفوظ رہتے ہیں۔',
      privacyCloudflareTitle: '٣. ہوسٹنگ اور بغیر کوکی تجزیہ (Cloudflare)',
      privacyCloudflareBody:
        'یہ ایپ Cloudflare Pages پر ہوسٹ ہے۔ محفوظ فراہمی کے لیے ضروری تکنیکی لاگز پراسیس ہوتے ہیں۔ Cloudflare Web Analytics بغیر کوکیز اور ذاتی ٹریکنگ کے کام کرتا ہے۔',
      privacySupabaseTitle: '٤. اختیاری Google لاگ اِن اور کلاؤڈ سنک (Supabase)',
      privacySupabaseBody:
        'اگر آپ رضاکارانہ طور پر Google سے لاگ اِن کریں تو آپ کی شناخت (نام، ای میل، تصویر) اور نوٹ بک سخت Row Level Security کے ساتھ Supabase میں محفوظ ہوتی ہے۔ Google Drive کی اجازت نہیں مانگی جاتی۔ آپ کسی بھی وقت سائن آؤٹ یا اکاؤنٹ اور کلاؤڈ ڈیٹا حذف کر سکتے ہیں۔',
      privacyVoiceTitle: '٥. اختیاری آواز کی شناخت (Voice Reveal)',
      privacyVoiceBody:
        'صرف فلو + حفظ موڈ میں مائیک دبانے پر فعال ہوتا ہے۔ یہ براؤزر کی بلٹ اِن Web Speech API استعمال کرتا ہے (آواز براؤزر/سسٹم سروس پروسیس کرتی ہے، تثبیت کبھی محفوظ نہیں کرتا)۔',
      privacyPaypalTitle: '٦. رضاکارانہ معاونت لنک (PayPal)',
      privacyPaypalBody:
        'PayPal بٹن صرف ایک بیرونی لنک ہے؛ جب تک آپ خود کلک نہ کریں کوئی ڈیٹا PayPal کو نہیں بھیجا جاتا۔',
      privacyRightsTitle: '٧. آپ کے GDPR حقوق',
      privacyRightsBody:
        'آپ کو رسائی، تصحیح، حذف («کلاؤڈ ڈیٹا اور اکاؤنٹ حذف کریں»)، ڈیٹا کی منتقلی (JSON ایکسپورٹ)، رضامندی واپس لینے اور شکایت درج کرانے کا حق حاصل ہے۔ رابطہ: {email}۔',
    },
  },
  bn: {
    sync: {
      title: 'ঐচ্ছিক ক্লাউড সিঙ্ক (Google লগইন)',
      subtitle:
        'পিসি ও ফোনের মধ্যে আপনার নোটবুক, হাইলাইট, প্ল্যানার ও সেটিংস সিঙ্ক করতে Google (Supabase-এর মাধ্যমে) দিয়ে সাইন ইন করতে পারেন। লগইন ছাড়াই ১০০% অফলাইনে চলে।',
      googleSignInBtn: 'Google দিয়ে সাইন ইন করুন',
      googlePrivacyNote:
        'শুধু সাধারণ Google সাইন ইন (কোনো Google Drive অ্যাক্সেস নয়)। যেকোনো সময় সাইন আউট বা ক্লাউড ডেটা ও অ্যাকাউন্ট স্থায়ীভাবে মুছতে পারবেন।',
      notConfiguredHint:
        'এই ইনস্ট্যান্সে ক্লাউড সিঙ্ক কনফিগার করা নেই — Tathbit ১০০% স্থানীয় অফলাইন মোডে চলছে।',
      connectedBadge: 'ক্লাউড সিঙ্ক সক্রিয়',
      lastSynced: 'সিঙ্ক হয়েছে {time}',
      pendingOffline: 'অফলাইন পরিবর্তন অপেক্ষমাণ',
      syncNowBtn: 'এখনই সিঙ্ক করুন',
      syncSuccess: 'ক্লাউড সিঙ্ক সম্পন্ন হয়েছে।',
      signOutBtn: 'সাইন আউট',
      signedOutToast: 'সাইন আউট হয়েছে। আপনার স্থানীয় নোটবুক এই ডিভাইসে সংরক্ষিত আছে।',
      deleteAccountBtn: 'ক্লাউড ডেটা ও অ্যাকাউন্ট মুছুন',
      deleteAccountConfirm:
        'আপনার সিঙ্ক করা সমস্ত ক্লাউড ডেটা এবং Supabase অ্যাকাউন্ট স্থায়ীভাবে মুছে ফেলতে চান? এই ডিভাইসের স্থানীয় ডেটা অক্ষত থাকবে।',
      deleteAccountDone: 'ক্লাউড ডেটা ও অ্যাকাউন্ট মুছে ফেলা হয়েছে। আপনাকে সাইন আউট করা হয়েছে।',
    },
    personalSpace: {
      subtitle: 'আপনার স্থানীয় হিফয প্রোফাইল, অগ্রগতি ও ঐচ্ছিক Google ক্লাউড সিঙ্ক।',
      cloudReadyBadge: 'ক্লাউড সিঙ্ক সক্রিয়',
    },
    updates: {
      sectionTitle: 'অ্যাপ সংস্করণ ও আপডেট',
      sectionDesc: 'কোনো ট্র্যাকিং ছাড়াই Service Worker-এর মাধ্যমে নতুন Tathbit সংস্করণ আছে কিনা যাচাই করুন।',
      availableDesc: 'নতুন সংস্করণ {version} প্রস্তুত! আপডেট চালু করতে একবার রিলোড করুন — আপনার ডেটা সুরক্ষিত থাকবে।',
      upToDateDesc: 'আপনি সর্বশেষ সংস্করণ ({version}) ব্যবহার করছেন।',
      bannerText: 'Tathbit {version} উপলব্ধ — আপডেট করতে রিলোড করুন।',
      checkBtn: 'আপডেট যাচাই করুন',
      reloadBtn: 'রিলোড ও আপডেট',
    },
    support: {
      sidebarBtn: 'সহায়তা ও মতামত',
      settingsTitle: 'সহায়তা ও আইনি তথ্য',
      settingsDesc:
        'Tathbit ১০০% বিনামূল্যে এবং বিজ্ঞাপনমুক্ত। আপনার হিফযে সহায়ক হলে PayPal-এর মাধ্যমে স্বেচ্ছায় হোস্টিং খরচে সহায়তা করতে পারেন।',
      promptTitle: 'Tathbit কি আপনার উপকারে আসছে?',
      promptBody:
        'Tathbit বিনামূল্যে, বিজ্ঞাপনমুক্ত ও গোপনীয়তা-সুরক্ষিত। PayPal-এ স্বেচ্ছা অনুদান হোস্টিং খরচ চালাতে সাহায্য করে।',
      paypalBtn: 'PayPal-এ সহায়তা করুন',
      laterBtn: 'পরে',
      neverBtn: 'আর দেখাবেন না',
      modalTitle: 'সহায়তা ও মতামত',
      modalSubtitle: 'Tathbit ১০০% বিনামূল্যে এবং বিজ্ঞাপনমুক্ত। যেকোনো সমস্যা জানান বা পরামর্শ দিন।',
      supportCardTitle: 'স্বেচ্ছা প্রকল্প সহায়তা',
      comingSoonBadge: 'এখনো চালু হয়নি',
      comingSoonBody: 'স্বেচ্ছা আর্থিক সহায়তা এখনো চালু হয়নি। Tathbit সম্পূর্ণ বিনামূল্যে ও বিজ্ঞাপনমুক্ত থাকবে।',
      feedbackTitle: 'সমস্যা জানান বা মতামত পাঠান',
      feedbackDesc: 'কোনো ত্রুটি পেয়েছেন বা Tathbit উন্নত করার ধারণা আছে? সরাসরি আমাদের ইমেইলে লিখুন।',
      kindBug: 'সমস্যা জানান',
      kindIdea: 'পরামর্শ / ধারণা',
      kindGeneral: 'সাধারণ মতামত',
      messagePlaceholder: 'এখানে সমস্যা বা আপনার পরামর্শ লিখুন…',
      sendEmailBtn: 'ইমেইলে পাঠান',
      copyEmailBtn: 'ইমেইল কপি করুন',
      emailCopied: 'ইমেইল কপি হয়েছে!',
    },
    legal: {
      imprintBtn: 'ইমপ্রিন্ট',
      privacyBtn: 'গোপনীয়তা',
      subtitle: 'Tathbit (تثبيت)-এর জন্য আইনি নোটিশ এবং GDPR-সম্মত গোপনীয়তা নীতি।',
      imprintTitle: 'ইমপ্রিন্ট (আইনি নোটিশ)',
      imprintProviderHeading: 'জার্মানির § 5 DDG অনুযায়ী তথ্য',
      imprintContactHeading: 'যোগাযোগ',
      imprintContactBody: 'ইমেইল: {email} · ডোমেইন: {domain}',
      imprintScopeHeading: 'অবাণিজ্যিক প্রকল্প',
      imprintScopeBody:
        'Tathbit ({domain}) কুরআন অধ্যয়ন ও হিফযের জন্য একটি স্বাধীন ও বিজ্ঞাপনমুক্ত ওয়েব অ্যাপ। সকল কুরআনের পাঠ্য যাচাইকৃত উন্মুক্ত উৎস (KFGQPC / Tanzil) থেকে নেওয়া।',
      privacyTitle: 'গোপনীয়তা নীতি (GDPR)',
      privacyControllerTitle: '১. ডেটা নিয়ন্ত্রক',
      privacyControllerBody: '{name}\n{address1}\n{address2}\n{city}\nইমেইল: {email}',
      privacyLocalTitle: '২. লগইন ছাড়া স্থানীয় ব্যবহার',
      privacyLocalBody:
        'লগইন ছাড়াই Tathbit ব্যবহার করা যায়। সমস্ত বিভাগ, আয়াত, নোট, হাইলাইট ও পরিকল্পনা শুধু আপনার ব্রাউজারে (IndexedDB / LocalStorage) সংরক্ষিত থাকে।',
      privacyCloudflareTitle: '৩. হোস্টিং ও কুকি-মুক্ত বিশ্লেষণ (Cloudflare)',
      privacyCloudflareBody:
        'অ্যাপটি Cloudflare Pages-এ হোস্ট করা। নিরাপদ সরবরাহের জন্য প্রয়োজনীয় প্রযুক্তিগত লগ প্রক্রিয়াকৃত হয়। Cloudflare Web Analytics সম্পূর্ণ কুকি ও ব্যক্তিগত ট্র্যাকিং ছাড়াই চলে।',
      privacySupabaseTitle: '৪. ঐচ্ছিক Google লগইন ও ক্লাউড সিঙ্ক (Supabase)',
      privacySupabaseBody:
        'স্বেচ্ছায় Google-এ সাইন ইন করলে আপনার প্রোফাইল (নাম, ইমেইল, ছবি) ও সিঙ্ক করা নোটবুক কঠোর Row Level Security সহ Supabase-এ সংরক্ষিত থাকে। Google Drive অ্যাক্সেস চাওয়া হয় না। অ্যাপ থেকেই যেকোনো সময় সাইন আউট বা ক্লাউড ডেটা ও অ্যাকাউন্ট মুছে ফেলা যায়।',
      privacyVoiceTitle: '৫. ঐচ্ছিক ভয়েস রিকগনিশন (Voice Reveal)',
      privacyVoiceBody:
        'শুধু ফ্লো + হিফয মোডে মাইকে চাপ দিলে চালু হয়। এটি ব্রাউজারের বিল্ট-ইন Web Speech API ব্যবহার করে (অডিও ব্রাউজার/সিস্টেম দ্বারা প্রক্রিয়াজাত হয় এবং তাসবীত কখনো সংরক্ষণ করে না)।',
      privacyPaypalTitle: '৬. স্বেচ্ছা সহায়তা লিংক (PayPal)',
      privacyPaypalBody:
        'PayPal বাটনটি একটি সাধারণ বাহ্যিক লিংক; আপনি সক্রিয়ভাবে ক্লিক না করলে কোনো ডেটা PayPal-এ যায় না।',
      privacyRightsTitle: '৭. আপনার GDPR অধিকার',
      privacyRightsBody:
        'আপনার অ্যাক্সেস, সংশোধন, মুছে ফেলা ("ক্লাউড ডেটা ও অ্যাকাউন্ট মুছুন"), ডেটা পোর্টেবিলিটি (JSON এক্সপোর্ট), সম্মতি প্রত্যাহার এবং তদারকি কর্তৃপক্ষের কাছে অভিযোগ করার অধিকার রয়েছে। যোগাযোগ: {email}।',
    },
  },
  fa: {
    sync: {
      title: 'همگام‌سازی ابری اختیاری (ورود با Google)',
      subtitle:
        'به‌صورت اختیاری با Google (از طریق Supabase) وارد شوید تا دفترچه، هایلایت‌ها، برنامه‌ریز و تنظیمات بین رایانه و گوشی همگام شوند. بدون ورود نیز ۱۰۰٪ آفلاین کار می‌کند.',
      googleSignInBtn: 'ورود با Google',
      googlePrivacyNote:
        'فقط ورود استاندارد Google (بدون دسترسی به Google Drive). هر زمان می‌توانید خارج شوید یا داده‌های ابری و حساب خود را برای همیشه حذف کنید.',
      notConfiguredHint:
        'همگام‌سازی ابری در این نسخه پیکربندی نشده است — تثبيت به‌صورت ۱۰۰٪ محلی و آفلاین اجرا می‌شود.',
      connectedBadge: 'همگام‌سازی ابری فعال',
      lastSynced: 'آخرین همگام‌سازی {time}',
      pendingOffline: 'تغییرات آفلاین در صف انتظار',
      syncNowBtn: 'همگام‌سازی اکنون',
      syncSuccess: 'همگام‌سازی ابری انجام شد.',
      signOutBtn: 'خروج',
      signedOutToast: 'خارج شدید. دفترچه محلی شما روی این دستگاه باقی می‌ماند.',
      deleteAccountBtn: 'حذف داده‌های ابری و حساب',
      deleteAccountConfirm:
        'آیا تمام داده‌های ابری همگام‌شده و حساب Supabase شما برای همیشه حذف شوند؟ داده‌های محلی این دستگاه دست‌نخورده می‌مانند.',
      deleteAccountDone: 'داده‌های ابری و حساب حذف شدند و از حساب خارج شدید.',
    },
    personalSpace: {
      subtitle: 'نمایه محلی حفظ، آمار پیشرفت و همگام‌سازی ابری اختیاری با Google.',
      cloudReadyBadge: 'همگام‌سازی ابری فعال',
    },
    updates: {
      sectionTitle: 'نسخه برنامه و به‌روزرسانی‌ها',
      sectionDesc: 'از طریق Service Worker بدون ردیابی بررسی کنید آیا نسخه جدیدتری از تثبيت منتشر شده است.',
      availableDesc: 'نسخه جدید {version} آماده است! یک بار صفحه را بارگذاری مجدد کنید — اطلاعات شما حفظ می‌شود.',
      upToDateDesc: 'از آخرین نسخه ({version}) استفاده می‌کنید.',
      bannerText: 'نسخه {version} تثبيت آماده است — برای به‌روزرسانی بارگذاری مجدد کنید.',
      checkBtn: 'بررسی به‌روزرسانی',
      reloadBtn: 'بارگذاری مجدد و به‌روزرسانی',
    },
    support: {
      sidebarBtn: 'حمایت و بازخورد',
      settingsTitle: 'حمایت و اطلاعات قانونی',
      settingsDesc:
        'تثبيت ۱۰۰٪ رایگان و بدون تبلیغات است. اگر در حفظ قرآن برایتان مفید است، می‌توانید به‌صورت داوطلبانه از طریق PayPal در هزینه‌های میزبانی مشارکت کنید.',
      promptTitle: 'آیا تثبيت برای شما مفید است؟',
      promptBody:
        'تثبيت رایگان، بدون تبلیغات و حافظ حریم خصوصی است. کمک داوطلبانه از طریق PayPal به پوشش هزینه‌های میزبانی کمک می‌کند.',
      paypalBtn: 'حمایت از طریق PayPal',
      laterBtn: 'بعداً',
      neverBtn: 'دیگر نمایش نده',
      modalTitle: 'حمایت و بازخورد',
      modalSubtitle: 'تثبيت ۱۰۰٪ رایگان و بدون تبلیغات است. هر زمان می‌توانید مشکل گزارش دهید یا پیشنهاد بفرستید.',
      supportCardTitle: 'حمایت داوطلبانه از پروژه',
      comingSoonBadge: 'فعلاً در دسترس نیست',
      comingSoonBody: 'حمایت مالی داوطلبانه هنوز فعال نشده است. تثبيت کاملاً رایگان و بدون تبلیغات باقی می‌ماند.',
      feedbackTitle: 'گزارش مشکل یا ارسال پیشنهاد',
      feedbackDesc: 'خطایی دیدید یا ایده‌ای برای ساده‌تر و بهتر شدن تثبيت دارید؟ مستقیماً به ایمیل پروژه پیام بفرستید.',
      kindBug: 'گزارش مشکل',
      kindIdea: 'پیشنهاد / ایده',
      kindGeneral: 'بازخورد عمومی',
      messagePlaceholder: 'مشکل یا پیشنهاد خود را اینجا بنویسید…',
      sendEmailBtn: 'ارسال با ایمیل',
      copyEmailBtn: 'کپی ایمیل',
      emailCopied: 'ایمیل کپی شد!',
    },
    legal: {
      imprintBtn: 'اطلاعات قانونی',
      privacyBtn: 'حریم خصوصی',
      subtitle: 'اعلامیه قانونی و سیاست حفظ حریم خصوصی مطابق با GDPR برای تثبيت (Tathbit).',
      imprintTitle: 'اطلاعات قانونی (Impressum)',
      imprintProviderHeading: 'اطلاعات مطابق با § 5 DDG (آلمان)',
      imprintContactHeading: 'تماس',
      imprintContactBody: 'ایمیل: {email} · دامنه: {domain}',
      imprintScopeHeading: 'پروژه غیرتجاری',
      imprintScopeBody:
        'تثبيت ({domain}) یک برنامه وب مستقل و بدون تبلیغات برای مطالعه و حفظ قرآن است. تمام متون قرآنی از منابع معتبر باز (KFGQPC / Tanzil) بدون هیچ تغییری ارائه می‌شوند.',
      privacyTitle: 'سیاست حفظ حریم خصوصی (GDPR)',
      privacyControllerTitle: '۱. مسئول کنترل داده‌ها',
      privacyControllerBody: '{name}\n{address1}\n{address2}\n{city}\nایمیل: {email}',
      privacyLocalTitle: '۲. استفاده محلی بدون ورود',
      privacyLocalBody:
        'می‌توانید کاملاً بدون ورود از تثبيت استفاده کنید. همه دسته‌بندی‌ها، آیات، یادداشت‌ها و برنامه‌ها فقط در مرورگر شما (IndexedDB و LocalStorage) ذخیره می‌شوند.',
      privacyCloudflareTitle: '۳. میزبانی و آمار بدون کوکی (Cloudflare)',
      privacyCloudflareBody:
        'برنامه روی Cloudflare Pages میزبانی می‌شود و گزارش‌های فنی لازم برای امنیت پردازش می‌گردد. Cloudflare Web Analytics بدون کوکی و بدون ردیابی شخصی عمل می‌کند.',
      privacySupabaseTitle: '۴. ورود اختیاری با Google و همگام‌سازی ابری (Supabase)',
      privacySupabaseBody:
        'در صورت ورود داوطلبانه با Google، مشخصات حساب (نام، ایمیل، تصویر) و دفترچه شما با امنیت سخت‌گیرانه Row Level Security در Supabase ذخیره می‌شود. هیچ دسترسی به Google Drive درخواست نمی‌شود. هر زمان می‌توانید از برنامه خارج شوید یا داده‌های ابری و حساب را حذف کنید.',
      privacyVoiceTitle: '۵. تشخیص گفتار اختیاری (Voice Reveal)',
      privacyVoiceBody:
        'تنها با زدن میکروفون در حالت Flow + حفظ فعال می‌شود و از Web Speech API داخلی مرورگر استفاده می‌کند (صدا توسط سرویس مرورگر/سیستم پردازش می‌شود و تثبیت هرگز آن را ذخیره نمی‌کند).',
      privacyPaypalTitle: '۶. پیوند حمایت داوطلبانه (PayPal)',
      privacyPaypalBody:
        'دکمه PayPal یک پیوند خارجی ساده است و تا زمانی که روی آن کلیک نکنید هیچ داده‌ای به PayPal ارسال نمی‌شود.',
      privacyRightsTitle: '۷. حقوق GDPR شما',
      privacyRightsBody:
        'شما حق دسترسی، اصلاح، حذف («حذف داده‌های ابری و حساب»)، انتقال داده‌ها (خروجی JSON)، لغو رضایت و ثبت شکایت نزد نهاد ناظر را دارید. تماس: {email}.',
    },
  },
};
