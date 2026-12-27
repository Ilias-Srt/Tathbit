import type { Language } from '../types/quran';

export interface V24TourLocalePatch {
  voiceReveal: {
    hifzTipBody: string;
  };
  tour: {
    welcomeDesc: string;
    steps: Array<{ target: string; title: string; body: string }>;
  };
  help: {
    sections: Array<{ title: string; body: string }>;
  };
}

export const v24TourEurope: Partial<Record<Language, V24TourLocalePatch>> = {
  fr: {
    voiceReveal: {
      hifzTipBody:
        'Astuce : les versets sont visibles au départ — appuyez sur Voix pour réciter un verset et y aller directement, ou sur Tout masquer pour mémoriser cette page.',
    },
    tour: {
      welcomeDesc:
        'Nouveau ici ? Découvrez en 7 étapes rapides les 8 Riwayat, les réglages de lecture, la recherche vocale, le Planificateur et le Carnet.',
      steps: [
        {
          target: 'riwaya-picker',
          title: '1. Huit Riwayat authentiques hors ligne',
          body: 'Passez à tout moment entre Hafs, Warsh, Qalun, Shu‘bah, Al-Duri, As-Susi, Al-Bazzi et Qunbul, tous stockés hors ligne.',
        },
        {
          target: 'appearance-controls',
          title: '2. Thèmes, Mode Papier & Écritures (Aa)',
          body: 'La palette offre 8 thèmes et le Mode Papier ; Aa règle la taille du texte et les écritures (dont le Mushaf Al-Muhammadi marocain).',
        },
        {
          target: 'settings-gear',
          title: '3. Réglages (⚙) & Mode Focus',
          body: 'Dans ⚙ choisissez l’édition Mushaf (Classique/Tajwid), le défilement continu (Mushaf/Flux/Cartes), vos unités de saut et les sauvegardes JSON. À côté, ⤢ active le Mode Focus.',
        },
        {
          target: 'search-box',
          title: '4. Recherche arabe, latine & vocale',
          body: 'Cherchez sans voyelles en arabe, au clavier intégré, en latin/arabizi (« ghafur rahim », « 3alim 7akim ») ou via le bouton Voix.',
        },
        {
          target: 'sidebar-nav',
          title: '5. Coran, Planificateur & Quiz vocal',
          body: 'Naviguez entre Coran (Mushaf, Flux, Cartes, Marquage & Hifz vocal), Planificateur (plans parallèles & rattrapage) et Quiz (vérification vocale continue).',
        },
        {
          target: 'sidebar-categories',
          title: '6. Carnet Mutashabihat',
          body: 'Classez vos versets similaires dans des catégories colorées par ordre du Coran, ajoutez des notes, comparez mot à mot et révisez en Mode Étude.',
        },
        {
          target: 'help-replay',
          title: '7. Revoir la visite et le guide à tout moment',
          body: 'La synchronisation Google optionnelle se trouve dans l’Espace personnel. Relancez cette visite et le guide complet à tout moment via ? sur PC ou le menu ☰ sur mobile.',
        },
      ],
    },
    help: {
      sections: [
        {
          title: '1. Lecteur du Coran, Mode Focus (⤢) & Réglages (⚙)',
          body: 'Lisez en Mushaf 15 lignes, Flux ou Cartes, naviguez par Sourate, Page, Juz ou Hizb depuis la barre supérieure et activez ⤢ Focus. Dans ⚙ Réglages, choisissez l’édition Mushaf, le défilement continu et le Mode Papier.',
        },
        {
          title: '2. Hifz & Voix : Trouver un verset + Révélation mot par mot',
          body: 'En mode Hifz, les versets démarrent visibles : appuyez sur Voix pour réciter un verset et y aller directement (ou choisir parmi plusieurs correspondances), ou appuyez sur Tout masquer pour réciter la page mot par mot.',
        },
        {
          title: '3. Recherche arabe, clavier, latin/arabizi & vocale',
          body: 'Recherchez sans voyelles en arabe, via le clavier intégré, en latin/maghrébin (« ghafur rahim », « 3alim 7akim ») ou au micro dans les modes sans tashkil.',
        },
        {
          title: '4. Huit Riwayat, écriture marocaine & comparaison',
          body: 'Changez de Riwaya hors ligne en haut, choisissez la police marocaine Mushaf Al-Muhammadi sous Aa et comparez les lectures côte à côte.',
        },
        {
          title: '5. Carnet Mutashabihat, Comparaison & Fiches PDF',
          body: 'Classez les versets dans 7 catégories ou vos propres groupes dans l’ordre du Coran, comparez les différences mot à mot et imprimez vos fiches.',
        },
        {
          title: '6. Planificateur & Quiz vocal continu',
          body: 'Gérez des plans parallèles avec rattrapage intelligent. Dans le Quiz, le micro reste actif d’une question à l’autre et ne découvre que les mots récités exactement.',
        },
        {
          title: '7. Hors ligne, Espace personnel & Relancer la visite',
          body: '100 % hors ligne sans compte. Synchronisation Google optionnelle, version et mentions légales dans Espace personnel ; sauvegardes JSON dans ⚙ ; relancez la visite via (?) ou le menu ☰.',
        },
      ],
    },
  },
  es: {
    voiceReveal: {
      hifzTipBody:
        'Consejo: las aleyas comienzan visibles — pulsa Voz para recitar cualquier aleya e ir directamente a ella, o Ocultar todo para memorizar esta página.',
    },
    tour: {
      welcomeDesc:
        '¿Nuevo aquí? Descubre en 7 pasos rápidos las 8 Riwayat, ajustes de lectura, búsqueda por voz, Planificador y Cuaderno.',
      steps: [
        {
          target: 'riwaya-picker',
          title: '1. Ocho Riwayat auténticas sin conexión',
          body: 'Cambia en cualquier momento entre Hafs, Warsh, Qalun, Shu‘bah, Al-Duri, As-Susi, Al-Bazzi y Qunbul, todas disponibles sin conexión.',
        },
        {
          target: 'appearance-controls',
          title: '2. Temas, Modo Papel y Escrituras (Aa)',
          body: 'La paleta ofrece 8 temas y Modo Papel; Aa ajusta el tamaño del texto y las fuentes (incluido el Mushaf Al-Muhammadi marroquí).',
        },
        {
          target: 'settings-gear',
          title: '3. Ajustes (⚙) y Modo Enfoque',
          body: 'En ⚙ elige la edición Mushaf (Clásico/Taywid), desplazamiento continuo (Mushaf/Flujo/Tarjetas), unidades de salto y respaldos JSON. Al lado, ⤢ activa el Modo Enfoque.',
        },
        {
          target: 'search-box',
          title: '4. Búsqueda árabe, latina y por voz',
          body: 'Busca sin vocales en árabe, con el teclado integrado, en latín/arabizi (« ghafur rahim », « 3alim 7akim ») o con el botón Voz.',
        },
        {
          target: 'sidebar-nav',
          title: '5. Corán, Planificador y Quiz por voz',
          body: 'Alterna entre Corán (Mushaf, Flujo, Tarjetas, Marcado y Hifz por voz), Planificador (planes paralelos y recuperación) y Quiz (voz continua).',
        },
        {
          target: 'sidebar-categories',
          title: '6. Cuaderno Mutashabihat',
          body: 'Organiza aleyas similares en categorías con color por orden coránico, guarda notas, compara diferencias palabra por palabra y repasa en Modo Estudio.',
        },
        {
          target: 'help-replay',
          title: '7. Repite esta guía cuando quieras',
          body: 'La sincronización opcional con Google está en Espacio personal. Reabre la guía y repite este tour cuando quieras desde ? en PC o el menú ☰ en móvil.',
        },
      ],
    },
    help: {
      sections: [
        {
          title: '1. Lector del Corán, Enfoque (⤢) y Ajustes (⚙)',
          body: 'Lee en Mushaf de 15 líneas, Flujo o Tarjetas, salta por Sura/Página/Yuz/Hizb desde la barra superior y configura ediciones, desplazamiento continuo y Modo Papel en ⚙.',
        },
        {
          title: '2. Hifz y Voz: Localizar aleya + Revelado palabra por palabra',
          body: 'En Hifz las aleyas empiezan visibles: pulsa Voz para recitar y saltar a cualquier aleya (o elegir entre varias coincidencias), o pulsa Ocultar todo para repasar palabra a palabra.',
        },
        {
          title: '3. Búsqueda árabe, teclado, latín/arabizi y por voz',
          body: 'Busca sin vocales en árabe, teclado en pantalla, letras latinas/magrebíes o mediante el botón de voz en los modos sin tashkil.',
        },
        {
          title: '4. Ocho Riwayat, escritura marroquí y comparador',
          body: 'Cambia de Riwaya sin conexión arriba, elige la escritura marroquí Mushaf Al-Muhammadi en Aa y compara lecturas lado a lado.',
        },
        {
          title: '5. Cuaderno Mutashabihat, Comparador y PDF',
          body: 'Clasifica aleyas en orden coránico, guarda notas, resalta diferencias exactas entre 2–5 aleyas y exporta hojas PDF.',
        },
        {
          title: '6. Planificador y Quiz con voz continua',
          body: 'Gestiona planes paralelos con recuperación inteligente. En el Quiz el micro permanece activo entre tarjetas y solo revela las palabras recitadas con precisión.',
        },
        {
          title: '7. 100 % sin conexión, Espacio personal y repetir guía',
          body: 'Funciona sin internet ni cuenta. Sincronización Google opcional, versión y avisos legales en Espacio personal; respaldos JSON en ⚙; repite esta guía desde (?) o el menú ☰.',
        },
      ],
    },
  },
  it: {
    voiceReveal: {
      hifzTipBody:
        'Suggerimento: i versetti partono visibili — tocca Voce per recitare un versetto e raggiungerlo subito, oppure Nascondi tutto per memorizzare questa pagina.',
    },
    tour: {
      welcomeDesc:
        'Nuovo qui? Scopri in 7 brevi passi le 8 Riwayat, le impostazioni di lettura, la ricerca vocale, il Planner e il Quaderno.',
      steps: [
        {
          target: 'riwaya-picker',
          title: '1. Otto Riwayat autentiche offline',
          body: 'Passa in ogni momento tra Hafs, Warsh, Qalun, Shu‘bah, Al-Duri, As-Susi, Al-Bazzi e Qunbul, tutte disponibili offline.',
        },
        {
          target: 'appearance-controls',
          title: '2. Temi, Modalità Carta e Scritture (Aa)',
          body: 'La tavolozza offre 8 temi e la Modalità Carta; Aa regola la dimensione del testo e i font (incluso il Mushaf Al-Muhammadi marocchino).',
        },
        {
          target: 'settings-gear',
          title: '3. Impostazioni (⚙) e Modalità Focus',
          body: 'In ⚙ scegli edizione Mushaf (Classico/Tajwid), scorrimento continuo (Mushaf/Flusso/Schede), unità di salto e backup JSON. Accanto, ⤢ attiva la Modalità Focus.',
        },
        {
          target: 'search-box',
          title: '4. Ricerca araba, latina e vocale',
          body: 'Cerca senza vocali in arabo, con la tastiera integrata, in latino/arabizi (« ghafur rahim », « 3alim 7akim ») o col tasto Voce.',
        },
        {
          target: 'sidebar-nav',
          title: '5. Corano, Planner e Quiz vocale',
          body: 'Passa tra Corano (Mushaf, Flusso, Schede, Evidenziazione e Hifz vocale), Planner (piani paralleli e recupero) e Quiz (verifica vocale continua).',
        },
        {
          target: 'sidebar-categories',
          title: '6. Quaderno Mutashabihat',
          body: 'Organizza i versetti simili in categorie colorate in ordine coranico, aggiungi note, confronta parola per parola e ripassa in Modalità Studio.',
        },
        {
          target: 'help-replay',
          title: '7. Rivedi tour e guida quando vuoi',
          body: 'La sincronizzazione Google opzionale è nello Spazio personale. Riapri la guida e ripeti questo tour in ogni momento da ? su PC o dal menu ☰ su smartphone.',
        },
      ],
    },
    help: {
      sections: [
        {
          title: '1. Lettore del Corano, Focus (⤢) e Impostazioni (⚙)',
          body: 'Leggi in Mushaf 15 righe, Flusso o Schede, salta per Sura/Pagina/Juz/Hizb dalla barra superiore e personalizza edizioni, scorrimento continuo e Modalità Carta in ⚙.',
        },
        {
          title: '2. Hifz e Voce: Trova versetto + Svelamento parola per parola',
          body: 'In Hifz i versetti iniziano visibili: tocca Voce per recitare e saltare al versetto (o scegliere tra più risultati), oppure tocca Nascondi tutto per ripassare parola per parola.',
        },
        {
          title: '3. Ricerca araba, tastiera, latino/arabizi e vocale',
          body: 'Cerca senza vocali in arabo, con la tastiera integrata, in latino/maghrebino o col microfono nei modi senza tashkil.',
        },
        {
          title: '4. Otto Riwayat, scrittura marocchina e confronto',
          body: 'Cambia Riwaya offline in alto, scegli il font marocchino Mushaf Al-Muhammadi in Aa e confronta le letture affiancate.',
        },
        {
          title: '5. Quaderno Mutashabihat, Confronto e PDF',
          body: 'Ordina i versetti secondo il Corano, aggiungi note, evidenzia le differenze tra 2–5 versetti e stampa in PDF.',
        },
        {
          title: '6. Planner e Quiz vocale continuo',
          body: 'Piani paralleli con recupero intelligente; nel Quiz il microfono resta attivo tra le carte e svela solo le parole recitate esattamente.',
        },
        {
          title: '7. 100 % offline, Spazio personale e ripeti tour',
          body: 'Funziona offline senza account. Sync Google opzionale, versione e note legali nello Spazio personale; backup JSON in ⚙; ripeti il tour da (?) o dal menu ☰.',
        },
      ],
    },
  },
  nl: {
    voiceReveal: {
      hifzTipBody:
        'Tip: verzen starten zichtbaar — tik op Spraak om een vers te reciteren en er direct heen te springen, of tik op Alles verbergen om deze pagina te oefenen.',
    },
    tour: {
      welcomeDesc:
        'Nieuw hier? Ontdek in 7 snelle stappen de 8 Riwayat, leesinstellingen, spraakzoeken, Planner en Notitieboek.',
      steps: [
        {
          target: 'riwaya-picker',
          title: '1. Acht authentieke Riwayat offline',
          body: 'Wissel op elk moment offline tussen Hafs, Warsh, Qalun, Shu‘bah, Al-Duri, As-Susi, Al-Bazzi en Qunbul.',
        },
        {
          target: 'appearance-controls',
          title: '2. Thema’s, Papiermodus & Schriften (Aa)',
          body: 'Kies uit 8 thema’s en Papiermodus via het palet; met Aa stel je tekstgrootte en Arabische schriften in (incl. Marokkaans Mushaf Al-Muhammadi).',
        },
        {
          target: 'settings-gear',
          title: '3. Instellingen (⚙) & Focusmodus',
          body: 'Kies onder ⚙ Mushaf-edities (Klassiek/Tajwid), continu scrollen (Mushaf/Flow/Kaarten), navigatie-eenheden en JSON-back-ups. Ernaast schakelt ⤢ Focusmodus in.',
        },
        {
          target: 'search-box',
          title: '4. Arabisch, Latijns & Spraakzoeken',
          body: 'Zoek zonder klinkers in het Arabisch, met het schermtoetsenbord, in Latijn/Arabizi (« ghafur rahim », « 3alim 7akim ») of via de Spraak-knop.',
        },
        {
          target: 'sidebar-nav',
          title: '5. Koran, Planner & Spraak-Quiz',
          body: 'Wissel tussen Koran (Mushaf, Flow, Kaarten, Markeren & Hifz-spraak), Planner (parallelle plannen & inhalen) en Quiz (continue spraakcontrole).',
        },
        {
          target: 'sidebar-categories',
          title: '6. Mutashabihat-notitieboek',
          body: 'Bewaar vergelijkbare verzen in gekleurde categorieën in Koranvolgorde, maak notities, vergelijk woord voor woord en oefen in Studiemodus.',
        },
        {
          target: 'help-replay',
          title: '7. Rondleiding & gids altijd opnieuw openen',
          body: 'Optionele Google-sync staat in Persoonlijke ruimte. Open de volledige gids en herhaal deze rondleiding altijd via ? op PC of het ☰-menu op mobiel.',
        },
      ],
    },
    help: {
      sections: [
        {
          title: '1. Koranlezer, Focusmodus (⤢) & Instellingen (⚙)',
          body: 'Lees in Mushaf, Flow of Kaarten, spring bovenin op Soera/Pagina/Juz/Hizb en stel edities, continu scrollen en Papiermodus in onder ⚙.',
        },
        {
          title: '2. Hifz & Spraak: Vers vinden + Woord-voor-woord onthullen',
          body: 'In Hifz starten verzen zichtbaar: tik op Spraak om elk vers te vinden (of te kiezen bij meerdere treffers), of tik op Alles verbergen om de pagina te oefenen.',
        },
        {
          title: '3. Zoeken: Arabisch, toetsenbord, Latijn & spraak',
          body: 'Zoek zonder klinkers in het Arabisch, via het schermtoetsenbord, Latijn/Arabizi of de spraakknop in modi zonder tashkil.',
        },
        {
          title: '4. Acht Riwayat, Marokkaans schrift & vergelijken',
          body: 'Wissel offline van Riwaya, kies Mushaf Al-Muhammadi onder Aa en vergelijk lezingen naast elkaar.',
        },
        {
          title: '5. Mutashabihat-notitieboek, Diff & PDF',
          body: 'Groep verzen in Koranvolgorde, maak notities, vergelijk verschillen tussen 2–5 verzen en druk PDF-studiebladen af.',
        },
        {
          title: '6. Slimme Planner & Continue Spraak-Quiz',
          body: 'Parallelle plannen met inhaalhulp; in de Quiz blijft de microfoon aan over vragen heen en onthult alleen precies gereciteerde woorden.',
        },
        {
          title: '7. 100 % offline, Persoonlijke ruimte & rondleiding',
          body: 'Werkt offline zonder account. Optionele Google-sync, versie en juridische info in Persoonlijke ruimte; JSON-back-up in ⚙; herhaal de tour via (?) of ☰.',
        },
      ],
    },
  },
  tr: {
    voiceReveal: {
      hifzTipBody:
        'İpucu: Ayetler başlangıçta görünürdür — herhangi bir ayeti okuyup doğrudan gitmek için Ses’e dokunun veya bu sayfada ezbere başlamak için Tümünü Gizle’ye dokunun.',
    },
    tour: {
      welcomeDesc:
        'Yeni misiniz? 7 kısa adımda 8 Rivayeti, okuma ayarlarını, sesli aramayı, Planlayıcıyı ve Defteri keşfedin.',
      steps: [
        {
          target: 'riwaya-picker',
          title: '1. Çevrimdışı Sekiz Sahih Rivayet',
          body: 'Hafs, Verş, Kalun, Şu‘be, Ed-Duri, Es-Susi, El-Bezzi ve Kunbul arasında istediğiniz zaman çevrimdışı geçiş yapın.',
        },
        {
          target: 'appearance-controls',
          title: '2. Temalar, Kâğıt Modu ve Hatlar (Aa)',
          body: 'Paletten 8 tema ve Kâğıt Modu’nu seçin; Aa ile yazı boyutunu ve Fas Mushaf Al-Muhammadi dâhil hatları ayarlayın.',
        },
        {
          target: 'settings-gear',
          title: '3. Ayarlar (⚙) ve Odak Modu',
          body: '⚙ altında Mushaf sürümünü (Klasik/Tecvid), sürekli kaydırmayı (Mushaf/Akış/Kartlar), gezinme birimlerini ve JSON yedeğini yönetin. Yanındaki ⤢ Odak Modu’nu açar.',
        },
        {
          target: 'search-box',
          title: '4. Arapça, Latin ve Sesli Arama',
          body: 'Hareketsiz Arapça, ekran klavyesi, Latin/Arabizi (“ghafur rahim”, “3alim 7akim”) veya Ses düğmesiyle anında arayın.',
        },
        {
          target: 'sidebar-nav',
          title: '5. Kur’an, Planlayıcı ve Sesli Quiz',
          body: 'Kur’an (Mushaf, Akış, Kartlar, İşaretleme ve Hıfz Sesi), Akıllı Planlayıcı (paralel planlar ve telafi) ve Quiz (sürekli ses kontrolü) sekmeleri arasında geçin.',
        },
        {
          target: 'sidebar-categories',
          title: '6. Müteşabihat Defteri',
          body: 'Benzer ayetleri Kur’an sırasıyla renkli kategorilerde toplayın, not ekleyin, kelime kelime karşılaştırın ve Çalışma Modu’nda tekrar edin.',
        },
        {
          target: 'help-replay',
          title: '7. Turu ve Rehberi İstediğiniz Zaman Tekrar Açın',
          body: 'İsteğe bağlı Google senkronu Kişisel Alan’dadır. Tam rehberi ve bu turu istediğiniz zaman bilgisayarda ? simgesinden, mobilde ☰ menüsünden tekrar başlatın.',
        },
      ],
    },
    help: {
      sections: [
        {
          title: '1. Kur’an Okuyucu, Odak Modu (⤢) ve Ayarlar (⚙)',
          body: '15 satırlık Mushaf, Akış veya Kartlar modunda okuyun; üstten Sure/Sayfa/Cüz/Hizb atlayın; ⚙ Ayarlar’dan Mushaf sürümü, sürekli kaydırma ve Kâğıt Modu’nu ayarlayın.',
        },
        {
          title: '2. Hıfz ve Ses: Ayet Bulma + Kelime Kelime Açma',
          body: 'Hıfz’a girdiğinizde ayetler görünür başlar: Ses ile okuduğunuz ayete doğrudan gidin (birden fazla eşleşmede seçim yapın) veya Tümünü Gizle ile sayfada ezber yapın.',
        },
        {
          title: '3. Arapça, Klavye, Latin/Arabizi ve Sesli Arama',
          body: 'Hareketsiz Arapça, ekran klavyesi, Latin harfleri veya harekesiz modlardaki Ses düğmesiyle anında arama yapın.',
        },
        {
          title: '4. Sekiz Rivayet, Fas Hattı ve Karşılaştırma',
          body: 'Üstten 8 rivayet arasında çevrimdışı geçiş yapın, Aa’dan Fas Mushaf Al-Muhammadi hattını seçin ve rivayet farklarını inceleyin.',
        },
        {
          title: '5. Müteşabihat Defteri, Fark Karşılaştırma ve PDF',
          body: 'Ayetleri Kur’an sırasıyla kategorileyin, not tutun, 2–5 ayeti kelime kelime karşılaştırın ve PDF çalışma kâğıdı yazdırın.',
        },
        {
          title: '6. Akıllı Planlayıcı ve Sürekli Sesli Quiz',
          body: 'Paralel planlar ve telafi önerileri; Quizde mikrofon sorular arası açık kalır ve yalnızca yakından okunan kelimeleri açar.',
        },
        {
          title: '7. %100 Çevrimdışı, Kişisel Alan ve Turu Tekrarla',
          body: 'Hesapsız çevrimdışı çalışır. İsteğe bağlı Google senkronu, sürüm ve yasal bilgiler Kişisel Alan’da; JSON yedeği ⚙ altında; turu (?) veya ☰ menüsünden tekrar başlatın.',
        },
      ],
    },
  },
  ru: {
    voiceReveal: {
      hifzTipBody:
        'Подсказка: аяты сначала открыты — нажмите «Голос», чтобы прочитать любой аят и сразу перейти к нему, или «Скрыть все», чтобы заучивать эту страницу.',
    },
    tour: {
      welcomeDesc:
        'Впервые здесь? 7 коротких шагов по 8 риваятам, настройкам чтения, голосовому поиску, Планировщику и Тетради.',
      steps: [
        {
          target: 'riwaya-picker',
          title: '1. Восемь риваятов офлайн',
          body: 'Переключайтесь в любой момент офлайн между Хафсом, Варшем, Калуном, Шубой, Ад-Дури, Ас-Суси, Аль-Баззи и Кунбулем.',
        },
        {
          target: 'appearance-controls',
          title: '2. Темы, Бумажный режим и шрифты (Aa)',
          body: 'В палитре 8 тем и Бумажный режим; в Aa настраиваются размер и шрифты, включая марокканский Мусхаф Аль-Мухаммади.',
        },
        {
          target: 'settings-gear',
          title: '3. Настройки (⚙) и Режим фокуса',
          body: 'В ⚙ выбирайте издание Мусхафа (Классика/Таджвид), непрерывную прокрутку (Мусхаф/Поток/Карточки), единицы перехода и JSON-бэкапы. Рядом ⤢ включает Фокус.',
        },
        {
          target: 'search-box',
          title: '4. Арабский, латиница и голосовой поиск',
          body: 'Ищите без огласовок на арабском, через экранную клавиатуру, латиницей («ghafur rahim», «3alim 7akim») или кнопкой «Голос».',
        },
        {
          target: 'sidebar-nav',
          title: '5. Коран, Планировщик и Голосовой квиз',
          body: 'Переключайтесь между Кораном (Мусхаф, Поток, Карточки, выделение и Хифз голосом), Планировщиком (планы и навёрстывание) и Квизом (непрерывная голосовая проверка).',
        },
        {
          target: 'sidebar-categories',
          title: '6. Тетрадь Муташабихат',
          body: 'Группируйте похожие аяты по цветным категориям в порядке Корана, добавляйте заметки, сравнивайте слова и тренируйтесь в режиме учёбы.',
        },
        {
          target: 'help-replay',
          title: '7. Повторить тур и открыть справку в любой момент',
          body: 'Опциональная синхронизация Google находится в Личном кабинете. Полную справку и этот тур всегда можно открыть через ? на ПК или меню ☰ на телефоне.',
        },
      ],
    },
    help: {
      sections: [
        {
          title: '1. Чтение Корана, Фокус (⤢) и Настройки (⚙)',
          body: 'Мусхаф (15 строк), Поток или Карточки, быстрый переход по Суре/Странице/Джузу/Хизбу сверху, а в ⚙ — издания, непрерывная прокрутка и Бумажный режим.',
        },
        {
          title: '2. Хифз и голос: поиск аята + пословное открытие',
          body: 'В Хифзе аяты открыты по умолчанию: нажмите «Голос», чтобы прочитать аят и перейти к нему (или выбрать из нескольких совпадений), или «Скрыть все» для заучивания по словам.',
        },
        {
          title: '3. Поиск: арабский, клавиатура, латиница и голос',
          body: 'Поиск без огласовок, экранная клавиатура, латиница/арабизи или кнопка «Голос» в режимах без ташкиля.',
        },
        {
          title: '4. Восемь риваятов, марокканский шрифт и сравнение',
          body: 'Переключайте 8 риваятов офлайн, выбирайте марокканский шрифт в Aa и сравнивайте чтения.',
        },
        {
          title: '5. Тетрадь Муташабихат, сравнение и PDF',
          body: 'Категории в порядке Корана, личные заметки, пословное сравнение 2–5 аятов и печать PDF.',
        },
        {
          title: '6. Умный планировщик и непрерывный голосовой квиз',
          body: 'Параллельные планы с навёрстыванием; в квизе микрофон не выключается между карточками и открывает только точно произнесённые слова.',
        },
        {
          title: '7. 100 % офлайн, Личный кабинет и повтор тура',
          body: 'Работает офлайн без входа. Google-синхронизация, версия и правовая информация — в Личном кабинете; JSON-бэкап — в ⚙; повтор тура — через «?» или ☰.',
        },
      ],
    },
  },
  uk: {
    voiceReveal: {
      hifzTipBody:
        'Підказка: аяти спочатку видимі — натисніть «Голос», щоб прочитати будь-який аят і перейти до нього, або «Сховати все», щоб вивчати цю сторінку.',
    },
    tour: {
      welcomeDesc:
        'Уперше тут? 7 коротких кроків по 8 ріваятах, налаштуваннях читання, голосовому пошуку, Планувальнику і Зошиту.',
      steps: [
        {
          target: 'riwaya-picker',
          title: '1. Вісім ріваятів офлайн',
          body: 'Перемикайтеся будь-коли офлайн між Хафсом, Варшем, Калуном, Шубою, Ад-Дурі, Ас-Сусі, Аль-Баззі та Кунбулем.',
        },
        {
          target: 'appearance-controls',
          title: '2. Теми, Паперовий режим і шрифти (Aa)',
          body: 'Палітра дає 8 тем і Паперовий режим; Aa змінює розмір і шрифти, включно з марокканським Мусхафом Аль-Мухаммаді.',
        },
        {
          target: 'settings-gear',
          title: '3. Налаштування (⚙) і Режим фокусу',
          body: 'У ⚙ обирайте видання Мусхафа (Класика/Таджвід), безперервну прокрутку (Мусхаф/Потік/Картки), одиниці переходу та JSON-бекапи. Поруч ⤢ вмикає Фокус.',
        },
        {
          target: 'search-box',
          title: '4. Арабський, латинський і голосовий пошук',
          body: 'Шукайте без голосівок арабською, екранною клавіатурою, латиницею («ghafur rahim», «3alim 7akim») або кнопкою «Голос».',
        },
        {
          target: 'sidebar-nav',
          title: '5. Коран, Планувальник і Голосовий квіз',
          body: 'Перемикайтеся між Кораном (Мусхаф, Потік, Картки, виділення і Хіфз голосом), Планувальником (плани та надолуження) і Квізом (безперервна голосова перевірка).',
        },
        {
          target: 'sidebar-categories',
          title: '6. Зошит Муташабіхат',
          body: 'Зберігайте схожі аяти у кольорових категоріях в порядку Корану, додавайте нотатки, порівнюйте слова і повторюйте в Режимі навчання.',
        },
        {
          target: 'help-replay',
          title: '7. Повторити тур і відкрити довідку будь-коли',
          body: 'Опціональна синхронізація Google — в Особистому просторі. Повний посібник і цей тур завжди доступні через ? на ПК або меню ☰ на телефоні.',
        },
      ],
    },
    help: {
      sections: [
        {
          title: '1. Читання Корану, Фокус (⤢) і Налаштування (⚙)',
          body: 'Мусхаф, Потік або Картки, перехід по Сурі/Сторінці/Джузу/Хізбу вгорі; у ⚙ — видання, безперервна прокрутка та Паперовий режим.',
        },
        {
          title: '2. Хіфз і голос: знайти аят + пословне відкриття',
          body: 'У Хіфзі аяти відкриті за замовчуванням: натисніть «Голос», щоб знайти аят голосом (або обрати з кількох збігів), або «Сховати все» для вивчення сторінки.',
        },
        {
          title: '3. Пошук: арабська, клавіатура, латиниця і голос',
          body: 'Пошук без голосівок, екранна клавіатура, латиниця/арабізі або голосова кнопка в режимах без ташкіля.',
        },
        {
          title: '4. Вісім ріваятів, марокканський шрифт і порівняння',
          body: 'Перемикайте 8 ріваятів офлайн, обирайте марокканський шрифт у Aa та порівнюйте читання.',
        },
        {
          title: '5. Зошит Муташабіхат, порівняння і PDF',
          body: 'Категорії в порядку Корану, нотатки, пословне порівняння 2–5 аятів та друк PDF.',
        },
        {
          title: '6. Розумний планувальник і безперервний голосовий квіз',
          body: 'Паралельні плани з надолуженням; у квізі мікрофон лишається увімкненим між картками та відкриває лише точно прочитані слова.',
        },
        {
          title: '7. 100 % офлайн, Особистий простір і повтор туру',
          body: 'Працює офлайн без входу. Синхронізація Google, версія та правова інформація — в Особистому просторі; JSON-бекап — у ⚙; повтор туру — через «?» або ☰.',
        },
      ],
    },
  },
  bs: {
    voiceReveal: {
      hifzTipBody:
        'Savjet: ajeti počinju vidljivi — pritisnite Glas da proučite bilo koji ajet i odmah skočite na njega, ili Sakrij sve da vježbate ovu stranicu.',
    },
    tour: {
      welcomeDesc:
        'Novi ste ovdje? U 7 kratkih koraka upoznajte 8 rivajeta, postavke čitanja, glasovnu pretragu, Planer i Svesku.',
      steps: [
        {
          target: 'riwaya-picker',
          title: '1. Osam autentičnih rivajeta offline',
          body: 'Mijenjajte u svakom trenutku offline između Hafsa, Verša, Kaluna, Šu‘be, Ed-Durija, Es-Susija, El-Bezzija i Kunbula.',
        },
        {
          target: 'appearance-controls',
          title: '2. Teme, Papirni režim i pisma (Aa)',
          body: 'Paleta nudi 8 tema i Papirni režim; pod Aa podesite veličinu i pismo, uključujući marokanski Mushaf Al-Muhammadi.',
        },
        {
          target: 'settings-gear',
          title: '3. Postavke (⚙) i Fokus režim',
          body: 'U ⚙ birate izdanje Mushafa (Klasični/Tedžvid), kontinuirano skrolovanje (Mushaf/Tok/Kartice), jedinice skoka i JSON backup. Pored je ⤢ za Fokus režim.',
        },
        {
          target: 'search-box',
          title: '4. Arapska, latinična i glasovna pretraga',
          body: 'Pretražujte bez hareketa na arapskom, putem tastature, latinicom («ghafur rahim», «3alim 7akim») ili dugmetom Glas.',
        },
        {
          target: 'sidebar-nav',
          title: '5. Kur’an, Planer i Glasovni kviz',
          body: 'Prebacujte se između Kur’ana (Mushaf, Tok, Kartice, Označavanje i Hifz glasom), Planera (paralelni planovi i nadoknada) i Kviza (stalna glasovna provjera).',
        },
        {
          target: 'sidebar-categories',
          title: '6. Sveska Mutešabihata',
          body: 'Svrstajte slične ajete u obojene kategorije kur’anskim redom, dodajte bilješke, poredite riječ po riječ i učite u Režimu učenja.',
        },
        {
          target: 'help-replay',
          title: '7. Ponovite vodič i pomoć kad god želite',
          body: 'Opciona Google sinhronizacija je u Ličnom prostoru. Puni vodič i ovu turu uvijek možete pokrenuti preko ? na računaru ili menija ☰ na mobitelu.',
        },
      ],
    },
    help: {
      sections: [
        {
          title: '1. Čitač Kur’ana, Fokus (⤢) i Postavke (⚙)',
          body: 'Mushaf, Tok ili Kartice, brzi skok po Suri/Stranici/Džuzu/Hizbu gore, a u ⚙ izdanja Mushafa, kontinuirano skrolovanje i Papirni režim.',
        },
        {
          title: '2. Hifz i Glas: Pronađi ajet + Otkrivanje riječ po riječ',
          body: 'U Hifzu ajeti počinju vidljivi: kliknite Glas da proučite i pronađete ajet (ili odaberete između više podudaranja), ili Sakrij sve za preslišavanje stranice.',
        },
        {
          title: '3. Pretraga: arapski, tastatura, latinica i glas',
          body: 'Tražite bez hareketa, ekran-tastaturom, latinicom/arabizijem ili glasovnim dugmetom u režimima bez teškila.',
        },
        {
          title: '4. Osam rivajeta, marokansko pismo i poređenje',
          body: 'Mijenjajte 8 rivajeta offline, birajte Mushaf Al-Muhammadi pod Aa i poredite čitanja.',
        },
        {
          title: '5. Sveska Mutešabihata, Poređenje i PDF',
          body: 'Kategorije kur’anskim redom, bilješke, poređenje razlika 2–5 ajeta i štampa PDF listova.',
        },
        {
          title: '6. Pametni planer i stalni glasovni kviz',
          body: 'Paralelni planovi s nadoknadom; u kvizu mikrofon ostaje aktivan između kartica i otkriva samo precizno proučene riječi.',
        },
        {
          title: '7. 100 % offline, Lični prostor i ponavljanje ture',
          body: 'Radi offline bez naloga. Google sinhronizacija, verzija i pravne napomene u Ličnom prostoru; JSON backup u ⚙; ponovite turu preko (?) ili ☰.',
        },
      ],
    },
  },
};
