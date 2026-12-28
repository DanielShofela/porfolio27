import React, { useState } from 'react';
import { ASSETS } from '../data/defaultContent';
import type { ProfileData, SkillItem } from '../types';

interface Props {
  profile: ProfileData;
  skills: SkillItem[];
}

export const AboutSection: React.FC<Props> = ({ profile, skills }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const portraitSrc =
    !imgFailed && profile.portraitUrl ? profile.portraitUrl : ASSETS.portraitPlaceholder;

  return (
    <section
      id="about"
      className="relative scroll-mt-28 py-24 md:py-32 px-5 md:px-10 bg-[#F2F4F8] overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="organic-blob pointer-events-none absolute -left-24 top-20 w-[440px] h-[440px] opacity-45"
        style={{
          background:
            'radial-gradient(circle, rgba(36,80,255,0.18) 0%, transparent 72%)',
        }}
      />

      <div className="relative z-10 max-w-[1380px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Sculptural Curved Portrait Arch */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="relative w-full max-w-md aspect-[3/4] rounded-t-[999px] rounded-b-[48px] overflow-hidden shadow-[0_38px_80px_-24px_rgba(13,20,41,0.3)] bg-[#0D1429]">
            <img
              src={portraitSrc}
              alt={profile.portraitAlt || 'Studio portrait placeholder for SHOFELA'}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-[#0D1429]/85 via-[#0D1429]/30 to-transparent text-white text-center">
              <p className="text-xs text-white/80">
                Portrait placeholder · Editable in /admin
              </p>
            </div>
          </div>
          <p className="mt-4 text-xs text-[#4E5970]">
            {profile.displayName} · {profile.roleTitle}
          </p>
        </div>

        {/* Fluid Editorial Story */}
        <div className="lg:col-span-7">
          <p className="font-editorial italic text-xl sm:text-2xl text-[#2450FF] mb-2">
            About the Creator
          </p>
          <h2
            className="font-display font-extrabold text-[#0D1429] tracking-[-0.04em] leading-[0.96]"
            style={{ fontSize: 'clamp(2.25rem, 4.6vw, 4.2rem)', textWrap: 'balance' }}
          >
            The Creative Mind.
          </h2>

          <p className="mt-7 text-base md:text-lg text-[#4E5970] leading-[1.75] max-w-[60ch]">
            {profile.shortBio}
          </p>

          <blockquote className="mt-10 p-7 sm:p-9 rounded-[32px] bg-white shadow-[0_20px_50px_-20px_rgba(13,20,41,0.1)]">
            <p className="text-xs uppercase tracking-[0.14em] text-[#2450FF] font-semibold mb-3">
              Creative Philosophy
            </p>
            <p className="font-editorial italic text-2xl sm:text-3xl text-[#0D1429] leading-[1.32]">
              “{profile.philosophy}”
            </p>
          </blockquote>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div>
              <h3 className="text-xs uppercase tracking-[0.14em] text-[#4E5970] font-semibold mb-3">
                Areas of Practice
              </h3>
              <ul className="space-y-1.5 text-sm text-[#0D1429] font-medium">
                {profile.expertiseSummary.map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-[#2450FF] shrink-0"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs uppercase tracking-[0.14em] text-[#4E5970] font-semibold mb-3">
                Core Toolkit
              </h3>
              <ul className="space-y-1.5 text-sm text-[#0D1429] font-medium">
                {skills.slice(0, 6).map((skill) => (
                  <li key={skill.id} className="flex items-center justify-between gap-3">
                    <span>{skill.name}</span>
                    <span className="text-xs text-[#4E5970]">{skill.shortCode}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="mt-8 text-xs text-[#4E5970]">
            {profile.availability} · {profile.location}
          </p>
        </div>
      </div>

      {/* Organic Soft Marquee Ribbon */}
      <div className="mt-20 py-4 overflow-hidden select-none opacity-65">
        <div className="marquee-track flex items-center gap-10 font-editorial italic text-2xl sm:text-3xl text-[#0D1429]">
          {[...Array(2)].map((_, copyIdx) => (
            <div key={copyIdx} className="flex items-center gap-10 pr-10">
              <span>Graphic Design</span>
              <span className="text-[#F04E45]">·</span>
              <span>Branding &amp; Identity</span>
              <span className="text-[#2450FF]">·</span>
              <span>Art Direction</span>
              <span className="text-[#F04E45]">·</span>
              <span>Motion Design</span>
              <span className="text-[#2450FF]">·</span>
              <span>Video Editing</span>
              <span className="text-[#F04E45]">·</span>
              <span>Illustration</span>
              <span className="text-[#2450FF]">·</span>
              <span>Social Media Design</span>
              <span className="text-[#F04E45]">·</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
