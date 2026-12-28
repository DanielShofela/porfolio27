import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';
import { ASSETS } from '../data/defaultContent';

interface Props {
  onEnter: () => void;
  onSkip: () => void;
}

const DISCIPLINES = [
  'Graphic Design',
  'Branding',
  'Motion Design',
  'Video Editing',
  'Illustration',
];

export const CinematicIntro: React.FC<Props> = ({ onEnter, onSkip }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const leftCardRef = useRef<HTMLDivElement>(null);
  const rightCardRef = useRef<HTMLDivElement>(null);
  const centerCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.fromTo(
        '.intro-fade',
        { y: 26, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, stagger: 0.07 }
      ).fromTo(
        [leftCardRef.current, centerCardRef.current, rightCardRef.current],
        { y: 42, scale: 0.9, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.85, stagger: 0.1 },
        '-=0.55'
      );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const handlePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || window.innerWidth < 1024) return;
    const x = (e.clientX / window.innerWidth - 0.5) * 2;
    const y = (e.clientY / window.innerHeight - 0.5) * 2;

    if (leftCardRef.current) {
      gsap.to(leftCardRef.current, { x: -x * 20, y: -y * 14, duration: 0.7, ease: 'power2.out' });
    }
    if (rightCardRef.current) {
      gsap.to(rightCardRef.current, { x: x * 24, y: -y * 16, duration: 0.7, ease: 'power2.out' });
    }
    if (centerCardRef.current) {
      gsap.to(centerCardRef.current, { x: x * 12, y: y * 10, duration: 0.65, ease: 'power2.out' });
    }
  };

  const handleEnter = () => {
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
      className="fixed inset-0 z-50 bg-[#F2F4F8] text-[#0D1429] overflow-hidden flex flex-col justify-between p-6 md:p-10"
    >
      {/* Organic Soft Morphing Background Blobs */}
      <div
        aria-hidden="true"
        className="organic-blob pointer-events-none absolute -top-24 -right-24 w-[520px] h-[520px] opacity-55"
        style={{
          background:
            'radial-gradient(circle, rgba(36,80,255,0.22) 0%, rgba(164,187,255,0.16) 50%, transparent 75%)',
        }}
      />
      <div
        aria-hidden="true"
        className="organic-blob-alt pointer-events-none absolute -bottom-28 -left-24 w-[480px] h-[480px] opacity-50"
        style={{
          background:
            'radial-gradient(circle, rgba(240,78,69,0.18) 0%, rgba(255,196,192,0.12) 52%, transparent 76%)',
        }}
      />

      {/* Top Cover Bar */}
      <div className="relative z-20 flex items-center justify-between gap-4">
        <span className="intro-fade font-display font-bold text-lg tracking-tight text-[#0D1429]">
          SHOFELA
        </span>

        <button
          type="button"
          onClick={onSkip}
          className="intro-fade px-4 py-2 rounded-full bg-white/75 hover:bg-white text-xs font-medium text-[#0D1429] shadow-[0_6px_20px_rgba(13,20,41,0.06)] transition-all cursor-pointer"
        >
          Skip intro
        </button>
      </div>

      {/* Center Layered Composition */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center my-4 min-h-0">
        {/* Left floating rounded visual */}
        <div
          ref={leftCardRef}
          aria-hidden="true"
          className="hidden lg:block absolute left-[4%] xl:left-[7%] top-[16%] w-48 xl:w-56 aspect-[3/4] rounded-[32px] overflow-hidden shadow-[0_32px_68px_-18px_rgba(13,20,41,0.26)] -rotate-6"
        >
          <img
            src={ASSETS.editorialPoster}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Right floating rounded visual */}
        <div
          ref={rightCardRef}
          aria-hidden="true"
          className="hidden lg:block absolute right-[4%] xl:right-[7%] bottom-[14%] w-56 xl:w-64 aspect-[4/3] rounded-[32px] overflow-hidden shadow-[0_32px_68px_-18px_rgba(13,20,41,0.24)] rotate-6"
        >
          <img
            src={ASSETS.motionFrame}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Top sculptural rounded arch card */}
        <div
          ref={centerCardRef}
          aria-hidden="true"
          className="mb-6 w-32 sm:w-40 md:w-44 aspect-[4/5] rounded-[999px] overflow-hidden shadow-[0_30px_60px_-15px_rgba(36,80,255,0.3)] gentle-float"
        >
          <img
            src={ASSETS.illustrationArch}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        <p className="intro-fade font-editorial italic text-xl sm:text-2xl text-[#2450FF] mb-2">
          Visual Direction &amp; Creative Exhibition
        </p>

        <h1
          className="intro-fade font-display font-extrabold text-[#0D1429] tracking-[-0.04em] leading-[0.92] text-center"
          style={{ fontSize: 'clamp(3rem, 10vw, 8.2rem)' }}
        >
          PORTFOLIO
        </h1>

        <p className="intro-fade mt-4 text-xs sm:text-sm tracking-[0.16em] uppercase text-[#4E5970] text-center">
          <span className="font-semibold text-[#0D1429]">SHOFELA</span>
          <span aria-hidden="true" className="mx-3 text-[#F04E45]">
            ·
          </span>
          Graphic Designer &amp; Visual Creator
        </p>

        <button
          type="button"
          onClick={handleEnter}
          className="intro-fade group mt-8 inline-flex items-center gap-3 px-8 py-4 rounded-full bg-[#0D1429] hover:bg-[#2450FF] text-white text-sm font-semibold shadow-[0_18px_40px_-12px_rgba(13,20,41,0.4)] transition-all duration-300 cursor-pointer"
        >
          <span>Enter Portfolio</span>
          <ArrowRight
            className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Bottom Clean Discipline Line */}
      <div className="relative z-20 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#4E5970]">
        {DISCIPLINES.map((discipline, idx) => (
          <span key={discipline} className="intro-fade flex items-center gap-2 whitespace-nowrap">
            <span className="text-[#2450FF] tabular-nums font-medium">0{idx + 1}</span>
            <span>{discipline}</span>
          </span>
        ))}
      </div>
    </div>
  );
};
