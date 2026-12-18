import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Calendar,
  MapPin,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Bell,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import {
  notificationService,
  NOTIFICATIONS_UPDATE_EVENT,
  STORAGE_KEY_NOTIF_ITEMS,
  STORAGE_KEY_NOTIF_SETTINGS
} from '../../services/notificationService';

const EASE = [0.22, 1, 0.36, 1];
const SESSION_DISMISS_KEY = 'jerush_popup_dismissed_session_v2';
const DAILY_DISMISS_KEY = 'jerush_popup_dismissed_daily_v2';
const ROTATION_CURSOR_KEY = 'jerush_popup_visit_cursor_v2';

// Preserves deterministic 1-step-per-home-visit rotation even under React StrictMode double mounts
let activeVisitChosenIndex = null;

function extractYouTubeEmbedUrl(url = '') {
  const clean = String(url || '').trim();
  if (!clean) return null;
  const match = clean.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/i
  );
  if (match && match[1]) {
    return `https://www.youtube.com/embed/${match[1]}?autoplay=1&mute=1&rel=0&modestbranding=1`;
  }
  return null;
}

function isExternalUrl(url = '') {
  return /^https?:\/\//i.test(String(url || '').trim());
}

function shouldShowOnLoad(frequency) {
  if (typeof window === 'undefined') return false;
  if (frequency === 'always') return true;
  if (frequency === 'daily') {
    try {
      const last = Number(localStorage.getItem(DAILY_DISMISS_KEY) || 0);
      if (last > 0 && Date.now() - last < 24 * 60 * 60 * 1000) return false;
    } catch {
      return true;
    }
    return true;
  }
  try {
    return sessionStorage.getItem(SESSION_DISMISS_KEY) !== '1';
  } catch {
    return true;
  }
}

function markDismissedForFrequency(frequency) {
  try {
    if (frequency === 'daily') {
      localStorage.setItem(DAILY_DISMISS_KEY, String(Date.now()));
    } else if (frequency === 'session') {
      sessionStorage.setItem(SESSION_DISMISS_KEY, '1');
    }
  } catch {
    // ignore storage errors
  }
}

function resolveRotatedSingleIndex(totalCount) {
  if (totalCount <= 1) {
    activeVisitChosenIndex = 0;
    return 0;
  }
  if (activeVisitChosenIndex !== null && activeVisitChosenIndex < totalCount) {
    return activeVisitChosenIndex;
  }
  let cursor = 0;
  try {
    cursor = Number(localStorage.getItem(ROTATION_CURSOR_KEY) || 0);
    if (!Number.isFinite(cursor) || cursor < 0) cursor = 0;
  } catch {
    cursor = 0;
  }
  const chosen = cursor % totalCount;
  activeVisitChosenIndex = chosen;
  try {
    localStorage.setItem(ROTATION_CURSOR_KEY, String((chosen + 1) % totalCount));
  } catch {
    // ignore storage quota errors
  }
  return chosen;
}

