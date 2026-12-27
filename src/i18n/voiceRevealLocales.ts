import type { Language } from '../types/quran';
import type { TranslationDict } from './en';

export interface VoiceRevealLocaleExtension {
  voiceReveal: Partial<TranslationDict['voiceReveal']>;
  tourStep: { target: string; title: string; body: string };
  helpSection: { title: string; body: string };
}

/**
 * Complete native translations for Voice Reveal UI, Settings, Error Messages,
 * Interactive Tour step, and Help section across all 14 additional UI languages
 * (en, de, ar live directly in en.ts, de.ts, ar.ts).
 */
export const voiceRevealLocaleExtensions: Partial<Record<Language, VoiceRevealLocaleExtension>> = {
  fr: {
    voiceReveal: {
      startBtn: 'Voix',
      startBtnHint: 'Démarrer la révélation vocale — récitez à voix haute pour dévoiler les mots masqués',
      stopBtn: 'Arrêter',
      statusListening: 'Écoute… récitez à voix haute',
      statusProcessing: 'Analyse de la récitation…',
      settingsTitle: 'Révélation vocale (Reconnaissance vocale)',
      settingsDesc:
        'Disponible uniquement en mode Flux continu lorsque Hifz est actif (bouton micro à côté de + Mot / + Verset) pour dévoiler automatiquement les mots récités.',
      defaultBadge: 'Prêt',
      engineOnlineTitle: 'Reconnaissance vocale du navigateur (Web Speech API)',
      engineOnlineDesc:
        'Reconnaissance en temps réel sans téléchargement. Utilise le service vocal du navigateur (Internet requis sur ordinateur ; fonctionne aussi hors ligne sur Android/iOS si le pack vocal arabe hors ligne est installé).',
      browserUnsupportedHint:
        'Ce navigateur ne prend pas en charge Web Speech API. Utilisez Chrome, Edge ou Safari pour activer la révélation vocale.',
      debugToggleLabel: 'Afficher le texte brut reconnu (debug) dans la barre d’état',
      errorNotSupported: 'Web Speech API n’est pas prise en charge par ce navigateur (essayez Chrome, Edge ou Safari).',
      errorPermissionDenied: 'Accès au microphone refusé. Autorisez le micro dans les paramètres du navigateur.',
      errorNoMic: 'Aucun microphone détecté sur cet appareil.',
      errorNetwork: 'La reconnaissance vocale nécessite une connexion Internet active (ou le pack vocal arabe hors ligne sur mobile).',
      errorUnknown: 'La reconnaissance vocale s’est arrêtée de manière inattendue.',
    },
    tourStep: {
      target: 'sidebar-nav',
      title: 'Révélation vocale (Hifz mains libres)',
      body: 'En mode Flux continu avec Hifz activé, appuyez sur le micro à côté de + Mot / + Verset pour réciter à voix haute et dévoiler les mots automatiquement en temps réel via la reconnaissance vocale du navigateur (Web Speech API).',
    },
    helpSection: {
      title: '6. Révélation vocale (Récitation Hifz mains libres)',
      body: 'Uniquement en mode Flux continu avec Hifz actif : appuyez sur le micro près de « + Mot » / « + Verset » pour dévoiler les mots en temps réel via la reconnaissance vocale du navigateur (Web Speech API, nécessite Internet sur ordinateur ; peut aussi fonctionner hors ligne sur Android/iOS avec le pack vocal arabe installé).',
    },
  },
  es: {
    voiceReveal: {
      startBtn: 'Voz',
      startBtnHint: 'Iniciar revelación por voz — recita en voz alta para descubrir las palabras ocultas',
      stopBtn: 'Detener',
      statusListening: 'Escuchando… recita en voz alta',
      statusProcessing: 'Comparando recitación…',
      settingsTitle: 'Revelación por voz (Reconocimiento de voz)',
      settingsDesc:
        'Disponible solo en modo Flujo continuo con Hifz activo (botón de micrófono junto a + Palabra / + Aleya) para revelar palabras al recitar.',
      defaultBadge: 'Listo',
      engineOnlineTitle: 'Reconocimiento de voz del navegador (Web Speech API)',
      engineOnlineDesc:
        'Reconocimiento en tiempo real sin descargas. Usa el servicio de voz del navegador (requiere Internet en PC; en Android/iOS puede funcionar sin conexión si tienes instalado el paquete de voz árabe sin conexión).',
      browserUnsupportedHint:
        'Tu navegador no admite Web Speech API. Usa Chrome, Edge o Safari para activar la revelación por voz.',
      debugToggleLabel: 'Mostrar texto bruto reconocido (debug) en la barra de estado',
      errorNotSupported: 'Web Speech API no es compatible con este navegador (usa Chrome, Edge o Safari).',
      errorPermissionDenied: 'Permiso de micrófono denegado. Permite el acceso en la configuración del navegador.',
      errorNoMic: 'No se detectó ningún micrófono en este dispositivo.',
      errorNetwork: 'El reconocimiento de voz requiere conexión a Internet (o el paquete de voz árabe sin conexión en el móvil).',
      errorUnknown: 'El reconocimiento de voz se detuvo inesperadamente. Inténtalo de nuevo.',
    },
    tourStep: {
      target: 'sidebar-nav',
      title: 'Revelación por voz (Hifz manos libres)',
      body: 'En modo Flujo continuo con Hifz activo, pulsa el micrófono junto a + Palabra / + Aleya para recitar en voz alta y revelar las palabras en tiempo real mediante el reconocimiento de voz del navegador (Web Speech API).',
    },
    helpSection: {
      title: '6. Revelación por voz (Recitación Hifz manos libres)',
      body: 'Disponible únicamente en modo Flujo continuo con Hifz activo: pulsa el micrófono junto a «+ Palabra» / «+ Aleya» para revelar palabras en tiempo real con Web Speech API (requiere Internet en PC; en Android/iOS también puede funcionar sin conexión si instalas el paquete de voz árabe).',
    },
  },
  it: {
    voiceReveal: {
      startBtn: 'Voce',
      startBtnHint: 'Avvia rivelazione vocale — recita ad alta voce per scoprire automaticamente le parole nascoste',
      stopBtn: 'Stop',
      statusListening: 'In ascolto… recita ad alta voce',
      statusProcessing: 'Confronto recitazione…',
      settingsTitle: 'Rivelazione vocale (Riconoscimento vocale)',
      settingsDesc:
        'Disponibile solo in modalità Flusso continuo con Hifz attivo (pulsante microfono accanto a + Parola / + Versetto) per svelare automaticamente le parole recitate.',
      defaultBadge: 'Pronto',
      engineOnlineTitle: 'Riconoscimento vocale del browser (Web Speech API)',
      engineOnlineDesc:
        'Riconoscimento in tempo reale senza download. Usa il servizio vocale del browser (richiede Internet su PC; su Android/iOS può funzionare anche offline se è installato il pacchetto vocale arabo offline).',
      browserUnsupportedHint:
        'Questo browser non supporta Web Speech API. Usa Chrome, Edge o Safari per attivare la rivelazione vocale.',
      debugToggleLabel: 'Mostra testo grezzo riconosciuto (debug) nella barra di stato',
      errorNotSupported: 'Web Speech API non è supportata in questo browser (usa Chrome, Edge o Safari).',
      errorPermissionDenied: 'Permesso microfono negato. Consenti il microfono nelle impostazioni del browser.',
      errorNoMic: 'Nessun microfono rilevato su questo dispositivo.',
      errorNetwork: 'Il riconoscimento vocale richiede una connessione Internet attiva (o il pacchetto vocale arabo offline su mobile).',
      errorUnknown: 'Il riconoscimento vocale si è interrotto inaspettatamente. Riprova.',
    },
    tourStep: {
      target: 'sidebar-nav',
      title: 'Rivelazione vocale (Hifz a mani libere)',
      body: 'In modalità Flusso continuo con Hifz attivo, tocca il microfono accanto a + Parola / + Versetto per recitare ad alta voce e rivelare automaticamente le parole in tempo reale tramite Web Speech API.',
    },
    helpSection: {
      title: '6. Rivelazione vocale (Recitazione Hifz a mani libere)',
      body: 'Esclusivamente in modalità Flusso continuo con Hifz attivo: tocca il microfono accanto a «+ Parola» / «+ Versetto» per svelare le parole in tempo reale con Web Speech API (richiede Internet su PC; su Android/iOS può funzionare anche offline con il pacchetto vocale arabo installato).',
    },
  },
  nl: {
    voiceReveal: {
      startBtn: 'Stem',
      startBtnHint: 'Start spraak-onthulling — reciteer hardop om verborgen woorden automatisch te tonen',
      stopBtn: 'Stop',
      statusListening: 'Luistert… reciteer hardop',
      statusProcessing: 'Recitatie matchen…',
      settingsTitle: 'Spraak-onthulling (Spraakherkenning)',
      settingsDesc:
        'Alleen zichtbaar in Doorlopende weergave (Flow) met Hifz actief (microfoonknop naast + Woord / + Vers) om verborgen woorden tijdens het reciteren automatisch te tonen.',
      defaultBadge: 'Gereed',
      engineOnlineTitle: 'Browser-spraakherkenning (Web Speech API)',
      engineOnlineDesc:
        'Realtime herkenning zonder download. Gebruikt de ingebouwde spraakservice van je browser (internet vereist op desktop; werkt op Android/iOS vaak ook offline als het Arabische offline spraakpakket is geïnstalleerd).',
      browserUnsupportedHint:
        'Deze browser ondersteunt geen Web Speech API. Gebruik Chrome, Edge of Safari voor spraak-onthulling.',
      debugToggleLabel: 'Toon ruwe spraak-debugoutput in de statusbalk',
      errorNotSupported: 'Web Speech API wordt niet ondersteund door deze browser (gebruik Chrome, Edge of Safari).',
      errorPermissionDenied: 'Microfoontoegang geweigerd. Sta de microfoon toe in je browserinstellingen.',
      errorNoMic: 'Geen microfoon gevonden op dit apparaat.',
      errorNetwork: 'Voor spraakherkenning is een actieve internetverbinding nodig (of een offline Arabisch spraakpakket op mobiel).',
      errorUnknown: 'Spraakherkenning is onverwacht gestopt. Probeer het opnieuw.',
    },
    tourStep: {
      target: 'sidebar-nav',
      title: 'Spraak-onthulling (Handsfree Hifz)',
      body: 'Tik in de doorlopende weergave (Flow) met Hifz actief op de microfoon naast + Woord / + Vers om hardop te reciteren en woorden realtime te onthullen via Web Speech API.',
    },
    helpSection: {
      title: '6. Spraak-onthulling (Handsfree Hifz-recitatie)',
      body: 'Alleen beschikbaar in Flow-modus met Hifz actief: tik op de microfoon naast "+ Woord" / "+ Vers" om woorden realtime te onthullen via Web Speech API (internet nodig op pc; op Android/iOS ook offline mogelijk met het Arabische offline spraakpakket).',
    },
  },
  tr: {
    voiceReveal: {
      startBtn: 'Ses',
      startBtnHint: 'Sesli Açmayı başlat — gizli kelimeleri otomatik açmak için sesli okuyun',
      stopBtn: 'Durdur',
      statusListening: 'Dinleniyor… sesli okuyun',
      statusProcessing: 'Tilavet eşleştiriliyor…',
      settingsTitle: 'Sesli Açma (Konuşma Tanıma)',
      settingsDesc:
        'Yalnızca Akış (Flow) modunda Hifz etkinken (+ Kelime / + Ayet yanında mikrofon düğmesi) görünür ve sesli okudukça gizli kelimeleri otomatik açar.',
      defaultBadge: 'Hazır',
      engineOnlineTitle: 'Tarayıcı Konuşma Tanıma (Web Speech API)',
      engineOnlineDesc:
        'İndirme gerektirmeden gerçek zamanlı tanıma. Tarayıcınızın konuşma servisini kullanır (bilgisayarda internet gerekir; Android/iOS’ta cihazın çevrimdışı Arapça konuşma paketi yüklüyse çevrimdışı da çalışabilir).',
      browserUnsupportedHint:
        'Bu tarayıcı Web Speech API’yi desteklemiyor. Sesli Açma için Chrome, Edge veya Safari kullanın.',
      debugToggleLabel: 'Ham ses tanıma çıktısını (debug) durum çubuğunda göster',
      errorNotSupported: 'Bu tarayıcıda Web Speech API desteklenmiyor (Chrome, Edge veya Safari deneyin).',
      errorPermissionDenied: 'Mikrofon izni reddedildi. Lütfen tarayıcı ayarlarından mikrofona izin verin.',
      errorNoMic: 'Bu cihazda mikrofon algılanmadı.',
      errorNetwork: 'Konuşma tanıma için aktif internet bağlantısı gerekir (veya mobilde çevrimdışı Arapça dil paketi).',
      errorUnknown: 'Ses tanıma beklenmedik şekilde durdu. Lütfen tekrar deneyin.',
    },
    tourStep: {
      target: 'sidebar-nav',
      title: 'Sesli Açma (Eller Serbest Hifz)',
      body: 'Akış (Flow) modunda Hifz açıkken + Kelime / + Ayet yanındaki mikrofona dokunun; sesli okudukça gizli kelimeler tarayıcının Web Speech API’si ile gerçek zamanlı açılır.',
    },
    helpSection: {
      title: '6. Sesli Açma (Eller Serbest Hifz Tilaveti)',
      body: 'Yalnızca Akış (Flow) modunda Hifz açıkken kullanılabilir: "+ Kelime" / "+ Ayet" yanındaki mikrofona dokunup sesli okuyun; kelimeler Web Speech API ile gerçek zamanlı açılır (bilgisayarda internet gerekir; Android/iOS’ta çevrimdışı Arapça ses paketiyle çevrimdışı da çalışabilir).',
    },
  },
  ru: {
    voiceReveal: {
      startBtn: 'Голос',
      startBtnHint: 'Запустить голосовое открытие — читайте вслух, чтобы скрытые слова открывались автоматически',
      stopBtn: 'Стоп',
      statusListening: 'Слушаю… читайте вслух',
      statusProcessing: 'Сверяю чтение…',
      settingsTitle: 'Голосовое открытие (Распознавание речи)',
      settingsDesc:
        'Доступно только в режиме Потока (Flow) при активном Хифзе (кнопка микрофона рядом с + Слово / + Аят) для автоматического открытия слов при чтении вслух.',
      defaultBadge: 'Готово',
      engineOnlineTitle: 'Распознавание речи браузера (Web Speech API)',
      engineOnlineDesc:
        'Мгновенное распознавание в реальном времени без загрузок. Использует встроенную службу браузера (на ПК нужен интернет; на Android/iOS может работать и офлайн при установленном арабском офлайн-пакете речи).',
      browserUnsupportedHint:
        'Этот браузер не поддерживает Web Speech API. Используйте Chrome, Edge или Safari для голосового открытия.',
      debugToggleLabel: 'Показывать сырой текст распознавания (debug) в строке статуса',
      errorNotSupported: 'Web Speech API не поддерживается в этом браузере (используйте Chrome, Edge или Safari).',
      errorPermissionDenied: 'Доступ к микрофону запрещён. Разрешите микрофон в настройках браузера.',
      errorNoMic: 'Микрофон на этом устройстве не обнаружен.',
      errorNetwork: 'Для распознавания речи требуется интернет (или установленный арабский офлайн-пакет на телефоне).',
      errorUnknown: 'Распознавание речи неожиданно остановилось. Попробуйте снова.',
    },
    tourStep: {
      target: 'sidebar-nav',
      title: 'Голосовое открытие (Хифз без рук)',
      body: 'В режиме Потока (Flow) с включённым Хифзом нажмите на микрофон рядом с + Слово / + Аят и читайте вслух — скрытые слова будут открываться в реальном времени через Web Speech API.',
    },
    helpSection: {
      title: '6. Голосовое открытие (Автоматический Хифз)',
      body: 'Доступно только в режиме Потока (Flow) при включённом Хифзе: нажмите микрофон рядом с «+ Слово» / «+ Аят» и читайте вслух — слова открываются в реальном времени через Web Speech API (на ПК нужен интернет; на Android/iOS работает и офлайн при установленном арабском голосовом пакете).',
    },
  },
  uk: {
    voiceReveal: {
      startBtn: 'Голос',
      startBtnHint: 'Запустити голосове відкриття — читайте вголос, щоб приховані слова відкривалися автоматично',
      stopBtn: 'Стоп',
      statusListening: 'Слухаю… читайте вголос',
      statusProcessing: 'Звіряю читання…',
      settingsTitle: 'Голосове відкриття (Розпізнавання мовлення)',
      settingsDesc:
        'Доступно лише в режимі Потоку (Flow) з активним Хіфзом (кнопка мікрофона поруч із + Слово / + Аят) для автоматичного відкриття слів під час читання вголос.',
      defaultBadge: 'Готово',
      engineOnlineTitle: 'Розпізнавання мовлення браузера (Web Speech API)',
      engineOnlineDesc:
        'Розпізнавання в реальному часі без завантажень. Використовує вбудовану службу браузера (на ПК потрібен інтернет; на Android/iOS може працювати офлайн за наявності арабського офлайн-пакета мовлення).',
      browserUnsupportedHint:
        'Цей браузер не підтримує Web Speech API. Використовуйте Chrome, Edge або Safari для голосового відкриття.',
      debugToggleLabel: 'Показувати сирий текст розпізнавання (debug) у рядку стану',
      errorNotSupported: 'Web Speech API не підтримується в цьому браузері (спробуйте Chrome, Edge або Safari).',
      errorPermissionDenied: 'Доступ до мікрофона заборонено. Дозвольте мікрофон у налаштуваннях браузера.',
      errorNoMic: 'Мікрофон на цьому пристрої не знайдено.',
      errorNetwork: 'Для розпізнавання мовлення потрібен інтернет (або встановлений арабський офлайн-пакет на телефоні).',
      errorUnknown: 'Розпізнавання мовлення несподівано зупинилося. Спробуйте ще раз.',
    },
    tourStep: {
      target: 'sidebar-nav',
      title: 'Голосове відкриття (Хіфз без рук)',
      body: 'У режимі Потоку (Flow) з увімкненим Хіфзом натисніть мікрофон поруч із + Слово / + Аят і читайте вголос — слова відкриватимуться в реальному часі через Web Speech API.',
    },
    helpSection: {
      title: '6. Голосове відкриття (Читання Хіфз без рук)',
      body: 'Доступно лише в режимі Потоку (Flow) при активному Хіфзі: натисніть мікрофон поруч із «+ Слово» / «+ Аят» для миттєвого відкриття слів через Web Speech API (на ПК потрібен інтернет; на Android/iOS може працювати офлайн з арабським мовним пакетом).',
    },
  },
  bs: {
    voiceReveal: {
      startBtn: 'Glas',
      startBtnHint: 'Pokreni glasovno otkrivanje — uči naglas da se skrivene riječi same otkrivaju',
      stopBtn: 'Stop',
      statusListening: 'Slušam… uči naglas',
      statusProcessing: 'Upoređujem učenje…',
      settingsTitle: 'Glasovno otkrivanje (Prepoznavanje govora)',
      settingsDesc:
        'Dostupno isključivo u Flow režimu kad je Hifz uključen (dugme mikrofona pored + Riječ / + Ajet) za automatsko otkrivanje riječi dok učiš naglas.',
      defaultBadge: 'Spremno',
      engineOnlineTitle: 'Prepoznavanje govora preglednika (Web Speech API)',
      engineOnlineDesc:
        'Prepoznavanje u realnom vremenu bez preuzimanja. Koristi ugrađeni servis preglednika (na računaru treba internet; na Android/iOS može raditi i offline ako je instaliran arapski offline govorni paket).',
      browserUnsupportedHint:
        'Ovaj preglednik ne podržava Web Speech API. Koristi Chrome, Edge ili Safari za glasovno otkrivanje.',
      debugToggleLabel: 'Prikaži sirovi tekst prepoznavanja (debug) u statusnoj traci',
      errorNotSupported: 'Web Speech API nije podržana u ovom pregledniku (probaj Chrome, Edge ili Safari).',
      errorPermissionDenied: 'Pristup mikrofonu odbijen. Dozvoli mikrofon u postavkama preglednika.',
      errorNoMic: 'Na ovom uređaju nije pronađen mikrofon.',
      errorNetwork: 'Prepoznavanje govora zahtijeva aktivnu internet vezu (ili arapski offline paket na telefonu).',
      errorUnknown: 'Prepoznavanje govora se neočekivano zaustavilo. Pokušaj ponovo.',
    },
    tourStep: {
      target: 'sidebar-nav',
      title: 'Glasovno otkrivanje (Hifz bez ruku)',
      body: 'U Flow režimu sa uključenim Hifzom pritisni mikrofon pored + Riječ / + Ajet i uči naglas — skrivene riječi se automatski otkrivaju u realnom vremenu putem Web Speech API.',
    },
    helpSection: {
      title: '6. Glasovno otkrivanje (Učenje Hifza naglas)',
      body: 'Dostupno samo u Flow režimu kad je Hifz aktivan: pritisni mikrofon pored „+ Riječ“ / „+ Ajet“ da se riječi same otkrivaju u realnom vremenu putem Web Speech API (na PC-u treba internet; na Android/iOS može raditi i offline uz arapski govorni paket).',
    },
  },
  id: {
    voiceReveal: {
      startBtn: 'Suara',
      startBtnHint: 'Mulai Buka dengan Suara — baca dengan lantang agar kata tersembunyi terbuka otomatis',
      stopBtn: 'Berhenti',
      statusListening: 'Mendengarkan… silakan tilawah',
      statusProcessing: 'Mencocokkan bacaan…',
      settingsTitle: 'Buka dengan Suara (Pengenalan Suara)',
      settingsDesc:
        'Tersedia khusus di mode Flow saat Hifz aktif (tombol mikrofon di samping + Kata / + Ayat) untuk membuka kata tersembunyi otomatis saat Anda membaca.',
      defaultBadge: 'Siap',
      engineOnlineTitle: 'Pengenalan Suara Browser (Web Speech API)',
      engineOnlineDesc:
        'Pengenalan waktu nyata tanpa perlu unduhan. Menggunakan layanan suara bawaan browser (memerlukan internet di PC; di Android/iOS bisa juga offline jika paket suara Arab offline terpasang di perangkat).',
      browserUnsupportedHint:
        'Browser ini tidak mendukung Web Speech API. Gunakan Chrome, Edge, atau Safari untuk fitur suara.',
      debugToggleLabel: 'Tampilkan teks mentah hasil suara (debug) di bilah status',
      errorNotSupported: 'Web Speech API tidak didukung di browser ini (gunakan Chrome, Edge, atau Safari).',
      errorPermissionDenied: 'Izin mikrofon ditolak. Harap izinkan mikrofon di pengaturan browser Anda.',
      errorNoMic: 'Mikrofon tidak terdeteksi pada perangkat ini.',
      errorNetwork: 'Pengenalan suara memerlukan koneksi internet aktif (atau paket suara Arab offline di ponsel).',
      errorUnknown: 'Pengenalan suara berhenti tiba-tiba. Silakan coba lagi.',
    },
    tourStep: {
      target: 'sidebar-nav',
      title: 'Buka dengan Suara (Hifz Bebas Genggam)',
      body: 'Di mode Flow saat Hifz aktif, ketuk tombol mikrofon di samping + Kata / + Ayat lalu baca dengan lantang agar kata tersembunyi terbuka otomatis secara real-time melalui Web Speech API.',
    },
    helpSection: {
      title: '6. Buka dengan Suara (Setoran Hifz Otomatis)',
      body: 'Tersedia khusus di mode Flow saat Hifz aktif: ketuk mikrofon di samping "+ Kata" / "+ Ayat" agar kata tersembunyi terbuka otomatis secara real-time lewat Web Speech API (perlu internet di PC; di Android/iOS juga bisa offline jika paket suara Arab terpasang).',
    },
  },
  ms: {
    voiceReveal: {
      startBtn: 'Suara',
      startBtnHint: 'Mulakan Dedahan Suara — baca dengan kuat untuk mendedahkan perkataan tersembunyi secara automatik',
      stopBtn: 'Henti',
      statusListening: 'Mendengar… sila baca dengan kuat',
      statusProcessing: 'Memadankan bacaan…',
      settingsTitle: 'Dedahan Suara (Pengecaman Pertuturan)',
      settingsDesc:
        'Tersedia secara eksklusif dalam mod Flow apabila Hifz aktif (butang mikrofon di sebelah + Perkataan / + Ayat) untuk mendedahkan perkataan semasa anda membaca.',
      defaultBadge: 'Sedia',
      engineOnlineTitle: 'Pengecaman Suara Pelayar (Web Speech API)',
      engineOnlineDesc:
        'Pengecaman masa nyata tanpa muat turun. Menggunakan perkhidmatan suara pelayar anda (memerlukan internet di PC; di Android/iOS boleh juga luar talian jika pek suara Arab luar talian dipasang).',
      browserUnsupportedHint:
        'Pelayar ini tidak menyokong Web Speech API. Sila guna Chrome, Edge atau Safari.',
      debugToggleLabel: 'Papar teks mentah pengecaman suara (debug) pada bar status',
      errorNotSupported: 'Web Speech API tidak disokong dalam pelayar ini (cuba Chrome, Edge atau Safari).',
      errorPermissionDenied: 'Kebenaran mikrofon ditolak. Sila benarkan mikrofon dalam tetapan pelayar.',
      errorNoMic: 'Tiada mikrofon dikesan pada peranti ini.',
      errorNetwork: 'Pengecaman suara memerlukan sambungan internet aktif (atau pek suara Arab luar talian pada telefon).',
      errorUnknown: 'Pengecaman suara terhenti secara tiba-tiba. Sila cuba lagi.',
    },
    tourStep: {
      target: 'sidebar-nav',
      title: 'Dedahan Suara (Hifz Bebas Tangan)',
      body: 'Dalam mod Flow dengan Hifz aktif, ketik mikrofon di sebelah + Perkataan / + Ayat dan baca dengan kuat supaya perkataan tersembunyi didedahkan secara masa nyata melalui Web Speech API.',
    },
    helpSection: {
      title: '6. Dedahan Suara (Bacaan Hifz Automatik)',
      body: 'Hanya dalam mod Flow apabila Hifz aktif: ketik mikrofon di sebelah "+ Perkataan" / "+ Ayat" untuk mendedahkan perkataan secara masa nyata melalui Web Speech API (perlu internet di PC; di Android/iOS juga boleh luar talian jika pek suara Arab dipasang).',
    },
  },
  zh: {
    voiceReveal: {
      startBtn: '语音',
      startBtnHint: '开启语音揭示 — 大声背诵即可自动显示隐藏单词',
      stopBtn: '停止',
      statusListening: '正在聆听…请大声背诵',
      statusProcessing: '正在匹配诵读…',
      settingsTitle: '语音揭示（语音识别）',
      settingsDesc:
        '仅在“连续阅读（Flow）”模式并开启“背诵（Hifz）”时显示（位于 + 单词 / + 经文 按钮旁），大声背诵时自动逐词显示。',
      defaultBadge: '就绪',
      engineOnlineTitle: '浏览器语音识别（Web Speech API）',
      engineOnlineDesc:
        '实时识别，无需下载任何模型。使用浏览器内置语音服务（电脑端需联网；若手机已安装阿拉伯语离线语音包，Android/iOS 也可离线使用）。',
      browserUnsupportedHint:
        '当前浏览器不支持 Web Speech API，请使用 Chrome、Edge 或 Safari。',
      debugToggleLabel: '在状态栏显示原始语音识别文本（调试）',
      errorNotSupported: '当前浏览器不支持 Web Speech API（请使用 Chrome、Edge 或 Safari）。',
      errorPermissionDenied: '麦克风权限被拒绝，请在浏览器设置中允许访问麦克风。',
      errorNoMic: '未检测到此设备上的麦克风。',
      errorNetwork: '语音识别需要网络连接（或在手机上安装阿拉伯语离线语音包）。',
      errorUnknown: '语音识别意外停止，请重试。',
    },
    tourStep: {
      target: 'sidebar-nav',
      title: '语音揭示（免手背诵）',
      body: '在连续阅读（Flow）模式开启 Hifz 后，点击 + 单词 / + 经文 旁的麦克风大声背诵，浏览器 Web Speech API 将实时自动揭示隐藏的经文单词。',
    },
    helpSection: {
      title: '6. 语音揭示（Flow 模式大声背诵）',
      body: '仅在连续阅读（Flow）且开启 Hifz 时可用：点击“+ 单词 / + 经文”旁的麦克风按钮，即可通过浏览器内置 Web Speech API 实时揭示您背诵出的词语（电脑端需联网；Android/iOS 安装阿拉伯语离线语音包后可离线使用）。',
    },
  },
  ur: {
    voiceReveal: {
      startBtn: 'آواز',
      startBtnHint: 'صوتی انکشاف شروع کریں — بلند آواز سے تلاوت کریں تاکہ چھپے ہوئے الفاظ خودکار کھلتے جائیں',
      stopBtn: 'روکیں',
      statusListening: 'سن رہا ہے… بلند آواز سے تلاوت کریں',
      statusProcessing: 'تلاوت کی مطابقت جاری ہے…',
      settingsTitle: 'صوتی انکشاف (آواز کی شناخت)',
      settingsDesc:
        'صرف فلو (مسلسل قراءت) موڈ میں حفظ فعال ہونے پر (+ لفظ / + آیت کے ساتھ مائیک بٹن) ظاہر ہوتا ہے تاکہ تلاوت کے ساتھ چھپے الفاظ خودکار کھلیں۔',
      defaultBadge: 'تیار',
      engineOnlineTitle: 'براؤزر صوتی شناخت (Web Speech API)',
      engineOnlineDesc:
        'بغیر کسی ڈاؤن لوڈ کے فوری شناخت۔ براؤزر کی صوتی سروس استعمال کرتا ہے (کمپیوٹر پر انٹرنیٹ درکار ہے؛ Android/iOS پر اگر عربی آف لائن وائس پیک انسٹال ہو تو آف لائن بھی کام کر سکتا ہے)۔',
      browserUnsupportedHint:
        'آپ کا براؤزر Web Speech API کو سپورٹ نہیں کرتا۔ براہ کرم Chrome، Edge یا Safari استعمال کریں۔',
      debugToggleLabel: 'اسٹیٹس بار میں خام صوتی متن (Debug) دکھائیں',
      errorNotSupported: 'اس براؤزر میں Web Speech API دستیاب نہیں (Chrome، Edge یا Safari آزمائیں)۔',
      errorPermissionDenied: 'مائیکروفون کی اجازت مسترد کر دی گئی۔ براؤزر سیٹنگز سے مائیک کی اجازت دیں۔',
      errorNoMic: 'اس ڈیوائس پر کوئی مائیکروفون نہیں ملا۔',
      errorNetwork: 'صوتی شناخت کے لیے انٹرنیٹ کنکشن ضروری ہے (یا موبائل پر عربی آف لائن وائس پیک)۔',
      errorUnknown: 'صوتی شناخت اچانک رک گئی۔ براہ کرم دوبارہ کوشش کریں۔',
    },
    tourStep: {
      target: 'sidebar-nav',
      title: 'صوتی انکشاف (بلند آواز حفظ)',
      body: 'فلو موڈ میں حفظ فعال ہونے پر + لفظ / + آیت کے ساتھ مائیکروفون دبائیں اور تلاوت کریں — چھپے الفاظ براؤزر کی Web Speech API کے ذریعے فوری کھلتے جائیں گے۔',
    },
    helpSection: {
      title: '٦. صوتی انکشاف (فلو موڈ میں خودکار حفظ)',
      body: 'صرف فلو موڈ میں حفظ فعال ہونے پر دستیاب ہے: «+ لفظ / + آیت» کے ساتھ مائیک دبائیں تاکہ تلاوت کے ساتھ الفاظ Web Speech API کے ذریعے فوری کھلتے جائیں (کمپیوٹر پر انٹرنیٹ درکار؛ موبائل پر عربی آف لائن پیک کے ساتھ آف لائن بھی ممکن ہے)۔',
    },
  },
  bn: {
    voiceReveal: {
      startBtn: 'কণ্ঠ',
      startBtnHint: 'ভয়েস রিভিল চালু করুন — জোরে তিলাওয়াত করলে লুকানো শব্দ স্বয়ংক্রিয়ভাবে প্রকাশ হবে',
      stopBtn: 'থামান',
      statusListening: 'শুনছে… জোরে তিলাওয়াত করুন',
      statusProcessing: 'তিলাওয়াত মেলানো হচ্ছে…',
      settingsTitle: 'ভয়েস রিভিল (কণ্ঠ শনাক্তকরণ)',
      settingsDesc:
        'শুধুমাত্র ফ্লো (Flow) মোডে হিফয চালু থাকলেই (+ শব্দ / + আয়াত বাটনের পাশে মাইক্রোফোন) দেখা যায় এবং তিলাওয়াতের সাথে লুকানো শব্দ প্রকাশ করে।',
      defaultBadge: 'প্রস্তুত',
      engineOnlineTitle: 'ব্রাউজার ভয়েস শনাক্তকরণ (Web Speech API)',
      engineOnlineDesc:
        'কোনো ডাউনলোড ছাড়াই রিয়েল-টাইম শনাক্তকরণ। ব্রাউজারের বিল্ট-ইন স্পিচ সার্ভিস ব্যবহার করে (পিসিতে ইন্টারনেট প্রয়োজন; Android/iOS-এ অফলাইন আরবি ভয়েস প্যাক ইনস্টল থাকলে অফলাইনেও কাজ করতে পারে)।',
      browserUnsupportedHint:
        'এই ব্রাউজার Web Speech API সমর্থন করে না। Chrome, Edge বা Safari ব্যবহার করুন।',
      debugToggleLabel: 'স্ট্যাটাস বারে কাঁচা ভয়েস আউটপুট (debug) দেখান',
      errorNotSupported: 'এই ব্রাউজারে Web Speech API সমর্থিত নয় (Chrome, Edge বা Safari ব্যবহার করুন)।',
      errorPermissionDenied: 'মাইক্রোফোনের অনুমতি পাওয়া যায়নি। ব্রাউজার সেটিংস থেকে অনুমতি দিন।',
      errorNoMic: 'এই ডিভাইসে কোনো মাইক্রোফোন পাওয়া যায়নি।',
      errorNetwork: 'ভয়েস শনাক্তকরণের জন্য ইন্টারনেট সংযোগ প্রয়োজন (অথবা মোবাইলে অফলাইন আরবি ভয়েস প্যাক)।',
      errorUnknown: 'ভয়েস শনাক্তকরণ অপ্রত্যাশিতভাবে বন্ধ হয়ে গেছে। আবার চেষ্টা করুন।',
    },
    tourStep: {
      target: 'sidebar-nav',
      title: 'ভয়েস রিভিল (হ্যান্ডস-ফ্রি হিফয)',
      body: 'ফ্লো মোডে হিফয চালু থাকলে + শব্দ / + আয়াত-এর পাশে মাইক্রোফোনে চাপ দিয়ে তিলাওয়াত করুন—ব্রাউজারের Web Speech API রিয়েল-টাইমে লুকানো শব্দ প্রকাশ করবে।',
    },
    helpSection: {
      title: '৬. ভয়েস রিভিল (ফ্লো মোডে স্বয়ংক্রিয় তিলাওয়াত)',
      body: 'শুধুমাত্র ফ্লো মোডে হিফয চালু থাকলেই পাওয়া যায়: "+ শব্দ" / "+ আয়াত"-এর পাশে মাইক্রোফোন চেপে তিলাওয়াত করলে Web Speech API রিয়েল-টাইমে শব্দ প্রকাশ করে (পিসিতে ইন্টারনেট প্রয়োজন; Android/iOS-এ অফলাইন আরবি ভয়েস প্যাক থাকলে অফলাইনেও কাজ করতে পারে)।',
    },
  },
  fa: {
    voiceReveal: {
      startBtn: 'صدا',
      startBtnHint: 'شروع نمایش صوتی — با صدای بلند تلاوت کنید تا واژه‌های پنهان خودکار نمایان شوند',
      stopBtn: 'توقف',
      statusListening: 'در حال گوش دادن… با صدای بلند تلاوت کنید',
      statusProcessing: 'در حال تطبیق تلاوت…',
      settingsTitle: 'نمایش صوتی (تشخیص گفتار)',
      settingsDesc:
        'فقط در حالت قرائت پیوسته (Flow) هنگام فعال بودن حفظ (دکمه میکروفون کنار + واژه / + آیه) نمایش داده می‌شود و واژه‌های تلاوت‌شده را خودکار آشکار می‌کند.',
      defaultBadge: 'آماده',
      engineOnlineTitle: 'تشخیص گفتار مرورگر (Web Speech API)',
      engineOnlineDesc:
        'تشخیص آنی بدون نیاز به دانلود. از سرویس گفتار مرورگر استفاده می‌کند (در رایانه نیازمند اینترنت است؛ در Android/iOS با نصب بسته صوتی عربی می‌تواند آفلاین نیز کار کند).',
      browserUnsupportedHint:
        'مرورگر فعلی از Web Speech API پشتیبانی نمی‌کند. لطفاً از Chrome، Edge یا Safari استفاده کنید.',
      debugToggleLabel: 'نمایش متن خام تشخیص گفتار (debug) در نوار وضعیت',
      errorNotSupported: 'Web Speech API در این مرورگر پشتیبانی نمی‌شود (Chrome، Edge یا Safari را امتحان کنید).',
      errorPermissionDenied: 'دسترسی به میکروفون رد شد. لطفاً در تنظیمات مرورگر اجازه میکروفون را فعال کنید.',
      errorNoMic: 'هیچ میکروفونی روی این دستگاه شناسایی نشد.',
      errorNetwork: 'تشخیص گفتار نیازمند اتصال اینترنت است (یا بسته صوتی عربی آفلاین در موبایل).',
      errorUnknown: 'تشخیص گفتار به طور غیرمنتظره متوقف شد. دوباره تلاش کنید.',
    },
    tourStep: {
      target: 'sidebar-nav',
      title: 'نمایش صوتی (حفظ بدون دست)',
      body: 'در حالت قرائت پیوسته با حفظ فعال، میکروفون کنار + واژه / + آیه را بزنید و تلاوت کنید تا واژه‌ها به صورت آنی با Web Speech API مرورگر نمایان شوند.',
    },
    helpSection: {
      title: '۶. نمایش صوتی (تلاوت خودکار در حالت پیوسته)',
      body: 'فقط در حالت قرائت پیوسته (Flow) هنگام فعال بودن حفظ: دکمه میکروفون کنار «+ واژه / + آیه» را بزنید تا واژه‌های پنهان به صورت آنی از طریق Web Speech API آشکار شوند (در رایانه اینترنت لازم است؛ در موبایل با بسته صوتی عربی می‌تواند آفلاین هم کار کند).',
    },
  },
};
