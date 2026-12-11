import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Upload, Trash2, Image as ImageIcon, AlertCircle, Star,
  RefreshCw, Link as LinkIcon, CheckSquare, Square, Plus
} from 'lucide-react';
import FormModal from './FormModal';
import { galleryService, normalizeImageUrl } from '../../services/galleryService';

const EMPTY_EVENT = { title: '', event_date: '', description: '', cover_image: '', status: 'published' };

const IMAGE_EXT_REGEX = /\.(jpe?g|png|webp|gif|bmp|avif|jfif)$/i;

export const isSupportedImageFile = (file) => {
  if (!file) return false;
  if (file.type && file.type.startsWith('image/')) return true;
  if (file.name && IMAGE_EXT_REGEX.test(file.name)) return true;
  return false;
};

// Shared high-performance client-side image compression and resizing helper.
// Works reliably across all OS folders & formats (including Windows .webp files with empty MIME type).
// Returns { name, url (compressed data URI), blob (binary JPEG Blob for fast multipart upload) }.
export const compressImageFile = (file, maxDim = 1400, quality = 0.82) => {
  return new Promise((resolve) => {
    if (!file) {
      resolve({ name: 'photo.jpg', url: '', blob: null });
      return;
    }

    const fileName = file.name || 'photo.jpg';
    const isSvg = file.type === 'image/svg+xml' || /\.svg$/i.test(fileName);

    if (!isSupportedImageFile(file) || isSvg) {
      const reader = new FileReader();
      reader.onloadend = () => resolve({ name: fileName, url: reader.result || '', blob: file });
      reader.onerror = () => resolve({ name: fileName, url: '', blob: null });
      reader.readAsDataURL(file);
      return;
    }

    const finalizeCanvas = (img, cleanupFn) => {
      try {
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;

        if (!width || !height) {
          throw new Error('Zero image dimensions');
        }

        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const compressedUrl = canvas.toDataURL('image/jpeg', quality);
        const safeOutName = fileName.replace(/\.[^.]+$/, '') + '.jpg';

        if (typeof canvas.toBlob === 'function') {
          canvas.toBlob(
            (blob) => {
              if (cleanupFn) cleanupFn();
              resolve({
                name: safeOutName,
                url: compressedUrl,
                blob: blob || null
              });
            },
            'image/jpeg',
            quality
          );
        } else {
          if (cleanupFn) cleanupFn();
          resolve({
            name: safeOutName,
            url: compressedUrl,
            blob: null
          });
        }
      } catch (canvasErr) {
        if (cleanupFn) cleanupFn();
        const fallbackReader = new FileReader();
        fallbackReader.onloadend = () => resolve({ name: fileName, url: fallbackReader.result || '', blob: file });
        fallbackReader.onerror = () => resolve({ name: fileName, url: '', blob: null });
        fallbackReader.readAsDataURL(file);
      }
    };

    // Prefer ObjectURL decoding so Windows .webp/.jfif files with missing MIME still decode cleanly
    if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => finalizeCanvas(img, () => URL.revokeObjectURL(objectUrl));
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        const reader = new FileReader();
        reader.onloadend = () => resolve({ name: fileName, url: reader.result || '', blob: file });
        reader.onerror = () => resolve({ name: fileName, url: '', blob: null });
        reader.readAsDataURL(file);
      };
      img.src = objectUrl;
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => finalizeCanvas(img, null);
      img.onerror = () => resolve({ name: fileName, url: e.target.result || '', blob: file });
      img.src = e.target.result;
    };
    reader.onerror = () => resolve({ name: fileName, url: '', blob: null });
    reader.readAsDataURL(file);
  });
};

