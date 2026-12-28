import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, ExternalLink, X } from 'lucide-react';
import type { CategoryItem, PortfolioProject } from '../types';
import {
  getCaseStudyMode,
  getRelatedProjects,
  getVideoEmbedInfo,
} from '../utils/portfolioLogic';
import { ProjectArtworkCard } from './ProjectArtworkCard';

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
  const [lightboxUrl, setLightboxUrl] = useState<{ url: string; caption?: string; alt: string } | null>(
    null
  );

  const mode = getCaseStudyMode(project.category);
  const categoryName =
    categories.find((c) => c.slug === project.category)?.name || project.category;
  const related = getRelatedProjects(allProjects, project, 3);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxUrl) {
          setLightboxUrl(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, lightboxUrl]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      className="fixed inset-0 z-50 bg-[#06070B] text-[#F5F7FB] overflow-y-auto"
    >
      {/* Top sticky close bar */}
      <div className="sticky top-0 z-30 h-16 bg-[#06070B]/90 backdrop-blur-md border-b border-white/10 px-5 md:px-10 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Works</span>
        </button>

        <div className="hidden sm:flex items-center gap-3 text-xs text-slate-400 truncate">
          <span>{categoryName}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{project.year}</span>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close case study"
          className="w-10 h-10 border border-white/15 hover:border-[#FF4D4D] flex items-center justify-center text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <article className="max-w-[1320px] mx-auto px-5 md:px-10 py-12 md:py-16">
        {/* Header Metadata */}
        <header className="mb-12 md:mb-16">
          <div className="flex flex-wrap items-center gap-3 text-xs tracking-[0.12em] uppercase text-slate-400 mb-4">
            <span className="text-[#4D74FF]">{categoryName}</span>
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
                <span className="text-[#FF6B57]">Exhibition Placeholder</span>
              </>
            )}
          </div>

          <h1
            id="case-study-title"
            className="font-display font-extrabold text-white tracking-[-0.04em] leading-[0.95] max-w-4xl"
            style={{ fontSize: 'clamp(2.2rem, 5vw, 4.75rem)', textWrap: 'balance' }}
          >
            {project.title}
          </h1>

          {project.shortDescription && (
            <p className="mt-6 text-lg md:text-xl text-slate-300 leading-relaxed max-w-3xl">
              {project.shortDescription}
            </p>
          )}
        </header>

        {/* Adaptive Hero Visual Frame based on Discipline */}
        {mode === 'poster' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-16 items-start">
            <div className="lg:col-span-7 border border-white/10 bg-[#0B1224] p-6 md:p-10">
              <div className="aspect-[3/4] max-w-xl mx-auto overflow-hidden">
                <ProjectArtworkCard project={project} priority className="w-full h-full" />
              </div>
            </div>
            <div className="lg:col-span-5 flex flex-col justify-between gap-8 lg:pt-4">
              <DetailBlock title="Project Context" body={project.projectContext} />
              <DetailBlock title="Creative Challenge" body={project.creativeChallenge} />
              <DetailBlock title="Design Direction" body={project.creativeDirection} />
            </div>
          </div>
        ) : mode === 'illustration' ? (
          <div className="mb-16">
            <div className="border border-white/10 bg-[#0B1224] p-4 sm:p-8 md:p-12">
              <div className="max-w-3xl mx-auto aspect-square overflow-hidden">
                <ProjectArtworkCard project={project} priority className="w-full h-full" />
              </div>
            </div>
          </div>
        ) : (
          <div className="mb-16 border border-white/10 overflow-hidden">
            <div
              className={
                mode === 'motion'
                  ? 'aspect-[16/9] w-full'
                  : 'aspect-[16/10] w-full'
              }
            >
              <ProjectArtworkCard project={project} priority className="w-full h-full" />
            </div>
          </div>
        )}

        {/* Motion / Video Section when videos exist */}
        {project.videos && project.videos.length > 0 && (
          <section className="mb-16 pt-12 border-t border-white/10">
            <h2 className="font-display text-2xl font-bold text-white mb-8">
              Motion &amp; Video Preview
            </h2>
            <div className="space-y-8">
              {project.videos.map((vid) => {
                const embed = getVideoEmbedInfo(vid.url);
                if (!embed) return null;
                return (
                  <div key={vid.id} className="border border-white/10 bg-[#0B1224] overflow-hidden">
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
                      <div className="p-8 flex items-center justify-between gap-4">
                        <span className="text-white font-medium">{vid.title}</span>
                        <a
                          href={embed.src}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 bg-[#2E5BFF] text-white text-xs font-semibold"
                        >
                          Open Video
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}
                    <div className="px-6 py-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-300">
                      <span>{vid.title}</span>
                      {vid.duration && <span className="tabular-nums">{vid.duration}</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Editorial Case Study Details (non-poster layouts render top details here) */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-16 border-b border-white/10">
          <div className="md:col-span-8 space-y-10">
            {mode !== 'poster' && (
              <>
                <DetailBlock title="Project Context" body={project.projectContext} />
                <DetailBlock title="Creative Challenge" body={project.creativeChallenge} />
                <DetailBlock title="Design Direction" body={project.creativeDirection} />
              </>
            )}
            <DetailBlock title="Creative Process" body={project.creativeProcess} />
          </div>

          <aside className="md:col-span-4 space-y-8 md:pl-8 md:border-l md:border-white/10">
            <DetailBlock title="My Contribution" body={project.myContribution} />

            {project.deliverables && project.deliverables.length > 0 && (
              <div>
                <h3 className="text-xs tracking-[0.16em] uppercase text-slate-400 mb-4">
                  Final Deliverables
                </h3>
                <ul className="space-y-2 text-sm text-slate-200">
                  {project.deliverables.map((item) => (
                    <li
                      key={item}
                      className="pb-2 border-b border-white/10 last:border-b-0"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {mode === 'branding' && (
              <div>
                <h3 className="text-xs tracking-[0.16em] uppercase text-slate-400 mb-3">
                  Palette Study
                </h3>
                <div className="grid grid-cols-4 gap-2 h-14">
                  <div className="bg-[#06070B] border border-white/15" />
                  <div className="bg-[#0B1224] border border-white/15" />
                  <div style={{ backgroundColor: project.accentColor || '#2E5BFF' }} />
                  <div className="bg-[#F5F7FB]" />
                </div>
              </div>
            )}
          </aside>
        </section>

        {/* Image Gallery */}
        {project.gallery && project.gallery.length > 0 && (
          <section className="py-16 border-b border-white/10">
            <h2 className="font-display text-2xl font-bold text-white mb-8">
              Project Gallery
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {project.gallery.map((item) => (
                <figure key={item.id} className="group">
                  <button
                    type="button"
                    onClick={() => setLightboxUrl(item)}
                    className="w-full overflow-hidden border border-white/10 bg-[#0B1224] block cursor-pointer"
                    aria-label={`Enlarge ${item.alt}`}
                  >
                    <img
                      src={item.url}
                      alt={item.alt}
                      referrerPolicy="no-referrer"
                      className="w-full aspect-[4/3] object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </button>
                  {item.caption && (
                    <figcaption className="mt-3 text-xs text-slate-400">
                      {item.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* Related Projects */}
        {related.length > 0 && (
          <section className="pt-16">
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-display text-2xl font-bold text-white">
                Related Visuals
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="text-xs text-slate-400 hover:text-white underline underline-offset-4 cursor-pointer"
              >
                All works
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {related.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => {
                    onSelectProject(rel);
                  }}
                  className="group text-left cursor-pointer"
                >
                  <div className="aspect-[4/3] overflow-hidden border border-white/10 mb-3">
                    <ProjectArtworkCard
                      project={rel}
                      className="w-full h-full"
                      imgClassName="group-hover:scale-105"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-lg font-bold text-white group-hover:text-[#4D74FF] transition-colors truncate">
                      {rel.title}
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-slate-500 shrink-0" />
                  </div>
                  <p className="text-xs text-slate-400 mt-1 tabular-nums">{rel.year}</p>
                </button>
              ))}
            </div>
          </section>
        )}
      </article>

      {/* Lightbox */}
      {lightboxUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center p-6"
        >
          <button
            type="button"
            aria-label="Close image preview"
            onClick={() => setLightboxUrl(null)}
            className="absolute top-6 right-6 w-11 h-11 border border-white/25 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="max-w-5xl max-h-[85vh] flex flex-col items-center">
            <img
              src={lightboxUrl.url}
              alt={lightboxUrl.alt}
              referrerPolicy="no-referrer"
              className="max-h-[78vh] w-auto object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            {lightboxUrl.caption && (
              <p className="mt-4 text-sm text-slate-300">{lightboxUrl.caption}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

function DetailBlock({ title, body }: { title: string; body?: string }) {
  if (!body) return null;
  return (
    <div>
      <h3 className="text-xs tracking-[0.16em] uppercase text-slate-400 mb-3">
        {title}
      </h3>
      <p className="text-base text-slate-200 leading-[1.7] max-w-[65ch] whitespace-pre-line">
        {body}
      </p>
    </div>
  );
}
