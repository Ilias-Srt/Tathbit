import type { Language } from '../types/quran';
import type { TranslationDict } from './en';

interface V22LocalePatch {
  backup: {
    readingPrefsTitle: string;
    readingPrefsDesc: string;
    scrollMushafLabel: string;
    scrollFlowLabel: string;
    scrollCardsLabel: string;
  };
  onboarding: TranslationDict['onboarding'];
}

export const v22Locales: Partial<Record<Language, V22LocalePatch>> = {
  fr: {
    backup: {
      readingPrefsTitle: 'Options de lecture et Mushaf',
      readingPrefsDesc:
        'Configurez l’édition du Mushaf, les couleurs Tajwid, le mode Papier et le défilement continu pour Mushaf, Flux et Cartes.',
      scrollMushafLabel: 'Défilement continu (Mushaf)',
      scrollFlowLabel: 'Défilement continu (Flux)',
      scrollCardsLabel: 'Défilement continu (Cartes)',
    },
    onboarding: {
      title: 'Bienvenue dans Tathbit · تثبيت',
      subtitle: 'Choisissez vos préférences de départ en quelques secondes (modifiables à tout moment dans ⚙).',
      languageLabel: 'Langue de l’interface',
      defaultViewLabel: 'Vue du Coran par défaut',
      skipBtn: 'Ignorer',
      startBtn: 'Commencer',
    },
  },
  es: {
    backup: {
      readingPrefsTitle: 'Opciones de lectura y Mushaf',
      readingPrefsDesc:
        'Configura la edición del Mushaf, colores de Taywid, modo Papel y desplazamiento continuo para Mushaf, Flujo y Tarjetas.',
      scrollMushafLabel: 'Desplazamiento continuo (Mushaf)',
      scrollFlowLabel: 'Desplazamiento continuo (Flujo)',
      scrollCardsLabel: 'Desplazamiento continuo (Tarjetas)',
    },
    onboarding: {
      title: 'Bienvenido a Tathbit · تثبيت',
      subtitle: 'Elige tus ajustes iniciales en segundos (puedes cambiarlos cuando quieras en ⚙).',
      languageLabel: 'Idioma de la app',
      defaultViewLabel: 'Vista del Corán predeterminada',
      skipBtn: 'Omitir',
      startBtn: 'Comenzar',
    },
  },
  it: {
    backup: {
      readingPrefsTitle: 'Opzioni di lettura e Mushaf',
      readingPrefsDesc:
        'Configura l’edizione del Mushaf, colori Tajwid, modalità Carta e scorrimento continuo per Mushaf, Flusso e Schede.',
      scrollMushafLabel: 'Scorrimento continuo (Mushaf)',
      scrollFlowLabel: 'Scorrimento continuo (Flusso)',
      scrollCardsLabel: 'Scorrimento continuo (Schede)',
    },
    onboarding: {
      title: 'Benvenuto in Tathbit · تثبيت',
      subtitle: 'Scegli le tue preferenze iniziali in pochi secondi (modificabili in qualsiasi momento da ⚙).',
      languageLabel: 'Lingua dell’app',
      defaultViewLabel: 'Vista Corano predefinita',
      skipBtn: 'Salta',
      startBtn: 'Inizia',
    },
  },
  nl: {
    backup: {
      readingPrefsTitle: 'Lees- & Mushaf-opties',
      readingPrefsDesc:
        'Stel Mushaf-editie, Tajweed-kleuren, Papiermodus en doorlopend scrollen in voor Mushaf, Flow en Kaarten.',
      scrollMushafLabel: 'Doorlopend scrollen (Mushaf)',
      scrollFlowLabel: 'Doorlopend scrollen (Flow)',
      scrollCardsLabel: 'Doorlopend scrollen (Kaarten)',
    },
    onboarding: {
      title: 'Welkom bij Tathbit · تثبيت',
      subtitle: 'Kies snel je startinstellingen (altijd aanpasbaar via ⚙).',
      languageLabel: 'Taal van de app',
      defaultViewLabel: 'Standaard Koran-weergave',
      skipBtn: 'Overslaan',
      startBtn: 'Starten',
    },
  },
  tr: {
    backup: {
      readingPrefsTitle: 'Okuma ve Mushaf Ayarları',
      readingPrefsDesc:
        'Mushaf baskısını, Tecvid renklerini, Kâğıt Modunu ve Mushaf/Akış/Kartlar için kesintisiz kaydırmayı buradan ayarlayın.',
      scrollMushafLabel: 'Kesintisiz kaydırma (Mushaf)',
      scrollFlowLabel: 'Kesintisiz kaydırma (Akış)',
      scrollCardsLabel: 'Kesintisiz kaydırma (Kartlar)',
    },
    onboarding: {
      title: 'Tathbit · تثبيت’e Hoş Geldiniz',
      subtitle: 'Başlangıç tercihlerinizi seçin (istediğiniz zaman ⚙ Ayarlar’dan değiştirebilirsiniz).',
      languageLabel: 'Uygulama Dili',
      defaultViewLabel: 'Varsayılan Kur’an Görünümü',
      skipBtn: 'Atla',
      startBtn: 'Okumaya Başla',
    },
  },
  ru: {
    backup: {
      readingPrefsTitle: 'Настройки чтения и Мусхафа',
      readingPrefsDesc:
        'Выберите издание Мусхафа, цвета Таджвида, Бумажный режим и непрерывную прокрутку для Мусхафа, Потока и Карточек.',
      scrollMushafLabel: 'Непрерывная прокрутка (Мусхаф)',
      scrollFlowLabel: 'Непрерывная прокрутка (Поток)',
      scrollCardsLabel: 'Непрерывная прокрутка (Карточки)',
    },
    onboarding: {
      title: 'Добро пожаловать в Tathbit · تثبيت',
      subtitle: 'Выберите базовые настройки за пару секунд (их всегда можно изменить в ⚙).',
      languageLabel: 'Язык интерфейса',
      defaultViewLabel: 'Вид Корана по умолчанию',
      skipBtn: 'Пропустить',
      startBtn: 'Начать чтение',
    },
  },
  uk: {
    backup: {
      readingPrefsTitle: 'Налаштування читання та Мусхафу',
      readingPrefsDesc:
        'Налаштуйте видання Мусхафу, кольори Таджвіду, Паперовий режим і безперервну прокрутку для Мусхафу, Потоку та Карток.',
      scrollMushafLabel: 'Безперервна прокрутка (Мусхаф)',
      scrollFlowLabel: 'Безперервна прокрутка (Потік)',
      scrollCardsLabel: 'Безперервна прокрутка (Картки)',
    },
    onboarding: {
      title: 'Ласкаво просимо до Tathbit · تثبيت',
      subtitle: 'Оберіть початкові налаштування за кілька секунд (завжди можна змінити у ⚙).',
      languageLabel: 'Мова інтерфейсу',
      defaultViewLabel: 'Режим Корану за замовчуванням',
      skipBtn: 'Пропустити',
      startBtn: 'Почати читання',
    },
  },
  bs: {
    backup: {
      readingPrefsTitle: 'Postavke čitanja i Mushafa',
      readingPrefsDesc:
        'Podesi izdanje Mushafa, boje Tedžvida, Papirni režim i neprekidno skrolovanje za Mushaf, Flow i Kartice.',
      scrollMushafLabel: 'Neprekidno skrolovanje (Mushaf)',
      scrollFlowLabel: 'Neprekidno skrolovanje (Flow)',
      scrollCardsLabel: 'Neprekidno skrolovanje (Kartice)',
    },
    onboarding: {
      title: 'Dobrodošli u Tathbit · تثبيت',
      subtitle: 'Odaberi početne postavke za par sekundi (uvijek ih možeš promijeniti u ⚙).',
      languageLabel: 'Jezik aplikacije',
      defaultViewLabel: 'Zadani prikaz Kur’ana',
      skipBtn: 'Preskoči',
      startBtn: 'Započni',
    },
  },
  id: {
    backup: {
      readingPrefsTitle: 'Opsi Membaca & Mushaf',
      readingPrefsDesc:
        'Atur edisi Mushaf, warna Tajwid, Mode Kertas, serta gulir terus-menerus untuk Mushaf, Flow, dan Kartu.',
      scrollMushafLabel: 'Gulir terus-menerus (Mushaf)',
      scrollFlowLabel: 'Gulir terus-menerus (Flow)',
      scrollCardsLabel: 'Gulir terus-menerus (Kartu)',
    },
    onboarding: {
      title: 'Selamat datang di Tathbit · تثبيت',
      subtitle: 'Pilih preferensi awal Anda dalam beberapa detik (selalu dapat diubah lewat ⚙).',
      languageLabel: 'Bahasa Aplikasi',
      defaultViewLabel: 'Tampilan Al-Qur’an Bawaan',
      skipBtn: 'Lewati',
      startBtn: 'Mulai Membaca',
    },
  },
  ms: {
    backup: {
      readingPrefsTitle: 'Pilihan Bacaan & Mushaf',
      readingPrefsDesc:
        'Tetapkan edisi Mushaf, warna Tajwid, Mod Kertas dan tatal berterusan untuk Mushaf, Flow dan Kad.',
      scrollMushafLabel: 'Tatal berterusan (Mushaf)',
      scrollFlowLabel: 'Tatal berterusan (Flow)',
      scrollCardsLabel: 'Tatal berterusan (Kad)',
    },
    onboarding: {
      title: 'Selamat datang ke Tathbit · تثبيت',
      subtitle: 'Pilih tetapan permulaan anda dalam beberapa saat (boleh ditukar bila-bila masa di ⚙).',
      languageLabel: 'Bahasa Aplikasi',
      defaultViewLabel: 'Paparan Al-Quran Lalai',
      skipBtn: 'Langkau',
      startBtn: 'Mula Membaca',
    },
  },
  zh: {
    backup: {
      readingPrefsTitle: '阅读与穆斯哈夫设置',
      readingPrefsDesc:
        '在此统一配置穆斯哈夫版本、诵读配色（Tajweed）、纸张模式，以及穆斯哈夫、连续阅读与卡片模式的连续滚动。',
      scrollMushafLabel: '连续滚动（穆斯哈夫）',
      scrollFlowLabel: '连续滚动（连续阅读）',
      scrollCardsLabel: '连续滚动（卡片）',
    },
    onboarding: {
      title: '欢迎使用 Tathbit · تثبيت',
      subtitle: '快速选择您的初始阅读偏好（随时可在右上角 ⚙ 设置中修改）。',
      languageLabel: '界面语言',
      defaultViewLabel: '默认古兰经视图',
      skipBtn: '跳过',
      startBtn: '开始阅读',
    },
  },
  ur: {
    backup: {
      readingPrefsTitle: 'قراءت اور مصحف کی ترتیبات',
      readingPrefsDesc:
        'مصحف ایڈیشن، تجوید رنگ، پیپر موڈ، اور مصحف، فلو اور کارڈز کے لیے مسلسل اسکرول یہاں سے سیٹ کریں۔',
      scrollMushafLabel: 'مسلسل اسکرول (مصحف)',
      scrollFlowLabel: 'مسلسل اسکرول (فلو)',
      scrollCardsLabel: 'مسلسل اسکرول (کارڈز)',
    },
    onboarding: {
      title: 'تثبيت میں خوش آمدید',
      subtitle: 'چند سیکنڈ میں اپنی بنیادی ترتیبات منتخب کریں (کسی بھی وقت ⚙ سے تبدیل کر سکتے ہیں)۔',
      languageLabel: 'ایپ کی زبان',
      defaultViewLabel: 'قرآن کا بنیادی منظر',
      skipBtn: 'چھوڑیں',
      startBtn: 'تلاوت شروع کریں',
    },
  },
  bn: {
    backup: {
      readingPrefsTitle: 'পঠন ও মুসহাফ সেটিংস',
      readingPrefsDesc:
        'মুসহাফ সংস্করণ, তাজবীদ রঙ, পেপার মোড এবং মুসহাফ, ফ্লো ও কার্ডের জন্য নিরবচ্ছিন্ন স্ক্রল এখান থেকে সেট করুন।',
      scrollMushafLabel: 'নিরবচ্ছিন্ন স্ক্রল (মুসহাফ)',
      scrollFlowLabel: 'নিরবচ্ছিন্ন স্ক্রল (ফ্লো)',
      scrollCardsLabel: 'নিরবচ্ছিন্ন স্ক্রল (কার্ড)',
    },
    onboarding: {
      title: 'Tathbit · تثبيت-এ স্বাগতম',
      subtitle: 'কয়েক সেকেন্ডে আপনার প্রাথমিক পছন্দ বেছে নিন (যেকোনো সময় ⚙ থেকে পরিবর্তন করা যাবে)।',
      languageLabel: 'অ্যাপের ভাষা',
      defaultViewLabel: 'ডিফল্ট কুরআন ভিউ',
      skipBtn: 'এড়িয়ে যান',
      startBtn: 'পড়া শুরু করুন',
    },
  },
  fa: {
    backup: {
      readingPrefsTitle: 'تنظیمات قرائت و مصحف',
      readingPrefsDesc:
        'نسخه مصحف، رنگ‌های تجوید، حالت کاغذ و پیمایش پیوسته برای مصحف، جریان پیوسته و کارت‌ها را اینجا تنظیم کنید.',
      scrollMushafLabel: 'پیمایش پیوسته (مصحف)',
      scrollFlowLabel: 'پیمایش پیوسته (پیوسته)',
      scrollCardsLabel: 'پیمایش پیوسته (کارت‌ها)',
    },
    onboarding: {
      title: 'به تثبيت خوش آمدید',
      subtitle: 'تنظیمات اولیه خود را انتخاب کنید (هر زمان از ⚙ قابل تغییر است).',
      languageLabel: 'زبان برنامه',
      defaultViewLabel: 'نمای پیش‌فرض قرآن',
      skipBtn: 'رد کردن',
      startBtn: 'شروع قرائت',
    },
  },
};
