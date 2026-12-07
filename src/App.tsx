import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { PublicLayout } from './components/layout/PublicLayout';
import { CustomCursor } from './components/ui/CustomCursor';
import { IntroCurtain } from './components/ui/IntroCurtain';
import { PortfolioProvider } from './context/PortfolioContext';
import { ThemeProvider } from './context/ThemeContext';
import { AboutPage } from './pages/public/AboutPage';
import { ContactPage } from './pages/public/ContactPage';
import { ExpertisePage } from './pages/public/ExpertisePage';
import { HomePage } from './pages/public/HomePage';
import { NotFoundPage } from './pages/public/NotFoundPage';
import { ProjectDetailPage } from './pages/public/ProjectDetailPage';
import { ProjectsPage } from './pages/public/ProjectsPage';
import { VenturesPage } from './pages/public/VenturesPage';

// Code-split private admin dashboard so public visitors never download CMS bundle weight
const AdminLayout = lazy(() =>
  import('./components/admin/AdminLayout').then((m) => ({ default: m.AdminLayout }))
);
const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminProjectsPage = lazy(() =>
  import('./pages/admin/AdminProjectsPage').then((m) => ({ default: m.AdminProjectsPage }))
);
const AdminVenturesPage = lazy(() =>
  import('./pages/admin/AdminVenturesPage').then((m) => ({ default: m.AdminVenturesPage }))
);
const AdminSkillsPage = lazy(() =>
  import('./pages/admin/AdminSkillsPage').then((m) => ({ default: m.AdminSkillsPage }))
);
const AdminProfilePage = lazy(() =>
  import('./pages/admin/AdminProfilePage').then((m) => ({ default: m.AdminProfilePage }))
);
const AdminExperiencePage = lazy(() =>
  import('./pages/admin/AdminExperiencePage').then((m) => ({ default: m.AdminExperiencePage }))
);
const AdminEducationPage = lazy(() =>
  import('./pages/admin/AdminEducationPage').then((m) => ({ default: m.AdminEducationPage }))
);
const AdminGalleryPage = lazy(() =>
  import('./pages/admin/AdminGalleryPage').then((m) => ({ default: m.AdminGalleryPage }))
);
const AdminMessagesPage = lazy(() =>
  import('./pages/admin/AdminMessagesPage').then((m) => ({ default: m.AdminMessagesPage }))
);
const AdminSettingsPage = lazy(() =>
  import('./pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);

function AdminLoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas text-xs text-muted">
      Loading workspace...
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <PortfolioProvider>
        <BrowserRouter>
          <IntroCurtain />
          <CustomCursor />
          <Suspense fallback={<AdminLoadingFallback />}>
            <Routes>
              {/* Public Editorial Portfolio Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/projects/:slug" element={<ProjectDetailPage />} />
                <Route path="/ventures" element={<VenturesPage />} />
                <Route path="/expertise" element={<ExpertisePage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              {/* Private Admin CMS Routes */}
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboardPage />} />
                <Route path="projects" element={<AdminProjectsPage />} />
                <Route path="ventures" element={<AdminVenturesPage />} />
                <Route path="skills" element={<AdminSkillsPage />} />
                <Route path="profile" element={<AdminProfilePage />} />
                <Route path="experience" element={<AdminExperiencePage />} />
                <Route path="education" element={<AdminEducationPage />} />
                <Route path="gallery" element={<AdminGalleryPage />} />
                <Route path="messages" element={<AdminMessagesPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </PortfolioProvider>
    </ThemeProvider>
  );
}
