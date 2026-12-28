import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';
import { ASSETS } from '../data/defaultContent';

interface Props {
  onEnter: () => void;
  onSkip: () => void;
}

const DISCIPLINES = [
  'GRAPHIC DESIGN',
  'BRANDING',
  'MOTION DESIGN',
  'VIDEO EDITING',
  'ILLUSTRATION',
];

export const CinematicIntro: React.FC<Props> = ({ onEnter, onSkip }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const objectRef = useRef<HTMLDivElement>(null);
  const leftPlateRef = useRef<HTMLDivElement>(null);
  const rightPlateRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.fromTo(
        '.intro-word-letter',
        { y: 64, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.72, stagger: 0.045 }
      )
        .fromTo(
          objectRef.current,
          { scale: 0.88, opacity: 0, rotateY: -12 },
          { scale: 1, opacity: 1, rotateY: 0, duration: 0.9 },
          '-=0.55'
        )
        .fromTo(
          [leftPlateRef.current, rightPlateRef.current],
          { y: 36, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.75, stagger: 0.1 },
          '-=0.65'
        )
        .fromTo(
          '.intro-meta',
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, stagger: 0.08 },
          '-=0.45'
        );

      gsap.to(objectRef.current, {
        y: -12,
        duration: 3.4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const handlePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const x = (e.clientX / window.innerWidth - 0.5) * 2;
    const y = (e.clientY / window.innerHeight - 0.5) * 2;

    if (objectRef.current) {
      gsap.to(objectRef.current, {
        x: x * 18,
        y: y * 14,
        rotateY: x * 8,
        rotateX: -y * 6,
        duration: 0.6,
        ease: 'power2.out',
      });
    }
    if (leftPlateRef.current) {
      gsap.to(leftPlateRef.current, {
        x: -x * 24,
        y: -y * 16,
        duration: 0.7,
        ease: 'power2.out',
      });
    }
    if (rightPlateRef.current) {
      gsap.to(rightPlateRef.current, {
        x: x * 28,
        y: -y * 18,
        duration: 0.7,
        ease: 'power2.out',
      });
    }
  };

  const handleEnterWithTransition = () => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) {
      onEnter();
      return;
    }
    gsap.to(rootRef.current, {
      opacity: 0,
      scale: 1.03,
      duration: 0.45,
      ease: 'power2.inOut',
      onComplete: onEnter,
    });
  };

  return (
    <div
      ref={rootRef}
      onMouseMove={handlePointerMove}
      role="dialog"
      aria-modal="true"
      aria-label="SHOFELA portfolio cover"
      className="fixed inset-0 z-50 bg-[#06070B] text-[#F5F7FB] overflow-hidden flex flex-col justify-between p-6 md:p-10 exhibition-grain"
      style={{ perspective: '1200px' }}
    >
      {/* Ambient midnight + electric radial light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 52% 46%, rgba(46, 91, 255, 0.22) 0%, rgba(11, 18, 36, 0.35) 38%, rgba(6, 7, 11, 0.96) 76%)',
        }}
      />

      {/* Top Cover Bar */}
      <div className="relative z-20 flex items-center justify-between gap-4">
        <div className="intro-meta flex items-center gap-3">
          <span className="font-display font-bold tracking-tight text-lg text-white">
            SHOFELA
          </span>
          <span className="hidden sm:inline text-xs text-slate-400">
            / Visual Exhibition
          </span>
        </div>

        <button
          type="button"
          onClick={onSkip}
          className="intro-meta text-xs md:text-sm text-slate-300 hover:text-white underline underline-offset-4 decoration-white/30 hover:decoration-[#FF4D4D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Skip intro
        </button>
      </div>

      {/* Center Cover Composition */}
      <div className="relative z-10 flex-1 flex items-center justify-center my-4 min-h-0">
        {/* Left floating art plate */}
        <div
          ref={leftPlateRef}
          aria-hidden="true"
          className="hidden lg:block absolute left-[4%] top-[18%] w-44 xl:w-52 aspect-[3/4] border border-white/15 bg-[#0B1224] shadow-2xl overflow-hidden"
          style={{ transform: 'rotate(-5deg)' }}
        >
          <img
            src={ASSETS.editorialPoster}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-90"
          />
        </div>

        {/* Right floating art plate */}
        <div
          ref={rightPlateRef}
          aria-hidden="true"
          className="hidden lg:block absolute right-[4%] bottom-[16%] w-52 xl:w-64 aspect-[16/10] border border-white/15 bg-[#0B1224] shadow-2xl overflow-hidden"
          style={{ transform: 'rotate(4deg)' }}
        >
          <img
            src={ASSETS.motionFrame}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-90"
          />
        </div>

        {/* Sculptural centerpiece behind/around giant PORTFOLIO word */}
        <div
          ref={objectRef}
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <div
            className="relative w-64 sm:w-80 md:w-[360px] lg:w-[400px] aspect-[3/4] overflow-hidden opacity-90"
            style={{
              maskImage: 'radial-gradient(ellipse 62% 66% at 50% 50%, black 38%, transparent 88%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 62% 66% at 50% 50%, black 38%, transparent 88%)',
            }}
          >
            <img
              src={ASSETS.introObject}
              alt=""
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover mix-blend-lighten"
            />
          </div>
        </div>

        {/* Oversized Cover Wordmark */}
        <div className="relative z-20 text-center w-full max-w-[1360px] mx-auto px-2 select-none">
          <p className="intro-meta font-editorial italic text-lg sm:text-2xl text-slate-200 mb-3 tracking-wide">
            Creative Archive &amp; Visual Direction
          </p>
          <h1
            className="font-display font-extrabold text-white tracking-[-0.03em] leading-[0.9] flex justify-center whitespace-nowrap"
            style={{ fontSize: 'clamp(2.15rem, 8.6vw, 8.2rem)' }}
          >
            {'PORTFOLIO'.split('').map((char, idx) => (
              <span
                key={idx}
                className="intro-word-letter inline-block"
              >
                {char}
              </span>
            ))}
          </h1>
          <div className="intro-meta mt-5 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 text-xs sm:text-sm tracking-[0.2em] text-slate-200">
            <span className="font-semibold text-white">SHOFELA</span>
            <span aria-hidden="true" className="hidden sm:inline text-[#FF4D4D]">
              /
            </span>
            <span>GRAPHIC DESIGNER / VISUAL CREATOR</span>
          </div>

          <div className="intro-meta mt-8 flex justify-center">
            <button
              type="button"
              onClick={handleEnterWithTransition}
              className="group inline-flex items-center gap-3 px-7 py-3.5 bg-[#2E5BFF] hover:bg-[#4D74FF] text-white text-sm font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Enter Portfolio</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Discipline Index */}
      <div className="relative z-20 border-t border-white/10 pt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[11px] sm:text-xs tracking-[0.16em] text-slate-300">
        {DISCIPLINES.map((discipline, idx) => (
          <span key={discipline} className="intro-meta flex items-center gap-3 whitespace-nowrap">
            <span className="text-[#4D74FF] tabular-nums">0{idx + 1}</span>
            <span>{discipline}</span>
          </span>
        ))}
      </div>
    </div>
  );
};
