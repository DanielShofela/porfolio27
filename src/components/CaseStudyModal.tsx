import React, { useEffect, useMemo } from 'react';
import { ArrowLeft, ArrowUpRight, ExternalLink, X } from 'lucide-react';
import type { CategoryItem, PortfolioProject } from '../types';
import {
  getCaseStudyMode,
  getRelatedProjects,
  getVideoEmbedInfo,
} from '../utils/portfolioLogic';
import { SpringCarousel, type CarouselSlide } from './SpringCarousel';

interface Props {
  project: PortfolioProject;
  allProjects: PortfolioProject[];
  categories: CategoryItem[];
  onClose: () => void;
  onSelectProject: (project: PortfolioProject) => void;
}

export const CaseStudyModal: React.FC<Props> = ({
  project,
  allProjects,
  categories,
  onClose,
  onSelectProject,
}) => {
  const mode = getCaseStudyMode(project.category);
  const categoryName =
    categories.find((c) => c.slug === project.category)?.name || project.category;
  const related = getRelatedProjects(allProjects, project, 4);

  const gallerySlides: CarouselSlide[] = useMemo(() => {
    const list: CarouselSlide[] = [];
    if (project.coverImage) {
      list.push({
        id: `${project.id}-cover`,
        imageUrl: project.coverImage,
        imageAlt: project.coverAlt || project.title,
        title: project.title,
        categoryLabel: categoryName,
        year: project.year,
        caption: project.client || undefined,
        accentColor: project.accentColor,
        isPlaceholder: project.isPlaceholder,
        isVideo: mode === 'motion',
      });
    } else {
      list.push({
        id: `${project.id}-placeholder`,
        imageAlt: project.coverAlt || project.title,
        title: project.title,
        categoryLabel: categoryName,
        year: project.year,
        accentColor: project.accentColor,
        isPlaceholder: true,
        isVideo: mode === 'motion',
      });
    }

    (project.gallery || []).forEach((item, idx) => {
      if (item.url && item.url !== project.coverImage) {
        list.push({
          id: item.id || `${project.id}-g-${idx}`,
          imageUrl: item.url,
          imageAlt: item.alt || project.title,
          title: item.caption || `${project.title} — Plate 0${idx + 2}`,
          categoryLabel: categoryName,
          year: project.year,
          accentColor: project.accentColor,
          isPlaceholder: project.isPlaceholder,
        });
      }
    });
    return list;
  }, [project, categoryName, mode]);

  const relatedSlides: CarouselSlide[] = useMemo(
    () =>
      related.map((rel) => ({
        id: `rel-${rel.id}`,
        imageUrl: rel.coverImage || undefined,
        imageAlt: rel.coverAlt || rel.title,
        title: rel.title,
        categoryLabel:
          categories.find((c) => c.slug === rel.category)?.name || rel.category,
        year: rel.year,
        accentColor: rel.accentColor,
        isPlaceholder: rel.isPlaceholder,
      })),
    [related, categories]
  );

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      className="fixed inset-0 z-50 bg-[#F2F4F8] text-[#0D1429] overflow-y-auto"
    >
      {/* Floating Top Bar */}
      <div className="sticky top-0 z-30 px-4 md:px-8 py-4 bg-[#F2F4F8]/85 backdrop-blur-xl">
        <div className="max-w-[1380px] mx-auto flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white shadow-[0_6px_18px_rgba(13,20,41,0.08)] text-sm font-medium text-[#0D1429] hover:bg-[#0D1429] hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Works</span>
          </button>

          <p className="hidden sm:flex items-center gap-2 text-xs text-[#4E5970]">
            <span>{categoryName}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{project.year}</span>
          </p>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="w-10 h-10 rounded-full bg-white shadow-[0_6px_18px_rgba(13,20,41,0.08)] flex items-center justify-center text-[#0D1429] hover:bg-[#F04E45] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <article className="pb-24">
        {/* Title Band */}
        <header className="max-w-[1380px] mx-auto px-5 md:px-10 pt-8 pb-10">
          <p className="text-xs sm:text-sm text-[#4E5970] mb-3 flex flex-wrap items-center gap-2">
            <span className="text-[#2450FF] font-medium">{categoryName}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{project.year}</span>
            {project.client && (
              <>
                <span aria-hidden="true">·</span>
                <span>{project.client}</span>
              </>
            )}
            {project.isPlaceholder && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#F04E45]">Studio Placeholder</span>
              </>
            )}
          </p>

          <h1
            id="case-study-title"
            className="font-display font-extrabold text-[#0D1429] tracking-[-0.04em] leading-[0.95] max-w-4xl"
            style={{ fontSize: 'clamp(2.3rem, 5.2vw, 4.75rem)', textWrap: 'balance' }}
          >
            {project.title}
          </h1>

          {project.shortDescription && (
            <p className="mt-5 text-base sm:text-xl text-[#4E5970] leading-relaxed max-w-3xl">
              {project.shortDescription}
            </p>
          )}
        </header>

        {/* Full-Width Interactive Gallery Carousel */}
        <div className="w-full max-w-[1600px] mx-auto px-2 sm:px-6 mb-16">
          <SpringCarousel
            slides={gallerySlides}
            ariaLabel={`${project.title} visual gallery`}
            variant="gallery"
          />
        </div>

        {/* Videos Section */}
        {project.videos && project.videos.length > 0 && (
          <section className="max-w-[1200px] mx-auto px-5 md:px-10 mb-16">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D1429] mb-6">
              Motion &amp; Video
            </h2>
            <div className="space-y-8">
              {project.videos.map((vid) => {
                const embed = getVideoEmbedInfo(vid.url);
                if (!embed) return null;
                return (
                  <div
                    key={vid.id}
                    className="rounded-[32px] overflow-hidden bg-[#0D1429] shadow-[0_32px_70px_-24px_rgba(13,20,41,0.3)]"
                  >
                    {embed.kind === 'direct' ? (
                      <video
                        controls
                        poster={vid.thumbnailUrl || project.coverImage || undefined}
                        className="w-full aspect-video bg-black"
                      >
                        <source src={embed.src} />
                      </video>
                    ) : embed.kind === 'youtube' || embed.kind === 'vimeo' ? (
                      <iframe
                        src={embed.src}
                        title={vid.title}
                        className="w-full aspect-video border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : (
                      <div className="p-8 flex items-center justify-between gap-4 text-white">
                        <span className="font-medium">{vid.title}</span>
                        <a
                          href={embed.src}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#2450FF] text-white text-xs font-semibold"
                        >
                          Open Video
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}
                    <div className="px-6 py-4 flex items-center justify-between text-xs text-slate-300">
                      <span>{vid.title}</span>
                      {vid.duration && <span className="tabular-nums">{vid.duration}</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Editorial Narrative Surface */}
        <section className="max-w-[1280px] mx-auto px-5 md:px-10">
          <div className="rounded-[40px] bg-white p-8 sm:p-12 md:p-14 shadow-[0_24px_60px_-24px_rgba(13,20,41,0.1)] grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-8 space-y-10">
              <DetailBlock title="Project Context" body={project.projectContext} />
              <DetailBlock title="Creative Challenge" body={project.creativeChallenge} />
              <DetailBlock title="Design Direction" body={project.creativeDirection} />
              <DetailBlock title="Creative Process" body={project.creativeProcess} />
            </div>

            <aside className="lg:col-span-4 space-y-8">
              <DetailBlock title="My Contribution" body={project.myContribution} />

              {project.deliverables && project.deliverables.length > 0 && (
                <div>
                  <h3 className="text-xs uppercase tracking-[0.14em] text-[#2450FF] font-semibold mb-3">
                    Deliverables
                  </h3>
                  <ul className="space-y-2 text-sm text-[#0D1429]">
                    {project.deliverables.map((item) => (
                      <li key={item} className="pb-2 border-b border-[#0D1429]/10 last:border-b-0">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {mode === 'branding' && (
                <div>
                  <h3 className="text-xs uppercase tracking-[0.14em] text-[#2450FF] font-semibold mb-3">
                    Palette Direction
                  </h3>
                  <div className="flex items-center gap-2.5">
                    <span className="w-11 h-11 rounded-full bg-[#0D1429]" />
                    <span
                      className="w-11 h-11 rounded-full"
                      style={{ backgroundColor: project.accentColor || '#2450FF' }}
                    />
                    <span className="w-11 h-11 rounded-full bg-[#F04E45]" />
                    <span className="w-11 h-11 rounded-full bg-[#F2F4F8] shadow-inner" />
                  </div>
                </div>
              )}
            </aside>
          </div>
        </section>

        {/* Related Works Carousel */}
        {related.length > 0 && (
          <section className="mt-20">
            <div className="max-w-[1380px] mx-auto px-5 md:px-10 mb-8 flex items-center justify-between">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D1429]">
                Continue Exploring
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2450FF] hover:text-[#0D1429] cursor-pointer"
              >
                <span>All works</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="w-full max-w-[1600px] mx-auto px-2 sm:px-6">
              <SpringCarousel
                slides={relatedSlides}
                ariaLabel="Related projects"
                variant="showcase"
                actionLabel="Open Project"
                onSlideAction={(_s, idx) => {
                  const target = related[idx];
                  if (target) onSelectProject(target);
                }}
              />
            </div>
          </section>
        )}
      </article>
    </div>
  );
};

function DetailBlock({ title, body }: { title: string; body?: string }) {
  if (!body) return null;
  return (
    <div>
      <h3 className="text-xs uppercase tracking-[0.14em] text-[#2450FF] font-semibold mb-2.5">
        {title}
      </h3>
      <p className="text-base text-[#4E5970] leading-[1.75] max-w-[65ch] whitespace-pre-line">
        {body}
      </p>
    </div>
  );
}
