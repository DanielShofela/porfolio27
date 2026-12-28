import React, { useState } from 'react';
import { Film, Layers, Play } from 'lucide-react';
import type { PortfolioProject } from '../types';

interface Props {
  project: PortfolioProject;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}

export const ProjectArtworkCard: React.FC<Props> = ({
  project,
  className = '',
  imgClassName = '',
  priority = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(project.coverImage) && !imgFailed;

  if (showImage) {
    return (
      <div className={`relative overflow-hidden bg-[#0B1224] ${className}`}>
        <img
          src={project.coverImage}
          alt={project.coverAlt || project.title}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          onError={() => setImgFailed(true)}
          className={`w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${imgClassName}`}
        />
        {project.category === 'motion-design' || project.category === 'video' ? (
          <div
            aria-hidden="true"
            className="absolute bottom-4 right-4 w-10 h-10 bg-[#06070B]/80 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white"
          >
            <Play className="w-4 h-4 fill-current ml-0.5" />
          </div>
        ) : null}
      </div>
    );
  }

  // Bespoke typographic / Swiss geometric composition for slots without uploaded artwork
  const isVideo = project.category === 'video' || project.category === 'motion-design';
  const accent = project.accentColor || '#2E5BFF';

  if (isVideo) {
    return (
      <div
        className={`relative overflow-hidden bg-[#090D1A] border border-white/10 ${className}`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-80"
          style={{
            background: `radial-gradient(circle at 80% 30%, ${accent}33 0%, transparent 55%), linear-gradient(135deg, #06070B 0%, #0E1730 100%)`,
          }}
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 800 320"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full opacity-45"
        >
          <line x1="0" y1="80" x2="800" y2="80" stroke="rgba(255,255,255,0.12)" />
          <line x1="0" y1="160" x2="800" y2="160" stroke="rgba(255,255,255,0.12)" />
          <line x1="0" y1="240" x2="800" y2="240" stroke="rgba(255,255,255,0.12)" />
          <rect x="64" y="102" width="180" height="36" fill={accent} fillOpacity="0.65" />
          <rect x="260" y="102" width="90" height="36" fill="#F5F7FB" fillOpacity="0.22" />
          <rect x="140" y="176" width="320" height="36" fill="#2E5BFF" fillOpacity="0.55" />
          <rect x="480" y="176" width="160" height="36" fill="#F5F7FB" fillOpacity="0.16" />
          <line x1="392" y1="40" x2="392" y2="280" stroke="#FF4D4D" strokeWidth="2" />
          <polygon points="384,40 400,40 392,54" fill="#FF4D4D" />
        </svg>
        <div className="relative z-10 h-full w-full p-6 md:p-10 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-300 tracking-wide">
            <span className="inline-flex items-center gap-2">
              <Film className="w-3.5 h-3.5" aria-hidden="true" />
              Showreel frame placeholder
            </span>
            <span className="tabular-nums">16:9 / 9:16</span>
          </div>
          <div className="flex items-end justify-between gap-4">
            <div className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white/95 leading-none">
              Motion &amp; Cut
            </div>
            <div
              aria-hidden="true"
              className="w-12 h-12 shrink-0 border border-white/25 bg-[#06070B]/70 flex items-center justify-center text-white"
            >
              <Play className="w-5 h-5 fill-current ml-0.5" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[#0B1224] border border-white/10 ${className}`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 20% 20%, ${accent}38 0%, transparent 60%), linear-gradient(160deg, #0B1224 0%, #06070B 100%)`,
        }}
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 400 400"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full opacity-50"
      >
        <rect x="44" y="54" width="120" height="160" fill="none" stroke="rgba(255,255,255,0.22)" />
        <rect x="148" y="88" width="120" height="160" fill={accent} fillOpacity="0.4" />
        <rect x="234" y="132" width="120" height="160" fill="#F5F7FB" fillOpacity="0.1" stroke="rgba(255,255,255,0.3)" />
        <circle cx="96" cy="296" r="42" fill="#FF4D4D" fillOpacity="0.65" />
      </svg>
      <div className="relative z-10 h-full w-full p-6 flex flex-col justify-between">
        <span className="inline-flex items-center gap-2 text-xs text-slate-300">
          <Layers className="w-3.5 h-3.5" aria-hidden="true" />
          Artwork placeholder
        </span>
        <div>
          <p className="font-display text-2xl font-bold text-white leading-tight">
            {project.category.replace(/-/g, ' ')}
          </p>
          <p className="text-xs text-slate-300 mt-1">Upload visuals in /admin</p>
        </div>
      </div>
    </div>
  );
};
