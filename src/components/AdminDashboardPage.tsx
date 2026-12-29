import {
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  type User,
} from 'firebase/auth';
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  Calendar,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  MailCheck,
  Menu,
  MessageCircle,
  Moon,
  Pencil,
  PhoneCall,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sun,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  CLINIC_TIME_SLOTS,
  EMERGENCY_FALLBACK_TIME,
  adminBlockSlot,
  adminDeleteAppointment,
  adminRescheduleAppointment,
  adminUnblockSlot,
  adminUpdateAppointment,
  getTodayIso,
  subscribeAllAppointmentsForAdmin,
  subscribeBookedSlotsForDate,
  type AppointmentStatus,
  type CloudAppointment,
  type CloudBookedSlot,
} from '../lib/bookingService';
import { auth } from '../lib/firebase';
import { CLINIC_INFO } from '../data/content';
import { handleSpotlightMove } from '../hooks/useMotion';
import type { Theme } from '../types';
import { BrandMark } from './BrandMark';

interface AdminDashboardPageProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  checkingAdmin: boolean;
  theme: Theme;
  onToggleTheme: () => void;
  onGoogleSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onRefreshAdminStatus: () => Promise<void>;
  onBackToSite: () => void;
  onShowToast: (msg: string) => void;
}

type DashboardTab = 'bookings' | 'slots';
type StatusFilter = 'all' | AppointmentStatus;
type DateScope = 'all' | 'today' | 'upcoming' | 'emergency';

const STATUS_META: Record<
  AppointmentStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  pending: {
    label: 'قيد الانتظار',
    badgeClass:
      'border-[#C9A44C]/40 bg-[#F4E9CC]/50 text-[#8E6B23] dark:border-[#DFC076]/40 dark:bg-[#241E11] dark:text-[#DFC076]',
    dotClass: 'bg-[#C9A44C] dark:bg-[#DFC076]',
  },
  confirmed: {
    label: 'مؤكد',
    badgeClass:
      'border-emerald-600/30 bg-emerald-50 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-950/40 dark:text-emerald-300',
    dotClass: 'bg-emerald-600 dark:bg-emerald-400',
  },
  completed: {
    label: 'مكتمل',
    badgeClass:
      'border-[#CFC7B5] bg-[#F2EFE9] text-[#57534E] dark:border-[#322E26] dark:bg-[#1C1B19] dark:text-[#B5B0A3]',
    dotClass: 'bg-[#78716C] dark:bg-[#A39D8F]',
  },
  cancelled: {
    label: 'ملغى / مرفوض',
    badgeClass:
      'border-rose-500/30 bg-rose-50 text-rose-800 dark:border-rose-400/30 dark:bg-rose-950/40 dark:text-rose-300',
    dotClass: 'bg-rose-600 dark:bg-rose-400',
  },
};

function mapAuthErrorToArabic(code: string): string {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
    case 'auth/invalid-email':
      return 'يرجى إدخال بريد إلكتروني صحيح.';
    case 'auth/too-many-requests':
      return 'تم تجاوز عدد المحاولات المسموح به مؤقتًا. يرجى الانتظار قليلًا ثم المحاولة مجددًا.';
    case 'auth/operation-not-allowed':
    case 'auth/configuration-not-found':
      return 'تسجيل الدخول بالبريد الإلكتروني وكلمة المرور غير مفعّل بعد في Firebase Console (Authentication → Sign-in method → Email/Password). يمكنك حاليًا الدخول عبر حساب Google.';
    case 'auth/popup-blocked':
      return 'تم حظر نافذة تسجيل الدخول المنبثقة. يرجى السماح بالنوافذ المنبثقة لهذا الموقع ثم المحاولة مجددًا.';
    case 'auth/popup-closed-by-user':
      return 'تم إغلاق نافذة تسجيل الدخول قبل إتمام العملية.';
    case 'auth/unauthorized-domain':
      return 'هذا النطاق غير مضاف في Authorized domains داخل Firebase Console → Authentication → Settings.';
    case 'auth/network-request-failed':
      return 'تعذر الاتصال بالشبكة. تحقق من اتصال الإنترنت وأعد المحاولة.';
    default:
      return 'تعذر تسجيل الدخول. يرجى التحقق من البيانات أو المحاولة عبر Google.';
  }
}

