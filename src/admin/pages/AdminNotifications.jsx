import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Bell,
  Eye,
  EyeOff,
  Upload,
  Image as ImageIcon,
  ImageOff,
  Video,
  FileText,
  Sparkles,
  Calendar,
  MapPin,
  Link2,
  Check,
  X,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { notificationService } from '../../services/notificationService';
import { compressImageFile } from '../components/EventFormModal';
import { AppleNotificationModal } from '../../components/common/NotificationPopup';

const CATEGORY_OPTIONS = [
  'Upcoming Event',
  'Medical Camp',
  'Image Ad',
  'Video Ad',
  'Special Offer',
  'Announcement'
];

const CTA_LINK_PRESETS = [
  { label: 'Upcoming Events (/events)', url: '/events' },
  { label: 'Dental Camps (/camps)', url: '/camps' },
  { label: 'Book Appointment (/contact)', url: '/contact' },
  { label: 'Treatments (/treatments)', url: '/treatments' },
  { label: 'Patient Reviews (/reviews)', url: '/reviews' }
];

const EMPTY_FORM = {
  category: 'Upcoming Event',
  layoutMode: 'portrait-card',
  title: '',
  accentTitle: '',
  eventDate: '',
  venue: 'Jerush Dentofacial & Cosmetic Laser Centre',
  description: '',
  mediaType: 'image',
  mediaUrl: '',
  ctaText: 'Learn More',
  ctaLink: '/contact',
  isActive: true,
  priority: 1
};

