import type { Language } from '../types/quran';
import type { TranslationDict } from './en';
import type { DeepPartial } from './mergeDict';

type V20Patch = DeepPartial<
  Pick<TranslationDict, 'sync' | 'personalSpace' | 'updates' | 'support' | 'legal'>
>;

/**
 * Complete native v2.0 translations (Supabase Google Cloud Sync, GDPR Account Deletion,
 * Service Worker Updates, PayPal Support, Imprint & 7-point GDPR Privacy Policy)
 * for European languages: fr, es, it, nl, tr, ru, uk, bs.
 */
export const v20LocalesEurope: Partial<Record<Language, V20Patch>> = {
  fr: {
    sync: {
      title: 'Synchronisation Cloud optionnelle (Google)',
      subtitle:
        'Connectez-vous facultativement avec Google (via Supabase) pour synchroniser votre carnet, surlignages, planificateur et paramètres entre PC et téléphone. Tathbit fonctionne 100 % hors ligne sans compte.',
      googleSignInBtn: 'Se connecter avec Google',
      googlePrivacyNote:
        'Connexion Google standard uniquement (aucun accès à Google Drive). Vous pouvez vous déconnecter ou supprimer définitivement vos données cloud et votre compte à tout moment.',
      notConfiguredHint:
        'La synchronisation cloud n’est pas configurée sur cette instance — Tathbit fonctionne en mode 100 % local hors ligne.',
      connectedBadge: 'Sync Cloud active',
      lastSynced: 'Synchronisé {time}',
      pendingOffline: 'Modifications hors ligne en attente',
      syncNowBtn: 'Synchroniser',
      syncSuccess: 'Synchronisation cloud terminée.',
      signOutBtn: 'Se déconnecter',
      signedOutToast: 'Déconnecté. Votre carnet local reste enregistré sur cet appareil.',
      deleteAccountBtn: 'Supprimer données cloud et compte',
      deleteAccountConfirm:
        'Supprimer définitivement TOUTES vos données cloud synchronisées et votre compte Supabase ? Vos données locales sur cet appareil restent intactes.',
      deleteAccountDone: 'Données cloud et compte supprimés. Vous avez été déconnecté.',
    },
    personalSpace: {
      subtitle: 'Votre profil Hifz local, vos statistiques et la synchronisation Google Cloud optionnelle.',
      cloudReadyBadge: 'Sync Cloud active',
    },
    updates: {
      sectionTitle: 'Version de l’application et mises à jour',
      sectionDesc: 'Vérifiez via le Service Worker si une nouvelle version de Tathbit est disponible (sans suivi).',
      availableDesc: 'Nouvelle version {version} prête ! Rechargez une fois pour l’activer — votre carnet reste intact.',
      upToDateDesc: 'Vous utilisez la dernière version ({version}).',
      bannerText: 'Tathbit {version} est disponible — rechargez une fois pour mettre à jour.',
      checkBtn: 'Vérifier les mises à jour',
      reloadBtn: 'Recharger et mettre à jour',
    },
    support: {
      sidebarBtn: 'Support & Retours',
      settingsTitle: 'Soutien et mentions légales',
      settingsDesc:
        'Tathbit est 100 % gratuit et sans publicité. S’il vous aide dans votre Hifz, vous pouvez soutenir volontairement l’hébergement via PayPal.',
      promptTitle: 'Tathbit vous aide-t-il ?',
      promptBody:
        'Tathbit est gratuit, sans publicité et respectueux de votre vie privée. Une petite contribution volontaire via PayPal aide à couvrir les frais d’hébergement.',
      paypalBtn: 'Soutenir via PayPal',
      laterBtn: 'Plus tard',
      neverBtn: 'Ne plus afficher',
      modalTitle: 'Support & Retours',
      modalSubtitle: 'Tathbit est 100 % gratuit et sans publicité. Signalez un problème ou envoyez une idée à tout moment.',
      supportCardTitle: 'Soutien volontaire au projet',
      comingSoonBadge: 'Pas encore disponible',
      comingSoonBody: 'Le soutien financier volontaire n’est pas encore activé. Tathbit reste 100 % gratuit et sans publicité.',
      feedbackTitle: 'Signaler un problème ou envoyer un avis',
      feedbackDesc: 'Un bug, une erreur ou une idée pour améliorer Tathbit ? Écrivez-nous directement par e-mail.',
      kindBug: 'Signaler un bug',
      kindIdea: 'Suggestion / Idée',
      kindGeneral: 'Avis général',
      messagePlaceholder: 'Décrivez ici le problème ou votre suggestion…',
      sendEmailBtn: 'Envoyer par e-mail',
      copyEmailBtn: 'Copier l’e-mail',
      emailCopied: 'E-mail copié !',
    },
    legal: {
      imprintBtn: 'Mentions légales',
      privacyBtn: 'Confidentialité',
      subtitle: 'Mentions légales et politique de confidentialité conforme au RGPD pour Tathbit (تثبيت).',
      imprintTitle: 'Mentions légales (Impressum)',
      imprintProviderHeading: 'Informations conformément au § 5 DDG (Allemagne)',
      imprintContactHeading: 'Contact',
      imprintContactBody: 'E-mail : {email} · Site : {domain}',
      imprintScopeHeading: 'Projet non commercial',
      imprintScopeBody:
        'Tathbit ({domain}) est une application web indépendante et sans publicité dédiée à l’étude et la mémorisation du Coran. Tous les textes proviennent de sources ouvertes vérifiées (KFGQPC / Tanzil) sans aucune modification.',
      privacyTitle: 'Politique de confidentialité (RGPD)',
      privacyControllerTitle: '1. Responsable du traitement',
      privacyControllerBody: '{name}\n{address1}\n{address2}\n{city}\nE-mail : {email}',
      privacyLocalTitle: '2. Utilisation locale sans connexion',
      privacyLocalBody:
        'Vous pouvez utiliser Tathbit sans compte. Toutes vos catégories, versets, notes, surlignages, plans et préférences sont enregistrés uniquement dans votre navigateur (IndexedDB et LocalStorage).',
      privacyCloudflareTitle: '3. Hébergement et analyse sans cookies (Cloudflare)',
      privacyCloudflareBody:
        'Cette application est hébergée sur Cloudflare Pages (Cloudflare, Inc.). Les journaux techniques nécessaires à la sécurité sont traités temporairement. Cloudflare Web Analytics fonctionne sans aucun cookie ni profilage.',
      privacySupabaseTitle: '4. Connexion Google et Sync Cloud optionnelle (Supabase)',
      privacySupabaseBody:
        'Si vous vous connectez volontairement avec Google, vos informations de connexion (nom, e-mail, avatar) et votre carnet synchronisé sont stockés dans Supabase avec sécurité stricte (Row Level Security). Aucun accès à Google Drive n’est demandé. Vous pouvez vous déconnecter ou supprimer vos données cloud et votre compte à tout moment dans l’application.',
      privacyVoiceTitle: '5. Reconnaissance vocale optionnelle (Voice Reveal)',
      privacyVoiceBody:
        'Uniquement active lorsque vous démarrez le micro en mode Flux + Hifz. Utilise la Web Speech API intégrée de votre navigateur (audio traité par le fournisseur du navigateur/système, jamais stocké par Tathbit).',
      privacyPaypalTitle: '6. Lien de soutien volontaire (PayPal)',
      privacyPaypalBody:
        'Le bouton PayPal est un simple lien externe. Aucune donnée n’est transmise à PayPal tant que vous ne cliquez pas activement dessus.',
      privacyRightsTitle: '7. Vos droits RGPD',
      privacyRightsBody:
        'Vous disposez des droits d’accès, de rectification, d’effacement (« Supprimer données cloud et compte »), de portabilité (export JSON), de retrait du consentement et de réclamation auprès d’une autorité de contrôle. Contact : {email}.',
    },
  },
  es: {
    sync: {
      title: 'Sincronización en la nube opcional (Google)',
      subtitle:
        'Inicia sesión opcionalmente con Google (vía Supabase) para sincronizar tu cuaderno, resaltados, planificador y ajustes entre PC y móvil. Funciona 100 % sin conexión sin cuenta.',
      googleSignInBtn: 'Iniciar sesión con Google',
      googlePrivacyNote:
        'Solo inicio de sesión estándar de Google (sin acceso a Google Drive). Puedes cerrar sesión o eliminar permanentemente tus datos en la nube y tu cuenta en cualquier momento.',
      notConfiguredHint:
        'La sincronización en la nube no está configurada en esta instancia — Tathbit funciona 100 % local y sin conexión.',
      connectedBadge: 'Sincronización activa',
      lastSynced: 'Sincronizado {time}',
      pendingOffline: 'Cambios sin conexión pendientes',
      syncNowBtn: 'Sincronizar ahora',
      syncSuccess: 'Sincronización en la nube completada.',
      signOutBtn: 'Cerrar sesión',
      signedOutToast: 'Sesión cerrada. Tu cuaderno local sigue guardado en este dispositivo.',
      deleteAccountBtn: 'Eliminar datos en la nube y cuenta',
      deleteAccountConfirm:
        '¿Eliminar permanentemente TODOS tus datos sincronizados en la nube y tu cuenta de Supabase? Tus datos locales permanecerán intactos.',
      deleteAccountDone: 'Datos en la nube y cuenta eliminados. Se cerró tu sesión.',
    },
    personalSpace: {
      subtitle: 'Tu perfil local de Hifz, estadísticas y sincronización opcional con Google Cloud.',
      cloudReadyBadge: 'Sincronización activa',
    },
    updates: {
      sectionTitle: 'Versión de la app y actualizaciones',
      sectionDesc: 'Comprueba mediante el Service Worker si hay una nueva versión de Tathbit disponible (sin rastreo).',
      availableDesc: '¡Nueva versión {version} lista! Recarga una vez para actualizar — tus notas permanecen intactas.',
      upToDateDesc: 'Ya tienes la última versión ({version}).',
      bannerText: 'Tathbit {version} está disponible — recarga una vez para actualizar.',
      checkBtn: 'Buscar actualizaciones',
      reloadBtn: 'Recargar y actualizar',
    },
    support: {
      sidebarBtn: 'Soporte y Comentarios',
      settingsTitle: 'Apoyo y aviso legal',
      settingsDesc:
        'Tathbit es 100 % gratuito y sin anuncios. Si te ayuda en tu memorización, puedes apoyar voluntariamente el alojamiento por PayPal.',
      promptTitle: '¿Te resulta útil Tathbit?',
      promptBody:
        'Tathbit es gratuito, sin anuncios y respeta tu privacidad. Un apoyo voluntario por PayPal ayuda a mantener el alojamiento activo.',
      paypalBtn: 'Apoyar con PayPal',
      laterBtn: 'Más tarde',
      neverBtn: 'No volver a mostrar',
      modalTitle: 'Soporte y Comentarios',
      modalSubtitle: 'Tathbit es 100 % gratuito y sin anuncios. Reporta un problema o envía una sugerencia cuando quieras.',
      supportCardTitle: 'Apoyo voluntario al proyecto',
      comingSoonBadge: 'Aún no disponible',
      comingSoonBody: 'El apoyo económico voluntario aún no está disponible. Tathbit sigue siendo 100 % gratuito y sin anuncios.',
      feedbackTitle: 'Reportar un problema o enviar comentarios',
      feedbackDesc: '¿Encontraste un fallo o tienes una idea para mejorar Tathbit? Escríbenos directamente por correo.',
      kindBug: 'Reportar problema',
      kindIdea: 'Sugerencia / Idea',
      kindGeneral: 'Comentario general',
      messagePlaceholder: 'Describe aquí el problema o tu sugerencia…',
      sendEmailBtn: 'Enviar por correo',
      copyEmailBtn: 'Copiar correo',
      emailCopied: '¡Correo copiado!',
    },
    legal: {
      imprintBtn: 'Aviso legal',
      privacyBtn: 'Privacidad',
      subtitle: 'Aviso legal y política de privacidad conforme al RGPD para Tathbit (تثبيت).',
      imprintTitle: 'Aviso legal (Impressum)',
      imprintProviderHeading: 'Información conforme al § 5 DDG (Alemania)',
      imprintContactHeading: 'Contacto',
      imprintContactBody: 'Correo: {email} · Web: {domain}',
      imprintScopeHeading: 'Proyecto sin fines comerciales',
      imprintScopeBody:
        'Tathbit ({domain}) es una aplicación web independiente y sin anuncios para estudiar y memorizar el Corán. Todos los textos provienen de fuentes abiertas verificadas (KFGQPC / Tanzil).',
      privacyTitle: 'Política de privacidad (RGPD)',
      privacyControllerTitle: '1. Responsable del tratamiento',
      privacyControllerBody: '{name}\n{address1}\n{address2}\n{city}\nCorreo: {email}',
      privacyLocalTitle: '2. Uso local sin inicio de sesión',
      privacyLocalBody:
        'Puedes usar Tathbit sin iniciar sesión. Categorías, aleyas, notas, resaltados, planes y ajustes se guardan únicamente en tu navegador (IndexedDB y LocalStorage).',
      privacyCloudflareTitle: '3. Alojamiento y analítica sin cookies (Cloudflare)',
      privacyCloudflareBody:
        'Alojado en Cloudflare Pages (Cloudflare, Inc.). Los registros técnicos necesarios se procesan para servir la web con seguridad. Cloudflare Web Analytics no utiliza cookies ni perfiles de seguimiento.',
      privacySupabaseTitle: '4. Inicio con Google y sincronización opcional (Supabase)',
      privacySupabaseBody:
        'Si decides iniciar sesión con Google, tus datos de acceso (nombre, correo, avatar) y tu cuaderno sincronizado se almacenan en Supabase protegidos con Row Level Security. No se solicita acceso a Google Drive. Puedes cerrar sesión o eliminar cuenta y datos en la nube desde la app.',
      privacyVoiceTitle: '5. Reconocimiento de voz opcional (Voice Reveal)',
      privacyVoiceBody:
        'Solo se activa al pulsar el micrófono en Flujo + Hifz. Usa la Web Speech API integrada del navegador (el audio lo procesa el proveedor del navegador/sistema y Tathbit nunca lo almacena).',
      privacyPaypalTitle: '6. Enlace voluntario de apoyo (PayPal)',
      privacyPaypalBody:
        'El botón de PayPal es un enlace externo simple. Solo se envían datos a PayPal si haces clic activamente en él.',
      privacyRightsTitle: '7. Tus derechos RGPD',
      privacyRightsBody:
        'Tienes derecho de acceso, rectificación, supresión («Eliminar datos en la nube y cuenta»), portabilidad (exportación JSON), revocación del consentimiento y reclamación ante la autoridad de control. Contacto: {email}.',
    },
  },
  it: {
    sync: {
      title: 'Sincronizzazione Cloud opzionale (Google)',
      subtitle:
        'Accedi facoltativamente con Google (via Supabase) per sincronizzare taccuino, evidenziazioni, pianificatore e impostazioni tra PC e smartphone. Funziona 100% offline senza accesso.',
      googleSignInBtn: 'Accedi con Google',
      googlePrivacyNote:
        'Solo accesso Google standard (nessun accesso a Google Drive). Puoi uscire o eliminare definitivamente dati cloud e account in qualsiasi momento.',
      notConfiguredHint:
        'La sincronizzazione cloud non è configurata su questa istanza — Tathbit funziona al 100% in locale offline.',
      connectedBadge: 'Sync Cloud attiva',
      lastSynced: 'Sincronizzato {time}',
      pendingOffline: 'Modifiche offline in coda',
      syncNowBtn: 'Sincronizza ora',
      syncSuccess: 'Sincronizzazione cloud completata.',
      signOutBtn: 'Esci',
      signedOutToast: 'Disconnesso. Il tuo taccuino locale resta salvato su questo dispositivo.',
      deleteAccountBtn: 'Elimina dati cloud e account',
      deleteAccountConfirm:
        'Eliminare definitivamente TUTTI i dati cloud sincronizzati e il tuo account Supabase? I dati locali su questo dispositivo restano intatti.',
      deleteAccountDone: 'Dati cloud e account eliminati. Disconnessione effettuata.',
    },
    personalSpace: {
      subtitle: 'Il tuo profilo Hifz locale, statistiche e sincronizzazione Google Cloud opzionale.',
      cloudReadyBadge: 'Sync Cloud attiva',
    },
    updates: {
      sectionTitle: 'Versione app e aggiornamenti',
      sectionDesc: 'Verifica tramite Service Worker se è disponibile una nuova versione di Tathbit (senza tracciamento).',
      availableDesc: 'Nuova versione {version} pronta! Ricarica una volta per aggiornare — i tuoi dati restano intatti.',
      upToDateDesc: 'Stai usando l’ultima versione ({version}).',
      bannerText: 'Tathbit {version} disponibile — ricarica una volta per aggiornare.',
      checkBtn: 'Controlla aggiornamenti',
      reloadBtn: 'Ricarica e aggiorna',
    },
    support: {
      sidebarBtn: 'Supporto e Feedback',
      settingsTitle: 'Supporto e note legali',
      settingsDesc:
        'Tathbit è 100% gratuito e senza pubblicità. Se ti aiuta nel tuo Hifz, puoi sostenere volontariamente l’hosting via PayPal.',
      promptTitle: 'Tathbit ti è utile?',
      promptBody:
        'Tathbit è gratuito, senza pubblicità e rispetta la privacy. Un contributo volontario su PayPal aiuta a coprire i costi di hosting.',
      paypalBtn: 'Sostieni via PayPal',
      laterBtn: 'Più tardi',
      neverBtn: 'Non mostrare più',
      modalTitle: 'Supporto e Feedback',
      modalSubtitle: 'Tathbit è 100% gratuito e senza pubblicità. Segnala un problema o invia un suggerimento.',
      supportCardTitle: 'Supporto volontario al progetto',
      comingSoonBadge: 'Non ancora disponibile',
      comingSoonBody: 'Il supporto economico volontario non è ancora attivo. Tathbit resta completamente gratuito e senza pubblicità.',
      feedbackTitle: 'Segnala un problema o invia feedback',
      feedbackDesc: 'Hai trovato un errore o un’idea per migliorare Tathbit? Scrivici direttamente via e-mail.',
      kindBug: 'Segnala problema',
      kindIdea: 'Suggerimento / Idea',
      kindGeneral: 'Feedback generale',
      messagePlaceholder: 'Descrivi qui il problema o il tuo suggerimento…',
      sendEmailBtn: 'Invia via e-mail',
      copyEmailBtn: 'Copia e-mail',
      emailCopied: 'E-mail copiata!',
    },
    legal: {
      imprintBtn: 'Note legali',
      privacyBtn: 'Privacy',
      subtitle: 'Note legali e informativa sulla privacy conforme al GDPR per Tathbit (تثبيت).',
      imprintTitle: 'Note legali (Impressum)',
      imprintProviderHeading: 'Informazioni ai sensi del § 5 DDG (Germania)',
      imprintContactHeading: 'Contatti',
      imprintContactBody: 'E-mail: {email} · Dominio: {domain}',
      imprintScopeHeading: 'Progetto non commerciale',
      imprintScopeBody:
        'Tathbit ({domain}) è un’app web indipendente e senza pubblicità per lo studio del Corano. Tutti i testi provengono da fonti aperte verificate (KFGQPC / Tanzil).',
      privacyTitle: 'Informativa sulla privacy (GDPR)',
      privacyControllerTitle: '1. Titolare del trattamento',
      privacyControllerBody: '{name}\n{address1}\n{address2}\n{city}\nE-mail: {email}',
      privacyLocalTitle: '2. Uso locale senza accesso',
      privacyLocalBody:
        'Puoi usare Tathbit senza account. Categorie, versetti, note, evidenziazioni e piani restano salvati solo nel tuo browser (IndexedDB e LocalStorage).',
      privacyCloudflareTitle: '3. Hosting e analisi senza cookie (Cloudflare)',
      privacyCloudflareBody:
        'Ospitato su Cloudflare Pages (Cloudflare, Inc.). I log tecnici necessari vengono trattati per la sicurezza. Cloudflare Web Analytics opera senza cookie né profilazione.',
      privacySupabaseTitle: '4. Accesso Google e Cloud Sync opzionale (Supabase)',
      privacySupabaseBody:
        'Se accedi volontariamente con Google, profilo di accesso (nome, e-mail, avatar) e taccuino sincronizzato vengono salvati su Supabase con rigorosa Row Level Security. Nessun accesso a Google Drive. Puoi uscire o eliminare account e dati cloud dall’app in ogni momento.',
      privacyVoiceTitle: '5. Riconoscimento vocale opzionale (Voice Reveal)',
      privacyVoiceBody:
        'Attivo solo premendo il microfono in Flusso + Hifz. Usa la Web Speech API integrata del browser (l’audio viene elaborato dal fornitore del browser/sistema e mai archiviato da Tathbit).',
      privacyPaypalTitle: '6. Link di supporto volontario (PayPal)',
      privacyPaypalBody:
        'Il pulsante PayPal è un semplice link esterno; i dati vengono trasmessi a PayPal solo se fai clic attivamente.',
      privacyRightsTitle: '7. I tuoi diritti GDPR',
      privacyRightsBody:
        'Hai diritto di accesso, rettifica, cancellazione («Elimina dati cloud e account»), portabilità (esportazione JSON), revoca del consenso e reclamo all’autorità garante. Contatto: {email}.',
    },
  },
  nl: {
    sync: {
      title: 'Optionele Cloud Sync (Google-login)',
      subtitle:
        'Log optioneel in met Google (via Supabase) om je notitieboek, markeringen, planner en instellingen tussen pc en telefoon te synchroniseren. Werkt 100% offline zonder account.',
      googleSignInBtn: 'Inloggen met Google',
      googlePrivacyNote:
        'Alleen standaard Google-login (geen toegang tot Google Drive). Je kunt altijd uitloggen of je cloudgegevens en account permanent verwijderen.',
      notConfiguredHint:
        'Cloud-synchronisatie is op deze instantie niet geconfigureerd — Tathbit draait 100% lokaal offline.',
      connectedBadge: 'Cloud Sync actief',
      lastSynced: 'Gesynchroniseerd {time}',
      pendingOffline: 'Offline wijzigingen in wachtrij',
      syncNowBtn: 'Nu synchroniseren',
      syncSuccess: 'Cloud-synchronisatie voltooid.',
      signOutBtn: 'Uitloggen',
      signedOutToast: 'Uitgelogd. Je lokale notitieboek blijft op dit apparaat bewaard.',
      deleteAccountBtn: 'Cloudgegevens & account verwijderen',
      deleteAccountConfirm:
        'ALLE gesynchroniseerde cloudgegevens en je Supabase-account definitief verwijderen? Je lokale gegevens op dit apparaat blijven behouden.',
      deleteAccountDone: 'Cloudgegevens en account verwijderd. Je bent uitgelogd.',
    },
    personalSpace: {
      subtitle: 'Je lokale Hifz-profiel, statistieken en optionele Google Cloud Sync.',
      cloudReadyBadge: 'Cloud Sync actief',
    },
    updates: {
      sectionTitle: 'App-versie & updates',
      sectionDesc: 'Controleer via de Service Worker of er een nieuwere versie van Tathbit beschikbaar is (zonder tracking).',
      availableDesc: 'Nieuwe versie {version} staat klaar! Herlaad eenmaal om te updaten — je notitieboek blijft behouden.',
      upToDateDesc: 'Je gebruikt de nieuwste versie ({version}).',
      bannerText: 'Tathbit {version} is beschikbaar — herlaad eenmaal om te updaten.',
      checkBtn: 'Controleren op updates',
      reloadBtn: 'Herladen & updaten',
    },
    support: {
      sidebarBtn: 'Steun & Feedback',
      settingsTitle: 'Steun & juridisch',
      settingsDesc:
        'Tathbit is 100% gratis en reclamevrij. Helpt de app bij je Hifz? Dan kun je vrijwillig de hosting steunen via PayPal.',
      promptTitle: 'Helpt Tathbit bij je Hifz?',
      promptBody:
        'Tathbit is gratis, reclamevrij en privacyvriendelijk. Een vrijwillige bijdrage via PayPal helpt de hostingkosten te dekken.',
      paypalBtn: 'Steunen via PayPal',
      laterBtn: 'Later',
      neverBtn: 'Niet meer tonen',
      modalTitle: 'Steun & Feedback',
      modalSubtitle: 'Tathbit is 100% gratis en reclamevrij. Meld een probleem of deel je ideeën.',
      supportCardTitle: 'Vrijwillige steun',
      comingSoonBadge: 'Nog niet beschikbaar',
      comingSoonBody: 'Vrijwillige financiële steun is nog niet ingeschakeld. Tathbit blijft volledig gratis en reclamevrij.',
      feedbackTitle: 'Probleem melden of feedback sturen',
      feedbackDesc: 'Een bug gevonden of een idee om Tathbit beter te maken? Stuur ons direct een e-mail.',
      kindBug: 'Probleem melden',
      kindIdea: 'Suggestie / Idee',
      kindGeneral: 'Algemene feedback',
      messagePlaceholder: 'Beschrijf hier het probleem of je suggestie…',
      sendEmailBtn: 'Verstuur per e-mail',
      copyEmailBtn: 'Kopieer e-mail',
      emailCopied: 'E-mail gekopieerd!',
    },
    legal: {
      imprintBtn: 'Colofon',
      privacyBtn: 'Privacy',
      subtitle: 'Juridische vermelding en AVG/GDPR-privacyverklaring voor Tathbit (تثبيت).',
      imprintTitle: 'Colofon (Impressum)',
      imprintProviderHeading: 'Gegevens conform § 5 DDG (Duitsland)',
      imprintContactHeading: 'Contact',
      imprintContactBody: 'E-mail: {email} · Website: {domain}',
      imprintScopeHeading: 'Niet-commercieel project',
      imprintScopeBody:
        'Tathbit ({domain}) is een onafhankelijke, reclamevrije web-app voor Koranstude en Hifz. Alle Koranteksten komen uit gecontroleerde open bronnen (KFGQPC / Tanzil).',
      privacyTitle: 'Privacyverklaring (AVG / GDPR)',
      privacyControllerTitle: '1. Verwerkingsverantwoordelijke',
      privacyControllerBody: '{name}\n{address1}\n{address2}\n{city}\nE-mail: {email}',
      privacyLocalTitle: '2. Lokaal gebruik zonder inloggen',
      privacyLocalBody:
        'Je kunt Tathbit volledig zonder account gebruiken. Alle categorieën, verzen, notities, markeringen en plannen worden alleen lokaal in je browser (IndexedDB/LocalStorage) opgeslagen.',
      privacyCloudflareTitle: '3. Hosting & cookievrije statistieken (Cloudflare)',
      privacyCloudflareBody:
        'Gehost op Cloudflare Pages (Cloudflare, Inc.). Technisch noodzakelijke serverlogs worden verwerkt voor veilige levering. Cloudflare Web Analytics werkt volledig zonder cookies of trackingprofielen.',
      privacySupabaseTitle: '4. Optionele Google-login & Cloud Sync (Supabase)',
      privacySupabaseBody:
        'Als je vrijwillig met Google inlogt, worden profielgegevens (naam, e-mail, avatar) en je gesynchroniseerde notitieboek opgeslagen bij Supabase met strikte Row Level Security. Geen Google Drive-toegang. Je kunt altijd uitloggen of cloudgegevens en account in de app verwijderen.',
      privacyVoiceTitle: '5. Optionele spraakherkenning (Voice Reveal)',
      privacyVoiceBody:
        'Alleen actief als je op de microfoon drukt in Doorlopend + Hifz. Gebruikt de ingebouwde Web Speech API van je browser (audio wordt verwerkt door de browser-/systeemaanbieder en nooit door Tathbit opgeslagen).',
      privacyPaypalTitle: '6. Vrijwillige steunlink (PayPal)',
      privacyPaypalBody:
        'De PayPal-knop is een gewone externe link. Er worden pas gegevens naar PayPal verzonden wanneer je actief klikt.',
      privacyRightsTitle: '7. Jouw AVG/GDPR-rechten',
      privacyRightsBody:
        'Je hebt recht op inzage, rectificatie, verwijdering ("Cloudgegevens & account verwijderen"), gegevensoverdraagbaarheid (JSON-export), intrekking van toestemming en klacht bij de toezichthouder. Contact: {email}.',
    },
  },
  tr: {
    sync: {
      title: 'İsteğe Bağlı Bulut Senkronizasyonu (Google)',
      subtitle:
        'Defterinizi, vurgularınızı, planlayıcınızı ve ayarlarınızı bilgisayar ve telefon arasında eşitlemek için Google ile (Supabase üzerinden) giriş yapabilirsiniz. Giriş yapmadan %100 çevrimdışı çalışır.',
      googleSignInBtn: 'Google ile Giriş Yap',
      googlePrivacyNote:
        'Yalnızca standart Google girişi (Google Drive erişimi yok). İstediğiniz zaman çıkış yapabilir veya bulut verilerinizi ve hesabınızı kalıcı olarak silebilirsiniz.',
      notConfiguredHint:
        'Bu kurulumda bulut senkronizasyonu yapılandırılmamış — Tathbit %100 yerel çevrimdışı modda çalışıyor.',
      connectedBadge: 'Bulut Senkronizasyonu Aktif',
      lastSynced: 'Eşitlendi {time}',
      pendingOffline: 'Çevrimdışı değişiklikler sırada',
      syncNowBtn: 'Şimdi Eşitle',
      syncSuccess: 'Bulut senkronizasyonu tamamlandı.',
      signOutBtn: 'Çıkış Yap',
      signedOutToast: 'Çıkış yapıldı. Yerel defteriniz bu cihazda kayıtlı kalır.',
      deleteAccountBtn: 'Bulut Verilerini ve Hesabı Sil',
      deleteAccountConfirm:
        'Eşitlenmiş TÜM bulut verileriniz ve Supabase hesabınız kalıcı olarak silinsin mi? Bu cihazdaki yerel verileriniz korunur.',
      deleteAccountDone: 'Bulut verileri ve hesap silindi. Çıkış yapıldı.',
    },
    personalSpace: {
      subtitle: 'Yerel Hifz profiliniz, ilerleme özetiniz ve isteğe bağlı Google Bulut Senkronizasyonu.',
      cloudReadyBadge: 'Bulut Senkronizasyonu Aktif',
    },
    updates: {
      sectionTitle: 'Uygulama Sürümü ve Güncellemeler',
      sectionDesc: 'Service Worker üzerinden daha yeni bir Tathbit sürümü olup olmadığını kontrol edin (takipsiz).',
      availableDesc: 'Yeni sürüm {version} hazır! Güncellemek için bir kez yenileyin — verileriniz korunur.',
      upToDateDesc: 'En güncel sürümü kullanıyorsunuz ({version}).',
      bannerText: 'Tathbit {version} hazır — güncellemek için sayfayı yenileyin.',
      checkBtn: 'Güncellemeleri Denetle',
      reloadBtn: 'Yenile ve Güncelle',
    },
    support: {
      sidebarBtn: 'Destek ve Geri Bildirim',
      settingsTitle: 'Destek ve Yasal Bilgiler',
      settingsDesc:
        'Tathbit %100 ücretsiz ve reklamsızdır. Hifz çalışmalarınıza fayda sağlıyorsa barındırma giderlerine PayPal ile gönüllü destek olabilirsiniz.',
      promptTitle: 'Tathbit işinize yarıyor mu?',
      promptBody:
        'Tathbit tamamen ücretsiz, reklamsız ve gizlilik odaklıdır. İsterseniz PayPal üzerinden gönüllü katkıda bulunabilirsiniz.',
      paypalBtn: 'PayPal ile Destekle',
      laterBtn: 'Sonra',
      neverBtn: 'Bir daha gösterme',
      modalTitle: 'Destek ve Geri Bildirim',
      modalSubtitle: 'Tathbit %100 ücretsiz ve reklamsızdır. Sorun bildirin veya önerinizi paylaşın.',
      supportCardTitle: 'Gönüllü Proje Desteği',
      comingSoonBadge: 'Henüz kullanılamıyor',
      comingSoonBody: 'Gönüllü maddi destek henüz aktif değil. Tathbit tamamen ücretsiz ve reklamsız olmaya devam ediyor.',
      feedbackTitle: 'Sorun Bildir veya Geri Bildirim Gönder',
      feedbackDesc: 'Bir hata mı buldunuz ya da geliştirme fikriniz mi var? Doğrudan proje e-postamıza yazın.',
      kindBug: 'Sorun Bildir',
      kindIdea: 'Öneri / Fikir',
      kindGeneral: 'Genel Geri Bildirim',
      messagePlaceholder: 'Sorunu veya önerinizi buraya yazın…',
      sendEmailBtn: 'E-posta ile Gönder',
      copyEmailBtn: 'E-postayı Kopyala',
      emailCopied: 'E-posta kopyalandı!',
    },
    legal: {
      imprintBtn: 'Künye',
      privacyBtn: 'Gizlilik',
      subtitle: 'Tathbit (تثبيت) için yasal bildirim ve GDPR uyumlu gizlilik politikası.',
      imprintTitle: 'Künye (Impressum)',
      imprintProviderHeading: '§ 5 DDG (Almanya) uyarınca bilgiler',
      imprintContactHeading: 'İletişim',
      imprintContactBody: 'E-posta: {email} · Alan adı: {domain}',
      imprintScopeHeading: 'Ticari Olmayan Proje',
      imprintScopeBody:
        'Tathbit ({domain}), Kur’an ezberi ve müteşabihat çalışması için bağımsız ve reklamsız bir web uygulamasıdır. Tüm Kur’an metinleri doğrulanmış açık kaynaklardan (KFGQPC / Tanzil) alınır.',
      privacyTitle: 'Gizlilik Politikası (GDPR)',
      privacyControllerTitle: '1. Veri Sorumlusu',
      privacyControllerBody: '{name}\n{address1}\n{address2}\n{city}\nE-posta: {email}',
      privacyLocalTitle: '2. Giriş Yapmadan Yerel Kullanım',
      privacyLocalBody:
        'Tathbit’i giriş yapmadan kullanabilirsiniz. Tüm kategoriler, ayetler, notlar, planlar ve ayarlar yalnızca tarayıcınızda (IndexedDB ve LocalStorage) saklanır.',
      privacyCloudflareTitle: '3. Barındırma ve Çerezsiz Analiz (Cloudflare)',
      privacyCloudflareBody:
        'Uygulama Cloudflare Pages (Cloudflare, Inc.) üzerinde barındırılır. Güvenli teslimat için gerekli teknik sunucu kayıtları işlenir. Cloudflare Web Analytics çerez veya kullanıcı profili olmadan çalışır.',
      privacySupabaseTitle: '4. İsteğe Bağlı Google Girişi ve Bulut Sync (Supabase)',
      privacySupabaseBody:
        'Gönüllü olarak Google ile giriş yaparsanız kimlik bilgileriniz (ad, e-posta, profil resmi) ve defteriniz Supabase’te sıkı Row Level Security ile korunur. Google Drive izni istenmez. Uygulamadan istediğiniz zaman çıkış yapabilir veya hesabınızı ve bulut verilerinizi silebilirsiniz.',
      privacyVoiceTitle: '5. İsteğe Bağlı Sesli Açma (Voice Reveal)',
      privacyVoiceBody:
        'Yalnızca Akış + Hifz modunda mikrofona bastığınızda çalışır. Tarayıcının yerleşik Web Speech API’sini kullanır (ses tarayıcı/sistem sağlayıcısı tarafından işlenir, Tathbit tarafından asla saklanmaz).',
      privacyPaypalTitle: '6. Gönüllü Destek Bağlantısı (PayPal)',
      privacyPaypalBody:
        'PayPal düğmesi yalnızca harici bir bağlantıdır; aktif olarak tıklamadığınız sürece PayPal’a veri aktarılmaz.',
      privacyRightsTitle: '7. GDPR Haklarınız',
      privacyRightsBody:
        'Erişim, düzeltme, silme («Bulut Verilerini ve Hesabı Sil»), veri taşınabilirliği (JSON dışa aktarım), onay geri çekme ve denetim makamına şikayet haklarına sahipsiniz. İletişim: {email}.',
    },
  },
  ru: {
    sync: {
      title: 'Облачная синхронизация (Google, по желанию)',
      subtitle:
        'Войдите через Google (Supabase), чтобы синхронизировать тетрадь, выделения, планировщик и настройки между ПК и телефоном. Без входа приложение работает на 100% офлайн.',
      googleSignInBtn: 'Войти через Google',
      googlePrivacyNote:
        'Только стандартный вход Google (без доступа к Google Drive). Вы можете выйти или полностью удалить облачные данные и аккаунт в любое время.',
      notConfiguredHint:
        'Облачная синхронизация не настроена на этом сервере — Tathbit работает полностью локально офлайн.',
      connectedBadge: 'Облачная синхронизация активна',
      lastSynced: 'Синхронизировано {time}',
      pendingOffline: 'Ожидают отправки при подключении',
      syncNowBtn: 'Синхронизировать',
      syncSuccess: 'Синхронизация завершена.',
      signOutBtn: 'Выйти',
      signedOutToast: 'Вы вышли. Ваша локальная тетрадь осталась на этом устройстве.',
      deleteAccountBtn: 'Удалить облачные данные и аккаунт',
      deleteAccountConfirm:
        'Навсегда удалить ВСЕ облачные данные и аккаунт Supabase? Локальные данные на этом устройстве останутся.',
      deleteAccountDone: 'Облачные данные и аккаунт удалены. Выполнен выход.',
    },
    personalSpace: {
      subtitle: 'Ваш локальный профиль хифза, статистика и дополнительная синхронизация через Google.',
      cloudReadyBadge: 'Облако активно',
    },
    updates: {
      sectionTitle: 'Версия приложения и обновления',
      sectionDesc: 'Проверьте через Service Worker наличие новой версии Tathbit (без отслеживания).',
      availableDesc: 'Готова новая версия {version}! Перезагрузите страницу один раз — данные сохранятся.',
      upToDateDesc: 'У вас установлена последняя версия ({version}).',
      bannerText: 'Доступна версия Tathbit {version} — обновите страницу.',
      checkBtn: 'Проверить обновления',
      reloadBtn: 'Обновить сейчас',
    },
    support: {
      sidebarBtn: 'Поддержка и отзывы',
      settingsTitle: 'Поддержка и правовая информация',
      settingsDesc:
        'Tathbit на 100% бесплатен и без рекламы. Если он помогает вам в хифзе, вы можете добровольно поддержать хостинг через PayPal.',
      promptTitle: 'Помогает ли вам Tathbit?',
      promptBody:
        'Tathbit бесплатен, без рекламы и уважает приватность. Добровольная поддержка через PayPal помогает оплачивать хостинг.',
      paypalBtn: 'Поддержать через PayPal',
      laterBtn: 'Позже',
      neverBtn: 'Больше не показывать',
      modalTitle: 'Поддержка и отзывы',
      modalSubtitle: 'Tathbit на 100% бесплатен и без рекламы. Сообщите о проблеме или предложите идею.',
      supportCardTitle: 'Добровольная поддержка',
      comingSoonBadge: 'Пока недоступно',
      comingSoonBody: 'Добровольная финансовая поддержка пока не подключена. Tathbit остаётся полностью бесплатным и без рекламы.',
      feedbackTitle: 'Сообщить о проблеме или оставить отзыв',
      feedbackDesc: 'Нашли ошибку или есть идея, как сделать Tathbit удобнее? Напишите нам на почту проекта.',
      kindBug: 'Сообщить об ошибке',
      kindIdea: 'Идея / предложение',
      kindGeneral: 'Общий отзыв',
      messagePlaceholder: 'Опишите проблему или ваше предложение…',
      sendEmailBtn: 'Отправить по почте',
      copyEmailBtn: 'Копировать e-mail',
      emailCopied: 'E-mail скопирован!',
    },
    legal: {
      imprintBtn: 'Выходные данные',
      privacyBtn: 'Конфиденциальность',
      subtitle: 'Правовая информация и политика конфиденциальности (GDPR) для Tathbit (تثبيت).',
      imprintTitle: 'Выходные данные (Impressum)',
      imprintProviderHeading: 'Сведения согласно § 5 DDG (Германия)',
      imprintContactHeading: 'Контакты',
      imprintContactBody: 'E-mail: {email} · Домен: {domain}',
      imprintScopeHeading: 'О проекте',
      imprintScopeBody:
        'Tathbit ({domain}) — независимое некоммерческое веб-приложение без рекламы для изучения и заучивания Корана. Все тексты Корана взяты из проверенных открытых источников (KFGQPC / Tanzil).',
      privacyTitle: 'Политика конфиденциальности (GDPR)',
      privacyControllerTitle: '1. Ответственный за данные',
      privacyControllerBody: '{name}\n{address1}\n{address2}\n{city}\nE-mail: {email}',
      privacyLocalTitle: '2. Локальное использование без входа',
      privacyLocalBody:
        'Вы можете пользоваться Tathbit без входа. Все категории, аяты, заметки, планы и настройки хранятся только локально в браузере (IndexedDB и LocalStorage).',
      privacyCloudflareTitle: '3. Хостинг и аналитика без cookie (Cloudflare)',
      privacyCloudflareBody:
        'Приложение размещено на Cloudflare Pages (Cloudflare, Inc.). Технические журналы обрабатываются для безопасной работы сайта. Cloudflare Web Analytics работает полностью без cookie и отслеживания.',
      privacySupabaseTitle: '4. Вход через Google и синхронизация (Supabase)',
      privacySupabaseBody:
        'При добровольном входе через Google профиль (имя, e-mail, аватар) и ваша тетрадь хранятся в Supabase со строгой политикой Row Level Security. Доступ к Google Drive не запрашивается. Вы можете выйти или удалить облачные данные и аккаунт прямо в приложении.',
      privacyVoiceTitle: '5. Распознавание речи (Voice Reveal)',
      privacyVoiceBody:
        'Работает только по нажатию микрофона в Потоке + Хифз. Использует встроенный Web Speech API браузера (аудио обрабатывается службой браузера/системы и никогда не сохраняется Tathbit).',
      privacyPaypalTitle: '6. Внешняя ссылка поддержки (PayPal)',
      privacyPaypalBody:
        'Кнопка PayPal — обычная внешняя ссылка; данные передаются PayPal только при вашем активном нажатии.',
      privacyRightsTitle: '7. Ваши права по GDPR',
      privacyRightsBody:
        'Вы имеете право на доступ, исправление, удаление («Удалить облачные данные и аккаунт»), переносимость (экспорт JSON), отзыв согласия и жалобу в надзорный орган. Контакт: {email}.',
    },
  },
  uk: {
    sync: {
      title: 'Хмарна синхронізація (Google, за бажанням)',
      subtitle:
        'Увійдіть через Google (Supabase), щоб синхронізувати зошит, позначки, планувальник і налаштування між ПК і телефоном. Без входу все працює на 100% офлайн.',
      googleSignInBtn: 'Увійти через Google',
      googlePrivacyNote:
        'Лише стандартний вхід Google (без доступу до Google Drive). Ви можете вийти або назавжди видалити хмарні дані та акаунт у будь-який момент.',
      notConfiguredHint:
        'Хмарну синхронізацію не налаштовано на цьому сервері — Tathbit працює на 100% локально офлайн.',
      connectedBadge: 'Хмарна синхронізація активна',
      lastSynced: 'Синхронізовано {time}',
      pendingOffline: 'Офлайн-зміни в черзі',
      syncNowBtn: 'Синхронізувати',
      syncSuccess: 'Хмарну синхронізацію завершено.',
      signOutBtn: 'Вийти',
      signedOutToast: 'Ви вийшли. Локальний зошит збережено на цьому пристрої.',
      deleteAccountBtn: 'Видалити хмарні дані та акаунт',
      deleteAccountConfirm:
        'Назавжди видалити ВСІ синхронізовані хмарні дані та акаунт Supabase? Локальні дані на цьому пристрої залишаться.',
      deleteAccountDone: 'Хмарні дані та акаунт видалено. Виконано вихід.',
    },
    personalSpace: {
      subtitle: 'Ваш локальний профіль хіфзу, статистика та додаткова синхронізація Google Cloud.',
      cloudReadyBadge: 'Хмара активна',
    },
    updates: {
      sectionTitle: 'Версія додатка та оновлення',
      sectionDesc: 'Перевірте через Service Worker наявність нової версії Tathbit (без відстеження).',
      availableDesc: 'Нова версія {version} готова! Перезавантажте сторінку раз — дані залишаться цілими.',
      upToDateDesc: 'У вас найновіша версія ({version}).',
      bannerText: 'Доступна версія Tathbit {version} — оновіть сторінку.',
      checkBtn: 'Перевірити оновлення',
      reloadBtn: 'Оновити зараз',
    },
    support: {
      sidebarBtn: 'Підтримка та відгуки',
      settingsTitle: 'Підтримка та правова інформація',
      settingsDesc:
        'Tathbit на 100% безкоштовний і без реклами. Якщо він допомагає у хіфзі, ви можете добровільно підтримати хостинг через PayPal.',
      promptTitle: 'Чи допомагає вам Tathbit?',
      promptBody:
        'Tathbit безкоштовний, без реклами та поважає приватність. Добровільний внесок через PayPal допомагає покривати витрати на хостинг.',
      paypalBtn: 'Підтримати через PayPal',
      laterBtn: 'Пізніше',
      neverBtn: 'Більше не показувати',
      modalTitle: 'Підтримка та відгуки',
      modalSubtitle: 'Tathbit на 100% безкоштовний і без реклами. Повідомте про проблему або поділіться ідеєю.',
      supportCardTitle: 'Добровільна підтримка',
      comingSoonBadge: 'Поки недоступно',
      comingSoonBody: 'Добровільна фінансова підтримка ще не активована. Tathbit залишається повністю безкоштовним і без реклами.',
      feedbackTitle: 'Повідомити про проблему чи залишити відгук',
      feedbackDesc: 'Знайшли помилку чи маєте ідею для покращення Tathbit? Напишіть нам на пошту проєкту.',
      kindBug: 'Повідомити про помилку',
      kindIdea: 'Ідея / пропозиція',
      kindGeneral: 'Загальний відгук',
      messagePlaceholder: 'Опишіть проблему або вашу пропозицію…',
      sendEmailBtn: 'Надіслати поштою',
      copyEmailBtn: 'Копіювати e-mail',
      emailCopied: 'E-mail скопійовано!',
    },
    legal: {
      imprintBtn: 'Вихідні дані',
      privacyBtn: 'Конфіденційність',
      subtitle: 'Правові відомості та політика конфіденційності (GDPR) для Tathbit (تثبيت).',
      imprintTitle: 'Вихідні дані (Impressum)',
      imprintProviderHeading: 'Відомості згідно з § 5 DDG (Німеччина)',
      imprintContactHeading: 'Контакти',
      imprintContactBody: 'E-mail: {email} · Домен: {domain}',
      imprintScopeHeading: 'Про проєкт',
      imprintScopeBody:
        'Tathbit ({domain}) — незалежний некомерційний веб-додаток без реклами для вивчення Корану. Усі тексти взято з перевірених відкритих джерел (KFGQPC / Tanzil).',
      privacyTitle: 'Політика конфіденційності (GDPR)',
      privacyControllerTitle: '1. Відповідальний за дані',
      privacyControllerBody: '{name}\n{address1}\n{address2}\n{city}\nE-mail: {email}',
      privacyLocalTitle: '2. Локальне використання без входу',
      privacyLocalBody:
        'Ви можете користуватися Tathbit без акаунта. Усі категорії, аяти, нотатки, плани та налаштування зберігаються лише у вашому браузері (IndexedDB і LocalStorage).',
      privacyCloudflareTitle: '3. Хостинг і аналітика без cookie (Cloudflare)',
      privacyCloudflareBody:
        'Додаток розміщено на Cloudflare Pages (Cloudflare, Inc.). Технічні журнали обробляються для безпечної доставки. Cloudflare Web Analytics працює без cookie та стеження.',
      privacySupabaseTitle: '4. Вхід через Google і хмарна синхронізація (Supabase)',
      privacySupabaseBody:
        'За добровільного входу через Google профіль (ім’я, e-mail, аватар) та ваш зошит зберігаються в Supabase із суворою Row Level Security. Доступ до Google Drive не запитується. Ви можете вийти або видалити хмарні дані й акаунт у додатку.',
      privacyVoiceTitle: '5. Розпізнавання голосу (Voice Reveal)',
      privacyVoiceBody:
        'Працює лише після натискання мікрофона в Потоці + Хіфз. Використовує вбудований Web Speech API браузера (аудіо обробляється службою браузера/системи й ніколи не зберігається Tathbit).',
      privacyPaypalTitle: '6. Зовнішнє посилання підтримки (PayPal)',
      privacyPaypalBody:
        'Кнопка PayPal — це звичайне зовнішнє посилання; дані передаються PayPal лише після вашого активного натискання.',
      privacyRightsTitle: '7. Ваші права за GDPR',
      privacyRightsBody:
        'Ви маєте право на доступ, виправлення, видалення («Видалити хмарні дані та акаунт»), переносимість (експорт JSON), відкликання згоди та скаргу до наглядового органу. Контакт: {email}.',
    },
  },
  bs: {
    sync: {
      title: 'Opcionalna Cloud sinhronizacija (Google)',
      subtitle:
        'Prijavi se opcionalno putem Googlea (preko Supabasea) da sinhronizuješ bilježnicu, oznake, planer i postavke između računara i telefona. Radi 100% offline bez prijave.',
      googleSignInBtn: 'Prijavi se s Googleom',
      googlePrivacyNote:
        'Samo standardna Google prijava (bez pristupa Google Driveu). Možeš se odjaviti ili trajno izbrisati podatke u oblaku i nalog u bilo koje vrijeme.',
      notConfiguredHint:
        'Cloud sinhronizacija nije podešena na ovoj instanci — Tathbit radi 100% lokalno offline.',
      connectedBadge: 'Cloud Sync aktivan',
      lastSynced: 'Sinhronizovano {time}',
      pendingOffline: 'Offline promjene na čekanju',
      syncNowBtn: 'Sinhronizuj sada',
      syncSuccess: 'Cloud sinhronizacija završena.',
      signOutBtn: 'Odjavi se',
      signedOutToast: 'Odjavljeni ste. Lokalna bilježnica ostaje sačuvana na ovom uređaju.',
      deleteAccountBtn: 'Obriši cloud podatke i nalog',
      deleteAccountConfirm:
        'Trajno obrisati SVE sinhronizovane podatke u oblaku i tvoj Supabase nalog? Lokalni podaci na ovom uređaju ostaju netaknuti.',
      deleteAccountDone: 'Cloud podaci i nalog su obrisani. Odjavljeni ste.',
    },
    personalSpace: {
      subtitle: 'Tvoj lokalni Hifz profil, statistika i opcionalna Google Cloud sinhronizacija.',
      cloudReadyBadge: 'Cloud Sync aktivan',
    },
    updates: {
      sectionTitle: 'Verzija aplikacije i ažuriranja',
      sectionDesc: 'Provjeri putem Service Workera da li je dostupna novija verzija Tathbita (bez praćenja).',
      availableDesc: 'Nova verzija {version} je spremna! Osvježi stranicu jednom — tvoji podaci ostaju sačuvani.',
      upToDateDesc: 'Koristiš najnoviju verziju ({version}).',
      bannerText: 'Tathbit {version} je dostupan — osvježi stranicu za ažuriranje.',
      checkBtn: 'Provjeri ažuriranja',
      reloadBtn: 'Osvježi i ažuriraj',
    },
    support: {
      sidebarBtn: 'Podrška i povratne informacije',
      settingsTitle: 'Podrška i pravne informacije',
      settingsDesc:
        'Tathbit je 100% besplatan i bez reklama. Ako ti pomaže u hifzu, možeš dobrovoljno podržati hosting putem PayPala.',
      promptTitle: 'Pomaže li ti Tathbit?',
      promptBody:
        'Tathbit je besplatan, bez reklama i poštuje privatnost. Dobrovoljna podrška putem PayPala pomaže pokriti troškove hostinga.',
      paypalBtn: 'Podrži putem PayPala',
      laterBtn: 'Kasnije',
      neverBtn: 'Ne prikazuj više',
      modalTitle: 'Podrška i povratne informacije',
      modalSubtitle: 'Tathbit je 100% besplatan i bez reklama. Prijavi grešku ili pošalji prijedlog.',
      supportCardTitle: 'Dobrovoljna podrška projektu',
      comingSoonBadge: 'Još nije dostupno',
      comingSoonBody: 'Dobrovoljna finansijska podrška još nije omogućena. Tathbit ostaje potpuno besplatan i bez reklama.',
      feedbackTitle: 'Prijavi problem ili pošalji prijedlog',
      feedbackDesc: 'Pronašao si grešku ili imaš ideju kako poboljšati Tathbit? Pošalji nam kratku poruku na e-mail.',
      kindBug: 'Prijavi problem',
      kindIdea: 'Prijedlog / Ideja',
      kindGeneral: 'Opći komentar',
      messagePlaceholder: 'Opiši problem ili svoj prijedlog ovdje…',
      sendEmailBtn: 'Pošalji putem e-maila',
      copyEmailBtn: 'Kopiraj e-mail',
      emailCopied: 'E-mail kopiran!',
    },
    legal: {
      imprintBtn: 'Impresum',
      privacyBtn: 'Privatnost',
      subtitle: 'Pravne informacije i GDPR politika privatnosti za Tathbit (تثبيت).',
      imprintTitle: 'Impresum (Pravne informacije)',
      imprintProviderHeading: 'Podaci prema § 5 DDG (Njemačka)',
      imprintContactHeading: 'Kontakt',
      imprintContactBody: 'E-mail: {email} · Domena: {domain}',
      imprintScopeHeading: 'Nekomercialni projekat',
      imprintScopeBody:
        'Tathbit ({domain}) je nezavisna web aplikacija bez reklama za učenje i ponavljanje Kur’ana. Svi tekstovi potiču iz provjerenih otvorenih izvora (KFGQPC / Tanzil).',
      privacyTitle: 'Politika privatnosti (GDPR)',
      privacyControllerTitle: '1. Odgovorno lice za podatke',
      privacyControllerBody: '{name}\n{address1}\n{address2}\n{city}\nE-mail: {email}',
      privacyLocalTitle: '2. Lokalna upotreba bez prijave',
      privacyLocalBody:
        'Tathbit možeš koristiti potpuno bez naloga. Sve kategorije, ajeti, bilješke, planovi i postavke čuvaju se isključivo u tvom pregledniku (IndexedDB i LocalStorage).',
      privacyCloudflareTitle: '3. Hosting i analitika bez kolačića (Cloudflare)',
      privacyCloudflareBody:
        'Aplikacija se hostuje na Cloudflare Pages (Cloudflare, Inc.). Tehnički zapisi obrađuju se za sigurnu isporuku. Cloudflare Web Analytics radi bez kolačića i praćenja korisnika.',
      privacySupabaseTitle: '4. Opcionalna Google prijava i Cloud Sync (Supabase)',
      privacySupabaseBody:
        'Ako se dobrovoljno prijaviš Googleom, podaci prijave (ime, e-mail, slika) i bilježnica čuvaju se u Supabaseu uz strogi Row Level Security. Google Drive pristup se ne traži. Podatke u oblaku i nalog možeš obrisati u aplikaciji u svakom trenutku.',
      privacyVoiceTitle: '5. Opcionalno prepoznavanje govora (Voice Reveal)',
      privacyVoiceBody:
        'Aktivno samo kad pokreneš mikrofon u Flow + Hifz režimu. Koristi ugrađeni Web Speech API preglednika (zvuk obrađuje preglednik/sistem, Tathbit nikada ne pohranjuje snimke).',
      privacyPaypalTitle: '6. Dobrovoljni link podrške (PayPal)',
      privacyPaypalBody:
        'Dugme za PayPal je običan eksterni link; podaci se šalju PayPalu tek kada aktivno klikneš na njega.',
      privacyRightsTitle: '7. Tvoja GDPR prava',
      privacyRightsBody:
        'Imaš pravo na pristup, ispravku, brisanje („Obriši cloud podatke i nalog“), prenosivost (JSON izvoz), povlačenje pristanka i pritužbu nadzornom tijelu. Kontakt: {email}.',
    },
  },
};
