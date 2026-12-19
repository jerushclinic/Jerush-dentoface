import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Upload, Link as LinkIcon, RefreshCw, Image as ImageIcon, Sparkles } from 'lucide-react';
import FormModal from './FormModal';
import { compressImageFile } from './EventFormModal';
import {
  HOMEPAGE_TREATMENT_CATEGORIES,
  normalizeHomepageCategory
} from '../../data/homepageTreatments';
import { normalizeTreatmentImage } from '../../services/treatmentService';

const EMPTY_FORM = {
  title: '',
  subtitle: '',
  category: 'cosmetic',
  slug: '',
  image: '',
  path: '',
  tag: '',
  is_visible: true
};

export default function HomepageTreatmentModal({
  open,
  onClose,
  onSave,
  card = null,
  defaultCategory = 'cosmetic',
  catalogueTreatments = []
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [selectedBlob, setSelectedBlob] = useState(null);
  const [selectedImageName, setSelectedImageName] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [processingImg, setProcessingImg] = useState(false);
  const [imgBroken, setImgBroken] = useState(false);
  const [saving, setSaving] = useState(false);
  const [localError, setLocalError] = useState('');
  const [pickerValue, setPickerValue] = useState('');
  const fileInputRef = useRef(null);

  const isEditMode = Boolean(card && !card._isPrefillNew);

  useEffect(() => {
    if (!open) return;
    setLocalError('');
    setSelectedBlob(null);
    setSelectedImageName('');
    setImgBroken(false);
    setPickerValue('');
    setSaving(false);

    if (card) {
      const normalizedImg = normalizeTreatmentImage(card.image || '');
      setForm({
        title: card.title || '',
        subtitle: card.subtitle || '',
        category: normalizeHomepageCategory(card.category || defaultCategory),
        slug: card.slug || '',
        image: normalizedImg,
        path: card.path || '',
        tag: card.tag || '',
        is_visible: card.is_visible !== false
      });
      setPreviewUrl(normalizedImg);
    } else {
      setForm({
        ...EMPTY_FORM,
        category: normalizeHomepageCategory(defaultCategory)
      });
      setPreviewUrl('');
    }
  }, [open, card, defaultCategory]);

  const sortedCatalogue = useMemo(() => {
    return [...(Array.isArray(catalogueTreatments) ? catalogueTreatments : [])]
      .filter((t) => t && t.id && t.title)
      .sort((a, b) => String(a.title).localeCompare(String(b.title)));
  }, [catalogueTreatments]);

  const handleQuickFill = (treatmentId) => {
    setPickerValue(treatmentId);
    if (!treatmentId) return;
    const match = sortedCatalogue.find((t) => String(t.id) === String(treatmentId));
    if (!match) return;
    const rawDesc = String(match.subtitle || match.desc || '').trim();
    const shortSubtitle = rawDesc.length > 72 ? `${rawDesc.slice(0, 69).trim()}...` : rawDesc;
    const img = normalizeTreatmentImage(match.image || '');
    setSelectedBlob(null);
    setSelectedImageName('');
    setForm((prev) => ({
      ...prev,
      title: match.title || prev.title,
      subtitle: shortSubtitle || prev.subtitle,
      category: normalizeHomepageCategory(match.category || prev.category),
      slug: match.id || prev.slug,
      image: img || prev.image,
      path: `/treatments/${match.id}`
    }));
    if (img) setPreviewUrl(img);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setProcessingImg(true);
    setLocalError('');
    try {
      const compressed = await compressImageFile(file, 1200, 0.85);
      if (compressed?.blob || compressed?.url) {
        setSelectedBlob(compressed.blob || null);
        setSelectedImageName(compressed.name || file.name);
        setImgBroken(false);
        const dataOrPreview = compressed.url || (compressed.blob ? URL.createObjectURL(compressed.blob) : '');
        setPreviewUrl(dataOrPreview);
        setForm((prev) => ({ ...prev, image: compressed.url || prev.image }));
      } else {
        setLocalError('Could not read the selected image file. Please choose a JPG, PNG, or WebP image.');
      }
    } catch (err) {
      setLocalError('Image compression failed: ' + (err.message || 'Please try another image.'));
    } finally {
      setProcessingImg(false);
    }
  };

  const handleUrlChange = (val) => {
    setSelectedBlob(null);
    setSelectedImageName('');
    setImgBroken(false);
    setForm((prev) => ({ ...prev, image: val }));
    setPreviewUrl(normalizeTreatmentImage(val));
  };

  const handleTitleChange = (val) => {
    setForm((prev) => {
      const nextSlug = val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      const shouldAutoPath = !isEditMode && (!prev.path || prev.path === `/treatments/${prev.slug}`);
      return {
        ...prev,
        title: val,
        ...(!isEditMode ? { slug: nextSlug } : {}),
        ...(shouldAutoPath && nextSlug ? { path: `/treatments/${nextSlug}` } : {})
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanTitle = form.title.trim();
    if (!cleanTitle) {
      setLocalError('Please enter a card title.');
      return;
    }

    setSaving(true);
    setLocalError('');
    try {
      const cleanSlug =
        form.slug.trim() ||
        cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      const cleanPath = form.path.trim() || `/treatments/${cleanSlug}`;

      await onSave({
        title: cleanTitle,
        subtitle: form.subtitle.trim(),
        category: normalizeHomepageCategory(form.category),
        slug: cleanSlug,
        path: cleanPath,
        tag: form.tag.trim(),
        image: form.image.trim(),
        blob: selectedBlob,
        imageName: selectedImageName || `${cleanSlug}.jpg`,
        is_visible: Boolean(form.is_visible)
      });
      onClose();
    } catch (err) {
      setLocalError(err?.message || 'Failed to save homepage card. Please check your session and try again.');
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    'w-full px-3.5 py-2.5 bg-white dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-brandSky focus:ring-2 focus:ring-brandSky/15 transition-all';
  const labelCls =
    'text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 block';

  return (
    <FormModal
      open={open}
      onClose={saving ? () => {} : onClose}
      title={isEditMode ? 'Edit Homepage Treatment Card' : 'Add Homepage Treatment Card'}
      subtitle='Shown in the "Advanced Dental & Cosmetic Treatments" section on the home page'
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5 text-left">
        {localError && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-300 text-xs font-medium">
            {localError}
          </div>
        )}

        {/* Optional Quick-Fill Shortcut from All 164 Treatments */}
        {!isEditMode && sortedCatalogue.length > 0 && (
          <div className="p-3 rounded-xl bg-sky-50/70 dark:bg-sky-950/25 border border-sky-200/70 dark:border-sky-900/50">
            <label className="inline-flex items-center gap-1.5 text-[10px] font-extrabold text-brandBlue dark:text-brandSky uppercase tracking-wider mb-1.5">
              <Sparkles className="w-3 h-3" />
              Quick Fill from Existing Treatments (Optional)
            </label>
            <select
              value={pickerValue}
              onChange={(e) => handleQuickFill(e.target.value)}
              className={inputCls}
            >
              <option value="">-- Choose a treatment to auto-fill title, photo &amp; link --</option>
              {sortedCatalogue.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title} ({t.category})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-[175px_1fr] gap-5 items-start">
          {/* Live Oval Capsule Preview matching Homepage Card */}
          <div className="flex flex-col items-center">
            <span className={labelCls}>Live Oval Preview</span>
            <div className="w-36 aspect-[3.4/5.1] rounded-[110px] bg-gradient-to-b from-[#f8fafc] via-[#f0f7ff] to-[#e0f2fe] dark:from-slate-800 dark:to-slate-900 border border-sky-200/80 dark:border-slate-700 p-1.5 shadow-sm flex items-center justify-center overflow-hidden">
              <div className="w-full h-full rounded-[100px] overflow-hidden bg-slate-100 dark:bg-slate-950 flex items-center justify-center">
                {previewUrl && !imgBroken ? (
                  <img
                    key={previewUrl}
                    src={previewUrl}
                    alt={form.title || 'Preview'}
                    className="w-full h-full object-cover object-top"
                    onError={() => setImgBroken(true)}
                  />
                ) : (
                  <ImageIcon className="w-7 h-7 text-slate-300 dark:text-slate-600" />
                )}
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.webp,.jpg,.jpeg,.png,.avif"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={processingImg || saving}
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-brandBlue text-white text-[11px] font-headline font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
            >
              {processingImg ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Photo</span>
                </>
              )}
            </button>
            {selectedBlob && (
              <span className="mt-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 truncate max-w-full">
                New image ready
              </span>
            )}
          </div>

          {/* Card Form Fields */}
          <div className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={labelCls}>Homepage Tab Category *</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                  className={inputCls}
                >
                  {HOMEPAGE_TREATMENT_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>Card Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. Laser Hair Removal"
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className={labelCls}>Short Subtitle (shown below title)</label>
              <input
                type="text"
                value={form.subtitle}
                onChange={(e) => setForm((prev) => ({ ...prev, subtitle: e.target.value }))}
                placeholder="e.g. Triple-wavelength diode cooling technology"
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Or Paste Image URL</label>
              <div className="relative">
                <LinkIcon className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={selectedBlob ? '' : form.image}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  placeholder={selectedBlob ? 'Using uploaded file (type here to switch to URL)' : '/images/medical-services/... or https://...'}
                  className={`${inputCls} pl-8`}
                />
              </div>
            </div>

            <div>
              <label className={labelCls}>Page Link / Destination Route</label>
              <input
                type="text"
                value={form.path}
                onChange={(e) => setForm((prev) => ({ ...prev, path: e.target.value }))}
                placeholder="/skin-care/acne-and-pigmentation/acne-treatment"
                className={inputCls}
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Internal route (e.g. <code className="font-mono">/treatments/clear-aligners</code>) or full URL.
              </p>
            </div>

            <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={Boolean(form.is_visible)}
                onChange={(e) => setForm((prev) => ({ ...prev, is_visible: e.target.checked }))}
                className="w-4 h-4 rounded accent-brandBlue cursor-pointer"
              />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Visible on Homepage carousel
              </span>
            </label>
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || processingImg}
            className="inline-flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-brandBlue to-brandSky text-white rounded-xl font-headline font-bold text-xs uppercase tracking-wider shadow-sm hover:shadow-md transition-all disabled:opacity-60 cursor-pointer"
          >
            {saving && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
            <span>{saving ? 'Saving...' : isEditMode ? 'Save Changes' : 'Add to Homepage'}</span>
          </button>
        </div>
      </form>
    </FormModal>
  );
}
