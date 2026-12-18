import React, { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Star as StarIcon, RefreshCw, ExternalLink, CheckCircle2, AlertCircle, ChevronDown, ChevronUp, KeyRound } from 'lucide-react';
import DataTable from '../components/DataTable';
import ReviewFormModal from '../components/ReviewFormModal';
import { reviewService } from '../../services/reviewService';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // Google Business Live Sync State
  const [googlePanelOpen, setGooglePanelOpen] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleStatus, setGoogleStatus] = useState({
    connected: false,
    rating: 4.8,
    totalReviews: 1250,
    lastSyncedAt: null,
    syncError: null,
    syncedReviewsCount: 0
  });
  const [googleConfig, setGoogleConfig] = useState({
    enabled: false,
    apiKey: '',
    apiKeyMasked: '',
    hasApiKey: false,
    placeIdThuckalay: '',
    placeIdChennai: '',
    placeIdTrichy: '',
    cacheHours: 12
  });
  const [syncMessage, setSyncMessage] = useState(null);

  const loadGoogleConfig = () => {
    reviewService.getGoogleReviews().then((res) => {
      if (!res) return;
      setGoogleStatus({
        connected: !!res.connected,
        rating: res.rating || 4.8,
        totalReviews: res.totalReviews || 1250,
        lastSyncedAt: res.lastSyncedAt || null,
        syncError: res.syncError || null,
        syncedReviewsCount: Array.isArray(res.reviews) ? res.reviews.length : 0
      });
      if (res.config) {
        setGoogleConfig((prev) => ({
          ...prev,
          enabled: !!res.config.enabled,
          hasApiKey: !!res.config.hasApiKey,
          apiKeyMasked: res.config.apiKeyMasked || '',
          apiKey: '',
          placeIdThuckalay: res.config.placeIdThuckalay || '',
          placeIdChennai: res.config.placeIdChennai || '',
          placeIdTrichy: res.config.placeIdTrichy || '',
          cacheHours: res.config.cacheHours || 12
        }));
      }
    }).catch(() => {});
  };

  const fetchReviews = () => {
    setLoading(true);
    reviewService.getReviews()
      .then((data) => {
        setReviews(data);
        setLoading(false);
      })
      .catch((e) => {
        console.error(e);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchReviews();
    loadGoogleConfig();
  }, []);

  const handleSaveGoogleSync = async (syncNow = true) => {
    setGoogleLoading(true);
    setSyncMessage(null);
    try {
      const payload = {
        enabled: googleConfig.enabled,
        apiKey: googleConfig.apiKey || undefined,
        placeIdThuckalay: googleConfig.placeIdThuckalay,
        placeIdChennai: googleConfig.placeIdChennai,
        placeIdTrichy: googleConfig.placeIdTrichy,
        cacheHours: Number(googleConfig.cacheHours) || 12,
        syncNow
      };
      const res = await reviewService.saveGoogleSettings(payload);
      if (res?.config) {
        setGoogleConfig((prev) => ({
          ...prev,
          hasApiKey: !!res.config.hasApiKey,
          apiKeyMasked: res.config.apiKeyMasked || '',
          apiKey: ''
        }));
      }
      if (res?.syncResult) {
        if (res.syncResult.ok) {
          setSyncMessage({
            type: 'success',
            text: `Synced ${res.syncResult.reviews?.length || 0} latest Google reviews (${res.syncResult.rating}★ across ${res.syncResult.totalReviews} reviews).`
          });
        } else {
          setSyncMessage({
            type: 'error',
            text: res.syncResult.error || 'Could not fetch Google Place details. Verify your Place ID & API Key.'
          });
        }
      } else {
        setSyncMessage({ type: 'success', text: 'Google Reviews settings saved.' });
      }
      loadGoogleConfig();
    } catch (err) {
      setSyncMessage({ type: 'error', text: err.message || 'Failed to save Google settings.' });
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleSave = (formData) => {
    if (editingItem) {
      reviewService.updateReview(editingItem.id, formData).then(() => {
        fetchReviews();
      });
    } else {
      reviewService.addReview(formData).then(() => {
        fetchReviews();
      });
    }
  };

  const handleDelete = (item) => {
    if (confirm(`Delete review from "${item.name}"?`)) {
      reviewService.deleteReview(item.id).then(() => {
        fetchReviews();
      });
    }
  };

  const columns = [
    {
      key: 'image', label: 'Photo', sortable: false, width: '50px',
      render: (row) => (
        <div className="w-8 h-8 rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
          {(row.image || row.video_thumbnail) ? (
            <img src={row.image || row.video_thumbnail} alt={row.name} className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none'; }} />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-brandBlue to-brandSky flex items-center justify-center text-white text-[9px] font-black">
              {row.name.replace(/^(Shri\.|Mr\.|Mrs\.)\s+/i, '').slice(0, 2).toUpperCase()}
            </div>
          )}
        </div>
      )
    },
    { key: 'name', label: 'Patient', render: (row) => (
      <div className="flex flex-col text-left">
        <span className="font-bold text-slate-800 dark:text-white">{row.name}</span>
        {row.type && row.type !== 'text' && (
          <span className={`text-[8px] font-extrabold uppercase tracking-widest px-1.5 py-0.5 rounded w-max mt-0.5 ${
            row.type === 'video' 
              ? 'bg-red-500/10 text-red-600 border border-red-500/20 dark:bg-red-500/20 dark:text-red-400 dark:border-red-500/30' 
              : 'bg-pink-500/10 text-pink-600 border border-pink-500/20 dark:bg-pink-500/20 dark:text-pink-400 dark:border-pink-500/30'
          }`}>
            {row.type === 'video' ? 'YouTube Video' : 'Instagram Reel'}
          </span>
        )}
      </div>
    ) },
    { key: 'location', label: 'Location' },
    { key: 'treatment', label: 'Treatment', render: (row) => <span className="line-clamp-1 max-w-[150px] text-slate-700 dark:text-slate-300">{row.treatment}</span> },
    {
      key: 'rating', label: 'Rating',
      render: (row) => (
        <div className="flex items-center gap-0.5">
          {[...Array(row.rating || 0)].map((_, i) => <StarIcon key={i} className="w-3 h-3 text-amber-400 fill-current" />)}
        </div>
      )
    },
    { key: 'text', label: 'Review', render: (row) => <span className="line-clamp-1 max-w-[200px] text-slate-500 dark:text-slate-400">{row.text}</span> },
  ];

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-3 border-brandBlue border-t-transparent rounded-full animate-spin"></div></div>;
  }

  return (
    <div className="space-y-6 relative z-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline font-extrabold text-xl text-slate-800 dark:text-white">Reviews</h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-1">Manage patient testimonials and Google Business sync</p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setGooglePanelOpen((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-xl font-headline font-bold text-xs shadow-sm hover:border-brandSky transition-all"
          >
            <span className={`w-2 h-2 rounded-full ${googleStatus.connected ? 'bg-emerald-500' : 'bg-amber-400'}`} />
            <span>Google Sync {googleStatus.connected ? `(${googleStatus.rating}★)` : 'Setup'}</span>
            {googlePanelOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
          <button onClick={() => { setEditingItem(null); setModalOpen(true); }} className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-brandBlue to-brandSky text-white rounded-xl font-headline font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all active:scale-95">
            <Plus className="w-3.5 h-3.5" /> Add Review
          </button>
        </div>
      </div>

      {/* Collapsible Google Business Live Reviews Connection Panel */}
      {googlePanelOpen && (
        <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h2 className="font-headline font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-brandBlue" />
                Connect Google Business Reviews (Places API)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
                Connect your Google Places API Key and branch Place IDs to automatically display live Google ratings, review counts, and latest reviews cached safely in MySQL every 12 hours.
              </p>
            </div>
            <label className="inline-flex items-center gap-2.5 cursor-pointer select-none px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <input
                type="checkbox"
                checked={googleConfig.enabled}
                onChange={(e) => setGoogleConfig((prev) => ({ ...prev, enabled: e.target.checked }))}
                className="w-4 h-4 accent-brandBlue rounded"
              />
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Enable Live Sync</span>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-3">
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Google Places API Key {googleConfig.hasApiKey && <span className="text-emerald-600 ml-1">({googleConfig.apiKeyMasked} saved)</span>}
                </label>
                <a
                  href="https://developers.google.com/maps/documentation/places/web-service/place-id"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-bold text-brandBlue hover:underline inline-flex items-center gap-1"
                >
                  Find Google Place IDs <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <input
                type="password"
                value={googleConfig.apiKey}
                onChange={(e) => setGoogleConfig((prev) => ({ ...prev, apiKey: e.target.value }))}
                placeholder={googleConfig.hasApiKey ? 'Leave blank to keep existing saved API key, or paste new key...' : 'Paste Google Cloud Places API Key (AIza...)'}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-brandSky"
              />
            </div>

            {[
              { key: 'placeIdThuckalay', label: 'Thuckalay Place ID', ph: 'e.g. ChIJ...' },
              { key: 'placeIdChennai', label: 'Chennai Place ID', ph: 'e.g. ChIJ...' },
              { key: 'placeIdTrichy', label: 'Trichy Place ID', ph: 'e.g. ChIJ...' }
            ].map((field) => (
              <div key={field.key}>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1 block">
                  {field.label}
                </label>
                <input
                  type="text"
                  value={googleConfig[field.key]}
                  onChange={(e) => setGoogleConfig((prev) => ({ ...prev, [field.key]: e.target.value }))}
                  placeholder={field.ph}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-brandSky"
                />
              </div>
            ))}
          </div>

          {syncMessage && (
            <div className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold ${
              syncMessage.type === 'success'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
              {syncMessage.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
              <span>{syncMessage.text}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="text-[11px] text-slate-400">
              {googleStatus.lastSyncedAt
                ? `Last synced: ${new Date(googleStatus.lastSyncedAt).toLocaleString()} (${googleStatus.syncedReviewsCount} live Google reviews cached)`
                : 'Not synced with Google yet — public /reviews page safely displays curated & DB reviews.'}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={googleLoading}
                onClick={() => handleSaveGoogleSync(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-60"
              >
                Save Only
              </button>
              <button
                type="button"
                disabled={googleLoading}
                onClick={() => handleSaveGoogleSync(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-brandBlue to-brandSky text-white text-xs font-bold shadow-sm hover:shadow-md transition-all disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${googleLoading ? 'animate-spin' : ''}`} />
                {googleLoading ? 'Syncing...' : 'Save & Sync Now'}
              </button>
            </div>
          </div>
        </div>
      )}

      <DataTable
        columns={columns}
        data={reviews}
        searchKeys={['name', 'location', 'treatment', 'text']}
        actions={(row) => (
          <div className="flex items-center gap-1">
            <button onClick={() => { setEditingItem(row); setModalOpen(true); }} className="p-1.5 rounded-lg text-slate-400 hover:text-brandBlue hover:bg-brandBlue/5 transition-colors"><Pencil className="w-3.5 h-3.5" /></button>
            <button onClick={() => handleDelete(row)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
          </div>
        )}
      />

      <ReviewFormModal open={modalOpen} onClose={() => setModalOpen(false)} onSave={handleSave} review={editingItem} />
    </div>
  );
}
