import React, { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Image as ImageIcon, Calendar, Layers, Upload, AlertCircle, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import DataTable from '../components/DataTable';
import FormModal from '../components/FormModal';
import EventFormModal, { compressImageFile } from '../components/EventFormModal';
import { galleryService } from '../../services/galleryService';

const CATEGORY_TABS = ['all', 'clinic', 'treatment', 'before-after'];
const EMPTY_SHOWCASE = { url: '', blob: null, name: '', caption: '', category: 'clinic', type: 'photo' };

export default function AdminGallery() {
  // Main modes: 'events' (Jerush Events) or 'general' (General Showcase)
  const [mainTab, setMainTab] = useState('events');
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', text: string }

  // General Showcase states
  const [generalItems, setGeneralItems] = useState([]);
  const [loadingGeneral, setLoadingGeneral] = useState(true);
  const [activeGeneralTab, setActiveGeneralTab] = useState('all');
  const [generalModalOpen, setGeneralModalOpen] = useState(false);
  const [editingShowcaseId, setEditingShowcaseId] = useState(null);
  const [showcaseForm, setShowcaseForm] = useState(EMPTY_SHOWCASE);
  const [savingShowcase, setSavingShowcase] = useState(false);

  // Jerush Events states
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [eventModalInitialTab, setEventModalInitialTab] = useState('details');
  const [editingEvent, setEditingEvent] = useState(null);

  const showToast = (type, text) => {
    setFeedback({ type, text });
    if (type === 'success') {
      setTimeout(() => {
        setFeedback((prev) => (prev && prev.text === text ? null : prev));
      }, 4000);
    }
  };

  // Fetch Events
  const fetchEvents = (silent = false) => {
    if (!silent) setLoadingEvents(true);
    galleryService.getEvents()
      .then(data => {
        setEvents(data || []);
        setLoadingEvents(false);
      })
      .catch(err => {
        console.error("Error loading events in admin:", err);
        showToast('error', "Could not load event albums: " + (err.message || 'Server error'));
        setLoadingEvents(false);
      });
  };

  // Fetch General Showcase
  const fetchShowcase = (silent = false) => {
    if (!silent) setLoadingGeneral(true);
    galleryService.getShowcaseItems()
      .then(data => {
        setGeneralItems(data || []);
        setLoadingGeneral(false);
      })
      .catch(err => {
        console.error("Error loading showcase photos:", err);
        showToast('error', "Could not load showcase photos: " + (err.message || 'Server error'));
        setLoadingGeneral(false);
      });
  };

  useEffect(() => {
    if (mainTab === 'events') {
      fetchEvents();
    } else {
      fetchShowcase();
    }
  }, [mainTab]);

  // Open Add / Edit Showcase Modal
  const openAddShowcase = () => {
    setEditingShowcaseId(null);
    setShowcaseForm(EMPTY_SHOWCASE);
    setGeneralModalOpen(true);
  };

  const openEditShowcase = (item) => {
    setEditingShowcaseId(item.id);
    setShowcaseForm({
      url: item.url || '',
      blob: null,
      name: '',
      caption: item.caption || '',
      category: item.category || 'clinic',
      type: item.type || 'photo'
    });
    setGeneralModalOpen(true);
  };

  const handleShowcaseFileUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const compressed = await compressImageFile(file, 1400, 0.82);
    if (compressed.url) {
      setShowcaseForm((prev) => ({
        ...prev,
        url: compressed.url,
        blob: compressed.blob || null,
        name: compressed.name || file.name
      }));
    }
  };

  // General Showcase Add / Update Submit
  const handleSaveShowcase = async (e) => {
    e.preventDefault();
    if (!showcaseForm.url.trim()) {
      showToast('error', 'Please upload an image or provide an image URL.');
      return;
    }

    setSavingShowcase(true);
    try {
      if (editingShowcaseId) {
        const updated = await galleryService.updateShowcaseItem(editingShowcaseId, showcaseForm);
        setGeneralItems((prev) =>
          prev.map((item) => (String(item.id) === String(editingShowcaseId) ? { ...item, ...updated } : item))
        );
        showToast('success', 'Showcase photo updated successfully.');
      } else {
        const created = await galleryService.addShowcaseItem(showcaseForm);
        setGeneralItems((prev) => [created, ...prev]);
        showToast('success', 'Showcase photo added to gallery.');
      }
      setShowcaseForm(EMPTY_SHOWCASE);
      setEditingShowcaseId(null);
      setGeneralModalOpen(false);
    } catch (err) {
      showToast('error', 'Failed to save showcase photo: ' + (err.message || 'Please try again.'));
    } finally {
      setSavingShowcase(false);
    }
  };

  const handleDeleteGeneral = async (item) => {
    if (!window.confirm(`Delete "${item.caption || 'this image'}" from general showcase?`)) return;
    const prevSnapshot = generalItems;
    setGeneralItems((prev) => prev.filter((i) => String(i.id) !== String(item.id)));
    try {
      await galleryService.deleteShowcaseItem(item.id);
      showToast('success', 'Showcase photo deleted.');
    } catch (err) {
      setGeneralItems(prevSnapshot);
      showToast('error', 'Failed to delete showcase photo: ' + (err.message || 'Please check your session.'));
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

  const filteredGeneral = activeGeneralTab === 'all'
    ? generalItems
    : generalItems.filter((i) => i.category === activeGeneralTab);

  // Event Status Toggle Handler (Instant 1-click Draft / Published)
  const handleToggleStatus = async (row) => {
    const newStatus = row.status === 'published' || !row.status ? 'draft' : 'published';
    const prevSnapshot = events;
    setEvents(prev => prev.map(item => String(item.id) === String(row.id) ? { ...item, status: newStatus } : item));
    try {
      await galleryService.updateEvent(row.id, {
        title: row.title,
        event_date: row.event_date,
        description: row.description || '',
        cover_image: row.cover_image || '',
        status: newStatus
      });
      showToast('success', `"${row.title}" marked as ${newStatus.toUpperCase()}.`);
    } catch (err) {
      console.error("Failed to toggle status:", err);
      setEvents(prevSnapshot);
      showToast('error', 'Failed to update event status: ' + (err.message || 'Session may have expired.'));
      fetchEvents(true);
    }
  };

  const inputCls = "w-full px-4 py-2.5 bg-white/40 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800/80 rounded-xl text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-brandSky focus:bg-white/70 dark:focus:bg-slate-950/60 transition-all shadow-sm";
  const labelCls = "text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 block";

  const eventColumns = [
    {
      key: 'cover_image', label: 'Cover Image', sortable: false, width: '70px',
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
      key: 'title', label: 'Event Album Title', render: (row) => (
        <div className="flex flex-col text-left max-w-[280px]">
          <span className="font-bold text-slate-800 dark:text-white line-clamp-1">{row.title}</span>
          <span className="text-[10px] text-slate-400 font-semibold line-clamp-2 mt-0.5 leading-snug">{row.description || 'No description'}</span>
        </div>
      )
    },
    {
      key: 'event_date', label: 'Event Date', render: (row) => (
        <span className="text-slate-500 dark:text-slate-400 text-xs font-semibold">{row.event_date}</span>
      )
    },
    {
      key: 'photo_count', label: 'Photos count', render: (row) => (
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
      key: 'status', label: 'Status', render: (row) => {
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
          <h1 className="font-headline font-extrabold text-xl text-slate-800 dark:text-white">Gallery &amp; Events</h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-1">
            Manage Jerush Event albums and general clinical/treatment showcase photos
          </p>
        </div>
        {mainTab === 'events' ? (
          <button
            onClick={() => { setEditingEvent(null); setEventModalInitialTab('details'); setEventModalOpen(true); }}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-brandBlue to-brandSky text-white rounded-xl font-headline font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer border-none"
          >
            <Plus className="w-3.5 h-3.5" /> Create Event Album
          </button>
        ) : (
          <button
            onClick={openAddShowcase}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-brandBlue to-brandSky text-white rounded-xl font-headline font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer border-none"
          >
            <Plus className="w-3.5 h-3.5" /> Add Showcase Photo
          </button>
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
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800/80 pb-3">
        <button
          onClick={() => setMainTab('events')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
            mainTab === 'events'
              ? 'bg-brandSky/10 text-brandSky dark:bg-brandSky/20'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          <Calendar className="w-4 h-4" />
          Jerush Events
        </button>
        <button
          onClick={() => setMainTab('general')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
            mainTab === 'general'
              ? 'bg-brandSky/10 text-brandSky dark:bg-brandSky/20'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          <Layers className="w-4 h-4" />
          General Showcase
        </button>
      </div>

      {/* SECTION 1: JERUSH EVENTS */}
      {mainTab === 'events' && (
        <div className="space-y-6">
          {loadingEvents && events.length === 0 ? (
            <div className="flex items-center justify-center h-48">
              <div className="w-8 h-8 border-3 border-brandSky border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <DataTable
              columns={eventColumns}
              data={events}
              searchKeys={['title', 'event_date', 'description']}
              actions={(row) => (
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => { setEditingEvent(row); setEventModalInitialTab('photos'); setEventModalOpen(true); }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-brandSky hover:bg-brandSky/10 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Upload / Manage Album Photos"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => { setEditingEvent(row); setEventModalInitialTab('details'); setEventModalOpen(true); }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-brandBlue hover:bg-brandBlue/5 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Edit Album Details & Photos"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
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

      {/* SECTION 2: GENERAL SHOWCASE */}
      {mainTab === 'general' && (
        <div className="space-y-6">
          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 relative">
            {CATEGORY_TABS.map((tab) => {
              const isActive = activeGeneralTab === tab;
              const label = tab === 'all'
                ? `All (${generalItems.length})`
                : `${tab.replace('-', '/')} (${generalItems.filter(i => i.category === tab).length})`;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveGeneralTab(tab)}
                  className={`relative px-4 py-2 rounded-xl text-xs font-headline font-bold uppercase tracking-wider transition-colors duration-200 overflow-hidden cursor-pointer ${
                    isActive
                      ? 'text-white border border-transparent'
                      : 'bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border border-white/40 dark:border-slate-800/80 text-slate-500 dark:text-slate-400 hover:bg-white/80 dark:hover:bg-slate-900/80 hover:text-slate-700 dark:hover:text-slate-200'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="galleryTabPill"
                      className="absolute inset-0 bg-gradient-to-r from-brandBlue to-brandSky rounded-xl shadow-md z-0"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>

          {loadingGeneral && generalItems.length === 0 ? (
            <div className="flex items-center justify-center h-48">
              <div className="w-8 h-8 border-3 border-brandSky border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            /* Gallery Grid */
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredGeneral.map((item) => (
                <div key={item.id} className="group relative bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 rounded-2xl overflow-hidden hover:shadow-xl hover:shadow-brandBlue/5 transition-all duration-300">
                  <div className="aspect-square overflow-hidden bg-slate-100 dark:bg-slate-950">
                    <img src={item.url} alt={item.caption} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                  </div>
                  <div className="p-3">
                    <p className="text-xs font-bold text-slate-800 dark:text-white line-clamp-1">{item.caption || 'Untitled'}</p>
                    <span className="text-[9px] font-bold text-brandSky dark:text-brandSky/80 uppercase tracking-wider">{item.category}</span>
                  </div>
                  {/* Edit & Delete action overlay */}
                  <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200">
                    <button
                      type="button"
                      onClick={() => openEditShowcase(item)}
                      className="p-1.5 rounded-lg bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-brandBlue shadow-sm cursor-pointer"
                      title="Edit Showcase Photo"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteGeneral(item)}
                      className="p-1.5 rounded-lg bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 shadow-sm cursor-pointer"
                      title="Delete Showcase Photo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              {filteredGeneral.length === 0 && (
                <div className="col-span-full py-16 text-center bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 rounded-2xl">
                  <ImageIcon className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                  <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">No images in this category</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Add / Edit General Showcase Image Modal */}
      <FormModal
        open={generalModalOpen}
        onClose={() => {
          setGeneralModalOpen(false);
          setEditingShowcaseId(null);
        }}
        title={editingShowcaseId ? 'Edit Gallery Image' : 'Add Gallery Image'}
        subtitle="Upload an image file or provide an image URL and metadata"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSaveShowcase} className="space-y-4 text-left">
          <div>
            <label className={labelCls}>Upload Image File or Paste URL</label>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-brandSky rounded-2xl p-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-all mb-3">
              <Upload className="w-5 h-5 text-slate-400 mb-1" />
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Select Photo from Computer
              </span>
              <input type="file" accept="image/*,.webp,.jpg,.jpeg,.png,.gif,.avif,.jfif" onChange={handleShowcaseFileUpload} className="hidden" />
            </label>
            <input
              value={showcaseForm.url.startsWith('data:') ? '' : showcaseForm.url}
              onChange={(e) => setShowcaseForm({ ...showcaseForm, url: e.target.value })}
              placeholder={showcaseForm.url.startsWith('data:') ? 'Uploaded image file selected' : 'https://... or /images/...'}
              required={!showcaseForm.url}
              className={inputCls}
            />
          </div>

          {showcaseForm.url && (
            <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800/80">
              <img key={showcaseForm.url} src={showcaseForm.url} alt="Preview" className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none'; }} />
              <button
                type="button"
                onClick={() => setShowcaseForm({ ...showcaseForm, url: '' })}
                className="absolute top-2 right-2 p-1.5 rounded-lg bg-red-500 hover:bg-red-600 text-white shadow-md cursor-pointer"
                title="Clear selected image"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div>
            <label className={labelCls}>Caption</label>
            <input
              value={showcaseForm.caption}
              onChange={(e) => setShowcaseForm({ ...showcaseForm, caption: e.target.value })}
              placeholder="Describe the image"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Category</label>
            <select
              value={showcaseForm.category}
              onChange={(e) => setShowcaseForm({ ...showcaseForm, category: e.target.value })}
              className={inputCls}
            >
              <option value="clinic">Clinic</option>
              <option value="treatment">Treatment</option>
              <option value="before-after">Before / After</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800/60">
            <button
              type="button"
              onClick={() => {
                setGeneralModalOpen(false);
                setEditingShowcaseId(null);
              }}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingShowcase}
              className="px-5 py-2.5 bg-gradient-to-r from-brandBlue to-brandSky text-white rounded-xl font-headline font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all active:scale-95 disabled:opacity-60 cursor-pointer"
            >
              {savingShowcase ? 'Saving...' : editingShowcaseId ? 'Update Image' : 'Add to Gallery'}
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
