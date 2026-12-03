import { ArrowLeft, ArrowRight, ArrowUpRight, Expand } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { GalleryLightbox } from '../../components/projects/GalleryLightbox';
import { ProjectVisual } from '../../components/ui/EditorialVisual';
import { Reveal } from '../../components/ui/Reveal';
import { usePortfolio } from '../../context/PortfolioContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { formatDisplayDate, sanitizeExternalUrl } from '../../lib/utils';

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const isPreview = searchParams.get('preview') === '1';
  const { data, admin } = usePortfolio();
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const project = useMemo(
    () =>
      data.projects.find(
        (p) => p.slug === slug && (p.is_published || (isPreview && admin.authenticated))
      ),
    [admin.authenticated, data.projects, isPreview, slug]
  );

  const galleryItems = useMemo(
    () =>
      project
        ? data.gallery
            .filter((g) => g.project_id === project.id)
            .sort((a, b) => a.display_order - b.display_order)
        : [],
    [data.gallery, project]
  );

  const relatedProjects = useMemo(() => {
    if (!project) return [];
    return data.projects
      .filter((p) => p.is_published && p.id !== project.id)
      .sort((a, b) => {
        const sameCatA = a.category === project.category ? 0 : 1;
        const sameCatB = b.category === project.category ? 0 : 1;
        return sameCatA - sameCatB || a.display_order - b.display_order;
      })
      .slice(0, 2);
  }, [data.projects, project]);

  useDocumentMeta({
    title: project ? `${project.title} — Case Study · Godsfavour Innocent` : 'Project Not Found',
    description: project?.short_description || 'Case study by Godsfavour Innocent.',
    path: slug ? `/projects/${slug}` : '/projects',
  });

  if (!project) {
    return (
      <div className="mx-auto max-w-[1360px] px-5 pt-36 pb-28 sm:px-8 lg:px-12">
        <p className="font-mono text-xs text-[#FFC766]">Case Study Unavailable</p>
        <h1 className="mt-4 font-editorial text-4xl font-semibold text-white sm:text-5xl">
          This project could not be found.
        </h1>
        <p className="mt-4 max-w-lg text-sm text-[#A9B8CC]">
          It may still be a draft awaiting verification or the link may have moved.
        </p>
        <Link
          to="/projects"
          className="mt-8 inline-flex items-center gap-2 border border-white/20 px-6 py-3 text-sm font-medium text-white hover:border-[#FFA619] hover:text-[#FFC766]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Projects</span>
        </Link>
      </div>
    );
  }

  const safeLiveUrl = sanitizeExternalUrl(project.live_url);
  const safeGithubUrl = sanitizeExternalUrl(project.github_url);
  const startLabel = formatDisplayDate(project.start_date);
  const endLabel = formatDisplayDate(project.completion_date);

  const narrativeSections = [
    { label: '01 · Overview', heading: 'Project Overview', body: project.full_description },
    { label: '02 · Problem & Opportunity', heading: 'The Challenge', body: project.challenge },
    { label: '03 · Objectives', heading: 'Project Objectives', body: project.objectives },
    { label: '04 · Approach', heading: 'Approach & Architecture', body: project.approach },
    { label: '05 · Solution', heading: 'The Solution', body: project.solution },
    { label: '06 · Delivery & Outcomes', heading: 'Completed Functionality & Status', body: project.outcomes },
  ].filter((sec) => Boolean(sec.body && sec.body.trim()));

  return (
    <article className="pt-28 pb-24 lg:pt-36 lg:pb-32">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        {!project.is_published ? (
          <div className="mb-8 border border-[#FFA619]/50 bg-[#FFA619]/10 px-5 py-3 text-xs text-[#FFC766]">
            Admin Draft Preview — This project is not publicly visible until verified and published.
          </div>
        ) : null}

        <Link
          to="/projects"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#A9B8CC] transition-colors hover:text-[#FFC766]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Project Archive</span>
        </Link>

        {/* Case Study Header */}
        <header className="mt-8 border-b border-white/10 pb-12">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#FFC766]">
            <span>{project.category}</span>
            <span aria-hidden="true">·</span>
            <span>{project.status}</span>
            <span aria-hidden="true">·</span>
            <span>{project.contribution_type}</span>
          </div>

          <h1 className="text-display-hero mt-5 max-w-4xl font-editorial font-semibold text-white">
            {project.title}
          </h1>

          <p className="mt-6 max-w-3xl text-base leading-relaxed text-[#A9B8CC] sm:text-lg">
            {project.short_description}
          </p>

          <div className="mt-10 grid gap-6 border-t border-white/10 pt-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="font-mono text-[11px] text-[#A9B8CC]">Role &amp; Contribution</p>
              <p className="mt-1.5 text-sm text-white">{project.role_description}</p>
            </div>
            <div>
              <p className="font-mono text-[11px] text-[#A9B8CC]">Current Status</p>
              <p className="mt-1.5 text-sm text-white">{project.status}</p>
            </div>
            {startLabel || endLabel ? (
              <div>
                <p className="font-mono text-[11px] text-[#A9B8CC]">Timeline</p>
                <p className="mt-1.5 text-sm text-white">
                  {startLabel && endLabel
                    ? `${startLabel} — ${endLabel}`
                    : endLabel || startLabel}
                </p>
              </div>
            ) : null}
            {safeLiveUrl || safeGithubUrl ? (
              <div>
                <p className="font-mono text-[11px] text-[#A9B8CC]">External Links</p>
                <div className="mt-1.5 flex flex-wrap gap-4 text-sm">
                  {safeLiveUrl ? (
                    <a
                      href={safeLiveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#FFC766] hover:text-white"
                    >
                      <span>Live Project</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : null}
                  {safeGithubUrl ? (
                    <a
                      href={safeGithubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-white hover:text-[#FFC766]"
                    >
                      <span>GitHub</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        </header>

        {/* Primary Visual Plate */}
        <Reveal className="mt-12">
          <ProjectVisual
            title={project.title}
            category={project.category}
            slug={project.slug}
            imageUrl={project.cover_image}
            className="aspect-[16/9] max-h-[600px] w-full"
          />
        </Reveal>

        {/* Narrative Sections */}
        <div className="mt-16 grid gap-14 lg:grid-cols-12">
          <div className="space-y-14 lg:col-span-8">
            {narrativeSections.map((sec) => (
              <Reveal key={sec.label}>
                <section className="border-t border-white/10 pt-8">
                  <p className="font-mono text-xs text-[#FFC766]">{sec.label}</p>
                  <h2 className="mt-2 font-editorial text-3xl font-semibold text-white">
                    {sec.heading}
                  </h2>
                  <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-[#A9B8CC]">
                    {sec.body}
                  </p>
                </section>
              </Reveal>
            ))}
          </div>

          {/* Sticky Sidebar: Features & Technology Stack */}
          <aside className="space-y-10 lg:col-span-4">
            {project.features.length > 0 ? (
              <div className="border border-white/10 bg-[#061425] p-7">
                <h2 className="font-editorial text-2xl font-semibold text-white">
                  Key Capabilities
                </h2>
                <ul className="mt-5 space-y-3 text-sm leading-relaxed text-[#A9B8CC]">
                  {project.features.map((feat, idx) => (
                    <li
                      key={`${feat}-${idx}`}
                      className="flex items-start gap-3 border-b border-white/6 pb-3 last:border-b-0 last:pb-0"
                    >
                      <span className="font-mono text-[11px] tabular-nums text-[#FFC766]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {project.technology_stack.length > 0 ? (
              <div className="border border-white/10 bg-[#061425] p-7">
                <h2 className="font-editorial text-2xl font-semibold text-white">
                  Technologies Used
                </h2>
                <ul className="mt-4 divide-y divide-white/8 text-sm text-[#A9B8CC]">
                  {project.technology_stack.map((tech) => (
                    <li key={tech} className="py-2.5 font-mono text-xs text-white/90">
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </aside>
        </div>

        {/* Project Gallery & Lightbox */}
        {galleryItems.length > 0 ? (
          <section className="mt-20 border-t border-white/10 pt-12">
            <p className="font-mono text-xs text-[#FFC766]">Visual Gallery</p>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-white">
              Screenshots &amp; Artefacts
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {galleryItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  data-cursor="OPEN"
                  className="group text-left border border-white/10 bg-[#061425] transition-colors hover:border-[#FFA619]/50"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img
                      src={item.image_url}
                      alt={item.caption || `${project.title} screenshot ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center bg-[#040F1C]/80 text-white opacity-0 transition-opacity group-hover:opacity-100">
                      <Expand className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                  {item.caption ? (
                    <p className="p-4 text-xs text-[#A9B8CC]">{item.caption}</p>
                  ) : null}
                </button>
              ))}
            </div>
          </section>
        ) : null}

        {/* Related Published Projects */}
        {relatedProjects.length > 0 ? (
          <section className="mt-24 border-t border-white/10 pt-14">
            <div className="flex items-end justify-between">
              <div>
                <p className="font-mono text-xs text-[#FFC766]">Continue Exploring</p>
                <h2 className="mt-2 font-editorial text-3xl font-semibold text-white">
                  Related Projects
                </h2>
              </div>
              <Link
                to="/projects"
                className="text-xs font-medium text-[#A9B8CC] hover:text-[#FFC766]"
              >
                All Projects
              </Link>
            </div>
            <div className="mt-10 grid gap-8 md:grid-cols-2">
              {relatedProjects.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/projects/${rel.slug}`}
                  data-cursor="VIEW"
                  className="group border border-white/10 bg-[#061425] p-7 transition-colors hover:border-[#FFA619]/40"
                >
                  <p className="text-xs text-[#A9B8CC]">
                    {rel.category} · {rel.status}
                  </p>
                  <h3 className="mt-2 font-editorial text-2xl font-semibold text-white group-hover:text-[#FFC766]">
                    {rel.title}
                  </h3>
                  <p className="mt-3 line-clamp-2 text-sm text-[#A9B8CC]">
                    {rel.short_description}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-white group-hover:text-[#FFC766]">
                    <span>Read Case Study</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </div>

      {lightboxIdx !== null ? (
        <GalleryLightbox
          items={galleryItems}
          activeIndex={lightboxIdx}
          onClose={() => setLightboxIdx(null)}
          onChangeIndex={setLightboxIdx}
        />
      ) : null}
    </article>
  );
}
