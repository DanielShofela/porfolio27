import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { uploadToCloudinarySigned } from '../../lib/cloudinaryClient';
import { saveMediaAsset } from '../../lib/firestoreService';
import type {
  CategoryItem,
  GalleryItem,
  PortfolioProject,
  ProjectLayoutFormat,
  ProjectStatus,
  VideoItem,
} from '../../types';
import {
  sanitizeId,
  slugify,
  validateProjectDraft,
} from '../../utils/portfolioLogic';

interface Props {
  initialProject: PortfolioProject | null;
  isNew: boolean;
  categories: CategoryItem[];
  cloudinaryConfigured: boolean;
  onSave: (project: PortfolioProject, isNew: boolean) => Promise<void>;
  onClose: () => void;
  onNotify: (msg: string, type: 'success' | 'error') => void;
}

const EMPTY_PROJECT: PortfolioProject = {
  id: '',
  title: '',
  slug: '',
  category: 'graphic-design',
  year: String(new Date().getFullYear()),
  client: '',
  shortDescription: '',
  projectContext: '',
  creativeChallenge: '',
  creativeDirection: '',
  myContribution: '',
  creativeProcess: '',
  deliverables: [],
  coverImage: '',
  coverAlt: '',
  layoutFormat: 'square',
  accentColor: '#2E5BFF',
  isPlaceholder: false,
  gallery: [],
  videos: [],
  featured: false,
  sortOrder: 1,
  status: 'Draft',
};

