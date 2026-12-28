import React, { useState } from 'react';
import { ASSETS } from '../data/defaultContent';
import type { ProfileData, SkillItem } from '../types';

interface Props {
  profile: ProfileData;
  skills: SkillItem[];
}

export const AboutSection: React.FC<Props> = ({ profile, skills }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const portraitSrc = !imgFailed && profile.portraitUrl ? profile.portraitUrl : ASSETS.portraitPlaceholder;

  return (
    <section
      id="about"
      className="relative scroll-mt-16 py-24 md:py-32 px-5 md:px-10 bg-[#080C17] border-t border-white/10"
    >
      <div className="max-w-[1440px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          {/* Portrait Column */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div className="relative aspect-[3/4] w-full overflow-hidden border border-white/10 bg-[#06070B]">
              <img
                src={portraitSrc}
                alt={profile.portraitAlt || 'Studio portrait placeholder for SHOFELA'}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/85 via-black/40 to-transparent">
                <p className="text-xs text-slate-200 tracking-wide">
                  Portrait placeholder · Update in /admin
                </p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
              <span>{profile.displayName}</span>
              <span>{profile.roleTitle}</span>
            </div>
          </div>

          {/* Editorial Bio Column */}
          <div className="lg:col-span-7 flex flex-col justify-between lg:pl-6">
            <div>
              <p className="font-editorial italic text-xl text-[#4D74FF] mb-3">
                About the Creator
              </p>
              <h2
                className="font-display font-bold text-white tracking-[-0.035em] leading-[0.98]"
                style={{ fontSize: 'clamp(2.25rem, 4.5vw, 4rem)', textWrap: 'balance' }}
              >
                THE CREATIVE MIND.
              </h2>

              <p className="mt-8 text-base md:text-lg text-slate-200 leading-[1.7] max-w-[62ch]">
                {profile.shortBio}
              </p>

              <div className="mt-10 pt-8 border-t border-white/10">
                <h3 className="text-xs tracking-[0.18em] text-slate-400 uppercase mb-3">
                  Creative Philosophy
                </h3>
                <p className="font-editorial italic text-2xl md:text-3xl text-white/95 leading-[1.35] max-w-[40ch]">
                  “{profile.philosophy}”
                </p>
              </div>
            </div>

            <div className="mt-12 pt-8 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xs tracking-[0.18em] text-slate-400 uppercase mb-4">
                  Main Areas of Expertise
                </h3>
                <ul className="space-y-2 text-sm text-slate-200">
                  {profile.expertiseSummary.map((item) => (
                    <li key={item} className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 bg-[#2E5BFF] shrink-0"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs tracking-[0.18em] text-slate-400 uppercase mb-4">
                  Core Software
                </h3>
                <ul className="space-y-2 text-sm text-slate-200">
                  {skills.slice(0, 6).map((skill) => (
                    <li key={skill.id} className="flex items-center justify-between gap-2">
                      <span>{skill.name}</span>
                      <span className="text-xs text-slate-400">{skill.shortCode}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-white/10 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
              <span>{profile.availability}</span>
              <span aria-hidden="true">·</span>
              <span>{profile.location}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Editorial Marquee Divider */}
      <div className="mt-20 border-y border-white/10 py-4 overflow-hidden select-none">
        <div className="marquee-track flex items-center gap-12 font-display text-sm md:text-base tracking-[0.2em] text-slate-300 uppercase">
          {[...Array(2)].map((_, copyIdx) => (
            <div key={copyIdx} className="flex items-center gap-12 pr-12">
              <span>Graphic Design</span>
              <span className="text-[#FF4D4D]">·</span>
              <span>Branding &amp; Identity</span>
              <span className="text-[#2E5BFF]">·</span>
              <span>Art Direction</span>
              <span className="text-[#FF4D4D]">·</span>
              <span>Motion Design</span>
              <span className="text-[#2E5BFF]">·</span>
              <span>Video Editing</span>
              <span className="text-[#FF4D4D]">·</span>
              <span>Illustration</span>
              <span className="text-[#2E5BFF]">·</span>
              <span>Social Media Design</span>
              <span className="text-[#FF4D4D]">·</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
