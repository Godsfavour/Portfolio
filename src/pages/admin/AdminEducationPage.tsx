import { Plus, Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { formatDisplayDate, generateLocalId } from '../../lib/utils';
import type { Education } from '../../types/portfolio';

export function AdminEducationPage() {
  const { data, upsertEducation, deleteEducation } = usePortfolio();
  const [institution, setInstitution] = useState('');
  const [qualification, setQualification] = useState('');
  const [fieldOfStudy, setFieldOfStudy] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [description, setDescription] = useState('');

  useDocumentMeta({
    title: 'Education CMS — Godsfavour Innocent',
    description: 'Manage verified education, training, and certification entries.',
    path: '/admin/education',
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!institution.trim() || !qualification.trim()) return;
    const item: Education = {
      id: generateLocalId('edu'),
      institution: institution.trim(),
      qualification: qualification.trim(),
      field_of_study: fieldOfStudy.trim(),
      start_date: startDate || null,
      end_date: endDate || null,
      description: description.trim(),
      is_published: true,
    };
    await upsertEducation(item);
    setInstitution('');
    setQualification('');
    setFieldOfStudy('');
    setStartDate('');
    setEndDate('');
    setDescription('');
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-white/10 pb-6">
        <p className="font-mono text-xs text-[#FFC766]">Education &amp; Certifications</p>
        <h1 className="mt-2 font-editorial text-3xl font-semibold text-white">
          Education ({data.education.length})
        </h1>
        <p className="mt-1 text-xs text-[#A9B8CC]">
          Add verified academic credentials, training programmes, or certifications.
        </p>
      </div>

      <form
        onSubmit={(e) => void handleAdd(e)}
        className="grid gap-4 border border-white/12 bg-[#061425] p-6 sm:grid-cols-2"
      >
        <div>
          <label className="block text-xs text-[#A9B8CC]">Institution *</label>
          <input
            type="text"
            required
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-[#A9B8CC]">Qualification / Certificate *</label>
          <input
            type="text"
            required
            value={qualification}
            onChange={(e) => setQualification(e.target.value)}
            className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-[#A9B8CC]">Field of Study</label>
          <input
            type="text"
            value={fieldOfStudy}
            onChange={(e) => setFieldOfStudy(e.target.value)}
            className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-[#A9B8CC]">Start</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3 py-2.5 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-[#A9B8CC]">End</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3 py-2.5 text-xs text-white"
            />
          </div>
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs text-[#A9B8CC]">Description</label>
          <textarea
            rows={2}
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
            <span>Add Education Record</span>
          </button>
        </div>
      </form>

      {data.education.length === 0 ? (
        <p className="border border-white/10 bg-[#061425] p-6 text-xs text-[#A9B8CC]">
          No education or training records added yet.
        </p>
      ) : (
        <div className="divide-y divide-white/10 border border-white/10 bg-[#061425]">
          {data.education.map((edu) => (
            <div key={edu.id} className="flex flex-wrap items-start justify-between gap-4 p-5">
              <div>
                <p className="font-medium text-white">
                  {edu.qualification}
                  {edu.field_of_study ? ` — ${edu.field_of_study}` : ''}
                </p>
                <p className="mt-1 text-xs text-[#A9B8CC]">{edu.institution}</p>
                {edu.start_date || edu.end_date ? (
                  <p className="mt-1 font-mono text-xs text-[#FFC766]">
                    {[formatDisplayDate(edu.start_date), formatDisplayDate(edu.end_date)]
                      .filter(Boolean)
                      .join(' — ')}
                  </p>
                ) : null}
              </div>
              <div className="flex items-center gap-3 text-xs">
                <button
                  type="button"
                  onClick={() =>
                    void upsertEducation({ ...edu, is_published: !edu.is_published })
                  }
                  className="border border-white/15 px-3 py-1 text-[#A9B8CC] hover:text-white"
                >
                  {edu.is_published ? 'Published' : 'Draft'}
                </button>
                <button
                  type="button"
                  onClick={() => void deleteEducation(edu.id)}
                  aria-label="Delete education entry"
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
