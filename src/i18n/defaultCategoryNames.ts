import type { Language } from '../types/quran.ts';

export type DefaultCategoryId =
  | 'cat-names-attributes'
  | 'cat-verb-endings'
  | 'cat-prophets-stories'
  | 'cat-openings-transitions'
  | 'cat-high-confusion'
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
    'cat-verb-endings': {
      name: 'Verb Endings & Grammar',
      desc: "Verb person shifts (ya'lamun vs. ta'lamun), singular/plural, and grammatical endings.",
    },
    'cat-prophets-stories': {
      name: 'Prophets & Stories',
      desc: 'Names of prophets, recurring dialogues, and parallel narrative structures.',
    },
    'cat-openings-transitions': {
      name: 'Verse Openings & Transitions',
      desc: 'Recurring openings and connectors such as Wa idh qala, Ya ayyuha alladhina amanu.',
    },
    'cat-high-confusion': {
      name: 'High-Confusion Verses',
      desc: 'Nearly identical verses differing by only 1–2 words or particles.',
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
    'cat-verb-endings': {
      name: 'نهايات الأفعال والنحو',
      desc: 'تبدّل صيغ الأفعال (يعلمون / تعلمون)، والإفراد والجمع، والفروق النحوية.',
    },
    'cat-prophets-stories': {
      name: 'الأنبياء والقصص',
      desc: 'أسماء الأنبياء، والحوارات المتكررة، والقصص القرآني المتشابه.',
    },
    'cat-openings-transitions': {
      name: 'بدايات الآيات والروابط',
      desc: 'فواتح الآيات والروابط المتكررة مثل: وإذ قال، يا أيها الذين آمنوا.',
    },
    'cat-high-confusion': {
      name: 'مواضع الاشتباه الدقيقة',
      desc: 'آيات شبه متطابقة تختلف في كلمة أو كلمتين أو حرف واحد.',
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
    'cat-verb-endings': {
      name: 'Verbendungen & Grammatik',
      desc: 'Personenwechsel (yaʿlamun vs. taʿlamun), Singular/Plural und grammatische Endungen.',
    },
    'cat-prophets-stories': {
      name: 'Propheten & Geschichten',
      desc: 'Namen der Propheten, wiederkehrende Dialoge und parallele Erzählungen.',
    },
    'cat-openings-transitions': {
      name: 'Versanfänge & Übergänge',
      desc: 'Wiederkehrende Anfänge wie Wa idh qala oder Ya ayyuha alladhina amanu.',
    },
    'cat-high-confusion': {
      name: 'Hohe Verwechslungsgefahr',
      desc: 'Nahezu identische Verse, die sich nur in 1–2 Wörtern oder Partikeln unterscheiden.',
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
    'cat-verb-endings': {
      name: 'Terminaisons verbales & Grammaire',
      desc: 'Changements de personne (ya’lamun / ta’lamun), singulier/pluriel et grammaire.',
    },
    'cat-prophets-stories': {
      name: 'Prophètes & Récits',
      desc: 'Noms des prophètes, dialogues récurrents et récits parallèles.',
    },
    'cat-openings-transitions': {
      name: 'Débuts de versets & Transitions',
      desc: 'Ouvertures récurrentes telles que Wa idh qala, Ya ayyuha alladhina amanu.',
    },
    'cat-high-confusion': {
      name: 'Versets à forte confusion',
      desc: 'Versets presque identiques ne différant que par 1 ou 2 mots.',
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
    'cat-verb-endings': {
      name: 'Terminaciones verbales y Gramática',
      desc: 'Cambios de persona verbal (ya’lamun / ta’lamun), singular/plural y gramática.',
    },
    'cat-prophets-stories': {
      name: 'Profetas e Historias',
      desc: 'Nombres de profetas, diálogos recurrentes y relatos paralelos.',
    },
    'cat-openings-transitions': {
      name: 'Inicios de aleyas y Transiciones',
      desc: 'Comienzos y conectores frecuentes como Wa idh qala, Ya ayyuha alladhina amanu.',
    },
    'cat-high-confusion': {
      name: 'Aleyas de alta confusión',
      desc: 'Aleyas casi idénticas que solo difieren en 1 o 2 palabras.',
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
    'cat-verb-endings': {
      name: 'Desinenze verbali e Grammatica',
      desc: 'Cambi di persona (ya’lamun / ta’lamun), singolare/plurale e grammatica.',
    },
    'cat-prophets-stories': {
      name: 'Profeti e Racconti',
      desc: 'Nomi dei profeti, dialoghi ricorrenti e narrazioni parallele.',
    },
    'cat-openings-transitions': {
      name: 'Inizi dei versetti e Transizioni',
      desc: 'Aperture ricorrenti come Wa idh qala, Ya ayyuha alladhina amanu.',
    },
    'cat-high-confusion': {
      name: 'Versetti ad alta confusione',
      desc: 'Versetti quasi identici che differiscono per 1–2 parole.',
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
    'cat-verb-endings': {
      name: 'Werkwoordsuitgangen & Grammatica',
      desc: 'Persoonswisselingen (ya’lamun / ta’lamun), enkelvoud/meervoud en grammatica.',
    },
    'cat-prophets-stories': {
      name: 'Profeten & Verhalen',
      desc: 'Namen van profeten, terugkerende dialogen en parallelle verhalen.',
    },
    'cat-openings-transitions': {
      name: 'Versopeningen & Overgangen',
      desc: 'Terugkerende openingen zoals Wa idh qala, Ya ayyuha alladhina amanu.',
    },
    'cat-high-confusion': {
      name: 'Sterk op elkaar lijkende verzen',
      desc: 'Vrijwel identieke verzen die slechts 1–2 woorden verschillen.',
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
    'cat-verb-endings': {
      name: 'Fiil Sonları ve Dilbilgisi',
      desc: 'Şahıs değişimleri (ya’lemûn / ta’lemûn), tekil/çoğul ve gramer farkları.',
    },
    'cat-prophets-stories': {
      name: 'Peygamberler ve Kıssalar',
      desc: 'Peygamber isimleri, tekrarlayan diyaloglar ve benzer kıssa yapıları.',
    },
    'cat-openings-transitions': {
      name: 'Ayet Başlangıçları ve Bağlaçlar',
      desc: 'Ve iz kâle, Yâ eyyühellezîne âmenû gibi tekrarlayan başlangıçlar.',
    },
    'cat-high-confusion': {
      name: 'Çok Karıştırılan Ayetler',
      desc: 'Sadece 1–2 kelime veya harf farkı olan neredeyse aynı ayetler.',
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
    'cat-verb-endings': {
      name: 'Окончания глаголов и грамматика',
      desc: 'Смена лица глаголов (я’лямун / та’лямун), единственное и множественное число.',
    },
    'cat-prophets-stories': {
      name: 'Пророки и истории',
      desc: 'Имена пророков, повторяющиеся диалоги и параллельные повествования.',
    },
    'cat-openings-transitions': {
      name: 'Начала аятов и связки',
      desc: 'Повторяющиеся начала, например: Ва из каля, Йа айюхаллязина аману.',
    },
    'cat-high-confusion': {
      name: 'Самые похожие аяты',
      desc: 'Почти одинаковые аяты, отличающиеся лишь 1–2 словами или частицей.',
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
    'cat-verb-endings': {
      name: 'Закінчення дієслів і граматика',
      desc: 'Зміна особи дієслів (я’лямун / та’лямун), однина та множина.',
    },
    'cat-prophets-stories': {
      name: 'Пророки та історії',
      desc: 'Імена пророків, повторювані діалоги та паралельні оповіді.',
    },
    'cat-openings-transitions': {
      name: 'Початки аятів і зв’язки',
      desc: 'Повторювані початки, наприклад: Ва із каля, Йа айюхаллязіна аману.',
    },
    'cat-high-confusion': {
      name: 'Найбільш схожі аяти',
      desc: 'Майже однакові аяти, що різняться лише 1–2 словами.',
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
    'cat-verb-endings': {
      name: 'Glagolski nastavci i Gramatika',
      desc: 'Promjene lica (ja’lemun / ta’lemun), jednina/množina i gramatičke razlike.',
    },
    'cat-prophets-stories': {
      name: 'Poslanici i Kazivanja',
      desc: 'Imena poslanika, ponavljani dijalozi i paralelna kazivanja.',
    },
    'cat-openings-transitions': {
      name: 'Počeci ajeta i Prijelazi',
      desc: 'Česti počeci poput Ve iz kale, Ja ejjuhellezine amenu.',
    },
    'cat-high-confusion': {
      name: 'Vrlo slični ajeti',
      desc: 'Gotovo identični ajeti koji se razlikuju u samo 1–2 riječi.',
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
    'cat-verb-endings': {
      name: 'Akhiran Kata Kerja & Tata Bahasa',
      desc: 'Perubahan subjek kata kerja (ya’lamun vs. ta’lamun), tunggal/jamak, dan nahwu.',
    },
    'cat-prophets-stories': {
      name: 'Para Nabi & Kisah',
      desc: 'Nama para nabi, dialog berulang, dan struktur kisah yang serupa.',
    },
    'cat-openings-transitions': {
      name: 'Awal Ayat & Penghubung',
      desc: 'Pembukaan ayat yang berulang seperti Wa idz qala, Ya ayyuhalladzina amanu.',
    },
    'cat-high-confusion': {
      name: 'Ayat Sangat Mirip',
      desc: 'Ayat yang hampir identik dan hanya berbeda 1–2 kata atau huruf.',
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
    'cat-verb-endings': {
      name: 'Akhiran Kata Kerja & Tatabahasa',
      desc: 'Pertukaran pelaku kata kerja (ya’lamun vs. ta’lamun), tunggal/jamak dan nahu.',
    },
    'cat-prophets-stories': {
      name: 'Para Nabi & Kisah',
      desc: 'Nama para nabi, dialog berulang dan kisah yang hampir sama.',
    },
    'cat-openings-transitions': {
      name: 'Permulaan Ayat & Penghubung',
      desc: 'Permulaan ayat yang berulang seperti Wa iz qala, Ya ayyuhallazina amanu.',
    },
    'cat-high-confusion': {
      name: 'Ayat Sangat Serupa',
      desc: 'Ayat yang hampir sama dengan perbezaan hanya 1–2 perkataan.',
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
    'cat-verb-endings': {
      name: '动词词尾与语法',
      desc: '人称变化（如 ya‘lamun 与 ta‘lamun）、单复数及语法细微差异。',
    },
    'cat-prophets-stories': {
      name: '先知与故事',
      desc: '先知名号、反复出现的对话及平行叙事结构。',
    },
    'cat-openings-transitions': {
      name: '经文开头与衔接',
      desc: '高频开头词，如“当时他说”、“信道的人们啊”。',
    },
    'cat-high-confusion': {
      name: '极易混淆的经文',
      desc: '几乎完全相同、仅相差一两个词或虚词的经文。',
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
    'cat-verb-endings': {
      name: 'افعال کے اختتام اور نحو',
      desc: 'صیغوں کی تبدیلی (یعلمون / تعلمون)، واحد جمع اور نحوی فرق۔',
    },
    'cat-prophets-stories': {
      name: 'انبیاء اور قصص',
      desc: 'انبیاء کے نام، مکرر مکالمے اور ملتے جلتے قرآنی واقعات۔',
    },
    'cat-openings-transitions': {
      name: 'آیات کے آغاز اور روابط',
      desc: 'مکرر ابتدائی کلمات جیسے واذ قال، یا ایھا الذین آمنوا۔',
    },
    'cat-high-confusion': {
      name: 'دقیق متشابہ آیات',
      desc: 'تقریباً یکساں آیات جن میں صرف ایک یا دو الفاظ کا فرق ہو۔',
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
    'cat-verb-endings': {
      name: 'ক্রিয়ার রূপ ও ব্যাকরণ',
      desc: 'ক্রিয়ার পুরুষ পরিবর্তন (ইয়া’লামুন / তা’লামুন), একবচন/বহুবচন ও ব্যাকরণগত পার্থক্য।',
    },
    'cat-prophets-stories': {
      name: 'নবীগণ ও কাহিনীসমূহ',
      desc: 'নবীদের নাম, পুনরাবৃত্ত সংলাপ ও সমান্তরাল বর্ণনা।',
    },
    'cat-openings-transitions': {
      name: 'আয়াতের সূচনা ও সংযোগ',
      desc: 'বারবার আসা সূচনা যেমন ওয়া ইয কালা, ইয়া আইয়্যুহাল্লাযীনা আমানু।',
    },
    'cat-high-confusion': {
      name: 'অতি সাদৃশ্যপূর্ণ আয়াত',
      desc: 'প্রায় অভিন্ন আয়াত যা মাত্র ১–২টি শব্দে ভিন্ন।',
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
    'cat-verb-endings': {
      name: 'پایان افعال و دستور زبان',
      desc: 'تغییر صیغه افعال (یعلمون / تعلمون)، مفرد و جمع و تفاوت‌های نحوی.',
    },
    'cat-prophets-stories': {
      name: 'پیامبران و داستان‌ها',
      desc: 'نام پیامبران، گفتگوهای تکراری و داستان‌های مشابه قرآنی.',
    },
    'cat-openings-transitions': {
      name: 'آغاز آیات و پیوندها',
      desc: 'شروع‌های پرتکرار مانند و اذ قال، یا ایها الذین آمنوا.',
    },
    'cat-high-confusion': {
      name: 'آیات بسیار مشابه',
      desc: 'آیات تقریباً یکسان با تفاوت تنها در ۱ تا ۲ کلمه.',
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
