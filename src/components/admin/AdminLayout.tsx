import {
  Briefcase,
  Building2,
  Cpu,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings,
  User,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ThemeToggle } from '../ui/ThemeToggle';
import { usePortfolio } from '../../context/PortfolioContext';
import { cn } from '../../lib/utils';

const ADMIN_NAV = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Projects', to: '/admin/projects', icon: FolderKanban },
  { label: 'Ventures', to: '/admin/ventures', icon: Building2 },
  { label: 'Skills', to: '/admin/skills', icon: Cpu },
  { label: 'Profile & Bio', to: '/admin/profile', icon: User },
  { label: 'Experience', to: '/admin/experience', icon: Briefcase },
  { label: 'Education', to: '/admin/education', icon: GraduationCap },
  { label: 'Gallery', to: '/admin/gallery', icon: ImageIcon },
  { label: 'Messages', to: '/admin/messages', icon: Mail },
  { label: 'Settings & Live', to: '/admin/settings', icon: Settings },
];

export function AdminLayout() {
  const { admin, data, logoutAdmin } = usePortfolio();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  if (admin.checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-muted">
        Verifying administrator session...
      </div>
    );
  }

  if (!admin.authenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const unreadCount = data.messages.filter((m) => m.status === 'unread').length;

  const handleSignOut = async () => {
    await logoutAdmin();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-canvas text-ink transition-colors duration-200">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-chrome lg:flex">
        <div className="flex items-start justify-between gap-2 border-b border-line px-5 py-5">
          <div className="min-w-0">
            <p className="font-editorial text-xl font-semibold text-ink">Portfolio CMS</p>
            <p className="mt-1 truncate text-xs text-muted">{admin.email}</p>
          </div>
          <ThemeToggle compact className="h-9 w-9 shrink-0" />
        </div>

        <nav aria-label="CMS navigation" className="flex-1 space-y-1 p-3">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex items-center justify-between px-3.5 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-active-bg text-accent'
                      : 'text-muted hover:bg-surface-alt hover:text-ink'
                  )
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                {item.to === '/admin/messages' && unreadCount > 0 ? (
                  <span className="font-mono text-xs tabular-nums text-accent">
                    {unreadCount}
                  </span>
                ) : null}
              </NavLink>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-line p-4">
          <p className="px-2 font-mono text-[11px] text-muted">
            Mode: {admin.mode === 'supabase' ? 'Supabase Live' : 'Local Preview'}
          </p>
          <Link
            to="/"
            className="flex items-center gap-2.5 px-2 py-2 text-xs font-medium text-muted transition-colors hover:text-ink"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>View Public Site</span>
          </Link>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="flex w-full items-center gap-2.5 px-2 py-2 text-xs font-medium text-muted transition-colors hover:text-red-600 dark:hover:text-red-300"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Header */}
        <header className="flex items-center justify-between border-b border-line bg-chrome px-4 py-3 lg:hidden">
          <span className="font-editorial text-lg font-semibold text-ink">Portfolio CMS</span>
          <div className="flex items-center gap-2">
            <ThemeToggle compact />
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Toggle admin menu"
              className="inline-flex h-10 w-10 items-center justify-center border border-line-strong text-ink"
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </header>

        {sidebarOpen ? (
          <div className="border-b border-line bg-chrome p-3 lg:hidden">
            <nav className="grid grid-cols-2 gap-1">
              {ADMIN_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'px-3 py-2 text-xs font-medium',
                      isActive ? 'bg-active-bg text-accent' : 'text-muted'
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-3 flex items-center justify-between border-t border-line pt-3 px-2">
              <Link to="/" className="text-xs text-accent">
                View Public Site
              </Link>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="text-xs text-red-600 dark:text-red-300"
              >
                Sign Out
              </button>
            </div>
          </div>
        ) : null}

        {admin.mode === 'local-preview' ? (
          <div className="border-b border-[#FFA619]/30 bg-surface-alt px-6 py-2.5 text-xs text-accent">
            Local CMS Preview Mode — Changes save in your browser so you can test edits immediately. Add{' '}
            <code className="font-mono text-ink">VITE_SUPABASE_URL</code> and{' '}
            <code className="font-mono text-ink">VITE_SUPABASE_ANON_KEY</code> to switch to live Supabase Auth, PostgreSQL &amp; Storage.
          </div>
        ) : null}

        <main className="flex-1 p-5 sm:p-8 lg:p-10">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
