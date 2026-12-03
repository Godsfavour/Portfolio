import { Plus, Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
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

  useDocumentMeta({
    title: 'Skills & Technologies CMS — Godsfavour Innocent',
    description: 'Manage skills, categories, confirmed labels, and visibility.',
    path: '/admin/skills',
  });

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
      <div className="border-b border-white/10 pb-6">
        <p className="font-mono text-xs text-[#FFC766]">Technology Ecosystem</p>
        <h1 className="mt-2 font-editorial text-3xl font-semibold text-white">
          Skills &amp; Technologies ({data.skills.length})
        </h1>
        <p className="mt-1 text-xs text-[#A9B8CC]">
          Toggle visibility, refine descriptions, or optionally add confirmed proficiency labels.
        </p>
      </div>

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="grid gap-4 border border-white/12 bg-[#061425] p-6 sm:grid-cols-2"
      >
        <div>
          <label className="block text-xs text-[#A9B8CC]">Technology / Skill Name *</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., React, PostgreSQL, n8n"
            className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-[#A9B8CC]">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as SkillCategory)}
            className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2.5 text-sm text-white"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-[#A9B8CC]">
            Optional Proficiency Label (leave blank if unconfirmed)
          </label>
          <input
            type="text"
            value={proficiencyLabel}
            onChange={(e) => setProficiencyLabel(e.target.value)}
            placeholder="e.g., Core Stack, Production Use"
            className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-[#A9B8CC]">Short Description</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="How you apply this capability"
            className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2.5 text-sm text-white"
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
              className="text-xs text-[#A9B8CC] hover:text-white"
            >
              Cancel Edit
            </button>
          ) : null}
        </div>
      </form>

      <div className="divide-y divide-white/8 border border-white/10 bg-[#061425]">
        {data.skills.map((skill) => (
          <div
            key={skill.id}
            className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 text-sm"
          >
            <div>
              <p className="font-medium text-white">
                {skill.name}{' '}
                {skill.proficiency_label ? (
                  <span className="ml-2 font-mono text-xs text-[#FFC766]">
                    · {skill.proficiency_label}
                  </span>
                ) : null}
              </p>
              <p className="text-xs text-[#A9B8CC]">
                {skill.category}
                {skill.description ? ` · ${skill.description}` : ''}
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <button
                type="button"
                onClick={() => void upsertSkill({ ...skill, is_visible: !skill.is_visible })}
                className="border border-white/15 px-3 py-1 text-[#A9B8CC] hover:border-[#FFA619] hover:text-white"
              >
                {skill.is_visible ? 'Visible' : 'Hidden'}
              </button>
              <button
                type="button"
                onClick={() => startEdit(skill)}
                className="text-white hover:text-[#FFC766]"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => void deleteSkill(skill.id)}
                aria-label={`Delete ${skill.name}`}
                className="text-red-300 hover:text-red-200"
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
