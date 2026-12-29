import type {
  FaqItem,
  Lang,
  OdfStage,
  ServiceCategory,
  ServiceItem,
  ShadeOption,
  TriageOption,
} from '../types';

export const CLINIC_INFO = {
  brandName: 'Golden Dental Clinic',
  displayName: 'Golden Dental Clinic 16',
  doctorName: 'Dr. Yasser Khenniche',
  doctorHandle: '@dr_yasser_khenniche',
  instagramHandle: '@goldendentalclinc',
  instagramUrl: 'https://www.instagram.com/goldendentalclinc/',
  mapsUrl: 'https://maps.app.goo.gl/T4VoRNbMF8TxxbT78',
  primaryPhoneRaw: '0657775152',
  primaryPhoneDisplay: '0657 77 51 52',
  primaryPhoneIntl: '+213657775152',
  secondaryPhoneRaw: '0562118226',
  secondaryPhoneDisplay: '0562 11 82 26',
  secondaryPhoneIntl: '+213562118226',
  addressFr: 'Cité les Annassers 2, Kouba, Alger',
  addressAr: 'حي العناصر 2، القبة، الجزائر العاصمة',
  hoursShort: '24/24 · 6/7',
  instagramPosts: '198',
  instagramFollowers: '8,319',
  profileScreenshot: '/assets/aistudio/image_9bea282c.png',
};

export const UI_COPY: Record<
  Lang,
  {
    nav: {
      services: string;
      studio: string;
      clinic: string;
      faq: string;
      book: string;
      appointments: string;
    };
    hero: {
      kicker: string;
      headline: string;
      subtitle: string;
      primaryCta: string;
      secondaryCta: string;
      metricHoursLabel: string;
      metricLocationLabel: string;
      metricLocationValue: string;
      metricDoctorLabel: string;
      metricCommunityLabel: string;
      metricCommunityValue: string;
      cadCaptionTitle: string;
      cadCaptionSub: string;
    };
    services: {
      sectionTitle: string;
      sectionSubtitle: string;
      filters: Record<ServiceCategory, string>;
      inspectLabel: string;
      bookThisService: string;
      durationLabel: string;
      sessionsLabel: string;
      comfortLabel: string;
      protocolTitle: string;
      closeLabel: string;
    };
    studio: {
      sectionTitle: string;
      sectionSubtitle: string;
      tabShade: string;
      tabOdf: string;
      tabTriage: string;
      shadeTitle: string;
      shadeSubtitle: string;
      shadeCurrentLabel: string;
      shadeTargetLabel: string;
      shadePlanLabel: string;
      shadeSessionsLabel: string;
      shadeBookCta: string;
      shadeDisclaimer: string;
      odfTitle: string;
      odfSubtitle: string;
      odfProgressLabel: string;
      odfChecklistLabel: string;
      triageTitle: string;
      triageSubtitle: string;
      triageBeforeLabel: string;
      triageCallNow: string;
      triageBookSlot: string;
    };
    clinic: {
      sectionTitle: string;
      sectionSubtitle: string;
      doctorRole: string;
      bioParagraph: string;
      addressLabel: string;
      phonesLabel: string;
      hoursLabel: string;
      hoursValue: string;
      socialLabel: string;
      socialStats: string;
      openMaps: string;
      copyAddress: string;
      copyPhone: string;
      openInstagram: string;
      viewScreenshot: string;
      screenshotCaption: string;
      copiedToast: string;
      locationCardLabel: string;
      locationCardSubtitle: string;
      locationCardCta: string;
      locationCardHint: string;
    };
    faq: {
      sectionTitle: string;
      sectionSubtitle: string;
    };
    booking: {
      modalTitle: string;
      modalSubtitle: string;
      nameLabel: string;
      namePlaceholder: string;
      phoneLabel: string;
      phonePlaceholder: string;
      serviceLabel: string;
      dateLabel: string;
      slotLabel: string;
      slots: {
        morning: string;
        afternoon: string;
        evening: string;
        emergency: string;
      };
      notesLabel: string;
      notesPlaceholder: string;
      submitBtn: string;
      errorName: string;
      errorPhone: string;
      errorDate: string;
      receiptTitle: string;
      receiptSubtitle: string;
      referenceLabel: string;
      whatsappCta: string;
      callPrimaryCta: string;
      newBookingBtn: string;
      savedTitle: string;
      savedEmpty: string;
      clearSaved: string;
    };
    footer: {
      tagline: string;
      quickLinksTitle: string;
      contactTitle: string;
      rights: string;
    };
    themeToggleLabel: {
      toLight: string;
      toDark: string;
    };
    langToggleLabel: string;
  }
