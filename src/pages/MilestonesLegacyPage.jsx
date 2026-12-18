import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, ChevronRight, X, Images
} from 'lucide-react';
import { DEFAULT_MILESTONES, resolveMilestoneFallbackImage } from '../data/milestonesData';
import { milestoneService, MILESTONES_UPDATE_EVENT } from '../services/milestoneService';

const SMOOTH_EASE = [0.25, 0.88, 0.32, 1];

const JOURNEY_WAYPOINTS = [
  {
    id: 'beginning',
    label: 'The Beginning',
    isItalicLabel: true,
    offsetClass: 'lg:mt-[26px]',
    image: '/images/milestones-legacy/2002-first-jerush-building-inaguration/jerush-2002-clinic-inauguration-01.webp',
    imageAlt: 'Original Jerush Dental Clinic inaugurated in 2002 at Thuckalay',
    imagePos: 'object-center',
    caption: 'The establishment of Jerush Dental Clinic.'
  },
  {
    id: '2015',
    label: '2015',
    isItalicLabel: false,
    offsetClass: 'lg:mt-[2px]',
    image: '/images/milestones-legacy/2015-chennai-expansion/jerush-2015-chennai-expansion-02.webp',
    imageAlt: 'Jerush Dental Clinic & Facial Corrective Centre Chennai expansion in 2015',
    imagePos: 'object-center',
    caption: 'A significant chapter in our growth journey.'
  },
  {
    id: '2023',
    label: '2023',
    isItalicLabel: false,
    offsetClass: 'lg:mt-[22px]',
    image: '/images/milestones-legacy/2023-chennai-second-phase/chennai-second-phase-ribbon-cutting-ceremony.webp',
    imageAlt: 'Chennai Second Phase Expansion ribbon cutting ceremony in 2023',
    imagePos: 'object-[center_20%]',
    caption: 'Chennai – Second Phase Expansion.'
  },
  {
    id: '2026',
    label: '2026',
    isItalicLabel: false,
    offsetClass: 'lg:mt-[0px]',
    image: '/images/milestones-legacy/2026-jerushaligne-manufacturing-unit/jerushaligne-clear-aligners-unit-open.webp',
    imageAlt: 'Inauguration of Advanced Dental & Cosmetic Unit and Jerushaligne Clear Aligner Manufacturing Unit in 2026',
    imagePos: 'object-[center_22%]',
    caption: 'A new era with an Advanced Dental & Cosmetic Unit and the Jerushaligne Clear Aligner Manufacturing Unit.'
  }
];

function WaypointPhotoFrame({
  wp,
  isActive,
  loading = 'eager',
  frameClassName = 'w-[184px] xl:w-[196px] h-[116px]',
  outerRadius = 'rounded-2xl p-1.5',
  innerRadius = 'rounded-xl',
  imgHoverZoom = false
}) {
  return (
    <div
      className={`${frameClassName} ${outerRadius} bg-white/95 border transition-all duration-300 shadow-[0_10px_24px_rgba(14,39,82,0.10)] ${
        isActive
          ? 'border-brandSky ring-2 ring-brandSky/25 shadow-[0_16px_32px_rgba(12,91,198,0.18)]'
          : 'border-[#DFD2B8]/85 group-hover:border-sky-300 group-hover:shadow-[0_14px_28px_rgba(14,39,82,0.14)]'
      }`}
    >
      <div className={`w-full h-full ${innerRadius} overflow-hidden bg-[#ECE3D0]`}>
        <img
          src={wp.image}
          alt={wp.imageAlt}
          loading={loading}
          className={`w-full h-full object-cover ${wp.imagePos || 'object-center'} ${
            imgHoverZoom ? 'transition-transform duration-500 group-hover:scale-105' : ''
          }`}
        />
      </div>
    </div>
  );
}

function toRomanNumeral(num) {
  let n = Math.floor(Number(num));
  if (!Number.isFinite(n) || n <= 0) return String(num);
  const numerals = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
  ];
  let out = '';
  for (const [val, sym] of numerals) {
    while (n >= val) {
      out += sym;
      n -= val;
    }
  }
  return out;
}

function getMilestonePhotosList(milestone) {
  if (!milestone) return [];
  const list = Array.isArray(milestone.photos) ? milestone.photos.filter((p) => p && p.image_url) : [];
  const coverUrl = typeof milestone.cover_image === 'string' ? milestone.cover_image.trim() : '';

  if (coverUrl) {
    const coverIdx = list.findIndex((p) => String(p.image_url || '').trim() === coverUrl);
    if (coverIdx === 0) {
      return list;
    }
    if (coverIdx > 0) {
      const selected = list[coverIdx];
      return [selected, ...list.slice(0, coverIdx), ...list.slice(coverIdx + 1)];
    }
    return [{ id: 'cover', image_url: coverUrl, caption: milestone.title || '' }, ...list];
  }

  return list;
}

