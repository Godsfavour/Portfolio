import { useState } from 'react';
import { cn } from '../../lib/utils';
import type { ProjectCategory } from '../../types/portfolio';

interface PortraitFrameProps {
  imageUrl: string | null;
  fullName: string;
  location: string;
  className?: string;
}

/**
 * Editorial portrait composition built specifically to accommodate Godsfavour Innocent's
 * uploaded photograph without substituting stock photography or synthetic people.
 */
export function PortraitFrame({
  imageUrl,
  fullName,
  location,
  className,
}: PortraitFrameProps) {
  const [imgError, setImgError] = useState(false);
  const showImage = Boolean(imageUrl && !imgError);

  return (
    <div
      className={cn(
        'relative overflow-hidden border border-white/10 bg-[#071A2F]',
        className
      )}
    >
      {/* Controlled warm gold ambient glow from top-right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#FFA619]/14 blur-3xl"
      />

      {showImage ? (
        <>
          <img
            src={imageUrl!}
            alt={`Portrait of ${fullName}`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-top transition-transform duration-700 ease-out hover:scale-[1.02]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040F1C] via-[#040F1C]/20 to-transparent"
          />
        </>
      ) : (
        <div className="relative flex h-full min-h-[420px] w-full flex-col justify-between p-8 sm:p-10">
          {/* Architectural studio framing lines */}
          <svg
            aria-hidden="true"
            viewBox="0 0 400 500"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <radialGradient id="studioGlow" cx="72%" cy="24%" r="65%">
                <stop offset="0%" stopColor="#FFA619" stopOpacity="0.28" />
                <stop offset="55%" stopColor="#0F3B6B" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#040F1C" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="400" height="500" fill="url(#studioGlow)" />
            <line x1="36" y1="0" x2="36" y2="500" stroke="#FFFFFF" strokeOpacity="0.08" />
            <line x1="364" y1="0" x2="364" y2="500" stroke="#FFFFFF" strokeOpacity="0.08" />
            <line x1="0" y1="92" x2="400" y2="92" stroke="#FFFFFF" strokeOpacity="0.08" />
            <line x1="0" y1="408" x2="400" y2="408" stroke="#FFFFFF" strokeOpacity="0.08" />
            <circle cx="200" cy="245" r="108" fill="none" stroke="#FFA619" strokeOpacity="0.22" />
            <circle cx="200" cy="245" r="146" fill="none" stroke="#FFFFFF" strokeOpacity="0.08" strokeDasharray="3 7" />
          </svg>

          <div className="relative z-10 flex items-center justify-between text-xs text-[#A9B8CC]">
            <span className="font-mono tracking-[0.14em]">PORTRAIT PLATE</span>
            <span className="font-mono text-[#FFC766]">{location}</span>
          </div>

          <div className="relative z-10 my-auto flex flex-col items-center text-center">
            <span className="font-editorial text-7xl font-medium tracking-[0.06em] text-white sm:text-8xl">
              G<span className="text-[#FFA619]">I</span>
            </span>
            <p className="mt-4 max-w-[26ch] text-xs leading-relaxed text-[#A9B8CC]">
              Official portrait photograph ready to be uploaded via Profile Management in the CMS.
            </p>
          </div>

          <div className="relative z-10 border-t border-white/10 pt-4">
            <p className="font-editorial text-xl text-white">{fullName}</p>
            <p className="mt-1 text-xs text-[#A9B8CC]">
              Software Architecture · AI Systems · Ventures
            </p>
          </div>
        </div>
      )}

      {showImage ? (
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <p className="font-editorial text-2xl text-white">{fullName}</p>
          <p className="mt-0.5 text-xs text-[#A9B8CC]">{location}</p>
        </div>
      ) : null}
    </div>
  );
}

interface ProjectVisualProps {
  title: string;
  category: ProjectCategory;
  slug: string;
  imageUrl: string | null;
  indexLabel?: string;
  className?: string;
}

/**
 * Art-directed architectural visual plate for projects.
 * Renders uploaded project media with graceful error handling, or a bespoke
 * domain-tailored technical schematic SVG composition when no image has been uploaded.
 */
