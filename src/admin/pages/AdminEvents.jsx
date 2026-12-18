import React, { useState, useEffect } from 'react';
import {
  Plus, Pencil, Trash2, Calendar, Image as ImageIcon, ImageOff,
  AlertCircle, CheckCircle2, ExternalLink
} from 'lucide-react';
import DataTable from '../components/DataTable';
import EventFormModal from '../components/EventFormModal';
import { galleryService, toEventSlug, normalizeImageUrl, resolveEventFallbackCover } from '../../services/galleryService';

function EventCoverThumb({ row, onMissingUpload }) {
  const [fallbackMode, setFallbackMode] = useState(false);
  const [hardFailed, setHardFailed] = useState(false);
  const primarySrc = normalizeImageUrl(row.cover_image);

  useEffect(() => {
    setFallbackMode(false);
    setHardFailed(false);
  }, [primarySrc]);

  if (!primarySrc || hardFailed) {
    return (
      <div className="w-12 h-9 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shrink-0 shadow-sm flex items-center justify-center text-slate-400">
        {hardFailed ? <ImageOff className="w-3.5 h-3.5 text-amber-500" /> : <span className="text-[8px] font-bold">NO IMG</span>}
      </div>
    );
  }

  const activeSrc = fallbackMode ? resolveEventFallbackCover(row) : primarySrc;

  return (
    <div
      className="relative w-12 h-9 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shrink-0 shadow-sm"
      title={fallbackMode ? 'Server upload missing (404) — showing bundled event banner' : row.title}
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

export default function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'published' | 'draft'
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalInitialTab, setModalInitialTab] = useState('details');
  const [editingEvent, setEditingEvent] = useState(null);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', text: string }
  const [hasMissingUploads, setHasMissingUploads] = useState(false);

  const showToast = (type, text) => {
    setFeedback({ type, text });
    if (type === 'success') {
      setTimeout(() => {
        setFeedback((prev) => (prev && prev.text === text ? null : prev));
      }, 4000);
    }
  };

  // Load live events (including drafts) from unified MySQL gallery_events table
  const loadEvents = (silent = false) => {
    if (!silent) setLoading(true);
    galleryService.getAdminEvents()
      .then((data) => {
        setEvents(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to fetch events in AdminEvents:', err);
        showToast('error', 'Could not load events: ' + (err.message || 'Server error'));
        setLoading(false);
      });
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleOpenAdd = () => {
    setEditingEvent(null);
    setModalInitialTab('details');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (evt, tab = 'details') => {
    setEditingEvent(evt);
    setModalInitialTab(tab);
    setIsModalOpen(true);
  };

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
          ? `"${row.title}" moved to DRAFT (hidden on /events, visible in Admin).`
          : `"${row.title}" is now PUBLISHED and live on /events.`
      );
      loadEvents(true);
    } catch (err) {
      setEvents(prevSnapshot);
      showToast('error', 'Failed to update status: ' + (err.message || 'Please check your session.'));
      loadEvents(true);
    }
  };

  const publishedCount = events.filter(ev => (ev.status || 'published').toLowerCase() !== 'draft').length;
  const draftCount = events.filter(ev => (ev.status || 'published').toLowerCase() === 'draft').length;
  const filteredEvents = statusFilter === 'all'
    ? events
    : events.filter((ev) => {
        const st = (ev.status || 'published').toLowerCase();
        return statusFilter === 'draft' ? st === 'draft' : st !== 'draft';
      });

  const handleDelete = async (evt) => {
    if (!window.confirm(`Are you sure you want to delete "${evt.title}" and all its album photos?`)) return;
    const prevSnapshot = events;
    setEvents((prev) => prev.filter((item) => String(item.id) !== String(evt.id)));
    try {
      await galleryService.deleteEvent(evt.id);
      showToast('success', `Deleted event "${evt.title}".`);
      loadEvents(true);
    } catch (err) {
      setEvents(prevSnapshot);
      showToast('error', 'Failed to delete event: ' + (err.message || 'Please check your session.'));
      loadEvents(true);
    }
  };

  const columns = [
    {
      key: 'cover_image',
      label: 'Cover',
      sortable: false,
      width: '72px',
      render: (row) => (
        <EventCoverThumb row={row} onMissingUpload={() => setHasMissingUploads(true)} />
      )
    },
    {
      key: 'title',
      label: 'Event Title & Summary',
      render: (row) => (
        <div className="max-w-[300px]">
          <span className="font-bold text-slate-800 dark:text-white block text-xs sm:text-sm line-clamp-1">
            {row.title}
          </span>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium block mt-0.5 line-clamp-2 leading-snug">
            {row.description || 'No description'}
          </span>
        </div>
      )
    },
    {
      key: 'event_date',
      label: 'Event Date',
      render: (row) => (
        <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300 text-xs">
          <Calendar className="w-3.5 h-3.5 text-brandBlue dark:text-brandSky shrink-0" />
          <span>{row.event_date || '—'}</span>
        </div>
      )
    },
    {
      key: 'photo_count',
      label: 'Album Photos',
      render: (row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleOpenEdit(row, 'photos');
          }}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-brandSky/10 hover:bg-brandSky/20 text-brandSky dark:bg-brandSky/20 transition-colors cursor-pointer"
          title="Click to upload or manage photos for this event"
        >
          <ImageIcon className="w-3 h-3" />
          <span>{row.photo_count !== undefined && row.photo_count !== null ? row.photo_count : (row.photos ? row.photos.length : 0)} Photos</span>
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
            onClick={(e) => {
              e.stopPropagation();
              handleToggleStatus(row);
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-headline font-extrabold uppercase tracking-wider border transition-all cursor-pointer ${
              isPublished
                ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-400'
                : 'bg-amber-500/10 text-amber-600 border-amber-500/30 hover:bg-amber-500/20 dark:bg-amber-500/20 dark:text-amber-400'
            }`}
            title="Click to toggle Published / Draft"
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isPublished ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            {isPublished ? 'Published' : 'Draft'}
          </button>
        );
      }
    }
  ];

  return (
    <div className="space-y-6 text-left font-body">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline font-extrabold text-xl text-slate-800 dark:text-white tracking-tight">
            Events &amp; Celebrations
          </h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-1">
            Create events and upload album photos directly — synced live with Gallery and /events
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-brandBlue to-brandSky text-white font-headline font-bold text-xs rounded-xl shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer shrink-0 uppercase tracking-wider"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Event</span>
        </button>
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
            Event album files in <code className="font-mono font-bold">/uploads/events/</code> returned HTTP 404 on the server. Showing local event banners as fallback — restore your server <code className="font-mono font-bold">uploads/</code> folder or re-upload covers/photos.
          </span>
        </div>
      )}

      {/* Status Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'all', label: `All Events (${events.length})` },
          { id: 'published', label: `Published (${publishedCount})` },
          { id: 'draft', label: `Drafts (${draftCount})` }
        ].map((tab) => {
          const isActive = statusFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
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

      {/* Shared Admin DataTable */}
      {loading && events.length === 0 ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-3 border-brandSky border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={filteredEvents}
          searchKeys={['title', 'event_date', 'description']}
          pageSize={10}
          emptyMessage="No celebration events found. Click 'Add New Event' to create one."
          actions={(row) => (
            <div className="flex items-center justify-end gap-1.5">
              <a
                href={`/events/${toEventSlug(row)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-brandSky/15 text-slate-600 dark:text-slate-400 hover:text-brandSky flex items-center justify-center transition-colors"
                title="View Public Album on /events"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                onClick={() => handleOpenEdit(row, 'photos')}
                className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-brandSky/15 text-slate-600 dark:text-slate-400 hover:text-brandSky flex items-center justify-center transition-colors cursor-pointer"
                title="Upload / Manage Album Photos"
              >
                <ImageIcon className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleOpenEdit(row, 'details')}
                className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-brandBlue/10 text-slate-600 dark:text-slate-400 hover:text-brandBlue dark:hover:text-brandSky flex items-center justify-center transition-colors cursor-pointer"
                title="Edit Event Details"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(row)}
                className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-500/10 text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 flex items-center justify-center transition-colors cursor-pointer"
                title="Delete Event"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        />
      )}

      {/* Unified Event Album & Photo Upload Modal */}
      <EventFormModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialTab={modalInitialTab}
        onSave={(isSilentPhotoSync) => {
          loadEvents(true);
          if (!isSilentPhotoSync) {
            showToast('success', editingEvent ? `Updated "${editingEvent.title}" album.` : 'New event album saved.');
          }
        }}
        event={editingEvent}
      />
    </div>
  );
}