export default function MilestonesLegacyPage() {
  const [activeStopIdx, setActiveStopIdx] = useState(0);
  const [milestones, setMilestones] = useState(DEFAULT_MILESTONES);
  const [selectedMilestoneId, setSelectedMilestoneId] = useState(() => DEFAULT_MILESTONES[0]?.id);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [railScrollState, setRailScrollState] = useState({
    canScrollLeft: false,
    canScrollRight: false,
    isOverflowing: false
  });

  const yearRailContainerRef = useRef(null);
  const yearRailBarRef = useRef(null);
  const programmaticScrollTimerRef = useRef(null);
  const isProgrammaticScrollRef = useRef(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  // Load admin-managed milestones live and auto-sync when edited in Admin
  useEffect(() => {
    let mounted = true;
    const syncMilestones = () => {
      milestoneService
        .getPublicMilestones()
        .then((list) => {
          if (!mounted || !Array.isArray(list) || list.length === 0) return;
          setMilestones(list);
          setSelectedMilestoneId((prevId) => {
            if (list.some((m) => String(m.id) === String(prevId))) return prevId;
            return list[0].id;
          });
        })
        .catch(() => { });
    };

    syncMilestones();

    const handleLiveUpdate = () => syncMilestones();
    const handleStorage = (e) => {
      if (e.key === 'jerush_milestones_v1') syncMilestones();
    };
    window.addEventListener(MILESTONES_UPDATE_EVENT, handleLiveUpdate);
    window.addEventListener('storage', handleStorage);
    return () => {
      mounted = false;
      window.removeEventListener(MILESTONES_UPDATE_EVENT, handleLiveUpdate);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const activeMilestoneIndex = Math.max(
    0,
    milestones.findIndex((m) => String(m.id) === String(selectedMilestoneId))
  );
  const activeMilestone = milestones[activeMilestoneIndex] || milestones[0] || DEFAULT_MILESTONES[0];

  const milestonePhotos = useMemo(() => getMilestonePhotosList(activeMilestone), [activeMilestone]);

  const safeSlideIdx = milestonePhotos.length > 0 ? Math.min(activeSlideIdx, milestonePhotos.length - 1) : 0;
  const activePhoto = milestonePhotos[safeSlideIdx] || null;

  // Scroll-spy syncing sticky year rail with currently visible historical chapter
  useEffect(() => {
    if (typeof window === 'undefined' || milestones.length === 0) return;

    let ticking = false;
    const updateActiveFromScroll = () => {
      ticking = false;
      if (isProgrammaticScrollRef.current) return;

      const railH = yearRailBarRef.current ? yearRailBarRef.current.getBoundingClientRect().height : 72;
      const triggerY = Math.max(150, railH + 145);

      let matchedId = milestones[0].id;
      for (const item of milestones) {
        const el = document.getElementById(`milestone-row-${item.id}`);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerY) {
          matchedId = item.id;
        } else {
          break;
        }
      }
      setSelectedMilestoneId((prev) => (String(prev) === String(matchedId) ? prev : matchedId));
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateActiveFromScroll);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [milestones]);

  const updateRailScrollState = useCallback(() => {
    const container = yearRailContainerRef.current;
    if (!container) return;
    const maxScroll = Math.max(0, container.scrollWidth - container.clientWidth);
    const isOverflowing = maxScroll > 4;
    const canScrollLeft = isOverflowing && container.scrollLeft > 4;
    const canScrollRight = isOverflowing && container.scrollLeft < maxScroll - 4;
    setRailScrollState((prev) =>
      prev.canScrollLeft === canScrollLeft &&
      prev.canScrollRight === canScrollRight &&
      prev.isOverflowing === isOverflowing
        ? prev
        : { canScrollLeft, canScrollRight, isOverflowing }
    );
  }, []);

  useEffect(() => {
    const container = yearRailContainerRef.current;
    if (!container) return;
    updateRailScrollState();

    const onScroll = () => updateRailScrollState();
    const onResize = () => updateRailScrollState();
    container.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateRailScrollState);
      ro.observe(container);
    }
    const rafId = window.requestAnimationFrame(updateRailScrollState);

    return () => {
      window.cancelAnimationFrame(rafId);
      container.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (ro) ro.disconnect();
    };
  }, [milestones, updateRailScrollState]);

  // Smoothly auto-center active year inside the sticky horizontal rail
  useEffect(() => {
    const container = yearRailContainerRef.current;
    if (!container || !activeMilestone?.id) return;

    const tabEl = container.querySelector(`[data-year-tab="${activeMilestone.id}"]`);
    if (tabEl) {
      const containerRect = container.getBoundingClientRect();
      const tabRect = tabEl.getBoundingClientRect();
      const maxScroll = Math.max(0, container.scrollWidth - container.clientWidth);
      const nextScrollLeft =
        container.scrollLeft + (tabRect.left - containerRect.left) - container.clientWidth / 2 + tabEl.clientWidth / 2;
      container.scrollTo({ left: Math.max(0, Math.min(maxScroll, nextScrollLeft)), behavior: 'smooth' });
    }
    const timer = setTimeout(updateRailScrollState, 320);
    return () => clearTimeout(timer);
  }, [activeMilestone?.id, milestones.length, updateRailScrollState]);

  const scrollYearRailBy = useCallback((dir) => {
    const container = yearRailContainerRef.current;
    if (!container) return;
    const step = Math.max(220, Math.round(container.clientWidth * 0.55));
    container.scrollBy({ left: dir * step, behavior: 'smooth' });
  }, []);

  const scrollToMilestoneCard = (milestone) => {
    setSelectedMilestoneId(milestone.id);
    if (typeof document === 'undefined') return;
    const el = document.getElementById(`milestone-row-${milestone.id}`);
    if (!el) return;

    isProgrammaticScrollRef.current = true;
    if (programmaticScrollTimerRef.current) clearTimeout(programmaticScrollTimerRef.current);
    programmaticScrollTimerRef.current = setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, 850);

    const headerH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-height'), 10) || 80;
    const railH = yearRailBarRef.current ? yearRailBarRef.current.getBoundingClientRect().height : 68;
    const targetTop = el.getBoundingClientRect().top + window.scrollY - (headerH + railH + 28);
    window.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
  };

  useEffect(() => {
    return () => {
      if (programmaticScrollTimerRef.current) clearTimeout(programmaticScrollTimerRef.current);
    };
  }, []);

  const openMilestoneLightbox = (milestone, photoIdx = 0) => {
    setSelectedMilestoneId(milestone.id);
    setActiveSlideIdx(photoIdx);
    setLightboxOpen(true);
  };

  const handleStepPhoto = (dir) => {
    if (milestonePhotos.length <= 1) return;
    setActiveSlideIdx((prev) => (prev + dir + milestonePhotos.length) % milestonePhotos.length);
  };

  // Keyboard navigation when photo album lightbox is open
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') handleStepPhoto(1);
      if (e.key === 'ArrowLeft') handleStepPhoto(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, milestonePhotos.length]);

  return (
    <div className="w-full bg-white font-body text-left relative overflow-x-clip selection:bg-brandSky selection:text-white">
      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 1: WHERE IT ALL BEGAN — HERO & 4-STOP HERITAGE ROUTE
          Vintage textured paper feel + animated olive leaves + paper-frame.webp
      ══════════════════════════════════════════════════════════════════════ */}
      <section className="relative w-full min-[1281px]:min-h-[calc(100dvh-var(--topbar-height,44px))] flex flex-col justify-between overflow-hidden bg-gradient-to-b from-[#F8F2E4] via-[#F5EDE0] to-[#FAF5EA] pt-24 sm:pt-28 min-[1281px]:pt-28 pb-8 sm:pb-10 lg:pb-10">
        {/* Tactile Vintage Archival Paper Grain & Soft Aged Border Vignette */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.045] mix-blend-multiply z-0" aria-hidden="true">
          <filter id="mlVintagePaperNoise">
            <feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#mlVintagePaperNoise)" />
        </svg>
        <div
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            background:
              'radial-gradient(ellipse at 48% 44%, rgba(255,253,246,0.28) 42%, rgba(202,175,132,0.22) 100%)'
          }}
        />

        {/* Clean Light Mist Zone Under Transparent Navbar */}
        <div
          className="absolute inset-x-0 top-0 h-28 sm:h-36 pointer-events-none z-10"
          style={{
            background:
              'linear-gradient(180deg, rgba(250, 245, 234, 0.96) 0%, rgba(250, 245, 234, 0.72) 62%, rgba(250, 245, 234, 0) 100%)'
          }}
        />

        {/* Top-Left Animated Sage-Olive Botanical Branch */}
        <motion.div
          initial={{ opacity: 0, x: -20, y: -10 }}
          animate={{ opacity: 0.85, x: 0, y: 0 }}
          transition={{ duration: 0.9, ease: SMOOTH_EASE }}
          className="absolute top-20 sm:top-24 -left-3 sm:left-2 lg:left-5 w-36 sm:w-52 lg:w-64 pointer-events-none z-10 text-[#60694A]"
          aria-hidden="true"
        >
          <motion.svg
            animate={{ rotate: [-2.4, 2.2, -2.4], y: [0, 3, 0] }}
            transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '8px 20px' }}
            viewBox="0 0 240 110"
            fill="none"
            className="w-full h-auto"
          >
            {/* Primary Branch Stem */}
            <path d="M4 22 C 62 24, 134 44, 218 28" stroke="#576042" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.72" />
            <path d="M72 30 C 98 48, 126 58, 162 56" stroke="#576042" strokeWidth="1.1" strokeLinecap="round" strokeOpacity="0.55" />

            {/* Tapered Botanical Olive Leaves with Veins & Independent Flutter */}
            <motion.g
              animate={{ rotate: [-3, 3.5, -3] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '32px 24px' }}
            >
              <path d="M26 23 C 34 6, 52 6, 58 21 C 48 29, 34 29, 26 23 Z" fill="#707B56" fillOpacity="0.46" stroke="#545E3E" strokeWidth="0.9" />
              <path d="M30 21 C 40 16, 48 16, 55 20" stroke="#4D5739" strokeWidth="0.6" strokeOpacity="0.6" />
            </motion.g>

            <motion.g
              animate={{ rotate: [2.5, -3, 2.5] }}
              transition={{ duration: 6.1, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
              style={{ transformOrigin: '66px 28px' }}
            >
              <path d="M62 27 C 74 8, 96 10, 100 26 C 88 35, 72 34, 62 27 Z" fill="#626D49" fillOpacity="0.48" stroke="#4D5739" strokeWidth="0.9" />
              <path d="M67 25 C 78 20, 88 20, 96 25" stroke="#4D5739" strokeWidth="0.6" strokeOpacity="0.6" />
            </motion.g>

            <motion.g
              animate={{ rotate: [-2.8, 3, -2.8] }}
              transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
              style={{ transformOrigin: '112px 34px' }}
            >
              <path d="M108 32 C 120 14, 142 16, 144 31 C 132 39, 118 39, 108 32 Z" fill="#7D8862" fillOpacity="0.44" stroke="#545E3E" strokeWidth="0.9" />
              <path d="M113 30 C 124 25, 134 25, 141 30" stroke="#4D5739" strokeWidth="0.6" strokeOpacity="0.6" />
            </motion.g>

            <motion.g
              animate={{ rotate: [3, -2.5, 3] }}
              transition={{ duration: 6.4, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
              style={{ transformOrigin: '48px 28px' }}
            >
              <path d="M44 29 C 48 48, 66 52, 74 36 C 64 26, 52 26, 44 29 Z" fill="#68734F" fillOpacity="0.4" stroke="#545E3E" strokeWidth="0.85" />
            </motion.g>

            <motion.g
              animate={{ rotate: [-3.2, 2.8, -3.2] }}
              transition={{ duration: 5.6, repeat: Infinity, ease: 'easeInOut', delay: 1.0 }}
              style={{ transformOrigin: '114px 48px' }}
            >
              <path d="M108 47 C 114 66, 134 68, 140 53 C 129 44, 116 44, 108 47 Z" fill="#75805B" fillOpacity="0.42" stroke="#545E3E" strokeWidth="0.85" />
            </motion.g>

            <motion.g
              animate={{ rotate: [2, -3.2, 2] }}
              transition={{ duration: 4.9, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
              style={{ transformOrigin: '170px 31px' }}
            >
              <path d="M166 30 C 178 16, 200 18, 202 29 C 190 36, 176 36, 166 30 Z" fill="#6C7752" fillOpacity="0.44" stroke="#545E3E" strokeWidth="0.85" />
              <path d="M204 28 C 214 21, 226 22, 229 29 C 220 34, 210 34, 204 28 Z" fill="#7D8862" fillOpacity="0.4" />
            </motion.g>
          </motion.svg>
        </motion.div>

        {/* Subtle Drifting Botanical Breeze Leaves Across Vintage Paper Canvas */}
        <motion.svg
          animate={{
            x: [-10, 44, 96],
            y: [-10, 32, 78],
            rotate: [12, 54, 95],
            opacity: [0, 0.45, 0.35, 0]
          }}
          transition={{ duration: 15, repeat: Infinity, ease: 'linear', delay: 0.8 }}
          viewBox="0 0 36 22"
          fill="none"
          className="hidden md:block absolute top-32 left-[34%] w-7 h-5 pointer-events-none z-10 text-[#6B7452]"
          aria-hidden="true"
        >
          <path d="M2 12 C 11 2, 26 2, 34 11 C 25 19, 10 19, 2 12 Z" fill="currentColor" fillOpacity="0.45" stroke="currentColor" strokeWidth="0.8" />
          <path d="M5 11 C 14 9, 23 9, 31 11" stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.6" />
        </motion.svg>

        <motion.svg
          animate={{
            x: [12, -36, -86],
            y: [0, 42, 92],
            rotate: [-18, -68, -110],
            opacity: [0, 0.4, 0.32, 0]
          }}
          transition={{ duration: 18, repeat: Infinity, ease: 'linear', delay: 4.5 }}
          viewBox="0 0 36 22"
          fill="none"
          className="hidden lg:block absolute top-28 right-[14%] w-6 h-4 pointer-events-none z-10 text-[#727B58]"
          aria-hidden="true"
        >
          <path d="M2 12 C 11 2, 26 2, 34 11 C 25 19, 10 19, 2 12 Z" fill="currentColor" fillOpacity="0.42" stroke="currentColor" strokeWidth="0.8" />
        </motion.svg>

        {/* Soft Aged Paper & Sky Watercolor Ambient Glows */}
        <div
          className="hidden sm:block absolute top-10 right-6 w-[560px] h-[520px] rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(206,182,138,0.22) 0%, rgba(56,189,248,0.08) 55%, transparent 78%)'
          }}
        />
        <div
          className="hidden lg:block absolute bottom-24 left-8 w-[420px] h-[420px] rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(30,151,212,0.08) 0%, rgba(214,193,154,0.08) 55%, transparent 78%)'
          }}
        />

        {/* Upper Content Grid: Where It All Began (Left) + Paper-Frame Vintage Clinic Card (Right) */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-20 pt-2 sm:pt-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-6 xl:gap-8 items-center">
            {/* Left Editorial Origin Header + Pencil Operatory Sketch */}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.15, delay: 0.08, ease: SMOOTH_EASE }}
              className="lg:col-span-5 space-y-4 sm:space-y-5"
            >
              {/* Clean Eyebrow + Horizontal Rule (Zero pill chip above H1) */}
              <div className="flex items-center gap-3.5">
                <span className="font-headline font-extrabold text-[11px] sm:text-xs tracking-[0.28em] text-[#1D314F] uppercase">
                  THE BEGINNING
                </span>
                <span className="h-[1.5px] w-16 sm:w-20 bg-gradient-to-r from-[#1D67B8] to-brandSky rounded-full" />
              </div>

              {/* H1 Two-Color Editorial Title + Animated Ink Underline + Strict 1.40 Line-Height */}
              <h1
                style={{ lineHeight: 1.4 }}
                className="font-headline font-black text-[38px] sm:text-5xl lg:text-[54px] xl:text-[60px] text-[#222B38] tracking-tight leading-[1.4]"
              >
                Where It <br className="hidden sm:block" />
                All{' '}
                <span className="relative inline-block italic bg-gradient-to-r from-[#0C5BC6] via-[#1583D8] to-[#2BB0F4] bg-clip-text text-transparent pr-1.5">
                  Began
                  <svg
                    className="absolute -bottom-1 left-0 w-full h-3 overflow-visible pointer-events-none"
                    viewBox="0 0 150 12"
                    fill="none"
                    aria-hidden="true"
                  >
                    <motion.path
                      d="M2 8 C 42 3, 98 9, 148 5"
                      stroke="#1D67B8"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{ duration: 1.25, delay: 0.45, ease: SMOOTH_EASE }}
                    />
                  </svg>
                </span>
              </h1>

              {/* Origin Narrative Copy */}
              <p className="text-slate-700 text-sm sm:text-base lg:text-[17px] leading-relaxed max-w-md font-medium pt-0.5">
                Jerush began its journey as a dental clinic with a simple yet powerful vision — to make quality dental care accessible and trusted in our community.
              </p>

              {/* Subtle Heritage Location Metadata */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#185296]/85">
                <span>Est. 2002</span>
                <span className="w-1 h-1 rounded-full bg-brandSky" aria-hidden="true" />
                <span>Thuckalay</span>
                <span className="w-1 h-1 rounded-full bg-brandSky" aria-hidden="true" />
                <span>Trichy</span>
                <span className="w-1 h-1 rounded-full bg-brandSky" aria-hidden="true" />
                <span>Chennai</span>
                <span className="w-1 h-1 rounded-full bg-brandSky" aria-hidden="true" />
                <span>UAE</span>
              </div>

              {/* Richer Vintage Charcoal Pencil Sketch of Original Dental Operatory Suite */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 0.88, y: 0 }}
                transition={{ duration: 1.2, delay: 0.38, ease: SMOOTH_EASE }}
                className="hidden sm:block pt-2 max-w-[300px] lg:max-w-[335px] text-[#4C4337]"
              >
                <svg viewBox="0 0 340 165" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" className="w-full h-auto" aria-hidden="true">
                  {/* Soft Paper Horizon & Architectural Corner */}
                  <motion.path
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.5, delay: 0.4, ease: SMOOTH_EASE }}
                    d="M12 150 H322"
                    strokeWidth="1.2"
                    strokeOpacity="0.45"
                  />
                  <path d="M22 136 V26 M48 136 V34 M22 36 H54" strokeWidth="1" strokeOpacity="0.25" />

                  {/* Framed Vintage Wall Diploma & Cabinet Silhouettes */}
                  <rect x="220" y="34" width="34" height="44" rx="1.5" strokeWidth="1.1" strokeOpacity="0.38" />
                  <rect x="226" y="40" width="22" height="32" strokeWidth="0.8" strokeOpacity="0.24" />
                  <rect x="222" y="102" width="90" height="48" rx="1.5" strokeWidth="1.2" strokeOpacity="0.42" fill="currentColor" fillOpacity="0.04" />
                  <path d="M252 102 V150 M282 102 V150 M222 117 H312" strokeWidth="1" strokeOpacity="0.32" />
                  <path d="M262 110 h8 M292 110 h8 M234 110 h8" strokeWidth="1.3" strokeOpacity="0.4" />
                  <rect x="232" y="92" width="12" height="10" rx="1.5" strokeWidth="1" strokeOpacity="0.35" />
                  <rect x="278" y="88" width="10" height="14" rx="1" strokeWidth="1" strokeOpacity="0.35" />

                  {/* Articulated Dental Lamp Arm & Light Head */}
                  <motion.path
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.65, delay: 0.55, ease: SMOOTH_EASE }}
                    d="M66 134 V30 C 66 18, 72 14, 84 14 H142 C 150 14, 155 18, 155 27 V46"
                    strokeWidth="1.5"
                    strokeOpacity="0.78"
                  />
                  <path d="M74 134 V40 C 74 28, 78 24, 88 24 H136" strokeWidth="0.85" strokeOpacity="0.4" />
                  <path d="M138 48 C 145 41, 165 41, 172 48 L167 59 C 157 57, 148 57, 141 59 Z" strokeWidth="1.35" fill="currentColor" fillOpacity="0.1" />
                  <ellipse cx="155" cy="56" rx="11" ry="3.8" strokeWidth="1.15" strokeOpacity="0.65" />
                  {/* Subtle Pencil Light Glow Rays */}
                  <path d="M148 64 L144 74 M156 65 V76 M164 64 L168 74" strokeWidth="0.9" strokeOpacity="0.3" strokeDasharray="2 2" />

                  {/* Chair Pedestal & Heavy Cast Base */}
                  <path d="M88 150 L99 134 H162 L173 150 Z" strokeWidth="1.4" fill="currentColor" fillOpacity="0.11" />
                  <path d="M118 134 V117 H142 V134" strokeWidth="1.35" />
                  <path d="M123 118 V133 M130 118 V133 M137 118 V133" strokeWidth="0.75" strokeOpacity="0.32" />

                  {/* Reclined Cushioned Operatory Seat & Backrest */}
                  <motion.path
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.8, delay: 0.72, ease: SMOOTH_EASE }}
                    d="M78 120 C 75 109, 85 104, 102 104 H158 C 172 104, 184 90, 193 68 C 196 59, 206 59, 208 68 L200 97 C 191 117, 173 124, 150 124 H95 C 83 124, 78 122, 78 120 Z"
                    strokeWidth="1.5"
                    fill="currentColor"
                    fillOpacity="0.12"
                  />
                  {/* Contour Hatching Lines on Chair Cushion */}
                  <path d="M100 114 H146 M180 100 L191 74 M160 112 L174 102" strokeWidth="0.85" strokeOpacity="0.35" />
                  {/* Headrest Cushion */}
                  <path d="M197 58 C 204 49, 217 51, 217 60 C 215 69, 204 71, 197 64 Z" strokeWidth="1.35" fill="currentColor" fillOpacity="0.1" />
                  {/* Armrest, Swivel Delivery Tray & Tubing */}
                  <path d="M132 104 H164" strokeWidth="2.4" strokeOpacity="0.65" />
                  <path d="M100 88 H148" strokeWidth="1.35" strokeOpacity="0.65" />
                  <rect x="94" y="81" width="48" height="8" rx="1.8" strokeWidth="1.3" fill="currentColor" fillOpacity="0.09" />
                  <path d="M104 89 C 102 98, 106 105, 114 105 M114 89 C 112 97, 117 104, 123 104" strokeWidth="0.9" strokeOpacity="0.4" />
                </svg>
              </motion.div>
            </motion.div>

            {/* Right Column: Layered Multi-Frame Vintage Scrapbook Collage + Compass Note */}
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1.05, delay: 0.2, ease: SMOOTH_EASE }}
              className="lg:col-span-7 relative py-2 sm:py-3"
            >
              <div className="relative w-full max-w-[780px] lg:max-w-[820px] xl:w-[104%] xl:-mr-[2%] mx-auto aspect-[16/12] sm:aspect-[16/11.4] select-none">
                {/* Animated Olive Leaves Peeking Beneath Lower-Left Frame Corner */}
                <motion.svg
                  animate={{ rotate: [-3.2, 2.8, -3.2], y: [0, -2, 0] }}
                  transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ transformOrigin: '88px 20px' }}
                  viewBox="0 0 130 130"
                  fill="none"
                  className="absolute -left-5 sm:-left-9 -bottom-3 w-20 sm:w-28 h-20 sm:h-28 pointer-events-none opacity-85 z-0"
                  aria-hidden="true"
                >
                  <path d="M98 18 C 72 48, 46 76, 16 108" stroke="#5A6344" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.72" />
                  <path d="M64 49 C 45 41, 33 49, 38 62 C 51 64, 61 58, 64 49 Z" fill="#6F7A54" fillOpacity="0.45" stroke="#515B3B" strokeWidth="0.9" />
                  <path d="M77 58 C 86 73, 76 87, 60 82 C 58 68, 67 60, 77 58 Z" fill="#7D8862" fillOpacity="0.42" stroke="#515B3B" strokeWidth="0.9" />
                  <path d="M44 76 C 28 71, 16 80, 23 94 C 37 94, 44 85, 44 76 Z" fill="#68734F" fillOpacity="0.44" stroke="#515B3B" strokeWidth="0.9" />
                  <path d="M53 84 C 60 97, 50 109, 36 105 C 34 93, 44 86, 53 84 Z" fill="#75805B" fillOpacity="0.38" stroke="#515B3B" strokeWidth="0.85" />
                </motion.svg>

                {/* Animated Upper-Right Olive Sprig Peeking Behind Collage */}
                <motion.svg
                  animate={{ rotate: [2.4, -2.8, 2.4], y: [0, 2.5, 0] }}
                  transition={{ duration: 7.2, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }}
                  style={{ transformOrigin: '24px 96px' }}
                  viewBox="0 0 110 110"
                  fill="none"
                  className="hidden sm:block absolute -right-4 -top-4 w-24 h-24 pointer-events-none opacity-78 z-0"
                  aria-hidden="true"
                >
                  <path d="M18 92 C 42 66, 66 42, 94 14" stroke="#5A6344" strokeWidth="1.35" strokeLinecap="round" strokeOpacity="0.65" />
                  <path d="M52 56 C 46 40, 56 30, 68 38 C 66 50, 58 56, 52 56 Z" fill="#6F7A54" fillOpacity="0.4" stroke="#515B3B" strokeWidth="0.85" />
                  <path d="M64 46 C 80 42, 90 50, 82 62 C 70 60, 64 52, 64 46 Z" fill="#7D8862" fillOpacity="0.38" stroke="#515B3B" strokeWidth="0.85" />
                  <path d="M76 32 C 72 18, 82 10, 92 18 C 89 29, 82 33, 76 32 Z" fill="#68734F" fillOpacity="0.42" stroke="#515B3B" strokeWidth="0.85" />
                </motion.svg>

                {/* FRAME 1 (Upper-Left): Early Dr. Bladbin Consultation Photograph inside frame.webp */}
                <motion.div
                  initial={{ opacity: 0, y: 22, rotate: -7 }}
                  animate={{ opacity: 1, y: 0, rotate: -5.5 }}
                  transition={{ duration: 1.15, delay: 0.32, ease: SMOOTH_EASE }}
                  whileHover={{ scale: 1.03, y: -4, rotate: -3, transition: { duration: 0.28, ease: 'easeOut' } }}
                  className="group absolute left-[0%] top-[0%] w-[57%] aspect-[3/2] z-10 hover:z-30"
                >
                  <div className="relative w-full h-full">
                    <div className="absolute left-[12.2%] top-[12.6%] w-[74%] h-[71%] -rotate-[4deg] overflow-hidden bg-[#D9C5A0]">
                      <img
                        src="/images/milestones-timeline/bladbin-old-image.webp"
                        alt="Dr. A. Bladbin consulting a patient in the early Jerush dental clinic"
                        loading="eager"
                        fetchPriority="high"
                        className="w-full h-full object-cover object-[50%_24%] sepia-[0.58] contrast-[1.05] brightness-[0.95] transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                      <div
                        className="absolute inset-0 pointer-events-none mix-blend-multiply bg-[#704618]/18"
                        style={{ boxShadow: 'inset 0 0 36px rgba(46, 26, 8, 0.36)' }}
                      />
                    </div>
                    <img
                      src="/images/frame.webp"
                      alt="Taped torn archival paper frame"
                      loading="eager"
                      fetchPriority="high"
                      className="relative z-10 w-full h-full object-contain pointer-events-none drop-shadow-[0_16px_28px_rgba(45,32,12,0.22)]"
                    />
                  </div>
                </motion.div>

                {/* FRAME 2 (Upper-Right Focal): Early Clinical Care Photograph inside paper-frame.webp */}
                <motion.div
                  initial={{ opacity: 0, y: 22, rotate: 4 }}
                  animate={{ opacity: 1, y: 0, rotate: 2.5 }}
                  transition={{ duration: 1.15, delay: 0.68, ease: SMOOTH_EASE }}
                  whileHover={{ scale: 1.03, y: -5, rotate: 0.5, transition: { duration: 0.28, ease: 'easeOut' } }}
                  className="group absolute right-[0%] top-[1%] w-[62%] aspect-[3/2] z-20 hover:z-30"
                >
                  <div className="relative w-full h-full">
                    <div className="absolute left-[12.2%] top-[11.4%] w-[72.4%] h-[70.2%] -rotate-[4deg] overflow-hidden bg-[#D9C5A0]">
                      <div className="w-full h-full scale-[1.36] -translate-x-[3.5%]">
                        <img
                          src="/images/milestones-timeline/hero-image.webp"
                          alt="Early founding clinic examination at Jerush"
                          loading="eager"
                          fetchPriority="high"
                          className="w-full h-full object-cover object-[55%_28%] grayscale sepia-[0.88] contrast-[1.07] brightness-[0.93] saturate-[1.08] transition-transform duration-700 group-hover:scale-[1.04]"
                        />
                      </div>
                      <div
                        className="absolute inset-0 pointer-events-none mix-blend-multiply bg-[#704618]/22"
                        style={{ boxShadow: 'inset 0 0 42px rgba(46, 26, 8, 0.4)' }}
                      />
                    </div>
                    <img
                      src="/images/paper-frame.webp"
                      alt="Vintage stacked parchment frame"
                      loading="eager"
                      fetchPriority="high"
                      className="relative z-10 w-full h-full object-contain pointer-events-none drop-shadow-[0_22px_34px_rgba(45,32,12,0.26)]"
                    />
                  </div>
                </motion.div>

                {/* FRAME 3 (Lower-Left Foreground): Founding Jerush Team inside frame.webp */}
                <motion.div
                  initial={{ opacity: 0, y: 24, rotate: 3 }}
                  animate={{ opacity: 1, y: 0, rotate: 1.5 }}
                  transition={{ duration: 1.15, delay: 1.04, ease: SMOOTH_EASE }}
                  whileHover={{ scale: 1.03, y: -4, rotate: 0, transition: { duration: 0.28, ease: 'easeOut' } }}
                  className="group absolute left-[1%] bottom-[0%] w-[60%] aspect-[3/2] z-30"
                >
                  <div className="relative w-full h-full">
                    <div className="absolute left-[12.2%] top-[12.6%] w-[74%] h-[71%] -rotate-[4deg] overflow-hidden bg-[#D9C5A0]">
                      <img
                        src="/images/milestones-timeline/jerush-old-team.webp"
                        alt="Early Jerush founding clinical leadership and hospital care team"
                        loading="eager"
                        fetchPriority="high"
                        className="w-full h-full object-cover object-[center_20%] sepia-[0.54] contrast-[1.05] brightness-[0.96] transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                      <div
                        className="absolute inset-0 pointer-events-none mix-blend-multiply bg-[#704618]/18"
                        style={{ boxShadow: 'inset 0 0 36px rgba(46, 26, 8, 0.34)' }}
                      />
                    </div>
                    <img
                      src="/images/frame.webp"
                      alt="Taped torn archival paper frame"
                      loading="eager"
                      fetchPriority="high"
                      className="relative z-10 w-full h-full object-contain pointer-events-none drop-shadow-[0_18px_32px_rgba(40,28,10,0.28)]"
                    />
                  </div>
                </motion.div>

                {/* FOREGROUND ACCENT (Lower-Right): Compass & Handwritten "Our Journey" Note */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.92, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 1.1, delay: 1.42, ease: SMOOTH_EASE }}
                  className="absolute right-[0%] bottom-[1%] w-[42%] z-40 pointer-events-none"
                >
                  <motion.div
                    animate={{ y: [0, -3.5, 0], rotate: [-2, -0.4, -2] }}
                    transition={{ duration: 7.4, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <img
                      src="/images/compass-note.webp"
                      alt="Our Journey vintage compass and handwritten note"
                      loading="eager"
                      fetchPriority="high"
                      className="w-full h-auto object-contain drop-shadow-[0_14px_24px_rgba(24,20,12,0.26)]"
                    />
                  </motion.div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Lower Centerpiece: Animated 4-Stop Heritage Photo Route */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-20 mt-8 sm:mt-10 lg:mt-8">
          {/* Desktop (lg+): Mathematically Aligned Undulating Dotted Heritage Trail */}
          <div className="hidden lg:block relative mt-2">
            {/* Exact 4-Column Center Trail SVG (Columns at 12.5%, 37.5%, 62.5%, 87.5% -> x=150, 450, 750, 1050) */}
            <div className="absolute inset-x-0 top-[126px] h-[52px] pointer-events-none z-0">
              <svg viewBox="0 0 1200 52" preserveAspectRatio="none" className="w-full h-full overflow-visible" aria-hidden="true">
                <defs>
                  <linearGradient id="mlTrailStroke" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#1D67B8" stopOpacity="0.25" />
                    <stop offset="12%" stopColor="#1D67B8" stopOpacity="0.95" />
                    <stop offset="88%" stopColor="#0C5BC6" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#1E97D4" stopOpacity="0.25" />
                  </linearGradient>
                  <clipPath id="mlTrailRevealClip">
                    <motion.rect
                      x="0"
                      y="-12"
                      height="76"
                      initial={{ width: 0 }}
                      animate={{ width: 1200 }}
                      transition={{ duration: 2.1, delay: 0.6, ease: SMOOTH_EASE }}
                    />
                  </clipPath>
                </defs>
                <g clipPath="url(#mlTrailRevealClip)">
                  {/* Subtle Luminous Sky Backdrop */}
                  <path
                    d="M 25 26 C 85 38, 115 38, 150 38 C 250 38, 350 14, 450 14 C 550 14, 650 34, 750 34 C 850 34, 950 12, 1050 12 C 1105 12, 1145 16, 1182 24"
                    fill="none"
                    stroke="#BAE6FD"
                    strokeOpacity="0.48"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  {/* Crisp Animated Dashed Trail Passing Dead-Center Through All 4 Circular Nodes */}
                  <path
                    d="M 25 26 C 85 38, 115 38, 150 38 C 250 38, 350 14, 450 14 C 550 14, 650 34, 750 34 C 850 34, 950 12, 1050 12 C 1105 12, 1145 16, 1182 24"
                    fill="none"
                    stroke="url(#mlTrailStroke)"
                    strokeWidth="2.4"
                    strokeDasharray="6 7"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              </svg>
            </div>

            <div className="grid grid-cols-4 gap-0 relative z-10">
              {JOURNEY_WAYPOINTS.map((wp, idx) => {
                const isActive = idx === activeStopIdx;
                return (
                  <div key={wp.id} className={wp.offsetClass}>
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 1.0, delay: 0.75 + idx * 0.28, ease: SMOOTH_EASE }}
                      onMouseEnter={() => setActiveStopIdx(idx)}
                      onClick={() => setActiveStopIdx(idx)}
                      className="flex flex-col items-center text-center cursor-pointer group px-3 xl:px-4"
                    >
                      {/* Single Archival Photograph per Milestone Year (Strict h-[116px] + mb-[10px]) */}
                      <motion.div
                        whileHover={{ y: -5, scale: 1.04 }}
                        transition={{ duration: 0.28, ease: SMOOTH_EASE }}
                        className="h-[116px] mb-[10px] flex items-end justify-center transition-opacity duration-300"
                      >
                        <WaypointPhotoFrame wp={wp} isActive={isActive} loading="eager" imgHoverZoom />
                      </motion.div>

                      {/* Waypoint Node Circle (Strict h-[24px] -> Dot center at 100px before offset) */}
                      <div className="relative h-[24px] flex items-center justify-center">
                        {isActive && (
                          <span className="absolute w-9 h-9 rounded-full bg-brandSky/25 animate-ping" />
                        )}
                        <span
                          className={`relative w-5 h-5 rounded-full bg-white border-[4px] transition-all duration-300 shadow-sm ${isActive
                              ? 'border-[#0C5BC6] scale-125 shadow-[0_0_0_5px_rgba(56,189,248,0.28)]'
                              : 'border-[#1E75CF] group-hover:border-[#0C5BC6] group-hover:scale-110'
                            }`}
                        />
                      </div>

                      {/* Watercolor Paint Wash Label */}
                      <div
                        className={`mt-3 px-5 py-1.5 rounded-full transition-all duration-300 ${isActive
                            ? 'bg-gradient-to-r from-[#CFE9FF]/95 via-[#E1F1FF] to-[#CFE9FF]/95 shadow-sm scale-105'
                            : 'bg-[#DCEEFF]/75 group-hover:bg-[#CFE9FF]/90'
                          }`}
                      >
                        <span
                          className={`font-headline font-black text-2xl bg-gradient-to-r from-[#0B4EA8] to-[#1D8CE0] bg-clip-text text-transparent ${wp.isItalicLabel ? 'italic' : ''
                            }`}
                        >
                          {wp.label}
                        </span>
                      </div>

                      {/* Milestone Caption */}
                      <p className="mt-2.5 text-slate-700 text-[13.5px] leading-relaxed max-w-[235px] font-medium">
                        {wp.caption}
                      </p>
                    </motion.div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tablet (sm to md): Balanced 2x2 Frosted Heritage Cards */}
          <div className="hidden sm:grid lg:hidden grid-cols-2 gap-5 relative z-10">
            {JOURNEY_WAYPOINTS.map((wp, idx) => {
              const isActive = idx === activeStopIdx;
              return (
                <motion.div
                  key={wp.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.95, delay: 0.45 + idx * 0.24, ease: SMOOTH_EASE }}
                  onClick={() => setActiveStopIdx(idx)}
                  className={`relative rounded-2xl p-5 bg-white/80 backdrop-blur-md border transition-all duration-300 cursor-pointer flex flex-col items-center text-center ${isActive
                      ? 'border-brandSky/70 ring-2 ring-brandSky/30 shadow-[0_16px_38px_rgba(30,151,212,0.16)] -translate-y-0.5'
                      : 'border-white shadow-[0_10px_28px_rgba(14,39,82,0.06)] hover:border-sky-200'
                    }`}
                >
                  <div className="w-full mb-3">
                    <WaypointPhotoFrame
                      wp={wp}
                      isActive={isActive}
                      loading="lazy"
                      frameClassName="w-full aspect-[16/10]"
                      outerRadius="rounded-xl p-1.5"
                      innerRadius="rounded-lg"
                    />
                  </div>
                  <div
                    className={`mt-1 px-4 py-1 rounded-full ${isActive
                        ? 'bg-gradient-to-r from-[#CFE9FF]/95 via-[#E1F1FF] to-[#CFE9FF]/95 shadow-xs'
                        : 'bg-[#DCEEFF]/75'
                      }`}
                  >
                    <span
                      className={`font-headline font-black text-xl bg-gradient-to-r from-[#0B4EA8] to-[#1D8CE0] bg-clip-text text-transparent ${wp.isItalicLabel ? 'italic' : ''
                        }`}
                    >
                      {wp.label}
                    </span>
                  </div>
                  <p className="mt-2.5 text-slate-700 text-[13.5px] leading-relaxed max-w-[260px] font-medium">
                    {wp.caption}
                  </p>
                </motion.div>
              );
            })}
          </div>

          {/* Mobile (< sm): Connected Vertical Dashed Heritage Spine */}
          <div className="sm:hidden relative z-10 pl-8 space-y-5">
            {/* Vertical Dashed Route Line Connecting All 4 Stops */}
            <div
              className="absolute left-[13px] top-6 bottom-8 w-[2px] border-l-2 border-dashed border-[#1D67B8]/50 pointer-events-none"
              aria-hidden="true"
            />
            {JOURNEY_WAYPOINTS.map((wp, idx) => {
              const isActive = idx === activeStopIdx;
              return (
                <motion.div
                  key={wp.id}
                  initial={{ opacity: 0, x: -14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.9, delay: 0.35 + idx * 0.2, ease: SMOOTH_EASE }}
                  onClick={() => setActiveStopIdx(idx)}
                  className="relative"
                >
                  {/* Vertical Spine Node Dot */}
                  <div className="absolute -left-[27px] top-6 flex items-center justify-center">
                    {isActive && (
                      <span className="absolute w-7 h-7 rounded-full bg-brandSky/30 animate-ping" />
                    )}
                    <span
                      className={`relative w-4 h-4 rounded-full bg-white border-[3.5px] transition-all duration-300 ${isActive
                          ? 'border-[#0C5BC6] scale-125 shadow-[0_0_0_4px_rgba(56,189,248,0.28)]'
                          : 'border-[#1E75CF]'
                        }`}
                    />
                  </div>

                  {/* Mobile Compact Card */}
                  <div
                    className={`rounded-2xl p-4 bg-white/85 backdrop-blur-md border transition-all duration-300 ${isActive
                        ? 'border-brandSky/70 ring-1 ring-brandSky/35 shadow-[0_14px_30px_rgba(30,151,212,0.14)]'
                        : 'border-white/95 shadow-[0_8px_22px_rgba(14,39,82,0.06)]'
                      }`}
                  >
                    <div className="mb-3">
                      <WaypointPhotoFrame
                        wp={wp}
                        isActive={isActive}
                        loading="lazy"
                        frameClassName="w-full aspect-[16/10]"
                        outerRadius="rounded-xl p-1"
                        innerRadius="rounded-lg"
                      />
                    </div>
                    <div className="flex items-center justify-start">
                      <div
                        className={`px-4 py-1 rounded-full ${isActive
                            ? 'bg-gradient-to-r from-[#CFE9FF]/95 via-[#E1F1FF] to-[#CFE9FF]/95'
                            : 'bg-[#DCEEFF]/75'
                          }`}
                      >
                        <span
                          className={`font-headline font-black text-lg bg-gradient-to-r from-[#0B4EA8] to-[#1D8CE0] bg-clip-text text-transparent ${wp.isItalicLabel ? 'italic' : ''
                            }`}
                        >
                          {wp.label}
                        </span>
                      </div>
                    </div>
                    <p className="mt-2.5 text-slate-700 text-[13px] leading-relaxed font-medium">
                      {wp.caption}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 2: HISTORICAL CHRONICLE TIMELINE WITH STICKY YEAR RAIL
          Admin-synced alternating exhibition timeline & museum folio cards
      ══════════════════════════════════════════════════════════════════════ */}
      <section
        id="timeline"
        className="relative w-full overflow-x-clip bg-gradient-to-b from-[#FAF5EA] via-[#F7F9FC] to-[#EAF4FF] pt-6 sm:pt-8 lg:pt-10 pb-28 lg:pb-24"
      >
        {/* Subtle Archival Paper Grain Overlay */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.035] mix-blend-multiply z-0" aria-hidden="true">
          <filter id="mlChronicleGrain">
            <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="2" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#mlChronicleGrain)" />
        </svg>

        {/* Warm Heritage & Sky Ambient Halos */}
        <div
          className="hidden sm:block absolute top-12 left-1/4 w-[520px] h-[420px] rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(194,160,104,0.12) 0%, rgba(40,83,164,0.03) 58%, transparent 78%)'
          }}
        />
        <div
          className="hidden lg:block absolute bottom-20 right-12 w-[540px] h-[480px] rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(30,151,212,0.11) 0%, rgba(56,189,248,0.04) 55%, transparent 78%)'
          }}
        />

        {/* Animated Top-Left Heritage Botanical Sprig */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 0.72, x: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.8, ease: SMOOTH_EASE }}
          className="hidden lg:block absolute top-4 left-2 w-28 h-28 pointer-events-none z-10 text-[#68734F]"
        >
          <motion.svg
            animate={{ rotate: [-2.5, 2.5, -2.5] }}
            transition={{ duration: 7.8, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '6px 12px' }}
            viewBox="0 0 120 120"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M8 8c18 6 32 20 38 34-16-2-30-16-38-34Z" opacity="0.58" />
            <path d="M40 4c9 14 11 32 5 46-11-11-13-29-5-46Z" opacity="0.5" />
            <path d="M4 42c16 0 32 8 40 20-15 3-31-4-40-20Z" opacity="0.44" />
          </motion.svg>
        </motion.div>

        {/* Section 2 Archival Editorial Header */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 mb-8 sm:mb-10">
          <div className="relative text-center max-w-3xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 1.05, ease: SMOOTH_EASE }}
              className="space-y-3"
            >
              {/* Rule-Flanked Historical Chronicle Eyebrow */}
              <div className="flex items-center justify-center gap-3.5 sm:gap-4">
                <span className="h-[1.5px] w-10 sm:w-16 bg-gradient-to-r from-transparent to-[#9E7D4A]" />
                <span className="font-headline font-extrabold text-[11px] sm:text-xs tracking-[0.28em] text-[#6B5430] uppercase">
                  OUR HISTORICAL CHRONICLE
                </span>
                <span className="h-[1.5px] w-10 sm:w-16 bg-gradient-to-l from-transparent to-[#1D67B8]" />
              </div>

              {/* Two-Color H2 with Strict 1.40 Line-Height & Playfair Italic Flourish */}
              <h2
                style={{ lineHeight: 1.4 }}
                className="font-headline font-black text-3xl sm:text-4xl lg:text-[42px] text-[#17263C] tracking-tight leading-[1.4]"
              >
                The Journey of{' '}
                <span
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  className="italic bg-gradient-to-r from-[#0C5BC6] via-[#198BC8] to-brandSky bg-clip-text text-transparent pr-1"
                >
                  Jerush
                </span>
              </h2>

              <p className="text-slate-600 text-sm sm:text-base lg:text-[17px] leading-relaxed font-medium">
                Key historical milestones that shaped our legacy — from a single community clinic to an integrated multi-speciality healthcare institution.
              </p>

              {/* Ornamental Diamond Divider Rule */}
              <div className="flex items-center justify-center gap-3 pt-1" aria-hidden="true">
                <span className="h-px w-14 sm:w-24 bg-gradient-to-r from-transparent to-[#C8B28B]" />
                <span className="w-2 h-2 rotate-45 border border-[#A5844E] bg-[#FAF5EA]" />
                <span className="h-px w-14 sm:w-24 bg-gradient-to-l from-transparent to-[#38BDF8]" />
              </div>
            </motion.div>

            {/* Decorative Blue Architectural Line-Art Complex (Desktop Header Corner) */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 0.72, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 1.1, delay: 0.28, ease: SMOOTH_EASE }}
              className="hidden lg:block absolute -top-2 -right-52 xl:-right-60 w-48 pointer-events-none text-[#1D67B8]"
              aria-hidden="true"
            >
              <svg viewBox="0 0 240 120" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 102h204" opacity="0.45" />
                <path d="M36 102V44l86-20v78" fill="#E8DEC6" fillOpacity="0.32" />
                <path d="M122 24l66 15v63" fill="#EFF6FF" fillOpacity="0.55" />
                <path d="M36 58l86-16M36 74l86-12M36 90l86-7" opacity="0.6" />
                <path d="M58 40v62M80 35v67M102 30v72" opacity="0.5" />
                <path d="M142 30v72M162 34v68" opacity="0.5" />
                <path d="M122 50l66 10M122 72l66 6" opacity="0.5" />
                <path d="M196 102V76c4-9 16-9 18 0v26" opacity="0.45" />
                <circle cx="205" cy="68" r="10" fill="#BAE6FD" fillOpacity="0.35" />
              </svg>
            </motion.div>
          </div>
        </div>

        {/* STICKY TOP HISTORICAL CHRONICLE TAB BAR (Follows scroll & locks below header cleanly) */}
        <div
          ref={yearRailBarRef}
          className="jerush-sticky-subnav w-full bg-[#FCF9F2]/95 backdrop-blur-xl border-y border-[#DFD2BA]/85 shadow-[0_8px_28px_rgba(32,26,14,0.07)] py-2.5 sm:py-3 mb-12 sm:mb-16"
        >
          <div className="max-w-7xl mx-auto px-3 sm:px-6 relative flex items-center gap-2 sm:gap-3">
            {/* Scroll Left Control (auto-shown on all screen sizes whenever rail overflows) */}
            {railScrollState.isOverflowing && (
              <button
                type="button"
                disabled={!railScrollState.canScrollLeft}
                onClick={() => scrollYearRailBy(-1)}
                aria-label="Scroll earlier milestone years"
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white border border-[#DDD0B6] flex items-center justify-center shrink-0 shadow-xs transition-all duration-200 ${
                  railScrollState.canScrollLeft
                    ? 'text-[#3B3226] hover:border-brandBlue hover:text-[#0C5BC6] hover:shadow-sm active:scale-95 cursor-pointer'
                    : 'text-slate-300 border-slate-200/80 opacity-45 cursor-default'
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}

            {/* Horizontal Historical Year Track */}
            <div className="relative flex-1 min-w-0">
              {/* Soft Left Fade Mask when scrollable left */}
              {railScrollState.canScrollLeft && (
                <div
                  className="pointer-events-none absolute left-0 top-0 bottom-0 w-7 sm:w-10 bg-gradient-to-r from-[#FCF9F2] via-[#FCF9F2]/80 to-transparent z-20"
                  aria-hidden="true"
                />
              )}
              {/* Soft Right Fade Mask when scrollable right */}
              {railScrollState.canScrollRight && (
                <div
                  className="pointer-events-none absolute right-0 top-0 bottom-0 w-7 sm:w-10 bg-gradient-to-l from-[#FCF9F2] via-[#FCF9F2]/80 to-transparent z-20"
                  aria-hidden="true"
                />
              )}

              {/* Continuous Connecting Timeline Wire Across Track */}
              <div
                className="hidden sm:block absolute left-3 right-3 top-1/2 -translate-y-1/2 h-[1.5px] bg-gradient-to-r from-[#C8B28B]/55 via-[#8B6A3E]/35 to-[#1E97D4]/55 pointer-events-none z-0"
                aria-hidden="true"
              />

              <div
                ref={yearRailContainerRef}
                className="relative z-10 overflow-x-auto no-scrollbar py-1"
              >
                <div className="flex items-center justify-center min-w-full w-max gap-2 sm:gap-2.5 px-2">
                  {milestones.map((item, idx) => {
                    const isSelected = String(item.id) === String(activeMilestone?.id);
                    const romanIdx = toRomanNumeral(idx + 1);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-year-tab={item.id}
                        onClick={() => scrollToMilestoneCard(item)}
                        className={`relative shrink-0 px-3.5 sm:px-4 py-1.5 rounded-full flex items-center gap-2 transition-all duration-300 cursor-pointer border ${isSelected
                            ? 'text-white border-transparent shadow-[0_6px_18px_rgba(12,91,198,0.28)]'
                            : 'bg-[#FFFDF8]/95 text-[#3B3226] border-[#DDD0B6] hover:border-brandBlue/50 hover:text-[#0C5BC6]'
                          }`}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId="mlStickyHistoricalTab"
                            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                            className="absolute inset-0 rounded-full bg-gradient-to-r from-[#2D4769] via-[#0C5BC6] to-[#1E97D4] z-0"
                          />
                        )}
                        <span
                          className={`relative z-10 text-[10px] font-headline font-bold tracking-widest ${isSelected ? 'text-sky-200' : 'text-[#8B6A3E]'
                            }`}
                        >
                          {romanIdx}
                        </span>
                        <span className="relative z-10 w-1 h-1 rounded-full bg-current opacity-50" aria-hidden="true" />
                        <span className="relative z-10 font-headline font-black text-xs sm:text-[13px] tracking-wide">
                          {item.year}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Scroll Right Control (auto-shown on all screen sizes whenever rail overflows) */}
            {railScrollState.isOverflowing && (
              <button
                type="button"
                disabled={!railScrollState.canScrollRight}
                onClick={() => scrollYearRailBy(1)}
                aria-label="Scroll later milestone years"
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white border border-[#DDD0B6] flex items-center justify-center shrink-0 shadow-xs transition-all duration-200 ${
                  railScrollState.canScrollRight
                    ? 'text-[#3B3226] hover:border-brandBlue hover:text-[#0C5BC6] hover:shadow-sm active:scale-95 cursor-pointer'
                    : 'text-slate-300 border-slate-200/80 opacity-45 cursor-default'
                }`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
          {/* Historical Double-Rule Vertical Chronicle Timeline (Alternating Left-Right Zig-Zag) */}
          <div className="relative max-w-6xl mx-auto pl-9 sm:pl-12 lg:pl-0">
            {/* Desktop Museum Double-Line Center Spine (Antique Brass warming into Jerush Sapphire) */}
            <div
              className="hidden lg:flex absolute left-1/2 -translate-x-1/2 top-6 bottom-6 w-3 justify-center pointer-events-none"
              aria-hidden="true"
            >
              <div className="w-[2px] h-full bg-gradient-to-b from-[#B49059] via-[#1D67B8] to-[#38BDF8] rounded-full opacity-75" />
              <div className="w-[1px] h-full ml-1 border-r border-dashed border-[#B49059]/60 opacity-65" />
            </div>

            {/* Mobile/Tablet Left Archival Spine */}
            <div
              className="lg:hidden absolute left-[15px] sm:left-[19px] top-6 bottom-6 w-[2.5px] rounded-full bg-gradient-to-b from-[#B49059] via-[#1D67B8] to-[#38BDF8] pointer-events-none"
              aria-hidden="true"
            />

            <div className="space-y-14 sm:space-y-16 lg:space-y-24">
              {milestones.map((item, idx) => {
                const isReversed = idx % 2 === 1;
                const romanChapter = toRomanNumeral(idx + 1);
                const itemPhotos = getMilestonePhotosList(item);
                const heroPhoto = itemPhotos[0] || null;
                const isSelected = String(item.id) === String(activeMilestone?.id);

                return (
                  <motion.div
                    key={item.id}
                    id={`milestone-row-${item.id}`}
                    initial={{ opacity: 0, y: 26 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 1.05, ease: SMOOTH_EASE }}
                    className="relative grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-24 items-center"
                  >
                    {/* Desktop Center Historical Year Medallion & Horizontal Dotted Stems */}
                    <div
                      className="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 items-center justify-center pointer-events-none"
                      aria-hidden="true"
                    >
                      <span className="w-8 border-t border-dashed border-[#B49059]/65" />
                      <div
                        className={`px-4 py-1.5 rounded-full flex items-center gap-1.5 border-2 transition-all duration-300 ${isSelected
                            ? 'bg-gradient-to-r from-[#2D4769] via-[#0C5BC6] to-[#1E97D4] text-white border-[#FFFDF8] scale-110 shadow-[0_0_0_5px_rgba(196,165,116,0.28),0_12px_28px_rgba(12,91,198,0.28)]'
                            : 'bg-[#FAF6EC] text-[#2C3E57] border-[#C8B28B] shadow-md'
                          }`}
                      >
                        <span className={`w-1.5 h-1.5 rotate-45 ${isSelected ? 'bg-[#E9D7B2]' : 'bg-[#A5844E]'}`} />
                        <span className="font-headline font-black text-xs tracking-wider">{item.year}</span>
                      </div>
                      <span className="w-8 border-t border-dashed border-[#B49059]/65" />
                    </div>

                    {/* Mobile Left Spine Diamond/Medallion Node */}
                    <div
                      className="lg:hidden absolute -left-[30px] sm:-left-[39px] top-6 z-20 flex items-center justify-center pointer-events-none"
                      aria-hidden="true"
                    >
                      <span
                        className={`w-5 h-5 rounded-full border-[3px] border-[#FAF5EA] transition-all duration-300 flex items-center justify-center ${isSelected
                            ? 'bg-[#0C5BC6] scale-110 shadow-[0_0_0_4px_rgba(196,165,116,0.35)]'
                            : 'bg-[#B49059] shadow-sm'
                          }`}
                      >
                        <span className="w-1.5 h-1.5 rotate-45 bg-white" />
                      </span>
                    </div>

                    {/* EXHIBITION ARCHIVAL PHOTO PLATE (Left on Even Rows, Right on Odd Rows — Zero Overlays Inside Photos) */}
                    <motion.div
                      initial={{ opacity: 0, x: isReversed ? 26 : -26 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.1 }}
                      transition={{ duration: 1.15, delay: 0.08, ease: SMOOTH_EASE }}
                      className={`relative group ${isReversed ? 'lg:order-2' : 'lg:order-1'}`}
                    >
                      {/* Warm Stacked Archival Backing Mat */}
                      <div
                        className={`hidden sm:block absolute -inset-2 rounded-[26px] bg-[#E8DEC7]/65 border border-[#D4C3A0]/70 pointer-events-none transition-transform duration-500 ${isReversed ? 'rotate-[1.4deg] group-hover:rotate-0' : '-rotate-[1.4deg] group-hover:rotate-0'
                          }`}
                      />

                      <div className="relative bg-[#FCF9F2] rounded-[22px] p-2.5 sm:p-3 border border-[#DFD2BA] shadow-[0_22px_50px_rgba(32,24,10,0.10)]">
                        {/* Subtle Corner Brass L-Brackets Around Matte Border */}
                        <span className="hidden sm:block absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-[#B49059]/70 rounded-tl-md pointer-events-none" />
                        <span className="hidden sm:block absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-[#B49059]/70 rounded-tr-md pointer-events-none" />
                        <span className="hidden sm:block absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-[#B49059]/70 rounded-bl-md pointer-events-none" />
                        <span className="hidden sm:block absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-[#B49059]/70 rounded-br-md pointer-events-none" />

                        {heroPhoto ? (
                          <button
                            type="button"
                            onClick={() => openMilestoneLightbox(item, 0)}
                            aria-label={`View photo album for ${item.title}`}
                            className="block w-full aspect-[16/10] rounded-xl overflow-hidden bg-slate-100 border border-[#E5DAC2] cursor-pointer"
                          >
                            <img
                              src={heroPhoto.image_url}
                              alt={heroPhoto.caption || item.title}
                              loading="lazy"
                              decoding="async"
                              onError={(e) => {
                                const el = e.currentTarget;
                                if (el.dataset.fallbackApplied === '1') {
                                  el.onerror = null;
                                  return;
                                }
                                el.dataset.fallbackApplied = '1';
                                el.src = resolveMilestoneFallbackImage(item, 0);
                              }}
                              className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                            />
                          </button>
                        ) : (
                          <div className="aspect-[16/10] rounded-xl bg-[#F4EFE2] flex items-center justify-center text-[#8B7654] text-xs font-medium">
                            Milestone Photograph
                          </div>
                        )}

                        {/* Photo Caption Beneath Frame */}
                        <div className="mt-2.5 px-1 flex items-center gap-2 text-[11px] sm:text-xs text-[#6B5A41]">
                          <span
                            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                            className="italic font-semibold truncate"
                          >
                            {item.year} • {heroPhoto?.caption || item.title}
                          </span>
                        </div>

                        {/* Clean Exhibition Contact Sheet Thumbnails Beneath Frame When Multiple Photos Exist */}
                        {itemPhotos.length > 1 && (
                          <div className="mt-2.5 pt-2.5 border-t border-[#E6DEC9] grid grid-cols-5 gap-2">
                            {itemPhotos.slice(0, 4).map((thumb, tIdx) => (
                              <button
                                key={thumb.id || tIdx}
                                type="button"
                                onClick={() => openMilestoneLightbox(item, tIdx)}
                                aria-label={`Open ${item.title} photo ${tIdx + 1}`}
                                className="aspect-[4/3] rounded-lg overflow-hidden bg-slate-100 border border-[#DDD0B6] hover:border-brandBlue transition-all cursor-pointer hover:scale-[1.03]"
                              >
                                <img
                                  src={thumb.image_url}
                                  alt={thumb.caption || `${item.title} photo ${tIdx + 1}`}
                                  loading="lazy"
                                  onError={(e) => {
                                    const el = e.currentTarget;
                                    if (el.dataset.fallbackApplied === '1') {
                                      el.onerror = null;
                                      return;
                                    }
                                    el.dataset.fallbackApplied = '1';
                                    el.src = resolveMilestoneFallbackImage(item, tIdx);
                                  }}
                                  className="w-full h-full object-cover object-center"
                                />
                              </button>
                            ))}
                            <button
                              type="button"
                              onClick={() => openMilestoneLightbox(item, 0)}
                              className="aspect-[4/3] rounded-lg bg-gradient-to-br from-[#2C3E57] to-[#0C5BC6] hover:from-[#0C5BC6] hover:to-[#1E97D4] text-white flex flex-col items-center justify-center text-center p-1 shadow-xs transition-all cursor-pointer"
                            >
                              {itemPhotos.length > 4 ? (
                                <>
                                  <span className="font-headline font-extrabold text-xs sm:text-sm leading-tight">
                                    +{itemPhotos.length - 4}
                                  </span>
                                  <span className="text-[10px] font-semibold text-sky-100 leading-tight">
                                    More
                                  </span>
                                </>
                              ) : (
                                <>
                                  <Images className="w-4 h-4 mb-0.5 text-sky-200" />
                                  <span className="text-[10px] font-bold text-sky-100 leading-tight">
                                    Album
                                  </span>
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    </motion.div>

                    {/* HISTORICAL FOLIO NARRATIVE COLUMN (Right on Even Rows, Left on Odd Rows) */}
                    <motion.div
                      initial={{ opacity: 0, x: isReversed ? -26 : 26 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.1 }}
                      transition={{ duration: 1.15, delay: 0.28, ease: SMOOTH_EASE }}
                      className={`${isReversed ? 'lg:order-1 lg:text-right' : 'lg:order-2 lg:text-left'}`}
                    >
                      <div className="relative bg-gradient-to-br from-[#FFFDF9] via-white to-[#F4F9FF] backdrop-blur-xl rounded-[24px] p-6 sm:p-7 lg:p-8 border border-[#E4D8C1]/90 shadow-[0_18px_46px_rgba(30,24,12,0.06)] hover:border-[#B49059]/70 transition-all duration-300 overflow-hidden">
                        {/* Subtle Spine-Facing Vertical Trim Edge */}
                        <div
                          className={`hidden lg:block absolute top-6 bottom-6 w-[3px] rounded-full bg-gradient-to-b from-[#B49059] via-brandBlue to-brandSky ${isReversed ? 'right-0' : 'left-0'
                            }`}
                          aria-hidden="true"
                        />

                        {/* Chapter Roman Seal + Year + Location Subtitle */}
                        <div className={`flex flex-wrap items-center gap-2.5 mb-3 ${isReversed ? 'lg:justify-end' : 'justify-start'}`}>
                          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-[#2D4769] via-[#0C5BC6] to-[#1E97D4] text-white font-headline font-extrabold text-xs tracking-wider shadow-xs">
                            <span className="text-sky-200 text-[10px]">CH. {romanChapter}</span>
                            <span className="opacity-50">•</span>
                            <span>{item.year}</span>
                          </span>
                          {item.subtitle && (
                            <span className="px-3 py-1 rounded-full bg-[#FBF7EE] border border-[#DFD2BA] text-[#785E37] font-headline font-bold text-[11px] uppercase tracking-wider">
                              {item.subtitle}
                            </span>
                          )}
                        </div>

                        <h3
                          style={{ lineHeight: 1.4 }}
                          className="font-headline font-black text-xl sm:text-2xl text-[#17263C] leading-[1.4]"
                        >
                          {item.title}
                        </h3>

                        {/* Hairline Diamond Divider */}
                        <div className={`flex items-center gap-2 my-3 ${isReversed ? 'lg:justify-end' : 'justify-start'}`} aria-hidden="true">
                          <span className="w-12 h-px bg-[#C8B28B]/75" />
                          <span className="w-1.5 h-1.5 rotate-45 bg-[#A5844E]" />
                          <span className="w-8 h-px bg-[#38BDF8]/55" />
                        </div>

                        {item.description && (
                          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                            {item.description}
                          </p>
                        )}

                        {itemPhotos.length > 0 && (
                          <div className={`mt-5 pt-4 border-t border-[#ECE4D3] flex ${isReversed ? 'lg:justify-end' : 'justify-start'}`}>
                            <button
                              type="button"
                              onClick={() => openMilestoneLightbox(item, 0)}
                              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FAF6EC] hover:bg-[#0C5BC6] text-[#5C492B] hover:text-white font-headline font-bold text-xs uppercase tracking-wider border border-[#D9CAAD] hover:border-transparent transition-all cursor-pointer"
                            >
                              <Images className="w-3.5 h-3.5" />
                              <span>
                                {itemPhotos.length > 1 ? `View Album (${itemPhotos.length})` : 'View Album'}
                              </span>
                            </button>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Watercolor Waves Closing Section 2 */}
        <div className="absolute inset-x-0 bottom-0 h-16 sm:h-24 lg:h-28 pointer-events-none z-0">
          <svg viewBox="0 0 1440 110" preserveAspectRatio="none" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="mlSec2WaveBack" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#CBE5FF" stopOpacity="0.58" />
                <stop offset="50%" stopColor="#8DCAFF" stopOpacity="0.52" />
                <stop offset="100%" stopColor="#B8E0FF" stopOpacity="0.62" />
              </linearGradient>
              <linearGradient id="mlSec2WaveFront" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#6CBAFF" stopOpacity="0.72" />
                <stop offset="50%" stopColor="#3B9AE8" stopOpacity="0.78" />
                <stop offset="100%" stopColor="#1E7FD6" stopOpacity="0.84" />
              </linearGradient>
            </defs>
            <path
              d="M0,48 C280,14 520,76 820,38 C1090,6 1270,66 1440,34 L1440,110 L0,110 Z"
              fill="url(#mlSec2WaveBack)"
            />
            <path
              d="M0,66 C320,96 580,36 880,72 C1140,100 1320,46 1440,68 L1440,110 L0,110 Z"
              fill="url(#mlSec2WaveFront)"
            />
          </svg>
        </div>
      </section>

      {/* Fullscreen Milestone Album Lightbox Modal */}
      <AnimatePresence>
        {lightboxOpen && activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setLightboxOpen(false)}
            style={{ backgroundColor: 'rgba(6, 13, 28, 0.94)' }}
            className="fixed inset-0 z-[10050] bg-slate-950/95 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-6"
          >
            {/* Header Bar */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl flex items-center justify-between gap-4 mb-4 text-white"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="px-3.5 py-1 rounded-full bg-gradient-to-r from-[#0C5BC6] to-[#2BB0F4] text-xs font-headline font-extrabold shrink-0 shadow-sm">
                  {activeMilestone.year}
                </span>
                <div className="min-w-0">
                  <h4 className="font-headline font-bold text-base sm:text-lg text-white truncate">
                    {activeMilestone.title}
                  </h4>
                  <p className="text-xs text-slate-300 truncate">
                    Photo {safeSlideIdx + 1} of {milestonePhotos.length}
                    {activePhoto.caption ? ` — ${activePhoto.caption}` : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close photo lightbox"
                className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0 shadow-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Active Image Canvas */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl flex items-center justify-center"
            >
              <motion.img
                key={activePhoto.image_url}
                src={activePhoto.image_url}
                alt={activePhoto.caption || activeMilestone.title}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.28, ease: SMOOTH_EASE }}
                onError={(e) => {
                  const el = e.currentTarget;
                  if (el.dataset.fallbackApplied === '1') {
                    el.onerror = null;
                    return;
                  }
                  el.dataset.fallbackApplied = '1';
                  el.src = resolveMilestoneFallbackImage(activeMilestone, safeSlideIdx);
                }}
                className="max-h-[64vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl border border-white/10"
              />
              {milestonePhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => handleStepPhoto(-1)}
                    aria-label="Previous lightbox photo"
                    className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 hover:bg-white text-slate-900 shadow-lg flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepPhoto(1)}
                    aria-label="Next lightbox photo"
                    className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 hover:bg-white text-slate-900 shadow-lg flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}
            </div>

            {/* Lightbox Thumbnail Strip */}
            {milestonePhotos.length > 1 && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="mt-5 flex items-center gap-2.5 overflow-x-auto max-w-5xl py-1 px-2"
              >
                {milestonePhotos.map((thumb, idx) => (
                  <button
                    key={thumb.id || idx}
                    type="button"
                    onClick={() => setActiveSlideIdx(idx)}
                    className={`w-16 h-12 sm:w-20 sm:h-14 rounded-xl overflow-hidden shrink-0 transition-all cursor-pointer ${idx === safeSlideIdx
                        ? 'ring-2 ring-brandSky scale-105 opacity-100'
                        : 'opacity-55 hover:opacity-90'
                      }`}
                  >
                    <img
                      src={thumb.image_url}
                      alt={thumb.caption || ''}
                      onError={(e) => {
                        const el = e.currentTarget;
                        if (el.dataset.fallbackApplied === '1') {
                          el.onerror = null;
                          return;
                        }
                        el.dataset.fallbackApplied = '1';
                        el.src = resolveMilestoneFallbackImage(activeMilestone, idx);
                      }}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
