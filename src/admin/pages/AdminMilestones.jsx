import React, { useState, useEffect } from 'react';
import {
  Plus, Pencil, Trash2, Image as ImageIcon, ImageOff, ArrowUp, ArrowDown,
  AlertCircle, CheckCircle2, ExternalLink, RefreshCw
} from 'lucide-react';
import DataTable from '../components/DataTable';
import MilestoneFormModal from '../components/MilestoneFormModal';
import { milestoneService } from '../../services/milestoneService';
import { normalizeImageUrl } from '../../services/galleryService';
import { resolveMilestoneFallbackImage } from '../../data/milestonesData';

function MilestonePreviewThumb({ row, onMissingUpload }) {
  const [fallbackMode, setFallbackMode] = useState(false);
  const [hardFailed, setHardFailed] = useState(false);
  const primarySrc = normalizeImageUrl(row.cover_image);

  useEffect(() => {
    setFallbackMode(false);
    setHardFailed(false);
  }, [primarySrc]);

  if (!primarySrc || hardFailed) {
    return (
      <div className="w-14 h-10 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shrink-0 shadow-xs flex flex-col items-center justify-center text-slate-400">
        {hardFailed ? <ImageOff className="w-3.5 h-3.5 text-amber-500" /> : <span className="text-[9px] font-bold">NO IMG</span>}
      </div>
    );
  }

  const activeSrc = fallbackMode ? resolveMilestoneFallbackImage(row, 0) : primarySrc;

  return (
    <div
      className="relative w-14 h-10 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shrink-0 shadow-xs"
      title={fallbackMode ? 'Server upload missing (404) — showing bundled archive photo' : row.title}
    >
      <img
        src={activeSrc}
        alt={row.title}
        onError={() => {
          if (!fallbackMode) {
            if (primarySrc.includes('/uploads/') && onMissingUpload) {
              onMissingUpload();
            }
            setFallbackMode(true);
          } else {
            setHardFailed(true);
          }
        }}
        className="w-full h-full object-cover"
      />
      {fallbackMode && (
        <span className="absolute bottom-0.5 right-0.5 px-1 py-px rounded bg-amber-500/90 text-white text-[7px] font-extrabold tracking-wide">
          404
        </span>
      )}
    </div>
  );
}

