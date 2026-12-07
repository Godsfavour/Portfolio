import { ArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Reveal } from '../../components/ui/Reveal';
import { usePortfolio } from '../../context/PortfolioContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { cn } from '../../lib/utils';
import type { SkillCategory } from '../../types/portfolio';

const SKILL_CATEGORIES: Array<'All' | SkillCategory> = [
  'All',
  'Frontend',
  'Backend',
  'CMS and E-commerce',
  'Database and Storage',
  'AI and Intelligent Systems',
  'Automation',
  'Deployment and Infrastructure',
  'Design and Creative',
];

export function ExpertisePage() {
  const { data } = usePortfolio();
  const [selectedCategory, setSelectedCategory] = useState<'All' | SkillCategory>('All');
  const [activeSkillId, setActiveSkillId] = useState<string | null>(null);

  useDocumentMeta({
    title: 'Expertise & Technology Ecosystem — Godsfavour Innocent',
    description:
      'Explore the frontend, backend, database, AI, automation, WordPress, infrastructure, and creative capabilities across Godsfavour Innocent’s work.',
    path: '/expertise',
  });

  const visibleSkills = useMemo(
    () =>
      data.skills
        .filter((s) => s.is_visible)
        .sort((a, b) => a.display_order - b.display_order),
    [data.skills]
  );

  const filteredSkills = useMemo(() => {
    if (selectedCategory === 'All') return visibleSkills;
    return visibleSkills.filter((s) => s.category === selectedCategory);
  }, [selectedCategory, visibleSkills]);

  const groupedByCategory = useMemo(() => {
    const map = new Map<SkillCategory, typeof visibleSkills>();
    for (const skill of filteredSkills) {
      const existing = map.get(skill.category) || [];
      existing.push(skill);
      map.set(skill.category, existing);
    }
    return Array.from(map.entries());
  }, [filteredSkills]);

  const activeSkill = useMemo(() => {
    if (activeSkillId) {
      const found = filteredSkills.find((s) => s.id === activeSkillId);
      if (found) return found;
    }
    return filteredSkills[0] || null;
  }, [activeSkillId, filteredSkills]);

  const relatedPublishedProjects = useMemo(() => {
    if (!activeSkill) return [];
    const slugSet = new Set(activeSkill.related_project_slugs || []);
    return data.projects.filter(
      (p) =>
        p.is_published &&
        (slugSet.has(p.slug) ||
          p.technology_stack.some((t) => t.toLowerCase() === activeSkill.name.toLowerCase()))
    );
  }, [activeSkill, data.projects]);

  return (
    <div className="pt-28 pb-24 lg:pt-36 lg:pb-32">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <Reveal>
          <p className="font-mono text-xs text-accent">Capabilities &amp; Craft</p>
          <h1 className="text-display-section mt-4 max-w-3xl font-editorial font-semibold text-ink">
            Technology Ecosystem
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            An interactive map of the languages, platforms, AI systems, automation frameworks, and creative disciplines I work across. Select any technology to inspect how it connects to real projects.
          </p>
        </Reveal>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter skills by category"
          className="mt-10 flex flex-wrap items-center gap-2 border-y border-line py-4"
        >
          {SKILL_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  setSelectedCategory(category);
                  setActiveSkillId(null);
                }}
                className={cn(
                  'px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors',
                  active
                    ? 'border border-[#FFA619]/50 bg-active-bg text-accent'
                    : 'border border-transparent text-muted hover:text-ink'
                )}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Interactive Split: Ecosystem Matrix + Contextual Inspector */}
        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          <div className="space-y-12 lg:col-span-7">
            {groupedByCategory.map(([category, items], groupIdx) => (
              <section key={category} className="border-b border-line pb-10 last:border-b-0">
                <div className="flex items-baseline justify-between">
                  <h2 className="font-editorial text-2xl font-semibold text-ink sm:text-3xl">
                    {category}
                  </h2>
                  <span className="font-mono text-xs tabular-nums text-muted">
                    {String(groupIdx + 1).padStart(2, '0')} · {items.length}
                  </span>
                </div>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {items.map((skill) => {
                    const isSelected = activeSkill?.id === skill.id;
                    return (
                      <button
                        key={skill.id}
                        type="button"
                        onClick={() => setActiveSkillId(skill.id)}
                        className={cn(
                          'group flex flex-col items-start justify-between border p-5 text-left transition-colors duration-200',
                          isSelected
                            ? 'border-[#FFA619]/75 bg-active-bg'
                            : 'border-line bg-surface hover:border-line-strong hover:bg-surface-alt'
                        )}
                      >
                        <div className="flex w-full items-baseline justify-between gap-2">
                          <span className="font-sans text-sm font-semibold text-ink">
                            {skill.name}
                          </span>
                          {skill.proficiency_label ? (
                            <span className="font-mono text-[11px] text-accent">
                              {skill.proficiency_label}
                            </span>
                          ) : null}
                        </div>
                        {skill.description ? (
                          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">
                            {skill.description}
                          </p>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>

          {/* Sticky Inspector Panel */}
          <aside className="lg:col-span-5">
            {activeSkill ? (
              <div className="sticky top-28 border border-line bg-surface p-8 sm:p-10">
                <p className="font-mono text-xs text-accent">{activeSkill.category}</p>
                <h2 className="mt-3 font-editorial text-4xl font-semibold text-ink">
                  {activeSkill.name}
                </h2>
                {activeSkill.proficiency_label ? (
                  <p className="mt-2 font-mono text-xs text-ink-soft">
                    Focus: {activeSkill.proficiency_label}
                  </p>
                ) : null}

                <p className="mt-5 text-sm leading-relaxed text-muted sm:text-base">
                  {activeSkill.description ||
                    'Applied across web development, software engineering, and digital product workflows.'}
                </p>

                <div className="mt-8 border-t border-line pt-6">
                  <p className="font-mono text-xs text-muted">
                    Connected Published Projects
                  </p>
                  {relatedPublishedProjects.length > 0 ? (
                    <ul className="mt-4 divide-y divide-line">
                      {relatedPublishedProjects.map((proj) => (
                        <li key={proj.id} className="py-3">
                          <Link
                            to={`/projects/${proj.slug}`}
                            data-cursor="VIEW"
                            className="group flex items-center justify-between text-sm text-ink hover:text-accent"
                          >
                            <span>{proj.title}</span>
                            <ArrowRight
                              className="h-4 w-4 transition-transform group-hover:translate-x-1"
                              aria-hidden="true"
                            />
                          </Link>
                          <p className="mt-1 text-xs text-muted">
                            {proj.category} · {proj.status}
                          </p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-xs leading-relaxed text-muted">
                      Used across internal builds, training curricula, or draft projects awaiting verification in the archive.
                    </p>
                  )}
                </div>
              </div>
            ) : null}
          </aside>
        </div>
      </div>
    </div>
  );
}
