import { DatabaseBackup, Plus, Trash2 } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { INITIAL_PORTFOLIO_DATA } from '../../data/initialPortfolioData';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { generateLocalId } from '../../lib/utils';
import type { Skill, SkillCategory } from '../../types/portfolio';

const CATEGORIES: SkillCategory[] = [
  'Frontend',
  'Backend',
  'CMS and E-commerce',
  'Database and Storage',
  'AI and Intelligent Systems',
  'Automation',
  'Deployment and Infrastructure',
  'Design and Creative',
];

export function AdminSkillsPage() {
  const { data, upsertSkill, deleteSkill } = usePortfolio();
  const [name, setName] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Frontend');
  const [description, setDescription] = useState('');
  const [proficiencyLabel, setProficiencyLabel] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useDocumentMeta({
    title: 'Skills & Technologies CMS — Godsfavour Innocent',
    description: 'Manage skills, categories, confirmed labels, and visibility.',
    path: '/admin/skills',
  });

  const missingDefaultSkills = useMemo(() => {
    const existingIds = new Set(data.skills.map((s) => s.id));
    const existingNames = new Set(data.skills.map((s) => s.name.toLowerCase()));
    return INITIAL_PORTFOLIO_DATA.skills.filter(
      (seed) => !existingIds.has(seed.id) && !existingNames.has(seed.name.toLowerCase())
    );
  }, [data.skills]);

  const handleImportDefaults = async () => {
    if (missingDefaultSkills.length === 0) return;
    setImporting(true);
    setNotice(null);
    try {
      for (const skill of missingDefaultSkills) {
        await upsertSkill(skill);
      }
      setNotice(`Imported ${missingDefaultSkills.length} skills into your database.`);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to import default skills.');
    } finally {
      setImporting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const existing = editingId ? data.skills.find((s) => s.id === editingId) : null;
    const record: Skill = {
      id: existing?.id || generateLocalId('sk'),
      name: name.trim(),
      category,
      description: description.trim(),
      proficiency_label: proficiencyLabel.trim() || null,
      related_project_slugs: existing?.related_project_slugs || [],
      display_order: existing?.display_order ?? data.skills.length + 1,
      is_visible: existing?.is_visible ?? true,
    };
    await upsertSkill(record);
    setName('');
    setDescription('');
    setProficiencyLabel('');
    setEditingId(null);
  };

  const startEdit = (skill: Skill) => {
    setEditingId(skill.id);
    setName(skill.name);
    setCategory(skill.category);
    setDescription(skill.description);
    setProficiencyLabel(skill.proficiency_label || '');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="font-mono text-xs text-accent">Technology Ecosystem</p>
          <h1 className="mt-2 font-editorial text-3xl font-semibold text-ink">
            Skills &amp; Technologies ({data.skills.length})
          </h1>
          <p className="mt-1 text-xs text-muted">
            Toggle visibility, refine descriptions, or optionally add confirmed proficiency labels.
          </p>
        </div>

        {missingDefaultSkills.length > 0 ? (
          <button
            type="button"
            disabled={importing}
            onClick={() => void handleImportDefaults()}
            className="inline-flex items-center gap-2 border border-[#FFA619]/60 bg-surface px-4 py-2.5 text-xs font-semibold text-accent hover:bg-[#FFA619] hover:text-[#040F1C] disabled:opacity-60"
          >
            <DatabaseBackup className="h-4 w-4" aria-hidden="true" />
            <span>
              {importing
                ? 'Importing Skills...'
                : `Import Missing Skills (${missingDefaultSkills.length})`}
            </span>
          </button>
        ) : null}
      </div>

      {notice ? (
        <div className="border border-[#FFA619]/40 bg-surface-alt px-4 py-3 text-xs text-accent">
          {notice}
        </div>
      ) : null}

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="grid gap-4 border border-line bg-surface p-6 sm:grid-cols-2"
      >
        <div>
          <label className="block text-xs text-muted">Technology / Skill Name *</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., React, PostgreSQL, n8n"
            className="mt-1.5 w-full border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60"
          />
        </div>
        <div>
          <label className="block text-xs text-muted">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as SkillCategory)}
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
          <label className="block text-xs text-muted">
            Optional Proficiency Label (leave blank if unconfirmed)
          </label>
          <input
            type="text"
            value={proficiencyLabel}
            onChange={(e) => setProficiencyLabel(e.target.value)}
            placeholder="e.g., Core Stack, Production Use"
            className="mt-1.5 w-full border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60"
          />
        </div>
        <div>
          <label className="block text-xs text-muted">Short Description</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="How you apply this capability"
            className="mt-1.5 w-full border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60"
          />
        </div>
        <div className="flex items-center gap-3 sm:col-span-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 bg-[#FFA619] px-5 py-2.5 text-xs font-semibold text-[#040F1C] hover:bg-[#FFC766]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{editingId ? 'Update Skill' : 'Add Skill'}</span>
          </button>
          {editingId ? (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setName('');
                setDescription('');
                setProficiencyLabel('');
              }}
              className="text-xs text-muted hover:text-ink"
            >
              Cancel Edit
            </button>
          ) : null}
        </div>
      </form>

      <div className="divide-y divide-line border border-line bg-surface">
        {data.skills.map((skill) => (
          <div
            key={skill.id}
            className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 text-sm"
          >
            <div>
              <p className="font-medium text-ink">
                {skill.name}{' '}
                {skill.proficiency_label ? (
                  <span className="ml-2 font-mono text-xs text-accent">
                    · {skill.proficiency_label}
                  </span>
                ) : null}
              </p>
              <p className="text-xs text-muted">
                {skill.category}
                {skill.description ? ` · ${skill.description}` : ''}
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <button
                type="button"
                onClick={() => void upsertSkill({ ...skill, is_visible: !skill.is_visible })}
                className="border border-line-strong px-3 py-1 text-muted hover:border-[#FFA619] hover:text-ink"
              >
                {skill.is_visible ? 'Visible' : 'Hidden'}
              </button>
              <button
                type="button"
                onClick={() => startEdit(skill)}
                className="text-ink hover:text-accent"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => void deleteSkill(skill.id)}
                aria-label={`Delete ${skill.name}`}
                className="text-red-600 hover:text-red-500 dark:text-red-300 dark:hover:text-red-200"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
