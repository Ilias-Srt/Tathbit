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
    hintFirstWord: string;
    hintLastWord: string;
  };
  voiceReveal: {
    findListening: string;
    foundVerse: string;
    didYouMeanTitle: string;
    didYouMeanToggleLabel: string;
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
      hintFirstWord: 'Premier mot',
      hintLastWord: 'Dernier mot',
    },
    voiceReveal: {
      findListening: 'Récitez un verset pour y aller directement…',
      foundVerse: 'Trouvé : {ref}',
      didYouMeanTitle: 'Vouliez-vous dire :',
      didYouMeanToggleLabel: 'Afficher « Vouliez-vous dire : » si plusieurs versets correspondent ou en cas de doute vocal',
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
      hintFirstWord: 'Primera palabra',
      hintLastWord: 'Última palabra',
    },
    voiceReveal: {
      findListening: 'Recita cualquier aleya para ir directamente…',
      foundVerse: 'Encontrado: {ref}',
      didYouMeanTitle: '¿Quisiste decir…?',
      didYouMeanToggleLabel: 'Mostrar sugerencias «¿Quisiste decir…?» cuando la voz coincide con varias aleyas o es incierta',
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
      hintFirstWord: 'Prima parola',
      hintLastWord: 'Ultima parola',
    },
    voiceReveal: {
      findListening: 'Recita un versetto per andarci subito…',
      foundVerse: 'Trovato: {ref}',
      didYouMeanTitle: 'Intendevi forse:',
      didYouMeanToggleLabel: 'Mostra suggerimenti «Intendevi forse:» in caso di più corrispondenze vocali o incertezza',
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
      hintFirstWord: 'Eerste woord',
      hintLastWord: 'Laatste woord',
    },
    voiceReveal: {
      findListening: 'Reciteer een vers om er direct heen te springen…',
      foundVerse: 'Gevonden: {ref}',
      didYouMeanTitle: 'Bedoelde je:',
      didYouMeanToggleLabel: 'Toon «Bedoelde je:»-suggesties bij meerdere spraaktrefs of twijfel',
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
      hintFirstWord: 'İlk Kelime',
      hintLastWord: 'Son Kelime',
    },
    voiceReveal: {
      findListening: 'Doğrudan gitmek için bir ayet okuyun…',
      foundVerse: 'Bulundu: {ref}',
      didYouMeanTitle: 'Şunu mu demek istediniz:',
      didYouMeanToggleLabel: 'Birden fazla eşleşme veya belirsiz ses algılamada «Şunu mu demek istediniz?» önerilerini göster',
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
      hintFirstWord: 'Первое слово',
      hintLastWord: 'Последнее слово',
    },
    voiceReveal: {
      findListening: 'Прочитайте любой аят, чтобы перейти к нему…',
      foundVerse: 'Найдено: {ref}',
      didYouMeanTitle: 'Возможно, вы имели в виду:',
      didYouMeanToggleLabel: 'Показывать подсказки «Возможно, вы имели в виду:» при нескольких совпадениях или неточном распознавании',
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
      hintFirstWord: 'Перше слово',
      hintLastWord: 'Останнє слово',
    },
    voiceReveal: {
      findListening: 'Прочитайте будь-який аят, щоб перейти до нього…',
      foundVerse: 'Знайдено: {ref}',
      didYouMeanTitle: 'Можливо, ви мали на увазі:',
      didYouMeanToggleLabel: 'Показувати підказки «Можливо, ви мали на увазі:» при кількох збігах або непевному розпізнаванні',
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
      hintFirstWord: 'Prva riječ',
      hintLastWord: 'Zadnja riječ',
    },
    voiceReveal: {
      findListening: 'Proučite bilo koji ajet da odmah pređete na njega…',
      foundVerse: 'Pronađeno: {ref}',
      didYouMeanTitle: 'Da li ste mislili:',
      didYouMeanToggleLabel: 'Prikaži prijedloge «Da li ste mislili:» kada glas pronađe više ajeta ili nije siguran',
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
      hintFirstWord: 'Kata Pertama',
      hintLastWord: 'Kata Terakhir',
    },
    voiceReveal: {
      findListening: 'Bacakan ayat mana saja untuk langsung menuju ke sana…',
      foundVerse: 'Ditemukan: {ref}',
      didYouMeanTitle: 'Apakah maksud Anda:',
      didYouMeanToggleLabel: 'Tampilkan saran «Apakah maksud Anda:» saat suara cocok dengan beberapa ayat atau kurang jelas',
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
      hintFirstWord: 'Perkataan Pertama',
      hintLastWord: 'Perkataan Terakhir',
    },
    voiceReveal: {
      findListening: 'Baca mana-mana ayat untuk terus melompat ke sana…',
      foundVerse: 'Dijumpai: {ref}',
      didYouMeanTitle: 'Adakah maksud anda:',
      didYouMeanToggleLabel: 'Papar cadangan «Adakah maksud anda:» apabila suara sepadan dengan beberapa ayat atau tidak pasti',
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
      hintFirstWord: '首词',
      hintLastWord: '尾词',
    },
    voiceReveal: {
      findListening: '诵读任意经文即可直接跳转…',
      foundVerse: '已定位：{ref}',
      didYouMeanTitle: '您是不是想找：',
      didYouMeanToggleLabel: '语音匹配多节经文或识别不确定时显示“您是不是想找：”提示',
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
      hintFirstWord: 'پہلا لفظ',
      hintLastWord: 'آخری لفظ',
    },
    voiceReveal: {
      findListening: 'سیدھے وہاں جانے کے لیے کوئی بھی آیت تلاوت کریں…',
      foundVerse: 'مل گئی: {ref}',
      didYouMeanTitle: 'کیا آپ کی مراد یہ ہے:',
      didYouMeanToggleLabel: 'متعدد آیات ملنے یا غیر یقینی صوتی شناخت پر «کیا آپ کی مراد یہ ہے:» تجاویز دکھائیں',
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
      hintFirstWord: 'প্রথম শব্দ',
      hintLastWord: 'শেষ শব্দ',
    },
    voiceReveal: {
      findListening: 'সরাসরি যেতে যেকোনো আয়াত তিলাওয়াত করুন…',
      foundVerse: 'পাওয়া গেছে: {ref}',
      didYouMeanTitle: 'আপনি কি এটি বোঝাতে চেয়েছেন:',
      didYouMeanToggleLabel: 'একাধিক আয়াত মিললে বা ভয়েস অনিশ্চিত হলে «আপনি কি এটি বোঝাতে চেয়েছেন:» দেখান',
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
      hintFirstWord: 'کلمه اول',
      hintLastWord: 'کلمه آخر',
    },
    voiceReveal: {
      findListening: 'هر آیه‌ای را تلاوت کنید تا مستقیم به آن بروید…',
      foundVerse: 'یافت شد: {ref}',
      didYouMeanTitle: 'آیا منظورتان این بود:',
      didYouMeanToggleLabel: 'نمایش پیشنهادهای «آیا منظورتان این بود:» هنگام چند تطابق صوتی یا عدم اطمینان',
    },
  },
};
