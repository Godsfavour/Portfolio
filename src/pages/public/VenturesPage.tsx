import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { VentureMonogram } from '../../components/ui/EditorialVisual';
import { Reveal } from '../../components/ui/Reveal';
import { usePortfolio } from '../../context/PortfolioContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { formatDisplayDate, sanitizeExternalUrl } from '../../lib/utils';

export function VenturesPage() {
  const { data } = usePortfolio();

  useDocumentMeta({
    title: 'Ventures — Godsfavour Innocent',
    description:
      'Companies, startups, and digital product ventures founded or co-founded by Godsfavour Innocent, including Faiiya Tech Solutions and Sewit NG Ventures.',
    path: '/ventures',
  });

  const publishedVentures = data.ventures
    .filter((v) => v.is_published)
    .sort((a, b) => a.display_order - b.display_order);

  const datedVentures = publishedVentures
    .filter((v) => Boolean(v.founded_date))
    .sort((a, b) => (a.founded_date || '').localeCompare(b.founded_date || ''));

  return (
    <div className="pt-28 pb-24 lg:pt-36 lg:pb-32">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <Reveal>
          <p className="font-mono text-xs text-[#FFC766]">Entrepreneurial Journey</p>
          <h1 className="text-display-section mt-4 max-w-3xl font-editorial font-semibold text-white">
            Ventures &amp; Product Initiatives
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[#A9B8CC] sm:text-base">
            My work extends beyond individual client projects into building technology companies, marketplace platforms, and product ventures that address practical problems across Africa and beyond.
          </p>
        </Reveal>

        {/* Primary Ventures Editorial List */}
        <div className="mt-16 space-y-12">
          {publishedVentures.map((venture, idx) => {
            const safeUrl = sanitizeExternalUrl(venture.website_url);
            const relatedProjects = data.projects.filter(
              (p) => p.is_published && p.venture_slug === venture.slug
            );
            const num = String(idx + 1).padStart(2, '0');

            return (
              <Reveal key={venture.id}>
                <article className="border border-white/10 bg-[#061425] p-8 sm:p-10 lg:p-12">
                  <div className="grid gap-10 lg:grid-cols-12">
                    <div className="lg:col-span-7">
                      <div className="flex items-center gap-4">
                        <VentureMonogram name={venture.name} logoUrl={venture.logo_url} />
                        <div>
                          <p className="font-mono text-xs text-[#FFC766]">
                            {num} · {venture.industry}
                          </p>
                          <h2 className="mt-1 font-editorial text-3xl font-semibold text-white sm:text-4xl">
                            {venture.name}
                          </h2>
                        </div>
                      </div>

                      <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#A9B8CC]">
                        <span className="text-white">Role: {venture.my_role}</span>
                        <span aria-hidden="true">·</span>
                        <span>Status: {venture.status}</span>
                        {venture.founded_date ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{formatDisplayDate(venture.founded_date)}</span>
                          </>
                        ) : null}
                      </div>

                      <p className="mt-5 text-base leading-relaxed text-[#A9B8CC]">
                        {venture.description}
                      </p>

                      {safeUrl ? (
                        <div className="mt-6">
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-cursor="OPEN"
                            className="inline-flex items-center gap-2 border border-[#FFA619]/50 px-5 py-2.5 text-xs font-semibold text-[#FFC766] transition-colors hover:bg-[#FFA619] hover:text-[#040F1C]"
                          >
                            <span>Visit Website</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        </div>
                      ) : null}
                    </div>

                    <div className="flex flex-col justify-between border-t border-white/10 pt-8 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
                      {venture.product_direction.length > 0 ? (
                        <div>
                          <h3 className="font-mono text-xs text-[#FFC766]">
                            Key Product Direction
                          </h3>
                          <ul className="mt-4 space-y-3 text-sm text-[#A9B8CC]">
                            {venture.product_direction.map((item, i) => (
                              <li key={`${item}-${i}`} className="flex items-start gap-3">
                                <span className="font-mono text-[11px] tabular-nums text-white/45">
                                  {String(i + 1).padStart(2, '0')}
                                </span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}

                      {relatedProjects.length > 0 ? (
                        <div className="mt-8 border-t border-white/10 pt-6">
                          <p className="font-mono text-[11px] text-[#A9B8CC]">
                            Related Published Work
                          </p>
                          <div className="mt-3 space-y-2">
                            {relatedProjects.map((proj) => (
                              <Link
                                key={proj.id}
                                to={`/projects/${proj.slug}`}
                                className="flex items-center justify-between text-sm text-white transition-colors hover:text-[#FFC766]"
                              >
                                <span>{proj.title}</span>
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </Link>
                            ))}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        {/* Database-Driven Venture Timeline (Only displays verified dates, never invented milestones) */}
        <section className="mt-24 border-t border-white/10 pt-14">
          <Reveal>
            <p className="font-mono text-xs text-[#FFC766]">Interconnected Ecosystem</p>
            <h2 className="mt-3 font-editorial text-3xl font-semibold text-white sm:text-4xl">
              How the Ventures Connect
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#A9B8CC]">
              Faiiya Tech Solutions serves as the engineering and product studio anchor, powering software builds, AI automation, and emerging product initiatives across fashion-tech and regional commerce.
            </p>
          </Reveal>

          {datedVentures.length > 0 ? (
            <div className="mt-10 border-t border-white/10">
              {datedVentures.map((v) => (
                <div
                  key={v.id}
                  className="grid gap-4 border-b border-white/10 py-6 sm:grid-cols-12 sm:items-baseline"
                >
                  <span className="font-mono text-xs tabular-nums text-[#FFC766] sm:col-span-3">
                    {formatDisplayDate(v.founded_date)}
                  </span>
                  <span className="font-editorial text-2xl text-white sm:col-span-4">
                    {v.name}
                  </span>
                  <span className="text-sm text-[#A9B8CC] sm:col-span-5">
                    {v.my_role} · {v.industry}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-10 grid gap-px bg-white/10 md:grid-cols-3">
              <div className="bg-[#040F1C] p-7">
                <p className="font-mono text-xs text-[#FFC766]">01 · Studio &amp; Engineering</p>
                <p className="mt-2 font-editorial text-2xl text-white">Faiiya Tech Solutions</p>
                <p className="mt-2 text-sm text-[#A9B8CC]">
                  Core software engineering, AI automation, client delivery, and product incubation.
                </p>
              </div>
              <div className="bg-[#040F1C] p-7">
                <p className="font-mono text-xs text-[#FFC766]">02 · Vertical Fashion-Tech</p>
                <p className="mt-2 font-editorial text-2xl text-white">Sewit NG Ventures</p>
                <p className="mt-2 text-sm text-[#A9B8CC]">
                  Reimagining bespoke tailoring connections, AI-assisted fitting, and fabric commerce.
                </p>
              </div>
              <div className="bg-[#040F1C] p-7">
                <p className="font-mono text-xs text-[#FFC766]">03 · Regional Commerce</p>
                <p className="mt-2 font-editorial text-2xl text-white">Emily Shopping Mall</p>
                <p className="mt-2 text-sm text-[#A9B8CC]">
                  Multi-vendor e-commerce infrastructure tailored for Ekiti and western Nigeria.
                </p>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
