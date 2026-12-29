import { ArrowUpRight } from 'lucide-react';
import { CLINIC_INFO, UI_COPY } from '../data/content';
import type { Lang } from '../types';
import { BrandMark } from './BrandMark';

interface FooterProps {
  lang: Lang;
  onOpenBooking: () => void;
  onOpenAdmin: () => void;
}

export function Footer({ lang, onOpenBooking, onOpenAdmin }: FooterProps) {
  const t = UI_COPY[lang];
  const address = lang === 'ar' ? CLINIC_INFO.addressAr : CLINIC_INFO.addressFr;

  return (
    <footer className="bg-white/25 py-14 backdrop-blur-md dark:bg-black/25">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 border-b border-black/[0.08] pb-12 md:grid-cols-12 dark:border-white/[0.10]">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <BrandMark className="h-10 w-10 shrink-0" />
              <span dir="ltr" className="font-brand text-2xl font-bold text-[#141311] dark:text-[#F5F2EB]">
                {CLINIC_INFO.brandName}
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#4E4A45] dark:text-[#B0AA9D]">
              {t.footer.tagline}
            </p>
            <button
              type="button"
              onClick={onOpenBooking}
              className="btn-luxe btn-luxe-sheen liquid-glass-primary mt-6 inline-flex h-10 items-center justify-center rounded-full px-5 text-xs font-semibold"
            >
              {t.nav.book}
            </button>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold text-[#141311] dark:text-[#DFC076]">
              {t.footer.quickLinksTitle}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#57534E] dark:text-[#B5B0A3]">
              <li>
                <a href="#services" className="hover:text-[#141311] dark:hover:text-[#F5F2EB]">
                  {t.nav.services}
                </a>
              </li>
              <li>
                <a href="#studio" className="hover:text-[#141311] dark:hover:text-[#F5F2EB]">
                  {t.nav.studio}
                </a>
              </li>
              <li>
                <a href="#clinic" className="hover:text-[#141311] dark:hover:text-[#F5F2EB]">
                  {t.nav.clinic}
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-[#141311] dark:hover:text-[#F5F2EB]">
                  {t.nav.faq}
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold text-[#141311] dark:text-[#DFC076]">
              {t.footer.contactTitle}
            </h3>
            <div className="mt-4 space-y-2.5 text-sm text-[#57534E] dark:text-[#B5B0A3]">
              <p>{address}</p>
              <p dir="ltr" className="tabular-nums">
                <a href={`tel:${CLINIC_INFO.primaryPhoneRaw}`} className="hover:text-[#8E6B23] dark:hover:text-[#DFC076]">
                  {CLINIC_INFO.primaryPhoneDisplay}
                </a>
                {' · '}
                <a href={`tel:${CLINIC_INFO.secondaryPhoneRaw}`} className="hover:text-[#8E6B23] dark:hover:text-[#DFC076]">
                  {CLINIC_INFO.secondaryPhoneDisplay}
                </a>
              </p>
              <p dir="ltr" className="tabular-nums">
                {CLINIC_INFO.hoursShort}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <a
                  href={CLINIC_INFO.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#8E6B23] hover:underline dark:text-[#DFC076]"
                >
                  <span>Google Maps</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={CLINIC_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#8E6B23] hover:underline dark:text-[#DFC076]"
                >
                  <span dir="ltr">{CLINIC_INFO.instagramHandle}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 text-xs text-[#57534E] sm:flex-row sm:items-center dark:text-[#8F897B]">
          <p>{t.footer.rights}</p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onOpenAdmin}
              className="underline-offset-4 transition-colors hover:text-[#8E6B23] hover:underline dark:hover:text-[#DFC076]"
            >
              {lang === 'ar' ? 'بوابة الإدارة' : 'Espace Admin'}
            </button>
            <span aria-hidden="true">·</span>
            <p dir="ltr">{CLINIC_INFO.doctorHandle}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
