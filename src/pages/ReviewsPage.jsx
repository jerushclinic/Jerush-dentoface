import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Star,
  ChevronDown,
  ExternalLink,
  RefreshCw,
  MapPin,
  SlidersHorizontal
} from 'lucide-react';
import { reviewService } from '../services/reviewService';
import { reviews as mockReviews } from '../data/reviews';

const EASE = [0.22, 1, 0.36, 1];

const AVATAR_PALETTES = [
  'bg-[#0284C7] text-white',
  'bg-[#0F766E] text-white',
  'bg-[#7C3AED] text-white',
  'bg-[#B45309] text-white',
  'bg-[#1D4ED8] text-white',
  'bg-[#0369A1] text-white'
];

const CATEGORY_TABS = [
  { id: 'all', label: 'All Reviews' },
  { id: 'dental', label: 'Dental Care' },
  { id: 'skin', label: 'Skin Care' },
  { id: 'hair', label: 'Hair Care' },
  { id: 'body', label: 'Body Care' }
];

const BRANCH_REVIEW_TARGETS = [
  { id: 'thuckalay', label: 'Thuckalay', url: 'https://g.page/r/CWwRysJldQJZEBM/review' },
  { id: 'chennai', label: 'Chennai', url: 'https://g.page/r/CSJXnBW82h8tEBM/review' },
  { id: 'trichy', label: 'Trichy', url: 'https://g.page/r/CbXTRm8xYU3fEBM/review' }
];

function GoogleBadgeIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.105-2.96l-3.88-3.05c-1.08.72-2.45 1.16-4.225 1.16-3.25 0-6.01-2.19-7-5.15H.98v3.14C3.05 21.25 7.24 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5 14c-.25-.72-.39-1.49-.39-2.29 0-.8.14-1.57.39-2.29V6.28H.98C.35 7.53 0 8.95 0 11.71s.35 4.18.98 5.43L5 14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.58c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.07 15.3 0 12 0 7.24 0 3.05 2.75.98 6.86L5 10c.99-2.96 3.75-5.42 7-5.42Z"
      />
    </svg>
  );
}

function classifyCategory(rev) {
  const haystack = `${rev.treatment || ''} ${rev.text || ''}`.toLowerCase();
  if (/hair|qr678|gfc|transplant|bald|scalp|prp|follicle|dandruff/.test(haystack)) {
    return 'hair';
  }
  if (/body|cryo|slimming|emsella|emsculpt|contour|weight|fat/.test(haystack)) {
    return 'body';
  }
  if (/skin|pico|co2|hydra|peel|laser|melasma|acne|pigment|facial|botox|wart|mole|glow/.test(haystack)) {
    return 'skin';
  }
  return 'dental';
}