export function ProjectVisual({
  title,
  category,
  slug,
  imageUrl,
  indexLabel,
  className,
}: ProjectVisualProps) {
  const [imgError, setImgError] = useState(false);
  const showImage = Boolean(imageUrl && !imgError);

  const renderGraphic = () => {
    if (slug === 'regflow' || category === 'SaaS and Business Software') {
      return (
        <svg viewBox="0 0 640 400" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id={`bg-${slug}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#07294D" />
              <stop offset="100%" stopColor="#040F1C" />
            </linearGradient>
          </defs>
          <rect width="640" height="400" fill={`url(#bg-${slug})`} />
          <g stroke="#FFFFFF" strokeOpacity="0.08" strokeWidth="1">
            <line x1="80" y1="0" x2="80" y2="400" />
            <line x1="240" y1="0" x2="240" y2="400" />
            <line x1="400" y1="0" x2="400" y2="400" />
            <line x1="560" y1="0" x2="560" y2="400" />
            <line x1="0" y1="100" x2="640" y2="100" />
            <line x1="0" y1="200" x2="640" y2="200" />
            <line x1="0" y1="300" x2="640" y2="300" />
          </g>
          {/* Multi-tenant document & node schematic */}
          <rect x="96" y="76" width="210" height="248" fill="#071A2F" stroke="#FFFFFF" strokeOpacity="0.16" />
          <rect x="122" y="108" width="110" height="8" fill="#FFA619" fillOpacity="0.85" />
          <rect x="122" y="132" width="156" height="4" fill="#A9B8CC" fillOpacity="0.4" />
          <rect x="122" y="148" width="132" height="4" fill="#A9B8CC" fillOpacity="0.28" />
          <rect x="122" y="182" width="156" height="54" fill="#0F3B6B" fillOpacity="0.45" stroke="#FFA619" strokeOpacity="0.35" />
          <path d="M138 214 Q168 196 196 212 T258 206" fill="none" stroke="#FFC766" strokeWidth="1.5" />
          <rect x="348" y="112" width="196" height="74" fill="#071A2F" stroke="#FFA619" strokeOpacity="0.4" />
          <rect x="348" y="214" width="196" height="74" fill="#071A2F" stroke="#FFFFFF" strokeOpacity="0.14" />
          <line x1="306" y1="150" x2="348" y2="150" stroke="#FFA619" strokeOpacity="0.7" />
          <line x1="306" y1="250" x2="348" y2="250" stroke="#FFFFFF" strokeOpacity="0.28" />
          <circle cx="348" cy="150" r="4" fill="#FFA619" />
          <circle cx="348" cy="250" r="4" fill="#A9B8CC" />
        </svg>
      );
    }

    if (category === 'AI Solutions' || category === 'Automation') {
      return (
        <svg viewBox="0 0 640 400" className="h-full w-full" aria-hidden="true">
          <rect width="640" height="400" fill="#06172B" />
          <radialGradient id={`ai-${slug}`} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#FFA619" stopOpacity="0.18" />
            <stop offset="65%" stopColor="#07294D" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#040F1C" stopOpacity="0" />
          </radialGradient>
          <rect width="640" height="400" fill={`url(#ai-${slug})`} />
          <path d="M110 200 C210 200, 210 120, 320 120 C430 120, 430 200, 530 200" fill="none" stroke="#FFA619" strokeOpacity="0.65" strokeWidth="1.5" />
          <path d="M110 200 C210 200, 210 280, 320 280 C430 280, 430 200, 530 200" fill="none" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1.2" />
          <circle cx="110" cy="200" r="14" fill="#071A2F" stroke="#FFFFFF" strokeOpacity="0.4" />
          <circle cx="320" cy="120" r="18" fill="#071A2F" stroke="#FFA619" strokeWidth="1.5" />
          <circle cx="320" cy="280" r="14" fill="#071A2F" stroke="#FFFFFF" strokeOpacity="0.3" />
          <circle cx="530" cy="200" r="16" fill="#071A2F" stroke="#FFC766" strokeWidth="1.5" />
          <circle cx="320" cy="120" r="4" fill="#FFA619" />
          <circle cx="530" cy="200" r="4" fill="#FFC766" />
        </svg>
      );
    }

    return (
      <svg viewBox="0 0 640 400" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={`ed-${slug}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#092342" />
            <stop offset="100%" stopColor="#040F1C" />
          </linearGradient>
        </defs>
        <rect width="640" height="400" fill={`url(#ed-${slug})`} />
        <rect x="72" y="56" width="496" height="288" fill="none" stroke="#FFFFFF" strokeOpacity="0.1" />
        <line x1="72" y1="112" x2="568" y2="112" stroke="#FFFFFF" strokeOpacity="0.09" />
        <circle cx="484" cy="228" r="78" fill="none" stroke="#FFA619" strokeOpacity="0.28" />
        <circle cx="484" cy="228" r="114" fill="none" stroke="#FFFFFF" strokeOpacity="0.08" />
        <rect x="104" y="148" width="200" height="8" fill="#FFFFFF" fillOpacity="0.24" />
        <rect x="104" y="172" width="144" height="6" fill="#FFA619" fillOpacity="0.7" />
        <rect x="104" y="216" width="236" height="4" fill="#A9B8CC" fillOpacity="0.25" />
        <rect x="104" y="232" width="196" height="4" fill="#A9B8CC" fillOpacity="0.2" />
      </svg>
    );
  };

  return (
    <div
      className={cn(
        'relative overflow-hidden bg-[#06172B] border border-white/10',
        className
      )}
    >
      {showImage ? (
        <img
          src={imageUrl!}
          alt={title}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <div className="relative h-full w-full">
          {renderGraphic()}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040F1C]/85 via-transparent to-[#040F1C]/20" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between p-5 sm:p-6">
            <div>
              <p className="font-mono text-[11px] tracking-[0.14em] text-[#FFC766]">
                {category}
              </p>
              <p className="mt-1 font-editorial text-2xl text-white/95 line-clamp-1">
                {title}
              </p>
            </div>
            {indexLabel ? (
              <span className="font-mono text-xs tabular-nums text-white/45">
                {indexLabel}
              </span>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}

export function VentureMonogram({
  name,
  logoUrl,
}: {
  name: string;
  logoUrl: string | null;
}) {
  const [err, setErr] = useState(false);
  if (logoUrl && !err) {
    return (
      <img
        src={logoUrl}
        alt={`${name} mark`}
        referrerPolicy="no-referrer"
        onError={() => setErr(true)}
        className="h-12 w-12 object-contain border border-white/10 bg-[#040F1C] p-1.5"
      />
    );
  }
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#FFA619]/35 bg-[#07294D]/45 font-editorial text-xl font-semibold text-[#FFC766]">
      {initials}
    </div>
  );
}