> = {
  ar: {
    nav: {
      services: 'الخدمات',
      studio: 'استوديو الابتسامة',
      clinic: 'العيادة',
      faq: 'أسئلة شائعة',
      book: 'حجز موعد',
      appointments: 'مواعيدي',
    },
    hero: {
      kicker: 'عيادة تجميل وعلاج الأسنان · القبة، الجزائر العاصمة',
      headline: 'دقة طبية وابتسامة متوازنة تدوم',
      subtitle:
        'في عيادة Golden Dental Clinic بإشراف الدكتور ياسر خنيش، نجمع بين جماليات الأسنان الطبيعية، تقويم ODF، التبييض الآمن، واستقبال حالات الطوارئ على مدار 24 ساعة، 6 أيام في الأسبوع.',
      primaryCta: 'احجز موعدك الآن',
      secondaryCta: 'اتصال مباشر للطوارئ',
      metricHoursLabel: 'ساعات الاستقبال',
      metricLocationLabel: 'الموقع',
      metricLocationValue: 'حي العناصر 2، القبة',
      metricDoctorLabel: 'إشراف الطبيب',
      metricCommunityLabel: 'مجتمع العيادة على إنستغرام',
      metricCommunityValue: '8,319 متابع · 198 منشور',
      cadCaptionTitle: 'تخطيط رقمي للسن والزرعة',
      cadCaptionSub: 'توازن جمالي ووظيفي قبل بدء العلاج',
    },
    services: {
      sectionTitle: 'علاجات متكاملة بمعايير هادئة ودقيقة',
      sectionSubtitle:
        'اختر الفئة لاستكشاف بروتوكول العلاج، المدة التقريبية، وتفاصيل التحضير قبل الزيارة.',
      filters: {
        all: 'الكل',
        aesthetic: 'التجميل والتبييض',
        ortho: 'تقويم ODF',
        implant: 'الزراعة والتيجان',
        care: 'الخلع والعلاجات',
        emergency: 'الطوارئ 24/24',
      },
      inspectLabel: 'تفاصيل العلاج',
      bookThisService: 'حجز هذا العلاج',
      durationLabel: 'المدة التقريبية',
      sessionsLabel: 'عدد الحصص',
      comfortLabel: 'مستوى الراحة',
      protocolTitle: 'خطوات البروتوكول العلاجي',
      closeLabel: 'إغلاق',
    },
    studio: {
      sectionTitle: 'استوديو الابتسامة التفاعلي',
      sectionSubtitle:
        'جرّب مقارنة درجات بياض الأسنان، استعرض مراحل تقويم ODF، أو تحقّق من أولوية حالتك قبل الاتصال.',
      tabShade: 'مقارنة درجات التبييض',
      tabOdf: 'مراحل تقويم ODF',
      tabTriage: 'تقييم حالات الطوارئ',
      shadeTitle: 'معاينة درجات التبييض الاحترافي',
      shadeSubtitle:
        'قارن بين الدرجة الطبيعية الحالية والدرجة المستهدفة للتعرّف على خطة التبييض الأنسب لطبيعة مينا أسنانك.',
      shadeCurrentLabel: 'الدرجة الحالية التقريبية',
      shadeTargetLabel: 'الدرجة المستهدفة',
      shadePlanLabel: 'الخطة المقترحة',
      shadeSessionsLabel: 'التقدير الزمني',
      shadeBookCta: 'احجز تقييم التبييض',
      shadeDisclaimer:
        'الألوان المعروضة تقريبية للمعاينة البصرية، ويتم تحديد الدرجة المثالية فعليًا أثناء الفحص السريري بالعيادة.',
      odfTitle: 'رحلتك مع تقويم الأسنان (ODF)',
      odfSubtitle:
        'تعرّف على المراحل الأساسية لتقويم الأسنان من الفحص الأولي وحتى تثبيت النتيجة النهائية.',
      odfProgressLabel: 'نسبة التقدم التقريبية',
      odfChecklistLabel: 'ما الذي يشمله هذه المرحلة',
      triageTitle: 'هل حالتك طارئة أم مجدولة؟',
      triageSubtitle:
        'اختر العرض الأقرب لما تشعر به للحصول على توجيه فوري قبل التوجه إلى العيادة.',
      triageBeforeLabel: 'إرشادات سريعة قبل الوصول',
      triageCallNow: 'اتصل فورًا: 0657 77 51 52',
      triageBookSlot: 'حجز موعد في العيادة',
    },
    clinic: {
      sectionTitle: 'العيادة والتواجد المباشر',
      sectionSubtitle:
        'موقع يسهل الوصول إليه في حي العناصر 2 بالقبة مع تواصل هاتفِي ومباشر عبر إنستغرام وخرائط Google.',
      doctorRole: 'طبيب تجميل وعلاج الأسنان',
      bioParagraph:
        'تحرص Golden Dental Clinic على توفير بيئة علاجية نظيفة، دقيقة، وشفافة في كل خطوة: من الفحص والتشخيص الواضح حتى المتابعة بعد الجلسة. نعتمد على خطط علاجية واضحة تحترم طبيعة الأسنان وتمنحك ثقة طويلة الأمد.',
      addressLabel: 'العنوان',
      phonesLabel: 'أرقام الهاتف',
      hoursLabel: 'مواقيت العمل',
      hoursValue: '24 ساعة / 24 · 6 أيام / 7',
      socialLabel: 'إنستغرام الرسمي',
      socialStats: '8,319 متابع · 198 منشور',
      openMaps: 'فتح الموقع على Google Maps',
      copyAddress: 'نسخ العنوان',
      copyPhone: 'نسخ الرقم',
      openInstagram: 'زيارة حساب إنستغرام',
      viewScreenshot: 'تكبير لقطة الحساب',
      screenshotCaption: 'لقطة الحساب الرسمي @goldendentalclinc — يمكن النقر للتكبير',
      copiedToast: 'تم النسخ إلى الحافظة',
      locationCardLabel: 'الموقع على الخريطة',
      locationCardSubtitle: 'انقر لفتح موقع العيادة والاتجاهات مباشرة في تطبيق خرائط Google.',
      locationCardCta: 'اذهب إلى الموقع على الخريطة',
      locationCardHint: 'فتح خرائط Google',
    },
    faq: {
      sectionTitle: 'أسئلة شائعة قبل الزيارة',
      sectionSubtitle: 'إجابات واضحة حول المواعيد، الطوارئ، التبييض، وتقويم الأسنان.',
    },
    booking: {
      modalTitle: 'حجز موعد في العيادة',
      modalSubtitle:
        'املأ البيانات التالية لتسجيل طلبك وتجهيز رسالة تأكيد مباشرة عبر واتساب أو الهاتف.',
      nameLabel: 'الاسم الكامل',
      namePlaceholder: 'مثال: أمين معبد',
      phoneLabel: 'رقم الهاتف',
      phonePlaceholder: '0657 77 51 52',
      serviceLabel: 'نوع العلاج المطلوب',
      dateLabel: 'التاريخ المفضل',
      slotLabel: 'الفترة المفضلة',
      slots: {
        morning: 'صباحًا',
        afternoon: 'بعد الظهر',
        evening: 'مساءً',
        emergency: 'طوارئ 24/24',
      },
      notesLabel: 'ملاحظات إضافية (اختياري)',
      notesPlaceholder: 'اذكر أي ألم أو استفسار باختصار...',
      submitBtn: 'تأكيد طلب الموعد',
      errorName: 'يرجى إدخال الاسم الكامل.',
      errorPhone: 'يرجى إدخال رقم هاتف جزائري صحيح (يبدأ بـ 05 أو 06 أو 07).',
      errorDate: 'يرجى اختيار تاريخ الموعد.',
      receiptTitle: 'تم تسجيل طلب موعدك بنجاح',
      receiptSubtitle:
        'يمكنك تأكيد الموعد فورًا عبر واتساب أو الاتصال مباشرة بأحد أرقام العيادة.',
      referenceLabel: 'رقم الطلب',
      whatsappCta: 'تأكيد عبر WhatsApp',
      callPrimaryCta: 'اتصال بـ 0657 77 51 52',
      newBookingBtn: 'حجز طلب آخر',
      savedTitle: 'طلباتك المحفوظة محليًا',
      savedEmpty: 'لا توجد طلبات مواعيد محفوظة بعد.',
      clearSaved: 'مسح السجل',
    },
    footer: {
      tagline: 'طبيب تجميل أسنان — عناية دقيقة واستقبال 24/24 · 6/7 في القبة، الجزائر العاصمة.',
      quickLinksTitle: 'روابط سريعة',
      contactTitle: 'التواصل والموقع',
      rights: 'Golden Dental Clinic · جميع الحقوق محفوظة',
    },
    themeToggleLabel: {
      toLight: 'التبديل إلى الوضع الفاتح',
      toDark: 'التبديل إلى الوضع الداكن',
    },
    langToggleLabel: 'FR',
  },
  fr: {
    nav: {
      services: 'Soins',
      studio: 'Studio Sourire',
      clinic: 'La Clinique',
      faq: 'FAQ',
      book: 'Rendez-vous',
      appointments: 'Mes demandes',
    },
    hero: {
      kicker: 'Esthétique & soins dentaires · Kouba, Alger',
      headline: 'Précision clinique et sourire durable',
      subtitle:
        'Chez Golden Dental Clinic, dirigée par le Dr. Yasser Khenniche, nous associons dentisterie esthétique, orthodontie ODF, blanchiment maîtrisé et accueil des urgences 24h/24, 6 jours sur 7.',
      primaryCta: 'Prendre rendez-vous',
      secondaryCta: 'Appel d’urgence direct',
      metricHoursLabel: 'Disponibilité',
      metricLocationLabel: 'Localisation',
      metricLocationValue: 'Cité les Annassers 2, Kouba',
      metricDoctorLabel: 'Praticien référent',
      metricCommunityLabel: 'Communauté Instagram',
      metricCommunityValue: '8 319 abonnés · 198 publications',
      cadCaptionTitle: 'Planification implantaire et esthétique',
      cadCaptionSub: 'Équilibre fonctionnel et harmonie avant tout soin',
    },
    services: {
      sectionTitle: 'Des soins complets dans un cadre apaisant',
      sectionSubtitle:
        'Filtrez par spécialité pour consulter le protocole, la durée estimée et la préparation avant votre visite.',
      filters: {
        all: 'Tous',
        aesthetic: 'Esthétique & Blanchiment',
        ortho: 'Orthodontie ODF',
        implant: 'Implants & Prothèses',
        care: 'Extraction & Soins',
        emergency: 'Urgences 24/24',
      },
      inspectLabel: 'Voir le protocole',
      bookThisService: 'Réserver ce soin',
      durationLabel: 'Durée indicative',
      sessionsLabel: 'Séances',
      comfortLabel: 'Confort patient',
      protocolTitle: 'Étapes du protocole clinique',
      closeLabel: 'Fermer',
    },
    studio: {
      sectionTitle: 'Studio Sourire interactif',
      sectionSubtitle:
        'Comparez les teintes d’éclaircissement, parcourez les étapes ODF ou évaluez le niveau d’urgence avant de nous appeler.',
      tabShade: 'Teintier blanchiment',
      tabOdf: 'Parcours ODF',
      tabTriage: 'Aide urgences 24/24',
      shadeTitle: 'Comparateur de teintes professionnelles',
      shadeSubtitle:
        'Visualisez l’évolution entre votre teinte actuelle et la nuance visée afin d’anticiper le protocole adapté à votre émail.',
      shadeCurrentLabel: 'Teinte actuelle estimée',
      shadeTargetLabel: 'Teinte souhaitée',
      shadePlanLabel: 'Protocole recommandé',
      shadeSessionsLabel: 'Estimation clinique',
      shadeBookCta: 'Réserver un bilan blanchiment',
      shadeDisclaimer:
        'Ces nuances sont indicatives à l’écran ; la teinte réelle est validée au cabinet sous lumière clinique normalisée.',
      odfTitle: 'Votre parcours d’orthodontie (ODF)',
      odfSubtitle:
        'Découvrez les étapes clés du traitement orthodontique, du bilan initial jusqu’à la contention finale.',
      odfProgressLabel: 'Avancement indicatif',
      odfChecklistLabel: 'Points clés de cette étape',
      triageTitle: 'Urgence immédiate ou consultation planifiée ?',
      triageSubtitle:
        'Sélectionnez le symptôme le plus proche pour obtenir un repère clair avant votre venue.',
      triageBeforeLabel: 'Conseils utiles avant votre arrivée',
      triageCallNow: 'Appeler : 0657 77 51 52',
      triageBookSlot: 'Planifier un rendez-vous',
    },
    clinic: {
      sectionTitle: 'La clinique et vos contacts directs',
      sectionSubtitle:
        'Située à la Cité les Annassers 2 à Kouba, avec accès rapide par téléphone, WhatsApp, Instagram et Google Maps.',
      doctorRole: 'Chirurgien-dentiste & Esthétique dentaire',
      bioParagraph:
        'Golden Dental Clinic privilégie une approche transparente, rigoureuse et rassurante : diagnostic expliqué clairement, hygiène stricte et suivi attentif après chaque acte afin de préserver la santé naturelle de vos dents.',
      addressLabel: 'Adresse',
      phonesLabel: 'Téléphones',
      hoursLabel: 'Horaires',
      hoursValue: '24h/24 · 6 jours sur 7',
      socialLabel: 'Instagram officiel',
      socialStats: '8 319 abonnés · 198 publications',
      openMaps: 'Ouvrir dans Google Maps',
      copyAddress: 'Copier l’adresse',
      copyPhone: 'Copier',
      openInstagram: 'Voir le profil Instagram',
      viewScreenshot: 'Agrandir l’aperçu',
      screenshotCaption: 'Profil vérifié @goldendentalclinc — cliquez pour agrandir',
      copiedToast: 'Copié dans le presse-papiers',
      locationCardLabel: 'Localisation sur la carte',
      locationCardSubtitle: 'Ouvrez la position exacte du cabinet et l’itinéraire directement dans Google Maps.',
      locationCardCta: 'Voir le trajet sur la carte',
      locationCardHint: 'Ouvrir Google Maps',
    },
    faq: {
      sectionTitle: 'Questions fréquentes',
      sectionSubtitle: 'Réponses pratiques sur les urgences, les rendez-vous, le blanchiment et l’ODF.',
    },
    booking: {
      modalTitle: 'Demander un rendez-vous',
      modalSubtitle:
        'Renseignez vos coordonnées pour préparer votre demande et confirmer directement par WhatsApp ou téléphone.',
      nameLabel: 'Nom complet',
      namePlaceholder: 'Ex. Amine Maabed',
      phoneLabel: 'Numéro de téléphone',
      phonePlaceholder: '0657 77 51 52',
      serviceLabel: 'Soin souhaité',
      dateLabel: 'Date souhaitée',
      slotLabel: 'Créneau préféré',
      slots: {
        morning: 'Matin',
        afternoon: 'Après-midi',
        evening: 'Soir',
        emergency: 'Urgence 24/24',
      },
      notesLabel: 'Précisions (optionnel)',
      notesPlaceholder: 'Décrivez brièvement votre besoin ou douleur...',
      submitBtn: 'Enregistrer la demande',
      errorName: 'Veuillez indiquer votre nom complet.',
      errorPhone: 'Veuillez saisir un numéro algérien valide (05, 06 ou 07).',
      errorDate: 'Veuillez sélectionner une date.',
      receiptTitle: 'Votre demande est prête',
      receiptSubtitle:
        'Confirmez-la en un clic sur WhatsApp ou appelez directement le cabinet.',
      referenceLabel: 'Référence',
      whatsappCta: 'Confirmer via WhatsApp',
      callPrimaryCta: 'Appeler le 0657 77 51 52',
      newBookingBtn: 'Nouvelle demande',
      savedTitle: 'Vos demandes enregistrées',
      savedEmpty: 'Aucune demande enregistrée pour le moment.',
      clearSaved: 'Effacer',
    },
    footer: {
      tagline:
        'Esthétique dentaire, soins précis et accueil 24/24 · 6/7 à Kouba, Alger.',
      quickLinksTitle: 'Navigation',
      contactTitle: 'Contacts & accès',
      rights: 'Golden Dental Clinic · Tous droits réservés',
    },
    themeToggleLabel: {
      toLight: 'Passer au thème clair',
      toDark: 'Passer au thème sombre',
    },
    langToggleLabel: 'عربي',
  },
};

