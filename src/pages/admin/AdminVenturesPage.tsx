import { Plus, Trash2, Upload, X } from 'lucide-react';
import React, { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { uploadPortfolioAsset } from '../../lib/supabase';
import { generateLocalId, slugify } from '../../lib/utils';
import type { Venture } from '../../types/portfolio';

function emptyVenture(order: number): Venture {
  return {
    id: generateLocalId('ven'),
    name: '',
    slug: '',
    description: '',
    industry: '',
    my_role: '',
    status: 'In development',
    website_url: null,
    logo_url: null,
    cover_image: null,
    product_direction: [],
    founded_date: null,
    is_featured: false,
    is_published: false,
    verification_status: 'needs_verification',
    display_order: order,
  };
}

export function AdminVenturesPage() {
  const { data, upsertVenture, deleteVenture } = usePortfolio();
  const [editing, setEditing] = useState<Venture | null>(null);
  const [directionText, setDirectionText] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useDocumentMeta({
    title: 'Ventures CMS — Godsfavour Innocent',
    description: 'Manage ventures and entrepreneurial initiatives.',
    path: '/admin/ventures',
  });

  const openEditor = (v: Venture) => {
    setEditing({ ...v });
    setDirectionText(v.product_direction.join('\n'));
    setMessage(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    const record: Venture = {
      ...editing,
      name: editing.name.trim(),
      slug: editing.slug.trim() || slugify(editing.name),
      website_url: editing.website_url?.trim() || null,
      founded_date: editing.founded_date?.trim() || null,
      product_direction: directionText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    await upsertVenture(record);
    setEditing(record);
    setMessage('Venture saved.');
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploading(true);
    try {
      const { url } = await uploadPortfolioAsset(file, 'ventures', 'image');
      setEditing({ ...editing, logo_url: url });
      setMessage('Logo uploaded. Save changes to apply.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Logo upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <p className="font-mono text-xs text-[#FFC766]">Entrepreneurship</p>
          <h1 className="mt-2 font-editorial text-3xl font-semibold text-white">
            Ventures ({data.ventures.length})
          </h1>
        </div>
        <button
          type="button"
          onClick={() => openEditor(emptyVenture(data.ventures.length + 1))}
          className="inline-flex items-center gap-2 bg-[#FFA619] px-5 py-2.5 text-xs font-semibold text-[#040F1C] hover:bg-[#FFC766]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Venture</span>
        </button>
      </div>

      {editing ? (
        <form
          onSubmit={(e) => void handleSave(e)}
          className="space-y-5 border border-[#FFA619]/35 bg-[#061425] p-6 sm:p-8"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h2 className="font-editorial text-2xl font-semibold text-white">
              {editing.name || 'New Venture'}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              aria-label="Close venture editor"
              className="inline-flex h-9 w-9 items-center justify-center border border-white/15 text-[#A9B8CC] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-[#A9B8CC]">Venture Name *</label>
              <input
                type="text"
                required
                value={editing.name}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    name: e.target.value,
                    slug: editing.slug || slugify(e.target.value),
                  })
                }
                className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A9B8CC]">Industry</label>
              <input
                type="text"
                value={editing.industry}
                onChange={(e) => setEditing({ ...editing, industry: e.target.value })}
                className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A9B8CC]">My Role</label>
              <input
                type="text"
                value={editing.my_role}
                onChange={(e) => setEditing({ ...editing, my_role: e.target.value })}
                className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A9B8CC]">Current Status</label>
              <input
                type="text"
                value={editing.status}
                onChange={(e) => setEditing({ ...editing, status: e.target.value })}
                className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A9B8CC]">Verified Website URL</label>
              <input
                type="url"
                value={editing.website_url || ''}
                onChange={(e) => setEditing({ ...editing, website_url: e.target.value || null })}
                placeholder="https://..."
                className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2.5 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A9B8CC]">
                Verified Founding Date (Optional, YYYY-MM-DD)
              </label>
              <input
                type="date"
                value={editing.founded_date || ''}
                onChange={(e) => setEditing({ ...editing, founded_date: e.target.value || null })}
                className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2.5 text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#A9B8CC]">Description</label>
            <textarea
              rows={3}
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-[#A9B8CC]">
                Key Product Direction (one per line)
              </label>
              <textarea
                rows={4}
                value={directionText}
                onChange={(e) => setDirectionText(e.target.value)}
                className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2.5 text-xs text-white"
              />
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-[#A9B8CC]">Display Order</label>
                <input
                  type="number"
                  value={editing.display_order}
                  onChange={(e) =>
                    setEditing({ ...editing, display_order: Number(e.target.value) || 0 })
                  }
                  className="mt-1.5 w-full border border-white/15 bg-[#040F1C] px-3.5 py-2 font-mono text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A9B8CC]">Venture Logo</label>
                <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 border border-dashed border-white/25 bg-[#040F1C] px-3 py-2.5 text-xs text-[#FFC766] hover:border-[#FFA619]">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{uploading ? 'Uploading...' : 'Upload Logo Image'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={(e) => void handleLogoUpload(e)}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-6 border-t border-white/10 pt-4 text-xs text-white">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={editing.is_published}
                onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
                className="accent-[#FFA619]"
              />
              <span>Publish publicly</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={editing.is_featured}
                onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })}
                className="accent-[#FFA619]"
              />
              <span>Feature on Homepage</span>
            </label>
          </div>

          {message ? <p className="text-xs text-[#FFC766]">{message}</p> : null}

          <div className="flex items-center justify-between">
            <button
              type="submit"
              className="bg-[#FFA619] px-6 py-2.5 text-xs font-semibold text-[#040F1C] hover:bg-[#FFC766]"
            >
              Save Venture
            </button>
            <button
              type="button"
              onClick={async () => {
                await deleteVenture(editing.id);
                setEditing(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs text-red-300 hover:text-red-200"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Delete</span>
            </button>
          </div>
        </form>
      ) : null}

      <div className="divide-y divide-white/10 border border-white/10 bg-[#061425]">
        {data.ventures.map((v) => (
          <div
            key={v.id}
            className="flex flex-wrap items-center justify-between gap-4 p-5 hover:bg-white/[0.02]"
          >
            <div>
              <p className="font-editorial text-xl font-semibold text-white">{v.name}</p>
              <p className="mt-1 text-xs text-[#A9B8CC]">
                {v.industry} · {v.my_role} · {v.is_published ? 'Published' : 'Draft'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => openEditor(v)}
              className="border border-white/15 px-3.5 py-1.5 text-xs text-white hover:border-[#FFA619] hover:text-[#FFC766]"
            >
              Edit
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
