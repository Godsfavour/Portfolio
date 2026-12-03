import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePortfolio } from '../../context/PortfolioContext';
import { sanitizeExternalUrl } from '../../lib/utils';

const FOOTER_NAV = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Projects', to: '/projects' },
  { label: 'Ventures', to: '/ventures' },
  { label: 'Expertise', to: '/expertise' },
  { label: 'Contact', to: '/contact' },
];

export function Footer() {
  const { data, getSetting } = usePortfolio();
  const { profile, socialLinks } = data;
  const year = new Date().getFullYear();
  const tagline = getSetting('footer_tagline', 'Building ideas into digital experiences.');

  const visibleSocials = socialLinks
    .filter((s) => s.is_visible && sanitizeExternalUrl(s.url))
    .sort((a, b) => a.display_order - b.display_order);

  const whatsappDigits = profile.phone.replace(/[^\d]/g, '');

  return (
    <footer className="border-t border-white/10 bg-[#030B15]">
      <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Editorial Brand Statement */}
          <div className="lg:col-span-6">
            <h2 className="font-editorial text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {profile.full_name}
            </h2>
            <p className="mt-3 text-sm text-[#A9B8CC]">{profile.headline}</p>
            <p className="mt-6 max-w-md font-editorial text-xl italic text-[#FFC766]/90">
              &ldquo;{tagline}&rdquo;
            </p>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-3">
            <h3 className="font-sans text-xs font-semibold tracking-[0.14em] text-[#A9B8CC]">
              Navigation
            </h3>
            <ul className="mt-5 space-y-3">
              {FOOTER_NAV.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-sm text-white/80 transition-colors hover:text-[#FFC766]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Channels (Verified only) */}
          <div className="lg:col-span-3">
            <h3 className="font-sans text-xs font-semibold tracking-[0.14em] text-[#A9B8CC]">
              Connect
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              {visibleSocials.map((link) => {
                const safe = sanitizeExternalUrl(link.url);
                if (!safe) return null;
                return (
                  <li key={link.id}>
                    <a
                      href={safe}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-white/80 transition-colors hover:text-[#FFC766]"
                    >
                      <span>{link.platform}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                    </a>
                  </li>
                );
              })}
              <li>
                <a
                  href={`mailto:${profile.email}`}
                  className="text-white/80 transition-colors hover:text-[#FFC766]"
                >
                  {profile.email}
                </a>
              </li>
              {whatsappDigits ? (
                <li>
                  <a
                    href={`https://wa.me/${whatsappDigits}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-white/80 transition-colors hover:text-[#FFC766]"
                  >
                    <span>WhatsApp ({profile.phone})</span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-white/8 pt-8 text-xs text-[#A9B8CC] sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {year} {profile.full_name}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <span>{profile.location}</span>
            <span aria-hidden="true">·</span>
            <a
              href="https://godsfavour.faiiya.com.ng"
              className="transition-colors hover:text-white"
            >
              godsfavour.faiiya.com.ng
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
