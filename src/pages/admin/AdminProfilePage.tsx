import { FileText, Upload } from 'lucide-react';
import React, { useState } from 'react';
import { PortraitFrame } from '../../components/ui/EditorialVisual';
import { usePortfolio } from '../../context/PortfolioContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { uploadPortfolioAsset } from '../../lib/supabase';

export function AdminProfilePage() {
  const { data, updateProfile } = usePortfolio();
  const [form, setForm] = useState(data.profile);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingCv, setUploadingCv] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useDocumentMeta({
    title: 'Profile & Biography CMS — Godsfavour Innocent',
    description: 'Edit personal biography, positioning copy, portrait photograph, and CV.',
    path: '/admin/profile',
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      await updateProfile(form);
      setNotice('Profile and biography updated across the public portfolio.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setNotice(null);
    try {
      const { url } = await uploadPortfolioAsset(file, 'profile', 'image');
      setForm((prev) => ({ ...prev, profile_image: url }));
      await updateProfile({ profile_image: url });
      setNotice('Portrait photograph uploaded and applied to Hero and About pages.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleCvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCv(true);
    setNotice(null);
    try {
      const { url } = await uploadPortfolioAsset(file, 'cv', 'document');
      setForm((prev) => ({ ...prev, cv_file: url }));
      await updateProfile({ cv_file: url });
      setNotice('CV PDF uploaded and linked on the About page.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'CV upload failed.');
    } finally {
      setUploadingCv(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-white/10 pb-6">
        <p className="font-mono text-xs text-[#FFC766]">Personal Brand</p>
        <h1 className="mt-2 font-editorial text-3xl font-semibold text-white">
          Profile, Portrait &amp; Biography
        </h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Portrait & CV Uploads */}
        <div className="space-y-6 lg:col-span-4">
          <PortraitFrame
            imageUrl={form.profile_image}
            fullName={form.full_name}
            location={form.location}
            className="aspect-[4/5] w-full"
          />

          <label className="flex w-full cursor-pointer items-center justify-center gap-2 border border-[#FFA619]/60 bg-[#FFA619]/10 px-4 py-3 text-xs font-semibold text-[#FFC766] hover:bg-[#FFA619] hover:text-[#040F1C]">
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>{uploadingPhoto ? 'Uploading Portrait...' : 'Upload Professional Photograph'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={(e) => void handlePhotoUpload(e)}
              className="hidden"
            />
          </label>

          {form.profile_image ? (
            <button
              type="button"
              onClick={async () => {
                setForm((p) => ({ ...p, profile_image: null }));
                await updateProfile({ profile_image: null });
              }}
              className="w-full text-center text-xs text-[#A9B8CC] hover:text-red-300"
            >
              Remove current photograph
            </button>
          ) : null}

          <div className="border border-white/10 bg-[#061425] p-5">
            <div className="flex items-center gap-2 text-xs font-medium text-white">
              <FileText className="h-4 w-4 text-[#FFC766]" aria-hidden="true" />
              <span>Downloadable CV (PDF, max 10 MB)</span>
            </div>
            <p className="mt-2 text-xs text-[#A9B8CC]">
              {form.cv_file ? 'A PDF CV is currently attached.' : 'No CV uploaded yet.'}
            </p>
            <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 border border-dashed border-white/20 px-3 py-2.5 text-xs text-white hover:border-[#FFA619]">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{uploadingCv ? 'Uploading CV...' : 'Upload PDF CV'}</span>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => void handleCvUpload(e)}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Right: Editable Fields */}
        <form
          onSubmit={(e) => void handleSave(e)}
          className="space-y-5 border border-white/10 bg-[#061425] p-6 sm:p-8 lg:col-span-8"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-[#A9B8CC]">Full Name</label>
              <input
                type="text"
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A9B8CC]">Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A9B8CC]">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A9B8CC]">WhatsApp / Phone</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#A9B8CC]">Professional Headline</label>
            <input
              type="text"
              value={form.headline}
              onChange={(e) => setForm({ ...form, headline: e.target.value })}
              className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs text-[#A9B8CC]">Homepage Positioning Statement</label>
            <textarea
              rows={2}
              value={form.positioning_statement}
              onChange={(e) => setForm({ ...form, positioning_statement: e.target.value })}
              className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs text-[#A9B8CC]">Editorial Philosophy Copy</label>
            <textarea
              rows={4}
              value={form.philosophy_statement}
              onChange={(e) => setForm({ ...form, philosophy_statement: e.target.value })}
              className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs text-[#A9B8CC]">Full Personal Biography</label>
            <textarea
              rows={6}
              value={form.biography}
              onChange={(e) => setForm({ ...form, biography: e.target.value })}
              placeholder="Write your verified personal biography here when ready..."
              className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2.5 text-sm text-white placeholder:text-white/30"
            />
          </div>

          {notice ? <p className="text-xs text-[#FFC766]">{notice}</p> : null}

          <button
            type="submit"
            disabled={saving}
            className="bg-[#FFA619] px-6 py-3 text-xs font-semibold text-[#040F1C] hover:bg-[#FFC766] disabled:opacity-60"
          >
            {saving ? 'Saving Profile...' : 'Save Profile & Biography'}
          </button>
        </form>
      </div>
    </div>
  );
}
