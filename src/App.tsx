import React, { useCallback, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AboutSection } from './components/AboutSection';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { CaseStudyModal } from './components/CaseStudyModal';
import { CinematicIntro } from './components/CinematicIntro';
import { ContactSection } from './components/ContactSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExpertiseSection } from './components/ExpertiseSection';
import { HeroSection } from './components/HeroSection';
import { NavigationBar, type NavSectionId } from './components/NavigationBar';
import { ToolkitSection } from './components/ToolkitSection';
import { WorksGallery } from './components/WorksGallery';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  DEFAULT_SKILLS,
  DEFAULT_SOCIAL_LINKS,
  PLACEHOLDER_PROJECTS,
} from './data/defaultContent';
import { fetchPublicPortfolio } from './lib/firestoreService';
import type {
  CategoryItem,
  PortfolioProject,
  ProfileData,
  SiteSettings,
  SkillItem,
  SocialLinkItem,
} from './types';

gsap.registerPlugin(ScrollTrigger);

function isAdminPath(pathname: string): boolean {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

function getInitialIntroVisibility(): boolean {
  if (typeof window === 'undefined') return false;
  if (isAdminPath(window.location.pathname)) return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') return false;
  return sessionStorage.getItem('shofela_intro_seen') !== '1';
}

export default function App() {
  const [routeIsAdmin, setRouteIsAdmin] = useState<boolean>(() =>
    typeof window !== 'undefined' ? isAdminPath(window.location.pathname) : false
  );
  const [showIntro, setShowIntro] = useState<boolean>(getInitialIntroVisibility);
  const [activeSection, setActiveSection] = useState<NavSectionId>('home');
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);

  const [profile, setProfile] = useState<ProfileData>(DEFAULT_PROFILE);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [categories, setCategories] = useState<CategoryItem[]>(DEFAULT_CATEGORIES);
  const [skills, setSkills] = useState<SkillItem[]>(DEFAULT_SKILLS);
  const [socialLinks, setSocialLinks] = useState<SocialLinkItem[]>(DEFAULT_SOCIAL_LINKS);
  const [projects, setProjects] = useState<PortfolioProject[]>(PLACEHOLDER_PROJECTS);

  const refreshPublicData = useCallback(async () => {
    const bundle = await fetchPublicPortfolio();
    setProfile(bundle.profile);
    setSettings(bundle.settings);
    setCategories(bundle.categories);
    setSkills(bundle.skills);
    setSocialLinks(bundle.socialLinks);
    setProjects(bundle.projects);
    if (!bundle.settings.introEnabled) {
      setShowIntro(false);
    }
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  useEffect(() => {
    const onPopState = () => {
      setRouteIsAdmin(isAdminPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Scroll-spy for persistent active nav underline
  useEffect(() => {
    if (routeIsAdmin || showIntro) return;
    const sectionIds: NavSectionId[] = ['home', 'about', 'expertise', 'works', 'contact'];
    const triggers = sectionIds.map((id) => {
      const el = document.getElementById(id);
      if (!el) return null;
      return ScrollTrigger.create({
        trigger: el,
        start: 'top 42%',
        end: 'bottom 42%',
        onEnter: () => setActiveSection(id),
        onEnterBack: () => setActiveSection(id),
      });
    });

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduced) {
      gsap.utils.toArray<HTMLElement>('section > div').forEach((container) => {
        if (container.closest('#home')) return;
        gsap.fromTo(
          container,
          { y: 24, opacity: 0.92 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: container,
              start: 'top 85%',
              once: true,
            },
          }
        );
      });
    }

    return () => {
      triggers.forEach((t) => t?.kill());
    };
  }, [routeIsAdmin, showIntro, projects.length]);

  const dismissIntro = () => {
    sessionStorage.setItem('shofela_intro_seen', '1');
    setShowIntro(false);
  };

  const navigateToSection = (section: NavSectionId) => {
    setActiveSection(section);
    const el = document.getElementById(section);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const openAdmin = () => {
    window.history.pushState({}, '', '/admin');
    setRouteIsAdmin(true);
    window.scrollTo({ top: 0 });
  };

  const backToSite = () => {
    window.history.pushState({}, '', '/');
    setRouteIsAdmin(false);
    setShowIntro(false);
    window.scrollTo({ top: 0 });
  };

  const handleFilterFromExpertise = (slug: string) => {
    setActiveFilter(slug);
    navigateToSection('works');
  };

  const featuredProjects = projects.filter((p) => p.featured).slice(0, 4);
  const heroProjects =
    featuredProjects.length >= 4 ? featuredProjects : projects.slice(0, 4);

  if (routeIsAdmin) {
    return (
      <ErrorBoundary>
        <AdminDashboard
          onBackToSite={backToSite}
          onDataChanged={() => void refreshPublicData()}
        />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#06070B] text-[#F5F7FB]">
        {showIntro && settings.introEnabled && (
          <CinematicIntro onEnter={dismissIntro} onSkip={dismissIntro} />
        )}

        <NavigationBar
          activeSection={activeSection}
          onNavigate={navigateToSection}
        />

        <main>
          <HeroSection
            settings={settings}
            featuredProjects={heroProjects}
            onExploreWork={() => navigateToSection('works')}
            onOpenProject={(proj) => setSelectedProject(proj)}
          />

          <AboutSection profile={profile} skills={skills} />

          <ExpertiseSection
            categories={categories}
            onFilterCategory={handleFilterFromExpertise}
          />

          <WorksGallery
            projects={projects}
            categories={categories}
            activeFilter={activeFilter}
            onChangeFilter={setActiveFilter}
            onOpenProject={(proj) => setSelectedProject(proj)}
          />

          <ToolkitSection skills={skills} />

          <ContactSection
            settings={settings}
            profile={profile}
            socialLinks={socialLinks}
            onOpenAdmin={openAdmin}
          />
        </main>

        {selectedProject && (
          <CaseStudyModal
            project={selectedProject}
            allProjects={projects}
            categories={categories}
            onClose={() => setSelectedProject(null)}
            onSelectProject={(next) => setSelectedProject(next)}
          />
        )}
      </div>
    </ErrorBoundary>
  );
}
