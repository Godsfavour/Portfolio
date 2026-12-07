import {
  CheckCircle2,
  DatabaseBackup,
  Eye,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePortfolio } from '../../context/PortfolioContext';
import { INITIAL_PORTFOLIO_DATA } from '../../data/initialPortfolioData';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { uploadPortfolioAsset } from '../../lib/supabase';
import { cn, generateLocalId, slugify } from '../../lib/utils';
import type {
  ContributionType,
  Project,
  ProjectCategory,
  ProjectStatus,
  VerificationStatus,
} from '../../types/portfolio';

const CATEGORIES: ProjectCategory[] = [
  'SaaS and Business Software',
  'Web Applications',
  'AI Solutions',
  'Automation',
  'E-commerce',
  'Mobile Applications',
  'Digital Products',
  'Creative and Digital Experiences',
  'Product Strategy and Research',
];

const STATUSES: ProjectStatus[] = [
  'Completed',
  'In development',
  'Prototype',
  'Concept',
  'Research',
  'Product specification',
  'Proposal',
  'Training',
  'Campaign',
  'Design',
  'Archived',
];

const CONTRIBUTIONS: ContributionType[] = [
  'Founder',
  'Co-founder',
  'Product lead',
  'Product designer',
  'Full-stack developer',
  'Frontend developer',
  'Backend developer',
  'WordPress developer',
  'Plugin developer',
  'Automation developer',
  'Technical architect',
  'Researcher',
  'Specification author',
  'Creative director',
  'Designer',
  'Copywriter',
  'Trainer',
  'Consultant',
];

function createEmptyProject(order: number): Project {
  const now = new Date().toISOString();
  return {
    id: generateLocalId('proj'),
    title: '',
    slug: '',
    short_description: '',
    full_description: '',
    category: 'Web Applications',
    status: 'In development',
    contribution_type: 'Full-stack developer',
    role_description: '',
    challenge: '',
    objectives: '',
    approach: '',
    solution: '',
    features: [],
    outcomes: '',
    technology_stack: [],
    live_url: null,
    github_url: null,
    cover_image: null,
    is_featured: false,
    is_published: false,
    verification_status: 'needs_verification',
    verification_notes: '',
    display_order: order,
    start_date: null,
    completion_date: null,
    venture_slug: null,
    created_at: now,
    updated_at: now,
  };
}

