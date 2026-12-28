import React, { useMemo } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { ASSETS } from '../data/defaultContent';
import type { PortfolioProject, SiteSettings } from '../types';
import { SpringCarousel, type CarouselSlide } from './SpringCarousel';

interface Props {
  settings: SiteSettings;
  featuredProjects: PortfolioProject[];
  onExploreWork: () => void;
  onOpenProject: (project: PortfolioProject) => void;
}

export const HeroSection: React.FC<Props> = ({
  settings,
  featuredProjects,
  onExploreWork,
  onOpenProject,
}) => {
  const heroSlides: CarouselSlide[] = useMemo(() => {
    const items = featuredProjects.length > 0 ? featuredProjects : [];
    const mapped: CarouselSlide[] = items.map((p) => ({
      id: `hero-${p.id}`,
      imageUrl: p.coverImage || undefined,
      imageAlt: p.coverAlt || p.title,
      title: p.title,
      categoryLabel: p.category.replace(/-/g, ' '),
      year: p.year,
      caption: p.shortDescription,
      accentColor: p.accentColor,
      isPlaceholder: p.isPlaceholder,
      isVideo: p.category === 'motion-design' || p.category === 'video',
    }));

    // Ensure rich multi-slide showcase feel even if fewer featured projects exist
    if (mapped.length < 4) {
      mapped.push({
        id: 'hero-study-object',
        imageUrl: ASSETS.introObject,
        imageAlt: 'Sculptural obsidian and cobalt glass prism study placeholder',
        title: 'Sculptural Light Study',
        categoryLabel: 'Art Direction',
        year: '2026',
        isPlaceholder: true,
        accentColor: '#2450FF',
      });
    }
    return mapped;
  }, [featuredProjects]);

  const handleSlideAction = (_slide: CarouselSlide, idx: number) => {
    const project = featuredProjects[idx];
    if (project) {
      onOpenProject(project);
    } else {
      onExploreWork();
    }
  };

  return (
    <section
      id="home"
      className="relative min-h-[100svh] pt-24 md:pt-26 pb-8 overflow-hidden bg-[#F2F4F8]"
    >
      {/* Organic Floating Ambient Shapes */}
      <div
        aria-hidden="true"
        className="organic-blob pointer-events-none absolute -top-28 right-[-8%] w-[620px] h-[620px] opacity-60"
        style={{
          background:
            'radial-gradient(circle, rgba(36,80,255,0.2) 0%, rgba(164,187,255,0.14) 50%, transparent 74%)',
        }}
      />
      <div
        aria-hidden="true"
        className="organic-blob-alt pointer-events-none absolute top-[38%] -left-32 w-[480px] h-[480px] opacity-55"
        style={{
          background:
            'radial-gradient(circle, rgba(240,78,69,0.14) 0%, rgba(255,196,192,0.1) 52%, transparent 76%)',
        }}
      />

      {/* Editorial Headline Band */}
      <div className="relative z-10 max-w-[1380px] mx-auto px-5 md:px-10 mb-5 md:mb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="max-w-3xl">
          <p className="text-[11px] uppercase tracking-[0.18em] font-semibold text-[#4E5970] mb-2">
            SHOFELA — Independent Creative Portfolio
          </p>
          <h1
            className="font-display font-extrabold text-[#0D1429] tracking-[-0.04em] leading-[0.94]"
            style={{
              fontSize: 'clamp(2.35rem, 4.9vw, 4.65rem)',
              textWrap: 'balance',
            }}
          >
            {settings.heroHeadlineLine1}{' '}
            <span className="font-editorial italic font-normal text-[#2450FF]">
              {settings.heroHeadlineLine2}
            </span>
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-4 max-w-sm">
          <p className="text-sm sm:text-base text-[#4E5970] leading-relaxed lg:text-right">
            {settings.heroSubtext}
          </p>
          <button
            type="button"
            onClick={onExploreWork}
            className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#0D1429] hover:bg-[#2450FF] text-white text-xs font-semibold shadow-[0_14px_30px_-10px_rgba(13,20,41,0.3)] transition-all cursor-pointer whitespace-nowrap"
          >
            <span>Explore My Work</span>
            <ArrowUpRight
              className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Massive Swipeable Hero Artwork Carousel (Images Are the Star!) */}
      <div className="relative z-10 w-full">
        <SpringCarousel
          slides={heroSlides}
          ariaLabel="Featured creative works"
          variant="hero"
          onSlideAction={handleSlideAction}
          actionLabel="Open Case Study"
        />
      </div>

      {/* Quiet Scroll Hint */}
      <div className="relative z-10 max-w-[1380px] mx-auto px-5 md:px-10 mt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#4E5970]">
        <button
          type="button"
          onClick={onExploreWork}
          className="inline-flex items-center gap-2 text-[#0D1429] hover:text-[#2450FF] font-medium transition-colors cursor-pointer"
        >
          <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Swipe artworks or scroll to browse collections</span>
        </button>

        <div className="flex items-center gap-2.5">
          <span>Graphic Design</span>
          <span aria-hidden="true">·</span>
          <span>Branding</span>
          <span aria-hidden="true">·</span>
          <span>Motion</span>
          <span aria-hidden="true">·</span>
          <span>Illustration</span>
        </div>
      </div>
    </section>
  );
};
