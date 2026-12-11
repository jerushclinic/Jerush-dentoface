import React, { useState, useEffect, useRef } from 'react';
import {
  Plus, Pencil, Trash2, Image as ImageIcon, Calendar, Cpu,
  Upload, AlertCircle, CheckCircle2, ExternalLink, CheckSquare,
  Square, Link as LinkIcon, RefreshCw, Home, Star
} from 'lucide-react';
import { motion } from 'framer-motion';
import DataTable from '../components/DataTable';
import FormModal from '../components/FormModal';
import EventFormModal, { compressImageFile } from '../components/EventFormModal';
import {
  galleryService,
  TECHNOLOGY_UNITS,
  SELECTABLE_TECHNOLOGY_UNITS,
  getTechnologyUnitLabel,
  normalizeImageUrl
} from '../../services/galleryService';

const UNIT_BADGE_COLORS = {
  'dental-unit': 'bg-blue-50 text-brandBlue border-blue-200/80 dark:bg-blue-950/40 dark:text-sky-300 dark:border-blue-800/60',
  'cosmetic-unit': 'bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800/60',
  'body-contouring-unit': 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60'
};

export default function AdminGallery() {
  // Main modes: 'events' (Jerush Events) or 'technologies' (Advanced Technologies Gallery)
  const [mainTab, setMainTab] = useState('events');
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', text: string }

  // Advanced Technologies Gallery states
  const [techPhotos, setTechPhotos] = useState([]);
  const [loadingTech, setLoadingTech] = useState(true);
  const [activeUnitTab, setActiveUnitTab] = useState('all');
  const [uploadTargetUnit, setUploadTargetUnit] = useState('dental-unit');
  const [uploadingTech, setUploadingTech] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ done: 0, total: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [selectedTechIds, setSelectedTechIds] = useState([]);
  const [editingTechPhoto, setEditingTechPhoto] = useState(null);
  const [editForm, setEditForm] = useState({ unit: 'dental-unit', caption: '', is_home_cover: false });
  const [savingTechEdit, setSavingTechEdit] = useState(false);
  const [settingCoverId, setSettingCoverId] = useState(null);
  const fileInputRef = useRef(null);

  // Jerush Events states
  const [events, setEvents] = useState([]);
  const [eventStatusFilter, setEventStatusFilter] = useState('all'); // 'all' | 'published' | 'draft'
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [eventModalInitialTab, setEventModalInitialTab] = useState('details');
  const [editingEvent, setEditingEvent] = useState(null);

  const showToast = (type, text) => {
    setFeedback({ type, text });
    if (type === 'success') {
      setTimeout(() => {
        setFeedback((prev) => (prev && prev.text === text ? null : prev));
      }, 4500);
    }
  };

  // Fetch Events (includes both Published & Draft albums for Admin)
  const fetchEvents = (silent = false) => {
    if (!silent) setLoadingEvents(true);
    galleryService.getAdminEvents()
      .then((data) => {
        setEvents(data || []);
        setLoadingEvents(false);
      })
      .catch((err) => {
        console.error('Error loading events in admin:', err);
        showToast('error', 'Could not load event albums: ' + (err.message || 'Server error'));
        setLoadingEvents(false);
      });
  };

  // Fetch Advanced Technologies Gallery photos
  const fetchTechPhotos = (silent = false) => {
    if (!silent) setLoadingTech(true);
    galleryService.getTechnologyPhotos()
      .then((data) => {
        setTechPhotos(Array.isArray(data) ? data : []);
        setLoadingTech(false);
      })
      .catch((err) => {
        console.error('Error loading technology photos:', err);
        showToast('error', 'Could not load technology gallery photos: ' + (err.message || 'Server error'));
        setLoadingTech(false);
      });
  };

  useEffect(() => {
    if (mainTab === 'events') {
      fetchEvents();
    } else {
      fetchTechPhotos();
    }
  }, [mainTab]);

  // Keep upload unit aligned when switching to a specific unit filter tab
  const handleSelectUnitTab = (unitId) => {
    setActiveUnitTab(unitId);
    setSelectedTechIds([]);
    if (unitId !== 'all') {
      setUploadTargetUnit(unitId);
    }
  };

  // Instant multi-file upload from computer (click or drag-and-drop)
  const processAndUploadFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter(Boolean);
    if (files.length === 0) return;

    setUploadingTech(true);
    setUploadProgress({ done: 0, total: files.length });

    try {
      const prepared = [];
      const CHUNK = 3;
      for (let i = 0; i < files.length; i += CHUNK) {
        const slice = files.slice(i, i + CHUNK);
        const results = await Promise.all(slice.map((f) => compressImageFile(f, 1600, 0.82)));
        results.forEach((compressed, idx) => {
          if (compressed?.blob || compressed?.url) {
            prepared.push({
              blob: compressed.blob || null,
              url: compressed.url || '',
              name: compressed.name || slice[idx]?.name || 'tech.jpg',
              caption: ''
            });
          }
        });
      }

      if (prepared.length === 0) {
        showToast('error', 'No valid image files were selected. Please choose JPG, PNG, or WebP files.');
        return;
      }

      const res = await galleryService.addTechnologyPhotos(
        prepared,
        uploadTargetUnit,
        (done, total) => setUploadProgress({ done, total })
      );

      const addedCount = Array.isArray(res?.items) ? res.items.length : prepared.length;
      if (Array.isArray(res?.items) && res.items.length > 0) {
        setTechPhotos((prev) => [...[...res.items].reverse(), ...prev]);
      }
      await fetchTechPhotos(true);
      showToast(
        'success',
        `Uploaded ${addedCount} photo${addedCount === 1 ? '' : 's'} to ${getTechnologyUnitLabel(uploadTargetUnit)} — now live on /technologies.`
      );
    } catch (err) {
      console.error('Technology photo upload failed:', err);
      showToast('error', 'Upload failed: ' + (err.message || 'Please check your session and try again.'));
    } finally {
      setUploadingTech(false);
      setUploadProgress({ done: 0, total: 0 });
    }
  };

  const handleFileInputChange = (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length > 0) {
      processAndUploadFiles(files);
    }
  };

  const handleDropFiles = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (uploadingTech) return;
    if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
      processAndUploadFiles(e.dataTransfer.files);
    }
  };

  const handleAddPhotoByUrl = async (e) => {
    e.preventDefault();
    const cleanUrl = urlInput.trim();
    if (!cleanUrl) return;

    setUploadingTech(true);
    setUploadProgress({ done: 0, total: 1 });
    try {
      const res = await galleryService.addTechnologyPhotos(
        [{ url: cleanUrl, caption: '' }],
        uploadTargetUnit
      );
      if (Array.isArray(res?.items) && res.items.length > 0) {
        setTechPhotos((prev) => [...res.items, ...prev]);
      }
      setUrlInput('');
      fetchTechPhotos(true);
      showToast('success', `Photo added to ${getTechnologyUnitLabel(uploadTargetUnit)} — now live on /technologies.`);
    } catch (err) {
      showToast('error', 'Failed to add image URL: ' + (err.message || 'Please try again.'));
    } finally {
      setUploadingTech(false);
      setUploadProgress({ done: 0, total: 0 });
    }
  };

  const openEditTechPhoto = (photo) => {
    setEditingTechPhoto(photo);
    setEditForm({
      unit: photo.unit || 'dental-unit',
      caption: photo.caption || '',
      is_home_cover: Boolean(photo.is_home_cover)
    });
  };

  const handleToggleHomeCover = async (photo) => {
    if (!photo || settingCoverId !== null) return;
    const nextActive = !Boolean(photo.is_home_cover);
    const unitLabel = getTechnologyUnitLabel(photo.unit);
    const prevSnapshot = techPhotos;

    setSettingCoverId(String(photo.id));
    setTechPhotos((prev) =>
      prev.map((p) => {
        if (p.unit !== photo.unit) return p;
        return { ...p, is_home_cover: nextActive && String(p.id) === String(photo.id) };
      })
    );

    try {
      await galleryService.setTechnologyHomeCover(photo.id, {
        unit: photo.unit,
        active: nextActive
      });
      showToast(
        'success',
        nextActive
          ? `Set as Homepage Cover for ${unitLabel} — now live on the home page.`
          : `Unpinned custom Homepage Cover for ${unitLabel} — now showing the latest uploaded photo.`
      );
    } catch (err) {
      setTechPhotos(prevSnapshot);
      showToast('error', 'Failed to update homepage cover: ' + (err.message || 'Please check your session.'));
    } finally {
      setSettingCoverId(null);
    }
  };

  const handleSaveTechEdit = async (e) => {
    e.preventDefault();
    if (!editingTechPhoto) return;
    setSavingTechEdit(true);
    try {
      const updated = await galleryService.updateTechnologyPhoto(editingTechPhoto.id, editForm);
      const targetUnit = updated?.unit || editForm.unit;
      const isPinned = Boolean(updated?.is_home_cover ?? editForm.is_home_cover);
      setTechPhotos((prev) =>
        prev.map((p) => {
          if (String(p.id) === String(editingTechPhoto.id)) {
            return { ...p, ...updated, unit: targetUnit, is_home_cover: isPinned };
          }
          if (isPinned && p.unit === targetUnit) {
            return { ...p, is_home_cover: false };
          }
          return p;
        })
      );
      setEditingTechPhoto(null);
      showToast(
        'success',
        isPinned
          ? `Saved changes and pinned as ${getTechnologyUnitLabel(targetUnit)} Homepage Cover.`
          : `Updated photo unit to ${getTechnologyUnitLabel(targetUnit)}.`
      );
    } catch (err) {
      showToast('error', 'Failed to update photo: ' + (err.message || 'Please try again.'));
    } finally {
      setSavingTechEdit(false);
    }
  };

  const handleDeleteTechPhoto = async (photo) => {
    if (!window.confirm('Delete this photo from Advanced Technologies gallery?')) return;
    const prevSnapshot = techPhotos;
    setTechPhotos((prev) => prev.filter((p) => String(p.id) !== String(photo.id)));
    setSelectedTechIds((prev) => prev.filter((id) => String(id) !== String(photo.id)));
    try {
      await galleryService.deleteTechnologyPhoto(photo.id);
      showToast('success', 'Photo removed from /technologies.');
    } catch (err) {
      setTechPhotos(prevSnapshot);
      showToast('error', 'Failed to delete photo: ' + (err.message || 'Please check your session.'));
    }
  };

  const toggleSelectTechPhoto = (id) => {
    const key = String(id);
    setSelectedTechIds((prev) =>
      prev.includes(key) ? prev.filter((v) => v !== key) : [...prev, key]
    );
  };

  const handleBulkDeleteTech = async () => {
    if (selectedTechIds.length === 0) return;
    if (!window.confirm(`Delete ${selectedTechIds.length} selected photo${selectedTechIds.length === 1 ? '' : 's'} from /technologies?`)) return;
    const idsToDelete = [...selectedTechIds];
    const prevSnapshot = techPhotos;
    setTechPhotos((prev) => prev.filter((p) => !idsToDelete.includes(String(p.id))));
    setSelectedTechIds([]);
    try {
      await galleryService.deleteTechnologyPhotos(idsToDelete);
      showToast('success', `Deleted ${idsToDelete.length} selected photo${idsToDelete.length === 1 ? '' : 's'}.`);
    } catch (err) {
      setTechPhotos(prevSnapshot);
      showToast('error', 'Failed to delete selected photos: ' + (err.message || 'Please check your session.'));
    }
  };

  const handleClearTechUnit = async () => {
    const label = activeUnitTab === 'all' ? 'ALL units' : getTechnologyUnitLabel(activeUnitTab);
    if (!window.confirm(`Remove all photos in ${label}? This cannot be undone.`)) return;
    const prevSnapshot = techPhotos;
    setTechPhotos((prev) => (activeUnitTab === 'all' ? [] : prev.filter((p) => p.unit !== activeUnitTab)));
    setSelectedTechIds([]);
    try {
      await galleryService.clearTechnologyPhotos(activeUnitTab);
      showToast('success', `Cleared all photos in ${label}.`);
    } catch (err) {
      setTechPhotos(prevSnapshot);
      showToast('error', 'Failed to clear photos: ' + (err.message || 'Please try again.'));
    }
  };

  const filteredTechPhotos = activeUnitTab === 'all'
    ? techPhotos
    : techPhotos.filter((p) => p.unit === activeUnitTab);

  const allVisibleSelected =
    filteredTechPhotos.length > 0 &&
    filteredTechPhotos.every((p) => selectedTechIds.includes(String(p.id)));

  const handleToggleSelectAllVisible = () => {
    if (allVisibleSelected) {
      setSelectedTechIds([]);
    } else {
      setSelectedTechIds(filteredTechPhotos.map((p) => String(p.id)));
    }
  };

  // Event CRUD Handlers
  const handleDeleteEvent = async (eventItem) => {
    if (!window.confirm(`Are you sure you want to delete the event album "${eventItem.title}" and all its photos?`)) return;
    const prevSnapshot = events;
    setEvents((prev) => prev.filter((ev) => String(ev.id) !== String(eventItem.id)));
    try {
      await galleryService.deleteEvent(eventItem.id);
      showToast('success', `Deleted event "${eventItem.title}".`);
      fetchEvents(true);
    } catch (err) {
      setEvents(prevSnapshot);
      showToast('error', 'Failed to delete event: ' + (err.message || 'Please check your session.'));
      fetchEvents(true);
    }
  };

  const publishedCount = events.filter((ev) => (ev.status || 'published').toLowerCase() !== 'draft').length;
  const draftCount = events.filter((ev) => (ev.status || 'published').toLowerCase() === 'draft').length;
  const filteredEvents = eventStatusFilter === 'all'
    ? events
    : events.filter((ev) => {
        const st = (ev.status || 'published').toLowerCase();
        return eventStatusFilter === 'draft' ? st === 'draft' : st !== 'draft';
      });

  // Event Status Toggle Handler (Instant 1-click Draft / Published)
  const handleToggleStatus = async (row) => {
    const currentStatus = (row.status || 'published').toLowerCase();
    const newStatus = currentStatus === 'draft' ? 'published' : 'draft';
    const prevSnapshot = events;
    setEvents((prev) => prev.map((item) => (String(item.id) === String(row.id) ? { ...item, status: newStatus } : item)));
    try {
      await galleryService.updateEvent(row.id, {
        title: row.title,
        event_date: row.event_date,
        description: row.description || '',
        cover_image: row.cover_image || '',
        status: newStatus
      });
      showToast(
        'success',
        newStatus === 'draft'
          ? `"${row.title}" moved to DRAFT (hidden on /events, still visible here in Admin).`
          : `"${row.title}" is now PUBLISHED and live on /events.`
      );
      fetchEvents(true);
    } catch (err) {
      console.error('Failed to toggle status:', err);
      setEvents(prevSnapshot);
      showToast('error', 'Failed to update event status: ' + (err.message || 'Session may have expired.'));
      fetchEvents(true);
    }
  };

  const inputCls = 'w-full px-4 py-2.5 bg-white/70 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800/80 rounded-xl text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-brandSky focus:ring-2 focus:ring-brandSky/15 transition-all shadow-sm';
  const labelCls = 'text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 block';

  const eventColumns = [
    {
      key: 'cover_image',
      label: 'Cover Image',
      sortable: false,
      width: '70px',
      render: (row) => (
        <div className="w-12 h-8 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
          {row.cover_image ? (
            <img src={row.cover_image} alt={row.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-slate-200 dark:bg-slate-900 flex items-center justify-center text-[8px] font-bold text-slate-400">
              NO IMG
            </div>
          )}
        </div>
      )
    },
    {
      key: 'title',
      label: 'Event Album Title',
      render: (row) => (
        <div className="flex flex-col text-left max-w-[280px]">
          <span className="font-bold text-slate-800 dark:text-white line-clamp-1">{row.title}</span>
          <span className="text-[10px] text-slate-400 font-semibold line-clamp-2 mt-0.5 leading-snug">{row.description || 'No description'}</span>
        </div>
      )
    },
    {
      key: 'event_date',
      label: 'Event Date',
      render: (row) => (
        <span className="text-slate-500 dark:text-slate-400 text-xs font-semibold">{row.event_date}</span>
      )
    },
    {
      key: 'photo_count',
      label: 'Photos count',
      render: (row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setEditingEvent(row);
            setEventModalInitialTab('photos');
            setEventModalOpen(true);
          }}
          className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-brandSky/10 hover:bg-brandSky/20 text-brandSky dark:bg-brandSky/20 transition-colors cursor-pointer"
          title="Click to manage or upload album photos"
        >
          {row.photo_count !== undefined && row.photo_count !== null ? row.photo_count : (row.photos ? row.photos.length : 0)} Photos
        </button>
      )
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => {
        const isPublished = row.status === 'published' || !row.status;
        return (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); handleToggleStatus(row); }}
            className={`inline-flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
              isPublished
                ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-400'
                : 'bg-amber-500/10 text-amber-600 border-amber-500/30 hover:bg-amber-500/20 dark:bg-amber-500/20 dark:text-amber-400'
            }`}
            title="Click to toggle Published / Draft"
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isPublished ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            {isPublished ? 'PUBLISHED' : 'DRAFT'}
          </button>
        );
      }
    }
  ];

  return (
    <div className="space-y-6 relative z-10 text-left">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-headline font-extrabold text-xl text-slate-800 dark:text-white">
            Gallery &amp; Events
          </h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-1">
            Manage Jerush Event albums and Advanced Technologies unit gallery photos
          </p>
        </div>

        {mainTab === 'events' ? (
          <button
            type="button"
            onClick={() => { setEditingEvent(null); setEventModalInitialTab('details'); setEventModalOpen(true); }}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-brandBlue to-brandSky text-white rounded-xl font-headline font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer border-none"
          >
            <Plus className="w-3.5 h-3.5" /> Create Event Album
          </button>
        ) : (
          <div className="flex items-center gap-2.5">
            <a
              href="/technologies"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-brandSky hover:text-brandBlue rounded-xl font-headline font-bold text-xs uppercase tracking-wider shadow-sm transition-all"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>View Live Page</span>
            </a>
            <button
              type="button"
              disabled={uploadingTech}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-brandBlue to-brandSky text-white rounded-xl font-headline font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all active:scale-95 disabled:opacity-60 cursor-pointer border-none"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{uploadingTech ? `Uploading ${uploadProgress.done}/${uploadProgress.total}...` : 'Upload Photos'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-3 ${
            feedback.type === 'error'
              ? 'bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-300'
              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-300'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'error' ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-[10px] font-bold uppercase tracking-wider opacity-75 hover:opacity-100 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Switcher Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800/80 pb-3">
        <button
          type="button"
          onClick={() => setMainTab('events')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border ${
            mainTab === 'events'
              ? 'bg-brandSky/10 text-brandBlue dark:text-brandSky border-brandSky/30 dark:bg-brandSky/20'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          <Calendar className="w-4 h-4" />
          Jerush Events
        </button>

        <button
          type="button"
          onClick={() => setMainTab('technologies')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border ${
            mainTab === 'technologies'
              ? 'bg-brandSky/10 text-brandBlue dark:text-brandSky border-brandSky/30 dark:bg-brandSky/20'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          <Cpu className="w-4 h-4" />
          Advanced Technologies
        </button>
      </div>

      {/* SECTION 1: JERUSH EVENTS */}
      {mainTab === 'events' && (
        <div className="space-y-5">
          {/* Status Filter Bar: All / Published / Drafts */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: `All Albums (${events.length})` },
              { id: 'published', label: `Published (${publishedCount})` },
              { id: 'draft', label: `Drafts (${draftCount})` }
            ].map((tab) => {
              const isActive = eventStatusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setEventStatusFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-[11px] font-headline font-bold uppercase tracking-wider transition-all cursor-pointer border ${
                    isActive
                      ? tab.id === 'draft'
                        ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                        : 'bg-gradient-to-r from-brandBlue to-brandSky text-white border-transparent shadow-sm'
                      : 'bg-white/70 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-brandSky/50'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {loadingEvents && events.length === 0 ? (
            <div className="flex items-center justify-center h-48">
              <div className="w-8 h-8 border-3 border-brandSky border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <DataTable
              columns={eventColumns}
              data={filteredEvents}
              searchKeys={['title', 'event_date', 'description']}
              actions={(row) => (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => { setEditingEvent(row); setEventModalInitialTab('photos'); setEventModalOpen(true); }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-brandSky hover:bg-brandSky/10 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Upload / Manage Album Photos"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => { setEditingEvent(row); setEventModalInitialTab('details'); setEventModalOpen(true); }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-brandBlue hover:bg-brandBlue/5 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Edit Album Details & Photos"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteEvent(row)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer"
                    title="Delete Album"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            />
          )}
        </div>
      )}

      {/* SECTION 2: ADVANCED TECHNOLOGIES GALLERY (Instant Multi-Photo Upload) */}
      {mainTab === 'technologies' && (
        <div className="space-y-6">
          {/* Hidden shared multi-file input */}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,.webp,.jpg,.jpeg,.png,.gif,.avif,.jfif"
            onChange={handleFileInputChange}
            className="hidden"
          />

          {/* Instant Multi-Photo Upload Panel */}
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDropFiles}
            className={`rounded-2xl border-2 border-dashed p-5 sm:p-6 transition-all ${
              isDragging
                ? 'border-brandSky bg-sky-50/70 dark:bg-sky-950/25 scale-[1.005]'
                : 'border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60'
            }`}
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brandBlue to-brandSky text-white flex items-center justify-center shrink-0 shadow-md shadow-brandBlue/20">
                  {uploadingTech ? (
                    <RefreshCw className="w-5 h-5 animate-spin" />
                  ) : (
                    <Upload className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h2 className="font-headline font-extrabold text-sm text-slate-800 dark:text-white">
                    Upload Technology Unit Photos (Instant Publish)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Select one or multiple photos from any folder on your computer — or drag &amp; drop here. Uploaded images appear immediately on <span className="font-semibold text-brandBlue dark:text-brandSky">/technologies</span>.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <select
                  aria-label="Target unit for upload"
                  value={uploadTargetUnit}
                  onChange={(e) => setUploadTargetUnit(e.target.value)}
                  disabled={uploadingTech}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-headline font-bold text-slate-800 dark:text-slate-100 outline-none focus:border-brandSky cursor-pointer"
                >
                  {SELECTABLE_TECHNOLOGY_UNITS.map((u) => (
                    <option key={u.id} value={u.id}>
                      Upload to: {u.label}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  disabled={uploadingTech}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-brandBlue to-brandSky text-white rounded-xl font-headline font-bold text-xs uppercase tracking-wider shadow-sm hover:shadow-md transition-all active:scale-95 disabled:opacity-60 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{uploadingTech ? `Uploading ${uploadProgress.done}/${uploadProgress.total}` : 'Choose Files'}</span>
                </button>
              </div>
            </div>

            {/* Optional Paste Image URL row */}
            <form onSubmit={handleAddPhotoByUrl} className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative flex-1">
                <LinkIcon className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  disabled={uploadingTech}
                  placeholder="Or paste an image URL (https://... or /images/...) and click Add URL"
                  className="w-full pl-9 pr-4 py-2 bg-slate-50/80 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-700 dark:text-slate-200 placeholder-slate-400 outline-none focus:border-brandSky transition-all"
                />
              </div>
              <button
                type="submit"
                disabled={uploadingTech || !urlInput.trim()}
                className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-brandBlue text-white text-[11px] font-headline font-bold uppercase tracking-wider transition-colors disabled:opacity-40 cursor-pointer shrink-0"
              >
                Add URL
              </button>
            </form>
          </div>

          {/* Compact Homepage Card Cover Preview Strip */}
          {techPhotos.length > 0 && (
            <div className="bg-white/80 dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-3.5 sm:p-4">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-headline font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  <Home className="w-3.5 h-3.5 text-brandBlue dark:text-brandSky" />
                  Homepage Unit Covers
                </span>
                <span className="text-[10px] font-medium text-slate-400">
                  Click &ldquo;Set as Home Cover&rdquo; on any photo below to pin it
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {SELECTABLE_TECHNOLOGY_UNITS.map((unitObj) => {
                  const unitItems = techPhotos.filter((p) => p.unit === unitObj.id);
                  const pinnedPhoto = unitItems.find((p) => Boolean(p.is_home_cover));
                  const activePhoto = pinnedPhoto || unitItems[0] || null;
                  const isFiltered = activeUnitTab === unitObj.id;
                  return (
                    <button
                      key={unitObj.id}
                      type="button"
                      onClick={() => handleSelectUnitTab(unitObj.id)}
                      className={`flex items-center gap-3 p-2 rounded-xl border text-left transition-all cursor-pointer ${
                        isFiltered
                          ? 'bg-sky-50/70 dark:bg-sky-950/30 border-brandSky/60'
                          : 'bg-slate-50/70 dark:bg-slate-950/50 border-slate-200/70 dark:border-slate-800 hover:border-brandSky/40'
                      }`}
                    >
                      <div className="w-11 h-11 rounded-lg overflow-hidden bg-slate-200 dark:bg-slate-800 shrink-0 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center">
                        {activePhoto ? (
                          <img
                            src={normalizeImageUrl(activePhoto.image_url)}
                            alt={unitObj.label}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-headline font-bold text-slate-800 dark:text-slate-100 truncate">
                          {unitObj.id === 'body-contouring-unit' ? 'Body Fat Reduction' : unitObj.label}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 text-[10px] font-semibold">
                          {pinnedPhoto ? (
                            <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                              <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                              Pinned cover
                            </span>
                          ) : activePhoto ? (
                            <span className="text-slate-400 dark:text-slate-500">Auto (latest photo)</span>
                          ) : (
                            <span className="text-slate-400 dark:text-slate-500">Default fallback</span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4 Unit Filter Tabs + Bulk Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2 relative">
              {TECHNOLOGY_UNITS.map((tab) => {
                const isActive = activeUnitTab === tab.id;
                const count = tab.id === 'all'
                  ? techPhotos.length
                  : techPhotos.filter((p) => p.unit === tab.id).length;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleSelectUnitTab(tab.id)}
                    className={`relative px-4 py-2 rounded-xl text-xs font-headline font-bold uppercase tracking-wider transition-colors duration-200 overflow-hidden cursor-pointer ${
                      isActive
                        ? 'text-white border border-transparent'
                        : 'bg-white/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-brandSky/50 hover:text-brandBlue'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="techAdminTabPill"
                        className="absolute inset-0 bg-gradient-to-r from-brandBlue to-brandSky rounded-xl shadow-md z-0"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                    <span className="relative z-10">{tab.shortLabel} ({count})</span>
                  </button>
                );
              })}
            </div>

            {filteredTechPhotos.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleSelectAllVisible}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:border-brandSky cursor-pointer"
                >
                  {allVisibleSelected ? <CheckSquare className="w-3.5 h-3.5 text-brandBlue" /> : <Square className="w-3.5 h-3.5 text-slate-400" />}
                  <span>{allVisibleSelected ? 'Deselect All' : 'Select All'}</span>
                </button>

                {selectedTechIds.length > 0 && (
                  <button
                    type="button"
                    onClick={handleBulkDeleteTech}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500 hover:bg-red-600 text-white text-[11px] font-bold shadow-xs cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Selected ({selectedTechIds.length})</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleClearTechUnit}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 hover:bg-red-100 text-[11px] font-bold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{activeUnitTab === 'all' ? 'Delete All' : 'Delete Unit'}</span>
                </button>
              </div>
            )}
          </div>

          {/* Unordered Masonry Preview Grid */}
          {loadingTech && techPhotos.length === 0 ? (
            <div className="flex items-center justify-center h-48">
              <div className="w-8 h-8 border-3 border-brandSky border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : filteredTechPhotos.length > 0 ? (
            <div className="columns-2 md:columns-3 lg:columns-4 gap-4 block">
              {filteredTechPhotos.map((photo) => {
                const isSelected = selectedTechIds.includes(String(photo.id));
                const isHomeCover = Boolean(photo.is_home_cover);
                const isUpdatingCover = settingCoverId === String(photo.id);
                const unitLabel = getTechnologyUnitLabel(photo.unit);
                return (
                  <div
                    key={photo.id}
                    className={`break-inside-avoid mb-4 group bg-white dark:bg-slate-900 border rounded-2xl overflow-hidden transition-all duration-200 shadow-sm hover:shadow-lg ${
                      isSelected
                        ? 'border-brandSky ring-2 ring-brandSky/30'
                        : isHomeCover
                          ? 'border-amber-400/90 ring-1 ring-amber-400/35 dark:border-amber-500/70'
                          : 'border-slate-200/90 dark:border-slate-800'
                    }`}
                  >
                    {/* Clean Image Frame (no text over photo) */}
                    <div
                      onClick={() => toggleSelectTechPhoto(photo.id)}
                      className="overflow-hidden bg-slate-100 dark:bg-slate-950 cursor-pointer"
                    >
                      <img
                        src={normalizeImageUrl(photo.image_url)}
                        alt={photo.caption || unitLabel}
                        className="w-full h-auto block transition-transform duration-500 group-hover:scale-[1.03]"
                        loading="eager"
                      />
                    </div>

                    {/* Footer Controls Outside Image */}
                    <div className="px-3 py-2 flex items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => toggleSelectTechPhoto(photo.id)}
                        className="inline-flex items-center gap-1.5 min-w-0 cursor-pointer"
                        title="Select photo"
                      >
                        {isSelected ? (
                          <CheckSquare className="w-3.5 h-3.5 text-brandBlue shrink-0" />
                        ) : (
                          <Square className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        )}
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md border truncate ${
                            UNIT_BADGE_COLORS[photo.unit] || UNIT_BADGE_COLORS['dental-unit']
                          }`}
                        >
                          {unitLabel}
                        </span>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditTechPhoto(photo)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-brandBlue hover:bg-brandBlue/10 transition-colors cursor-pointer"
                          title="Move unit / edit caption"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTechPhoto(photo)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                          title="Delete photo"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* 1-Click Set as Home Cover Strip (outside image) */}
                    <button
                      type="button"
                      disabled={settingCoverId !== null}
                      onClick={() => handleToggleHomeCover(photo)}
                      title={
                        isHomeCover
                          ? 'Pinned as homepage cover — click to switch back to auto (latest)'
                          : `Pin this photo as the homepage card cover for ${unitLabel}`
                      }
                      className={`w-full px-3 py-2 border-t text-[11px] font-headline font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 ${
                        isHomeCover
                          ? 'bg-amber-50 text-amber-700 border-amber-200/80 hover:bg-amber-100/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60'
                          : 'bg-slate-50/70 text-slate-600 border-slate-100 hover:bg-sky-50 hover:text-brandBlue dark:bg-slate-950/40 dark:text-slate-300 dark:border-slate-800 dark:hover:bg-sky-950/30 dark:hover:text-sky-300'
                      }`}
                    >
                      {isUpdatingCover ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Updating...</span>
                        </>
                      ) : isHomeCover ? (
                        <>
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                          <span>Home Cover</span>
                        </>
                      ) : (
                        <>
                          <Home className="w-3.5 h-3.5" />
                          <span>Set as Home Cover</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-16 px-6 text-center bg-white/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 rounded-2xl">
              <ImageIcon className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                No photos uploaded {activeUnitTab === 'all' ? 'yet' : `in ${getTechnologyUnitLabel(activeUnitTab)}`}
              </p>
              <p className="text-xs text-slate-400 mt-1 mb-4">
                Choose photos from your system above to publish them live on /technologies.
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-brandBlue to-brandSky text-white rounded-xl text-xs font-headline font-bold uppercase tracking-wider shadow-sm cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Select Photos from Computer</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Move Unit / Edit Technology Photo Modal */}
      <FormModal
        open={Boolean(editingTechPhoto)}
        onClose={() => setEditingTechPhoto(null)}
        title="Edit Technology Photo"
        subtitle="Move this image to another clinical unit or set an optional alt caption"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSaveTechEdit} className="space-y-4 text-left">
          {editingTechPhoto?.image_url && (
            <div className="rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 max-h-52 flex items-center justify-center">
              <img
                src={normalizeImageUrl(editingTechPhoto.image_url)}
                alt={editForm.caption || 'Preview'}
                className="w-full h-full max-h-52 object-contain"
              />
            </div>
          )}

          <div>
            <label className={labelCls}>Clinical Unit</label>
            <select
              value={editForm.unit}
              onChange={(e) => setEditForm((prev) => ({ ...prev, unit: e.target.value }))}
              className={inputCls}
            >
              {SELECTABLE_TECHNOLOGY_UNITS.map((u) => (
                <option key={u.id} value={u.id}>{u.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Optional Alt Text / Note (SEO only — not shown on image)</label>
            <input
              type="text"
              value={editForm.caption}
              onChange={(e) => setEditForm((prev) => ({ ...prev, caption: e.target.value }))}
              placeholder="e.g. German CAD/CAM 3D Milling Unit"
              className={inputCls}
            />
          </div>

          <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={Boolean(editForm.is_home_cover)}
              onChange={(e) => setEditForm((prev) => ({ ...prev, is_home_cover: e.target.checked }))}
              className="w-4 h-4 rounded accent-amber-500 cursor-pointer"
            />
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Set as Homepage Card Cover for <span className="font-bold text-brandBlue dark:text-brandSky">{getTechnologyUnitLabel(editForm.unit)}</span>
            </span>
          </label>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setEditingTechPhoto(null)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingTechEdit}
              className="px-5 py-2 bg-gradient-to-r from-brandBlue to-brandSky text-white rounded-xl font-headline font-bold text-xs uppercase tracking-wider shadow-sm disabled:opacity-60 cursor-pointer"
            >
              {savingTechEdit ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </FormModal>

      {/* Add/Edit Event Album Modal */}
      <EventFormModal
        open={eventModalOpen}
        onClose={() => setEventModalOpen(false)}
        initialTab={eventModalInitialTab}
        onSave={(isSilentPhotoSync) => {
          fetchEvents(true);
          if (!isSilentPhotoSync) {
            showToast('success', editingEvent ? `Updated "${editingEvent.title}" album.` : 'New event album saved.');
          }
        }}
        event={editingEvent}
      />
    </div>
  );
}
