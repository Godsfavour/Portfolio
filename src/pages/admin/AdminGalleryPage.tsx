import { Trash2, Upload } from 'lucide-react';
import React, { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { uploadPortfolioAsset } from '../../lib/supabase';

export function AdminGalleryPage() {
  const { data, addGalleryItem, deleteGalleryItem } = usePortfolio();
  const [selectedProjectId, setSelectedProjectId] = useState(data.projects[0]?.id || '');
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useDocumentMeta({
    title: 'Project Gallery CMS — Godsfavour Innocent',
    description: 'Upload and organise case study screenshots and media.',
    path: '/admin/gallery',
  });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedProjectId) return;
    setUploading(true);
    setNotice(null);
    try {
      const { url } = await uploadPortfolioAsset(file, 'gallery', 'image');
      const existingCount = data.gallery.filter((g) => g.project_id === selectedProjectId).length;
      await addGalleryItem({
        project_id: selectedProjectId,
        image_url: url,
        caption: caption.trim(),
        display_order: existingCount + 1,
      });
      setCaption('');
      setNotice('Gallery image added to project.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const projectGallery = data.gallery.filter((g) => g.project_id === selectedProjectId);

  return (
    <div className="space-y-8">
      <div className="border-b border-line pb-6">
        <p className="font-mono text-xs text-accent">Visual Media</p>
        <h1 className="mt-2 font-editorial text-3xl font-semibold text-ink">
          Project Galleries ({data.gallery.length})
        </h1>
        <p className="mt-1 text-xs text-muted">
          Upload screenshots (JPG, PNG, WebP, AVIF up to 5 MB) to display in case study lightboxes.
        </p>
      </div>

      <div className="grid gap-4 border border-line bg-surface p-6 sm:grid-cols-3">
        <div>
          <label className="block text-xs text-muted">Select Project</label>
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="mt-1.5 w-full border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink"
          >
            {data.projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-muted">Caption</label>
          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Describe what this screenshot shows"
            className="mt-1.5 w-full border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60"
          />
        </div>
        <div>
          <label className="block text-xs text-muted">Upload Image</label>
          <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 bg-[#FFA619] px-4 py-2.5 text-xs font-semibold text-[#040F1C] hover:bg-[#FFC766]">
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>{uploading ? 'Uploading...' : 'Choose Image'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={(e) => void handleUpload(e)}
              className="hidden"
            />
          </label>
        </div>
        {notice ? <p className="text-xs text-accent sm:col-span-3">{notice}</p> : null}
      </div>

      {projectGallery.length === 0 ? (
        <p className="border border-line bg-surface p-8 text-xs text-muted">
          No gallery screenshots uploaded for this project yet.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projectGallery.map((item) => (
            <div key={item.id} className="border border-line bg-surface">
              <img
                src={item.image_url}
                alt={item.caption || 'Project gallery asset'}
                referrerPolicy="no-referrer"
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="flex items-center justify-between gap-2 p-4">
                <p className="truncate text-xs text-muted">
                  {item.caption || 'No caption'}
                </p>
                <button
                  type="button"
                  onClick={() => void deleteGalleryItem(item.id)}
                  aria-label="Delete image"
                  className="text-red-600 hover:text-red-500 dark:text-red-300 dark:hover:text-red-200"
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