function getInitials(name = '') {
  const cleaned = String(name)
    .replace(/^(shri\.|mr\.|mrs\.|ms\.|dr\.|the)\s+/gi, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'JR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function ReviewAvatar({ rev, index }) {
  const [imgFailed, setImgFailed] = useState(false);
  const paletteClass = AVATAR_PALETTES[index % AVATAR_PALETTES.length];
  const hasPhoto = Boolean(rev.image) && !imgFailed;

  return (
    <div
      className={`w-11 h-11 rounded-full shrink-0 overflow-hidden shadow-sm flex items-center justify-center font-headline font-bold text-sm select-none ${
        hasPhoto ? 'bg-slate-100 border border-slate-200/80' : paletteClass
      }`}
    >
      {hasPhoto ? (
        <img
          src={rev.image}
          alt={rev.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span>{getInitials(rev.name)}</span>
      )}
    </div>
  );
}

function ReviewCard({ rev, index, isExpanded, onToggleExpand }) {
  const text = String(rev.text || '').trim();
  const isLong = text.length > 165;
  const rating = Math.max(1, Math.min(5, Number(rev.rating) || 5));
  const subMeta = rev.relativeTime || rev.location || 'Verified Patient';

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.04, 0.24), ease: EASE }}
      whileHover={{ y: -4 }}
      className="bg-white rounded-2xl border border-slate-200/75 p-5 sm:p-6 shadow-[0_8px_28px_rgba(14,39,82,0.055)] hover:shadow-[0_18px_40px_rgba(12,91,198,0.11)] hover:border-sky-200 transition-all duration-300 flex flex-col justify-between"
    >
      <div>
        {/* Card Header: Avatar + Name/Time + Google Icon */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <ReviewAvatar rev={rev} index={index} />
            <div className="min-w-0 text-left">
              <h3 className="font-headline font-bold text-[15px] text-slate-900 truncate leading-snug">
                {rev.name}
              </h3>
              <p className="text-xs text-slate-400 font-medium truncate mt-0.5">
                {subMeta}
              </p>
            </div>
          </div>

          <div
            className="shrink-0 flex items-center gap-1.5 pt-0.5"
            title={rev.source === 'google' ? 'Synced from Google Business' : 'Verified Patient Review'}
          >
            <GoogleBadgeIcon className="w-5 h-5" />
          </div>
        </div>

        {/* 5 Golden Stars */}
        <div className="flex items-center gap-0.5 mt-3.5" aria-label={`Rated ${rating} out of 5`}>
          {Array.from({ length: 5 }).map((_, starIdx) => (
            <Star
              key={starIdx}
              className={`w-4 h-4 ${
                starIdx < rating
                  ? 'text-amber-400 fill-amber-400'
                  : 'text-slate-200 fill-slate-200'
              }`}
            />
          ))}
        </div>

        {/* Review Body + Read More Toggle */}
        <div className="mt-3 text-left">
          <p className={`text-[13.5px] leading-relaxed text-slate-600 font-normal ${isExpanded ? '' : 'line-clamp-4'}`}>
            "{text}"
          </p>
          {isLong && (
            <button
              type="button"
              onClick={() => onToggleExpand(rev.id)}
              className="mt-1.5 text-xs font-headline font-bold text-brandBlue hover:text-brandSky transition-colors"
            >
              {isExpanded ? 'Show less' : 'Read more'}
            </button>
          )}
        </div>
      </div>

      {/* Clean Bottom Treatment & Branch Meta */}
      {(rev.treatment || rev.location) && (
        <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-slate-500">
          {rev.treatment && (
            <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-brandBlue border border-sky-100/90 truncate max-w-[200px]">
              {rev.treatment}
            </span>
          )}
          {rev.location && (
            <span className="inline-flex items-center gap-1 text-slate-400 ml-auto truncate max-w-[145px]">
              <MapPin className="w-3 h-3 text-brandSky shrink-0" />
              {rev.location}
            </span>
          )}
        </div>
      )}
    </motion.article>
  );
}

