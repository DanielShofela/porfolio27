import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

export type NavSectionId = 'home' | 'about' | 'expertise' | 'works' | 'contact';

interface Props {
  activeSection: NavSectionId;
  onNavigate: (section: NavSectionId) => void;
}

const NAV_ITEMS: { id: NavSectionId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'expertise', label: 'Expertise' },
  { id: 'works', label: 'Works' },
  { id: 'contact', label: 'Contact' },
];

export const NavigationBar: React.FC<Props> = ({ activeSection, onNavigate }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (id: NavSectionId) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-40 h-16 md:h-[72px] bg-[#06070B]/80 backdrop-blur-md border-b border-white/10">
      <div className="max-w-[1440px] mx-auto h-full px-5 md:px-10 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleSelect('home');
          }}
          className="font-display font-bold text-lg tracking-tight text-white hover:text-[#4D74FF] transition-colors whitespace-nowrap shrink-0"
        >
          SHOFELA
        </a>

        {/* Zone 2: Clean single-line text links with persistent active underline */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8"
        >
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
                  isActive ? 'text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[2px] transition-transform duration-200 origin-left ${
                    isActive
                      ? 'bg-[#2E5BFF] scale-x-100'
                      : 'bg-white/40 scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (desktop) + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('contact')}
            className="hidden md:inline-flex items-center justify-center px-5 py-2.5 bg-[#2E5BFF] hover:bg-[#4D74FF] text-white text-xs font-semibold tracking-[0.08em] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Start a Project
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden w-11 h-11 flex items-center justify-center border border-white/15 text-white hover:border-[#2E5BFF] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#06070B] border-b border-white/10 px-6 py-6">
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
                  className={`py-3 text-lg font-display font-semibold flex items-center justify-between border-b border-white/10 transition-colors ${
                    isActive ? 'text-[#4D74FF]' : 'text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="text-xs font-sans text-[#FF4D4D]">Current</span>
                  )}
                </a>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
};