export default function AdminMilestones() {
  const [milestones, setMilestones] = useState([]);
  const [visibilityFilter, setVisibilityFilter] = useState('all'); // 'all' | 'published' | 'hidden'
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalInitialTab, setModalInitialTab] = useState('details');
  const [editingItem, setEditingItem] = useState(null);
  const [seeding, setSeeding] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [hasMissingUploads, setHasMissingUploads] = useState(false);

  const showToast = (type, text) => {
    setFeedback({ type, text });
    if (type === 'success') {
      setTimeout(() => {
        setFeedback((prev) => (prev && prev.text === text ? null : prev));
      }, 4500);
    }
  };

  const loadMilestones = (silent = false) => {
    if (!silent) setLoading(true);
    milestoneService
      .getAdminMilestones()
      .then((data) => {
        setMilestones(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error loading milestones:', err);
        showToast('error', 'Failed to load milestones: ' + (err.message || 'Server error'));
        setLoading(false);
      });
  };

  useEffect(() => {
    loadMilestones();
  }, []);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setModalInitialTab('details');
    setModalOpen(true);
  };

  const handleOpenEdit = (item, tab = 'details') => {
    setEditingItem(item);
    setModalInitialTab(tab);
    setModalOpen(true);
  };

  const handleSaveMilestone = async (payload, onUploadProgress) => {
    const newPhotos = Array.isArray(payload.new_photos) ? payload.new_photos : [];
    const coverNewIdx = Number.isInteger(payload.cover_new_photo_idx) ? payload.cover_new_photo_idx : -1;

    const metaPayload = {
      year: payload.year,
      title: payload.title,
      subtitle: payload.subtitle,
      description: payload.description,
      cover_image: payload.cover_image,
      keep_existing_cover: payload.keep_existing_cover,
      cover_blob: payload.cover_blob,
      cover_name: payload.cover_name,
      sort_order: payload.sort_order,
      is_visible: payload.is_visible,
      ...(editingItem && editingItem.id
        ? (payload.existing_photos_dirty ? { photos: payload.existing_photos } : {})
        : { photos: [] })
    };

    let targetId = editingItem?.id || null;
    let savedMilestone = null;
    if (targetId) {
      savedMilestone = await milestoneService.updateMilestone(targetId, metaPayload);
    } else {
      savedMilestone = await milestoneService.createMilestone(metaPayload);
      targetId = savedMilestone?.id || null;
    }

    if (targetId && newPhotos.length > 0) {
      try {
        const snapshot = {
          ...(savedMilestone || editingItem || {}),
          ...metaPayload,
          id: targetId,
          photos: Array.isArray(savedMilestone?.photos)
            ? savedMilestone.photos
            : (Array.isArray(payload.existing_photos) ? payload.existing_photos : [])
        };
        const upRes = await milestoneService.uploadMilestonePhotos(
          targetId,
          newPhotos,
          onUploadProgress,
          snapshot
        );
        if (coverNewIdx >= 0 && upRes?.addedByInputIdx?.[coverNewIdx]?.image_url) {
          await milestoneService.updateMilestone(targetId, {
            year: payload.year,
            title: payload.title,
            cover_image: upRes.addedByInputIdx[coverNewIdx].image_url
          });
        }
      } catch (uploadErr) {
        loadMilestones(true);
        throw uploadErr;
      }
    }

    showToast(
      'success',
      editingItem && editingItem.id
        ? `Updated milestone "${payload.year} – ${payload.title}".`
        : `Added new milestone "${payload.year} – ${payload.title}".`
    );
    loadMilestones(true);
  };

  const handleToggleVisibility = async (row) => {
    const nextVisible = !row.is_visible;
    const prev = milestones;
    setMilestones((list) =>
      list.map((m) => (String(m.id) === String(row.id) ? { ...m, is_visible: nextVisible } : m))
    );
    try {
      await milestoneService.updateMilestone(row.id, { is_visible: nextVisible });
      showToast(
        'success',
        nextVisible
          ? `"${row.year} – ${row.title}" is now visible on /about/milestones-legacy.`
          : `"${row.year} – ${row.title}" hidden from public timeline.`
      );
      loadMilestones(true);
    } catch (err) {
      setMilestones(prev);
      showToast('error', 'Could not update visibility: ' + (err.message || 'Server error'));
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Delete milestone "${row.year} – ${row.title}"? This action removes it from the public timeline.`)) {
      return;
    }
    const prev = milestones;
    setMilestones((list) => list.filter((m) => String(m.id) !== String(row.id)));
    try {
      await milestoneService.deleteMilestone(row.id);
      showToast('success', `Deleted milestone "${row.year} – ${row.title}".`);
      loadMilestones(true);
    } catch (err) {
      setMilestones(prev);
      showToast('error', 'Delete failed: ' + (err.message || 'Server error'));
    }
  };

  const handleMoveOrder = async (row, direction) => {
    const idx = milestones.findIndex((m) => String(m.id) === String(row.id));
    if (idx < 0) return;
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= milestones.length) return;

    const reordered = [...milestones];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(swapIdx, 0, moved);

    setMilestones(reordered);
    try {
      await milestoneService.reorderMilestones(reordered);
      showToast('success', `Updated timeline position for "${row.year} – ${row.title}".`);
      loadMilestones(true);
    } catch (err) {
      showToast('error', 'Reorder failed: ' + (err.message || 'Server error'));
      loadMilestones(true);
    }
  };

  const handleRestoreDefaults = async () => {
    if (!window.confirm('Restore all 10 original heritage milestones? Any custom changes or extra milestones will be replaced with defaults.')) {
      return;
    }
    setSeeding(true);
    try {
      const list = await milestoneService.seedDefaults();
      setMilestones(Array.isArray(list) ? list : []);
      showToast('success', 'Restored all 10 heritage milestones cleanly.');
    } catch (err) {
      showToast('error', 'Failed to restore default milestones: ' + (err.message || 'Server error'));
    } finally {
      setSeeding(false);
    }
  };

  const publishedCount = milestones.filter((m) => m.is_visible).length;
  const hiddenCount = milestones.filter((m) => !m.is_visible).length;
  const filtered = visibilityFilter === 'all'
    ? milestones
    : milestones.filter((m) => (visibilityFilter === 'published' ? m.is_visible : !m.is_visible));

  const columns = [
    {
      key: 'sort_order',
      label: 'Order',
      sortable: false,
      width: '88px',
      render: (row) => {
        const idx = milestones.findIndex((m) => String(m.id) === String(row.id));
        return (
          <div className="flex items-center gap-1">
            <span className="font-headline font-extrabold text-xs text-slate-500 w-5">
              #{idx + 1}
            </span>
            <div className="flex flex-col gap-0.5">
              <button
                type="button"
                disabled={idx <= 0}
                onClick={(e) => {
                  e.stopPropagation();
                  handleMoveOrder(row, 'up');
                }}
                className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30 cursor-pointer"
                title="Move Up"
              >
                <ArrowUp className="w-3 h-3" />
              </button>
              <button
                type="button"
                disabled={idx >= milestones.length - 1}
                onClick={(e) => {
                  e.stopPropagation();
                  handleMoveOrder(row, 'down');
                }}
                className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30 cursor-pointer"
                title="Move Down"
              >
                <ArrowDown className="w-3 h-3" />
              </button>
            </div>
          </div>
        );
      }
    },
    {
      key: 'cover_image',
      label: 'Preview',
      sortable: false,
      width: '74px',
      render: (row) => (
        <MilestonePreviewThumb row={row} onMissingUpload={() => setHasMissingUploads(true)} />
      )
    },
    {
      key: 'year',
      label: 'Year',
      width: '90px',
      render: (row) => (
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-gradient-to-r from-brandBlue to-brandSky text-white font-headline font-extrabold text-xs shadow-xs">
          {row.year}
        </span>
      )
    },
    {
      key: 'title',
      label: 'Milestone Title & Narrative',
      render: (row) => (
        <div className="max-w-[340px]">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800 dark:text-white text-xs sm:text-sm line-clamp-1">
              {row.title}
            </span>
          </div>
          {row.subtitle && (
            <span className="text-[10px] font-bold uppercase tracking-wider text-brandBlue dark:text-brandSky block mt-0.5">
              {row.subtitle}
            </span>
          )}
          <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium block mt-0.5 line-clamp-2 leading-snug">
            {row.description || 'No description'}
          </span>
        </div>
      )
    },
    {
      key: 'photo_count',
      label: 'Album',
      render: (row) => {
        const count = Array.isArray(row.photos) ? row.photos.length : row.photo_count || 0;
        return (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleOpenEdit(row, 'photos');
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-brandSky/10 hover:bg-brandSky/20 text-brandSky transition-colors cursor-pointer"
          >
            <ImageIcon className="w-3 h-3" />
            <span>{count} {count === 1 ? 'Photo' : 'Photos'}</span>
          </button>
        );
      }
    },
    {
      key: 'is_visible',
      label: 'Status',
      render: (row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleToggleVisibility(row);
          }}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-headline font-extrabold uppercase tracking-wider border transition-all cursor-pointer ${
            row.is_visible
              ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-400'
              : 'bg-amber-500/10 text-amber-600 border-amber-500/30 hover:bg-amber-500/20 dark:bg-amber-500/20 dark:text-amber-400'
          }`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${row.is_visible ? 'bg-emerald-500' : 'bg-amber-500'}`} />
          {row.is_visible ? 'Visible' : 'Hidden'}
        </button>
      )
    }
  ];

  return (
    <div className="space-y-6 text-left font-body">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline font-extrabold text-xl text-slate-800 dark:text-white tracking-tight">
            Milestones &amp; Legacy Timeline
          </h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-1">
            Manage years, story narratives, ordering, and multi-photo galleries for Section 2 of /about/milestones-legacy
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="/about/milestones-legacy"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Live Page</span>
          </a>

          <button
            type="button"
            disabled={seeding}
            onClick={handleRestoreDefaults}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-brandSky text-slate-700 dark:text-slate-300 text-xs font-bold transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${seeding ? 'animate-spin' : ''}`} />
            <span>Restore Defaults</span>
          </button>

          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-brandBlue to-brandSky text-white font-headline font-bold text-xs rounded-xl shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer shrink-0 uppercase tracking-wider"
          >
            <Plus className="w-4 h-4" />
            <span>Add Milestone</span>
          </button>
        </div>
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

      {hasMissingUploads && (
        <div className="p-3.5 rounded-xl border bg-amber-500/10 border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-medium flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          <span>
            Milestone image files in <code className="font-mono font-bold">/uploads/milestones/</code> returned HTTP 404 on the server. Showing local archive fallbacks where available — restore your server <code className="font-mono font-bold">uploads/</code> folder or re-upload covers/photos.
          </span>
        </div>
      )}

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'all', label: `All Milestones (${milestones.length})` },
          { id: 'published', label: `Visible (${publishedCount})` },
          { id: 'hidden', label: `Hidden (${hiddenCount})` }
        ].map((tab) => {
          const isActive = visibilityFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setVisibilityFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-[11px] font-headline font-bold uppercase tracking-wider transition-all cursor-pointer border ${
                isActive
                  ? tab.id === 'hidden'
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

      {/* Milestones Table */}
      {loading && milestones.length === 0 ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-3 border-brandSky border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={filtered}
          searchKeys={['year', 'title', 'subtitle', 'description']}
          pageSize={12}
          emptyMessage="No milestones found. Click 'Add Milestone' or 'Restore Defaults' to populate the timeline."
          actions={(row) => (
            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => handleOpenEdit(row, 'photos')}
                className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-brandSky/15 text-slate-600 dark:text-slate-400 hover:text-brandSky flex items-center justify-center transition-colors cursor-pointer"
                title="Manage Milestone Photos"
              >
                <ImageIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleOpenEdit(row, 'details')}
                className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-brandBlue/10 text-slate-600 dark:text-slate-400 hover:text-brandBlue dark:hover:text-brandSky flex items-center justify-center transition-colors cursor-pointer"
                title="Edit Milestone Details"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(row)}
                className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-500/10 text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 flex items-center justify-center transition-colors cursor-pointer"
                title="Delete Milestone"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        />
      )}

      {/* Create / Edit Modal */}
      <MilestoneFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveMilestone}
        onPhotosChanged={() => loadMilestones(true)}
        milestone={editingItem}
        initialTab={modalInitialTab}
      />
    </div>
  );
}