export const SERVICES: ServiceItem[] = [
  {
    id: 'smile-design',
    index: '01',
    category: 'aesthetic',
    featured: true,
    highlightTag: { ar: 'الأكثر طلبًا', fr: 'Soin phare' },
    title: {
      ar: 'تجميل الأسنان وتصميم الابتسامة',
      fr: 'Esthétique dentaire & Smile Design',
    },
    shortDesc: {
      ar: 'قشور تجميلية، حشوات كمبوزيت غير مرئية، وتنسيق طبيعي لحواف الأسنان بما ينسجم مع ملامح الوجه.',
      fr: 'Facettes esthétiques, composites invisibles et harmonisation subtile des formes selon votre visage.',
    },
    fullDesc: {
      ar: 'نُصمّم ابتسامتك بناءً على النسب الطبيعية للوجه والشفاه ولون البشرة، لتجنّب المظهر المصطنع والوصول إلى نتيجة متوازنة وصحية تحافظ على بنية الأسنان.',
      fr: 'Chaque projet esthétique est étudié selon l’équilibre du sourire, la ligne des lèvres et la teinte naturelle afin d’obtenir un rendu harmonieux tout en préservant au maximum l’émail.',
    },
    duration: { ar: '45 – 90 دقيقة', fr: '45 à 90 min' },
    sessions: { ar: '2 إلى 3 حصص', fr: '2 à 3 séances' },
    comfortNote: {
      ar: 'تخدير موضعي لطيف دون ألم',
      fr: 'Anesthésie locale douce',
    },
    steps: {
      ar: [
        'تقييم جمالي شامل وتصوير الأسنان ومناقشة التوقعات.',
        'اختيار الدرجة الطبيعية المناسبة وتحديد خطة الحفظ القصوى للمينا.',
        'تطبيق الحشوات أو القشور التجميلية وتلميعها بدقة عالية.',
        'مراجعة الإطباق ونصائح العناية اليومية للحفاظ على اللمعان.',
      ],
      fr: [
        'Bilan esthétique complet, photos et définition des objectifs.',
        'Sélection de la teinte naturelle et approche conservatrice.',
        'Réalisation minutieuse des facettes ou restaurations composites.',
        'Contrôle occlusal et recommandations d’entretien durable.',
      ],
    },
  },
  {
    id: 'blanchiment',
    index: '02',
    category: 'aesthetic',
    highlightTag: { ar: 'Blanchiment', fr: 'Blanchiment' },
    title: {
      ar: 'تبييض الأسنان الاحترافي',
      fr: 'Blanchiment dentaire professionnel',
    },
    shortDesc: {
      ar: 'تفتيح آمن ومدروس لدرجة الأسنان في العيادة مع بروتوكول مخصص لتقليل الحساسية.',
      fr: 'Éclaircissement sécurisé au fauteuil avec protocole désensibilisant adapté à votre émail.',
    },
    fullDesc: {
      ar: 'قبل جلسة التبييض يتم تنظيف الأسنان من الجير وفحص اللثة بعناية، ثم تطبيق جل التبييض بتركيز طبي مراقب لضمان نتيجة مشرقة ومتجانسة.',
      fr: 'Un détartrage préalable et une protection gingivale rigoureuse précèdent chaque séance d’éclaircissement afin de garantir un résultat homogène, durable et respectueux des tissus.',
    },
    duration: { ar: '45 – 60 دقيقة', fr: '45 à 60 min' },
    sessions: { ar: '1 إلى 2 حصة', fr: '1 à 2 séances' },
    comfortNote: {
      ar: 'جل مهدّئ بعد الجلسة لحماية المينا',
      fr: 'Gel apaisant post-séance',
    },
    steps: {
      ar: [
        'فحص سلامة اللثة والمينا وتسجيل الدرجة الأولية.',
        'إزالة الرواسب السطحية وتثبيت حاجز حماية اللثة.',
        'تطبيق جلسة التبييض الضوئي بتوقيت مدروس.',
        'تطبيق مادة مقوية لتخفيف الحساسية وإرشادات ما بعد التبييض.',
      ],
      fr: [
        'Contrôle des gencives et relevé de la teinte de départ.',
        'Nettoyage de surface et mise en place de la digue gingivale.',
        'Application contrôlée du gel d’éclaircissement.',
        'Soin reminéralisant et conseils alimentaires des 48 heures.',
      ],
    },
  },
  {
    id: 'odf',
    index: '03',
    category: 'ortho',
    highlightTag: { ar: 'ODF', fr: 'ODF' },
    title: {
      ar: 'تقويم الأسنان (ODF)',
      fr: 'Orthodontie dento-faciale (ODF)',
    },
    shortDesc: {
      ar: 'تصحيح اصطفاف الأسنان وإطباق الفكين للأطفال والمراهقين والبالغين بمتابعة منتظمة.',
      fr: 'Alignement dentaire et harmonisation de l’occlusion pour adolescents et adultes.',
    },
    fullDesc: {
      ar: 'نضع خطة تقويم واضحة المراحل والموعد الزمني التقريبي، مع متابعة دورية دقيقة تضمن راحة المريض وحصوله على ابتسامة مصطفة وإطباق صحي.',
      fr: 'Chaque traitement ODF suit un calendrier structuré avec ajustements réguliers, suivi de l’hygiène et phase de contention pour stabiliser durablement le résultat.',
    },
    duration: { ar: '30 – 45 دقيقة للزيارة', fr: '30 à 45 min / suivi' },
    sessions: { ar: 'متابعة شهرية منتظمة', fr: 'Contrôles mensuels' },
    comfortNote: {
      ar: 'تعديلات تدريجية لطيفة',
      fr: 'Ajustements progressifs',
    },
    steps: {
      ar: [
        'فحص سريري ودراسة الإطباق والأشعة البانورامية.',
        'تركيب جهاز التقويم الثابت أو خطة المصححات المناسبة.',
        'حصص تعديل دورية لمراقبة حركة الأسنان بدقة.',
        'إزالة الجهاز ووضع مثبت الأسنان للحفاظ على النتيجة.',
      ],
      fr: [
        'Étude clinique, empreintes et bilan radiographique.',
        'Pose de l’appareillage multi-attaches ou solution adaptée.',
        'Ajustements périodiques et suivi attentif du confort.',
        'Dépose et pose de la contention de stabilisation.',
      ],
    },
  },
  {
    id: 'implant',
    index: '04',
    category: 'implant',
    title: {
      ar: 'زراعة الأسنان والتيجان الخزفية',
      fr: 'Implantologie & couronnes céramiques',
    },
    shortDesc: {
      ar: 'تعويض الأسنان المفقودة بثبات وظيفي ومظهر طبيعي يطابق الأسنان المجاورة.',
      fr: 'Remplacement durable des dents absentes avec intégration esthétique et fonctionnelle naturelle.',
    },
    fullDesc: {
      ar: 'تُعد الزراعة والتيجان الخزفية الحل الأكثر ثباتًا لاستعادة المضغ والثقة في الابتسامة دون الإضرار بالأسنان السليمة المجاورة.',
      fr: 'Les implants et couronnes zircone/céramique restaurent le confort de mastication et l’esthétique du sourire sans fragiliser les dents voisines.',
    },
    duration: { ar: '60 دقيقة تقريبًا', fr: 'Environ 60 min' },
    sessions: { ar: 'مراحل مبرمجة حسب الحالة', fr: 'Étapes planifiées' },
    comfortNote: {
      ar: 'تعقيم صارم وتخدير فعّال',
      fr: 'Asepsie stricte & confort optimal',
    },
    steps: {
      ar: [
        'تقييم العظم وتخطيط موضع الزرعة أو التاج بدقة.',
        'المرحلة الجراحية المبسّطة تحت تخدير موضعي كامل.',
        'متابعة الالتئام وتأخذ القياسات النهائية.',
        'تثبيت التاج الخزفي المطابق للون أسنانك الطبيعية.',
      ],
      fr: [
        'Évaluation osseuse et planification implantaire précise.',
        'Phase chirurgicale douce sous anesthésie locale.',
        'Suivi de la cicatrisation et prise d’empreinte fine.',
        'Pose de la couronne définitive en accord avec votre teinte.',
      ],
    },
  },
  {
    id: 'extraction',
    index: '05',
    category: 'care',
    highlightTag: { ar: 'Extraction', fr: 'Extraction' },
    title: {
      ar: 'الخلع والجراحة الفموية البسيطة',
      fr: 'Extraction & chirurgie orale',
    },
    shortDesc: {
      ar: 'خلع آمن للأسنان المتضررة وأضراس العقل مع بروتوكول تعافٍ سريع ومريح.',
      fr: 'Extractions simples et dents de sagesse réalisées en douceur avec protocole de cicatrisation clair.',
    },
    fullDesc: {
      ar: 'نولي اهتمامًا خاصًا بالهدوء والتخدير الجيد قبل أي إجراء جراحي بسيط، مع تقديم ورقة إرشادات واضحة بعد الخلع لضمان التئام سريع وخالٍ من المضاعفات.',
      fr: 'Chaque geste chirurgical privilégie une anesthésie efficace, des gestes précis et des consignes post-opératoires détaillées pour une récupération sereine.',
    },
    duration: { ar: '20 – 45 دقيقة', fr: '20 à 45 min' },
    sessions: { ar: 'حصة واحدة + متابعة عند الحاجة', fr: '1 séance + contrôle' },
    comfortNote: {
      ar: 'إجراء لطيف مع تخدير موضعي عميق',
      fr: 'Prise en charge douce et sans stress',
    },
    steps: {
      ar: [
        'تشخيص موضع السن وشرح خطوات الإجراء بهدوء.',
        'تخدير موضعي فعّال وانتظار اكتمال مفعوله تمامًا.',
        'خلع السن بأقل رضّ ممكن على العظم واللثة.',
        'تعليمات دقيقة للعناية خلال أول 48 ساعة.',
      ],
      fr: [
        'Examen radiographique et explication claire du geste.',
        'Anesthésie locale complète avant toute intervention.',
        'Extraction atraumatique préservant les tissus environnants.',
        'Consignes précises pour les premières 48 heures.',
      ],
    },
  },
  {
    id: 'urgences',
    index: '06',
    category: 'emergency',
    featured: true,
    highlightTag: { ar: '24/24 · 6/7', fr: '24/24 · 6/7' },
    title: {
      ar: 'طوارئ الأسنان على مدار 24 ساعة',
      fr: 'Urgences dentaires 24/24 · 6/7',
    },
    shortDesc: {
      ar: 'تخفيف فوري للألم الحاد، التورم، الكسور المفاجئة، وسقوط الحشوات أو التيجان.',
      fr: 'Prise en charge rapide des douleurs aiguës, gonflements, fractures dentaires et descellements.',
    },
    fullDesc: {
      ar: 'عندما يشتد ألم الأسنان في وقت متأخر من الليل أو يحدث كسر مفاجئ، تستقبلكم Golden Dental Clinic بنظام 24/24 طيلة 6 أيام في الأسبوع. يُرجى الاتصال قبل التوجه لتأكيد الجاهزية الفورية.',
      fr: 'Face à une rage de dents nocturne ou un traumatisme imprévu, Golden Dental Clinic vous reçoit 24h/24, 6 jours sur 7. Un bref appel préalable permet de préparer votre accueil immédiatement.',
    },
    duration: { ar: 'تدخل فوري حسب الحالة', fr: 'Prise en charge prioritaire' },
    sessions: { ar: 'حصة إنقاذ وتخفيف ألم', fr: 'Soin d’urgence immédiat' },
    comfortNote: {
      ar: 'أولوية قصوى لتسكين الألم',
      fr: 'Priorité absolue au soulagement',
    },
    steps: {
      ar: [
        'اتصال هاتفي سريع بـ 0657 77 51 52 لتحديد نوع الطارئ.',
        'تقييم فوري فور الوصول إلى العيادة بحي العناصر 2.',
        'معالجة سبب الألم أو تثبيت السن/الحشوة بشكل آمن.',
        'تحديد موعد متابعة لاحق لإتمام العلاج النهائي إن لزم الأمر.',
      ],
      fr: [
        'Appel préalable au 0657 77 51 52 pour orienter votre venue.',
        'Diagnostic immédiat dès votre arrivée aux Annassers 2.',
        'Soulagement de la douleur et sécurisation de la dent.',
        'Planification d’un contrôle ou soin définitif ultérieur.',
      ],
    },
  },
];

