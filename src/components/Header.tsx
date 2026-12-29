import { Menu, Moon, ShieldCheck, Sun, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CLINIC_INFO, UI_COPY } from '../data/content';
import { useActiveSection, useScrollProgressBar } from '../hooks/useMotion';
import type { Lang, Theme } from '../types';
import { BrandMark } from './BrandMark';

interface HeaderProps {
  lang: Lang;
  theme: Theme;
  isAdmin: boolean;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onOpenBooking: () => void;
  onOpenAdmin: () => void;
}

export function Header({
  lang,
  theme,
  isAdmin,
  onToggleLang,
  onToggleTheme,
  onOpenBooking,
  onOpenAdmin,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const t = UI_COPY[lang];

  const sectionIds = useMemo(() => ['services', 'studio', 'booking', 'clinic', 'faq'], []);
  const activeSection = useActiveSection(sectionIds);

  useScrollProgressBar(progressBarRef, setScrolled);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const navItems = [
    { id: 'services', href: '#services', label: t.nav.services },
    { id: 'studio', href: '#studio', label: t.nav.studio },
    { id: 'booking', href: '#booking', label: t.nav.book },
    { id: 'clinic', href: '#clinic', label: t.nav.clinic },
  ];

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-40 px-3 pt-2.5 sm:px-5 sm:pt-3">
      <div
        className={`liquid-glass-nav mx-auto max-w-6xl overflow-hidden rounded-2xl transition-[background-color,box-shadow,border-color] duration-300 ${
          scrolled ? 'liquid-glass-nav-scrolled' : ''
        }`}
      >
        <div className="flex h-15 items-center justify-between gap-4 px-4 sm:h-16 sm:gap-6 sm:px-6">
          {/* Zone 1: Single-line brand lockup */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="group flex shrink-0 items-center gap-2.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A44C]"
          >
            <BrandMark className="h-8 w-8 shrink-0 transition-transform duration-300 ease-out group-hover:scale-105 group-hover:rotate-[-4deg]" />
            <span
              dir="ltr"
              className="font-brand text-xl font-bold tracking-wide text-[#141311] transition-colors duration-200 group-hover:text-[#8E6B23] dark:text-[#F5F2EB] dark:group-hover:text-[#DFC076]"
            >
              {CLINIC_INFO.brandName}
            </span>
          </a>

          {/* Zone 2: Scroll-spy single-line navigation links inside subtle glass track */}
          <nav
            className="hidden items-center gap-1 rounded-full px-1.5 py-1 lg:flex"
            aria-label="Main navigation"
          >
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.id)}
                  className={`relative whitespace-nowrap shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'liquid-glass-subtle text-[#141311] dark:text-[#DFC076]'
                      : 'text-[#57534E] hover:bg-black/[0.04] hover:text-[#141311] dark:text-[#B5B0A3] dark:hover:bg-white/[0.06] dark:hover:text-[#F5F2EB]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Language, theme, and single primary action */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onToggleLang}
              className="btn-luxe liquid-glass-btn hidden h-9 min-w-[44px] items-center justify-center rounded-full px-3 text-xs font-semibold text-[#141311] hover:text-[#8E6B23] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A44C] sm:inline-flex dark:text-[#F5F2EB] dark:hover:text-[#DFC076]"
              aria-label={lang === 'ar' ? 'Passer en français' : 'التبديل إلى العربية'}
            >
              {t.langToggleLabel}
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="btn-luxe liquid-glass-btn hidden h-9 w-9 items-center justify-center rounded-full text-[#141311] hover:text-[#8E6B23] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A44C] sm:inline-flex dark:text-[#F5F2EB] dark:hover:text-[#DFC076]"
              aria-label={theme === 'dark' ? t.themeToggleLabel.toLight : t.themeToggleLabel.toDark}
              title={theme === 'dark' ? t.themeToggleLabel.toLight : t.themeToggleLabel.toDark}
            >
              <span className="transition-transform duration-300 hover:rotate-12">
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </span>
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="btn-luxe liquid-glass-gold hidden h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-[#8E6B23] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A44C] md:inline-flex dark:text-[#DFC076]"
                title={lang === 'ar' ? 'لوحة الطبيب' : 'Espace Clinique'}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{lang === 'ar' ? 'الطبيب' : 'Admin'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenBooking}
              className="btn-luxe btn-luxe-sheen liquid-glass-primary hidden h-9 whitespace-nowrap shrink-0 items-center justify-center rounded-full px-4 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A44C] sm:inline-flex"
            >
              {t.nav.book}
            </button>

            {/* Mobile quick toggles & menu button */}
            <button
              type="button"
              onClick={onToggleTheme}
              className="btn-luxe liquid-glass-btn inline-flex h-9 w-9 items-center justify-center rounded-full text-[#141311] sm:hidden dark:text-[#F5F2EB]"
              aria-label={theme === 'dark' ? t.themeToggleLabel.toLight : t.themeToggleLabel.toDark}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="btn-luxe liquid-glass-btn inline-flex h-9 w-9 items-center justify-center rounded-full text-[#141311] lg:hidden dark:text-[#F5F2EB]"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Ultra-thin champagne gold scroll progress hairline */}
        <div className="pointer-events-none relative h-[2px] w-full overflow-hidden bg-transparent" aria-hidden="true">
          <div
            ref={progressBarRef}
            className={`h-full w-full bg-gradient-to-r from-[#8E6B23] via-[#DFC076] to-[#C9A44C] will-change-transform ${
              lang === 'ar' ? 'origin-right' : 'origin-left'
            }`}
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </div>

      {/* Mobile navigation frosted sheet */}
      {menuOpen && (
        <>
          <div
            className="modal-backdrop-enter fixed inset-0 z-30 bg-black/30 backdrop-blur-[4px] lg:hidden"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="panel-enter liquid-glass-strong relative z-40 mx-auto mt-2 max-w-6xl rounded-2xl px-4 pb-5 pt-3 lg:hidden">
            <div className="flex flex-col gap-1">
              {navItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.id)}
                    className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
                      isActive
                        ? 'liquid-glass-gold text-[#8E6B23] dark:text-[#DFC076]'
                        : 'text-[#141311] hover:bg-black/[0.04] dark:text-[#F5F2EB] dark:hover:bg-white/[0.06]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#A8822F] dark:bg-[#DFC076]" aria-hidden="true" />
                    )}
                  </a>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-black/10 pt-4 dark:border-white/10">
              <button
                type="button"
                onClick={() => {
                  onToggleLang();
                  setMenuOpen(false);
                }}
                className="btn-luxe liquid-glass-btn h-11 rounded-full px-4 text-xs font-semibold text-[#141311] dark:text-[#F5F2EB]"
              >
                {lang === 'ar' ? 'Français (FR)' : 'العربية (AR)'}
              </button>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenAdmin();
                  }}
                  className="btn-luxe liquid-glass-gold inline-flex h-11 items-center gap-1.5 rounded-full px-4 text-xs font-semibold text-[#8E6B23] dark:text-[#DFC076]"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>{lang === 'ar' ? 'لوحة الطبيب' : 'Admin'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenBooking();
                }}
                className="btn-luxe btn-luxe-sheen liquid-glass-primary h-11 flex-1 rounded-full px-4 text-xs font-semibold"
              >
                {t.nav.book}
              </button>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