// Card for rendering existing album photos with fallback, multi-select, delete, and set-as-cover action
function ExistingPhotoCard({ photo, pIdx, isCover, isSelected, onToggleSelect, onDelete, onSetCover }) {
  const [hasError, setHasError] = useState(false);
  const originalUrl = typeof photo === 'string'
    ? photo
    : (photo.image_url || photo.url || photo.image || photo.photo_url || photo.cleanPath || '');
  const imgSrc = normalizeImageUrl(originalUrl);
  const photoId = photo && photo.id !== undefined && photo.id !== null ? photo.id : pIdx;
  const shortLabel = imgSrc && !imgSrc.startsWith('data:')
    ? (imgSrc.split('/').pop() || '')
    : 'Embedded Photo';

  useEffect(() => {
    setHasError(false);
  }, [imgSrc]);

  return (
    <div
      className={`group relative aspect-square rounded-2xl overflow-hidden border bg-slate-950 flex items-center justify-center shadow-md transition-all ${
        isSelected
          ? 'border-red-500 ring-2 ring-red-500/40'
          : isCover
            ? 'border-brandSky ring-2 ring-brandSky/40'
            : 'border-slate-200 dark:border-slate-800'
      }`}
    >
      {imgSrc && !hasError ? (
        <img
          src={imgSrc}
          alt={shortLabel || 'Event photo'}
          loading="lazy"
          className="w-full h-full object-cover"
          onError={() => setHasError(true)}
        />
      ) : (
        <div className="w-full h-full p-2.5 flex flex-col items-center justify-center text-center bg-red-950/35 border border-red-500/20">
          <AlertCircle className="w-5 h-5 text-red-400 mb-1" />
          <span className="text-[9px] font-bold text-red-300 uppercase tracking-wider">File Missing</span>
          {shortLabel && (
            <span className="text-[8px] text-red-300/75 mt-0.5 truncate max-w-full px-1" title={imgSrc}>
              {shortLabel}
            </span>
          )}
          <span className="text-[8px] text-red-400/80 mt-0.5">Click trash to remove</span>
        </div>
      )}

      {/* Multi-select checkbox (top-left) */}
      <button
        type="button"
        onClick={() => onToggleSelect(photoId)}
        className={`absolute top-2 left-2 p-1 rounded-lg shadow-md cursor-pointer z-10 transition-all ${
          isSelected
            ? 'bg-red-500 text-white opacity-100'
            : 'bg-slate-900/75 hover:bg-slate-900 text-white opacity-85 group-hover:opacity-100'
        }`}
        title={isSelected ? 'Deselect photo' : 'Select photo for bulk delete'}
      >
        {isSelected ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
      </button>

      {/* Set-as-cover star button (bottom-left) */}
      {imgSrc && !hasError && (
        <button
          type="button"
          onClick={() => onSetCover(imgSrc)}
          className={`absolute bottom-2 left-2 px-1.5 py-1 rounded-lg shadow-md cursor-pointer z-10 transition-all active:scale-95 flex items-center gap-1 text-[8px] font-extrabold uppercase tracking-wider ${
            isCover
              ? 'bg-brandSky text-white'
              : 'bg-slate-900/75 hover:bg-brandSky text-white opacity-0 group-hover:opacity-100'
          }`}
          title={isCover ? 'Current cover photo' : 'Use as album cover photo'}
        >
          <Star className="w-3 h-3" fill={isCover ? 'currentColor' : 'none'} />
          {isCover && <span>Cover</span>}
        </button>
      )}

      {/* Single Delete button (top-right) */}
      <button
        type="button"
        onClick={() => onDelete(photoId)}
        className="absolute top-2 right-2 p-1.5 rounded-lg bg-red-500 hover:bg-red-600 text-white shadow-md cursor-pointer z-10 transition-transform active:scale-95"
        title="Delete this photo"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export default function EventFormModal({ open, onClose, onSave, event, initialTab = 'details' }) {
  const [form, setForm] = useState(EMPTY_EVENT);
  const [newPhotos, setNewPhotos] = useState([]);
  const [existingPhotos, setExistingPhotos] = useState([]);
  const [loadingExisting, setLoadingExisting] = useState(false);
  const [loadPhotosError, setLoadPhotosError] = useState('');
  const [selectedPhotoIds, setSelectedPhotoIds] = useState([]);
  const [deletingBulk, setDeletingBulk] = useState(false);
  const [clearingAll, setClearingAll] = useState(false);
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [activeSubTab, setActiveSubTab] = useState('details'); // 'details' | 'photos'
  const isCoverDirtyRef = useRef(false);
  const objectUrlsRef = useRef(new Set());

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

  useEffect(() => {
    return () => revokeAllOwnedObjectUrls();
  }, []);

  const loadExistingPhotos = useCallback((eventId) => {
    if (!eventId) return () => {};
    let cancelled = false;
    setLoadingExisting(true);
    setLoadPhotosError('');

    galleryService.getEventById(eventId, { includeDrafts: true })
      .then((data) => {
        if (cancelled || !data) return;
        if (Array.isArray(data.photos)) {
          setExistingPhotos(data.photos);
        } else {
          setExistingPhotos([]);
        }
        if (!isCoverDirtyRef.current && data.cover_image) {
          setForm(prev => ({
            ...prev,
            cover_image: normalizeImageUrl(data.cover_image)
          }));
        }
        setLoadingExisting(false);
      })
      .catch((err) => {
        if (!cancelled) {
          console.error('Error fetching event details for admin:', err);
          setLoadPhotosError(err?.message || 'Could not fetch existing album photos from server.');
          setLoadingExisting(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cleanup = null;
    if (open) {
      revokeAllOwnedObjectUrls();
      setActiveSubTab(event && initialTab === 'photos' ? 'photos' : 'details');
      setNewPhotos([]);
      setSelectedPhotoIds([]);
      setPhotoUrlInput('');
      setUploadStatus('');
      setErrorMsg('');
      setLoadPhotosError('');
      setIsDragging(false);
      isCoverDirtyRef.current = false;

      if (event && event.id) {
        const initialCover = event.cover_image ? normalizeImageUrl(event.cover_image) : '';
        const initialStatus = String(event.status || 'published').trim().toLowerCase() === 'draft' ? 'draft' : 'published';
        setForm({
          title: event.title || '',
          event_date: event.event_date || '',
          description: event.description || '',
          cover_image: initialCover,
          status: initialStatus
        });
        setExistingPhotos(Array.isArray(event.photos) ? event.photos : []);
        cleanup = loadExistingPhotos(event.id);
      } else {
        setForm(EMPTY_EVENT);
        setExistingPhotos([]);
        setLoadingExisting(false);
      }
    } else {
      revokeAllOwnedObjectUrls();
    }
    return () => {
      if (typeof cleanup === 'function') cleanup();
    };
  }, [event, open, initialTab, loadExistingPhotos]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'cover_image') {
      isCoverDirtyRef.current = true;
    }
    setForm(prev => ({ ...prev, [name]: value }));
  };

  // Convert cover image file to compressed JPEG data URI
  const handleCoverFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) {
      setErrorMsg('');
      setUploadStatus('Optimizing cover image...');
      const compressed = await compressImageFile(file, 1400, 0.84);
      if (compressed.url) {
        isCoverDirtyRef.current = true;
        setForm(prev => ({ ...prev, cover_image: compressed.url }));
      }
      setUploadStatus('');
    }
  };

  // Process any array of File objects in small memory-safe chunks of 3
  const processSelectedFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter(isSupportedImageFile);
    if (files.length === 0) {
      setErrorMsg('Please select valid image files (JPG, PNG, WEBP, GIF, AVIF).');
      return;
    }

    setErrorMsg('');
    setUploadStatus(`Optimizing 0 / ${files.length} image${files.length > 1 ? 's' : ''}...`);
    const CHUNK = 3;
    const collected = [];
    for (let i = 0; i < files.length; i += CHUNK) {
      const slice = files.slice(i, i + CHUNK);
      const compressedList = await Promise.all(slice.map(file => compressImageFile(file, 1400, 0.80)));
      compressedList.forEach((item) => {
        if (item?.blob || item?.url) {
          let previewUrl = item.url || '';
          if (item.blob && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
            previewUrl = URL.createObjectURL(item.blob);
            objectUrlsRef.current.add(previewUrl);
          }
          collected.push({
            name: item.name,
            url: previewUrl,
            fallbackDataUrl: item.url || '',
            blob: item.blob || null
          });
        }
      });
      const done = Math.min(i + slice.length, files.length);
      setUploadStatus(`Optimizing ${done} / ${files.length} image${files.length > 1 ? 's' : ''}...`);
    }
    if (collected.length > 0) {
      setNewPhotos(prev => [...prev, ...collected]);
    }
    setUploadStatus('');
  };

  const handlePhotosChange = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length > 0) {
      await processSelectedFiles(files);
    }
  };

  const handleDropPhotos = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer?.files?.length) {
      await processSelectedFiles(e.dataTransfer.files);
    }
  };

  const handleAddPhotoByUrl = () => {
    const raw = photoUrlInput.trim();
    if (!raw) return;
    const normalized = normalizeImageUrl(raw);
    if (!normalized) return;
    const label = normalized.split('/').pop()?.split('?')[0] || 'Linked Photo';
    setNewPhotos(prev => [...prev, { name: label, url: normalized, blob: null }]);
    setPhotoUrlInput('');
    setErrorMsg('');
  };

  const removeNewPhoto = (idxToRemove) => {
    setNewPhotos(prev => prev.filter((item, idx) => {
      if (idx === idxToRemove) {
        revokeObjectUrlIfOwned(item?.url);
        return false;
      }
      return true;
    }));
  };

  const toggleSelectPhoto = (photoId) => {
    const key = String(photoId);
    setSelectedPhotoIds(prev => (prev.includes(key) ? prev.filter(id => id !== key) : [...prev, key]));
  };

  const handleSelectAllExisting = () => {
    if (selectedPhotoIds.length === existingPhotos.length && existingPhotos.length > 0) {
      setSelectedPhotoIds([]);
    } else {
      setSelectedPhotoIds(existingPhotos.map((p, idx) => String(p?.id ?? idx)));
    }
  };

  const handleBulkDeleteExisting = async () => {
    if (selectedPhotoIds.length === 0 || !event?.id) return;
    if (!window.confirm(`Delete ${selectedPhotoIds.length} selected photo${selectedPhotoIds.length > 1 ? 's' : ''} from this album?`)) return;

    setDeletingBulk(true);
    setErrorMsg('');
    try {
      await galleryService.deletePhotosFromEvent(selectedPhotoIds, event.id);
      const idSet = new Set(selectedPhotoIds.map(String));
      const deletedCover = existingPhotos.some((p, idx) => {
        if (!idSet.has(String(p?.id ?? idx))) return false;
        const pUrl = normalizeImageUrl(typeof p === 'string' ? p : (p.image_url || p.url || ''));
        return Boolean(form.cover_image) && normalizeImageUrl(form.cover_image) === pUrl;
      });
      const remaining = existingPhotos.filter((p, idx) => !idSet.has(String(p?.id ?? idx)));
      setExistingPhotos(remaining);
      setSelectedPhotoIds([]);
      if (deletedCover) {
        const nextCover = remaining[0]
          ? normalizeImageUrl(typeof remaining[0] === 'string' ? remaining[0] : (remaining[0].image_url || remaining[0].url || ''))
          : '';
        isCoverDirtyRef.current = true;
        setForm(prev => ({ ...prev, cover_image: nextCover }));
        if (event.id) {
          await galleryService.updateEvent(event.id, { ...form, cover_image: nextCover }).catch(() => {});
        }
      }
      onSave(true);
    } catch (err) {
      setErrorMsg('Failed to delete selected photos: ' + (err.message || 'Unknown error'));
    } finally {
      setDeletingBulk(false);
    }
  };

  const handleClearAllExistingPhotos = async () => {
    if (!event?.id || existingPhotos.length === 0) return;
    if (!window.confirm(`Delete all ${existingPhotos.length} existing photo${existingPhotos.length > 1 ? 's' : ''} from this album so you can upload fresh photos from your computer?`)) return;

    setClearingAll(true);
    setErrorMsg('');
    try {
      const coverWasAlbumPhoto = existingPhotos.some((p) => {
        const pUrl = normalizeImageUrl(typeof p === 'string' ? p : (p.image_url || p.url || ''));
        return Boolean(form.cover_image) && normalizeImageUrl(form.cover_image) === pUrl;
      });
      await galleryService.clearAlbumPhotos(event.id);
      setExistingPhotos([]);
      setSelectedPhotoIds([]);
      if (coverWasAlbumPhoto) {
        isCoverDirtyRef.current = true;
        setForm(prev => ({ ...prev, cover_image: '' }));
        await galleryService.updateEvent(event.id, { ...form, cover_image: '' }).catch(() => {});
      }
      onSave(true);
    } catch (err) {
      setErrorMsg('Failed to delete all album photos: ' + (err.message || 'Unknown error'));
    } finally {
      setClearingAll(false);
    }
  };

  const handleDeleteExistingPhoto = async (photoId) => {
    if (!window.confirm('Are you sure you want to delete this photo from the event album?')) return;
    setErrorMsg('');
    try {
      const targetPhoto = existingPhotos.find((p, idx) => String(p?.id ?? idx) === String(photoId));
      const targetUrl = targetPhoto
        ? normalizeImageUrl(typeof targetPhoto === 'string' ? targetPhoto : (targetPhoto.image_url || targetPhoto.url || ''))
        : '';
      await galleryService.deletePhotoFromEvent(photoId, event.id);
      const remaining = existingPhotos.filter((p, idx) => {
        const itemId = p && p.id !== undefined && p.id !== null ? p.id : idx;
        return String(itemId) !== String(photoId);
      });
      setExistingPhotos(remaining);
      setSelectedPhotoIds(prev => prev.filter(id => id !== String(photoId)));
      if (targetUrl && normalizeImageUrl(form.cover_image) === targetUrl) {
        const nextCover = remaining[0]
          ? normalizeImageUrl(typeof remaining[0] === 'string' ? remaining[0] : (remaining[0].image_url || remaining[0].url || ''))
          : '';
        isCoverDirtyRef.current = true;
        setForm(prev => ({ ...prev, cover_image: nextCover }));
        if (event.id) {
          await galleryService.updateEvent(event.id, { ...form, cover_image: nextCover }).catch(() => {});
        }
      }
      onSave(true);
    } catch (err) {
      setErrorMsg('Failed to delete photo: ' + (err.message || 'Unknown error'));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!form.title.trim() || !form.event_date.trim()) {
      setActiveSubTab('details');
      setErrorMsg('Please fill in both the Event Title and Event Date.');
      return;
    }

    setLoading(true);
    setUploadStatus('Saving album details...');

    try {
      const queuedPhotos = newPhotos
        .map(item => {
          if (typeof item === 'string') return item.trim();
          if (typeof item === 'object' && item !== null) {
            return {
              name: item.name || '',
              url: item.fallbackDataUrl || item.url || item.cleanPath || '',
              fallbackDataUrl: item.fallbackDataUrl || '',
              blob: item.blob || null,
              caption: item.caption || ''
            };
          }
          return '';
        })
        .filter(item => (typeof item === 'string' ? Boolean(item) : Boolean(item.url || item.blob)));

      // Use compact batch size of 3 for fast, reliable multipart uploads on shared hosting
      const BATCH_SIZE = 3;
      let targetEventId = event && event.id ? event.id : null;

      if (targetEventId) {
        await galleryService.updateEvent(targetEventId, form);
      } else {
        const res = await galleryService.addEvent({
          ...form,
          photos: []
        });
        targetEventId = res?.id || res?.event?.id || (typeof res === 'number' ? res : null);
      }

      if (targetEventId && queuedPhotos.length > 0) {
        const totalBatches = Math.ceil(queuedPhotos.length / BATCH_SIZE);
        for (let i = 0; i < queuedPhotos.length; i += BATCH_SIZE) {
          const batch = queuedPhotos.slice(i, i + BATCH_SIZE);
          const batchNum = Math.floor(i / BATCH_SIZE) + 1;
          const startNum = i + 1;
          const endNum = Math.min(i + batch.length, queuedPhotos.length);
          setUploadStatus(`Uploading photos ${startNum}–${endNum} of ${queuedPhotos.length} (batch ${batchNum}/${totalBatches})...`);
          await galleryService.addPhotosToEvent(targetEventId, batch);
        }
      }

      setLoading(false);
      setUploadStatus('');
      onSave(false);
      onClose();
    } catch (err) {
      console.error(err);
      setErrorMsg('Error saving event album: ' + (err.message || 'Please check your session or network connection.'));
      setLoading(false);
      setUploadStatus('');
    }
  };

  const displayedExistingCount = loadingExisting
    ? Math.max(existingPhotos.length, Number(event?.photo_count || 0))
    : existingPhotos.length;

  const inputCls = "w-full px-4 py-2.5 bg-white/40 dark:bg-slate-900/35 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-brandSky dark:focus:border-brandSky focus:bg-white/80 dark:focus:bg-slate-900/75 focus:ring-2 focus:ring-brandSky/15 transition-all shadow-sm";
  const labelCls = "text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 block";

  const modalSubHeader = event ? (
    <div className="flex items-center gap-2 -mb-px">
      <button
        type="button"
        onClick={() => setActiveSubTab('details')}
        className={`px-4 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
          activeSubTab === 'details'
            ? 'border-brandSky text-brandSky'
            : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
        }`}
      >
        Album Details
      </button>
      <button
        type="button"
        onClick={() => setActiveSubTab('photos')}
        className={`px-4 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
          activeSubTab === 'photos'
            ? 'border-brandSky text-brandSky'
            : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
        }`}
      >
        Album Photos ({displayedExistingCount + newPhotos.length})
      </button>
    </div>
  ) : null;

  const modalFooter = !loading ? (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="text-[11px] font-medium text-slate-400 dark:text-slate-400">
        {displayedExistingCount > 0 && (
          <span>{displayedExistingCount} saved photo{displayedExistingCount === 1 ? '' : 's'}</span>
        )}
        {newPhotos.length > 0 && (
          <span className="text-brandSky font-bold">
            {displayedExistingCount > 0 ? ' • ' : ''}
            {newPhotos.length} queued to upload
          </span>
        )}
      </div>
      <div className="flex items-center gap-3 ml-auto">
        <button
          type="button"
          onClick={onClose}
          className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors uppercase tracking-wider cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          form="event-album-form"
          className="px-5 py-2.5 bg-gradient-to-r from-brandBlue to-brandSky text-white rounded-xl font-headline font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer"
        >
          {newPhotos.length > 0 ? `Save & Upload (${newPhotos.length})` : 'Save Album'}
        </button>
      </div>
    </div>
  ) : null;

  return (
    <FormModal
      open={open}
      onClose={onClose}
      title={event ? 'Edit Event Album' : 'Create Event Album'}
      subtitle="Configure event details, cover image, and upload photos from any folder or URL"
      subHeader={modalSubHeader}
      footer={modalFooter}
      maxWidth="max-w-3xl"
    >
      {errorMsg && (
        <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-300 text-xs font-medium flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col justify-center items-center h-56 gap-3">
          <div className="w-10 h-10 border-3 border-brandSky border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300 font-headline uppercase tracking-wider">
            {uploadStatus || 'Saving Album...'}
          </span>
          <span className="text-[11px] text-slate-400">Please do not close this window</span>
        </div>
      ) : (
        <form id="event-album-form" onSubmit={handleSubmit} className="space-y-6 text-left">

          {/* Sub Tab: DETAILS */}
          {activeSubTab === 'details' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className={labelCls}>Event Title</label>
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="e.g. Onam Celebration 2k26"
                    required
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Event Date</label>
                  <input
                    name="event_date"
                    value={form.event_date}
                    onChange={handleChange}
                    placeholder="e.g. September 05, 2026"
                    required
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Status</label>
                <select name="status" value={form.status} onChange={handleChange} className={inputCls}>
                  <option value="published">Published (Visible on /events)</option>
                  <option value="draft">Draft (Hidden from public)</option>
                </select>
              </div>

              <div>
                <label className={labelCls}>Event Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Summarize the event highlights..."
                  rows={4}
                  className="w-full px-4 py-2.5 bg-white/40 dark:bg-slate-900/35 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-brandSky dark:focus:border-brandSky focus:bg-white/80 dark:focus:bg-slate-900/75 focus:ring-2 focus:ring-brandSky/15 transition-all shadow-sm resize-none"
                />
              </div>

              {/* Cover Image Upload or Path/URL */}
              <div className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr] gap-6 items-center">
                <div className="space-y-3">
                  <label className={labelCls}>Cover Photo (Upload from Computer or Image URL)</label>
                  <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-brandSky dark:hover:border-brandSky/60 rounded-2xl p-5 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900/20 transition-all">
                    <Upload className="w-5 h-5 text-slate-400 mb-1.5" />
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      {uploadStatus || 'Upload Cover Photo from Any Folder'}
                    </span>
                    <input
                      type="file"
                      accept="image/*,.webp,.jpg,.jpeg,.png,.gif,.avif,.jfif"
                      onChange={handleCoverFileChange}
                      className="hidden"
                    />
                  </label>
                  <input
                    name="cover_image"
                    value={form.cover_image.startsWith('data:') ? '' : form.cover_image}
                    onChange={handleChange}
                    placeholder={form.cover_image.startsWith('data:') ? 'Uploaded custom image selected' : 'Or paste image URL (https://... or /images/...)'}
                    className={inputCls}
                  />
                </div>
                <div className="w-full flex justify-center">
                  {form.cover_image ? (
                    <div className="relative aspect-[16/10] w-full max-w-[200px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950">
                      <img key={form.cover_image} src={form.cover_image} alt="Cover Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => {
                          isCoverDirtyRef.current = true;
                          setForm(prev => ({ ...prev, cover_image: '' }));
                        }}
                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-red-500 hover:bg-red-600 text-white shadow-md transition-all scale-90 cursor-pointer"
                        title="Remove cover photo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="aspect-[16/10] w-full max-w-[200px] rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-950 flex flex-col justify-center items-center text-slate-400">
                      <ImageIcon className="w-8 h-8 opacity-30 mb-1" />
                      <span className="text-[8px] uppercase font-black tracking-widest">No Cover Photo</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Sub Tab: PHOTOS (ALBUM IMAGES) */}
          {(activeSubTab === 'photos' || !event) && (
            <div className="space-y-6">

              {/* Drag-and-Drop & Multi-File Upload Selector */}
              <div className="space-y-3">
                <label className={labelCls}>Upload Album Photos from Any Location (Drag &amp; Drop or Browse)</label>
                <label
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDropPhotos}
                  className={`flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-6 cursor-pointer transition-all ${
                    isDragging
                      ? 'border-brandSky bg-brandSky/10 scale-[1.01]'
                      : 'border-slate-200 dark:border-slate-800 hover:border-brandSky dark:hover:border-brandSky/60 hover:bg-slate-50 dark:hover:bg-slate-900/20'
                  }`}
                >
                  <Upload className={`w-6 h-6 mb-2 ${isDragging ? 'text-brandSky' : 'text-slate-400'}`} />
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                    {uploadStatus || (isDragging ? 'Drop Images Here to Queue' : 'Select or Drop Files from Any Folder')}
                  </span>
                  <span className="text-[10px] text-slate-400 mt-1">
                    Works from Desktop, Downloads, Phone, USB or any folder • Auto-optimized (JPG, PNG, WEBP, AVIF)
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/*,.webp,.jpg,.jpeg,.png,.gif,.avif,.jfif"
                    onChange={handlePhotosChange}
                    className="hidden"
                  />
                </label>

                {/* Direct Image URL / Path Input */}
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <LinkIcon className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
                      placeholder="Or paste an image URL (https://... or /images/events/...)"
                      className="w-full pl-9 pr-3 py-2 bg-white/40 dark:bg-slate-900/35 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-brandSky"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddPhotoByUrl}
                    disabled={!photoUrlInput.trim()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-brandSky hover:text-white text-slate-700 dark:text-slate-200 text-[11px] font-bold uppercase tracking-wider transition-all disabled:opacity-40 cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add URL
                  </button>
                </div>
              </div>

              {/* Photos lists */}
              <div className="space-y-5">

                {/* New photos pending save */}
                {newPhotos.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-[10px] font-extrabold text-brandSky uppercase tracking-widest">
                        New Upload Queue ({newPhotos.length}) — Click &ldquo;Save Album&rdquo; to Upload
                      </h4>
                      <button
                        type="button"
                        onClick={() => {
                          newPhotos.forEach((it) => revokeObjectUrlIfOwned(it?.url));
                          setNewPhotos([]);
                        }}
                        className="text-[10px] font-bold text-slate-400 hover:text-red-500 uppercase tracking-wider cursor-pointer"
                      >
                        Delete All Queued
                      </button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {newPhotos.map((item, idx) => {
                        const imgSrc = typeof item === 'object' ? (item.cleanPath || item.url) : item;
                        const fileName = typeof item === 'object' ? item.name : '';
                        return (
                          <div key={idx} className="group relative aspect-square rounded-2xl overflow-hidden border border-brandSky/40 bg-slate-950 flex items-center justify-center shadow-md">
                            <img src={imgSrc} alt={fileName || 'New upload preview'} loading="lazy" className="w-full h-full object-cover" />
                            {fileName && (
                              <span className="absolute bottom-2 left-2 right-2 text-[8px] font-medium text-white bg-slate-950/80 px-1.5 py-0.5 rounded truncate backdrop-blur-sm">
                                {fileName}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => removeNewPhoto(idx)}
                              className="absolute top-2 right-2 p-1.5 rounded-lg bg-red-500 hover:bg-red-600 text-white shadow-md scale-95 cursor-pointer z-10 hover:scale-105 transition-transform"
                              title="Remove from upload queue"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Existing photos loading / error / gallery */}
                {event && (
                  <div>
                    {loadingExisting ? (
                      <div className="flex items-center justify-center gap-3 py-10 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40">
                        <div className="w-5 h-5 border-2 border-brandSky border-t-transparent rounded-full animate-spin" />
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          Loading existing album photos...
                        </span>
                      </div>
                    ) : loadPhotosError ? (
                      <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start gap-2.5 text-red-600 dark:text-red-300">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          <div className="text-xs">
                            <p className="font-bold">Could not load existing album photos</p>
                            <p className="text-[11px] opacity-85 mt-0.5">{loadPhotosError}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => loadExistingPhotos(event.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold uppercase tracking-wider cursor-pointer shrink-0"
                        >
                          <RefreshCw className="w-3.5 h-3.5" /> Retry
                        </button>
                      </div>
                    ) : existingPhotos.length > 0 ? (
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                          <h4 className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                            Uploaded Album Photos ({existingPhotos.length})
                          </h4>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={handleSelectAllExisting}
                              className="text-[10px] font-bold text-slate-500 hover:text-brandSky uppercase tracking-wider cursor-pointer px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              {selectedPhotoIds.length === existingPhotos.length ? 'Deselect All' : 'Select All'}
                            </button>
                            {selectedPhotoIds.length > 0 && (
                              <button
                                type="button"
                                disabled={deletingBulk}
                                onClick={handleBulkDeleteExisting}
                                className="inline-flex items-center gap-1 text-[10px] font-bold text-white bg-red-500 hover:bg-red-600 uppercase tracking-wider cursor-pointer px-2.5 py-1 rounded-lg shadow-sm disabled:opacity-50"
                              >
                                <Trash2 className="w-3 h-3" />
                                {deletingBulk ? 'Deleting...' : `Delete (${selectedPhotoIds.length})`}
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={clearingAll}
                              onClick={handleClearAllExistingPhotos}
                              className="inline-flex items-center gap-1 text-[10px] font-bold text-red-600 dark:text-red-400 bg-red-500/10 hover:bg-red-500 hover:text-white border border-red-500/25 uppercase tracking-wider cursor-pointer px-2.5 py-1 rounded-lg transition-colors disabled:opacity-50"
                              title="Delete all existing photos from this album so you can upload fresh ones"
                            >
                              <Trash2 className="w-3 h-3" />
                              {clearingAll ? 'Deleting All...' : 'Delete All'}
                            </button>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                          {existingPhotos.map((photo, pIdx) => {
                            const rawUrl = typeof photo === 'string' ? photo : (photo.image_url || photo.url || '');
                            const photoId = photo && photo.id !== undefined && photo.id !== null ? photo.id : pIdx;
                            const isCover = Boolean(form.cover_image) && form.cover_image === normalizeImageUrl(rawUrl);
                            const isSelected = selectedPhotoIds.includes(String(photoId));
                            return (
                              <ExistingPhotoCard
                                key={`${photo.id ?? 'p'}-${pIdx}`}
                                photo={photo}
                                pIdx={pIdx}
                                isCover={isCover}
                                isSelected={isSelected}
                                onToggleSelect={toggleSelectPhoto}
                                onDelete={handleDeleteExistingPhoto}
                                onSetCover={(url) => {
                                  isCoverDirtyRef.current = true;
                                  setForm(prev => ({ ...prev, cover_image: url }));
                                }}
                              />
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="py-8 px-4 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/20">
                        <ImageIcon className="w-7 h-7 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          No photos in this album yet. Upload files above to add photos!
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </form>
      )}
    </FormModal>
  );
}
