import React, { useMemo } from 'react';
import { ASSETS } from '../data/defaultContent';
import type { CategoryItem, PortfolioProject } from '../types';
import { filterAndSortProjects } from '../utils/portfolioLogic';
import { SpringCarousel, type CarouselSlide } from './SpringCarousel';

interface Props {
  projects: PortfolioProject[];
  categories: CategoryItem[];
  activeFilter: string;
  onChangeFilter: (slug: string) => void;
  onOpenProject: (project: PortfolioProject) => void;
}

/**
 * Builds a rich multi-slide collection for each category carousel so EVERY category
 * offers fluid, independent swipeable exploration right away.
 * Prioritizes real projects & their gallery frames; clearly labels exhibition placeholders.
 */
function buildCategorySlides(
  cat: CategoryItem,
  catProjects: PortfolioProject[]
): { slides: CarouselSlide[]; projectBySlideId: Record<string, PortfolioProject> } {
  const slides: CarouselSlide[] = [];
  const projectBySlideId: Record<string, PortfolioProject> = {};
  const isVideoCat = cat.slug === 'motion-design' || cat.slug === 'video';

  for (const proj of catProjects) {
    const coverSlideId = `${cat.slug}-${proj.id}-cover`;
    slides.push({
      id: coverSlideId,
      imageUrl: proj.coverImage || undefined,
      imageAlt: proj.coverAlt || proj.title,
      title: proj.title,
      categoryLabel: cat.name,
      year: proj.year,
      caption: proj.shortDescription,
      accentColor: proj.accentColor || cat.accentHex,
      isPlaceholder: proj.isPlaceholder,
      isVideo: isVideoCat || (proj.videos && proj.videos.length > 0),
    });
    projectBySlideId[coverSlideId] = proj;

    if (proj.gallery && proj.gallery.length > 0) {
      proj.gallery.forEach((g, gIdx) => {
        if (g.url && g.url !== proj.coverImage) {
          const gId = `${cat.slug}-${proj.id}-g${gIdx}`;
          slides.push({
            id: gId,
            imageUrl: g.url,
            imageAlt: g.alt || proj.title,
            title: g.caption || `${proj.title} — Plate 0${gIdx + 2}`,
            categoryLabel: cat.name,
            year: proj.year,
            caption: proj.client || 'Gallery plate',
            accentColor: proj.accentColor || cat.accentHex,
            isPlaceholder: proj.isPlaceholder,
          });
          projectBySlideId[gId] = proj;
        }
      });
    }
  }

  // Ensure every category carousel has at least 3 swipeable slides using cohesive studio placeholder studies
  const fallbackPool: Record<string, { url?: string; title: string; alt: string; isVideo?: boolean }[]> = {
    'graphic-design': [
      { url: ASSETS.editorialPoster, title: 'Swiss Grid Poster Study', alt: 'Cobalt blue and coral geometric poster study placeholder' },
      { url: ASSETS.introObject, title: 'Optical Print Composition', alt: 'Anodized glass prism composition placeholder' },
      { url: ASSETS.illustrationArch, title: 'Exhibition Form Plate', alt: 'Archway risograph composition placeholder' },
    ],
    branding: [
      { url: ASSETS.brandingFlatlay, title: 'Tactile Stationery System', alt: 'Matte black and midnight blue stationery placeholder' },
      { url: ASSETS.editorialPoster, title: 'Brand Geometry Study', alt: 'Geometric color proportion study placeholder' },
      { url: ASSETS.introObject, title: 'Object & Emblem Direction', alt: 'Sculptural prism emblem study placeholder' },
    ],
    'art-direction': [
      { url: ASSETS.introObject, title: 'Sculptural Key Visual', alt: 'Suspended obsidian and cobalt prism placeholder' },
      { url: ASSETS.portraitPlaceholder, title: 'Editorial Lighting Study', alt: 'Blue rim-lit silhouette studio portrait placeholder' },
      { url: ASSETS.motionFrame, title: 'Atmospheric Light Arcs', alt: 'Sculptural glass ribbons placeholder' },
    ],
    'motion-design': [
      { url: ASSETS.motionFrame, title: 'Refraction Title Sequence', alt: 'Electric blue light ribbon motion still placeholder', isVideo: true },
      { url: ASSETS.introObject, title: 'Kinetic Glass Loop', alt: 'Sculptural 3D prism frame placeholder', isVideo: true },
      { title: 'Kinetic Type Specimen', alt: 'Motion typography placeholder plate', isVideo: true },
    ],
    video: [
      { title: 'Promo Showreel Cut', alt: 'Video editing showreel placeholder', isVideo: true },
      { url: ASSETS.motionFrame, title: 'Color Grade Frame 01', alt: 'Electric blue film frame placeholder', isVideo: true },
      { title: 'Vertical Social Edit (9:16)', alt: 'Short-form edit placeholder', isVideo: true },
    ],
    illustration: [
      { url: ASSETS.illustrationArch, title: 'Archway Horizon Edition', alt: 'Risograph concrete archway illustration placeholder' },
      { url: ASSETS.editorialPoster, title: 'Geometric Figure Plate', alt: 'Layered shapes print illustration placeholder' },
      { title: 'Character & Form Sketch', alt: 'Digital illustration placeholder plate' },
    ],
    'social-media': [
      { title: 'Carousel Story Frame 01', alt: 'Social carousel visual placeholder' },
      { url: ASSETS.brandingFlatlay, title: 'Launch Grid Adaptation', alt: 'Social campaign stationery adaptation placeholder' },
      { url: ASSETS.illustrationArch, title: 'Editorial Feed Artwork', alt: 'Square feed visual placeholder' },
    ],
  };

  const extras = fallbackPool[cat.slug] || [
    { url: ASSETS.editorialPoster, title: `${cat.name} Study 01`, alt: `${cat.name} visual placeholder` },
    { url: ASSETS.brandingFlatlay, title: `${cat.name} Study 02`, alt: `${cat.name} visual placeholder` },
    { url: ASSETS.motionFrame, title: `${cat.name} Study 03`, alt: `${cat.name} visual placeholder` },
  ];

  let extraIdx = 0;
  while (slides.length < 3 && extraIdx < extras.length) {
    const ex = extras[extraIdx];
    const exId = `${cat.slug}-study-${extraIdx}`;
    const alreadyUsed = ex.url && slides.some((s) => s.imageUrl === ex.url);
    if (!alreadyUsed) {
      slides.push({
        id: exId,
        imageUrl: ex.url,
        imageAlt: ex.alt,
        title: ex.title,
        categoryLabel: cat.name,
        year: '2026',
        caption: 'Exhibition placeholder — replace with real work in /admin',
        accentColor: cat.accentHex,
        isPlaceholder: true,
        isVideo: ex.isVideo,
      });
      if (catProjects[0]) {
        projectBySlideId[exId] = catProjects[0];
      }
    }
    extraIdx++;
  }

  return { slides, projectBySlideId };
}