export const SHADE_OPTIONS: ShadeOption[] = [
  {
    code: 'A3.5',
    label: { ar: 'طبيعي دافئ (A3.5)', fr: 'Naturel chaud (A3.5)' },
    hex: '#DFCFAF',
    shadowHex: '#BFA982',
    highlightHex: '#EDE2C9',
    summary: {
      ar: 'درجة شائعة لدى البالغين مع اصفرار طفيف ناتج عن القهوة أو الشاي أو مرور الزمن.',
      fr: 'Nuance fréquente liée aux colorations alimentaires (café, thé) et au vieillissement naturel.',
    },
    recommendedPlan: {
      ar: 'تنظيف وإزالة الجير + حصتان تبييض في العيادة',
      fr: 'Détartrage complet + 2 séances d’éclaircissement au fauteuil',
    },
    estimatedSessions: { ar: '2 حصص', fr: '2 séances' },
  },
  {
    code: 'A3',
    label: { ar: 'عاجي كلاسيكي (A3)', fr: 'Ivoire classique (A3)' },
    hex: '#E6D9BC',
    shadowHex: '#C7B591',
    highlightHex: '#F2E9D5',
    summary: {
      ar: 'درجة متوسطة وطبيعية تستجيب جيدًا لبروتوكول التبييض الآمن بالعيادة.',
      fr: 'Teinte intermédiaire répondant très favorablement au blanchiment médical.',
    },
    recommendedPlan: {
      ar: 'تنظيف تلميعي + حصة تبييض مركّزة أو حصتان لطيفـتان',
      fr: 'Détartrage-polissage + 1 séance ciblée ou 2 séances douces',
    },
    estimatedSessions: { ar: '1 – 2 حصة', fr: '1 à 2 séances' },
  },
  {
    code: 'A2',
    label: { ar: 'طبيعي مشرق (A2)', fr: 'Naturel lumineux (A2)' },
    hex: '#EDE4CD',
    shadowHex: '#D1C4A7',
    highlightHex: '#F8F3E5',
    summary: {
      ar: 'توازن راقٍ بين الإشراق والمظهر الطبيعي المتناغم مع بياض العين.',
      fr: 'Équilibre élégant entre fraîcheur lumineuse et naturel discret.',
    },
    recommendedPlan: {
      ar: 'تبييض لطيف في حصة واحدة لتثبيت الإشراق',
      fr: 'Éclaircissement doux en 1 séance pour raviver l’éclat',
    },
    estimatedSessions: { ar: 'حصة واحدة', fr: '1 séance' },
  },
  {
    code: 'A1',
    label: { ar: 'ناصع طبيعي (A1)', fr: 'Blanc naturel (A1)' },
    hex: '#F3EDE0',
    shadowHex: '#DCD1BA',
    highlightHex: '#FCF9F2',
    summary: {
      ar: 'أفتح درجة في الطيف الطبيعي الكلاسيكي — مفضّلة لابتسامة أنيقة غير مبالغ فيها.',
      fr: 'La plus claire des teintes naturelles classiques, prisée pour un rendu chic et authentique.',
    },
    recommendedPlan: {
      ar: 'برنامج تبييض احترافي + صيانة دورية لتجنب التصبّغ',
      fr: 'Protocole complet au fauteuil + entretien préventif',
    },
    estimatedSessions: { ar: '1 – 2 حصة', fr: '1 à 2 séances' },
  },
  {
    code: 'B1',
    label: { ar: 'لؤلؤي بارد (B1)', fr: 'Nacré lumineux (B1)' },
    hex: '#F7F4EC',
    shadowHex: '#DFDAD0',
    highlightHex: '#FFFFFF',
    summary: {
      ar: 'بياض صافٍ بلمسة باردة متألقة، خيار مثالي قبل المناسبات أو جلسات التصوير.',
      fr: 'Éclat pur à sous-ton frais, très demandé avant un événement ou pour une remise à neuf.',
    },
    recommendedPlan: {
      ar: 'تقييم مينا الأسنان + بروتوكول تفتيح متدرج',
      fr: 'Bilan de l’émail + protocole d’éclaircissement progressif',
    },
    estimatedSessions: { ar: '2 حصص', fr: '2 séances' },
  },
  {
    code: 'BL2',
    label: { ar: 'تجميلي ناصع (BL2)', fr: 'Éclat esthétique (BL2)' },
    hex: '#FCFAF5',
    shadowHex: '#E8E3D9',
    highlightHex: '#FFFFFF',
    summary: {
      ar: 'الدرجة الأعلى سطوعًا المخصّصة عادةً لمشاريع القشور التجميلية أو التبييض المتقدم.',
      fr: 'Nuance haute luminosité, généralement atteinte via facettes esthétiques ou protocole combiné.',
    },
    recommendedPlan: {
      ar: 'استشارة تجميلية متخصصة (تبييض أو قشور)',
      fr: 'Consultation esthétique dédiée (blanchiment ou facettes)',
    },
    estimatedSessions: { ar: 'خطة مخصصة', fr: 'Sur mesure' },
  },
];

