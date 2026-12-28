import React from 'react';
import type { SkillItem } from '../types';

interface Props {
  skills: SkillItem[];
}

export const ToolkitSection: React.FC<Props> = ({ skills }) => {
  return (
    <section className="relative py-20 md:py-24 px-5 md:px-10 bg-[#F2F4F8]">
      <div className="max-w-[1380px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="font-editorial italic text-xl sm:text-2xl text-[#2450FF] mb-1.5">
              Studio Stack
            </p>
            <h2
              className="font-display font-extrabold text-[#0D1429] tracking-[-0.04em] leading-none"
              style={{ fontSize: 'clamp(2.1rem, 4vw, 3.5rem)' }}
            >
              Creative Toolkit
            </h2>
          </div>
          <p className="text-sm text-[#4E5970] max-w-md leading-relaxed">
            Software and tools across graphic design, visual identity, motion, and video editing. Editable in /admin.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {skills.map((skill) => (
            <div
              key={skill.id}
              className="group p-7 rounded-[32px] bg-white shadow-[0_14px_40px_-20px_rgba(13,20,41,0.1)] hover:shadow-[0_24px_54px_-20px_rgba(36,80,255,0.2)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between gap-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div
                  className="w-13 h-13 rounded-2xl flex items-center justify-center font-display font-bold text-lg tracking-tight shrink-0 text-white shadow-md"
                  style={{
                    backgroundColor: skill.iconColor || '#2450FF',
                  }}
                >
                  {skill.shortCode || skill.name.slice(0, 2)}
                </div>
                <span className="text-xs text-[#4E5970] text-right pt-1">
                  {skill.group}
                </span>
              </div>

              <div>
                <h3 className="font-display text-xl font-bold text-[#0D1429] mb-1.5">
                  {skill.name}
                </h3>
                {skill.description && (
                  <p className="text-sm text-[#4E5970] leading-relaxed">
                    {skill.description}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
