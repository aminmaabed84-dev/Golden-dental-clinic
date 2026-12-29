import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { ArrowUp, Check } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AdminDashboardPage } from './components/AdminDashboardPage';
import { BeforeAfterSection } from './components/BeforeAfterSection';
import { BookingSection } from './components/BookingSection';
import { BrandMark } from './components/BrandMark';
import { ClinicProfileSection } from './components/ClinicProfileSection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ServicesSection } from './components/ServicesSection';
import { SmileStudio } from './components/SmileStudio';
import { CLINIC_INFO, UI_COPY } from './data/content';
import { useScrollReveals } from './hooks/useMotion';
import { checkIsAdminUser } from './lib/bookingService';
import { auth, googleProvider } from './lib/firebase';
import type { Lang, Theme } from './types';

const STORAGE_LANG_KEY = 'gdc_lang';
const STORAGE_THEME_KEY = 'gdc_theme';

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LANG_KEY);
      return saved === 'fr' ? 'fr' : 'ar';
    } catch {
      return 'ar';
    }
  });

  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(false);
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.location.pathname === '/admin' || window.location.hash === '#/admin';
  });

  const [preselectedServiceId, setPreselectedServiceId] = useState<string | undefined>(undefined);
  const [bookingTriggerVersion, setBookingTriggerVersion] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showBackTop, setShowBackTop] = useState(false);

  // Brief non-blocking monogram entrance veil
  const [introVisible, setIntroVisible] = useState(true);
  const [introFading, setIntroFading] = useState(false);

  useScrollReveals();

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setIntroVisible(false);
      return;
    }
    const fadeTimer = window.setTimeout(() => setIntroFading(true), 420);
    const hideTimer = window.setTimeout(() => setIntroVisible(false), 780);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setShowBackTop(window.scrollY > 520);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const syncRoute = () => {
      setIsAdminRoute(window.location.pathname === '/admin' || window.location.hash === '#/admin');
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  const refreshAdminStatus = useCallback(async (targetUser: User | null) => {
    if (!targetUser) {
      setIsAdmin(false);
      setCheckingAdmin(false);
      return;
    }
    setCheckingAdmin(true);
    try {
      const ok = await checkIsAdminUser(targetUser);
      setIsAdmin(ok);
    } finally {
      setCheckingAdmin(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      void refreshAdminStatus(currentUser);
    });
    return unsubscribe;
  }, [refreshAdminStatus]);

  useEffect(() => {
    if (isAdminRoute) return;
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title =
      lang === 'ar'
        ? 'Golden Dental Clinic — طب وتجميل الأسنان | القبة، الجزائر'
        : 'Golden Dental Clinic — Esthétique dentaire | Kouba, Alger';
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang, isAdminRoute]);

  useEffect(() => {
    const html = document.documentElement;
    if (theme === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 2800);
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(UI_COPY[lang].clinic.copiedToast);
    } catch {
      showToast(text);
    }
  };

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Google Sign-In error:', error);
      showToast(
        lang === 'ar'
          ? 'تعذر تسجيل الدخول حاليًا. يرجى المحاولة مجددًا.'
          : 'Connexion Google interrompue. Veuillez réessayer.'
      );
    }
  };

  const handleAdminGoogleSignIn = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      showToast(lang === 'ar' ? 'تم تسجيل الخروج.' : 'Déconnecté.');
    } catch (error) {
      console.error('Sign-Out error:', error);
    }
  };

  const handleOpenAdmin = () => {
    window.location.hash = '#/admin';
    setIsAdminRoute(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleBackToSite = () => {
    if (window.location.pathname === '/admin') {
      window.history.pushState({}, '', '/');
    } else if (window.location.hash === '#/admin') {
      window.history.pushState({}, '', `${window.location.pathname}${window.location.search}`);
    }
    setIsAdminRoute(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleGoToBooking = (serviceId?: string) => {
    if (serviceId) {
      setPreselectedServiceId(serviceId);
      setBookingTriggerVersion((v) => v + 1);
    }
    const target = document.getElementById('booking');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (isAdminRoute) {
    return (
      <>
        <AdminDashboardPage
          user={user}
          authReady={authReady}
          isAdmin={isAdmin}
          checkingAdmin={checkingAdmin}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          onGoogleSignIn={handleAdminGoogleSignIn}
          onSignOut={handleSignOut}
          onRefreshAdminStatus={() => refreshAdminStatus(auth.currentUser)}
          onBackToSite={handleBackToSite}
          onShowToast={showToast}
        />

        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="modal-surface-enter liquid-glass-primary fixed bottom-6 start-1/2 z-[70] flex -translate-x-1/2 items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold rtl:translate-x-1/2"
          >
            <Check className="h-3.5 w-3.5" />
            <span>{toastMessage}</span>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="relative min-h-screen text-[#141311] transition-colors duration-200 dark:text-[#F5F2EB]">
      {/* Diffused optical light field sitting behind all Liquid Glass panes */}
      <div className="liquid-ambient-bg pointer-events-none fixed inset-0 -z-10" aria-hidden="true" />

      {/* Refined non-blocking monogram entrance veil */}
      {introVisible && (
        <div
          aria-hidden="true"
          className={`liquid-ambient-bg pointer-events-none fixed inset-0 z-[60] flex flex-col items-center justify-center transition-opacity duration-350 ease-out ${
            introFading ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <div className="liquid-glass-strong flex flex-col items-center rounded-3xl px-10 py-8">
            <BrandMark className="h-14 w-14" />
            <p
              dir="ltr"
              className="font-brand mt-3 text-xl font-bold tracking-[0.14em] text-[#141311] dark:text-[#DFC076]"
            >
              {CLINIC_INFO.brandName}
            </p>
            <div className="mt-4 h-[2px] w-36 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
              <div className="intro-bar h-full w-full bg-[#C9A44C]" />
            </div>
          </div>
        </div>
      )}

      <Header
        lang={lang}
        theme={theme}
        isAdmin={isAdmin}
        onToggleLang={() => setLang((prev) => (prev === 'ar' ? 'fr' : 'ar'))}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onOpenBooking={() => handleGoToBooking()}
        onOpenAdmin={handleOpenAdmin}
      />

      <main>
        <Hero lang={lang} onOpenBooking={() => handleGoToBooking()} />
        <ServicesSection lang={lang} onBookService={handleGoToBooking} />
        <SmileStudio lang={lang} onBookService={handleGoToBooking} />
        <BeforeAfterSection lang={lang} />
        <BookingSection
          lang={lang}
          user={user}
          authReady={authReady}
          isAdmin={isAdmin}
          preselectedServiceId={preselectedServiceId}
          bookingTriggerVersion={bookingTriggerVersion}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          onOpenAdmin={handleOpenAdmin}
          onShowToast={showToast}
        />
        <ClinicProfileSection lang={lang} onCopy={handleCopy} />
        <FaqSection lang={lang} />
      </main>

      <Footer lang={lang} onOpenBooking={() => handleGoToBooking()} onOpenAdmin={handleOpenAdmin} />

      {/* Subtle floating Liquid Glass WhatsApp quick-contact button */}
      <a
        href={`https://wa.me/213657775152?text=${encodeURIComponent(
          lang === 'ar'
            ? 'مرحبًا، أود الاستفسار أو حجز موعد في عيادة Golden Dental Clinic.'
            : 'Bonjour, je souhaite me renseigner ou prendre rendez-vous chez Golden Dental Clinic.'
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={lang === 'ar' ? 'واتساب: 0657 77 51 52' : 'WhatsApp : 0657 77 51 52'}
        title="WhatsApp · 0657 77 51 52"
        className="btn-luxe liquid-glass-fab fixed bottom-5 start-5 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#6EE7B7]/55 bg-[#128C4B]/90 text-white hover:scale-105 hover:bg-[#16A34A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F2EB] dark:focus-visible:ring-offset-[#08080A]"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
          <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.95L0 24l6.33-1.66a11.88 11.88 0 0 0 5.73 1.46h.01c6.55 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42ZM12.07 21.79h-.01a9.88 9.88 0 0 1-5.04-1.38l-.36-.22-3.75.98 1-3.66-.24-.38a9.85 9.85 0 0 1-1.51-5.23c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c0 5.45-4.44 9.88-9.89 9.88Zm5.42-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
        </svg>
      </a>

      {/* Subtle Liquid Glass Back-to-Top button appearing after scrolling */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label={lang === 'ar' ? 'العودة إلى الأعلى' : 'Retour en haut'}
        className={`btn-luxe liquid-glass-fab liquid-glass-btn fixed bottom-5 end-5 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full text-[#141311] transition-all duration-300 ease-out hover:text-[#8E6B23] dark:text-[#DFC076] dark:hover:text-[#F5E5B6] ${
          showBackTop
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-4 opacity-0'
        }`}
      >
        <ArrowUp className="h-4 w-4" />
      </button>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="modal-surface-enter liquid-glass-primary fixed bottom-6 start-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold rtl:translate-x-1/2"
        >
          <Check className="h-3.5 w-3.5" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
