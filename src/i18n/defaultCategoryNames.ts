import type { Language } from '../types/quran.ts';

export type DefaultCategoryId =
  | 'cat-names-attributes'
  | 'cat-openings-transitions'
  | 'cat-verse-endings'
  | 'cat-prophets-stories'
  | 'cat-high-confusion'
  // Legacy IDs kept for localization of existing users' saved categories
  | 'cat-verb-endings'
  | 'cat-hereafter-warnings'
  | 'cat-parables-oaths';

export interface LocalizedCatCopy {
  name: string;
  desc: string;
}

export const DEFAULT_CATEGORY_I18N: Record<Language, Record<DefaultCategoryId, LocalizedCatCopy>> = {
  en: {
    'cat-names-attributes': {
      name: 'Names & Attributes of Allah',
      desc: 'Verse endings and divine names such as Alimun Hakim, Ghafurun Rahim.',
    },
    'cat-openings-transitions': {
      name: 'Verse Openings',
      desc: 'Recurring verse openings such as Wa idh qala, Ya ayyuha alladhina amanu.',
    },
    'cat-verse-endings': {
      name: 'Verse Endings',
      desc: "Recurring Fawasil, verb endings (ya'lamun vs. ta'lamun), and similar verse closings.",
    },
    'cat-prophets-stories': {
      name: 'Prophets & Stories',
      desc: 'Names of prophets, recurring dialogues, and parallel narrative structures.',
    },
    'cat-high-confusion': {
      name: 'High-Confusion Verses',
      desc: 'Nearly identical verses and recurring mid-verse clauses differing by only 1–2 words.',
    },
    'cat-verb-endings': {
      name: 'Verb Endings & Grammar',
      desc: "Verb person shifts (ya'lamun vs. ta'lamun), singular/plural, and grammatical endings.",
    },
    'cat-hereafter-warnings': {
      name: 'Hereafter, Paradise & Warnings',
      desc: 'Parallel descriptions of the Hereafter, Paradise, and warnings with subtle differences.',
    },
    'cat-parables-oaths': {
      name: 'Parables, Oaths & Commands',
      desc: 'Quranic parables, divine oaths, rulings, and recurring commands.',
    },
  },
  ar: {
    'cat-names-attributes': {
      name: 'أسماء الله وصفاته',
      desc: 'فواصل الآيات وأسماء الله الحسنى مثل: عليم حكيم، غفور رحيم.',
    },
    'cat-openings-transitions': {
      name: 'بدايات الآيات',
      desc: 'فواتح وبدايات الآيات المتكررة مثل: وإذ قال، يا أيها الذين آمنوا.',
    },
    'cat-verse-endings': {
      name: 'نهايات الآيات',
      desc: 'فواصل ونهايات الآيات المتشابهة وتبدّل صيغ الأفعال مثل: يعلمون / تعلمون.',
    },
    'cat-prophets-stories': {
      name: 'الأنبياء والقصص',
      desc: 'أسماء الأنبياء، والحوارات المتكررة، والقصص القرآني المتشابه.',
    },
    'cat-high-confusion': {
      name: 'مواضع الاشتباه الدقيقة',
      desc: 'آيات شبه متطابقة وعبارات متكررة وسط الآيات تختلف في كلمة أو كلمتين.',
    },
    'cat-verb-endings': {
      name: 'نهايات الأفعال والنحو',
      desc: 'تبدّل صيغ الأفعال (يعلمون / تعلمون)، والإفراد والجمع، والفروق النحوية.',
    },
    'cat-hereafter-warnings': {
      name: 'الآخرة والجنة والإنذار',
      desc: 'أوصاف متقاربة للآخرة والجنة والنار والإنذار مع فروق دقيقة.',
    },
    'cat-parables-oaths': {
      name: 'الأمثال والأقسام والأوامر',
      desc: 'الأمثال القرآنية، والأقسام، والأوامر والتكاليف المتشابهة.',
    },
  },
  de: {
    'cat-names-attributes': {
      name: 'Namen & Eigenschaften Allahs',
      desc: 'Versenden und göttliche Namen wie Alimun Hakim oder Ghafurun Rahim.',
    },
    'cat-openings-transitions': {
      name: 'Versanfänge',
      desc: 'Wiederkehrende Versanfänge wie Wa idh qala oder Ya ayyuha alladhina amanu.',
    },
    'cat-verse-endings': {
      name: 'Versenden',
      desc: 'Wiederkehrende Fawasil, Verbendungen (yaʿlamun vs. taʿlamun) und ähnliche Versschlüsse.',
    },
    'cat-prophets-stories': {
      name: 'Propheten & Geschichten',
      desc: 'Namen der Propheten, wiederkehrende Dialoge und parallele Erzählungen.',
    },
    'cat-high-confusion': {
      name: 'Hohe Verwechslungsgefahr',
      desc: 'Nahezu identische Verse und wiederkehrende Wendungen mitten in Versen.',
    },
    'cat-verb-endings': {
      name: 'Verbendungen & Grammatik',
      desc: 'Personenwechsel (yaʿlamun vs. taʿlamun), Singular/Plural und grammatische Endungen.',
    },
    'cat-hereafter-warnings': {
      name: 'Jenseits, Paradies & Warnungen',
      desc: 'Ähnliche Beschreibungen des Jenseits, Paradieses und der Warnungen mit feinen Abweichungen.',
    },
    'cat-parables-oaths': {
      name: 'Gleichnisse, Schwüre & Gebote',
      desc: 'Koranische Gleichnisse, Schwüre, Gebote und wiederkehrende Anweisungen.',
    },
  },
  fr: {
    'cat-names-attributes': {
      name: 'Noms & Attributs d’Allah',
      desc: 'Clôtures de versets et Noms divins tels que Alimun Hakim, Ghafurun Rahim.',
    },
    'cat-openings-transitions': {
      name: 'Débuts de versets',
      desc: 'Ouvertures récurrentes telles que Wa idh qala, Ya ayyuha alladhina amanu.',
    },
    'cat-verse-endings': {
      name: 'Fins de versets',
      desc: 'Fawasil récurrents, terminaisons verbales (ya’lamun / ta’lamun) et clôtures similaires.',
    },
    'cat-prophets-stories': {
      name: 'Prophètes & Récits',
      desc: 'Noms des prophètes, dialogues récurrents et récits parallèles.',
    },
    'cat-high-confusion': {
      name: 'Versets à forte confusion',
      desc: 'Versets presque identiques et formules récurrentes en milieu de verset.',
    },
    'cat-verb-endings': {
      name: 'Terminaisons verbales & Grammaire',
      desc: 'Changements de personne (ya’lamun / ta’lamun), singulier/pluriel et grammaire.',
    },
    'cat-hereafter-warnings': {
      name: 'Au-delà, Paradis & Avertissements',
      desc: 'Descriptions parallèles de l’Au-delà, du Paradis et des avertissements.',
    },
    'cat-parables-oaths': {
      name: 'Paraboles, Serments & Commandements',
      desc: 'Paraboles coraniques, serments divins et commandements récurrents.',
    },
  },
  es: {
    'cat-names-attributes': {
      name: 'Nombres y Atributos de Allah',
      desc: 'Finales de aleyas y nombres divinos como Alimun Hakim, Ghafurun Rahim.',
    },
    'cat-openings-transitions': {
      name: 'Inicios de aleyas',
      desc: 'Comienzos frecuentes como Wa idh qala, Ya ayyuha alladhina amanu.',
    },
    'cat-verse-endings': {
      name: 'Finales de aleyas',
      desc: 'Fawasil recurrentes, terminaciones verbales (ya’lamun / ta’lamun) y cierres similares.',
    },
    'cat-prophets-stories': {
      name: 'Profetas e Historias',
      desc: 'Nombres de profetas, diálogos recurrentes y relatos paralelos.',
    },
    'cat-high-confusion': {
      name: 'Aleyas de alta confusión',
      desc: 'Aleyas casi idénticas y cláusulas recurrentes en medio de las aleyas.',
    },
    'cat-verb-endings': {
      name: 'Terminaciones verbales y Gramática',
      desc: 'Cambios de persona verbal (ya’lamun / ta’lamun), singular/plural y gramática.',
    },
    'cat-hereafter-warnings': {
      name: 'Más Allá, Paraíso y Advertencias',
      desc: 'Descripciones similares del Más Allá, el Paraíso y las advertencias.',
    },
    'cat-parables-oaths': {
      name: 'Parábolas, Juramentos y Mandatos',
      desc: 'Parábolas coránicas, juramentos y mandatos recurrentes.',
    },
  },
  it: {
    'cat-names-attributes': {
      name: 'Nomi e Attributi di Allah',
      desc: 'Chiusure di versetti e Nomi divini come Alimun Hakim, Ghafurun Rahim.',
    },
    'cat-openings-transitions': {
      name: 'Inizi dei versetti',
      desc: 'Aperture ricorrenti come Wa idh qala, Ya ayyuha alladhina amanu.',
    },
    'cat-verse-endings': {
      name: 'Finali dei versetti',
      desc: 'Fawasil ricorrenti, desinenze verbali (ya’lamun / ta’lamun) e chiusure simili.',
    },
    'cat-prophets-stories': {
      name: 'Profeti e Racconti',
      desc: 'Nomi dei profeti, dialoghi ricorrenti e narrazioni parallele.',
    },
    'cat-high-confusion': {
      name: 'Versetti ad alta confusione',
      desc: 'Versetti quasi identici e formule ricorrenti all’interno dei versetti.',
    },
    'cat-verb-endings': {
      name: 'Desinenze verbali e Grammatica',
      desc: 'Cambi di persona (ya’lamun / ta’lamun), singolare/plurale e grammatica.',
    },
    'cat-hereafter-warnings': {
      name: 'Aldilà, Paradiso e Ammonimenti',
      desc: 'Descrizioni parallele dell’Aldilà, del Paradiso e degli ammonimenti.',
    },
    'cat-parables-oaths': {
      name: 'Parabole, Giuramenti e Comandi',
      desc: 'Parabole coraniche, giuramenti e comandi ricorrenti.',
    },
  },
  nl: {
    'cat-names-attributes': {
      name: 'Namen & Eigenschappen van Allah',
      desc: 'Verseinden en goddelijke namen zoals Alimun Hakim, Ghafurun Rahim.',
    },
    'cat-openings-transitions': {
      name: 'Versopeningen',
      desc: 'Terugkerende openingen zoals Wa idh qala, Ya ayyuha alladhina amanu.',
    },
    'cat-verse-endings': {
      name: 'Verseinden',
      desc: 'Terugkerende fawasil, werkwoordsuitgangen (ya’lamun / ta’lamun) en vergelijkbare verseinden.',
    },
    'cat-prophets-stories': {
      name: 'Profeten & Verhalen',
      desc: 'Namen van profeten, terugkerende dialogen en parallelle verhalen.',
    },
    'cat-high-confusion': {
      name: 'Sterk op elkaar lijkende verzen',
      desc: 'Vrijwel identieke verzen en terugkerende zinsdelen midden in verzen.',
    },
    'cat-verb-endings': {
      name: 'Werkwoordsuitgangen & Grammatica',
      desc: 'Persoonswisselingen (ya’lamun / ta’lamun), enkelvoud/meervoud en grammatica.',
    },
    'cat-hereafter-warnings': {
      name: 'Hiernamaals, Paradijs & Waarschuwingen',
      desc: 'Parallelle beschrijvingen van het Hiernamaals, Paradijs en waarschuwingen.',
    },
    'cat-parables-oaths': {
      name: 'Gelijkenissen, Eden & Geboden',
      desc: 'Koranische gelijkenissen, eden en terugkerende geboden.',
    },
  },
  tr: {
    'cat-names-attributes': {
      name: 'Allah’ın İsim ve Sıfatları',
      desc: 'Alîmun Hakîm, Gafûrun Rahîm gibi ayet sonları ve Esmâü’l-Hüsnâ.',
    },
    'cat-openings-transitions': {
      name: 'Ayet Başlangıçları',
      desc: 'Ve iz kâle, Yâ eyyühellezîne âmenû gibi tekrarlayan başlangıçlar.',
    },
    'cat-verse-endings': {
      name: 'Ayet Sonları',
      desc: 'Tekrarlayan fasılalar, fiil sonları (ya’lemûn / ta’lemûn) ve benzer kapanışlar.',
    },
    'cat-prophets-stories': {
      name: 'Peygamberler ve Kıssalar',
      desc: 'Peygamber isimleri, tekrarlayan diyaloglar ve benzer kıssa yapıları.',
    },
    'cat-high-confusion': {
      name: 'Çok Karıştırılan Ayetler',
      desc: 'Neredeyse aynı ayetler ve ayet ortasında tekrarlanan ifadeler.',
    },
    'cat-verb-endings': {
      name: 'Fiil Sonları ve Dilbilgisi',
      desc: 'Şahıs değişimleri (ya’lemûn / ta’lemûn), tekil/çoğul ve gramer farkları.',
    },
    'cat-hereafter-warnings': {
      name: 'Ahiret, Cennet ve Uyarılar',
      desc: 'İnce farklarla ahiret, cennet ve uyarı tasvirleri.',
    },
    'cat-parables-oaths': {
      name: 'Meseller, Yeminler ve Emirler',
      desc: 'Kur’an meselleri, yeminler ve tekrarlayan emirler.',
    },
  },
  ru: {
    'cat-names-attributes': {
      name: 'Имена и Атрибуты Аллаха',
      desc: 'Окончания аятов с Именами Аллаха, например: Алим Хаким, Гафур Рахим.',
    },
    'cat-openings-transitions': {
      name: 'Начала аятов',
      desc: 'Повторяющиеся начала, например: Ва из каля, Йа айюхаллязина аману.',
    },
    'cat-verse-endings': {
      name: 'Окончания аятов',
      desc: 'Повторяющиеся концовки, глагольные окончания (я’лямун / та’лямун) и фавасиль.',
    },
    'cat-prophets-stories': {
      name: 'Пророки и истории',
      desc: 'Имена пророков, повторяющиеся диалоги и параллельные повествования.',
    },
    'cat-high-confusion': {
      name: 'Самые похожие аяты',
      desc: 'Почти одинаковые аяты и повторяющиеся обороты в середине аятов.',
    },
    'cat-verb-endings': {
      name: 'Окончания глаголов и грамматика',
      desc: 'Смена лица глаголов (я’лямун / та’лямун), единственное и множественное число.',
    },
    'cat-hereafter-warnings': {
      name: 'Вечная жизнь, Рай и предостережения',
      desc: 'Схожие описания Судного дня, Рая и предостережений с тонкими отличиями.',
    },
    'cat-parables-oaths': {
      name: 'Притчи, клятвы и повеления',
      desc: 'Коранические притчи, клятвы и повторяющиеся предписания.',
    },
  },
  uk: {
    'cat-names-attributes': {
      name: 'Імена та Атрибути Аллага',
      desc: 'Закінчення аятів із Прекрасними Іменами, як-от Алім Хакім, Гафур Рахім.',
    },
    'cat-openings-transitions': {
      name: 'Початки аятів',
      desc: 'Повторювані початки, наприклад: Ва із каля, Йа айюхаллязіна аману.',
    },
    'cat-verse-endings': {
      name: 'Закінчення аятів',
      desc: 'Повторювані кінцівки аятів і дієслівні форми (я’лямун / та’лямун).',
    },
    'cat-prophets-stories': {
      name: 'Пророки та історії',
      desc: 'Імена пророків, повторювані діалоги та паралельні оповіді.',
    },
    'cat-high-confusion': {
      name: 'Найбільш схожі аяти',
      desc: 'Майже однакові аяти та повторювані вислови всередині аятів.',
    },
    'cat-verb-endings': {
      name: 'Закінчення дієслів і граматика',
      desc: 'Зміна особи дієслів (я’лямун / та’лямун), однина та множина.',
    },
    'cat-hereafter-warnings': {
      name: 'Потойбіччя, Рай і застереження',
      desc: 'Схожі описи Потойбічного життя, Раю та застережень.',
    },
    'cat-parables-oaths': {
      name: 'Притчі, клятви та повеління',
      desc: 'Коранічні притчі, клятви й повторювані настанови.',
    },
  },
  bs: {
    'cat-names-attributes': {
      name: 'Allahova Imena i Svojstva',
      desc: 'Završeci ajeta i lijepa Imena poput Alimun Hakim, Gafurun Rahim.',
    },
    'cat-openings-transitions': {
      name: 'Počeci ajeta',
      desc: 'Česti počeci poput Ve iz kale, Ja ejjuhellezine amenu.',
    },
    'cat-verse-endings': {
      name: 'Završeci ajeta',
      desc: 'Ponavljani završeci ajeta i glagolski nastavci (ja’lemun / ta’lemun).',
    },
    'cat-prophets-stories': {
      name: 'Poslanici i Kazivanja',
      desc: 'Imena poslanika, ponavljani dijalozi i paralelna kazivanja.',
    },
    'cat-high-confusion': {
      name: 'Vrlo slični ajeti',
      desc: 'Gotovo identični ajeti i ponavljane fraze unutar ajeta.',
    },
    'cat-verb-endings': {
      name: 'Glagolski nastavci i Gramatika',
      desc: 'Promjene lica (ja’lemun / ta’lemun), jednina/množina i gramatičke razlike.',
    },
    'cat-hereafter-warnings': {
      name: 'Ahiret, Džennet i Opomene',
      desc: 'Slični opisi Ahireta, Dženneta i opomena s finim razlikama.',
    },
    'cat-parables-oaths': {
      name: 'Primjeri, Zakletve i Naredbe',
      desc: 'Kur’anski primjeri, zakletve i ponavljane naredbe.',
    },
  },
  id: {
    'cat-names-attributes': {
      name: 'Nama & Sifat Allah',
      desc: 'Akhir ayat dan Asmaul Husna seperti Alimun Hakim, Ghafurun Rahim.',
    },
    'cat-openings-transitions': {
      name: 'Awal Ayat',
      desc: 'Pembukaan ayat yang berulang seperti Wa idz qala, Ya ayyuhalladzina amanu.',
    },
    'cat-verse-endings': {
      name: 'Akhir Ayat',
      desc: 'Fawashil berulang, akhiran kata kerja (ya’lamun vs. ta’lamun), dan penutup ayat serupa.',
    },
    'cat-prophets-stories': {
      name: 'Para Nabi & Kisah',
      desc: 'Nama para nabi, dialog berulang, dan struktur kisah yang serupa.',
    },
    'cat-high-confusion': {
      name: 'Ayat Sangat Mirip',
      desc: 'Ayat hampir identik dan frasa berulang di tengah ayat.',
    },
    'cat-verb-endings': {
      name: 'Akhiran Kata Kerja & Tata Bahasa',
      desc: 'Perubahan subjek kata kerja (ya’lamun vs. ta’lamun), tunggal/jamak, dan nahwu.',
    },
    'cat-hereafter-warnings': {
      name: 'Akhirat, Surga & Peringatan',
      desc: 'Gambaran akhirat, surga, dan peringatan dengan perbedaan halus.',
    },
    'cat-parables-oaths': {
      name: 'Perumpamaan, Sumpah & Perintah',
      desc: 'Perumpamaan Al-Qur’an, sumpah, dan perintah yang berulang.',
    },
  },
  ms: {
    'cat-names-attributes': {
      name: 'Nama & Sifat Allah',
      desc: 'Penutup ayat dan Asmaul Husna seperti Alimun Hakim, Ghafurun Rahim.',
    },
    'cat-openings-transitions': {
      name: 'Permulaan Ayat',
      desc: 'Permulaan ayat yang berulang seperti Wa iz qala, Ya ayyuhallazina amanu.',
    },
    'cat-verse-endings': {
      name: 'Penutup Ayat',
      desc: 'Fawasil berulang, akhiran kata kerja (ya’lamun vs. ta’lamun) dan penutup ayat serupa.',
    },
    'cat-prophets-stories': {
      name: 'Para Nabi & Kisah',
      desc: 'Nama para nabi, dialog berulang dan kisah yang hampir sama.',
    },
    'cat-high-confusion': {
      name: 'Ayat Sangat Serupa',
      desc: 'Ayat hampir sama serta frasa berulang di pertengahan ayat.',
    },
    'cat-verb-endings': {
      name: 'Akhiran Kata Kerja & Tatabahasa',
      desc: 'Pertukaran pelaku kata kerja (ya’lamun vs. ta’lamun), tunggal/jamak dan nahu.',
    },
    'cat-hereafter-warnings': {
      name: 'Akhirat, Syurga & Peringatan',
      desc: 'Gambaran akhirat, syurga dan peringatan dengan perbezaan halus.',
    },
    'cat-parables-oaths': {
      name: 'Perumpamaan, Sumpah & Perintah',
      desc: 'Perumpamaan al-Quran, sumpah dan perintah yang berulang.',
    },
  },
  zh: {
    'cat-names-attributes': {
      name: '真主的尊名与属性',
      desc: '经文结尾与尊名，如“全知至睿”、“至赦至慈”。',
    },
    'cat-openings-transitions': {
      name: '经文开头',
      desc: '高频开头词，如“当时他说”、“信道的人们啊”。',
    },
    'cat-verse-endings': {
      name: '经文结尾',
      desc: '反复出现的结尾句式与动词词尾（如 ya‘lamun 与 ta‘lamun）。',
    },
    'cat-prophets-stories': {
      name: '先知与故事',
      desc: '先知名号、反复出现的对话及平行叙事结构。',
    },
    'cat-high-confusion': {
      name: '极易混淆的经文',
      desc: '几乎完全相同的经文以及经文中间反复出现的句段。',
    },
    'cat-verb-endings': {
      name: '动词词尾与语法',
      desc: '人称变化（如 ya‘lamun 与 ta‘lamun）、单复数及语法细微差异。',
    },
    'cat-hereafter-warnings': {
      name: '后世、乐园与警告',
      desc: '关于后世、乐园与警告的相似描述及细微差别。',
    },
    'cat-parables-oaths': {
      name: '比喻、誓言与诫命',
      desc: '古兰经比喻、誓言与反复出现的命令。',
    },
  },
  ur: {
    'cat-names-attributes': {
      name: 'اسماء و صفاتِ الٰہی',
      desc: 'آیات کے اختتامی اسماءِ حسنیٰ جیسے علیم حکیم، غفور رحیم۔',
    },
    'cat-openings-transitions': {
      name: 'آیات کے آغاز',
      desc: 'مکرر ابتدائی کلمات جیسے واذ قال، یا ایھا الذین آمنوا۔',
    },
    'cat-verse-endings': {
      name: 'آیات کے اختتام',
      desc: 'مکرر فواصل اور افعال کے اختتامی صیغے جیسے یعلمون / تعلمون۔',
    },
    'cat-prophets-stories': {
      name: 'انبیاء اور قصص',
      desc: 'انبیاء کے نام، مکرر مکالمے اور ملتے جلتے قرآنی واقعات۔',
    },
    'cat-high-confusion': {
      name: 'دقیق متشابہ آیات',
      desc: 'تقریباً یکساں آیات اور آیات کے درمیان مکرر عبارات۔',
    },
    'cat-verb-endings': {
      name: 'افعال کے اختتام اور نحو',
      desc: 'صیغوں کی تبدیلی (یعلمون / تعلمون)، واحد جمع اور نحوی فرق۔',
    },
    'cat-hereafter-warnings': {
      name: 'آخرت، جنت اور تنبیہات',
      desc: 'آخرت، جنت اور انذار کے ملتے جلتے مضامین۔',
    },
    'cat-parables-oaths': {
      name: 'امثال، اقسام اور احکام',
      desc: 'قرآنی مثالیں، قسمیں اور مکرر احکام۔',
    },
  },
  bn: {
    'cat-names-attributes': {
      name: 'আল্লাহর নাম ও গুণাবলি',
      desc: 'আয়াতের সমাপ্তি ও আল্লাহর সুন্দর নামসমূহ, যেমন আলিমুন হাকিম, গাফুরুর রাহিম।',
    },
    'cat-openings-transitions': {
      name: 'আয়াতের সূচনা',
      desc: 'বারবার আসা সূচনা যেমন ওয়া ইয কালা, ইয়া আইয়্যুহাল্লাযীনা আমানু।',
    },
    'cat-verse-endings': {
      name: 'আয়াতের সমাপ্তি',
      desc: 'পুনরাবৃত্ত ফাওয়াসিল ও ক্রিয়ার শেষাংশ (ইয়া’লামুন / তা’লামুন)।',
    },
    'cat-prophets-stories': {
      name: 'নবীগণ ও কাহিনীসমূহ',
      desc: 'নবীদের নাম, পুনরাবৃত্ত সংলাপ ও সমান্তরাল বর্ণনা।',
    },
    'cat-high-confusion': {
      name: 'অতি সাদৃশ্যপূর্ণ আয়াত',
      desc: 'প্রায় অভিন্ন আয়াত এবং আয়াতের মাঝে পুনরাবৃত্ত বাক্যাংশ।',
    },
    'cat-verb-endings': {
      name: 'ক্রিয়ার রূপ ও ব্যাকরণ',
      desc: 'ক্রিয়ার পুরুষ পরিবর্তন (ইয়া’লামুন / তা’লামুন), একবচন/বহুবচন ও ব্যাকরণগত পার্থক্য।',
    },
    'cat-hereafter-warnings': {
      name: 'আখিরাত, জান্নাত ও সতর্কবার্তা',
      desc: 'আখিরাত, জান্নাত ও সতর্কতার সূক্ষ্ম পার্থক্যযুক্ত বর্ণনা।',
    },
    'cat-parables-oaths': {
      name: 'উপমা, শপথ ও আদেশসমূহ',
      desc: 'কুরআনের উপমা, শপথ ও পুনরাবৃত্ত বিধান।',
    },
  },
  fa: {
    'cat-names-attributes': {
      name: 'اسماء و صفات الهی',
      desc: 'پایان آیات و نام‌های نیکوی خداوند مانند علیم حکیم و غفور رحیم.',
    },
    'cat-openings-transitions': {
      name: 'آغاز آیات',
      desc: 'شروع‌های پرتکرار مانند و اذ قال، یا ایها الذین آمنوا.',
    },
    'cat-verse-endings': {
      name: 'پایان آیات',
      desc: 'فواصل پرتکرار و پایان افعال مشابه مانند یعلمون / تعلمون.',
    },
    'cat-prophets-stories': {
      name: 'پیامبران و داستان‌ها',
      desc: 'نام پیامبران، گفتگوهای تکراری و داستان‌های مشابه قرآنی.',
    },
    'cat-high-confusion': {
      name: 'آیات بسیار مشابه',
      desc: 'آیات تقریباً یکسان و عبارات پرتکرار در میانه آیات.',
    },
    'cat-verb-endings': {
      name: 'پایان افعال و دستور زبان',
      desc: 'تغییر صیغه افعال (یعلمون / تعلمون)، مفرد و جمع و تفاوت‌های نحوی.',
    },
    'cat-hereafter-warnings': {
      name: 'آخرت، بهشت و هشدارها',
      desc: 'توصیف‌های مشابه از آخرت، بهشت و انذارها با تفاوت‌های ظریف.',
    },
    'cat-parables-oaths': {
      name: 'امثال، سوگندها و فرمان‌ها',
      desc: 'تمثیل‌های قرآنی، سوگندها و احکام تکراری.',
    },
  },
};
