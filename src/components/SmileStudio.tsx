import { AlertTriangle, Calendar, Check, PhoneCall, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { CLINIC_INFO, ODF_STAGES, SHADE_OPTIONS, TRIAGE_OPTIONS, UI_COPY } from '../data/content';
import type { Lang } from '../types';

interface SmileStudioProps {
  lang: Lang;
  onBookService: (serviceId: string) => void;
}

type StudioTab = 'shade' | 'odf' | 'triage';

export function SmileStudio({ lang, onBookService }: SmileStudioProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>('shade');
  const [currentShadeIdx, setCurrentShadeIdx] = useState(1); // A3
  const [targetShadeIdx, setTargetShadeIdx] = useState(4); // B1
  const [odfIdx, setOdfIdx] = useState(0);
  const [triageId, setTriageId] = useState(TRIAGE_OPTIONS[0].id);

  const t = UI_COPY[lang].studio;
  const currentShade = SHADE_OPTIONS[currentShadeIdx];
  const targetShade = SHADE_OPTIONS[targetShadeIdx];
  const activeStage = ODF_STAGES[odfIdx];
  const activeTriage = TRIAGE_OPTIONS.find((item) => item.id === triageId) ?? TRIAGE_OPTIONS[0];

  const teethPositions = [
    { x: 24, w: 34, h: 52, y: 18 },
    { x: 60, w: 40, h: 60, y: 14 },
    { x: 102, w: 48, h: 68, y: 10 },
    { x: 154, w: 48, h: 68, y: 10 },
    { x: 204, w: 40, h: 60, y: 14 },
    { x: 246, w: 34, h: 52, y: 18 },
  ];

  return (
    <section
      id="studio"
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

        {/* Liquid Glass studio mode switcher tabs */}
        <div
          data-reveal
          data-reveal-delay="1"
          className="liquid-glass-segment mt-8 inline-flex max-w-full flex-wrap gap-1 rounded-2xl p-1.5"
          role="tablist"
          aria-label={t.sectionTitle}
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'shade'}
            onClick={() => setActiveTab('shade')}
            className={`btn-luxe whitespace-nowrap shrink-0 rounded-xl px-4 py-2 text-xs font-semibold sm:text-sm ${
              activeTab === 'shade'
                ? 'liquid-glass-primary'
                : 'text-[#57534E] hover:bg-white/50 hover:text-[#141311] dark:text-[#B0AA9D] dark:hover:bg-white/[0.08] dark:hover:text-[#F5F2EB]'
            }`}
          >
            {t.tabShade}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'odf'}
            onClick={() => setActiveTab('odf')}
            className={`btn-luxe whitespace-nowrap shrink-0 rounded-xl px-4 py-2 text-xs font-semibold sm:text-sm ${
              activeTab === 'odf'
                ? 'liquid-glass-primary'
                : 'text-[#57534E] hover:bg-white/50 hover:text-[#141311] dark:text-[#B0AA9D] dark:hover:bg-white/[0.08] dark:hover:text-[#F5F2EB]'
            }`}
          >
            {t.tabOdf}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'triage'}
            onClick={() => setActiveTab('triage')}
            className={`btn-luxe whitespace-nowrap shrink-0 rounded-xl px-4 py-2 text-xs font-semibold sm:text-sm ${
              activeTab === 'triage'
                ? 'liquid-glass-primary'
                : 'text-[#57534E] hover:bg-white/50 hover:text-[#141311] dark:text-[#B0AA9D] dark:hover:bg-white/[0.08] dark:hover:text-[#F5F2EB]'
            }`}
          >
            {t.tabTriage}
          </button>
        </div>

        {/* Tab 1: Whitening Shade Comparator */}
        {activeTab === 'shade' && (
          <div key="tab-shade" className="panel-enter mt-8 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            {/* Visual Enamel Comparison Stage */}
            <div className="liquid-glass-dark flex flex-col justify-between rounded-3xl p-6 text-[#F5F2EB] sm:p-8 lg:col-span-7">
              <div>
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-display text-2xl font-bold">{t.shadeTitle}</h3>
                  <span dir="ltr" className="tabular-nums text-xs font-semibold text-[#DFC076]">
                    {currentShade.code} → {targetShade.code}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#B5B0A3]">{t.shadeSubtitle}</p>
              </div>

              {/* Artistic Dental Arch Comparison SVG */}
              <div className="my-8 rounded-lg border border-[#26231C] bg-[#0B0B0D] px-4 py-8 sm:px-8">
                <svg
                  viewBox="0 0 304 108"
                  className="mx-auto w-full max-w-md"
                  role="img"
                  aria-label="Whitening shade visual comparison"
                >
                  <defs>
                    <linearGradient id="current-tooth-grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={currentShade.shadowHex} />
                      <stop offset="32%" stopColor={currentShade.hex} />
                      <stop offset="100%" stopColor={currentShade.highlightHex} />
                    </linearGradient>
                    <linearGradient id="target-tooth-grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={targetShade.shadowHex} />
                      <stop offset="32%" stopColor={targetShade.hex} />
                      <stop offset="100%" stopColor={targetShade.highlightHex} />
                    </linearGradient>
                    <linearGradient id="gum-arch" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6D4449" />
                      <stop offset="100%" stopColor="#9A686E" />
                    </linearGradient>
                  </defs>

                  {/* Soft gum contour */}
                  <path
                    d="M16 40C50 4 254 4 288 40L284 48C250 18 54 18 20 48Z"
                    fill="url(#gum-arch)"
                    opacity="0.7"
                  />

                  {/* Teeth row: left half = current shade, right half = target shade */}
                  {teethPositions.map((tooth, index) => {
                    const isTargetSide = index >= 3;
                    return (
                      <g key={index}>
                        <rect
                          x={tooth.x}
                          y={tooth.y}
                          width={tooth.w}
                          height={tooth.h}
                          rx="11"
                          fill={isTargetSide ? 'url(#target-tooth-grad)' : 'url(#current-tooth-grad)'}
                          className="transition-all duration-300"
                        />
                        <rect
                          x={tooth.x + 6}
                          y={tooth.y + 10}
                          width={tooth.w * 0.28}
                          height={tooth.h * 0.48}
                          rx="6"
                          fill="#FFFFFF"
                          opacity={isTargetSide ? '0.32' : '0.18'}
                        />
                      </g>
                    );
                  })}

                  {/* Center divider hair-line */}
                  <line x1="152" y1="2" x2="152" y2="90" stroke="#DFC076" strokeWidth="1.5" strokeDasharray="3 4" />

                  <text
                    x="84"
                    y="102"
                    textAnchor="middle"
                    fill="#B5B0A3"
                    fontSize="11"
                    fontWeight="600"
                  >
                    {currentShade.code}
                  </text>
                  <text
                    x="220"
                    y="102"
                    textAnchor="middle"
                    fill="#DFC076"
                    fontSize="11"
                    fontWeight="600"
                  >
                    {targetShade.code}
                  </text>
                </svg>

                <div className="mt-4 flex items-center justify-between text-xs text-[#A39D8F]">
                  <span>{t.shadeCurrentLabel}</span>
                  <span className="text-[#DFC076]">{t.shadeTargetLabel}</span>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[#9C9587]">{t.shadeDisclaimer}</p>
            </div>

            {/* Shade Selectors & Recommendation */}
            <div className="liquid-glass flex flex-col justify-between rounded-3xl p-6 sm:p-7 lg:col-span-5">
              <div className="space-y-6">
                <div>
                  <label className="text-xs font-semibold text-[#57534E] dark:text-[#A39D8F]">
                    {t.shadeCurrentLabel}
                  </label>
                  <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-3">
                    {SHADE_OPTIONS.map((option, idx) => (
                      <button
                        key={`curr-${option.code}`}
                        type="button"
                        onClick={() => {
                          setCurrentShadeIdx(idx);
                          if (idx > targetShadeIdx) setTargetShadeIdx(idx);
                        }}
                        className={`btn-luxe flex flex-col items-center gap-1.5 rounded-2xl px-2 py-2.5 ${
                          currentShadeIdx === idx
                            ? 'liquid-glass-gold'
                            : 'liquid-glass-subtle hover:border-[#A8822F]/50 dark:hover:border-[#DFC076]/40'
                        }`}
                      >
                        <span
                          className="h-5 w-10 rounded-md border border-black/15"
                          style={{ backgroundColor: option.hex }}
                        />
                        <span dir="ltr" className="tabular-nums text-xs font-semibold text-[#141311] dark:text-[#F5F2EB]">
                          {option.code}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#57534E] dark:text-[#A39D8F]">
                    {t.shadeTargetLabel}
                  </label>
                  <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-3">
                    {SHADE_OPTIONS.map((option, idx) => (
                      <button
                        key={`target-${option.code}`}
                        type="button"
                        onClick={() => setTargetShadeIdx(idx)}
                        className={`btn-luxe flex flex-col items-center gap-1.5 rounded-2xl px-2 py-2.5 ${
                          targetShadeIdx === idx
                            ? 'liquid-glass-gold'
                            : 'liquid-glass-subtle hover:border-[#A8822F]/50 dark:hover:border-[#DFC076]/40'
                        }`}
                      >
                        <span
                          className="h-5 w-10 rounded-md border border-black/15"
                          style={{ backgroundColor: option.hex }}
                        />
                        <span dir="ltr" className="tabular-nums text-xs font-semibold text-[#141311] dark:text-[#F5F2EB]">
                          {option.code}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-black/[0.08] pt-5 dark:border-white/[0.10]">
                  <div className="flex items-center justify-between text-xs text-[#57534E] dark:text-[#A39D8F]">
                    <span>{t.shadePlanLabel}</span>
                    <span className="font-semibold text-[#8E6B23] dark:text-[#DFC076]">
                      {targetShade.estimatedSessions[lang]}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-[#141311] dark:text-[#F5F2EB]">
                    {targetShade.recommendedPlan[lang]}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#57534E] dark:text-[#B5B0A3]">
                    {targetShade.summary[lang]}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onBookService('blanchiment')}
                className="btn-luxe btn-luxe-sheen liquid-glass-primary mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold"
              >
                <Sparkles className="h-4 w-4" />
                <span>{t.shadeBookCta}</span>
              </button>
            </div>
          </div>
        )}

        {/* Tab 2: ODF Orthodontic Timeline */}
        {activeTab === 'odf' && (
          <div key="tab-odf" className="panel-enter mt-8 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            <div className="flex flex-col gap-2.5 lg:col-span-5">
              {ODF_STAGES.map((stage, idx) => {
                const active = odfIdx === idx;
                return (
                  <button
                    key={stage.index}
                    type="button"
                    onClick={() => setOdfIdx(idx)}
                    className={`btn-luxe flex w-full items-start justify-between gap-4 rounded-2xl p-5 text-start ${
                      active
                        ? 'liquid-glass-gold'
                        : 'liquid-glass-subtle hover:border-[#A8822F]/50 dark:hover:border-[#DFC076]/40'
                    }`}
                  >
                    <div>
                      <span className="tabular-nums text-xs font-medium text-[#8E6B23] dark:text-[#DFC076]">
                        {stage.index}. <span aria-hidden="true">·</span> {stage.monthRange[lang]}
                      </span>
                      <p className="mt-1.5 text-sm font-semibold text-[#141311] sm:text-base dark:text-[#F5F2EB]">
                        {stage.title[lang]}
                      </p>
                    </div>
                    <span className="tabular-nums text-xs font-semibold text-[#57534E] dark:text-[#A39D8F]">
                      {stage.progressPercent}%
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="liquid-glass flex flex-col justify-between rounded-3xl p-6 sm:p-8 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="tabular-nums text-xs font-semibold text-[#8E6B23] dark:text-[#DFC076]">
                    {activeStage.index}. · {activeStage.monthRange[lang]}
                  </span>
                  <span className="tabular-nums text-xs text-[#57534E] dark:text-[#A39D8F]">
                    {t.odfProgressLabel}: {activeStage.progressPercent}%
                  </span>
                </div>

                {/* Progress hairline bar */}
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#E4DED2] dark:bg-[#24211B]">
                  <div
                    className="h-full rounded-full bg-[#A8822F] transition-all duration-300 dark:bg-[#DFC076]"
                    style={{ width: `${activeStage.progressPercent}%` }}
                  />
                </div>

                <h3 className="font-display mt-6 text-2xl font-bold text-[#141311] sm:text-3xl dark:text-[#F5F2EB]">
                  {activeStage.title[lang]}
                </h3>
                <p className="mt-3 text-sm leading-[1.8] text-[#57534E] sm:text-[15px] dark:text-[#B5B0A3]">
                  {activeStage.description[lang]}
                </p>

                <div className="mt-7 border-t border-[#E4DED2] pt-5 dark:border-[#24211B]">
                  <p className="text-xs font-semibold text-[#141311] dark:text-[#DFC076]">
                    {t.odfChecklistLabel}
                  </p>
                  <ul className="mt-3.5 space-y-3">
                    {activeStage.checklist[lang].map((point, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-3 text-sm text-[#57534E] dark:text-[#C7C1B5]"
                      >
                        <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F2EFE9] text-[#8E6B23] dark:bg-[#242018] dark:text-[#DFC076]">
                          <Check className="h-3 w-3" />
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-black/[0.08] pt-5 dark:border-white/[0.10]">
                <p className="text-xs text-[#57534E] dark:text-[#A39D8F]">{t.odfSubtitle}</p>
                <button
                  type="button"
                  onClick={() => onBookService('odf')}
                  className="btn-luxe btn-luxe-sheen liquid-glass-primary inline-flex h-11 items-center justify-center rounded-full px-6 text-sm font-semibold"
                >
                  {lang === 'ar' ? 'حجز استشارة ODF' : 'Réserver un bilan ODF'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Emergency & Symptom Triage */}
        {activeTab === 'triage' && (
          <div key="tab-triage" className="panel-enter mt-8 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-6 lg:grid-cols-1">
              {TRIAGE_OPTIONS.map((option) => {
                const selected = option.id === activeTriage.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setTriageId(option.id)}
                    className={`btn-luxe flex flex-col items-start rounded-2xl p-5 text-start ${
                      selected
                        ? 'liquid-glass-gold'
                        : 'liquid-glass-subtle hover:border-[#A8822F]/50 dark:hover:border-[#DFC076]/40'
                    }`}
                  >
                    <span className="text-xs font-medium text-[#8E6B23] dark:text-[#DFC076]">
                      {option.urgencyLabel[lang]}
                    </span>
                    <span className="mt-1.5 text-sm font-semibold text-[#141311] sm:text-base dark:text-[#F5F2EB]">
                      {option.title[lang]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="liquid-glass flex flex-col justify-between rounded-3xl p-6 sm:p-8 lg:col-span-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#8E6B23] dark:text-[#DFC076]">
                  {activeTriage.urgencyLevel === 'immediate' ? (
                    <AlertTriangle className="h-4 w-4" />
                  ) : (
                    <Calendar className="h-4 w-4" />
                  )}
                  <span>{activeTriage.urgencyLabel[lang]}</span>
                </div>

                <h3 className="font-display mt-3 text-2xl font-bold text-[#141311] sm:text-3xl dark:text-[#F5F2EB]">
                  {activeTriage.title[lang]}
                </h3>
                <p className="mt-3 text-sm leading-[1.8] text-[#57534E] sm:text-[15px] dark:text-[#B5B0A3]">
                  {activeTriage.recommendation[lang]}
                </p>

                <div className="mt-6 border-t border-[#E4DED2] pt-5 dark:border-[#24211B]">
                  <p className="text-xs font-semibold text-[#141311] dark:text-[#DFC076]">
                    {t.triageBeforeLabel}
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {activeTriage.beforeVisit[lang].map((tip, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-sm text-[#57534E] dark:text-[#C7C1B5]"
                      >
                        <span className="mt-0.5 text-[#8E6B23] dark:text-[#DFC076]">—</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-black/[0.08] pt-5 dark:border-white/[0.10]">
                <a
                  href={`tel:${CLINIC_INFO.primaryPhoneRaw}`}
                  className="btn-luxe btn-luxe-sheen liquid-glass-primary inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold"
                >
                  <PhoneCall className="h-4 w-4" />
                  <span dir="ltr">{t.triageCallNow}</span>
                </a>
                <button
                  type="button"
                  onClick={() => onBookService(activeTriage.preselectServiceId)}
                  className="btn-luxe liquid-glass-btn inline-flex h-11 items-center justify-center rounded-full px-5 text-sm font-semibold text-[#141311] dark:text-[#F5F2EB]"
                >
                  {t.triageBookSlot}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
