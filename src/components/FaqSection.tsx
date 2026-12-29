import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { FAQ_ITEMS, UI_COPY } from '../data/content';
import type { Lang } from '../types';

interface FaqSectionProps {
  lang: Lang;
}

export function FaqSection({ lang }: FaqSectionProps) {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);
  const t = UI_COPY[lang].faq;

  return (
    <section id="faq" className="border-b border-black/[0.06] py-16 sm:py-24 dark:border-white/[0.07]">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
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

        <div
          data-reveal
          data-reveal-delay="1"
          className="liquid-glass mt-10 divide-y divide-black/[0.07] rounded-3xl px-6 sm:px-8 dark:divide-white/[0.09]"
        >
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  className="group flex w-full items-center justify-between gap-4 py-5 text-start transition-colors hover:text-[#8E6B23] focus-visible:outline-none focus-visible:text-[#8E6B23] dark:hover:text-[#DFC076] dark:focus-visible:text-[#DFC076]"
                >
                  <span className="text-base font-semibold text-[#141311] transition-colors group-hover:text-[#8E6B23] dark:text-[#F5F2EB] dark:group-hover:text-[#DFC076]">
                    {item.question[lang]}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#8E6B23] transition-transform duration-300 ease-out dark:text-[#DFC076] ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <div className="accordion-panel" data-open={isOpen ? 'true' : 'false'}>
                  <div>
                    <p className="pb-5 text-sm leading-[1.8] text-[#4E4A45] sm:text-[15px] dark:text-[#C0BAAD]">
                      {item.answer[lang]}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
