import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  LogIn,
  MessageCircle,
  PhoneCall,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CLINIC_INFO, SERVICES } from '../data/content';
import {
  CLINIC_TIME_SLOTS,
  VALIDATION,
  cancelAppointmentAtomic,
  createAppointmentAtomic,
  fetchBookedSlotsForDate,
  fetchPatientAppointments,
  getNextDays,
  getTodayIso,
  type AppointmentStatus,
  type CloudAppointment,
  type CloudBookedSlot,
} from '../lib/bookingService';
import type { Lang } from '../types';

interface BookingSectionProps {
  lang: Lang;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  preselectedServiceId?: string;
  bookingTriggerVersion: number;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onOpenAdmin: () => void;
  onShowToast: (msg: string) => void;
}

const WEEKDAYS_AR = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
const WEEKDAYS_FR = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
const MONTHS_AR = [
  'جانفي',
  'فيفري',
  'مارس',
  'أفريل',
  'ماي',
  'جوان',
  'جويلية',
  'أوت',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];
const MONTHS_FR = [
  'Jan',
  'Fév',
  'Mar',
  'Avr',
  'Mai',
  'Juin',
  'Juil',
  'Août',
  'Sep',
  'Oct',
  'Nov',
  'Déc',
];

const STATUS_LABELS: Record<AppointmentStatus, { ar: string; fr: string }> = {
  pending: { ar: 'قيد المراجعة', fr: 'En attente' },
  confirmed: { ar: 'مؤكد', fr: 'Confirmé' },
  completed: { ar: 'مكتمل', fr: 'Terminé' },
  cancelled: { ar: 'ملغى', fr: 'Annulé' },
};

