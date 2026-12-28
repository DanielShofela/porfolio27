import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { ASSETS } from '../data/defaultContent';
import type { PortfolioProject, SiteSettings } from '../types';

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
  const sectionRef = useRef<HTMLElement>(null);
  const layerRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const heroPoster = featuredProjects[0];
  const heroIdentity = featuredProjects[1];
  const heroMotion = featuredProjects[2];
  const heroIllust = featuredProjects[3];

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-reveal',
        { y: 36, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.75, stagger: 0.09, ease: 'power3.out' }
      );
      gsap.fromTo(
        '.hero-plate',
        { y: 42, opacity: 0, scale: 0.96 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.85,
          stagger: 0.11,
          ease: 'power3.out',
          delay: 0.12,
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || window.innerWidth < 1024) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

    const depths = [18, -14, 24, -20];
    layerRefs.current.forEach((el, idx) => {
      if (!el) return;
      const d = depths[idx] || 12;
      gsap.to(el, {
        x: nx * d,
        y: ny * (d * 0.7),
        duration: 0.65,
        ease: 'power2.out',
      });
    });
  };

  const handleMouseLeave = () => {
    layerRefs.current.forEach((el) => {
      if (!el) return;
      gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: 'power3.out' });
    });
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-[100svh] pt-24 md:pt-28 pb-16 px-5 md:px-10 flex flex-col justify-between bg-[#06070B] exhibition-grain overflow-hidden"
    >
      {/* Subtle architectural gradient depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 55% at 75% 42%, rgba(46, 91, 255, 0.2) 0%, rgba(11, 18, 36, 0.4) 45%, transparent 75%), radial-gradient(circle at 12% 85%, rgba(255, 77, 77, 0.08) 0%, transparent 40%)',
        }}
      />

      <div className="relative z-10 max-w-[1440px] w-full mx-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
        {/* Left Typographic Composition */}
        <div className="lg:col-span-5 flex flex-col items-start min-w-0">
          <p className="hero-reveal font-editorial italic text-xl sm:text-2xl text-[#4D74FF] mb-4">
            SHOFELA — Independent Visual Practice
          </p>

          <h1
            className="hero-reveal font-display font-extrabold text-white tracking-[-0.035em] leading-[0.98]"
            style={{
              fontSize: 'clamp(2.35rem, 4.1vw, 4.05rem)',
              textWrap: 'balance',
            }}
          >
            <span className="block">{settings.heroHeadlineLine1}</span>
            <span className="block text-[#F5F7FB]">
              {settings.heroHeadlineLine2}
            </span>
          </h1>

          <p className="hero-reveal mt-6 text-base md:text-lg text-slate-300 leading-relaxed max-w-md">
            {settings.heroSubtext}
          </p>

          <div className="hero-reveal mt-8 flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={onExploreWork}
              className="group inline-flex items-center gap-3 px-7 py-3.5 bg-[#2E5BFF] hover:bg-[#4D74FF] text-white text-sm font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Explore My Work</span>
              <ArrowUpRight
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </button>
            <a
              href="#about"
              className="text-sm text-slate-300 hover:text-white underline underline-offset-4 decoration-white/25 hover:decoration-[#FF4D4D] transition-colors whitespace-nowrap"
            >
              Read studio note
            </a>
          </div>
        </div>

        {/* Right Art-Directed Overlapping Collage */}
        <div
          className="lg:col-span-7 relative w-full h-[460px] sm:h-[560px] lg:h-[620px]"
          style={{ perspective: '1200px' }}
        >
          {/* Plate 1: Vertical Poster (Back-left center anchor) */}
          <button
            ref={(el) => {
              layerRefs.current[0] = el;
            }}
            type="button"
            onClick={() => heroPoster && onOpenProject(heroPoster)}
            aria-label={heroPoster ? `Open ${heroPoster.title}` : 'Exhibition poster plate'}
            className="hero-plate group absolute left-[10%] sm:left-[15%] top-[4%] w-[48%] sm:w-[38%] aspect-[3/4] border border-white/15 bg-[#0B1224] shadow-[0_32px_64px_rgba(0,0,0,0.65)] overflow-hidden text-left cursor-pointer z-20 transition-[border-color] duration-300 hover:border-[#2E5BFF]"
          >
            <img
              src={heroPoster?.coverImage || ASSETS.editorialPoster}
              alt={heroPoster?.coverAlt || 'Graphic design poster placeholder'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
            />
            <div className="absolute inset-x-0 top-0 p-3.5 bg-gradient-to-b from-black/80 via-black/35 to-transparent flex items-center gap-2">
              <span className="text-[11px] text-[#4D74FF] font-semibold tabular-nums shrink-0">
                01
              </span>
              <span className="text-xs font-medium text-white truncate">
                {heroPoster?.title || 'Poster Slot 01'}
              </span>
            </div>
          </button>

          {/* Plate 2: Branding Stationery (Upper right overlapping) */}
          <button
            ref={(el) => {
              layerRefs.current[1] = el;
            }}
            type="button"
            onClick={() => heroIdentity && onOpenProject(heroIdentity)}
            aria-label={heroIdentity ? `Open ${heroIdentity.title}` : 'Branding identity plate'}
            className="hero-plate group absolute right-0 sm:right-[2%] top-[12%] w-[48%] sm:w-[44%] aspect-[4/3] border border-white/15 bg-[#0B1224] shadow-[0_28px_56px_rgba(0,0,0,0.65)] overflow-hidden text-left cursor-pointer z-10 transition-[border-color] duration-300 hover:border-white"
          >
            <img
              src={heroIdentity?.coverImage || ASSETS.brandingFlatlay}
              alt={heroIdentity?.coverAlt || 'Branding identity mockup placeholder'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
            />
            <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex items-center justify-end gap-2">
              <span className="text-xs font-medium text-white truncate">
                {heroIdentity?.title || 'Identity Slot 02'}
              </span>
              <span className="text-[11px] text-slate-300 tabular-nums shrink-0">
                02
              </span>
            </div>
          </button>

          {/* Plate 3: Motion Frame (Bottom right wide) */}
          <button
            ref={(el) => {
              layerRefs.current[2] = el;
            }}
            type="button"
            onClick={() => heroMotion && onOpenProject(heroMotion)}
            aria-label={heroMotion ? `Open ${heroMotion.title}` : 'Motion design plate'}
            className="hero-plate group absolute right-[2%] sm:right-[6%] bottom-[6%] w-[64%] sm:w-[52%] aspect-[16/9] border border-white/20 bg-[#0B1224] shadow-[0_36px_72px_rgba(0,0,0,0.75)] overflow-hidden text-left cursor-pointer z-30 transition-[border-color] duration-300 hover:border-[#4D74FF]"
          >
            <img
              src={heroMotion?.coverImage || ASSETS.motionFrame}
              alt={heroMotion?.coverAlt || 'Motion design frame placeholder'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
            />
            <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-black/85 via-black/45 to-transparent flex items-end justify-between gap-2">
              <span className="text-xs font-medium text-white truncate">
                {heroMotion?.title || 'Motion Slot 03'}
              </span>
              <span className="text-[11px] text-slate-300 tabular-nums shrink-0">
                03
              </span>
            </div>
          </button>

          {/* Plate 4: Illustration Square (Lower left foreground accent) */}
          <button
            ref={(el) => {
              layerRefs.current[3] = el;
            }}
            type="button"
            onClick={() => heroIllust && onOpenProject(heroIllust)}
            aria-label={heroIllust ? `Open ${heroIllust.title}` : 'Illustration plate'}
            className="hero-plate group absolute left-0 sm:left-[4%] bottom-[8%] w-[34%] sm:w-[25%] aspect-square border border-[#FF4D4D]/45 bg-[#0B1224] shadow-[0_24px_48px_rgba(0,0,0,0.7)] overflow-hidden text-left cursor-pointer z-40 transition-[border-color] duration-300 hover:border-[#FF4D4D]"
          >
            <img
              src={heroIllust?.coverImage || ASSETS.illustrationArch}
              alt={heroIllust?.coverAlt || 'Digital illustration placeholder'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
            />
          </button>
        </div>
      </div>

      {/* Bottom Scroll Cue + Exhibition Note */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto pt-8 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
        <button
          type="button"
          onClick={onExploreWork}
          className="inline-flex items-center gap-2.5 text-slate-300 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowDown className="w-3.5 h-3.5 text-[#4D74FF]" aria-hidden="true" />
          <span>Scroll to explore exhibition</span>
        </button>

        <div className="flex items-center gap-3">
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
