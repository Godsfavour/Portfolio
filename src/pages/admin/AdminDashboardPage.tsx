import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePortfolio } from '../../context/PortfolioContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { formatFullDate } from '../../lib/utils';

export function AdminDashboardPage() {
  const { data } = usePortfolio();

  useDocumentMeta({
    title: 'Dashboard — Portfolio CMS',
    description: 'Portfolio CMS overview with live content counts.',
    path: '/admin',
  });

  const totalProjects = data.projects.length;
  const publishedProjects = data.projects.filter((p) => p.is_published).length;
  const draftProjects = totalProjects - publishedProjects;
  const needsVerification = data.projects.filter(
    (p) => p.verification_status === 'needs_verification'
  ).length;
  const featuredProjects = data.projects.filter((p) => p.is_featured && p.is_published).length;
  const totalVentures = data.ventures.length;
  const unreadMessages = data.messages.filter((m) => m.status === 'unread').length;

  const recentProjects = [...data.projects]
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .slice(0, 6);

  const metrics = [
    { label: 'Total Projects', value: totalProjects, to: '/admin/projects' },
    { label: 'Published Projects', value: publishedProjects, to: '/admin/projects' },
    { label: 'Drafts', value: draftProjects, to: '/admin/projects' },
    { label: 'Needs Verification', value: needsVerification, to: '/admin/projects' },
    { label: 'Featured on Home', value: featuredProjects, to: '/admin/projects' },
    { label: 'Ventures', value: totalVentures, to: '/admin/ventures' },
    { label: 'Unread Messages', value: unreadMessages, to: '/admin/messages' },
    { label: 'Skills & Tech', value: data.skills.length, to: '/admin/skills' },
  ];

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <p className="font-mono text-xs text-[#FFC766]">CMS Overview</p>
          <h1 className="mt-2 font-editorial text-3xl font-semibold text-white sm:text-4xl">
            Portfolio Dashboard
          </h1>
        </div>
        <Link
          to="/admin/projects"
          className="inline-flex items-center gap-2 bg-[#FFA619] px-5 py-2.5 text-xs font-semibold text-[#040F1C] hover:bg-[#FFC766]"
        >
          <span>Manage Projects</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* Real Database Counts */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m) => (
          <Link
            key={m.label}
            to={m.to}
            className="border border-white/10 bg-[#061425] p-6 transition-colors hover:border-[#FFA619]/45"
          >
            <p className="text-xs text-[#A9B8CC]">{m.label}</p>
            <p className="mt-3 font-mono text-3xl font-medium tabular-nums text-white">
              {m.value}
            </p>
          </Link>
        ))}
      </div>

      {/* Actionable Checklist */}
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="border border-white/10 bg-[#061425] p-6 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h2 className="font-editorial text-2xl font-semibold text-white">
              Recently Updated Projects
            </h2>
            <Link to="/admin/projects" className="text-xs text-[#FFC766] hover:text-white">
              View all
            </Link>
          </div>
          <div className="divide-y divide-white/8">
            {recentProjects.map((proj) => (
              <div
                key={proj.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3.5 text-sm"
              >
                <div>
                  <p className="font-medium text-white">{proj.title}</p>
                  <p className="text-xs text-[#A9B8CC]">
                    {proj.category} · {proj.status} ·{' '}
                    {proj.is_published ? 'Published' : 'Draft'}
                  </p>
                </div>
                <span className="font-mono text-xs tabular-nums text-[#A9B8CC]">
                  {formatFullDate(proj.updated_at)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="border border-white/10 bg-[#061425] p-6">
            <h2 className="font-editorial text-2xl font-semibold text-white">
              Readiness Checklist
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-[#A9B8CC]">
              <li className="flex items-center justify-between border-b border-white/8 pb-3">
                <span>Profile photograph</span>
                <Link to="/admin/profile" className="text-xs text-[#FFC766]">
                  {data.profile.profile_image ? 'Uploaded' : 'Upload now'}
                </Link>
              </li>
              <li className="flex items-center justify-between border-b border-white/8 pb-3">
                <span>Personal biography</span>
                <Link to="/admin/profile" className="text-xs text-[#FFC766]">
                  {data.profile.biography.trim() ? 'Added' : 'Add biography'}
                </Link>
              </li>
              <li className="flex items-center justify-between border-b border-white/8 pb-3">
                <span>Downloadable CV (PDF)</span>
                <Link to="/admin/profile" className="text-xs text-[#FFC766]">
                  {data.profile.cv_file ? 'Uploaded' : 'Upload CV'}
                </Link>
              </li>
              <li className="flex items-center justify-between">
                <span>Drafts awaiting verification</span>
                <Link to="/admin/projects" className="font-mono text-xs tabular-nums text-[#FFC766]">
                  {needsVerification} records
                </Link>
              </li>
            </ul>
          </div>

          <div className="border border-white/10 bg-[#061425] p-6">
            <h2 className="font-editorial text-2xl font-semibold text-white">Recent Enquiries</h2>
            {data.messages.length === 0 ? (
              <p className="mt-3 text-xs text-[#A9B8CC]">
                No contact enquiries received yet. Messages submitted on /contact appear here.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-white/8 text-xs">
                {data.messages.slice(0, 4).map((msg) => (
                  <li key={msg.id} className="py-3">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-white">{msg.name}</span>
                      <span className="font-mono text-[#FFC766]">{msg.status}</span>
                    </div>
                    <p className="mt-1 truncate text-[#A9B8CC]">{msg.subject}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
