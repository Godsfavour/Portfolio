import { ArrowLeft, ArrowRight, Columns2, List } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProjectVisual } from '../../components/ui/EditorialVisual';
import { Reveal } from '../../components/ui/Reveal';
import { usePortfolio } from '../../context/PortfolioContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { cn } from '../../lib/utils';
import type { ProjectCategory } from '../../types/portfolio';

const ALL_CATEGORIES: Array<'All' | ProjectCategory> = [
  'All',
  'SaaS and Business Software',
  'Web Applications',
  'AI Solutions',
  'Automation',
  'E-commerce',
  'Mobile Applications',
  'Digital Products',
  'Creative and Digital Experiences',
  'Product Strategy and Research',
];

export function ProjectsPage() {
  const { data } = usePortfolio();
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProjectCategory>('All');
  const [viewMode, setViewMode] = useState<'horizontal' | 'index'>('horizontal');
  const trackRef = useRef<HTMLDivElement>(null);

  useDocumentMeta({
    title: 'Projects — Godsfavour Innocent',
    description:
      'Explore software platforms, web applications, AI workflows, automation systems, and digital products built by Godsfavour Innocent.',
    path: '/projects',
  });

  const publishedProjects = useMemo(
    () =>
      data.projects
        .filter((p) => p.is_published)
        .sort((a, b) => a.display_order - b.display_order),
    [data.projects]
  );

  const availableCategories = useMemo(() => {
    const present = new Set(publishedProjects.map((p) => p.category));
    return ALL_CATEGORIES.filter((cat) => cat === 'All' || present.has(cat));
  }, [publishedProjects]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return publishedProjects;
    return publishedProjects.filter((p) => p.category === selectedCategory);
  }, [publishedProjects, selectedCategory]);

  const scrollTrack = (direction: 'prev' | 'next') => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.min(el.clientWidth * 0.78, 680);
    el.scrollBy({
      left: direction === 'next' ? step : -step,
      behavior: 'smooth',
    });
  };

  return (
    <div className="pt-28 pb-24 lg:pt-36 lg:pb-32">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <Reveal>
          <p className="font-mono text-xs text-[#FFC766]">Project Archive</p>
          <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="text-display-section font-editorial font-semibold text-white">
                Selected Works &amp; Case Studies
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-[#A9B8CC] sm:text-base">
                Verified software builds, automation workflows, custom WordPress systems, and web platforms. Only verified and published records appear publicly.
              </p>
            </div>

            {/* Desktop layout toggle (horizontal showcase vs editorial index) */}
            <div className="hidden items-center gap-1 border border-white/12 bg-[#071A2F]/60 p-1 lg:inline-flex">
              <button
                type="button"
                onClick={() => setViewMode('horizontal')}
                className={cn(
                  'inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors',
                  viewMode === 'horizontal'
                    ? 'bg-[#FFA619] text-[#040F1C]'
                    : 'text-[#A9B8CC] hover:text-white'
                )}
              >
                <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Showcase</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('index')}
                className={cn(
                  'inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors',
                  viewMode === 'index'
                    ? 'bg-[#FFA619] text-[#040F1C]'
                    : 'text-[#A9B8CC] hover:text-white'
                )}
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Index</span>
              </button>
            </div>
          </div>
        </Reveal>

        {/* Category Filter Controls */}
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="mt-10 flex flex-wrap items-center gap-2 border-y border-white/10 py-4"
        >
          {availableCategories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  'px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors',
                  active
                    ? 'bg-[#07294D] text-[#FFC766] border border-[#FFA619]/45'
                    : 'border border-transparent text-[#A9B8CC] hover:text-white'
                )}
              >
                {category}
              </button>
            );
          })}
          <span className="ml-auto font-mono text-xs tabular-nums text-[#A9B8CC]">
            {filteredProjects.length}{' '}
            {filteredProjects.length === 1 ? 'project' : 'projects'}
          </span>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="mt-14 border border-white/10 bg-[#071A2F]/50 p-12 text-center">
            <p className="font-editorial text-2xl text-white">No published projects in this category yet.</p>
            <p className="mt-2 text-sm text-[#A9B8CC]">
              Try selecting another category or check back as more projects are verified and published.
            </p>
          </div>
        ) : (
          <>
            {/* DESKTOP HORIZONTAL EXPLORATION PANEL (NO SCROLL-HIJACKING) */}
            {viewMode === 'horizontal' ? (
              <div className="mt-12 hidden lg:block">
                <div className="mb-5 flex items-center justify-between">
                  <p className="text-xs text-[#A9B8CC]">
                    Scroll horizontally or use controls to explore case study panels
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => scrollTrack('prev')}
                      aria-label="Scroll projects left"
                      className="inline-flex h-10 w-10 items-center justify-center border border-white/15 text-white transition-colors hover:border-[#FFA619] hover:text-[#FFC766]"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollTrack('next')}
                      aria-label="Scroll projects right"
                      className="inline-flex h-10 w-10 items-center justify-center border border-white/15 text-white transition-colors hover:border-[#FFA619] hover:text-[#FFC766]"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div
                  ref={trackRef}
                  tabIndex={0}
                  aria-label="Horizontal project showcase"
                  data-cursor="DRAG"
                  className="showcase-scroll flex snap-x snap-mandatory gap-8 overflow-x-auto pb-8 focus-visible:outline-[#FFA619]"
                >
                  {filteredProjects.map((project, idx) => {
                    const num = String(idx + 1).padStart(2, '0');
                    return (
                      <article
                        key={project.id}
                        className="group w-[620px] shrink-0 snap-start border border-white/10 bg-[#061425] transition-colors hover:border-[#FFA619]/35"
                      >
                        <Link
                          to={`/projects/${project.slug}`}
                          data-cursor="VIEW"
                          className="block"
                        >
                          <ProjectVisual
                            title={project.title}
                            category={project.category}
                            slug={project.slug}
                            imageUrl={project.cover_image}
                            indexLabel={num}
                            className="aspect-[16/10] w-full border-0 border-b border-white/10"
                          />
                        </Link>
                        <div className="p-8">
                          <div className="flex items-center gap-2.5 text-xs text-[#A9B8CC]">
                            <span className="font-mono tabular-nums text-[#FFC766]">{num}</span>
                            <span aria-hidden="true">·</span>
                            <span>{project.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{project.status}</span>
                          </div>
                          <h2 className="mt-3 font-editorial text-3xl font-semibold text-white transition-colors group-hover:text-[#FFC766]">
                            <Link to={`/projects/${project.slug}`}>{project.title}</Link>
                          </h2>
                          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[#A9B8CC]">
                            {project.short_description}
                          </p>
                          <div className="mt-5 border-t border-white/8 pt-4 text-xs text-[#A9B8CC]">
                            <p>
                              <span className="text-white/90">Role:</span> {project.role_description}
                            </p>
                            {project.technology_stack.length > 0 ? (
                              <p className="mt-2 font-mono text-[11px] text-[#A9B8CC]/90">
                                {project.technology_stack.join(' · ')}
                              </p>
                            ) : null}
                          </div>
                          <div className="mt-6">
                            <Link
                              to={`/projects/${project.slug}`}
                              data-cursor="VIEW"
                              className="inline-flex items-center gap-2 text-sm font-medium text-white hover:text-[#FFC766]"
                            >
                              <span>Read Case Study</span>
                              <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* EDITORIAL INDEX VIEW (ALWAYS USED ON MOBILE, OPTIONAL ON DESKTOP) */}
            <div className={cn('mt-12 divide-y divide-white/10', viewMode === 'horizontal' && 'lg:hidden')}>
              {filteredProjects.map((project, idx) => {
                const num = String(idx + 1).padStart(2, '0');
                return (
                  <Reveal key={project.id}>
                    <article className="group grid gap-7 py-10 lg:grid-cols-12 lg:items-center lg:gap-10">
                      <div className="lg:col-span-5">
                        <Link to={`/projects/${project.slug}`} data-cursor="VIEW" className="block">
                          <ProjectVisual
                            title={project.title}
                            category={project.category}
                            slug={project.slug}
                            imageUrl={project.cover_image}
                            indexLabel={num}
                            className="aspect-[16/10] w-full"
                          />
                        </Link>
                      </div>
                      <div className="lg:col-span-7">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#A9B8CC]">
                          <span className="font-mono tabular-nums text-[#FFC766]">{num}</span>
                          <span aria-hidden="true">·</span>
                          <span>{project.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{project.status}</span>
                        </div>
                        <h2 className="mt-3 font-editorial text-3xl font-semibold text-white transition-colors group-hover:text-[#FFC766] sm:text-4xl">
                          <Link to={`/projects/${project.slug}`}>{project.title}</Link>
                        </h2>
                        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A9B8CC] sm:text-base">
                          {project.short_description}
                        </p>
                        <p className="mt-4 text-xs text-[#A9B8CC]">
                          <span className="text-white/90">Contribution:</span>{' '}
                          {project.role_description}
                        </p>
                        {project.technology_stack.length > 0 ? (
                          <p className="mt-2 font-mono text-[11px] text-[#A9B8CC]">
                            {project.technology_stack.join(' · ')}
                          </p>
                        ) : null}
                        <div className="mt-6">
                          <Link
                            to={`/projects/${project.slug}`}
                            data-cursor="VIEW"
                            className="inline-flex items-center gap-2 text-sm font-medium text-white hover:text-[#FFC766]"
                          >
                            <span>View Case Study</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