export function AdminDashboardPage({
  user,
  authReady,
  isAdmin,
  checkingAdmin,
  theme,
  onToggleTheme,
  onGoogleSignIn,
  onSignOut,
  onRefreshAdminStatus,
  onBackToSite,
  onShowToast,
}: AdminDashboardPageProps) {
  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);

  // Dashboard state
  const [tab, setTab] = useState<DashboardTab>('bookings');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [appointments, setAppointments] = useState<CloudAppointment[]>([]);
  const [loadingAppts, setLoadingAppts] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [dateScope, setDateScope] = useState<DateScope>('all');
  const [customDate, setCustomDate] = useState('');

  // Confirmations
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Edit / Reschedule modal state
  const [editingAppt, setEditingAppt] = useState<CloudAppointment | null>(null);
  const [editDate, setEditDate] = useState('');
  const [editTime, setEditTime] = useState('');
  const [editStatus, setEditStatus] = useState<AppointmentStatus>('pending');
  const [editNote, setEditNote] = useState('');
  const [editSlotsMap, setEditSlotsMap] = useState<Record<string, CloudBookedSlot>>({});
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  // Blocked slots tab state
  const [slotDate, setSlotDate] = useState(getTodayIso());
  const [slotsMap, setSlotsMap] = useState<Record<string, CloudBookedSlot>>({});
  const [slotsLoading, setSlotsLoading] = useState(false);

  const todayIso = getTodayIso();

  // Enforce Arabic RTL while inside the admin console
  useEffect(() => {
    const prevDir = document.documentElement.dir;
    const prevLang = document.documentElement.lang;
    const prevTitle = document.title;
    document.documentElement.dir = 'rtl';
    document.documentElement.lang = 'ar';
    document.title = 'لوحة الإدارة — Golden Dental Clinic';
    return () => {
      document.documentElement.dir = prevDir;
      document.documentElement.lang = prevLang;
      document.title = prevTitle;
    };
  }, []);

  // Real-time Firestore listener — strictly gated behind verified admin auth
  useEffect(() => {
    if (!authReady || !user || !isAdmin) {
      setAppointments([]);
      setLoadingAppts(false);
      return;
    }

    setLoadingAppts(true);
    setDbError(null);

    const unsubscribe = subscribeAllAppointmentsForAdmin(
      (items) => {
        setAppointments(items);
        setLoadingAppts(false);
        setDbError(null);
      },
      () => {
        setLoadingAppts(false);
        setDbError('تعذر مزامنة الحجوزات من قاعدة البيانات. يرجى التحقق من الصلاحيات وإعادة المحاولة.');
      }
    );

    return unsubscribe;
  }, [authReady, user, isAdmin]);

  // Real-time slot availability for Blocked Slots tab
  useEffect(() => {
    if (!authReady || !user || !isAdmin || tab !== 'slots') return;
    setSlotsLoading(true);
    const unsub = subscribeBookedSlotsForDate(
      slotDate,
      (map) => {
        setSlotsMap(map);
        setSlotsLoading(false);
      },
      () => setSlotsLoading(false)
    );
    return unsub;
  }, [authReady, user, isAdmin, tab, slotDate]);

  // Real-time slot availability inside Reschedule modal
  useEffect(() => {
    if (!editingAppt || !editDate) return;
    const unsub = subscribeBookedSlotsForDate(
      editDate,
      (map) => setEditSlotsMap(map),
      () => setEditSlotsMap({})
    );
    return unsub;
  }, [editingAppt, editDate]);

  const handleEmailLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setResetMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setAuthError('يرجى إدخال بريد إلكتروني صحيح.');
      return;
    }
    if (password.length < 6) {
      setAuthError('يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.');
      return;
    }

    setAuthBusy(true);
    try {
      await signInWithEmailAndPassword(auth, trimmedEmail, password);
      setPassword('');
    } catch (error) {
      const code = (error as { code?: string })?.code ?? '';
      setAuthError(mapAuthErrorToArabic(code));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleResetPassword = async () => {
    setAuthError(null);
    setResetMessage(null);
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setAuthError('أدخل بريدك الإلكتروني أولًا لإرسال رابط إعادة تعيين كلمة المرور.');
      return;
    }
    setAuthBusy(true);
    try {
      await sendPasswordResetEmail(auth, trimmedEmail);
      setResetMessage('تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني.');
    } catch (error) {
      const code = (error as { code?: string })?.code ?? '';
      setAuthError(mapAuthErrorToArabic(code));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSendVerification = async () => {
    if (!user) return;
    setAuthBusy(true);
    try {
      await sendEmailVerification(user);
      setVerificationSent(true);
      onShowToast('تم إرسال رابط التحقق إلى بريدك الإلكتروني.');
    } catch {
      setAuthError('تعذر إرسال رابط التحقق حاليًا. حاول بعد دقيقة.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleRecheckVerification = async () => {
    if (!user) return;
    setAuthBusy(true);
    try {
      await user.reload();
      await user.getIdToken(true);
      await onRefreshAdminStatus();
    } finally {
      setAuthBusy(false);
    }
  };

  // KPI metrics (live)
  const kpis = useMemo(() => {
    const total = appointments.length;
    const pending = appointments.filter((a) => a.status === 'pending').length;
    const confirmed = appointments.filter((a) => a.status === 'confirmed').length;
    const cancelled = appointments.filter((a) => a.status === 'cancelled').length;
    const completed = appointments.filter((a) => a.status === 'completed').length;
    const today = appointments.filter((a) => a.date === todayIso && a.status !== 'cancelled').length;
    return { total, pending, confirmed, cancelled, completed, today };
  }, [appointments, todayIso]);

  // Filtered appointments
  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return appointments.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (customDate && a.date !== customDate) return false;
      if (!customDate) {
        if (dateScope === 'today' && a.date !== todayIso) return false;
        if (dateScope === 'upcoming' && a.date < todayIso) return false;
        if (dateScope === 'emergency' && !a.isEmergency) return false;
      }
      if (!q) return true;
      return (
        a.patientName.toLowerCase().includes(q) ||
        a.patientPhone.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q) ||
        a.serviceTitle.toLowerCase().includes(q)
      );
    });
  }, [appointments, statusFilter, dateScope, customDate, searchQuery, todayIso]);

  const handleQuickStatus = async (appt: CloudAppointment, status: AppointmentStatus) => {
    setBusyId(appt.id);
    try {
      await adminUpdateAppointment(appt, status, appt.clinicNote);
      setConfirmCancelId(null);
      onShowToast(
        status === 'confirmed'
          ? 'تم تأكيد الموعد بنجاح.'
          : status === 'cancelled'
            ? 'تم إلغاء الموعد وإتاحة التوقيت مجددًا.'
            : 'تم تحديث حالة الموعد.'
      );
    } catch {
      onShowToast('تعذر تحديث حالة الموعد. يرجى إعادة المحاولة.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteAppt = async (appt: CloudAppointment) => {
    setBusyId(appt.id);
    try {
      await adminDeleteAppointment(appt);
      setConfirmDeleteId(null);
      onShowToast('تم حذف سجل الحجز نهائيًا.');
    } catch {
      onShowToast('تعذر حذف سجل الحجز.');
    } finally {
      setBusyId(null);
    }
  };

  const openEditModal = (appt: CloudAppointment) => {
    setEditingAppt(appt);
    setEditDate(appt.date);
    setEditTime(appt.time);
    setEditStatus(appt.status);
    setEditNote(appt.clinicNote);
    setEditError(null);
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingAppt) return;
    setEditError(null);

    if (!editDate) {
      setEditError('يرجى اختيار تاريخ صحيح.');
      return;
    }

    const chosenSlot = editSlotsMap[editTime];
    const isOwnSlot = editDate === editingAppt.date && editTime === editingAppt.time;
    const isEmergencyTime = editTime === EMERGENCY_FALLBACK_TIME && editingAppt.isEmergency;

    if (!isEmergencyTime && !isOwnSlot && editStatus !== 'cancelled' && chosenSlot) {
      setEditError('هذا التوقيت محجوز أو مغلق بالفعل. يرجى اختيار وقت آخر.');
      return;
    }

    setSavingEdit(true);
    try {
      await adminRescheduleAppointment(editingAppt, editDate, editTime, editStatus, editNote);
      setEditingAppt(null);
      onShowToast('تم حفظ تعديلات الموعد بنجاح.');
    } catch {
      setEditError('تعذر حفظ التعديلات. يرجى التأكد من التوقيت وإعادة المحاولة.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleSlot = async (time: string) => {
    const existing = slotsMap[time];
    if (existing && existing.status === 'booked') return;
    setBusyId(time);
    try {
      if (existing && existing.status === 'blocked') {
        await adminUnblockSlot(slotDate, time);
        onShowToast(`تم فتح التوقيت ${time} للحجز.`);
      } else {
        await adminBlockSlot(slotDate, time);
        onShowToast(`تم إغلاق التوقيت ${time}.`);
      }
    } catch {
      onShowToast('تعذر تحديث حالة التوقيت.');
    } finally {
      setBusyId(null);
    }
  };

  const buildWhatsAppLink = (appt: CloudAppointment): string => {
    const timeLabel = appt.isEmergency ? 'طوارئ 24/24' : appt.time;
    const statusText = STATUS_META[appt.status].label;
    const msg = `مرحبًا ${appt.patientName}، نتواصل معك من عيادة Golden Dental Clinic بخصوص موعدك (${appt.id}):\nالعلاج: ${appt.serviceTitle}\nالتاريخ: ${appt.date}\nالتوقيت: ${timeLabel}\nالحالة: ${statusText}`;
    return `https://wa.me/213${appt.patientPhone.slice(1)}?text=${encodeURIComponent(msg)}`;
  };

  // ---------------------------------------------------------------------------
  // 1. Auth Loading Gate
  // ---------------------------------------------------------------------------
  if (!authReady || checkingAdmin) {
    return (
      <div
        dir="rtl"
        className="liquid-ambient-bg flex min-h-screen flex-col items-center justify-center text-[#141311] dark:text-[#F5F2EB]"
      >
        <div className="liquid-glass flex flex-col items-center rounded-3xl px-8 py-7">
          <Loader2 className="h-7 w-7 animate-spin text-[#C9A44C]" />
          <p className="mt-3 text-xs font-medium text-[#57534E] dark:text-[#A39D8F]">
            جاري التحقق من الجلسة الآمنة...
          </p>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 2. Secure Admin Login Page (Signed Out)
  // ---------------------------------------------------------------------------
  if (!user) {
    return (
      <div
        dir="rtl"
        className="liquid-ambient-bg relative flex min-h-screen flex-col items-center justify-center px-4 py-12 text-[#141311] dark:text-[#F5F2EB]"
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.032] dark:opacity-[0.055]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #A8822F 1px, transparent 1px), linear-gradient(to bottom, #A8822F 1px, transparent 1px)',
            backgroundSize: '64px 64px',
          }}
          aria-hidden="true"
        />

        <div className="liquid-glass-strong relative w-full max-w-md overflow-hidden rounded-3xl p-7 sm:p-9">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <BrandMark className="h-9 w-9" />
              <div>
                <p dir="ltr" className="font-brand text-lg font-bold leading-none text-[#141311] dark:text-[#DFC076]">
                  {CLINIC_INFO.brandName}
                </p>
                <p className="mt-1 text-[11px] font-medium text-[#8E6B23] dark:text-[#B5AEA0]">
                  بوابة الإدارة الآمنة
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="تبديل المظهر"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E4DED2] text-[#57534E] hover:text-[#141311] dark:border-[#2C2821] dark:text-[#A39D8F] dark:hover:text-[#F5F2EB]"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>

          <div className="mt-7">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8E6B23] dark:text-[#DFC076]">
              <Lock className="h-3.5 w-3.5" />
              <span>دخول المسؤولين المصرّح لهم فقط</span>
            </div>
            <h1 className="font-display mt-2 text-2xl font-bold sm:text-3xl">تسجيل دخول الإدارة</h1>
            <p className="mt-1.5 text-xs leading-relaxed text-[#57534E] dark:text-[#A39D8F]">
              سجّل الدخول بحساب Google الرسمي المعتمد لمالك العيادة للوصول الآمن إلى إدارة الحجوزات. تُفحص الصلاحيات مباشرةً عبر قواعد أمان Firebase.
            </p>
          </div>

          <button
            type="button"
            disabled={authBusy}
            onClick={() => {
              setAuthError(null);
              setResetMessage(null);
              setAuthBusy(true);
              void Promise.resolve(onGoogleSignIn())
                .catch((error: unknown) => {
                  const code = (error as { code?: string })?.code ?? '';
                  setAuthError(mapAuthErrorToArabic(code));
                })
                .finally(() => {
                  setAuthBusy(false);
                });
            }}
            className="btn-luxe btn-luxe-sheen liquid-glass-primary mt-6 inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-full px-4 text-sm font-semibold disabled:opacity-60"
          >
            {authBusy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3c-1.07.72-2.45 1.15-4.05 1.15-3.12 0-5.76-2.11-6.7-4.95H1.29v3.1A12 12 0 0 0 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.3 14.29a7.22 7.22 0 0 1 0-4.58v-3.1H1.29a12 12 0 0 0 0 10.78l4.01-3.1Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.76c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.61l4.01 3.1C6.24 6.87 8.88 4.76 12 4.76Z"
                />
              </svg>
            )}
            <span>المتابعة بحساب Google الرسمي</span>
          </button>

          {authError && (
            <div
              role="alert"
              className="mt-4 rounded-2xl border border-rose-500/35 bg-rose-50/85 px-3.5 py-2.5 text-xs leading-relaxed text-rose-800 dark:border-rose-400/30 dark:bg-rose-950/45 dark:text-rose-200"
            >
              {authError}
            </div>
          )}

          <div className="my-5 flex items-center gap-3 text-[11px] text-[#78716C] dark:text-[#8F897B]">
            <span className="h-px flex-1 bg-black/10 dark:bg-white/10" />
            <span>أو بالبريد الإلكتروني وكلمة المرور</span>
            <span className="h-px flex-1 bg-black/10 dark:bg-white/10" />
          </div>

          <form onSubmit={(e) => void handleEmailLogin(e)} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-[#141311] dark:text-[#E6E1D6]">
                البريد الإلكتروني
              </label>
              <input
                id="admin-email"
                type="email"
                dir="ltr"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@clinic.com"
                className="liquid-glass-input mt-1.5 h-11 w-full rounded-2xl px-4 text-sm outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="admin-password" className="block text-xs font-semibold text-[#141311] dark:text-[#E6E1D6]">
                  كلمة المرور
                </label>
                <button
                  type="button"
                  onClick={() => void handleResetPassword()}
                  disabled={authBusy}
                  className="text-[11px] font-medium text-[#8E6B23] hover:underline disabled:opacity-50 dark:text-[#DFC076]"
                >
                  نسيت كلمة المرور؟
                </button>
              </div>
              <div dir="ltr" className="relative mt-1.5">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="liquid-glass-input h-11 w-full rounded-2xl pl-4 pr-10 text-sm outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#141311] dark:text-[#A39D8F] dark:hover:text-[#F5F2EB]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {resetMessage && (
              <div className="rounded-2xl border border-emerald-600/30 bg-emerald-50/85 px-3.5 py-2.5 text-xs leading-relaxed text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-950/45 dark:text-emerald-200">
                {resetMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="btn-luxe liquid-glass-btn inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-4 text-xs font-semibold text-[#141311] disabled:opacity-60 dark:text-[#F5F2EB]"
            >
              {authBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
              <span>تسجيل الدخول بالبريد الإلكتروني</span>
            </button>
          </form>

          <button
            type="button"
            onClick={onBackToSite}
            className="mt-6 inline-flex w-full items-center justify-center gap-1.5 text-xs font-medium text-[#57534E] hover:text-[#8E6B23] dark:text-[#A39D8F] dark:hover:text-[#DFC076]"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>العودة إلى الموقع الرئيسي</span>
          </button>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 3. Email Verification Required Gate
  // ---------------------------------------------------------------------------
  if (!user.emailVerified) {
    return (
      <div
        dir="rtl"
        className="liquid-ambient-bg flex min-h-screen items-center justify-center px-4 py-12 text-[#141311] dark:text-[#F5F2EB]"
      >
        <div className="liquid-glass-strong w-full max-w-md rounded-3xl p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F4E9CC] text-[#8E6B23] dark:bg-[#221D12] dark:text-[#DFC076]">
            <MailCheck className="h-6 w-6" />
          </div>
          <h1 className="font-display mt-4 text-2xl font-bold">تأكيد البريد الإلكتروني مطلوب</h1>
          <p className="mt-2 text-xs leading-relaxed text-[#57534E] dark:text-[#A39D8F]">
            لحماية بيانات المرضى، يتطلب الوصول إلى لوحة الإدارة تأكيد بريدك الإلكتروني:
            <br />
            <span dir="ltr" className="mt-1 inline-block font-semibold text-[#141311] dark:text-[#F5F2EB]">
              {user.email}
            </span>
          </p>

          {authError && (
            <p className="mt-4 rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
              {authError}
            </p>
          )}
          {verificationSent && (
            <p className="mt-4 rounded-lg bg-emerald-50 p-2.5 text-xs text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
              تم إرسال رابط التحقق. افتح بريدك ثم اضغط «تحققت من بريدي».
            </p>
          )}

          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              disabled={authBusy}
              onClick={() => void handleSendVerification()}
              className="btn-luxe h-11 w-full rounded-lg bg-[#141311] text-xs font-semibold text-[#FAF9F6] hover:bg-[#8E6B23] disabled:opacity-60 dark:bg-[#C9A44C] dark:text-[#0A0A0B]"
            >
              إرسال رابط التحقق
            </button>
            <button
              type="button"
              disabled={authBusy}
              onClick={() => void handleRecheckVerification()}
              className="btn-luxe h-11 w-full rounded-lg border border-[#D4CCB8] text-xs font-semibold hover:border-[#A8822F] dark:border-[#2C2821]"
            >
              تحققت من بريدي، أعد الفحص
            </button>
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#57534E] hover:text-rose-600 dark:text-[#A39D8F]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>تسجيل الخروج</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 4. Unauthorized Account Gate
  // ---------------------------------------------------------------------------
  if (!isAdmin) {
    return (
      <div
        dir="rtl"
        className="liquid-ambient-bg flex min-h-screen items-center justify-center px-4 py-12 text-[#141311] dark:text-[#F5F2EB]"
      >
        <div className="liquid-glass-strong w-full max-w-md rounded-3xl p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-400">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="font-display mt-4 text-2xl font-bold">غير مصرح بالوصول</h1>
          <p className="mt-2 text-xs leading-relaxed text-[#57534E] dark:text-[#A39D8F]">
            الحساب الحالي لا يملك صلاحيات إدارة عيادة Golden Dental Clinic:
            <br />
            <span dir="ltr" className="mt-1 inline-block font-semibold text-[#141311] dark:text-[#F5F2EB]">
              {user.email}
            </span>
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="btn-luxe inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#141311] text-xs font-semibold text-[#FAF9F6] dark:bg-[#C9A44C] dark:text-[#0A0A0B]"
            >
              <LogOut className="h-4 w-4" />
              <span>تسجيل الخروج والدخول بحساب آخر</span>
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="btn-luxe inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#D4CCB8] text-xs font-semibold dark:border-[#2C2821]"
            >
              <ArrowRight className="h-4 w-4" />
              <span>العودة إلى الموقع الرئيسي</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 5. Authorized Real-Time Admin Dashboard
  // ---------------------------------------------------------------------------
  return (
    <div
      dir="rtl"
      className="relative flex min-h-screen text-[#141311] dark:text-[#F5F2EB]"
    >
      <div className="liquid-ambient-bg pointer-events-none fixed inset-0 -z-10" aria-hidden="true" />

      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/45 backdrop-blur-[4px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Liquid Glass Sidebar */}
      <aside
        className={`liquid-glass fixed inset-y-0 start-0 z-50 flex w-64 flex-col justify-between rounded-none border-y-0 border-s-0 p-5 transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div className="flex items-center justify-between border-b border-black/[0.08] pb-5 dark:border-white/[0.10]">
            <div className="flex items-center gap-2.5">
              <BrandMark className="h-8 w-8 shrink-0" />
              <div>
                <p dir="ltr" className="font-brand text-base font-bold leading-none text-[#141311] dark:text-[#DFC076]">
                  Golden Dental
                </p>
                <p className="mt-1 text-[10px] font-medium text-[#8E6B23] dark:text-[#A39D8F]">
                  لوحة تحكم العيادة
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4DED2] lg:hidden dark:border-[#2C2821]"
              aria-label="إغلاق القائمة"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="mt-6 space-y-1.5" aria-label="أقسام الإدارة">
            <button
              type="button"
              onClick={() => {
                setTab('bookings');
                setSidebarOpen(false);
              }}
              className={`btn-luxe flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-semibold ${
                tab === 'bookings'
                  ? 'liquid-glass-primary'
                  : 'text-[#57534E] hover:bg-black/[0.04] dark:text-[#B5B0A3] dark:hover:bg-white/[0.06]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Calendar className="h-4 w-4" />
                <span>إدارة الحجوزات</span>
              </span>
              {kpis.pending > 0 && (
                <span
                  className={`tabular-nums rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    tab === 'bookings'
                      ? 'bg-[#C9A44C] text-[#0A0A0B] dark:bg-[#0A0A0B] dark:text-[#DFC076]'
                      : 'bg-[#F4E9CC] text-[#8E6B23] dark:bg-[#241E11] dark:text-[#DFC076]'
                  }`}
                >
                  {kpis.pending}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setTab('slots');
                setSidebarOpen(false);
              }}
              className={`btn-luxe flex w-full items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm font-semibold ${
                tab === 'slots'
                  ? 'liquid-glass-primary'
                  : 'text-[#57534E] hover:bg-black/[0.04] dark:text-[#B5B0A3] dark:hover:bg-white/[0.06]'
              }`}
            >
              <CalendarClock className="h-4 w-4" />
              <span>الأوقات المغلقة</span>
            </button>
          </nav>
        </div>

        <div className="space-y-3 border-t border-[#E4DED2] pt-4 dark:border-[#24211B]">
          <div className="rounded-lg bg-[#F2EFE9]/70 px-3 py-2.5 dark:bg-[#151519]">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8E6B23] dark:text-[#DFC076]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>مشرف العيادة</span>
            </p>
            <p dir="ltr" className="mt-1 truncate text-right text-[11px] text-[#57534E] dark:text-[#A39D8F]">
              {user.email}
            </p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              className="btn-luxe flex h-9 flex-1 items-center justify-center gap-1.5 rounded-md border border-[#E4DED2] text-xs font-semibold hover:border-[#A8822F] dark:border-[#2C2821]"
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span>{theme === 'dark' ? 'فاتح' : 'داكن'}</span>
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="btn-luxe flex h-9 flex-1 items-center justify-center gap-1.5 rounded-md border border-[#E4DED2] text-xs font-semibold hover:border-[#A8822F] dark:border-[#2C2821]"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              <span>الموقع</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => void onSignOut()}
            className="btn-luxe flex h-9 w-full items-center justify-center gap-2 rounded-md border border-rose-500/35 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Floating Liquid Glass Topbar */}
        <header className="sticky top-0 z-30 px-4 pt-3 sm:px-8">
          <div className="liquid-glass-nav flex h-15 items-center justify-between rounded-2xl px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="liquid-glass-btn inline-flex h-9 w-9 items-center justify-center rounded-full lg:hidden"
                aria-label="فتح القائمة"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div>
                <h1 className="font-display text-xl font-bold leading-none sm:text-2xl">
                  {tab === 'bookings' ? 'إدارة طلبات المواعيد' : 'إدارة الأوقات المغلقة'}
                </h1>
                <p dir="ltr" className="mt-1 hidden text-[11px] text-[#57534E] sm:block dark:text-[#A39D8F]">
                  {todayIso}
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-600/25 bg-emerald-50/80 px-3 py-1.5 text-[11px] font-semibold text-emerald-800 backdrop-blur-md dark:border-emerald-400/25 dark:bg-emerald-950/45 dark:text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
              <span>متزامن مباشرةً</span>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-8">
          {/* KPI Summary Row */}
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <div
              onMouseMove={handleSpotlightMove}
              className="liquid-glass spotlight-card rounded-2xl p-4 transition-transform duration-300 hover:-translate-y-0.5"
            >
              <dt className="text-xs text-[#57534E] dark:text-[#A39D8F]">إجمالي الحجوزات</dt>
              <dd className="mt-2 tabular-nums text-2xl font-bold">{kpis.total}</dd>
            </div>
            <div
              onMouseMove={handleSpotlightMove}
              className="liquid-glass-gold spotlight-card rounded-2xl p-4 transition-transform duration-300 hover:-translate-y-0.5"
            >
              <dt className="text-xs font-medium text-[#8E6B23] dark:text-[#DFC076]">قيد الانتظار</dt>
              <dd className="mt-2 tabular-nums text-2xl font-bold text-[#8E6B23] dark:text-[#DFC076]">
                {kpis.pending}
              </dd>
            </div>
            <div
              onMouseMove={handleSpotlightMove}
              className="liquid-glass spotlight-card rounded-2xl border-emerald-600/25 p-4 transition-transform duration-300 hover:-translate-y-0.5 dark:border-emerald-400/25"
            >
              <dt className="text-xs font-medium text-emerald-800 dark:text-emerald-300">مؤكدة</dt>
              <dd className="mt-2 tabular-nums text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                {kpis.confirmed}
              </dd>
            </div>
            <div
              onMouseMove={handleSpotlightMove}
              className="liquid-glass spotlight-card rounded-2xl border-rose-500/25 p-4 transition-transform duration-300 hover:-translate-y-0.5 dark:border-rose-400/25"
            >
              <dt className="text-xs font-medium text-rose-800 dark:text-rose-300">ملغاة</dt>
              <dd className="mt-2 tabular-nums text-2xl font-bold text-rose-700 dark:text-rose-400">
                {kpis.cancelled}
              </dd>
            </div>
            <div
              onMouseMove={handleSpotlightMove}
              className="liquid-glass spotlight-card col-span-2 rounded-2xl p-4 transition-transform duration-300 hover:-translate-y-0.5 sm:col-span-1"
            >
              <dt className="text-xs text-[#57534E] dark:text-[#A39D8F]">مواعيد اليوم</dt>
              <dd className="mt-2 tabular-nums text-2xl font-bold text-[#141311] dark:text-[#F5F2EB]">
                {kpis.today}
              </dd>
            </div>
          </dl>

          {dbError && (
            <div className="mt-5 flex items-center gap-2.5 rounded-2xl border border-rose-500/35 bg-rose-50/85 p-4 text-xs text-rose-800 backdrop-blur-md dark:border-rose-400/30 dark:bg-rose-950/40 dark:text-rose-200">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{dbError}</span>
            </div>
          )}

          {tab === 'bookings' ? (
            <div className="liquid-glass mt-6 rounded-3xl p-4 sm:p-6">
              {/* Search & Filter Bar */}
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative flex-1 lg:max-w-md">
                  <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C] dark:text-[#8F897B]" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ابحث بالاسم، الهاتف، رقم المرجع أو الخدمة..."
                    className="liquid-glass-input h-10 w-full rounded-full pe-4 ps-10 text-xs outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      ['all', 'كل التواريخ'],
                      ['today', 'اليوم'],
                      ['upcoming', 'القادمة'],
                      ['emergency', 'طوارئ 24/24'],
                    ] as const
                  ).map(([scope, label]) => (
                    <button
                      key={scope}
                      type="button"
                      onClick={() => {
                        setCustomDate('');
                        setDateScope(scope);
                      }}
                      className={`btn-luxe h-9 rounded-full px-3.5 text-xs font-semibold ${
                        !customDate && dateScope === scope
                          ? 'liquid-glass-primary'
                          : 'liquid-glass-btn text-[#57534E] dark:text-[#B5B0A3]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}

                  <input
                    type="date"
                    value={customDate}
                    onChange={(e) => setCustomDate(e.target.value)}
                    aria-label="تصفية بتاريخ محدد"
                    className="liquid-glass-input h-9 rounded-full px-3 tabular-nums text-xs outline-none"
                  />
                  {customDate && (
                    <button
                      type="button"
                      onClick={() => setCustomDate('')}
                      className="text-xs font-medium text-[#8E6B23] hover:underline dark:text-[#DFC076]"
                    >
                      مسح
                    </button>
                  )}
                </div>
              </div>

              {/* Status Tabs */}
              <div className="mt-4 flex flex-wrap gap-2 border-b border-black/[0.08] pb-4 dark:border-white/[0.10]">
                {(
                  [
                    ['all', 'الكل', kpis.total],
                    ['pending', 'قيد الانتظار', kpis.pending],
                    ['confirmed', 'مؤكدة', kpis.confirmed],
                    ['completed', 'مكتملة', kpis.completed],
                    ['cancelled', 'ملغاة', kpis.cancelled],
                  ] as const
                ).map(([st, label, count]) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`btn-luxe inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                      statusFilter === st
                        ? 'liquid-glass-gold text-[#6B4F19] dark:text-[#DFC076]'
                        : 'liquid-glass-subtle text-[#57534E] hover:border-[#A8822F]/50 dark:text-[#B5B0A3]'
                    }`}
                  >
                    <span>{label}</span>
                    <span className="tabular-nums text-[11px] opacity-80">({count})</span>
                  </button>
                ))}
              </div>

              {/* Bookings List */}
              {loadingAppts ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <Loader2 className="h-6 w-6 animate-spin text-[#C9A44C]" />
                  <p className="mt-3 text-xs text-[#57534E] dark:text-[#A39D8F]">جاري تحميل الحجوزات...</p>
                </div>
              ) : filteredAppointments.length === 0 ? (
                <div className="py-16 text-center">
                  <Calendar className="mx-auto h-9 w-9 text-[#CFC7B5] dark:text-[#3A352A]" />
                  <p className="mt-3 text-sm font-semibold">لا توجد مواعيد مطابقة للبحث الحالي</p>
                  <p className="mt-1 text-xs text-[#57534E] dark:text-[#A39D8F]">
                    جرّب تغيير الفلتر أو مسح نص البحث؛ ستظهر الحجوزات الجديدة هنا تلقائيًا وفورًا.
                  </p>
                </div>
              ) : (
                <>
                  {/* Desktop Table */}
                  <div className="mt-4 hidden overflow-x-auto xl:block">
                    <table className="w-full text-start text-sm">
                      <thead>
                        <tr className="border-b border-[#E4DED2] text-xs text-[#57534E] dark:border-[#24211B] dark:text-[#A39D8F]">
                          <th className="py-3 pe-4 text-start font-semibold">المريض</th>
                          <th className="px-3 py-3 text-start font-semibold">الهاتف</th>
                          <th className="px-3 py-3 text-start font-semibold">الخدمة المطلوبة</th>
                          <th className="px-3 py-3 text-start font-semibold">التاريخ والوقت</th>
                          <th className="px-3 py-3 text-start font-semibold">الحالة</th>
                          <th className="py-3 ps-4 text-end font-semibold">الإجراءات</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E4DED2] dark:divide-[#24211B]">
                        {filteredAppointments.map((appt) => {
                          const meta = STATUS_META[appt.status];
                          const isBusy = busyId === appt.id;
                          return (
                            <tr key={appt.id} className="align-top transition-colors hover:bg-[#FAF9F6] dark:hover:bg-[#15151A]">
                              <td className="py-4 pe-4">
                                <p className="font-bold text-[#141311] dark:text-[#F5F2EB]">{appt.patientName}</p>
                                <p dir="ltr" className="mt-0.5 text-right tabular-nums text-[11px] text-[#8E6B23] dark:text-[#DFC076]">
                                  {appt.id}
                                </p>
                                {appt.notes && (
                                  <p className="mt-1 max-w-[240px] text-[11px] text-[#57534E] dark:text-[#A39D8F]">
                                    ملاحظة المريض: {appt.notes}
                                  </p>
                                )}
                                {appt.clinicNote && (
                                  <p className="mt-1 max-w-[240px] text-[11px] font-medium text-[#8E6B23] dark:text-[#DFC076]">
                                    رد العيادة: {appt.clinicNote}
                                  </p>
                                )}
                              </td>
                              <td className="px-3 py-4">
                                <div className="flex flex-col gap-1.5">
                                  <span dir="ltr" className="text-right tabular-nums text-xs font-semibold">
                                    {appt.patientPhone}
                                  </span>
                                  <div className="flex items-center gap-1.5">
                                    <a
                                      href={`tel:${appt.patientPhone}`}
                                      className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#E4DED2] hover:border-[#A8822F] dark:border-[#2C2821]"
                                      title="اتصال"
                                    >
                                      <PhoneCall className="h-3.5 w-3.5" />
                                    </a>
                                    <a
                                      href={buildWhatsAppLink(appt)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex h-7 w-7 items-center justify-center rounded border border-emerald-600/35 text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/30"
                                      title="واتساب"
                                    >
                                      <MessageCircle className="h-3.5 w-3.5" />
                                    </a>
                                  </div>
                                </div>
                              </td>
                              <td className="px-3 py-4">
                                <p className="text-xs font-semibold">{appt.serviceTitle}</p>
                                {appt.isEmergency && (
                                  <span className="mt-1 inline-block rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                                    طوارئ 24/24
                                  </span>
                                )}
                              </td>
                              <td className="px-3 py-4">
                                <p dir="ltr" className="text-right tabular-nums text-xs font-semibold">
                                  {appt.date}
                                </p>
                                <p dir="ltr" className="mt-0.5 flex items-center justify-end gap-1 tabular-nums text-xs text-[#57534E] dark:text-[#A39D8F]">
                                  <span>{appt.isEmergency ? '24/24' : appt.time}</span>
                                  <Clock className="h-3 w-3" />
                                </p>
                              </td>
                              <td className="px-3 py-4">
                                <span
                                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold ${meta.badgeClass}`}
                                >
                                  <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                                  {meta.label}
                                </span>
                              </td>
                              <td className="py-4 ps-4">
                                <div className="flex flex-wrap items-center justify-end gap-1.5">
                                  {appt.status !== 'confirmed' && appt.status !== 'completed' && (
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => void handleQuickStatus(appt, 'confirmed')}
                                      className="inline-flex h-8 items-center gap-1 rounded-md bg-emerald-700 px-2.5 text-[11px] font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                                    >
                                      <Check className="h-3.5 w-3.5" />
                                      <span>تأكيد</span>
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => openEditModal(appt)}
                                    className="inline-flex h-8 items-center gap-1 rounded-md border border-[#D4CCB8] px-2.5 text-[11px] font-semibold hover:border-[#A8822F] disabled:opacity-50 dark:border-[#2C2821]"
                                  >
                                    <Pencil className="h-3 w-3" />
                                    <span>تعديل</span>
                                  </button>

                                  {appt.status === 'confirmed' && (
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => void handleQuickStatus(appt, 'completed')}
                                      className="inline-flex h-8 items-center gap-1 rounded-md border border-[#D4CCB8] px-2.5 text-[11px] font-semibold hover:border-[#A8822F] disabled:opacity-50 dark:border-[#2C2821]"
                                    >
                                      <CheckCircle2 className="h-3.5 w-3.5" />
                                      <span>مكتمل</span>
                                    </button>
                                  )}

                                  {appt.status !== 'cancelled' &&
                                    (confirmCancelId === appt.id ? (
                                      <div className="inline-flex items-center gap-1">
                                        <button
                                          type="button"
                                          disabled={isBusy}
                                          onClick={() => void handleQuickStatus(appt, 'cancelled')}
                                          className="h-8 rounded-md bg-rose-700 px-2 text-[11px] font-semibold text-white"
                                        >
                                          تأكيد الإلغاء
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setConfirmCancelId(null)}
                                          className="h-8 rounded-md border border-[#D4CCB8] px-2 text-[11px] dark:border-[#2C2821]"
                                        >
                                          تراجع
                                        </button>
                                      </div>
                                    ) : (
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => setConfirmCancelId(appt.id)}
                                        className="inline-flex h-8 items-center gap-1 rounded-md border border-rose-500/35 px-2.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50 dark:text-rose-400 dark:hover:bg-rose-950/30"
                                      >
                                        <XCircle className="h-3.5 w-3.5" />
                                        <span>إلغاء</span>
                                      </button>
                                    ))}

                                  {confirmDeleteId === appt.id ? (
                                    <div className="inline-flex items-center gap-1">
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => void handleDeleteAppt(appt)}
                                        className="h-8 rounded-md bg-rose-800 px-2 text-[11px] font-semibold text-white"
                                      >
                                        حذف
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteId(null)}
                                        className="h-8 rounded-md border border-[#D4CCB8] px-2 text-[11px] dark:border-[#2C2821]"
                                      >
                                        لا
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => setConfirmDeleteId(appt.id)}
                                      aria-label="حذف السجل"
                                      title="حذف السجل"
                                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-transparent text-[#78716C] hover:border-rose-500/30 hover:text-rose-600 dark:text-[#8F897B]"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile & Tablet Stacked Cards */}
                  <div className="mt-4 space-y-3 xl:hidden">
                    {filteredAppointments.map((appt) => {
                      const meta = STATUS_META[appt.status];
                      const isBusy = busyId === appt.id;
                      return (
                        <article
                          key={appt.id}
                          className="liquid-glass-subtle rounded-2xl p-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <p className="text-base font-bold">{appt.patientName}</p>
                              <p dir="ltr" className="text-right tabular-nums text-[11px] font-semibold text-[#8E6B23] dark:text-[#DFC076]">
                                {appt.id}
                              </p>
                            </div>
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${meta.badgeClass}`}
                            >
                              <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                              {meta.label}
                            </span>
                          </div>

                          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                            <div>
                              <p className="text-[#57534E] dark:text-[#8F897B]">الخدمة</p>
                              <p className="mt-0.5 font-semibold">{appt.serviceTitle}</p>
                            </div>
                            <div>
                              <p className="text-[#57534E] dark:text-[#8F897B]">التاريخ والوقت</p>
                              <p dir="ltr" className="mt-0.5 text-right tabular-nums font-semibold">
                                {appt.date} · {appt.isEmergency ? '24/24' : appt.time}
                              </p>
                            </div>
                            <div className="col-span-2 flex items-center justify-between border-t border-[#E4DED2] pt-2 dark:border-[#24211B]">
                              <span dir="ltr" className="tabular-nums font-semibold">
                                {appt.patientPhone}
                              </span>
                              <div className="flex gap-2">
                                <a
                                  href={`tel:${appt.patientPhone}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#D4CCB8] dark:border-[#2C2821]"
                                  aria-label="اتصال"
                                >
                                  <PhoneCall className="h-3.5 w-3.5" />
                                </a>
                                <a
                                  href={buildWhatsAppLink(appt)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-emerald-600/35 text-emerald-700 dark:text-emerald-400"
                                  aria-label="واتساب"
                                >
                                  <MessageCircle className="h-3.5 w-3.5" />
                                </a>
                              </div>
                            </div>
                          </div>

                          {(appt.notes || appt.clinicNote) && (
                            <div className="mt-3 space-y-1 rounded-lg bg-white/80 p-2.5 text-[11px] dark:bg-[#111114]">
                              {appt.notes && <p className="text-[#57534E] dark:text-[#B5B0A3]">ملاحظة المريض: {appt.notes}</p>}
                              {appt.clinicNote && (
                                <p className="font-medium text-[#8E6B23] dark:text-[#DFC076]">رد العيادة: {appt.clinicNote}</p>
                              )}
                            </div>
                          )}

                          <div className="mt-3 flex flex-wrap gap-2 border-t border-[#E4DED2] pt-3 dark:border-[#24211B]">
                            {appt.status !== 'confirmed' && appt.status !== 'completed' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleQuickStatus(appt, 'confirmed')}
                                className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-md bg-emerald-700 px-3 text-xs font-semibold text-white"
                              >
                                <Check className="h-3.5 w-3.5" />
                                <span>تأكيد</span>
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => openEditModal(appt)}
                              className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-md border border-[#D4CCB8] px-3 text-xs font-semibold dark:border-[#2C2821]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              <span>تعديل</span>
                            </button>
                            {appt.status !== 'cancelled' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  confirmCancelId === appt.id
                                    ? void handleQuickStatus(appt, 'cancelled')
                                    : setConfirmCancelId(appt.id)
                                }
                                className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-md border border-rose-500/40 px-3 text-xs font-semibold text-rose-700 dark:text-rose-400"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                <span>{confirmCancelId === appt.id ? 'تأكيد الإلغاء' : 'إلغاء'}</span>
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                confirmDeleteId === appt.id
                                  ? void handleDeleteAppt(appt)
                                  : setConfirmDeleteId(appt.id)
                              }
                              aria-label="حذف"
                              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#D4CCB8] text-[#78716C] dark:border-[#2C2821] dark:text-[#A39D8F]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          ) : (
            /* Blocked Slots Management Tab */
            <div className="liquid-glass mt-6 rounded-3xl p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold">إغلاق أو فتح أوقات العمل</h2>
                  <p className="mt-1 text-xs text-[#57534E] dark:text-[#A39D8F]">
                    انقر على أي توقيت متاح لإغلاقه أمام الحجز العام أو إعادة فتحه فورًا. الأوقات المحجوزة للمرضى محمية ولا تُلغى من هنا.
                  </p>
                </div>
                <input
                  type="date"
                  value={slotDate}
                  onChange={(e) => {
                    if (e.target.value) setSlotDate(e.target.value);
                  }}
                  className="liquid-glass-input h-10 rounded-full px-3.5 tabular-nums text-xs outline-none"
                />
              </div>

              {slotsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-6 w-6 animate-spin text-[#C9A44C]" />
                </div>
              ) : (
                <div className="mt-6 grid grid-cols-3 gap-2.5 sm:grid-cols-5 lg:grid-cols-6">
                  {CLINIC_TIME_SLOTS.map((time) => {
                    const slot = slotsMap[time];
                    const isBooked = slot?.status === 'booked';
                    const isBlocked = slot?.status === 'blocked';
                    return (
                      <button
                        key={time}
                        type="button"
                        disabled={isBooked || busyId === time}
                        onClick={() => void handleToggleSlot(time)}
                        className={`btn-luxe flex flex-col items-center rounded-2xl px-3 py-3.5 text-xs ${
                          isBooked
                            ? 'liquid-glass-gold cursor-not-allowed text-[#8E6B23] dark:text-[#DFC076]'
                            : isBlocked
                              ? 'border border-rose-500/35 bg-rose-50/75 text-rose-700 backdrop-blur-md hover:bg-rose-100/80 dark:border-rose-400/30 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/60'
                              : 'liquid-glass-subtle hover:border-[#A8822F]/60 dark:hover:border-[#DFC076]/50'
                        }`}
                      >
                        <span dir="ltr" className="tabular-nums text-sm font-bold">
                          {time}
                        </span>
                        <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold">
                          {isBlocked && <Ban className="h-3 w-3" />}
                          {isBooked ? 'محجوز' : isBlocked ? 'مغلق' : 'متاح'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Reschedule / Edit Appointment Modal */}
      {editingAppt && (
        <div
          className="modal-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          onClick={() => !savingEdit && setEditingAppt(null)}
        >
          <form
            onSubmit={(e) => void handleSaveEdit(e)}
            onClick={(e) => e.stopPropagation()}
            className="modal-surface-enter liquid-glass-strong w-full max-w-lg overflow-hidden rounded-3xl text-[#141311] dark:text-[#F5F2EB]"
          >
            <div className="flex items-center justify-between border-b border-black/[0.08] px-6 py-4 dark:border-white/[0.10]">
              <div>
                <h2 className="font-display text-xl font-bold">تعديل الموعد</h2>
                <p className="mt-0.5 text-xs text-[#57534E] dark:text-[#A39D8F]">
                  {editingAppt.patientName} · <span dir="ltr">{editingAppt.id}</span>
                </p>
              </div>
              <button
                type="button"
                disabled={savingEdit}
                onClick={() => setEditingAppt(null)}
                className="liquid-glass-btn btn-luxe inline-flex h-9 w-9 items-center justify-center rounded-full"
                aria-label="إغلاق"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-4 overflow-y-auto p-6">
              <div>
                <label className="block text-xs font-semibold">التاريخ الجديد</label>
                <input
                  type="date"
                  required
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  className="liquid-glass-input mt-1.5 h-10 w-full rounded-2xl px-3.5 tabular-nums text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold">التوقيت</label>
                <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-5">
                  {editingAppt.isEmergency && (
                    <button
                      type="button"
                      onClick={() => setEditTime(EMERGENCY_FALLBACK_TIME)}
                      className={`btn-luxe rounded-2xl px-2 py-2 text-[11px] font-bold ${
                        editTime === EMERGENCY_FALLBACK_TIME
                          ? 'liquid-glass-primary'
                          : 'liquid-glass-subtle'
                      }`}
                    >
                      24/24
                    </button>
                  )}
                  {CLINIC_TIME_SLOTS.map((slotTime) => {
                    const isOwn = editDate === editingAppt.date && slotTime === editingAppt.time;
                    const occupied = Boolean(editSlotsMap[slotTime]) && !isOwn;
                    const selected = editTime === slotTime;
                    return (
                      <button
                        key={slotTime}
                        type="button"
                        disabled={occupied}
                        onClick={() => setEditTime(slotTime)}
                        className={`btn-luxe rounded-2xl px-2 py-2 tabular-nums text-xs font-semibold ${
                          selected
                            ? 'liquid-glass-primary'
                            : occupied
                              ? 'cursor-not-allowed border border-black/[0.06] bg-black/[0.04] text-[#9C9587] line-through dark:border-white/[0.06] dark:bg-white/[0.03] dark:text-[#57534E]'
                              : 'liquid-glass-subtle hover:border-[#A8822F]/60 dark:hover:border-[#DFC076]/50'
                        }`}
                      >
                        {slotTime}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold">حالة الموعد</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as AppointmentStatus)}
                  className="liquid-glass-input mt-1.5 h-10 w-full rounded-2xl px-3.5 text-sm outline-none"
                >
                  <option value="pending">قيد الانتظار</option>
                  <option value="confirmed">مؤكد</option>
                  <option value="completed">مكتمل</option>
                  <option value="cancelled">ملغى / مرفوض</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold">ملاحظة العيادة (تظهر للمريض)</label>
                <textarea
                  rows={3}
                  maxLength={400}
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  placeholder="مثال: يرجى الحضور قبل 10 دقائق من الموعد."
                  className="liquid-glass-input mt-1.5 w-full rounded-2xl p-3.5 text-xs outline-none"
                />
              </div>

              {editError && (
                <p className="rounded-2xl border border-rose-500/35 bg-rose-50/80 px-3.5 py-2.5 text-xs text-rose-700 backdrop-blur-md dark:border-rose-400/30 dark:bg-rose-950/40 dark:text-rose-300">
                  {editError}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-black/[0.08] px-6 py-4 dark:border-white/[0.10]">
              <button
                type="button"
                disabled={savingEdit}
                onClick={() => setEditingAppt(null)}
                className="liquid-glass-btn btn-luxe h-10 rounded-full px-5 text-xs font-semibold"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="liquid-glass-primary btn-luxe btn-luxe-sheen inline-flex h-10 items-center gap-2 rounded-full px-6 text-xs font-semibold disabled:opacity-60"
              >
                {savingEdit && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>حفظ التعديلات</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
