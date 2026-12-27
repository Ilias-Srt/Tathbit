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
        'Nouveau ici ? Découvrez en une minute toutes les fonctions : 8 Riwayat, Hifz & recherche vocale, Planificateur, Quiz vocal continu et Carnet de Mutashabihat.',
      steps: [
        {
          target: 'riwaya-picker',
          title: '1. Huit Riwayat authentiques & Annuler/Rétablir',
          body: 'Passez à tout moment entre Hafs, Warsh, Qalun, Shu‘bah, Al-Duri, As-Susi, Al-Bazzi et Qunbul hors ligne, et annulez ou rétablissez facilement toute modification.',
        },
        {
          target: 'appearance-controls',
          title: '2. Thèmes, Mode Papier & Écritures arabes (Aa)',
          body: 'La palette offre 8 thèmes reposants et le Mode Papier (parchemin chaleureux même en mode sombre). Aa règle la taille, l’interligne et la police (dont le Mushaf Al-Muhammadi marocain).',
        },
        {
          target: 'focus-settings',
          title: '3. Mode Focus (⤢) & Réglages de lecture (⚙)',
          body: 'Appuyez sur ⤢ pour masquer toutes les barres pendant la lecture ou le quiz. Dans ⚙ Réglages, choisissez l’édition du Mushaf (Classique/Tajwid), le défilement continu (Mushaf/Flux/Cartes) et vos unités de saut (Sourate/Page/Juz/Hizb).',
        },
        {
          target: 'sidebar-nav',
          title: '4. Mushaf · Flux · Cartes, Marquage & Hifz vocal',
          body: 'Lisez en Mushaf 15 lignes, Flux ou Cartes. En mode Hifz, les versets commencent visibles : appuyez sur Voix pour réciter un verset et y sauter directement, ou sur Tout masquer pour dévoiler mot par mot à la voix.',
        },
        {
          target: 'search-box',
          title: '5. Recherche sans voyelles, Latin/Arabizi & Voix',
          body: 'Recherchez sans voyelles en arabe, au clavier intégré, en latin/arabizi (« ghafur rahim », « 3alim 7akim ») ou via le bouton Voix dans les modes sans tashkil, et comparez les Riwayat.',
        },
        {
          target: 'sidebar-categories',
          title: '6. Carnet Mutashabihat, Comparaison & Étude',
          body: 'Classez vos versets par catégories et sous-groupes colorés (toujours dans l’ordre du Coran), ajoutez des notes, comparez 2 à 5 versets mot par mot et imprimez des fiches PDF.',
        },
        {
          target: 'sidebar-tools',
          title: '7. Planificateur, Quiz vocal continu & Sync Cloud',
          body: 'Suivez plusieurs plans (Lecture, Hifz, Révision, Rattrapage). Au Quiz, le micro reste actif entre les questions et ne dévoile que les mots récités avec précision. Synchronisez avec Google dans votre Espace personnel ou exportez en JSON.',
        },
        {
          target: 'help-replay',
          title: '8. Revoir cette visite et le guide à tout moment',
          body: 'Vous pouvez rouvrir le guide complet et relancer cette visite interactive à tout moment depuis l’icône d’aide (?) en haut (ou le menu ☰ sur mobile).',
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
          body: 'En mode Hifz, les versets démarrent visibles : appuyez sur Voix pour réciter un verset et y aller directement (le micro s’arrête automatiquement une fois trouvé), ou appuyez sur Tout masquer pour réciter la page mot par mot.',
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
        '¿Nuevo aquí? Descubre en un minuto todas las funciones: 8 Riwayat, Hifz y búsqueda por voz, Planificador, Quiz vocal continuo y Cuaderno de Mutashabihat.',
      steps: [
        {
          target: 'riwaya-picker',
          title: '1. Ocho Riwayat auténticas y Deshacer/Rehacer',
          body: 'Cambia en cualquier momento entre Hafs, Warsh, Qalun, Shu‘bah, Al-Duri, As-Susi, Al-Bazzi y Qunbul sin conexión, y deshaz o rehace cambios fácilmente.',
        },
        {
          target: 'appearance-controls',
          title: '2. Temas, Modo Papel y Escrituras árabes (Aa)',
          body: 'La paleta incluye 8 temas suaves y Modo Papel (pergamino cálido incluso en modo oscuro). En Aa ajusta el tamaño, interlineado y fuente (incluido el Mushaf Al-Muhammadi marroquí).',
        },
        {
          target: 'focus-settings',
          title: '3. Modo Enfoque (⤢) y Ajustes de lectura (⚙)',
          body: 'Pulsa ⤢ para ocultar todas las barras al leer o hacer quizzes. En ⚙ Ajustes elige la edición del Mushaf (Clásico/Taywid), el desplazamiento continuo (Mushaf/Flujo/Tarjetas) y tus unidades de salto (Sura/Página/Yuz/Hizb).',
        },
        {
          target: 'sidebar-nav',
          title: '4. Mushaf · Flujo · Tarjetas, Marcado y Hifz por voz',
          body: 'Alterna entre Mushaf de 15 líneas, Flujo y Tarjetas. En Hifz las aleyas inician visibles: pulsa Voz para recitar una aleya y saltar directamente a ella, o pulsa Ocultar todo para revelar palabra por palabra con tu voz.',
        },
        {
          target: 'search-box',
          title: '5. Búsqueda sin vocales, Latín/Arabizi y Voz',
          body: 'Busca sin vocales en árabe, con el teclado árabe, en latín/arabizi (« ghafur rahim », « 3alim 7akim ») o con el botón Voz en modos sin tashkil, y compara Riwayat.',
        },
        {
          target: 'sidebar-categories',
          title: '6. Cuaderno Mutashabihat, Comparador y Estudio',
          body: 'Organiza aleyas similares en categorías y subgrupos con color (siempre en orden coránico), añade notas, compara 2–5 aleyas palabra por palabra e imprime hojas PDF.',
        },
        {
          target: 'sidebar-tools',
          title: '7. Planificador, Quiz vocal continuo y Sync Cloud',
          body: 'Lleva planes paralelos (Lectura, Hifz, Repaso, Recuperación). En el Quiz el micrófono sigue activo entre preguntas y solo destapa las palabras bien recitadas. Sincroniza opcionalmente con Google o exporta JSON.',
        },
        {
          target: 'help-replay',
          title: '8. Vuelve a ver esta guía cuando quieras',
          body: 'Puedes abrir la guía completa y repetir este recorrido interactivo en cualquier momento desde el icono de ayuda (?) arriba (o en el menú ☰ en el móvil).',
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
          body: 'En Hifz las aleyas empiezan visibles: pulsa Voz para recitar y saltar a cualquier aleya (el micro se apaga solo al encontrarla), o pulsa Ocultar todo para repasar la página palabra a palabra.',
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
        'Nuovo qui? Scopri tutte le funzioni in un minuto: 8 Riwayat, Hifz e ricerca vocale, Planner, Quiz vocale continuo e Quaderno Mutashabihat.',
      steps: [
        {
          target: 'riwaya-picker',
          title: '1. Otto Riwayat autentiche e Annulla/Ripeti',
          body: 'Passa in qualsiasi momento tra Hafs, Warsh, Qalun, Shu‘bah, Al-Duri, As-Susi, Al-Bazzi e Qunbul offline, e annulla/ripeti ogni modifica.',
        },
        {
          target: 'appearance-controls',
          title: '2. Temi, Modalità Carta e Scritture arabe (Aa)',
          body: 'Scegli tra 8 temi rilassanti e la Modalità Carta (pergamena calda anche in tema scuro). Da Aa regola dimensione, interlinea e font (incluso il Mushaf Al-Muhammadi marocchino).',
        },
        {
          target: 'focus-settings',
          title: '3. Modalità Focus (⤢) e Impostazioni di lettura (⚙)',
          body: 'Tocca ⤢ per nascondere tutte le barre durante lettura o quiz. In ⚙ Impostazioni scegli l’edizione Mushaf (Classico/Tajwid), lo scorrimento continuo (Mushaf/Flusso/Schede) e le unità di navigazione (Sura/Pagina/Juz/Hizb).',
        },
        {
          target: 'sidebar-nav',
          title: '4. Mushaf · Flusso · Schede, Evidenziazione e Hifz vocale',
          body: 'Leggi in Mushaf 15 righe, Flusso o Schede. In Hifz i versetti partono visibili: tocca Voce per recitare e saltare subito a un versetto, oppure Nascondi tutto per svelare parola per parola con la voce.',
        },
        {
          target: 'search-box',
          title: '5. Ricerca senza vocali, Latino/Arabizi e Ricerca vocale',
          body: 'Cerca senza vocali in arabo, con la tastiera araba, in latino/arabizi (« ghafur rahim », « 3alim 7akim ») o col tasto Voce nei modi senza tashkil, e confronta le Riwayat.',
        },
        {
          target: 'sidebar-categories',
          title: '6. Quaderno Mutashabihat, Confronto e Studio',
          body: 'Organizza i versetti simili in categorie colorate (sempre in ordine coranico), salva note mnemoniche, confronta 2–5 versetti parola per parola e stampa schede PDF.',
        },
        {
          target: 'sidebar-tools',
          title: '7. Planner, Quiz vocale continuo e Sync Cloud',
          body: 'Gestisci piani paralleli con recupero intelligente. Nel Quiz il microfono resta attivo tra le domande e svela solo le parole recitate con precisione. Sync Google opzionale nello Spazio personale o backup JSON.',
        },
        {
          target: 'help-replay',
          title: '8. Rivedi questo tour e la guida quando vuoi',
          body: 'Puoi riaprire la guida completa e ripetere questo tour interattivo in qualsiasi momento dall’icona aiuto (?) in alto (o dal menu ☰ su smartphone).',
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
          body: 'In Hifz i versetti iniziano visibili: tocca Voce per recitare e saltare al versetto (il microfono si spegne automaticamente), oppure tocca Nascondi tutto per ripassare parola per parola.',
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
        'Nieuw hier? Ontdek in een korte rondleiding alle functies: 8 Riwayat, Hifz & spraakzoeken, Planner, continue spraak-quiz en Mutashabihat-notitieboek.',
      steps: [
        {
          target: 'riwaya-picker',
          title: '1. Acht authentieke Riwayat & Ongedaan maken',
          body: 'Wissel offline tussen Hafs, Warsh, Qalun, Shu‘bah, Al-Duri, As-Susi, Al-Bazzi en Qunbul, en maak wijzigingen veilig ongedaan met de pijlen.',
        },
        {
          target: 'appearance-controls',
          title: '2. Thema’s, Papiermodus & Arabische schriften (Aa)',
          body: 'Kies uit 8 rustige thema’s en Papiermodus (warm perkament, ook ’s nachts). Met Aa pas je lettergrootte en schrift aan, incl. Marokkaans Mushaf Al-Muhammadi.',
        },
        {
          target: 'focus-settings',
          title: '3. Focusmodus (⤢) & Leesinstellingen (⚙)',
          body: 'Tik op ⤢ om alle balken te verbergen. In ⚙ Instellingen kies je Mushaf-edities (Klassiek/Tajwid), continu scrollen (Mushaf/Flow/Kaarten) en navigatie-eenheden (Soera/Pagina/Juz/Hizb).',
        },
        {
          target: 'sidebar-nav',
          title: '4. Mushaf · Flow · Kaarten, Markeren & Hifz-spraak',
          body: 'Lees in 15-regels Mushaf, Flow of Kaarten. In Hifz zijn verzen eerst zichtbaar: tik op Spraak om een vers op te zoeken door te reciteren, of tik op Alles verbergen voor woord-voor-woord onthullen.',
        },
        {
          target: 'search-box',
          title: '5. Zoeken zonder klinkers, Latijn/Arabizi & Spraakzoeken',
          body: 'Zoek zonder klinkers in het Arabisch, met het schermtoetsenbord, in Latijn/Arabizi (« ghafur rahim », « 3alim 7akim ») of met de microfoon in modi zonder tashkil.',
        },
        {
          target: 'sidebar-categories',
          title: '6. Mutashabihat-notitieboek, Vergelijken & Studiemodus',
          body: 'Orden vergelijkbare verzen in gekleurde categorieën (altijd in Koranvolgorde), schrijf ezelsbruggetjes, vergelijk 2–5 verzen woord voor woord en print PDF-bladen.',
        },
        {
          target: 'sidebar-tools',
          title: '7. Slimme Planner, Continue Spraak-Quiz & Cloud Sync',
          body: 'Beheer parallelle plannen met slim inhalen. In de Quiz blijft de microfoon actief tussen vragen en onthult alleen nauwkeurig gereciteerde woorden. Optionele Google-sync in Persoonlijke ruimte of JSON-back-up.',
        },
        {
          target: 'help-replay',
          title: '8. Rondleiding & gids altijd opnieuw openen',
          body: 'Je kunt deze interactieve rondleiding en de volledige gids altijd opnieuw starten via het ?-icoon bovenin (of via het ☰-menu op mobiel).',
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
          body: 'In Hifz starten verzen zichtbaar: tik op Spraak om elk vers te vinden (microfoon stopt automatisch), of tik op Alles verbergen om de pagina woord voor woord te oefenen.',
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
        'Yeni misiniz? Kısa turda tüm özellikleri keşfedin: 8 Rivayet, Hıfz ve Sesle Ayet Bulma, Akıllı Planlayıcı, Sürekli Sesli Quiz ve Müteşabihat Defteri.',
      steps: [
        {
          target: 'riwaya-picker',
          title: '1. Sekiz Sahih Rivayet ve Geri/İleri Al',
          body: 'Hafs, Verş, Kalun, Şu‘be, Ed-Duri, Es-Susi, El-Bezzi ve Kunbul arasında çevrimdışı geçiş yapın; yanındaki oklarla tüm değişiklikleri güvenle geri alın.',
        },
        {
          target: 'appearance-controls',
          title: '2. Temalar, Kâğıt Modu ve Hat Seçimi (Aa)',
          body: 'Paletten 8 göz dostu tema ve Kâğıt Modu (karanlık temada bile sıcak sayfa) seçin. Aa menüsünden yazı boyutunu ve Fas Mushaf Al-Muhammadi dâhil hatları değiştirin.',
        },
        {
          target: 'focus-settings',
          title: '3. Odak Modu (⤢) ve Okuma Ayarları (⚙)',
          body: 'Okurken veya quizde tüm çubukları gizlemek için ⤢ dokunun. ⚙ Ayarlar’da Mushaf sürümünü (Klasik/Tecvid), sürekli kaydırmayı (Mushaf/Akış/Kartlar) ve üst gezinme birimlerini (Sure/Sayfa/Cüz/Hizb) seçin.',
        },
        {
          target: 'sidebar-nav',
          title: '4. Mushaf · Akış · Kartlar, İşaretleme ve Hıfz Sesi',
          body: '15 satırlık Mushaf, Akış ve Kartlar arasında geçin. Hıfz modunda ayetler görünür başlar: Ses’e dokunup herhangi bir ayeti okuyarak doğrudan gidin veya Tümünü Gizle ile kelime kelime sesli açın.',
        },
        {
          target: 'search-box',
          title: '5. Hareketsiz Arama, Latin/Arabizi ve Sesli Arama',
          body: 'Arapça harekesiz, ekran klavyesiyle, Latin/Arabizi (“ghafur rahim”, “3alim 7akim”) ile veya harekesiz modlarda Ses düğmesiyle arayın ve rivayetleri karşılaştırın.',
        },
        {
          target: 'sidebar-categories',
          title: '6. Müteşabihat Defteri, Karşılaştırma ve Çalışma',
          body: 'Benzer ayetleri renkli kategorilere ayırın (her zaman Kur’an sırasıyla), notlar ekleyin, 2–5 ayeti kelime kelime karşılaştırın ve PDF çıktı alın.',
        },
        {
          target: 'sidebar-tools',
          title: '7. Akıllı Planlayıcı, Sürekli Sesli Quiz ve Bulut Senkron',
          body: 'Okuma/Hıfz/Tekrar planlarını akıllı telafiyle yönetin. Quizde mikrofon sorular boyunca açık kalır ve yalnızca doğru okunan kelimeleri açar. Kişisel Alan’dan isteğe bağlı Google senkronu veya JSON yedek alın.',
        },
        {
          target: 'help-replay',
          title: '8. Turu ve Rehberi İstediğiniz Zaman Tekrar Açın',
          body: 'Bu etkileşimli turu ve tam rehberi istediğiniz zaman üst çubuktaki ? yardım simgesinden (mobilde ☰ menüsünden) yeniden başlatabilirsiniz.',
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
          body: 'Hıfz’a girdiğinizde ayetler görünür başlar: Ses ile okuduğunuz ayete doğrudan gidin (bulunca mikrofon kapanır) veya Tümünü Gizle ile sayfada sesli ezber yapın.',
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
        'Впервые здесь? Быстрый тур по всем возможностям: 8 риваятов, Хифз и голосовой поиск аята, Умный планировщик, непрерывный голосовой квиз и тетрадь Муташабихат.',
      steps: [
        {
          target: 'riwaya-picker',
          title: '1. Восемь риваятов и Отмена/Повтор',
          body: 'Переключайтесь офлайн между Хафсом, Варшем, Калуном, Шубой, Ад-Дури, Ас-Суси, Аль-Баззи и Кунбулем. Рядом — стрелки отмены и повтора любых действий.',
        },
        {
          target: 'appearance-controls',
          title: '2. Темы, Бумажный режим и шрифты (Aa)',
          body: 'В палитре 8 спокойных тем и Бумажный режим (тёплый лист даже ночью). В Aa настраиваются размер, интервал и шрифт, включая марокканский Мусхаф Аль-Мухаммади.',
        },
        {
          target: 'focus-settings',
          title: '3. Режим фокуса (⤢) и Настройки чтения (⚙)',
          body: 'Кнопка ⤢ скрывает все панели при чтении и в квизе. В ⚙ Настройках выбираются издания Мусхафа (Классика/Таджвид), непрерывная прокрутка (Мусхаф/Поток/Карточки) и единицы перехода (Сура/Страница/Джуз/Хизб).',
        },
        {
          target: 'sidebar-nav',
          title: '4. Мусхаф · Поток · Карточки, выделение и голос в Хифзе',
          body: 'Читайте в 15-строчном Мусхафе, Потоке или Карточках. В режиме Хифз аяты сначала открыты: нажмите «Голос», чтобы прочитать любой аят и сразу перейти к нему, или «Скрыть все» для пословного открытия голосом.',
        },
        {
          target: 'search-box',
          title: '5. Точный поиск, Латиница/Арабизи и Голосовой поиск',
          body: 'Ищите без огласовок на арабском, через экранную клавиатуру, латиницей («ghafur rahim», «3alim 7akim») или кнопкой «Голос» в режимах без ташкиля, и сравнивайте риваяты.',
        },
        {
          target: 'sidebar-categories',
          title: '6. Тетрадь Муташабихат, сравнение и режим учёбы',
          body: 'Группируйте похожие аяты по цветным категориям (всегда в порядке Корана), добавляйте заметки, сравнивайте 2–5 аятов по словам и печатайте PDF-листы.',
        },
        {
          target: 'sidebar-tools',
          title: '7. Планировщик, непрерывный голосовой квиз и синхронизация',
          body: 'Ведите параллельные планы с умным навёрстыванием. В квизе микрофон остаётся включённым между вопросами и открывает только точно прочитанные слова. Опциональная синхронизация Google в Личном кабинете или JSON-бэкап.',
        },
        {
          target: 'help-replay',
          title: '8. Повторить тур и открыть справку в любой момент',
          body: 'Вы всегда можете снова открыть полное руководство и повторить этот интерактивный тур через значок «?» сверху (или в меню ☰ на телефоне).',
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
          body: 'В Хифзе аяты открыты по умолчанию: нажмите «Голос», чтобы прочитать аят и перейти к нему (микрофон выключится сам), или «Скрыть все» для заучивания по словам.',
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
        'Уперше тут? Швидкий тур усіма функціями: 8 ріваятів, Хіфз і голосовий пошук аяту, Розумний планувальник, безперервний голосовий квіз і зошит Муташабіхат.',
      steps: [
        {
          target: 'riwaya-picker',
          title: '1. Вісім ріваятів і Скасувати/Повторити',
          body: 'Перемикайтеся офлайн між Хафсом, Варшем, Калуном, Шубою, Ад-Дурі, Ас-Сусі, Аль-Баззі та Кунбулем, а стрілками поруч скасовуйте зміни.',
        },
        {
          target: 'appearance-controls',
          title: '2. Теми, Паперовий режим і шрифти (Aa)',
          body: 'Обирайте з 8 тем і Паперового режиму (тепла сторінка навіть уночі). В Aa змінюйте розмір, інтервал і шрифт, включно з марокканським Мусхафом Аль-Мухаммаді.',
        },
        {
          target: 'focus-settings',
          title: '3. Режим фокусу (⤢) і Налаштування читання (⚙)',
          body: '⤢ приховує всі панелі під час читання чи квізу. У ⚙ Налаштуваннях обирайте видання Мусхафа (Класика/Таджвід), безперервну прокрутку (Мусхаф/Потік/Картки) і одиниці переходу (Сура/Сторінка/Джуз/Хізб).',
        },
        {
          target: 'sidebar-nav',
          title: '4. Мусхаф · Потік · Картки, виділення та голос у Хіфзі',
          body: 'Читайте у 15-рядковому Мусхафі, Потоці чи Картках. У Хіфзі аяти спочатку відкриті: натисніть «Голос», щоб прочитати аят і одразу перейти до нього, або «Сховати все» для пословного відкриття голосом.',
        },
        {
          target: 'search-box',
          title: '5. Точний пошук, Латиниця/Арабізі та Голосовий пошук',
          body: 'Шукайте без голосівок арабською, екранною клавіатурою, латиницею («ghafur rahim», «3alim 7akim») або кнопкою «Голос» у режимах без ташкіля.',
        },
        {
          target: 'sidebar-categories',
          title: '6. Зошит Муташабіхат, порівняння та навчання',
          body: 'Зберігайте схожі аяти у кольорових категоріях (завжди в порядку Корану), додавайте нотатки, порівнюйте 2–5 аятів по словах і друкуйте PDF.',
        },
        {
          target: 'sidebar-tools',
          title: '7. Планувальник, безперервний голосовий квіз і синхронізація',
          body: 'Ведіть паралельні плани з розумним надолуженням. У квізі мікрофон лишається активним між питаннями і відкриває лише точно прочитані слова. Опціональна синхронізація Google в Особистому просторі або JSON-бекап.',
        },
        {
          target: 'help-replay',
          title: '8. Повторити тур і відкрити довідку будь-коли',
          body: 'Ви завжди можете знову відкрити повний посібник і повторити цей тур через значок «?» вгорі (або меню ☰ на телефоні).',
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
          body: 'У Хіфзі аяти відкриті за замовчуванням: натисніть «Голос», щоб знайти аят голосом (мікрофон вимкнеться сам), або «Сховати все» для вивчення сторінки.',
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
        'Novi ste ovdje? U kratkom vodiču otkrijte sve mogućnosti: 8 rivajeta, Hifz i glasovno pronalaženje ajeta, Pametni planer, stalni glasovni kviz i svesku Mutešabihata.',
      steps: [
        {
          target: 'riwaya-picker',
          title: '1. Osam autentičnih rivajeta i Poništi/Ponovi',
          body: 'Mijenjajte offline između Hafsa, Verša, Kaluna, Šu‘be, Ed-Durija, Es-Susija, El-Bezzija i Kunbula, uz strelice za poništavanje izmjena.',
        },
        {
          target: 'appearance-controls',
          title: '2. Teme, Papirni režim i arapska pisma (Aa)',
          body: 'Paleta nudi 8 ugodnih tema i Papirni režim (topli papir i noću). Pod Aa podesite veličinu i pismo, uključujući marokanski Mushaf Al-Muhammadi.',
        },
        {
          target: 'focus-settings',
          title: '3. Fokus režim (⤢) i Postavke čitanja (⚙)',
          body: '⤢ jednim klikom sakriva sve trake tokom čitanja ili kviza. U ⚙ Postavkama birate izdanje Mushafa (Klasični/Tedžvid), neprekidno skrolovanje (Mushaf/Tok/Kartice) i jedinice navigacije (Sura/Stranica/Džuz/Hizb).',
        },
        {
          target: 'sidebar-nav',
          title: '4. Mushaf · Tok · Kartice, Označavanje i Hifz glasom',
          body: 'Čitajte u 15-rednom Mushafu, Toku ili Karticama. U Hifz režimu ajeti su najprije vidljivi: kliknite Glas da proučite ajet i skočite na njega, ili Sakrij sve za otkrivanje riječ po riječ glasom.',
        },
        {
          target: 'search-box',
          title: '5. Pretraga bez hareketa, Latinica/Arabizi i Glas',
          body: 'Pretražujte bez vokala na arapskom, putem tastature, latinicom («ghafur rahim», «3alim 7akim») ili dugmetom Glas u režimima bez teškila i poredite rivajete.',
        },
        {
          target: 'sidebar-categories',
          title: '6. Sveska Mutešabihata, Poređenje i Režim učenja',
          body: 'Svrstajte slične ajete u obojene kategorije (uvijek kur’anskim redoslijedom), pišite bilješke, poredite 2–5 ajeta riječ po riječ i štampajte PDF.',
        },
        {
          target: 'sidebar-tools',
          title: '7. Planer, Stalni glasovni kviz i Cloud sinhronizacija',
          body: 'Vodite paralelne planove s pametnom nadoknadom. U kvizu mikrofon ostaje uključen između pitanja i otkriva samo tačno proučene riječi. Opciona Google sinhronizacija u Ličnom prostoru ili JSON backup.',
        },
        {
          target: 'help-replay',
          title: '8. Ponovite vodič i pomoć kad god želite',
          body: 'Puni vodič i ovu interaktivnu turu možete ponovo pokrenuti u bilo kojem trenutku preko ikonice ? gore (ili menija ☰ na mobitelu).',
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
          body: 'U Hifzu ajeti počinju vidljivi: kliknite Glas da proučite i pronađete ajet (mikrofon se sam gasi), ili Sakrij sve za preslišavanje stranice.',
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