export const ODF_STAGES: OdfStage[] = [
  {
    index: '01',
    monthRange: { ar: 'الزيارة الأولى', fr: 'Bilan initial' },
    title: { ar: 'الفحص والتشخيص وخطة التقويم', fr: 'Diagnostic et planification ODF' },
    description: {
      ar: 'نقيّم اصطفاف الأسنان، إطباق الفكين، وصحة اللثة ونحدد النوع الأنسب من التقويم والمدة المتوقعة بوضوح.',
      fr: 'Analyse complète de l’alignement, des mâchoires et des gencives pour définir la durée et le dispositif adaptés.',
    },
    progressPercent: 18,
    checklist: {
      ar: [
        'فحص سريري شامل وصور قبل العلاج',
        'قراءة الأشعة البانورامية وتقييم الجذور',
        'تحديد المدة والتكلفة بوضوح تام',
      ],
      fr: [
        'Examen clinique et photographies de référence',
        'Analyse radiographique des racines et de l’os',
        'Présentation transparente du calendrier de soin',
      ],
    },
  },
  {
    index: '02',
    monthRange: { ar: 'الشهر 1 – 2', fr: 'Mois 1 à 2' },
    title: { ar: 'تركيب جهاز التقويم وبداية المحاذاة', fr: 'Pose et phase d’alignement' },
    description: {
      ar: 'يتم تركيب الحاصرات أو بدء الخطة التقويمية بلطف تام، مع شرح مفصّل لكيفية التنظيف اليومي والطعام المناسب.',
      fr: 'Mise en place douce des attaches ou du dispositif, accompagnée des conseils d’hygiène et de confort.',
    },
    progressPercent: 42,
    checklist: {
      ar: [
        'تركيب دقيق دون ألم في جلسة واحدة',
        'إرشادات التنظيف بالفرشاة الخاصة بالتقويم',
        'متابعة التأقلم خلال الأسابيع الأولى',
      ],
      fr: [
        'Pose confortable et précise au fauteuil',
        'Guide pratique d’hygiène interdentaire',
        'Vérification de l’adaptation lors du premier contrôle',
      ],
    },
  },
  {
    index: '03',
    monthRange: { ar: 'المتابعة الدورية', fr: 'Suivi actif' },
    title: { ar: 'التعديلات الدقيقة وتصحيح الإطباق', fr: 'Ajustements et correction de l’occlusion' },
    description: {
      ar: 'في كل زيارة دورية يتم تعديل الشد بدرجات محسوبة لضمان حركة صحية للأسنان نحو وضعها النهائي المتوازن.',
      fr: 'À chaque visite, les forces sont ajustées avec précision afin d’harmoniser les arcades et l’engrènement.',
    },
    progressPercent: 76,
    checklist: {
      ar: [
        'مراقبة استقرار اللثة ونظافة الأسنان',
        'تحريك الأسنان تدريجيًا بأمان',
        'مقارنة التطور بالصور الأولى للابتسامة',
      ],
      fr: [
        'Contrôle régulier de l’hygiène gingivale',
        'Progression douce vers l’alignement idéal',
        'Suivi visuel des améliorations à chaque rendez-vous',
      ],
    },
  },
  {
    index: '04',
    monthRange: { ar: 'نهاية العلاج', fr: 'Stabilisation' },
    title: { ar: 'إزالة التقويم وتثبيت الابتسامة', fr: 'Dépose et contention finale' },
    description: {
      ar: 'بعد الوصول إلى الاصطفاف المثالي، نُزيل الجهاز ونضع مثبتًا خفيًا لحفظ النتيجة لسنوات طويلة.',
      fr: 'Une fois l’équilibre atteint, le dispositif est retiré et remplacé par une contention discrète et durable.',
    },
    progressPercent: 100,
    checklist: {
      ar: [
        'تلميع كامل للأسنان بعد إزالة الجهاز',
        'تثبيت النتيجة لمنع عودة التزاحم',
        'إمكانية جلسة تبييض تكميلية عند الرغبة',
      ],
      fr: [
        'Polissage soigneux de l’émail après la dépose',
        'Pose d’une contention pour pérenniser l’alignement',
        'Option d’éclaircissement esthétique de finition',
      ],
    },
  },
];

