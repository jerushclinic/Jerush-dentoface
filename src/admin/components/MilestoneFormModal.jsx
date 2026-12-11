import React, { useState, useEffect, useRef } from 'react';
import {
  Upload, Trash2, Image as ImageIcon, AlertCircle, CheckCircle2, Star,
  Plus, Link as LinkIcon, Calendar, CheckSquare, Square, RefreshCw
} from 'lucide-react';
import FormModal from './FormModal';
import { compressImageFile, isSupportedImageFile } from './EventFormModal';
import { normalizeImageUrl } from '../../services/galleryService';
import { milestoneService } from '../../services/milestoneService';

const EMPTY_MILESTONE = {
  year: '',
  title: '',
  subtitle: '',
  description: '',
  cover_image: '',
  sort_order: '',
  is_visible: true
};

const OPTIMIZE_CHUNK_SIZE = 3;

export default function MilestoneFormModal({
  open,
  onClose,
  onSave,
  onPhotosChanged = null,
  milestone = null,
  initialTab = 'details'
}) {
  const [activeTab, setActiveTab] = useState('details');
  const [form, setForm] = useState(EMPTY_MILESTONE);
  const [photos, setPhotos] = useState([]);
  const [selectedPhotoIds, setSelectedPhotoIds] = useState([]);
  const [coverPhotoId, setCoverPhotoId] = useState('');
  const [coverBlob, setCoverBlob] = useState(null);
  const [coverName, setCoverName] = useState('');
  const [initialCoverRaw, setInitialCoverRaw] = useState('');
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [coverUrlInput, setCoverUrlInput] = useState('');
  const [processingCover, setProcessingCover] = useState(false);
  const [processingPhotos, setProcessingPhotos] = useState(false);
  const [uploadingAlbum, setUploadingAlbum] = useState(false);
  const [optimizeStatus, setOptimizeStatus] = useState('');
  const [deletingBulk, setDeletingBulk] = useState(false);
  const [clearingAll, setClearingAll] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [existingPhotosDirty, setExistingPhotosDirty] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState('');

  const coverInputRef = useRef(null);
  const albumInputRef = useRef(null);
  const photoSeqRef = useRef(1);
  const objectUrlsRef = useRef(new Set());
  const isEditMode = Boolean(milestone && milestone.id);

  const revokeObjectUrlIfOwned = (url) => {
    if (url && typeof url === 'string' && url.startsWith('blob:') && objectUrlsRef.current.has(url)) {
      URL.revokeObjectURL(url);
      objectUrlsRef.current.delete(url);
    }
  };

  const revokeAllOwnedObjectUrls = () => {
    objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    objectUrlsRef.current.clear();
  };

  const nextTempPhotoId = () => `new_${Date.now()}_${photoSeqRef.current++}`;

  useEffect(() => {
    if (!open) {
      revokeAllOwnedObjectUrls();
      return;
    }

    revokeAllOwnedObjectUrls();
    setError('');
    setSuccessMsg('');
    setSaving(false);
    setSaveStatus('');
    setProcessingCover(false);
    setProcessingPhotos(false);
    setUploadingAlbum(false);
    setOptimizeStatus('');
    setDeletingBulk(false);
    setClearingAll(false);
    setIsDragging(false);
    setExistingPhotosDirty(false);
    setPhotoUrlInput('');
    setSelectedPhotoIds([]);
    setCoverBlob(null);
    setCoverName('');
    setActiveTab(initialTab === 'photos' ? 'photos' : 'details');

    if (milestone) {
      const normalizedCover = normalizeImageUrl(milestone.cover_image || '');
      const usedIds = new Set();
      let seq = 1;
      const normalizedPhotos = Array.isArray(milestone.photos)
        ? milestone.photos
            .map((p) => {
              const url = normalizeImageUrl(p?.image_url || p?.url || '');
              if (!url) return null;
              let pid = p?.id !== undefined && p?.id !== null && String(p.id).trim() !== '' ? String(p.id) : '';
              if (!pid || usedIds.has(pid)) {
                pid = `existing_${milestone.id || 'm'}_${seq++}`;
              }
              usedIds.add(pid);
              return {
                id: pid,
                image_url: url,
                caption: typeof p?.caption === 'string' ? p.caption : '',
                isNew: false
              };
            })
            .filter(Boolean)
        : [];

      const matchedCover = normalizedCover
        ? normalizedPhotos.find((p) => p.image_url === normalizedCover)
        : null;

      setForm({
        year: milestone.year || '',
        title: milestone.title || '',
        subtitle: milestone.subtitle || '',
        description: milestone.description || '',
        cover_image: normalizedCover,
        sort_order: milestone.sort_order ? String(milestone.sort_order) : '',
        is_visible: milestone.is_visible !== false
      });
      setInitialCoverRaw(normalizedCover);
      setCoverUrlInput(normalizedCover);
      setCoverPhotoId(matchedCover ? String(matchedCover.id) : '');
      setPhotos(normalizedPhotos);
    } else {
      setForm(EMPTY_MILESTONE);
      setInitialCoverRaw('');
      setCoverUrlInput('');
      setCoverPhotoId('');
      setPhotos([]);
    }
  }, [open, milestone, initialTab]);

  useEffect(() => {
    return () => {
      revokeAllOwnedObjectUrls();
    };
  }, []);

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setProcessingCover(true);
    setError('');
    try {
      const compressed = await compressImageFile(file, 1400, 0.82);
      if (compressed?.blob || compressed?.url) {
        revokeObjectUrlIfOwned(form.cover_image);
        let previewUrl = compressed.url || '';
        if (compressed.blob && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
          previewUrl = URL.createObjectURL(compressed.blob);
          objectUrlsRef.current.add(previewUrl);
        }
        setCoverBlob(compressed.blob || null);
        setCoverName(compressed.name || file.name || 'cover.jpg');
        setCoverPhotoId('');
        setForm((prev) => ({ ...prev, cover_image: previewUrl }));
        setCoverUrlInput(previewUrl);
      } else {
        setError('Could not process selected cover image.');
      }
    } catch (err) {
      setError('Failed to process cover image: ' + (err.message || 'Unknown error'));
    } finally {
      setProcessingCover(false);
    }
  };

  const processAlbumFiles = async (fileList) => {
    const rawFiles = Array.from(fileList || []).filter(Boolean);
    if (rawFiles.length === 0) return;

    const files = rawFiles.filter(isSupportedImageFile);
    if (files.length === 0) {
      setError('Please select valid image files (JPG, PNG, WEBP, GIF, AVIF).');
      return;
    }

    setProcessingPhotos(true);
    setError('');
    setSuccessMsg('');
    setOptimizeStatus(`Optimizing 0 / ${files.length} photo${files.length === 1 ? '' : 's'}...`);
    let added = [];
    try {
      for (let i = 0; i < files.length; i += OPTIMIZE_CHUNK_SIZE) {
        const chunk = files.slice(i, i + OPTIMIZE_CHUNK_SIZE);
        const compressedList = await Promise.all(
          chunk.map((file) => compressImageFile(file, 1400, 0.80))
        );
        compressedList.forEach((compressed, idx) => {
          if (compressed?.blob || compressed?.url) {
            let previewUrl = compressed.url || '';
            if (compressed.blob && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
              previewUrl = URL.createObjectURL(compressed.blob);
              objectUrlsRef.current.add(previewUrl);
            }
            added.push({
              id: nextTempPhotoId(),
              image_url: previewUrl,
              fallbackDataUrl: compressed.url || '',
              blob: compressed.blob || null,
              name: compressed.name || chunk[idx]?.name || 'photo.jpg',
              caption: '',
              isNew: true
            });
          }
        });
        const doneCount = Math.min(i + chunk.length, files.length);
        setOptimizeStatus(`Optimizing ${doneCount} / ${files.length} photo${files.length === 1 ? '' : 's'}...`);
      }

      if (added.length === 0) {
        setError('No valid image files could be processed.');
        return;
      }

      if (isEditMode && milestone?.id) {
        setUploadingAlbum(true);
        setOptimizeStatus(`Uploading 0 / ${added.length} photo${added.length === 1 ? '' : 's'}...`);
        const upRes = await milestoneService.uploadMilestonePhotos(
          milestone.id,
          added,
          (done, total) => {
            setOptimizeStatus(`Uploading ${done} / ${total} photo${total === 1 ? '' : 's'}...`);
          },
          buildMilestoneSnapshot()
        );

        added.forEach((item) => revokeObjectUrlIfOwned(item.image_url));

        const serverList = Array.isArray(upRes?.milestone?.photos)
          ? upRes.milestone.photos
          : null;

        if (serverList) {
          setPhotos((prev) => {
            const existingById = new Map(
              prev.filter((p) => !p.isNew).map((p) => [String(p.id), p])
            );
            const queuedItems = prev.filter((p) => p.isNew);
            const synced = serverList.map((sp) => {
              const sid = String(sp.id);
              const old = existingById.get(sid);
              return {
                id: sid,
                image_url: normalizeImageUrl(sp.image_url),
                caption: old ? old.caption : (sp.caption || ''),
                isNew: false
              };
            });
            return [...synced, ...queuedItems];
          });
        } else if (Array.isArray(upRes?.added) && upRes.added.length > 0) {
          const appended = upRes.added.map((sp) => ({
            id: String(sp.id),
            image_url: normalizeImageUrl(sp.image_url),
            caption: sp.caption || '',
            isNew: false
          }));
          setPhotos((prev) => [...prev, ...appended]);
        }

        const serverCover = normalizeImageUrl(upRes?.milestone?.cover_image || '');
        if (serverCover) {
          setInitialCoverRaw(serverCover);
          if (!form.cover_image) {
            setForm((prev) => ({ ...prev, cover_image: serverCover }));
            setCoverUrlInput(serverCover);
            const matched = (upRes?.milestone?.photos || []).find(
              (p) => normalizeImageUrl(p.image_url) === serverCover
            );
            if (matched) setCoverPhotoId(String(matched.id));
          }
        }

        if (typeof onPhotosChanged === 'function') {
          onPhotosChanged();
        }
        setSuccessMsg(`Uploaded ${added.length} photo${added.length === 1 ? '' : 's'} cleanly!`);
      } else {
        setPhotos((prev) => [...prev, ...added]);
        if (!form.cover_image && added[0]?.image_url) {
          setCoverPhotoId(String(added[0].id));
          setCoverUrlInput(added[0].image_url);
          setForm((prev) => ({ ...prev, cover_image: added[0].image_url }));
        }
        setSuccessMsg(`Selected ${added.length} photo${added.length === 1 ? '' : 's'} — click Save & Upload (${added.length}) below.`);
      }
    } catch (err) {
      if (isEditMode && milestone?.id) {
        try {
          const fresh = await milestoneService.getAdminMilestones();
          const currentRow = (fresh || []).find((m) => String(m.id) === String(milestone.id));
          if (currentRow && Array.isArray(currentRow.photos)) {
            setPhotos(
              currentRow.photos.map((sp) => ({
                id: String(sp.id),
                image_url: normalizeImageUrl(sp.image_url),
                caption: sp.caption || '',
                isNew: false
              }))
            );
            if (typeof onPhotosChanged === 'function') onPhotosChanged();
          }
        } catch {
          // Ignore refresh error
        }
      }
      setError('Failed to upload album photos: ' + (err.message || 'Unknown error'));
    } finally {
      setProcessingPhotos(false);
      setUploadingAlbum(false);
      setOptimizeStatus('');
    }
  };

  const handleAlbumFilesUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length > 0) {
      await processAlbumFiles(files);
    }
  };

  const handleDropPhotos = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (processingPhotos || uploadingAlbum || saving) return;
    if (e.dataTransfer?.files?.length) {
      await processAlbumFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleAddPhotoByUrl = () => {
    const clean = normalizeImageUrl(photoUrlInput);
    if (!clean) return;
    const newId = nextTempPhotoId();
    setPhotos((prev) => [...prev, { id: newId, image_url: clean, caption: '', isNew: true }]);
    if (!form.cover_image) {
      setCoverPhotoId(String(newId));
      setCoverUrlInput(clean);
      setForm((prev) => ({ ...prev, cover_image: clean }));
    }
    setPhotoUrlInput('');
  };

  const handleSetCover = (photo) => {
    const clean = normalizeImageUrl(photo.image_url);
    setCoverBlob(null);
    setCoverName('');
    setCoverPhotoId(String(photo.id));
    setForm((prev) => ({ ...prev, cover_image: clean }));
    setCoverUrlInput(clean);
  };

  const handleClearCover = () => {
    revokeObjectUrlIfOwned(form.cover_image);
    setCoverBlob(null);
    setCoverName('');
    setCoverPhotoId('');
    setForm((prev) => ({ ...prev, cover_image: '' }));
    setCoverUrlInput('');
  };

  const handleUpdateCaption = (photoId, caption) => {
    const target = photos.find((p) => String(p.id) === String(photoId));
    if (target && !target.isNew) {
      setExistingPhotosDirty(true);
    }
    setPhotos((prev) => prev.map((p) => (String(p.id) === String(photoId) ? { ...p, caption } : p)));
  };

  const toggleSelectPhoto = (photoId) => {
    const key = String(photoId);
    setSelectedPhotoIds((prev) => (prev.includes(key) ? prev.filter((id) => id !== key) : [...prev, key]));
  };

  const allSelected = photos.length > 0 && selectedPhotoIds.length === photos.length;

  const handleToggleSelectAll = () => {
    if (allSelected) {
      setSelectedPhotoIds([]);
    } else {
      setSelectedPhotoIds(photos.map((p) => String(p.id)));
    }
  };

  const buildMilestoneSnapshot = () => ({
    ...milestone,
    id: milestone?.id,
    year: form.year.trim() || milestone?.year || 'Milestone',
    title: form.title.trim() || milestone?.title || 'Milestone',
    subtitle: form.subtitle.trim(),
    description: form.description.trim(),
    cover_image: initialCoverRaw || (String(form.cover_image || '').startsWith('blob:') ? '' : form.cover_image),
    sort_order: form.sort_order ? Number(form.sort_order) : milestone?.sort_order,
    is_visible: form.is_visible,
    photos: photos
      .filter((p) => !p.isNew)
      .map((p) => ({
        id: p.id,
        image_url: p.image_url,
        caption: p.caption || ''
      }))
  });

  const handleRemovePhoto = (photoId) => {
    const key = String(photoId);
    const target = photos.find((p) => String(p.id) === key);
    if (target && !target.isNew) {
      setExistingPhotosDirty(true);
    }
    const next = photos.filter((p) => String(p.id) !== key);
    if (target?.isNew && target?.image_url?.startsWith('blob:')) {
      if (String(coverPhotoId) !== key) {
        revokeObjectUrlIfOwned(target.image_url);
      }
    }
    setPhotos(next);
    setSelectedPhotoIds((prev) => prev.filter((id) => id !== key));

    const removedWasCover =
      String(coverPhotoId) === key ||
      (target && form.cover_image && normalizeImageUrl(form.cover_image) === normalizeImageUrl(target.image_url));

    if (removedWasCover) {
      if (target?.isNew) revokeObjectUrlIfOwned(target.image_url);
      const fallback = next[0] || null;
      const fallbackUrl = fallback?.image_url || '';
      setCoverPhotoId(fallback ? String(fallback.id) : '');
      setForm((f) => ({ ...f, cover_image: fallbackUrl }));
      setCoverUrlInput(fallbackUrl);
    }
  };

  const handleBulkDeleteSelected = async () => {
    if (selectedPhotoIds.length === 0 || deletingBulk || clearingAll) return;
    if (!window.confirm(`Delete ${selectedPhotoIds.length} selected photo${selectedPhotoIds.length === 1 ? '' : 's'} from this milestone album?`)) {
      return;
    }

    const selectedSet = new Set(selectedPhotoIds.map(String));
    const savedIdsToDelete = photos
      .filter((p) => selectedSet.has(String(p.id)) && !p.isNew)
      .map((p) => p.id);
    const deletedCount = selectedPhotoIds.length;

    setDeletingBulk(true);
    setError('');
    setSuccessMsg('');
    try {
      let updatedServerMilestone = null;
      if (isEditMode && savedIdsToDelete.length > 0) {
        const res = await milestoneService.deleteMilestonePhotos(
          milestone.id,
          savedIdsToDelete,
          buildMilestoneSnapshot()
        );
        updatedServerMilestone = res?.milestone || null;
      }

      const nextPhotos = photos.filter((p) => {
        if (!selectedSet.has(String(p.id))) return true;
        if (p.isNew) revokeObjectUrlIfOwned(p.image_url);
        return false;
      });
      setPhotos(nextPhotos);
      setSelectedPhotoIds([]);

      const removedCover =
        (coverPhotoId && selectedSet.has(String(coverPhotoId))) ||
        photos.some((p) => selectedSet.has(String(p.id)) && form.cover_image && normalizeImageUrl(p.image_url) === normalizeImageUrl(form.cover_image));

      if (updatedServerMilestone) {
        setInitialCoverRaw(normalizeImageUrl(updatedServerMilestone.cover_image || ''));
      }

      if (removedCover) {
        const nextCoverUrl = updatedServerMilestone?.cover_image !== undefined
          ? normalizeImageUrl(updatedServerMilestone.cover_image)
          : (nextPhotos[0]?.image_url || '');
        const matchedNext = nextPhotos.find((p) => p.image_url === nextCoverUrl);
        setCoverPhotoId(matchedNext ? String(matchedNext.id) : '');
        setForm((prev) => ({ ...prev, cover_image: nextCoverUrl }));
        setCoverUrlInput(nextCoverUrl);
      }

      if (isEditMode && savedIdsToDelete.length > 0 && typeof onPhotosChanged === 'function') {
        onPhotosChanged();
      }
      setSuccessMsg(`Deleted ${deletedCount} selected photo${deletedCount === 1 ? '' : 's'} cleanly.`);
    } catch (err) {
      setError('Failed to delete selected photos: ' + (err.message || 'Server error'));
    } finally {
      setDeletingBulk(false);
    }
  };

  const handleDeleteAllPhotos = async () => {
    if (photos.length === 0 || clearingAll || deletingBulk) return;
    const totalDeleted = photos.length;
    if (!window.confirm(`Delete all ${totalDeleted} photo${totalDeleted === 1 ? '' : 's'} from this milestone album so you can start fresh?`)) {
      return;
    }

    setClearingAll(true);
    setError('');
    setSuccessMsg('');
    try {
      if (isEditMode) {
        await milestoneService.clearMilestonePhotos(milestone.id, {
          clearCover: true,
          milestoneSnapshot: buildMilestoneSnapshot()
        });
      }
      photos.forEach((p) => {
        if (p.isNew) revokeObjectUrlIfOwned(p.image_url);
      });
      setPhotos([]);
      setSelectedPhotoIds([]);
      setExistingPhotosDirty(false);
      setCoverBlob(null);
      setCoverName('');
      setCoverPhotoId('');
      setInitialCoverRaw('');
      setForm((prev) => ({ ...prev, cover_image: '' }));
      setCoverUrlInput('');

      if (isEditMode && typeof onPhotosChanged === 'function') {
        onPhotosChanged();
      }
      setSuccessMsg(`Deleted all ${totalDeleted} album photos cleanly.`);
    } catch (err) {
      setError('Failed to delete all photos: ' + (err.message || 'Server error'));
    } finally {
      setClearingAll(false);
    }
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
    setSaveStatus('Saving milestone details...');
    setError('');

    try {
      const existingPhotos = photos
        .filter((p) => !p.isNew)
        .map((p) => {
          const isData = String(p.image_url || '').startsWith('data:');
          return {
            id: p.id,
            image_url: isData ? '' : normalizeImageUrl(p.image_url),
            ...(isData ? { keep_existing: true } : {}),
            caption: p.caption || ''
          };
        });

      const queuedPhotos = photos.filter((p) => p.isNew);
      const coverNewIdx = coverPhotoId
        ? queuedPhotos.findIndex((p) => String(p.id) === String(coverPhotoId))
        : -1;

      const selectedSavedCover =
        coverPhotoId && coverNewIdx < 0
          ? existingPhotos.find((p) => String(p.id) === String(coverPhotoId))
          : null;

      let coverPayload = '';
      let keepExistingCover = false;
      if (!coverBlob) {
        if (coverNewIdx >= 0) {
          // Will be assigned from newly uploaded photo URL immediately after upload batches finish
          coverPayload = initialCoverRaw && !initialCoverRaw.startsWith('data:') ? initialCoverRaw : '';
          keepExistingCover = Boolean(initialCoverRaw && initialCoverRaw.startsWith('data:'));
        } else if (selectedSavedCover) {
          if (selectedSavedCover.keep_existing) {
            keepExistingCover = true;
          } else {
            coverPayload = selectedSavedCover.image_url;
          }
        } else {
          const rawCandidate = form.cover_image || coverUrlInput || '';
          if (rawCandidate && !rawCandidate.startsWith('blob:')) {
            if (initialCoverRaw && initialCoverRaw.startsWith('data:') && rawCandidate === initialCoverRaw) {
              keepExistingCover = true;
            } else {
              coverPayload = normalizeImageUrl(rawCandidate);
            }
          }
        }
      }

      await onSave(
        {
          year: cleanYear,
          title: cleanTitle,
          subtitle: form.subtitle.trim(),
          description: form.description.trim(),
          cover_image: coverPayload,
          keep_existing_cover: keepExistingCover,
          cover_blob: coverBlob,
          cover_name: coverName,
          existing_photos: existingPhotos,
          existing_photos_dirty: existingPhotosDirty,
          new_photos: queuedPhotos,
          cover_new_photo_idx: coverNewIdx,
          sort_order: form.sort_order ? Number(form.sort_order) : undefined,
          is_visible: form.is_visible
        },
        (done, total) => {
          setSaveStatus(`Uploading photos ${done} / ${total}...`);
        }
      );
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save milestone.');
    } finally {
      setSaving(false);
      setSaveStatus('');
    }
  };

  const queuedCount = photos.filter((p) => p.isNew).length;

  const milestoneSubHeader = (
    <div className="flex items-center gap-2 py-2.5">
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
        <span>Details &amp; Cover</span>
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
  );

  const milestoneFooter = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
        {saveStatus || optimizeStatus ? (
          <span className="inline-flex items-center gap-1.5 font-bold text-brandBlue dark:text-brandSky">
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            {saveStatus || optimizeStatus}
          </span>
        ) : (
          <>
            <span>{photos.length} photo{photos.length === 1 ? '' : 's'}</span>
            {queuedCount > 0 && (
              <span className="text-brandBlue dark:text-brandSky font-bold">
                {' '}• {queuedCount} queued to upload
              </span>
            )}
          </>
        )}
      </div>

      <div className="flex items-center gap-3 ml-auto">
        <button
          type="button"
          onClick={onClose}
          disabled={saving || uploadingAlbum}
          className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          form="milestone-form"
          disabled={saving || processingCover || processingPhotos || uploadingAlbum || deletingBulk || clearingAll}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brandBlue to-brandSky text-white text-xs font-headline font-bold uppercase tracking-wider shadow-md hover:shadow-lg disabled:opacity-50 cursor-pointer"
        >
          {saving
            ? (saveStatus || 'Saving...')
            : uploadingAlbum
              ? (optimizeStatus || 'Uploading...')
              : isEditMode
                ? (queuedCount > 0 ? `Update & Upload (${queuedCount})` : 'Update Milestone')
                : (queuedCount > 0 ? `Save & Upload (${queuedCount})` : 'Save Milestone')}
        </button>
      </div>
    </div>
  );

  return (
    <FormModal
      open={open}
      onClose={saving || uploadingAlbum ? () => {} : onClose}
      title={isEditMode ? `Edit Milestone: ${milestone.year}` : 'Add Heritage Milestone'}
      subHeader={milestoneSubHeader}
      footer={milestoneFooter}
      maxWidth="max-w-4xl"
    >
      <form id="milestone-form" onSubmit={handleSubmit} className="space-y-5 font-body">

        {error && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/60 text-red-600 dark:text-red-300 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && !error && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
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
                      accept="image/*,.webp,.jpg,.jpeg,.png,.gif,.avif,.jfif"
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
                    {form.cover_image && (
                      <button
                        type="button"
                        onClick={handleClearCover}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/15 text-red-600 dark:text-red-400 text-xs font-bold cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove Cover</span>
                      </button>
                    )}
                  </div>

                  <div className="relative">
                    <LinkIcon className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={coverUrlInput.startsWith('data:') || coverUrlInput.startsWith('blob:') ? '' : coverUrlInput}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCoverBlob(null);
                        setCoverName('');
                        setCoverPhotoId('');
                        setCoverUrlInput(val);
                        setForm((p) => ({ ...p, cover_image: normalizeImageUrl(val) }));
                      }}
                      placeholder={
                        coverUrlInput.startsWith('data:') || coverUrlInput.startsWith('blob:')
                          ? 'Uploaded cover image selected — click Update Milestone to save'
                          : '/images/milestones-legacy/...'
                      }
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
            {/* Multi-Photo Drag-and-Drop Upload Controls */}
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDropPhotos}
              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl border-2 border-dashed transition-all ${
                isDragging
                  ? 'border-brandSky bg-sky-100/70 dark:bg-sky-950/40 scale-[1.01]'
                  : 'border-sky-200 dark:border-slate-700 bg-sky-50/50 dark:bg-slate-900/40'
              }`}
            >
              <div>
                <p className="text-xs font-bold text-slate-800 dark:text-white">
                  Milestone Gallery Slideshow Photos
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {optimizeStatus || 'Drag & drop or upload multiple photos (batched safely for large albums)'}
                </p>
              </div>
              <div>
                <input
                  ref={albumInputRef}
                  type="file"
                  accept="image/*,.webp,.jpg,.jpeg,.png,.gif,.avif,.jfif"
                  multiple
                  onChange={handleAlbumFilesUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={processingPhotos || uploadingAlbum || saving}
                  onClick={() => albumInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-brandBlue to-brandSky text-white text-xs font-bold shadow-sm hover:shadow-md disabled:opacity-60 cursor-pointer transition-all"
                >
                  {processingPhotos || uploadingAlbum ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  <span>{processingPhotos || uploadingAlbum ? (optimizeStatus || 'Uploading Photos...') : 'Upload Photos'}</span>
                </button>
              </div>
            </div>

            {/* Add Photo URL */}
            <div className="flex gap-2">
              <input
                type="text"
                value={photoUrlInput}
                onChange={(e) => setPhotoUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddPhotoByUrl();
                  }
                }}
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

            {/* Bulk Toolbar: Select All, Delete Selected, Delete All */}
            {photos.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800">
                <span className="text-[11px] font-headline font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  {photos.length} Album Photo{photos.length === 1 ? '' : 's'}
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={deletingBulk || clearingAll}
                    onClick={handleToggleSelectAll}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:border-brandSky cursor-pointer transition-colors"
                  >
                    {allSelected ? (
                      <CheckSquare className="w-3.5 h-3.5 text-brandBlue dark:text-brandSky" />
                    ) : (
                      <Square className="w-3.5 h-3.5 text-slate-400" />
                    )}
                    <span>{allSelected ? 'Deselect All' : 'Select All'}</span>
                  </button>

                  {selectedPhotoIds.length > 0 && (
                    <button
                      type="button"
                      disabled={deletingBulk || clearingAll}
                      onClick={handleBulkDeleteSelected}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold shadow-xs disabled:opacity-50 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{deletingBulk ? 'Deleting...' : `Delete Selected (${selectedPhotoIds.length})`}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={clearingAll || deletingBulk}
                    onClick={handleDeleteAllPhotos}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-950/40 hover:bg-red-600 text-red-600 dark:text-red-400 hover:text-white border border-red-200 dark:border-red-800/60 text-[11px] font-bold disabled:opacity-50 cursor-pointer transition-colors"
                    title="Delete all photos in this milestone album"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{clearingAll ? 'Deleting All...' : 'Delete All'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Photo Grid */}
            {photos.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">
                No gallery photos yet. Upload images above to power the milestone carousel &amp; lightbox.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {photos.map((photo) => {
                  const key = String(photo.id);
                  const normalizedPhotoUrl = normalizeImageUrl(photo.image_url);
                  const isCover = coverPhotoId
                    ? String(coverPhotoId) === key
                    : (Boolean(normalizedPhotoUrl) && normalizeImageUrl(form.cover_image) === normalizedPhotoUrl);
                  const isSelected = selectedPhotoIds.includes(key);
                  return (
                    <div
                      key={key}
                      className={`group p-2 rounded-xl border bg-white dark:bg-slate-900 space-y-2 transition-all ${
                        isSelected
                          ? 'border-red-500 ring-1 ring-red-500/40'
                          : isCover
                            ? 'border-brandSky ring-1 ring-brandSky/40'
                            : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="aspect-[4/3] rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 relative">
                        <img
                          src={photo.image_url}
                          alt={photo.caption || 'Milestone photo'}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />

                        {/* Multi-select checkbox (top-left) */}
                        <button
                          type="button"
                          onClick={() => toggleSelectPhoto(photo.id)}
                          title={isSelected ? 'Deselect photo' : 'Select photo for delete'}
                          className={`absolute top-1.5 left-1.5 p-1.5 rounded-lg shadow-sm cursor-pointer transition-all ${
                            isSelected
                              ? 'bg-red-600 text-white'
                              : 'bg-slate-900/70 hover:bg-slate-900 text-white opacity-85 group-hover:opacity-100'
                          }`}
                        >
                          {isSelected ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
                        </button>

                        {/* Set Cover & Delete actions (top-right) */}
                        <div className="absolute top-1.5 right-1.5 flex gap-1">
                          <button
                            type="button"
                            onClick={() => handleSetCover(photo)}
                            title={isCover ? 'Primary Cover Photo' : 'Set as Cover Photo'}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold shadow-sm cursor-pointer transition-colors ${
                              isCover
                                ? 'bg-amber-400 text-slate-950'
                                : 'bg-slate-900/75 text-white hover:bg-brandBlue'
                            }`}
                          >
                            <Star className="w-3.5 h-3.5 fill-current" />
                            <span>{isCover ? 'Cover' : 'Set Cover'}</span>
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

                      <div className="flex items-center gap-2">
                        {photo.isNew && (
                          <span className="shrink-0 px-1.5 py-0.5 rounded bg-brandSky/15 text-brandBlue dark:text-brandSky text-[9px] font-extrabold uppercase tracking-wider">
                            New
                          </span>
                        )}
                        <input
                          type="text"
                          value={photo.caption || ''}
                          onChange={(e) => handleUpdateCaption(photo.id, e.target.value)}
                          placeholder="Optional photo caption..."
                          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-700 dark:text-slate-300"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </form>
    </FormModal>
  );
}