export const ProjectEditorModal: React.FC<Props> = ({
  initialProject,
  isNew,
  categories,
  cloudinaryConfigured,
  onSave,
  onClose,
  onNotify,
}) => {
  const [form, setForm] = useState<PortfolioProject>(
    initialProject || { ...EMPTY_PROJECT, category: categories[0]?.slug || 'graphic-design' }
  );
  const [deliverablesText, setDeliverablesText] = useState(
    (initialProject?.deliverables || []).join('\n')
  );
  const [saving, setSaving] = useState(false);
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [errors, setErrors] = useState<string[]>([]);

  // Gallery add state
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [newGalleryAlt, setNewGalleryAlt] = useState('');
  const [newGalleryCaption, setNewGalleryCaption] = useState('');

  // Video add state
  const [newVideoTitle, setNewVideoTitle] = useState('');
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [newVideoThumb, setNewVideoThumb] = useState('');

  const updateField = <K extends keyof PortfolioProject>(
    key: K,
    val: PortfolioProject[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleUploadFile = async (
    file: File,
    target: 'cover' | 'gallery'
  ) => {
    if (!cloudinaryConfigured) {
      onNotify(
        'Cloudinary is not configured yet. Paste a direct image URL instead.',
        'error'
      );
      return;
    }
    setUploadPct(0);
    try {
      const result = await uploadToCloudinarySigned(file, (pct) => setUploadPct(pct));
      await saveMediaAsset({
        id: sanitizeId(`asset-${Date.now()}`),
        url: result.url,
        thumbnailUrl: result.thumbnailUrl,
        publicId: result.publicId,
        resourceType: result.resourceType,
        alt: form.title || file.name,
        title: file.name,
        source: 'cloudinary',
        width: result.width,
        height: result.height,
      });

      if (target === 'cover') {
        updateField('coverImage', result.url);
        if (!form.coverAlt) updateField('coverAlt', form.title || file.name);
        updateField('isPlaceholder', false);
      } else {
        const entry: GalleryItem = {
          id: `g-${Date.now()}`,
          url: result.url,
          alt: newGalleryAlt || form.title || file.name,
          caption: newGalleryCaption,
        };
        updateField('gallery', [...form.gallery, entry]);
        setNewGalleryAlt('');
        setNewGalleryCaption('');
      }
      onNotify('Media uploaded successfully.', 'success');
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Upload failed.',
        'error'
      );
    } finally {
      setUploadPct(null);
    }
  };

  const handleAddGalleryItem = () => {
    if (!newGalleryUrl.trim()) return;
    const entry: GalleryItem = {
      id: `g-${Date.now()}`,
      url: newGalleryUrl.trim(),
      alt: newGalleryAlt.trim() || form.title || 'Project visual',
      caption: newGalleryCaption.trim(),
    };
    updateField('gallery', [...form.gallery, entry]);
    setNewGalleryUrl('');
    setNewGalleryAlt('');
    setNewGalleryCaption('');
  };

  const moveGallery = (index: number, dir: -1 | 1) => {
    const next = [...form.gallery];
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= next.length) return;
    [next[index], next[targetIdx]] = [next[targetIdx], next[index]];
    updateField('gallery', next);
  };

  const handleAddVideo = () => {
    if (!newVideoUrl.trim() || !newVideoTitle.trim()) return;
    const entry: VideoItem = {
      id: `v-${Date.now()}`,
      title: newVideoTitle.trim(),
      url: newVideoUrl.trim(),
      thumbnailUrl: newVideoThumb.trim(),
    };
    updateField('videos', [...form.videos, entry]);
    setNewVideoTitle('');
    setNewVideoUrl('');
    setNewVideoThumb('');
  };

  const handleSubmit = async (targetStatus?: ProjectStatus) => {
    const finalStatus = targetStatus || form.status;
    const slug = (form.slug.trim() || slugify(form.title)).slice(0, 120);
    const id = form.id || sanitizeId(slug || `project-${Date.now()}`);
    const deliverables = deliverablesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 20);

    const validation = validateProjectDraft({
      title: form.title,
      slug,
      category: form.category,
      year: form.year,
      coverImage: form.coverImage,
      status: finalStatus,
    });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors([]);
    setSaving(true);
    try {
      await onSave(
        {
          ...form,
          id,
          slug,
          status: finalStatus,
          deliverables,
        },
        isNew
      );
      onClose();
    } catch (err) {
      setErrors([
        err instanceof Error ? err.message : 'Failed to save project.',
      ]);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isNew ? 'Create project' : `Edit ${form.title}`}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center overflow-y-auto p-4 md:p-8"
    >
      <div className="w-full max-w-4xl bg-[#0B1224] border border-white/15 my-4">
        {/* Header */}
        <div className="sticky top-0 z-20 bg-[#0B1224] border-b border-white/10 px-6 py-4 flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-bold text-white">
            {isNew ? 'New Project' : `Edit: ${form.title || 'Untitled'}`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project editor"
            className="w-9 h-9 border border-white/15 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-8">
          {errors.length > 0 && (
            <div className="p-4 border border-[#FF4D4D]/50 bg-[#FF4D4D]/10 text-sm text-red-200 space-y-1">
              {errors.map((e) => (
                <p key={e}>{e}</p>
              ))}
            </div>
          )}

          {uploadPct !== null && (
            <div className="p-3 border border-[#2E5BFF]/50 bg-[#2E5BFF]/10">
              <div className="flex justify-between text-xs text-white mb-1.5">
                <span>Uploading to Cloudinary...</span>
                <span className="tabular-nums">{uploadPct}%</span>
              </div>
              <div className="h-1.5 bg-white/10 w-full">
                <div
                  className="h-full bg-[#2E5BFF] transition-all"
                  style={{ width: `${uploadPct}%` }}
                />
              </div>
            </div>
          )}

          {/* Core Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs text-slate-300 mb-1.5">Title *</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => {
                  const val = e.target.value;
                  updateField('title', val);
                  if (isNew && !form.slug) {
                    updateField('slug', slugify(val));
                  }
                }}
                className="w-full px-3.5 py-2.5 bg-[#06070B] border border-white/15 text-white text-sm"
                placeholder="Project title"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1.5">Slug *</label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => updateField('slug', e.target.value.toLowerCase())}
                className="w-full px-3.5 py-2.5 bg-[#06070B] border border-white/15 text-white text-sm"
                placeholder="project-slug"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1.5">Category *</label>
              <select
                value={form.category}
                onChange={(e) => updateField('category', e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#06070B] border border-white/15 text-white text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Year *</label>
                <input
                  type="text"
                  value={form.year}
                  onChange={(e) => updateField('year', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#06070B] border border-white/15 text-white text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Sort Order</label>
                <input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => updateField('sortOrder', Number(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 bg-[#06070B] border border-white/15 text-white text-sm tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1.5">Client</label>
              <input
                type="text"
                value={form.client}
                onChange={(e) => updateField('client', e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#06070B] border border-white/15 text-white text-sm"
                placeholder="Client or self-initiated"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Layout Format</label>
                <select
                  value={form.layoutFormat}
                  onChange={(e) =>
                    updateField('layoutFormat', e.target.value as ProjectLayoutFormat)
                  }
                  className="w-full px-3.5 py-2.5 bg-[#06070B] border border-white/15 text-white text-sm"
                >
                  <option value="featured">Featured</option>
                  <option value="tall">Tall Poster</option>
                  <option value="wide">Wide Banner</option>
                  <option value="square">Square Artwork</option>
                  <option value="compact">Compact</option>
                  <option value="full">Full Width</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Accent Hex</label>
                <input
                  type="text"
                  value={form.accentColor}
                  onChange={(e) => updateField('accentColor', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#06070B] border border-white/15 text-white text-sm"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 text-sm text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => updateField('featured', e.target.checked)}
              />
              <span>Featured in Hero collage</span>
            </label>

            <label className="inline-flex items-center gap-2 text-sm text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPlaceholder}
                onChange={(e) => updateField('isPlaceholder', e.target.checked)}
              />
              <span>Mark as placeholder entry</span>
            </label>
          </div>

          {/* Cover Image */}
          <div className="pt-6 border-t border-white/10 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display text-lg font-bold text-white">Cover Image</h3>
              {cloudinaryConfigured && (
                <label className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#2E5BFF] hover:bg-[#4D74FF] text-white text-xs font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload to Cloudinary</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleUploadFile(f, 'cover');
                    }}
                  />
                </label>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="url"
                value={form.coverImage}
                onChange={(e) => updateField('coverImage', e.target.value)}
                placeholder="https://... or /src/assets/images/..."
                className="w-full px-3.5 py-2.5 bg-[#06070B] border border-white/15 text-white text-sm"
              />
              <input
                type="text"
                value={form.coverAlt}
                onChange={(e) => updateField('coverAlt', e.target.value)}
                placeholder="Cover image alt text"
                className="w-full px-3.5 py-2.5 bg-[#06070B] border border-white/15 text-white text-sm"
              />
            </div>

            {form.coverImage && (
              <div className="w-48 h-32 border border-white/15 overflow-hidden bg-[#06070B]">
                <img
                  src={form.coverImage}
                  alt={form.coverAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>

          {/* Case Study Copy */}
          <div className="pt-6 border-t border-white/10 space-y-5">
            <h3 className="font-display text-lg font-bold text-white">
              Case Study Narrative
            </h3>
            <TextareaField
              label="Short Description"
              value={form.shortDescription}
              onChange={(v) => updateField('shortDescription', v)}
              rows={2}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <TextareaField
                label="Project Context"
                value={form.projectContext}
                onChange={(v) => updateField('projectContext', v)}
              />
              <TextareaField
                label="Creative Challenge"
                value={form.creativeChallenge}
                onChange={(v) => updateField('creativeChallenge', v)}
              />
              <TextareaField
                label="Design Direction"
                value={form.creativeDirection}
                onChange={(v) => updateField('creativeDirection', v)}
              />
              <TextareaField
                label="My Contribution"
                value={form.myContribution}
                onChange={(v) => updateField('myContribution', v)}
              />
              <TextareaField
                label="Creative Process"
                value={form.creativeProcess}
                onChange={(v) => updateField('creativeProcess', v)}
              />
              <TextareaField
                label="Deliverables (one per line)"
                value={deliverablesText}
                onChange={setDeliverablesText}
              />
            </div>
          </div>

          {/* Gallery Organizer */}
          <div className="pt-6 border-t border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">
                Image Gallery ({form.gallery.length})
              </h3>
              {cloudinaryConfigured && (
                <label className="inline-flex items-center gap-2 px-3 py-1.5 border border-white/20 text-white text-xs cursor-pointer hover:border-[#2E5BFF]">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Slide</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleUploadFile(f, 'gallery');
                    }}
                  />
                </label>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="url"
                value={newGalleryUrl}
                onChange={(e) => setNewGalleryUrl(e.target.value)}
                placeholder="Image URL"
                className="px-3 py-2 bg-[#06070B] border border-white/15 text-white text-sm"
              />
              <input
                type="text"
                value={newGalleryAlt}
                onChange={(e) => setNewGalleryAlt(e.target.value)}
                placeholder="Alt text"
                className="px-3 py-2 bg-[#06070B] border border-white/15 text-white text-sm"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newGalleryCaption}
                  onChange={(e) => setNewGalleryCaption(e.target.value)}
                  placeholder="Caption"
                  className="flex-1 min-w-0 px-3 py-2 bg-[#06070B] border border-white/15 text-white text-sm"
                />
                <button
                  type="button"
                  onClick={handleAddGalleryItem}
                  className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white text-xs shrink-0 cursor-pointer"
                  aria-label="Add gallery image"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {form.gallery.length > 0 && (
              <div className="space-y-2">
                {form.gallery.map((item, idx) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 p-2.5 border border-white/10 bg-[#06070B]"
                  >
                    <img
                      src={item.url}
                      alt={item.alt}
                      referrerPolicy="no-referrer"
                      className="w-16 h-12 object-cover shrink-0 bg-[#0B1224]"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-white truncate">{item.caption || item.alt}</p>
                      <p className="text-[11px] text-slate-500 truncate">{item.url}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => moveGallery(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move slide up"
                      className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveGallery(idx, 1)}
                      disabled={idx === form.gallery.length - 1}
                      aria-label="Move slide down"
                      className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          'gallery',
                          form.gallery.filter((g) => g.id !== item.id)
                        )
                      }
                      aria-label="Remove slide"
                      className="p-1.5 text-[#FF6B57] hover:text-[#FF4D4D] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Videos */}
          <div className="pt-6 border-t border-white/10 space-y-4">
            <h3 className="font-display text-lg font-bold text-white">
              Videos ({form.videos.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                value={newVideoTitle}
                onChange={(e) => setNewVideoTitle(e.target.value)}
                placeholder="Video title"
                className="px-3 py-2 bg-[#06070B] border border-white/15 text-white text-sm"
              />
              <input
                type="url"
                value={newVideoUrl}
                onChange={(e) => setNewVideoUrl(e.target.value)}
                placeholder="YouTube, Vimeo, or MP4 URL"
                className="px-3 py-2 bg-[#06070B] border border-white/15 text-white text-sm"
              />
              <div className="flex gap-2">
                <input
                  type="url"
                  value={newVideoThumb}
                  onChange={(e) => setNewVideoThumb(e.target.value)}
                  placeholder="Thumbnail URL (optional)"
                  className="flex-1 min-w-0 px-3 py-2 bg-[#06070B] border border-white/15 text-white text-sm"
                />
                <button
                  type="button"
                  onClick={handleAddVideo}
                  aria-label="Add video"
                  className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white text-xs shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {form.videos.length > 0 && (
              <div className="space-y-2">
                {form.videos.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between gap-3 p-3 border border-white/10 bg-[#06070B]"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-white truncate">{v.title}</p>
                      <p className="text-[11px] text-slate-400 truncate">{v.url}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          'videos',
                          form.videos.filter((x) => x.id !== v.id)
                        )
                      }
                      aria-label={`Remove video ${v.title}`}
                      className="p-1.5 text-[#FF6B57] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="sticky bottom-0 z-20 bg-[#0B1224] border-t border-white/10 px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs text-slate-300 hover:text-white cursor-pointer"
          >
            Cancel
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSubmit('Draft')}
              className="px-5 py-2.5 border border-white/20 hover:border-white text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save as Draft'}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSubmit('Published')}
              className="px-5 py-2.5 bg-[#2E5BFF] hover:bg-[#4D74FF] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save & Publish'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

function TextareaField({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  rows?: number;
}) {
  return (
    <div>
      <label className="block text-xs text-slate-300 mb-1.5">{label}</label>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2.5 bg-[#06070B] border border-white/15 text-white text-sm resize-y"
      />
    </div>
  );
}
