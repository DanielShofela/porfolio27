import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ASSETS } from '../data/defaultContent';
import type { CategoryItem } from '../types';

interface Props {
  categories: CategoryItem[];
  onFilterCategory: (slug: string) => void;
}

const PREVIEW_MAP: Record<string, { img?: string; visualType: string }> = {
  'graphic-design': { img: ASSETS.editorialPoster, visualType: 'Print & Poster' },
  branding: { img: ASSETS.brandingFlatlay, visualType: 'Identity System' },
  'art-direction': { img: ASSETS.introObject, visualType: 'Visual Treatment' },
  'motion-design': { img: ASSETS.motionFrame, visualType: 'Kinetic Frame' },
  video: { visualType: 'Editorial Timeline' },
  illustration: { img: ASSETS.illustrationArch, visualType: 'Edition Artwork' },
  'social-media': { visualType: 'Modular Carousel' },
};

export const ExpertiseSection: React.FC<Props> = ({
  categories,
  onFilterCategory,
}) => {
  const [activeId, setActiveId] = useState<string>(categories[0]?.id || 'graphic-design');
  const activeCat =
    categories.find((c) => c.id === activeId) || categories[0];

  const preview = activeCat ? PREVIEW_MAP[activeCat.slug] : undefined;

  return (
    <section
      id="expertise"
      className="relative scroll-mt-16 py-24 md:py-32 px-5 md:px-10 bg-[#06070B] border-t border-white/10"
    >
      <div className="max-w-[1440px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 md:mb-16">
          <div>
            <p className="font-editorial italic text-xl text-[#4D74FF] mb-2">
              Disciplines
            </p>
            <h2
              className="font-display font-bold text-white tracking-[-0.035em] leading-none"
              style={{ fontSize: 'clamp(2.25rem, 4.4vw, 3.85rem)' }}
            >
              Creative Expertise
            </h2>
          </div>
          <p className="text-sm text-slate-400 max-w-md leading-relaxed">
            Select a discipline to preview its visual language, or open matching entries in the gallery.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Interactive Typography List */}
          <div className="lg:col-span-7 border-t border-white/15">
            {categories.map((cat) => {
              const isActive = cat.id === activeCat?.id;
              return (
                <div
                  key={cat.id}
                  onMouseEnter={() => setActiveId(cat.id)}
                  className={`group border-b border-white/15 transition-colors duration-200 ${
                    isActive ? 'bg-white/[0.03]' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveId(cat.id);
                      onFilterCategory(cat.slug);
                    }}
                    onFocus={() => setActiveId(cat.id)}
                    aria-label={`View ${cat.name} projects`}
                    className="w-full py-6 md:py-7 px-2 md:px-4 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer"
                  >
                    <div className="flex items-baseline gap-5 md:gap-7">
                      <span
                        className={`text-sm font-semibold tabular-nums transition-colors ${
                          isActive ? 'text-[#FF4D4D]' : 'text-slate-500'
                        }`}
                      >
                        {cat.code}
                      </span>
                      <div>
                        <span
                          className={`block font-display text-2xl sm:text-3xl md:text-[2.15rem] font-bold tracking-tight transition-colors ${
                            isActive
                              ? 'text-white'
                              : 'text-slate-300 group-hover:text-white'
                          }`}
                        >
                          {cat.name}
                        </span>
                        <span className="block mt-1.5 text-sm text-slate-400 max-w-lg leading-relaxed">
                          {cat.description}
                        </span>
                      </div>
                    </div>

                    <ArrowUpRight
                      aria-hidden="true"
                      className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                        isActive
                          ? 'text-[#4D74FF] translate-x-0.5 -translate-y-0.5'
                          : 'text-slate-500 group-hover:text-white'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Sticky Distinct Visual Panel */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            {activeCat && (
              <div className="border border-white/15 bg-[#0B1224] overflow-hidden">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#06070B]">
                  {preview?.img ? (
                    <img
                      key={activeCat.id}
                      src={preview.img}
                      alt={`${activeCat.name} visual direction preview`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] scale-[1.01]"
                    />
                  ) : activeCat.slug === 'video' ? (
                    <div className="w-full h-full relative flex flex-col justify-between p-8 bg-[#070B16]">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 400 220"
                        className="absolute inset-0 w-full h-full opacity-70"
                      >
                        <rect x="28" y="46" width="140" height="24" fill="#2E5BFF" />
                        <rect x="178" y="46" width="194" height="24" fill="#1E293B" />
                        <rect x="64" y="88" width="220" height="24" fill="#60A5FA" fillOpacity="0.65" />
                        <rect x="28" y="130" width="90" height="24" fill="#F5F7FB" fillOpacity="0.22" />
                        <rect x="128" y="130" width="210" height="24" fill="#FF4D4D" fillOpacity="0.7" />
                        <line x1="210" y1="20" x2="210" y2="195" stroke="#FFFFFF" strokeWidth="2" />
                      </svg>
                      <span className="relative z-10 text-xs text-slate-300">
                        Editorial pacing &amp; rhythm
                      </span>
                      <span className="relative z-10 font-display text-3xl font-bold text-white">
                        Cut. Sync. Grade.
                      </span>
                    </div>
                  ) : (
                    <div className="w-full h-full relative flex items-center justify-center p-8 bg-[#080E1E]">
                      <div className="grid grid-cols-3 gap-3 w-full max-w-xs">
                        <div className="aspect-[4/5] bg-[#2E5BFF] p-3 flex items-end">
                          <span className="text-[11px] font-semibold text-white">01</span>
                        </div>
                        <div className="aspect-[4/5] bg-[#F5F7FB] text-[#06070B] p-3 flex items-end translate-y-4">
                          <span className="text-[11px] font-semibold">02</span>
                        </div>
                        <div className="aspect-[4/5] bg-[#FF4D4D] p-3 flex items-end">
                          <span className="text-[11px] font-semibold text-white">03</span>
                        </div>
                      </div>
                    </div>
                  )}
                  <div
                    aria-hidden="true"
                    className="h-1 w-full absolute bottom-0 left-0"
                    style={{ backgroundColor: activeCat.accentHex || '#2E5BFF' }}
                  />
                </div>

                <div className="p-6 md:p-8">
                  <div className="flex items-center justify-between gap-4 text-xs text-slate-400 mb-3">
                    <span className="tabular-nums text-[#FF4D4D] font-semibold">
                      {activeCat.code}
                    </span>
                    <span>{preview?.visualType || 'Creative Discipline'}</span>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white mb-2">
                    {activeCat.name}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed mb-6">
                    {activeCat.description}
                  </p>
                  <button
                    type="button"
                    onClick={() => onFilterCategory(activeCat.slug)}
                    className="inline-flex items-center gap-2 text-sm font-medium text-white hover:text-[#4D74FF] transition-colors cursor-pointer"
                  >
                    <span>Filter gallery by {activeCat.name}</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