export const TRIAGE_OPTIONS: TriageOption[] = [
  {
    id: 'severe-pain',
    title: { ar: 'ألم حاد ومفاجئ لا يزول', fr: 'Douleur aiguë et persistante' },
    urgencyLabel: { ar: 'أولوية فورية', fr: 'Urgence immédiate' },
    urgencyLevel: 'immediate',
    recommendation: {
      ar: 'يرجى الاتصال فورًا بالعيادة على الرقم 0657 77 51 52 للتنسيق واستقبالك ضمن خدمة 24/24 · 6/7.',
      fr: 'Appelez immédiatement le 0657 77 51 52 pour organiser une prise en charge rapide en urgence 24/24 · 6/7.',
    },
    actionType: 'call',
    preselectServiceId: 'urgences',
    beforeVisit: {
      ar: [
        'تجنّب وضع أي مسكنات موضعية مباشرة على اللثة أو السن.',
        'مضمضة لطيفة بماء فاتر لتنظيف المنطقة فقط.',
        'تجنّب المشروبات شديدة السخونة أو البرودة حتى الفحص.',
      ],
      fr: [
        'Ne placez jamais de médicament directement sur la gencive ou la dent.',
        'Effectuez un rinçage doux à l’eau tiède uniquement.',
        'Évitez le chaud et le froid jusqu’à l’examen clinique.',
      ],
    },
  },
  {
    id: 'swelling',
    title: { ar: 'تورّم في اللثة أو الخد', fr: 'Gonflement gingival ou facial' },
    urgencyLabel: { ar: 'أولوية فورية', fr: 'Urgence immédiate' },
    urgencyLevel: 'immediate',
    recommendation: {
      ar: 'التورّم يستدعي تقييمًا طبيًا سريعًا لتفادي انتشار الالتهاب. تواصل معنا فورًا لحجز فحص طارئ.',
      fr: 'Un gonflement nécessite une évaluation clinique rapide afin de contrôler l’infection. Contactez-nous sans attendre.',
    },
    actionType: 'call',
    preselectServiceId: 'urgences',
    beforeVisit: {
      ar: [
        'ضع كمادة باردة خارجيًا على الخد لمدة 10 دقائق فقط.',
        'تجنّب الضغط على موضع التورّم أو استخدام كمادات ساخنة.',
        'أحضر قائمة بأي أدوية تناولتها مسبقًا.',
      ],
      fr: [
        'Appliquez du froid enveloppé à l’extérieur de la joue (10 min).',
        'Évitez toute source de chaleur ou pression sur la zone.',
        'Notez les éventuels médicaments déjà pris.',
      ],
    },
  },
  {
    id: 'broken-tooth',
    title: { ar: 'كسر سن أو سقوط حشوة / تاج', fr: 'Dent cassée ou couronne tombée' },
    urgencyLabel: { ar: 'أولوية قريبة', fr: 'Priorité rapide' },
    urgencyLevel: 'priority',
    recommendation: {
      ar: 'ننصح بحجز أقرب موعد خلال 24 ساعة لحماية السن وتفادي تفاقم الكسر أو الحساسية.',
      fr: 'Il est conseillé de consulter sous 24 heures pour protéger la dent et éviter toute aggravation.',
    },
    actionType: 'book',
    preselectServiceId: 'smile-design',
    beforeVisit: {
      ar: [
        'احتفظ بالجزء المكسور أو التاج في علبة نظيفة وجافة وأحضره معك.',
        'تجنّب المضغ على الجهة المصابة.',
        'لا تستخدم أي مواد لاصقة منزلية إطلاقًا.',
      ],
      fr: [
        'Conservez le fragment ou la couronne dans une boîte propre et apportez-la.',
        'Évitez de mâcher du côté concerné.',
        'N’utilisez jamais de colle domestique.',
      ],
    },
  },
  {
    id: 'aesthetic-check',
    title: { ar: 'تبييض، تجميل أو استشارة تقويم ODF', fr: 'Blanchiment, esthétique ou bilan ODF' },
    urgencyLabel: { ar: 'موعد مجدول', fr: 'Rendez-vous planifié' },
    urgencyLevel: 'planned',
    recommendation: {
      ar: 'يمكنك اختيار التاريخ والفترة المناسبة لك مباشرة عبر نموذج حجز المواعيد أدناه.',
      fr: 'Choisissez tranquillement le jour et le créneau qui vous conviennent dans le formulaire de réservation.',
    },
    actionType: 'book',
    preselectServiceId: 'blanchiment',
    beforeVisit: {
      ar: [
        'فكّر في النتائج التي تهمّك أكثر (اللون، التناسق، أو الاصطفاف).',
        'أحضر أي صور أشعة قديمة إن كانت متوفرة لديك.',
        'تنظيف بسيط للأسنان قبل الحضور يكفي تمامًا.',
      ],
      fr: [
        'Identifiez vos priorités (teinte, alignement ou forme).',
        'Apportez d’anciennes radios si vous en disposez.',
        'Un simple brossage avant la visite suffit.',
      ],
    },
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'hours',
    question: {
      ar: 'هل العيادة تستقبل حالات الطوارئ ليلًا؟',
      fr: 'Recevez-vous les urgences dentaires de nuit ?',
    },
    answer: {
      ar: 'نعم، تعمل Golden Dental Clinic بنظام 24/24 طيلة 6 أيام في الأسبوع. للحالات المستعجلة يُفضّل الاتصال مسبقًا على 0657 77 51 52 أو 0562 11 82 26 قبل التوجه إلى العيادة.',
      fr: 'Oui, Golden Dental Clinic assure une prise en charge 24h/24, 6 jours sur 7. En cas d’urgence, appelez de préférence le 0657 77 51 52 ou le 0562 11 82 26 avant votre départ.',
    },
  },
  {
    id: 'location',
    question: {
      ar: 'أين تقع عيادة Golden Dental Clinic بالضبط؟',
      fr: 'Où se situe exactement le cabinet ?',
    },
    answer: {
      ar: 'نقع في حي العناصر 2، القبة، الجزائر العاصمة (Cité les Annassers 2, Kouba, Alger). يمكنك فتح الاتجاهات المباشرة عبر رابط خرائط Google المتاح في قسم العيادة.',
      fr: 'Nous sommes situés à la Cité les Annassers 2, Kouba, Alger. Le lien direct Google Maps est accessible dans la section « La Clinique » et en pied de page.',
    },
  },
  {
    id: 'whitening-safe',
    question: {
      ar: 'هل يسبب تبييض الأسنان ضعفًا أو حساسية دائمة؟',
      fr: 'Le blanchiment dentaire fragilise-t-il l’émail ?',
    },
    answer: {
      ar: 'لا عند إجرائه بإشراف طبي بعد فحص المينا واللثة. قد تظهر حساسية خفيفة ومؤقتة خلال أول 24 إلى 48 ساعة، ويتم التخفيف منها باستخدام بروتوكول حماية ومواد مهدئة بعد الجلسة.',
      fr: 'Non lorsqu’il est encadré après examen clinique. Une sensibilité légère et transitoire peut survenir durant 24 à 48 heures ; elle est prévenue par un soin désensibilisant adapté.',
    },
  },
  {
    id: 'odf-adults',
    question: {
      ar: 'هل تقويم الأسنان (ODF) مخصص للأطفال فقط أم للبالغين أيضًا؟',
      fr: 'L’orthodontie (ODF) est-elle aussi destinée aux adultes ?',
    },
    answer: {
      ar: 'تقويم الأسنان مناسب للمراهقين والبالغين كذلك، طالما أن اللثة والعظم الداعم للأسنان بحالة صحية جيدة. نحدد الخطة الأنسب خلال الزيارة الأولى.',
      fr: 'L’orthodontie s’adresse aussi bien aux adolescents qu’aux adultes, dès lors que la santé gingivale et osseuse est favorable. Un bilan initial permet de valider la solution.',
    },
  },
  {
    id: 'booking-how',
    question: {
      ar: 'كيف يتم تأكيد الموعد بعد إرسال الطلب عبر الموقع؟',
      fr: 'Comment mon rendez-vous est-il confirmé après la demande ?',
    },
    answer: {
      ar: 'فور إرسال النموذج تحصل على رقم طلب وزر مباشر لإرسال تفاصيل موعدك عبر WhatsApp إلى الرقم 0657 77 51 52، أو يمكنك الاتصال مباشرًة لتأكيد التوقيت.',
      fr: 'Dès validation du formulaire, vous obtenez une référence et un bouton WhatsApp pré-rempli vers le 0657 77 51 52, ainsi que l’appel direct pour fixer l’heure exacte.',
    },
  },
];