export const WorksGallery: React.FC<Props> = ({
  projects,
  categories,
  activeFilter,
  onChangeFilter,
  onOpenProject,
}) => {
  const isAll = activeFilter === 'all';
  const activeCategory = categories.find((c) => c.slug === activeFilter);

  const filterOptions = [
    { slug: 'all', label: 'All Collections' },
    ...categories.map((c) => ({
      slug: c.slug,
      label: c.name,
    })),
  ];

  const categoriesToRender = useMemo(() => {
    if (isAll) return categories;
    return activeCategory ? [activeCategory] : [];
  }, [isAll, categories, activeCategory]);

  return (
    <section
      id="works"
      className="relative scroll-mt-28 py-20 md:py-28 bg-[#F2F4F8] overflow-x-clip"
    >
      {/* Header & Interactive Rounded Category Switcher */}
      <div className="max-w-[1380px] mx-auto px-5 md:px-10 mb-12 md:mb-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="font-editorial italic text-xl sm:text-2xl text-[#2450FF] mb-1.5">
              Curated Exhibitions
            </p>
            <h2
              className="font-display font-extrabold text-[#0D1429] tracking-[-0.04em] leading-[0.95]"
              style={{ fontSize: 'clamp(2.3rem, 4.6vw, 4.1rem)' }}
            >
              Selected Works
            </h2>
          </div>

          <p className="text-sm text-[#4E5970] max-w-md leading-relaxed">
            Each discipline has its own interactive carousel. Swipe on touch screens, drag on desktop, or use arrows and keyboard keys.
          </p>
        </div>

        {/* Soft Scrollable Category Selector */}
        <div
          role="tablist"
          aria-label="Select portfolio collection"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2"
        >
          {filterOptions.map((opt) => {
            const active = activeFilter === opt.slug;
            return (
              <button
                key={opt.slug}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeFilter(opt.slug)}
                className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0D1429] text-white shadow-[0_12px_28px_-10px_rgba(13,20,41,0.38)]'
                    : 'bg-white text-[#4E5970] hover:text-[#0D1429] hover:bg-white/90 shadow-[0_4px_14px_rgba(13,20,41,0.05)]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Independent Per-Category Interactive Carousels */}
      <div
        key={activeFilter}
        className="collection-reveal space-y-16 md:space-y-24"
      >
        {categoriesToRender.map((cat, idx) => {
          const catProjects = filterAndSortProjects(projects, cat.slug);
          const { slides, projectBySlideId } = buildCategorySlides(cat, catProjects);
          // Alternate dark midnight stage for Motion & Video bands for cinematic pacing
          const isDarkBand =
            !isAll
              ? cat.slug === 'motion-design' || cat.slug === 'video'
              : idx === 3 || idx === 4;

          return (
            <div
              key={cat.id}
              id={`collection-${cat.slug}`}
              className={`relative transition-colors duration-500 ${
                isDarkBand
                  ? 'mx-3 sm:mx-6 md:mx-10 rounded-[40px] sm:rounded-[52px] bg-[#0D1429] text-white py-14 md:py-20 overflow-hidden shadow-[0_40px_90px_-30px_rgba(13,20,41,0.45)]'
                  : 'py-4 md:py-6'
              }`}
            >
              {isDarkBand && (
                <div
                  aria-hidden="true"
                  className="organic-blob pointer-events-none absolute -top-24 right-[-10%] w-[480px] h-[480px] opacity-40"
                  style={{
                    background: `radial-gradient(circle, ${cat.accentHex || '#2450FF'} 0%, transparent 72%)`,
                  }}
                />
              )}

              <div className="relative z-10 max-w-[1380px] mx-auto px-5 md:px-10 mb-7 md:mb-9 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="flex items-baseline gap-4">
                  <span
                    className={`font-editorial italic text-2xl sm:text-3xl tabular-nums ${
                      isDarkBand ? 'text-[#96B0FF]' : 'text-[#2450FF]'
                    }`}
                  >
                    {cat.code}
                  </span>
                  <div>
                    <h3
                      className={`font-display text-2xl sm:text-4xl font-bold tracking-[-0.03em] leading-none ${
                        isDarkBand ? 'text-white' : 'text-[#0D1429]'
                      }`}
                    >
                      {cat.name}
                    </h3>
                    <p
                      className={`mt-2 text-sm max-w-xl leading-relaxed ${
                        isDarkBand ? 'text-slate-300' : 'text-[#4E5970]'
                      }`}
                    >
                      {cat.description}
                    </p>
                  </div>
                </div>

                {!isAll && (
                  <button
                    type="button"
                    onClick={() => onChangeFilter('all')}
                    className={`self-start sm:self-end px-4 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      isDarkBand
                        ? 'bg-white/10 hover:bg-white/20 text-white'
                        : 'bg-white hover:bg-[#0D1429] hover:text-white text-[#0D1429] shadow-sm'
                    }`}
                  >
                    View all collections
                  </button>
                )}
              </div>

              {/* Independent SpringCarousel Instance for this Category */}
              <div className="relative z-10 w-full">
                <SpringCarousel
                  slides={slides}
                  ariaLabel={`${cat.name} collection carousel`}
                  darkSurface={isDarkBand}
                  variant={!isAll ? 'hero' : 'showcase'}
                  actionLabel="Open Case Study"
                  onSlideAction={(slide) => {
                    const matched = projectBySlideId[slide.id] || catProjects[0];
                    if (matched) onOpenProject(matched);
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