export default function AdminNotifications() {
  const [items, setItems] = useState([]);
  const [settings, setSettings] = useState({
    enabled: true,
    frequency: 'always',
    delaySeconds: 1.5,
    theme: 'apple-light',
    showLauncher: true
  });
  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);
  const [brokenMediaUrls, setBrokenMediaUrls] = useState({});

  // Modal Form State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [mediaBlob, setMediaBlob] = useState(null);
  const [mediaName, setMediaName] = useState('');
  const [modalError, setModalError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const fileInputRef = useRef(null);

  // Live Preview Modal State
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewItems, setPreviewItems] = useState([]);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await notificationService.getAll();
      setItems(Array.isArray(data?.items) ? data.items : []);
      if (data?.settings) setSettings(data.settings);
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message || 'Failed to load popup notifications.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const flashStatus = (type, text) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg(null), 3500);
  };

  const handleSettingsChange = async (patch) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    setSavingSettings(true);
    try {
      const saved = await notificationService.updateSettings(next);
      setSettings(saved);
      flashStatus('success', 'Display settings saved & pushed live.');
    } catch (err) {
      flashStatus('error', err.message || 'Could not update display settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const openCreateModal = () => {
    setEditingItem(null);
    setMediaBlob(null);
    setMediaName('');
    setModalError('');
    setFormData({
      ...EMPTY_FORM,
      priority: items.length + 1
    });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setMediaBlob(null);
    setMediaName('');
    setModalError('');
    setFormData({
      category: item.category || 'Upcoming Event',
      layoutMode: item.layoutMode || 'portrait-card',
      title: item.title || '',
      accentTitle: item.accentTitle || '',
      eventDate: item.eventDate || '',
      venue: item.venue || '',
      description: item.description || '',
      mediaType: item.mediaType || 'image',
      mediaUrl: item.mediaUrl || '',
      ctaText: item.ctaText || 'Learn More',
      ctaLink: item.ctaLink || '/contact',
      isActive: Boolean(item.isActive),
      priority: Number(item.priority) || 1
    });
    setModalOpen(true);
  };

  const handleMediaFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVideo = file.type.startsWith('video/') || /\.(mp4|webm|mov)$/i.test(file.name || '');
    setModalError('');
    setUploadingMedia(true);
    try {
      if (!isVideo) {
        const compressed = await compressImageFile(file, 1400, 0.88);
        const previewSrc = compressed?.url || (compressed?.blob ? URL.createObjectURL(compressed.blob) : '');
        if (!previewSrc && !compressed?.blob) {
          setModalError('Could not read the selected image file. Please try another JPG, PNG, or WebP.');
          return;
        }
        setMediaBlob(compressed?.blob || file);
        setMediaName(compressed?.name || file.name || 'poster.jpg');
        if (previewSrc) {
          setBrokenMediaUrls((prev) => {
            if (!prev[previewSrc]) return prev;
            const next = { ...prev };
            delete next[previewSrc];
            return next;
          });
        }
        setFormData((prev) => ({
          ...prev,
          mediaType: 'image',
          mediaUrl: previewSrc || prev.mediaUrl
        }));
      } else {
        const uploadedUrl = await notificationService.uploadMediaFile(file, 'video');
        setMediaBlob(null);
        setMediaName('');
        setFormData((prev) => ({
          ...prev,
          mediaType: 'video',
          mediaUrl: uploadedUrl
        }));
        flashStatus('success', 'Video uploaded cleanly.');
      }
    } catch (err) {
      const msg = err?.status === 403
        ? 'Upload blocked by server firewall (403). Please upload the latest api/notifications.php and dist/ files to your live server or retry directly on your live Admin panel.'
        : (err.message || 'Upload failed.');
      setModalError(msg);
      flashStatus('error', msg);
    } finally {
      setUploadingMedia(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    setModalError('');
    if (!formData.title.trim()) {
      setModalError('Headline title is required.');
      return;
    }
    setSubmitting(true);
    try {
      const payload = mediaBlob ? { ...formData, mediaBlob, mediaName } : formData;
      if (editingItem) {
        await notificationService.updateItem(editingItem.id, payload);
        flashStatus('success', 'Notification updated.');
      } else {
        await notificationService.createItem(payload);
        flashStatus('success', 'New popup notification published.');
      }
      setMediaBlob(null);
      setMediaName('');
      setModalOpen(false);
      await loadData();
    } catch (err) {
      const msg = err?.status === 403
        ? 'Server blocked this request (403). Upload the latest dist/api/notifications.php to Hostinger or try again directly on your live domain.'
        : (err.message || 'Failed to save notification.');
      setModalError(msg);
      flashStatus('error', msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleItemActive = async (item) => {
    try {
      await notificationService.updateItem(item.id, { ...item, isActive: !item.isActive });
      await loadData();
      flashStatus('success', !item.isActive ? `"${item.title}" enabled.` : `"${item.title}" paused.`);
    } catch (err) {
      flashStatus('error', err.message || 'Failed to update status.');
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete notification "${item.title}"?`)) return;
    try {
      await notificationService.deleteItem(item.id);
      await loadData();
      flashStatus('success', 'Notification deleted.');
    } catch (err) {
      flashStatus('error', err.message || 'Failed to delete notification.');
    }
  };

  const openLivePreview = (singleItem = null) => {
    if (singleItem) {
      setPreviewItems([singleItem]);
    } else {
      const active = items.filter((it) => it.isActive);
      setPreviewItems(active.length > 0 ? active : items.slice(0, 1));
    }
    setPreviewOpen(true);
  };

  const inputCls =
    'w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-[13px] text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-brandSky transition-colors';
  const labelCls = 'text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 block';

  return (
    <div className="space-y-6 relative z-10">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline font-extrabold text-xl text-slate-800 dark:text-white flex items-center gap-2">
            <Bell className="w-5 h-5 text-brandBlue" />
            Popup Notifications
          </h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-1">
            Publish Apple-style announcement popups for upcoming events (e.g. LUMINA 2K26), medical camps, image banners &amp; video ads
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={items.length === 0}
            onClick={() => openLivePreview(null)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-xl font-headline font-bold text-xs shadow-sm hover:border-brandSky transition-all disabled:opacity-50"
          >
            <Eye className="w-3.5 h-3.5 text-brandBlue" />
            <span>Preview Popup</span>
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-brandBlue to-brandSky text-white rounded-xl font-headline font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Notification</span>
          </button>
        </div>
      </div>

      {/* Status Toast */}
      {statusMsg && (
        <div
          className={`flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-semibold ${
            statusMsg.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
              : 'bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800'
          }`}
        >
          {statusMsg.type === 'success' ? <Check className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {Object.keys(brokenMediaUrls).length > 0 && (
        <div className="p-3.5 rounded-xl border bg-amber-500/10 border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-medium flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          <span>
            Notification media files in <code className="font-mono font-bold">/uploads/notifications/</code> returned HTTP 404 on the server. Restore your Hostinger <code className="font-mono font-bold">uploads/</code> folder or re-upload the poster image.
          </span>
        </div>
      )}

      {/* Global Display Controls Card */}
      <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h2 className="font-headline font-extrabold text-sm text-slate-900 dark:text-white">
              Global Popup Display Controls
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Popups display <strong className="text-slate-700 dark:text-slate-200">only on the Home Page (/)</strong> and automatically rotate to the next active notification on each visit.
            </p>
          </div>

          <button
            type="button"
            disabled={savingSettings}
            onClick={() => handleSettingsChange({ enabled: !settings.enabled })}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-headline font-bold text-xs transition-all ${
              settings.enabled
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${settings.enabled ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
            <span>{settings.enabled ? 'Popup Active on Website' : 'Popup Paused'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className={labelCls}>Show Frequency</label>
            <select
              value={settings.frequency}
              onChange={(e) => handleSettingsChange({ frequency: e.target.value })}
              className={inputCls}
            >
              <option value="always">Every home visit (Rotate ads)</option>
              <option value="session">Once per visit session</option>
              <option value="daily">Once every 24 hours</option>
            </select>
          </div>

          <div>
            <label className={labelCls}>Apple Card Theme</label>
            <select
              value={settings.theme}
              onChange={(e) => handleSettingsChange({ theme: e.target.value })}
              className={inputCls}
            >
              <option value="apple-light">Apple Glass Light (Crisp White)</option>
              <option value="apple-dark">Apple Obsidian Dark (Keynote)</option>
            </select>
          </div>

          <div>
            <label className={labelCls}>Entry Delay</label>
            <select
              value={String(settings.delaySeconds)}
              onChange={(e) => handleSettingsChange({ delaySeconds: Number(e.target.value) })}
              className={inputCls}
            >
              <option value="0">Instant (0s)</option>
              <option value="1.5">Smooth (1.5s)</option>
              <option value="3">Relaxed (3s)</option>
              <option value="5">Delayed (5s)</option>
            </select>
          </div>

          <div>
            <label className={labelCls}>Corner Reopen Pill</label>
            <select
              value={settings.showLauncher ? 'yes' : 'no'}
              onChange={(e) => handleSettingsChange({ showLauncher: e.target.value === 'yes' })}
              className={inputCls}
            >
              <option value="yes">Show floating updates pill</option>
              <option value="no">Hide pill after closing</option>
            </select>
          </div>
        </div>
      </div>

      {/* Posts Grid */}
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <Loader2 className="w-7 h-7 text-brandBlue animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-3">
          <Bell className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="font-headline font-bold text-slate-700 dark:text-slate-200">No popup notifications yet</p>
          <p className="text-xs text-slate-400">Create your first event card, camp alert, image poster, or video ad.</p>
          <button
            type="button"
            onClick={openCreateModal}
            className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brandBlue text-white font-bold text-xs"
          >
            <Plus className="w-3.5 h-3.5" /> Create Notification
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {items.map((item) => (
            <div
              key={item.id}
              className={`bg-white dark:bg-slate-900/90 border rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between transition-all ${
                item.isActive
                  ? 'border-slate-200 dark:border-slate-700'
                  : 'border-slate-200/70 dark:border-slate-800 opacity-70'
              }`}
            >
              <div>
                {/* Media Preview Header */}
                <div className="h-44 bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
                  {item.mediaType === 'image' && item.mediaUrl && !brokenMediaUrls[item.mediaUrl] ? (
                    <img
                      src={item.mediaUrl}
                      alt={item.title}
                      onError={() => setBrokenMediaUrls((prev) => ({ ...prev, [item.mediaUrl]: true }))}
                      className="w-full h-full object-cover"
                    />
                  ) : item.mediaType === 'image' && item.mediaUrl ? (
                    <div className="w-full h-full flex flex-col items-center justify-center text-amber-600 dark:text-amber-400 gap-1.5 px-4 text-center bg-amber-50/60 dark:bg-amber-950/20">
                      <ImageOff className="w-6 h-6" />
                      <span className="text-[11px] font-bold">Upload Missing (404)</span>
                      <span className="text-[10px] opacity-75 truncate max-w-full">{item.mediaUrl}</span>
                    </div>
                  ) : item.mediaType === 'video' && item.mediaUrl ? (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950 text-sky-300 gap-2 p-4 text-center">
                      <Video className="w-8 h-8" />
                      <span className="text-[11px] font-semibold line-clamp-1 max-w-full text-slate-300">
                        {item.mediaUrl}
                      </span>
                    </div>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-1.5">
                      <FileText className="w-7 h-7" />
                      <span className="text-xs font-medium">Typography Card (No Media)</span>
                    </div>
                  )}
                </div>

                <div className="p-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-sky-50 dark:bg-sky-900/40 text-brandBlue dark:text-sky-300 text-[10px] font-extrabold uppercase tracking-wider">
                      {item.category}
                    </span>
                    <span className="text-[11px] font-bold text-slate-400">Priority #{item.priority}</span>
                  </div>

                  <h3 className="font-headline font-extrabold text-base text-slate-900 dark:text-white leading-snug">
                    {item.title}{' '}
                    {item.accentTitle && <span className="text-brandBlue dark:text-brandSky">{item.accentTitle}</span>}
                  </h3>

                  {item.eventDate && (
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-brandSky shrink-0" />
                      {item.eventDate}
                    </p>
                  )}

                  {item.description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>

              {/* Card Actions */}
              <div className="px-5 py-3.5 bg-slate-50/70 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleItemActive(item)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                    item.isActive
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-300'
                  }`}
                >
                  {item.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {item.isActive ? 'Active' : 'Paused'}
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openLivePreview(item)}
                    title="Preview this card"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-brandSky hover:bg-sky-50 dark:hover:bg-slate-700 transition-colors"
                  >
                    <Sparkles className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    title="Edit notification"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-brandBlue hover:bg-brandBlue/5 dark:hover:bg-slate-700 transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    title="Delete notification"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-slate-700 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
          >
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
              <div>
                <h2 className="font-headline font-extrabold text-base text-slate-900 dark:text-white">
                  {editingItem ? 'Edit Popup Notification' : 'Create Popup Notification'}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">Configure content, image/video ad media, and CTA button</p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center hover:text-slate-800 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="p-6 space-y-5 overflow-y-auto flex-1">
              {modalError && (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-semibold flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{modalError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelCls}>Popup Design Layout</label>
                  <select
                    value={formData.layoutMode}
                    onChange={(e) => setFormData({ ...formData, layoutMode: e.target.value })}
                    className={inputCls}
                  >
                    <option value="portrait-card">Portrait Apple Card (Structured)</option>
                    <option value="portrait-poster">Full Portrait Poster / Flyer Ad</option>
                  </select>
                </div>

                <div>
                  <label className={labelCls}>Category Tag</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className={inputCls}
                  >
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelCls}>Event Date / Subtitle Pill</label>
                  <input
                    type="text"
                    value={formData.eventDate}
                    onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                    placeholder="e.g. 24th Dec 2026"
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Main Headline *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. LUMINA 2K26"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>Gradient Highlight Text</label>
                  <input
                    type="text"
                    value={formData.accentTitle}
                    onChange={(e) => setFormData({ ...formData, accentTitle: e.target.value })}
                    placeholder="e.g. Is Coming"
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Description Message</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Write concise details about the camp, event, or treatment offer..."
                  className={`${inputCls} resize-y`}
                />
              </div>

              <div>
                <label className={labelCls}>Location / Venue (Optional)</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={formData.venue}
                    onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                    placeholder="e.g. Jerush Dentofacial & Cosmetic Laser Centre"
                    className={`${inputCls} pl-9`}
                  />
                </div>
              </div>

              {/* Media Selector: Image / Video / None */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-headline font-bold text-slate-700 dark:text-slate-200">
                    Notification Media (Image or Video Ad)
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[
                      { id: 'image', label: 'Photo / Poster', icon: ImageIcon },
                      { id: 'video', label: 'Video / YouTube', icon: Video },
                      { id: 'none', label: 'No Media', icon: FileText }
                    ].map((opt) => {
                      const Icon = opt.icon;
                      const active = formData.mediaType === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setFormData({ ...formData, mediaType: opt.id })}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                            active
                              ? 'bg-brandBlue text-white shadow-sm'
                              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {formData.mediaType !== 'none' && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                      <input
                        type="text"
                        value={mediaBlob ? '' : formData.mediaUrl}
                        onChange={(e) => {
                          const val = e.target.value;
                          setMediaBlob(null);
                          setMediaName('');
                          setBrokenMediaUrls((prev) => {
                            if (!prev[val]) return prev;
                            const next = { ...prev };
                            delete next[val];
                            return next;
                          });
                          setFormData({ ...formData, mediaUrl: val });
                        }}
                        placeholder={
                          mediaBlob
                            ? 'Using selected image file (type URL here to override)'
                            : formData.mediaType === 'video'
                            ? 'Paste YouTube URL or upload MP4/WebM video...'
                            : 'Paste /images/... path or upload poster image...'
                        }
                        className={inputCls}
                      />

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept={formData.mediaType === 'video' ? 'video/mp4,video/webm' : 'image/*,.webp,.jpg,.jpeg,.png'}
                        onChange={handleMediaFileUpload}
                        className="hidden"
                      />

                      <button
                        type="button"
                        disabled={uploadingMedia}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-700 text-white text-xs font-bold shrink-0 hover:bg-brandBlue transition-colors disabled:opacity-60 cursor-pointer"
                      >
                        {uploadingMedia ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                        <span>{uploadingMedia ? 'Processing...' : formData.mediaUrl ? 'Replace' : 'Upload'}</span>
                      </button>

                      {formData.mediaUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setMediaBlob(null);
                            setMediaName('');
                            setFormData({ ...formData, mediaUrl: '' });
                          }}
                          className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-rose-500 text-xs font-bold shrink-0 transition-colors cursor-pointer"
                          title="Clear media"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {mediaBlob && (
                      <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                        New image prepared ({mediaName || 'poster.jpg'}) — click {editingItem ? 'Update Notification' : 'Publish Notification'} below to save.
                      </p>
                    )}

                    {formData.mediaType === 'image' && formData.mediaUrl && (
                      <div className="flex items-center gap-4">
                        <div className="w-36 sm:w-40 max-h-52 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center p-1">
                          {!brokenMediaUrls[formData.mediaUrl] ? (
                            <img
                              key={formData.mediaUrl}
                              src={formData.mediaUrl}
                              alt="Preview"
                              onError={() => setBrokenMediaUrls((prev) => ({ ...prev, [formData.mediaUrl]: true }))}
                              className="w-full h-auto max-h-48 object-contain rounded-lg"
                            />
                          ) : (
                            <div className="flex flex-col items-center justify-center text-amber-600 gap-1 p-3 text-center">
                              <ImageOff className="w-5 h-5" />
                              <span className="text-[10px] font-bold">Image missing (404) — click Replace</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* CTA & Priority */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Button Text</label>
                  <input
                    type="text"
                    value={formData.ctaText}
                    onChange={(e) => setFormData({ ...formData, ctaText: e.target.value })}
                    placeholder="e.g. Register Now / Explore Events"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>Button Link</label>
                  <div className="relative">
                    <Link2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={formData.ctaLink}
                      onChange={(e) => setFormData({ ...formData, ctaLink: e.target.value })}
                      placeholder="/events or https://..."
                      className={`${inputCls} pl-9`}
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {CTA_LINK_PRESETS.map((p) => (
                      <button
                        key={p.url}
                        type="button"
                        onClick={() => setFormData({ ...formData, ctaLink: p.url })}
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-brandBlue"
                      >
                        {p.url}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 items-center">
                <div>
                  <label className={labelCls}>Sort Priority (1 = First)</label>
                  <input
                    type="number"
                    min={1}
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: Number(e.target.value) || 1 })}
                    className={inputCls}
                  />
                </div>

                <label className="inline-flex items-center gap-2.5 cursor-pointer pt-5">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4 accent-brandBlue rounded"
                  />
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Show on Public Website</span>
                </label>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-brandBlue to-brandSky text-white text-xs font-bold shadow-md hover:shadow-lg disabled:opacity-60"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingItem ? 'Update Notification' : 'Publish Notification'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Exact WYSIWYG Live Apple Popup Preview */}
      <AppleNotificationModal
        open={previewOpen}
        items={previewItems}
        theme={settings.theme}
        onClose={() => setPreviewOpen(false)}
        isPreview
      />
    </div>
  );
}