const COPY = {
  ar: {
    title: 'نظام حجز المواعيد المباشر',
    subtitle:
      'اختر اليوم والوقت المتاح مباشرة من جدول العيادة. يتم قفل الموعد فور الحجز لمنع التكرار، مع إمكانية متابعة أو إلغاء مواعيدك في أي وقت.',
    tabBook: 'حجز موعد جديد',
    tabMine: 'مواعيدي',
    adminPortalBtn: 'لوحة الطبيب',
    stepService: '01. اختر العلاج',
    stepDate: '02. اختر التاريخ',
    stepTime: '03. اختر التوقيت المتاح',
    stepDetails: '04. بيانات المريض وتأكيد الحجز',
    customDateLabel: 'تاريخ آخر',
    refreshSlots: 'تحديث الأوقات',
    loadingSlots: 'جارٍ فحص الأوقات المتاحة...',
    slotFree: 'متاح',
    slotBooked: 'محجوز',
    slotBlocked: 'مغلق',
    emergencyModeTitle: 'حالة طارئة (24/24 · 6/7)',
    emergencyModeDesc:
      'لحالات الألم الحاد أو التورم المفاجئ، لا يشترط اختيار توقيت عادي. أرسل الطلب فورًا واتصل على 0657 77 51 52.',
    nameLabel: 'الاسم الكامل',
    namePlaceholder: 'مثال: أمين معبد',
    phoneLabel: 'رقم الهاتف (الجزائر)',
    phonePlaceholder: '0657 77 51 52',
    notesLabel: 'ملاحظات أو وصف مختصر للحالة (اختياري)',
    notesPlaceholder: 'ألم منذ يومين، حساسية، أو استشارة تبييض...',
    signInPromptTitle: 'سجّل الدخول بحساب Google لتثبيت موعدك',
    signInPromptDesc:
      'لحماية خصوصية بياناتك ومنع الحجوزات الوهمية، يتم ربط موعدك بحسابك لمتابعة حالة التأكيد أو الإلغاء من أي جهاز.',
    signInBtn: 'تسجيل الدخول عبر Google',
    signedInAs: 'مسجّل الدخول باسم',
    signOutBtn: 'خروج',
    submitBtn: 'تأكيد وحجز الموعد',
    submittingBtn: 'جارٍ تثبيت الموعد...',
    selectTimeError: 'يرجى اختيار وقت متاح من الجدول.',
    nameError: 'يرجى إدخال الاسم الكامل (حرفين على الأقل).',
    phoneError: 'يرجى إدخال رقم هاتف جزائري صحيح يبدأ بـ 05 أو 06 أو 07.',
    slotTakenError: 'عذرًا، تم حجز هذا التوقيت للتو من مريض آخر. يرجى اختيار وقت متاح مختلف.',
    genericError: 'تعذر حفظ الموعد حاليًا. يرجى التحقق من الاتصال والمحاولة مجددًا.',
    receiptTitle: 'تم حجز موعدك بنجاح في النظام',
    receiptSubtitle:
      'حالة موعدك حاليًا «قيد المراجعة». يمكنك تأكيده سريعًا عبر واتساب أو الاتصال مباشرة بالعيادة.',
    refLabel: 'المرجع',
    serviceLabel: 'العلاج',
    dateLabel: 'التاريخ',
    timeLabel: 'التوقيت',
    whatsappCta: 'إرسال تأكيد عبر WhatsApp',
    callCta: 'اتصال مباشر',
    bookAnother: 'حجز موعد آخر',
    viewMyBookings: 'عرض مواعيدي',
    myBookingsEmpty: 'لا توجد مواعيد مسجلة على حسابك بعد.',
    myBookingsSignIn: 'سجّل الدخول عبر Google لعرض مواعيدك المحجوزة وإدارتها.',
    cancelBtn: 'إلغاء الموعد',
    cancelling: 'جارٍ الإلغاء...',
    cancelConfirmText: 'هل أنت متأكد من إلغاء هذا الموعد؟ سيصبح التوقيت متاحًا لمريض آخر.',
    confirmYes: 'نعم، إلغاء',
    confirmNo: 'تراجع',
    cancelledToast: 'تم إلغاء الموعد وإتاحة التوقيت من جديد.',
    clinicNoteLabel: 'ملاحظة العيادة',
    emergencyBadge: 'طوارئ 24/24',
    summaryNoTime: 'لم يُحدد وقت بعد',
    summaryEmergency: 'طوارئ فورية (24/24)',
    refreshMine: 'تحديث القائمة',
  },
  fr: {
    title: 'Système de réservation en ligne',
    subtitle:
      'Choisissez directement le jour et le créneau disponible au cabinet. Chaque créneau réservé est verrouillé automatiquement pour éviter tout doublon.',
    tabBook: 'Nouveau rendez-vous',
    tabMine: 'Mes rendez-vous',
    adminPortalBtn: 'Espace Clinique',
    stepService: '01. Choisissez le soin',
    stepDate: '02. Choisissez la date',
    stepTime: '03. Choisissez un créneau libre',
    stepDetails: '04. Vos coordonnées et confirmation',
    customDateLabel: 'Autre date',
    refreshSlots: 'Actualiser',
    loadingSlots: 'Vérification des disponibilités...',
    slotFree: 'Libre',
    slotBooked: 'Réservé',
    slotBlocked: 'Bloqué',
    emergencyModeTitle: 'Urgence dentaire (24/24 · 6/7)',
    emergencyModeDesc:
      'En cas de douleur aiguë ou gonflement, vous pouvez envoyer une demande prioritaire sans bloquer de créneau standard et appeler le 0657 77 51 52.',
    nameLabel: 'Nom complet',
    namePlaceholder: 'Ex. Amine Maabed',
    phoneLabel: 'Téléphone (Algérie)',
    phonePlaceholder: '0657 77 51 52',
    notesLabel: 'Précisions utiles (optionnel)',
    notesPlaceholder: 'Douleur depuis 2 jours, bilan ODF, blanchiment...',
    signInPromptTitle: 'Connectez-vous avec Google pour réserver',
    signInPromptDesc:
      'Pour protéger vos données et éviter les faux rendez-vous, chaque réservation est liée à votre compte afin de suivre son statut et annuler si besoin.',
    signInBtn: 'Continuer avec Google',
    signedInAs: 'Connecté en tant que',
    signOutBtn: 'Déconnexion',
    submitBtn: 'Confirmer le rendez-vous',
    submittingBtn: 'Réservation en cours...',
    selectTimeError: 'Veuillez sélectionner un créneau disponible.',
    nameError: 'Veuillez renseigner votre nom complet.',
    phoneError: 'Veuillez saisir un numéro algérien valide (05, 06 ou 07).',
    slotTakenError: 'Ce créneau vient d’être réservé par un autre patient. Choisissez-en un autre.',
    genericError: 'Impossible d’enregistrer le rendez-vous. Vérifiez votre connexion.',
    receiptTitle: 'Rendez-vous enregistré avec succès',
    receiptSubtitle:
      'Votre demande est « En attente » de validation. Confirmez-la en un clic sur WhatsApp ou par téléphone.',
    refLabel: 'Référence',
    serviceLabel: 'Soin',
    dateLabel: 'Date',
    timeLabel: 'Horaire',
    whatsappCta: 'Confirmer via WhatsApp',
    callCta: 'Appeler la clinique',
    bookAnother: 'Nouvelle réservation',
    viewMyBookings: 'Voir mes rendez-vous',
    myBookingsEmpty: 'Aucun rendez-vous enregistré sur votre compte.',
    myBookingsSignIn: 'Connectez-vous avec Google pour consulter et gérer vos rendez-vous.',
    cancelBtn: 'Annuler',
    cancelling: 'Annulation...',
    cancelConfirmText: 'Confirmer l’annulation ? Le créneau sera libéré immédiatement.',
    confirmYes: 'Oui, annuler',
    confirmNo: 'Retour',
    cancelledToast: 'Rendez-vous annulé et créneau libéré.',
    clinicNoteLabel: 'Note du cabinet',
    emergencyBadge: 'Urgence 24/24',
    summaryNoTime: 'Aucun créneau choisi',
    summaryEmergency: 'Urgence immédiate (24/24)',
    refreshMine: 'Actualiser',
  },
};

