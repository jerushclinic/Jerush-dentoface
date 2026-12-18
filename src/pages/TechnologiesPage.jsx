import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, ChevronLeft, ChevronRight, X } from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import TreatmentCtaBanner from '../components/common/TreatmentCtaBanner';
import {
  galleryService,
  TECHNOLOGY_UNITS,
  getTechnologyUnitLabel,
  normalizeImageUrl,
  resolveTechnologyFallbackImage
} from '../services/galleryService';

const SMOOTH_EASE = [0.22, 1, 0.36, 1];

const UPPERCASE_TOKENS = new Set([
  '3D', '2D', '4D', '5D', 'CBCT', 'OPG', 'CO2', 'RF', 'HIFU', 'LED',
  'CAD', 'CAM', 'FDA', 'EMS', 'PRP', 'GFC', 'IPL', 'YAG', 'UV', 'HQ', 'IO', 'RVG'
]);

// Derive clean human-readable equipment/image name from admin caption or uploaded filename
const getTechPhotoName = (photo, index = 0) => {
  if (!photo) return '';
  if (typeof photo === 'object' && photo.caption && photo.caption.trim()) {
    return photo.caption.trim();
  }

  const rawUrl = typeof photo === 'object' ? (photo.image_url || photo.url || '') : String(photo);
  if (rawUrl && !rawUrl.startsWith('data:')) {
    try {
      const cleanPath = rawUrl.split('?')[0].split('#')[0];
      const base = decodeURIComponent(cleanPath.split('/').pop() || '');
      let nameNoExt = base.replace(/\.[^.]+$/, '');
      // Strip server-appended timestamp + random hex suffix (e.g. _1796626123_9a1b2c)
      nameNoExt = nameNoExt.replace(/_\d{8,}(_[a-f0-9]+)?$/i, '');
      // Strip generic auto-prefix if present
      nameNoExt = nameNoExt.replace(/^(tech|photo|img|image|dsc)[-_]+(?=[a-z])/i, '');

      const isGeneric = /^(tech|photo|img|image|whatsapp image|screenshot|untitled)[\s_-]*\d*$/i.test(nameNoExt.trim());
      if (nameNoExt.trim().length > 1 && !isGeneric) {
        return nameNoExt
          .replace(/[-_]+/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .split(' ')
          .map((word) => {
            const up = word.toUpperCase();
            if (UPPERCASE_TOKENS.has(up)) return up;
            if (/^[a-z]\d+[a-z]?$/i.test(word)) return up; // e.g. Y5D, C5
            return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
          })
          .join(' ');
      }
    } catch {
      // Fall through cleanly
    }
  }

  const unitLabel = getTechnologyUnitLabel(photo?.unit);
  return `${unitLabel} ${index + 1}`;
};

// Cached-image-safe clean photograph tile (100% unobstructed photo + crisp name right underneath)
function GalleryPhoto({ src, photo, name, alt, eager = false, onClick }) {
  const cleanSrc = normalizeImageUrl(src);
  const imgRef = useRef(null);
  const [failed, setFailed] = useState(false);
  const [fallbackSrc, setFallbackSrc] = useState('');

  useEffect(() => {
    setFailed(false);
    setFallbackSrc('');
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth === 0 && cleanSrc) {
      const fb = resolveTechnologyFallbackImage(photo || cleanSrc);
      if (fb && fb !== cleanSrc) {
        setFallbackSrc(fb);
      } else {
        setFailed(true);
      }
    }
  }, [cleanSrc, photo]);

  const activeSrc = fallbackSrc || cleanSrc;
  if (!activeSrc || failed) return null;

  return (
    <div
      onClick={onClick}
      className="break-inside-avoid mb-3 sm:mb-4 lg:mb-5 group rounded-2xl overflow-hidden bg-white border border-slate-200/85 shadow-xs hover:shadow-xl hover:border-brandSky/50 transition-all duration-300 ease-out sm:hover:-translate-y-1 active:scale-[0.985] cursor-pointer isolate"
    >
      {/* Pure unobstructed photograph */}
      <div className="overflow-hidden bg-slate-100">
        <img
          ref={imgRef}
          src={activeSrc}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => {
            if (!fallbackSrc) {
              const fb = resolveTechnologyFallbackImage(photo || cleanSrc);
              if (fb && fb !== cleanSrc) {
                setFallbackSrc(fb);
                return;
              }
            }
            setFailed(true);
          }}
          className="w-full h-auto block object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>

      {/* Crisp minimal name outside the image */}
      {name && (
        <div className="px-3 py-2.5 sm:px-3.5 sm:py-2.5 bg-white border-t border-slate-100">
          <p
            title={name}
            className="font-headline font-bold text-[11.5px] sm:text-[13px] text-slate-800 group-hover:text-brandBlue transition-colors leading-snug line-clamp-2"
          >
            {name}
          </p>
        </div>
      )}
    </div>
  );
}

