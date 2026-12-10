import React, { useState, useEffect, useRef } from 'react';
import {
  Upload, Trash2, Image as ImageIcon, AlertCircle, Star,
  Plus, Link as LinkIcon, Calendar
} from 'lucide-react';
import FormModal from './FormModal';
import { compressImageFile } from './EventFormModal';
import { normalizeImageUrl } from '../../services/galleryService';

const EMPTY_MILESTONE = {
  year: '',
  title: '',
  subtitle: '',
  description: '',
  cover_image: '',
  sort_order: '',
  is_visible: true
};

export default function MilestoneFormModal({
  open,
  onClose,
  onSave,
  milestone = null,
  initialTab = 'details'
}) {
  const [activeTab, setActiveTab] = useState('details');
  const [form, setForm] = useState(EMPTY_MILESTONE);
  const [photos, setPhotos] = useState([]);
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [coverUrlInput, setCoverUrlInput] = useState('');
  const [processingCover, setProcessingCover] = useState(false);
  const [processingPhotos, setProcessingPhotos] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const coverInputRef = useRef(null);
  const albumInputRef = useRef(null);
  const isEditMode = Boolean(milestone && milestone.id);

  useEffect(() => {
    if (!open) return;
    setError('');
    setSaving(false);
    setProcessingCover(false);
    setProcessingPhotos(false);
    setPhotoUrlInput('');
    setActiveTab(initialTab === 'photos' ? 'photos' : 'details');

    if (milestone) {
      const normalizedCover = normalizeImageUrl(milestone.cover_image || '');
      const normalizedPhotos = Array.isArray(milestone.photos)
        ? milestone.photos
            .map((p, i) => ({
              id: p.id || Date.now() + i,
              image_url: normalizeImageUrl(p.image_url || p.url || ''),
              caption: p.caption || ''
            }))
            .filter((p) => p.image_url)
        : [];
      setForm({
        year: milestone.year || '',
        title: milestone.title || '',
        subtitle: milestone.subtitle || '',
        description: milestone.description || '',
        cover_image: normalizedCover,
        sort_order: milestone.sort_order ? String(milestone.sort_order) : '',
        is_visible: milestone.is_visible !== false
      });
      setCoverUrlInput(normalizedCover);
      setPhotos(normalizedPhotos);
    } else {
      setForm(EMPTY_MILESTONE);
      setCoverUrlInput('');
      setPhotos([]);
    }
  }, [open, milestone, initialTab]);

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setProcessingCover(true);
    setError('');
    try {
      const compressed = await compressImageFile(file, 1400, 0.84);
      if (compressed?.url) {
        setForm((prev) => ({ ...prev, cover_image: compressed.url }));
        setCoverUrlInput(compressed.url);
        setPhotos((prev) => {
          if (prev.length === 0) {
            return [{ id: Date.now(), image_url: compressed.url, caption: form.title || 'Cover Photo' }];
          }
          return prev;
        });
      } else {
        setError('Could not process selected cover image.');
      }
    } catch (err) {
      setError('Failed to process cover image: ' + (err.message || 'Unknown error'));
    } finally {
      setProcessingCover(false);
    }
  };

  const handleAlbumFilesUpload = async (e) => {
    const files = Array.from(e.target.files || []).filter(Boolean);
    e.target.value = '';
    if (files.length === 0) return;

    setProcessingPhotos(true);
    setError('');
    try {
      const added = [];
      for (let i = 0; i < files.length; i++) {
        const compressed = await compressImageFile(files[i], 1400, 0.82);
        if (compressed?.url) {
          added.push({
            id: Date.now() + i + Math.floor(Math.random() * 1000),
            image_url: compressed.url,
            caption: ''
          });
        }
      }
      if (added.length > 0) {
        setPhotos((prev) => {
          const next = [...prev, ...added];
          if (!form.cover_image && next[0]?.image_url) {
            setForm((f) => ({ ...f, cover_image: next[0].image_url }));
            setCoverUrlInput(next[0].image_url);
          }
          return next;
        });
      }
    } catch (err) {
      setError('Failed to add album photos: ' + (err.message || 'Unknown error'));
    } finally {
      setProcessingPhotos(false);
    }
  };

  const handleAddPhotoByUrl = () => {
    const clean = normalizeImageUrl(photoUrlInput);
    if (!clean) return;
    setPhotos((prev) => {
      const next = [...prev, { id: Date.now(), image_url: clean, caption: '' }];
      if (!form.cover_image) {
        setForm((f) => ({ ...f, cover_image: clean }));
        setCoverUrlInput(clean);
      }
      return next;
    });
    setPhotoUrlInput('');
  };

  const handleSetCover = (photoUrl) => {
    setForm((prev) => ({ ...prev, cover_image: photoUrl }));
    setCoverUrlInput(photoUrl);
  };

  const handleUpdateCaption = (photoId, caption) => {
    setPhotos((prev) => prev.map((p) => (String(p.id) === String(photoId) ? { ...p, caption } : p)));
  };

  const handleRemovePhoto = (photoId) => {
    setPhotos((prev) => {
      const target = prev.find((p) => String(p.id) === String(photoId));
      const next = prev.filter((p) => String(p.id) !== String(photoId));
      if (target && form.cover_image === target.image_url) {
        const fallback = next[0]?.image_url || '';
        setForm((f) => ({ ...f, cover_image: fallback }));
        setCoverUrlInput(fallback);
      }
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanYear = form.year.trim();
    const cleanTitle = form.title.trim();

    if (!cleanYear || !cleanTitle) {
      setActiveTab('details');
      setError('Both Year and Milestone Title are required.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const finalCover = normalizeImageUrl(form.cover_image || coverUrlInput || photos[0]?.image_url || '');
      const finalPhotos = photos.length > 0
        ? photos
        : finalCover
        ? [{ id: Date.now(), image_url: finalCover, caption: cleanTitle }]
        : [];

      await onSave({
        year: cleanYear,
        title: cleanTitle,
        subtitle: form.subtitle.trim(),
        description: form.description.trim(),
        cover_image: finalCover,
        photos: finalPhotos,
        sort_order: form.sort_order ? Number(form.sort_order) : undefined,
        is_visible: form.is_visible
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save milestone.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormModal
      open={open}
      onClose={onClose}
      title={isEditMode ? `Edit Milestone: ${milestone.year}` : 'Add Heritage Milestone'}
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5 font-body">
        {/* Tabs: Details & Album Photos */}
        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('details')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-headline font-bold transition-all cursor-pointer ${
              activeTab === 'details'
                ? 'bg-gradient-to-r from-brandBlue to-brandSky text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Details & Cover</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('photos')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-headline font-bold transition-all cursor-pointer ${
              activeTab === 'photos'
                ? 'bg-gradient-to-r from-brandBlue to-brandSky text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Album Photos ({photos.length})</span>
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/60 text-red-600 dark:text-red-300 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {activeTab === 'details' ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Year *
                </label>
                <input
                  type="text"
                  value={form.year}
                  onChange={(e) => setForm((p) => ({ ...p, year: e.target.value }))}
                  placeholder="e.g. 2022"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brandSky/40"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Milestone Title *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g. Cosmetic Centre Expansion"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brandSky/40"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Location / Chapter Subtitle
                </label>
                <input
                  type="text"
                  value={form.subtitle}
                  onChange={(e) => setForm((p) => ({ ...p, subtitle: e.target.value }))}
                  placeholder="e.g. Laser Skin, Hair & Aesthetics"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brandSky/40"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Display Order
                </label>
                <input
                  type="number"
                  min="1"
                  value={form.sort_order}
                  onChange={(e) => setForm((p) => ({ ...p, sort_order: e.target.value }))}
                  placeholder="Auto"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brandSky/40"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Narrative Description
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Describe this expansion chapter cleanly in British English (Centre/Centres)..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brandSky/40"
              />
            </div>

            {/* Cover Image Upload & Preview */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Cover Thumbnail / Primary Photo
              </label>
              <div className="flex flex-col sm:flex-row gap-3 items-start">
                <div className="w-36 h-24 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0 flex items-center justify-center">
                  {form.cover_image ? (
                    <img
                      src={normalizeImageUrl(form.cover_image)}
                      alt="Cover preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-6 h-6 text-slate-400" />
                  )}
                </div>

                <div className="flex-1 space-y-2 w-full">
                  <div className="flex flex-wrap gap-2">
                    <input
                      ref={coverInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleCoverUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={processingCover}
                      onClick={() => coverInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brandBlue/10 hover:bg-brandBlue/15 text-brandBlue dark:text-brandSky text-xs font-bold cursor-pointer transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{processingCover ? 'Compressing...' : 'Upload Image'}</span>
                    </button>
                  </div>

                  <div className="relative">
                    <LinkIcon className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={coverUrlInput}
                      onChange={(e) => {
                        setCoverUrlInput(e.target.value);
                        setForm((p) => ({ ...p, cover_image: e.target.value }));
                      }}
                      placeholder="/images/equipments/..."
                      className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Visibility Switch */}
            <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_visible}
                onChange={(e) => setForm((p) => ({ ...p, is_visible: e.target.checked }))}
                className="w-4 h-4 rounded text-brandBlue focus:ring-brandSky"
              />
              <div>
                <span className="text-xs font-bold text-slate-800 dark:text-white block">
                  Visible on Public Milestones & Legacy Page
                </span>
                <span className="text-[11px] text-slate-400 block">
                  Uncheck to save as hidden draft in Admin without displaying publicly
                </span>
              </div>
            </label>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Multi-Photo Upload Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl border-2 border-dashed border-sky-200 dark:border-slate-700 bg-sky-50/50 dark:bg-slate-900/40">
              <div>
                <p className="text-xs font-bold text-slate-800 dark:text-white">
                  Milestone Gallery Slideshow Photos
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Upload multiple photos from your device or paste an image URL below
                </p>
              </div>
              <div>
                <input
                  ref={albumInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleAlbumFilesUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={processingPhotos}
                  onClick={() => albumInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-brandBlue to-brandSky text-white text-xs font-bold shadow-sm hover:shadow-md cursor-pointer transition-all"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{processingPhotos ? 'Adding Photos...' : 'Upload Photos'}</span>
                </button>
              </div>
            </div>

            {/* Add Photo URL */}
            <div className="flex gap-2">
              <input
                type="text"
                value={photoUrlInput}
                onChange={(e) => setPhotoUrlInput(e.target.value)}
                placeholder="Paste image path (/images/... or https://...)"
                className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-white"
              />
              <button
                type="button"
                onClick={handleAddPhotoByUrl}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-slate-800 dark:bg-slate-700 text-white text-xs font-bold hover:bg-slate-700 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add URL</span>
              </button>
            </div>

            {/* Photo Grid */}
            {photos.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">
                No gallery photos yet. Upload images above to power the milestone carousel &amp; lightbox.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[340px] overflow-y-auto pr-1">
                {photos.map((photo) => {
                  const isCover = form.cover_image === photo.image_url;
                  return (
                    <div
                      key={photo.id}
                      className={`p-2.5 rounded-xl border bg-white dark:bg-slate-900 space-y-2 ${
                        isCover
                          ? 'border-brandSky ring-1 ring-brandSky/40'
                          : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="aspect-[16/9] rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 relative">
                        <img
                          src={photo.image_url}
                          alt={photo.caption || 'Milestone photo'}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-1.5 right-1.5 flex gap-1">
                          <button
                            type="button"
                            onClick={() => handleSetCover(photo.image_url)}
                            title={isCover ? 'Primary Cover Photo' : 'Set as Cover Photo'}
                            className={`p-1.5 rounded-lg text-[10px] font-bold shadow-xs cursor-pointer transition-colors ${
                              isCover
                                ? 'bg-amber-400 text-slate-950'
                                : 'bg-slate-900/75 text-white hover:bg-brandBlue'
                            }`}
                          >
                            <Star className="w-3.5 h-3.5 fill-current" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemovePhoto(photo.id)}
                            title="Remove Photo"
                            className="p-1.5 rounded-lg bg-red-600/85 hover:bg-red-600 text-white shadow-xs cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <input
                        type="text"
                        value={photo.caption || ''}
                        onChange={(e) => handleUpdateCaption(photo.id, e.target.value)}
                        placeholder="Optional photo caption..."
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-700 dark:text-slate-300"
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || processingCover || processingPhotos}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brandBlue to-brandSky text-white text-xs font-headline font-bold uppercase tracking-wider shadow-md hover:shadow-lg disabled:opacity-50 cursor-pointer"
          >
            {saving ? 'Saving...' : isEditMode ? 'Update Milestone' : 'Save Milestone'}
          </button>
        </div>
      </form>
    </FormModal>
  );
}
