import React from 'react';
import type { SkillItem } from '../types';

interface Props {
  skills: SkillItem[];
}

export const ToolkitSection: React.FC<Props> = ({ skills }) => {
  return (
    <section className="relative py-24 md:py-28 px-5 md:px-10 bg-[#06070B] border-t border-white/10">
      <div className="max-w-[1440px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <p className="font-editorial italic text-xl text-[#4D74FF] mb-2">
              Studio Stack
            </p>
            <h2
              className="font-display font-bold text-white tracking-[-0.035em] leading-none"
              style={{ fontSize: 'clamp(2.1rem, 4vw, 3.5rem)' }}
            >
              Creative Toolkit
            </h2>
          </div>
          <p className="text-sm text-slate-400 max-w-md leading-relaxed">
            Software and tools used across graphic design, identity systems, motion graphics, and video editing. Editable from /admin.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-white/10">
          {skills.map((skill) => (
            <div
              key={skill.id}
              className="p-7 md:p-8 border-r border-b border-white/10 bg-[#06070B] hover:bg-[#0B1224] transition-colors flex flex-col justify-between gap-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div
                  className="w-12 h-12 border flex items-center justify-center font-display font-bold text-lg tracking-tight shrink-0"
                  style={{
                    borderColor: `${skill.iconColor || '#2E5BFF'}66`,
                    color: skill.iconColor || '#4D74FF',
                    backgroundColor: `${skill.iconColor || '#2E5BFF'}12`,
                  }}
                >
                  {skill.shortCode || skill.name.slice(0, 2)}
                </div>
                <span className="text-xs text-slate-400 text-right">
                  {skill.group}
                </span>
              </div>

              <div>
                <h3 className="font-display text-xl font-bold text-white mb-2">
                  {skill.name}
                </h3>
                {skill.description && (
                  <p className="text-sm text-slate-400 leading-relaxed">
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
