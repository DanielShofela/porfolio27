import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Film, Layers, Play } from 'lucide-react';
import {
  applyRubberBand,
  clampSlideIndex,
  computeSlideTransform,
  resolveSwipeTarget,
  stepSpring,
} from '../utils/carouselMath';

export interface CarouselSlide {
  id: string;
  imageUrl?: string;
  imageAlt: string;
  title: string;
  categoryLabel?: string;
  year?: string;
  caption?: string;
  accentColor?: string;
  isPlaceholder?: boolean;
  isVideo?: boolean;
}

interface Props {
  slides: CarouselSlide[];
  ariaLabel: string;
  darkSurface?: boolean;
  variant?: 'hero' | 'showcase' | 'gallery';
  onSlideAction?: (slide: CarouselSlide, index: number) => void;
  onActiveChange?: (index: number) => void;
  actionLabel?: string;
}

export const SpringCarousel: React.FC<Props> = ({
  slides,
  ariaLabel,
  darkSurface = false,
  variant = 'showcase',
  onSlideAction,
  onActiveChange,
  actionLabel = 'View Case Study',
}) => {
  const count = slides.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const [isDraggingUI, setIsDraggingUI] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const captionRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Physics state kept in refs for 60fps zero-rerender DOM updates
  const positionRef = useRef(0);
  const velocityRef = useRef(0);
  const targetRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number>(0);

  // Gesture state
  const pointerIdRef = useRef<number | null>(null);
  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const dragStartPosRef = useRef(0);
  const dragStartIndexRef = useRef(0);
  const lockedHorizontalRef = useRef(false);
  const movedDistRef = useRef(0);
  const lastMoveTimeRef = useRef(0);
  const lastMovePosRef = useRef(0);
  const dragVelocityRef = useRef(0);

  const getReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const getSpacing = useCallback(() => {
    const width = stageRef.current?.clientWidth || 1200;
    if (width < 640) return 86;
    if (variant === 'hero') return 78;
    if (variant === 'gallery') return 84;
    return 76;
  }, [variant]);

  const applyTransforms = useCallback(() => {
    const pos = positionRef.current;
    const spacing = getSpacing();
    const reduced = getReducedMotion();

    for (let i = 0; i < slideRefs.current.length; i++) {
      const el = slideRefs.current[i];
      if (!el) continue;
      const offset = i - pos;
      const absOffset = Math.abs(offset);
      const t = computeSlideTransform(offset, {
        spacingPercent: spacing,
        minScale: variant === 'hero' ? 0.78 : 0.8,
        reducedMotion: reduced,
      });

      el.style.transform = `translate3d(calc(-50% + ${t.translateXPercent}%), ${t.translateYPercent}%, 0) perspective(1400px) rotateY(${t.rotateYDeg}deg) scale(${t.scale})`;
      el.style.opacity = String(t.opacity);
      el.style.zIndex = String(t.zIndex);
      el.style.filter = 'none';
      el.style.visibility = t.isVisible ? 'visible' : 'hidden';
      el.style.pointerEvents = absOffset < 1.15 ? 'auto' : 'none';

      // Fade bottom captions out on side peeks so peeking cards show pure artwork
      const capEl = captionRefs.current[i];
      if (capEl) {
        const capOpacity =
          absOffset <= 0.14 ? 1 : absOffset >= 0.45 ? 0 : 1 - (absOffset - 0.14) / 0.31;
        capEl.style.opacity = String(capOpacity);
      }
    }
  }, [getSpacing, variant]);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startSpringLoop = useCallback(() => {
    stopLoop();
    lastFrameRef.current = performance.now();

    const tick = (now: number) => {
      const dt = Math.max(0.001, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;

      if (getReducedMotion()) {
        positionRef.current = targetRef.current;
        velocityRef.current = 0;
        applyTransforms();
        rafRef.current = null;
        return;
      }

      const next = stepSpring(
        positionRef.current,
        velocityRef.current,
        targetRef.current,
        dt,
        185,
        24
      );
      positionRef.current = next.position;
      velocityRef.current = next.velocity;
      applyTransforms();

      if (next.settled) {
        rafRef.current = null;
      } else {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [applyTransforms, stopLoop]);

  const goToIndex = useCallback(
    (rawIndex: number) => {
      const clamped = clampSlideIndex(rawIndex, count);
      targetRef.current = clamped;
      setActiveIndex(clamped);
      onActiveChange?.(clamped);
      startSpringLoop();
    },
    [count, onActiveChange, startSpringLoop]
  );

  // Reset cleanly when slide collection changes
  useEffect(() => {
    stopLoop();
    positionRef.current = 0;
    velocityRef.current = 0;
    targetRef.current = 0;
    setActiveIndex(0);
    applyTransforms();
  }, [count, slides[0]?.id, applyTransforms, stopLoop]);

  // Keep layout fresh on window resize
  useEffect(() => {
    const onResize = () => applyTransforms();
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      stopLoop();
    };
  }, [applyTransforms, stopLoop]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (count <= 1) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    pointerIdRef.current = e.pointerId;
    startXRef.current = e.clientX;
    startYRef.current = e.clientY;
    dragStartPosRef.current = positionRef.current;
    dragStartIndexRef.current = Math.round(targetRef.current);
    lockedHorizontalRef.current = false;
    movedDistRef.current = 0;
    lastMoveTimeRef.current = performance.now();
    lastMovePosRef.current = positionRef.current;
    dragVelocityRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId || count <= 1) return;

    const dx = e.clientX - startXRef.current;
    const dy = e.clientY - startYRef.current;
    movedDistRef.current = Math.max(movedDistRef.current, Math.hypot(dx, dy));

    if (!lockedHorizontalRef.current) {
      if (Math.hypot(dx, dy) < 6) return;
      if (Math.abs(dx) > Math.abs(dy) * 1.1) {
        lockedHorizontalRef.current = true;
        stopLoop();
        setIsDraggingUI(true);
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if pointer capture unsupported
        }
      } else {
        // Yield vertical gesture to page scroll
        pointerIdRef.current = null;
        return;
      }
    }

    const stageWidth = stageRef.current?.clientWidth || 900;
    const slideSpanPx = Math.max(240, stageWidth * (stageWidth < 640 ? 0.78 : 0.6));
    const rawPos = dragStartPosRef.current - dx / slideSpanPx;
    const dampedPos = applyRubberBand(rawPos, 0, count - 1, 0.28);

    const now = performance.now();
    const dt = Math.max(0.008, (now - lastMoveTimeRef.current) / 1000);
    dragVelocityRef.current = (dampedPos - lastMovePosRef.current) / dt;
    lastMoveTimeRef.current = now;
    lastMovePosRef.current = dampedPos;

    positionRef.current = dampedPos;
    applyTransforms();
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    const wasLocked = lockedHorizontalRef.current;
    pointerIdRef.current = null;
    lockedHorizontalRef.current = false;
    setIsDraggingUI(false);

    if (wasLocked) {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore capture release error
      }
      const resolved = resolveSwipeTarget(
        positionRef.current,
        dragVelocityRef.current,
        count - 1,
        dragStartIndexRef.current
      );
      velocityRef.current = Math.max(-5, Math.min(5, dragVelocityRef.current * 0.45));
      targetRef.current = resolved;
      setActiveIndex(resolved);
      onActiveChange?.(resolved);
      startSpringLoop();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToIndex(activeIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToIndex(activeIndex - 1);
    }
  };

  const handleCardClick = (slide: CarouselSlide, idx: number) => {
    if (movedDistRef.current > 8) return;
    if (idx !== activeIndex) {
      goToIndex(idx);
    } else if (onSlideAction) {
      onSlideAction(slide, idx);
    }
  };

  if (count === 0) return null;

  const activeSlide = slides[activeIndex] || slides[0];
  const stageHeightClass =
    variant === 'hero'
      ? 'h-[350px] sm:h-[455px] lg:h-[495px]'
      : variant === 'gallery'
        ? 'h-[340px] sm:h-[460px] lg:h-[540px]'
        : 'h-[325px] sm:h-[435px] lg:h-[500px]';

  const cardWidthClass =
    variant === 'hero'
      ? 'w-[80%] sm:w-[70%] lg:w-[58%]'
      : variant === 'gallery'
        ? 'w-[82%] sm:w-[74%] lg:w-[66%]'
        : 'w-[80%] sm:w-[72%] lg:w-[62%]';

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="relative w-full select-none outline-none focus-visible:ring-2 focus-visible:ring-[#2450FF]/50 rounded-[36px]"
    >
      {/* Interactive Stage */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        className={`relative w-full overflow-hidden ${stageHeightClass} ${
          isDraggingUI ? 'cursor-grabbing' : count > 1 ? 'cursor-grab' : 'cursor-default'
        }`}
        style={{ touchAction: 'pan-y' }}
      >
        {slides.map((slide, idx) => {
          const isCurrent = idx === activeIndex;
          const showImg = Boolean(slide.imageUrl) && !imgErrors[slide.id];
          const accent = slide.accentColor || '#2450FF';

          return (
            <div
              key={slide.id}
              ref={(el) => {
                slideRefs.current[idx] = el;
              }}
              data-carousel-slide={idx}
              aria-hidden={!isCurrent}
              className={`absolute inset-y-0 left-1/2 flex items-center justify-center will-change-transform ${cardWidthClass}`}
              style={{
                transformOrigin: 'center center',
              }}
            >
              <div
                onClick={() => handleCardClick(slide, idx)}
                role="button"
                tabIndex={isCurrent ? 0 : -1}
                aria-label={
                  isCurrent
                    ? `${slide.title}${onSlideAction ? ` — ${actionLabel}` : ''}`
                    : `Show ${slide.title}`
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleCardClick(slide, idx);
                  }
                }}
                className={`group relative w-full h-[90%] rounded-[28px] sm:rounded-[32px] overflow-hidden isolate transition-shadow duration-500 ${
                  isCurrent
                    ? darkSurface
                      ? 'shadow-[0_38px_85px_-20px_rgba(0,0,0,0.65)]'
                      : 'shadow-[0_34px_75px_-22px_rgba(13,20,41,0.28)]'
                    : 'shadow-[0_18px_40px_-18px_rgba(13,20,41,0.16)]'
                } ${darkSurface ? 'bg-[#121B36]' : 'bg-[#E3E7F0]'}`}
                style={{ clipPath: 'inset(0 round 32px)' }}
              >
                {showImg ? (
                  <>
                    <img
                      src={slide.imageUrl}
                      alt={slide.imageAlt}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setImgErrors((prev) => ({ ...prev, [slide.id]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#0D1429]/82 via-[#0D1429]/22 to-transparent opacity-90 group-hover:opacity-100 transition-opacity"
                    />
                  </>
                ) : (
                  <CustomOrganicArtwork slide={slide} accent={accent} />
                )}

                {slide.isVideo && (
                  <div
                    aria-hidden="true"
                    className="absolute top-6 right-6 w-12 h-12 rounded-full bg-white/90 text-[#0D1429] backdrop-blur-md flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110"
                  >
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </div>
                )}

                {/* Minimal Bottom Artwork Caption (Smoothly Fades on Side Peeks) */}
                <div
                  ref={(el) => {
                    captionRefs.current[idx] = el;
                  }}
                  className="absolute inset-x-0 bottom-0 p-5 sm:p-8 flex items-end justify-between gap-4 text-white transition-opacity duration-150"
                >
                  <div className="min-w-0">
                    {(slide.categoryLabel || slide.year || slide.isPlaceholder) && (
                      <p className="text-[11px] sm:text-xs text-white/85 tracking-[0.06em] mb-1.5 flex items-center gap-2 flex-wrap">
                        {slide.categoryLabel && <span>{slide.categoryLabel}</span>}
                        {slide.year && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{slide.year}</span>
                          </>
                        )}
                        {slide.isPlaceholder && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#FFACA6] font-medium">Studio Placeholder</span>
                          </>
                        )}
                      </p>
                    )}
                    <h3 className="font-display text-xl sm:text-2xl md:text-3xl font-bold leading-tight tracking-tight truncate">
                      {slide.title}
                    </h3>
                  </div>

                  {isCurrent && onSlideAction && (
                    <span className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/95 text-[#0D1429] text-xs font-semibold shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shadow-md">
                      <span>{actionLabel}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Controls & Refined Position Indicator */}
      <div className="mt-5 max-w-[1380px] mx-auto px-5 md:px-10 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <span
            className={`text-xs font-semibold tabular-nums tracking-[0.1em] ${
              darkSurface ? 'text-white' : 'text-[#0D1429]'
            }`}
          >
            {String(activeIndex + 1).padStart(2, '0')}
            <span className={darkSurface ? 'text-white/40 mx-1' : 'text-[#0D1429]/35 mx-1'}>
              /
            </span>
            <span className={darkSurface ? 'text-white/60' : 'text-[#0D1429]/55'}>
              {String(count).padStart(2, '0')}
            </span>
          </span>

          {/* Progress Dots */}
          {count > 1 && (
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Slide positions">
              {slides.map((s, idx) => {
                const isAct = idx === activeIndex;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={isAct}
                    aria-label={`Go to slide ${idx + 1}: ${s.title}`}
                    onClick={() => goToIndex(idx)}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      isAct
                        ? 'w-8 bg-[#2450FF]'
                        : darkSurface
                          ? 'w-2 bg-white/25 hover:bg-white/50'
                          : 'w-2 bg-[#0D1429]/20 hover:bg-[#0D1429]/45'
                    }`}
                  />
                );
              })}
            </div>
          )}

          {activeSlide?.caption && (
            <span
              className={`hidden md:inline text-xs truncate max-w-md ${
                darkSurface ? 'text-slate-300' : 'text-[#4E5970]'
              }`}
            >
              {activeSlide.caption}
            </span>
          )}
        </div>

        {/* Prev / Next Controls */}
        {count > 1 && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => goToIndex(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label={`Previous in ${ariaLabel}`}
              className={`w-11 h-11 rounded-full flex items-center justify-center transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                darkSurface
                  ? 'bg-white/10 hover:bg-white/20 text-white'
                  : 'bg-white hover:bg-[#2450FF] hover:text-white text-[#0D1429] shadow-[0_6px_18px_rgba(13,20,41,0.08)]'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => goToIndex(activeIndex + 1)}
              disabled={activeIndex === count - 1}
              aria-label={`Next in ${ariaLabel}`}
              className={`w-11 h-11 rounded-full flex items-center justify-center transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                darkSurface
                  ? 'bg-white/10 hover:bg-white/20 text-white'
                  : 'bg-white hover:bg-[#2450FF] hover:text-white text-[#0D1429] shadow-[0_6px_18px_rgba(13,20,41,0.08)]'
              }`}
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

function CustomOrganicArtwork({
  slide,
  accent,
}: {
  slide: CarouselSlide;
  accent: string;
}) {
  return (
    <div
      className="relative w-full h-full flex flex-col justify-between p-8 sm:p-12 overflow-hidden"
      style={{
        background: `radial-gradient(circle at 75% 28%, ${accent}66 0%, transparent 56%), linear-gradient(145deg, #0D1429 0%, #19264B 100%)`,
      }}
    >
      <div
        aria-hidden="true"
        className="organic-blob absolute -right-12 -top-12 w-72 h-72 opacity-55"
        style={{ background: `radial-gradient(circle, ${accent} 0%, transparent 72%)` }}
      />
      <div
        aria-hidden="true"
        className="organic-blob-alt absolute left-10 bottom-16 w-48 h-48 opacity-40"
        style={{ background: 'radial-gradient(circle, #F04E45 0%, transparent 72%)' }}
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 600 320"
        className="absolute inset-0 w-full h-full opacity-35 pointer-events-none"
      >
        <path
          d="M -20 220 C 120 120, 220 290, 360 170 C 460 80, 540 160, 640 100"
          fill="none"
          stroke="white"
          strokeWidth="1.5"
        />
        <circle cx="430" cy="118" r="56" fill="none" stroke="white" strokeWidth="1" />
        <rect x="76" y="88" width="128" height="128" rx="64" fill={accent} fillOpacity="0.45" />
      </svg>

      <div className="relative z-10 flex items-center gap-2 text-xs text-white/75">
        {slide.isVideo ? (
          <Film className="w-4 h-4" aria-hidden="true" />
        ) : (
          <Layers className="w-4 h-4" aria-hidden="true" />
        )}
        <span>{slide.isVideo ? 'Video Showreel Plate' : 'Curated Visual Plate'}</span>
      </div>

      <div className="relative z-10 pb-16">
        <p className="font-editorial italic text-2xl sm:text-4xl text-white/90">
          {slide.categoryLabel || 'Visual Experiment'}
        </p>
      </div>
    </div>
  );
}