export function AppleNotificationModal({
  open,
  items = [],
  theme = 'apple-light',
  onClose,
  isPreview = false
}) {
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    setActiveIdx(0);
  }, [items.length, open]);

  const safeIdx = items.length > 0 ? activeIdx % items.length : 0;
  const current = items[safeIdx] || null;
  const isDark = theme === 'apple-dark';
  const isPosterMode = current?.layoutMode === 'portrait-poster';

  const handleNext = useCallback(() => {
    if (items.length <= 1) return;
    setActiveIdx((i) => (i + 1) % items.length);
  }, [items.length]);

  const handlePrev = useCallback(() => {
    if (items.length <= 1) return;
    setActiveIdx((i) => (i - 1 + items.length) % items.length);
  }, [items.length]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.();
      if (isPreview) {
        if (e.key === 'ArrowRight') handleNext();
        if (e.key === 'ArrowLeft') handlePrev();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, isPreview, onClose, handleNext, handlePrev]);

  const youTubeSrc = useMemo(
    () => (current?.mediaType === 'video' ? extractYouTubeEmbedUrl(current?.mediaUrl) : null),
    [current]
  );

  const renderCtaButton = (item, fullWidth = true) => {
    if (!item?.ctaText || !item?.ctaLink) return null;
    const cls = `${
      fullWidth ? 'w-full justify-center' : 'justify-center'
    } inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#2853A4] via-[#198BC8] to-[#1E97D4] text-white font-headline font-bold text-xs sm:text-[13.5px] shadow-[0_10px_26px_rgba(12,91,198,0.28)] hover:shadow-[0_14px_32px_rgba(30,151,212,0.38)] hover:-translate-y-0.5 transition-all`;

    if (isExternalUrl(item.ctaLink)) {
      return (
        <a href={item.ctaLink} target="_blank" rel="noopener noreferrer" onClick={onClose} className={cls}>
          <span>{item.ctaText}</span>
          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
        </a>
      );
    }

    return (
      <Link to={item.ctaLink} onClick={onClose} className={cls}>
        <span>{item.ctaText}</span>
        <ArrowRight className="w-4 h-4 shrink-0" />
      </Link>
    );
  };

  return (
    <AnimatePresence>
      {open && current && (
        <motion.div
          key="apple-notif-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: EASE }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={current.title || 'Clinic Announcement'}
          className="fixed inset-0 z-[9998] flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 backdrop-blur-md"
        >
          {/* Portrait Apple Modal Card */}
          <motion.div
            key="apple-notif-card"
            initial={{ opacity: 0, scale: 0.93, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ duration: 0.38, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-[410px] sm:max-w-[425px] max-h-[92dvh] rounded-[28px] overflow-hidden backdrop-blur-2xl flex flex-col ${
              isDark
                ? 'bg-gradient-to-b from-[#0E172A] via-[#0B1324] to-[#080F1E] border border-white/15 text-white shadow-[0_32px_90px_rgba(0,0,0,0.72)]'
                : 'bg-gradient-to-b from-white via-[#F6FAFF] to-[#EAF4FF] border border-white/95 text-slate-900 shadow-[0_32px_90px_rgba(7,19,36,0.38),0_0_0_1px_rgba(148,163,184,0.18)]'
            }`}
          >
            {/* Clean Minimal Top Chrome Bar (Outside Images/Video — Zero Overlay Inside Media) */}
            <div
              className={`flex items-center justify-between gap-2.5 px-4 sm:px-5 pt-3.5 pb-2.5 border-b shrink-0 ${
                isDark ? 'border-white/10' : 'border-sky-100/80'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brandSky opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-brandSky" />
                </span>
                <span
                  className={`text-[11px] font-headline font-extrabold uppercase tracking-[0.14em] truncate ${
                    isDark ? 'text-sky-300' : 'text-brandBlue'
                  }`}
                >
                  {current.category || 'Announcement'}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {isPreview && items.length > 1 && (
                  <span
                    className={`text-[10px] font-headline font-bold tabular-nums px-2 py-0.5 rounded-full ${
                      isDark ? 'bg-white/10 text-slate-300' : 'bg-sky-100/80 text-brandBlue'
                    }`}
                  >
                    {safeIdx + 1} / {items.length}
                  </span>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close notification"
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                    isDark
                      ? 'bg-white/10 hover:bg-white/20 text-slate-200'
                      : 'bg-slate-100/90 hover:bg-slate-200 text-slate-600'
                  }`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scroll-Safe Inner Portrait Body */}
            <div className="overflow-y-auto flex-1">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id || safeIdx}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: EASE }}
                  className="p-4 sm:p-5 space-y-4"
                >
                  {isPosterMode ? (
                    /* FULL PORTRAIT POSTER / FLYER MODE (Shows Uploaded Poster Uncropped) */
                    <>
                      {current.mediaType === 'image' && current.mediaUrl && (
                        <div className="w-full rounded-2xl overflow-hidden border border-sky-100/80 bg-white shadow-sm">
                          <img
                            src={current.mediaUrl}
                            alt={current.title}
                            loading="eager"
                            onError={(e) => { e.currentTarget.style.display = 'none'; }}
                            className="w-full h-auto max-h-[64dvh] object-contain mx-auto block"
                          />
                        </div>
                      )}

                      {current.mediaType === 'video' && current.mediaUrl && (
                        <div className="w-full aspect-[4/5] rounded-2xl overflow-hidden border border-sky-100/80 bg-black shadow-sm">
                          {youTubeSrc ? (
                            <iframe
                              src={youTubeSrc}
                              title={current.title || 'Featured Video Ad'}
                              className="w-full h-full"
                              allow="autoplay; encrypted-media; picture-in-picture"
                              allowFullScreen
                            />
                          ) : (
                            <video
                              src={current.mediaUrl}
                              controls
                              autoPlay
                              muted
                              loop
                              playsInline
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                      )}

                      <div className="pt-0.5 space-y-2 text-center">
                        {renderCtaButton(current, true)}
                      </div>
                    </>
                  ) : (
                    /* STRUCTURED PORTRAIT APPLE CARD MODE */
                    <>
                      {/* Subtle Top Brand Wordmark */}
                      <div className="flex flex-col items-center text-center pt-0.5">
                        <img
                          src={isDark ? '/images/logo/logo-white.webp' : '/images/logo/logo-black.webp'}
                          alt="Jerush Dentofacial and Cosmetic Laser Centre"
                          className="h-7 w-auto object-contain opacity-95"
                        />
                      </div>

                      {/* Clean Framed Media Stage (Zero Badges/Text Overlaid Inside Media) */}
                      {current.mediaType === 'image' && current.mediaUrl && (
                        <div
                          className={`w-full aspect-[4/3] rounded-2xl overflow-hidden border shadow-sm ${
                            isDark ? 'border-white/10 bg-slate-900' : 'border-sky-100 bg-white'
                          }`}
                        >
                          <img
                            src={current.mediaUrl}
                            alt={current.title}
                            loading="eager"
                            onError={(e) => { e.currentTarget.style.display = 'none'; }}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}

                      {current.mediaType === 'video' && current.mediaUrl && (
                        <div
                          className={`w-full aspect-[16/10] rounded-2xl overflow-hidden border shadow-sm ${
                            isDark ? 'border-white/10 bg-black' : 'border-sky-100 bg-black'
                          }`}
                        >
                          {youTubeSrc ? (
                            <iframe
                              src={youTubeSrc}
                              title={current.title || 'Featured Video'}
                              className="w-full h-full"
                              allow="autoplay; encrypted-media; picture-in-picture"
                              allowFullScreen
                            />
                          ) : (
                            <video
                              src={current.mediaUrl}
                              controls
                              autoPlay
                              muted
                              loop
                              playsInline
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                      )}

                      {/* Two-Color Headline + Warm Event Pill + Clean Copy */}
                      <div className="text-center space-y-2.5 px-1">
                        <h2
                          style={{ lineHeight: 1.4 }}
                          className={`font-headline font-black text-[22px] sm:text-2xl leading-[1.4] tracking-tight ${
                            isDark ? 'text-white' : 'text-slate-900'
                          }`}
                        >
                          {current.title}
                          {current.accentTitle && (
                            <>
                              {' '}
                              <span
                                className={
                                  isDark
                                    ? 'bg-gradient-to-r from-brandSky via-sky-300 to-white bg-clip-text text-transparent'
                                    : 'bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent'
                                }
                              >
                                {current.accentTitle}
                              </span>
                            </>
                          )}
                        </h2>

                        {(current.eventDate || current.venue) && (
                          <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5">
                            {current.eventDate && (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100/95 border border-amber-300/80 text-amber-950 text-[11.5px] font-headline font-extrabold shadow-sm">
                                <Calendar className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                                <span>{current.eventDate}</span>
                              </span>
                            )}
                            {current.venue && (
                              <span
                                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-headline font-bold border ${
                                  isDark
                                    ? 'bg-white/10 border-white/15 text-sky-200'
                                    : 'bg-white border-sky-200/80 text-slate-700'
                                }`}
                              >
                                <MapPin className="w-3 h-3 text-brandSky shrink-0" />
                                <span className="truncate max-w-[230px]">{current.venue}</span>
                              </span>
                            )}
                          </div>
                        )}

                        {current.description && (
                          <p
                            className={`text-[13.5px] leading-relaxed ${
                              isDark ? 'text-slate-300' : 'text-slate-600'
                            }`}
                          >
                            {current.description}
                          </p>
                        )}
                      </div>

                      {/* Full-Width Sleek Portrait CTA */}
                      <div className="pt-1 space-y-2 text-center">
                        {renderCtaButton(current, true)}
                        <button
                          type="button"
                          onClick={onClose}
                          className={`text-xs font-headline font-semibold transition-colors py-1 ${
                            isDark ? 'text-slate-400 hover:text-white' : 'text-slate-400 hover:text-slate-700'
                          }`}
                        >
                          Dismiss for now
                        </button>
                      </div>
                    </>
                  )}

                  {/* Admin-Only Multi-Card Carousel Strip in Preview */}
                  {isPreview && items.length > 1 && (
                    <div className="flex items-center justify-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={handlePrev}
                        aria-label="Previous notification"
                        className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
                          isDark
                            ? 'border-white/15 bg-white/5 hover:bg-white/15 text-white'
                            : 'border-slate-200 bg-white hover:border-brandSky text-slate-700'
                        }`}
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>

                      <div className="flex items-center gap-1.5">
                        {items.map((it, idx) => (
                          <button
                            key={it.id || idx}
                            type="button"
                            onClick={() => setActiveIdx(idx)}
                            aria-label={`View notification ${idx + 1}`}
                            className={`h-1.5 rounded-full transition-all ${
                              idx === safeIdx
                                ? 'w-5 bg-brandSky'
                                : isDark
                                ? 'w-1.5 bg-white/25'
                                : 'w-1.5 bg-slate-300'
                            }`}
                          />
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={handleNext}
                        aria-label="Next notification"
                        className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
                          isDark
                            ? 'border-white/15 bg-white/5 hover:bg-white/15 text-white'
                            : 'border-slate-200 bg-white hover:border-brandSky text-slate-700'
                        }`}
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function NotificationPopup() {
  const location = useLocation();
  const normalizedPath = (location.pathname || '/').replace(/\/+$/, '') || '/';
  const isHomePage = normalizedPath === '/';

  const [rotatedItemList, setRotatedItemList] = useState([]);
  const [settings, setSettings] = useState(null);
  const [isOpen, setIsOpen] = useState(false);

  // Reset rotation lock whenever user leaves home so returning back to / shows next ad
  useEffect(() => {
    if (!isHomePage) {
      activeVisitChosenIndex = null;
      setIsOpen(false);
    }
  }, [isHomePage]);

  const loadForHomeVisit = useCallback(async ({ forceReopenAndRotate = false } = {}) => {
    if (!isHomePage) return;

    try {
      const { items: fetchedItems, settings: fetchedSettings } = await notificationService.getAll();
      const activeOnly = (Array.isArray(fetchedItems) ? fetchedItems : []).filter(
        (item) => item && item.isActive && String(item.title || '').trim() !== ''
      );

      setSettings(fetchedSettings);

      if (activeOnly.length === 0) {
        setRotatedItemList([]);
        return;
      }

      if (forceReopenAndRotate) {
        activeVisitChosenIndex = null;
      }

      const chosenIndex = resolveRotatedSingleIndex(activeOnly.length);
      setRotatedItemList([activeOnly[chosenIndex]]);

      if (forceReopenAndRotate && fetchedSettings?.enabled) {
        try {
          sessionStorage.removeItem(SESSION_DISMISS_KEY);
          localStorage.removeItem(DAILY_DISMISS_KEY);
        } catch {
          // ignore
        }
        setIsOpen(true);
      }
    } catch {
      // fail gracefully on public route
    }
  }, [isHomePage]);

  useEffect(() => {
    if (!isHomePage) return;
    loadForHomeVisit(false);

    const handleCustomUpdate = () => loadForHomeVisit({ forceReopenAndRotate: true });
    const handleStorage = (e) => {
      if (!e.key || e.key === STORAGE_KEY_NOTIF_ITEMS || e.key === STORAGE_KEY_NOTIF_SETTINGS) {
        loadForHomeVisit({ forceReopenAndRotate: true });
      }
    };

    window.addEventListener(NOTIFICATIONS_UPDATE_EVENT, handleCustomUpdate);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(NOTIFICATIONS_UPDATE_EVENT, handleCustomUpdate);
      window.removeEventListener('storage', handleStorage);
    };
  }, [isHomePage, loadForHomeVisit]);

  useEffect(() => {
    if (!isHomePage || !settings?.enabled || rotatedItemList.length === 0) {
      setIsOpen(false);
      return;
    }
    if (!shouldShowOnLoad(settings.frequency)) return;

    const delayMs = Math.max(0, Number(settings.delaySeconds ?? 1.5)) * 1000;
    const timer = setTimeout(() => {
      setIsOpen(true);
    }, delayMs);

    return () => clearTimeout(timer);
  }, [isHomePage, settings, rotatedItemList.length]);

  const handleClose = () => {
    setIsOpen(false);
    markDismissedForFrequency(settings?.frequency || 'always');
  };

  if (!isHomePage || !settings?.enabled || rotatedItemList.length === 0) {
    return null;
  }

  return (
    <>
      <AppleNotificationModal
        open={isOpen}
        items={rotatedItemList}
        theme={settings.theme}
        onClose={handleClose}
      />

      {/* Subtle Apple Frosted Reopen Pill (Home Page Only) */}
      <AnimatePresence>
        {!isOpen && settings.showLauncher && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.92 }}
            transition={{ duration: 0.35, ease: EASE }}
            onClick={() => setIsOpen(true)}
            aria-label="Open featured announcement"
            className="fixed bottom-20 min-[1281px]:bottom-5 left-4 z-[9980] inline-flex items-center gap-2 pl-2.5 pr-3.5 py-2 rounded-full bg-white/90 hover:bg-white backdrop-blur-xl border border-slate-200/90 text-slate-800 shadow-[0_10px_30px_rgba(14,39,82,0.16)] hover:shadow-[0_14px_34px_rgba(12,91,198,0.22)] hover:-translate-y-0.5 transition-all group"
          >
            <span className="relative flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-tr from-brandBlue to-brandSky text-white shrink-0">
              <Bell className="w-3.5 h-3.5" />
            </span>
            <span className="text-xs font-headline font-bold tracking-tight whitespace-nowrap">
              {rotatedItemList[0]?.title || 'Updates'}
            </span>
            <Sparkles className="w-3 h-3 text-brandSky opacity-80 group-hover:rotate-12 transition-transform" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
