import { Activity, Plus, RotateCcw, Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { checkSupabaseHealth, isSupabaseConfigured } from '../../lib/supabase';
import { generateLocalId } from '../../lib/utils';

export function AdminSettingsPage() {
  const {
    data,
    getSetting,
    upsertSetting,
    upsertCurrentlyBuilding,
    deleteCurrentlyBuilding,
    upsertTestimonial,
    deleteTestimonial,
    upsertSocialLink,
    deleteSocialLink,
    resetPreviewData,
  } = usePortfolio();

  useDocumentMeta({
    title: 'Settings, Live Focus & Testimonials — Portfolio CMS',
    description: 'Manage currently building updates, testimonials, social links, site copy, and Supabase health.',
    path: '/admin/settings',
  });

  // Currently Building form
  const [cbTitle, setCbTitle] = useState('');
  const [cbStatus, setCbStatus] = useState('In development');
  const [cbDesc, setCbDesc] = useState('');

  // Testimonial form
  const [tName, setTName] = useState('');
  const [tRole, setTRole] = useState('');
  const [tCompany, setTCompany] = useState('');
  const [tQuote, setTQuote] = useState('');

  // Social Link form
  const [socPlatform, setSocPlatform] = useState('');
  const [socUrl, setSocUrl] = useState('');

  // Site Settings
  const [heroSupport, setHeroSupport] = useState(
    getSetting(
      'hero_supporting_copy',
      'From web applications and AI-powered tools to business platforms and digital ventures, I turn ideas into functional products and experiences.'
    )
  );
  const [closingHeadline, setClosingHeadline] = useState(
    getSetting('closing_headline', 'Have an idea worth building?')
  );
  const [closingSubcopy, setClosingSubcopy] = useState(
    getSetting('closing_subcopy', "Let's explore what we can create together.")
  );
  const [footerTagline, setFooterTagline] = useState(
    getSetting('footer_tagline', 'Building ideas into digital experiences.')
  );
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Supabase health check
  const [healthResult, setHealthResult] = useState<string | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(false);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await Promise.all([
      upsertSetting('hero_supporting_copy', heroSupport),
      upsertSetting('closing_headline', closingHeadline),
      upsertSetting('closing_subcopy', closingSubcopy),
      upsertSetting('footer_tagline', footerTagline),
    ]);
    setSettingsSaved(true);
    window.setTimeout(() => setSettingsSaved(false), 2500);
  };

  const handleAddCurrentlyBuilding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cbTitle.trim()) return;
    await upsertCurrentlyBuilding({
      id: generateLocalId('cb'),
      title: cbTitle.trim(),
      description: cbDesc.trim(),
      status: cbStatus.trim(),
      related_project_id: null,
      related_venture_id: null,
      visual_url: null,
      updated_at: new Date().toISOString(),
      is_visible: true,
    });
    setCbTitle('');
    setCbDesc('');
  };

  const handleAddTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tName.trim() || !tQuote.trim()) return;
    await upsertTestimonial({
      id: generateLocalId('tst'),
      client_name: tName.trim(),
      client_role: tRole.trim(),
      company: tCompany.trim(),
      testimonial: tQuote.trim(),
      photo: null,
      is_approved: true,
      is_visible: true,
    });
    setTName('');
    setTRole('');
    setTCompany('');
    setTQuote('');
  };

  const handleAddSocial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!socPlatform.trim() || !socUrl.trim()) return;
    await upsertSocialLink({
      id: generateLocalId('soc'),
      platform: socPlatform.trim(),
      url: socUrl.trim(),
      display_order: data.socialLinks.length + 1,
      is_visible: true,
    });
    setSocPlatform('');
    setSocUrl('');
  };

  const runHealthCheck = async () => {
    setCheckingHealth(true);
    const res = await checkSupabaseHealth();
    setHealthResult(
      res.ok
        ? `Connected — RPC status "${res.message}" (${res.latencyMs}ms)`
        : `Unavailable — ${res.message}`
    );
    setCheckingHealth(false);
  };

  return (
    <div className="space-y-12">
      <div className="border-b border-line pb-6">
        <p className="font-mono text-xs text-accent">Configuration &amp; Modules</p>
        <h1 className="mt-2 font-editorial text-3xl font-semibold text-ink">
          Currently Building, Testimonials, Links &amp; Site Settings
        </h1>
      </div>

      {/* 1. Currently Building */}
      <section className="space-y-5 border border-line bg-surface p-6">
        <h2 className="font-editorial text-2xl font-semibold text-ink">Currently Building</h2>
        <form onSubmit={(e) => void handleAddCurrentlyBuilding(e)} className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            required
            value={cbTitle}
            onChange={(e) => setCbTitle(e.target.value)}
            placeholder="Project or initiative name"
            className="border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60"
          />
          <input
            type="text"
            value={cbStatus}
            onChange={(e) => setCbStatus(e.target.value)}
            placeholder="Current stage (e.g., In development)"
            className="border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60"
          />
          <textarea
            rows={2}
            value={cbDesc}
            onChange={(e) => setCbDesc(e.target.value)}
            placeholder="Short update on what is actively being built..."
            className="border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 sm:col-span-2"
          />
          <div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 bg-[#FFA619] px-5 py-2 text-xs font-semibold text-[#040F1C] hover:bg-[#FFC766]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Active Build</span>
            </button>
          </div>
        </form>
        <div className="divide-y divide-line">
          {data.currentlyBuilding.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-4 py-3 text-xs">
              <div>
                <p className="font-medium text-ink">
                  {item.title} · <span className="text-accent">{item.status}</span>
                </p>
                <p className="text-muted">{item.description}</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    void upsertCurrentlyBuilding({ ...item, is_visible: !item.is_visible })
                  }
                  className="border border-line-strong px-2.5 py-1 text-muted hover:text-ink"
                >
                  {item.is_visible ? 'Visible' : 'Hidden'}
                </button>
                <button
                  type="button"
                  onClick={() => void deleteCurrentlyBuilding(item.id)}
                  aria-label="Delete item"
                  className="text-red-600 dark:text-red-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Verified Testimonials */}
      <section className="space-y-5 border border-line bg-surface p-6">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-ink">Testimonials</h2>
          <p className="mt-1 text-xs text-muted">
            Only real, approved testimonials appear publicly. Zero placeholder quotes are seeded.
          </p>
        </div>
        <form onSubmit={(e) => void handleAddTestimonial(e)} className="grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            value={tName}
            onChange={(e) => setTName(e.target.value)}
            placeholder="Client Name"
            className="border border-line-strong bg-canvas px-3.5 py-2 text-sm text-ink placeholder:text-muted/60"
          />
          <input
            type="text"
            value={tRole}
            onChange={(e) => setTRole(e.target.value)}
            placeholder="Role / Title"
            className="border border-line-strong bg-canvas px-3.5 py-2 text-sm text-ink placeholder:text-muted/60"
          />
          <input
            type="text"
            value={tCompany}
            onChange={(e) => setTCompany(e.target.value)}
            placeholder="Company / Organisation"
            className="border border-line-strong bg-canvas px-3.5 py-2 text-sm text-ink placeholder:text-muted/60"
          />
          <textarea
            rows={2}
            required
            value={tQuote}
            onChange={(e) => setTQuote(e.target.value)}
            placeholder="Verified client quote..."
            className="border border-line-strong bg-canvas px-3.5 py-2 text-sm text-ink placeholder:text-muted/60 sm:col-span-3"
          />
          <div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 bg-[#FFA619] px-5 py-2 text-xs font-semibold text-[#040F1C] hover:bg-[#FFC766]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Testimonial</span>
            </button>
          </div>
        </form>
        {data.testimonials.length > 0 ? (
          <div className="divide-y divide-line">
            {data.testimonials.map((t) => (
              <div key={t.id} className="flex items-start justify-between gap-4 py-3 text-xs">
                <div>
                  <p className="text-ink">&ldquo;{t.testimonial}&rdquo;</p>
                  <p className="mt-1 text-muted">
                    {t.client_name} · {t.client_role} {t.company ? `· ${t.company}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void deleteTestimonial(t.id)}
                  aria-label="Delete testimonial"
                  className="text-red-600 dark:text-red-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        ) : null}
      </section>

      {/* 3. Social Links */}
      <section className="space-y-5 border border-line bg-surface p-6">
        <h2 className="font-editorial text-2xl font-semibold text-ink">Verified Social Links</h2>
        <form onSubmit={(e) => void handleAddSocial(e)} className="grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            value={socPlatform}
            onChange={(e) => setSocPlatform(e.target.value)}
            placeholder="Platform (e.g., X, YouTube)"
            className="border border-line-strong bg-canvas px-3.5 py-2 text-sm text-ink placeholder:text-muted/60"
          />
          <input
            type="url"
            required
            value={socUrl}
            onChange={(e) => setSocUrl(e.target.value)}
            placeholder="https://..."
            className="border border-line-strong bg-canvas px-3.5 py-2 text-sm text-ink placeholder:text-muted/60"
          />
          <button
            type="submit"
            className="bg-[#FFA619] px-5 py-2 text-xs font-semibold text-[#040F1C] hover:bg-[#FFC766]"
          >
            Add Social Link
          </button>
        </form>
        <div className="divide-y divide-line">
          {data.socialLinks.map((link) => (
            <div key={link.id} className="flex items-center justify-between gap-3 py-3 text-xs">
              <div>
                <p className="font-medium text-ink">{link.platform}</p>
                <p className="font-mono text-muted">{link.url}</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    void upsertSocialLink({ ...link, is_visible: !link.is_visible })
                  }
                  className="border border-line-strong px-2.5 py-1 text-muted hover:text-ink"
                >
                  {link.is_visible ? 'Visible' : 'Hidden'}
                </button>
                <button
                  type="button"
                  onClick={() => void deleteSocialLink(link.id)}
                  aria-label={`Delete ${link.platform}`}
                  className="text-red-600 dark:text-red-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Editorial Site Copy Settings */}
      <form
        onSubmit={(e) => void handleSaveSettings(e)}
        className="space-y-4 border border-line bg-surface p-6"
      >
        <h2 className="font-editorial text-2xl font-semibold text-ink">Editorial Site Copy</h2>
        <div>
          <label className="block text-xs text-muted">Hero Supporting Copy</label>
          <textarea
            rows={2}
            value={heroSupport}
            onChange={(e) => setHeroSupport(e.target.value)}
            className="mt-1.5 w-full border border-line-strong bg-canvas px-3.5 py-2 text-sm text-ink"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs text-muted">Closing Invitation Headline</label>
            <input
              type="text"
              value={closingHeadline}
              onChange={(e) => setClosingHeadline(e.target.value)}
              className="mt-1.5 w-full border border-line-strong bg-canvas px-3.5 py-2 text-sm text-ink"
            />
          </div>
          <div>
            <label className="block text-xs text-muted">Closing Supporting Text</label>
            <input
              type="text"
              value={closingSubcopy}
              onChange={(e) => setClosingSubcopy(e.target.value)}
              className="mt-1.5 w-full border border-line-strong bg-canvas px-3.5 py-2 text-sm text-ink"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs text-muted">Footer Tagline</label>
          <input
            type="text"
            value={footerTagline}
            onChange={(e) => setFooterTagline(e.target.value)}
            className="mt-1.5 w-full border border-line-strong bg-canvas px-3.5 py-2 text-sm text-ink"
          />
        </div>
        <div className="flex items-center gap-4">
          <button
            type="submit"
            className="bg-[#FFA619] px-6 py-2.5 text-xs font-semibold text-[#040F1C] hover:bg-[#FFC766]"
          >
            Save Site Settings
          </button>
          {settingsSaved ? <span className="text-xs text-accent">Saved.</span> : null}
        </div>
      </form>

      {/* 5. Supabase Connection & Health Check */}
      <section className="space-y-4 border border-line bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-ink">
              Supabase Availability &amp; Maintenance
            </h2>
            <p className="mt-1 text-xs text-muted">
              {isSupabaseConfigured
                ? 'Connected to Supabase via VITE_SUPABASE_URL.'
                : 'Currently running in browser preview mode. Configure .env with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY for production.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void runHealthCheck()}
              disabled={checkingHealth}
              className="inline-flex items-center gap-2 border border-line-strong px-4 py-2 text-xs text-ink hover:border-[#FFA619] hover:text-accent"
            >
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{checkingHealth ? 'Checking...' : 'Run Health Check'}</span>
            </button>
            {!isSupabaseConfigured ? (
              <button
                type="button"
                onClick={resetPreviewData}
                className="inline-flex items-center gap-2 border border-line-strong px-4 py-2 text-xs text-muted hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Preview Data</span>
              </button>
            ) : null}
          </div>
        </div>
        {healthResult ? <p className="font-mono text-xs text-accent">{healthResult}</p> : null}
      </section>
    </div>
  );
}