export default function TechnologiesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialUnit = (() => {
    const u = (searchParams.get('unit') || '').toLowerCase().trim();
    return TECHNOLOGY_UNITS.some((t) => t.id === u) ? u : 'all';
  })();

  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(initialUnit);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const touchStartXRef = useRef(null);

  // Sync activeTab if user navigates to /technologies?unit=...
  useEffect(() => {
    const u = (searchParams.get('unit') || '').toLowerCase().trim();
    if (u && TECHNOLOGY_UNITS.some((t) => t.id === u)) {
      setActiveTab(u);
    } else if (!u) {
      setActiveTab('all');
    }
  }, [searchParams]);

  const handleSelectTab = (unitId) => {
    setActiveTab(unitId);
    if (unitId === 'all') {
      setSearchParams({}, { replace: true });
    } else {
      setSearchParams({ unit: unitId }, { replace: true });
    }
  };

  useEffect(() => {
  }, []);

  // Load live technology photos and auto-sync when tab regains focus or admin uploads photos
  useEffect(() => {
    let cancelled = false;

    const loadPhotos = (showSpinner = false) => {
      if (showSpinner) setLoading(true);
      galleryService
        .getTechnologyPhotos()
        .then((data) => {
          if (cancelled) return;
          setPhotos(Array.isArray(data) ? data : []);
          setLoading(false);
        })
        .catch(() => {
          if (cancelled) return;
          setLoading(false);
        });
    };

    loadPhotos(true);

    const handleUpdated = (e) => {
      if (Array.isArray(e.detail)) {
        setPhotos(e.detail);
      } else {
        loadPhotos(false);
      }
    };

    const handleFocusOrVisible = () => {
      if (!document.hidden) loadPhotos(false);
    };

    window.addEventListener('jerush_tech_gallery_updated', handleUpdated);
    window.addEventListener('focus', handleFocusOrVisible);
    document.addEventListener('visibilitychange', handleFocusOrVisible);

    return () => {
      cancelled = true;
      window.removeEventListener('jerush_tech_gallery_updated', handleUpdated);
      window.removeEventListener('focus', handleFocusOrVisible);
      document.removeEventListener('visibilitychange', handleFocusOrVisible);
    };
  }, []);

  const displayedPhotos = useMemo(() => {
    if (activeTab === 'all') return photos;
    return photos.filter((p) => p.unit === activeTab);
  }, [photos, activeTab]);

  // Keep lightbox safe if tab changes
  useEffect(() => {
    setLightboxIndex(null);
  }, [activeTab]);

  const activeLightboxPhoto =
    lightboxIndex !== null && displayedPhotos[lightboxIndex]
      ? displayedPhotos[lightboxIndex]
      : null;

  const activeLightboxName = activeLightboxPhoto
    ? getTechPhotoName(activeLightboxPhoto, lightboxIndex)
    : '';

  const handleNext = () => {
    if (displayedPhotos.length <= 1 || lightboxIndex === null) return;
    setLightboxIndex((lightboxIndex + 1) % displayedPhotos.length);
  };

  const handlePrev = () => {
    if (displayedPhotos.length <= 1 || lightboxIndex === null) return;
    setLightboxIndex((lightboxIndex - 1 + displayedPhotos.length) % displayedPhotos.length);
  };

  // Keyboard navigation & scroll lock when lightbox is open
  useEffect(() => {
    if (lightboxIndex === null) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      else if (e.key === 'ArrowRight') handleNext();
      else if (e.key === 'ArrowLeft') handlePrev();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIndex, displayedPhotos.length]);

  return (
    <div className="w-full bg-slate-50 font-body text-left relative pt-0 pb-24 md:pb-16 min-h-screen overflow-x-clip">
      {/* Clean Top Breadcrumb Header */}
      <PageBreadcrumbHero
        title="Advanced Technologies"
        breadcrumbs={[{ label: 'Advanced Technologies', active: true }]}
      />

      {/* Full-Width Edge-to-Edge Masonry Gallery Container */}
      <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 pt-8 sm:pt-11">
        {/* Centered Title + User-Friendly 4-Tab Bar (2x2 clean grid on mobile, sleek centered segmented bar on desktop) */}
        <div className="flex flex-col items-center text-center mb-7 sm:mb-10">
          <h2
            style={{ lineHeight: 1.4 }}
            className="font-headline font-black text-2xl sm:text-3xl lg:text-[38px] text-slate-900 leading-[1.4] tracking-tight"
          >
            Our Clinical{' '}
            <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
              Technology Gallery
            </span>
          </h2>

          {/* 4 Clean Segmented Tabs: All | Dental Unit | Cosmetic Unit | Body Contouring Unit */}
          <nav
            aria-label="Technology units"
            className="mt-5 sm:mt-6 w-full sm:w-auto max-w-md sm:max-w-none bg-white p-1.5 rounded-2xl border border-slate-200/90 shadow-[0_8px_28px_-10px_rgba(14,39,82,0.12)] grid grid-cols-2 sm:inline-flex sm:items-center gap-1.5"
          >
            {TECHNOLOGY_UNITS.map((unit) => {
              const isActive = activeTab === unit.id;
              const count = unit.id === 'all'
                ? photos.length
                : photos.filter((p) => p.unit === unit.id).length;
              return (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => handleSelectTab(unit.id)}
                  className={`relative px-3.5 py-2.5 sm:px-6 sm:py-2.5 rounded-xl text-[12px] sm:text-[13.5px] font-headline font-bold transition-colors duration-200 cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-brandSky/50 flex items-center justify-center gap-1.5 whitespace-nowrap ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-600 hover:text-brandBlue hover:bg-slate-50'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="techGalleryActiveTab"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-brandBlue to-brandSky shadow-md shadow-brandBlue/25"
                    />
                  )}
                  <span className="relative z-10">{unit.shortLabel}</span>
                  {photos.length > 0 && (
                    <span
                      className={`relative z-10 text-[10px] sm:text-[11px] font-extrabold tabular-nums ${
                        isActive ? 'text-white/85' : 'text-slate-400'
                      }`}
                    >
                      ({count})
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Full-Width Unordered Masonry Image Gallery */}
        {loading ? (
          <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-3 sm:gap-4 lg:gap-5 block">
            {[260, 190, 310, 220, 280, 200, 240, 300, 210, 260].map((h, i) => (
              <div
                key={i}
                style={{ height: `${h}px` }}
                className="break-inside-avoid rounded-2xl bg-slate-200/70 animate-pulse mb-3 sm:mb-4 lg:mb-5"
              />
            ))}
          </div>
        ) : displayedPhotos.length > 0 ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: SMOOTH_EASE }}
              className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-3 sm:gap-4 lg:gap-5 block"
            >
              {displayedPhotos.map((photo, idx) => {
                const displayName = getTechPhotoName(photo, idx);
                return (
                  <GalleryPhoto
                    key={photo.id || `${photo.image_url}-${idx}`}
                    src={photo.image_url}
                    photo={photo}
                    name={displayName}
                    alt={`${displayName} - ${getTechnologyUnitLabel(photo.unit)} - Jerush Dentofacial`}
                    eager={idx < 15}
                    onClick={() => setLightboxIndex(idx)}
                  />
                );
              })}
            </motion.div>
          </AnimatePresence>
        ) : (
          <div className="max-w-lg mx-auto my-12 py-16 px-8 text-center bg-white border border-slate-200/80 rounded-3xl shadow-xs">
            <Camera className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="font-headline font-bold text-base text-slate-800">
              {activeTab === 'all'
                ? 'Gallery photos coming soon'
                : `${getTechnologyUnitLabel(activeTab)} photos coming soon`}
            </p>
          </div>
        )}

        {/* Unified Bottom CTA Banner */}
        <div className="max-w-7xl mx-auto mt-14 sm:mt-20">
          <TreatmentCtaBanner
            badgeText="READY TO VISIT?"
            titlePrefix="Experience"
            highlightWord="Advanced Clinical"
            titleSuffix="Care"
            subtitle="Book a consultation across our 4 Regional Centres in Thuckalay, Trichy, Chennai, and Dubai."
            primaryBtnText="Book Appointment"
            primaryBtnLink="/contact"
            imageSrc="/images/dental-chair.webp"
          />
        </div>
      </div>

      {/* Deep Dark Cinema Lightbox Viewer (highlights the image cleanly with compact floating controls) */}
      <AnimatePresence>
        {activeLightboxPhoto && (
          <div
            className="fixed inset-0 z-[99999] flex flex-col items-center justify-between p-3 sm:p-5 lg:p-6 overflow-hidden"
            onTouchStart={(e) => {
              touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartXRef.current === null) return;
              const endX = e.changedTouches?.[0]?.clientX ?? null;
              if (endX !== null) {
                const deltaX = endX - touchStartXRef.current;
                if (Math.abs(deltaX) > 45) {
                  if (deltaX < 0) handleNext();
                  else handlePrev();
                }
              }
              touchStartXRef.current = null;
            }}
          >
            {/* True Deep Obsidian Backdrop so the active photo pops sharply */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => setLightboxIndex(null)}
              style={{ backgroundColor: 'rgba(2, 6, 23, 0.94)' }}
              className="absolute inset-0 bg-slate-950/95 backdrop-blur-md"
            />

            {/* Compact Floating Top Bar (auto-width centered info pill + neat circular close button) */}
            <div className="relative z-20 w-full flex items-center justify-center pointer-events-none pt-0.5">
              <div className="pointer-events-auto inline-flex items-center gap-2 sm:gap-3 max-w-[calc(100%-96px)] sm:max-w-2xl px-3.5 sm:px-5 py-2 rounded-full bg-slate-900/90 border border-white/15 shadow-2xl backdrop-blur-md">
                <span className="text-[11px] sm:text-xs font-headline font-extrabold text-brandSky tabular-nums shrink-0">
                  {lightboxIndex + 1} / {displayedPhotos.length}
                </span>
                <span className="w-1 h-1 rounded-full bg-white/30 shrink-0" />
                <span className="text-[11.5px] sm:text-[13px] font-headline font-bold text-white truncate">
                  {activeLightboxName}
                </span>
                <span className="hidden sm:inline-block w-1 h-1 rounded-full bg-white/30 shrink-0" />
                <span className="hidden sm:inline-block text-[11px] font-semibold text-slate-300 whitespace-nowrap shrink-0">
                  {getTechnologyUnitLabel(activeLightboxPhoto.unit)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                className="pointer-events-auto absolute right-0 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 hover:bg-white/25 border border-white/20 text-white flex items-center justify-center cursor-pointer transition-all shadow-xl backdrop-blur-md active:scale-90 focus:outline-none"
                title="Close (Esc)"
                aria-label="Close photo viewer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Spotlighted Main Photo Display */}
            <div
              onClick={() => setLightboxIndex(null)}
              className="relative w-full flex-1 flex items-center justify-center z-10 py-3 sm:py-4 min-h-0"
            >
              <motion.img
                key={activeLightboxPhoto.id || lightboxIndex}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.22, ease: SMOOTH_EASE }}
                onClick={(e) => e.stopPropagation()}
                src={normalizeImageUrl(activeLightboxPhoto.image_url)}
                alt={activeLightboxName}
                onError={(e) => {
                  const el = e.currentTarget;
                  if (el.dataset.fallbackApplied === '1') {
                    el.onerror = null;
                    return;
                  }
                  el.dataset.fallbackApplied = '1';
                  el.src = resolveTechnologyFallbackImage(activeLightboxPhoto);
                }}
                className="max-w-[92vw] sm:max-w-[82vw] max-h-[68vh] sm:max-h-[75vh] object-contain rounded-2xl shadow-[0_32px_90px_rgba(0,0,0,0.85)] ring-1 ring-white/15 bg-slate-900 select-none"
              />

              {displayedPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); handlePrev(); }}
                    className="absolute left-1 sm:left-4 lg:left-6 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/10 hover:bg-brandSky border border-white/20 hover:border-brandSky text-white flex items-center justify-center transition-all shadow-xl backdrop-blur-md active:scale-90 cursor-pointer z-20 focus:outline-none"
                    title="Previous photo"
                    aria-label="Previous photo"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); handleNext(); }}
                    className="absolute right-1 sm:right-4 lg:right-6 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/10 hover:bg-brandSky border border-white/20 hover:border-brandSky text-white flex items-center justify-center transition-all shadow-xl backdrop-blur-md active:scale-90 cursor-pointer z-20 focus:outline-none"
                    title="Next photo"
                    aria-label="Next photo"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {/* Compact Centered Thumbnail Filmstrip */}
            {displayedPhotos.length > 1 && (
              <div className="relative z-20 max-w-full sm:max-w-3xl p-1.5 bg-slate-900/90 border border-white/15 rounded-2xl backdrop-blur-md shadow-2xl flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                {displayedPhotos.map((thumb, idx) => (
                  <button
                    key={thumb.id || idx}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className={`w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-xl overflow-hidden border-2 transition-all cursor-pointer focus:outline-none ${
                      idx === lightboxIndex
                        ? 'border-brandSky scale-105 opacity-100 shadow-[0_0_12px_rgba(30,151,212,0.65)]'
                        : 'border-transparent opacity-45 hover:opacity-90'
                    }`}
                  >
                    <img
                      src={normalizeImageUrl(thumb.image_url)}
                      alt={getTechPhotoName(thumb, idx)}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
