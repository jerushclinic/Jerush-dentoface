import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Radio,
  Check,
  X,
  Eye,
  EyeOff,
  Sparkles,
  Sliders,
  ExternalLink,
  AlertTriangle,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import DataTable from '../components/DataTable';
import { marqueeService } from '../../services/marqueeService';
import { MARQUEE_THEME_STYLES, MARQUEE_SPEED_DURATIONS } from '../../components/common/MarqueeNewsBar';

export default function AdminMarquee() {
  const [items, setItems] = useState([]);
  const [settings, setSettings] = useState({
    enabled: false,
    speed: 'normal',
    pauseOnHover: true,
    theme: 'dark-gradient',
    showLiveBadge: true,
    liveBadgeText: 'LIVE UPDATES',
  });
  const [badgeTextDraft, setBadgeTextDraft] = useState('LIVE UPDATES');

  const [loading, setLoading] = useState(true);
  const [savingStatus, setSavingStatus] = useState('idle'); // 'idle' | 'saving' | 'saved' | 'error'
  const [errorMsg, setErrorMsg] = useState('');
  const [submittingModal, setSubmittingModal] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const badgeDebounceRef = useRef(null);
  const savedTimerRef = useRef(null);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    badge: 'NEW',
    badgeColor: 'bg-brandSky text-white',
    link: '',
    linkText: 'Learn More',
    isActive: true,
    priority: 1,
  });

  const badgePresets = [
    { label: 'NEW', color: 'bg-brandSky text-white' },
    { label: 'OFFER', color: 'bg-emerald-500 text-white' },
    { label: 'HELPLINE', color: 'bg-rose-500 text-white' },
    { label: 'UAE DESK', color: 'bg-amber-500 text-slate-950 font-bold' },
    { label: 'ANNOUNCEMENT', color: 'bg-purple-500 text-white' },
    { label: 'URGENT', color: 'bg-red-600 text-white' },
  ];

  const markSaved = () => {
    setSavingStatus('saved');
    setErrorMsg('');
    if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    savedTimerRef.current = setTimeout(() => setSavingStatus('idle'), 2400);
  };

  const markError = (err, fallbackText) => {
    setSavingStatus('error');
    const detail = err?.message || fallbackText || 'Could not save changes to server.';
    setErrorMsg(
      err?.status === 401
        ? 'Your admin session expired. Please sign out and sign in again to save marquee changes.'
        : detail
    );
  };

  const fetchData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [fetchedItems, fetchedSettings] = await Promise.all([
        marqueeService.getItems(),
        marqueeService.getSettings(),
      ]);
      setItems(Array.isArray(fetchedItems) ? fetchedItems : []);
      setSettings(fetchedSettings);
      setBadgeTextDraft(fetchedSettings.liveBadgeText || 'LIVE UPDATES');
    } catch (e) {
      console.error('Error fetching marquee news data:', e);
      markError(e, 'Failed to load marquee announcements from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    return () => {
      if (badgeDebounceRef.current) clearTimeout(badgeDebounceRef.current);
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    };
  }, []);

  const persistSettings = async (nextSettings, previousSettings) => {
    setSavingStatus('saving');
    setErrorMsg('');
    try {
      const res = await marqueeService.updateSettings(nextSettings);
      if (res?.settings) {
        setSettings(res.settings);
        setBadgeTextDraft(res.settings.liveBadgeText || 'LIVE UPDATES');
      }
      markSaved();
    } catch (e) {
      console.error('Failed to auto-save marquee setting:', e);
      if (previousSettings) {
        setSettings(previousSettings);
        setBadgeTextDraft(previousSettings.liveBadgeText || 'LIVE UPDATES');
      }
      markError(e, 'Failed to save marquee settings. Please try again.');
    }
  };

  const handleUpdateSetting = async (key, value) => {
    const previous = settings;
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    await persistSettings(updated, previous);
  };

  const handleBadgeTextChange = (val) => {
    setBadgeTextDraft(val);
    if (badgeDebounceRef.current) clearTimeout(badgeDebounceRef.current);
    badgeDebounceRef.current = setTimeout(() => {
      const clean = val.trim() || 'LIVE UPDATES';
      if (clean !== settings.liveBadgeText) {
        handleUpdateSetting('liveBadgeText', clean);
      }
    }, 500);
  };

  const handleBadgeTextBlur = () => {
    if (badgeDebounceRef.current) {
      clearTimeout(badgeDebounceRef.current);
      badgeDebounceRef.current = null;
    }
    const clean = badgeTextDraft.trim() || 'LIVE UPDATES';
    setBadgeTextDraft(clean);
    if (clean !== settings.liveBadgeText) {
      handleUpdateSetting('liveBadgeText', clean);
    }
  };

  const handleToggleMarquee = async () => {
    await handleUpdateSetting('enabled', !settings.enabled);
  };

  const handleToggleItemActive = async (item) => {
    const nextActive = !item.isActive;
    const previous = items;
    setItems((prev) =>
      prev.map((row) => (String(row.id) === String(item.id) ? { ...row, isActive: nextActive } : row))
    );
    setSavingStatus('saving');
    setErrorMsg('');
    try {
      await marqueeService.toggleActive(item.id, nextActive);
      markSaved();
    } catch (e) {
      console.error('Failed to toggle announcement status:', e);
      setItems(previous);
      markError(e, 'Failed to update announcement status.');
    }
  };

  const handleDeleteItem = async (item) => {
    if (!confirm(`Delete marquee announcement: "${item.title}"?`)) return;
    setSavingStatus('saving');
    setErrorMsg('');
    try {
      await marqueeService.deleteItem(item.id);
      setItems((prev) => prev.filter((row) => String(row.id) !== String(item.id)));
      markSaved();
    } catch (e) {
      console.error('Failed to delete announcement:', e);
      markError(e, 'Failed to delete announcement.');
    }
  };

  const handleSeedDefaults = async () => {
    setSeeding(true);
    setSavingStatus('saving');
    setErrorMsg('');
    try {
      const res = await marqueeService.seedDefaults();
      if (Array.isArray(res?.items)) {
        setItems(res.items);
      } else {
        await fetchData();
      }
      markSaved();
    } catch (e) {
      console.error('Failed to load starter announcements:', e);
      markError(e, 'Failed to load starter announcements.');
    } finally {
      setSeeding(false);
    }
  };

  const openAddModal = () => {
    setEditingItem(null);
    setFormData({
      title: '',
      badge: 'NEW',
      badgeColor: 'bg-brandSky text-white',
      link: '',
      linkText: 'Learn More',
      isActive: true,
      priority: items.length + 1,
    });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setFormData({
      title: item.title || '',
      badge: item.badge || '',
      badgeColor: item.badgeColor || 'bg-brandSky text-white',
      link: item.link || '',
      linkText: item.linkText || 'Learn More',
      isActive: item.isActive !== undefined ? item.isActive : true,
      priority: item.priority || 1,
    });
    setModalOpen(true);
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || submittingModal) return;

    setSubmittingModal(true);
    setSavingStatus('saving');
    setErrorMsg('');
    try {
      if (editingItem) {
        await marqueeService.updateItem(editingItem.id, formData);
      } else {
        await marqueeService.addItem(formData);
      }
      setModalOpen(false);
      await fetchData();
      markSaved();
    } catch (err) {
      console.error('Failed to save announcement:', err);
      markError(err, 'Failed to save announcement.');
    } finally {
      setSubmittingModal(false);
    }
  };

  const activeItems = items.filter((item) => item && item.isActive && String(item.title || '').trim());
  const previewTheme = MARQUEE_THEME_STYLES[settings.theme] || MARQUEE_THEME_STYLES['dark-gradient'];
  const previewDuration = MARQUEE_SPEED_DURATIONS[settings.speed] || MARQUEE_SPEED_DURATIONS.normal;

  const columns = [
    {
      key: 'badge',
      label: 'Badge Tag',
      width: '120px',
      render: (row) => (
        <span
          className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider ${
            row.badgeColor || 'bg-slate-700 text-white'
          }`}
        >
          {row.badge || 'NEWS'}
        </span>
      ),
    },
    {
      key: 'title',
      label: 'Announcement Title',
      render: (row) => (
        <div className="flex flex-col max-w-[360px]">
          <span className="font-bold text-slate-800 dark:text-white line-clamp-2">{row.title}</span>
          {row.link && (
            <span className="text-[11px] text-brandSky flex items-center gap-1 mt-0.5 font-medium">
              <ExternalLink className="w-3 h-3 shrink-0" /> {row.linkText || 'Link'}:{' '}
              <code className="text-slate-400 font-mono text-[10px] truncate">{row.link}</code>
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'isActive',
      label: 'Status',
      width: '120px',
      render: (row) => (
        <button
          type="button"
          onClick={() => handleToggleItemActive(row)}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
            row.isActive
              ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 hover:bg-emerald-500/20'
              : 'bg-slate-200 dark:bg-slate-800 text-slate-500 border border-slate-300 dark:border-slate-700 hover:bg-slate-300'
          }`}
        >
          {row.isActive ? <Eye className="w-3 h-3 text-emerald-500" /> : <EyeOff className="w-3 h-3" />}
          <span>{row.isActive ? 'Active' : 'Disabled'}</span>
        </button>
      ),
    },
  ];

  const inputCls =
    'w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-white placeholder-slate-400 outline-none focus:border-brandSky transition-colors';
  const labelCls = 'text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 block';

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-brandBlue border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-5 relative z-10 text-left">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-brandBlue/10 text-brandBlue dark:text-brandSky">
              <Radio className="w-5 h-5 animate-pulse" />
            </span>
            <h1 className="font-headline font-extrabold text-xl text-slate-800 dark:text-white">
              Marquee Top News Bar
            </h1>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">
            Manage top announcement ticker news, special offers and helpline alerts running above the navigation bar
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {items.length === 0 && (
            <button
              type="button"
              onClick={handleSeedDefaults}
              disabled={seeding}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-white dark:bg-slate-800 hover:bg-sky-50 border border-slate-200 dark:border-slate-700 hover:border-brandSky text-brandBlue dark:text-brandSky rounded-xl font-headline font-bold text-xs uppercase tracking-wider shadow-sm transition-all cursor-pointer disabled:opacity-60"
            >
              {seeding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>{seeding ? 'Loading...' : 'Load Starter News'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-brandBlue to-brandSky text-white rounded-xl font-headline font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Announcement
          </button>
        </div>
      </div>

      {/* Real API Error Notice */}
      {errorMsg && (
        <div
          role="alert"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs font-medium"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={fetchData}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-rose-900/50 border border-rose-200 text-rose-700 dark:text-rose-100 font-bold text-[11px] shrink-0 cursor-pointer hover:bg-rose-100 transition-colors"
          >
            <RefreshCw className="w-3 h-3" /> Reload
          </button>
        </div>
      )}

      {/* Crucial Guidance Banner: Marquee is ON but 0 active announcements */}
      {settings.enabled && activeItems.length === 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-100">
          <div className="flex items-start gap-2.5 text-xs leading-relaxed">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong className="font-headline font-bold block">
                Marquee is ON, but hidden because there are no active announcements
              </strong>
              <span className="text-amber-800/90 dark:text-amber-200/80">
                {items.length === 0
                  ? 'Add at least one announcement or click "Load Starter News" so the ticker appears above the homepage navbar.'
                  : 'All announcements below are currently disabled. Enable at least one row to show the ticker on your website.'}
              </span>
            </div>
          </div>
          {items.length === 0 && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleSeedDefaults}
                disabled={seeding}
                className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-headline font-bold text-[11px] uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-60"
              >
                {seeding ? 'Loading...' : 'Load Starter News'}
              </button>
              <button
                type="button"
                onClick={openAddModal}
                className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-900 hover:bg-amber-100 font-headline font-bold text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
              >
                + Add One
              </button>
            </div>
          )}
        </div>
      )}

      {/* Marquee Configuration & Style Settings */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-brandSky" />
            <h3 className="font-headline font-bold text-sm text-slate-800 dark:text-white">
              Global Display &amp; Style Controls
            </h3>
          </div>

          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
              savingStatus === 'saving'
                ? 'bg-sky-50 text-brandBlue border-sky-200'
                : savingStatus === 'error'
                ? 'bg-rose-50 text-rose-600 border-rose-200'
                : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
            }`}
          >
            {savingStatus === 'saving' ? (
              <>
                <Loader2 className="w-3 h-3 animate-spin" />
                <span>Saving...</span>
              </>
            ) : savingStatus === 'saved' ? (
              <>
                <Check className="w-3 h-3" />
                <span>Saved</span>
              </>
            ) : savingStatus === 'error' ? (
              <>
                <AlertTriangle className="w-3 h-3" />
                <span>Save Failed</span>
              </>
            ) : (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Auto-Saves Instantly</span>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Master Enable/Disable Switch */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 flex items-center justify-between">
            <div>
              <span className="font-headline font-bold text-xs text-slate-800 dark:text-white block">
                Marquee Status
              </span>
              <span
                className={`text-[10px] font-semibold block mt-0.5 ${
                  settings.enabled
                    ? activeItems.length > 0
                      ? 'text-emerald-600'
                      : 'text-amber-600'
                    : 'text-slate-400'
                }`}
              >
                {settings.enabled
                  ? activeItems.length > 0
                    ? `Live (${activeItems.length} active)`
                    : 'ON — needs announcement'
                  : 'Hidden from site'}
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={Boolean(settings.enabled)}
              onClick={handleToggleMarquee}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                settings.enabled ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  settings.enabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Theme Selector */}
          <div>
            <label className={labelCls}>Bar Theme Background</label>
            <select
              value={settings.theme}
              onChange={(e) => handleUpdateSetting('theme', e.target.value)}
              className={inputCls}
            >
              <option value="dark-gradient">Dark Royal Gradient (Default)</option>
              <option value="brand-blue">Brand Blue Solid</option>
              <option value="sky-glow">Vibrant Sky Blue</option>
              <option value="emerald-notice">Emerald Green Offer</option>
              <option value="amber-alert">Amber Emergency Alert</option>
            </select>
          </div>

          {/* Scrolling Speed Selector */}
          <div>
            <label className={labelCls}>Scroll Speed</label>
            <select
              value={settings.speed}
              onChange={(e) => handleUpdateSetting('speed', e.target.value)}
              className={inputCls}
            >
              <option value="slow">Slow &amp; Relaxed (90s)</option>
              <option value="normal">Normal Smooth (60s)</option>
              <option value="fast">Fast Ticker (35s)</option>
            </select>
          </div>

          {/* Live Badge Text */}
          <div>
            <label className={labelCls}>Live Badge Tag</label>
            <input
              type="text"
              value={badgeTextDraft}
              onChange={(e) => handleBadgeTextChange(e.target.value)}
              onBlur={handleBadgeTextBlur}
              placeholder="e.g. LIVE UPDATES"
              className={inputCls}
            />
          </div>
        </div>

        {/* Secondary Display Options */}
        <div className="flex flex-wrap items-center gap-5 pt-1 text-xs text-slate-600 dark:text-slate-300">
          <label className="inline-flex items-center gap-2 cursor-pointer select-none font-medium">
            <input
              type="checkbox"
              checked={Boolean(settings.showLiveBadge)}
              onChange={(e) => handleUpdateSetting('showLiveBadge', e.target.checked)}
              className="w-3.5 h-3.5 rounded text-brandSky focus:ring-brandSky border-slate-300"
            />
            <span>Show left badge pill</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer select-none font-medium">
            <input
              type="checkbox"
              checked={Boolean(settings.pauseOnHover)}
              onChange={(e) => handleUpdateSetting('pauseOnHover', e.target.checked)}
              className="w-3.5 h-3.5 rounded text-brandSky focus:ring-brandSky border-slate-300"
            />
            <span>Pause scrolling on hover</span>
          </label>
        </div>

        {/* Live Bar Preview */}
        {activeItems.length > 0 && (
          <div className="pt-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
              Live Navbar Preview {settings.enabled ? '(Visible on Site)' : '(Currently Hidden — Toggle Status ON)'}
            </span>
            <div
              className={`rounded-xl overflow-hidden transition-opacity ${previewTheme.bar} ${
                settings.enabled ? 'opacity-100' : 'opacity-55'
              }`}
            >
              <div className="flex items-center h-9 px-3 gap-2.5">
                {settings.showLiveBadge && (
                  <div className="shrink-0 pr-2.5 border-r border-white/20">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border font-headline font-black text-[9px] tracking-wider uppercase whitespace-nowrap ${previewTheme.chip}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${previewTheme.dot}`} />
                      <span>{badgeTextDraft.trim() || 'LIVE UPDATES'}</span>
                    </span>
                  </div>
                )}
                <div className="flex-1 min-w-0 overflow-hidden">
                  <div
                    className="flex items-center w-max whitespace-nowrap"
                    style={{ animation: `marquee-left ${previewDuration} linear infinite` }}
                  >
                    {['p1', 'p2'].map((half) => (
                      <div key={half} className="flex items-center gap-8 pr-8 shrink-0">
                        {activeItems.map((it) => (
                          <div key={`${half}-${it.id}`} className="flex items-center gap-2 shrink-0 text-[11px]">
                            {it.badge && (
                              <span
                                className={`px-1.5 py-0.5 rounded text-[8.5px] font-extrabold uppercase tracking-wider ${
                                  it.badgeColor || 'bg-brandBlue text-white'
                                }`}
                              >
                                {it.badge}
                              </span>
                            )}
                            <span className="font-semibold text-white">{it.title}</span>
                            <span className={previewTheme.sep}>•</span>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Announcements Table */}
      <DataTable
        columns={columns}
        data={items}
        searchKeys={['title', 'badge', 'link']}
        actions={(row) => (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => openEditModal(row)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-brandBlue hover:bg-brandBlue/5 transition-colors cursor-pointer"
              title="Edit Announcement"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleDeleteItem(row)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
              title="Delete Announcement"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      />

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-lg w-full p-6 relative overflow-hidden animate-fadeIn space-y-5 text-left">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-headline font-extrabold text-lg text-slate-800 dark:text-white">
                {editingItem ? 'Edit Announcement' : 'Add New Announcement'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleModalSubmit} className="space-y-4">
              {/* Title */}
              <div>
                <label className={labelCls}>Announcement Text *</label>
                <textarea
                  required
                  rows={2}
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Free Dental Consultation Camp this weekend at Thuckalay Centre!"
                  className={`${inputCls} resize-y`}
                />
              </div>

              {/* Badge & Color */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Badge Label</label>
                  <input
                    type="text"
                    value={formData.badge}
                    onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                    placeholder="e.g. OFFER, NEW, HELPLINE"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Badge Color Style</label>
                  <select
                    value={formData.badgeColor}
                    onChange={(e) => setFormData({ ...formData, badgeColor: e.target.value })}
                    className={inputCls}
                  >
                    <option value="bg-brandSky text-white">Brand Sky (Blue)</option>
                    <option value="bg-emerald-500 text-white">Emerald Green (Offer)</option>
                    <option value="bg-rose-500 text-white">Rose Red (Emergency)</option>
                    <option value="bg-amber-500 text-slate-950 font-bold">Gold Amber (Special)</option>
                    <option value="bg-purple-500 text-white">Purple Accent</option>
                    <option value="bg-red-600 text-white">Urgent Red</option>
                  </select>
                </div>
              </div>

              {/* Quick Badge Presets */}
              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Quick Badge Presets
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {badgePresets.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setFormData({ ...formData, badge: preset.label, badgeColor: preset.color })}
                      className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase transition-all cursor-pointer ${preset.color} hover:opacity-90`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Target Link & Button Text */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Action Link URL (Optional)</label>
                  <input
                    type="text"
                    value={formData.link}
                    onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                    placeholder="/contact or tel:+91..."
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Button Text</label>
                  <input
                    type="text"
                    value={formData.linkText}
                    onChange={(e) => setFormData({ ...formData, linkText: e.target.value })}
                    placeholder="e.g. Book Now"
                    className={inputCls}
                  />
                </div>
              </div>

              {/* Active Toggle */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 rounded text-brandSky focus:ring-brandSky border-slate-300"
                />
                <label htmlFor="isActive" className="text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
                  Enable and show this announcement immediately
                </label>
              </div>

              {/* Modal Buttons */}
              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-headline font-bold text-xs uppercase tracking-wider cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingModal}
                  className="inline-flex items-center gap-1.5 px-5 py-2 bg-gradient-to-r from-brandBlue to-brandSky text-white rounded-xl font-headline font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-60"
                >
                  {submittingModal && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingItem ? 'Update' : 'Add Item'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