export default function ReviewsPage() {
  const [reviewsList, setReviewsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [googleStats, setGoogleStats] = useState({
    connected: false,
    rating: '4.8',
    totalReviews: 1250,
    lastSyncedAt: null,
    writeReviewUrls: {}
  });

  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [visibleCount, setVisibleCount] = useState(6);
  const [expandedIds, setExpandedIds] = useState({});
  const [selectedBranch, setSelectedBranch] = useState('thuckalay');

  const loadAllReviews = useCallback(async ({ isManualRefresh = false } = {}) => {
    if (isManualRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const [dbData, googleData] = await Promise.all([
        reviewService.getReviews().catch(() => mockReviews),
        reviewService.getGoogleReviews().catch(() => null)
      ]);

      const cleanNameKey = (name = '') =>
        String(name)
          .toLowerCase()
          .replace(/^(shri\.|mr\.|mrs\.|ms\.|dr\.)\s+/gi, '')
          .replace(/[^a-z0-9]/gi, '');

      const safeDbList = (Array.isArray(dbData) ? dbData : mockReviews)
        .filter((r) => r && String(r.text || '').trim().length > 0)
        .map((rev, idx) => {
          let resolvedImage = rev.image;
          if (!resolvedImage) {
            const dbClean = cleanNameKey(rev.name);
            const match = mockReviews.find((m) => {
              const staticClean = cleanNameKey(m.name);
              return staticClean && dbClean && (staticClean.includes(dbClean) || dbClean.includes(staticClean));
            });
            if (match?.image) resolvedImage = match.image;
          }
          return {
            ...rev,
            id: rev.id || `db-${idx}`,
            image: resolvedImage || '',
            source: rev.source || 'verified',
            timestamp: rev.timestamp || (1700000000 - idx * 86400),
            categoryKey: classifyCategory(rev)
          };
        });

      const liveGoogleList = Array.isArray(googleData?.reviews)
        ? googleData.reviews
            .filter((g) => g && String(g.text || '').trim().length > 0)
            .map((g, idx) => ({
              ...g,
              id: g.id || `google-${idx}`,
              source: 'google',
              categoryKey: classifyCategory(g)
            }))
        : [];

      const seen = new Set();
      const merged = [];
      for (const item of [...liveGoogleList, ...safeDbList]) {
        const key = `${cleanNameKey(item.name)}-${String(item.text || '').slice(0, 36).toLowerCase()}`;
        if (!seen.has(key)) {
          seen.add(key);
          merged.push(item);
        }
      }

      setReviewsList(merged);

      if (googleData) {
        setGoogleStats({
          connected: Boolean(googleData.connected),
          rating: Number(googleData.rating) > 0 ? Number(googleData.rating).toFixed(1) : '4.8',
          totalReviews: Number(googleData.totalReviews) > 0 ? Number(googleData.totalReviews) : 1250,
          lastSyncedAt: googleData.lastSyncedAt || null,
          writeReviewUrls: googleData.writeReviewUrls || {}
        });
      }
    } catch (err) {
      console.error('Failed to load reviews:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    loadAllReviews();
  }, [loadAllReviews]);

  useEffect(() => {
    setVisibleCount(6);
  }, [activeCategory, searchQuery, sortBy]);

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const categoryCounts = useMemo(() => {
    const counts = { all: reviewsList.length, dental: 0, skin: 0, hair: 0, body: 0 };
    for (const r of reviewsList) {
      const k = r.categoryKey || classifyCategory(r);
      if (counts[k] !== undefined) counts[k] += 1;
    }
    return counts;
  }, [reviewsList]);

  const filteredAndSortedReviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = reviewsList.filter((rev) => {
      const cat = rev.categoryKey || classifyCategory(rev);
      if (activeCategory !== 'all' && cat !== activeCategory) return false;
      if (!q) return true;
      return (
        String(rev.name || '').toLowerCase().includes(q) ||
        String(rev.location || '').toLowerCase().includes(q) ||
        String(rev.treatment || '').toLowerCase().includes(q) ||
        String(rev.text || '').toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'highest') {
        const diff = (Number(b.rating) || 5) - (Number(a.rating) || 5);
        if (diff !== 0) return diff;
      }
      if (sortBy === 'google-first') {
        const gDiff = (b.source === 'google' ? 1 : 0) - (a.source === 'google' ? 1 : 0);
        if (gDiff !== 0) return gDiff;
      }
      return (Number(b.timestamp) || 0) - (Number(a.timestamp) || 0);
    });
  }, [reviewsList, activeCategory, searchQuery, sortBy]);

  const visibleReviews = filteredAndSortedReviews.slice(0, visibleCount);
  const hasMore = visibleReviews.length < filteredAndSortedReviews.length;

  const formattedTotalReviews =
    googleStats.connected && Number(googleStats.totalReviews) > 0
      ? Number(googleStats.totalReviews).toLocaleString('en-IN')
      : '1,250+';

  const selectedBranchObj = BRANCH_REVIEW_TARGETS.find((b) => b.id === selectedBranch) || BRANCH_REVIEW_TARGETS[0];
  const activeWriteReviewUrl = selectedBranchObj.url;

  const lastUpdatedLabel = googleStats.lastSyncedAt
    ? new Date(googleStats.lastSyncedAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      })
    : 'Recently updated';

  const schemaData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.jerushdentoface.com/' },
          { '@type': 'ListItem', position: 2, name: 'Patient & Google Reviews', item: 'https://www.jerushdentoface.com/reviews' }
        ]
      },
      {
        '@type': ['MedicalClinic', 'Dentist'],
        '@id': 'https://www.jerushdentoface.com/#organization',
        name: 'Jerush Dentofacial & Cosmetic Laser Centre',
        url: 'https://www.jerushdentoface.com',
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: String(googleStats.rating || '4.8'),
          reviewCount: String(googleStats.totalReviews || '1250'),
          bestRating: '5',
          worstRating: '1'
        },
        review: reviewsList.slice(0, 6).map((rev) => ({
          '@type': 'Review',
          author: {
            '@type': 'Person',
            name: String(rev.name || 'Verified Patient')
          },
          reviewRating: {
            '@type': 'Rating',
            ratingValue: String(Math.max(1, Math.min(5, Number(rev.rating) || 5))),
            bestRating: '5',
            worstRating: '1'
          },
          reviewBody: String(rev.text || '')
        }))
      }
    ]
  };

  return (
    <main className="w-full bg-[#F8FBFF] font-body text-left min-h-screen pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
      />

      {/* ══════════════════════════════════════════════════════════════════════
          HERO BANNER: Google Reviews Showcase + Live Score Card + Clinic Facade
      ══════════════════════════════════════════════════════════════════════ */}
      <section className="relative w-full overflow-hidden bg-gradient-to-br from-[#0A2252] via-[#1755AF] to-[#1FA6EB] pt-[108px] min-[1281px]:pt-8 pb-20 sm:pb-24 px-4 sm:px-6 text-white">
        {/* Soft Atmospheric Glow Accents */}
        <div
          className="absolute -top-24 left-1/3 w-[480px] h-[480px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.22) 0%, transparent 70%)' }}
          aria-hidden="true"
        />

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-headline font-bold text-sky-100/85 mb-5 sm:mb-6">
            <Link to="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span className="text-white/40">&rsaquo;</span>
            <span className="text-white">Patient &amp; Google Reviews</span>
          </nav>

          {/* Main 3-Zone Hero Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-center">
            {/* Left: Google Reviews Title & Description */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: EASE }}
              className="lg:col-span-5 space-y-3.5"
            >
              <h1
                style={{ lineHeight: 1.4 }}
                className="font-headline font-black text-3xl sm:text-4xl lg:text-[2.35rem] xl:text-[2.65rem] text-white leading-[1.4] tracking-tight"
              >
                Verified Patient &amp;{' '}
                <span className="bg-gradient-to-r from-brandSky via-sky-200 to-white bg-clip-text text-transparent">
                  Google Reviews
                </span>
              </h1>

              <p className="text-sky-50/95 text-sm sm:text-[15px] font-medium leading-relaxed max-w-md">
                Read authentic patient feedback and 4.8-star Google ratings for dental implants, clear aligners, hair restoration &amp; skin care across Thuckalay, Chennai &amp; Trichy.
              </p>

              <div className="w-16 h-1 rounded-full bg-amber-400 shadow-sm" aria-hidden="true" />
            </motion.div>

            {/* Center: Floating Frosted Google Rating Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
              className="lg:col-span-3 flex lg:justify-center"
            >
              <div className="w-full max-w-[300px] bg-white/15 backdrop-blur-md border border-white/25 rounded-3xl px-5 py-5 shadow-[0_20px_50px_rgba(7,19,36,0.28)] flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-white shadow-md flex items-center justify-center shrink-0">
                  <GoogleBadgeIcon className="w-7 h-7" />
                </div>
                <div>
                  <div className="flex items-baseline gap-1">
                    <span className="font-headline font-black text-3xl sm:text-[2.1rem] text-white leading-none tracking-tight">
                      {googleStats.rating}
                    </span>
                    <span className="text-sm font-bold text-sky-100/85">/ 5</span>
                  </div>
                  <div className="flex items-center gap-0.5 mt-1.5" aria-label="4.8 out of 5 stars">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-xs font-semibold text-sky-100/95 mt-1">
                    {formattedTotalReviews} Google Reviews
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Right: Clean Clinic Facade Showcase (Zero text overlay inside image) */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.75, delay: 0.18, ease: EASE }}
              className="lg:col-span-4"
            >
              <div className="w-full max-w-[390px] mx-auto lg:ml-auto rounded-3xl border-[3px] border-white/30 bg-white/10 p-1 shadow-[0_24px_60px_rgba(7,19,36,0.34)]">
                <div className="w-full aspect-[16/10] rounded-[20px] overflow-hidden bg-slate-900">
                  <img
                    src="/images/infrastructure/centres-of-excellence.webp"
                    alt="Jerush Dentofacial and Cosmetic Laser Centre exterior building"
                    loading="eager"
                    fetchPriority="high"
                    className="w-full h-full object-cover object-[center_42%]"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Smooth Bottom Wave Transition */}
        <svg
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          className="absolute bottom-0 inset-x-0 w-full h-10 sm:h-14 pointer-events-none"
          aria-hidden="true"
        >
          <path
            d="M0,44 C320,84 680,10 1060,46 C1260,64 1370,56 1440,36 L1440,80 L0,80 Z"
            fill="#F8FBFF"
          />
        </svg>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          TOP ACTION BANNER ("Share your experience on Google") — Replaces 4-Point Strip
      ══════════════════════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-8 relative z-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.12, ease: EASE }}
          className="rounded-3xl bg-gradient-to-r from-white via-[#F6FAFF] to-[#EAF4FF] border border-sky-200/80 p-5 sm:p-6 shadow-[0_14px_40px_rgba(14,39,82,0.09)] flex flex-col lg:flex-row lg:items-center justify-between gap-5"
        >
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white border border-sky-100 shadow-sm flex items-center justify-center shrink-0">
              <GoogleBadgeIcon className="w-7 h-7 sm:w-8 sm:h-8" />
            </div>
            <div>
              <p className="text-[11px] font-headline font-extrabold uppercase tracking-wider text-brandBlue">
                Had a treatment at Jerush?
              </p>
              <h2
                style={{ lineHeight: 1.4 }}
                className="font-headline font-black text-lg sm:text-xl text-slate-900 leading-[1.4]"
              >
                Share your{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  experience on Google
                </span>
              </h2>
              <p className="text-xs sm:text-[13px] text-slate-600 mt-0.5 max-w-xl">
                Select your Centre and leave a quick Google rating — your story helps patients choose care with confidence.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-1 bg-white border border-sky-200/80 rounded-full p-1 shadow-sm">
              {BRANCH_REVIEW_TARGETS.map((branch) => {
                const active = selectedBranch === branch.id;
                return (
                  <button
                    key={branch.id}
                    type="button"
                    onClick={() => setSelectedBranch(branch.id)}
                    className={`relative px-3.5 py-1.5 rounded-full text-[11px] font-headline font-bold transition-colors ${
                      active ? 'text-white' : 'text-slate-600 hover:text-brandBlue'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="reviewsWriteBranchPill"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-slate-900 shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{branch.label}</span>
                  </button>
                );
              })}
            </div>

            <a
              href={activeWriteReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-full bg-gradient-to-r from-brandBlue to-brandSky text-white font-headline font-bold text-xs sm:text-sm shadow-[0_10px_26px_rgba(12,91,198,0.28)] hover:shadow-[0_14px_32px_rgba(30,151,212,0.38)] hover:-translate-y-0.5 transition-all"
            >
              <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center shrink-0">
                <GoogleBadgeIcon className="w-3.5 h-3.5" />
              </span>
              <span>Write a Review on Google</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-90" />
            </a>
          </div>
        </motion.div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          INTERACTIVE FILTERS + SEARCH + SORT BAR + 3-COLUMN REVIEW GRID
      ══════════════════════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-9 sm:mt-11">
        {/* Two-Color SEO Section Heading */}
        <div className="mb-6 text-left">
          <h2
            style={{ lineHeight: 1.4 }}
            className="font-headline font-black text-2xl sm:text-3xl text-slate-900 leading-[1.4]"
          >
            Real Patient Stories{' '}
            <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
              Across Specialties
            </span>
          </h2>
          <p className="text-slate-600 text-sm mt-1">
            Browse verified testimonials for dental, cosmetic laser skin, hair transplant, and body contouring care.
          </p>
        </div>

        {/* Category Tabs + Search & Sort Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-2 overflow-x-auto pb-1.5 lg:pb-0 no-scrollbar">
            {CATEGORY_TABS.map((tab) => {
              const isActive = activeCategory === tab.id;
              const count = tab.id === 'all' ? formattedTotalReviews : categoryCounts[tab.id];
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategory(tab.id)}
                  className={`relative shrink-0 px-4 py-2.5 rounded-full text-xs sm:text-[13px] font-headline font-bold transition-colors border ${
                    isActive
                      ? 'text-white border-transparent'
                      : 'bg-white text-slate-700 border-slate-200/90 hover:border-sky-300 hover:text-brandBlue shadow-sm'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="reviewsCategoryActivePill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-brandBlue to-brandSky shadow-sm"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <span>{tab.label}</span>
                    {tab.id === 'all' ? (
                      <span className={`text-[11px] font-semibold ${isActive ? 'text-sky-100' : 'text-slate-400'}`}>
                        ({count})
                      </span>
                    ) : categoryCounts[tab.id] > 0 ? (
                      <span className={`text-[11px] font-semibold ${isActive ? 'text-sky-100' : 'text-slate-400'}`}>
                        ({categoryCounts[tab.id]})
                      </span>
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search treatment, name..."
                className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-slate-200/90 rounded-full text-xs sm:text-[13px] text-slate-800 placeholder-slate-400 outline-none focus:border-brandSky transition-colors shadow-sm"
              />
            </div>

            <div className="relative shrink-0">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort reviews"
                className="appearance-none pl-9 pr-8 py-2.5 bg-white border border-slate-200/90 rounded-full text-xs sm:text-[13px] font-headline font-bold text-slate-700 outline-none focus:border-brandSky cursor-pointer shadow-sm"
              >
                <option value="recent">Sort by: Most Recent</option>
                <option value="highest">Sort by: Highest Rated</option>
                {googleStats.connected && <option value="google-first">Sort by: Google First</option>}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Loading State / Empty State / 3-Column Reviews Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="h-60 rounded-2xl bg-white border border-slate-100 p-6 animate-pulse space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-slate-200/80" />
                  <div className="space-y-2 flex-1">
                    <div className="h-3.5 w-32 bg-slate-200/80 rounded" />
                    <div className="h-2.5 w-20 bg-slate-100 rounded" />
                  </div>
                </div>
                <div className="h-3 w-24 bg-amber-100 rounded" />
                <div className="space-y-2 pt-2">
                  <div className="h-3 w-full bg-slate-100 rounded" />
                  <div className="h-3 w-11/12 bg-slate-100 rounded" />
                  <div className="h-3 w-3/4 bg-slate-100 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : visibleReviews.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              <AnimatePresence mode="popLayout">
                {visibleReviews.map((rev, idx) => (
                  <ReviewCard
                    key={rev.id || idx}
                    rev={rev}
                    index={idx}
                    isExpanded={Boolean(expandedIds[rev.id])}
                    onToggleExpand={toggleExpand}
                  />
                ))}
              </AnimatePresence>
            </div>

            {hasMore && (
              <div className="mt-10 flex justify-center">
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setVisibleCount((c) => c + 6)}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-white border border-slate-200 text-slate-700 hover:border-brandSky hover:text-brandBlue font-headline font-bold text-sm shadow-sm hover:shadow-md transition-all"
                >
                  <span>Load More Reviews</span>
                  <ChevronDown className="w-4 h-4" />
                </motion.button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16 px-6 bg-white border border-slate-200/80 rounded-3xl shadow-sm">
            <p className="text-slate-800 font-headline font-bold text-lg">
              No matching patient reviews found.
            </p>
            <p className="text-slate-500 text-sm mt-1">
              Try switching category tabs or clearing your search filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all');
                setSearchQuery('');
              }}
              className="mt-5 px-5 py-2.5 rounded-full bg-brandBlue text-white font-headline font-bold text-xs uppercase tracking-wider hover:bg-brandSky transition-colors"
            >
              Show All Reviews
            </button>
          </div>
        )}

        {/* Bottom Live Attribution & Sync Bar */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <GoogleBadgeIcon className="w-4 h-4" />
            <span>
              {googleStats.connected
                ? 'Powered by Google Business Reviews (Live)'
                : 'Patient & Google Business Reviews'}
            </span>
          </span>
          <span className="text-slate-300">|</span>
          <span className="inline-flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${googleStats.connected ? 'bg-emerald-500' : 'bg-sky-500'}`} />
            <span>Updated: {lastUpdatedLabel}</span>
          </span>
          <button
            type="button"
            onClick={() => loadAllReviews({ isManualRefresh: true })}
            disabled={refreshing}
            title="Refresh reviews"
            className="inline-flex items-center gap-1 text-slate-500 hover:text-brandBlue transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </section>
    </main>
  );
}
