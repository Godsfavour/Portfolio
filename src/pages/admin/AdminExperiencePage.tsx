import { Plus, Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { formatDisplayDate, generateLocalId } from '../../lib/utils';
import type { Experience } from '../../types/portfolio';

export function AdminExperiencePage() {
  const { data, upsertExperience, deleteExperience } = usePortfolio();
  const [organisation, setOrganisation] = useState('');
  const [role, setRole] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isCurrent, setIsCurrent] = useState(false);

  useDocumentMeta({
    title: 'Experience CMS — Godsfavour Innocent',
    description: 'Manage verified work experience timeline entries.',
    path: '/admin/experience',
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!organisation.trim() || !role.trim()) return;
    const item: Experience = {
      id: generateLocalId('exp'),
      organisation: organisation.trim(),
      role: role.trim(),
      description: description.trim(),
      start_date: startDate || null,
      end_date: isCurrent ? null : endDate || null,
      is_current: isCurrent,
      display_order: data.experiences.length + 1,
      is_published: true,
    };
    await upsertExperience(item);
    setOrganisation('');
    setRole('');
    setDescription('');
    setStartDate('');
    setEndDate('');
    setIsCurrent(false);
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-white/10 pb-6">
        <p className="font-mono text-xs text-[#FFC766]">Career Timeline</p>
        <h1 className="mt-2 font-editorial text-3xl font-semibold text-white">
          Work Experience ({data.experiences.length})
        </h1>
        <p className="mt-1 text-xs text-[#A9B8CC]">
          Add verified roles and dates. No synthetic work history is pre-populated.
        </p>
      </div>

      <form
        onSubmit={(e) => void handleAdd(e)}
        className="grid gap-4 border border-white/12 bg-[#061425] p-6 sm:grid-cols-2"
      >
        <div>
          <label className="block text-xs text-[#A9B8CC]">Organisation *</label>
          <input
            type="text"
            required
            value={organisation}
            onChange={(e) => setOrganisation(e.target.value)}
            placeholder="e.g., Faiiya Tech Solutions"
            className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-[#A9B8CC]">Role / Title *</label>
          <input
            type="text"
            required
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="e.g., Founder & CEO"
            className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-[#A9B8CC]">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2.5 text-xs text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-[#A9B8CC]">End Date</label>
          <input
            type="date"
            disabled={isCurrent}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2.5 text-xs text-white disabled:opacity-40"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="inline-flex items-center gap-2 text-xs text-white">
            <input
              type="checkbox"
              checked={isCurrent}
              onChange={(e) => setIsCurrent(e.target.checked)}
              className="accent-[#FFA619]"
            />
            <span>I currently hold this role</span>
          </label>
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs text-[#A9B8CC]">Description</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 bg-[#FFA619] px-5 py-2.5 text-xs font-semibold text-[#040F1C] hover:bg-[#FFC766]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Experience Entry</span>
          </button>
        </div>
      </form>

      {data.experiences.length === 0 ? (
        <p className="border border-white/10 bg-[#061425] p-6 text-xs text-[#A9B8CC]">
          No experience records added yet.
        </p>
      ) : (
        <div className="divide-y divide-white/10 border border-white/10 bg-[#061425]">
          {data.experiences.map((exp) => (
            <div key={exp.id} className="flex flex-wrap items-start justify-between gap-4 p-5">
              <div>
                <p className="font-medium text-white">
                  {exp.role} · {exp.organisation}
                </p>
                <p className="mt-1 font-mono text-xs text-[#FFC766]">
                  {formatDisplayDate(exp.start_date) || 'Undated'} —{' '}
                  {exp.is_current ? 'Present' : formatDisplayDate(exp.end_date) || 'Undated'}
                </p>
                {exp.description ? (
                  <p className="mt-2 max-w-2xl text-xs text-[#A9B8CC]">{exp.description}</p>
                ) : null}
              </div>
              <div className="flex items-center gap-3 text-xs">
                <button
                  type="button"
                  onClick={() =>
                    void upsertExperience({ ...exp, is_published: !exp.is_published })
                  }
                  className="border border-white/15 px-3 py-1 text-[#A9B8CC] hover:text-white"
                >
                  {exp.is_published ? 'Published' : 'Draft'}
                </button>
                <button
                  type="button"
                  onClick={() => void deleteExperience(exp.id)}
                  aria-label="Delete experience"
                  className="text-red-300 hover:text-red-200"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
