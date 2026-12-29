import {
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  Expand,
  Instagram,
  MapPin,
  Navigation,
  Phone,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { CLINIC_INFO, UI_COPY } from '../data/content';
import { handleSpotlightMove } from '../hooks/useMotion';
import type { Lang } from '../types';
import { BrandMark } from './BrandMark';

interface ClinicProfileSectionProps {
  lang: Lang;
  onCopy: (text: string) => void;
}

export function ClinicProfileSection({ lang, onCopy }: ClinicProfileSectionProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const t = UI_COPY[lang].clinic;
  const address = lang === 'ar' ? CLINIC_INFO.addressAr : CLINIC_INFO.addressFr;

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen]);

  const handleCopyWithFeedback = (key: string, value: string) => {
    onCopy(value);
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((curr) => (curr === key ? null : curr));
    }, 1800);
  };

  return (
    <section
      id="clinic"
      className="border-b border-black/[0.06] py-16 sm:py-24 dark:border-white/[0.07]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div data-reveal className="max-w-2xl">
          <h2
            className="font-display font-bold tracking-tight text-[#141311] dark:text-[#F5F2EB]"
            style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.75rem)' }}
          >
            {t.sectionTitle}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#4E4A45] dark:text-[#C0BAAD]">
            {t.sectionSubtitle}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Doctor & Clinic Details Card */}
          <div
            data-reveal
            onMouseMove={handleSpotlightMove}
            className="spotlight-card liquid-glass flex flex-col justify-between rounded-3xl p-6 sm:p-8 lg:col-span-7"
          >
            <div>
              <div className="flex items-center gap-4">
                <BrandMark className="h-14 w-14 shrink-0 transition-transform duration-300 hover:scale-105" />
                <div>
                  <h3 dir="ltr" className="font-brand text-2xl font-bold text-[#141311] dark:text-[#F5F2EB]">
                    {CLINIC_INFO.doctorName}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-[#8E6B23] sm:text-sm dark:text-[#DFC076]">
                    {t.doctorRole} <span aria-hidden="true">·</span>{' '}
                    <span dir="ltr">{CLINIC_INFO.doctorHandle}</span>
                  </p>
                </div>
              </div>

              <p className="mt-6 text-sm leading-[1.8] text-[#57534E] sm:text-[15px] dark:text-[#B5B0A3]">
                {t.bioParagraph}
              </p>

              {/* Hairline contact rows */}
              <div className="mt-7 divide-y divide-black/[0.08] border-y border-black/[0.08] dark:divide-white/[0.09] dark:border-white/[0.09]">
                <div className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8E6B23] dark:text-[#DFC076]" />
                    <div>
                      <p className="text-xs text-[#57534E] dark:text-[#A39D8F]">{t.addressLabel}</p>
                      <p className="mt-0.5 text-sm font-semibold text-[#141311] dark:text-[#F5F2EB]">
                        {address}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyWithFeedback('addr', CLINIC_INFO.addressFr)}
                    className="btn-luxe liquid-glass-btn inline-flex h-8 shrink-0 items-center gap-1.5 self-start rounded-full px-3 text-xs font-medium text-[#4E4A45] hover:text-[#141311] sm:self-center dark:text-[#C0BAAD] dark:hover:text-[#F5F2EB]"
                  >
                    {copiedKey === 'addr' ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{t.copyAddress}</span>
                  </button>
                </div>

                <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#8E6B23] dark:text-[#DFC076]" />
                    <div>
                      <p className="text-xs text-[#57534E] dark:text-[#A39D8F]">{t.phonesLabel}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-2">
                        <div className="flex items-center gap-2">
                          <a
                            href={`tel:${CLINIC_INFO.primaryPhoneRaw}`}
                            dir="ltr"
                            className="tabular-nums text-sm font-semibold text-[#141311] transition-colors hover:text-[#8E6B23] dark:text-[#F5F2EB] dark:hover:text-[#DFC076]"
                          >
                            {CLINIC_INFO.primaryPhoneDisplay}
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopyWithFeedback('p1', CLINIC_INFO.primaryPhoneRaw)}
                            className="btn-luxe text-[#57534E] hover:text-[#141311] dark:text-[#A39D8F] dark:hover:text-[#F5F2EB]"
                            aria-label={`${t.copyPhone} ${CLINIC_INFO.primaryPhoneDisplay}`}
                          >
                            {copiedKey === 'p1' ? (
                              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <a
                            href={`tel:${CLINIC_INFO.secondaryPhoneRaw}`}
                            dir="ltr"
                            className="tabular-nums text-sm font-semibold text-[#141311] transition-colors hover:text-[#8E6B23] dark:text-[#F5F2EB] dark:hover:text-[#DFC076]"
                          >
                            {CLINIC_INFO.secondaryPhoneDisplay}
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopyWithFeedback('p2', CLINIC_INFO.secondaryPhoneRaw)}
                            className="btn-luxe text-[#57534E] hover:text-[#141311] dark:text-[#A39D8F] dark:hover:text-[#F5F2EB]"
                            aria-label={`${t.copyPhone} ${CLINIC_INFO.secondaryPhoneDisplay}`}
                          >
                            {copiedKey === 'p2' ? (
                              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3 py-4">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#8E6B23] dark:text-[#DFC076]" />
                  <div>
                    <p className="text-xs text-[#57534E] dark:text-[#A39D8F]">{t.hoursLabel}</p>
                    <p className="mt-0.5 tabular-nums text-sm font-semibold text-[#141311] dark:text-[#F5F2EB]">
                      {t.hoursValue}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={CLINIC_INFO.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-luxe btn-luxe-sheen liquid-glass-primary group inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold"
              >
                <MapPin className="h-4 w-4" />
                <span>{t.openMaps}</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
              <a
                href={CLINIC_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-luxe liquid-glass-btn inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold text-[#141311] dark:text-[#F5F2EB]"
              >
                <Instagram className="h-4 w-4" />
                <span>{t.openInstagram}</span>
              </a>
            </div>
          </div>

          {/* Authentic Verified Instagram Snapshot Card */}
          <div
            data-reveal
            data-reveal-delay="2"
            className="liquid-glass flex flex-col justify-between rounded-3xl p-6 sm:p-7 lg:col-span-5"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-[#57534E] dark:text-[#A39D8F]">{t.socialLabel}</p>
                  <p dir="ltr" className="mt-0.5 text-sm font-semibold text-[#141311] dark:text-[#F5F2EB]">
                    {CLINIC_INFO.instagramHandle}
                  </p>
                </div>
                <span className="tabular-nums text-xs font-medium text-[#8E6B23] dark:text-[#DFC076]">
                  {t.socialStats}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="btn-luxe liquid-glass-subtle group relative mt-5 block w-full overflow-hidden rounded-2xl text-start hover:border-[#A8822F]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A44C] dark:hover:border-[#DFC076]/50"
                aria-label={t.viewScreenshot}
              >
                <div className="overflow-hidden">
                  <img
                    src={CLINIC_INFO.profileScreenshot}
                    alt="Golden Dental Clinic official Instagram profile"
                    referrerPolicy="no-referrer"
                    className="aspect-[4/3] w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.045]"
                  />
                </div>
                <div className="flex items-center justify-between border-t border-black/[0.08] bg-white/45 px-3.5 py-2.5 text-xs text-[#4E4A45] backdrop-blur-md dark:border-white/[0.10] dark:bg-black/35 dark:text-[#C0BAAD]">
                  <span className="truncate font-medium group-hover:text-[#141311] dark:group-hover:text-[#F5F2EB]">
                    {t.viewScreenshot}
                  </span>
                  <Expand className="h-3.5 w-3.5 shrink-0 text-[#8E6B23] transition-transform duration-200 group-hover:scale-110 dark:text-[#DFC076]" />
                </div>
              </button>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#57534E] dark:text-[#A39D8F]">
              {t.screenshotCaption}
            </p>
          </div>
        </div>

        {/* Dedicated Liquid Glass Location Card */}
        <div
          id="location"
          data-reveal
          data-reveal-delay="3"
          onMouseMove={handleSpotlightMove}
          className="spotlight-card liquid-glass-gold mt-8 rounded-3xl p-6 sm:p-8"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <a
              href={CLINIC_INFO.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A44C] sm:items-center"
            >
              <div className="liquid-glass-primary flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105">
                <MapPin className="h-6 w-6" />
              </div>
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8E6B23] dark:text-[#DFC076]">
                  <span>{t.locationCardLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span dir="ltr">{CLINIC_INFO.brandName}</span>
                </p>
                <h3 className="font-display mt-1 text-xl font-bold text-[#141311] transition-colors group-hover:text-[#8E6B23] sm:text-2xl dark:text-[#F5F2EB] dark:group-hover:text-[#DFC076]">
                  {address}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#57534E] sm:text-sm dark:text-[#B5B0A3]">
                  {t.locationCardSubtitle}
                </p>
              </div>
            </a>

            <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
              <button
                type="button"
                onClick={() => handleCopyWithFeedback('loc-addr', CLINIC_INFO.addressFr)}
                className="btn-luxe liquid-glass-btn inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-xs font-semibold text-[#141311] sm:text-sm dark:text-[#F5F2EB]"
              >
                {copiedKey === 'loc-addr' ? (
                  <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                <span>{t.copyAddress}</span>
              </button>

              <a
                href={CLINIC_INFO.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-luxe btn-luxe-sheen liquid-glass-primary group inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 text-xs font-semibold sm:text-sm"
              >
                <Navigation className="h-4 w-4" />
                <span>{t.locationCardCta}</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Screenshot Lightbox */}
      {lightboxOpen && (
        <div
          className="modal-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="modal-surface-enter liquid-glass-dark relative max-h-[90vh] max-w-4xl overflow-hidden rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/[0.10] px-5 py-3 text-xs text-[#F5F2EB]">
              <span dir="ltr">{CLINIC_INFO.instagramHandle}</span>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#B5B0A3] hover:bg-[#1C1C22] hover:text-white"
                aria-label="Close preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={CLINIC_INFO.profileScreenshot}
              alt="Golden Dental Clinic official Instagram profile"
              referrerPolicy="no-referrer"
              className="max-h-[80vh] w-auto object-contain"
            />
          </div>
        </div>
      )}
    </section>
  );
}