export function BookingSection({
  lang,
  user,
  authReady,
  isAdmin,
  preselectedServiceId,
  bookingTriggerVersion,
  onSignIn,
  onSignOut,
  onOpenAdmin,
  onShowToast,
}: BookingSectionProps) {
  const t = COPY[lang];
  const nextDays = useMemo(() => getNextDays(7), []);

  const [tab, setTab] = useState<'book' | 'mine'>('book');
  const [serviceId, setServiceId] = useState(preselectedServiceId || SERVICES[0].id);
  const [selectedDate, setSelectedDate] = useState(nextDays[0].iso);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [bookedSlots, setBookedSlots] = useState<Record<string, CloudBookedSlot>>({});
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<CloudAppointment | null>(null);

  const [myAppointments, setMyAppointments] = useState<CloudAppointment[]>([]);
  const [loadingMine, setLoadingMine] = useState(false);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const isEmergency = serviceId === 'urgences';

  useEffect(() => {
    if (preselectedServiceId) {
      setServiceId(preselectedServiceId);
      setTab('book');
      setReceipt(null);
      if (preselectedServiceId === 'urgences') {
        setSelectedTime('00:00');
      }
    }
  }, [preselectedServiceId, bookingTriggerVersion]);

  useEffect(() => {
    if (user?.displayName && !patientName) {
      setPatientName(user.displayName);
    }
  }, [user, patientName]);

  const loadSlots = useCallback(async (dateIso: string) => {
    setLoadingSlots(true);
    try {
      const map = await fetchBookedSlotsForDate(dateIso);
      setBookedSlots(map);
      setSelectedTime((prev) => (prev && map[prev] ? '' : prev));
    } catch {
      setBookedSlots({});
    } finally {
      setLoadingSlots(false);
    }
  }, []);

  useEffect(() => {
    void loadSlots(selectedDate);
  }, [selectedDate, loadSlots]);

  const loadMyAppointments = useCallback(async () => {
    if (!authReady || !user) {
      setMyAppointments([]);
      return;
    }
    setLoadingMine(true);
    try {
      const items = await fetchPatientAppointments(user.uid);
      setMyAppointments(items);
    } catch {
      setMyAppointments([]);
    } finally {
      setLoadingMine(false);
    }
  }, [authReady, user]);

  useEffect(() => {
    void loadMyAppointments();
  }, [loadMyAppointments]);

  const handleServiceChange = (id: string) => {
    setServiceId(id);
    setFormError(null);
    if (id === 'urgences') {
      setSelectedTime('00:00');
    } else if (selectedTime === '00:00') {
      setSelectedTime('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!user) {
      await onSignIn();
      return;
    }

    const trimmedName = patientName.trim();
    const digitsPhone = patientPhone.replace(/\D/g, '');

    if (trimmedName.length < VALIDATION.nameMin) {
      setFormError(t.nameError);
      return;
    }
    if (!VALIDATION.phonePattern.test(digitsPhone)) {
      setFormError(t.phoneError);
      return;
    }
    if (!isEmergency && !selectedTime) {
      setFormError(t.selectTimeError);
      return;
    }
    if (!isEmergency && bookedSlots[selectedTime]) {
      setFormError(t.slotTakenError);
      return;
    }

    const serviceObj = SERVICES.find((s) => s.id === serviceId) ?? SERVICES[0];

    setSubmitting(true);
    try {
      const created = await createAppointmentAtomic({
        user,
        patientName: trimmedName,
        patientPhone: digitsPhone,
        serviceId: serviceObj.id,
        serviceTitle: serviceObj.title[lang],
        date: selectedDate,
        time: isEmergency ? '00:00' : selectedTime,
        isEmergency,
        notes,
      });

      setReceipt(created);
      setNotes('');
      await Promise.all([loadSlots(selectedDate), loadMyAppointments()]);
      onShowToast(t.receiptTitle);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('permission') || msg.includes('already-exists')) {
        setFormError(t.slotTakenError);
        await loadSlots(selectedDate);
      } else {
        setFormError(t.genericError);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (appointment: CloudAppointment) => {
    setCancellingId(appointment.id);
    try {
      await cancelAppointmentAtomic(appointment);
      setConfirmCancelId(null);
      await Promise.all([loadMyAppointments(), loadSlots(selectedDate)]);
      onShowToast(t.cancelledToast);
    } catch {
      setFormError(t.genericError);
    } finally {
      setCancellingId(null);
    }
  };

  const buildWhatsAppLink = (appt: CloudAppointment): string => {
    const timeLabel = appt.isEmergency ? t.summaryEmergency : appt.time;
    const text =
      lang === 'ar'
        ? `مرحبًا Golden Dental Clinic، تم تسجيل موعدي عبر الموقع:\nالمرجع: ${appt.id}\nالاسم: ${appt.patientName}\nالهاتف: ${appt.patientPhone}\nالعلاج: ${appt.serviceTitle}\nالتاريخ: ${appt.date}\nالتوقيت: ${timeLabel}${appt.notes ? `\nملاحظات: ${appt.notes}` : ''}`
        : `Bonjour Golden Dental Clinic, voici ma réservation en ligne :\nRéf : ${appt.id}\nNom : ${appt.patientName}\nTél : ${appt.patientPhone}\nSoin : ${appt.serviceTitle}\nDate : ${appt.date}\nHoraire : ${timeLabel}${appt.notes ? `\nPrécisions : ${appt.notes}` : ''}`;
    return `https://wa.me/${CLINIC_INFO.primaryPhoneIntl.replace('+', '')}?text=${encodeURIComponent(text)}`;
  };

  const selectedServiceObj = SERVICES.find((s) => s.id === serviceId) ?? SERVICES[0];

  const renderStatusText = (status: AppointmentStatus) => {
    const label = STATUS_LABELS[status][lang];
    const toneClass =
      status === 'confirmed'
        ? 'text-emerald-700 dark:text-emerald-400'
        : status === 'cancelled'
          ? 'text-red-700 dark:text-red-400'
          : status === 'completed'
            ? 'text-[#57534E] dark:text-[#A39D8F]'
            : 'text-[#8E6B23] dark:text-[#DFC076]';
    return <span className={`font-semibold ${toneClass}`}>{label}</span>;
  };

  const activeCount = myAppointments.filter((a) => a.status === 'pending' || a.status === 'confirmed').length;

  return (
    <section
      id="booking"
      className="border-b border-black/[0.06] py-16 sm:py-24 dark:border-white/[0.07]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div data-reveal className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <h2
              className="font-display font-bold tracking-tight text-[#141311] dark:text-[#F5F2EB]"
              style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.75rem)' }}
            >
              {t.title}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#4E4A45] dark:text-[#C0BAAD]">
              {t.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="btn-luxe liquid-glass-gold inline-flex h-10 items-center gap-2 rounded-full px-4 text-xs font-semibold text-[#8E6B23] dark:text-[#DFC076]"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>{t.adminPortalBtn}</span>
              </button>
            )}

            <div className="liquid-glass-segment inline-flex rounded-2xl p-1">
              <button
                type="button"
                onClick={() => setTab('book')}
                className={`btn-luxe whitespace-nowrap shrink-0 rounded-xl px-4 py-2 text-xs font-semibold ${
                  tab === 'book'
                    ? 'liquid-glass-primary'
                    : 'text-[#57534E] hover:bg-white/50 hover:text-[#141311] dark:text-[#B0AA9D] dark:hover:bg-white/[0.08] dark:hover:text-[#F5F2EB]'
                }`}
              >
                {t.tabBook}
              </button>
              <button
                type="button"
                onClick={() => setTab('mine')}
                className={`btn-luxe whitespace-nowrap shrink-0 rounded-xl px-4 py-2 text-xs font-semibold ${
                  tab === 'mine'
                    ? 'liquid-glass-primary'
                    : 'text-[#57534E] hover:bg-white/50 hover:text-[#141311] dark:text-[#B0AA9D] dark:hover:bg-white/[0.08] dark:hover:text-[#F5F2EB]'
                }`}
              >
                {t.tabMine}
                {user && activeCount > 0 ? (
                  <span className="ms-1.5 tabular-nums opacity-85">({activeCount})</span>
                ) : null}
              </button>
            </div>
          </div>
        </div>

        {/* Tab 1: New Appointment Booking System */}
        {tab === 'book' && (
          <div key="bk-book" className="panel-enter mt-10 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* Left / Start Column: Service + Live Date + Time Slot Grid */}
            <div className="liquid-glass space-y-6 rounded-3xl p-6 sm:p-8 lg:col-span-7">
              {/* Step 1: Service */}
              <div>
                <h3 className="text-xs font-semibold text-[#8E6B23] dark:text-[#DFC076]">
                  {t.stepService}
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {SERVICES.map((s) => {
                    const active = serviceId === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => handleServiceChange(s.id)}
                        className={`btn-luxe flex flex-col items-start rounded-2xl px-4 py-3 text-start ${
                          active
                            ? 'liquid-glass-primary'
                            : 'liquid-glass-subtle text-[#141311] hover:border-[#A8822F]/50 dark:text-[#F5F2EB] dark:hover:border-[#DFC076]/40'
                        }`}
                      >
                        <span className="text-sm font-semibold">{s.title[lang]}</span>
                        <span
                          className={`mt-1 tabular-nums text-xs ${
                            active
                              ? 'text-[#FAF9F6]/80 dark:text-[#0A0A0B]/75'
                              : 'text-[#57534E] dark:text-[#A39D8F]'
                          }`}
                        >
                          {s.duration[lang]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Date */}
              <div className="border-t border-black/[0.08] pt-6 dark:border-white/[0.10]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-xs font-semibold text-[#8E6B23] dark:text-[#DFC076]">
                    {t.stepDate}
                  </h3>
                  <label className="flex items-center gap-2 text-xs text-[#57534E] dark:text-[#A39D8F]">
                    <span>{t.customDateLabel}</span>
                    <input
                      type="date"
                      min={getTodayIso()}
                      value={selectedDate}
                      onChange={(e) => {
                        if (e.target.value) setSelectedDate(e.target.value);
                      }}
                      className="liquid-glass-input h-8 rounded-xl px-2.5 tabular-nums text-xs text-[#141311] outline-none dark:text-[#F5F2EB]"
                    />
                  </label>
                </div>

                <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-7">
                  {nextDays.map((d) => {
                    const active = selectedDate === d.iso;
                    const wd = lang === 'ar' ? WEEKDAYS_AR[d.weekdayIndex] : WEEKDAYS_FR[d.weekdayIndex];
                    const mo = lang === 'ar' ? MONTHS_AR[d.monthIndex] : MONTHS_FR[d.monthIndex];
                    return (
                      <button
                        key={d.iso}
                        type="button"
                        onClick={() => setSelectedDate(d.iso)}
                        className={`btn-luxe flex flex-col items-center rounded-2xl px-2 py-2.5 ${
                          active
                            ? 'liquid-glass-gold text-[#141311] dark:text-[#F5F2EB]'
                            : 'liquid-glass-subtle text-[#57534E] hover:border-[#A8822F]/50 dark:text-[#B5B0A3]'
                        }`}
                      >
                        <span className="text-[11px] font-medium">{wd}</span>
                        <span className="mt-1 tabular-nums text-lg font-bold text-[#141311] dark:text-[#F5F2EB]">
                          {d.dayNum}
                        </span>
                        <span className="text-[10px]">{mo}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Live Time Slot Availability */}
              <div className="border-t border-black/[0.08] pt-6 dark:border-white/[0.10]">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-xs font-semibold text-[#8E6B23] dark:text-[#DFC076]">
                    {t.stepTime}
                  </h3>
                  {!isEmergency && (
                    <button
                      type="button"
                      onClick={() => void loadSlots(selectedDate)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E] transition-colors hover:text-[#141311] dark:text-[#A39D8F] dark:hover:text-[#F5F2EB]"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${loadingSlots ? 'animate-spin' : ''}`} />
                      <span>{t.refreshSlots}</span>
                    </button>
                  )}
                </div>

                {isEmergency ? (
                  <div className="mt-3 rounded-lg border border-[#C9A44C]/50 bg-[#F4E9CC]/35 p-4 dark:border-[#C9A44C]/40 dark:bg-[#1C170D]">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#8E6B23] dark:text-[#DFC076]">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      <span>{t.emergencyModeTitle}</span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#57534E] dark:text-[#C7C1B5]">
                      {t.emergencyModeDesc}
                    </p>
                  </div>
                ) : loadingSlots ? (
                  <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5" aria-label={t.loadingSlots}>
                    {Array.from({ length: 10 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="slot-skeleton h-[58px] rounded-lg border border-[#E4DED2]/70 bg-[#F2EFE9]/70 dark:border-[#24211B] dark:bg-[#17171B]"
                      />
                    ))}
                  </div>
                ) : (
                  <>
                    <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
                      {CLINIC_TIME_SLOTS.map((time) => {
                        const slotDoc = bookedSlots[time];
                        const isUnavailable = Boolean(slotDoc);
                        const isSelected = selectedTime === time && !isUnavailable;
                        const statusLabel = slotDoc
                          ? slotDoc.status === 'blocked'
                            ? t.slotBlocked
                            : t.slotBooked
                          : t.slotFree;

                        return (
                          <button
                            key={time}
                            type="button"
                            disabled={isUnavailable}
                            onClick={() => {
                              setSelectedTime(time);
                              setFormError(null);
                            }}
                            className={`btn-luxe flex flex-col items-center justify-center rounded-2xl px-2 py-2.5 ${
                              isUnavailable
                                ? 'cursor-not-allowed border border-black/[0.05] bg-black/[0.03] text-[#9C9587] dark:border-white/[0.05] dark:bg-white/[0.02] dark:text-[#5F5A50]'
                                : isSelected
                                  ? 'liquid-glass-primary'
                                  : 'liquid-glass-subtle text-[#141311] hover:border-[#A8822F]/60 dark:text-[#F5F2EB] dark:hover:border-[#DFC076]/60'
                            }`}
                          >
                            <span dir="ltr" className="tabular-nums text-sm font-semibold">
                              {time}
                            </span>
                            <span
                              className={`mt-0.5 text-[10px] font-medium ${
                                isSelected
                                  ? 'text-[#FAF9F6]/85 dark:text-[#0A0A0B]/75'
                                  : isUnavailable
                                    ? 'line-through'
                                    : 'text-[#8E6B23] dark:text-[#DFC076]'
                              }`}
                            >
                              {statusLabel}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Right / End Column: Patient Details & Confirmation / Receipt */}
            <div className="liquid-glass rounded-3xl p-6 sm:p-8 lg:col-span-5">
              {receipt ? (
                <div className="modal-surface-enter">
                  <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="h-5 w-5 shrink-0" />
                    <span>{t.receiptTitle}</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#4E4A45] dark:text-[#C0BAAD]">
                    {t.receiptSubtitle}
                  </p>

                  <dl className="liquid-glass-gold mt-5 space-y-2.5 rounded-2xl p-4 text-sm">
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#57534E] dark:text-[#A39D8F]">{t.refLabel}</dt>
                      <dd dir="ltr" className="tabular-nums font-bold text-[#8E6B23] dark:text-[#DFC076]">
                        {receipt.id}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#57534E] dark:text-[#A39D8F]">{t.serviceLabel}</dt>
                      <dd className="text-end font-semibold">{receipt.serviceTitle}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#57534E] dark:text-[#A39D8F]">{t.dateLabel}</dt>
                      <dd dir="ltr" className="tabular-nums font-semibold">
                        {receipt.date}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#57534E] dark:text-[#A39D8F]">{t.timeLabel}</dt>
                      <dd dir="ltr" className="tabular-nums font-semibold">
                        {receipt.isEmergency ? t.summaryEmergency : receipt.time}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-6 flex flex-col gap-2.5">
                    <a
                      href={buildWhatsAppLink(receipt)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-luxe btn-luxe-sheen liquid-glass-primary inline-flex h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>{t.whatsappCta}</span>
                    </a>
                    <a
                      href={`tel:${CLINIC_INFO.primaryPhoneRaw}`}
                      className="btn-luxe liquid-glass-btn inline-flex h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold text-[#141311] dark:text-[#F5F2EB]"
                    >
                      <PhoneCall className="h-4 w-4" />
                      <span dir="ltr">{CLINIC_INFO.primaryPhoneDisplay}</span>
                    </a>
                    <div className="mt-2 flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={() => setTab('mine')}
                        className="font-semibold text-[#8E6B23] hover:underline dark:text-[#DFC076]"
                      >
                        {t.viewMyBookings}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setReceipt(null);
                          setSelectedTime('');
                        }}
                        className="text-[#57534E] hover:text-[#141311] dark:text-[#A39D8F] dark:hover:text-[#F5F2EB]"
                      >
                        {t.bookAnother}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <div className="border-b border-[#E4DED2] pb-4 dark:border-[#24211B]">
                    <h3 className="text-xs font-semibold text-[#8E6B23] dark:text-[#DFC076]">
                      {t.stepDetails}
                    </h3>
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#57534E] dark:text-[#B5B0A3]">
                      <span className="font-semibold text-[#141311] dark:text-[#F5F2EB]">
                        {selectedServiceObj.title[lang]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span dir="ltr" className="tabular-nums">
                        {selectedDate}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-[#8E6B23] dark:text-[#DFC076]">
                        {isEmergency ? t.summaryEmergency : selectedTime || t.summaryNoTime}
                      </span>
                    </div>
                  </div>

                  {/* Signed-in account status strip */}
                  {!authReady ? (
                    <div className="flex items-center gap-2 py-2 text-xs text-[#57534E] dark:text-[#A39D8F]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>...</span>
                    </div>
                  ) : user ? (
                    <div className="liquid-glass-subtle flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-xs">
                      <div className="min-w-0">
                        <p className="text-[#57534E] dark:text-[#A39D8F]">{t.signedInAs}</p>
                        <p dir="ltr" className="truncate font-semibold text-[#141311] dark:text-[#F5F2EB]">
                          {user.email}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void onSignOut()}
                        className="shrink-0 font-semibold text-[#8E6B23] hover:underline dark:text-[#DFC076]"
                      >
                        {t.signOutBtn}
                      </button>
                    </div>
                  ) : (
                    <div className="liquid-glass-gold rounded-2xl p-4">
                      <p className="text-xs font-semibold text-[#141311] dark:text-[#F5F2EB]">
                        {t.signInPromptTitle}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#57534E] dark:text-[#C0BAAD]">
                        {t.signInPromptDesc}
                      </p>
                      <button
                        type="button"
                        onClick={() => void onSignIn()}
                        className="btn-luxe liquid-glass-btn mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full px-4 text-xs font-semibold text-[#141311] dark:text-[#F5F2EB]"
                      >
                        <LogIn className="h-3.5 w-3.5" />
                        <span>{t.signInBtn}</span>
                      </button>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="inline-booking-name"
                      className="block text-xs font-semibold text-[#57534E] dark:text-[#B5B0A3]"
                    >
                      {t.nameLabel}
                    </label>
                    <input
                      id="inline-booking-name"
                      type="text"
                      maxLength={VALIDATION.nameMax}
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      placeholder={t.namePlaceholder}
                      className="liquid-glass-input mt-1.5 h-11 w-full rounded-2xl px-4 text-sm text-[#141311] outline-none dark:text-[#F5F2EB]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inline-booking-phone"
                      className="block text-xs font-semibold text-[#57534E] dark:text-[#B5B0A3]"
                    >
                      {t.phoneLabel}
                    </label>
                    <input
                      id="inline-booking-phone"
                      type="tel"
                      dir="ltr"
                      maxLength={10}
                      value={patientPhone}
                      onChange={(e) => setPatientPhone(e.target.value)}
                      placeholder={t.phonePlaceholder}
                      className="liquid-glass-input mt-1.5 h-11 w-full rounded-2xl px-4 tabular-nums text-sm text-[#141311] outline-none dark:text-[#F5F2EB]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inline-booking-notes"
                      className="block text-xs font-semibold text-[#57534E] dark:text-[#B5B0A3]"
                    >
                      {t.notesLabel}
                    </label>
                    <textarea
                      id="inline-booking-notes"
                      rows={2}
                      maxLength={VALIDATION.notesMax}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={t.notesPlaceholder}
                      className="liquid-glass-input mt-1.5 w-full rounded-2xl px-4 py-2.5 text-sm text-[#141311] outline-none dark:text-[#F5F2EB]"
                    />
                  </div>

                  {formError && (
                    <p className="rounded-xl border border-red-400/40 bg-red-50/85 px-3 py-2 text-xs font-medium text-red-800 dark:border-red-500/35 dark:bg-red-950/50 dark:text-red-200">
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-luxe btn-luxe-sheen liquid-glass-primary inline-flex h-12 w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>{t.submittingBtn}</span>
                      </>
                    ) : (
                      <span>{user ? t.submitBtn : t.signInBtn}</span>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Patient's Live Firestore Appointments */}
        {tab === 'mine' && (
          <div key="bk-mine" className="panel-enter liquid-glass mt-8 rounded-3xl p-6 sm:p-8">
            {!user ? (
              <div className="py-10 text-center">
                <Calendar className="mx-auto h-8 w-8 text-[#8E6B23] dark:text-[#DFC076]" />
                <p className="mt-3 text-sm text-[#4E4A45] dark:text-[#C0BAAD]">
                  {t.myBookingsSignIn}
                </p>
                <button
                  type="button"
                  onClick={() => void onSignIn()}
                  className="btn-luxe btn-luxe-sheen liquid-glass-primary mt-5 inline-flex h-11 items-center gap-2 rounded-full px-6 text-sm font-semibold"
                >
                  <LogIn className="h-4 w-4" />
                  <span>{t.signInBtn}</span>
                </button>
              </div>
            ) : loadingMine ? (
              <div className="flex items-center justify-center gap-2 py-12 text-sm text-[#57534E] dark:text-[#A39D8F]">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>...</span>
              </div>
            ) : (
              <div>
                <div className="mb-5 flex items-center justify-between border-b border-black/[0.08] pb-4 dark:border-white/[0.10]">
                  <p dir="ltr" className="text-xs text-[#57534E] dark:text-[#A39D8F]">
                    {user.email}
                  </p>
                  <button
                    type="button"
                    onClick={() => void loadMyAppointments()}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8E6B23] hover:underline dark:text-[#DFC076]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>{t.refreshMine}</span>
                  </button>
                </div>

                {myAppointments.length === 0 ? (
                  <p className="py-10 text-center text-sm text-[#57534E] dark:text-[#A39D8F]">
                    {t.myBookingsEmpty}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {myAppointments.map((appt) => {
                      const canCancel = appt.status === 'pending' || appt.status === 'confirmed';
                      return (
                        <article
                          key={appt.id}
                          className="liquid-glass-subtle flex flex-col justify-between rounded-2xl p-5"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span dir="ltr" className="tabular-nums font-bold text-[#8E6B23] dark:text-[#DFC076]">
                                {appt.id}
                              </span>
                              {renderStatusText(appt.status)}
                            </div>

                            <h4 className="mt-2.5 text-base font-bold text-[#141311] dark:text-[#F5F2EB]">
                              {appt.serviceTitle}
                            </h4>

                            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#57534E] dark:text-[#B5B0A3]">
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Calendar className="h-3.5 w-3.5" />
                                <span dir="ltr">{appt.date}</span>
                              </span>
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Clock className="h-3.5 w-3.5" />
                                <span>{appt.isEmergency ? t.emergencyBadge : appt.time}</span>
                              </span>
                            </div>

                            {appt.clinicNote && (
                              <div className="mt-3 rounded-md border border-[#C9A44C]/35 bg-[#F4E9CC]/30 p-2.5 text-xs text-[#141311] dark:bg-[#221D12] dark:text-[#F5F2EB]">
                                <span className="font-semibold text-[#8E6B23] dark:text-[#DFC076]">
                                  {t.clinicNoteLabel}:{' '}
                                </span>
                                {appt.clinicNote}
                              </div>
                            )}
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4DED2] pt-3.5 text-xs dark:border-[#24211B]">
                            <a
                              href={buildWhatsAppLink(appt)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 font-semibold text-[#8E6B23] hover:underline dark:text-[#DFC076]"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              <span>WhatsApp</span>
                            </a>

                            {canCancel &&
                              (confirmCancelId === appt.id ? (
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={cancellingId === appt.id}
                                    onClick={() => void handleCancel(appt)}
                                    className="font-semibold text-red-700 hover:underline dark:text-red-400"
                                  >
                                    {cancellingId === appt.id ? t.cancelling : t.confirmYes}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmCancelId(null)}
                                    className="text-[#57534E] dark:text-[#A39D8F]"
                                  >
                                    {t.confirmNo}
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmCancelId(appt.id)}
                                  className="inline-flex items-center gap-1 text-[#57534E] hover:text-red-700 dark:text-[#A39D8F] dark:hover:text-red-400"
                                >
                                  <XCircle className="h-3.5 w-3.5" />
                                  <span>{t.cancelBtn}</span>
                                </button>
                              ))}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
