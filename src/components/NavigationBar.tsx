import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

export type NavSectionId = 'home' | 'about' | 'expertise' | 'works' | 'contact';

interface Props {
  activeSection: NavSectionId;
  onNavigate: (section: NavSectionId) => void;
}

const NAV_ITEMS: { id: NavSectionId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'works', label: 'Works' },
  { id: 'expertise', label: 'Expertise' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

export const NavigationBar: React.FC<Props> = ({ activeSection, onNavigate }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (id: NavSectionId) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="fixed top-4 inset-x-0 z-40 px-4 md:px-8 pointer-events-none">
      <div className="max-w-[1380px] mx-auto h-14 md:h-16 px-4 md:px-6 rounded-full bg-white/80 backdrop-blur-xl shadow-[0_14px_40px_-14px_rgba(13,20,41,0.14)] flex items-center justify-between gap-6 pointer-events-auto">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleSelect('home');
          }}
          className="font-display font-bold text-lg tracking-tight text-[#0D1429] hover:text-[#2450FF] transition-colors whitespace-nowrap shrink-0 pl-1"
        >
          SHOFELA
        </a>

        {/* Zone 2: Clean single-line text nav links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleSelect(item.id);
                }}
                aria-current={isActive ? 'location' : undefined}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#0D1429]'
                    : 'text-[#4E5970] hover:text-[#0D1429]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-1/2 -translate-x-1/2 -bottom-1 h-[2px] rounded-full transition-all duration-300 ${
                    isActive ? 'w-5 bg-[#2450FF] opacity-100' : 'w-0 bg-[#2450FF] opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action + mobile menu button */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('contact')}
            className="hidden md:inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#0D1429] hover:bg-[#2450FF] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Start a Project
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden w-10 h-10 rounded-full flex items-center justify-center bg-[#0D1429]/5 text-[#0D1429] hover:bg-[#0D1429] hover:text-white transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Rounded Floating Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden mt-3 max-w-sm ml-auto rounded-[28px] bg-white/95 backdrop-blur-xl shadow-[0_24px_60px_-16px_rgba(13,20,41,0.22)] p-4 pointer-events-auto">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelect(item.id);
                  }}
                  aria-current={isActive ? 'location' : undefined}
                  className={`px-4 py-3 rounded-2xl text-base font-display font-semibold flex items-center justify-between transition-colors ${
                    isActive
                      ? 'bg-[#2450FF] text-white'
                      : 'text-[#0D1429] hover:bg-[#F2F4F8]'
                  }`}
                >
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
};
