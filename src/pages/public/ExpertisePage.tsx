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
          <p className="font-mono text-xs text-[#FFC766]">Capabilities &amp; Craft</p>
          <h1 className="text-display-section mt-4 max-w-3xl font-editorial font-semibold text-white">
            Technology Ecosystem
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[#A9B8CC] sm:text-base">
            An interactive map of the languages, platforms, AI systems, automation frameworks, and creative disciplines I work across. Select any technology to inspect how it connects to real projects.
          </p>
        </Reveal>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter skills by category"
          className="mt-10 flex flex-wrap items-center gap-2 border-y border-white/10 py-4"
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
                    ? 'border border-[#FFA619]/50 bg-[#07294D] text-[#FFC766]'
                    : 'border border-transparent text-[#A9B8CC] hover:text-white'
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
              <section key={category} className="border-b border-white/10 pb-10 last:border-b-0">
                <div className="flex items-baseline justify-between">
                  <h2 className="font-editorial text-2xl font-semibold text-white sm:text-3xl">
                    {category}
                  </h2>
                  <span className="font-mono text-xs tabular-nums text-[#A9B8CC]">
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
                            ? 'border-[#FFA619]/70 bg-[#07294D]/65'
                            : 'border-white/10 bg-[#061425] hover:border-white/25 hover:bg-[#071A2F]'
                        )}
                      >
                        <div className="flex w-full items-baseline justify-between gap-2">
                          <span className="font-sans text-sm font-semibold text-white">
                            {skill.name}
                          </span>
                          {skill.proficiency_label ? (
                            <span className="font-mono text-[11px] text-[#FFC766]">
                              {skill.proficiency_label}
                            </span>
                          ) : null}
                        </div>
                        {skill.description ? (
                          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#A9B8CC]">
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
              <div className="sticky top-28 border border-white/12 bg-[#061425] p-8 sm:p-10">
                <p className="font-mono text-xs text-[#FFC766]">{activeSkill.category}</p>
                <h2 className="mt-3 font-editorial text-4xl font-semibold text-white">
                  {activeSkill.name}
                </h2>
                {activeSkill.proficiency_label ? (
                  <p className="mt-2 font-mono text-xs text-white/80">
                    Focus: {activeSkill.proficiency_label}
                  </p>
                ) : null}

                <p className="mt-5 text-sm leading-relaxed text-[#A9B8CC] sm:text-base">
                  {activeSkill.description ||
                    'Applied across web development, software engineering, and digital product workflows.'}
                </p>

                <div className="mt-8 border-t border-white/10 pt-6">
                  <p className="font-mono text-xs text-[#A9B8CC]">
                    Connected Published Projects
                  </p>
                  {relatedPublishedProjects.length > 0 ? (
                    <ul className="mt-4 divide-y divide-white/8">
                      {relatedPublishedProjects.map((proj) => (
                        <li key={proj.id} className="py-3">
                          <Link
                            to={`/projects/${proj.slug}`}
                            data-cursor="VIEW"
                            className="group flex items-center justify-between text-sm text-white hover:text-[#FFC766]"
                          >
                            <span>{proj.title}</span>
                            <ArrowRight
                              className="h-4 w-4 transition-transform group-hover:translate-x-1"
                              aria-hidden="true"
                            />
                          </Link>
                          <p className="mt-1 text-xs text-[#A9B8CC]">
                            {proj.category} · {proj.status}
                          </p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-xs leading-relaxed text-[#A9B8CC]">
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
