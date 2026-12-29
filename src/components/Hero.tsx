import { ArrowUpRight, MapPin, PhoneCall } from 'lucide-react';
import { CLINIC_INFO, UI_COPY } from '../data/content';
import type { Lang } from '../types';
import { Tooth3DViewer } from './Tooth3DViewer';

interface HeroProps {
  lang: Lang;
  onOpenBooking: () => void;
}

export function Hero({ lang, onOpenBooking }: HeroProps) {
  const t = UI_COPY[lang].hero;

  const fallbackEmblem = (
    <svg
      viewBox="0 0 320 260"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="emblem-drift h-full max-h-[250px] w-full max-w-[310px]"
      role="img"
      aria-label="Golden Dental Clinic architectural emblem"
    >
      <defs>
        <linearGradient id="hero-gold" x1="60" y1="30" x2="260" y2="230" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5E5B6" />
          <stop offset="38%" stopColor="#CFA84E" />
          <stop offset="75%" stopColor="#9C7524" />
          <stop offset="100%" stopColor="#E9D089" />
        </linearGradient>
        <linearGradient id="hero-gold-dim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#DFC076" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#8E6B23" stopOpacity="0.45" />
        </linearGradient>
      </defs>

      <circle cx="160" cy="126" r="106" stroke="#C9A44C" strokeOpacity="0.22" strokeWidth="1" />
      <circle
        cx="160"
        cy="126"
        r="86"
        stroke="#C9A44C"
        strokeOpacity="0.32"
        strokeWidth="0.75"
        strokeDasharray="4 6"
      />
      <line x1="36" y1="126" x2="284" y2="126" stroke="#C9A44C" strokeOpacity="0.16" strokeWidth="0.75" />
      <line x1="160" y1="12" x2="160" y2="244" stroke="#C9A44C" strokeOpacity="0.16" strokeWidth="0.75" />

      <path d="M52 44V34H62" stroke="#DFC076" strokeOpacity="0.5" strokeWidth="1" />
      <path d="M268 44V34H258" stroke="#DFC076" strokeOpacity="0.5" strokeWidth="1" />
      <path d="M52 214V224H62" stroke="#DFC076" strokeOpacity="0.5" strokeWidth="1" />
      <path d="M268 214V224H258" stroke="#DFC076" strokeOpacity="0.5" strokeWidth="1" />

      <path
        d="M119 78C105 78 96 89 96 105C96 129 106 155 118 179C123 188 132 186 135 176C138 164 143 151 151 150C156 149 160 153 162 159V101C156 91 138 78 119 78Z"
        fill="url(#hero-gold)"
      />
      <path
        d="M162 101V138C171 139 178 139 187 137C206 132 224 117 224 98C224 83 213 73 198 73C184 73 171 83 162 101Z"
        fill="url(#hero-gold)"
        opacity="0.94"
      />

      <path
        d="M112 92C107 95 105 102 105 110"
        stroke="#FFF7DC"
        strokeOpacity="0.65"
        strokeWidth="2"
        strokeLinecap="round"
      />

      <rect
        x="166"
        y="146"
        width="39"
        height="7.5"
        rx="3.75"
        fill="url(#hero-gold)"
        transform="rotate(-9 166 146)"
      />
      <rect
        x="170"
        y="159"
        width="32"
        height="7.5"
        rx="3.75"
        fill="url(#hero-gold)"
        transform="rotate(-9 170 159)"
      />
      <rect
        x="174"
        y="172"
        width="25"
        height="7"
        rx="3.5"
        fill="url(#hero-gold)"
        transform="rotate(-9 174 172)"
      />
      <path
        d="M180 185L196 182L189.5 198.5C188.8 200.4 186.2 200.4 185.3 198.6L180 185Z"
        fill="url(#hero-gold)"
      />

      <path
        d="M192 92L194.2 98.8L201 101L194.2 103.2L192 110L189.8 103.2L183 101L189.8 98.8L192 92Z"
        fill="#FFF7DC"
      />
      <path
        d="M208 81L209.2 84.8L213 86L209.2 87.2L208 91L206.8 87.2L203 86L206.8 84.8L208 81Z"
        fill="#FFF7DC"
        opacity="0.85"
      />

      <path
        d="M235 66C245 77 252 91 255 106"
        stroke="url(#hero-gold-dim)"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <circle cx="255" cy="106" r="2.5" fill="#DFC076" />
    </svg>
  );

  return (
    <section id="top" className="relative overflow-hidden border-b border-black/[0.06] dark:border-white/[0.07]">
      {/* Whisper-subtle architectural grid lines */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.032] dark:opacity-[0.055]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #A8822F 1px, transparent 1px), linear-gradient(to bottom, #A8822F 1px, transparent 1px)',
          backgroundSize: '72px 72px',
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 sm:pt-14 lg:px-8 lg:pb-16 lg:pt-16">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Copy Column */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="hero-enter text-xs font-medium tracking-wide text-[#8E6B23] sm:text-sm dark:text-[#DFC076]">
                {t.kicker}
              </p>

              <h1
                className="hero-enter hero-enter-delay-1 font-display mt-5 max-w-2xl font-bold leading-[1.12] tracking-tight text-[#141311] dark:text-[#F5F2EB]"
                style={{ fontSize: 'clamp(2.35rem, 4.4vw, 3.9rem)' }}
              >
                {t.headline}
              </h1>

              <p className="hero-enter hero-enter-delay-2 mt-6 max-w-xl text-base leading-[1.75] text-[#4E4A45] sm:text-[17px] dark:text-[#C0BAAD]">
                {t.subtitle}
              </p>

              <div className="hero-enter hero-enter-delay-3 mt-9 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={onOpenBooking}
                  className="btn-luxe btn-luxe-sheen liquid-glass-primary inline-flex h-12 items-center justify-center rounded-full px-7 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A44C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F2EB] dark:focus-visible:ring-offset-[#08080A]"
                >
                  {t.primaryCta}
                </button>

                <a
                  href={`tel:${CLINIC_INFO.primaryPhoneRaw}`}
                  className="btn-luxe liquid-glass-btn group inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold text-[#141311] hover:text-[#8E6B23] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A44C] dark:text-[#F5F2EB] dark:hover:text-[#DFC076]"
                >
                  <PhoneCall className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:rotate-12" />
                  <span dir="ltr" className="tabular-nums">
                    {CLINIC_INFO.primaryPhoneDisplay}
                  </span>
                </a>
              </div>
            </div>

            <div className="hero-enter hero-enter-delay-4 mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-black/[0.08] pt-5 text-xs text-[#57534E] dark:border-white/[0.10] dark:text-[#B0AA9D]">
              <span dir="ltr" className="font-semibold text-[#141311] dark:text-[#F5F2EB]">
                {CLINIC_INFO.doctorName}
              </span>
              <span aria-hidden="true">·</span>
              <span dir="ltr">{CLINIC_INFO.doctorHandle}</span>
              <span aria-hidden="true">·</span>
              <a
                href={CLINIC_INFO.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1 underline-offset-4 transition-colors hover:text-[#8E6B23] hover:underline dark:hover:text-[#DFC076]"
              >
                <span>{lang === 'ar' ? 'خرائط Google' : 'Google Maps'}</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </div>
          </div>

          {/* Sculptural Brand & Interactive 3D Molar Panel (no backdrop-filter over WebGL canvas) */}
          <div className="hero-card-enter lg:col-span-5">
            <div className="liquid-glass-dark relative flex h-full min-h-[360px] flex-col justify-between overflow-hidden rounded-3xl p-6 text-[#F5F2EB] sm:p-8">
              {/* Subtle radial gold aura behind the 3D molar */}
              <div
                className="pointer-events-none absolute left-1/2 top-1/2 -ml-36 -mt-36 h-72 w-72 rounded-full bg-[#C9A44C]/22 blur-3xl"
                aria-hidden="true"
              />

              <div className="relative flex items-center justify-between text-xs text-[#C7BFA9]">
                <span dir="ltr" className="font-brand text-sm tracking-[0.14em] text-[#DFC076]">
                  GOLDEN DENTAL CLINIC
                </span>
                <span dir="ltr" className="tabular-nums text-[#B5AEA0]">
                  16 · ALGER
                </span>
              </div>

              {/* Interactive 3D human molar visualization */}
              <div className="relative my-3 flex flex-1 items-center justify-center">
                <Tooth3DViewer lang={lang} fallback={fallbackEmblem} />
              </div>

              <div className="relative flex items-end justify-between border-t border-white/[0.10] pt-4">
                <div>
                  <p className="text-sm font-medium text-[#F5F2EB]">{t.cadCaptionTitle}</p>
                  <p className="mt-0.5 text-xs text-[#A39D8F]">{t.cadCaptionSub}</p>
                </div>
                <span dir="ltr" className="tabular-nums text-xs font-medium text-[#DFC076]">
                  24/24 · 6/7
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column Liquid Glass clinic facts bar */}
        <dl
          data-reveal
          className="liquid-glass mt-12 grid grid-cols-2 divide-y divide-black/[0.06] overflow-hidden rounded-2xl sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:rtl:divide-x-reverse dark:divide-white/[0.08]"
        >
          <div className="px-5 py-5 transition-colors duration-200 hover:bg-white/40 dark:hover:bg-white/[0.04]">
            <dt className="text-xs text-[#57534E] dark:text-[#A8A295]">{t.metricHoursLabel}</dt>
            <dd dir="ltr" className="mt-1.5 tabular-nums text-base font-semibold text-[#141311] dark:text-[#F5F2EB]">
              {CLINIC_INFO.hoursShort}
            </dd>
          </div>
          <a
            href={CLINIC_INFO.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group block px-5 py-5 transition-colors duration-200 hover:bg-white/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C9A44C] dark:hover:bg-white/[0.06]"
          >
            <dt className="flex items-center justify-between gap-2 text-xs text-[#57534E] dark:text-[#A8A295]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#8E6B23] dark:text-[#DFC076]" />
                <span>{t.metricLocationLabel}</span>
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#8E6B23] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 dark:text-[#DFC076]" />
            </dt>
            <dd className="mt-1.5 text-base font-semibold text-[#141311] transition-colors group-hover:text-[#8E6B23] dark:text-[#F5F2EB] dark:group-hover:text-[#DFC076]">
              {t.metricLocationValue}
            </dd>
          </a>
          <div className="px-5 py-5 transition-colors duration-200 hover:bg-white/40 dark:hover:bg-white/[0.04]">
            <dt className="text-xs text-[#57534E] dark:text-[#A8A295]">{t.metricDoctorLabel}</dt>
            <dd dir="ltr" className="mt-1.5 text-base font-semibold text-[#141311] dark:text-[#F5F2EB]">
              {CLINIC_INFO.doctorName}
            </dd>
          </div>
          <div className="px-5 py-5 transition-colors duration-200 hover:bg-white/40 dark:hover:bg-white/[0.04]">
            <dt className="text-xs text-[#57534E] dark:text-[#A8A295]">{t.metricCommunityLabel}</dt>
            <dd className="mt-1.5 tabular-nums text-base font-semibold text-[#141311] dark:text-[#F5F2EB]">
              {t.metricCommunityValue}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
