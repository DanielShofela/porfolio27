import React, { useMemo } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { CategoryItem, PortfolioProject } from '../types';
import { filterAndSortProjects } from '../utils/portfolioLogic';
import { ProjectArtworkCard } from './ProjectArtworkCard';

interface Props {
  projects: PortfolioProject[];
  categories: CategoryItem[];
  activeFilter: string;
  onChangeFilter: (slug: string) => void;
  onOpenProject: (project: PortfolioProject) => void;
}

function getLayoutSpan(format: PortfolioProject['layoutFormat'], isFiltered: boolean): string {
  if (isFiltered) {
    return 'md:col-span-6 lg:col-span-6';
  }
  switch (format) {
    case 'featured':
      return 'md:col-span-8 lg:col-span-7';
    case 'tall':
      return 'md:col-span-4 lg:col-span-5';
    case 'wide':
      return 'md:col-span-8 lg:col-span-8';
    case 'square':
      return 'md:col-span-4 lg:col-span-4';
    case 'full':
      return 'md:col-span-12 lg:col-span-12';
    case 'compact':
    default:
      return 'md:col-span-6 lg:col-span-6';
  }
}

function getAspectClass(format: PortfolioProject['layoutFormat'], isFiltered: boolean): string {
  if (isFiltered) {
    return 'aspect-[4/3]';
  }
  switch (format) {
    case 'tall':
      return 'aspect-[3/4] md:aspect-auto md:h-[520px]';
    case 'featured':
      return 'aspect-[4/3] md:aspect-auto md:h-[520px]';
    case 'wide':
      return 'aspect-[16/9] md:h-[420px]';
    case 'square':
      return 'aspect-square md:h-[420px]';
    case 'full':
      return 'aspect-[16/9] md:aspect-[21/8]';
    case 'compact':
    default:
      return 'aspect-[4/3] md:h-[380px]';
  }
}

export const WorksGallery: React.FC<Props> = ({
  projects,
  categories,
  activeFilter,
  onChangeFilter,
  onOpenProject,
}) => {
  const filtered = useMemo(
    () => filterAndSortProjects(projects, activeFilter),
    [projects, activeFilter]
  );

  const isFiltered = activeFilter !== 'all';
  const categoryNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    categories.forEach((c) => {
      map[c.slug] = c.name;
    });
    return map;
  }, [categories]);

  const filterOptions = [
    { slug: 'all', label: 'ALL WORK' },
    ...categories.map((c) => ({
      slug: c.slug,
      label: c.filterLabel || c.name.toUpperCase(),
    })),
  ];

  return (
    <section
      id="works"
      className="relative scroll-mt-16 py-24 md:py-32 px-5 md:px-10 bg-[#080C17] border-t border-white/10"
    >
      <div className="max-w-[1440px] mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10">
          <div>
            <p className="font-editorial italic text-xl text-[#4D74FF] mb-2">
              Curated Archive
            </p>
            <h2
              className="font-display font-bold text-white tracking-[-0.035em] leading-none"
              style={{ fontSize: 'clamp(2.25rem, 4.4vw, 3.85rem)' }}
            >
              Selected Works
            </h2>
          </div>

          <p className="text-sm text-slate-400 tabular-nums">
            Showing {filtered.length}{' '}
            {filtered.length === 1 ? 'project' : 'projects'}
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="flex flex-wrap items-center gap-2 pb-8 mb-10 border-b border-white/10"
        >
          {filterOptions.map((opt) => {
            const active = activeFilter === opt.slug;
            return (
              <button
                key={opt.slug}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeFilter(opt.slug)}
                className={`px-4 py-2 text-xs font-semibold tracking-[0.1em] transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  active
                    ? 'bg-[#2E5BFF] border-[#2E5BFF] text-white'
                    : 'bg-transparent border-white/15 text-slate-300 hover:border-white/40 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Asymmetric Editorial Grid */}
        {filtered.length === 0 ? (
          <div className="py-24 px-6 border border-white/10 bg-[#06070B] text-center">
            <h3 className="font-display text-2xl font-bold text-white mb-2">
              No published works in this category yet
            </h3>
            <p className="text-sm text-slate-400 mb-6">
              Add and publish a project in /admin, or switch back to view all works.
            </p>
            <button
              type="button"
              onClick={() => onChangeFilter('all')}
              className="px-6 py-2.5 bg-[#2E5BFF] hover:bg-[#4D74FF] text-white text-xs font-semibold tracking-[0.1em] uppercase cursor-pointer"
            >
              Show All Work
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10">
            {filtered.map((project, idx) => (
              <article
                key={project.id}
                className={`${getLayoutSpan(project.layoutFormat, isFiltered)} flex flex-col`}
              >
                <button
                  type="button"
                  onClick={() => onOpenProject(project)}
                  aria-label={`Open case study for ${project.title}`}
                  className="group text-left w-full flex flex-col h-full cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4D74FF]"
                >
                  <div
                    className={`w-full overflow-hidden border border-white/10 group-hover:border-[#2E5BFF]/70 transition-colors duration-300 ${getAspectClass(
                      project.layoutFormat,
                      isFiltered
                    )}`}
                  >
                    <ProjectArtworkCard
                      project={project}
                      priority={idx < 2}
                      className="w-full h-full"
                      imgClassName="group-hover:scale-[1.04]"
                    />
                  </div>

                  {/* Clean Zero-Pill Editorial Caption */}
                  <div className="pt-4 flex items-start justify-between gap-4 border-b border-white/10 pb-4 flex-1">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mb-1.5">
                        <span>{categoryNameMap[project.category] || project.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{project.year}</span>
                        {project.isPlaceholder && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#FF6B57]">Placeholder</span>
                          </>
                        )}
                      </div>
                      <h3 className="font-display text-xl md:text-2xl font-bold text-white group-hover:text-[#4D74FF] transition-colors truncate">
                        {project.title}
                      </h3>
                    </div>

                    <ArrowUpRight
                      aria-hidden="true"
                      className="w-5 h-5 text-slate-500 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mt-1"
                    />
                  </div>
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
