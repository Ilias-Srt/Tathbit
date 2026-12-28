import type { Language } from '../types/quran';

export interface V26LocalePatch {
  voiceReveal: {
    jumpToVerseBtn: string;
  };
  mushaf: {
    autoScrollStart: string;
    autoScrollPause: string;
    autoScrollSlower: string;
    autoScrollFaster: string;
  };
  notebook: {
    myCategoriesHeading: string;
    preloadedCategoriesHeading: string;
    myNotebookTab: string;
    preloadedTab: string;
    preloadedDesc: string;
    hidePreloadedBtn: string;
    showPreloadedBtn: string;
    hideSubgroupBtn: string;
    restoreHiddenBtn: string;
    copyToMyNotebook: string;
  };
  quiz: {
    sourcePreloaded: string;
  };
}

export const v26Locales: Partial<Record<Language, V26LocalePatch>> = {
  fr: {
    voiceReveal: { jumpToVerseBtn: 'Aller au verset' },
    mushaf: {
      autoScrollStart: 'Défilement auto',
      autoScrollPause: 'Pause défilement',
      autoScrollSlower: 'Plus lent',
      autoScrollFaster: 'Plus rapide',
    },
    notebook: {
      myCategoriesHeading: 'Mes catégories',
      preloadedCategoriesHeading: 'Catégories prêtes',
      myNotebookTab: 'Mon carnet',
      preloadedTab: 'Mutashabihat prêts',
      preloadedDesc:
        'Compilé hors ligne sous toutes les formes (Noms divins, débuts, fins, formules internes et versets très proches). Masquable, restaurable ou copiable dans Mon carnet à tout moment.',
      hidePreloadedBtn: 'Masquer prêts',
      showPreloadedBtn: 'Afficher prêts',
      hideSubgroupBtn: 'Masquer le groupe',
      restoreHiddenBtn: 'Restaurer masqués',
      copyToMyNotebook: '+ Mon carnet',
    },
    quiz: { sourcePreloaded: 'Mutashabihat prêts' },
  },
  es: {
    voiceReveal: { jumpToVerseBtn: 'Ir a aleya' },
    mushaf: {
      autoScrollStart: 'Desplazamiento auto',
      autoScrollPause: 'Pausar desplazamiento',
      autoScrollSlower: 'Más lento',
      autoScrollFaster: 'Más rápido',
    },
    notebook: {
      myCategoriesHeading: 'Mis categorías',
      preloadedCategoriesHeading: 'Categorías listas',
      myNotebookTab: 'Mi cuaderno',
      preloadedTab: 'Mutashabihat listos',
      preloadedDesc:
        'Compilado sin conexión en todas sus formas (Nombres divinos, inicios, finales, frases internas y aleyas casi idénticas). Puedes ocultarlo, restaurarlo o copiarlo a Mi cuaderno.',
      hidePreloadedBtn: 'Ocultar listos',
      showPreloadedBtn: 'Mostrar listos',
      hideSubgroupBtn: 'Ocultar grupo',
      restoreHiddenBtn: 'Restaurar ocultos',
      copyToMyNotebook: '+ Mi cuaderno',
    },
    quiz: { sourcePreloaded: 'Mutashabihat listos' },
  },
  it: {
    voiceReveal: { jumpToVerseBtn: 'Vai al versetto' },
    mushaf: {
      autoScrollStart: 'Scorrimento auto',
      autoScrollPause: 'Pausa scorrimento',
      autoScrollSlower: 'Più lento',
      autoScrollFaster: 'Più veloce',
    },
    notebook: {
      myCategoriesHeading: 'Le mie categorie',
      preloadedCategoriesHeading: 'Categorie pronte',
      myNotebookTab: 'Il mio quaderno',
      preloadedTab: 'Mutashabihat pronti',
      preloadedDesc:
        'Compilato offline in tutte le forme (Nomi divini, inizi, finali, frasi interne e versetti quasi identici). Nascondibile, ripristinabile o copiabile nel tuo quaderno.',
      hidePreloadedBtn: 'Nascondi pronti',
      showPreloadedBtn: 'Mostra pronti',
      hideSubgroupBtn: 'Nascondi gruppo',
      restoreHiddenBtn: 'Ripristina nascosti',
      copyToMyNotebook: '+ Il mio quaderno',
    },
    quiz: { sourcePreloaded: 'Mutashabihat pronti' },
  },
  nl: {
    voiceReveal: { jumpToVerseBtn: 'Ga naar vers' },
    mushaf: {
      autoScrollStart: 'Auto-scroll',
      autoScrollPause: 'Pauzeer scroll',
      autoScrollSlower: 'Langzamer',
      autoScrollFaster: 'Sneller',
    },
    notebook: {
      myCategoriesHeading: 'Mijn categorieën',
      preloadedCategoriesHeading: 'Vooraf geladen',
      myNotebookTab: 'Mijn notitieboek',
      preloadedTab: 'Vooraf geladen',
      preloadedDesc:
        'Offline samengesteld met alle vormen (Namen van Allah, openingen, einden, middenzinnen en bijna identieke verzen). Altijd te verbergen, herstellen of kopiëren.',
      hidePreloadedBtn: 'Verberg vooraf',
      showPreloadedBtn: 'Toon vooraf',
      hideSubgroupBtn: 'Verberg groep',
      restoreHiddenBtn: 'Herstel verborgen',
      copyToMyNotebook: '+ Mijn notitieboek',
    },
    quiz: { sourcePreloaded: 'Vooraf geladen' },
  },
  tr: {
    voiceReveal: { jumpToVerseBtn: 'Ayete git' },
    mushaf: {
      autoScrollStart: 'Otomatik kaydır',
      autoScrollPause: 'Kaydırmayı duraklat',
      autoScrollSlower: 'Daha yavaş',
      autoScrollFaster: 'Daha hızlı',
    },
    notebook: {
      myCategoriesHeading: 'Kategorilerim',
      preloadedCategoriesHeading: 'Hazır Kategoriler',
      myNotebookTab: 'Defterim',
      preloadedTab: 'Hazır Müteşabihat',
      preloadedDesc:
        'Tüm biçimleriyle çevrimdışı derlendi (Allah’ın İsimleri, ayet başları, sonları, ayet içi ifadeler ve çok benzer ayetler). İstediğinizde gizleyin, geri getirin veya Defterime kopyalayın.',
      hidePreloadedBtn: 'Hazırı gizle',
      showPreloadedBtn: 'Hazırı göster',
      hideSubgroupBtn: 'Grubu gizle',
      restoreHiddenBtn: 'Gizlileri geri getir',
      copyToMyNotebook: '+ Defterim',
    },
    quiz: { sourcePreloaded: 'Hazır Müteşabihat' },
  },
  ru: {
    voiceReveal: { jumpToVerseBtn: 'К аяту' },
    mushaf: {
      autoScrollStart: 'Автопрокрутка',
      autoScrollPause: 'Пауза прокрутки',
      autoScrollSlower: 'Медленнее',
      autoScrollFaster: 'Быстрее',
    },
    notebook: {
      myCategoriesHeading: 'Мои категории',
      preloadedCategoriesHeading: 'Готовые категории',
      myNotebookTab: 'Моя тетрадь',
      preloadedTab: 'Готовые муташабихат',
      preloadedDesc:
        'Предварительно собрано офлайн во всех формах (Имена Аллаха, начала, окончания, внутренние обороты и почти одинаковые аяты). Можно скрыть, вернуть или скопировать в Мою тетрадь.',
      hidePreloadedBtn: 'Скрыть готовые',
      showPreloadedBtn: 'Показать готовые',
      hideSubgroupBtn: 'Скрыть группу',
      restoreHiddenBtn: 'Вернуть скрытые',
      copyToMyNotebook: '+ Моя тетрадь',
    },
    quiz: { sourcePreloaded: 'Готовые муташабихат' },
  },
  uk: {
    voiceReveal: { jumpToVerseBtn: 'До аяту' },
    mushaf: {
      autoScrollStart: 'Автопрокрутка',
      autoScrollPause: 'Пауза прокрутки',
      autoScrollSlower: 'Повільніше',
      autoScrollFaster: 'Швидше',
    },
    notebook: {
      myCategoriesHeading: 'Мої категорії',
      preloadedCategoriesHeading: 'Готові категорії',
      myNotebookTab: 'Мій зошит',
      preloadedTab: 'Готові муташабіхат',
      preloadedDesc:
        'Заздалегідь зібрано офлайн у всіх формах (Імена Аллага, початки, закінчення, серединні вислови та майже однакові аяти). Можна приховати, повернути чи скопіювати.',
      hidePreloadedBtn: 'Приховати готові',
      showPreloadedBtn: 'Показати готові',
      hideSubgroupBtn: 'Приховати групу',
      restoreHiddenBtn: 'Відновити приховані',
      copyToMyNotebook: '+ Мій зошит',
    },
    quiz: { sourcePreloaded: 'Готові муташабіхат' },
  },
  bs: {
    voiceReveal: { jumpToVerseBtn: 'Idi na ajet' },
    mushaf: {
      autoScrollStart: 'Automatsko pomicanje',
      autoScrollPause: 'Pauziraj pomicanje',
      autoScrollSlower: 'Sporije',
      autoScrollFaster: 'Brže',
    },
    notebook: {
      myCategoriesHeading: 'Moje kategorije',
      preloadedCategoriesHeading: 'Gotove kategorije',
      myNotebookTab: 'Moja bilježnica',
      preloadedTab: 'Gotovi mutešabihat',
      preloadedDesc:
        'Unaprijed obrađeno offline u svim oblicima (Allahova Imena, počeci, završeci, fraze unutar ajeta i gotovo identični ajeti). Može se sakriti, vratiti ili kopirati.',
      hidePreloadedBtn: 'Sakrij gotove',
      showPreloadedBtn: 'Prikaži gotove',
      hideSubgroupBtn: 'Sakrij grupu',
      restoreHiddenBtn: 'Vrati skrivene',
      copyToMyNotebook: '+ Moja bilježnica',
    },
    quiz: { sourcePreloaded: 'Gotovi mutešabihat' },
  },
  id: {
    voiceReveal: { jumpToVerseBtn: 'Lompat ke Ayat' },
    mushaf: {
      autoScrollStart: 'Gulir Otomatis',
      autoScrollPause: 'Jeda Gulir',
      autoScrollSlower: 'Lebih lambat',
      autoScrollFaster: 'Lebih cepat',
    },
    notebook: {
      myCategoriesHeading: 'Kategori Saya',
      preloadedCategoriesHeading: 'Kategori Siap Pakai',
      myNotebookTab: 'Buku Catatan Saya',
      preloadedTab: 'Mutasyabihat Siap Pakai',
      preloadedDesc:
        'Disusun offline dalam semua bentuk (Nama Allah, awal ayat, akhir ayat, frasa tengah & ayat sangat mirip). Bisa disembunyikan, ditampilkan kembali, atau disalin.',
      hidePreloadedBtn: 'Sembunyikan',
      showPreloadedBtn: 'Tampilkan',
      hideSubgroupBtn: 'Sembunyikan grup',
      restoreHiddenBtn: 'Pulihkan tersembunyi',
      copyToMyNotebook: '+ Catatan Saya',
    },
    quiz: { sourcePreloaded: 'Mutasyabihat Siap Pakai' },
  },
  ms: {
    voiceReveal: { jumpToVerseBtn: 'Lompat ke Ayat' },
    mushaf: {
      autoScrollStart: 'Tatal Automatik',
      autoScrollPause: 'Jeda Tatalan',
      autoScrollSlower: 'Lebih perlahan',
      autoScrollFaster: 'Lebih laju',
    },
    notebook: {
      myCategoriesHeading: 'Kategori Saya',
      preloadedCategoriesHeading: 'Kategori Sedia Ada',
      myNotebookTab: 'Buku Nota Saya',
      preloadedTab: 'Mutasyabihat Sedia Ada',
      preloadedDesc:
        'Disusun luar talian dalam semua bentuk (Nama Allah, permulaan, penutup, frasa tengah & ayat sangat serupa). Boleh disembunyikan, dipulihkan atau disalin.',
      hidePreloadedBtn: 'Sembunyikan',
      showPreloadedBtn: 'Tunjukkan',
      hideSubgroupBtn: 'Sembunyikan kumpulan',
      restoreHiddenBtn: 'Pulihkan tersembunyi',
      copyToMyNotebook: '+ Nota Saya',
    },
    quiz: { sourcePreloaded: 'Mutasyabihat Sedia Ada' },
  },
  zh: {
    voiceReveal: { jumpToVerseBtn: '跳转经文' },
    mushaf: {
      autoScrollStart: '自动滚动',
      autoScrollPause: '暂停滚动',
      autoScrollSlower: '减速',
      autoScrollFaster: '加速',
    },
    notebook: {
      myCategoriesHeading: '我的分类',
      preloadedCategoriesHeading: '预置分类',
      myNotebookTab: '我的笔记',
      preloadedTab: '预置相似经文',
      preloadedDesc:
        '离线预先整理的各类相似经文（真主尊名、开头、结尾、经文中间高频句段及极易混淆经文），可随时隐藏、恢复或复制到我的笔记。',
      hidePreloadedBtn: '隐藏预置',
      showPreloadedBtn: '显示预置',
      hideSubgroupBtn: '隐藏分组',
      restoreHiddenBtn: '恢复已隐藏',
      copyToMyNotebook: '+ 我的笔记',
    },
    quiz: { sourcePreloaded: '预置相似经文' },
  },
  ur: {
    voiceReveal: { jumpToVerseBtn: 'آیت پر جائیں' },
    mushaf: {
      autoScrollStart: 'خودکار اسکرول',
      autoScrollPause: 'اسکرول روکیں',
      autoScrollSlower: 'آہستہ',
      autoScrollFaster: 'تیز',
    },
    notebook: {
      myCategoriesHeading: 'میری اقسام',
      preloadedCategoriesHeading: 'تیار اقسام',
      myNotebookTab: 'میری نوٹ بک',
      preloadedTab: 'تیار متشابہات',
      preloadedDesc:
        'تمام صیغوں کے ساتھ آف لائن تیار شدہ متشابہات (اسمائے الٰہی، آیات کے آغاز، اختتام اور درمیانی عبارات)۔ کسی بھی وقت چھپائیں، بحال کریں یا کاپی کریں۔',
      hidePreloadedBtn: 'تیار چھپائیں',
      showPreloadedBtn: 'تیار دکھائیں',
      hideSubgroupBtn: 'گروپ چھپائیں',
      restoreHiddenBtn: 'چھپے ہوئے بحال کریں',
      copyToMyNotebook: '+ میری نوٹ بک',
    },
    quiz: { sourcePreloaded: 'تیار متشابہات' },
  },
  bn: {
    voiceReveal: { jumpToVerseBtn: 'আয়াতে যান' },
    mushaf: {
      autoScrollStart: 'অটো-স্ক্রল',
      autoScrollPause: 'স্ক্রল বিরতি',
      autoScrollSlower: 'ধীর',
      autoScrollFaster: 'দ্রুত',
    },
    notebook: {
      myCategoriesHeading: 'আমার বিভাগসমূহ',
      preloadedCategoriesHeading: 'প্রস্তুত বিভাগসমূহ',
      myNotebookTab: 'আমার নোটবুক',
      preloadedTab: 'প্রস্তুত মুতাশাবিহাত',
      preloadedDesc:
        'সব রূপসহ অফলাইনে প্রস্তুতকৃত মুতাশাবিহাত (আল্লাহর নাম, শুরু, শেষ, মধ্যবর্তী বাক্যাংশ ও অতি সাদৃশ্যপূর্ণ আয়াত)। যেকোনো সময় লুকান, ফিরিয়ে আনুন বা কপি করুন।',
      hidePreloadedBtn: 'প্রস্তুত লুকান',
      showPreloadedBtn: 'প্রস্তুত দেখান',
      hideSubgroupBtn: 'গ্রুপ লুকান',
      restoreHiddenBtn: 'লুকানো ফিরিয়ে আনুন',
      copyToMyNotebook: '+ আমার নোটবুক',
    },
    quiz: { sourcePreloaded: 'প্রস্তুত মুতাশাবিহাত' },
  },
  fa: {
    voiceReveal: { jumpToVerseBtn: 'رفتن به آیه' },
    mushaf: {
      autoScrollStart: 'پیمایش خودکار',
      autoScrollPause: 'توقف پیمایش',
      autoScrollSlower: 'آهسته‌تر',
      autoScrollFaster: 'سریع‌تر',
    },
    notebook: {
      myCategoriesHeading: 'دسته‌های من',
      preloadedCategoriesHeading: 'دسته‌های آماده',
      myNotebookTab: 'دفتر من',
      preloadedTab: 'متشابهات آماده',
      preloadedDesc:
        'گردآوری‌شده آفلاین در همه صورت‌ها (اسماء الهی، آغازها، پایان‌ها، عبارات میانی و آیات بسیار مشابه). هر زمان می‌توانید پنهان، بازیابی یا کپی کنید.',
      hidePreloadedBtn: 'پنهان کردن آماده',
      showPreloadedBtn: 'نمایش آماده',
      hideSubgroupBtn: 'پنهان کردن گروه',
      restoreHiddenBtn: 'بازیابی پنهان‌شده‌ها',
      copyToMyNotebook: '+ دفتر من',
    },
    quiz: { sourcePreloaded: 'متشابهات آماده' },
  },
};
