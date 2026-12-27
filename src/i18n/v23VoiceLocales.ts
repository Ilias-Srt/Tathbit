import type { Language } from '../types/quran';

interface V23VoicePatch {
  search: {
    voiceSearchBtn: string;
    voiceSearchListening: string;
  };
  quiz: {
    voiceCheckBtn: string;
    voiceStopBtn: string;
    voiceListening: string;
    voiceMatched: string;
    voiceNotClose: string;
  };
  voiceReveal: {
    findListening: string;
    foundVerse: string;
  };
}

export const v23VoiceLocales: Partial<Record<Language, V23VoicePatch>> = {
  fr: {
    search: {
      voiceSearchBtn: 'Voix',
      voiceSearchListening: 'Écoute… prononcez des mots arabes pour chercher',
    },
    quiz: {
      voiceCheckBtn: 'Réciter',
      voiceStopBtn: 'Arrêter',
      voiceListening: 'Écoute… récitez le verset',
      voiceMatched: 'Récitation reconnue ✓',
      voiceNotClose: 'Pas encore assez proche — continuez ou révélez',
    },
    voiceReveal: {
      findListening: 'Récitez un verset pour y aller directement…',
      foundVerse: 'Trouvé : {ref}',
    },
  },
  es: {
    search: {
      voiceSearchBtn: 'Voz',
      voiceSearchListening: 'Escuchando… recita palabras árabes para buscar',
    },
    quiz: {
      voiceCheckBtn: 'Recitar',
      voiceStopBtn: 'Detener',
      voiceListening: 'Escuchando… recita la aleya',
      voiceMatched: 'Recitación reconocida ✓',
      voiceNotClose: 'Aún no es suficientemente cercana — sigue o revela',
    },
    voiceReveal: {
      findListening: 'Recita cualquier aleya para ir directamente…',
      foundVerse: 'Encontrado: {ref}',
    },
  },
  it: {
    search: {
      voiceSearchBtn: 'Voce',
      voiceSearchListening: 'In ascolto… pronuncia parole arabe per cercare',
    },
    quiz: {
      voiceCheckBtn: 'Recita',
      voiceStopBtn: 'Ferma',
      voiceListening: 'In ascolto… recita il versetto',
      voiceMatched: 'Recitazione riconosciuta ✓',
      voiceNotClose: 'Non ancora abbastanza vicino — continua o rivela',
    },
    voiceReveal: {
      findListening: 'Recita un versetto per andarci subito…',
      foundVerse: 'Trovato: {ref}',
    },
  },
  nl: {
    search: {
      voiceSearchBtn: 'Spraak',
      voiceSearchListening: 'Luistert… spreek Arabische woorden om te zoeken',
    },
    quiz: {
      voiceCheckBtn: 'Reciteer',
      voiceStopBtn: 'Stop',
      voiceListening: 'Luistert… reciteer het vers',
      voiceMatched: 'Recitatie herkend ✓',
      voiceNotClose: 'Nog niet dichtbij genoeg — reciteer verder of toon',
    },
    voiceReveal: {
      findListening: 'Reciteer een vers om er direct heen te springen…',
      foundVerse: 'Gevonden: {ref}',
    },
  },
  tr: {
    search: {
      voiceSearchBtn: 'Ses',
      voiceSearchListening: 'Dinliyor… aramak için Arapça kelimeler söyleyin',
    },
    quiz: {
      voiceCheckBtn: 'Oku',
      voiceStopBtn: 'Durdur',
      voiceListening: 'Dinliyor… ayeti okuyun',
      voiceMatched: 'Kıraat eşleşti ✓',
      voiceNotClose: 'Henüz yeterince yakın değil — devam edin veya açın',
    },
    voiceReveal: {
      findListening: 'Doğrudan gitmek için bir ayet okuyun…',
      foundVerse: 'Bulundu: {ref}',
    },
  },
  ru: {
    search: {
      voiceSearchBtn: 'Голос',
      voiceSearchListening: 'Слушаю… произнесите арабские слова для поиска',
    },
    quiz: {
      voiceCheckBtn: 'Читать',
      voiceStopBtn: 'Стоп',
      voiceListening: 'Слушаю… прочитайте аят вслух',
      voiceMatched: 'Чтение совпало ✓',
      voiceNotClose: 'Пока недостаточно точно — продолжайте или откройте ответ',
    },
    voiceReveal: {
      findListening: 'Прочитайте любой аят, чтобы перейти к нему…',
      foundVerse: 'Найдено: {ref}',
    },
  },
  uk: {
    search: {
      voiceSearchBtn: 'Голос',
      voiceSearchListening: 'Слухаю… вимовте арабські слова для пошуку',
    },
    quiz: {
      voiceCheckBtn: 'Читати',
      voiceStopBtn: 'Стоп',
      voiceListening: 'Слухаю… прочитайте аят уголос',
      voiceMatched: 'Читання розпізнано ✓',
      voiceNotClose: 'Поки недостатньо близько — продовжуйте або відкрийте',
    },
    voiceReveal: {
      findListening: 'Прочитайте будь-який аят, щоб перейти до нього…',
      foundVerse: 'Знайдено: {ref}',
    },
  },
  bs: {
    search: {
      voiceSearchBtn: 'Glas',
      voiceSearchListening: 'Slušam… izgovorite arapske riječi za pretragu',
    },
    quiz: {
      voiceCheckBtn: 'Uči',
      voiceStopBtn: 'Zaustavi',
      voiceListening: 'Slušam… proučite ajet naglas',
      voiceMatched: 'Učenje prepoznato ✓',
      voiceNotClose: 'Još nije dovoljno blizu — nastavite ili otkrijte',
    },
    voiceReveal: {
      findListening: 'Proučite bilo koji ajet da odmah pređete na njega…',
      foundVerse: 'Pronađeno: {ref}',
    },
  },
  id: {
    search: {
      voiceSearchBtn: 'Suara',
      voiceSearchListening: 'Mendengarkan… ucapkan kata Arab untuk mencari',
    },
    quiz: {
      voiceCheckBtn: 'Baca',
      voiceStopBtn: 'Berhenti',
      voiceListening: 'Mendengarkan… bacakan ayatnya',
      voiceMatched: 'Bacaan cocok ✓',
      voiceNotClose: 'Belum cukup dekat — lanjutkan membaca atau buka jawaban',
    },
    voiceReveal: {
      findListening: 'Bacakan ayat mana saja untuk langsung menuju ke sana…',
      foundVerse: 'Ditemukan: {ref}',
    },
  },
  ms: {
    search: {
      voiceSearchBtn: 'Suara',
      voiceSearchListening: 'Mendengar… sebut perkataan Arab untuk mencari',
    },
    quiz: {
      voiceCheckBtn: 'Baca',
      voiceStopBtn: 'Henti',
      voiceListening: 'Mendengar… bacakan ayat tersebut',
      voiceMatched: 'Bacaan sepadan ✓',
      voiceNotClose: 'Belum cukup hampir — teruskan membaca atau dedahkan',
    },
    voiceReveal: {
      findListening: 'Baca mana-mana ayat untuk terus melompat ke sana…',
      foundVerse: 'Dijumpai: {ref}',
    },
  },
  zh: {
    search: {
      voiceSearchBtn: '语音',
      voiceSearchListening: '正在聆听…请诵读阿拉伯语词句以搜索',
    },
    quiz: {
      voiceCheckBtn: '诵读',
      voiceStopBtn: '停止',
      voiceListening: '正在聆听…请诵读目标经文',
      voiceMatched: '诵读匹配 ✓',
      voiceNotClose: '尚不够接近 — 请继续诵读或点击显示答案',
    },
    voiceReveal: {
      findListening: '诵读任意经文即可直接跳转…',
      foundVerse: '已定位：{ref}',
    },
  },
  ur: {
    search: {
      voiceSearchBtn: 'آواز',
      voiceSearchListening: 'سن رہا ہے… تلاش کے لیے عربی الفاظ بولیں',
    },
    quiz: {
      voiceCheckBtn: 'تلاوت کریں',
      voiceStopBtn: 'روکیں',
      voiceListening: 'سن رہا ہے… مطلوبہ آیت تلاوت کریں',
      voiceMatched: 'تلاوت درست ہے ✓',
      voiceNotClose: 'ابھی کافی قریب نہیں — تلاوت جاری رکھیں یا جواب دیکھیں',
    },
    voiceReveal: {
      findListening: 'سیدھے وہاں جانے کے لیے کوئی بھی آیت تلاوت کریں…',
      foundVerse: 'مل گئی: {ref}',
    },
  },
  bn: {
    search: {
      voiceSearchBtn: 'ভয়েস',
      voiceSearchListening: 'শুনছি… অনুসন্ধানের জন্য আরবি শব্দ বলুন',
    },
    quiz: {
      voiceCheckBtn: 'তিলাওয়াত',
      voiceStopBtn: 'থামুন',
      voiceListening: 'শুনছি… আয়াতটি তিলাওয়াত করুন',
      voiceMatched: 'তিলাওয়াত মিলেছে ✓',
      voiceNotClose: 'এখনো যথেষ্ট কাছাকাছি নয় — তিলাওয়াত চালিয়ে যান বা দেখুন',
    },
    voiceReveal: {
      findListening: 'সরাসরি যেতে যেকোনো আয়াত তিলাওয়াত করুন…',
      foundVerse: 'পাওয়া গেছে: {ref}',
    },
  },
  fa: {
    search: {
      voiceSearchBtn: 'صوت',
      voiceSearchListening: 'در حال گوش دادن… کلمات عربی را برای جستجو بخوانید',
    },
    quiz: {
      voiceCheckBtn: 'تلاوت',
      voiceStopBtn: 'توقف',
      voiceListening: 'در حال گوش دادن… آیه را تلاوت کنید',
      voiceMatched: 'تلاوت تأیید شد ✓',
      voiceNotClose: 'هنوز به اندازه کافی نزدیک نیست — ادامه دهید یا پاسخ را ببینید',
    },
    voiceReveal: {
      findListening: 'هر آیه‌ای را تلاوت کنید تا مستقیم به آن بروید…',
      foundVerse: 'یافت شد: {ref}',
    },
  },
};
