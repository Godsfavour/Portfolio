import { ArrowRight, Download } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PortraitFrame } from '../../components/ui/EditorialVisual';
import { MagneticButton } from '../../components/ui/MagneticButton';
import { Reveal } from '../../components/ui/Reveal';
import { usePortfolio } from '../../context/PortfolioContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { formatDisplayDate, sanitizeExternalUrl } from '../../lib/utils';

export function AboutPage() {
  const { data } = usePortfolio();
  const { profile, experiences, education } = data;

  useDocumentMeta({
    title: 'About — Godsfavour Innocent',
    description:
      'Learn about Godsfavour Innocent’s approach to software development, AI solutions, product architecture, and technology entrepreneurship.',
    path: '/about',
  });

  const publishedExperiences = experiences
    .filter((e) => e.is_published)
    .sort((a, b) => a.display_order - b.display_order);

  const publishedEducation = education.filter((e) => e.is_published);
  const safeCvUrl =
    profile.cv_file && profile.cv_file.startsWith('data:application/pdf')
      ? profile.cv_file
      : sanitizeExternalUrl(profile.cv_file);

  return (
    <div className="pt-28 pb-24 lg:pt-36 lg:pb-32">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        {/* Intro Split */}
        <section className="grid items-stretch gap-12 lg:grid-cols-12">
          <div className="flex flex-col justify-between lg:col-span-7">
            <Reveal>
              <p className="font-mono text-xs text-[#FFC766]">About · {profile.location}</p>
              <h1 className="text-display-section mt-4 font-editorial font-semibold text-white">
                {profile.full_name}
              </h1>
              <p className="mt-3 text-sm text-[#A9B8CC]">{profile.headline}</p>

              <p className="mt-8 font-editorial text-2xl leading-snug text-white/95 sm:text-3xl">
                {profile.positioning_statement}
              </p>

              {profile.biography.trim() ? (
                <div className="mt-6 space-y-4 whitespace-pre-line text-base leading-relaxed text-[#A9B8CC]">
                  {profile.biography}
                </div>
              ) : (
                <div className="mt-6 space-y-4 text-base leading-relaxed text-[#A9B8CC]">
                  <p>{profile.philosophy_statement}</p>
                  <p className="text-sm text-[#A9B8CC]/80">
                    A full personal biography can be added and updated anytime via the portfolio CMS.
                  </p>
                </div>
              )}

              <div className="mt-10 flex flex-wrap items-center gap-4">
                <MagneticButton
                  to="/contact"
                  cursorLabel="OPEN"
                  className="bg-[#FFA619] px-6 py-3 text-sm font-semibold text-[#040F1C] hover:bg-[#FFC766]"
                >
                  <span>Let&apos;s Work Together</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </MagneticButton>

                {safeCvUrl ? (
                  <a
                    href={safeCvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download="Godsfavour-Innocent-CV.pdf"
                    className="inline-flex items-center gap-2 border border-white/20 px-6 py-3 text-sm font-medium text-white transition-colors hover:border-[#FFA619] hover:text-[#FFC766]"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download CV</span>
                  </a>
                ) : null}
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-5">
            <PortraitFrame
              imageUrl={profile.profile_image}
              fullName={profile.full_name}
              location={profile.location}
              className="h-full min-h-[420px]"
            />
          </div>
        </section>

        {/* Approach & Philosophy */}
        <section className="mt-24 border-t border-white/10 pt-16">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <Reveal>
                <p className="font-mono text-xs text-[#FFC766]">01 · Approach</p>
                <h2 className="mt-3 font-editorial text-3xl font-semibold text-white">
                  How I Think &amp; Build
                </h2>
              </Reveal>
            </div>
            <div className="grid gap-10 sm:grid-cols-2 lg:col-span-8">
              <Reveal>
                <h3 className="font-sans text-sm font-semibold text-white">
                  Problem-First Engineering
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#A9B8CC]">
                  Every line of code exists to simplify a real human or operational workflow. Before choosing a framework or database, I clarify the core problem, user constraints, and business sustainability.
                </p>
              </Reveal>
              <Reveal delay={0.06}>
                <h3 className="font-sans text-sm font-semibold text-white">
                  Practical AI &amp; Automation
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#A9B8CC]">
                  I integrate language models and workflow orchestration where they genuinely save time and improve quality—while designing clear human-in-the-loop controls rather than brittle black boxes.
                </p>
              </Reveal>
              <Reveal delay={0.12}>
                <h3 className="font-sans text-sm font-semibold text-white">
                  Concept to Working Product
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#A9B8CC]">
                  From writing product specifications and system schemas to building full-stack interfaces and preparing deployment pipelines, I enjoy bridging product thinking with hands-on execution.
                </p>
              </Reveal>
              <Reveal delay={0.18}>
                <h3 className="font-sans text-sm font-semibold text-white">
                  Entrepreneurial Ownership
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#A9B8CC]">
                  Through Faiiya Tech Solutions, Sewit NG Ventures, and independent software initiatives like REGFLOW, I explore how well-crafted digital products can create lasting value in Nigeria and globally.
                </p>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Professional Journey / Experience (Database-driven, zero fabricated history) */}
        <section className="mt-24 border-t border-white/10 pt-16">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <Reveal>
                <p className="font-mono text-xs text-[#FFC766]">02 · Professional Journey</p>
                <h2 className="mt-3 font-editorial text-3xl font-semibold text-white">
                  Experience &amp; Roles
                </h2>
              </Reveal>
            </div>

            <div className="lg:col-span-8">
              {publishedExperiences.length > 0 ? (
                <div className="divide-y divide-white/10 border-y border-white/10">
                  {publishedExperiences.map((exp) => (
                    <div key={exp.id} className="py-7">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-editorial text-2xl font-semibold text-white">
                          {exp.role}
                        </h3>
                        <span className="font-mono text-xs text-[#FFC766]">
                          {formatDisplayDate(exp.start_date) || ''}
                          {exp.start_date ? ' — ' : ''}
                          {exp.is_current
                            ? 'Present'
                            : formatDisplayDate(exp.end_date) || ''}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-medium text-white/80">{exp.organisation}</p>
                      {exp.description ? (
                        <p className="mt-3 text-sm leading-relaxed text-[#A9B8CC]">
                          {exp.description}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="border border-white/10 bg-[#061425] p-8">
                  <p className="font-editorial text-2xl text-white">
                    Founder &amp; Independent Builder
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#A9B8CC]">
                    Currently leading <strong className="text-white">Faiiya Tech Solutions</strong> (Founder &amp; CEO), co-founding <strong className="text-white">Sewit NG Ventures</strong>, and engineering <strong className="text-white">REGFLOW</strong> alongside client full-stack, WordPress, and AI automation builds.
                  </p>
                  <p className="mt-4 text-xs text-[#A9B8CC]/80">
                    Detailed dated career timeline entries can be published directly from the Experience module in the CMS.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Education & Training (Only displays verified CMS entries) */}
        {publishedEducation.length > 0 ? (
          <section className="mt-24 border-t border-white/10 pt-16">
            <div className="grid gap-12 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="font-mono text-xs text-[#FFC766]">03 · Education</p>
                <h2 className="mt-3 font-editorial text-3xl font-semibold text-white">
                  Education &amp; Training
                </h2>
              </div>
              <div className="divide-y divide-white/10 border-y border-white/10 lg:col-span-8">
                {publishedEducation.map((edu) => (
                  <div key={edu.id} className="py-7">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-editorial text-2xl font-semibold text-white">
                        {edu.qualification}
                        {edu.field_of_study ? ` — ${edu.field_of_study}` : ''}
                      </h3>
                      {edu.start_date || edu.end_date ? (
                        <span className="font-mono text-xs text-[#FFC766]">
                          {[formatDisplayDate(edu.start_date), formatDisplayDate(edu.end_date)]
                            .filter(Boolean)
                            .join(' — ')}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-sm text-white/80">{edu.institution}</p>
                    {edu.description ? (
                      <p className="mt-3 text-sm leading-relaxed text-[#A9B8CC]">
                        {edu.description}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* Closing Invitation */}
        <section className="mt-24 border-t border-white/10 pt-16">
          <div className="flex flex-col justify-between gap-8 border border-white/10 bg-[#061425] p-8 sm:p-12 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h2 className="font-editorial text-3xl font-semibold text-white sm:text-4xl">
                Have an idea worth building?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#A9B8CC]">
                Let&apos;s explore how software architecture, AI automation, or product strategy can bring your next digital solution to life.
              </p>
            </div>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 bg-[#FFA619] px-7 py-3.5 text-sm font-semibold text-[#040F1C] whitespace-nowrap shrink-0 transition-colors hover:bg-[#FFC766]"
            >
              <span>Start a Conversation</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
