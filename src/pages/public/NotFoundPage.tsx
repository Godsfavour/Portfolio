import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';

export function NotFoundPage() {
  useDocumentMeta({
    title: 'Page Not Found — Godsfavour Innocent',
    description: 'The requested page could not be found on godsfavour.faiiya.com.ng.',
  });

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-[1360px] flex-col justify-center px-5 pt-28 pb-20 sm:px-8 lg:px-12">
      <p className="font-mono text-xs text-[#FFC766]">404 · Page Not Found</p>
      <h1 className="text-display-section mt-4 max-w-2xl font-editorial font-semibold text-white">
        This page has moved or does not exist.
      </h1>
      <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#A9B8CC]">
        Return to the portfolio homepage or browse the verified project archive.
      </p>
      <div className="mt-8 flex flex-wrap gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-[#FFA619] px-6 py-3 text-sm font-semibold text-[#040F1C] hover:bg-[#FFC766]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Homepage</span>
        </Link>
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 border border-white/20 px-6 py-3 text-sm font-medium text-white hover:border-[#FFA619] hover:text-[#FFC766]"
        >
          <span>Explore Projects</span>
        </Link>
      </div>
    </div>
  );
}
