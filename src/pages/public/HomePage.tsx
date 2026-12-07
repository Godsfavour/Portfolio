import { ArrowDown, ArrowRight, ArrowUpRight, Check, Copy } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PortraitFrame, ProjectVisual, VentureMonogram } from '../../components/ui/EditorialVisual';
import { MagneticButton } from '../../components/ui/MagneticButton';
import { Reveal } from '../../components/ui/Reveal';
import { usePortfolio } from '../../context/PortfolioContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { formatDisplayDate, sanitizeExternalUrl } from '../../lib/utils';

export function HomePage() {
  const { data, getSetting } = usePortfolio();
  const { profile, projects, ventures, currentlyBuilding, testimonials } = data;
  const [copiedEmail, setCopiedEmail] = useState(false);

  useDocumentMeta({
    title: 'Godsfavour Innocent — Full-Stack Developer, AI Solutions & Entrepreneur',
    description: profile.positioning_statement,
    path: '/',
  });

  const featuredProjects = projects
    .filter((p) => p.is_published && p.is_featured)
    .sort((a, b) => a.display_order - b.display_order)
    .slice(0, 4);

  const featuredVentures = ventures
    .filter((v) => v.is_published)
    .sort((a, b) => a.display_order - b.display_order)
    .slice(0, 3);

  const activeBuilds = currentlyBuilding.filter((item) => item.is_visible);
  const approvedTestimonials = testimonials.filter((t) => t.is_approved && t.is_visible);

  const heroSupporting = getSetting(
    'hero_supporting_copy',
    'From web applications and AI-powered tools to business platforms and digital ventures, I turn ideas into functional products and experiences.'
  );
  const closingHeadline = getSetting('closing_headline', 'Have an idea worth building?');
  const closingSubcopy = getSetting(
    'closing_subcopy',
    "Let's explore what we can create together."
  );

  const whatsappDigits = profile.phone.replace(/[^\d]/g, '');

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      // Fallback ignored if clipboard permission denied
    }
  };

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative flex min-h-[100svh] flex-col justify-between pt-24 pb-12 lg:pt-28 lg:pb-16">
        <div className="mx-auto grid w-full max-w-[1360px] flex-1 items-stretch gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:px-12">
          {/* Dominant Typographic Column */}
          <div className="flex flex-col justify-between py-4 lg:col-span-7 lg:py-8">
            <div>
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="text-xs font-medium tracking-[0.14em] text-accent sm:text-sm"
              >
                Full-Stack Developer · AI Solutions Developer · Technology Entrepreneur
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="text-display-hero mt-6 font-editorial font-semibold tracking-tight text-ink"
              >
                {profile.full_name}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="mt-8 max-w-2xl font-editorial text-2xl leading-snug text-ink-soft sm:text-3xl lg:text-[2.05rem]"
              >
                {profile.positioning_statement}
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="mt-5 max-w-xl text-sm leading-relaxed text-muted sm:text-base"
              >
                {heroSupporting}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
                className="mt-10 flex flex-wrap items-center gap-4"
              >
                <MagneticButton
                  to="/projects"
                  cursorLabel="EXPLORE"
                  className="bg-[#FFA619] px-7 py-3.5 text-sm font-semibold text-[#040F1C] hover:bg-[#FFC766]"
                >
                  <span>Explore My Work</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </MagneticButton>

                <MagneticButton
                  to="/contact"
                  cursorLabel="OPEN"
                  className="border border-line-strong px-7 py-3.5 text-sm font-medium text-ink hover:border-[#FFA619]/70 hover:text-accent"
                >
                  <span>Let&apos;s Connect</span>
                </MagneticButton>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.48 }}
              className="mt-14 hidden items-center justify-between border-t border-line pt-6 text-xs text-muted lg:flex"
            >
              <span>Based in {profile.location} · Working across Web, AI &amp; Ventures</span>
              <a
                href="#philosophy"
                className="inline-flex items-center gap-2 text-ink-soft transition-colors hover:text-accent"
              >
                <span>Scroll to explore</span>
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </motion.div>
          </div>

          {/* Editorial Portrait Composition */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <PortraitFrame
              imageUrl={profile.profile_image}
              fullName={profile.full_name}
              location={profile.location}
              className="h-full min-h-[420px] lg:min-h-[560px]"
            />
          </motion.div>
        </div>
      </section>

      {/* 2. EDITORIAL INTRODUCTION & PHILOSOPHY */}
      <section
        id="philosophy"
        className="border-t border-line bg-surface py-24 lg:py-36"
      >
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-3">
              <Reveal>
                <p className="font-mono text-xs tabular-nums text-accent">01 · Philosophy</p>
                <h2 className="mt-3 font-editorial text-2xl font-medium text-ink">
                  Beyond writing code
                </h2>
              </Reveal>
            </div>

            <div className="lg:col-span-9">
              <Reveal delay={0.08}>
                <p className="text-editorial-lead font-editorial font-normal text-ink-soft">
                  {profile.philosophy_statement}
                </p>
              </Reveal>

              <Reveal delay={0.16}>
                <div className="mt-12 grid gap-8 border-t border-line pt-10 sm:grid-cols-3">
                  <div>
                    <h3 className="font-sans text-sm font-semibold text-ink">
                      Product Architecture
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted">
                      Translating operational bottlenecks into structured web applications, SaaS platforms, and reliable software workflows.
                    </p>
                  </div>
                  <div>
                    <h3 className="font-sans text-sm font-semibold text-ink">
                      Intelligent Automation
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted">
                      Applying AI models, n8n pipelines, and custom API integrations with deliberate human oversight.
                    </p>
                  </div>
                  <div>
                    <h3 className="font-sans text-sm font-semibold text-ink">
                      Venture Building
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted">
                      Combining technical execution with product strategy to build businesses and digital platforms built for real markets.
                    </p>
                  </div>
                </div>

                <div className="mt-10">
                  <Link
                    to="/about"
                    className="inline-flex items-center gap-2 text-sm font-medium text-accent transition-colors hover:text-ink"
                  >
                    <span>Read more about my journey and approach</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURED WORK PREVIEW */}
      <section className="border-t border-line py-24 lg:py-32">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <Reveal>
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="font-mono text-xs tabular-nums text-accent">02 · Selected Work</p>
                <h2 className="text-display-section mt-3 font-editorial font-semibold text-ink">
                  Featured Projects
                </h2>
              </div>
              <Link
                to="/projects"
                data-cursor="EXPLORE"
                className="inline-flex items-center gap-2 border-b border-[#FFA619]/60 pb-1 text-sm font-medium text-ink transition-colors hover:text-accent"
              >
                <span>Explore full project archive</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          {featuredProjects.length === 0 ? (
            <div className="mt-14 border border-line bg-surface p-10 text-center">
              <p className="font-editorial text-2xl text-ink">
                Selected case studies are being curated.
              </p>
              <p className="mt-2 text-sm text-muted">
                Publish and feature verified projects from the portfolio CMS to showcase them here.
              </p>
            </div>
          ) : (
            <div className="mt-16 space-y-20 lg:space-y-24">
              {featuredProjects.map((project, index) => {
                const numberLabel = String(index + 1).padStart(2, '0');
                const reverse = index % 2 === 1;
                return (
                  <Reveal key={project.id}>
                    <article className="group grid items-center gap-8 border-t border-line pt-10 lg:grid-cols-12 lg:gap-12">
                      <div className={reverse ? 'lg:order-2 lg:col-span-7' : 'lg:col-span-7'}>
                        <Link
                          to={`/projects/${project.slug}`}
                          data-cursor="VIEW"
                          className="block focus-visible:outline-offset-4"
                        >
                          <ProjectVisual
                            title={project.title}
                            category={project.category}
                            slug={project.slug}
                            imageUrl={project.cover_image}
                            indexLabel={numberLabel}
                            className="aspect-[16/10] w-full"
                          />
                        </Link>
                      </div>

                      <div className={reverse ? 'lg:order-1 lg:col-span-5' : 'lg:col-span-5'}>
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted">
                          <span className="font-mono tabular-nums text-accent">
                            {numberLabel}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{project.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{project.status}</span>
                        </div>

                        <h3 className="mt-4 font-editorial text-3xl font-semibold text-ink transition-colors group-hover:text-accent sm:text-4xl">
                          <Link to={`/projects/${project.slug}`}>{project.title}</Link>
                        </h3>

                        <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
                          {project.short_description}
                        </p>

                        <div className="mt-6 space-y-2 border-t border-line pt-5 text-xs">
                          <p className="text-muted">
                            <span className="text-ink-soft font-medium">Contribution:</span>{' '}
                            {project.role_description}
                          </p>
                          {project.technology_stack.length > 0 ? (
                            <p className="font-mono text-[11px] leading-relaxed text-muted">
                              {project.technology_stack.join(' · ')}
                            </p>
                          ) : null}
                        </div>

                        <div className="mt-7">
                          <Link
                            to={`/projects/${project.slug}`}
                            data-cursor="VIEW"
                            className="inline-flex items-center gap-2 text-sm font-medium text-ink transition-colors hover:text-accent"
                          >
                            <span>View Case Study</span>
                            <ArrowRight
                              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                              aria-hidden="true"
                            />
                          </Link>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 4. VENTURES & ENTREPRENEURSHIP PREVIEW */}
      <section className="border-t border-line bg-surface py-24 lg:py-32">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <Reveal>
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="font-mono text-xs tabular-nums text-accent">
                  03 · Entrepreneurship
                </p>
                <h2 className="text-display-section mt-3 font-editorial font-semibold text-ink">
                  Ventures &amp; Initiatives
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
                  Alongside client engineering, I build companies, platforms, and digital products aimed at solving practical market problems.
                </p>
              </div>
              <Link
                to="/ventures"
                data-cursor="EXPLORE"
                className="inline-flex items-center gap-2 border-b border-[#FFA619]/60 pb-1 text-sm font-medium text-ink transition-colors hover:text-accent"
              >
                <span>Explore all ventures</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <div className="mt-14 grid gap-px bg-line lg:grid-cols-3 border border-line">
            {featuredVentures.map((venture, idx) => {
              const safeUrl = sanitizeExternalUrl(venture.website_url);
              return (
                <Reveal key={venture.id} delay={idx * 0.06} className="h-full">
                  <div className="flex h-full flex-col justify-between bg-surface p-8 transition-colors duration-300 hover:bg-surface-alt">
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <VentureMonogram name={venture.name} logoUrl={venture.logo_url} />
                        <span className="font-mono text-xs tabular-nums text-muted">
                          0{idx + 1}
                        </span>
                      </div>

                      <p className="mt-7 text-xs font-medium text-accent">
                        {venture.industry} · {venture.my_role}
                      </p>
                      <h3 className="mt-2 font-editorial text-2xl font-semibold text-ink sm:text-3xl">
                        {venture.name}
                      </h3>
                      <p className="mt-4 text-sm leading-relaxed text-muted">
                        {venture.description}
                      </p>
                    </div>

                    <div className="mt-8 flex items-center justify-between border-t border-line pt-5 text-xs">
                      <span className="text-muted">{venture.status}</span>
                      {safeUrl ? (
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-ink hover:text-accent"
                        >
                          <span>Visit</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ) : (
                        <Link
                          to="/ventures"
                          className="inline-flex items-center gap-1 font-medium text-ink hover:text-accent"
                        >
                          <span>Details</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. CURRENTLY BUILDING (CMS-DRIVEN) */}
      {activeBuilds.length > 0 ? (
        <section className="border-t border-line py-24 lg:py-28">
          <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
            <div className="grid gap-12 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <Reveal>
                  <p className="font-mono text-xs tabular-nums text-accent">
                    04 · Active Focus
                  </p>
                  <h2 className="text-display-section mt-3 font-editorial font-semibold text-ink">
                    Currently Building
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-muted">
                    A live log of products and initiatives actively in motion, updated directly from my portfolio CMS.
                  </p>
                </Reveal>
              </div>

              <div className="divide-y divide-line border-y border-line lg:col-span-8">
                {activeBuilds.map((item) => {
                  const relatedProject = projects.find(
                    (p) => p.id === item.related_project_id && p.is_published
                  );
                  const relatedVenture = ventures.find((v) => v.id === item.related_venture_id);
                  return (
                    <Reveal key={item.id}>
                      <div className="py-7 sm:py-8">
                        <div className="flex flex-wrap items-baseline justify-between gap-3">
                          <h3 className="font-editorial text-2xl font-semibold text-ink sm:text-3xl">
                            {item.title}
                          </h3>
                          <span className="font-mono text-xs text-accent">
                            {item.status}
                            {formatDisplayDate(item.updated_at)
                              ? ` · Updated ${formatDisplayDate(item.updated_at)}`
                              : ''}
                          </span>
                        </div>
                        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
                          {item.description}
                        </p>
                        <div className="mt-4 flex flex-wrap items-center gap-5 text-xs">
                          {relatedVenture ? (
                            <span className="text-muted">
                              Venture:{' '}
                              <Link
                                to="/ventures"
                                className="text-ink hover:text-accent"
                              >
                                {relatedVenture.name}
                              </Link>
                            </span>
                          ) : null}
                          {relatedProject ? (
                            <Link
                              to={`/projects/${relatedProject.slug}`}
                              className="inline-flex items-center gap-1 font-medium text-accent hover:text-ink"
                            >
                              <span>View project details</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                          ) : null}
                        </div>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* APPROVED TESTIMONIALS (ONLY RENDERED WHEN VERIFIED ENTRIES EXIST IN CMS) */}
      {approvedTestimonials.length > 0 ? (
        <section className="border-t border-line bg-surface py-20 lg:py-24">
          <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
            <p className="font-mono text-xs text-accent">Client &amp; Collaborator Notes</p>
            <div className="mt-10 grid gap-10 md:grid-cols-2">
              {approvedTestimonials.map((item) => (
                <blockquote
                  key={item.id}
                  className="border border-line bg-canvas p-8"
                >
                  <p className="font-editorial text-2xl leading-snug text-ink">
                    &ldquo;{item.testimonial}&rdquo;
                  </p>
                  <footer className="mt-6 text-xs text-muted">
                    <span className="font-semibold text-ink">{item.client_name}</span>
                    {item.client_role ? ` · ${item.client_role}` : ''}
                    {item.company ? ` · ${item.company}` : ''}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 6. CLOSING INVITATION */}
      <section className="border-t border-line bg-gradient-to-b from-canvas via-surface-alt/70 to-chrome py-28 lg:py-36">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <Reveal>
            <div className="max-w-3xl">
              <p className="font-mono text-xs tabular-nums text-accent">05 · Next Conversation</p>
              <h2 className="mt-4 font-editorial text-4xl font-semibold tracking-tight text-ink sm:text-6xl">
                {closingHeadline}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">
                {closingSubcopy}
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-4">
                <MagneticButton
                  to="/contact"
                  cursorLabel="OPEN"
                  className="bg-[#FFA619] px-7 py-3.5 text-sm font-semibold text-[#040F1C] hover:bg-[#FFC766]"
                >
                  <span>Start a Conversation</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </MagneticButton>

                <button
                  type="button"
                  onClick={() => void handleCopyEmail()}
                  className="inline-flex items-center gap-2 border border-line-strong px-6 py-3.5 text-sm font-medium text-ink transition-colors hover:border-[#FFA619]/70 hover:text-accent"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-4 w-4 text-accent" aria-hidden="true" />
                      <span>Email Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>{profile.email}</span>
                    </>
                  )}
                </button>

                {whatsappDigits ? (
                  <a
                    href={`https://wa.me/${whatsappDigits}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-3 text-sm text-muted transition-colors hover:text-accent"
                  >
                    <span>WhatsApp</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
