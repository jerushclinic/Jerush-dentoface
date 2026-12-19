import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus, Pencil, Trash2, Smile, Sparkles, Flame, Heart, Stethoscope,
  Home, Eye, EyeOff, ArrowLeft, ArrowRight, ExternalLink, RotateCcw,
  AlertCircle, CheckCircle2, Image as ImageIcon
} from 'lucide-react';
import { motion } from 'framer-motion';
import DataTable from '../components/DataTable';
import TreatmentFormModal from '../components/TreatmentFormModal';
import HomepageTreatmentModal from '../components/HomepageTreatmentModal';
import { treatmentService, normalizeTreatmentImage } from '../../services/treatmentService';
import {
  HOMEPAGE_TREATMENT_CATEGORIES,
  getHomepageCategoryLabel,
  normalizeHomepageCategory,
  resolveHomepageTreatmentFallbackImage
} from '../../data/homepageTreatments';

const CATEGORY_TABS = ['all', 'dental', 'cosmetic', 'hair', 'body'];

const CATEGORY_COLORS = {
  dental: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-900/40',
  cosmetic: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-900/40',
  hair: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-900/40',
  body: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/40',
};

export default function AdminTreatments() {
  // Top switcher: 'catalogue' (All 164 Treatments) | 'homepage' (Homepage Oval Carousel)
  const [mainTab, setMainTab] = useState('catalogue');
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', text: string }

  // Full Treatments Catalogue state
  const [treatments, setTreatments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // Homepage Showcase ("Advanced Dental & Cosmetic Treatments") state
  const [homeCards, setHomeCards] = useState([]);
  const [homeInitialized, setHomeInitialized] = useState(false);
  const [loadingHome, setLoadingHome] = useState(true);
  const [homeCategoryTab, setHomeCategoryTab] = useState('cosmetic');
  const [homeModalOpen, setHomeModalOpen] = useState(false);
  const [editingHomeCard, setEditingHomeCard] = useState(null);
  const [busyHomeId, setBusyHomeId] = useState(null);
  const [resettingHome, setResettingHome] = useState(false);
  const [hasMissingUploads, setHasMissingUploads] = useState(false);

  const showToast = (type, text) => {
    setFeedback({ type, text });
    if (type === 'success') {
      setTimeout(() => {
        setFeedback((prev) => (prev && prev.text === text ? null : prev));
      }, 4500);
    }
  };

  const fetchTreatments = (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    treatmentService
      .getTreatments()
      .then((data) => {
        setTreatments(data || []);
        setLoading(false);
      })
      .catch((e) => {
        console.error(e);
        setLoading(false);
      });
  };

  const fetchHomeCards = (showSpinner = false) => {
    if (showSpinner) setLoadingHome(true);
    treatmentService
      .getHomepageTreatments()
      .then((res) => {
        setHomeCards(Array.isArray(res?.items) ? res.items : []);
        setHomeInitialized(Boolean(res?.initialized));
        setLoadingHome(false);
      })
      .catch((e) => {
        console.error('Failed to load homepage treatment cards:', e);
        showToast('error', 'Could not load homepage showcase cards: ' + (e.message || 'Server error'));
        setLoadingHome(false);
      });
  };

  useEffect(() => {
    fetchTreatments(true);
    fetchHomeCards(true);
  }, []);

  // ── Full Catalogue Handlers ──
  const filtered = activeTab === 'all'
    ? treatments
    : treatments.filter((t) => t.category === activeTab);

  const handleSave = async (formData) => {
    try {
      if (editingItem) {
        const res = await treatmentService.updateTreatment(editingItem.id, formData);
        const savedPatch = { ...formData, ...(res?.image ? { image: res.image } : {}) };
        delete savedPatch.blob;
        setTreatments((prev) =>
          prev.map((t) =>
            String(t.id).toLowerCase() === String(editingItem.id).toLowerCase() ? { ...t, ...savedPatch } : t
          )
        );
        showToast('success', `Updated "${formData.title}".`);
      } else {
        const slug = formData.id || formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        const res = await treatmentService.addTreatment(formData);
        const newTreatment = res?.item || { ...formData, id: slug };
        delete newTreatment.blob;
        setTreatments((prev) => [newTreatment, ...prev.filter((t) => t.id !== slug)]);
        showToast('success', `Added "${formData.title}" to catalogue.`);
      }
    } catch (err) {
      console.error('Save treatment error:', err);
      showToast('error', 'Failed to save treatment: ' + (err.message || 'Please try again.'));
    }
    fetchTreatments(false);
  };

  const handleDelete = async (item) => {
    if (window.confirm(`Delete "${item.title}"?`)) {
      setTreatments((prev) => prev.filter((t) => String(t.id).toLowerCase() !== String(item.id).toLowerCase()));
      try {
        await treatmentService.deleteTreatment(item.id);
        showToast('success', `Deleted "${item.title}".`);
      } catch (err) {
        console.error('Delete treatment error:', err);
        showToast('error', 'Failed to delete treatment.');
      }
      fetchTreatments(false);
    }
  };

  // Promote any catalogue treatment into the Homepage Showcase modal pre-filled
  const handlePromoteToHomepage = (row) => {
    const rawDesc = String(row.subtitle || row.desc || '').trim();
    const shortSubtitle = rawDesc.length > 72 ? `${rawDesc.slice(0, 69).trim()}...` : rawDesc;
    const cat = normalizeHomepageCategory(row.category);
    setHomeCategoryTab(cat);
    setEditingHomeCard({
      _isPrefillNew: true,
      title: row.title || '',
      subtitle: shortSubtitle,
      category: cat,
      slug: row.id || '',
      image: row.image || '',
      path: `/treatments/${row.id}`,
      is_visible: true
    });
    setHomeModalOpen(true);
  };

  // ── Homepage Showcase Handlers ──
  const activeHomeCards = useMemo(() => {
    return homeCards
      .filter((c) => c.category === homeCategoryTab)
      .sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0));
  }, [homeCards, homeCategoryTab]);

  const homeVisibleTotal = useMemo(
    () => homeCards.filter((c) => c.is_visible !== false).length,
    [homeCards]
  );

  const handleSaveHomeCard = async (payload) => {
    const isEdit = Boolean(editingHomeCard && !editingHomeCard._isPrefillNew);
    if (isEdit) {
      const res = await treatmentService.updateHomepageTreatment(editingHomeCard, payload);
      if (Array.isArray(res?.items)) {
        setHomeCards(res.items);
        setHomeInitialized(true);
      }
      setHomeCategoryTab(payload.category);
      showToast(
        'success',
        `Updated "${payload.title}" in ${getHomepageCategoryLabel(payload.category)} — now live on the home page.`
      );
    } else {
      const res = await treatmentService.addHomepageTreatment(payload, { initialized: homeInitialized });
      if (Array.isArray(res?.items)) {
        setHomeCards(res.items);
        setHomeInitialized(true);
      }
      setHomeCategoryTab(payload.category);
      setMainTab('homepage');
      showToast(
        'success',
        `Added "${payload.title}" to Homepage ${getHomepageCategoryLabel(payload.category)} carousel.`
      );
    }
  };

  const handleToggleHomeVisibility = async (card) => {
    if (busyHomeId !== null) return;
    const nextVisible = card.is_visible === false;
    const prevSnapshot = homeCards;
    setBusyHomeId(String(card.id));
    setHomeCards((prev) =>
      prev.map((c) => (String(c.id) === String(card.id) ? { ...c, is_visible: nextVisible } : c))
    );
    try {
      const res = await treatmentService.updateHomepageTreatment(card, { is_visible: nextVisible });
      if (Array.isArray(res?.items)) {
        setHomeCards(res.items);
        setHomeInitialized(true);
      }
      showToast(
        'success',
        nextVisible
          ? `"${card.title}" is now visible on the home page.`
          : `"${card.title}" is now hidden from the home page.`
      );
    } catch (err) {
      setHomeCards(prevSnapshot);
      showToast('error', 'Could not update visibility: ' + (err.message || 'Please check your session.'));
    } finally {
      setBusyHomeId(null);
    }
  };

  const handleMoveHomeCard = async (cardIndex, direction) => {
    if (busyHomeId !== null) return;
    const targetIndex = cardIndex + direction;
    if (targetIndex < 0 || targetIndex >= activeHomeCards.length) return;

    const reordered = [...activeHomeCards];
    const [moved] = reordered.splice(cardIndex, 1);
    reordered.splice(targetIndex, 0, moved);
    const reorderedWithOrder = reordered.map((c, idx) => ({ ...c, sort_order: idx + 1 }));

    const prevSnapshot = homeCards;
    setBusyHomeId(String(moved.id));
    setHomeCards((prev) => [
      ...prev.filter((c) => c.category !== homeCategoryTab),
      ...reorderedWithOrder
    ]);

    try {
      const res = await treatmentService.reorderHomepageTreatments(homeCategoryTab, reorderedWithOrder);
      if (Array.isArray(res?.items)) {
        setHomeCards(res.items);
        setHomeInitialized(true);
      }
      showToast('success', `Moved "${moved.title}" to position #${targetIndex + 1}.`);
    } catch (err) {
      setHomeCards(prevSnapshot);
      showToast('error', 'Could not save new order: ' + (err.message || 'Please check your session.'));
    } finally {
      setBusyHomeId(null);
    }
  };

  const handleDeleteHomeCard = async (card) => {
    if (busyHomeId !== null) return;
    if (!window.confirm(`Remove "${card.title}" from the homepage carousel?`)) return;

    const prevSnapshot = homeCards;
    setBusyHomeId(String(card.id));
    setHomeCards((prev) => prev.filter((c) => String(c.id) !== String(card.id)));
    try {
      const res = await treatmentService.deleteHomepageTreatment(card);
      if (Array.isArray(res?.items)) {
        setHomeCards(res.items);
        setHomeInitialized(true);
      }
      showToast('success', `Removed "${card.title}" from the homepage carousel.`);
    } catch (err) {
      setHomeCards(prevSnapshot);
      showToast('error', 'Failed to remove card: ' + (err.message || 'Please check your session.'));
    } finally {
      setBusyHomeId(null);
    }
  };

  const handleResetHomeDefaults = async () => {
    if (resettingHome) return;
    if (!window.confirm('Reset all 4 homepage treatment tabs back to the original 31 default cards? Custom cards and uploaded homepage photos will be replaced.')) {
      return;
    }
    setResettingHome(true);
    try {
      const res = await treatmentService.seedHomepageTreatments({ force: true });
      if (Array.isArray(res?.items)) {
        setHomeCards(res.items);
        setHomeInitialized(true);
      }
      showToast('success', 'Restored all default homepage treatment cards.');
    } catch (err) {
      showToast('error', 'Reset failed: ' + (err.message || 'Please check your session.'));
    } finally {
      setResettingHome(false);
    }
  };

  const columns = [
    {
      key: 'image',
      label: 'Image',
      sortable: false,
      width: '70px',
      render: (row) => (
        <div className="w-12 h-9 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center shrink-0 shadow-sm">
          {row.image ? (
            <img
              src={normalizeTreatmentImage(row.image)}
              alt={row.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                const el = e.currentTarget;
                if (String(row.image || '').includes('/uploads/')) {
                  setHasMissingUploads(true);
                }
                if (el.dataset.fallbackApplied === '1') {
                  el.onerror = null;
                  el.style.display = 'none';
                  return;
                }
                el.dataset.fallbackApplied = '1';
                el.src = resolveHomepageTreatmentFallbackImage(row);
              }}
            />
          ) : (
            <span className="text-[9px] font-bold text-slate-400">NO IMG</span>
          )}
        </div>
      )
    },
    {
      key: 'title',
      label: 'Treatment Title',
      render: (row) => (
        <div className="flex flex-col text-left max-w-[240px]">
          <span className="font-headline font-bold text-slate-800 dark:text-white text-sm leading-tight">{row.title}</span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium truncate mt-0.5">{row.id}</span>
        </div>
      )
    },
    {
      key: 'category',
      label: 'Category',
      render: (row) => (
        <span className={`text-[9px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-lg border ${CATEGORY_COLORS[row.category] || 'bg-slate-100 text-slate-500 border-slate-200'}`}>
          {row.category === 'hair' ? 'Hair' : row.category === 'body' ? 'Body' : row.category}
        </span>
      )
    },
    {
      key: 'iconName',
      label: 'Icon',
      render: (row) => (
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-900 px-2 py-1 rounded-md border border-slate-200 dark:border-slate-800">
          {row.iconName || 'Smile'}
        </span>
      )
    },
    {
      key: 'desc',
      label: 'Patient Summary',
      render: (row) => (
        <span className="line-clamp-1 max-w-[260px] text-slate-600 dark:text-slate-400 text-xs font-body">
          {row.desc}
        </span>
      )
    }
  ];

  const counts = {
    all: treatments.length,
    dental: treatments.filter((t) => t.category === 'dental').length,
    cosmetic: treatments.filter((t) => t.category === 'cosmetic').length,
    hair: treatments.filter((t) => t.category === 'hair').length,
    body: treatments.filter((t) => t.category === 'body').length
  };

  if (loading && treatments.length === 0 && mainTab === 'catalogue') {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-3 border-brandBlue border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // Track visible position order inside activeHomeCards so admin sees which 5 appear first on desktop
  let visibleRankCounter = 0;

  return (
    <div className="space-y-6 relative z-10 text-left">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-headline font-extrabold text-xl text-slate-800 dark:text-white">
            Treatments Management
          </h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-1">
            {mainTab === 'homepage'
              ? 'Edit, upload photos, hide, or reorder the oval cards shown in the home page "Advanced Dental & Cosmetic Treatments" section'
              : 'Manage clinical services across Dental, Cosmetic, Hair, and Body categories'}
          </p>
        </div>

        {mainTab === 'catalogue' ? (
          <button
            type="button"
            onClick={() => { setEditingItem(null); setModalOpen(true); }}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-brandBlue to-brandSky text-white rounded-xl font-headline font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer border-none"
          >
            <Plus className="w-4 h-4" />
            Add Treatment
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/#jerush-treatments"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-brandSky hover:text-brandBlue rounded-xl font-headline font-bold text-xs uppercase tracking-wider shadow-sm transition-all"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>View Live</span>
            </a>
            <button
              type="button"
              disabled={resettingHome}
              onClick={handleResetHomeDefaults}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-amber-400 hover:text-amber-600 rounded-xl font-headline font-bold text-xs uppercase tracking-wider shadow-sm transition-all cursor-pointer disabled:opacity-50"
              title="Restore original 31 default homepage cards"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${resettingHome ? 'animate-spin' : ''}`} />
              <span>Reset Defaults</span>
            </button>
            <button
              type="button"
              onClick={() => { setEditingHomeCard(null); setHomeModalOpen(true); }}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-brandBlue to-brandSky text-white rounded-xl font-headline font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer border-none"
            >
              <Plus className="w-4 h-4" />
              <span>Add Home Card</span>
            </button>
          </div>
        )}
      </div>

      {/* Feedback Toast Banner */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-3 ${
            feedback.type === 'error'
              ? 'bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-300'
              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-300'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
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
        <div className="p-3.5 rounded-xl border bg-amber-500/10 border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-medium flex items-start justify-between gap-3">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <span>
              Uploaded treatment images in <code className="font-mono font-bold">/uploads/</code> returned HTTP 404 on the server. Displaying matching local showcase photos as fallback — restore your server <code className="font-mono font-bold">uploads/</code> folder or re-upload images to restore custom uploads.
            </span>
          </div>
        </div>
      )}

      {/* Main Switcher Tabs: All Treatments vs Homepage Showcase */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800/80 pb-3">
        <button
          type="button"
          onClick={() => setMainTab('catalogue')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border ${
            mainTab === 'catalogue'
              ? 'bg-brandSky/10 text-brandBlue dark:text-brandSky border-brandSky/30 dark:bg-brandSky/20'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          <Stethoscope className="w-4 h-4" />
          All Treatments ({counts.all})
        </button>

        <button
          type="button"
          onClick={() => setMainTab('homepage')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border ${
            mainTab === 'homepage'
              ? 'bg-brandSky/10 text-brandBlue dark:text-brandSky border-brandSky/30 dark:bg-brandSky/20'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          <Home className="w-4 h-4" />
          Homepage Showcase ({homeVisibleTotal}/{homeCards.length})
        </button>
      </div>

      {/* =================================================================
          TAB 1: ALL TREATMENTS CATALOGUE
         ================================================================= */}
      {mainTab === 'catalogue' && (
        <div className="space-y-6">
          {/* Summary KPI Cards - Clickable Filters */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => setActiveTab(activeTab === 'dental' ? 'all' : 'dental')}
              className={`text-left bg-white/70 dark:bg-slate-900/70 border rounded-2xl p-4 flex items-center gap-3.5 shadow-sm transition-all cursor-pointer ${
                activeTab === 'dental'
                  ? 'border-brandBlue ring-2 ring-brandBlue/20 bg-brandBlue/5 dark:bg-brandBlue/10'
                  : 'border-slate-200/80 dark:border-slate-800 hover:border-brandSky/50'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-brandBlue dark:text-blue-400 flex items-center justify-center shrink-0">
                <Smile className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Dental Care</p>
                <p className="font-headline font-black text-xl text-slate-800 dark:text-white">{counts.dental}</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab(activeTab === 'cosmetic' ? 'all' : 'cosmetic')}
              className={`text-left bg-white/70 dark:bg-slate-900/70 border rounded-2xl p-4 flex items-center gap-3.5 shadow-sm transition-all cursor-pointer ${
                activeTab === 'cosmetic'
                  ? 'border-purple-500 ring-2 ring-purple-500/20 bg-purple-500/5 dark:bg-purple-500/10'
                  : 'border-slate-200/80 dark:border-slate-800 hover:border-purple-400/50'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Skin &amp; Laser</p>
                <p className="font-headline font-black text-xl text-slate-800 dark:text-white">{counts.cosmetic}</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab(activeTab === 'hair' ? 'all' : 'hair')}
              className={`text-left bg-white/70 dark:bg-slate-900/70 border rounded-2xl p-4 flex items-center gap-3.5 shadow-sm transition-all cursor-pointer ${
                activeTab === 'hair'
                  ? 'border-amber-500 ring-2 ring-amber-500/20 bg-amber-500/5 dark:bg-amber-500/10'
                  : 'border-slate-200/80 dark:border-slate-800 hover:border-amber-400/50'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Hair Restoration</p>
                <p className="font-headline font-black text-xl text-slate-800 dark:text-white">{counts.hair}</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab(activeTab === 'body' ? 'all' : 'body')}
              className={`text-left bg-white/70 dark:bg-slate-900/70 border rounded-2xl p-4 flex items-center gap-3.5 shadow-sm transition-all cursor-pointer ${
                activeTab === 'body'
                  ? 'border-emerald-500 ring-2 ring-emerald-500/20 bg-emerald-500/5 dark:bg-emerald-500/10'
                  : 'border-slate-200/80 dark:border-slate-800 hover:border-emerald-400/50'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Heart className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Body Contouring</p>
                <p className="font-headline font-black text-xl text-slate-800 dark:text-white">{counts.body}</p>
              </div>
            </button>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 relative">
            {CATEGORY_TABS.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`relative px-4 py-2 rounded-xl text-xs font-headline font-bold uppercase tracking-wider transition-all duration-200 overflow-hidden cursor-pointer ${
                    isActive
                      ? 'text-white border border-transparent'
                      : 'bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-900 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeTabPill"
                      className="absolute inset-0 bg-gradient-to-r from-brandBlue to-brandSky rounded-xl shadow-md z-0"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">
                    {tab === 'all'
                      ? `All Treatments (${counts.all})`
                      : `${tab.charAt(0).toUpperCase() + tab.slice(1)} (${counts[tab]})`}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Treatments Table */}
          <DataTable
            columns={columns}
            data={filtered}
            searchKeys={['title', 'category', 'desc', 'id']}
            actions={(row) => (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handlePromoteToHomepage(row)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-brandSky hover:bg-sky-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  title="Feature on Homepage Showcase"
                >
                  <Home className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => { setEditingItem(row); setModalOpen(true); }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-brandBlue hover:bg-brandBlue/5 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  title="Edit Treatment"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(row)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer"
                  title="Delete Treatment"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          />
        </div>
      )}

      {/* =================================================================
          TAB 2: HOMEPAGE SHOWCASE ("Advanced Dental & Cosmetic Treatments")
         ================================================================= */}
      {mainTab === 'homepage' && (
        <div className="space-y-5">
          {/* 4 Category Switcher Tabs matching the Homepage Pill Dock */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2 relative">
              {HOMEPAGE_TREATMENT_CATEGORIES.map((cat) => {
                const isActive = homeCategoryTab === cat.id;
                const catCards = homeCards.filter((c) => c.category === cat.id);
                const visibleCount = catCards.filter((c) => c.is_visible !== false).length;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setHomeCategoryTab(cat.id)}
                    className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-headline font-bold uppercase tracking-wider transition-colors duration-200 overflow-hidden cursor-pointer ${
                      isActive
                        ? 'text-white border border-transparent'
                        : 'bg-white/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-brandSky/50 hover:text-brandBlue'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="homeTreatCatPill"
                        className="absolute inset-0 bg-gradient-to-r from-brandBlue to-brandSky rounded-xl shadow-md z-0"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                    <span className="relative z-10 w-5 h-5 rounded-full overflow-hidden bg-white shrink-0 border border-white/40">
                      <img src={cat.gif} alt={cat.label} className="w-full h-full object-cover" />
                    </span>
                    <span className="relative z-10">
                      {cat.label} ({visibleCount}{visibleCount !== catCards.length ? `/${catCards.length}` : ''})
                    </span>
                  </button>
                );
              })}
            </div>

            <span className="text-[11px] font-medium text-slate-400">
              First <strong className="text-slate-600 dark:text-slate-200">5 visible</strong> cards appear immediately on desktop; extra cards scroll smoothly.
            </span>
          </div>

          {/* Oval Cards Visual Management Grid */}
          {loadingHome && homeCards.length === 0 ? (
            <div className="flex items-center justify-center h-52">
              <div className="w-8 h-8 border-3 border-brandSky border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : activeHomeCards.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {activeHomeCards.map((card, idx) => {
                const isVisible = card.is_visible !== false;
                if (isVisible) visibleRankCounter++;
                const isFirstFive = isVisible && visibleRankCounter <= 5;
                const isBusy = busyHomeId === String(card.id);
                const imgSrc = normalizeTreatmentImage(card.image);

                return (
                  <div
                    key={card.id}
                    className={`bg-white dark:bg-slate-900 border rounded-2xl p-3.5 flex flex-col justify-between transition-all shadow-sm hover:shadow-md ${
                      isVisible
                        ? 'border-slate-200/90 dark:border-slate-800'
                        : 'border-dashed border-slate-300 dark:border-slate-700 opacity-65'
                    }`}
                  >
                    <div>
                      {/* Top Meta Row (outside image) */}
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-headline font-extrabold text-slate-600 dark:text-slate-300">
                          #{idx + 1}
                        </span>
                        {isVisible ? (
                          <span
                            className={`text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                              isFirstFive
                                ? 'bg-sky-50 text-brandBlue border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800/60'
                                : 'bg-slate-50 text-slate-400 border-slate-200 dark:bg-slate-800/60 dark:border-slate-700'
                            }`}
                          >
                            {isFirstFive ? 'First 5' : 'Scroll'}
                          </span>
                        ) : (
                          <span className="text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md border bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60">
                            Hidden
                          </span>
                        )}
                      </div>

                      {/* Clean Oval Capsule Preview (zero text inside photo) */}
                      <div
                        onClick={() => { setEditingHomeCard(card); setHomeModalOpen(true); }}
                        className="mx-auto w-full max-w-[165px] aspect-[3.4/5.1] rounded-[110px] bg-gradient-to-b from-[#f8fafc] via-[#f0f7ff] to-[#e0f2fe] dark:from-slate-800 dark:to-slate-900 border border-sky-200/80 dark:border-slate-700 p-1.5 overflow-hidden cursor-pointer group"
                        title="Click to edit card & photo"
                      >
                        <div className="w-full h-full rounded-[100px] overflow-hidden bg-slate-100 dark:bg-slate-950 flex items-center justify-center">
                          {imgSrc ? (
                            <img
                              key={`${card.id}-${imgSrc}`}
                              src={imgSrc}
                              alt={card.title}
                              loading="lazy"
                              onError={(e) => {
                                const el = e.currentTarget;
                                if (String(card.image || '').includes('/uploads/')) {
                                  setHasMissingUploads(true);
                                }
                                if (el.dataset.fallbackApplied === '1') {
                                  el.onerror = null;
                                  return;
                                }
                                el.dataset.fallbackApplied = '1';
                                el.src = resolveHomepageTreatmentFallbackImage(card);
                              }}
                              className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                            />
                          ) : (
                            <ImageIcon className="w-6 h-6 text-slate-300 dark:text-slate-600" />
                          )}
                        </div>
                      </div>

                      {/* Title, Subtitle & Destination Path */}
                      <div className="mt-3 text-center px-0.5">
                        <h3 className="font-headline font-bold text-xs sm:text-[13px] text-slate-800 dark:text-white line-clamp-1" title={card.title}>
                          {card.title}
                        </h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5" title={card.subtitle}>
                          {card.subtitle || 'No subtitle'}
                        </p>
                        <p className="text-[9px] font-mono text-slate-400 truncate mt-1" title={card.path}>
                          {card.path}
                        </p>
                      </div>
                    </div>

                    {/* Footer Action Controls */}
                    <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-1">
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          disabled={idx === 0 || busyHomeId !== null}
                          onClick={() => handleMoveHomeCard(idx, -1)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-brandBlue hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                          title="Move earlier"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === activeHomeCards.length - 1 || busyHomeId !== null}
                          onClick={() => handleMoveHomeCard(idx, 1)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-brandBlue hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                          title="Move later"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          disabled={busyHomeId !== null}
                          onClick={() => handleToggleHomeVisibility(card)}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-40 ${
                            isVisible
                              ? 'text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/30'
                              : 'text-amber-600 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-300'
                          }`}
                          title={isVisible ? 'Hide from home page' : 'Show on home page'}
                        >
                          {isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => { setEditingHomeCard(card); setHomeModalOpen(true); }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-brandBlue hover:bg-brandBlue/10 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                          title="Edit card & image"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={busyHomeId !== null}
                          onClick={() => handleDeleteHomeCard(card)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer disabled:opacity-40"
                          title="Remove from home page"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-14 px-6 text-center bg-white/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 rounded-2xl">
              <Home className="w-9 h-9 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                No homepage cards in {getHomepageCategoryLabel(homeCategoryTab)} yet
              </p>
              <p className="text-xs text-slate-400 mt-1 mb-4">
                Add a treatment card to showcase it in the home page oval carousel.
              </p>
              <button
                type="button"
                onClick={() => { setEditingHomeCard(null); setHomeModalOpen(true); }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-brandBlue to-brandSky text-white rounded-xl text-xs font-headline font-bold uppercase tracking-wider shadow-sm cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Home Card</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Existing Catalogue Add/Edit Modal */}
      <TreatmentFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        treatment={editingItem}
      />

      {/* New Homepage Showcase Oval Card Modal */}
      <HomepageTreatmentModal
        open={homeModalOpen}
        onClose={() => setHomeModalOpen(false)}
        onSave={handleSaveHomeCard}
        card={editingHomeCard}
        defaultCategory={homeCategoryTab}
        catalogueTreatments={treatments}
      />
    </div>
  );
}
