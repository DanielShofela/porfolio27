import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ASSETS } from '../data/defaultContent';
import type { CategoryItem } from '../types';

interface Props {
  categories: CategoryItem[];
  onFilterCategory: (slug: string) => void;
}

const PREVIEW_MAP: Record<string, string> = {
  'graphic-design': ASSETS.editorialPoster,
  branding: ASSETS.brandingFlatlay,
  'art-direction': ASSETS.introObject,
  'motion-design': ASSETS.motionFrame,
  illustration: ASSETS.illustrationArch,
  video: ASSETS.motionFrame,
  'social-media': ASSETS.editorialPoster,
};

export const ExpertiseSection: React.FC<Props> = ({
  categories,
  onFilterCategory,
}) => {
  const [activeId, setActiveId] = useState<string>(categories[0]?.id || 'graphic-design');
  const activeCat = categories.find((c) => c.id === activeId) || categories[0];
  const previewImg = activeCat ? PREVIEW_MAP[activeCat.slug] : ASSETS.editorialPoster;

  return (
    <section
      id="expertise"
      className="relative scroll-mt-28 py-24 md:py-32 px-5 md:px-10 bg-white rounded-[44px] sm:rounded-[60px] mx-2 sm:mx-4 shadow-[0_30px_80px_-30px_rgba(13,20,41,0.08)] overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="organic-blob-alt pointer-events-none absolute -right-24 bottom-0 w-[440px] h-[440px] opacity-40"
        style={{
          background:
            'radial-gradient(circle, rgba(36,80,255,0.16) 0%, transparent 72%)',
        }}
      />

      <div className="relative z-10 max-w-[1380px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <p className="font-editorial italic text-xl sm:text-2xl text-[#2450FF] mb-1.5">
              Disciplines
            </p>
            <h2
              className="font-display font-extrabold text-[#0D1429] tracking-[-0.04em] leading-none"
              style={{ fontSize: 'clamp(2.25rem, 4.4vw, 3.85rem)' }}
            >
              Creative Expertise
            </h2>
          </div>
          <p className="text-sm text-[#4E5970] max-w-md leading-relaxed">
            Hover or tap any discipline to preview its direction, then open its interactive carousel collection.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Organic Rounded Discipline List */}
          <div className="lg:col-span-7 space-y-2">
            {categories.map((cat) => {
              const isActive = cat.id === activeCat?.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onMouseEnter={() => setActiveId(cat.id)}
                  onFocus={() => setActiveId(cat.id)}
                  onClick={() => onFilterCategory(cat.slug)}
                  aria-label={`Open ${cat.name} carousel`}
                  className={`group w-full text-left px-5 sm:px-7 py-5 rounded-[28px] transition-all duration-300 flex items-center justify-between gap-4 cursor-pointer ${
                    isActive
                      ? 'bg-[#F2F4F8] shadow-[0_14px_34px_-16px_rgba(13,20,41,0.12)] translate-x-1'
                      : 'hover:bg-[#F2F4F8]/70'
                  }`}
                >
                  <div className="flex items-baseline gap-5 min-w-0">
                    <span
                      className={`font-editorial italic text-xl tabular-nums transition-colors ${
                        isActive ? 'text-[#F04E45]' : 'text-[#4E5970]/60'
                      }`}
                    >
                      {cat.code}
                    </span>
                    <div className="min-w-0">
                      <span
                        className={`block font-display text-2xl sm:text-3xl font-bold tracking-tight transition-colors ${
                          isActive
                            ? 'text-[#0D1429]'
                            : 'text-[#0D1429]/65 group-hover:text-[#0D1429]'
                        }`}
                      >
                        {cat.name}
                      </span>
                      <span className="block mt-1 text-xs sm:text-sm text-[#4E5970] leading-relaxed">
                        {cat.description}
                      </span>
                    </div>
                  </div>

                  <span
                    aria-hidden="true"
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                      isActive
                        ? 'bg-[#2450FF] text-white'
                        : 'bg-[#0D1429]/5 text-[#0D1429]/60 group-hover:bg-[#0D1429] group-hover:text-white'
                    }`}
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Floating Organic Preview Plate */}
          <div className="lg:col-span-5">
            {activeCat && (
              <div className="relative">
                <div
                  key={activeCat.id}
                  className="collection-reveal aspect-[4/5] w-full rounded-[40px] overflow-hidden shadow-[0_38px_80px_-24px_rgba(13,20,41,0.28)] bg-[#0D1429]"
                >
                  <img
                    src={previewImg}
                    alt={`${activeCat.name} visual preview`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0D1429]/82 via-[#0D1429]/15 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-7 sm:p-9 text-white">
                    <p className="text-xs text-white/75 tracking-[0.08em] mb-1.5 tabular-nums">
                      Collection {activeCat.code}
                    </p>
                    <h3 className="font-display text-3xl font-bold leading-tight mb-4">
                      {activeCat.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onFilterCategory(activeCat.slug)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#0D1429] hover:bg-[#2450FF] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <span>Open Carousel</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