export function AdminProjectsPage() {
  const { data, upsertProject, deleteProject } = usePortfolio();
  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'published' | 'draft' | 'needs_verification'>('all');
  const [editing, setEditing] = useState<Project | null>(null);
  const [techInput, setTechInput] = useState('');
  const [featuresInput, setFeaturesInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [syncingCatalogue, setSyncingCatalogue] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [verifyConfirmProject, setVerifyConfirmProject] = useState<Project | null>(null);
  const [verifyChecked, setVerifyChecked] = useState(false);

  useDocumentMeta({
    title: 'Projects CMS — Godsfavour Innocent',
    description: 'Create, verify, edit, feature, and publish portfolio projects.',
    path: '/admin/projects',
  });

  const missingOrSparseCount = useMemo(() => {
    const existingById = new Map(data.projects.map((p) => [p.id, p]));
    let count = 0;
    for (const seed of INITIAL_PORTFOLIO_DATA.projects) {
      const current = existingById.get(seed.id);
      if (!current || (!current.full_description.trim() && seed.full_description.trim())) {
        count += 1;
      }
    }
    return count;
  }, [data.projects]);

  const handleSyncInitialCatalogue = async () => {
    setSyncingCatalogue(true);
    setStatusMessage(null);
    try {
      const existingById = new Map(data.projects.map((p) => [p.id, p]));
      let synced = 0;
      for (const seed of INITIAL_PORTFOLIO_DATA.projects) {
        const current = existingById.get(seed.id);
        if (!current) {
          await upsertProject(seed);
          synced += 1;
        } else if (!current.full_description.trim() && seed.full_description.trim()) {
          await upsertProject({
            ...current,
            full_description: current.full_description || seed.full_description,
            challenge: current.challenge || seed.challenge,
            objectives: current.objectives || seed.objectives,
            approach: current.approach || seed.approach,
            solution: current.solution || seed.solution,
            features: current.features.length > 0 ? current.features : seed.features,
            outcomes: current.outcomes || seed.outcomes,
            technology_stack:
              current.technology_stack.length > 0
                ? current.technology_stack
                : seed.technology_stack,
            verification_notes: current.verification_notes || seed.verification_notes,
            completion_date: current.completion_date || seed.completion_date,
          });
          synced += 1;
        }
      }
      setStatusMessage(
        synced > 0
          ? `Synced ${synced} project records from the initial 35-project catalogue.`
          : 'All 35 initial catalogue projects are already up to date.'
      );
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Unable to sync initial catalogue.');
    } finally {
      setSyncingCatalogue(false);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.projects.filter((p) => {
      if (filterMode === 'published' && !p.is_published) return false;
      if (filterMode === 'draft' && p.is_published) return false;
      if (filterMode === 'needs_verification' && p.verification_status !== 'needs_verification') {
        return false;
      }
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.status.toLowerCase().includes(q)
      );
    });
  }, [data.projects, filterMode, query]);

  const openEditor = (project: Project) => {
    setEditing({ ...project });
    setTechInput(project.technology_stack.join(', '));
    setFeaturesInput(project.features.join('\n'));
    setStatusMessage(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.title.trim()) {
      setStatusMessage('Project title is required.');
      return;
    }

    const nextSlug = editing.slug.trim() || slugify(editing.title);
    const prepared: Project = {
      ...editing,
      title: editing.title.trim(),
      slug: nextSlug,
      technology_stack: techInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      features: featuresInput
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      live_url: editing.live_url?.trim() || null,
      github_url: editing.github_url?.trim() || null,
    };

    if (prepared.is_published && prepared.verification_status === 'needs_verification') {
      setVerifyConfirmProject(prepared);
      setVerifyChecked(false);
      return;
    }

    setSaving(true);
    try {
      await upsertProject(prepared);
      setStatusMessage('Project saved.');
      setEditing(prepared);
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  };

  const confirmAndPublish = async () => {
    if (!verifyConfirmProject || !verifyChecked) return;
    setSaving(true);
    try {
      const verified: Project = {
        ...verifyConfirmProject,
        verification_status: 'published',
        is_published: true,
      };
      await upsertProject(verified);
      setVerifyConfirmProject(null);
      if (editing?.id === verified.id) {
        setEditing(verified);
      }
      setStatusMessage('Verified and published to public portfolio.');
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Failed to publish project.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickPublishToggle = async (proj: Project) => {
    if (!proj.is_published && proj.verification_status === 'needs_verification') {
      setVerifyConfirmProject({ ...proj, is_published: true });
      setVerifyChecked(false);
      return;
    }
    const nextPublished = !proj.is_published;
    await upsertProject({
      ...proj,
      is_published: nextPublished,
      verification_status: nextPublished ? 'published' : 'verified',
    });
  };

  const handleQuickFeatureToggle = async (proj: Project) => {
    await upsertProject({ ...proj, is_featured: !proj.is_featured });
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploading(true);
    setStatusMessage(null);
    try {
      const { url } = await uploadPortfolioAsset(file, 'projects', 'image');
      setEditing({ ...editing, cover_image: url });
      setStatusMessage('Cover image uploaded. Click Save Changes to persist.');
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="font-mono text-xs text-accent">Content Management</p>
          <h1 className="mt-2 font-editorial text-3xl font-semibold text-ink">
            Projects Catalogue ({data.projects.length})
          </h1>
          <p className="mt-1 text-xs text-muted">
            Unverified drafts remain hidden from public pages until you confirm accuracy and publish.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {missingOrSparseCount > 0 ? (
            <button
              type="button"
              disabled={syncingCatalogue}
              onClick={() => void handleSyncInitialCatalogue()}
              className="inline-flex items-center gap-2 border border-[#FFA619]/60 bg-surface px-4 py-2.5 text-xs font-semibold text-accent hover:bg-[#FFA619] hover:text-[#040F1C] disabled:opacity-60"
            >
              <DatabaseBackup className="h-4 w-4" aria-hidden="true" />
              <span>
                {syncingCatalogue
                  ? 'Syncing Catalogue...'
                  : `Sync Initial Details (${missingOrSparseCount})`}
              </span>
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => openEditor(createEmptyProject(data.projects.length + 1))}
            className="inline-flex items-center gap-2 bg-[#FFA619] px-5 py-2.5 text-xs font-semibold text-[#040F1C] hover:bg-[#FFC766]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Project</span>
          </button>
        </div>
      </div>

      {statusMessage && !editing ? (
        <div className="border border-[#FFA619]/40 bg-surface-alt px-4 py-3 text-xs text-accent">
          {statusMessage}
        </div>
      ) : null}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects by title, category, or status..."
            className="w-full border border-line-strong bg-surface py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-muted/60 focus:border-[#FFA619]"
          />
        </div>

        {(
          [
            ['all', 'All'],
            ['published', 'Published'],
            ['draft', 'Drafts'],
            ['needs_verification', 'Needs Verification'],
          ] as const
        ).map(([val, label]) => (
          <button
            key={val}
            type="button"
            onClick={() => setFilterMode(val)}
            className={cn(
              'px-3.5 py-2.5 text-xs font-medium whitespace-nowrap transition-colors',
              filterMode === val
                ? 'border border-[#FFA619]/60 bg-active-bg text-accent'
                : 'border border-line bg-surface text-muted hover:text-ink'
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Project Editor Drawer / Panel */}
      {editing ? (
        <form
          onSubmit={(e) => void handleSave(e)}
          className="space-y-6 border border-[#FFA619]/45 bg-surface p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-ink">
                {editing.title || 'New Project Record'}
              </h2>
              <p className="text-xs text-muted">
                Verification: {editing.verification_status.replace('_', ' ')}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {editing.slug ? (
                <Link
                  to={`/projects/${editing.slug}?preview=1`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 border border-line-strong px-3.5 py-2 text-xs text-ink hover:border-[#FFA619]"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Preview</span>
                </Link>
              ) : null}
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close editor"
                className="inline-flex h-9 w-9 items-center justify-center border border-line-strong text-muted hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {editing.verification_notes ? (
            <div className="border border-[#FFA619]/35 bg-surface-alt px-4 py-3 text-xs text-accent">
              Verification note: {editing.verification_notes}
            </div>
          ) : null}

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-muted">Project Title *</label>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    title: e.target.value,
                    slug: editing.slug || slugify(e.target.value),
                  })
                }
                className="mt-1.5 w-full border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink"
              />
            </div>

            <div>
              <label className="block text-xs text-muted">URL Slug</label>
              <input
                type="text"
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
                className="mt-1.5 w-full border border-line-strong bg-canvas px-3.5 py-2.5 font-mono text-xs text-ink"
              />
            </div>

            <div>
              <label className="block text-xs text-muted">Category</label>
              <select
                value={editing.category}
                onChange={(e) =>
                  setEditing({ ...editing, category: e.target.value as ProjectCategory })
                }
                className="mt-1.5 w-full border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-muted">Status</label>
              <select
                value={editing.status}
                onChange={(e) =>
                  setEditing({ ...editing, status: e.target.value as ProjectStatus })
                }
                className="mt-1.5 w-full border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-muted">Contribution Type</label>
              <select
                value={editing.contribution_type}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    contribution_type: e.target.value as ContributionType,
                  })
                }
                className="mt-1.5 w-full border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink"
              >
                {CONTRIBUTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-muted">Verification Status</label>
              <select
                value={editing.verification_status}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    verification_status: e.target.value as VerificationStatus,
                  })
                }
                className="mt-1.5 w-full border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink"
              >
                <option value="needs_verification">Needs verification</option>
                <option value="verified">Verified</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-muted">Role &amp; Responsibilities</label>
            <input
              type="text"
              value={editing.role_description}
              onChange={(e) => setEditing({ ...editing, role_description: e.target.value })}
              className="mt-1.5 w-full border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink"
            />
          </div>

          <div>
            <label className="block text-xs text-muted">Short Description</label>
            <textarea
              rows={2}
              value={editing.short_description}
              onChange={(e) => setEditing({ ...editing, short_description: e.target.value })}
              className="mt-1.5 w-full border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-muted">Full Overview</label>
              <textarea
                rows={4}
                value={editing.full_description}
                onChange={(e) => setEditing({ ...editing, full_description: e.target.value })}
                className="mt-1.5 w-full border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink"
              />
            </div>
            <div>
              <label className="block text-xs text-muted">Problem / Challenge</label>
              <textarea
                rows={4}
                value={editing.challenge}
                onChange={(e) => setEditing({ ...editing, challenge: e.target.value })}
                className="mt-1.5 w-full border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink"
              />
            </div>
            <div>
              <label className="block text-xs text-muted">Approach &amp; Architecture</label>
              <textarea
                rows={3}
                value={editing.approach}
                onChange={(e) => setEditing({ ...editing, approach: e.target.value })}
                className="mt-1.5 w-full border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink"
              />
            </div>
            <div>
              <label className="block text-xs text-muted">Solution / Outcomes</label>
              <textarea
                rows={3}
                value={editing.outcomes}
                onChange={(e) => setEditing({ ...editing, outcomes: e.target.value })}
                className="mt-1.5 w-full border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink"
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-muted">
                Features &amp; Capabilities (one per line)
              </label>
              <textarea
                rows={4}
                value={featuresInput}
                onChange={(e) => setFeaturesInput(e.target.value)}
                className="mt-1.5 w-full border border-line-strong bg-canvas px-3.5 py-2.5 text-xs text-ink"
              />
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-muted">
                  Technology Stack (comma-separated)
                </label>
                <input
                  type="text"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  placeholder="React, TypeScript, Supabase, PostgreSQL"
                  className="mt-1.5 w-full border border-line-strong bg-canvas px-3.5 py-2.5 text-xs text-ink"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-muted">Live URL (https://...)</label>
                  <input
                    type="url"
                    value={editing.live_url || ''}
                    onChange={(e) => setEditing({ ...editing, live_url: e.target.value || null })}
                    className="mt-1.5 w-full border border-line-strong bg-canvas px-3.5 py-2 text-xs text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs text-muted">GitHub URL (if public)</label>
                  <input
                    type="url"
                    value={editing.github_url || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, github_url: e.target.value || null })
                    }
                    className="mt-1.5 w-full border border-line-strong bg-canvas px-3.5 py-2 text-xs text-ink"
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-muted">Display Order</label>
                  <input
                    type="number"
                    value={editing.display_order}
                    onChange={(e) =>
                      setEditing({ ...editing, display_order: Number(e.target.value) || 0 })
                    }
                    className="mt-1.5 w-full border border-line-strong bg-canvas px-3.5 py-2 font-mono text-xs text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs text-muted">Cover Image Upload</label>
                  <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 border border-dashed border-line-strong bg-canvas px-3 py-2 text-xs text-accent hover:border-[#FFA619]">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      onChange={(e) => void handleCoverUpload(e)}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 border-t border-line pt-5">
            <label className="inline-flex items-center gap-2 text-xs text-ink">
              <input
                type="checkbox"
                checked={editing.is_published}
                onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
                className="accent-[#FFA619]"
              />
              <span>Publish to public portfolio</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-ink">
              <input
                type="checkbox"
                checked={editing.is_featured}
                onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })}
                className="accent-[#FFA619]"
              />
              <span>Feature on Homepage</span>
            </label>
          </div>

          {statusMessage ? <p className="text-xs text-accent">{statusMessage}</p> : null}

          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="submit"
              disabled={saving}
              className="bg-[#FFA619] px-6 py-2.5 text-xs font-semibold text-[#040F1C] hover:bg-[#FFC766] disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>

            <button
              type="button"
              onClick={async () => {
                await deleteProject(editing.id);
                setEditing(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs text-red-600 hover:text-red-500 dark:text-red-300 dark:hover:text-red-200"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Delete Project</span>
            </button>
          </div>
        </form>
      ) : null}

      {/* Projects Table */}
      <div className="overflow-x-auto border border-line bg-surface">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead className="border-b border-line bg-chrome font-mono text-[11px] text-muted">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Project</th>
              <th className="px-4 py-3">Category / Status</th>
              <th className="px-4 py-3">Verification</th>
              <th className="px-4 py-3">Visibility</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.map((proj) => (
              <tr key={proj.id} className="hover:bg-surface-alt/70">
                <td className="px-4 py-3.5 font-mono text-xs tabular-nums text-muted">
                  {proj.display_order}
                </td>
                <td className="px-4 py-3.5">
                  <p className="font-medium text-ink">{proj.title}</p>
                  <p className="text-xs text-muted">{proj.contribution_type}</p>
                </td>
                <td className="px-4 py-3.5 text-xs text-muted">
                  <p className="text-ink-soft">{proj.category}</p>
                  <p>{proj.status}</p>
                </td>
                <td className="px-4 py-3.5 font-mono text-xs">
                  <span
                    className={
                      proj.verification_status === 'needs_verification'
                        ? 'text-accent'
                        : 'text-emerald-700 dark:text-emerald-300'
                    }
                  >
                    {proj.verification_status.replace('_', ' ')}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => void handleQuickPublishToggle(proj)}
                      className={cn(
                        'border px-2.5 py-1 transition-colors',
                        proj.is_published
                          ? 'border-emerald-600/40 text-emerald-700 dark:border-emerald-400/40 dark:text-emerald-300'
                          : 'border-line-strong text-muted hover:border-[#FFA619] hover:text-ink'
                      )}
                    >
                      {proj.is_published ? 'Published' : 'Draft'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleQuickFeatureToggle(proj)}
                      aria-label={proj.is_featured ? 'Unfeature project' : 'Feature project'}
                      className={cn(
                        'inline-flex items-center gap-1',
                        proj.is_featured ? 'text-[#FFA619]' : 'text-muted/45 hover:text-ink'
                      )}
                    >
                      <Star className="h-4 w-4" fill={proj.is_featured ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => openEditor(proj)}
                    className="border border-line-strong px-3 py-1.5 text-xs text-ink hover:border-[#FFA619] hover:text-accent"
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Content Verification Confirmation Modal */}
      {verifyConfirmProject ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-5 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg border border-[#FFA619]/45 bg-surface p-7">
            <div className="flex items-center gap-2 text-accent">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              <span className="font-mono text-xs">Verification Required Before Publishing</span>
            </div>
            <h2 className="mt-3 font-editorial text-2xl font-semibold text-ink">
              Confirm &ldquo;{verifyConfirmProject.title}&rdquo;
            </h2>
            <p className="mt-2 text-sm text-muted">
              This entry is currently marked <strong className="text-ink">Needs verification</strong>.
              Please confirm its status ({verifyConfirmProject.status}), your contribution ({verifyConfirmProject.role_description}), and all technical details are accurate before making it public.
            </p>
            {verifyConfirmProject.verification_notes ? (
              <p className="mt-3 border border-line bg-canvas p-3 text-xs text-accent">
                Note: {verifyConfirmProject.verification_notes}
              </p>
            ) : null}

            <label className="mt-5 flex items-start gap-2.5 text-xs text-ink">
              <input
                type="checkbox"
                checked={verifyChecked}
                onChange={(e) => setVerifyChecked(e.target.checked)}
                className="mt-0.5 accent-[#FFA619]"
              />
              <span>
                I confirm that the project details, status, role, and technologies are verified and ready for public publication.
              </span>
            </label>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setVerifyConfirmProject(null)}
                className="border border-line-strong px-4 py-2 text-xs text-muted hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!verifyChecked || saving}
                onClick={() => void confirmAndPublish()}
                className="bg-[#FFA619] px-5 py-2 text-xs font-semibold text-[#040F1C] hover:bg-[#FFC766] disabled:opacity-45"
              >
                Confirm &amp; Publish
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
