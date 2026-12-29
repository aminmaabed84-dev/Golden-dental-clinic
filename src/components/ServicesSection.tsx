import { ArrowUpRight, Check, Clock, ShieldCheck, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SERVICES, UI_COPY } from '../data/content';
import { handleSpotlightMove } from '../hooks/useMotion';
import type { Lang, ServiceCategory, ServiceItem } from '../types';

interface ServicesSectionProps {
  lang: Lang;
  onBookService: (serviceId: string) => void;
}

const FILTER_ORDER: ServiceCategory[] = [
  'all',
  'aesthetic',
  'ortho',
  'implant',
  'care',
  'emergency',
];

export function ServicesSection({ lang, onBookService }: ServicesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('all');
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const t = UI_COPY[lang].services;

  useEffect(() => {
    if (!selectedService) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedService(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedService]);

  const filteredServices =
    activeCategory === 'all'
      ? SERVICES
      : SERVICES.filter((item) => item.category === activeCategory);

  return (
    <section id="services" className="border-b border-black/[0.06] py-16 sm:py-24 dark:border-white/[0.07]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div data-reveal className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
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
        </div>

        {/* Interactive Liquid Glass segmented filter bar */}
        <div
          data-reveal
          data-reveal-delay="1"
          className="liquid-glass-segment mt-8 inline-flex max-w-full flex-wrap items-center gap-1 rounded-2xl p-1.5"
          role="tablist"
          aria-label={t.sectionTitle}
        >
          {FILTER_ORDER.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(category)}
                className={`btn-luxe whitespace-nowrap shrink-0 rounded-xl px-4 py-2 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A44C] sm:text-sm ${
                  active
                    ? 'liquid-glass-primary'
                    : 'text-[#57534E] hover:bg-white/50 hover:text-[#141311] dark:text-[#B0AA9D] dark:hover:bg-white/[0.08] dark:hover:text-[#F5F2EB]'
                }`}
              >
                {t.filters[category]}
              </button>
            );
          })}
        </div>

        {/* Asymmetric Editorial Liquid Glass Bento Grid */}
        <div
          key={activeCategory}
          className="panel-enter mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
        >
          {filteredServices.map((service) => {
            const isWide = activeCategory === 'all' && service.featured;
            return (
              <article
                key={service.id}
                onClick={() => setSelectedService(service)}
                onMouseMove={handleSpotlightMove}
                className={`spotlight-card group flex cursor-pointer flex-col justify-between rounded-3xl p-6 transition-[transform,border-color,box-shadow] duration-300 ease-out active:scale-[0.985] sm:p-7 lg:hover:-translate-y-1 ${
                  isWide ? 'lg:col-span-2' : ''
                } ${
                  service.category === 'emergency'
                    ? 'liquid-glass-gold hover:border-[#A8822F] dark:hover:border-[#DFC076]'
                    : 'liquid-glass hover:border-[#A8822F]/50 dark:hover:border-[#DFC076]/40'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4 text-xs text-[#57534E] dark:text-[#A39D8F]">
                    <span dir="ltr" className="tabular-nums font-medium text-[#8E6B23] dark:text-[#DFC076]">
                      {service.index}.
                      {service.highlightTag && (
                        <>
                          {' '}
                          <span aria-hidden="true">·</span> {service.highlightTag[lang]}
                        </>
                      )}
                    </span>
                    <span className="tabular-nums">{service.duration[lang]}</span>
                  </div>

                  <h3 className="font-display mt-4 text-2xl font-bold leading-snug text-[#141311] transition-colors duration-200 group-hover:text-[#8E6B23] dark:text-[#F5F2EB] dark:group-hover:text-[#DFC076]">
                    {service.title[lang]}
                  </h3>

                  <p className="mt-3 max-w-xl text-sm leading-[1.75] text-[#57534E] sm:text-[15px] dark:text-[#B5B0A3]">
                    {service.shortDesc[lang]}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-black/[0.08] pt-4 text-xs font-medium dark:border-white/[0.10]">
                  <span className="text-[#57534E] dark:text-[#A8A295]">
                    {service.sessions[lang]}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedService(service);
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-[#141311] transition-colors group-hover:text-[#8E6B23] focus-visible:outline-none focus-visible:underline dark:text-[#F5F2EB] dark:group-hover:text-[#DFC076]"
                  >
                    <span>{t.inspectLabel}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Treatment Detail Liquid Glass Modal */}
      {selectedService && (
        <div
          className="modal-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-modal-title"
          onClick={() => setSelectedService(null)}
        >
          <div
            className="modal-surface-enter liquid-glass-strong max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl p-6 text-[#141311] sm:p-8 dark:text-[#F5F2EB]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="tabular-nums text-xs font-medium text-[#8E6B23] dark:text-[#DFC076]">
                  {selectedService.index}.
                  {selectedService.highlightTag ? ` · ${selectedService.highlightTag[lang]}` : ''}
                </p>
                <h3
                  id="service-modal-title"
                  className="font-display mt-2 text-2xl font-bold sm:text-3xl"
                >
                  {selectedService.title[lang]}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                className="btn-luxe liquid-glass-btn inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#57534E] hover:text-[#141311] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A44C] dark:text-[#A39D8F] dark:hover:text-[#F5F2EB]"
                aria-label={t.closeLabel}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-[1.8] text-[#4E4A45] sm:text-[15px] dark:text-[#C0BAAD]">
              {selectedService.fullDesc[lang]}
            </p>

            <dl className="liquid-glass-subtle mt-6 grid grid-cols-1 divide-y divide-black/[0.06] rounded-2xl sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:rtl:divide-x-reverse dark:divide-white/[0.08]">
              <div className="px-4 py-3.5">
                <dt className="flex items-center gap-1.5 text-xs text-[#57534E] dark:text-[#A39D8F]">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{t.durationLabel}</span>
                </dt>
                <dd className="mt-1 tabular-nums text-xs font-semibold sm:text-sm">
                  {selectedService.duration[lang]}
                </dd>
              </div>
              <div className="px-4 py-3.5">
                <dt className="text-xs text-[#57534E] dark:text-[#A39D8F]">{t.sessionsLabel}</dt>
                <dd className="mt-1 text-xs font-semibold sm:text-sm">
                  {selectedService.sessions[lang]}
                </dd>
              </div>
              <div className="px-4 py-3.5">
                <dt className="flex items-center gap-1.5 text-xs text-[#57534E] dark:text-[#A39D8F]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>{t.comfortLabel}</span>
                </dt>
                <dd className="mt-1 text-xs font-semibold sm:text-sm">
                  {selectedService.comfortNote[lang]}
                </dd>
              </div>
            </dl>

            <div className="mt-6">
              <h4 className="text-xs font-semibold text-[#141311] dark:text-[#DFC076]">
                {t.protocolTitle}
              </h4>
              <ol className="mt-3 space-y-2.5">
                {selectedService.steps[lang].map((step, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm leading-relaxed text-[#57534E] dark:text-[#C7C1B5]"
                  >
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F2EFE9] text-[#8E6B23] dark:bg-[#242018] dark:text-[#DFC076]">
                      <Check className="h-3 w-3" />
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-black/[0.08] pt-5 dark:border-white/[0.10]">
              <button
                type="button"
                onClick={() => {
                  const id = selectedService.id;
                  setSelectedService(null);
                  onBookService(id);
                }}
                className="btn-luxe btn-luxe-sheen liquid-glass-primary inline-flex h-11 flex-1 items-center justify-center rounded-full px-6 text-sm font-semibold"
              >
                {t.bookThisService}
              </button>
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                className="btn-luxe liquid-glass-btn inline-flex h-11 items-center justify-center rounded-full px-5 text-sm font-medium text-[#57534E] hover:text-[#141311] dark:text-[#B5B0A3] dark:hover:text-[#F5F2EB]"
              >
                {t.closeLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
